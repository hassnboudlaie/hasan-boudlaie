'use strict';
const $=id=>document.getElementById(id), num=n=>n.toLocaleString('fa-IR');
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tehran'}).format(new Date());
const key='hb-growth-1', titles=['هنوز انجام نشده','در جلسه مطرح شد','نتیجه بررسی شد'];
let state={records:{},start:today(),focus:'strategy',role:0,industry:0};
try{Object.assign(state,JSON.parse(localStorage.getItem(key)))}catch{}
const records=state.records;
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
   btn.innerHTML=c.icon+' '+c.area+' · '+c.skill+'<small>'+(r?'✓ '+titles[r.status]+' · '+(r.met?'هر دو حد تأمین شد':'نیاز به بازبینی تخصیص'):c.title)+'</small>';
   btn.onclick=()=>openCase(c);
   $('map').append(btn);
 });
}
function openCase(c,again=false,move=true){
 current=c;
 $('journey').open=false;
 $('topic').textContent=c.icon+' '+c.area+' · '+c.skill+' · تمرین فرضی';
 $('title').textContent=c.title;
 $('story').textContent=c.story;
 dashboard();
 if(records[c.id]&&!again)report(c);
 else allocate(c,null);
 if(move){$('title').focus({preventScroll:true});window.scrollTo(0,0)}
}
function allocate(c,first){
 const changed=first!==null, x=changed?c.u:c.x,y=changed?c.v:c.y;
 $('body').innerHTML=(changed?'<div class="gold"><strong>🔔 خبر تازه</strong><br>'+c.news+'</div>':'')+
 '<label for="split"><b>'+num(c.total)+' '+c.unit+' را '+(changed?'دوباره ':'')+'تقسیم کنید</b></label>'+
 '<div class="row"><div class="box">'+c.a+'<b id="a"></b><small>حداقل '+num(x)+'</small></div><div class="box">'+c.b+'<b id="b"></b><small>حداقل '+num(y)+'</small></div></div>'+
 '<input id="split" type="range" min="0" max="'+c.total+'" step="'+c.step+'" value="'+(first??Math.floor(c.total/2/c.step)*c.step)+'">'+
 '<div id="effect" aria-live="polite"></div><button class="primary" id="commit">'+(changed?'ثبت تصمیم و دیدن نتیجه':'ثبت تقسیم اولیه')+'</button>';
 const slider=$('split');
 function update(){
   const a=+slider.value,b=c.total-a;
   $('a').textContent=num(a);$('b').textContent=num(b);
   slider.setAttribute('aria-valuetext',c.a+' '+num(a)+'، '+c.b+' '+num(b)+' '+c.unit);
   $('effect').textContent=a<x?c.a+' · '+num(x-a)+' '+c.unit+' کم است':b<y?c.b+' · '+num(y-b)+' '+c.unit+' کم است':'✓ هر دو حد تأمین شد';
 }
 slider.oninput=update;update();
 $('commit').onclick=()=>{
   const final=+slider.value;
   if(!changed){allocate(c,final);$('split').focus();return}
   const options=actions[c.id];
   $('body').innerHTML='<h2>چه تصمیمی را به تیم ابلاغ می‌کنید؟</h2><p>'+c.a+' · '+num(final)+' '+c.unit+'<br>'+c.b+' · '+num(c.total-final)+' '+c.unit+'</p><button id="one">'+options[0]+'</button><button id="two">'+options[2]+'</button><button id="edit">تغییر تقسیم منابع</button>';
   $('edit').onclick=()=>allocate(c,first);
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
 const r=records[c.id];
 const ctx=['جلسهٔ بعد','جلسهٔ تولید','جلسهٔ خدمات مشتری','جلسهٔ بازرگانی'][state.industry];
 const audience=['تیم مدیریت','مدیر اجرایی','تیم واحد'][state.role];
 const next=order().find(k=>!records[k.id]);
 const gap=r.final<c.u?c.a+'، '+num(c.u-r.final):c.b+'، '+num(c.v-c.total+r.final);
 $('body').innerHTML='<h2 id="result" tabindex="-1">'+(r.met?'✅ هر دو حد جدید تأمین شد':'کسری '+gap+' '+c.unit)+'</h2>'+
 '<p>'+c.a+' از '+num(r.first)+' به '+num(r.final)+' '+c.unit+' رسید. '+c.b+' از '+num(c.total-r.first)+' به '+num(c.total-r.final)+' رسید.</p>'+
 '<small>'+(r.first>=c.u&&c.total-r.first>=c.v?'تقسیم اول برای شرایط جدید هم کافی بود.':'با تقسیم اول، '+(r.first<c.u?c.a+' به '+num(c.u-r.first):c.b+' به '+num(c.v-c.total+r.first))+' '+c.unit+' بیشتر نیاز داشت.')+
 (r.met&&!r.initialMet?' در بازبینی، کسری را برطرف کردید.':'')+'</small>'+
 '<p><b>'+actions[c.id][r.choice]+'</b><br>'+actions[c.id][r.choice+1]+'</p>'+
 '<p class="gold">'+c.lesson+'</p><h2>برای '+ctx+' با '+audience+'</h2><p>'+c.ask+'</p><small>سنجهٔ پیگیری · '+c.metric+'</small>'+
 '<label>در سازمان من<select id="follow">'+titles.map(t=>'<option>'+t+'</option>').join('')+'</select></label>'+
 '<button id="retry">بازبینی تصمیم</button>'+
 (next?'<button class="primary" id="next">تمرین بعدی · '+next.area+'</button>':'<button id="summary" class="primary">🏅 مرور هر هشت تصمیم</button>')+
 '<small>آخرین تمرین · '+new Date(r.date+'T12:00Z').toLocaleDateString('fa-IR')+' · پیگیری براساس گزارش خودتان</small>';
 $('follow').selectedIndex=r.status;
 $('follow').onchange=()=>{r.status=$('follow').selectedIndex;save();dashboard()};
 $('retry').onclick=()=>openCase(c,true);
 if(next)$('next').onclick=()=>openCase(next);
 else $('summary').onclick=()=>{$('journey').open=true;$('journey').scrollIntoView()};
}
$('apply').onclick=()=>{
 state.focus=$('focus').value;state.role=$('role').selectedIndex;state.industry=$('industry').selectedIndex;state.start=today();
 save();$('profile').open=false;openCase(daily());
};
save();openCase(daily(),false,false);
