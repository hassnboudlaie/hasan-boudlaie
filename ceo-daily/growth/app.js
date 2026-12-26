'use strict';
const $=id=>document.getElementById(id), num=n=>n.toLocaleString('fa-IR');
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tehran'}).format(new Date());
const key='hb-growth-1', titles=['هنوز انجام نشده','در جلسه مطرح شد','نتیجه بررسی شد'];
let state={records:{},start:today(),focus:'behavior',role:0,industry:0};
try{Object.assign(state,JSON.parse(localStorage.getItem(key)))}catch{}
cases.sort((a,b)=>preferred.indexOf(a.id)-preferred.indexOf(b.id));
const records=state.records;
for(const c of cases)if(features[c.id])c.title=board[c.id].title;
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
 document.getElementById('findCase').value='';
 const list=order(), count=list.filter(c=>ledger[c.id]?.last).length;
 $('progress').textContent=(count===8?'🏅 ':'')+num(count)+' از ۸ تصمیم';
 $('trail').innerHTML=list.map(c=>'<i class="'+(ledger[c.id]?.last?'done':c===current?'active':'')+'"></i>').join('');
 $('map').innerHTML='<small>تمرین دوره · '+daily().area+' | پیگیری نتیجه '+num(list.filter(c=>ledger[c.id]?.last&&ledger[c.id].status===2).length)+' از '+num(count)+'</small>';
 list.forEach(c=>{
   const r=records[c.id], btn=document.createElement('button');
   btn.setAttribute('aria-current',String(c===current));
   const entry=ledger[c.id];
   btn.innerHTML=c.icon+' '+c.area+' · '+c.title+'<small>'+(c.id==='behavior'?'Edmondson · ۱۹۹۹':reading[c.id][8])+(entry?.draft||entry?.pending!=null?' · ادامهٔ پرونده':entry?.last?' · '+titles[entry.status||0]:'')+(entry?.last?.checked?' · ✦ سنجش شواهد':'')+(entry?.paths?.length===2?' · 🏅 مقایسه شد':'')+'</small>';
   btn.dataset.search=[c.title,c.area,board[c.id].story,board[c.id].lens,...coaching[c.id]].join(' ');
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
 readStory(c,!again);
}
$('apply').onclick=()=>{
 state.focus=$('focus').value;state.role=$('role').selectedIndex;state.industry=$('industry').selectedIndex;state.start=today();
 save();$('profile').open=false;openCase(daily());
};
$('archive').onclick=()=>{$('panel').close();startFeature(current,false)};
$('returnBtn').onclick=()=>readStory(current);
save();
const requested=new URLSearchParams(location.search).get('case');
openCase(cases.find(c=>c.id===requested)||(dueFactory()?cases.find(c=>c.id==='behavior'):daily()),false,false);
if(current.id!=='behavior'&&dueFactory()){
 const follow=button('پیامد تصمیم مدیر کارخانه آماده است',()=>openCase(cases.find(c=>c.id==='behavior')),'quiet');
 $('body').prepend(follow);
}

fetch('../days.json',{cache:'no-store'}).then(res=>res.json()).then(list=>{
 const hour=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Tehran',hour:'2-digit',hourCycle:'h23'}).format(new Date()));
 const last=list.filter(c=>c.date<today()||(c.date===today()&&(c.id===1||hour>=7))).sort((a,b)=>b.id-a.id)[0];
 if(!last)return;
 $('issueLink').href='../?day='+last.id;
 $('issueLink').textContent=(last.date===today()?'چالش امروز':'آخرین چالش')+' · '+last.title+' ←';
 $('issue').hidden=false;
 const surface=$('daily-surface');
 surface.href='../?day='+last.id;
 surface.querySelector('span').textContent=last.date===today()?'پروندهٔ امروز':'آخرین پروندهٔ منتشرشده';
 $('daily-surface-title').textContent=last.title;
}).catch(()=>{});
