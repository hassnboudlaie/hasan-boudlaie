'use strict';
const zone='Asia/Tehran', key='hb.ceo.two-days.orders.v1';
const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:zone,calendar:'gregory',numberingSystem:'latn',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const dayLabel=new Intl.DateTimeFormat('fa-IR',{timeZone:'UTC',weekday:'long',day:'numeric',month:'long'});
const mine={
 expand:{name:'همین امروز تولید را بالا می‌برم',intro:'ظرفیت اضافه بگیرید تا کل سفارش این هفته تحویل شود؛ مواد و اضافه‌کاری را از همین حالا قطعی کنید.',story:'توزیع‌کننده، ۲۴۰ دستگاه از سفارش خود را لغو کرده است. دیروز برای تحویل کامل، تولید را بالا بردید. ۱۸۰ دستگاه اضافه حالا در انبار است و سررسید پرداخت مواد ۱۰ روز دیگر است.',fact:'موجودی اضافه قطعی است. قیمت و ظرفیت فروش جایگزین هنوز قطعی نیست.',prompt:'هم موجودی دارید، هم فشار نقدینگی. امروز چه چیزی را مجاز می‌کنید؟',options:[
 ['یک فروش آزمایشی به بازار جایگزین','تخفیف را فقط برای بخشی از موجودی و با کف قیمت روشن مجاز کنید.','پیش از فروش کل موجودی، می‌فهمید کدام مشتری واقعاً خریدار است. تا آن زمان پول در انبار می‌ماند.','امروز از مالی کف قیمت نقدی بگیرید و از فروش بخواهید تا فردا دو پیشنهاد مکتوب ارائه کند.'],
 ['آزاد کردن سریع پول','کل موجودی اضافه را با تخفیف محدود زمانی عرضه کنید.','در صورت استقبال، پول زودتر آزاد می‌شود؛ ولی تخفیف گسترده ممکن است قیمت مرجع مشتریان بعدی را پایین بیاورد.','پیش از اعلام تخفیف، از مالی بخواهید ارزش نقد شدن زودتر را با هزینهٔ تخفیف مقایسه کند.']]},
 stagger:{name:'تحویل را مرحله‌بندی می‌کنم',intro:'ظرفیت عادی را به سفارش‌های قطعی بدهید و برای حجم اضافه تا تأیید کتبی هزینه نکنید.',story:'توزیع‌کننده، ۲۴۰ دستگاه از سفارش خود را لغو کرده است. چون تولید را مرحله‌بندی کردید، موجودی اضافه ندارید. اما مشتری کلیدی برای ۸۰ دستگاهی که هنوز در صف تولید است پیام داده: اگر تا پنج‌شنبه نرسد، سفارش بعدی را به رقیب می‌دهد.',fact:'پنجرهٔ تحویل مشتری کوتاه است؛ ظرفیت تولید عادی تا شنبه خالی نمی‌شود.',prompt:'وقتی موجودی اضافه ندارید، رابطه با مشتری کلیدی را چطور حفظ می‌کنید؟',options:[
 ['یک نوبت محدود تولید فوری','هزینهٔ نوبت کوتاه را فقط برای همین ۸۰ دستگاه تصویب کنید.','اگر تحویل را تأیید کنید، احتمال حفظ سفارش بعدی بیشتر می‌شود؛ هزینهٔ اضافه و فشار بر تیم بالا می‌رود.','قبل از تصویب، از عملیات ظرفیت واقعی و از مشتری تأیید کتبی حجم و زمان تحویل بگیرید.'],
 ['توافق تازه برای تحویل','با مشتری دربارهٔ تحویل بخشی تا پنج‌شنبه و تاریخ قطعی باقی‌مانده توافق کنید.','هزینه و فشار تولید محدود می‌ماند؛ اما پذیرش پیشنهاد به نیاز واقعی مشتری بستگی دارد.','همین امروز از مشتری بپرسید حداقل چند دستگاه برای ادامهٔ کارش لازم است و تعهد جدید را مکتوب کنید.']]}
};
const scene=document.querySelector('#scene'), controls=document.querySelector('#controls'), note=document.querySelector('#storage');
let real={}, preview=null, confirming=false, broken=false;
function local(d=new Date()){
 const p=Object.fromEntries(fmt.formatToParts(d).map(x=>[x.type,x.value]));
 return {date:p.year+'-'+p.month+'-'+p.day,clock:p.hour+':'+p.minute};
}
function due(date){
 const d=new Date(date+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+1);return d.toISOString().slice(0,10);
}
function openNow(s){const c=local(), until=due(s.on);return c.date>until||c.date===until&&c.clock>='07:00';}
function valid(s){return s&&Object.hasOwn(mine,s.choice)&&/^\d{4}-\d{2}-\d{2}$/.test(s.on)&&!Number.isNaN(Date.parse(s.on))&&(s.repair===undefined||s.repair===0||s.repair===1);}
function storageError(){broken=true;note.hidden=false;document.querySelector('#privacy').textContent='تصمیم‌های این نوبت ارسال نمی‌شوند. ذخیرهٔ این مرورگر در دسترس نیست.';}
function read(){
 try{const x=localStorage.getItem(key);if(!x)return {};
 const s=JSON.parse(x);return valid(s)?s:{};}catch(e){if(!(e instanceof SyntaxError))storageError();return {};}
}
function save(){try{if(Object.hasOwn(real,'choice'))localStorage.setItem(key,JSON.stringify(real));else localStorage.removeItem(key);}catch{storageError();}}
function elem(P,tag,text,klass){const e=document.createElement(tag);if(text)e.textContent=text;if(klass)e.className=klass;P.append(e);return e}
function btn(P,title,fn,opts={}){const b=elem(P,'button',null,opts.primary?'primary':'');b.type='button'; if(opts.help){elem(b,'strong',title);elem(b,'small',opts.help);}else b.textContent=title;b.addEventListener('click',fn);return b;}
function evidence(title,summary){const box=elem(scene,'div',null,'evidence');elem(box,'strong',title);elem(box,'span',summary);}
function start(label,title){
 scene.replaceChildren();
 elem(scene,'p',(preview?'پیش‌نمایش مسیر · ':'')+label,'eyebrow');
 const h=elem(scene,'h1',title);h.id='heading';h.tabIndex=-1;
 controls.replaceChildren();controls.hidden=false;
 return h;
}
function render(focus=false){
 const s=preview??real;
 document.querySelector('#opening-source').hidden=s.repair!==undefined;
 const wait=s.choice&&!preview&&!openNow(s)&&s.repair===undefined;
 let h;
 if(!s.choice){
  h=start('روز اول از دو · ۲ دقیقه','سفارش‌هایی که روی کاغذ قطعی‌اند');
  elem(scene,'p','دوشنبه در «پارس‌پویه»، یک تولیدکنندهٔ فرضی تجهیزات صنعتی، فروش از رشد ناگهانی سفارش‌ها خبر می‌دهد. عملیات می‌گوید با اضافه‌کاری می‌تواند کل حجم را این هفته تحویل دهد.');
  evidence('آنچه امروز می‌دانید','توزیع‌کنندهٔ اصلی ۲۴۰ دستگاه خواسته، اما اجازهٔ خرید نهایی هنوز نیامده. یک مشتری کلیدی هم منتظر ۸۰ دستگاه قطعی است.');
  elem(scene,'h2','به عملیات چه دستوری می‌دهید؟');
  const box=elem(scene,'div',null,'choices');
  for(const [k,v] of Object.entries(mine))btn(box,v.name,()=>{
   const state={choice:k,on:local().date};
   if(preview)preview=state;else{real=state;save();}render(true);
  },{help:v.intro});
 }else if(wait){
  h=start(broken?'روز اول از دو · تصمیم موقت در این صفحه':'روز اول از دو · تصمیم ثبت شد','صبح بعد خبر تازه‌ای می‌رسد');
  evidence('تصمیم شما',mine[s.choice].name);
  elem(scene,'p','روز دوم '+dayLabel.format(new Date(due(s.on)+'T12:00:00Z'))+' ساعت ۷ صبح به وقت تهران باز می‌شود. خبر فردا با توجه به همین انتخاب روایت می‌شود.');
 }else{
  const c=mine[s.choice], done=s.repair!==undefined;
  h=start(done?'روز دوم از دو · پایان پرونده':'روز دوم از دو · ۳ دقیقه',done?'تصمیم دوم، چه چیزی را عوض کرد؟':'لغو سفارش؛ تصمیم بعدی شما چیست؟');
  if(!done){
   elem(scene,'p',c.story);
   evidence('شاهد امروز',c.fact);
   elem(scene,'h2',c.prompt);
   const box=elem(scene,'div',null,'choices');
   c.options.forEach((op,i)=>btn(box,op[0],()=>{s.repair=i;if(!preview)save();render(true);},{help:op[1]}));
  }else{
   const op=c.options[s.repair];
   elem(scene,'h2','جمع‌بندی دو تصمیم');
   evidence('روز اول',c.name);
   evidence('روز دوم',op[0]);
   elem(scene,'h2','تحلیل تصمیم');elem(scene,'p',op[2]);
   elem(scene,'h2','درس مدیریتی');elem(scene,'p','به‌جای اینکه فقط برای حجم بالاتر آماده شوید، از قبل روشن کنید کدام تعهد مشتری به شما اجازه می‌دهد هزینهٔ برگشت‌ناپذیر کنید. فرض‌های این پرونده پیش‌بینی قطعی نتیجهٔ واقعی نیستند.');
   evidence('اقدام برای جلسهٔ امروز',op[3]);
   evidence('سنجه و زمان بازبینی',s.choice==='expand'?'فردا مالی و فروش، وجه نقد قابل‌وصول و موجودی فروش‌نرفته را با کف قیمت مصوب مقایسه کنند.':'پیش از پنج‌شنبه، عملیات و فروش تعداد قطعی قابل‌تحویل و زمان تحویل تأییدشدهٔ مشتری را بررسی کنند.');
   const source=elem(scene,'details');elem(source,'summary','منبع و حدود کاربرد');elem(source,'p','بازی زنجیرهٔ تأمین MIT نوسان سفارش و اثر تصمیم‌های محلی بر موجودی را نشان می‌دهد. سناریو، اعداد و اقدام‌های این پرونده تألیفی‌اند.');const link=elem(source,'a','MIT · The Beer Distribution Game');link.href='https://web.mit.edu/jsterman/www/SDG/beergame.html';link.target='_blank';link.rel='noopener';
   if(!preview){const dash=elem(scene,'a','مرور سوابق در مسیر رشد من ←','dashboard-link');dash.href='../dashboard/';}
   if(preview)btn(scene,'مسیر دیگر را امتحان کن',()=>{preview={};render(true);},{primary:true});
  }
 }
 if(preview)btn(controls,'خروج از پیش‌نمایش',()=>{preview=null;render(true);});
 else{
  btn(controls,'پیش‌نمایش مسیر بدون انتظار',()=>{preview={};confirming=false;render(true);});
  if(real.choice){
   if(confirming){
    const confirm=btn(controls,'بله، همین پرونده را از اول شروع کن',()=>{real={};confirming=false;save();render(true);});confirm.focus();
    btn(controls,'انصراف',()=>{confirming=false;render(true);});
   }else btn(controls,'شروع دوبارهٔ این پرونده',()=>{confirming=true;render();});
  }
 }
 if(focus)h.focus();
}
real=read();render();
function refresh(){if(preview||confirming||!real.choice||real.repair!==undefined||broken)return;if(openNow(real)&&scene.querySelector('h1')?.textContent==='صبح بعد خبر تازه‌ای می‌رسد')render();}
document.addEventListener('visibilitychange',refresh);window.addEventListener('focus',refresh);setInterval(refresh,15000);
