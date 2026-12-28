# Ruang Kerja Kepala Dusun — Desa Wawongkolono

## Tujuan
Menyediakan ruang kerja khusus Kepala Dusun untuk pelayanan wilayah, pendataan warga sesuai dusun penugasan, laporan kondisi lingkungan, koordinasi kegiatan, membaca agenda/edaran, dan absensi pribadi.

## Navigasi dan komponen UI
Modul dipasang oleh kantor.html setelah autentikasi pusat memverifikasi akun. UI terdiri dari header identitas desa/dusun, kelompok kartu menu, status ketersediaan, tombol menuju panel pusat, dan catatan batas akses.

| Menu | Panel tujuan | Status | Batas penggunaan |
|---|---|---|---|
| Data Warga Dusun | residents | Panel tersedia | Baca warga pada dusun penugasan; NIK/KK lengkap tidak ditampilkan |
| Laporan Kondisi Wilayah | fieldReports | Panel tersedia | Buat dan baca laporan untuk dusun penugasan; keputusan tindak lanjut milik pejabat desa |
| Kegiatan Desa | activities | Panel tersedia | Baca kegiatan desa sesuai RLS; Kepala Dusun tidak membuat/menyetujui kegiatan |
| Agenda dan Rapat | agendas | Panel tersedia | Baca agenda sesuai hak akses akun |
| Surat Edaran dan Instruksi | circulars | Panel tersedia | Baca instruksi yang ditujukan kepada perangkat |
| Absensi Pribadi | officeAttendance | Panel tersedia | Query kehadiran hanya untuk akun sendiri bagi role non-pengelola |
| Pengantar Administrasi Warga | — | Belum tersedia | Memerlukan alur pengajuan dan pemeriksaan Sekretaris Desa |
| Aspirasi dan Pengaduan Warga | — | Belum tersedia | Memerlukan kontrak data, penugasan tindak lanjut, dan perlindungan identitas pelapor |

## Hak akses dan integrasi data
- Portal pusat harus lebih dahulu memverifikasi office_staff.user_id, is_active, role, village_id, dan scope_type.
- Pembuatan akun Kepala Dusun pada saveStaff() menetapkan scope_type=dusun, role=kepala_dusun, village_id desa penugasan, serta dusun wajib. Modul mengikuti kontrak aktual ini.
- village_id dan dusun berasal dari profil sesi terverifikasi; bukan dari URL, form, atau pilihan pengguna.
- office_residents memakai RLS office_can_access_resident(village_id, dusun, roles). Kebijakan baca identitas office_resident_identity hanya memberi akses kepada Operator dan Sekretaris Desa; Kepala Dusun tidak memperoleh NIK/KK lengkap.
- office_households tidak memberi hak baca kepada kepala_dusun.
- office_village_field_reports memakai RLS office_can_access_resident untuk baca/tulis awal per dusun. Kepala Dusun dapat mengirim laporan baru; pembaruan/review hanya untuk Kepala Desa, Sekretaris Desa, dan Operator sesuai kebijakan yang terpasang.
- office_activities memberi akses baca untuk Kepala Dusun; kebijakan tulis tidak memasukkan kepala_dusun.
- Modul ini tidak membuat query Supabase, tabel, RPC, bucket, migration, atau perubahan RLS. Semua data tetap melalui panel pusat dan kebijakan backend.

## Status implementasi
- UI modul, menu, status, dan navigasi ke panel yang sudah ada: diimplementasikan pada branch pengembangan.
- Penjagaan akun aktif, role, scope dusun, kecocokan village_id, dan dusun non-kosong: diperiksa di UI setelah verifikasi portal pusat.
- Filter office_residents dan office_village_field_reports berdasarkan dusun sesi: ditambahkan sebagai minimisasi query di klien; bukan pengganti RLS.
- Pengantar administrasi dan aspirasi/pengaduan: belum tersedia dan sengaja nonaktif.
- Uji browser akun Kepala Dusun nyata: belum dapat dilakukan pada audit ini karena query read-only saat ini menemukan 0 akun Kepala Dusun aktif.

## Risiko dan pekerjaan tersisa
1. Uji login akun Kepala Dusun Wawongkolono setelah akun aktif tersedia.
2. Uji JWT bahwa office_residents dan office_village_field_reports menolak desa/dusun lain.
3. Periksa kebijakan RLS untuk agenda dan edaran dengan JWT akun Kepala Dusun.
4. Tinjau helper RLS private.office_can_access_resident: perbandingan coalesce(dusun,'') perlu menolak akun Kepala Dusun dengan penugasan dusun kosong. Perubahan backend/RLS tidak termasuk PR ini.
5. Uji browser HP/laptop, navigasi kembali, absensi pribadi, dan regresi seluruh role.

## Larangan perubahan pada PR ini
Tidak mengubah database, skema/kolom, data, autentikasi, RLS produksi, akun Admin, secrets, deployment, atau branch main. Tidak menghapus data.
