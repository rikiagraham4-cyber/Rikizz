# Inventaris Aplikasi, Halaman, Menu, Tupoksi, dan Akses — Menui Digital

Tanggal audit: 31 Desember 2026  
Repository: rikiagraham4-cyber/Rikizz  
Baseline: main @ e667d827c8315ec253a8ac6f30a523c08284715f  
Cakupan: 13 desa, Kelurahan Ulunambo, Kecamatan Menui Kepulauan, Dinas Perhubungan, layanan publik, Admin, dan aplikasi Android.

## 1. Ringkasan struktur yang terverifikasi

Pemeriksaan Git tree recursive selesai tanpa hasil terpotong:

- 501 entri Git tree: 297 file dan 204 direktori.
- 32 halaman HTML di root.
- Satu file legacy bernama index. html (ada spasi) di root; file ini bukan bagian dari 32 halaman HTML normal.
- 13 folder desa.
- 12 desa selain Wawongkolono masing-masing memiliki 1 halaman beranda, 10 halaman jabatan, dan 1 dokumen FLOWCHART-TUPOKSI.md.
- Desa Wawongkolono memiliki halaman beranda dan 8 folder modul khusus.
- Kelurahan Ulunambo memiliki halaman beranda, 6 halaman jabatan, dan flowchart kelurahan.
- Belum ditemukan folder kecamatan/ atau dinas-perhubungan/ khusus.
- 15 file migration SQL berada di supabase/migrations/.
- Modul bersama berada di modules/; aplikasi Android berada di app/; auditor AI berada di ai-pengawas-menui/; workflow GitHub berada di .github/workflows/.

Root README.md tidak ditemukan pada baseline ini. Peta arsitektur umum saat ini berada di modules/README.md.

### Wilayah

| Jenis | Nama | Folder |
|---|---|---|
| Desa | Buranga | desa/buranga/ |
| Desa | Kofalagadi | desa/kofalagadi/ |
| Desa | Morompaitonga | desa/morompaitonga/ |
| Desa | Ngapaea | desa/ngapaea/ |
| Desa | Padalaa | desa/padalaa/ |
| Desa | Padei Darat | desa/padei-darat/ |
| Desa | Padei Laut | desa/padei-laut/ |
| Desa | Samarengga | desa/samarengga/ |
| Desa | Tafagapi | desa/tafagapi/ |
| Desa | Terebino | desa/terebino/ |
| Desa | Torukuno | desa/torukuno/ |
| Desa | Ulunipa | desa/ulunipa/ |
| Desa | Wawongkolono | desa/wawongkolono/ |
| Kelurahan | Ulunambo | kelurahan/ulunambo/ |
| Kecamatan | Menui Kepulauan | belum ada folder khusus; entry point kecamatan.html |
| Unit | Dinas Perhubungan | belum ada folder khusus; halaman operasional masih di root |

### Definisi status

- Kode/halaman tersedia: file atau komponen ada; belum berarti lulus operasional.
- Shell statis: tujuan, alur, dan tautan tersedia; belum memiliki proses data mandiri.
- Terhubung ke portal pusat: navigasi membuka panel di kantor.html; backend tetap milik portal pusat.
- Placeholder/redirect: belum menyediakan fitur kerja mandiri.
- Draft PR: perubahan berada di branch dan belum menjadi bagian main.
- Belum diuji: browser, akun nyata, JWT/RLS, atau integrasi data belum dibuktikan dalam audit ini.

## 2. Inventaris 32 halaman HTML root

Kolom status membedakan kode yang ditemukan dari fitur yang telah diuji. Navigasi dan komponen UI di bawah diambil dari judul, heading, elemen form, tombol, tautan, dan skrip yang ditemukan pada sumber main.

| Halaman | Tujuan, navigasi, komponen UI, dan fitur | Integrasi data yang terdeteksi | Hak akses dan status |
|---|---|---|---|
| index.html | Beranda Menui; navigasi publik, pencarian, profil, pengumuman, dan kartu Asisten AI Kesehatan Menui. Modul AI menyediakan chat teks/suara, jawaban audio, skrining gejala lokal, dan pratinjau kamera lokal. | menui_social_status_views, messenger_profiles, menui_social_statuses; Edge Function `menui-gemini-health` untuk chat Gemini (bukan tabel). | Publik. Profil tetap milik akun sendiri. Pertanyaan kesehatan dikirim ke Gemini; jangan mengirim identitas pribadi. Fungsi aktif tetapi `verify_jwt=false`; rate limit server-side belum ditemukan pada source. Browser nyata belum diuji. modules/public-home tetap shell terpisah dan belum menjadi entry point utama menurut README. |
| ai-pelayanan.html | Asisten informasi publik tanpa login; navigasi ke pengajuan surat, pelacakan, pengaduan, jadwal kapal, informasi pemerintah, dan Dukcapil. UI: log percakapan, textarea 1.200 karakter, tombol kirim/percakapan baru, status, peringatan privasi, serta tautan cepat layanan. | Memanggil Supabase Edge Function `menui-gemini-public-service`; secret `GEMINI_API_KEY` dibaca di server; fungsi memanggil Gemini `gemini-helium`. Halaman tidak menulis riwayat chat ke tabel; riwayat berada di memori browser. | Publik. Filter data pribadi ada di browser dan server; payload dibatasi 16 KB, maksimal 8 pesan dan 1.200 karakter per pesan. Rate limit memakai `Map` in-memory per IP (8 request/10 menit per instance), bukan kuota bersama/durable; CORS hanya menolak origin asing bila header Origin ada. Status: kode tersedia; browser dan request live belum diuji. |
| masuk.html | Pintu login/registrasi; tab masuk/daftar, form identitas, kata sandi, status autentikasi. | Supabase Auth client; tidak ditemukan query tabel langsung pada file. | Pengguna publik membuat/mengakses akun sendiri. Role internal tidak boleh ditetapkan dari input pendaftaran. Uji email/OTP dan pemulihan akun belum dilakukan. |
| admin.html | Konsol Admin; dashboard, pengguna aktif, pengelolaan akun, kantor kecamatan, 14 wilayah, polling, pengaduan, arsip, dan menu Admin. | office_staff, office_villages, menui_posts, menui_aspirations, menui_ticket_fares, menui_payment_accounts; RPC admin_get_poll_visitor_stats, admin_get_district_office_overview, admin_get_complaints, admin_get_agency_complaint_report, admin_assign_complaint, admin_update_complaint, admin_get_menui_votes, dan RPC admin lain. | Hanya Admin terverifikasi. Akun Admin harus tetap terlindungi. Akses arsip privat perlu RLS dan Storage. Uji browser Admin belum dilakukan dalam audit ini. |
| kantor.html | Portal internal pusat untuk akun desa dan kecamatan; login petugas, pemilih ruang jabatan, dashboard, tab penduduk/KK/mutasi/surat/tugas/agenda/arsip/keuangan/absensi/program/laporan. File monolitik besar dengan banyak form dan kontrol; perubahan terbaru menambah akses absensi pribadi untuk beberapa role Torukuno dan role Kecamatan. | office_staff, office_villages, office_residents, office_households, office_resident_identity, office_resident_mutations, office_letters, office_correspondence, office_tasks, office_activities, office_village_programs, office_village_program_finance, office_village_budgets, office_finance_entries, office_finance_requests, office_attendance_records, office_payroll_slips, office_village_field_reports, office_village_service_reports, office_agency_records, dan tabel terkait; puluhan RPC office_* dan district_*. | Internal. Akun aktif, role, scope, user_id, village_id, serta RLS harus cocok. village_id berasal dari profil sesi terverifikasi, bukan query URL. Risiko utama: coupling tinggi karena banyak modul berbagi satu file. |
| pemerintah.html | Pusat informasi pemerintahan; tautan Kantor Camat, desa, Dukcapil, pengaduan, surat, polling, dan jadwal kapal; kartu layanan dan daftar wilayah. | Tidak ada query Supabase langsung yang ditemukan; konten/tautan statis. | Publik; hanya informasi yang boleh diumumkan. Tidak menerbitkan keputusan resmi atau data pribadi. |
| kecamatan.html | Entry point Kecamatan; halaman singkat lalu redirect ke kantor.html?portal=kecamatan. | Tidak ada query langsung. Fitur internal ditangani kantor.html. | Redirect saja, bukan dashboard mandiri. Validasi scope_type=kecamatan wajib di portal pusat. |
| dukcapil-kecamatan.html | Informasi layanan administrasi kependudukan; kartu informasi dan tautan kembali. | Tidak ada koneksi data. | Placeholder aman: halaman menyatakan portal resmi belum ditautkan dan tidak menerima NIK/KK/foto. Jangan aktifkan upload sebelum alur resmi dan hak akses ditetapkan. |
| ajukan-surat.html | Form pengajuan surat publik; pilih desa, nama, jenis, tujuan, dan konfirmasi; tautan pelacakan. | RPC submit_public_office_letter. | Warga mengirim permohonan; RPC harus memvalidasi input, pembatasan laju, desa, dan minimisasi data. Petugas memproses melalui portal internal. |
| lacak-surat.html | Form kode pelacakan dan ringkasan status permohonan. | RPC track_office_letter. | Publik hanya dengan kode pelacakan; respons harus minimal dan tidak membocorkan identitas/dokumen. Proteksi percobaan kode perlu diuji. |
| cetak-surat.html | Mengambil surat selesai, menyusun format surat resmi, QR/verifikasi, dan tombol cetak. | office_letters dan office_villages. | Harus memverifikasi status Selesai, desa, dan hak pemohon/petugas sebelum menampilkan isi. ID surat di URL tidak boleh menjadi satu-satunya kontrol. Uji cetak dan RLS belum dilakukan. |
| verifikasi-surat.html | Pemeriksaan keaslian surat dari kode/QR; area status dan hasil. | RPC verify_office_letter. | Dapat dibuka publik hanya untuk metadata verifikasi minimum; jangan mengembalikan NIK, KK, alamat lengkap, atau lampiran privat. |
| verifikasi-arsip.html | Pemeriksaan keaslian dokumen arsip; area hasil verifikasi. | RPC verify_office_archive. | Publik hanya menerima status dan metadata minimum; file privat tidak boleh menjadi URL publik. |
| pengaduan.html | Form kirim dan lacak pengaduan; kategori, lokasi, uraian, kontak, dan hasil pelacakan. | RPC submit_public_complaint dan track_public_complaint. | Warga mengirim; petugas/camat yang berwenang menangani lewat RPC. Lindungi identitas pelapor, batasi akses lintas instansi, dan uji rate limit. |
| laporan.html | Halaman rekap suara polling. | Tidak ada query langsung. | Sengaja dibatasi/nonaktif untuk publik; data mentah hanya untuk pengelola berwenang. Jangan mengaktifkan ekspor publik berisi identitas responden. |
| polling.html | Portal polling dan layanan terpadu; menu pengunjung, surat, aspirasi, polling seismik, statistik publik, transportasi/tiket dan pintasan admin/operator. | menui_posts, menui_aspirations, menui_ticket_fares, menui_payment_accounts, menui_port_operator_submissions; RPC record_poll_visitor, submit_menui_aspiration, track_menui_aspiration, get_public_office_villages, submit_public_office_letter, track_public_office_letter, get_menui_seismic_vote_totals, submit_menui_seismic_vote, get_menui_public_village_stats, get_menui_public_reasons, get_menui_taken_seats. | Campuran publik, petugas, dan Admin; perlu pemisahan komponen serta pemeriksaan RLS per operasi. Halaman besar dan memiliki banyak tanggung jawab; jangan memperluas tanpa pemecahan modular. |
| polling_seismik_3d_menui (3).html | Form polling seismik lama; NIK, nama, desa, pilihan, alasan, dan tombol kirim. | Tidak ada Supabase/RPC; kode hanya menampilkan alert dan menyatakan database belum terhubung. | Legacy lokal, bukan polling aktif. Mengumpulkan NIK tanpa penyimpanan/kontrak privasi yang jelas; jangan dipakai untuk pengumpulan data nyata. |
| berita.html | Publikasi dan pencarian berita; form berita warga, kategori, judul, isi, foto, daftar berita, tautan sumber luar. | menui_posts dan bucket menui-media. | Publik membaca; akun terverifikasi mengirim. Perlu moderasi, validasi media, audit penulis, dan RLS. |
| hiburan.html | Kumpulan hiburan, pencarian YouTube, feed video pendek dan unggah media. | menui_social_posts, messenger_profiles, bucket menui-media. | Publik membaca; unggah oleh akun yang sah; moderasi konten dan batas file harus diuji. |
| status.html | Cerita/status 24 jam; unggah media, keterangan, daftar story. | menui_social_statuses, messenger_profiles, bucket menui-media. | Pengguna mengelola status sendiri; visibilitas dan masa berlaku perlu dipastikan oleh backend/RLS. |
| messenger.html | Pesan privat; login/OTP, daftar percakapan, pesan, blokir, laporan pengguna. | messenger_profiles, messenger_conversation_members, messenger_conversations, messenger_messages, messenger_user_blocks, messenger_reports. | Pesan hanya untuk anggota percakapan yang sah; blokir/laporan dan penyimpanan nomor telepon perlu perlindungan. Uji OTP, membership, dan RLS wajib. |
| jual-beli.html | Pasar warga; form iklan, pencarian barang, kategori, harga, kondisi, profil penjual. | messenger_profiles, menui_marketplace_listings, bucket menui-media. | Publik membaca; pemilik listing mengelola listing sendiri. Belum ada bukti escrow/pembayaran aman; jangan menjanjikan transaksi terlindungi di luar fitur yang tersedia. |
| live.html | Ruang siaran langsung; daftar sesi, persiapan penyiar, kamera, komentar, metode dukungan. | menui_live_sessions, messenger_profiles, menui_live_comments, menui_live_support_methods. | Akun penyiar/pemirsa sesuai hak. Infrastruktur relay/streaming, moderasi real-time, dan izin kamera perlu diuji terpisah. |
| live-hadiah.html | Katalog hadiah, saldo/dompet, riwayat transaksi dan pendapatan penyiar. | menui_live_gifts, menui_live_wallets, menui_live_gift_transactions. | Fitur finansial berisiko tinggi; saldo dan transaksi wajib server-authoritative, tidak boleh dipercayai dari browser. Penyelesaian pembayaran dan rekonsiliasi perlu audit. |
| video-menui.html | Feed video, unggah MP4/WebM, dialog komentar, refresh. Menggunakan modul JS/CSS khusus. | modules/video-menui/video-menui.js menggunakan menui_social_posts, menui_social_likes, menui_social_comments, bucket menui-media. | Publik membaca; akun login mengunggah/berinteraksi. Batas durasi 30 menit harus diverifikasi pada file/metadata server, bukan hanya UI. |
| jadwal-kapal.html | Daftar jadwal/pengumuman kapal dan PDF. | menui_public_schedules dan bucket menui-public-schedules. | Publik membaca; operator berwenang menerbitkan jadwal. Validasi file, versi, tanggal keberangkatan, dan arsip perlu diuji. |
| operator-perhubungan.html | Ruang operasional Dishub; manajemen karyawan, absensi GPS, rekap, kapal, pergerakan kapal, tiket, pembayaran, dan scan. | office_staff, menui_ship_movements, menui_transport_sailings, menui_ticket_orders, menui-ticket-payment-proofs, menui_ticket_scan_logs, menui_transport_vessels, menui-public-schedules, menui_public_schedules, menui_ship_gps_locations, menui_transport_employees, menui_transport_attendance, menui_port_operator_submissions; RPC reject_menui_ticket_payment, confirm_menui_ticket_payment, cancel_menui_ticket_order, redeem_menui_ticket. | Operator Dishub sesuai penugasan. Tiket dan pembayaran harus divalidasi server; operator tidak boleh mengubah data akun Admin atau data desa. |
| kepala-dinas-perhubungan.html | Dashboard pimpinan Dishub; login, registrasi yang tersedia di halaman, filter laporan, rekap absensi. | office_staff, menui_transport_employees, menui_transport_attendance. | Kepala Dinas hanya melihat data unit Dishub dan rekap yang sah. Self-registration/penetapan role perlu diperiksa agar tidak bisa menaikkan hak sendiri. |
| absensi-perhubungan.html | Login pegawai, absensi hari ini, riwayat kehadiran. | menui_transport_employees, menui_transport_attendance; RPC menui_transport_mark_attendance. | Pegawai hanya melihat/mencatat absensi sendiri; validasi GPS/foto dan pencegahan pemalsuan perlu uji perangkat. |
| admin-absensi-perhubungan.html | Login pengelola, daftar pegawai, pembuatan akun pegawai. | office_staff dan menui_transport_employees. | Admin/pejabat pengelola yang diizinkan saja. Periksa agar tidak membuka pembuatan role istimewa atau akun lintas unit. |
| daftar-absensi-perhubungan.html | Formulir pendaftaran pegawai dengan nama, nomor, kode, email, kata sandi, konfirmasi. | Tidak ditemukan pemanggilan tabel/RPC langsung pada file. | Belum terbukti menyimpan data; jangan menyatakan registrasi aktif. Perlu penetapan siapa yang menyetujui dan mengaktifkan akun. |
| verifikasi-tiket.html | Verifikasi QR/kode tiket dan tampilkan rute, tanggal, penumpang, kursi. | RPC verify_menui_ticket. | Pemindai/operator terautentikasi untuk data lengkap; verifikasi publik hanya boleh mengembalikan status minimum. Cegah replay dan tiket ganda di server. |

### File legacy tambahan: index. html

File dengan spasi pada nama ini adalah form polling lama yang meminta NIK, nama, desa, pilihan, dan alasan. Kode menyatakan Supabase belum dihubungkan dan tidak menyimpan suara. Status: legacy tidak terhubung. Jangan menghapus sebelum referensi tautan diperiksa; jangan digunakan untuk pengumpulan data nyata karena NIK tidak diperlukan untuk demo lokal ini.

## 3. Inventaris halaman jabatan 12 desa selain Wawongkolono

Setiap desa berikut memiliki halaman beranda dan 10 halaman jabatan statis. Semua 10 halaman mengarahkan ke kantor.html dengan parameter desa dan jabatan. Parameter tersebut hanya memilih konteks tampilan, bukan bukti otorisasi.

Desa yang memakai pola ini: Buranga, Kofalagadi, Morompaitonga, Ngapaea, Padalaa, Padei Darat, Padei Laut, Samarengga, Tafagapi, Terebino, Torukuno, dan Ulunipa. Pada Torukuno, selain 10 halaman role yang tetap menjadi entry point, sudah ada modul khusus Kepala Desa berupa `kepala-desa.js` dan CSS serta flowchart 18 area tugas; keberadaan modul ini belum membuktikan seluruh alur backend lulus uji.

### Komponen standar pada 120 halaman jabatan

- Navigasi kembali ke halaman desa.
- Judul jabatan dan nama desa.
- Deskripsi tupoksi.
- Tiga langkah alur kerja: pemeriksaan, pelaksanaan, verifikasi/tindak lanjut.
- Tombol menuju portal pusat dengan desa dan jabatan sebagai parameter konteks.
- Catatan bahwa login dan penugasan tetap diverifikasi oleh sistem pusat.

### Peta peran, menu, dan kontrak data

| Halaman jabatan | Tujuan dan fitur yang harus disediakan | Data/integrasi yang direncanakan | Akses dan status saat audit |
|---|---|---|---|
| Kepala Desa | Ringkasan agregat; persetujuan surat; pengawasan pembangunan, layanan, mutasi, anggaran, laporan dusun; disposisi sesuai kewenangan. | office_villages, office_activities, office_letters, office_village_programs, office_village_field_reports, ringkasan agregat. | Hanya role kepala_desa aktif untuk satu village_id; tanpa NIK/KK mentah. Halaman saat ini shell statis. |
| Sekretaris Desa | Administrasi surat, agenda, disposisi, arsip, verifikasi berkas, koordinasi perangkat, pemantauan tugas. | office_letters, office_correspondence, office_agendas/agenda RPC yang tersedia, office_tasks, office_documents, office_residents/households sesuai RLS. | Role sekretaris_desa pada village_id sendiri; input induk penduduk tetap Operator. Shell statis di 12 desa. |
| Operator Desa | Pendataan penduduk/KK, mutasi, surat, arsip, laporan dan rekap administratif. | office_residents, office_households, office_resident_identity, office_resident_mutations, office_letters, office_documents/archives. | Role operator_desa aktif pada village_id sendiri; tidak menyetujui surat atau pengeluaran. Shell statis. |
| Bendahara Desa | Buku kas, APBDes/DD/ADD, pemasukan/pengeluaran, bukti, pajak, rekonsiliasi dan laporan. | office_village_budgets, office_finance_entries, office_finance_requests, office_payroll_slips dan RPC keuangan yang tersedia. | Role bendahara_desa pada village_id sendiri; pengeluaran mengikuti persetujuan Kepala Desa. Shell statis. |
| Kaur Desa | Pelaksanaan urusan administrasi sesuai bidang, dokumen, jadwal, bukti, dan laporan. | office_tasks, office_documents, office_activities, tabel bidang yang sudah disahkan. | Role kaur_desa dan penugasan desa; hak tulis hanya pada bidang/aksi yang diizinkan. Shell statis. |
| Kasi Desa | Pelaksanaan bidang, target kegiatan, koordinasi, progres, kendala dan dokumentasi. | office_activities, office_tasks, office_village_programs dan evidence sesuai hak. | Role kasi_desa pada desa sendiri; tidak mengambil alih persetujuan pimpinan/keuangan. Shell statis. |
| Kepala Dusun | Laporan warga/lingkungan, pendataan awal, kegiatan dusun, agenda dan tindak lanjut. | office_residents hanya kolom yang diizinkan dan dibatasi dusun; office_village_field_reports; office_activities read-only. | Role kepala_dusun, scope dusun, village_id dan dusun dari profil sesi. Shell statis. |
| BPD | Aspirasi, musyawarah, pembahasan peraturan, pengawasan program/APBDes, dokumentasi dan rekomendasi. | office_village_programs, office_village_program_finance read-only, field reports, aspirasi dan agenda bila kontrak data disahkan. | Role bpd pada village_id sendiri; bukan pembukuan Bendahara atau pengelola NIK. Shell statis. |
| RT/RW | Pencatatan permintaan lingkungan, pengantar/laporan terbatas dan penerusan ke dusun/desa. | Tabel pengajuan/laporan wilayah khusus setelah skema dan RLS disahkan. | Role rt_rw dengan batas RT/RW yang ditugaskan; tidak boleh membaca seluruh penduduk desa. Shell statis. |
| Staf Desa | Daftar tugas, SOP, unggah bukti, progres, dan laporan sesuai penugasan. | office_tasks, office_documents, office_attendance_records sesuai kebijakan. | Role staf_desa aktif dan penugasan spesifik; bukan akses umum seluruh modul. Shell statis. |

### Status aktual 12 desa

- Masing-masing memiliki 10 file index.html jabatan dan satu FLOWCHART-TUPOKSI.md.
- File jabatan yang diperiksa adalah halaman statis; tidak ada form atau tombol aksi bisnis di halaman contoh Buranga.
- Tidak ditemukan file JS/CSS khusus untuk 10 role di 12 desa tersebut, kecuali folder Kepala Desa Torukuno memiliki file JS/CSS tambahan yang perlu diaudit terpisah.
- Flowchart tersedia, tetapi pola diagram dasarnya masih berulang. Setiap alur perlu dirinci sesuai peran sebelum fitur backend dibuat.
- Login tetap menuju kantor.html; uji bahwa query parameter tidak bisa mengubah role/village_id belum dilakukan.

## 4. Desa Wawongkolono — prioritas implementasi pertama

Wawongkolono memiliki folder khusus dengan config tampilan desa, aset, halaman beranda, dan 8 folder modul. Modul harus tetap terpisah; auth, Supabase client, profile, village_id, dan RLS tetap dikelola portal pusat.

| Modul | Tujuan, UI, dan fitur | Data dan hak akses | Status |
|---|---|---|---|
| Kepala Desa | 7 ruang: ringkasan penduduk, ringkasan keluarga, pengawasan mutasi, persetujuan surat, surat masuk/keluar & disposisi, pengawasan pelayanan, laporan dusun/lingkungan. UI ringkasan agregat, filter, status, catatan review, ekspor. | office_residents/households untuk agregat; office_resident_mutations; office_letters; office_correspondence; office_village_service_reports; office_village_field_reports. Role kepala_desa, scope desa, village_id sesi. Identitas NIK/KK mentah tidak boleh tampil. | JS/CSS/README dan spesifikasi tersedia di main. Dokumen audit mencatat uji sintaks/SQL simulasi; login browser, JWT, HP/laptop, dan regresi belum lulus. |
| Sekretaris Desa | 15 tab pusat: residents, households, letters, correspondence, tasks, agendas, circulars, mutations, serviceMonitor, fieldReports, officeAttendance, activities, archive, reports, evaluations. Termasuk kartu penduduk baca-saja untuk pemeriksaan. | office_residents, office_households, office_resident_identity tersamar sesuai policy, office_letters, office_tasks, office_activities, office_documents, office_attendance_records, mutasi dan laporan. Role sekretaris_desa; village_id sesi. Operator tetap menginput data induk. | JS/CSS dan submodul penduduk tersedia. Integrasi menggunakan panel pusat; uji operasional semua 15 tab belum dibuktikan pada audit ini. |
| Operator Desa | Pendataan penduduk/KK, mutasi, pelayanan surat, surat masuk/keluar, arsip, dusun/RT/RW, kegiatan, laporan, upload/unduh, absensi, tugas Sekdes. | office_residents, office_households, office_resident_identity, office_resident_mutations, office_letters, office_documents, office_tasks, office_activities. Role operator_desa; village_id dari profil sesi. Operator tidak menyetujui surat/keuangan. | JS/CSS/README ada di main. PR #91 mengusulkan dashboard 10 menu terpisah, tetapi belum digabung; menu pada PR tidak boleh diklaim sebagai perilaku main. |
| Bendahara Desa | Buku Kas Umum, Buku Pembantu Bank, APBDes/pengajuan/pembayaran, laporan, bukti transaksi, arsip, absensi dan tugas. | office_village_budgets, office_finance_entries, office_finance_requests, office_payroll_slips. Role bendahara_desa; village_id sesi. Pengeluaran: Bendahara ajukan → Kepala Desa setujui → Bendahara bayar. | JS/CSS/README ada di main. PR #67 mengusulkan dashboard 7 menu, masih draft dan belum digabung. Uji transaksi akun nyata belum ada. |
| BPD | Aspirasi, laporan dusun, pengawasan program dan realisasi anggaran, bukti pembangunan, laporan kinerja, arsip dan absensi anggota. | Program dan keuangan untuk pengawasan baca/pantau; laporan dusun dan dokumen sesuai RLS. Role bpd pada village_id sendiri; tanpa pembukuan Bendahara atau edit data induk. | JS/CSS/README ada di main. PR #78 masih draft; PR #108 membuka 11 kartu dengan catatan 10 kartu tersimpan hanya sementara dalam sesi browser, bukan server. Jangan klaim penyimpanan permanen. |
| Kepala Dusun | Data warga sesuai dusun, laporan lingkungan, kegiatan, agenda, instruksi, absensi pribadi. | office_residents dan office_village_field_reports dengan filter dusun sesi; office_activities read-only; agenda/circulars sesuai policy. Role kepala_dusun, scope dusun, village_id dan dusun wajib dari profil. | JS/CSS/README ada di main. PR #95 mengusulkan 6 panel dan 2 menu nonaktif; PR tersebut tertinggal 25 commit dan saat audit tidak mergeable. Uji JWT dusun belum dilakukan. |
| Mutasi Penduduk | Masuk, keluar, pindah, perubahan, kematian, dokumen, status, riwayat, pencarian dan pemeriksaan duplikasi. | office_residents, office_households, office_resident_identity, office_resident_mutations, office_resident_mutation_files, office_resident_mutation_events; RPC office_review_resident_mutation dan office_decide_resident_mutation. Role Operator/Sekdes sesuai operasi; village_id sesi; tanpa hapus permanen. | JS/CSS lokal dan modul bersama tersedia. Perlu uji setiap status, duplikasi, dokumen privat, dan RLS lintas desa. |
| Kegiatan Desa | Rencana kegiatan, tujuan, PIC, target tanggal, progres, bukti, kendala, pemeriksaan, persetujuan dan evaluasi. | office_activities dan office_activity_evidence; status workflow dan storage privat sesuai migration di repository. Akses mengikuti role pelaksana/pemeriksa dan village_id. | JS/CSS tersedia; migration SQL ada di repo. Keberadaan migration di Git bukan bukti telah diterapkan di produksi. Uji akun dan storage belum dilakukan pada audit ini. |

### Ketentuan modul Wawongkolono

- Semua modul hanya boleh dipanggil setelah portal pusat memverifikasi user_id, akun aktif, role, scope_type, village_id, dan bila relevan dusun.
- Parameter URL hanya boleh memilih tampilan awal; bukan sumber otorisasi.
- Tidak ada modul yang boleh membuat client Supabase atau autentikasi kedua.
- RLS tetap menjadi penjaga utama setiap SELECT/INSERT/UPDATE/DELETE/RPC/Storage.
- Data penduduk tidak dihapus permanen; gunakan status, arsip, dan audit trail.
- Data keuangan hanya dapat diakses peran yang berwenang; BPD dan Kepala Desa tidak boleh mendapatkan detail gaji pribadi yang tidak sesuai tupoksi.
- Fitur yang hanya mengubah state lokal browser tidak boleh disebut tersimpan permanen.

## 5. Kelurahan Ulunambo

Kelurahan Ulunambo adalah kelurahan, bukan desa. Folder kelurahan/ulunambo/ memiliki 6 halaman jabatan statis dan satu flowchart. Area Ulunambo dimodelkan sebagai area/rayon, bukan pin gedung.

| Halaman jabatan | Tujuan, UI dan fitur yang harus dibangun | Integrasi dan akses | Status |
|---|---|---|---|
| Lurah | Ringkasan layanan, keputusan, koordinasi, pengawasan, arahan dan tindak lanjut. | Data hanya untuk scope kelurahan dan akun lurah terverifikasi; tidak memakai role kepala_desa. | Shell statis; login belum diaktifkan. |
| Sekretaris Kelurahan | Administrasi, surat, agenda, disposisi, arsip dan koordinasi staf. | Data surat/tugas/agenda dengan scope kelurahan; role sekretaris_kelurahan. | Shell statis; login belum diaktifkan. |
| Operator Kelurahan | Registrasi layanan, data administrasi, arsip dan rekap. | Data layanan kelurahan; role operator_kelurahan. | Shell statis; login belum diaktifkan. |
| Pengelola Keuangan | Anggaran/operasional, pencatatan, bukti dan laporan sesuai kewenangan. | Data keuangan kelurahan terpisah; role pengelola_keuangan. | Shell statis; login belum diaktifkan. |
| Seksi Pemerintahan | Administrasi pemerintahan, kewilayahan, koordinasi dan laporan. | Data pemerintahan kelurahan; role seksi_pemerintahan. | Shell statis; login belum diaktifkan. |
| Staf Kelurahan | Tugas, SOP, dokumen, bukti dan progres sesuai penugasan. | Data tugas dan dokumen sesuai role dan penugasan. | Shell statis; login belum diaktifkan. |

README Ulunambo menyatakan portal pusat belum memvalidasi role dan scope kelurahan secara terpisah. Tidak ada BPD atau Kepala Dusun pada struktur kelurahan. Jangan arahkan akun kelurahan ke pemilih jabatan desa sampai scope dan policy khusus tersedia.

## 6. Kecamatan Menui Kepulauan

Belum ada folder kecamatan/ khusus. Entry point kecamatan.html hanya redirect ke kantor.html?portal=kecamatan.

Peran kecamatan yang teridentifikasi pada kode pusat mencakup Camat, Sekretaris Kecamatan, Operator Kecamatan, Kepala Seksi Kecamatan, dan Staf Kecamatan. Halaman dan panel kerja masih berada di kantor.html/admin.html. Perubahan main terbaru menyediakan akses absensi pribadi melalui panel `officeAttendance` untuk `operator_kecamatan`, `staf_kecamatan`, dan `kepala_seksi_kecamatan`; ini belum menjadi folder/modul Kecamatan mandiri.

| Halaman/ruang yang dibutuhkan | Tujuan, navigasi dan komponen UI | Data/integrasi | Hak akses dan status |
|---|---|---|---|
| Portal Kecamatan | Dashboard terpisah: ringkasan 14 desa, antrean disposisi, pengawasan program, layanan, agenda, surat, pengaduan dan laporan. | office_staff, office_villages, office_village_programs, office_village_program_finance, office_village_service_reports, office_village_field_reports, office_tasks, office_correspondence; RPC district_* yang sudah ada. | Scope kecamatan dari profil terverifikasi. Ringkasan lintas desa hanya melalui RPC yang memang mengizinkan Camat; jangan membuka tabel identitas warga atau slip gaji pribadi. Saat ini masih panel portal pusat, belum folder/modul mandiri. |
| Camat | Pengawasan agregat, evaluasi, arahan, disposisi dan keputusan tingkat kecamatan. | Ringkasan program/layanan/kehadiran dan evaluasi lintas desa sesuai RPC. | role camat, scope_type kecamatan; tidak memperoleh akses detail keuangan pribadi pegawai. |
| Sekretaris Kecamatan | Administrasi, surat, agenda, disposisi, tugas, dan tindak lanjut. | office_correspondence, office_tasks, agenda/circular RPC, arsip sesuai scope kecamatan. | role sekretaris_kecamatan; penerima/tugas harus ditugaskan oleh pejabat sah. |
| Operator Kecamatan | Input administrasi kecamatan, rekap, dokumen dan layanan yang menjadi kewenangannya. | office_agency_records dan data administrasi kecamatan yang disetujui. | role operator_kecamatan; tidak dapat mengubah data induk desa tanpa kewenangan eksplisit. |
| Kepala Seksi Kecamatan | Monitoring program/bidang, evaluasi, progres dan laporan. | office_village_programs dan laporan yang dibatasi RPC/policy. | role kepala_seksi_kecamatan; hanya bidang yang ditugaskan. |
| Staf Kecamatan | Tugas dan dokumen sesuai penugasan. | office_tasks dan office_documents. | role staf_kecamatan; akses minimum. |

Rancangan implementasi: folder kecamatan/ dengan satu folder per jabatan, satu shell kecamatan, dan JS/CSS per modul. Jangan menyalin seluruh kantor.html atau mengarang district_id/kolom baru sebelum skema yang ada diperiksa.

## 7. Dinas Perhubungan Menui

Belum ada folder dinas-perhubungan/ atau dinas/. Fungsi Dishub saat ini tersebar di halaman root.

| Ruang | Tujuan, navigasi, UI dan fitur | Integrasi data | Hak akses dan status |
|---|---|---|---|
| Kepala Dinas | Dashboard laporan, jadwal, pergerakan kapal, tiket, rekap pegawai/absensi dan keputusan operasional. | office_staff, menui_transport_employees, menui_transport_attendance, menui_transport_sailings, menui_ship_movements. | Kepala Dinas hanya untuk unit Dishub; role/scope harus berasal dari profil terverifikasi. Halaman root tersedia; folder modular belum ada. |
| Operator Dishub | Manajemen kapal, jadwal, penumpang, pesanan tiket, bukti pembayaran, scan QR, GPS kapal, laporan dan pegawai. | menui_transport_vessels, menui_transport_sailings, menui_ship_movements, menui_ticket_orders, menui_ticket_scan_logs, menui_ship_gps_locations, menui_port_operator_submissions, tabel attendance/employee dan RPC tiket. | Operator terautentikasi; hak tulis dibatasi operasi transportasi. Pembayaran dan penukaran tiket harus diputuskan server. |
| Pegawai Dishub | Absensi pribadi, lokasi, bukti foto, dan riwayat. | menui_transport_employees, menui_transport_attendance, RPC menui_transport_mark_attendance. | Hanya data akun sendiri. Validasi GPS, waktu, foto dan anti-spoofing perlu uji perangkat. |
| Admin Absensi Dishub | Daftar pegawai dan aktivasi akun sesuai kewenangan. | office_staff dan menui_transport_employees. | Admin/pejabat pengelola yang sah; tidak boleh menaikkan role atau mengubah akun Admin sistem. |
| Jadwal Publik | Informasi keberangkatan dan PDF. | menui_public_schedules dan storage menui-public-schedules. | Publik baca; operator berwenang menerbitkan. |
| Verifikasi Tiket | QR/kode, status, rute, tanggal dan kursi. | RPC verify_menui_ticket; redeem_menui_ticket di ruang operator. | Data lengkap hanya bagi operator; verifikasi publik minimal. |

Rancangan implementasi: folder dinas-perhubungan/ dengan shell unit, modul kepala-dinas, operator, pegawai/absensi, jadwal, tiket dan arsip. Tetap gunakan tabel/RPC yang telah ada setelah kontraknya diverifikasi; jangan menambah tabel atau mengubah skema produksi pada tahap inventaris.

## 8. Peta modul bersama dan sistem pendukung

| Folder | Fungsi | Status dan catatan |
|---|---|---|
| modules/home-dashboard/ | Dashboard publik dan Asisten AI Kesehatan Menui | `home-dashboard.css`, `home-dashboard-inline.css`, `menui-ai-health.js`, dan `menui-ai-health.css` tersedia; `index.html` memuat CSS/JS AI. Chat memakai Edge Function Gemini, voice memakai Web Speech API, skrining gejala dan kamera preview berjalan di browser. Belum diuji di perangkat nyata. |
| modules/public-home/ | Shell beranda video layar penuh | Folder dan README tersedia; README menyatakan root index.html belum diubah. PR #64 masih draft dan branch-nya 13 commit di depan serta 83 di belakang main; perlu rebase/review sebelum dipertimbangkan. |
| modules/video-menui/ | Feed, suka, komentar dan upload video | JS/CSS tersedia dan dipanggil video-menui.html; memakai menui_social_posts, menui_social_likes, menui_social_comments, menui-media. |
| modules/mutasi-penduduk/ | Alur mutasi penduduk | JS/CSS tersedia dan dipakai portal pusat; tabel/RPC penduduk dan mutasi; uji peran serta dokumen privat wajib. |
| modules/document-tools/ | Utilitas dokumen | JS/CSS tersedia; pustaka/ekspor tidak otomatis berarti setiap kartu sudah berfungsi. |
| modules/admin-security/ | Tampilan audit keamanan Admin | JS/CSS tersedia; data audit dan aksi pemblokiran harus tetap server-side dan hanya Admin. |
| modules/admin-storage/ | Arsip privat Admin | JS/CSS tersedia; bucket menui-admin-vault, admin_storage_files, admin_storage_events dan office_staff. Perubahan akses folder pada PR #113 perlu review khusus. |
| modules/program-followups/ | Tindak lanjut tugas Sekdes | office_tasks dan RPC office_update_task_progress; role sekretaris_desa dan village_id terverifikasi. |

### Asisten AI Kesehatan Menui

- Entry point: kartu pada `index.html`; aset `modules/home-dashboard/menui-ai-health.js` dan `menui-ai-health.css`.
- Tujuan: edukasi kesehatan umum melalui chat teks/suara, jawaban audio, skrining gejala awal berbasis aturan lokal, dan pratinjau kamera lokal. Bukan alat diagnosis.
- Komponen UI: log percakapan, textarea maksimal 2.500 karakter, tombol kirim, mulai/berhenti bicara, pilihan bacakan jawaban, percakapan baru, modal skrining, checklist gejala gula darah/mata, peringatan tanda gawat, pratinjau kamera, dan status akses perangkat.
- Alur data: browser mengirim riwayat chat ke Supabase Edge Function `menui-gemini-health`; fungsi membaca secret server-side `GEMINI_API_KEY`, memanggil Gemini 2.5 Flash, dan meminta Google Search grounding. Sumber HTTPS ditampilkan sebagai tautan. Chat tidak disimpan ke tabel Supabase oleh kode modul yang diperiksa.
- Kamera: memakai `getUserMedia` untuk pratinjau lokal; kode tidak mengambil, menyimpan, mengunggah, atau menganalisis foto.
- Akses: publik tanpa login. Supabase mencatat Edge Function `menui-gemini-health` aktif versi 8 dengan `verify_jwt=false`. CORS mengizinkan origin GitHub Pages, tetapi source menerima request tanpa header Origin; CORS bukan autentikasi.
- Privasi: UI meminta pengguna tidak mengirim NIK/KK, alamat lengkap, kata sandi, atau identitas. Filter di browser hanya pemeriksaan terbatas, bukan jaminan. Isi pertanyaan dikirim ke Google Gemini; kebijakan retensi/penanganan provider belum diverifikasi dalam audit ini.
- Risiko: source fungsi tidak memperlihatkan rate limit, CAPTCHA, atau kuota per pengguna/IP; endpoint publik berisiko disalahgunakan dan menimbulkan biaya. UI menampilkan disclaimer, tetapi belum ada checkbox persetujuan eksplisit sebelum chat dikirim. Jangan menganggap modul lulus operasional sebelum uji browser, error/kuota, dan pengamanan endpoint.
- Status: file JS/CSS dan pemanggilan dari index.html tersedia di main; Edge Function aktif. Uji mikrofon/kamera di HP/laptop, uji end-to-end Gemini, uji abuse/rate limit, dan tinjauan klinis belum dilakukan.

### Asisten AI Pelayanan Masyarakat Menui

- Entry point: `ai-pelayanan.html`; halaman publik tanpa login dengan tautan kembali ke masuk/beranda.
- Tujuan: menjelaskan alur layanan desa/kelurahan/kecamatan, pengajuan dan pelacakan surat, pengaduan, jadwal kapal, serta halaman informasi resmi. AI tidak menerbitkan keputusan atau mengakses status internal.
- UI: chat log, textarea maksimal 1.200 karakter, tombol kirim dan percakapan baru, status proses, peringatan privasi, serta enam tautan layanan cepat.
- Alur data: browser mengirim maksimal delapan pesan ke Edge Function `menui-gemini-public-service`; fungsi membaca `GEMINI_API_KEY` di sisi server dan memanggil endpoint Gemini `gemini-helium:generateContent`. Tidak ditemukan penyimpanan riwayat percakapan ke tabel pada halaman/fungsi yang diperiksa.
- Perlindungan yang ditemukan: batas body 16 KB, maksimal delapan pesan, pemotongan isi pesan hingga 1.200 karakter, pemeriksaan pola NIK/nomor telepon/email/label sensitif, serta retry terbatas untuk 429/503.
- Risiko: rate limit menggunakan `Map` dalam memori per instance; hitungan dapat terpisah/reset ketika instance berubah atau restart. CORS hanya memeriksa origin jika header tersedia; CORS bukan autentikasi. Konfigurasi `verify_jwt` untuk fungsi baru tidak dapat dipastikan dari file konfigurasi karena `supabase/config.toml` tidak ditemukan di main. Jangan menyimpulkan endpoint terlindungi hanya karena browser mengirim publishable key.
- Status: HTML dan Edge Function tersedia di main. Belum dilakukan request Gemini live, uji rate limit multi-instance, uji browser HP/laptop, atau audit retensi provider. Jangan mengirim data pribadi.

### Sistem lain

- ai-pengawas-menui/: 14 file; berisi auditor/koordinator spesialis. Hasil audit AI tidak boleh langsung mengubah data warga, akun, role, RLS, atau produksi.
- app/: proyek Android native awal; workflow android-apk.yml membangun APK melalui workflow manual/perubahan folder app.
- supabase/migrations/: 15 file SQL versi repository. File migration di Git bukan bukti migration sudah diterapkan pada project produksi.
- .github/workflows/: pages.yml, android-apk.yml, menui-ai-worker.yml.
- service-worker.js dan manifest.webmanifest: dukungan PWA.
- icons/: aset ikon bersama yang terdeteksi.

## 9. Peta data dan batas hak akses lintas wilayah

| Domain | Objek data yang terdeteksi | Prinsip akses |
|---|---|---|
| Akun dan penugasan | office_staff, office_villages, Supabase Auth | user_id harus cocok auth.uid(); akun aktif; role dan scope ditetapkan Admin/otoritas sah; URL tidak menjadi sumber role. |
| Penduduk dan KK | office_residents, office_households, office_resident_identity, office_resident_mutations, office_resident_mutation_events | Filter village_id dari profil; identitas penuh hanya petugas yang berwenang; Kepala Dusun dibatasi dusun; tidak hapus permanen. |
| Persuratan dan arsip | office_letters, office_correspondence, office_documents, office-archives | Transisi status server-side; QR verifikasi hanya metadata minimum; file tetap privat dan signed URL berumur pendek. |
| Program dan laporan | office_village_programs, office_village_program_finance, office_village_field_reports, office_village_service_reports, office_activities, office_activity_evidence | Pelaksana input sesuai bidang; Sekdes verifikasi administrasi; Kades memutuskan; BPD mengawasi baca/pantau; Camat memakai ringkasan terotorisasi. |
| Keuangan dan payroll | office_village_budgets, office_finance_entries, office_finance_requests, office_payroll_slips | Bendahara mengelola transaksi; Kepala Desa menyetujui sesuai workflow; Camat tidak melihat slip gaji personal; BPD bukan pembukuan. |
| Absensi | office_attendance_records, menui_transport_employees, menui_transport_attendance | Pegawai hanya miliknya; pimpinan melihat rekap sesuai scope; foto/lokasi disimpan privat. |
| Transportasi dan tiket | menui_transport_vessels, menui_transport_sailings, menui_ship_movements, menui_ticket_orders, menui_ticket_scan_logs, menui_public_schedules, menui_ship_gps_locations | Pisahkan unit Dishub dari data desa; operator hanya tindakan transportasi yang diizinkan; pembayaran/seat/redeem divalidasi server. |
| Sosial dan komunikasi | menui_social_statuses, menui_social_posts, menui_posts, messenger_profiles, messenger_conversations, messenger_conversation_members, messenger_messages, messenger_user_blocks, messenger_reports | Konten publik dimoderasi; pesan privat hanya anggota; profil dan media milik pengguna mengikuti RLS/Storage. |
| LIVE dan marketplace | menui_live_sessions, menui_live_comments, menui_live_support_methods, menui_live_gifts, menui_live_wallets, menui_live_gift_transactions, menui_marketplace_listings | Dompet/transaksi harus server-authoritative; listing dikelola pemilik; jangan menganggap payment gateway aktif tanpa bukti. |

### Aturan isolasi wajib

1. Untuk akun desa, village_id berasal dari profil office_staff yang cocok dengan auth.uid(), role, scope_type=desa, dan is_active=true.
2. Parameter desa/jabatan pada URL hanya boleh memilih tampilan; tidak memberi hak akses.
3. Untuk Kepala Dusun, dusun harus berasal dari penugasan profil yang terverifikasi dan tidak boleh kosong.
4. Akun Kecamatan menggunakan scope_type=kecamatan dan RPC agregat yang diizinkan; jangan memaksa akun kecamatan memakai village_id satu desa.
5. Kelurahan Ulunambo memerlukan scope kelurahan yang terpisah; jangan memetakan role kelurahan ke role desa.
6. Semua operasi baca/tulis/storage wajib diperiksa RLS/RPC; UI guard hanya lapisan tambahan.
7. Jangan menampilkan NIK/KK atau dokumen privat pada halaman publik, ringkasan pimpinan, atau akun yang tidak berwenang.
8. Data warga/keuangan tidak dihapus permanen; gunakan arsip, status, audit trail dan retensi yang disetujui.

## 10. Risiko dan pekerjaan prioritas

### P0 — sebelum aktivasi layanan baru

- File index. html meminta NIK tetapi tidak menyimpan ke database. Tandai legacy dan pastikan tidak ada tautan aktif sebelum dinonaktifkan melalui PR terpisah.
- Pastikan cetak-surat.html tidak mengandalkan ID surat/URL tanpa otorisasi pemohon/petugas.
- Uji RLS untuk data penduduk, KK, identitas, laporan dusun, arsip, dan pesan privat dengan JWT tiap role.
- Tinjau PR #113 secara terpisah: deskripsinya menyatakan migration admin storage telah diterapkan ke Supabase produksi, tetapi hal tersebut tidak diverifikasi pada audit ini. Jangan menganggapnya aman hanya karena PR mergeable; pastikan ada persetujuan pemilik dan bukti migration/audit sebelum tindakan berikutnya.

### P1 — kerangka dan pemisahan modul

- Segarkan halaman jabatan 120 desa dari shell statis menjadi modul JS/CSS terpisah secara bertahap, dimulai setelah baseline Wawongkolono teruji.
- Lengkapi 8 modul Wawongkolono sampai menu, alur, data, hak akses, audit dan pengujian browser benar-benar selesai.
- Buat folder kecamatan/ untuk Camat, Sekretaris Kecamatan, Operator Kecamatan, Kepala Seksi dan Staf.
- Buat folder dinas-perhubungan/ untuk Kepala Dinas, Operator, Pegawai/Absensi, Jadwal dan Tiket.
- Aktifkan Kelurahan Ulunambo hanya setelah scope kelurahan dan policy khusus disetujui serta diuji.
- Pecah kantor.html secara bertahap; jangan mengganti seluruh portal sekaligus.

### P2 — peningkatan publik

- Pastikan batas durasi video 30 menit divalidasi di server/metadata.
- Pisahkan fungsi polling, surat, transportasi, dan aspirasi yang saat ini bercampur pada polling.html.
- Audit OTP/messenger, live streaming, dompet hadiah, dan marketplace sebelum transaksi nyata.
- Pastikan pengumuman, berita dan unggahan memiliki moderasi dan jejak audit.

## 11. Delta audit dan Pull Request — 31 Desember 2026

### Perubahan main sejak baseline inventaris sebelumnya
- Baseline inventaris sebelumnya `41597c2fe371024f45b2c3004becaf0aa11df9fb` berada 16 commit di belakang main yang diperiksa sekarang.
- Main terbaru menambahkan `ai-pelayanan.html` dan Edge Function `supabase/functions/menui-gemini-public-service/index.ts`.
- Main juga memperbarui `index.html`, `kantor.html`, `ajukan-surat.html`, `lacak-surat.html`, `masuk.html`, `menui-auth-guard.js`, `service-worker.js`, serta beberapa modul Wawongkolono.
- Tree saat ini berisi 501 entri: 297 file dan 204 direktori; 32 halaman HTML root, 13 folder desa, 1 folder kelurahan, 120 halaman jabatan desa, dan 6 halaman jabatan kelurahan.
- `kecamatan.html` masih berupa redirect ke `kantor.html?portal=kecamatan`; belum ada folder `kecamatan/`.
- Belum ada folder `dinas-perhubungan/` atau `dinas/`; halaman operasional Dishub tetap tersebar di root.
- File legacy `index. html` (dengan spasi) masih ada dan belum boleh dihapus sebelum referensi tautannya diperiksa.

### Pull Request terbuka yang relevan
Perbandingan branch dilakukan terhadap `main@e667d827c8315ec253a8ac6f30a523c08284715f`. Status diverged berarti branch memiliki commit sendiri dan tertinggal dari main; bukan bukti tes lulus.

| PR | Topik | Status branch saat audit |
|---|---|---|
| #129 | Standarisasi kerangka kartu jabatan desa | Draft; 41 commit di depan, 13 tertinggal; compare menyatakan diverged dan PR tidak mergeable. Diff mencakup kartu bersama serta dokumen audit RLS/APBDes; jangan merge sebelum konflik dan temuan keamanan ditangani. |
| #128 | Draft audit tupoksi AI Pengawas / privasi absensi Kecamatan | Draft; 23 di depan, 13 tertinggal; diverged dan tidak mergeable. Berisi dua rancangan migration SQL dan perubahan frontend; migration belum diterapkan oleh PR ini. |
| #124 | Inventaris Menui dan spesifikasi AI Kesehatan | Draft; 2 di depan, 16 tertinggal; perlu disegarkan. |
| #117 | Inventaris dan spesifikasi Kegiatan Desa | Draft; 2 di depan, 46 tertinggal; perlu disegarkan. |
| #113 | Arsip Admin dan berbagi folder | Open, bukan draft; 6 di depan, 53 tertinggal. Deskripsi PR mengklaim migration produksi; klaim itu tidak diverifikasi dalam audit ini. |
| #108 | Tombol kartu BPD | Open, bukan draft; 1 di depan, 57 tertinggal. Deskripsi menyebut sebagian catatan hanya disimpan sementara di browser, bukan server. |
| #95 | Ruang kerja Kepala Dusun Wawongkolono | Draft; 4 di depan, 71 tertinggal. |
| #91 | Ruang kerja Operator Wawongkolono | Draft; 4 di depan, 74 tertinggal. |
| #78 | Ruang kerja BPD Wawongkolono | Draft; 7 di depan, 86 tertinggal. |
| #67 | Ruang kerja Bendahara Wawongkolono | Draft; 9 di depan, 96 tertinggal. |
| #52 | Inventaris halaman lama | Draft; 3 di depan, 86 tertinggal; tidak lagi menjadi baseline inventaris terbaru. |

Tidak ada PR di atas yang digabung pada pelaksanaan ini. PR #128 dan #129 memuat temuan penting tetapi masih berupa usulan di branch, bukan perubahan produksi.

## 12. Metode dan batas audit terbaru

Pemeriksaan yang dilakukan pada pelaksanaan ini:
- Git tree recursive pada `main@e667d827c8315ec253a8ac6f30a523c08284715f`: 501 entri, 297 file, 204 direktori.
- Daftar 32 halaman HTML root, file legacy `index. html`, 13 folder desa, 1 folder kelurahan, 120 halaman jabatan desa, 6 halaman jabatan kelurahan, 15 migration SQL, 22 file di `modules/`, dan 3 workflow GitHub.
- Pemeriksaan `kecamatan.html`, `kantor.html`, `modules/README.md`, README Ulunambo, dan modul Sekretaris Desa Wawongkolono.
- Pemeriksaan sumber `ai-pelayanan.html` dan Edge Function `menui-gemini-public-service`.
- Pemeriksaan workflow `.github/workflows/menui-ai-worker.yml` dan script `.github/scripts/menui_ai_worker.py`.
- Perbandingan PR #52, #67, #78, #91, #95, #108, #113, #117, #124, #128, dan #129 terhadap main.
- Pemeriksaan log GitHub Actions worker Run #10: secret terdeteksi ada, tetapi langkah pemanggilan OpenAI gagal dengan HTTP 401.

Belum dilakukan:
- Browser end-to-end HP/laptop untuk semua halaman.
- Login akun nyata dan uji JWT/RLS lintas desa/dusun/kelurahan/kecamatan.
- Uji Gemini live, rate limit multi-instance, kamera/mikrofon, GPS, unggah/unduh, cetak/ekspor, pembayaran, tiket, dan live streaming.
- Verifikasi seluruh migration pada project Supabase produksi.

Dokumen ini merupakan inventaris dan rancangan pengembangan. Keberadaan halaman, tab, tabel, RPC, Edge Function, atau draft PR bukan bukti fitur lulus operasional.

Pemeriksaan yang dilakukan:
- Git tree recursive pada main@41597c2fe371024f45b2c3004becaf0aa11df9fb: 497 entri, 295 file, 202 direktori.
- Perbandingan main terbaru dengan baseline inventaris sebelumnya: 30 commit baru; perubahan mencakup modul AI Kesehatan, integrasi Gemini, dan ruang kerja Kepala Desa Torukuno/akses absensi Kecamatan.
- Daftar halaman HTML root dan halaman jabatan desa/kelurahan.
- Pemeriksaan title, heading, form, input, tombol, script, dan tautan pada seluruh 31 halaman root.
- Ekstraksi pemanggilan Supabase .from() dan .rpc() dari halaman root serta modul bersama yang dipilih.
- Pemeriksaan README, flowchart, spesifikasi Kepala Desa Torukuno, konfigurasi Wawongkolono, dan workflow AI worker.
- Pemeriksaan baca-saja Supabase: Edge Function menui-gemini-health aktif versi 8, verify_jwt=false; source diperiksa untuk alur Gemini, CORS, dan pembatasan request.
- Perbandingan status PR dan branch terhadap main.
- Pemeriksaan workflow AI worker Run #9: secret ada, tetapi langkah pemanggilan OpenAI gagal HTTP 401.

Belum dilakukan:
- Browser end-to-end HP/laptop.
- Login akun nyata untuk setiap role.
- JWT/RLS negative tests lintas desa/dusun/kelurahan/kecamatan.
- Uji kamera/GPS, upload/download, cetak/ekspor, pembayaran, tiket, dan live streaming.
- Verifikasi langsung seluruh migration pada project Supabase produksi.

Dokumen ini adalah baseline inventaris dan rancangan kerja, bukan sertifikasi bahwa fitur sudah aktif atau aman operasional.
