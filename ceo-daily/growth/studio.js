const features={
 strategy:['شیراز، قبل از امضای قرارداد','BCG · Taking a Portfolio Approach to Growth Investments','https://www.bcg.com/publications/2014/corporate-strategy-growth-taking-a-portfolio-approach-to-growth-investments'],
 behavior:['«اگر اسمم را بگویید، انکار می‌کنم.»','Amy Edmondson · Managing the Risk of Learning','https://www.hbs.edu/ris/Publication%20Files/02-062_0b5726a8-443d-4629-9e75-736679b870fc.pdf'],
 sales:['۱۰٪ تخفیف برای کدام جعبه‌ها؟','McKinsey · The Power of Pricing','https://www.mckinsey.com/capabilities/growth-marketing-and-sales/our-insights/the-power-of-pricing']
};
const preferred=['strategy','behavior','sales','production','marketing','hr','structure','culture'];
const draftKey='hb-morning-scenes-1';
let drafts={};
try{drafts=JSON.parse(localStorage.getItem(draftKey))||{}}catch{}
function persist(){
 try{localStorage.setItem(draftKey,JSON.stringify(drafts))}catch{$('notice').hidden=false;$('notice').textContent='ادامهٔ تمرین در این مرورگر ذخیره نشد.'}
}
function frame(c,n,title,story){
 $('returnRead').hidden=false;
 $('cover').hidden=n!==1;
 const row=Object.keys(edition).indexOf(c.id);
 $('cover').style.backgroundImage=row<0?'url(dawn.webp)':'url(edition.webp)';
 $('cover').style.backgroundPosition=row>=0?'center '+[0.4,25.1,50,74.9,99.6][row]+'%':'center '+({strategy:'0%',behavior:'50%',sales:'100%'})[c.id];
 scene(c,n===1?'روایت فرضی · ۱ دقیقه':n===2?'تصمیم دوم':'نتیجهٔ شما',title,story);
 $('body').replaceChildren();
 $('title').focus({preventScroll:true});
}
function block(msg,cls=''){
 const e=document.createElement('div');e.className=cls;e.textContent=msg;$('body').append(e);return e;
}
function button(txt,fn,cls='pick'){
 const b=document.createElement('button');b.textContent=txt;b.className=cls;b.onclick=fn;$('body').append(b);return b
}
function startFeature(c,retry){
 if(retry){delete drafts[c.id];persist()}
 if(drafts[c.id])return second(c,drafts[c.id]);
 if(records[c.id]?.version===2&&!retry)return outcome(c,records[c.id]);
 const entry=edition[c.id];
 const data=entry?[entry[3],entry[4][0],entry[5][0],entry[4][1],entry[5][1]]:{
 strategy:['برای پخش محصولاتتان در شیراز ۶ میلیارد تومان دارید. تا ظهر باید بین شعبهٔ اختصاصی و پخش آزمایشی انتخاب کنید.','شعبهٔ اختصاصی · تعهد ۶ میلیاردی','پخش سه‌ماهه · سقف هزینه ۱ میلیارد','کنترل قیمت و توزیع با شماست','مشتریان در اختیار پخش‌کننده می‌مانند'],
 behavior:['بعد از سرزنش یک همکار، گزارش خطاها از ۹ به ۲ رسید. مرجوعی دو برابر شد. مهندس کیفیت می‌گوید «می‌دانم چرا.»','«چه اتفاقی افتاد؟ فعلاً اسم نمی‌خواهم.»','«گزارش رسمی بده تا همین امروز پیگیری کنم.»','گفت‌وگو در اتاق شما','ثبت مستند برای رسیدگی'],
 sales:['فروشگاه سفارش جعبهٔ هدیه را از ۱٬۰۰۰ به ۱٬۳۰۰ رسانده. هر جعبه ۱۰۰ هزار تومان می‌فروشید و ۷۵ هزار تومان هزینه دارد.','۱۰٪ روی هر ۱٬۳۰۰ جعبه','۱۰٪ فقط روی ۳۰۰ جعبهٔ اضافه','قیمت یکسان برای کل خرید','قیمت سفارش قبلی ثابت می‌ماند']
 }[c.id];
 frame(c,1,features[c.id][0],data[0]);
 [0,1].forEach(i=>{
 const b=button(data[i+1],()=>{
 drafts[c.id]={i};persist();second(c,drafts[c.id])
 });
 const sub=document.createElement('small');sub.textContent=data[i+3];b.append(sub)
 });
}
function second(c,d){
 const i=d.i;
 const finish=(choice,summary,tip,task,condition)=>{
 const r={version:2,i,choice,summary,tip,task,condition,status:0,date:today()};
 const old=records[c.id];
 if(old){r.previous=old.summary||'تمرین تخصیص قبلی';r.status=old.task===task?old.status:0}
 records[c.id]=r;save();delete drafts[c.id];persist();dashboard();outcome(c,r)
 };
 if(edition[c.id])extended(c,d,finish);
 else if(c.id==='strategy'){
 frame(c,2,i?'فقط یک خریدار برگشت':'دو فروشگاه پای قراردادند',i?'از ۱۲ فروشگاه، فقط یکی خرید دوم داشت. پخش‌کننده برای ادامه، انحصار یک‌ساله می‌خواهد. ۵ میلیارد از بودجه مانده.':'مالک برای رزرو محل ۲ میلیارد بیعانهٔ سوخت‌شدنی می‌خواهد. دو خریدار فقط قول شفاهی داده‌اند. هنوز پولی نپرداخته‌اید.');
 if(i){
 button('انحصار را به تکرار خرید مشروط می‌کنم',()=>finish(0,'ماندهٔ بودجه ۵ میلیارد تومان است. انحصار هنوز قطعی نشده.','خرید اول ممکن است نتیجهٔ تخفیف باشد. فروش تکراری را پیش از واگذاری بازار بسنجید.','توسعه فقط در صورت خرید مجدد حداقل ۴ فروشگاه تا ماه آینده بررسی شود.','شرط پیشنهادی شما به پذیرش پخش‌کننده وابسته است.'));
 button('آزمون را متوقف می‌کنم',()=>finish(1,'هزینهٔ آزمون ۱ میلیارد شد. ۵ میلیارد آزاد ماند.','جلوی تعهد بیشتر را گرفتید. عملکرد ضعیف این پخش‌کننده لزوماً به معنی نبود تقاضا نیست.','با سه فروشگاهی که برنگشتند دربارهٔ قیمت، محصول و تحویل گفت‌وگو کنیم.','نشانهٔ بازگشت به بازار را تعیین کنید.'));
 }else{
 button('محل را با بیعانه نگه می‌دارم',()=>finish(0,'۲ میلیارد تومان در معرض زیان است. ۴ میلیارد برای راه‌اندازی مانده.','مکان را حفظ کردید. اگر قول‌ها عملی نشوند، بیعانه می‌تواند انگیزهٔ ادامهٔ یک پروژهٔ ضعیف شود.','آزادسازی ۴ میلیارد باقی‌مانده را به قرارداد کتبی با دو خریدار مشروط کنیم.','قبل از هزینهٔ بعدی نقطهٔ توقف را تعیین کنید.'));
 button('تا قرارداد کتبی صبر می‌کنم',()=>finish(1,'هر ۶ میلیارد آزاد ماند. احتمال واگذاری محل به رقیب هست.','ریسک تعهد زودهنگام کم شد. برای انتظار هم تاریخ پایان بگذارید.','تا پنجشنبه از هر دو مشتری تعهد خرید بگیریم یا مکان دیگری پیدا کنیم.','ریسک از دست رفتن مکان را با هزینهٔ خروج بسنجید.'));
 }
 }else if(c.id==='behavior'){
 frame(c,2,i?'پیام بعدی کوتاه است':'مهندس صندلی‌اش را جلو می‌کشد',i?'«فرم را رئیس خودم می‌بیند. اجازه بدهید اول با نمایندهٔ کیفیت حرف بزنم.» هنوز جزئیات خطا را ندارید.':'«برای رسیدن به سهمیه، کنترل آخر شیفت را گاهی رد می‌کنیم. خودم هم یک بار امضا کردم.»');
 const common='وضعیت محموله‌های مشکوک را پیش از ارسال بررسی کنید.';
 if(i){
 button('«مسیر مستقلی برای ثبت گزارش می‌گذارم.»',()=>finish(0,'مهندس شمارهٔ دو محموله را برای نمایندهٔ کیفیت فرستاد.','امکان گزارش از مسیر دیگر را فراهم کردید. حدود محرمانگی و زمان پاسخ را روشن کنید.',common+' فردا کیفیت نتیجه را به گزارش‌دهنده برگرداند.','دسترسی به گزارش در اختیار چه کسی است؟'));
 button('«با حضور خودم و رئیست بررسی کنیم.»',()=>finish(1,'مهندس در جلسه فقط می‌گوید «آمار را دوباره ببینید.»','حضور مدیرعامل رسیدگی را جدی می‌کند، اما حضور رئیس ممکن است هزینهٔ حرف زدن را افزایش دهد.',common+' یک گفت‌وگوی جداگانه با فرد بی‌طرف ترتیب دهید.','سکوت را تأیید سلامت فرایند تلقی نکنید.'));
 }else{
 button('«آخرین شیفت را با هم مرور کنیم.»',()=>finish(0,'مهندس دو برگهٔ کنترل با زمان ثبت یکسان نشان می‌دهد.','اکنون شاهدی برای بررسی دارید. هنوز عمدی بودن تخلف یا علت آن معلوم نیست.',common+' مدیر کیفیت زمان واقعی کنترل را با سهمیهٔ شیفت تطبیق دهد.','برای گزارش‌دهنده زمان بازخورد تعیین کنید.'));
 button('«اول باید مسئول امضای هر برگه مشخص شود.»',()=>finish(1,'مهندس نام خودش را می‌نویسد و دربارهٔ شیفت‌های دیگر سکوت می‌کند.','مسئولیت فردی روشن‌تر شد. تمرکز زودهنگام بر امضا می‌تواند فشار سهمیه را پنهان کند.',common+' بررسی فرایند را از رسیدگی فردی جدا کنید.','چه رفتاری گزارش بعدی را آسان‌تر می‌کند؟'));
 }
 }else{
 const total=i?127:117, margin=i?29.5:19.5;
 frame(c,2,i?'فروشگاه یک شرط دارد':'فروش بالا رفت، مانده کم شد','فاکتور '+num(total)+' میلیون تومان است. بعد از هزینهٔ متغیر، '+num(margin)+' میلیون می‌ماند؛ قبلاً ۲۵ میلیون بود. برای شروع تولید ۳۹ میلیون نقد لازم دارید.');
 const label=block('پیش‌پرداخت مشتری · حداکثر ۳۰٪','strong');
 const range=document.createElement('input');range.type='range';range.min=0;range.max=30;range.value=d.p??25;range.setAttribute('aria-label','درصد پیش‌پرداخت');$('body').append(range);
 const defer=button('مهلت پرداخت بگیرم',()=>{d.defer=!d.defer;update()},'terms');
 const cash=block('','gold');
 const done=button('ثبت شرط مذاکره',()=>{const gap=balance();finish(+!!d.defer,
 num(+range.value)+'٪ پیش‌پرداخت و '+(d.defer?'مهلت تأمین‌کننده':'پرداخت فوری به تأمین‌کننده')+'؛ '+money(Math.abs(gap))+(gap<0?' کسری':gap===0?' اختلاف':' مازاد'),
 i?'با محدود کردن تخفیف، مانده نسبت به تخفیف سراسری ۱۰ میلیون بیشتر شد. پذیرش قیمت دوم توسط خریدار را قطعی کنید.':'تخفیف کل، مانده را ۵٫۵ میلیون کاهش داد. مهلت پرداخت فقط زمان خروج پول را تغییر می‌دهد.',
 (gap<0?'تا پوشش کسری، تولید شروع نشود. ':'')+(i?'':'برای حفظ مانده، تخفیف را فقط برای ۳۰۰ جعبهٔ اضافه مذاکره کنید. ')+'وصول '+money(total*10000*range.value)+(d.defer?' و تأیید کتبی تعویق ۹٬۷۵۰٬۰۰۰ تومان':'')+' را بررسی کنید.',
 'مانده برای هزینه‌های ثابت و سود است. پیش از امضا هزینهٔ تأمین مالی را هم بسنجید.')},'primary');
 function money(n){return num(n)+' تومان'}
 function balance(){return total*10000*range.value-(d.defer?29250000:39000000)}
 function update(){
 d.p=+range.value;persist();
 label.textContent='پیش‌پرداخت '+num(d.p)+'٪ · سقف مشتری ۳۰٪';
 defer.setAttribute('aria-pressed',String(!!d.defer));
 defer.textContent=d.defer?'✓ مهلت گرفتم · نیاز امروز ۲۹٫۲۵ میلیون':'تعویق ۹٫۷۵ میلیون تا زمان وصول مشتری';
 const g=balance();cash.textContent='دریافت '+money(total*10000*d.p)+' · '+(g===0?'تراز':money(Math.abs(g))+(g<0?' کسری':' مازاد'));
 done.textContent=g<0?'توقف تا رفع کسری':'ثبت شرط شروع تولید'
 }
 range.oninput=update;update();
 }
 button('تغییر تصمیم اول',()=>startFeature(c,true),'quiet')
}
function outcome(c,r){
 frame(c,3,r.summary,r.tip);
 block('برای جلسهٔ امروز','strong');block(r.task,'gold');
 const copy=button('کپی برای تیم',async()=>{try{await navigator.clipboard.writeText(r.task);copy.textContent='کپی شد'}catch{const t=document.createElement('textarea');t.value=r.task;$('body').append(t);t.select()}},'primary');
 const info=document.createElement('details');
 info.innerHTML='<summary>یادگیری و پیگیری · '+c.skill+'</summary><p></p><small>روایت، ارقام و پیامدها فرضی‌اند. منبع ایده</small><br><a target="_blank" rel="noopener" href="'+features[c.id][2]+'">'+features[c.id][1]+'</a><label>پیگیری در سازمان من<select id="follow">'+titles.map(t=>'<option>'+t+'</option>').join('')+'</select></label>';
 info.querySelector('p').textContent=r.condition+(r.previous?' دفعهٔ قبل · '+r.previous:'');
 $('body').append(info);$('follow').selectedIndex=r.status;$('follow').onchange=()=>{r.status=$('follow').selectedIndex;save();dashboard()};
 button('امتحان مسیر دیگر',()=>startFeature(c,true),'quiet');
 const next=order().find(k=>!records[k.id]||(features[k.id]&&records[k.id]?.version!==2));
 if(next)button('پروندهٔ بعد · '+next.area,()=>openCase(next));
 else button('مرور تصمیم‌ها',()=>{$('panel').showModal();$('journey').open=true});
}
