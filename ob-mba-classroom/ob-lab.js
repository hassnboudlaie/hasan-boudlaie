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
let state=fresh(null),groupId="motivation",subId="",root=null,seen=new Set(),teacherRows=null,totalStatus="",syncing=false,hydrated=false;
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
 el.append(make("p",c.hook,"lab-hook"));
 if(!d)return;
 const table=make("table","","lab-data");table.append(make("caption","تابلوی شواهد اولیه"));
 const head=make("thead"), hr=make("tr");(d.dataTable?.[0]||[]).forEach(v=>{const th=make("th",v);th.scope="col";hr.append(th)});head.append(hr);table.append(head);
 const body=make("tbody");(d.dataTable||[]).slice(1).forEach(r=>{const tr=make("tr");r.forEach((v,i)=>{const col=make(i===0?"th":"td",v);if(!i)col.scope="row";tr.append(col);});body.append(tr)});table.append(body);el.append(table);
 const details=make("details");details.append(make("summary","شرح و داده‌های کامل کیس"));(d.facts||[]).forEach(f=>details.append(make("p",f)));el.append(details);
}
function rubric(el,c){
 const d=fixture(c)?.caseFramework;if(!d)return;
 const p=make("details");p.append(make("summary","منطق علمی و معیار تحلیل"));const list=make("ol");(d.steps||[]).forEach(s=>list.append(make("li",s.title+"؛ "+s.prompt)));p.append(list);
 (d.concepts||[]).forEach(t=>p.append(keyLine(t.name,t.use)));el.append(p);
}
function renderCase(el,c){
 const pane=make("article","","lab-card lab-case"),h=make("h2",c.title);h.tabIndex=-1;h.id="lab-case-heading";
 const stepNames=["شواهد اولیه","تصمیم","نقطهٔ عطف","بازبینی","جمع‌بندی"];
 const mini=make("ol","","lab-steps");
 for(let i=0;i<stepNames.length;i++){const li=make("li",F.format(i+1)+" · "+stepNames[i]);if(i===state.view)li.setAttribute("aria-current","step");mini.append(li);}
 pane.append(h,mini);
 const next=(n)=>{state.view=n;render(true);};
 if(!state.view){
  appendIntro(pane,c);
  pane.append(make("h3","تحلیل را با کدام نظریه شروع می‌کنید؟"),options(c.branches.map(b=>b[0]),state.lens,i=>{if(state.lens!==i)state.note="";state.lens=i;state.decision=state.revision=null;state.done=false;next(1);}));
 }else{
  const [lens,evidence,action,outcome,revision,metric]=c.branches[state.lens];
  pane.append(make("span",lens,"lab-pill"));
  if(state.view===1){
    pane.append(feedback("شاهدی که این نظریه برجسته می‌کند",evidence),make("h3","اول چه می‌کنید؟"),
      options([action,"پیش از تغییر رویه، یک دورهٔ کوتاه همین شاهد را ثبت و بررسی می‌کنم."],state.decision,i=>{state.decision=i;state.revision=null;next(2);}));
  }
  if(state.view===2){
    pane.append(feedback("نقطهٔ عطف · نتیجهٔ فرضی تمرین",state.decision===0?outcome:"شاهد اولیه روشن‌تر شد، اما هنوز اقدامی انجام نشده که اثرش را بسنجید. مدیر از شما می‌پرسد چه آزمون کوچکی را شروع می‌کنید."),make("h3","با این خبر، تصمیمتان را چطور بازبینی می‌کنید؟"),
      options(state.decision===0?[revision,"طرح فعلی را در یک گروه مشابه دوباره می‌آزمایم؛ هنوز آن را گسترش نمی‌دهم."]:[action,"یک دور دیگر، فقط برای گروهی که داده‌اش ناقص است، شواهد بیشتری جمع می‌کنم."],state.revision,i=>{state.revision=i;next(3);}));
  }
  if(state.view===3){
    const reason=state.revision===0?(state.decision===0?"اقدام را با خبر تازه تغییر دادید. سنجهٔ مرحلهٔ بعد باید همین فرضیهٔ اصلاح‌شده را بررسی کند.":"از مشاهدهٔ صرف به یک آزمون کوچک رسیده‌اید. هنوز دادهٔ کافی برای ادعای اثر ندارید."):"تکرار محدود وقتی مفید است که شواهد فعلی ضعیف یا دو گروه ناهماهنگ باشند. مشخص کنید چه داده‌ای کم است و در چه شرایطی انتظار را به یک آزمون کوچک تبدیل می‌کنید.";
    pane.append(feedback("بازخورد تحلیل",reason),keyLine("سنجهٔ پیشنهادی",metric));
    const label=make("label","چه شاهدی باعث می‌شود نظرتان را عوض کنید؟"),input=make("textarea");input.rows=3;input.maxLength=500;input.placeholder="مثلاً اگر … تغییر نکند، … را دوباره بررسی می‌کنم.";input.value=state.note;label.append(input);
    const finish=button("پایان کیس و دیدن نتیجه",()=>{if(input.value.trim().length<12){input.reportValidity();return;}state.done=true;next(4);},"lab-primary");
    input.required=true;input.minLength=12;input.oninput=()=>{state.note=input.value;finish.disabled=state.note.trim().length<12;};finish.disabled=state.note.trim().length<12;pane.append(label,finish);
  }
  if(state.view===4){
    pane.append(feedback("خروجی شما",state.revision===0?"شاهد را به نظریه و آزمون بعدی پیوند دادید.":"مسیر را کامل کردید؛ برای یادگیری بیشتر پیامد گزینهٔ دیگر را هم امتحان کنید."),
      keyLine("نظریه",lens),keyLine("پیش‌بینیِ قابل بررسی",metric),keyLine("یادداشت شما",state.note));
    if(canEarn()){
      if(seen.has(c.id))pane.append(feedback("۱ امتیاز مثبت ثبت شده","تمرین دوباره آزاد است؛ امتیاز این کیس دوباره اضافه نمی‌شود."));
      else {const submit=button(state.busy?"در حال ثبت…":"ثبت ۱ امتیاز مثبت این کیس",async()=>{
        if(state.busy)return;const s=state;s.busy=true;render(false);
        try{const b=await api("complete",{caseId:c.id,lens:s.lens,decision:s.decision,revision:s.revision});seen=new Set(b.cases||[]);if(!seen.has(c.id))throw Error("unavailable");s.status="امتیاز ثبت شد.";}
        catch{s.status="ثبت امتیاز تأیید نشد. اینترنت را بررسی کنید و دوباره بزنید.";}
        finally{s.busy=false;if(isHere())render(false);}
      },"lab-primary");submit.disabled=state.busy;pane.append(submit);}
    }else pane.append(make("p","نمای تمرین: امتیاز فقط برای دانشجوی واردشده ثبت می‌شود."));
    if(state.status){const p=make("p",state.status);p.setAttribute("role","status");pane.append(p);}
    pane.append(button("امتحان یک نظریهٔ دیگر",()=>{state=fresh(c.id);render(true);}));
  }
  if(state.view<4)pane.append(button("بازگشت یک گام",()=>next(state.view-1)));
 }
 rubric(pane,c);el.append(pane);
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
function render(focus){
 if(!root||!root.isConnected)return;
 const all=data(),wrap=make("div","","lab-wrapper"),header=make("header","","lab-hero"),heading=make("h1","آزمایشگاه رفتار سازمانی");heading.tabIndex=-1;
 header.append(make("span","تمرین و تصمیم","lab-pill"),heading,make("p","یک مبحث را انتخاب کنید. در کیس‌های انگیزش، نظریهٔ شما مسیر شواهد را عوض می‌کند."));
 if(canEarn())header.append(make("p",hydrated?F.format(seen.size)+" امتیاز مثبت ثبت‌شده · هر کیس فقط یک‌بار":totalStatus||"در حال دریافت امتیازها…","lab-score"));
 if(totalStatus&&canEarn())header.append(button("تلاش دوباره",refresh));
 wrap.append(header);
 const pick=make("section","","lab-card lab-selector"), label=make("label","مبحث"),sel=make("select");sel.id="lab-topic";
 all.groups.forEach(g=>{const o=make("option",g[1]);o.value=g[0];sel.append(o)});sel.value=groupId;sel.onchange=()=>{groupId=sel.value;subId="";state=fresh(null);render(false);root.querySelector("#lab-topic")?.focus();};label.append(sel);pick.append(label);
 const group=all.groups.find(g=>g[0]===groupId);
 const sub=make("select");sub.id="lab-subtopic";const l=make("label","زیرمبحث");l.append(sub);pick.append(l);
 const a=make("option","همهٔ زیرمبحث‌ها");a.value="";sub.append(a);
 group[2].forEach((entry,i)=>{const o=make("option",entry[0]);o.value=String(i);sub.append(o);});sub.value=subId;sub.onchange=()=>{subId=sub.value;render(false);root.querySelector("#lab-subtopic")?.focus();};
 wrap.append(pick);
 if(groupId==="motivation"){
   if(state.id!==null){wrap.append(button("← فهرست کیس‌ها",()=>{state=fresh(null);render(true);}));renderCase(wrap,caseBy(state.id));}
   else {
    const title=make("h2","کیس‌های انگیزش");title.tabIndex=-1;title.id="lab-case-heading";wrap.append(title);
    const cases=make("div","","lab-cases");all.cases.forEach(c=>{const b=button("",()=>{state=fresh(c.id);render(true);},"lab-case-link");b.append(make("strong",c.title),make("span",(c.id<50?"جلسهٔ ۴":"جلسهٔ ۵")+" · "+F.format(c.branches.length)+" مسیر علمی"+(seen.has(c.id)?" · ✓ تکمیل شده":"")));cases.append(b)});wrap.append(cases);
   }
 }else wrap.append(feedback("نقشهٔ درس","سرفصل‌های این مبحث در دسترس‌اند. کیس‌های امتیازدارِ فعلی در انگیزش‌اند."));
 const ref=make("details","","lab-card lab-reference");ref.open=subId!=="";ref.append(make("summary","مرور مفاهیم این مبحث"));
 const articles=subId===""?group[2]:[group[2][Number(subId)]];
 for(const [name,desc] of articles){
  if(Array.isArray(desc)){
    const section=make("details","","lab-topic-section");section.open=subId!=="";section.append(make("summary",name));
    for(const [term,definition] of desc)section.append(keyLine(term,definition));
    ref.append(section);
  }else ref.append(keyLine(name,desc));
 }
 wrap.append(ref);teacherPanel(wrap);root.replaceChildren(wrap);
 if(focus){const target=wrap.querySelector("#lab-case-heading")||heading;target.focus({preventScroll:true});target.scrollIntoView({block:"start"});}
}
window.ATU_OB_LAB={mount};
})();
