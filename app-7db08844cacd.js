'use strict';
(() => {
  // Optional first-party companion images: render only after a valid image
  // arrives. Slow or failed requests, and no-JS visits, retain text links.
  document.querySelectorAll('.companion img').forEach(img=>{
    const ready=()=>{if(img.naturalWidth>0&&img.naturalHeight>0)img.closest('.companion').classList.add('pet-loaded')};
    if(img.complete)ready();else img.addEventListener('load',ready,{once:true});
  });
  const header=document.querySelector('.site-header');
  const nav=document.querySelector('#primary-nav');
  const menu=document.querySelector('.menu-toggle');
  if(header&&nav&&menu){
    header.classList.add('js-ready');
    const close=({restore=false}={})=>{menu.setAttribute('aria-expanded','false');nav.classList.remove('open');if(restore)menu.focus()};
    menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')==='true';if(open){close();}else{menu.setAttribute('aria-expanded','true');nav.classList.add('open')}});
    nav.addEventListener('click',e=>{if(e.target.closest('a'))close()});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true')close({restore:true})});
    document.addEventListener('click',e=>{if(menu.getAttribute('aria-expanded')==='true'&&!header.contains(e.target))close()});
    matchMedia('(min-width: 761px)').addEventListener('change',()=>close());
  }
  const directory=document.querySelector('.directory');
  if(directory){
    const controls=directory.querySelector('.directory-controls');
    const search=directory.querySelector('#founder-search');
    const results=directory.querySelector('.result-count');
    const empty=directory.querySelector('.no-results');
    const cards=Array.from(directory.querySelectorAll('.founder-row'));
    const filters=Array.from(directory.querySelectorAll('.filter'));
    let selected='all';
    const render=()=>{
      const term=search.value.trim().toLowerCase();
      let matches=0;
      for(const card of cards){
        const match=(selected==='all'||card.dataset.category===selected)&&(!term||card.dataset.search.includes(term));
        card.hidden=!match;if(match)matches++;
      }
      results.textContent=matches+' of '+cards.length+' profiles';
      empty.hidden=matches!==0;
    };
    controls.hidden=false;results.hidden=false;
    filters.forEach(filter=>filter.addEventListener('click',()=>{selected=filter.dataset.filter;filters.forEach(item=>item.setAttribute('aria-pressed',String(item===filter)));render()}));
    search.addEventListener('input',render);
    render();
  }
  const gallery=document.querySelector('.lightbox');
  const data=document.querySelector('#gallery-data');
  if(gallery&&data&&typeof gallery.showModal==='function'){
    const photos=JSON.parse(data.textContent);
    const openAll=document.querySelector('.gallery-all');
    const img=gallery.querySelector('#lightbox-img'),caption=gallery.querySelector('#photo-caption'),position=gallery.querySelector('#photo-position');
    let current=0,lastTrigger=null;
    const show=()=>{const photo=photos[current];img.src=photo.src;img.alt=photo.caption;caption.textContent=photo.caption;position.textContent=(current+1)+' / '+photos.length};
    const move=n=>{current=(current+n+photos.length)%photos.length;show()};
    const open=(index,trigger)=>{current=index;lastTrigger=trigger;show();gallery.showModal();gallery.querySelector('.lightbox-close').focus()};
    document.querySelectorAll('[data-photo]').forEach(link=>link.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();open(Number(link.dataset.photo),link)}));
    if(openAll){openAll.hidden=false;openAll.addEventListener('click',()=>open(0,openAll));}
    gallery.querySelector('.lightbox-close').addEventListener('click',()=>gallery.close());
    gallery.querySelector('.photo-prev').addEventListener('click',()=>move(-1));
    gallery.querySelector('.photo-next').addEventListener('click',()=>move(1));
    gallery.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();move(-1)}else if(e.key==='ArrowRight'){e.preventDefault();move(1)}});
    gallery.addEventListener('click',e=>{if(e.target===gallery){const r=gallery.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)gallery.close()}});
    gallery.addEventListener('close',()=>{lastTrigger?.focus();lastTrigger=null});
  }
})();
