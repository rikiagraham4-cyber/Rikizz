# Modul Kepala Desa Wawongkolono

Folder ini berisi antarmuka dan fungsi khusus ruang Kepala Desa Wawongkolono.

## File
- `kepala-desa.js`: registrasi menu, alur ruang kerja, dan fungsi khusus Kepala Desa.
- `kepala-desa.css`: gaya responsif khusus ruang Kepala Desa.
- `ALUR-KERJA.md`: spesifikasi tujuh menu prioritas, alur lintas jabatan, keamanan, ekspor, dan kriteria uji.\n- `AUDIT-AWAL.md`: hasil audit awal, perubahan tahap 1, dan status pemeriksaan.

## Prinsip integrasi
- Autentikasi, profil, koneksi Supabase, dan otorisasi tetap memakai sistem pusat.
- Scope data wajib mengikuti profil desa terverifikasi dan kebijakan RLS.
- Ruang Kepala Desa hanya untuk profil `scope_type=desa` dan `role=kepala_desa`.
- Jangan mengubah modul Sekretaris Desa, Operator, Bendahara, atau desa lain tanpa persetujuan terpisah.
- Ringkasan pimpinan tidak menampilkan NIK, nomor KK, atau identitas warga yang dibatasi.

## Status saat ini
Antarmuka menu dan beberapa ruang kerja pendukung sudah ada di `kepala-desa.js`. Keberadaan menu tidak membuktikan bahwa semua ruang kerja terhubung dengan benar, seluruh proses database aman, atau seluruh ekspor berfungsi. Setiap menu harus diuji terhadap integrasi portal, data, hak akses, dan tampilan HP/laptop sebelum dinyatakan lulus.

Lihat [ALUR-KERJA.md](./ALUR-KERJA.md) untuk spesifikasi dan kriteria penerimaan.
