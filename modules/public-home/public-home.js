(()=> {
  const nav=document.querySelector('.public-nav');
  if(!nav)return;
  nav.addEventListener('click',event=>{
    const link=event.target.closest('a');
    if(!link)return;
    nav.querySelectorAll('a').forEach(item=>item.classList.toggle('active',item===link));
  });
})();