/* Menui AI Coordinator v1
 * Koordinasi lintas-modul berbasis aturan. Bukan model generatif.
 * Tidak mengubah database, akun, hak akses, atau kode aplikasi.
 */
(()=>{
 'use strict';
 if(window.MenuiAICoordinator)return;
 const VERSION='1.0.0', MAX_FINDINGS=100;
 const agents=[
  {id:'programmer',name:'AI Programmer',domain:['html','css','javascript','runtime','integration'],tasks:['audit_code','suggest_code_fix','review_scope']},
  {id:'database',name:'AI Database Auditor',domain:['schema','query','relation','index','rls'],tasks:['audit_schema','review_query','prepare_sql_proposal']},
  {id:'tupoksi',name:'AI Tupoksi',domain:['role','workflow','menu','service'],tasks:['review_role_workflow','detect_irrelevant_menu']},
  {id:'security',name:'AI Keamanan',domain:['auth','session','permission','privacy'],tasks:['audit_auth','review_access','flag_sensitive_data']},
  {id:'ux',name:'AI Tampilan & Fitur',domain:['ui','accessibility','responsive','navigation'],tasks:['audit_ui','audit_mobile','review_navigation']},
  {id:'tester',name:'AI Penguji',domain:['regression','integration','smoke-test'],tasks:['plan_tests','record_test_result','check_regression']},
  {id:'reports',name:'AI Pelaporan',domain:['reports','findings','approval'],tasks:['summarize_findings','track_approval']}
 ];
 const state={version:VERSION,agents,findings:[],events:[],lastAuditAt:null,channel:null};
 const safeText=v=>String(v??'').replace(/[\u0000-\u001f\u007f]/g,' ').slice(0,500);
 function emit(type,payload={}){
  const event={type,at:new Date().toISOString(),payload};
  state.events.unshift(event);state.events=state.events.slice(0,MAX_FINDINGS);
  try{state.channel?.postMessage(event)}catch(_){}
  window.dispatchEvent(new CustomEvent('menui-ai:event',{detail:event}));
 }
 function publishFinding(finding={}){
  const agentId=agents.some(a=>a.id===finding.agentId)?finding.agentId:'programmer';
  const category=safeText(finding.category||'general');
  const title=safeText(finding.title||'Temuan baru');
  const page=safeText(finding.page||location.pathname);
  const existing=state.findings.find(x=>x.agentId===agentId&&x.category===category&&x.title===title&&x.page===page&&x.status==='open');
  if(existing)return {...existing,duplicate:true};
  const item={id:'mai-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7),
   agentId,
   severity:['info','low','medium','high','critical'].includes(finding.severity)?finding.severity:'info',
   category,title,detail:safeText(finding.detail||''),page,
   status:'open',requiresAdminApproval:Boolean(finding.requiresAdminApproval),at:new Date().toISOString()};
  state.findings.unshift(item);state.findings=state.findings.slice(0,MAX_FINDINGS);
  emit('finding:published',{id:item.id,agentId:item.agentId,severity:item.severity,category:item.category,title:item.title,page:item.page});
  return {...item};
 }
 function updateFinding(id,status){
  if(!['open','reviewed','resolved','approval_required'].includes(status))throw new Error('Status temuan tidak valid');
  const item=state.findings.find(x=>x.id===id);if(!item)return false;
  item.status=status;emit('finding:updated',{id,status});return true;
 }
 function requestReview(findingId,agentIds){
  const finding=state.findings.find(x=>x.id===findingId);if(!finding)return [];
  const selected=agents.filter(a=>Array.isArray(agentIds)&&agentIds.includes(a.id));
  emit('review:requested',{findingId,agents:selected.map(a=>a.id),scope:finding.category});
  return selected.map(a=>({agentId:a.id,name:a.name,tasks:a.tasks.filter(t=>a.domain.some(d=>finding.category.toLowerCase().includes(d)||d.includes(finding.category.toLowerCase())))}));
 }
 function snapshot(){return {version:VERSION,agents:agents.map(a=>({...a,domain:[...a.domain],tasks:[...a.tasks]})),findings:state.findings.map(x=>({...x})),events:state.events.map(x=>({...x})),lastAuditAt:state.lastAuditAt};}
 try{if('BroadcastChannel'in window){state.channel=new BroadcastChannel('menui-ai-coordination-v1');state.channel.onmessage=e=>{const v=e.data;if(!v||!['finding:published','finding:updated','review:requested'].includes(v.type))return;window.dispatchEvent(new CustomEvent('menui-ai:remote-event',{detail:v}));};}}catch(_){}
 const api={version:VERSION,agents,publishFinding,updateFinding,requestReview,snapshot,markAudit(at=new Date().toISOString()){state.lastAuditAt=at;emit('audit:completed',{at});},emit};
 Object.defineProperty(window,'MenuiAICoordinator',{value:Object.freeze(api),writable:false,configurable:false});
 const mount=()=>{
  const host=document.getElementById('admin-ai-guardian');if(!host||document.getElementById('menuiAICoordPanel'))return;
  const panel=document.createElement('section');panel.id='menuiAICoordPanel';
  panel.innerHTML='<hr><h3>🤝 Koordinasi AI Menui</h3><p class="small">Pusat koordinasi AI spesialis. Modul ini mengatur pembagian temuan dan permintaan pemeriksaan lintas bidang; analisis generatif dan perbaikan otomatis belum diaktifkan.</p><div class="stats"><div class="stat">AI terdaftar<strong id="maiAgentCount">7</strong></div><div class="stat">Temuan sesi ini<strong id="maiFindingCount">0</strong></div><div class="stat">Menunggu tinjauan<strong id="maiOpenCount">0</strong></div></div><div id="maiAgentList" class="small"></div><p id="maiCoordStatus" class="msg" aria-live="polite">Koordinator siap. Menunggu temuan dari modul pemeriksaan.</p><button type="button" id="maiCoordRefresh">Perbarui ringkasan koordinasi</button>';
  host.prepend(panel);
  const refresh=()=>{const s=snapshot();panel.querySelector('#maiAgentCount').textContent=s.agents.length;panel.querySelector('#maiFindingCount').textContent=s.findings.length;panel.querySelector('#maiOpenCount').textContent=s.findings.filter(f=>f.status==='open'||f.status==='approval_required').length;panel.querySelector('#maiAgentList').innerHTML='<b>Spesialis terhubung:</b><ul>'+s.agents.map(a=>'<li>'+safeText(a.name)+' — '+safeText(a.domain.join(', '))+'</li>').join('')+'</ul>';};
  panel.querySelector('#maiCoordRefresh').addEventListener('click',refresh);
  window.addEventListener('menui-ai:event',refresh);window.addEventListener('menui-ai:remote-event',e=>{panel.querySelector('#maiCoordStatus').textContent='Menerima pembaruan koordinasi lintas tab: '+safeText(e.detail.type);refresh();});
  refresh();
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();