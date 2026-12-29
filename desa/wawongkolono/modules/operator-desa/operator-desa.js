/* Modul Operator Desa Wawongkolono. Akses data menggunakan client dan sesi portal pusat. */
(function (window) {
  "use strict";
  const MODULE = Object.freeze({
    id: "operator-desa", village: "wawongkolono", role: "operator_desa",
    title: "Operator Desa",
    description: "Ruang kerja administrasi desa dan pelaksanaan tindak lanjut pembangunan yang ditugaskan Kepala Desa.",
    menu: [
      {label:"Data Penduduk",route:"residents"},{label:"Data Keluarga",route:"households"},
      {label:"Input Pengajuan Surat",route:"letters"},{label:"Arsip Dokumen",route:"archive"},
      {label:"Laporan Dusun & Wilayah",route:"fieldReports"},{label:"Layanan Administrasi",route:"serviceMonitor"},
      {label:"Rekap dan Laporan",route:"reports"}
    ]
  });
  const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  function mount(options) {
    const opts=options||{},root=opts.root,profile=opts.profile||{},db=opts.db,user=opts.user;
    if(!root||!root.replaceChildren)throw new Error("Root modul operator-desa tidak tersedia.");
    if(opts.villageSlug!==MODULE.village||profile.scope_type!=="desa"||profile.role!==MODULE.role||String(profile.village_id)!==String(opts.villageId)){
      root.textContent="Akses ruang Operator Desa tidak sesuai dengan profil desa yang terverifikasi.";
      return {destroy(){root.replaceChildren();}};
    }
    const shell=document.createElement("section");shell.className="md-operator-desa__shell";
    const heading=document.createElement("header");heading.className="md-operator-desa__header";
    const title=document.createElement("h2");title.textContent=MODULE.title;
    const description=document.createElement("p");description.textContent=MODULE.description;
    heading.append(title,description);
    const grid=document.createElement("div");grid.className="md-operator-desa__grid";
    MODULE.menu.forEach(item=>{
      const button=document.createElement("button");button.type="button";button.className="md-operator-desa__item";
      button.textContent=item.label;button.addEventListener("click",()=>{if(typeof opts.onNavigate==="function")opts.onNavigate(item.route);});
      grid.append(button);
    });
    const taskPanel=document.createElement("section");taskPanel.className="md-operator-desa__tasks";
    taskPanel.innerHTML='<div class="md-operator-desa__tasks-head"><div><span class="md-operator-desa__eyebrow">PENUGASAN KEPALA DESA</span><h3>Tindak Lanjut Pembangunan</h3><p>Laporkan pekerjaan, progres, hasil, atau kendala untuk setiap arahan yang ditugaskan kepada akun ini.</p></div><button type="button" class="md-operator-desa__refresh">Muat ulang</button></div><div class="md-operator-desa__task-list" aria-live="polite">Memuat penugasan...</div><p class="md-operator-desa__message" role="status"></p>';
    shell.append(heading,grid,taskPanel);
    root.replaceChildren(shell);
    const list=taskPanel.querySelector(".md-operator-desa__task-list"),message=taskPanel.querySelector(".md-operator-desa__message");
    let destroyed=false;
    async function loadTasks(){
      if(!db||!user?.id){list.textContent="Sesi atau koneksi database portal belum tersedia.";return;}
      list.textContent="Memuat penugasan...";
      const {data:tasks,error}=await db.from("office_village_program_followups")
        .select("id,program_id,village_id,title,instruction,due_date,priority,created_at")
        .eq("village_id",opts.villageId).eq("assigned_to",user.id).order("created_at",{ascending:false}).limit(100);
      if(error){list.textContent="Penugasan tidak dapat dimuat: "+error.message;return;}
      if(!tasks?.length){list.textContent="Belum ada penugasan pembangunan untuk akun ini.";return;}
      const ids=tasks.map(x=>x.id);
      const {data:updates,error:updateError}=await db.from("office_village_program_followup_updates")
        .select("followup_id,status,note,created_at").eq("village_id",opts.villageId).in("followup_id",ids).order("created_at",{ascending:false}).limit(500);
      if(updateError){list.textContent="Riwayat pembaruan tidak dapat dimuat: "+updateError.message;return;}
      const latest=new Map();(updates||[]).forEach(row=>{if(!latest.has(row.followup_id))latest.set(row.followup_id,row);});
      list.replaceChildren();
      tasks.forEach(task=>{
        const last=latest.get(task.id),card=document.createElement("article");card.className="md-operator-desa__task";
        const heading=document.createElement("div");heading.className="md-operator-desa__task-title";
        const strong=document.createElement("strong");strong.textContent=task.title;
        const status=document.createElement("span");status.className="md-operator-desa__status";status.textContent=last?.status||"Belum dilaporkan";
        heading.append(strong,status);
        const instruction=document.createElement("p");instruction.textContent=task.instruction;
        const meta=document.createElement("small");meta.textContent="Prioritas: "+task.priority+" · Tenggat: "+(task.due_date||"Tidak ditentukan");
        card.append(heading,instruction,meta);
        if(last){const lastNote=document.createElement("p");lastNote.className="md-operator-desa__last-update";lastNote.textContent="Pembaruan terakhir ("+last.status+"): "+last.note;card.append(lastNote);}
        if(last?.status!=="Selesai"){
          const form=document.createElement("form");form.className="md-operator-desa__update-form";
          form.innerHTML='<label>Status pekerjaan</label><select name="status" required><option value="Mulai">Mulai</option><option value="Progres">Progres</option><option value="Menunggu Pemeriksaan">Menunggu Pemeriksaan</option><option value="Kendala">Kendala</option><option value="Selesai">Selesai</option></select><label>Catatan hasil / kendala</label><textarea name="note" minlength="3" maxlength="3000" required placeholder="Jelaskan pekerjaan yang dilakukan, hasil yang dicapai, atau kendala yang ditemui."></textarea><button type="submit">Kirim pembaruan</button>';
          form.addEventListener("submit",async event=>{
            event.preventDefault();const button=form.querySelector("button"),statusValue=form.elements.status.value,note=form.elements.note.value.trim();
            if(note.length<3){message.textContent="Catatan minimal 3 karakter.";return;}
            button.disabled=true;
            const {error:saveError}=await db.from("office_village_program_followup_updates").insert({
              followup_id:task.id,program_id:task.program_id,village_id:opts.villageId,status:statusValue,note,created_by:user.id
            });
            if(saveError){message.textContent="Pembaruan gagal disimpan: "+saveError.message;button.disabled=false;return;}
            message.textContent="Pembaruan pekerjaan berhasil dikirim.";await loadTasks();
          });
          card.append(form);
        }else{const done=document.createElement("p");done.className="md-operator-desa__completed";done.textContent="Penugasan sudah dilaporkan selesai. Menunggu pemeriksaan Kepala Desa.";card.append(done);}
        list.append(card);
      });
    }
    taskPanel.querySelector(".md-operator-desa__refresh").addEventListener("click",loadTasks);
    loadTasks().catch(error=>{list.textContent="Terjadi kesalahan saat memuat penugasan: "+error.message;});
    return {destroy(){destroyed=true;root.replaceChildren();}};
  }
  window.MenuiWawongkolonooperatorDesa=Object.freeze({mount,metadata:MODULE});
})(window);
