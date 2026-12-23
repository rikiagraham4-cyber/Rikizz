# AI Spesialis Menui — Audit Halaman

Modul browser baca-saja:
- AI Tampilan & Fitur: label kontrol, alt gambar, label formulir, ID ganda, potensi overflow layar.
- AI Tupoksi: membaca penanda `data-menui-role` dan `data-menui-feature`; tidak menyimpulkan kesesuaian tanpa matriks tupoksi yang disahkan Admin.
- AI Database Auditor: saat ini hanya melaporkan bahwa koneksi audit skema belum tersedia; tidak menjalankan SQL.

API: `window.MenuiAISpecialistAuditors.runAll(document)`.

Semua temuan dikirim ke `MenuiAICoordinator`. Tidak membaca isi data penduduk, tidak menulis database, tidak mengubah kode, akun, atau hak akses.
