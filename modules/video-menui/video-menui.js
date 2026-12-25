(()=> {
 const SUPABASE_URL='https://vunoxzeeigqlokdjmglb.supabase.co';
 const KEY='sb_publishable_zIEWr1-Muy3XJEB8eP1FeQ_Srb3sXqO';
 const $=id=>document.getElementById(id);
 const client=window.supabase?.createClient(SUPABASE_URL,KEY);
 const feed=$('vmFeed'),notice=$('vmNotice');
 let currentUser=null,currentCommentPost=null,observer=null;
 const say=t=>{notice.textContent=t;};
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const nameOf=u=>(u?.user_metadata?.full_name||u?.user_metadata?.name||u?.email?.split('@')[0]||'Warga Menui').trim().slice(0,80);
 const dateOf=v=>new Date(v).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'});
 const statusUpload=t=>{$('vmUploadStatus').textContent=t;};
 const closeDialog=id=>{const d=$(id);if(d.open)d.close();};

 async function loadFeed(){
  if(!client){say('Pustaka layanan belum berhasil dimuat. Muat ulang halaman.');return;}
  say('Memuat video warga…');
  const {data,error}=await client.from('menui_social_posts').select('id,author_id,author_name,caption,media_type,media_url,created_at').eq('media_type','video').order('created_at',{ascending:false}).limit(60);
  if(error){say('Feed belum dapat dibuka: '+error.message);return;}
  feed.replaceChildren();
  if(!data?.length){
   feed.innerHTML='<div class="vm-empty"><strong>Belum ada video Menui</strong><span>Bagikan video pertama tentang kehidupan, budaya, wisata, atau kegiatan di Menui.</span><button type="button" id="vmEmptyUpload">＋ Unggah video pertama</button></div>';
   $('vmEmptyUpload')?.addEventListener('click',openUpload);
   say('Belum ada video. Jadilah yang pertama berbagi cerita.');
   return;
  }
  const ids=data.map(p=>p.id);
  let likes=[],comments=[];
  const [likeResult,commentResult]=await Promise.all([
   client.from('menui_social_likes').select('post_id,user_id').in('post_id',ids),
   client.from('menui_social_comments').select('post_id').in('post_id',ids)
  ]);
  if(!likeResult.error)likes=likeResult.data||[];
  if(!commentResult.error)comments=commentResult.data||[];
  const likedSet=new Set(likes.filter(x=>x.user_id===currentUser?.id).map(x=>x.post_id));
  const likeCounts={},commentCounts={};
  likes.forEach(x=>likeCounts[x.post_id]=(likeCounts[x.post_id]||0)+1);
  comments.forEach(x=>commentCounts[x.post_id]=(commentCounts[x.post_id]||0)+1);
  data.forEach(post=>{
   const article=document.createElement('article');article.className='vm-reel';article.dataset.postId=post.id;
   article.innerHTML='<video controls playsinline preload="metadata" loop src="'+esc(post.media_url)+'" aria-label="Video dari '+esc(post.author_name)+'"></video><div class="vm-reel-shade"></div><div class="vm-reel-info"><div class="vm-author">@'+esc(post.author_name||'Warga Menui')+'</div><p class="vm-caption">'+esc(post.caption||'Video dari Menui Kepulauan')+'</p><div class="vm-date">Menui Digital · '+esc(dateOf(post.created_at))+'</div></div><div class="vm-actions"><button class="vm-action vm-like '+(likedSet.has(post.id)?'is-liked':'')+'" type="button" aria-label="Suka video"><span class="vm-icon vm-icon-heart"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 8.8c0 5.2-8.8 11-8.8 11s-8.8-5.8-8.8-11A4.8 4.8 0 0 1 12 6.2a4.8 4.8 0 0 1 8.8 2.6Z"/></svg></span><small>'+ (likeCounts[post.id]||0) +'</small></button><button class="vm-action vm-comments" type="button" aria-label="Lihat komentar"><span class="vm-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-9.5a7.5 7.5 0 1 1 17 0Z"/><path d="M8 11h8M8 14h5"/></svg></span><small>'+ (commentCounts[post.id]||0) +'</small></button><button class="vm-action vm-share" type="button" aria-label="Bagikan video"><span class="vm-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.7 10.7 6.6-4.4m-6.6 7 6.6 4.4"/></svg></span><small>Bagikan</small></button></div>';
   article.querySelector('.vm-like').addEventListener('click',()=>toggleLike(post.id,article));
   article.querySelector('.vm-comments').addEventListener('click',()=>openComments(post.id));
   article.querySelector('.vm-share').addEventListener('click',()=>sharePost(post));
   feed.appendChild(article);
  });
  if(observer)observer.disconnect();
  observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
   const v=entry.target.querySelector('video');if(!v)return;
   if(entry.isIntersecting&&entry.intersectionRatio>.65){v.play().catch(()=>{});}else{v.pause();}
  }),{root:feed,threshold:[.2,.65,.9]});
  feed.querySelectorAll('.vm-reel').forEach(el=>observer.observe(el));
  say(data.length+' video tersedia. Geser ke atas untuk video berikutnya.');
 }

 async function toggleLike(postId,article){
  if(!currentUser){alert('Silakan login untuk menyukai video.');return;}
  const button=article.querySelector('.vm-like'),count=button.querySelector('small');
  const wasLiked=button.classList.contains('is-liked');
  button.disabled=true;
  try{
   if(wasLiked){
    const {error}=await client.from('menui_social_likes').delete().eq('post_id',postId).eq('user_id',currentUser.id);
    if(error)throw error;button.classList.remove('is-liked');count.textContent=Math.max(0,Number(count.textContent)-1);
   }else{
    const {error}=await client.from('menui_social_likes').insert({post_id:postId,user_id:currentUser.id});
    if(error&&error.code!=='23505')throw error;button.classList.add('is-liked');count.textContent=Number(count.textContent)+1;
   }
  }catch(e){alert('Belum dapat menyimpan suka: '+e.message);}
  finally{button.disabled=false;}
 }

 async function openComments(postId){
  currentCommentPost=postId;$('vmCommentsList').innerHTML='<p class="vm-comment-status">Memuat komentar…</p>';$('vmCommentCount').textContent='Diskusi warga';
  $('vmCommentsDialog').showModal();
  const {data,error}=await client.from('menui_social_comments').select('id,author_id,author_name,body,created_at').eq('post_id',postId).order('created_at',{ascending:true}).limit(100);
  if(error){$('vmCommentsList').innerHTML='<p class="vm-comment-status">Komentar belum dapat dimuat: '+esc(error.message)+'</p>';return;}
  $('vmCommentCount').textContent=(data.length||0)+' komentar';
  $('vmCommentsList').innerHTML=data.length?data.map(c=>'<article class="vm-comment"><b>'+esc(c.author_name)+'</b><p>'+esc(c.body)+'</p></article>').join(''):'<p class="vm-comment-status">Belum ada komentar. Mulai percakapan dengan sopan.</p>';
  $('vmCommentsList').scrollTop=$('vmCommentsList').scrollHeight;
 }

 async function sharePost(post){
  const url=location.origin+location.pathname+'?video='+encodeURIComponent(post.id);
  try{
   if(navigator.share)await navigator.share({title:'Video Menui',text:post.caption||'Video warga Menui',url});
   else{await navigator.clipboard.writeText(url);say('Tautan video berhasil disalin.');}
  }catch(e){if(e.name!=='AbortError')say('Tautan video: '+url);}
 }

 function openUpload(){
  if(!currentUser){location.href='./masuk.html?next='+encodeURIComponent('./video-menui.html');return;}
  $('vmUploadDialog').showModal();
 }
 $('vmOpenUpload').addEventListener('click',openUpload);
 $('vmRefresh').addEventListener('click',loadFeed);
 document.querySelectorAll('[data-close-upload]').forEach(b=>b.addEventListener('click',()=>closeDialog('vmUploadDialog')));
 document.querySelectorAll('[data-close-comments]').forEach(b=>b.addEventListener('click',()=>closeDialog('vmCommentsDialog')));

 $('vmVideoFile').addEventListener('change',()=>{
  const file=$('vmVideoFile').files[0],preview=$('vmPreview');
  if(!file){preview.hidden=true;preview.removeAttribute('src');return;}
  if(!['video/mp4','video/webm'].includes(file.type)){statusUpload('Format video harus MP4 atau WebM.');$('vmVideoFile').value='';return;}
  if(file.size>80*1024*1024){statusUpload('Ukuran video maksimal 80 MB.');$('vmVideoFile').value='';return;}
  preview.src=URL.createObjectURL(file);preview.hidden=false;statusUpload(file.name+' · '+(file.size/1024/1024).toFixed(1)+' MB');
 });

 $('vmUploadForm').addEventListener('submit',async e=>{
  e.preventDefault();
  if(!currentUser){statusUpload('Silakan login terlebih dahulu.');return;}
  const file=$('vmVideoFile').files[0],caption=$('vmCaption').value.trim();
  if(!file){statusUpload('Pilih video terlebih dahulu.');return;}
  if(!['video/mp4','video/webm'].includes(file.type)||file.size>80*1024*1024){statusUpload('Periksa format dan ukuran video.');return;}
  const button=$('vmSubmitUpload');button.disabled=true;button.textContent='Mengunggah…';statusUpload('Mengunggah video ke penyimpanan Menui…');
  const ext=file.type==='video/webm'?'webm':'mp4';
  const path=currentUser.id+'/videos/'+crypto.randomUUID()+'.'+ext;
  try{
   const {error:uploadError}=await client.storage.from('menui-media').upload(path,file,{upsert:false,contentType:file.type});
   if(uploadError)throw uploadError;
   const mediaUrl=client.storage.from('menui-media').getPublicUrl(path).data.publicUrl;
   const {error:insertError}=await client.from('menui_social_posts').insert({author_id:currentUser.id,author_name:nameOf(currentUser),caption,media_type:'video',media_url:mediaUrl,media_path:path});
   if(insertError){await client.storage.from('menui-media').remove([path]);throw insertError;}
   $('vmVideoFile').value='';$('vmCaption').value='';$('vmPreview').hidden=true;$('vmPreview').removeAttribute('src');
   closeDialog('vmUploadDialog');statusUpload('Video berhasil diterbitkan.');say('Video berhasil diunggah. Terima kasih sudah berbagi cerita Menui.');
   await loadFeed();
  }catch(err){statusUpload('Gagal mengunggah: '+(err.message||'Silakan coba lagi.'));}
  finally{button.disabled=false;button.textContent='Terbitkan video';}
 });

 $('vmCommentForm').addEventListener('submit',async e=>{
  e.preventDefault();const body=$('vmCommentInput').value.trim();if(!body||!currentCommentPost)return;
  if(!currentUser){$('vmCommentStatus').textContent='Silakan login untuk berkomentar.';return;}
  const button=$('vmCommentForm').querySelector('button');button.disabled=true;
  const {error}=await client.from('menui_social_comments').insert({post_id:currentCommentPost,author_id:currentUser.id,author_name:nameOf(currentUser),body});
  button.disabled=false;
  if(error){$('vmCommentStatus').textContent='Komentar gagal dikirim: '+error.message;return;}
  $('vmCommentInput').value='';$('vmCommentStatus').textContent='Komentar terkirim.';const activePost=currentCommentPost;const countNode=feed.querySelector('[data-post-id="'+CSS.escape(activePost)+'"] .vm-comments small');if(countNode)countNode.textContent=Number(countNode.textContent)+1;closeDialog('vmCommentsDialog');await openComments(activePost);
 });

 async function init(){
  if(!client){say('Pustaka keamanan belum siap.');return;}
  const {data,error}=await client.auth.getUser();
  if(!error)currentUser=data.user||null;
  await loadFeed();
  const target=new URLSearchParams(location.search).get('video');
  if(target){requestAnimationFrame(()=>{const el=feed.querySelector('[data-post-id="'+CSS.escape(target)+'"]');el?.scrollIntoView({block:'start'});});}
 }
 init();
})();