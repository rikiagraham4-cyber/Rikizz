# AI Penata Dashboard Menui

Modul spesialis UX/layout yang dipisahkan agar pengembangan dan pengujian tidak mengubah modul lain.

## Ruang lingkup
- Audit baca-saja pada dashboard yang sedang dibuka.
- Memeriksa overflow horizontal, ukuran kartu, target sentuh, tabel, hierarki judul, dan kepadatan navigasi.
- Menyampaikan temuan ke `MenuiAICoordinator` melalui `publishFinding()`.
- Mengirim event koneksi dan hasil audit melalui `emit()`.

## Integrasi saat ini
- File utama: `menui-dashboard-designer.js`.
- Dipanggil dari `admin.html` setelah coordinator dan specialist auditors dimuat.
- Menggunakan spesialis UX yang sudah terdaftar pada koordinator (tidak membuat salinan koordinator).
- Event yang dipancarkan: `specialist:connected` dan `dashboard:layout-audited`.
- Temuan memakai `agentId: "ux"`, sehingga tercatat dalam alur temuan koordinator bersama temuan audit lain.

## Batas keamanan
- Tidak mengubah DOM, CSS, data, database, akun, peran, atau izin.
- Tidak memperbaiki tampilan secara otomatis.
- Tidak mengakses data pribadi.
- Penerapan rekomendasi harus menjadi perubahan terpisah, dengan backup, pemeriksaan cakupan, uji HP/laptop, uji regresi, dan persetujuan Admin.

## Tahapan berikutnya
Integrasikan secara eksplisit ke dashboard desa, kecamatan, operator, bendahara, dan setiap ruang kerja jabatan melalui titik masuk masing-masing. Jangan memuat modul ini secara global pada semua halaman sebelum pengujian per halaman selesai.
