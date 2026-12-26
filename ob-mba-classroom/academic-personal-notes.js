/* Private, local suggestion notes. No backend requests, no legacy-note reads or migration.
   Owner-bound persistence uses a server-verified student UUID, never a token as a key. */
(()=>{"use strict";
const identityKey="mba-ob-classroom-attendance-identity-v1",prefix="hb-ob-personal-notes-v1:";
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const categories=new Set(["simplify","add","remove","improve","problem"]);
const valid=n=>n&&Object.keys(n).sort().join(",")==="anonymous,category,date,text"&&categories.has(n.category)&&typeof n.text==="string"&&n.text.length>0&&n.text.length<=1500&&typeof n.anonymous==="boolean"&&typeof n.date==="string"&&Number.isFinite(Date.parse(n.date));
window.HB_CREATE_PERSONAL_NOTES=async function(serverVerifiedId,approvedToken){
 const identity=window.OB_ACCESS;
 if(identity?.role!=="student"||identity?.approved!==true||typeof approvedToken!=="string"||!approvedToken)return null;
 const active=()=>{try{const current=JSON.parse(localStorage.getItem(identityKey)||"null");return window.OB_ACCESS===identity&&identity.approved===true&&identity.role==="student"&&current?.role==="student"&&current.token===approvedToken}catch{return false}};
 if(!active())return null;
 let key=null,temporary=[],invalidated=false,failed=false;
 if(typeof serverVerifiedId==="string"&&uuid.test(serverVerifiedId)&&globalThis.crypto?.subtle){
  try{const hash=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("HB/Allameh/personal-note/v1/"+serverVerifiedId.toLowerCase()));key=prefix+Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,"0")).join("")}catch{}
 }
 if(!active())return null;
 const invalidate=()=>{invalidated=true;temporary=[]};
 const usable=()=>{if(invalidated||!active()){invalidate();return false}return true};
 window.addEventListener("storage",e=>{if((e.key===identityKey||e.key===null)&&!active())invalidate()});
 window.addEventListener("pageshow",()=>{if(!active())invalidate()});
 document.addEventListener("visibilitychange",()=>{if(!document.hidden&&!active())invalidate()});
 function persistent(){
  if(!key||failed)return null;
  try{const raw=localStorage.getItem(key);if(raw===null)return [];
   const value=JSON.parse(raw);if(!value||value.v!==1||Object.keys(value).sort().join(",")!=="items,v"||!Array.isArray(value.items)||!value.items.every(valid)){failed=true;return null}return value.items;
  }catch{failed=true;return null}
 }
 return Object.freeze({
  read(){if(!usable())return {items:[],persistent:false};const items=persistent();return {items:[...temporary,...(items||[])].map(n=>({...n})),persistent:items!==null}},
  add(note){if(!usable()||!valid(note))return "rejected";const previous=persistent();if(previous!==null){try{localStorage.setItem(key,JSON.stringify({v:1,items:[{...note},...previous]}));return "persistent"}catch{failed=true;temporary=[{...note},...temporary,...previous];return "temporary"}}temporary.unshift({...note});return "temporary"}
 });
};
})();
