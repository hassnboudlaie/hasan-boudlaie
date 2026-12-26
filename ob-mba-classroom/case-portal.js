/* Allameh MBA — server-backed case submissions & instructor assessments.
   Device-local workbook is the draft; only explicit "Submit" sends data to Supabase.
   Private submissions/grades are accessible only through server-checked student/teacher tokens. */
(()=>{
"use strict";
const API="https://hxcjkewlaniahvuqwwbb.supabase.co/functions/v1/mba-ob-attendance";
const KEY="mba-ob-classroom-attendance-identity-v1";
const fields=["problem","evidence","levels","explain","intervention","measurement"];
const errorNames={case_deadline_passed:"مهلت ثبت کیس این جلسه به پایان رسیده است.",approval_required:"عضویت شما هنوز تأیید نشده است.",case_already_submitted:"این تکلیف قبلاً ارسال شده است.",
 incomplete_case_narrative:"روایت مستقل را در یک پاراگراف (حداقل ۸۰ نویسه) بنویسید.",
 incomplete_case_answer:"یکی از شش بخش تحلیل ناقص است.",invalid_case_answers:"پاسخ‌ها را در هر شش بخش کامل کنید.",
 invalid_case_review:"نمره یا توضیح ارزیابی معتبر نیست.",session_expired:"دوباره وارد حساب خود شوید.",
 case_submission_failed:"ثبت پاسخ در سرور انجام نشد.",case_review_failed:"ثبت نمره انجام نشد.",
 network_error:"ارتباط با سرور برقرار نشد. پس از اتصال دوباره اقدام کنید."};
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const date=v=>v?new Intl.DateTimeFormat("fa-IR",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Tehran"}).format(new Date(v)):"—";
const digit=n=>Number(n).toLocaleString("fa-IR",{maximumFractionDigits:1});
const caseSession=id=>Number(id)>=30?Math.floor(Number(id)/10):Number(id);
const caseNo=id=>Number(id)>=30?Number(id)%10+1:1;
const caseKey=(session,no)=>Number(no)>1?Number(session)*10+Number(no)-1:Number(session);
let my=new Map(),teacherItems=[],teacherSession=0,teacherBusy=false,teacherState="idle",teacherEpoch=0,teacherToken=null,teacherLoadedSession=null,teacherError="",teacherFilter="all",teacherSearch="";
const teacherExports=new Set();
const teacherScope=()=>{const c=credential();return window.OB_ACCESS?.approved===true&&window.OB_ACCESS.role==="teacher"&&c?.role==="teacher"&&c.token?c.token:null};
function clearTeacher(){teacherEpoch++;teacherToken=null;teacherLoadedSession=null;teacherItems=[];teacherBusy=false;teacherState="idle";teacherError="";teacherFilter="all";teacherSearch="";teacherSession=0;for(const url of teacherExports)URL.revokeObjectURL(url);teacherExports.clear();const root=document.querySelector("#caseTeacherRoot");if(root)root.replaceChildren();const search=document.querySelector("#caseWorkSearch");if(search)search.value="";const filter=document.querySelector("#caseWorkStatus");if(filter)filter.value="all"}
if(typeof window!=="undefined"&&window.addEventListener){window.addEventListener("storage",e=>{if((e.key===KEY||e.key===null)&&teacherToken&&teacherScope()!==teacherToken)clearTeacher()});window.addEventListener("pageshow",()=>{if(teacherToken&&teacherScope()!==teacherToken)clearTeacher()});}

function credential(){
 try{return JSON.parse(localStorage.getItem(KEY)||"null")}catch{return null}
}
async function request(action,extra={}){
 const user=credential();
 if(!user?.token)throw Error("session_expired");
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),18000);
 try{
  const resp=await fetch(API,{method:"POST",mode:"cors",cache:"no-store",
   headers:{"Content-Type":"application/json"},body:JSON.stringify({action,token:user.token,...extra}),signal:controller.signal});
  const obj=await resp.json();
  if(!resp.ok||obj.ok===false)throw Error(obj.error||"server_error");
  return obj;
 }catch(e){
  if(e?.name==="AbortError"||e instanceof TypeError)throw Error("network_error");
  throw e;
 }finally{clearTimeout(timer)}
}
const explain=e=>errorNames[e?.message]||"خطا در ارتباط با سامانه. دوباره تلاش کنید.";
function statusHTML(lesson){
  if(window.OB_ACCESS?.role==="guest")return '<p class="case-hint">'+studentSpan("guestHint")+'</p>';
 const state=my.get(lesson);
 if(!state)return '<p class="case-network-status" role="status">'+studentSpan("loading")+'</p>';
 const rec=state.submission;
 if(!rec)return '<span class="case-status-pill">'+studentSpan("draft")+'</span><p class="case-hint">'+studentSpan("submitHint")+'</p><button type="button" class="case-submit-btn" data-action="submitCase">'+studentSpan("submit")+'</button>';
 const history=(state.history||[]).map(h=>'<li><strong>'+esc(h.decision==="reviewed"?"ارزیابی شده":"نیازمند اصلاح")+'</strong> · '+date(h.reviewed_at)+(h.score!==null?' · '+digit(h.score)+' از ۲۰':"")+'<p>'+esc(h.feedback)+'</p></li>').join("");
 const common='<span class="case-status-pill '+(rec.status==="reviewed"?"approved":rec.status==="revision_requested"?"revision":"pending")+'">'+studentSpan(rec.status==="reviewed"?"reviewed":rec.status==="revision_requested"?"revision_requested":"submitted")+'</span><p class="case-hint">'+studentSpan("logged")+''+date(rec.submitted_at)+'</p>';
 const feedback=rec.feedback?'<div class="case-feedback"><strong>'+studentSpan("feedback")+'</strong><p>'+esc(rec.feedback)+'</p>'+(rec.score!==null?'<strong>نمره: '+digit(rec.score)+' از ۲۰</strong>':"")+'</div>':"";
 const emailUrl="https://mail.google.com/mail/?view=cm&fs=1&to="+encodeURIComponent("hasanboudlaie@gmail.com")+"&su="+encodeURIComponent("تحلیل شش‌مرحله‌ای رفتار سازمانی — جلسه "+caseSession(lesson)+" — کیس "+caseNo(lesson))+"&body="+encodeURIComponent("استاد محترم،\\nتحلیل شش‌مرحله‌ای این جلسه در سامانه ثبت شد.\\nشناسه ثبت: "+rec.id+"\\nدر صورت نیاز، فایل Word یا PDF دریافت‌شده را به ایمیل پیوست کرده و سپس Send را بزنید.");
 const email='<div class="case-email-followup"><strong>ارسال رسید به استاد</strong><p>تحلیل شما قبلاً در سامانه خصوصی استاد ثبت شده است. برای ارسال نسخه فایل، ابتدا Word/PDF را دریافت کنید، سپس پیش‌نویس Gmail را باز کنید، فایل را پیوست کنید و خودتان Send را بزنید.</p><a class="case-submit-btn case-email-link" href="'+esc(emailUrl)+'" target="_blank" rel="noopener noreferrer">ارسال رسید در Gmail استاد</a></div>';
 const session=caseSession(lesson),source=window.OB_MOTIVATION_SESSIONS?.[session]||window.OB_COURSE_CONTENT?.sessions?.find(s=>Number(s.id)===Number(session));
 const published=source?.published===true;
 const reflection=window.OB_ACCESS?.approved&&window.OB_ACCESS?.role==="student"?window.HB_ACADEMIC_GUIDE?.caseReview({sessionId:caseSession(lesson),published,role:"student",status:rec.status,feedbackVisible:Boolean(rec.feedback)})||"":"";
 return common+feedback+reflection+(rec.status==="revision_requested"?'<p class="case-hint">'+studentSpan("revisionHint")+'</p><button type="button" class="case-submit-btn" data-action="submitCase">'+studentSpan("revisionSubmit")+'</button>':"")+(history?'<details class="case-history"><summary>'+studentSpan("history")+'</summary><ol>'+history+'</ol></details>':"");
}
function submittedReport(lesson){const rec=my.get(Number(lesson))?.submission;return rec&&rec.status!=="revision_requested"&&rec.answers?rec:null}
function syncSubmitButton(lesson){
 const target=document.getElementById("caseSubmitStatus"),btn=target?.querySelector('[data-action="submitCase"]');
 const fieldsNode=document.getElementById("caseQuestionFields");
 if(!fieldsNode||!target||Number(target.dataset.session)!==Number(lesson))return;
 const complete=fields.every(key=>{const picked=Array.from(fieldsNode.querySelectorAll('input[data-guided-key="case-'+key+'"]:checked')).map(el=>el.value);return window.OB_CASE_SELECTIONS.valid(lesson,key,picked.join("\n"))});
 const narrative=document.getElementById("caseNarrative"),readyToSubmit=complete&&String(narrative?.value||"").trim().length>=80;
 if(btn){btn.disabled=!readyToSubmit;btn.setAttribute("aria-disabled",String(!readyToSubmit))}
 const testBtn=target.querySelector('[data-action="confirmCasePreview"]');if(testBtn)testBtn.disabled=!readyToSubmit;
 const ready=document.querySelector("#caseIntegratedReport [data-case-complete]");
 const reportComplete=ready?.dataset.caseComplete==="true";
 document.querySelectorAll(".case-result .gr-report-actions button").forEach(el=>{el.disabled=!reportComplete;el.setAttribute("aria-disabled",String(!reportComplete))});
}
function drawStudent(lesson){
 const target=document.getElementById("caseSubmitStatus");
 if(target&&Number(target.dataset.session)===lesson){target.innerHTML=statusHTML(lesson);syncStudentLocale()}
 const report=document.getElementById("caseIntegratedReport"),rec=submittedReport(lesson);
 if(report&&Number(report.dataset.session)===lesson&&rec&&window.OB_CASE_EXPORT){
  const narrative=document.getElementById("caseNarrative");if(narrative){narrative.value=rec.answers?.narrative||"";narrative.readOnly=true;narrative.placeholder="در نسخه قبلی سامانه روایت مستقل دریافت نشده است."; }
  const enrichment=window.OB_EXTRA_CASES?.[lesson]||window.OB_LESSON_ENRICHMENT?.sessions?.find(x=>x.id===lesson);
  if(enrichment)report.innerHTML=window.OB_CASE_EXPORT.inlineReport(window.OB_CASE_EXPORT.build(lesson,enrichment,{},rec));
  const fieldset=document.getElementById("caseQuestionFields");
  if(fieldset){
   fieldset.disabled=true;
   for(const key of fields){const raw=String(rec.answers?.[key]||""),sep="\n\nتوضیح تکمیلی: ",idx=raw.indexOf(sep),v=idx<0?raw:raw.slice(0,idx);
    fieldset.querySelectorAll('input[data-guided-key="case-'+key+'"]').forEach(el=>{el.checked=v.split("\n").includes(el.value)});
    const note=fieldset.querySelector('textarea[data-guided-key="case-'+key+'-note"]');if(note)note.value=idx<0?"":raw.slice(idx+sep.length);
   }
  }
 }
 syncSubmitButton(lesson);
}
async function refreshStudent(lesson,force=false){
  if(window.OB_ACCESS?.role==="guest"){drawStudent(Number(lesson));return;}
 if(window.OB_ACCESS?.role!=="student"||!window.OB_ACCESS?.approved)return;
 if(!window.OB_CASE_CHOICES?.[Number(lesson)])return;
 if(!force&&my.has(lesson)){drawStudent(lesson);return}
 try{const response=await request("caseMy",{session:caseSession(lesson),case_no:caseNo(lesson)});my.set(Number(lesson),response);drawStudent(Number(lesson))}
 catch(e){const elem=document.querySelector("#caseSubmitStatus");if(elem&&Number(elem.dataset.session)===Number(lesson))elem.innerHTML='<p role="alert">'+esc(explain(e))+'</p><button type="button" class="btn secondary" data-case-retry>'+studentSpan("retry")+'</button>'}
}
async function submitCase(lesson,work){
  if(window.OB_ACCESS?.role!=="student")return false;
 const node=document.getElementById("caseSubmitStatus");
 const values={};
 for(const key of fields){
  const value=String(work?.guidedAnswers?.["case-"+key]||"").trim();
  if(value.length<8){if(node)node.innerHTML='<p class="case-error">شش بخش چارچوب را کامل کنید؛ بخش «'+esc(key)+'» هنوز پاسخ کافی ندارد.</p>';return false}
  if(window.OB_CASE_CHOICES?.[Number(lesson)]?.steps){
   if(!window.OB_CASE_SELECTIONS.valid(lesson,key,value)){if(node)node.innerHTML='<p class="case-error">گام اول یک پاسخ و پنج گام بعدی یک یا دو پاسخ معتبر نیاز دارند.</p>';return false}
   const note=String(work?.guidedAnswers?.["case-"+key+"-note"]||"").trim().slice(0,1000);
   values[key]=value+(note?"\n\nتوضیح تکمیلی: "+note:"");
  }else values[key]=value;
 }
 const narrative=String(work?.guidedAnswers?.["case-narrative"]||"").trim().replace(/\s+/g," ");
 if(narrative.length<80||narrative.length>3500){if(node)node.insertAdjacentHTML("afterbegin",'<p class="case-error">روایت مستقل را در یک پاراگراف، حداقل ۸۰ نویسه بنویسید.</p>');return false}
 values.narrative=narrative;
 if(!confirm("آیا پاسخ‌ها و روایت مستقل خود را برای استاد ارسال می‌کنید؟"))return false;
 if(node){node.innerHTML='<p class="case-network-status" role="status">'+studentSpan("sending")+'</p>'}
 try{
  await request("caseSubmit",{session:caseSession(lesson),case_no:caseNo(lesson),answers:values});
  await refreshStudent(lesson,true);return true;
 }catch(e){
  if(node){node.innerHTML='<p class="case-error" role="alert">'+esc(explain(e))+'</p><button type="button" class="case-submit-btn" data-action="submitCase">'+studentSpan("tryAgain")+'</button>';syncSubmitButton(lesson)}
  return false;
 }
}
const teacherLocale=()=>typeof document!=="undefined"&&document.documentElement?.dataset?.obDisplayLocale==="en"?"en":"fa";
const tw=(fa,en)=>teacherLocale()==="en"?en:fa;
const uiLabels={title:["ارزیابی تحلیل کیس‌ها","Case assessment"],subtitle:["ثبت رسمی تکلیف و نمره هر دانشجو","Official submissions and assessment"],lesson:["جلسه","Session"],allLessons:["همه جلسات","All sessions"],refresh:["تازه‌سازی","Refresh"],export:["خروجی CSV همهٔ پاسخ‌های دامنه","Export all loaded responses (CSV)"],status:["وضعیت","Status"],all:["همه وضعیت‌ها","All statuses"],submitted:["در انتظار بررسی","Pending review"],reviewed:["ارزیابی‌شده","Reviewed"],revision_requested:["در انتظار اصلاح","Revision requested"],unknown:["نامشخص","Unknown"],search:["جست‌وجو در پاسخ‌ها","Search responses"],clear:["پاک کردن فیلترها","Clear filters"],reviewHeading:["ارزیابی مدرس","Instructor assessment"],reviewDecision:["نتیجه","Review action"],recordGrade:["ثبت نمره","Record grade"],requestRevision:["درخواست اصلاح","Request revision"],gradeOut20:["نمره از ۲۰","Grade out of 20"],feedbackLabel:["بازخورد استاد","Instructor feedback"],saveReview:["ثبت در سوابق","Save assessment"],reviewHistory:["سوابق قبلی این دانشجو","Previous assessments for this student"]};
const tLabel=id=>tw(...uiLabels[id]);
const studentUi={guestHint:["حالت بازدید مهمان: این بخش برای آشنایی با فرایند تحلیل کیس قابل مشاهده است. ارسال رسمی تکلیف، بازخورد خصوصی و نمره‌دهی مخصوص دانشجویان تأییدشده است.","Guest preview: this area illustrates the case analysis workflow. Official submissions, private feedback and grading are limited to approved students."],loading:["در حال بررسی وضعیت تکلیف…","Checking submission status…"],draft:["پیش‌نویس · ارسال‌نشده","Draft · not submitted"],submitHint:["پس از تکمیل شش مرحله و روایت مستقل، تکلیف را برای ارزیابی مدرس ارسال کنید.","Complete the six stages and your independent narrative before submitting for assessment."],submit:["تأیید روایت و ارسال برای استاد","Confirm narrative and submit for assessment"],reviewed:["ارزیابی‌شده","Reviewed"],revision_requested:["نیازمند اصلاح","Revision requested"],submitted:["ارسال‌شده · در انتظار ارزیابی","Submitted · awaiting review"],logged:["ثبت در سرور: ","Recorded on server: "],feedback:["بازخورد مدرس","Instructor feedback"],revisionHint:["شش پاسخ را اصلاح کنید و نسخه جدید را بفرستید.","Revise the six answers and submit the new version."],revisionSubmit:["ارسال نسخه اصلاح‌شده","Submit revised version"],history:["سوابق ارزیابی","Assessment history"],retry:["تلاش مجدد برای دریافت وضعیت","Retry reading status"],sending:["در حال ارسال پاسخ به سرور…","Submitting response to server…"],tryAgain:["تلاش مجدد","Retry"]};
const su=k=>tw(...studentUi[k]);const studentSpan=k=>'<span data-case-student-ui="'+k+'" lang="'+teacherLocale()+'" dir="'+(teacherLocale()==="en"?"ltr":"rtl")+'">'+su(k)+'</span>';
function syncStudentLocale(){const root=document.querySelector("#caseSubmitStatus");if(!root)return;root.querySelectorAll("[data-case-student-ui]").forEach(el=>{const k=el.dataset.caseStudentUi;if(!studentUi[k])return;el.lang=teacherLocale();el.dir=teacherLocale()==="en"?"ltr":"rtl";el.textContent=su(k)})}

const teacherHTML=()=>'<section class="page case-review-page"><div class="page-head"><div><h2 data-case-ui="title">'+tLabel("title")+'</h2><p data-case-ui="subtitle">'+tLabel("subtitle")+'</p></div></div><div class="case-teacher-toolbar"><div class="case-work-field"><label for="caseLessonSelect" data-case-ui="lesson">'+tLabel("lesson")+'</label><select id="caseLessonSelect"><option value="0" data-case-ui="allLessons">'+tLabel("allLessons")+'</option>'+[1,2,3,4,5].map(n=>'<option value="'+n+'" data-case-session="'+n+'">'+tLabel("lesson")+' '+new Intl.NumberFormat(teacherLocale()==="en"?"en":"fa-IR").format(n)+'</option>').join("")+'</select></div><button type="button" class="btn secondary" data-case-action="refresh" data-case-ui="refresh">'+tLabel("refresh")+'</button><button type="button" class="btn secondary" data-case-action="download" data-case-ui="export" aria-describedby="caseCsvStatus">'+tLabel("export")+'</button><p class="case-work-notice" id="caseCsvStatus" role="status"></p></div><div class="case-worklist-filters"><div class="case-work-field"><label for="caseWorkStatus" data-case-ui="status">'+tLabel("status")+'</label><select id="caseWorkStatus" aria-controls="caseTeacherRoot">'+["all","submitted","reviewed","revision_requested","unknown"].map(v=>'<option value="'+v+'" data-case-ui="'+v+'">'+tLabel(v)+'</option>').join("")+'</select></div><div class="case-work-field"><label for="caseWorkSearch" data-case-ui="search">'+tLabel("search")+'</label><input id="caseWorkSearch" type="search" autocomplete="off" spellcheck="false" maxlength="120" aria-controls="caseTeacherRoot" placeholder="'+tw("نام، کد یا عنوان","Name, ID or title")+'"></div><button type="button" class="btn secondary" data-case-action="clearFilters" data-case-ui="clear">'+tLabel("clear")+'</button></div><div id="caseWorkStats" class="case-work-stats" aria-label="'+tw("شمار پاسخ‌های دریافت‌شده","Retrieved response counts")+'"></div><p id="caseWorkResult" class="case-work-result" role="status">'+tw("در حال دریافت تکالیف…","Loading submissions…")+'</p><div id="caseTeacherRoot" class="case-review-list" aria-busy="true"><p class="case-network-status" role="status">'+tw("در حال دریافت تکالیف…","Loading submissions…")+'</p></div></section>';
function syncTeacherLocale(){
 const page=document.querySelector(".case-review-page");if(!page)return;
 page.lang=teacherLocale();page.dir=teacherLocale()==="en"?"ltr":"rtl";
 page.querySelectorAll("[data-case-ui]").forEach(el=>{if(uiLabels[el.dataset.caseUi])el.textContent=tLabel(el.dataset.caseUi)});
 const nf=new Intl.NumberFormat(teacherLocale()==="en"?"en":"fa-IR");
 page.querySelectorAll("[data-case-session]").forEach(el=>el.textContent=tLabel("lesson")+" "+nf.format(Number(el.dataset.caseSession)));
 page.querySelectorAll(".case-review-form input[name=score]").forEach(el=>{el.placeholder=tw("۰ تا ۲۰","0 to 20")});
 const search=page.querySelector("#caseWorkSearch");if(search)search.placeholder=tw("نام، کد یا عنوان","Name, ID or title");
 const stats=page.querySelector("#caseWorkStats");if(stats)stats.setAttribute("aria-label",tw("شمار پاسخ‌های دریافت‌شده","Retrieved response counts"));
 page.querySelectorAll("[data-case-row-status]").forEach(el=>el.textContent=tLabel(el.dataset.caseRowStatus));
 applyTeacherFilters();
}
function teacherStatus(x){return ["submitted","reviewed","revision_requested"].includes(x?.status)?x.status:"unknown"}
const normalizeSearch=v=>String(v??"").normalize("NFKC").replace(/[يى]/g,"ی").replace(/ك/g,"ک").replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776)).replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/\u200c/g," ").replace(/\s+/g," ").trim().toLowerCase();
const matchesSearch=(x,q)=>!q||[x.student_name,x.student_number,x.case_title].some(v=>normalizeSearch(v).includes(q));
function applyTeacherFilters(){
 const target=document.querySelector("#caseTeacherRoot"),stats=document.querySelector("#caseWorkStats"),result=document.querySelector("#caseWorkResult");
 if(!target||!stats||!result)return;
 const loaded=teacherState==="ready"&&teacherLoadedSession===teacherSession&&teacherToken&&teacherScope()===teacherToken,nf=new Intl.NumberFormat(teacherLocale()==="en"?"en":"fa-IR");
 const items=loaded?teacherItems:[],counts=[["all",tw("کل پاسخ‌ها","All responses"),items.length],["submitted",tLabel("submitted"),items.filter(x=>teacherStatus(x)==="submitted").length],["reviewed",tLabel("reviewed"),items.filter(x=>teacherStatus(x)==="reviewed").length],["revision_requested",tLabel("revision_requested"),items.filter(x=>teacherStatus(x)==="revision_requested").length],["unknown",tLabel("unknown"),items.filter(x=>teacherStatus(x)==="unknown").length]];
 stats.innerHTML=counts.filter(([key,,n])=>key!=="unknown"||!loaded||n>0).map(([key,label,n])=>'<div class="case-work-metric"><span>'+esc(label)+'</span><strong>'+ (loaded?nf.format(n):"—")+'</strong></div>').join("");
 if(!loaded){result.textContent=teacherBusy?tw("در حال دریافت پاسخ‌های این دامنه…","Loading responses for this scope…"):tw("داده معتبر برای این دامنه در دسترس نیست.","Verified data is unavailable for this scope.");return}
 const q=normalizeSearch(teacherSearch),visible=new Set(items.filter(x=>(teacherFilter==="all"||teacherStatus(x)===teacherFilter)&&matchesSearch(x,q)).map(x=>String(x.id)));
 for(const node of target.querySelectorAll(".case-student-record[data-submission]"))node.hidden=!visible.has(node.dataset.submission);
 const empty=target.querySelector("#caseFilterEmpty");if(empty){empty.hidden=visible.size!==0||items.length===0;empty.textContent=tw("پاسخی با این فیلترها پیدا نشد. فیلترها را پاک کنید.","No responses match these filters. Clear the filters.")}
 result.textContent=items.length?tw("نمایش ","Showing ")+nf.format(visible.size)+tw(" از "," of ")+nf.format(items.length)+tw(" پاسخ در دامنه انتخاب‌شده."," responses in the selected scope."):tw("در این دامنه پاسخی ثبت نشده است.","No responses are recorded in this scope.");
}
function dirtyTeacherReview(){return Array.from(document.querySelectorAll("form[data-case-review] input,form[data-case-review] select,form[data-case-review] textarea")).some(el=>el.tagName==="SELECT"?el.selectedIndex!==Array.from(el.options).findIndex(o=>o.defaultSelected)&&!(el.selectedIndex===0&&!Array.from(el.options).some(o=>o.defaultSelected)):el.value!==el.defaultValue)}
function confirmTeacherReload(){return !dirtyTeacherReview()||confirm(tw("تغییر جلسه یا تازه‌سازی، ارزیابی ثبت‌نشده این نما را کنار می‌گذارد. ادامه می‌دهید؟","Changing or refreshing the session discards unsaved assessment edits in this view. Continue?"))}
const frameworkFor=id=>(window.OB_LESSON_ENRICHMENT?.sessions||[]).find(s=>s.id===id)?.caseFramework?.steps||[];
const studentFields=item=>{
 const steps=frameworkFor(item.session_no);
 const key=caseKey(item.session_no,item.case_no||1),enrichment=window.OB_EXTRA_CASES?.[key]||window.OB_LESSON_ENRICHMENT?.sessions?.find(s=>s.id===key);const exp=window.OB_CASE_EXPORT;
 const source=String(item.answers?._source_pdf?.url||"");
 const archive=/^https:\/\/drive\.google\.com\/file\/d\/[A-Za-z0-9_-]+\/view(?:\?[^\s]*)?$/.test(source)?'<p><a href="'+esc(source)+'" target="_blank" rel="noopener noreferrer">مشاهده فایل اصلی دریافتی (PDF)</a></p>':"";
 return (enrichment&&exp?exp.reportHTML(exp.build(key,enrichment,{},item)):"")+archive;
};
function drawTeacher(){
 const target=document.querySelector("#caseTeacherRoot");if(!target)return;
 target.setAttribute("aria-busy",String(teacherBusy));
 if(teacherBusy){target.innerHTML='<p class="case-network-status" role="status">'+tw("در حال دریافت تکالیف…","Loading submissions…")+'</p>';applyTeacherFilters();return}
 if(teacherState!=="ready"||teacherLoadedSession!==teacherSession||teacherScope()!==teacherToken){target.innerHTML='<div class="card"><p class="case-error" role="alert">'+esc(teacherError||tw("داده معتبر در دسترس نیست.","Verified data is unavailable."))+'</p><button type="button" class="btn secondary" data-case-action="refresh">'+tw("تلاش مجدد","Retry")+'</button></div>';applyTeacherFilters();return}
 const rows=teacherItems;
 if(!rows.length){target.innerHTML='<div class="card"><h3>'+tw("هنوز تکلیفی ارسال نشده است.","No submissions are recorded.")+'</h3></div>';applyTeacherFilters();return}
 const entries=rows.map(x=>{
  const status=teacherStatus(x),label=tLabel(status);
  return '<details class="case-student-record" data-submission="'+esc(x.id)+'"><summary><span><strong>'+esc(x.student_name)+'</strong><small>کد دانشجویی: '+esc(x.student_number||"—")+' · جلسه '+x.session_no+' · کیس '+digit(x.case_no||1)+' · '+esc(x.case_title||"")+' · نسخه '+x.revision_no+'</small></span><span class="case-grade-chip"><span data-case-row-status="'+status+'">'+esc(label)+'</span>'+(x.score!=null&&Number.isFinite(Number(x.score))?" · "+digit(x.score)+"/۲۰":"")+'</span></summary><div class="case-student-record-inner"><p class="case-submission-date">ارسال: '+date(x.submitted_at)+'</p>'+studentFields(x)+
  '<form class="case-review-form" data-case-review="'+esc(x.id)+'"><h4 data-case-ui="reviewHeading">'+tLabel("reviewHeading")+'</h4><label><span data-case-ui="reviewDecision">'+tLabel("reviewDecision")+'</span><select name="decision" required><option value="reviewed" data-case-ui="recordGrade">'+tLabel("recordGrade")+'</option><option value="revision_requested" data-case-ui="requestRevision">'+tLabel("requestRevision")+'</option></select></label><label><span data-case-ui="gradeOut20">'+tLabel("gradeOut20")+'</span><input type="number" name="score" min="0" max="20" step="0.5" value="'+(x.score??"")+'" placeholder="۰ تا ۲۰" required></label><label><span data-case-ui="feedbackLabel">'+tLabel("feedbackLabel")+'</span><textarea name="feedback" rows="4" minlength="8" maxlength="3000" required>'+esc(x.feedback||"")+'</textarea></label><button type="submit" class="btn gold" data-case-ui="saveReview">'+tLabel("saveReview")+'</button></form><button class="case-history-btn" data-case-action="history" data-id="'+esc(x.id)+'" type="button" data-case-ui="reviewHistory">'+tLabel("reviewHistory")+'</button><div id="caseHistory-'+esc(x.id)+'" class="case-history-content"></div></div></details>';
 }).join("");
 target.innerHTML=entries+'<p id="caseFilterEmpty" class="card" hidden></p>';applyTeacherFilters();
}
async function refreshTeacher(lesson=teacherSession){
 const token=teacherScope();if(!token)return;
 if(teacherToken&&teacherToken!==token)clearTeacher();
 teacherToken=token;const epoch=++teacherEpoch;if(lesson!==teacherSession){teacherFilter="all";teacherSearch=""}teacherSession=lesson;teacherLoadedSession=null;teacherItems=[];teacherBusy=true;teacherState="loading";teacherError="";
 const csvStatus=document.querySelector("#caseCsvStatus");if(csvStatus)csvStatus.textContent="";
 const filter=document.querySelector("#caseLessonSelect");if(filter)filter.value=String(teacherSession);
 const status=document.querySelector("#caseWorkStatus");if(status)status.value=teacherFilter;
 const search=document.querySelector("#caseWorkSearch");if(search)search.value=teacherSearch;
 drawTeacher();syncTeacherLocale();
 try{
  const data=await request("caseList",{session:lesson});
  if(epoch!==teacherEpoch||teacherScope()!==token)return;
  if(!Array.isArray(data.submissions)||data.submissions.some(x=>!x||x.id==null||!Number.isInteger(Number(x.session_no))||Number(x.session_no)<1||Number(x.session_no)>16||lesson>0&&Number(x.session_no)!==lesson)||new Set(data.submissions.map(x=>String(x.id))).size!==data.submissions.length)throw Error("server_error");
  teacherItems=data.submissions;teacherLoadedSession=lesson;teacherState="ready";
 }catch(e){if(epoch!==teacherEpoch||teacherScope()!==token)return;teacherItems=[];teacherLoadedSession=null;teacherState="error";teacherError=explain(e)}
 teacherBusy=false;drawTeacher();syncTeacherLocale();
}
function csv(){
 const notice=document.querySelector("#caseCsvStatus");
 if(teacherState!=="ready"||teacherLoadedSession!==teacherSession||teacherBusy||!teacherToken||teacherScope()!==teacherToken){if(notice)notice.textContent=tw("خروجی فقط پس از دریافت موفق همین دامنه در دسترس است.","Export is available only after this scope loads successfully.");return}
 if(notice)notice.textContent=tw("خروجی همه پاسخ‌های دریافت‌شده، بدون فیلتر وضعیت یا جست‌وجو.","Exporting all retrieved responses, without status or search filters.");
 const cols=[["جلسه","شماره کیس","عنوان کیس","نام","کد دانشجویی","نسخه","وضعیت","نمره از ۲۰","تاریخ ارسال","بازخورد مدرس","تعریف مسئله","شواهد و فرضیه‌ها","مفاهیم/سطوح","تبیین","مداخله","سنجش","روایت مستقل"]];
 const clean=x=>{let v=String(x??"");if(/^[=+\-@\t\r]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
 for(const x of teacherItems)cols.push([x.session_no,x.case_no||1,x.case_title||"",x.student_name,x.student_number,x.revision_no,x.status,x.score??"",x.submitted_at,x.feedback||"",...fields.map(k=>x.answers?.[k]||""),x.answers?.narrative||""]);
 const uri=URL.createObjectURL(new Blob(["\ufeff"+cols.map(r=>r.map(clean).join(",")).join("\r\n")],{type:"text/csv;charset=utf-8"}));
 const el=document.createElement("a");el.href=uri;el.download="MBA-OB-Case-Reviews-"+(teacherSession||"all")+".csv";el.click();
 teacherExports.add(uri);setTimeout(()=>{URL.revokeObjectURL(uri);teacherExports.delete(uri)},3000);
}
document.addEventListener("change",e=>{
 const el=e.target;if(el?.id==="caseLessonSelect"){if(teacherScope()&&confirmTeacherReload())refreshTeacher(Number(el.value)||0);else el.value=String(teacherSession)}
 if(el?.id==="caseWorkStatus"){teacherFilter=["all","submitted","reviewed","revision_requested","unknown"].includes(el.value)?el.value:"all";applyTeacherFilters()}
 if(el?.matches?.(".case-review-form select[name=decision]")){
  const input=el.closest("form")?.querySelector('input[name=score]');
  if(input){input.disabled=el.value==="revision_requested";input.required=el.value==="reviewed";}
 }
});
document.addEventListener("input",e=>{if(e.target?.id==="caseWorkSearch"){teacherSearch=String(e.target.value||"").slice(0,120);applyTeacherFilters()}});
document.addEventListener("click",e=>{if(e.target.closest?.("[data-classroom-locale]"))queueMicrotask(()=>{syncTeacherLocale();syncStudentLocale()})});
document.addEventListener("submit",async e=>{
 const form=e.target.closest?.("form[data-case-review]");if(!form)return;
 e.preventDefault();if(!teacherToken||teacherScope()!==teacherToken||teacherState!=="ready"||teacherLoadedSession!==teacherSession)return;const epochToken=teacherToken;
 const data=new FormData(form),id=form.dataset.caseReview,decision=String(data.get("decision")||""),feedback=String(data.get("feedback")||"").trim();
 if(!teacherItems.some(x=>String(x.id)===id))return;
 const rawScore=String(data.get("score")??"").trim(),score=decision==="reviewed"?Number(rawScore):null,btn=form.querySelector("button[type=submit]");
 if(decision==="reviewed"&&(!rawScore||!Number.isFinite(score)||score<0||score>20)){alert("نمره را بین ۰ تا ۲۰ وارد کنید.");return}
 if(btn)btn.disabled=true;
 try{
  await request("caseReview",{submission_id:id,decision,score,feedback});
  if(teacherScope()===epochToken)await refreshTeacher(teacherSession);
 }catch(err){if(teacherScope()===epochToken){alert(explain(err));if(btn)btn.disabled=false}}
});
document.addEventListener("click",async e=>{
 const btn=e.target.closest?.("[data-case-action]");if(!btn)return;
 const action=btn.dataset.caseAction;
 if(action==="refresh"&&teacherScope()&&confirmTeacherReload())refreshTeacher(teacherSession);
 if(action==="download")csv();
 if(action==="clearFilters"){teacherFilter="all";teacherSearch="";const f=document.querySelector("#caseWorkStatus"),q=document.querySelector("#caseWorkSearch");if(f)f.value="all";if(q){q.value="";q.focus()}applyTeacherFilters()}
 if(action==="history"){
  const token=teacherScope();if(!token||token!==teacherToken||teacherState!=="ready"||teacherLoadedSession!==teacherSession)return;const epoch=teacherEpoch;
  const id=btn.dataset.id;if(!teacherItems.some(x=>String(x.id)===id))return;
  try{
   const {history}=await request("caseHistory",{submission_id:id});
   if(teacherScope()!==token||epoch!==teacherEpoch)return;
   const node=document.getElementById("caseHistory-"+id);
   if(node)node.innerHTML=(history||[]).length?(history.map(h=>'<div class="case-history-item"><strong>'+esc(h.decision==="reviewed"?"نمره: "+digit(h.score)+"/۲۰":"درخواست اصلاح")+'</strong> · نسخه '+h.revision_no+' · '+date(h.reviewed_at)+'<p>'+esc(h.feedback)+'</p></div>').join("")):"ارزیابی قبلی ثبت نشده است.";
  }catch(err){if(teacherScope()===token&&epoch===teacherEpoch)alert(explain(err))}
 }
});
if(typeof document!=="undefined")document.addEventListener("click",event=>{const btn=event.target.closest?.("[data-case-retry]");if(!btn||window.OB_ACCESS?.role!=="student"||!window.OB_ACCESS?.approved)return;const node=btn.closest("#caseSubmitStatus"),lesson=Number(node?.dataset.session);if(!Number.isInteger(lesson))return;btn.disabled=true;refreshStudent(lesson,true);});
window.OB_CASE={refreshStudent,submitCase,teacherHTML,refreshTeacher,submittedReport,syncSubmitButton,setTeacherSession:n=>{const next=[1,2,3,4,5].includes(Number(n))?Number(n):0;if(next!==teacherSession){teacherFilter="all";teacherSearch=""}teacherSession=next},setTeacherQueue:mode=>{if(!teacherScope())return;teacherSession=0;teacherFilter=mode==="submitted"?"submitted":"all";teacherSearch=""},studentStatusMarkup:statusHTML};
})();