# Standar Kerangka Kartu Pemerintah Desa — Menui Digital

Status: rancangan struktur untuk penyeragaman; bukan pernyataan bahwa semua fitur telah aktif.

## Tujuan
Menjadikan Desa Wawongkolono sebagai acuan struktur ruang kerja untuk 12 desa lain. Setiap desa memakai susunan jabatan dan kelompok kartu yang sama, tetapi seluruh data, identitas wilayah, serta hak akses tetap terpisah berdasarkan profil terverifikasi dan kebijakan RLS.

## Desa yang mengikuti standar
Buranga, Kofalagadi, Morompaitonga, Ngapaea, Padalaa, Padei Darat, Padei Laut, Samarengga, Tafagapi, Terebino, Torukuno, dan Ulunipa.

## Standar kartu per jabatan

### 1. Kepala Desa
- Ringkasan Data Penduduk
- Ringkasan Keluarga
- Pengawasan Mutasi Penduduk
- Persetujuan Pelayanan Surat
- Surat Masuk/Keluar dan Disposisi
- Pelayanan Masyarakat
- Pengawasan Dusun
- Pembangunan Desa
- Pengawasan Keuangan/APBDes
- Laporan dan Evaluasi

Alur: menerima laporan/permohonan → memeriksa bukti dan kewenangan → menyetujui, menolak, atau memberi tindak lanjut sesuai fitur yang benar-benar tersedia → memantau hasil → arsip.

Batas: ringkasan pimpinan tidak membuka NIK/nomor KK atau detail pribadi yang tidak diperlukan. Persetujuan keuangan mengikuti alur khusus dan tidak boleh disamakan dengan akses pembukuan Bendahara.

### 2. Sekretaris Desa
**Wajib mempertahankan tepat 15 kartu seperti Wawongkolono. Jangan menambah, mengurangi, atau mengganti nama tanpa persetujuan pemilik proyek.**
1. Data Penduduk
2. Data Kartu Keluarga
3. Pelayanan Surat
4. Surat Masuk/Keluar
5. Tugas Perangkat
6. Agenda Desa
7. Surat Edaran
8. Mutasi Penduduk
9. Monitoring Pelayanan
10. Laporan Lapangan
11. Absensi Sekretaris
12. Kegiatan Desa
13. Arsip
14. Laporan
15. Evaluasi

Peran Sekdes adalah koordinasi, pemeriksaan, validasi, disposisi, pemantauan, dan arsip sesuai hak akses. Input data penduduk baru tetap pada Operator jika demikian ditetapkan oleh alur pusat.

### 3. Operator Desa
- Dashboard Operator
- Data Penduduk
- Data Kartu Keluarga
- Mutasi Penduduk
- Pelayanan Surat
- Surat Masuk/Keluar
- Arsip
- Dusun dan RT/RW
- Kegiatan
- Laporan
- Upload/Unduh
- Absensi
- Tugas Sekdes
- Notifikasi

Alur data: input → validasi format dan duplikasi → simpan sesuai desa → catat perubahan/audit → kirim untuk pemeriksaan bila diperlukan. Tidak boleh menyetujui permohonan atas nama pimpinan.

### 4. Bendahara Desa
- Buku Kas Umum
- Buku Pembantu Bank
- Buku Pembantu Pajak
- Anggaran dan Realisasi APBDes
- Pengajuan Pengeluaran
- Bukti Transaksi
- Dokumentasi Pembangunan
- Rekonsiliasi
- Laporan Keuangan

Alur pengeluaran: Bendahara mengajukan → Kepala Desa/pihak berwenang menyetujui atau menolak → Bendahara mencatat pembayaran dan bukti → rekonsiliasi dan pelaporan. Kartu tidak boleh menampilkan data gaji individual kepada Camat atau peran yang tidak berwenang.

### 5. Kaur Desa
- Daftar Tugas Urusan
- Dokumen dan Administrasi Bidang
- Agenda/Pekerjaan
- Pengajuan Pemeriksaan
- Arsip Bukti
- Laporan Bidang

Isi rinci mengikuti bidang Kaur yang benar-benar ditugaskan di desa; jangan mengarang kewenangan atau mengaktifkan akses lintas bidang.

### 6. Kasi Desa
- Rencana Kegiatan Bidang
- Pelaksanaan dan Progres
- Target dan Indikator
- Dokumentasi/Bukti
- Kendala dan Tindak Lanjut
- Laporan Bidang

Alur: rencana → pemeriksaan → pelaksanaan → dokumentasi → evaluasi → laporan.

### 7. Kepala Dusun
- Data Warga Dusun (sesuai hak akses)
- Laporan Kondisi Wilayah
- Kegiatan dan Gotong Royong
- Agenda Desa
- Aspirasi/Permintaan Warga
- Pemantauan Tindak Lanjut

Data dibatasi pada dusun yang ditugaskan.

### 8. BPD
- Aspirasi dan Musyawarah
- Peraturan dan Keputusan
- Pengawasan Pemerintahan/Program
- Pengawasan APBDes secara pengawasan, bukan pembukuan
- Evaluasi Kinerja Pemerintah Desa
- Administrasi Kelembagaan
- Absensi BPD

### 9. RT/RW
- Data Lingkungan Terbatas
- Pengantar/Permohonan Warga
- Laporan Kejadian dan Kondisi Lingkungan
- Aspirasi Warga
- Status Tindak Lanjut

RT/RW hanya mengakses lingkungan yang ditugaskan; tidak mendapat akses penuh ke basis data penduduk atau keuangan desa.

### 10. Staf Desa
- Daftar Penugasan
- Pekerjaan Berjalan
- Unggah Hasil/Bukti
- Permintaan Pemeriksaan
- Riwayat dan Arsip Tugas
- Notifikasi

## Kontrak teknis dan keamanan
- Autentikasi, sesi, profil, koneksi Supabase, dan otorisasi tetap terpusat.
- Setiap modul hanya dipanggil setelah status akun, jabatan, scope desa, dan village_id diverifikasi.
- village_id tidak boleh dipercaya dari URL atau input browser; gunakan profil terverifikasi dan RLS.
- Setiap query/aksi harus dibatasi ke desa dan lingkup tugas yang sesuai.
- Tidak ada penghapusan permanen untuk data administrasi tanpa prosedur dan persetujuan yang ditetapkan.
- Setiap perubahan penting harus memiliki jejak audit.
- Jangan menganggap kartu, tombol, atau halaman yang tampil berarti fitur sudah terhubung atau operasional.

## Tahapan penerapan
1. Audit kesesuaian isi dan tautan modul Wawongkolono sebagai sumber acuan.
2. Cocokkan 10 jabatan dan kartu pada tiap desa.
3. Samakan struktur UI dan metadata kartu tanpa menyalin data warga.
4. Hubungkan fungsi secara bertahap setelah backend/RLS tersedia.
5. Uji setiap peran dengan akun uji, termasuk pembatasan lintas desa.
6. Uji HP dan laptop, cetak/ekspor, serta regresi sebelum rilis.

## Status awal
- Halaman 12 desa telah memiliki 10 tautan jabatan, tetapi masih berupa pintu masuk/kerangka.
- Halaman jabatan Buranga yang diperiksa menampilkan ringkasan tugas, alur umum, dan tautan login pusat; ini bukan bukti bahwa formulir, penyimpanan, persetujuan, dan laporan telah berfungsi.
- Modul Wawongkolono sendiri memiliki tingkat implementasi yang berbeda antarjabatan. Setiap modul tetap harus diuji sebelum dijadikan fitur operasional.
- Dokumen ini hanya menetapkan standar kerja. Belum ada perubahan database, hak akses, atau website utama.
