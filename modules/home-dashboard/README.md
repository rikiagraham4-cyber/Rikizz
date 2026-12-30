# Dashboard Publik dan Asisten AI Kesehatan Menui

Tanggal audit: 30 Desember 2026  
Entry point: `index.html`  
Aset modul:
- `modules/home-dashboard/menui-ai-health.js`
- `modules/home-dashboard/menui-ai-health.css`

## Tujuan

Memberikan edukasi kesehatan umum melalui percakapan teks/suara, jawaban audio, skrining awal berbasis gejala, dan pratinjau kamera lokal. Modul tidak mendiagnosis penyakit dan kamera tidak dapat memastikan diabetes, gangguan mata, atau penyakit lain.

## Navigasi

1. Pengunjung membuka beranda `index.html`.
2. Kartu Asisten AI Kesehatan Menui dimuat di area `main`.
3. Pengunjung dapat mengirim pertanyaan lewat teks atau pengenalan suara.
4. Jawaban dapat dibacakan oleh browser dan sumber HTTPS dapat dibuka.
5. Tombol Pemeriksaan Awal membuka modal checklist gejala.
6. Pratinjau kamera bersifat opsional; tombol Tutup/Matikan menghentikan stream.

## Komponen UI yang ditemukan

- Log percakapan dengan status aksesibel.
- Textarea pertanyaan dengan batas 2.500 karakter dan tombol kirim.
- Tombol Mulai Berbicara/Berhenti.
- Checkbox Bacakan Jawaban dan tombol Percakapan Baru.
- Status mikrofon dan permintaan.
- Modal pemeriksaan awal dengan checklist keluhan gula darah dan mata.
- Peringatan tanda bahaya, area saran awal, pratinjau kamera, serta tombol Matikan Kamera/Tutup.

## Fitur dan status

| Fitur | Implementasi yang ditemukan | Status verifikasi |
|---|---|---|
| Chat teks Gemini | POST ke Edge Function `menui-gemini-health` | Kode terhubung; uji browser/end-to-end belum dilakukan pada audit ini |
| Input suara | Web Speech API `SpeechRecognition` / `webkitSpeechRecognition` | Bergantung dukungan browser dan izin mikrofon; belum diuji perangkat nyata |
| Jawaban audio | `speechSynthesis`, bahasa `id-ID` | Belum diuji perangkat nyata |
| Google Search grounding | Edge Function meminta `google_search` dan mengembalikan sumber HTTPS | Source menunjukkan alur; hasil pencarian live belum diuji |
| Skrining gejala | Checklist gejala dan saran umum diproses di browser | Bukan diagnosis; belum divalidasi klinis |
| Kamera | `getUserMedia` untuk pratinjau lokal | Source tidak mengunggah atau menganalisis foto; belum diuji dengan network inspection |
| Riwayat chat | Array JavaScript sementara di halaman, dibatasi 10 pesan pada client | Tidak ada persistensi database yang ditemukan pada modul |

## Integrasi data dan layanan

### Browser

- `index.html` memuat stylesheet dan script modul.
- Modul tidak menjalankan query tabel Supabase.
- Pertanyaan dan riwayat percakapan dikirim sebagai JSON ke:
  `https://vunoxzeeigqlokdjmglb.supabase.co/functions/v1/menui-gemini-health`
- Browser mengirim publishable key pada header `apikey`; key ini bukan secret server.
- Kamera memakai `navigator.mediaDevices.getUserMedia` dan tidak mengirim stream ke endpoint.

### Supabase Edge Function

- Nama: `menui-gemini-health`.
- Status saat audit: ACTIVE, versi 8.
- `verify_jwt=false`: endpoint menerima akses anonim.
- Secret server-side yang dibutuhkan: `GEMINI_API_KEY`; nilai secret tidak diperiksa atau ditampilkan.
- Model yang dipanggil source: Gemini 2.5 Flash.
- Google Search grounding dicoba lebih dahulu; source melakukan fallback tanpa Search jika permintaan ditolak dengan HTTP 400.
- Fungsi mengembalikan jawaban dan maksimal enam sumber web HTTPS.
- Source yang diperiksa tidak melakukan insert/update ke tabel Supabase atau Storage.

## Hak akses dan privasi

Modul merupakan fitur publik; tidak membutuhkan akun desa atau `village_id`. Karena itu jangan menghubungkannya ke tabel penduduk, KK, identitas, atau catatan medis warga tanpa rancangan dan persetujuan terpisah.

UI memperingatkan pengguna agar tidak mengirim NIK, nomor KTP, alamat lengkap, kata sandi, atau identitas pribadi. Filter client hanya mendeteksi sebagian pola; filter tersebut bukan perlindungan lengkap. Isi pertanyaan dikirim ke Gemini untuk diproses. Kebijakan penyimpanan/retensi oleh provider belum diverifikasi dalam audit ini.

Kamera hanya pratinjau lokal. Source menghentikan track ketika modal ditutup atau halaman ditinggalkan. Tidak ada analisis gambar, diagnosis, atau unggah foto dalam kode yang diperiksa.

## Risiko yang ditemukan — belum diperbaiki

1. Edge Function menggunakan `verify_jwt=false`. Source CORS menolak origin yang tidak dikenal hanya jika header Origin tersedia; request tanpa Origin tidak ditolak oleh pemeriksaan tersebut. CORS bukan autentikasi.
2. Tidak ditemukan rate limit, CAPTCHA, atau kuota per pengguna/IP pada source fungsi. Endpoint publik berisiko disalahgunakan dan menghabiskan kuota/biaya Gemini.
3. UI menampilkan disclaimer, tetapi belum ada checkbox persetujuan eksplisit sebelum pertanyaan kesehatan dikirim ke Gemini.
4. Filter NIK/identitas di client terbatas dan dapat dilewati. Jangan mengandalkannya sebagai pengaman utama.
5. Dukungan SpeechRecognition berbeda antar-browser; izin mikrofon/kamera dapat ditolak.
6. Skrining berbasis gejala tidak dapat memastikan atau menyingkirkan penyakit. Jangan menampilkan hasil sebagai diagnosis atau menggantikan tenaga kesehatan.
7. Retensi dan pemrosesan data oleh provider Gemini belum diaudit dalam dokumen ini.

## Pengujian penerimaan sebelum dianggap siap operasional

- Uji Chrome Android, Safari iOS, dan browser desktop untuk teks, mikrofon, audio, dan kamera.
- Uji izin ditolak, perangkat tanpa kamera/mikrofon, jaringan putus, respons 429/502, dan tombol stop.
- Periksa network traffic untuk memastikan tidak ada stream/foto kamera yang dikirim.
- Uji payload kosong, riwayat terlalu panjang, karakter maksimum, dan pesan yang mengandung data identitas.
- Tinjau dan pasang kontrol abuse/rate-limit server-side setelah mendapat persetujuan perubahan produksi.
- Lakukan review keselamatan konten kesehatan dan peringatan darurat oleh pihak berkompeten.

## Batas pekerjaan audit ini

Dokumen ini hanya mencatat kode yang ditemukan dan risiko. Tidak ada perubahan Edge Function, secret, konfigurasi Supabase, autentikasi/RLS, database, atau deployment. Status ACTIVE pada Edge Function bukan bukti bahwa seluruh percakapan berhasil di browser atau aman dari penyalahgunaan.
