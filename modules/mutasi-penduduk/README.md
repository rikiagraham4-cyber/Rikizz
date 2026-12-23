# Modul Mutasi Penduduk — Desa Wawongkolono

Modul mandiri untuk pengelolaan mutasi penduduk, terpisah dari Data KK dan modul kantor lainnya.

## Berkas
- \`mutasi-penduduk.js\`: UI, validasi, alur pengajuan, filter, dokumen privat, dan ekspor.
- \`mutasi-penduduk.css\`: gaya responsif dengan selector prefix \`mp-\`.
- Skema dan kebijakan database: \`supabase/migrations/202612230003_mutasi_penduduk_module.sql\`.

## Alur
1. Operator Desa membuat pengajuan dan melampirkan bukti.
2. Sekretaris Desa memeriksa dan menulis catatan.
3. Kepala Desa menyetujui atau menolak.
4. Persetujuan mengubah data induk sesuai jenis mutasi:
   - Pindah Keluar: status menjadi Pindah dan diarsipkan.
   - Kematian: status menjadi Meninggal dan diarsipkan.
   - Pindah Masuk / Kelahiran: penduduk baru ditambahkan ke data induk.
   - Perubahan Data: kolom yang disetujui diperbarui; nilai lama tetap tersimpan pada riwayat mutasi.

## Dokumen dan privasi
- Bucket \`office-resident-documents\` tetap privat.
- Maksimal 10 MB per berkas.
- Tautan dokumen menggunakan signed URL sementara.
- Akses dibatasi ke petugas Operator, Sekretaris Desa, dan Kepala Desa pada desa penugasan.

## Ekspor
- Excel: \`.xlsx\`.
- Word: dokumen kompatibel Microsoft Word \`.doc\`.
- PDF: \`.pdf\`.

## Catatan pengujian
Pemeriksaan sintaks dan integrasi kode tidak menggantikan pengujian login, unggah file, persetujuan, dan unduhan langsung menggunakan akun Operator di HP.
