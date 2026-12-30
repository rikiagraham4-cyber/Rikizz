# Rancangan Aktivasi APBDes Menui (Belum Diterapkan)

Status: usulan desain saja — bukan migrasi, bukan perubahan database.  
Tanggal: 31 Desember 2026.

## Tujuan

Mengaktifkan alur yang sudah ditampilkan UI Bendahara/Kepala Desa:
1. Bendahara mencatat pagu DD dan ADD per tahun.
2. Bendahara mengajukan pengeluaran dengan uraian dan bukti pendukung.
3. Kepala Desa pada desa yang sama menyetujui atau menolak dengan catatan/alasan.
4. Bendahara pada desa yang sama mencatat pembayaran.
5. Pembayaran yang berhasil membuat satu catatan pengeluaran di `office_finance_entries` secara atomik.

## Struktur tabel yang diusulkan

### `public.office_village_budgets`
- `id uuid primary key default gen_random_uuid()`
- `village_id uuid not null references public.office_villages(id)`
- `fiscal_year integer not null` (rentang valid 2020–2100)
- `funding_source text not null` (DD atau ADD)
- `budget_amount numeric(18,2) not null check (budget_amount >= 0)`
- `notes text null`
- `created_by uuid not null references auth.users(id)`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`
- Unique: (`village_id, fiscal_year, funding_source`)

### `public.office_finance_requests`
- `id uuid primary key default gen_random_uuid()`
- `village_id uuid not null references public.office_villages(id)`
- `fiscal_year integer not null`
- `funding_source text not null` (DD atau ADD)
- `category text not null`
- `description text not null`
- `amount numeric(18,2) not null check (amount > 0)`
- `status text not null` dengan nilai: `menunggu_persetujuan`, `disetujui`, `ditolak`, `dibayar`
- `submitted_by uuid not null references auth.users(id)`
- `reviewed_by uuid null references auth.users(id)`
- `reviewed_at timestamptz null`
- `review_note text null`
- `paid_by uuid null references auth.users(id)`
- `paid_at timestamptz null`
- `payment_reference text null`
- `finance_entry_id uuid null references public.office_finance_entries(id)`
- `created_at timestamptz not null default now()`
- `updated_at timestamptz not null default now()`
- Index yang disarankan: (`village_id, fiscal_year, status, created_at`).

## Kebijakan akses yang disarankan

- RLS wajib aktif untuk kedua tabel.
- SELECT: hanya akun aktif dengan role Bendahara Desa/Kepala Desa pada desa yang sama; Camat/Sekretaris Kecamatan dapat membaca untuk pengawasan sesuai fungsi dan kebijakan portal.
- INSERT pagu dan permintaan: hanya Bendahara Desa aktif pada `village_id` miliknya.
- UPDATE langsung oleh client tidak diberikan. Perubahan status dilakukan melalui RPC yang memeriksa role, status saat ini, dan desa penugasan.
- Semua policy memakai `office_can_access_village` atau pola setara yang membaca `office_staff` aktif; jangan mempercayai `user_metadata` atau `village_id` yang dikirim browser tanpa verifikasi server.

## RPC yang diusulkan

### `office_review_finance_request(p_request_id uuid, p_decision text, p_note text)`
- Wajib login.
- Role harus `kepala_desa`, `scope_type='desa'`, akun aktif.
- Baris permintaan harus memiliki `village_id` yang sama dengan profil Kepala Desa.
- Status awal harus `menunggu_persetujuan`.
- Keputusan hanya `disetujui` atau `ditolak`.
- Penolakan wajib disertai alasan.
- Simpan `reviewed_by`, `reviewed_at`, dan catatan.

### `office_pay_finance_request(p_request_id uuid, p_reference_number text)`
- Wajib login.
- Role harus `bendahara_desa`, `scope_type='desa'`, akun aktif.
- Permintaan harus berasal dari desa penugasan yang sama dan berstatus `disetujui`.
- Dalam satu transaksi database: kunci baris permintaan, pastikan belum dibayar, masukkan satu baris `office_finance_entries` dengan `direction='Pengeluaran'`, `category`, `amount`, `description`, `funding_source`, `created_by`, lalu ubah permintaan menjadi `dibayar` dan simpan referensi/ID transaksi.
- Pastikan RPC idempoten: panggilan ulang tidak boleh membuat transaksi ganda.
- Fungsi `SECURITY DEFINER` harus memiliki `search_path` yang aman, memvalidasi `auth.uid()` dan profil aktif di dalam fungsi, serta hak EXECUTE dibatasi ke `authenticated`.

## Aturan alur dan validasi anggaran

Status hanya boleh bergerak melalui jalur berikut:
- `menunggu_persetujuan -> disetujui`
- `menunggu_persetujuan -> ditolak`
- `disetujui -> dibayar`

Tidak boleh ada lompatan langsung dari pengajuan ke pembayaran, perubahan status mundur, atau pengubahan keputusan setelah pembayaran. Jika permintaan yang ditolak perlu diajukan kembali, buat pengajuan baru yang memiliki riwayat sendiri; jangan menimpa jejak audit permintaan lama.

Sebelum permintaan disetujui, server perlu menghitung komitmen anggaran pada kombinasi desa, tahun, dan sumber dana yang sama. Total pembayaran dan pengajuan yang sudah disetujui tetapi belum dibayar tidak boleh melampaui pagu. Pemeriksaan dan perubahan status persetujuan harus mengunci baris pagu yang relevan dalam transaksi agar dua permintaan bersamaan tidak sama-sama lolos dan menyebabkan pagu terlampaui. Jika belum ada pagu untuk kombinasi tersebut, persetujuan harus ditolak dengan pesan yang jelas.

Perubahan pagu setelah ada permintaan disetujui atau pembayaran harus dibatasi dan diaudit. Pagu tidak boleh diturunkan hingga lebih kecil dari komitmen yang sudah ada. Pembatalan atau koreksi transaksi harus menjadi proses koreksi tersendiri dengan otorisasi dan jejak audit, bukan menghapus catatan keuangan.

## Ketentuan keamanan tambahan untuk RPC

- Jika fungsi perlu `SECURITY DEFINER`, tetapkan schema dan `search_path` secara eksplisit, kualifikasikan nama tabel, validasi identitas/role/desa di dalam fungsi, dan cabut hak EXECUTE dari `PUBLIC` serta `anon`; berikan hanya kepada role yang memang memerlukannya.
- Jangan menganggap `TO authenticated` sebagai pembatas desa. Setiap operasi tetap wajib memeriksa penugasan desa di sisi server.
- Fungsi pembayaran harus mengunci baris permintaan (`FOR UPDATE`) dan memastikan `finance_entry_id` masih kosong sebelum membuat entri. Tambahkan perlindungan unik yang sesuai agar satu permintaan tidak bisa menghasilkan dua entri pembayaran.
- Hindari mengembalikan data sensitif atau detail slip gaji dari RPC pengawasan.
- Jangan mengubah atau memperluas hak akses fungsi lama secara massal; audit tiap fungsi dan kebutuhan aksesnya satu per satu.

## Pengujian wajib sebelum aktivasi

1. Bendahara Desa A tidak dapat membaca, membuat pagu, atau mengajukan transaksi untuk Desa B.
2. Kepala Desa A tidak dapat menyetujui/menolak permintaan Desa B.
3. Kepala Desa tidak dapat membuat atau mengubah transaksi pembayaran secara langsung.
4. Bendahara tidak dapat membayar permintaan yang belum disetujui atau yang sudah dibayar.
5. Pembayaran menghasilkan tepat satu baris pengeluaran BKU; pemanggilan RPC ulang tidak menggandakan transaksi.
6. Penolakan tanpa alasan ditolak.
7. Camat hanya memperoleh akses baca/pengawasan yang disetujui, bukan detail slip gaji.
8. Cetak laporan harus menunjukkan nama desa, tahun, sumber dana, status, dan nomor bukti yang benar.
9. Dua persetujuan bersamaan untuk pagu yang hampir habis tidak boleh membuat total komitmen melampaui pagu.
10. Pagu tidak boleh diturunkan di bawah total komitmen yang sudah disetujui/dibayar.
11. Akun nonaktif, role salah, token tanpa sesi pengguna yang sah, dan permintaan dengan desa/tahun/sumber dana yang dimanipulasi harus ditolak.
12. Jalankan Supabase Security Advisor setelah implementasi dan periksa semua policy/RPC terkait.

## Persetujuan dan batasan

Belum ada SQL yang diterapkan. Sebelum implementasi, pemilik/Admin harus menyetujui rancangan tabel, status alur, hak akses, dan kolom bukti transaksi. Setelah disetujui, buat migration melalui Supabase CLI, review SQL, terapkan di lingkungan pengujian, uji lintas desa, baru rencanakan penerapan produksi.

## Jalur pengerjaan tanpa biaya tambahan

Pemilik proyek memilih tidak menggunakan Supabase Preview Branch berbayar. Karena itu:

1. Tidak membuat Supabase branch baru dan tidak mengaktifkan layanan berbiaya.
2. Rancangan SQL/RLS/RPC boleh disiapkan sebagai berkas migrasi di branch GitHub untuk ditinjau, tetapi **tidak dijalankan** terhadap proyek Supabase utama.
3. Pengujian database hanya boleh diklaim selesai jika tersedia PostgreSQL lokal gratis atau lingkungan uji gratis yang benar-benar dapat dijalankan dan hasil tesnya tercatat. Pemeriksaan statis SQL bukan pengganti uji RLS/JWT lintas desa.
4. Jika belum ada PostgreSQL lokal yang tersedia, tahap ini berhenti pada review statis dan daftar skenario uji. Tidak mengubah tabel, policy, fungsi, data, atau konfigurasi Supabase produksi.
5. Penerapan ke database utama tetap memerlukan persetujuan terpisah setelah rancangan dan hasil pengujian ditinjau.
