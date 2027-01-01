/* اپ مستقل راه‌اندازی کسب‌وکار — بر مبنای BOOK_FRAMEWORK.md */
(()=>{'use strict';
const GUIDE=window.SMALL_BUSINESS_GUIDE;
if(!GUIDE||!Array.isArray(GUIDE.stages))throw Error('بانک پرسش‌ها بارگذاری نشده است');
const $=sel=>document.querySelector(sel),$$=sel=>[...document.querySelectorAll(sel)];
const REG='hb-smb-01-projects',ACTIVE='hb-smb-01-active',PREFIX='hb-smb-01-data-';
const UNKNOWN=/^(هنوز|مطمئن نیستم|برای این فعالیت مطمئن|فقط نظر دوستان|مشخص نیست|هیچ شاهدی|نیاز هنوز)/;
const profileDefaults={businessName:'',owner:'',sector:'services',stage:'idea',size:'solo',market:'individual',country:'',city:'',currency:'تومان',description:''};
const profileNames={sectors:{services:'خدمات',retail:'فروشگاه و خرده‌فروشی',manufacturing:'تولید و صنعت',food:'غذا و رستوران',healthcare:'سلامت و زیبایی',education:'آموزش',tourism:'گردشگری و اقامت',digital:'فناوری و اینترنت',trade:'تجارت و توزیع',agriculture:'کشاورزی',construction:'ساخت‌وساز و پیمانکاری',other:'سایر فعالیت‌ها'},stages:{idea:'مرحله ایده',starting:'در حال راه‌اندازی',operating:'فعال',expanding:'در حال توسعه'},sizes:{solo:'فردی',micro:'خرد',small:'کوچک',medium:'متوسط'},markets:{individual:'افراد و خانواده‌ها',organization:'سازمان‌ها و شرکت‌ها',both:'افراد و سازمان‌ها',unknown:'نامشخص'}};
const qIndex=new Map(GUIDE.stages.flatMap((step,i)=>step.questions.map(q=>[q.id,{...q,step:i}]))); 
const escapeHTML=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const faNum=value=>new Intl.NumberFormat('fa-IR',{maximumFractionDigits:1}).format(value);
const formatMoney=(value,currency)=>new Intl.NumberFormat('fa-IR',{maximumSignificantDigits:15}).format(value)+(currency?' '+currency:'');
const unique=values=>[...new Set(values.filter(Boolean))];
const createId=()=>('smb-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9));
function fresh(){return{version:1,profile:{...profileDefaults},answers:{},notes:{},finance:{},tasks:{},step:0,createdAt:new Date().toISOString(),updatedAt:''}}
function list(){try{const rows=JSON.parse(localStorage.getItem(REG)||'[]');return Array.isArray(rows)?rows.filter(x=>x&&typeof x.id==='string'):[]}catch{return[]}}
function writeList(rows){try{localStorage.setItem(REG,JSON.stringify(rows))}catch{toast('ذخیره فهرست ممکن نیست')}}
function initialId(){const rows=list();if(!rows.length){const r={id:createId(),name:'مدل جدید',owner:'',updatedAt:''};writeList([r]);try{localStorage.setItem(ACTIVE,r.id)}catch{}return r.id}
 const id=localStorage.getItem(ACTIVE);return rows.some(x=>x.id===id)?id:rows[0].id}
let projectId=initialId();
function load(){
 try{const raw=localStorage.getItem(PREFIX+projectId);if(raw){const data=JSON.parse(raw);if(data?.version===1&&data.profile&&data.answers&&typeof data.answers==='object'){const restored=fresh();return{...restored,...data,profile:{...restored.profile,...data.profile},answers:data.answers||{},notes:data.notes||{},finance:data.finance||{},tasks:data.tasks||{},step:Number.isInteger(data.step)?Math.max(0,Math.min(9,data.step)):0}}}}catch{}
 return fresh();
}
let state=load(),activePage='home',toastTimer=null,installEvent=null;
function toast(message){const node=$('#toast');if(!node)return;node.textContent=message;node.hidden=false;if(toastTimer)clearTimeout(toastTimer);toastTimer=setTimeout(()=>node.hidden=true,3000)}
function renderProjectPicker(){const selector=$('#projectPicker'),rows=list();selector.replaceChildren();rows.forEach(r=>{const option=document.createElement('option');option.value=r.id;option.textContent=r.name+(r.owner?' · '+r.owner:'');selector.append(option)});selector.value=projectId}
function save(){
 state.updatedAt=new Date().toISOString();
 try{localStorage.setItem(PREFIX+projectId,JSON.stringify(state));$('#saveLabel').textContent='ذخیره شد';}
 catch{$('#saveLabel').textContent='ذخیره نشد';toast('فضای ذخیره دستگاه کافی نیست؛ فایل پشتیبان بگیرید');return false}
 const rows=list(),entry=rows.find(x=>x.id===projectId);
 if(entry){entry.name=state.profile.businessName.trim()||'مدل جدید';entry.owner=state.profile.owner.trim();entry.updatedAt=state.updatedAt;writeList(rows)}
 renderProjectPicker();return true;
}
function switchProject(id){
 if(id===projectId||!list().some(r=>r.id===id))return;
 projectId=id;try{localStorage.setItem(ACTIVE,id)}catch{}
 state=load();populateProfile();populateFinance();go('home');
}
function addProject(){
 const owner=prompt('نام فرد یا صاحب کسب‌وکار جدید (اختیاری):','');
 if(owner===null)return;
 const id=createId(),rows=list();
 rows.push({id,name:'مدل جدید',owner:owner.trim().slice(0,80),updatedAt:''});
 writeList(rows);projectId=id;try{localStorage.setItem(ACTIVE,id)}catch{}
 state=fresh();state.profile.owner=owner.trim().slice(0,80);save();populateProfile();populateFinance();go('profile');closeMenu();
}
function closeMenu(){const menu=$('#mainMenu');if(menu?.open)menu.open=false}
function go(page){
 if(!['home','profile','wizard','status','plan','price','cash'].includes(page))page='home';
 if(activePage==='cash'&&page!=='cash')clearCashInputs();
 activePage=page;
 $$('.screen').forEach(el=>el.classList.toggle('active',el.id==='page-'+page));
 $$('[data-nav]').forEach(el=>{el.classList.toggle('selected',el.dataset.nav===page);el.setAttribute('aria-current',el.dataset.nav===page?'page':'false')});
 const heads={home:'راه‌اندازی کسب‌وکار من',profile:'معرفی کسب‌وکار',wizard:'پرسش‌های راه‌اندازی',status:'وضعیت کسب‌وکار من',plan:'برنامه کسب‌وکار من',price:'تعیین قیمت فروش',cash:'بررسی نقدینگی'};
 $('#pageHeading').textContent=heads[page];
 $('#saveLabel').textContent=page==='cash'?'محاسبهٔ موقت':'ذخیره خودکار';
 $('.page-footer').hidden=page==='cash';
 if(page==='home')renderHome();
 if(page==='wizard')renderStep();
 if(page==='status')renderStatus();
 const finance=$('#financeArea'), host=$(page==='price'?'#quickPriceArea':'#fullFinanceArea');
 if(finance.parentElement!==host)host.append(finance);
 for(const key of ['cash','burn']) $('[data-fin="'+key+'"]').closest('label').style.display=page==='price'?'none':'';
 if(page!=='price'){$('#priceComparison').hidden=true;$('#priceReview').hidden=true;$('#downloadPriceNote').hidden=true;$('#downloadPriceNote').disabled=true;}
 if(page==='price'){
  finance.open=true;
  const summary=finance.querySelector('summary');
  summary.focus({preventScroll:true});
  renderFinance();
 }
 if(page==='cash'){renderCash();$('#cashOpening').focus({preventScroll:true});}
 if(page==='plan')renderPlan();
 window.scrollTo({top:0,behavior:'instant'});
}
function hasProfile(){return Boolean(String(state.profile.businessName||'').trim())}
function launch(page){if(page==='wizard'&&!hasProfile()){go('profile');return}go(page)}
function populateProfile(){for(const field of $$('#profileForm [name]'))field.value=state.profile[field.name]??''}
function saveProfile(){
 for(const field of $$('#profileForm [name]'))state.profile[field.name]=field.value.trim();
 if(!state.profile.businessName){toast('نام کسب‌وکار را وارد کنید');$('#businessName').focus();return false}
 save();return true;
}
function questionChoices(q){
 const extras=GUIDE.sectorOptions[state.profile.sector]?.[q.id]||[];
 const selected=state.answers[q.id];
 const past=Array.isArray(selected)?selected:(typeof selected==='string'?[selected]:[]);
 return unique([...q.options,...extras,...past,'سایر (در توضیح بنویسید)']);
}
function answerText(id){
 const q=qIndex.get(id),raw=state.answers[id];
 if(!q)return'';
 const chosen=Array.isArray(raw)?raw:raw?[raw]:[];
 const answer=chosen.filter(v=>v!=='سایر (در توضیح بنویسید)').join('، ');
 const note=String(state.notes[id]||'').trim();
 return[answer,note].filter(Boolean).join('؛ ');
}
function answered(q){return Boolean(answerText(q.id))}
function stageStats(index){const arr=GUIDE.stages[index].questions;const done=arr.filter(answered).length;return{done,total:arr.length}}
function metrics(){
 const done=GUIDE.stages.reduce((sum,_,i)=>sum+stageStats(i).done,0),total=GUIDE.questionCount;
 return{done,total,percent:Math.round(100*done/total),stages:GUIDE.stages.filter((_,i)=>stageStats(i).done===stageStats(i).total).length};
}
function renderHome(){
 const m=metrics();
 $('#homeProgress').textContent=faNum(m.percent)+'٪';$('#homeBar').style.width=m.percent+'%';
 const name=state.profile.businessName.trim();
 $('#heroTitle').textContent=name?'مسیر رشد «'+name+'»':'ایده‌ات را به کسب‌وکار تبدیل کن.';
 $('#heroTag').textContent=name?(profileNames.stages[state.profile.stage]||'کسب‌وکار من'):'برنامه شخصی کسب‌وکار';
}
function questionElement(q){
 const root=document.createElement('div');root.className='question';
 const title=document.createElement('label');title.className='question-title';title.textContent=q.label;root.append(title);
 const options=questionChoices(q);
 if(q.multi){
  const details=document.createElement('details');details.className='multi-answer';
  const summary=document.createElement('summary');details.append(summary);
  const wrap=document.createElement('div');wrap.className='multi-items';
  const chosen=Array.isArray(state.answers[q.id])?state.answers[q.id]:[];
  for(const option of options){
   const label=document.createElement('label');label.className='multi-item';
   const check=document.createElement('input');check.type='checkbox';check.value=option;check.checked=chosen.includes(option);
   const text=document.createElement('span');text.textContent=option;
   check.addEventListener('change',()=>{
    if(check.checked&&UNKNOWN.test(option))wrap.querySelectorAll('input[type="checkbox"]').forEach(x=>{if(x!==check)x.checked=false});
    else if(check.checked)wrap.querySelectorAll('input[type="checkbox"]').forEach(x=>{if(x!==check&&UNKNOWN.test(x.value))x.checked=false});
    state.answers[q.id]=[...wrap.querySelectorAll('input:checked')].map(x=>x.value);
    summary.textContent=state.answers[q.id].length?state.answers[q.id].join('، '):'انتخاب یک یا چند گزینه';
    save();refreshCounters();
   });
   label.append(check,text);wrap.append(label);
  }
  summary.textContent=chosen.length?chosen.join('، '):'انتخاب یک یا چند گزینه';
  details.append(wrap);root.append(details);
 }else{
  const select=document.createElement('select');select.className='select-answer';select.setAttribute('aria-label',q.label);
  const empty=document.createElement('option');empty.value='';empty.textContent='انتخاب کنید';select.append(empty);
  for(const option of options){const o=document.createElement('option');o.value=option;o.textContent=option;select.append(o)}
  select.value=typeof state.answers[q.id]==='string'?state.answers[q.id]:'';
  select.addEventListener('change',()=>{state.answers[q.id]=select.value;save();refreshCounters()});
  root.append(select);
 }
 const note=document.createElement('details');note.className='note-detail';
 const summary=document.createElement('summary');summary.textContent='توضیح تکمیلی (اختیاری)';
 const textarea=document.createElement('textarea');textarea.rows=2;textarea.maxLength=1500;textarea.placeholder='مثال یا نکته خاص کسب‌وکار خود را بنویسید';
 textarea.setAttribute('aria-label','توضیح تکمیلی '+q.label);textarea.value=state.notes[q.id]||'';
 if(textarea.value)note.open=true;
 textarea.addEventListener('input',()=>{state.notes[q.id]=textarea.value;save();refreshCounters()});
 note.append(summary,textarea);root.append(note);return root;
}
function refreshCounters(){
 const stat=stageStats(state.step);
 $('#answeredThisStep').textContent=faNum(stat.done)+' از '+faNum(stat.total)+' پاسخ';
}
function renderStep(){
 const current=GUIDE.stages[state.step];
 $('#wizardIndex').textContent='مرحله '+faNum(state.step+1)+' از '+faNum(GUIDE.stages.length);
 $('#wizardTitle').textContent=current.title;$('#wizardSubtitle').textContent=current.subtitle;
 $('#wizardBar').style.width=(100*(state.step+1)/GUIDE.stages.length)+'%';
 $('#sourceText').textContent='الهام‌گرفته از فصل‌های '+current.chapters.map(faNum).join('، ')+' کتاب؛ پرسش‌ها برای همه صنایع بازنویسی شده‌اند.';
 const root=$('#questionList');root.replaceChildren();current.questions.forEach(q=>root.append(questionElement(q)));
 $('#previousStep').disabled=state.step===0;$('#nextStep').textContent=state.step===9?'ساخت برنامه من':'مرحله بعد';
 refreshCounters();
}
function moveStep(delta){
 if(delta>0&&state.step===GUIDE.stages.length-1){save();go('plan');return}
 state.step=Math.min(GUIDE.stages.length-1,Math.max(0,state.step+delta));save();renderStep();
 $('.questions-paper').scrollIntoView({behavior:'smooth',block:'start'});
}
function renderStatus(){
 const m=metrics();$('#statusPercent').textContent=faNum(m.percent)+'٪';
 $('#statusCount').textContent=faNum(m.done)+' از '+faNum(m.total);
 $('#statusStages').textContent=faNum(m.stages)+' از '+faNum(GUIDE.stages.length);
 const root=$('#stageList');root.replaceChildren();
 GUIDE.stages.forEach((stage,i)=>{
  const stat=stageStats(i),b=document.createElement('button');b.type='button';b.className='stage-item';
  const n=document.createElement('span');n.className='stage-n';n.textContent=faNum(i+1);
  const title=document.createElement('span');title.className='stage-name';title.textContent=stage.title;
  const count=document.createElement('span');count.className='stage-progress';count.textContent=faNum(stat.done)+' / '+faNum(stat.total);
  b.append(n,title,count);b.addEventListener('click',()=>{state.step=i;save();go('wizard')});root.append(b);
 });
}
function meaningful(id){
 const x=answerText(id);
 return x&& !UNKNOWN.test(x)?x:'';
}
function summary(){
 const name=state.profile.businessName||'کسب‌وکار بدون نام';
 const sector=profileNames.sectors[state.profile.sector]||'سایر فعالیت‌ها';
 const stage=profileNames.stages[state.profile.stage]||'نامشخص';
 const customers=meaningful('customer')||'مشتری اصلی هنوز قطعی نشده';
 const offer=meaningful('offer')||'پیشنهاد محصول یا خدمت هنوز مشخص نیست';
 const sale=meaningful('firstCustomer')||'شواهد اولین فروش هنوز ثبت نشده';
 const filled=metrics();
 return[
 '«'+name+'» در حوزه '+sector+' و وضعیت «'+stage+'» ثبت شده است.',
 'مشتری اصلی: '+customers+'؛ محصول یا خدمت: '+offer+'.',
 'وضعیت نخستین فروش: '+sale+'.',
 faNum(filled.done)+' پاسخ از '+faNum(filled.total)+' سؤال ثبت شده است؛ تکمیل پاسخ‌ها به معنی اعتبارسنجی بازار یا سودآوری نیست.'
 ];
}
function stageDecisions(stage){
 const answeredRows=stage.questions.filter(q=>answered(q)).map(q=>({name:q.label,value:answerText(q.id)}));
 return answeredRows;
}
function actionPlan(){
 const customer=meaningful('customer')||'گروه مشتریان اصلی';
 const delivery=meaningful('delivery')||'فرایند ارائه محصول یا خدمت';
 const outreach=meaningful('discover')||'کانال جذب مشتری';
 const first=meaningful('firstCustomer');
 const legal=meaningful('legal');
 const supports=meaningful('support');
 const country=state.profile.country.trim()?(' در '+state.profile.country.trim()):' محل فعالیت';
 const needsLocal=['food','healthcare','construction','tourism','manufacturing','agriculture'].includes(state.profile.sector);
 const days30=[
 {id:'30-a',label:'با حداقل ۵ مشتری واقعی از گروه «'+customer+'» درباره نیاز و خرید گفت‌وگو کنید.'},
 {id:'30-b',label:first.includes('پرداخت کرده')||first.includes('چند خرید')?'۳ دلیل خرید مشتریان فعلی را بررسی و ثبت کنید.':'یک پیشنهاد کوچک را به مشتری واقعی ارائه و پاسخ او را ثبت کنید.'},
 {id:'30-c',label:needsLocal?'پیش از هزینه‌کرد سنگین، مجوزها و الزامات فعالیت'+country+' را از مرجع معتبر بررسی کنید.':'موانع ثبت، مالیات و مجوز کسب‌وکار'+country+' را از مرجع معتبر بررسی کنید.'},
 {id:'30-d',label:'هزینه‌های ثابت و متغیر را با رقم واقعی جمع‌آوری و ثبت کنید.'}
 ];
 const days60=[
 {id:'60-a',label:'فروش آزمایشی را از کانال «'+outreach+'» اجرا و تعداد درخواست و خرید را ثبت کنید.'},
 {id:'60-b',label:'با ارقام واقعی، سود هر فروش و نقطه سربه‌سر را محاسبه کنید.'},
 {id:'60-c',label:'مراحل «'+delivery+'» را به یک چک‌لیست اجرای قابل تکرار تبدیل کنید.'},
 {id:'60-d',label:'بازخورد و شکایت مشتریان را ثبت و یک بهبود عملی اجرا کنید.'}
 ];
 const days90=[
 {id:'90-a',label:'۳ شاخص فروش، نقدینگی و کیفیت را برای ماه بعد تعیین کنید.'},
 {id:'90-b',label:'با داده واقعی تصمیم بگیرید چه فعالیتی ادامه یابد، اصلاح شود یا متوقف شود.'},
 {id:'90-c',label:'مسئولیت کارهای ضروری را بین مالک، تیم یا پیمانکار به‌روشنی تقسیم کنید.'},
 {id:'90-d',label:'برای حفظ مشتریان، روش «'+(supports||'پیگیری پس از خرید')+'» را آزمایش و ارزیابی کنید.'}
 ];
 return[{label:'۳۰ روز اول',items:days30},{label:'۶۰ روز',items:days60},{label:'۹۰ روز',items:days90}];
}
// Use decimal integers for the break-even boundary; binary floats can add an extra unit.
function normalizedAmount(x){
 if(x===null||x===undefined||String(x).trim()==='')return null;
 const clean=String(x).replace(/[۰-۹]/g,ch=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(ch)))
 .replace(/[٠-٩]/g,ch=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(ch)))
 .replace(/[٬,،\s]/g,'').replace(/[٫]/g,'.');
 if(!/^\d+(\.\d+)?$/.test(clean)||clean.length>64)return null;
 const val=Number(clean);return Number.isFinite(val)&&val<=1e15?clean:null;
}
function parseAmount(x){const raw=normalizedAmount(x);return raw===null?null:Number(raw)}
function decimalParts(raw){
 if(raw===null)return null;
 const [whole,fraction='']=raw.split('.');return {n:BigInt(whole+fraction),scale:fraction.length};
}
function toScale(parts,scale){return parts.n*10n**BigInt(scale-parts.scale)}
function decimalNumber(integer,scale){
 const value=Number(integer.toString()+'e-'+scale);
 return Number.isFinite(value)&&Math.abs(value)<=Number.MAX_SAFE_INTEGER?value:null;
}
function calculate(f=state.finance){
 const n=k=>parseAmount(f[k]), part=k=>decimalParts(normalizedAmount(f[k]));
 const price=part('price'),variable=part('variable'),fixed=part('fixed'),volume=part('volume'),cash=n('cash'),burn=n('burn');
 const currency=state.profile.currency||'واحد پول انتخابی';
 const valid=(...vals)=>vals.every(x=>Number.isFinite(x)&&x>=0);
 let margin=null,breakEven=null,profit=null,runway=null,warning='';
 if(price&&variable&&price.n>0n){
  const scale=Math.max(price.scale,variable.scale,fixed?.scale||0), m=toScale(price,scale)-toScale(variable,scale);
  margin=decimalNumber(m,scale);
  if(m>0n&&fixed){const fxd=toScale(fixed,scale),count=(fxd+m-1n)/m; if(count<=BigInt(Number.MAX_SAFE_INTEGER))breakEven=Number(count)}
  if(m<=0n)warning='هزینه متغیر هر فروش، کمتر از قیمت نیست؛ نقطه سربه‌سر با افزایش فروش به دست نمی‌آید.';
  if(fixed&&volume){const fxd=toScale(fixed,scale);profit=decimalNumber(m*volume.n-fxd*10n**BigInt(volume.scale),scale+volume.scale)}
 }
 if(valid(cash,burn)&&burn>0)runway=cash/burn;
 return{margin,breakEven,profit,runway,warning,currency};
}
// Quick cash decision: separate, temporary inputs; no localStorage or transfer.
const cashFields=['cashOpening','cashIncoming','cashOutgoing'];
function cashQuote(n,scale){
 const negative=n<0n;let raw=(negative?-n:n).toString().padStart(scale+1,'0');
 const whole=(scale?raw.slice(0,-scale):raw).replace(/\B(?=(\d{3})+(?!\d))/g,'٬');
 const fraction=scale?raw.slice(-scale).replace(/0+$/,''):'';
 return ((negative?'−':'')+whole+(fraction?'٫'+fraction:'')).replace(/[0-9]/g,d=>'۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
}
function cashEstimate(){
 const values=cashFields.map(id=>decimalParts(normalizedAmount($('#'+id).value)));
 if(values.some(v=>!v||v.scale>2))return null;
 const scale=Math.max(...values.map(v=>v.scale)),[opening,incoming,outgoing]=values.map(v=>toScale(v,scale)),net=incoming-outgoing;
 const balances=[1n,2n,3n].map(month=>opening+month*net),first=balances.findIndex(v=>v<=0n);
 const gap=balances[2]<0n?-balances[2]:0n;
 let headline,runway,action;
 if(net<0n){const hundredths=opening*100n/(-net),duration=opening>0n&&hundredths===0n?'کمتر از ۰٫۰۱':cashQuote(hundredths,2);runway='با این روند، مدت پوشش کسری یکنواخت حدود '+duration+' ماه است.';}
 else runway='با فرض ثبات دریافت و پرداخت، کسری ماهانه ایجاد نمی‌شود؛ زمان اتمام نقدینگی از این مدل به دست نمی‌آید.';
 if(first===0){headline='تا پایان ماه اول، نقد کافی باقی نمی‌ماند';action='مسئول مالی: امروز تاریخ دریافت‌ها و پرداخت‌های ۷ روز آینده را مشخص کند. کسری هر سررسید را بررسی کنید. معیار بازبینی: موجودی نقد روزانه، نه فروش ثبت‌شده.';}
 else if(first>0){headline=(balances[first]===0n?'موجودی نقد پایان ماه ':'خطر کمبود نقد در ماه ')+cashQuote(BigInt(first+1),0)+(balances[first]===0n?' صفر می‌شود':'');action='مسئول مالی: این هفته تاریخ سررسید دریافت‌ها و پرداخت‌ها را مشخص کند. هر هفته کمترین ماندهٔ واقعی را بسنجید. '+(gap>0n?'کسری برآوردی پایان ماه سوم: '+cashQuote(gap,scale)+' '+(state.profile.currency||'واحد پول انتخابی')+'؛ نه نیاز قطعی به تأمین مالی.':'مانده صفر است؛ برای پرداخت‌های پیش از دریافت، حاشیهٔ اطمینان بررسی شود.');}
 else{headline='در این سناریو، نقد پایان هر سه ماه مثبت است';action='مسئول مالی: دریافت و پرداخت واقعی را هفتگی ثبت کند. پرداخت‌های پیش از دریافت را جدا بررسی کنید. معیار بازبینی: کمترین موجودی نقد هفته.';}
 return{opening,incoming,outgoing,net,balances,first,gap,scale,headline,runway,action,currency:state.profile.currency||'واحد پول انتخابی'};
}
function renderCash(){
 $('#cashCurrency').textContent=state.profile.currency||'واحد پول انتخابی';
 const d=cashEstimate(),box=$('#cashResults'),btn=$('#downloadCashNote');box.hidden=!d;btn.hidden=!d;btn.disabled=!d;
 if(!d){$('#cashStatus').textContent=cashFields.some(id=>!$('#'+id).value.trim())?'هر سه رقم را وارد کنید. اگر واقعاً دریافت یا پرداختی ندارید، صفر بنویسید.':'عدد معتبر و نامنفی با حداکثر دو رقم اعشار وارد کنید.';return;}
 $('#cashStatus').textContent='برآورد جریان نقدی سه ماه آینده';$('#cashHeadline').textContent=d.headline;$('#cashRunway').textContent=(d.net<0n?'کسری خالص ماهانه: ':d.net>0n?'مازاد خالص ماهانه: ':'خالص جریان نقد ماهانه: ')+cashQuote(d.net<0n?-d.net:d.net,d.scale)+' '+d.currency+' · '+d.runway;
 const table=$('#cashMonths');table.replaceChildren();d.balances.forEach((v,i)=>{const tr=table.insertRow(),th=document.createElement('th'),td=tr.insertCell();th.scope='row';th.textContent='پایان ماه '+cashQuote(BigInt(i+1),0);tr.prepend(th);td.textContent=(v<0n?'کسری: ':'')+cashQuote(v<0n?-v:v,d.scale)+' '+d.currency;td.dataset.negative=String(v<0n);});
 $('#cashAction').textContent=d.action;
}
function clearCashInputs(){cashFields.forEach(id=>{$('#'+id).value='';});renderCash();}
function cashNote(){const d=cashEstimate();if(!d)return;const money=v=>cashQuote(v,d.scale)+' '+d.currency;
 const lines=['برگهٔ تصمیم نقدینگی | همیار کسب‌وکار','موجودی نقد آزاد امروز: '+money(d.opening),'دریافت نقد ماهانه: '+money(d.incoming),'پرداخت نقد ماهانه: '+money(d.outgoing),'خالص جریان ماهانه: '+money(d.net),'',d.headline,d.runway,...d.balances.map((v,i)=>'پایان ماه '+cashQuote(BigInt(i+1),0)+': '+(v<0n?'کسری ': '')+money(v<0n?-v:v)),'','قدم بعد: '+d.action,'','برآورد مشروط با فرض تکرار همین جریان در هر ماه؛ زمان سررسید، تغییر فروش، هزینه‌های نامنظم و دریافت قطعی‌نشده باید جدا بررسی شوند.','روش جریان نقد: https://business.gov.au/finance/cash-flow/set-up-a-cash-flow-statement'];downloadBlob(lines.join('\n'),'برگه-تصمیم-نقدینگی.txt','text/plain;charset=utf-8');toast('برگهٔ تصمیم نقدینگی آماده شد');}
function financeData(){const calc=calculate();return{inputs:{...state.finance},...calc}}
function canPriceNote(calc){
 const volume=parseAmount(state.finance.volume),fixed=parseAmount(state.finance.fixed);
 return activePage==='price'&&Number.isSafeInteger(volume)&&volume>=0&&fixed!==null&&calc.margin!==null&&Number.isFinite(calc.margin)&&calc.profit!==null&&Number.isFinite(calc.profit)&&Math.abs(calc.profit)<=Number.MAX_SAFE_INTEGER&&(calc.margin<=0||Number.isSafeInteger(calc.breakEven));
}
function priceNote(){
 const calc=calculate();if(!canPriceNote(calc))return;
 const volume=parseAmount(state.finance.volume),fixed=parseAmount(state.finance.fixed),price=parseAmount(state.finance.price),variable=parseAmount(state.finance.variable);
 const precise=n=>new Intl.NumberFormat('fa-IR',{maximumSignificantDigits:15}).format(n);
 const money=n=>precise(n)+' '+calc.currency;
 const positive=calc.margin>0;
 const decision=positive?$('#priceReviewDecision').textContent:'فروش بیشتر با این حاشیه، هزینه‌های ثابت را پوشش نمی‌دهد.';
 const action=positive?$('#priceReviewAction').textContent:'مالک یا مسئول فروش: ابتدا یک قیمت یا هزینهٔ متغیر جایگزین را بررسی کند؛ قبل از اجرای گسترده، حاشیهٔ هر واحد را دوباره محاسبه کند.';
 const check=positive?$('#priceReviewCheck').textContent:'معیار بازبینی: قیمت دریافتی باید از هزینهٔ متغیر هر واحد بیشتر باشد. سپس هزینهٔ ثابت و تعداد فروش همان ماه را برای برآورد سربه‌سر وارد کنید.';
 const lines=['برگهٔ تصمیم قیمت | همیار کسب‌وکار','تاریخ برآورد: '+new Date().toLocaleDateString('fa-IR'),'این فایل فقط بر پایهٔ اعداد واردشده تهیه شده است؛ نه فروش ثبت‌شده یا پیش‌بینی قطعی.','','فرض‌های یک کالا یا خدمت در یک ماه','قیمت هر واحد: '+money(price),'هزینهٔ متغیر هر واحد: '+money(variable),'هزینهٔ ثابت ماهانه: '+money(fixed),'تعداد فروش ماهانه برآوردی: '+precise(volume)+' واحد','','نتیجهٔ محاسبه','حاشیهٔ سود هر واحد: '+money(calc.margin),'فروش لازم برای سربه‌سر ماهانه: '+(positive?precise(calc.breakEven)+' واحد':'ناممکن با این قیمت و هزینهٔ متغیر'),'سود یا زیان ماهانه برآوردی: '+money(calc.profit),'','تصمیم پیشنهادی: '+decision,'اقدام بعد: '+action,check,'','حدود: محاسبهٔ ساده برای یک کالا یا خدمت؛ مالیات، هزینهٔ مالی، تغییر تقاضا و محدودیت ظرفیت به‌صورت خودکار لحاظ نشده‌اند.','روش محاسبهٔ سربه‌سر: راهنمای U.S. Small Business Administration (SBA): https://www.sba.gov/counseling/plan-your-business/break-even-point-calculator/'];
 const f=state.finance, altVolume=parseAmount(f.altVolume),altPrice=parseAmount(f.altPrice);
 const alt=calculate({...f,price:f.altPrice,volume:f.altVolume});
 if(completePriceOption(calc,volume)&&completePriceOption(alt,altVolume)){
  lines.splice(lines.length-2,0,'مقایسهٔ دو گزینه با هزینه‌های یکسان','قیمت گزینهٔ اصلی: '+money(price)+' | تعداد: '+precise(volume),'قیمت گزینهٔ دوم: '+money(altPrice)+' | تعداد: '+precise(altVolume),'حاشیهٔ هر واحد در گزینهٔ دوم: '+money(alt.margin),'سربه‌سر گزینهٔ دوم: '+(alt.margin>0?precise(alt.breakEven)+' واحد':'دست‌نیافتنی'),'سود یا زیان گزینهٔ دوم: '+money(alt.profit),'نتیجهٔ مقایسه: '+priceComparisonVerdict(calc,alt),...(priceMatchText(f)?[priceMatchText(f)]:[]),'مقایسه فرضی است؛ نتیجه برای انتخاب قطعی قیمت یا پیش‌بینی تقاضا کافی نیست.','');
 }
 downloadBlob(lines.join('\n'),'برگه-تصمیم-قیمت.txt','text/plain;charset=utf-8');toast('برگهٔ تصمیم قیمت آماده شد');
}

function completePriceOption(c,v){
 return Number.isSafeInteger(v)&&v>=0&&c.margin!==null&&Number.isFinite(c.margin)&&c.profit!==null&&Number.isFinite(c.profit)&&(c.margin<=0||Number.isSafeInteger(c.breakEven));
}
function priceComparisonVerdict(base,alternative){
 if(base.profit<0&&alternative.profit<0)return 'هر دو گزینه در این برآورد زیان‌ده‌اند. قبل از انتخاب، هزینه‌ها یا قیمت را دوباره بررسی کنید.';
 if(base.profit===alternative.profit)return 'سود یا زیان برآوردی هر دو گزینه برابر است. دست‌یابی به حجم فروش و ریسک قیمت را مقایسه کنید.';
 return (alternative.profit>base.profit?'گزینهٔ دوم':'گزینهٔ اصلی')+' با فرض تعداد فروش واردشده، نتیجهٔ مالی بهتری دارد. قبل از تغییر سراسری، تقاضای واقعی را در یک فروش آزمایشی بسنجید.';
}
// The fixed monthly cost is unchanged for the two prices; equal monthly profit
// means equal gross contribution. Compute the minimum whole-unit count exactly.
function priceMatchTarget(f){
 const part=k=>decimalParts(normalizedAmount(f[k]));
 const price=part('price'),variable=part('variable'),alternative=part('altPrice'),volume=part('volume');
 const n=parseAmount(f.volume),altVolume=parseAmount(f.altVolume);
 if(!price||!variable||!alternative||!volume||!Number.isSafeInteger(n)||n<=0||!Number.isSafeInteger(altVolume)||altVolume<0)return null;
 const scale=Math.max(price.scale,variable.scale,alternative.scale),c=toScale(price,scale)-toScale(variable,scale),a=toScale(alternative,scale)-toScale(variable,scale);
 if(c<=0n)return null;
 if(a<=0n)return{impossible:true};
 const contribution=c*BigInt(n),target=(contribution+a-1n)/a;
 if(target>BigInt(Number.MAX_SAFE_INTEGER))return null;
 const count=Number(target);return{count,gap:count-altVolume};
}
function priceMatchText(f){
 const target=priceMatchTarget(f);if(!target)return '';
 if(target.impossible)return 'گزینهٔ دوم با حاشیهٔ صفر یا منفی نمی‌تواند به نتیجهٔ مالی برآوردی گزینهٔ اول برسد.';
 const fmt=v=>new Intl.NumberFormat('fa-IR',{maximumFractionDigits:0}).format(v);
 return 'برای رسیدن به نتیجهٔ مالی ماهانهٔ گزینهٔ اول، با قیمت دوم دست‌کم '+fmt(target.count)+' واحد باید فروخته شود. '+(target.gap>0?'حجم فروش واردشده '+fmt(target.gap)+' واحد کمتر از این حد است.':target.gap===0?'حجم فروش واردشده به این حد می‌رسد.':'حجم فروش واردشده '+fmt(-target.gap)+' واحد بیشتر از این حد است.')+' این حد محاسباتی است، نه پیش‌بینی تقاضا.';
}
function comparePrice(base){
 const box=$('#priceComparison'),results=$('#priceCompareResults'),message=$('#priceCompareStatus');
 box.hidden=activePage!=='price';if(box.hidden){box.open=false;results.hidden=true;return}
 const f=state.finance, volume=parseAmount(f.volume),altVolume=parseAmount(f.altVolume);
 const alternative=calculate({...f,price:f.altPrice,volume:f.altVolume});
 results.replaceChildren();results.hidden=true;
 if(!completePriceOption(base,volume)){message.textContent='ابتدا قیمت، هزینه‌ها و تعداد فروش کامل گزینهٔ اصلی را وارد کنید.';return}
 if(!completePriceOption(alternative,altVolume)){message.textContent='برای گزینهٔ دوم، قیمت مثبت و تعداد فروش ماهانه به عدد کامل وارد کنید.';return}
 const table=document.createElement('table');table.setAttribute('aria-label','مقایسه دو گزینه قیمت');
 const header=table.createTHead().insertRow();for(const title of ['شاخص ماهانه','گزینهٔ اصلی','گزینهٔ دوم']){const th=document.createElement('th');th.scope='col';th.textContent=title;header.append(th)}
 const body=table.createTBody();const breakEven=c=>c.margin<=0?'دست‌نیافتنی':faNum(c.breakEven)+' واحد';
 for(const row of [['سود / زیان',formatMoney(base.profit,base.currency),formatMoney(alternative.profit,base.currency)],['سربه‌سر',breakEven(base),breakEven(alternative)]]){const tr=body.insertRow(),th=document.createElement('th');th.scope='row';th.textContent=row[0];tr.append(th);for(const value of row.slice(1)){const b=document.createElement('b');b.textContent=value;tr.insertCell().append(b)}}
 results.append(table);
 const targetText=priceMatchText(f);if(targetText){const p=document.createElement('p');p.className='fin-note';p.dataset.priceMatch='true';p.textContent=targetText;results.append(p)}
 results.hidden=false;
 message.textContent=priceComparisonVerdict(base,alternative);
}
function renderFinance(){
 const root=$('#financeResults');root.replaceChildren();
 const calc=calculate();
 const lines=[
 ['حاشیه سود هر فروش',calc.margin===null?'برای محاسبه، قیمت و هزینه هر واحد را وارد کنید':formatMoney(calc.margin,calc.currency)],
 ['تعداد فروش لازم برای سربه‌سر ماهانه',calc.breakEven===null?'نیازمند قیمت، هزینه متغیر و ثابت معتبر':faNum(calc.breakEven)+' واحد'],
 ['سود یا زیان ماهانه برآوردی',calc.profit===null?'نیازمند تعداد فروش و هزینه‌های معتبر':formatMoney(calc.profit,calc.currency)],
 ['دوام نقدینگی بدون دریافت تازه',calc.runway===null?'نیازمند موجودی نقد و خروج ماهانه':faNum(calc.runway)+' ماه']
 ];
 if(activePage==='price')lines.pop();
 const next=$('#priceNext'), volume=parseAmount(state.finance.volume);
 next.hidden=activePage!=='price';
 if(!next.hidden){
  if(calc.margin===null)next.textContent='قدم اول: قیمت و هزینهٔ متغیر هر فروش را وارد کنید.';
  else if(calc.margin<=0)next.textContent='قدم بعد: قبل از تلاش برای فروش بیشتر، یک قیمت یا هزینهٔ متغیر جایگزین را امتحان کنید.';
  else if(calc.breakEven===null)next.textContent='هزینهٔ ثابت همان ماه را وارد کنید تا حداقل فروش مشخص شود؛ اگر واقعاً هزینه‌ای ندارید، صفر بنویسید.';
  else if(!Number.isInteger(volume))next.textContent='فروش ماهانهٔ قابل تحقق را به تعداد کامل وارد کنید و با نقطهٔ سربه‌سر بسنجید.';
  else if(volume===0&&calc.breakEven===0)next.textContent='هزینهٔ ثابت صفر ثبت شده، اما با فروش صفر نمی‌شود قیمت را ارزیابی کرد. اول هزینه‌های جاافتاده را چک کنید و یک فروش آزمایشی واقعی را بسنجید.';
  else if(volume<calc.breakEven)next.textContent='با فروش برآوردی، هزینهٔ ثابت جبران نمی‌شود. قیمت یا هزینه را تغییر دهید و فاصله تا فروش لازم را دوباره بررسی کنید.';
  else if(volume===calc.breakEven)next.textContent='فروش برآوردی روی حداقل تعداد لازم است. یک فروش کمتر را هم امتحان کنید تا حساسیت قیمت روشن شود.';
  else next.textContent='در این برآورد هزینه‌ها پوشش داده می‌شوند. قیمت را محدود امتحان کنید و فروش واقعی و هزینهٔ هر واحد را دوباره بسنجید.';
 }
 const noteButton=$('#downloadPriceNote'), ready=canPriceNote(calc);noteButton.hidden=!ready;noteButton.disabled=!ready;
 const trial=$('#priceReview');
 const testable=activePage==='price'&&calc.margin>0&&calc.breakEven!==null&&Number.isSafeInteger(volume)&&Number.isSafeInteger(calc.breakEven);
 trial.hidden=!testable;
 if(!testable)trial.open=false;
 if(testable){
  const gap=calc.breakEven-volume;
  $('#priceReviewDecision').textContent=gap>0?'فعلاً این قیمت را برای همهٔ فروش‌ها اعمال نکنید.':gap===0?'روی مرز سربه‌سر هستید.':'آزمون محدود این قیمت قابل بررسی است.';
  $('#priceReviewAction').textContent=gap>0?'مالک یا مسئول فروش: ابتدا بررسی کنید تأمین '+faNum(gap)+' فروشِ بیشتر در ماه واقع‌بینانه است یا نه. اگر نیست، یک قیمت یا هزینهٔ جایگزین را در همین‌جا دوباره بسنجید.':gap===0?'مالک یا مسئول فروش: پیش از تغییر سراسری، یک فروش کمتر را در محاسبه امتحان کنید و ببینید قیمت چقدر حاشیهٔ اطمینان دارد.':'مالک یا مسئول فروش: برای یک کالا یا خدمت، قیمت را در یک بازهٔ یک‌هفته‌ای امتحان کنید؛ تعداد فروش واقعی و هزینهٔ هر واحد را ثبت کنید.';
  if(volume===0&&calc.breakEven===0){
   $('#priceReviewDecision').textContent='صفر فروش نشانهٔ مناسب بودن قیمت نیست.';
   $('#priceReviewAction').textContent='مالک یا مسئول فروش: احتمال هزینه‌های جاافتاده مثل ابزار، مکان یا اشتراک را بررسی کنید. اگر هزینهٔ ثابت واقعاً صفر است، برای یک کالا یا خدمت فقط یک فروش آزمایشی را هدف بگیرید.';
  }
  $('#priceReviewCheck').textContent='معیار بازبینی: در پایان بازه، قیمت و هزینهٔ واقعی را دوباره وارد کنید. برای سنجش سربه‌سر ماهانه، تعداد واقعی و هزینهٔ ثابتِ همان ماه را کنار هم بگذارید؛ فروش یک هفته را مستقیم با حداقل ماهانه مقایسه نکنید.';
  if(volume===0&&calc.breakEven===0)$('#priceReviewCheck').textContent='معیار بازبینی: قیمت دریافت‌شده و هزینهٔ متغیر همان فروش را ثبت کنید. اگر فروشی انجام نشد، تقاضا هنوز معلوم نیست؛ قیمت برای اجرای گسترده تأیید نشده است.';

 }
 for(const row of lines){const div=document.createElement('div');div.className='fin-cell';
  const value=document.createElement('b');value.textContent=row[1];const label=document.createElement('span');label.textContent=row[0];div.append(value,label);root.append(div)}
 if(calc.warning){const note=document.createElement('div');note.className='fin-note';note.textContent=calc.warning;root.append(note)}
 comparePrice(calc);
}
function populateFinance(){for(const el of $$('[data-fin]'))el.value=state.finance[el.dataset.fin]??'';renderFinance()}
function renderPlan(){
 const p=state.profile;
 $('#planTitle').textContent='برنامه «'+(p.businessName||'کسب‌وکار من')+'»';
 $('#planMeta').textContent='تکمیل‌کننده: '+(p.owner||'بدون نام')+' · '+(profileNames.sectors[p.sector]||'سایر فعالیت‌ها')+' · '+(profileNames.sizes[p.size]||'')+(p.city?' · '+p.city:'');
 const header=$('#planSummary');header.replaceChildren();summary().forEach(line=>{const el=document.createElement('p');el.textContent=line;header.append(el)});
 const grid=$('#decisionGrid');grid.replaceChildren();
 GUIDE.stages.forEach((stage,i)=>{
  const data=stageDecisions(stage),card=document.createElement('article');card.className='decision';
  const name=document.createElement('h4');name.textContent=faNum(i+1)+' · '+stage.title;
  const content=document.createElement('p');if(!data.length){content.className='unanswered';content.textContent='هنوز اطلاعاتی وارد نشده است.'}
  else content.textContent=data.slice(0,2).map(x=>x.value).join('؛ ')+(data.length>2?' …':'');
  const edit=document.createElement('button');edit.type='button';edit.textContent='ویرایش این بخش';
  edit.addEventListener('click',()=>{state.step=i;save();go('wizard')});card.append(name,content,edit);grid.append(card);
 });
 const roadmap=$('#roadmap');roadmap.replaceChildren();
 actionPlan().forEach(phase=>{
  const section=document.createElement('div');section.className='roadmap-phase';
  const heading=document.createElement('h4');heading.textContent=phase.label;section.append(heading);
  for(const task of phase.items){
   const item=document.createElement('label');item.className='task';
   const check=document.createElement('input');check.type='checkbox';check.checked=Boolean(state.tasks[task.id]);check.addEventListener('change',()=>{state.tasks[task.id]=check.checked;save()});
   const text=document.createElement('span');text.textContent=task.label;item.append(check,text);section.append(item);
  }
  roadmap.append(section);
 });
 renderFinance();
}
function makeReport(){
 return{application:'small-business-guide',version:1,exportedAt:new Date().toISOString(),profile:{...state.profile},metrics:metrics(),summary:summary(),stages:GUIDE.stages.map((stage,i)=>({title:stage.title,chapters:stage.chapters,questions:stage.questions.map(q=>({question:q.label,response:answerText(q.id)||'هنوز پاسخ داده نشده',isUnknown:!meaningful(q.id)}))})),roadmap:actionPlan().map(phase=>({label:phase.label,tasks:phase.items.map(t=>({text:t.label,done:Boolean(state.tasks[t.id])}))})),financial:financeData()}; 
}
function buildHTMLReport(){
 const report=makeReport(),esc=escapeHTML;const prof=report.profile;
 const rows=report.stages.map(stage=>'<section class="step"><h2>'+esc(stage.title)+'</h2><div class="answers">'+stage.questions.map(q=>'<div class="qa"><strong>'+esc(q.question)+'</strong><p>'+esc(q.response)+'</p></div>').join('')+'</div></section>').join('');
 const tasks=report.roadmap.map(phase=>'<section class="period"><h2>'+esc(phase.label)+'</h2><ul>'+phase.tasks.map(t=>'<li>'+(t.done?'☑ ':'☐ ')+esc(t.text)+'</li>').join('')+'</ul></section>').join('');
 const f=report.financial;
 const fields=[['حاشیه سود هر فروش',f.margin===null?'نامشخص':formatMoney(f.margin,f.currency)],['فروش لازم برای سربه‌سر',f.breakEven===null?'نامشخص':faNum(f.breakEven)+' واحد'],['برآورد سود ماهانه',f.profit===null?'نامشخص':formatMoney(f.profit,f.currency)],['دوام نقدینگی بدون دریافت تازه',f.runway===null?'نامشخص':faNum(f.runway)+' ماه']];
 const fin=fields.map(x=>'<p><b>'+esc(x[0])+'</b>: '+esc(x[1])+'</p>').join('');
 const style='*{box-sizing:border-box}body{font-family:Tahoma,Arial,sans-serif;max-width:1050px;margin:auto;padding:22px;color:#163b2e;direction:rtl;line-height:1.9}header{background:linear-gradient(120deg,#144735,#27674e);color:white;padding:22px;border-radius:15px}h1{margin:0;font-size:24px}header p{margin:4px 0 0}h2{font-size:16px;color:#1e6347;margin:0 0 12px}.intro{padding:15px;border:1px solid #dce9dd;background:#f2f7f1;border-radius:12px;margin:16px 0}.step{border:1px solid #deeadf;padding:13px;border-radius:12px;margin:10px 0;break-inside:avoid}.answers{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.qa{background:#fbfdfb;padding:9px;border-radius:8px}.qa strong{font-size:12px}.qa p{font-size:12px;margin:3px 0 0;color:#43614c}.period{break-inside:avoid;border:1px solid #dce9dd;border-radius:10px;padding:12px}.phases{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.period li{font-size:12px;padding:3px}.small{font-size:11px;color:#607b68}.fin{margin-top:16px;padding:13px;border-radius:11px;background:#f7f9f5}.fin p{font-size:12px;margin:5px}@media(max-width:700px){.answers,.phases{grid-template-columns:1fr}}@page{size:A4;margin:11mm}@media print{body{padding:0}header{border-radius:0}.step{break-inside:avoid}}';
 return '<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>برنامه کسب‌وکار '+esc(prof.businessName)+'</title><style>'+style+'</style></head><body><header><h1>برنامه راه‌اندازی و رشد «'+esc(prof.businessName||'کسب‌وکار من')+'»</h1><p>تکمیل‌کننده: '+esc(prof.owner||'بدون نام')+' · '+esc(profileNames.sectors[prof.sector]||'سایر فعالیت‌ها')+' · '+esc(new Date().toLocaleDateString('fa-IR'))+'</p></header><div class="intro">'+report.summary.map(x=>'<p>'+esc(x)+'</p>').join('')+'</div><h2>پاسخ‌های ۱۰ مرحله</h2>'+rows+'<h2>برنامه اقدام ۹۰روزه</h2><div class="phases">'+tasks+'</div><div class="fin"><h2>محاسبات مالی اختیاری</h2>'+fin+'<p class="small">مقادیر تنها بر اساس داده‌های اعلام‌شده محاسبه شده‌اند؛ این گزارش تأییدیه بازار، مجوز یا پیش‌بینی قطعی نیست.</p></div><p class="small">چارچوب مسیر برگرفته از توالی موضوعات کتاب راهنمای شروع کسب‌وکار کوچینگ، با بازنویسی پرسش‌ها برای تمام صنایع و کسب‌وکارهای کوچک و متوسط است.</p></body></html>';
}
function downloadBlob(data,name,type){
 const blob=new Blob([data],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2500);
}
function downloadReport(){
 const safeName=(state.profile.businessName||'کسب-وکار').replace(/[^\p{L}\p{N}-]+/gu,'-').slice(0,50);
 downloadBlob(buildHTMLReport(),'برنامه-کسب-وکار-'+safeName+'.html','text/html;charset=utf-8');
 toast('فایل برنامه ساخته شد');
}
function backup(){
 const payload={application:'small-business-guide',version:1,exportedAt:new Date().toISOString(),data:state};
 downloadBlob(JSON.stringify(payload,null,2),'پشتیبان-کسب-وکار-'+new Date().toISOString().slice(0,10)+'.json','application/json;charset=utf-8');closeMenu();
}
function restore(file){
 if(!file)return;
 if(file.size>2000000){toast('حجم فایل پشتیبان بیش از حد است');return}
 const reader=new FileReader();
 reader.onload=()=>{
  try{
   const obj=JSON.parse(reader.result);if(obj.application!=='small-business-guide'||obj.version!==1||!obj.data?.profile||!obj.data?.answers||typeof obj.data.answers!=='object')throw Error('فرمت نامعتبر');
   if(!confirm('داده‌های این فایل جایگزین پروژه فعلی شوند؟'))return;
   const d=obj.data;
   state={...fresh(),...d,profile:{...profileDefaults,...d.profile},answers:d.answers||{},notes:d.notes||{},finance:d.finance||{},tasks:d.tasks||{},step:Number.isInteger(d.step)?Math.max(0,Math.min(9,d.step)):0};
   save();populateProfile();populateFinance();go('home');toast('فایل پشتیبان بازیابی شد');
  }catch{toast('فایل پشتیبان معتبر نیست')}
 };
 reader.readAsText(file);closeMenu();
}
function reset(){
 if(!confirm('اطلاعات همین کسب‌وکار پاک شود؟ این کار قابل بازگشت نیست.'))return;
 state=fresh();save();populateProfile();populateFinance();go('home');closeMenu();toast('اطلاعات این مدل پاک شد');
}
function setupInstall(){
 window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installEvent=event;$('#installBtn').textContent='نصب برنامه'});
 $('#installBtn').addEventListener('click',async()=>{
  closeMenu();
  if(installEvent){await installEvent.prompt();await installEvent.userChoice;installEvent=null;return}
  window.location.href='./install.html';
 });
 if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{}));
}
function init(){
 $$('#profileForm [name]').forEach(el=>{el.addEventListener('input',()=>{state.profile[el.name]=el.value;save()});el.addEventListener('change',()=>{state.profile[el.name]=el.value;save()})});
 $('#profileForm').addEventListener('submit',event=>{event.preventDefault();if(saveProfile())go('wizard')});
 $$('[data-go]').forEach(b=>b.addEventListener('click',()=>launch(b.dataset.go)));
 $$('[data-nav]').forEach(b=>b.addEventListener('click',()=>launch(b.dataset.nav)));
 $('#projectPicker').addEventListener('change',event=>switchProject(event.target.value));
 $('#addProject').addEventListener('click',addProject);
 $('#previousStep').addEventListener('click',()=>moveStep(-1));
 $('#nextStep').addEventListener('click',()=>moveStep(1));
 $('#skipStep').addEventListener('click',()=>moveStep(1));
 $('#downloadReport').addEventListener('click',downloadReport);
 $('#downloadPriceNote').addEventListener('click',priceNote);
 $('#downloadCashNote').addEventListener('click',cashNote);
 $('#clearCashNote').addEventListener('click',()=>{clearCashInputs();$('#cashOpening').focus()});
 cashFields.forEach(id=>$('#'+id).addEventListener('input',renderCash));
 $('#printReport').addEventListener('click',()=>{go('plan');window.print()});
 $('#backupBtn').addEventListener('click',backup);
 $('#restoreBtn').addEventListener('click',()=>$('#restoreFile').click());
 $('#restoreFile').addEventListener('change',event=>{restore(event.target.files[0]);event.target.value=''});
 $('#resetBtn').addEventListener('click',reset);
 $$('[data-fin]').forEach(el=>el.addEventListener('input',()=>{state.finance[el.dataset.fin]=el.value;save();renderFinance()}));
 populateProfile();populateFinance();renderProjectPicker();setupInstall();const view=new URLSearchParams(location.search).get('view');go(view==='price'||view==='cash'?view:'home');
}
document.addEventListener('DOMContentLoaded',init);
})();
