/* Modul terisolasi Badan Permusyawaratan Desa (BPD) — Wawongkolono. Tidak mengakses Supabase secara langsung. */
(function (window) {
  "use strict";
  const MODULE = Object.freeze({
    id: "bpd",
    village: "wawongkolono",
    role: "bpd",
    title: "Badan Permusyawaratan Desa (BPD)",
    description: "Penyaluran aspirasi masyarakat, musyawarah desa, pengawasan kinerja kepala desa, dan pembahasan peraturan serta APBDes sesuai kewenangan BPD.",
    menu: [{"label":"Aspirasi Masyarakat","route":"aspirations"},{"label":"Agenda Musyawarah","route":"deliberations"},{"label":"Pembahasan Peraturan Desa","route":"village_regulations"},{"label":"Pengawasan APBDes","route":"budget_oversight"},{"label":"Evaluasi Kinerja Pemerintah Desa","route":"government_evaluation"},{"label":"Dokumen dan Risalah","route":"meeting_minutes"},{"label":"Laporan Pengawasan","route":"oversight_reports"}]
  });
  function mount(options) {
    const opts = options || {};
    const root = opts.root;
    const profile = opts.profile || {};
    if (!root || !root.replaceChildren) throw new Error("Root modul bpd tidak tersedia.");
    if (opts.villageSlug !== MODULE.village || profile.scope_type !== "desa" ||
        profile.role !== MODULE.role || profile.village_id !== opts.villageId) {
      root.textContent = "Akses ruang Badan Permusyawaratan Desa (BPD) tidak sesuai dengan profil desa yang terverifikasi.";
      return { destroy() { root.replaceChildren(); } };
    }
    const shell = document.createElement("section");
    shell.className = "md-bpd__shell";
    const heading = document.createElement("header");
    heading.className = "md-bpd__header";
    const title = document.createElement("h2");
    title.textContent = MODULE.title;
    const description = document.createElement("p");
    description.textContent = MODULE.description;
    heading.append(title, description);
    const grid = document.createElement("div");
    grid.className = "md-bpd__grid";
    MODULE.menu.forEach((item) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "md-bpd__item";
      button.textContent = item.label;
      button.addEventListener("click", () => {
        if (typeof opts.onNavigate === "function") opts.onNavigate(item.route);
      });
      grid.append(button);
    });
    const note = document.createElement("p");
    note.className = "md-bpd__notice";
    note.textContent = "Kerangka menu terisolasi. Setiap menu harus dihubungkan ke alur kerja dan kebijakan RLS sebelum dinyatakan aktif.";
    shell.append(heading, grid, note);
    root.replaceChildren(shell);
    return { destroy() { root.replaceChildren(); } };
  }
  window.MenuiWawongkolonobpd = Object.freeze({ mount, metadata: MODULE });
})(window);
