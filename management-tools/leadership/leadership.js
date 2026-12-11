"use strict";

const $ = id => document.getElementById(id);
const library = window.HB_LEADERSHIP;
const params = new URLSearchParams(location.search);
const bookId = Object.hasOwn(library, params.get("book")) ? params.get("book") : "ceo";
const book = library[bookId];

for (const [id, item] of Object.entries(library)) {
  const link = document.createElement("a");
  link.href = "?book=" + id;
  link.textContent = item.title;
  if (id === bookId) link.setAttribute("aria-current", "page");
  $("books").append(link);
}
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
  $("module-title").textContent = module.title;
  $("lens").textContent = module.lens;
  $("example").textContent = module.example;
  $("prompt-label").textContent = module.question;
  $("source").querySelector("span").textContent = module.ref;
  $("case-link").href = "../../your-case/?" + new URLSearchParams({ from: "leadership", tool: bookId, module: module.key });
  $("result").hidden = true;
  $("status").textContent = "";
}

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
