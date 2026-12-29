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
 const permanent=events.filter(e=>e.event_type==='admin_permanent_block');
 const byIp=new Map(),byUser=new Map();
 failures.forEach(e=>{
  const ip=e.ip_address||'IP tidak tersedia';byIp.set(ip,(byIp.get(ip)||0)+1);
  const u=(e.details&&e.details.attempted_username)||e.username||'akun tidak diketahui';byUser.set(u,(byUser.get(u)||0)+1);
 });
 const alerts=[];
 for(const [ip,count] of byIp)if(count>=5)alerts.push({level:count>=10?'TINGGI':'PERIKSA',label:count+' percobaan login gagal dari satu IP',ip,time:now});
 for(const [user,count] of byUser)if(count>=5)alerts.push({level:count>=10?'TINGGI':'PERIKSA',label:count+' percobaan login gagal untuk '+user,ip:'—',time:now});
 blocked.forEach(e=>alerts.push({level:'SEMENTARA',label:'Akun '+(e.full_name||e.username||e.actor_user_id||'tidak diketahui')+' dibatasi sementara · '+((e.details&&e.details.duration)||'1 jam'),ip:e.ip_address||'—',time:new Date(e.created_at).getTime()}));
 permanent.forEach(e=>alerts.push({level:'PERMANEN',label:'Akun '+(e.full_name||e.username||e.actor_user_id||'tidak diketahui')+' diblokir Admin · '+((e.details&&e.details.reason)||'alasan tidak tersedia'),ip:e.ip_address||'—',time:new Date(e.created_at).getTime()}));
 const high=alerts.filter(a=>a.level==='TINGGI').length;
 $('aiSecurityStats').innerHTML='<div class="stat"><b>'+recent.length+'</b><span>Aktivitas 24 jam</span></div><div class="stat"><b>'+failures.length+'</b><span>Login gagal</span></div><div class="stat"><b>'+denied.length+'</b><span>Akses ditolak</span></div><div class="stat"><b>'+blocked.length+'</b><span>Blokir sementara</span></div><div class="stat"><b>'+permanent.length+'</b><span>Blokir permanen tercatat</span></div>';
 $('aiSecurityRows').innerHTML=alerts.length?alerts.sort((a,b)=>(b.level==='DIBLOKIR')-(a.level==='DIBLOKIR')||(b.level==='TINGGI')-(a.level==='TINGGI')).map(a=>'<tr><td><span class="ai-risk '+(a.level==='TINGGI'?'high':'review')+'">'+esc(a.level)+'</span></td><td>'+esc(a.label)+'</td><td>'+new Date(a.time).toLocaleString('id-ID')+'</td><td>'+esc(a.ip)+'</td></tr>').join(''):'<tr><td colspan="4">Belum ditemukan pola yang melewati ambang pemeriksaan.</td></tr>';
 const active=(users||[]).filter(u=>u.is_active).length;
 $('aiSecurityMessage').textContent='Pemeriksaan selesai. '+active+' akun aktif; '+alerts.length+' indikasi perlu ditinjau; '+blocked.length+' blokir sementara dalam 24 jam; '+permanent.length+' catatan blokir permanen tersedia. Admin utama dikecualikan dari semua tindakan pemblokiran.';
 const body=$('aiSecurityAccountRows');
 if(body)body.innerHTML=(users||[]).map(u=>{const isAdmin=u.role==='admin_sistem',active=!!u.is_active;return '<tr><td>'+esc(u.full_name||'—')+'</td><td>'+esc(u.username||'—')+'</td><td>'+esc(u.role||'—')+'</td><td><span class="ai-risk '+(active?'review':'high')+'">'+(active?'AKTIF':'NONAKTIF / TERBLOKIR')+'</span></td><td>'+(isAdmin?'<span class="small">Admin dilindungi</span>':active?'<button type="button" class="ai-block-user" data-user-id="'+esc(u.user_id)+'" data-user-name="'+esc(u.full_name||u.username||u.user_id)+'">Blokir permanen</button>':'<span class="small">Tidak ada tindakan</span>')+'</td></tr>';}).join('')||'<tr><td colspan="5">Belum ada data akun.</td></tr>';
}
async function blockAccount(userId,userName){
 const reason=window.prompt('Masukkan alasan pemblokiran permanen untuk '+userName+'. Sertakan bukti/kejadian yang diperiksa:');
 if(reason===null)return;
 if(reason.trim().length<8){window.alert('Alasan minimal 8 karakter.');return;}
 if(!window.confirm('Yakin blokir PERMANEN akun '+userName+'? Akun akan dinonaktifkan dan akses aplikasi dihentikan. Admin Sistem tidak dapat diblokir.'))return;
 const db=window.db;if(!db)throw new Error('Koneksi database belum siap.');
 const {data,error}=await db.functions.invoke('menui-security-monitor',{body:{action:'admin_permanent_block',target_user_id:userId,reason:reason.trim()}});
 if(error)throw error;
 if(!data||!data.success)throw new Error(data?.error||'Pemblokiran gagal.');
 window.alert(data.warning||'Akun berhasil dinonaktifkan dan pemblokiran permanen dicatat.');
 await refresh();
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
 root.dataset.ready='1';
 root.insertAdjacentHTML('beforeend','<div class="ai-security-notice"><strong>Perlindungan aktif:</strong> pemantauan log, deteksi pola login gagal/akses ditolak, dan pemblokiran sementara berdasarkan ambang kejadian. <strong>Batas perlindungan:</strong> ini belum merupakan antivirus atau pemindai malware; file tidak otomatis dibersihkan atau dihapus. Jika ada indikasi kompromi, verifikasi manual tetap diperlukan.</div><h3>Daftar akun dan tindakan Admin</h3><p class="small">Pemblokiran permanen hanya dilakukan Admin setelah memeriksa bukti dan mengisi alasan. Akun Admin Sistem selalu dilindungi.</p><div class="ai-security-table-wrap"><table><thead><tr><th>Nama</th><th>Username</th><th>Jabatan</th><th>Status</th><th>Tindakan</th></tr></thead><tbody id="aiSecurityAccountRows"><tr><td colspan="5">Memuat daftar akun...</td></tr></tbody></table></div><p class="small">Blokir permanen menonaktifkan akun petugas di database dan menerapkan larangan masuk Auth jangka sangat panjang. Pemulihan hanya melalui prosedur Admin yang berwenang. Token akses lama mungkin tetap hidup sampai kedaluwarsa, tetapi pemeriksaan peran/RLS akan menolak akses aplikasi.</p>');
 $('aiSecurityRefresh')?.addEventListener('click',()=>void refresh());
 $('aiSecurityAccountRows')?.addEventListener('click',async e=>{const btn=e.target.closest('[data-user-id]');if(!btn)return;btn.disabled=true;try{await blockAccount(btn.dataset.userId,btn.dataset.userName);}catch(err){window.alert('Gagal memblokir akun: '+(err.message||'kesalahan'));}finally{btn.disabled=false;}});
 void refresh();
 if(timer)clearInterval(timer);
 timer=setInterval(()=>{const room=$('admin-ai-guardian');if(room&&!room.classList.contains('hidden'))void refresh();},60000);
};
})();