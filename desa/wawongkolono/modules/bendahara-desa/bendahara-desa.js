/* Ruang kerja Bendahara Desa Wawongkolono — memakai panel bersama yang sudah ada. */
(function (window) {
  "use strict";
  const MODULE = Object.freeze({
    id: "bendahara-desa", village: "wawongkolono", role: "bendahara_desa",
    title: "Ruang Kerja Bendahara Desa",
    description: "Penatausahaan APBDes, pencatatan kas, bukti transaksi, pelaporan realisasi, dan pertanggungjawaban keuangan. Pencatatan teknis tetap berada pada Bendahara; persetujuan anggaran mengikuti kewenangan Kepala Desa.",
    groups: [
      { title: "1. Pembukuan dan Kas Desa", items: [
        ["Buku Kas Umum", "Catat dan periksa penerimaan serta pengeluaran yang sudah terjadi. Saldo dihitung dari transaksi yang tersedia.", "bukuKasUmum"],
        ["Buku Pembantu Bank", "Telusuri transaksi rekening, filter tanggal, dan cetak laporan untuk dicocokkan dengan rekening koran.", "bukuPembantuBank"],
        ["Keuangan Desa", "Kelola catatan transaksi sesuai hak akses dan bukti sumber.", "finance"]
      ]},
      { title: "2. Anggaran dan Realisasi APBDes", items: [
        ["Anggaran & Realisasi Program", "Tinjau pagu, sumber dana DD/ADD, catatan realisasi, dan bukti kegiatan. Jangan mencatat pengeluaran sebelum persetujuan dan pembayaran sesuai prosedur.", "programFinance"],
        ["Dokumentasi Pembangunan", "Periksa keterkaitan bukti pengeluaran dengan kegiatan dan dokumentasi program.", "programEvidence"]
      ]},
      { title: "3. Pertanggungjawaban dan Administrasi", items: [
        ["Laporan Keuangan", "Siapkan rekap periodik dari transaksi yang benar-benar tercatat; cocokkan dengan bukti fisik.", "reports"],
        ["Arsip Dokumen", "Telusuri dokumen keuangan dan bukti transaksi sesuai hak akses.", "archive"],
        ["Tugas dari Sekdes", "Baca penugasan administrasi dan kirim hasil pekerjaan melalui alur tugas bersama.", "tasks"],
        ["Absensi Bendahara", "Catat dan lihat kehadiran pribadi melalui fasilitas absensi yang tersedia.", "officeAttendance"]
      ]}
    ]
  });
  function mount(options) {
    const o=options||{}, root=o.root, p=o.profile||{};
    if(!root||!root.replaceChildren) throw new Error("Root Bendahara Desa tidak tersedia.");
    if(o.villageSlug!==MODULE.village||p.scope_type!=="desa"||p.role!==MODULE.role||p.village_id!==o.villageId){
      root.textContent="Akses ruang Bendahara Desa tidak sesuai dengan profil desa yang terverifikasi.";
      return {destroy(){root.replaceChildren();}};
    }
    const shell=document.createElement("section"); shell.className="md-bendahara-desa__shell";
    const header=document.createElement("header"); header.className="md-bendahara-desa__header";
    const title=document.createElement("h2"); title.textContent=MODULE.title;
    const desc=document.createElement("p"); desc.textContent=MODULE.description;
    header.append(title,desc); shell.append(header);
    MODULE.groups.forEach(group=>{
      const section=document.createElement("section"); section.className="md-bendahara-desa__group";
      const h=document.createElement("h3"); h.textContent=group.title;
      const grid=document.createElement("div"); grid.className="md-bendahara-desa__grid";
      group.items.forEach(([name,detail,route])=>{
        const button=document.createElement("button"); button.type="button"; button.className="md-bendahara-desa__item";
        const strong=document.createElement("strong"); strong.textContent=name;
        const small=document.createElement("span"); small.textContent=detail;
        const action=document.createElement("small"); action.className="md-bendahara-desa__action"; action.textContent="Buka ruang kerja →";
        button.append(strong,small,action);
        button.addEventListener("click",()=>{if(typeof o.onNavigate==="function")o.onNavigate(route);});
        grid.append(button);
      });
      section.append(h,grid); shell.append(section);
    });
    const note=document.createElement("p"); note.className="md-bendahara-desa__notice";
    note.textContent="Pemisahan tugas: Bendahara mencatat dan mempertanggungjawabkan transaksi; Kepala Desa memberi persetujuan sesuai alur; Operator tidak mengubah pembukuan. Data yang belum tercatat tidak akan dibuat-buat.";
    shell.append(note); root.replaceChildren(shell);
    return {destroy(){root.replaceChildren();}};
  }
  window.MenuiWawongkolonobendaharaDesa=Object.freeze({mount,metadata:MODULE});
})(window);
