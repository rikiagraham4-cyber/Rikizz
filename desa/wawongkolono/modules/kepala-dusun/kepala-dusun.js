/* Modul terisolasi Kepala Dusun — Wawongkolono. Tidak mengakses Supabase secara langsung. */
(function (window) {
  "use strict";
  const MODULE = Object.freeze({
    id: "kepala-dusun",
    village: "wawongkolono",
    role: "kepala_dusun",
    title: "Kepala Dusun",
    description: "Pelayanan dan pendataan wilayah dusun, penyampaian laporan kondisi warga/lingkungan, pengantar administrasi, serta tindak lanjut aspirasi warga.",
    menu: [{"label":"Data Warga Dusun","route":"dusun_residents"},{"label":"Laporan Kondisi Wilayah","route":"area_reports"},{"label":"Pengantar Administrasi","route":"administrative_referrals"},{"label":"Kegiatan dan Gotong Royong","route":"community_activities"},{"label":"Aspirasi dan Pengaduan","route":"dusun_complaints"},{"label":"Laporan kepada Sekretaris Desa","route":"reports_to_secretary"},{"label":"Absensi Petugas Dusun","route":"dusun_attendance"}]
  });
  function mount(options) {
    const opts = options || {};
    const root = opts.root;
    const profile = opts.profile || {};
    if (!root || !root.replaceChildren) throw new Error("Root modul kepala-dusun tidak tersedia.");
    if (opts.villageSlug !== MODULE.village || profile.scope_type !== "desa" ||
        profile.role !== MODULE.role || profile.village_id !== opts.villageId) {
      root.textContent = "Akses ruang Kepala Dusun tidak sesuai dengan profil desa yang terverifikasi.";
      return { destroy() { root.replaceChildren(); } };
    }
    const shell = document.createElement("section");
    shell.className = "md-kepala-dusun__shell";
    const heading = document.createElement("header");
    heading.className = "md-kepala-dusun__header";
    const title = document.createElement("h2");
    title.textContent = MODULE.title;
    const description = document.createElement("p");
    description.textContent = MODULE.description;
    heading.append(title, description);
    const grid = document.createElement("div");
    grid.className = "md-kepala-dusun__grid";
    MODULE.menu.forEach((item) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "md-kepala-dusun__item";
      button.textContent = item.label;
      button.addEventListener("click", () => {
        if (typeof opts.onNavigate === "function") opts.onNavigate(item.route);
      });
      grid.append(button);
    });
    const note = document.createElement("p");
    note.className = "md-kepala-dusun__notice";
    note.textContent = "Kerangka menu terisolasi. Setiap menu harus dihubungkan ke alur kerja dan kebijakan RLS sebelum dinyatakan aktif.";
    shell.append(heading, grid, note);
    root.replaceChildren(shell);
    return { destroy() { root.replaceChildren(); } };
  }
  window.MenuiWawongkolonokepalaDusun = Object.freeze({ mount, metadata: MODULE });
})(window);
