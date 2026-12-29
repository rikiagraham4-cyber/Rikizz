# Flowchart Tupoksi — Kelurahan Ulunambo

Peta alur awal sebelum implementasi fitur.

## Lurah
Tupoksi: Pimpinan, koordinasi layanan, keputusan dan pengawasan.
Alur: Laporan → periksa → arahan/keputusan → tindak lanjut → arsip.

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

## Sekretaris Kelurahan
Tupoksi: Administrasi, surat, agenda dan disposisi.
Alur: Dokumen → verifikasi → pencatatan → pemantauan → arsip.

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

## Operator Kelurahan
Tupoksi: Input data layanan, registrasi, arsip dan rekap.
Alur: Data → validasi → input → verifikasi → simpan/audit.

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

## Pengelola Keuangan
Tupoksi: Administrasi keuangan sesuai kewenangan.
Alur: Usulan → cek bukti → otorisasi → pencatatan → laporan.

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

## Seksi Pemerintahan
Tupoksi: Urusan pemerintahan dan administrasi wilayah.
Alur: Penugasan → telaah → koordinasi → pelaksanaan → laporan.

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

## Staf Kelurahan
Tupoksi: Dukungan administrasi dan layanan sesuai penugasan.
Alur: Tugas → pelaksanaan → bukti → pemeriksaan → arsip.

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
