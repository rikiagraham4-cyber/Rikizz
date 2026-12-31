/* Ruang kerja BPD Wawongkolono — kartu berisi tupoksi, alur kerja, dan hasil. */
(function (window) {
  "use strict";
  const MODULE = Object.freeze({
    id: "bpd", village: "wawongkolono", role: "bpd",
    title: "Ruang Kerja Badan Permusyawaratan Desa (BPD)",
    description: "Pusat kerja BPD Desa Wawongkolono untuk menampung aspirasi, bermusyawarah, membahas rancangan peraturan desa, mengawasi pemerintahan dan pembangunan, serta menyusun laporan kelembagaan.",
    groups: [
      { title: "1. Aspirasi dan Musyawarah Masyarakat", items: [
        {
          name: "Penerimaan Aspirasi dan Pengaduan",
          detail: "Ruang penerimaan masukan, usulan, keberatan, dan pengaduan warga Desa Wawongkolono. BPD mencatat pokok persoalan, memeriksa kelengkapan informasi, menjaga kerahasiaan pelapor, serta menyalurkan aspirasi kepada pihak berwenang tanpa mengambil alih pelaksanaan tugas Pemerintah Desa.",
          planned: true,
          output: "Register aspirasi, klasifikasi isu, catatan pemeriksaan, bahan musyawarah, rekomendasi/penyaluran, dan daftar pemantauan tindak lanjut.",
          flow: ["Warga menyampaikan aspirasi atau pengaduan", "BPD menerima dan mencatat informasi awal", "Periksa kelengkapan, lokasi, bukti, dan urgensi", "Kelompokkan bidang serta hindari data pribadi yang tidak perlu", "Bahas dalam forum BPD bila memerlukan kesepakatan", "Salurkan catatan/rekomendasi kepada pihak berwenang", "Pantau tanggapan dan catat perkembangan", "Arsipkan hasil dan tutup pemantauan setelah ada kejelasan"],
          dataFields: ["Tanggal penerimaan dan nomor agenda internal", "Dusun/lokasi kejadian atau wilayah terdampak", "Kategori: pemerintahan, peraturan desa, pembangunan, APBDes, pelayanan, sosial/lingkungan, atau lainnya", "Judul dan uraian aspirasi secara ringkas dan faktual", "Tingkat urgensi serta alasan prioritas", "Bukti pendukung yang relevan (bila ada)", "Nama/kontak pelapor hanya jika diperlukan dan atas persetujuan; jangan mencatat NIK tanpa kebutuhan sah"],
          checklist: ["Informasi dapat dipahami dan tidak mengandung tuduhan yang belum terverifikasi", "Lokasi dan waktu kejadian dicatat jika relevan", "Bukti diberi keterangan sumber dan tanggal", "Aspirasi serupa diperiksa agar tidak dihitung ganda", "Data pribadi dan dokumen sensitif dibatasi aksesnya", "Penerusan mencantumkan tujuan, tanggal, dan pokok permintaan"],
          statuses: ["Diterima", "Perlu dilengkapi", "Dalam pemeriksaan BPD", "Bahan musyawarah", "Disalurkan", "Menunggu tanggapan", "Dipantau", "Selesai dicatat"],
          documents: ["Tanda terima/nomor agenda internal", "Ringkasan aspirasi dan bukti pendukung", "Undangan dan daftar hadir musyawarah (jika ada)", "Notulen atau berita acara", "Surat penyampaian/rekomendasi BPD", "Catatan tanggapan dan pemantauan"]
        },
        {
          name: "Musyawarah dan Penyaluran Aspirasi",
          detail: "Menyiapkan forum musyawarah BPD untuk membahas aspirasi prioritas, menyerap pendapat, menyepakati rumusan rekomendasi, dan menentukan pihak tujuan penyampaian. Musyawarah harus terdokumentasi dan tidak menggantikan keputusan Pemerintah Desa sesuai kewenangannya.",
          planned: true,
          output: "Agenda, bahan rapat, undangan, daftar hadir, notulen, berita acara, rumusan kesepakatan/rekomendasi, surat penyampaian, dan daftar pemantauan.",
          flow: ["Himpun aspirasi yang perlu dibahas bersama", "Tentukan tujuan, agenda, dan bahan musyawarah", "Siapkan undangan dan daftar peserta", "Laksanakan pembahasan serta catat pandangan berbeda", "Rumuskan kesimpulan dan rekomendasi secara jelas", "Buat notulen/berita acara dan verifikasi isinya", "Sampaikan hasil kepada pihak yang berwenang", "Catat tanggapan serta tindak lanjut"],
          dataFields: ["Nomor dan tanggal agenda rapat", "Pokok masalah dan daftar aspirasi yang dibahas", "Tujuan musyawarah dan dasar pembahasan", "Peserta/undangan dan unsur yang diwakili", "Ringkasan pendapat serta perbedaan pandangan", "Kesimpulan, rekomendasi, dan penanggung jawab tindak lanjut", "Batas waktu pemantauan yang disepakati"],
          checklist: ["Undangan dan bahan dibagikan sebelum rapat", "Peserta dan kehadiran dicatat", "Notulen memuat pokok pendapat secara berimbang", "Kesimpulan dibedakan dari usulan yang belum disepakati", "Berita acara diperiksa sebelum disahkan", "Hasil disampaikan kepada pihak tujuan dan diarsipkan"],
          documents: ["Agenda dan bahan musyawarah", "Undangan dan daftar hadir", "Notulen rapat", "Berita acara dan rumusan rekomendasi", "Surat penyampaian hasil", "Daftar tindak lanjut"]
        }
      ]},
      { title: "2. Pembahasan Peraturan dan Keputusan Desa", items: [
        { name: "Pembahasan Rancangan Peraturan Desa", detail: "Pelajari rancangan, telaah substansi dan dampaknya bagi warga, bahas bersama Pemerintah Desa, lalu catat masukan dan hasil pembahasan.", planned: true, output: "Catatan telaah, daftar masukan BPD, berita acara pembahasan, dan hasil kesepakatan sesuai prosedur.", flow: ["Rancangan diterima untuk dibahas", "BPD memeriksa materi dan kelengkapan", "Kaji dampak terhadap masyarakat", "Bahas bersama Pemerintah Desa", "Catat masukan dan kesepakatan", "Dokumentasikan hasil pembahasan"] }
      ]},
      { title: "3. Pengawasan Pemerintahan, Program, dan APBDes", items: [
        { name: "Pengawasan Kinerja Pemerintah Desa", detail: "Pantau penyelenggaraan pemerintahan, periksa mutu pelayanan dan pelaksanaan tugas, kumpulkan bahan klarifikasi, lalu rumuskan rekomendasi BPD. Kartu ini belum dihubungkan ke formulir pengawasan tersendiri.", planned: true, output: "Catatan pengawasan, pertanyaan atau klarifikasi, rekomendasi, dan pemantauan tindak lanjut.", flow: ["Tentukan objek pengawasan", "Kumpulkan laporan dan bukti", "Periksa kesesuaian pelaksanaan", "Minta klarifikasi bila diperlukan", "Susun catatan dan rekomendasi", "Pantau tindak lanjut"] },
        { name: "Pemantauan Program Pembangunan", detail: "Pantau rencana, lokasi, target waktu, progres, dokumentasi, dan kendala kegiatan di Desa Wawongkolono saja.", route: "programMonitor", output: "Rekap status program, temuan lapangan, kendala, dan rekomendasi pengawasan.", flow: ["Pilih program yang dipantau", "Pelajari rencana dan target", "Tinjau progres dan lokasi", "Cocokkan bukti dengan laporan", "Catat temuan atau kendala", "Sampaikan rekomendasi dan pantau"] },
        { name: "Pengawasan Pelaksanaan APBDes", detail: "Tinjau ringkasan anggaran dan realisasi untuk kepentingan pengawasan. BPD tidak melakukan pencatatan transaksi, pembayaran, atau pembukuan Bendahara.", route: "programFinance", output: "Catatan pemantauan anggaran, pertanyaan klarifikasi, dan rekomendasi pengawasan.", flow: ["Pelajari ringkasan APBDes", "Pilih program atau kegiatan", "Bandingkan anggaran dan realisasi", "Periksa bukti pendukung yang tersedia", "Catat selisih atau hal yang perlu dijelaskan", "Sampaikan hasil pengawasan"] },
        { name: "Dokumentasi dan Bukti Pengawasan", detail: "Kumpulkan rujukan dokumen, foto kegiatan, berita acara, dan bukti pendukung secara tertib tanpa mengubah dokumen sumber.", route: "programEvidence", output: "Indeks bukti, dokumentasi per kegiatan, tanggal, lokasi, dan catatan pemeriksaan.", flow: ["Tentukan kegiatan yang diperiksa", "Kumpulkan bukti yang tersedia", "Periksa tanggal dan keterkaitan bukti", "Kelompokkan menurut kegiatan", "Catat kekurangan atau temuan", "Simpan sebagai bahan laporan"] }
      ]},
      { title: "4. Evaluasi dan Administrasi Kelembagaan BPD", items: [
        { name: "Evaluasi Laporan Penyelenggaraan Pemerintahan", detail: "Ruang digital untuk menerima dan menelaah laporan keterangan Kepala Desa, memeriksa kelengkapan, mencatat pertanyaan dan temuan, mendokumentasikan pembahasan, serta menyusun rekomendasi BPD.", workspace: "evaluation", output: "Register laporan, ringkasan telaah, catatan evaluasi, dokumentasi forum, rekomendasi, dan riwayat tindak lanjut.", flow: ["Terima dan daftarkan laporan Kepala Desa", "Periksa kelengkapan informasi dan dokumen", "Telaah serta bandingkan dengan aspirasi dan temuan BPD", "Bahas dalam forum dan catat hasilnya", "Susun catatan evaluasi dan rekomendasi", "Dokumentasikan serta sampaikan hasil sesuai ketentuan"], dataFields: ["Judul dan periode laporan", "Tanggal laporan dan tanggal penerimaan", "Status kelengkapan dokumen", "Ringkasan penyelenggaraan pemerintahan", "Perbandingan dengan aspirasi dan temuan BPD", "Ringkasan forum pembahasan", "Kesimpulan evaluasi dan rekomendasi"], checklist: ["Identitas dan periode laporan jelas", "Bagian laporan diperiksa kelengkapannya", "Ringkasan memisahkan fakta, keterangan, dan pertanyaan", "Temuan didukung dokumen atau rujukan yang tercatat", "Pendapat berbeda dalam forum dicatat secara berimbang", "Rekomendasi tetap dalam kewenangan BPD"], statuses: ["Draf", "Dalam Telaah", "Dibahas", "Selesai Disampaikan"], documents: ["Laporan keterangan Kepala Desa", "Daftar periksa kelengkapan", "Ringkasan telaah", "Catatan pertanyaan dan temuan", "Notulen/berita acara forum", "Dokumen rekomendasi BPD"] },
        { name: "Laporan Kinerja dan Kegiatan BPD", detail: "Rekap kegiatan, rapat, aspirasi yang disalurkan, hasil pengawasan, dan tindak lanjut BPD secara berkala.", route: "reports", output: "Laporan kegiatan BPD per periode beserta lampiran dan status tindak lanjut.", flow: ["Kumpulkan catatan kegiatan", "Periksa tanggal dan bukti", "Kelompokkan menurut bidang", "Susun ringkasan hasil", "Periksa dan sahkan secara internal", "Arsipkan laporan BPD"] },
        { name: "Arsip Digital BPD", detail: "Kelola arsip surat, agenda, notulen, berita acara, keputusan, laporan, dan dokumen pengawasan sesuai hak akses.", route: "archive", output: "Arsip terindeks berdasarkan jenis dokumen, tanggal, kegiatan, dan status.", flow: ["Terima dokumen BPD", "Periksa jenis dan kelengkapan", "Beri nama dan kategori arsip", "Simpan pada folder yang sesuai", "Catat lokasi dan metadata", "Cari atau unduh sesuai hak akses"] }
      ]},
      { title: "5. Kehadiran Anggota BPD", items: [
        { name: "Absensi Anggota BPD", detail: "Catat kehadiran anggota BPD pada kegiatan atau hari kerja yang ditetapkan, serta periksa riwayat kehadiran sesuai hak akses.", route: "officeAttendance", output: "Rekap kehadiran anggota, status hadir/izin/sakit, waktu pencatatan, dan laporan periode.", flow: ["Anggota membuka menu absensi", "Pilih kegiatan atau jadwal", "Pilih status kehadiran", "Isi keterangan bila diperlukan", "Simpan catatan kehadiran", "Periksa rekap dan riwayat"] }
      ]}
    ]
  });

  const CARD_CONTENT = {
  "Musyawarah dan Penyaluran Aspirasi": {
    "dataFields": [
      "Nomor agenda, tanggal, tempat, dan jenis forum",
      "Daftar aspirasi yang dibahas beserta nomor register",
      "Tujuan pembahasan dan dasar kewenangan BPD",
      "Unsur peserta/undangan dan daftar hadir",
      "Pokok pendapat, usulan, serta perbedaan pandangan",
      "Rumusan kesimpulan dan rekomendasi yang disepakati",
      "Pihak tujuan, penanggung jawab pemantauan, dan tenggat tanggapan"
    ],
    "checklist": [
      "Agenda dan tujuan rapat ditetapkan sebelum undangan dikirim",
      "Bahan rapat dibagikan dan sumber informasinya dicatat",
      "Kehadiran peserta diverifikasi",
      "Notulen membedakan fakta, usulan, dan kesepakatan",
      "Keberatan atau pendapat berbeda dicatat secara berimbang",
      "Berita acara diperiksa sebelum ditandatangani",
      "Hasil disampaikan kepada pihak berwenang dan dipantau"
    ],
    "statuses": [
      "Persiapan",
      "Undangan Dikirim",
      "Siap Dimusyawarahkan",
      "Sudah Dibahas",
      "Berita Acara Diperiksa",
      "Hasil Disampaikan",
      "Tindak Lanjut Dipantau",
      "Selesai"
    ],
    "documents": [
      "Agenda dan bahan musyawarah",
      "Undangan rapat",
      "Daftar hadir",
      "Notulen lengkap",
      "Berita acara",
      "Rumusan rekomendasi",
      "Surat penyampaian dan catatan tindak lanjut"
    ]
  },
  "Pembahasan Rancangan Peraturan Desa": {
    "dataFields": [
      "Nama/nomor rancangan dan tanggal diterima",
      "Pengusul dan dasar pengajuan",
      "Pokok materi dan pasal yang ditelaah",
      "Kesesuaian dengan peraturan lebih tinggi (catatan untuk konsultasi)",
      "Dampak terhadap hak, kewajiban, layanan, dan kelompok warga",
      "Masukan masyarakat dan sumbernya",
      "Usulan perbaikan per pasal",
      "Hasil pembahasan dan status tindak lanjut"
    ],
    "checklist": [
      "Naskah rancangan dan lampiran diterima lengkap",
      "Pasal yang berdampak pada warga ditandai",
      "Masukan masyarakat dicatat tanpa mengubah makna",
      "Catatan BPD berupa telaah dan usulan, bukan penetapan sepihak",
      "Perubahan naskah dapat ditelusuri versinya",
      "Hasil pembahasan dituangkan dalam berita acara"
    ],
    "statuses": [
      "Rancangan Diterima",
      "Pemeriksaan Dokumen",
      "Telaah Materi",
      "Konsultasi/Masukan",
      "Pembahasan Bersama",
      "Rumusan Hasil",
      "Diarsipkan"
    ],
    "documents": [
      "Naskah rancangan dan lampiran",
      "Daftar telaah pasal",
      "Matriks masukan BPD",
      "Catatan konsultasi",
      "Notulen pembahasan",
      "Berita acara hasil pembahasan"
    ]
  },
  "Pengawasan Kinerja Pemerintah Desa": {
    "dataFields": [
      "Bidang/objek pengawasan dan alasan pemilihan",
      "Periode serta lokasi pemeriksaan",
      "Indikator atau dasar pembanding",
      "Dokumen/laporan sumber dan tanggal diterima",
      "Fakta hasil pemantauan dan bukti pendukung",
      "Pertanyaan klarifikasi dan jawaban pihak terkait",
      "Catatan perbedaan atau kekurangan informasi",
      "Rekomendasi BPD dan target pemantauan"
    ],
    "checklist": [
      "Objek pengawasan berada dalam kewenangan BPD",
      "Penilaian didasarkan pada bukti dan periode yang jelas",
      "Fakta dipisahkan dari dugaan atau pendapat",
      "Pihak terkait diberi kesempatan klarifikasi",
      "Data pribadi yang tidak diperlukan tidak dicatat",
      "Rekomendasi tidak mengambil alih pekerjaan eksekutif",
      "Tindak lanjut dan tanggapan dicatat"
    ],
    "statuses": [
      "Rencana Pengawasan",
      "Bukti Dikumpulkan",
      "Dalam Pemeriksaan",
      "Menunggu Klarifikasi",
      "Catatan Disusun",
      "Rekomendasi Disampaikan",
      "Tindak Lanjut Dipantau",
      "Ditutup"
    ],
    "documents": [
      "Rencana/agenda pengawasan",
      "Daftar dokumen yang diperiksa",
      "Catatan pemantauan",
      "Permintaan dan jawaban klarifikasi",
      "Matriks temuan dan bukti",
      "Rekomendasi BPD",
      "Catatan tindak lanjut"
    ]
  },
  "Pemantauan Program Pembangunan": {
    "dataFields": [
      "Nama program/kegiatan dan pelaksana",
      "Lokasi/dusun dan kelompok penerima manfaat",
      "Sumber dana serta tahun anggaran (sebagai informasi)",
      "Target keluaran dan jadwal rencana",
      "Progres yang dilaporkan dan tanggal pembaruan",
      "Hasil tinjauan lapangan dan bukti foto/dokumen",
      "Kendala, dampak, dan pihak yang perlu dimintai klarifikasi",
      "Rekomendasi dan status tindak lanjut"
    ],
    "checklist": [
      "Program berada di Desa Wawongkolono",
      "Rencana dan target dibandingkan dengan progres aktual",
      "Lokasi dan waktu dokumentasi dicatat",
      "Foto/bukti terkait langsung dengan kegiatan",
      "Perubahan rencana dicatat sebagai keterangan, bukan diubah BPD",
      "Temuan diverifikasi dan diklarifikasi",
      "BPD tidak mengarahkan teknis pelaksanaan pekerjaan"
    ],
    "statuses": [
      "Dipilih untuk Dipantau",
      "Dokumen Ditelaah",
      "Menunggu Tinjauan",
      "Tinjauan Dilakukan",
      "Perlu Klarifikasi",
      "Rekomendasi Disampaikan",
      "Tindak Lanjut Dipantau",
      "Selesai"
    ],
    "documents": [
      "Ringkasan rencana program",
      "Catatan pemantauan lokasi",
      "Foto/dokumen bukti",
      "Daftar kendala dan klarifikasi",
      "Catatan hasil pengawasan",
      "Rekomendasi dan tindak lanjut"
    ]
  },
  "Pengawasan Pelaksanaan APBDes": {
    "dataFields": [
      "Tahun anggaran dan bidang/program yang ditinjau",
      "Pagu/rencana anggaran dari dokumen resmi",
      "Realisasi yang dilaporkan beserta tanggal data",
      "Persentase/selisih untuk bahan telaah",
      "Nomor atau nama bukti yang dirujuk",
      "Pertanyaan atas perbedaan atau informasi yang belum jelas",
      "Jawaban/klarifikasi dari pihak berwenang",
      "Catatan dan rekomendasi pengawasan BPD"
    ],
    "checklist": [
      "Menggunakan dokumen APBDes/perubahan yang sah sebagai rujukan",
      "Angka rencana dibedakan dari realisasi",
      "Sumber dan tanggal setiap angka dicantumkan",
      "BPD hanya membaca dan menelaah, tidak mengubah transaksi",
      "Tidak menginput pembayaran atau membuat pembukuan",
      "Selisih tidak langsung dianggap penyimpangan sebelum klarifikasi",
      "Dokumen sensitif hanya diakses sesuai izin"
    ],
    "statuses": [
      "Dokumen Diterima",
      "Ringkasan Ditelaah",
      "Perbandingan Dilakukan",
      "Perlu Klarifikasi",
      "Klarifikasi Diterima",
      "Catatan Pengawasan Disusun",
      "Rekomendasi Disampaikan",
      "Selesai"
    ],
    "documents": [
      "Dokumen APBDes dan perubahan",
      "Ringkasan realisasi resmi",
      "Daftar rujukan bukti",
      "Matriks telaah anggaran/realisasi",
      "Permintaan dan jawaban klarifikasi",
      "Catatan/rekomendasi pengawasan"
    ]
  },
  "Dokumentasi dan Bukti Pengawasan": {
    "dataFields": [
      "Kode/nomor bukti dan nama kegiatan",
      "Jenis dokumen atau foto",
      "Tanggal dibuat/diterima dan tanggal kegiatan",
      "Lokasi dan pihak/sumber dokumen",
      "Uraian hubungan bukti dengan objek pengawasan",
      "Status verifikasi dan catatan keaslian",
      "Tautan ke temuan atau laporan terkait",
      "Klasifikasi akses dan masa retensi"
    ],
    "checklist": [
      "Bukti berasal dari sumber yang dapat dijelaskan",
      "Tanggal, lokasi, dan konteks tercatat",
      "File dapat dibuka dan tidak rusak",
      "Dokumen asli tidak ditimpa atau diubah",
      "Duplikasi diberi penanda, bukan dihitung dua kali",
      "Dokumen berisi data pribadi dibatasi aksesnya",
      "Bukti terhubung dengan agenda/temuan yang tepat"
    ],
    "statuses": [
      "Diterima",
      "Menunggu Pemeriksaan",
      "Terverifikasi",
      "Perlu Keterangan",
      "Duplikat",
      "Diarsipkan"
    ],
    "documents": [
      "Indeks bukti pengawasan",
      "Foto kegiatan berketerangan",
      "Salinan dokumen sumber",
      "Berita acara pemeriksaan",
      "Daftar bukti yang belum lengkap",
      "Daftar arsip dan rujukan temuan"
    ]
  },
  "Laporan Kinerja dan Kegiatan BPD": {
    "dataFields": [
      "Periode laporan dan tanggal penyusunan",
      "Rapat/musyawarah yang dilaksanakan",
      "Aspirasi diterima dan disalurkan (rekap, tanpa membuka identitas)",
      "Kegiatan pembahasan rancangan peraturan",
      "Pengawasan yang dilakukan dan objeknya",
      "Rekomendasi serta status tindak lanjut",
      "Kendala kelembagaan dan rencana perbaikan",
      "Pengesahan internal dan tanggal penyampaian"
    ],
    "checklist": [
      "Periode laporan konsisten dan tidak tumpang tindih",
      "Setiap kegiatan memiliki tanggal dan bukti",
      "Angka rekap sesuai register sumber",
      "Hasil dan tindak lanjut dibedakan",
      "Informasi pelapor/warga dianonimkan bila tidak diperlukan",
      "Laporan diperiksa pengurus BPD sebelum disahkan",
      "Salinan final diarsipkan"
    ],
    "statuses": [
      "Draf",
      "Mengumpulkan Data",
      "Pemeriksaan Internal",
      "Perlu Perbaikan",
      "Disahkan Internal",
      "Disampaikan",
      "Diarsipkan"
    ],
    "documents": [
      "Rekap agenda dan rapat",
      "Rekap aspirasi dan penyaluran",
      "Rekap pembahasan peraturan",
      "Rekap pengawasan dan rekomendasi",
      "Lampiran bukti kegiatan",
      "Laporan kinerja BPD final"
    ]
  },
  "Arsip Digital BPD": {
    "dataFields": [
      "Nomor/kode arsip dan judul dokumen",
      "Kategori: surat, undangan, notulen, berita acara, keputusan, laporan, bukti",
      "Tanggal dokumen dan tanggal diterima",
      "Asal/pihak penerbit",
      "Kegiatan atau kartu BPD terkait",
      "Kata kunci pencarian",
      "Tingkat akses/kerahasiaan",
      "Lokasi penyimpanan dan status berkas"
    ],
    "checklist": [
      "Nama file jelas dan konsisten",
      "Kategori dan tanggal diisi",
      "File dapat dibuka dan terbaca",
      "Versi final dibedakan dari draf",
      "Dokumen rahasia tidak dibagikan ke publik",
      "Berkas duplikat ditandai",
      "Dokumen penting memiliki cadangan sesuai kebijakan"
    ],
    "statuses": [
      "Diterima",
      "Diperiksa",
      "Terindeks",
      "Diarsipkan",
      "Perlu Perbaikan",
      "Dibatasi Akses"
    ],
    "documents": [
      "Register arsip BPD",
      "Dokumen asli/salinan resmi",
      "Metadata dan indeks pencarian",
      "Riwayat versi",
      "Daftar akses dokumen",
      "Daftar arsip yang perlu diperbarui"
    ]
  },
  "Absensi Anggota BPD": {
    "dataFields": [
      "Nama/identitas internal anggota BPD",
      "Tanggal dan jenis kegiatan/rapat",
      "Status hadir, izin, sakit, atau tanpa keterangan",
      "Waktu pencatatan dan keterangan seperlunya",
      "Nama petugas pencatat/verifikator",
      "Koreksi kehadiran beserta alasan dan jejak perubahan"
    ],
    "checklist": [
      "Jadwal/kegiatan sudah ditetapkan",
      "Satu anggota hanya memiliki satu catatan per kegiatan",
      "Status izin/sakit tidak meminta rincian medis sensitif",
      "Koreksi menyimpan alasan dan pelaku perubahan",
      "Anggota hanya dapat melihat data yang menjadi haknya",
      "Rekap periode diperiksa sebelum dicetak"
    ],
    "statuses": [
      "Belum Dicatat",
      "Hadir",
      "Izin",
      "Sakit",
      "Tanpa Keterangan",
      "Perlu Verifikasi",
      "Dikoreksi dengan Jejak Audit"
    ],
    "documents": [
      "Daftar jadwal rapat/kegiatan",
      "Daftar hadir",
      "Rekap kehadiran per anggota/periode",
      "Keterangan izin seperlunya",
      "Catatan verifikasi/koreksi"
    ]
  }
};

  function createFlow(item) {
    const wrap = document.createElement("div");
    wrap.className = "md-bpd__flow-wrap";
    const label = document.createElement("strong");
    label.className = "md-bpd__flow-label";
    label.textContent = "Flowchart alur kerja";
    const list = document.createElement("ol");
    list.className = "md-bpd__flow";
    item.flow.forEach((step, index) => {
      const li = document.createElement("li");
      li.className = "md-bpd__flow-step";
      const number = document.createElement("span");
      number.className = "md-bpd__flow-number";
      number.textContent = String(index + 1);
      const text = document.createElement("span");
      text.className = "md-bpd__flow-text";
      text.textContent = step;
      li.append(number, text);
      list.append(li);
    });
    const detailSections = [
      ["Data yang perlu dicatat", item.dataFields],
      ["Daftar pemeriksaan BPD", item.checklist],
      ["Tahapan/status pemantauan", item.statuses],
      ["Dokumen keluaran", item.documents]
    ];
    const result = document.createElement("p");
    result.className = "md-bpd__output";
    const resultLabel = document.createElement("strong");
    resultLabel.textContent = "Hasil yang diharapkan";
    const resultText = document.createElement("span");
    resultText.textContent = item.output;
    result.append(resultLabel, resultText);
    wrap.append(label, list, result);
    detailSections.forEach(([headingText, values], index) => {
      if (!Array.isArray(values) || !values.length) return;
      const section = document.createElement("section");
      section.className = "md-bpd__subsection";
      const heading = document.createElement("strong");
      const marker = document.createElement("span");
      marker.className = "md-bpd__subsection-index";
      marker.textContent = String(index + 1).padStart(2, "0");
      const headingLabel = document.createElement("span");
      headingLabel.textContent = headingText;
      heading.append(marker, headingLabel);
      const ul = document.createElement("ul");
      values.forEach(value => {
        const li = document.createElement("li");
        li.textContent = value;
        ul.append(li);
      });
      section.append(heading, ul);
      wrap.append(section);
    });
    return wrap;
  }


  function el(tag, attrs, value) {
    const node = document.createElement(tag);
    Object.entries(attrs || {}).forEach(([key, val]) => {
      if (key === "className") node.className = val;
      else if (key === "text") node.textContent = val;
      else if (key === "value") node.value = val;
      else if (key === "type") node.type = val;
      else node.setAttribute(key, val);
    });
    if (value != null) node.textContent = value;
    return node;
  }

  async function openEvaluationWorkspace(shell, profile) {
    shell.querySelectorAll(".md-bpd__group").forEach(node => node.hidden = true);
    let panel = shell.querySelector(".md-bpd__evaluation");
    if (panel) { panel.hidden = false; await loadEvaluations(panel, profile); return; }
    panel = el("section", {className:"md-bpd__evaluation"});
    const head = el("div", {className:"md-bpd__evaluation-head"});
    const back = el("button", {type:"button",className:"md-bpd__open",text:"← Kembali ke kartu BPD"});
    back.addEventListener("click", () => { panel.hidden = true; shell.querySelectorAll(".md-bpd__group").forEach(node => node.hidden = false); });
    head.append(back, el("h3", {text:"Evaluasi Laporan Penyelenggaraan Pemerintahan"}), el("p", {text:"Ruang kerja privat BPD Desa Wawongkolono. Catatan evaluasi dan rekomendasi disimpan sebagai riwayat."}));
    const toolbar = el("div", {className:"md-bpd__eval-toolbar"});
    [["Cetak / PDF","print"],["Word (.doc)","doc"],["Excel (.xls)","xls"]].forEach(([label,kind])=>{
      const button=el("button",{type:"button",className:"md-bpd__open",text:label});
      button.addEventListener("click",()=>exportEvaluations(profile,kind));
      toolbar.append(button);
    });
    const status = el("p", {className:"md-bpd__eval-status",text:"Menghubungkan ke penyimpanan aman…"});
    const form = el("form", {className:"md-bpd__eval-form"});
    const fields = [
      ["report_title","Judul laporan Kepala Desa","text",true],
      ["report_period","Periode laporan (contoh: Tahun 2026)","text",true],
      ["report_date","Tanggal laporan","date",false],
      ["report_summary","Ringkasan isi laporan","textarea",false],
      ["comparison_notes","Perbandingan dengan aspirasi dan temuan BPD","textarea",false],
      ["forum_summary","Ringkasan forum pembahasan / notulen","textarea",false],
      ["evaluation_conclusion","Kesimpulan evaluasi BPD","textarea",false],
      ["recommendations","Rekomendasi BPD sesuai kewenangan","textarea",false]
    ];
    const controls = {};
    fields.forEach(([key,label,type,required]) => {
      const wrap = el("label", {className:"md-bpd__eval-field"});
      wrap.append(el("span", {text:label}));
      const input = type === "textarea" ? el("textarea", {rows:"3"}) : el("input", {type});
      input.name = key; input.required = !!required;
      controls[key] = input; wrap.append(input); form.append(wrap);
    });
    const completeness = el("select", {});
    ["Belum Diperiksa","Lengkap","Perlu Dilengkapi"].forEach(v => completeness.append(el("option",{value:v,text:v})));
    const state = el("select", {});
    ["Draf","Dalam Telaah","Dibahas","Selesai Disampaikan"].forEach(v => state.append(el("option",{value:v,text:v})));
    const selectField = (label,node) => {const wrap=el("label",{className:"md-bpd__eval-field"});wrap.append(el("span",{text:label}),node);form.append(wrap);};
    selectField("Status kelengkapan",completeness); selectField("Status evaluasi",state);
    const upload = el("input",{type:"file",accept:".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.xls,.xlsx,.ppt,.pptx"});
    selectField("Lampiran laporan (maks. 20 MB)",upload);
    const save = el("button",{type:"submit",className:"md-bpd__open",text:"Simpan laporan / evaluasi"});
    form.append(save);
    const list = el("div",{className:"md-bpd__eval-list"});
    const notes = el("section",{className:"md-bpd__eval-notes"});
    panel.append(head,toolbar,status,form,el("h4",{text:"Register laporan dan riwayat evaluasi"}),list,notes);
    shell.append(panel);
    form.addEventListener("submit", async event => {
      event.preventDefault(); save.disabled=true; status.textContent="Menyimpan data…";
      try {
        const db=await window.ensureOfficeSupabaseClient();
        const {data:{user},error:userError}=await db.auth.getUser(); if(userError||!user) throw new Error("Sesi login tidak ditemukan.");
        const payload={village_id:profile.village_id,created_by:user.id,updated_by:user.id};
        fields.forEach(([key])=>payload[key]=controls[key].value.trim());
        payload.completeness_status=completeness.value; payload.status=state.value;
        payload.report_date=controls.report_date.value||null;
        const selected=upload.files?.[0];
        if(selected){
          if(selected.size>20*1024*1024) throw new Error("Ukuran lampiran melebihi 20 MB.");
          const safeName=selected.name.replace(/[^a-zA-Z0-9._-]/g,"_");
          const path=profile.village_id+"/"+crypto.randomUUID()+"/"+safeName;
          const {error:uploadError}=await db.storage.from("wawongkolono-bpd-evaluations").upload(path,selected,{upsert:false,contentType:selected.type||"application/octet-stream"});
          if(uploadError) throw uploadError;
          payload.source_document_path=path; payload.source_document_name=selected.name;
        }
        const {data,error}=await db.from("office_bpd_evaluations").insert(payload).select("id").single();
        if(error) throw error;
        await db.from("office_bpd_evaluation_events").insert({evaluation_id:data.id,village_id:profile.village_id,event_type:"Laporan diterima dan didaftarkan",event_note:payload.report_title,actor_id:user.id});
        form.reset(); completeness.value="Belum Diperiksa";state.value="Draf";
        status.textContent="Laporan berhasil disimpan.";
        await loadEvaluations(panel,profile);
      } catch(error){status.textContent="Gagal menyimpan: "+(error.message||"Periksa koneksi dan hak akses.");}
      finally{save.disabled=false;}
    });
    await loadEvaluations(panel,profile);
  }


  async function exportEvaluations(profile, kind) {
    const status=document.querySelector(".md-bpd__eval-status");
    try {
      const db=await window.ensureOfficeSupabaseClient();
      const {data,error}=await db.from("office_bpd_evaluations").select("report_title,report_period,report_date,completeness_status,status,report_summary,comparison_notes,forum_summary,evaluation_conclusion,recommendations,created_at").eq("village_id",profile.village_id).order("created_at",{ascending:false});
      if(error) throw error;
      const rows=data||[];
      if(kind==="print"){window.print();return;}
      const esc=value=>String(value??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
      const cols=["report_title","report_period","report_date","completeness_status","status","report_summary","comparison_notes","forum_summary","evaluation_conclusion","recommendations"];
      const labels=["Judul Laporan","Periode","Tanggal","Kelengkapan","Status","Ringkasan","Perbandingan Aspirasi/Temuan","Pembahasan Forum","Kesimpulan","Rekomendasi"];
      const html="<html><head><meta charset='utf-8'></head><body><h2>Evaluasi Laporan Penyelenggaraan Pemerintahan — BPD Wawongkolono</h2><table border='1'><thead><tr>"+labels.map(x=>"<th>"+esc(x)+"</th>").join("")+"</tr></thead><tbody>"+rows.map(row=>"<tr>"+cols.map(key=>"<td>"+esc(row[key])+"</td>").join("")+"</tr>").join("")+"</tbody></table></body></html>";
      const blob=new Blob(["\ufeff",html],{type:"application/msword;charset=utf-8"});
      const finalBlob=kind==="xls"?new Blob(["\ufeff",html],{type:"application/vnd.ms-excel;charset=utf-8"}):blob;
      const url=URL.createObjectURL(finalBlob),a=document.createElement("a");
      a.href=url;a.download="evaluasi-laporan-bpd-wawongkolono."+(kind==="xls"?"xls":"doc");
      document.body.append(a);a.click();a.remove();URL.revokeObjectURL(url);
    } catch(error) { if(status) status.textContent="Ekspor gagal: "+error.message; }
  }

  async function loadEvaluations(panel, profile) {
    const status=panel.querySelector(".md-bpd__eval-status"), list=panel.querySelector(".md-bpd__eval-list"), notes=panel.querySelector(".md-bpd__eval-notes");
    try {
      const db=await window.ensureOfficeSupabaseClient();
      const {data,error}=await db.from("office_bpd_evaluations").select("id,report_title,report_period,report_date,completeness_status,status,report_summary,comparison_notes,forum_summary,evaluation_conclusion,recommendations,source_document_path,source_document_name,created_at").eq("village_id",profile.village_id).order("created_at",{ascending:false});
      if(error) throw error;
      list.replaceChildren();
      if(!data?.length) list.append(el("p",{text:"Belum ada laporan evaluasi. Silakan daftarkan laporan pertama."}));
      const noteIds=(data||[]).map(row=>row.id);
      const noteResult=noteIds.length?await db.from("office_bpd_evaluation_notes").select("evaluation_id,note_type,note_text,source_reference,created_at").in("evaluation_id",noteIds).order("created_at",{ascending:false}):{data:[],error:null};
      if(noteResult.error) throw noteResult.error;
      const notesById=new Map();
      (noteResult.data||[]).forEach(note=>{if(!notesById.has(note.evaluation_id))notesById.set(note.evaluation_id,[]);notesById.get(note.evaluation_id).push(note);});
      (data||[]).forEach(record=>{
        const card=el("article",{className:"md-bpd__eval-record"});
        card.append(el("h5",{text:record.report_title}),el("p",{text:"Periode: "+record.report_period+" · Kelengkapan: "+record.completeness_status+" · Status: "+record.status}));
        const detail=el("details",{});detail.append(el("summary",{text:"Buka ringkasan dan catatan evaluasi"}));
        [["Ringkasan laporan",record.report_summary],["Perbandingan aspirasi/temuan",record.comparison_notes],["Pembahasan forum",record.forum_summary],["Kesimpulan",record.evaluation_conclusion],["Rekomendasi",record.recommendations]].forEach(([label,value])=>{detail.append(el("strong",{text:label}),el("p",{text:value||"Belum diisi"}));});
        if(record.source_document_path){const file=el("button",{type:"button",className:"md-bpd__open",text:"Buka lampiran privat"});file.addEventListener("click",async()=>{const {data:link,error}=await db.storage.from("wawongkolono-bpd-evaluations").createSignedUrl(record.source_document_path,60);if(error){status.textContent=error.message;return;}window.open(link.signedUrl,"_blank","noopener");});detail.append(file);}
        const noteForm=el("form",{className:"md-bpd__eval-note-form"});
        const kind=el("select",{});["Pertanyaan","Temuan","Catatan Evaluasi","Rekomendasi","Tindak Lanjut"].forEach(v=>kind.append(el("option",{value:v,text:v})));
        const noteText=el("textarea",{rows:"2",placeholder:"Tulis catatan faktual, pertanyaan, atau rekomendasi…"});
        const add=el("button",{type:"submit",className:"md-bpd__open",text:"Tambah catatan"});
        noteForm.append(kind,noteText,add);
        noteForm.addEventListener("submit",async e=>{e.preventDefault();add.disabled=true;try{const {data:{user}}=await db.auth.getUser();const {error}=await db.from("office_bpd_evaluation_notes").insert({evaluation_id:record.id,village_id:profile.village_id,note_type:kind.value,note_text:noteText.value.trim(),created_by:user.id});if(error)throw error;await db.from("office_bpd_evaluation_events").insert({evaluation_id:record.id,village_id:profile.village_id,event_type:"Catatan "+kind.value,event_note:noteText.value.trim(),actor_id:user.id});noteText.value="";status.textContent="Catatan ditambahkan ke riwayat.";await loadEvaluations(panel,profile);}catch(err){status.textContent="Gagal menambah catatan: "+err.message;}finally{add.disabled=false;}});
        const history=el("div",{className:"md-bpd__eval-history"});
        history.append(el("strong",{text:"Riwayat catatan BPD"}));
        const savedNotes=notesById.get(record.id)||[];
        if(!savedNotes.length) history.append(el("p",{text:"Belum ada catatan evaluasi."}));
        savedNotes.forEach(note=>history.append(el("p",{text:note.note_type+": "+note.note_text+" · "+new Date(note.created_at).toLocaleString("id-ID")})));
        card.append(detail,noteForm,history);list.append(card);
      });
      notes.replaceChildren();
      status.textContent="Terhubung · "+(data?.length||0)+" laporan tersimpan. Data dibatasi untuk akun BPD Desa Wawongkolono.";
    } catch(error){status.textContent="Data belum dapat dimuat: "+(error.message||"Periksa koneksi, sesi, dan kebijakan akses.");}
  }


  const CARD_DRAFTS = new Map();

  function openCardWorkspace(shell, item, profile) {
    shell.querySelectorAll(".md-bpd__group").forEach(node => node.hidden = true);
    let panel = shell.querySelector(".md-bpd__card-workspace");
    if (panel) panel.remove();
    panel = el("section", {className:"md-bpd__card-workspace"});
    const back = el("button", {type:"button",className:"md-bpd__open",text:"← Kembali ke kartu BPD"});
    back.addEventListener("click", () => {
      panel.remove();
      shell.querySelectorAll(".md-bpd__group").forEach(node => node.hidden = false);
    });
    panel.append(back, el("h3", {text:item.name}), el("p", {text:item.detail || "Ruang kerja khusus BPD Desa Wawongkolono."}));
    const form = el("form", {className:"md-bpd__eval-form"});
    const controls = {};
    const fields = (item.dataFields || []).slice(0, 12);
    fields.forEach((label, index) => {
      const wrap = el("label", {className:"md-bpd__eval-field"});
      wrap.append(el("span", {text:label}));
      const input = el("textarea", {rows:"2",placeholder:"Isi " + label.toLowerCase()});
      input.name = "field_" + index;
      controls[label] = input;
      wrap.append(input);
      form.append(wrap);
    });
    const status = el("select", {});
    (item.statuses || ["Draf","Dalam Pemeriksaan","Selesai"]).forEach(value => status.append(el("option",{value,text:value})));
    const statusWrap = el("label",{className:"md-bpd__eval-field"});
    statusWrap.append(el("span",{text:"Status pekerjaan"}),status);
    form.append(statusWrap);
    const memo = el("p",{className:"md-bpd__eval-status",text:"Catatan kerja sementara pada sesi ini. Penyimpanan ke server belum diaktifkan untuk kartu ini."});
    const save = el("button",{type:"submit",className:"md-bpd__open",text:"Tambahkan catatan kerja"});
    form.append(save);
    const output = el("div",{className:"md-bpd__eval-list"});
    const records = CARD_DRAFTS.get(item.name) || [];
    CARD_DRAFTS.set(item.name, records);
    function renderRecords() {
      output.replaceChildren();
      if (!records.length) output.append(el("p",{text:"Belum ada catatan kerja pada sesi ini."}));
      records.forEach((record,index) => {
        const article=el("article",{className:"md-bpd__eval-record"});
        article.append(el("h4",{text:"Catatan "+(index+1)+" · "+record.status}));
        Object.entries(record.values).forEach(([label,value])=>{
          if(value) article.append(el("strong",{text:label}),el("p",{text:value}));
        });
        output.append(article);
      });
    }
    form.addEventListener("submit", event => {
      event.preventDefault();
      const values={};
      Object.entries(controls).forEach(([label,input])=>values[label]=input.value.trim());
      if (!Object.values(values).some(Boolean)) { memo.textContent="Isi setidaknya satu data sebelum menambahkan catatan."; return; }
      records.push({created_at:new Date().toISOString(),status:status.value,values});
      form.reset();
      memo.textContent="Catatan ditambahkan untuk sesi browser ini. Unduh/cetak sebelum menutup halaman.";
      renderRecords();
    });
    const tools=el("div",{className:"md-bpd__actions"});
    const exportButton=el("button",{type:"button",className:"md-bpd__open",text:"Unduh data JSON"});
    exportButton.addEventListener("click",()=>{
      const blob=new Blob([JSON.stringify({village:"Wawongkolono",card:item.name,records},null,2)],{type:"application/json"});
      const url=URL.createObjectURL(blob),a=el("a",{});
      a.href=url;a.download="bpd-wawongkolono-"+item.name.toLowerCase().replace(/[^a-z0-9]+/g,"-")+".json";
      document.body.append(a);a.click();a.remove();URL.revokeObjectURL(url);
    });
    const printButton=el("button",{type:"button",className:"md-bpd__open",text:"Cetak / PDF"});
    printButton.addEventListener("click",()=>window.print());
    tools.append(exportButton,printButton);
    panel.append(form,memo,tools,el("h4",{text:"Catatan kerja"}),output);
    shell.append(panel);
    renderRecords();
    panel.scrollIntoView({behavior:"smooth",block:"start"});
  }

  function mount(options) {
    const o = options || {}, root = o.root, profile = o.profile || {};
    if (!root || !root.replaceChildren) throw new Error("Root BPD tidak tersedia.");
    if (o.villageSlug !== MODULE.village || profile.scope_type !== "desa" ||
        profile.role !== MODULE.role || profile.village_id !== o.villageId) {
      root.textContent = "Akses ruang BPD tidak sesuai dengan profil desa yang terverifikasi.";
      return { destroy() { root.replaceChildren(); } };
    }
    const shell = document.createElement("section");
    shell.className = "md-bpd__shell";
    const header = document.createElement("header");
    header.className = "md-bpd__header";
    const title = document.createElement("h2");
    title.textContent = MODULE.title;
    const description = document.createElement("p");
    description.textContent = MODULE.description;
    const scope = document.createElement("span");
    scope.className = "md-bpd__scope";
    scope.textContent = "Cakupan: Desa Wawongkolono";
    header.append(title, description, scope);
    shell.append(header);

    MODULE.groups.forEach(group => {
      const section = document.createElement("section");
      section.className = "md-bpd__group";
      const heading = document.createElement("h3");
      heading.textContent = group.title;
      const grid = document.createElement("div");
      grid.className = "md-bpd__grid";
      group.items.forEach(item => {
        const cardData = Object.assign({}, item, CARD_CONTENT[item.name] || {});
        const card = document.createElement("article");
        card.className = "md-bpd__card";
        const top = document.createElement("div");
        top.className = "md-bpd__card-top";
        const kicker = document.createElement("span");
        kicker.className = "md-bpd__card-kicker";
        kicker.textContent = "TUGAS DAN FUNGSI BPD";
        const name = document.createElement("h4");
        name.textContent = cardData.name;
        const detail = document.createElement("p");
        detail.className = "md-bpd__detail";
        detail.textContent = cardData.detail;
        const state = document.createElement("span");
        state.className = (cardData.route || cardData.workspace === "evaluation") ? "md-bpd__card-state is-ready" : "md-bpd__card-state is-guide";
        state.textContent = (cardData.route || cardData.workspace === "evaluation") ? "Ruang kerja tersedia" : "Panduan kerja BPD";
        top.append(kicker, name, detail, state);
        card.append(top, createFlow(cardData));
        const actions = document.createElement("div");
        actions.className = "md-bpd__actions";
        const button = document.createElement("button");
        button.type = "button";
        button.className = "md-bpd__open";
        button.textContent = cardData.workspace === "evaluation" ? "Buka ruang evaluasi" : "Buka ruang kerja";
        button.addEventListener("click", () => {
          if (cardData.workspace === "evaluation") openEvaluationWorkspace(shell, profile);
          else openCardWorkspace(shell, cardData, profile);
        });
        actions.append(button);
        card.append(actions);
        grid.append(card);
      });
      section.append(heading, grid);
      shell.append(section);
    });

    const note = document.createElement("p");
    note.className = "md-bpd__notice";
    note.textContent = "BPD menjalankan fungsi permusyawaratan dan pengawasan. Ruang kerja kartu selain Evaluasi saat ini menyediakan pencatatan sementara pada sesi browser serta unduh JSON/cetak; penyimpanan terpusat ke server belum diaktifkan. BPD tidak mengelola pembukuan Bendahara, data induk penduduk, atau pelaksanaan teknis pembangunan.";
    shell.append(note);
    root.replaceChildren(shell);
    return { destroy() { root.replaceChildren(); } };
  }
  window.MenuiWawongkolonobpd = Object.freeze({ mount, metadata: MODULE });
})(window);
