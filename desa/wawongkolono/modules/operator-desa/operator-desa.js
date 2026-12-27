/* Ruang Kerja Operator Desa Wawongkolono.
 * UI-only module: authentication, data access and authorization stay in the central portal.
 */
(function (window, document) {
  "use strict";

  const MODULE = Object.freeze({
    id: "operator-desa",
    village: "wawongkolono",
    role: "operator_desa",
    title: "Ruang Kerja Operator Desa",
    description: "Pusat administrasi harian untuk pendataan, persuratan, arsip, pelaporan, tugas, dan kehadiran Operator.",
    groups: [
      {
        title: "Pendataan Penduduk dan Keluarga",
        items: [
          { label: "Data Penduduk", tab: "residents", detail: "Input dan perbarui data berdasarkan dokumen sumber; koreksi harus memiliki jejak perubahan." },
          { label: "Data Kartu Keluarga", tab: "households", detail: "Kelola data keluarga sesuai kewenangan; lindungi nomor KK dan identitas pribadi." },
          { label: "Mutasi Penduduk", tab: "mutations", detail: "Catat usulan pindah, datang, kelahiran, dan kematian untuk pemeriksaan berjenjang." }
        ]
      },
      {
        title: "Pelayanan dan Persuratan",
        items: [
          { label: "Pengajuan Surat", tab: "letters", detail: "Terima permohonan, periksa kelengkapan awal, dan siapkan berkas untuk verifikasi Sekretaris Desa." },
          { label: "Surat Masuk dan Keluar", tab: "correspondence", detail: "Catat agenda surat dan tindak lanjuti disposisi sesuai penugasan." }
        ]
      },
      {
        title: "Kegiatan, Laporan, dan Tugas",
        items: [
          { label: "Kegiatan Desa", tab: "activities", detail: "Perbarui administrasi kegiatan dan lampiran sesuai tugas Operator." },
          { label: "Laporan Administrasi", tab: "reports", detail: "Siapkan rekap berkala untuk diperiksa Sekretaris Desa." },
          { label: "Tugas dari Sekretaris Desa", tab: "tasks", detail: "Baca penugasan, perhatikan tenggat, dan kirim hasil pekerjaan." }
        ]
      },
      {
        title: "Arsip dan Kehadiran",
        items: [
          { label: "Arsip Digital Desa", tab: "archive", detail: "Cari dan kelola dokumen resmi sesuai klasifikasi serta hak akses." },
          { label: "Absensi Operator", tab: "officeAttendance", detail: "Catat kehadiran pribadi melalui layanan pusat; lokasi hanya digunakan sesuai alur absensi." }
        ]
      }
    ]
  });

  const mountedRoots = new WeakMap();

  function mount(options) {
    const opts = options || {};
    const root = opts.root;
    const profile = opts.profile || {};

    if (!root || typeof root.replaceChildren !== "function") {
      throw new TypeError("Root Ruang Operator Desa tidak tersedia.");
    }

    const previousDestroy = mountedRoots.get(root);
    if (previousDestroy) previousDestroy();

    const validSession =
      opts.sessionValidated === true &&
      profile.is_active === true &&
      profile.scope_type === "desa" &&
      profile.role === MODULE.role &&
      typeof profile.village_id === "string" &&
      profile.village_id.trim() !== "" &&
      opts.villageId === profile.village_id &&
      opts.villageSlug === MODULE.village;

    if (!validSession) {
      root.replaceChildren();
      root.hidden = true;
      return false;
    }

    const availableTabs = new Set(
      Array.isArray(opts.availableTabs)
        ? opts.availableTabs.filter((tab) => typeof tab === "string")
        : []
    );

    const shell = document.createElement("section");
    shell.className = "md-operator-desa__shell";

    const header = document.createElement("header");
    header.className = "md-operator-desa__header";

    const eyebrow = document.createElement("span");
    eyebrow.className = "md-operator-desa__eyebrow";
    eyebrow.textContent = "DESA WAWONGKOLONO · ADMINISTRASI DESA";

    const title = document.createElement("h2");
    title.textContent = MODULE.title;

    const description = document.createElement("p");
    description.textContent = MODULE.description;

    const status = document.createElement("span");
    status.className = "md-operator-desa__session";
    status.textContent = "Sesi petugas aktif · panel mengikuti hak akses portal";

    header.append(eyebrow, title, description, status);
    shell.append(header);

    MODULE.groups.forEach((group) => {
      const section = document.createElement("section");
      section.className = "md-operator-desa__group";

      const heading = document.createElement("h3");
      heading.className = "md-operator-desa__group-title";
      heading.textContent = group.title;

      const grid = document.createElement("div");
      grid.className = "md-operator-desa__grid";

      group.items.forEach((item) => {
        const enabled = availableTabs.has(item.tab);
        const button = document.createElement("button");
        button.type = "button";
        button.className = enabled
          ? "md-operator-desa__item"
          : "md-operator-desa__item is-unavailable";
        button.disabled = !enabled;
        if (enabled) button.dataset.villageTab = item.tab;
        button.setAttribute(
          "aria-label",
          item.label + ". " + (enabled ? "Buka panel portal." : "Panel belum tersedia.")
        );

        const label = document.createElement("strong");
        label.textContent = item.label;

        const detail = document.createElement("span");
        detail.className = "md-operator-desa__detail";
        detail.textContent = item.detail;

        const action = document.createElement("span");
        action.className = "md-operator-desa__status";
        action.textContent = enabled ? "Buka ruang kerja →" : "Panel belum tersedia";

        button.append(label, detail, action);
        grid.append(button);
      });

      section.append(heading, grid);
      shell.append(section);
    });

    const note = document.createElement("p");
    note.className = "md-operator-desa__notice";
    note.textContent =
      "Operator menyiapkan dan memperbarui administrasi. Verifikasi serta persetujuan surat atau keputusan tetap berada pada Sekretaris Desa dan Kepala Desa sesuai kewenangannya. Menu yang terlihat hanya menunjukkan panel tersedia di portal, bukan bukti bahwa seluruh operasi database telah lulus uji.";
    shell.append(note);

    root.replaceChildren(shell);
    root.hidden = false;

    let destroyed = false;
    const destroy = () => {
      if (destroyed) return;
      destroyed = true;
      root.replaceChildren();
      root.hidden = true;
      if (mountedRoots.get(root) === destroy) mountedRoots.delete(root);
    };

    mountedRoots.set(root, destroy);
    return { destroy, availableCount: Array.from(availableTabs).length };
  }

  window.MenuiWawongkolonoOperatorDesa = Object.freeze({
    mount,
    metadata: MODULE
  });
})(window, document);
