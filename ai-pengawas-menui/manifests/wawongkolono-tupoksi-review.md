# Draft Audit Tupoksi — Desa Wawongkolono

Status: DRAFT — BELUM DISETUJUI
Versi: 0.1.0
Cakupan: Desa Wawongkolono saja
Tujuan: menyiapkan acuan pemeriksaan AI Pengawas tanpa mengarang tupoksi dan tanpa mengubah fitur aktif.

## Aturan wajib

1. Dokumen ini bukan penetapan tupoksi resmi dan tidak boleh dipakai untuk menyatakan jabatan patuh/tidak patuh.
2. Status hanya boleh menjadi `approved` setelah Admin dan pihak berwenang memeriksa setiap tugas, kartu, alur, serta sumber resminya.
3. AI hanya membandingkan struktur yang terlihat. Keberadaan tombol/kartu bukan bukti bahwa proses berjalan benar.
4. AI tidak boleh menghapus, mengganti nama, menambah, atau menyembunyikan kartu/menu atas inisiatif sendiri.
5. Perubahan database, data warga, akun, peran, hak akses, rahasia, dan publikasi ke branch utama tetap memerlukan persetujuan eksplisit.
6. Data pribadi warga, NIK, KK, slip gaji, dan dokumen sensitif tidak boleh dikirim ke layanan AI eksternal untuk audit ini.

## Jabatan yang perlu diverifikasi

Daftar berikut adalah daftar cakupan audit awal berdasarkan struktur peran aplikasi, bukan uraian tupoksi yang telah disahkan:

- Kepala Desa
- Sekretaris Desa
- Operator Desa
- Bendahara Desa
- BPD
- Kepala Dusun
- Kaur Desa
- Kasi Desa
- Staf Desa
- Ketua RT/RW (jika ruang kerjanya memang aktif di Wawongkolono)

Untuk setiap jabatan, Admin/pihak desa perlu mengonfirmasi:
- nama jabatan dan batas kewenangannya;
- daftar kartu/menu yang saat ini tampil;
- tugas utama dan hasil/keluaran yang wajib;
- alur pengajuan, pemeriksaan, persetujuan, dan tindak lanjut;
- data yang boleh dilihat/diubah;
- pihak yang berwenang menyetujui;
- dokumen sumber (Peraturan, uraian jabatan, SOP, atau keputusan resmi).

## Ketentuan khusus Sekretaris Desa

Ruang kerja Sekdes Wawongkolono harus mempertahankan tepat 15 kartu yang sudah ada.
- Dilarang menghapus, mengganti nama, atau menambah kartu tanpa persetujuan Admin.
- Sebelum audit fitur diaktifkan, inventaris 15 judul kartu harus diambil dari halaman aktif dan diperiksa bersama Admin.
- Setiap kartu harus diuji alur dan hasilnya; kartu kosong atau tautan rusak dicatat sebagai temuan teknis, bukan langsung diubah.

## Baseline uji Wawongkolono

Tahapan:
1. Inventarisasi judul kartu dan menu per jabatan dari halaman yang benar-benar aktif.
2. Cocokkan daftar itu dengan tupoksi/SOP yang disetujui.
3. Tetapkan ID fitur stabil untuk setiap kartu/menu yang disetujui.
4. Tambahkan metadata `data-menui-role` dan `data-menui-feature` hanya pada halaman yang sudah diverifikasi.
5. Jalankan audit baca-saja dan periksa temuan secara manual.
6. Uji fungsi tombol, alur kerja, batas akses, dan tampilan HP secara terpisah.
7. Simpan laporan uji dan persetujuan sebelum cakupan diperluas.

## Batas teknis saat ini

Auditor workspace saat ini membutuhkan manifest berstatus `approved` untuk melakukan perbandingan fitur wajib. Tanpa manifest tersebut, hasil yang benar adalah `manifest_required`, bukan kesimpulan lulus/gagal.
Pemeriksaan browser tidak membuktikan keamanan RLS/database, kebenaran data, atau keberhasilan proses bisnis. Pemeriksaan tersebut harus dilakukan dengan metode terpisah, read-only, dan izin yang sesuai.

## Catatan persetujuan

- Admin peninjau: belum dicatat
- Perwakilan Pemerintah Desa Wawongkolono: belum dicatat
- Sumber tupoksi/SOP: belum dilampirkan
- Tanggal persetujuan: belum ada
- Status manifest: draft


## Hasil inventaris awal kode — 30 Desember 2026

Sumber pemeriksaan: branch `main`, file `desa/wawongkolono/modules/sekretaris-desa/sekretaris-desa.js`, README modul Sekdes, dan integrasi di `kantor.html`. Pemeriksaan ini statis pada kode; belum merupakan uji browser dengan akun nyata.

### Inventaris 15 kartu Sekretaris Desa

Renderer aktif `MenuiWawongkolonoSekdes` mendefinisikan tepat 15 kartu dalam 4 kelompok:

1. **Administrasi Kependudukan (2):**
   - Pendataan dan Pemeriksaan Penduduk (`residents`)
   - Pemeriksaan Data Kartu Keluarga (`households`)
2. **Administrasi dan Persuratan (3):**
   - Pemeriksaan Pengajuan Surat (`letters`)
   - Surat Masuk dan Keluar (`correspondence`)
   - Arsip Digital Resmi (`archive`)
3. **Koordinasi Pemerintahan Desa (3):**
   - Koordinasi Tugas Perangkat (`tasks`)
   - Agenda dan Rapat Desa (`agendas`)
   - Surat Edaran dan Instruksi (`circulars`)
4. **Pengawasan dan Pelaporan (7):**
   - Pemeriksaan Mutasi Penduduk (`mutations`)
   - Monitoring Pelayanan Desa (`serviceMonitor`)
   - Pemeriksaan Laporan Dusun (`fieldReports`)
   - Program dan Kegiatan Desa (`activities`)
   - Absensi Khusus Sekretaris Desa (`officeAttendance`)
   - Rekap Laporan untuk Kepala Desa (`reports`)
   - Evaluasi Administrasi (`evaluations`)

**Jumlah terverifikasi dari array kode: 15 kartu.** Tidak ada perubahan nama, penghapusan, atau penambahan kartu dalam audit ini.

### Integrasi dan temuan awal

- `kantor.html` memuat script modul Sekdes Wawongkolono dan memanggil `MenuiWawongkolonoSekdes.mount(...)` hanya pada cabang akun Sekdes Wawongkolono.
- Pencocokan statis menemukan elemen panel dengan ID untuk seluruh 15 tab yang dirujuk kartu.
- Navigasi memeriksa keberadaan panel sebelum membuka; jika tidak ada, halaman menampilkan pesan bahwa panel belum terpasang.
- Modul menyatakan dirinya sebagai renderer UI dan tidak mengakses Supabase langsung. Pemeriksaan otorisasi database/RLS tetap diperlukan.
- Integrasi khusus yang terlihat pada kode untuk tab `residents` memasang modul pemeriksaan penduduk. Tab `tasks` memasang modul tindak lanjut program. Untuk 13 tab lainnya, inventaris ID panel belum membuktikan bahwa seluruh operasi, tombol, penyimpanan, validasi, dan alur persetujuannya berfungsi.
- README menyebut portal lama memiliki lebih dari satu renderer Sekdes. Karena itu audit lanjutan perlu memeriksa apakah renderer lama masih dapat aktif pada konteks lain dan memastikan tidak ada menu ganda.
- Ada perbedaan urutan penyebutan `activities` dan `archive` antara urutan kartu renderer dan daftar tab di README; bukan perubahan kartu, tetapi perlu diselaraskan setelah pemilik menyetujui.

### Status

- [x] Hitung dan catat 15 kartu dari sumber renderer.
- [x] Cocokkan 15 kode tab dengan ID panel pada `kantor.html`.
- [ ] Uji klik dan kembali untuk setiap kartu di browser dengan akun Sekdes Wawongkolono.
- [ ] Uji tiap panel: tombol, validasi, simpan, gagal jaringan, hak akses, dan hasil cetak/unduh.
- [ ] Periksa RLS dan RPC untuk setiap alur yang menyimpan atau membaca data.
- [ ] Konfirmasi tupoksi resmi/SOP oleh pihak desa sebelum menyatakan kesesuaian tupoksi.

**Peringatan:** keberadaan ID panel tidak sama dengan fitur yang sudah berfungsi. Belum ada klaim lulus uji atau kesesuaian tupoksi resmi.


## Pemeriksaan lanjutan panel dan batas kewenangan

### Temuan implementasi yang dapat dibuktikan dari kode

- Panel `residents` dan `households` berisi tabel/form data penduduk dan KK. Kartu Sekdes mengarahkan ke panel portal pusat, bukan ke halaman terpisah.
- Panel `letters` memiliki daftar pengajuan dan ruang pemeriksaan; panel `correspondence` memiliki form serta daftar surat masuk/keluar.
- Panel `mutations` adalah root yang memuat modul mutasi terpisah.
- Panel `tasks` memiliki pusat pembagian tugas. Fungsi `taskIsManager()` memasukkan Kepala Desa **dan Sekdes** sebagai pengelola tugas pada lingkup desa. Form penugasan memanggil RPC `office_list_task_assignees`.
- Ketika tab `tasks` dibuka melalui integrasi Sekdes, `MenuiProgramFollowups.mount(...)` juga menambahkan panel lain yang memuat tugas yang ditugaskan kepada akun Sekdes. Ini berpotensi membuat dua tampilan tugas dalam satu panel; perlu uji browser dan penataan agar tidak membingungkan.
- Kartu `tasks` menjelaskan Sekdes membuat tugas dan memeriksa hasil; hal itu memang tersedia di pusat tugas, sementara panel tambahan menampilkan tugas yang ditugaskan kepada Sekdes.
- Panel `fieldReports` secara khusus menyembunyikan formulir pelaporan saat role Sekdes dan mengganti judul/deskripsi menjadi pemeriksaan laporan dusun.
- Panel `officeAttendance` adalah modul absensi terpadu pusat. Kartu Sekdes menjelaskan absensi pribadi, tetapi perilaku aktual tetap perlu diuji pada akun Sekdes.
- Panel `serviceMonitor` menjelaskan laporan agregat bulanan dan menyatakan tidak menampilkan identitas warga.
- Panel `archive` menyediakan unggah, pencarian, buka/unduh, QR, dan hapus dokumen yang diunggah oleh pengguna sendiri. Keamanan target dan bucket privat harus diuji pada RLS/storage, tidak cukup dari tampilan.
- Panel `agendas`, `circulars`, dan `evaluations` adalah pusat data lintas Kecamatan/desa. Hak buat/ubah dan filter wilayah perlu diverifikasi terhadap role Sekdes dan kebijakan database.
- Panel `activities` menampilkan daftar kegiatan; perlu ditelusuri apakah alur pemeriksaan dan persetujuannya benar-benar sesuai deskripsi kartu.

### Temuan penting: akses tulis tabel identitas warga

Migration `202612230001_resident_identity_and_death_archive.sql`:
- Mengaktifkan RLS pada `office_resident_identity`.
- Memberi grant `select, insert, update` kepada role database `authenticated`.
- Policy SELECT, INSERT, dan UPDATE menggunakan helper yang sama: `office_can_access_village(village_id, array['operator_desa','sekretaris_desa','kepala_desa'])`.

Sementara modul `penduduk.js` menyatakan pemeriksaan Sekdes bersifat baca-saja dan perubahan data induk dilakukan Operator. Namun, migration tersebut secara eksplisit memberi role Sekdes jalur INSERT dan UPDATE pada tabel identitas. Ini **ketidaksesuaian antara batas UI dan batas database**. Tidak berarti sudah terjadi perubahan data, tetapi hak tulis tidak dibatasi hanya oleh tampilan read-only.

**Rekomendasi untuk persetujuan Admin:** tinjau kebijakan agar Sekdes hanya SELECT pada tabel identitas jika itu memang keputusan kewenangan; INSERT/UPDATE dibatasi ke Operator dan alur resmi yang disetujui. Sebelum mengubah migration, telusuri semua RPC/proses yang sah menggunakan tabel ini, siapkan migration korektif yang aman, dan uji kasus izinkan/tolak untuk setiap role.

### Keterbatasan bukti

- Pemeriksaan dilakukan dari sumber kode dan migration di branch `main`, bukan dari sesi browser akun nyata.
- Belum ada uji RLS/pgtap yang dijalankan. Belum ada verifikasi bucket storage atau data produksi.
- Tidak ada data warga yang dibaca atau diubah dalam audit ini.
- Menurut panduan Supabase, RLS membatasi baris sedangkan grant menentukan operasi yang boleh dilakukan; pengujian harus mencakup operasi yang diizinkan dan ditolak. Rujukan: https://supabase.com/docs/guides/database/postgres/row-level-security

### Prioritas tindak lanjut

1. **Tinggi —** perbaiki ketidaksesuaian hak tulis `office_resident_identity` setelah Admin menyetujui kebijakan.
2. **Tinggi —** buat tes RLS yang membuktikan Sekdes dapat membaca data desanya tetapi tidak dapat INSERT/UPDATE identitas bila keputusan kewenangannya read-only; Operator tetap dapat menjalankan alur yang disetujui; akun desa lain ditolak.
3. **Sedang —** uji dan rapikan kemungkinan dua panel tugas pada tab `tasks`.
4. **Sedang —** uji semua 15 kartu pada browser, terutama surat, arsip, mutasi, absensi, agenda, instruksi, kegiatan, dan evaluasi.
5. **Sedang —** konfirmasi SOP/tupoksi resmi dengan Pemerintah Desa sebelum menyatakan isi kartu telah sesuai tupoksi.

**Tidak ada migration atau kode aplikasi yang diubah dalam pemeriksaan ini.**


## Audit lanjutan SQL — Mutasi Penduduk dan pengujian keamanan

Tanggal pemeriksaan: 30 Desember 2026
Sumber: migration pada branch `ai-pengawas/wawongkolono-tupoksi-draft`. Pemeriksaan statis saja; tidak ada query ke database produksi dan tidak ada data warga yang dibaca/diubah.

### Hasil pemeriksaan

- Migration `202612230003_mutasi_penduduk_module.sql` membatasi fungsi keputusan mutasi dengan pemeriksaan sesi, status aktif, role `kepala_desa`, desa yang sama, dan status mutasi `Diperiksa`. Fungsi kemudian menangani pengesahan/penolakan dan pencatatan event.
- Migration `202612230004_mutasi_review_validation.sql` membatasi fungsi pemeriksaan mutasi kepada akun aktif dengan role `sekretaris_desa`, desa yang sama, dan status mutasi `Diajukan`. Fungsi memvalidasi alasan, referensi/dokumen, data penduduk/KK, serta format NIK/KK sebelum status menjadi `Diperiksa`.
- Kedua fungsi tersebut belum menyertakan syarat eksplisit `scope_type = 'desa'` pada pencarian akun `office_staff`. Pemeriksaan role dan village_id sudah ada, sehingga ini dicatat sebagai **celah validasi lingkup yang perlu diperketat**, bukan bukti bahwa akun kecamatan dapat mengeksploitasi fungsi. Perlu periksa constraint dan isi model `office_staff` sebelum koreksi.
- Fungsi keputusan mutasi menggunakan `SECURITY DEFINER`, sehingga pemeriksaan otorisasi di dalam fungsi merupakan batas penting. Kode yang terlihat memeriksa role aktif dan desa yang sama; pengujian negatif lintas desa dan lintas scope tetap wajib.
- Policy Storage untuk dokumen mutasi memeriksa bucket `office-resident-documents`, folder village/mutation/uploader, akun aktif dengan role yang diizinkan, dan kecocokan metadata file. Policy baca mengharuskan metadata file terdaftar. Policy hapus hanya untuk file yatim milik uploader, bukan dokumen yang sudah tercatat.
- Tabel metadata `office_resident_mutation_files` memberi SELECT dan INSERT kepada authenticated, tanpa grant UPDATE/DELETE pada migration ini. Policy INSERT memeriksa uploader = auth.uid(), akses desa, dan hubungan mutation_id dengan village_id.
- Folder `supabase/tests` tidak ditemukan pada branch yang diperiksa (permintaan direktori menghasilkan 404). Belum ditemukan bukti paket tes RLS/pgTAP di lokasi tersebut; tes bisa saja berada di lokasi lain atau di luar repo.

### Matriks uji yang wajib dibuat sebelum dinyatakan aman

1. Sekdes aktif Desa A: boleh memeriksa mutasi Desa A yang berstatus Diajukan; ditolak untuk Desa B.
2. Kepala Desa aktif Desa A: boleh memutus mutasi Desa A yang berstatus Diperiksa; ditolak untuk Desa B.
3. Operator: tidak boleh memanggil fungsi pemeriksaan Sekdes atau keputusan Kepala Desa.
4. Akun nonaktif, tanpa sesi, role lain, atau scope kecamatan: ditolak oleh kedua fungsi.
5. Storage: uploader yang sah dapat mengunggah dokumen untuk mutasi desanya; pengguna desa lain, role yang tidak diizinkan, folder uploader palsu, dan bucket lain ditolak.
6. Dokumen yang metadata-nya sudah tercatat tidak dapat dihapus melalui policy orphan; file orphan hanya dapat dihapus oleh uploader yang sesuai.
7. Uji transaksi gagal: jika validasi atau pembaruan data gagal, status mutasi, data induk, dan event tidak boleh tertinggal dalam keadaan parsial.

### Status dan batas perubahan

- [x] Telaah statis migration Mutasi Penduduk dan policy Storage.
- [x] Catat syarat scope_type yang belum eksplisit pada dua fungsi.
- [x] Catat bahwa folder tes Supabase tidak ditemukan.
- [ ] Telusuri constraint, helper `office_can_access_village`, grant tabel induk, dan seluruh pemanggil RPC.
- [ ] Tambahkan tes RLS/role allow-deny pada lokasi tes yang sesuai.
- [ ] Jalankan tes pada lingkungan uji dengan akun uji, bukan data produksi.
- [ ] Perbaiki migration hanya setelah Admin menyetujui hasil penelusuran dan rancangan koreksi.

**Tidak ada perubahan pada SQL, database, data warga, akun, role, deployment, atau branch utama. PR tetap berstatus draft dan belum digabung.**


## Audit lanjutan workflow surat, kegiatan, dan penugasan

### Surat desa

- Migration `20261225165735_kades_approval_server_validation.sql` memasang trigger untuk menjaga perubahan status surat agar mengikuti tahapan dan role.
- Migration `20261225172312_village_letter_decision_note_guard.sql` memperketat alur: Sekdes memindahkan `Pengajuan` ke `Verifikasi`; Kepala Desa dapat memutus dari `Verifikasi` ke `Persetujuan`, `Pengajuan`, atau `Ditolak` dengan alasan 3–2.000 karakter; Kepala Desa menyelesaikan dari `Persetujuan` ke `Selesai`.
- Trigger memakai helper `private.office_can_access_village`. Implementasi helper tidak ditemukan dalam daftar migration yang dilacak pada branch ini, sehingga arti persis pemeriksaan role/scope helper belum dapat diverifikasi dari repository saja.
- Uji harus memastikan Operator tidak dapat mengubah status persuratan, Sekdes tidak dapat menyetujui, Kepala Desa hanya dapat memutus surat desanya, alasan wajib tidak dapat diubah terpisah, dan perubahan desa ditolak.

### Kegiatan Desa

- Migration `20261225_wawongkolono_kegiatan_workflow.sql` membuat metadata bukti kegiatan, policy RLS, bucket privat `office-activity-evidence`, policy baca/unggah storage, serta trigger alur status.
- Trigger kegiatan secara eksplisit mencari petugas aktif dengan `scope_type='desa'` dan `village_id` yang sama. Sekdes hanya dapat mengubah hasil pemeriksaan pada status `Menunggu Pemeriksaan`; Kepala Desa mengelola keputusan persetujuan dan evaluasi; pelaksana tertentu memperbarui progres; Operator dapat mengirim ulang setelah perbaikan.
- Policy baca metadata bukti memakai helper `office_can_access_village`; policy unggah memeriksa uploader, akses desa, dan hubungan kegiatan-desa. Policy Storage baca/unggah juga memeriksa staff aktif, scope, desa, dan struktur folder.
- Belum terlihat policy UPDATE/DELETE untuk metadata bukti dalam migration ini. Itu berarti operasi tersebut belum dibuktikan tersedia melalui migration ini; bukan otomatis kesalahan jika memang sengaja append-only.
- Perlu uji apakah bucket benar-benar privat pada lingkungan target, akses signed URL, batas file, dan penolakan lintas desa. Tidak ada pengujian storage runtime dilakukan.

### Penugasan tugas

- Migration `20261229102000_allow_kades_assign_tasks_to_sekdes.sql` mengizinkan Kepala Desa membagikan tugas kepada Sekdes, sedangkan Sekdes dapat membagikan tugas kepada peran pelaksana yang tercantum pada desa yang sama. Daftar penerima dibatasi pada petugas aktif dan scope yang sesuai.
- Fungsi `office_list_task_assignees` menggunakan `SECURITY DEFINER` dan memeriksa akun aktif, scope, role, serta desa sebelum mengembalikan daftar penerima.
- Policy INSERT `office_tasks` memeriksa pembuat adalah auth.uid(), actor aktif, target aktif, scope yang sama, dan kombinasi role yang diizinkan.
- Uji perlu memastikan Sekdes tidak dapat menugaskan dirinya sendiri atau Kepala Desa melalui daftar/policy, tidak dapat menugaskan akun desa lain, dan akun nonaktif tidak muncul atau menerima tugas.

### Keterbatasan lintas modul

- Repository pada branch yang diperiksa memiliki 502 entri dan daftar migration SQL, tetapi tidak memiliki direktori `supabase/tests` maupun berkas bernama test/spec/pgTAP yang ditemukan pada tree repository.
- Implementasi helper otorisasi pusat `private.office_can_access_village` tidak ditemukan dalam daftar file repository ini. Tanpa sumber helper dan migration dasar, policy yang memanggil helper tersebut belum bisa diaudit sepenuhnya.
- Karena itu belum boleh memberi label `PASS` pada keamanan RLS/Storage. Semua poin di atas berstatus telaah statis dengan tes runtime masih tertunda.

### Tindak lanjut prioritas diperbarui

1. Dapatkan dan audit definisi helper otorisasi `office_can_access_village` / `private.office_can_access_village` beserta migration dasar dari sumber proyek yang benar.
2. Telusuri grant dan policy tabel surat, kegiatan, tugas, arsip, dan metadata bukti secara menyeluruh.
3. Siapkan matriks uji lintas role/scope dan jalankan pada lingkungan uji dengan akun uji.
4. Catat setiap hasil sebagai PASS/FAIL/BLOCKED hanya berdasarkan hasil tes yang benar-benar dijalankan.

**Semua hasil bagian ini berasal dari pembacaan kode SQL. Tidak ada database, data, akun, role, atau deployment yang diubah.**


## Pemeriksaan baca-saja pada database Supabase aktif

Waktu: 30 Desember 2026
Metode: SELECT katalog PostgreSQL untuk definisi fungsi, constraint, dan policy. Tidak membaca baris data warga/pegawai, tidak menjalankan RPC aplikasi, dan tidak mengubah database.

### Temuan yang terkonfirmasi pada database aktif

1. **Tabel identitas warga masih mengizinkan Sekdes menulis.**
   - Policy aktif `office_resident_identity_insert` mengizinkan role `operator_desa` dan `sekretaris_desa`.
   - Policy aktif `office_resident_identity_update` juga mengizinkan kedua role tersebut.
   - Policy SELECT mengizinkan kedua role tersebut.
   - Ini mengonfirmasi ketidaksesuaian yang sudah dicatat: UI Sekdes menyebut baca-saja, tetapi database aktif tetap memberi jalur INSERT/UPDATE kepada Sekdes.
   - Policy aktif yang dibaca tidak mencantumkan Kepala Desa pada tabel identitas; ini berbeda dari daftar role pada migration sumber yang diperiksa.

2. **Tabel data induk penduduk juga mengizinkan Sekdes INSERT/UPDATE.**
   - Policy aktif `office_residents_village_insert` mengizinkan `sekretaris_desa` dan `operator_desa`.
   - Policy aktif `office_residents_village_update` mengizinkan `sekretaris_desa` dan `operator_desa`.
   - Ini lebih luas daripada keterangan modul penduduk Sekdes bahwa input/perubahan data induk dilakukan Operator. Harus dikonfirmasi apakah ini memang kewenangan yang disetujui atau konfigurasi lama yang belum dibatasi.

3. **Helper otorisasi tidak memeriksa scope_type secara eksplisit.**
   - Definisi aktif `private.office_can_access_village` memeriksa `user_id`, `is_active`, role yang diizinkan, dan `village_id` (atau daftar role lintas wilayah).
   - Definisi tersebut tidak mensyaratkan `scope_type='desa'` untuk role desa.
   - Constraint `office_staff_check` memasangkan kelompok role desa dengan `village_id IS NOT NULL`, tetapi tidak memasangkan role tersebut dengan `scope_type='desa'`.
   - Constraint `office_staff_scope_type_check` hanya membatasi nilai scope ke daftar yang dikenal dan tercatat sebagai `NOT VALID`; constraint itu juga tidak mengikat role desa ke scope desa.
   - Akibatnya, secara struktur database masih mungkin terdapat baris petugas dengan role desa, village_id terisi, tetapi scope_type bukan `desa`. Helper dapat tetap meloloskannya bila role dan village_id cocok. Belum ada pemeriksaan baris akun untuk membuktikan apakah konfigurasi seperti itu benar-benar ada.

4. **Dua RPC mutasi tetap tidak memeriksa scope_type secara eksplisit.**
   - `office_review_resident_mutation` memeriksa role Sekdes aktif dan village_id yang sama.
   - `office_decide_resident_mutation` memeriksa role Kepala Desa aktif dan village_id yang sama.
   - Keduanya perlu validasi `scope_type='desa'` setelah constraint/data role ditinjau.

5. **Kebijakan lain yang berhasil dibaca:**
   - Mutasi baru: INSERT dibatasi ke Operator, SELECT ke Operator/Sekdes/Kepala Desa.
   - Metadata dokumen mutasi: SELECT/INSERT untuk Operator/Sekdes/Kepala Desa dengan pemeriksaan village_id dan relasi mutasi.
   - Tugas: INSERT memeriksa aktor dan target aktif serta scope/role yang diperbolehkan; SELECT/UPDATE memiliki filter penugasan dan wilayah.
   - Kegiatan: policy aktif membaca dan menulis menggunakan helper akses desa; trigger alur kegiatan memeriksa petugas aktif dan scope desa.
   - Pemeriksaan ini tidak membuktikan policy Storage secara runtime atau hasil akses setiap akun.

### Prioritas keamanan yang dinaikkan

- **Kritis untuk dikonfirmasi sebelum klaim aman:** apakah Sekdes memang harus baca-saja pada data induk penduduk dan tabel identitas. Jika ya, policy/grant aktif harus diselaraskan melalui migration yang disetujui dan diuji.
- **Tinggi:** pastikan konsistensi role dengan `scope_type` pada tabel `office_staff`; periksa constraint dan baris konfigurasi tanpa menampilkan data pribadi.
- **Tinggi:** tambah validasi scope desa eksplisit pada helper dan RPC yang sesuai, setelah seluruh pemanggil dan role kecamatan diperiksa.
- **Tinggi:** buat tes negatif lintas desa, lintas scope, role tidak aktif, dan role yang tidak berwenang.
- Jangan mengubah policy, grant, constraint, fungsi, atau baris akun sebelum Admin menyetujui rancangan koreksi.

**Bukti database ini hanya hasil baca katalog. Tidak ada akun, identitas, isi data warga, slip gaji, atau dokumen pribadi yang dibaca. Tidak ada perubahan database.**


## Matriks hak akses dan privilege database — pemeriksaan aktif

Tanggal: 30 Desember 2026. Sumber: katalog PostgreSQL aktif (pg_policies, pg_class.relacl, aclexplode, has_table_privilege). Tidak ada baris data warga atau pegawai yang dibaca.

### Matriks peran dari policy yang aktif

| Modul/tabel | Operator | Sekdes | Kepala Desa | Catatan |
|---|---|---|---|---|
| office_residents | SELECT/INSERT/UPDATE | SELECT/INSERT/UPDATE | SELECT | UI Sekdes menyatakan baca-saja untuk data induk; perlu selaraskan dengan DB |
| office_resident_identity | SELECT/INSERT/UPDATE | SELECT/INSERT/UPDATE | tidak tercantum | Ketidaksesuaian UI dan DB untuk Sekdes |
| office_households | SELECT/INSERT/UPDATE | SELECT/INSERT/UPDATE | SELECT | Sekdes dapat menulis di DB; pastikan sesuai kewenangan resmi |
| office_resident_mutations | INSERT/SELECT | SELECT | SELECT | Keputusan melalui RPC Kepala Desa; tidak ada UPDATE langsung pada policy yang terlihat |
| office_resident_mutation_files | SELECT/INSERT | SELECT/INSERT | SELECT/INSERT | metadata dokumen, uploader harus auth.uid() |
| office_resident_mutation_events | SELECT | SELECT | SELECT | catatan riwayat baca |
| office_letters | INSERT/SELECT; UPDATE tidak diizinkan | INSERT/SELECT; UPDATE hanya Pengajuan→Verifikasi | INSERT/SELECT; UPDATE pada status Verifikasi/Persetujuan dengan guard | Trigger status juga aktif |
| office_tasks | INSERT sesuai target yang diizinkan; SELECT tugas terkait; tidak ada UPDATE langsung pada grant aktif | sama dengan pembatasan role pembuat/penerima; SELECT tugas terkait | dapat membagikan tugas kepada Sekdes dan pelaksana; SELECT tugas terkait | trigger guard UPDATE aktif; perlu tes status/progres |
| office_activities | SELECT; policy write tidak mengizinkan Operator | SELECT/ALL write | SELECT/ALL write | Trigger alur kegiatan aktif; Sekdes dan Kades perlu diuji pada tiap transisi |
| office_activity_evidence | SELECT/INSERT tidak tersedia bagi semua role; policy SELECT/INSERT memakai helper | sama | sama | hak tabel-level perlu diperhatikan di bawah |

### Temuan privilege tingkat tabel

Pemeriksaan `has_table_privilege` mengonfirmasi bahwa role database `authenticated` memiliki privilege TRUNCATE pada:
- `office_activities`
- `office_activity_evidence`
- `office_correspondence`
- `office_households`
- `office_letters`
- `office_resident_identity`
- `office_resident_mutation_files`

Pada beberapa tabel, role `authenticated` juga memiliki DELETE di tingkat tabel (misalnya activities, correspondence, households, letters), sementara policy RLS yang terdaftar tidak menunjukkan policy DELETE. RLS tidak membatasi TRUNCATE; karena itu privilege ini perlu ditinjau dan sebaiknya tidak diberikan ke role aplikasi bila tidak diperlukan.

**Batas interpretasi penting:** pemeriksaan ini membuktikan privilege PostgreSQL terpasang pada role `authenticated`, tetapi belum membuktikan bahwa pengguna browser biasa dapat menjalankan TRUNCATE melalui Data API. Endpoint REST standar PostgREST tidak menyediakan operasi TRUNCATE langsung. Risiko eksploitasi nyata harus diuji terhadap jalur koneksi yang benar-benar tersedia, termasuk RPC dan konfigurasi API. Tidak ada percobaan TRUNCATE/DELETE dilakukan.

### Matriks uji allow/deny yang harus dijalankan pada lingkungan uji

| Akun uji | Aksi yang diharapkan boleh | Aksi yang wajib ditolak |
|---|---|---|
| Operator Desa A | kelola data penduduk/KK Desa A; ajukan mutasi; unggah dokumen | mengesahkan mutasi; memutus surat; akses data Desa B |
| Sekdes Desa A | baca/periksa penduduk dan KK; verifikasi surat; periksa mutasi; tugas sesuai kewenangan | perubahan langsung data induk/identitas jika aturan resmi menetapkan baca-saja; putus mutasi; akses Desa B |
| Kepala Desa A | baca data desa; putus mutasi; keputusan surat; pengawasan kegiatan dan tugas | mengakses data Desa B; mengubah identitas tanpa alur resmi |
| Bendahara Desa A | akses modul keuangan dan data tugas yang ditugaskan | membaca NIK/KK penuh atau mengubah surat/mutasi tanpa kewenangan |
| BPD Desa A | akses informasi pengawasan yang memang dibuka | menulis data penduduk, surat, mutasi, atau data keuangan internal |
| Kepala Dusun/RT-RW Desa A | data yang dibatasi pada wilayah/dusun sesuai konfigurasi | data dusun lain dan desa lain; perubahan master penduduk tanpa izin |
| Camat | rekap agregat/pengawasan sesuai kebijakan | detail slip gaji dan perubahan data induk desa |
| Akun nonaktif/tanpa role | tidak ada akses aplikasi internal | semua SELECT/INSERT/UPDATE/DELETE/RPC/storage |
| Operator/Sekdes Desa B | hanya data Desa B sesuai role | semua data dan dokumen Desa A |

Catatan: ekspektasi untuk Bendahara, BPD, Kepala Dusun, RT/RW, dan Camat adalah target kebijakan yang harus dicocokkan dengan semua tabel/panel lain; matriks ini bukan bukti hasil tes.

### Prioritas tindak lanjut

1. **P0 — privilege TRUNCATE/DELETE:** audit default privileges dan sumber grant pada seluruh tabel aplikasi. Siapkan migration pencabutan privilege berlebih untuk `anon`/`authenticated`, tetapi jangan jalankan sebelum analisis dependency dan persetujuan Admin.
2. **P0 — konsistensi kewenangan Sekdes:** putuskan secara tertulis apakah Sekdes benar-benar read-only pada master penduduk, identitas, dan KK. Jika ya, siapkan koreksi policy/grant dan jalur RPC resmi.
3. **P1 — role/scope:** pastikan role desa harus `scope_type='desa'`, role kecamatan harus `scope_type='kecamatan'`, dan cakupan wilayah diverifikasi eksplisit.
4. **P1 — surat dan tugas:** uji semua transisi status dan pembatasan field, termasuk perubahan assigned_staff_id/village_id.
5. **P1 — keuangan dan data sensitif:** audit tabel slip gaji, transaksi, dan akses Camat/Bendahara/Operator/Pegawai secara terpisah.
6. **P2 — tes runtime:** jalankan allow/deny dengan akun dummy di proyek staging; tidak memakai akun atau data warga asli.

### Status

- [x] Membaca policy aktif untuk modul penduduk, KK, mutasi, surat, tugas, kegiatan, bukti kegiatan, dan surat-menyurat.
- [x] Memeriksa privilege tabel pada role authenticated.
- [x] Menyusun matriks peran dan skenario allow/deny.
- [ ] Mengidentifikasi sumber default grant dan semua jalur koneksi yang dapat memakai privilege TRUNCATE.
- [ ] Menyusun migration koreksi sebagai draft saja setelah persetujuan Admin.
- [ ] Menjalankan tes runtime pada lingkungan uji.

**Tidak ada grant, policy, fungsi, constraint, tabel, akun, atau data yang diubah. PR #128 tetap draft dan belum digabung.**


## Audit privasi absensi, foto GPS, dan slip gaji — database aktif

Tanggal: 30 Desember 2026. Pemeriksaan katalog/policy/kolom saja; tidak membaca isi absensi, foto, koordinat, slip gaji, atau baris pegawai.

### Slip gaji

Policy aktif pada `office_payroll_slips`:
- SELECT: pegawai hanya dapat membaca slip miliknya sendiri (`employee_user_id = auth.uid()`).
- SELECT: Bendahara Desa aktif dapat membaca slip pada desa yang sama.
- INSERT: Bendahara Desa aktif hanya dapat membuat slip untuk desa yang sama dan `created_by = auth.uid()`.
- Tidak ditemukan policy SELECT untuk Camat/Sekretaris Kecamatan, Operator, Kepala Desa, atau BPD pada tabel ini.

Ini konsisten dengan prinsip bahwa Camat tidak membaca rincian slip gaji. Namun masih perlu memeriksa seluruh RPC/view dan storage dokumen penggajian agar tidak ada jalur akses lain. Belum ada uji akun runtime.

### Catatan absensi dan foto GPS

- Tabel `office_attendance_records` berisi kolom tanggal kerja, waktu masuk/keluar, koordinat latitude/longitude, akurasi GPS, dan path foto masuk/keluar.
- Policy SELECT aktif mengizinkan pegawai membaca catatan miliknya sendiri.
- Policy yang sama juga mengizinkan role `camat` dan `sekretaris_kecamatan` membaca seluruh baris absensi tanpa filter desa.
- Kepala Desa aktif dengan `scope_type='desa'` hanya dapat membaca catatan pegawai yang desa-nya sama.
- Policy Storage `office_attendance_photos_read` mengizinkan Camat/Sekretaris Kecamatan membaca foto absensi yang terhubung ke catatan absensi, juga tanpa filter desa. Kepala Desa, Sekdes, Bendahara, dan Operator dapat membaca foto pegawai pada desa yang sama.
- Dengan demikian, akses Camat/Sekretaris Kecamatan saat ini bukan sekadar rekap agregat: policy tabel dan foto membuka data rinci termasuk koordinat dan foto pegawai. Ini tidak sesuai prinsip minimal akses bila kewenangan Camat hanya rekap/pengawasan agregat.

### Rekomendasi untuk persetujuan Admin

1. Untuk Camat/Sekretaris Kecamatan, ganti akses langsung ke tabel detail absensi dan foto dengan view/RPC rekap agregat yang hanya mengembalikan jumlah hadir/izin/sakit/cuti/terlambat per desa/periode, tanpa identitas, koordinat, path foto, atau catatan pribadi.
2. Pertahankan akses pegawai pada catatan sendiri.
3. Tetapkan apakah Kepala Desa perlu melihat koordinat/foto atau cukup status dan bukti absensi; batasi akses Sekdes/Bendahara/Operator sesuai tupoksi yang disahkan.
4. Audit signed URL, bucket visibility, dan seluruh fungsi/view yang dapat mengembalikan path foto.
5. Uji akun Camat dan Sekretaris Kecamatan untuk memastikan tidak dapat membaca detail pegawai atau mengunduh foto/koordinat setelah koreksi.

### Catatan absensi pengajuan

Policy `office_attendance_requests` yang diperiksa membatasi INSERT mandiri ke role kecamatan aktif; SELECT memberi akses pegawai sendiri dan Camat/Sekretaris Kecamatan; UPDATE review dibatasi ke Camat/Sekretaris Kecamatan untuk permintaan yang menunggu. Belum dibuktikan apakah absensi desa menggunakan tabel atau RPC lain, sehingga jangan menyimpulkan seluruh alur izin/sakit/cuti desa hanya dari policy ini.

### Status penggajian dan absensi

- [x] Baca policy aktif slip gaji.
- [x] Baca policy aktif catatan absensi dan foto.
- [x] Baca nama kolom sensitif (koordinat, akurasi, path foto, nilai gaji) tanpa membaca isi baris.
- [x] Catat ketidaksesuaian akses rinci Camat/Sekretaris Kecamatan dengan target rekap agregat.
- [ ] Telusuri semua RPC/view/storage bucket untuk absensi dan payroll.
- [ ] Siapkan desain view/RPC agregat dan policy foto minimum setelah Admin menyetujui.
- [ ] Tes akses akun pada staging.

**Tidak ada perubahan pada database, policy, bucket, foto, koordinat, slip gaji, atau akun.**


### Pemeriksaan lanjutan fungsi absensi/payroll dan bucket

- Bucket `office-attendance-photos` terdaftar sebagai **private** dengan batas ukuran 5 MB dan tipe JPEG/PNG/WebP. Bucket privat mencegah akses publik tanpa autentikasi, tetapi policy SELECT tetap memberi Camat/Sekretaris Kecamatan akses ke foto rinci yang terhubung ke semua catatan absensi.
- Fungsi `office_attendance_mark` memeriksa sesi, akun aktif, jabatan/scope yang diizinkan, GPS, akurasi, lokasi foto, pemilik foto, dan radius kantor (dengan pengecualian Operator Desa yang ditandai fleksibel). Fungsi menyimpan koordinat dan path foto pada catatan absensi. Belum diuji melalui akun.
- Fungsi `office_payroll_attendance_summary` hanya mengizinkan Bendahara aktif meminta rekap hari hadir/izin/sakit/cuti untuk pegawai aktif pada village_id yang sama. Fungsi tidak secara eksplisit memeriksa `scope_type='desa'`.
- Fungsi `office_payroll_approval_queue` dan `office_payroll_approve` membatasi keputusan kepada Kepala Desa/Lurah aktif pada desa yang sama; keduanya belum secara eksplisit memeriksa `scope_type='desa'`.
- Fungsi `office_payroll_issue` membatasi penerbitan slip kepada Bendahara aktif pada desa yang sama setelah status `approved`; belum secara eksplisit memeriksa `scope_type='desa'`.
- Tidak ditemukan jalur payroll yang memberi Camat akses ke nilai slip pada policy atau fungsi yang ditelusuri. Ini hasil pemeriksaan objek terpilih, bukan jaminan seluruh aplikasi; views, fungsi lain, storage, dan frontend masih perlu ditelusuri.

**Kesimpulan sementara:** pembatasan slip gaji pada tabel terlihat baik untuk pegawai dan Bendahara, serta keputusan Kepala Desa melalui fungsi terpisah. Risiko privasi yang terkonfirmasi lebih jelas berada pada detail absensi/foto GPS yang dapat dibaca Camat/Sekretaris Kecamatan. Perbaikan sebaiknya memberi Camat rekap agregat, bukan data detail.

