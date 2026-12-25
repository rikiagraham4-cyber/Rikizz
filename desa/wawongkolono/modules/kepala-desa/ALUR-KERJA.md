# Alur Kerja Ruang Kepala Desa Wawongkolono

## Tujuan
Ruang Kepala Desa adalah ruang pimpinan untuk meninjau, mengarahkan, menyetujui sesuai kewenangan, dan mengawasi tindak lanjut. Pencatatan teknis tetap dilakukan jabatan pelaksana masing-masing.

## Tujuh menu prioritas
1. **Ringkasan Data Penduduk** — statistik dan laporan agregat; NIK, nomor KK, alamat rinci, dan identitas terbatas tidak ditampilkan.
2. **Ringkasan Keluarga** — rekap keluarga menurut wilayah/status yang diizinkan; nomor KK dan rincian identitas tidak ditampilkan.
3. **Pengawasan Mutasi Penduduk** — meninjau usulan masuk/keluar, status verifikasi petugas, alasan dan jejak tindak lanjut; bukan menggantikan input/verifikasi operator.
4. **Persetujuan Pelayanan Surat** — hanya surat yang sudah diverifikasi Sekretaris Desa masuk antrean Kepala Desa. Kepala Desa menyetujui atau mengembalikan dengan catatan. Status siap cetak mengikuti tahapan tanda tangan yang sah.
5. **Surat Masuk, Keluar & Disposisi** — membaca surat dinas, memberi arahan, menetapkan penerima dan tenggat, lalu memantau tindak lanjut.
6. **Pengawasan Pelayanan Masyarakat** — memantau volume permohonan, lama penyelesaian, keluhan, hambatan, dan status tindak lanjut.
7. **Laporan Dusun & Lingkungan** — meninjau laporan Kepala Dusun, kondisi warga, kebutuhan wilayah, dan tindak lanjut.

## Alur lintas jabatan
```mermaid
flowchart TD
  A["Warga / Kepala Dusun / Surat Dinas"] --> B["Petugas atau Operator mencatat"]
  B --> C["Sekretaris Desa memeriksa administrasi"]
  C --> D{"Perlu keputusan Kepala Desa?"}
  D -->|Tidak| E["Petugas melanjutkan proses sesuai tupoksi"]
  D -->|Ya| F["Kepala Desa meninjau"]
  F --> G{"Keputusan"}
  G -->|Setujui| H["Persetujuan sesuai kewenangan"]
  G -->|Kembalikan| I["Catatan perbaikan kepada penanggung jawab"]
  H --> J["Pelaksana menyelesaikan proses / tanda tangan bila diwajibkan"]
  I --> B
  E --> K["Tindak lanjut dan bukti"]
  J --> K
  K --> L["Pemantauan, arsip, dan laporan"]
```

## Standar dokumen
Setiap ruang yang menampilkan laporan harus menyediakan keluaran yang sesuai jenis data:
- PDF untuk laporan siap dibagikan/diarsipkan.
- Word untuk dokumen naratif yang perlu disunting.
- Excel XLSX untuk data tabular dan rekap.
- Cetak langsung melalui dialog print browser.

Ekspor harus memakai data yang sedang difilter, menampilkan periode dan waktu cetak, menyamarkan data terbatas, dan tidak melewati RLS/hak akses. Jika pustaka ekspor tidak tersedia, tampilkan pesan yang jelas; jangan membuat file kosong seolah berhasil.

## Pengamanan wajib
- Scope desa harus berasal dari profil/sesi terverifikasi, bukan parameter URL atau input.
- Jangan menampilkan NIK/nomor KK pada ringkasan pimpinan.
- Jangan mengizinkan Kepala Desa mengubah data teknis yang menjadi tugas Operator, Sekretaris Desa, atau Bendahara.
- Keputusan, disposisi, dan perubahan status harus tercatat oleh mekanisme audit yang tersedia.
- Jangan menghapus permanen data penduduk atau riwayat administrasi.

## Kriteria uji penerimaan
1. Akun selain Kepala Desa tidak dapat membuka ruang ini.
2. Ketujuh menu membuka ruang kerja yang benar, bukan halaman kosong atau modul milik jabatan lain.
3. Semua query dibatasi ke desa dari profil terverifikasi.
4. Ringkasan penduduk/keluarga tidak membocorkan NIK dan nomor KK.
5. Antrean surat hanya menampilkan surat yang sudah diverifikasi Sekretaris Desa.
6. Persetujuan dan pengembalian wajib menyimpan catatan/jejak keputusan.
7. Disposisi menyimpan penerima, instruksi, tenggat, dan status tindak lanjut.
8. Laporan dusun dan pelayanan menampilkan status serta riwayat yang sesuai hak akses.
9. PDF, Word, XLSX, dan cetak diuji dengan data nyata yang diizinkan.
10. Tampilan HP dan laptop diperiksa; modul jabatan lain tidak berubah.

## Status
Dokumen ini adalah spesifikasi kerja. Menu yang sudah tercantum pada antarmuka belum otomatis berarti seluruh proses, koneksi database, hak akses, dan ekspor sudah lulus pengujian.

## Implementasi yang sudah disesuaikan dengan database aktif
- Antrean Kepala Desa menampilkan jenis surat dan status tanpa nama pemohon. Aksi yang tersedia mengikuti RLS: `Verifikasi` → `Persetujuan` → `Selesai`.
- Pengembalian surat dengan catatan belum dapat dilakukan dari ruang Kepala Desa karena tabel `office_letters` belum memiliki kolom catatan keputusan dan policy update Kepala Desa hanya mengizinkan hasil `Persetujuan` atau `Selesai`. Ini menjadi pekerjaan skema/policy terpisah sebelum fitur pengembalian dibuat.
- Laporan Dusun dapat diberi status `Ditindaklanjuti`, `Selesai`, atau `Ditolak` dengan catatan wajib. Catatan petugas dan waktu pemeriksaan disimpan pada kolom review yang tersedia.
- Mutasi penduduk dan laporan pelayanan tetap berupa pemantauan karena policy RLS yang aktif belum memberikan hak update kepada Kepala Desa.
- Disposisi belum memiliki tombol simpan pada modul Kepala Desa. Walaupun kolom penugasan tersedia dan policy update mencakup Kepala Desa, penerima yang sah dan pencatatan audit harus divalidasi terlebih dahulu.