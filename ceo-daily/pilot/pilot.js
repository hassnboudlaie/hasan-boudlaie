'use strict';
const app = document.querySelector('article');
const fa = n => n.toLocaleString('fa-IR');
const versions = {A:'دوراهی', B:'تخصیص تیم‌ها', C:'تماس صبحگاهی'};
const ratings = ['سادگی','لذت','یادگیری','تمایل به بازگشت'];
const key = 'hb-pilot-v1';
let scores = {};
let local = true;
try { scores = JSON.parse(localStorage.getItem(key)) || {}; } catch { local = false; }
function save() {
  try { localStorage.setItem(key,JSON.stringify(scores)); } catch { local = false; }
}
let version, started;
function render(html) {
  app.innerHTML = html;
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
    const rows = ['زمان اولین نتیجه',...ratings].map((label,i)=>'<tr><td>'+label+'</td>'+Object.keys(versions).map(id=>{
      const value = scores[id]?.[i ? i : 'seconds'];
      return '<td>'+(Number.isFinite(value)?fa(value)+(i?'':' ث'):'—')+'</td>';
    }).join('')+'</tr>');
    document.querySelector('#results').innerHTML='<h2>ارزیابی من از ۵</h2><table><tr><th></th><th>A</th><th>B</th><th>C</th></tr>'+rows.join('')+'</table>';
    action('پاک‌کردن ارزیابی من',()=>{scores={};save();review();},document.querySelector('#results'));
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
    app.querySelector('#impact').textContent=n===3?'هر دو خط متوقف‌اند. به هر کدام یک تیم کم می‌رسد.':n===4?'فولاد آماده است. دارو دو تیم کم دارد.':'دارو آماده است. فولاد دو تیم کم دارد.';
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
    render('<section><small>۸:۱۰ · مدیر عملیات</small><p class="bubble">«شش تیم دارم. فولاد و دارو هر کدام چهار تیم می‌خواهند. به هر دو قول امروز را داده‌ایم.»</p><h2>اول از کدام مدیر می‌پرسید؟</h2></section>');
    action('مالی · هزینهٔ تأخیر چقدر است؟',()=>message(true));
    action('فروش · کدام قرارداد در خطر است؟',()=>message(false));
  },undefined,true);
}
function message(finance){
  const messages=['مالی · تأخیر فولاد ۹۰۰ میلیون جریمه دارد.','فروش · قرارداد دارو فردا تمدید می‌شود. تأخیر جریمه ندارد.'];
  if(!finance) messages.reverse();
  render('<section><small>۸:۱۲ · پیام‌های تازه</small><p class="bubble">'+messages[0]+'</p><p class="bubble">'+messages[1]+'</p><h2>عملیات منتظر دستور شماست.</h2></section>');
  action('چهار تیم فولاد، دو تیم دارو',()=>finish(4));
  action('چهار تیم دارو، دو تیم فولاد',()=>finish(2));
  action('سه تیم برای هر کدام',()=>finish(3));
}
function finish(n) {
  if(!scores[version]) {
    scores[version]={seconds:Math.max(1,Math.round((performance.now()-started)/1000))};
    save();
  }
  const short=n===4?'دارو':n===2?'فولاد':'هر دو کارخانه';
  const report=n===4?'فولاد راه افتاد. مدیر خرید دارو جلسهٔ تمدید را معلق کرد.':n===2?'دارو راه افتاد. فولاد اخطار جریمهٔ ۹۰۰ میلیونی فرستاد.':'هر دو خط متوقف ماندند. فولاد اخطار جریمه فرستاد و تمدید دارو معلق شد.';
  render('<section><small>۸:۲۵ · گزارش عملیات</small><h2>'+report+'</h2><div class="note">یک پیمانکار تأییدشده دو تیم آزاد دارد. هر تیم ۱۵۰ میلیون. با اعزام تا ساعت ۹ هنوز فرصت دارید.</div><h2>برای '+short+' چه می‌کنید؟</h2></section>');
  action('هر دو تیم را می‌گیرم · ۳۰۰ میلیون',()=>result(n,true));
  action('همین برنامه را ادامه می‌دهم',()=>result(n,false));
}
function result(n,hire){
  const cost=hire?300:n===4?0:900;
  const outcome=hire?'هر دو خط به‌موقع راه افتادند. جریمه‌ای در کار نیست و جلسهٔ تمدید برقرار است.':n===4?'فولاد به‌موقع تحویل گرفت. تمدید دارو هنوز معلق است.':n===2?'دارو به‌موقع تحویل گرفت. جریمهٔ فولاد قطعی شد.':'هر دو خط معطل ماندند و تمدید دارو معلق شد.';
  render('<section><small>۹:۰۰ · نتیجهٔ تصمیم</small><strong class="big">'+fa(cost)+' میلیون هزینهٔ مستقیم</strong><p>'+outcome+'</p><div class="note">'+(n===4?'حفظ فرصت تمدید چقدر می‌ارزد؟ اگر ارزش مورد انتظارش از ۳۰۰ میلیون بیشتر باشد، تأمین تیم بیرونی قابل دفاع است.':'با دو تیم بیرونی، هزینهٔ قطعی از ۹۰۰ به ۳۰۰ میلیون می‌رسد. اختیار خرید اضطراری تیم شما تا چه مبلغی است؟')+'</div><div id="actions"></div><details><summary>ارزیابی این تجربه</summary><div id="feedback"></div></details><a href="#review">دیدن هر سه نسخه ←</a></section>');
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
  started=performance.now();
  const routes={A:dilemma,B:board,C:calls};
  if(Object.hasOwn(routes,version)) routes[version]();
  else review();
}
window.addEventListener('hashchange',start);
start();
