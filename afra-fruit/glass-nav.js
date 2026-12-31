(()=>{'use strict';
const dock=document.querySelector('.prime-dock');if(!dock)return;
const links=[...dock.querySelectorAll('a[href^="#"]')],targets=links.map(a=>document.getElementById(a.hash.slice(1)));
if(targets.some(t=>!t))return;
const media=matchMedia('(prefers-reduced-motion: reduce)'), ns='http://www.w3.org/2000/svg';
const glass=document.createElement('span');glass.className='dock-glass';glass.setAttribute('aria-hidden','true');
const outline=document.createElementNS(ns,'svg');outline.setAttribute('class','dock-outline');outline.setAttribute('aria-hidden','true');outline.setAttribute('focusable','false');
outline.innerHTML='<defs><linearGradient id="glassRim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8fafc" stop-opacity=".85"/><stop offset=".46" stop-color="#a8cfb9" stop-opacity=".34"/><stop offset="1" stop-color="#d8f6df" stop-opacity=".75"/></linearGradient></defs><path fill="none" stroke="url(#glassRim)" stroke-width="1.25" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>';
const rim=outline.querySelector('path');dock.prepend(glass,outline);dock.dataset.sculpted='true';
let center=null,goal=null,frame=0,paintFrame=0,active=0,clickedUntil=0;
function path(w,h,x){const t=15,r=25,b=h-1,L=Math.max(r+1,x-35),R=Math.min(w-r-1,x+35),d=24,k=12;
 // Continuous, tangent-matched shoulder and basin. Edge tabs use narrower outer shoulder.
 return `M ${r} ${t} H ${L} C ${L+(x-L)*.48} ${t}, ${x-25} ${t+d}, ${x} ${t+d} C ${x+25} ${t+d}, ${R-(R-x)*.48} ${t}, ${R} ${t} H ${w-r} Q ${w-1} ${t} ${w-1} ${t+r} V ${b-r} Q ${w-1} ${b} ${w-r} ${b} H ${r} Q 1 ${b} 1 ${b-r} V ${t+r} Q 1 ${t} ${r} ${t} Z`;
}
function draw(){paintFrame=0;const w=dock.clientWidth,h=dock.clientHeight;if(!w||!h)return;if(center===null||media.matches)center=goal;else center+=(goal-center)*.25;if(Math.abs(goal-center)<.35)center=goal;
 const d=path(w,h,center);glass.style.setProperty('--glass-path',`path('${d}')`);outline.setAttribute('viewBox',`0 0 ${w} ${h}`);rim.setAttribute('d',d);if(center!==goal)paintFrame=requestAnimationFrame(draw)}
function position(){const w=dock.clientWidth;if(!w)return;goal=links[active].offsetLeft+links[active].offsetWidth/2;if(!paintFrame)paintFrame=requestAnimationFrame(draw)}
function select(i){active=i;links.forEach((a,j)=>{if(i===j)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});position()}
function refresh(){frame=0;if(!dock.getClientRects().length||performance.now()<clickedUntil)return;let a=0,threshold=Math.min(220,innerHeight*.28);targets.forEach((t,i)=>{if(t.getBoundingClientRect().top<=threshold)a=i});if(window.scrollY+innerHeight>=document.documentElement.scrollHeight-4)a=targets.length-1;select(a)}
function queue(){if(!frame)frame=requestAnimationFrame(refresh)}
links.forEach((a,i)=>a.addEventListener('click',()=>{select(i);clickedUntil=performance.now()+500;setTimeout(queue,550)}));
window.addEventListener('scroll',queue,{passive:true});window.addEventListener('resize',()=>{position();queue()},{passive:true});window.addEventListener('hashchange',()=>{const i=links.findIndex(a=>a.hash===location.hash);if(i!==-1)select(i);queue()});window.addEventListener('pageshow',queue);
if(window.ResizeObserver)new ResizeObserver(position).observe(dock);media.addEventListener?.('change',position);select(Math.max(0,links.findIndex(a=>a.hash===location.hash)));queue();
})();
