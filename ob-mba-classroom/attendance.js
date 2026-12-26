/* MBA OB attendance: all student activity drafts stay in the existing on-device learning store.
   Only roster, session windows, and attendance state reach the isolated attendance API. */
(()=>{
"use strict";
const API="https://hxcjkewlaniahvuqwwbb.supabase.co/functions/v1/mba-ob-attendance";
const STORAGE="mba-ob-classroom-attendance-identity-v1";
const root=document.getElementById("attendanceRoot");
const named={
 session_expired:"دسترسی این دستگاه منقضی شده است.",invalid_credentials:"رمز مدرس صحیح نیست.",
 invalid_invitation:"کد دعوت یا نام معتبر نیست.",invite_unavailable:"این کد دعوت قبلاً مصرف شده یا معتبر نیست.",
 invalid_name:"نام دانشجو معتبر نیست.",window_closed:"مهلت حضور این جلسه پایان یافته است.",
 wrong_code:"کد حضور صحیح نیست.",too_many_attempts:"تعداد تلاش‌های ناموفق بیش از حد مجاز است.",
 invalid_code:"کد شش‌رقمی حضور را وارد کنید.",student_disabled:"دسترسی این دانشجو غیرفعال است.",approval_required:"ابتدا عضویت شما باید توسط مدرس تأیید شود.",
 teacher_auth_required:"ورود مدرس لازم است.",password_too_short:"رمز جدید حداقل ۱۶ نویسه باشد.",server_error:"ارتباط با سامانه برقرار نشد.",
 attendance_submit_failed:"ثبت حضور انجام نشد؛ دوباره بررسی کنید.",
 attendance_already_exists:"برای این جلسه قبلاً وضعیت حضور ثبت شده است.",attendance_manual_failed:"ثبت دستی حضور موفق نبود؛ دوباره بررسی کنید.",manual_attendance_confirmation_required:"برای ثبت دستی، تأیید حضور واقعی دانشجو لازم است."
};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const persian=n=>Number(n).toLocaleString("fa-IR");
const dateText=v=>!v?"—":new Intl.DateTimeFormat("fa-IR",{timeZone:"Asia/Tehran",hour:"2-digit",minute:"2-digit",year:"numeric",month:"short",day:"numeric"}).format(new Date(v));
const t=()=>new Date().toISOString();
let credential=null;try{credential=JSON.parse(localStorage.getItem(STORAGE)||"null")}catch{}
let activeTab="student",selectedLesson=2,busy=false,error="",notice="",remote=null,issued=[],accessEpoch=0;
function storeIdentity(id){credential=id;localStorage.setItem(STORAGE,JSON.stringify(id))}
function storedIdentity(){try{return JSON.parse(localStorage.getItem(STORAGE)||"null")}catch{return null}}
function sameIdentity(){const current=storedIdentity();return Boolean(credential?.token&&current?.token===credential.token&&current?.role===credential.role)}
function clearLocalSession(){accessEpoch++;window.HB_ACADEMIC_COPY?.clear();credential=null;remote=null;issued=[];currentCode=null;error="";notice=""}
function clearIdentity(){const same=sameIdentity();clearLocalSession();if(same)localStorage.removeItem(STORAGE)}
function checkRoleExit(force=false){if(credential?.token&&!sameIdentity()||force&&!credential&&busy){clearLocalSession();render()}}
window.addEventListener("storage",e=>{if(e.key===STORAGE||e.key===null)checkRoleExit(true)});
window.addEventListener("pageshow",()=>checkRoleExit());
document.addEventListener("visibilitychange",()=>{if(!document.hidden)checkRoleExit()});
async function api(action,extra={},token=credential?.token){
 const epoch=accessEpoch;
 if(token&&!sameIdentity())throw Error("role_changed");
 const controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),15000);
 try{
  const r=await fetch(API,{method:"POST",mode:"cors",cache:"no-store",
   headers:{"Content-Type":"application/json"},body:JSON.stringify({action,...extra,token}),signal:controller.signal});
  let data;try{data=await r.json()}catch{throw Error("server_error")}
  if(epoch!==accessEpoch||token&&!sameIdentity())throw Error("role_changed");
  if(!r.ok||data.ok===false)throw Error(String(data.error||"server_error"));
  return data;
 }catch(e){
  if(e.name==="AbortError"||e instanceof TypeError)throw Error("network_error");
  throw e;
 }finally{clearTimeout(timeout)}
}
function explain(e){const msg=String(e?.message||e);return msg==="network_error"?"برای ثبت حضور اتصال اینترنت لازم است.":(named[msg]||"خطا در ارتباط با سامانه کلاس.")}
const errorHtml=()=>error?'<div class="alert error" role="alert">'+esc(error)+'</div>':"";
const noticeHtml=()=>notice?'<div class="alert success" role="status">'+esc(notice)+'</div>':"";
const btn=(text,act,cls="minor-btn",extra="")=>'<button type="button" class="'+cls+'" data-action="'+act+'" '+extra+'>'+text+'</button>';
const links=()=>'<a class="link-btn" href="./">مشاهده جلسات و درسنامه‌ها ←</a>';
const indicator=(v,source)=>v==="approved"?(source==="teacher_manual"?'<span class="pill ok">حاضر · تأیید دستی مدرس</span>':'<span class="pill ok">حاضر</span>'):v==="pending"?'<span class="pill warn">در انتظار تأیید مدرس</span>':v==="absent"?'<span class="pill bad">غایب</span>':v==="rejected"?'<span class="pill bad">ردشده</span>':'<span class="pill">حضور ثبت نشده</span>';
async function refresh(){
 if(!credential?.token||credential.role==="guest"){remote=null;return}
 remote=await api(credential.role==="teacher"?"teacherState":"studentState");
 if(credential.role==="student"&&remote.student?.name)credential.name=remote.student.name;
}
async function run(fn){
 if(busy)return;const epoch=accessEpoch;busy=true;error="";notice="";root.classList.add("loading");
 try{await fn()}catch(e){if(epoch===accessEpoch){if(["session_expired","teacher_auth_required","student_disabled","role_changed"].includes(String(e?.message))){clearLocalSession();error=explain(e)}else error=explain(e)}}finally{busy=false;root.classList.remove("loading");render()}
}
function loginPage(){
 if(credential?.role==="guest")return '<section class="card"><h2>حضور رسمی دانشجویان</h2><p>مجوز بازدید مهمان برای مشاهده محتوای منتشرشده معتبر است؛ ثبت حضور و پرونده رسمی مخصوص دانشجویان تأییدشده و مدرس است.</p><a class="main-btn" href="./">بازگشت به فضای بازدید</a></section>';
 if(credential?.token&&error)return '<section class="card"><h2>ارتباط با سامانه حضور</h2>'+errorHtml()+btn("تلاش مجدد","refresh","main-btn")+links()+'</section>';
 return '<section class="card"><h2>ورود به کلاس</h2><p>دانشجو با کد دانشجویی درخواست عضویت می‌دهد. پس از تأیید مدرس، محیط کلاس باز می‌شود.</p><a class="main-btn" href="./">ورود با کد دانشجویی یا کد ملی مدرس</a>'+errorHtml()+'</section>';
}
function studentPage(){
 if(remote?.approval_status!=="approved")return '<section class="card"><h2>'+ (remote?.approval_status==="rejected"?"درخواست رد شد":"در انتظار تأیید مدرس")+'</h2><p>پس از تأیید عضویت، دسترسی به حضور و مطالب کلاس فعال می‌شود.</p>'+btn("بررسی مجدد","refresh","minor-btn")+'</section>';
 const active=remote?.active,allowed=Boolean(active&&Date.parse(active.closes_at)>Date.now());
 const attended=remote?.attendance||[];
 const registered=attended.find(x=>x.session_no===active?.session_no);
 return '<section class="card status-card"><div class="row"><h2>'+esc(credential?.name||remote?.student?.name||"دانشجو")+'</h2>'+btn("تازه‌سازی","refresh","minor-btn")+'</div>'+
 (allowed?'<span class="pill ok">حضور جلسه '+persian(active.session_no)+' باز است</span><span class="small">پایان: '+dateText(active.closes_at)+'</span>':'<span class="pill">بازه ثبت حضور بسته است</span>')+
 (allowed&&!registered?'<form id="checkIn" class="stack"><div class="field"><label for="attendanceCode">کد شش‌رقمی کلاس</label><input id="attendanceCode" class="code-input" name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="one-time-code" placeholder="••••••" required></div><button class="main-btn gold-btn" type="submit">ثبت حضور</button></form>':registered?indicator(registered.status,registered.source):"")+
 errorHtml()+noticeHtml()+'</section>'+
 '<section class="card"><h3>سوابق حضور من</h3><div class="list">'+(attended.length?attended.map(x=>'<div class="list-entry"><div><strong>جلسه '+persian(x.session_no)+'</strong><small>'+dateText(x.checked_at)+'</small></div>'+indicator(x.status,x.source)+'</div>').join(""):'<p class="empty">هنوز حضوری ثبت نشده است.</p>')+'</div></section>'+
 links()+'<details class="expand"><summary>تنظیمات دستگاه</summary><div class="inner"><p class="small">پاسخ تمرین‌ها روی همین دستگاه می‌ماند. خروج از حساب، دسترسی این دستگاه به سوابق حضور را قطع می‌کند.</p>'+btn("خروج از این دستگاه","signout","minor-btn danger-btn")+'</div></details>';
}
function teacherPage(){
 const students=remote?.students||[],attendance=remote?.attendance||[],invites=remote?.invites||[];
 const requested=students.filter(x=>x.approval_status==="pending"&&!x.disabled_at);
 const guests=remote?.guests||[];
 const guestPending=guests.filter(x=>x.approval_status==="pending"&&!x.revoked_at);
 const guestApproved=guests.filter(x=>x.approval_status==="approved"&&!x.revoked_at);
 const clock=Date.parse(remote?.server_time)||Date.now(),guestValid=guestApproved.filter(x=>Date.parse(x.expires_at)>clock);
 const guestRequests=guestPending.length?guestPending.map(x=>'<div class="list-entry"><div><strong>'+esc(x.full_name)+'</strong><small>درخواست بازدید · '+dateText(x.requested_at)+'</small></div><div class="roster-actions">'+btn("تأیید","reviewGuest","minor-btn",'data-guest="'+esc(x.id)+'" data-status="approved"')+btn("رد","reviewGuest","minor-btn danger-btn",'data-guest="'+esc(x.id)+'" data-status="rejected"')+'</div></div>').join(""):'<p class="empty">درخواست مهمان جدیدی وجود ندارد.</p>';
 const guestSection='<section class="card"><div class="row"><h2>درخواست‌های ورود مهمان</h2><span class="pill warn">'+persian(guestPending.length)+' در انتظار</span></div><p class="small">هر مهمان تنها نام و نام خانوادگی خود را ثبت می‌کند. پس از تأیید شما، امکان بازدید از محیط آموزشی برای او فعال می‌شود. مهمان در فهرست حضور رسمی یا نمرات دانشجویان قرار نمی‌گیرد.</p><div class="list">'+guestRequests+'</div><div class="row"><h3>مجوزهای مهمان</h3><span class="pill ok">'+persian(guestValid.length)+' معتبر</span></div><div class="list">'+(guestApproved.length?guestApproved.map(x=>'<div class="list-entry"><div><strong>'+esc(x.full_name)+'</strong><small>'+(Date.parse(x.expires_at)>clock?"مجوز معتبر تا ":"منقضی‌شده در ")+dateText(x.expires_at)+'</small></div>'+btn("لغو دسترسی","revokeGuest","minor-btn danger-btn",'data-guest="'+esc(x.id)+'"')+'</div>').join(""):'<p class="empty">مهمان تأییدشده‌ای وجود ندارد.</p>')+'</div></section>';
 const approvedMembers=students.filter(x=>x.approval_status==="approved"&&!x.disabled_at).length;
 const requestCards=requested.length?requested.map(x=>'<div class="list-entry"><div><strong>'+esc(x.full_name)+'</strong><small>کد دانشجویی: '+esc(x.student_number||"—")+'</small></div><div class="roster-actions">'+btn("تأیید","reviewStudent","minor-btn",'data-student="'+esc(x.id)+'" data-status="approved"')+btn("رد","reviewStudent","minor-btn danger-btn",'data-student="'+esc(x.id)+'" data-status="rejected"')+'</div></div>').join(""):'<p class="empty">درخواست جدیدی وجود ندارد.</p>';

 const windows=remote?.windows||[],win=windows.find(x=>x.session_no===selectedLesson);
 const open=Boolean(win&&!win.closed_at&&Date.parse(win.closes_at)>Date.now());
 const seen=new Map(attendance.filter(x=>x.session_no===selectedLesson).map(x=>[x.student_id,x]));
 const pending=students.filter(x=>seen.get(x.id)?.status==="pending").length;
 const unrecorded=students.filter(x=>x.approval_status==="approved"&&!x.disabled_at&&!seen.has(x.id)).length;
 const confirmed=students.filter(x=>seen.get(x.id)?.status==="approved").length;
 const enrolled=students.filter(x=>!x.disabled_at&&x.approval_status==="approved");
 const namedPending=invites.filter(x=>!x.redeemed_at&&!x.revoked_at&&x.expected_name).map(x=>x.expected_name);
 const roster=[...enrolled.map(x=>({id:x.id,name:x.full_name,student_number:x.student_number,record:seen.get(x.id)||null})),
  ...namedPending.map(n=>({id:null,name:n,record:null}))].sort((a,b)=>a.name.localeCompare(b.name,"fa"));
 const row=(x,i)=>'<tr><td>'+persian(i+1)+'</td><td><strong>'+esc(x.name)+'</strong>'+(x.student_number?'<small>کد دانشجویی: '+esc(x.student_number)+'</small>':'')+'</td><td>'+indicator(x.record?.status,x.record?.source)+'</td><td>'+(x.record?'<div class="roster-actions">'+(x.record.status!=="approved"?btn("تأیید","review","minor-btn",'data-student="'+esc(x.id)+'" data-status="approved"'):"")+(!["absent","rejected"].includes(x.record.status)?btn("رد","review","minor-btn",'data-student="'+esc(x.id)+'" data-status="rejected"'):"")+'</div>':(x.id?btn("تأیید حضور دستی","markPresent","minor-btn",'data-student="'+esc(x.id)+'" data-name="'+esc(x.name)+'"'):'—'))+'</td></tr>';
 const inviteLines=issued.map(x=>(x.name?x.name+" | ":"")+x.code).join("\n");
 return '<section class="card"><h3>ثبت حضور جلسه</h3><p class="small">تأیید عضویت، حضور در کلاس را ثبت نمی‌کند. دانشجو با کد شش‌رقمی درخواست حضور می‌دهد و سپس شما آن را تأیید می‌کنید.</p><form id="openWindow" class="stack"><div class="grid-two"><div class="field"><label for="sessionPick">جلسه</label><select id="sessionPick" name="session">'+Array.from({length:16},(_,i)=>'<option value="'+(i+1)+'" '+(selectedLesson===i+1?"selected":"")+'>'+persian(i+1)+'</option>').join("")+'</select></div><div class="field"><label for="windowMinutes">مهلت ثبت</label><select id="windowMinutes" name="minutes">'+[5,10,15,20,30].map(n=>'<option value="'+n+'" '+(n===15?"selected":"")+'>'+persian(n)+' دقیقه</option>').join("")+'</select></div></div><button type="submit" class="main-btn gold-btn">'+(open?"تولید کد جدید و شروع مجدد":"شروع ثبت حضور")+'</button></form>'+
 (open?'<div class="alert">مهلت حضور جلسه '+persian(selectedLesson)+' تا '+dateText(win.closes_at)+' باز است.</div>':win?'<span class="pill">مهلت حضور این جلسه بسته است</span>':"")+
 (currentCode&&Number(currentCode.session)===selectedLesson?'<div class="code-box">'+esc(currentCode.code)+'</div><span class="small">کد کلاس را فقط هنگام شروع حضور به دانشجویان اعلام کنید.</span>':"")+
 (open?btn("بستن فوری ثبت حضور","closeWindow","minor-btn danger-btn"):"")+
 errorHtml()+noticeHtml()+'</section>'+
 '<section class="card"><div class="row"><h3>فهرست حضور · جلسه '+persian(selectedLesson)+'</h3><span class="pill ok">'+persian(confirmed)+' حاضر</span></div><p class="small">'+persian(unrecorded)+' دانشجو هنوز سابقه حضور ندارند. «ثبت‌نشده» به معنی «غایب» نیست. تأیید دستی فقط پس از بررسی حضور واقعی در همان جلسه انجام شود.</p><div class="toolbar">'+btn("دانلود CSV","exportCsv","minor-btn")+btn("تأیید درخواست‌های معلق ("+persian(pending)+")","approvePending","minor-btn")+'</div><div class="table-scroll"><table class="roster-table"><thead><tr><th>ردیف</th><th>دانشجو</th><th>وضعیت</th><th>تأیید مدرس</th></tr></thead><tbody>'+ (roster.length?roster.map(row).join(""):'<tr><td colspan="4">هنوز دانشجویی ثبت نشده است.</td></tr>')+'</tbody></table></div></section>'+
 '<details class="expand" '+(requested.length||guestPending.length?'open':'')+'><summary>درخواست‌های عضویت · '+persian(requested.length+guestPending.length)+' در انتظار</summary><div class="inner">'
 +'<section class="card"><div class="row"><h2>عضویت دانشجویان</h2>'+btn("به‌روزرسانی","refresh","minor-btn")+'</div><div class="list">'+requestCards+'</div><span class="small">دانشجویان تأییدشده: '+persian(approvedMembers)+'</span></section>'
 +guestSection+'</div></details>'+
 '<details class="expand"><summary>دعوت دانشجویان</summary><div class="inner"><form id="issueInvites" class="stack"><div class="field"><label for="rosterNames">نام دانشجویان (هر نفر یک خط)</label><textarea id="rosterNames" name="names" placeholder="نام و نام خانوادگی دانشجوی اول&#10;نام و نام خانوادگی دانشجوی دوم"></textarea></div><div class="field"><label for="inviteCount">یا تعداد کدهای بدون نام</label><input id="inviteCount" name="count" type="number" value="10" min="1" max="50"></div><button type="submit" class="main-btn">ساخت کدهای دعوت</button></form>'+
 (issued.length?'<div class="code-output" id="inviteOutput">'+esc(inviteLines)+'</div>'+btn("کپی کدها","copyInvites","minor-btn")+'<p id="inviteCopyStatus" role="status" class="small"></p>':'')+
 '<p class="small">هر کد دعوت فقط یک‌بار قابل استفاده است. کدها را جداگانه برای دانشجویان بفرستید.</p></div></details>'+
 '<details class="expand"><summary>تنظیمات</summary><div class="inner"><form id="changePass" class="stack"><div class="field"><label for="passwordNew">تغییر رمز مدرس</label><input id="passwordNew" type="password" name="password" autocomplete="new-password" minlength="16" maxlength="100" required></div><button type="submit" class="minor-btn">ثبت رمز جدید</button></form>'+btn("خروج از حساب مدرس","signout","minor-btn danger-btn")+'</div></details>';
}
let currentCode=null;
function render(){root.innerHTML=credential?.role==="teacher"&&remote?teacherPage():credential?.role==="student"&&remote?studentPage():loginPage()}
async function start(){
 if(!credential||credential.role==="guest"){render();return}
 const epoch=accessEpoch;try{await refresh()}catch(e){if(epoch!==accessEpoch)return;error=explain(e);if(String(e?.message).includes("expired")){clearIdentity();error="برای ورود دوباره، از مدرس کد دعوت جدید بگیرید."}}
 render();
}
async function work(action,extras={}){
 const d=await api(action,extras);
 await refresh();
 return d;
}
document.addEventListener("submit",e=>{
 if(!root.contains(e.target))return;
 const form=e.target;e.preventDefault();const data=new FormData(form);
 if(form.id==="studentEnroll"){run(async()=>{
  const result=await api("redeem",{name:String(data.get("name")||""),invite:String(data.get("invite")||"").trim()});
  storeIdentity({role:"student",token:result.token,name:result.name});await refresh();notice="ورود انجام شد.";
 })}else if(form.id==="teacherLogin"){run(async()=>{
  const result=await api("teacherLogin",{password:String(data.get("password")||"")});
  storeIdentity({role:"teacher",token:result.token});activeTab="teacher";await refresh();
 })}else if(form.id==="checkIn"){run(async()=>{
  const win=remote?.active;if(!win)throw Error("window_closed");
  const result=await work("checkIn",{session:Number(win.session_no),code:String(data.get("code")||"").trim()});
  notice=result.already?"حضور قبلاً ثبت شده است.":"درخواست حضور ثبت شد؛ در انتظار تأیید مدرس.";
 })}else if(form.id==="openWindow"){run(async()=>{
  const session=Number(data.get("session")),minutes=Number(data.get("minutes"));
  selectedLesson=session;
  const result=await work("openWindow",{session,minutes});
  currentCode={session,code:result.code};notice="کد جلسه فعال شد.";
 })}else if(form.id==="changePass"){run(async()=>{
  await api("changeTeacherPassword",{password:String(data.get("password")||"")});
  clearIdentity();activeTab="teacher";notice="رمز جدید ثبت شد. دوباره وارد شوید.";
 })}else if(form.id==="issueInvites"){run(async()=>{
  const names=String(data.get("names")||"").split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  const result=await work("issueInvites",names.length?{names}:{count:Number(data.get("count"))});
  issued=result.codes||[];
  notice=persian(issued.length)+" کد دعوت ساخته شد.";
 })}}
);
document.addEventListener("change",e=>{
 if(!root.contains(e.target))return;
 if(e.target.id==="sessionPick"){selectedLesson=Number(e.target.value);currentCode=null;render()}
});
function csvValue(v){let str=String(v??"");if(/^[=+\-@\t\r]/.test(str))str="'"+str;return '"'+str.replace(/"/g,'""')+'"'}
function exportCsv(){
 const att=remote?.attendance||[],students=remote?.students||[],invites=remote?.invites||[];
 const rows=[["جلسه","نام","وضعیت","زمان ثبت","روش ثبت","زمان تأیید"]];
 students.filter(s=>!s.disabled_at).forEach(s=>{
  const a=att.find(x=>x.student_id===s.id&&x.session_no===selectedLesson);
  rows.push([selectedLesson,s.full_name,a?.status||"unverified",a?.checked_at||"",a?.source||"",a?.reviewed_at||""]);
 });
 invites.filter(x=>!x.redeemed_at&&!x.revoked_at&&x.expected_name).forEach(x=>
  rows.push([selectedLesson,x.expected_name,"not_registered","","",""]));
 const csv="\ufeff"+rows.map(x=>x.map(csvValue).join(",")).join("\r\n");
 const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
 const a=document.createElement("a");a.href=url;a.download="MBA-OB-Attendance-Session-"+selectedLesson+".csv";a.click();
 setTimeout(()=>URL.revokeObjectURL(url),3000);
}
document.addEventListener("click",e=>{
 const b=e.target.closest("[data-action]");if(!b||!root.contains(b))return;
 const action=b.dataset.action;
 if(action==="tab-student"||action==="tab-teacher"){activeTab=action==="tab-student"?"student":"teacher";error="";render();return}
 if(action==="signout"){
  if(!confirm("اطلاعات ورود این دستگاه حذف شود؟ برای ورود دوباره، ممکن است به کد دعوت جدید نیاز داشته باشید."))return;
  clearIdentity();notice="از حساب خارج شدید.";render();return;
 }
 if(action==="exportCsv"){exportCsv();return}
 if(action==="reviewGuest"){run(async()=>{await work("reviewGuest",{guest_id:b.dataset.guest,status:b.dataset.status});notice=b.dataset.status==="approved"?"ورود مهمان تأیید شد.":"درخواست مهمان رد شد.";});return}
 if(action==="revokeGuest"){if(!confirm("دسترسی این مهمان لغو شود؟"))return;run(async()=>{await work("revokeGuest",{guest_id:b.dataset.guest});notice="دسترسی مهمان لغو شد.";});return}
 if(action==="copyInvites"){
  const epoch=accessEpoch,valid=()=>epoch===accessEpoch&&credential?.role==="teacher"&&sameIdentity()&&Boolean(remote)&&issued.length>0;
  if(!valid()){checkRoleExit();return}
  const text=issued.map(x=>(x.name?x.name+" | ":"")+x.code).join("\n");
  window.HB_ACADEMIC_COPY?.copy(text,{kind:"invites",source:b,valid,success:()=>{const status=document.getElementById("inviteCopyStatus");if(status&&valid())status.textContent="کدها کپی شدند."}});return
 }
 if(action==="refresh"){run(()=>refresh());return}
 if(action==="closeWindow"){run(async()=>{await work("closeWindow",{session:selectedLesson});currentCode=null;notice="ثبت حضور بسته شد."});return}
 if(action==="reviewStudent"){run(async()=>{await work("reviewStudent",{student_id:b.dataset.student,status:b.dataset.status});notice=b.dataset.status==="approved"?"عضویت دانشجو تأیید شد.":"درخواست رد شد.";});return}
 if(action==="markPresent"){
   if(!confirm("حضور واقعی «"+String(b.dataset.name||"دانشجو")+"» را در جلسه "+persian(selectedLesson)+" بر اساس فهرست کلاس تأیید می‌کنید؟ این اقدام، سابقه رسمی حضور ایجاد می‌کند."))return;
   run(async()=>{await work("teacherMarkPresent",{student_id:b.dataset.student,session:selectedLesson,confirmed_in_person:true});notice="حضور دانشجو ثبت و تأیید شد."});return;
  }
  if(action==="review"){run(async()=>{await work("review",{student_id:b.dataset.student,session:selectedLesson,status:b.dataset.status});notice="وضعیت ذخیره شد."});return}
 if(action==="approvePending"){
  run(async()=>{const pending=(remote?.attendance||[]).filter(a=>a.session_no===selectedLesson&&a.status==="pending");
   for(const a of pending)await api("review",{student_id:a.student_id,session:selectedLesson,status:"approved"});
   await refresh();notice=persian(pending.length)+" درخواست تأیید شد.";
  });return;
 }
});
start();
})();