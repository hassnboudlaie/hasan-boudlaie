'use strict';
const $=id=>document.getElementById(id), num=n=>n.toLocaleString('fa-IR');
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tehran'}).format(new Date());
const key='hb-growth-1', titles=['هنوز انجام نشده','در جلسه مطرح شد','نتیجه بررسی شد'];
let state={records:{},start:today(),focus:'strategy',role:0,industry:0};
try{Object.assign(state,JSON.parse(localStorage.getItem(key)))}catch{}
cases.sort((a,b)=>preferred.indexOf(a.id)-preferred.indexOf(b.id));
const records=state.records;
for(const c of cases)if(features[c.id])c.title=features[c.id][0];
function save(){
 try{localStorage.setItem(key,JSON.stringify(state))}
 catch{$('notice').hidden=false;$('notice').textContent='مرورگر اجازهٔ ذخیره نمی‌دهد. با خروج از صفحه سوابق این جلسه از دست می‌رود.'}
}
cases.forEach(c=>$('focus').add(new Option(c.area,c.id)));
$('focus').value=state.focus;
$('role').selectedIndex=state.role;
$('industry').selectedIndex=state.industry;
let current;
function order(){
 const i=Math.max(0,cases.findIndex(c=>c.id===state.focus));
 return cases.slice(i).concat(cases.slice(0,i));
}
function daily(){
 const list=order(), offset=Math.max(0,(Date.parse(today())-Date.parse(state.start))/86400000);
 return list[offset%list.length];
}
function dashboard(){
 const list=order(), count=list.filter(c=>records[c.id]).length;
 $('progress').textContent=(count===8?'🏅 ':'')+num(count)+' از ۸ تمرین تکمیل شد';
 $('trail').innerHTML=list.map(c=>'<i class="'+(records[c.id]?'done':c===current?'active':'')+'"></i>').join('');
 $('map').innerHTML='<small>امروز · '+daily().area+' | پیگیری نتیجه '+num(list.filter(c=>records[c.id]?.status===2).length)+' از '+num(count)+'</small>';
 list.forEach(c=>{
   const r=records[c.id], btn=document.createElement('button');
   btn.setAttribute('aria-current',String(c===current));
   btn.innerHTML=c.icon+' '+c.area+' · '+c.skill+'<small>'+(r?'✓ '+titles[r.status]+' · '+(r.version===2?'تصمیم ثبت شد':r.met?'هر دو حد تأمین شد':'نیاز به بازبینی تخصیص'):c.title)+'</small>';
   btn.onclick=()=>openCase(c);
   $('map').append(btn);
 });
}
const hooks={
 strategy:['شیراز یا تهران؟','۱۰۰ میلیون تومان دارید. رقیب وارد شیراز شده و مشتریان قدیمی تهران برای تمدید قرارداد، خدمات بیشتری می‌خواهند.','کدام تقسیم بودجه را تأیید می‌کنید؟'],
 production:['کدام سفارش اول است؟','تا قطعی برق ۱۰ ساعت وقت دارید. یک تأخیر جریمه دارد، تأخیر دیگری خط تولید مشتری را می‌خواباند.','ساعت اضافه را به کدام بدهیم؟'],
 marketing:['بازدید دو برابر شد. خرید چطور؟','سفارش‌ها تکان نخورده‌اند. تیم بازاریابی این هفته فقط ۲۰ ساعت وقت دارد.','وقت تیم کجا صرف شود؟'],
 sales:['دو خریدار، یک سقف اعتبار','فقط ۱۰۰ میلیون تومان اعتبار دارید. مشتری قدیمی قرارداد سالانه دارد. مشتری تازه بخشی را نقد می‌دهد.','چقدر اعتبار به هر مشتری بدهیم؟'],
 behavior:['چرا دیگر کسی خطا گزارش نمی‌کند؟','از وقتی مدیر پروژه یکی از همکاران را جلوی جمع سرزنش کرد، گزارش خطا کم شد و دوباره‌کاری بالا رفت.','یک ساعت دارید. کجا بیشتر وقت می‌گذارید؟'],
 hr:['مدیر فنی ۱۰ روز دیگر می‌رود','دو کارشناس دارید. هم باید پروژه را تحویل بدهند، هم کار مدیر فنی را یاد بگیرند.','۲۰ نفرروز را چطور تقسیم می‌کنید؟'],
 structure:['۲۰ خرید منتظر امضای شماست','شعب می‌گویند تأیید خریدها طول می‌کشد. حسابرسی نگران خریدهای پرریسک است.','چند خرید را به شعب بسپارید؟'],
 culture:['فروش رکورد زد، مرجوعی هم!','برای فصل بعد ۱۰۰ میلیون تومان پاداش دارید. فروشنده‌ها می‌گویند برای تعداد فروش پاداش می‌گیرند.','پاداش را چطور تقسیم می‌کنید؟']
};
$('menu').onclick=()=>$('panel').showModal();
$('close').onclick=()=>$('panel').close();
function scene(c,tag,title,story){
 $('topic').textContent=c.icon+' '+c.area+' · '+tag;
 $('title').textContent=title;
 $('story').textContent=story;
 $('story').hidden=!story;
 window.scrollTo(0,0);
}
function openCase(c,again=false,move=true){
 current=c;
 if(move){const u=new URL(location.href);u.searchParams.set('case',c.id);history.replaceState(null,'',u)}
 $('panel').close();
 $('journey').open=false;
 dashboard();
 $('cover').hidden=true;
 if(features[c.id])return startFeature(c,again);
 if(records[c.id]&&!again){report(c);return}
 const [title,story,question]=hooks[c.id];
 scene(c,(daily()===c?'تمرین امروز':'تمرین')+' · حدود ۱ دقیقه',title,story);
 $('body').innerHTML='<h2>'+question+'</h2>';
 const options=[c.total-c.y,c.x];
 options.forEach((v,i)=>{
   const btn=document.createElement('button');
   btn.className='pick';
   btn.id=i?'second':'first';
   const amount=n=>num(n)+' '+c.unit;
   btn.innerHTML='<span>'+c.a+' · '+amount(v)+'</span><span>'+c.b+' · '+amount(c.total-v)+'</span>';
   btn.onclick=()=>allocate(c,v);
   $('body').append(btn);
 });
 if(move)$('title').focus({preventScroll:true});
}
function allocate(c,first,start=first){
 const x=c.u,y=c.v;
 scene(c,'خبر تازه','چه چیزی را تغییر می‌دهید؟',c.news);
 $('body').innerHTML='<label for="split"><b>'+num(c.total)+' '+c.unit+' را دوباره تقسیم کنید</b></label>'+
 '<div class="row"><div class="box">'+c.a+'<b id="a"></b><small>حداقل '+num(x)+'</small></div><div class="box">'+c.b+'<b id="b"></b><small>حداقل '+num(y)+'</small></div></div>'+
 '<input id="split" type="range" min="0" max="'+c.total+'" step="'+c.step+'" value="'+start+'">'+
 '<div id="effect" aria-live="polite"></div><button class="primary" id="commit">تأیید و انتخاب اقدام</button>';
 const slider=$('split');
 $('title').focus({preventScroll:true});
 function update(){
   const a=+slider.value,b=c.total-a;
   $('a').textContent=num(a);$('b').textContent=num(b);
   slider.setAttribute('aria-valuetext',c.a+' '+num(a)+'، '+c.b+' '+num(b)+' '+c.unit);
   $('effect').textContent=a<x?c.a+' · '+num(x-a)+' '+c.unit+' کم است':b<y?c.b+' · '+num(y-b)+' '+c.unit+' کم است':'✓ هر دو حد تأمین شد';
 }
 slider.oninput=update;update();
 $('commit').onclick=()=>{
   const final=+slider.value;
   scene(c,'اقدام','به تیم چه می‌گویید؟',c.a+' · '+num(final)+' '+c.unit+'   |   '+c.b+' · '+num(c.total-final)+' '+c.unit);
   const options=actions[c.id];
   $('body').innerHTML='<button id="one">'+options[0]+'</button><button id="two">'+options[2]+'</button><button id="edit">تغییر تقسیم منابع</button>';
   $('edit').onclick=()=>allocate(c,first,final);
   $('one').onclick=()=>finish(0);
   $('two').onclick=()=>finish(2);
   $('one').focus();
   function finish(choice){
   const old=records[c.id];
   records[c.id]={choice,first,final,met:final>=x&&c.total-final>=y,status:old?.status||0,date:today(),initialMet:old?.initialMet??(final>=x&&c.total-final>=y)};
   save();dashboard();report(c);$('result').focus();
   }
 };
}
function report(c){
 scene(c,'نتیجهٔ تصمیم',c.skill,'');
 const r=records[c.id];
 const ctx=['جلسهٔ بعد','جلسهٔ تولید','جلسهٔ خدمات مشتری','جلسهٔ بازرگانی'][state.industry];
 const audience=['تیم مدیریت','مدیر اجرایی','تیم واحد'][state.role];
 const next=order().find(k=>!records[k.id]);
 const gap=r.final<c.u?c.a+'، '+num(c.u-r.final):c.b+'، '+num(c.v-c.total+r.final);
 $('body').innerHTML='<h2 id="result" tabindex="-1">'+(r.met?'✅ هر دو حد جدید تأمین شد':'کسری '+gap+' '+c.unit)+'</h2>'+
 '<details><summary>مقایسه با تصمیم اول</summary><p>'+c.a+' از '+num(r.first)+' به '+num(r.final)+' '+c.unit+' رسید. '+c.b+' از '+num(c.total-r.first)+' به '+num(c.total-r.final)+' رسید.</p>'+
 '<small>'+(r.first>=c.u&&c.total-r.first>=c.v?'تقسیم اول برای شرایط جدید هم کافی بود.':'با تقسیم اول، '+(r.first<c.u?c.a+' به '+num(c.u-r.first):c.b+' به '+num(c.v-c.total+r.first))+' '+c.unit+' بیشتر نیاز داشت.')+
 (r.met&&!r.initialMet?' در بازبینی، کسری را برطرف کردید.':'')+'</small></details>'+
 '<p><b>'+actions[c.id][r.choice]+'</b><br>'+actions[c.id][r.choice+1]+'</p>'+
 '<p class="gold">'+c.ask+'</p><details id="transfer"><summary>برای '+ctx+' با '+audience+'</summary><p>'+c.lesson+'</p><small>سنجهٔ پیگیری · '+c.metric+'</small>'+
 '<label>در سازمان من<select id="follow">'+titles.map(t=>'<option>'+t+'</option>').join('')+'</select></label></details>'+
 '<button id="retry">بازبینی تصمیم</button>'+
 (next?'<button class="primary" id="next">تمرین بعدی · '+next.area+'</button>':'<button id="summary" class="primary">🏅 مرور هر هشت تصمیم</button>')+
 '<small>آخرین تمرین · '+new Date(r.date+'T12:00Z').toLocaleDateString('fa-IR')+' · پیگیری براساس گزارش خودتان</small>';
 $('follow').selectedIndex=r.status;
 $('follow').onchange=()=>{r.status=$('follow').selectedIndex;save();dashboard()};
 $('retry').onclick=()=>openCase(c,true);
 if(next)$('next').onclick=()=>openCase(next);
 else $('summary').onclick=()=>{$('panel').showModal();$('journey').open=true;$('journey').scrollIntoView()};
}
$('apply').onclick=()=>{
 state.focus=$('focus').value;state.role=$('role').selectedIndex;state.industry=$('industry').selectedIndex;state.start=today();
 save();$('profile').open=false;openCase(daily());
};
save();
const requested=new URLSearchParams(location.search).get('case');
openCase(cases.find(c=>c.id===requested)||daily(),false,false);
