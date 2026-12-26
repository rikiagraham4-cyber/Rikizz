# Ruang Kerja BPD — Desa Wawongkolono

## Tujuan dan batas kewenangan

Ruang BPD mendukung fungsi pengawasan penyelenggaraan pemerintahan desa, pemantauan kegiatan dan pembangunan, pembacaan laporan yang dibagikan kepada BPD, serta penyaluran aspirasi masyarakat. BPD bukan operator data kependudukan, bukan Bendahara, dan bukan administrator akun.

## Navigasi dan komponen UI

Entry point tetap `kantor.html`. Setelah sesi dan profil diperiksa portal pusat, ruang ini menampilkan dua kelompok kartu responsif:

1. **Pengawasan Pemerintahan Desa:** Pemantauan Program Desa, Dokumentasi dan Bukti Kegiatan, Ringkasan Anggaran Program.
2. **Aspirasi dan Pengawasan Warga:** Laporan Lingkungan dan Dusun, Laporan Pemerintahan Desa, Penyerapan Aspirasi Masyarakat, Agenda Musyawarah BPD.

Komponen: header ruang kerja, kelompok navigasi, kartu tombol, status menu belum tersedia, catatan batas kewenangan, dan tombol Keluar yang ditempatkan pada header oleh portal pusat. Tombol menu yang tersedia meneruskan navigasi ke panel pusat yang sudah ada; modul tidak membuat panel atau data palsu.

## Status implementasi per fitur

| Fitur | Panel tujuan | Status pada branch ini |
|---|---|---|
| Pemantauan program desa | `programMonitor` | UI modul siap; panel pusat ditemukan; uji data dan RLS belum dilakukan |
| Dokumentasi/bukti kegiatan | `programEvidence` | UI modul siap; panel pusat ditemukan; uji file dan RLS belum dilakukan |
| Ringkasan anggaran program | `programFinance` | UI modul siap; panel pusat ditemukan; harus tetap baca/pantau, bukan input transaksi; pembatasan backend belum diuji |
| Laporan lingkungan/dusun | `fieldReports` | UI modul siap; panel pusat ditemukan; kewenangan baca dan tindak lanjut belum diuji dengan akun BPD |
| Laporan pemerintahan desa | `reports` | UI modul siap; panel pusat ditemukan; cakupan isi laporan belum diuji |
| Penyerapan aspirasi masyarakat | Belum ada | Rencana; kartu dinonaktifkan, belum ada panel atau kontrak data |
| Agenda musyawarah BPD | Belum ada | Rencana; kartu dinonaktifkan, belum ada panel atau kontrak data |

Keberadaan panel pusat bukan bukti bahwa operasi, query, unggah, atau izin backend sudah benar. Fitur BPD belum dinyatakan lulus operasional.

## Rancangan integrasi data

- Modul hanya memanggil callback navigasi portal pusat untuk lima panel yang telah teridentifikasi.
- Modul tidak membuat klien Supabase, query, tabel, RPC, Storage bucket, atau migration.
- Semua pembacaan data harus mengikuti profil desa yang terverifikasi dan dibatasi dengan `village_id` pada sisi server/RLS.
- Anggaran yang ditampilkan untuk BPD harus berupa ringkasan pengawasan sesuai kewenangan; pencatatan transaksi tetap milik Bendahara dan alur persetujuan yang ditentukan.
- Aspirasi dan musyawarah belum memiliki kontrak data. Jangan menambahkan penyimpanan sebelum alur persetujuan, retensi, dan akses ditetapkan.

## Hak akses dan perlindungan data

Syarat mount antarmuka:
- sesi telah diverifikasi portal pusat (`sessionValidated === true`);
- `profile.role === 'bpd'`;
- `profile.scope_type === 'desa'`;
- `profile.village_id` tersedia dan sama dengan `villageId` yang diberikan portal;
- slug wilayah adalah `wawongkolono`.

Pemeriksaan JavaScript hanya pengaman tampilan. RLS dan validasi server tetap otoritas utama. BPD tidak diberi menu untuk mengubah data induk penduduk, melihat NIK/nomor KK, mencatat transaksi, mengelola akun, mengakses absensi internal, atau membaca desa lain. Hak akses aktual pada lima panel pusat tetap harus diuji dengan JWT akun BPD.

## File modul

- `bpd.js`: renderer UI, pemeriksaan konteks sesi/role/tenant, allowlist navigasi, dan cleanup event listener.
- `bpd.css`: gaya terisolasi dengan prefix `md-bpd__`.
- `README.md`: spesifikasi, status, integrasi, dan batas akses.

## Hasil pemeriksaan pada branch ini

- Pemeriksaan sintaks JavaScript: lulus.
- Uji remount pada elemen yang sama: lulus; listener sebelumnya dibersihkan sebelum mount baru.
- Uji mock DOM: menolak role salah, menolak `village_id` berbeda, mount sesi BPD yang sah, menampilkan lima menu tersedia dan dua menu rencana yang nonaktif, memanggil callback hanya untuk tab allowlist, dan membersihkan listener/UI saat `destroy()`.
- Belum dilakukan: browser HP/laptop, login akun BPD nyata, JWT/RLS, query Supabase, ekspor/unduh, dan uji regresi role lain.

## Pekerjaan tersisa

1. Uji login akun BPD Wawongkolono dan seluruh lima panel.
2. Uji JWT/RLS untuk memastikan BPD hanya membaca data `village_id` sendiri dan tidak dapat menulis transaksi atau data identitas.
3. Audit isi panel `programFinance`, `fieldReports`, dan `reports` sebelum akses BPD diaktifkan.
4. Rancang alur aspirasi dan musyawarah BPD secara terpisah setelah persetujuan kebutuhan dan kontrak data.
5. Jalankan uji regresi Sekdes, Kepala Desa, Operator, Bendahara, Camat, dan Admin.

**Status:** modul UI terintegrasi pada entry point portal untuk Wawongkolono, tetapi belum lulus uji operasional. Draft PR wajib ditinjau; tidak ada perubahan produksi, database, autentikasi, RLS, akun Admin, secrets, atau deployment.
