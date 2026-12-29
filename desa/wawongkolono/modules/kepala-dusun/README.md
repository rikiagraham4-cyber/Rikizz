# Kepala Dusun — Desa Wawongkolono

Ruang kerja Kepala Dusun berisi:
- Data warga sesuai dusun penugasan.
- Laporan kondisi wilayah dan aspirasi masyarakat.
- Informasi kegiatan desa/gotong royong.
- Tugas dan arahan dari Sekretaris Desa/Kepala Desa.

## Batas kewenangan
Kepala Dusun melayani dan melaporkan kondisi wilayah. Pengelolaan/perubahan data induk penduduk tetap menjadi tugas Operator dan pemeriksaan Sekdes. Tidak ada penghapusan permanen data warga.

## Keamanan
- File JS/CSS terisolasi dengan namespace MenuiWawongkolonokepalaDusun.
- Profil harus sesuai desa dan role; data warga tetap difilter oleh kebijakan RLS berdasarkan dusun.
- Jika profile.dusun belum ditetapkan, dashboard memberi peringatan dan data warga tidak boleh dibuka.
- Autentikasi dan klien Supabase tetap dikelola sistem pusat.

## Status
Dashboard jabatan telah disusun dan menggunakan panel yang sudah ada. Uji akun Kepala Dusun dengan penugasan dusun yang benar masih wajib dilakukan.
