/* Panel bersama untuk pelaksana penugasan pembangunan di ruang kerja Sekdes. */
(function(global){
 'use strict';
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function mount(options){
  const {root,db,user,villageId}=options||{};
  if(!root||!db||!user?.id||!villageId)return {destroy(){}};
  let panel=root.querySelector('#mdSekdesProgramFollowups');
  if(!panel){panel=document.createElement('section');panel.id='mdSekdesProgramFollowups';panel.className='md-operator-desa__tasks';panel.innerHTML='<div class="md-operator-desa__tasks-head"><div><span class="md-operator-desa__eyebrow">PENUGASAN KEPALA DESA</span><h3>Tindak Lanjut Pembangunan</h3><p>Laporkan progres dan hasil pekerjaan yang ditugaskan kepada akun Sekretaris Desa.</p></div><button type="button" class="md-operator-desa__refresh">Muat ulang</button></div><div class="md-operator-desa__task-list">Memuat penugasan...</div><p class="md-operator-desa__message" role="status"></p>';root.insertBefore(panel,root.querySelector('[data-back-to-sekdes-home]')?.nextSibling||root.firstChild);}
  const list=panel.querySelector('.md-operator-desa__task-list'),message=panel.querySelector('.md-operator-desa__message');
  async function load(){
   list.textContent='Memuat penugasan...';
   const {data:tasks,error}=await db.from('office_village_program_followups').select('id,program_id,title,instruction,due_date,priority,created_at').eq('village_id',villageId).eq('assigned_to',user.id).order('created_at',{ascending:false}).limit(100);
   if(error){list.textContent='Penugasan gagal dimuat: '+error.message;return;}
   if(!tasks?.length){list.textContent='Belum ada penugasan pembangunan untuk akun ini.';return;}
   const {data:updates,error:updateError}=await db.from('office_village_program_followup_updates').select('followup_id,status,note,created_at').eq('village_id',villageId).in('followup_id',tasks.map(t=>t.id)).order('created_at',{ascending:false}).limit(500);
   if(updateError){list.textContent='Riwayat pembaruan gagal dimuat: '+updateError.message;return;}
   const latest=new Map();(updates||[]).forEach(x=>{if(!latest.has(x.followup_id))latest.set(x.followup_id,x);});
   list.replaceChildren();
   tasks.forEach(task=>{
    const last=latest.get(task.id),card=document.createElement('article');card.className='md-operator-desa__task';
    card.innerHTML='<div class="md-operator-desa__task-title"><strong>'+esc(task.title)+'</strong><span class="md-operator-desa__status">'+esc(last?.status||'Belum dilaporkan')+'</span></div><p>'+esc(task.instruction)+'</p><small>Prioritas: '+esc(task.priority)+' · Tenggat: '+esc(task.due_date||'Tidak ditentukan')+'</small>'+(last?'<p class="md-operator-desa__last-update">Pembaruan terakhir: '+esc(last.status)+' — '+esc(last.note)+'</p>':'');
    if(last?.status!=='Selesai'){
     const form=document.createElement('form');form.className='md-operator-desa__update-form';form.innerHTML='<label>Status pekerjaan</label><select name="status"><option>Mulai</option><option>Progres</option><option>Menunggu Pemeriksaan</option><option>Kendala</option><option>Selesai</option></select><label>Catatan hasil / kendala</label><textarea name="note" minlength="3" maxlength="3000" required placeholder="Jelaskan hasil pekerjaan atau kendala."></textarea><button type="submit">Kirim pembaruan</button>';
     form.addEventListener('submit',async e=>{e.preventDefault();const btn=form.querySelector('button'),note=form.elements.note.value.trim();if(note.length<3){message.textContent='Catatan minimal 3 karakter.';return;}btn.disabled=true;const {error:saveError}=await db.from('office_village_program_followup_updates').insert({followup_id:task.id,program_id:task.program_id,village_id:villageId,status:form.elements.status.value,note,created_by:user.id});if(saveError)message.textContent='Pembaruan gagal: '+saveError.message;else{message.textContent='Pembaruan berhasil dikirim.';await load();}btn.disabled=false;});
     card.append(form);
    }else{const done=document.createElement('p');done.className='md-operator-desa__completed';done.textContent='Dilaporkan selesai dan menunggu pemeriksaan Kepala Desa.';card.append(done);}
    list.append(card);
   });
  }
  panel.querySelector('.md-operator-desa__refresh').onclick=load;
  load().catch(e=>{list.textContent='Kesalahan memuat tugas: '+e.message;});
  return {destroy(){}};
 }
 global.MenuiProgramFollowups=Object.freeze({mount});
})(window);
