/* Original lightweight scroll-driven orchard-to-market storytelling.
   Benchmark: MotionSites public Orchard Pie narrative; implementation and art independent. */
(() => {
 'use strict';
 const story=document.querySelector('.motion-story');
 const hero=document.querySelector('.hero');
 if(!story)return;
 const media=window.matchMedia('(prefers-reduced-motion: reduce)');
 const frames=Array.from(story.querySelectorAll('.motion-frame'));
 const steps=Array.from(story.querySelectorAll('.motion-step'));
 const stage=story.querySelector('.motion-stage');
 const track=story.querySelector('.motion-track');
 const count=story.querySelector('.motion-count');
 if(!stage||!track||steps.length!==4||frames.length!==4)return;
 const clamp=x=>Math.max(0,Math.min(1,x));
 let ticking=false,activeIndex=-1,enabled=false;
 function render(){
  ticking=false;if(!enabled)return;
  const h=window.innerHeight||document.documentElement.clientHeight;
  const target=h*.52, bounds=steps.map(s=>s.getBoundingClientRect());
  const heroBounds=hero?.getBoundingClientRect();
  let active=0,dist=Infinity;
  for(let i=0;i<bounds.length;i++){
   const r=bounds[i],d=target>=r.top&&target<=r.bottom?0:Math.min(Math.abs(target-r.top),Math.abs(target-r.bottom));
   if(d<dist){dist=d;active=i;}
  }
  const phases=bounds.map(r=>clamp((h*.83-r.top)/(r.height+h*.52)));
  const activePhase=phases[active];
  const tr=track.getBoundingClientRect();
  const whole=clamp((h*.52-tr.top)/Math.max(1,tr.height-h*.30));
  if(active!==activeIndex){
   frames.forEach((f,i)=>f.classList.toggle('is-active',i===active));
   steps.forEach((s,i)=>s.classList.toggle('is-active',i===active));
   count.textContent='0'+(active+1)+' / 04';
   activeIndex=active;
  }
  for(let i=0;i<steps.length;i++)steps[i].style.setProperty('--phase',phases[i].toFixed(3));
  stage.style.setProperty('--phase',activePhase.toFixed(3));
  story.style.setProperty('--story-p',whole.toFixed(3));
  if(heroBounds)hero.style.setProperty('--hero-p',clamp(-heroBounds.top/Math.max(1,heroBounds.height)).toFixed(3));
 }
 function request(){if(!enabled||ticking)return;ticking=true;window.requestAnimationFrame(render);}
 function setMode(){
  enabled=!media.matches;document.documentElement.classList.toggle('motion-enhanced',enabled);
  if(!enabled){
   story.style.removeProperty('--story-p');hero?.style.removeProperty('--hero-p');stage.style.removeProperty('--phase');
   steps.forEach(s=>{s.style.removeProperty('--phase');s.classList.remove('is-active')});
   frames.forEach(f=>f.classList.remove('is-active'));activeIndex=-1;return;
  }
  request();
 }
 window.addEventListener('scroll',request,{passive:true});
 window.addEventListener('resize',request,{passive:true});
 if(media.addEventListener)media.addEventListener('change',setMode);else if(media.addListener)media.addListener(setMode);
 setMode();
})();
