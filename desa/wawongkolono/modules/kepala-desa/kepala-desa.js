(function(){
  'use strict';
  const groups=[
    {title:'A. Kepemimpinan, Keputusan dan Pembinaan',description:'Kepala Desa memimpin penyelenggaraan pemerintahan desa, menetapkan keputusan sesuai kewenangan, membina perangkat, serta mengendalikan tindak lanjut.',items:[
      ['tasks','Pusat Arahan, Penugasan & Evaluasi Hasil','Buat tugas untuk perangkat, tetapkan tenggat, pantau laporan, lalu setujui atau kembalikan untuk perbaikan','✓'],
      ['agendas','Agenda Pemerintahan Desa','Pantau jadwal rapat, kunjungan, kegiatan, peserta, dan status agenda','▦'],
      ['officeAttendance','Pemantauan Kehadiran Aparatur','Pantau rekap kehadiran dan tindak lanjut kedisiplinan; koreksi data dilakukan petugas berwenang','◷'],
      ['activities','Kegiatan Pemerintahan Desa','Pantau pelaksanaan kegiatan, penanggung jawab, kendala, dan hasil','◉']
    ]},
    {title:'B. Pelayanan, Administrasi dan Perlindungan Warga',description:'Kepala Desa mengawasi mutu pelayanan dan mengambil keputusan pada tahap yang menjadi kewenangannya. Pencatatan teknis tetap dilakukan petugas.',items:[
      ['residents','Ringkasan Data Penduduk','Tinjau statistik dan laporan kependudukan tanpa membuka data identitas yang dibatasi','♧'],
      ['households','Ringkasan Keluarga','Pantau rekap keluarga sesuai hak akses; nomor KK tidak ditampilkan pada ruang ini','⌂'],
      ['mutations','Pengawasan Mutasi Penduduk','Tinjau usulan penduduk masuk/keluar dan status verifikasi petugas','↔'],
      ['letters','Persetujuan Pelayanan Surat','Periksa surat yang sudah diverifikasi Sekretaris Desa; setujui atau kembalikan dengan catatan','✉'],
      ['correspondence','Surat Masuk, Keluar & Disposisi','Baca surat dinas, beri disposisi, tentukan penerima dan tenggat tindak lanjut','▤'],
      ['serviceMonitor','Pengawasan Pelayanan Masyarakat','Pantau jumlah permohonan, waktu penyelesaian, keluhan, dan hambatan layanan','▥'],
      ['fieldReports','Laporan Dusun & Lingkungan','Tinjau laporan Kepala Dusun, kondisi warga, kebutuhan wilayah, dan tindak lanjut','⚑']
    ]},
    {title:'C. Pembangunan Desa dan Pengawasan Keuangan',description:'Kepala Desa mengarahkan dan mengawasi pembangunan serta pelaksanaan APB Desa. Pembukuan dan pencatatan transaksi tetap menjadi tugas pelaksana/bendahara sesuai ketentuan.',items:[
      ['programMonitor','Rencana & Progres Pembangunan','Pantau kegiatan, lokasi, target, penanggung jawab, progres, dan kendala','◈'],
      ['programFinance','Realisasi Program Pembangunan','Tinjau ringkasan rencana dan realisasi kegiatan; jangan menggantikan pembukuan Bendahara','▤'],
      ['programEvidence','Dokumentasi Pembangunan','Periksa foto, dokumen, berita acara, dan bukti kemajuan/penyelesaian','▧'],
      ['finance','Pengawasan APB Desa','Tinjau ringkasan anggaran, pengajuan, realisasi, dan catatan pemeriksaan sesuai hak akses','▥']
    ]},
    {title:'D. Pelaporan dan Dokumen Pemerintahan',description:'Kepala Desa meninjau laporan penyelenggaraan pemerintahan dan memastikan dokumen resmi tersimpan serta dapat dipertanggungjawabkan.',items:[
      ['reports','Laporan Penyelenggaraan Pemerintahan Desa','Tinjau capaian, masalah, tindak lanjut, dan laporan pertanggungjawaban','▧'],
      ['archive','Arsip, Keputusan & Dokumen Resmi','Telusuri keputusan dan dokumen yang boleh diakses; jaga jejak versi dan persetujuan','▤'],
      ['circulars','Surat Edaran & Instruksi Kecamatan','Baca instruksi resmi dari Kecamatan dan pantau tindak lanjutnya','✉']
    ]}
  ];
  const flow=[
    ['1','Terima informasi','Laporan warga, dusun, perangkat, surat masuk, atau agenda pemerintahan.'],
    ['2','Tinjau dan tentukan kewenangan','Periksa kelengkapan, urgensi, dasar keputusan, dan pihak yang bertanggung jawab.'],
    ['3','Buat arahan atau keputusan','Tentukan petugas, keluaran yang diminta, tenggat, dan instruksi tertulis.'],
    ['4','Petugas melaksanakan','Sekdes, Operator, Bendahara, atau Kepala Dusun mengerjakan sesuai tupoksi masing-masing.'],
    ['5','Periksa hasil dan bukti','Tinjau laporan, dokumen, foto, berita acara, dan catatan kendala.'],
    ['6','Setujui atau kembalikan','Berikan persetujuan, minta perbaikan, atau tetapkan tindak lanjut berikutnya.'],
    ['7','Arsipkan dan laporkan','Simpan keputusan serta riwayat; siapkan PDF, cetak, Excel, atau Word sesuai jenis dokumen.']
  ];
  function mount(options){
    const root=options&&options.root;
    if(!root)return false;
    const onNavigate=options.onNavigate||function(){};
    root.classList.remove('hidden');
    root.innerHTML=
      '<header class="md-kades-head"><div class="md-kades-icon" aria-hidden="true">🏛️</div><div><span class="pill">RUANG KEPALA DESA · WAWONGKOLONO</span><h2>Kendali Penyelenggaraan Pemerintahan Desa</h2><p>Memimpin, menetapkan keputusan, membina perangkat, mengarahkan pembangunan, mengawasi pelayanan, dan memastikan pertanggungjawaban pemerintahan desa.</p></div></header>'+
      '<section class="md-kades-flow" aria-label="Alur kerja Kepala Desa"><h3>Alur kerja dan pengambilan keputusan</h3><div class="md-kades-flow-list">'+flow.map((step,index)=>'<article class="md-kades-flow-step"><span class="md-kades-step-no">'+step[0]+'</span><div><strong>'+step[1]+'</strong><p>'+step[2]+'</p></div></article>').join('')+'</div></section>'+
      groups.map(group=>'<section class="md-kades-group"><h3>'+group.title+'</h3><p class="md-kades-group-desc">'+group.description+'</p><div class="md-kades-grid">'+group.items.map(item=>'<button type="button" class="md-kades-item" data-kades-tab="'+item[0]+'"><strong><span aria-hidden="true">'+item[3]+'</span>'+item[1]+'</strong><small>'+item[2]+'</small><span class="md-kades-open">Buka ruang kerja →</span></button>').join('')+'</div></section>').join('')+
      '<section class="md-kades-docs"><h3>Standar dokumen dan formulir</h3><p>Formulir pada setiap ruang kerja harus mengikuti tugas menu: identitas kegiatan/perkara, tanggal, uraian, penanggung jawab, status, tenggat, lampiran, dan catatan pemeriksaan sesuai kebutuhan. Dokumen yang tersedia dapat diekspor PDF, dicetak, atau diunduh sebagai Excel/Word sesuai bentuk datanya.</p><p class="md-kades-warning"><strong>Batas kewenangan:</strong> Kepala Desa mengarahkan, memeriksa, menyetujui, dan mengawasi. Sekretaris Desa mengoordinasikan administrasi; Operator mengelola input teknis; Bendahara mengelola pencatatan keuangan; Kepala Dusun menyampaikan laporan wilayah. Jangan tampilkan NIK, nomor KK, kata sandi, atau data pribadi yang tidak diperlukan.</p></section>';
    root.querySelectorAll('[data-kades-tab]').forEach(button=>button.addEventListener('click',()=>{
      const tab=button.dataset.kadesTab;
      const target=document.getElementById(tab);
      if(!target||!target.classList.contains('module')){
        button.insertAdjacentHTML('beforeend','<small class="md-kades-unavailable">Ruang kerja belum tersedia pada halaman ini.</small>');
        button.disabled=true;
        return;
      }
      onNavigate(tab);
      root.classList.add('hidden');
      const back=document.createElement('button');
      back.type='button';back.className='secondary md-kades-back';back.textContent='← Kembali ke Ruang Kepala Desa';
      back.addEventListener('click',()=>{
        back.remove();target.classList.remove('active');target.style.removeProperty('display');target.hidden=true;
        root.classList.remove('hidden');root.scrollIntoView({behavior:'smooth',block:'start'});
      });
      target.prepend(back);
    }));
    return true;
  }
  window.MenuiWawongkolonoKepalaDesa={mount};
})();