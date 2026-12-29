# Badan Permusyawaratan Desa (BPD) — Desa Wawongkolono

Ruang kerja BPD mengikuti fungsi permusyawaratan, penyaluran aspirasi, pembahasan rancangan peraturan desa, dan pengawasan kinerja pemerintah desa serta pelaksanaan APBDes.

## Kelompok menu
- Aspirasi, laporan dusun, dan pengawasan wilayah.
- Pemantauan program, realisasi anggaran, dan bukti pembangunan.
- Evaluasi serta laporan pengawasan.

## Batas kewenangan
BPD mengawasi dan menyampaikan hasil musyawarah/temuan. BPD tidak melakukan pembukuan Bendahara, tidak mengubah data induk penduduk, dan tidak menjalankan pekerjaan teknis pemerintah desa.

## Integrasi dan keamanan
- File JS/CSS terisolasi dengan namespace MenuiWawongkolonobpd.
- Menggunakan panel bersama yang sudah ada; tidak menggandakan autentikasi atau klien Supabase.
- Akses data tetap dibatasi oleh RLS dan profil desa.
- Modul agenda musyawarah dan pembahasan Perdes khusus belum ditandai aktif sebelum tersedia tabel, alur persetujuan, dan kebijakan akses yang sesuai.

## Status
Dashboard jabatan telah disusun. Uji akun BPD asli dan uji akses data tetap diperlukan sebelum dinyatakan lulus operasional.
