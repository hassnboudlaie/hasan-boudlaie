/* HB Academic: only a local, owner-bound navigation bookmark. Never reads the old draft key. */
(()=>{"use strict";
const identityKey="mba-ob-classroom-attendance-identity-v1",prefix="hb-ob-navigation-v1:";
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const tabs=new Set(["theory","examples","slides","album","podcast","resources","case","sdtLab","flowLab"]);
const officialSession=n=>window.OB_COURSE_CONTENT?.sessions?.find(s=>s.id===n)?.published===true||window.OB_MOTIVATION_SESSIONS?.[n]?.published===true;
function revision(){const a=window.OB_COURSE_CONTENT?.version,b=window.OB_LESSON_ENRICHMENT?.version;return Number.isInteger(a)&&Number.isInteger(b)?a+":"+b:null;}
function valid(p){
 if(!p||Object.keys(p).sort().join(",")!=="revision,session,step,tab,v"||p.v!==1||p.revision!==revision()||p.revision===null||!Number.isInteger(p.session)||p.session<1||p.session>16||!officialSession(p.session)||!tabs.has(p.tab))return false;
 if(p.tab==="album"&&![3,4,5].includes(p.session))return false;
 if(p.tab==="podcast"&&![4,5].includes(p.session))return false;
 if(["sdtLab","flowLab"].includes(p.tab)&&p.session!==5)return false;
 if(p.step===null)return true;
 if(!Number.isInteger(p.step)||p.step<0||!["theory","examples"].includes(p.tab))return false;
 const content=window.OB_LESSON_ENRICHMENT?.sessions?.find(s=>s.id===p.session);
 const steps=p.tab==="theory"?content?.concepts:content?.examples;
 return Array.isArray(steps)&&p.step<steps.length;
}
window.HB_CREATE_NAV_MARKER=async function(serverVerifiedId,approvedToken){
 if(window.OB_ACCESS?.role!=="student"||window.OB_ACCESS?.approved!==true||typeof serverVerifiedId!=="string"||!uuid.test(serverVerifiedId)||typeof approvedToken!=="string"||!approvedToken||!globalThis.crypto?.subtle)return null;
 try{
  const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("HB/Allameh/learning-navigation/v1/"+serverVerifiedId.toLowerCase()));
  const key=prefix+Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,"0")).join("");
  const active=()=>{try{const c=JSON.parse(localStorage.getItem(identityKey)||"null");return window.OB_ACCESS?.role==="student"&&window.OB_ACCESS?.approved===true&&c?.role==="student"&&c?.token===approvedToken}catch{return false}};
  if(!active())return null;
  let invalidated=false;
  const invalidate=()=>{if(!invalidated){invalidated=true;window.dispatchEvent(new Event("hb-nav-bookmark-invalidated"))}};
  const usable=()=>{if(invalidated)return false;if(!active()){invalidate();return false}return true};
  window.addEventListener("storage",e=>{if((e.key===identityKey||e.key===null)&&!active())invalidate();else if(e.key===key&&usable())window.dispatchEvent(new Event("hb-nav-bookmark-changed"))});
  return Object.freeze({
   read(){if(!usable())return null;try{const p=JSON.parse(localStorage.getItem(key)||"null");return valid(p)?{session:p.session,tab:p.tab,step:p.step}:null}catch{return null}},
   save(session,tab,step=null){if(!usable())return false;const p={v:1,session,tab,step,revision:revision()};if(!valid(p))return false;try{const value=JSON.stringify(p);if(localStorage.getItem(key)!==value){localStorage.setItem(key,value);window.dispatchEvent(new Event("hb-nav-bookmark-changed"))}return true}catch{return false}}
  });
 }catch{return null}
};
})();
