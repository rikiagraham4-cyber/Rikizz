# Rencana Pengamanan Alur Keuangan Desa Menui

Status: rancangan teknis untuk ditinjau. **Bukan migrasi siap-jalankan dan tidak boleh diterapkan ke database produksi tanpa persetujuan terpisah.**

Tanggal pemeriksaan: 31 Desember 2026  
Branch kerja: `audit/standarisasi-kartu-desa`

## 1. Tujuan dan aturan kewenangan

Alur yang harus ditegakkan oleh database, bukan hanya disembunyikan oleh antarmuka:

1. Bendahara Desa mencatat pemasukan.
2. Bendahara membuat pengajuan pengeluaran dengan rincian, sumber dana, bukti pendukung, dan desa penugasan.
3. Kepala Desa pada desa yang sama meninjau pengajuan dan menyetujui atau menolak dengan catatan wajib.
4. Hanya Bendahara pada desa yang sama yang dapat mencatat pembayaran untuk pengajuan yang telah disetujui.
5. Pembayaran harus idempoten: satu pengajuan tidak boleh dibayar dua kali.
6. Semua operasi penting menyimpan aktor, waktu, status sebelumnya/berikutnya, alasan, dan referensi bukti.
7. Tidak ada penghapusan transaksi keuangan secara langsung. Koreksi dilakukan melalui pembatalan/koreksi berjejak audit.
8. Semua pemeriksaan harus menolak akun nonaktif, peran salah, dan desa yang tidak cocok.

## 2. Temuan yang sudah diverifikasi secara baca-saja

### A. `office_finance_entries` (BKU utama)

Kebijakan saat ini:
- `office_finance_read`: SELECT untuk Camat, Kepala Desa, dan Bendahara sesuai desa.
- `office_finance_write`: `ALL` untuk Kepala Desa dan Bendahara sesuai desa.

Dampak: RLS saat ini tidak memisahkan hak tulis Bendahara dari hak persetujuan Kepala Desa. Kepala Desa memiliki izin operasi langsung pada baris tabel melalui kebijakan tersebut, meskipun UI memiliki pembatasan tertentu. Ini adalah ketidaksesuaian kontrol database dengan aturan jabatan; belum dilakukan uji eksploitasi dengan akun nyata.

Kode frontend `saveFinance(e)` menolak arah transaksi selain `Pemasukan` pada jalur yang diperiksa. Pembatasan frontend tidak menggantikan RLS karena pemanggil Data API dapat melewati UI.

### B. `office_village_program_finance` (catatan keuangan program)

Kebijakan INSERT saat ini mengizinkan Kepala Desa, Sekdes, Operator, dan Bendahara aktif pada desa yang sama. SELECT dibatasi menurut peran dan lingkup desa/kecamatan.

Batasan tabel yang ditemukan:
- `entry_type` hanya `Pencairan` atau `Pengeluaran`.
- `amount > 0`.
- deskripsi 5–2000 karakter.
- terhubung ke program dan desa.

Tabel ini terpisah dari `office_finance_entries`. Tidak ada bukti pada pemeriksaan ini bahwa baris di tabel tersebut otomatis menjadi transaksi BKU. Namun, karena isinya dapat tampak seperti pengeluaran/pencairan resmi, hak INSERT perlu diselaraskan agar catatan keuangan tidak disalahartikan sebagai persetujuan atau pembayaran.

### C. Pengajuan APBDes

Tabel `office_village_budgets` dan `office_finance_requests` belum ditemukan pada katalog database saat audit. Fungsi persetujuan/pembayaran pengajuan dengan nama `office_review_finance_request` dan `office_pay_finance_request` juga belum ditemukan pada pemeriksaan fungsi yang merujuk tabel keuangan. Karena itu, alur pengajuan → persetujuan → pembayaran belum aktif/terverifikasi.

## 3. Target rancangan akses

| Objek | Camat | Kepala Desa | Bendahara | Sekdes/Operator/BPD |
|---|---|---|---|---|
| Baca ringkasan keuangan desa | Ringkasan sesuai kewenangan | Desa sendiri | Desa sendiri | Tidak otomatis; hanya laporan yang ditugaskan |
| BKU: baca | Sesuai cakupan | Desa sendiri | Desa sendiri | Tidak |
| BKU: catat pemasukan | Tidak | Tidak | Desa sendiri | Tidak |
| Buat pengajuan pengeluaran | Tidak | Tidak | Desa sendiri | Tidak |
| Setujui/tolak pengajuan | Tidak | Desa sendiri | Tidak | Tidak |
| Catat pembayaran yang disetujui | Tidak | Tidak | Desa sendiri | Tidak |
| Hapus transaksi/pengajuan | Tidak | Tidak | Tidak | Tidak |
| Catatan realisasi program | Pantau sesuai cakupan | Baca/pantau | Catat setelah alur disetujui | Baca bila ditugaskan |

Catatan: kewenangan baca laporan dan detail transaksi perlu dipastikan kembali bersama pemilik proses. Tabel ini adalah usulan minimum sesuai prinsip pemisahan tugas, bukan perubahan yang sudah diterapkan.

## 4. Desain perubahan yang disarankan

### A. BKU utama

- Hapus kebijakan `ALL` yang menggabungkan Kepala Desa dan Bendahara.
- Pisahkan kebijakan SELECT dan INSERT.
- INSERT langsung oleh Bendahara dibatasi hanya untuk pemasukan, jika kolom dan nilai `direction` yang sebenarnya telah dikonfirmasi.
- Tidak memberi UPDATE atau DELETE langsung kepada klien.
- Transaksi pengeluaran hanya dibuat oleh fungsi pembayaran setelah pengajuan berstatus disetujui.
- Fungsi pembayaran harus memvalidasi identitas Bendahara aktif, desa penugasan, status persetujuan, nominal, saldo/pagu, serta status pembayaran sebelumnya.
- Fungsi koreksi harus membuat jejak koreksi, bukan menghapus/mengubah transaksi lama tanpa audit.

### B. Catatan keuangan program

- Ubah hak INSERT menjadi Bendahara saja untuk desa yang sama, setelah memastikan apakah tabel ini memang dimaksudkan sebagai buku pencatatan resmi program.
- Kepala Desa, Sekdes, Operator, dan BPD hanya membaca sesuai cakupan yang disetujui.
- Jangan gunakan label “disetujui” atau “sudah dibayar” pada catatan ini kecuali status tersebut berasal dari alur persetujuan/pembayaran yang sah.
- Tentukan apakah pencatatan program harus menjadi lampiran/referensi pengajuan, bukan jalur transaksi kedua.

### C. Tabel dan fungsi alur APBDes

Sebelum membuat tabel baru, spesifikasi harus menetapkan sekurang-kurangnya:
- pagu anggaran per desa, tahun anggaran, sumber dana, kode rekening, dan versi perubahan;
- pengajuan dengan pembuat, nominal, uraian, dokumen bukti, status, dan waktu;
- keputusan Kepala Desa dengan catatan wajib;
- pembayaran oleh Bendahara dengan nomor bukti, tanggal, jumlah, dan referensi transaksi BKU;
- batas total komitmen: pengajuan yang sudah disetujui tetapi belum dibayar tetap mengurangi sisa pagu;
- penguncian baris/transaksi untuk mencegah dua persetujuan bersamaan melampaui pagu;
- idempotency key/unique constraint untuk mencegah pembayaran ganda;
- pembatasan akses lintas desa dan penolakan akun nonaktif.

Fungsi yang memiliki hak istimewa harus ditempatkan di schema non-exposed bila memungkinkan, memvalidasi `auth.uid()` dan keanggotaan desa secara eksplisit, menggunakan `search_path = ''` dan nama objek yang dikualifikasi schema. Jangan membuat SECURITY DEFINER di schema API publik tanpa kebutuhan dan pengamanan yang terbukti.

## 5. Urutan implementasi aman

1. Konfirmasi pemilik proses atas matriks kewenangan dan apakah `office_village_program_finance` adalah catatan monitoring atau buku resmi.
2. Periksa semua grants, policy, trigger, constraint, indeks, foreign key, fungsi, view, dan pemanggil frontend untuk kedua tabel.
3. Buat skema pengajuan/pagu di lingkungan lokal atau database uji gratis yang benar-benar terpisah. Jangan menguji dengan mengubah database produksi.
4. Tulis migrasi yang terurut dan dapat diulang dengan aman; sertakan rencana rollback yang tidak menghapus transaksi baru.
5. Tulis pengujian pgTAP untuk izin dan penolakan tiap peran, termasuk desa berbeda.
6. Jalankan `supabase test db`, pemeriksaan advisors, dan uji integrasi dengan akun dummy.
7. Uji alur lengkap: Bendahara mengajukan → Kepala Desa setuju/tolak → Bendahara bayar; uji juga pengajuan ditolak, pembayaran ganda, pagu kurang, akun nonaktif, dan akses desa lain.
8. Tinjau hasil bersama Admin/pemilik proses. Baru setelah persetujuan terpisah, jadwalkan penerapan produksi dan verifikasi pasca-migrasi.

## 6. Matriks uji minimum

| Skenario | Hasil yang diwajibkan |
|---|---|
| Bendahara aktif desa A mencatat pemasukan desa A | Diizinkan |
| Kepala Desa desa A INSERT langsung ke BKU | Ditolak |
| Kepala Desa desa A UPDATE/DELETE transaksi BKU | Ditolak |
| Bendahara desa A mengajukan pengeluaran desa A | Diizinkan |
| Sekdes/Operator/BPD membuat pengajuan pengeluaran | Ditolak |
| Kepala Desa desa A menyetujui pengajuan desa A | Diizinkan, catatan wajib |
| Kepala Desa desa B menyetujui pengajuan desa A | Ditolak |
| Bendahara desa A membayar sebelum disetujui | Ditolak |
| Bendahara desa A membayar pengajuan yang disetujui | Diizinkan satu kali |
| Pembayaran kedua untuk pengajuan sama | Ditolak tanpa transaksi BKU kedua |
| Bendahara desa A mengakses data keuangan desa B | Ditolak |
| Akun yang dinonaktifkan mencoba operasi keuangan | Ditolak |
| Dua pengajuan bersamaan melebihi pagu | Salah satu/yang tidak memenuhi batas ditolak secara transaksional |
| Pengguna tanpa sesi mencoba operasi tulis | Ditolak |

Uji penolakan harus memastikan data tidak berubah, bukan hanya mengandalkan pesan error di UI.

## 7. Batas pekerjaan saat ini

- Pemeriksaan yang dilakukan sampai saat ini bersifat baca-saja.
- Tidak ada SQL DDL/DML, perubahan RLS, grant, trigger, atau data produksi yang dijalankan.
- Tidak ada file migrasi siap-jalankan yang dibuat.
- Tidak ada akun uji berperan Bendahara/Kepala Desa yang digunakan; uji autentikasi dan integrasi belum dilakukan.
- Tidak ada layanan berbayar atau preview database berbayar yang digunakan.
- Rancangan ini tidak boleh dianggap sebagai bukti bahwa APBDes sudah berfungsi.

## 8. Referensi

- Supabase Row Level Security: https://supabase.com/docs/guides/database/postgres/row-level-security
- Supabase Column Level Security: https://supabase.com/docs/guides/database/postgres/column-level-security
- Changelog Supabase (ditinjau 31 Desember 2026): https://supabase.com/changelog.md

## 9. Kondisi tampilan APBDes yang sudah ada di portal

Pemeriksaan kode `kantor.html` pada branch audit menemukan bahwa workspace APBDes sebenarnya sudah memiliki antarmuka:
- form pagu anggaran dan pengajuan hanya ditampilkan kepada Bendahara;
- daftar pengajuan/pagu dapat ditampilkan untuk Bendahara, Kepala Desa, dan Camat;
- tombol keputusan hanya dirender untuk Kepala Desa pada pengajuan menunggu persetujuan;
- tombol pembayaran hanya dirender untuk Bendahara pada pengajuan yang sudah disetujui;
- pembayaran dirancang memanggil RPC agar pengeluaran masuk ke BKU.

Namun, saat pemuatan tabel gagal, antarmuka menampilkan pesan bahwa APBDes belum aktif dan tidak menyimpan transaksi. Karena tabel `office_village_budgets`, `office_finance_requests`, serta RPC persetujuan/pembayaran belum ditemukan pada database saat audit, tombol-tombol tersebut belum dapat dipakai dan tidak boleh dipromosikan sebagai fitur aktif.

Perubahan tampilan pembatasan pencatatan program di branch audit tidak mengaktifkan APBDes. Ia hanya membatasi form catatan program pada frontend kepada Bendahara; policy RLS INSERT yang lebih luas masih perlu diperbaiki pada migrasi terpisah.
