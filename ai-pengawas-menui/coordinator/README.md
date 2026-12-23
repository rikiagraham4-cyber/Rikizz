# Mesin Koordinasi AI Menui

Status: **kerangka koordinasi v1 (aturan lokal), belum merupakan tim AI generatif otonom**.

## Tujuan
Menyediakan registri spesialis, bus peristiwa lintas modul/tab, daftar temuan bersama selama sesi browser, permintaan tinjauan lintas bidang, dan ringkasan koordinasi Admin.

## Spesialis
- Programmer: HTML, CSS, JavaScript, runtime, integrasi.
- Database Auditor: skema, query, relasi, indeks, RLS (audit dan proposal saja).
- Tupoksi: peran, alur kerja, menu, layanan.
- Keamanan: autentikasi, sesi, izin, privasi.
- Tampilan & Fitur: UI, aksesibilitas, responsif, navigasi.
- Penguji: pengujian regresi dan integrasi.
- Pelaporan: temuan, status, persetujuan.

## API browser
- `window.MenuiAICoordinator.agents`
- `publishFinding({agentId,severity,category,title,detail,page,requiresAdminApproval})`
- `requestReview(findingId, agentIds)`
- `updateFinding(findingId, status)`
- `snapshot()`
- Event `menui-ai:event` dan `menui-ai:remote-event`

## Batas keselamatan
Modul ini tidak menjalankan SQL, tidak menulis database, tidak mengubah akun/hak akses, tidak mengedit file, dan tidak menerbitkan website. Temuan hanya menyimpan metadata diagnostik, bukan data penduduk. Perubahan database produksi, data warga, akun/izin, dan deployment memerlukan persetujuan Admin.

## Batas teknis saat ini
- Temuan dan riwayat berada di memori sesi tab; BroadcastChannel hanya menyampaikan notifikasi ke tab lain yang sedang terbuka.
- Belum ada backend persisten, scheduler 24/7, model generatif, akses repository otomatis, atau pipeline perbaikan kode.
- Daftar spesialis adalah profil tugas/aturan, bukan tujuh model AI independen.
- Integrasi lanjutan harus memakai backend terautentikasi, validasi role Admin di server, secret server-side, backup, pengujian, dan persetujuan deployment.
