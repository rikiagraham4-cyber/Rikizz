/* Ruang kerja BPD Wawongkolono — menu mengikuti fungsi BPD dan panel yang tersedia. */
(function (window) {
  "use strict";
  const MODULE = Object.freeze({
    id: "bpd", village: "wawongkolono", role: "bpd",
    title: "Ruang Kerja Badan Permusyawaratan Desa (BPD)",
    description: "Menampung dan menyalurkan aspirasi masyarakat, mengikuti perkembangan program desa, mengawasi pelaksanaan APBDes, serta menyusun dokumentasi dan laporan kelembagaan BPD.",
    groups: [
      { title: "1. Aspirasi dan Pengawasan Wilayah", items: [
        ["Laporan Dusun dan Aspirasi Masyarakat", "Tinjau laporan wilayah, aspirasi, masalah pelayanan, dan catatan tindak lanjut sebagai bahan pengawasan BPD.", "fieldReports"]
      ]},
      { title: "2. Pengawasan Program dan APBDes", items: [
        ["Pemantauan Program Desa Wawongkolono", "Tinjau rencana, progres, target, kendala, dan status kegiatan di Desa Wawongkolono saja.", "programMonitor"],
        ["Pengawasan Realisasi APBDes", "Tinjau ringkasan realisasi program dan catatan keuangan yang tersedia untuk pengawasan. BPD tidak mencatat transaksi atau mengelola kas.", "programFinance"],
        ["Dokumentasi dan Bukti Pembangunan", "Periksa dokumentasi kegiatan sebagai bahan pengawasan dan permintaan klarifikasi.", "programEvidence"]
      ]},
      { title: "3. Laporan dan Administrasi Kelembagaan BPD", items: [
        ["Laporan Kinerja dan Kegiatan BPD", "Himpun laporan kegiatan, hasil pemantauan, aspirasi yang disalurkan, dan tindak lanjut BPD.", "reports"],
        ["Arsip Digital BPD", "Telusuri dan simpan dokumen kelembagaan BPD sesuai hak akses, termasuk surat, notulen, dan hasil pengawasan.", "archive"]
      ]},
      { title: "4. Kehadiran Anggota BPD", items: [
        ["Absensi Anggota BPD", "Catat kehadiran anggota BPD dan lihat riwayat absensi sesuai akun serta hak akses.", "officeAttendance"]
      ]}
    ]
  });
  function mount(options) {
    const o = options || {}, root = o.root, profile = o.profile || {};
    if (!root || !root.replaceChildren) throw new Error("Root BPD tidak tersedia.");
    if (o.villageSlug !== MODULE.village || profile.scope_type !== "desa" ||
        profile.role !== MODULE.role || profile.village_id !== o.villageId) {
      root.textContent = "Akses ruang BPD tidak sesuai dengan profil desa yang terverifikasi.";
      return { destroy() { root.replaceChildren(); } };
    }
    const shell = document.createElement("section");
    shell.className = "md-bpd__shell";
    const header = document.createElement("header");
    header.className = "md-bpd__header";
    const title = document.createElement("h2");
    title.textContent = MODULE.title;
    const description = document.createElement("p");
    description.textContent = MODULE.description;
    header.append(title, description);
    shell.append(header);
    MODULE.groups.forEach(group => {
      const section = document.createElement("section");
      section.className = "md-bpd__group";
      const heading = document.createElement("h3");
      heading.textContent = group.title;
      const grid = document.createElement("div");
      grid.className = "md-bpd__grid";
      group.items.forEach(([name, detail, route]) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "md-bpd__item";
        const strong = document.createElement("strong");
        strong.textContent = name;
        const text = document.createElement("span");
        text.textContent = detail;
        const action = document.createElement("small");
        action.textContent = "Buka ruang kerja →";
        button.append(strong, text, action);
        button.addEventListener("click", () => {
          if (typeof o.onNavigate === "function") o.onNavigate(route);
        });
        grid.append(button);
      });
      section.append(heading, grid);
      shell.append(section);
    });
    const note = document.createElement("p");
    note.className = "md-bpd__notice";
    note.textContent = "Absensi anggota BPD tetap tersedia di ruang kerja ini. BPD hanya memantau dan mengawasi; pembukuan tetap tugas Bendahara, data induk penduduk dikelola Operator/Sekdes, dan pekerjaan teknis pembangunan dilaksanakan oleh pelaksana. Menu lintas 14 desa, slip gaji pribadi, serta pekerjaan administrasi Operator/Bendahara tidak termasuk ruang kerja BPD. Fitur musyawarah dan pembahasan Perdes khusus belum diaktifkan karena alur dan penyimpanan datanya belum tersedia.";
    shell.append(note);
    root.replaceChildren(shell);
    return { destroy() { root.replaceChildren(); } };
  }
  window.MenuiWawongkolonobpd = Object.freeze({ mount, metadata: MODULE });
})(window);
