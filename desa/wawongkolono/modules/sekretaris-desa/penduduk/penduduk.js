/* Modul pemeriksaan penduduk Sekdes Wawongkolono.
 * Read-only: menggunakan client Supabase dan profil yang sudah diverifikasi portal pusat.
 * Tidak membuat client/auth sendiri dan tidak mengubah data induk.
 */
(function (window) {
  'use strict';
  const ROLE = 'sekretaris_desa';
  const VILLAGE = 'wawongkolono';
  const NS = 'md-sekdes-penduduk';

  const esc = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[ch]);
  const digits = (value) => String(value || '').replace(/\D/g, '');
  const mask = (value) => {
    const s = digits(value);
    return s.length === 16 ? '••••••••••••' + s.slice(-4) : (s ? 'Perlu diperiksa' : 'Belum tersedia');
  };
  const ageOf = (birthDate) => {
    if (!birthDate) return null;
    const d = new Date(birthDate + 'T00:00:00');
    if (Number.isNaN(d.getTime())) return null;
    const now = new Date();
    let age = now.getFullYear() - d.getFullYear();
    if (now.getMonth() < d.getMonth() || (now.getMonth() === d.getMonth() && now.getDate() < d.getDate())) age--;
    return age;
  };
  const csvCell = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';

  async function mount(options) {
    const opts = options || {};
    const root = opts.root;
    const profile = opts.profile;
    const db = opts.db;
    const villageId = opts.villageId;
    if (!(root instanceof Element)) throw new TypeError('Area pemeriksaan penduduk tidak ditemukan.');
    if (!db || typeof db.from !== 'function') throw new TypeError('Koneksi database portal belum tersedia.');
    if (!profile || profile.role !== ROLE || profile.scope_type !== 'desa' ||
        String(profile.village_id || '') !== String(villageId || '') || opts.villageSlug !== VILLAGE) {
      root.replaceChildren();
      root.textContent = 'Akses pemeriksaan penduduk tidak sesuai dengan akun Desa Wawongkolono.';
      return { destroy() { root.replaceChildren(); } };
    }

    let residents = [];
    let households = [];
    let identities = [];
    let filtered = [];
    let destroyed = false;
    root.innerHTML = `
      <section class="${NS}__shell" aria-labelledby="${NS}-title">
        <header class="${NS}__header">
          <div><span class="${NS}__eyebrow">KARTU 1 · ADMINISTRASI KEPENDUDUKAN</span>
          <h2 id="${NS}-title">Pendataan dan Pemeriksaan Penduduk</h2>
          <p>Ruang pemeriksaan Sekretaris Desa. Perubahan data induk tetap dilakukan Operator Desa.</p></div>
          <button type="button" class="${NS}__refresh" data-action="refresh">↻ Perbarui Data</button>
        </header>
        <div class="${NS}__notice" role="status" data-role="status">Mengambil data penduduk Desa Wawongkolono...</div>
        <div class="${NS}__stats" data-role="stats"></div>
        <div class="${NS}__tools">
          <label class="${NS}__search">Pencarian cepat
            <input type="search" data-role="search" placeholder="Nama, NIK, nomor KK, dusun, atau kepala keluarga" autocomplete="off">
          </label>
          <label>Filter pemeriksaan
            <select data-role="filter">
              <option value="all">Semua penduduk</option>
              <option value="incomplete">Data belum lengkap</option>
              <option value="duplicate">Indikasi NIK ganda</option>
              <option value="unlinked">Belum terhubung KK</option>
              <option value="deceased">Status meninggal/arsip</option>
              <option value="age17">Usia 17 tahun ke atas</option>
            </select>
          </label>
          <div class="${NS}__actions">
            <button type="button" data-action="csv">Ekspor CSV</button>
            <button type="button" data-action="print">Cetak Hasil</button>
          </div>
        </div>
        <div class="${NS}__tablewrap">
          <table><thead><tr><th>Nama Penduduk</th><th>NIK</th><th>Nomor KK</th><th>Kepala Keluarga</th><th>Dusun</th><th>Status Pemeriksaan</th><th>Detail</th></tr></thead>
          <tbody data-role="rows"><tr><td colspan="7">Memuat data...</td></tr></tbody></table>
        </div>
        <footer class="${NS}__footer">Data identitas ditampilkan tersamarkan. Hasil deteksi merupakan rekomendasi pemeriksaan, bukan keputusan otomatis. Semua pembaruan data induk harus melalui petugas berwenang.</footer>
      </section>`;

    const statusEl = root.querySelector('[data-role="status"]');
    const statsEl = root.querySelector('[data-role="stats"]');
    const rowsEl = root.querySelector('[data-role="rows"]');
    const searchEl = root.querySelector('[data-role="search"]');
    const filterEl = root.querySelector('[data-role="filter"]');

    function identityMap() { return new Map(identities.map((x) => [String(x.resident_id), x])); }
    function householdMap() { return new Map(households.map((x) => [String(x.id), x])); }
    function duplicateNikSet() {
      const counts = new Map();
      identities.forEach((x) => { const n = digits(x.nik); if (n.length === 16) counts.set(n, (counts.get(n) || 0) + 1); });
      return new Set(Array.from(counts).filter((entry) => entry[1] > 1).map((entry) => entry[0]));
    }
    function issuesFor(person, hmap, imap, duplicates) {
      const identity = imap.get(String(person.id)) || {};
      const family = hmap.get(String(person.family_id));
      const issues = [];
      if (!person.birth_date) issues.push('Tanggal lahir belum diisi');
      if (!person.dusun) issues.push('Dusun belum diisi');
      if (!person.family_id || !family) issues.push('Belum terhubung ke KK');
      if (digits(identity.nik).length !== 16) issues.push('NIK belum lengkap');
      if (digits(identity.kk_number).length !== 16) issues.push('Nomor KK belum lengkap');
      if (digits(identity.nik).length === 16 && duplicates.has(digits(identity.nik))) issues.push('Indikasi NIK ganda');
      return { identity, family, issues };
    }
    function render() {
      const hmap = householdMap();
      const imap = identityMap();
      const duplicates = duplicateNikSet();
      const q = String(searchEl.value || '').trim().toLocaleLowerCase('id-ID');
      const filter = filterEl.value;
      const enriched = residents.map((person) => {
        const result = issuesFor(person, hmap, imap, duplicates);
        return Object.assign({ person }, result);
      });
      const active = enriched.filter((item) => {
        const p = item.person;
        const searchText = [p.full_name, p.dusun, p.address, item.family && item.family.head_name,
          item.identity.nik, item.identity.kk_number, p.status].join(' ').toLocaleLowerCase('id-ID');
        if (q && !searchText.includes(q)) return false;
        if (filter === 'incomplete' && item.issues.length === 0) return false;
        if (filter === 'duplicate' && !item.issues.includes('Indikasi NIK ganda')) return false;
        if (filter === 'unlinked' && item.family) return false;
        if (filter === 'deceased' && p.status !== 'Meninggal') return false;
        if (filter === 'age17' && (ageOf(p.birth_date) || 0) < 17) return false;
        return true;
      });
      filtered = active;
      const incomplete = enriched.filter((x) => x.issues.length).length;
      const unlinked = enriched.filter((x) => !x.family).length;
      const duplicatePeople = enriched.filter((x) => x.issues.includes('Indikasi NIK ganda')).length;
      const deceased = enriched.filter((x) => x.person.status === 'Meninggal').length;
      const cards = [
        ['Total penduduk', residents.length],
        ['Perlu pemeriksaan', incomplete],
        ['Belum terhubung KK', unlinked],
        ['Indikasi NIK ganda', duplicatePeople],
        ['Diarsipkan/meninggal', deceased]
      ];
      statsEl.innerHTML = cards.map((x) => '<article><strong>' + x[1].toLocaleString('id-ID') + '</strong><span>' + esc(x[0]) + '</span></article>').join('');
      rowsEl.innerHTML = active.map((item) => {
        const p = item.person;
        const validation = item.identity.validation_status || 'Belum Diverifikasi';
        const state = item.issues.length ? '<span class="issue">' + item.issues.length + ' catatan</span>' : '<span class="ok">Lengkap awal</span>';
        const detail = '<details><summary>Lihat</summary><div class="detail">' +
          '<b>Status penduduk:</b> ' + esc(p.status || 'Aktif') + '<br>' +
          '<b>Tanggal lahir:</b> ' + esc(p.birth_date || 'Belum diisi') + '<br>' +
          '<b>Usia:</b> ' + (ageOf(p.birth_date) == null ? 'Tidak diketahui' : ageOf(p.birth_date) + ' tahun') + '<br>' +
          '<b>Alamat:</b> ' + esc(p.address || 'Belum diisi') + '<br>' +
          '<b>Validasi identitas:</b> ' + esc(validation) + '<br>' +
          '<b>Catatan pemeriksaan:</b> ' + esc(item.issues.join('; ') || 'Tidak ditemukan kekurangan dasar') +
          '</div></details>';
        return '<tr><td>' + esc(p.full_name) + '</td><td>' + esc(mask(item.identity.nik)) + '</td><td>' + esc(mask(item.identity.kk_number)) +
          '</td><td>' + esc(item.family ? item.family.head_name : 'Belum terhubung') + '</td><td>' + esc(p.dusun || '—') +
          '</td><td>' + state + '</td><td>' + detail + '</td></tr>';
      }).join('') || '<tr><td colspan="7">Tidak ada data yang sesuai dengan pencarian atau filter.</td></tr>';
      statusEl.textContent = 'Menampilkan ' + active.length + ' dari ' + residents.length + ' penduduk. Pemeriksaan bersifat baca-saja untuk Sekdes.';
    }
    async function load() {
      statusEl.textContent = 'Mengambil data penduduk, KK, dan identitas...';
      rowsEl.innerHTML = '<tr><td colspan="7">Memuat data...</td></tr>';
      try {
        const [r, h, i] = await Promise.all([
          db.from('office_residents').select('id,family_id,full_name,birth_date,dusun,address,status,village_id').eq('village_id', villageId).order('full_name').limit(10000),
          db.from('office_households').select('id,head_name,kk_number,dusun,address,village_id').eq('village_id', villageId).order('head_name').limit(5000),
          db.from('office_resident_identity').select('resident_id,village_id,nik,kk_number,validation_status').eq('village_id', villageId).limit(10000)
        ]);
        if (r.error) throw r.error;
        if (h.error) throw h.error;
        if (i.error) throw i.error;
        residents = r.data || [];
        households = h.data || [];
        identities = i.data || [];
        if (destroyed) return;
        render();
      } catch (error) {
        statusEl.textContent = 'Data belum dapat dimuat: ' + (error && error.message ? error.message : 'Kesalahan database') +
          '. Periksa koneksi, hak akses RLS, dan ketersediaan tabel. Tidak ada data yang diubah.';
        rowsEl.innerHTML = '<tr><td colspan="7">Pemeriksaan belum tersedia karena data gagal dimuat.</td></tr>';
        statsEl.replaceChildren();
      }
    }
    function exportCsv() {
      const data = filtered.map((item) => [
        item.person.full_name, item.person.birth_date, item.family && item.family.head_name,
        item.person.dusun, item.person.status, item.identity.validation_status || 'Belum Diverifikasi',
        item.issues.join('; ')
      ]);
      const csv = '\uFEFF' + [['Nama Penduduk', 'Tanggal Lahir', 'Kepala Keluarga', 'Dusun', 'Status', 'Status Validasi', 'Catatan Pemeriksaan'], ...data]
        .map((row) => row.map(csvCell).join(';')).join('\r\n');
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
      const a = document.createElement('a');
      a.href = url; a.download = 'pemeriksaan-penduduk-wawongkolono.csv'; a.click();
      URL.revokeObjectURL(url);
    }
    function printView() {
      const table = root.querySelector('table');
      if (!table) return;
      const w = window.open('', '_blank');
      if (!w) { statusEl.textContent = 'Jendela cetak diblokir browser. Izinkan pop-up untuk mencetak.'; return; }
      w.document.write('<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Laporan Pemeriksaan Penduduk</title><style>body{font:12px Arial;padding:20px}h1{font-size:18px}table{border-collapse:collapse;width:100%}th,td{border:1px solid #bbb;padding:6px;text-align:left}summary{display:none}.detail{display:none}</style></head><body><h1>Laporan Pemeriksaan Penduduk · Desa Wawongkolono</h1><p>Dicetak: ' + esc(new Date().toLocaleString('id-ID')) + '</p>' + table.outerHTML + '</body></html>');
      w.document.close(); w.focus(); w.print();
    }
    const onClick = (event) => {
      const button = event.target.closest('button[data-action]');
      if (!button || !root.contains(button)) return;
      if (button.dataset.action === 'refresh') load();
      if (button.dataset.action === 'csv') exportCsv();
      if (button.dataset.action === 'print') printView();
    };
    const onSearch = () => render();
    root.addEventListener('click', onClick);
    searchEl.addEventListener('input', onSearch);
    filterEl.addEventListener('change', onSearch);
    await load();
    return {
      refresh: load,
      destroy() {
        destroyed = true;
        root.removeEventListener('click', onClick);
        searchEl.removeEventListener('input', onSearch);
        filterEl.removeEventListener('change', onSearch);
        root.replaceChildren();
      }
    };
  }
  window.MenuiSekdesPenduduk = Object.freeze({ mount });
})(window);
