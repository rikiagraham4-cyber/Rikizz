# Kerangka Ruang Kerja Kecamatan Menui Kepulauan

Status dokumen: rancangan awal berbasis inspeksi statis `main@e667d827c8315ec253a8ac6f30a523c08284715f` pada 31 Desember 2026. Belum menjadi dashboard mandiri dan belum diuji dengan akun nyata.

## 1. Tujuan dan kondisi saat ini

Ruang Kerja Kecamatan menjadi tempat koordinasi Camat, administrasi Sekretaris Kecamatan, pengolahan data Operator Kecamatan, pemantauan bidang oleh Kepala Seksi, dan pelaksanaan tugas Staf Kecamatan.

Entry point yang ada sekarang adalah `kecamatan.html`, yang langsung mengarahkan ke `kantor.html?portal=kecamatan`. Lima pilihan jabatan ditemukan di `kantor.html`; belum ada folder wilayah `kecamatan/` atau modul khusus Kecamatan yang terpisah. Karena itu, dokumen ini menetapkan kerangka tanpa menyalin monolit `kantor.html` dan tanpa membuat tabel baru.

## 2. Peta halaman dan navigasi

| Halaman/ruang | Tujuan | Navigasi saat ini | Status |
|---|---|---|---|
| Portal Kecamatan | Pintu masuk dan dashboard ringkasan 14 desa, agenda, surat, program, laporan, dan tindak lanjut. | `kecamatan.html` → `kantor.html?portal=kecamatan`. | Redirect; belum shell mandiri. |
| Ruang Camat | Pengawasan dan keputusan tingkat kecamatan. | Pilih `data-room-role="camat"` di portal pusat. | Dashboard pusat tersedia; audit privasi absensi masih terbuka. |
| Ruang Sekretaris Kecamatan | Administrasi surat, koordinasi, agenda, tugas, laporan, dan arsip. | Pilih `data-room-role="sekretaris_kecamatan"`. | Panel pusat tersedia; modul mandiri belum ada. |
| Ruang Operator Kecamatan | Input administrasi dan penyelesaian tugas yang diberikan. | Pilih `data-room-role="operator_kecamatan"`. | Workspace terbatas pusat; tidak ada modul khusus. |
| Ruang Kepala Seksi Kecamatan | Koordinasi pekerjaan seksi dan tindak lanjut bidang. | Pilih `data-room-role="kepala_seksi_kecamatan"`. | Workspace terbatas pusat; tidak ada modul khusus. |
| Ruang Staf Kecamatan | Tugas dan layanan sesuai penugasan. | Pilih `data-room-role="staf_kecamatan"`. | Workspace terbatas pusat; tidak ada modul khusus. |

## 3. Komponen UI yang harus disediakan

### Portal bersama
- Header Kecamatan Menui Kepulauan, identitas akun aktif, jabatan, tombol keluar.
- Ringkasan angka agregat 14 desa dan status layanan.
- Navigasi kartu per jabatan, tidak mencampur menu Admin dengan ruang kerja.
- Daftar tugas, status, tenggat, catatan pemeriksaan, dan tautan dokumen.
- Filter periode dan desa hanya untuk laporan agregat yang memang diizinkan.
- Tabel responsif, status badge, formulir validasi, dialog konfirmasi, empty/error/loading state.
- Tombol cetak/PDF untuk laporan yang sudah diotorisasi; ekspor tidak boleh menyertakan data pribadi yang tidak perlu.

### Ruang Camat
- Kartu ringkasan desa, program pembangunan, pelayanan, evaluasi, agenda, dan tindak lanjut.
- Tabel agregat per desa/periode.
- Panel keputusan/disposisi dengan alasan dan audit trail.
- Tidak menampilkan NIK/KK, detail transaksi personal, slip gaji pegawai lain, koordinat GPS, atau foto absensi pegawai.

### Ruang Sekretaris Kecamatan
- Register surat masuk/keluar dan disposisi.
- Agenda rapat/koordinasi dan daftar peserta.
- Tugas perangkat kecamatan/desa, tenggat, catatan pemeriksaan, dan laporan.
- Arsip dokumen kecamatan dengan status privat.

### Ruang Operator Kecamatan
- Form administrasi kecamatan sesuai penugasan.
- Daftar pekerjaan/tugas pribadi dan status.
- Akses dokumen yang ditugaskan.
- Absensi pribadi, bukan rekap detail pegawai lain.

### Ruang Kepala Seksi dan Staf
- Daftar tugas/target bidang.
- Agenda kerja dan instruksi.
- Form progres, lampiran bukti, dan laporan tindak lanjut.
- Absensi pribadi.
- Tidak ada menu pengelolaan akun atau kewenangan keuangan yang tidak ditetapkan.

## 4. Tupoksi, menu, dan integrasi yang direncanakan

| Role | Fitur/tupoksi | Panel pusat yang ditemukan | Integrasi data dan batas akses |
|---|---|---|---|
| Camat | Pantau 14 desa, program, pelayanan, laporan, evaluasi, disposisi, keputusan dan tindak lanjut. | `villageMonitor`, `programMonitor`, `programFinance`, `programEvidence`, `serviceMonitor`, `letters`, `correspondence`, `reports`, `districtPerformance`, `evaluations`, `agendas`, `circulars`, `tasks`, `archive`, `officeAttendance`, `staff`, `payroll`. | Ringkasan lintas desa hanya melalui RPC agregat yang memeriksa role/scope Kecamatan. `officeAttendance` dan `districtPerformance` saat ini masih mengambil data absensi per pegawai dan signed URL foto; blokir aktivasi/akses detail sampai koreksi privasi dan tes disetujui. `staff` tidak boleh memberi Camat hak mengubah akun/role; manajemen akun tetap Admin-only. Payroll hanya boleh self-service jika ada kebutuhan; jangan tampilkan slip pegawai lain. |
| Sekretaris Kecamatan | Administrasi kecamatan, surat, agenda, koordinasi perangkat, rekap laporan, arsip, tugas, dan evaluasi. | Panel manager yang sama pada portal pusat, dengan fokus `correspondence`, `agendas`, `tasks`, `circulars`, `evaluations`, `archive`, `reports`, dan `serviceMonitor`. | Hanya data yang ditujukan ke Kecamatan atau ringkasan desa yang diizinkan. Tidak boleh mengelola akun/role dan tidak boleh membaca detail identitas warga atau gaji tanpa dasar kewenangan terpisah. |
| Operator Kecamatan | Input administrasi kecamatan, pemutakhiran catatan yang ditugaskan, dan pelaporan kepada Sekretaris Kecamatan. | Workspace terbatas; panel yang tampak pada peta role saat ini terutama `tasks`, `officeAttendance`, dan `payroll`. | Tugas hanya untuk akun yang ditugaskan; absensi milik sendiri; payroll hanya slip sendiri jika memang disediakan. Jangan memberi akses tabel induk penduduk desa atau keuangan desa. |
| Kepala Seksi Kecamatan | Koordinasi pekerjaan seksi, pemantauan bidang, progres, laporan, dan tindak lanjut. | Workspace terbatas; panel saat ini terutama `tasks`, `officeAttendance`, dan `payroll`. | Tugas/bidang harus berasal dari penugasan yang sah. Absensi dan slip hanya milik sendiri; ringkasan desa hanya melalui RPC jika secara eksplisit disetujui. |
| Staf Kecamatan | Tugas administrasi dan pelayanan sesuai bidang, agenda/instruksi yang ditugaskan, laporan pekerjaan. | Workspace terbatas; panel saat ini terutama `tasks`, `officeAttendance`, dan `payroll`. | Akses tugas/dokumen berdasarkan penerima; absensi dan slip hanya milik sendiri. Tidak ada akses lintas desa atau manajemen akun. |

## 5. Kontrak sesi dan pemisahan wilayah

Sebelum modul mandiri dimount, portal pusat harus memverifikasi:
- Supabase Auth `auth.uid()` sama dengan `office_staff.user_id`.
- `is_active=true`.
- `scope_type='kecamatan'`.
- Role termasuk `camat`, `sekretaris_kecamatan`, `operator_kecamatan`, `kepala_seksi_kecamatan`, atau `staf_kecamatan`.
- Tidak menggunakan query URL sebagai sumber role, scope, atau hak akses.
- Akun Kecamatan tidak dipaksa memakai `village_id` satu desa. `village_id` tetap wajib divalidasi dari profil sesi untuk setiap akun desa; akses lintas desa oleh Kecamatan harus melalui fungsi/RPC khusus yang memeriksa scope Kecamatan.
- RLS, RPC, dan Storage policy adalah batas otorisasi utama. Guard JavaScript hanya lapisan tampilan.

## 6. Temuan keamanan yang harus ditangani sebelum aktivasi

1. `loadOfficeAttendance()` di main mengambil catatan absensi detail, nama pegawai, lokasi kantor, waktu, dan signed URL foto untuk Camat/Sekretaris Kecamatan sebelum percabangan tampilan. Ini berisiko memberi akses yang lebih luas daripada kebutuhan rekap agregat.
2. `loadDistrictPerformanceReport()` memuat data absensi dan permohonan per pegawai untuk laporan kinerja Kecamatan. Menyembunyikan kolom pada UI saja tidak cukup; query detail harus dipisahkan.
3. PR #128 berisi rancangan koreksi privasi dan dua file migration draft. PR tersebut diverged dan belum merge; migration belum menjadi perubahan produksi berdasarkan pemeriksaan PR ini.
4. Role Camat/Sekretaris Kecamatan saat ini termasuk pada tab `staff`; panel tersebut harus dibatasi sebagai direktori/monitoring operasional, bukan pengelolaan akun, aktivasi, penonaktifan, atau perubahan role.
5. Tab `payroll` terdaftar untuk role Kecamatan di peta navigasi. Pastikan data slip hanya milik akun sendiri; Camat tidak boleh melihat nominal gaji personal pegawai.
6. PR #129 melaporkan ketidaksesuaian trigger `office_tasks_guard_update` dengan RPC tugas desa/Kecamatan serta masalah RLS tabel agenda/surat edaran/evaluasi dan keuangan program. Temuan ini masih harus diverifikasi pada staging; jangan mengubah database produksi dari dokumen ini.

## 7. Struktur modular yang dituju

Setelah kontrak akses dan tes disepakati, struktur dapat dibuat bertahap:

```text
kecamatan/
  README.md
  index.html
  modules/
    camat/
      README.md
      camat.js
      camat.css
    sekretaris-kecamatan/
      README.md
      sekretaris-kecamatan.js
      sekretaris-kecamatan.css
    operator-kecamatan/
      README.md
      operator-kecamatan.js
      operator-kecamatan.css
    kepala-seksi-kecamatan/
      README.md
      kepala-seksi-kecamatan.js
      kepala-seksi-kecamatan.css
    staf-kecamatan/
      README.md
      staf-kecamatan.js
      staf-kecamatan.css
```

Jangan membuat modul JS/CSS kosong. Setiap modul harus memetakan panel dan alur nyata yang tersedia, lalu diuji sebelum dihubungkan ke entry point. Shared auth, Supabase client, helper, dan RBAC tetap di pusat.

## 8. Kriteria penerimaan

- Lima role masuk hanya ke ruang sesuai penugasan.
- Akun Admin tetap hanya mengelola akun; tidak memasuki ruang kerja Kecamatan.
- Akun desa tidak dapat memakai URL/parameter untuk masuk ke ruang Kecamatan.
- Data ringkasan 14 desa tidak menampilkan identitas warga.
- Camat/Sekretaris Kecamatan tidak dapat membaca detail absensi/foto/GPS atau slip gaji personal tanpa kewenangan yang disahkan.
- Uji REST/RPC/Storage langsung menolak akun salah, nonaktif, scope salah, dan akses lintas wilayah.
- Uji browser HP dan laptop, empty/error state, navigasi, cetak/ekspor, serta regresi desa.
- Semua perubahan backend/migration diuji di staging dan memerlukan persetujuan eksplisit sebelum produksi.

## 9. Batas pekerjaan dokumen ini

Dokumen ini hanya spesifikasi dan inventaris. Tidak mengubah `kantor.html`, `kecamatan.html`, Supabase, schema, data, RLS, autentikasi, akun Admin, secrets, workflow, atau deployment. Belum ada pengujian browser, akun nyata, JWT, RLS, atau RPC.
