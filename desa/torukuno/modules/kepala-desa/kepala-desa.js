(function(){
 'use strict';

 const detail={
  evaluations:{purpose:'Mencatat arahan dan keputusan Kepala Desa agar setiap pekerjaan memiliki penanggung jawab, batas waktu, alasan, dan bukti penyelesaian.',steps:['Catat masalah, usulan, atau hasil pemeriksaan yang memerlukan arahan.','Tentukan keputusan/arahan, perangkat penanggung jawab, prioritas, dan tenggat.','Pantau laporan pelaksanaan; minta perbaikan bila hasil belum sesuai.','Tutup tindak lanjut setelah bukti dan hasil diperiksa.'],output:'Register arahan, keputusan, penanggung jawab, tenggat, status, dan riwayat tindak lanjut.',authority:'Kepala Desa menetapkan arahan/keputusan. Perangkat terkait melaksanakan dan melaporkan hasil.'},
  tasks:{purpose:'Menjadi pusat pencatatan arahan dan keputusan Kepala Desa sekaligus pemantauan penugasan perangkat sampai hasilnya diperiksa dan ditutup.',steps:['Catat masalah, usulan, laporan, atau hasil pemeriksaan yang memerlukan arahan.','Periksa dasar dan kewenangan; tentukan keputusan/arahan serta alasan bila diperlukan.','Tetapkan perangkat penerima tugas, target keluaran, prioritas, dan tenggat.','Pantau kemajuan serta kendala yang dilaporkan oleh penerima tugas.','Periksa laporan dan bukti hasil; minta perbaikan bila belum sesuai.','Tutup penugasan setelah hasil dinilai dan seluruh tindak lanjut dicatat.'],output:'Register arahan dan keputusan, daftar tugas, alasan, penerima tugas, target, tenggat, status, bukti hasil, evaluasi, serta riwayat tindak lanjut.',authority:'Kepala Desa menetapkan arahan/keputusan dan mengevaluasi hasil. Sekretaris Desa mengoordinasikan administrasi; perangkat penerima tugas melaksanakan dan melaporkan hasil.'},
  agendas:{purpose:'Mengendalikan agenda pemerintahan, rapat, musyawarah, dan kegiatan resmi desa.',steps:['Periksa tanggal, tempat, tujuan, dan peserta.','Pastikan bahan rapat dan penanggung jawab tersedia.','Tinjau notulen, keputusan, dan daftar tindak lanjut.','Pantau penyelesaian keputusan rapat.'],output:'Kalender agenda, daftar peserta, notulen, keputusan, dan tindak lanjut.',authority:'Kepala Desa memimpin/menetapkan agenda sesuai kewenangan; Sekretaris Desa membantu administrasi.'},
  officeAttendance:{purpose:'Mengawasi kehadiran aparatur melalui rekap yang tercatat, tanpa mengubah catatan kehadiran petugas.',steps:['Tinjau rekap hadir, izin, sakit, dan cuti.','Periksa anomali atau catatan yang memerlukan klarifikasi.','Minta penjelasan kepada petugas/atasan terkait.','Catat tindak lanjut sesuai aturan kepegawaian.'],output:'Rekap kehadiran, daftar ketidakhadiran, klarifikasi, dan tindak lanjut.',authority:'Kepala Desa melakukan pengawasan. Pencatatan dan koreksi mengikuti peran petugas berwenang.'},
  residents:{purpose:'Meninjau ringkasan kependudukan desa untuk perencanaan dan pengawasan layanan, bukan mengambil alih input operator.',steps:['Tinjau jumlah dan ringkasan penduduk.','Periksa laporan perubahan atau data yang perlu diverifikasi.','Teruskan koreksi kepada Operator/Sekretaris Desa.','Pantau penyelesaian dan riwayat perubahan.'],output:'Ringkasan penduduk, temuan data, dan daftar koreksi/tindak lanjut.',authority:'Operator melakukan input dan pemutakhiran. Kepala Desa mengawasi sesuai hak akses.'},
  households:{purpose:'Mengawasi kelengkapan administrasi keluarga dan ringkasan KK tanpa mengubah data teknis secara langsung.',steps:['Tinjau jumlah KK dan kelengkapan rekap.','Periksa laporan KK ganda atau anggota yang perlu diklarifikasi.','Tugaskan verifikasi kepada Operator/Sekretaris Desa.','Tinjau hasil koreksi dan jejak perubahan.'],output:'Rekap KK, daftar temuan, dan status verifikasi.',authority:'Operator mengelola data teknis KK; akses data pribadi dibatasi sesuai kebutuhan tugas.'},
  mutations:{purpose:'Memeriksa hasil verifikasi pengajuan pindah datang, pindah keluar, kelahiran, kematian, atau perubahan data sebelum keputusan.',steps:['Buka daftar pengajuan dan status pemeriksaan.','Pastikan dokumen dan verifikasi petugas lengkap.','Setujui atau tolak sesuai kewenangan dengan alasan yang jelas.','Pastikan keputusan masuk ke riwayat dan ditindaklanjuti petugas.'],output:'Keputusan mutasi, alasan, dokumen pendukung, dan riwayat proses.',authority:'Operator mencatat; Sekretaris Desa memeriksa administrasi; Kepala Desa memutuskan jika alur/aturan menetapkan demikian.'},
  letters:{purpose:'Menilai permohonan surat yang telah diperiksa petugas dan memberikan keputusan pada tahap kewenangan Kepala Desa.',steps:['Periksa identitas pemohon dan kelengkapan berkas yang telah diverifikasi.','Tinjau jenis surat dan dasar penerbitannya.','Setujui atau kembalikan/tolak dengan alasan.','Pastikan surat final, tanda tangan, nomor, dan arsip tercatat.'],output:'Status permohonan, alasan keputusan, surat final, dan jejak persetujuan.',authority:'Operator menyiapkan data; Sekretaris Desa memeriksa; Kepala Desa menandatangani/menyetujui sesuai ketentuan.'},
  correspondence:{purpose:'Memantau surat masuk dan keluar serta memastikan disposisi dan tindak lanjutnya jelas.',steps:['Periksa nomor, tanggal, asal/tujuan, perihal, dan lampiran.','Berikan disposisi kepada perangkat/bidang yang tepat.','Tetapkan tenggat dan kebutuhan jawaban.','Pantau jawaban, bukti tindak lanjut, dan pengarsipan.'],output:'Register surat, disposisi, tenggat, jawaban, dan arsip.',authority:'Sekretaris Desa mengelola administrasi surat; Kepala Desa memberi disposisi/keputusan pimpinan.'},
  serviceMonitor:{purpose:'Mengevaluasi mutu layanan warga berdasarkan jumlah layanan, waktu penyelesaian, kendala, dan pengaduan.',steps:['Tinjau rekap layanan dan status penyelesaian.','Identifikasi permohonan tertunda atau keluhan berulang.','Minta penjelasan perangkat pelaksana.','Tetapkan perbaikan layanan dan pantau hasilnya.'],output:'Rekap layanan, daftar hambatan, evaluasi, dan rencana perbaikan.',authority:'Petugas layanan memproses permohonan; Kepala Desa mengawasi mutu dan tindak lanjut.'},
  fieldReports:{purpose:'Menilai laporan dusun, kondisi lingkungan, kebutuhan warga, dan usulan wilayah untuk ditindaklanjuti.',steps:['Periksa lokasi, waktu, pelapor, uraian, dan bukti laporan.','Tentukan urgensi serta perangkat/instansi penanggung jawab.','Tetapkan tindak lanjut atau masukkan ke daftar usulan perencanaan.','Pantau hasil dan berikan informasi perkembangan kepada pelapor.'],output:'Register laporan wilayah, usulan prioritas, disposisi, dan status penyelesaian.',authority:'Kepala Dusun/RT/RW menyampaikan laporan; Kepala Desa menetapkan arahan dan prioritas.'},
  programMonitor:{purpose:'Mengawasi rencana dan kemajuan pembangunan desa, termasuk lokasi, sumber dana, target, pelaksana, progres, dan kendala.',steps:['Periksa kesesuaian kegiatan dengan rencana dan APBDes.','Tinjau lokasi, volume/target, jadwal, pelaksana, dan progres.','Bandingkan kemajuan dengan target; catat keterlambatan atau risiko.','Minta laporan dan tetapkan tindak lanjut pengawasan.'],output:'Daftar kegiatan, target dan progres, kendala, arahan, serta status tindak lanjut.',authority:'Kepala Desa mengarahkan dan mengawasi. Pelaksana kegiatan bertanggung jawab atas pekerjaan teknis.'},
  programEvidence:{purpose:'Memeriksa bukti pelaksanaan pembangunan agar perkembangan dan hasil kegiatan dapat dipertanggungjawabkan.',steps:['Periksa foto sebelum, selama, dan sesudah pekerjaan.','Cocokkan tanggal, lokasi, kegiatan, dan keterangan bukti.','Tinjau berita acara, laporan pelaksana, dan dokumen pendukung.','Tandai bukti kurang lengkap untuk dilengkapi pelaksana.'],output:'Dokumentasi berurutan, daftar bukti, catatan pemeriksaan, dan kekurangan dokumen.',authority:'Pelaksana mengunggah bukti; Kepala Desa meninjau dan meminta kelengkapan.'},
  activities:{purpose:'Mengawasi kegiatan pemerintahan, sosial, pembinaan, dan pemberdayaan masyarakat serta hasilnya.',steps:['Periksa tujuan, sasaran, jadwal, lokasi, dan pelaksana.','Tinjau kehadiran/partisipasi dan keluaran kegiatan.','Catat manfaat, kendala, dan masukan warga.','Tentukan perbaikan atau tindak lanjut kegiatan.'],output:'Rencana dan realisasi kegiatan, dokumentasi, hasil, serta evaluasi.',authority:'Perangkat/panitia melaksanakan kegiatan; Kepala Desa membina dan mengevaluasi.'},
  finance:{purpose:'Meninjau ringkasan APBDes dan laporan keuangan untuk pengawasan, bukan melakukan pembukuan atau pembayaran.',steps:['Periksa pagu anggaran dan realisasi per bidang/kegiatan.','Bandingkan laporan dengan dokumen pendukung yang tersedia.','Tandai selisih, transaksi yang perlu klarifikasi, atau bukti kurang.','Minta penjelasan Bendahara/pelaksana dan catat tindak lanjut.'],output:'Ringkasan anggaran dan realisasi, temuan, klarifikasi, dan tindak lanjut.',authority:'Bendahara mencatat transaksi dan mengelola pembayaran. Kepala Desa mengawasi sesuai peraturan.'},
  programFinance:{purpose:'Membandingkan anggaran dan realisasi program pembangunan untuk melihat kemajuan serta kebutuhan klarifikasi.',steps:['Pilih program dan periksa rencana anggarannya.','Tinjau nilai realisasi dan bukti yang dilampirkan.','Bandingkan realisasi keuangan dengan progres fisik.','Catat perbedaan dan minta klarifikasi dari Bendahara/pelaksana.'],output:'Rekap rencana-realisasi, perbandingan progres, bukti, dan catatan pemeriksaan.',authority:'Bendahara/pelaksana mencatat realisasi. Kepala Desa mengawasi; tidak mengubah pembukuan.'},
  reports:{purpose:'Meninjau laporan berkala penyelenggaraan pemerintahan, pelayanan, pembangunan, dan kegiatan desa.',steps:['Periksa periode, unit pelapor, dan kelengkapan laporan.','Tinjau capaian, indikator, kendala, dan bukti.','Minta koreksi bila data tidak konsisten atau belum lengkap.','Gunakan hasilnya untuk evaluasi dan pertanggungjawaban.'],output:'Laporan berkala, daftar koreksi, rekap capaian, dan tindak lanjut.',authority:'Sekretaris Desa menghimpun administrasi; perangkat menyampaikan data bidang; Kepala Desa meninjau.'},
  archive:{purpose:'Menjaga dokumen resmi desa agar mudah ditemukan, terlindungi, dan memiliki riwayat yang jelas.',steps:['Cari dokumen berdasarkan nomor, tanggal, jenis, atau perihal.','Periksa klasifikasi, versi, dan kelengkapan metadata.','Pastikan dokumen sensitif hanya dapat diakses pihak berwenang.','Arsipkan keputusan final dan catat peminjaman/perubahan sesuai sistem.'],output:'Arsip terindeks, metadata, versi dokumen, dan riwayat akses/perubahan jika tersedia.',authority:'Pengelolaan administrasi arsip dikoordinasikan Sekretaris Desa; Kepala Desa meninjau dokumen pimpinan.'},
  circulars:{purpose:'Membaca surat edaran dan instruksi Kecamatan, menetapkan tindak lanjut desa, serta memastikan laporan pelaksanaan.',steps:['Periksa penerbit, nomor, tanggal, isi, dan tenggat instruksi.','Tentukan perangkat penanggung jawab.','Pantau pelaksanaan dan kumpulkan bukti/laporan.','Kirim jawaban atau laporan kepada Kecamatan bila diminta.'],output:'Daftar instruksi, disposisi, penanggung jawab, tenggat, dan bukti tindak lanjut.',authority:'Kepala Desa menetapkan tindak lanjut desa; perangkat melaksanakan sesuai bidang.'}
 };


 const reviewChecks={
  evaluations:['Setiap arahan memiliki dasar dan tanggal.','Penanggung jawab serta tenggat ditetapkan.','Bukti pelaksanaan dan status tindak lanjut tersedia.'],
  tasks:['Arahan/keputusan memiliki dasar, tanggal, dan alasan yang tercatat.','Penerima tugas sesuai jabatan serta kewenangan.','Target keluaran, prioritas, dan tenggat ditetapkan dengan jelas.','Kemajuan, kendala, laporan, dan bukti hasil tersedia.','Hasil diperiksa; perbaikan dan penutupan memiliki riwayat.'],
  agendas:['Tujuan, peserta, tempat, dan jadwal jelas.','Bahan rapat serta undangan tersedia.','Notulen, keputusan, dan tindak lanjut tercatat.'],
  officeAttendance:['Rekap berasal dari pencatatan petugas yang berwenang.','Ketidaksesuaian diklarifikasi, bukan diubah sepihak.','Tindak lanjut mengikuti ketentuan aparatur.'],
  residents:['Ringkasan tidak membuka NIK atau data sensitif tanpa kebutuhan.','Temuan diteruskan kepada Operator untuk verifikasi.','Koreksi memiliki alasan dan riwayat.'],
  households:['Akses KK dibatasi sesuai kebutuhan tugas.','Data ganda/anggota tidak sesuai diverifikasi Operator.','Perubahan tersimpan dengan jejak pemeriksaan.'],
  mutations:['Jenis mutasi dan dokumen persyaratan diperiksa.','Perubahan data kependudukan mengikuti prosedur instansi berwenang.','Keputusan desa hanya pada tahap yang memang menjadi kewenangan desa.'],
  letters:['Jenis surat dan dasar penerbitan diperiksa.','Verifikasi petugas dan persyaratan pemohon lengkap.','Penandatanganan dilakukan pejabat yang berwenang.'],
  correspondence:['Register surat lengkap dan nomor/tanggal konsisten.','Disposisi memiliki penerima dan tenggat.','Jawaban serta bukti tindak lanjut diarsipkan.'],
  serviceMonitor:['Waktu layanan dan status dihitung dari data yang tercatat.','Keluhan ditangani tanpa membuka identitas pelapor ke publik.','Perbaikan memiliki penanggung jawab dan target.'],
  fieldReports:['Lokasi, waktu, sumber laporan, dan bukti jelas.','Urgensi serta pihak yang berwenang ditentukan.','Pelapor mendapat perkembangan tindak lanjut.'],
  programMonitor:['Kegiatan sesuai dokumen perencanaan dan APBDes.','Lokasi, target, jadwal, pelaksana, dan progres diperiksa.','Temuan diteruskan kepada pelaksana untuk perbaikan.'],
  programEvidence:['Foto dan dokumen sesuai kegiatan, lokasi, dan periode.','Bukti fisik dicocokkan dengan laporan pelaksana.','Kekurangan bukti dicatat dan diminta dilengkapi.'],
  activities:['Tujuan, penerima manfaat, jadwal, dan pelaksana jelas.','Partisipasi dan keluaran kegiatan terdokumentasi.','Evaluasi manfaat dan tindak lanjut tersedia.'],
  finance:['Pemeriksaan berdasarkan laporan dan bukti yang sah.','Selisih/ketidaksesuaian dimintakan klarifikasi.','Kepala Desa tidak melakukan pembukuan atau pembayaran melalui kartu ini.'],
  programFinance:['Realisasi keuangan dan progres fisik dibandingkan.','Bukti transaksi dan laporan pelaksana ditinjau.','Perbedaan dicatat untuk klarifikasi Bendahara/pelaksana.'],
  reports:['Periode, sumber data, dan unit pelapor jelas.','Capaian didukung indikator serta bukti.','Koreksi dan penyampaian laporan tercatat.'],
  archive:['Dokumen final memiliki nomor, tanggal, klasifikasi, dan versi.','Hak akses dokumen sensitif dibatasi.','Riwayat akses/perubahan tersedia bila didukung sistem.'],
  circulars:['Instruksi berasal dari instansi dan dokumen resmi.','Perangkat penanggung jawab dan tenggat ditetapkan.','Bukti pelaksanaan dan laporan balasan tersimpan.']
 };
 Object.keys(reviewChecks).forEach(id=>{if(detail[id])detail[id].review=reviewChecks[id];});

 const cardFlows={
   "evaluations": [
     "Terima masalah, usulan, atau laporan",
     "Periksa dasar dan kewenangan",
     "Tetapkan arahan, alasan, penanggung jawab, dan tenggat",
     "Pantau pelaksanaan dan bukti",
     "Minta perbaikan bila belum sesuai",
     "Tutup dan arsipkan tindak lanjut"
   ],
   "tasks": [
     "Catat masalah, usulan, laporan, atau kebutuhan arahan",
     "Periksa dasar dan kewenangan; tetapkan keputusan serta alasan",
     "Tentukan penerima tugas, target, prioritas, dan tenggat",
     "Perangkat melaksanakan tugas dan melaporkan kemajuan",
     "Kepala Desa memeriksa laporan serta bukti hasil",
     "Minta perbaikan atau tutup dan arsipkan tindak lanjut"
   ],
   "agendas": [
     "Susun agenda dan tujuan",
     "Tentukan jadwal, tempat, dan peserta",
     "Siapkan undangan serta bahan",
     "Laksanakan rapat atau musyawarah",
     "Catat notulen dan keputusan",
     "Pantau tindak lanjut dan arsipkan"
   ],
   "officeAttendance": [
     "Ambil rekap kehadiran resmi",
     "Periksa hadir, izin, sakit, dan cuti",
     "Identifikasi catatan yang perlu klarifikasi",
     "Minta penjelasan petugas terkait",
     "Catat tindak lanjut sesuai aturan",
     "Arsipkan hasil pengawasan"
   ],
   "residents": [
     "Tinjau ringkasan data penduduk",
     "Periksa temuan atau perubahan data",
     "Teruskan verifikasi kepada Operator",
     "Operator memeriksa dokumen dan data",
     "Tinjau hasil koreksi serta riwayat",
     "Arsipkan hasil pengawasan"
   ],
   "households": [
     "Tinjau ringkasan data KK",
     "Identifikasi data ganda atau tidak lengkap",
     "Tugaskan Operator melakukan verifikasi",
     "Operator memeriksa dokumen keluarga",
     "Tinjau hasil dan jejak perubahan",
     "Arsipkan status pemeriksaan"
   ],
   "mutations": [
     "Terima pengajuan dan dokumen mutasi",
     "Operator memeriksa identitas dan berkas",
     "Sekdes memeriksa administrasi",
     "Tentukan tahap keputusan sesuai kewenangan",
     "Catat alasan keputusan dan tindak lanjut",
     "Simpan dokumen serta riwayat mutasi"
   ],
   "letters": [
     "Terima permohonan yang telah diverifikasi",
     "Periksa identitas, jenis surat, dan persyaratan",
     "Sekdes memastikan kelengkapan administrasi",
     "Kepala Desa menyetujui atau mengembalikan dengan alasan bila berwenang",
     "Pejabat berwenang menandatangani dan petugas menerbitkan",
     "Arsipkan surat dan status pelayanan"
   ],
   "correspondence": [
     "Terima dan registrasi surat",
     "Periksa nomor, tanggal, asal, perihal, dan lampiran",
     "Kepala Desa menelaah dan memberi disposisi",
     "Tentukan penerima disposisi dan tenggat",
     "Perangkat menindaklanjuti dan menyiapkan jawaban",
     "Arsipkan surat dan bukti tindak lanjut"
   ],
   "serviceMonitor": [
     "Ambil rekap pelayanan",
     "Periksa jumlah, waktu, dan status layanan",
     "Tinjau keluhan serta layanan tertunda",
     "Minta klarifikasi perangkat pelaksana",
     "Tetapkan perbaikan dan penanggung jawab",
     "Ukur hasil perbaikan dan arsipkan evaluasi"
   ],
   "fieldReports": [
     "Terima laporan dari dusun atau wilayah",
     "Periksa pelapor, waktu, lokasi, dan bukti",
     "Klasifikasikan urgensi dan kebutuhan",
     "Tentukan perangkat atau instansi penanggung jawab",
     "Pantau penanganan dan informasikan perkembangan",
     "Arsipkan laporan dan hasil"
   ],
   "programMonitor": [
     "Tinjau rencana dan dokumen APBDes",
     "Periksa lokasi, target, jadwal, dan pelaksana",
     "Pantau progres fisik dan kendala",
     "Bandingkan progres dengan target",
     "Minta klarifikasi atau tindakan koreksi",
     "Catat hasil pengawasan dan arsipkan"
   ],
   "programEvidence": [
     "Pelaksana mengunggah foto dan dokumen",
     "Periksa tanggal, lokasi, dan jenis kegiatan",
     "Cocokkan bukti dengan laporan pekerjaan",
     "Periksa berita acara dan dokumen pendukung",
     "Minta pelengkap bila bukti belum cukup",
     "Validasi dan arsipkan dokumentasi"
   ],
   "activities": [
     "Tetapkan tujuan, sasaran, dan rencana kegiatan",
     "Tentukan jadwal, lokasi, dan pelaksana",
     "Laksanakan kegiatan bersama masyarakat",
     "Catat peserta, keluaran, dan dokumentasi",
     "Evaluasi manfaat serta kendala",
     "Tentukan tindak lanjut dan arsipkan"
   ],
   "finance": [
     "Terima ringkasan APBDes dan laporan keuangan",
     "Periksa pagu dan realisasi",
     "Tinjau bukti pendukung yang tersedia",
     "Minta klarifikasi Bendahara atas selisih atau kekurangan",
     "Catat temuan dan tindak lanjut pengawasan",
     "Arsipkan hasil pemeriksaan"
   ],
   "programFinance": [
     "Pilih program dan tinjau anggarannya",
     "Periksa nilai realisasi dan bukti transaksi",
     "Tinjau progres fisik kegiatan",
     "Bandingkan realisasi keuangan dengan progres fisik",
     "Minta klarifikasi bila ada perbedaan",
     "Catat evaluasi dan arsipkan"
   ],
   "reports": [
     "Himpun laporan dari perangkat",
     "Periksa periode dan kelengkapan data",
     "Tinjau capaian, indikator, dan bukti",
     "Minta koreksi bila ada ketidaksesuaian",
     "Tinjau laporan final dan penyampaiannya",
     "Arsipkan laporan serta bukti pengiriman"
   ],
   "archive": [
     "Terima dokumen final",
     "Periksa nomor, tanggal, klasifikasi, dan versi",
     "Tetapkan hak akses sesuai tingkat kerahasiaan",
     "Simpan dan indekskan dokumen",
     "Catat perubahan atau peminjaman bila tersedia",
     "Pastikan dokumen dapat ditemukan kembali"
   ],
   "circulars": [
     "Terima surat edaran atau instruksi Kecamatan",
     "Periksa keaslian, isi, dan tenggat",
     "Tentukan perangkat penanggung jawab",
     "Buat disposisi dan pantau pelaksanaan",
     "Kumpulkan bukti serta laporan tindak lanjut",
     "Kirim laporan bila diminta dan arsipkan"
   ]
 };
 const groups=[
  {title:'A. Kepemimpinan, Keputusan dan Pembinaan',desc:'Memimpin, menetapkan arahan, mengoordinasikan tindak lanjut, dan mengawasi aparatur.',items:[
   ['tasks','Pusat Arahan, Penugasan & Evaluasi Hasil','Buat arahan dan tugas, tetapkan tenggat, pantau laporan, dan evaluasi hasil.','✓'],
   ['agendas','Agenda Pemerintahan Desa','Pantau jadwal rapat, kunjungan, kegiatan, dan peserta.','▦'],
   ['officeAttendance','Pemantauan Kehadiran Aparatur','Pantau rekap kehadiran sesuai kewenangan.','◷'],
   ['activities','Kegiatan Pemerintahan Desa','Pantau pelaksanaan, penanggung jawab, kendala, dan hasil.','◉']]},
  {title:'B. Pelayanan, Administrasi dan Perlindungan Warga',desc:'Mengawasi data, proses pelayanan, persuratan, dan kualitas layanan tanpa mengambil alih input teknis.',items:[
   ['residents','Ringkasan Data Penduduk','Tinjau statistik dan laporan kependudukan sesuai hak akses.','♧'],
   ['households','Ringkasan Keluarga','Pantau rekap keluarga tanpa membuka identitas yang dibatasi.','⌂'],
   ['mutations','Pengawasan Mutasi Penduduk','Tinjau usulan penduduk masuk/keluar dan status verifikasi.','↔'],
   ['letters','Persetujuan Pelayanan Surat','Periksa surat terverifikasi dan berikan keputusan/catatan.','✉'],
   ['correspondence','Surat Masuk, Keluar & Disposisi','Baca surat dinas dan tentukan tindak lanjut.','▤'],
   ['serviceMonitor','Pengawasan Pelayanan Masyarakat','Pantau jumlah permohonan, penyelesaian, dan keluhan.','▥'],
   ['fieldReports','Laporan Dusun & Lingkungan','Tinjau laporan Kepala Dusun dan kebutuhan wilayah.','⚑']]},
  {title:'C. Pembangunan Desa dan Pengawasan Keuangan',desc:'Mengarahkan prioritas dan mengawasi kemajuan serta bukti pembangunan; pekerjaan teknis dilakukan pelaksana.',items:[
   ['programMonitor','Rencana & Progres Pembangunan','Pantau kegiatan, lokasi, target, progres, dan kendala.','◈'],
   ['programFinance','Realisasi Program Pembangunan','Tinjau ringkasan rencana dan realisasi kegiatan.','▤'],
   ['programEvidence','Dokumentasi Pembangunan','Periksa foto, dokumen, berita acara, dan bukti kemajuan.','▧'],
   ['finance','Pengawasan APB Desa','Tinjau ringkasan anggaran dan realisasi sesuai hak akses.','▥']]},
  {title:'D. Pelaporan dan Dokumen Pemerintahan',desc:'Meninjau laporan pemerintahan, menjaga dokumen resmi, dan memastikan instruksi Kecamatan ditindaklanjuti.',items:[
   ['reports','Laporan Penyelenggaraan Pemerintahan Desa','Tinjau capaian, masalah, dan laporan pertanggungjawaban.','▧'],
   ['archive','Arsip, Keputusan & Dokumen Resmi','Telusuri dokumen resmi sesuai hak akses.','▤'],
   ['circulars','Surat Edaran & Instruksi Kecamatan','Baca instruksi resmi dan pantau tindak lanjut.','✉']]}
 ];
 const flow=[['Terima aspirasi, permohonan, laporan, atau instruksi','Sumber: warga, BPD, perangkat desa, Kepala Dusun, dan Kecamatan.'],['Pilah urusan dan pastikan kewenangan','Tentukan apakah urusan menjadi kewenangan Kepala Desa, perangkat, atau instansi lain.'],['Periksa kelengkapan dan dasar keputusan','Tinjau dokumen, data pendukung, aturan, risiko, serta kebutuhan klarifikasi.'],['Tetapkan arahan, disposisi, atau keputusan','Catat dasar, hasil keputusan, alasan, penanggung jawab, dan tenggat; keputusan yang bukan kewenangan desa diteruskan.'],['Perangkat menjalankan tugas sesuai jabatan','Sekdes mengoordinasikan administrasi; Operator mengelola data; Bendahara mengelola pembukuan; pelaksana mengerjakan kegiatan.'],['Kepala Desa mengawasi hasil dan meminta perbaikan','Bandingkan keluaran dengan target, periksa bukti, dan minta klarifikasi tanpa mengambil alih pekerjaan teknis.'],['Tutup tindak lanjut dan arsipkan','Pastikan status, dokumen final, alasan, dan riwayat tindak lanjut tercatat.']];
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function mount({root,profile,onNavigate}){
  if(!root||profile?.role!=='kepala_desa')return false;
  const nav=document.getElementById('nav');
  const available=id=>{
   // Modul finance yang tertanam di portal pusat masih khusus Wawongkolono.
   // Jangan pernah membuka modul itu dari akun Kepala Desa Torukuno.
   if(id==='finance')return false;
   const button=nav?.querySelector('[data-tab="'+id+'"]');
   const module=document.getElementById(id);
   return !!button&&!button.classList.contains('hidden')&&!!module&&module.classList.contains('module');
  };
  const cardAvailable=id=>available(id)||(id==='finance'&&profile?.role==='kepala_desa'&&profile?.scope_type==='desa');
  const rendered=groups.map(group=>{
   const items=group.items.filter(item=>cardAvailable(item[0]));
   if(!items.length)return '';
   return '<section class="torukuno-job-group"><h3>'+esc(group.title)+'</h3><p>'+esc(group.desc)+'</p><div class="torukuno-job-grid">'+items.map(item=>
    '<article class="torukuno-job-item"><button type="button" class="torukuno-job-card" data-detail-tab="'+esc(item[0])+'" aria-expanded="false"><strong><span>'+esc(item[3])+'</span>'+esc(item[1])+'</strong><small>'+esc(item[2])+'</small><em>Lihat isi kartu ↓</em></button></article>'
   ).join('')+'</div></section>';
  }).join('');
  // Samakan istilah modul bersama dengan kewenangan dan wilayah Torukuno.
  const programHeading=document.querySelector('#programMonitor h2');
  const programIntro=document.querySelector('#programMonitor > p.muted');
  if(programHeading)programHeading.textContent='Pengawasan Rencana dan Progres Pembangunan Desa Torukuno';
  if(programIntro)programIntro.textContent='Kepala Desa Torukuno meninjau rencana, lokasi, sumber pendanaan, target, progres fisik, kendala, serta bukti pelaksanaan. Input progres dan dokumentasi dilakukan oleh perangkat/pelaksana sesuai penugasan.';
  const financeIntro=document.querySelector('#programFinance > p.muted');
  if(financeIntro)financeIntro.textContent='Kepala Desa Torukuno meninjau ringkasan anggaran program, realisasi yang dilaporkan, bukti pendukung, dan selisih yang perlu diklarifikasi. Pembukuan dan pembayaran tetap menjadi kewenangan Bendahara. Data transaksi tidak boleh diubah melalui ruang pengawasan ini.';
  root.classList.remove('hidden');
  root.innerHTML='<header class="torukuno-job-header"><span>KEPALA DESA · TORUKUNO</span><h2>Ruang Kerja dan Pelaksanaan Tugas Kepala Desa</h2><p>Pusat pekerjaan pimpinan Desa Torukuno: memimpin, memutuskan, membina, mengawasi, mengevaluasi, dan mempertanggungjawabkan penyelenggaraan pemerintahan desa.</p></header><section class="torukuno-job-flow"><h3>Alur kerja Kepala Desa</h3><ol>'+flow.map(x=>'<li><strong>'+esc(x[0])+'</strong><small>'+esc(x[1])+'</small></li>').join('')+'</ol></section>'+rendered+'<section class="torukuno-job-boundary"><strong>Batas kewenangan jabatan</strong><p>Kepala Desa memimpin dan mengawasi. Sekretaris Desa mengoordinasikan administrasi; Operator melakukan input dan pengolahan data; Bendahara mencatat transaksi dan pembayaran; pelaksana kegiatan mengerjakan pekerjaan teknis. Setiap keputusan harus memiliki dasar, catatan, alasan, dan jejak tindak lanjut.</p><p>Data warga dan keuangan tetap mengikuti hak akses akun serta wilayah penugasan Desa Torukuno.</p></section>'+'<div class="torukuno-detail-modal" data-torukuno-modal hidden><div class="torukuno-modal-backdrop" data-modal-close></div><section class="torukuno-modal-dialog" role="dialog" aria-modal="true" aria-labelledby="torukuno-modal-title"><header><h3 id="torukuno-modal-title">Rincian Tugas Kepala Desa</h3><button type="button" class="torukuno-modal-close" data-modal-close aria-label="Tutup">×</button></header><div class="torukuno-modal-body" data-modal-body></div></section></div>';
  const modal=root.querySelector('[data-torukuno-modal]');
  const modalBody=root.querySelector('[data-modal-body]');
  const closeModal=()=>{if(modal)modal.hidden=true;root.querySelectorAll('[data-detail-tab]').forEach(x=>x.setAttribute('aria-expanded','false'));};
  root.querySelectorAll('[data-modal-close]').forEach(button=>button.addEventListener('click',closeModal));
  modalBody.addEventListener('click',event=>{const action=event.target.closest('[data-open-workspace]');if(!action)return;const tab=action.dataset.openWorkspace;const kadesTaskAccess=tab==='tasks'&&profile?.role==='kepala_desa'&&profile?.scope_type==='desa'&&!!document.getElementById('tasks')?.classList.contains('module');if((!available(tab)&&!kadesTaskAccess)||typeof onNavigate!=='function')return;closeModal();onNavigate(tab);});
  root.querySelectorAll('[data-detail-tab]').forEach(button=>button.addEventListener('click',()=>{
   const id=button.dataset.detailTab;
   const data=detail[id];
   if(!data||!modal||!modalBody)return;
   modalBody.innerHTML='<h4>Ruang lingkup pekerjaan</h4><p>'+esc(data.purpose)+'</p><h4>Langkah kerja</h4><ol>'+data.steps.map(step=>'<li>'+esc(step)+'</li>').join('')+'</ol><h4>Flowchart pekerjaan kartu ini</h4><ol class="torukuno-card-flow">'+(cardFlows[id]||[]).map((step,index)=>'<li><span>'+esc(step)+'</span></li>').join('')+'</ol><h4>Daftar pemeriksaan hasil kerja</h4><ul>'+(data.review||[]).map(item=>'<li>'+esc(item)+'</li>').join('')+'</ul><h4>Hasil yang harus tersedia</h4><p>'+esc(data.output)+'</p><h4>Batas kewenangan</h4><p>'+esc(data.authority)+'</p>'+(available(id)?'<div class="torukuno-card-actions">'+(id==='evaluations'&&profile?.role==='kepala_desa'&&profile?.scope_type==='desa'&&document.getElementById('tasks')?.classList.contains('module')?'<button type="button" class="torukuno-open-workspace" data-open-workspace="tasks">+ Ajukan Arahan / Tugaskan Perangkat</button><p>Formulir ini membuka Pusat Tugas Perangkat Desa. Isi pekerjaan, uraian, penerima tugas, dan tenggat; perangkat melaporkan hasil untuk diperiksa Kepala Desa.</p>':'')+'<button type="button" class="torukuno-open-workspace" data-open-workspace="'+esc(id)+'">Buka ruang kerja operasional →</button><p>Masuk ke modul kerja terkait. Hak akses akun tetap berlaku.</p></div>':'<p class="torukuno-workspace-unavailable">'+(id==='finance'?'Akses modul pembukuan dinonaktifkan untuk Torukuno karena modul yang tersedia masih terikat pada Desa Wawongkolono. Kartu pengawasan tetap ditampilkan, tetapi data keuangan lintas desa tidak akan dibuka.':'Modul operasional untuk kartu ini belum tersedia pada akun ini.')+'</p>');
   const title=modal.querySelector('#torukuno-modal-title');
   if(title)title.textContent=button.querySelector('strong')?.textContent?.trim()||'Rincian Tugas Kepala Desa';
   modal.hidden=false;
   button.setAttribute('aria-expanded','true');
  }));
  root.addEventListener('keydown',event=>{if(event.key==='Escape')closeModal();});

  return true;
 }
 window.MenuiTorukunoKepalaDesa={mount};
})();