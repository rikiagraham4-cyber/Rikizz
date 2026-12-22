# Aktivasi Messenger Menui Digital

Status: kode sudah disiapkan; belum aktif untuk pengguna umum.

## Yang sudah disiapkan

- Halaman Messenger responsif dan pintasan dari beranda.
- Login nomor HP melalui SMS OTP Supabase.
- Profil nama tampilan, pencarian pengguna berdasarkan nama, daftar percakapan, dan pesan pribadi.
- Pesan realtime, status online privat di dalam percakapan bersama, serta pengaturan untuk menyembunyikan status online.
- Notifikasi browser untuk pesan baru dari semua percakapan saat halaman tidak aktif (setelah pengguna memberi izin).
- Fitur blokir dan laporan pengguna.
- SQL untuk tabel, helper keamanan, RLS, dan kanal Realtime.

Nomor HP tetap berada di Supabase Auth dan tidak disalin ke profil yang dapat dibaca pengguna lain. Pencarian pengguna saat ini berdasarkan nama, bukan nomor HP.

## Langkah aktivasi SMS

1. Masuk ke Supabase Dashboard proyek Menui Digital.
2. Buka Authentication → Sign In / Providers → Phone.
3. Aktifkan Phone provider.
4. Pilih penyedia SMS yang didukung Supabase, misalnya Twilio, Vonage, atau MessageBird, lalu masukkan kredensial penyedia ke pengaturan Supabase. Jangan pernah memasukkan secret provider ke HTML atau GitHub.
5. Atur template OTP, batas permintaan OTP, dan CAPTCHA/rate limit untuk mengurangi penyalahgunaan serta biaya SMS.
6. Uji pengiriman OTP ke nomor yang memang dikuasai sendiri sebelum membuka pendaftaran untuk warga.

Supabase Phone Auth membutuhkan penyedia SMS yang dikonfigurasi. Tombol SMS di halaman web saja tidak dapat mengirim SMS.

## Langkah aktivasi database dan Realtime

1. Tinjau isi `messenger-supabase-setup.sql`.
2. Setelah pemilik proyek menyetujui, jalankan SQL tersebut di SQL Editor proyek Supabase.
3. Pada Realtime Settings, matikan **Allow public access** agar kanal privat benar-benar dibatasi oleh RLS.
4. Periksa hasil RLS/advisors dan uji dengan dua akun uji berbeda.
5. Pastikan akun A hanya membaca percakapan tempat A menjadi anggota; akun B tidak boleh membaca percakapan lain.
6. Uji status online hanya di percakapan bersama; pengguna yang menyembunyikan status tidak boleh terlihat.
7. Uji pesan realtime, tanda sudah dibaca, blokir, laporan, dan notifikasi browser.

**Penting:** berkas SQL di repositori ini belum dijalankan. Tidak ada tabel, kebijakan, akun, atau data lama yang diubah oleh persiapan ini.

## Urutan pengujian

- Login SMS OTP di dua nomor uji yang berbeda.
- Lengkapi nama tampilan pada kedua akun.
- Cari nama akun kedua, lalu mulai percakapan.
- Kirim pesan dua arah dan pastikan akun lain tidak bisa membuka percakapan tersebut.
- Uji blokir, laporan, privasi status online, dan notifikasi.
- Baru setelah semua pengujian lolos, Messenger dapat dibuka untuk pengguna Menui.

