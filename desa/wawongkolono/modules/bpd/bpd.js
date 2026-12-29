/* Ruang kerja BPD Wawongkolono — panel pengawasan yang sudah ada. */
(function (window) {
  "use strict";
  const MODULE=Object.freeze({
    id:"bpd",village:"wawongkolono",role:"bpd",title:"Ruang Kerja Badan Permusyawaratan Desa (BPD)",
    description:"Menyalurkan dan menindaklanjuti aspirasi masyarakat, membahas rancangan peraturan desa bersama pemerintah desa, menyelenggarakan musyawarah BPD/desa, serta mengawasi kinerja Kepala Desa dan pelaksanaan APBDes tanpa mengambil alih pekerjaan eksekutif.",
    groups:[
      {title:"1. Aspirasi dan Pengawasan Wilayah",items:[
        ["Laporan Dusun dan Aspirasi","Baca laporan wilayah, aspirasi, masalah pelayanan, dan catatan tindak lanjut. BPD dapat menyampaikan temuan pengawasan.", "fieldReports"],
        ["Pemantauan Program Desa","Tinjau rencana, progres, target, kendala, dan status kegiatan pembangunan.", "programMonitor"]
      ]},
      {title:"2. Pengawasan Anggaran dan Pembangunan",items:[
        ["Pengawasan Realisasi APBDes","Tinjau ringkasan realisasi program dan catatan keuangan yang dapat diakses sesuai kewenangan BPD.", "programFinance"],
        ["Bukti dan Dokumentasi Pembangunan","Periksa bukti dokumentasi kegiatan sebagai bahan pengawasan dan permintaan klarifikasi.", "programEvidence"]
      ]},
      {title:"3. Evaluasi dan Pelaporan",items:[
        ["Laporan Pengawasan","Buka rekap laporan dan siapkan bahan evaluasi untuk musyawarah.", "reports"]
      ]}
    ]
  });
  function mount(options){
    const o=options||{},root=o.root,p=o.profile||{};
    if(!root||!root.replaceChildren)throw new Error("Root BPD tidak tersedia.");
    if(o.villageSlug!==MODULE.village||p.scope_type!=="desa"||p.role!==MODULE.role||p.village_id!==o.villageId){
      root.textContent="Akses ruang BPD tidak sesuai dengan profil desa yang terverifikasi.";
      return{destroy(){root.replaceChildren();}};
    }
    const shell=document.createElement("section");shell.className="md-bpd__shell";
    const header=document.createElement("header");header.className="md-bpd__header";
    const h=document.createElement("h2");h.textContent=MODULE.title;
    const pdesc=document.createElement("p");pdesc.textContent=MODULE.description;
    header.append(h,pdesc);shell.append(header);
    MODULE.groups.forEach(group=>{
      const section=document.createElement("section");section.className="md-bpd__group";
      const heading=document.createElement("h3");heading.textContent=group.title;
      const grid=document.createElement("div");grid.className="md-bpd__grid";
      group.items.forEach(([name,detail,route])=>{
        const button=document.createElement("button");button.type="button";button.className="md-bpd__item";
        const strong=document.createElement("strong");strong.textContent=name;
        const text=document.createElement("span");text.textContent=detail;
        const action=document.createElement("small");action.textContent="Buka ruang kerja →";
        button.append(strong,text,action);
        button.addEventListener("click",()=>{if(typeof o.onNavigate==="function")o.onNavigate(route);});
        grid.append(button);
      });
      section.append(heading,grid);shell.append(section);
    });
    const note=document.createElement("p");note.className="md-bpd__notice";
    note.textContent="BPD menjalankan fungsi permusyawaratan dan pengawasan. BPD tidak mengubah pembukuan Bendahara, tidak menginput data induk penduduk, dan tidak mengambil alih pelaksanaan program. Menu yang memerlukan modul musyawarah/peraturan desa khusus akan diaktifkan setelah alur dan hak akses databasenya tersedia.";
    shell.append(note);root.replaceChildren(shell);
    return{destroy(){root.replaceChildren();}};
  }
  window.MenuiWawongkolonobpd=Object.freeze({mount,metadata:MODULE});
})(window);
