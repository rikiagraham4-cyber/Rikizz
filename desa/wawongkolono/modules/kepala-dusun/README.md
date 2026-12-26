# Kepala Dusun — Desa Wawongkolono

Pelayanan dan pendataan wilayah dusun, penyampaian laporan kondisi warga/lingkungan, pengantar administrasi, serta tindak lanjut aspirasi warga.

## Berkas
- `kepala-dusun.js`: renderer menu terisolasi dengan namespace unik.
- `kepala-dusun.css`: gaya responsif dengan prefix kelas khusus modul.

## Integrasi dan keamanan
- Hanya boleh dipanggil setelah sistem pusat memverifikasi sesi, status akun, jabatan, dan desa.
- Profil harus memiliki `scope_type=desa`, `role=kepala_dusun`, dan `village_id` yang sama dengan desa pada sesi.
- `villageId` harus berasal dari profil terverifikasi, bukan URL atau input pengguna.
- Autentikasi, koneksi Supabase, dan otorisasi database/RLS tetap terpusat.
- Modul ini tidak melakukan query atau perubahan data secara langsung. Setiap menu perlu dihubungkan ke fungsi backend/RLS yang sesuai sebelum digunakan operasional.
- Jangan menghapus data permanen; gunakan status, arsip, dan jejak audit untuk data administrasi.

## Status
Kerangka menu dan pemisahan file dibuat. Ini belum berarti seluruh menu sudah berfungsi atau terhubung ke database. Uji akses dengan akun jabatan terkait, uji HP/laptop, dan uji regresi wajib dilakukan sebelum aktivasi.
