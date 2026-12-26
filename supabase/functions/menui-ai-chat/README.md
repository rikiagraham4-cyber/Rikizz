# Menui AI Chat — Privacy Guard Patch

Status: proposal pada branch audit; belum diterapkan ke Edge Function Supabase yang aktif.

## Perubahan
- Memeriksa seluruh riwayat pesan yang akan dikirim ke model, bukan hanya pesan terakhir.
- Menolak penerusan percakapan jika pola NIK/nomor identitas, dokumen KTP/KK, kredensial, nomor HP, atau alamat lengkap terdeteksi.
- Tidak mengulang isi data sensitif pada balasan.
- Membatasi ukuran body permintaan hingga 20 KiB dan mempertahankan batas 12 pesan serta 1.200 karakter per pesan.
- Menambahkan header Cache-Control no-store pada respons JSON.

## Batas
- Tidak menambahkan API key atau secret.
- Tidak mengaktifkan atau memanggil layanan berbayar saat pengujian.
- Tidak menambahkan rate limit lintas instance. Pembatasan permintaan tetap memerlukan rancangan server-side tersendiri.
- File ini merupakan sumber usulan untuk disinkronkan dengan fungsi remote setelah peninjauan. Branch GitHub tidak mengubah deployment Supabase.
- Pola deteksi adalah pertahanan tambahan, bukan jaminan bahwa seluruh bentuk data pribadi akan terdeteksi.

## Tes
Jalankan dari folder ini dengan Node.js:
node --test privacy.test.mjs
