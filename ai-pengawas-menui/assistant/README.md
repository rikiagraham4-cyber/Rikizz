# AI Assistant Backend — tahap persiapan

Belum ada model generatif yang aktif. Modul browser tidak boleh menyimpan API key.

## Arsitektur wajib sebelum aktivasi
1. Browser Admin mengirim permintaan melalui Supabase Edge Function dengan access token sesi.
2. Edge Function memvalidasi token menggunakan Supabase Auth `getUser(token)`; jangan percaya role dari body atau user_metadata.
3. Fungsi memeriksa peran Admin dari sumber otorisasi server-side yang sudah diverifikasi (misalnya app_metadata atau tabel role dengan RLS ketat). Nama tabel/kolom belum boleh diasumsikan.
4. OPENAI_API_KEY hanya berada di secrets backend; tidak pernah dikirim ke browser atau log.
5. Batasi ukuran input, rate, waktu, dan data yang dikirim. Redaksi NIK, nomor KK, alamat, token, dan data pribadi.
6. AI hanya boleh mengembalikan analisis, daftar temuan, patch yang diusulkan, dan rencana pengujian. Jangan jalankan SQL atau deploy otomatis.
7. Setiap patch perlu backup, batas file, diff yang bisa ditinjau, test, dan persetujuan sebelum merge/deploy.

## Hal yang harus dikonfirmasi sebelum implementasi backend
- Proyek Supabase Menui Digital yang benar. Koneksi yang terlihat saat pemeriksaan memiliki proyek **Poling menui** (aktif) dan satu proyek bernama **rikiagraham4@gmail.com's Project** (nonaktif). Belum dapat dipastikan mana backend portal saat ini.
- Skema autentikasi dan tabel role Admin yang benar.
- Secret model AI yang akan dipasang melalui pengaturan secrets Supabase. Jangan kirim API key lewat chat.
- Kebijakan biaya dan batas penggunaan model.

Tidak ada deployment Edge Function, perubahan skema, atau perubahan secret pada tahap ini.
