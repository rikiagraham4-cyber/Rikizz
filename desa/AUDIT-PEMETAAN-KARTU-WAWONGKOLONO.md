# Audit Pemetaan Kartu Desa — Tahap 1 (Acuan Wawongkolono)

Tanggal pemeriksaan: 31 Desember 2026
Sumber: branch `main`, berkas modul dan README yang tercatat pada repositori.
Tujuan: memetakan struktur nyata Wawongkolono sebelum menyalin kerangka ke 12 desa lain.

## Ringkasan temuan

| Jabatan | Struktur yang ditemukan pada Wawongkolono | Status bukti |
|---|---|---|
| Kepala Desa | 4 kelompok, 18 kartu pada daftar `groups` JS; 7 menu prioritas pada ALUR-KERJA.md | UI dan beberapa alur khusus ada; tidak seluruhnya operasional |
| Sekretaris Desa | 4 kelompok, tepat 15 kartu pada `ITEMS` JS | Renderer navigasi ada; fungsi bergantung portal pusat |
| Operator Desa | 7 kartu navigasi pada `MODULE.menu` + panel tugas | Sebagian navigasi dan alur tugas terhubung; bukan 14 menu pada daftar harapan lama |
| Bendahara Desa | 3 kelompok, 9 kartu | Renderer navigasi ke panel pusat; bukan pembukuan mandiri di file ini |
| Kepala Dusun | 2 kelompok, 4 kartu | Renderer navigasi; data dusun harus dibatasi penugasan/RLS |
| BPD | 5 kelompok; beberapa kartu berstatus `planned: true` | Spesifikasi rinci ada, tetapi sebagian kartu belum menjadi formulir operasional |

## Temuan rinci

### Kepala Desa
File: `desa/wawongkolono/modules/kepala-desa/kepala-desa.js`

Empat kelompok:
1. Kepemimpinan, Keputusan dan Pembinaan (4 kartu): Pusat Arahan/Penugasan/Evaluasi, Agenda, Pemantauan Kehadiran, Kegiatan.
2. Pelayanan, Administrasi dan Perlindungan Warga (7 kartu): Ringkasan Penduduk, Ringkasan Keluarga, Pengawasan Mutasi, Persetujuan Surat, Surat Masuk/Keluar/Disposisi, Pengawasan Pelayanan, Laporan Dusun.
3. Pembangunan Desa dan Pengawasan Keuangan (4 kartu): Rencana/Progres Pembangunan, Realisasi Program, Dokumentasi Pembangunan, Pengawasan APB Desa.
4. Pelaporan dan Dokumen Pemerintahan (3 kartu): Laporan Penyelenggaraan, Arsip/Keputusan/Dokumen, Surat Edaran/Instruksi.

Catatan penting:
- Daftar JS memuat 18 kartu, sedangkan `ALUR-KERJA.md` menyebut tujuh menu prioritas. Keduanya perlu diselaraskan agar spesifikasi dan tampilan tidak berbeda.
- Terdapat fungsi aktif untuk beberapa alur tugas, persetujuan surat, review laporan dusun, dan ekspor. Namun README menyebut pengembalian surat dengan catatan dan penyimpanan disposisi belum tersedia; mutasi dan monitoring pelayanan masih baca/pantau.
- Kartu Pembangunan dan Pengawasan Keuangan harus diaudit satu per satu pada renderer dan query-nya sebelum dianggap siap.

### Sekretaris Desa
File: `desa/wawongkolono/modules/sekretaris-desa/sekretaris-desa.js`

Empat kelompok dengan tepat 15 kartu:
- Administrasi Kependudukan: 2 kartu.
- Administrasi dan Persuratan: 3 kartu.
- Koordinasi Pemerintahan Desa: 3 kartu.
- Pengawasan dan Pelaporan: 7 kartu.

Batas yang harus dipertahankan:
- Tepat 15 kartu. Jangan tambah, hapus, atau ubah nama tanpa persetujuan.
- Input/perubahan data induk penduduk tetap dilakukan Operator sesuai kontrak modul.
- Sekdes memeriksa, memvalidasi, mengoordinasikan, memantau, dan mengarsipkan.
- Modul UI mengirim navigasi ke portal pusat; tidak membuat auth atau query Supabase sendiri.

### Operator Desa
File: `desa/wawongkolono/modules/operator-desa/operator-desa.js`

Tujuh kartu navigasi yang benar-benar tercantum pada modul:
1. Data Penduduk
2. Data Keluarga
3. Input Pengajuan Surat
4. Arsip Dokumen
5. Laporan Dusun & Wilayah
6. Layanan Administrasi
7. Rekap dan Laporan

Terdapat panel tugas Kepala Desa dengan pembacaan tugas untuk akun operator dan pengiriman progres melalui RPC `office_update_task_progress`.
Catatan: daftar menu yang pernah direncanakan untuk Operator berjumlah lebih banyak. Jangan menganggap menu rencana tersebut sudah tersedia di renderer saat ini. Audit portal pusat diperlukan untuk memastikan rute navigasi dan operasi penyimpanan benar-benar bekerja.

### Bendahara Desa
File: `desa/wawongkolono/modules/bendahara-desa/bendahara-desa.js`

Tiga kelompok, sembilan kartu:
- Pembukuan dan Kas Desa: Buku Kas Umum, Buku Pembantu Bank, Keuangan Desa.
- Anggaran dan Realisasi APBDes: Anggaran & Realisasi Program, Dokumentasi Pembangunan.
- Pertanggungjawaban dan Administrasi: Laporan Keuangan, Arsip Dokumen, Tugas dari Sekdes, Absensi Bendahara.

File ini membangun kartu dan meneruskan navigasi ke panel bersama. Ia tidak melakukan query Supabase sendiri. Karena itu keberadaan kartu bukan bukti bahwa transaksi, validasi, approval, dan ekspor berfungsi.
Alur pengeluaran yang harus dipastikan di portal pusat: Bendahara mengajukan → Kepala Desa/pihak berwenang menyetujui/menolak → Bendahara mencatat pembayaran dan bukti → rekonsiliasi/laporan.

### Kepala Dusun
File: `desa/wawongkolono/modules/kepala-dusun/kepala-dusun.js`

Dua kelompok, empat kartu:
- Pelayanan dan Data Wilayah: Data Warga Dusun; Laporan Kondisi Wilayah.
- Kegiatan dan Koordinasi: Kegiatan dan Gotong Royong; Agenda Desa.

Modul menampilkan wilayah penugasan dari profil. Jika dusun belum ditetapkan, modul menyatakan data warga tidak dibuka. Perubahan data induk tetap milik Operator/Sekdes.

### BPD
File: `desa/wawongkolono/modules/bpd/bpd.js`

Lima kelompok:
1. Aspirasi dan Musyawarah Masyarakat.
2. Pembahasan Peraturan dan Keputusan Desa.
3. Pengawasan Pemerintahan, Program, dan APBDes.
4. Evaluasi dan Administrasi Kelembagaan BPD.
5. Kehadiran Anggota BPD.

Sebagian item eksplisit ditandai `planned: true` dan hanya berupa spesifikasi alur, output, data fields, checklist, status, serta dokumen. Kartu yang menavigasi ke ruang bersama juga perlu diuji. BPD melakukan pengawasan, bukan pembukuan Bendahara.

## Perbandingan awal dengan desa lain

Pemeriksaan halaman Buranga menunjukkan 10 tautan jabatan dengan keterangan umum dan alur tiga tahap. Setiap halaman jabatan yang diperiksa (Kepala Desa, Sekretaris Desa, Operator, Bendahara, Kaur, Kasi, Kepala Dusun, BPD, RT/RW, Staf) adalah halaman pengantar dengan tombol menuju portal login pusat. Halaman tersebut belum memuat kelompok kartu rinci seperti modul JS Wawongkolono.

Pemetaan halaman desa lain sebelumnya menunjukkan 12 desa memiliki struktur pintu masuk 10 jabatan yang serupa. Itu tidak membuktikan setiap modul memiliki isi dan fungsi yang sama. Audit isi tiap desa masih diperlukan.

## Keputusan desain untuk tahap berikutnya

1. Gunakan struktur kelompok dan rincian kartu Wawongkolono sebagai referensi; jangan menyalin data warga atau transaksi.
2. Pertahankan tepat 15 kartu Sekdes.
3. Jangan menyamakan jumlah kartu antarjabatan secara paksa; tupoksi setiap jabatan berbeda.
4. Jangan menyalin label “aktif” jika rute, fungsi, backend, dan RLS belum diuji.
5. Sebelum membuat halaman untuk 12 desa, buat manifest per jabatan berisi nama kartu, deskripsi, rute, kewenangan, input/output, status implementasi, dan kebutuhan RLS.
6. Setiap modul baru harus menerima identitas desa dari profil login terverifikasi; jangan percaya slug atau village_id dari URL.
7. Uji akun peran, pemisahan desa, HP/laptop, ekspor, dan regresi sebelum digabung ke main.

## Batas audit

Audit ini membaca struktur file dan deskripsi kode. Ini bukan uji browser dengan akun nyata dan bukan verifikasi menyeluruh terhadap database/RLS atau hasil operasi pada perangkat. Tidak ada perubahan database atau produksi dalam tahap ini.
