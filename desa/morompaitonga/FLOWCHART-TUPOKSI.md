# Flowchart Tupoksi — Desa Morompaitonga

Peta alur awal sebelum implementasi fitur.

## Kepala Desa
Tupoksi: Keputusan, persetujuan, pengawasan layanan dan pembangunan.
Alur: Permohonan/laporan → periksa bukti → putuskan dengan alasan → tindak lanjut → arsip.

```mermaid
flowchart TD
 A[Permintaan atau penugasan] --> B[Periksa kewenangan dan kelengkapan]
 B --> C{Valid?}
 C -- Tidak --> D[Catat kekurangan dan kembalikan]
 D --> A
 C -- Ya --> E[Kerjakan sesuai tupoksi]
 E --> F[Catat bukti dan audit]
 F --> G[Verifikasi pejabat berwenang]
 G --> H[Arsip dan tindak lanjut]
```

## Sekretaris Desa
Tupoksi: Administrasi, surat, agenda, disposisi, koordinasi perangkat.
Alur: Dokumen → verifikasi → catat/disposisi → pantau → arsip.

```mermaid
flowchart TD
 A[Permintaan atau penugasan] --> B[Periksa kewenangan dan kelengkapan]
 B --> C{Valid?}
 C -- Tidak --> D[Catat kekurangan dan kembalikan]
 D --> A
 C -- Ya --> E[Kerjakan sesuai tupoksi]
 E --> F[Catat bukti dan audit]
 F --> G[Verifikasi pejabat berwenang]
 G --> H[Arsip dan tindak lanjut]
```

## Operator Desa
Tupoksi: Input data penduduk/KK, layanan, arsip dan rekap.
Alur: Data → validasi/duplikasi → input → verifikasi → simpan/audit.

```mermaid
flowchart TD
 A[Permintaan atau penugasan] --> B[Periksa kewenangan dan kelengkapan]
 B --> C{Valid?}
 C -- Tidak --> D[Catat kekurangan dan kembalikan]
 D --> A
 C -- Ya --> E[Kerjakan sesuai tupoksi]
 E --> F[Catat bukti dan audit]
 F --> G[Verifikasi pejabat berwenang]
 G --> H[Arsip dan tindak lanjut]
```

## Bendahara Desa
Tupoksi: Administrasi APBDes, kas, transaksi, bukti, pajak dan laporan.
Alur: Usulan → cek anggaran/bukti → otorisasi → transaksi → pembukuan.

```mermaid
flowchart TD
 A[Permintaan atau penugasan] --> B[Periksa kewenangan dan kelengkapan]
 B --> C{Valid?}
 C -- Tidak --> D[Catat kekurangan dan kembalikan]
 D --> A
 C -- Ya --> E[Kerjakan sesuai tupoksi]
 E --> F[Catat bukti dan audit]
 F --> G[Verifikasi pejabat berwenang]
 G --> H[Arsip dan tindak lanjut]
```

## Kaur Desa
Tupoksi: Urusan pemerintahan sesuai bidang dan penugasan.
Alur: Penugasan → telaah → pelaksanaan → bukti → laporan.

```mermaid
flowchart TD
 A[Permintaan atau penugasan] --> B[Periksa kewenangan dan kelengkapan]
 B --> C{Valid?}
 C -- Tidak --> D[Catat kekurangan dan kembalikan]
 D --> A
 C -- Ya --> E[Kerjakan sesuai tupoksi]
 E --> F[Catat bukti dan audit]
 F --> G[Verifikasi pejabat berwenang]
 G --> H[Arsip dan tindak lanjut]
```

## Kasi Desa
Tupoksi: Pelaksanaan bidang, kegiatan, target dan dokumentasi.
Alur: Rencana → verifikasi → koordinasi → progres → laporan.

```mermaid
flowchart TD
 A[Permintaan atau penugasan] --> B[Periksa kewenangan dan kelengkapan]
 B --> C{Valid?}
 C -- Tidak --> D[Catat kekurangan dan kembalikan]
 D --> A
 C -- Ya --> E[Kerjakan sesuai tupoksi]
 E --> F[Catat bukti dan audit]
 F --> G[Verifikasi pejabat berwenang]
 G --> H[Arsip dan tindak lanjut]
```

## BPD
Tupoksi: Aspirasi, musyawarah, pembahasan peraturan, pengawasan; bukan pembukuan.
Alur: Aspirasi → musyawarah → rekomendasi → pengawasan → tindak lanjut.

```mermaid
flowchart TD
 A[Permintaan atau penugasan] --> B[Periksa kewenangan dan kelengkapan]
 B --> C{Valid?}
 C -- Tidak --> D[Catat kekurangan dan kembalikan]
 D --> A
 C -- Ya --> E[Kerjakan sesuai tupoksi]
 E --> F[Catat bukti dan audit]
 F --> G[Verifikasi pejabat berwenang]
 G --> H[Arsip dan tindak lanjut]
```

## Kepala Dusun
Tupoksi: Pelayanan dusun, pendataan awal, aspirasi dan laporan lingkungan.
Alur: Laporan warga → cek lapangan → verifikasi → teruskan → pantau.

```mermaid
flowchart TD
 A[Permintaan atau penugasan] --> B[Periksa kewenangan dan kelengkapan]
 B --> C{Valid?}
 C -- Tidak --> D[Catat kekurangan dan kembalikan]
 D --> A
 C -- Ya --> E[Kerjakan sesuai tupoksi]
 E --> F[Catat bukti dan audit]
 F --> G[Verifikasi pejabat berwenang]
 G --> H[Arsip dan tindak lanjut]
```

## RT/RW
Tupoksi: Administrasi lingkungan terbatas dan laporan warga.
Alur: Permintaan → cek → catat/teruskan → verifikasi desa → status.

```mermaid
flowchart TD
 A[Permintaan atau penugasan] --> B[Periksa kewenangan dan kelengkapan]
 B --> C{Valid?}
 C -- Tidak --> D[Catat kekurangan dan kembalikan]
 D --> A
 C -- Ya --> E[Kerjakan sesuai tupoksi]
 E --> F[Catat bukti dan audit]
 F --> G[Verifikasi pejabat berwenang]
 G --> H[Arsip dan tindak lanjut]
```

## Staf Desa
Tupoksi: Tugas administrasi sesuai penugasan.
Alur: Tugas → laksanakan SOP → bukti → pemeriksaan → arsip.

```mermaid
flowchart TD
 A[Permintaan atau penugasan] --> B[Periksa kewenangan dan kelengkapan]
 B --> C{Valid?}
 C -- Tidak --> D[Catat kekurangan dan kembalikan]
 D --> A
 C -- Ya --> E[Kerjakan sesuai tupoksi]
 E --> F[Catat bukti dan audit]
 F --> G[Verifikasi pejabat berwenang]
 G --> H[Arsip dan tindak lanjut]
```

## Mutasi Penduduk
Tupoksi: Mutasi masuk/keluar, perubahan status dan kematian; tanpa hapus permanen.
Alur: Permohonan → verifikasi NIK/dokumen → cek duplikasi → setujui → riwayat.

```mermaid
flowchart TD
 A[Permintaan atau penugasan] --> B[Periksa kewenangan dan kelengkapan]
 B --> C{Valid?}
 C -- Tidak --> D[Catat kekurangan dan kembalikan]
 D --> A
 C -- Ya --> E[Kerjakan sesuai tupoksi]
 E --> F[Catat bukti dan audit]
 F --> G[Verifikasi pejabat berwenang]
 G --> H[Arsip dan tindak lanjut]
```

## Kegiatan Desa
Tupoksi: Rencana, progres, bukti, kendala dan laporan kegiatan.
Alur: Usulan → cek rencana/dana → penanggung jawab → progres/bukti → evaluasi.

```mermaid
flowchart TD
 A[Permintaan atau penugasan] --> B[Periksa kewenangan dan kelengkapan]
 B --> C{Valid?}
 C -- Tidak --> D[Catat kekurangan dan kembalikan]
 D --> A
 C -- Ya --> E[Kerjakan sesuai tupoksi]
 E --> F[Catat bukti dan audit]
 F --> G[Verifikasi pejabat berwenang]
 G --> H[Arsip dan tindak lanjut]
```

## Ketentuan
Autentikasi dan otorisasi tetap terpusat; wilayah berasal dari profil terverifikasi; data warga/keuangan privat dengan RLS; validasi dan audit trail wajib; data penduduk tidak dihapus permanen. Dokumen ini bukan bukti fitur aktif.
