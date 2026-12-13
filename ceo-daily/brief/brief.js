'use strict';
const by = id => document.getElementById(id);
const fmt = n => n.toLocaleString('fa-IR',{maximumFractionDigits:2});
const defaultInputs = [100,75,1000];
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
function calculate(){
  const [price,cost,qty]=inputs;
  const discount=Number(by('discount').value);
  const growth=Number(by('growth').value);
  const count=Math.round(qty*(100+growth)/100);
  const newPrice=price*(100-discount)/100;
  const base=(price-cost)*qty;
  const margin=newPrice-cost;
  const current=margin*count;
  const change=(current-base)*100/base;
  const sales=(newPrice*count/(price*qty)-1)*100;
  const required=margin>0 ? Math.ceil(base/margin-1e-9) : Infinity;
  const direction=n=>Math.abs(n)<1e-8?'بدون تغییر':fmt(Math.abs(n))+'٪ '+(n>0?'رشد':'افت');
  by('rate').textContent=fmt(discount)+'٪';
  by('volume').textContent=fmt(growth)+'٪';
  by('effect').classList.toggle('good',count>=required);
  const condition=margin<=0?'هر واحد حاشیهٔ صفر یا منفی دارد. قیمت را بازبینی کنید.':
    'حداقل سفارش برای حفظ حاشیهٔ کل · '+fmt(required)+' واحد';
  by('effect').innerHTML='<b>درآمد · '+direction(sales)+'</b><br>حاشیهٔ مشارکت کل · '+direction(change)+'<br><small>'+condition+'</small>';
  by('message').value=margin<=0?'با این هزینه، تخفیف '+fmt(discount)+'٪ قابل تأیید نیست. لطفاً قیمت تازه پیشنهاد دهید.':
    'برای تخفیف '+fmt(discount)+'٪، حداقل '+fmt(required)+' واحد سفارش قطعی لازم داریم. برآورد فعلی '+fmt(count)+' واحد است. '+(count<required?'لطفاً پیش از تأیید، برای '+fmt(required-count)+' واحد بیشتر یا تخفیف کمتر مذاکره کنید.':'قبل از امضا، ظرفیت تحویل و موعد وصول را تأیید کنید.');
  by('memo').hidden=true;
  by('status').textContent='';
}
function apply(values){
  inputs=values;
  ['price','cost','qty'].forEach((id,i)=>{by(id).textContent=fmt(values[i]);fields[i].value=values[i];});
  by('source').textContent=values===defaultInputs?'مثال فرضی':'اعداد شما';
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
