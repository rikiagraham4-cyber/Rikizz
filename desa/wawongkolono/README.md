# Ruang Kerja Desa Wawongkolono

Folder khusus Desa Wawongkolono sebagai desa percontohan Menui Digital.

## Prinsip
- Semua modul khusus desa ini ditempatkan di folder ini.
- Autentikasi, otorisasi, dan koneksi Supabase tetap mengikuti sistem pusat.
- Data harus selalu dibatasi dengan `village_id` dari sesi/profil terverifikasi; jangan percaya ID desa dari URL atau input pengguna.
- Jangan menyalin rahasia/API key ke browser.
- Jangan menghapus data kependudukan; gunakan arsip/status dan audit trail.
- Perubahan pada folder ini tidak boleh mengubah desa lain.

## Status tahap awal
Folder dan kerangka kerja sudah dibuat. `index.html` adalah pintu masuk aman menuju portal lama yang masih menangani login dan sesi. Modul-modul di bawah adalah tempat pengembangan berikutnya, belum diklaim sebagai fitur aktif.

## Struktur
- `index.html`: halaman masuk ruang kerja desa.
- `config/village.config.js`: identitas dan konfigurasi tampilan desa.
- `assets/css/` dan `assets/js/`: aset khusus desa.
- `modules/`: ruang modul per jabatan/fungsi.

## Pengembangan
Selesaikan dan uji Wawongkolono terlebih dahulu. Jangan membuat salinan desa lain sebelum baseline disetujui.
