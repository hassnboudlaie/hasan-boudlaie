(()=>{"use strict";
if(window.OB_ACCESS?.approved!==true)return;
const KEY="ob-mba-classroom-demo-v1";const ss=n=>({id:n,title:"",outcomes:"",theory:"",model:"",slides:"",caseText:"",caseQuestion:"",roleplay:"",reflection:"",quizQuestion:"",quizOptions:["","","",""],quizAnswer:0,published:false,resources:[]});
const courseBundle=window.OB_COURSE_CONTENT&&Array.isArray(window.OB_COURSE_CONTENT.sessions)?window.OB_COURSE_CONTENT:{version:1,sessions:[]};
const seedLesson=n=>{
 const source=courseBundle.sessions.find(x=>x.id===n);
 const supplement=courseBundle.supplementarySessions?.[n];
 const motivation=window.OB_MOTIVATION_SESSIONS?.[n];
 const lesson={...ss(n),...supplement,...source,...motivation,id:n};
 if(supplement&&(motivation||source?.resources))lesson.resources=[...(motivation?.resources||source.resources),...supplement.resources];
 else if(Array.isArray(lesson.resources))lesson.resources=[...lesson.resources];
 return lesson;
};
const fresh=()=>({version:11,sessions:Array.from({length:16},(_,i)=>seedLesson(i+1)),active:1,poll:{question:"",options:["",""],open:false,show:false,votes:[]},attendance:{code:"",session:1,requests:[]},weights:[20,30,30,20],grades:{"demo-1":[null,null,null,null]},gradesPublished:false,groups:[],feedback:[],studentWork:{},projector:"poll"});
// Retain already-stored official-source overrides without applying or exposing them.
const protectedResourceOverrides=new Map();
const seedResourceMatch=(source,item)=>source.id===item?.id||(source.url&&source.url===item?.url);
const locallyEdited=x=>Boolean(x&&(x.title||x.outcomes||x.theory||x.model||x.slides||x.caseText||x.caseQuestion||x.roleplay||x.reflection||x.quizQuestion||x.published));
function load(){const base=fresh();if(window.OB_ACCESS?.role==="guest")return base;try{const raw=JSON.parse(localStorage.getItem(KEY));if(!raw||!Array.isArray(raw.sessions)||raw.sessions.length!==16)return base;
const sessions=raw.sessions.map((old,i)=>{const n=i+1,seed=seedLesson(n);
const seedResources=Array.isArray(seed.resources)?seed.resources:[];
const rawResources=Array.isArray(old?.resources)?old.resources:[];
const retained=rawResources.filter(item=>{const matches=seedResources.filter(source=>seedResourceMatch(source,item));return matches.length&&!matches.some(source=>JSON.stringify(source)===JSON.stringify(item))});
if(retained.length)protectedResourceOverrides.set(n,retained);
if(n<=2&&Number(raw.version||1)<2&&!locallyEdited(old))return seed;if(n===3&&Number(raw.version||1)<9&&!locallyEdited(old))return seed;const merged={...seed,...old,id:n};
const oldResources=rawResources.filter(r=>n!==2||!(r?.id==="armin-trost-ebnmlfrdy6m"||/(?:[?&]v=|youtu\.be\/|\/shorts\/|\/embed\/)EBnmLFRdy6M(?:[&#?\/]|$)/i.test(String(r?.url||""))));
merged.resources=[...seedResources,...oldResources.filter(x=>!seedResources.some(y=>y.id===x?.id||(y.url&&y.url===x?.url)))];
if(seed.published)merged.published=true;
const priorSlides=window.OB_MOTIVATION_PREVIOUS_SLIDES?.[n];
if(priorSlides&&JSON.stringify(old.presentation)===JSON.stringify(priorSlides))merged.presentation=seed.presentation;
if(window.OB_MOTIVATION_SESSIONS?.[n]&&Number(raw.version||1)<11){
 for(const key of ["title","outcomes","presentation","originalUrl","sourceLabel"])merged[key]=seed[key];
}
if(n===3&&Number(raw.version||1)<10){
 merged.originalUrl=seed.originalUrl;
 merged.sourceLabel=seed.sourceLabel;
 merged.resources=[...seedResources,...oldResources.filter(x=>!seedResources.some(y=>y.id===x?.id||(y.url&&y.url===x?.url)))];
}
if(n<=2&&Number(raw.version||1)<3){
 const managed=["caseText","caseQuestion","roleplay","reflection","quizQuestion","quizOptions","quizAnswer","quizzes","caseSource","caseSourceLabel"];
 for(const key of managed)merged[key]=seed[key];
}
return merged});
return {...base,...raw,version:11,sessions,poll:{...base.poll,...(raw.poll||{})},attendance:{...base.attendance,...(raw.attendance||{})},weights:Array.isArray(raw.weights)&&raw.weights.length===4?raw.weights:base.weights,feedback:Array.isArray(raw.feedback)?raw.feedback:[],studentWork:raw.studentWork&&typeof raw.studentWork==="object"?raw.studentWork:{}}}catch{protectedResourceOverrides.clear();return base}}
let state=load();let ui={role:window.OB_ACCESS?.role==="teacher"?"teacher":"student",page:"home",session:1,tab:"theory",bookmarkStep:null,track:"concepts",edit:false,theme:localStorage.getItem("ob-mba-theme")==="dark"?"dark":"light",quizChoice:-1,quizIndex:0,slideIndex:0,presentationVariant:"fa",activityMode:"group"};
const requestedLesson=new URLSearchParams(typeof location!=="undefined"?location.search:"");
const requestedSession=Number(requestedLesson.get("lesson"));
const requestedTab=requestedLesson.get("tab");
const requestedFlowLab=requestedSession===5&&requestedTab==="flowLab";
if(requestedFlowLab&&window.OB_ACCESS?.role==="teacher"){
 ui.page="edit";ui.session=5;ui.tab="flowLab";
}else if(Number.isInteger(requestedSession)&&requestedSession>=1&&requestedSession<=16&&
 (window.OB_ACCESS?.role==="student"||(requestedFlowLab&&window.OB_ACCESS?.role==="guest"))){
 ui.page="session";ui.session=requestedSession;
 ui.tab=requestedSession===5&&["sdtLab","flowLab"].includes(requestedTab)?requestedTab:"theory";
}

const sessionPodcasts={
 4:{title:"نظریه‌های معاصر انگیزش",duration:"۸ دقیقه و ۴۱ ثانیه",file:"Allameh_OB_S04_Contemporary_Motivation.mp3"},
 5:{title:"کاربرد نظریه‌های انگیزش",duration:"۸ دقیقه و ۲۷ ثانیه",file:"Allameh_OB_S05_Motivation_in_Practice.mp3"}
};

/* Auth-gated deep links to session content. */
try{
 const params=new URLSearchParams(window.location.search);
 if(params.get("view")==="caseReviews" && window.OB_ACCESS?.role==="teacher") ui.page="caseReviews";
 if(params.get("view")==="lab") ui.page="lab";
 const sid=Number(params.get("session"));
 if(Number.isInteger(sid)&&sid>=1&&sid<=16){
  ui.session=sid;
  if(params.get("view")==="edit"&&window.OB_ACCESS?.role==="teacher"){ui.page="edit";}
  else if(params.get("tab")==="slides"||params.get("tab")==="case"){ui.page=window.OB_ACCESS?.role==="teacher"?"edit":"session";ui.tab=params.get("tab");}
  else if(params.get("tab")==="album"&&[3,4,5].includes(sid)){ui.page=window.OB_ACCESS?.role==="teacher"?"edit":"session";ui.tab="album";}
  else if(params.get("tab")==="podcast"&&sessionPodcasts[sid]){ui.page=window.OB_ACCESS?.role==="teacher"?"edit":"session";ui.tab="podcast";}
  else if(params.get("tab")==="resources"){
   ui.page=window.OB_ACCESS?.role==="teacher"?"resources":"session";
   ui.tab="resources";
  }else if(params.get("tab")==="finalQuiz"&&window.OB_ACCESS?.role==="student"){
   ui.page="session";
   ui.tab="finalQuiz";
   ui.track="practice";
  }else if([4,5].includes(sid)&&!params.has("tab")&&!params.has("view")){
   ui.page=window.OB_ACCESS?.role==="teacher"?"edit":"session";
  }
 }
}catch{}

document.documentElement.dataset.theme=ui.theme;
const isGuest=()=>window.OB_ACCESS?.role==="guest";
const isTeacherStudentPreview=()=>window.OB_ACCESS?.role==="teacher"&&ui.role==="student";
const isTeacherCasePreview=()=>window.OB_ACCESS?.role==="teacher"&&(ui.role==="teacher"&&ui.page==="edit"||isTeacherStudentPreview());
const teacherStudentWork=new Map();let teacherPreviewGeneration=0;
const previewStudyWork=(id,kind="session")=>{const key=kind+":"+id;if(!teacherStudentWork.has(key))teacherStudentWork.set(key,{quizAnswers:{},case:"",reflection:"",guidedAnswers:{}});return teacherStudentWork.get(key)};
const app=document.querySelector("#app"),nav=document.querySelector("#bottomNav"),rolebar=document.querySelector("#rolebar");
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const multiline=v=>esc(v).replace(/\n/g,"<br>");
const pf=n=>String(n).padStart(2,"0");
const current=()=>state.sessions.find(s=>s.id===ui.session)||state.sessions[0];
const titleOf=s=>s.title||"بدون عنوان";
const isReady=s=>!!(s.title||s.outcomes||s.theory||s.slides||s.caseText||s.quizQuestion);
const textBox=(title,value,extra="")=>value?'<section class="card stack content-block"><h3>'+esc(title)+'</h3><p>'+multiline(value)+'</p>'+extra+'</section>':"";
const tip=s=>'<span class="pill '+(s.published?"ok":"")+'">'+(s.published?"منتشرشده":"خالی")+'</span>';
const button=(label,action,cl="btn secondary",attrs="")=>'<button type="button" class="'+cl+'" data-action="'+action+'" '+attrs+'>'+label+'</button>';
function savePayload(){
 if(!protectedResourceOverrides.size)return state;
 return {...state,sessions:state.sessions.map(session=>{const retained=protectedResourceOverrides.get(session.id);if(!retained?.length)return session;const seed=seedLesson(session.id);const matches=(Array.isArray(seed.resources)?seed.resources:[]).filter(source=>retained.some(item=>seedResourceMatch(source,item)));const resources=(Array.isArray(session.resources)?session.resources:[]).filter(item=>!matches.some(source=>seedResourceMatch(source,item)));return {...session,resources:[...resources,...retained]}})};
}
const saved=()=>{if(isGuest()||isTeacherStudentPreview())return true;try{localStorage.setItem(KEY,JSON.stringify(savePayload()));return true}catch{toast("ذخیره محلی در این مرورگر ممکن نشد.");return false}};
const toast=message=>{const e=document.querySelector("#toast");e.textContent=isTeacherStudentPreview()&&String(message).includes("ذخیره")?"تمرین موقت مدرس؛ ثبت رسمی یا ذخیره روی دستگاه انجام نشد":isGuest()&&String(message).includes("ذخیره")?"تمرین موقت بازدید؛ بدون ذخیره روی دستگاه":message;e.hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>e.hidden=true,3600)};
const visualIcon=kind=>kind==="concept"?'<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M32 49C22 43 15 43 8 45V16c9-3 17-1 24 5 7-6 15-8 24-5v29c-7-2-14-2-24 4Z" stroke="currentColor" stroke-width="3.8" stroke-linejoin="round"/><path d="M32 21v28M14 23c5-1 10 0 13 3M37 26c4-3 9-4 13-3M14 32c5-1 10 0 13 3M37 35c4-3 9-4 13-3" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>':'<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M24 43h16m-15 6h14m-12 6h10M23 37c-2-4-9-8-9-17a18 18 0 0 1 36 0c0 9-7 13-9 17l-2 6H25l-2-6Z" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M32 13v13m-7-6 7 6 7-6" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const sessionTiles=(teacher=false)=>'<div class="session-accordion">'+Array.from({length:4},(_,g)=>{const begin=g*4+1,end=begin+3,selected=(teacher?ui.session:state.active);return '<details class="session-section" '+((selected>=begin&&selected<=end)||(!teacher&&state.sessions.slice(g*4,g*4+4).some(s=>s.published))?'open':'')+'><summary><span>'+chromeLabel("جلسات","Sessions")+' '+pf(begin)+chromeLabel(' تا ','–')+pf(end)+'</span><small>'+state.sessions.slice(g*4,g*4+4).filter(s=>s.published).length.toLocaleString(chromeLanguage==='en'?'en-US':'fa-IR')+chromeLabel(' از ۴ ',' of 4 ')+chromeLabel("منتشر","published")+'</small></summary><div class="disclosure-body"><div class="session-grid">'+state.sessions.slice(g*4,g*4+4).map(s=>'<button class="session-tile '+(s.published?"published":"")+'" data-action="'+(teacher?"editSession":"openSession")+'" data-id="'+s.id+'"><span class="num" aria-hidden="true">'+pf(s.id)+'</span><span class="ob-session-tile-info"><strong>'+chromeLabel("جلسه ","Session ")+pf(s.id)+(s.published&&s.title?' · <span lang="fa" dir="rtl">'+esc(s.title)+'</span>':'')+'</strong><small>'+(teacher?(s.published?"منتشرشده":isReady(s)?"پیش‌نویس":"خالی"):(s.published?chromeLabel("منتشرشده","Published"):isSessionFourDraft(s)?chromeLabel("پیش‌نمایش","Preview"):seedLesson(s.id).resources.length?chromeLabel("منابع تکمیلی","Resources"):chromeLabel("در انتظار مدرس","Awaiting instructor")))+'</small></span><span class="ob-session-tile-arrow" aria-hidden="true">←</span></button>').join("")+'</div></div></details>'}).join("")+'</div>';
function homeStudent(){
 const guest=isGuest(),preview=isTeacherStudentPreview(),published=state.sessions.filter(s=>s.published),latest=published.at(-1), L=chromeLabel;
 return '<div class="page home-page student-redesign ob-workspace" dir="'+(chromeLanguage==="en"?"ltr":"rtl")+'" lang="'+chromeLanguage+'">'
 +'<header class="ob-workspace-head"><div class="ob-workspace-title"><h2>'+(guest?L("بازدید از کلاس","Explore the classroom"):preview?L("پیش‌نمایش مسیر دانشجو","Student-view preview"):L("کلاس من","My classroom"))+'</h2></div></header>'
 +(guest&&latest?'<section class="hb-acad-dashboard hb-guest-study"><div class="hb-acad-next"><span class="guest-preview-banner hb-guest-label">'+L("بازدید مهمان · مطالعه محتوای منتشرشده","Guest preview · published lessons only")+'</span><span class="hb-acad-kicker">'+L("آخرین جلسه منتشرشده","Latest published session")+'</span><h3 lang="fa" dir="rtl">'+esc(latest.title)+'</h3>'+button(L("مطالعه جلسه","Open lesson"),"openSession","btn gold",'data-id="'+latest.id+'"')+'</div><div class="hb-guest-route"><strong>'+published.length.toLocaleString(chromeLanguage==="en"?"en-US":"fa-IR")+L(' از ',' of ')+(16).toLocaleString(chromeLanguage==="en"?"en-US":"fa-IR")+'</strong><p>'+L("جلسه منتشرشده؛ نه تکمیل‌شده","Sessions published, not completed")+'</p><progress max="16" value="'+published.length+'" aria-label="'+L("تعداد جلسات منتشرشده","Published sessions")+'"></progress></div></section>':"")
 +(window.OB_ACCESS?.role!=='student'?'':'<section class="hb-acad-dashboard" id="hbAcademicDashboard" aria-label="پیشرفت یادگیری"><p role="status">در حال دریافت داده‌های مجاز…</p></section>')
 +'<div class="ob-dashboard-layout"><div class="ob-dashboard-primary">'
 +'<section class="card stack ob-home-session-directory" aria-label="فهرست جلسات"><div class="ob-session-card-title"><h3>'+L("فهرست جلسات","Course sessions")+'</h3></div>'+(guest?'<div class="hb-guest-session-list">'+published.filter(s=>s.id!==latest?.id).map(s=>button('<span class="hb-guest-session-num">'+pf(s.id)+'</span><span lang="fa" dir="rtl">'+esc(s.title)+'</span>',"openSession","hb-guest-session-row",'data-id="'+s.id+'"')).join("")+'</div>':"")+button(L("مشاهده جلسات","View all sessions"),"navigate","btn secondary", 'data-page="sessions"')+'</section>'
 +'</div><aside class="ob-dashboard-aside">'
 +(guest||preview?"":'<nav class="ob-console-section" aria-label="باشگاه کلاس"><a class="ob-console-row" href="./community.html"><span><strong>'+L("باشگاه اندیشه","Ideas club")+'</strong><small>'+L("گفت‌وگو، کیس و دانشنامه","Discussion, cases and knowledge")+'</small></span><span aria-hidden="true">←</span></a></nav>')
 +'<details class="disclosure extras ob-utilities"><summary>'+L("سایر امکانات کلاس","More classroom tools")+'</summary><div class="disclosure-body">'
 +(guest||preview?"":'<section class="ob-device-settings"><div><strong>'+L("ورود از دستگاه‌های دیگر","Sign in on another device")+'</strong></div><button type="button" data-student-device-settings>'+L("تنظیم رمز شخصی","Set personal password")+'</button></section>')
 +(preview?"":'<button class="link-card" data-action="navigate" data-page="feedback">'+(guest?L("یادداشت موقت بازدید","Temporary guest note"):L("یادداشت پیشنهاد در این دستگاه","Suggestion on this device"))+'</button>')+'<a class="link-card" href="./install.html">'+L("نصب اپ روی گوشی","Install the app")+'</a></div></details>'
 +'</aside></div></div>';
}

const syllabusRender=()=>window.OB_SYLLABUS?.render()||'<section class="page"><h2>طرح درس</h2><p>در حال حاضر امکان نمایش طرح درس وجود ندارد.</p></section>';
function sessionsStudent(){return '<section class="page ob-session-catalog" dir="'+(chromeLanguage==="en"?"ltr":"rtl")+'" lang="'+chromeLanguage+'"><header class="ob-workspace-head"><div class="ob-workspace-title"><h2>'+chromeLabel("جلسات درس","Course sessions")+'</h2><p>'+chromeLabel("چهار بخش پیوسته · ۱۶ جلسه سه‌ساعته","Four sections · 16 three-hour sessions")+'</p></div>'+button(chromeLabel("طرح درس ۴۸ ساعته","48-hour syllabus"),"navigate","btn secondary ob-syllabus-link",'data-page="syllabus"')+'</header><section class="ob-session-directory"><details class="ob-directory-help"><summary>'+chromeLabel("راهنمای وضعیت جلسات","Session status guide")+'</summary><p class="ob-directory-guidance">'+chromeLabel("جلسه‌های منتشرشده آماده مطالعه‌اند؛ سایر جلسات مطابق وضعیت نمایش داده شده‌اند.","Published sessions are ready to study; other sessions show their current status.")+'</p></details>'+sessionTiles()+'</section></section>'}
const session3Album=[{"name":"01-concept-map","title":"نقشه مفهومی جلسه سوم"},{"name":"02-mbti","title":"چهار ترجیح اصلی MBTI"},{"name":"03-big-five","title":"پنج عامل بزرگ شخصیت (Big Five)"},{"name":"04-other-traits","title":"سایر ویژگی‌های شخصیت"},{"name":"05-holland","title":"تناسب شخصیت و شغل؛ هالند (RIASEC)"},{"name":"06-affect-emotion-mood","title":"عاطفه، هیجان و خلق"},{"name":"07-emotional-labor","title":"کار هیجانی (Emotional Labor)"},{"name":"08-felt-displayed","title":"هیجان تجربه‌شده و ابرازشده"},{"name":"09-basic-emotions-ei","title":"شش هیجان پایه، فرهنگ، جنسیت و هوش هیجانی"}];
function sessionAlbum(s){
 const items=window.OB_MOTIVATION_ALBUMS?.[s.id];
 if(items)return '<section class="card stack" aria-label="آلبوم تصاویر جلسه '+esc(s.id)+'"><h3>آلبوم تصاویر</h3><p class="section-note">بولتن مصور مفاهیم و کاربردهای انگیزش؛ برای مشاهده در اندازه اصلی روی تصویر بزنید.</p><div class="ob-motivation-album">'+items.map(item=>'<figure><figcaption>'+esc(item.title)+'</figcaption><a href="'+esc(item.src)+'" target="_blank" rel="noopener"><img src="'+esc(item.src)+'" width="'+esc(item.width||1080)+'" height="'+esc(item.height||940)+'" loading="lazy" decoding="async" alt="'+esc(item.alt)+'"></a>'+(item.note?'<p class="section-note" style="margin:8px 0 0">'+esc(item.note)+'</p>':"")+'</figure>').join("")+'</div></section>';
 if(Number(s.id)!==3)return '';
 const correction={ "04-other-traits":"نکته علمی: در ردیف منبع کنترل، «درون‌گرا» را «دارای منبع کنترل درونی» بخوانید؛ این مفهوم با درون‌گرایی متفاوت است.", "05-holland":"نکته علمی: تناسب رغبت با محیط شغلی می‌تواند رضایت را تقویت کند؛ تضمین عملکرد یا ترک خدمت کمتر نیست.", "09-basic-emotions-ei":"نکته علمی: عبارت قدیمی Emotionless People را معادل فقدان هیجان ندانید؛ کم‌ابرازی هیجان با نداشتن احساس یکسان نیست." };
 return '<section class="card stack" aria-label="آلبوم تصاویر جلسه سوم" dir="rtl"><h3>آلبوم تصاویر</h3><p class="section-note">۹ تصویر آموزشی به ترتیب مجموعه؛ برای مشاهده جزئیات، روی هر تصویر بزنید.</p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:16px;align-items:start">'+session3Album.map((item,i)=>{const src="./materials/album/session-03/"+item.name+".png";return '<figure style="margin:0;border:1px solid #8796a744;border-radius:12px;padding:10px;min-width:0"><figcaption style="font-weight:700;margin-bottom:8px">'+(i+1).toLocaleString("fa-IR")+'. '+esc(item.title)+'</figcaption><a href="'+src+'" target="_blank" rel="noopener" aria-label="مشاهده تصویر در اندازه اصلی: '+esc(item.title)+'" style="display:block"><img src="'+src+'" alt="'+esc(item.title)+'" width="941" height="1672" loading="lazy" decoding="async" style="display:block;width:100%;height:auto;border-radius:8px"></a>'+(correction[item.name]?'<p class="section-note" style="margin:8px 0 0">'+esc(correction[item.name])+'</p>':'')+'</figure>'}).join('')+'</div></section>';
}
function sessionPodcast(s){
 const episode=sessionPodcasts[s.id];
 if(!episode)return "";
 const src="./materials/podcasts/"+episode.file;
 return '<section class="card stack" aria-label="پادکست جلسه '+esc(s.id)+'"><h3>'+esc(episode.title)+'</h3>'
  +'<p class="section-note">'+esc(episode.duration)+'</p>'
  +'<audio controls preload="none" style="width:100%" aria-label="پخش '+esc(episode.title)+'"><source src="'+esc(src)+'" type="audio/mpeg"></audio>'
  +'<div>'+fileAnchor(src,"دانلود فایل صوتی MP3",true)+'</div></section>';
}
const sessionSDTLab=s=>Number(s.id)!==5?"":'<section class="card stack"><span class="resource-caption">Motivation Research Lab · Van den Broeck et al. (2021)</span><h3>فراتر از انگیزش درونی و بیرونی</h3><p>دو بخش ساده و بصری: فهم شش نوع انگیزش با مثال و کشف روابط آن‌ها با پیامدهای شغلی، با توضیح کیفی و بدون پیچیدگی آماری.</p><div class="btn-row"><a class="btn" href="./materials/readings/session-05-sdt-lab.html" target="_blank" rel="noopener noreferrer">ورود به آزمایشگاه تعاملی پژوهش</a></div><p class="section-note">یادگیری تعاملی · متن و داده‌های اصلی پژوهش در لینک مقاله</p></section>';
const sessionFlowLab=()=>'<section class="card stack"><h3>غرقگی و نقشهٔ ۹ وضعیت تجربهٔ کاری</h3><p>چالش و مهارت را تغییر دهید، تجربهٔ احتمالی فرد را ببینید و تصمیم خود را در کیس‌های بیمه، معدن، دانشگاه و محیط‌های کاری دیگر امتحان کنید.</p><div class="btn-row"><a class="btn" href="../organizational-behavior/flow/?view=classroom">باز کردن آزمایشگاه غرقگی</a></div><p class="section-note">تمرین یادگیری بدون نمرهٔ رسمی</p></section>';
const sessionTabs=[["theory","مفاهیم"],["slides","اسلایدها"],["album","آلبوم تصاویر"],["podcast","پادکست"],["resources","منابع تکمیلی"],["examples","مثال‌ها"],["sdtLab","آزمایشگاه تعاملی پژوهش انگیزش"],["flowLab","غرقگی و نقشهٔ تجربهٔ کاری"],["case","کیس، تحلیل و ثبت تکلیف"],["finalQuiz","آزمون پایان جلسه"]];
const sessionTabEnglish={theory:"Concepts",slides:"Slides",album:"Image album",podcast:"Podcast",resources:"Resources",examples:"Examples",sdtLab:"Motivation research lab",flowLab:"Flow and experience map",case:"Case analysis",finalQuiz:"Final quiz"};
const sessionTabText=(id,label)=>chromeLabel(label,sessionTabEnglish[id]||label);

const studentWork=s=>{if(isTeacherStudentPreview())return previewStudyWork(s.id);state.studentWork=state.studentWork||{};if(!state.studentWork[s.id])state.studentWork[s.id]={quizAnswers:{},case:"",reflection:""};return state.studentWork[s.id]};
const formattedLessonLine=line=>{const t=String(line).trim();const m=t.match(/^([۰-۹0-9]+[.)-])\s*(.+)$/);if(m)return '<p class="lesson-line"><strong class="lesson-order">'+esc(m[1])+'</strong> '+esc(m[2])+'</p>';const pos=t.indexOf(":");if(pos>0&&pos<43)return '<p class="lesson-line"><strong>'+esc(t.slice(0,pos+1))+'</strong> '+esc(t.slice(pos+1).trim())+'</p>';return '<p class="lesson-line">'+esc(t)+'</p>'};
const lessonSection=(heading,value,opened=false)=>value?'<details class="lesson-panel" '+(opened?'open':'')+'><summary><strong>'+esc(heading)+'</strong></summary><div class="lesson-panel-body">'+String(value).split("\n").filter(Boolean).map(formattedLessonLine).join("")+'</div></details>':"";
const sourceLink=s=>s.caseSource?'<a class="source-link" target="_blank" rel="noopener noreferrer" href="'+esc(s.caseSource)+'">منبع کیس ↗</a>':"";
const responseForm=(s,kind)=>{const w=studentWork(s);return '<form class="lesson-answer-form" data-form="lessonResponse" data-session="'+s.id+'" data-kind="'+kind+'"><label for="ans-'+kind+'">پاسخ شما</label><textarea id="ans-'+kind+'" name="answer" maxlength="3500" placeholder="پاسخ خود را بنویسید...">'+esc(w[kind]||"")+'</textarea><button class="btn" type="submit">ذخیره پاسخ</button><span class="section-note">ذخیره فقط در همین مرورگر</span></form>'};
function quizPanel(s){const qs=Array.isArray(s.quizzes)?s.quizzes:[],i=Math.min(Math.max(0,ui.quizIndex),Math.max(0,qs.length-1)),q=qs[i];if(!q)return"";const w=studentWork(s),answer=w.quizAnswers?.[i],answered=Number.isInteger(answer),count=Object.keys(w.quizAnswers||{}).length;return '<section class="quiz-workshop card stack"><div class="page-head"><h3>آزمون جلسه</h3><span class="pill">'+(i+1)+' / '+qs.length+'</span></div><p class="quiz-question">'+esc(q.q)+'</p>'+q.options.map((label,k)=>button(esc(label),"answerLessonQuiz","option "+(answered&&answer===k?"selected":"")+' ', 'data-index="'+k+'"')).join("")+(answered?'<div class="mini-note" role="status"><strong>'+(answer===q.answer?"پاسخ درست":"پاسخ نادرست")+'</strong><p>'+esc(q.why)+'</p></div>':"")+'<div class="btn-row">'+button("سؤال قبلی","quizPrev","btn secondary sm",i===0?'disabled':"")+button("سؤال بعدی","quizNext","btn secondary sm",i===qs.length-1?'disabled':"")+'</div><span class="section-note">پاسخ داده‌شده: '+count+' از '+qs.length+' · تمرینی و بدون نمره رسمی</span></section>'}
const enriched=s=>(window.OB_LESSON_ENRICHMENT?.sessions||[]).find(x=>x.id===s.id)||null;
const richPart=(heading,text,kind="")=>text?'<section class="rich-part '+kind+'"><h4>'+esc(heading)+'</h4><p>'+esc(text)+'</p></section>':"";
const richList=(entries,ordered=true)=>'<'+(ordered?"ol":"ul")+' class="rich-list">'+(entries||[]).map(x=>'<li>'+esc(x)+'</li>').join("")+'</'+(ordered?"ol":"ul")+'>';
const richDetails=(title,subtitle,inner,open=false)=>'<details class="lesson-panel rich-accordion" '+(open?'open':'')+'><summary><span class="rich-summary"><strong>'+esc(title)+'</strong>'+(subtitle?'<small>'+esc(subtitle)+'</small>':"")+'</span></summary><div class="rich-body">'+inner+'</div></details>';
const richConcepts=x=>!x?"":'<section class="rich-collection"><div class="rich-collection-heading"><h3>مفاهیم و مدل‌های نظری</h3><span class="pill">'+x.concepts.length+' مفهوم</span></div>'+x.concepts.map((c,i)=>richDetails(c.title,c.en,'<div class="rich-index">مفهوم '+(i+1)+'</div>'+richPart("تعریف",c.definition,"definition")+richPart("توضیح علمی",c.explanation)+richPart("مثال مدیریتی",c.example,"example")+richPart("نکته کلیدی",c.takeaway,"takeaway"))).join("")+'</section>';
function discussionLink(){return window.OB_ACCESS?.role!=="guest"&&!isTeacherStudentPreview()?'<p style="margin-top:12px"><a class="btn secondary" href="./community.html">ورود به باشگاه اندیشه</a></p>':"";}
const richExamples=x=>!x?"":'<section class="rich-collection"><div class="rich-collection-heading"><h3>مثال‌های کاربردی</h3><span class="pill">'+x.examples.length+' مثال</span></div>'+x.examples.map((e,i)=>richDetails(e.title,e.tag,'<div class="rich-index">مثال '+(i+1)+'</div>'+richPart("موقعیت",e.situation)+richPart("واقعیت مشاهده‌شده",e.observation)+richPart("تحلیل با مفهوم درس",e.analysis)+richPart("اقدام مدیریتی پیشنهادی",e.action)+richPart("پرسش برای بحث",e.question,"discussion")+discussionLink(x.id,i))).join("")+'</section>';
const richCase=(x,s)=>{if(!x)return "";const c=x.caseStudy;return richDetails(c.title,c.tag,'<div class="rich-index">کیس مستند | برای تحلیل، فرضیه‌ها را از واقعیت‌ها جدا کنید</div><h4 class="rich-subhead">اطلاعات مستند رویداد</h4>'+richList(c.facts)+'<h4 class="rich-subhead">موقعیت تصمیم‌گیری</h4><p class="rich-lead">'+esc(c.decision)+'</p><h4 class="rich-subhead">پرسش‌های تحلیل کیس</h4>'+richList(c.questions)+'<h4 class="rich-subhead">راهنمای تحلیل</h4><p>'+esc(c.teachingNote)+'</p><a class="source-link" href="'+esc(c.sourceUrl)+'" target="_blank" rel="noopener noreferrer">'+esc(c.sourceTitle)+' ↗</a>')+responseForm(s,"case")};
const richExercise=x=>{if(!x)return "";const g=x.groupWork,p=x.rolePlay;return richDetails(g.title,'تمرین گروهی · '+g.duration,richPart("نقش‌ها",g.roles)+richPart("خروجی مورد انتظار",g.deliverable)+ '<h4 class="rich-subhead">گام‌های اجرا</h4>'+richList(g.steps)+richPart("معیار ارزیابی",g.rubric))+richDetails(p.title,'نقش‌آفرینی · '+p.duration,richPart("نقش‌ها",p.roles)+richPart("موقعیت",p.context)+ '<h4 class="rich-subhead">گفت‌وگوی نمونه</h4><div class="role-dialogues">'+p.dialogue.map(([role,words])=>'<div class="role-line"><strong>'+esc(role)+'</strong><p>'+esc(words)+'</p></div>').join("")+'</div>'+richPart("دستور اجرا",p.task)+richPart("جمع‌بندی و بازخورد",p.debrief))};
const richAssignment=(x,s)=>{if(!x)return "";const a=x.assignment;return richDetails(a.title,"تکلیف فردی",richPart("دستور تکلیف",a.instruction)+richPart("خروجی",a.submit)+richPart("معیار پاسخ خوب",a.quality)+responseForm(s,"reflection"),true)};
const sourcePreview=s=>s.id===1?"https://drive.google.com/file/d/1smEaHwVPZbASf3Vq-vAAGowBT9LEu4jj/preview":s.id===2?"https://drive.google.com/file/d/1OTXTiQ9oYguK7awI9yFBQW5X_3WLdIIR/preview":"";

const session03Paths={
 english:{ppt:"./materials/original/session-03-robbins.ppt",pdf:"./materials/original/session-03.pdf",thumb:"./materials/original/session-03/slide-01.webp"},
 persian:{ppt:"./materials/readings/personality-session-03.pptx",pdf:"./materials/readings/personality-session-03.pdf",thumb:"./materials/readings/session-03-fa/slide-01.webp"},
 assessment:"./materials/readings/personality-types-session-03.xls"
};
const fileAnchor=(href,label,download=false)=>'<a class="resource-link ob-session3-link" href="'+href+'" '+(download?'download':'target="_blank" rel="noopener noreferrer"')+'>'+label+'</a>';
const sessionFiveHandout=s=>Number(s.id)!==5?"":'<section class="card stack ob-session3-source-files" aria-label="'+chromeLabel("جزوه آموزشی انگیزش","Motivation teaching handout")+'"><span class="resource-caption">'+chromeLabel("جزوه آموزشی","Teaching handout")+'</span><h3>جزوه جامع انگیزش – دکتر حسن بودلایی (۵۲ اسلاید)</h3><p>'+chromeLabel("فایل اصلی مدرس · PDF · ۱۶٫۹۴ مگابایت","Instructor’s original PDF · 16.94 MB")+'</p><div class="ob-session3-actions">'+fileAnchor("./materials/readings/Allameh-52-Slides-Mobile.pdf",chromeLabel("مشاهده آنلاین جزوه (PDF)","View handout online (PDF)"))+fileAnchor("./materials/readings/Allameh-52-Slides-Mobile.pdf",chromeLabel("دانلود جزوه PDF","Download handout PDF"),true)+'</div></section>';
const motivationHandout=s=>Number(s.id)===5?sessionFiveHandout(s):Number(s.id)!==4?"":'<section class="card stack ob-session3-source-files" aria-label="'+chromeLabel("جزوه آموزشی انگیزش","Motivation handout")+'"><h3>'+chromeLabel("جزوه آموزشی · انگیزش","Motivation · Teaching handout")+'</h3><p>'+chromeLabel("فایل اصلی ارسالی مدرس · ۵۲ اسلاید","Instructor-provided original · 52 slides")+'</p><div class="ob-session3-actions">'+fileAnchor("./materials/readings/session-04-motivation-handout.pdf",chromeLabel("باز کردن برای مرور در کلاس (PDF)","Open for classroom review (PDF)"))+fileAnchor("./materials/readings/session-04-motivation-handout.pdf",chromeLabel("دانلود جزوه PDF","Download PDF"),true)+fileAnchor("./materials/readings/Angizesh-motivation-3_2.ppt",chromeLabel("دانلود فایل اصلی PowerPoint (PPT)","Download original PowerPoint (PPT)"),true)+'</div></section>';
const knownLectureFiles=s=>[1,2,3,4,5].includes(s.id);
const lectureFileCards=s=>{
 if(!knownLectureFiles(s))return '<section class="card ob-session3-source-files"><h3>اسلایدهای تدریس</h3><div class="ob-session3-files-grid"><div class="ob-session3-source-card"><h4>فارسی</h4><p>هنوز بارگذاری نشده است.</p></div><div class="ob-session3-source-card"><h4>انگلیسی</h4><p>هنوز بارگذاری نشده است.</p></div></div></section>';
 const n=pf(s.id),count={1:16,2:14,3:13,4:13,5:11}[s.id],faCount=s.id===3?51:count,fa=s.id===3?"./materials/readings/personality-session-03":"./materials/session-"+n+"-robbins",en="./materials/original/session-"+n;
 return '<section class="card ob-session3-source-files" aria-label="فایل‌های تدریس جلسه '+n+'" data-slide-session="'+s.id+'"><div class="ob-session3-source-head"><h3>فایل‌های تدریس جلسه '+n+'</h3></div><div class="ob-session3-files-grid">'+
 '<div class="ob-session3-source-card english-version"><h4>انگلیسی اصلی · Robbins</h4><p>'+count+' اسلاید</p><div class="ob-session3-actions">'+button("نمایش اسلایدهای انگلیسی","openOriginalEnglish","btn secondary")+fileAnchor(en+".pdf","باز کردن PDF انگلیسی")+fileAnchor(en+".pdf","دانلود PDF انگلیسی",true)+fileAnchor(en+"-robbins.ppt","دانلود PowerPoint اصلی انگلیسی",true)+'</div></div>'+
 (s.id>=4?'<div class="ob-session3-source-card persian-version"><h4>مرور فارسی مفاهیم</h4><div class="ob-session3-actions">'+button("نمایش مرور فارسی","viewPresentation","btn")+'</div></div></div>': '<div class="ob-session3-source-card persian-version"><h4>اسلایدهای فارسی'+(s.id===3?' · فایل تکمیلی مدرس':'')+'</h4><p>'+faCount+' اسلاید</p><div class="ob-session3-actions">'+button("نمایش اسلایدهای فارسی","viewPresentation","btn")+fileAnchor(fa+".pdf","باز کردن PDF فارسی")+fileAnchor(fa+".pdf","دانلود PDF فارسی",true)+fileAnchor(fa+".pptx","دانلود PowerPoint فارسی",true)+'</div></div></div>')+
 ([2,3].includes(s.id)?'<p>'+fileAnchor('./materials/readings/session-'+n+'-student-handout.docx','دانلود جزوه تکمیلی (Word)',true)+'</p>':'')+'</section>'+motivationHandout(s);
};
const originalEnglish=s=>s.originalUrl||s.id===3?'<section class="language-version english-version"><div class="version-label"><span class="version-tag">EN</span><h3>انگلیسی'+(s.id===3?' · فایل اصلی (۱۳ اسلاید)':'')+'</h3></div>'+button("نمایش اسلایدهای انگلیسی","openOriginalEnglish","btn secondary")+(s.id===3?'<div class="lecture-downloads">'+fileAnchor(session03Paths.english.pdf,"PDF اصلی")+fileAnchor(session03Paths.english.ppt,"دانلود PPT",true)+'</div>':"")+'</section>':"";
const persianVersion=s=>'<section class="language-version persian-version"><div class="version-label"><span class="version-tag">FA</span><h3>فارسی'+(s.id===3?' · فایل تکمیلی (۵۱ اسلاید)':'')+'</h3></div>'+button("نمایش اسلایدهای فارسی","viewPresentation","btn")+(s.id===3?'<div class="lecture-downloads">'+fileAnchor(session03Paths.persian.pdf,"PDF تکمیلی")+fileAnchor(session03Paths.persian.ppt,"دانلود PPTX",true)+'</div>':lectureDownloads(s))+'</section>';
function originalEnglishPage(){return presentationPage()}
const deckPath=s=>"./materials/session-"+pf(s.id)+"-robbins";
const lectureDownloads=s=>{if(s.id===3)return '<div class="lecture-downloads">'+fileAnchor(session03Paths.english.pdf,"PDF انگلیسی")+fileAnchor(session03Paths.english.ppt,"دانلود PPT اصلی",true)+fileAnchor(session03Paths.persian.pdf,"PDF فارسی")+fileAnchor(session03Paths.persian.ppt,"دانلود PPTX تکمیلی",true)+fileAnchor(session03Paths.assessment,"دانلود XLS",true)+'</div>';if(![1,2].includes(s.id)||!Array.isArray(s.presentation)||!s.presentation.length)return "";const base=deckPath(s);return '<details class="asset-downloads"><summary>دریافت فایل</summary><div class="lecture-downloads"><a class="resource-link" href="'+base+'.pdf" target="_blank" rel="noopener noreferrer">PDF ↗</a><a class="resource-link" href="'+base+'.pptx" download>PowerPoint ↓</a></div></details>'};
function presentationPage(){
 return window.OB_PRESENTER?.render({session:current(),variant:ui.presentationVariant,index:ui.slideIndex})||'<div class="page">نمایش اسلایدها در دسترس نیست.</div>';
}
function updatePresentation(){
 const total=window.OB_PRESENTER?.count(current(),ui.presentationVariant)||0;
 ui.slideIndex=Math.min(Math.max(0,ui.slideIndex),Math.max(0,total-1));
 if(!window.OB_PRESENTER?.update({session:current(),variant:ui.presentationVariant,index:ui.slideIndex}))render();
}

const guidedMode=()=>ui.tab==="theory"?"concepts":ui.tab==="examples"?"examples":ui.tab==="case"?"case":null;
const rememberNavigation=step=>{if(ui.page==="session"&&ui.role==="student"&&window.OB_ACCESS?.role==="student")window.HB_ACADEMIC_BOOKMARK?.save(ui.session,ui.tab,step)};
const guidedPanel=(s,x,mode)=>{
 const w=studentWork(s);
 w.guidedSteps=w.guidedSteps||{};
 const index=Number.isInteger(ui.bookmarkStep)?ui.bookmarkStep:Number.isInteger(w.guidedSteps[mode])?w.guidedSteps[mode]:0;
 return window.OB_GUIDED?.render({enrichment:x,mode,work:w,index,lessonId:s.id,published:s.published===true})||"";
};
const RESOURCE_TYPES=[["video","ویدئو"],["film","فیلم و انیمیشن"],["archive","فایل فشرده ZIP"],["book","کتاب"],["article","مقاله"],["link","لینک مفید"],["podcast","پادکست"],["document","فایل PDF / جزوه"],["presentation","اسلاید PowerPoint"],["other","سایر"]];
const resourcesOf=s=>Array.isArray(s.resources)?s.resources:[];
// Official source entries are managed by the published course bundle, not local browser edits.
const officialResource=(session,r)=>Boolean(r&&resourcesOf(seedLesson(Number(session.id))).some(source=>(r.id!=null&&source.id===r.id)||(source.url&&source.url===r.url)));
const safeResourceURL=value=>{try{const u=new URL(String(value||""));return ["https:","http:"].includes(u.protocol)?u.href:""}catch{return""}};
function manualCopyDialog(url,source=document.activeElement){
 let dialog=document.getElementById("hbManualCopy");if(dialog)dialog.remove();
 dialog=document.createElement("dialog");dialog.id="hbManualCopy";dialog.className="hb-manual-copy";dialog.setAttribute("aria-labelledby","hbManualCopyTitle");dialog.dir=chromeLanguage==="en"?"ltr":"rtl";dialog.lang=chromeLanguage;
 dialog.innerHTML='<h2 id="hbManualCopyTitle">'+chromeLabel("کپی دستی لینک","Copy the link manually")+'</h2><p>'+chromeLabel("کپی خودکار ممکن نشد. لینک انتخاب شده است؛ آن را کپی کنید.","Automatic copying is unavailable. The link is selected; copy it manually.")+'</p><label for="hbManualCopyValue">'+chromeLabel("نشانی لینک","Link address")+'</label><input id="hbManualCopyValue" type="url" dir="ltr" readonly><button type="button" class="btn secondary" data-copy-close>'+chromeLabel("بستن","Close")+'</button>';
 document.body.appendChild(dialog);const input=dialog.querySelector("input");input.value=url;
 if(typeof dialog.showModal!=="function"){dialog.remove();window.prompt(chromeLabel("لینک را انتخاب و کپی کنید:","Select and copy the link:"),url);return}
 dialog.querySelector("[data-copy-close]").addEventListener("click",()=>dialog.close());dialog.addEventListener("close",()=>{dialog.remove();source?.focus?.({preventScroll:true})},{once:true});try{dialog.showModal();input.focus();input.select()}catch{dialog.remove();window.prompt(chromeLabel("لینک را انتخاب و کپی کنید:","Select and copy the link:"),url);source?.focus?.({preventScroll:true})}
}
function copyPublicLink(url,message){
 const source=document.activeElement;const fallback=()=>{let input,ok=false;try{input=document.createElement("textarea");input.value=url;input.setAttribute("readonly","");input.style.position="fixed";input.style.top="-1000px";document.body.appendChild(input);input.select();ok=typeof document.execCommand==="function"&&document.execCommand("copy")}catch{}finally{input?.remove()}if(ok){source?.focus?.({preventScroll:true});toast(message);return}manualCopyDialog(url,source)};
 try{if(navigator.clipboard?.writeText){Promise.resolve(navigator.clipboard.writeText(url)).then(()=>toast(message),fallback);return}}catch{}fallback();
}


const resourceType=t=>RESOURCE_TYPES.find(x=>x[0]===t)?.[1]||"منبع";
const resourceImageURL=value=>{
 const s=String(value||"").trim();
 return /^\.\/materials\/book-covers\/[a-z0-9_-]+\.jpe?g$/i.test(s)?s:safeResourceURL(s);
};
const resourceLinks=(x, includeName=false)=>{
 const url=safeResourceURL(x.url),fa=safeResourceURL(x.urlFa),dl=safeResourceURL(x.downloadUrl),info=safeResourceURL(x.infoUrl);
 const match=dl&&dl.match(/^https:\/\/hassnboudlaie\.github\.io\/hasan-boudlaie\/ob-mba-classroom\/materials\/readings\/([a-z0-9_-]+\.(?:pdf|pptx))$/i);
 const sourceDeck=dl&&dl.match(/^https:\/\/hassnboudlaie\.github\.io\/hasan-boudlaie\/ob-mba-classroom\/materials\/original\/(session-0[45]-robbins\.ppt)$/i);
 const localDownload=Boolean(match||sourceDeck),fileName=(match||sourceDeck)?.[1]||"";
 const isPptx=/\.pptx(?:$|[?#])/i.test(dl),downloadLabel=x.downloadLabel?String(x.downloadLabel):isPptx?"دانلود PowerPoint":"دانلود خلاصه PDF";
 const resourceTitle=includeName?String(x.title||"").trim():"";
 const named=label=>resourceTitle?'aria-label="'+esc(label+"؛ "+resourceTitle)+'" ':"";
 const controls=(href,openLabel,copyLabel,file="")=>'<span class="resource-link-pair"><a class="btn secondary resource-open" '+named(openLabel)+'href="'+esc(href)+'" '+(file?'download="'+esc(file)+'"':'target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer"')+'>'+esc(openLabel)+' <span aria-hidden="true">↗</span></a>'+button(copyLabel,"copyResourceUrl","btn secondary resource-copy",named(copyLabel)+'data-url="'+esc(href)+'"')+'</span>';
 const download=dl?controls(dl,downloadLabel,"کپی لینک دانلود",localDownload?fileName:""):"";
 return '<div class="resource-actions" aria-label="لینک‌های فعال منبع">'+download
 +(url&&(!isPptx||url!==dl)?controls(url,x.type==="archive"?"باز کردن و دانلود فایل ZIP":x.type==="film"?"تماشای فیلم در Disney+":x.type==="video"?"تماشای ویدئو در YouTube":x.type==="book"?"اطلاعات و معرفی کتاب":x.type==="document"?"مشاهده PDF":includeName&&x.type==="article"?"مشاهدهٔ مقاله":"بازکردن منبع","کپی لینک"):"")
 +(info&&info!==url?controls(info,"معرفی رسمی Pixar","کپی لینک معرفی"):"")+(fa&&fa!==url?controls(fa,"معرفی ترجمه فارسی","کپی لینک فارسی"):"")+'</div>';
};
const resourceCovers=x=>{
 if(x.type!=="book")return "";
 const fa=resourceImageURL(x.coverFa),en=resourceImageURL(x.coverEn);
 if(!fa&&!en)return "";
 const image=(src,label)=>'<figure class="resource-cover"><img src="'+esc(src)+'" alt="'+esc(label+" — "+x.title)+'" loading="lazy" decoding="async"><figcaption>'+esc(label)+'</figcaption></figure>';
 return '<div class="resource-covers" aria-label="تصاویر جلد کتاب">'+(fa?image(fa,"جلد ترجمه فارسی"):"")+(en?image(en,"جلد نسخه اصلی انگلیسی"):"")+'</div>';
};
const terminologyPanel=sessionId=>{
 const glossary=window.OB_SESSION_TERMINOLOGY?.[sessionId];
 if(!glossary)return "";
 const terms=glossary.terms.map(([english,persian,definition])=>
  '<div class="resource-item"><dt><bdi lang="en" dir="ltr">'+esc(english)+'</bdi> · '+esc(persian)+'</dt>'
  +'<dd class="resource-note">'+esc(definition)+'</dd></div>'
 ).join("");
 const links=(glossary.links||[]).map(([label,url])=>'<li>'+fileAnchor(esc(url),esc(label))+'</li>').join("");
 return '<details class="disclosure resource-terminology"><summary><span>واژه‌نامهٔ دوزبانه · <bdi lang="en">Terminology</bdi></span>'
  +'<small>'+pf(glossary.terms.length)+' اصطلاح</small></summary>'
  +'<div class="disclosure-body"><dl class="resource-list">'+terms+'</dl>'
  +'<div class="resource-note"><strong>منابع واژه‌نامه</strong><p>'+esc(glossary.sources)+'</p>'
  +(links?'<ul>'+links+'</ul>':"")+'</div></div></details>';
};
const resourcePanel=s=>{
 const list=resourcesOf(s),compact=[3,4,5].includes(Number(s.id))&&ui.role==="student";
 const kindOf=x=>RESOURCE_TYPES.some(([kind])=>kind===x.type)?x.type:"other";
 const kinds=new Set(list.map(kindOf));
 const filter=compact&&window.OB_ACCESS?.role==="student"&&list.length>=8&&kinds.size>1;
 const filterId="ob-resource-type-"+s.id;
 const filterControl=filter?'<div class="field"><label for="'+filterId+'">نوع منبع</label><select id="'+filterId+'" data-action="resourceTypeFilter"><option value="">همهٔ منابع</option>'+RESOURCE_TYPES.filter(([kind])=>kinds.has(kind)).map(([kind,label])=>'<option value="'+kind+'">'+esc(label)+'</option>').join("")+'</select></div>':"";
 return '<section class="card resource-panel" aria-label="منابع تکمیلی جلسه"><div class="resource-panel-head"><div>'+(compact?"":'<span class="resource-caption">Additional Resources</span>')+'<h3>منابع تکمیلی جلسه '+pf(s.id)+'</h3>'+(compact?"":'<p>منابع انتخابی مدرس، همراه با ارتباط آن‌ها با مباحث درس</p>')+'</div><span class="pill"'+(filter?' data-resource-count role="status"':"")+'>'+(filter?list.length.toLocaleString("fa-IR"):list.length)+' منبع</span></div>'
 +filterControl+terminologyPanel(s.id)+(list.length?'<div class="resource-list">'+list.map(x=>{
 const card='<article class="resource-item"'+(filter?' data-resource-kind="'+kindOf(x)+'"':"")+'><div class="resource-item-top"><span class="resource-kind">'+esc(resourceType(x.type))+'</span>'+(x.optional?'<span class="pill">اختیاری · Optional</span>':"")+(x.duration?'<span class="resource-duration">'+esc(x.duration)+'</span>':"")+'</div>';
 const facts=(x.sourceEnTitle?'<p class="resource-original-title" lang="en" dir="ltr">'+esc(x.sourceEnTitle)+'</p>':"")
 +(x.author?'<p class="resource-author">'+esc(x.author)+'</p>':"")+resourceCovers(x)
 +(x.fileType?'<p class="resource-filemeta">'+esc(x.fileType)+(x.pages?' · '+esc(String(x.pages))+' صفحه':"")+(x.slides?' · '+esc(String(x.slides))+' اسلاید':"")+(x.fileSize?' · '+esc(x.fileSize):"")+'</p>':"")
 +(x.topic?'<p class="resource-topic"><strong>مرتبط با:</strong> '+esc(x.topic)+'</p>':"")
 +(x.note?'<p class="resource-note">'+esc(x.note)+'</p>':"")
 +(x.prompt?'<p class="resource-prompt"><strong>پرسش برای گفت‌وگوی کلاسی:</strong> '+esc(x.prompt)+'</p>':"")
 +(x.relatedSession?'<span class="resource-related">پیوند تکمیلی: جلسه '+pf(x.relatedSession)+'</span>':"");
 const access=(x.accessNote?'<p class="resource-access-note">'+esc(x.accessNote)+'</p>':"");
 const actions=resourceLinks(x,[3,4,5].includes(Number(s.id)));
 return card+'<h4>'+esc(x.title)+'</h4>'+(compact?access+actions+(facts?'<details class="disclosure resource-source-details"><summary aria-label="'+esc("جزئیات منبع؛ "+x.title)+'">جزئیات منبع</summary><div class="disclosure-body">'+facts+'</div></details>':""):facts+access+actions)+'</article>';
 }).join("")+'</div>':'<div class="resource-empty"><h4>هنوز منبع تکمیلی ثبت نشده است.</h4><p>کتاب‌ها، مقالات و ویدئوهای منتخب مدرس در این بخش قرار می‌گیرند.</p></div>')+'</section>';
};
const sessionResources=s=>motivationHandout(s)+resourcePanel(s)+(s.id===3?'<section class="card stack"><h4>فایل تکمیلی ارزیابی تیپ شخصیت</h4>'+fileAnchor(session03Paths.assessment,"دانلود فایل XLS",true)+'</section>':"");
const resourceFields=(r,uid,compactAdd=false)=>{
 const field=(label,key,value,required=false,textarea=false)=>{const id=uid+'-'+key;return '<div class="field"><label for="'+id+'">'+label+(required?' *':'')+'</label>'+(textarea?'<textarea id="'+id+'" name="'+key+'" rows="3" maxlength="1200">'+esc(value||"")+'</textarea>':'<input id="'+id+'" name="'+key+'" class="input" maxlength="800" '+(required?'required ':'')+'value="'+esc(value||"")+'">')+'</div>'};
 const typeField='<div class="field"><label for="'+uid+'-type">نوع منبع *</label><select id="'+uid+'-type" name="type">'+RESOURCE_TYPES.map(([id,label])=>'<option value="'+id+'" '+(id===(r.type||"link")?'selected':'')+'>'+label+'</option>').join("")+'</select></div>';
 if(compactAdd)return '<div class="resource-edit-grid">'+typeField
 +field("عنوان منبع","title",r.title,true)
 +field("ارتباط با کدام مبحث این جلسه؟","topic",r.topic,true)
 +field("لینک منبع (اختیاری برای کتاب)","url",r.url)
 +'</div><details class="disclosure hb-resource-advanced"><summary data-hb-resource-ui="advanced">'+chromeLabel("اطلاعات تکمیلی (اختیاری)","Additional details (optional)")+'</summary><div class="disclosure-body"><div class="resource-edit-grid">'
 +field("نویسنده / ارائه‌دهنده","author",r.author)
 +field("لینک معرفی ترجمه فارسی (در صورت وجود)","urlFa",r.urlFa)
 +field("لینک دانلود فایل (PDF یا PowerPoint)","downloadUrl",r.downloadUrl)
 +field("تصویر جلد فارسی (آدرس تصویر)","coverFa",r.coverFa)
 +field("تصویر جلد انگلیسی (آدرس تصویر)","coverEn",r.coverEn)
 +field("نکته آموزشی و دلیل معرفی","note",r.note,false,true)
 +field("پرسش پیشنهادی برای بحث","prompt",r.prompt,false,true)
 +'</div></div></details>';
 return '<div class="resource-edit-grid">'+typeField
 +field("عنوان منبع","title",r.title,true)
 +field("نویسنده / ارائه‌دهنده","author",r.author)
 +field("لینک منبع (اختیاری برای کتاب)","url",r.url)
 +field("لینک معرفی ترجمه فارسی (در صورت وجود)","urlFa",r.urlFa)
 +field("لینک دانلود فایل (PDF یا PowerPoint)","downloadUrl",r.downloadUrl)
 +(r.url||r.urlFa?resourceLinks(r):"")
 +field("تصویر جلد فارسی (آدرس تصویر)","coverFa",r.coverFa)
 +field("تصویر جلد انگلیسی (آدرس تصویر)","coverEn",r.coverEn)
 +field("ارتباط با کدام مبحث این جلسه؟","topic",r.topic,true)
 +field("نکته آموزشی و دلیل معرفی","note",r.note,false,true)
 +field("پرسش پیشنهادی برای بحث","prompt",r.prompt,false,true)
 +'</div>';
};
function teacherResources(){
 if(window.OB_ACCESS?.role!=="teacher")return '<section class="page"><h2>دسترسی مخصوص مدرس</h2></section>';
 const s=current(),list=resourcesOf(s);
 return '<div class="page resource-management"><div class="page-head"><div><span class="resource-caption">Resource Library</span><h2>منابع تکمیلی جلسه '+pf(s.id)+'</h2><p>'+esc(titleOf(s))+'</p></div>'+button("بازگشت به ویرایش جلسه","backToEditor","btn secondary")+'</div>'
 +'<section class="card stack"><h3>منابع ثبت‌شده ('+list.length+')</h3><details class="disclosure hb-resource-add"><summary data-hb-resource-ui="add">'+chromeLabel("افزودن منبع","Add resource")+'</summary><div class="disclosure-body"><p class="section-note resource-warning">منابع جدیدی که از فرم مدرس اضافه می‌کنید فعلاً فقط روی همین مرورگر ذخیره می‌شوند. منابع رسمی منتشرشده برای همه، مانند ویدئوی Trost و کتاب دنهارت، به صورت مستقل در محتوای عمومی اپ قرار گرفته‌اند.</p><form data-form="resource" data-index="-1" class="stack">'+resourceFields({},"resource-add",true)+'<button type="submit" class="btn gold" data-hb-resource-ui="add">'+chromeLabel("افزودن منبع","Add resource")+'</button></form></div></details>'+(list.length?list.map((r,i)=>{const official=officialResource(s,r);return '<div class="resource-admin-item" data-resource-origin="'+(official?"official":"local")+'"><div class="page-head"><div><strong>'+esc(r.title)+'</strong><p>'+esc(resourceType(r.type))+' · '+esc(r.topic||"بدون مبحث")+'</p></div>'+(official?'<span class="pill">'+chromeLabel("منبع رسمی · فقط مشاهده","Official resource · read-only")+'</span>':button(chromeLabel("حذف","Delete"),"deleteResource","btn danger sm",'data-index="'+i+'"'))+'</div>'
 +resourceLinks(r)
 +(official?'<p class="section-note">'+chromeLabel("این منبع جزو محتوای منتشرشده کلاس است و از این مرورگر تغییر نمی‌کند.","This resource belongs to the published course and cannot be changed from this browser.")+'</p>':'<details class="disclosure"><summary>'+chromeLabel("ویرایش منبع","Edit resource")+'</summary><div class="disclosure-body"><form data-form="resource" data-index="'+i+'" class="stack">'+resourceFields(r,"resource-edit-"+s.id+"-"+i)+'<button type="submit" class="btn">'+chromeLabel("ذخیره تغییرات","Save changes")+'</button></form></div></details>')+'</div>'}).join(""):'<p>هنوز منبعی ثبت نشده است.</p>')+'</section>'
 +(s.id===3?'<section class="card stack"><h4>فایل تکمیلی ارزیابی تیپ شخصیت</h4>'+fileAnchor(session03Paths.assessment,"دانلود فایل XLS",true)+'</section>':"")
 +terminologyPanel(s.id)
 +'</div>';
}

const selectedCases=new Map();
const activeCaseKey=s=>selectedCases.get(Number(s.id))??Number(s.id);
const activeCaseData=s=>window.OB_EXTRA_CASES?.[activeCaseKey(s)]||enriched(s);
const activeCaseWork=(s,preview=false)=>isTeacherStudentPreview()?previewStudyWork(activeCaseKey(s),"case"):preview?caseWorkForPreview(activeCaseKey(s)):studentWork({id:activeCaseKey(s)});
const caseItems=s=>window.OB_MOTIVATION_CASES?.[s.id]||(Number(s.id)===3?[
  [3,'۱. تناسب نقش یا برچسب شخصیت؟','پنج عامل بزرگ شخصیت (Big Five)، تناسب فرد و شغل (Person–Job Fit)','مدل رغبت‌های شغلی هالند (RIASEC)، تناسب فرد و سازمان (Person–Organization Fit)'],
  [31,'۲. مقصر شرایط است یا ما؟','منبع کنترل راتر (Locus of Control)، تعامل فرد و موقعیت (Person × Situation)','الگوی رفتاری نوع A، فرهنگ سازمانی، امنیت روانی (Psychological Safety)'],
  [32,'۳. لبخندی که هزینه دارد','کار هیجانی (Emotional Labor)، مدل توانشی هوش هیجانی (Ability Model of EI)','ابراز سطحی و تنظیم عمیق (Surface / Deep Acting)، قواعد ابراز هیجان (Display Rules)، کلیشه‌های جنسیتی']
]:[]);
function casePicker(s){
 const items=caseItems(s);
 if(!items.length)return '';
 const index=Math.max(0,items.findIndex(([id])=>id===activeCaseKey(s))),selected=items[index];
 return '<section class="card stack hb-case-picker hb-case-picker-compact"><details><summary><span>پرونده '+esc((index+1).toLocaleString("fa-IR"))+' از '+esc(items.length.toLocaleString("fa-IR"))+'</span><strong>'+esc(selected[1])+'</strong><small>انتخاب پرونده دیگر</small></summary><p>هر کیس تحلیل و ثبت مستقل دارد. یکی را باز کنید و پس از تکمیل، به کیس بعدی بروید.</p><div class="stack">'+items.map(([id,title,main,extra],i)=>button('<span style="display:block;font-weight:700">'+esc(s.id===3?title:(i+1).toLocaleString('fa-IR')+'. '+title)+'</span><span style="display:block;font-size:.81em;font-weight:400;line-height:1.75;margin-top:5px"><strong>اصلی:</strong> '+esc(main)+'</span><span style="display:block;font-size:.81em;font-weight:400;line-height:1.75;margin-top:2px"><strong>مکمل:</strong> '+esc(extra)+'</span>','selectSessionCase',activeCaseKey(s)===id?'btn':'btn secondary','style="display:block;width:100%;text-align:start;white-space:normal;height:auto;min-height:44px;padding:8px 16px" data-case-key="'+id+'"'+(activeCaseKey(s)===id?' aria-current="true"':''))).join("")+'</div></details></section>'
}
function caseWorkspace(s,x){
 const assignment=(kind,existingOnly=false)=>isGuest()||isTeacherStudentPreview()?"":(window.OB_ASSIGNMENTS?.studentHTML(s.id,kind,{existingOnly})||"");
 if(x?.caseStudy&&x.caseFramework){
  const prior=Number(s.id)===3?"":assignment("case",true);
  const preview=isTeacherStudentPreview();
  return casePicker(s)+(window.OB_GUIDED?.casePage?.(activeCaseData(s),activeCaseWork(s,preview),preview,caseItems(s).find(([id])=>id===activeCaseKey(s)))||'<p>بخش تحلیل بارگذاری نشد.</p>')+(prior?'<details class="lesson-panel"><summary>سوابق تکلیف متنی یا فایل قبلی</summary><div class="lesson-panel-body">'+prior+'</div></details>':"");
 }
 return lessonSection("کیس مدیریتی",s.caseText,true)+sourceLink(s)+lessonSection("پرسش‌های تحلیل کیس",s.caseQuestion,true)+assignment("case");
}
const isSessionFourDraft=s=>Number(s.id)===4&&!s.published;
const sessionDisclosure=(name,inner,open=false)=>'<details class="disclosure"'+(open?' open':'')+'><summary>'+name+'</summary><div class="disclosure-body">'+inner+'</div></details>';
function sessionFourPreview(s){
 const sections=[
  ["theory","عنوان و اهداف یادگیری",'<p>اهداف یادگیری هنوز منتشر نشده‌اند.</p>'],
  ["slides","اسلایدهای تدریس",lectureFileCards(s)],
  ["album","آلبوم تصاویر",'<p>هنوز تصویری اضافه نشده است.</p>'],
  ["podcast","پادکست",sessionPodcast(s)],
  ["case","کیس، تحلیل و ثبت تکلیف",'<p>کیس و تکلیف این جلسه هنوز منتشر نشده‌اند.</p>'],
  ["finalQuiz","آزمون جلسه "+pf(s.id),'<p>آزمون این جلسه هنوز منتشر نشده است.</p>'],
  ["resources","منابع تکمیلی",sessionResources(s)]
 ];
 return '<section class="page lesson-page ob-reading-workspace"><header class="ob-lesson-header"><div><span class="ob-lesson-session-number">'+chromeLabel("جلسه ","Session ")+pf(s.id)+chromeLabel(" از ۱۶"," of 16")+'</span><h2 lang="fa" dir="auto">'+esc(titleOf(s))+'</h2></div>'+button(chromeLabel("جلسات درس","Course sessions"),"backSessions","btn secondary")+'</header>'
  +sections.filter(([id])=>!isGuest()||id!=="finalQuiz").map(([id,label,body])=>sessionDisclosure(label,body,ui.tab===id&&id!=="theory")).join("")+'</section>';
}
function sessionStudent(){const s=current(),x=enriched(s),hasSlides=Array.isArray(s.presentation)&&s.presentation.length>0;
const tabs=sessionTabs.filter(([id])=>(!["sdtLab","flowLab"].includes(id)||Number(s.id)===5)&&(id!=="album"||[3,4,5].includes(Number(s.id)))&&(id!=="podcast"||sessionPodcasts[s.id])&&(!isGuest()||id!=="finalQuiz"));
if(!s.published){
 if(isSessionFourDraft(s))return sessionFourPreview(s);
 if(seedLesson(s.id).resources.length){
  return '<section class="page lesson-page ob-reading-workspace"><header class="ob-lesson-header"><div><span class="ob-lesson-session-number">جلسه '+pf(s.id)+' از ۱۶</span><h2>'+esc(s.title||seedLesson(s.id).title)+'</h2></div>'+button("جلسات درس","backSessions","btn secondary")+'</header><div class="ob-unpublished-panel"><p>منابع تکمیلی این جلسه در دسترس است. محتوای اصلی جلسه بعداً منتشر می‌شود.</p></div>'+sessionResources(s)+'</section>';
 }
 return '<section class="page ob-unpublished-session"><header class="ob-workspace-head"><div class="ob-workspace-title"><h2>جلسه '+pf(s.id)+'</h2><p>'+esc(titleOf(s))+'</p></div></header><div class="ob-unpublished-panel"><h3>محتوای این جلسه هنوز منتشر نشده است</h3><p>می‌توانید تا زمان انتشار به طرح درس مراجعه کنید یا از جلسه‌های آماده مطالعه استفاده کنید.</p><div class="btn-row">'+button("بازگشت به جلسات","backSessions","btn secondary")+button("مشاهده طرح درس","navigate","btn",'data-page="syllabus"')+'</div></div></section>';
}
if(["reflection","activity"].includes(ui.tab))ui.tab="case";
if(!tabs.some(([id])=>id===ui.tab))ui.tab=tabs[0][0];
let c="";
if(!s.published)c='<div class="empty-study"><h3>هنوز منتشر نشده</h3></div>';
else if(ui.tab==="theory"){c=x?lessonSection("اهداف یادگیری",s.outcomes)+guidedPanel(s,x,"concepts"):lessonSection("اهداف یادگیری",s.outcomes)+lessonSection("مفاهیم و نظریه‌ها",s.theory,true)+lessonSection("مدل نظری",s.model);if(window.OB_ACCESS?.role==="student"&&window.OB_JOURNEY)c+='<details class="disclosure"><summary>سفر یادگیری همین جلسه</summary><div class="disclosure-body">'+window.OB_JOURNEY.homeHTML(s.id,s.published)+'</div></details>';}
if(ui.tab==="theory"&&[4,5].includes(Number(s.id))){
 const reinforcementCheck=Number(s.id)===4
 ?{title:"تفاوت هدف و تقویت در یک مثال",body:"در یک شیفت فرضی، سرپرست قبل از شروع کار می‌گوید هدف این است که کنترل کیفیت هر قطعه قبل از تحویل ثبت شود. این هدف جهتِ عمل را روشن می‌کند. پس از ثبت، بازخورد مشخص می‌دهد. برای اینکه بدانیم این پیامد نقش تقویت‌کننده داشته یا نه، باید تکرار همان رفتار را در فرصت‌های بعدی ببینیم؛ صرف تشکر یا ثبت همان روز کافی نیست.",source:"رابینز و جاج، مبانی رفتار سازمانی، ویرایش ۱۵، فصل ۷، صفحه‌های ۱۱۲ و ۱۱۳؛ رفتار سازمانی، ویرایش جهانی ۱۸، فصل ۷، بخش نظریهٔ تقویت."}
 :{title:"قدردانی یا تقویت؟ چطور در عمل بسنجیم؟",body:"در یک کارگاه فرضی، سرپرست همان شیفت از گزارش دقیق نقص قدردانی می‌کند. چند شیفت هم‌نوع را قبل و بعد مقایسه کنید: چه سهمی از نقص‌هایی که در وارسی مستقل پیدا شد، پیش از تحویل ثبت شده بود؟ اگر حجم کار، روش کشف نقص یا سامانه هم عوض شده، افزایش ثبت را فقط به قدردانی نسبت ندهید. برای سنجش کیفیت، برگشت قطعه را جدا پیگیری کنید.",source:"رابینز و جاج، مبانی رفتار سازمانی، ویرایش ۱۵ و رفتار سازمانی، ویرایش جهانی ۱۸، فصل ۸، بخش برنامه‌های قدردانی کارکنان؛ این مثال و سنجه تألیفی‌اند."};
 c+=sessionDisclosure(reinforcementCheck.title,'<p>'+esc(reinforcementCheck.body)+'</p><p class="resource-caption">'+esc(reinforcementCheck.source)+'</p>');
}
if(ui.tab==="resources")c=sessionResources(s);
else if(ui.tab==="slides")c=lectureFileCards(s);
else if(ui.tab==="album")c=sessionAlbum(s);
else if(ui.tab==="podcast")c=sessionPodcast(s);
else if(ui.tab==="sdtLab")c=sessionSDTLab(s);
else if(ui.tab==="flowLab")c=sessionFlowLab();
else if(ui.tab==="examples"){
 const story=Number(s.id)===3 ? `<article class="card stack">
 <h3>داستان یک استعداد؛ از کشف تا پرورش نقاط قوت</h3>
 <p>در ۱۳ پوستر ببینید سارا چگونه استعدادش را در آموزش کارکنان به کار می‌گیرد. در پوستر آخر، تجربهٔ خودتان را مرور کنید.</p>
 <a class="btn secondary" href="../organizational-behavior/talent/sara/" target="_blank" rel="noopener">مشاهدهٔ آلبوم سارا ↗</a>
 </article>` : "";
 c=story+(x?guidedPanel(s,x,"examples"):lessonSection("مثال‌ها",s.model));c+=window.HB_APPROVED_SCIENCE?.examples({sessionId:Number(s.id),published:s.published===true,approved:window.OB_ACCESS?.approved===true,role:window.OB_ACCESS?.role,tab:"examples"})||"";
}
else if(ui.tab==="case")c=caseWorkspace(s,x);
else if(ui.tab==="finalQuiz")c=isTeacherStudentPreview()?'<section class="card stack"><h3 data-preview-quiz-title>'+chromeLabel("پیش‌نمایش آزمون","Quiz preview")+'</h3><p data-preview-quiz-note>'+chromeLabel("آزمون رسمی در نمای آزمایشی دانشجو اجرا نمی‌شود. بانک سؤال و زمان‌بندی را در نمای مدرس ببینید.","Official quizzes do not run in student preview. View the question bank and schedule in instructor view.")+'</p>'+button(chromeLabel("مشاهده آزمون در نمای مدرس","Open instructor quiz view"),"previewQuizAdmin","btn secondary")+'</section>':window.OB_QUIZ?.studentHTML(s.id)||'<p role="alert">بخش آزمون بارگذاری نشد. پیش از شروع آزمون، صفحه را دوباره باز کنید.</p>';
if(ui.tab==="theory"&&s.published)c=(window.HB_ACADEMIC_GUIDE?.lesson({sessionId:Number(s.id),published:s.published===true})||"")+c;
return '<div class="page lesson-page ob-reading-workspace"><header class="ob-lesson-header"><div><span class="ob-lesson-session-number">جلسه '+pf(s.id)+' از ۱۶</span><h2>'+esc(titleOf(s))+'</h2></div>'+button("جلسات درس","backSessions","btn secondary")+'</header>'
 +'<div class="ob-reading-layout"><aside class="ob-reading-aside"><div class="field section-picker"><div class="hb-lesson-shortcuts" role="group" aria-label="'+chromeLabel("بخش‌های اصلی جلسه","Main lesson sections")+'">'+tabs.filter(([id])=>["theory","case","finalQuiz","resources"].includes(id)).map(([id,l])=>button(id==="case"?chromeLabel("پرونده","Case"):id==="theory"?chromeLabel("مفاهیم","Concepts"):id==="resources"?chromeLabel("منابع","Resources"):chromeLabel("آزمون","Quiz"),"sessionTab","btn secondary"+(ui.tab===id?" current":""),'data-tab="'+id+'"'+(ui.tab===id?' aria-current="page"':""))).join("")+'</div><details class="hb-section-more" '+((typeof window.innerWidth!=="number"||window.innerWidth>760)?'open':'')+'><summary>'+chromeLabel("بخش‌های دیگر","Other lesson sections")+(!["theory","case","finalQuiz","resources"].includes(ui.tab)?': <span>'+esc(sessionTabText(ui.tab,tabs.find(([id])=>id===ui.tab)?.[1]||""))+'</span>':"")+'</summary><label for="sectionSelect">'+chromeLabel("همه بخش‌های جلسه","All lesson sections")+'</label><select id="sectionSelect" data-action="sessionPicker">'+tabs.map(([id,l])=>'<option value="'+id+'" '+(ui.tab===id?"selected":"")+'>'+esc(sessionTabText(id,l))+'</option>').join("")+'</select></details></div></aside><div class="ob-reading-content">'+(c||'<div class="empty-study"><h3>محتوا موجود نیست</h3></div>')+'</div></div></div>'}

const types=[["simplify","ساده‌تر شدن اپ"],["add","افزودن امکان مفید"],["remove","حذف مورد غیرضروری"],["improve","بهبود ظاهر یا عملکرد"],["problem","گزارش مشکل"]];
// The previous shared feedback array remains untouched for a future owner-verified recovery.
// No legacy entry is shown or assigned to the next user.
const noteAccess=window.OB_ACCESS,sessionNotes=[],noteIdentityKey="mba-ob-classroom-attendance-identity-v1";
const noteCredential=()=>{try{return JSON.parse(localStorage.getItem(noteIdentityKey)||"null")}catch{return null}};
const noteOwnerToken=noteCredential()?.token;
const noteActive=()=>{const c=noteCredential();return window.OB_ACCESS===noteAccess&&noteAccess?.approved===true&&["student","guest"].includes(noteAccess.role)&&!isTeacherStudentPreview()&&typeof noteOwnerToken==="string"&&!!noteOwnerToken&&c?.token===noteOwnerToken&&c?.role===noteAccess.role};
window.addEventListener("storage",e=>{if((e.key===noteIdentityKey||e.key===null)&&!noteActive())sessionNotes.length=0});
window.addEventListener("pageshow",()=>{if(!noteActive())sessionNotes.length=0});

function noteManager(){
 if(!noteActive()){sessionNotes.length=0;return null}
 if(noteAccess.role==="student"&&window.HB_PERSONAL_NOTES)return window.HB_PERSONAL_NOTES;
 return {read:()=>noteActive()?{items:sessionNotes.slice(),persistent:false}:{items:[],persistent:false},add:n=>{if(!noteActive())return "rejected";sessionNotes.unshift({...n});return "temporary"}};
}
function feedbackStudent(){
 const notes=noteManager()?.read()||{items:[],persistent:false};
 const description=isGuest()?"این یادداشت موقت بازدید است و در مرورگر یا سامانه رسمی ذخیره نمی‌شود.":(notes.persistent?"این یادداشت خصوصی و مخصوص همین حساب در این مرورگر است؛ به مدرس ارسال نمی‌شود.":"این یادداشت موقت همین نشست است؛ ذخیره پایدار در دسترس نیست. به مدرس ارسال نمی‌شود.");
 return '<div class="page feedback-area"><div><h2>پیشنهاد بهبود اپ</h2></div><p>'+description+'</p>'+(isGuest()?"":'<p class="section-note">یادداشت‌های قدیمی بدون مالک مشخص تا احراز مالکیت نمایش داده نمی‌شوند؛ اصل داده‌ها محفوظ است.</p>')+'<form data-form="feedback" class="card stack"><div class="field"><label for="feedback-cat">موضوع پیشنهاد</label><select id="feedback-cat" name="category" required>'+types.map(([v,l])=>'<option value="'+v+'">'+l+'</option>').join("")+'</select></div><div class="field"><label for="feedback-text">پیشنهاد شما</label><textarea id="feedback-text" name="text" required maxlength="1500" placeholder="چه چیزی باید تغییر کند؟"></textarea></div><label class="check"><input type="checkbox" name="anonymous" value="1"> یادداشت بدون نام</label><button type="submit" class="btn">ثبت یادداشت شخصی</button></form><div class="card stack"><h3>یادداشت‌های من</h3>'+(notes.items.length?notes.items.map(f=>'<div class="row-item"><span>'+esc(f.text)+'</span><span class="pill">شخصی</span></div>').join(""):'<p class="muted">هنوز یادداشتی ثبت نشده است.</p>')+'</div></div>';
}
const joinLink="https://hassnboudlaie.github.io/hasan-boudlaie/ob-mba-classroom/";
function joinQrCard(projector=false){const L=chromeLabel;return '<section class="'+(projector?'join-qr-projector':'join-qr-card')+'" aria-label="'+L("QR ورود به کلاس","Classroom entry QR")+'"><div class="join-qr-copy"><span class="join-qr-label">'+L("دانشگاه علامه طباطبایی · MBA","Allameh Tabataba’i University · MBA")+'</span><h3>'+L("ورود به کلاس","Join the classroom")+'</h3><p>'+L("QR را اسکن کنید و با کد دانشجویی درخواست ورود دهید.","Scan the QR code and request access using your student number.")+'</p></div><div class="join-qr-image"><img src="./join-qr.svg" alt="'+L("کیوآر ورود به اپ مدیریت رفتار سازمانی MBA علامه","QR code for the Allameh MBA organizational behavior classroom")+'" width="450" height="450" decoding="async"></div>'+(projector?'<p class="join-qr-note">'+L("ورود پس از تأیید مدرس فعال می‌شود.","Access requires instructor approval.")+'</p>':'<div class="join-qr-actions">'+button(L("نمایش روی پروژکتور","Show on projector"),"showJoinQR","btn gold")+button(L("کپی لینک کلاس","Copy classroom link"),"copyClassLink","btn secondary")+'</div>')+'</section>'}
function teacherHome(){
 return '<div class="page teacher-home ob-workspace ob-teacher-console" dir="'+(chromeLanguage==="en"?"ltr":"rtl")+'" lang="'+chromeLanguage+'">'
 +'<header class="ob-workspace-head"><div class="ob-workspace-title"><h2>'+chromeLabel("میز کار مدرس","Instructor workspace")+'</h2></div></header>'
 +'<section class="hb-acad-dashboard" id="hbAcademicDashboard" aria-label="نمای واقعی کلاس"><p role="status">در حال دریافت داده‌های مجاز…</p></section>'
 +'<section class="card stack"><h3>'+chromeLabel("همه جلسات کلاس","All classroom sessions")+'</h3>'+button(chromeLabel("مشاهده و مدیریت ۱۶ جلسه","View and manage 16 sessions"),"navigate","btn secondary",'data-page="sessions"')+'<div class="hb-teacher-published" aria-label="'+chromeLabel("جلسات منتشرشده","Published sessions")+'">'+state.sessions.filter(s=>s.published).map(item=>button(chromeLabel("جلسه ","Session ")+pf(item.id),"editSession","btn secondary",'data-id="'+item.id+'"')).join("")+'</div></section>'
 +'<nav class="ob-console-section" aria-label="دانشجویان و باشگاه"><div class="ob-console-list">'
 +'<a class="ob-console-row" href="./participation.html?v=4"><span><strong>'+chromeLabel("پرونده دانشجویان","Student records")+'</strong><small>'+chromeLabel("نمرات، تکالیف، حضور و فعالیت یادگیری","Grades, assignments, attendance and learning activity")+'</small></span><span aria-hidden="true">←</span></a>'
 +'<a class="ob-console-row" href="./community.html"><span><strong>باشگاه اندیشه</strong></span><span aria-hidden="true">←</span></a>'
 +'</div></nav>'
 +'<details class="disclosure ob-console-settings"><summary>'+chromeLabel("ابزارهای کلاس و تنظیمات","Classroom tools and settings")+'</summary><div class="disclosure-body">'
 +'<button type="button" class="btn secondary" data-open-recovery>'+chromeLabel("بازیابی حساب دانشجو","Recover student account")+'</button>'+joinQrCard(false)+button("گروه‌بندی کلاس","navigate","btn secondary",'data-page="groups"')
 +button("یادداشت‌های این دستگاه","navigate","btn secondary",'data-page="feedback"')
 +button(chromeLabel("دریافت پشتیبان تنظیمات محلی","Download local settings backup"),"export","btn secondary")+'<p class="section-note">یادداشت‌ها و پاسخ‌های قدیمی فاقد مالکیت تأییدشده در این خروجی نیستند؛ اصل داده‌ها حذف نمی‌شود.</p></div></details></div>';
}

function teacherSessions(){return '<div class="page"><div class="page-head"><div><h2>مدیریت جلسات</h2></div>'+button("طرح درس ۴۸ ساعته","navigate","btn secondary",'data-page="syllabus"')+'</div><div class="card stack">'+sessionTiles(true)+'</div></div>'}
const previewCaseWork={};const caseWorkForPreview=id=>previewCaseWork[id]||(previewCaseWork[id]={guidedAnswers:{}});
const teacherCaseQuestions=s=>{
 const steps=enriched(s)?.caseFramework?.steps||[],cfg=window.OB_CASE_CHOICES?.[s.id]?.steps;
 if(!cfg)return '<p>پرسش‌های ساختارمند این جلسه هنوز آماده نشده‌اند.</p>';
 return '<div class="stack">'+steps.map((item,i)=>{const q=cfg[item.key];if(!q)return "";return '<section class="card stack"><h4>'+pf(i+1)+' · '+esc(item.title)+'</h4><p>'+esc(q.question||item.prompt)+'</p><ol style="list-style:none;padding-inline-start:0">'+q.options.map((v,j)=>'<li style="padding:6px 0">'+["الف","ب","پ","ت"][j]+' — '+esc(v)+'</li>').join("")+'</ol><small>دانشجو می‌تواند زیر سؤال دلیل انتخاب یا تحلیل تکمیلی خود را بنویسد (اختیاری).</small></section>'}).join("")+'</div>';
};
const teacherCaseData=s=>{
 const c=enriched(s)?.caseStudy;
 if(!c)return s.caseText?'<section class="card stack"><h4>متن کیس</h4>'+multiline(s.caseText)+'</section>':'<p>کیس این جلسه هنوز آماده نشده است.</p>';
 const rows=c.dataTable||[],table=rows.length?'<div class="gr-table-scroll"><table class="gr-case-table"><thead><tr>'+rows[0].map(v=>'<th scope="col">'+esc(v)+'</th>').join("")+'</tr></thead><tbody>'+rows.slice(1).map(row=>'<tr>'+row.map(v=>'<td>'+esc(v)+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>':"";
 return '<section class="card stack"><h4>'+esc(c.title)+'</h4><small>'+esc(c.tag||"")+'</small>'+richList(c.facts||[],false)+table+richPart("مسئله تصمیم‌گیری",c.decision)+'</section>';
};
function teacherEditor(){
 const s=current(),draft=isSessionFourDraft(s),section=sessionDisclosure;
 const fld=(label,name,value,rows=0,help="")=>'<div class="field"><label for="e-'+name+'">'+label+'</label>'+(rows?'<textarea id="e-'+name+'" name="'+name+'" rows="'+rows+'">'+esc(value)+'</textarea>':'<input id="e-'+name+'" name="'+name+'" class="input" value="'+esc(value)+'">')+(help?'<small>'+help+'</small>':"")+'</div>';
 const album=[3,4,5].includes(Number(s.id))?section("آلبوم تصاویر",sessionAlbum(s)||'<p>هنوز تصویری اضافه نشده است.</p>',ui.tab==="album"):"";
 const caseContent=enriched(s)?.caseFramework
  ?(casePicker(s)+window.OB_GUIDED?.casePage?.(activeCaseData(s),activeCaseWork(s,true),true,caseItems(s).find(([id])=>id===activeCaseKey(s)))||'<p>پیش‌نمایش کیس بارگذاری نشد.</p>')
  :teacherCaseData(s)+fld("متن کیس","caseText",s.caseText,4)+fld("پرسش‌های تحلیل کیس","caseQuestion",s.caseQuestion,2);
 const quizContent=draft?'<p>آزمون این جلسه هنوز آماده نشده است.</p>':'<div class="teacher-inline-quiz"><div class="teacher-inline-quiz-intro"><strong>آزمون '+pf(window.OB_QUIZ?.expectedCount?.(s.id)||10)+' سؤالی جلسه '+pf(s.id)+'</strong><p>این بخش مخصوص مدرس است؛ سؤال‌ها، چهار گزینه هر سؤال، پاسخ صحیح و توضیح علمی مستقیماً از بانک امن آزمون دریافت می‌شوند. دانشجو تنها در مسیر «آزمون پایان جلسه» و در بازه تعیین‌شده آزمون را انجام می‌دهد.</p></div><div data-quiz-teacher-preview="'+s.id+'" class="quiz-teacher-preview"><p>در حال دریافت آزمون از بانک سؤالات مدرس…</p></div><div class="btn-row">'+button("مدیریت زمان و مشاهده پاسخ دانشجویان","openSessionQuizAdmin","btn secondary")+'</div></div>';
 return '<div class="page"><div class="page-head"><div><h2>ویرایش جلسه '+pf(s.id)+'</h2><small class="app-release">نسخه ۸۸</small></div>'+tip(s)+'</div><form class="editor-form" data-form="session">'
  +section("عنوان و اهداف یادگیری",fld("عنوان جلسه","title",s.title)+fld("اهداف یادگیری","outcomes",s.outcomes,3),!draft)
  +section("اسلایدهای تدریس",lectureFileCards(s),!draft||ui.tab==="slides")
  +album+(sessionPodcasts[s.id]?section("پادکست",sessionPodcast(s),ui.tab==="podcast"):"")
  +(Number(s.id)===5?section("آزمایشگاه تعاملی پژوهش انگیزش",sessionSDTLab(s),true):"")
  +(Number(s.id)===5?section("غرقگی و نقشهٔ تجربهٔ کاری",sessionFlowLab(),ui.tab==="flowLab"):"")
  +section("کیس، تحلیل و ثبت تکلیف",caseContent,ui.tab==="case")
  +section("آزمون جلسه "+pf(s.id),quizContent,!draft)
  +section("منابع تکمیلی",sessionResources(s)+'<div class="btn-row">'+button("مدیریت منابع همین جلسه","manageResources","btn secondary")+'</div>',draft&&ui.tab==="resources")
  +'<div class="card stack"><div class="btn-row"><button type="submit" class="btn">ذخیره همه تغییرات</button>'+button("جلسه جاری","setActiveSession","btn secondary")+button("بازگشت به جلسات","backTeacherSessions")+'</div></div></form></div>';
}
function teacherGroups(){return '<div class="page"><h2>مدیریت گروه‌ها</h2><form class="card stack" data-form="group"><div class="field"><label for="groupName">نام گروه</label><input id="groupName" class="input" name="name" maxlength="80" placeholder="مثلاً گروه الف" required></div><button type="submit" class="btn">ایجاد گروه</button></form><div class="grid three">'+(state.groups.length?state.groups.map((g,i)=>'<div class="card stack"><h3>'+esc(g.name)+'</h3>'+button("حذف گروه","deleteGroup","btn danger sm",'data-index="'+i+'"')+'</div>').join(""):'<div class="card"><p>گروهی ثبت نشده است.</p></div>')+'</div></div>'}
const assessmentPages=["grades","quizAdmin","caseReviews"];
function assessmentPage(){
 const quiz=ui.page==="quizAdmin";
 return '<div class="page"><header class="ob-workspace-head"><div class="ob-workspace-title"><h2 data-hb-assessment-ui="heading">'+chromeLabel("ارزیابی","Assessment")+'</h2></div></header>'
 +'<nav class="btn-row" data-hb-assessment-nav aria-label="'+chromeLabel("بخش‌های ارزیابی","Assessment sections")+'">'
 +button(chromeLabel("آزمون‌ها","Quizzes"),"navigate",quiz?"btn":"btn secondary",'data-page="quizAdmin" data-hb-assessment-ui="quiz"'+(quiz?' aria-current="page"':""))
 +button(chromeLabel("تکالیف و کیس‌ها","Assignments and cases"),"navigate",quiz?"btn secondary":"btn",'data-page="caseReviews" data-hb-assessment-ui="cases"'+(!quiz?' aria-current="page"':""))
 +'</nav>'
 +(quiz?(window.OB_QUIZ?.teacherHTML()||""):
 '<details class="disclosure" open><summary data-hb-assessment-ui="caseDetail">'+chromeLabel("تحلیل شش‌مرحله‌ای کیس","Six-step case analysis")+'</summary><div class="disclosure-body">'+(window.OB_CASE?.teacherHTML()||"")+'</div></details>'
 +'<details class="disclosure"><summary data-hb-assessment-ui="files">'+chromeLabel("پاسخ‌های متنی و فایل‌ها","Written responses and files")+'</summary><div class="disclosure-body">'+(window.OB_ASSIGNMENTS?.teacherHTML()||"")+'</div></details>')+'</div>';
}
function teacherFeedback(){return '<div class="page"><div class="page-head"><div><h2>یادداشت‌های این دستگاه</h2></div></div><section class="card stack"><h3>حریم خصوصی یادداشت‌ها</h3><p>یادداشت‌های قدیمی بدون مالک مشخص تا احراز مالکیت نمایش داده نمی‌شوند؛ اصل داده‌ها محفوظ است. یادداشت شخصی دانشجو به‌عنوان بازخورد رسمی مدرس ثبت نمی‌شود.</p></section></div>'}
function teacherRender(){if(ui.page==="resources")return teacherResources();if(ui.page==="syllabus")return syllabusRender();if(ui.page==="presentation")return presentationPage();if(ui.page==="original")return originalEnglishPage();if(ui.page==="sessions")return teacherSessions();if(ui.page==="edit")return teacherEditor();if(ui.page==="groups")return teacherGroups();if(assessmentPages.includes(ui.page))return assessmentPage();if(ui.page==="feedback")return teacherFeedback();return teacherHome()}
function projectRender(){
 const p=state.poll,s=state.sessions[state.active-1],L=chromeLabel,hasQuestion=Boolean(String(p.question||"").trim()),validOptions=p.options.map((x,i)=>String(x||"").trim()?i:null).filter(x=>x!==null),hasPoll=hasQuestion&&validOptions.length>=2,counts=p.options.map((_,i)=>validOptions.includes(i)?p.votes.filter(v=>v.choice===i).length:0),sum=counts.reduce((x,y)=>x+y,0),showResults=state.projector==="poll"&&hasPoll&&p.show;
 return '<div class="page" lang="'+chromeLanguage+'" dir="'+(chromeLanguage==="en"?"ltr":"rtl")+'"><div class="page-head"><div><h2>'+L("نمای پروژکتور","Projector view")+'</h2></div><div class="projector-controls">'+button(L("QR ورود","Join QR"),"projectJoinQR","btn sm gold")+button(L("نمایش جلسه","Show lesson"),"projectLesson","btn sm secondary")+((window.OB_PRESENTER?.count(s,"fa")||0)>0?button(L("پخش اسلایدهای فارسی","Play Persian slides"),"projectPresentation","btn sm"):"")+(window.OB_PRESENTER?.supportsOriginal(s)?button(L("پخش نسخه اصلی انگلیسی","Play original English slides"),"projectEnglishOriginal","btn sm secondary"):"")+button(L("نمایش نظرسنجی","Show poll"),"projectPoll","btn sm secondary")+(state.projector==="poll"&&hasPoll?button(p.show?L("پنهان‌کردن نتایج","Hide results"):L("نمایش نتایج","Show results"),"toggleResults","btn sm"):"")+button(L("حالت تمام‌صفحه","Full screen"),"fullscreenProjector","btn sm secondary")+'</div></div><div class="projector-wrap">'+button(L("خروج از تمام‌صفحه","Exit full screen"),"fullscreenProjector","hb-projector-exit btn secondary")+'<div class="projector-header"><div><small>'+L("دانشگاه علامه طباطبایی","Allameh Tabataba’i University")+'</small><h2>'+L("مدیریت رفتار سازمانی","Organizational Behavior")+'</h2></div><span>'+L("جلسه ","Session ")+pf(state.active)+'</span></div>'+(state.projector==="join"?joinQrCard(true):state.projector==="lesson"?'<div class="projector-content" lang="fa" dir="rtl"><h3>'+esc(s.title||"عنوان جلسه هنوز ثبت نشده است")+'</h3><p class="question">'+multiline(s.model||s.theory||"محتوا موجود نیست.")+'</p></div>':'<div class="projector-content"><h3>'+L("نظرسنجی کلاسی","Class poll")+'</h3><p class="question" dir="auto">'+esc(hasQuestion?p.question:L("پرسشی ثبت نشده.","No question has been recorded."))+'</p>'+(hasQuestion&&!hasPoll?'<p>'+L("گزینه‌های نظرسنجی هنوز کامل نیست.","The poll needs at least two options.")+'</p>':"")+(hasPoll?(showResults?'<div class="steps">'+p.options.map((x,i)=>x?'<div style="text-align:start"><div class="page-head"><span dir="auto">'+esc(x)+'</span><strong>'+Math.round((counts[i]/Math.max(1,sum))*100)+'%</strong></div><div class="projector-bar"><span style="width:'+Math.round((counts[i]/Math.max(1,sum))*100)+'%"></span></div></div>':"").join("")+'</div>':'<div class="projector-options">'+p.options.filter(Boolean).map((x,i)=>'<div class="projector-option"><strong>'+L(["الف","ب","پ","ت"][i],["A","B","C","D"][i])+'</strong><span dir="auto">'+esc(x)+'</span></div>').join("")+'</div>'):"")+'</div>')+'<div class="projector-footer">'+(state.projector==="join"?L("ورود دانشجو پس از تأیید مدرس فعال می‌شود.","Student access requires instructor approval."):showResults?L("تعداد پاسخ‌های آزمایشی: ","Practice responses: ")+sum:L("پاسخ‌ها و نتیجه‌ها با کنترل مدرس نمایش داده می‌شوند.","Responses and results are controlled by the instructor."))+'</div></div></div>'
}
const navIcon=id=>{
 const paths={
  home:'<path d="m5 25 19-17 19 17v19H29V31H19v13H5V25Z" />',
  sessions:'<rect x="8" y="6" width="34" height="40" rx="5"/><path d="M16 17h19M16 25h19M16 33h13M3 17h7M3 31h7"/>',
  lab:'<path d="M18 5h12m-9 0v15L10 38a4 4 0 0 0 3 6h22a4 4 0 0 0 3-6L27 20V5M16 30h16m-12 5h1m7 4h1"/>',
  live:'<rect x="6" y="11" width="36" height="34" rx="5"/><path d="M6 22h36M16 5v12M32 5v12m-17 18 6 6 13-14"/>',
  attendance:'<rect x="6" y="11" width="36" height="34" rx="5"/><path d="M6 22h36M16 5v12M32 5v12m-17 18 6 6 13-14"/>',
  results:'<path d="M7 44V27h8v17M20 44V18h8v26M33 44V9h8v35M3 44h42"/>',
  grades:'<path d="M7 44V27h8v17M20 44V18h8v26M33 44V9h8v35M3 44h42"/>'
 };
 return '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+(paths[id]||paths.home)+'</svg>';
};

// Navigation state is kept inside the classroom instead of leaving the app.
// It also supports the Android/browser Back gesture after SPA transitions.
const contextNav=document.querySelector("#contextNav"),contextBack=document.querySelector("#contextBack"),contextHome=document.querySelector("#contextHome"),contextLocation=document.querySelector("#contextLocation");
const captureView=()=>({role:ui.role,page:ui.page,session:ui.session,tab:ui.tab,bookmarkStep:ui.bookmarkStep,track:ui.track,presentationVariant:ui.presentationVariant,slideIndex:ui.slideIndex,activityMode:ui.activityMode,quizIndex:ui.quizIndex,
  scroll:Number(window.scrollY)||0,openSections:Array.from(app.querySelectorAll?.(".session-section")||[]).map(el=>Boolean(el.open)),
  focus:document.activeElement?.dataset?{action:document.activeElement.dataset.action||"",id:document.activeElement.dataset.id||"",page:document.activeElement.dataset.page||"",tab:document.activeElement.dataset.tab||""}:null});
let viewHistory=[captureView()],viewHistoryIndex=0,appHistoryEnabled=false,editorBaseline=null;
try{window.history.replaceState({...window.history.state,obMbaApp:true,obMbaIndex:0},"",window.location.href);appHistoryEnabled=true}catch{}
const editorSignature=()=>{const f=app.querySelector('form[data-form="session"]');return f?JSON.stringify(Array.from(new FormData(f).entries()).filter(([k])=>!k.startsWith("gr-case-"))):null};
function confirmEditorExit(){
 if(ui.role!=="teacher"||ui.page!=="edit"||editorBaseline===null||editorSignature()===editorBaseline)return true;
 return window.confirm("تغییرات این جلسه هنوز ذخیره نشده‌اند. بدون ذخیره از صفحه خارج می‌شوید؟");
}
function focusMainAfterRoute(){
 const target=document.querySelector("#main");
 if(target&&typeof target.focus==="function"){
  try{target.focus({preventScroll:true})}catch{target.focus()}
 }
}
function restoreView(index){
 if(!Number.isInteger(index)||!viewHistory[index]||index===viewHistoryIndex)return;
 if(!confirmEditorExit()){
  if(appHistoryEnabled)window.history.go(viewHistoryIndex-index);
  return;
 }
 viewHistory[viewHistoryIndex]=captureView();
 viewHistoryIndex=index;const view=viewHistory[index];Object.assign(ui,view);
 render();rememberNavigation(ui.bookmarkStep??null);for(const [i,el] of Array.from(app.querySelectorAll?.(".session-section")||[]).entries())if(view.openSections?.[i]!==undefined)el.open=view.openSections[i];
 window.scrollTo({top:view.scroll||0,behavior:"instant"});
 const f=view.focus,target=f?.action?Array.from(app.querySelectorAll?.("[data-action]")||[]).find(el=>el.dataset.action===f.action&&(el.dataset.id||"")===f.id&&(el.dataset.page||"")===f.page&&(el.dataset.tab||"")===f.tab):null;
 if(target&&target.getClientRects?.().length)target.focus({preventScroll:true});else focusMainAfterRoute();
}
function goBackInsideApp(){
 if(viewHistoryIndex>0){
  if(appHistoryEnabled){window.history.back();return}
  restoreView(viewHistoryIndex-1);return;
 }
 const fallback=ui.page==="resources"?"edit":["edit","session","presentation","original"].includes(ui.page)?"sessions":"home";
 if(ui.page!==fallback)navigate(fallback);
}
window.addEventListener("popstate",event=>{
 if(event.state?.obMbaApp===true)restoreView(Number(event.state.obMbaIndex));
});
// Presentation-only bilingual classroom chrome; lesson content and state remain unchanged.
let chromeLanguage=document.documentElement.dataset.obDisplayLocale==="en"?"en":"fa";
const chromeLabels={home:["خانه","Home"],sessions:["جلسات","Sessions"],lab:["آزمایشگاه","Lab"],live:["حضور","Attendance"],results:["پرونده","Record"],attendance:["حضور و عضویت","Attendance"],grades:["ارزیابی","Assessment"]};
const chromeRole={student:["دانشجو","Student"],teacher:["مدرس","Instructor"],projector:["پروژکتور","Projector"]};
const chromeIndex=()=>chromeLanguage==="en"?1:0;
const chromeLabel=(fa,en)=>chromeIndex()?en:fa;
function chromeText(el,fa,en){if(!el)return;const value=chromeLabel(fa,en);const text=[...el.childNodes].find(n=>n.nodeType===3&&n.nodeValue.trim());if(text)text.nodeValue=value;else el.append(document.createTextNode(value));}
function refreshChrome(){
 if(!window.OB_ACCESS?.approved)return;
 const lang=chromeLanguage,dir=lang==="en"?"ltr":"rtl";
 const resourceLabels={add:["افزودن منبع","Add resource"],advanced:["اطلاعات تکمیلی (اختیاری)","Additional details (optional)"]};
 document.querySelectorAll("[data-hb-resource-ui]").forEach(el=>{const pair=resourceLabels[el.dataset.hbResourceUi];if(pair){el.lang=lang;el.dir=dir;chromeText(el,...pair)}});

 const assessmentLabels={heading:["ارزیابی","Assessment"],quiz:["آزمون‌ها","Quizzes"],cases:["تکالیف و کیس‌ها","Assignments and cases"],caseDetail:["تحلیل شش‌مرحله‌ای کیس","Six-step case analysis"],files:["پاسخ‌های متنی و فایل‌ها","Written responses and files"]};
 document.querySelectorAll("[data-hb-assessment-ui]").forEach(el=>{const pair=assessmentLabels[el.dataset.hbAssessmentUi];if(pair){el.lang=lang;el.dir=dir;chromeText(el,...pair)}});
 const assessmentNav=document.querySelector("[data-hb-assessment-nav]");if(assessmentNav){assessmentNav.setAttribute("aria-label",chromeLabel("بخش‌های ارزیابی","Assessment sections"));assessmentNav.lang=lang;assessmentNav.dir=dir}

 if(ui.page==="session"&&ui.role==="student"){
  const layout=document.querySelector(".ob-reading-layout"),aside=document.querySelector(".ob-reading-aside"),header=document.querySelector(".ob-lesson-header"),content=document.querySelector(".ob-reading-content");
  for(const el of [layout,aside,header])if(el){el.lang=lang;el.dir=dir}if(content){content.lang="fa";content.dir="rtl"}
  const table=new Map(sessionTabs);const select=document.getElementById("sectionSelect");if(select)for(const o of select.options)o.textContent=sessionTabText(o.value,table.get(o.value)||o.textContent);
  document.querySelectorAll('.hb-lesson-shortcuts [data-tab]').forEach(b=>{const key=b.dataset.tab,fa={theory:"مفاهیم",case:"پرونده",finalQuiz:"آزمون",resources:"منابع"}[key];if(fa)chromeText(b,fa,key==="finalQuiz"?"Quiz":key==="case"?"Case":sessionTabEnglish[key])});
  chromeText(document.querySelector('label[for="sectionSelect"]'),"همه بخش‌های جلسه","All lesson sections");const summary=document.querySelector(".hb-section-more summary");if(summary){chromeText(summary,"بخش‌های دیگر","Other lesson sections");const suffix=summary.querySelector("span");if(suffix)suffix.textContent=": "+sessionTabText(ui.tab,table.get(ui.tab)||"");}
  const n=document.querySelector(".ob-lesson-session-number");if(n)n.textContent=chromeLabel("جلسه ","Session ")+pf(ui.session)+chromeLabel(" از ۱۶"," of 16");const title=header?.querySelector("h2");if(title){title.dir="auto";title.lang=/[\u0600-\u06ff]/.test(title.textContent)?"fa":"en"}chromeText(header?.querySelector('[data-action="backSessions"]'),"جلسات درس","Course sessions");
 }
 for(const el of document.querySelectorAll("#site .mast,#contextNav,#labDesktopNav,#bottomNav,#classroomLanguage,#site .footer,#site .hb-case-entry")){el.lang=lang;el.dir=dir}
 chromeText(document.querySelector("#site .brand-copy .eyebrow"),"MBA · دانشگاه علامه طباطبایی","MBA · Allameh Tabataba’i University");
 chromeText(document.querySelector("#site .brand-copy h1"),"مدیریت رفتار سازمانی","Organizational Behavior");
 chromeText(document.querySelector("#classroomFooterText"),"مدیریت رفتار سازمانی · MBA · مدرس: دکتر حسن بودلایی · HB Academic 2.0","Organizational Behavior · MBA · Instructor: Dr Hasan Boudlaie · HB Academic 2.0");
 chromeText(document.querySelector("#publicReviewLink"),"مرور طراحی آموزشی و نمونه تدریس","Teaching design and sample interaction");
 chromeText(document.querySelector("#site .hb-case-entry a"),"مسئلهٔ شما ←","Your management issue →");
 chromeText(contextBack,"بازگشت","Back");chromeText(contextHome,"خانه","Home");
 chromeText(document.querySelector("#labDesktopNav [data-page=sessions]"),"جلسات درس","Course sessions");
 chromeText(document.querySelector("#labDesktopNav [data-page=lab]"),"آزمایشگاه رفتار سازمانی","OB lab");
 chromeText(document.querySelector("#roleSummary"),...(isTeacherStudentPreview()?["پیش‌نمایش دانشجو","Student preview"]:chromeRole[ui.role]));
 chromeText(document.querySelector("[data-preview-label]"),"پیش‌نمایش آزمایشی مدرس؛ پاسخ‌ها موقت‌اند و هیچ ثبت رسمی یا ذخیره دانشجویی انجام نمی‌شود.","Instructor preview: responses are temporary; no official submission or student storage.");chromeText(document.querySelector('[data-action="returnTeacher"]'),"بازگشت به نمای مدرس","Return to instructor view");chromeText(document.querySelector("[data-preview-quiz-title]"),"پیش‌نمایش آزمون","Quiz preview");chromeText(document.querySelector("[data-preview-quiz-note]"),"آزمون رسمی در نمای آزمایشی دانشجو اجرا نمی‌شود. بانک سؤال و زمان‌بندی را در نمای مدرس ببینید.","Official quizzes do not run in student preview. View the question bank and schedule in instructor view.");chromeText(document.querySelector('[data-action="previewQuizAdmin"]'),"مشاهده آزمون در نمای مدرس","Open instructor quiz view");
 const controls=document.querySelector("#classroomLanguage");if(controls){controls.hidden=false;controls.querySelector("[role=group]").setAttribute("aria-label",chromeLabel("زبان راهبری","Navigation language"));controls.querySelectorAll("[data-classroom-locale]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.classroomLocale===lang)));}
 rolebar.querySelectorAll("[data-role]").forEach(b=>{if(chromeRole[b.dataset.role])chromeText(b,...(window.OB_ACCESS?.role==="teacher"&&b.dataset.role==="student"?["پیش‌نمایش دانشجو","Student preview"]:chromeRole[b.dataset.role]));});
 for(const [selector,fa,en] of [["#roleSummary","انتخاب نمای اپ","Choose classroom view"],["#rolebar","انتخاب نمای کلاس","Choose classroom view"],["#themeToggle","تغییر حالت روشن و تاریک","Toggle light or dark theme"],["#contextNav","راهبری صفحات داخل اپ","Classroom navigation"],["#contextBack","بازگشت به صفحه قبل","Back to previous page"],["#contextHome","بازگشت به خانه","Back to home"],["#labDesktopNav","جلسات و آزمایشگاه","Sessions and lab"],["#bottomNav","منوی اصلی","Main navigation"]])document.querySelector(selector)?.setAttribute("aria-label",chromeLabel(fa,en));
 document.querySelector("#classroomSkip").textContent=chromeLabel("رفتن به محتوا","Skip to content");
 document.querySelector("#classroomSkip").lang=lang;
}
document.querySelector("#classroomLanguage")?.addEventListener("click",event=>{const b=event.target.closest("[data-classroom-locale]");if(!b||!window.OB_ACCESS?.approved)return;chromeLanguage=b.dataset.classroomLocale==="en"?"en":"fa";try{localStorage.setItem("hb-ob-ui-locale-v1",chromeLanguage)}catch{}document.documentElement.dataset.obDisplayLocale=chromeLanguage;if(["home","sessions"].includes(ui.page)||ui.role==="projector"&&!["presentation","original"].includes(ui.page))render();else navRender()});
function updateContextNav(){
 if(!contextNav)return;
 const label=ui.page==="edit"?"ویرایش جلسه "+pf(ui.session):
 ui.page==="resources"?"منابع جلسه "+pf(ui.session):
 ui.page==="session"?"جلسه "+pf(ui.session):
 ui.page==="presentation"||ui.page==="original"?"نمایش اسلایدها":
 ({home:"خانه",sessions:"جلسات درس",lab:"آزمایشگاه رفتار سازمانی",syllabus:"طرح درس",attendance:"حضور و غیاب",students:"دانشجویان",live:"حضور",grades:"نمرات",results:"عملکرد",groups:"گروه‌ها",feedback:"بازخوردها",caseReviews:"تحلیل کیس",quizAdmin:"آزمون‌های پایان جلسه"}[ui.page]||"فضای کلاس");
 const en=ui.page==="edit"?"Edit session "+pf(ui.session):ui.page==="resources"?"Session resources "+pf(ui.session):ui.page==="session"?"Session "+pf(ui.session):["presentation","original"].includes(ui.page)?"Slides":({home:"Home",sessions:"Course sessions",lab:"OB lab",syllabus:"Syllabus",attendance:"Attendance",students:"Students",live:"Attendance",grades:"Grades",results:"Record",groups:"Groups",feedback:"Feedback",caseReviews:"Case analysis",quizAdmin:"Session quizzes"}[ui.page]||"Classroom");
 contextNav.hidden=ui.page==="home";contextLocation.textContent=chromeLabel(label,en);
 contextHome.disabled=ui.page==="home";
 contextBack.disabled=ui.page==="home"&&viewHistoryIndex===0;
}

function navRender(){
 const site=document.querySelector("#site");site?.setAttribute("data-view",ui.page);site?.setAttribute("data-view-role",ui.role);refreshChrome();updateContextNav();
 const desktopLabNav=document.getElementById("labDesktopNav");
 if(desktopLabNav){desktopLabNav.hidden=ui.role==="projector"||["presentation","original"].includes(ui.page);
 desktopLabNav.querySelectorAll("button").forEach(control=>{const current=control.dataset.page===ui.page||(control.dataset.page==="sessions"&&["session","edit","resources"].includes(ui.page));if(current)control.setAttribute("aria-current","page");else control.removeAttribute("aria-current");});}
 if(ui.role==="projector"||ui.page==="presentation"||ui.page==="original"){nav.innerHTML="";nav.style.display="none";return}
 nav.style.display="";
 const items=ui.role==="student"?(isGuest()||isTeacherStudentPreview()?[["home","خانه"],["sessions","جلسات"],["lab","آزمایشگاه"]]:[["home","خانه"],["sessions","جلسات"],["lab","آزمایشگاه"],["live","حضور","./attendance.html"],["results","پرونده","./participation.html?v=4"]]):[["home","خانه"],["sessions","جلسات"],["lab","آزمایشگاه"],["attendance","حضور و عضویت","./attendance.html"],["grades","ارزیابی"]];
 nav.style.setProperty("--chrome-nav-count",String(items.length));
 nav.innerHTML=items.map(([id,label,href])=>{
  label=chromeLabels[id]?.[chromeIndex()]||label;
  const active=ui.page===id||(id==="sessions"&&["session","edit","resources"].includes(ui.page))
    ||(id==="grades"&&assessmentPages.includes(ui.page));
  const link=href?' href="'+href+'"':' type="button" data-action="navigate"';
  const tag=href?"a":"button";
  return '<'+tag+link+' data-page="'+id+'" class="'+(active?"active":"")+'" aria-label="'+(id==="lab"?chromeLabel("آزمایشگاه رفتار سازمانی","Organizational Behavior lab"):label)+'"'+(active?' aria-current="page"':'')+'><span class="nav-icon" aria-hidden="true">'+navIcon(id)+'</span>'+label+'</'+tag+'>';
 }).join("");
}
function render(){window.OB_PREVIEW_STUDENT=isTeacherStudentPreview();window.OB_PREVIEW_GENERATION=teacherPreviewGeneration;if((isGuest()||isTeacherStudentPreview())&&["live","results","feedback"].includes(ui.page)&&(!isGuest()||ui.page!=="feedback"))ui.page="home";if(!window.OB_ACCESS?.approved){app.innerHTML="";nav.innerHTML="";return}const summary=document.querySelector("#roleSummary");if(summary)summary.textContent=(ui.role==="student"?"دانشجو":ui.role==="teacher"?"مدرس":"پروژکتور");rolebar.querySelectorAll("[data-role]").forEach(b=>{const active=b.dataset.role===ui.role;b.classList.toggle("active",active);b.setAttribute("aria-pressed",String(active))});app.innerHTML=ui.page==="lab"?'<section id="atuObLab" class="page"></section>':ui.role==="student"?(ui.page==="syllabus"?syllabusRender():ui.page==="sessions"?sessionsStudent():ui.page==="session"?sessionStudent():ui.page==="presentation"?presentationPage():ui.page==="original"?originalEnglishPage():ui.page==="feedback"?feedbackStudent():homeStudent()):ui.role==="teacher"?teacherRender():ui.page==="presentation"?presentationPage():ui.page==="original"?originalEnglishPage():projectRender();if(isTeacherStudentPreview())app.insertAdjacentHTML("afterbegin",'<aside class="hb-teacher-preview" role="note"><p data-preview-label>'+chromeLabel("پیش‌نمایش آزمایشی مدرس؛ پاسخ‌ها موقت‌اند و هیچ ثبت رسمی یا ذخیره دانشجویی انجام نمی‌شود.","Instructor preview: responses are temporary; no official submission or student storage.")+'</p>'+button(chromeLabel("بازگشت به نمای مدرس","Return to instructor view"),"returnTeacher","btn secondary")+'</aside>');navRender();if(ui.page==="lab"){const slot=document.getElementById("atuObLab");if(window.ATU_OB_LAB&&window.ATU_OB_LAB_BANK)window.ATU_OB_LAB.mount(slot);else slot.textContent="آزمایشگاه بارگیری نشد. صفحه را دوباره بارگیری کنید.";}if(ui.role==="student"&&window.OB_ACCESS?.role==="student"&&ui.page==="session"&&ui.tab==="case"&&!isSessionFourDraft(current()))window.OB_CASE?.refreshStudent(activeCaseKey(current()));if(ui.role==="student"&&window.OB_ACCESS?.role==="student"&&ui.page==="session"&&ui.tab==="finalQuiz"&&!isSessionFourDraft(current()))window.OB_QUIZ?.refreshStudent(ui.session);if(ui.role==="teacher"&&ui.page==="quizAdmin")window.OB_QUIZ?.refreshTeacher();if(ui.role==="teacher"&&ui.page==="edit"&&!isSessionFourDraft(current()))window.OB_QUIZ?.refreshTeacherPreview(ui.session);if(ui.role==="student"&&window.OB_ACCESS?.role==="student"&&ui.page==="session"&&ui.tab==="case"&&Number(ui.session)!==3&&!isSessionFourDraft(current()))window.OB_ASSIGNMENTS?.refreshStudent(ui.session);if(ui.role==="teacher"&&["grades","caseReviews"].includes(ui.page)){window.OB_CASE?.refreshTeacher();window.OB_ASSIGNMENTS?.refreshTeacher()}if(ui.page==="home"&&["student","teacher"].includes(ui.role)){if(window.HB_ACADEMIC_DASH)window.HB_ACADEMIC_DASH.mount(ui.role,state.sessions.map(s=>({id:s.id,title:s.title,published:s.published})));else{const overview=document.getElementById("hbAcademicDashboard");if(overview)overview.innerHTML='<p role="status">دریافت نمای پیشرفت ممکن نشد. از مسیر پرونده یا جلسات استفاده کنید.</p>';}}window.OB_ANALYTICS?.onRender({page:ui.page,tab:ui.tab,session:ui.session});editorBaseline=editorSignature()}
function navigate(page){
 if(!page||isGuest()&&["live","results"].includes(page)||isTeacherStudentPreview()&&!["home","sessions","session","lab","presentation","original","syllabus"].includes(page))return;
 if(page===ui.page){window.scrollTo({top:0,behavior:"instant"});return}
 if(!confirmEditorExit())return;
 const previous=captureView();
 ui.page=page;ui.quizChoice=-1;
 viewHistory[viewHistoryIndex]=previous;
 viewHistory=viewHistory.slice(0,viewHistoryIndex+1);
 viewHistory.push(captureView());viewHistoryIndex++;
 if(appHistoryEnabled)try{window.history.pushState({...window.history.state,obMbaApp:true,obMbaIndex:viewHistoryIndex},"",window.location.href)}catch{appHistoryEnabled=false}
 render();window.scrollTo({top:0,behavior:"instant"});focusMainAfterRoute();
}
function switchRole(role){if(!["student","teacher","projector"].includes(role))return;
 if(role!=="student"&&window.OB_ACCESS?.role!=="teacher")return;if(!confirmEditorExit())return;if(window.OB_ACCESS?.role==="teacher"&&(ui.role==="student"||role==="student")){teacherStudentWork.clear();teacherPreviewGeneration++;}ui.bookmarkStep=null;ui.role=role;ui.page="home";viewHistory=[captureView()];viewHistoryIndex=0;try{window.history.replaceState({...window.history.state,obMbaApp:true,obMbaIndex:0},"",window.location.href)}catch{}render();focusMainAfterRoute();const menu=document.querySelector(".demo-role-menu");if(menu)menu.open=false;window.scrollTo({top:0,behavior:"instant"})}
rolebar.addEventListener("click",e=>{const b=e.target.closest("[data-role]");if(b)switchRole(b.dataset.role)});
document.querySelector("#themeToggle").addEventListener("click",()=>{ui.theme=ui.theme==="dark"?"light":"dark";document.documentElement.dataset.theme=ui.theme;localStorage.setItem("ob-mba-theme",ui.theme)});
document.addEventListener("click",e=>{if(e.target.closest?.("#bottomNav a")?.tagName==="A"&&!confirmEditorExit()){e.preventDefault();return}const b=e.target.closest("button[data-action]");if(!b)return;const a=b.dataset.action,n=Number(b.dataset.id||0),idx=Number(b.dataset.index||0);
 if(isTeacherStudentPreview()&&["vote","generateCode","approveAttendance","deleteGroup","setActiveSession","reset","deleteResource","manageResources","editSession","editActive","openSessionQuizAdmin","openCaseReviews","submitCase","showProjector","showJoinQR","projectJoinQR","toggleResults","teacherPresent","teacherCurrentPresentation","projectLesson","projectPoll","projectPresentation","projectEnglishOriginal","fullscreenProjector"].includes(a))return;
 if(a==="returnTeacher"&&isTeacherStudentPreview()){switchRole("teacher");return}if(a==="previewQuizAdmin"&&isTeacherStudentPreview()){const session=ui.session;switchRole("teacher");ui.session=session;window.OB_QUIZ?.setTeacherSession?.(session);navigate("quizAdmin");return}
 if(a==="navBack")goBackInsideApp();else if(a==="navHome")navigate("home");else if(a==="openDashboardCaseQueue"){if(ui.role!=="teacher"||window.OB_ACCESS?.role!=="teacher"||!window.OB_ACCESS?.approved||!b.closest("#hbAcademicDashboard")||!window.HB_ACADEMIC_DASH?.canOpenQueue?.(b.dataset.caseQueue))return;window.OB_CASE?.setTeacherQueue?.(b.dataset.caseQueue==="submitted"?"submitted":"all");navigate("caseReviews")}else if(a==="navigate")navigate(b.dataset.page);else if(a==="liveAttendance"){window.location.href="./attendance.html"}else if(a==="openActive"){if(ui.page==="session"&&ui.tab==="theory"){window.scrollTo({top:0,behavior:"instant"});focusMainAfterRoute();return}if(ui.page!=="session")ui.session=state.active;ui.bookmarkStep=null;ui.track="concepts";ui.tab="theory";navigate("session");rememberNavigation(null)}else if(a==="openTrack"){const track=b.dataset.track==="practice"?"practice":"concepts",tab=track==="practice"?"case":"theory";if(ui.page==="session"&&ui.tab===tab){window.scrollTo({top:0,behavior:"instant"});focusMainAfterRoute();return}if(ui.page!=="session")ui.session=state.active;ui.bookmarkStep=null;ui.track=track;ui.tab=tab;if(ui.page==="session"){render();window.scrollTo({top:0,behavior:"instant"});focusMainAfterRoute()}else navigate("session");rememberNavigation(null)}else if(a==="openResources"){ui.bookmarkStep=null;ui.track="concepts";ui.tab="resources";if(ui.page==="session")render();else{ui.session=state.active;navigate("session")}rememberNavigation(null)}else if(a==="setTrack"){ui.bookmarkStep=null;ui.track=b.dataset.track==="practice"?"practice":"concepts";ui.tab=ui.track==="practice"?"case":"theory";render();rememberNavigation(null)}else if(a==="openSession"){const wantedBookmark=b.dataset.resumeBookmark==="true",bookmark=wantedBookmark?window.HB_ACADEMIC_BOOKMARK?.read():null;
 if(wantedBookmark&&(!bookmark||bookmark.session!==n)){navigate("sessions");return}
 ui.session=n;ui.track="concepts";ui.bookmarkStep=bookmark?.step??null;ui.tab=bookmark?bookmark.tab:(!isGuest()&&["theory","case","resources","finalQuiz"].includes(b.dataset.resumeTab))?b.dataset.resumeTab:"theory";
 if(ui.page==="session"){render();window.scrollTo({top:0,behavior:"instant"})}else navigate("session");rememberNavigation(ui.bookmarkStep);
 if(bookmark&&Number.isInteger(bookmark.step)){const stage=document.getElementById("guidedStageTitle");if(stage){stage.focus({preventScroll:true});stage.scrollIntoView({block:"start",behavior:"instant"})}}}else if(a==="copyResourceUrl"){const url=safeResourceURL(b.dataset.url);if(!url){toast("آدرس معتبر برای کپی پیدا نشد.");return}copyPublicLink(url,chromeLabel("لینک منبع کپی شد.","Resource link copied."));
}else if(a==="manageResources"){navigate("resources")}else if(a==="backToEditor"){navigate("edit")}else if(a==="deleteResource"){const r=resourcesOf(current())[idx];if(window.OB_ACCESS?.role!=="teacher"||!Number.isInteger(idx)||!r)return;if(officialResource(current(),r)){toast(chromeLabel("منبع رسمی از این مرورگر قابل حذف نیست.","Official resources cannot be deleted from this browser."));return}if(confirm("این منبع از فهرست محلی حذف شود؟")){current().resources.splice(idx,1);const ok=saved();render();if(ok)toast("منبع از این دستگاه حذف شد.")}}else if(a==="editSession"){ui.session=n;navigate("edit")}else if(a==="editActive"){ui.session=state.active;navigate("edit")}else if(a==="setActiveSession"){if(!confirmEditorExit())return;state.active=ui.session;saved();toast("جلسه "+pf(ui.session)+" جاری شد.");render()}else if(a==="teacherPresent"){ui.presentationVariant="fa";ui.slideIndex=0;navigate("presentation")}else if(a==="teacherCurrentPresentation"){ui.session=state.active;ui.presentationVariant="fa";ui.slideIndex=0;navigate("presentation")}else if(a==="projectPresentation"){ui.session=state.active;ui.presentationVariant="fa";ui.slideIndex=0;navigate("presentation")}else if(a==="projectEnglishOriginal"){ui.session=state.active;ui.presentationVariant="en";ui.slideIndex=0;if(ui.page==="presentation")updatePresentation();else navigate("presentation")}else if(a==="backSessions")navigate("sessions");else if(a==="backTeacherSessions")navigate("sessions");else if(a==="sessionTab"){if(ui.tab!==b.dataset.tab)ui.bookmarkStep=null;ui.tab=b.dataset.tab;render();rememberNavigation(ui.bookmarkStep??null);document.querySelector('[data-action="sessionTab"][data-tab="'+ui.tab+'"]')?.focus?.({preventScroll:true})}else if(a==="quizChoice"){ui.quizChoice=idx;render()}else if(a==="viewPresentation"){ui.presentationVariant="fa";ui.slideIndex=0;navigate("presentation")}else if(a==="openOriginalEnglish"){ui.presentationVariant="en";ui.slideIndex=0;navigate("presentation")}else if(a==="backFromEnglish"){ui.presentationVariant="fa";ui.slideIndex=0;updatePresentation()}else if(a==="backFromPresentation"){if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});if(ui.role==="projector")navigate("home");else if(ui.role==="teacher")navigate("edit");else{ui.tab="slides";ui.bookmarkStep=null;ui.track="concepts";navigate("session");rememberNavigation(null)}}else if(a==="presenterLanguage"){const v=b.dataset.language;if(!["fa","en"].includes(v))return;if(v==="en"&&!window.OB_PRESENTER?.supportsOriginal(current()))return;ui.presentationVariant=v;ui.slideIndex=0;updatePresentation()}
else if(a==="slidePrev"){ui.slideIndex=Math.max(0,ui.slideIndex-1);updatePresentation()}
else if(a==="slideNext"){ui.slideIndex=Math.min(Math.max(0,(window.OB_PRESENTER?.count(current(),ui.presentationVariant)||1)-1),ui.slideIndex+1);updatePresentation()}
else if(a==="slideFull"){const stage=document.querySelector("#presenterStage");if(stage?.requestFullscreen){if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});else stage.requestFullscreen().catch(()=>toast("تمام‌صفحه در این مرورگر پشتیبانی نمی‌شود."))}else toast("این مرورگر حالت تمام‌صفحه ندارد.")}else if(a==="quizPrev"){ui.quizIndex=Math.max(0,ui.quizIndex-1);render()}else if(a==="quizNext"){ui.quizIndex=Math.min(Math.max(0,(current().quizzes||[]).length-1),ui.quizIndex+1);render()}else if(a==="answerLessonQuiz"){const w=studentWork(current());w.quizAnswers=w.quizAnswers||{};w.quizAnswers[ui.quizIndex]=idx;saved();render()}else if(a==="guidedMode"){ui.activityMode=["group","roleplay"].includes(b.dataset.mode)?b.dataset.mode:"group";render()}
else if(["guidedPrev","guidedNext","guidedJump"].includes(a)){const ss=current(),x=enriched(ss),mode=guidedMode();
 if(!x||!mode||mode==="quiz")return;
 const w=studentWork(ss);w.guidedSteps=w.guidedSteps||{};
 const steps=window.OB_GUIDED?.stepsOf(x,mode,w)||[];
 if(!steps.length)return;
 const now=Number.isInteger(ui.bookmarkStep)?ui.bookmarkStep:Number.isInteger(w.guidedSteps[mode])?w.guidedSteps[mode]:0;
 const next=a==="guidedJump"?idx:now+(a==="guidedPrev"?-1:1);
 w.guidedSteps[mode]=Math.min(steps.length-1,Math.max(0,next));ui.bookmarkStep=window.HB_ACADEMIC_BOOKMARK?w.guidedSteps[mode]:null;
 saved();render();rememberNavigation(w.guidedSteps[mode]);document.querySelector("#guidedStageTitle")?.focus({preventScroll:true});
}
else if(a==="guidedExport"){const ss=current(),w=studentWork(ss),data=w.guidedAnswers||{};
 const content=["مدیریت رفتار سازمانی MBA","جلسه "+pf(ss.id)+" — "+titleOf(ss),(isTeacherStudentPreview()?"پاسخ آزمایشی پیش‌نمایش مدرس؛ ثبت رسمی نیست":"پاسخ‌های ذخیره‌شده در این دستگاه"),"",...Object.entries(data).map(([k,v])=>k+"\n"+v+"\n")].join("\n");
 const url=URL.createObjectURL(new Blob(["\ufeff"+content],{type:"text/plain;charset=utf-8"}));
 const link=document.createElement("a");link.href=url;link.download="ob-mba-session-"+pf(ss.id)+"-workbook.txt";link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}else if(["casePreview","caseDownloadWord","casePrintPDF"].includes(a)){const s=current(),key=activeCaseKey(s),x=activeCaseData(s),preview=isTeacherCasePreview(),w=activeCaseWork(s,preview),mod=window.OB_CASE_EXPORT;if(!mod||!x){toast("گزارش در دسترس نیست.");return}const report=mod.build(key,x,w,preview?null:window.OB_CASE?.submittedReport?.(key));if(!report.ready){toast("شش گام و روایت مستقل خود را کامل کنید.");return}if(a==="casePreview")mod.preview(report);else if(a==="caseDownloadWord")mod.downloadWord(report);else mod.printPDF(report);
}else if(a==="vote"){if(!state.poll.open)return;state.poll.votes=state.poll.votes.filter(v=>v.student!=="demo-1");state.poll.votes.push({student:"demo-1",choice:idx});saved();render();toast("رأی آزمایشی ثبت شد.")}else if(a==="generateCode"){const bytes=new Uint32Array(1);crypto.getRandomValues(bytes);state.attendance.code=String(1000+bytes[0]%9000);state.attendance.session=state.active;state.attendance.requests=[];saved();render();toast("کد آزمایشی جلسه ایجاد شد.")}else if(a==="approveAttendance"){if(state.attendance.requests[idx]){state.attendance.requests[idx].status="approved";saved();render()}}else if(a==="deleteGroup"){state.groups.splice(idx,1);saved();render()}else if(a==="showProjector"||a==="showJoinQR"){state.projector="join";saved();switchRole("projector")}else if(a==="projectJoinQR"){state.projector="join";saved();render()}else if(a==="copyClassLink"){copyPublicLink(joinLink,chromeLabel("لینک کلاس کپی شد.","Classroom link copied."))}else if(a==="openSessionQuizAdmin"){window.OB_QUIZ?.setTeacherSession?.(ui.session);navigate("quizAdmin")}else if(a==="selectSessionCase"){if(caseItems(current()).some(([key])=>key===Number(b.dataset.caseKey))){if(!confirmEditorExit())return;selectedCases.set(Number(current().id),Number(b.dataset.caseKey));render();const src=document.querySelector(".case-source");src?.closest("details")?.setAttribute("open","");src?.scrollIntoView({block:"start"});src?.querySelector("[data-case-destination=source]")?.focus({preventScroll:true});}}else if(a==="openCaseReviews"){if(ui.role!=="teacher"||window.OB_ACCESS?.role!=="teacher")return;window.OB_CASE?.setTeacherSession?.(ui.page==="edit"?ui.session:0);navigate("caseReviews")}else if(a==="confirmCasePreview"){if(isTeacherCasePreview())toast("روایت آزمایشی تأیید شد؛ هیچ تکلیفی ثبت نشد.")}else if(a==="submitCase"){if(ui.role!=="student"||window.OB_ACCESS?.role!=="student")return;const session=current(),work=activeCaseWork(session);window.OB_CASE?.submitCase(activeCaseKey(session),work).then(ok=>{if(ok)toast("تحلیل کیس برای استاد ثبت شد.")})}else if(a==="projectLesson"){state.projector="lesson";saved();render()}else if(a==="projectPoll"){state.projector="poll";saved();render()}else if(a==="toggleResults"){if(state.projector!=="poll"||!String(state.poll.question||"").trim()||state.poll.options.filter(x=>String(x||"").trim()).length<2)return;state.poll.show=!state.poll.show;saved();render()}else if(a==="fullscreenProjector"){const el=document.querySelector(".projector-wrap");if(document.fullscreenElement){document.exitFullscreen?.().then(()=>document.querySelector('.projector-controls [data-action="fullscreenProjector"]')?.focus({preventScroll:true})).catch(()=>toast(chromeLabel("خروج از تمام‌صفحه ممکن نشد.","Unable to exit full screen.")))}else if(el&&el.requestFullscreen)el.requestFullscreen().then(()=>el.querySelector(".hb-projector-exit")?.focus({preventScroll:true})).catch(()=>toast(chromeLabel("نمای تمام‌صفحه در این مرورگر در دسترس نیست.","Full screen is unavailable in this browser.")));else toast(chromeLabel("مرورگر از حالت تمام‌صفحه پشتیبانی نمی‌کند.","This browser does not support full screen."))}else if(a==="reset"){if(confirm("آیا مطمئنید تمام داده‌های آزمایشی همین مرورگر حذف شود؟")){state=fresh();saved();navigate("home");toast("داده‌های نمایشی بازنشانی شدند.")}}else if(a==="export"){if(window.OB_ACCESS?.role!=="teacher"||window.OB_ACCESS?.approved!==true||ui.role!=="teacher")return;const {feedback:unownedNotes,studentWork:unownedDrafts,...backup}=state;const blob=new Blob([JSON.stringify(backup,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const link=document.createElement("a");link.href=url;link.download="ob-mba-classroom-settings.json";link.click();setTimeout(()=>URL.revokeObjectURL(url),2000)}});
function handleGuidedInput(e){
 const t=e.target;
 if(!t?.matches?.("[data-guided-key]")||(t.type==="radio"&&!t.checked))return;
 const ss=current(),preview=isTeacherCasePreview(),key=t.dataset.guidedKey||"",caseInput=key.startsWith("case-"),caseId=caseInput?activeCaseKey(ss):ss.id,w=caseInput?activeCaseWork(ss,preview):studentWork(ss);
 if(!/^(?:case-q-\d+|case-decision|case-narrative|case-(?:problem|evidence|levels|explain|intervention|measurement)(?:-note)?|group-\d+|group-review|role-review|reflection-\d+|reflection-summary)$/.test(key))return;
 w.guidedAnswers=w.guidedAnswers||{};
 if(t.type==="checkbox"&&/^case-(problem|evidence|levels|explain|intervention|measurement)$/.test(key)){
  const group=t.closest(".case-choice-group"),helper=window.OB_CASE_SELECTIONS,limit=helper.limit(caseId,key.slice(5));
  if(!group)return;let picked=Array.from(group.querySelectorAll('input[type="checkbox"]:checked'));
  if(picked.length>limit){t.checked=false;picked=Array.from(group.querySelectorAll('input[type="checkbox"]:checked'))}
  w.guidedAnswers[key]=helper.encode(picked.map(el=>el.value));
  group.querySelectorAll('input[type="checkbox"]').forEach(el=>el.disabled=picked.length>=limit&&!el.checked);
 }else w.guidedAnswers[key]=String(t.value||"").slice(0,3500);
 if(preview||saved()){const status=document.querySelector("[data-save-status]");if(status)status.textContent=preview?"پیش‌نمایش آزمایشی مدرس":isGuest()?"تمرین موقت · فقط در بازدید فعلی":"ذخیره شد · فقط در همین دستگاه";}
 const report=document.getElementById?.("caseIntegratedReport"),x=activeCaseData(ss),mod=window.OB_CASE_EXPORT;
 if(report&&x&&mod&&(preview||!window.OB_CASE?.submittedReport?.(caseId))){const info=mod.build(caseId,x,w);report.innerHTML=mod.inlineReport(info);window.OB_CASE?.syncSubmitButton?.(caseId);}
}
document.addEventListener("input",handleGuidedInput);
document.addEventListener("change",e=>{if(["radio","checkbox"].includes(e.target?.type)&&e.target.matches?.("[data-guided-key]"))handleGuidedInput(e)});

document.addEventListener("change",e=>{
 if(e.target.matches('[data-action="resourceTypeFilter"]')){
  const panel=e.target.closest(".resource-panel");
  if(!panel)return;
  const cards=Array.from(panel.querySelectorAll("article[data-resource-kind]"));
  let visible=0;
  for(const card of cards){
   const show=!e.target.value||card.dataset.resourceKind===e.target.value;
   card.hidden=!show;
   // Resource cards declare display:grid, so hidden must also override author layout.
   card.style.display=show?"":"none";
   if(show)visible++;
  }
  const count=panel.querySelector("[data-resource-count]");
  if(count)count.textContent=e.target.value?visible.toLocaleString("fa-IR")+" از "+cards.length.toLocaleString("fa-IR")+" منبع":cards.length.toLocaleString("fa-IR")+" منبع";
  return;
 }
 if(e.target.matches('[data-action="presenterGo"]')){ui.slideIndex=Math.max(0,Number(e.target.value||1)-1);updatePresentation();return}if(e.target.matches('[data-action="sessionPicker"]')){ui.tab=e.target.value;ui.bookmarkStep=null;render();rememberNavigation(null);const more=document.querySelector(".hb-section-more summary");if(more?.getClientRects?.().length)more.focus({preventScroll:true});else document.querySelector("#sectionSelect")?.focus({preventScroll:true});return}if(e.target.matches('[data-action="feedbackStatus"]'))return;});
document.addEventListener("keydown",e=>{
 if(ui.page!=="presentation"||!document.querySelector("#presenterStage"))return;
 if(e.altKey||e.ctrlKey||e.metaKey||e.target?.closest?.("button,input,select,textarea,[contenteditable=true]"))return;
 const total=window.OB_PRESENTER?.count(current(),ui.presentationVariant)||0;
 let n=ui.slideIndex;
 if(["ArrowRight","PageDown"," "].includes(e.key))n=Math.min(total-1,n+1);
 else if(["ArrowLeft","PageUp"].includes(e.key))n=Math.max(0,n-1);
 else if(e.key==="Home")n=0;
 else if(e.key==="End")n=Math.max(0,total-1);
 else return;
 e.preventDefault();if(n!==ui.slideIndex){ui.slideIndex=n;updatePresentation()}
});
let slideTouch=null;
document.addEventListener("touchstart",e=>{
 if(ui.page!=="presentation"||!e.target?.closest?.("#lectureSlide")||e.touches.length!==1)return;
 slideTouch={x:e.touches[0].clientX,y:e.touches[0].clientY};
},{passive:true});
document.addEventListener("touchend",e=>{
 if(!slideTouch||ui.page!=="presentation"){slideTouch=null;return}
 const point=e.changedTouches?.[0];if(!point){slideTouch=null;return}
 const dx=point.clientX-slideTouch.x,dy=point.clientY-slideTouch.y;slideTouch=null;
 if(Math.abs(dx)<80||Math.abs(dy)>Math.abs(dx)*0.7)return;
 const total=window.OB_PRESENTER?.count(current(),ui.presentationVariant)||0;
 ui.slideIndex=Math.max(0,Math.min(total-1,ui.slideIndex+(dx<0?1:-1)));updatePresentation();
},{passive:true});

document.addEventListener("submit",e=>{const form=e.target.closest("form[data-form]");if(!form)return;e.preventDefault();const fd=new FormData(form),kind=form.dataset.form;if(isTeacherStudentPreview()&&kind!=="lessonResponse")return;
 if(kind==="resource"){
  if(window.OB_ACCESS?.role!=="teacher")return;
  const s=current(),list=resourcesOf(s),index=Number(form.dataset.index??-1);
  const title=String(fd.get("title")||"").trim().slice(0,180),topic=String(fd.get("topic")||"").trim().slice(0,240);
  const rawUrl=String(fd.get("url")||"").trim(),url=rawUrl?safeResourceURL(rawUrl):"";
  const rawFa=String(fd.get("urlFa")||"").trim(),urlFa=rawFa?safeResourceURL(rawFa):"";
  const rawDownload=String(fd.get("downloadUrl")||"").trim(),downloadUrl=rawDownload?safeResourceURL(rawDownload):"";
  const rawCoverFa=String(fd.get("coverFa")||"").trim(),coverFa=rawCoverFa?resourceImageURL(rawCoverFa):"";
  const rawCoverEn=String(fd.get("coverEn")||"").trim(),coverEn=rawCoverEn?resourceImageURL(rawCoverEn):"";
  if(!title||!topic){toast("عنوان و ارتباط منبع با مبحث درس الزامی است.");return}
  if((rawUrl&&!url)||(rawFa&&!urlFa)||(rawDownload&&!downloadUrl)||(rawCoverFa&&!coverFa)||(rawCoverEn&&!coverEn)){toast("آدرس لینک یا تصویر باید معتبر و امن باشد.");return}
  const type=String(fd.get("type")||"link");
  const existing=Number.isInteger(index)&&index>=0?list[index]:null;
  if(index>=0&&!existing){toast("منبع برای ویرایش پیدا نشد.");return}
  if(existing&&officialResource(s,existing)){toast(chromeLabel("منبع رسمی از این مرورگر قابل ویرایش نیست.","Official resources cannot be edited from this browser."));return}
  if(url&&officialResource(s,{url})){toast(chromeLabel("این پیوند در منابع رسمی همین جلسه وجود دارد.","This link already belongs to this session’s official resources."));return}
  const resource={...existing,id:existing?.id||("custom-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,7)),
  type:RESOURCE_TYPES.some(x=>x[0]===type)?type:"other",title,topic,url,urlFa,downloadUrl,coverFa,coverEn,
  author:String(fd.get("author")||"").trim().slice(0,180),note:String(fd.get("note")||"").trim().slice(0,1200),
  prompt:String(fd.get("prompt")||"").trim().slice(0,1200)};
  if(index>=0){list[index]=resource}else list.push(resource);
  s.resources=list;const ok=saved();render();if(ok)toast(index>=0?"منبع در این مرورگر ویرایش شد.":"منبع در این مرورگر اضافه شد.");
 }
 else if(kind==="session"){const s=current();["title","outcomes","slides","caseText","caseQuestion","roleplay","reflection"].forEach(k=>{if(fd.has(k))s[k]=String(fd.get(k)||"").trim()});toast("تغییرات این جلسه در مرورگر ذخیره شد.");saved();render()}
 else if(kind==="lessonResponse"){const sid=Number(form.dataset.session||0),kindName=form.dataset.kind;const target=state.sessions.find(x=>x.id===sid);if(target&&["case","reflection"].includes(kindName)){const w=studentWork(target);w[kindName]=String(fd.get("answer")||"").trim().slice(0,3500);saved();toast("پاسخ در این دستگاه ذخیره شد.")}} else if(kind==="feedback"){const text=String(fd.get("text")||"").trim(),category=String(fd.get("category")||"");if(!text||!types.some(([v])=>v===category))return;const result=noteManager()?.add({category,text:text.slice(0,1500),anonymous:fd.has("anonymous"),date:new Date().toISOString()});if(result==="persistent"){render();toast("یادداشت شخصی در همین مرورگر ذخیره شد؛ به مدرس ارسال نشد.")}else if(result==="temporary"){render();toast("یادداشت فقط برای همین نشست ثبت شد؛ به مدرس ارسال نشد.")}else toast("ثبت یادداشت ممکن نشد؛ دسترسی را دوباره بررسی کنید.")}
 else if(kind==="attendance"){const entered=String(fd.get("code")||"").replace(/\s/g,"");if(entered&&entered===state.attendance.code){state.attendance.requests=state.attendance.requests.filter(r=>!(r.student==="demo-1"&&r.session===state.attendance.session));state.attendance.requests.push({student:"demo-1",session:state.attendance.session,status:"pending"});saved();render();toast("درخواست حضور ثبت شد و در انتظار تأیید مدرس است.")}else toast("کد با کد آزمایشی جلسه یکسان نیست.")}
 else if(kind==="group"){const name=String(fd.get("name")||"").trim();if(name){state.groups.push({name:name.slice(0,80)});saved();render();toast("گروه نمایشی ایجاد شد.")}}}
);

document.addEventListener("change",event=>{
 const el=event.target;if(!el?.matches?.("select[data-guided-key]"))return;
 const key=String(el.dataset.guidedKey||"");
 if(!/^case-(problem|evidence|levels|explain|intervention|measurement)$/.test(key))return;
 const w=activeCaseWork(current(),isTeacherCasePreview());w.guidedAnswers=w.guidedAnswers||{};
 w.guidedAnswers[key]=String(el.value||"").slice(0,3500);
 if(!isTeacherCasePreview())saved();
 const summary=el.parentElement?.querySelector(".gr-choice-result");
 if(summary)summary.textContent=el.value||"پس از انتخاب، پاسخ کامل این مرحله اینجا نمایش داده می‌شود.";
 const status=document.querySelector("[data-save-status]");
 if(status)status.textContent=isTeacherCasePreview()?"انتخاب موقت پیش‌نمایش مدرس":isGuest()?"انتخاب موقت · فقط در بازدید فعلی":"پاسخ انتخابی ذخیره شد · فقط در همین دستگاه";
});


render();
})();
