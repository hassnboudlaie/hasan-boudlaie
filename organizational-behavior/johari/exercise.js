(()=>{'use strict';const $=id=>document.getElementById(id);
const q=[
['ناحیهٔ باز','Open','خودم می‌دانم؛ دیگران هم می‌دانند.','مدیر و تیم هر دو می‌دانند که او جلسات را منظم اداره می‌کند.','این نقطهٔ قوت را با رفتارهای مشخص حفظ کنید؛ از تیم بپرسید چه چیزی هنوز قابل بهبود است.'],
['ناحیهٔ کور','Blind','خودم نمی‌دانم؛ دیگران می‌دانند.','مدیر تصور می‌کند شنوندهٔ خوبی است، اما چند همکار می‌گویند مرتب صحبتشان را قطع می‌کند.','بازخورد مشخص و امن بگیرید: «در کدام جلسه و با چه پیامدی؟» سپس رفتار قابل مشاهده را آزمایش کنید.'],
['ناحیهٔ پنهان','Hidden','خودم می‌دانم؛ دیگران نمی‌دانند.','مدیر می‌داند برای تصمیم‌گیری به زمان بیشتری نیاز دارد، اما آن را به تیم نگفته است.','در صورت ضرورت کاری و با اختیار خودتان، نیاز یا محدودیت مرتبط را روشن کنید؛ حریم شخصی را حفظ کنید.'],
['ناحیهٔ ناشناخته','Unknown','نه خودم می‌دانم، نه دیگران.','مدیر هنوز تجربهٔ هدایت تیمی در بحران را نداشته و واکنش یا قابلیت او در این موقعیت آشکار نشده است.','یک تجربهٔ امن و کوچک، بازاندیشی و گفت‌وگو می‌تواند شناخت تازه ایجاد کند؛ از حدس‌زدن دربارهٔ ویژگی‌های ناشناخته پرهیز کنید.']];
const cases=[
['بازخورد در جلسه','سه همکار مستقل می‌گویند مدیر پیش از پایان صحبتشان پاسخ می‌دهد. خودش تا امروز متوجه این رفتار نبوده است.',['رد بازخورد چون قصد بدی نداشته است','درخواست نمونهٔ مشخص و تمرین شنیدن بدون قطع صحبت','درخواست افشای مسائل شخصی همکاران'],1,'این نمونه به ناحیهٔ کور نزدیک است؛ قصد خوب، اثر رفتار را نفی نمی‌کند.'],
['نیاز به آمادگی','مدیر می‌داند برای ارائهٔ دقیق به اطلاعات یک روز زودتر نیاز دارد، اما تیم از این نیاز خبر ندارد.',['اعلام محترمانهٔ نیاز کاری و توافق دربارهٔ زمان ارسال','سرزنش تیم به علت آماده نبودن','گفتن تمام مسائل خصوصی به تیم'],0,'خودافشایی محدود و داوطلبانهٔ نیاز کاری می‌تواند ناحیهٔ باز را گسترش دهد.'],
['مسئولیت تازه','کارشناس و مدیر هیچ تجربه‌ای از توانایی او در هدایت یک جلسهٔ پیچیده ندارند.',['نتیجه‌گیری قطعی که او رهبر خوبی نیست','انتخاب بر اساس یک برداشت شخصی','سپردن یک جلسهٔ کوچک با حمایت و گفت‌وگوی پس از آن'],2,'توانایی ناشناخته را با تجربهٔ کنترل‌شده کشف کنید؛ نبود شاهد، اثبات ضعف نیست.'],
['تقویت نقطهٔ قوت','اعضای تیم و مدیر می‌دانند که مدیر تصمیم‌ها را شفاف توضیح می‌دهد.',['حفظ رفتار و بازبینی اینکه توضیح‌ها برای همه قابل فهم هستند','فرض اینکه دیگر هیچ بازخوردی لازم نیست','وادار کردن تیم به افشای دغدغه‌های خصوصی'],0,'ناحیهٔ باز نیز به نگهداری و بازخورد مستمر نیاز دارد.']];
function quadrant(a,b){if(!['yes','no'].includes(a)||!['yes','no'].includes(b))return -1;return a==='yes'?(b==='yes'?0:2):(b==='yes'?1:3)}
function show(i){Array.from($('quadrants').children).forEach((el,k)=>el.setAttribute('aria-pressed',String(k===i)));$('detail').replaceChildren();const h=document.createElement('h3');h.textContent=q[i][0];$('detail').append(h);for(const t of ['مثال: '+q[i][3],'اقدام: '+q[i][4]]){const p=document.createElement('p');p.textContent=t;$('detail').append(p)}}
q.forEach((v,i)=>{const b=document.createElement('button');b.type='button';const s=document.createElement('strong');s.textContent=v[0];const en=document.createElement('span');en.textContent=v[1];en.dir='ltr';const p=document.createElement('span');p.textContent=v[2];b.append(s,en,p);b.onclick=()=>show(i);$('quadrants').append(b)});show(0);
function render(){const c=cases[+$('case').value];$('scenario').textContent=c[1];$('choices').replaceChildren();$('feedback').hidden=true;c[2].forEach((x,i)=>{const b=document.createElement('button');b.type='button';b.textContent=x;b.setAttribute('aria-pressed','false');b.onclick=()=>{Array.from($('choices').children).forEach((el,k)=>el.setAttribute('aria-pressed',String(k===i)));$('feedback').hidden=false;$('feedback').textContent=(i===c[3]?'انتخاب مناسب. ':'پیشنهاد بهتر: '+c[2][c[3]]+'. ')+c[4]};$('choices').append(b)})}
cases.forEach((c,i)=>$('case').add(new Option(c[0],i)));$('case').onchange=render;render();
const actions=[
  'در دو جلسهٔ بعد، مدیر رفتار مورد توافق را تکرار کند؛ از یک همکار داوطلب بپرسد چه نمونه‌ای دیده و کجا رفتار هنوز روشن نبوده است.',
  'با اجازهٔ یک همکار، نمونه‌ای از جلسهٔ اخیر بخواهید. در دو جلسهٔ بعد یک رفتار جایگزین را امتحان و با همان همکار مرور کنید؛ مثلاً صبر کنید حرف طرف تمام شود و تعداد دفعات قطع صحبت را یادداشت کنید.',
  'پیش از جلسهٔ بعد، فقط درخواست کاری لازم را بگویید؛ مثلاً ارسال اطلاعات تا روز قبل. در دو نوبت بعد بررسی کنید اطلاعات به‌موقع رسید یا نه. توضیح خصوصی لازم نیست.',
  'یک تجربهٔ کوچک و کم‌ریسک انتخاب کنید. در همان هفته، خودتان و یک ناظر داوطلب بعد از تمرین فقط رفتارهای مشاهده‌شده را مرور کنید، نه ویژگی‌های حدسی.'
];
function clearReport(){const r=$('report');r.hidden=true;r.replaceChildren();}
function line(el,label,text){const p=document.createElement('p');if(label){const strong=document.createElement('strong');strong.textContent=label+' ';p.append(strong);}p.append(document.createTextNode(text));el.append(p);}
$('analyze').onclick=()=>{
  const a=$('self').value,b=$('others').value,i=quadrant(a,b),r=$('report');r.replaceChildren();r.hidden=false;
  if(!a||!b){line(r,'','ابتدا هر دو پرسش را پاسخ دهید.');return;}
  if(i<0){line(r,'فعلاً نامشخص.','شاهد ناکافی، به‌معنی ناآگاهی فرد یا همکار نیست. اگر گفت‌وگو امن و داوطلبانه است، تا جلسهٔ بعد یک نمونهٔ مشخص از همان موقعیت بگیرید؛ تا آن زمان ناحیه تعیین نکنید.');return;}
  const behavior=$('behavior').value.trim();
  if(behavior)line(r,'رفتار مورد بررسی:',behavior);
  line(r,i===3?'فرضیه:':'برداشت اولیه:',q[i][0]+'. '+(i===3?'این انتخاب نشان نمی‌دهد ویژگی پنهانی کشف شده است.':q[i][2]));
  line(r,'گام بعد:',actions[i]);
};
for(const id of ['behavior','self','others'])$(id).addEventListener('input',clearReport);
$('clear').onclick=()=>{for(const id of ['behavior','self','others'])$(id).value='';clearReport();$('behavior').focus();};
})();
