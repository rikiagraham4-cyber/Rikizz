(function(){
'use strict';
const BUCKET='menui-admin-vault';
const $=id=>document.getElementById(id);
const esc=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const fmtBytes=value=>{let n=Number(value)||0;if(n<1024)return n+' B';const u=['KB','MB','GB','TB','PB'];let i=-1;do{n/=1024;i++;}while(n>=1024&&i<u.length-1);return n.toFixed(n>=100?0:1)+' '+u[i];};
const safeName=name=>String(name||'file').normalize('NFKD').replace(/[^\w.\-]+/g,'_').replace(/^_+|_+$/g,'').slice(-150)||'file';
let bound=false, currentUser=null, files=[];
function setMessage(message,type){const node=$('adminStorageMessage');if(node){node.textContent=message;node.className='msg '+(type||'');}}
function render(){
 const q=($('adminStorageSearch')?.value||'').trim().toLocaleLowerCase('id-ID');
 const cat=$('adminStorageFilter')?.value||'';
 const rows=files.filter(f=>(!cat||f.category===cat)&&(!q||[f.original_name,f.village_name,f.department_name,f.description].some(v=>String(v||'').toLocaleLowerCase('id-ID').includes(q))));
 const total=files.reduce((sum,f)=>sum+(Number(f.size_bytes)||0),0);
 $('adminStorageStats').innerHTML='<div class="vault-stat"><b>'+files.length+'</b><span>File tersimpan</span></div><div class="vault-stat"><b>'+fmtBytes(total)+'</b><span>Ukuran arsip tercatat</span></div><div class="vault-stat"><b>Privat</b><span>Akses Admin saja</span></div>';
 $('adminStorageRows').innerHTML=rows.length?rows.map((f,i)=>'<tr><td>'+(i+1)+'</td><td><b>'+esc(f.original_name)+'</b><small>'+esc(f.mime_type)+' · '+fmtBytes(f.size_bytes)+'</small></td><td>'+esc(f.category)+'</td><td>'+esc(f.village_name||'Umum')+'</td><td>'+new Date(f.created_at).toLocaleString('id-ID')+'</td><td><div class="vault-actions"><button type="button" data-vault-download="'+esc(f.id)+'">Unduh</button><button type="button" class="danger" data-vault-delete="'+esc(f.id)+'">Hapus</button></div></td></tr>').join(''):'<tr><td colspan="6">Belum ada file yang cocok.</td></tr>';
 const suspicious=files.filter(f=>/\.(exe|apk|bat|cmd|sh|php|js|html?)$/i.test(f.original_name)||Number(f.size_bytes)>48*1024*1024);
 $('adminStorageAudit').textContent=suspicious.length
  ?'Pemeriksaan dasar menemukan '+suspicious.length+' file yang perlu diperiksa manual. Tidak ada file yang dihapus otomatis.'
  :'Pemeriksaan dasar metadata selesai: belum ditemukan ekstensi berisiko atau file mendekati batas ukuran.';
}
async function audit(eventType,fileId,path,details){
 try{await window.db.from('admin_storage_events').insert({event_type:eventType,file_id:fileId||null,object_path:path||null,details:details||{},actor_id:currentUser.id});}catch(e){console.warn('Audit penyimpanan gagal dicatat',e);}
}
async function refresh(){
 setMessage('Memuat daftar arsip...');
 const {data,error}=await window.db.from('admin_storage_files').select('id,object_path,original_name,mime_type,size_bytes,category,village_name,department_name,description,created_at').order('created_at',{ascending:false}).limit(500);
 if(error){setMessage('Gagal membaca arsip: '+error.message,'error');return;}
 files=data||[];render();setMessage('Arsip berhasil dimuat. Maksimal 500 catatan terbaru ditampilkan.','success');
}
async function upload(){
 const input=$('adminStorageFile'),file=input?.files?.[0];
 if(!file){setMessage('Pilih file terlebih dahulu.','error');return;}
 const max=50*1024*1024;
 if(file.size>max){setMessage('Ukuran file melewati batas 50 MB pada bucket ini.','error');return;}
 const category=$('adminStorageCategory').value;
 const village=$('adminStorageVillage').value.trim();
 const department=$('adminStorageDepartment').value.trim();
 const description=$('adminStorageDescription').value.trim();
 const now=new Date(),folder=[currentUser.id,category,String(now.getFullYear()),String(now.getMonth()+1).padStart(2,'0')].join('/');
 const path=folder+'/'+crypto.randomUUID()+'-'+safeName(file.name);
 const btn=$('adminStorageUpload');btn.disabled=true;setMessage('Mengunggah file ke cloud privat...');
 try{
  const {error:uploadError}=await window.db.storage.from(BUCKET).upload(path,file,{contentType:file.type||'application/octet-stream',upsert:false});
  if(uploadError)throw uploadError;
  const {data:row,error:metaError}=await window.db.from('admin_storage_files').insert({
   object_path:path,original_name:file.name.slice(0,255),mime_type:file.type||'application/octet-stream',
   size_bytes:file.size,category,village_name:village||null,department_name:department||null,
   description:description||null,uploaded_by:currentUser.id
  }).select('id').single();
  if(metaError){await window.db.storage.from(BUCKET).remove([path]);throw metaError;}
  await audit('upload',row?.id,path,{category,size_bytes:file.size});
  $('adminStorageForm').reset();await refresh();setMessage('File berhasil disimpan di cloud privat.','success');
 }catch(e){setMessage('Upload gagal: '+(e?.message||'Kesalahan tidak diketahui'),'error');}
 finally{btn.disabled=false;}
}
async function download(id){
 const f=files.find(x=>x.id===id);if(!f)return;
 setMessage('Menyiapkan unduhan...');
 const {data,error}=await window.db.storage.from(BUCKET).download(f.object_path);
 if(error){setMessage('Unduhan gagal: '+error.message,'error');return;}
 const url=URL.createObjectURL(data),a=document.createElement('a');a.href=url;a.download=f.original_name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
 await audit('download',f.id,f.object_path,{original_name:f.original_name});setMessage('Unduhan dimulai.','success');
}
async function removeFile(id){
 const f=files.find(x=>x.id===id);if(!f)return;
 if(!confirm('Hapus file "'+f.original_name+'"? Tindakan ini menghapus file cloud dan catatan arsip.'))return;
 setMessage('Menghapus file...');
 const {error:storageError}=await window.db.storage.from(BUCKET).remove([f.object_path]);
 if(storageError){setMessage('File tidak dihapus: '+storageError.message,'error');return;}
 const {error:rowError}=await window.db.from('admin_storage_files').delete().eq('id',f.id);
 if(rowError){setMessage('File cloud sudah terhapus, tetapi catatan indeks gagal dihapus: '+rowError.message,'error');return;}
 await audit('delete',null,f.object_path,{original_name:f.original_name});
 await refresh();setMessage('File berhasil dihapus.','success');
}
window.initAdminStorage=async function(){
 const root=$('adminStorageRoot');if(!root||bound)return;
 const db=window.db;if(!db){setMessage('Koneksi database belum tersedia.','error');return;}
 try{
  const {data:sessionData,error:sessionError}=await db.auth.getSession();
  if(sessionError||!sessionData?.session?.user)throw new Error('Sesi Administrator tidak ditemukan.');
  currentUser=sessionData.session.user;
  const {data:profile,error:profileError}=await db.from('office_staff').select('role,is_active').eq('user_id',currentUser.id).maybeSingle();
  if(profileError||!profile||profile.role!=='admin_sistem'||!profile.is_active)throw new Error('Akses ditolak. Hanya Administrator Sistem aktif yang dapat membuka penyimpanan.');
  root.innerHTML='<div class="vault-toolbar"><div><b>Pusat Arsip Cloud Privat</b><p class="small">Semua file di bucket ini tidak memiliki URL publik.</p></div><button type="button" id="adminStorageRefresh">Muat Ulang</button></div><div id="adminStorageStats" class="vault-stats"></div><div class="vault-ai"><b>Mode AI · Pengawasan awal</b><p id="adminStorageAudit">Memeriksa metadata file...</p><small>Pemeriksaan ini berbasis aturan dasar, bukan pemindai malware atau AI antivirus. File tidak dihapus otomatis.</small></div><form id="adminStorageForm" class="vault-form"><h3>Simpan File Baru</h3><label>Pilih file (maksimal 50 MB)</label><input id="adminStorageFile" type="file" required accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.mp4,.webm,.zip"><div class="vault-fields"><label>Jenis arsip<select id="adminStorageCategory"><option value="dokumen">Dokumen</option><option value="foto">Foto</option><option value="video">Video</option><option value="arsip">Arsip</option><option value="backup">Backup</option><option value="lainnya">Lainnya</option></select></label><label>Desa / wilayah<input id="adminStorageVillage" maxlength="100" placeholder="Contoh: Wawongkolono"></label><label>Instansi / jabatan<input id="adminStorageDepartment" maxlength="120" placeholder="Contoh: Pemerintah Desa / BPD"></label></div><label>Keterangan<input id="adminStorageDescription" maxlength="500" placeholder="Keterangan singkat file"></label><button id="adminStorageUpload" type="submit">Unggah ke Penyimpanan</button></form><div class="vault-list-head"><h3>Daftar Arsip</h3><input id="adminStorageSearch" type="search" placeholder="Cari nama file, desa, instansi..."><select id="adminStorageFilter"><option value="">Semua jenis</option><option value="dokumen">Dokumen</option><option value="foto">Foto</option><option value="video">Video</option><option value="arsip">Arsip</option><option value="backup">Backup</option><option value="lainnya">Lainnya</option></select></div><div class="vault-table-wrap"><table class="vault-table"><thead><tr><th>No.</th><th>Nama file</th><th>Jenis</th><th>Wilayah</th><th>Waktu simpan</th><th>Aksi</th></tr></thead><tbody id="adminStorageRows"><tr><td colspan="6">Memuat...</td></tr></tbody></table></div><p id="adminStorageMessage" class="msg" aria-live="polite"></p><p class="small">Target jangka panjang 1.000 TB (1 PB) belum tersedia saat ini. Kapasitas nyata mengikuti kuota dan paket penyedia cloud; angka pemakaian di atas dihitung dari metadata file yang tercatat di ruang ini.</p>';
  bound=true;
  $('adminStorageForm').addEventListener('submit',e=>{e.preventDefault();void upload();});
  $('adminStorageRefresh').addEventListener('click',()=>void refresh());
  $('adminStorageSearch').addEventListener('input',render);
  $('adminStorageFilter').addEventListener('change',render);
  $('adminStorageRows').addEventListener('click',e=>{
   const d=e.target.closest('[data-vault-download]'),x=e.target.closest('[data-vault-delete]');
   if(d)void download(d.dataset.vaultDownload);if(x)void removeFile(x.dataset.vaultDelete);
  });
  await refresh();
 }catch(e){root.innerHTML='<p class="msg error">'+esc(e.message)+'</p>';}
};
})();