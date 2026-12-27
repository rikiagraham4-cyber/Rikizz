# Ruang Kerja Operator Desa — Wawongkolono

## Tujuan dan batas kewenangan

Menjadi ruang kerja administrasi harian Operator Desa untuk menyiapkan data, menerima berkas layanan, mencatat surat/kegiatan, mengarsipkan dokumen, menyusun rekap, dan menyelesaikan tugas dari Sekretaris Desa.

Operator **bukan** pejabat pemberi persetujuan akhir. Verifikasi/pengesahan surat, keputusan pemerintahan, dan persetujuan keuangan tetap mengikuti kewenangan Sekretaris Desa, Kepala Desa, dan Bendahara.

## Navigasi

`Kantor Pemerintah → Desa Wawongkolono → Ruang Operator Desa → kelompok menu → panel portal pusat`.

Menu modul memakai ID panel pusat yang sudah terdaftar. Tombol hanya aktif jika panel dengan kelas `.module` benar-benar ditemukan dan diberikan melalui `availableTabs`. Portal pusat tetap menangani navigasi, tombol kembali, dan pemuatan data.

## Halaman dan komponen UI

| Kelompok | Menu | Panel pusat | Tujuan dan status |
|---|---|---|---|
| Penduduk & keluarga | Data Penduduk | `residents` | Input/perbarui data dari dokumen sumber; panel tersedia, alur dan RLS belum diuji dengan akun Operator. |
| Penduduk & keluarga | Data Kartu Keluarga | `households` | Kelola data keluarga sesuai hak akses; panel tersedia, perlindungan kolom identitas perlu uji backend. |
| Penduduk & keluarga | Mutasi Penduduk | `mutations` | Catat usulan pindah datang/kelahiran/kematian dengan riwayat; panel tersedia, uji operasional belum selesai. |
| Persuratan | Pengajuan Surat | `letters` | Terima permohonan dan pemeriksaan awal; Operator tidak menyetujui atau menandatangani surat. |
| Persuratan | Surat Masuk dan Keluar | `correspondence` | Register surat dan tindak lanjut disposisi sesuai tugas. |
| Kegiatan & pelaporan | Kegiatan Desa | `activities` | Catat administrasi kegiatan dan lampiran. |
| Kegiatan & pelaporan | Laporan Administrasi | `reports` | Siapkan rekap untuk pemeriksaan Sekretaris Desa. |
| Kegiatan & pelaporan | Tugas dari Sekretaris Desa | `tasks` | Lihat tugas, tenggat, dan kirim hasil pekerjaan. |
| Arsip & kehadiran | Arsip Digital Desa | `archive` | Cari dan kelola dokumen sesuai klasifikasi dan izin. |
| Arsip & kehadiran | Absensi Operator | `officeAttendance` | Catat dan lihat kehadiran pribadi melalui layanan pusat. |

Komponen UI: header identitas wilayah, indikator sesi, kelompok menu, kartu tombol dengan uraian tupoksi, status panel tersedia/tidak tersedia, dan catatan batas kewenangan. Grid menjadi satu kolom pada layar sempit dan mendukung fokus keyboard.

## Rancangan integrasi data

- Profil dan status petugas dibaca oleh portal pusat dari `office_staff`; modul ini tidak melakukan autentikasi sendiri.
- Data penduduk, keluarga, mutasi, surat, korespondensi, kegiatan, laporan, tugas, arsip, dan absensi tetap dilayani panel pusat yang sudah ada.
- Modul hanya mengirim navigasi ke ID panel pusat. Tidak ada query Supabase, RPC, Storage, atau penulisan data baru di file ini.
- Setiap operasi data harus memakai `village_id` dari profil sesi terverifikasi. Jangan mengambil tenant dari URL, form, atau parameter menu.
- Nama tabel, RPC, bucket, dan kolom untuk masing-masing panel harus diverifikasi dari implementasi pusat sebelum menambah operasi baru; dokumen ini sengaja tidak mengarang nama skema.
- Dokumen/arsip harus memakai kebijakan Storage privat dan pembatasan wilayah yang sudah tersedia. Jangan membuat bucket atau migration dalam modul ini.

## Hak akses yang direncanakan

Syarat pemasangan UI:
- `sessionValidated === true` dari pemanggil portal setelah login;
- `profile.is_active === true`;
- `profile.scope_type === 'desa'`;
- `profile.role === 'operator_desa'`;
- `profile.village_id` tidak kosong dan sama persis dengan `villageId` sesi;
- `villageSlug === 'wawongkolono'`.

Matriks kewenangan yang diharapkan:
- Boleh menyiapkan/memperbarui administrasi penduduk dan keluarga sesuai dokumen sumber serta aturan backend.
- Boleh mencatat permohonan dan register surat; tidak boleh memberi persetujuan akhir atau menandatangani.
- Boleh mengisi administrasi kegiatan, laporan, arsip, dan menyelesaikan tugas yang ditugaskan.
- Absensi hanya untuk akun Operator sendiri; tidak mendapat daftar lokasi/kehadiran petugas lain.
- Tidak mendapat ruang pembukuan/ transaksi Bendahara, pengelolaan akun, menu Admin, atau data desa lain.
- NIK, nomor KK, dan dokumen pribadi hanya boleh dibuka bila diperlukan oleh tugas dan diizinkan RLS.

**Penting:** guard JavaScript hanya mengatur tampilan. RLS dan validasi server tetap otoritas keamanan. Tidak ada perubahan RLS pada PR ini.

## Status implementasi

- UI modul terpisah: diimplementasikan.
- Integrasi pemuatan pada portal Wawongkolono: diimplementasikan pada branch PR ini.
- Navigasi: memakai delegasi `data-village-tab` portal pusat; hanya panel yang ditemukan yang aktif.
- Integrasi data: tetap memakai panel pusat; modul tidak melakukan query langsung.
- Uji browser, akun Operator nyata, JWT/RLS, unggah/unduh, ekspor, kamera/GPS, dan regresi lintas role: belum dilakukan.
- Tidak mengklaim operasi database sebagai lulus hanya karena panel tersedia.

## File

- `operator-desa.js`: metadata tupoksi, guard sesi/role/tenant, renderer menu, status panel, dan cleanup.
- `operator-desa.css`: gaya responsif dengan namespace `md-operator-desa__`.
- `README.md`: spesifikasi halaman, navigasi, integrasi, akses, status, dan risiko.
- `kantor.html`: pemuatan aset dan pemasangan modul khusus Operator Wawongkolono; fallback role untuk wilayah lain dipertahankan.

## Pengujian dan pekerjaan tersisa

1. Uji login akun Operator Desa Wawongkolono pada HP dan laptop.
2. Uji seluruh sepuluh panel dengan JWT Operator; pastikan setiap query baca/tulis dibatasi `village_id` sesi.
3. Uji bahwa Operator tidak dapat menyetujui surat, melihat transaksi Bendahara, mengelola akun, atau membaca desa lain.
4. Uji alur impor/ekspor, duplikasi data, arsip privat, dan absensi pribadi.
5. Jalankan regresi untuk Sekretaris Desa, Kepala Desa, Bendahara, BPD, Kepala Dusun, Camat, dan Admin.

**Batas keselamatan:** tidak ada perubahan database, skema/kolom, autentikasi/RLS, akun Admin, secrets, data produksi, deployment, atau merge.
