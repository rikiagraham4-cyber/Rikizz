/* Modul mandiri Mutasi Penduduk Desa Wawongkolono.
 * Dependensi yang disuntikkan oleh kantor.html: Supabase client, profil, user, desa.
 * Seluruh selector dan style memakai prefix mp- agar tidak mengubah fitur lain.
 */
(function () {
  'use strict';

  const BUCKET = 'office-resident-documents';
  const MAX_FILE_SIZE = 10 * 1024 * 1024;
  const MIME_BY_EXT = {
    pdf: 'application/pdf',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    webp: 'image/webp',
    doc: 'application/msword',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    xls: 'application/vnd.ms-excel',
    xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  };
  const CHANGE_FIELDS = [
    ['full_name', 'Nama lengkap'],
    ['birth_place', 'Tempat lahir'],
    ['birth_date', 'Tanggal lahir'],
    ['gender', 'Jenis kelamin'],
    ['dusun', 'Dusun'],
    ['address', 'Alamat'],
    ['employment_status', 'Status pekerjaan'],
    ['employment_detail', 'Keterangan pekerjaan'],
    ['education_status', 'Status pendidikan'],
    ['education_detail', 'Keterangan pendidikan'],
    ['nik', 'NIK'],
    ['kk_number', 'Nomor KK']
  ];

  let ctx = null;
  let records = [];
  let events = [];
  let files = [];
  let residents = [];
  let households = [];
  let staffNames = {};
  let identityByResident = {};
  let signedFileUrls = {};
  let loading = false;

  const $ = (id) => document.getElementById(id);
  const role = () => ctx && ctx.profile ? ctx.profile.role : '';
  const root = () => $('mutationModuleRoot');

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[ch]);
  }

  function localDate() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function villageName() {
    const list = Array.isArray(ctx.villages) ? ctx.villages : [];
    const item = list.find((v) => String(v.id) === String(ctx.currentVillage));
    return item ? item.name : 'Desa Wawongkolono';
  }

  function showMessage(message, isError) {
    const box = $('mpMessage');
    if (!box) return;
    box.textContent = message || '';
    box.className = 'mp-message' + (isError ? ' is-error' : '');
  }

  function fileMime(file) {
    const ext = String(file.name || '').split('.').pop().toLowerCase();
    return Object.values(MIME_BY_EXT).includes(file.type) ? file.type : (MIME_BY_EXT[ext] || file.type || '');
  }

  function validFile(file) {
    const mime = fileMime(file);
    const allowed = Object.values(MIME_BY_EXT);
    if (!allowed.includes(mime)) return 'Format ' + file.name + ' tidak didukung.';
    if (file.size < 1 || file.size > MAX_FILE_SIZE) return 'Ukuran ' + file.name + ' harus maksimal 10 MB.';
    return '';
  }

  function safeFileName(name) {
    return String(name || 'dokumen')
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9._-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 120) || 'dokumen';
  }

  function randomId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') return window.crypto.randomUUID();
    return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
  }

  function renderShell() {
    const isOperator = role() === 'operator_desa';
    const intro = role() === 'sekretaris_desa'
      ? 'Periksa kelengkapan pengajuan Operator, tulis catatan, lalu teruskan kepada Kepala Desa.'
      : role() === 'kepala_desa'
        ? 'Tinjau pengajuan yang sudah diperiksa Sekretaris Desa. Persetujuan akan memperbarui data induk sesuai jenis mutasi.'
        : 'Catat perubahan penduduk, lampirkan bukti, dan pantau proses pemeriksaan sampai selesai.';

    const form = isOperator ? [
      '<section class="mp-card">',
      '<div class="mp-section-head"><div><h3>Pengajuan Mutasi Baru</h3><p>Isi tanggal, alasan, dan nomor dokumen atau unggah berkas pendukung.</p></div><span class="mp-role-tag">Operator Desa</span></div>',
      '<form id="mpForm">',
      '<div class="mp-grid">',
      '<label>Jenis mutasi<select id="mpType" required>',
      '<option value="Pindah Masuk">Penduduk masuk</option>',
      '<option value="Pindah Keluar">Penduduk pindah keluar</option>',
      '<option value="Kematian">Penduduk meninggal</option>',
      '<option value="Perubahan Data">Perubahan data penduduk</option>',
      '<option value="Kelahiran">Pencatatan kelahiran</option>',
      '</select></label>',
      '<label>Tanggal peristiwa<input id="mpDate" type="date" required></label>',
      '</div>',
      '<label>Nama penduduk<input id="mpName" maxlength="160" autocomplete="off" required placeholder="Nama sesuai dokumen"></label>',
      '<div id="mpExistingBlock" class="mp-subpanel" hidden>',
      '<label>Pilih penduduk yang sudah terdaftar<select id="mpResident"><option value="">Pilih nama penduduk...</option></select></label>',
      '<p class="mp-help">Untuk pindah keluar, meninggal, dan perubahan data, pilih data induk yang benar agar riwayatnya tersambung.</p>',
      '</div>',
      '<div id="mpNewBlock" class="mp-subpanel">',
      '<h4>Data penduduk yang akan dicatat</h4>',
      '<div class="mp-grid">',
      '<label>Tempat lahir<input id="mpBirthPlace" maxlength="100"></label>',
      '<label>Tanggal lahir<input id="mpBirthDate" type="date"></label>',
      '<label>Jenis kelamin<select id="mpGender"><option value="">Pilih</option><option value="L">Laki-laki</option><option value="P">Perempuan</option></select></label>',
      '<label>Hubungkan ke KK (opsional)<select id="mpFamily"><option value="">Belum dihubungkan</option></select></label>',
      '<label>Dusun domisili<input id="mpNewDusun" maxlength="120"></label>',
      '<label>Alamat domisili<input id="mpNewAddress" maxlength="180"></label>',
      '<label>NIK (16 angka, opsional)<input id="mpNik" inputmode="numeric" maxlength="16"></label>',
      '<label>Nomor KK (16 angka, opsional)<input id="mpKkNumber" inputmode="numeric" maxlength="16"></label>',
      '</div>',
      '<p class="mp-help">Data penduduk masuk atau kelahiran baru ditambahkan ke data induk setelah Kepala Desa menyetujui.</p>',
      '</div>',
      '<div id="mpMoveBlock" class="mp-subpanel">',
      '<h4>Asal dan tujuan</h4>',
      '<div class="mp-grid">',
      '<label>Wilayah asal<input id="mpOriginVillage" maxlength="160" placeholder="Desa / kelurahan asal"></label>',
      '<label>Dusun asal<input id="mpOriginDusun" maxlength="120"></label>',
      '<label>Alamat asal<input id="mpOriginAddress" maxlength="180"></label>',
      '<label>Wilayah tujuan<input id="mpDestinationVillage" maxlength="160"></label>',
      '<label>Dusun tujuan<input id="mpDestinationDusun" maxlength="120"></label>',
      '<label>Alamat tujuan<input id="mpDestinationAddress" maxlength="180"></label>',
      '</div>',
      '</div>',
      '<div id="mpChangeBlock" class="mp-subpanel" hidden>',
      '<h4>Rincian perubahan data</h4>',
      '<label>Data yang diubah<select id="mpChangeField">',
      CHANGE_FIELDS.map((x) => '<option value="' + esc(x[0]) + '">' + esc(x[1]) + '</option>').join(''),
      '</select></label>',
      '<div class="mp-grid">',
      '<label>Data lama<input id="mpOldValue" readonly></label>',
      '<label>Data baru<input id="mpNewValue" maxlength="2000"></label>',
      '</div>',
      '<p class="mp-help">Data lama dicatat sebagai pembanding. Data induk baru berubah setelah disetujui Kepala Desa.</p>',
      '</div>',
      '<div class="mp-grid">',
      '<label>Nomor referensi dokumen<input id="mpDocumentRef" maxlength="180" placeholder="Nomor surat / bukti administrasi"></label>',
      '<label>Jenis berkas<select id="mpDocumentType"><option>Surat Keterangan</option><option>KK</option><option>KTP</option><option>Dokumen Pendukung</option><option>Lainnya</option></select></label>',
      '</div>',
      '<label>Unggah dokumen pendukung (PDF, JPG, PNG, WEBP, Word, Excel; maks. 10 MB per file)<input id="mpFiles" type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.xls,.xlsx"></label>',
      '<label>Alasan / keterangan mutasi<textarea id="mpNotes" maxlength="3000" rows="3" required placeholder="Tuliskan alasan dan keterangan yang dapat diperiksa."></textarea></label>',
      '<button id="mpSubmit" type="submit">Simpan Pengajuan Mutasi</button>',
      '<p class="mp-help">Pengajuan: Operator → diperiksa Sekretaris Desa → disetujui Kepala Desa. Berkas disimpan di penyimpanan privat.</p>',
      '</form></section>'
    ].join('') : '';

    root().innerHTML = [
      '<div class="mp-wrap">',
      '<header class="mp-heading"><div><span class="mp-eyebrow">DESA WAWONGKOLONO</span><h2>Mutasi Penduduk</h2><p>' + esc(intro) + '</p></div><button type="button" class="mp-refresh" id="mpRefresh">Muat Ulang</button></header>',
      '<div class="mp-summary" id="mpSummary"></div>',
      form,
      '<section class="mp-card">',
      '<div class="mp-section-head"><div><h3>Riwayat Mutasi Penduduk</h3><p>Data hanya untuk wilayah desa penugasan dan tidak dihapus setelah selesai.</p></div></div>',
      '<div class="mp-filters">',
      '<label>Cari nama / nomor dokumen<input id="mpSearch" type="search" placeholder="Cari data..."></label>',
      '<label>Jenis mutasi<select id="mpFilterType"><option value="">Semua jenis</option><option>Pindah Masuk</option><option>Pindah Keluar</option><option>Kematian</option><option>Perubahan Data</option><option>Kelahiran</option></select></label>',
      '<label>Status<select id="mpFilterStatus"><option value="">Semua status</option><option>Diajukan</option><option>Diperiksa</option><option>Selesai</option><option>Ditolak</option></select></label>',
      '<label>Dusun<select id="mpFilterDusun"><option value="">Semua dusun</option></select></label>',
      '<label>Dari tanggal<input id="mpDateFrom" type="date"></label>',
      '<label>Sampai tanggal<input id="mpDateTo" type="date"></label>',
      '</div>',
      '<div class="mp-export-row"><span id="mpResultCount">Memuat riwayat...</span><div><button type="button" class="mp-light" id="mpExcel">Excel</button><button type="button" class="mp-light" id="mpWord">Word</button><button type="button" class="mp-light" id="mpPdf">PDF</button></div></div>',
      '<div class="mp-table-wrap"><table class="mp-table"><thead><tr><th>Tanggal</th><th>Nama penduduk</th><th>Jenis mutasi</th><th>Dusun / tujuan</th><th>Petugas</th><th>Dokumen</th><th>Status / tindakan</th></tr></thead><tbody id="mpRows"><tr><td colspan="7">Memuat data...</td></tr></tbody></table></div>',
      '<div id="mpMessage" class="mp-message" role="status" aria-live="polite"></div>',
      '</section>',
      '<section class="mp-card"><h3>Jejak Pemeriksaan dan Persetujuan</h3><p class="mp-help">Setiap pengajuan, pemeriksaan, keputusan, dan penyelesaian dicatat sebagai riwayat.</p>',
      '<div class="mp-table-wrap"><table class="mp-table mp-event-table"><thead><tr><th>Waktu</th><th>Peristiwa</th><th>Petugas</th><th>Catatan</th></tr></thead><tbody id="mpEvents"><tr><td colspan="4">Memuat jejak...</td></tr></tbody></table></div></section>',
      '</div>'
    ].join('');

    if (isOperator) {
      $('mpDate').value = localDate();
      $('mpDestinationVillage').value = villageName();
      $('mpForm').addEventListener('submit', submitMutation);
      $('mpType').addEventListener('change', syncForm);
      $('mpResident').addEventListener('change', onResidentChange);
      $('mpChangeField').addEventListener('change', () => { $('mpNewValue').value = ''; updateOldValue(); });
    }

    $('mpRefresh').addEventListener('click', refresh);
    $('mpSearch').addEventListener('input', render);
    ['mpFilterType','mpFilterStatus','mpFilterDusun','mpDateFrom','mpDateTo'].forEach((id) => $(id).addEventListener('change', render));
    $('mpExcel').addEventListener('click', exportExcel);
    $('mpWord').addEventListener('click', exportWord);
    $('mpPdf').addEventListener('click', exportPdf);

    root().addEventListener('click', (event) => {
      const button = event.target.closest('[data-mp-action]');
      if (!button) return;
      const id = button.getAttribute('data-id');
      const action = button.getAttribute('data-mp-action');
      if (action === 'review') reviewMutation(id);
      if (action === 'approve') decideMutation(id, 'Disetujui');
      if (action === 'reject') decideMutation(id, 'Ditolak');
      if (action === 'upload') uploadMore(id);
    });
    syncForm();
  }

  async function loadLookups() {
    const db = ctx.db;
    const villageId = ctx.currentVillage;
    const jobs = await Promise.allSettled([
      db.from('office_residents')
        .select('id,full_name,status,birth_place,birth_date,gender,dusun,address,employment_status,employment_detail,education_status,education_detail')
        .eq('village_id', villageId).eq('status', 'Aktif').is('archived_at', null).order('full_name').limit(2000),
      db.from('office_households')
        .select('id,head_name,kk_number,dusun,address')
        .eq('village_id', villageId).order('head_name').limit(1000),
      db.from('office_resident_identity')
        .select('resident_id,nik,kk_number')
        .eq('village_id', villageId).limit(3000),
      db.from('office_staff')
        .select('user_id,full_name,role')
        .eq('village_id', villageId).limit(500)
    ]);

    const requiredLookupError = jobs.slice(0, 3).find((job) => job.status !== 'fulfilled' || job.value.error);
    if (requiredLookupError) {
      const detail = requiredLookupError.status === 'rejected' ? requiredLookupError.reason : requiredLookupError.value.error;
      throw new Error(detail && detail.message ? detail.message : 'Daftar penduduk, KK, atau identitas belum dapat dimuat.');
    }
    residents = jobs[0].value.data || [];
    households = jobs[1].value.data || [];
    const identities = jobs[2].value.data || [];
    identityByResident = {};
    identities.forEach((item) => { identityByResident[item.resident_id] = item; });
    staffNames = {};
    if (jobs[3].status === 'fulfilled' && !jobs[3].value.error) {
      (jobs[3].value.data || []).forEach((item) => { staffNames[item.user_id] = item.full_name || item.role || 'Petugas desa'; });
    }

    const residentSelect = $('mpResident');
    if (residentSelect) {
      residentSelect.innerHTML = '<option value="">Pilih nama penduduk...</option>' + residents.map((item) =>
        '<option value="' + esc(item.id) + '">' + esc(item.full_name) + (item.dusun ? ' · ' + esc(item.dusun) : '') + '</option>'
      ).join('');
    }
    const familySelect = $('mpFamily');
    if (familySelect) {
      familySelect.innerHTML = '<option value="">Belum dihubungkan</option>' + households.map((item) =>
        '<option value="' + esc(item.id) + '">' + esc(item.head_name) + ' · ' + esc(item.kk_number || 'Nomor KK belum diisi') + '</option>'
      ).join('');
    }
  }

  function syncForm() {
    if (!$('mpType')) return;
    const type = $('mpType').value;
    const isExisting = ['Pindah Keluar','Kematian','Perubahan Data'].includes(type);
    $('mpExistingBlock').hidden = !isExisting;
    $('mpNewBlock').hidden = isExisting;
    $('mpMoveBlock').hidden = !['Pindah Masuk','Pindah Keluar'].includes(type);
    $('mpChangeBlock').hidden = type !== 'Perubahan Data';
    $('mpName').readOnly = isExisting && !!$('mpResident').value;
    $('mpName').placeholder = isExisting ? 'Pilih penduduk dari daftar' : 'Nama sesuai dokumen';
    $('mpBirthDate').required = type === 'Kelahiran';
    $('mpNewValue').required = type === 'Perubahan Data';
    if (type === 'Pindah Keluar' && !$('mpOriginVillage').value) $('mpOriginVillage').value = villageName();
    if (type === 'Pindah Masuk' && !$('mpDestinationVillage').value) $('mpDestinationVillage').value = villageName();
    if (type === 'Perubahan Data') updateOldValue();
  }

  function selectedResident() {
    const id = $('mpResident') ? $('mpResident').value : '';
    return residents.find((item) => String(item.id) === String(id)) || null;
  }

  function onResidentChange() {
    const resident = selectedResident();
    $('mpName').value = resident ? resident.full_name : '';
    $('mpName').readOnly = !!resident;
    if ($('mpNewValue')) $('mpNewValue').value = '';
    if (resident) {
      $('mpOriginVillage').value = villageName();
      $('mpOriginDusun').value = resident.dusun || '';
      $('mpOriginAddress').value = resident.address || '';
    }
    updateOldValue();
  }

  function updateOldValue() {
    if (!$('mpOldValue')) return;
    const resident = selectedResident();
    if (!resident) {
      $('mpOldValue').value = '';
      return;
    }
    const field = $('mpChangeField').value;
    const identity = identityByResident[resident.id] || {};
    const newInput = $('mpNewValue');
    if (newInput) {
      newInput.type = field === 'birth_date' ? 'date' : 'text';
      newInput.inputMode = ['nik','kk_number'].includes(field) ? 'numeric' : 'text';
      newInput.maxLength = ['nik','kk_number'].includes(field) ? 16 : (field === 'full_name' ? 160 : 2000);
      newInput.placeholder = field === 'gender' ? 'Isi L atau P' : (['nik','kk_number'].includes(field) ? '16 angka' : 'Masukkan data baru');
    }
    let value = field === 'nik' ? identity.nik : field === 'kk_number' ? identity.kk_number : resident[field];
    if (field === 'birth_date' && value) value = String(value).slice(0, 10);
    $('mpOldValue').value = value == null ? '' : String(value);
  }

  async function submitMutation(event) {
    event.preventDefault();
    if (role() !== 'operator_desa') return;
    const button = $('mpSubmit');
    button.disabled = true;
    button.textContent = 'Menyimpan...';
    showMessage('', false);

    try {
      const type = $('mpType').value;
      const name = $('mpName').value.trim();
      const notes = $('mpNotes').value.trim();
      const selectedFiles = Array.from($('mpFiles').files || []);
      const reference = $('mpDocumentRef').value.trim();
      if (!ctx.currentVillage || !ctx.user || !ctx.user.id) throw new Error('Sesi atau desa penugasan belum siap.');
      if (name.length < 2) throw new Error('Nama penduduk wajib diisi.');
      if (!notes) throw new Error('Alasan mutasi wajib dicatat.');
      if (!reference && !selectedFiles.length) throw new Error('Isi nomor referensi atau lampirkan dokumen pendukung.');
      selectedFiles.forEach((file) => {
        const problem = validFile(file);
        if (problem) throw new Error(problem);
      });

      const isExisting = ['Pindah Keluar','Kematian','Perubahan Data'].includes(type);
      const resident = isExisting ? selectedResident() : null;
      if (isExisting && !resident) throw new Error('Pilih penduduk dari data induk terlebih dahulu.');

      const payload = {
        village_id: ctx.currentVillage,
        resident_id: resident ? resident.id : null,
        resident_name: name,
        mutation_type: type,
        effective_date: $('mpDate').value,
        origin_village: resident ? villageName() : ($('mpOriginVillage').value.trim() || null),
        origin_address: resident ? (resident.address || null) : ($('mpOriginAddress').value.trim() || null),
        origin_dusun: resident ? (resident.dusun || null) : ($('mpOriginDusun').value.trim() || null),
        destination_village: type === 'Kelahiran' ? villageName() : (['Pindah Masuk','Pindah Keluar'].includes(type) ? ($('mpDestinationVillage').value.trim() || null) : null),
        destination_address: type === 'Kelahiran' ? ($('mpNewAddress').value.trim() || null) : (['Pindah Masuk','Pindah Keluar'].includes(type) ? ($('mpDestinationAddress').value.trim() || null) : null),
        destination_dusun: type === 'Kelahiran' ? ($('mpNewDusun').value.trim() || null) : (['Pindah Masuk','Pindah Keluar'].includes(type) ? ($('mpDestinationDusun').value.trim() || null) : null),
        document_reference: reference.slice(0, 180) || null,
        notes: notes,
        submitted_by: ctx.user.id,
        status: 'Diajukan',
        family_id: isExisting ? null : ($('mpFamily').value || null),
        birth_place: isExisting ? null : ($('mpBirthPlace').value.trim() || null),
        birth_date: isExisting ? null : ($('mpBirthDate').value || null),
        gender: isExisting ? null : ($('mpGender').value || null),
        nik: isExisting ? null : ($('mpNik').value.trim() || null),
        kk_number: isExisting ? null : ($('mpKkNumber').value.trim() || null),
        change_field: type === 'Perubahan Data' ? $('mpChangeField').value : null,
        old_value: type === 'Perubahan Data' ? $('mpOldValue').value : null,
        new_value: type === 'Perubahan Data' ? $('mpNewValue').value.trim() : null
      };

      if (type === 'Perubahan Data' && !payload.new_value) throw new Error('Data baru wajib diisi.');
      if (type === 'Perubahan Data' && payload.change_field === 'gender' && !['L','P'].includes(payload.new_value)) throw new Error('Jenis kelamin harus diisi L atau P.');
      if (type === 'Perubahan Data' && ['nik','kk_number'].includes(payload.change_field) && !/^[0-9]{16}$/.test(payload.new_value)) throw new Error('NIK atau nomor KK baru harus terdiri dari 16 angka.');
      if (type === 'Pindah Masuk' && !payload.origin_village) throw new Error('Wilayah asal penduduk masuk wajib diisi.');
      if (type === 'Kelahiran' && !payload.birth_date) throw new Error('Tanggal lahir wajib diisi.');
      if (payload.nik && !/^[0-9]{16}$/.test(payload.nik)) throw new Error('NIK harus terdiri dari 16 angka.');
      if (payload.kk_number && !/^[0-9]{16}$/.test(payload.kk_number)) throw new Error('Nomor KK harus terdiri dari 16 angka.');

      const result = await ctx.db.from('office_resident_mutations').insert(payload).select('id').single();
      if (result.error) throw result.error;

      let uploadMessage = '';
      if (selectedFiles.length) {
        try {
          await uploadFiles(result.data.id, selectedFiles, $('mpDocumentType').value);
          uploadMessage = ' Dokumen berhasil diunggah.';
        } catch (uploadError) {
          uploadMessage = ' Pengajuan tersimpan, tetapi unggah berkas belum berhasil: ' + uploadError.message + '. Gunakan tombol Tambah Berkas pada riwayat untuk mencoba lagi.';
        }
      }

      $('mpForm').reset();
      $('mpDate').value = localDate();
      $('mpDestinationVillage').value = villageName();
      syncForm();
      showMessage('Pengajuan tersimpan dengan status Diajukan.' + uploadMessage, !!uploadMessage && uploadMessage.includes('belum berhasil'));
      await refresh();
    } catch (error) {
      showMessage('Pengajuan gagal disimpan: ' + (error.message || 'Kesalahan tidak diketahui.'), true);
    } finally {
      button.disabled = false;
      button.textContent = 'Simpan Pengajuan Mutasi';
    }
  }

  async function uploadFiles(mutationId, selectedFiles, documentType) {
    for (const file of selectedFiles) {
      const problem = validFile(file);
      if (problem) throw new Error(problem);
      const mime = fileMime(file);
      const path = ctx.currentVillage + '/' + mutationId + '/' + ctx.user.id + '/' + randomId() + '-' + safeFileName(file.name);
      const upload = await ctx.db.storage.from(BUCKET).upload(path, file, {
        cacheControl: '3600',
        upsert: false,
        contentType: mime
      });
      if (upload.error) throw upload.error;

      const metadata = await ctx.db.from('office_resident_mutation_files').insert({
        mutation_id: mutationId,
        village_id: ctx.currentVillage,
        document_type: documentType || 'Dokumen Pendukung',
        file_name: file.name.slice(0, 255),
        file_path: path,
        mime_type: mime,
        file_size: file.size,
        uploaded_by: ctx.user.id
      });
      if (metadata.error) {
        await ctx.db.storage.from(BUCKET).remove([path]);
        throw metadata.error;
      }
    }
  }

  function uploadMore(mutationId) {
    if (role() !== 'operator_desa') return;
    const picker = document.createElement('input');
    picker.type = 'file';
    picker.multiple = true;
    picker.accept = '.pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.xls,.xlsx';
    picker.addEventListener('change', async () => {
      const chosen = Array.from(picker.files || []);
      if (!chosen.length) return;
      try {
        await uploadFiles(mutationId, chosen, 'Dokumen Pendukung');
        showMessage('Dokumen tambahan berhasil disimpan secara privat.', false);
        await refresh();
      } catch (error) {
        showMessage('Unggah dokumen gagal: ' + error.message, true);
      }
    });
    picker.click();
  }

  async function reviewMutation(id) {
    const note = window.prompt('Catatan pemeriksaan Sekretaris Desa (boleh kosong):');
    if (note === null) return;
    const result = await ctx.db.rpc('office_review_resident_mutation', {
      p_id: id,
      p_note: note.trim() || null
    });
    if (result.error) {
      showMessage('Pemeriksaan gagal: ' + result.error.message, true);
      return;
    }
    showMessage('Pengajuan berhasil diperiksa dan diteruskan kepada Kepala Desa.', false);
    await refresh();
  }

  async function decideMutation(id, decision) {
    const promptText = decision === 'Disetujui'
      ? 'Catatan persetujuan Kepala Desa (boleh kosong):'
      : 'Alasan penolakan (wajib dicatat):';
    const note = window.prompt(promptText);
    if (note === null) return;
    if (decision === 'Ditolak' && !note.trim()) {
      showMessage('Alasan penolakan wajib dicatat.', true);
      return;
    }
    const result = await ctx.db.rpc('office_decide_resident_mutation', {
      p_id: id,
      p_decision: decision,
      p_note: note.trim() || null
    });
    if (result.error) {
      showMessage('Keputusan gagal: ' + result.error.message, true);
      return;
    }
    showMessage('Keputusan ' + decision + ' berhasil dicatat. Riwayat penduduk tetap tersimpan.', false);
    await refresh();
  }

  async function refresh() {
    if (!ctx || !ctx.db || !ctx.currentVillage || loading) return;
    loading = true;
    if ($('mpRows')) $('mpRows').innerHTML = '<tr><td colspan="7">Memuat data mutasi...</td></tr>';
    try {
      await loadLookups();
      const results = await Promise.all([
        ctx.db.from('office_resident_mutations').select('*')
          .eq('village_id', ctx.currentVillage).order('effective_date', { ascending: false }).limit(1000),
        ctx.db.from('office_resident_mutation_events').select('*')
          .eq('village_id', ctx.currentVillage).order('created_at', { ascending: false }).limit(1500),
        ctx.db.from('office_resident_mutation_files').select('*')
          .eq('village_id', ctx.currentVillage).order('created_at', { ascending: false }).limit(1000)
      ]);
      if (results[0].error) throw results[0].error;
      if (results[1].error) throw results[1].error;
      if (results[2].error) throw results[2].error;
      records = results[0].data || [];
      events = results[1].data || [];
      files = results[2].data || [];
      signedFileUrls = {};
      await Promise.all(files.map(async (file) => {
        const results = await Promise.all([
          ctx.db.storage.from(BUCKET).createSignedUrl(file.file_path, 300),
          ctx.db.storage.from(BUCKET).createSignedUrl(file.file_path, 300, { download: file.file_name })
        ]);
        signedFileUrls[file.id] = {
          view: !results[0].error && results[0].data ? results[0].data.signedUrl : '',
          download: !results[1].error && results[1].data ? results[1].data.signedUrl : (!results[0].error && results[0].data ? results[0].data.signedUrl : '')
        };
      }));
      render();
      renderEvents();
    } catch (error) {
      if ($('mpRows')) $('mpRows').innerHTML = '<tr><td colspan="7">Gagal memuat mutasi: ' + esc(error.message || 'Periksa koneksi dan hak akses.') + '</td></tr>';
      showMessage('Data mutasi belum dapat dimuat: ' + (error.message || 'Kesalahan tidak diketahui.'), true);
    } finally {
      loading = false;
    }
  }

  function filteredRecords() {
    const search = ($('mpSearch') ? $('mpSearch').value : '').trim().toLowerCase();
    const type = $('mpFilterType') ? $('mpFilterType').value : '';
    const status = $('mpFilterStatus') ? $('mpFilterStatus').value : '';
    const dusun = $('mpFilterDusun') ? $('mpFilterDusun').value : '';
    const from = $('mpDateFrom') ? $('mpDateFrom').value : '';
    const to = $('mpDateTo') ? $('mpDateTo').value : '';
    return records.filter((item) => {
      const text = [item.resident_name,item.document_reference,item.notes,item.origin_village,item.destination_village,item.change_field,item.old_value,item.new_value].join(' ').toLowerCase();
      const dusunText = [item.origin_dusun,item.destination_dusun].filter(Boolean);
      return (!search || text.includes(search))
        && (!type || item.mutation_type === type)
        && (!status || item.status === status)
        && (!dusun || dusunText.includes(dusun))
        && (!from || item.effective_date >= from)
        && (!to || item.effective_date <= to);
    });
  }

  function updateDusunFilter() {
    const select = $('mpFilterDusun');
    if (!select) return;
    const current = select.value;
    const values = Array.from(new Set(records.flatMap((item) => [item.origin_dusun,item.destination_dusun]).filter(Boolean))).sort();
    select.innerHTML = '<option value="">Semua dusun</option>' + values.map((value) =>
      '<option value="' + esc(value) + '">' + esc(value) + '</option>'
    ).join('');
    if (values.includes(current)) select.value = current;
  }

  function attachmentHtml(mutationId) {
    const list = files.filter((item) => String(item.mutation_id) === String(mutationId));
    if (!list.length) return '<span class="mp-muted">Belum ada berkas</span>';
    return list.map((file) => {
      const url = signedFileUrls[file.id];
      return url && url.view
        ? '<span class="mp-file-item"><b>' + esc(file.document_type || 'Berkas') + ':</b> <a class="mp-file-link" href="' + esc(url.view) + '" target="_blank" rel="noopener">Buka</a> · <a class="mp-file-link" href="' + esc(url.download || url.view) + '" target="_blank" rel="noopener">Unduh</a><span class="mp-muted">' + esc(file.file_name) + '</span></span>'
        : '<span class="mp-muted">' + esc(file.file_name) + ' (tautan belum tersedia)</span>';
    }).join('<br>');
  }

  function render() {
    if (!$('mpRows')) return;
    updateDusunFilter();
    const list = filteredRecords();
    const counts = [
      ['Pindah Masuk','Penduduk masuk'],
      ['Pindah Keluar','Pindah keluar'],
      ['Kematian','Meninggal'],
      ['Perubahan Data','Perubahan data'],
      ['Kelahiran','Kelahiran']
    ];
    $('mpSummary').innerHTML = counts.map((entry) =>
      '<div class="mp-stat"><b>' + records.filter((item) => item.mutation_type === entry[0]).length + '</b><span>' + entry[1] + '</span></div>'
    ).join('');
    $('mpResultCount').textContent = list.length + ' dari ' + records.length + ' riwayat';
    const isSecretary = role() === 'sekretaris_desa';
    const isHead = role() === 'kepala_desa';
    const isOperator = role() === 'operator_desa';

    $('mpRows').innerHTML = list.map((item) => {
      const place = [
        item.origin_village ? 'Asal: ' + item.origin_village : '',
        item.origin_dusun ? 'Dusun asal: ' + item.origin_dusun : '',
        item.destination_village ? 'Tujuan: ' + item.destination_village : '',
        item.destination_dusun ? 'Dusun tujuan: ' + item.destination_dusun : ''
      ].filter(Boolean).join(' · ') || '—';
      const submitter = actorName(item.submitted_by);
      let actions = '';
      if (isSecretary && item.status === 'Diajukan') {
        actions = '<button type="button" class="mp-action" data-mp-action="review" data-id="' + esc(item.id) + '">Periksa</button>';
      } else if (isHead && item.status === 'Diperiksa') {
        actions = '<button type="button" class="mp-action" data-mp-action="approve" data-id="' + esc(item.id) + '">Setujui</button> <button type="button" class="mp-action mp-reject" data-mp-action="reject" data-id="' + esc(item.id) + '">Tolak</button>';
      } else if (isOperator && item.status === 'Diajukan') {
        actions = '<button type="button" class="mp-action mp-light" data-mp-action="upload" data-id="' + esc(item.id) + '">Tambah berkas</button>';
      }
      const change = item.mutation_type === 'Perubahan Data'
        ? '<div class="mp-detail"><b>Perubahan:</b> ' + esc(item.change_field || '—') + '<br><b>Dari:</b> ' + esc(item.old_value || '—') + '<br><b>Menjadi:</b> ' + esc(item.new_value || '—') + '</div>'
        : '';
      return '<tr>'
        + '<td>' + esc(item.effective_date || '—') + '</td>'
        + '<td><b>' + esc(item.resident_name) + '</b>' + change + '<div class="mp-muted">' + esc(item.document_reference || '') + '</div><div class="mp-muted">' + esc(item.notes || '') + '</div></td>'
        + '<td>' + esc(item.mutation_type) + '</td>'
        + '<td>' + esc(place) + '</td>'
        + '<td>' + esc(submitter) + '</td>'
        + '<td>' + attachmentHtml(item.id) + '</td>'
        + '<td><span class="mp-status mp-status-' + esc(String(item.status || '').toLowerCase().replace(/[^a-z]+/g,'-')) + '">' + esc(item.status) + '</span>' + (actions ? '<div class="mp-actions">' + actions + '</div>' : '') + '</td>'
        + '</tr>';
    }).join('') || '<tr><td colspan="7" class="mp-empty">Belum ada mutasi sesuai filter.</td></tr>';
  }

  function actorName(id) {
    if (!id) return 'Petugas desa';
    return staffNames[id] || ('Petugas · ' + String(id).slice(0, 8));
  }

  function renderEvents() {
    if (!$('mpEvents')) return;
    $('mpEvents').innerHTML = events.map((item) =>
      '<tr><td>' + esc(new Date(item.created_at).toLocaleString('id-ID')) + '</td>'
      + '<td>' + esc(item.event_type) + '</td>'
      + '<td>' + esc(actorName(item.actor_user_id)) + '</td>'
      + '<td>' + esc(item.note || '—') + '</td></tr>'
    ).join('') || '<tr><td colspan="4" class="mp-empty">Belum ada jejak pemeriksaan.</td></tr>';
  }

  function exportRows() {
    return filteredRecords().map((item) => ({
      'Tanggal': item.effective_date || '',
      'Nama Penduduk': item.resident_name || '',
      'Jenis Mutasi': item.mutation_type || '',
      'Dusun Asal': item.origin_dusun || '',
      'Wilayah Asal': item.origin_village || '',
      'Alamat Asal': item.origin_address || '',
      'Dusun Tujuan': item.destination_dusun || '',
      'Wilayah Tujuan': item.destination_village || '',
      'Alamat Tujuan': item.destination_address || '',
      'Nomor Referensi': item.document_reference || '',
      'Alasan / Keterangan': item.notes || '',
      'Status': item.status || '',
      'Petugas Pencatat': staffNames[item.submitted_by] || 'Petugas desa',
      'Catatan Pemeriksaan': item.review_note || '',
      'Catatan Keputusan': item.decision_note || '',
      'Kolom Perubahan': item.change_field || '',
      'Data Lama': item.old_value || '',
      'Data Baru': item.new_value || ''
    }));
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1200);
  }

  function exportExcel() {
    const rows = exportRows();
    if (!rows.length) return showMessage('Tidak ada data sesuai filter untuk diekspor.', true);
    if (!window.XLSX) return showMessage('Pustaka Excel belum siap. Muat ulang halaman.', true);
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(rows);
    ws['!cols'] = Object.keys(rows[0]).map((key) => ({ wch: Math.min(38, Math.max(14, key.length + 4)) }));
    XLSX.utils.book_append_sheet(wb, ws, 'Riwayat Mutasi');
    XLSX.writeFile(wb, 'riwayat-mutasi-wawongkolono.xlsx');
    showMessage('Laporan Excel berhasil disiapkan.', false);
  }

  function exportWord() {
    const rows = exportRows();
    if (!rows.length) return showMessage('Tidak ada data sesuai filter untuk diekspor.', true);
    const keys = Object.keys(rows[0]);
    const table = '<table border="1" cellspacing="0" cellpadding="5"><thead><tr>' + keys.map((key) => '<th>' + esc(key) + '</th>').join('') + '</tr></thead><tbody>'
      + rows.map((item) => '<tr>' + keys.map((key) => '<td>' + esc(item[key]) + '</td>').join('') + '</tr>').join('')
      + '</tbody></table>';
    const html = '<html><head><meta charset="utf-8"><title>Laporan Mutasi Penduduk</title></head><body>'
      + '<h2>PEMERINTAH DESA WAWONGKOLONO</h2><h3>LAPORAN MUTASI PENDUDUK</h3>'
      + '<p>Dicetak: ' + esc(new Date().toLocaleString('id-ID')) + '</p>' + table + '</body></html>';
    downloadBlob(new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' }), 'laporan-mutasi-wawongkolono.doc');
    showMessage('Dokumen Word berhasil disiapkan. File .doc dapat dibuka dan diedit di Microsoft Word.', false);
  }

  function exportPdf() {
    const rows = exportRows();
    if (!rows.length) return showMessage('Tidak ada data sesuai filter untuk diekspor.', true);
    const JsPDF = window.jspdf && window.jspdf.jsPDF;
    if (!JsPDF) return showMessage('Pustaka PDF belum siap. Muat ulang halaman.', true);
    const pdf = new JsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(14);
    pdf.text('PEMERINTAH DESA WAWONGKOLONO', 14, 14);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(10);
    pdf.text('LAPORAN MUTASI PENDUDUK · ' + new Date().toLocaleDateString('id-ID'), 14, 21);
    let y = 30;
    rows.forEach((item, index) => {
      const line = (index + 1) + '. ' + item.Tanggal + ' | ' + item['Nama Penduduk'] + ' | ' + item['Jenis Mutasi'] + ' | ' + item.Status;
      const detail = '   Dusun: ' + (item['Dusun Asal'] || '—') + ' → ' + (item['Dusun Tujuan'] || '—')
        + ' | Petugas: ' + item['Petugas Pencatat'];
      const note = '   Alasan: ' + (item['Alasan / Keterangan'] || '—');
      [line, detail, note].forEach((textLine) => {
        const lines = pdf.splitTextToSize(textLine, 268);
        const needed = lines.length * 5;
        if (y + needed > 190) {
          pdf.addPage();
          y = 16;
        }
        pdf.text(lines, 14, y);
        y += needed + 1;
      });
      y += 2;
    });
    pdf.save('laporan-mutasi-wawongkolono.pdf');
    showMessage('Laporan PDF berhasil disiapkan.', false);
  }

  function mount(context) {
    if (!context || !context.db || !context.currentVillage || !context.profile) return;
    ctx = context;
    records = [];
    events = [];
    files = [];
    renderShell();
    refresh();
  }

  window.MenuiMutationModule = {
    mount: mount,
    refresh: refresh
  };
})();