(function(){
  'use strict';
  const groups=[
    {title:'Kepemimpinan dan Tata Kelola',items:[
      ['evaluations','Arahan & Tindak Lanjut','Berikan arahan dan tinjau penyelesaian pekerjaan','✓'],
      ['agendas','Agenda Pemerintahan Desa','Atur rapat, kegiatan, dan jadwal kerja','▦'],
      ['officeAttendance','Kehadiran Aparatur Desa','Pantau rekap kehadiran aparatur desa','◷']
    ]},
    {title:'Pelayanan dan Administrasi Warga',items:[
      ['residents','Data Penduduk Desa','Tinjau data sesuai kewenangan dan perlindungan privasi','♧'],
      ['households','Data Kartu Keluarga','Tinjau informasi keluarga sesuai hak akses','⌂'],
      ['mutations','Mutasi Penduduk','Tinjau proses mutasi sesuai alur pelayanan','↔'],
      ['letters','Persetujuan Pelayanan Surat','Periksa surat yang telah diverifikasi Sekretaris Desa','✉'],
      ['correspondence','Surat Masuk dan Keluar','Pantau surat dan tindak lanjut disposisi','▤'],
      ['serviceMonitor','Laporan Pelayanan Desa','Tinjau rekap pelayanan masyarakat','▥'],
      ['fieldReports','Laporan Dusun & Lingkungan','Terima dan tindak lanjuti laporan wilayah','⚑']
    ]},
    {title:'Pembangunan dan Pengawasan Keuangan',items:[
      ['programMonitor','Program Pembangunan Desa','Tinjau rencana, progres, dan status program','◈'],
      ['programFinance','Realisasi Keuangan Program','Tinjau ringkasan pencatatan keuangan program','▤'],
      ['programEvidence','Dokumentasi Pembangunan','Periksa bukti sebelum, proses, dan hasil pekerjaan','▧'],
      ['finance','Ringkasan Buku Keuangan Desa','Tinjau laporan keuangan; pencatatan tetap tugas Bendahara','▥'],
      ['activities','Kegiatan Pemerintahan Desa','Pantau pelaksanaan kegiatan desa','◉']
    ]},
    {title:'Pelaporan dan Dokumen Resmi',items:[
      ['reports','Laporan Desa','Tinjau laporan perkembangan dan administrasi','▧'],
      ['archive','Arsip dan Dokumen Resmi','Cari dan tinjau dokumen desa sesuai hak akses','▤'],
      ['circulars','Surat Edaran Kecamatan','Baca arahan resmi dan pantau tindak lanjut','✉']
    ]}
  ];
  function mount(options){
    const root=options&&options.root;
    if(!root)return false;
    const onNavigate=options.onNavigate||function(){};
    root.classList.remove('hidden');
    root.innerHTML='<div class="md-kades-head"><div class="md-kades-icon">🏛️</div><div><span class="pill">PIMPINAN DESA</span><h2>Ruang Kendali Pemerintahan Desa</h2><p>Kendalikan penyelenggaraan pemerintahan, pelayanan, pembangunan, dan administrasi Desa Wawongkolono.</p></div></div>'+
      groups.map(group=>'<section class="md-kades-group"><h3>'+group.title+'</h3><div class="md-kades-grid">'+group.items.map(item=>'<button type="button" class="md-kades-item" data-kades-tab="'+item[0]+'"><strong><span>'+item[3]+'</span>'+item[1]+'</strong><small>'+item[2]+'</small></button>').join('')+'</div></section>').join('')+
      '<div class="md-kades-note"><strong>Batas kewenangan:</strong> Ruang ini hanya untuk Desa Wawongkolono sesuai penugasan akun. Kepala Desa memantau dan mengambil keputusan sesuai prosedur; input teknis kependudukan dikerjakan petugas berwenang, pembukuan dikerjakan Bendahara, dan data lintas desa maupun daftar pengguna aktif Kecamatan tidak ditampilkan.</div>';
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