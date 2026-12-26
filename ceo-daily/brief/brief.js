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
  if(recent.length){
    const closed=recent.filter(d=>records[d].result);
    log.textContent=fmt(recent.length)+' پیگیری ‌· '+fmt(closed.filter(d=>records[d].result==='پذیرفته شد').length)+' پذیرش ‌· '+fmt(recent.length-closed.length)+' در انتظار نتیجه';
  }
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
let extra=false, draft=null;
by('all').onclick=()=>{extra=false;calculate()};
by('extra').onclick=()=>{extra=true;calculate()};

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
  const added=count-qty;
  if(!added) extra=false;
  by('extra').disabled=!added;
  by('extra').textContent=added?'فقط '+fmt(added)+' '+unit+' اضافه':'بدون خرید اضافه';
  by('extra').setAttribute('aria-pressed',String(extra));
  by('all').setAttribute('aria-pressed',String(!extra));
  const whole=margin*BigInt(count);
  const tier=base+margin*BigInt(added);
  const current=extra?tier:whole;
  const required=margin>0n?(base+margin-1n)/margin:null;
  const limit=Math.min(25,Number(extra?(P-C)*200n/P:((P-C)*200n*BigInt(added))/(P*BigInt(count)))/2);
  const ok=current>=base;
  const value=n=>money(Number(n)/20000);
  const sale=cash(Number(net)/20000);

  const rebate=(P*200n-net)*BigInt(extra?added:count);
  const volume=fmt(count)+' '+unit;
  by('rate').textContent=fmt(discount)+'٪';
  by('volume').textContent=volume;
  by('growth').setAttribute('aria-valuetext',volume);
  by('discount').setAttribute('aria-valuetext',by('rate').textContent);
  const effect=by('effect');
  effect.classList.toggle('good',ok);
  const badge=ok && rebate>0n?'🏅 تخفیف با حفظ مانده':'';
  const hint=margin<=0n?'ماندهٔ هر واحد تخفیف‌دار صفر یا منفی است.':!ok?
    'با این تخفیف حداقل '+fmt(required)+' '+unit+' لازم است.':'';
  effect.innerHTML='<b>برای شما '+value(current)+' می‌ماند</b><div class="track"><i style="width:'+Math.min(100,Math.max(0,Number(current)/Number(base)*100))+'%"></i></div>'+
    (current===base?'برابر با قبل':value(current>base?current-base:base-current)+(ok?' بیشتر':' کمتر')+' از قبل')+
    '<small>تخفیف مشتری‌ · '+value(rebate)+'</small><small>'+badge+' '+hint+'</small>';
  const restore=discount===limit || extra;
  by('adjust').textContent=restore?'↺ بازگشت به پیشنهاد اولیه':'محاسبهٔ سقف تخفیف روی کل سفارش';
  by('adjust').onclick=()=>{
    by('discount').value=restore?10:limit;
    if(restore){extra=false;by('growth').value=Math.round(qty*1.3)}
    calculate();
  };
  const proposal=extra?fmt(qty)+' '+unit+' با قیمت قبلی و '+fmt(added)+' '+unit+' اضافه با '+fmt(discount)+'٪ تخفیف، هر '+unit+' '+sale:
    volume+' با '+fmt(discount)+'٪ تخفیف، هر '+unit+' '+sale;
  by('message').value=(inputs===defaultInputs?'جعبهٔ هدیه | ':'')+
    (ok?'پیشنهاد ما برای این ماه، '+proposal+'. مبلغ کل '+value(current+C*200n*BigInt(count))+' است.':
    'پیشنهاد '+proposal+' را فعلاً تأیید نکنید. برای '+(extra?'خرید اضافه':volume)+' تا '+fmt(limit)+'٪ تخفیف پیشنهاد دهید.'+
    (required?' برای تخفیف درخواستی حداقل '+fmt(required)+' '+unit+' لازم داریم.':''))+
    ' پیش از تأیید، ظرفیت تحویل، هزینهٔ اضافه‌کاری و موعد وصول را بررسی کنید.';
  const compare=by('compare');
  compare.hidden=!added||!discount;
  compare.innerHTML='<small>همان تعداد، همان درصد تخفیف</small><div>مانده با تخفیف روی کل خرید ‌· '+value(whole)+'</div><div>مانده با تخفیف روی خرید اضافه ‌· '+value(tier)+'</div><button>تغییر به '+(extra?'تخفیف روی کل سفارش':'تخفیف فقط روی خرید اضافه')+'</button>';
  compare.querySelector('button').onclick=()=>{extra=!extra;calculate();by('prepare').click()};
  by('lesson').textContent=compare.hidden?'تعداد را بیشتر از خرید قبلی و تخفیف را بالاتر از صفر بگذارید تا دو پیشنهاد را مقایسه کنید.':
    'با محدود کردن تخفیف به خرید اضافه، '+value(tier-whole)+' بیشتر برای شما می‌ماند. مشتری هم به همین اندازه کمتر تخفیف می‌گیرد. در عوض چه امتیازی می‌توانید بدهید؟';
  draft=inputs===defaultInputs && ok && discount>0 ? {count,discount,extra,total:Number(current+C*200n*BigInt(count))/20000} : null;
  by('continueDeal').hidden=!draft;
  by('memo').hidden=true;
  by('status').textContent='';
}
function apply(values){
  inputs=values;
  extra=false;
  const [price,cost,qty]=values;
  const demo=values===defaultInputs;
  const unit=demo?'جعبه':'واحد';
  fields.forEach((f,i)=>f.value=values[i]);
  by('source').textContent=demo?'صبح مدیرعامل　·　۱ از ۲　·　روایت فرضی':'محاسبه با اعداد شما';
  by('headline').textContent=demo?'۱٬۳۰۰ جعبهٔ هدیه، با ۱۰٪ تخفیف؟':'چه تخفیفی به مشتری بدهیم؟';
  by('story').textContent=demo?'مدیر فروش می‌پرسد «فروشگاه این ماه به‌جای ۱٬۰۰۰ جعبه، ۱٬۳۰۰ تا می‌خرد. تخفیف را روی همه بدهم یا فقط روی ۳۰۰ تای اضافه؟»':'سفارش قبلی '+fmt(qty)+' واحد بوده است. تعداد و تخفیف پیشنهادی را تنظیم کنید.';
  by('basis').innerHTML='<small>هر '+unit+' به تومان، پیش از تخفیف</small><div class="grid">'+
    ['قیمت فروش',demo?'مقوا و چاپ':'هزینهٔ متغیر','مانده'].map((label,i)=>'<div>'+label+'<b>'+fmt([price,cost,Math.round((price-cost)*100)/100][i])+'</b></div>').join('')+'</div><small>مانده برای پوشش هزینه‌های ثابت و سود است.</small>';
  by('goal').textContent='🎯 به مشتری تخفیف بدهید و حداقل '+money(Math.round((price-cost)*100)*qty/100)+' نگه دارید.';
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
  if(draft) logPractice('pricing',draft);
  by('memo').hidden=false;
  if(inputs===defaultInputs && !draft && !by('lesson').textContent.includes('برای ادامه')) by('lesson').textContent+=' برای ادامه، تخفیفی انتخاب کنید که ماندهٔ قبلی را حفظ کند.';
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

// Keep simulation progress separate from real follow-ups. Never persist custom prices here.
const practiceKey='hb-brief-practice-v1';
let practice={};
try {practice=JSON.parse(localStorage.getItem(practiceKey)) || {}}catch{}
function showPractice(){
  const dates=Object.keys(practice).filter(d=>d<=today() && Date.parse(today())-Date.parse(d)<7*86400000).sort().reverse();
  const prices=dates.filter(d=>practice[d].pricing);
  const funds=dates.filter(d=>practice[d].funding);
  const last=prices[0];
  by('skills').textContent='تمرین شبیه‌سازی‌شده در ۷ روز اخیر · قیمت‌گذاری '+fmt(prices.length)+' روز، مدیریت نقدینگی '+fmt(funds.length)+' روز. '+(funds.length?'در جلسهٔ بعد بپرسید کدام پرداخت پیش از وصول پول مشتری سررسید می‌شود؟':prices.length?'قدم بعدی شما تعیین شرط شروع تولید است.':'');
  by('resume').hidden=!last || !by('funding').hidden;
  by('resume').onclick=()=>openFunding(practice[last].pricing);
}
function logPractice(skill,data){
  const day=today();
  practice[day]={...practice[day],[skill]:data};
  for(const d in practice)if(Date.parse(day)-Date.parse(d)>=7*86400000)delete practice[d];
  try{localStorage.setItem(practiceKey,JSON.stringify(practice))}catch{by('skills').textContent='ذخیرهٔ تمرین در این مرورگر ممکن نشد.';by('practice-warning').hidden=by('funding-warning').hidden=false;return}
  by('practice-warning').hidden=by('funding-warning').hidden=true;
  showPractice();
}
function openFunding(deal){
  const {count,total,discount,extra}=deal;
  by('pricing').hidden=by('math').hidden=by('resume').hidden=true;
  by('funding').hidden=false;
  by('order').textContent=fmt(count)+' جعبه با '+fmt(discount)+'٪ تخفیف روی '+(extra?'خرید اضافه':'کل سفارش')+'، جمعاً '+money(total)+'. فروشگاه حداکثر ۳۰٪ را امروز و بقیه را ۳۰ روز بعد می‌دهد.';
  const cost=count*75000;
  by('supplier').textContent='برای شروع، باید ۴۰٪ هزینهٔ تولید یعنی '+money(cost*4/10)+' بپردازید. 🎯 بدون برداشت از ذخیرهٔ شرکت، کمترین پیش‌پرداخت ممکن را پیدا کنید.';
  const advance=by('advance'), defer=by('defer');
  advance.value=20;
  defer.checked=false;
  function preview(){
    const pct=Number(advance.value);
    const due=cost*(defer.checked?3:4)/10;
    const paid=total*pct/100;
    const min=Math.ceil(due*100/total);
    const gap=paid-due;
    const box=by('cashResult');
    by('percent').textContent=fmt(pct)+'٪';
    advance.setAttribute('aria-valuetext',by('percent').textContent);
    box.classList.toggle('good',gap>=0);
    box.innerHTML='<small>دریافت امروز ‌· '+money(paid)+'</small><small>پرداخت امروز ‌· '+money(due)+'</small><b>'+(gap===0?'تراز دقیق':money(Math.abs(gap))+(gap<0?' کسری':' مازاد'))+'</b><small>'+
      (min>30?'حتی ۳۰٪ کافی نیست. مهلت پرداخت را تغییر دهید.':gap<0?'پیش‌پرداخت را بیشتر کنید یا مهلت بگیرید.':pct>min?'می‌توانید پیش‌پرداخت کمتری بخواهید.':'✅ حداقل درصد کامل برای این شرایط')+'</small>';
    by('review').hidden=true;
    by('confirmCash').disabled=gap<0;
    by('confirmCash').textContent=gap<0?'هنوز پول شروع تولید کافی نیست':'ثبت شرط شروع تولید';
    by('confirmCash').onclick=()=>{
      if(gap<0)return;
      logPractice('funding',{pct,deferred:defer.checked});
      by('review').hidden=false;
      by('award').textContent=pct===Math.ceil(cost*30/total)?'🏅 کمترین پیش‌پرداخت ممکن':'✅ هزینهٔ شروع پوشش داده شد';
      by('funding-summary').textContent='جمع‌بندی: '+fmt(discount)+'٪ تخفیف روی '+(extra?'خرید اضافه':'کل سفارش')+'؛ '+fmt(pct)+'٪ پیش‌پرداخت'+(defer.checked?' و تعویق ۱۰٪ هزینهٔ تولید':' بدون تعویق')+'؛ '+(gap===0?'تراز دقیق نقد شروع':money(gap)+' مازاد نقد شروع')+'.';
      by('insight').textContent='با مهلت تأمین‌کننده حداقل '+fmt(Math.ceil(cost*30/total))+'٪ و بدون مهلت '+fmt(Math.ceil(cost*40/total))+'٪ لازم است. مهلت پرداخت، هزینه را حذف نمی‌کند.';
      by('terms').value='برای سفارش '+fmt(count)+' جعبه به مبلغ '+money(total)+'، تولید فقط پس از وصول '+fmt(pct)+'٪ ('+money(paid)+')'+(defer.checked?' و تأیید کتبی تعویق '+money(cost/10)+' تا وصول ماندهٔ مشتری':'')+' شروع شود. ماندهٔ فاکتور، '+money(total-paid)+'، در ۳۰ روز تسویه شود.';
      by('copied').textContent='';
      by('award').focus();
    };
  }
  advance.oninput=defer.onchange=preview;
  preview();
  by('funding').querySelector('h1').focus();
  by('funding').scrollIntoView();
  by('back').onclick=()=>{
    by('funding').hidden=true;
    by('pricing').hidden=by('math').hidden=false;
    apply(defaultInputs);
    by('growth').value=count;
    by('discount').value=discount;
    restoreScope(deal.extra);
    showPractice();
    by('pricing').scrollIntoView();
  };
}
function restoreScope(scope){extra=scope;calculate()}
by('continueDeal').onclick=()=>{if(draft)openFunding(draft)};
by('copyTerms').onclick=async()=>{
  try{await navigator.clipboard.writeText(by('terms').value);by('copied').textContent='کپی شد.'}
  catch{by('terms').select();by('copied').textContent='متن انتخاب شد. کپی را بزنید.'}
};
showPractice();
