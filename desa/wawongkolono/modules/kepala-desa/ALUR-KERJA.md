# Alur Kerja Ruang Kepala Desa Wawongkolono

## Tujuan dan batas peran
Ruang Kepala Desa adalah ruang pimpinan untuk meninjau, memberi arahan, menyetujui sesuai kewenangan, dan mengawasi tindak lanjut. Input teknis tetap dilakukan jabatan pelaksana masing-masing.

## Tujuh menu prioritas
1. **Ringkasan Data Penduduk** — statistik agregat; tidak menampilkan NIK, nomor KK, nama, atau alamat rinci.
2. **Ringkasan Keluarga** — rekap keluarga tanpa nomor KK atau rincian identitas.
3. **Pengawasan Mutasi Penduduk** — meninjau jenis mutasi, tanggal, dusun asal/tujuan, dan status; bukan menggantikan input/verifikasi Operator.
4. **Persetujuan Pelayanan Surat** — antrean hanya menampilkan surat pada tahap `Verifikasi` dan `Persetujuan`. Kepala Desa menyetujui lalu meneruskan ke tahap selesai sesuai policy yang aktif. Pengembalian dengan catatan belum tersedia karena skema dan policy belum mendukungnya.
5. **Surat Masuk, Keluar & Disposisi** — membaca metadata surat dan memantau disposisi. Penyimpanan disposisi dari ruang Kepala Desa belum diaktifkan.
6. **Pengawasan Pelayanan Masyarakat** — memantau laporan agregat pelayanan, jumlah permohonan, waktu penyelesaian, kendala, dan rencana tindak lanjut.
7. **Laporan Dusun & Lingkungan** — meninjau laporan Kepala Dusun serta memberi status tindak lanjut dengan catatan.

## Alur lintas jabatan
```mermaid
flowchart TD
  A["Warga / Kepala Dusun / Surat Dinas"] --> B["Petugas atau Operator mencatat"]
  B --> C["Sekretaris Desa memeriksa administrasi"]
  C --> D{"Perlu keputusan Kepala Desa?"}
  D -->|Tidak| E["Petugas melanjutkan proses sesuai tupoksi"]
  D -->|Ya| F["Kepala Desa meninjau"]
  F --> G{"Hasil pemeriksaan"}
  G -->|Setujui| H["Status surat menjadi Persetujuan"]
  H --> I["Tahap penerbitan menjadi Selesai"]
  G -->|Pengembalian| J["Belum tersedia: menunggu dukungan kolom dan policy catatan keputusan"]
  E --> K["Tindak lanjut dan bukti"]
  I --> K
  K --> L["Pemantauan, arsip, dan laporan"]
```

## Tindakan yang tersedia
- Surat: `Verifikasi` → `Persetujuan` → `Selesai`. Update memakai filter ID, desa, dan status sebelumnya agar perubahan tidak menimpa status yang telah berubah.
- Laporan Dusun: `Baru` atau `Ditindaklanjuti` dapat diproses menjadi `Ditindaklanjuti`, `Selesai`, atau `Ditolak`. Catatan wajib disimpan bersama petugas dan waktu review.
- Mutasi penduduk dan laporan pelayanan: baca/pantau saja.
- Disposisi: baca/pantau saja sampai alur penerima, validasi, dan audit perubahan selesai diuji.

## Standar dokumen
- PDF melalui dialog cetak browser.
- Word (.doc) untuk dokumen naratif.
- Excel (.xlsx) untuk data tabular.
- Cetak langsung.
Ekspor memakai data yang sedang ditampilkan, kolom terbatas, dan mengikuti hak akses. Ketersediaan tombol ekspor belum membuktikan keberhasilan pada semua perangkat.

## Pengamanan wajib
- Scope desa berasal dari profil/sesi terverifikasi dan RLS, bukan parameter URL.
- Jangan menampilkan NIK/nomor KK pada ringkasan pimpinan.
- Jangan memberi Kepala Desa hak input teknis milik Operator, Sekretaris Desa, atau Bendahara.
- Jangan menampilkan seluruh surat; antrean persetujuan dibatasi pada tahap yang relevan.
- Jangan menghapus permanen data penduduk atau riwayat administrasi.

## Kriteria uji penerimaan
1. Akun selain Kepala Desa tidak dapat membuka ruang ini.
2. Ketujuh menu membuka ruang yang benar.
3. Semua query dibatasi ke desa dari profil terverifikasi.
4. Ringkasan tidak membocorkan identitas terbatas.
5. Antrean surat hanya menampilkan tahap yang dapat ditindaklanjuti.
6. Update surat dan laporan dusun ditolak oleh RLS jika akun tidak berwenang.
7. Disposisi baru diaktifkan setelah penerima dan audit tervalidasi.
8. Ekspor, cetak, HP, laptop, dan regresi portal diuji dengan data yang diizinkan.

## Status
Spesifikasi dan implementasi saat ini belum dinyatakan lulus operasional. Uji browser menggunakan akun Kepala Desa dan uji perangkat masih diperlukan.

 
## Pengamanan server yang sudah diterapkan
- Perubahan status surat divalidasi oleh trigger database, bukan hanya tombol antarmuka:
  - Sekretaris Desa aktif dan sesuai desa: `Pengajuan → Verifikasi`.
  - Kepala Desa aktif dan sesuai desa: `Verifikasi → Persetujuan → Selesai`.
  - Lompatan tahapan dan perubahan oleh peran yang salah ditolak.
- Review laporan dusun divalidasi oleh trigger database. Catatan harus 3–2.000 karakter, identitas pemeriksa diisi dari sesi login, dan laporan berstatus selesai/ditolak tidak dapat dibuka kembali.
- RPC `review_village_field_report` tetap menjadi pintu simpan review yang dipakai portal.
