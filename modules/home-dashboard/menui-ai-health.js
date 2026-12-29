/* Menui AI voice assistant and privacy-first health self-screening. No diagnosis, no image upload. */
(()=> {
 'use strict';
 const main=document.querySelector('main'); if(!main||document.getElementById('menuiAiHub'))return;
 const hub=document.createElement('section');hub.id='menuiAiHub';hub.setAttribute('aria-label','AI Suara dan Sahabat Kesehatan Menui');
 hub.innerHTML=`
 <div class="mai-head"><div class="mai-avatar" aria-hidden="true">🎙️</div><div><h2>Asisten AI Suara Menui</h2><p>Tanya dengan suara. Asisten menjawab menggunakan suara, bukan percakapan teks.</p></div></div>
 <div class="mai-grid">
  <div class="mai-card"><h3>🎧 Bicara dengan AI</h3><p>Tekan tombol, izinkan mikrofon, lalu ucapkan pertanyaan dalam Bahasa Indonesia.</p><button type="button" id="maiTalk">Mulai berbicara</button> <button type="button" class="secondary" id="maiStop" disabled>Berhenti</button><div class="mai-status" id="maiVoiceStatus" role="status">Siap membantu. Suara perangkat diperlukan.</div></div>
  <div class="mai-card"><h3>🩺 Sahabat Kesehatan</h3><p>Panduan skrining awal keluhan gula darah, mata, dan tanda bahaya kesehatan.</p><button type="button" id="maiHealth">Buka pemeriksaan awal</button><div class="mai-status">Kamera hanya untuk melihat gambar di perangkat; tidak dikirim atau dianalisis sebagai diagnosis.</div></div>
 </div>
 <div class="mai-disclaimer"><b>Penting:</b> Fitur ini bukan alat diagnosis. Kamera HP biasa tidak dapat memastikan diabetes atau penyakit mata. Hasil skrining tidak menggantikan pemeriksaan tenaga kesehatan.</div>
 <div class="mai-modal" id="maiHealthModal" role="dialog" aria-modal="true" aria-labelledby="maiHealthTitle"><div class="mai-dialog">
  <h3 id="maiHealthTitle">Pemeriksaan awal kesehatan</h3>
  <p>Centang keluhan yang sedang dialami. Jawaban diproses di perangkat ini dan tidak disimpan atau dikirim.</p>
  <div class="mai-alert">Kamera tidak dapat mengukur gula darah, tekanan bola mata, atau memastikan penyakit. Untuk gula darah, lakukan pemeriksaan glukosa darah/HbA1c di fasilitas kesehatan.</div>
  <h4>Keluhan yang berkaitan dengan gula darah</h4>
  <label><input type="checkbox" data-symptom="Sering haus tidak biasa">Sering haus tidak biasa</label>
  <label><input type="checkbox" data-symptom="Sering buang air kecil">Sering buang air kecil</label>
  <label><input type="checkbox" data-symptom="Berat badan turun tanpa sebab">Berat badan turun tanpa sebab jelas</label>
  <label><input type="checkbox" data-symptom="Luka lambat sembuh atau mudah lelah">Luka lambat sembuh atau mudah lelah</label>
  <h4>Keluhan mata</h4>
  <label><input type="checkbox" data-symptom="Penglihatan kabur">Penglihatan kabur</label>
  <label><input type="checkbox" data-symptom="Nyeri atau mata merah">Nyeri atau mata merah</label>
  <label><input type="checkbox" data-symptom="Kilatan cahaya atau banyak bintik baru">Kilatan cahaya atau banyak bintik baru</label>
  <div class="mai-alert warn"><b>Segera cari pertolongan medis:</b> kehilangan penglihatan mendadak, nyeri mata hebat, sesak napas, pingsan, kebingungan, atau kondisi yang terasa gawat.</div>
  <button type="button" id="maiAssess">Lihat saran awal</button>
  <div id="maiAdvice" class="mai-alert" aria-live="polite">Belum ada penilaian.</div>
  <h4>Pratinjau kamera (opsional)</h4><p>Hanya pratinjau lokal. Foto tidak disimpan dan tidak diunggah.</p>
  <video id="maiCamera" playsinline autoplay muted hidden></video>
  <button type="button" class="secondary" id="maiCameraStart">Aktifkan kamera</button> <button type="button" class="secondary" id="maiCameraStop" disabled>Matikan kamera</button>
  <div class="mai-status" id="maiCameraStatus" role="status">Kamera belum diaktifkan.</div>
  <p><button type="button" class="secondary" id="maiHealthClose">Tutup</button></p>
 </div></div>`;
 const note=document.querySelector('.free-public-note');if(note)note.insertAdjacentElement('afterend',hub);else main.prepend(hub);
 const $=id=>document.getElementById(id);let recognition=null,stream=null;
 const speak=(text)=>{if(!('speechSynthesis'in window)){ $('maiVoiceStatus').textContent='Suara otomatis tidak didukung browser ini.';return;}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='id-ID';u.rate=1;u.onstart=()=>{$('maiVoiceStatus').textContent='Asisten sedang berbicara…';};u.onend=()=>{$('maiVoiceStatus').textContent='Selesai menjawab. Tekan mulai untuk bertanya lagi.';};speechSynthesis.speak(u);};
 const answer=q=>{const t=q.toLowerCase();if(/diabetes|gula darah|kencing manis/.test(t))return 'Saya tidak dapat mendiagnosis diabetes. Gejala seperti sering haus, sering buang air kecil, berat badan turun, dan mudah lelah perlu diperiksa. Silakan periksa gula darah atau HbA1c di Puskesmas atau fasilitas kesehatan.';if(/mata|penglihatan|kabur|buta/.test(t))return 'Keluhan mata perlu diperiksa tenaga kesehatan. Jika penglihatan hilang mendadak atau nyeri mata hebat, segera cari pertolongan medis.';if(/darurat|sesak|pingsan|stroke/.test(t))return 'Keluhan yang Anda sebutkan bisa gawat. Segera minta bantuan orang terdekat dan pergi ke IGD atau hubungi layanan darurat setempat.';if(/layanan|kantor camat|desa|surat/.test(t))return 'Untuk layanan pemerintahan, buka menu Kantor Camat Menui atau pilih desa dan kelurahan pada halaman depan Menui Digital.';return 'Terima kasih sudah bertanya. Saya masih asisten suara tahap awal. Untuk informasi kesehatan, saya dapat memberi panduan umum, tetapi bukan diagnosis. Silakan jelaskan pertanyaan dengan lebih singkat.';};
 $('maiTalk').addEventListener('click',()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){$('maiVoiceStatus').textContent='Pengenalan suara belum didukung browser ini. Gunakan Chrome terbaru dan izinkan mikrofon.';speak('Pengenalan suara belum didukung. Silakan gunakan Chrome terbaru dan izinkan mikrofon.');return;}try{recognition=new SR();recognition.lang='id-ID';recognition.continuous=false;recognition.interimResults=false;recognition.onstart=()=>{$('maiVoiceStatus').textContent='Mendengarkan… silakan bicara.';$('maiTalk').disabled=true;$('maiStop').disabled=false;};recognition.onresult=e=>{const q=e.results?.[0]?.[0]?.transcript||'';speak(answer(q));};recognition.onerror=e=>{$('maiVoiceStatus').textContent='Mikrofon/pengenalan suara bermasalah: '+e.error;};recognition.onend=()=>{$('maiTalk').disabled=false;$('maiStop').disabled=true;};recognition.start();}catch(e){$('maiVoiceStatus').textContent='Tidak dapat memulai mikrofon. Periksa izin browser.';}});
 $('maiStop').addEventListener('click',()=>{if(recognition)recognition.stop();if('speechSynthesis'in window)speechSynthesis.cancel();});
 $('maiHealth').addEventListener('click',()=>{$('maiHealthModal').classList.add('open');});
 $('maiHealthClose').addEventListener('click',()=>{$('maiHealthModal').classList.remove('open');stopCamera();});
 $('maiHealthModal').addEventListener('click',e=>{if(e.target===$('maiHealthModal')){$('maiHealthModal').classList.remove('open');stopCamera();}});
 $('maiAssess').addEventListener('click',()=>{const picked=[...hub.querySelectorAll('[data-symptom]:checked')].map(x=>x.dataset.symptom);const out=$('maiAdvice');if(!picked.length){out.textContent='Belum ada keluhan yang dipilih. Jika Anda khawatir, konsultasikan dengan Puskesmas.';return;}const eye=picked.some(x=>/mata|penglihatan|kilatan|bintik/.test(x));const sugar=picked.some(x=>/haus|buang air|berat badan|luka|lelah/.test(x));out.textContent=(sugar?'Ada keluhan yang dapat berkaitan dengan gangguan gula darah. Jadwalkan pemeriksaan glukosa darah/HbA1c di Puskesmas. ':'')+(eye?'Ada keluhan mata. Buat pemeriksaan mata oleh tenaga kesehatan. ':'')+'Skrining ini tidak memastikan penyakit dan tidak dapat menyingkirkan penyakit. Jika gejala memburuk, segera periksa.';});
 async function stopCamera(){if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;}const v=$('maiCamera');v.srcObject=null;v.hidden=true;$('maiCameraStop').disabled=true;$('maiCameraStatus').textContent='Kamera dimatikan.';}
 $('maiCameraStart').addEventListener('click',async()=>{if(!navigator.mediaDevices?.getUserMedia){$('maiCameraStatus').textContent='Kamera tidak didukung atau halaman bukan HTTPS.';return;}try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:false});const v=$('maiCamera');v.srcObject=stream;v.hidden=false;$('maiCameraStop').disabled=false;$('maiCameraStatus').textContent='Kamera aktif. Gambar hanya tampil di perangkat ini; tidak ada pengenalan penyakit.';}catch(e){$('maiCameraStatus').textContent='Izin kamera ditolak atau kamera sedang digunakan aplikasi lain.';}});
 $('maiCameraStop').addEventListener('click',stopCamera);
 window.addEventListener('pagehide',()=>{stopCamera();if('speechSynthesis'in window)speechSynthesis.cancel();});
})();