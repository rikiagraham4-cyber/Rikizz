/* Modul terisolasi Bendahara Desa — Wawongkolono. Tidak mengakses Supabase secara langsung. */
(function (window) {
  "use strict";
  const MODULE = Object.freeze({
    id: "bendahara-desa",
    village: "wawongkolono",
    role: "bendahara_desa",
    title: "Bendahara Desa",
    description: "Pengelolaan APBDes, penatausahaan penerimaan/pengeluaran, bukti transaksi, pajak, laporan realisasi, serta absensi kamera khusus bendahara.",
    menu: [{"label":"Ringkasan Keuangan","route":"finance_summary"},{"label":"APBDes & Pagu Anggaran","route":"budget"},{"label":"Buku Kas Umum","route":"cash_book"},{"label":"Penerimaan dan Pengeluaran","route":"cash_transactions"},{"label":"Bukti Transaksi & Arsip","route":"receipts"},{"label":"Pajak dan Setoran","route":"tax_deposits"},{"label":"Laporan Realisasi","route":"realization_reports"},{"label":"Absensi Kamera Bendahara","route":"bendahara_attendance"}]
  });
  function mount(options) {
    const opts = options || {};
    const root = opts.root;
    const profile = opts.profile || {};
    if (!root || !root.replaceChildren) throw new Error("Root modul bendahara-desa tidak tersedia.");
    if (opts.villageSlug !== MODULE.village || profile.scope_type !== "desa" ||
        profile.role !== MODULE.role || profile.village_id !== opts.villageId) {
      root.textContent = "Akses ruang Bendahara Desa tidak sesuai dengan profil desa yang terverifikasi.";
      return { destroy() { root.replaceChildren(); } };
    }
    const shell = document.createElement("section");
    shell.className = "md-bendahara-desa__shell";
    const heading = document.createElement("header");
    heading.className = "md-bendahara-desa__header";
    const title = document.createElement("h2");
    title.textContent = MODULE.title;
    const description = document.createElement("p");
    description.textContent = MODULE.description;
    heading.append(title, description);
    const grid = document.createElement("div");
    grid.className = "md-bendahara-desa__grid";
    MODULE.menu.forEach((item) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "md-bendahara-desa__item";
      button.textContent = item.label;
      button.addEventListener("click", () => {
        if (typeof opts.onNavigate === "function") opts.onNavigate(item.route);
      });
      grid.append(button);
    });
    const note = document.createElement("p");
    note.className = "md-bendahara-desa__notice";
    note.textContent = "Kerangka menu terisolasi. Setiap menu harus dihubungkan ke alur kerja dan kebijakan RLS sebelum dinyatakan aktif.";
    shell.append(heading, grid, note);
    root.replaceChildren(shell);
    return { destroy() { root.replaceChildren(); } };
  }
  window.MenuiWawongkolonobendaharaDesa = Object.freeze({ mount, metadata: MODULE });
})(window);
