# Draft Rancangan Koreksi Privasi Absensi Camat — Menui Digital

Status: DRAFT — BELUM DISETUJUI / BELUM DITERAPKAN
Cakupan: desain koreksi akses absensi untuk Camat dan Sekretaris Kecamatan.
Branch: ai-pengawas/wawongkolono-tupoksi-draft
Database: tidak ada perubahan.

## 1. Bukti katalog aktif (read-only)

Policy aktif pada `public.office_attendance_records`:
- `office_attendance_records_read` mengizinkan pegawai membaca catatan sendiri.
- Policy yang sama mengizinkan role `camat` dan `sekretaris_kecamatan` membaca semua baris absensi tanpa filter desa.
- Kepala Desa dibatasi ke pegawai pada desa yang sama dan `scope_type='desa'`.

Policy aktif Storage:
- `office_attendance_photos_read` mengizinkan pemilik foto membaca file sendiri.
- Policy tersebut juga mengizinkan Camat/Sekretaris Kecamatan membaca foto yang terhubung ke catatan absensi tanpa filter desa.
- Kepala Desa, Sekdes, Bendahara, dan Operator dibatasi pada desa yang sama.

Bucket `office-attendance-photos` adalah private. Status private tidak menghapus risiko akses bagi role terautentikasi yang lolos policy SELECT.

Kolom detail yang perlu dilindungi meliputi tanggal/waktu masuk-keluar, koordinat GPS, akurasi GPS, dan path foto.

## 2. Target kebijakan

- Camat/Sekretaris Kecamatan: hanya rekap agregat per desa dan periode, tanpa nama pegawai, user ID, koordinat, akurasi GPS, path foto, foto, atau catatan pribadi.
- Pegawai: tetap dapat membaca catatan absensi sendiri.
- Kepala Desa: akses hanya pada pegawai desanya, sesuai keputusan kewenangan yang disahkan.
- Sekdes/Bendahara/Operator: akses foto/detail hanya jika benar-benar diperlukan oleh tupoksi tertulis; jangan mempertahankan akses secara otomatis tanpa verifikasi.
- Tidak mengubah alur pencatatan `office_attendance_mark`, validasi GPS, kepemilikan foto, atau data historis.

## 3. Rancangan teknis — belum menjadi migration

1. Pisahkan policy SELECT detail absensi dari akses agregat.
2. Hapus hak baca detail Camat/Sekretaris Kecamatan dari policy tabel; pertahankan akses pegawai sendiri dan role desa yang sudah disahkan.
3. Hapus hak baca foto global Camat/Sekretaris Kecamatan dari policy Storage.
4. Sediakan satu fungsi/view agregat yang aman (misalnya jumlah hadir, izin, sakit, cuti, dan terlambat per desa/periode). Jangan mengembalikan identitas pegawai atau kolom sensitif.
5. Batasi pemanggil fungsi agregat hanya untuk akun Kecamatan aktif dengan scope kecamatan. Validasi periode, role, status aktif, dan ruang lingkup.
6. Pastikan dashboard Camat memakai sumber agregat tersebut dan tidak lagi melakukan SELECT langsung ke tabel detail atau meminta signed URL foto.
7. Audit seluruh fungsi, view, RPC, Edge Function, dan jalur signed URL sebelum menutup akses detail agar tidak ada jalur alternatif.
8. Jangan mengubah hak Kepala Desa/pegawai sampai kebutuhan operasional dan tupoksi disahkan.

## 4. Hal yang masih harus ditelusuri

- Semua query frontend yang dipakai dashboard Camat/Sekretaris Kecamatan.
- Semua view, RPC, Edge Function, dan signed URL yang membaca `office_attendance_records` atau bucket `office-attendance-photos`.
- Sumber status izin/sakit/cuti dan definisi hitungan terlambat agar agregat tidak salah.
- Apakah Sekdes, Bendahara, dan Operator memang memerlukan foto/GPS, atau cukup status dan bukti yang lebih terbatas.
- Apakah dashboard Camat saat ini bergantung pada data detail; perubahan UI harus disiapkan bersamaan dengan kebijakan database.

## 5. Matriks tes wajib pada staging

| Akun uji | Hasil yang diharapkan |
|---|---|
| Camat aktif | Dapat melihat agregat per desa/periode; tidak dapat SELECT detail pegawai atau membaca foto |
| Sekretaris Kecamatan aktif | Sama seperti Camat, jika kebijakan final menetapkan rekap agregat |
| Pegawai aktif | Dapat membaca catatan sendiri; tidak dapat membaca catatan pegawai lain |
| Kepala Desa Desa A | Hanya dapat membaca data yang disahkan untuk Desa A; ditolak untuk Desa B |
| Sekdes/Bendahara/Operator Desa A | Hanya akses yang secara eksplisit disahkan untuk Desa A |
| Akun nonaktif/tanpa role | Ditolak dari data detail, agregat, dan foto |
| Akun desa lain | Tidak dapat membaca data atau foto Desa A |

Tes tambahan:
- Uji API langsung, bukan hanya menyembunyikan tombol di UI.
- Uji akses Storage object dan signed URL lama/baru.
- Uji lintas desa, role tidak aktif, periode tidak valid, dan sesi tanpa autentikasi.
- Pastikan proses check-in/check-out tetap berjalan dan file foto tetap terhubung dengan catatan yang benar.
- Pastikan tidak ada data absensi historis yang dihapus atau diubah.

## 6. Kriteria selesai

Perbaikan baru boleh diberi status selesai jika:
- rancangan disetujui Admin;
- seluruh pemanggil frontend/backend sudah dipetakan;
- migration diuji di staging;
- semua tes allow/deny di atas lulus;
- dashboard Camat menampilkan agregat yang benar;
- tidak ada kebocoran detail melalui tabel, RPC, view, Storage, atau signed URL;
- perubahan ditinjau sebelum digabung dan diterapkan.

## 7. Batas persetujuan

Dokumen ini hanya rancangan. Tidak menjalankan DDL, tidak mengubah policy/grant, tidak mengubah bucket, tidak membaca isi data pegawai/foto/koordinat, tidak mengubah akun/role, dan tidak menerapkan deployment. PR tetap draft dan memerlukan persetujuan eksplisit Admin.
