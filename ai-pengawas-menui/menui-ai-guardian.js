/* AI Pengawas Menui v2 — audit otomatis sisi browser.
   Aman: hanya membaca struktur halaman dan error runtime; tidak menulis database,
   tidak mengubah akun/hak akses, dan tidak menerbitkan kode.
*/
(()=>{
 'use strict';
 const start=()=>{
  const host=document.getElementById('admin-ai-guardian');
  if(!host||host.dataset.guardianV2==='1')return;
  host.dataset.guardianV2='1';
  const panel=document.createElement('section');
  panel.id='aiGuardianV2Panel';
  panel.innerHTML=`
   <hr><h3>🧠 Pengawas Otomatis Menui</h3>
   <p class="small">Pemantauan halaman berjalan saat halaman Admin terbuka. Pemeriksaan bersifat baca-saja dan tidak mengubah data.</p>
   <div class="stats" id="guardianV2Stats">
    <div class="stat">Pemeriksaan<strong id="guardianV2Runs">0</strong></div>
    <div class="stat">Temuan<strong id="guardianV2Issues">—</strong></div>
    <div class="stat">Error JavaScript<strong id="guardianV2Errors">0</strong></div>
   </div>
   <p id="guardianV2Status" class="msg" aria-live="polite">Menunggu pemeriksaan pertama…</p>
   <div id="guardianV2Report" class="small"></div>
   <button type="button" id="guardianV2Run">Periksa aplikasi sekarang</button>
   <p class="small"><b>Aturan tindakan:</b> AI dapat menganalisis dan menyiapkan perbaikan kode. Perubahan file harus dicadangkan dan diuji. Database/data penduduk, akun/hak akses, serta publikasi ke website utama tetap memerlukan persetujuan Admin.</p>`;
  host.appendChild(panel);
  let runs=0, runtimeErrors=[];
  const status=panel.querySelector('#guardianV2Status');
  const report=panel.querySelector('#guardianV2Report');
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  window.addEventListener('error',e=>{
   runtimeErrors.unshift({message:e.message||'Kesalahan JavaScript',file:e.filename||'',line:e.lineno||0,time:new Date()});
   runtimeErrors=runtimeErrors.slice(0,20);
   panel.querySelector('#guardianV2Errors').textContent=runtimeErrors.length;
  });
  window.addEventListener('unhandledrejection',e=>{
   runtimeErrors.unshift({message:String(e.reason?.message||e.reason||'Promise gagal'),file:'Promise',line:0,time:new Date()});
   runtimeErrors=runtimeErrors.slice(0,20);
   panel.querySelector('#guardianV2Errors').textContent=runtimeErrors.length;
  });
  async function audit(){
   const button=panel.querySelector('#guardianV2Run');
   button.disabled=true;status.textContent='Memeriksa struktur halaman dan error…';
   const findings=[];
   try{
    const db=window.db;
    if(!db?.auth){findings.push({level:'warning',text:'Koneksi Supabase belum tersedia pada halaman Admin.'});}
    else{
     const {data,error}=await db.auth.getSession();
     if(error)findings.push({level:'warning',text:'Status sesi tidak dapat diperiksa: '+error.message});
     else if(!data.session)findings.push({level:'warning',text:'Sesi login tidak aktif. Pemeriksaan server membutuhkan login Admin.'});
    }
    const ids=[...document.querySelectorAll('[id]')].map(x=>x.id);
    const duplicates=ids.filter((id,i)=>ids.indexOf(id)!==i);
    [...new Set(duplicates)].forEach(id=>findings.push({level:'warning',text:'ID elemen ganda: '+id}));
    const emptyButtons=[...document.querySelectorAll('button')].filter(b=>!((b.innerText||b.getAttribute('aria-label')||'').trim()));
    if(emptyButtons.length)findings.push({level:'warning',text:emptyButtons.length+' tombol tidak memiliki teks/label aksesibilitas.'});
    const emptyLinks=[...document.querySelectorAll('a')].filter(a=>!a.getAttribute('href'));
    if(emptyLinks.length)findings.push({level:'warning',text:emptyLinks.length+' tautan tidak memiliki tujuan (href).'});
    const brokenLocal=[...document.querySelectorAll('a[href^="#"]')].filter(a=>{
     const target=a.getAttribute('href').slice(1);return target&&!document.getElementById(decodeURIComponent(target));
    });
    if(brokenLocal.length)findings.push({level:'warning',text:brokenLocal.length+' tautan internal mengarah ke elemen yang tidak ditemukan.'});
    runtimeErrors.slice(0,5).forEach(e=>findings.push({level:'danger',text:'Error runtime: '+e.message+(e.file?' — '+e.file:'')+(e.line?':'+e.line:'')}));
    const links=[...document.querySelectorAll('a[href]')];
    const external=links.filter(a=>/^https?:/i.test(a.href)&&a.origin!==location.origin).length;
    findings.push({level:'info',text:'Halaman diperiksa: '+location.pathname+'. Elemen: '+document.querySelectorAll('*').length+'. Tautan eksternal: '+external+'.'});
    const coordinator=window.MenuiAICoordinator;
    if(coordinator){
     coordinator.markAudit();
     findings.filter(x=>x.level!=='info').forEach(x=>coordinator.publishFinding({
      agentId:x.text.includes('Error runtime')?'programmer':'ux',
      severity:x.level==='danger'?'high':'medium',
      category:x.text.includes('Error runtime')?'runtime':'ui',
      title:x.text.slice(0,110),detail:x.text,page:location.pathname
     }));
    }
    runs++;
    panel.querySelector('#guardianV2Runs').textContent=runs;
    panel.querySelector('#guardianV2Issues').textContent=findings.filter(x=>x.level!=='info').length;
    panel.querySelector('#guardianV2Errors').textContent=runtimeErrors.length;
    report.innerHTML='<h4>Hasil pemeriksaan terbaru</h4>'+findings.map(x=>'<p><b>'+({danger:'Perlu tindakan',warning:'Perlu ditinjau',info:'Informasi'}[x.level])+'</b>: '+esc(x.text)+'</p>').join('');
    status.textContent='Pemeriksaan selesai '+new Date().toLocaleString('id-ID')+'. Mode baca-saja; tidak ada data atau kode yang diubah.';
   }catch(err){status.textContent='Pemeriksaan gagal: '+(err?.message||String(err));}
   finally{button.disabled=false;}
  }
  panel.querySelector('#guardianV2Run').addEventListener('click',audit);
  // Pemantauan berkala hanya ketika tab Admin sedang terlihat.
  audit();
  window.setInterval(()=>{if(document.visibilityState==='visible')audit();},5*60*1000);
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();