(()=>{
"use strict";
const endpoint="https://hxcjkewlaniahvuqwwbb.supabase.co/functions/v1/mba-ob-lab";
const credentialKey="mba-ob-classroom-attendance-identity-v1";
const F=new Intl.NumberFormat("fa-IR");
const make=(tag,txt,cls)=>{const a=document.createElement(tag);if(txt)a.textContent=txt;if(cls)a.className=cls;return a;};
const button=(txt,fn,cls="lab-secondary")=>{const b=make("button",txt,cls);b.type="button";b.onclick=fn;return b;};
const role=()=>window.OB_ACCESS?.role;
const canEarn=()=>role()==="student";
const data=()=>window.ATU_OB_LAB_BANK;
const fresh=(id)=>({id,lens:null,decision:null,revision:null,note:"",view:0,done:false,status:"",busy:false});
let state=fresh(null),mode="start",fromMode="start",listSession=5,groupId="motivation",subId="",root=null,seen=new Set(),teacherRows=null,totalStatus="",syncing=false,hydrated=false;
async function api(action,payload={}){
 let token;try{token=JSON.parse(localStorage.getItem(credentialKey)||"null")?.token;}catch{}
 if(!token)throw Error("session_required");
 const response=await fetch(endpoint,{method:"POST",cache:"no-store",headers:{"Content-Type":"application/json"},signal:AbortSignal.timeout(12000),body:JSON.stringify({action,...payload,token})});
 const body=await response.json();if(!response.ok||!body.ok)throw Error(body.error||"unavailable");return body;
}
function isHere(){return root&&root.isConnected&&root.querySelector(".lab-wrapper");}
async function refresh(){
 if(syncing||hydrated||!["student","teacher"].includes(role()))return;
 syncing=true;
 try{const b=await api(role()==="teacher"?"teacherList":"mine");if(role()==="teacher")teacherRows=b.rows||[];else seen=new Set(b.cases||[]);hydrated=true;totalStatus="";}
 catch{totalStatus="امتیازهای ثبت‌شده فعلاً بارگیری نشد.";}
 finally{syncing=false;if(isHere())render(false);}
}
const caseBy=id=>data().cases.find(c=>c.id===id);
function options(labels,selected,onPick){
 const el=make("div","","lab-options");el.setAttribute("role","group");el.setAttribute("aria-label","گزینه‌های این گام");
 labels.forEach((s,i)=>{const b=button(s,()=>onPick(i),"lab-choice");b.setAttribute("aria-pressed",String(i===selected));el.append(b);});return el;
}
function feedback(title,message,cls="lab-callout"){
 const t=make("aside","",cls);t.append(make("strong",title),make("p",message));return t;
}
function keyLine(title,text){const l=make("div","","lab-keyline");l.append(make("strong",title),make("span",text));return l;}
function fixture(c){
 return window.OB_EXTRA_CASES?.[c.source] || window.OB_LESSON_ENRICHMENT?.sessions?.find(x=>x.id===c.source);
}
function appendIntro(el,c){
 const d=fixture(c)?.caseStudy;
 el.append(make("p",c.id===52?"پاداشِ تعداد، تولید را روزی ۱۴۰ قطعه بالا برده. اما مرجوعی از ۲٪ به ۴٫۷٪ رسیده. شما مدیر کارگاهید؛ اول دنبال چه می‌گردید؟":c.hook,"lab-hook"));
 if(!d)return;
 const details=make("details","","lab-detail");details.append(make("summary","شرح و داده‌های دقیق"));
 (d.facts||[]).forEach(f=>details.append(make("p",f)));
 if(d.dataTable?.length){
  const table=make("table","","lab-data");table.append(make("caption","شواهد اولیهٔ کیس"));
  const head=make("thead"), hr=make("tr");d.dataTable[0].forEach(v=>{const th=make("th",v);th.scope="col";hr.append(th)});head.append(hr);table.append(head);
  const body=make("tbody");d.dataTable.slice(1).forEach(r=>{const tr=make("tr");r.forEach((v,i)=>{const col=make(i===0?"th":"td",v);if(!i)col.scope="row";tr.append(col);});body.append(tr)});table.append(body);details.append(table);
 }
 el.append(details);
}
async function award(c,s=state){
 if(s.busy||!canEarn()||seen.has(c.id))return;
 s.busy=true;s.status="در حال ثبت امتیاز…";if(isHere())render(false);
 try{
  const b=await api("complete",{caseId:c.id,lens:s.lens,decision:s.decision,revision:s.revision});
  (b.cases||[]).forEach(id=>seen.add(id));if(!seen.has(c.id))throw Error("unavailable");s.status="";
 }catch{s.status="امتیاز هنوز ثبت نشده. دوباره تلاش کنید.";}
 finally{s.busy=false;if(isHere())render(false);}
}
function rubric(el,c){
 const d=fixture(c)?.caseFramework;if(!d)return;
 const p=make("details");p.append(make("summary","منطق علمی و معیار تحلیل"));const list=make("ol");(d.steps||[]).forEach(s=>list.append(make("li",s.title+"؛ "+s.prompt)));p.append(list);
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
function renderCase(el,c){
 const pane=make("article","","lab-card lab-case"),h=make("h2",c.title);h.tabIndex=-1;h.id="lab-case-heading";
 const stepNames=["","چه کار می‌کنید؟","خبر تازه","تصمیم‌تان را جمع‌بندی کنید","نتیجهٔ کیس"];
 if(!state.view){pane.append(make("p",mode==="start"?"🧪 آزمایشگاه رفتار سازمانی":"کیس تمرینی","lab-stage"),h);}
 else {h.textContent=stepNames[state.view];pane.append(make("p",state.view===1?"۲ از ۳":state.view<4?"۳ از ۳":"تمرین کامل شد","lab-stage"),h);}
 const next=(n)=>{state.view=n;render(true);};
 if(!state.view){
  appendIntro(pane,c);
  const prompts=c.id===52?["رابطهٔ عملکرد با پاداش را بررسی می‌کنم","فرصت دو شیفت را با هم مقایسه می‌کنم","ردّ نقص را از کنترل کیفیت می‌گیرم"]:c.branches.map(b=>b[0]);
  pane.append(options(prompts,state.lens,i=>{if(mode==="start"){mode="case";fromMode="start";}
   if(state.lens!==i){state.note="";state.sim=null;}state.lens=i;state.decision=state.revision=null;state.done=false;next(1);}));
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
    const help=make("details","","lab-detail");help.append(make("summary","راهنمای نوشتن پاسخ"),make("p",reason),keyLine("سنجهٔ پیشنهادی",nextMetric));pane.append(help);
    const label=make("label","چه شاهدی باعث می‌شود نظرتان را عوض کنید؟"),input=make("textarea");input.rows=3;input.maxLength=500;input.placeholder="مثلاً اگر … تغییر نکند، … را دوباره بررسی می‌کنم.";input.value=state.note;label.append(input);
    const finish=button(canEarn()?"پایان کیس و ثبت امتیاز":"دیدن نتیجهٔ کیس",()=>{if(input.value.trim().length<12){input.reportValidity();return;}state.done=true;next(4);if(canEarn())award(c);},"lab-primary");
    input.required=true;input.minLength=12;input.oninput=()=>{state.note=input.value;finish.disabled=state.note.trim().length<12;};finish.disabled=state.note.trim().length<12;pane.append(label,finish);
  }
  if(state.view===4){
    pane.append(feedback("خروجی شما",state.revision===0?"شاهد را به نظریه و آزمون بعدی پیوند دادید.":"مسیر را کامل کردید؛ برای یادگیری بیشتر پیامد گزینهٔ دیگر را هم امتحان کنید."),
      keyLine("بر اساس",lens),keyLine("اقدام بعدی",nextAction),
      keyLine("از کجا بفهمیم؟",nextMetric),keyLine("شرط بازبینی شما",state.note));
    if(c.id===52&&miniModels[state.lens])pane.append(keyLine("نکته‌ای که می‌برید",miniModels[state.lens].insight));
    if(canEarn()){
      if(seen.has(c.id))pane.append(feedback("۱ امتیاز مثبت ثبت شد","این کیس فقط یک‌بار امتیاز دارد."));
      else if(!state.busy&&state.status)pane.append(button("تلاش دوباره برای ثبت امتیاز",()=>award(c),"lab-primary"));
    }else pane.append(make("p","امتیاز برای حساب دانشجو ثبت می‌شود."));
    if(state.status){const p=make("p",state.status);p.setAttribute("role","status");pane.append(p);}
    pane.append(button("امتحان یک نظریهٔ دیگر",()=>{state=fresh(c.id);render(true);}));
    const transfer=make("a","این تمرین را به مسئلهٔ خودم وصل کنم","lab-transfer");transfer.href="../your-case/?from=app&tool=ob-mba-classroom";pane.append(transfer);
  }
  if(state.view<4)pane.append(button("گام قبلی",()=>next(state.view-1),"lab-textbtn"));
 }
 if(state.view===4)rubric(pane,c);el.append(pane);
}
function teacherPanel(el){
 if(role()!=="teacher")return;
 const view=make("details");view.append(make("summary","امتیازهای مثبت دانشجویان"));
 if(syncing)view.append(make("p","در حال دریافت…"));
 else if(totalStatus)view.append(make("p",totalStatus),button("تلاش دوباره",refresh));
 else if(!teacherRows?.length)view.append(make("p","هنوز کیس تکمیل‌شده ثبت نشده است."));
 else {
  const box=make("ul");for(const row of teacherRows){box.append(make("li",row.name+" · "+(caseBy(row.case_id)?.title||F.format(row.case_id))+" · ۱ امتیاز"))}view.append(box);
 }
 el.append(view);
}
function mount(container){
 if(!container||!data()||!window.OB_ACCESS?.approved)return;
 root=container;render(false);refresh();
}
function startCase(id){
 fromMode=mode;mode="case";state=fresh(id);render(true);
}
function changeMode(value){mode=value;render(true);}
function goBack(label,to){
 const row=make("div","","lab-topline");row.append(button("← "+label,()=>changeMode(to),"lab-textbtn"));return row;
}
function marker(icon,txt,cls){
 const p=make("span","",cls),q=make("span",icon,"lab-emoji");q.setAttribute("aria-hidden","true");p.append(q,document.createTextNode(txt));return p;
}
function home(el){
 if(state.id!==52||state.view!==0||state.done)state=fresh(52);
 renderCase(el,caseBy(52));
 const drawer=make("details","","lab-other");drawer.append(make("summary","کیس‌های دیگر و مرور نظریه‌ها"));
 const menu=make("div","","lab-jumps");
 menu.append(button("همهٔ کیس‌ها",()=>changeMode("cases"),"lab-textbtn"),button("مرور نظریه‌ها",()=>changeMode("topics"),"lab-textbtn"));
 if(["student","teacher"].includes(role()))menu.append(button(role()==="teacher"?"امتیازهای دانشجویان":"امتیازهای من",()=>changeMode("points"),"lab-textbtn"));
 const talent=make("a","آزمایشگاه کشف و توسعهٔ استعدادها ↗","lab-textbtn");
 talent.href="../organizational-behavior/talent/#learn";
 talent.target="_blank";
 talent.rel="noopener";
 menu.append(talent);
 drawer.append(menu);el.append(drawer);
}
function library(el){
 const top=make("h1","کیس‌های تمرینی");top.id="lab-screen-heading";top.tabIndex=-1;
 const label=make("label","نمایش کیس‌های"),select=make("select");select.id="lab-case-session";
 for(const n of [5,4]){const o=make("option","جلسهٔ "+F.format(n)+" · "+(n===5?"کاربرد انگیزش":"مبانی انگیزش"));o.value=String(n);select.append(o);}
 select.value=String(listSession);select.onchange=()=>{listSession=Number(select.value);render(false);root.querySelector("#lab-case-session")?.focus();};label.append(select);
 const list=make("div","","lab-cases");
 for(const c of data().cases.filter(c=>(c.id<50?4:5)===listSession)){
  const b=button("",()=>startCase(c.id),"lab-case-link");
  b.append(make("strong",c.title),make("span",seen.has(c.id)?"✓ تکمیل شده":"باز کردن کیس ←"));list.append(b);
 }
 el.append(goBack("آزمایشگاه","start"),top,label,list);
}
function topics(el){
 const h=make("h1","مرور نظریه‌ها");h.id="lab-screen-heading";h.tabIndex=-1;
 const pick=make("section","","lab-card lab-selector"),label=make("label","مبحث"),sel=make("select");sel.id="lab-topic";
 data().groups.forEach(g=>{const o=make("option",g[1]);o.value=g[0];sel.append(o)});sel.value=groupId;sel.onchange=()=>{groupId=sel.value;subId="";render(false);root.querySelector("#lab-topic")?.focus();};label.append(sel);pick.append(label);
 const group=data().groups.find(g=>g[0]===groupId);
 const sub=make("select");sub.id="lab-subtopic";const l=make("label","زیرمبحث");l.append(sub);pick.append(l);
 const a=make("option","یک زیرمبحث انتخاب کنید");a.value="";sub.append(a);
 group[2].forEach((entry,i)=>{const o=make("option",entry[0]);o.value=String(i);sub.append(o);});sub.value=subId;sub.onchange=()=>{subId=sub.value;render(false);root.querySelector("#lab-subtopic")?.focus();};
 el.append(goBack("آزمایشگاه","start"),h,pick);
 if(subId!==""){
  const ref=make("section","","lab-card lab-reference"),[name,desc]=group[2][Number(subId)];
  const title=make("h2",name);
  ref.append(title);
  if(Array.isArray(desc)){for(const [term,definition] of desc)ref.append(keyLine(term,definition));}else ref.append(make("p",desc));
  el.append(ref);
 }
 if(groupId==="motivation")el.append(button("رفتن به کیس‌های انگیزش",()=>changeMode("cases"),"lab-textbtn"));
}
function points(el){
 const h=make("h1",role()==="teacher"?"امتیازهای دانشجویان":"امتیازهای من");h.id="lab-screen-heading";h.tabIndex=-1;
 el.append(goBack("آزمایشگاه","start"),h);
 if(!hydrated&&syncing){el.append(make("p","در حال دریافت…"));return;}
 if(totalStatus){el.append(make("p",totalStatus),button("تلاش دوباره",refresh));return;}
 if(role()==="teacher"){teacherPanel(el);el.querySelector("details")?.setAttribute("open","");return;}
 if(canEarn()){el.append(make("p",F.format(seen.size)+" امتیاز مثبت تمرینی. این امتیاز جدا از نمرهٔ رسمی درس است."));const list=make("ul");for(const id of seen)list.append(make("li",caseBy(id)?.title||F.format(id)));el.append(list);}
}
function render(focus){
 if(!root||!root.isConnected)return;
 const wrap=make("div","","lab-wrapper lab-mode-"+mode);
 if(mode==="case"){renderCase(wrap,caseBy(state.id));wrap.append(goBack(fromMode==="cases"?"فهرست کیس‌ها":"آزمایشگاه",fromMode));}
 else if(mode==="cases")library(wrap);
 else if(mode==="topics")topics(wrap);
 else if(mode==="points")points(wrap);
 else home(wrap);
 root.replaceChildren(wrap);
 if(focus){const target=wrap.querySelector("#lab-case-heading,#lab-screen-heading");if(target){target.focus({preventScroll:true});target.scrollIntoView({block:"start"});}}
}
window.ATU_OB_LAB={mount};
})();
