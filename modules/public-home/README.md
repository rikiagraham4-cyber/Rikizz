# Beranda Publik Menui Digital

Modul ini adalah pintu masuk publik bergaya feed video vertikal. Feed video memakai halaman dan modul Video Menui yang sudah ada melalui iframe; file Video Menui tidak disalin atau diubah.

## Batas perubahan
- CSS dan JavaScript hanya milik folder `modules/public-home/`.
- Tidak mengubah `index.html`, autentikasi, Supabase, dashboard, atau database.
- Tautan layanan mengarah ke halaman publik yang sudah ada.
- Halaman ini belum dijadikan beranda utama GitHub Pages. Uji dulu melalui `modules/public-home/`.

## Uji sebelum integrasi
1. Buka `modules/public-home/index.html` melalui GitHub Pages.
2. Pastikan feed video tampil dan bisa digeser.
3. Uji tombol unggah, suka, komentar, dan login sesuai kebijakan akses yang sudah ada.
4. Uji navigasi Status, Informasi, dan Akun.
5. Periksa tampilan HP dan laptop.

Setelah lolos pengujian dan disetujui, barulah rute beranda utama dapat dialihkan pada tahap terpisah.
