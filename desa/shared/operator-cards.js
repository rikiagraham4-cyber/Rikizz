(function(){
'use strict';
const cards=[
['residents','Data Penduduk','Cari, periksa, dan perbarui data penduduk sesuai hak akses','♧'],
['households','Data Kartu Keluarga','Kelola data KK dan anggota keluarga sesuai kewenangan','⌂'],
['mutations','Mutasi Penduduk','Catat dan telusuri mutasi masuk, keluar, dan perubahan','↔'],
['letters','Pelayanan Surat','Terima dan siapkan pengajuan surat untuk pemeriksaan','✉'],
['correspondence','Surat Masuk dan Keluar','Catat surat dan status tindak lanjut administrasi','▤'],
['activities','Kegiatan Desa','Catat kegiatan, pelaksanaan, dan dokumentasi','◉'],
['reports','Laporan Administrasi','Susun rekap dan laporan desa','▥'],
['archive','Arsip Digital dan Dokumen','Cari, unggah, dan unduh dokumen sesuai hak akses','▤'],
['officeAttendance','Absensi Operator','Catat kehadiran sendiri dan lihat riwayat pribadi','◷'],
['tasks','Tugas dari Sekdes','Baca penugasan dan kirim laporan hasil pekerjaan','✓'],
['fieldReports','Laporan Wilayah Dusun / RT / RW','Catat kondisi lingkungan dan kirim laporan untuk ditindaklanjuti Pemerintah Desa','⌖'],
['areaDirectory','Direktori Wilayah Dusun','Lihat ringkasan jumlah penduduk per dusun dari data yang sudah tercatat','⌘'],
['operatorActivity','Pemberitahuan Aktivitas','Pantau tugas pribadi dan perkembangan laporan wilayah terbaru','◉']
];
function mount(o){
 if(!o||!o.root||o.profile?.role!=='operator_desa'||o.profile?.scope_type!=='desa'||!o.villageId||String(o.profile.village_id)!==String(o.villageId))return false;
 const root=o.root,esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const nav=document.getElementById('nav');
 const visible=cards.filter(x=>{const b=nav?.querySelector('[data-tab="'+x[0]+'"]');return b&&!b.classList.contains('hidden');});
 root.classList.remove('hidden');
 root.innerHTML='<section class="leadership-head"><div class="leadership-mark">🗂️</div><div><span class="pill">RUANG KERJA OPERATOR DESA</span><h2>Administrasi '+esc(o.villageName||'Desa')+'</h2><p class="muted">Pendataan, pelayanan, persuratan, kegiatan, dan pelaporan sesuai desa penugasan.</p></div></section>'+[0,1,2].map((g)=>{const sets=[['Pendataan Penduduk dan Keluarga',['residents','households','mutations']],['Pelayanan, Persuratan, dan Arsip',['letters','correspondence','archive']],['Kegiatan, Kehadiran, dan Penugasan',['activities','reports','officeAttendance','tasks','fieldReports','areaDirectory','operatorActivity']]];const ids=sets[g][1];const items=visible.filter(x=>ids.includes(x[0]));return items.length?'<section class="leadership-group"><h3>'+sets[g][0]+'</h3><div class="leadership-shortcuts">'+items.map(x=>'<button type="button" class="leadership-shortcut" data-operator-shared="'+x[0]+'"><strong>'+x[3]+' &nbsp;'+x[1]+'</strong><small>'+x[2]+'</small></button>').join('')+'</div></section>':'';}).join('')+'<div class="leadership-note">Operator melakukan input dan rekap teknis. Persetujuan surat dan keputusan pemerintahan tetap pada pejabat berwenang. Data hanya mengikuti penugasan desa akun.</div>';
 root.querySelectorAll('[data-operator-shared]').forEach(b=>b.addEventListener('click',()=>{const tab=b.dataset.operatorShared;if(typeof o.onNavigate==='function')o.onNavigate(tab);}));
 return true;
}
window.MenuiSharedOperator={mount};
})();