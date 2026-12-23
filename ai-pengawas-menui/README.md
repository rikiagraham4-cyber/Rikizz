# AI Pengawas Menui

Folder modular untuk sistem AI yang mengaudit Menui Digital.

## Modul
- `menui-ai-guardian.js`: audit DOM/runtime pada halaman Admin.
- `coordinator/`: registri spesialis, pertukaran event antar-tab, penyimpanan temuan selama sesi.
- `audit/menui-specialist-auditors.js`: audit UI/aksesibilitas, penanda tupoksi, dan status kesiapan audit database (read-only).
- `security/`: rancangan pemeriksaan keamanan.
- `assistant/`: persyaratan backend model AI yang aman; belum aktif.
- `repair/`: rancangan usulan patch, backup, test, dan persetujuan.
- `reports/`: rancangan laporan.

## Batas keselamatan
Audit browser bersifat baca-saja. Belum ada AI generatif aktif, audit database live, perbaikan kode otomatis, atau pemantauan 24/7. Perubahan kode berikutnya dibatasi pada branch pengembangan, disertai backup/diff/pengujian. Perubahan database/data warga, akun/hak akses, secret, dan publikasi website utama membutuhkan persetujuan Admin.

## Kriteria aktivasi backend
Lihat `assistant/README.md`: proyek Supabase yang benar, skema role Admin terverifikasi, secret server-side, pembatasan data pribadi, dan pengujian keamanan.
