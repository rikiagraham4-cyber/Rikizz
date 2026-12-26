# Kartu 1 — Pendataan dan Pemeriksaan Penduduk

Modul baca-saja untuk akun Sekretaris Desa Wawongkolono.

## Fungsi
- Membaca data dari `office_residents`, `office_households`, dan `office_resident_identity` menggunakan client Supabase portal pusat.
- Statistik jumlah penduduk, data yang perlu diperiksa, KK yang belum terhubung, indikasi NIK ganda, dan status meninggal.
- Pencarian cepat nama/NIK/KK/alamat/dusun dan filter pemeriksaan.
- Detail pemeriksaan, ekspor CSV tanpa NIK/KK mentah, dan cetak laporan.
- Identitas ditampilkan tersamarkan; tidak ada operasi insert/update/delete.

## Batas akses
- Hanya profil `sekretaris_desa`, `scope_type=desa`, dan village id yang sama dengan sesi portal.
- RLS Supabase tetap menjadi pengaman utama.
- Operator Desa tetap menjadi pihak yang menginput/memperbarui data induk.
- Deteksi duplikasi hanya indikasi untuk diperiksa manusia; tidak menggabungkan atau menghapus data.

## Integrasi
Portal pusat memanggil `MenuiSekdesPenduduk.mount({root, db, profile, villageId, villageSlug})` setelah Sekdes membuka tab penduduk.
