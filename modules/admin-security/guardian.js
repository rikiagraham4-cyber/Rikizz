(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let busy=false,timer=null;
function paint(events,users){
 const now=Date.now(),since=now-24*60*60*1000;
 const recent=(events||[]).filter(e=>new Date(e.created_at).getTime()>=since);
 const failures=recent.filter(e=>e.event_type==='login_failed');
 const denied=recent.filter(e=>e.event_type==='access_denied');
 const blocked=recent.filter(e=>e.event_type==='auto_temporary_block');
 const byIp=new Map(),byUser=new Map();
 failures.forEach(e=>{
  const ip=e.ip_address||'IP tidak tersedia';byIp.set(ip,(byIp.get(ip)||0)+1);
  const u=(e.details&&e.details.attempted_username)||e.username||'akun tidak diketahui';byUser.set(u,(byUser.get(u)||0)+1);
 });
 const alerts=[];
 for(const [ip,count] of byIp)if(count>=5)alerts.push({level:count>=10?'TINGGI':'PERIKSA',label:count+' percobaan login gagal dari satu IP',ip,time:now});
 for(const [user,count] of byUser)if(count>=5)alerts.push({level:count>=10?'TINGGI':'PERIKSA',label:count+' percobaan login gagal untuk '+user,ip:'—',time:now});
 blocked.forEach(e=>alerts.push({level:'DIBLOKIR',label:'Akun '+(e.full_name||e.username||e.actor_user_id||'tidak diketahui')+' dibatasi sementara · '+((e.details&&e.details.duration)||'1 jam'),ip:e.ip_address||'—',time:new Date(e.created_at).getTime()}));
 const high=alerts.filter(a=>a.level==='TINGGI').length;
 $('aiSecurityStats').innerHTML='<div class="stat"><b>'+recent.length+'</b><span>Aktivitas 24 jam</span></div><div class="stat"><b>'+failures.length+'</b><span>Login gagal</span></div><div class="stat"><b>'+denied.length+'</b><span>Akses ditolak</span></div><div class="stat"><b>'+blocked.length+'</b><span>Blokir sementara</span></div>';
 $('aiSecurityRows').innerHTML=alerts.length?alerts.sort((a,b)=>(b.level==='DIBLOKIR')-(a.level==='DIBLOKIR')||(b.level==='TINGGI')-(a.level==='TINGGI')).map(a=>'<tr><td><span class="ai-risk '+(a.level==='TINGGI'?'high':'review')+'">'+esc(a.level)+'</span></td><td>'+esc(a.label)+'</td><td>'+new Date(a.time).toLocaleString('id-ID')+'</td><td>'+esc(a.ip)+'</td></tr>').join(''):'<tr><td colspan="4">Belum ditemukan pola yang melewati ambang pemeriksaan.</td></tr>';
 const active=(users||[]).filter(u=>u.is_active).length;
 $('aiSecurityMessage').textContent='Pemeriksaan selesai. '+active+' akun aktif; '+alerts.length+' pola perlu ditinjau; '+blocked.length+' akun dibatasi sementara dalam 24 jam. Pemblokiran otomatis hanya berlaku untuk akun non-Admin yang mengirim sedikitnya 8 kejadian akses ditolak terautentikasi pada sedikitnya 3 halaman dalam 10 menit. IP saja dan laporan konten tidak otomatis memblokir akun.';
}
async function refresh(){
 if(busy)return;busy=true;const b=$('aiSecurityRefresh');if(b)b.disabled=true;
 $('aiSecurityMessage').textContent='Mengambil log keamanan terbaru dari server...';
 try{
  const db=window.db;if(!db)throw new Error('Koneksi database belum siap.');
  const {data,error}=await db.functions.invoke('menui-security-monitor',{body:{action:'snapshot'}});
  if(error)throw error;
  if(!data||!data.success)throw new Error(data?.error||'Server tidak mengembalikan data pemantauan.');
  paint(data.events||[],data.users||[]);
 }catch(e){$('aiSecurityMessage').textContent='Pemeriksaan gagal: '+(e.message||'kesalahan koneksi')+'. Pastikan login Admin aktif.';}
 finally{busy=false;if(b)b.disabled=false;}
}
window.initAdminSecurityGuardian=function(){
 const root=$('aiSecurityGuardian');if(!root||root.dataset.ready==='1')return;
 root.dataset.ready='1';$('aiSecurityRefresh')?.addEventListener('click',()=>void refresh());
 void refresh();
 if(timer)clearInterval(timer);
 timer=setInterval(()=>{const room=$('admin-ai-guardian');if(room&&!room.classList.contains('hidden'))void refresh();},60000);
};
})();