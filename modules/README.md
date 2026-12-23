# Peta Modular Menui Digital

Tujuan: setiap kamar/fitur memiliki folder JavaScript dan CSS sendiri. Halaman HTML yang sekarang menjadi pintu masuk tetap dipertahankan sampai migrasi dan uji regresi selesai.

## Aturan arsitektur
- `core/`: autentikasi, inisialisasi Supabase, konfigurasi, pemeriksaan peran, helper bersama. Tidak diduplikasi oleh modul.
- `modules/<nama-fitur>/`: JavaScript, CSS, dan README milik satu fitur.
- `icons/<nama-fitur>/`: ikon/SVG milik fitur terkait; ikon bersama tetap di `icons/shared/`.
- Setiap modul memakai namespace unik, misalnya `MenuiMutasiPenduduk`, ID dengan awalan fitur, dan event listener yang tidak dipasang berulang.
- Hindari variabel global umum. Gunakan IIFE atau ES module dan ekspor API kecil yang terdokumentasi.
- CSS modul harus dibatasi ke root modul, tidak menimpa `body`, `button`, atau selector global kecuali stylesheet bersama.
- Jangan memindahkan atau menghapus file lama sampai dependensi, tautan, service worker, dan semua pemanggil diperiksa.
- Setiap tahap wajib punya backup/commit terpisah, pemeriksaan sintaks, pemeriksaan tautan, serta uji regresi di HP.

## Peta kamar/fitur yang dituju

| Kamar/fitur | Halaman lama (entry point) | Folder tujuan |
|---|---|---|
| Dashboard publik | `index.html` | `modules/home-dashboard/` |
| Login dan profil | `masuk.html`, guard bersama | `modules/auth/` |
| Admin sistem | `admin.html` | `modules/admin/` |
| Kantor desa dan Data KK | `kantor.html` | `modules/desa-kantor/` |
| Mutasi penduduk | `kantor.html` | `modules/mutasi-penduduk/` |
| Kantor kecamatan | `kecamatan.html` | `modules/kecamatan/` |
| Pemerintahan desa | `pemerintah.html` | `modules/pemerintahan/` |
| Surat dan pelacakan | `ajukan-surat.html`, `lacak-surat.html`, `verifikasi-surat.html`, `verifikasi-arsip.html` | `modules/persuratan/` |
| Perhubungan dan tiket | `jadwal-kapal.html`, `operator-perhubungan.html`, `verifikasi-tiket.html`, halaman absensi Perhubungan | `modules/perhubungan/` |
| Polling | `polling.html` | `modules/polling/` |
| Berita | `berita.html` | `modules/berita/` |
| Status 24 jam | `status.html` | `modules/status/` |
| Chat | `messenger.html` | `modules/messenger/` |
| Pasar warga | `jual-beli.html` | `modules/pasar-warga/` |
| Hiburan dan video | `hiburan.html`, `live.html`, `live-hadiah.html` | `modules/hiburan/` |
| Pengaduan | `pengaduan.html` | `modules/pengaduan/` |
| Dukcapil | `dukcapil-kecamatan.html` | `modules/dukcapil/` |
| Laporan | `laporan.html` | `modules/laporan/` |

## Status saat audit
- Sudah ada: `modules/home-dashboard/` dan `modules/mutasi-penduduk/`.
- Banyak halaman lain masih memiliki CSS/JavaScript inline. Belum dipindahkan.
- `kantor.html` adalah halaman besar dan harus dipecah per fitur secara bertahap.
- Pemeriksaan sintaks awal menemukan satu kasus yang perlu ditelusuri pada skrip `jual-beli.html`; jangan anggap halaman itu lulus sebelum diperiksa langsung.
- File lama dengan nama `index. html` (ada spasi) perlu ditelusuri rujukan dan tujuannya sebelum diubah atau dihapus.

## Urutan migrasi aman
1. Inventarisasi dependensi, ID, fungsi, CSS, dan tabel Supabase.
2. Buat modul baru secara terpisah tanpa mengubah perilaku halaman lama.
3. Pindahkan satu fitur, lalu panggil modul baru dari entry point lama.
4. Jalankan pemeriksaan sintaks, ID, link, dan uji peran.
5. Uji HP serta regresi fitur terkait sebelum pindah ke fitur berikutnya.
