(()=>{'use strict';
const dock=document.querySelector('.prime-dock');if(!dock)return;
const links=[...dock.querySelectorAll('a[href^="#"]')], targets=links.map(a=>document.getElementById(a.hash.slice(1)));
if(targets.some(t=>!t))return;
function select(i){links.forEach((a,j)=>{if(i===j)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}
let frame=0,clickedUntil=0;
function refresh(){frame=0;if(!dock.getClientRects().length||performance.now()<clickedUntil)return;let active=0,threshold=Math.min(220,innerHeight*.28);targets.forEach((t,i)=>{if(t.getBoundingClientRect().top<=threshold)active=i});if(window.scrollY+innerHeight>=document.documentElement.scrollHeight-4)active=targets.length-1;select(active)}
function queue(){if(!frame)frame=requestAnimationFrame(refresh)}
links.forEach((a,i)=>a.addEventListener('click',()=>{select(i);clickedUntil=performance.now()+500;setTimeout(queue,550)}));
window.addEventListener('scroll',queue,{passive:true});window.addEventListener('resize',queue,{passive:true});window.addEventListener('hashchange',()=>{const i=links.findIndex(a=>a.hash===location.hash);if(i!==-1)select(i);queue()});window.addEventListener('pageshow',queue);queue();
})();
