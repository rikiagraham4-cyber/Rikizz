# Ruang Kerja Sekretaris Desa — Wawongkolono

Modul UI khusus Sekretaris Desa. File dipisahkan dari halaman desa dan modul jabatan lain.

## Isi modul
- `sekretaris-desa.js`: renderer UI terisolasi.
- `sekretaris-desa.css`: gaya dengan prefix `md-sekdes__` agar tidak menimpa gaya global.
- Kartu menu memakai tab portal pusat yang sudah ada: `residents`, `households`, `letters`, `correspondence`, `tasks`, `agendas`, `circulars`, `mutations`, `serviceMonitor`, `fieldReports`, `officeAttendance`, `activities`, `archive`, `reports`, dan `evaluations`.
- Sekretaris dapat memeriksa data penduduk, kelengkapan identitas, data KK, dan mutasi. Input data penduduk baru tetap dilakukan Operator Desa; Sekretaris memeriksa dan memvalidasi sesuai kewenangannya.
- Absensi khusus Sekretaris memakai kamera depan, foto bukti, GPS, dan riwayat akun sendiri melalui layanan absensi pusat.

## Kontrak integrasi
Panggil `window.MenuiWawongkolonoSekdes.mount({ root, profile, villageSlug, villageId, onNavigate })` hanya setelah portal pusat memverifikasi sesi dan profil.
- `profile.role` wajib `sekretaris_desa`.
- `profile.scope_type` wajib `desa`.
- `villageSlug` wajib `wawongkolono`.
- `villageId` wajib sama dengan `profile.village_id` dari sesi yang sudah diverifikasi.
- `onNavigate(tab)` harus diarahkan ke fungsi navigasi tab portal pusat.
- Simpan hasil mount dan panggil `destroy()` saat keluar dari ruang kerja.

Pemeriksaan ini hanya untuk tampilan, bukan pengganti otorisasi. Database/RLS wajib tetap memeriksa identitas pengguna dan `village_id` pada setiap operasi.

## Batas fitur
Modul ini hanya membuat antarmuka dan mengirim navigasi ke tab yang sudah ada. Ia tidak mengakses Supabase, tidak membuat akun/sesi, dan tidak menambah hak akses. Absensi, mutasi penduduk, persuratan, serta laporan tetap bergantung pada implementasi dan RLS portal pusat. Modul dipanggil oleh `kantor.html` untuk akun Sekretaris Desa Wawongkolono. Tombol navigasi hanya membuka tab portal pusat yang sudah tersedia; akses data tetap dibatasi oleh peran dan RLS. Belum dilakukan uji browser dengan akun nyata.

## Catatan perbaikan
Portal lama memiliki lebih dari satu renderer ruang kerja Sekdes. Integrasi berikutnya harus memilih satu renderer sebagai sumber tampilan, bukan menambahkan menu kedua.
