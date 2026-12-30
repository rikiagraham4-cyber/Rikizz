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
