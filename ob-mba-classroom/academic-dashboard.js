/* HB Academic V2: role-bound read-only overview, no persistent data or grade writes. */
(()=>{
"use strict";
const KEY="mba-ob-classroom-attendance-identity-v1";
const API="https://hxcjkewlaniahvuqwwbb.supabase.co/functions/v1/";
const routes={attendance:"mba-ob-attendance",quiz:"mba-ob-quizzes",analytics:"mba-ob-learning-analytics",assignments:"mba-ob-assignments"};
const allowed={student:{attendance:["studentState","caseMy"],quiz:["my"],analytics:["mine"],assignments:["mine"]},teacher:{attendance:["teacherState","caseList"],quiz:["teacherStatus"],analytics:["classOverview"],assignments:["list"]}};
const root=()=>document.getElementById("hbAcademicDashboard");
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const english=()=>document.documentElement.dataset.obDisplayLocale==="en";
const tr=(a,b)=>english()?b:a;
const fa=x=>Number(x).toLocaleString(english()?"en-US":"fa-IR");
const fmt=x=>typeof x==="number"&&Number.isFinite(x)?fa(x):"—";
const rows=(x,k)=>Array.isArray(x?.[k])?x[k]:null;
const date=x=>{try{return new Intl.DateTimeFormat(english()?"en-US":"fa-IR",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Tehran"}).format(new Date(x))}catch{return "—"}};
let snapshot=null,loading=null,context=null,lastToken=null,restoreRetry=false;
function credential(){try{return JSON.parse(localStorage.getItem(KEY)||"null")}catch{return null}}
async function read(role,service,action,extra={}){
 const c=credential();if(window.OB_ACCESS?.role!==role||!window.OB_ACCESS?.approved||c?.role!==role||!c?.token||!allowed[role]?.[service]?.includes(action))throw Error("forbidden");
 const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),12000);
 try{const response=await fetch(API+routes[service],{method:"POST",mode:"cors",cache:"no-store",credentials:"omit",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,token:c.token,...extra}),signal:abort.signal});const d=await response.json();if(!response.ok||!d.ok)throw Error("read_failed");return d}finally{clearTimeout(timer)}
}
const settled=async task=>{try{return await task()}catch{return null}};
const distinct=(r,key)=>r?new Set(r.filter(x=>x[key]!=null).map(x=>x[key])).size:null;
const count=(r,p)=>r?r.filter(p).length:null;
const metrics=items=>'<dl class="hb-acad-metrics">'+items.map(([label,value])=>'<div><dt>'+esc(label)+'</dt><dd>'+esc(value)+'</dd></div>').join("")+'</dl>';
const btn=(label,action,extra="",primary=false)=>'<button type="button" class="btn '+(primary?"gold":"secondary")+'" data-action="'+action+'" '+extra+'>'+esc(label)+'</button>';
const safeSession=n=>Number.isInteger(Number(n))&&Number(n)>=1&&Number(n)<=16?Number(n):null;
function suggested(sessions,analytics){
 const ready=sessions.filter(s=>s.published&&safeSession(s.id));const recent=rows(analytics,"recent")||[];
 const last=recent.map(v=>safeSession(v.session_no)).find(n=>ready.some(s=>s.id===n));
 return ready.find(s=>s.id===last)||ready.at(-1)||null;
}
function statusLabel(s){return s==="reviewed"?tr("ارزیابی‌شده","Reviewed"):s==="revision_requested"?tr("نیازمند اصلاح","Revision requested"):tr("در انتظار بررسی","Awaiting review")}
async function studentOverview(sessions){
 const [attendance,quiz,analytics]=await Promise.all([settled(()=>read("student","attendance","studentState")),settled(()=>read("student","quiz","my")),settled(()=>read("student","analytics","mine"))]);
 const next=suggested(sessions,analytics);let assessment=null;
 const area=rows(analytics,"recent")?.find(v=>Number(v.session_no)===Number(next?.id))?.area;
 const resumeTab=({case:"case",quiz:"finalQuiz",resources:"resources",concepts:"theory"})[area]||"theory";
 if(next&&next.id<=3){const raw=await settled(()=>read("student","attendance","caseMy",{session:next.id,case_no:1}));assessment=raw?{rows:raw.submission?[raw.submission]:[],kind:"کیس اول"}:null}
 else if(next){const raw=await settled(()=>read("student","assignments","mine",{session:next.id}));assessment=raw&&Array.isArray(raw.assignments)?{rows:raw.assignments,kind:"تکلیف"}:null}
 // Only retain aggregates and relevant allowed metadata; no answers or student information cached.
 const attempts=rows(quiz,"attempts"),att=rows(attendance,"attendance");
 const completedQuizzes=distinct(attempts,"session"),present=distinct(att?.filter(a=>a.status==="approved"),"session_no");
 const usage=analytics?.summary;const xp=completedQuizzes===null?null:completedQuizzes*20;
 return {role:"student",published:sessions.filter(s=>s.published).length,next:next?{id:next.id,title:next.title,resumeTab}:null,
   quizCount:completedQuizzes,present,visits:usage?.visits??null,activityCount:usage?.activity_count??null,xp,
   lastQuiz:(()=>{const r=attempts?.slice().sort((a,b)=>Date.parse(b.submitted_at)-Date.parse(a.submitted_at))[0];return r?{session:r.session,score:r.score,submitted_at:r.submitted_at}:null})(),
   active:attendance?.active?{id:attendance.active.session_no,closes:attendance.active.closes_at}:null,
   assessment:assessment?{kind:assessment.kind,rows:assessment.rows.map(r=>({status:r.status,score:r.score,feedback:r.feedback}))}:null,
   partial:!attendance||!quiz||!analytics||Boolean(next&&!assessment),serverAuthenticated:Boolean(attendance||quiz||analytics)};
}
async function teacherOverview(sessions){
 const [state,quiz,analytics,cases,assignments]=await Promise.all([settled(()=>read("teacher","attendance","teacherState")),settled(()=>read("teacher","quiz","teacherStatus")),settled(()=>read("teacher","analytics","classOverview")),settled(()=>read("teacher","attendance","caseList",{session:0})),settled(()=>read("teacher","assignments","list",{session:0}))]);
 const students=rows(state,"students"),attendance=rows(state,"attendance"),guests=rows(state,"guests"),usage=rows(analytics,"students"),tests=rows(quiz,"sessions"),caseRows=rows(cases,"submissions"),assignRows=rows(assignments,"assignments");
 return {role:"teacher",approved:count(students,s=>s.approval_status==="approved"&&!s.disabled_at),studentRequests:count(students,s=>s.approval_status==="pending"&&!s.disabled_at),attendance:count(attendance,a=>a.status==="approved"),guests:count(guests,g=>g.approval_status==="approved"&&!g.revoked_at&&Date.parse(g.expires_at)>Date.now()),guestRequests:count(guests,g=>g.approval_status==="pending"&&!g.revoked_at),participating:count(usage,u=>Number(u.activity_count)>0),quizAttempts:tests?tests.reduce((a,t)=>a+Number(t.attempt_count||0),0):null,pendingCases:caseRows&&caseRows.length<500?count(caseRows,c=>c.status==="submitted"):null,pendingAssignments:assignRows&&assignRows.length<500?count(assignRows,c=>c.status==="submitted"):null,published:sessions.filter(s=>s.published).length,partial:!state||!quiz||!analytics||!cases||!assignments||caseRows?.length>=500||assignRows?.length>=500||usage?.length>=500,serverAuthenticated:Boolean(state||quiz||analytics||cases||assignments)};
}
function studentHTML(d){
 const primary=d.next?'<div class="hb-acad-next"><span class="hb-acad-kicker">'+tr("گام بعدی یادگیری","Next learning step")+'</span><h3>'+tr("جلسه ","Session ")+fa(d.next.id)+' · <span lang="fa" dir="rtl">'+esc(d.next.title)+'</span></h3>'+btn(tr("ادامه مطالعه","Continue studying"),"openSession",'data-id="'+d.next.id+'" data-resume-tab="'+d.next.resumeTab+'"',true)+'</div>':'<p>'+tr("جلسه منتشرشده‌ای برای ادامه پیدا نشد.","No published session is available yet.")+'</p>';
 const exam=d.lastQuiz?'<p><strong>'+tr("آخرین آزمون ثبت‌شده:","Latest submitted quiz:")+'</strong> '+tr("جلسه ","Session ")+fa(d.lastQuiz.session)+' · '+(d.lastQuiz.score!=null?fmt(Number(d.lastQuiz.score))+tr(" از ۲۰"," of 20"):tr("نمره هنوز در دسترس نیست","Score is not available yet"))+' · '+date(d.lastQuiz.submitted_at)+'</p>'+(safeSession(d.lastQuiz.session)?'<a class="hb-acad-secondary-link" href="./?session='+safeSession(d.lastQuiz.session)+'&amp;tab=finalQuiz">'+tr("مشاهده نتیجه آزمون ←","View quiz result →")+'</a>':''):'<p>'+tr("آزمون ثبت‌شده: ","Submitted quiz: ")+(d.quizCount===0?tr("هنوز هیچ","None yet"):tr("داده در دسترس نیست","Data unavailable"))+'</p>';
 const assessment=d.assessment?'<p><strong>'+tr(d.assessment.kind,d.assessment.kind==="کیس اول"?"First case":"Assignment")+' · '+tr("جلسه پیشنهادی:","suggested session:")+'</strong> '+(d.assessment.rows.length?d.assessment.rows.map(r=>esc(statusLabel(r.status))+(r.score!==null&&r.score!==undefined?" · "+fmt(Number(r.score))+tr(" از ۲۰"," of 20"):"")).join(" / "):tr("ثبت نشده","Not submitted"))+'</p>':'<p>'+tr("وضعیت تکلیف جلسه پیشنهادی در دسترس نیست.","Assignment status for the suggested session is unavailable.")+'</p>';
 const feedback=d.assessment?.rows.filter(r=>r.status==="reviewed"&&r.feedback).map(r=>'<details class="hb-acad-feedback"><summary>'+tr("بازخورد ثبت‌شده مدرس","Instructor feedback")+'</summary><p dir="auto">'+esc(r.feedback)+'</p></details>').join("")||"";
 const active=d.active?'<p><strong>'+tr("پنجره حضور فعال:","Active attendance window:")+'</strong> '+tr("جلسه ","Session ")+fa(d.active.id)+tr(" تا "," until ")+date(d.active.closes)+'</p>':'<p>'+(!d.serverAuthenticated||d.present===null?tr("وضعیت حضور فعال در دسترس نیست.","Attendance window status is unavailable."):tr("پنجره حضور فعال ثبت نشده است.","No active attendance window is recorded."))+'</p>';
 const resumeArea=d.next?.resumeTab?({case:tr("پرونده","Case"),finalQuiz:tr("آزمون","Quiz"),resources:tr("منابع","Resources"),theory:tr("مفاهیم","Concepts")})[d.next.resumeTab]:null;
 const badge=d.quizCount>=3?'<span class="hb-acad-badge">'+tr("یادگیرنده مستمر · حداقل ۳ آزمون ثبت‌شده","Continuous learner · at least 3 submitted quizzes")+'</span>':d.quizCount>=1?'<span class="hb-acad-badge">'+tr("شروع مسیر · حداقل یک آزمون ثبت‌شده","Learning started · at least one submitted quiz")+'</span>':"";
 return primary+(resumeArea?'<p class="hb-acad-resume">'+tr("مسیر پیشنهادی: ","Suggested section: ")+resumeArea+'</p>':"")+'<p class="hb-acad-small">'+tr("جلسه‌های منتشرشده در برنامه ۱۶ جلسه‌ای: ","Published in the 16-session plan: ")+fa(d.published)+tr(" از ۱۶ · انتشار جلسه به‌معنی تکمیل یادگیری نیست."," of 16 · Published is not the same as completed.")+'</p>'+
 metrics([[tr("جلسه دارای آزمون ثبت‌شده","Sessions with a submitted quiz"),fmt(d.quizCount)],[tr("حضور تأییدشده","Approved attendance"),fmt(d.present)],[tr("مراجعه در ۳۶۵ روز","Visits in 365 days"),fmt(d.visits)],[tr("امتیاز تجربه (XP)","Experience points (XP)"),fmt(d.xp)]])+
 '<div class="hb-acad-progress" aria-label="'+tr("سوابق رسمی در برنامه ۱۶ جلسه‌ای","Official records in 16-session plan")+'">'+[[tr("آزمون ثبت‌شده","Submitted quiz"),d.quizCount],[tr("حضور تأییدشده","Approved attendance"),d.present]].map(([label,n])=>n===null?'<p>'+label+' · —</p>':'<label>'+label+' · '+fa(n)+tr(" از ۱۶"," of 16")+'<progress max="16" value="'+Math.max(0,Math.min(16,n))+'"></progress></label>').join("")+'</div>'+badge+
 '<p class="hb-acad-small">'+tr("XP: ۲۰ امتیاز برای هر جلسه دارای آزمون رسمی ثبت‌شده (یک بار)، مستقل از نمرات. ","XP: 20 points per session with an officially submitted quiz, once; independent of grades. ")+(d.activityCount===null?"":tr("تعداد رویداد یادگیری ثبت‌شده: ","Recorded learning events: ")+fa(d.activityCount)+".")+'</p>'+
 '<details class="hb-acad-record"><summary>'+tr("آخرین وضعیت آزمون، تکلیف و حضور","Latest quiz, assignment and attendance status")+'</summary>'+exam+assessment+feedback+active+'<p>'+tr("زمان و بازخورد رسمی از مسیر هر جلسه نمایش داده می‌شود.","Official timing and feedback are available in the relevant session.")+'</p></details>';
}
function teacherHTML(d){
 const pending=d.pendingCases!==null&&d.pendingAssignments!==null?d.pendingCases+d.pendingAssignments:null;
 const access=d.studentRequests!==null&&d.guestRequests!==null?d.studentRequests+d.guestRequests:null;
 return '<div class="hb-acad-next"><span class="hb-acad-kicker">'+tr("پیگیری کلاس","Class follow-up")+'</span><h3>'+(pending===null?tr("صف ارزیابی را مرور کنید","Review the assessment queue"):pending===0?tr("موردی در صف ارزیابی نیست","No items awaiting review"):fa(pending)+tr(" مورد در انتظار ارزیابی"," awaiting review"))+'</h3>'+(pending===0?btn(tr("مدیریت جلسات","Manage sessions"),"navigate",'data-page="sessions"',true)+btn(tr("مشاهده صف ارزیابی","View assessment queue"),"navigate",'data-page="caseReviews"'):btn(tr("رفتن به ارزیابی کیس و تکلیف","Review cases and assignments"),"navigate",'data-page="caseReviews"',true))+'</div>'+
 metrics([[tr("دانشجوی تأییدشده","Approved students"),fmt(d.approved)],[tr("دانشجوی دارای رویداد یادگیری در ۳۶۵ روز","Learners with activity in 365 days"),fmt(d.participating)],[tr("حضور تأییدشده","Approved attendance records"),fmt(d.attendance)],[tr("پاسخ آزمون ثبت‌شده","Submitted quizzes"),fmt(d.quizAttempts)],[tr("کیس در انتظار ارزیابی","Cases awaiting review"),fmt(d.pendingCases)],[tr("تکلیف در انتظار","Assignments awaiting review"),fmt(d.pendingAssignments)],[tr("درخواست دسترسی","Access requests"),fmt(access)],[tr("مجوزهای معتبر مهمان","Valid guest permissions"),fmt(d.guests)],[tr("جلسه منتشرشده (محتوای فعلی)","Published sessions (current content)"),fmt(d.published)]])+
 '<a class="hb-acad-secondary-link" href="./participation.html?v=4">'+tr("مدیریت حضور، درخواست‌ها و پرونده‌ها ←","Manage attendance, requests and records →")+'</a>';
}
function draw(){
 const node=root();if(!node||!context||window.OB_ACCESS?.role!==context.role)return;
 node.lang=english()?"en":"fa";node.dir=english()?"ltr":"rtl";
 if(!snapshot){node.innerHTML='<div class="hb-acad-loading" role="status">'+tr("در حال دریافت داده‌های مجاز…","Loading authorized data…")+'</div>';return}
 let html=snapshot.role==="student"?studentHTML(snapshot):teacherHTML(snapshot);
 html+='<div class="hb-acad-footer"><small>'+(snapshot.partial?tr("برخی داده‌ها در دسترس نیستند؛ مقدار نامعلوم با — نشان داده شده است.","Some data is unavailable; unknown values are shown as —."):tr("آخرین خواندن از سامانه رسمی کلاس: ","Latest read from the official classroom service: ")+date(snapshot.checkedAt))+'</small><button type="button" data-hb-academic-retry class="btn secondary">'+tr("به‌روزرسانی","Refresh")+'</button></div>';
 if(snapshot.role==="teacher")html+='<p class="hb-acad-small">'+tr("مجوزهای معتبر مهمان یعنی تأییدشده، لغونشده و منقضی‌نشده؛ این عدد حضور آنلاین را نشان نمی‌دهد.","Valid guest permission means approved, not revoked, and unexpired. It does not indicate who is online.")+'</p>';
 node.innerHTML=html;if(restoreRetry){restoreRetry=false;node.querySelector("[data-hb-academic-retry]")?.focus({preventScroll:true})}
}
function mount(role,sessions,force=false){
 const node=root(),c=credential();
 if(!node||!["student","teacher"].includes(role)||window.OB_ACCESS?.role!==role||!window.OB_ACCESS?.approved||c?.role!==role||!c.token)return;
 if(lastToken!==c.token||context?.role!==role){snapshot=null;loading=null;lastToken=c.token;restoreRetry=false}
 context={role,sessions};draw();if(loading||snapshot&&!force)return;
 if(force){snapshot=null;restoreRetry=true;draw()}
 const token=c.token;
 loading=(role==="student"?studentOverview(sessions):teacherOverview(sessions)).then(d=>{if(lastToken===token&&credential()?.token===token&&window.OB_ACCESS?.role===role){snapshot={...d,checkedAt:new Date().toISOString()};draw()}}).finally(()=>{if(lastToken===token)loading=null});
}
document.addEventListener("click",e=>{if(e.target.closest?.("[data-classroom-locale]")&&context)draw();if(e.target.closest?.("[data-hb-academic-retry]")&&context)mount(context.role,context.sessions,true)});
window.HB_ACADEMIC_DASH={mount};
})();
