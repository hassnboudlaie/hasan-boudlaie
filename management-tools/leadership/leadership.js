"use strict";

const $ = id => document.getElementById(id);
const library = window.HB_LEADERSHIP;
const params = new URLSearchParams(location.search);
const bookId = params.get("book");
if (library && Object.hasOwn(library, bookId)) {
const book = library[bookId];
$("book-directory").hidden = true;
$("exercise").hidden = false;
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
function showModule() {
  const module = selectedModule();
  const strategy = bookId === "trost" && module.key === "strategy";
  $("trost-strategy").hidden = !strategy;
  $("trost-strategy").disabled = !strategy;
  $("common").hidden = strategy;
  $("trost-map").hidden = !strategy;
  if (strategy) updateTrostMap();
  $("module-title").textContent = module.title;
  $("lens").textContent = module.lens;
  $("example").textContent = module.example;
  $("prompt-label").textContent = module.question;
  $("source").querySelector("span").textContent = module.ref;
  $("case-link").href = "../../your-case/?" + new URLSearchParams({ from: "leadership", tool: bookId, module: module.key });
  $("result").hidden = true;
  $("status").textContent = "";
}

function updateTrostMap() {
  for (const stage of $("trost-map").querySelectorAll("[data-stage]")) {
    const values = stage.dataset.stage.split(" ").map(value);
    const status = values.includes("unknown") ? "uncertain" : values.every(Boolean) ? "filled" : values.some(Boolean) ? "partial" : "empty";
    stage.dataset.state = status;
    stage.querySelector("small").textContent = { uncertain: "شاهد لازم است", filled: "تکمیل شد", partial: "در حال تکمیل", empty: "خالی" }[status];
  }
}
$("trost-strategy").addEventListener("input", updateTrostMap);
$("trost-strategy").addEventListener("change", updateTrostMap);
$("trost-map").addEventListener("click", event => {
  const jump = event.target.closest("[data-stage]");
  if (!jump || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const first = $(jump.dataset.stage.split(" ")[0]);
  if (!first) return;
  event.preventDefault();
  first.focus({preventScroll:true});
  first.scrollIntoView({block:"center"});
});
function rolePriority() {
  const tags = [];
  if (value("relevance") === "high") tags.push("نقش کلیدی");
  if (value("scarcity") === "high" && value("volume") === "high") tags.push("نقش گلوگاهی");
  if (["relevance", "scarcity", "volume"].some(id => value(id) === "unknown")) {
    tags.push("نیازمند تکمیل شواهد برای ارزیابی همهٔ ابعاد");
  }
  return tags.join("، ") || "در این برآورد، معیار نقش کلیدی یا گلوگاهی احراز نشده است.";
}

function hrStrategySections() {
  return [
    ["مبنای کسب‌وکار", [value("purpose"), value("advantage"), value("business")].join("\n")],
    ["اولویت نقش", value("position") + " · " + rolePriority() + "\nشواهد: " + value("role-proof")],
    ["چرا و چه چیزی؟", value("hr-challenge") + "\nموضوع کلیدی HR: " + value("hr-topic")],
    ["چگونه؟", "جهت انتخابی: " + value("selected") + "\nگزینهٔ جایگزین: " + value("alternative") + "\nزمینهٔ مطلوب: " + $("orientation").selectedOptions[0].textContent + "\nدلیل تناسب: " + value("rationale") + (value("global") ? "\nحدود تصمیم ستاد و واحدها: " + value("global") : "")],
    ["بازبینی", value("review")]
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
  if (!strategy && value("evidence").length < 8) {
    $("status").textContent = "یک مشاهدهٔ کوتاه دربارهٔ موقعیت خود بنویسید.";
    $("evidence").focus();
    return;
  }
  if (strategy && [...$("trost-strategy").querySelectorAll("input[required]")].some(input => !input.value.trim())) {
    $("status").textContent = "فیلدهای ضروری را با اطلاعات تصمیم تکمیل کنید.";
    return;
  }
  const sections = strategy ? hrStrategySections() : [
    ["صورت‌مسئله", value("evidence")],
    ["نتیجهٔ مورد انتظار", value("target") || "یک تغییر قابل مشاهده و زمان بازبینی تعیین کنید."],
    ["اقدام پیشنهادی", module.action],
    ["سنجش", module.metric]
  ];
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
