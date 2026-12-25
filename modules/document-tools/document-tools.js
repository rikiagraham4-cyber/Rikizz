/* Menui Digital - shared document tools for Wawongkolono baseline.
 * Uses the authenticated portal Supabase client and existing private office-archives workflow.
 * Export reads only the currently rendered table; database/RLS remains authoritative.
 */
(function (global) {
  'use strict';
  const MIME = {
    pdf:'application/pdf', jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',
    doc:'application/msword',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    xls:'application/vnd.ms-excel',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ppt:'application/vnd.ms-powerpoint',pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation'
  };
  const LABELS = {residents:'Data Penduduk',households:'Data Kartu Keluarga',letters:'Persuratan',mutations:'Mutasi Penduduk',finance:'Keuangan Desa',archive:'Arsip Digital',programEvidence:'Dokumentasi Pembangunan'};
  const safe = value => String(value || '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const fileBase = value => String(value || 'menui-digital').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60) || 'menui-digital';
  function targetFor(ctx) {
    if (ctx.profile.scope_type === 'kecamatan') return {type:'kecamatan',name:'Kecamatan Menui Kepulauan'};
    if (ctx.profile.scope_type === 'dinas') return {type:'dinas',name:ctx.profile.agency_name || 'Dinas'};
    const village = (ctx.villages || []).find(v => String(v.id) === String(ctx.profile.village_id));
    return {type:'desa',name:village?.name || 'Desa'};
  }
  function activeTable(module) {
    const tables = [...module.querySelectorAll('table')].filter(t => t.getClientRects().length && t.rows.length);
    return tables.sort((a,b) => b.rows.length-a.rows.length)[0] || null;
  }
  function tableMatrix(table) {
    return [...table.rows].map(row => [...row.cells].map(cell => cell.innerText.trim()));
  }
  function downloadBlob(blob, name) {
    const url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = name; a.hidden = true; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }
  function makeToolbar(module, ctx) {
    if (module.dataset.mdDocumentTools === 'ready') return;
    module.dataset.mdDocumentTools = 'ready';
    const toolbar = document.createElement('section');
    toolbar.className = 'md-document-tools';
    toolbar.innerHTML = '<div class="md-document-tools__head"><strong>Dokumen & Ekspor</strong><small>Ekspor mengikuti tabel yang sedang tampil. Berkas unggahan masuk ke arsip privat sesuai wilayah akun.</small></div>' +
      '<div class="md-document-tools__actions"><button type="button" data-md-export="xlsx">Excel (.xlsx)</button><button type="button" data-md-export="doc">Word (.doc)</button><button type="button" data-md-export="pdf">Unduh PDF</button><button type="button" data-md-export="print">Cetak / Print</button><label class="md-document-tools__upload">Unggah Foto / Dokumen<input type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.xls,.xlsx,.ppt,.pptx"></label></div><p class="md-document-tools__status" aria-live="polite">Format unggahan: PDF, foto, Word, Excel, PowerPoint · Maks. 20 MB.</p>';
    const heading = module.querySelector('h2');
    if (heading?.parentElement) heading.parentElement.insertBefore(toolbar, heading.nextSibling);
    else module.prepend(toolbar);
    const status = toolbar.querySelector('.md-document-tools__status');
    const moduleName = LABELS[module.id] || (module.querySelector('h2')?.innerText || module.id || 'Dokumen').trim();
    toolbar.querySelector('[data-md-export="xlsx"]').addEventListener('click', () => {
      const table = activeTable(module);
      if (!table) { status.textContent = 'Tidak ada tabel yang sedang tampil untuk diekspor.'; return; }
      if (!global.XLSX) { status.textContent = 'Pustaka Excel belum termuat. Muat ulang halaman.'; return; }
      const matrix = tableMatrix(table);
      const book = global.XLSX.utils.book_new();
      global.XLSX.utils.book_append_sheet(book, global.XLSX.utils.aoa_to_sheet(matrix), 'Data');
      global.XLSX.writeFile(book, fileBase(moduleName) + '-' + new Date().toISOString().slice(0,10) + '.xlsx');
      status.textContent = 'File Excel berhasil dibuat dari tabel yang sedang tampil.';
    });
    toolbar.querySelector('[data-md-export="doc"]').addEventListener('click', () => {
      const table = activeTable(module);
      if (!table) { status.textContent = 'Tidak ada tabel yang sedang tampil. Dokumen Word berisi ringkasan halaman.'; }
      const content = table ? '<table border="1" cellspacing="0" cellpadding="5">' + tableMatrix(table).map((row,i)=>'<tr>'+row.map(cell=>i===0?'<th>'+safe(cell)+'</th>':'<td>'+safe(cell)+'</td>').join('')+'</tr>').join('') + '</table>' : '<p>Ringkasan halaman: '+safe(moduleName)+'</p>';
      const html = '<html><head><meta charset="utf-8"><title>'+safe(moduleName)+'</title></head><body><h2>'+safe(moduleName)+'</h2><p>Dicetak dari Menui Digital · '+new Date().toLocaleString('id-ID')+'</p>'+content+'</body></html>';
      downloadBlob(new Blob(['\ufeff',html],{type:'application/msword'}),fileBase(moduleName)+'.doc');
      status.textContent = 'Dokumen Word kompatibel (.doc) berhasil dibuat. Untuk PDF, gunakan Cetak / Simpan PDF.';
    });
    toolbar.querySelector('[data-md-export="pdf"]').addEventListener('click', () => {
      const table = activeTable(module);
      if (!global.jspdf?.jsPDF) { status.textContent = 'Pustaka PDF belum termuat. Muat ulang halaman.'; return; }
      const pdf = new global.jspdf.jsPDF({orientation:'landscape',unit:'mm',format:'a4'});
      const pageWidth = pdf.internal.pageSize.getWidth(), pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 12, lineHeight = 5;
      let y = 18;
      pdf.setFont('helvetica','bold'); pdf.setFontSize(14);
      pdf.text(String(moduleName), margin, y); y += 8;
      pdf.setFont('helvetica','normal'); pdf.setFontSize(8);
      pdf.text('Menui Digital · ' + new Date().toLocaleString('id-ID'), margin, y); y += 8;
      const rows = table ? tableMatrix(table) : [['Informasi','Keterangan'],['Halaman',moduleName]];
      rows.forEach((row,index) => {
        const cells = row.map(value => pdf.splitTextToSize(String(value || '-'), Math.max(24,(pageWidth-margin*2)/Math.max(1,row.length)-4)));
        const height = Math.max(7,...cells.map(lines=>lines.length*lineHeight+2));
        if (y + height > pageHeight - margin) { pdf.addPage(); y = 16; }
        let x = margin;
        const cellWidth = (pageWidth-margin*2)/Math.max(1,row.length);
        row.forEach((_,col) => {
          if(index===0){pdf.setFillColor(232,239,243);pdf.rect(x,y-4,cellWidth,height,'F');}
          pdf.setDrawColor(185,198,205);pdf.rect(x,y-4,cellWidth,height);
          pdf.text(cells[col],x+2,y);
          x += cellWidth;
        });
        y += height;
      });
      pdf.save(fileBase(moduleName)+'-'+new Date().toISOString().slice(0,10)+'.pdf');
      status.textContent = 'PDF berhasil dibuat dari tabel yang sedang tampil.';
    });
    toolbar.querySelector('[data-md-export="print"]').addEventListener('click', () => {
      const table = activeTable(module);
      if (!table) { status.textContent = 'Tidak ada tabel pada halaman ini. Cetak halaman melalui menu browser.'; window.print(); return; }
      const w = window.open('','_blank');
      if (!w) { status.textContent = 'Izinkan pop-up untuk membuka halaman cetak.'; return; }
      w.document.write('<!doctype html><html lang="id"><meta charset="utf-8"><title>'+safe(moduleName)+'</title><style>body{font:12px Arial;padding:20px;color:#172b35}h2{margin:0 0 8px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #888;padding:6px;text-align:left}th{background:#eee} @media print{button{display:none}}</style><h2>'+safe(moduleName)+'</h2><p>Menui Digital · '+new Date().toLocaleString('id-ID')+'</p>'+table.outerHTML+'<script>window.onload=()=>window.print()<\\/script></html>');
      w.document.close(); status.textContent = 'Halaman cetak dibuka. Pilih “Simpan sebagai PDF” pada dialog cetak.';
    });
    toolbar.querySelector('input[type="file"]').addEventListener('change', async event => {
      const file = event.target.files?.[0]; if (!file) return;
      const button = toolbar.querySelector('.md-document-tools__upload');
      button.style.pointerEvents = 'none'; status.textContent = 'Memeriksa dan mengunggah berkas...';
      let path = null;
      try {
        if (!ctx.db || !ctx.user?.id || !ctx.profile) throw new Error('Sesi akun belum siap. Silakan muat ulang halaman.');
        if (file.size < 1 || file.size > 20 * 1024 * 1024) throw new Error('Ukuran berkas harus di bawah 20 MB.');
        const ext = (file.name.split('.').pop() || '').toLowerCase();
        if (!Object.prototype.hasOwnProperty.call(MIME, ext)) throw new Error('Format berkas tidak didukung.');
        if (file.type && file.type !== MIME[ext]) throw new Error('Tipe berkas tidak cocok dengan ekstensi.');
        const target = targetFor(ctx);
        const clean = file.name.replace(/[^a-zA-Z0-9._-]/g,'_').slice(-110);
        path = ctx.user.id + '/' + crypto.randomUUID() + '-' + clean;
        const upload = await ctx.db.storage.from('office-archives').upload(path,file,{cacheControl:'3600',upsert:false,contentType:file.type || MIME[ext]});
        if (upload.error) throw upload.error;
        const {error} = await ctx.db.rpc('office_archive_create_document',{
          p_title: moduleName + ' - ' + file.name,
          p_category: moduleName,
          p_description: 'Unggahan dari halaman ' + moduleName,
          p_target_type: target.type,
          p_target_name: target.name,
          p_file_path: path,
          p_file_name: file.name,
          p_mime_type: file.type || MIME[ext],
          p_file_size: file.size
        });
        if (error) { await ctx.db.storage.from('office-archives').remove([path]); path=null; throw error; }
        status.textContent = 'Berkas berhasil disimpan di Arsip Digital privat. Buka menu Arsip Digital untuk melihat dan mengunduhnya.';
      } catch (err) {
        status.textContent = 'Unggah gagal: ' + (err?.message || 'Periksa hak akses arsip dan koneksi.');
      } finally { button.style.pointerEvents = ''; event.target.value = ''; }
    });
  }
  function init(ctx) {
    if (!ctx?.profile || !ctx?.db || !ctx?.user) return false;
    document.querySelectorAll('.module').forEach(module => makeToolbar(module,ctx));
    return true;
  }
  global.MenuiDocumentTools = Object.freeze({init});
})(window);
