# Audit Awal Ruang Kepala Desa Wawongkolono

Tanggal audit: 2026-12-26
Basis pemeriksaan: branch `feature/kades-wawongkolono-workspace`, folder `desa/wawongkolono/modules/kepala-desa/` dan integrasi `kantor.html`.

## Temuan terkonfirmasi
1. Modul Kepala Desa sudah memiliki tujuh menu prioritas yang diminta pada kelompok pelayanan dan administrasi.
2. `kantor.html` memuat modul generik dengan ID `residents`, `households`, `mutations`, `letters`, `correspondence`, `serviceMonitor`, dan `fieldReports`.
3. Handler menu Kepala Desa saat ini mengarahkan sebagian besar menu ke modul generik tersebut melalui `onNavigate(tab)`.
4. Form input penduduk, KK, dan pengajuan surat pada `kantor.html` dibatasi untuk `operator_desa`; hal ini belum cukup untuk membuktikan bahwa kolom tabel yang ditampilkan kepada Kepala Desa sudah aman.
5. Modul penduduk generik memiliki pencarian berdasarkan nama, NIK, dan nomor KK. Modul KK menyimpan dan menampilkan data KK serta dokumen pendukung. Karena deskripsi menu pimpinan melarang nomor KK dan identitas terbatas, kedua modul ini tidak boleh langsung dipakai sebagai tampilan ringkasan Kepala Desa tanpa penyaringan yang tervalidasi.
6. Halaman portal memuat pustaka SheetJS untuk XLSX dan modul document-tools; ketersediaan pustaka tidak membuktikan setiap menu telah mengimplementasikan ekspor yang sesuai.
7. Modul Kepala Desa memiliki fungsi terpisah untuk pusat arahan/penugasan, agenda, dan pemantauan kehadiran. Fitur-fitur ini bukan pengganti tujuh menu prioritas.

## Risiko yang harus ditutup sebelum dinyatakan lulus
- Paparan NIK/nomor KK pada tampilan pimpinan.
- Penggunaan modul bersama yang mungkin menyediakan tombol edit atau aksi yang bukan kewenangan Kepala Desa.
- Antrean persetujuan surat harus memastikan hanya surat terverifikasi Sekretaris Desa yang tampil.
- Disposisi harus menyimpan penerima, instruksi, tenggat, dan status tindak lanjut.
- Mutasi harus menampilkan status verifikasi tanpa mengambil alih input teknis Operator.
- Ekspor harus menggunakan hasil yang sudah difilter oleh hak akses, bukan menyalin tabel mentah.

## Rencana implementasi
1. Buat tampilan ringkasan khusus Kepala Desa untuk penduduk dan keluarga; jangan membuka tabel identitas mentah.
2. Audit dan buat adapter baca/pantau untuk mutasi, pelayanan, dan laporan dusun.
3. Buat ruang keputusan khusus untuk persetujuan surat dan disposisi; gunakan prosedur database yang sudah ada setelah skema dan RLS diverifikasi.
4. Tambahkan standar PDF, Word, XLSX, dan cetak pada masing-masing laporan yang relevan.
5. Uji role, scope desa, RLS, data pribadi, seluruh tombol, dan tampilan HP/laptop.
6. Jalankan regresi dan pastikan perubahan tetap di folder Kepala Desa; perubahan portal pusat hanya jika benar-benar diperlukan dan disetujui.

## Batas klaim
Audit ini adalah pemeriksaan kode statis. Belum ada uji login langsung, uji RLS dengan akun Kepala Desa, pengujian database produksi, atau uji browser perangkat. Belum ada status lulus.

## Implementasi tahap 1 — Ringkasan Penduduk dan Keluarga
- Ditambahkan renderer khusus Kepala Desa untuk menu Ringkasan Data Penduduk dan Ringkasan Keluarga.
- Query menggunakan hitungan agregat Supabase `select('id', {count:'exact', head:true})`; tidak mengambil baris identitas penduduk atau keluarga.
- Filter desa menggunakan `profile.village_id` dari profil akun dan hanya dijalankan jika `scope_type=desa` serta `role=kepala_desa`.
- Ringkasan penduduk menghitung jumlah tercatat non-arsip, aktif, pindah, meninggal, laki-laki, dan perempuan. Ringkasan keluarga menghitung jumlah KK tanpa mengambil nomor KK.
- Ditambahkan ekspor ringkasan agregat ke PDF melalui cetak browser, Word (.doc), dan Excel (.xlsx), serta tampilan kartu responsif.
- Navigasi kedua menu diarahkan ke renderer khusus, bukan lagi modul tabel administrasi umum.

## Pemeriksaan tahap 1
- Pemeriksaan sintaks JavaScript dengan parser V8: **lulus**.
- Pemeriksaan statis bahwa query memakai `head:true` dan tidak memilih kolom identitas: **lulus**.
- Uji akun Kepala Desa langsung, verifikasi RLS produksi, validasi hasil hitungan terhadap data sumber, uji unduhan di browser HP/laptop, dan uji cetak: **belum dilakukan**.
- Karena itu, fitur tahap 1 belum boleh dinyatakan lulus operasional.

## Implementasi tahap 2 — Lima ruang pengawasan
- Ditambahkan renderer khusus untuk Pengawasan Mutasi Penduduk, Persetujuan Pelayanan Surat, Surat Masuk/Keluar & Disposisi, Pengawasan Pelayanan Masyarakat, serta Laporan Dusun & Lingkungan.
- Seluruh query memakai `profile.village_id` dan hanya dijalankan untuk profil `scope_type=desa`, `role=kepala_desa`.
- Mutasi hanya meminta jenis, tanggal, dusun asal/tujuan, dan status; tidak meminta nama penduduk, NIK, nomor KK, atau alamat rinci.
- Persetujuan surat hanya menampilkan jenis surat dan status, tanpa nama pemohon atau isi identitas.
- Surat dinas hanya menampilkan metadata surat dan disposisi; lampiran tidak dibuka otomatis.
- Pengawasan pelayanan membaca laporan agregat `office_village_service_reports`; catatan kendala dan rencana tindak lanjut ditampilkan sesuai kolom yang ada pada laporan.
- Laporan dusun hanya menampilkan dusun, bidang, judul, prioritas, status, dan catatan tindak lanjut; tidak meminta uraian rinci atau lokasi detail.
- Tiap ruang menyediakan filter bulan dan ekspor tampilan ke cetak/PDF, Word, serta XLSX.
- Tahap ini bersifat baca/pantau. Aksi keputusan persetujuan/pengembalian surat dan penetapan disposisi belum diaktifkan pada renderer ini karena skema kolom catatan pengembalian, penerima disposisi, dan audit trail yang aman belum diverifikasi. Jangan menganggap tombol tindakan tersebut sudah tersedia.

## Pemeriksaan tahap 2
- Pemeriksaan sintaks JavaScript dengan parser V8: **lulus**.
- Pemeriksaan statis bahwa kelima menu diarahkan ke renderer khusus dan query dibatasi oleh `profile.village_id`: **lulus**.
- Pemeriksaan statis bahwa query mutasi tidak memilih nama/NIK/nomor KK/alamat rinci: **lulus**.
- Uji langsung dengan akun Kepala Desa, RLS Supabase, kecocokan skema semua tabel di proyek aktif, serta pengujian ekspor/cetak di HP/laptop: **belum dilakukan**.
- Dengan demikian, tahap 2 belum dinyatakan lulus operasional.

## Audit tahap 3 — Validasi skema dan tindakan terbatas
- Proyek Supabase yang dipakai `kantor.html` dikonfirmasi dari `SUPABASE_URL`: `vunoxzeeigqlokdjmglb` (nama proyek di dashboard: Poling menui, status aktif).
- Struktur kolom diverifikasi langsung untuk `office_residents`, `office_households`, `office_resident_mutations`, `office_letters`, `office_correspondence`, `office_village_service_reports`, dan `office_village_field_reports`. Semua tabel tersebut memiliki RLS aktif.
- Kebijakan RLS `office_letters_update_head` mengizinkan Kepala Desa mengubah status dari `Verifikasi` ke `Persetujuan`, serta `Persetujuan` ke `Selesai`. Renderer kini menyediakan tombol Setujui dan Terbitkan dengan pemeriksaan status saat ini, filter `village_id`, serta pencatatan `reviewed_by` dan `updated_at`.
- Skema `office_letters` tidak memiliki kolom catatan pengembalian dan kebijakan update Kepala Desa tidak mengizinkan status `Ditolak`. Karena itu tombol kembalikan/tolak tidak dibuat agar tidak melewati aturan database.
- Kebijakan RLS `office_village_field_reports_review_update` mengizinkan Kepala Desa meninjau laporan dusun. Renderer kini menyediakan tindakan `Ditindaklanjuti`, `Selesai`, dan `Ditolak` dengan catatan wajib pada `review_note`, serta `reviewed_by` dan `reviewed_at`.
- Mutasi penduduk hanya memiliki kebijakan SELECT bagi Kepala Desa pada tabel utama; tidak ditemukan kebijakan UPDATE untuk Kepala Desa. Ruang mutasi tetap baca/pantau dan tidak diberi tombol keputusan.
- `office_village_service_reports` memiliki kebijakan SELECT bagi Kepala Desa, tetapi tidak menyediakan hak UPDATE khusus Kepala Desa. Ruang pelayanan tetap baca/pantau.
- `office_correspondence` memiliki kebijakan UPDATE yang mencakup Kepala Desa dan kolom disposisi tersedia. Namun alur penugasan penerima, pilihan penerima sah, serta audit perubahan belum diuji menyeluruh; tombol simpan disposisi belum dibuat.

## Pemeriksaan tahap 3
- Pemeriksaan skema dan kebijakan RLS via metadata Supabase: **selesai untuk tabel dan kebijakan yang disebutkan di atas**.
- Pemeriksaan sintaks JavaScript V8 setelah penambahan tombol persetujuan surat dan tinjauan laporan dusun: **lulus**.
- Uji update dengan sesi akun Kepala Desa, validasi hasil update RLS, pengujian browser HP/laptop, ekspor, serta regresi portal: **belum dilakukan**.
- PR tetap draft dan belum digabung. Belum ada status lulus operasional.
## Koreksi audit dan pemeriksaan tahap 4
- Catatan tahap 2 yang menyebut seluruh aksi masih baca/pantau merupakan catatan sebelum tindakan tahap 3 ditambahkan. Status terbaru dijelaskan pada bagian ini dan README.
- Query antrean surat sekarang dibatasi ke status `Verifikasi` dan `Persetujuan`; surat `Pengajuan`, `Selesai`, dan `Ditolak` tidak ditampilkan dalam antrean tindakan Kepala Desa.
- Struktur database memastikan `office_letters` memiliki kolom `reviewed_by`, `issued_at`, `printed_at`, dan status check `Pengajuan`, `Verifikasi`, `Persetujuan`, `Selesai`, `Ditolak`. Renderer mengikuti transisi status yang juga digunakan oleh handler persetujuan portal utama.
- `office_village_field_reports` memiliki status check `Baru`, `Ditindaklanjuti`, `Selesai`, `Ditolak` serta kolom catatan dan metadata review. Aksi review menggunakan status yang diizinkan constraint.
- Dokumentasi README dan ALUR-KERJA diperbarui agar tidak lagi menyatakan pengembalian surat tersedia, dan menjelaskan bahwa disposisi belum memiliki aksi simpan.
- Pemeriksaan sintaks JavaScript V8 setelah pembatasan antrean surat: **lulus**.
- Pemeriksaan statis folder perubahan: tetap hanya lima file dalam `desa/wawongkolono/modules/kepala-desa/`.
- Uji browser, login akun Kepala Desa, update RLS melalui sesi pengguna, unduh/cetak, dan regresi: **belum dilakukan**.
## Catatan keamanan penting — validasi transisi di server
- Policy RLS `office_letters_update_head` membatasi status lama ke `Verifikasi`/`Persetujuan` dan status baru ke `Persetujuan`/`Selesai`, tetapi policy tersebut belum memastikan pasangan transisi satu-per-satu (misalnya mencegah lompatan langsung dari `Verifikasi` ke `Selesai`). Renderer memeriksa pasangan transisi di sisi antarmuka dan memakai filter status lama, namun validasi sisi klien bukan pengganti validasi server.
- Policy update laporan dusun membatasi peran dan akses desa, sedangkan pilihan status/catatan saat ini divalidasi di antarmuka. Batas transisi harus ditegakkan di server sebelum fitur dinyatakan aman operasional.
- Sebelum merge dan pemakaian nyata, perlu migrasi database terpisah yang menegakkan transisi status dan catatan wajib di sisi server (trigger/RPC dengan izin terbatas). Migrasi ini belum dibuat atau diterapkan.
 
## Audit tahap 5 — Pengamanan server diterapkan dan diuji
- Migrasi database `20261225165735_kades_approval_server_validation` berhasil diterapkan pada proyek Supabase aktif.
- Trigger `office_letters_enforce_status_transition` menegakkan transisi berurutan dan peran yang benar: Sekretaris Desa `Pengajuan → Verifikasi`; Kepala Desa `Verifikasi → Persetujuan → Selesai`.
- Trigger `office_village_field_reports_enforce_review` memeriksa kewenangan desa, status yang masih terbuka, catatan 3–2.000 karakter, serta mengisi `reviewed_by`, `reviewed_at`, dan `updated_at` dari sisi server.
- Trigger `office_audit_field_reports` memakai pencatat audit pusat untuk perubahan laporan dusun.
- Ruang Kepala Desa kini menyimpan review laporan melalui RPC `review_village_field_report`, bukan update tabel langsung.
- Uji SQL dalam transaksi sementara berhasil: transisi surat yang sah diterima; lompatan status dan peran salah ditolak; catatan kosong ditolak; laporan selesai tidak dapat dibuka kembali.
- Transaksi pengujian di-rollback. Pemeriksaan sesudahnya memastikan tidak ada baris surat uji, laporan uji, atau audit uji yang tertinggal.
- Pemeriksaan sintaks JavaScript setelah integrasi RPC: **lulus**.
- Batas pengujian: simulasi SQL memakai identitas pengguna aktif dan klaim JWT pada sesi uji, bukan login melalui browser. RLS melalui sesi browser, UI HP/laptop, cetak/ekspor, dan regresi portal tetap belum diuji.
- PR tetap draft dan belum digabung ke `main`.
