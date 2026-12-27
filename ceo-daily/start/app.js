'use strict';
(() => {
 const by=id=>document.getElementById(id);
 const fa=n=>new Intl.NumberFormat('fa-IR').format(n);
 const key='hb-ceo-daily-progress-v1';
 const clock=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tehran',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'});
 const time=()=>{const {year,month,day,hour}=Object.fromEntries(clock.formatToParts(new Date()).map(({type,value})=>[type,value]));return {date:year+'-'+month+'-'+day,hour:+hour}};
 const validDate=(s,now)=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&s<=now;
 const menu=by('home-menu');
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus()}});
 document.addEventListener('pointerdown',e=>{if(menu.open&&!menu.contains(e.target))menu.open=false});
 let days=null;
 function progress(){try{const p=JSON.parse(localStorage.getItem(key)||'{}');return p&&typeof p==='object'&&!Array.isArray(p)?p:{}}catch{return {}}}
 function setPrimary(label,href){by('primary-label').textContent=label;by('primary-action').href=href}
 function render(){
  const {date,hour}=time();
  const released=days.filter(d=>validDate(d.date,date)&&(d.date<date||d.id===1||hour>=7));
  const latest=released.at(-1);
  if(!latest){by('case-title').textContent='هنوز پرونده‌ای منتشر نشده است';by('case-meta').textContent='تمرین‌های تخصصی';by('case-hook').textContent='تا انتشار نخستین پرونده، یکی از حوزه‌های مدیریت را تمرین کنید.';setPrimary('شروع تمرین تخصصی','../growth/');return}
  by('case-title').textContent=latest.title;
  by('case-meta').textContent=(latest.date===date?'پرونده امروز':'آخرین پرونده منتشرشده')+' · '+latest.minutes;
  by('case-hook').textContent=latest.hook;
  const r=progress()[latest.revision?latest.id+'@'+latest.revision:String(latest.id)];
  const chosen=r&&Number.isInteger(r.choice)&&latest.options[r.choice]&&validDate(r.on,date);
  const completed=chosen&&(!(latest.quick&&latest.id!==2)||validDate(r.completedOn,date));
  if(completed){setPrimary('مرور تصمیم من','../dashboard/?review='+latest.id+'#decision-review');by('case-status').textContent='این پرونده را تکمیل کرده‌اید.'}
  else {setPrimary(chosen?'بازگشت به پرونده':'شروع تصمیم‌گیری','../?day='+latest.id);by('case-status').textContent=''}
  const img=by('case-image'),art=img.parentElement;
  if(typeof latest.image==='string'&&/^images\/day-\d{3}\.webp$/.test(latest.image)){
   const src='../'+latest.image;
   if(img.getAttribute('src')!==src){img.onload=()=>{art.hidden=false};img.onerror=()=>{art.hidden=true};img.alt=latest.imageAlt||'';img.src=src;}
   if(img.complete&&img.naturalWidth)art.hidden=false;
  }
 }
 fetch('../days.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('load');return r.json()}).then(v=>{if(!Array.isArray(v))throw Error('data');days=v;render()}).catch(()=>{by('case-meta').textContent='پرونده روزانه';by('case-status').textContent='عنوان پرونده بارگیری نشد؛ از مسیر ورود دوباره تلاش کنید.'});
 addEventListener('pageshow',()=>{if(days)render()});addEventListener('storage',e=>{if(days&&(e.key===key||e.key===null))render()});
})();
