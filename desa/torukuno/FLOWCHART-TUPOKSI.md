# Flowchart Tupoksi — Desa Torukuno

Dokumen ini memetakan alur kerja berdasarkan fungsi masing-masing jabatan. Flowchart adalah pedoman proses; bukan bukti bahwa seluruh formulir, persetujuan elektronik, atau integrasi data telah aktif.

## 1. Kepala Desa

**Fokus:** memimpin penyelenggaraan pemerintahan, menetapkan arahan/keputusan sesuai kewenangan, membina aparatur, serta mengawasi pelayanan, pembangunan, keuangan, dan pertanggungjawaban.

Kartu Kepala Desa yang dicakup: Arahan/Disposisi/Tindak Lanjut; Penugasan dan Evaluasi Hasil; Agenda dan Rapat; Pengawasan Kehadiran; Pengawasan Data Penduduk; Pengawasan Data Keluarga; Persetujuan dan Pengawasan Mutasi; Persetujuan Pelayanan Surat; Surat Masuk/Keluar/Disposisi; Evaluasi Pelayanan; Laporan Dusun; Rencana dan Progres Pembangunan; Dokumentasi Pembangunan; Kegiatan dan Pemberdayaan; Pengawasan APBDes; Realisasi Anggaran Program; Laporan Penyelenggaraan; Arsip Keputusan; Surat Edaran/Instruksi Kecamatan.

```mermaid
flowchart TD
 A[Terima aspirasi, permohonan, laporan atau instruksi] --> B[Pilah urusan dan kewenangan]
 B --> C{Menjadi kewenangan desa?}
 C -- Tidak --> D[Teruskan atau koordinasikan ke instansi berwenang]
 C -- Ya --> E[Periksa dokumen, bukti, aturan dan urgensi]
 E --> F{Berkas dan dasar cukup?}
 F -- Tidak --> G[Minta klarifikasi atau kelengkapan]
 G --> E
 F -- Ya --> H[Tetapkan arahan, disposisi atau keputusan]
 H --> I[Catat alasan, penanggung jawab, keluaran dan tenggat]
 I --> J[Perangkat melaksanakan sesuai tupoksi]
 J --> K[Kepala Desa meninjau hasil dan bukti]
 K --> L{Sesuai target dan ketentuan?}
 L -- Tidak --> M[Minta perbaikan atau klarifikasi]
 M --> J
 L -- Ya --> N[Setujui/tutup tindak lanjut sesuai kewenangan]
 N --> O[Arsipkan keputusan dan riwayat]
```

**Batas kewenangan:** Kepala Desa tidak mengambil alih input data Operator, administrasi harian Sekretaris Desa, pembukuan/pembayaran Bendahara, atau pekerjaan teknis pelaksana. Persetujuan mutasi dan surat hanya dilakukan pada tahap yang memang menjadi kewenangan Kepala Desa menurut prosedur yang berlaku. Pengawasan keuangan bukan tindakan membukukan atau membayar.

## 2. Sekretaris Desa

**Fokus:** koordinasi administrasi pemerintahan, tata naskah, agenda, surat, arsip, dan koordinasi perangkat.

```mermaid
flowchart TD
 A[Terima dokumen atau arahan pimpinan] --> B[Registrasi dan periksa kelengkapan]
 B --> C{Lengkap dan sesuai tata naskah?}
 C -- Tidak --> D[Kembalikan untuk dilengkapi]
 D --> B
 C -- Ya --> E[Klasifikasikan dan teruskan/disposisikan]
 E --> F[Koordinasikan perangkat dan tenggat]
 F --> G[Terima hasil atau jawaban]
 G --> H[Periksa kelengkapan administrasi]
 H --> I{Perlu koreksi?}
 I -- Ya --> J[Minta perbaikan]
 J --> G
 I -- Tidak --> K[Arsipkan dan laporkan kepada pimpinan]
```

## 3. Operator Desa

**Fokus:** input dan pemutakhiran data penduduk/KK, administrasi layanan, pengolahan rekap, dan dukungan sistem.

```mermaid
flowchart TD
 A[Terima berkas atau permintaan layanan] --> B[Periksa identitas dan dokumen]
 B --> C[Validasi format dan kelengkapan]
 C --> D{Data ganda atau tidak cocok?}
 D -- Ya --> E[Tahan proses dan minta verifikasi]
 E --> C
 D -- Tidak --> F[Input atau perbarui data sesuai hak akses]
 F --> G[Periksa hasil simpan dan keterkaitan data]
 G --> H[Catat sumber, waktu dan riwayat perubahan]
 H --> I[Serahkan untuk pemeriksaan pejabat berwenang]
 I --> J[Arsipkan keluaran dan tutup proses]
```

## 4. Bendahara Desa

**Fokus:** administrasi APBDes, kas, penerimaan, pengeluaran, bukti transaksi, pajak, dan laporan keuangan sesuai ketentuan.

```mermaid
flowchart TD
 A[Terima usulan transaksi] --> B[Periksa anggaran dan akun belanja]
 B --> C[Periksa dasar dan bukti pendukung]
 C --> D{Anggaran dan dokumen memenuhi?}
 D -- Tidak --> E[Kembalikan untuk koreksi atau penolakan]
 D -- Ya --> F[Ajukan otorisasi pejabat berwenang]
 F --> G{Disetujui?}
 G -- Tidak --> H[Catat alasan dan hentikan transaksi]
 G -- Ya --> I[Laksanakan pembayaran/penerimaan sesuai prosedur]
 I --> J[Catat transaksi dan pajak]
 J --> K[Rekonsiliasi kas/bank dan lampirkan bukti]
 K --> L[Susun laporan dan arsip]
```

## 5. Kaur Desa

**Fokus:** urusan administrasi sesuai bidang penugasan, menyiapkan bahan, memeriksa kelengkapan, dan melaporkan hasil kepada Sekretaris Desa/Kepala Desa.

```mermaid
flowchart TD
 A[Terima penugasan bidang] --> B[Telaah aturan, data dan kebutuhan]
 B --> C[Susun rencana kerja dan kebutuhan dokumen]
 C --> D[Koordinasikan dengan Sekretaris Desa]
 D --> E[Laksanakan urusan administrasi bidang]
 E --> F[Periksa kelengkapan dan ketepatan hasil]
 F --> G{Sesuai ketentuan?}
 G -- Tidak --> H[Perbaiki dokumen atau data]
 H --> F
 G -- Ya --> I[Serahkan hasil dan laporan]
 I --> J[Arsipkan dokumen bidang]
```

## 6. Kasi Desa

**Fokus:** pelaksanaan kegiatan sesuai bidang, koordinasi pelaksana, pemantauan target, dokumentasi, dan laporan hasil.

```mermaid
flowchart TD
 A[Terima program atau penugasan] --> B[Telaah sasaran, lokasi dan ketentuan]
 B --> C[Susun jadwal, kebutuhan dan indikator]
 C --> D[Koordinasikan pelaksana]
 D --> E[Pelaksanaan kegiatan]
 E --> F[Catat progres, kendala dan bukti]
 F --> G{Target dan mutu tercapai?}
 G -- Tidak --> H[Susun tindakan koreksi]
 H --> E
 G -- Ya --> I[Verifikasi keluaran kegiatan]
 I --> J[Laporkan dan arsipkan hasil]
```

## 7. BPD

**Fokus:** menampung dan menyalurkan aspirasi, membahas rancangan peraturan desa, menyelenggarakan musyawarah, serta melakukan pengawasan sesuai kewenangan BPD.

```mermaid
flowchart TD
 A[Terima aspirasi masyarakat] --> B[Catat dan kelompokkan isu]
 B --> C[Periksa kelengkapan informasi]
 C --> D[Musyawarah atau pembahasan]
 D --> E[Susun hasil, usulan atau rekomendasi]
 E --> F[Sampaikan kepada Pemerintah Desa]
 F --> G[Pantau tanggapan dan tindak lanjut]
 G --> H[Evaluasi dan sampaikan hasil kepada masyarakat]
```

## 8. Kepala Dusun

**Fokus:** membantu pelayanan wilayah, menerima laporan warga, pendataan awal, aspirasi, dan pemantauan kondisi dusun.

```mermaid
flowchart TD
 A[Terima laporan warga] --> B[Catat identitas seperlunya, lokasi dan kejadian]
 B --> C[Periksa kondisi awal di lapangan]
 C --> D{Perlu penanganan segera?}
 D -- Ya --> E[Koordinasikan penanganan darurat]
 D -- Tidak --> F[Verifikasi dan kelompokkan kebutuhan]
 E --> G[Teruskan laporan ke Pemerintah Desa]
 F --> G
 G --> H[Pantau tindak lanjut perangkat]
 H --> I[Berikan informasi perkembangan kepada warga]
```

## 9. RT/RW

**Fokus:** administrasi lingkungan terbatas, membantu komunikasi warga, menerima laporan awal, dan meneruskan kebutuhan kepada Pemerintah Desa.

```mermaid
flowchart TD
 A[Terima permintaan atau laporan warga] --> B[Periksa informasi awal dan wilayah]
 B --> C[Catat secara proporsional]
 C --> D{Memerlukan verifikasi desa?}
 D -- Ya --> E[Teruskan ke Kepala Dusun/Desa]
 D -- Tidak --> F[Berikan informasi sesuai kewenangan]
 E --> G[Catat nomor/tanggal penerusan]
 F --> H[Pantau penyelesaian]
 G --> H
 H --> I[Perbarui status kepada warga]
```

## 10. Staf Desa

**Fokus:** menyelesaikan tugas administrasi atau teknis yang diberikan pejabat/atasan sesuai uraian tugas dan aksesnya.

```mermaid
flowchart TD
 A[Terima instruksi tertulis/lisan yang sah] --> B[Pastikan tujuan, tenggat dan kewenangan]
 B --> C{Instruksi jelas?}
 C -- Tidak --> D[Minta penjelasan atasan]
 D --> B
 C -- Ya --> E[Kerjakan sesuai SOP dan akses]
 E --> F[Periksa hasil dan lampiran]
 F --> G{Hasil lengkap?}
 G -- Tidak --> H[Lengkapi atau koreksi]
 H --> F
 G -- Ya --> I[Serahkan hasil kepada atasan]
 I --> J[Arsipkan bukti pekerjaan]
```

## 11. Mutasi Penduduk

**Fokus:** pencatatan administrasi mutasi dan perubahan status, verifikasi dokumen, riwayat, serta koordinasi dengan instansi kependudukan. Perubahan data kependudukan resmi mengikuti kewenangan Dukcapil.

```mermaid
flowchart TD
 A[Terima permohonan atau informasi mutasi] --> B[Identifikasi jenis peristiwa]
 B --> C[Periksa NIK dan dokumen pendukung]
 C --> D[Periksa duplikasi dan riwayat]
 D --> E{Dokumen memadai?}
 E -- Tidak --> F[Minta kelengkapan/klarifikasi]
 F --> C
 E -- Ya --> G[Verifikasi administrasi desa]
 G --> H[Teruskan/koordinasikan ke Dukcapil bila diperlukan]
 H --> I[Catat status dan dokumen tindak lanjut]
 I --> J[Simpan riwayat; jangan hapus permanen]
```

## 12. Kegiatan Desa

**Fokus:** rencana kegiatan, sasaran, jadwal, penanggung jawab, progres, dokumentasi, kendala, dan laporan pelaksanaan.

```mermaid
flowchart TD
 A[Usulan atau rencana kegiatan] --> B[Periksa kesesuaian perencanaan dan anggaran]
 B --> C{Layak dan tersedia anggaran?}
 C -- Tidak --> D[Revisi atau usulkan untuk periode berikut]
 C -- Ya --> E[Tetapkan penanggung jawab dan target]
 E --> F[Persiapan dan pelaksanaan]
 F --> G[Catat progres, foto dan bukti]
 G --> H[Periksa hasil serta realisasi]
 H --> I{Ada kekurangan?}
 I -- Ya --> J[Catat koreksi dan tindak lanjut]
 J --> F
 I -- Tidak --> K[Susun laporan dan arsipkan]
```

## Ketentuan lintas jabatan

- Hak akses mengikuti jabatan, akun terverifikasi, dan wilayah penugasan.
- Data pribadi penduduk dan dokumen keuangan tidak boleh ditampilkan kepada publik.
- Setiap keputusan penting memiliki dasar, alasan, penanggung jawab, tanggal, dan riwayat.
- Perubahan data harus tercatat; data penduduk tidak dihapus permanen.
- Kartu jabatan adalah panduan kerja. Formulir, penyimpanan, persetujuan elektronik, ekspor, dan integrasi harus diuji tersendiri sebelum dinyatakan aktif.
