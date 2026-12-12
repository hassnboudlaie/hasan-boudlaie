"use strict";

const $ = id => document.getElementById(id);
const library = window.HB_LEADERSHIP;
const params = new URLSearchParams(location.search);
const bookId = params.get("book");
if (library && Object.hasOwn(library, bookId)) {
const book = library[bookId];
if (bookId === "trost") {
  document.body.dataset.book = "trost";
  $("tr-module-picker").open = false;
  const learning = params.get("track") === "learn";
  const chapterWorkspace = params.has("chapter");
  if (chapterWorkspace) document.body.dataset.trostView = "book";
  document.body.dataset.track = learning ? "learn" : "organization";
  $("trost-contact").hidden = learning || chapterWorkspace;
  $("trost-paths").hidden = false;
  $("trost-learning").hidden = !learning || chapterWorkspace;
  $("trost-book-workspace").hidden = !chapterWorkspace;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", "#29292d");
}
$("book-directory").hidden = true;
$("exercise").hidden = document.body.dataset.track === "learn" || (bookId === "trost" && params.has("chapter"));
$("book-reference").hidden = false;
$("subtitle").hidden = false;
$("back-link").href = "./";
$("back-link").textContent = "فهرست منابع ←";
$("title").textContent = book.title;
$("subtitle").textContent = book.en;
document.title = book.title + " | HB Hub";
for (const module of book.modules) $("module").add(new Option(module.title, module.key));
const preferred = params.get("module") || ({ public: "leadership", trost: "strategy" })[bookId];
if (book.modules.some(module => module.key === preferred)) $("module").value = preferred;

const source = document.createElement(book.url ? "a" : "bdi");
if (book.url) source.href = book.url;
source.textContent = book.source;
source.dir = "ltr";
$("source").append("منبع و محل ارجاع · ", source, document.createTextNode(" · "), document.createElement("span"));
$("source").append(document.createElement("br"), "تمرین‌ها و مثال‌های ایرانی برای HB Hub طراحی شده‌اند.");

const selectedModule = () => book.modules.find(module => module.key === $("module").value);
const value = id => $(id).value.trim();

const trostOptions = {
  purpose:["تحویل مطمئن","کیفیت یا ایمنی بالاتر","سرعت پاسخ","هزینهٔ کمتر","ارزش تازه برای مشتری"],
  advantage:["تخصص کمیاب","کیفیت پایدار","سرعت و دسترسی","هزینهٔ رقابتی","نوآوری یا انعطاف"],
  business:["رشد تقاضا","کمبود ظرفیت","افت کیفیت یا تأخیر","فشار هزینه","ورود به بازار تازه","تغییر فناوری"],
  position:["عملیات و تولید","مهندسی یا تعمیرات","فروش و مشتری","دیجیتال و داده","پشتیبانی یا مدیریت"],
  "role-proof":["اثر بر تعهد مشتری","زمان تأمین نقش","تعداد نیاز در افق برنامه","ریسک نبود جانشین"],
  "hr-challenge":["کمبود مهارت حیاتی","دشواری جذب","خروج افراد کلیدی","کندی تصمیم یا کمبود اختیار","شکاف عملکرد تیمی"],
  "hr-topic":["جذب و انتخاب","یادگیری و دانش","مسیر شغلی و جانشینی","هدف و بازخورد","جبران خدمت","نگهداشت","مدل عملیاتی HR"],
  selected:["ساخت قابلیت در داخل","جذب از بازار","تأمین موقت یا مشارکت","بازطراحی نقش و اختیار","تغییر نظام هدف و سنجش"],
  alternative:["ساخت قابلیت در داخل","جذب از بازار","تأمین موقت یا مشارکت","بازطراحی نقش و اختیار","حفظ روش فعلی"],
  rationale:["تناسب با نوع و ریتم کار","زمان رسیدن به نتیجه","پایداری یا کنترل ریسک","هزینه و ظرفیت اجرا","اثر بر همکاری یا انصاف"],
  review:["زمان تأمین نقش","حفظ افراد کلیدی","کیفیت یا خطای کار","زمان تصمیم","تحویل به‌موقع"],
  global:["ستاد برای استاندارد مشترک","واحد محلی در حدود مشخص","تقسیم تصمیم میان ستاد و واحد"]
};
const trostModules = {
  digital:["حذف ثبت تکراری","خودخدمتی کارمند","دسترسی مدیر به اطلاعات تصمیم","استانداردسازی و کنترل"],
  balance:["استاندارد و کنترل مرکزی","اختیار نزدیک به کار","ترکیب با مرز روشن"],
  context:["کار پیش‌بینی‌پذیر و چرخهٔ بلند","کار متغیر و چرخهٔ کوتاه","تخصص غالب نزد تیم","زمینهٔ ترکیبی"],
  talent:["استخدام عملیاتی","جذب انبوه دشوار","جذب متخصص","جست‌وجوی راهبردی"],
  feedback:["هدف فردی و بازبینی دوره‌ای","هدف تیمی و بازخورد کوتاه‌چرخه","ترکیب فردی و تیمی"],
  learning:["آموزش رسمی برای کار حساس","یادگیری همتا در جریان کار","دسترسی به دانش و راهنمایی برحسب نیاز"],
  career:["رشد تخصصی یا حرکت عرضی","مسیر مدیریتی","آزمایش نقش با تجربهٔ موقت"],
  pay:["پرداخت بر پایهٔ نقش یا مهارت","پاداش فردی","پاداش تیمی","ترکیب با حدود روشن"],
  retention:["بار یا شیفت کار","رشد و مسیر شغلی","انصاف پرداخت","کیفیت مدیریت یا اختیار","دلیل خروج هنوز روشن نیست"],
  operations:["خدمت مشترک ستادی","اختیار محلی","خودخدمتی با مسیر ارجاع"],
  change:["قاعدهٔ مشترک و متمرکز","آزمایش محدود با تیم‌ها","ترکیب بخش ثابت و مرحلهٔ آزمایشی"],
  future:["واگذاری اختیار مشخص","کوتاه‌کردن چرخهٔ بازخورد","حذف تأیید غیرضروری","تغییر عادت مدیریتی"]
};
const guided = new Map(), existingNotes = new Map();
function makeChoice(id, labels){
 const select=document.createElement("select");select.id=id;
 select.add(new Option("بدون انتخاب",""));labels.forEach(t=>select.add(new Option(t,t)));
 select.add(new Option("سایر؛ بنویسید","__other"));return select;
}
function makeNote(id, txt, original){
 const label=document.createElement("label"), box=document.createElement("textarea");
 box.id=id;box.rows=2;box.maxLength=original?.maxLength>0?original.maxLength:400;
 if(original?.placeholder)box.placeholder=original.placeholder;
 label.append(txt,box);return [label,box];
}
function setupTrost(){
 Object.entries(trostOptions).forEach(([id,opts])=>{
  const original=$(id), parent=original.closest("label");
  const fieldset=document.createElement("fieldset"), legend=document.createElement("legend");
  legend.textContent=parent.childNodes[0].textContent.trim();fieldset.className=parent.className;
  const [note,box]=makeNote(id, "پاسخ یا توضیح شما", original);
  const choice=makeChoice(id+"-choice",opts), choiceLabel=document.createElement("label");
  choiceLabel.append("گزینهٔ نزدیک‌تر", choice);fieldset.append(legend,choiceLabel,note);
  guided.set(id,{choice,box,required:original.required,title:legend.textContent});
  parent.replaceWith(fieldset);
 });
 ["relevance","scarcity","volume","orientation"].forEach(id=>{
  const select=$(id), parent=select.closest("label"), fieldset=document.createElement("fieldset"),legend=document.createElement("legend");
  legend.textContent=parent.childNodes[0].textContent.trim();fieldset.className=parent.className;
  const choiceLabel=document.createElement("label");choiceLabel.append("انتخاب",select);
  const [note,box]=makeNote(id+"-note","دلیل یا شاهد شما");
  select.add(new Option("سایر؛ بنویسید","__other"));fieldset.append(legend,choiceLabel,note);parent.replaceWith(fieldset);
  existingNotes.set(id,box);
 });
 const lbl=document.createElement("label"), choice=makeChoice("trost-module-choice",[]);
 lbl.id="trost-module-label";lbl.append("گزینهٔ نزدیک‌تر",choice);$("common").prepend(lbl);
}
function setupContext() {
  const groups = [
    ["افراد",[
      ["فردیت","همنوایی","تنوع و فردیت"],["قدرشناسی","وابسته به مرتبه","افراد نزدیک به کار"],
      ["نگاه به انسان","نیاز به کنترل","توان خودراه‌بری"],["وابستگی","فرد به کارفرما","کارفرما به تخصص فرد"]
    ]],
    ["کار",[
      ["مسیر توسعه","بهبود تدریجی","تغییر جهشی"],["قطعیت کار","مسیر و نتیجه روشن","کشف مسیر در عمل"],
      ["فکر و عمل","چرخهٔ بلند و جدا","چرخهٔ کوتاه و پیوسته"]
    ]],
    ["رهبری",[
      ["محل تخصص تعیین‌کننده","مدیر","اعضای تیم"],["نقش غالب","رئیس","مربی / شریک / توانمندساز"],
      ["اختیار و خودتنظیمی","دستور و استاندارد غالب","اختیار نزدیک به کار"]
    ]],
    ["سازمان",[
      ["پویایی کار","تقسیم کار ثابت","کارهای وابسته و پویا"],
      ["تعهد و پیامد","عمودی: مدیر","افقی: همکار و مشتری"]
    ]]
  ];
  const host=$("tr-context-dimensions");
  for(const [group, rows] of groups){
    const wrapper=document.createElement("details"); wrapper.className="tr-context-group";
    const title=document.createElement("summary"); title.textContent=group+" ("+new Intl.NumberFormat("fa-IR").format(rows.length)+")"; wrapper.append(title);
    if (group === "سازمان") {
      const figure = document.createElement("div");
      figure.dataset.trostSlides = "39";
      wrapper.append(figure);
    }
    for(const [name,left,right] of rows){
      const f=document.createElement("fieldset"); f.className="tr-context-row";f.dataset.contextName=group+" / "+name;
      const legend=document.createElement("legend");legend.textContent=name;f.append(legend);
      const grid=document.createElement("div");grid.className="grid";
      for(const field of ["وضع موجود","وضع مطلوب"]){
        const label=document.createElement("label"), choice=document.createElement("select");
        choice.append(new Option("بدون انتخاب",""),...[left,right,"ترکیبی","نامشخص"].map(x=>new Option(x,x)));
        label.append(field,choice);grid.append(label);
      }
      const e=document.createElement("label"), n=document.createElement("textarea");
      n.rows=2;n.maxLength=280;e.className="full";e.append("شاهد یا نکتهٔ شما",n);grid.append(e);f.append(grid);wrapper.append(f);
    }
    host.append(wrapper);
  }
}
function contextEvidence(){
  return [...document.querySelectorAll(".tr-context-row")].map(row=>{
    const [curr,target,note]=[...row.querySelectorAll("select,textarea")].map(el=>el.value.trim());
    if(!curr&&!target&&!note)return "";
    return row.dataset.contextName+" | موجود: "+(curr||"ثبت نشده")+"؛ مطلوب: "+(target||"ثبت نشده")+(note?"؛ شاهد: "+note:"");
  }).filter(Boolean).join("\n");
}
function trostValue(id) {
 const f=guided.get(id);if(f){const picked=f.choice.value, free=value(id);return [picked==="__other"?"":picked,free].filter(Boolean).join("؛ ");}
 if(existingNotes.has(id)){const sel=$(id), picked=!sel.value||sel.value==="__other"?"":sel.selectedOptions[0]?.textContent;return [picked,value(id+"-note")].filter(Boolean).join("؛ ");}
 return value(id);
}
function validateTrost(){
 if(value("leadership-role")==="__other"&&!value("leadership-role-note")){
  $("status").textContent="برای نقش «سایر» پاسخ خود را بنویسید."; focusTrostInput($("leadership-role-note")); return false;
 }
 for(const [id,f] of guided){
  if((f.choice.value==="__other"&&!value(id))||(f.required&&!trostValue(id))){
   $("status").textContent="برای «"+f.title+"» یک گزینه انتخاب کنید یا پاسخ خود را بنویسید.";
   focusTrostInput(f.choice.value==="__other"?f.box:f.choice);return false;
  }
 }
 for(const [id,box] of existingNotes)if(value(id)==="__other"&&!box.value.trim()){
  $("status").textContent="برای گزینهٔ «سایر» پاسخ خود را بنویسید.";focusTrostInput(box);return false;
 }
 return true;
}
const project = window.HBTrostProject;
let projectFields = [];
let getProjectFields = () => ({});
let selectedRole = "";

function validEvidence(text) {
  return Boolean(text && !/^(?:نامشخص|فاقد شاهد|نداریم|نمی‌دانیم)(?:[.!؟، ]*)$/.test(text.trim()));
}

function contextHasEvidence() {
  return [...document.querySelectorAll(".tr-context-row")].some(row => {
    const [current, desired, evidence] = row.querySelectorAll("select,textarea");
    return [current.value, desired.value, evidence.value].every(validEvidence);
  });
}

function setupProjectStrategy() {
  const section = $("trost-strategy");
  const picker = $("tr-role-select");
  const status = $("tr-role-save-status");
  const editable = [...section.querySelectorAll("input,textarea,select")];
  const roleKeys = new Set([
    "position", "position-choice", "relevance", "relevance-note", "scarcity", "scarcity-note",
    "volume", "volume-note", "role-proof", "role-proof-choice", "tr-process", "tr-delay",
    "tr-role-count", "tr-role-horizon", "tr-role-value",
  ]);
  const editors = editable.filter(field => roleKeys.has(field.id));
  const controls = editable.filter(field => field !== picker);
  controls.forEach(field => {
    if (field.id) field.dataset.projectField = field.id;
    else {
      const row = field.closest(".tr-context-row");
      const index = [...row.querySelectorAll("select,textarea")].indexOf(field);
      field.dataset.projectField = "context:" + row.dataset.contextName + ":" + index;
    }
  });
  projectFields = [...controls.map(field => field.dataset.projectField), "selected-role"];
  getProjectFields = () => Object.fromEntries([
    ...controls.map(field => [field.dataset.projectField, field.value]), ["selected-role", selectedRole],
  ]);
  const savedFields = project.readFields(projectFields);
  for (const field of controls) field.value = savedFields[field.dataset.projectField];
  selectedRole = savedFields["selected-role"];

  function setRole(role) {
    selectedRole = role?.id || "";
    project.saveField("selected-role", selectedRole);
    for (const field of editors) {
      field.value = role?.fields?.[field.id] || "";
      project.saveField(field.dataset.projectField, field.value);
    }
    updateTrostMap();
  }

  function paintRoles() {
    const records = project.roles();
    picker.replaceChildren(new Option("هنوز انتخاب نشده", ""));
    const list = $("tr-role-portfolio");
    list.replaceChildren();
    for (const item of records) {
      picker.add(new Option(item.title, item.id));
      const row = document.createElement("li");
      const axis = value => ({ high: "بالا", low: "محدود", unknown: "نامشخص", __other: "سایر" })[value] || "نامشخص";
      row.textContent = item.title + " · " + item.priority + " · " + item.count + " نفر در " + item.horizon
        + " · اهمیت " + axis(item.fields.relevance) + "، دشواری " + axis(item.fields.scarcity)
        + "، حجم " + axis(item.fields.volume);
      list.append(row);
    }
    picker.value = selectedRole;
  }

  section.addEventListener("input", event => {
    const id = event.target.dataset.projectField;
    if (id && !project.saveField(id, event.target.value)) {
      $("status").textContent = "مرورگر اجازهٔ ذخیرهٔ تغییر را نمی‌دهد.";
    }
  });
  picker.addEventListener("change", () => {
    setRole(project.roles().find(item => item.id === picker.value));
    status.textContent = "";
  });
  $("tr-new-role").addEventListener("click", () => {
    setRole(null);
    picker.value = "";
    status.textContent = "مشخصات نقش تازه را بنویسید و ثبت کنید.";
    $("position-choice").focus();
  });
  $("tr-save-role").addEventListener("click", () => {
    const title = trostValue("position");
    const countField = $("tr-role-count");
    const count = countField.value.trim();
    const horizon = value("tr-role-horizon");
    if (!title || !validEvidence(value("role-proof")) || !count || !countField.validity.valid || !validEvidence(horizon)
        || ["relevance", "scarcity", "volume"].some(id => !value(id))) {
      status.textContent = "نام و شاهد نقش، سه بُعد ماتریس، تعداد و دورهٔ نیاز را تکمیل کنید.";
      return;
    }
    if (value("relevance") === "high" && !validEvidence(value("tr-role-value"))) {
      status.textContent = "برای نقشِ دارای اهمیت راهبردی بالا، ارزش افزودهٔ عملکرد ممتاز را ثبت کنید.";
      return;
    }

    const scenario = hiringScenario();
    const fields = Object.fromEntries(editors.map(field => [field.id, field.value]));
    const roleId = project.saveRole({
      title, count, horizon, fields, scenario, priority: rolePriority(),
    }, selectedRole);
    if (!roleId) {
      status.textContent = "نقش ذخیره نشد. امکان ذخیرهٔ مرورگر را بررسی کنید.";
      return;
    }
    selectedRole = roleId;
    project.saveField("selected-role", selectedRole);
    paintRoles();
    updateTrostMap();
    status.textContent = "نقش در پرونده ثبت و برای تصمیم انتخاب شد.";
  });
  section.querySelector("[data-carry-brief]").addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const brief = project.readBrief();
    if (brief && !brief.stale) return;
    event.preventDefault();
    $("exercise").requestSubmit();
    const refreshed = project.readBrief();
    if (refreshed && !refreshed.stale) location.href = event.currentTarget.href;
  });
  paintRoles();
}

function hiringScenario() {
  const [importance, supply, volume] = ["relevance", "scarcity", "volume"].map(value);
  if (![importance, supply, volume].every(item => item === "high" || item === "low")) return "نیازمند شواهد بیشتر";
  if (supply === "low") return "استخدام عملیاتی";
  if (volume === "high" && importance === "high") return "جذب انبوه دشوار و جست‌وجوی راهبردی، با تفکیک نیازها";
  if (volume === "high") return "جذب انبوه دشوار";
  return importance === "high" ? "جست‌وجوی راهبردی" : "جذب متخصص";
}

if(bookId==="trost") {
  setupTrost();
  setupContext();
  if (project && !params.has("chapter")) setupProjectStrategy();
}

function showModule() {
  const module = selectedModule();
  const strategy = bookId === "trost" && module.key === "strategy";
  $("trost-strategy").hidden = !strategy;
  $("trost-strategy").disabled = !strategy;
  $("common").hidden = strategy;
  $("trost-map").hidden = !strategy;
  $("exercise").dataset.module = module.key;
  if (bookId === "trost") $("tr-module-picker").open = !strategy;
  if(bookId==="trost"&&!strategy){const fresh=makeChoice("trost-module-choice",trostModules[module.key]||[]);$("trost-module-choice").replaceWith(fresh);}
  if (strategy) updateTrostMap();
  $("module-title").textContent = module.title;
  $("lens").textContent = module.lens;
  $("example").textContent = module.example;
  $("prompt-label").textContent = module.question;
  $("source").querySelector("span").textContent = module.ref;
  $("case-link").href = "../../your-case/?" + new URLSearchParams({ from: "leadership", tool: bookId, module: module.key });
  $("result").hidden = true;
  $("status").textContent = "";
  if (bookId === "trost") $("exercise").dispatchEvent(new CustomEvent("trost:module", { detail: module.key }));
}

function updateTrostMap() {
  updateRoleMatrix();
  for (const stage of $("trost-map").querySelectorAll("[data-stage]")) {
    const values = stage.dataset.stage.split(" ").map(id=>value(id)==="unknown"?"unknown":trostValue(id));
    let status = values.includes("unknown") ? "uncertain" : values.every(Boolean) ? "filled" : values.some(Boolean) ? "partial" : "empty";
    if (project && status === "filled" && stage.dataset.step === "context"
        && (!contextHasEvidence() || !validEvidence(value("tr-context-impact"))
          || !validEvidence(value("tr-hr-role")) || !validEvidence(value("tr-hr-evidence")))) {
      status = "partial";
    }
    if (project && status === "filled" && stage.dataset.step === "roles" && !selectedRole) status = "partial";
    stage.dataset.state = status;
    const label = stage.querySelector("small");
    label.hidden = status === "empty";
    label.textContent = { uncertain: "شاهد لازم است", filled: "ثبت شد", partial: "در جریان", empty: "" }[status];
  }
}
$("trost-strategy").addEventListener("input", updateTrostMap);
$("trost-strategy").addEventListener("change", updateTrostMap);
function focusTrostInput(input) {
  for (let node = input.parentElement; node; node = node.parentElement) {
    if (node instanceof HTMLDetailsElement) node.open = true;
  }
  input.focus();
}

function goToTrostStage(id) {
  const stage = $(id);
  if (!stage) return;
  stage.open = true;
  stage.querySelector("summary").focus({preventScroll:true});
  stage.scrollIntoView({block:"start"});
}

function followTrostStage(event) {
  const link = event.target.closest("[data-step],[data-focus-step]");
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  goToTrostStage(link.hash.slice(1));
}

$("trost-map").addEventListener("click", followTrostStage);
$("trost-strategy").addEventListener("click", followTrostStage);
$("trost-strategy").addEventListener("invalid", event => {
  const input = $("exercise").querySelector("input:invalid, select:invalid, textarea:invalid");
  if (event.target === input) focusTrostInput(input);
}, true);
for (const stage of $("trost-strategy").querySelectorAll(".tr-stage")) {
  const link = $("trost-map").querySelector('[href="#' + stage.id + '"]');
  const markCurrent = () => {
    if (stage.open) link.setAttribute("aria-current", "step");
    else link.removeAttribute("aria-current");
  };
  stage.addEventListener("toggle", markCurrent);
  markCurrent();
}
$("trost-strategy").addEventListener("click", event => {
  const link = event.target.closest("[data-module-jump]");
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const module = $("module");
  module.value = link.dataset.moduleJump;
  module.dispatchEvent(new Event("change"));
  module.focus();
});
function updateRoleMatrix() {
  const keys=["relevance","scarcity","volume"],all=keys.map(value), [impact,scarce,volume]=all;
  const bubble=$("role-bubble"),status=$("role-matrix-status");
  if(!bubble||!status)return;
  bubble.hidden=all.some(x=>x!=="high"&&x!=="low");
  if(bubble.hidden){status.textContent=all.some(x=>x==="unknown"||x==="__other")?"شاهد بیشتری لازم است؛ نقطه‌ای برای برآورد نامشخص رسم نمی‌شود.":"سه بُعد بالا را تعیین کنید.";return;}
  bubble.dataset.slot=impact+"-"+scarce;bubble.dataset.volume=volume;
  const title=trostValue("position")||"نقش انتخابی";const words=x=>x==="high"?"بالا":"محدود";
  status.textContent=title+" | اثر راهبردی: "+words(impact)+"؛ دشواری تأمین: "+words(scarce)+"؛ حجم نیاز: "+words(volume)+" · "+rolePriority();
}
function rolePriority() {
  const tags = [];
  if (value("relevance") === "high") tags.push("نقش کلیدی");
  if (value("scarcity") === "high" && value("volume") === "high") tags.push("نقش گلوگاهی");
  if (["relevance", "scarcity", "volume"].some(id => ["unknown","__other"].includes(value(id)))) {
    tags.push("نیازمند تکمیل شواهد برای ارزیابی همهٔ ابعاد");
  }
  return tags.join("، ") || "در این برآورد، معیار نقش کلیدی یا گلوگاهی احراز نشده است.";
}

function hrStrategySections() {
  const role = $("leadership-role"), roleNote = value("leadership-role-note");
  const leadership = [role.value && role.value !== "__other" ? role.selectedOptions[0].textContent : "", roleNote].filter(Boolean).join("؛ ");
  const context = contextEvidence();
  const process = [value("tr-process") ? "فرایند: "+value("tr-process") : "", value("tr-delay") ? "گلوگاه فرایند: "+value("tr-delay") : ""].filter(Boolean).join("؛ ");
  const hrRole = [value("tr-hr-role"),value("tr-hr-evidence")].filter(Boolean).join("؛ ");
  const evidencePair = [
    value("tr-chosen-proof") ? "جهت انتخابی: "+value("tr-chosen-proof") : "",
    value("tr-alternate-proof") ? "گزینهٔ جایگزین: "+value("tr-alternate-proof") : ""
  ].filter(Boolean).join("\n");
  const implementation = [
    value("tr-owner") ? "مسئول: "+value("tr-owner") : "",
    value("tr-metric") ? "خط مبنا و هدف: "+value("tr-metric") : "",
    value("tr-review-date") ? "موعد بازبینی: "+value("tr-review-date") : ""
  ].filter(Boolean).join("\n");
  return [
    ["مبنای کسب‌وکار", [trostValue("purpose"), trostValue("advantage"), trostValue("business")].join("\n")],
    ...(hrRole ? [["جهت نقش منابع انسانی",hrRole]] : []),
    ...(context ? [["کانتکست | موجود، مطلوب و شاهد",context]] : []),
    ...(value("tr-context-impact") ? [["اثر زمینه بر انتخاب", value("tr-context-impact")]] : []),
    ...(value("tr-switch-evidence") ? [["شرط بازنگری تصمیم", value("tr-switch-evidence")]] : []),
    ...(process ? [["فرایند کسب‌وکار | راهنمای HB",process]] : []),
    ["ارزیابی نقش", "اثر راهبردی: "+trostValue("relevance")+"\nدشواری تأمین: "+trostValue("scarcity")+"\nحجم نیاز: "+trostValue("volume")],
    ["اولویت نقش", trostValue("position") + " · " + rolePriority() + "\nشواهد: " + trostValue("role-proof")],
    ["چرا و چه چیزی؟", trostValue("hr-challenge") + "\nموضوع کلیدی HR: " + trostValue("hr-topic")],
    ["چگونه؟", "جهت انتخابی: " + trostValue("selected") + "\nگزینهٔ جایگزین: " + trostValue("alternative") + "\nزمینهٔ مطلوب: " + trostValue("orientation") + "\nدلیل تناسب: " + trostValue("rationale") + (trostValue("global") ? "\nحدود تصمیم ستاد و واحدها: " + trostValue("global") : "")],
    ...(leadership ? [["اختیار و نقش رهبری", leadership]] : []),
    ...(evidencePair ? [["شواهد مقایسهٔ گزینه‌ها",evidencePair]] : []),
    ...(implementation ? [["طراحی اجرا | کاربرگ HB",implementation]] : []),
    ["بازبینی", trostValue("review")]
  ];
}

$("module").addEventListener("change", () => {
  const url = new URL(location.href);
  url.searchParams.set("book", bookId);
  url.searchParams.set("module", $("module").value);
  history.replaceState(null, "", url);
  $("evidence").value = "";
  $("target").value = "";
  showModule();
});
$("exercise").addEventListener("submit", event => {
  event.preventDefault();
  const module = selectedModule();
  const strategy = !$("trost-strategy").disabled;
  const closed=bookId==="trost"&&!strategy?value("trost-module-choice"):"";
  if (!strategy && ((!closed&&value("evidence").length<8)||(closed==="__other"&&!value("evidence")))) {
    $("status").textContent = "یک مشاهدهٔ کوتاه دربارهٔ موقعیت خود بنویسید.";
    $("evidence").focus();
    return;
  }
  if(strategy&&!validateTrost())return;
  const ceoFirst = bookId==="ceo" && module.key==="summer" ? [
    ["تصمیم بعدی",value("ceo-decision")],
    ["شاهد مستقل یا زمان بازبینی",value("ceo-decision-proof")]
  ].filter(([, answer])=>answer) : [];
  const ceoFall = bookId==="ceo" && module.key==="fall" ? [
    ["فرض نیازمند بازبینی",value("ceo-fall-assumption")],
    ["زاویهٔ بررسی",value("ceo-fall-lens")],
    ["شاهد مخالف یا راه بررسی آن",value("ceo-fall-proof")],
    ["رشد بعدی | شاهد و آزمون",value("ceo-fall-growth")],
    ["تمرین بحران | هشدار و اقدام",value("ceo-fall-risk")],
    ["بازبینی یادگیری | زمان",value("ceo-fall-learning-type")],
    ["بازبینی یادگیری | شاهد و تغییر",value("ceo-fall-learning-proof")]
  ].filter(([, answer])=>answer) : [];
  const ceoHandoff = bookId==="ceo" && module.key==="winter" ? [
    ["مرحلهٔ انتقال",value("ceo-handoff-stage")],
    ["مرز اختیار یا تصمیم باز",value("ceo-handoff-boundary")],
    ["بعد از مدیرعاملی | اولویت",value("ceo-next-value")],
    ["بعد از مدیرعاملی | تجربه و معیار",value("ceo-next-pilot")]
  ].filter(([, answer])=>answer) : [];
  const evp = bookId==="trost" && module.key==="talent" ? [value("evp-choice"),value("evp-proof")].filter(Boolean).join("؛ ") : "";
  const sections = strategy ? hrStrategySections() : [
    ["صورت‌مسئله", [closed==="__other"?"":closed,value("evidence")].filter(Boolean).join("\n")],
    ["نتیجهٔ مورد انتظار", value("target") || "یک تغییر قابل مشاهده و زمان بازبینی تعیین کنید."],
    ["اقدام پیشنهادی", module.action],
    ...ceoFirst,
    ...ceoFall,
    ...ceoHandoff,
    ...(evp ? [["وعدهٔ کارفرما برای نقش", evp]] : []),
    ["سنجش", module.metric]
  ];
  if(strategy){
    const normalize = text => text.normalize("NFKC").replace(/ي/g,"ی").replace(/ك/g,"ک").replace(/[\s\u200c،.;؛]+/g,"");
    const gaps=[];
    const role = project?.roles().find(item => item.id === selectedRole);
    if (project && (!role || role.scenario === "نیازمند شواهد بیشتر" || Object.entries(role.fields).some(([id, field]) => $(id).value !== field))) {
      gaps.push("نقش این تصمیم و شواهد سه بُعد آن را در پرونده ثبت یا بازبینی کنید.");
    }
    if (project && (!contextHasEvidence() || !validEvidence(value("tr-context-impact")))) {
      gaps.push("دست‌کم یک بُعد مرتبط Context را با وضع فعلی، وضع مطلوب، شاهد و اثر آن بر تصمیم تکمیل کنید.");
    }
    if (project && (!validEvidence(value("tr-hr-role")) || !validEvidence(value("tr-hr-evidence")))) {
      gaps.push("نوع HR و دلیل سازگاری آن با زمینه را ثبت کنید.");
    }
    if (project && !validEvidence(value("tr-switch-evidence"))) gaps.push("شرط بازنگری جهت راهبردی را بنویسید.");
    if(normalize(trostValue("selected"))===normalize(trostValue("alternative")))gaps.push("گزینهٔ جایگزین با جهت انتخابی یکسان است.");
    if(["tr-chosen-proof","tr-alternate-proof"].some(id=>!value(id)||/نامشخص|فاقد شاهد|نداریم/.test(value(id))))gaps.push("برای هر دو گزینه هنوز شاهد قابل بررسی ثبت نشده است.");
    if(["tr-owner","tr-metric","tr-review-date"].some(id=>!value(id)))gaps.push("مسئول، خط مبنا و هدف یا موعد بازبینی کامل نیست.");
    $("outtitle").textContent=gaps.length?"پیش‌نویس تصمیم؛ نیازمند تکمیل":"پیشنهاد تصمیم برای بازبینی";
    if(gaps.length)sections.unshift(["پیش از تصمیم چه کم داریم؟",gaps.join("\n")]);
    if (project) {
      sections.unshift(["پروندهٔ سازمانی", project.name]);
      if (role) sections.push(["سناریوی جذب قابل بررسی", role.scenario]);
      const brief = {
        status: gaps.length ? "پیش‌نویس؛ نیازمند تکمیل" : "آمادهٔ بازبینی",
        revision: crypto.randomUUID(),
        sections,
        role: role || null,
        inputs: {
          purpose: trostValue("purpose"), advantage: trostValue("advantage"),
          challenge: trostValue("hr-challenge"), context: contextEvidence(),
          contextImpact: value("tr-context-impact"), direction: trostValue("selected"),
          alternative: trostValue("alternative"), switchEvidence: value("tr-switch-evidence"),
        },
        fields: getProjectFields(),
      };
      if (!project.saveBrief(brief)) sections.push(["ذخیرهٔ پرونده","ذخیرهٔ گزارش در این مرورگر انجام نشد. از چاپ گزارش برای نگه‌داری آن استفاده کنید."]);
    }
  }else $("outtitle").textContent="برنامهٔ اقدام";
  const output = $("output");
  output.replaceChildren();
  for (const [title, body] of sections) {
    const section = document.createElement("section");
    const heading = document.createElement("h3");
    heading.textContent = title;
    const paragraph = document.createElement("p");
    paragraph.textContent = body;
    section.append(heading, paragraph);
    output.append(section);
  }
  $("status").textContent = "";
  $("result").hidden = false;
  $("outtitle").focus();
});
$("print").addEventListener("click", () => window.print());
showModule();

}
