# Aktivasi Messenger Menui Digital

Status: persiapan kode. Belum aktif untuk pengguna umum.

## Yang sudah disiapkan

- Halaman `messenger.html` dan pintasan Messenger di halaman depan.
- Login nomor HP dengan SMS OTP melalui Supabase Phone Auth.
- Berkas skema `messenger-supabase-setup.sql` untuk profil, percakapan, anggota percakapan, pesan, blokir, dan RLS.
- Nomor HP tidak disalin ke tabel profil publik. Profil hanya menyimpan nama tampilan dan foto profil.

## Langkah aktivasi SMS

1. Masuk ke Supabase Dashboard untuk proyek Menui Digital.
2. Buka Authentication → Sign In / Providers → Phone.
3. Aktifkan Phone provider.
4. Pilih penyedia SMS yang didukung Supabase (misalnya Twilio, Vonage, atau MessageBird), lalu isi kredensial dari akun penyedia tersebut di pengaturan Supabase. Jangan masukkan secret provider ke HTML atau GitHub.
5. Atur template OTP, batas permintaan OTP, dan CAPTCHA/rate limit untuk mencegah penyalahgunaan serta biaya SMS yang tidak terkendali.
6. Uji pengiriman OTP ke nomor yang memang dikuasai sendiri sebelum membuka pendaftaran untuk warga.

Supabase Phone Auth membutuhkan penyedia SMS yang dikonfigurasi. Menambahkan tombol SMS di halaman web saja tidak membuat SMS dapat terkirim.

## Langkah aktivasi database

1. Tinjau isi `messenger-supabase-setup.sql`.
2. Setelah pemilik proyek menyetujui, jalankan SQL tersebut di SQL Editor proyek Supabase.
3. Pada Realtime Settings, matikan Allow public access agar kanal privat dapat benar-benar dibatasi oleh RLS.\n4. Periksa hasil RLS/advisors dan uji dengan dua akun uji berbeda.
4. Pastikan akun A hanya membaca percakapan tempat A menjadi anggota; akun B tidak boleh membaca percakapan lain.
5. Setelah uji lolos, baru hubungkan daftar percakapan, kirim pesan, tanda sudah dibaca, dan status online ke antarmuka.

**Penting:** berkas SQL di repositori ini belum dijalankan. Tidak ada tabel, kebijakan, akun, atau data lama yang diubah oleh persiapan ini.

## Urutan fitur setelah aktivasi

1. Profil nama dan foto.
2. Percakapan pribadi satu lawan satu.
3. Pesan realtime dan penanda pesan dibaca.
4. Status online privat per percakapan dengan pilihan privasi.
5. Blokir dan pelaporan pengguna.
6. Notifikasi browser saat ada pesan baru.

Status online hanya ditampilkan di percakapan bersama dan sesuai pengaturan privasi pengguna. Nomor HP tidak ditampilkan kepada lawan bicara dan pencarian lewat nomor HP tetap nonaktif secara default.
