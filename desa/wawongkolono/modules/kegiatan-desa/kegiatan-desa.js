(function(){
  'use strict';
  const BUCKET='office-activity-evidence';
  const CREATE_ROLES=['kepala_desa','sekretaris_desa','operator_desa'];
  const STATUS={
    'Rencana':'Rencana',
    'Menunggu Pemeriksaan':'Menunggu Pemeriksaan Sekdes',
    'Perlu Perbaikan':'Perlu Perbaikan',
    'Menunggu Persetujuan':'Menunggu Persetujuan Kepala Desa',
    'Disetujui':'Disetujui',
    'Ditolak':'Ditolak',
    'Berjalan':'Sedang Berjalan',
    'Menunggu Evaluasi':'Menunggu Evaluasi',
    'Perlu Tindak Lanjut':'Perlu Tindak Lanjut',
    'Selesai':'Selesai'
  };
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const dateText=s=>s?new Date(s+'T00:00:00').toLocaleDateString('id-ID'):'-';
  const moneyDate=()=>new Date().toLocaleDateString('id-ID');
  function mount(ctx){
    const root=ctx&&ctx.root;
    if(!root||!ctx.db||!ctx.profile||root.dataset.activitiesMounted==='1')return;
    root.dataset.activitiesMounted='1';
    const db=ctx.db, user=ctx.user, profile=ctx.profile, role=profile.role;
    const villageId=ctx.currentVillage||profile.village_id||null;
    const villageName=(ctx.villages||[]).find(v=>String(v.id)===String(villageId))?.name||'Desa Penugasan';
    let records=[], evidenceByActivity={}, busy=false;
    const canCreate=CREATE_ROLES.includes(role);
    const canReview=role==='sekretaris_desa';
    const canApprove=role==='kepala_desa';
    const canProgress=['operator_desa','sekretaris_desa','kepala_desa','kaur_desa','kasi_desa'].includes(role);
    const statusLabel=s=>STATUS[s]||s||'Belum diatur';
    const say=(msg,isError)=>{const el=root.querySelector('#menuiActivityMessage');if(el){el.className='ma-message'+(isError?' error':'');el.textContent=msg;}};
    const escAttr=esc;
    const statusClass=s=>s==='Selesai'?'done':(['Ditolak','Perlu Perbaikan'].includes(s)?'warn':(['Disetujui','Berjalan','Menunggu Evaluasi','Perlu Tindak Lanjut'].includes(s)?'active':'pending')); 
    function formHtml(){
      if(!canCreate)return '<div class="ma-note">Akses pencatatan kegiatan hanya untuk Kepala Desa, Sekretaris Desa, dan Operator Desa. Jabatan lain dapat melihat daftar sesuai hak akses akun.</div>';
      return '<form id="menuiActivityCreate" class="ma-form">'+
        '<div class="ma-form-head"><div><h3>Catat Rencana Kegiatan Desa</h3><p>Pengajuan akan diperiksa Sekretaris Desa sebelum dimintakan persetujuan Kepala Desa.</p></div><span class="ma-chip">Tahap 1 · Pengajuan</span></div>'+
        '<div class="ma-grid"><div><label>Nama program / kegiatan *</label><input name="title" maxlength="180" required placeholder="Contoh: Kerja Bakti Lingkungan"></div>'+
        '<div><label>Penanggung jawab / PIC *</label><input name="pic_name" maxlength="140" required placeholder="Nama petugas atau pelaksana"></div>'+
        '<div><label>Lokasi kegiatan</label><input name="location" maxlength="180" placeholder="Dusun / lokasi"></div>'+
        '<div><label>Tanggal pelaksanaan</label><input name="activity_date" type="date"></div>'+
        '<div><label>Target penyelesaian</label><input name="target_date" type="date"></div></div>'+
        '<label>Tujuan kegiatan</label><textarea name="purpose" maxlength="2000" rows="2" placeholder="Jelaskan tujuan dan manfaat kegiatan"></textarea>'+
        '<label>Uraian / rencana pelaksanaan</label><textarea name="description" maxlength="4000" rows="3" placeholder="Uraian singkat kegiatan, sasaran, dan kebutuhan pelaksanaan"></textarea>'+
        '<button type="submit" class="ma-primary">Kirim untuk Pemeriksaan Sekdes</button></form>';
    }
    function actionHtml(a){
      let out='';
      if(CREATE_ROLES.includes(role)&&role==='operator_desa'&&a.status==='Perlu Perbaikan'){out+='<button type="button" data-ma-action="resubmit" data-id="'+a.id+'">Kirim Ulang Setelah Perbaikan</button>';}
      if(canReview&&a.status==='Menunggu Pemeriksaan'){
        out+='<button type="button" data-ma-action="review-ok" data-id="'+a.id+'">Lengkapkan & Teruskan</button><button type="button" class="ma-light" data-ma-action="review-fix" data-id="'+a.id+'">Minta Perbaikan</button>';
      }
      if(canApprove&&a.status==='Menunggu Persetujuan'){
        out+='<button type="button" data-ma-action="approve" data-id="'+a.id+'">Setujui Kegiatan</button><button type="button" class="ma-light" data-ma-action="reject" data-id="'+a.id+'">Tolak</button>';
      }
      if(canProgress&&['Disetujui','Berjalan','Perlu Tindak Lanjut'].includes(a.status)){
        out+='<button type="button" data-ma-action="progress" data-id="'+a.id+'">Perbarui Progres</button>';
      }
      if(canApprove&&a.status==='Menunggu Evaluasi'){
        out+='<button type="button" data-ma-action="finish" data-id="'+a.id+'">Evaluasi & Tutup</button><button type="button" class="ma-light" data-ma-action="followup" data-id="'+a.id+'">Minta Tindak Lanjut</button>';
      }
      return out?'<div class="ma-actions">'+out+'</div>':'';
    }
    function cardHtml(a){
      const files=evidenceByActivity[a.id]||[];
      const evidence=files.map(f=>'<a class="ma-file" href="'+escAttr(f.url||'#')+'" target="_blank" rel="noopener">📎 '+esc(f.file_name)+' · '+esc(f.caption)+'</a>').join('');
      const upload=canProgress&&['Disetujui','Berjalan','Perlu Tindak Lanjut','Menunggu Evaluasi','Selesai'].includes(a.status)
        ?'<form class="ma-evidence-form" data-evidence-form="'+a.id+'"><label>Tambah foto / PDF bukti kegiatan</label><div class="ma-grid"><input type="text" name="caption" maxlength="500" required placeholder="Keterangan foto / dokumen"><input type="file" name="file" accept="image/jpeg,image/png,image/webp,application/pdf" required></div><button type="submit" class="ma-light">Unggah Bukti</button></form>':'';
      return '<article class="ma-card" data-activity-card="'+a.id+'"><div class="ma-card-top"><div><h3>'+esc(a.title)+'</h3><p>'+esc(a.location||'Lokasi belum dicatat')+' · '+dateText(a.activity_date)+'</p></div><span class="ma-status '+statusClass(a.status)+'">'+esc(statusLabel(a.status))+'</span></div>'+
        '<div class="ma-progress"><div><span>Progres</span><strong>'+Number(a.progress||0)+'%</strong></div><div class="ma-track"><i style="width:'+Math.max(0,Math.min(100,Number(a.progress||0)))+'%"></i></div></div>'+
        '<div class="ma-facts"><div><small>PIC</small><b>'+esc(a.pic_name||'-')+'</b></div><div><small>Target</small><b>'+dateText(a.target_date)+'</b></div></div>'+
        (a.purpose?'<p class="ma-detail"><b>Tujuan:</b> '+esc(a.purpose)+'</p>':'')+
        (a.description?'<p class="ma-detail">'+esc(a.description)+'</p>':'')+
        (a.progress_note?'<p class="ma-detail"><b>Catatan progres:</b> '+esc(a.progress_note)+'</p>':'')+
        (a.review_note?'<p class="ma-review"><b>Catatan pemeriksaan/evaluasi:</b> '+esc(a.review_note)+'</p>':'')+
        (evidence?'<div class="ma-files"><b>Bukti kegiatan</b>'+evidence+'</div>':'')+upload+actionHtml(a)+'</article>';
    }
    function render(){
      const total=records.length,done=records.filter(x=>x.status==='Selesai').length,active=records.filter(x=>['Disetujui','Berjalan','Menunggu Evaluasi','Perlu Tindak Lanjut'].includes(x.status)).length,waiting=records.filter(x=>['Menunggu Pemeriksaan','Menunggu Persetujuan'].includes(x.status)).length;
      root.innerHTML='<section class="ma-shell"><div class="ma-heading"><div><h2>Program dan Kegiatan Pemerintahan Desa</h2><p>'+esc(villageName)+' · Alur kerja terpantau dari pengajuan sampai arsip.</p></div><button type="button" class="ma-light" id="menuiActivityRefresh">Muat Ulang</button></div>'+
        '<div class="ma-stats"><div><b>'+total+'</b><span>Total kegiatan</span></div><div><b>'+waiting+'</b><span>Menunggu pemeriksaan / persetujuan</span></div><div><b>'+active+'</b><span>Dalam pelaksanaan</span></div><div><b>'+done+'</b><span>Selesai</span></div></div>'+
        formHtml()+'<section class="ma-export"><div><h3>Ekspor dan Cetak Laporan Kegiatan</h3><p>Gunakan data kegiatan yang tampil pada ruang kerja ini.</p></div><div class="ma-actions"><button type="button" class="ma-light" id="menuiActivityPrint">Cetak</button><button type="button" class="ma-light" id="menuiActivityPdf">Unduh PDF</button><button type="button" class="ma-light" id="menuiActivityWord">Unduh Word (.doc)</button><button type="button" class="ma-light" id="menuiActivityExcel">Unduh Excel</button></div></section>'+
        '<div class="ma-list-head"><h3>Daftar Kegiatan</h3><span>'+total+' data</span></div><div id="menuiActivityCards">'+(records.map(cardHtml).join('')||'<div class="ma-empty">Belum ada kegiatan. Silakan catat rencana kegiatan pertama.</div>')+'</div>'+
        '<div id="menuiActivityMessage" class="ma-message" role="status"></div></section>';
      root.querySelector('#menuiActivityCreate')?.addEventListener('submit',createActivity);
      root.querySelector('#menuiActivityRefresh')?.addEventListener('click',load);
      root.querySelector('#menuiActivityPrint')?.addEventListener('click',printReport);
      root.querySelector('#menuiActivityPdf')?.addEventListener('click',pdfReport);
      root.querySelector('#menuiActivityWord')?.addEventListener('click',wordReport);
      root.querySelector('#menuiActivityExcel')?.addEventListener('click',excelReport);
      root.querySelectorAll('[data-ma-action]').forEach(b=>b.addEventListener('click',()=>handleAction(b.dataset.maAction,b.dataset.id)));
      root.querySelectorAll('[data-evidence-form]').forEach(f=>f.addEventListener('submit',uploadEvidence));
    }
    async function load(){
      if(busy)return;busy=true;say('Memuat data kegiatan...',false);
      try{
        let q=db.from('office_activities').select('id,village_id,title,purpose,location,activity_date,target_date,pic_name,description,progress,progress_note,status,review_note,approved_by,approved_at,completed_at,created_by,created_at,updated_at').order('created_at',{ascending:false}).limit(300);
        if(villageId)q=q.eq('village_id',villageId);
        const {data,error}=await q;if(error)throw error;
        records=data||[];evidenceByActivity={};
        const ids=records.map(x=>x.id);
        if(ids.length){
          const {data:files,error:fileError}=await db.from('office_activity_evidence').select('id,activity_id,caption,file_path,file_name,mime_type,file_size_bytes,created_at').in('activity_id',ids).order('created_at',{ascending:false});
          if(fileError)throw fileError;
          for(const f of (files||[])){
            if(!evidenceByActivity[f.activity_id])evidenceByActivity[f.activity_id]=[];
            const signed=await db.storage.from(BUCKET).createSignedUrl(f.file_path,3600);
            evidenceByActivity[f.activity_id].push({...f,url:signed.data?.signedUrl||''});
          }
        }
        render();say('Data kegiatan berhasil dimuat.',false);
      }catch(e){render();say('Gagal memuat kegiatan: '+(e.message||'Periksa koneksi dan hak akses.'),true);}
      finally{busy=false;}
    }
    async function createActivity(e){
      e.preventDefault();const form=e.currentTarget,button=form.querySelector('button[type=submit]');button.disabled=true;
      try{
        const fd=new FormData(form),title=String(fd.get('title')||'').trim(),pic=String(fd.get('pic_name')||'').trim();
        if(!title||!pic)throw new Error('Nama kegiatan dan penanggung jawab wajib diisi.');
        if(!villageId)throw new Error('Akun belum memiliki desa penugasan.');
        const row={village_id:villageId,title,pic_name:pic,location:String(fd.get('location')||'').trim()||null,activity_date:String(fd.get('activity_date')||'')||null,target_date:String(fd.get('target_date')||'')||null,purpose:String(fd.get('purpose')||'').trim()||null,description:String(fd.get('description')||'').trim()||null,status:'Menunggu Pemeriksaan',progress:0,created_by:user.id,updated_by:user.id,updated_at:new Date().toISOString()};
        const {error}=await db.from('office_activities').insert(row);if(error)throw error;
        await load();say('Rencana kegiatan terkirim kepada Sekretaris Desa untuk diperiksa.',false);
      }catch(err){say('Kegiatan gagal disimpan: '+err.message,true);}
      finally{button.disabled=false;}
    }
    async function updateRow(id,patch,success){
      const a=records.find(x=>x.id===id);if(!a)throw new Error('Data kegiatan tidak ditemukan.');
      const {data,error}=await db.from('office_activities').update({...patch,updated_by:user.id,updated_at:new Date().toISOString()}).eq('id',id).eq('village_id',a.village_id).select('id').maybeSingle();
      if(error)throw error;if(!data)throw new Error('Perubahan tidak tersimpan. Periksa hak akses atau status kegiatan.');
      await load();say(success,false);
    }
    async function handleAction(action,id){
      const a=records.find(x=>x.id===id);if(!a)return;
      try{
        if(action==='resubmit'){
          if(role!=='operator_desa'||a.status!=='Perlu Perbaikan')throw new Error('Pengiriman ulang hanya dapat dilakukan Operator Desa setelah perbaikan.');
          const note=window.prompt('Tuliskan perbaikan yang sudah dilakukan:');if(note===null)return;if(!note.trim())throw new Error('Catatan perbaikan wajib diisi.');
          await updateRow(id,{status:'Menunggu Pemeriksaan',progress_note:note.trim()},'Perbaikan dikirim ulang kepada Sekretaris Desa.');
        }else if(action==='review-ok'||action==='review-fix'){
          if(!canReview||a.status!=='Menunggu Pemeriksaan')throw new Error('Aksi pemeriksaan hanya untuk Sekretaris Desa pada tahap pemeriksaan.');
          const note=window.prompt(action==='review-ok'?'Catatan pemeriksaan (opsional):':'Alasan perbaikan yang harus dilengkapi:');if(note===null)return;
          if(action==='review-fix'&&!note.trim())throw new Error('Alasan perbaikan wajib diisi.');
          await updateRow(id,{status:action==='review-ok'?'Menunggu Persetujuan':'Perlu Perbaikan',review_note:note.trim()||null},action==='review-ok'?'Pemeriksaan selesai. Kegiatan diteruskan kepada Kepala Desa.':'Kegiatan dikembalikan untuk diperbaiki.');
        }else if(action==='approve'||action==='reject'){
          if(!canApprove||a.status!=='Menunggu Persetujuan')throw new Error('Persetujuan hanya dapat dilakukan Kepala Desa.');
          const note=window.prompt(action==='approve'?'Arahan Kepala Desa (opsional):':'Alasan penolakan:');if(note===null)return;
          if(action==='reject'&&!note.trim())throw new Error('Alasan penolakan wajib diisi.');
          await updateRow(id,{status:action==='approve'?'Disetujui':'Ditolak',review_note:note.trim()||a.review_note||null,approved_by:action==='approve'?user.id:null,approved_at:action==='approve'?new Date().toISOString():null},action==='approve'?'Kegiatan disetujui Kepala Desa.':'Kegiatan ditolak.');
        }else if(action==='progress'){
          if(!canProgress||!['Disetujui','Berjalan','Perlu Tindak Lanjut'].includes(a.status))throw new Error('Pembaruan progres belum diizinkan pada tahap ini.');
          const raw=window.prompt('Persentase progres (0–100):',String(a.progress||0));if(raw===null)return;
          const pct=Number(raw);if(!Number.isInteger(pct)||pct<0||pct>100)throw new Error('Progres harus berupa angka bulat 0 sampai 100.');
          const note=window.prompt('Catatan perkembangan / kendala:');if(note===null)return;
          await updateRow(id,{progress:pct,progress_note:note.trim()||null,status:pct===100?'Menunggu Evaluasi':'Berjalan'},pct===100?'Progres 100%. Menunggu evaluasi Kepala Desa.':'Progres kegiatan diperbarui.');
        }else if(action==='finish'||action==='followup'){
          if(!canApprove||a.status!=='Menunggu Evaluasi')throw new Error('Evaluasi akhir hanya dapat dilakukan Kepala Desa.');
          const note=window.prompt(action==='finish'?'Catatan hasil evaluasi:':'Catatan tindak lanjut yang harus dilakukan:');if(note===null)return;
          if(!note.trim())throw new Error('Catatan evaluasi wajib diisi.');
          await updateRow(id,{status:action==='finish'?'Selesai':'Perlu Tindak Lanjut',review_note:note.trim(),completed_at:action==='finish'?new Date().toISOString():null,progress:action==='finish'?100:a.progress},action==='finish'?'Kegiatan ditutup dan masuk arsip selesai.':'Kegiatan dikembalikan untuk tindak lanjut.');
        }
      }catch(err){say(err.message,true);}
    }
    async function uploadEvidence(e){
      e.preventDefault();const form=e.currentTarget,activityId=form.dataset.evidenceForm,button=form.querySelector('button[type=submit]');button.disabled=true;
      try{
        const a=records.find(x=>x.id===activityId);if(!a)throw new Error('Kegiatan tidak ditemukan.');
        const fd=new FormData(form),file=fd.get('file'),caption=String(fd.get('caption')||'').trim();
        if(!file||!file.size)throw new Error('Pilih foto atau PDF terlebih dahulu.');
        if(file.size>10485760)throw new Error('Ukuran file maksimal 10 MB.');
        if(!['image/jpeg','image/png','image/webp','application/pdf'].includes(file.type))throw new Error('Format bukti harus JPG, PNG, WEBP, atau PDF.');
        const cleanName=file.name.normalize('NFKD').replace(/[^a-zA-Z0-9._-]+/g,'-').slice(-120)||'bukti';
        const path=a.village_id+'/'+a.id+'/'+user.id+'/'+Date.now()+'-'+cleanName;
        const uploaded=await db.storage.from(BUCKET).upload(path,file,{contentType:file.type,upsert:false});
        if(uploaded.error)throw uploaded.error;
        const saved=await db.from('office_activity_evidence').insert({activity_id:a.id,village_id:a.village_id,caption,file_path:path,file_name:file.name,mime_type:file.type,file_size_bytes:file.size,uploaded_by:user.id});
        if(saved.error)throw saved.error;
        await load();say('Bukti kegiatan berhasil diunggah dan tersimpan secara privat.',false);
      }catch(err){say('Unggah bukti gagal: '+err.message,true);}
      finally{button.disabled=false;}
    }
    function reportRows(){
      return [['No','Nama Kegiatan','PIC','Lokasi','Tanggal','Target','Status','Progres','Tujuan','Uraian','Catatan Progres','Catatan Evaluasi'],
        ...records.map((a,i)=>[i+1,a.title,a.pic_name||'',a.location||'',a.activity_date||'',a.target_date||'',statusLabel(a.status),Number(a.progress||0)+'%',a.purpose||'',a.description||'',a.progress_note||'',a.review_note||''])];
    }
    function reportHtml(){
      const rows=reportRows();
      return '<!doctype html><html lang="id"><head><meta charset="utf-8"><title>Laporan Kegiatan Desa</title><style>body{font:12px Arial,sans-serif;color:#172b3a}h2,p{text-align:center}table{width:100%;border-collapse:collapse}th,td{border:1px solid #777;padding:6px;text-align:left;vertical-align:top}th{background:#eee}</style></head><body><h2>PEMERINTAH DESA WAWONGKOLONO</h2><h2>LAPORAN PROGRAM DAN KEGIATAN</h2><p>'+esc(villageName)+' · Dicetak '+moneyDate()+'</p><table><thead><tr>'+rows[0].map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.slice(1).map(r=>'<tr>'+r.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></body></html>';
    }
    function printReport(){
      if(!records.length){say('Belum ada data kegiatan untuk dicetak.',true);return;}
      const w=window.open('','_blank');if(!w){say('Izinkan pop-up untuk membuka halaman cetak.',true);return;}
      w.document.open();w.document.write(reportHtml());w.document.close();w.onload=()=>{w.focus();w.print();};
    }
    function pdfReport(){
      if(!records.length){say('Belum ada data kegiatan untuk PDF.',true);return;}
      const JsPdf=window.jspdf?.jsPDF;if(!JsPdf){say('Pustaka PDF belum tersedia. Gunakan Cetak lalu pilih Simpan sebagai PDF.',true);return;}
      const doc=new JsPdf({orientation:'landscape',unit:'mm',format:'a4'});let y=15;
      doc.setFontSize(14);doc.text('PEMERINTAH '+(villageName.toUpperCase().startsWith('KELURAHAN')?'KELURAHAN':'DESA')+' '+villageName.replace(/^(Desa|Kelurahan)\\s+/i,''),14,y);y+=7;doc.setFontSize(12);doc.text('LAPORAN PROGRAM DAN KEGIATAN - '+villageName,14,y);y+=6;doc.setFontSize(8);doc.text('Dicetak '+moneyDate(),14,y);y+=8;
      const headers=['No','Kegiatan','PIC','Lokasi','Tanggal','Target','Status','Progres'];
      const widths=[9,58,32,35,23,23,44,16];let x=14;
      headers.forEach((h,i)=>{doc.rect(x,y,widths[i],8);doc.text(h,x+1,y+5);x+=widths[i];});y+=8;
      records.forEach((a,i)=>{
        const vals=[String(i+1),a.title,a.pic_name||'-',a.location||'-',a.activity_date||'-',a.target_date||'-',statusLabel(a.status),String(Number(a.progress||0))+'%'];
        const lines=vals.map((v,j)=>doc.splitTextToSize(String(v),widths[j]-2));
        const height=Math.max(8,...lines.map(v=>v.length*3.2+2));
        if(y+height>190){doc.addPage();y=15;}
        x=14;lines.forEach((ls,j)=>{doc.rect(x,y,widths[j],height);doc.text(ls,x+1,y+4);x+=widths[j];});y+=height;
      });
      doc.save('laporan-kegiatan-'+villageName.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-'+new Date().toISOString().slice(0,10)+'.pdf');
    }
    function wordReport(){
      if(!records.length){say('Belum ada data kegiatan untuk Word.',true);return;}
      const blob=new Blob(['\ufeff',reportHtml()],{type:'application/msword;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
      a.href=url;a.download='laporan-kegiatan-'+villageName.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-'+new Date().toISOString().slice(0,10)+'.doc';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
    }
    function excelReport(){
      if(!records.length){say('Belum ada data kegiatan untuk Excel.',true);return;}
      if(!window.XLSX){say('Pustaka Excel belum tersedia.',true);return;}
      const wb=XLSX.utils.book_new(),sheet=XLSX.utils.aoa_to_sheet(reportRows());sheet['!cols']=[{wch:6},{wch:32},{wch:24},{wch:22},{wch:14},{wch:14},{wch:28},{wch:12},{wch:40},{wch:45},{wch:40},{wch:40}];
      XLSX.utils.book_append_sheet(wb,sheet,'Kegiatan Desa');XLSX.writeFile(wb,'laporan-kegiatan-'+villageName.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-'+new Date().toISOString().slice(0,10)+'.xlsx');
    }
    load();
  }
  window.MenuiActivities={mount};
})();