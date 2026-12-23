/* AI specialist browser auditors — read-only checks; no database mutations. */
(()=>{
 'use strict';
 if(window.MenuiAISpecialistAuditors)return;
 const coord=()=>window.MenuiAICoordinator;
 const clean=s=>String(s??'').replace(/[\\u0000-\\u001f\\u007f]/g,' ').slice(0,420);
 const add=(agentId,severity,category,title,detail)=>{
  const c=coord();if(!c)return null;
  return c.publishFinding({agentId,severity,category,title,detail,page:location.pathname});
 };
 function auditUX(root=document){
  const out=[];
  const buttons=[...root.querySelectorAll('button,[role="button"]')];
  buttons.forEach((b,i)=>{
   const label=(b.innerText||b.getAttribute('aria-label')||b.getAttribute('title')||'').trim();
   if(!label)out.push({severity:'medium',category:'accessibility',title:'Kontrol tanpa label',detail:'Kontrol ke-'+(i+1)+' tidak memiliki nama yang dapat dibaca teknologi bantu.'});
  });
  [...root.querySelectorAll('img')].forEach((img,i)=>{
   if(!img.hasAttribute('alt'))out.push({severity:'low',category:'accessibility',title:'Gambar tanpa atribut alt',detail:'Gambar ke-'+(i+1)+' belum memiliki atribut alt.'});
  });
  [...root.querySelectorAll('form')].forEach((form,i)=>{
   const fields=[...form.querySelectorAll('input:not([type="hidden"]),select,textarea')];
   fields.forEach((el,j)=>{
    const id=el.id, labelled=(id&&root.querySelector('label[for="'+CSS.escape(id)+'"]'))||el.getAttribute('aria-label')||el.getAttribute('aria-labelledby');
    if(!labelled)out.push({severity:'low',category:'accessibility',title:'Kolom formulir tanpa label',detail:'Formulir ke-'+(i+1)+', kolom ke-'+(j+1)+' perlu label yang jelas.'});
   });
  });
  const duplicateIds=[...root.querySelectorAll('[id]')].map(e=>e.id).filter((id,i,a)=>a.indexOf(id)!==i);
  [...new Set(duplicateIds)].forEach(id=>out.push({severity:'medium',category:'ui',title:'ID HTML ganda',detail:'ID "'+clean(id)+'" digunakan lebih dari sekali.'}));
  const narrow=document.documentElement.scrollWidth>document.documentElement.clientWidth+4;
  if(narrow)out.push({severity:'low',category:'responsive',title:'Potensi halaman melebar di luar layar',detail:'Lebar dokumen melebihi area tampilan; periksa tabel, gambar, atau komponen yang tidak responsif.'});
  out.forEach(x=>add('ux',x.severity,x.category,x.title,x.detail));
  return out;
 }
 function auditTupoksi(root=document){
  const role=root.documentElement?.dataset?.menuiRole||root.body?.dataset?.menuiRole||root.querySelector('[data-menui-role]')?.dataset?.menuiRole;
  const featureNodes=[...root.querySelectorAll('[data-menui-feature]')];
  if(!role)return [{status:'not_configured',message:'Penanda data-menui-role belum tersedia. Audit tupoksi belum dapat menyimpulkan kesesuaian jabatan tanpa matriks tupoksi resmi.'}];
  const features=featureNodes.map(n=>clean(n.dataset.menuiFeature)).filter(Boolean);
  const result={status:'needs_manifest',role:clean(role),featureCount:features.length,message:'Perlu matriks tupoksi yang disahkan Admin untuk jabatan ini; AI tidak akan menebak atau menghapus menu.'};
  add('tupoksi','info','role-workflow','Audit tupoksi menunggu matriks resmi',result.message+' Jabatan: '+result.role+'. Fitur bertanda: '+features.length+'.');
  return [result];
 }
 function auditDatabaseReadiness(){
  const result={status:'not_connected',message:'AI Database Auditor belum terhubung ke pemeriksaan skema Supabase yang terautentikasi. Tidak ada SQL yang dijalankan.'};
  add('database','info','database','Audit database belum terhubung',result.message+' Integrasi memerlukan pemeriksaan server-side read-only dan verifikasi Admin.');
  return result;
 }
 function runAll(root=document){
  const ux=auditUX(root),tupoksi=auditTupoksi(root),database=auditDatabaseReadiness();
  coord()?.emit('specialists:audit-completed',{page:location.pathname,uxFindings:ux.length,tupoksiStatus:tupoksi[0]?.status,databaseStatus:database.status});
  return {ux,tupoksi,database};
 }
 const api=Object.freeze({auditUX,auditTupoksi,auditDatabaseReadiness,runAll});
 Object.defineProperty(window,'MenuiAISpecialistAuditors',{value:api,writable:false,configurable:false});
 const boot=()=>{
  if(!document.getElementById('menuiSpecialistAuditButton')){
   const panel=document.getElementById('admin-ai-guardian');if(!panel)return;
   const wrap=document.createElement('div');wrap.className='msg';wrap.innerHTML='<b>AI Spesialis — pemeriksaan halaman</b><p class="small">Audit tampilan, aksesibilitas, penanda tupoksi, dan status kesiapan audit database. Pemeriksaan bersifat baca-saja.</p><button type="button" id="menuiSpecialistAuditButton">Jalankan audit spesialis</button><p id="menuiSpecialistAuditStatus" class="small" aria-live="polite">Siap dijalankan.</p>';
   panel.appendChild(wrap);
   wrap.querySelector('button').addEventListener('click',()=>{
    const b=wrap.querySelector('button');b.disabled=true;
    try{const r=runAll(document);wrap.querySelector('#menuiSpecialistAuditStatus').textContent='Selesai: '+r.ux.length+' temuan tampilan; tupoksi: '+r.tupoksi[0]?.status+'; database: '+r.database.status+'.';}
    catch(e){wrap.querySelector('#menuiSpecialistAuditStatus').textContent='Audit gagal: '+clean(e.message);}
    finally{b.disabled=false;}
   });
  }
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();