/* Modul terisolasi Operator Desa — Wawongkolono. Tidak mengakses Supabase secara langsung. */
(function (window) {
  "use strict";
  const MODULE = Object.freeze({
    id: "operator-desa",
    village: "wawongkolono",
    role: "operator_desa",
    title: "Operator Desa",
    description: "Pendataan dan pembaruan administrasi desa, input permohonan surat, pengelolaan arsip, dan dukungan pelaporan tanpa mengambil kewenangan persetujuan pimpinan.",
    menu: [{"label":"Data Penduduk","route":"residents"},{"label":"Data Keluarga","route":"households"},{"label":"Input Pengajuan Surat","route":"letter_intake"},{"label":"Arsip Dokumen","route":"document_archive"},{"label":"Data Wilayah & Dusun","route":"territory"},{"label":"Layanan Administrasi","route":"service_requests"},{"label":"Rekap dan Laporan","route":"operator_reports"}]
  });
  function mount(options) {
    const opts = options || {};
    const root = opts.root;
    const profile = opts.profile || {};
    if (!root || !root.replaceChildren) throw new Error("Root modul operator-desa tidak tersedia.");
    if (opts.villageSlug !== MODULE.village || profile.scope_type !== "desa" ||
        profile.role !== MODULE.role || profile.village_id !== opts.villageId) {
      root.textContent = "Akses ruang Operator Desa tidak sesuai dengan profil desa yang terverifikasi.";
      return { destroy() { root.replaceChildren(); } };
    }
    const shell = document.createElement("section");
    shell.className = "md-operator-desa__shell";
    const heading = document.createElement("header");
    heading.className = "md-operator-desa__header";
    const title = document.createElement("h2");
    title.textContent = MODULE.title;
    const description = document.createElement("p");
    description.textContent = MODULE.description;
    heading.append(title, description);
    const grid = document.createElement("div");
    grid.className = "md-operator-desa__grid";
    MODULE.menu.forEach((item) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "md-operator-desa__item";
      button.textContent = item.label;
      button.addEventListener("click", () => {
        if (typeof opts.onNavigate === "function") opts.onNavigate(item.route);
      });
      grid.append(button);
    });
    const note = document.createElement("p");
    note.className = "md-operator-desa__notice";
    note.textContent = "Kerangka menu terisolasi. Setiap menu harus dihubungkan ke alur kerja dan kebijakan RLS sebelum dinyatakan aktif.";
    shell.append(heading, grid, note);
    root.replaceChildren(shell);
    return { destroy() { root.replaceChildren(); } };
  }
  window.MenuiWawongkolonooperatorDesa = Object.freeze({ mount, metadata: MODULE });
})(window);
