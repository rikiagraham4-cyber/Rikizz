# Audit Keamanan RLS dan Kesiapan Modul Desa Menui

Tanggal pemeriksaan: 31 Desember 2026  
Lingkup: Supabase project Menui dan cabang `audit/standarisasi-kartu-desa`  
Metode: inspeksi metadata PostgreSQL, `pg_policies`, definisi fungsi, Supabase Security Advisor, dan pembacaan kode portal. Tidak melakukan perubahan database.

## Ringkasan penting

1. Tabel `public.office_finance_entries` memiliki RLS dan kebijakan baca/tulis berbasis `office_can_access_village`. Kode BKU dan catatan pemasukan memakai desa penugasan akun. **Catatan penting:** policy `office_finance_write` saat ini memakai perintah `ALL` untuk role Kepala Desa dan Bendahara pada desa yang dapat diakses. Artinya, lapisan database mengizinkan kedua role melakukan INSERT/UPDATE/DELETE langsung pada tabel tersebut, meskipun UI saat ini membatasi pencatatan transaksi melalui validasi Bendahara dan pengeluaran melalui alur APBDes. Ini lebih luas daripada pemisahan tugas yang diinginkan; perlu pengetatan policy terpisah setelah jalur RPC APBDes siap. Jangan ubah policy produksi sebelum migrasi dan pengujian disetujui.
2. **Tabel `public.office_village_budgets` dan `public.office_finance_requests` tidak ditemukan** pada katalog database saat diperiksa. Kode APBDes sudah menampilkan status gagal-aman ketika query gagal, tetapi pagu, pengajuan, persetujuan, dan pembayaran APBDes belum aktif. Fungsi RPC `office_review_finance_request` dan `office_pay_finance_request` juga belum dapat dianggap siap sebelum objek database terkait tersedia dan diuji.
3. Sepuluh tabel publik memiliki RLS aktif tetapi tidak memiliki kebijakan RLS. Akses langsung melalui Data API akan tertutup oleh RLS; beberapa fungsi `SECURITY DEFINER` dapat menjadi jalur akses terpisah dan perlu audit fungsi masing-masing.
4. Security Advisor melaporkan 19 fungsi `SECURITY DEFINER` dapat dipanggil oleh `anon`, 71 dapat dipanggil oleh `authenticated`, 22 tabel RLS tanpa policy (termasuk tabel privat), serta perlindungan kata sandi bocor Auth belum diaktifkan. Temuan ini bukan bukti otomatis bahwa seluruh fungsi rentan; setiap fungsi harus diperiksa untuk otorisasi, pembatasan keluaran, dan kebutuhan akses publik.

## Tabel publik RLS aktif tanpa kebijakan

| Tabel | Kondisi yang terlihat | Tindak lanjut |
|---|---|---|
| `office_agendas` | 0 baris; tidak ada policy | RPC pembuatan agenda hanya mengizinkan Camat/Sekretaris Kecamatan. Belum ada integrasi baca di `kantor.html`; jangan tandai kartu Agenda Desa sebagai aktif. |
| `office_agenda_participants` | 0 baris; tidak ada policy | Tabel turunan agenda; butuh kebijakan yang mengikuti akses agenda induk sebelum dipakai. |
| `office_agenda_reports` | 0 baris; tidak ada policy | Tabel laporan agenda; butuh kebijakan yang mengikuti akses agenda induk sebelum dipakai. |
| `office_circulars` | 0 baris; tidak ada policy | RPC penerbitan hanya mengizinkan Camat/Sekretaris Kecamatan. Belum ada integrasi baca di `kantor.html`; kartu Surat Edaran belum dapat dianggap aktif. |
| `office_circular_receipts` | 0 baris; tidak ada policy | Tabel tanda terima/tindak lanjut; butuh policy yang mengikuti sasaran surat edaran. |
| `office_evaluations` | 0 baris; tidak ada policy | RPC buat/tinjau memeriksa role Kecamatan. Belum ada integrasi baca di `kantor.html`; kartu Evaluasi Administrasi belum aktif. |
| `office_complaints` | 0 baris; tidak ada policy | Intake, pelacakan, dan pembacaan petugas memakai RPC `SECURITY DEFINER`; fungsi admin/instansi yang diperiksa memeriksa akun aktif dan role/scope. Audit semua RPC dan pembatasan data tetap diperlukan. |
| `office_attendance_boundaries` | 15 baris; tidak ada policy | Komentar tabel menyatakan batas geometri belum aktif sebelum sumber dan geometri resmi diverifikasi. Jangan mengaktifkan validasi poligon. |
| `office_presence` | 0 baris; tidak ada policy | Tidak ditemukan pemakaian tabel langsung pada `kantor.html`; periksa implementasi Edge Function sebelum mengaktifkan fitur kehadiran online. |
| `menui_seismic_votes` | 44 baris; tidak ada policy | Di luar lingkup kartu desa; pertahankan privasi hasil polling dan audit RPC publik secara terpisah. |

## Tabel privat tanpa policy

Security Advisor juga mencatat 12 tabel pada schema `private` tanpa policy. Schema privat dan pola akses fungsi internal harus ditinjau satu per satu. Tidak disarankan menambahkan policy generik hanya untuk menghilangkan peringatan.

## Pemeriksaan fungsi

- Wrapper publik `office_can_access_village`, `office_can_access_resident`, dan `office_has_role` memanggil helper schema `private`. Helper yang diperiksa menggunakan akun `office_staff` aktif, role yang diizinkan, dan kecocokan `village_id` (serta dusun untuk akses penduduk).
- RPC `district_create_agenda`, `district_create_circular`, `district_create_evaluation`, dan `district_review_evaluation` yang diperiksa membatasi operasi ke Camat/Sekretaris Kecamatan aktif dan memvalidasi target desa/dinas Menui.
- RPC `office_attendance_mark` memeriksa login, akun pegawai aktif, lokasi, foto milik akun, dan titik kantor yang sesuai penugasan.
- RPC `office_attendance_set_site` membatasi penetapan titik kantor Kecamatan ke Admin/Camat dan titik kantor desa ke Admin atau Kepala Desa desa terkait.
- Fungsi `public.admin_get_district_office_overview()` adalah `SECURITY DEFINER`, hak eksekusinya diberikan ke `authenticated`, tetapi isi fungsi memeriksa bahwa pemanggil adalah Administrator Sistem aktif. Fungsi mengembalikan agregat lintas desa (jumlah penduduk, KK, pegawai, surat, kegiatan, dan jumlah entri keuangan), bukan rincian transaksi atau identitas warga. Tidak ditemukan pemanggilan fungsi ini pada `kantor.html` di branch yang diperiksa. Karena kebijakan peran Admin adalah fokus pada pengelolaan akun, fungsi agregat ini perlu ditinjau apakah masih diperlukan; jangan menganggapnya sebagai akses halaman kerja desa.
- Fungsi publik lainnya yang diberi tanda Security Advisor harus diaudit satu per satu. Jangan mencabut akses `anon` secara massal karena beberapa RPC memang melayani formulir publik, pelacakan surat, statistik publik, atau verifikasi tiket.

## Dampak terhadap kartu bersama

- Rute kartu Sekdes (15), Kepala Desa (18), Operator (7), dan Bendahara (9) memiliki elemen modul tujuan dalam portal menurut pemeriksaan statis.
- Keberadaan elemen modul bukan bukti bahwa fitur backend siap. Kartu Sekdes Agenda, Surat Edaran, dan Evaluasi belum memiliki alur baca/tulis yang ditemukan di `kantor.html` dan tabel terkait tidak memiliki policy. Tampilkan sebagai belum aktif sampai integrasi dan uji hak akses selesai.
- Bendahara: BKU dan Buku Pembantu Bank menggunakan `office_finance_entries`; APBDes belum aktif karena dua tabel yang diperlukan tidak ditemukan. Jangan melakukan pengeluaran melalui jalur alternatif yang melewati persetujuan Kepala Desa.
- Dokumentasi pembangunan: policy tabel `office_village_program_evidence` membatasi unggah pada akun desa aktif dengan role Kepala Desa/Sekdes/Operator/Bendahara, `uploaded_by=auth.uid()`, serta pasangan program dan desa yang cocok. Policy baca dan policy bucket `office-program-evidence` juga membatasi pembacaan berdasarkan desa penugasan atau role Kecamatan. Pemeriksaan metadata ini mendukung pembatasan lintas desa, tetapi belum menggantikan uji unggah/baca menggunakan akun nyata.
- Ditemukan ketidaksesuaian menu: fungsi dokumentasi dan policy database sudah mengizinkan Bendahara, tetapi daftar `buildNav()` belum memasukkan `bendahara_desa` pada `programEvidence`. Daftar menu frontend telah diselaraskan di branch agar sesuai kewenangan yang sudah ada; tidak ada perubahan database.
- Kartu Operator/Kades lain tetap memerlukan uji login per role dan RLS lintas desa. Filter frontend bukan pengganti RLS.


## Ketidaksesuaian jumlah kartu dan menu Operator

- Shared Operator saat ini hanya menampilkan 7 kartu: Penduduk, KK, Mutasi, Pelayanan Surat, Surat Masuk/Keluar, Kegiatan, dan Laporan.
- Daftar navigasi yang diizinkan untuk role Operator di portal juga mencakup 3 panel tambahan: Arsip, Absensi Operator, dan Tugas dari Sekdes. Ketiganya belum dimasukkan ke kartu shared Operator.
- Daftar kebutuhan Operator yang pernah ditetapkan juga memuat pengelolaan Dusun/RT/RW, upload/unduh, dan notifikasi. Belum ditemukan panel terpisah yang dapat dipetakan dengan aman untuk seluruh kebutuhan itu.
- Kesimpulan: kerangka Operator untuk desa lain belum setara dengan daftar kerja yang diminta. Jangan menambah kartu dekoratif; petakan panel dan kewenangan terlebih dahulu, lalu aktifkan hanya yang benar-benar tersedia.

## Batasan dan keputusan

- Tidak ada SQL DDL/DML, perubahan policy, migrasi, atau perubahan data Supabase yang dilakukan.
- Tidak ada login uji, simulasi JWT per role, atau tes lintas desa yang dijalankan.
- PR #129 tetap draft dan belum digabung. Website produksi tidak berubah.
- Langkah berikutnya: rancang migrasi terpisah untuk tabel APBDes dan kebijakan RLS agenda/surat edaran/evaluasi setelah alur kewenangan disetujui; audit fungsi `SECURITY DEFINER`; lalu uji dengan akun uji per role. Perubahan database memerlukan persetujuan eksplisit sebelum diterapkan.

## Pembaruan alur keuangan program — 31 Desember 2026

- Pemeriksaan ulang menemukan form `Catat Transaksi Program` sebelumnya ditampilkan frontend kepada Kepala Desa, Sekdes, Operator, dan Bendahara.
- Pada branch audit, visibilitas form dan handler submit frontend sekarang dibatasi hanya untuk akun `bendahara_desa` dengan `scope_type='desa'`. Pengguna lain yang memiliki akses baca akan melihat pemberitahuan mode pemantauan/hanya baca.
- Ini adalah perbaikan antarmuka dan guard frontend saja. **Belum menutup akses INSERT langsung melalui Data API**, karena policy RLS `office_village_program_finance` yang diperiksa sebelumnya masih memberi hak INSERT kepada beberapa role lain. Perbaikan RLS tetap diperlukan sebelum fitur dapat dinyatakan aman.
- Tabel `office_village_program_finance` tetap merupakan catatan pemantauan program terpisah; tidak boleh dianggap sebagai persetujuan pengeluaran atau bukti pembayaran BKU.
- Dokumen rancangan rinci: `desa/RENCANA-PEMISAHAN-TRANSAKSI-KEUANGAN.md`.
- Tidak ada SQL atau perubahan database produksi yang dijalankan. Perubahan UI hanya berada di branch `audit/standarisasi-kartu-desa`.

## Pembaruan pemetaan kartu Operator — 31 Desember 2026

- Kartu Operator bersama untuk desa selain Wawongkolono sebelumnya hanya memetakan 7 panel, sementara navigasi role Operator di portal menyediakan 10 panel.
- Pada branch audit, kartu bersama diperluas menjadi 10 kartu dengan menambahkan Arsip Digital, Absensi Operator, dan Tugas dari Sekdes. Ketiganya dipetakan ke elemen modul yang memang sudah ada di `kantor.html`: `archive`, `officeAttendance`, dan `tasks`.
- Ini menyamakan akses kartu dengan daftar panel Operator yang sudah diizinkan oleh `buildNav()`; bukan membuat tiga backend baru.
- Kebutuhan Operator berupa pengelolaan Dusun/RT/RW khusus, pusat Upload/Unduh tersendiri, dan Notifikasi belum memiliki panel modul tersendiri pada portal yang diperiksa. Arsip Digital mungkin menyediakan sebagian fungsi dokumen, tetapi belum cukup bukti untuk menyatakan seluruh kebutuhan upload/unduh selesai. Ketiga kebutuhan itu tetap dicatat sebagai pekerjaan lanjutan, bukan dibuatkan kartu kosong.
- Wawongkolono tetap menggunakan modul Operator khususnya; perubahan kartu bersama ini ditujukan untuk desa lain.
- Belum dilakukan login nyata sebagai Operator pada masing-masing desa atau uji baca/tulis lintas desa.

## Pemeriksaan rute kartu bersama lintas jabatan — 31 Desember 2026

Pemeriksaan statis ulang setelah pembaruan Operator:
- Sekretaris Desa: 15 kartu, 15 kunci rute unik; seluruh target memiliki elemen modul.
- Kepala Desa: 18 kartu, 18 kunci rute unik; seluruh target memiliki elemen modul.
- Operator Desa: 10 kartu, 10 kunci rute unik; seluruh target memiliki elemen modul.
- Bendahara Desa: 9 kartu, 9 kunci rute unik; seluruh target memiliki elemen modul, termasuk panel BKU dan Buku Pembantu Bank yang tidak ditampilkan sebagai tombol navigasi umum tetapi dibuka melalui callback kartu Bendahara.

Keempat modul kartu meneruskan navigasi melalui callback portal pusat. Pemeriksaan ini hanya memastikan kecocokan kunci rute dan keberadaan elemen HTML, bukan membuktikan proses simpan, muat data, otorisasi RLS, atau pengalaman login berjalan benar. Uji akun nyata per jabatan dan desa tetap wajib sebelum rilis.

## Pemeriksaan Arsip, Tugas, dan Laporan Wilayah Operator — 31 Desember 2026

### Arsip Digital
- Portal memuat arsip dari `office_documents`; hasil dibatasi maksimal 150 dokumen terbaru. Query tidak menambahkan filter `village_id` di sisi klien, sehingga pemisahan data bergantung pada RLS.
- Policy SELECT `office_documents_select_scoped` membatasi desa/dusun ke dokumen bertarget desa yang nama targetnya cocok dengan nama desa penugasan pada `office_villages`; Kecamatan dan Dinas memiliki cabang scope masing-masing.
- Upload file memakai bucket privat `office-archives`, path diawali UUID akun pengunggah, lalu metadata dibuat melalui RPC `office_archive_create_document`. RPC memeriksa akun aktif, kepemilikan path, file di bucket, batas ukuran, kategori, dan kecocokan target dengan penugasan.
- Ini memberi kontrol scope di database, tetapi belum membuktikan tampilan dan unduh file berhasil untuk akun nyata lintas desa. Pencocokan nama desa juga perlu dijaga konsisten jika nama resmi desa berubah.

### Absensi Operator
- `loadOfficeAttendance()` membatasi akun yang bukan Camat/Sekretaris Kecamatan atau Kepala Desa ke `employee_user_id = profile.user_id || user.id`.
- Policy SELECT `office_attendance_records_read` mengizinkan pegawai membaca catatan miliknya sendiri; Camat/Sekretaris Kecamatan dan Kepala Desa dalam desa yang sama memiliki jalur pemantauan sesuai scope.
- Pemeriksaan ini belum membuktikan seluruh alur check-in/check-out, GPS, dan unggah foto berhasil pada perangkat nyata.

### Tugas dari Sekdes
- UI pegawai memperbarui progres melalui RPC `office_update_task_progress`; RPC hanya menerima status Sedang Dikerjakan atau Menunggu Pemeriksaan dan mewajibkan laporan hasil saat menunggu pemeriksaan.
- Pemeriksaan pimpinan memakai RPC `district_review_staff_task`, memvalidasi jabatan dan desa/unit yang sama, serta mewajibkan catatan pemeriksaan.
- Namun policy UPDATE langsung pada tabel `office_tasks` juga mengizinkan baris yang ditugaskan kepada pengguna untuk diperbarui langsung selama `assigned_to` tetap akun tersebut. Karena policy tidak membatasi kolom/status yang dapat diubah, pengguna berpotensi melewati RPC dan mengubah status langsung, termasuk menandai selesai tanpa pemeriksaan pimpinan. Ini adalah potensi bypass alur yang perlu diperbaiki di RLS/trigger atau dengan memisahkan hak update; belum ada bukti eksploitasi.
- Tidak ada perubahan policy/database dilakukan. Perlu persetujuan terpisah sebelum migrasi RLS diterapkan.

### Laporan Wilayah Dusun / RT / RW untuk Operator
- Kartu Operator bersama ditambah satu kartu ke-11 yang mengarah ke panel `fieldReports` yang sudah ada, bukan membuat tabel atau panel dekoratif.
- Panel memakai tabel `office_village_field_reports`; policy INSERT dan SELECT mencakup Operator Desa melalui `office_can_access_resident`, sedangkan policy UPDATE membatasi review pada Kepala Desa/Sekdes/Operator Desa dalam scope desa.
- Fungsi UI sudah menyediakan form laporan wilayah dan tindakan pemeriksaan untuk Operator. Kartu baru diberi label “Laporan Wilayah Dusun / RT / RW”; ini bukan modul master data struktur Dusun/RT/RW.
- Master data Dusun/RT/RW dan pusat notifikasi khusus Operator masih belum tersedia sebagai panel tersendiri. Tidak dibuat kartu kosong untuk keduanya.
- Belum ada uji akun nyata, uji lintas desa, atau uji unggah/unduh arsip.

## Direktori wilayah dan pusat aktivitas Operator — 31 Desember 2026

### Direktori Wilayah Dusun
- Belum ditemukan tabel master khusus Dusun/RT/RW pada skema publik Supabase. Data yang tersedia pada saat audit hanya menyimpan nama dusun sebagai teks pada data penduduk, KK, petugas, dan laporan wilayah.
- Branch audit menambahkan panel baca-saja `areaDirectory` untuk Operator Desa. Panel mengambil hanya kolom `dusun,status` dari `office_residents`, membatasi query dengan `village_id` akun, lalu menampilkan hitungan per dusun. Nama, NIK, nomor KK, dan identitas penduduk tidak ditampilkan.
- Policy SELECT `office_residents_village_read` memakai `office_can_access_resident` dengan peran Operator Desa dan pemeriksaan desa/dusun. Panel tidak menambah, mengubah, atau menghapus master wilayah.
- Ini adalah direktori ringkasan berdasarkan data yang sudah ada, bukan CRUD master wilayah. Pengelolaan resmi nama Dusun/RT/RW memerlukan desain tabel, validasi duplikasi, pemetaan data lama, serta kebijakan RLS dan migrasi yang disetujui. Belum ada perubahan database.

### Pemberitahuan Aktivitas Operator
- Belum ditemukan tabel notifikasi khusus pada skema publik Supabase.
- Branch audit menambahkan panel `operatorActivity` sebagai ringkasan baca-saja dari dua sumber yang sudah ada: tugas yang ditujukan kepada `auth.uid()` pada `office_tasks`, dan aktivitas laporan wilayah terbaru pada desa penugasan di `office_village_field_reports`.
- Query tugas memakai filter `assigned_to = auth.uid()`; query laporan dibatasi `village_id` desa akun dan tetap tunduk pada RLS.
- Panel ini bukan notifikasi tersimpan, tidak mempunyai status sudah dibaca, tidak mengirim push/WhatsApp, dan tidak membuat tabel baru. Ini adalah pusat ringkasan aktivitas awal agar Operator melihat tugas serta perkembangan laporan dari satu tempat.
- Jika kelak diperlukan notifikasi persisten, jumlah belum dibaca, preferensi pengguna, dan riwayat pengiriman, perlu rancangan tabel dan RLS terpisah sebelum migrasi.

### Batas pengujian
- Kartu Operator bersama kini memiliki 13 tujuan: 11 panel sebelumnya ditambah Direktori Wilayah dan Pemberitahuan Aktivitas.
- Pemeriksaan statis memastikan elemen panel, tombol navigasi, label role, serta pemanggilan pemuat data sudah ditambahkan. Belum ada browser test, akun Operator nyata, atau pengujian lintas desa.
