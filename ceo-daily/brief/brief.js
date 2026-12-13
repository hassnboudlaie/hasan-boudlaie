'use strict';
const by = id => document.getElementById(id);
const fmt = n => n.toLocaleString('fa-IR',{maximumFractionDigits:5});
const defaultInputs = [100000,75000,1000];
let inputs = defaultInputs;
const fields = [...document.querySelectorAll('form input')];
const key = 'hb-morning-sales-v1';
const today = () => new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tehran'}).format(new Date());
function read(){
  try {return JSON.parse(localStorage.getItem(key)) || {};} catch {return {};}
}
function store(records){
  try {localStorage.setItem(key,JSON.stringify(records));return true;}
  catch {by('status').textContent='ذخیره در این مرورگر ممکن نشد.';return false;}
}
function historyView(){
  const records = read();
  const log = by('log');
  const pending = by('pending');
  pending.replaceChildren();
  pending.hidden=true;
  const recent = Object.keys(records).filter(date=>date<=today() && Date.parse(today())-Date.parse(date)<7*86400000).sort().reverse();
  log.textContent=recent.length?'':'پس از ثبت اولین پیگیری، تصمیم‌ها اینجا دیده می‌شوند.';
  for(const date of recent){
    const row=document.createElement('p');
    const record=records[date];
    row.textContent=new Date(date+'T12:00Z').toLocaleDateString('fa-IR')+' · '+(record.result||'باز')+' · '+record.text;
    const remove=document.createElement('button');
    remove.textContent='حذف';
    remove.onclick=()=>{const all=read();delete all[date];if(store(all))historyView();};
    row.append(' ',remove);
    log.append(row);
    if(date===today() || record.result || !pending.hidden) continue;
    pending.hidden=false;
    const question=document.createElement('p');
    question.textContent='شرط شما پذیرفته شد؟ '+record.text;
    pending.append(question);
    for(const result of ['پذیرفته شد','نیاز به مذاکره','سفارش لغو شد']){
      const button=document.createElement('button');
      button.textContent=result;
      button.onclick=()=>{
        const all=read();
        if(all[date])all[date].result=result;
        if(store(all))historyView();
      };
      pending.append(button);
    }
  }
  by('save').textContent=records[today()]?'جایگزینی پیگیری امروز':'پیگیری فردا';
}
const cash=n=>fmt(n)+' تومان';
const money=n=>Math.abs(n)>=1e6 && Number.isInteger(n/10)?fmt(n/1e6)+' میلیون تومان':cash(n);
let best=-1;
function calculate(){
  const [price,cost,qty]=inputs;
  const unit=inputs===defaultInputs?'جعبه':'واحد';
  const discount=Number(by('discount').value);
  const count=Number(by('growth').value);
  // Integer hundredths of a toman, scaled by 200 for half-percent steps.
  const P=BigInt(Math.round(price*100)), C=BigInt(Math.round(cost*100));
  const base=(P-C)*200n*BigInt(qty);
  const net=P*BigInt(200-discount*2);
  const margin=net-C*200n;
  const current=margin*BigInt(count);
  const required=margin>0n?(base+margin-1n)/margin:null;
  const limit=Math.min(25,Number(((P-C)*200n*BigInt(count)-base)/(P*BigInt(count)))/2);
  const ok=current>=base;
  const delta=Number(current-base)/20000;
  const sale=cash(Number(net)/20000);
  const volume=fmt(count)+' '+unit;
  by('rate').textContent=fmt(discount)+'٪';
  by('volume').textContent=volume;
  by('growth').setAttribute('aria-valuetext',volume);
  by('discount').setAttribute('aria-valuetext',by('rate').textContent);
  const effect=by('effect');
  effect.classList.toggle('good',ok);
  if(ok && count<=Math.round(qty*1.3))best=Math.max(best,discount);
  const badge=ok && discount>0 && discount===limit?'🏅 بیشترین تخفیف مجاز روی اسلایدر':ok?'✅ هدف حفظ شد':'';
  const hint=margin<=0n?'ماندهٔ هر واحد صفر یا منفی است. تخفیف را کم کنید.':!ok?
    'با این تخفیف حداقل '+fmt(required)+' '+unit+' لازم است.':
    count>Math.round(qty*1.3)?'تعداد بیشتر را با مشتری قطعی کنید.':discount<limit?'هنوز جا برای تخفیف دارید.':'';
  effect.innerHTML='<b>ماندهٔ شما‌ · '+money(Number(current)/20000)+'</b><div class="track"><i style="width:'+Math.min(100,Math.max(0,Number(current)/Number(base)*100))+'%"></i></div>'+
    (delta===0?'برابر با قبل':money(Math.abs(delta))+(ok?' بیشتر':' کمتر')+' از قبل')+
    '<small>هر '+unit+' با تخفیف '+sale+'</small><small>'+badge+' '+hint+'</small>'+
    (best>0?'<small>⭐ بهترین تخفیف شما تا سقف '+fmt(Math.round(qty*1.3))+' '+unit+' · '+fmt(best)+'٪</small>':'');
  const restore=discount===limit;
  by('adjust').textContent=restore?'↺ بازگشت به درخواست مشتری':'سقف تخفیف را برای '+volume+' پیدا کن';
  by('adjust').onclick=()=>{
    by('discount').value=restore?10:limit;
    if(restore)by('growth').value=Math.round(qty*1.3);
    calculate();
  };
  by('message').value=(inputs===defaultInputs?'جعبهٔ هدیه | ':'')+
    (ok?'برای '+volume+'، تخفیف '+fmt(discount)+'٪ یعنی هر '+unit+' '+sale+' قابل بررسی است.':
    'برای '+volume+'، به‌جای '+fmt(discount)+'٪، تخفیف '+fmt(limit)+'٪ پیشنهاد دهید (هر '+unit+' '+cash(Number(P*BigInt(200-limit*2))/20000)+'). '+
    (required?'برای تخفیف درخواستی حداقل '+fmt(required)+' '+unit+' لازم داریم.':'با تخفیف درخواستی هزینهٔ متغیر به‌زحمت پوشش داده می‌شود یا کسری داریم.'))+
    ' پیش از تأیید، ظرفیت تحویل، هزینهٔ اضافه‌کاری و موعد وصول را بررسی کنید.';
  by('memo').hidden=true;
  by('status').textContent='';
}
function apply(values){
  inputs=values;
  best=-1;
  const [price,cost,qty]=values;
  const demo=values===defaultInputs;
  const unit=demo?'جعبه':'واحد';
  fields.forEach((f,i)=>f.value=values[i]);
  by('source').textContent=demo?'صبح مدیرعامل　·　روایت فرضی　·　۱ دقیقه':'محاسبه با اعداد شما';
  by('headline').textContent=demo?'۱٬۳۰۰ جعبهٔ هدیه، با ۱۰٪ تخفیف؟':'چه تخفیفی به مشتری بدهیم؟';
  by('story').textContent=demo?'ساعت ۸:۴۰ است. فروشگاه زنجیره‌ای هر ماه ۱٬۰۰۰ جعبه از شما می‌خرد. خرید این ماه را تا ساعت ۹ قطعی می‌کند.':'سفارش قبلی '+fmt(qty)+' واحد بوده است. تعداد و تخفیف پیشنهادی را تنظیم کنید.';
  by('basis').textContent='هر '+unit+' را '+cash(price)+' می‌فروشید. '+(demo?'مقوا و چاپ':'هزینهٔ متغیر هر واحد')+' '+cash(cost)+' تمام می‌شود. از هر '+unit+' '+cash(Math.round((price-cost)*100)/100)+' برای هزینه‌های ثابت و سود می‌ماند.';
  by('goal').textContent='🎯 چقدر تخفیف می‌دهید تا مثل قبل حداقل '+money(Math.round((price-cost)*100)*qty/100)+' بماند؟';
  Object.assign(by('growth'),{min:qty,max:qty*2,step:1,value:Math.round(qty*1.3)});
  by('discount').value=10;
  by('custom').open=false;
  by('error').textContent='';
  calculate();
}
function parse(value){
  const normalized=value.trim().replace(/[۰-۹٠-٩]/g,d=>String(d.charCodeAt(0)%16)).replace(/٫/g,'.');
  return /^(?:\d+|\d{1,3}(?:[,٬]\d{3})+)(?:\.\d{1,2})?$/.test(normalized)?Number(normalized.replace(/[,٬]/g,'')):NaN;
}
document.querySelector('form').onsubmit=event=>{
  event.preventDefault();
  const [price,cost,qty]=fields.map(field=>parse(field.value));
  if(!(price>cost && price<=1e12 && cost>=0 && Number.isInteger(qty) && qty>=1 && qty<=1e8)){
    by('error').textContent='قیمت باید بالاتر از هزینه باشد. تعداد را عدد صحیح مثبت و مبالغ را با حداکثر دو رقم اعشار وارد کنید.';
    return;
  }
  apply([price,cost,qty]);
};
by('reset').onclick=()=>{by('discount').value=10;by('growth').value=30;apply(defaultInputs);};
for(const id of ['discount','growth'])by(id).oninput=calculate;
by('prepare').onclick=()=>{
  by('memo').hidden=false;
  by('lesson').textContent=inputs===defaultInputs?'در درخواست اولیه، فروش ۱۷٪ بیشتر می‌شود اما مانده ۲۲٪ کم می‌شود. چون روی هزار جعبهٔ قبلی هم تخفیف می‌دهید. اگر مشتری نپذیرفت، تخفیف را فقط برای ۳۰۰ جعبهٔ اضافه پیشنهاد کنید.':'پیش از تأیید، هزینهٔ تخفیف روی خرید قبلی را با ماندهٔ حاصل از فروش اضافه مقایسه کنید.';
  by('memo').querySelector('h2').focus();
  by('memo').scrollIntoView({block:'nearest'});
};
by('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(by('message').value);by('status').textContent='کپی شد.';}
  catch{by('message').select();by('status').textContent='متن انتخاب شد. کپی را بزنید.';}
};
by('save').onclick=()=>{
  const text=by('message').value.trim();
  if(!text)return;
  const records=read();
  records[today()]={text};
  if(store(records)){historyView();by('status').textContent='برای پیگیری ثبت شد.';}
};
apply(defaultInputs);
historyView();
