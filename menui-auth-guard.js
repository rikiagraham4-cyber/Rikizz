/* Menui Digital authentication gate. Email/password sessions are checked by Supabase Auth. */
(()=> {
 const LOGIN='masuk.html';
 const path=location.pathname.split('/').pop()||'index.html';
 if(path===LOGIN)return;
 const publicFiles=new Set(['manifest.webmanifest','service-worker.js','verifikasi-surat.html','ai-pelayanan.html']);
 if(publicFiles.has(path))return;
 const supabaseUrl='https://vunoxzeeigqlokdjmglb.supabase.co';
 const supabaseKey='sb_publishable_zIEWr1-Muy3XJEB8eP1FeQ_Srb3sXqO';
 const load=()=>new Promise((resolve,reject)=>{
   if(window.supabase?.createClient)return resolve();
   const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
   s.onload=resolve;s.onerror=reject;document.head.appendChild(s);
 });
 load().then(async()=>{
   const client=window.supabase.createClient(supabaseUrl,supabaseKey);
   const {data,error}=await client.auth.getSession();
   if(error||!data.session){
     const target=location.pathname+location.search+location.hash;
     location.replace('./'+LOGIN+'?next='+encodeURIComponent(target));
   }
 }).catch(()=> {
   document.documentElement.innerHTML='<main style="font:16px system-ui;padding:24px">Koneksi keamanan Menui Digital belum dapat diperiksa. Periksa internet lalu muat ulang halaman.</main>';
 });
})();