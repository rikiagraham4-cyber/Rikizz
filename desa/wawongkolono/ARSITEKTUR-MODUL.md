# Standar Arsitektur Modul Desa — Menui Digital

## Batas folder
Satu desa = satu folder induk. Setiap jabatan/perangkat/fungsi memiliki subfolder sendiri di bawah `desa/<slug-desa>/modules/`. Modul satu desa tidak boleh mengimpor file privat desa lain.

## Modul bersama
Autentikasi, sesi, profil, koneksi Supabase, konfigurasi lingkungan, otorisasi, dan utilitas umum tetap di `core/` atau lapisan bersama yang sudah ada. Jangan menggandakan klien Supabase atau membuat login kedua di setiap modul.

## Kontrak modul
- Nama global, fungsi, CSS class, dan ID harus unik/prefix modul.
- Modul menerima `root`, `profile`, `villageSlug`, `villageId`, dan callback navigasi dari shell pusat.
- Modul tidak boleh mempercayai role atau village ID dari URL.
- Database RLS tetap menjadi penjaga akses utama; pemeriksaan UI bukan keamanan.
- Tidak ada query lintas desa tanpa hak dan kebutuhan yang sah.
- Data penduduk/keuangan tidak ditampilkan pada halaman publik.
- Perubahan data harus menyimpan jejak audit. Data kependudukan tidak dihapus permanen.

## Ruang Wawongkolono
- `kepala-desa/`: pengawasan, keputusan surat, evaluasi layanan dan laporan.
- `sekretaris-desa/`: administrasi pemerintahan, persuratan, agenda, pendataan dan koordinasi.
- `bendahara-desa/`: APBDes, kas, transaksi, bukti, pajak, laporan, absensi khusus bendahara.
- `operator-desa/`: input/pembaruan data dan dukungan administrasi.
- `bpd/`: aspirasi, musyawarah, pembahasan perdes, pengawasan.
- `kepala-dusun/`: pelayanan dan laporan pada wilayah dusun.
- `mutasi-penduduk/`: masuk, keluar, pindah, sementara, kematian, verifikasi dan arsip.
- `kegiatan-desa/`: kegiatan dan dokumentasi desa.

## Alur kerja pengembangan
1. Ubah hanya modul yang sedang dikerjakan.
2. Buat branch dan backup melalui riwayat Git.
3. Periksa diff agar tidak ada file di luar cakupan.
4. Jalankan pemeriksaan sintaks JS dan pemeriksaan tautan aset.
5. Uji akun/role, RLS, fungsi simpan, validasi, dan audit trail.
6. Uji regresi login dan modul lain sebelum merge.
7. Jangan menyebut fitur lulus sebelum uji operasional selesai.

## Status saat ini
Struktur folder Wawongkolono sudah tersedia. Penambahan kerangka menu per jabatan bukan migrasi otomatis seluruh fitur lama dari `kantor.html`. Integrasi dilakukan bertahap; jangan menghapus portal lama sampai semua alur modul baru lulus uji.
