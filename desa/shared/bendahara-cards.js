(function(){
'use strict';
const groups=[
{title:'Pembukuan dan Kas Desa',items:[
['bukuKasUmum','Buku Kas Umum','Catat dan periksa penerimaan serta pengeluaran yang benar-benar tercatat','▥'],
['bukuPembantuBank','Buku Pembantu Bank','Telusuri transaksi rekening dan cocokkan dengan rekening koran','▤'],
['finance','Keuangan Desa','Kelola catatan transaksi sesuai hak akses dan bukti sumber','💰']]},
{title:'Anggaran dan Realisasi APBDes',items:[
['programFinance','Anggaran & Realisasi Program','Tinjau pagu, sumber dana DD/ADD, dan catatan realisasi','◈'],
['programEvidence','Dokumentasi Pembangunan','Periksa bukti pengeluaran dan dokumentasi kegiatan','▧']]},
{title:'Pertanggungjawaban dan Administrasi',items:[
['reports','Laporan Keuangan','Siapkan rekap dari transaksi yang benar-benar tercatat','▥'],
['archive','Arsip Dokumen','Telusuri dokumen keuangan dan bukti transaksi','▤'],
['tasks','Tugas dari Sekdes','Baca penugasan administrasi dan kirim hasil pekerjaan','✓'],
['officeAttendance','Absensi Bendahara','Catat dan lihat kehadiran pribadi melalui fasilitas tersedia','◷']]}
];
function mount(o){
 if(!o||!o.root||o.profile?.role!=='bendahara_desa'||o.profile?.scope_type!=='desa'||!o.villageId||String(o.profile.village_id)!==String(o.villageId))return false;
 const root=o.root,esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 root.classList.remove('hidden');
 root.innerHTML='<section class="leadership-head"><div class="leadership-mark">💰</div><div><span class="pill">RUANG KERJA BENDAHARA DESA</span><h2>Penatausahaan Keuangan '+esc(o.villageName||'Desa')+'</h2><p class="muted">Pembukuan kas, realisasi anggaran, bukti transaksi, dan pertanggungjawaban keuangan.</p></div></section>'+groups.map(g=>'<section class="leadership-group"><h3>'+g.title+'</h3><div class="leadership-shortcuts">'+g.items.map(x=>'<button type="button" class="leadership-shortcut" data-bendahara-shared="'+x[0]+'"><strong>'+x[3]+' &nbsp;'+x[1]+'</strong><small>'+x[2]+'</small></button>').join('')+'</div></section>').join('')+'<div class="leadership-note">Bendahara mencatat transaksi dan menyiapkan pertanggungjawaban. Persetujuan pengeluaran tetap mengikuti alur Kepala Desa. Menu yang belum memiliki panel aktif tidak boleh dianggap sebagai transaksi yang sudah berjalan.</div>';
 root.querySelectorAll('[data-bendahara-shared]').forEach(b=>b.addEventListener('click',()=>{const tab=b.dataset.bendaharaShared;if(typeof o.onNavigate==='function')o.onNavigate(tab);}));
 return true;
}
window.MenuiSharedBendahara={mount};
})();