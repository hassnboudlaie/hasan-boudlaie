/* HB Academic V2: role-bound read-only overview, no persistent data or grade writes. */
(()=>{
"use strict";
const KEY="mba-ob-classroom-attendance-identity-v1";
const API="https://hxcjkewlaniahvuqwwbb.supabase.co/functions/v1/";
const routes={attendance:"mba-ob-attendance",quiz:"mba-ob-quizzes",analytics:"mba-ob-learning-analytics",assignments:"mba-ob-assignments",participation:"mba-ob-participation"};
const allowed={student:{attendance:["studentState","caseMy"],quiz:["my","get"],analytics:["mine"],assignments:["mine"],participation:["portfolio"]},teacher:{attendance:["teacherState","caseList"],quiz:["teacherStatus"],analytics:["classOverview"],assignments:["list"]}};
const root=()=>document.getElementById("hbAcademicDashboard");
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const english=()=>document.documentElement.dataset.obDisplayLocale==="en";
const tr=(a,b)=>english()?b:a;
const fa=x=>Number(x).toLocaleString(english()?"en-US":"fa-IR");
const fmt=x=>typeof x==="number"&&Number.isFinite(x)?fa(x):"—";
const rows=(x,k)=>Array.isArray(x?.[k])?x[k]:null;
const date=x=>{try{return new Intl.DateTimeFormat(english()?"en-US":"fa-IR",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Tehran"}).format(new Date(x))}catch{return "—"}};
let snapshot=null,loading=null,context=null,lastToken=null,restoreRetry=false,agenda=null,agendaLoading=false,revision=0,bookmarkPermissionLost=false;
let taskHistory=null,historyLoading=false,historyError=false,historyEpoch=0,historyPermissionLost=false;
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
 const bookmark=window.HB_ACADEMIC_BOOKMARK?.read(),local=bookmark?sessions.find(s=>s.id===bookmark.session&&s.published):null;
 const next=local||suggested(sessions,analytics);let assessment=null;
 const area=rows(analytics,"recent")?.find(v=>Number(v.session_no)===Number(next?.id))?.area;
 const resumeTab=local?bookmark.tab:({case:"case",quiz:"finalQuiz",resources:"resources",concepts:"theory"})[area]||"theory";
 if(next&&next.id<=3){const raw=await settled(()=>read("student","attendance","caseMy",{session:next.id,case_no:1}));assessment=raw?{rows:raw.submission?[raw.submission]:[],kind:"کیس اول"}:null}
 else if(next){const raw=await settled(()=>read("student","assignments","mine",{session:next.id}));assessment=raw&&Array.isArray(raw.assignments)?{rows:raw.assignments,kind:"تکلیف"}:null}
 // Only retain aggregates and relevant allowed metadata; no answers or student information cached.
 const attempts=rows(quiz,"attempts"),att=rows(attendance,"attendance");
 const completedQuizzes=distinct(attempts,"session"),present=distinct(att?.filter(a=>a.status==="approved"),"session_no");
 const quizIds=attempts?new Set(attempts.map(a=>safeSession(a.session)).filter(Boolean)):null,attendanceIds=att?new Set(att.filter(a=>a.status==="approved").map(a=>safeSession(a.session_no)).filter(Boolean)):null;
 const path=sessions.filter(s=>s.published).map(s=>({id:s.id,title:s.title,quiz:quizIds?quizIds.has(s.id):null,attendance:attendanceIds?attendanceIds.has(s.id):null}));
 const usage=analytics?.summary;const xp=completedQuizzes===null?null:completedQuizzes*20;
 return {role:"student",published:sessions.filter(s=>s.published).length,next:next?{id:next.id,title:next.title,resumeTab,bookmark:Boolean(local),resumeStep:local?bookmark.step:null}:null,
   quizCount:completedQuizzes,present,visits:analytics?.truncated?null:usage?.visits??null,activityCount:analytics?.truncated?null:usage?.activity_count??null,xp,path,checkedAt:attendance?.server_time||null,
   lastQuiz:(()=>{const r=attempts?.slice().sort((a,b)=>Date.parse(b.submitted_at)-Date.parse(a.submitted_at))[0];return r?{session:r.session,score:r.score,submitted_at:r.submitted_at}:null})(),
   active:attendance?.active?{id:attendance.active.session_no,closes:attendance.active.closes_at}:null,
   assessment:assessment?{kind:assessment.kind,rows:assessment.rows.map(r=>({status:r.status,score:r.score,feedback:r.feedback}))}:null,
   partial:!attendance||!quiz||!analytics||Boolean(analytics?.truncated)||Boolean(next&&!assessment),serverAuthenticated:Boolean(attendance||quiz||analytics)};
}
async function teacherOverview(sessions){
 const [state,quiz,analytics,cases,assignments]=await Promise.all([settled(()=>read("teacher","attendance","teacherState")),settled(()=>read("teacher","quiz","teacherStatus")),settled(()=>read("teacher","analytics","classOverview")),settled(()=>read("teacher","attendance","caseList",{session:0})),settled(()=>read("teacher","assignments","list",{session:0}))]);
 const capped=(list,limit)=>list&&list.length<limit?list:null;
 const students=capped(rows(state,"students"),1000),attendance=capped(rows(state,"attendance"),1000),guests=capped(rows(state,"guests"),500),usage=capped(rows(analytics,"students"),500),tests=rows(quiz,"sessions"),caseRows=rows(cases,"submissions"),assignRows=rows(assignments,"assignments");
 const attempts=tests?tests.reduce((a,t)=>a+Number(t.attempt_count||0),0):null;
 const pendingCount=list=>{if(!Array.isArray(list)||list.length>=500||list.some(x=>!x||x.id==null||!safeSession(x.session_no)||!["submitted","reviewed","revision_requested"].includes(x.status)))return null;const ids=list.map(x=>x.id).filter(v=>v!=null).map(String);if(new Set(ids).size!==ids.length)return null;return list.filter(x=>x.status==="submitted").length};
 const pendingCases=pendingCount(caseRows),pendingAssignments=pendingCount(assignRows);
 return {role:"teacher",approved:count(students,s=>s.approval_status==="approved"&&!s.disabled_at),studentRequests:count(students,s=>s.approval_status==="pending"&&!s.disabled_at),attendance:count(attendance,a=>a.status==="approved"),guests:count(guests,g=>g.approval_status==="approved"&&!g.revoked_at&&Date.parse(g.expires_at)>(Date.parse(state?.server_time)||Date.now())),guestRequests:count(guests,g=>g.approval_status==="pending"&&!g.revoked_at),participating:count(usage,u=>Number(u.activity_count)>0),quizAttempts:attempts!==null&&attempts<1000?attempts:null,pendingCases,pendingAssignments,published:sessions.filter(s=>s.published).length,checkedAt:state?.server_time||null,partial:!state||!quiz||!analytics||!cases||!assignments||!students||!attendance||!guests||!usage||attempts===null||attempts>=1000||pendingCases===null||pendingAssignments===null,serverAuthenticated:Boolean(state||quiz||analytics||cases||assignments)};
}
function studentHTML(d){
 const primary=d.next?'<div class="hb-acad-next"><span class="hb-acad-kicker">'+tr("گام بعدی یادگیری","Next learning step")+'</span><h3>'+tr("جلسه ","Session ")+fa(d.next.id)+' · <span lang="fa" dir="rtl">'+esc(d.next.title)+'</span></h3>'+btn(tr("ادامه مطالعه","Continue studying"),"openSession",'data-id="'+d.next.id+'" data-resume-tab="'+d.next.resumeTab+'"'+(d.next.bookmark?' data-resume-bookmark="true"':''),true)+'</div>':'<p>'+tr("جلسه منتشرشده‌ای برای ادامه پیدا نشد.","No published session is available yet.")+'</p>';
 const exam=d.lastQuiz?'<p><strong>'+tr("آخرین آزمون ثبت‌شده:","Latest submitted quiz:")+'</strong> '+tr("جلسه ","Session ")+fa(d.lastQuiz.session)+' · '+(d.lastQuiz.score!=null?fmt(Number(d.lastQuiz.score))+tr(" از ۲۰"," of 20"):tr("نمره هنوز در دسترس نیست","Score is not available yet"))+' · '+date(d.lastQuiz.submitted_at)+'</p>'+(safeSession(d.lastQuiz.session)?'<a class="hb-acad-secondary-link" href="./?session='+safeSession(d.lastQuiz.session)+'&amp;tab=finalQuiz">'+tr("مشاهده نتیجه آزمون ←","View quiz result →")+'</a>':''):'<p>'+tr("آزمون ثبت‌شده: ","Submitted quiz: ")+(d.quizCount===0?tr("هنوز هیچ","None yet"):tr("داده در دسترس نیست","Data unavailable"))+'</p>';
 const assessment=d.assessment?'<p><strong>'+tr(d.assessment.kind,d.assessment.kind==="کیس اول"?"First case":"Assignment")+' · '+tr("جلسه پیشنهادی:","suggested session:")+'</strong> '+(d.assessment.rows.length?d.assessment.rows.map(r=>esc(statusLabel(r.status))+(r.score!==null&&r.score!==undefined?" · "+fmt(Number(r.score))+tr(" از ۲۰"," of 20"):"")).join(" / "):tr("ثبت نشده","Not submitted"))+'</p>':'<p>'+tr("وضعیت تکلیف جلسه پیشنهادی در دسترس نیست.","Assignment status for the suggested session is unavailable.")+'</p>';
 const feedback=d.assessment?.rows.filter(r=>r.status==="reviewed"&&typeof r.feedback==="string"&&r.feedback.trim()).map(r=>'<details class="hb-acad-feedback"><summary>'+tr("بازخورد ثبت‌شده مدرس","Instructor feedback")+'</summary><p dir="auto">'+esc(r.feedback)+'</p></details>').join("")||"";
 const feedbackAction=feedback?'<div class="hb-acad-feedback-action"><button type="button" class="btn secondary" data-hb-feedback-open aria-controls="hbAcadLatestAssessment" aria-expanded="false">'+tr("مرور بازخورد ثبت‌شده مدرس","Review recorded instructor feedback")+'</button></div>':"";
 const active=d.active?'<p><strong>'+tr("پنجره حضور فعال:","Active attendance window:")+'</strong> '+tr("جلسه ","Session ")+fa(d.active.id)+tr(" تا "," until ")+date(d.active.closes)+'</p>':'<p>'+(!d.serverAuthenticated||d.present===null?tr("وضعیت حضور فعال در دسترس نیست.","Attendance window status is unavailable."):tr("پنجره حضور فعال ثبت نشده است.","No active attendance window is recorded."))+'</p>';
 const resumeArea=d.next?.resumeTab?({case:tr("پرونده","Case"),finalQuiz:tr("آزمون","Quiz"),resources:tr("منابع","Resources"),theory:tr("مفاهیم","Concepts"),examples:tr("مثال‌ها","Examples"),slides:tr("اسلایدها","Slides"),album:tr("آلبوم","Album"),podcast:tr("پادکست","Podcast"),sdtLab:tr("آزمایشگاه انگیزش","Motivation lab"),flowLab:tr("غرقگی","Flow")})[d.next.resumeTab]:null;
 const badge=d.quizCount>=5?'<span class="hb-acad-badge">'+tr("مسیر پایدار · حداقل ۵ آزمون ثبت‌شده","Steady learner · at least 5 submitted quizzes")+'</span>':d.quizCount>=3?'<span class="hb-acad-badge">'+tr("یادگیرنده مستمر · حداقل ۳ آزمون ثبت‌شده","Continuous learner · at least 3 submitted quizzes")+'</span>':d.quizCount>=1?'<span class="hb-acad-badge">'+tr("شروع مسیر · حداقل یک آزمون ثبت‌شده","Learning started · at least one submitted quiz")+'</span>':"";
 const threshold=d.quizCount===null?null:d.quizCount<1?1:d.quizCount<3?3:d.quizCount<5?5:Math.min(16,d.quizCount+1);
 const mission=threshold===null?"":'<details class="hb-acad-mission"><summary>'+tr("مأموریت یادگیری","Learning mission")+'</summary><p>'+(d.quizCount>=d.published?tr("هدف پس از انتشار جلسات بعدی: ","Milestone after future lessons are published: "):tr("هدف بعدی: ","Next milestone: "))+fa(threshold)+tr(" جلسه دارای آزمون رسمی ثبت‌شده؛ صرف مشاهده امتیاز ندارد."," sessions with officially submitted quizzes; viewing alone earns no points.")+'</p><progress max="'+threshold+'" value="'+Math.min(d.quizCount,threshold)+'" aria-label="'+tr("پیشرفت مأموریت","Mission progress")+'"></progress><p class="hb-acad-small">'+fa(d.quizCount)+tr(" آزمون ثبت‌شده؛ مهلت و شرایط رسمی هر آزمون بدون تغییر است."," submitted quizzes; official exam conditions and deadlines remain unchanged.")+'</p></details>';
 const stateLabel=(v)=>v===null?"—":v?tr("ثبت شده","Recorded"):tr("ثبت نشده","Not recorded");
 const path='<details class="hb-acad-path"><summary>'+tr("مسیر رشد فردی · سوابق ثبت‌شده","Personal growth path · recorded activity")+'</summary><p class="hb-acad-small">'+tr("ثبت آزمون یا حضور به‌تنهایی به معنای تکمیل یادگیری نیست.","Quiz submission or attendance alone does not mean learning is complete.")+'</p><div class="hb-acad-path-list">'+d.path.map(s=>'<div><strong>'+tr("جلسه ","Session ")+fa(s.id)+' · <span lang="fa" dir="rtl">'+esc(s.title)+'</span></strong><span>'+tr("آزمون: ","Quiz: ")+stateLabel(s.quiz)+'</span><span>'+tr("حضور: ","Attendance: ")+stateLabel(s.attendance)+'</span>'+btn(tr("مطالعه","Study"),"openSession",'data-id="'+s.id+'"')+'</div>').join("")+'</div></details>';
 return primary+feedbackAction+(resumeArea?'<p class="hb-acad-resume">'+(d.next.bookmark?tr("آخرین جای مطالعه در همین دستگاه: ","Last study position on this device: "):tr("مسیر پیشنهادی: ","Suggested section: "))+resumeArea+(d.next.bookmark&&Number.isInteger(d.next.resumeStep)?' · '+tr("بخش ","Step ")+fa(d.next.resumeStep+1):'')+'</p>':"")+'<p class="hb-acad-small">'+tr("جلسه‌های منتشرشده در برنامه ۱۶ جلسه‌ای: ","Published in the 16-session plan: ")+fa(d.published)+tr(" از ۱۶ · انتشار جلسه به‌معنی تکمیل یادگیری نیست."," of 16 · Published is not the same as completed.")+'</p>'+
 metrics([[tr("جلسه دارای آزمون ثبت‌شده","Sessions with a submitted quiz"),fmt(d.quizCount)],[tr("حضور تأییدشده","Approved attendance"),fmt(d.present)],[tr("مراجعه در ۳۶۵ روز","Visits in 365 days"),fmt(d.visits)],[tr("امتیاز تجربه (XP)","Experience points (XP)"),fmt(d.xp)]])+
 '<div class="hb-acad-progress" aria-label="'+tr("سوابق رسمی در برنامه ۱۶ جلسه‌ای","Official records in 16-session plan")+'">'+[[tr("آزمون ثبت‌شده","Submitted quiz"),d.quizCount],[tr("حضور تأییدشده","Approved attendance"),d.present]].map(([label,n])=>n===null?'<p>'+label+' · —</p>':'<label>'+label+' · '+fa(n)+tr(" از ۱۶"," of 16")+'<progress max="16" value="'+Math.max(0,Math.min(16,n))+'"></progress></label>').join("")+'</div>'+badge+mission+path+'<details class="hb-acad-agenda"><summary>'+tr("مهلت‌های رسمی آزمون و تکلیف","Official quiz and assignment deadlines")+'</summary><div data-academic-agenda role="status">'+agendaHTML()+'</div></details><details class="hb-acad-record hb-acad-history"><summary>'+tr("سوابق رسمی کیس و تکلیف","Official case and assignment records")+'</summary><div data-academic-history role="status">'+historyHTML()+'</div></details><div class="hb-acad-links">'+btn(tr("سوابق تمرین آزمایشگاه","Lab practice records"),"navigate",'data-page="lab"')+'<a class="hb-acad-secondary-link" href="./participation.html?v=4">'+tr("پرونده رسمی یادگیری ←","Official learning record →")+'</a></div>'+
 '<p class="hb-acad-small">'+tr("XP: ۲۰ امتیاز برای هر جلسه دارای آزمون رسمی ثبت‌شده (یک بار)، مستقل از نمرات. ","XP: 20 points per session with an officially submitted quiz, once; independent of grades. ")+(d.activityCount===null?"":tr("تعداد رویداد یادگیری ثبت‌شده: ","Recorded learning events: ")+fa(d.activityCount)+".")+'</p>'+
 '<details class="hb-acad-record" id="hbAcadLatestAssessment"><summary>'+tr("آخرین وضعیت آزمون، تکلیف و حضور","Latest quiz, assignment and attendance status")+'</summary>'+exam+assessment+feedback+active+'<p>'+tr("زمان و بازخورد رسمی از مسیر هر جلسه نمایش داده می‌شود.","Official timing and feedback are available in the relevant session.")+'</p></details>';
}
function agendaHTML(){
 if(agendaLoading)return '<p role="status">'+tr("در حال دریافت مهلت‌های رسمی…","Loading official deadlines…")+'</p>';
 if(!agenda)return '<p>'+tr("زمان‌ها از سامانه رسمی خوانده می‌شوند. فقط مهلت‌های دارای قاعده معتبر سامانه نمایش داده می‌شوند.","Dates are read from the official service. Only deadlines governed by a verified official rule are displayed.")+'</p><button type="button" class="btn secondary" data-agenda-refresh>'+tr("دریافت زمان‌ها","Get deadlines")+'</button>';
 // Read-only official display: deployed trigger mba_ob_session_one_case_deadline was verified on both case and assignment tables.
 // It constrains new submissions and new revisions for sessions 1–3 to the same quiz window closes_at. No dates are stored or guessed.
 const taskDeadline=s=>[1,2,3].includes(s.id)&&s.closes&&s.opens&&Date.parse(s.closes)>Date.parse(s.opens)?date(s.closes):"—";
 const labels={not_ready:tr("آماده نشده","Not ready"),unscheduled:tr("زمان تعیین نشده","Unscheduled"),upcoming:tr("در آینده","Upcoming"),open:tr("باز","Open"),closed:tr("بسته","Closed"),entry_used:tr("ورود استفاده شده","Entry used")};
 return '<p class="hb-acad-small">'+tr("آخرین دریافت زمان‌ها: ","Deadlines last read: ")+date(agenda.checkedAt)+'</p><div class="hb-acad-agenda-list">'+agenda.rows.map(s=>'<article><strong>'+tr("جلسه ","Session ")+fa(s.id)+' · <span lang="fa" dir="rtl">'+esc(s.title)+'</span></strong><p>'+esc(labels[s.status]||tr("داده در دسترس نیست","Data unavailable"))+'</p><p>'+tr("شروع: ","Opens: ")+(s.opens?date(s.opens):"—")+' · '+tr("پایان: ","Closes: ")+(s.closes?date(s.closes):"—")+'</p><p class="hb-acad-task-deadline">'+tr("مهلت کیس و تکلیف: ","Case/assignment deadline: ")+'<strong>'+taskDeadline(s)+'</strong></p>'+btn(tr("مشاهده وضعیت آزمون","View quiz status"),"openSession",'data-id="'+s.id+'" data-resume-tab="finalQuiz"')+'</article>').join("")+'</div><p class="hb-acad-small">'+tr("زمان‌ها به وقت تهران. برای ارسال یا اصلاح کیس و تکلیف جلسات ۱ تا ۳، سامانه همین پایان آزمون را اعمال می‌کند؛ مهلت سایر جلسات در این پاسخ معلوم نیست (—).","Times are in Tehran time. For case/assignment submissions or revisions in sessions 1–3, the official system uses the quiz closing time. Other task deadlines are unknown here (—).")+'</p><button type="button" class="btn secondary" data-agenda-refresh>'+tr("به‌روزرسانی زمان‌ها","Refresh deadlines")+'</button>';
}
function drawAgenda(){const node=root()?.querySelector("[data-academic-agenda]");if(node)node.innerHTML=agendaHTML()}
async function loadAgenda(force=false){
 const c=credential();if(!context||context.role!=="student"||window.OB_ACCESS?.role!=="student"||!window.OB_ACCESS?.approved||c?.role!=="student"||!c.token||c.token!==lastToken||bookmarkPermissionLost||agendaLoading||agenda&&!force)return;
 agendaLoading=true;drawAgenda();const token=c.token,rev=revision,validDate=v=>typeof v==="string"&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/i.test(v)&&Number.isFinite(Date.parse(v))?v:null;
 const results=await Promise.all(context.sessions.filter(s=>s.published&&safeSession(s.id)).map(async s=>{
  const data=await settled(()=>read("student","quiz","get",{session:s.id}));
  const known=data&&Number(data.session)===Number(s.id);
  return {id:s.id,title:s.title,status:known&&typeof data.status==="string"?data.status:null,opens:known?validDate(data.opens_at):null,closes:known?validDate(data.closes_at):null};
 }));
 if(rev===revision&&lastToken===token&&credential()?.token===token&&window.OB_ACCESS?.role==="student"&&window.OB_ACCESS?.approved&&context?.role==="student"&&!bookmarkPermissionLost){agenda={checkedAt:new Date().toISOString(),rows:results};agendaLoading=false;drawAgenda()}
}
// Only the approved student's official submission metadata. Never retain raw portfolio, names, scores, answers, feedback, or community data.
function projectTaskHistory(classroom){
 const result={records:[],casesKnown:true,assignmentsKnown:true};const unique=new Set();
 const statuses=new Set(["submitted","reviewed","revision_requested"]);
 for(const field of ["cases","assignments"]){
  const known=field==="cases"?"casesKnown":"assignmentsKnown",items=classroom?.[field];
  if(!Array.isArray(items)){result[known]=false;continue}if(items.length>=1000)result[known]=false;
  for(const row of items){
   if(!row||!Number.isInteger(row.session_no)||row.session_no<1||row.session_no>16){result[known]=false;continue}
   const kind=field==="cases"?"case":row.kind==="case"?"caseFile":row.kind==="homework"?"homework":null;
   if(!kind){result[known]=false;continue}
   const caseNo=kind==="case"&&Number.isInteger(row.case_no)&&row.case_no>=1&&row.case_no<=99?row.case_no:null;
   const status=statuses.has(row.status)?row.status:null;
   const submittedAt=typeof row.submitted_at==="string"&&Number.isFinite(Date.parse(row.submitted_at))?new Date(row.submitted_at).toISOString():null;
   if(!status||!submittedAt||(kind==="case"&&caseNo===null))result[known]=false;
   const record={session:row.session_no,kind,caseNo,status,submittedAt};
   const fingerprint=JSON.stringify(record);if(unique.has(fingerprint))continue;unique.add(fingerprint);result.records.push(record);
  }
 }
 result.records.sort((a,b)=>(b.submittedAt||"").localeCompare(a.submittedAt||"")||a.session-b.session);return result;
}
function historyHTML(){
 if(historyPermissionLost||!context||context.role!=="student"||window.OB_ACCESS?.role!=="student"||!window.OB_ACCESS?.approved||credential()?.token!==lastToken)return '<p role="alert">'+tr("نشست دستگاه تغییر کرده یا معتبر نیست. صفحه را دوباره باز کنید.","The account on this device has changed or is unavailable. Reopen this page.")+'</p>';
 const button=label=>'<button type="button" class="btn secondary" data-history-refresh>'+esc(label)+'</button>';
 if(historyLoading)return '<p role="status">'+tr("در حال دریافت سوابق رسمی…","Loading official records…")+'</p>';
 if(historyError)return '<p role="alert" tabindex="-1" data-history-focus>'+tr("دریافت سوابق ممکن نشد. وضعیت ثبت نامعلوم است.","Official records are unavailable. Submission status is unknown.")+'</p>'+button(tr("تلاش مجدد","Retry"));
 if(!taskHistory)return '<p>'+tr("با درخواست شما، فقط وضعیت و تاریخ ثبت رسمی کیس‌ها و تکالیف این حساب خوانده می‌شود؛ پاسخ، نمره و بازخورد در پرونده رسمی باقی می‌ماند.","On request, read only the official submission status and date for this account; responses, grades and feedback remain in the official record.")+'</p>'+button(tr("دریافت سوابق رسمی","Get official records"));
 const d=taskHistory,caseCount=d.casesKnown?d.records.filter(x=>x.kind==="case").length:null,assignmentCount=d.assignmentsKnown?d.records.filter(x=>x.kind!=="case").length:null;
 const row=r=>'<article><strong>'+tr("جلسه ","Session ")+fa(r.session)+' · '+(r.kind==="case"?tr("کیس ","Case ")+(r.caseNo===null?"—":fa(r.caseNo)):r.kind==="caseFile"?tr("تکلیف متنی یا فایل کیس","Written/file case assignment"):tr("تکلیف کلاسی","Class assignment"))+'</strong><p>'+esc(({submitted:tr("ثبت‌شده","Submitted"),reviewed:tr("ارزیابی‌شده","Reviewed"),revision_requested:tr("درخواست اصلاح","Revision requested")})[r.status]||tr("وضعیت نامعلوم","Status unknown"))+'</p><p>'+tr("زمان ثبت: ","Submitted: ")+(r.submittedAt?date(r.submittedAt):"—")+'</p></article>';
 const group=items=>'<div class="hb-acad-agenda-list hb-acad-history-list">'+items.map(row).join("")+'</div>';
 const empty=!d.records.length?(d.casesKnown&&d.assignmentsKnown?tr("هنوز هیچ ثبت رسمی برای کیس یا تکلیف در پرونده شما دیده نشد.","No official case or assignment submission has been recorded for your account."):tr("سوابق کامل در دسترس نیست؛ تعداد نامعلوم است.","Complete records are unavailable; the count is unknown.")):"";
 return '<p tabindex="-1" data-history-focus class="hb-acad-small">'+tr("آخرین دریافت از پرونده رسمی: ","Latest read from the official record: ")+date(d.checkedAt)+'</p>'+metrics([[tr("کیس‌های ثبت رسمی","Official case records"),fmt(caseCount)],[tr("تکالیف متنی و کلاسی ثبت رسمی","Official written/class assignments"),fmt(assignmentCount)]])+
 ((!d.casesKnown||!d.assignmentsKnown)?'<p role="status">'+tr("بخشی از داده‌ها نامعلوم یا ناقص است؛ — به معنی صفر نیست.","Some data is unknown or incomplete; — does not mean zero.")+'</p>':"")+(empty?'<p>'+empty+'</p>':group(d.records.slice(0,5)))+(d.records.length>5?'<details><summary>'+tr("سوابق قدیمی‌تر","Older records")+' · '+fa(d.records.length-5)+'</summary>'+group(d.records.slice(5))+'</details>':"")+
 '<p class="hb-acad-small">'+tr("تاریخ ثبت، مهلت تحویل نیست. این پاسخ رسمی مهلت تکلیف را ندارد؛ مهلت‌های قابل تأیید در بخش جداگانه نمایش داده می‌شوند. این فهرست نسخه‌های بازخورد یا پاسخ دانشجو را نشان نمی‌دهد.","Submission dates are not deadlines. This official response does not provide task deadlines; verified deadlines are shown in the separate section. This list does not show feedback versions or student answers.")+'</p><a class="hb-acad-secondary-link" href="./participation.html#classroomHistory">'+tr("مشاهده پرونده رسمی کامل ←","View complete official record →")+'</a>'+button(tr("به‌روزرسانی سوابق","Refresh records"));
}
function drawHistory(focus=false){const node=root()?.querySelector("[data-academic-history]");if(!node)return;const restore=focus&&node.closest("details")?.open&&(node.contains(document.activeElement)||document.activeElement===document.body);node.innerHTML=historyHTML();if(restore)node.querySelector("[data-history-focus]")?.focus({preventScroll:true})}
async function loadHistory(){
 const c=credential();if(historyPermissionLost||historyLoading||!context||context.role!=="student"||window.OB_ACCESS?.role!=="student"||!window.OB_ACCESS?.approved||c?.role!=="student"||!c.token||c.token!==lastToken)return;
 historyLoading=true;historyError=false;taskHistory=null;drawHistory();const token=c.token,epoch=historyEpoch;
 const response=await settled(()=>read("student","participation","portfolio"));
 if(epoch!==historyEpoch||credential()?.token!==token||lastToken!==token||window.OB_ACCESS?.role!=="student"||!window.OB_ACCESS?.approved||context?.role!=="student")return;
 historyLoading=false;if(response)taskHistory={...projectTaskHistory(response.classroom),checkedAt:new Date().toISOString()};else historyError=true;drawHistory(true);
}
function clearHistory(){historyEpoch++;taskHistory=null;historyLoading=false;historyError=false}
function teacherHTML(d){
 const pending=d.pendingCases!==null&&d.pendingAssignments!==null?d.pendingCases+d.pendingAssignments:null;
 const queueAll=(primary=false)=>btn(tr("همه کیس‌ها و تکالیف","All cases and assignments"),"openDashboardCaseQueue",'data-case-queue="all"',primary);
 const queue=Number.isInteger(d.pendingCases)&&d.pendingCases>0?btn(tr("بررسی ","Review ")+fa(d.pendingCases)+tr(" کیس در انتظار"," pending cases"),"openDashboardCaseQueue",'data-case-queue="submitted"',true)+queueAll():pending===0?btn(tr("مدیریت جلسات","Manage sessions"),"navigate",'data-page="sessions"',true)+queueAll():queueAll(true);
 const access=d.studentRequests!==null&&d.guestRequests!==null?d.studentRequests+d.guestRequests:null;
 return '<div class="hb-acad-next"><span class="hb-acad-kicker">'+tr("پیگیری کلاس","Class follow-up")+'</span><h3>'+(pending===null?tr("صف ارزیابی را مرور کنید","Review the assessment queue"):pending===0?tr("موردی در صف ارزیابی نیست","No items awaiting review"):fa(pending)+tr(" مورد در انتظار ارزیابی"," awaiting review"))+'</h3>'+queue+'</div>'+
 metrics([[tr("دانشجوی تأییدشده","Approved students"),fmt(d.approved)],[tr("کیس در انتظار ارزیابی","Cases awaiting review"),fmt(d.pendingCases)],[tr("تکلیف در انتظار","Assignments awaiting review"),fmt(d.pendingAssignments)],[tr("درخواست دسترسی","Access requests"),fmt(access)],[tr("مجوزهای معتبر مهمان","Valid guest permissions"),fmt(d.guests)],[tr("جلسه منتشرشده (محتوای فعلی)","Published sessions (current content)"),fmt(d.published)]])+
 '<details class="hb-acad-class-metrics"><summary>'+tr("شاخص‌های تکمیلی کلاس","Additional class metrics")+'</summary>'+metrics([[tr("دانشجوی دارای رویداد یادگیری در ۳۶۵ روز","Learners with activity in 365 days"),fmt(d.participating)],[tr("رکورد حضور تأییدشده","Approved attendance records"),fmt(d.attendance)],[tr("آزمون ثبت‌شده","Submitted quizzes"),fmt(d.quizAttempts)]])+'</details>'+
 '<a class="hb-acad-secondary-link" href="./participation.html?v=4">'+tr("مدیریت حضور، درخواست‌ها و پرونده‌ها ←","Manage attendance, requests and records →")+'</a>';
}
function draw(){
 const node=root();if(!node||!context||window.OB_ACCESS?.role!==context.role)return;
 node.lang=english()?"en":"fa";node.dir=english()?"ltr":"rtl";
 if(!snapshot){node.innerHTML='<div class="hb-acad-loading" role="status">'+tr("در حال دریافت داده‌های مجاز…","Loading authorized data…")+'</div>';return}
 let html=snapshot.role==="student"?studentHTML(snapshot):teacherHTML(snapshot);
 html+='<div class="hb-acad-footer"><small>'+(snapshot.partial?tr("برخی داده‌ها در دسترس نیستند؛ مقدار نامعلوم با — نشان داده شده است.","Some data is unavailable; unknown values are shown as —."):tr("آخرین خواندن از سامانه رسمی کلاس: ","Latest read from the official classroom service: ")+date(snapshot.checkedAt))+'</small><button type="button" data-hb-academic-retry class="btn secondary">'+tr("به‌روزرسانی","Refresh")+'</button></div>';
 const definitions=snapshot.role==="teacher"?[
 tr("دانشجو: تأییدشده، غیرفعال‌نشده و در فهرست بدون هویت‌های ادغام‌شده.","Approved students: approved, not disabled, in the non-merged roster."),
 tr("فعالیت یادگیری: شمار دانشجویان تأییدشده دارای دست‌کم یک رویداد در ۳۶۵ روز.","Learning activity: approved students with at least one event in 365 days."),
 tr("حضور تأییدشده: شمار رکوردهای تأییدشده در فهرست غیرادغام‌شده؛ نه تعداد دانشجویان یا افراد آنلاین.","Attendance: approved records for the non-merged roster; not online or unique students."),
 tr("آزمون ثبت‌شده: شمار ارسال‌های رسمی؛ کیس و تکلیف در انتظار: وضعیت ارسال‌شده برای ارزیابی، نه نسخه‌های تاریخچه.","Quiz: official submitted attempts; pending cases/assignments: submitted for review, not revision history."),
 tr("مجوزهای معتبر مهمان: تأییدشده، لغونشده و منقضی‌نشده. این عدد حضور آنلاین را نشان نمی‌دهد.","Valid guest permissions: approved, not revoked, and unexpired. Not an online-user count.")
 ]:[
 tr("جلسه دارای آزمون ثبت‌شده: یک‌بار به‌ازای هر جلسه با ارسال رسمی.","Sessions with submitted quiz: one per session with an official submission."),
 tr("حضور: شمار جلسات دارای رکورد حضور تأییدشده؛ نه تعداد ورود به اپ.","Attendance: distinct sessions with approved attendance, not app visits."),
 tr("مراجعه: شمار visitهای ثبت‌شده در ۳۶۵ روز؛ امتیاز تجربه ۲۰ به ازای هر جلسه آزمون رسمی و مستقل از نمره.","Visits: recorded visits in 365 days. XP is 20 per session with an official quiz, independent of grades."),
 tr("انتشار جلسه یا ثبت آزمون و حضور به معنای تکمیل یادگیری نیست.","Publication, quiz submission, and attendance do not imply learning completion.")
 ];
 html+='<details class="hb-acad-definitions"><summary>'+tr("راهنمای اعداد و منبع","Metric definitions and source")+'</summary><ul>'+definitions.map(t=>'<li>'+esc(t)+'</li>').join("")+'</ul><p>'+tr("منبع: خواندن مجاز از سامانه رسمی کلاس. — یعنی داده نامعلوم یا ناقص، نه صفر؛ با به‌روزرسانی دوباره خوانده می‌شود.","Source: authorized reads from the official classroom service. — means unknown or incomplete, not zero. Refresh reads again.")+'</p></details>';
 node.innerHTML=html;if(restoreRetry){restoreRetry=false;node.querySelector("[data-hb-academic-retry]")?.focus({preventScroll:true})}
}
function mount(role,sessions,force=false){
 const node=root(),c=credential();
 if(node&&bookmarkPermissionLost){node.innerHTML='<p role="alert">'+tr("نشست این دستگاه تغییر کرده است. برای ادامه، صفحه را دوباره باز کنید.","The account on this device has changed. Reopen this page to continue.")+'</p>';return}
 if(!node||!["student","teacher"].includes(role)||window.OB_ACCESS?.role!==role||!window.OB_ACCESS?.approved||c?.role!==role||!c.token)return;
 if(lastToken!==c.token||context?.role!==role){revision++;clearHistory();snapshot=null;loading=null;agenda=null;agendaLoading=false;lastToken=c.token;restoreRetry=false}
 context={role,sessions};draw();if(loading||snapshot&&!force)return;
 if(force){snapshot=null;agenda=null;restoreRetry=true;draw()}
 const token=c.token,rev=revision;
 loading=(role==="student"?studentOverview(sessions):teacherOverview(sessions)).then(d=>{if(rev===revision&&lastToken===token&&credential()?.token===token&&window.OB_ACCESS?.role===role){snapshot={...d,checkedAt:d.checkedAt||new Date().toISOString()};draw()}}).finally(()=>{if(rev===revision&&lastToken===token)loading=null});
}
window.addEventListener("hb-nav-bookmark-changed",()=>{if(context?.role!=="student"||bookmarkPermissionLost)return;const sessions=context.sessions;revision++;snapshot=null;loading=null;agenda=null;agendaLoading=false;if(root())mount("student",sessions)});
window.addEventListener("hb-nav-bookmark-invalidated",()=>{revision++;bookmarkPermissionLost=true;historyPermissionLost=true;clearHistory();snapshot=null;loading=null;agenda=null;agendaLoading=false;context=null;lastToken=null;const node=root();if(node)node.innerHTML='<p role="alert">'+tr("نشست این دستگاه تغییر کرده است. برای ادامه، صفحه را دوباره باز کنید.","The account on this device has changed. Reopen this page to continue.")+'</p>'});
window.addEventListener("storage",e=>{if((e.key===KEY||e.key===null)&&lastToken&&credential()?.token!==lastToken){historyPermissionLost=true;clearHistory();drawHistory()}});
function liveDashboard(role){const c=credential();return context?.role===role&&snapshot?.role===role&&window.OB_ACCESS?.role===role&&window.OB_ACCESS?.approved&&c?.role===role&&c.token&&c.token===lastToken&&!bookmarkPermissionLost}
const liveStudentFeedback=()=>liveDashboard("student");
const canOpenQueue=mode=>Boolean(liveDashboard("teacher")&&(mode==="all"||mode==="submitted"&&Number.isInteger(snapshot.pendingCases)&&snapshot.pendingCases>0));
function syncFeedbackDisclosure(){const node=root(),outer=node?.querySelector("#hbAcadLatestAssessment"),button=node?.querySelector("[data-hb-feedback-open]");if(button)button.setAttribute("aria-expanded",String(Boolean(outer?.open&&outer.querySelector(".hb-acad-feedback[open]")&&liveStudentFeedback())))}
function openFeedback(){if(!liveStudentFeedback())return;const outer=root()?.querySelector("#hbAcadLatestAssessment"),feedback=outer?.querySelector(".hb-acad-feedback");if(!feedback)return;outer.open=true;feedback.open=true;syncFeedbackDisclosure();const summary=feedback.querySelector("summary");summary?.focus({preventScroll:true});summary?.scrollIntoView({block:"start"})}
document.addEventListener("toggle",e=>{if(e.target?.matches?.(".hb-acad-agenda")&&e.target.open)loadAgenda();if(e.target?.matches?.("#hbAcadLatestAssessment,.hb-acad-feedback"))syncFeedbackDisclosure()},true);
document.addEventListener("click",e=>{if(e.target.closest?.("[data-hb-feedback-open]"))openFeedback();if(e.target.closest?.("[data-history-refresh]"))loadHistory();if(e.target.closest?.("[data-agenda-refresh]"))loadAgenda(true);if(e.target.closest?.("[data-classroom-locale]")&&context)draw();if(e.target.closest?.("[data-hb-academic-retry]")&&context)mount(context.role,context.sessions,true)});
window.HB_ACADEMIC_DASH={mount,canOpenQueue};
})();
