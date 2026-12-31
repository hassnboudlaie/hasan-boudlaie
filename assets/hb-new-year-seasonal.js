/* Temporary visual logo only. Normal identity remains the markup default. */
(()=>{"use strict";
const script=document.currentScript;
const expires=Date.parse("2027-01-07T20:30:00Z"); // 8 Jan 2027, 00:00 Tehran
if(!script||!Number.isFinite(expires))return;
const asset=new URL("hb-new-year-header.svg?v=2027-1",script.src).href;
const logos=[...document.querySelectorAll('img[data-hb-seasonal="new-year-2027"]')].map(img=>({img,original:img.getAttribute("src"),failed:false}));
if(!logos.length)return;
let timer=0;
const render=()=>{
  clearTimeout(timer);
  const remaining=expires-Date.now();
  for(const entry of logos){
    const target=remaining>0&&!entry.failed?asset:entry.original;
    if(entry.img.getAttribute("src")!==target)entry.img.setAttribute("src",target);
  }
  if(remaining>0)timer=setTimeout(render,Math.min(remaining+10,2147483647));
};
for(const entry of logos)entry.img.addEventListener("error",()=>{
  if(entry.img.getAttribute("src")===asset){entry.failed=true;entry.img.setAttribute("src",entry.original);}
});
addEventListener("pageshow",render);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)render();});
render();
})();
