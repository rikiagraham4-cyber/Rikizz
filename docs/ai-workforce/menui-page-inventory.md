# Inventaris Halaman dan Menu Menui Digital

**Tanggal audit awal:** 24 Desember 2026  
**Audit ulang:** 26 Desember 2026  
**Repositori:** `rikiagraham4-cyber/Rikizz`  
**Baseline audit awal:** `main@fc2ea4a9bfd660e9936dae6f57960b4d80a08a6f`  
**Baseline audit ulang:** `main@5b9efb96e51f8c30643312a658c9b9602b92981d`  
**Tujuan:** memetakan halaman, menu, pemilik tugas, status kode, integrasi data, dan batas akses sebelum implementasi lanjutan.

> **Batas audit:** status di bawah berasal dari pemeriksaan struktur GitHub dan pembacaan kode statis. Ini bukan bukti bahwa semua tombol, query, RLS, unggah/unduh, atau alur kerja telah berhasil diuji di browser dengan akun nyata. Tidak ada data produksi, skema, autentikasi, RLS, akun Admin, atau deployment yang diubah dalam audit ini.

## 0. Audit ulang struktur — 26 Desember 2026

### Snapshot repositori terbaru
- Baseline `main`: `5b9efb96e51f8c30643312a658c9b9602b92981d`.
- Tree GitHub recursive: **160 entri**.
- Halaman root dengan ekstensi `.html`: **31**. File lama bernama `index. html` (spasi sebelum `html`) juga masih ada dan tidak dihitung sebagai `*.html` biasa; jangan dihapus sebelum rujukannya ditelusuri.
- Folder wilayah khusus yang ada di `main`: hanya `desa/wawongkolono/`. Belum ada folder `kelurahan/`, `kecamatan/`, atau `dinas/`.
- `kantor.html` masih menjadi portal pusat besar (sekitar 450 KB) untuk banyak role dan panel.
- Cakupan wilayah tetap 13 desa: Buranga, Kofalagadi, Morompaitonga, Ngapaea, Padalaa, Padei Darat, Padei Laut, Samarengga, Tafagapi, Terebino, Torukuno, Ulunipa, Wawongkolono; serta **Kelurahan Ulunambo**. Jangan mengubah label Ulunambo menjadi desa.
- `kecamatan.html` masih menjadi pintu redirect ke `kantor.html?portal=kecamatan`. Halaman/unit Perhubungan masih berupa file root, belum folder instansi tersendiri.

### Halaman root baru/temuan tambahan sejak audit awal
| Halaman | Tujuan dan UI | Integrasi yang terlihat | Status dan batas akses |
|---|---|---|---|
| `cetak-surat.html` | Tata letak surat resmi A4, kop, identitas surat, tanda tangan, QR/verifikasi, toolbar cetak | Memeriksa user melalui `auth.getUser()`, membaca `office_letters` berdasarkan ID dan status `Selesai`, lalu mengambil nama desa dari `office_villages` | Ada kode cetak; belum diuji browser. Query klien memakai ID surat, sehingga RLS wajib memastikan user hanya dapat membuka surat yang memang boleh diakses dan desa surat tidak boleh ditentukan dari URL saja |
| `video-menui.html` | Feed video warga, unggah video, pratinjau, komentar, dan muat ulang | Memuat `modules/video-menui/video-menui.js`; feed memakai `menui_social_posts`, interaksi memakai `menui_social_likes` dan `menui_social_comments`, file memakai Storage `menui-media` | UI dan query ditemukan; belum diuji ujung-ke-ujung. Unggah memeriksa login, MIME MP4/WebM, dan ukuran maksimal 80 MB. Kode yang diperiksa belum memvalidasi durasi video 30 menit; RLS tabel dan bucket perlu diuji |

### Modul dan perubahan struktur baru
- `modules/video-menui/`: JS/CSS untuk feed, suka, komentar, unggah, dan Storage. Kode memakai public URL untuk media; kebijakan baca/tulis dan moderasi harus diuji.
- `modules/public-home/`: shell beranda terpisah dengan iframe ke `video-menui.html`. `index.html` root saat audit ini belum memanggil `modules/public-home/index.html`, sehingga shell tersebut belum menjadi entry point utama. File `modules/public-home/index.html` memuat teks literal `\n` setelah stylesheet link; rapikan markup sebelum integrasi.
- `desa/wawongkolono/modules/kegiatan-desa/`: JS/CSS khusus alur kegiatan. Kode mengenali hak buat, review Sekdes, persetujuan Kepala Desa, dan progres petugas; bucket bukti bernama `office-activity-evidence`. Uji sesi nyata, RLS, Storage, dan regresi belum dilakukan.
- `desa/wawongkolono/modules/kepala-desa/ALUR-KERJA.md` dan `AUDIT-AWAL.md`: dokumentasi tambahan tentang batas kewenangan, alur surat/laporan, risiko NIK/KK, dan pekerjaan yang belum diuji.
- Terdapat tujuh migration baru setelah baseline audit awal, terkait pemantauan kehadiran, payroll, interaksi video, validasi keputusan surat, dan alur kegiatan desa. Keberadaan file migration di Git tidak dengan sendirinya membuktikan seluruhnya telah diterapkan pada database produksi.
- Folder `desa/wawongkolono/modules/bpd/` pada `main` masih hanya memiliki README singkat. Implementasi renderer BPD terpisah berada pada Draft PR #78 dan belum menjadi bagian `main`.

### Catatan kualitas dan pekerjaan audit berikutnya
- Batas durasi video maksimal 30 menit belum ditegakkan oleh kode unggah yang diperiksa; saat ini validasi yang terlihat adalah jenis file dan ukuran 80 MB.
- `modules/public-home/` belum terhubung ke `index.html` root dan memiliki teks literal `\\n` yang perlu diperbaiki.
- `cetak-surat.html` perlu uji akses lintas desa: ID surat tidak boleh cukup untuk membuka surat desa lain tanpa otorisasi server/RLS.
- Belum ada folder mandiri untuk 12 desa selain Wawongkolono, Kelurahan Ulunambo, Kecamatan Menui, dan Dinas Perhubungan. Kerangka wilayah harus dibuat bertahap setelah kontrak tenant dan role disepakati.
- Semua status ini berasal dari inspeksi statis GitHub. Belum ada uji browser, JWT/RLS lintas wilayah, atau uji akun nyata dalam audit ulang ini.

## 1. Ringkasan cakupan wilayah

Daftar wilayah berikut ditemukan pada menu wilayah di `index.html` dan `pemerintah.html`.

| Wilayah | Jenis administrasi | Folder ruang kerja khusus pada `main` | Status |
|---|---|---|---|
| Buranga | Desa | Belum ada | Menggunakan portal pusat `kantor.html`; belum ada folder wilayah |
| Kofalagadi | Desa | Belum ada | Menggunakan portal pusat; belum ada folder wilayah |
| Morompaitonga | Desa | Belum ada | Menggunakan portal pusat; belum ada folder wilayah |
| Ngapaea | Desa | Belum ada | Menggunakan portal pusat; belum ada folder wilayah |
| Padalaa | Desa | Belum ada | Menggunakan portal pusat; belum ada folder wilayah |
| Padei Darat | Desa | Belum ada | Menggunakan portal pusat; belum ada folder wilayah |
| Padei Laut | Desa | Belum ada | Menggunakan portal pusat; belum ada folder wilayah |
| Samarengga | Desa | Belum ada | Menggunakan portal pusat; belum ada folder wilayah |
| Tafagapi | Desa | Belum ada | Menggunakan portal pusat; belum ada folder wilayah |
| Terebino | Desa | Belum ada | Menggunakan portal pusat; belum ada folder wilayah |
| Torukuno | Desa | Belum ada | Menggunakan portal pusat; belum ada folder wilayah |
| Ulunambo | **Kelurahan** | Belum ada | Harus tetap berlabel kelurahan, bukan desa |
| Ulunipa | Desa | Belum ada | Menggunakan portal pusat; belum ada folder wilayah |
| Wawongkolono | Desa | `desa/wawongkolono/` | Satu-satunya folder wilayah khusus yang ditemukan; menjadi baseline pertama |

**Hasil cakupan:** 13 desa dan 1 kelurahan. Di luar wilayah tersebut terdapat portal **Kecamatan Menui Kepulauan**, **Kantor Camat Menui**, **Dinas Perhubungan**, dan halaman informasi layanan Dukcapil. Pada baseline ini belum ditemukan folder khusus `kelurahan/`, `kecamatan/`, atau folder per-instansi Dinas Perhubungan. Halaman-halaman tersebut masih berada di root atau di portal pusat.

### Pola navigasi wilayah yang sekarang

1. Warga membuka `index.html` atau `pemerintah.html`.
2. Pilihan wilayah diarahkan ke `kantor.html?desa=<nama-wilayah>`.
3. Portal kecamatan diarahkan melalui `kecamatan.html` ke `kantor.html?portal=kecamatan`.
4. Folder `desa/wawongkolono/index.html` hanya menjadi pintu masuk menuju login pusat: `kantor.html?desa=wawongkolono`.

Parameter URL hanya boleh menjadi pilihan tampilan/rute. **Penentuan tenant dan otorisasi harus berasal dari sesi/profil terverifikasi di server**, bukan dari nilai `desa`, `village_id`, atau `portal` yang dikirim pengguna.

## 2. Status implementasi yang digunakan

- **Ada — perlu uji runtime:** file halaman atau modul ditemukan; fungsi nyata belum otomatis terbukti.
- **UI/navigasi saja:** kode menampilkan menu dan meneruskan navigasi, tetapi modul itu sendiri belum menjalankan operasi data.
- **Redirect:** halaman hanya mengarahkan ke halaman lain.
- **Kerangka/README:** folder ada, tetapi belum berisi halaman dan logika fitur.
- **Belum ada folder wilayah:** wilayah masih memakai portal pusat; belum ada modul wilayah mandiri.
- **Legacy/perlu klarifikasi:** file duplikat atau salinan yang tujuan aktifnya belum dipastikan.

## 3. Inventaris halaman root

Kolom akses menjelaskan rancangan batas yang harus dipertahankan; bukan pengganti pemeriksaan RLS per tabel.

### A. Pintu masuk, pemerintahan, dan administrasi

| Halaman | Tujuan dan navigasi | Komponen/fitur yang tampak | Status kode | Integrasi data dan batas akses |
|---|---|---|---|---|
| `index.html` | Beranda publik; menuju Pemerintah, Kantor Camat, Dinas, pemilihan 14 wilayah, dan menu warga | Header, profil akun, menu sosial, pengumuman, pilihan wilayah, pintasan layanan | UI dan navigasi ditemukan; uji browser belum dilakukan | Bagian publik hanya menampilkan informasi publik. Profil/status warga harus mengikuti akun sendiri dan kebijakan privasi |
| `pemerintah.html` | Pusat informasi pemerintahan dan daftar 14 wilayah | Kartu layanan pemerintahan, papan informasi, daftar desa/kelurahan | Halaman informasi statis ditemukan | Tidak boleh menampilkan data pribadi, keuangan internal, atau dokumen rahasia |
| `masuk.html` | Pintu masuk/pendaftaran akun warga | Form autentikasi dan pengenalan akun | UI login ditemukan; uji autentikasi nyata belum dilakukan | Gunakan autentikasi pusat. Jangan membuat akun atau sesi lokal yang melewati verifikasi server |
| `kantor.html` | Portal kerja utama desa, kecamatan, dan petugas sesuai profil | 26 panel modul teridentifikasi: monitoring wilayah, program, layanan, laporan dusun, penduduk, KK, mutasi, surat, korespondensi, kegiatan, keuangan, BKU, bank, arsip, tugas, agenda, evaluasi, staf, kehadiran, keamanan, penggajian, dan lainnya | Halaman besar sekitar 448 KB; banyak logika dan panel ada, tetapi perlu pemecahan modular dan uji per role | Memuat data dari resource `office_*` dan resource terkait. Semua query harus dibatasi oleh `scope_type`, `village_id`, atau identitas instansi dari profil terverifikasi; RLS tetap menjadi pengaman utama |
| `kecamatan.html` | Pintu masuk Kantor Camat | Pesan pengalihan ke portal kecamatan | **Redirect saja** ke `kantor.html?portal=kecamatan` | Hak Camat/Sekretaris Kecamatan harus diperiksa di portal pusat; parameter URL bukan bukti role |
| `admin.html` | Pengelolaan sistem Menui Digital | Dashboard admin, pengguna/instansi, serta komponen AI pengawas dan auditor | Halaman dan skrip AI ditemukan; uji akses akun Admin belum dilakukan pada audit ini | Hanya role Admin Sistem untuk administrasi platform. Sesuai batas proyek, Admin tidak menjadi operator data internal desa/kecamatan dan akun Admin pemilik tidak boleh diubah tanpa izin |
| `laporan.html` | Halaman rekap terbatas | Judul rekap Suara Menui Kepulauan | Halaman terbatas ditemukan; hanya guard pusat yang tampak pada pemindaian awal | Pastikan autentikasi, sumber data, dan izin pembaca ditentukan sebelum dipakai untuk laporan internal |

### B. Persuratan dan layanan kependudukan

| Halaman | Tujuan dan navigasi | Komponen/fitur yang tampak | Status kode | Integrasi data dan batas akses |
|---|---|---|---|---|
| `ajukan-surat.html` | Warga mengajukan surat | Form pengajuan surat | UI dan pustaka Supabase ditemukan; operasi submit belum diuji | Warga hanya mengajukan atas dirinya/keluarganya sesuai aturan; data masuk ke antrean desa yang benar |
| `lacak-surat.html` | Warga melacak pengajuan | Form kode/status surat | UI dan pustaka Supabase ditemukan; hasil query belum diuji | Tampilkan status minimum dengan kode pelacakan; jangan membuka NIK, KK, isi dokumen privat, atau data pemohon lain |
| `verifikasi-surat.html` | Petugas memeriksa surat | Halaman verifikasi surat pemerintah desa | UI ditemukan; akses dan alur keputusan belum diuji | Operator/Sekdes memverifikasi sesuai tahap; Kepala Desa menyetujui sesuai kewenangan; batasi ke desa penugasan |
| `verifikasi-arsip.html` | Petugas memeriksa arsip digital | Halaman verifikasi arsip | UI ditemukan; akses file dan tanda verifikasi belum diuji | Hanya petugas yang ditugaskan; file privat memakai signed URL sementara dan audit trail |
| `dukcapil-kecamatan.html` | Informasi layanan administrasi kependudukan | Halaman informasi Dukcapil Kecamatan Menui | Halaman informasi ditemukan; tidak tampak sebagai portal data kependudukan langsung | Tidak boleh menjadi salinan database Dukcapil atau menampilkan data identitas warga tanpa kewenangan dan dasar integrasi resmi |

### C. Kecamatan dan Dinas Perhubungan

| Halaman | Tujuan dan navigasi | Komponen/fitur yang tampak | Status kode | Integrasi data dan batas akses |
|---|---|---|---|---|
| `absensi-perhubungan.html` | Absensi pegawai Perhubungan | Form absensi | Kode mengakses `menui_transport_employees` dan `menui_transport_attendance`; uji GPS/kamera belum dilakukan | Pegawai hanya membuat/melihat absensinya sendiri; lokasi harus divalidasi server dan mengikuti aturan jam kerja |
| `daftar-absensi-perhubungan.html` | Pendaftaran pegawai Perhubungan | Form pendaftaran | Halaman ditemukan; pemanggilan penyimpanan belum terkonfirmasi dari pemindaian `.from()` | Pendaftaran harus diverifikasi pejabat berwenang; jangan langsung memberi role aktif |
| `admin-absensi-perhubungan.html` | Pengelolaan akun absensi Perhubungan | Panel akun pegawai | Mengakses `office_staff` dan `menui_transport_employees`; uji role belum dilakukan | Terbatas pada pengelola yang berwenang di instansi tersebut |
| `kepala-dinas-perhubungan.html` | Ruang pimpinan Dinas Perhubungan | Dashboard kepala dinas | Kode mengakses data staf dan absensi; uji browser belum dilakukan | Kepala Dinas mendapat ringkasan dan persetujuan sesuai jabatan, bukan hak admin sistem |
| `operator-perhubungan.html` | Operasional transportasi laut | Panel kapal, jadwal/pelayaran, tiket, scan QR, pergerakan kapal, GPS, operator pelabuhan | Kode UI dan banyak resource Supabase ditemukan; alur tiket/QR/GPS belum diuji ujung-ke-ujung | Operator hanya mengelola kapal/operator yang ditugaskan; cegah nomor kursi/tiket ganda dan simpan jejak verifikasi |
| `jadwal-kapal.html` | Informasi jadwal kapal untuk publik | Daftar jadwal kapal | Kode membaca resource jadwal publik; uji data terbaru belum dilakukan | Hanya jadwal yang sudah diterbitkan operator; jangan menampilkan data penumpang |
| `verifikasi-tiket.html` | Pemeriksaan tiket/QR | Halaman verifikasi tiket | Halaman ditemukan; pemindaian kode dan validasi server belum terbukti | Verifikasi harus memeriksa tiket di server, status pembayaran, perjalanan, dan pemakaian tiket; jangan mengandalkan isi QR dari browser |
| `polling.html` | Polling Suara Menui dan tampilan terkait transportasi | Form responden, grafik, QR, ekspor laporan; terdapat referensi resource polling dan transportasi dalam file yang sama | Kode besar ditemukan; pemisahan mode dan konsistensi data perlu audit khusus | Data responden dibatasi sesuai tujuan polling; hasil publik berupa agregat. Pisahkan data polling dari transaksi tiket/akun pembayaran |
| `polling_seismik_3d_menui (3).html` | Salinan/versi alternatif halaman polling | Halaman polling statis/alternatif | **Legacy/perlu klarifikasi**; tidak tampak query Supabase langsung pada pemindaian awal | Jangan jadikan sumber hasil resmi sebelum dipastikan apakah file ini masih dipakai atau hanya salinan |

### D. Informasi dan layanan sosial warga

| Halaman | Tujuan dan navigasi | Komponen/fitur yang tampak | Status kode | Integrasi data dan batas akses |
|---|---|---|---|---|
| `berita.html` | Berita dan informasi Menui | Daftar/publikasi berita dan media | Mengakses `menui_posts` dan resource media; uji moderasi belum dilakukan | Publik membaca berita terbit; hanya penerbit/moderator yang boleh mengubah |
| `pengaduan.html` | Warga menyampaikan pengaduan | Form pusat pengaduan | UI dan Supabase client ditemukan; penyimpanan belum terkonfirmasi dari pemindaian `.from()` | Pengadu hanya melihat laporan miliknya; petugas melihat laporan sesuai instansi dan penugasan |
| `messenger.html` | Pesan antarwarga | Percakapan, anggota, pesan, blokir, laporan | Mengakses resource profil dan percakapan; uji keamanan pesan belum dilakukan | Pesan hanya dapat dibaca anggota percakapan; dukung blokir, pelaporan, dan audit moderasi |
| `status.html` | Status/foto/video sementara warga | Daftar status dan media | Mengakses status, media, dan profil; uji kedaluwarsa serta privasi belum dilakukan | Pemilik mengelola status sendiri; penonton hanya melihat status yang diizinkan dan belum kedaluwarsa |
| `hiburan.html` | Konten hiburan/video | Daftar konten sosial | Mengakses posting sosial, profil, dan media; uji moderasi belum dilakukan | Publik hanya melihat konten yang boleh dipublikasikan; unggahan harus memiliki moderasi dan pelaporan |
| `live.html` | Siaran langsung | Sesi LIVE, komentar, metode dukungan | Mengakses sesi LIVE dan komentar; uji kontrol siaran belum dilakukan | Host mengendalikan sesi sendiri; komentar mengikuti aturan moderasi dan blokir |
| `live-hadiah.html` | Hadiah LIVE | Hadiah, dompet, transaksi hadiah | Mengakses resource hadiah/dompet/transaksi; uji saldo dan transaksi belum dilakukan | Ini data bernilai/keuangan: validasi saldo dan transaksi wajib server-side, audit lengkap, tidak boleh mengandalkan saldo browser |
| `jual-beli.html` | Pasar warga | Daftar produk/iklan jual-beli | Mengakses listing, profil, dan media; pemeriksaan sintaks sebelumnya perlu dituntaskan sebelum dinyatakan lulus | Pemilik mengelola listing sendiri; publik hanya melihat listing aktif; perlu moderasi dan pelaporan |

### E. File khusus/duplikat

| Halaman | Tujuan dan navigasi | Status dan tindakan aman |
|---|---|---|
| `index. html` | Nama file mirip `index.html`, tetapi memiliki spasi | **Legacy/perlu klarifikasi.** Jangan dihapus atau diubah sampai seluruh tautan dan riwayat penggunaannya diperiksa |

## 4. Inventaris ruang kerja Desa Wawongkolono

Folder `desa/wawongkolono/` berisi pintu masuk, konfigurasi tampilan, aset CSS, dan folder per modul. File konfigurasi menyatakan identitas desa untuk tampilan; komentarnya sendiri menegaskan bahwa konfigurasi itu **bukan sumber otorisasi atau keamanan tenant**.

| Ruang/jabatan | Tujuan dan navigasi | UI/fitur yang ditemukan | Status implementasi | Rancangan integrasi dan akses |
|---|---|---|---|---|
| Kepala Desa | Ruang kendali pimpinan; membuka panel kerja pusat melalui callback navigasi | 4 kelompok dan 18 menu: kepemimpinan, pelayanan warga, pembangunan/keuangan, pelaporan/dokumen | JS dan CSS ada; modul JS membangun menu dan menavigasikan ke panel pusat. Belum menjadi data layer mandiri dan belum diuji browser | Hak persetujuan dan pengawasan pada data desa sendiri; ringkasan kehadiran desa sendiri; tidak mendapat daftar aktif seluruh kecamatan; data NIK/KK lengkap tidak ditampilkan |
| Sekretaris Desa | Pusat administrasi, koordinasi, pemeriksaan persuratan, dan pelaporan | 3 kelompok dan 12 menu: surat, arsip, tugas, agenda, edaran, pemeriksaan mutasi, monitoring layanan, laporan dusun, absensi Sekdes, laporan pimpinan, evaluasi | JS dan CSS ada; validasi role `sekretaris_desa`, `scope_type=desa`, dan slug Wawongkolono ada. Klik hanya meneruskan tab melalui callback; operasi data harus disediakan portal pusat | Verifikasi surat/mutasi, koordinasi perangkat, laporan, dan absensi akun sendiri; tidak mengambil alih pencatatan keuangan Bendahara |
| Operator Desa | Pendataan rutin, administrasi warga, pengajuan mutasi, dan pelayanan awal | Folder hanya berisi README | **Kerangka/README**; belum ada halaman modul khusus di folder | Form penduduk/KK dan dokumen hanya untuk `village_id` dari profil; impor harus deduplikasi NIK, validasi, pratinjau, dan audit |
| Bendahara Desa | Pembukuan, transaksi, anggaran, bukti, dan laporan keuangan | Folder hanya berisi README | **Kerangka/README**; belum ada halaman modul khusus di folder | Modul keuangan hanya untuk Bendahara dan pejabat pemeriksa sesuai tahap; pisahkan input transaksi, persetujuan, BKU, buku bank, dan ekspor |
| BPD | Pengawasan penyelenggaraan desa dan penyaluran aspirasi | Folder hanya berisi README | **Kerangka/README** | Akses baca ringkasan dan dokumen pengawasan yang ditugaskan; tidak boleh mengubah data induk penduduk atau transaksi |
| Kepala Dusun | Pendataan wilayah, laporan lapangan, dan tindak lanjut warga | Folder hanya berisi README | **Kerangka/README** | Batasi data ke dusun penugasan; laporan diteruskan ke Sekdes/Kepala Desa; hindari akses penuh NIK/KK dan keuangan |
| Mutasi Penduduk (folder desa) | Modul terpisah untuk masuk, keluar, pindah dalam desa, kelahiran, kematian, dan perubahan data | README khusus ada; kode operasional berada pada modul bersama `modules/mutasi-penduduk/` | Folder khusus desa masih README; modul bersama JS/CSS dan migration sudah ada, tetapi alur login, unggah, persetujuan, dan ekspor belum diuji langsung pada audit ini | Operator mengajukan, Sekdes memeriksa, Kepala Desa memutuskan; arsipkan status/riwayat, jangan hapus permanen; dokumen privat dan signed URL; semua operasi dibatasi desa penugasan |

### Modul bersama yang terhubung ke portal pusat

- `modules/home-dashboard/`: CSS dashboard tersedia; sebagian perilaku beranda masih berada di `index.html`.
- `modules/document-tools/`: JS/CSS tersedia dan dipanggil dari `kantor.html`; menyediakan ekspor dari tabel yang sedang tampil serta unggah dokumen. Keberhasilan unggah, izin bucket, dan akses lintas role belum diuji langsung.
- `modules/mutasi-penduduk/`: JS/CSS dan migration terkait tersedia. README menjelaskan alur Operator → Sekdes → Kepala Desa serta status pindah/meninggal/kelahiran/perubahan data. Uji ujung-ke-ujung belum dilakukan.
- `core/`: belum ditemukan sebagai folder terpisah pada baseline; autentikasi dan banyak logika bersama masih berada pada file root/portal pusat.

## 5. Peta jabatan, tupoksi, dan batas akses yang harus dipenuhi

| Jabatan/kelompok | Tugas digital utama | Akses yang diperbolehkan | Akses yang harus ditolak |
|---|---|---|---|
| Admin Sistem | Kelola akun platform, status akun, konfigurasi dan pemantauan teknis | Metadata akun/instansi dan administrasi platform | Tidak otomatis membuka isi ruang kerja desa/kecamatan, NIK/KK, atau keuangan internal |
| Camat | Pengawasan layanan dan aparatur tingkat Kecamatan Menui, rekap keaktifan, disposisi/koordinasi kecamatan | Ringkasan lintas wilayah yang memang menjadi kewenangan kecamatan; daftar kehadiran/keaktifan aparatur sesuai kebijakan | Tidak otomatis memperoleh hak ubah data induk desa atau transaksi Bendahara |
| Sekretaris Kecamatan | Administrasi kantor kecamatan, surat, agenda, arsip, dan tindak lanjut | Data administrasi kecamatan dan tugas yang ditugaskan | Tidak mengambil alih akun Admin Sistem atau transaksi desa |
| Kepala Desa | Memimpin, memberi arahan, menyetujui proses, mengawasi layanan dan pembangunan | Ringkasan desa, persetujuan, laporan, dokumen resmi sesuai kewenangan | Tidak melihat daftar aktif seluruh kecamatan; tidak mengakses NIK/KK lengkap tanpa kebutuhan dan izin |
| Sekretaris Desa | Koordinasi perangkat, administrasi, persuratan, arsip, agenda, pemeriksaan mutasi, laporan | Data administrasi desa dan tugas yang ditugaskan; absensi akun sendiri | Tidak membuat transaksi/pembukuan Bendahara |
| Operator Desa | Input dan pemutakhiran data, layanan awal, impor, pengajuan mutasi, administrasi rutin | Data operasional desa sesuai penugasan dan kebutuhan tugas | Tidak menyetujui mutasi final atau mengubah pembukuan |
| Bendahara Desa | APBDes, transaksi, BKU, buku pembantu bank, bukti, laporan | Data keuangan desa sesuai penugasan | Tidak mengelola identitas penduduk secara penuh atau data desa lain |
| BPD | Pengawasan, musyawarah, aspirasi, evaluasi ringkasan | Dokumen/rekap pengawasan yang ditugaskan | Tidak mengubah data induk, persuratan operasional, atau transaksi |
| Kepala Dusun | Pendataan dan laporan lingkungan/dusun, tindak lanjut lapangan | Data wilayah dusun sesuai tugas | Tidak membuka seluruh data identitas/keuangan desa |
| Petugas Dinas Perhubungan | Operasional jadwal, kapal, tiket, scan, pelabuhan, pengaduan, dan absensi | Data Dinas Perhubungan sesuai instansi/penugasan | Tidak mengakses data internal desa/kecamatan di luar kewenangan |
| Masyarakat | Pengajuan layanan, pelacakan, pengaduan, dan informasi publik | Data milik sendiri dan informasi yang telah dipublikasikan | Tidak melihat data pemohon lain, dokumen privat, daftar staf internal, atau keuangan desa |

## 6. Peta integrasi data yang terlihat pada kode

Nama berikut merupakan resource yang dipanggil dari `kantor.html` atau halaman terkait. Pemeriksaan statis ini belum memastikan setiap nama adalah tabel, view, RPC, atau Storage bucket; verifikasi skema dan RLS harus dilakukan terpisah sebelum integrasi baru.

**Administrasi desa/kecamatan yang dirujuk portal pusat:** `office_villages`, `office_staff`, `office_residents`, `office_households`, `office_resident_identity`, `office_resident_mutations`, `office_resident_mutation_events`, `office_letters`, `office_correspondence`, `office_activities`, `office_tasks`, `office_documents`, `office_village_budgets`, `office_village_programs`, `office_village_program_finance`, `office_village_program_evidence`, `office_village_service_reports`, `office_village_field_reports`, `office_finance_entries`, `office_finance_requests`, `office_payroll_slips`, `office_attendance_sites`, `office_attendance_requests`, `office_attendance_records`, `office_staff_leave_requests`, `office_staff_development_records`, `office_staff_skp_targets`, `office_agency_records`.

**Perhubungan yang dirujuk halaman terkait:** `menui_transport_employees`, `menui_transport_attendance`, `menui_ship_movements`, `menui_transport_sailings`, `menui_ticket_orders`, `menui_ticket_scan_logs`, `menui_transport_vessels`, `menui_public_schedules`, `menui_ship_gps_locations`, `menui_port_operator_submissions`, `menui_ticket_fares`.

**Resource file/bucket yang juga perlu diverifikasi tipenya:** `office-archives`, `office-attendance-photos`, `office-resident-documents`, `office-household-files`, `office-program-evidence`, `menui-ticket-payment-proofs`, dan resource media.

### Kontrak tenant dan privasi

1. Ambil identitas pengguna dari sesi autentikasi dan profil yang sudah diverifikasi.
2. Tentukan `scope_type` (`desa`, `kecamatan`, atau `dinas`) dan `village_id`/ID instansi dari profil server-side.
3. Tolak akses jika akun tidak aktif, role tidak sesuai, atau wilayah tidak cocok.
4. Jangan mempercayai query string, form, localStorage, atau hidden input untuk menentukan `village_id`.
5. RLS harus menguji role dan tenant pada setiap operasi baca/tulis; UI menyembunyikan tombol saja tidak cukup.
6. Data NIK/KK, dokumen identitas, data keuangan, dan file bukti memakai pembatasan khusus serta audit trail.
7. Mutasi/kematian/duplikasi menggunakan status dan arsip, bukan penghapusan permanen.
8. Data Camat harus berupa ringkasan dan monitoring sesuai kewenangan; ruang Kepala Desa tetap terisolasi pada satu desa.

## 7. Risiko dan temuan yang perlu ditindaklanjuti

1. **Cakupan folder belum lengkap:** baru Wawongkolono memiliki folder wilayah khusus. Wilayah lain masih bergantung pada portal pusat.
2. **Menu belum sama dengan fitur aktif:** ruang Sekdes dan Kepala Desa memiliki menu navigasi, tetapi operasi datanya masih bergantung pada panel pusat. Bendahara, Operator, BPD, dan Kepala Dusun pada folder desa masih README.
3. **Portal pusat terlalu besar:** `kantor.html` sekitar 448 KB dan memuat banyak role, query, panel, serta integrasi. Pecah satu modul pada satu waktu; jangan refactor massal.
4. **Privasi NIK/KK masih perlu review API:** PR draft #49 mencatat pembatasan UI dan policy tertentu, tetapi nomor KK masih berada di tabel rumah tangga yang dapat dibaca Kepala Desa; pembatasan kolom melalui RLS belum tuntas dan uji JWT/browser belum dilakukan. Jangan klaim data identitas sepenuhnya terlindungi.
5. **Konsistensi polling:** `polling.html` memuat referensi resource polling sekaligus transportasi; audit pemisahan data dan mode transportasi diperlukan.
6. **File ambigu:** `index. html` (nama mengandung spasi) dan `polling_seismik_3d_menui (3).html` perlu ditelusuri pemanggilnya sebelum diubah/dihapus.
7. **Uji runtime belum ada pada audit ini:** belum dilakukan login akun uji per jabatan, uji HP, uji GPS/kamera, upload/download, uji isolasi tenant, maupun uji RLS langsung.
8. **Status implementasi bukan status produksi:** keberadaan file, tabel yang dipanggil, atau tombol menu tidak membuktikan operasi berhasil atau aman.

## 8. Urutan pekerjaan berikutnya

1. Jadikan Desa Wawongkolono baseline: lengkapi satu modul per tahap, dimulai dari modul yang masih README dan memiliki kontrak data jelas.
2. Uji ulang ruang Sekdes dan Kepala Desa: setiap menu harus membuka panel yang benar, tidak duplikat, role guard bekerja, dan data hanya milik Wawongkolono.
3. Bangun modul Bendahara Wawongkolono terpisah (JS/CSS/README) setelah pemetaan tabel dan izin baca/tulis diverifikasi; sertakan absensi Bendahara hanya setelah kontrak absensinya jelas.
4. Lengkapi Operator, BPD, dan Kepala Dusun sesuai tupoksi; jangan menyalin modul yang belum teruji ke desa lain.
5. Audit keamanan per tabel/bucket dan uji JWT untuk setiap role; fokus khusus pada NIK/KK, file privat, dan pemisahan `village_id`.
6. Setelah baseline Wawongkolono diuji dan disetujui, buat konfigurasi dan halaman wilayah lain menggunakan template yang tervalidasi. Ulunambo tetap bertipe kelurahan.
7. Buat ruang kerja Kecamatan Menui dan Dinas Perhubungan terpisah dengan scope instansi; Camat mendapatkan monitoring lintas wilayah yang sah, bukan akses bebas ke seluruh data.

## 9. Bukti pemeriksaan pada audit ini

- Struktur Git ditelusuri dari tree recursive `main`: 137 entri pada baseline yang diperiksa.
- Daftar 14 wilayah dicocokkan dengan pilihan pada `index.html` dan daftar pada `pemerintah.html`.
- `kecamatan.html` dibaca dan dipastikan mengalihkan ke `kantor.html?portal=kecamatan`.
- `kantor.html` dibaca secara statis: 10 nilai role utama teridentifikasi dan 26 panel modul ditemukan.
- File JS/CSS/README ruang Sekdes, Kepala Desa, Bendahara, Operator, BPD, Kepala Dusun, dan Mutasi Penduduk ditinjau.
- Halaman root diperiksa untuk judul, heading, script, dan referensi `.from()` yang terlihat.
- Tidak ada perubahan database atau produksi selama audit.

**Kesimpulan:** portal pusat sudah memiliki banyak halaman dan panel, tetapi cakupan folder wilayah khusus masih baru pada Wawongkolono. Sebagian menu jabatan masih berupa navigasi/kerangka. Tahap berikut harus mengubah satu modul Wawongkolono dari kerangka menjadi alur kerja yang diuji, sambil mempertahankan pemisahan tenant dan privasi data.
