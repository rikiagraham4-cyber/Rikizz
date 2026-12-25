# Batas cakupan perubahan

Tahap ini hanya membangun shell Beranda Video di folder `modules/public-home/`.

File yang boleh berubah pada tahap ini:
- `index.html`
- `public-home.css`
- `public-home.js`
- `README.md`
- `CHANGE-SCOPE.md`

Batas yang wajib dijaga:
1. Jangan mengedit root `index.html`.
2. Jangan mengedit `modules/video-menui/`; validasi durasi maksimal 30 menit dilakukan dari shell beranda melalui iframe same-origin.
3. Jangan mengubah halaman Pemerintah, Tiket, Hiburan, autentikasi, konfigurasi Supabase, atau database.
4. Jangan membuat klaim bahwa Live sudah berfungsi hanya karena tautan LIVE tersedia.
5. Jangan menggabungkan branch ke `main` sebelum audit, pengujian HP/laptop, regresi, dan persetujuan pengguna.

Pengujian minimum:
- Tampilan responsif dan navigasi bawah.
- Pemutaran video dan scroll-snap.
- Unggah valid di bawah 30 menit, tepat 30 menit, dan di atas 30 menit.
- Format file dan batas ukuran.
- Login, unggah, suka, komentar, dan tautan ke halaman lain.
