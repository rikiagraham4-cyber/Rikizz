/* Panel tindak lanjut Sekdes memakai sumber penugasan yang sama dengan Kepala Desa: office_tasks. */
(function(global){
 'use strict';
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const date=v=>v?new Date(v+"T00:00:00").toLocaleDateString("id-ID"):"Tidak ditentukan";
 function mount(options){
  const {root,db,user,villageId,profile}=options||{};
  if(!root||!db||!user?.id||!villageId||profile?.scope_type!=="desa"||profile?.role!=="sekretaris_desa"||String(profile.village_id)!==String(villageId))return {destroy(){}};
  let panel=root.querySelector('#mdSekdesProgramFollowups');
  if(!panel){
   panel=document.createElement('section');panel.id='mdSekdesProgramFollowups';panel.className='md-operator-desa__tasks';
   panel.innerHTML='<div class="md-operator-desa__tasks-head"><div><span class="md-operator-desa__eyebrow">ARAHAN KEPALA DESA</span><h3>Tugas dan Tindak Lanjut</h3><p>Semua arahan Kepala Desa yang ditujukan kepada akun Sekretaris Desa tampil di sini.</p></div><button type="button" class="md-operator-desa__refresh">Muat ulang</button></div><div class="md-operator-desa__task-list" aria-live="polite">Memuat penugasan...</div><p class="md-operator-desa__message" role="status"></p>';
   root.insertBefore(panel,root.querySelector('[data-back-to-sekdes-home]')?.nextSibling||root.firstChild);
  }
  const list=panel.querySelector('.md-operator-desa__task-list'),message=panel.querySelector('.md-operator-desa__message');
  let destroyed=false,loading=false;
  async function load(){
   if(destroyed||loading)return;loading=true;list.textContent='Memuat penugasan...';
   try{
    const {data:tasks,error}=await db.from('office_tasks').select('id,title,description,due_date,status,progress_note,review_note,created_at').eq('assigned_to',user.id).order('created_at',{ascending:false}).limit(100);
    if(error)throw error;
    if(!tasks?.length){list.textContent='Belum ada arahan atau penugasan untuk akun ini.';return;}
    list.replaceChildren();
    tasks.forEach(task=>{
     const card=document.createElement('article');card.className='md-operator-desa__task';
     const head=document.createElement('div');head.className='md-operator-desa__task-title';
     const title=document.createElement('strong');title.textContent=task.title;
     const status=document.createElement('span');status.className='md-operator-desa__status';status.textContent=task.status;head.append(title,status);
     const description=document.createElement('p');description.textContent=task.description||'';
     const meta=document.createElement('small');meta.textContent='Tenggat: '+date(task.due_date);
     card.append(head,description,meta);
     if(task.progress_note){const p=document.createElement('p');p.className='md-operator-desa__last-update';p.textContent='Laporan terakhir: '+task.progress_note;card.append(p);}
     if(task.review_note){const p=document.createElement('p');p.className='md-operator-desa__last-update';p.textContent='Catatan pemeriksaan: '+task.review_note;card.append(p);}
     if(['Belum Dikerjakan','Sedang Dikerjakan','Perlu Perbaikan'].includes(task.status)){
      const form=document.createElement('form');form.className='md-operator-desa__update-form';
      form.innerHTML='<label>Status pekerjaan</label><select name="status"><option value="Sedang Dikerjakan">Sedang Dikerjakan</option><option value="Menunggu Pemeriksaan">Menunggu Pemeriksaan</option></select><label>Laporan perkembangan / hasil pekerjaan</label><textarea name="note" minlength="3" maxlength="3000" required placeholder="Jelaskan pekerjaan, hasil, atau kendala yang ditemukan."></textarea><button type="submit">Kirim pembaruan</button>';
      form.addEventListener('submit',async e=>{
       e.preventDefault();const btn=form.querySelector('button'),note=form.elements.note.value.trim(),nextStatus=form.elements.status.value;
       if(note.length<3){message.textContent='Catatan minimal 3 karakter.';return;}
       btn.disabled=true;message.textContent='Mengirim pembaruan...';
       const {error:saveError}=await db.rpc('office_update_task_progress',{p_id:task.id,p_status:nextStatus,p_note:note});
       if(saveError){message.textContent='Pembaruan gagal disimpan: '+saveError.message;btn.disabled=false;return;}
       message.textContent='Pembaruan berhasil dikirim ke pusat evaluasi Kepala Desa.';await load();
      });
      card.append(form);
     }else if(task.status==='Menunggu Pemeriksaan'){
      const p=document.createElement('p');p.className='md-operator-desa__completed';p.textContent='Laporan sudah dikirim dan sedang menunggu pemeriksaan Kepala Desa.';card.append(p);
     }else if(task.status==='Selesai'){
      const p=document.createElement('p');p.className='md-operator-desa__completed';p.textContent='Penugasan telah disetujui dan diselesaikan.';card.append(p);
     }
     list.append(card);
    });
   }catch(e){list.textContent='Penugasan gagal dimuat: '+e.message;}
   finally{loading=false;}
  }
  panel.querySelector('.md-operator-desa__refresh').addEventListener('click',load);
  load();
  return {destroy(){destroyed=true;}};
 }
 global.MenuiProgramFollowups=Object.freeze({mount});
})(window);
