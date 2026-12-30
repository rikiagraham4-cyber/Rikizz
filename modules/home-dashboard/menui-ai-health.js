/* Menui AI Health: Gemini-backed conversational assistant, voice I/O, and local symptom guidance. */
(()=> {
 'use strict';
 const main=document.querySelector('main'); if(!main||document.getElementById('menuiAiHub'))return;
 const hub=document.createElement('section');hub.id='menuiAiHub';hub.setAttribute('aria-label','Asisten AI Kesehatan Menui');
 hub.innerHTML=`
 <div class="mai-head"><div class="mai-avatar" aria-hidden="true">🎙️</div><div><h2>Asisten AI Kesehatan Menui</h2><p>Didukung Google Gemini. Tanyakan berbagai hal tentang kesehatan dengan suara atau tulisan, dan lanjutkan percakapan.</p></div></div>
 <div class="mai-grid">
  <div class="mai-card mai-chat-card"><h3>💬 Tanya Gemini</h3>
   <div class="mai-chat-log" id="maiChatLog" role="log" aria-live="polite"><div class="mai-welcome">Halo! Saya Asisten Kesehatan Menui. Silakan tanyakan keluhan, penyakit, pencegahan, pemeriksaan, atau pengobatan secara umum.</div></div>
   <form id="maiChatForm" class="mai-chat-form"><textarea id="maiQuestion" rows="2" maxlength="2500" placeholder="Contoh: Apa tanda awal penyakit ginjal?" aria-label="Tulis pertanyaan kesehatan"></textarea><button type="submit" id="maiSend">Kirim pertanyaan</button></form>
   <div class="mai-chat-tools"><button type="button" id="maiTalk">🎙️ Mulai berbicara</button><button type="button" class="secondary" id="maiStop" disabled>Berhenti</button><label><input type="checkbox" id="maiSpeakToggle" checked> Bacakan jawaban</label><button type="button" class="secondary" id="maiNewChat">Percakapan baru</button></div>
   <div class="mai-status" id="maiVoiceStatus" role="status">Siap membantu. Izinkan mikrofon saat mulai berbicara.</div>
  </div>
  <div class="mai-card"><h3>🩺 Pemeriksaan awal</h3><p>Catat gejala yang dialami untuk mendapat saran awal yang aman.</p><button type="button" id="maiHealth">Buka pemeriksaan awal</button><div class="mai-status">Bukan diagnosis. Kamera hanya pratinjau lokal, bukan pendeteksi penyakit.</div></div>
 </div>
 <div class="mai-disclaimer"><b>Perhatian:</b> Gemini membantu edukasi, bukan menggantikan dokter. Jangan mengirim NIK, nomor KTP, alamat lengkap, kata sandi, atau rincian kesehatan pribadi yang dapat mengidentifikasi seseorang. Riwayat percakapan pada modul ini hanya berada di memori halaman dan tidak disimpan ke database Menui; setiap pesan yang dikirim tetap diteruskan ke Google Gemini. Penggunaan dan penyimpanan di sisi Google mengikuti ketentuan serta tingkat layanan proyek API yang dipakai, sehingga modul ini tidak menjamin data dihapus dari sistem Google.</div>
 <div class="mai-modal" id="maiHealthModal" role="dialog" aria-modal="true" aria-labelledby="maiHealthTitle"><div class="mai-dialog">
  <h3 id="maiHealthTitle">Pemeriksaan awal kesehatan</h3>
  <p>Centang keluhan yang sedang dialami. Hasil ini hanya panduan umum dan tidak memastikan penyakit.</p>
  <div class="mai-alert">Kamera HP tidak dapat mengukur gula darah, tekanan bola mata, atau memastikan penyakit. Untuk gula darah, lakukan pemeriksaan glukosa darah/HbA1c di fasilitas kesehatan.</div>
  <h4>Keluhan yang berkaitan dengan gula darah</h4>
  <label><input type="checkbox" data-symptom="Sering haus tidak biasa">Sering haus tidak biasa</label>
  <label><input type="checkbox" data-symptom="Sering buang air kecil">Sering buang air kecil</label>
  <label><input type="checkbox" data-symptom="Berat badan turun tanpa sebab">Berat badan turun tanpa sebab jelas</label>
  <label><input type="checkbox" data-symptom="Luka lambat sembuh atau mudah lelah">Luka lambat sembuh atau mudah lelah</label>
  <h4>Keluhan mata</h4>
  <label><input type="checkbox" data-symptom="Penglihatan kabur">Penglihatan kabur</label>
  <label><input type="checkbox" data-symptom="Nyeri atau mata merah">Nyeri atau mata merah</label>
  <label><input type="checkbox" data-symptom="Kilatan cahaya atau banyak bintik baru">Kilatan cahaya atau banyak bintik baru</label>
  <div class="mai-alert warn"><b>Segera cari pertolongan medis:</b> kehilangan penglihatan mendadak, nyeri dada berat, sesak berat, gejala stroke, pingsan, atau perdarahan berat.</div>
  <button type="button" id="maiAssess">Lihat saran awal</button>
  <div id="maiAdvice" class="mai-alert" aria-live="polite">Belum ada penilaian.</div>
  <h4>Pratinjau kamera (opsional)</h4><p>Hanya pratinjau lokal. Foto tidak disimpan, tidak diunggah, dan tidak dianalisis.</p>
  <video id="maiCamera" playsinline autoplay muted hidden></video>
  <button type="button" class="secondary" id="maiCameraStart">Aktifkan kamera</button> <button type="button" class="secondary" id="maiCameraStop" disabled>Matikan kamera</button>
  <div class="mai-status" id="maiCameraStatus" role="status">Kamera belum diaktifkan.</div>
  <p><button type="button" class="secondary" id="maiHealthClose">Tutup</button></p>
 </div></div>`;
 const note=document.querySelector('.free-public-note');if(note)note.insertAdjacentElement('afterend',hub);else main.prepend(hub);
 const $=id=>document.getElementById(id);let recognition=null,stream=null,busy=false;
 let history=[];
 const endpoint='https://vunoxzeeigqlokdjmglb.supabase.co/functions/v1/menui-gemini-health';
 const publicKey='sb_publishable_zIEWr1-Muy3XJEB8eP1FeQ_Srb3sXqO';
 function addMessage(role,text,sources=[]){
  const wrap=document.createElement('div');wrap.className='mai-message '+(role==='user'?'mai-user':'mai-assistant');
  const who=document.createElement('b');who.textContent=role==='user'?'Anda':'Gemini';wrap.appendChild(who);
  const body=document.createElement('p');body.textContent=text;wrap.appendChild(body);
  if(sources.length){const list=document.createElement('div');list.className='mai-sources';const heading=document.createElement('b');heading.textContent='Sumber rujukan';list.appendChild(heading);sources.forEach(s=>{try{const u=new URL(s.url);if(!['https:'].includes(u.protocol))return;const a=document.createElement('a');a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';a.textContent=s.title||u.hostname;list.appendChild(a);}catch(_){}});wrap.appendChild(list);}
  $('maiChatLog').appendChild(wrap);$('maiChatLog').scrollTop=$('maiChatLog').scrollHeight;
 }
 function speak(text){
  if(!$('maiSpeakToggle').checked||!('speechSynthesis'in window))return;
  speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='id-ID';u.rate=0.96;
  u.onstart=()=>{$('maiVoiceStatus').textContent='Gemini sedang membacakan jawaban…';};
  u.onend=()=>{$('maiVoiceStatus').textContent='Jawaban selesai. Silakan bertanya lagi.';};
  speechSynthesis.speak(u);
 }
 async function askGemini(question){
  const q=String(question||'').trim();if(!q||busy)return;
  if(/\b\d{16}\b/.test(q)||/(nomor\s*(ktp|kartu tanda penduduk)|alamat lengkap|kata sandi|password)/i.test(q)){
   addMessage('assistant','Demi privasi, jangan kirim NIK, nomor KTP, alamat lengkap, kata sandi, atau identitas pribadi. Silakan kirim ulang pertanyaan tanpa data tersebut.');return;
  }
  history.push({role:'user',content:q});history=history.slice(-10);
  addMessage('user',q);$('maiQuestion').value='';busy=true;$('maiSend').disabled=true;$('maiVoiceStatus').textContent='Menghubungi Google Gemini dan mencari referensi bila diperlukan…';
  const pending=document.createElement('div');pending.className='mai-pending';pending.textContent='Gemini sedang menyusun jawaban…';$('maiChatLog').appendChild(pending);
  try{
   const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json','apikey':publicKey},body:JSON.stringify({messages:history})});
   const data=await response.json();pending.remove();
   if(!response.ok)throw new Error(data.error||'Layanan Gemini belum tersedia.');
   const reply=String(data.reply||'Maaf, belum ada jawaban.').slice(0,9000);
   history.push({role:'assistant',content:reply});history=history.slice(-10);
   addMessage('assistant',reply,Array.isArray(data.sources)?data.sources:[]);speak(reply);
   $('maiVoiceStatus').textContent='Gemini sudah menjawab. Anda bisa melanjutkan dengan pertanyaan berikutnya.';
  }catch(e){pending.remove();history.pop();addMessage('assistant',e.message||'Koneksi ke Gemini bermasalah. Coba lagi.');$('maiVoiceStatus').textContent='Belum berhasil menghubungi Gemini.';}
  finally{busy=false;$('maiSend').disabled=false;}
 }
 $('maiChatForm').addEventListener('submit',e=>{e.preventDefault();askGemini($('maiQuestion').value);});
 $('maiNewChat').addEventListener('click',()=>{history=[];$('maiChatLog').innerHTML='';const w=document.createElement('div');w.className='mai-welcome';w.textContent='Percakapan baru dimulai. Silakan ajukan pertanyaan kesehatan.';$('maiChatLog').appendChild(w);if('speechSynthesis'in window)speechSynthesis.cancel();});
 $('maiTalk').addEventListener('click',()=>{
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){$('maiVoiceStatus').textContent='Pengenalan suara belum didukung browser ini. Gunakan Chrome terbaru dan izinkan mikrofon.';return;}
  try{recognition=new SR();recognition.lang='id-ID';recognition.continuous=false;recognition.interimResults=false;
   recognition.onstart=()=>{$('maiVoiceStatus').textContent='Mendengarkan… silakan bicara.';$('maiTalk').disabled=true;$('maiStop').disabled=false;};
   recognition.onresult=e=>{const q=e.results?.[0]?.[0]?.transcript||'';if(q)askGemini(q);};
   recognition.onerror=e=>{$('maiVoiceStatus').textContent='Mikrofon/pengenalan suara bermasalah: '+e.error;};
   recognition.onend=()=>{$('maiTalk').disabled=false;$('maiStop').disabled=true;};recognition.start();
  }catch(_){$('maiVoiceStatus').textContent='Tidak dapat memulai mikrofon. Periksa izin browser.';}
 });
 $('maiStop').addEventListener('click',()=>{if(recognition)recognition.stop();if('speechSynthesis'in window)speechSynthesis.cancel();});
 $('maiHealth').addEventListener('click',()=>{$('maiHealthModal').classList.add('open');});
 $('maiHealthClose').addEventListener('click',()=>{$('maiHealthModal').classList.remove('open');stopCamera();});
 $('maiHealthModal').addEventListener('click',e=>{if(e.target===$('maiHealthModal')){$('maiHealthModal').classList.remove('open');stopCamera();}});
 $('maiAssess').addEventListener('click',()=>{const picked=[...hub.querySelectorAll('[data-symptom]:checked')].map(x=>x.dataset.symptom);const out=$('maiAdvice');if(!picked.length){out.textContent='Belum ada keluhan yang dipilih. Jika Anda khawatir, konsultasikan dengan Puskesmas.';return;}const eye=picked.some(x=>/mata|penglihatan|kilatan|bintik/.test(x));const sugar=picked.some(x=>/haus|buang air|berat badan|luka|lelah/.test(x));out.textContent=(sugar?'Ada keluhan yang dapat berkaitan dengan gangguan gula darah. Jadwalkan pemeriksaan glukosa darah/HbA1c di Puskesmas. ':'')+(eye?'Ada keluhan mata. Buat pemeriksaan mata oleh tenaga kesehatan. ':'')+'Skrining ini tidak memastikan penyakit dan tidak dapat menyingkirkan penyakit. Jika gejala memburuk, segera periksa.';});
 async function stopCamera(){if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;}const v=$('maiCamera');v.srcObject=null;v.hidden=true;$('maiCameraStop').disabled=true;$('maiCameraStatus').textContent='Kamera dimatikan.';}
 $('maiCameraStart').addEventListener('click',async()=>{if(!navigator.mediaDevices?.getUserMedia){$('maiCameraStatus').textContent='Kamera tidak didukung atau halaman bukan HTTPS.';return;}try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:false});const v=$('maiCamera');v.srcObject=stream;v.hidden=false;$('maiCameraStop').disabled=false;$('maiCameraStatus').textContent='Kamera aktif. Gambar hanya tampil di perangkat ini; tidak ada pengenalan penyakit.';}catch(_){$('maiCameraStatus').textContent='Izin kamera ditolak atau kamera sedang digunakan aplikasi lain.';}});
 $('maiCameraStop').addEventListener('click',stopCamera);
 window.addEventListener('pagehide',()=>{stopCamera();if('speechSynthesis'in window)speechSynthesis.cancel();});
})();