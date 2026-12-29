/* Ruang kerja Kepala Dusun Wawongkolono — data dibatasi oleh penugasan dusun/RLS. */
(function(window){
 "use strict";
 const MODULE=Object.freeze({
  id:"kepala-dusun",village:"wawongkolono",role:"kepala_dusun",title:"Ruang Kerja Kepala Dusun",
  description:"Melayani warga pada dusun penugasan, memantau kondisi lingkungan, menyampaikan laporan faktual kepada Sekretaris Desa, dan menindaklanjuti arahan pemerintah desa.",
  groups:[
   {title:"1. Pelayanan dan Data Wilayah",items:[
    ["Data Warga Dusun","Lihat data warga sesuai dusun penugasan. Data identitas sensitif tetap dibatasi oleh hak akses database.","residents"],
    ["Laporan Kondisi Wilayah","Sampaikan laporan kependudukan, infrastruktur, lingkungan, kesehatan, pendidikan, keamanan, atau aspirasi warga.","fieldReports"]
   ]},
   {title:"2. Kegiatan dan Koordinasi",items:[
    ["Kegiatan dan Gotong Royong","Lihat kegiatan desa dan informasi pelaksanaan pada wilayah dusun.","activities"],
    ["Tugas dan Arahan","Buka panel tugas yang diberikan Sekretaris Desa/Kepala Desa jika tersedia untuk akun ini.","tasks"]
   ]}
  ]
 });
 function mount(options){
  const o=options||{},root=o.root,p=o.profile||{};
  if(!root||!root.replaceChildren)throw new Error("Root Kepala Dusun tidak tersedia.");
  if(o.villageSlug!==MODULE.village||p.scope_type!=="desa"||p.role!==MODULE.role||p.village_id!==o.villageId){
   root.textContent="Akses ruang Kepala Dusun tidak sesuai dengan profil desa yang terverifikasi.";
   return{destroy(){root.replaceChildren();}};
  }
  const shell=document.createElement("section");shell.className="md-kepala-dusun__shell";
  const header=document.createElement("header");header.className="md-kepala-dusun__header";
  const h=document.createElement("h2");h.textContent=MODULE.title;
  const desc=document.createElement("p");desc.textContent=MODULE.description;
  const scope=document.createElement("span");scope.className="md-kepala-dusun__scope";
  scope.textContent="Wilayah penugasan: "+(p.dusun||"Belum ditetapkan — data warga tidak dibuka sampai penugasan dusun diverifikasi");
  header.append(h,desc,scope);shell.append(header);
  MODULE.groups.forEach(group=>{
   const section=document.createElement("section");section.className="md-kepala-dusun__group";
   const title=document.createElement("h3");title.textContent=group.title;
   const grid=document.createElement("div");grid.className="md-kepala-dusun__grid";
   group.items.forEach(([name,detail,route])=>{
    const button=document.createElement("button");button.type="button";button.className="md-kepala-dusun__item";
    const strong=document.createElement("strong");strong.textContent=name;
    const text=document.createElement("span");text.textContent=detail;
    const action=document.createElement("small");action.textContent="Buka ruang kerja →";
    button.append(strong,text,action);
    button.addEventListener("click",()=>{if(typeof o.onNavigate==="function")o.onNavigate(route);});
    grid.append(button);
   });
   section.append(title,grid);shell.append(section);
  });
  const note=document.createElement("p");note.className="md-kepala-dusun__notice";
  note.textContent="Kepala Dusun menyampaikan laporan dan pelayanan wilayah. Perubahan data induk penduduk tetap dilakukan Operator/Sekdes; Kepala Dusun tidak menghapus atau mengubah data kependudukan.";
  shell.append(note);root.replaceChildren(shell);
  return{destroy(){root.replaceChildren();}};
 }
 window.MenuiWawongkolonokepalaDusun=Object.freeze({mount,metadata:MODULE});
})(window);
