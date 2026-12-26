'use strict';
const app = document.querySelector('article');
const fa = n => n.toLocaleString('fa-IR');
const versions = {A:'دوراهی', B:'تخصیص تیم‌ها', C:'تماس صبحگاهی'};
const ratings = ['سادگی','لذت','یادگیری','تمایل به بازگشت'];
const key = 'hb-pilot-v2';
let scores = {};
let local = true;
try { scores = JSON.parse(localStorage.getItem(key)) || {}; } catch { local = false; }
function save() {
  try { localStorage.setItem(key,JSON.stringify(scores)); local=true; } catch { local = false; }
  showStorageWarning();
}
function showStorageWarning(){const old=app.querySelector('.save-warning');if(local){old?.remove();return}if(old)return;const s=app.querySelector('section');if(!s)return;const p=document.createElement('p');p.className='save-warning note';p.setAttribute('role','status');p.textContent='ذخیرهٔ مرورگر در دسترس نیست؛ ارزیابی فقط در همین صفحه می‌ماند.';s.prepend(p);}
let version, started, firstCall;
function render(html) {
  app.innerHTML = html;
  showStorageWarning();
  window.scrollTo(0,0);
  app.focus({preventScroll:true});
}
function action(text, fn, parent=app.querySelector('section'), primary=false) {
  const button = document.createElement('button');
  button.textContent = text;
  button.onclick = fn;
  if (primary) button.className = 'primary';
  parent.append(button);
  return button;
}
function cover(title) {
  return '<header><small>۸:۱۰ صبح　·　شرکت خدمات صنعتی</small><h1>'+title+'</h1></header>';
}
function review() {
  render(cover('دو تماس، شش تیم')+'<section><p>یک پرونده را از سه مسیر تجربه کنید. کدام را فردا دوباره باز می‌کنید؟</p>'+
    Object.entries(versions).map(([id,name])=>'<a class="link" href="#'+id+'"><b>'+id+'</b>'+name+(scores[id]?'　✓':'')+'</a>').join('')+
    '<div id="results"></div><p class="muted" id="storage"></p></section>');
  if (Object.keys(scores).length) {
    const rows = ['تا تصمیم اول','تا پایان',...ratings].map((label,i)=>'<tr><td>'+label+'</td>'+Object.keys(versions).map(id=>{
      const value = scores[id]?.[i===0 ? 'seconds' : i===1 ? 'complete' : i-1];
      return '<td>'+(Number.isFinite(value)?fa(value)+(i>1?'':' ث'):'—')+'</td>';
    }).join('')+'</tr>');
    document.querySelector('#results').innerHTML='<h2>زمان و ارزیابی من</h2><table><tr><th></th><th>A</th><th>B</th><th>C</th></tr>'+rows.join('')+'</table>';
    const clear=action('پاک‌کردن ارزیابی من',()=>{if(clear.dataset.confirm==='yes'){scores={};save();review();return;}clear.dataset.confirm='yes';clear.textContent='تأیید پاک‌کردن ارزیابی‌ها';const cancel=action('انصراف',()=>{clear.dataset.confirm='';clear.textContent='پاک‌کردن ارزیابی من';cancel.remove();},document.querySelector('#results'));},document.querySelector('#results'));
  }
  document.querySelector('#storage').textContent=local?'زمان و نظر شما فقط در همین مرورگر می‌ماند.':'ذخیرهٔ مرورگر در دسترس نیست.';
}
const brief='فولاد و دارو هر کدام برای راه‌اندازی خط چهار تیم می‌خواهند. شما شش تیم دارید.';
function dilemma() {
  render(cover('«قول کدام مشتری را نگه داریم؟»')+'<section><p>'+brief+'</p><p>تأخیر در فولاد ۹۰۰ میلیون جریمه دارد. قرارداد دارو بدون جریمه است، اما فردا تمدید می‌شود.</p><h2>چهار تیم اول کجا بروند؟</h2></section>');
  action('فولاد؛ جریمه را حذف می‌کنم',()=>finish(4));
  action('دارو؛ فرصت تمدید را حفظ می‌کنم',()=>finish(2));
}
function board() {
  render('<section><small>۸:۱۰　·　اعزام امروز</small><h1>شش تیم برای دو کارخانه</h1><p>هر خط با چهار تیم راه می‌افتد. تأخیر فولاد ۹۰۰ میلیون جریمه دارد. قرارداد دارو فردا تمدید می‌شود.</p><div class="board"><div class="row"><strong style="color:#e8bc78" id="steel"></strong><strong style="color:#7cd3c6" id="drug"></strong></div><div class="slots" aria-hidden="true"></div><input aria-label="تعداد تیم‌های فولاد" type="range" min="2" max="4" value="3"><div class="row" id="shift"></div></div><p id="impact" aria-live="polite"></p></section>');
  const slider=app.querySelector('input');
  const strip=app.querySelector('#shift');
  const more=action('＋',()=>{slider.stepUp();update();},strip);
  more.setAttribute('aria-label','یک تیم بیشتر برای فولاد');
  strip.insertAdjacentHTML('beforeend','<small>جابه‌جایی یک تیم</small>');
  const less=action('−',()=>{slider.stepDown();update();},strip);
  less.setAttribute('aria-label','یک تیم کمتر برای فولاد');
  function update(){
    const n=Number(slider.value);
    app.querySelector('#steel').textContent='فولاد · '+fa(n);
    app.querySelector('#drug').textContent='دارو · '+fa(6-n);
    app.querySelector('.slots').innerHTML='<i class="second"></i>'.repeat(6-n)+'<i></i>'.repeat(n);
    app.querySelector('#impact').textContent=n===3?'هر دو خط یک تیم کم دارند. اعزام پیمانکار به دو محل ۱۲۰ میلیون اضافه دارد.':n===4?'فولاد آماده است. دارو دو تیم کم دارد.':'دارو آماده است. فولاد دو تیم کم دارد.';
    more.disabled=n===4;
    less.disabled=n===2;
  }
  slider.oninput=update;
  update();
  action('تأیید اعزام',()=>finish(Number(slider.value)),undefined,true);
}
function calls(){
  render('<div class="call"><div class="avatar">ن‌ر</div><small>۸:۱۰ · تماس ورودی</small><h1>نسترن رضایی</h1>مدیر عملیات</div><section><p>دو مشتری هم‌زمان منتظر اعزام‌اند.</p></section>');
  action('پاسخ به تماس',()=>{
    render('<section><small>۸:۱۰ · مدیر عملیات</small><p class="bubble">«شش تیم دارم. فولاد و دارو هر کدام چهار تیم می‌خواهند. به هر دو قول امروز را داده‌ایم.»</p><h2>تا اعزام فقط یک تماس دارید. با چه کسی؟</h2></section>');
    action('مالی · نرخ پیمانکار را قطعی کنید',()=>message(true));
    action('فروش · برای تمدید مهلت بگیرید',()=>message(false));
  },undefined,true);
}
function message(finance){
  firstCall = finance ? 'finance' : 'sales';
  const messages=['مالی · تأخیر فولاد ۹۰۰ میلیون جریمه دارد.','فروش · قرارداد دارو فردا تمدید می‌شود. تأخیر جریمه ندارد.'];
  if(finance) messages[0]+=' نرخ دو تیم بیرونی را ۵۰ میلیون کمتر قطعی کردم.';
  else {
    messages[1]='فروش · دارو به شرط اعزام حداقل سه تیم، تا ظهر مهلت داد. جلسهٔ تمدید برقرار می‌ماند.';
    messages.reverse();
  }
  render('<section><small>۸:۱۲ · پیام‌های تازه</small><p class="bubble">'+messages[0]+'</p><p class="bubble">'+messages[1]+'</p><h2>عملیات منتظر دستور شماست.</h2></section>');
  action('چهار تیم فولاد، دو تیم دارو',()=>finish(4));
  action('چهار تیم دارو، دو تیم فولاد',()=>finish(2));
  action('سه تیم برای هر کدام',()=>finish(3));
}
function finish(n) {
  if(!scores[version]?.complete) {
    scores[version]={seconds:Math.max(1,Math.round((performance.now()-started)/1000))};
    save();
  }
  const short=n===4?'دارو':n===2?'فولاد':'هر دو کارخانه';
  const deal = terms(n);
  const report = n===4 ? 'فولاد آماده است. دارو دو تیم کم دارد.' :
    n===2 ? 'دارو آماده است. فولاد دو تیم کم دارد.' : 'هر کارخانه یک تیم کم دارد.';
  render('<section><small>۸:۲۵ · گزارش عملیات</small><h2>'+report+'</h2><p>'+deal.risk+'</p><div class="note">دو تیم بیرونی تا ساعت ۹ می‌رسند. '+deal.quote+'</div><h2>برای '+short+' چه می‌کنید؟</h2></section>');
  action('اعزام دو تیم · '+fa(deal.price)+' میلیون',()=>result(n,true));
  action('حفظ برنامهٔ فعلی',()=>result(n,false));
}
function terms(n){
  const split = n === 3;
  const discount = firstCall === 'finance' ? 50 : 0;
  const extended = firstCall === 'sales' && split;
  const risk = (n < 4 ? 'فولاد تا ساعت ۹ فرصت داده. بعد از آن ۹۰۰ میلیون جریمه دارید. ' : 'جریمهٔ فولاد منتفی است. ') +
    (n === 2 ? 'جلسهٔ تمدید دارو برقرار است.' : extended ? 'دارو تا ظهر مهلت داده است.' : 'تأخیر دارو جلسهٔ تمدید را معلق می‌کند.');
  const quote = 'نرخ پایه ۳۰۰ میلیون' + (split ? '، اعزام به دو محل ۱۲۰ میلیون بیشتر' : '') +
    (discount ? '، تخفیف مالی ۵۰ میلیون' : '') + '.';
  return {price:300+(split ? 120 : 0)-discount, extended, risk, quote};
}
function result(n,hire){
  const deal=terms(n);
  const penalty=n===4 ? 0 : 900;
  const cost=hire ? deal.price : penalty;
  const lines=hire ? 'هر دو خط فعال شدند.' : n===4 ? 'فقط فولاد فعال شد.' : n===2 ? 'فقط دارو فعال شد.' : 'هر دو خط متوقف ماندند.';
  const renewal=hire || n===2 ? 'جلسهٔ تمدید دارو برقرار است.' : deal.extended ? 'برای حفظ جلسهٔ تمدید تا ظهر فرصت دارید.' : 'جلسهٔ تمدید دارو معلق شد.';
  const insight = n===4 ? 'آیا حفظ فرصت تمدید دارو برایتان '+fa(deal.price)+' میلیون می‌ارزد؟' :
    'اعزام بیرونی هزینهٔ مستقیم را '+fa(penalty-deal.price)+' میلیون کاهش می‌دهد.';
  render('<section><small>۹:۰۰ · فولاد '+fa(n)+' تیم، دارو '+fa(6-n)+' تیم داخلی</small><strong class="big">'+fa(cost)+' میلیون هزینهٔ مستقیم</strong><p>'+lines+' '+renewal+'</p><div class="note">'+insight+'</div><h2>جمع‌بندی تصمیم</h2><p>اعزام داخلی: فولاد '+fa(n)+' و دارو '+fa(6-n)+' تیم؛ '+(hire?'اعزام دو تیم بیرونی تصویب شد.':'اعزام بیرونی تصویب نشد.')+'</p><h2>درس مدیریتی و اقدام</h2><p>جریمهٔ قطعی را جدا از ارزش احتمالی تمدید بسنجید. مدیر عملیات و فروش تا ساعت ۹، ظرفیت واقعی و مهلت مکتوب هر مشتری را تطبیق دهند؛ هزینه و احتمال تمدید را پیش از تصمیم بعدی جداگانه گزارش کنند.</p><details><summary>منبع و حدود کاربرد</summary><p>این سناریو و مبلغ‌ها فرضی‌اند. منبع مفهومی دربارهٔ تخصیص دشوار منابع در سطح مدیرعامل:</p><a href="https://www.mckinsey.com/capabilities/strategy-and-corporate-finance/our-insights/the-six-strategy-roles-a-ceo-must-not-delegate" target="_blank" rel="noopener">McKinsey · The six strategy roles a CEO must not delegate</a></details><div id="actions"></div><details><summary>ارزیابی این تجربه از ۵</summary><div id="feedback"></div></details><a href="#review">دیدن هر سه نسخه ←</a></section>');
  if (!scores[version].complete) {
    scores[version].complete=Math.max(1,Math.round((performance.now()-started)/1000));
    save();
  }
  const controls=app.querySelector('#actions');
  action('تغییر تصمیم آخر',()=>finish(n),controls);
  action('از ابتدا',start,controls);
  const feedback=app.querySelector('#feedback');
  ratings.forEach((name,i)=>{
    const row=document.createElement('div');
    row.className='rating';
    feedback.append(name,row);
    for(let value=1;value<=5;value++){
      const control=action(fa(value),()=>{
        scores[version][i+1]=value;
        save();
        for(const item of row.children)item.setAttribute('aria-pressed',String(item===control));
      },row);
      control.setAttribute('aria-pressed',String(scores[version][i+1]===value));
      control.setAttribute('aria-label',name+' '+fa(value)+' از ۵');
    }
  });
}
function start(){
  version=location.hash.slice(1);
  firstCall = null;
  started=performance.now();
  const routes={A:dilemma,B:board,C:calls};
  if(Object.hasOwn(routes,version)) routes[version]();
  else review();
}
window.addEventListener('hashchange',start);
start();
