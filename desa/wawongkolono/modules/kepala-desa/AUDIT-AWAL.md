# Audit Awal Ruang Kepala Desa Wawongkolono

Tanggal audit: 2026-12-26
Basis pemeriksaan: branch `main`, folder `desa/wawongkolono/modules/kepala-desa/` dan integrasi `kantor.html`.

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
