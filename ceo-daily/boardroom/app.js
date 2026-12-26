'use strict';
const by=id=>document.getElementById(id),day=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tehran'}).format(new Date());
function read(key){try{const v=JSON.parse(localStorage.getItem(key)||'{}');return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}catch{return {}}}
const daily=read('hb-ceo-daily-progress-v1'),growth=read('hb-board-v1'),key='hb-ceo-boardroom-draft-v1',draft=read(key);
const cases=[
 {id:'behavior',type:'growth',title:'قرارداد مدیر کارخانه را تمدید می‌کنید؟',focus:'اعتبار گزارش و شواهد مستقل',url:'../growth/?case=behavior'},
 {id:'strategy',type:'growth',title:'اگر شیراز را بگیریم، تهران چه می‌شود؟',focus:'تعهد برگشت‌پذیر و تخصیص سرمایه',url:'../growth/?case=strategy'},
 {id:'hr',type:'growth',title:'بعد از شما چه کسی امضا می‌کند؟',focus:'انتقال واقعی اختیار',url:'../growth/?case=hr'},
 {id:'5',type:'daily',title:'قرارداد بزرگ، پولِ دیررس',focus:'حد ریسک نقدینگی مصوب',url:'../?day=5'},
 {id:'6',type:'daily',title:'خبر بد، قبل از رأی',focus:'تفکیک یافتهٔ قطعی و موضوع نامعلوم',url:'../?day=6'},
 {id:'10',type:'daily',title:'۲۴ میلیارد را یک‌جا خرج می‌کنید؟',focus:'آزادسازی مرحله‌ای سرمایه',url:'../?day=10'}
];
const validDate=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x);
function el(tag,text,cls){const node=document.createElement(tag);node.textContent=text;if(cls)node.className=cls;return node}
function done(c){const r=c.type==='growth'?growth[c.id]?.last:daily[c.id];return !!(r&&validDate(c.type==='growth'?r.date:r.completedOn));}
for(const c of cases){const card=el('article','','work-card'),link=el('a','بررسی پرونده ←');link.href=c.url;link.setAttribute('aria-label','بررسی پرونده: '+c.title);card.append(el('h3',c.title),el('p',c.focus),el('p',done(c)?'تمرین تکمیل‌شده در این دستگاه':'در انتظار تکمیل','tagline'),link);by('board-cases').append(card);const opt=el('option',c.title);opt.value=c.id;by('case').append(opt)}
const fields=['case','question','decision','owner','deadline','evidence'];
if(cases.some(c=>c.id===draft.case))by('case').value=draft.case;
for(const k of fields.slice(1))if(typeof draft[k]==='string')by(k).value=draft[k].slice(0,Number(by(k).maxLength));
function data(){return Object.fromEntries(fields.map(k=>[k,by(k).value.trim()]));}
const status=msg=>by('save-status').textContent=msg;
function validate(){if(!by('minute').reportValidity())return false;if(!fields.every(k=>data()[k])){status('تمام سطرهای برگه را کامل کنید.');return false}return true}
by('minute').onsubmit=e=>{e.preventDefault();if(!validate())return;try{localStorage.setItem(key,JSON.stringify({...data(),updatedOn:day()}));status('برگهٔ تصمیم در این مرورگر ذخیره شد.')}catch{status('ذخیره ممکن نشد؛ می‌توانید همان برگه را دانلود کنید.')}};
by('download').onclick=()=>{if(!validate())return;const d=data(),c=cases.find(x=>x.id===d.case);const text=['صبح مدیرعامل · یادداشت شخصی تمرین هیئت‌مدیره',c.title,'موضوع: '+d.question,'تصمیم پیشنهادی: '+d.decision,'مسئول: '+d.owner,'موعد: '+d.deadline,'شاهد بازبینی: '+d.evidence,'این سند صورت‌جلسه رسمی هیئت‌مدیره نیست.'].join('\n\n');const a=document.createElement('a'),url=URL.createObjectURL(new Blob(['\ufeff'+text],{type:'text/plain;charset=utf-8'}));a.href=url;a.download='HB-CEO-board-note.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);status('دانلود برگه آماده شد.')};
let clearPending=false;by('clear').onclick=()=>{if(!clearPending){clearPending=true;by('clear').textContent='تأیید پاک‌کردن فقط همین برگه';status('برای پاک‌کردن برگه، یک بار دیگر تأیید کنید.');return;}try{localStorage.removeItem(key);by('minute').reset();status('فقط برگهٔ تصمیم پاک شد؛ سوابق تمرین محفوظ‌اند.')}catch{status('مرورگر اجازه پاک‌کردن نمی‌دهد.')}clearPending=false;by('clear').textContent='پاک‌کردن پیش‌نویس'};
by('minute').oninput=()=>{if(clearPending){clearPending=false;by('clear').textContent='پاک‌کردن پیش‌نویس';status('')}};
