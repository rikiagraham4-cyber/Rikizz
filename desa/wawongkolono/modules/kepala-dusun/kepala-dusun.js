/* Modul ruang kerja Kepala Dusun — Desa Wawongkolono.
   Tidak mengakses Supabase langsung; navigasi diserahkan ke portal pusat. */
(function (window) {
  "use strict";
  const MODULE = Object.freeze({
    id: "kepala-dusun",
    village: "wawongkolono",
    role: "kepala_dusun",
    scopeType: "dusun",
    title: "Ruang Kerja Kepala Dusun",
    description: "Pelayanan wilayah, laporan lingkungan, kegiatan, agenda, dan kehadiran pribadi.",
    groups: [
      { title: "Pelayanan dan Kondisi Wilayah", items: [
        { label: "Data Warga Dusun", route: "residents", status: "Panel tersedia", description: "Lihat data warga pada dusun penugasan. NIK dan nomor KK lengkap tidak ditampilkan." },
        { label: "Laporan Kondisi Wilayah", route: "fieldReports", status: "Panel tersedia", description: "Kirim laporan kondisi, kebutuhan, dan persoalan lingkungan; pantau tindak lanjut dusun sendiri." }
      ]},
      { title: "Kegiatan dan Koordinasi Desa", items: [
        { label: "Kegiatan Desa", route: "activities", status: "Panel tersedia", description: "Lihat informasi kegiatan desa sesuai hak baca akun." },
        { label: "Agenda dan Rapat", route: "agendas", status: "Panel tersedia", description: "Pantau jadwal rapat dan agenda koordinasi desa." },
        { label: "Surat Edaran dan Instruksi", route: "circulars", status: "Panel tersedia", description: "Baca edaran dan instruksi yang ditujukan kepada perangkat desa." }
      ]},
      { title: "Administrasi Pribadi", items: [
        { label: "Absensi Pribadi", route: "officeAttendance", status: "Panel tersedia", description: "Catat dan lihat riwayat kehadiran akun sendiri, bukan rekap pegawai lain." }
      ]},
      { title: "Pengembangan Berikutnya", items: [
        { label: "Pengantar Administrasi Warga", route: null, status: "Belum tersedia", description: "Menunggu alur pengajuan, pemeriksaan Sekretaris Desa, dan persetujuan pejabat berwenang." },
        { label: "Aspirasi dan Pengaduan Warga", route: null, status: "Belum tersedia", description: "Menunggu kontrak data, penugasan tindak lanjut, dan perlindungan identitas pelapor." }
      ]}
    ]
  });
  const ALLOWED_ROUTES = new Set(["residents","fieldReports","activities","agendas","circulars","officeAttendance"]);
  function addText(parent, tag, className, value) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    element.textContent = String(value || "");
    parent.appendChild(element);
    return element;
  }
  function renderItem(item) {
    const card = document.createElement("article");
    card.className = "md-kepala-dusun__item-card";
    const heading = addText(card, "h4", "md-kepala-dusun__item-title", item.label);
    heading.id = "md-kepala-dusun-item-" + item.label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    addText(card, "p", "md-kepala-dusun__item-description", item.description);
    const status = addText(card, "span", "md-kepala-dusun__status", item.status);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "md-kepala-dusun__button";
    button.textContent = item.route ? "Buka ruang kerja" : "Dalam pengembangan";
    if (item.route && ALLOWED_ROUTES.has(item.route)) {
      button.dataset.villageTab = item.route;
      button.setAttribute("aria-labelledby", heading.id);
    } else {
      button.disabled = true;
      button.setAttribute("aria-disabled", "true");
      button.title = "Menu belum memiliki panel dan alur data yang disetujui.";
      status.classList.add("md-kepala-dusun__status--pending");
    }
    card.appendChild(button);
    return card;
  }
  function mount(options) {
    const opts = options || {};
    const root = opts.root;
    const profile = opts.profile || {};
    if (!root || typeof root.replaceChildren !== "function") throw new Error("Root modul Kepala Dusun tidak tersedia.");
    const assignedDusun = String(profile.dusun || "").trim();
    const valid = opts.sessionValidated === true &&
      String(opts.userId || "") === String(profile.user_id || "") &&
      profile.is_active === true &&
      opts.villageSlug === MODULE.village &&
      profile.scope_type === MODULE.scopeType &&
      profile.role === MODULE.role &&
      Boolean(profile.village_id) &&
      String(profile.village_id) === String(opts.villageId || "") &&
      Boolean(assignedDusun);
    if (!valid) {
      root.replaceChildren();
      addText(root, "p", "md-kepala-dusun__access-error", "Akses ruang Kepala Dusun ditolak. Periksa status akun, jabatan, desa, dan penugasan dusun melalui administrator.");
      return { ok: false, destroy() { root.replaceChildren(); } };
    }
    const shell = document.createElement("section");
    shell.className = "md-kepala-dusun__shell";
    const header = document.createElement("header");
    header.className = "md-kepala-dusun__header";
    addText(header, "span", "md-kepala-dusun__eyebrow", "PEMERINTAH DESA WAWONGKOLONO");
    addText(header, "h2", "md-kepala-dusun__title", MODULE.title);
    addText(header, "p", "md-kepala-dusun__description", MODULE.description);
    addText(header, "p", "md-kepala-dusun__assignment", "Dusun penugasan: " + assignedDusun);
    shell.appendChild(header);
    MODULE.groups.forEach((group) => {
      const section = document.createElement("section");
      section.className = "md-kepala-dusun__group";
      addText(section, "h3", "md-kepala-dusun__group-title", group.title);
      const grid = document.createElement("div");
      grid.className = "md-kepala-dusun__grid";
      group.items.forEach((item) => grid.appendChild(renderItem(item)));
      section.appendChild(grid);
      shell.appendChild(section);
    });
    addText(shell, "p", "md-kepala-dusun__notice", "Data warga dan laporan lingkungan mengikuti village_id serta dusun dari profil akun. Akses NIK/KK dan perubahan data induk tidak diberikan kepada Kepala Dusun. Tombol yang belum tersedia tetap nonaktif.");
    root.replaceChildren(shell);
    return { ok: true, destroy() { root.replaceChildren(); } };
  }
  window.MenuiWawongkolonoKepalaDusun = Object.freeze({ mount, metadata: MODULE });
})(window);
