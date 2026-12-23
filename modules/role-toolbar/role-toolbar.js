(function(){
 'use strict';
 if(window.MenuiRoleToolbar)return;
 const ROLE_LABELS={
  admin_sistem:'Administrator',camat:'Camat',sekretaris_kecamatan:'Sekretaris Kecamatan',
  operator_kecamatan:'Operator Kecamatan',staf_kecamatan:'Staf Kecamatan',
  kepala_seksi_kecamatan:'Kepala Seksi Kecamatan',kepala_desa:'Kepala Desa',
  sekretaris_desa:'Sekretaris Desa',operator_desa:'Operator Desa',bendahara_desa:'Bendahara Desa',
  bpd:'BPD',kepala_dusun:'Kepala Dusun',kaur_desa:'Kaur Desa',kasi_desa:'Kasi Desa',
  staf_desa:'Staf Desa',rt_rw:'RT/RW',kepala_dinas:'Kepala Dinas',
  sekretaris_dinas:'Sekretaris Dinas',operator_dinas:'Operator Dinas',
  staf_dinas:'Staf Dinas',petugas_dinas:'Petugas Dinas',kepala_dinas_perhubungan:'Kepala Dinas Perhubungan'
 };
 let state={role:'',userId:'',name:'',agency:'',showLetters:true,showDispositions:true,compact:false};
 let root=null,observer=null;
 const $=(s,r=document)=>r.querySelector(s);
 function prefKey(){return 'menui-dashboard-preferences:'+state.userId}
 function loadPrefs(){
  try{const p=JSON.parse(localStorage.getItem(prefKey())||'{}');state.showLetters=p.showLetters!==false;state.showDispositions=p.showDispositions!==false;state.compact=p.compact===true;}catch(_){}
 }
 function savePrefs(){
  try{localStorage.setItem(prefKey(),JSON.stringify({showLetters:state.showLetters,showDispositions:state.showDispositions,compact:state.compact}));}catch(_){}
  document.documentElement.classList.toggle('menui-dashboard-compact',state.compact);
  if(root)renderPanels();
 }
 function make(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n}
 function navClick(tab){const b=$('#nav button[data-tab="'+tab+'"]');if(b)b.click()}
 function getNotifications(){
  const out=[];
  if(state.showLetters){
   const badge=$('#nav button[data-tab="letters"] .letter-count');
   const count=Number(badge?.textContent||0);
   const note=$('#letterNoticeText');
   const desc=badge?.title||note?.textContent||'Tidak ada surat yang menunggu tindakan.';
   if(count>0)out.push({title:'Surat sesuai tugas '+(ROLE_LABELS[state.role]||state.role),detail:desc,action:'letters',actionLabel:'Buka persuratan',count});
   else if(note?.textContent&&/aktif|tersambung|pembaruan/i.test(note.textContent))out.push({title:'Pemantauan persuratan',detail:note.textContent,action:'letters',actionLabel:'Lihat persuratan',count:0});
  }
  if(state.showDispositions){
   const box=$('#correspondenceNotifications');
   if(box&&!box.classList.contains('hidden')&&box.textContent.trim()){
    const txt=box.innerText.trim();
    const match=txt.match(/Tugas disposisi baru:\s*(\d+)/i);
    out.push({title:'Disposisi surat untuk ditindaklanjuti',detail:txt,action:'correspondence',actionLabel:'Buka surat masuk/keluar',count:Number(match?.[1]||1)});
   }
  }
  return out;
 }
 function renderPanels(){
  if(!root)return;
  const bell=$('[data-menui-notification-count]',root);
  const items=getNotifications();
  const total=items.reduce((n,x)=>n+x.count,0);
  const countText=total>0?String(total):'';
  if(bell.textContent!==countText)bell.textContent=countText;
  bell.hidden=total<=0;
  const list=$('[data-menui-notification-list]',root);list.replaceChildren();
  if(!items.length)list.append(make('div','menui-tool-empty','Belum ada pemberitahuan yang menunggu tindakan pada ruang kerja '+(ROLE_LABELS[state.role]||state.role)+'.'));
  items.forEach(item=>{
   const card=make('div','menui-tool-item');
   card.append(make('strong','',item.title),make('p','',item.detail));
   const action=make('button','secondary',item.actionLabel);action.type='button';action.addEventListener('click',()=>{navClick(item.action);closeAll()});
   card.append(action);list.append(card);
  });
  $('[data-menui-settings-role]',root).textContent=ROLE_LABELS[state.role]||state.role;
  $('[data-menui-settings-user]',root).textContent=[state.name,state.agency].filter(Boolean).join(' · ')||'Akun petugas terverifikasi';
  $('[data-menui-pref-letters]',root).checked=state.showLetters;
  $('[data-menui-pref-dispositions]',root).checked=state.showDispositions;
  $('[data-menui-pref-compact]',root).checked=state.compact;
 }
 function closeAll(){root?.querySelectorAll('.menui-tool-panel').forEach(p=>p.hidden=true);root?.querySelectorAll('[aria-expanded]').forEach(b=>b.setAttribute('aria-expanded','false'))}
 function toggle(panel,button){const p=$(panel,root);const opening=p.hidden;closeAll();p.hidden=!opening;button.setAttribute('aria-expanded',String(opening))}
 function mountToolbar(){
  const app=$('#app');if(!app)return;
  const row=app.querySelector(':scope > .card .row');if(!row)return;
  if(root)root.remove();
  root=make('div','menui-role-toolbar');root.setAttribute('aria-label','Pengaturan dan notifikasi dashboard');
  const notifWrap=make('div','menui-tool-wrap');
  const notifBtn=make('button','menui-tool-button');notifBtn.type='button';notifBtn.setAttribute('aria-label','Notifikasi');notifBtn.setAttribute('aria-expanded','false');
  notifBtn.innerHTML='<span class="menui-tool-icon" aria-hidden="true">🔔</span><span class="menui-tool-label">Notifikasi</span><span class="menui-tool-count" data-menui-notification-count hidden></span>';
  const notifPanel=make('section','menui-tool-panel');notifPanel.hidden=true;notifPanel.setAttribute('aria-label','Pemberitahuan');
  notifPanel.append(make('h3','','Pemberitahuan'),make('p','menui-tool-muted','Daftar tugas yang sudah tersedia untuk jabatan Anda.'));
  const list=make('div','');list.dataset.menuiNotificationList='';notifPanel.append(list);
  notifBtn.addEventListener('click',()=>toggle('[data-menui-panel="notifications"]',notifBtn));
  notifPanel.dataset.menuiPanel='notifications';notifWrap.append(notifBtn,notifPanel);
  const settingsWrap=make('div','menui-tool-wrap');
  const settingsBtn=make('button','menui-tool-button');settingsBtn.type='button';settingsBtn.setAttribute('aria-label','Pengaturan dashboard');settingsBtn.setAttribute('aria-expanded','false');
  settingsBtn.innerHTML='<span class="menui-tool-icon" aria-hidden="true">⚙️</span><span class="menui-tool-label">Pengaturan</span>';
  const settings=make('section','menui-tool-panel');settings.hidden=true;settings.dataset.menuiPanel='settings';settings.setAttribute('aria-label','Pengaturan dashboard');
  settings.append(make('h3','','Pengaturan Ruang Kerja'),make('p','menui-tool-muted','Pengaturan ini hanya berlaku pada browser/perangkat yang sedang digunakan.'));
  const identity=make('div','menui-tool-item');identity.append(make('strong','','Jabatan'),make('p','',state.role));const who=make('p','');who.dataset.menuiSettingsUser='';identity.append(who);const role=identity.querySelector('p');role.dataset.menuiSettingsRole='';settings.append(identity);
  function pref(label,key){const line=make('label','menui-setting-row');line.append(make('span','',label));const input=make('input');input.type='checkbox';input.dataset[key]='';line.append(input);input.addEventListener('change',()=>{state[key==='menuiPrefLetters'?'showLetters':key==='menuiPrefDispositions'?'showDispositions':'compact']=input.checked;savePrefs()});return line}
  settings.append(pref('Pemberitahuan persuratan','menuiPrefLetters'),pref('Pemberitahuan disposisi','menuiPrefDispositions'),pref('Tampilan ringkas','menuiPrefCompact'));
  settingsBtn.addEventListener('click',()=>toggle('[data-menui-panel="settings"]',settingsBtn));
  settingsWrap.append(settingsBtn,settings);
  root.append(notifWrap,settingsWrap);
  row.insertBefore(root,row.firstChild);
  document.addEventListener('click',e=>{if(root&&!root.contains(e.target))closeAll()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeAll()});
  renderPanels();
 }
 function observe(){
  if(observer)observer.disconnect();
  observer=new MutationObserver(()=>renderPanels());
  ['#letterNoticeText','#correspondenceNotifications','#nav'].forEach(sel=>{const el=$(sel);if(el)observer.observe(el,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','title']})});
 }
 function mount(profile,user){
  if(!profile||!user)return;
  state.role=String(profile.role||'');state.userId=String(user.id||profile.user_id||'');state.name=String(profile.full_name||'');state.agency=String(profile.agency_name||'');
  loadPrefs();mountToolbar();observe();renderPanels();
 }
 function unmount(){observer?.disconnect();observer=null;root?.remove();root=null;state={role:'',userId:'',name:'',agency:'',showLetters:true,showDispositions:true,compact:false}}
 window.MenuiRoleToolbar=Object.freeze({mount,unmount,refresh:renderPanels});
})();