/* AI Penata Dashboard Menui v1 — audit & rekomendasi layout, tidak mengubah DOM/CSS/data. */
(()=> {
 'use strict';
 if(window.MenuiDashboardDesigner)return;
 const clean=v=>String(v??'').replace(/[\u0000-\u001f\u007f]/g,' ').slice(0,220);
 const visible=el=>!!(el&&el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden'&&getComputedStyle(el).display!=='none');
 const finding=(severity,title,detail,fix)=>({severity,title,detail,fix});
 function audit(root=document){
  const findings=[];
  const width=document.documentElement.clientWidth;
  const docWidth=document.documentElement.scrollWidth;
  if(docWidth>width+8)findings.push(finding('high','Konten melebar dari layar','Lebar halaman '+docWidth+' px, sedangkan layar '+width+' px.','Batasi lebar komponen, gunakan pembungkus tabel yang dapat digeser, dan hindari lebar tetap pada kartu.'));
  const cards=[...root.querySelectorAll('main .card, [data-dashboard-card]')].filter(visible);
  if(cards.length>0){
   const narrow=cards.filter(el=>el.getBoundingClientRect().width<260);
   if(narrow.length)findings.push(finding('medium','Kartu dashboard terlalu sempit',narrow.length+' kartu memiliki lebar di bawah 260 px.','Susun kartu dalam grid responsif dengan minmax(220px, 1fr); pada HP gunakan satu atau dua kolom sesuai lebar layar.'));
   const huge=cards.filter(el=>el.getBoundingClientRect().height>900);
   if(huge.length)findings.push(finding('low','Kartu terlalu panjang',huge.length+' kartu memiliki tinggi lebih dari 900 px.','Pisahkan konten panjang menjadi subbagian, gunakan ringkasan dan area gulir khusus untuk tabel.'));
  }
  const smallTargets=[...root.querySelectorAll('button,a,[role="button"]')].filter(visible).filter(el=>{
   const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&(r.width<40||r.height<40);
  });
  if(smallTargets.length)findings.push(finding('medium','Tombol sulit disentuh',smallTargets.length+' tombol/tautan terlihat berukuran kurang dari 40 px.','Naikkan area sentuh menjadi sekitar 44–48 px, terutama pada HP.'));
  const tables=[...root.querySelectorAll('table')].filter(visible);
  const unwrapped=tables.filter(t=>!t.parentElement||!/(auto|scroll)/.test(getComputedStyle(t.parentElement).overflowX));
  if(unwrapped.length)findings.push(finding('medium','Tabel berpotensi merusak tampilan HP',unwrapped.length+' tabel tidak berada di pembungkus gulir horizontal yang terdeteksi.','Bungkus tabel dengan .table-responsive {overflow-x:auto; max-width:100%}.'));
  const headings=[...root.querySelectorAll('main h1,main h2,main h3')].filter(visible);
  if(headings.length===0)findings.push(finding('low','Hierarki judul belum jelas','Tidak ditemukan judul utama pada area konten yang terlihat.','Tambahkan satu judul utama, lalu gunakan subjudul berurutan untuk setiap kelompok fitur.'));
  const navs=[...root.querySelectorAll('nav,.admin-nav,[data-dashboard-nav]')].filter(visible);
  if(navs.length>0){
   const crowded=navs.some(n=>n.querySelectorAll('a,button').length>12);
   if(crowded)findings.push(finding('low','Navigasi terlalu padat','Ada kelompok navigasi dengan lebih dari 12 pilihan.','Kelompokkan menu berdasarkan tugas, tampilkan tindakan paling sering digunakan lebih dahulu, dan pindahkan menu jarang dipakai ke bagian lanjutan.'));
  }
  if(!findings.length)findings.push(finding('info','Tampilan dasar terlihat baik','Pemeriksaan otomatis tidak menemukan masalah layout utama pada elemen yang terlihat.','Tetap uji alur kerja, ukuran teks, kontras, dan tampilan pada beberapa ukuran perangkat.'));
  findings.forEach(f=>{
   try{window.MenuiAICoordinator?.publishFinding({agentId:'ux',severity:f.severity==='high'?'high':f.severity==='medium'?'medium':'low',category:'dashboard-layout',title:f.title,detail:f.detail+' Saran: '+f.fix,page:location.pathname});}catch(_){}
  });
  return {page:location.pathname,viewport:{width,documentWidth:docWidth},cards:cards.length,findings,checkedAt:new Date().toISOString()};
 }
 function boot(){
  const run=()=>{try{
   const result=audit(document);
   window.MenuiAICoordinator?.emit('dashboard:layout-audited',{page:result.page,findings:result.findings.length});
  }catch(err){window.MenuiAICoordinator?.emit('dashboard:layout-audit-failed',{page:location.pathname,message:clean(err.message)});}};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});else run();
  window.addEventListener('load',run,{once:true});
 }
 const api=Object.freeze({audit});
 Object.defineProperty(window,'MenuiDashboardDesigner',{value:api,writable:false,configurable:false});
 try{window.MenuiAICoordinator?.emit('specialist:connected',{agentId:'ux',module:'dashboard-designer',version:'1.1.0',scope:'read-only-dashboard-layout'});}catch(_){}
 boot();
})();