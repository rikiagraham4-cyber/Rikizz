# Alur Pengembangan Aman Menui Digital

## Tujuan
Menyiapkan jalur pengembangan tanpa API AI berbayar. Semua pekerjaan dilakukan pada branch pengembangan dan tidak otomatis diterapkan ke website utama.

## Alur
1. **Baca proyek:** `scripts/menui_project_inventory.py` membuat inventaris file HTML, CSS, JavaScript, SQL, workflow, dan dokumentasi.
2. **Rancang perubahan:** setiap permintaan dicatat dengan halaman, instansi/role, tupoksi, perilaku yang diharapkan, dan kriteria selesai.
3. **Edit kode:** perubahan kode dilakukan pada branch terpisah. Saat ini pengeditan otomatis berdasarkan instruksi bebas belum tersedia karena backend model AI belum aktif.
4. **Pratinjau:** hasil perubahan dapat diperiksa melalui diff/commit pada branch; paket pratinjau statis dapat disiapkan sebelum penerapan. Branch bukan website live.
5. **Uji:** GitHub Actions menjalankan tes audit, pemeriksaan sintaks JavaScript inline, ID ganda, rujukan file lokal, dan target ruang Admin.
6. **Persetujuan:** tidak ada merge ke branch utama atau deployment tanpa persetujuan eksplisit pemilik.

## Batasan versi gratis
- Audit dan inventaris berbasis aturan dapat berjalan tanpa API AI berbayar.
- Audit statis tidak menjamin tombol atau alur kerja benar saat dipakai. Pengujian browser/end-to-end masih perlu ditambahkan.
- Model AI generatif yang membaca instruksi bebas dan menulis kode sendiri tidak disediakan oleh skrip audit. Perubahan kompleks dapat dikerjakan bersama ChatGPT saat sesi berlangsung tanpa mengaktifkan API di aplikasi.
- GitHub Actions dan layanan hosting tetap tunduk pada kuota/ketentuan paket gratis.

## Pagar keselamatan
- Jangan ubah atau hapus akun Administrator Menui.
- Jangan ubah Auth, RLS, policy, RPC, Edge Functions, secrets, DNS, atau data Supabase tanpa persetujuan eksplisit.
- Jangan ubah data warga, absensi, keuangan, tiket, atau penggajian.
- Jangan merge, deploy, atau menulis ke branch utama tanpa persetujuan eksplisit.
- Jangan menambahkan layanan berbayar, API key, atau biaya tanpa persetujuan eksplisit.
