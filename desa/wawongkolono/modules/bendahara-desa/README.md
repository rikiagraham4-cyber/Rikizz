# Modul Ruang Kerja Bendahara Desa Wawongkolono

## Tujuan

Menyediakan satu pintu kerja Bendahara Desa untuk pembukuan kas, pengajuan/pencatatan APBDes, pelaporan, arsip bukti, absensi pribadi, dan tugas perangkat. Modul ini memisahkan tampilan Bendahara dari daftar menu umum tanpa membuat autentikasi atau koneksi database baru.

## Navigasi

1. Akun masuk melalui portal pusat kantor.html.
2. Portal memverifikasi sesi dan profil petugas dari office_staff.
3. Untuk akun aktif dengan role bendahara_desa, scope desa, dan wilayah penugasan Wawongkolono, portal memanggil MenuiWawongkolonoBendahara.mount().
4. Tombol menu menggunakan data-village-tab; penangan navigasi portal membuka panel yang sudah ada dan menyediakan tombol kembali ke ruang Bendahara.

Menu yang disediakan: Buku Kas Umum, Buku Pembantu Bank, APBDes/Pengajuan/Pembayaran, Laporan Keuangan, Arsip Bukti, Absensi Bendahara, dan Tugas dari Pimpinan.

## Komponen UI

- Header ruang kerja dan identitas cakupan desa.
- Ringkasan alur pengeluaran: pengajuan → pemeriksaan Kepala Desa → pencatatan pembayaran → rekap/arsip.
- Empat kelompok menu berbentuk accordion.
- Kartu menu dengan tujuan, panel tujuan, dan status implementasi.
- Catatan batas kewenangan serta peringatan bahwa status kode bukan bukti kelulusan uji runtime.
- Layout responsif untuk HP dan laptop.

## Fitur, integrasi, dan status

| Fitur | Panel tujuan | Integrasi yang terlihat pada portal | Status |
|---|---|---|---|
| Buku Kas Umum | bukuKasUmum | office_finance_entries; pembacaan dibatasi dengan profile.village_id; portal menyediakan pencatatan penerimaan dan cetak BKU | Kode UI/query tersedia; uji akun Bendahara dan penyimpanan belum dilakukan pada pekerjaan ini |
| Buku Pembantu Bank | bukuPembantuBank | Membaca office_finance_entries untuk desa penugasan; tersedia filter tanggal dan cetak; tidak menulis transaksi | Kode baca/cetak tersedia; pencocokan dengan rekening koran dan uji akun belum dilakukan |
| APBDes, pengajuan, dan pembayaran | finance | office_village_budgets, office_finance_requests, dan RPC office_review_finance_request ditemukan pada kode portal | Alur kode tersedia; status tabel/RPC, RLS, dan uji ujung-ke-ujung belum diverifikasi pada pekerjaan ini |
| Laporan Keuangan | reports | Menggunakan panel laporan portal bersama | Panel tersedia; kolom dan agregasi yang boleh dilihat Bendahara perlu uji role |
| Arsip Bukti dan Dokumen | archive | Menggunakan alat arsip/dokumen portal bersama | Panel tersedia; izin bucket, signed URL, dan pembatasan dokumen perlu uji |
| Absensi Khusus Bendahara | officeAttendance | Menggunakan layanan absensi pegawai portal bersama | Panel tersedia; kamera, GPS, titik kantor, dan riwayat pribadi belum diuji pada perangkat |
| Tugas dari Pimpinan | tasks | Menggunakan panel tugas portal bersama | Panel tersedia; penerima, pembaruan, dan pemeriksaan role perlu uji |

## Kontrak data dan hak akses

- Sumber identitas akun adalah sesi autentikasi dan profil aktif dari office_staff; bukan query string, localStorage, atau hidden input.
- Modul hanya dirender jika role = bendahara_desa, scope_type = desa, is_active = true, village_id tersedia, dan slug desa yang diverifikasi portal adalah wawongkolono.
- Untuk petugas desa, currentVillage pada portal berasal dari profile.village_id. Operasi keuangan harus tetap memeriksa kecocokan ini dan mengandalkan RLS/RPC server-side.
- Bendahara mengelola pembukuan/pengajuan sesuai kewenangan. Persetujuan pengeluaran tetap berada pada Kepala Desa melalui alur yang disediakan portal.
- BPD, Kepala Dusun, Operator, masyarakat, dan akun desa lain tidak mendapat akses melalui menu ini.
- Modul tidak menampilkan NIK/KK dan tidak mengubah data kependudukan.
- RLS dan validasi server tetap menjadi batas keamanan utama; tombol tersembunyi atau pemeriksaan JavaScript bukan pengganti otorisasi backend.

## Batas perubahan

- Modul ini hanya membangun UI dan navigasi role-specific.
- Operasi database tetap berada di panel portal pusat yang sudah ada; modul baru tidak membuat Supabase client, tabel, RPC, migration, atau bucket.
- Tidak ada perubahan data produksi, skema, autentikasi, RLS, akun Admin, secret, atau deployment.
- Tidak ada transaksi atau dokumen yang dihapus.

## Pengujian dan pekerjaan tersisa

- node --check pada bendahara-desa.js: lulus.
- Uji logika modul dengan mock DOM: lulus untuk 7 target menu, pembatasan role/scope/akun aktif, penolakan role lain, serta pemindahan dan pemulihan tombol Keluar.
- Pemeriksaan struktur CSS: 39 kurung kurawal buka dan 39 tutup.
- Pemeriksaan perubahan Git dan cakupan file: dilakukan sebelum PR.
- Uji browser dengan akun Bendahara Wawongkolono: belum dilakukan.
- Uji JWT/RLS untuk role Bendahara dan percobaan akses lintas desa: belum dilakukan.
- Uji simpan BKU, APBDes, cetak, arsip, absensi kamera/GPS, dan tugas: belum dilakukan.
- Sebelum merge, pastikan setiap panel hanya membaca/menulis data dengan village_id dari profil sesi dan kebijakan server-side.

**Status:** kerangka ruang kerja Bendahara terintegrasi pada UI portal; fitur backend yang dituju belum dinyatakan lulus uji runtime.
