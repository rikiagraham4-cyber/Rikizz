# Manifest Implementasi Kartu Jabatan untuk 12 Desa

Tanggal audit: 31 Desember 2026  
Cabang kerja: `audit/standarisasi-kartu-desa`  
Acuan: modul sumber Desa Wawongkolono pada cabang `main`.

## Tujuan

Menampilkan kerangka kartu jabatan yang konsisten di 12 desa: Buranga, Kofalagadi, Morompaitonga, Ngapaea, Padalaa, Padei Darat, Padei Laut, Samarengga, Tafagapi, Terebino, Torukuno, dan Ulunipa. Wawongkolono tetap menjadi desa percontohan dan tidak diubah oleh pekerjaan ini.

## Temuan implementasi

- Seluruh 12 halaman beranda desa ditemukan.
- Seluruh 120 halaman pintu masuk jabatan (12 desa × 10 jabatan) ditemukan.
- Halaman pintu masuk yang diperiksa masih berupa pengantar alur kerja dan tautan ke portal pusat. Keberadaan halaman tidak membuktikan bahwa kartu operasional telah tersedia.
- Modul JavaScript kerja yang menjadi acuan tersedia pada Wawongkolono. Modul-modul ini memeriksa peran dan cakupan desa sebelum dirender.
- Jangan menyalin data penduduk, KK, transaksi, maupun identitas akun Wawongkolono ke desa lain.

## Struktur acuan Wawongkolono

### Kepala Desa — 18 kartu, 4 kelompok

1. Kepemimpinan, Keputusan dan Pembinaan (4): Pusat Arahan, Penugasan & Evaluasi Hasil; Agenda Pemerintahan Desa; Pemantauan Kehadiran Aparatur; Kegiatan Pemerintahan Desa.
2. Pelayanan, Administrasi dan Perlindungan Warga (7): Ringkasan Data Penduduk; Ringkasan Keluarga; Pengawasan Mutasi Penduduk; Persetujuan Pelayanan Surat; Surat Masuk, Keluar & Disposisi; Pengawasan Pelayanan Masyarakat; Laporan Dusun & Lingkungan.
3. Pembangunan Desa dan Pengawasan Keuangan (4): Rencana & Progres Pembangunan; Realisasi Program Pembangunan; Dokumentasi Pembangunan; Pengawasan APB Desa.
4. Pelaporan dan Dokumen Pemerintahan (3): Laporan Penyelenggaraan Pemerintahan Desa; Arsip, Keputusan & Dokumen Resmi; Surat Edaran & Instruksi Kecamatan.

### Sekretaris Desa — tepat 15 kartu, 4 kelompok

1. Administrasi Kependudukan (2): Pendataan dan Pemeriksaan Penduduk; Pemeriksaan Data Kartu Keluarga.
2. Administrasi dan Persuratan (3): Pemeriksaan Pengajuan Surat; Surat Masuk dan Keluar; Arsip Digital Resmi.
3. Koordinasi Pemerintahan Desa (3): Koordinasi Tugas Perangkat; Agenda dan Rapat Desa; Surat Edaran dan Instruksi.
4. Pengawasan dan Pelaporan (7): Pemeriksaan Mutasi Penduduk; Monitoring Pelayanan Desa; Pemeriksaan Laporan Dusun; Program dan Kegiatan Desa; Absensi Khusus Sekretaris Desa; Rekap Laporan untuk Kepala Desa; Evaluasi Administrasi.

**Penguncian:** jumlah dan nama 15 kartu Sekdes tidak boleh ditambah, dikurangi, atau diganti tanpa persetujuan eksplisit pengguna.

### Operator Desa — 7 kartu

Data Penduduk; Data Keluarga; Input Pengajuan Surat; Arsip Dokumen; Laporan Dusun & Wilayah; Layanan Administrasi; Rekap dan Laporan.

### Bendahara Desa — 9 kartu, 3 kelompok

Buku Kas Umum; Buku Pembantu Bank; Keuangan Desa; Anggaran & Realisasi Program; Dokumentasi Pembangunan; Laporan Keuangan; Arsip Dokumen; Tugas dari Sekdes; Absensi Bendahara.

### Kepala Dusun — 4 kartu

Data Warga Dusun; Laporan Kondisi Wilayah; Kegiatan/Gotong Royong; Agenda Desa.

### BPD

Struktur acuan memiliki 5 kelompok. Sebagian item ditandai rencana pada kode saat ini; jangan tampilkan sebagai fitur aktif sebelum implementasi dan uji fungsi.

### Kaur, Kasi, RT/RW, dan Staf Desa

Gunakan ruang lingkup tugas sesuai standar kerangka pada `STANDAR-KERANGKA-KARTU-DESA.md`. Kartu harus memiliki fungsi dan alur nyata; jangan membuat tombol dekoratif yang mengaku menyimpan atau memproses data.

## Matriks tujuan

Setiap 12 desa harus memiliki 10 pintu masuk jabatan dengan struktur kartu yang mengacu pada Wawongkolono:

| Desa | Kepala Desa | Sekdes | Operator | Bendahara | 6 jabatan lainnya |
|---|---|---|---|---|---|
| Buranga | Standar Wawongkolono | 15 kartu tetap | 7 kartu | 9 kartu | Ikuti kerangka jabatan |
| Kofalagadi | Standar Wawongkolono | 15 kartu tetap | 7 kartu | 9 kartu | Ikuti kerangka jabatan |
| Morompaitonga | Standar Wawongkolono | 15 kartu tetap | 7 kartu | 9 kartu | Ikuti kerangka jabatan |
| Ngapaea | Standar Wawongkolono | 15 kartu tetap | 7 kartu | 9 kartu | Ikuti kerangka jabatan |
| Padalaa | Standar Wawongkolono | 15 kartu tetap | 7 kartu | 9 kartu | Ikuti kerangka jabatan |
| Padei Darat | Standar Wawongkolono | 15 kartu tetap | 7 kartu | 9 kartu | Ikuti kerangka jabatan |
| Padei Laut | Standar Wawongkolono | 15 kartu tetap | 7 kartu | 9 kartu | Ikuti kerangka jabatan |
| Samarengga | Standar Wawongkolono | 15 kartu tetap | 7 kartu | 9 kartu | Ikuti kerangka jabatan |
| Tafagapi | Standar Wawongkolono | 15 kartu tetap | 7 kartu | 9 kartu | Ikuti kerangka jabatan |
| Terebino | Standar Wawongkolono | 15 kartu tetap | 7 kartu | 9 kartu | Ikuti kerangka jabatan |
| Torukuno | Standar Wawongkolono | 15 kartu tetap | 7 kartu | 9 kartu | Ikuti kerangka jabatan |
| Ulunipa | Standar Wawongkolono | 15 kartu tetap | 7 kartu | 9 kartu | Ikuti kerangka jabatan |

## Persyaratan sebelum ditampilkan sebagai fitur aktif

1. Setiap modul menggunakan identitas desa tujuan dan memvalidasi `village_id` serta peran dari profil terverifikasi.
2. Semua query, mutasi, penyimpanan berkas, dan ekspor dibatasi ke desa serta peran yang benar oleh RLS dan validasi server; parameter URL tidak boleh menjadi sumber otorisasi.
3. Navigasi kartu harus menuju fungsi yang benar-benar tersedia. Jika belum ada, tampilkan status “Dalam pengembangan” dan jangan berpura-pura berhasil.
4. Tidak ada data contoh Wawongkolono yang dibawa ke desa lain.
5. Uji akun lintas desa, akun tanpa hak, layar HP, navigasi kembali, penyimpanan, dan kegagalan jaringan.
6. Lakukan pemeriksaan regresi pada Wawongkolono dan halaman umum sebelum merge.
7. Jangan melakukan perubahan database, RLS, akun, atau data warga sebagai bagian dari penyesuaian tampilan tanpa persetujuan terpisah.

## Status pekerjaan

Dokumen ini adalah manifest pemetaan, bukan bukti bahwa kartu telah dipasang atau fitur aktif. Perubahan produksi belum dilakukan. Tahap implementasi berikutnya harus dilakukan bertahap di cabang kerja, lalu diuji sebelum PR siap digabung dan GitHub Pages diperbarui.

Kelurahan Ulunambo tidak termasuk dalam daftar 12 desa ini dan harus tetap memakai identitas serta struktur kelurahan tersendiri.
