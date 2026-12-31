/* Menui Workspace Auditor v1
 * Audit baca-saja ruang kerja berdasarkan manifest tupoksi yang disahkan.
 * Mengirim permintaan tinjauan ke koordinator; tidak menjalankan AI generatif
 * dan tidak mengubah halaman, database, akun, peran, atau hak akses.
 */
(()=>{
 'use strict';
 if(window.MenuiWorkspaceAuditor)return;
 const VERSION='1.0.0';
 const REVIEW_AGENTS=['tupoksi','programmer','database','security','ux','tester','reports'];
 const clean=value=>String(value??'').replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,300);
 const coordinator=()=>window.MenuiAICoordinator;
 const publish=(agentId,severity,category,title,detail)=>{
  const c=coordinator();
  return c?.publishFinding({agentId,severity,category,title,detail,page:location.pathname})||null;
 };
 function getRole(root){
  return clean(root.documentElement?.dataset?.menuiRole||root.body?.dataset?.menuiRole||root.querySelector('[data-menui-role]')?.dataset?.menuiRole||'');
 }
 function getManifest(manifest){
  return manifest||window.MenuiTupoksiManifest||null;
 }
 function audit(root=document, suppliedManifest=null){
  const role=getRole(root), manifest=getManifest(suppliedManifest);
  const result={version:VERSION,page:location.pathname,role:role||null,status:'not_configured',checkedAt:new Date().toISOString(),checks:[],findings:[]};
  if(!role){
   result.message='Penanda jabatan data-menui-role belum dipasang pada halaman ini.';
   result.findings.push({severity:'info',category:'role',title:'Jabatan ruang kerja belum ditandai',detail:result.message});
   publish('tupoksi','low','role', 'Jabatan ruang kerja belum ditandai',result.message);
   return result;
  }
  if(!manifest||manifest.status!=='approved'||!manifest.roles||!manifest.roles[role]){
   result.status='manifest_required';
   result.message='Manifest tupoksi resmi untuk jabatan ini belum tersedia atau belum disahkan Admin. Audit kesesuaian fitur belum boleh menyimpulkan benar/salah.';
   result.findings.push({severity:'info',category:'role-workflow',title:'Manifest tupoksi resmi diperlukan',detail:result.message+' Jabatan: '+role+'.'});
   publish('tupoksi','info','role-workflow','Manifest tupoksi resmi diperlukan',result.message+' Jabatan: '+role+'.');
   const c=coordinator();
   if(c){
    const placeholder=c.publishFinding({agentId:'tupoksi',severity:'info',category:'role-workflow',title:'Manifest tupoksi resmi diperlukan',detail:result.message+' Jabatan: '+role+'.',page:location.pathname});
    if(placeholder?.id)c.requestReview(placeholder.id,REVIEW_AGENTS);
    c.emit('workspace:review-dispatched',{page:location.pathname,role,agents:REVIEW_AGENTS,reason:'manifest_required'});
   }
   return result;
  }
  const roleSpec=manifest.roles[role];
  const expected=Array.isArray(roleSpec.features)?roleSpec.features:[];
  const actualNodes=[...root.querySelectorAll('[data-menui-feature]')];
  const actual=actualNodes.map(node=>clean(node.dataset.menuiFeature)).filter(Boolean);
  const expectedIds=expected.map(item=>clean(typeof item==='string'?item:item.id)).filter(Boolean);
  const missing=expectedIds.filter(id=>!actual.includes(id));
  const unexpected=actual.filter(id=>!expectedIds.includes(id));
  const duplicates=[...new Set(actual.filter((id,index)=>actual.indexOf(id)!==index))];
  result.status='audited';
  result.manifestVersion=clean(manifest.version||'unspecified');
  result.expectedFeatureCount=expectedIds.length;
  result.actualFeatureCount=actual.length;
  result.checks.push({name:'fitur wajib',status:missing.length?'issues':'passed',items:missing});
  result.checks.push({name:'fitur di luar manifest',status:unexpected.length?'review':'passed',items:unexpected});
  result.checks.push({name:'penanda fitur ganda',status:duplicates.length?'issues':'passed',items:duplicates});
  missing.forEach(id=>{
   const detail='Fitur wajib "'+id+'" dari manifest jabatan '+role+' tidak ditemukan pada halaman.';
   result.findings.push({severity:'medium',category:'role-workflow',title:'Fitur wajib belum ditemukan: '+id,detail});
   publish('tupoksi','medium','role-workflow','Fitur wajib belum ditemukan: '+id,detail);
  });
  unexpected.forEach(id=>{
   const detail='Fitur "'+id+'" ditemukan, tetapi tidak tercantum pada manifest jabatan '+role+'. Perlu tinjauan manusia; fitur tidak dihapus.';
   result.findings.push({severity:'low',category:'role-workflow',title:'Fitur perlu ditinjau: '+id,detail});
   publish('tupoksi','low','role-workflow','Fitur perlu ditinjau: '+id,detail);
  });
  duplicates.forEach(id=>{
   const detail='Penanda fitur "'+id+'" muncul lebih dari sekali pada halaman.';
   result.findings.push({severity:'medium',category:'ui',title:'Penanda fitur ganda: '+id,detail});
   publish('ux','medium','ui','Penanda fitur ganda: '+id,detail);
  });
  const c=coordinator();
  if(c){
   const ids=result.findings.map(f=>c.snapshot().findings.find(x=>x.title===f.title&&x.page===location.pathname&&x.status==='open')?.id).filter(Boolean);
   [...new Set(ids)].forEach(id=>c.requestReview(id,REVIEW_AGENTS));
   c.emit('workspace:audit-completed',{page:location.pathname,role,status:result.status,missing:missing.length,unexpected:unexpected.length,duplicates:duplicates.length,agents:REVIEW_AGENTS});
  }
  result.message='Audit struktur fitur selesai. Temuan yang memerlukan tinjauan telah diteruskan melalui koordinator; belum ada perubahan otomatis.';
  return result;
 }
 const api=Object.freeze({version:VERSION,audit,getRole});
 Object.defineProperty(window,'MenuiWorkspaceAuditor',{value:api,writable:false,configurable:false});
 const boot=()=>{
  try{
   if(!getRole(document))return;
   const result=audit(document);
   window.dispatchEvent(new CustomEvent('menui-workspace:audit-completed',{detail:result}));
  }catch(error){
   coordinator()?.emit('workspace:audit-failed',{page:location.pathname,message:clean(error?.message||error)});
  }
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();