/* Dedicated Allameh entrance. UI-level gate for the GitHub Pages PWA.
  Backend independently controls membership/attendance; publicly hosted static
  assets are not confidential. No national ID is stored in the browser. */
(()=>{
"use strict";
const API="https://hxcjkewlaniahvuqwwbb.supabase.co/functions/v1/mba-ob-attendance";
const DEVICE_API="https://hxcjkewlaniahvuqwwbb.supabase.co/functions/v1/mba-ob-student-devices";
const STORE="mba-ob-classroom-attendance-identity-v1",TRUST="mba-ob-teacher-trusted-device-v1";
const gate=document.getElementById("entryGate"),site=document.getElementById("site");
const message={invalid_recovery:"این لینک منقضی شده یا قبلاً استفاده شده است. از مدرس لینک تازه بگیرید.",password_policy:"رمز باید دست‌کم ۱۲ نویسه و شامل حرف و عدد باشد. برای رمزهای بلند از حروف لاتین استفاده کنید.",password_mismatch:"دو رمز واردشده یکسان نیستند.",invalid_registration:"نام و کد دانشجویی را بررسی کنید.",already_registered:"این شماره دانشجویی قبلاً ثبت شده است. تأیید مجدد لازم نیست؛ با رمز شخصی خود وارد شوید. اگر رمز ندارید، ابتدا آن را از دستگاه قبلی فعال کنید.",
 invalid_credentials:"اطلاعات ورود صحیح نیست؛ شماره دانشجویی و رمز شخصی، یا اطلاعات ورود مدرس را بررسی کنید.",
 invalid_guest_registration:"نام و نام خانوادگی را کامل وارد کنید.",guest_registration_limit:"تعداد درخواست‌ها موقتاً زیاد است؛ با مدرس هماهنگ کنید.",
 invalid_national_id:"کد ملی معتبر نیست.",session_expired:"دسترسی این دستگاه منقضی شده است.",
 network_error:"اتصال اینترنت برای بررسی عضویت لازم است.",server_error:"اتصال به سامانه کلاس برقرار نشد."};
const enc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const digit=s=>String(s||"").replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776)).replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).trim();
let recovery=new URLSearchParams(location.hash.slice(1)).get("recovery")||"";
if(!/^[a-f0-9]{64}$/.test(recovery))recovery="";
let credential=null,trusted=null,selected="student",error="",loading=false,view=recovery?"recover":"login",status=null,loaded=false,prefilledStudentNumber="";
try{credential=JSON.parse(localStorage.getItem(STORE)||"null");trusted=localStorage.getItem(TRUST)}catch{}
if(!recovery&&credential?.role==="teacher")selected="teacher";
if(!recovery&&credential?.role==="guest")selected="guest";
const fromStore=()=>{try{return JSON.parse(localStorage.getItem(STORE)||"null")}catch{return null}};
let revokedInTab=false;const pendingScripts=new Set();
function sameSession(){const id=fromStore();return Boolean(credential?.token&&id?.token===credential.token&&id?.role===credential.role)}
function showRoleExit(){
 gate.hidden=false;gate.lang=document.documentElement.dataset.obDisplayLocale==="en"?"en":"fa";gate.dir=gate.lang==="en"?"ltr":"rtl";
 const en=gate.lang==="en",text=(fa,eng)=>en?eng:fa;
 gate.innerHTML='<section class="entrance-card hb-entry-loading"><div class="hb-entry-loading-brand"><span class="ob-brand-marks"><img class="ob-atu-mark" src="./assets/brand/atu-university-seal.svg" width="44" height="44" alt="'+text("نشان دانشگاه علامه طباطبایی","Allameh Tabataba’i University seal")+'"><img class="ob-app-mark" src="./assets/brand/hb-ob-mark.svg" width="44" height="44" alt="'+text("نشان مستقل اپ رفتار سازمانی","Independent Organizational Behavior app mark")+'"></span></div><h2 tabindex="-1" id="hbRoleExitTitle">'+text("نشست این برگه تغییر کرده است","This tab’s session has changed")+'</h2><p role="status">'+text("برای حفاظت از اطلاعات حساب قبلی، این برگه قفل شد. سوابق و پیش‌نویس‌های ذخیره‌شده حذف نشده‌اند.","This tab is locked to protect the previous account. Saved records and drafts have not been deleted.")+'</p><button type="button" class="entrance-primary" id="hbRoleExitReload">'+text("باز کردن دوباره کلاس","Reopen classroom")+'</button></section>';
 gate.querySelector("#hbRoleExitReload").addEventListener("click",()=>location.reload());gate.querySelector("#hbRoleExitTitle").focus({preventScroll:true});
}
function invalidateTab(){
 if(revokedInTab)return;revokedInTab=true;loaded=false;loading=false;credential=null;trusted=null;window.OB_ACCESS=null;window.HB_PERSONAL_NOTES=null;document.documentElement.dataset.access="locked";
 for(const item of pendingScripts){item.tag.remove();item.reject(Error("role_changed"))}pendingScripts.clear();
 site.hidden=true;site.inert=true;site.remove();
 for(const dialog of document.querySelectorAll("dialog")){for(const input of dialog.querySelectorAll("input,textarea"))input.value="";try{if(dialog.open)dialog.close()}catch{}dialog.remove()}
 showRoleExit();
}
function checkTabIdentity(){if(!revokedInTab&&credential?.token&&!sameSession())invalidateTab()}
window.addEventListener("storage",e=>{if(e.key===STORE||e.key===null)checkTabIdentity()});
window.addEventListener("pageshow",checkTabIdentity);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)checkTabIdentity()});
function saveCred(c){if(revokedInTab)throw Error("role_changed");credential=c;localStorage.setItem(STORE,JSON.stringify(c))}
function forgetCred(){if(revokedInTab)return;credential=null;localStorage.removeItem(STORE)}
async function request(action,args={},token=credential?.token,timeout=16000){
 if(revokedInTab)throw Error("role_changed");
 const controller=new AbortController(),kill=setTimeout(()=>controller.abort(),timeout);
 try{
  const r=await fetch(API,{method:"POST",mode:"cors",cache:"no-store",headers:{"Content-Type":"application/json"},
    body:JSON.stringify({action,...args,token}),signal:controller.signal});
  const data=await r.json();
  if(revokedInTab)throw Error("role_changed");
  if(!r.ok||!data.ok)throw Error(data.error||"server_error");
  return data;
 }catch(e){
  if(e.name==="AbortError"||e instanceof TypeError)throw Error("network_error");
  throw e;
 }finally{clearTimeout(kill)}
}
async function requestDevice(action,args={}){
 if(revokedInTab)throw Error("role_changed");
 const controller=new AbortController(),kill=setTimeout(()=>controller.abort(),16000);
 try{
  const response=await fetch(DEVICE_API,{method:"POST",mode:"cors",cache:"no-store",signal:controller.signal,
   headers:{"Content-Type":"application/json"},body:JSON.stringify({action,...args})});
  const data=await response.json();
  if(revokedInTab)throw Error("role_changed");
  if(!response.ok||!data.ok)throw Error(data.error||"server_error");
  return data;
 }catch(e){if(e.name==="AbortError"||e instanceof TypeError)throw Error("network_error");throw e}
 finally{clearTimeout(kill)}
}
function present(){
 if(revokedInTab){return}
 site.hidden=true;document.documentElement.dataset.access="locked";
 const flash=error?'<p class="entrance-error" role="alert">'+enc(message[error]||"درخواست انجام نشد؛ دوباره بررسی کنید.")+'</p>':"";
 const tabs='<div class="entrance-tabs"><button type="button" data-entrance="student" aria-pressed="'+(selected==="student")+'">دانشجو</button><button type="button" data-entrance="guest" aria-pressed="'+(selected==="guest")+'">مهمان</button><button type="button" data-entrance="teacher" aria-pressed="'+(selected==="teacher")+'">مدرس</button></div>';
 let inner="";
 if(view==="pending"||view==="rejected"){
  inner='<div class="entrance-status-icon" aria-hidden="true">'+(view==="pending"?"◷":"!")+'</div><h2>'+(view==="pending"?"در انتظار تأیید مدرس":"درخواست تأیید نشد")+'</h2><p>'+(view==="pending"?"درخواست شما ثبت شده است. بعد از تأیید مدرس به کلاس دسترسی پیدا می‌کنید.":"برای بررسی وضعیت عضویت با مدرس هماهنگ کنید.")+'</p>'
  +(credential?.name?'<div class="entrance-student">'+enc(credential.name)+(credential.student_number?' · '+enc(credential.student_number):"")+'</div>':"")
  +'<button class="entrance-primary" data-entrance="refresh" type="button">بررسی وضعیت</button>'
  +'<button class="entrance-secondary" data-entrance="reset" type="button">تغییر دستگاه یا حساب</button>';
 }else if(view==="recover"){
  inner='<h2>ساخت رمز شخصی</h2><p class="entrance-hint">پس از ثبت رمز، با شماره دانشجویی و رمز جدید وارد کلاس شوید.</p>'+
   '<form id="entranceRecover" class="entrance-form"><label for="recoverPassword">رمز جدید (حداقل ۱۲ نویسه، شامل حرف و عدد)</label><input id="recoverPassword" name="password" type="password" minlength="12" maxlength="72" autocomplete="new-password" required>'+
   '<label for="recoverConfirm">تکرار رمز جدید</label><input id="recoverConfirm" name="confirm" type="password" minlength="12" maxlength="72" autocomplete="new-password" required>'+
   '<button class="entrance-primary" type="submit">ذخیره رمز شخصی</button></form>';
 }else if(view==="recoveryHelp"){
  inner='<h2>بازیابی دسترسی به حساب</h2><p class="entrance-hint">اگر مرورگر تأییدشده قبلی هنوز در دسترس است، در آن مرورگر از بخش «ورود در دستگاه‌های دیگر» رمز شخصی بسازید. در صورت فراموشی رمز یا دسترسی‌نداشتن به مرورگر قبلی، برای دریافت لینک یک‌بارمصرف با مدرس تماس بگیرید.</p>'+
   '<button type="button" class="entrance-secondary" data-entrance="returning">بازگشت به ورود با رمز</button>';
 }else if(view==="returning"){
  inner='<h2>ورود دانشجوی تأییدشده</h2><p class="entrance-hint">پس از تأیید اولیه، می‌توانید بدون درخواست مجدد مدرس از دستگاه دیگری وارد شوید.</p>'+
   '<form id="entranceReturning" class="entrance-form"><label for="returningNumber">شماره دانشجویی</label><input id="returningNumber" name="student_number" dir="ltr" inputmode="numeric" pattern="[0-9۰-۹]{6,16}" minlength="6" maxlength="16" autocomplete="username" required value="'+enc(prefilledStudentNumber)+'" placeholder="شماره دانشجویی">'+
   '<label for="returningPassword">رمز شخصی</label><input id="returningPassword" name="password" type="password" minlength="12" maxlength="128" autocomplete="current-password" required placeholder="رمزی که قبلاً برای خودتان تعیین کردید">'+
   '<button class="entrance-primary" type="submit">ورود به کلاس بدون تأیید مجدد</button></form>'+
   '<button type="button" class="entrance-secondary" data-entrance="returnBack">بازگشت به ورود اولیه</button>'+
   '<button type="button" class="entrance-secondary" data-entrance="recoveryHelp">فراموشی رمز یا دسترسی‌نداشتن به دستگاه قبلی</button>';
 }else if(selected==="student"){
  inner='<h2>ورود دانشجو</h2><form id="entranceStudent" class="entrance-form"><label for="studentNumber">کد دانشجویی</label><input id="studentNumber" name="student_number" dir="ltr" inputmode="numeric" pattern="[0-9۰-۹]{6,16}" minlength="6" maxlength="16" required autocomplete="off" placeholder="کد دانشجویی"><label for="studentName">نام و نام خانوادگی</label><input id="studentName" name="name" maxlength="90" autocomplete="name" required placeholder="نام و نام خانوادگی"><button class="entrance-primary" type="submit">درخواست عضویت جدید</button></form><button type="button" class="entrance-secondary" data-entrance="returning">قبلاً تأیید شده‌ام؛ ورود در دستگاه دیگر</button><p class="entrance-hint">تأیید مدرس فقط یک بار، هنگام عضویت اولیه لازم است؛ ثبت حضور در جلسه مستقل از ورود به اپ است.</p>';
 }else if(selected==="guest"){
  inner='<h2>ورود مهمان</h2><p class="entrance-hint">نام و نام خانوادگی خود را وارد کنید. پس از تأیید مدرس می‌توانید از امکانات آموزشی بازدید کنید.</p><form id="entranceGuest" class="entrance-form"><label for="guestFirst">نام</label><input id="guestFirst" name="first_name" minlength="2" maxlength="45" autocomplete="given-name" required placeholder="نام"><label for="guestLast">نام خانوادگی</label><input id="guestLast" name="last_name" minlength="2" maxlength="45" autocomplete="family-name" required placeholder="نام خانوادگی"><button class="entrance-primary" type="submit">ارسال درخواست</button></form><p class="entrance-hint">بازدید مهمان به نمرات، حضور رسمی یا اطلاعات خصوصی دانشجویان دسترسی نمی‌دهد.</p>';
 }else if(trusted){
  inner='<h2>ورود مدرس</h2><form id="entranceTeacher" class="entrance-form"><label for="teacherNational">کد ملی مدرس</label><input id="teacherNational" name="national_id" dir="ltr" inputmode="numeric" pattern="[0-9۰-۹]{10}" maxlength="10" autocomplete="off" required placeholder="کد ملی ۱۰ رقمی"><button class="entrance-primary" type="submit">ورود به کلاس</button></form><button class="entrance-secondary" data-entrance="newDevice" type="button">ورود با دستگاه دیگر</button>';
 }else{
  inner='<h2>فعال‌سازی دستگاه مدرس</h2><form id="entranceTeacherSetup" class="entrance-form"><label for="teacherNational">کد ملی مدرس</label><input id="teacherNational" name="national_id" dir="ltr" inputmode="numeric" pattern="[0-9۰-۹]{10}" maxlength="10" required autocomplete="off"><label for="teacherPass">رمز مدیریت فعلی (فقط بار اول روی این دستگاه)</label><input id="teacherPass" name="password" type="password" minlength="16" maxlength="100" autocomplete="current-password" required><button class="entrance-primary" type="submit">تأیید دستگاه و ورود</button></form><p class="entrance-hint">پس از فعال‌سازی، روی همین دستگاه تنها کد ملی را وارد می‌کنید.</p>';
 }
 gate.innerHTML='<div class="entrance-shell ob-entrance-shell">'
 +'<aside class="ob-entrance-intro" aria-label="معرفی دوره"><div class="ob-entrance-school"><span class="ob-brand-marks"><img class="ob-atu-mark" src="./assets/brand/atu-university-seal.svg" width="44" height="44" alt="نشان دانشگاه علامه طباطبایی" lang="fa"><img class="ob-app-mark" src="./assets/brand/hb-ob-mark.svg" width="44" height="44" alt="نشان مستقل اپ رفتار سازمانی" lang="fa"></span><div><strong>دانشگاه علامه طباطبایی</strong><small>دوره MBA</small></div></div>'
 +'<div class="ob-entrance-editorial"><h1>مدیریت رفتار سازمانی</h1><p>مسیر یادگیری تعاملی برای شناخت رفتار فرد، گروه و سازمان؛ از مفاهیم پایه تا تحلیل موقعیت‌های مدیریتی.</p></div>'
 +'<div class="ob-entrance-course-route" role="group" aria-label="مشخصات دوره"><div><strong>۱۶</strong><span>جلسه آموزشی</span></div><div><strong>۴۸</strong><span>ساعت یادگیری</span></div><div><strong>۳</strong><span>سطح تحلیل</span></div></div>'
 +'<p class="ob-entrance-intro-note">دسترسی به محتوای کلاس برای دانشجویان با تأیید اولیه مدرس فعال می‌شود.</p></aside>'
 +'<div class="ob-entrance-form-side"><div class="entrance-brand"><span class="entrance-logo" aria-hidden="true">OB</span><div><small>فضای آموزشی دانشگاه</small><strong>ورود به کلاس</strong></div></div>'
 +'<div class="entrance-card">'+(view==="login"?tabs:"")+inner+flash+'</div>'
 +'<p class="entrance-foot">مدیریت رفتار سازمانی · MBA</p><a class="entrance-install-link" href="./install.html" aria-label="نصب اپ مدیریت رفتار سازمانی روی گوشی"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 17v3h16v-3"/></svg>نصب اپ روی گوشی</a></div></div>';
 gate.hidden=false;
}
function addTeacherRecovery(){
 const actions=document.querySelector(".header-actions");
 if(!actions||document.getElementById("obTeacherRecovery"))return;
 const button=document.createElement("button");
 button.id="obTeacherRecovery";button.type="button";button.className="btn secondary";
 button.textContent="بازیابی حساب دانشجو";button.hidden=true;actions.append(button);
 const dialog=document.createElement("dialog");
 dialog.className="ob-device-dialog";dialog.setAttribute("aria-labelledby","obRecoveryTitle");
 dialog.innerHTML='<div class="ob-device-inner"><h2 id="obRecoveryTitle">لینک بازیابی دانشجو</h2><p>هویت دانشجو و شماره‌اش را با فهرست کلاس تطبیق دهید. لینک را فقط خصوصی برای همان دانشجو بفرستید.</p>'+
  '<form class="ob-device-form"><label for="obRecoverNumber">شماره دانشجویی</label><input id="obRecoverNumber" name="student_number" dir="ltr" inputmode="numeric" minlength="6" maxlength="16" required>'+
  '<button type="submit" class="ob-device-submit">ساخت لینک یک‌بارمصرف</button></form>'+
  '<p role="status"></p><input aria-label="لینک بازیابی" dir="ltr" type="url" readonly hidden><button type="button" data-recovery-close>بستن</button></div>';
 document.body.append(dialog);
 const form=dialog.querySelector("form"), field=dialog.querySelector('input[type="url"]'), status=dialog.querySelector('[role="status"]');
 const openRecovery=()=>{form.reset();field.value="";field.hidden=true;status.textContent="";dialog.showModal()};button.addEventListener("click",openRecovery);document.addEventListener("click",event=>{if(window.OB_ACCESS?.role==="teacher"&&event.target.closest("[data-open-recovery]"))openRecovery()});
 dialog.querySelector("[data-recovery-close]").addEventListener("click",()=>dialog.close());
 form.addEventListener("submit",async event=>{
  event.preventDefault();
  const submit=form.querySelector('[type="submit"]');
  const student_number=digit(new FormData(form).get("student_number"));
  field.value="";field.hidden=true;submit.disabled=true;
  status.textContent="در حال ساخت لینک…";
  try{
   const {recovery}=await requestDevice("issueRecovery",{token:credential?.token,student_number});
   if(!/^[a-f0-9]{64}$/.test(recovery))throw Error("server_error");
   const url=new URL("./index.html",location.href);
   url.hash="recovery="+recovery;
   field.value=url.href;field.hidden=false;field.focus();field.select();
   status.textContent="لینک تا یک ساعت اعتبار دارد. آن را کپی کنید و خصوصی بفرستید.";
  }catch(error){
   status.textContent=error.message==="student_not_found"?"دانشجوی تأییدشده‌ای با این شماره پیدا نشد.":"ساخت لینک انجام نشد. شماره و دسترسی مدرس را بررسی کنید.";
  }finally{submit.disabled=false}
 });
}
function unlock(role,verifiedStudentId=null){
 if(loaded||revokedInTab)return;
 // The direct community link can send an approved member through the normal login.
 // Only a fixed, validated in-app destination is allowed, never an arbitrary URL.
 const next=new URLSearchParams(location.search);
 if(next.get("next")==="participation"&&role!=="guest"){
  location.replace("./participation.html?v=4");
  return;
 }
 if(next.get("next")==="community"||next.get("next")==="club"){
  const topic=next.get("topic");
  const fragment=topic&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(topic)?"#topic/"+topic:"";
  location.replace((next.get("next")==="club"?"../ob-mba-club/index.html":"./community.html")+fragment);
  return;
 }
 view="ready";loaded=true;
 window.OB_ACCESS={role,student:role==="student"?(credential?.name||""):"",student_number:role==="student"?(credential?.student_number||""):"",guest:role==="guest"?(credential?.name||""):"",approved:true};
 document.documentElement.dataset.access=role;
 showLoading(true);
 const deferredStyles=Promise.all(Array.from(document.querySelectorAll("link[data-ob-deferred-href]")).map(link=>new Promise((resolve,reject)=>{
  if(link.dataset.obLoaded==="true"){resolve();return}
  const timer=setTimeout(()=>{link.onload=link.onerror=null;link.removeAttribute("href");reject(Error("stylesheet_timeout"))},15000);
  link.onload=()=>{clearTimeout(timer);link.dataset.obLoaded="true";link.onload=link.onerror=null;resolve()};
  link.onerror=()=>{clearTimeout(timer);link.onload=link.onerror=null;link.removeAttribute("href");reject(Error("stylesheet_failed"))};
  link.href=link.dataset.obDeferredHref;
 })));
 const roleMenu=document.querySelector(".demo-role-menu");
 if(role!=="teacher"&&roleMenu)roleMenu.hidden=true;
 if(role==="teacher")addTeacherRecovery();
 // Education scripts load only after the server authorizes this device.
 const scripts=["./learning-analytics.js?v=3","./learning-journey.js?v=2","./student-devices.js?v=1","./course-content.js?v=10","./syllabus.js?v=1","./lesson-enrichment.js?v=4","./session-03-content.js?v=12","./case-portal.js?v=23","./assignment-portal.js?v=8","./guided-learning.js?v=25","./presenter-player.js?v=4"];
 const optionalScripts=["./session-case-choices.js?v=10","./case-export.js?v=9","./quiz-portal.js?v=17"];
 const loadScript=src=>new Promise((resolve,reject)=>{
  if(revokedInTab){reject(Error("role_changed"));return}
  const tag=document.createElement("script"),item={tag,reject};pendingScripts.add(item);tag.src=src;tag.onload=()=>{pendingScripts.delete(item);if(revokedInTab)reject(Error("role_changed"));else resolve()};tag.onerror=e=>{pendingScripts.delete(item);reject(e)};
  document.body.appendChild(tag);
 });
 (async()=>{
  await deferredStyles;
  const optionalReady=Promise.allSettled(optionalScripts.map(loadScript));
  for(const src of scripts)await loadScript(src);
  await optionalReady;
  await loadScript("./motivation-content.js?v=8");
  await loadScript("./session-terminology.js?v=2");
  await Promise.allSettled([loadScript("./lab-bank.js?v=1"),loadScript("./ob-lab.js?v=9")]);
  await Promise.allSettled([loadScript("./academic-dashboard.js?v=9"),loadScript("./academic-learning-addon.js?v=1"),loadScript("./academic-science-approved.js?v=1")]);
  if(role==="student"&&verifiedStudentId){
   try{await Promise.race([loadScript("./academic-bookmark.js?v=1"),new Promise((_,reject)=>setTimeout(()=>reject(Error("optional_bookmark_timeout")),2000))]);window.HB_ACADEMIC_BOOKMARK=await window.HB_CREATE_NAV_MARKER?.(verifiedStudentId,credential?.token)||null}catch{window.HB_ACADEMIC_BOOKMARK=null}
   finally{delete window.HB_CREATE_NAV_MARKER}
  }
  if(role==="student"){
   try{await Promise.race([loadScript("./academic-personal-notes.js?v=1"),new Promise((_,reject)=>setTimeout(()=>reject(Error("optional_notes_timeout")),2000))]);window.HB_PERSONAL_NOTES=await window.HB_CREATE_PERSONAL_NOTES?.(verifiedStudentId,credential?.token)||null}catch{window.HB_PERSONAL_NOTES=null}
   finally{delete window.HB_CREATE_PERSONAL_NOTES}
  }
  await loadScript("./app.js?v=102");
  if(!document.querySelector("#app .page"))throw Error("classroom_not_ready");
  if(revokedInTab)return;gate.hidden=true;site.hidden=false;
 })().catch(()=>{if(revokedInTab)return;loaded=false;window.OB_ACCESS=null;view="login";error="server_error";present()});
}
function showLoading(approved){
 gate.hidden=false;site.hidden=true;
 const english=document.documentElement.dataset.obDisplayLocale==='en';gate.lang=english?'en':'fa';gate.dir=english?'ltr':'rtl';
 const title=approved?(english?'Preparing your classroom…':'در حال آماده‌سازی کلاس…'):(english?'Checking your access…':'در حال بررسی دسترسی…');
 const detail=approved?(english?'Your access was approved. Classroom tools are loading.':'دسترسی شما تأیید شد. ابزارهای کلاس در حال بارگیری هستند.'):(english?'Please wait while we check the classroom service.':'لطفاً تا بررسی دسترسی از سامانه رسمی کلاس صبر کنید.');
 gate.innerHTML='<section class="entrance-card hb-entry-loading"><div class="hb-entry-loading-brand"><span class="ob-brand-marks"><img class="ob-atu-mark" src="./assets/brand/atu-university-seal.svg" width="44" height="44" alt="'+(english?'Allameh Tabataba’i University seal':'نشان دانشگاه علامه طباطبایی')+'"><img class="ob-app-mark" src="./assets/brand/hb-ob-mark.svg" width="44" height="44" alt="'+(english?'Independent classroom mark':'نشان مستقل اپ کلاس')+'"></span><span>'+(english?'Organizational Behavior · MBA':'مدیریت رفتار سازمانی · MBA')+'</span></div><div role="status" aria-live="polite"><h2>'+title+'</h2><p>'+detail+'</p></div><div class="hb-entry-loading-track" aria-hidden="true"><i></i></div></section>';
}
async function check(){
 if(revokedInTab)return;
 if(!credential?.token){view="login";present();return}
 try{
  loading=true;showLoading(false);
  const data=await request("accessState");
  if(revokedInTab)return;
  if(data.role==="teacher"){unlock("teacher");return}
  if(data.role==="guest"){
   credential.role="guest";credential.name=data.guest?.name||credential.name;
   localStorage.setItem(STORE,JSON.stringify(credential));
   status=data.approval_status;
   if(status==="approved"){unlock("guest");return}
   view=status==="rejected"?"rejected":"pending";error="";present();return;
  }
  credential.name=data.student?.name||credential.name;
  credential.student_number=data.student?.student_number||credential.student_number;
  localStorage.setItem(STORE,JSON.stringify(credential));
  status=data.approval_status;
  if(status==="approved"){unlock("student",data.role==="student"?data.student?.id:null);return}
  view=status==="rejected"?"rejected":"pending";error="";present();
 }catch(e){
  if(revokedInTab)return;
  if(e.message==="session_expired"||e.message==="student_disabled"||e.message==="teacher_auth_required"){
    forgetCred();view="login";
  }
  error=e.message;present();
 }finally{loading=false}
}
gate.addEventListener("click",e=>{
 const b=e.target.closest("[data-entrance]");if(!b||loading||revokedInTab)return;
 const act=b.dataset.entrance;
 if(act==="student"||act==="teacher"||act==="guest"){selected=act;view="login";error="";present()}
 else if(act==="returning"){selected="student";view="returning";error="";present()}
 else if(act==="recoveryHelp"){view="recoveryHelp";error="";present()}
 else if(act==="returnBack"){selected="student";view="login";error="";present()}
 else if(act==="refresh"){check()}
 else if(act==="newDevice"){trusted=null;localStorage.removeItem(TRUST);present()}
 else if(act==="reset"){
  if(!confirm("دسترسی این دستگاه پاک می‌شود. برای ورود دوباره ممکن است به کمک مدرس نیاز داشته باشید. ادامه می‌دهید؟"))return;
  forgetCred();view="login";error="";present();
 }
});
gate.addEventListener("submit",e=>{
 const form=e.target.closest("form");if(!form||loading||revokedInTab)return;
 e.preventDefault();loading=true;error="";const btn=form.querySelector('[type="submit"]');if(btn)btn.disabled=true;
 const d=new FormData(form);
 (async()=>{
  if(form.id==="entranceRecover"){
   const password=String(d.get("password")||"");
   if(password!==d.get("confirm"))throw Error("password_mismatch");
   await requestDevice("redeemRecovery",{recovery,password});
   recovery="";history.replaceState(history.state,"",location.pathname+location.search);
   forgetCred();selected="student";view="returning";
  }else if(form.id==="entranceReturning"){
   const studentNumber=digit(d.get("student_number"));
   const data=await requestDevice("studentDeviceLogin",{student_number:studentNumber,password:String(d.get("password")||"")});
   saveCred({role:"student",token:data.token,name:data.name,student_number:data.student_number});
   showLoading(false);const proof=await request("accessState",{},data.token,3000).catch(()=>null);
   unlock("student",proof?.role==="student"&&proof?.approval_status==="approved"?proof.student?.id:null);
  }else if(form.id==="entranceStudent"){
   const studentNumber=digit(d.get("student_number"));
   if(!/^\d{6,16}$/.test(studentNumber))throw Error("invalid_registration");
   const data=await request("registerStudent",{student_number:studentNumber,name:String(d.get("name")||"").trim()},null);
   saveCred({role:"student",token:data.token,name:data.name,student_number:studentNumber});
   view="pending";status="pending";
  }else if(form.id==="entranceGuest"){
   const first=String(d.get("first_name")||"").replace(/\s+/g," ").trim();
   const last=String(d.get("last_name")||"").replace(/\s+/g," ").trim();
   if(first.length<2||last.length<2||first.length+last.length+1>90)throw Error("invalid_guest_registration");
   const data=await request("registerGuest",{first_name:first,last_name:last},null);
   saveCred({role:"guest",token:data.token,name:data.name});selected="guest";view="pending";status="pending";
  }else if(form.id==="entranceTeacher"){
   const data=await request("teacherNationalLogin",{national_id:digit(d.get("national_id")),device_token:trusted},null);
   saveCred({role:"teacher",token:data.token});unlock("teacher");
  }else if(form.id==="entranceTeacherSetup"){
   const nationalId=digit(d.get("national_id"));
   const pwd=String(d.get("password")||"");
   const data=await request("teacherLogin",{password:pwd,national_id:nationalId},null);
   const bound=await request("teacherBindNational",{national_id:nationalId},data.token);
   trusted=bound.device_token;localStorage.setItem(TRUST,trusted);
   saveCred({role:"teacher",token:data.token});unlock("teacher");
  }
 })().catch(e=>{error=e.message;if(form.id==="entranceStudent"&&error==="already_registered"){prefilledStudentNumber=digit(d.get("student_number"));view="returning"}}).finally(()=>{loading=false;if(!loaded)present()});
});
present();if(!recovery)check();
})();
