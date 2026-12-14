'use strict';
const factoryEvidence=[
 {name:'دفتر شیفت',first:'دو توقف در دفتر شیفت ثبت شده که در گزارش مدیر نیست. مسئول خط می‌گوید «شاید تعمیر برنامه‌ریزی‌شده بوده.»',gap:'دفتر، اختلاف را نشان می‌دهد. هنوز نمی‌دانید کارکنان برای گزارش آن چه هزینه‌ای می‌دهند.',check:'ثبت دستگاه را با مجوز تعمیر تطبیق دهد',limit:'اگر مجوز تعمیر پیدا نشد، تأیید آمار را معلق کنیم.'},
 {name:'گفت‌وگو با مهندسان',first:'دو مهندس می‌گویند بعد از گزارش خرابی، شیفتشان عوض شد. مدیر می‌گوید «برنامه از قبل بسته شده بود.»',gap:'روایت دو مهندس جدی است. ترتیب زمانی به‌تنهایی تلافی را ثابت نمی‌کند.',check:'تاریخ تصویب شیفت را با زمان ثبت خرابی تطبیق دهد',limit:'اگر برنامه بعد از گزارش تغییر کرده، دلیل تغییر را مستقل بررسی کنیم.'}
];
const factoryActions=['تمدید مشروط برای سه ماه','سرپرست مستقل تا پایان بررسی'];
function factoryQuestion(){
 const unit=['گزارش عملکرد','توقف خط','شکایت مشتری','مرجوعی کالا'][state.industry]||'گزارش عملکرد';
 return ['آخرین بار که دربارهٔ «'+unit+'» خبر بد شنیدم، واکنش من گفتن خبر بعدی را آسان‌تر کرد یا سخت‌تر؟','برای «'+unit+'» چه کسی مستقل از مدیرِ دریافت‌کنندهٔ پاداش، عدد را تأیید می‌کند؟','اگر همکارم به آمار «'+unit+'» اعتراض کند، بیرون از تیم من چه کسی صدایش را می‌شنود؟'][state.role];
}
function factoryLesson(){
 const d=info('درس و منبع · امنیت روانی','در تیمی که بیان اشتباه هزینهٔ شخصی دارد، افت گزارش خطا می‌تواند نشانهٔ سکوت باشد. تعداد گزارش‌ها را کنار یک دادهٔ مستقل مثل ثبت دستگاه بخوانید.');
 const p=document.createElement('p');p.textContent='ایمی ادموندسون در مطالعهٔ ۵۱ تیم، میان امنیت روانی و رفتارهای یادگیری رابطه یافت. از این رابطه نمی‌توان دربارهٔ تقصیر مدیر این داستان حکم داد. اعداد و پیامدها فرضی‌اند.';
 const a=document.createElement('a');a.href='https://doi.org/10.2307/2666999';a.target='_blank';a.rel='noopener';a.textContent='Amy Edmondson · Psychological Safety and Learning Behavior in Work Teams · ASQ · 1999';d.append(p,a);
}
function factoryText(x){
 return factoryEvidence[x.e].name+' ← '+factoryActions[x.i]+' · '+num(x.h)+' ساعت برای بررسی';
}
function dueFactory(){
 const r=ledger.behavior;
 return r?.follow&&r.follow.date<today()&&r.follow.answer==null;
}
function factory(c,resume=true){
 const r=ledger.behavior??={};
 function show(step,title,msg){
 page(c,step,title,msg);$('topic').textContent='رهبری · روایت فرضی · '+['انتخاب شاهد','پیشنهاد به هیئت‌مدیره','نتیجهٔ تصمیم'][step-1];
 }
 function start(){
 delete r.draft;writeLedger();
 show(1,'قرارداد مدیر کارخانه را تمدید می‌کنید؟','۸:۲۰ صبح. سه مهندس استعفا داده‌اند. هر سه از یک نفر شاکی‌اند؛ مدیری که سود کارخانه را بالا برده. رئیس هیئت‌مدیره می‌پرسد «هنوز پای تمدیدش هستید؟»');
 const stats=block('','stats');stats.innerHTML='<span>سود عملیاتی سالانه<b>۳۸٪ رشد</b></span><span>گزارش خطا در یک سال<b>۶۴٪ کاهش</b></span>';
 block('تا جلسه فقط یک ساعت دارید. اول سراغ کدام شاهد می‌روید؟','prompt');
 ['دفتر شیفت را با گزارش مدیر مقایسه می‌کنم','جداگانه با مهندسان صحبت می‌کنم'].forEach((v,e)=>button(v,()=>review({e,h:48})).classList.add('proof'));
 info('دو عدد دیگر از پرونده','طی یک سال نرخ خروج نیروهای کلیدی از ۴٪ به ۱۹٪ رسیده. ۱۱ شکایت باز مانده است. کاهش تعداد گزارش‌ها را نمی‌توان معادل کاهش خطا گرفت.');
 factoryLesson();
 if(r.last)button('مرور نتیجهٔ قبلی',()=>r.last.e!=null?result(r.last):summary(c),'quiet');
 }
 function review(x){
 r.draft=x;writeLedger();
 const f=factoryEvidence[x.e];
 show(2,f.name+' چه چیزی را روشن کرد؟',f.first);
 block('فردا ساعت ۹ مشتری اصلی برای تمدید قرارداد می‌آید. چه کسی کارخانه را اداره کند؟','prompt');
 const opts=factoryActions.map((s,i)=>button(s,()=>{x.i=i;paint()}));
 const label=block('','strong'),slider=document.createElement('input');Object.assign(slider,{type:'range',min:24,max:72,step:24,value:x.h,id:'hours'});slider.setAttribute('aria-label','مهلت بررسی مستقل به ساعت');$('body').append(slider);
 const hint=block('','hint');
 const submit=button('ثبت پیشنهاد من',()=>{
 if(x.i==null)return;
 const item={...x,n:x.i?3:1,date:today()};
 if(r.last)r.before=r.last;
 r.last=item;r.status=0;delete r.pending;delete r.draft;
 r.paths=[...new Set([...(r.paths||[]),x.i])];
 if(!r.follow||r.follow.answer!=null||r.follow.date===today())r.follow={...item};
 writeLedger();dashboard();result(item);
 },'primary');
 function paint(){
 opts.forEach((v,i)=>v.setAttribute('aria-pressed',String(x.i===i)));
 label.textContent='مهلت بررسی مستقل · '+num(x.h)+' ساعت';
 hint.textContent={24:'فقط یک منبع را تا جلسهٔ مشتری می‌سنجید.',48:'هر دو منبع بررسی می‌شوند. مشتری پیش از گزارش نهایی می‌آید.',72:'مدیر هم فرصت پاسخ مکتوب دارد. تیم سه روز منتظر نتیجه می‌ماند.'}[x.h];
 submit.disabled=x.i==null;writeLedger();
 }
 slider.oninput=()=>{x.h=+slider.value;paint()};paint();
 button('شاهد دیگری را بررسی کنم',start,'quiet');
 }
 function reflect(x){
 const box=block('','box');
 const q=document.createElement('b');q.textContent=x.e?'کدام شاهد فرض تلافی را ضعیف‌تر می‌کند؟':'کدام شاهد فرض پنهان‌کاری را ضعیف‌تر می‌کند؟';box.append(q);
 const choices=x.e?['رضایت بیشتر کارکنان در نظرسنجی سالانه','نسخهٔ زمان‌دار برنامهٔ شیفت پیش از گزارش']:['مجوز تعمیر ثبت‌شده پیش از توقف','افزایش سود در همان ماه'];
 function learn(){
 const p=document.createElement('p');p.textContent='✦ سنجش شواهد · '+(x.e?'زمان ثبت برنامه مستقیماً ادعای تلافی را می‌آزماید. رضایت کلی، تجربهٔ دو نفر را رد نمی‌کند.':'مجوز قبلی توضیحی قابل بررسی برای توقف است. سود بیشتر دربارهٔ علت حذف آن چیزی نمی‌گوید.');box.replaceChildren(p);
 }
 if(x.checked)return learn();
 const feedback=document.createElement('p');
 choices.forEach((v,i)=>box.append(button(v,()=>{
 if(i!==x.e){feedback.textContent='این شاخص کلی است. کدام سند ترتیب رویدادها را روشن می‌کند؟';return}
 x.checked=true;writeLedger();dashboard();learn();
 })));box.append(feedback);
 }
 function result(x){
 const f=factoryEvidence[x.e];
 show(3,x.i?'سرپرست فردا پشت میز می‌نشیند':'مدیر می‌ماند، با اختیار محدود',x.i?'بررسی از مدیر قبلی مستقل شد. مشتری می‌پرسد «تعهد تحویل را چه کسی امضا می‌کند؟»':'تیم تحویل تغییر نکرد. تأیید آمار به حسابرسی منتقل شد. یک مهندس هنوز نگران تغییر شیفت است.');
 block(factoryText(x),'eyebrow');block(f.gap,'lesson');
 const note='حسابرسی داخلی ظرف '+num(x.h)+' ساعت '+f.check+'. '+(x.i?'اختیار امضای سرپرست را پیش از جلسه مکتوب کنیم.':'تغییر شیفت گزارش‌دهندگان را به بازبینی مستقل بسپاریم.');
 block(note,'gold');block(x.h===24?'گزارش اول مقدماتی است. قبل از رأی قطعی، شاهد دوم و پاسخ مدیر را هم بشنوید.':x.h===48?'برای مشتری تعهد موقت بدهید و پیش از جمع‌بندی، پاسخ مدیر را بخواهید.':'زمان اعلام نتیجه را همین امروز با تیم و مشتری توافق کنید.','hint');
 block('برای جلسهٔ امروز','strong');const q=factoryQuestion();block(q,'prompt');
 button('کپی پرسش و اقدام',async ev=>{try{await navigator.clipboard.writeText(q+'\n'+note);ev.target.textContent='کپی شد'}catch{block(q+' '+note,'gold')}},'primary');
 reflect(x);factoryLesson();
 if(r.before?.e!=null)info('مقایسه با پیشنهاد قبلی',factoryText(r.before)+' — اکنون '+factoryText(x));
 const select=document.createElement('select');select.setAttribute('aria-label','پیگیری در سازمان');titles.forEach(t=>select.add(new Option(t,t)));select.selectedIndex=r.status||0;select.onchange=()=>{r.status=select.selectedIndex;writeLedger();dashboard()};$('body').append(select);
 if(r.follow)block(r.follow.answer!=null?'پیامد را بررسی کردید.':dueFactory()?'ادامهٔ پرونده آماده است.':'صبح بعد در همین مرورگر · '+(x.i?'مشتری امضای چه کسی را می‌پذیرد؟':'مهندس مستعفی حاضر است حرف بزند؟'),'gold');
 button('پیشنهاد دیگری را امتحان کنم',start,'again');
 if(r.follow?.answer!=null)button('مرور صبح دوم',later,'quiet');
 if(order().filter(k=>ledger[k.id]?.last).length>=3)button('گزارش رشد من',()=>{$('panel').showModal();$('member').open=true;$('member').scrollIntoView()},'quiet');
 }
 function later(){
 const x=r.follow,f=factoryEvidence[x.e];
 show(2,x.i?'«فقط با مدیر قبلی امضا می‌کنم»':'«اسمم به مدیر می‌رسد؟»',x.i?'۸:۰۵ صبح. مشتری اصلی اختیار سرپرست را نپذیرفته. تا جلسه کمتر از یک ساعت مانده.':'۸:۰۵ صبح. مهندس مستعفی حاضر است توضیح بدهد. می‌خواهد بداند چه کسی به حرف‌هایش دسترسی دارد.');
 $('topic').textContent='صبح دوم · پیامد تصمیم شما';
 block(factoryText(x),'eyebrow');
 block((x.h===24?'نتیجهٔ مقدماتی رسید. ':x.h===48?'بررسی دو منبع ادامه دارد. ':'هنوز منتظر پاسخ کتبی مدیر هستید. ')+(x.e?'تاریخ ثبت برنامهٔ شیفت با نسخهٔ چاپی متفاوت است.':'برای یکی از دو توقف مجوز تعمیر پیدا شد.'),'gold');
 const choices=x.i?['مصوبهٔ اختیار سرپرست را به مشتری نشان می‌دهم','خودم این قرارداد را امضا می‌کنم']:['مصاحبه را به بازرس مستقل می‌سپارم','خودم حدود محرمانگی را توضیح می‌دهم و می‌شنوم'];
 if(x.answer==null)choices.forEach((v,i)=>button(v,()=>{x.answer=i;writeLedger();later()}));
 else{
 block(choices[x.answer],'strong');
 block((x.i?['اختیار سرپرست را تثبیت کردید. برای احتمال تأخیر مشتری، زمان پاسخ تعیین کنید.','مذاکره جلو می‌رود. برای جلوگیری از وابستگی، امضای خود را به همین قرارداد محدود کنید.']:['فشار مستقیم کمتر می‌شود. زمان و شیوهٔ پاسخ به مهندس را هم مشخص کنید.','دسترسی مستقیم اعتماد می‌سازد. برای اینکه خودتان تنها مرجع قضاوت نشوید، بررسی را مستقل نگه دارید.'])[x.answer],'lesson');
 block(f.limit,'gold');button('مرور تصمیم اول',()=>result(r.last),'quiet');
 }
 if(x.answer!=null)button('شروع دوبارهٔ پرونده',start,'quiet');
 button('رفتن به تمرین امروز',()=>openCase(daily()===c?order()[(order().indexOf(c)+1)%cases.length]:daily()),'again');
 }
 if(resume&&dueFactory())return later();
 if(resume&&r.draft)return review(r.draft);
 if(resume&&r.last?.e!=null&&r.follow?.answer!=null&&r.follow.date<today())return later();
 if(resume&&r.last?.e!=null&&r.last.date===today())return result(r.last);
 start();
}
