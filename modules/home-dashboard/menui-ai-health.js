/* Menui Health: local symptom guidance; external AI chat paused pending policy and safety review. */
(()=> {
 'use strict';
 const main=document.querySelector('main'); if(!main||document.getElementById('menuiAiHub'))return;
 const hub=document.createElement('section');hub.id='menuiAiHub';hub.setAttribute('aria-label','Asisten AI Kesehatan Menui');
 hub.innerHTML=`
 <div class="mai-head"><div class="mai-avatar" aria-hidden="true">🎙️</div><div><h2>Asisten AI Kesehatan Menui</h2><p>Layanan percakapan AI eksternal sementara ditangguhkan. Gunakan pemeriksaan awal sebagai panduan umum dan hubungi tenaga kesehatan untuk konsultasi.</p></div></div>
 <div class="mai-grid">
  <div class="mai-card mai-chat-card"><h3>💬 Percakapan AI kesehatan</h3>
   <div class="mai-chat-log" id="maiChatLog" role="status" aria-live="polite"><div class="mai-welcome">Layanan percakapan AI eksternal sementara ditangguhkan untuk peninjauan ketentuan penyedia, privasi, keamanan, dan biaya. Tidak ada pertanyaan yang dikirim ke layanan AI dari halaman ini.</div></div>
   <div class="mai-status" id="maiVoiceStatus" role="status">Untuk pertanyaan medis, hubungi Puskesmas atau tenaga kesehatan. Jika ada tanda gawat darurat, segera ke IGD.</div>
  </div>
  <div class="mai-card"><h3>🩺 Pemeriksaan awal</h3><p>Catat gejala yang dialami untuk mendapat saran awal yang aman.</p><button type="button" id="maiHealth">Buka pemeriksaan awal</button><div class="mai-status">Bukan diagnosis. Kamera hanya pratinjau lokal, bukan pendeteksi penyakit.</div></div>
 </div>
 <div class="mai-disclaimer"><b>Perhatian:</b> Fitur percakapan AI eksternal sedang ditangguhkan. Pemeriksaan awal di halaman ini hanya panduan edukasi umum, bukan diagnosis atau pengganti pemeriksaan tenaga kesehatan. Jangan mengirim data pribadi atau informasi medis sensitif ke layanan AI eksternal.</div>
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
 const $=id=>document.getElementById(id);let stream=null;

 $('maiHealth').addEventListener('click',()=>{$('maiHealthModal').classList.add('open');});
 $('maiHealthClose').addEventListener('click',()=>{$('maiHealthModal').classList.remove('open');stopCamera();});
 $('maiHealthModal').addEventListener('click',e=>{if(e.target===$('maiHealthModal')){$('maiHealthModal').classList.remove('open');stopCamera();}});
 $('maiAssess').addEventListener('click',()=>{const picked=[...hub.querySelectorAll('[data-symptom]:checked')].map(x=>x.dataset.symptom);const out=$('maiAdvice');if(!picked.length){out.textContent='Belum ada keluhan yang dipilih. Jika Anda khawatir, konsultasikan dengan Puskesmas.';return;}const eye=picked.some(x=>/mata|penglihatan|kilatan|bintik/.test(x));const sugar=picked.some(x=>/haus|buang air|berat badan|luka|lelah/.test(x));out.textContent=(sugar?'Ada keluhan yang dapat berkaitan dengan gangguan gula darah. Jadwalkan pemeriksaan glukosa darah/HbA1c di Puskesmas. ':'')+(eye?'Ada keluhan mata. Buat pemeriksaan mata oleh tenaga kesehatan. ':'')+'Skrining ini tidak memastikan penyakit dan tidak dapat menyingkirkan penyakit. Jika gejala memburuk, segera periksa.';});
 async function stopCamera(){if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;}const v=$('maiCamera');v.srcObject=null;v.hidden=true;$('maiCameraStop').disabled=true;$('maiCameraStatus').textContent='Kamera dimatikan.';}
 $('maiCameraStart').addEventListener('click',async()=>{if(!navigator.mediaDevices?.getUserMedia){$('maiCameraStatus').textContent='Kamera tidak didukung atau halaman bukan HTTPS.';return;}try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:false});const v=$('maiCamera');v.srcObject=stream;v.hidden=false;$('maiCameraStop').disabled=false;$('maiCameraStatus').textContent='Kamera aktif. Gambar hanya tampil di perangkat ini; tidak ada pengenalan penyakit.';}catch(_){$('maiCameraStatus').textContent='Izin kamera ditolak atau kamera sedang digunakan aplikasi lain.';}});
 $('maiCameraStop').addEventListener('click',stopCamera);
 window.addEventListener('pagehide',()=>{stopCamera();});
})();