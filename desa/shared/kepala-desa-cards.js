(function(){
'use strict';
const groups=[
{title:'A. Kepemimpinan, Keputusan dan Pembinaan',items:[
['tasks','Pusat Arahan, Penugasan & Evaluasi Hasil','Buat tugas, tetapkan tenggat, pantau laporan, dan evaluasi hasil','✓'],
['agendas','Agenda Pemerintahan Desa','Pantau jadwal rapat, kunjungan, kegiatan, dan peserta','▦'],
['officeAttendance','Pemantauan Kehadiran Aparatur','Pantau rekap kehadiran sesuai kewenangan','◷'],
['activities','Kegiatan Pemerintahan Desa','Pantau pelaksanaan, penanggung jawab, kendala, dan hasil','◉']]},
{title:'B. Pelayanan, Administrasi dan Perlindungan Warga',items:[
['residents','Ringkasan Data Penduduk','Tinjau statistik dan laporan kependudukan sesuai hak akses','♧'],
['households','Ringkasan Keluarga','Pantau rekap keluarga tanpa membuka identitas yang dibatasi','⌂'],
['mutations','Pengawasan Mutasi Penduduk','Tinjau usulan penduduk masuk/keluar dan status verifikasi','↔'],
['letters','Persetujuan Pelayanan Surat','Periksa surat terverifikasi dan berikan keputusan/catatan','✉'],
['correspondence','Surat Masuk, Keluar & Disposisi','Baca surat dinas dan tentukan tindak lanjut','▤'],
['serviceMonitor','Pengawasan Pelayanan Masyarakat','Pantau jumlah permohonan, penyelesaian, dan keluhan','▥'],
['fieldReports','Laporan Dusun & Lingkungan','Tinjau laporan Kepala Dusun dan kebutuhan wilayah','⚑']]},
{title:'C. Pembangunan Desa dan Pengawasan Keuangan',items:[
['programMonitor','Rencana & Progres Pembangunan','Pantau kegiatan, lokasi, target, progres, dan kendala','◈'],
['programFinance','Realisasi Program Pembangunan','Tinjau ringkasan rencana dan realisasi kegiatan','▤'],
['programEvidence','Dokumentasi Pembangunan','Periksa foto, dokumen, berita acara, dan bukti kemajuan','▧'],
['finance','Pengawasan APB Desa','Tinjau ringkasan anggaran dan realisasi sesuai hak akses','▥']]},
{title:'D. Pelaporan dan Dokumen Pemerintahan',items:[
['reports','Laporan Penyelenggaraan Pemerintahan Desa','Tinjau capaian, masalah, dan laporan pertanggungjawaban','▧'],
['archive','Arsip, Keputusan & Dokumen Resmi','Telusuri dokumen resmi sesuai hak akses','▤'],
['circulars','Surat Edaran & Instruksi Kecamatan','Baca instruksi resmi dan pantau tindak lanjut','✉']]}
];
function mount(o){
 if(!o||!o.root||!o.profile||o.profile.role!=='kepala_desa'||o.profile.scope_type!=='desa'||!o.villageId||String(o.profile.village_id)!==String(o.villageId))return false;
 const root=o.root, name=String(o.villageName||'Desa').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const nav=document.getElementById('nav');
 const visible=groups.map(g=>({...g,items:g.items.filter(x=>{const b=nav?.querySelector('[data-tab="'+x[0]+'"]');return !!b&&!b.classList.contains('hidden');})})).filter(g=>g.items.length);
 root.classList.remove('hidden');
 root.innerHTML='<section class="leadership-head"><div class="leadership-mark">🏛</div><div><span class="pill">PIMPINAN DESA</span><h2>Ruang Kendali Pemerintahan '+name+'</h2><p class="muted">Pusat pengawasan pemerintahan, pelayanan, pembangunan, dan administrasi pada desa penugasan Anda.</p></div></section>'+
 visible.map(g=>'<section class="leadership-group"><h3>'+g.title.replace(/^[A-D]\.\s*/,'')+'</h3><div class="leadership-shortcuts">'+g.items.map(x=>'<button type="button" class="leadership-shortcut" data-kades-shared="'+x[0]+'"><strong>'+x[3]+' &nbsp;'+x[1]+'</strong><small>'+x[2]+'</small></button>').join('')+'</div></section>').join('')+
 '<div class="leadership-note">Akses dibatasi pada desa penugasan akun. Pembukuan transaksi tetap menjadi kewenangan Bendahara; kartu ini berfungsi untuk pengawasan dan keputusan Kepala Desa.</div>';
 root.querySelectorAll('[data-kades-shared]').forEach(b=>b.addEventListener('click',()=>{
  const tab=b.dataset.kadesShared,target=document.getElementById(tab);
  if(!target||!target.classList.contains('module')){
   if(!b.querySelector('[data-route-warning]'))b.insertAdjacentHTML('beforeend','<small data-route-warning>Ruang kerja belum tersedia pada halaman ini.</small>');
   b.disabled=true;return;
  }
  if(typeof o.onNavigate==='function')o.onNavigate(tab);
  root.classList.add('hidden');target.classList.add('active');target.hidden=false;target.scrollIntoView({behavior:'smooth',block:'start'});
  target.querySelector('[data-kades-back]')?.remove();
  const back=document.createElement('button');back.type='button';back.dataset.kadesBack='true';back.className='secondary';back.textContent='← Kembali ke Ruang Kepala Desa';
  back.addEventListener('click',()=>{target.classList.remove('active');target.hidden=true;target.style.setProperty('display','none','important');root.classList.remove('hidden');root.scrollIntoView({behavior:'smooth',block:'start'});});
  target.prepend(back);
 }));
 return true;
}
window.MenuiSharedKepalaDesa={mount};
})();