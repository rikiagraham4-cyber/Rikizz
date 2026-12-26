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
      { tab: 'residents', title: 'Pendataan dan Pemeriksaan Penduduk', detail: 'Tinjau daftar warga, kelengkapan identitas NIK/KK, dan data yang perlu diklarifikasi, termasuk pemantauan warga usia 17 tahun. Input dan perubahan data induk tetap dilakukan Operator Desa.' },
      { tab: 'households', title: 'Pemeriksaan Data Kartu Keluarga', detail: 'Periksa nomor KK, kepala keluarga, anggota keluarga, hubungan keluarga, dusun, alamat, serta kelengkapan dokumen. Perubahan data induk tetap melalui Operator Desa.' }
    ]},
    { group: 'Administrasi dan Persuratan', icon: '✉️', items: [
      { tab: 'letters', title: 'Pemeriksaan Pengajuan Surat', detail: 'Periksa kelengkapan permohonan, berikan catatan verifikasi, dan teruskan kepada Kepala Desa. Surat yang sudah selesai dapat dicetak PDF dengan QR verifikasi online.' },
      { tab: 'correspondence', title: 'Surat Masuk dan Keluar', detail: 'Catat surat masuk dan keluar, berikan disposisi internal desa sesuai kewenangan, lalu pantau penanggung jawab, tenggat, dan status tindak lanjut.' },
      { tab: 'archive', title: 'Arsip Digital Resmi', detail: 'Cari, unggah, buka, dan unduh arsip resmi desa. Tersedia kartu QR arsip dan penyimpanan privat sesuai wilayah akun.' }
    ]},
    { group: 'Koordinasi Pemerintahan Desa', icon: '📋', items: [
      { tab: 'tasks', title: 'Koordinasi Tugas Perangkat', detail: 'Buat tugas perangkat, tetapkan penanggung jawab dan tenggat, periksa laporan hasil, lalu setujui atau kembalikan untuk perbaikan.' },
      { tab: 'agendas', title: 'Agenda dan Rapat Desa', detail: 'Lihat jadwal rapat, waktu, lokasi, sasaran, dan status agenda; pantau perubahan status serta catatan tindak lanjut.' },
      { tab: 'circulars', title: 'Surat Edaran dan Instruksi', detail: 'Baca surat edaran dan instruksi Kecamatan; sistem mencatat pembacaan, lalu Sekdes mengirim status dan catatan tindak lanjut.' }
    ]},
    { group: 'Pengawasan dan Pelaporan', icon: '📊', items: [
      { tab: 'mutations', title: 'Pemeriksaan Mutasi Penduduk', detail: 'Periksa pengajuan penduduk masuk/keluar, pindah antar-dusun, kelahiran, kematian, dan perubahan data sebelum diteruskan sesuai alur persetujuan.' },
      { tab: 'serviceMonitor', title: 'Monitoring Pelayanan Desa', detail: 'Pantau rekap permohonan layanan, jumlah selesai dan tertunda, kategori pelayanan, kendala, serta rencana tindak lanjut.' },
      { tab: 'fieldReports', title: 'Pemeriksaan Laporan Dusun', detail: 'Periksa laporan Kepala Dusun, tulis catatan pemeriksaan, tetapkan status tindak lanjut, dan pantau sampai selesai.' },
      { tab: 'activities', title: 'Program dan Kegiatan Desa', detail: 'Periksa program dan kegiatan desa, progres pelaksanaan, dokumentasi/bukti kegiatan, serta status pengajuan pemeriksaan.' },
      { tab: 'officeAttendance', title: 'Absensi Khusus Sekretaris Desa', detail: 'Lakukan absensi pribadi dengan kamera depan, foto bukti, dan GPS; lihat riwayat kehadiran akun Sekretaris Desa sendiri.' },
      { tab: 'reports', title: 'Rekap Laporan untuk Kepala Desa', detail: 'Himpun dan tinjau rekap administrasi desa sebagai bahan laporan berkala, evaluasi, dan keputusan Kepala Desa.' },
      { tab: 'evaluations', title: 'Evaluasi Administrasi', detail: 'Baca evaluasi dan arahan Kecamatan, kirim tanggapan/tindak lanjut, serta pantau tenggat dan status penyelesaiannya.' }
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
