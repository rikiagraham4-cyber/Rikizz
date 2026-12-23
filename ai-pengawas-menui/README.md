# AI Pengawas Menui

Folder modular untuk sistem pemeriksaan Menui Digital.

## Modul
- `menui-ai-guardian.js`: audit DOM/runtime pada halaman Admin.
- `coordinator/`: registri spesialis, pertukaran event antar-tab, dan penyimpanan temuan selama sesi.
- `audit/menui-specialist-auditors.js`: audit UI/aksesibilitas dan pemeriksaan awal penanda tupoksi.
- `audit/menui-workspace-auditor.js`: membandingkan fitur yang ditandai pada ruang kerja dengan manifest tupoksi yang telah disahkan; mengirim permintaan tinjauan ke koordinator.
- `manifests/README.md`: format dan aturan pengesahan manifest tupoksi.
- `security/`: rancangan pemeriksaan keamanan.
- `assistant/`: persyaratan backend model AI yang aman; belum aktif.
- `repair/`: rancangan usulan patch, backup, pengujian, dan persetujuan.
- `reports/`: rancangan laporan.

## Cara kerja pemeriksa ruang kerja
1. Halaman menandai jabatan dengan `data-menui-role`.
2. Setiap fitur menandai ID stabil dengan `data-menui-feature`.
3. Aplikasi menyediakan `window.MenuiTupoksiManifest` yang berstatus `approved` dan bersumber dari dokumen resmi.
4. Auditor membandingkan fitur aktual dan fitur yang tercantum pada manifest.
5. Temuan diteruskan sebagai permintaan tinjauan kepada AI Tupoksi, Programmer, Database, Keamanan, UX, Penguji, dan Pelaporan melalui koordinator.

Manifest belum boleh dianggap resmi sebelum diperiksa dan disahkan Admin/instansi. Bila manifest belum tersedia, auditor hanya melaporkan bahwa pemeriksaan kesesuaian belum dapat disimpulkan.

## Status dan batas keselamatan
Modul pemeriksa ruang kerja sudah dibuat, tetapi **belum dipasang pada halaman seluruh desa/kecamatan**. Modul ini merupakan audit struktur/metadata; belum membuktikan tombol berfungsi, belum melakukan audit database live, dan belum menjalankan model AI generatif mandiri. Permintaan tinjauan saat ini adalah event koordinasi, bukan berarti semua spesialis otomatis menjalankan analisis independen.

Audit browser bersifat baca-saja. Belum ada perbaikan kode otomatis atau pemantauan 24/7. Perubahan kode dilakukan pada branch pengembangan dengan backup, diff, dan pengujian. Perubahan database/data warga, akun/hak akses, secret, serta publikasi ke website utama membutuhkan persetujuan Admin.

## Aktivasi backend
Lihat `assistant/README.md`: proyek Supabase yang benar, skema role Admin terverifikasi, secret server-side, pembatasan data pribadi, dan pengujian keamanan.
