/* Modul Operator Desa Wawongkolono. Penugasan memakai satu sumber data: office_tasks. */
(function (window) {
  "use strict";
  const MODULE = Object.freeze({
    id: "operator-desa", role: "operator_desa",
    title: "Operator Desa",
    description: "Ruang kerja administrasi desa dan pelaksanaan arahan Kepala Desa.",
    menu: [
      {label:"Data Penduduk",route:"residents",icon:"👥",description:"Tambah, cari, periksa, dan perbarui data warga sesuai kewenangan Operator."},
      {label:"Data Keluarga",route:"households",icon:"🏠",description:"Kelola data KK dan anggota keluarga, serta periksa kecocokan data warga."},
      {label:"Mutasi Penduduk",route:"mutations",icon:"↔️",description:"Catat dan telusuri penduduk masuk, pindah keluar, kelahiran, dan kematian."},
      {label:"Input Pengajuan Surat",route:"letters",icon:"✉️",description:"Catat permohonan surat warga dan siapkan berkas untuk pemeriksaan Sekdes."},
      {label:"Surat Masuk dan Keluar",route:"correspondence",icon:"📨",description:"Catat surat resmi yang diterima atau diterbitkan serta tindak lanjutnya."},
      {label:"Arsip Dokumen",route:"archive",icon:"🗂️",description:"Cari, unggah, dan unduh dokumen desa sesuai hak akses akun."},
      {label:"Laporan Dusun & Wilayah",route:"fieldReports",icon:"📍",description:"Catat kebutuhan, kondisi lingkungan, dan laporan dari wilayah desa."},
      {label:"Layanan Administrasi",route:"serviceMonitor",icon:"📋",description:"Perbarui rekap pelayanan bulanan dan pantau permohonan yang tertunda."},
      {label:"Kegiatan Desa",route:"activities",icon:"🗓️",description:"Catat kegiatan pemerintahan dan dokumentasikan pelaksanaannya."},
      {label:"Absensi Operator",route:"officeAttendance",icon:"🕘",description:"Catat kehadiran pribadi dan periksa riwayat absensi akun Operator."},
      {label:"Tugas dari Sekdes",route:"tasks",icon:"📝",description:"Baca arahan Sekdes, kirim perkembangan, dan ajukan hasil pekerjaan."},
      {label:"Rekap dan Laporan",route:"reports",icon:"📊",description:"Susun rekap administrasi desa untuk diperiksa Sekdes dan Kepala Desa."}
    ]
  });
  const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const date = value => value ? new Date(value + (String(value).length===10?"T00:00:00":"")).toLocaleDateString("id-ID") : "Tidak ditentukan";
  function mount(options) {
    const opts=options||{},root=opts.root,profile=opts.profile||{},db=opts.db,user=opts.user;
    if(!root||!root.replaceChildren)throw new Error("Root modul operator-desa tidak tersedia.");
    if(profile.scope_type!=="desa"||profile.role!==MODULE.role||String(profile.village_id)!==String(opts.villageId)){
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
      const icon=document.createElement("span");icon.className="md-operator-desa__icon";icon.setAttribute("aria-hidden","true");icon.textContent=item.icon;
      const title=document.createElement("strong");title.className="md-operator-desa__item-title";title.textContent=item.label;
      const detail=document.createElement("span");detail.className="md-operator-desa__item-description";detail.textContent=item.description;
      const action=document.createElement("span");action.className="md-operator-desa__item-action";action.textContent="Buka ruang kerja →";
      button.append(icon,title,detail,action);
      button.setAttribute("aria-label",item.label+". "+item.description);
      button.addEventListener("click",()=>{if(typeof opts.onNavigate==="function")opts.onNavigate(item.route);});
      grid.append(button);
    });
    const taskPanel=document.createElement("section");taskPanel.className="md-operator-desa__tasks";
    taskPanel.innerHTML='<div class="md-operator-desa__tasks-head"><div><span class="md-operator-desa__eyebrow">ARAHAN PENUGASAN</span><h3>Tugas dan Tindak Lanjut</h3><p>Semua tugas dari pejabat yang berwenang untuk akun ini tampil di sini. Operator melaporkan progres dan menyerahkan hasil untuk diperiksa oleh pemberi tugas.</p></div><button type="button" class="md-operator-desa__refresh">Muat ulang</button></div><div class="md-operator-desa__task-list" aria-live="polite">Memuat penugasan...</div><p class="md-operator-desa__message" role="status"></p>';
    shell.append(heading,grid,taskPanel);root.replaceChildren(shell);
    const list=taskPanel.querySelector(".md-operator-desa__task-list"),message=taskPanel.querySelector(".md-operator-desa__message");
    let destroyed=false,loading=false;
    async function loadTasks(){
      if(destroyed||loading)return;loading=true;
      if(!db||!user?.id){list.textContent="Sesi atau koneksi database portal belum tersedia.";loading=false;return;}
      list.textContent="Memuat penugasan...";
      try{
        const {data:tasks,error}=await db.from("office_tasks")
          .select("id,title,description,assigned_name,assigned_role,due_date,status,progress_note,review_note,created_at")
          .eq("assigned_to",user.id).order("created_at",{ascending:false}).limit(100);
        if(error)throw error;
        if(!tasks?.length){list.textContent="Belum ada arahan atau penugasan untuk akun ini.";return;}
        list.replaceChildren();
        tasks.forEach(task=>{
          const card=document.createElement("article");card.className="md-operator-desa__task";
          const head=document.createElement("div");head.className="md-operator-desa__task-title";
          const strong=document.createElement("strong");strong.textContent=task.title;
          const status=document.createElement("span");status.className="md-operator-desa__status";status.textContent=task.status;
          head.append(strong,status);
          const instruction=document.createElement("p");instruction.textContent=task.description||"";
          const meta=document.createElement("small");meta.textContent="Dari: "+(task.assigned_name||task.assigned_role||"Pejabat pemberi tugas")+" · Tenggat: "+date(task.due_date);
          card.append(head,instruction,meta);
          if(task.progress_note){const note=document.createElement("p");note.className="md-operator-desa__last-update";note.textContent="Laporan terakhir: "+task.progress_note;card.append(note);}
          if(task.review_note){const review=document.createElement("p");review.className="md-operator-desa__last-update";review.textContent="Catatan pemeriksaan: "+task.review_note;card.append(review);}
          if(["Belum Dikerjakan","Sedang Dikerjakan","Perlu Perbaikan"].includes(task.status)){
            const form=document.createElement("form");form.className="md-operator-desa__update-form";
            const options=task.status==="Belum Dikerjakan"?["Sedang Dikerjakan","Menunggu Pemeriksaan"]:["Sedang Dikerjakan","Menunggu Pemeriksaan"];
            form.innerHTML='<label>Status pekerjaan</label><select name="status" required>'+options.map(v=>'<option value="'+esc(v)+'">'+esc(v)+'</option>').join("")+'</select><label>Laporan perkembangan / hasil pekerjaan</label><textarea name="note" minlength="3" maxlength="3000" required placeholder="Jelaskan pekerjaan, hasil, atau kendala yang ditemukan."></textarea><button type="submit">Kirim pembaruan</button>';
            form.addEventListener("submit",async event=>{
              event.preventDefault();const button=form.querySelector("button"),statusValue=form.elements.status.value,note=form.elements.note.value.trim();
              if(note.length<3){message.textContent="Catatan minimal 3 karakter.";return;}
              button.disabled=true;message.textContent="Mengirim pembaruan...";
              const {error:saveError}=await db.rpc("office_update_task_progress",{p_id:task.id,p_status:statusValue,p_note:note});
              if(saveError){message.textContent="Pembaruan gagal disimpan: "+saveError.message;button.disabled=false;return;}
              message.textContent="Pembaruan berhasil dikirim ke pusat evaluasi Kepala Desa.";await loadTasks();
            });
            card.append(form);
          }else if(task.status==="Menunggu Pemeriksaan"){
            const wait=document.createElement("p");wait.className="md-operator-desa__completed";wait.textContent="Laporan sudah dikirim dan sedang menunggu pemeriksaan Kepala Desa.";card.append(wait);
          }else if(task.status==="Selesai"){
            const done=document.createElement("p");done.className="md-operator-desa__completed";done.textContent="Penugasan telah disetujui dan diselesaikan.";card.append(done);
          }
          list.append(card);
        });
      }catch(error){list.textContent="Penugasan tidak dapat dimuat: "+error.message;}
      finally{loading=false;}
    }
    taskPanel.querySelector(".md-operator-desa__refresh").addEventListener("click",loadTasks);
    loadTasks();
    return {destroy(){destroyed=true;root.replaceChildren();}};
  }
  window.MenuiWawongkolonooperatorDesa=Object.freeze({mount,metadata:MODULE});
})(window);
