'use strict';
const by=id=>document.getElementById(id),fa=n=>new Intl.NumberFormat('fa-IR').format(n),now=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tehran'}).format(new Date());
let storageOK=true;function read(key){try{const v=JSON.parse(localStorage.getItem(key)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{};}catch{storageOK=false;return {}}}
const flight=read('hb-ceo-flight-v1'),twoDays=read('hb.ceo.two-days.orders.v1'),brief=read('hb-brief-practice-v1');
const progress=read('hb-ceo-daily-progress-v1'),ledger=read('hb-board-v1'),growthProfile=read('hb-growth-1'),actionKey='hb-ceo-missions-v1',actions=read(actionKey),noteKey='hb-ceo-mission-notes-v1',missionNotes=read(noteKey);
const areas=[['strategy','استراتژی'],['behavior','رفتار سازمانی'],['sales','فروش'],['production','تولید'],['marketing','بازاریابی'],['hr','منابع انسانی'],['structure','ساختار سازمانی'],['culture','فرهنگ سازمانی']];
const dateOK=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&s<=now();
function el(tag,text,cls){const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e}
function add(parent,...nodes){parent.append(...nodes)}
const records=d=>{const key=d.revision?d.id+'@'+d.revision:String(d.id),r=progress[key];if(!r||!Number.isInteger(r.choice)||!d.options[r.choice]||!dateOK(r.on))return null;const date=d.quick&&d.id!==2?r.completedOn:r.on;return dateOK(date)?{d,r,date}:null};
function priorDay(date){const d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-1);return d.toISOString().slice(0,10)}
function supplementary(){
 const validChoice=['expand','stagger'].includes(twoDays.choice)&&dateOK(twoDays.on);
 const done=validChoice&&[0,1].includes(twoDays.repair); // preview never writes this key
 const cutoff=Date.parse(now())-7*86400000;
 const recent=Object.entries(brief).filter(([date,value])=>dateOK(date)&&Date.parse(date)>cutoff&&value&&typeof value==='object');
 const pricing=recent.filter(([,v])=>v.pricing&&Number.isFinite(v.pricing.total)&&v.pricing.total>0&&Number.isInteger(v.pricing.count)&&v.pricing.count>0&&Number.isFinite(v.pricing.discount)&&v.pricing.discount>0).length;
 const funding=recent.filter(([,v])=>v.funding&&Number.isInteger(v.funding.pct)&&v.funding.pct>=0&&v.funding.pct<=30&&typeof v.funding.deferred==='boolean').length;
 for(const [title,href,status] of [['پروندهٔ دو روزه · لغو سفارش','../two-days/',done?'هر دو تصمیم ثبت شده':validChoice?'تصمیم اول ثبت شده؛ روز دوم را در پرونده بررسی کنید':'شروع نشده'],['مذاکره و نقدینگی','../brief/',fa(pricing)+' روز قیمت‌گذاری · '+fa(funding)+' روز شرط تأمین مالی در هفت روز اخیر']]){const e=el('div',null,'entry'),a=el('a',title);a.href=href;add(e,a,el('span',status));add(by('other-practice'),e)}
}
function render(days){supplementary();by('status').textContent=storageOK?'داده‌های ثبت‌شده در این دستگاه':'برخی داده‌ها خوانده نشدند؛ سوابق موجود دست‌نخورده‌اند.';
 const tehranHour=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Tehran',hour:'2-digit',hourCycle:'h23'}).format(new Date()));const available=days.filter(d=>dateOK(d.date)&&(d.date<now()||d.id===1||tehranHour>=7));const complete=available.map(records).filter(Boolean);const dates=new Set(complete.map(r=>r.date));let streak=0,pivot=dates.has(now())?now():priorDay(now());while(dates.has(pivot)){streak++;pivot=priorDay(pivot)}
 const timeline=[];let day=now();for(let i=0;i<7;i++){timeline.unshift({day,count:complete.filter(r=>r.date===day).length});day=priorDay(day)}
 const scale=Math.max(1,...timeline.map(x=>x.count));
 for(const row of timeline){const box=el('div',null,'activity-row'),date=el('span',new Intl.DateTimeFormat('fa-IR',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'}).format(new Date(row.day+'T12:00:00Z'))),bar=el('progress');bar.max=scale;bar.value=row.count;bar.setAttribute('aria-label',date.textContent+'، '+fa(row.count)+' پرونده کامل');add(box,date,bar,el('b',fa(row.count)));add(by('activity-chart'),box)}
 if(!timeline.some(r=>r.count))add(by('activity-chart'),el('p','هنوز در این بازه پرونده‌ای کامل نشده است.','note'));
 const trained=areas.filter(([k])=>ledger[k]?.last&&typeof ledger[k].last==='object');const xp=complete.reduce((n,{d,r})=>{const outcome=Array.isArray(d.game?.moves)&&window.CeoDecisionRoom?.evaluate(d,r.game);return n+10+d.options[r.choice].grade+(outcome&&outcome.total>=d.game.badge.threshold?5:0)},0);
 for(const [n,label] of [[complete.length+' از '+available.length,'پرونده‌های روزانه تکمیل‌شده'],[streak,'روز متوالی'],[xp,'امتیاز تجربهٔ پرونده‌های کامل'],[trained.length+' از '+areas.length,'حوزه‌های مسیر رشد']]){const e=el('div',null,'metric');add(e,el('b',typeof n==='number'?fa(n):n.replace(/\d+/g,x=>fa(+x))),el('span',label));add(by('stats'),e)}
 // Continue a real incomplete start first; otherwise select the newest released exercise or an uncovered area.
 const unfinished=available.filter(d=>!records(d)).slice().reverse();const resume=unfinished.find(d=>{const k=d.revision?d.id+'@'+d.revision:String(d.id),r=progress[k];return !!r&&Number.isInteger(r.choice)&&!!d.options[r.choice]});
 const first=resume||unfinished[0];let suggestion,reason;
 const preference=areas.find(([k])=>k===growthProfile.focus);
 const focusIndex=preference?areas.indexOf(preference):0;
 const priorityOrder=areas.slice(focusIndex).concat(areas.slice(0,focusIndex));
 const uncovered=priorityOrder.find(([k])=>!trained.some(([t])=>t===k));
 const growthChoice=uncovered||preference;
 const growthReason=growthChoice&&preference&&growthChoice[0]===preference[0]?'مطابق اولویت فعلی مسیر رشد.':preference?'گام بعدی در حوزه‌های باقی‌مانده از اولویت مسیر شما.':'این حوزه هنوز در سابقهٔ مسیر رشد ثبت نشده است.';
 if(first){suggestion=el('a',first.title);suggestion.href='../?day='+first.id;reason=resume?'ادامهٔ تصمیمی که شروع کرده‌اید.':'آخرین پروندهٔ منتشرشده‌ای که هنوز کامل نکرده‌اید.';}
 else{if(uncovered){suggestion=el('a','تمرین '+uncovered[1]);suggestion.href='../growth/?case='+uncovered[0];reason=growthReason;}else{suggestion=el('a','مرور اقدام‌ها در سازمان');suggestion.href='#missions-section';reason='همهٔ پرونده‌ها و حوزه‌های فعلی ثبت شده‌اند؛ نتیجهٔ اقدام را مرور کنید.';}}
 add(by('next-step'),el('b','گام بعدی پیشنهادی'),suggestion,el('small',reason));
 if(first&&growthChoice){const link=el('a','تمرین '+growthChoice[1]);link.href='../growth/?case='+growthChoice[0];add(by('growth-step'),el('b','مسیر رشد'),link,el('small',growthReason));by('growth-step').hidden=false;}
 for(const [key,name] of areas){const row=el('div',null,'coverage-row'),done=trained.some(([k])=>k===key),bar=el('progress');bar.max=1;bar.value=Number(done);bar.setAttribute('aria-label',name);const link=el('a',name);link.href='../growth/?case='+key;add(row,link,bar,el('span',done?'تمرین شد':'باقی'));add(by('coverage'),row)}
 const flown=dateOK(flight.warehouse?.completedOn)&&flight.warehouse?.version===1;by('flight-progress').textContent=flown?'تمرین رخداد انبار: تکمیل ثبت‌شده در این دستگاه':'تمرین رخداد انبار: هنوز تکمیل ثبت نشده است.';
 const badges=[['مدیریت رخداد',flown,'ثبت تکمیل شبیه‌ساز پرواز'],['آغاز حرفه‌ای',complete.length>=1,'یک پرونده روزانه کامل'],['تداوم تصمیم',streak>=3,'سه روز متوالی'],['دید چندبعدی',trained.length===areas.length,'تمرین هر هشت حوزه'],['پیگیری نتیجه',trained.some(([key])=>ledger[key].status===2),'نتیجهٔ ثبت‌شده در مسیر رشد']];
 for(const [title,won,desc] of badges){const e=el('div',null,'badge'+(won?'':' locked'));add(e,el('b',title+' · '+(won?'کسب شد':'در مسیر')),el('p',desc));add(by('badges'),e)}
 const missionId=d=>d.revision?d.id+'@'+d.revision:String(d.id);
 const noteValid=item=>item&&typeof item.text==='string'&&item.text.length<=500&&dateOK(item.on);
 const doneIds=new Set(complete.map(({d})=>d.id));
 const priorNotes=available.filter(d=>!doneIds.has(d.id)&&noteValid(missionNotes[missionId(d)]));
 if(!complete.length&&!priorNotes.length)add(by('missions'),el('p','بعد از نخستین پرونده کامل، اقدام پیشنهادی همان پرونده اینجا نمایش داده می‌شود.'));
 for(const d of [...complete.map(({d})=>d),...priorNotes].sort((a,b)=>b.id-a.id)){
  const card=el('div',null,'mission'),label=el('label',d.title+' — '+d.takeaway),select=el('select');select.setAttribute('aria-label','وضعیت اقدام: '+d.title);
  for(const [v,t] of [['pending','هنوز اقدام نکرده‌ام'],['planned','در برنامه جلسه گذاشتم'],['reviewed','نتیجه را بررسی کردم']]){const o=el('option',t);o.value=v;select.append(o)}
  const k=d.revision?d.id+'@'+d.revision:String(d.id);select.value=['pending','planned','reviewed'].includes(actions[k])?actions[k]:'pending';select.onchange=()=>{actions[k]=select.value;try{localStorage.setItem(actionKey,JSON.stringify(actions));}catch{by('status').textContent='ذخیره ممکن نشد؛ وضعیت این جلسه موقت است.'}};
  if(doneIds.has(d.id)){add(label,select);add(card,label)}else add(card,el('p',d.title+' — یادداشت قبلی مستقل از پیشرفت باقی مانده است.','note'));
  const details=el('details',null,'mission-note'),summary=el('summary','یادداشت پیگیری خودم'),hint=el('small','اختیاری؛ جدا از امتیاز، فقط در همین مرورگر. اطلاعات محرمانه وارد نکنید.'),noteLabel=el('label','چه اقدامی انجام شد و چه نتیجه‌ای بررسی شد؟'),textarea=el('textarea'),controls=el('div',null,'mission-controls'),save=el('button','ذخیره یادداشت'),clear=el('button','حذف یادداشت'),feedback=el('p',null,'note');
  textarea.id='mission-note-'+String(d.id);textarea.rows=3;textarea.maxLength=500;textarea.placeholder='اقدام، مشاهده یا گام بعد';noteLabel.htmlFor=textarea.id;save.type=clear.type='button';feedback.setAttribute('role','status');
  const valid=noteValid;
  const update=()=>{const item=missionNotes[k];textarea.value=valid(item)?item.text:'';summary.textContent=valid(item)?'یادداشت پیگیری ثبت‌شده':'افزودن یادداشت پیگیری';clear.hidden=!valid(item)};
  function write(entry){try{const all=JSON.parse(localStorage.getItem(noteKey)||'{}');if(!all||typeof all!=='object'||Array.isArray(all))throw Error('invalid');if(entry)all[k]=entry;else delete all[k];localStorage.setItem(noteKey,JSON.stringify(all));if(entry)missionNotes[k]=entry;else delete missionNotes[k];update();feedback.textContent=entry?'یادداشت شخصی در این مرورگر ذخیره شد.':'یادداشت حذف شد.';}catch{feedback.textContent='ذخیره انجام نشد؛ یادداشت قبلی تغییری نکرده است.'}}
  save.onclick=()=>{const text=textarea.value.trim();if(!text){feedback.textContent='ابتدا یادداشت را بنویسید.';return}write({text,on:now()})};
  clear.onclick=()=>{if(window.confirm('یادداشت پیگیری این پرونده حذف شود؟'))write(null)};
  add(controls,save,clear);add(details,summary,hint,noteLabel,textarea,controls,feedback);add(card,details);add(by('missions'),card);update();
 }
 for(const d of available.slice().reverse()){const rec=records(d),e=el('div',null,'entry'),a=el('a',d.title);a.href='../?day='+d.id;add(e,a,el('span',rec?'تکمیل‌شده · '+fa(d.options[rec.r.choice].grade)+' امتیاز تصمیم نخست': 'در انتظار تکمیل'));add(by('history'),e)}
}
fetch('../days.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('load');return r.json()}).then(render).catch(()=>by('status').textContent='بارگیری پرونده‌ها ممکن نشد. صفحه را دوباره بارگیری کنید؛ سوابق تغییری نکرده‌اند.').finally(()=>window.hbReady?.());