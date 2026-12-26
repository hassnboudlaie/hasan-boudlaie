(()=>{
"use strict";
const endpoint="https://hxcjkewlaniahvuqwwbb.supabase.co/functions/v1/mba-ob-lab";
const credentialKey="mba-ob-classroom-attendance-identity-v1";
const F=new Intl.NumberFormat("fa-IR");
const make=(tag,txt,cls)=>{const a=document.createElement(tag);if(txt){a.textContent=txt;if(/[\u0600-\u06ff]/u.test(txt)){a.lang="fa";a.dir="rtl";}}if(cls)a.className=cls;return a;};
// Only explicitly registered interface strings are localized; course content and inputs are untouched.
const locale=()=>document.documentElement.dataset.obDisplayLocale==="en"?"en":"fa";
const uiBindings=new WeakMap();
function updateUI(el,lang=locale()){
 const binding=uiBindings.get(el);if(!binding)return;
 const [fa,en,node,attribute]=binding;
 const value=lang==="en"?en:fa;if(attribute)el.setAttribute(attribute,value);
 else {if(node.data!==value)node.data=value;el.lang=lang;el.dir=lang==="en"?"ltr":"rtl";}
}
function ui(el,fa,en,attribute){
 const node=attribute?null:document.createTextNode("");
 if(node)el.prepend(node);
 el.dataset.labUi="";uiBindings.set(el,[fa,en,node,attribute]);updateUI(el);return el;
}
const U=(tag,fa,en,cls)=>ui(make(tag,"",cls),fa,en);
const button=(txt,fn,cls="lab-secondary",en)=>{const b=en?U("button",txt,en,cls):make("button",txt,cls);b.type="button";b.onclick=fn;return b;};
const role=()=>window.OB_ACCESS?.approved?(window.OB_ACCESS.role==="teacher"&&window.OB_PREVIEW_STUDENT?"preview":window.OB_ACCESS.role):null;
const token=()=>{try{const credential=JSON.parse(localStorage.getItem(credentialKey)||"null");return credential?.role===role()?credential.token||"":""}catch{return ""}};
const scope=()=>role()==="preview"?["preview",String(window.OB_PREVIEW_GENERATION||0)].join("|"):[role(),token()].join("|");
const canEarn=()=>role()==="student";
const data=()=>window.ATU_OB_LAB_BANK;
const fresh=(id)=>({id,lens:null,decision:null,revision:null,note:"",tradeoff:"",view:0,done:false,status:"",busy:false,level:"guided"});
let state=fresh(null),mode="start",fromMode="start",listSession=5,groupId="motivation",subId="",root=null,seen=new Set(),teacherRows=null,totalStatus="",syncing=false,hydrated=false;
let identityScope="",epoch=0,practiceLevel="guided",sessionHistory=[];
new MutationObserver(()=>{if(!root?.isConnected)return;const lang=locale(),wrap=root.querySelector(".lab-wrapper");if(wrap){wrap.lang=lang;wrap.dir=lang==="en"?"ltr":"rtl";}root.querySelectorAll("[data-lab-ui]").forEach(el=>updateUI(el,lang));})
 .observe(document.documentElement,{attributes:true,attributeFilter:["data-ob-display-locale"]});
function resetScope(){
 const next=scope();if(next===identityScope)return;
 identityScope=next;epoch++;state=fresh(null);mode="start";fromMode="start";seen=new Set();teacherRows=null;totalStatus="";syncing=false;hydrated=false;sessionHistory=[];practiceLevel="guided";
}
window.addEventListener("storage",e=>{if(e.key===credentialKey||e.key===null){resetScope();if(root?.isConnected){root.replaceChildren();if(["guest","preview"].includes(role()))render(false);}}});
async function api(action,payload={}){
 const t=token(),current=scope();
 if(!["student","teacher"].includes(role())||!t)throw Error("session_required");
 const response=await fetch(endpoint,{method:"POST",cache:"no-store",headers:{"Content-Type":"application/json"},signal:AbortSignal.timeout(12000),body:JSON.stringify({action,...payload,token:t})});
 const body=await response.json();if(scope()!==current)throw Error("scope_changed");if(!response.ok||!body.ok)throw Error(body.error||"unavailable");return body;
}
function isHere(){return root&&root.isConnected&&root.querySelector(".lab-wrapper");}
async function refresh(){
 if(syncing||hydrated||!["student","teacher"].includes(role()))return;
 syncing=true;totalStatus="";if(mode==="points"&&isHere())render(false);const e=epoch,expected=role();
 try{const b=await api(expected==="teacher"?"teacherList":"mine");if(epoch!==e||scope()!==identityScope||role()!==expected)return;if(expected==="teacher")teacherRows=Array.isArray(b.rows)?b.rows:[];else seen=new Set((Array.isArray(b.cases)?b.cases:[]).filter(id=>caseBy(id)));hydrated=true;totalStatus="";}
 catch{if(epoch===e){totalStatus="امتیازهای ثبت‌شده فعلاً بارگیری نشد.";}}
 finally{if(epoch===e){syncing=false;if(isHere()&&scope()===identityScope)render(false);}}
}
const caseBy=id=>data().cases.find(c=>c.id===id);
function options(labels,selected,onPick){
 const el=make("div","","lab-options");el.setAttribute("role","group");ui(el,"گزینه‌های این گام","Options for this step","aria-label");
 labels.forEach((s,i)=>{const b=button(s,()=>onPick(i),"lab-choice");b.setAttribute("aria-pressed",String(i===selected));el.append(b);});return el;
}
function feedback(title,message,cls="lab-callout"){
 const t=make("aside","",cls);t.append(make("strong",title),make("p",message));return t;
}
function keyLine(title,text,en){const l=make("div","","lab-keyline");l.append(en?U("strong",title,en):make("strong",title),make("span",text));return l;}
function fixture(c){
 return window.OB_EXTRA_CASES?.[c.source] || window.OB_LESSON_ENRICHMENT?.sessions?.find(x=>x.id===c.source);
}
function appendIntro(el,c){
 const d=fixture(c)?.caseStudy;
 if(d?.tag){const source=make("p",d.tag,"lab-stage lab-source-tag");source.lang="fa";source.dir="rtl";el.append(source);}
 el.append(make("p",c.id===52?"پاداشِ تعداد، تولید را روزی ۱۴۰ قطعه بالا برده. اما مرجوعی از ۲٪ به ۴٫۷٪ رسیده. شما مدیر کارگاهید؛ اول دنبال چه می‌گردید؟":c.hook,"lab-hook"));
 if(!d)return;
 const details=make("details","","lab-detail");details.append(U("summary","شرح و داده‌های دقیق","Case details and data"));
 (d.facts||[]).forEach(f=>details.append(make("p",f)));
 if(d.dataTable?.length){
  const table=make("table","","lab-data");table.append(U("caption","شواهد اولیهٔ کیس","Initial case evidence"));
  const head=make("thead"), hr=make("tr");d.dataTable[0].forEach(v=>{const th=make("th",v);th.scope="col";hr.append(th)});head.append(hr);table.append(head);
  const body=make("tbody");d.dataTable.slice(1).forEach(r=>{const tr=make("tr");r.forEach((v,i)=>{const col=make(i===0?"th":"td",v);if(!i)col.scope="row";tr.append(col);});body.append(tr)});table.append(body);details.append(table);
 }
 el.append(details);
}
async function award(c,s=state){
 if(s.busy||!canEarn()||seen.has(c.id)||scope()!==identityScope)return;
 const e=epoch;s.busy=true;s.status="در حال ثبت امتیاز…";if(isHere())render(false);
 try{
  const b=await api("complete",{caseId:c.id,lens:s.lens,decision:s.decision,revision:s.revision});
  if(epoch!==e||scope()!==identityScope||!canEarn())return;(Array.isArray(b.cases)?b.cases:[]).filter(id=>caseBy(id)).forEach(id=>seen.add(id));if(!seen.has(c.id))throw Error("unavailable");s.status="";
 }catch{if(epoch===e)s.status="امتیاز هنوز ثبت نشده. دوباره تلاش کنید.";}
 finally{if(epoch===e){s.busy=false;if(isHere()&&scope()===identityScope)render(false);}}
}
function rubric(el,c){
 const d=fixture(c)?.caseFramework;if(!d)return;
 const p=make("details");p.append(U("summary","منطق علمی و معیار تحلیل","Scientific framework and analysis rubric"));const list=make("ol");(d.steps||[]).forEach(s=>list.append(make("li",s.title+"؛ "+s.prompt)));p.append(list);
 (d.concepts||[]).forEach(t=>p.append(keyLine(t.name,t.use)));el.append(p);
}
const miniModels=[
 {title:"مقایسهٔ دو قاعدهٔ پاداش",label:"تعداد قطعات تأییدشده",max:200,value:190,
  tip:"مثال فرضی: ۲۰۰ قطعهٔ اضافه × هزار تومان. مقایسه فقط قاعدهٔ پرداخت را نشان می‌دهد، نه اثر واقعی بر کیفیت.",
  metrics:n=>[["پاداش برای تعداد","۲۰۰ هزار تومان"],["پاداش برای قطعهٔ تأییدشده",F.format(n)+" هزار تومان"]],
  insight:"وروم: اگر معیار کیفیت معلوم نباشد، کارکنان نمی‌دانند عملکرد بهتر چطور به پاداش می‌رسد."},
 {title:"توزیع فرصت تمرین دستگاه دوم",label:"نوبت تمرین برای شیفت شب",max:4,value:1,
  tip:"تمرین فرضی: چهار نوبت در اختیار دارید. برابریِ نوبت به‌تنهایی برابریِ نتیجه نیست.",
  metrics:n=>[["شیفت شب",F.format(n)+" نوبت"],["شیفت روز",F.format(4-n)+" نوبت"]],
  insight:"چه کسی فرصت واقعی رسیدن به معیار پاداش را دارد؟ احساس بی‌عدالتی را باید جداگانه بررسی کنید."},
 {title:"تقسیم نمونه‌های بررسی کیفیت",label:"تعداد نمونه از دستگاه اول",max:10,value:8,
  tip:"تمرین فرضی: وقت برای بررسی ده قطعه دارید. تعداد نمونه شمار فرصت بررسی است، نه نرخ نقص.",
  metrics:n=>[["دستگاه اول",F.format(n)+" نمونه"],["دستگاه دوم",F.format(10-n)+" نمونه"]],
  insight:"حلقهٔ کیفیت: وقتی نمونه‌ها فقط از یک دستگاه جمع شوند، دربارهٔ دستگاه دوم شواهد کافی ندارید."}
];
function contrastingClues(i){
 const deck=i===1?[
  ["گفت‌وگو با شیفت شب","«می‌گویند معیار یکی است، ولی نوبت آموزش دستگاه دوم معمولاً صبح است. ما چطور به همان معیار برسیم؟»"],
  ["گفت‌وگو با سرپرست","«حتی اگر همه آموزش ببینند، باید ببینیم جانشین در زمان غیبت واقعاً آزاد هست یا نه.»"]
 ]:[
  ["شاهد از کنترل کیفیت","«افزایش مرجوعی بعد از شروع پاداش دیده شد. هنوز نمی‌دانیم از کدام دستگاه یا نوع قطعه است.»"],
  ["شاهد از تیم تولید","«توقف‌ها در غیاب اپراتور دوم هم تکرار شده‌اند؛ توقف خط و مرجوعی لزوماً یک علت ندارند.»"]
 ];
 const el=make("section","","lab-sim lab-clues");el.append(make("h3","قبل از انتخاب، دو شاهد را کنار هم بگذارید"));
 for(const [label,body] of deck)el.append(keyLine(label,body));
 return el;
}
function simulator(i){
 const m=miniModels[i];if(!m)return null;
 const el=make("section","","lab-sim");
 const h=make("h3",m.title),label=make("label",m.label),input=make("input"),out=make("output"),stats=make("dl","","lab-sim-stats");
 input.type="range";input.min="0";input.max=String(m.max);input.step="1";input.value=String(state.sim??m.value);input.id="lab-sim-value";
 label.htmlFor=input.id;out.htmlFor=input.id;stats.setAttribute("aria-live","polite");
 const update=()=>{
  const number=Number(input.value);out.textContent=F.format(number);input.setAttribute("aria-valuetext",F.format(number));stats.replaceChildren();
  for(const [key,value] of m.metrics(number)){const cell=make("div");cell.append(make("dt",key),make("dd",value));stats.append(cell);}
 };
 input.oninput=()=>{state.sim=Number(input.value);update();};update();label.append(out,input);
 el.append(h,label,stats,make("p",m.tip,"lab-sim-note"));return el;
}
const case52Review=[["در بازبینی فرضی، پاداش برای قطعهٔ ثبت‌شده پرداخت شده، اما مرجوعی دو روز بعد وارد گزارش می‌شود. در نتیجه کارگر نمی‌بیند کیفیت چه اثری بر پاداشش دارد.","برای یک شیفت، ثبت نقص را مستقل از پرداخت کنید و گزارش کنترل کیفیت را با مرجوعی‌ها تطبیق دهید.","تعداد گزارش‌های زودهنگام و اختلاف شمار قطعات تأییدشده با کنترل مستقل.","نرخ مرجوعیِ هر سری و گزارش نقص در همان شیفت، با سقف بودجهٔ ثابت.","سهم قطعات ثبت‌شده‌ای که تا پایان همان شیفت نتیجهٔ کنترل کیفیتشان مشخص است."],["در بازبینی فرضی، هر دو شیفت معیار یکسان دارند، اما شیفت شب به تمرین دستگاه دوم کمتر دسترسی داشته است. هنوز معلوم نیست جانشین در زمان غیبت آزاد باشد.","در شیفتی با غیبت مشابه، دسترسی واقعی به جانشین را ثبت کنید؛ آموزش را به‌تنهایی مداخلهٔ کافی فرض نکنید.","دقایق توقف در غیبت اپراتور و درصد همان بازه‌ها که جانشین آزاد بوده است.","فرصت تمرین و سهم افراد واجد مهارت، جداگانه برای هر شیفت.","سهم ساعت‌های غیبت که جانشین ماهر واقعاً در دسترس است، به تفکیک شیفت."],["در بازبینی فرضی، فرم مرجوعی شمارهٔ دستگاه و زمان تعویض قالب را ندارد. فعلاً نمی‌شود نقص را به فشار پاداش یا به دستگاه نسبت داد.","در یک تعویض قالب دیگر، عیب قطعهٔ اول را با همان محصول و دستگاه مقایسه کنید؛ هنوز قاعده را گسترش ندهید.","سهم قطعات اولِ معیوب پس از تعویض قالب، جدا برای هر دستگاه.","سهم نمونه‌های نقص که دستگاه، شیفت و نوع قطعه در آن‌ها ثبت شده است.","سهم مرجوعی‌های دارای شمارهٔ دستگاه و زمان تعویض قالب، نه خود نرخ مرجوعی."]];
function stageTrail(n){
 const list=make("ol","","lab-steps");ui(list,"مسیر تمرین","Practice steps","aria-label");
 [["تحلیل","Assess"],["تصمیم","Decide"],["خبر تازه","Update"],["تأمل","Reflect"],["نتیجه","Result"]].forEach(([fa,en],i)=>{const li=U("li",fa,en);if(i===n)li.setAttribute("aria-current","step");list.append(li)});return list;
}
function levelPicker(){
 const box=make("fieldset","","lab-level"),legend=U("legend","سطح تمرین","Practice level");box.append(legend);
 for(const [id,label,en,description] of [["guided","هدایت‌شده","Guided","با راهنمای سنجه و پرسش کمکی"],["challenge","چالش مستقل","Independent challenge","با محدودیت منابع و دفاع از بده‌بستان"]]){
  const l=make("label","","lab-level-option"),r=make("input");r.type="radio";r.name="lab-level";r.value=id;r.checked=practiceLevel===id;r.onchange=()=>{practiceLevel=id;state.level=id;render(false);root.querySelector('input[name="lab-level"]:checked')?.focus();};l.append(r,U("span",label,en),make("small",description));box.append(l);
 }
 return box;
}
function savePractice(c){
 if(scope()!==identityScope||!role()||state.done)return false;
 const record={caseId:c.id,title:c.title,lens:c.branches[state.lens]?.[0],decision:state.decision,revision:state.revision,level:state.level,at:new Date().toISOString()};
 const signature=[record.caseId,record.lens,record.decision,record.revision,record.level].join("|");
 if(!sessionHistory.some(x=>x.signature===signature))sessionHistory.push({...record,signature});
 // Free-text reflection is intentionally not saved to localStorage or sent to the server.
 return true;
}
function renderHistory(el){
 const h=U("h1","گزارش یادگیری شخصی","Personal learning report");h.id="lab-screen-heading";h.tabIndex=-1;
 el.append(goBack("آزمایشگاه","start"),h,make("p","مرور مسیرهای تمرینی همین نشست. یادداشت تأمل شما فقط در صفحه است و به سرور ارسال نمی‌شود."));
 if(role()==="student"){
  if(!hydrated)el.append(make("p",totalStatus||"سوابق امتیاز از سرور در انتظار بررسی است."));
  else el.append(keyLine("کیس‌های تمرینی تأییدشدهٔ حساب",F.format(seen.size)+" کیس؛ مستقل از نمره رسمی درس"));
 }
 if(["guest","preview"].includes(role()))el.append(make("p",role()==="preview"?"پیش‌نمایش مدرس: فقط گزارش آزمایشی همین نشست؛ هیچ امتیاز یا داده دانشجویی نمایش داده نمی‌شود.":"مهمان: فقط گزارش همین نشست؛ هیچ امتیاز یا داده دانشجویان نمایش داده نمی‌شود."));
 if(!sessionHistory.length){el.append(feedback("هنوز مسیر تمرینی ثبت نشده","یک تمرین را تا پایان انجام دهید تا گزارش همین نشست شکل بگیرد."));return;}
 const ids=new Set(sessionHistory.map(x=>x.caseId));el.append(keyLine("تمرین‌های متفاوت",F.format(ids.size),"Distinct practices"),keyLine("مسیرهای تصمیم متفاوت",F.format(sessionHistory.length),"Distinct decision paths"));
 const list=make("div","","lab-cases");
 for(const row of sessionHistory.slice().reverse()){const card=make("article","","lab-card");card.append(make("h2",row.title),keyLine("زاویه تحلیل",row.lens,"Analysis lens"),keyLine("سطح",row.level==="challenge"?"چالش مستقل":"هدایت‌شده","Level"),keyLine("مسیر تصمیم",row.decision===0?"اقدام محدود":"بررسی شاهد پیش از اقدام","Decision path"),keyLine("بازنگری",row.revision===0?"تغییر مسیر":"بررسی دوباره محدود","Revision"),button("تمرین دوباره",()=>startCase(row.caseId),"lab-secondary","Practice again"));list.append(card);}
 el.append(list);
}
function renderCase(el,c){
 const pane=make("article","","lab-card lab-case"),h=make("h2",c.title);h.tabIndex=-1;h.id="lab-case-heading";
 const stepNames=[["",""],["چه کار می‌کنید؟","Choose an action"],["خبر تازه","New information"],["تصمیم‌تان را جمع‌بندی کنید","Reflect on your decision"],["نتیجهٔ کیس","Case result"]];
 if(!state.view){pane.append(U("p",mode==="start"?"آزمایشگاه رفتار سازمانی":"کیس تمرینی",mode==="start"?"Organizational Behavior Lab":"Practice case","lab-stage"),h);}
 else {h.textContent="";ui(h,...stepNames[state.view]);pane.append(U("p",state.view===1?"۲ از ۳":state.view<4?"۳ از ۳":"تمرین کامل شد",state.view===1?"2 of 3":state.view<4?"3 of 3":"Practice completed","lab-stage"),h);}
 pane.append(stageTrail(state.view));
 const next=(n)=>{state.view=n;render(true);};
 if(!state.view){
  appendIntro(pane,c);pane.append(levelPicker());
  if(state.level==="challenge")pane.append(feedback("محدودیت تمرین مستقل · فرضی","در یک دوره کوتاه و با منابع موجود تصمیم بگیرید. اگر سرعت را بیشتر کردید، روشن کنید چه شاهدی از کیفیت یا عدالت کم می‌شود."));
  const prompts=c.id===52?["رابطهٔ عملکرد با پاداش را بررسی می‌کنم","فرصت دو شیفت را با هم مقایسه می‌کنم","ردّ نقص را از کنترل کیفیت می‌گیرم"]:c.branches.map(b=>b[0]);
  pane.append(options(prompts,state.lens,i=>{if(mode==="start"){mode="case";fromMode="start";}
   if(state.lens!==i){state.note="";state.tradeoff="";state.sim=null;}state.lens=i;state.decision=state.revision=null;state.done=false;next(1);}));
  const details=pane.querySelector(".lab-detail");if(details)pane.append(details);
 }else{
  const [lens,evidence,action,outcome,revision,metric]=c.branches[state.lens];
  const track=c.id===52?case52Review[state.lens]:null;
  const inquiry=track?.[0]??"شاهد اولیه روشن‌تر شد، اما هنوز اقدامی انجام نشده که اثرش را بسنجید. مدیر از شما می‌پرسد چه آزمون کوچکی را شروع می‌کنید.";
  const retry=track?.[1]??"طرح فعلی را در یک گروه مشابه دوباره می‌آزمایم؛ هنوز آن را گسترش نمی‌دهم.";
  const nextMetric=track?state.decision===0?(state.revision===0?metric:track[2]):(state.revision===0?track[3]:track[4]):metric;
  const more=track?["برای یک شیفت دیگر، زمان ثبت تولید و زمان رسیدن نتیجهٔ کنترل را تطبیق دهید.","در دورهٔ بعد، ساعت‌های غیبت و آزادبودن جانشین را جداگانه ثبت کنید.","شمارهٔ دستگاه و زمان تعویض قالب را در فرم مرجوعی ثبت کنید."][state.lens]:"یک دور دیگر، فقط برای گروهی که داده‌اش ناقص است، شواهد بیشتری جمع می‌کنم.";
  const nextAction=state.revision===0?(state.decision===0?revision:action):state.decision===0&&track?retry:more;
  pane.append(make("span",lens,"lab-pill"));
  if(state.view===1){
    pane.append(feedback("شاهد اولیه",evidence));
    if(state.level==="challenge")pane.append(keyLine("بده‌بستان","زمان سنجش محدود است: اجرای سریع یک ایده می‌تواند یادگیری را تسریع کند؛ تأخیر برای شاهد تازه ممکن است ریسک خطای تصمیم را کاهش دهد."));
    if(c.id===52){const peek=make("details","","lab-detail lab-tool");peek.append(make("summary",state.lens===0?"مقایسهٔ پاداش‌ها با اسلایدر":"شنیدن دو روایت کارگاه"),state.lens===0?simulator(0):contrastingClues(state.lens));pane.append(peek);}
    pane.append(make("h3","کدام اقدام را امتحان می‌کنید؟"),
      options([action,"پیش از تغییر رویه، یک دورهٔ کوتاه همین شاهد را ثبت و بررسی می‌کنم."],state.decision,i=>{state.decision=i;state.revision=null;next(2);}));
  }
  if(state.view===2){
    pane.append(feedback("نقطهٔ عطف · نتیجهٔ فرضی تمرین",state.decision===0?outcome:inquiry),make("h3","با این خبر، تصمیمتان را چطور بازبینی می‌کنید؟"),
      options(state.decision===0?[revision,retry]:[action,more],state.revision,i=>{state.revision=i;next(3);}));
  }
  if(state.view===3){
    const reason=state.revision===0?(state.decision===0?"اقدام را با خبر تازه تغییر دادید. سنجهٔ مرحلهٔ بعد باید همین فرضیهٔ اصلاح‌شده را بررسی کند.":"از مشاهدهٔ صرف به یک آزمون کوچک رسیده‌اید. هنوز دادهٔ کافی برای ادعای اثر ندارید."):"تکرار محدود وقتی مفید است که شواهد فعلی ضعیف یا دو گروه ناهماهنگ باشند. مشخص کنید چه داده‌ای کم است و در چه شرایطی انتظار را به یک آزمون کوچک تبدیل می‌کنید.";
    const help=make("details","","lab-detail");help.append(U("summary","راهنمای نوشتن پاسخ","Response guidance"),make("p",reason),keyLine("سنجهٔ پیشنهادی",nextMetric));if(state.level==="guided")pane.append(help);
    else pane.append(make("p","بدون راهنمای اولیه، شواهد و هزینه فرصت تصمیم را بنویسید. سنجه پیشنهادی پس از پایان آشکار می‌شود.","lab-stage"));
    const label=make("label","چه شاهدی باعث می‌شود نظرتان را عوض کنید؟"),input=make("textarea");input.rows=3;input.maxLength=500;input.placeholder="مثلاً اگر … تغییر نکند، … را دوباره بررسی می‌کنم.";input.value=state.note;label.append(input);
    const challenge=state.level==="challenge",tradeLabel=make("label","برای این تصمیم چه هزینه یا ریسک دیگری پذیرفته‌اید؟"),trade=make("textarea");trade.rows=2;trade.maxLength=500;trade.value=state.tradeoff;tradeLabel.append(trade);
    const valid=()=>input.value.trim().length>=12&&(!challenge||trade.value.trim().length>=12);
    const finish=button(canEarn()?"پایان کیس و ثبت امتیاز":"دیدن نتیجهٔ کیس",()=>{if(!valid())return;if(!savePractice(c))return;state.done=true;next(4);if(canEarn())award(c);},"lab-primary",canEarn()?"Finish and record practice point":"View case result");
    input.required=true;input.minLength=12;input.oninput=()=>{state.note=input.value;finish.disabled=!valid();};trade.oninput=()=>{state.tradeoff=trade.value;finish.disabled=!valid();};finish.disabled=!valid();pane.append(label);if(challenge)pane.append(tradeLabel);pane.append(finish);
  }
  if(state.view===4){
    pane.append(feedback("خروجی شما",state.revision===0?"شاهد را به نظریه و آزمون بعدی پیوند دادید.":"مسیر را کامل کردید؛ برای یادگیری بیشتر پیامد گزینهٔ دیگر را هم امتحان کنید."),
      keyLine("بر اساس",lens,"Based on"),keyLine("اقدام بعدی",nextAction,"Next action"),
      keyLine("از کجا بفهمیم؟",nextMetric,"How will we know?"),keyLine("شرط بازبینی شما",state.note,"Your review condition"));
    if(state.level==="challenge")pane.append(keyLine("بده‌بستانی که پذیرفتید",state.tradeoff,"Your trade-off"));
    const alt=state.decision===0?"پیش از تغییر رویه، یک دورهٔ کوتاه همین شاهد را ثبت و بررسی می‌کنم.":action;
    const comparison=make("section","","lab-card lab-comparison");
    comparison.append(U("h3","مقایسه مسیر تصمیم","Compare decision paths"),keyLine("انتخاب اولیه شما",state.decision===0?action:"ثبت شاهد پیش از تغییر","Your initial choice"),keyLine("گزینه کنارگذاشته‌شده",alt,"Alternative not chosen"),keyLine("مزیت و محدودیت",state.decision===0?"آزمون سریع شواهد عملی می‌دهد؛ اگر شرایط شیفت‌ها متفاوت باشد، نتیجه را زود تعمیم ندهید.":"مشاهدهٔ بیشتر خطای تشخیص را کم می‌کند؛ اگر برای اقدام زمان تعیین نکنید، مسئله همچنان باقی می‌ماند."),keyLine("نظریه مرتبط",lens,"Related theory"),keyLine("خطر خطای شناختی","تأیید شواهد موافق و نادیده گرفتن توضیح‌های رقیب؛ یک شاهد مخالف مشخص کنید."),keyLine("انتقال به کار","یک اقدام کم‌ریسک، مسئول مشخص و موعد بازبینی تعیین کنید؛ با سنجه بالا اثر آن را بسنجید."));
    pane.append(comparison,button("گزارش یادگیری همین نشست",()=>changeMode("history"),"lab-secondary","Session learning report"));
    if(c.id===52&&miniModels[state.lens])pane.append(keyLine("نکته‌ای که می‌برید",miniModels[state.lens].insight));
    if(canEarn()){
      if(seen.has(c.id))pane.append(feedback("۱ امتیاز مثبت ثبت شد","این کیس فقط یک‌بار امتیاز دارد."));
      else if(!state.busy&&state.status)pane.append(button("تلاش دوباره برای ثبت امتیاز",()=>award(c),"lab-primary","Retry recording practice point"));
    }else pane.append(make("p","امتیاز برای حساب دانشجو ثبت می‌شود."));
    if(state.status){const p=statusText(state.status);p.setAttribute("role","status");pane.append(p);}
    pane.append(button("امتحان یک نظریهٔ دیگر",()=>{state=fresh(c.id);state.level=practiceLevel;render(true);},"lab-secondary","Try another theory"));
    const transfer=U("a","این تمرین را به مسئلهٔ خودم وصل کنم","Apply this practice to my own issue","lab-transfer");transfer.href="../your-case/?from=app&tool=ob-mba-classroom";pane.append(transfer);
  }
  if(state.view<4)pane.append(button("گام قبلی",()=>next(state.view-1),"lab-textbtn","Previous step"));
 }
 if(state.view===4)rubric(pane,c);el.append(pane);
}
const statusLabels=new Map([["در حال ثبت امتیاز…","Recording practice point…"],["امتیاز هنوز ثبت نشده. دوباره تلاش کنید.","Practice point not recorded. Try again."],["امتیازهای ثبت‌شده فعلاً بارگیری نشد.","Practice points could not be loaded."],["در حال دریافت…","Loading…"]]);
function statusText(text){return statusLabels.has(text)?U("p",text,statusLabels.get(text)):make("p",text);}
function readStatus(text,roleName="status"){const p=statusText(text);p.setAttribute("role",roleName);return p;}
function teacherPanel(el){
 if(role()!=="teacher")return;
 const view=make("details");view.append(U("summary","امتیازهای مثبت دانشجویان","Student practice points"));
 if(totalStatus)view.append(readStatus(totalStatus,"alert"),button("تلاش دوباره",refresh,"lab-secondary","Retry"));
 else if(!hydrated)view.append(readStatus("در حال دریافت…"));
 else if(!teacherRows?.length)view.append(make("p","هنوز کیس تکمیل‌شده ثبت نشده است."));
 else {
  const box=make("ul");for(const row of teacherRows){box.append(make("li",row.name+" · "+(caseBy(row.case_id)?.title||F.format(row.case_id))+" · ۱ امتیاز"))}view.append(box);
 }
 el.append(view);
}
function mount(container){
 if(!container||!data()||!window.OB_ACCESS?.approved)return;
 root=container;resetScope();render(false);refresh();
}
function startCase(id){
 fromMode=mode;mode="case";state=fresh(id);state.level=practiceLevel;render(true);
}
function changeMode(value){mode=value;render(true);}
function goBack(label,to){
 const row=make("div","","lab-topline");row.append(button("← "+label,()=>changeMode(to),"lab-textbtn",label==="فهرست کیس‌ها"?"← Case list":"← Lab"));return row;
}
function marker(icon,txt,cls){
 const p=make("span","",cls),q=make("span",icon,"lab-emoji");q.setAttribute("aria-hidden","true");p.append(q,document.createTextNode(txt));return p;
}
function home(el){
 if(state.id!==52||state.view!==0||state.done){state=fresh(52);state.level=practiceLevel;}
 renderCase(el,caseBy(52));
 const drawer=make("details","","lab-other");drawer.append(U("summary","کیس‌های دیگر و مرور نظریه‌ها","Other cases and theory review"));
 const menu=make("div","","lab-jumps");
 menu.append(button("همهٔ کیس‌ها",()=>changeMode("cases"),"lab-textbtn","All cases"),button("مرور نظریه‌ها",()=>changeMode("topics"),"lab-textbtn","Theory review"),button("گزارش یادگیری",()=>changeMode("history"),"lab-textbtn","Learning report"));
 if(["student","teacher"].includes(role()))menu.append(button(role()==="teacher"?"امتیازهای دانشجویان":"امتیازهای من",()=>changeMode("points"),"lab-textbtn",role()==="teacher"?"Student practice points":"My practice points"));
 const talent=U("a","آزمایشگاه کشف و توسعهٔ استعدادها ↗","Talent discovery and development lab ↗","lab-textbtn");
 talent.href="../organizational-behavior/talent/#learn";
 talent.target="_blank";
 talent.rel="noopener";
 menu.append(talent);
 drawer.append(menu);el.append(drawer);
}
function library(el){
 const top=U("h1","کیس‌های تمرینی","Practice cases");top.id="lab-screen-heading";top.tabIndex=-1;
 const label=U("label","نمایش کیس‌های","Show cases from"),select=make("select");select.id="lab-case-session";
 for(const n of [5,4]){const o=U("option","جلسهٔ "+F.format(n)+" · ","Session "+n+" · ");o.append(document.createTextNode(n===5?"کاربرد انگیزش":"مبانی انگیزش"));o.value=String(n);select.append(o);}
 select.value=String(listSession);select.onchange=()=>{listSession=Number(select.value);render(false);root.querySelector("#lab-case-session")?.focus();};label.append(select);
 const list=make("div","","lab-cases");
 for(const c of data().cases.filter(c=>(c.id<50?4:5)===listSession)){
  const b=button("",()=>startCase(c.id),"lab-case-link");
  b.append(make("strong",c.title),U("span",seen.has(c.id)?"✓ تکمیل شده":"باز کردن کیس ←",seen.has(c.id)?"✓ Completed":"Open case →"));list.append(b);
 }
 el.append(goBack("آزمایشگاه","start"),top,label,list);
}
function topics(el){
 const h=U("h1","مرور نظریه‌ها","Theory review");h.id="lab-screen-heading";h.tabIndex=-1;
 const pick=make("section","","lab-card lab-selector"),label=U("label","مبحث","Topic"),sel=make("select");sel.id="lab-topic";
 data().groups.forEach(g=>{const o=make("option",g[1]);o.value=g[0];sel.append(o)});sel.value=groupId;sel.onchange=()=>{groupId=sel.value;subId="";render(false);root.querySelector("#lab-topic")?.focus();};label.append(sel);pick.append(label);
 const group=data().groups.find(g=>g[0]===groupId);
 const sub=make("select");sub.id="lab-subtopic";const l=U("label","زیرمبحث","Subtopic");l.append(sub);pick.append(l);
 const a=U("option","یک زیرمبحث انتخاب کنید","Choose a subtopic");a.value="";sub.append(a);
 group[2].forEach((entry,i)=>{const o=make("option",entry[0]);o.value=String(i);sub.append(o);});sub.value=subId;sub.onchange=()=>{subId=sub.value;render(false);root.querySelector("#lab-subtopic")?.focus();};
 el.append(goBack("آزمایشگاه","start"),h,pick);
 if(subId!==""){
  const ref=make("section","","lab-card lab-reference"),[name,desc]=group[2][Number(subId)];
  const title=make("h2",name);
  ref.append(title);
  if(Array.isArray(desc)){for(const [term,definition] of desc)ref.append(keyLine(term,definition));}else ref.append(make("p",desc));
  el.append(ref);
 }
 if(groupId==="motivation")el.append(button("رفتن به کیس‌های انگیزش",()=>changeMode("cases"),"lab-textbtn","Open motivation cases"));
}
function points(el){
 const h=U("h1",role()==="teacher"?"امتیازهای دانشجویان":"امتیازهای من",role()==="teacher"?"Student practice points":"My practice points");h.id="lab-screen-heading";h.tabIndex=-1;
 el.append(goBack("آزمایشگاه","start"),h);
 if(totalStatus){el.append(readStatus(totalStatus,"alert"),button("تلاش دوباره",refresh,"lab-secondary","Retry"));return;}
 if(!hydrated){el.append(readStatus("در حال دریافت…"));return;}
 if(role()==="teacher"){teacherPanel(el);el.querySelector("details")?.setAttribute("open","");return;}
 if(canEarn()){el.append(make("p",F.format(seen.size)+" امتیاز مثبت تمرینی. این امتیاز جدا از نمرهٔ رسمی درس است."));const list=make("ul");for(const id of seen)list.append(make("li",caseBy(id)?.title||F.format(id)));el.append(list);}
}
function render(focus){
 if(!root||!root.isConnected)return;resetScope();if(!role()){root.replaceChildren();return;}
 const wrap=make("div","","lab-wrapper lab-mode-"+mode);wrap.lang=locale();wrap.dir=wrap.lang==="en"?"ltr":"rtl";
 if(mode==="case"){renderCase(wrap,caseBy(state.id));wrap.append(goBack(fromMode==="cases"?"فهرست کیس‌ها":"آزمایشگاه",fromMode));}
 else if(mode==="cases")library(wrap);
 else if(mode==="topics")topics(wrap);
 else if(mode==="points")points(wrap);
 else if(mode==="history")renderHistory(wrap);
 else home(wrap);
 root.replaceChildren(wrap);
 if(focus){const target=wrap.querySelector("#lab-case-heading,#lab-screen-heading");if(target){target.focus({preventScroll:true});target.scrollIntoView({block:"start"});}}
}
window.ATU_OB_LAB={mount};
})();
