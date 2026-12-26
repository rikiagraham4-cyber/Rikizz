/* Modul terisolasi Mutasi Penduduk — Wawongkolono. Tidak mengakses Supabase secara langsung. */
(function (window) {
  "use strict";
  const MODULE = Object.freeze({
    id: "mutasi-penduduk",
    village: "wawongkolono",
    role: "operator_desa",
    title: "Mutasi Penduduk",
    description: "Pencatatan peristiwa penduduk masuk, keluar, pindah antarwilayah, kedatangan sementara, dan kematian. Data tidak dihapus permanen; perubahan diarsipkan dengan riwayat.",
    menu: [{"label":"Penduduk Masuk","route":"resident_in"},{"label":"Penduduk Keluar","route":"resident_out"},{"label":"Pindah Antar-Dusun","route":"internal_transfer"},{"label":"Pendatang Sementara","route":"temporary_arrivals"},{"label":"Pencatatan Kematian","route":"deceased"},{"label":"Verifikasi Dokumen","route":"document_verification"},{"label":"Riwayat dan Arsip Mutasi","route":"mutation_history"}]
  });
  function mount(options) {
    const opts = options || {};
    const root = opts.root;
    const profile = opts.profile || {};
    if (!root || !root.replaceChildren) throw new Error("Root modul mutasi-penduduk tidak tersedia.");
    if (opts.villageSlug !== MODULE.village || profile.scope_type !== "desa" ||
        profile.role !== MODULE.role || profile.village_id !== opts.villageId) {
      root.textContent = "Akses ruang Mutasi Penduduk tidak sesuai dengan profil desa yang terverifikasi.";
      return { destroy() { root.replaceChildren(); } };
    }
    const shell = document.createElement("section");
    shell.className = "md-mutasi-penduduk__shell";
    const heading = document.createElement("header");
    heading.className = "md-mutasi-penduduk__header";
    const title = document.createElement("h2");
    title.textContent = MODULE.title;
    const description = document.createElement("p");
    description.textContent = MODULE.description;
    heading.append(title, description);
    const grid = document.createElement("div");
    grid.className = "md-mutasi-penduduk__grid";
    MODULE.menu.forEach((item) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "md-mutasi-penduduk__item";
      button.textContent = item.label;
      button.addEventListener("click", () => {
        if (typeof opts.onNavigate === "function") opts.onNavigate(item.route);
      });
      grid.append(button);
    });
    const note = document.createElement("p");
    note.className = "md-mutasi-penduduk__notice";
    note.textContent = "Kerangka menu terisolasi. Setiap menu harus dihubungkan ke alur kerja dan kebijakan RLS sebelum dinyatakan aktif.";
    shell.append(heading, grid, note);
    root.replaceChildren(shell);
    return { destroy() { root.replaceChildren(); } };
  }
  window.MenuiWawongkolonomutasiPenduduk = Object.freeze({ mount, metadata: MODULE });
})(window);
