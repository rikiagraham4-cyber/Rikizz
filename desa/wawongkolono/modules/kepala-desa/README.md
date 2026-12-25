# Modul Kepala Desa Wawongkolono

Folder ini berisi antarmuka dan fungsi khusus ruang Kepala Desa Wawongkolono.

## File
- `kepala-desa.js`: registrasi menu, alur ruang kerja, dan fungsi khusus Kepala Desa.
- `kepala-desa.css`: gaya responsif khusus ruang Kepala Desa.
- `ALUR-KERJA.md`: spesifikasi tujuh menu, alur kerja, batas kewenangan, dan kriteria uji.
- `AUDIT-AWAL.md`: catatan audit, skema/RLS, perubahan, dan status pengujian.

## Prinsip integrasi
- Autentikasi, profil, koneksi Supabase, dan otorisasi tetap memakai sistem pusat.
- Scope data mengikuti profil desa terverifikasi dan kebijakan RLS.
- Ruang ini hanya untuk profil `scope_type=desa`, `role=kepala_desa`, dan `village_id` yang sah.
- Tidak mengubah modul Sekretaris Desa, Operator, Bendahara, atau desa lain.
- Ringkasan pimpinan tidak menampilkan NIK, nomor KK, atau identitas warga yang dibatasi.

## Status implementasi
- Ringkasan Data Penduduk dan Ringkasan Keluarga memakai query hitungan agregat tanpa mengambil baris identitas.
- Lima ruang pengawasan memiliki renderer khusus, filter periode, dan ekspor tampilan ke cetak/PDF, Word, serta XLSX.
- Semua query ruang pengawasan dibatasi ke `profile.village_id`.
- Antrean persetujuan surat hanya memuat status `Verifikasi` dan `Persetujuan`. Kepala Desa dapat mengubah `Verifikasi` menjadi `Persetujuan`, lalu `Persetujuan` menjadi `Selesai`, sesuai policy RLS yang sudah ada.
- Pengembalian surat dengan catatan belum tersedia. Tabel `office_letters` belum memiliki kolom catatan keputusan dan policy update Kepala Desa belum mengizinkan alur pengembalian.
- Laporan Dusun dapat diberi status `Ditindaklanjuti`, `Selesai`, atau `Ditolak` dengan catatan wajib. Kolom review yang digunakan: `review_note`, `reviewed_by`, dan `reviewed_at`.
- Mutasi penduduk dan laporan pelayanan masih baca/pantau karena policy Kepala Desa tidak menyediakan hak update.
- Disposisi belum dapat disimpan dari modul ini. Skema memiliki kolom penugasan, tetapi pilihan penerima, validasi, dan jejak audit belum selesai diuji.

## Status pengujian
Pemeriksaan sintaks JavaScript V8 lulus. Skema dan policy RLS tabel terkait telah diperiksa melalui metadata Supabase. Belum dilakukan uji login dan aksi dengan sesi akun Kepala Desa, pengujian browser HP/laptop, unduhan/cetak, serta regresi portal. Karena itu modul belum dinyatakan lulus operasional dan PR belum boleh digabung.

Lihat [ALUR-KERJA.md](./ALUR-KERJA.md) dan [AUDIT-AWAL.md](./AUDIT-AWAL.md).
