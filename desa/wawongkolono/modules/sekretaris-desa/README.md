# Ruang Kerja Sekretaris Desa — Wawongkolono

Modul UI khusus Sekretaris Desa. File dipisahkan dari halaman desa dan modul jabatan lain.

## Isi modul
- `sekretaris-desa.js`: renderer UI terisolasi.
- `sekretaris-desa.css`: gaya dengan prefix `md-sekdes__` agar tidak menimpa gaya global.
- Kartu menu memakai tab portal pusat yang sudah ada: `letters`, `correspondence`, `tasks`, `agendas`, `circulars`, `residents`, `households`, `mutations`, `serviceMonitor`, `fieldReports`, `officeAttendance`, `reports`, dan `evaluations`.
- Sekretaris dapat meninjau data penduduk dan KK sesuai desa penugasan. Input/pemutakhiran teknis tetap dikoordinasikan dengan Operator; akses data pribadi dibatasi oleh RLS.

## Kontrak integrasi
Panggil `window.MenuiWawongkolonoSekdes.mount({ root, profile, villageSlug, onNavigate })` hanya setelah portal pusat memverifikasi sesi dan profil.
- `profile.role` wajib `sekretaris_desa`.
- `profile.scope_type` wajib `desa`.
- `villageSlug` wajib `wawongkolono`.
- `onNavigate(tab)` harus diarahkan ke fungsi navigasi tab portal pusat.
- Simpan hasil mount dan panggil `destroy()` saat keluar dari ruang kerja.

Pemeriksaan ini hanya untuk tampilan, bukan pengganti otorisasi. Database/RLS wajib tetap memeriksa identitas pengguna dan `village_id` pada setiap operasi.

## Batas fitur
Modul ini hanya membuat antarmuka dan mengirim navigasi ke tab yang sudah ada. Ia tidak mengakses Supabase, tidak membuat akun/sesi, dan tidak menambah hak akses. Absensi, mutasi penduduk, persuratan, serta laporan tetap bergantung pada implementasi dan RLS portal pusat. Belum ada integrasi otomatis ke `kantor.html`; jangan tampilkan modul ini sebagai aktif di produksi sebelum integrasi dan uji akun Sekdes Wawongkolono selesai.

## Catatan perbaikan
Portal lama memiliki lebih dari satu renderer ruang kerja Sekdes. Integrasi berikutnya harus memilih satu renderer sebagai sumber tampilan, bukan menambahkan menu kedua.
