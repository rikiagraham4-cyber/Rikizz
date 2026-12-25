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
- Ringkasan Data Penduduk dan Ringkasan Keluarga: renderer agregat khusus pimpinan sudah dibuat.
- Lima ruang pengawasan (mutasi, persetujuan surat, surat/disposisi, pelayanan masyarakat, laporan dusun): renderer khusus sudah dibuat.
- Seluruh ruang baru membatasi query ke `profile.village_id` dan tidak mengambil kolom identitas warga yang dibatasi pada ringkasan mutasi.
- Persetujuan surat: Kepala Desa dapat menyetujui status `Verifikasi` menjadi `Persetujuan`, lalu menerbitkan status `Persetujuan` menjadi `Selesai`, mengikuti kebijakan RLS yang ada. Pengembalian/penolakan belum tersedia karena skema `office_letters` tidak menyediakan kolom catatan keputusan dan kebijakan update tidak mengizinkan status `Ditolak` untuk Kepala Desa.
- Laporan Dusun: Kepala Desa dapat menandai `Ditindaklanjuti`, `Selesai`, atau `Ditolak` dengan catatan wajib; aksi memakai kolom `review_note`, `reviewed_by`, dan `reviewed_at` yang sudah ada.
- Mutasi dan laporan pelayanan tetap baca/pantau. Disposisi belum dapat disimpan dari ruang ini; kolom penerima dan instruksi sudah ada, tetapi alur penerima, validasi, dan jejak audit perlu diuji lebih lanjut.
- Keberadaan renderer belum membuktikan koneksi data, RLS produksi, dan ekspor browser telah lulus. Uji akun Kepala Desa, HP/laptop, serta regresi tetap wajib sebelum merge.

Lihat [ALUR-KERJA.md](./ALUR-KERJA.md) untuk spesifikasi dan kriteria penerimaan.
