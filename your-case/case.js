"use strict";
const $=id=>document.getElementById(id);
const blueprints={
people:["رفتار سازمانی و منابع انسانی",/تیم|کارکن|انگیز|نارضای|تعارض|استخدام|عملکرد|استعداد|ترک خدمت|بازخورد/i,"عملکرد را با یک علت توضیح ندهید. توانایی و آموزش، انگیزش، و فرصت یا اختیار انجام کار را جداگانه بررسی کنید.","با دو عضو تیم جداگانه گفت‌وگو کنید. به‌جای پرسش کلی، بخواهید آخرین موقعیتی را شرح دهند که نتوانستند کار را طبق انتظار انجام دهند.","یک مانع مشخص را برای یک تیم بردارید و در دو نوبت تکمیل به‌موقع کار یا دوباره‌کاری را بسنجید.","../organizational-behavior/","آزمایشگاه رفتار سازمانی"],
strategy:["راهبرد و اجرا",/راهبرد|استراتژ|اهداف|اولویت|شاخص|بودجه|okr|kpi/i,"هدف، شاخص نتیجه و اقدام را از هم جدا کنید. انجام فعالیت لزوماً به معنی رسیدن به هدف نیست.","یک نتیجهٔ قابل‌مشاهده تعریف کنید. برای آن یک خط مبنا، یک موعد، یک نفر مسئول و حداکثر دو اقدام بنویسید.","در مرور هفتگی، فاصلهٔ نتیجه با خط مبنا و دلیل انحراف را ثبت کنید؛ اقدام بدون اثر را بازبینی کنید.","../management-tools/kpi-dashboard/","داشبورد شاخص‌ها"],
customer:["بازاریابی و مشتری",/بازار|مشتری|فروش|تبلیغ|کمپین|جذب خریدار|کانال/i,"میان دیده‌شدن، تبدیل به خرید و خرید دوباره فرق بگذارید. نخست معلوم کنید افت در کدام مرحله رخ می‌دهد.","دادهٔ یک کانال را از نمایش تا خرید در یک بازهٔ یکدست مرور کنید. با چند نفر از کسانی که خرید نکرده‌اند نیز صحبت کنید.","در صورت امکان دو پیشنهاد هم‌ارزش را در گروه‌های مشابه مقایسه کنید؛ نرخ خرید خالص و هزینهٔ جذب را بسنجید.","../management-tools/advertising-budget/","بودجهٔ تبلیغات"],
model:["استارتاپ و مدل کسب‌وکار",/مدل کسب|استارت|بوم|ارزش پیشنهادی|قیمت‌گذاری|محصول جدید|درآمد/i,"فرضیهٔ نیاز مشتری، ارزش پیشنهادی و اقتصاد هر فروش را جداگانه بسنجید؛ استقبال شفاهی جای خرید را نمی‌گیرد.","با چند مشتری احتمالی دربارهٔ آخرین بارِ تجربهٔ مسئله گفت‌وگو کنید. ابتدا راهِ فعلی و هزینه‌اش را بفهمید؛ بعد پیشنهادتان را مطرح کنید.","یک عرضهٔ محدود تعریف کنید و سه عدد را ثبت کنید: نرخ پذیرش، حاشیهٔ پس از هزینهٔ تحویل، و تکرار خرید.","../management-tools/","فهرست ابزارهای کسب‌وکار"],
change:["فرایند و تحول سازمانی",/فرایند|فرآیند|تأخیر|تاخیر|گلوگاه|دوباره‌کاری|تحول|تحویل|صف انتظار/i,"جریان کار و توقف بین واحدها را بررسی کنید. فعالیت واحدها را با نتیجهٔ کل فرایند یکی نگیرید.","مسیر یک پروندهٔ معمولی و یک پروندهٔ دیررس را از ابتدا تا تحویل بنویسید. زمان کار واقعی و زمان انتظار را جدا ثبت کنید.","یک نقطهٔ تحویل را تغییر دهید و زمان انتظار و نرخ برگشت پرونده را قبل و بعد در پرونده‌های مشابه مقایسه کنید.","../management-tools/","فهرست ابزارهای فرایند و تحول"],
lead:["رهبری و تصمیم مدیرعامل",/مدیرعامل|مدیر عامل|رهبری|تفویض|اختیار|حاکمیت|مالک|هیئت‌مدیره/i,"میان تصمیم‌های راهبردی و تصمیم‌های قابل‌واگذاری فرق بگذارید. واگذاریِ مسئولیت بدون اختیار، صف تصمیم را کوتاه نمی‌کند.","سه تصمیم تکراری هفتهٔ گذشته را بنویسید و برای هر یک حدود اختیار، مسئول و شرایط ارجاع به مدیر بالاتر را روشن کنید.","یکی را برای دو هفته واگذار کنید؛ زمان دریافت تصمیم و تعداد ارجاع‌های خارج از قاعده را بسنجید.","../organizational-behavior/","تمرین‌های رفتاری مدیران"],
public:["رفتار و رهبری در بخش دولتی",/وزارت|دولتی|دولت|شهروند|مراجعان|خدمت عمومی|غیرانتفاعی/i,"اختیار رسمی، منافع عمومی، پاسخگویی و مشارکت ذی‌نفعان را هم‌زمان در تصمیم بررسی کنید.","برای یک تصمیم، مسئول قانونی، مجری و گروه‌های متاثر را مشخص کنید و شواهد هر گروه را بگیرید.","پیش و پس از اجرای محدود، زمان خدمت، دسترسی و شکاف نتیجه میان گروه‌ها را مقایسه کنید.","../management-tools/leadership/?book=public","آزمایشگاه رفتار سازمانی بخش دولتی"],
"hr-strategy":["استراتژی منابع انسانی",/تروست|جبران خدمت|راهبرد منابع انسانی|استراتژی منابع انسانی|نیرویاب|تأمین نیرو/i,"مسئلهٔ کسب‌وکار را به نقش حیاتی، موضوع HR و یک انتخاب روشن پیوند دهید. تناسب ثبات و چابکی به زمینه بستگی دارد.","برای یک نقش، اهمیت راهبردی، دشواری تأمین و حجم نیاز را جداگانه با شاهد بررسی کنید.","دو گزینهٔ HR را با یک معیار کسب‌وکار، یک معیار مربوط به نقش و موعد بازبینی مقایسه کنید.","../management-tools/leadership/?book=trost","استراتژی منابع انسانی آرمین تروست"],
finance:["مالی و سرمایه‌گذاری",/سرمایه‌گذاری|جریان نقد|هزینه|نقدینگی|قیمت تمام/i,"هزینهٔ قطعی، جریان افزایشی و فرض‌های برآورد را از هم جدا کنید.","در یک بازهٔ یکدست، ارقام واقعی و فرض‌های تصمیم را جدا ثبت کنید.","گزینه‌ها را با تغییر یک فرض تعیین‌کننده مقایسه کنید و آستانهٔ بازبینی را روشن کنید.","../management-tools/?category=finance","ابزارهای مالی"],
other:["صورت‌بندی مسئله",/$^/,"نشانه را از علت جدا کنید. دو توضیح رقیب بنویسید و مشخص کنید چه شاهدی می‌تواند هرکدام را رد کند.","یک نمونهٔ تازه را انتخاب کنید. ثبت کنید قرار بود چه شود، چه شد، و اختلاف در کدام نقطه رخ داد.","یک تغییر کوچک و برگشت‌پذیر را روی نمونه‌ای محدود اجرا کنید و یک شاخص مرتبط را قبل و بعد بسنجید.","../management-tools/","مرور ابزارهای مدیریت"]
};
const hints={ob:"آزمایشگاه رفتار سازمانی",flow:"آزمایشگاه غرقگی",motivation:"ابزار انگیزش",perception:"ابزار ادراک",attribution:"آزمایشگاه اسناد",personality:"آزمایشگاه شخصیت",ei:"آزمایشگاه هوش هیجانی",johari:"پنجرهٔ جوهری",talent:"آزمایشگاه کشف استعدادها",resume:"رزومه‌ساز HB",tools:"ابزارهای مدیریت",hub:"HB Hub"};
const entryKey=new URLSearchParams(location.search).get("from")||"";
if(Object.hasOwn(hints,entryKey)){$("entry").textContent="از «"+hints[entryKey]+"» وارد این خدمت شده‌اید.";$("entry").hidden=false;if(!["tools","hub"].includes(entryKey))$("topic").value="people";}
const params=new URLSearchParams(location.search);
const linkedTool=params.get("tool")||"";
const book=entryKey==="leadership"&&Object.hasOwn(window.HB_LEADERSHIP,linkedTool)?window.HB_LEADERSHIP[linkedTool]:null;
const module=book?.modules.find(item=>item.key===params.get("module"));
const app=entryKey==="app"&&Object.hasOwn(window.HB_CASE_APPS,linkedTool)?window.HB_CASE_APPS[linkedTool]:null;
if(book||app){
 $("entry").textContent=book?[book.title,module?.title].filter(Boolean).join(" · "):app[0];
 $("entry").hidden=false;
 $("topic").value=book?book.topic:app[1];
}
const prefixTopics={strategy:"strategy",marketing:"customer",growth:"model",people:"people",leadership:"lead",operations:"change",finance:"finance",brand:"customer",negotiation:"lead"};
if(entryKey==="tools"&&/^[a-z0-9-]{1,45}$/.test(linkedTool)){
 const key=linkedTool.split("-")[0];if(Object.hasOwn(prefixTopics,key))$("topic").value=prefixTopics[key];
}
const toolPrompt={motivation:"دو موقعیت مشابه را کنار هم بگذارید و تفاوت در اختیار، شایستگی و رابطه را بررسی کنید.", flow:"یک کار مشخص را انتخاب کنید و چالش و مهارت را جداگانه بسنجید؛ در دفعات بعد فقط یکی را تغییر دهید.", perception:"برای برداشت اولیهٔ خود دو شاهد موافق و یک شاهد ناسازگار پیدا کنید.", attribution:"قبل از نسبت‌دادن رفتار به فرد، بررسی کنید دیگران در همان موقعیت چه کرده‌اند و آیا خود فرد همیشه این رفتار را دارد.", personality:"به‌جای برچسب شخصیتی، یک رفتار مشاهده‌شده را در دو موقعیت مقایسه کنید.", ei:"لحظهٔ شروع هیجان، واکنش اولیه و یک واکنش جایگزین را ثبت کنید.", johari:"با رضایت یک همکار، یک نمونهٔ روشن از رفتاری را بخواهید که خودتان کمتر متوجه آن می‌شوید.", talent:"یک موقعیت واقعی و یک مثال ناسازگار ثبت کنید. مشاهدهٔ منفرد را نتیجهٔ آزمون ندانید.", resume:"یک شرط مهم آگهی را انتخاب کنید و آن را به یک دستاورد مستند رزومه پیوند دهید؛ ادعای بی‌شاهد اضافه نکنید."};
let audioUrl="", audioFile=null, audioRequest=null, localJob=0, localWorker=null, localTimeout, fileToken=0, sections=[];
$("audio-online").hidden=!window.HB_CASE_AUDIO?.enabled;
const clean=id=>$(id).value.trim();
const msg=(id,s)=>{$(id).textContent=s};
// An edited input invalidates the displayed recommendation, not the saved review.
function invalidateResult(){
 if($("result").hidden)return;
 sections=[]; $("result").hidden=true;
 msg("message","ورودی‌ها تغییر کرد. برای پاسخ تازه، دوباره دکمهٔ دریافت اقدام را بزنید.");
}
$("caseform").addEventListener("input",invalidateResult);
$("caseform").addEventListener("change",invalidateResult);
function fSize(f,max){return f&&f.size>0&&f.size<=max}
$("doc").addEventListener("change",async e=>{
 const token=++fileToken,f=e.target.files[0];if(!f)return;
 if(!fSize(f,150000)||!(/\.(txt|md|csv)$/i.test(f.name))) {msg("fileStatus","یک فایل متنی با حجم حداکثر ۱۵۰ کیلوبایت انتخاب کنید.");return;}
 try{const t=new TextDecoder("utf-8",{fatal:true}).decode(await f.arrayBuffer()).replace(/^\uFEFF/,"").trim();if(token!==fileToken)return;
 if(!t||/[\u0000-\u0008]/.test(t))throw Error();
 const prior=isUntouchedExample()?"":clean("problem"),next=prior?prior+"\n\n"+t:t;
 if(next.length>8000){msg("fileStatus","متن وارد نشد: مجموع متن بیش از ۸۰۰۰ نویسه است. گزیده‌ای کوتاه‌تر وارد کنید.");return;}
 $("problem").value=next;lastExample="";syncExampleNote();invalidateResult();msg("fileStatus","متن فایل اضافه شد. پیش از تحلیل، آن را بازبینی کنید.");
 }catch{if(token===fileToken)msg("fileStatus","خواندن فایل ممکن نشد. آن را با قالب UTF-8 ذخیره کنید یا متن را اینجا بچسبانید.");}
});
$("audiofile").addEventListener("change",event=>{
 const file=event.target.files[0],player=$("audio");
 audioRequest?.abort();
 audioRequest=null;
 localJob++;
 clearTimeout(localTimeout);
 localWorker?.terminate();
 localWorker=null;
 $("transcribe-local").disabled=false;
 audioFile=null;
 if(audioUrl)URL.revokeObjectURL(audioUrl);
 audioUrl="";
 player.removeAttribute("src");
 player.load();
 player.hidden=true;
 $("audio-options").hidden=true;
 $("audio-consent").checked=false;
 $("transcribe").disabled=true;
 if(!file){msg("fileStatus","");return;}
 if(!fSize(file,5*1024*1024)||!(/\.(flac|mp3|m4a|ogg|wav|webm|mpeg|mpga|mp4)$/i.test(file.name))){
  msg("fileStatus","یک فایل صوتی با فرمت رایج و حجم حداکثر ۵ مگابایت انتخاب کنید.");
  return;
 }
 audioFile=file;
 audioUrl=URL.createObjectURL(file);
 player.src=audioUrl;
 player.hidden=false;
 $("audio-options").hidden=false;
 msg("fileStatus","فایل آماده است.");
});
$("audio-consent").addEventListener("change",()=>{
 $("transcribe").disabled=Boolean(audioRequest)||!$("audio-consent").checked;
});
function insertTranscript(transcript){
 const combined=[isUntouchedExample()?"":clean("problem"),transcript].filter(Boolean).join("\n\n");
 if(combined.length>8000){
  msg("fileStatus","مجموع متن بیش از ۸۰۰۰ نویسه است. از بخش‌های کوتاه‌تر فایل استفاده کنید.");
  return;
 }
 $("problem").value=combined;lastExample="";syncExampleNote();invalidateResult();
 msg("fileStatus","متن اضافه شد. واژه‌ها و اعداد را پیش از تحلیل مرور کنید.");
}
$("transcribe-local").addEventListener("click",async()=>{
 if(!audioFile||$("transcribe-local").disabled)return;
 const job=++localJob;
 $("transcribe-local").disabled=true;
 msg("fileStatus","در حال آماده‌سازی صوت برای پردازش روی دستگاه…");
 const finish=message=>{
  if(job!==localJob)return;
  localJob++;
  clearTimeout(localTimeout);
  localWorker?.terminate();
  localWorker=null;
  $("transcribe-local").disabled=false;
  if(message)msg("fileStatus",message);
 };
 localTimeout=setTimeout(()=>finish("زمان تبدیل به پایان رسید. دوباره تلاش کنید یا خلاصه را تایپ کنید."),240000);
 let decoder;
 try{
  decoder=new AudioContext();
  const audio=await decoder.decodeAudioData(await audioFile.arrayBuffer());
  if(job!==localJob)return;
  if(audio.duration>180){
   finish("برای تبدیل روی دستگاه، فایل حداکثر سه دقیقه باشد.");
   return;
  }
  const offline=new OfflineAudioContext(1,Math.max(1,Math.ceil(audio.duration*16000)),16000);
  const source=offline.createBufferSource();
  source.buffer=audio;
  source.connect(offline.destination);
  source.start();
  const samples=(await offline.startRendering()).getChannelData(0);
  if(job!==localJob)return;
  localWorker=new Worker("transcribe-worker.js?v=2",{type:"module"});
  localWorker.onerror=()=>finish("بارگیری مدل یا پردازش روی دستگاه ممکن نشد. دوباره تلاش کنید یا خلاصه را تایپ کنید.");
  localWorker.onmessage=({data})=>{
   if(job!==localJob)return;
   if(data.error)finish("بارگیری مدل یا پردازش روی دستگاه ممکن نشد. دوباره تلاش کنید یا خلاصه را تایپ کنید.");
   else if(data.text){insertTranscript(data.text.trim());finish();}
   else if(data.running)msg("fileStatus","در حال تبدیل صوت روی دستگاه…");
   else if(Number.isFinite(data.progress))msg("fileStatus","در حال بارگیری فایل مدل… "+data.progress.toLocaleString("fa-IR")+"٪");
  };
  localWorker.postMessage(samples,[samples.buffer]);
 }catch{
  finish("خواندن این فایل روی دستگاه ممکن نشد. یک فایل کوتاه MP3 یا WAV امتحان کنید.");
 }finally{
  if(decoder)await decoder.close().catch(()=>{});
 }
});
$("transcribe").addEventListener("click",async()=>{
 if(!window.HB_CASE_AUDIO?.enabled||!audioFile||audioRequest||!$("audio-consent").checked)return;
 const request=new AbortController();
 audioRequest=request;
 $("transcribe").disabled=true;
 msg("fileStatus","در حال تبدیل صوت به متن…");
 const timeout=setTimeout(()=>request.abort(),55000);
 try{
  const {endpoint,anon}=window.HB_CASE_AUDIO;
  const form=new FormData();
  form.set("file",audioFile);
  form.set("consent","yes");
  const response=await fetch(endpoint,{method:"POST",headers:{apikey:anon,Authorization:"Bearer "+anon},body:form,signal:request.signal});
  if(audioRequest!==request)return;
  if(response.status===429){
   msg("fileStatus","سهمیهٔ تبدیل صوت برای امروز تکمیل شده است. می‌توانید خلاصه را تایپ کنید.");
   return;
  }
  if(!response.ok)throw Error();
  const data=await response.json();
  if(audioRequest!==request)return;
  if(typeof data.text!=="string"||!data.text.trim())throw Error();
  insertTranscript(data.text.trim());
 }catch{
  if(audioRequest===request)msg("fileStatus","تبدیل آنلاین ممکن نشد. تبدیل روی دستگاه یا تایپ خلاصه در دسترس است.");
 }finally{
  clearTimeout(timeout);
  if(audioRequest===request){audioRequest=null;$("transcribe").disabled=!$("audio-consent").checked;}
 }
});
const quickTask=$("quick-task");
let lastExample="";
const problemInput=$("problem"), sampleNote=$("sample-note");
function isUntouchedExample(){return Boolean(lastExample&&problemInput.value===lastExample);}
function syncExampleNote(){sampleNote.hidden=!isUntouchedExample();}
function clearUntouchedExample(){if(isUntouchedExample())problemInput.value="";lastExample="";syncExampleNote();}
problemInput.addEventListener("input",syncExampleNote);
$("clear-example").addEventListener("click",()=>{clearUntouchedExample();invalidateResult();problemInput.focus();});
function syncEvidenceBranches(){
 for(const id of ["delay","waste","cash","performance","conflict"]){
  const active=quickTask.value===id, evidence=$(id+"-evidence");
  const branch=$(id+"-branch");if(!branch||!evidence)continue;
  branch.hidden=!active;evidence.disabled=!active;
  if(!active)evidence.value="";
 }
}
function applyQuickTask(){syncEvidenceBranches();const task=window.HB_QUICK_TASKS?.get(quickTask.value);if(!task){clearUntouchedExample();return;} $("topic").value=task.topic;if(!problemInput.value.trim()||isUntouchedExample()){problemInput.value=task.example;lastExample=task.example;}syncExampleNote();}
quickTask?.addEventListener("change",applyQuickTask);
$("topic").addEventListener("change",()=>{const t=window.HB_QUICK_TASKS?.get(quickTask?.value);if(t&&t.topic!==$("topic").value){quickTask.value="";clearUntouchedExample();}syncEvidenceBranches();});
syncEvidenceBranches();
if(quickTask&&window.HB_QUICK_TASKS?.get(params.get("task"))){quickTask.value=params.get("task");applyQuickTask();}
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
  sections=[]; $("output").replaceChildren(); $("result").hidden=true;
  msg("message","برای ساخت پاسخ، مسئله را در یک جمله یا با دو فیلد «نتیجهٔ مطلوب» و «شاهد فعلی» توضیح دهید. برای ورودی صوتی، نخست متن را آماده و مرور کنید.");$("problem").focus();return;
 }
 msg("message","");
 const picked=choose(clean("topic"),[problem,goal,proof].join(" "));const preset=window.HB_QUICK_TASKS?.get(quickTask?.value);const selected=preset&&preset.topic===picked.key?preset:null;const delay=selected&&quickTask.value==="delay"?window.HB_QUICK_TASKS.delayFor?.($("delay-evidence").value):null;const waste=selected&&quickTask.value==="waste"?window.HB_QUICK_TASKS.wasteFor?.($("waste-evidence").value):null;const cash=selected&&quickTask.value==="cash"?window.HB_QUICK_TASKS.cashFor?.($("cash-evidence")?.value):null;const performance=selected&&quickTask.value==="performance"?window.HB_QUICK_TASKS.performanceFor?.($("performance-evidence")?.value):null;const conflict=selected&&quickTask.value==="conflict"?window.HB_QUICK_TASKS.conflictFor?.($("conflict-evidence").value):null;const evidenceRoute=delay||waste||cash||performance||conflict;const route=evidenceRoute?{...selected,...evidenceRoute}:selected;const [name,,baseTheory,baseAction,baseExercise,baseHref,baseKit]=blueprints[picked.key];const [theory,action,exercise,href,kit]=route?[route.lens,route.action,route.metric,route.href,route.kit]:[baseTheory,baseAction,baseExercise,baseHref,baseKit];
 const whole=clean("depth")==="whole";
 const decision=clean("decision");
 const relevantModule=!evidenceRoute&&module&&picked.key===book.topic?module:null;
 const exampleOnly=isUntouchedExample();
 const c=(exampleOnly?"شرح نمونهٔ آموزشی؛ جایگزین مسئلهٔ واقعی شما نیست.\n":"")+"حوزه: "+name+(picked.auto?" (پیشنهاد سامانه؛ از منوی حوزه قابل تغییر)":"")+(role?"\nنقش: "+role:"")+(scope?"\nدامنه: "+scope:"")+(evidenceRoute?"\nشاهد انتخاب‌شده: "+evidenceRoute.label:"")+"\nموقعیت: "+(problem||"با نتیجهٔ مطلوب و شاهد زیر توضیح داده شده است.")+"\nنتیجهٔ مطلوب: "+(goal||"هنوز تعریف نشده؛ یک تغییر قابل‌اندازه‌گیری بنویسید.")+"\nشاهد فعلی: "+(proof||"ثبت نشده؛ یک نمونهٔ واقعی و بی‌نام ثبت کنید.")+(lim?"\nقید اجرا: "+lim:"");
 sections=[["اقدام اول",relevantModule?relevantModule.action:action],["چگونه نتیجه را بسنجید؟",(relevantModule?relevantModule.question+"\nمعیار: "+relevantModule.metric:exercise)+(lim?" پیش از شروع کنترل کنید اقدام در این محدودیت شدنی باشد.":"")],["صورت‌مسئلهٔ قابل بررسی",c],["لنز نظری",relevantModule?relevantModule.lens+" ("+book.source+"، "+relevantModule.ref+")":theory]];
 if(Object.hasOwn(toolPrompt,entryKey)&&picked.key==="people")sections.push(["تمرین مرتبط با ابزار مبدأ",toolPrompt[entryKey]]);
 if(whole)sections.push(["کیس تصمیم‌گیری برای تمرین",
  "موقعیت: "+(problem||proof)+"\nتصمیم: "+(decision||"چه آزمون محدودی می‌تواند تصمیم بعدی را روشن کند؟")+"\nخروجی تمرین: دو گزینه، شاهد لازم برای هر گزینه و معیار انتخاب را یادداشت کنید."+(goal?"\nمعیار انتخاب را به این نتیجه وصل کنید: "+goal:"")]);
 if(whole)sections.push(["طرح اولیهٔ مداخله","۱. مشاهده و خط مبنا: شاخص فعلی، دوره، نمونه و واحد سنجش را ثبت کنید.\n۲. اجرای محدود: مسئول، موعد، حدود اختیار و محدودهٔ آزمون را روشن کنید.\n۳. بازبینی: نتیجهٔ قبل و بعد، پیامد ناخواسته و یک توضیح رقیب را بنویسید. سپس دربارهٔ توقف، اصلاح یا گسترش تصمیم بگیرید."],["چه چیزی هنوز معلوم نیست؟",proof?"شاهد فعلی را با داده یا مشاهده‌ای مستقل بررسی کنید؛ یک مورد به‌تنهایی علت را ثابت نمی‌کند.":"تا شاهدی از وضع موجود ثبت نشود، نمی‌توان گفت کدام علت محتمل‌تر است."]);
 const out=$("output"), result=$("result"), heading=$("outtitle");
 const actions=$("result-actions"), followup=$("hb-followup"), prior=result.querySelector(".decision-details");
 if(prior){result.append(actions,followup);prior.remove();}
 const focused=quickTask?.value==="delegation"&&selected&&!relevantModule;
 result.classList.toggle("decision-result",Boolean(focused));
 heading.textContent=focused?"اول، یک تصمیم را واگذار کنید":"۲. پاسخ اولیهٔ شما";
 $("result-context").textContent=exampleOnly?"پاسخ به مثال آموزشی است. برای مسئلهٔ خودتان، شرح را تغییر دهید و دوباره پاسخ بگیرید.":"پیشنهاد اولیه است؛ پیش از اجرا با شواهد خود بررسی‌اش کنید.";
 out.replaceChildren();
 const a=el("a",(relevantModule?relevantModule.title:kit)+" ←");
 a.href=relevantModule?"../management-tools/leadership/?"+new URLSearchParams({book:linkedTool,module:relevantModule.key}):href;
 for(const [index,[head,body]] of sections.entries()){
  const sec=document.createElement("section");
  sec.append(el("h3",focused&&index===0?"اقدام اول":focused&&index===1?"سنجش در دو هفته":head),el("p",body));
  if(focused)sec.classList.add(index===0?"decision-first":index===1?"decision-metric":"decision-background");
  out.append(sec);
 }
 if(focused){
  a.className="decision-continue";
  a.textContent="تمرین تعیین حدود اختیار";
  const kicker=el("p","تفویض اختیار · برنامهٔ پیشنهادی");kicker.className="decision-kicker";out.prepend(kicker);
  out.append(a);
  const more=el("details");more.className="decision-details";
  more.append(el("summary","جزئیات، گزارش و پیگیری"));
  for(const section of out.querySelectorAll(".decision-background"))more.append(section);
  more.append(actions,followup);result.append(more);
 }else out.append(a);
 result.hidden=false;heading.focus();heading.scrollIntoView({block:"start"});
});
$("download").onclick=()=>{if(!sections.length)return;const d=document.implementation.createHTMLDocument("پاسخ اولیهٔ مسئلهٔ شما | HB");d.documentElement.lang="fa";d.documentElement.dir="rtl";const meta=d.createElement("meta");meta.charset="utf-8";d.head.prepend(meta);const css=d.createElement("style");css.textContent="body{font:17px/1.9 Tahoma,sans-serif;max-width:780px;margin:32px auto;padding:0 18px}p{white-space:pre-line;overflow-wrap:anywhere}";d.head.append(css);d.body.append(el("h1","پاسخ اولیهٔ مسئلهٔ شما"),el("p","گزارش قاعده‌محور؛ جایگزین تشخیص یا طراحی اختصاصی نیست."));for(const [title,txt] of sections)d.body.append(el("h2",title),el("p",txt));const u=URL.createObjectURL(new Blob(["<!doctype html>\n",d.documentElement.outerHTML],{type:"text/html;charset=utf-8"}));const a=document.createElement("a");a.href=u;a.download="HB-case-report-fa.html";a.click();setTimeout(()=>URL.revokeObjectURL(u),1500);};
$("print").onclick=()=>window.print();
let openedForPrint=null;
window.addEventListener("beforeprint",()=>{
 const details=$("result").querySelector(".decision-details");
 if(details&&!details.open){details.open=true;openedForPrint=details;}
});
window.addEventListener("afterprint",()=>{
 if(openedForPrint){openedForPrint.open=false;openedForPrint=null;}
});
