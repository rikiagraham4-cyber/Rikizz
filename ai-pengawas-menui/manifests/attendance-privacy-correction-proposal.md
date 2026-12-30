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


## 8. Hasil penelusuran frontend — temuan tambahan

File yang diperiksa: `kantor.html` pada branch `main` (pemeriksaan kode statis; bukan uji login/browser).

Fungsi `loadOfficeAttendance()`:
- Menentukan Camat/Sekretaris Kecamatan sebagai `isDistrictManager`.
- Untuk manager tersebut, query langsung ke `office_attendance_records` tidak dibatasi ke pegawai sendiri.
- Query mengambil `id, employee_user_id, site_id, work_date, check_in_at, check_out_at, check_in_photo_path, check_out_photo_path`.
- Kode kemudian mengambil nama pegawai dari `office_staff`, nama kantor dari `office_attendance_sites`, membuat signed URL foto selama 300 detik, lalu menampilkan baris per pegawai.
- Bagian HTML menampilkan rekap per pegawai, nama, jabatan, jumlah masuk/pulang/belum pulang, daftar pegawai kecamatan, dan rapor kinerja triwulanan.

Fungsi `loadDistrictPerformanceReport()`:
- Mengambil catatan absensi per `employee_user_id` dan `check_in_at` untuk periode berjalan dan pembanding.
- Menggabungkan data itu dengan daftar pegawai untuk menghitung angka per pegawai. Ini jalur lain yang perlu disesuaikan jika keputusan akhir Camat hanya menerima agregat per desa.

Implikasi:
- Menghapus akses SELECT Camat/Sekretaris Kecamatan sekarang tanpa mengubah frontend akan membuat panel bulanan gagal memuat dan berpotensi menampilkan pesan akses ditolak.
- Koreksi harus dikerjakan sebagai satu paket: sumber data agregat aman + ubah UI Camat/Sekretaris Kecamatan + policy tabel + policy Storage + tes.
- Jangan menganggap menyembunyikan tautan foto atau kolom di HTML sebagai pengamanan. Batas utama harus ditegakkan di database dan Storage.

## 9. Migration lama yang perlu dipertimbangkan

File `supabase/migrations/202612240001_restrict_village_attendance_monitor_to_kepala_desa.sql` mengganti policy `office_attendance_records_read` dan mempertahankan akses lintas pegawai untuk Camat/Sekretaris Kecamatan, sedangkan akses pengawasan desa dibatasi ke Kepala Desa di desa yang sama. Jadi koreksi baru harus menjadi migration lanjutan, bukan mengedit migration historis yang sudah pernah diterapkan.

File `supabase/migrations/202612240002_payroll_attendance_late_days.sql` mengubah fungsi ringkasan kehadiran payroll milik Bendahara. Fungsi tersebut harus dipertahankan dan diuji terpisah; jangan mencampur rekap payroll Bendahara dengan rekap pengawasan Camat.

## 10. Tahapan implementasi aman berikutnya

1. Selesaikan inventaris semua query yang berjalan saat Camat membuka tab Absensi GPS, termasuk ringkasan hari ini, laporan bulanan, daftar pegawai, dan rapor triwulanan.
2. Sepakati apakah Camat boleh melihat daftar nama/angka per pegawai atau hanya agregat per desa. Rancangan saat ini memilih agregat per desa.
3. Rancang RPC agregat yang menghitung dari tabel dasar di sisi server dan hanya mengembalikan nama desa serta angka agregat; validasi akun aktif dan scope kecamatan.
4. Ubah UI khusus Camat/Sekretaris Kecamatan agar tidak memanggil tabel detail, tidak mengambil identitas pegawai, dan tidak meminta signed URL foto. Tampilan pegawai sendiri dan Kepala Desa tetap diuji sesuai kewenangan.
5. Buat migration lanjutan yang membatasi policy tabel dan Storage, setelah semua dependensi dipastikan.
6. Uji di staging dengan akun per role, termasuk akses REST langsung dan Storage; jangan menguji dengan data warga/pegawai produksi.
7. Baru ajukan review dan persetujuan Admin sebelum penerapan produksi.

Status penelusuran: frontend statis sudah ditemukan; inventaris semua jalur server-side dan tes browser dengan akun peran belum selesai.


## 11. Hasil pemeriksaan objek database tambahan (read-only)

Pemeriksaan katalog database aktif:
- Tidak ditemukan view pada schema `public` atau `private` yang definisinya merujuk langsung ke `office_attendance_records`.
- Fungsi database yang ditemukan merujuk tabel absensi:
  - `office_attendance_mark(...)`: SECURITY DEFINER; EXECUTE diberikan ke `authenticated`. Fungsi memeriksa sesi, pegawai aktif, role/scope, GPS, akurasi maksimum 100 meter, kepemilikan foto, lokasi kantor, dan status check-in/check-out. Fungsi ini adalah jalur tulis absensi, bukan dashboard rekap; jangan diubah dalam pekerjaan privasi dashboard kecuali tes membuktikan perlu.
  - `office_payroll_attendance_summary(...)`: SECURITY DEFINER; EXECUTE diberikan ke `authenticated`. Fungsi membatasi pemanggil ke role Bendahara, memeriksa pegawai target aktif dalam village_id yang sama, lalu menghitung hadir dan izin/sakit/cuti dari `office_staff_leave_requests`. Pemeriksaan role yang terlihat belum memvalidasi `scope_type='desa'`; ini temuan terpisah yang perlu dikaji sebelum perubahan. Jangan gabungkan fungsi payroll ini dengan RPC rekap Camat.
- Tidak ada data absensi individu yang dibaca dalam pemeriksaan ini; hanya definisi objek, policy, dan metadata katalog.

## 12. Sumber status izin/sakit/cuti — dua tabel berbeda

Katalog menunjukkan dua model permohonan:
- `office_staff_leave_requests`: tipe `izin/sakit/cuti`, status `pending/approved/rejected`; dipakai oleh fungsi ringkasan payroll.
- `office_attendance_requests`: tipe `Izin/Sakit/Dinas Luar/Cuti`, status `Menunggu Persetujuan/Disetujui/Ditolak`.

Keduanya tidak boleh dianggap tabel yang sama atau dijumlahkan tanpa menelusuri alur UI, fungsi persetujuan, dan aturan duplikasi tanggal. RPC agregat Camat harus menetapkan sumber status yang benar dan mencegah penghitungan ganda antara catatan check-in dan permohonan yang disetujui. Istilah "terlambat" juga belum boleh dihitung sebelum aturan jam kerja/jadwal dan zona waktu disahkan.

## 13. Kesimpulan audit tahap ini

- Jalur dashboard Camat/Sekretaris Kecamatan ke detail absensi dan signed URL foto sudah ditemukan pada frontend.
- Tidak ditemukan view database yang langsung merujuk tabel absensi.
- Dua fungsi database ditemukan; satu untuk mencatat absensi dan satu untuk ringkasan payroll Bendahara. Keduanya perlu dipertahankan terpisah dari desain rekap Camat.
- Skema status izin/sakit/cuti terdiri dari dua tabel dengan label/status berbeda; sumber agregat final belum diputuskan.
- Belum ada tes browser memakai akun Camat/Sekcam/pegawai, belum ada uji API langsung, dan belum ada migration atau perubahan policy.


## 14. Penelusuran alur permohonan izin pegawai Kecamatan

Frontend `loadAttendanceRequests()` menunjukkan:
- Pegawai Kecamatan mengirim permohonan melalui RPC `office_attendance_request_submit`.
- Camat/Sekretaris Kecamatan membaca antrean `office_attendance_requests`, termasuk nama pegawai, jenis permohonan, tanggal, alasan, status, dan catatan pemeriksa.
- Camat/Sekretaris Kecamatan memutuskan permohonan melalui `office_attendance_request_review`.
- Rapor kinerja triwulanan juga membaca status permohonan dari tabel `office_attendance_requests`.

Policy aktif yang diperiksa:
- INSERT hanya untuk pegawai aktif scope Kecamatan dan hanya atas nama sendiri.
- SELECT untuk pegawai atas permohonan sendiri; Camat/Sekretaris Kecamatan aktif scope Kecamatan dapat membaca antrean.
- UPDATE hanya untuk permohonan menunggu, oleh Camat/Sekretaris Kecamatan aktif scope Kecamatan; hasil dibatasi ke status Disetujui/Ditolak dan reviewed_by akun pemutus.

Fungsi submit dan review memeriksa sesi, status aktif/role/scope, rentang tanggal, tipe permohonan, dan alasan. Jalur ini merupakan proses persetujuan administratif Kecamatan, berbeda dari hak Camat membaca foto/GPS absensi. Jangan mencabut akses antrean permohonan sebagai bagian dari koreksi foto/GPS tanpa keputusan tupoksi terpisah.

## 15. Pemisahan alur izin desa dan kecamatan

- Desa/Kelurahan menggunakan `office_staff_leave_requests` dan antrean `office_staff_leave_queue()`; persetujuan dilakukan Kepala Desa/Lurah di wilayah yang sama.
- Kecamatan menggunakan `office_attendance_requests` dan RPC `office_attendance_request_submit/review`; persetujuan dilakukan Camat/Sekretaris Kecamatan.
- Dengan demikian dua tabel yang ditemukan memang melayani dua kelompok wilayah berbeda. Untuk agregat Camat per desa, data permohonan izin desa harus berasal dari alur desa yang benar, bukan mengambil permohonan Kecamatan sebagai pengganti.
- Fungsi payroll Bendahara membaca `office_staff_leave_requests` untuk pegawai dalam village_id yang sama. Fungsi ini perlu pemeriksaan tambahan atas pasangan role dan scope_type, tetapi tidak boleh diubah bersamaan dengan pengamanan dashboard Camat.



## 16. Rancangan RPC agregat — draft SQL dibuat

File: `supabase/migrations/202612310001_camat_village_attendance_summary.sql`

Fungsi draft: `public.office_camat_village_attendance_summary(p_start_date, p_end_date)`

Ketentuan rancangan:
- Hanya akun aktif role Camat/Sekretaris Kecamatan dengan `scope_type='kecamatan'`.
- Periode wajib valid dan maksimal 367 hari.
- Hanya mengembalikan ID/nama wilayah dan angka agregat: jumlah pegawai aktif, jumlah pegawai yang pernah hadir, total hari-pegawai hadir, serta hari-pegawai izin/sakit/cuti yang disetujui.
- Tidak mengembalikan nama/ID pegawai, foto, path foto, GPS, alasan izin, atau catatan pribadi.
- Sumber izin desa dari `office_staff_leave_requests` yang sudah disetujui, untuk pegawai aktif `scope_type='desa'` di desa yang sama.
- Hari dengan check-in yang sah dikategorikan hadir, bukan izin.
- Jika ada dua jenis izin disetujui yang tumpang tindih pada hari-pegawai yang sama, hari tersebut sementara tidak masuk kategori sampai konflik diperiksa; tidak menggandakan angka izin.
- Tidak menghitung alpha/tidak hadir atau keterlambatan karena kalender hari kerja, jadwal, dan aturan keterlambatan belum diverifikasi.

Catatan: fungsi ini masih rancangan. Belum dibuat di database aktif dan belum diuji menggunakan akun staging.

## 17. Rancangan pembatasan akses detail — draft migration dibuat

File: `supabase/migrations/202612310002_restrict_district_attendance_detail_access.sql`

Rancangan mengganti policy SELECT detail absensi dan foto:
- Pegawai tetap dapat membaca catatan/foto miliknya sendiri.
- Kepala Desa tetap dapat membaca detail/foto pegawai aktif di desa yang sama.
- Sekdes/Bendahara/Operator desa tetap dapat membaca foto dalam desa yang sama sesuai policy foto yang dirancang.
- Akses lintas pegawai dan lintas foto oleh Camat/Sekretaris Kecamatan dihapus dari policy detail; mereka harus memakai RPC agregat.

Urutan wajib: perbaiki frontend Camat agar memakai RPC agregat dan tidak membuat signed URL foto terlebih dahulu; uji panel dan role; baru pertimbangkan migration pembatasan policy. Jangan menjalankan migration policy lebih dulu karena dashboard lama masih meminta detail.

## 18. Batas verifikasi

Kedua file migration adalah draft pada branch kerja saja. Belum dijalankan, belum diuji oleh PostgreSQL, belum ada perubahan policy, bucket, atau data produksi. Pemeriksaan konflik izin hanya mencegah angka ganda dalam hasil agregat; konflik sumber tetap perlu dilaporkan untuk ditindaklanjuti secara administratif.


## 19. Pemeriksaan frontend lanjutan — prasyarat sebelum refactor

Penelusuran penuh fungsi `loadOfficeAttendance()` dan `loadDistrictPerformanceReport()` menemukan hal penting:
- `loadOfficeAttendance()` menjalankan query detail `office_attendance_records` untuk semua baris periode dan membuat signed URL foto sebelum masuk ke percabangan Camat/Sekretaris Kecamatan. Jadi menambahkan RPC setelah query lama tidak cukup; cabang Camat harus dipindahkan ke awal fungsi sebelum query detail.
- Panel Camat saat ini juga menampilkan tabel nama pegawai Kecamatan, rekap absensi per pegawai, dan daftar foto pada panel riwayat kehadiran. Bagian detail harus disembunyikan/diganti hanya pada tampilan Camat/Sekretaris Kecamatan, tanpa mengubah tampilan pegawai dan Kepala Desa.
- `loadDistrictPerformanceReport()` menggabungkan jumlah check-in dan permohonan izin per pegawai dengan metrik tugas. Agar data absensi tidak tetap bocor lewat laporan triwulan, kolom absensi/izin individual harus dihapus dari laporan Camat atau diganti ringkasan agregat wilayah. Metrik tugas perlu dipisahkan agar tidak mengubah alur tugas yang sudah ada.
- Ringkasan lintas desa sebelumnya menghitung "belum pulang" dan "belum ada catatan" dari daftar individu. Rancangan agregat baru sengaja tidak menghitung keduanya karena tanpa jadwal/kalender kerja yang disahkan angka tersebut dapat menyesatkan.

Urutan frontend yang direkomendasikan:
1. Untuk Camat/Sekretaris Kecamatan, jalankan RPC agregat di awal `loadOfficeAttendance()`; jangan jalankan query detail absensi, lookup nama pegawai, atau signed URL foto.
2. Ubah tabel Camat menjadi agregat per desa/kelurahan: pegawai aktif, hari-pegawai hadir, hari-pegawai izin, sakit, dan cuti. Beri label periode dengan jelas.
3. Sembunyikan riwayat foto/detail dan tabel absensi individual hanya pada role Kecamatan; jangan mengubah tampilan pribadi pegawai atau pengawasan Kepala Desa.
4. Pisahkan kolom absensi/izin individual dari rapor triwulan Camat. Pertahankan modul tugas, SKP, dan pembinaan melalui jalur yang telah ada; jangan mengubah akses atau data mereka dalam patch ini.
5. Uji semua role terkait sebelum migration pembatasan policy di file `202612310002...` dipertimbangkan.

Belum ada perubahan frontend yang dibuat. Ini sengaja ditahan sampai rancangan UI dan tes regresi jelas, supaya panel lama tidak rusak.


## 20. Refactor frontend Camat — draft branch

File changed: `kantor.html` on branch `ai-pengawas/wawongkolono-tupoksi-draft`.

Changes:
- Added an early branch for active Camat/Sekretaris Kecamatan in `loadOfficeAttendance()` that calls `office_camat_village_attendance_summary` before any query to `office_attendance_records`.
- If the RPC is unavailable or returns an error, the page shows a safe error and does not fall back to employee-level attendance queries or signed photo URLs.
- Replaced the Camat village table with aggregate columns per desa/kelurahan: active staff, employees with attendance, present staff-days, approved izin/sakit/cuti days.
- Hid individual attendance rows, employee roster from the attendance panel, and the employee-level quarterly attendance report for district manager roles.
- Added aggregate-only print/PDF output.
- Kept the separate HR development and SKP tools loading from the district staff roster; that roster is not used to construct attendance data.
- Existing non-district branches for personal attendance and Kepala Desa monitoring remain after the early district-only branch.

Static verification performed:
- Confirmed RPC call appears before the legacy attendance-record query in the district-manager branch.
- Confirmed signed-photo URL generation remains after the district branch returns.
- Confirmed aggregate print handler is present.
- No browser session, authenticated role test, live RPC test, or SQL migration execution has been performed. These changes remain unmerged and undeployed.
- Before considering the policy migration, the RPC migration must be applied only in an approved test/staging environment and tested with Camat, Sekcam, Kepala Desa, Sekdes, Bendahara, Operator, and employee test accounts.


## 20. Pembaruan implementasi frontend pada branch — 31 Desember 2026

Pemeriksaan ulang branch menemukan bahwa patch frontend sudah ditambahkan ke `kantor.html` setelah catatan bagian 19 dibuat. Catatan bagian 19 yang menyebut belum ada perubahan frontend adalah riwayat pada saat pemeriksaan tersebut, bukan status terkini.

Perubahan yang sekarang ada di branch:
- `loadOfficeAttendance()` memiliki cabang awal khusus Camat/Sekretaris Kecamatan.
- Cabang tersebut meminta `office_camat_village_attendance_summary` sebelum jalur query detail; jika RPC gagal, UI menampilkan status gagal dan tidak beralih ke query detail sebagai fallback.
- Jika RPC berhasil, panel menampilkan agregat per desa/kelurahan dan menyembunyikan tabel detail individu.
- Jalur query detail lama masih berada setelah cabang dan hanya dapat dicapai role non-Kecamatan; perlu uji browser untuk memastikan pemisahan role benar.
- Modul HR/pembinaan/SKP tetap memuat daftar pegawai Kecamatan melalui fungsi terpisah; itu bukan tabel absensi, tetapi tetap harus diuji berdasarkan kewenangan yang berlaku.
- Ulunambo ditampilkan sebagai Kelurahan Ulunambo.

Batas verifikasi terkini:
- Kode telah tersimpan pada branch PR #128, bukan pada `main`.
- Status PR tetap draft dan belum digabung.
- RPC belum tercatat dalam riwayat migration Supabase dan belum dibuat di database aktif.
- Migration pembatasan policy belum dijalankan.
- Tidak ada workflow CI atau status check yang melaporkan hasil untuk commit head saat pemeriksaan.
- Belum ada uji browser dengan akun Camat, Sekcam, Kades, pegawai, maupun uji API/Storage allow-deny.
- Proyek Supabase tidak memiliki development branch saat diperiksa; membuat branch baru dapat menimbulkan biaya, sehingga tidak dibuat tanpa persetujuan biaya.

Kesimpulan: patch frontend adalah implementasi draft yang sudah tersimpan, bukan perbaikan yang sudah teruji atau siap produksi. Jangan merge atau deploy sebelum RPC dan kebijakan diuji pada lingkungan aman serta regresi role dinyatakan lulus.
