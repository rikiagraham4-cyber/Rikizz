(function (global) {
  'use strict';
  const EXPECTED_VILLAGE = 'wawongkolono';
  const ROLE = 'bendahara_desa';
  const GROUPS = [
    {title:'1. Pembukuan dan Kas Desa',description:'Catat penerimaan dan periksa pergerakan kas berdasarkan bukti transaksi.',open:true,items:[
      {tab:'bukuKasUmum',title:'Buku Kas Umum',detail:'Catat penerimaan, periksa saldo pergerakan, saring tanggal, dan cetak BKU.',status:'Kode baca/simpan tersedia · uji akun belum dilakukan'},
      {tab:'bukuPembantuBank',title:'Buku Pembantu Bank',detail:'Tinjau transaksi yang tercatat dan cetak rekap sesuai rentang tanggal.',status:'Baca/cetak tersedia · tidak mengubah transaksi'}
    ]},
    {title:'2. Anggaran dan Pengeluaran APBDes',description:'Kelola pagu dan ajukan pengeluaran untuk diperiksa Kepala Desa.',items:[
      {tab:'finance',title:'APBDes, Pengajuan, dan Pembayaran',detail:'Tinjau pagu DD/ADD, ajukan kebutuhan, pantau keputusan, lalu catat pembayaran.',status:'Kode tabel/RPC ditemukan · uji RLS dan alur belum dilakukan'}
    ]},
    {title:'3. Laporan dan Arsip Keuangan',description:'Siapkan rekap pertanggungjawaban dan simpan dokumen pendukung.',items:[
      {tab:'reports',title:'Laporan Keuangan',detail:'Buka laporan portal dan periksa kesesuaian periode serta sumber data.',status:'Menggunakan panel laporan pusat · cakupan perlu diuji'},
      {tab:'archive',title:'Arsip Bukti dan Dokumen',detail:'Cari dan buka dokumen sesuai penugasan serta izin penyimpanan.',status:'Menggunakan alat arsip bersama · izin file belum diuji'}
    ]},
    {title:'4. Administrasi dan Kehadiran Bendahara',description:'Penuhi tugas perangkat dan catat kehadiran akun sendiri.',items:[
      {tab:'officeAttendance',title:'Absensi Khusus Bendahara',detail:'Buka layanan absensi pegawai untuk pencatatan dan riwayat akun sendiri.',status:'Panel absensi bersama · kamera/GPS perlu uji perangkat'},
      {tab:'tasks',title:'Tugas dari Pimpinan',detail:'Baca penugasan, perhatikan tenggat, dan kirim laporan pekerjaan.',status:'Panel tugas bersama · penugasan role perlu diuji'}
    ]}
  ];
  const FLOW = ['Bendahara mengajukan kebutuhan','Kepala Desa memeriksa dan memutuskan','Bendahara mencatat pembayaran','Transaksi direkap dan diarsipkan'];
  function node(tag,className,text){
    const item=document.createElement(tag);
    if(className)item.className=className;
    if(text!==undefined)item.textContent=text;
    return item;
  }
  function buildMenuCard(item){
    const button=node('button','md-bendahara__card');
    button.type='button';
    button.dataset.villageTab=item.tab;
    button.append(
      node('strong','md-bendahara__card-title',item.title),
      node('span','md-bendahara__card-detail',item.detail),
      node('small','md-bendahara__card-status',item.status),
      node('span','md-bendahara__card-action','Buka ruang kerja →')
    );
    return button;
  }
  function mount(options){
    const opts=options||{},root=opts.root,profile=opts.profile;
    if(!root||typeof root.replaceChildren!=='function')throw new TypeError('Elemen ruang kerja Bendahara tidak ditemukan.');
    if(!profile||profile.role!==ROLE||profile.scope_type!=='desa'||profile.is_active!==true||!profile.village_id){
      root.replaceChildren();root.hidden=true;return false;
    }
    if(opts.villageSlug!==EXPECTED_VILLAGE){root.replaceChildren();root.hidden=true;return false;}
    const shell=node('section','md-bendahara');
    const header=node('header','md-bendahara__header');
    header.append(
      node('span','md-bendahara__eyebrow','MENUI DIGITAL · DESA WAWONGKOLONO'),
      node('h2','md-bendahara__title','Ruang Kerja Bendahara Desa'),
      node('p','md-bendahara__description','Pusat pembukuan, penatausahaan transaksi, pengajuan APBDes, pelaporan, dan arsip keuangan desa.'),
      node('span','md-bendahara__session','Akun aktif · Jabatan Bendahara Desa · Cakupan desa dari sesi')
    );
    const logout=document.getElementById('logout');
    const logoutParent=logout?.parentElement||null;
    const logoutNext=logout?.nextSibling||null;
    if(logout){logout.classList.add('md-bendahara__logout');header.append(logout);}
    shell.append(header);
    const flow=node('section','md-bendahara__flow');
    flow.append(node('h3','md-bendahara__section-title','Alur kerja pengeluaran desa'));
    const steps=node('ol','md-bendahara__steps');
    FLOW.forEach((label,index)=>{
      const step=node('li','md-bendahara__step');
      step.append(node('span','md-bendahara__step-number',String(index+1)),node('span','md-bendahara__step-label',label));
      steps.append(step);
    });
    flow.append(steps);shell.append(flow);
    shell.append(node('p','md-bendahara__intro','Pilih kelompok menu untuk membuka alat kerja. Data dan proses tetap dikelola oleh portal pusat sesuai hak akses akun.'));
    GROUPS.forEach(group=>{
      const section=node('details','md-bendahara__group');
      if(group.open)section.open=true;
      section.append(node('summary','md-bendahara__group-title',group.title),node('p','md-bendahara__group-description',group.description));
      const grid=node('div','md-bendahara__grid');
      group.items.forEach(item=>grid.append(buildMenuCard(item)));
      section.append(grid);shell.append(section);
    });
    const note=node('aside','md-bendahara__note');
    note.append(
      node('strong','','Batas kewenangan dan keamanan'),
      node('p','','Ruang ini hanya untuk akun aktif dengan role bendahara_desa dan scope desa. Wilayah transaksi mengikuti village_id dari profil sesi, bukan pilihan URL. Kepala Desa memegang tahap persetujuan; Bendahara tidak boleh mengubah transaksi desa lain. Data NIK/KK tidak ditampilkan di ruang keuangan.'),
      node('p','','Label status menunjukkan keberadaan kode pada portal pusat, bukan bukti bahwa query, penyimpanan, kamera/GPS, RLS, atau ekspor sudah lulus uji langsung.')
    );
    shell.append(note);
    root.replaceChildren(shell);root.hidden=false;
    return {destroy(){
      root.replaceChildren();root.hidden=true;
      if(logout&&logoutParent){
        logout.classList.remove('md-bendahara__logout');
        logoutParent.insertBefore(logout,logoutNext&&logoutNext.parentNode===logoutParent?logoutNext:null);
      }
    }};
  }
  global.MenuiWawongkolonoBendahara=Object.freeze({mount});
})(window);
