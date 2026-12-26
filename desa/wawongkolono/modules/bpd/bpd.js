/* Ruang Kerja BPD - Desa Wawongkolono.
 * UI module only. Auth/profile validation and all data operations remain in the central portal.
 */
(function (global) {
  'use strict';

  const EXPECTED_VILLAGE = 'wawongkolono';
  const ROLE = 'bpd';
  const mountedRoots = new WeakMap();
  const GROUPS = [
    {
      title: 'Pengawasan Pemerintahan Desa',
      icon: '⚖️',
      items: [
        { tab: 'programMonitor', title: 'Pemantauan Program Desa', detail: 'Tinjau rencana, penanggung jawab, progres, kendala, dan tindak lanjut kegiatan.' },
        { tab: 'programEvidence', title: 'Dokumentasi dan Bukti Kegiatan', detail: 'Periksa bukti pelaksanaan program yang tersedia sesuai hak akses.' },
        { tab: 'programFinance', title: 'Ringkasan Anggaran Program', detail: 'Tinjau ringkasan anggaran dan progres program; bukan untuk mencatat transaksi.' }
      ]
    },
    {
      title: 'Aspirasi dan Pengawasan Warga',
      icon: '🗣️',
      items: [
        { tab: 'fieldReports', title: 'Laporan Lingkungan dan Dusun', detail: 'Tinjau laporan kebutuhan warga dan kondisi wilayah yang diteruskan melalui desa.' },
        { tab: 'reports', title: 'Laporan Pemerintahan Desa', detail: 'Baca laporan administrasi yang dibagikan untuk fungsi pengawasan BPD.' },
        { title: 'Penyerapan Aspirasi Masyarakat', detail: 'Belum tersedia panel dan alur data aspirasi khusus BPD. Tidak ada data yang dibuat otomatis.', planned: true },
        { title: 'Agenda Musyawarah BPD', detail: 'Belum tersedia panel pencatatan musyawarah, daftar hadir, dan keputusan BPD.', planned: true }
      ]
    }
  ];

  function mount(options) {
    const opts = options || {};
    const root = opts.root;
    const profile = opts.profile;
    if (!root || typeof root.replaceChildren !== 'function') {
      throw new TypeError('Elemen ruang kerja BPD tidak ditemukan.');
    }

    const previousDestroy = mountedRoots.get(root);
    if (previousDestroy) previousDestroy();

    const validSession =
      opts.sessionValidated === true &&
      profile &&
      profile.role === ROLE &&
      profile.scope_type === 'desa' &&
      typeof profile.village_id === 'string' &&
      profile.village_id.trim() !== '' &&
      opts.villageId === profile.village_id &&
      opts.villageSlug === EXPECTED_VILLAGE;

    if (!validSession || typeof opts.onNavigate !== 'function') {
      root.replaceChildren();
      root.hidden = true;
      return false;
    }

    const availableTabs = new Set(Array.isArray(opts.availableTabs) ? opts.availableTabs : []);
    const fragment = document.createDocumentFragment();
    const header = document.createElement('header');
    header.className = 'md-bpd__header';

    const eyebrow = document.createElement('span');
    eyebrow.className = 'md-bpd__eyebrow';
    eyebrow.textContent = 'RUANG PENGAWASAN DESA WAWONGKOLONO';

    const title = document.createElement('h2');
    title.textContent = 'Badan Permusyawaratan Desa';

    const description = document.createElement('p');
    description.textContent = 'Pantau penyelenggaraan pemerintahan, pelaksanaan program, laporan, dan penyaluran aspirasi masyarakat.';

    header.append(eyebrow, title, description);
    fragment.append(header);

    GROUPS.forEach((group) => {
      const section = document.createElement('section');
      section.className = 'md-bpd__group';

      const heading = document.createElement('h3');
      heading.textContent = group.icon + ' ' + group.title;

      const grid = document.createElement('div');
      grid.className = 'md-bpd__grid';

      group.items.forEach((item) => {
        const enabled = !item.planned && !!item.tab && availableTabs.has(item.tab);
        const button = document.createElement('button');
        button.type = 'button';
        button.className = enabled ? 'md-bpd__card' : 'md-bpd__card is-planned';
        button.disabled = !enabled;
        button.dataset.mdBpdTab = enabled ? item.tab : '';

        const name = document.createElement('strong');
        name.textContent = item.title;

        const detail = document.createElement('span');
        detail.textContent = item.detail;

        const action = document.createElement('span');
        action.className = 'md-bpd__action';
        action.textContent = enabled ? 'Buka ruang pengawasan →' : 'Belum tersedia';

        button.append(name, detail, action);
        grid.append(button);
      });

      section.append(heading, grid);
      fragment.append(section);
    });

    const note = document.createElement('p');
    note.className = 'md-bpd__note';
    note.textContent = 'BPD menggunakan ruang ini untuk pengawasan dan penyaluran aspirasi. Menu ini tidak memberikan kewenangan mengubah data induk penduduk, mencatat transaksi keuangan, mengelola akun, atau membuka data wilayah lain. Hak data tetap ditentukan oleh sesi terverifikasi dan kebijakan RLS portal pusat.';
    fragment.append(note);

    root.replaceChildren(fragment);
    root.hidden = false;

    const handler = (event) => {
      const button = event.target && typeof event.target.closest === 'function'
        ? event.target.closest('button[data-md-bpd-tab]')
        : null;
      if (!button || !root.contains(button) || button.disabled) return;
      const tab = button.dataset.mdBpdTab;
      if (tab && availableTabs.has(tab)) opts.onNavigate(tab);
    };

    root.addEventListener('click', handler);
    let destroyed = false;
    const destroy = () => {
      if (destroyed) return;
      destroyed = true;
      root.removeEventListener('click', handler);
      root.replaceChildren();
      root.hidden = true;
      if (mountedRoots.get(root) === destroy) mountedRoots.delete(root);
    };
    mountedRoots.set(root, destroy);
    return { destroy };
  }

  global.MenuiWawongkolonoBPD = Object.freeze({ mount });
})(window);
