/* Text stays selectable and screen-reader friendly; the mark is decorative. */
(()=>{
"use strict";
const cfg=document.currentScript?.dataset;
if(!cfg)return;
const pick=()=>document.querySelector(cfg.hbwTarget||"h1");
const params=new URLSearchParams(location.search);
const variant=cfg.hbwVariant==="trost"?(params.get("book")==="trost"?"قطب‌نمای استراتژی منابع انسانی":params.get("book")==="ceo"?"مدیرعامل برای تمام فصل‌ها":"رهبری و منابع انسانی"):"";
const moduleName=variant||cfg.hbwName||"";
let target=pick();
if(cfg.hbwMode==="existing"){
 if(target)target.setAttribute("data-hbw-ink",cfg.hbwTone||"strategy");
 return;
}
if(moduleName){
 const mark=document.createElement("span");
 mark.className="hbw-product-line";
 mark.setAttribute("data-hbw-ink",cfg.hbwTone||"strategy");
 mark.textContent=moduleName;
 if(target && target.parentElement)target.before(mark);
 else {
  const section=document.createElement("div");section.className="hbw-product-head";section.append(mark);
  (document.querySelector("main")||document.body).prepend(section);
 }
}else if(target){
 target.setAttribute("data-hbw-ink",cfg.hbwTone||"strategy");
}
})();
