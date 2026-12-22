# Rancangan Modul Mutasi Penduduk — Menui Digital

**Status: rancangan untuk ditinjau; belum diterapkan ke Supabase produksi.**

## Tujuan

Mencatat peristiwa pindah masuk, pindah keluar, kelahiran, dan kematian dengan jejak riwayat yang dapat diperiksa. Data penduduk lama tidak dihapus.

## Temuan skema saat ini

Tabel `public.office_residents` memiliki kolom `status` dengan nilai `Aktif`, `Pindah`, dan `Meninggal`, tetapi belum ada tabel riwayat mutasi yang menyimpan jenis peristiwa, tanggal efektif, asal/tujuan, pengaju, dan hasil pemeriksaan. Karena itu, mengganti status langsung tidak cukup untuk pencatatan administrasi yang dapat diaudit.

## Rancangan tabel baru

Nama tabel yang diusulkan: `public.office_resident_mutations`.

Kolom yang disarankan:
- `id` UUID primary key.
- `village_id` UUID wajib, relasi ke `office_villages`.
- `resident_id` UUID opsional, relasi ke `office_residents` untuk penduduk yang sudah tercatat.
- `resident_name` nama yang tercatat pada dokumen pendukung; untuk peristiwa kelahiran/pindah masuk sebelum data penduduk dibuat.
- `mutation_type`: `Pindah Masuk`, `Pindah Keluar`, `Kelahiran`, atau `Kematian`.
- `effective_date` tanggal peristiwa.
- `origin_village`, `origin_address`, `origin_dusun`.
- `destination_village`, `destination_address`, `destination_dusun`.
- `document_reference` nomor/rujukan dokumen pendukung; jangan simpan dokumen identitas sensitif di kolom bebas.
- `notes` keterangan seperlunya.
- `status`: `Diajukan`, `Diperiksa`, `Disetujui`, `Ditolak`, atau `Selesai`.
- `submitted_by`, `reviewed_by`, `reviewed_at`, `review_note`.
- `created_at`, `updated_at`.

## Alur kerja

1. Operator Desa membuat catatan mutasi dan memilih jenis peristiwa serta tanggal efektif.
2. Sekdes memeriksa kesesuaian dokumen dan data pendukung.
3. Kepala Desa memberikan persetujuan sesuai kewenangannya.
4. Setelah disetujui, Operator memperbarui data induk penduduk/KK sesuai jenis mutasi dan menandai catatan selesai.
5. Riwayat mutasi tetap tersimpan. Tidak ada penghapusan otomatis terhadap data penduduk atau catatan mutasi.

## Hak akses yang diusulkan

- Operator Desa: membuat pengajuan dan melihat riwayat desa penugasannya; tidak menghapus riwayat.
- Sekdes: memeriksa pengajuan dan memberi catatan verifikasi.
- Kepala Desa: menyetujui/menolak sesuai kewenangan desa.
- Camat: hanya rekap agregat lintas desa jika memang dibutuhkan, bukan rincian identitas pribadi.
- Admin Sistem: pengelolaan teknis sesuai kebijakan keamanan, bukan pengganti persetujuan pejabat desa.

## Keamanan sebelum aktivasi

- Aktifkan RLS pada tabel baru.
- Batasi SELECT dan INSERT berdasarkan desa penugasan melalui helper otorisasi yang sudah ada; jangan memakai role frontend sebagai satu-satunya pengaman.
- Buat kebijakan transisi status yang terpisah untuk Operator, Sekdes, dan Kepala Desa.
- Tidak menyediakan DELETE untuk riwayat.
- Periksa kebijakan, hak GRANT Data API, foreign key, serta uji akun lintas desa.
- Jangan mengubah status induk penduduk otomatis sebelum alur persetujuan dan transaksi atomik diuji.

## Yang sudah disiapkan di cabang

Halaman `kantor.html` kini memiliki pintu masuk **Mutasi Penduduk** di ruang Operator dan tampilan penjelasan bahwa form belum aktif. Ini sengaja dilakukan agar petugas tidak dapat menyimpan mutasi ke tabel yang belum ada atau mengubah data induk tanpa jejak.

**Tidak ada tabel, policy, function, data, akun, atau konfigurasi Supabase produksi yang diubah oleh rancangan ini.**
