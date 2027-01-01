(()=>{'use strict';
const desktop=document.querySelector('.masthead .desktop-nav'),home=document.querySelector('.prime-dock a[href="#top"] .dock-label');
if(desktop&&home&&!desktop.querySelector('a[href="#top"]')){const link=document.createElement('a');link.href='#top';link.textContent=home.textContent;desktop.prepend(link)}
const rails=[...document.querySelectorAll('.prime-dock,.masthead .desktop-nav')];
if(!rails.length)return;
const media=matchMedia('(prefers-reduced-motion: reduce)');
const state=rails.map(rail=>{
 const links=[...rail.querySelectorAll('a[href^="#"]')],targets=links.map(a=>document.getElementById(a.hash.slice(1)));
 if(!links.length||targets.some(t=>!t))return null;
 const marker=document.createElement('span');marker.className='glass-light';marker.setAttribute('aria-hidden','true');rail.prepend(marker);rail.classList.add('prime-glass-rail');
 return {rail,links,targets,marker,x:null,w:null,vx:0,vw:0,goalX:0,goalW:0,anim:0,active:-1,last:0}
}).filter(Boolean);
let queueFrame=0,clickedUntil=0;
function paint(s,time){
 s.anim=0;if(!s.rail.getClientRects().length)return;
 const dt=Math.min(.035,Math.max(.008,(time-(s.last||time-16))/1000));s.last=time;
 if(s.x===null||media.matches){s.x=s.goalX;s.w=s.goalW;s.vx=s.vw=0}
 else{
  const omega=24,damping=35;
  s.vx+=(omega*omega*(s.goalX-s.x)-damping*s.vx)*dt;
  s.vw+=(omega*omega*(s.goalW-s.w)-damping*s.vw)*dt;
  s.x+=s.vx*dt;s.w+=s.vw*dt;
 }
 const done=Math.abs(s.x-s.goalX)<.25&&Math.abs(s.w-s.goalW)<.25&&Math.abs(s.vx)<2&&Math.abs(s.vw)<2;
 if(done){s.x=s.goalX;s.w=s.goalW;s.vx=s.vw=0}
 s.marker.style.transform='translate3d('+s.x+'px,0,0)';s.marker.style.width=Math.max(1,s.w)+'px';
 if(!done&&!media.matches)s.anim=requestAnimationFrame(t=>paint(s,t));
}
function position(s){
 if(!s.rail.getClientRects().length)return;
 const a=s.links[Math.max(s.active,0)],parent=s.rail.getBoundingClientRect(),child=a.getBoundingClientRect();
 s.goalX=child.left-parent.left+1;s.goalW=Math.max(1,child.width-2);
 if(!s.anim){s.last=0;s.anim=requestAnimationFrame(t=>paint(s,t))}
}
function select(s,i){if(s.active!==i){s.active=i;s.links.forEach((a,j)=>j===i?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));position(s)}}
function selectHash(hash){state.forEach(s=>{const i=s.links.findIndex(a=>a.hash===hash);if(i>=0)select(s,i);else if(hash==='#top')select(s,0)})}
function update(){queueFrame=0;if(performance.now()<clickedUntil)return;
 state.forEach(s=>{let i=0;const threshold=Math.min(220,innerHeight*.28);s.targets.forEach((t,j)=>{if(t.getBoundingClientRect().top<=threshold)i=j});if(scrollY+innerHeight>=document.documentElement.scrollHeight-4)i=s.links.length-1;select(s,i)});
}
function queue(){if(!queueFrame)queueFrame=requestAnimationFrame(update)}
 state.forEach(s=>{s.links.forEach(a=>a.addEventListener('click',()=>{selectHash(a.hash);clickedUntil=performance.now()+650;setTimeout(queue,700)}));if(window.ResizeObserver)new ResizeObserver(()=>position(s)).observe(s.rail);select(s,Math.max(0,s.links.findIndex(a=>a.hash===location.hash)))});
 window.addEventListener('scroll',queue,{passive:true});window.addEventListener('resize',()=>{state.forEach(position);queue()},{passive:true});window.addEventListener('hashchange',()=>{selectHash(location.hash);queue()});window.addEventListener('pageshow',queue);
 media.addEventListener?.('change',()=>state.forEach(position));queue();
})();
