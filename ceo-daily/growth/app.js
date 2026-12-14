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
 $('map').innerHTML='<small>تمرین دوره · '+daily().area+' | پیگیری نتیجه '+num(list.filter(c=>records[c.id]?.status===2).length)+' از '+num(count)+'</small>';
 list.forEach(c=>{
   const r=records[c.id], btn=document.createElement('button');
   btn.setAttribute('aria-current',String(c===current));
   btn.innerHTML=c.icon+' '+c.area+' · '+c.skill+'<small>'+(r?'✓ '+titles[r.status]+' · '+(r.version===2?'تصمیم ثبت شد':r.met?'هر دو حد تأمین شد':'نیاز به بازبینی تخصیص'):c.title)+'</small>';
   btn.onclick=()=>openCase(c);
   $('map').append(btn);
 });
}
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
 startFeature(c,again);
}
$('apply').onclick=()=>{
 state.focus=$('focus').value;state.role=$('role').selectedIndex;state.industry=$('industry').selectedIndex;state.start=today();
 save();$('profile').open=false;openCase(daily());
};
save();
const requested=new URLSearchParams(location.search).get('case');
openCase(cases.find(c=>c.id===requested)||daily(),false,false);

fetch('../days.json',{cache:'no-store'}).then(res=>res.json()).then(list=>{
 const last=list.filter(c=>c.date<=today()).sort((a,b)=>b.id-a.id)[0];
 if(!last)return;
 $('issueLink').href='../?day='+last.id;
 $('issueLink').textContent=(last.date===today()?'امروز':'آخرین شماره')+' · '+last.title+' ←';
 $('issue').hidden=false;
}).catch(()=>{});
