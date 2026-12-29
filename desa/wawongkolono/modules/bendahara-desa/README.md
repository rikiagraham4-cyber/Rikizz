# Bendahara Desa — Desa Wawongkolono

Ruang kerja Bendahara disusun sesuai tupoksi penatausahaan keuangan desa:
- Buku Kas Umum dan Buku Pembantu Bank.
- Pencatatan penerimaan/pengeluaran dan bukti transaksi.
- Pemantauan anggaran serta realisasi APBDes/DD/ADD.
- Dokumentasi bukti kegiatan, laporan keuangan, dan arsip.
- Tugas administrasi dan absensi pribadi.

## Batas kewenangan
Bendahara mencatat transaksi dan menyiapkan pertanggungjawaban. Persetujuan pengeluaran tetap melalui Kepala Desa sesuai alur yang ditetapkan. Data teknis program tidak diubah oleh modul ini.

## Integrasi
- File JS/CSS terisolasi dan menggunakan namespace MenuiWawongkolonobendaharaDesa.
- Menu membuka panel lama yang sudah tersedia agar transaksi historis tetap dipakai dan tidak dibuat ulang.
- Autentikasi, Supabase, RLS, dan audit tetap menggunakan sistem pusat.
- Tidak ada tabel, akun, transaksi, atau data lama yang dihapus/diubah oleh penambahan dashboard ini.

## Status
Dashboard jabatan dan pengelompokan tupoksi terpasang pada branch pengembangan. Setiap panel tujuan tetap perlu diuji dengan akun Bendahara asli sebelum dinyatakan lulus operasional.
