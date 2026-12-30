/* Kartu kerja Sekretaris Desa bersama untuk 12 desa Menui.
 * Hanya merender menu dan meneruskan navigasi ke panel portal pusat.
 * Otorisasi dan data tetap ditangani portal pusat/Supabase.
 */
(function(global){
 'use strict';
 const ROLE='sekretaris_desa';
 const GROUPS=[
  {group:'Administrasi Kependudukan',icon:'👥',items:[
   ['residents','Pendataan dan Pemeriksaan Penduduk','Tinjau kelengkapan data warga; perubahan data induk tetap melalui Operator Desa.'],
   ['households','Pemeriksaan Data Kartu Keluarga','Periksa kelengkapan KK dan anggota keluarga sesuai hak akses.']
  ]},
  {group:'Administrasi dan Persuratan',icon:'✉️',items:[
   ['letters','Pemeriksaan Pengajuan Surat','Periksa permohonan dan teruskan sesuai alur persetujuan.'],
   ['correspondence','Surat Masuk dan Keluar','Catat, koordinasikan, dan pantau tindak lanjut surat dinas.'],
   ['archive','Arsip Digital Resmi','Telusuri arsip resmi sesuai wilayah dan hak akses akun.']
  ]},
  {group:'Koordinasi Pemerintahan Desa',icon:'📋',items:[
   ['tasks','Koordinasi Tugas Perangkat','Buat penugasan, tetapkan tenggat, dan periksa hasil pekerjaan.'],
   ['agendas','Agenda dan Rapat Desa','Pantau jadwal, peserta, status, dan tindak lanjut agenda.'],
   ['circulars','Surat Edaran dan Instruksi','Pantau instruksi resmi dan status tindak lanjutnya.']
  ]},
  {group:'Pengawasan dan Pelaporan',icon:'📊',items:[
   ['mutations','Pemeriksaan Mutasi Penduduk','Periksa usulan mutasi dan riwayat sesuai kewenangan.'],
   ['serviceMonitor','Monitoring Pelayanan Desa','Pantau permohonan, penyelesaian, dan kendala layanan.'],
   ['fieldReports','Pemeriksaan Laporan Dusun','Periksa laporan wilayah dan tindak lanjutnya.'],
   ['activities','Program dan Kegiatan Desa','Tinjau progres serta dokumentasi kegiatan desa.'],
   ['officeAttendance','Absensi Khusus Sekretaris Desa','Catat kehadiran pribadi dan lihat riwayat akun sendiri.'],
   ['reports','Rekap Laporan untuk Kepala Desa','Siapkan rekap administrasi untuk bahan evaluasi pimpinan.'],
   ['evaluations','Evaluasi Administrasi','Pantau evaluasi, tanggapan, dan tenggat tindak lanjut.']
  ]}
 ];
 function mount(options){
  const o=options||{},root=o.root,p=o.profile;
  if(!root||!root.replaceChildren)throw new Error('Elemen ruang Sekdes tidak tersedia.');
  if(!p||p.role!==ROLE||p.scope_type!=='desa'||!p.village_id||String(p.village_id)!==String(o.villageId)){
   root.replaceChildren();root.hidden=true;return false;
  }
  if(typeof o.onNavigate!=='function')throw new TypeError('Navigasi portal pusat belum tersedia.');
  const village=String(o.villageName||'Desa').replace(/^Desa\s+/i,'');
  const frag=document.createDocumentFragment(),head=document.createElement('header');
  head.className='md-sekdes__header';
  const eyebrow=document.createElement('span');eyebrow.className='md-sekdes__eyebrow';eyebrow.textContent='RUANG KERJA · '+village.toUpperCase();
  const title=document.createElement('h2');title.textContent='Sekretaris Desa';
  const desc=document.createElement('p');desc.textContent='Pusat administrasi, koordinasi perangkat, pemeriksaan persuratan, dan pelaporan kepada Kepala Desa.';
  head.append(eyebrow,title,desc);frag.append(head);
  GROUPS.forEach(g=>{
   const section=document.createElement('section');section.className='md-sekdes__group';
   const h=document.createElement('h3');h.textContent=g.icon+' '+g.group;
   const grid=document.createElement('div');grid.className='md-sekdes__grid';
   g.items.forEach(([tab,name,detail])=>{
    const b=document.createElement('button');b.type='button';b.className='md-sekdes__card';b.dataset.mdSekdesTab=tab;
    const strong=document.createElement('strong');strong.textContent=name;
    const span=document.createElement('span');span.textContent=detail;
    const action=document.createElement('span');action.className='md-sekdes__action';action.textContent='Buka ruang kerja →';
    b.append(strong,span,action);grid.append(b);
   });
   section.append(h,grid);frag.append(section);
  });
  const note=document.createElement('p');note.className='md-sekdes__note';
  note.textContent='Terdapat tepat 15 kartu dalam 4 kelompok. Akses data tetap mengikuti profil terverifikasi, penugasan desa, dan kebijakan keamanan portal pusat.';
  frag.append(note);root.replaceChildren(frag);root.hidden=false;
  const handler=e=>{const b=e.target.closest('button[data-md-sekdes-tab]');if(b&&root.contains(b))o.onNavigate(b.dataset.mdSekdesTab);};
  root.addEventListener('click',handler);
  return {destroy(){root.removeEventListener('click',handler);root.replaceChildren();root.hidden=true;}};
 }
 global.MenuiSharedSekdes=Object.freeze({mount,cardCount:15});
})(window);
