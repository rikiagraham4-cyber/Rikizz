# AI Pengawas Menui

Folder khusus untuk seluruh modul AI Pengawas Menui Digital.

## Struktur
- `menui-ai-guardian.js`: pemantauan halaman Admin dan audit baca-saja.
- `audit/`: pemeriksaan struktur halaman, tombol, tautan, dan kelengkapan fitur.
- `security/`: pemantauan keamanan, log, dan kebijakan perlindungan.
- `assistant/`: integrasi percakapan AI melalui backend aman.
- `repair/`: usulan perbaikan kode, backup, pengujian, dan persetujuan penerapan.
- `reports/`: format dan ringkasan laporan pemeriksaan.

## Batas kewenangan wajib
AI boleh melakukan audit baca-saja, analisis, dan menyiapkan perbaikan kode dalam lingkungan pengembangan. Setiap perubahan kode harus dibatasi pada modul terkait, dicadangkan, diuji, dan diperiksa regresinya. AI tidak boleh mengubah database/data penduduk, menghapus data, mengubah akun/hak akses, atau menerbitkan kode ke website utama tanpa persetujuan eksplisit Admin.

## Status saat ini
Modul pemantauan browser tersedia. Folder audit, security, assistant, repair, dan reports disiapkan untuk pengembangan bertahap. Folder yang belum berisi implementasi bukan berarti fiturnya sudah aktif.
