# Beranda Publik Menui Digital

Folder mandiri untuk halaman awal berupa feed video vertikal.

## Perilaku halaman
- Feed video memakai halaman Video Menui yang sudah ada melalui iframe.
- Navigasi bawah menyediakan pintu Beranda, Layanan, LIVE, dan Hiburan.
- Video ditampilkan layar penuh dengan gulir vertikal.
- Batas durasi unggahan pada halaman Beranda ini adalah maksimal 30 menit.
- Batas ukuran lama 80 MB dan format MP4/WebM tetap dipertahankan.
- Unggah dan interaksi tetap memakai autentikasi serta aturan akses dari modul video yang sudah ada.

## Batas aman
- Semua perubahan tahap ini hanya berada di `modules/public-home/`.
- Root `index.html` tidak diubah.
- `modules/video-menui/` tidak diubah; validasi durasi dipasang dari shell beranda pada iframe same-origin.
- Tidak mengubah halaman Pemerintah, Hiburan, autentikasi, konfigurasi Supabase, atau database.
- Tombol LIVE dan Hiburan hanya membuka halaman yang sudah ada; tahap ini tidak mengklaim membangun mesin siaran langsung baru.

## Pengujian wajib sebelum digabung
- Buka halaman melalui GitHub Pages di HP dan laptop.
- Pastikan iframe video dan navigasi bawah terlihat rapi serta tidak menutupi kontrol video.
- Uji video valid berdurasi di bawah 30 menit.
- Uji video tepat 30 menit dan video di atas 30 menit.
- Uji format selain MP4/WebM dan ukuran di atas 80 MB.
- Uji pengunjung tanpa login, pengguna terdaftar, unggah, suka, komentar, dan tautan navigasi.
- Uji halaman LIVE, Layanan, dan Hiburan setelah dibuka dari navigasi.
- Jangan gabungkan ke `main` sebelum uji langsung dan persetujuan pengguna.
