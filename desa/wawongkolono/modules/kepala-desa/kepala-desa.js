(function(){
  'use strict';
  let activeVillageName='Wawongkolono';
  let activeVillageSlug='wawongkolono';
  const groups=[
    {title:'A. Kepemimpinan, Keputusan dan Pembinaan',description:'Kepala Desa memimpin penyelenggaraan pemerintahan desa, menetapkan keputusan sesuai kewenangan, membina perangkat, serta mengendalikan tindak lanjut.',items:[
      ['tasks','Pusat Arahan, Penugasan & Evaluasi Hasil','Buat tugas untuk perangkat, tetapkan tenggat, pantau laporan, lalu setujui atau kembalikan untuk perbaikan','✓'],
      ['agendas','Agenda Pemerintahan Desa','Pantau jadwal rapat, kunjungan, kegiatan, peserta, dan status agenda','▦'],
      ['officeAttendance','Pemantauan Kehadiran Aparatur','Pantau rekap kehadiran dan tindak lanjut kedisiplinan; koreksi data dilakukan petugas berwenang','◷'],
      ['activities','Kegiatan Pemerintahan Desa','Pantau pelaksanaan kegiatan, penanggung jawab, kendala, dan hasil','◉']
    ]},
    {title:'B. Pelayanan, Administrasi dan Perlindungan Warga',description:'Kepala Desa mengawasi mutu pelayanan dan mengambil keputusan pada tahap yang menjadi kewenangannya. Pencatatan teknis tetap dilakukan petugas.',items:[
      ['residents','Ringkasan Data Penduduk','Tinjau statistik dan laporan kependudukan tanpa membuka data identitas yang dibatasi','♧'],
      ['households','Ringkasan Keluarga','Pantau rekap keluarga sesuai hak akses; nomor KK tidak ditampilkan pada ruang ini','⌂'],
      ['mutations','Pengawasan Mutasi Penduduk','Tinjau usulan penduduk masuk/keluar dan status verifikasi petugas','↔'],
      ['letters','Persetujuan Pelayanan Surat','Periksa surat yang sudah diverifikasi Sekretaris Desa; setujui atau kembalikan dengan catatan','✉'],
      ['correspondence','Surat Masuk, Keluar & Disposisi','Baca surat dinas, beri disposisi, tentukan penerima dan tenggat tindak lanjut','▤'],
      ['serviceMonitor','Pengawasan Pelayanan Masyarakat','Pantau jumlah permohonan, waktu penyelesaian, keluhan, dan hambatan layanan','▥'],
      ['fieldReports','Laporan Dusun & Lingkungan','Tinjau laporan Kepala Dusun, kondisi warga, kebutuhan wilayah, dan tindak lanjut','⚑']
    ]},
    {title:'C. Pembangunan Desa dan Pengawasan Keuangan',description:'Kepala Desa mengarahkan dan mengawasi pembangunan serta pelaksanaan APB Desa. Pembukuan dan pencatatan transaksi tetap menjadi tugas pelaksana/bendahara sesuai ketentuan.',items:[
      ['programMonitor','Rencana & Progres Pembangunan','Pantau kegiatan, lokasi, target, penanggung jawab, progres, dan kendala','◈'],
      ['programFinance','Realisasi Program Pembangunan','Tinjau ringkasan rencana dan realisasi kegiatan; jangan menggantikan pembukuan Bendahara','▤'],
      ['programEvidence','Dokumentasi Pembangunan','Periksa foto, dokumen, berita acara, dan bukti kemajuan/penyelesaian','▧'],
      ['finance','Pengawasan APB Desa','Tinjau ringkasan anggaran, pengajuan, realisasi, dan catatan pemeriksaan sesuai hak akses','▥']
    ]},
    {title:'D. Pelaporan dan Dokumen Pemerintahan',description:'Kepala Desa meninjau laporan penyelenggaraan pemerintahan dan memastikan dokumen resmi tersimpan serta dapat dipertanggungjawabkan.',items:[
      ['reports','Laporan Penyelenggaraan Pemerintahan Desa','Tinjau capaian, masalah, tindak lanjut, dan laporan pertanggungjawaban','▧'],
      ['archive','Arsip, Keputusan & Dokumen Resmi','Telusuri keputusan dan dokumen yang boleh diakses; jaga jejak versi dan persetujuan','▤'],
      ['circulars','Surat Edaran & Instruksi Kecamatan','Baca instruksi resmi dari Kecamatan dan pantau tindak lanjutnya','✉']
    ]}
  ];
  const flow=[
    ['1','Terima informasi','Laporan warga, dusun, perangkat, surat masuk, atau agenda pemerintahan.'],
    ['2','Tinjau dan tentukan kewenangan','Periksa kelengkapan, urgensi, dasar keputusan, dan pihak yang bertanggung jawab.'],
    ['3','Buat arahan atau keputusan','Tentukan petugas, keluaran yang diminta, tenggat, dan instruksi tertulis.'],
    ['4','Petugas melaksanakan','Sekdes, Operator, Bendahara, atau Kepala Dusun mengerjakan sesuai tupoksi masing-masing.'],
    ['5','Periksa hasil dan bukti','Tinjau laporan, dokumen, foto, berita acara, dan catatan kendala.'],
    ['6','Setujui atau kembalikan','Berikan persetujuan, minta perbaikan, atau tetapkan tindak lanjut berikutnya.'],
    ['7','Arsipkan dan laporkan','Simpan keputusan serta riwayat; siapkan PDF, cetak, Excel, atau Word sesuai jenis dokumen.']
  ];

  function renderTaskCommandCenter(root,options){
    const db=options.db,profile=options.profile,user=options.user;
    const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const canManage=profile?.scope_type==='desa'&&profile?.role==='kepala_desa';
    root.innerHTML='<button type="button" class="secondary md-kades-back" data-task-back>← Kembali ke Ruang Kepala Desa</button>'+
      '<header class="md-kades-head"><div class="md-kades-icon" aria-hidden="true">✓</div><div><span class="pill">PUSAT KENDALI TUGAS · '+activeVillageName.toUpperCase()+'</span><h2>Pusat Arahan, Penugasan & Evaluasi Hasil</h2><p>Terbitkan arahan, tetapkan pelaksana dan tenggat, pantau laporan, lalu putuskan hasil pekerjaan.</p></div></header>'+
      '<section class="md-task-panel"><h3>Alur tindak lanjut</h3><div class="md-task-flow"><span>1. Arahan</span><span>2. Penugasan</span><span>3. Pelaksanaan</span><span>4. Laporan</span><span>5. Evaluasi</span><span>6. Selesai / Perbaikan</span></div></section>'+
      (canManage?'<section class="md-task-panel"><h3>Buat arahan dan penugasan baru</h3><form id="mdTaskCreate"><label>Judul arahan / pekerjaan</label><input id="mdTaskTitle" maxlength="180" required placeholder="Contoh: Siapkan laporan kegiatan bulanan"><label>Isi arahan dan hasil yang harus diserahkan</label><textarea id="mdTaskDescription" maxlength="5000" required placeholder="Tuliskan instruksi, keluaran yang diminta, dan ketentuan pelaksanaan"></textarea><label>Petugas pelaksana</label><select id="mdTaskAssignee" required><option value="">Memuat perangkat desa...</option></select><label>Batas waktu</label><input id="mdTaskDue" type="date"><button type="submit" id="mdTaskSubmit">Kirim Arahan</button><p class="md-task-message" id="mdTaskCreateMessage" role="status"></p></form></section>':'')+
      '<section class="md-task-panel"><div class="md-task-toolbar"><h3>Daftar penugasan dan evaluasi</h3><button type="button" class="secondary" id="mdTaskRefresh">Muat ulang</button></div><div class="md-task-exports"><button type="button" class="secondary" id="mdTaskPrint">Cetak / Simpan PDF</button><button type="button" class="secondary" id="mdTaskExcel">Unduh Excel</button><button type="button" class="secondary" id="mdTaskWord">Unduh Word</button></div><label>Filter status</label><select id="mdTaskFilter"><option value="">Semua status</option><option>Belum Dikerjakan</option><option>Sedang Dikerjakan</option><option>Menunggu Pemeriksaan</option><option>Perlu Perbaikan</option><option>Selesai</option></select><div id="mdTaskStats" class="md-task-stats"></div><p class="md-task-message" id="mdTaskMessage" role="status">Memuat data penugasan...</p><div id="mdTaskList"></div></section>'+
      '<p class="md-task-boundary"><b>Batas kewenangan:</b> Kepala Desa menerbitkan arahan dan memeriksa hasil. Petugas hanya memperbarui tugas yang ditujukan kepadanya. Catatan laporan disimpan pada data tugas; lampiran berkas belum termasuk pada tabel tugas yang tersedia.</p>';
    root.querySelector('[data-task-back]').onclick=()=>mount(options);
    const assignee=root.querySelector('#mdTaskAssignee');
    if(assignee){
      db.rpc('office_list_task_assignees').then(({data,error})=>{
        if(error){assignee.innerHTML='<option value="">Daftar perangkat tidak tersedia</option>';root.querySelector('#mdTaskCreateMessage').textContent=error.message;return;}
        assignee.innerHTML='<option value="">Pilih perangkat</option>'+(data||[]).map(x=>'<option value="'+esc(x.user_id)+'" data-name="'+esc(x.full_name)+'" data-role="'+esc(x.role)+'">'+esc(x.full_name)+' — '+esc(x.role)+'</option>').join('');
      });
      root.querySelector('#mdTaskCreate').onsubmit=async e=>{
        e.preventDefault();const btn=root.querySelector('#mdTaskSubmit'),opt=assignee.selectedOptions[0],msg=root.querySelector('#mdTaskCreateMessage');btn.disabled=true;
        try{
          if(!opt?.value)throw new Error('Pilih petugas pelaksana.');
          const payload={title:root.querySelector('#mdTaskTitle').value.trim(),description:root.querySelector('#mdTaskDescription').value.trim(),assigned_to:opt.value,assigned_name:opt.dataset.name,assigned_role:opt.dataset.role,created_by:user.id,creator_name:profile.full_name||profile.username||'Kepala Desa',due_date:root.querySelector('#mdTaskDue').value||null};
          const {error}=await db.from('office_tasks').insert(payload);if(error)throw error;
          msg.textContent='Arahan berhasil dikirim kepada '+payload.assigned_name+'.';root.querySelector('#mdTaskCreate').reset();await load();
        }catch(err){msg.textContent='Gagal menyimpan arahan: '+err.message;}finally{btn.disabled=false;}
      };
    }
    let exportRows=[];
    function taskExportTable(rows){
      const head=['No','Judul Arahan','Isi Arahan','Pelaksana','Jabatan','Pemberi Arahan','Tanggal Arahan','Batas Waktu','Status','Laporan Perkembangan','Catatan Evaluasi'];
      const body=rows.map((x,i)=>[i+1,x.title,x.description,x.assigned_name,x.assigned_role,x.creator_name,new Date(x.created_at).toLocaleDateString('id-ID'),x.due_date||'-',x.status,x.progress_note||'-',x.review_note||'-']);
      return [head,...body];
    }
    function taskDocumentHtml(rows){
      const table=taskExportTable(rows),escCell=v=>esc(v).replace(/\\n/g,'<br>');
      return '<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Rekap Arahan dan Penugasan Desa '+activeVillageName+'</title><style>body{font:11pt Arial,sans-serif;margin:24px;color:#222}h1,h2,p{text-align:center;margin:5px}h1{font-size:16pt}h2{font-size:13pt;margin-bottom:18px}.meta{font-size:9pt;color:#555;margin:12px 0 18px}table{border-collapse:collapse;width:100%;font-size:8pt}th,td{border:1px solid #777;padding:5px;vertical-align:top;text-align:left}th{background:#eee} @media print{body{margin:12mm}tr{break-inside:avoid}}</style></head><body><h1>PEMERINTAH DESA '+activeVillageName.toUpperCase()+'</h1><h2>REKAPITULASI ARAHAN, PENUGASAN DAN EVALUASI HASIL</h2><p class="meta">Dicetak: '+new Date().toLocaleString('id-ID')+' · Jumlah: '+rows.length+' penugasan</p><table><thead><tr>'+table[0].map(v=>'<th>'+escCell(v)+'</th>').join('')+'</tr></thead><tbody>'+table.slice(1).map(row=>'<tr>'+row.map(v=>'<td>'+escCell(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table><p class="meta">Dokumen rekapitulasi internal. Gunakan sesuai hak akses dan tata naskah dinas yang berlaku.</p></body></html>';
    }
    function printTaskReport(){
      const w=window.open('','_blank','width=1100,height=800');if(!w){root.querySelector('#mdTaskMessage').textContent='Izinkan pop-up untuk membuka cetak/PDF.';return;}
      w.document.open();w.document.write(taskDocumentHtml(exportRows));w.document.close();w.onload=()=>w.print();
    }
    function downloadTaskWord(){
      const blob=new Blob(['\\ufeff',taskDocumentHtml(exportRows)],{type:'application/msword;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='rekap-arahan-penugasan-'+activeVillageSlug+'-'+new Date().toISOString().slice(0,10)+'.doc';document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);
    }
    function downloadTaskExcel(){
      if(!window.XLSX){root.querySelector('#mdTaskMessage').textContent='Pustaka Excel belum tersedia. Muat ulang halaman atau hubungi administrator.';return;}
      const wb=XLSX.utils.book_new(),sheet=XLSX.utils.aoa_to_sheet(taskExportTable(exportRows));sheet['!cols']=[{wch:6},{wch:30},{wch:45},{wch:24},{wch:20},{wch:24},{wch:16},{wch:16},{wch:22},{wch:45},{wch:45}];XLSX.utils.book_append_sheet(wb,sheet,'Rekap Penugasan');XLSX.writeFile(wb,'rekap-arahan-penugasan-'+activeVillageSlug+'-'+new Date().toISOString().slice(0,10)+'.xlsx');
    }
    root.querySelector('#mdTaskPrint').onclick=printTaskReport;root.querySelector('#mdTaskExcel').onclick=downloadTaskExcel;root.querySelector('#mdTaskWord').onclick=downloadTaskWord;
    async function load(){
      const box=root.querySelector('#mdTaskList'),msg=root.querySelector('#mdTaskMessage');msg.textContent='Memuat data...';
      const {data,error}=await db.from('office_tasks').select('id,title,description,assigned_to,assigned_name,assigned_role,created_by,creator_name,due_date,status,progress_note,review_note,reviewed_at,completed_at,created_at').order('created_at',{ascending:false}).limit(200);
      if(error){msg.textContent='Gagal memuat penugasan: '+error.message;box.innerHTML='';return;}
      const all=data||[],filter=root.querySelector('#mdTaskFilter').value,rows=filter?all.filter(x=>x.status===filter):all;exportRows=rows;
      const statuses=['Belum Dikerjakan','Sedang Dikerjakan','Menunggu Pemeriksaan','Perlu Perbaikan','Selesai'];
      root.querySelector('#mdTaskStats').innerHTML=[['Total',all.length],...statuses.map(s=>[s,all.filter(x=>x.status===s).length])].map(x=>'<div><b>'+x[1]+'</b><span>'+esc(x[0])+'</span></div>').join('');
      msg.textContent=rows.length+' penugasan ditampilkan.';
      box.innerHTML=rows.map(x=>{
        const mine=x.assigned_to===user.id,late=x.due_date&&x.due_date<new Date().toISOString().slice(0,10)&&x.status!=='Selesai';
        let action='';
        if(mine&&['Belum Dikerjakan','Sedang Dikerjakan','Perlu Perbaikan'].includes(x.status)){
          const opts=x.status==='Belum Dikerjakan'?['Sedang Dikerjakan']:['Sedang Dikerjakan','Menunggu Pemeriksaan'];
          action='<div class="md-task-action"><label>Status pekerjaan</label><select data-progress-status="'+x.id+'">'+opts.map(v=>'<option>'+v+'</option>').join('')+'</select><label>Laporan perkembangan / hasil (wajib saat diajukan untuk pemeriksaan)</label><textarea data-progress-note="'+x.id+'" maxlength="3000">'+esc(x.progress_note||'')+'</textarea><button type="button" data-progress="'+x.id+'">Kirim pembaruan</button></div>';
        }else if(canManage&&x.status==='Menunggu Pemeriksaan'){
          action='<div class="md-task-action"><label>Catatan evaluasi Kepala Desa (wajib)</label><textarea data-review-note="'+x.id+'" maxlength="3000" placeholder="Catat hasil pemeriksaan atau bagian yang harus diperbaiki"></textarea><div class="md-task-toolbar"><button type="button" data-review="'+x.id+'" data-decision="Selesai">Setujui & selesaikan</button><button type="button" class="secondary" data-review="'+x.id+'" data-decision="Perlu Perbaikan">Kembalikan untuk perbaikan</button></div></div>';
        }
        return '<article class="md-task-card"><div class="md-task-toolbar"><strong>'+esc(x.title)+'</strong><span class="pill">'+esc(x.status)+'</span></div><p>'+esc(x.description)+'</p><small>Pelaksana: '+esc(x.assigned_name)+' · '+esc(x.assigned_role)+'</small><br><small>Pemberi arahan: '+esc(x.creator_name)+' · '+new Date(x.created_at).toLocaleDateString('id-ID')+'</small><br><small>Batas waktu: '+esc(x.due_date||'Tidak ditentukan')+(late?' · TERLAMBAT':'')+'</small>'+(x.progress_note?'<p><b>Laporan pelaksana:</b><br>'+esc(x.progress_note)+'</p>':'')+(x.review_note?'<p><b>Catatan evaluasi:</b><br>'+esc(x.review_note)+'</p>':'')+action+'</article>';
      }).join('')||'<p class="md-task-empty">Belum ada penugasan pada status ini.</p>';
      box.querySelectorAll('[data-progress]').forEach(btn=>btn.onclick=async()=>{
        btn.disabled=true;const id=btn.dataset.progress,status=box.querySelector('[data-progress-status="'+id+'"]').value,note=box.querySelector('[data-progress-note="'+id+'"]').value;
        const {error}=await db.rpc('office_update_task_progress',{p_id:id,p_status:status,p_note:note});
        if(error)msg.textContent='Gagal mengirim pembaruan: '+error.message;else await load();btn.disabled=false;
      });
      box.querySelectorAll('[data-review]').forEach(btn=>btn.onclick=async()=>{
        const id=btn.dataset.review,note=box.querySelector('[data-review-note="'+id+'"]').value.trim();
        if(note.length<3){msg.textContent='Catatan evaluasi minimal 3 karakter.';return;}
        if(!confirm(btn.dataset.decision==='Selesai'?'Setujui dan selesaikan penugasan ini?':'Kembalikan penugasan untuk perbaikan?'))return;
        btn.disabled=true;const {error}=await db.rpc('district_review_staff_task',{p_id:id,p_status:btn.dataset.decision,p_note:note});
        if(error)msg.textContent='Evaluasi gagal disimpan: '+error.message;else await load();btn.disabled=false;
      });
    }
    root.querySelector('#mdTaskRefresh').onclick=load;root.querySelector('#mdTaskFilter').onchange=load;load();
  }


  async function renderAttendanceMonitor(root,options){
    const db=options.db,profile=options.profile;
    const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    if(profile?.scope_type!=='desa'||profile?.role!=='kepala_desa'){
      root.innerHTML='<p class="md-att-msg">Akses pemantauan hanya tersedia untuk Kepala Desa pada desa penugasannya.</p><button type="button" class="secondary" data-att-back>← Kembali</button>';
      root.querySelector('[data-att-back]').onclick=()=>mount(options);
      return;
    }
    const roleNames={kepala_desa:'Kepala Desa',sekretaris_desa:'Sekretaris Desa',operator_desa:'Operator Desa',bendahara_desa:'Bendahara Desa',bpd:'BPD',kepala_dusun:'Kepala Dusun',kaur_desa:'Kaur Desa',kasi_desa:'Kasi Desa',staf_desa:'Staf Desa',rt_rw:'Ketua RT/RW'};
    const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Makassar',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
    const defaultMonth=today.slice(0,7);
    root.innerHTML='<button type="button" class="secondary md-kades-back" data-att-back>← Kembali ke Ruang Kepala Desa</button>'+
      '<header class="md-kades-head"><div class="md-kades-icon" aria-hidden="true">◷</div><div><span class="pill">PEMANTAUAN INTERNAL · '+activeVillageName.toUpperCase()+'</span><h2>Pemantauan Kehadiran Aparatur Desa</h2><p>Rekap kehadiran seluruh aparatur aktif Desa '+activeVillageName+' berdasarkan catatan absensi yang tersimpan.</p></div></header>'+
      '<section class="md-task-panel md-att-panel"><div class="md-att-toolbar"><div><label for="mdAttMonth">Periode laporan</label><input id="mdAttMonth" type="month" value="'+defaultMonth+'"></div><button type="button" id="mdAttRefresh">Muat ulang rekap</button><button type="button" class="secondary" id="mdAttPrint">Cetak / Simpan PDF</button><button type="button" class="secondary" id="mdAttCsv">Unduh CSV / Excel</button></div><p id="mdAttMessage" class="md-task-message" role="status">Menyiapkan rekap...</p><div id="mdAttStats" class="md-task-stats"></div><h3>Rekap per Aparatur</h3><div class="md-att-table"><table><thead><tr><th>Nama Aparatur</th><th>Jabatan</th><th>Hari Hadir</th><th>Absen Pulang</th><th>Belum Pulang</th><th>Catatan Terakhir</th></tr></thead><tbody id="mdAttRows"><tr><td colspan="6">Memuat data...</td></tr></tbody></table></div><h3 style="margin-top:22px">Riwayat Absensi Periode Ini</h3><div class="md-att-table"><table><thead><tr><th>Tanggal</th><th>Nama Aparatur</th><th>Masuk</th><th>Pulang</th><th>Status</th></tr></thead><tbody id="mdAttDailyRows"><tr><td colspan="5">Memuat data...</td></tr></tbody></table></div><p class="md-att-note">Catatan: hari tanpa catatan absensi tidak otomatis berarti pegawai mangkir. Periksa pengajuan izin, sakit, cuti, dinas luar, atau tugas lapangan sebelum mengambil keputusan.</p></section>';
    root.querySelector('[data-att-back]').onclick=()=>mount(options);
    let exportData={label:'',rows:[],daily:[]};
    const load=async()=>{
      const month=root.querySelector('#mdAttMonth').value||defaultMonth;
      const parts=month.split('-').map(Number);
      if(!parts[0]||!parts[1]){root.querySelector('#mdAttMessage').textContent='Pilih periode bulan yang benar.';return;}
      const start=month+'-01',end=new Date(Date.UTC(parts[0],parts[1],1)).toISOString().slice(0,10);
      const msg=root.querySelector('#mdAttMessage'),rowsHost=root.querySelector('#mdAttRows'),dailyHost=root.querySelector('#mdAttDailyRows');
      msg.textContent='Memuat data aparatur dan absensi...';
      rowsHost.innerHTML='<tr><td colspan="6">Memuat...</td></tr>';dailyHost.innerHTML='<tr><td colspan="5">Memuat...</td></tr>';
      try{
        const {data:staff,error:staffError}=await db.from('office_staff').select('user_id,full_name,role').eq('village_id',profile.village_id).eq('scope_type','desa').eq('is_active',true).order('full_name');
        if(staffError)throw staffError;
        const people=staff||[],ids=people.map(x=>x.user_id).filter(Boolean);
        let records=[];
        if(ids.length){
          const {data,error}=await db.from('office_attendance_records').select('id,employee_user_id,work_date,check_in_at,check_out_at').in('employee_user_id',ids).gte('work_date',start).lt('work_date',end).order('work_date',{ascending:false}).limit(3000);
          if(error)throw error;
          records=data||[];
        }
        const fmtTime=v=>v?new Date(v).toLocaleTimeString('id-ID',{timeZone:'Asia/Makassar',hour:'2-digit',minute:'2-digit'}):'—';
        const summaries=people.map(person=>{
          const own=records.filter(r=>r.employee_user_id===person.user_id);
          const days=new Set(own.filter(r=>r.check_in_at).map(r=>r.work_date));
          const outs=own.filter(r=>r.check_out_at).length;
          const pending=own.filter(r=>r.check_in_at&&!r.check_out_at).length;
          const latest=own[0];
          return {name:person.full_name||'Nama belum diisi',role:roleNames[person.role]||person.role,days:days.size,outs,pending,last:latest?latest.work_date+' · '+fmtTime(latest.check_in_at):'Belum ada catatan',user_id:person.user_id};
        });
        const uniquePresent=new Set(records.filter(r=>r.check_in_at).map(r=>r.employee_user_id)).size;
        const checkouts=records.filter(r=>r.check_out_at).length;
        const incomplete=records.filter(r=>r.check_in_at&&!r.check_out_at).length;
        const label='Rekap '+new Date(Date.UTC(parts[0],parts[1]-1,1)).toLocaleDateString('id-ID',{month:'long',year:'numeric',timeZone:'UTC'});
        root.querySelector('#mdAttStats').innerHTML=[['Aparatur Aktif',people.length],['Aparatur Hadir',uniquePresent],['Catatan Pulang',checkouts],['Belum Absen Pulang',incomplete],['Total Catatan',records.length]].map(x=>'<div><b>'+x[1]+'</b><span>'+x[0]+'</span></div>').join('');
        rowsHost.innerHTML=summaries.map(x=>'<tr><td>'+esc(x.name)+'</td><td>'+esc(x.role)+'</td><td>'+x.days+'</td><td>'+x.outs+'</td><td>'+x.pending+'</td><td>'+esc(x.last)+'</td></tr>').join('')||'<tr><td colspan="6">Belum ada aparatur aktif pada penugasan desa ini.</td></tr>';
        const nameById=Object.fromEntries(people.map(x=>[x.user_id,x.full_name||'Nama belum diisi']));
        const daily=records.map(r=>({date:r.work_date,name:nameById[r.employee_user_id]||'Aparatur',in:fmtTime(r.check_in_at),out:fmtTime(r.check_out_at),status:r.check_in_at?(r.check_out_at?'Masuk dan pulang':'Sudah masuk · belum pulang'):'Tidak ada catatan masuk'}));
        dailyHost.innerHTML=daily.map(x=>'<tr><td>'+esc(x.date)+'</td><td>'+esc(x.name)+'</td><td>'+esc(x.in)+'</td><td>'+esc(x.out)+'</td><td>'+esc(x.status)+'</td></tr>').join('')||'<tr><td colspan="5">Belum ada catatan absensi pada periode ini.</td></tr>';
        exportData={label,rows:summaries,daily};
        msg.textContent=label+' berhasil dimuat. '+people.length+' aparatur aktif · '+records.length+' catatan absensi.';
      }catch(error){
        msg.textContent='Rekap tidak dapat dimuat: '+(error?.message||String(error));
        rowsHost.innerHTML='<tr><td colspan="6">'+esc(error?.message||'Kesalahan pemuatan data')+'</td></tr>';
        dailyHost.innerHTML='<tr><td colspan="5">Data belum tersedia.</td></tr>';
      }
    };
    root.querySelector('#mdAttRefresh').onclick=load;
    root.querySelector('#mdAttMonth').onchange=load;
    root.querySelector('#mdAttPrint').onclick=()=>{
      if(!exportData.label){root.querySelector('#mdAttMessage').textContent='Muat rekap terlebih dahulu.';return;}
      const w=window.open('','_blank','width=1000,height=800');if(!w){root.querySelector('#mdAttMessage').textContent='Izinkan pop-up untuk mencetak laporan.';return;}
      const table=(head,rows)=>'<table><thead><tr>'+head.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
      w.document.write('<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Rekap Kehadiran Aparatur Desa '+activeVillageName+'</title><style>body{font:12px Arial;padding:24px;color:#222}h1,h2{text-align:center}table{width:100%;border-collapse:collapse;margin:12px 0 22px}th,td{border:1px solid #888;padding:7px;text-align:left}th{background:#eee}</style></head><body><h1>PEMERINTAH DESA '+activeVillageName.toUpperCase()+'</h1><h2>REKAP KEHADIRAN APARATUR</h2><p>'+esc(exportData.label)+'</p>'+table(['Nama','Jabatan','Hari Hadir','Absen Pulang','Belum Pulang','Catatan Terakhir'],exportData.rows.map(x=>[x.name,x.role,x.days,x.outs,x.pending,x.last]))+'<h2>Riwayat Absensi</h2>'+table(['Tanggal','Nama','Masuk','Pulang','Status'],exportData.daily.map(x=>[x.date,x.name,x.in,x.out,x.status]))+'<p>Hari tanpa catatan tidak otomatis berarti mangkir. Periksa izin dan penugasan lapangan.</p><script>window.onload=()=>window.print();<\\/script></body></html>');
      w.document.close();
    };
    root.querySelector('#mdAttCsv').onclick=()=>{
      if(!exportData.label){root.querySelector('#mdAttMessage').textContent='Muat rekap terlebih dahulu.';return;}
      const quote=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
      const lines=[['Nama Aparatur','Jabatan','Hari Hadir','Absen Pulang','Belum Pulang','Catatan Terakhir'],...exportData.rows.map(x=>[x.name,x.role,x.days,x.outs,x.pending,x.last]),[],['Tanggal','Nama Aparatur','Masuk','Pulang','Status'],...exportData.daily.map(x=>[x.date,x.name,x.in,x.out,x.status])];
      const blob=new Blob(['\ufeff'+lines.map(row=>row.map(quote).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'});
      const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='rekap-absensi-aparatur-'+activeVillageSlug+'-'+(root.querySelector('#mdAttMonth').value||defaultMonth)+'.csv';document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);
    };
    await load();
  }

  function renderVillageAgenda(root,options){
    const db=options.db,profile=options.profile,user=options.user;
    const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const canManage=profile?.scope_type==='desa'&&['kepala_desa','sekretaris_desa'].includes(profile?.role);
    let agendas=[],selected=null,participants=[],report=null;
    const fmt=v=>v?new Date(v).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'}):'-';
    const msg=(id,t)=>{const e=root.querySelector('#'+id);if(e)e.textContent=t;};
    root.innerHTML='<button type="button" class="secondary md-kades-back" data-agenda-back>← Kembali ke Ruang Kepala Desa</button>'+
      '<header class="md-kades-head"><div class="md-kades-icon">▦</div><div><span class="pill">AGENDA RESMI · DESA '+esc(activeVillageName).toUpperCase()+'</span><h2>Agenda Pemerintahan Desa</h2><p>Kelola jadwal, undangan, kehadiran, laporan kegiatan, evaluasi, dan arsip agenda.</p></div></header>'+
      '<section class="md-agenda-panel"><h3>Alur agenda</h3><div class="md-agenda-flow"><span>1. Buat agenda</span><span>2. Undang peserta</span><span>3. Catat hadir</span><span>4. Laporan kegiatan</span><span>5. Evaluasi</span><span>6. Arsip & unduh</span></div></section>'+
      (canManage?'<section class="md-agenda-panel"><h3>1. Buat agenda baru</h3><form id="mdAgendaCreate"><label>Nama / judul agenda</label><input id="mdAgendaTitle" maxlength="160" required placeholder="Contoh: Rapat koordinasi pemerintahan desa"><label>Uraian dan tujuan kegiatan</label><textarea id="mdAgendaDesc" maxlength="4000" required></textarea><div class="md-agenda-two"><div><label>Kategori</label><select id="mdAgendaCategory"><option>Rapat</option><option>Kunjungan Kerja</option><option>Kegiatan Desa</option><option>Kegiatan Dinas</option><option>Pelayanan Publik</option><option>Lainnya</option></select></div><div><label>Lokasi</label><input id="mdAgendaLocation" maxlength="200" placeholder="Balai Desa '+activeVillageName+'"></div></div><div class="md-agenda-two"><div><label>Mulai (WITA)</label><input id="mdAgendaStart" type="datetime-local" required></div><div><label>Selesai (WITA)</label><input id="mdAgendaEnd" type="datetime-local"></div></div><button type="submit" id="mdAgendaCreateBtn">Simpan agenda</button><p id="mdAgendaCreateMsg" class="md-agenda-msg" role="status"></p></form></section>':'')+
      '<section class="md-agenda-panel"><div class="md-agenda-toolbar"><h3>Daftar agenda desa</h3><button type="button" class="secondary" id="mdAgendaRefresh">Muat ulang</button></div><div id="mdAgendaList" class="md-agenda-list">Memuat agenda...</div></section>'+
      '<section class="md-agenda-panel" id="mdAgendaDetail" hidden><h3>2–6. Rincian, undangan, kehadiran & laporan</h3><div id="mdAgendaSelected"></div>'+
      (canManage?'<form id="mdAgendaParticipantForm" class="md-agenda-sub"><h4>Tambah peserta undangan</h4><label>Nama peserta / instansi</label><input id="mdAgendaParticipantName" maxlength="140" required><label>Jabatan / peran</label><input id="mdAgendaParticipantRole" maxlength="100" placeholder="Perangkat desa, BPD, Kepala Dusun, warga, dll."><button type="submit">Tambah peserta</button><p id="mdAgendaParticipantMsg" class="md-agenda-msg" role="status"></p></form>':'')+
      '<div id="mdAgendaParticipants"></div>'+
      (canManage?'<form id="mdAgendaReportForm" class="md-agenda-sub"><h4>Laporan hasil kegiatan & evaluasi</h4><label>Hasil / ringkasan kegiatan</label><textarea id="mdAgendaResult" maxlength="6000"></textarea><label>Evaluasi dan kendala</label><textarea id="mdAgendaEvaluation" maxlength="4000"></textarea><label>Tindak lanjut berikutnya</label><textarea id="mdAgendaFollowup" maxlength="4000"></textarea><label>Dokumentasi / berita acara (PDF, Word, Excel, atau foto)</label><input id="mdAgendaFile" type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.webp"><button type="submit" id="mdAgendaReportBtn">Simpan laporan & selesaikan agenda</button><p id="mdAgendaReportMsg" class="md-agenda-msg" role="status"></p></form>':'')+
      '<div id="mdAgendaReportView"></div><div class="md-agenda-exports"><button type="button" class="secondary" id="mdAgendaPrint">Cetak / Simpan PDF</button><button type="button" class="secondary" id="mdAgendaExcel">Unduh Excel</button><button type="button" class="secondary" id="mdAgendaWord">Unduh Word (.doc)</button></div></section>'+
      '<p class="md-agenda-boundary">Undangan pada tahap ini dicatat status pengirimannya di aplikasi. Pengiriman WhatsApp/SMS/email otomatis belum diaktifkan. Dokumen disimpan pada bucket privat apabila izin unggah tersedia. Ekspor Word saat ini berupa .doc kompatibel Microsoft Word, bukan .docx.</p>';
    root.querySelector('[data-agenda-back]').onclick=()=>mount(options);
    const selectedBox=root.querySelector('#mdAgendaSelected'),detail=root.querySelector('#mdAgendaDetail');
    const createForm=root.querySelector('#mdAgendaCreate');
    if(createForm){
      createForm.onsubmit=async e=>{
        e.preventDefault();
        const btn=root.querySelector('#mdAgendaCreateBtn'),status=root.querySelector('#mdAgendaCreateMsg');
        btn.disabled=true;status.textContent='Menyimpan agenda...';
        try{
          const title=root.querySelector('#mdAgendaTitle').value.trim();
          const description=root.querySelector('#mdAgendaDesc').value.trim();
          const startValue=root.querySelector('#mdAgendaStart').value;
          const endValue=root.querySelector('#mdAgendaEnd').value;
          if(title.length<5||description.length<5)throw new Error('Judul dan uraian minimal 5 karakter.');
          if(!startValue)throw new Error('Tanggal dan waktu mulai wajib diisi.');
          const startAt=new Date(startValue),endAt=endValue?new Date(endValue):null;
          if(Number.isNaN(startAt.getTime())||(endAt&&Number.isNaN(endAt.getTime())))throw new Error('Tanggal atau waktu tidak valid.');
          if(endAt&&endAt<startAt)throw new Error('Waktu selesai tidak boleh lebih awal dari waktu mulai.');
          const {data,error}=await db.rpc('office_village_agenda_create',{
            p_title:title,p_description:description,
            p_category:root.querySelector('#mdAgendaCategory').value,
            p_start_at:startAt.toISOString(),p_end_at:endAt?endAt.toISOString():null,
            p_location:root.querySelector('#mdAgendaLocation').value.trim()
          });
          if(error)throw error;
          if(!data)throw new Error('Server tidak mengembalikan ID agenda.');
          createForm.reset();
          status.textContent='Agenda berhasil disimpan. Pilih agenda pada daftar untuk mengelola undangan.';
          await load();await openAgenda(data);
        }catch(err){status.textContent='Gagal menyimpan agenda: '+(err?.message||'Kesalahan tidak diketahui.');}
        finally{btn.disabled=false;}
      };
    }
    async function load(){
      const box=root.querySelector('#mdAgendaList');box.textContent='Memuat agenda...';
      const {data,error}=await db.rpc('office_village_agenda_list');
      if(error){box.textContent='Agenda belum dapat dimuat: '+error.message;return;}
      agendas=data||[];
      box.innerHTML=agendas.map(a=>'<button type="button" class="md-agenda-card" data-agenda-open="'+a.id+'"><strong>'+esc(a.title)+'</strong><span class="pill">'+esc(a.status)+'</span><small>'+fmt(a.start_at)+' · '+esc(a.location||'Lokasi belum ditentukan')+'</small><small>'+esc(a.category)+' · '+esc(a.created_by_name)+'</small></button>').join('')||'<p class="md-agenda-empty">Belum ada agenda. Buat agenda pertama pada formulir di atas.</p>';
      box.querySelectorAll('[data-agenda-open]').forEach(b=>b.onclick=()=>openAgenda(b.dataset.agendaOpen));
    }
    async function openAgenda(id){
      selected=agendas.find(a=>a.id===id);if(!selected)return;
      detail.hidden=false;
      selectedBox.innerHTML='<h4>'+esc(selected.title)+'</h4><p>'+esc(selected.description)+'</p><p><b>Waktu:</b> '+fmt(selected.start_at)+' – '+fmt(selected.end_at)+'<br><b>Lokasi:</b> '+esc(selected.location||'-')+'<br><b>Status:</b> '+esc(selected.status)+'</p>'+
        (canManage?'<div class="md-agenda-toolbar"><select id="mdAgendaStatus"><option>Dijadwalkan</option><option>Dikonfirmasi</option><option>Selesai</option><option>Dibatalkan</option></select><button type="button" id="mdAgendaStatusSave">Perbarui status</button></div>':'');
      if(canManage){root.querySelector('#mdAgendaStatus').value=selected.status;root.querySelector('#mdAgendaStatusSave').onclick=async()=>{const {error}=await db.rpc('office_village_agenda_update_status',{p_agenda_id:id,p_status:root.querySelector('#mdAgendaStatus').value,p_note:null});msg('mdAgendaReportMsg',error?'Gagal memperbarui status: '+error.message:'Status agenda diperbarui.');if(!error){await load();selected=agendas.find(a=>a.id===id)||selected;await openAgenda(id);}};}
      const [p,r]=await Promise.all([db.rpc('office_village_agenda_participants',{p_agenda_id:id}),db.rpc('office_village_agenda_report',{p_agenda_id:id})]);
      if(p.error){msg('mdAgendaParticipantMsg','Gagal memuat peserta: '+p.error.message);return;}participants=p.data||[];report=r.data?.[0]||null;
      renderParticipants();renderReport();
      if(canManage){
        const form=root.querySelector('#mdAgendaParticipantForm');
        form.onsubmit=async e=>{e.preventDefault();const b=form.querySelector('button');b.disabled=true;const {error}=await db.rpc('office_village_agenda_add_participant',{p_agenda_id:id,p_name:root.querySelector('#mdAgendaParticipantName').value.trim(),p_role:root.querySelector('#mdAgendaParticipantRole').value.trim(),p_user_id:null});msg('mdAgendaParticipantMsg',error?'Gagal menambah peserta: '+error.message:'Peserta berhasil ditambahkan.');if(!error){form.reset();await openAgenda(id);}b.disabled=false;};
        const rf=root.querySelector('#mdAgendaReportForm');
        if(report){root.querySelector('#mdAgendaResult').value=report.result_summary||'';root.querySelector('#mdAgendaEvaluation').value=report.evaluation_note||'';root.querySelector('#mdAgendaFollowup').value=report.follow_up||'';}
        rf.onsubmit=async e=>{e.preventDefault();const btn=root.querySelector('#mdAgendaReportBtn');btn.disabled=true;let path=null,name=null;
          try{const file=root.querySelector('#mdAgendaFile').files[0];if(file){if(file.size>12*1024*1024)throw new Error('Ukuran lampiran maksimal 12 MB.');name=file.name;path=user.id+'/agenda/'+activeVillageSlug+'/'+id+'/'+Date.now()+'-'+file.name.replace(/[^a-zA-Z0-9._-]/g,'_');const up=await db.storage.from('office-archives').upload(path,file,{upsert:false,contentType:file.type||'application/octet-stream'});if(up.error)throw up.error;}
            const {error}=await db.rpc('office_village_agenda_save_report',{p_agenda_id:id,p_result:root.querySelector('#mdAgendaResult').value,p_evaluation:root.querySelector('#mdAgendaEvaluation').value,p_follow_up:root.querySelector('#mdAgendaFollowup').value,p_document_path:path||report?.document_path||null,p_document_name:name||report?.document_name||null});if(error)throw error;
            msg('mdAgendaReportMsg','Laporan tersimpan. Agenda ditandai selesai.');await load();await openAgenda(id);
          }catch(err){if(path){try{await db.storage.from('office-archives').remove([path]);}catch(cleanupError){console.warn('Pembersihan lampiran agenda gagal:',cleanupError);}}msg('mdAgendaReportMsg','Gagal menyimpan laporan: '+err.message);}finally{btn.disabled=false;}
        };
      }
    }
    function renderParticipants(){
      const box=root.querySelector('#mdAgendaParticipants');
      box.innerHTML='<h4>Daftar undangan & kehadiran ('+participants.length+')</h4>'+participants.map(p=>'<article class="md-agenda-person"><div><b>'+esc(p.participant_name)+'</b><small>'+esc(p.participant_role||'Peserta')+'</small></div>'+(canManage?'<div class="md-agenda-two"><label>Undangan<select data-invite="'+p.id+'">'+['Belum Dikirim','Terkirim','Dikonfirmasi','Ditolak'].map(v=>'<option '+(v===p.invitation_status?'selected':'')+'>'+v+'</option>').join('')+'</select></label><label>Kehadiran<select data-attend="'+p.id+'">'+['Belum Dicatat','Hadir','Izin','Tidak Hadir'].map(v=>'<option '+(v===p.attendance_status?'selected':'')+'>'+v+'</option>').join('')+'</select></label></div><input data-note="'+p.id+'" maxlength="1000" placeholder="Catatan kehadiran (opsional)" value="'+esc(p.attendance_note||'')+'"><button type="button" data-person-save="'+p.id+'">Simpan status</button>':'<small>Undangan: '+esc(p.invitation_status)+' · Kehadiran: '+esc(p.attendance_status)+'</small>')+'</article>').join('')||'<p class="md-agenda-empty">Belum ada peserta undangan.</p>';
      box.querySelectorAll('[data-person-save]').forEach(b=>b.onclick=async()=>{b.disabled=true;const id=b.dataset.personSave;const {error}=await db.rpc('office_village_agenda_update_participant',{p_id:id,p_invitation_status:box.querySelector('[data-invite="'+id+'"]').value,p_attendance_status:box.querySelector('[data-attend="'+id+'"]').value,p_note:box.querySelector('[data-note="'+id+'"]').value});msg('mdAgendaParticipantMsg',error?'Gagal menyimpan: '+error.message:'Status undangan dan kehadiran tersimpan.');if(!error)await openAgenda(selected.id);b.disabled=false;});
    }
    function renderReport(){
      const box=root.querySelector('#mdAgendaReportView');
      box.innerHTML=report?'<div class="md-agenda-sub"><h4>Arsip laporan kegiatan</h4><p><b>Hasil:</b> '+esc(report.result_summary||'-')+'</p><p><b>Evaluasi:</b> '+esc(report.evaluation_note||'-')+'</p><p><b>Tindak lanjut:</b> '+esc(report.follow_up||'-')+'</p><p><b>Lampiran:</b> '+esc(report.document_name||'Tidak ada')+'</p>'+(report.document_path?'<button type="button" class="secondary" id="mdAgendaDownload">Unduh / buka lampiran</button>':'')+'</div>':'<p class="md-agenda-empty">Laporan hasil kegiatan belum dibuat.</p>';
      const download=root.querySelector('#mdAgendaDownload');
      if(download)download.onclick=async()=>{const popup=window.open('about:blank','_blank');if(!popup){msg('mdAgendaReportMsg','Browser memblokir jendela unduhan. Izinkan pop-up lalu coba lagi.');return;}download.disabled=true;try{const {data,error}=await db.storage.from('office-archives').createSignedUrl(report.document_path,60);if(error)throw error;if(!data?.signedUrl)throw new Error('Tautan unduhan tidak tersedia.');popup.location.href=data.signedUrl;}catch(err){popup.close();msg('mdAgendaReportMsg','Lampiran belum dapat dibuka: '+err.message);}finally{download.disabled=false;}};
    }
    function agendaSummaryRows(){return [
      ['PEMERINTAH DESA '+activeVillageName.toUpperCase()+''],
      ['AGENDA PEMERINTAHAN DESA'],
      ['Judul Agenda',selected.title],
      ['Kategori',selected.category],
      ['Waktu Mulai',fmt(selected.start_at)],
      ['Waktu Selesai',fmt(selected.end_at)],
      ['Lokasi',selected.location||'-'],
      ['Status',selected.status],
      ['Uraian',selected.description||'-'],
      ['Hasil Kegiatan',report?.result_summary||'-'],
      ['Evaluasi dan Kendala',report?.evaluation_note||'-'],
      ['Tindak Lanjut',report?.follow_up||'-']
    ];}
    function participantRows(){return [
      ['No','Nama Peserta','Jabatan / Peran','Status Undangan','Kehadiran','Catatan'],
      ...participants.map((p,i)=>[i+1,p.participant_name,p.participant_role||'-',p.invitation_status,p.attendance_status,p.attendance_note||'-'])
    ];}
    function docHtml(){return '<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Agenda Desa '+activeVillageName+'</title><style>body{font:11pt Arial;margin:28px;color:#222}h1,h2{text-align:center}h1{font-size:16pt}h2{font-size:13pt}h3{font-size:12pt;margin-top:24px}table{border-collapse:collapse;width:100%;font-size:9pt;margin:10px 0 18px}td,th{border:1px solid #777;padding:7px;text-align:left;vertical-align:top}th{background:#f1e6bd}.signature{margin-top:55px;text-align:right}</style></head><body><h1>PEMERINTAH DESA '+activeVillageName.toUpperCase()+'</h1><h2>AGENDA PEMERINTAHAN DESA</h2><h3>Informasi Agenda</h3><table>'+agendaSummaryRows().slice(2).map(r=>'<tr><th>'+esc(r[0])+'</th><td>'+esc(r[1])+'</td></tr>').join('')+'</table><h3>Daftar Undangan dan Kehadiran</h3><table>'+participantRows().map((r,i)=>'<tr>'+r.map(c=>i===0?'<th>'+esc(c)+'</th>':'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</table><p class="signature">'+activeVillageName+', '+new Date().toLocaleDateString('id-ID')+'<br>Kepala Desa '+activeVillageName+'<br><br><br>(........................................)</p></body></html>';}
    root.querySelector('#mdAgendaPrint').onclick=()=>{if(!selected){msg('mdAgendaReportMsg','Pilih agenda terlebih dahulu.');return;}const w=window.open('','_blank');if(!w){msg('mdAgendaReportMsg','Izinkan pop-up untuk mencetak.');return;}w.document.write(docHtml());w.document.close();setTimeout(()=>{w.focus();w.print();},350);};
    root.querySelector('#mdAgendaExcel').onclick=()=>{if(!selected){msg('mdAgendaReportMsg','Pilih agenda terlebih dahulu.');return;}if(!window.XLSX){msg('mdAgendaReportMsg','Pustaka Excel belum tersedia.');return;}const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(agendaSummaryRows()),'Ringkasan Agenda');XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(participantRows()),'Peserta & Kehadiran');XLSX.writeFile(wb,'agenda-'+activeVillageSlug+'-'+String(selected.id).slice(0,8)+'.xlsx');};
    root.querySelector('#mdAgendaWord').onclick=()=>{if(!selected){msg('mdAgendaReportMsg','Pilih agenda terlebih dahulu.');return;}const blob=new Blob(['\ufeff',docHtml()],{type:'application/msword;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='agenda-'+activeVillageSlug+'-'+String(selected.id).slice(0,8)+'.doc';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);};
    root.querySelector('#mdAgendaRefresh').onclick=load;load();
  }



  function renderVillageSummary(root,options,kind){
    const {db,profile}=options;
    const isHead=profile?.scope_type==='desa'&&profile?.role==='kepala_desa';
    const villageId=profile?.village_id;
    const family=kind==='households';
    const title=family?'Ringkasan Keluarga':'Ringkasan Data Penduduk';
    const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    root.innerHTML='<button type="button" class="secondary md-kades-back" data-summary-back>← Kembali ke Ruang Kepala Desa</button>'+
      '<header class="md-kades-head"><div class="md-kades-icon" aria-hidden="true">'+(family?'⌂':'♧')+'</div><div><span class="pill">RINGKASAN PIMPINAN · '+activeVillageName.toUpperCase()+'</span><h2>'+title+'</h2><p>'+(family?'Rekap jumlah keluarga berdasarkan data yang dapat diakses. Nomor KK dan identitas anggota keluarga tidak ditampilkan.':'Statistik agregat kependudukan. NIK, nomor KK, nama, dan rincian alamat warga tidak ditampilkan.')+'</p></div></header>'+
      '<section class="md-summary-panel"><div class="md-summary-toolbar"><span id="mdSummaryPeriod">Data terkini</span><div><button type="button" class="secondary" id="mdSummaryRefresh">Muat ulang</button></div></div><p id="mdSummaryMessage" class="md-task-message" role="status">Mengambil ringkasan dari basis data...</p><div id="mdSummaryStats" class="md-summary-stats"><div class="md-summary-skeleton">Memuat...</div></div><div id="mdSummaryDetails"></div><div class="md-summary-exports"><button type="button" class="secondary" id="mdSummaryPrint">Cetak / Simpan PDF</button><button type="button" class="secondary" id="mdSummaryWord">Unduh Word</button><button type="button" class="secondary" id="mdSummaryExcel">Unduh Excel</button></div><p class="md-summary-privacy">Perlindungan data: ruang ini hanya meminta hitungan agregat dari Supabase. Tidak mengambil atau menampilkan NIK, nomor KK, nama warga, maupun alamat rinci.</p></section>';
    root.querySelector('[data-summary-back]').onclick=()=>mount(options);
    if(!isHead||!villageId){
      root.querySelector('#mdSummaryMessage').textContent='Akses ditolak. Ruang ringkasan hanya tersedia untuk akun Kepala Desa dengan penugasan desa yang sah.';
      root.querySelector('#mdSummaryRefresh').disabled=true;return;
    }
    let reportRows=[];
    const count=async(table,filters=[])=>{
      let q=db.from(table).select('id',{count:'exact',head:true}).eq('village_id',villageId);
      for(const [method,key,value] of filters){q=method==='is'?q.is(key,value):q.eq(key,value);}
      const {count:total,error}=await q;
      if(error)throw error;
      return Number(total||0);
    };
    function renderStats(items){
      root.querySelector('#mdSummaryStats').innerHTML=items.map(x=>'<article class="md-summary-stat"><span>'+esc(x[0])+'</span><strong>'+Number(x[1]).toLocaleString('id-ID')+'</strong></article>').join('');
      root.querySelector('#mdSummaryDetails').innerHTML='<p class="md-summary-note">Ringkasan ini menggunakan jumlah baris yang diizinkan oleh kebijakan akses database. Angka dapat berbeda jika ada data yang belum dicatat atau belum diverifikasi.</p>';
      reportRows=[['Indikator','Jumlah'],...items.map(x=>[x[0],x[1]])];
    }
    function reportHtml(){
      return '<!doctype html><html lang="id"><head><meta charset="utf-8"><title>'+esc(title)+' - Desa '+activeVillageName+'</title><style>body{font:11pt Arial;margin:28px;color:#222}h1,h2{text-align:center}h1{font-size:16pt}h2{font-size:13pt}table{border-collapse:collapse;width:100%;margin-top:20px}td,th{border:1px solid #777;padding:9px;text-align:left}th{background:#f3e7bd}.note{font-size:9pt;color:#555;margin-top:20px}@media print{body{margin:12mm}}</style></head><body><h1>PEMERINTAH DESA '+activeVillageName.toUpperCase()+'</h1><h2>'+esc(title.toUpperCase())+'</h2><p>Waktu dibuat: '+new Date().toLocaleString('id-ID')+'</p><table>'+reportRows.map((r,i)=>'<tr>'+r.map(c=>i===0?'<th>'+esc(c)+'</th>':'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</table><p class="note">Laporan agregat internal. Tidak memuat NIK, nomor KK, nama, atau alamat rinci warga. Gunakan sesuai kewenangan.</p></body></html>';
    }
    function printReport(){
      if(!reportRows.length){root.querySelector('#mdSummaryMessage').textContent='Belum ada data ringkasan untuk dicetak.';return;}
      const w=window.open('','_blank','width=1000,height=750');if(!w){root.querySelector('#mdSummaryMessage').textContent='Izinkan pop-up browser untuk mencetak atau menyimpan PDF.';return;}
      w.document.open();w.document.write(reportHtml());w.document.close();w.onload=()=>w.print();
    }
    function wordReport(){
      if(!reportRows.length){root.querySelector('#mdSummaryMessage').textContent='Belum ada data ringkasan untuk diunduh.';return;}
      const blob=new Blob(['\ufeff',reportHtml()],{type:'application/msword;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
      a.href=url;a.download=(family?'ringkasan-keluarga':'ringkasan-penduduk')+'-'+activeVillageSlug+'-'+new Date().toISOString().slice(0,10)+'.doc';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
    }
    function excelReport(){
      if(!reportRows.length){root.querySelector('#mdSummaryMessage').textContent='Belum ada data ringkasan untuk diunduh.';return;}
      if(!window.XLSX){root.querySelector('#mdSummaryMessage').textContent='Pustaka Excel belum tersedia. Muat ulang halaman atau hubungi administrator.';return;}
      const wb=XLSX.utils.book_new(),ws=XLSX.utils.aoa_to_sheet(reportRows);ws['!cols']=[{wch:32},{wch:18}];XLSX.utils.book_append_sheet(wb,ws,'Ringkasan');
      XLSX.writeFile(wb,(family?'ringkasan-keluarga':'ringkasan-penduduk')+'-'+activeVillageSlug+'-'+new Date().toISOString().slice(0,10)+'.xlsx');
    }
    root.querySelector('#mdSummaryPrint').onclick=printReport;root.querySelector('#mdSummaryWord').onclick=wordReport;root.querySelector('#mdSummaryExcel').onclick=excelReport;
    async function load(){
      const msg=root.querySelector('#mdSummaryMessage'),refresh=root.querySelector('#mdSummaryRefresh');refresh.disabled=true;msg.textContent='Mengambil hitungan agregat...';
      try{
        let items;
        if(family){
          const total=await count('office_households');
          items=[['Total Keluarga',total]];
        }else{
          const [total,active,moved,deceased,male,female]=await Promise.all([
            count('office_residents',[['is','archived_at',null]]),
            count('office_residents',[['eq','status','Aktif'],['is','archived_at',null]]),
            count('office_residents',[['eq','status','Pindah']]),
            count('office_residents',[['eq','status','Meninggal']]),
            count('office_residents',[['eq','gender','L'],['is','archived_at',null]]),
            count('office_residents',[['eq','gender','P'],['is','archived_at',null]])
          ]);
          items=[['Total Penduduk Aktif/Tercatat',total],['Penduduk Aktif',active],['Pindah',moved],['Meninggal',deceased],['Laki-laki',male],['Perempuan',female]];
        }
        renderStats(items);msg.textContent='Ringkasan berhasil dimuat. Hanya angka agregat yang diminta; tidak ada identitas warga yang ditampilkan.';
        root.querySelector('#mdSummaryPeriod').textContent='Diperbarui: '+new Date().toLocaleString('id-ID');
      }catch(err){
        reportRows=[];root.querySelector('#mdSummaryStats').innerHTML='';
        msg.textContent='Data ringkasan belum dapat dimuat: '+(err?.message||'Kesalahan tidak diketahui')+'. Tidak ada data identitas yang dibuka. Periksa koneksi, nama tabel, dan kebijakan akses database.';
      }finally{refresh.disabled=false;}
    }
    root.querySelector('#mdSummaryRefresh').onclick=load;load();
  }


  function renderOversightWorkspace(root,options,tab){
    const {db,profile}=options;
    const allowed=profile?.scope_type==='desa'&&profile?.role==='kepala_desa'&&!!profile?.village_id;
    const configs={
      mutations:{title:'Pengawasan Mutasi Penduduk',table:'office_resident_mutations',fields:'id,mutation_type,effective_date,status,origin_dusun,destination_dusun,created_at',date:'effective_date',columns:[['effective_date','Tanggal'],['mutation_type','Jenis Mutasi'],['origin_dusun','Dusun Asal'],['destination_dusun','Dusun Tujuan'],['status','Status']],intro:'Menampilkan jenis, tanggal, wilayah dusun, dan status mutasi. Nama, NIK, nomor KK, alamat rinci, serta isi dokumen pribadi tidak ditampilkan.'},
      letters:{title:'Persetujuan Pelayanan Surat',table:'office_letters',fields:'id,village_id,letter_type,status,created_at,expires_at,updated_at,review_note,applicant_name,purpose,verification_token,tracking_code,letter_number',date:'created_at',columns:[['created_at','Tanggal Pengajuan'],['expires_at','Batas 3 Hari'],['applicant_name','Nama Pemohon'],['letter_type','Jenis Surat'],['purpose','Keperluan'],['status','Status'],['review_note','Catatan Keputusan']],intro:'Antrean surat yang sudah diverifikasi Sekretaris Desa. Kepala Desa dapat menyetujui, mengembalikan dengan alasan, atau menolak dengan alasan.'},
      correspondence:{title:'Surat Masuk, Keluar & Disposisi',table:'office_correspondence',fields:'id,direction,reference_number,subject,received_at,status,disposition,assignment_instruction,due_date,follow_up_status',date:'received_at',columns:[['received_at','Tanggal'],['direction','Arah'],['reference_number','Nomor Surat'],['subject','Perihal'],['status','Status'],['disposition','Disposisi'],['assignment_instruction','Instruksi'],['due_date','Tenggat'],['follow_up_status','Tindak Lanjut']],intro:'Ringkasan surat dinas dan status disposisi. Dokumen/lampiran tidak diunduh otomatis.'},
      serviceMonitor:{title:'Pengawasan Pelayanan Masyarakat',table:'office_village_service_reports',fields:'id,report_month,service_category,requests_received,requests_completed,requests_pending,average_completion_days,obstacles,follow_up_plan',date:'report_month',columns:[['report_month','Bulan'],['service_category','Bidang'],['requests_received','Permohonan Masuk'],['requests_completed','Selesai'],['requests_pending','Tertunda'],['average_completion_days','Rata-rata Hari'],['obstacles','Kendala'],['follow_up_plan','Tindak Lanjut']],intro:'Rekap laporan bulanan pelayanan yang diinput petugas. Angka bukan hitungan otomatis seluruh permohonan.'},
      fieldReports:{title:'Laporan Dusun & Lingkungan',table:'office_village_field_reports',fields:'id,dusun,report_type,title,priority,status,created_at,review_note,reviewed_at',date:'created_at',columns:[['created_at','Tanggal'],['dusun','Dusun'],['report_type','Bidang'],['title','Judul Laporan'],['priority','Prioritas'],['status','Status'],['review_note','Catatan Tindak Lanjut']],intro:'Meninjau laporan Kepala Dusun dan tindak lanjut. Uraian rinci dan lokasi detail tidak ditampilkan pada ringkasan pimpinan.'}
    };
    const workflows={
      programMonitor:{steps:['Pilih kegiatan dan periksa lokasi serta sumber dana','Bandingkan target waktu dengan progres lapangan','Tandai keterlambatan atau kendala yang perlu arahan','Tugaskan pelaksana untuk mengirim pembaruan dan bukti'],decision:'Kepala Desa memberi arahan dan evaluasi; pelaksana teknis memperbarui rencana dan progres.'},
      programFinance:{steps:['Pilih program pembangunan','Bandingkan pagu/rencana dengan catatan realisasi yang tersedia','Periksa nomor bukti dan kecocokan kegiatan','Minta Bendahara/pelaksana menjelaskan selisih atau bukti yang belum lengkap'],decision:'Hanya tinjauan. Pembukuan, pencatatan transaksi, dan koreksi tetap oleh Bendahara/pelaksana berwenang.'},
      programEvidence:{steps:['Pilih program dan tahap dokumentasi','Periksa foto/dokumen sebelum, selama, dan sesudah kegiatan','Cocokkan tanggal, keterangan, serta bukti pendukung','Minta pelaksana melengkapi bukti bila belum memadai'],decision:'Kepala Desa memeriksa bukti; pengambilan dan pengunggahan bukti lapangan dilakukan petugas pelaksana.'},
      finance:{steps:['Pilih periode APB Desa','Tinjau ringkasan penerimaan, pengeluaran, dan sumber dana','Cari transaksi/uraian yang perlu klarifikasi','Catat arahan pemeriksaan kepada Bendahara'],decision:'Tidak tersedia input atau edit buku kas pada ruang Kepala Desa. Bendahara tetap pemegang pembukuan.'},
      reports:{steps:['Pilih periode laporan','Tinjau capaian kegiatan, pelayanan, dan laporan dusun','Identifikasi kendala dan tindak lanjut yang belum selesai','Minta perbaikan laporan atau tetapkan arahan berikutnya'],decision:'Kepala Desa menilai dan mengesahkan sesuai kewenangan; penyusun laporan tetap perangkat/petugas terkait.'},
      archive:{steps:['Cari arsip berdasarkan judul, kategori, atau kode','Periksa metadata, versi, dan tanggal dokumen','Buka/unduh berkas melalui tautan privat yang tersedia','Pastikan keputusan/dokumen final memiliki jejak persetujuan'],decision:'Akses dokumen mengikuti hak akses. Unggahan disimpan privat; jangan mengunggah NIK/KK atau data pribadi yang tidak diperlukan.'},
      circulars:{steps:['Pilih instruksi/surat dari Kecamatan','Periksa nomor surat, perihal, dan tenggat','Tentukan perangkat pelaksana melalui disposisi resmi','Pantau status dan catatan tindak lanjut sampai selesai'],decision:'Kepala Desa mengarahkan tindak lanjut; perangkat yang ditunjuk melaporkan hasil dan bukti.'}
    };
    const workflow=workflows[tab];
    const cfg=configs[tab];if(!cfg)return;
    const esc=v=>String(v??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    root.innerHTML='<button type="button" class="secondary md-kades-back" data-oversight-back>← Kembali ke Ruang Kepala Desa</button><header class="md-kades-head"><div class="md-kades-icon" aria-hidden="true">⌕</div><div><span class="pill">PENGAWASAN PIMPINAN · '+activeVillageName.toUpperCase()+'</span><h2>'+cfg.title+'</h2><p>'+cfg.intro+'</p></div></header><section class="md-summary-panel"><div class="md-summary-toolbar"><label>Periode <input id="mdOversightMonth" type="month"></label><button type="button" class="secondary" id="mdOversightRefresh">Muat ulang</button></div><p id="mdOversightMessage" class="md-task-message" role="status">Memuat data...</p><div id="mdOversightStats" class="md-summary-stats"></div><div class="md-oversight-table"><table><thead><tr>'+cfg.columns.map(c=>'<th>'+c[1]+'</th>').join('')+(['letters','fieldReports'].includes(tab)?'<th>Tindakan</th>':'')+'</tr></thead><tbody id="mdOversightRows"><tr><td colspan="'+cfg.columns.length+'">Memuat...</td></tr></tbody></table></div><div class="md-summary-exports"><button type="button" class="secondary" id="mdOversightPrint">Cetak / Simpan PDF</button><button type="button" class="secondary" id="mdOversightWord">Unduh Word</button><button type="button" class="secondary" id="mdOversightExcel">Unduh Excel</button></div><p class="md-summary-privacy">Ruang ini khusus akun Kepala Desa sesuai desa penugasan. Data dibaca sesuai kebijakan akses Supabase; ekspor hanya memakai kolom yang ditampilkan.</p></section>';
    root.querySelector('[data-oversight-back]').onclick=()=>mount(options);
    const msg=root.querySelector('#mdOversightMessage'),tbody=root.querySelector('#mdOversightRows');
    let rows=[];
    if(!allowed){msg.textContent='Akses ditolak. Akun Kepala Desa dengan penugasan desa yang sah diperlukan.';root.querySelector('#mdOversightRefresh').disabled=true;return;}
    const period=root.querySelector('#mdOversightMonth');
    if(tab==='serviceMonitor')period.value=new Date().toISOString().slice(0,7);
    async function load(){
      const refresh=root.querySelector('#mdOversightRefresh');refresh.disabled=true;msg.textContent='Memuat data dari desa penugasan...';
      try{
        let q=db.from(cfg.table).select(cfg.fields).eq('village_id',profile.village_id).order(cfg.date,{ascending:false}).limit(500);
        if(tab==='letters')q=q.in('status',['Verifikasi','Persetujuan','Kadaluarsa']);
        if(tab==='serviceMonitor'&&period.value)q=q.eq('report_month',period.value+'-01');
        if(tab==='mutations'&&period.value)q=q.gte('effective_date',period.value+'-01').lt('effective_date',new Date(Number(period.value.slice(0,4)),Number(period.value.slice(5,7)),1).toISOString().slice(0,10));
        if(tab==='letters'&&period.value)q=q.gte('created_at',period.value+'-01T00:00:00').lt('created_at',new Date(Number(period.value.slice(0,4)),Number(period.value.slice(5,7)),1).toISOString());
        if(tab==='fieldReports'&&period.value)q=q.gte('created_at',period.value+'-01T00:00:00').lt('created_at',new Date(Number(period.value.slice(0,4)),Number(period.value.slice(5,7)),1).toISOString());
        const {data,error}=await q;if(error)throw error;
        rows=data||[];
        const statuses=[...new Set(rows.map(x=>x.status).filter(Boolean))];
        const cards=[['Total',rows.length],...statuses.map(st=>[st,rows.filter(x=>x.status===st).length])];
        if(tab==='serviceMonitor'){
          const sum=k=>rows.reduce((n,x)=>n+Number(x[k]||0),0);
          cards.push(['Permohonan Masuk',sum('requests_received')],['Selesai',sum('requests_completed')],['Tertunda',sum('requests_pending')]);
        }
        root.querySelector('#mdOversightStats').innerHTML=cards.map(x=>'<article class="md-summary-stat"><span>'+esc(x[0])+'</span><strong>'+Number(x[1]).toLocaleString('id-ID')+'</strong></article>').join('');
        tbody.innerHTML=rows.map(row=>'<tr>'+cfg.columns.map(([key])=>'<td>'+esc(key==='created_at'||key==='expires_at'||key==='received_at'||key==='effective_date'||key==='report_month'?(row[key]?new Date(row[key]).toLocaleDateString('id-ID'): '—'):row[key])+'</td>').join('')+(['letters','fieldReports'].includes(tab)?'<td>'+actionMarkup(row)+'</td>':'')+'</tr>').join('')||'<tr><td colspan="'+(cfg.columns.length+(['letters','fieldReports'].includes(tab)?1:0))+'">Belum ada data pada periode ini.</td></tr>';
        msg.textContent=rows.length+' catatan dimuat. Tidak ada kolom identitas warga yang diminta.';
      }catch(err){rows=[];tbody.innerHTML='<tr><td colspan="'+cfg.columns.length+'">Data tidak dapat dimuat: '+esc(err.message||'Kesalahan database')+'</td></tr>';root.querySelector('#mdOversightStats').innerHTML='';msg.textContent='Pemeriksaan database diperlukan. Tidak ada perubahan data yang dilakukan.';}
      finally{refresh.disabled=false;}
    }
    function actionMarkup(row){
      if(tab==='letters'){
        if(row.status==='Verifikasi')return '<div class="md-kades-action-stack"><label for="mdKadesReason-'+esc(row.id)+'">Catatan / alasan keputusan Kepala Desa (wajib untuk semua keputusan)</label><textarea id="mdKadesReason-'+esc(row.id)+'" data-kades-reason="'+esc(row.id)+'" maxlength="2000" rows="3" placeholder="Ketik alasan dengan jelas (minimal 3 karakter)...">'+esc(row.review_note||'')+'</textarea><button type="button" class="md-kades-action" data-kades-action="approve" data-row-id="'+esc(row.id)+'">Setujui & Simpan Catatan</button><button type="button" class="md-kades-action" data-kades-action="return" data-row-id="'+esc(row.id)+'">Kirim Alasan & Kembalikan ke Sekdes</button><button type="button" class="md-kades-action md-kades-action-muted" data-kades-action="reject" data-row-id="'+esc(row.id)+'">Kirim Alasan & Tolak Pengajuan</button></div>';
        if(row.status==='Persetujuan')return '<button type="button" class="md-kades-action" data-kades-action="publish" data-row-id="'+esc(row.id)+'">Terbitkan & Cetak Surat</button>';
        return '<span class="md-kades-muted">Tidak ada tindakan</span>';
      }
      if(tab==='fieldReports'&&['Baru','Ditindaklanjuti'].includes(row.status)){
        return '<div class="md-kades-action-stack"><button type="button" class="md-kades-action" data-kades-action="follow" data-row-id="'+esc(row.id)+'">Tindak lanjuti</button><button type="button" class="md-kades-action" data-kades-action="complete" data-row-id="'+esc(row.id)+'">Tandai selesai</button><button type="button" class="md-kades-action md-kades-action-muted" data-kades-action="reject" data-row-id="'+esc(row.id)+'">Tolak</button></div>';
      }
      return '<span class="md-kades-muted">Sudah ditutup</span>';
    }
    async function runOversightAction(action,id,typedReason){
      const row=rows.find(item=>String(item.id)===String(id));if(!row)return;
      let printWindow=null,numberForIssue=null;
      try{
        if(tab==='letters'){
          const next=action==='approve'?'Persetujuan':action==='return'?'Pengajuan':action==='reject'?'Ditolak':action==='publish'?'Selesai':null;
          const allowed={Verifikasi:['Persetujuan','Pengajuan','Ditolak'],Persetujuan:['Selesai']};
          if(!next||!allowed[row.status]?.includes(next))throw new Error('Tahap surat sudah berubah atau bukan kewenangan akun ini.');
          let note=null;
          if(['approve','return','reject'].includes(action)){
            note=String(typedReason||'').trim();
            if(note.length<3)throw new Error('Alasan minimal 3 karakter.');
            if(note.length>2000)throw new Error('Alasan maksimal 2.000 karakter.');
          }
          if(action==='publish'){
            const number=window.prompt('Masukkan nomor surat resmi sesuai buku agenda Desa '+activeVillageName+':','');
            if(number===null)return;
            if(number.trim().length<3||number.trim().length>100)throw new Error('Nomor surat wajib diisi (3–100 karakter).');
            numberForIssue=number.trim();
            if(!window.confirm('Terbitkan surat dengan nomor '+number.trim()+'? Pastikan isi dan berkas pendukung sudah diperiksa.'))return;
            printWindow=window.open('about:blank','_blank');
          }
          const update={status:next,reviewed_by:options.user.id,updated_at:new Date().toISOString()};
          if(action==='publish'){update.letter_number=numberForIssue;update.issued_at=new Date().toISOString();}
          if(note!==null)update.review_note=note;
          const {data,error}=await db.from('office_letters').update(update).eq('id',row.id).eq('village_id',profile.village_id).eq('status',row.status).select('id').maybeSingle();
          if(error)throw error;if(!data)throw new Error('Status tidak berubah. Muat ulang dan periksa kembali.');
          msg.textContent=action==='approve'?'Surat disetujui dan diteruskan ke tahap penerbitan.':action==='return'?'Surat dikembalikan ke Sekretaris Desa dengan alasan.':action==='reject'?'Pengajuan surat ditolak dengan alasan.':'Surat berhasil diterbitkan dan dokumen cetak disiapkan.';
          if(action==='publish'&&printWindow)printWindow.location.href='./cetak-surat.html?id='+encodeURIComponent(row.id);
        }else if(tab==='fieldReports'){
          const next=action==='follow'?'Ditindaklanjuti':action==='complete'?'Selesai':action==='reject'?'Ditolak':null;
          if(!next||!['Baru','Ditindaklanjuti'].includes(row.status))throw new Error('Laporan sudah ditutup atau status tidak sesuai.');
          const note=window.prompt('Catatan pemeriksaan / tindak lanjut (wajib):',row.review_note||'');
          if(note===null)return;if(note.trim().length<3)throw new Error('Catatan minimal 3 karakter.');if(note.trim().length>2000)throw new Error('Catatan maksimal 2.000 karakter.');
          const {data,error}=await db.rpc('review_village_field_report',{p_id:row.id,p_status:next,p_note:note.trim()});
          if(error)throw error;if(!data||data.success!==true)throw new Error(data?.message||'Laporan tidak berubah. Muat ulang dan periksa kembali.');
          msg.textContent='Status laporan diperbarui menjadi '+next+'.';
        }
        await load();
      }catch(err){if(printWindow&&!printWindow.closed)printWindow.close();msg.textContent='Tindakan gagal: '+(err.message||'Kesalahan database');}
    }
    tbody.addEventListener('click',event=>{
      const button=event.target.closest('[data-kades-action]');if(!button)return;
      const action=button.dataset.kadesAction,id=button.dataset.rowId,reason=tbody.querySelector('[data-kades-reason="'+id+'"]')?.value||'';
      if(['approve','return','reject'].includes(action)&&reason.trim().length<3){msg.textContent='Silakan ketik alasan terlebih dahulu (minimal 3 karakter).';tbody.querySelector('[data-kades-reason="'+id+'"]')?.focus();return;}
      button.disabled=true;runOversightAction(action,id,reason).finally(()=>{button.disabled=false;});
    });
    function tableData(){return [cfg.columns.map(c=>c[1]),...rows.map(row=>cfg.columns.map(([key])=>row[key]??''))];}
    function htmlDoc(){const data=tableData();return '<!doctype html><html lang="id"><head><meta charset="utf-8"><title>'+esc(cfg.title)+'</title><style>body{font:10pt Arial;margin:24px}h1,h2{text-align:center}table{border-collapse:collapse;width:100%;margin-top:18px}td,th{border:1px solid #777;padding:7px;text-align:left}th{background:#f4e9c5}.note{font-size:9pt;color:#555}</style></head><body><h1>PEMERINTAH DESA '+activeVillageName.toUpperCase()+'</h1><h2>'+esc(cfg.title.toUpperCase())+'</h2><p>Dicetak: '+new Date().toLocaleString('id-ID')+'</p><table>'+data.map((r,i)=>'<tr>'+r.map(c=>i===0?'<th>'+esc(c)+'</th>':'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</table><p class="note">Laporan sesuai hak akses Kepala Desa. Periksa kelengkapan data sumber sebelum digunakan sebagai dokumen resmi.</p></body></html>';}
    root.querySelector('#mdOversightPrint').onclick=()=>{if(!rows.length){msg.textContent='Tidak ada data untuk dicetak.';return;}const w=window.open('','_blank');if(!w){msg.textContent='Izinkan pop-up untuk mencetak.';return;}w.document.write(htmlDoc());w.document.close();w.onload=()=>w.print();};
    root.querySelector('#mdOversightWord').onclick=()=>{if(!rows.length){msg.textContent='Tidak ada data untuk diunduh.';return;}const u=URL.createObjectURL(new Blob(['\ufeff',htmlDoc()],{type:'application/msword;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='laporan-'+tab+'-'+activeVillageSlug+'.doc';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};
    root.querySelector('#mdOversightExcel').onclick=()=>{if(!rows.length){msg.textContent='Tidak ada data untuk diunduh.';return;}if(!window.XLSX){msg.textContent='Pustaka Excel belum tersedia.';return;}const wb=XLSX.utils.book_new(),ws=XLSX.utils.aoa_to_sheet(tableData());XLSX.utils.book_append_sheet(wb,ws,'Laporan');XLSX.writeFile(wb,'laporan-'+tab+'-'+activeVillageSlug+'.xlsx');};
    root.querySelector('#mdOversightRefresh').onclick=load;period.onchange=load;load();
  }


  function setupProgramOversight(root,db,villageId,user){
    const followupForm=root.querySelector('#mdProgramFollowupForm'),inspectionForm=root.querySelector('#mdProgramInspectionForm');
    if(!followupForm||!inspectionForm)return;
    const followupMsg=root.querySelector('#mdProgramFollowupMessage'),inspectionMsg=root.querySelector('#mdProgramInspectionMessage');
    const safe=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const programSelects=[root.querySelector('#mdProgramFollowupProgram'),root.querySelector('#mdProgramInspectionProgram')];
    const roles=['sekretaris_desa','operator_desa','bendahara_desa','kaur_desa','kasi_desa','staf_desa','kepala_dusun'];let programNames=new Map();
    async function loadOptions(){
      const [p,s]=await Promise.all([db.from('office_village_programs').select('id,title').eq('village_id',villageId).order('title').limit(300),db.from('office_staff').select('user_id,full_name,role').eq('village_id',villageId).eq('scope_type','desa').eq('is_active',true).in('role',roles).order('full_name').limit(200)]);
      if(p.error)throw p.error;if(s.error)throw s.error;programNames=new Map((p.data||[]).map(x=>[x.id,x.title]));
      const opts='<option value="">Pilih program</option>'+(p.data||[]).map(x=>'<option value="'+safe(x.id)+'">'+safe(x.title)+'</option>').join('');programSelects.forEach(el=>el.innerHTML=opts);
      root.querySelector('#mdProgramFollowupAssignee').innerHTML='<option value="">Pilih pelaksana</option>'+(s.data||[]).map(x=>'<option value="'+safe(x.user_id)+'">'+safe(x.full_name)+' — '+safe(x.role)+'</option>').join('');
    }
    async function loadRecords(){
      const [f,u,i]=await Promise.all([db.from('office_village_program_followups').select('id,program_id,village_id,title,instruction,assigned_to,due_date,priority,created_at').eq('village_id',villageId).order('created_at',{ascending:false}).limit(300),db.from('office_village_program_followup_updates').select('followup_id,status,note,created_by,created_at').eq('village_id',villageId).order('created_at',{ascending:false}).limit(1000),db.from('office_village_program_inspections').select('id,program_id,inspection_type,inspected_at,location_name,latitude,longitude,gps_accuracy_m,findings,recommendation').eq('village_id',villageId).order('inspected_at',{ascending:false}).limit(500)]);
      if(f.error)throw f.error;if(u.error)throw u.error;if(i.error)throw i.error;
      const ids=[...new Set((f.data||[]).map(x=>x.assigned_to).concat((u.data||[]).map(x=>x.created_by)))];let names=new Map();
      if(ids.length){const st=await db.from('office_staff').select('user_id,full_name,role').in('user_id',ids);if(st.error)throw st.error;names=new Map((st.data||[]).map(x=>[x.user_id,x.full_name+' · '+x.role]));}
      const byId=new Map();(u.data||[]).forEach(x=>{const a=byId.get(x.followup_id)||[];a.push(x);byId.set(x.followup_id,a);});
      root.querySelector('#mdProgramFollowupList').innerHTML=(f.data||[]).map(x=>{
        const list=byId.get(x.id)||[],latest=list[0],mine=x.assigned_to===user.id;
        const update=mine&&latest?.status!=='Selesai'?'<form class="md-program-update-form" data-followup-update="'+safe(x.id)+'"><label>Pembaruan pekerjaan</label><select name="status"><option>Mulai</option><option>Progres</option><option>Menunggu Pemeriksaan</option><option>Selesai</option><option>Kendala</option></select><textarea name="note" maxlength="3000" required placeholder="Jelaskan pekerjaan, hasil, atau kendala (min. 3 karakter)"></textarea><button type="submit">Kirim pembaruan</button></form>':'';
        return '<article class="md-program-record"><div class="md-program-record-top"><strong>'+safe(x.title)+'</strong><span class="pill">'+safe(latest?.status||'Belum ada laporan')+'</span></div><p>'+safe(x.instruction)+'</p><small>Program: '+safe(programNames.get(x.program_id)||'Program')+' · Pelaksana: '+safe(names.get(x.assigned_to)||'Perangkat desa')+'</small><br><small>Prioritas: '+safe(x.priority)+' · Tenggat: '+safe(x.due_date||'Tidak ditentukan')+'</small>'+(latest?'<p><b>Pembaruan terakhir ('+safe(latest.status)+'):</b> '+safe(latest.note)+'<br><small>'+safe(names.get(latest.created_by)||'Pelaksana')+' · '+new Date(latest.created_at).toLocaleString('id-ID')+'</small></p>':'<p>Belum ada pembaruan dari pelaksana.</p>')+update+'</article>';
      }).join('')||'<p>Belum ada penugasan tindak lanjut pembangunan.</p>';
      root.querySelectorAll('[data-followup-update]').forEach(form=>form.onsubmit=async e=>{
        e.preventDefault();const btn=form.querySelector('button'),data=new FormData(form),id=form.dataset.followupUpdate,record=(f.data||[]).find(x=>x.id===id);if(!record)return;
        const note=String(data.get('note')||'').trim();if(note.length<3){followupMsg.textContent='Catatan pembaruan minimal 3 karakter.';return;}btn.disabled=true;
        const {error}=await db.from('office_village_program_followup_updates').insert({followup_id:id,program_id:record.program_id,village_id:villageId,status:data.get('status'),note,created_by:user.id});
        if(error)followupMsg.textContent='Pembaruan gagal disimpan: '+error.message;else{followupMsg.textContent='Pembaruan pelaksana tersimpan.';await loadRecords();}btn.disabled=false;
      });
      root.querySelector('#mdProgramInspectionList').innerHTML=(i.data||[]).map(x=>'<article class="md-program-record"><div class="md-program-record-top"><strong>'+safe(programNames.get(x.program_id)||'Program')+'</strong><span class="pill">'+safe(x.inspection_type)+'</span></div><small>'+new Date(x.inspected_at).toLocaleString('id-ID')+' · '+safe(x.location_name||'Lokasi belum diberi nama')+'</small><p>'+safe(x.findings)+'</p>'+(x.recommendation?'<p><b>Rekomendasi:</b> '+safe(x.recommendation)+'</p>':'')+(x.latitude!==null&&x.longitude!==null?'<p><a href="https://www.google.com/maps?q='+encodeURIComponent(x.latitude+','+x.longitude)+'" target="_blank" rel="noopener">Buka titik koordinat di peta</a> · Akurasi '+safe(x.gps_accuracy_m??'—')+' m</p>':'<p>Koordinat GPS tidak direkam.</p>')).join('')||'<p>Belum ada catatan pemeriksaan lokasi.</p>';
    }
    root.querySelector('#mdProgramGetGps').onclick=()=>{
      if(!navigator.geolocation){inspectionMsg.textContent='Perangkat tidak menyediakan GPS/browser geolocation.';return;}inspectionMsg.textContent='Meminta izin lokasi perangkat...';
      navigator.geolocation.getCurrentPosition(pos=>{root.querySelector('#mdProgramInspectionLat').value=pos.coords.latitude.toFixed(7);root.querySelector('#mdProgramInspectionLng').value=pos.coords.longitude.toFixed(7);root.querySelector('#mdProgramInspectionAccuracy').value=Number(pos.coords.accuracy||0).toFixed(1);inspectionMsg.textContent='Koordinat berhasil diambil. Periksa akurasi sebelum menyimpan.';},err=>{inspectionMsg.textContent='GPS tidak berhasil diambil: '+err.message;},{enableHighAccuracy:true,timeout:15000,maximumAge:0});
    };
    followupForm.onsubmit=async e=>{
      e.preventDefault();const btn=root.querySelector('#mdProgramFollowupSave');btn.disabled=true;
      try{const program_id=root.querySelector('#mdProgramFollowupProgram').value,assigned_to=root.querySelector('#mdProgramFollowupAssignee').value,title=root.querySelector('#mdProgramFollowupTitle').value.trim(),instruction=root.querySelector('#mdProgramFollowupInstruction').value.trim();if(!program_id||!assigned_to)throw new Error('Pilih program dan pelaksana.');
        const {error}=await db.from('office_village_program_followups').insert({program_id,village_id:villageId,title,instruction,assigned_to,due_date:root.querySelector('#mdProgramFollowupDue').value||null,priority:root.querySelector('#mdProgramFollowupPriority').value,created_by:user.id});if(error)throw error;
        followupMsg.textContent='Penugasan berhasil disimpan.';followupForm.reset();await loadRecords();
      }catch(err){followupMsg.textContent='Gagal menyimpan penugasan: '+err.message;}finally{btn.disabled=false;}
    };
    inspectionForm.onsubmit=async e=>{
      e.preventDefault();const btn=root.querySelector('#mdProgramInspectionSave');btn.disabled=true;let uploaded=false;
      try{const program_id=root.querySelector('#mdProgramInspectionProgram').value,file=root.querySelector('#mdProgramInspectionFile').files[0],caption=root.querySelector('#mdProgramInspectionCaption').value.trim();if(!program_id)throw new Error('Pilih program pembangunan.');
        if(file&&(!['image/jpeg','image/png','image/webp','application/pdf'].includes(file.type)||file.size>10485760))throw new Error('File harus JPG, PNG, WEBP, atau PDF maksimal 10 MB.');if(file&&caption.length<5)throw new Error('Keterangan file minimal 5 karakter.');
        const lat=root.querySelector('#mdProgramInspectionLat').value,lon=root.querySelector('#mdProgramInspectionLng').value;if((lat&&!lon)||(!lat&&lon))throw new Error('Latitude dan longitude harus diisi berpasangan.');
        const payload={program_id,village_id:villageId,inspection_type:root.querySelector('#mdProgramInspectionType').value,location_name:root.querySelector('#mdProgramInspectionLocation').value.trim()||null,latitude:lat?Number(lat):null,longitude:lon?Number(lon):null,gps_accuracy_m:root.querySelector('#mdProgramInspectionAccuracy').value?Number(root.querySelector('#mdProgramInspectionAccuracy').value):null,findings:root.querySelector('#mdProgramInspectionFindings').value.trim(),recommendation:root.querySelector('#mdProgramInspectionRecommendation').value.trim()||null,created_by:user.id};
        const {data,error}=await db.from('office_village_program_inspections').insert(payload).select('id').single();if(error)throw error;
        if(file){const ext=file.name.split('.').pop().toLowerCase().replace(/[^a-z0-9]/g,'')||'bin',path=villageId+'/'+program_id+'/'+user.id+'/'+crypto.randomUUID()+'.'+ext;const up=await db.storage.from('office-program-evidence').upload(path,file,{contentType:file.type,upsert:false});if(up.error)throw up.error;uploaded=true;
          const ev=await db.from('office_village_program_evidence').insert({inspection_id:data.id,program_id,village_id:villageId,phase:'Proses',captured_at:new Date().toISOString().slice(0,10),caption,file_path:path,mime_type:file.type,file_size_bytes:file.size,uploaded_by:user.id});if(ev.error)throw ev.error;}
        inspectionMsg.textContent='Hasil pemeriksaan berhasil disimpan'+(uploaded?' beserta lampiran privat.':'.');inspectionForm.reset();await loadRecords();
      }catch(err){inspectionMsg.textContent='Pemeriksaan gagal disimpan: '+err.message+(uploaded?' File sudah terunggah; metadata lampiran perlu diperiksa.':'');}finally{btn.disabled=false;}
    };
    Promise.all([loadOptions(),loadRecords()]).catch(err=>{followupMsg.textContent='Data penugasan tidak dapat dimuat: '+err.message;inspectionMsg.textContent='Riwayat pemeriksaan tidak dapat dimuat: '+err.message;});
  }

  async function renderKadesOperationalWorkspace(root,options,tab){
    const {db,profile,user}=options;
    const villageId=profile?.village_id;
    const allowed=profile?.scope_type==='desa'&&profile?.role==='kepala_desa'&&!!villageId;
    const configs={
      programMonitor:{title:'Rencana & Progres Pembangunan',intro:'Pantau rencana, lokasi, sumber dana, target waktu, penanggung jawab, persentase progres, dan kendala. Perubahan data teknis tetap dilakukan pelaksana.'},
      programFinance:{title:'Realisasi Program Pembangunan',intro:'Tinjau ringkasan nilai rencana dan catatan realisasi program. Ini bukan buku kas dan tidak menggantikan pembukuan Bendahara.'},
      programEvidence:{title:'Dokumentasi Pembangunan',intro:'Periksa dokumentasi sebelum, selama, dan sesudah kegiatan. File privat hanya dibuka melalui tautan sementara sesuai hak akses.'},
      finance:{title:'Pengawasan APB Desa',intro:'Tinjau ringkasan transaksi dan sumber dana sesuai hak akses. Kepala Desa tidak menginput atau mengubah pembukuan Bendahara dari ruang ini.'},
      reports:{title:'Laporan Penyelenggaraan Pemerintahan Desa',intro:'Kompilasi capaian kegiatan, laporan pelayanan, dan laporan dusun untuk bahan evaluasi serta pertanggungjawaban.'},
      archive:{title:'Arsip, Keputusan & Dokumen Resmi',intro:'Telusuri metadata arsip resmi yang ditujukan kepada Desa '+activeVillageName+'. Akses file tetap mengikuti kebijakan penyimpanan dan hak akses.'},
      circulars:{title:'Surat Edaran & Instruksi Kecamatan',intro:'Pantau surat/instruksi Kecamatan yang ditujukan kepada desa, tenggat, disposisi, dan status tindak lanjut.'}
    };
    const workflows={
      programMonitor:{steps:['Pilih kegiatan dan periksa lokasi serta sumber dana','Bandingkan target waktu dengan progres lapangan','Tandai keterlambatan atau kendala yang perlu arahan','Tugaskan pelaksana untuk mengirim pembaruan dan bukti'],decision:'Kepala Desa memberi arahan dan evaluasi; pelaksana teknis memperbarui rencana dan progres.'},
      programFinance:{steps:['Pilih program pembangunan','Bandingkan pagu/rencana dengan catatan realisasi yang tersedia','Periksa nomor bukti dan kecocokan kegiatan','Minta Bendahara/pelaksana menjelaskan selisih atau bukti yang belum lengkap'],decision:'Hanya tinjauan. Pembukuan, pencatatan transaksi, dan koreksi tetap oleh Bendahara/pelaksana berwenang.'},
      programEvidence:{steps:['Pilih program dan tahap dokumentasi','Periksa foto/dokumen sebelum, selama, dan sesudah kegiatan','Cocokkan tanggal, keterangan, serta bukti pendukung','Minta pelaksana melengkapi bukti bila belum memadai'],decision:'Kepala Desa memeriksa bukti; pengambilan dan pengunggahan bukti lapangan dilakukan petugas pelaksana.'},
      finance:{steps:['Pilih periode APB Desa','Tinjau ringkasan penerimaan, pengeluaran, dan sumber dana','Cari transaksi/uraian yang perlu klarifikasi','Catat arahan pemeriksaan kepada Bendahara'],decision:'Tidak tersedia input atau edit buku kas pada ruang Kepala Desa. Bendahara tetap pemegang pembukuan.'},
      reports:{steps:['Pilih periode laporan','Tinjau capaian kegiatan, pelayanan, dan laporan dusun','Identifikasi kendala dan tindak lanjut yang belum selesai','Minta perbaikan laporan atau tetapkan arahan berikutnya'],decision:'Kepala Desa menilai dan mengesahkan sesuai kewenangan; penyusun laporan tetap perangkat/petugas terkait.'},
      archive:{steps:['Cari arsip berdasarkan judul, kategori, atau kode','Periksa metadata, versi, dan tanggal dokumen','Buka/unduh berkas melalui tautan privat yang tersedia','Pastikan keputusan/dokumen final memiliki jejak persetujuan'],decision:'Akses dokumen mengikuti hak akses. Unggahan disimpan privat; jangan mengunggah NIK/KK atau data pribadi yang tidak diperlukan.'},
      circulars:{steps:['Pilih instruksi/surat dari Kecamatan','Periksa nomor surat, perihal, dan tenggat','Tentukan perangkat pelaksana melalui disposisi resmi','Pantau status dan catatan tindak lanjut sampai selesai'],decision:'Kepala Desa mengarahkan tindak lanjut; perangkat yang ditunjuk melaporkan hasil dan bukti.'}
    };
    const workflow=workflows[tab];
    if(!workflow)return;
    const cfg=configs[tab];if(!cfg)return;
    const esc=v=>String(v??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const money=v=>'Rp '+Number(v||0).toLocaleString('id-ID');
    const date=v=>v?new Date(v).toLocaleDateString('id-ID'):'—';
    root.innerHTML='<button type="button" class="secondary md-kades-back" data-kop-back>← Kembali ke Ruang Kepala Desa</button>'+
      '<header class="md-kades-head md-kop-head-'+tab+'"><div class="md-kades-icon" aria-hidden="true">▦</div><div><span class="pill">RUANG KERJA PIMPINAN · '+activeVillageName.toUpperCase()+'</span><h2>'+cfg.title+'</h2><p>'+cfg.intro+'</p></div></header>'+
      '<section class="md-kop-workflow"><h3>Alur kerja sesuai tugas Kepala Desa</h3><ol>'+workflow.steps.map(step=>'<li>'+step+'</li>').join('')+'</ol><p><strong>Batas kewenangan:</strong> '+workflow.decision+'</p></section>'+      (tab==='programMonitor'?'<section class="md-summary-panel md-program-oversight"><h3>Penugasan tindak lanjut pembangunan</h3><p>Hanya Kepala Desa yang menerbitkan arahan. Pelaksana yang ditunjuk mengirim pembaruan dan status pekerjaan.</p><form id="mdProgramFollowupForm" class="md-program-form"><label>Program pembangunan</label><select id="mdProgramFollowupProgram" required><option value="">Memuat program...</option></select><label>Judul tindak lanjut</label><input id="mdProgramFollowupTitle" maxlength="180" required placeholder="Contoh: Lengkapi dokumentasi pekerjaan jalan"><label>Arahan dan hasil yang diminta</label><textarea id="mdProgramFollowupInstruction" maxlength="3000" required placeholder="Tuliskan tindakan, keluaran, dan bukti yang wajib diserahkan"></textarea><div class="md-program-form-grid"><div><label>Pelaksana</label><select id="mdProgramFollowupAssignee" required><option value="">Memuat perangkat...</option></select></div><div><label>Tenggat</label><input id="mdProgramFollowupDue" type="date"></div><div><label>Prioritas</label><select id="mdProgramFollowupPriority"><option>Normal</option><option>Rendah</option><option>Tinggi</option><option>Mendesak</option></select></div></div><button type="submit" id="mdProgramFollowupSave">Simpan penugasan</button><span id="mdProgramFollowupMessage" class="md-task-message" role="status"></span></form><h3>Riwayat tindak lanjut</h3><div id="mdProgramFollowupList" class="md-program-record-list">Memuat penugasan...</div></section><section class="md-summary-panel md-program-oversight"><h3>Pemeriksaan lokasi dan temuan lapangan</h3><p>Catat hasil pemeriksaan Kepala Desa. Koordinat GPS bersifat opsional jika izin lokasi tidak tersedia.</p><form id="mdProgramInspectionForm" class="md-program-form"><label>Program pembangunan</label><select id="mdProgramInspectionProgram" required><option value="">Memuat program...</option></select><label>Jenis pemeriksaan</label><select id="mdProgramInspectionType"><option>Pemeriksaan</option><option>Kunjungan Lapangan</option><option>Verifikasi</option></select><label>Nama lokasi / titik pekerjaan</label><input id="mdProgramInspectionLocation" maxlength="240" placeholder="Nama dusun, ruas jalan, atau titik pekerjaan"><div class="md-program-form-grid"><div><label>Lintang (latitude)</label><input id="mdProgramInspectionLat" type="number" step="0.0000001" min="-90" max="90" placeholder="Belum direkam"></div><div><label>Bujur (longitude)</label><input id="mdProgramInspectionLng" type="number" step="0.0000001" min="-180" max="180" placeholder="Belum direkam"></div><div><label>Akurasi GPS (meter)</label><input id="mdProgramInspectionAccuracy" type="number" min="0" step="0.1" placeholder="Opsional"></div></div><button type="button" class="secondary" id="mdProgramGetGps">Ambil koordinat GPS</button><label>Temuan pemeriksaan</label><textarea id="mdProgramInspectionFindings" maxlength="3000" required placeholder="Catat kondisi fisik, kecocokan volume/kualitas, kendala, dan hal yang perlu diperiksa"></textarea><label>Rekomendasi / arahan</label><textarea id="mdProgramInspectionRecommendation" maxlength="3000" placeholder="Tulis tindak lanjut yang disarankan"></textarea><label>Foto / dokumen pendukung (opsional, maks. 10 MB)</label><input id="mdProgramInspectionFile" type="file" accept="image/jpeg,image/png,image/webp,application/pdf"><label>Keterangan foto / dokumen</label><input id="mdProgramInspectionCaption" maxlength="1500" placeholder="Minimal 5 karakter jika mengunggah file"><button type="submit" id="mdProgramInspectionSave">Simpan hasil pemeriksaan</button><span id="mdProgramInspectionMessage" class="md-task-message" role="status"></span></form><h3>Riwayat pemeriksaan lokasi</h3><div id="mdProgramInspectionList" class="md-program-record-list">Memuat pemeriksaan...</div></section>':'')+
      '<section class="md-summary-panel"><div class="md-summary-toolbar"><label>Periode <input id="mdKopMonth" type="month"></label><button type="button" class="secondary" id="mdKopRefresh">Muat ulang data</button></div>'+
      '<p id="mdKopMessage" class="md-task-message" role="status">Memuat data dari basis data desa...</p><div id="mdKopStats" class="md-summary-stats"></div>'+
      (tab==='finance'?'<section id="mdKopFinanceReview" class="md-kop-finance-review"><h3>Pengajuan Bendahara menunggu keputusan</h3><p>Periksa pengajuan sebelum Bendahara melakukan pembayaran. Keputusan ini tidak mengubah transaksi yang sudah tercatat.</p><div id="mdKopFinanceRequests">Memuat pengajuan...</div></section>':'')+
      '<label for="mdKopSearch">Cari catatan</label><input id="mdKopSearch" type="search" placeholder="Cari judul, lokasi, status, nomor dokumen...">'+
      '<div class="md-oversight-table"><table><thead id="mdKopHead"></thead><tbody id="mdKopRows"><tr><td>Memuat...</td></tr></tbody></table></div>'+
      '<div class="md-summary-exports"><button type="button" class="secondary" id="mdKopPrint">Cetak / Simpan PDF</button><button type="button" class="secondary" id="mdKopWord">Unduh Word (.doc)</button><button type="button" class="secondary" id="mdKopExcel">Unduh Excel (.xlsx)</button><button type="button" class="secondary" id="mdKopCsv">Unduh CSV</button><label class="md-kop-upload">Unggah PDF / Word / Excel<input id="mdKopFile" type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.webp"></label></div><p id="mdKopFileStatus" class="md-task-message" role="status">Berkas diunggah ke Arsip Digital privat Desa '+activeVillageName+'.</p>'+
      '<p class="md-summary-privacy">Data dibatasi ke Desa '+activeVillageName+' dan hak akses akun. Panel ini adalah alat pemantauan pimpinan; bukan pengganti pencatatan teknis oleh Sekdes, Operator, atau Bendahara.</p></section>';
    root.querySelector('[data-kop-back]').onclick=()=>mount(options);
    const msg=root.querySelector('#mdKopMessage'),thead=root.querySelector('#mdKopHead'),tbody=root.querySelector('#mdKopRows'),period=root.querySelector('#mdKopMonth'),search=root.querySelector('#mdKopSearch');
    period.value=new Date().toISOString().slice(0,7);
    let rows=[],headers=[],financeRequests=[];
    const financeQueue=root.querySelector('#mdKopFinanceRequests');
    async function loadFinanceRequests(){ if(!financeQueue)return; financeQueue.textContent='Memuat pengajuan Bendahara...'; try{
      const {data,error}=await db.from('office_finance_requests').select('id,fiscal_year,funding_source,request_date,description,category,amount,status,review_note,created_at').eq('village_id',villageId).eq('status','menunggu_persetujuan').order('created_at',{ascending:false}).limit(200);
      if(error)throw error;financeRequests=data||[];
      financeQueue.innerHTML=financeRequests.length?financeRequests.map(x=>'<article class="md-kop-finance-request"><strong>'+esc(x.description)+'</strong> · '+money(x.amount)+'<p>'+esc(x.category)+' · Dana '+esc(x.funding_source)+' · Tahun '+esc(x.fiscal_year)+' · '+date(x.request_date)+'</p><label for="mdKopFinanceNote-'+esc(x.id)+'">Catatan pemeriksaan / alasan penolakan</label><textarea id="mdKopFinanceNote-'+esc(x.id)+'" maxlength="2000" rows="2" placeholder="Wajib jika Tidak Setuju (minimal 3 karakter)"></textarea><button type="button" data-finance-decision="disetujui" data-finance-id="'+esc(x.id)+'">Setuju</button> <button type="button" class="secondary" data-finance-decision="ditolak" data-finance-id="'+esc(x.id)+'">Tidak Setuju</button></article>').join(''):'<p>Tidak ada pengajuan yang menunggu keputusan.</p>';
    }catch(err){financeQueue.textContent='Pengajuan tidak dapat dimuat: '+(err.message||'Kesalahan database');}}
    if(financeQueue)financeQueue.addEventListener('click',async event=>{const button=event.target.closest('[data-finance-decision]');if(!button||button.disabled)return;const decision=button.dataset.financeDecision,id=button.dataset.financeId,note=financeQueue.querySelector('#mdKopFinanceNote-'+id)?.value.trim()||'';if(decision==='ditolak'&&note.length<3){msg.textContent='Alasan Tidak Setuju wajib diisi minimal 3 karakter.';return;}if(note.length>2000){msg.textContent='Catatan maksimal 2.000 karakter.';return;}const label=decision==='disetujui'?'Setuju':'Tidak Setuju';if(!window.confirm('Konfirmasi '+label+' untuk pengajuan ini?'))return;button.disabled=true;try{const {error}=await db.rpc('office_review_finance_request',{p_request_id:id,p_decision:decision,p_note:note||null});if(error)throw error;msg.textContent='Keputusan '+label+' berhasil disimpan.';await load();}catch(err){msg.textContent='Keputusan gagal: '+(err.message||'Kesalahan database');button.disabled=false;}});
    if(!allowed){msg.textContent='Akses ditolak. Akun Kepala Desa dengan penugasan desa yang sah diperlukan.';root.querySelector('#mdKopRefresh').disabled=true;return;}
    function render(){
      const term=search.value.trim().toLowerCase();
      const visible=rows.filter(r=>!term||Object.values(r).some(v=>String(v??'').toLowerCase().includes(term)));
      thead.innerHTML='<tr>'+headers.map(h=>'<th>'+esc(h[1])+'</th>').join('')+'</tr>';
      tbody.innerHTML=visible.map(r=>'<tr>'+headers.map(h=>'<td>'+((h[0]==='file_preview'||h[0]==='file_download')&&r[h[0]]?'<a href="'+esc(r[h[0]])+'" target="_blank" rel="noopener">Buka / Unduh</a>':esc(h[2]?h[2](r[h[0]],r):r[h[0]]))+'</td>').join('')+'</tr>').join('')||'<tr><td colspan="'+headers.length+'">Tidak ada catatan pada periode/pencarian ini.</td></tr>';
      msg.textContent=visible.length+' dari '+rows.length+' catatan ditampilkan.';
    }
    function stats(items){root.querySelector('#mdKopStats').innerHTML=items.map(x=>'<article class="md-summary-stat"><span>'+esc(x[0])+'</span><strong>'+esc(typeof x[1]==='number'?x[1].toLocaleString('id-ID'):x[1])+'</strong></article>').join('');}
    async function load(){
      const btn=root.querySelector('#mdKopRefresh');btn.disabled=true;msg.textContent='Mengambil data sesuai hak akses...';rows=[];headers=[];
      try{
        if(tab==='programMonitor'){
          let q=db.from('office_village_programs').select('id,title,category,description,funding_source,budget_estimate,period_start,period_end,progress_percent,progress_note,evidence_note,status,review_note,updated_at').eq('village_id',villageId).order('period_start',{ascending:false}).limit(300);
          if(period.value)q=q.gte('period_start',period.value+'-01').lt('period_start',new Date(Number(period.value.slice(0,4)),Number(period.value.slice(5,7)),1).toISOString().slice(0,10));
          const [programResult,evidenceResult,financeResult]=await Promise.all([
            q,
            db.from('office_village_program_evidence').select('program_id,phase').eq('village_id',villageId).limit(1500),
            db.from('office_village_program_finance').select('program_id,entry_type,amount').eq('village_id',villageId).limit(1500)
          ]);
          if(programResult.error)throw programResult.error;
          if(evidenceResult.error)throw evidenceResult.error;
          if(financeResult.error)throw financeResult.error;
          rows=programResult.data||[];
          const evidenceByProgram=new Map(),financeByProgram=new Map();
          (evidenceResult.data||[]).forEach(x=>{const a=evidenceByProgram.get(x.program_id)||{total:0,phases:new Set()};a.total++;a.phases.add(String(x.phase||'').toLowerCase());evidenceByProgram.set(x.program_id,a);});
          (financeResult.data||[]).forEach(x=>{const a=financeByProgram.get(x.program_id)||0;financeByProgram.set(x.program_id,a+Number(x.amount||0));});
          const today=new Date();today.setHours(0,0,0,0);
          rows=rows.map(x=>{
            const end=x.period_end?new Date(x.period_end+'T00:00:00'):null;
            const progress=Math.max(0,Math.min(100,Number(x.progress_percent||0)));
            const late=!!(end&&end<today&&progress<100&&!/selesai/i.test(x.status||''));
            const risk=late?'Terlambat':(/kendala|terhenti|bermasalah/i.test(x.progress_note||'')?'Perlu perhatian':progress>=100||/selesai/i.test(x.status||'')?'Selesai':progress===0?'Belum dimulai':'Berjalan');
            const ev=evidenceByProgram.get(x.id)||{total:0,phases:new Set()};
            return {...x,progress_percent:progress,monitor_status:risk,evidence_count:ev.total,evidence_phases:[...ev.phases].join(', ')||'Belum ada',finance_recorded:financeByProgram.get(x.id)||0,days_to_target:end?Math.ceil((end-today)/86400000):null};
          });
          headers=[['title','Nama kegiatan'],['category','Bidang'],['funding_source','Sumber dana'],['budget_estimate','Pagu rencana',v=>money(v)],['period_start','Mulai',date],['period_end','Target selesai',date],['progress_percent','Progres',v=>Number(v||0)+'%'],['monitor_status','Indikator pengawasan'],['evidence_count','Bukti foto/dokumen'],['finance_recorded','Catatan nilai realisasi',money],['progress_note','Kendala / perkembangan'],['review_note','Catatan pemeriksaan']];
          const avg=rows.length?Math.round(rows.reduce((n,x)=>n+Number(x.progress_percent||0),0)/rows.length):0;
          stats([['Program',rows.length],['Rata-rata progres',avg+'%'],['Terlambat',rows.filter(x=>x.monitor_status==='Terlambat').length],['Perlu perhatian',rows.filter(x=>x.monitor_status==='Perlu perhatian').length],['Bukti belum ada',rows.filter(x=>!x.evidence_count).length],['Selesai',rows.filter(x=>x.monitor_status==='Selesai').length]]);
        }else if(tab==='programFinance'){
          const [p,f]=await Promise.all([
            db.from('office_village_programs').select('id,title,category,budget_estimate,status').eq('village_id',villageId).limit(300),
            db.from('office_village_program_finance').select('program_id,entry_type,entry_date,amount,description,reference_number,evidence_reference').eq('village_id',villageId).order('entry_date',{ascending:false}).limit(1000)
          ]);
          if(p.error)throw p.error;if(f.error)throw f.error;
          const names=new Map((p.data||[]).map(x=>[x.id,x]));
          rows=(f.data||[]).map(x=>({...x,program_title:names.get(x.program_id)?.title||'Program tidak ditemukan'}));
          headers=[['program_title','Nama program'],['entry_date','Tanggal',date],['entry_type','Jenis catatan'],['amount','Nilai',money],['description','Uraian'],['reference_number','Nomor bukti'],['evidence_reference','Referensi bukti']];
          const total=(type)=>rows.filter(x=>x.entry_type===type).reduce((n,x)=>n+Number(x.amount||0),0);
          stats([['Program terdaftar',(p.data||[]).length],['Catatan realisasi',rows.length],['Pencairan',money(total('Pencairan'))],['Pengeluaran',money(total('Pengeluaran'))]]);
        }else if(tab==='programEvidence'){
          const {data,error}=await db.from('office_village_program_evidence').select('program_id,phase,captured_at,caption,file_path,mime_type,file_size_bytes').eq('village_id',villageId).order('captured_at',{ascending:false}).limit(150);
          if(error)throw error;const p=await db.from('office_village_programs').select('id,title').eq('village_id',villageId).limit(300);if(p.error)throw p.error;
          const names=new Map((p.data||[]).map(x=>[x.id,x.title]));rows=(data||[]).map(x=>({...x,program_title:names.get(x.program_id)||'Program tidak ditemukan'}));
          headers=[['program_title','Program'],['phase','Tahap dokumentasi'],['captured_at','Tanggal foto/dokumen',date],['caption','Keterangan'],['mime_type','Jenis file'],['file_size_bytes','Ukuran',v=>Math.round(Number(v||0)/1024)+' KB']];
          stats([['Dokumentasi',rows.length],['Sebelum',rows.filter(x=>/sebelum/i.test(x.phase)).length],['Proses',rows.filter(x=>/proses/i.test(x.phase)).length],['Sesudah',rows.filter(x=>/sesudah/i.test(x.phase)).length]]);
          for(const row of rows){try{const signed=await db.storage.from('office-program-evidence').createSignedUrl(row.file_path,300);row.file_preview=signed.data?.signedUrl||'';}catch(_){row.file_preview='';}}
          if(rows.some(x=>x.file_preview))headers.push(['file_preview','Pratinjau file',v=>v?'Tautan sementara tersedia':'Tidak tersedia']);
        }else if(tab==='finance'){
          await loadFinanceRequests();
          let q=db.from('office_finance_entries').select('entry_date,direction,category,description,amount,reference_number,proof_number,account_code,funding_source').eq('village_id',villageId).order('entry_date',{ascending:false}).limit(1000);
          if(period.value)q=q.gte('entry_date',period.value+'-01').lt('entry_date',new Date(Number(period.value.slice(0,4)),Number(period.value.slice(5,7)),1).toISOString().slice(0,10));
          const {data,error}=await q;if(error)throw error;rows=data||[];
          headers=[['entry_date','Tanggal',date],['direction','Arus'],['category','Kategori'],['description','Uraian'],['amount','Nilai',money],['account_code','Kode rekening'],['funding_source','Sumber dana'],['reference_number','Nomor referensi'],['proof_number','Nomor bukti']];
          const sum=(v)=>rows.filter(x=>x.direction===v).reduce((n,x)=>n+Number(x.amount||0),0);
          stats([['Transaksi',rows.length],['Penerimaan',money(sum('Pemasukan'))],['Pengeluaran',money(sum('Pengeluaran'))],['Saldo bersih',money(sum('Pemasukan')-sum('Pengeluaran'))]]);
        }else if(tab==='reports'){
          const [a,s,f]=await Promise.all([
            db.from('office_activities').select('title,activity_date,status,progress,pic_name,progress_note,review_note').eq('village_id',villageId).order('activity_date',{ascending:false}).limit(300),
            db.from('office_village_service_reports').select('report_month,service_category,requests_received,requests_completed,requests_pending,average_completion_days,obstacles,follow_up_plan').eq('village_id',villageId).order('report_month',{ascending:false}).limit(300),
            db.from('office_village_field_reports').select('dusun,report_type,title,priority,status,created_at,review_note').eq('village_id',villageId).order('created_at',{ascending:false}).limit(300)
          ]);
          if(a.error)throw a.error;if(s.error)throw s.error;if(f.error)throw f.error;
          rows=[...(a.data||[]).map(x=>({...x,record_type:'Kegiatan pemerintahan',record_date:x.activity_date})),...(s.data||[]).map(x=>({...x,record_type:'Laporan pelayanan',record_date:x.report_month,detail:'Masuk '+x.requests_received+' · Selesai '+x.requests_completed+' · Tertunda '+x.requests_pending,progress_note:x.obstacles,review_note:x.follow_up_plan})),...(f.data||[]).map(x=>({...x,record_type:'Laporan dusun',record_date:x.created_at,detail:x.dusun+' · '+x.priority}))].sort((x,y)=>String(y.record_date||'').localeCompare(String(x.record_date||'')));
          headers=[['record_date','Tanggal',date],['record_type','Jenis laporan'],['title','Judul / bidang'],['status','Status'],['progress','Progres',v=>v==null?'—':Number(v)+'%'],['pic_name','Penanggung jawab'],['detail','Ringkasan'],['progress_note','Kendala'],['review_note','Evaluasi / tindak lanjut']];
          stats([['Total catatan',rows.length],['Kegiatan',(a.data||[]).length],['Laporan pelayanan',(s.data||[]).length],['Laporan dusun',(f.data||[]).length]]);
        }else if(tab==='archive'){
          const village=await db.from('office_villages').select('name').eq('id',villageId).maybeSingle();if(village.error)throw village.error;
          if(!village.data?.name)throw new Error('Nama desa tidak dapat diverifikasi.');
          const {data,error}=await db.from('office_documents').select('title,category,description,target_type,target_name,file_name,file_path,mime_type,file_size,created_at,archive_code').eq('target_type','desa').eq('target_name',village.data.name).order('created_at',{ascending:false}).limit(500);
          if(error)throw error;rows=data||[];
          headers=[['archive_code','Kode arsip'],['title','Nama dokumen'],['category','Kategori'],['description','Keterangan'],['file_name','Nama file'],['mime_type','Format'],['file_size','Ukuran',v=>Math.round(Number(v||0)/1024)+' KB'],['created_at','Tanggal arsip',date],['file_download','Unduh',v=>v]];
          for(const row of rows){try{const signed=await db.storage.from('office-archives').createSignedUrl(row.file_path,300);row.file_download=signed.data?.signedUrl||'';}catch(_){row.file_download='';}}
          stats([['Dokumen tersimpan',rows.length],['Keputusan',rows.filter(x=>/keputusan/i.test(x.category||'')).length],['Dokumen resmi',rows.filter(x=>/resmi|pemerintahan/i.test(x.category||'')).length]]);
        }else if(tab==='circulars'){
          const {data,error}=await db.from('office_correspondence').select('direction,reference_number,subject,received_at,status,disposition,assignment_instruction,due_date,follow_up_status,follow_up_note').or('village_id.eq.'+villageId+',assigned_village_id.eq.'+villageId).order('received_at',{ascending:false}).limit(500);
          if(error)throw error;rows=(data||[]).filter(x=>/kecamatan|camat/i.test([x.direction,x.subject,x.disposition,x.assignment_instruction].join(' ')));
          headers=[['received_at','Tanggal',date],['reference_number','Nomor surat'],['subject','Perihal / instruksi'],['direction','Arah surat'],['disposition','Disposisi'],['assignment_instruction','Instruksi tindak lanjut'],['due_date','Tenggat',date],['follow_up_status','Status tindak lanjut'],['follow_up_note','Catatan hasil']];
          stats([['Instruksi ditemukan',rows.length],['Belum ditindaklanjuti',rows.filter(x=>!x.follow_up_status||/belum/i.test(x.follow_up_status)).length],['Selesai',rows.filter(x=>/selesai/i.test(x.follow_up_status||'')).length]]);
        }
        render();
      }catch(err){rows=[];headers=[];thead.innerHTML='';tbody.innerHTML='<tr><td>Data tidak dapat dimuat: '+esc(err?.message||'Kesalahan database')+'. Periksa skema dan kebijakan akses; tidak ada data yang diubah.</td></tr>';root.querySelector('#mdKopStats').innerHTML='';msg.textContent='Pemeriksaan diperlukan.';}
      finally{btn.disabled=false;}
    }
    if(tab==='programMonitor')setupProgramOversight(root,db,villageId,user);
    root.querySelector('#mdKopRefresh').onclick=load;period.onchange=load;search.oninput=render;

    root.querySelector('#mdKopExcel').onclick=()=>{
      if(!rows.length){msg.textContent='Tidak ada data untuk diekspor.';return;}
      if(!window.XLSX){msg.textContent='Pustaka Excel belum tersedia. Muat ulang halaman.';return;}
      const exportHeaders=headers.filter(h=>!['file_download','file_preview'].includes(h[0]));const matrix=[exportHeaders.map(h=>h[1]),...rows.map(r=>exportHeaders.map(h=>String(h[2]?h[2](r[h[0]],r):r[h[0]]??'')))];
      const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(matrix),'Laporan Kepala Desa');
      XLSX.writeFile(wb,'kepala-desa-'+tab+'-'+activeVillageSlug+'-'+new Date().toISOString().slice(0,10)+'.xlsx');
    };
    root.querySelector('#mdKopWord').onclick=()=>{
      if(!rows.length){msg.textContent='Tidak ada data untuk diekspor.';return;}
      const matrix=[headers.map(h=>h[1]),...rows.map(r=>headers.map(h=>String(h[2]?h[2](r[h[0]],r):r[h[0]]??'')))];
      const html='<!doctype html><html><head><meta charset="utf-8"><title>'+esc(cfg.title)+'</title></head><body><h1>PEMERINTAH DESA '+activeVillageName.toUpperCase()+'</h1><h2>'+esc(cfg.title)+'</h2><p>Dicetak '+new Date().toLocaleString('id-ID')+'</p><table border="1" cellspacing="0" cellpadding="5">'+matrix.map((row,i)=>'<tr>'+row.map(v=>i?'<td>'+esc(v)+'</td>':'<th>'+esc(v)+'</th>').join('')+'</tr>').join('')+'</table></body></html>';
      const blob=new Blob(['\\ufeff',html],{type:'application/msword;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='kepala-desa-'+tab+'-'+activeVillageSlug+'.doc';a.click();URL.revokeObjectURL(url);
    };
    root.querySelector('#mdKopFile').onchange=async e=>{
      const file=e.target.files?.[0];if(!file)return;const status=root.querySelector('#mdKopFileStatus');status.textContent='Memeriksa berkas...';
      try{
        if(file.size<1||file.size>20*1024*1024)throw new Error('Ukuran berkas maksimal 20 MB.');
        const ext=(file.name.split('.').pop()||'').toLowerCase(),types={pdf:'application/pdf',doc:'application/msword',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',xls:'application/vnd.ms-excel',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp'};
        if(!types[ext]||(file.type&&file.type!==types[ext]))throw new Error('Format berkas tidak didukung atau tipe file tidak cocok.');
        const village=await db.from('office_villages').select('name').eq('id',villageId).maybeSingle();if(village.error)throw village.error;if(!village.data?.name)throw new Error('Nama desa tidak dapat diverifikasi.');
        const clean=file.name.replace(/[^a-zA-Z0-9._-]/g,'_').slice(-110),path=user.id+'/'+crypto.randomUUID()+'-'+clean;
        const up=await db.storage.from('office-archives').upload(path,file,{cacheControl:'3600',upsert:false,contentType:file.type||types[ext]});if(up.error)throw up.error;
        const saved=await db.rpc('office_archive_create_document',{p_title:cfg.title+' - '+file.name,p_category:({programMonitor:'Perencanaan',programFinance:'Keuangan',programEvidence:'Kegiatan',finance:'Keuangan',reports:'Laporan',archive:'Arsip Umum',circulars:'Surat'})[tab]||'Lainnya',p_description:'Unggahan dari ruang Kepala Desa: '+cfg.title,p_target_type:'desa',p_target_name:village.data.name,p_file_path:path,p_file_name:file.name,p_mime_type:file.type||types[ext],p_file_size:file.size});
        if(saved.error){await db.storage.from('office-archives').remove([path]);throw saved.error;}
        status.textContent='Berkas berhasil disimpan pada Arsip Digital privat. Buka menu Arsip untuk melihat dan mengunduh.';e.target.value='';
      }catch(err){status.textContent='Unggah gagal: '+(err.message||'Periksa akses arsip.');}
    };
    root.querySelector('#mdKopCsv').onclick=()=>{
      if(!rows.length){msg.textContent='Tidak ada data untuk diekspor.';return;}
      const exportHeaders=headers.filter(h=>!['file_download','file_preview'].includes(h[0]));const csv=[exportHeaders.map(h=>h[1]),...rows.map(r=>exportHeaders.map(h=>String(h[2]?h[2](r[h[0]],r):r[h[0]]??'').replace(/"/g,'""')))].map(row=>row.map(v=>'"'+String(v??'')+'"').join(',')).join('\r\n');
      const blob=new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='kepala-desa-'+tab+'-'+activeVillageSlug+'-'+new Date().toISOString().slice(0,10)+'.csv';a.click();URL.revokeObjectURL(url);
    };
    root.querySelector('#mdKopPrint').onclick=()=>{
      if(!rows.length){msg.textContent='Tidak ada data untuk dicetak.';return;}
      const w=window.open('','_blank','width=1100,height=800');if(!w){msg.textContent='Izinkan pop-up untuk mencetak atau menyimpan PDF.';return;}
      const printHeaders=headers.filter(h=>!['file_download','file_preview'].includes(h[0]));const body=[printHeaders.map(h=>h[1]),...rows.map(r=>printHeaders.map(h=>h[2]?h[2](r[h[0]],r):r[h[0]]??'—'))];
      w.document.write('<!doctype html><html lang="id"><meta charset="utf-8"><title>'+esc(cfg.title)+'</title><style>body{font:11px Arial;margin:20px}h1,h2{text-align:center}table{width:100%;border-collapse:collapse}td,th{border:1px solid #777;padding:6px;text-align:left;vertical-align:top}th{background:#eee}</style><h1>PEMERINTAH DESA '+activeVillageName.toUpperCase()+'</h1><h2>'+esc(cfg.title)+'</h2><p>Dicetak '+new Date().toLocaleString('id-ID')+'</p><table>'+body.map((r,i)=>'<tr>'+r.map(v=>i?'<td>'+esc(v)+'</td>':'<th>'+esc(v)+'</th>').join('')+'</tr>').join('')+'</table></html>');w.document.close();w.onload=()=>w.print();
    };
    load();
  }

  function mount(options){
    activeVillageName=String(options?.villageName||'Wawongkolono').trim()||'Wawongkolono';
    activeVillageSlug=activeVillageName.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'desa';
    const root=options&&options.root;
    if(!root)return false;
    const onNavigate=options.onNavigate||function(){};
    if(!options.db||!options.user)return false;
    root.classList.remove('hidden');
    const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const app=root.closest('#app');
    if(app)app.classList.add('md-kades-app');
    root.classList.add('md-kades-dashboard');
    root.innerHTML=
      '<section class="md-kades-hero"><div class="md-kades-brand"><span class="md-kades-brand-mark">🏛️</span><div><strong>MENUI DIGITAL</strong><small>Pemerintah Desa '+esc(activeVillageName)+'</small></div></div><div class="md-kades-hero-copy"><span class="md-kades-eyebrow">RUANG KERJA RESMI · AKSES TERBATAS</span><h2>Memimpin Desa, Membangun Masa Depan</h2><p>Pusat kendali Kepala Desa untuk pemerintahan, pelayanan, pembangunan, dan pertanggungjawaban.</p><div class="md-kades-profile"><span class="md-kades-avatar">👤</span><span><b>'+esc(options.profile?.full_name||options.profile?.username||'Kepala Desa')+'</b><small>Kepala Desa · '+esc(activeVillageName)+'</small></span><span class="md-kades-active">● Aktif</span></div></div><div class="md-kades-hero-actions"><span class="md-kades-village-tag">DESA '+esc(activeVillageName).toUpperCase()+'</span><span class="md-kades-logout-slot"><button type="button" class="md-kades-logout-proxy">Keluar</button></span></div></section>'+
      '<section class="md-kades-intro"><div><span class="md-kades-eyebrow">DASHBOARD PIMPINAN DESA</span><h2>Selamat bekerja</h2><p>Pilih bidang tugas untuk membuka ruang kerja dan memeriksa laporan terbaru.</p></div><div class="md-kades-date">🗓️ <span>Ruang kerja internal</span></div></section>'+
      '<section class="md-kades-flow" aria-label="Alur kerja Kepala Desa"><div class="md-kades-section-heading"><div><span class="md-kades-eyebrow">TATA KELOLA</span><h3>Alur kerja dan pengambilan keputusan</h3></div><span class="md-kades-section-note">7 tahap pengawasan</span></div><div class="md-kades-flow-list">'+flow.map((step,index)=>'<article class="md-kades-flow-step"><span class="md-kades-step-no">'+step[0]+'</span><div><strong>'+step[1]+'</strong><p>'+step[2]+'</p></div></article>').join('')+'</div></section>'+
      groups.map((group,index)=>'<section class="md-kades-group md-kades-group-'+index+'"><div class="md-kades-group-head"><div class="md-kades-group-letter">'+String.fromCharCode(65+index)+'</div><div><h3>'+group.title.replace(/^[A-D]\.\s*/,'')+'</h3><p>'+group.description+'</p></div></div><div class="md-kades-grid">'+group.items.map(item=>'<button type="button" class="md-kades-item" data-kades-tab="'+item[0]+'"><span class="md-kades-item-photo md-kades-photo-'+item[0]+'" aria-hidden="true"></span><span class="md-kades-item-content"><span class="md-kades-item-icon" aria-hidden="true">'+item[3]+'</span><strong>'+item[1]+' <span class="md-kades-badge hidden" data-kades-badge="'+item[0]+'">0</span></strong><small>'+item[2]+'</small><span class="md-kades-open">Buka ruang kerja <b>→</b></span></span></button>').join('')+'</div></section>').join('')+
      '<section class="md-kades-docs"><div><span class="md-kades-eyebrow">STANDAR PENGELOLAAN</span><h3>Dokumen, laporan, dan akuntabilitas</h3><p>Gunakan fitur cetak, PDF, Excel, dan Word sesuai jenis dokumen yang tersedia pada setiap ruang kerja.</p></div><div class="md-kades-warning"><strong>Prinsip kewenangan:</strong> Kepala Desa mengarahkan, memeriksa, menyetujui, dan mengawasi. Sekretaris Desa mengoordinasikan administrasi; Operator mengelola input teknis; Bendahara mencatat transaksi; perangkat wilayah menyampaikan laporan.</div></section>';
    async function refreshKadesBadges(){
      const villageId=options.profile?.village_id;
      const userId=options.user?.id;
      if(!villageId)return;
      const setBadge=(tab,total,label)=>{
        const badge=root.querySelector('[data-kades-badge="'+tab+'"]');
        if(!badge)return;
        const value=Math.max(0,Number(total)||0);
        badge.textContent=value.toLocaleString('id-ID');
        badge.classList.toggle('hidden',value===0);
        badge.setAttribute('aria-label',label+': '+value);
        badge.title=label+': '+value;
      };
      const countVillage=async(table,filters)=>{
        let query=options.db.from(table).select('id',{count:'exact',head:true}).eq('village_id',villageId);
        if(filters)query=filters(query);
        const {count,error}=await query;
        if(error)throw error;
        return Number(count||0);
      };
      const run=async(tab,label,fn)=>{
        try{setBadge(tab,await fn(),label);}
        catch(error){const badge=root.querySelector('[data-kades-badge="'+tab+'"]');if(badge)badge.classList.add('hidden');console.warn('Hitungan kartu '+tab+' tidak tersedia:',error?.message||error);}
      };
      const jobs=[
        run('tasks','Tugas menunggu pemeriksaan',()=>options.db.from('office_tasks').select('id',{count:'exact',head:true}).eq('created_by',userId).eq('status','Menunggu Pemeriksaan').then(({count,error})=>{if(error)throw error;return count||0;})),
        run('agendas','Agenda desa mendatang',()=>options.db.from('office_agendas').select('id',{count:'exact',head:true}).eq('target_type','desa').eq('target_name',activeVillageName).in('status',['Dijadwalkan','Dikonfirmasi']).gte('start_at',new Date().toISOString()).then(({count,error})=>{if(error)throw error;return count||0;})),
        run('officeAttendance','Permohonan izin/cuti menunggu persetujuan',()=>countVillage('office_staff_leave_requests',q=>q.eq('status','pending'))),
        run('activities','Kegiatan belum selesai',()=>countVillage('office_activities',q=>q.neq('status','Selesai'))),
        run('residents','Jumlah penduduk aktif/tercatat',()=>countVillage('office_residents',q=>q.is('archived_at',null))),
        run('households','Jumlah keluarga terdata',()=>countVillage('office_households')),
        run('mutations','Mutasi menunggu keputusan Kepala Desa',()=>countVillage('office_resident_mutations',q=>q.eq('status','Diperiksa'))),
        run('letters','Surat menunggu persetujuan Kepala Desa',()=>countVillage('office_letters',q=>q.eq('status','Persetujuan'))),
        run('correspondence','Surat masuk belum didisposisi',()=>countVillage('office_correspondence',q=>q.eq('direction','Masuk').is('disposition',null))),
        run('serviceMonitor','Permohonan layanan masih tertunda',async()=>{const {data,error}=await options.db.from('office_village_service_reports').select('requests_pending').eq('village_id',villageId);if(error)throw error;return (data||[]).reduce((n,x)=>n+Math.max(0,Number(x.requests_pending)||0),0);}),
        run('fieldReports','Laporan dusun baru',()=>countVillage('office_village_field_reports',q=>q.eq('status','Baru'))),
        run('programMonitor','Program menunggu pemeriksaan',()=>countVillage('office_village_programs',q=>q.eq('status','Diajukan'))),
        run('programFinance','Catatan realisasi keuangan program',()=>countVillage('office_village_program_finance')),
        run('programEvidence','Bukti pembangunan belum diperiksa',()=>countVillage('office_village_program_evidence',q=>q.is('inspection_id',null))),
        run('finance','Pengajuan APBDes menunggu persetujuan',()=>countVillage('office_finance_requests',q=>q.eq('status','menunggu_persetujuan'))),
        run('reports','Laporan pelayanan tersimpan',()=>countVillage('office_village_service_reports')),
        run('archive','Dokumen desa tersimpan',()=>options.db.from('office_documents').select('id',{count:'exact',head:true}).eq('target_type','desa').eq('target_name',activeVillageName).then(({count,error})=>{if(error)throw error;return count||0;})),
        run('circulars','Instruksi Kecamatan belum ditindaklanjuti',()=>options.db.from('office_circular_receipts').select('id',{count:'exact',head:true}).eq('unit_type','desa').eq('unit_name',activeVillageName).in('followup_status',['Belum Ditindaklanjuti','Dalam Proses']).then(({count,error})=>{if(error)throw error;return count||0;}))
      ];
      await Promise.all(jobs);
    }
    refreshKadesBadges();
    if(window.__menuiKadesBadgeTimer)clearInterval(window.__menuiKadesBadgeTimer);
    window.__menuiKadesBadgeTimer=setInterval(()=>{if(!root.classList.contains('hidden'))refreshKadesBadges();},45000);
    const logout=document.getElementById('logout');
    const logoutProxy=root.querySelector('.md-kades-logout-proxy');
    if(logoutProxy&&logout)logoutProxy.addEventListener('click',()=>logout.click());
    root.querySelectorAll('[data-kades-tab]').forEach(button=>button.addEventListener('click',()=>{
      const tab=button.dataset.kadesTab;
      if(['programMonitor','programFinance','programEvidence','finance','reports','archive','circulars'].includes(tab)){renderKadesOperationalWorkspace(root,options,tab);root.scrollIntoView({behavior:'smooth',block:'start'});return;}
      if(['mutations','letters','correspondence','serviceMonitor','fieldReports'].includes(tab)){
        renderOversightWorkspace(root,options,tab);
        root.scrollIntoView({behavior:'smooth',block:'start'});
        return;
      }
      if(tab==='residents'||tab==='households'){
        renderVillageSummary(root,options,tab);
        root.scrollIntoView({behavior:'smooth',block:'start'});
        return;
      }
      if(tab==='activities'){
        if(!window.MenuiActivities||!options.db||!options.user){
          button.insertAdjacentHTML('beforeend','<small class="md-kades-unavailable">Modul kegiatan belum siap dimuat. Muat ulang halaman.</small>');
          return;
        }
        root.innerHTML='<button type="button" class="secondary md-kades-back" data-activities-back>← Kembali ke Ruang Kepala Desa</button><div id="mdKadesActivitiesWorkspace"></div>';
        root.querySelector('[data-activities-back]').addEventListener('click',()=>mount(options));
        window.MenuiActivities.mount({root:root.querySelector('#mdKadesActivitiesWorkspace'),db:options.db,user:options.user,profile:options.profile,villages:options.villages||[],currentVillage:options.profile.village_id});
        root.scrollIntoView({behavior:'smooth',block:'start'});
        return;
      }
      if(tab==='tasks'){renderTaskCommandCenter(root,options);root.scrollIntoView({behavior:'smooth',block:'start'});return;}
      if(tab==='agendas'){renderVillageAgenda(root,options);root.scrollIntoView({behavior:'smooth',block:'start'});return;}
      const target=document.getElementById(tab);
      if(!target||!target.classList.contains('module')){
        button.insertAdjacentHTML('beforeend','<small class="md-kades-unavailable">Ruang kerja belum tersedia pada halaman ini.</small>');
        button.disabled=true;
        return;
      }
      if(tab==='officeAttendance'){
        renderAttendanceMonitor(root,options);
        root.scrollIntoView({behavior:'smooth',block:'start'});
        return;
      }
      onNavigate(tab);
      root.classList.add('hidden');
      const back=document.createElement('button');
      back.type='button';back.className='secondary md-kades-back';back.textContent='← Kembali ke Ruang Kepala Desa';
      back.addEventListener('click',()=>{
        back.remove();target.classList.remove('active');target.style.removeProperty('display');target.hidden=true;
        root.classList.remove('hidden');root.scrollIntoView({behavior:'smooth',block:'start'});
      });
      target.prepend(back);
    }));
    return true;
  }
  window.MenuiWawongkolonoKepalaDesa={mount};
})();