(function(){
 'use strict';
 const groups=[
  {title:'1. Kepemimpinan dan Tata Kelola Pemerintahan',desc:'Kepala Desa memimpin penyelenggaraan pemerintahan, menetapkan arahan dan keputusan sesuai kewenangan, membina perangkat, serta memastikan pekerjaan ditindaklanjuti.',items:[
   ['evaluations','Arahan, Disposisi & Tindak Lanjut','Berikan arahan tertulis, tentukan penanggung jawab, tenggat, dan periksa penyelesaian.','✓'],
   ['tasks','Penugasan dan Evaluasi Hasil','Pantau pekerjaan perangkat, laporan kemajuan, hasil, dan perbaikan.','▤'],
   ['agendas','Agenda dan Rapat Pemerintahan','Susun agenda, jadwal rapat, peserta, notulen, dan keputusan rapat.','▦'],
   ['officeAttendance','Pengawasan Kehadiran Aparatur','Tinjau rekap hadir, izin, sakit, dan cuti; koreksi dilakukan petugas berwenang.','◷']
  ]},
  {title:'2. Pelayanan dan Administrasi Masyarakat',desc:'Kepala Desa mengawasi mutu pelayanan dan mengambil keputusan pada tahap yang menjadi kewenangannya. Input teknis dan validasi awal dilakukan petugas.',items:[
   ['residents','Pengawasan Data Penduduk','Tinjau ringkasan dan laporan kependudukan sesuai hak akses.','♧'],
   ['households','Pengawasan Data Keluarga','Periksa rekap keluarga dan temuan administrasi tanpa membuka data yang tidak diperlukan.','⌂'],
   ['mutations','Persetujuan dan Pengawasan Mutasi','Tinjau hasil verifikasi mutasi masuk, keluar, dan perubahan status penduduk.','↔'],
   ['letters','Persetujuan Pelayanan Surat','Periksa permohonan yang telah diverifikasi; setujui atau kembalikan disertai alasan.','✉'],
   ['correspondence','Surat Masuk, Keluar dan Disposisi','Tinjau surat dinas, beri disposisi, penerima, dan batas tindak lanjut.','▧'],
   ['serviceMonitor','Evaluasi Pelayanan Masyarakat','Pantau volume layanan, waktu penyelesaian, keluhan, dan hambatan.','▥'],
   ['fieldReports','Laporan Dusun dan Lingkungan','Terima laporan wilayah, tentukan tindak lanjut, dan pantau penyelesaiannya.','⚑']
  ]},
  {title:'3. Perencanaan dan Pengawasan Pembangunan Desa',desc:'Kepala Desa mengarahkan prioritas dan mengawasi pelaksanaan pembangunan. Pelaksana kegiatan tetap bertanggung jawab atas pekerjaan teknis dan bukti pelaksanaan.',items:[
   ['programMonitor','Rencana dan Progres Pembangunan','Periksa nama kegiatan, lokasi, sumber dana, target waktu, penanggung jawab, progres, dan kendala.','◈'],
   ['programEvidence','Dokumentasi Pembangunan','Tinjau foto sebelum, selama, dan sesudah pekerjaan, berita acara, serta bukti hasil.','▧'],
   ['activities','Kegiatan dan Program Desa','Pantau jadwal, pelaksana, sasaran, keluaran, hambatan, dan evaluasi kegiatan.','◉']
  ]},
  {title:'4. Pengawasan Keuangan Desa',desc:'Kepala Desa mengawasi pelaksanaan APBDes dan meninjau laporan. Pencatatan transaksi, pembayaran, dan pembukuan tetap dilakukan Bendahara/pelaksana sesuai kewenangan.',items:[
   ['finance','Pengawasan APBDes dan Laporan Keuangan','Tinjau ringkasan anggaran, realisasi, laporan, bukti pendukung, serta catatan pemeriksaan.','▥'],
   ['programFinance','Realisasi Anggaran Program','Bandingkan rencana dan realisasi program serta tindak lanjuti selisih atau bukti yang belum lengkap.','▤']
  ]},
  {title:'5. Pembinaan dan Pemberdayaan Masyarakat',desc:'Kepala Desa mendorong partisipasi, pembinaan kelembagaan, ketertiban, kerukunan, serta kegiatan sosial dan ekonomi masyarakat.',items:[
   ['fieldReports','Kebutuhan dan Usulan Wilayah','Tinjau kebutuhan dusun/lingkungan dan tentukan tindak lanjut sesuai prioritas.','⚑'],
   ['activities','Pembinaan dan Kegiatan Kemasyarakatan','Pantau kegiatan sosial, pemberdayaan, kelembagaan, dan hasil yang dicapai.','◉']
  ]},
  {title:'6. Pelaporan dan Pertanggungjawaban',desc:'Kepala Desa meninjau laporan penyelenggaraan pemerintahan, memastikan tindak lanjut hasil evaluasi, dan menjaga dokumen resmi.',items:[
   ['reports','Laporan Penyelenggaraan Pemerintahan Desa','Periksa capaian, kendala, tindak lanjut, dan laporan berkala.','▧'],
   ['archive','Arsip Keputusan dan Dokumen Resmi','Cari dan tinjau surat, keputusan, laporan, dan dokumen sesuai hak akses.','▤'],
   ['circulars','Surat Edaran dan Instruksi Kecamatan','Baca instruksi resmi dan laporkan pelaksanaan tindak lanjut.','✉']
  ]}
 ];
 const flow=[
  ['Terima laporan atau usulan','Warga, perangkat, dusun, agenda, dan surat resmi.'],
  ['Periksa kewenangan dan bukti','Tinjau kelengkapan, urgensi, aturan, dan pihak penanggung jawab.'],
  ['Tetapkan arahan atau keputusan','Catat keputusan, petugas, keluaran, serta tenggat.'],
  ['Perangkat melaksanakan','Setiap perangkat bekerja sesuai tugas dan kewenangannya.'],
  ['Periksa hasil dan bukti','Tinjau laporan, dokumen, foto, dan catatan kendala.'],
  ['Setujui atau minta perbaikan','Berikan keputusan dan alasan yang dapat ditelusuri.'],
  ['Arsipkan dan evaluasi','Simpan riwayat dan pantau tindak lanjut berikutnya.']
 ];
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function mount({root,profile,onNavigate}){
  if(!root||profile?.role!=='kepala_desa')return false;
  const nav=document.getElementById('nav');
  const available=id=>{const b=nav?.querySelector('[data-tab="'+id+'"]');return !!b&&!b.classList.contains('hidden')&&!b.disabled;};
  const rendered=groups.map((g,i)=>{
   const items=g.items.filter(x=>available(x[0]));
   if(!items.length)return '';
   return '<section class="torukuno-job-group"><h3>'+esc(g.title)+'</h3><p>'+esc(g.desc)+'</p><div class="torukuno-job-grid">'+items.map(x=>'<button type="button" class="torukuno-job-card" data-job-tab="'+esc(x[0])+'"><strong><span>'+esc(x[3])+'</span>'+esc(x[1])+'</strong><small>'+esc(x[2])+'</small><em>Buka isi pekerjaan →</em></button>').join('')+'</div></section>';
  }).join('');
  root.classList.remove('hidden');
  root.innerHTML='<header class="torukuno-job-header"><span>KEPALA DESA · TORUKUNO</span><h2>Ruang Kerja dan Pelaksanaan Tugas Kepala Desa</h2><p>Pusat pekerjaan pimpinan Desa Torukuno: memimpin, memutuskan, membina, mengawasi, mengevaluasi, dan mempertanggungjawabkan penyelenggaraan pemerintahan desa.</p></header>'+
   '<section class="torukuno-job-flow"><h3>Alur kerja Kepala Desa</h3><ol>'+flow.map(x=>'<li><strong>'+esc(x[0])+'</strong><small>'+esc(x[1])+'</small></li>').join('')+'</ol></section>'+rendered+
   '<section class="torukuno-job-boundary"><strong>Batas kewenangan jabatan</strong><p>Kepala Desa memimpin dan mengawasi. Sekretaris Desa mengoordinasikan administrasi; Operator melakukan input dan pengolahan data; Bendahara mencatat transaksi dan pembayaran; pelaksana kegiatan mengerjakan pekerjaan teknis. Setiap keputusan Kepala Desa harus memiliki dasar, catatan, dan jejak tindak lanjut.</p><p>Data warga dan keuangan tetap mengikuti hak akses akun serta wilayah penugasan Desa Torukuno.</p></section>';
  root.querySelectorAll('[data-job-tab]').forEach(btn=>btn.addEventListener('click',()=>{
   const tab=btn.dataset.jobTab;
   if(!available(tab)){btn.insertAdjacentHTML('beforeend','<small>Ruang ini belum tersedia untuk akun ini.</small>');return;}
   onNavigate?.(tab);
   document.getElementById(tab)?.scrollIntoView({behavior:'smooth',block:'start'});
  }));
  return true;
 }
 window.MenuiTorukunoKepalaDesa={mount};
})();