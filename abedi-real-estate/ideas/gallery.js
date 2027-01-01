'use strict';
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
if(!reduce.matches&&matchMedia('(pointer:fine)').matches){
 for(const el of document.querySelectorAll('.glass-card')){
  el.addEventListener('pointermove',e=>{let r=el.getBoundingClientRect();el.style.setProperty('--rx',`${-(e.clientY-r.top-r.height/2)/r.height*5}deg`);el.style.setProperty('--ry',`${(e.clientX-r.left-r.width/2)/r.width*5}deg`)});
  el.addEventListener('pointerleave',()=>{el.style.removeProperty('--rx');el.style.removeProperty('--ry')})
 }
}
