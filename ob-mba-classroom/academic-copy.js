/* Local-only copy feedback. No persistence, request, telemetry or access changes. */
(()=>{"use strict";
let active=null,epoch=0;
const language=()=>document.documentElement.dataset.hbUiLocale==="en"?"en":"fa";
const word=(fa,en)=>language()==="en"?en:fa;
function clear(restore=false){epoch++;const old=active;active=null;if(!old)return;const field=old.dialog.querySelector("textarea");if(field)field.value="";try{if(old.dialog.open)old.dialog.close()}catch{}old.dialog.remove();if(restore&&old.valid()&&old.source?.isConnected)old.source.focus({preventScroll:true})}
function manual(value,opts,request){
 if(request!==epoch||!opts.valid())return;
 const dialog=document.createElement("dialog");dialog.className="hb-secondary-copy";dialog.setAttribute("aria-labelledby","hbSecondaryCopyTitle");dialog.lang=language();dialog.dir=language()==="en"?"ltr":"rtl";
 const h=document.createElement("h2");h.id="hbSecondaryCopyTitle";h.textContent=word("کپی دستی","Copy manually");
 const note=document.createElement("p");note.textContent=word("کپی خودکار ممکن نشد. متن انتخاب شده است؛ آن را کپی کنید.","Automatic copying is unavailable. The text is selected for you to copy.");
 const label=document.createElement("label");label.htmlFor="hbSecondaryCopyValue";label.textContent=opts.kind==="invites"?word("کدهای همین نشست مدرس","Codes from this instructor session"):word("نشانی لینک","Link address");
 const field=document.createElement("textarea");field.id=label.htmlFor;field.readOnly=true;field.autocomplete="off";field.spellcheck=false;field.dir="ltr";field.rows=opts.kind==="invites"?5:3;field.value=value;
 const close=document.createElement("button");close.type="button";close.className="hb-secondary-copy-close";close.textContent=word("بستن","Close");
 dialog.append(h,note,label,field,close);document.body.append(dialog);active={dialog,valid:opts.valid,source:opts.source};
 const onClose=()=>{if(active?.dialog===dialog)clear(true)};close.addEventListener("click",onClose);dialog.addEventListener("cancel",e=>{e.preventDefault();onClose()});dialog.addEventListener("close",onClose);
 try{if(typeof dialog.showModal==="function")dialog.showModal();else{dialog.setAttribute("open","");dialog.setAttribute("role","dialog");dialog.setAttribute("aria-modal","false")}field.focus();field.select()}catch{clear(true)}
}
function copy(value,opts){
 clear();if(typeof value!=="string"||!value||!opts?.valid?.())return;const request=epoch;
 const success=()=>{if(request===epoch&&opts.valid())opts.success?.()};
 const fallback=()=>{if(request!==epoch||!opts.valid())return;let field,ok=false;try{field=document.createElement("textarea");field.readOnly=true;field.value=value;field.style.cssText="position:fixed;inset:auto auto 0 -9999px";document.body.append(field);field.select();ok=document.execCommand?.("copy")===true}catch{}finally{if(field){field.value="";field.remove()}}if(ok){if(opts.source?.isConnected)opts.source.focus({preventScroll:true});success()}else manual(value,opts,request)};
 try{if(navigator.clipboard?.writeText){Promise.resolve(navigator.clipboard.writeText(value)).then(success,fallback);return}}catch{}fallback();
}
window.addEventListener("pagehide",()=>clear());window.addEventListener("popstate",()=>clear());window.addEventListener("storage",e=>{if(e.key==="mba-ob-classroom-attendance-identity-v1"||e.key===null)clear()});
window.HB_ACADEMIC_COPY=Object.freeze({copy,clear});
})();
