/* Ruang Kerja Sekretaris Desa - Desa Wawongkolono.
 * UI module only. It does not create an auth client or access Supabase directly.
 * Mount only after the central portal has verified the signed-in profile.
 */
(function (global) {
  'use strict';

  const EXPECTED_VILLAGE = 'wawongkolono';
  const ROLE = 'sekretaris_desa';
  const ITEMS = [
    { group: 'Administrasi Kependudukan', icon: '👥', items: [
      { tab: 'residents', title: 'Pendataan dan Pemeriksaan Penduduk', detail: 'Tinjau data warga, kelengkapan NIK/KK, validasi identitas, dan daftar KTP usia 17 tahun. Input data baru tetap melalui Operator Desa.' },
      { tab: 'households', title: 'Pemeriksaan Data Kartu Keluarga', detail: 'Periksa data KK, kepala keluarga, hubungan anggota, dan kelengkapan dokumen keluarga.' }
    ]},
    { group: 'Administrasi dan Persuratan', icon: '✉️', items: [
      { tab: 'letters', title: 'Pemeriksaan Pengajuan Surat', detail: 'Periksa kelengkapan permohonan dan teruskan ke Kepala Desa.' },
      { tab: 'correspondence', title: 'Surat Masuk dan Keluar', detail: 'Catat surat resmi dan pantau tindak lanjut administrasinya.' },
      { tab: 'archive', title: 'Arsip Digital Resmi', detail: 'Kelola dokumen pemerintahan sesuai hak akses.' }
    ]},
    { group: 'Koordinasi Pemerintahan Desa', icon: '📋', items: [
      { tab: 'tasks', title: 'Koordinasi Tugas Perangkat', detail: 'Bagikan penugasan, tenggat, dan periksa laporan hasil kerja.' },
      { tab: 'agendas', title: 'Agenda dan Rapat Desa', detail: 'Atur agenda rapat dan koordinasi perangkat desa.' },
      { tab: 'circulars', title: 'Surat Edaran dan Instruksi', detail: 'Catat instruksi dan pantau tindak lanjutnya.' }
    ]},
    { group: 'Pengawasan dan Pelaporan', icon: '📊', items: [
      { tab: 'mutations', title: 'Pemeriksaan Mutasi Penduduk', detail: 'Pantau catatan penduduk masuk, keluar, dan perubahan status sesuai kewenangan.' },
      { tab: 'serviceMonitor', title: 'Monitoring Pelayanan Desa', detail: 'Periksa rekap pelayanan dan pekerjaan yang masih tertunda.' },
      { tab: 'fieldReports', title: 'Pemeriksaan Laporan Dusun', detail: 'Terima dan tindak lanjuti laporan Kepala Dusun.' },
      { tab: 'activities', title: 'Program dan Kegiatan Desa', detail: 'Periksa pengajuan, pantau progres, bukti kegiatan, dan laporan kegiatan desa.' },
      { tab: 'officeAttendance', title: 'Absensi Khusus Sekretaris Desa', detail: 'Absen pribadi menggunakan kamera depan, foto bukti, dan GPS; lihat riwayat kehadiran sendiri.' },
      { tab: 'reports', title: 'Rekap Laporan untuk Kepala Desa', detail: 'Siapkan rekap administrasi sebagai bahan laporan pimpinan.' },
      { tab: 'evaluations', title: 'Evaluasi Administrasi', detail: 'Catat hasil pemeriksaan dan tindak lanjut administrasi.' }
    ]}
  ];

  function mount(options) {
    const opts = options || {};
    const root = opts.root;
    const profile = opts.profile;
    if (!(root instanceof Element)) throw new TypeError('Elemen ruang kerja Sekdes tidak ditemukan.');
    if (!profile || profile.role !== ROLE || profile.scope_type !== 'desa' || !profile.village_id || String(opts.villageId || '') !== String(profile.village_id)) {
      root.replaceChildren();
      root.hidden = true;
      return false;
    }
    if (opts.villageSlug !== EXPECTED_VILLAGE) {
      root.replaceChildren();
      root.hidden = true;
      return false;
    }
    if (typeof opts.onNavigate !== 'function') {
      throw new TypeError('Callback navigasi portal pusat belum tersedia.');
    }

    const fragment = document.createDocumentFragment();
    const header = document.createElement('header');
    header.className = 'md-sekdes__header';
    const eyebrow = document.createElement('span');
    eyebrow.className = 'md-sekdes__eyebrow';
    eyebrow.textContent = 'RUANG KERJA DESA WAWONGKOLONO';
    const title = document.createElement('h2');
    title.textContent = 'Sekretaris Desa';
    const description = document.createElement('p');
    description.textContent = 'Pusat administrasi, koordinasi perangkat, pemeriksaan persuratan, dan pelaporan kepada Kepala Desa.';
    header.append(eyebrow, title, description);
    fragment.append(header);

    ITEMS.forEach((group) => {
      const section = document.createElement('section');
      section.className = 'md-sekdes__group';
      const heading = document.createElement('h3');
      heading.textContent = group.icon + ' ' + group.group;
      const grid = document.createElement('div');
      grid.className = 'md-sekdes__grid';
      group.items.forEach((item) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'md-sekdes__card';
        button.dataset.mdSekdesTab = item.tab;
        const name = document.createElement('strong');
        name.textContent = item.title;
        const detail = document.createElement('span');
        detail.textContent = item.detail;
        const action = document.createElement('span');
        action.className = 'md-sekdes__action';
        action.textContent = 'Buka ruang kerja →';
        button.append(name, detail, action);
        grid.append(button);
      });
      section.append(heading, grid);
      fragment.append(section);
    });

    const note = document.createElement('p');
    note.className = 'md-sekdes__note';
    note.textContent = 'Akses data tetap mengikuti akun, penugasan desa, dan kebijakan keamanan pada portal pusat. Menu ini tidak memberikan kewenangan keuangan atau akses pemantauan desa lain.';
    fragment.append(note);

    root.replaceChildren(fragment);
    root.hidden = false;
    const handler = (event) => {
      const button = event.target.closest('button[data-md-sekdes-tab]');
      if (!button || !root.contains(button)) return;
      const tab = button.dataset.mdSekdesTab;
      const allowed = ITEMS.some((group) => group.items.some((item) => item.tab === tab));
      if (allowed) opts.onNavigate(tab);
    };
    root.addEventListener('click', handler);
    return {
      destroy() {
        root.removeEventListener('click', handler);
        root.replaceChildren();
        root.hidden = true;
      }
    };
  }

  global.MenuiWawongkolonoSekdes = Object.freeze({ mount });
})(window);
