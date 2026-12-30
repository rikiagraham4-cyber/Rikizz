# Audit lanjutan alur tugas Operator Desa — 31 Desember 2026

## Ringkasan

Pemeriksaan langsung terhadap definisi database Supabase menemukan bahwa temuan sebelumnya tentang UPDATE langsung pada `office_tasks` perlu dikoreksi. RLS UPDATE memang mengizinkan penerima tugas memperbarui baris tugasnya dalam cakupan tertentu, tetapi tabel juga memiliki trigger `BEFORE UPDATE` bernama `office_tasks_guard_update` yang memvalidasi perubahan.

Namun trigger tersebut memiliki ketidaksesuaian penting dengan alur tugas desa yang sudah dibuat pada frontend dan RPC.

## Temuan terkonfirmasi

1. Trigger `office_tasks_guard_update` aktif pada setiap UPDATE tabel `public.office_tasks`.
2. RPC `office_update_task_progress(p_id, p_status, p_note)` mengubah baris tugas untuk akun yang ditugaskan.
3. RPC `district_review_staff_task(p_id, p_status, p_note)` mengizinkan pemeriksa Kecamatan (Camat/Sekretaris Kecamatan) maupun Pemerintah Desa (Kepala Desa/Sekretaris Desa) sesuai cakupan.
4. Trigger saat ini hanya mengizinkan jalur pegawai yang ditugaskan jika `scope_type='kecamatan'` dan peran pegawai Kecamatan. Pegawai desa yang ditugaskan akan ditolak oleh trigger.
5. Untuk perubahan oleh orang selain penerima tugas, trigger hanya mengizinkan Camat/Sekretaris Kecamatan. Karena itu, pemeriksaan oleh Kepala Desa/Sekretaris Desa yang sudah diizinkan RPC juga akan ditolak oleh trigger.
6. Akibatnya, alur tugas desa yang tampak tersedia di UI/RPC berpotensi gagal pada saat UPDATE dijalankan. Ini bukan sekadar potensi bypass; trigger justru terlalu membatasi role desa.

## Dampak

- Operator Desa dan perangkat desa lain yang ditugaskan dapat gagal mengirim progres/laporan hasil melalui RPC.
- Kepala Desa/Sekretaris Desa dapat gagal menyetujui atau mengembalikan tugas melalui RPC.
- Alur tugas Kecamatan perlu tetap dipertahankan dan tidak boleh rusak saat memperbaiki alur desa.

## Rancangan perbaikan — belum diterapkan

Perbaikan perlu dilakukan melalui migrasi database yang disetujui, bukan dengan menghapus trigger atau melonggarkan RLS secara umum.

- Jalur penerima tugas: izinkan peran pegawai yang memang dapat menerima tugas pada scope Kecamatan atau Desa, hanya untuk perubahan status progres yang sah; larang perubahan identitas tugas, penerima, pembuat, tenggat, dan kolom pemeriksaan akhir.
- Jalur pemeriksa: izinkan Camat/Sekretaris Kecamatan untuk tugas Kecamatan dan Kepala Desa/Sekretaris Desa untuk tugas pada desa yang sama dengan penerima tugas; wajibkan status awal `Menunggu Pemeriksaan`, keputusan `Selesai` atau `Perlu Perbaikan`, catatan pemeriksaan, identitas pemeriksa, dan waktu pemeriksaan.
- Validasi ulang bahwa penerima tugas dan pemeriksa masih aktif serta berada dalam scope yang sama.
- Pertahankan RLS sebagai lapisan pembatas baris; trigger menjadi validasi transisi kolom/status. Jangan mengandalkan UI saja.
- Tambahkan pengujian database allow/deny untuk operator desa, bendahara/perangkat desa yang ditugaskan, Kepala Desa, Sekretaris Desa, pegawai Kecamatan, akun nonaktif, dan akun dari desa lain.

## Pemeriksaan panel Operator

- Direktori Wilayah Dusun mengambil hanya kolom `dusun,status` dari `office_residents`, difilter berdasarkan `village_id`, lalu menghitung agregat di browser. Tidak mengambil nama/NIK/KK.
- Batas query saat ini 5.000 baris; angka agregat dapat tidak lengkap jika suatu desa memiliki lebih dari 5.000 baris penduduk. Perlu pagination atau agregasi server-side sebelum dianggap final.
- Panel Pemberitahuan Aktivitas adalah ringkasan baca dari tugas akun sendiri dan laporan wilayah desa. Ini bukan notifikasi tersimpan, tidak ada status dibaca, dan tidak ada push notification.
- Pencarian katalog database tidak menemukan tabel publik khusus notifikasi atau master Dusun/RT/RW. Direktori wilayah bukan CRUD master.

## Status perubahan

- Audit ini hanya dokumentasi pada branch pengembangan.
- Tidak ada SQL DDL/DML, perubahan policy, trigger, fungsi, atau data Supabase yang dijalankan.
- Tidak ada perubahan pada `main` atau website produksi.
- Perbaikan database memerlukan persetujuan eksplisit dan pengujian pada lingkungan yang aman sebelum diterapkan.
