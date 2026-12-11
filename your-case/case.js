"use strict";
const $=id=>document.getElementById(id);
const blueprints={
people:["رفتار سازمانی و منابع انسانی",/تیم|کارکن|انگیز|نارضای|تعارض|استخدام|عملکرد|استعداد|ترک خدمت|بازخورد/i,"عملکرد را با یک علت توضیح ندهید. توانایی و آموزش، انگیزش، و فرصت یا اختیار انجام کار را جداگانه بررسی کنید.","با دو عضو تیم جداگانه گفت‌وگو کنید. به‌جای پرسش کلی، بخواهید آخرین موقعیتی را شرح دهند که نتوانستند کار را طبق انتظار انجام دهند.","یک مانع مشخص را برای یک تیم بردارید و در دو نوبت تکمیل به‌موقع کار یا دوباره‌کاری را بسنجید.","../organizational-behavior/","آزمایشگاه رفتار سازمانی"],
strategy:["راهبرد و اجرا",/راهبرد|استراتژ|اهداف|اولویت|شاخص|بودجه|okr|kpi/i,"هدف، شاخص نتیجه و اقدام را از هم جدا کنید. انجام فعالیت لزوماً به معنی رسیدن به هدف نیست.","یک نتیجهٔ قابل‌مشاهده تعریف کنید. برای آن یک خط مبنا، یک موعد، یک نفر مسئول و حداکثر دو اقدام بنویسید.","در مرور هفتگی، فاصلهٔ نتیجه با خط مبنا و دلیل انحراف را ثبت کنید؛ اقدام بدون اثر را بازبینی کنید.","../management-tools/kpi-dashboard/","داشبورد شاخص‌ها"],
customer:["بازاریابی و مشتری",/بازار|مشتری|فروش|تبلیغ|کمپین|جذب خریدار|کانال/i,"میان دیده‌شدن، تبدیل به خرید و خرید دوباره فرق بگذارید. نخست معلوم کنید افت در کدام مرحله رخ می‌دهد.","دادهٔ یک کانال را از نمایش تا خرید در یک بازهٔ یکدست مرور کنید. با چند نفر از کسانی که خرید نکرده‌اند نیز صحبت کنید.","در صورت امکان دو پیشنهاد هم‌ارزش را در گروه‌های مشابه مقایسه کنید؛ نرخ خرید خالص و هزینهٔ جذب را بسنجید.","../management-tools/advertising-budget/","بودجهٔ تبلیغات"],
model:["استارتاپ و مدل کسب‌وکار",/مدل کسب|استارت|بوم|ارزش پیشنهادی|قیمت‌گذاری|محصول جدید|درآمد/i,"فرضیهٔ نیاز مشتری، ارزش پیشنهادی و اقتصاد هر فروش را جداگانه بسنجید؛ استقبال شفاهی جای خرید را نمی‌گیرد.","با چند مشتری احتمالی دربارهٔ آخرین بارِ تجربهٔ مسئله گفت‌وگو کنید. ابتدا راهِ فعلی و هزینه‌اش را بفهمید؛ بعد پیشنهادتان را مطرح کنید.","یک عرضهٔ محدود تعریف کنید و سه عدد را ثبت کنید: نرخ پذیرش، حاشیهٔ پس از هزینهٔ تحویل، و تکرار خرید.","../management-tools/","فهرست ابزارهای کسب‌وکار"],
change:["فرایند و تحول سازمانی",/فرایند|فرآیند|تأخیر|تاخیر|گلوگاه|دوباره‌کاری|تحول|تحویل|صف انتظار/i,"جریان کار و توقف بین واحدها را بررسی کنید. فعالیت واحدها را با نتیجهٔ کل فرایند یکی نگیرید.","مسیر یک پروندهٔ معمولی و یک پروندهٔ دیررس را از ابتدا تا تحویل بنویسید. زمان کار واقعی و زمان انتظار را جدا ثبت کنید.","یک نقطهٔ تحویل را تغییر دهید و زمان انتظار و نرخ برگشت پرونده را قبل و بعد در پرونده‌های مشابه مقایسه کنید.","../management-tools/","فهرست ابزارهای فرایند و تحول"],
lead:["رهبری و تصمیم مدیرعامل",/مدیرعامل|مدیر عامل|رهبری|تفویض|اختیار|حاکمیت|مالک|هیئت‌مدیره/i,"میان تصمیم‌های راهبردی و تصمیم‌های قابل‌واگذاری فرق بگذارید. واگذاریِ مسئولیت بدون اختیار، صف تصمیم را کوتاه نمی‌کند.","سه تصمیم تکراری هفتهٔ گذشته را بنویسید و برای هر یک حدود اختیار، مسئول و شرایط ارجاع به مدیر بالاتر را روشن کنید.","یکی را برای دو هفته واگذار کنید؛ زمان دریافت تصمیم و تعداد ارجاع‌های خارج از قاعده را بسنجید.","../organizational-behavior/","تمرین‌های رفتاری مدیران"],
other:["صورت‌بندی مسئله",/$^/,"نشانه را از علت جدا کنید. دو توضیح رقیب بنویسید و مشخص کنید چه شاهدی می‌تواند هرکدام را رد کند.","یک نمونهٔ تازه را انتخاب کنید. ثبت کنید قرار بود چه شود، چه شد، و اختلاف در کدام نقطه رخ داد.","یک تغییر کوچک و برگشت‌پذیر را روی نمونه‌ای محدود اجرا کنید و یک شاخص مرتبط را قبل و بعد بسنجید.","../management-tools/","مرور ابزارهای مدیریت"]
};
const hints={ob:"آزمایشگاه رفتار سازمانی",flow:"آزمایشگاه غرقگی",motivation:"ابزار انگیزش",perception:"ابزار ادراک",attribution:"آزمایشگاه اسناد",personality:"آزمایشگاه شخصیت",ei:"آزمایشگاه هوش هیجانی",johari:"پنجرهٔ جوهری",talent:"آزمایشگاه کشف استعدادها",resume:"رزومه‌ساز HB",tools:"ابزارهای مدیریت",hub:"HB Hub"};
const entryKey=new URLSearchParams(location.search).get("from")||"";
if(Object.hasOwn(hints,entryKey)){$("entry").textContent="از «"+hints[entryKey]+"» وارد این خدمت شده‌اید.";$("entry").hidden=false;if(!["tools","hub"].includes(entryKey))$("topic").value="people";}
const linkedTool=new URLSearchParams(location.search).get("tool")||"";
const prefixTopics={strategy:"strategy",marketing:"customer",growth:"model",people:"people",leadership:"lead",operations:"change",brand:"customer",negotiation:"lead"};
if(entryKey==="tools"&&/^[a-z0-9-]{1,45}$/.test(linkedTool)){
 const key=linkedTool.split("-")[0];if(Object.hasOwn(prefixTopics,key))$("topic").value=prefixTopics[key];
}
const toolPrompt={motivation:"دو موقعیت مشابه را کنار هم بگذارید و تفاوت در اختیار، شایستگی و رابطه را بررسی کنید.", flow:"یک کار مشخص را انتخاب کنید و چالش و مهارت را جداگانه بسنجید؛ در دفعات بعد فقط یکی را تغییر دهید.", perception:"برای برداشت اولیهٔ خود دو شاهد موافق و یک شاهد ناسازگار پیدا کنید.", attribution:"قبل از نسبت‌دادن رفتار به فرد، بررسی کنید دیگران در همان موقعیت چه کرده‌اند و آیا خود فرد همیشه این رفتار را دارد.", personality:"به‌جای برچسب شخصیتی، یک رفتار مشاهده‌شده را در دو موقعیت مقایسه کنید.", ei:"لحظهٔ شروع هیجان، واکنش اولیه و یک واکنش جایگزین را ثبت کنید.", johari:"با رضایت یک همکار، یک نمونهٔ روشن از رفتاری را بخواهید که خودتان کمتر متوجه آن می‌شوید.", talent:"یک موقعیت واقعی و یک مثال ناسازگار ثبت کنید. مشاهدهٔ منفرد را نتیجهٔ آزمون ندانید.", resume:"یک شرط مهم آگهی را انتخاب کنید و آن را به یک دستاورد مستند رزومه پیوند دهید؛ ادعای بی‌شاهد اضافه نکنید."};
let audioUrl="", fileToken=0, sections=[];
const clean=id=>$(id).value.trim();
const msg=(id,s)=>{$(id).textContent=s};
function fSize(f,max){return f&&f.size>0&&f.size<=max}
$("doc").addEventListener("change",async e=>{
 const token=++fileToken,f=e.target.files[0];if(!f)return;
 if(!fSize(f,150000)||!(/\.(txt|md|csv)$/i.test(f.name))) {msg("fileStatus","یک فایل متنی با حجم حداکثر ۱۵۰ کیلوبایت انتخاب کنید.");return;}
 try{const t=new TextDecoder("utf-8",{fatal:true}).decode(await f.arrayBuffer()).replace(/^\uFEFF/,"").trim();if(token!==fileToken)return;
 if(!t||/[\u0000-\u0008]/.test(t))throw Error();
 const prior=clean("problem"),next=prior?prior+"\n\n"+t:t;
 if(next.length>8000){msg("fileStatus","متن وارد نشد: مجموع متن بیش از ۸۰۰۰ نویسه است. گزیده‌ای کوتاه‌تر وارد کنید.");return;}
 $("problem").value=next;msg("fileStatus","متن فایل اضافه شد. پیش از تحلیل، آن را بازبینی کنید.");
 }catch{if(token===fileToken)msg("fileStatus","خواندن فایل ممکن نشد. آن را با قالب UTF-8 ذخیره کنید یا متن را اینجا بچسبانید.");}
});
$("audiofile").addEventListener("change",e=>{
 const f=e.target.files[0];if(audioUrl)URL.revokeObjectURL(audioUrl);audioUrl="";const player=$("audio");player.removeAttribute("src");player.load();player.hidden=true;
 if(!f)return;if(!fSize(f,20*1024*1024)||!(/\.(mp3|wav|ogg|m4a|aac|webm|flac)$/i.test(f.name)||f.type.startsWith("audio/"))){msg("fileStatus","یک فایل صوتی با حجم حداکثر ۲۰ مگابایت انتخاب کنید.");return;}
 audioUrl=URL.createObjectURL(f);player.src=audioUrl;player.hidden=false;msg("fileStatus","صوت برای مرور در دستگاه آماده است؛ متن یا خلاصه را برای تحلیل بنویسید.");
});
function choose(topic,text){
 if(Object.hasOwn(blueprints,topic))return {key:topic,auto:false};
 const keys=Object.keys(blueprints).filter(k=>k!=="other"&&blueprints[k][1].test(text));
 return {key:keys.length===1?keys[0]:"other",auto:true};
}
const el=(tag,text)=>{const a=document.createElement(tag);a.textContent=text;return a;};
$("caseform").addEventListener("submit",e=>{
 e.preventDefault();
 const problem=clean("problem"),goal=clean("goal"),proof=clean("proof"),lim=clean("limit"),role=clean("role"),scope=clean("scope");
 if(problem.length<12&&!(goal.length>=8&&proof.length>=8)){
  msg("message","برای ساخت پاسخ، مسئله را در یک جمله یا با دو فیلد «نتیجهٔ مطلوب» و «شاهد فعلی» توضیح دهید. انتخاب یا پخش صوت به‌تنهایی کافی نیست.");$("problem").focus();return;
 }
 msg("message","");
 const picked=choose(clean("topic"),[problem,goal,proof].join(" "));const [name,,theory,action,exercise,href,kit]=blueprints[picked.key];
 const whole=clean("depth")==="whole";
 const c="حوزه: "+name+(picked.auto?" (پیشنهاد سامانه؛ از منوی حوزه قابل تغییر)":"")+(role?"\nنقش: "+role:"")+(scope?"\nدامنه: "+scope:"")+"\nموقعیت: "+(problem||"با نتیجهٔ مطلوب و شاهد زیر توضیح داده شده است.")+"\nنتیجهٔ مطلوب: "+(goal||"هنوز تعریف نشده؛ یک تغییر قابل‌اندازه‌گیری بنویسید.")+"\nشاهد فعلی: "+(proof||"ثبت نشده؛ یک نمونهٔ واقعی و بی‌نام ثبت کنید.")+(lim?"\nقید اجرا: "+lim:"");
 sections=[["صورت‌مسئلهٔ قابل بررسی",c],["لنز نظری",theory],["اقدام اول",action],["تمرین و معیار ارزیابی",exercise+(lim?" پیش از شروع کنترل کنید اقدام در این محدودیت شدنی باشد.":"")]];
 if(Object.hasOwn(toolPrompt,entryKey)&&picked.key==="people")sections.push(["تمرین مرتبط با ابزار مبدأ",toolPrompt[entryKey]]);
 if(whole)sections.push(["طرح اولیهٔ مداخله","۱. مشاهده و خط مبنا: شاخص فعلی، دوره، نمونه و واحد سنجش را ثبت کنید.\n۲. اجرای محدود: مسئول، موعد، حدود اختیار و محدودهٔ آزمون را روشن کنید.\n۳. بازبینی: نتیجهٔ قبل و بعد، پیامد ناخواسته و یک توضیح رقیب را بنویسید. سپس دربارهٔ توقف، اصلاح یا گسترش تصمیم بگیرید."],["چه چیزی هنوز معلوم نیست؟",proof?"شاهد فعلی را با داده یا مشاهده‌ای مستقل بررسی کنید؛ یک مورد به‌تنهایی علت را ثابت نمی‌کند.":"تا شاهدی از وضع موجود ثبت نشود، نمی‌توان گفت کدام علت محتمل‌تر است."]);
 const out=$("output");out.replaceChildren();for(const [head,body] of sections){const sec=document.createElement("section");sec.append(el("h3",head),el("p",body));out.append(sec);}
 const a=el("a",kit+" ←");a.href=href;out.append(a);$("result").hidden=false;$("outtitle").focus();
});
$("download").onclick=()=>{if(!sections.length)return;const d=document.implementation.createHTMLDocument("پاسخ اولیهٔ مسئلهٔ شما | HB");d.documentElement.lang="fa";d.documentElement.dir="rtl";const meta=d.createElement("meta");meta.charset="utf-8";d.head.prepend(meta);const css=d.createElement("style");css.textContent="body{font:17px/1.9 Tahoma,sans-serif;max-width:780px;margin:32px auto;padding:0 18px}p{white-space:pre-line;overflow-wrap:anywhere}";d.head.append(css);d.body.append(el("h1","پاسخ اولیهٔ مسئلهٔ شما"),el("p","گزارش قاعده‌محور؛ جایگزین تشخیص یا طراحی اختصاصی نیست."));for(const [title,txt] of sections)d.body.append(el("h2",title),el("p",txt));const u=URL.createObjectURL(new Blob(["<!doctype html>\n",d.documentElement.outerHTML],{type:"text/html;charset=utf-8"}));const a=document.createElement("a");a.href=u;a.download="HB-case-report-fa.html";a.click();setTimeout(()=>URL.revokeObjectURL(u),1500);};
$("print").onclick=()=>window.print();
