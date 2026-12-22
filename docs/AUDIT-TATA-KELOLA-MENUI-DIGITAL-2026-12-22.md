# Audit Tata Kelola Menui Digital
Tanggal pemeriksaan: 22 Desember 2026
Basis pemeriksaan: branch `main`, file publik `index.html`, `admin.html`, `kantor.html`, `service-worker.js`, metadata Supabase, daftar tabel, Edge Functions, dan Supabase Advisors.
Branch audit: `ai/menui-governance-audit-2026-12-22`

## Batas pemeriksaan
Pemeriksaan ini bersifat baca-saja. Tidak ada akun, hak akses, data, tabel, kebijakan RLS, secret, DNS, atau Edge Function yang diubah. Temuan Advisor adalah indikator yang harus ditinjau terhadap kode fungsi dan alur bisnis; bukan bukti otomatis bahwa data telah bocor.

## Ringkasan struktur yang ditemukan
- 48 tabel pada skema `public`; seluruh tabel yang dikembalikan pemeriksaan metadata menunjukkan RLS aktif.
- 14 entri wilayah pada `office_villages`.
- Modul data telah mencakup akun petugas, penduduk/KK, persuratan, korespondensi, keuangan, kegiatan, absensi, kehadiran GPS, pengaduan, agenda, dokumen, tugas, evaluasi, program desa, laporan layanan, laporan dusun, slip gaji, dan permohonan izin.
- Peran yang terdaftar mencakup admin sistem, Camat, Sekretariat/Operator/Staf Kecamatan, Kepala Desa, Sekdes, Operator, Bendahara, BPD, Kepala Dusun, Kaur/Kasi/Staf Desa, RT/RW, serta peran Dinas Perhubungan.
- `menui-ai-chat` terdaftar ACTIVE v1 dengan `verify_jwt=false`. Kode saat ini adalah chatbot informasi polling/seismik, bukan AI pengembang aplikasi. Fungsi memerlukan secret `OPENAI_API_KEY`; keberadaan secret belum diverifikasi. Endpoint menerima permintaan tanpa validasi sesi, CORS wildcard, dan tidak tampak pembatasan biaya/rate limit di kode yang diperiksa.
- `menui-security-monitor` terdaftar ACTIVE v2 dengan `verify_jwt=false`; aksi `snapshot` memvalidasi sesi dan role admin aktif, sedangkan aksi `track` menerima jenis event terbatas tanpa mewajibkan login. Ini harus dipertahankan sebagai pemisahan fungsi telemetri publik dan pembacaan snapshot admin.

## Temuan prioritas keamanan
1. Supabase Advisor melaporkan 20 tabel dengan RLS aktif tetapi tanpa policy. Temuan meliputi tabel pada skema `private` serta beberapa tabel `public` seperti `office_agendas`, `office_attendance_boundaries`, `office_circulars`, `office_circular_receipts`, `office_complaints`, `office_evaluations`, dan `office_presence`. Untuk tabel public, pastikan tidak ada akses API yang tidak sengaja terblokir; untuk tabel private, pastikan akses hanya melalui fungsi server yang memang dirancang.
2. Supabase Advisor melaporkan 19 fungsi SECURITY DEFINER dapat dipanggil role anon dan 60 fungsi dapat dipanggil role authenticated. Jangan melakukan revoke massal. Inventarisasi tiap fungsi, cek isi SQL, validasi role/ownership di dalam fungsi, search_path, dan kebutuhan akses publik sebelum perubahan.
3. Advisor melaporkan 13 kasus beberapa policy permissive untuk role/action yang sama. Tinjau apakah policy memang perlu dipisah atau dapat digabung tanpa mengubah akses yang dimaksud.
4. Fungsi `menui-ai-chat` tidak mewajibkan JWT, menggunakan CORS wildcard, dan tidak menunjukkan rate limit pada kode. Sebelum dipakai sebagai layanan AI internal, wajib menambahkan autentikasi admin aktif, pembatasan request, validasi ukuran input, sanitasi/redaksi data sensitif, kuota biaya, dan pencatatan audit. Jangan pernah menaruh API key di frontend.
5. Fungsi publik `menui-security-monitor.track` harus tetap menerima hanya event allowlist, membatasi ukuran payload, dan dilindungi rate limit. Aksi snapshot wajib tetap mensyaratkan token valid serta `office_staff.is_active=true` dan `role='admin_sistem'`.

## Temuan tata kelola dan pengalaman pengguna
1. `kantor.html` menggabungkan ruang Kecamatan dan Desa dalam satu halaman besar. Perlu audit matriks role → menu → aksi → cakupan data; jangan menyamakan hak Camat, Kepala Desa, Sekdes, Operator, Bendahara, BPD, Kepala Dusun, dan staf.
2. Pisahkan dashboard dan ruang kerja berdasarkan tupoksi. Camat melihat rekap lintas desa dan pengawasan; Kepala Desa memimpin/menyetujui pekerjaan desa; Sekdes mengoordinasikan administrasi, agenda, surat, data kependudukan sesuai kewenangan, dan laporan; Operator menjalankan input teknis; Bendahara mengelola transaksi dan bukti keuangan; BPD menjalankan fungsi pengawasan; Kepala Dusun mengirim laporan dusun; RT/RW mengusulkan data/kejadian sesuai batas penugasan.
3. Hindari menu duplikat, tombol tanpa handler, kartu yang tidak punya data/action, dan tautan menuju halaman yang tidak ada. Buat inventaris seluruh tombol, form, target ID, dan fungsi JavaScript; jalankan pemeriksaan otomatis untuk ID duplikat serta referensi elemen yang tidak ditemukan.
4. Validasi label administrasi wilayah. Ulunambo harus ditampilkan sebagai Kelurahan, bukan Desa. Lingkup portal tetap Menui Kepulauan, termasuk 14 desa/kelurahan yang terdaftar, Kantor Camat, dan Dinas Perhubungan.
5. Modul absensi harus membedakan hadir, terlambat, izin, sakit, cuti, dan tidak hadir; identitas PNS/PPPK/honorer; bukti GPS/foto; jam kerja; koreksi dengan persetujuan; serta rekap atasan sesuai hierarki. Jangan menjadikan titik GPS kantor atau batas wilayah yang belum diverifikasi sebagai bukti final.
6. Slip gaji dan data penduduk adalah data terbatas. Pastikan pegawai hanya melihat slip sendiri, bendahara/pejabat hanya sesuai kewenangan, dan data publik tidak memuat NIK, KK, alamat rinci, atau informasi keuangan personal.
7. Alur surat perlu satu status baku dan audit trail: pengajuan → verifikasi → persetujuan → penomoran → tanda tangan/otorisasi → selesai → unduh/cetak dengan QR/validasi. Tetapkan pemilik langkah dan larangan melompati persetujuan.
8. Setiap modul harus punya pemilik proses, data sumber, status, aksi yang diizinkan, bukti/dokumen, riwayat perubahan, dan laporan.

## Peta pengembangan yang disarankan
### P0 — Pengamanan sebelum fitur AI otomatis
- Audit isi 79 fungsi SECURITY DEFINER yang ditandai Advisor (19 anon + 60 authenticated; bisa ada overlap antar kategori).
- Audit 20 tabel tanpa policy dan 13 kasus policy ganda.
- Amankan `menui-ai-chat`: JWT admin aktif, role check server-side, rate limit, kuota, redaksi PII, CORS terbatas, log penggunaan, dan fail-closed.
- Uji bahwa akun Administrator Sistem tetap ada dan haknya tidak berubah; jangan pernah menghapus/menonaktifkan/mengubah role admin tanpa persetujuan eksplisit.
### P1 — Tata kelola dan matriks hak akses
- Buat matriks per role, instansi, wilayah, dan aksi CRUD/approve/export.
- Uji isolasi data antar desa; Camat mendapat agregat/pengawasan lintas desa, Kepala Desa hanya desa sendiri, Sekdes/Operator/Bendahara sesuai tugas.
- Audit RLS, RPC, Edge Functions, dan UI secara bersamaan; UI hiding bukan pengamanan.
### P2 — Konsistensi alur kerja
- Standarisasi persuratan, disposisi, agenda, tugas, arsip, laporan, pengaduan, program desa, keuangan, absensi, cuti, dan penggajian.
- Buat status, SLA, notifikasi, bukti, audit trail, dan ekspor PDF/Excel yang konsisten.
### P3 — Penyederhanaan antarmuka
- Satu dashboard ringkas per role; menu dikelompokkan menurut pekerjaan harian.
- Hilangkan duplikasi; semua tombol harus memiliki aksi nyata dan pesan sukses/gagal.
- Responsif HP/laptop, aksesibilitas, navigasi kembali, dan status loading/error yang jelas.
### P4 — AI Pengembang Menui
- Ganti chatbot polling menjadi ruang AI admin terpisah atau buat fungsi AI khusus.
- AI membaca inventaris modul, tupoksi, matriks akses, skema, dan hasil tes yang telah disaring; tidak boleh membaca rahasia, password, token, NIK, atau isi data pribadi yang tidak diperlukan.
- AI membuat temuan, usulan, patch pada branch terpisah, dan tes otomatis. Setiap patch harus melalui review dan persetujuan admin sebelum merge/deploy.
- Pekerjaan terjadwal saat admin offline boleh mengaudit dan menyiapkan patch; tidak boleh menerapkan perubahan produksi, migrasi database, perubahan role, atau penghapusan data secara otomatis.

## Kriteria selesai
- Tidak ada tombol mati atau tautan internal rusak pada alur utama.
- Setiap role hanya melihat dan mengubah data sesuai tupoksi dan cakupan wilayahnya.
- Semua RPC/Edge Function memiliki pemeriksaan otorisasi server-side yang sesuai.
- RLS dan policy diverifikasi dengan uji anon, user desa A, user desa B, Camat, Bendahara, dan admin.
- Modul penting memiliki alur ujung-ke-ujung yang diuji, bukan sekadar menu tampil.
- Build/deploy dan tes regresi lulus sebelum perubahan diajukan untuk persetujuan.
