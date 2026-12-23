(function(){
  'use strict';
  const groups=[
    {title:'Kepemimpinan dan Tata Kelola',items:[
      ['evaluations','Arahan, Keputusan & Tindak Lanjut','Berikan arahan, catat tindak lanjut, dan tinjau penyelesaian pekerjaan','✓'],
      ['agendas','Agenda Pemerintahan Desa','Atur rapat, kegiatan, dan jadwal kerja','▦'],
      ['officeAttendance','Pemantauan Kehadiran Aparatur','Tinjau rekap kehadiran aparatur desa','◷']
    ]},
    {title:'Pelayanan dan Administrasi Warga',items:[
      ['residents','Data Penduduk Desa','Tinjau data sesuai kewenangan dan perlindungan privasi','♧'],
      ['households','Data Kartu Keluarga','Tinjau informasi keluarga sesuai hak akses','⌂'],
      ['mutations','Persetujuan Mutasi Penduduk','Tinjau proses dan keputusan sesuai alur administrasi','↔'],
      ['letters','Persetujuan Pelayanan Surat','Periksa surat yang telah diverifikasi Sekretaris Desa','✉'],
      ['correspondence','Surat Masuk, Keluar & Disposisi','Berikan disposisi dan pantau tindak lanjut surat','▤'],
      ['serviceMonitor','Pengawasan Pelayanan Desa','Tinjau rekap pelayanan masyarakat','▥'],
      ['fieldReports','Laporan Dusun & Lingkungan','Terima dan tindak lanjuti laporan wilayah','⚑']
    ]},
    {title:'Pembangunan dan Pengawasan Keuangan',items:[
      ['programMonitor','Program Pembangunan Desa','Tinjau rencana, progres, dan status program','◈'],
      ['programFinance','Monitoring Realisasi Program','Tinjau ringkasan anggaran dan realisasi program','▤'],
      ['programEvidence','Dokumentasi Pembangunan','Periksa bukti sebelum, proses, dan hasil pekerjaan','▧'],
      ['finance','Persetujuan & Ringkasan APBDes','Periksa pengajuan dan ringkasan keuangan; pencatatan tetap tugas Bendahara','▥'],
      ['activities','Kegiatan Pemerintahan Desa','Pantau pelaksanaan kegiatan desa','◉']
    ]},
    {title:'Pelaporan dan Dokumen Resmi',items:[
      ['reports','Laporan Penyelenggaraan Desa','Tinjau laporan perkembangan dan administrasi','▧'],
      ['archive','Arsip, Keputusan & Dokumen Resmi','Cari dan tinjau dokumen desa sesuai hak akses','▤'],
      ['circulars','Surat Edaran Kecamatan','Baca arahan resmi dan pantau tindak lanjut','✉']
    ]}
  ];
  function mount(options){
    const root=options&&options.root;
    if(!root)return false;
    const onNavigate=options.onNavigate||function(){};
    root.classList.remove('hidden');
    root.innerHTML='<div class="md-kades-head"><div class="md-kades-icon">🏛️</div><div><span class="pill">KEPALA DESA · WAWONGKOLONO</span><h2>Ruang Kendali Pemerintahan Desa</h2><p>Pimpin penyelenggaraan pemerintahan, pelayanan masyarakat, pembangunan, pembinaan perangkat, dan pertanggungjawaban Desa Wawongkolono.</p></div></div>'+
      groups.map(group=>'<section class="md-kades-group"><h3>'+group.title+'</h3><div class="md-kades-grid">'+group.items.map(item=>'<button type="button" class="md-kades-item" data-kades-tab="'+item[0]+'"><strong><span>'+item[3]+'</span>'+item[1]+'</strong><small>'+item[2]+'</small></button>').join('')+'</div></section>').join('')+
      '<div class="md-kades-note"><strong>Batas kewenangan dan perlindungan data:</strong> Ruang ini hanya untuk Desa Wawongkolono sesuai penugasan akun. Kepala Desa memimpin, memberi arahan, melakukan pengawasan, dan mengambil keputusan sesuai prosedur. Input teknis kependudukan serta administrasi rutin dikerjakan petugas berwenang; pencatatan transaksi dan pembukuan dikerjakan Bendahara. Informasi keuangan ditampilkan untuk pemeriksaan/persetujuan sesuai hak akses. Tidak tersedia data lintas desa atau daftar pengguna aktif Kecamatan.</div>';
    root.querySelectorAll('[data-kades-tab]').forEach(button=>button.addEventListener('click',()=>{
      const tab=button.dataset.kadesTab;
      const target=document.getElementById(tab);
      if(!target||!target.classList.contains('module'))return;
      onNavigate(tab);
      root.classList.add('hidden');
      const back=document.createElement('button');
      back.type='button';back.className='secondary md-kades-back';back.textContent='← Kembali ke Ruang Kepala Desa';
      back.addEventListener('click',()=>{
        back.remove();
        target.classList.remove('active');
        target.style.removeProperty('display');
        target.hidden=true;
        root.classList.remove('hidden');
        root.scrollIntoView({behavior:'smooth',block:'start'});
      });
      target.prepend(back);
    }));
    return true;
  }
  window.MenuiWawongkolonoKepalaDesa={mount};
})();