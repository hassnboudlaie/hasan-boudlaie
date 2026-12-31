/* Uses the published localized news archive, latest-first, and retains static links if fetch fails. */
(() => {
 const strip=document.querySelector('[data-fruit-ticker]');
 if(!strip)return;
 const viewport=strip.querySelector('.fruit-ticker-viewport'), track=strip.querySelector('.fruit-ticker-track'), group=strip.querySelector('[data-ticker-original]'), toggle=strip.querySelector('.fruit-ticker-toggle');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'), archive=new URL(location.href); archive.hash='';archive.search='';
 let paused=reduced.matches, fetching=false,lastChecked=0;
 function setMotion(){
  const moving=!paused&&!reduced.matches;
  track.style.setProperty('--fruit-ticker-width',moving?viewport.clientWidth+'px':'0px');
  strip.dataset.motion=moving?'on':'off';
  toggle.hidden=reduced.matches;
  toggle.setAttribute('aria-label',paused?strip.dataset.resume:strip.dataset.pause);
  toggle.querySelector('span').textContent=paused?'▶':'Ⅱ';
  const dup=track.querySelector('[data-ticker-copy]');
  if(dup)dup.hidden=!moving;
 }
 function rebuildCopy(){
  track.querySelector('[data-ticker-copy]')?.remove();
  const copy=group.cloneNode(true);copy.removeAttribute('data-ticker-original');copy.setAttribute('data-ticker-copy','');copy.setAttribute('aria-hidden','true');
  copy.querySelectorAll('a').forEach(a=>a.tabIndex=-1);track.append(copy);
  setMotion();track.style.setProperty('--fruit-ticker-duration',Math.max(28,group.scrollWidth/38)+'s');
 }
 function entries(doc){
  const fresh=[];
  for(const a of doc.querySelectorAll('.news-linkline a[href]')){
   const url=new URL(a.getAttribute('href'),archive),title=a.textContent.trim();
   if(url.origin===location.origin&&url.pathname.startsWith(new URL('news/',archive).pathname)&&url.pathname!==new URL('news/',archive).pathname&&title&&!fresh.some(x=>x.href===url.href))fresh.push({title,href:url.href});
   if(fresh.length===4)break;
  }
  return fresh;
 }
 function update(fresh){
  if(!fresh.length)return;
  const existing=[...group.querySelectorAll('a')].map(a=>[a.href,a.textContent.trim()]);
  if(JSON.stringify(existing)===JSON.stringify(fresh.map(a=>[a.href,a.title])))return;
  if(strip.matches(':focus-within')||strip.matches(':hover'))return;
  group.replaceChildren(...fresh.map(item=>{const a=document.createElement('a');a.className='fruit-ticker-card';a.href=item.href;a.textContent=item.title;return a;}));
  viewport.scrollLeft=0;rebuildCopy();
 }
 toggle.addEventListener('click',()=>{paused=!paused;viewport.scrollLeft=0;setMotion()});
 viewport.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){paused=true;setMotion()}});
 viewport.addEventListener('focusin',()=>{paused=true;setMotion()});
 reduced.addEventListener?.('change',()=>{paused=reduced.matches;setMotion()});
 update(entries(document));rebuildCopy();
 document.fonts?.ready.then(rebuildCopy);
 const observer=new ResizeObserver(()=>{setMotion();track.style.setProperty('--fruit-ticker-duration',Math.max(28,group.scrollWidth/38)+'s')});observer.observe(viewport);
 async function refresh(){
  if(fetching||document.hidden)return;fetching=true;
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),6000);
  try{
   const response=await fetch(archive.href,{cache:'no-cache',signal:controller.signal});
   if(!response.ok)throw Error('archive');
   const doc=new DOMParser().parseFromString(await response.text(),'text/html');update(entries(doc));lastChecked=Date.now();
  }catch{ /* Keep the original localized headlines. */ }
  finally{clearTimeout(timer);fetching=false;}
 }
 const interval=setInterval(refresh,180000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-lastChecked>180000)refresh()});
 window.addEventListener('pagehide',e=>{if(!e.persisted){clearInterval(interval);observer.disconnect()}});
})();