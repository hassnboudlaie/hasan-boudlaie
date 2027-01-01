/* Visual enhancement only: reads existing route state; no account or assessment data. */
(() => {
  'use strict';
  const nav = document.getElementById('bottomNav');
  if (!nav) return;
  let frame=0;
  const sync=()=>{
    frame=0;
    const active=nav.querySelector('[aria-current="page"]');
    if(!active || !nav.getClientRects().length) {
      nav.classList.remove('hb-motion-ready');return;
    }
    const n=nav.getBoundingClientRect(),a=active.getBoundingClientRect();
    if(!a.width||!a.height){nav.classList.remove('hb-motion-ready');return;}
    nav.style.setProperty('--hb-marker-x',`${a.left-n.left-nav.clientLeft+nav.scrollLeft}px`);
    nav.style.setProperty('--hb-marker-y',`${a.top-n.top-nav.clientTop+nav.scrollTop}px`);
    nav.style.setProperty('--hb-marker-w',`${a.width}px`);
    nav.style.setProperty('--hb-marker-h',`${a.height}px`);
    nav.classList.add('hb-motion-ready');
  };
  const schedule=()=>{if(!frame) frame=requestAnimationFrame(sync);};
  const mutations=new MutationObserver(schedule);
  mutations.observe(nav,{childList:true,subtree:true,attributes:true,attributeFilter:['aria-current']});
  if('ResizeObserver' in window) new ResizeObserver(schedule).observe(nav);
  window.addEventListener('resize',schedule,{passive:true});
  if(document.fonts?.ready) document.fonts.ready.then(schedule);
  schedule();
})();
