# Mutasi Penduduk — Desa Wawongkolono

Pencatatan peristiwa penduduk masuk, keluar, pindah antarwilayah, kedatangan sementara, dan kematian. Data tidak dihapus permanen; perubahan diarsipkan dengan riwayat.

## Berkas
- `mutasi-penduduk.js`: renderer menu terisolasi dengan namespace unik.
- `mutasi-penduduk.css`: gaya responsif dengan prefix kelas khusus modul.

## Integrasi dan keamanan
- Hanya boleh dipanggil setelah sistem pusat memverifikasi sesi, status akun, jabatan, dan desa.
- Profil harus memiliki `scope_type=desa`, `role=operator_desa`, dan `village_id` yang sama dengan desa pada sesi.
- `villageId` harus berasal dari profil terverifikasi, bukan URL atau input pengguna.
- Autentikasi, koneksi Supabase, dan otorisasi database/RLS tetap terpusat.
- Modul ini tidak melakukan query atau perubahan data secara langsung. Setiap menu perlu dihubungkan ke fungsi backend/RLS yang sesuai sebelum digunakan operasional.
- Jangan menghapus data permanen; gunakan status, arsip, dan jejak audit untuk data administrasi.

## Status
Kerangka menu dan pemisahan file dibuat. Ini belum berarti seluruh menu sudah berfungsi atau terhubung ke database. Uji akses dengan akun jabatan terkait, uji HP/laptop, dan uji regresi wajib dilakukan sebelum aktivasi.
