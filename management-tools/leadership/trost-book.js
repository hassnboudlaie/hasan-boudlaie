const params = new URLSearchParams(location.search);
if (params.get("book") === "trost" && params.has("chapter")) {
  const marker = document.getElementById("tr-book-loading");
  try {
    const groups = await Promise.all([
      import("./trost-book-foundations.js?v=1"),
      import("./trost-book-practices.js?v=7"),
      import("./trost-book-operations.js?v=1"),
    ]);
    renderBook(groups.flatMap(group => group.default));
    marker.remove();
  } catch (error) {
    marker.textContent = "فصل‌ها بارگذاری نشدند. صفحه را دوباره بارگذاری کنید.";
    console.error(error);
  }
}

function renderBook(data) {
  const chapters = data.map(([number, title, en, records]) => ({
    number, title, en, units: records.map((
      [ref, title, en, page, figure, slides, concept, visual, scenario, question, choices, feedback, prompts, indicator]
    ) => ({
      ref, title, en, page, figure, slides, concept, visual, scenario, question, choices,
      feedback, prompts, indicator, chapterNumber: number,
    })),
  }));
  const units = chapters.flatMap(chapter => chapter.units);
  const number = new Intl.NumberFormat("fa-IR");
  const content = document.getElementById("tr-book-content");
  const heading = document.getElementById("tr-book-title");
  const learn = params.get("track") === "learn";
  const track = learn ? "learn" : "organization";
  const project = learn ? null : window.HBTrostProject;
  const baseline = project?.readBrief();
  const storageKey = "hb-trost-book-v1-" + track;
  const originalSlides = "https://armintrost.de/wp-content/uploads/2021/01/HUMAN-RESOURCES-STRATEGIES.pdf";
  const saved = readEntries();
  const chapter = chapters.find(item => String(item.number) === params.get("chapter"));
  const unit = chapter?.units.find(item => item.ref === params.get("section")) || chapter?.units[0];

  for (const [mode, id] of [["learn", "trost-learn-link"], ["organization", "trost-org-link"]]) {
    const a = document.getElementById(id);
    a.href = route(chapter?.number || "all", unit?.ref, mode);
    if (mode === track) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  }

  const nav = node("nav", "", "tr-book-nav");
  nav.setAttribute("aria-label", "ناوبری کتاب");
  nav.append(link("مسیر پایهٔ هفت‌گامی", routeBase()));
  if (chapter) nav.append(link("فهرست همهٔ فصل‌ها", route("all")));
  else {
    const next = units.find(item => !Object.hasOwn(saved, item.ref));
    if (next) nav.append(link(
      Object.keys(saved).length ? "ادامه از اولین بخشِ بررسی‌نشده" : "شروع فصل اول",
      route(next.chapterNumber, next.ref),
    ));
  }
  const progress = node("p", "", "tr-book-progress");
  progress.setAttribute("role", "status");
  const control = makeCatalog();
  content.append(nav, progress, control);
  updateProgress();
  if (chapter && unit) {
    heading.textContent = "فصل " + number.format(chapter.number) + " · " + chapter.title;
    renderUnit(chapter, unit);
  } else {
    heading.textContent = "فهرست ۱۳ فصل کتاب تروست";
  }

  function node(tag, value = "", className) {
    const el = document.createElement(tag);
    if (value) el.textContent = value;
    if (className) el.className = className;
    return el;
  }

  function link(label, href) {
    const a = node("a", label);
    a.href = href;
    return a;
  }

  function sourceLink(label, href) {
    const a = link(label, href);
    a.target = "_blank";
    a.rel = "noopener";
    return a;
  }

  function isolated(text, lang = "en") {
    const item = node("bdi", text);
    item.dir = "ltr";
    item.lang = lang;
    return item;
  }

  function route(chapterNumber, unitRef, mode = track) {
    const query = new URLSearchParams({ book: "trost", track: mode, chapter: chapterNumber });
    if (unitRef) query.set("section", unitRef);
    if (project && mode === "organization") query.set("project", project.id);
    return "?" + query;
  }

  function routeBase() {
    const url = "?" + new URLSearchParams({ book: "trost", track });
    return project ? project.pin(url) : url;
  }

  function details(title, open = false) {
    const item = node("details", "", "tr-book-details");
    item.open = open;
    item.append(node("summary", title));
    return item;
  }

  function readEntries() {
    if (project) {
      return Object.fromEntries(units.flatMap(unit => {
        const entry = project.readWorksheet(unit.ref);
        return entry ? [[unit.ref, entry]] : [];
      }));
    }
    try {
      const current = JSON.parse(localStorage.getItem(storageKey) || "{}");
      return current && typeof current === "object" && !Array.isArray(current) ? current : {};
    } catch {
      return {};
    }
  }

  function saveEntry(ref, entry) {
    try {
      if (project) {
        if (!project.saveWorksheet(ref, entry)) return false;
      } else {
        const latest = readEntries();
        localStorage.setItem(storageKey, JSON.stringify({ ...latest, [ref]: entry }));
      }
      saved[ref] = entry;
      updateProgress();
      return true;
    } catch {
      return false;
    }
  }

  function updateProgress() {
    const count = units.filter(item => Object.hasOwn(saved, item.ref)).length;
    progress.textContent = number.format(count) + " از " + number.format(units.length) + (
      learn ? " تصمیم آموزشی بررسی شده · پیشرفت در همین مرورگر" : " کاربرگ ذخیره شده · داده‌ها در همین مرورگر"
    );
  }

  function makeCatalog() {
    const outline = details("فهرست فصل‌ها و بخش‌های کتاب", !chapter);
    for (const [title, min, max] of [
      ["مبانی و ساخت راهبرد", 1, 4], ["حوزه‌های منابع انسانی", 5, 10], ["عملیات و تحول", 11, 13],
    ]) {
      const group = details(title, !chapter || (chapter.number >= min && chapter.number <= max));
      for (const item of chapters.filter(candidate => candidate.number >= min && candidate.number <= max)) {
        const label = number.format(item.number) + " · " + item.title;
        const entry = details(label, item === chapter);
        const list = node("ol", "", "tr-book-unit-list");
        for (const topic of item.units) {
          const li = node("li");
          const a = link(topic.title, route(item.number, topic.ref));
          if (unit === topic) a.setAttribute("aria-current", "page");
          a.prepend(isolated(topic.ref + " · ", "en"));
          li.append(a);
          list.append(li);
        }
        entry.append(list);
        group.append(entry);
      }
      outline.append(group);
    }
    return outline;
  }

  function renderUnit(chapter, unit) {
    const section = node("section", "", "tr-book-unit");
    section.setAttribute("aria-labelledby", "tr-book-unit-title");
    const pickerLabel = node("label", "بخش این فصل");
    const picker = node("select");
    picker.id = "tr-book-section";
    for (const item of chapter.units) picker.add(new Option(item.title, item.ref, item === unit, item === unit));
    picker.disabled = chapter.units.length === 1;
    picker.addEventListener("change", () => { location.href = route(chapter.number, picker.value); });
    pickerLabel.append(picker);
    const title = node("h3", unit.title);
    title.id = "tr-book-unit-title";
    const en = node("p", "", "tr-book-en");
    en.append(isolated(unit.en));
    const lesson = details("مفهوم و کاربرد", true);
    lesson.append(node("p", unit.concept));
    const diagram = node("ul", "", "tr-book-diagram");
    diagram.setAttribute("aria-label", "اجزای تصمیم");
    for (const label of unit.visual) diagram.append(node("li", label));
    lesson.append(diagram);
    if (unit.ref === "11.1") {
      const routing = details("این کار منابع انسانی را به چه کسی بسپاریم؟");
      routing.id = "trost-hr-routing";
      const grid = node("ul", "", "tr-book-diagram");
      grid.setAttribute("aria-label", "چهار مسیر کار از نظر پیچیدگی تخصصی و پویایی روابط");
      for (const [label, body] of [
        ["هر دو کم · خدمت استاندارد", "ثبت کار تکراری با رویهٔ روشن؛ مثلاً به‌روزرسانی کد شیفت."],
        ["تخصص بالا، روابط کم · خبره", "بررسی یک مسئلهٔ فنی مشخص؛ مثلاً تفسیر یک بند قرارداد با خبرهٔ در دسترس."],
        ["تخصص کمتر، روابط بالا · مدیر خط", "حل اختلاف شیفت در همان تیم؛ کسی مسئول است که کار و روابط را از نزدیک می‌شناسد."],
        ["هر دو بالا · خط با کمک خبرگان", "بازطراحی فوق‌العادهٔ شیفت در چند شعبه؛ مدیر خط با متخصص مالی، پرداخت و روابط کار."]
      ]) {
        const item = node("li");
        item.append(node("strong", label), node("p", body));
        grid.append(item);
      }
      routing.append(grid, node("p", "اجرا، نظر تخصصی و تصمیم نهایی یکی نیستند. در مثال فوق‌العادهٔ شیفت، مدیر خط اثر بر شیفت‌ها را می‌سنجد؛ خبره ضابطه و هزینه را بررسی می‌کند؛ مرجع مصوب تصمیم می‌گیرد. هماهنگ‌کننده مسیر ارجاع را روشن می‌کند، نه اینکه مرجع تصمیم تازه‌ای بسازد."));
      routing.append(node("p", "بازنمایی تألیفی HB از شکل ۱۱٫۲ و بخش ۱۱٫۱، ص. ۲۹۵ تا ۲۹۷ چاپی؛ نمونه‌ها فرضی‌اند. این نقشه با مدل سه‌ستونی شکل ۱۱٫۱ یکی نیست."));
      lesson.append(routing);
    }
    if (unit.ref === "11.2") {
      const flow = details("یک شاخص، دو کاربرد: بازخورد یا کنترل؟");
      flow.id = "trost-hr-metric-flow";
      const grid = node("ul", "", "tr-book-diagram");
      grid.setAttribute("aria-label", "مقایسهٔ بازخورد به تیم و نظارت مدیر");
      for (const [label, body] of [
        ["بازخورد برای یادگیری", "تیم جذب، مدت تأمین نقش را برای اصلاح فرایند خودش بررسی می‌کند. مدیر فرصت بازبینی و دریافت نظر از واحد متقاضی را فراهم می‌کند."],
        ["کنترل مدیریتی", "مدیر همان عدد را برای پایش تعهد واحد می‌خواهد. روشن کنید عدد به چه تصمیمی می‌انجامد؛ فشار برای سرعت ممکن است دقت انتخاب را پایین بیاورد."]
      ]) {
        const item = node("li");
        item.append(node("strong", label), node("p", body));
        grid.append(item);
      }
      flow.append(grid, node("p", "پیش از افزودن شاخص بپرسید: هدف چیست، چه کسی بر اساس آن عمل می‌کند، و اگر از هدف دور شدیم چه تغییری می‌دهیم؟ در مثال جذب، کنار زمان تأمین، نتیجهٔ ارزیابی مرتبط با شغل را هم ببینید؛ دادهٔ ناقص را صفر نگیرید."));
      flow.append(node("p", "بازنمایی تألیفی HB از شکل ۱۱٫۶ و بخش ۱۱٫۲، ص. ۳۰۶ تا ۳۰۸ چاپی؛ نمونه و شیوهٔ بازبینی، پیشنهاد HB است."));
      lesson.append(flow);
    }
    if (unit.ref === "10.3") {
      const flow = details("اگر خروج رخ دهد، چه چیزی از دست می‌رود؟");
      flow.id = "trost-retention-risk";
      const grid = node("ol", "", "tr-book-diagram");
      grid.setAttribute("aria-label", "چهار ترکیبِ نشانهٔ خروج و اثر آن بر کار");
      for (const [label, body] of [
        ["نشانهٔ کم، اثر کم", "کار را زیر نظر بگیرید؛ اقدام ویژه فعلاً اولویت ندارد."],
        ["نشانهٔ کم، اثر زیاد", "بدون حدس دربارهٔ فرد، پوشش نقش و انتقال دانش را آماده کنید."],
        ["نشانهٔ زیاد، اثر کم", "گفت‌وگو و انتقال کار را برنامه‌ریزی کنید؛ هدف نگه‌داشتن همه به هر قیمت نیست."],
        ["نشانهٔ زیاد، اثر زیاد", "با گفت‌وگوی داوطلبانه و بررسی شرایط کار شروع کنید؛ هم‌زمان برای پوشش کار آماده شوید."]
      ]) {
        const card = node("li");
        card.append(node("strong", label), node("p", body));
        grid.append(card);
      }
      flow.append(grid, node("p", "مثال فرضی HB: در یک شرکت پخش، فقط یک نقش می‌تواند برنامهٔ مسیرها را پس از اختلال اصلاح کند. اثرِ خالی‌ماندن نقش بالاست؛ اما بدون شاهد، احتمال خروج نامشخص است. مدیر عملیات می‌تواند یک جایگزین را برای پوشش مسیر تمرین دهد و زمان تحویل را بسنجد."),
        node("p", "مبنا: بخش ۱۰٫۳، شکل ۱۰٫۸، ص. ۲۷۹ تا ۲۸۰ چاپی و اسلاید ۲۴۶. بازنمایی HB در سطح نقش است؛ نه پیش‌بینی خروج فرد، نه رتبه یا نمره."));
      lesson.append(flow);
    }
    if (unit.ref === "13.2") {
      const flow = details("از شعار اعتماد تا تغییر قاعده");
      flow.id = "trost-structure-to-culture";
      const grid = node("ol", "", "tr-book-diagram");
      grid.setAttribute("aria-label", "دو نقطهٔ شروع برای تغییر فرهنگ");
      for (const [label, body] of [
        ["از ارزش اعلام‌شده", "از تیم می‌خواهیم به مشتری سریع جواب دهد، اما سه امضای قبلی را نگه می‌داریم. رفتار تازه هنوز دشوار است."],
        ["از قاعدهٔ قابل آزمون", "ارزشِ مطلوب جهت می‌دهد، اما آزمون از تغییر مسئولیت یا روال شروع می‌شود: اختیار یک تصمیم کم‌ریسک را روشن کنید، رفتار را ببینید و بعد دربارهٔ تغییر فرهنگ داوری کنید."]
      ]) {
        const card = node("li");
        card.append(node("strong", label), node("p", body));
        grid.append(card);
      }
      flow.append(grid, node("p", "مثال فرضی HB: در یک فروشگاه زنجیره‌ای یک شعبه اجازه دارد مرجوعی ساده را طبق سقف مصوب همان‌جا حل کند؛ موارد مشکوک همچنان ارجاع می‌شوند. زمان رسیدگی و تعداد ارجاع‌های لازم را جدا ببینید. سرعت بیشتر به‌تنهایی شاهد تغییر فرهنگ نیست."),
        node("p", "مبنا: بخش ۱۳٫۲ و شکل‌های ۱۳٫۲ و ۱۳٫۳، ص. ۳۵۶ تا ۳۵۸ چاپی. نمودار تصمیم و مثال، بازنمایی تألیفی HB است."));
      lesson.append(flow);
    }
    if (unit.ref === "12.3") {
      const flow = details("شش تصمیم در طراحی تغییر");
      flow.id = "trost-change-dimensions";
      const grid = node("ol", "", "tr-book-diagram");
      grid.setAttribute("aria-label", "شش محور مقایسهٔ تغییر برنامه‌ریزی‌شده و تغییر تدریجی");
      for (const [label, body] of [
        ["۱. حالت عادی کار", "پس از تغییر به ثبات برگردیم یا اصلاح را بخشی از کار روزمره بدانیم؟"],
        ["۲. اندازهٔ تغییر", "یک جهش سراسری لازم است یا چند تغییر کوچک که یک هدف مشترک دارند؟"],
        ["۳. آغازگر و اختیار", "مدیر ارشد آغاز می‌کند یا تیم نزدیک به مسئله؛ کدام تصمیم در اختیار چه کسی است؟"],
        ["۴. روش تصمیم", "اثر را از پیش بررسی کنیم یا با آزمایش کوچک و برگشت‌پذیر یاد بگیریم؟"],
        ["۵. نقش مدیریت تغییر", "پس از تصمیم، آموزش و حمایت لازم است؛ وقتی تیم خودش تغییر را پیش می‌برد، ببینید کدام حمایت هنوز لازم است."],
        ["۶. زمان مشارکت", "پس از روشن‌شدن جزئیات اطلاع بدهیم یا افراد درگیر را از مرحلهٔ طراحی وارد کنیم؟"]
      ]) {
        const card = node("li");
        card.append(node("strong", label), node("p", body));
        grid.append(card);
      }
      flow.append(grid, node("p", "مثال فرضی HB: کارخانه‌ای رویهٔ تحویل شیفت را عوض می‌کند. حدود ایمنی ثابت است؛ دو شیفت می‌توانند قالب تحویل را آزمایش کنند. کنار زمان تحویل، جاافتادن موارد ایمنی را بسنجید. اگر مورد ایمنی جا افتاد، آزمایش را متوقف و علت را بررسی کنید."),
        node("p", "مبنا: بخش ۱۲٫۳ و شکل‌های ۱۲٫۶ و ۱۲٫۷، ص. ۳۴۵ تا ۳۴۶ چاپی. تروست این محورها را توصیفی می‌داند؛ کنار هم بودن دو رویکرد ممکن است. کارت‌ها و نمونه، طراحی HB است."));
      lesson.append(flow);
    }
    if (unit.ref === "11.3") {
      const flow = details("فناوری کار چه کسی را بهتر می‌کند؟");
      flow.id = "trost-hr-digital-choices";
      const grid = node("ul", "", "tr-book-diagram");
      grid.setAttribute("aria-label", "چهار تصمیم راهبردی دربارهٔ فناوری منابع انسانی");
      for (const [label, body] of [
        ["۱. مخاطب اصلی", "صرفه‌جویی وقت تیم منابع انسانی را از کم‌شدن زحمت کارکنان یا مدیران خط جدا ببینید."],
        ["۲. نقش تحلیل", "مشخص کنید سامانه خودش پیشنهاد را تعیین می‌کند یا فقط شواهدی برای تصمیمِ فردی پاسخ‌گو می‌آورد."],
        ["۳. مرز خودکارسازی", "تصمیم بگیرید چه کاری تکراری است و چه گفت‌وگویی ارزش دارد انسانی بماند."],
        ["۴. انتخاب ابزار", "یک سامانهٔ یکپارچه را با ابزار تخصصیِ همان نیاز مقایسه کنید؛ هزینهٔ اتصال و نگهداری را هم ببینید."]
      ]) {
        const card = node("li");
        card.append(node("strong", label), node("p", body));
        grid.append(card);
      }
      flow.append(grid, node("p", "مثال فرضی HB: در یک شرکت پخش، سامانه می‌تواند مسیرهای یادگیری را به خود کارکنان پیشنهاد کند؛ این با رتبه‌بندی پنهانی کارکنان از روی سابقهٔ دوره‌ها فرق دارد. در طراحی HB نه دادهٔ فردی وارد کنید و نه تصمیم استخدام، ارتقا یا خروج را به ابزار بسپارید."),
        node("p", "مبنا: بخش ۱۱٫۳ و شکل‌های ۱۱٫۸ و ۱۱٫۹، ص. ۳۲۱ تا ۳۲۷ چاپی؛ کارت‌ها و نمونه، طراحی HB است."));
      lesson.append(flow);
    }
    if (unit.ref === "10.2") {
      const survey = details("هفت تصمیم پیش از نظرخواهی");
      survey.id = "trost-survey-decisions";
      const grid = node("dl");
      for (const [label, body] of [
        ["سفارش‌دهنده", "از چند ذی‌نفع می‌خواهیم استفاده کنند، یا یک مسئول با تصمیمی مشخص داریم؟"],
        ["اولویت", "اول مسئلهٔ تصمیم را تعیین می‌کنیم، یا از پاسخ موضوعی برای پیگیری پیدا می‌کنیم؟"],
        ["روش شنیدن", "پاسخ ساختاریافته و بی‌نام، یا گفت‌وگوی مستقیم و امن؟"],
        ["دامنه", "صدای همه لازم است، یا نمونه‌ای که شیفت‌ها و واحدهای مرتبط را پوشش دهد؟"],
        ["زمان", "سنجش ادواری برای مقایسه، یا سنجش کوتاه نزدیک به زمان تصمیم؟"],
        ["دسترسی به نتیجه", "خلاصه برای کارکنان و یافتهٔ قابل اقدام برای چه مسئولی؟"],
        ["پیگیری", "برنامهٔ رسمیِ جدا، یا بازبینی در جلسه‌ای که همین حالا تصمیم در آن گرفته می‌شود؟"]
      ]) grid.append(node("dt", label), node("dd", body));
      survey.append(grid, node("p", "مثال فرضی HB: گزارش‌های شیفت شب در سامانهٔ جدید ناقص می‌ماند. قبل از نظرخواهی معلوم کنید مدیر عملیات می‌خواهد راهنما را عوض کند یا دسترسی را. پاسخ شیفت روز به‌تنهایی نمایندهٔ شیفت شب نیست."));
      survey.append(node("p", "بازنمایی تألیفی HB از شکل‌های ۱۰٫۵ تا ۱۰٫۷، ص. ۲۷۰ تا ۲۷۶ چاپی. این انتخاب‌ها رتبه‌بندی نیستند؛ برای تیم کوچک یا موضوع حساس، داده‌ای منتشر نکنید که پاسخ‌دهنده را قابل شناسایی کند."));
      lesson.append(survey);
    }
    if (unit.ref === "10.1") {
      const axes = details("انعطاف کار: چه کسی تصمیم می‌گیرد؟");
      axes.id = "trost-flexibility-authority";
      const grid = node("dl");
      for (const [label, body] of [
        ["اختیار کارکنان", "ساعت و محل کار چقدر قابل انتخاب است؟ ثابت، محدود یا گسترده؟"],
        ["مرجع تعیین قاعده", "چه کسی این میزان اختیار را تعیین می‌کند: مدیریت بالاتر، خود تیم یا کارکنان به‌صورت جمعی؟"],
        ["مثال فرضی HB", "در دو شعبه کارکنان می‌توانند شیفت را جابه‌جا کنند. در اولی ستاد شرط‌ها را تعیین کرده؛ در دومی هر تیم، در چارچوب پوشش مشتری، قاعدهٔ خودش را می‌چیند. نتیجهٔ ظاهری مشابه است، ولی اختیار تعیین قاعده یکی نیست."]
      ]) grid.append(node("dt", label), node("dd", body));
      axes.append(grid, node("p", "در کاربرگ هم میزان اختیار و هم مرجع تعیین قاعده را بنویسید. یک محدودیت واقعی، مثل پوشش شیفت یا تحویل کار، و شاهدی برای بازبینی آن اضافه کنید."));
      axes.append(node("p", "بازنمایی تألیفی HB از شکل ۱۰٫۲ تروست، صفحهٔ ۲۶۱ چاپی. انعطاف بیشتر لزوماً طرح مناسب‌تر نیست."));
      lesson.append(axes);
    }
    if (unit.ref === "9.2") {
      const axes = details("چهار تصمیم دربارهٔ حقوق پایه");
      axes.id = "trost-base-pay-axes";
      const grid = node("dl");
      for (const [label, first, second] of [
        ["مبنای گرید", "ارزش‌گذاری شغلِ از پیش تعریف‌شده", "گرید متناسب با مسئولیتی که فرد واقعاً می‌پذیرد"],
        ["ساختار بازه‌ها", "گریدهای بیشتر با بازه‌های باریک", "گریدهای کمتر با بازه‌های پهن"],
        ["فاصلهٔ حقوق پایه", "فاصلهٔ بیشتر میان سطوح سازمانی", "فاصلهٔ کمتر میان سطوح سازمانی"],
        ["انعطاف در جذب", "پیشنهاد در چارچوب بازهٔ تعیین‌شده", "انعطاف برای جذب فرد کمیاب در نقش کلیدی"]
      ]) {
        const description = node("dd");
        description.append(node("strong", first), node("br"), document.createTextNode(second));
        grid.append(node("dt", label), description);
      }
      axes.append(grid, node("p", "بازنمایی تألیفی HB از شکل‌های ۹٫۵ و ۹٫۷. پهنای بازه با فاصلهٔ حقوق میان سطوح یکی نیست؛ هیچ‌کدام به‌تنهایی مجوز پیشنهاد خارج از بازه نمی‌دهد."));
      axes.append(node("p", "تمرین HB: واحد تحلیل داده نقش کمیابی دارد که مسئولیتش رشد می‌کند. یکی از چهار تصمیم را انتخاب کنید. اگر بازه را پهن می‌کنید، معیار حرکت در بازه را بنویسید. اگر استثنای جذب می‌خواهید، ابتدا نقش کلیدی، شواهد بازار و مرجع تأیید را روشن کنید. در کاربرگ مبلغ یا نام فرد وارد نکنید."));
      lesson.append(axes);
    }
    if (unit.ref === "9.1") {
      const axes = details("شش تصمیم در سیاست پرداخت");
      axes.id = "trost-pay-policy-axes";
      const grid = node("dl");
      for (const [label, first, second] of [
        ["نقش پرداخت", "جبرانِ مسئولیت و نتیجهٔ کار", "فراهم‌کردن امکان تمرکز بر کار"],
        ["میزان تفکیک", "قواعد جداگانه برای تفاوت‌های معنادار", "قاعده‌های کم‌شمار و فهم‌پذیر"],
        ["شفافیت", "محرمانگی مبالغ فردی", "شفافیت گسترده‌تر با قواعد روشن"],
        ["انگیزه", "تکیهٔ بیشتر بر مشوق مالی", "اتکا به انگیزهٔ درونی پس از پرداخت مناسب"],
        ["گفت‌وگو دربارهٔ پول", "گفت‌وگوی مکرر دربارهٔ پرداخت", "گفت‌وگو در مقاطع مشخص، نه در کار روزمره"],
        ["مرجع تصمیم", "تصمیم مدیران", "نقش بیشتر کارکنان در تصمیم"]
      ]) {
        const description = node("dd");
        description.append(node("strong", first), node("br"), document.createTextNode(second));
        grid.append(node("dt", label), description);
      }
      axes.append(grid, node("p", "بازنمایی تألیفی HB از شکل ۹٫۲، ص. ۲۳۶ چاپی. این‌ها انتخاب‌های طراحی‌اند، نه نسخهٔ ثابت. برای بررسی انصاف، مقایسهٔ افراد، مشاغل و تغییر مسئولیت در زمان را از هم جدا کنید (شکل ۹٫۱). ارقام حقوق فردی وارد نکنید."));
      lesson.append(axes);
    }
    if (unit.ref === "8.2") {
      const axes = details("هفت تصمیم برای توسعهٔ استعداد");
      axes.id = "trost-talent-development-axes";
      const grid = node("dl");
      for (const [label, first, second] of [
        ["مسئول رشد", "سازمان مسیر توسعه را برعهده می‌گیرد", "فرد مسیر را پیش می‌برد و سازمان شرایط را فراهم می‌کند"],
        ["مسیر شغلی", "گام‌های رسیدن به نقش از پیش تعریف می‌شوند", "مسیرهای طی‌شده برای جهت‌گیری نشان داده می‌شوند"],
        ["نقش چالش‌برانگیز", "سازمان مأموریت مشخصی واگذار می‌کند", "فرصت‌ها آشکارند و فرد داوطلب می‌شود"],
        ["منتور", "با توجه به تناسب، منتور تعیین می‌شود", "رابطه با آشنایی و تمایل دوطرفه شکل می‌گیرد"],
        ["یادگیری عملی", "پروژه‌ای ویژه در کنار کار معمول واگذار می‌شود", "تیم از حل مسئله‌ای در خودِ کار یاد می‌گیرد"],
        ["پشتیبانی", "فرایند و داده مسیر را منظم می‌کنند", "همراهی و گفت‌وگو محور کار است"],
        ["مبنای تصمیم", "تناسب با معیارهای ازپیش‌روشن بررسی می‌شود", "اعتماد حاصل از همکاری و شناخت وزن بیشتری می‌گیرد"]
      ]) {
        const description = node("dd");
        description.append(node("strong", "طراحی رسمی: "), document.createTextNode(first), node("br"), node("strong", "توانمندسازی: "), document.createTextNode(second));
        grid.append(node("dt", label), description);
      }
      axes.append(grid, node("p", "بازنمایی تألیفی HB از شکل ۸٫۶، ص. ۲۱۱ چاپی. برای فرصت رشد از این مقایسه استفاده کنید؛ اعتماد جای معیار شغل و فرصت برابر را نمی‌گیرد."));
      lesson.append(axes);
    }
    if (unit.ref === "7.3") {
      const axes = details("۹ انتخاب برای طراحی یادگیری در کار");
      const rows = [
        ["تشخیص نیاز", "سازمان بر پایهٔ ارزیابی مشخص می‌کند", "فرد یا تیم نیاز را در کار تشخیص می‌دهد"],
        ["انگیزهٔ یادگیری", "الزام‌های تعریف‌شدهٔ شغل", "ابهام واقعی و کنجکاوی برای حل مسئله"],
        ["یادگیرنده", "تمرکز بر رشد فرد", "یادگیری فرد در گفت‌وگو با تیم و شبکه"],
        ["زمان یادگیری", "طبق برنامه و زمان‌بندی", "با پیش‌آمدن موقعیت مناسب"],
        ["پیوند با کار", "تمرین خارج از کار، سپس انتقال", "تمرین در دل کار واقعی"],
        ["موقع نیاز", "آمادگیِ پیش از نیاز", "دسترسی به کمک در لحظهٔ نیاز"],
        ["سازمان‌دهی", "دورهٔ رسمی و قابل پیگیری", "شرایط مساعد برای یادگیری غیررسمی"],
        ["از چه کسی", "مدرس یا مربی حرفه‌ای", "همتایان از یکدیگر"],
        ["روش", "آموزش و راهنمایی", "آزمون و بازاندیشی در محیط امن"]
      ];
      axes.id = "trost-learning-axes";
      const grid = node("dl");
      for (const [label, stable, agile] of rows) {
        const description = node("dd");
        description.append(node("strong", "ثبات: "), document.createTextNode(stable), node("br"), node("strong", "چابکی: "), document.createTextNode(agile));
        grid.append(node("dt", label), description);
      }
      axes.append(grid, node("p", "این دو منطق می‌توانند کنار هم کار کنند. بازنمایی آموزشی HB از شکل ۷٫۸ کتاب، ص. ۱۷۹ چاپی؛ نه پرسشنامه یا امتیازدهی."));
      lesson.append(axes);
    }
    if (unit.ref === "7.4") {
      const axes = details("سه تصمیم برای نگهداشت دانش");
      axes.id = "trost-knowledge-axes";
      const grid = node("dl");
      for (const [label, options] of [
        ["دامنه", "اول نقش‌های کلیدی را پوشش دهیم، یا برای هر واحدی که نیاز دارد مسیر دسترسی بسازیم؟"],
        ["راه انتقال", "Collect: راهنمای قابل بایگانی و بازیابی. Connect: یافتن فرد باتجربه و گفت‌وگو روی مسئلهٔ واقعی."],
        ["انگیزهٔ مشارکت", "اشتراک را مسئولیتی روشن قرار دهیم یا برای مشارکت داوطلبانه وقت، امکان و قدردانی فراهم کنیم؟"]
      ]) grid.append(node("dt", label), node("dd", options));
      axes.append(grid, node("p", "بازنمایی آموزشی HB از شکل‌های ۷٫۹ تا ۷٫۱۱، ص. ۱۸۲ تا ۱۸۴ چاپی. می‌توانید برای انواع مختلف دانش، انتخاب‌های متفاوتی داشته باشید."));
      lesson.append(axes);
    }
    section.append(pickerLabel, title, en, lesson, evidenceSources(chapter, unit));
    section.append(learn ? learnerWork(unit) : organizationWork(unit));
    section.append(unitNavigation(unit));
    content.append(section);
  }

  function evidenceSources(chapter, unit) {
    const area = details(unit.slides.length ? "تصاویر اصلی و منبع این بخش" : "منبع شکل و مطالعهٔ بیشتر");
    const bookLink = sourceLink(
      "کتاب، بخش " + unit.ref + " · صفحهٔ چاپی " + number.format(unit.page)
      + (unit.figure ? " · شکل " + unit.figure : ""),
      "https://doi.org/10.1007/978-3-030-30592-5_" + chapter.number
    );
    area.append(bookLink);
    for (const slide of unit.slides) {
      const figure = node("figure", "", "tr-slide-card");
      const image = new Image(1440, 1019);
      image.src = "trost-slides/" + slide + ".svg";
      image.alt = "اسلاید " + number.format(slide) + " دورهٔ تروست · " + unit.title;
      image.loading = "lazy";
      image.decoding = "async";
      const full = sourceLink("", image.src);
      full.setAttribute("aria-label", "نمای بزرگ اسلاید " + number.format(slide));
      full.append(image);
      const caption = node("figcaption");
      caption.append(sourceLink("اسلاید " + number.format(slide) + " در PDF اصلی", originalSlides + "#page=" + slide));
      figure.append(full, caption);
      area.append(figure);
    }
    if (!unit.slides.length) {
      area.append(node("p", "نمای مفهومی بالا بازنمایی آموزشی HB از این بخش کتاب است."));
    }
    return area;
  }

  function unitNavigation(unit) {
    const position = units.indexOf(unit);
    const actions = node("nav", "", "tr-book-nav tr-unit-nav");
    actions.setAttribute("aria-label", "گام‌های مطالعه");
    for (const [index, label] of [[position - 1, "بخش قبل"], [position + 1, "بخش بعد"]]) {
      const adjacent = units[index];
      if (adjacent) actions.append(link(label, route(adjacent.chapterNumber, adjacent.ref)));
    }
    if (position === units.length - 1) actions.append(link("بازگشت به فهرست کتاب", route("all")));
    return actions;
  }

  function requiredText(label, name, value, multiline = true) {
    const wrapper = node("label", label);
    const input = node(multiline ? "textarea" : "input");
    input.name = name;
    input.maxLength = multiline ? 1600 : 240;
    input.required = true;
    if (multiline) input.rows = 3;
    if (typeof value === "string") input.value = value;
    wrapper.append(input);
    return wrapper;
  }

  function learnerWork(unit) {
    const area = details("تمرین کیس فراز پایش", true);
    const current = saved[unit.ref];
    area.append(node("p", unit.scenario, "tr-case-story"));
    const form = node("form", "", "tr-case-form");
    const group = node("fieldset");
    group.append(node("legend", unit.question));
    const shift = units.indexOf(unit) % unit.choices.length;
    const order = unit.choices.map((_, index) => (index + shift) % unit.choices.length);
    for (const index of order) {
      const wrapper = node("label", "", "tr-case-option");
      const input = node("input");
      input.type = "radio";
      input.name = "option";
      input.value = String(index);
      input.required = true;
      input.checked = current?.answer === index;
      wrapper.append(input, node("span", unit.choices[index]));
      group.append(wrapper);
    }
    const reason = requiredText("دلیل انتخاب و شاهد شما از کیس", "reason", current?.reason);
    const submit = node("button", "بررسی تصمیم", "primary");
    submit.type = "submit";
    const feedback = node("div", "", "tr-case-feedback");
    feedback.tabIndex = -1;
    feedback.hidden = true;
    function showFeedback(answer, persisted) {
      feedback.replaceChildren(
        node("strong", answer === 0 ? "این انتخاب با شواهد کیس سازگار است." : "شواهد کیس، انتخاب دیگری را تقویت می‌کند."),
        node("p", unit.feedback),
        node("small", persisted ? "برای خودارزیابی، دلیل‌تان را با استدلال بالا مقایسه کنید." : "پاسخ در این مرورگر ذخیره نشد."),
      );
      feedback.hidden = false;
    }
    if (current && Number.isInteger(current.answer)) showFeedback(current.answer, true);
    form.addEventListener("submit", event => {
      event.preventDefault();
      const entry = new FormData(form);
      const answer = Number(entry.get("option"));
      const rationale = String(entry.get("reason")).trim();
      if (!rationale) {
        const field = form.elements.reason;
        field.setCustomValidity("استدلال کوتاه خود را بنویسید.");
        field.reportValidity();
        return;
      }
      showFeedback(answer, saveEntry(unit.ref, { answer, reason: rationale }));
      feedback.focus();
    });
    reason.addEventListener("input", () => form.elements.reason.setCustomValidity(""));
    form.append(group, reason, submit, feedback);
    area.append(form);
    return area;
  }

  function organizationWork(unit) {
    const area = details("کاربرگ تصمیم سازمان", true);
    let current = saved[unit.ref] || {};
    const form = node("form", "", "tr-case-form");
    const hint = node("p", "سنجهٔ پیشنهادی · " + unit.indicator, "tr-book-en");
    let reconnect;
    if (project) {
      const connected = details("مبنای این کاربرگ در پرونده", unit.ref === "5.2");
      connected.id = "tr-linked-brief";
      if (baseline) {
        const briefStatus = baseline.stale ? "راهبرد بعد از ساخت گزارش تغییر کرده است" : baseline.status;
        connected.append(node("strong", briefStatus));
        for (const [label, value] of [
          ["وعدهٔ کسب‌وکار", baseline.inputs.purpose],
          ["مزیت رقابتی", baseline.inputs.advantage],
          ["چالش انسانی", baseline.inputs.challenge],
          ["نقش منتخب", baseline.role?.title],
          ["حجم و دوره", baseline.role && baseline.role.count + " نفر در " + baseline.role.horizon],
          ["شاهد بازار و نقش", baseline.role?.fields["role-proof"]],
          ["ارزش افزوده", baseline.role?.fields["tr-role-value"]],
          ...(Number(unit.chapterNumber) === 5 && baseline.role ? [["سناریوی قابل بررسی", baseline.role.scenario]] : []),
          ["زمینه و اثر آن", [baseline.inputs.context, baseline.inputs.contextImpact].filter(Boolean).join(" | ")],
          ["جهت راهبردی", baseline.inputs.direction],
          ["گزینهٔ جایگزین", baseline.inputs.alternative],
          ["شرط بازنگری", baseline.inputs.switchEvidence],
        ]) {
          if (value) connected.append(node("p", label + " · " + value));
        }
      } else {
        connected.append(node("p", "برای پیوند کاربرگ به تصمیم راهبردی، ابتدا در مسیر هفت‌گامی برنامهٔ اقدام بسازید."));
      }
      connected.append(link("باز کردن کاربرگ راهبرد همین پرونده", routeBase()));
      area.append(connected);
      if (baseline && !baseline.stale && Object.keys(current).length && current.anchor?.revision !== baseline.revision) {
        const label = node("label", "", "tr-case-option");
        reconnect = node("input");
        reconnect.type = "checkbox";
        label.append(reconnect, node("span", "پس از مرور شواهد، این کاربرگ را به نسخهٔ فعلی راهبرد وصل می‌کنم."));
        form.append(label);
      }
    }
    if (unit.ref === "7.1") {
      const field = node("label", "نوع طراحی آموزش");
      const select = node("select");
      select.name = "trainingApproach";
      const approaches = ["", "برنامهٔ ثابت و مشاهده با مربی", "تجربهٔ تحت حمایت و یادگیری از همتا", "ترکیب استاندارد ثابت و تمرین انتخابی", "گزینهٔ دیگر؛ شرح در کادر تصمیم", "هنوز شواهد کافی ندارم"];
      for (const name of approaches) {
        const option = node("option", name || "انتخاب نشده");
        option.value = name;
        select.append(option);
      }
      select.value = current.trainingApproach || "";
      field.append(select);
      form.append(field);
    }
    if (unit.ref === "7.2") {
      const field = node("label", "نوع توسعهٔ مدیران");
      const select = node("select");
      select.name = "developmentApproach";
      const approaches = ["", "برنامهٔ سازمانی مبتنی بر شایستگی", "یادگیری همتا در تصمیم واقعی", "کوچینگ فردی با آزمون رفتار", "ترکیب روش‌ها یا گزینهٔ دیگر؛ شرح در کادر تصمیم", "هنوز شواهد کافی ندارم"];
      for (const name of approaches) {
        const option = node("option", name || "انتخاب نشده");
        option.value = name;
        select.append(option);
      }
      select.value = current.developmentApproach || "";
      field.append(select);
      form.append(field);
    }
    if (unit.ref === "7.3") {
      const field = node("label", "ترکیب آموزش و یادگیری در کار");
      const select = node("select");
      select.name = "continuousApproach";
      const approaches = ["", "آموزش پیشینی برای صلاحیت حساس", "یادگیری در لحظهٔ نیاز با حمایت همتا", "ترکیب آموزش پیشینی و آزمایش امن در کار", "گزینهٔ دیگر؛ شرح در کادر تصمیم", "هنوز شواهد کافی ندارم"];
      for (const name of approaches) {
        const option = node("option", name || "انتخاب نشده");
        option.value = name;
        select.append(option);
      }
      select.value = current.continuousApproach || "";
      field.append(select);
      form.append(field);
    }
    if (unit.ref === "7.4") {
      const field = node("label", "مسیر پیشنهادی انتقال دانش");
      const select = node("select");
      select.name = "knowledgeApproach";
      const approaches = ["", "مستندسازی و بازیابی", "یافتن خبره و انتقال در کار", "ترکیب مستند و همراهی خبره", "گزینهٔ دیگر؛ شرح در کادر تصمیم", "هنوز شواهد کافی ندارم"];
      for (const name of approaches) {
        const option = node("option", name || "انتخاب نشده");
        option.value = name;
        select.append(option);
      }
      select.value = current.knowledgeApproach || "";
      field.append(select);
      form.append(field);
    }
    if (unit.ref === "8.2") {
      const field = node("label", "طراحی تجربهٔ رشد");
      const select = node("select");
      select.name = "talentDevelopmentApproach";
      for (const name of ["", "مأموریت مشخص با منتور تعیین‌شده", "فرصت باز با انتخاب فرد و حمایت تیم", "ترکیب فرصت باز و چارچوب حمایت روشن", "گزینهٔ دیگر؛ شرح در کادر تصمیم", "هنوز شواهد کافی ندارم"]) {
        const option = node("option", name || "انتخاب نشده");
        option.value = name;
        select.append(option);
      }
      select.value = current.talentDevelopmentApproach || "";
      field.append(select);
      form.append(field);
    }
    if (unit.ref === "9.1") {
      const field = node("label", "نخستین تغییر در سیاست پرداخت");
      const select = node("select");
      select.name = "payPolicyApproach";
      for (const name of ["", "شفاف‌کردن معیارها؛ حفظ محرمانگی مبلغ فردی", "ساده‌کردن معیارها؛ حفظ تفاوت‌های مستند", "حفظ معیارها؛ افزودن بازبینی مستقل", "گزینهٔ دیگر؛ شرح در کادر تصمیم", "هنوز شواهد کافی ندارم"]) {
        const option = node("option", name || "انتخاب نشده");
        option.value = name;
        select.append(option);
      }
      select.value = current.payPolicyApproach || "";
      field.append(select);
      form.append(field);
    }
    if (unit.ref === "9.2") {
      const field = node("label", "اول کدام تصمیم را بررسی می‌کنید؟");
      const select = node("select");
      select.name = "basePayDecision";
      for (const name of ["", "مبنای تعیین گرید", "پهنای بازه و تعداد گریدها", "فاصلهٔ حقوق پایه میان سطوح", "اختیار پیشنهاد خارج از بازه", "گزینهٔ دیگر؛ شرح در کادر تصمیم", "هنوز شواهد کافی ندارم"]) {
        const option = node("option", name || "انتخاب نشده");
        option.value = name;
        select.append(option);
      }
      select.value = current.basePayDecision || "";
      field.append(select);
      form.append(field);
    }
    if (unit.ref === "11.1") {
      const field = node("label", "مسیر پیشنهادی برای این خدمت");
      const select = node("select");
      select.name = "hrRouting";
      for (const name of ["", "خدمت استاندارد", "خبرهٔ تخصصی", "مدیر خط", "مدیر خط با تیم تخصصی", "مسیر دیگر؛ دلیل را بنویسید", "پیچیدگی یا روابط هنوز روشن نیست"]) {
        const option = node("option", name || "انتخاب نشده");
        option.value = name;
        select.append(option);
      }
      select.value = current.hrRouting || "";
      field.append(select);
      form.append(field);
    }
    if (unit.ref === "11.2") {
      const field = node("label", "این شاخص را برای چه تصمیمی می‌خواهید؟");
      const select = node("select");
      select.name = "hrMetricPurpose";
      for (const name of ["", "بازخورد برای اصلاح کار تیم", "کنترل یک تعهد مشخص توسط مدیر", "هر دو، با تصمیم و گزارش جدا", "فعلاً شاخص را کنار می‌گذاریم", "گزینهٔ دیگر یا هنوز نامشخص؛ شرح در کادر تصمیم"]) {
        const option = node("option", name || "انتخاب نشده");
        option.value = name;
        select.append(option);
      }
      select.value = current.hrMetricPurpose || "";
      field.append(select);
      form.append(field);
      const cost = details("هزینهٔ هر جذب: آیا دو عدد قابل مقایسه‌اند؟");
      cost.id = "trost-hire-cost";
      const grid = node("ul", "", "tr-book-diagram");
      grid.setAttribute("aria-label", "سه نوع هزینه برای بررسی؛ مستقیم، مشترک و پیامدهای دشوارسنج");
      for (const [label, body] of [
        ["هزینهٔ مستقیم", "هزینه‌ای که به همان جذب وصل است، مثل انتشار آگهی یا ارزیابی آن نقش."],
        ["هزینهٔ مشترک", "هزینهٔ تیم جذب و سامانه که به چند استخدام خدمت می‌دهد. اگر سهمی منظور می‌کنید، مبنای تقسیم را مشخص کنید."],
        ["هزینه و پیامد دشوارسنج", "زمانی که مدیر خط از کار اصلی می‌گذارد یا تجربهٔ بد داوطلب. موارد بی‌برآورد را جدا ذکر کنید؛ صفر نگیرید."]
      ]) {
        const card = node("li");
        card.append(node("strong", label), node("p", body));
        grid.append(card);
      }
      const choice = node("label", "برای تصمیم بعدی کدام مسیر مناسب است؟");
      const method = node("select");
      method.name = "hireCostBasis";
      for (const name of ["", "مقایسهٔ هزینهٔ مستقیم با تعریف یکسان، برای انتخاب کانال جذب", "هزینهٔ مستقیم و سهم هزینهٔ مشترک، برای بودجه‌ریزی", "فعلاً مقایسه نمی‌کنیم؛ تعریف جذب یا اقلام هزینه همسان نیست", "شواهد کافی نداریم یا روش دیگری پیشنهاد می‌کنیم"]) {
        const option = node("option", name || "انتخاب نشده");
        option.value = name;
        method.append(option);
      }
      method.value = current.hireCostBasis || "";
      choice.append(method);
      const notes = node("label", "چه چیزی را یکسان می‌کنید؟ چه کسی و تا چه زمانی بررسی می‌کند؟");
      const input = node("textarea");
      input.name = "hireCostEvidence";
      input.rows = 3;
      input.maxLength = 600;
      input.value = current.hireCostEvidence || "";
      input.placeholder = "مثلاً مالی و جذب تا پایان ماه هزینهٔ مستقیم هر دو واحد و تعداد افرادی را که واقعاً کار را شروع کرده‌اند، برای دوره و نقش مشابه تطبیق دهند.";
      notes.append(input);
      cost.append(
        node("p", "مثال فرضی HB: کارخانه برای ۶ جذب، ۹۰ میلیون تومان هزینهٔ مستقیم گزارش کرده؛ دفتر فروش برای ۶ جذب، ۱۲۰ میلیون تومان با سهم هزینهٔ مشترک. ۱۵ و ۲۰ میلیون تومان به‌ازای هر جذب، فعلاً ملاک ارزان‌تر بودن نیستند."),
        grid, choice, notes,
        node("p", "مبنا: بخش ۱۱٫۲، شکل ۱۱٫۵، ص. ۳۰۴ چاپی کتاب تروست. نمودار، مثال و گزینه‌ها طراحی HB هستند.")
      );
      form.append(cost);
      const review = details("این شاخص در گزارش بماند یا نه؟");
      review.id = "trost-metric-relevance";
      review.append(node("p", "مثال فرضی HB: گزارش ماهانه، تعداد رزومه‌های دریافتی را نشان می‌دهد. اگر تیم جذب فقط می‌خواهد کانال مناسب یک نقش کمیاب را پیدا کند، اول روشن کنید این عدد چه تصمیمی را عوض می‌کند."));
      const questions = [
        ["هدف مشخصی که برای سازمان مهم است داریم؟", "metricGoalFit"],
        ["کسی مشخصاً مسئول رسیدن به آن هدف است؟", "metricOwnerFit"],
        ["اگر شاخص بدتر شود، اقدام اصلاحی مشخصی داریم؟", "metricActionFit"]
      ];
      const selectors = [];
      for (const [label, name] of questions) {
        const field = node("label", label);
        const select = node("select");
        select.name = name;
        for (const value of ["", "بله", "نه", "هنوز معلوم نیست"]) {
          const option = node("option", value || "انتخاب نشده");
          option.value = value;
          select.append(option);
        }
        select.value = current[name] || "";
        selectors.push(select);
        field.append(select);
        review.append(field);
      }
      const result = node("p", "", "tr-work-status");
      result.setAttribute("role", "status");
      const update = () => {
        const answers = selectors.map(select => select.value);
        result.textContent = answers.includes("نه")
          ? "این شاخص فعلاً از گزارش تصمیم‌گیری کنار بماند یا بازطراحی شود. گزارش الزامی را جدا نگه دارید."
          : answers.every(value => value === "بله")
          ? "برای استفاده قابل بررسی است؛ تعریف شاخص و کیفیت داده را جدا کنترل کنید."
          : "هنوز شواهد کافی ندارید. هدف، مسئول یا اقدام نامشخص را پیش از تصمیم روشن کنید.";
      };
      for (const select of selectors) select.addEventListener("change", update);
      update();
      const rationale = node("label", "هدف، مسئول و اقدام را بنویسید. اگر چیزی روشن نیست، چه کسی تا چه زمانی بررسی می‌کند؟");
      const rationaleText = node("textarea");
      rationaleText.name = "metricFitEvidence";
      rationaleText.rows = 3;
      rationaleText.maxLength = 600;
      rationaleText.value = current.metricFitEvidence || "";
      rationale.append(rationaleText);
      review.append(result, rationale, node("p", "مبنا: بخش ۱۱٫۲، ص. ۳۰۸ چاپی کتاب تروست. پرسش‌ها برگرفته از کتاب‌اند؛ مثال، کاربرگ و بازخورد طراحی HB هستند."));
      form.append(review);
      const risk = details("پیش از اجرا فرض کنید طرح شکست خورده");
      risk.id = "trost-premortem";
      risk.append(node("p", "مثال فرضی HB: کارخانه برای یافتن تعمیرکار شیفت شب، پاداش معرفی را راه انداخته است. سه ماه بعد درخواست‌ها زیاد شده‌اند، اما شیفت هنوز نیروی کافی ندارد. چرا؟"));
      const steps = node("ol", "", "tr-book-diagram");
      steps.setAttribute("aria-label", "سه گام پیش‌مرگ: فرض شکست، شنیدن نقد و بازنگری تصمیم");
      for (const [title, body] of [
        ["۱. شکست را فرض کنید", "هر نفر مستقل یک علت محتمل بنویسد؛ فقط از طرح دفاع نکنید."],
        ["۲. صدای بیرون تیم را بشنوید", "مثلاً سرپرست شیفت یا یکی از کارکنان بگوید کدام فرض تیم جذب را قبول ندارد و چرا."],
        ["۳. تصمیم را تغییر دهید", "برای یک علت مهم، شاهد قابل بررسی، مسئول و موعد بگذارید و تصمیم بعدی را ثبت کنید."]
      ]) {
        const card = node("li");
        card.append(node("strong", title), node("p", body));
        steps.append(card);
      }
      const gate = node("label", "بعد از شنیدن نقدها چه می‌کنید؟");
      const decision = node("select");
      decision.name = "premortemDecision";
      const paths = [
        ["", "اول سناریوی شکست و شاهد را روشن کنید."],
        ["بازطراحی پیش از اجرا", "یک فرض یا بخش مشخص طرح را عوض کنید و بگویید چه چیزی تغییر را توجیه می‌کند."],
        ["آزمایش محدود با معیار توقف", "با یک شیفت شروع کنید؛ قبل از اجرا، معیار ادامه یا توقف را مشخص کنید."],
        ["توقف تا روشن شدن شواهد", "چه شاهدی لازم است و چه کسی تا چه زمانی آن را بررسی می‌کند؟"]
      ];
      for (const [value] of paths) {
        const option = node("option", value || "انتخاب نشده");
        option.value = value;
        decision.append(option);
      }
      decision.value = current.premortemDecision || "";
      gate.append(decision);
      const prompt = node("p", "", "tr-work-status");
      prompt.setAttribute("role", "status");
      const guide = () => { prompt.textContent = paths.find(([value]) => value === decision.value)?.[1] || paths[0][1]; };
      decision.addEventListener("change", guide);
      guide();
      const reason = node("label", "علت فرضی شکست، نقد مخالف، شاهد، مسئول و موعد بازبینی");
      const note = node("textarea");
      note.name = "premortemEvidence";
      note.rows = 3;
      note.maxLength = 600;
      note.value = current.premortemEvidence || "";
      note.placeholder = "مثلاً: منشأ مشکل توان رفت‌وآمد شبانه است، نه کمبود معرفی؛ عملیات تا پنج‌شنبه دلیل انصراف‌ها را بررسی کند.";
      reason.append(note);
      risk.append(steps, gate, prompt, reason, node("p", "مبنا: بخش ۱۱٫۲ کتاب تروست، ص. ۳۱۱–۳۱۲ چاپی؛ در اسلایدهای «فعالیت‌های یادگیری چابک» هم به پیش‌مرگ اشاره شده است. نمودار، مثال و گزینه‌ها طراحی HB هستند."));
      form.append(risk);
    }
    if (unit.ref === "10.3") {
      const field = node("label", "با شواهد فعلی، اقدام اول مناسب‌تر چیست؟");
      const select = node("select");
      select.name = "retentionFirstStep";
      for (const name of ["", "پوشش نقش یا انتقال دانش", "گفت‌وگوی داوطلبانه دربارهٔ شرایط کار", "هر دو، با مسئول و موعد جدا", "فعلاً فقط بررسی شواهد؛ احتمال نامشخص است", "راه دیگر؛ شرح در کادر تصمیم"]) {
        const option = node("option", name || "انتخاب نشده");
        option.value = name;
        select.append(option);
      }
      select.value = current.retentionFirstStep || "";
      field.append(select);
      form.append(field);
    }
    if (unit.ref === "13.2") {
      const field = node("label", "برای مشاهدهٔ رفتار تازه از کجا شروع می‌کنید؟");
      const select = node("select");
      select.name = "transformationEntry";
      for (const name of ["", "تغییر حدود اختیار یک تصمیم در یک تیم", "تغییر یک گام از فرایند بدون حذف کنترل ضروری", "مشاهدهٔ یک تجربهٔ کاری پیش از تغییر قاعده", "راه دیگر یا هنوز نامشخص؛ شرح در کادر تصمیم"]) {
        const option = node("option", name || "انتخاب نشده");
        option.value = name;
        select.append(option);
      }
      select.value = current.transformationEntry || "";
      field.append(select);
      form.append(field);
    }
    if (unit.ref === "12.1") {
      const exercise = details("روال را عوض می‌کنیم یا منطق اداره را؟");
      exercise.id = "trost-change-spheres";
      const grid = node("ol", "", "tr-book-diagram");
      grid.setAttribute("aria-label", "چهار مسیر تغییر بین دو سپهر");
      const paths = [
        ["از سلسله‌مراتب به سلسله‌مراتب", "نقشهٔ تأیید خرید عوض می‌شود، اما مرجع تصمیم همان مدیریت مرکزی است.", "نقشهٔ اختیار قبل و بعد را مقایسه کنید. مدیر پروژه در نخستین موج، دوباره‌کاری و موارد ارجاع را بسنجد."],
        ["از شبکه به شبکه", "تیم‌هایی که از قبل اختیار دارند، روش خرید را محلی امتحان می‌کنند و یافته‌ها را با همتاها به اشتراک می‌گذارند.", "دو تیم، چرخهٔ خرید و استثناها را با تعریف مشترک ثبت کنند. پیش از گسترش، ببینید تجربه در کدام تیم قابل تکرار است."],
        ["از سلسله‌مراتب به شبکه", "مدیریت مرکزی آغاز را مجاز می‌کند؛ تیم‌ها بخشی از اختیار و مسئولیت تصمیم را واقعاً به عهده می‌گیرند.", "مدیرعامل حد اختیار و مسئول پاسخ‌گو را مشخص کند. در یک دورهٔ کوتاه بسنجید چه تصمیم‌هایی واقعاً در تیم گرفته شد و چه مواردی هنوز ارجاع شد."],
        ["از شبکه به سلسله‌مراتب", "اختیاری که در تیم‌ها بود به مرکز برمی‌گردد. تروست این جهت فرض‌شدنی را در شکل نشان می‌دهد، اما آن را در کتاب بسط نمی‌دهد.", "اگر شواهد انتقال اختیار به مرکز را نشان می‌دهد، زمان تصمیم، کیفیت کنترل و موارد ارجاع را پایش کنید؛ پیامد را از پیش قطعی ندانید."],
        ["هنوز شواهد کافی نداریم", "", "یک نمونهٔ تصمیم واقعی از قبل و یک نمونه از وضع مطلوب بردارید. بنویسید چه کسی پیشنهاد می‌دهد، چه کسی تصویب می‌کند و چه کسی پاسخ‌گوست."]
      ];
      for (const [title, body] of paths.slice(0, 4)) {
        const card = node("li");
        card.append(node("strong", title), node("p", body));
        grid.append(card);
      }
      const gate = node("label", "این پرونده به کدام مسیر نزدیک‌تر است؟");
      const select = node("select");
      select.name = "changeSphereChoice";
      Object.assign(select.style, { minWidth: "0", width: "100%", maxWidth: "100%" });
      select.add(new Option("انتخاب نشده", ""));
      for (const [title] of paths) select.add(new Option(title, title));
      select.value = current.changeSphereChoice || "";
      gate.append(select);
      const feedback = node("p", "", "tr-work-status");
      feedback.setAttribute("role", "status");
      const update = () => {
        feedback.textContent = paths.find(([title]) => title === select.value)?.[2] ||
          "نوع تغییر را با جایگاه واقعی اختیار و پاسخ‌گویی تشخیص دهید، نه با نام پروژه.";
      };
      select.addEventListener("change", update);
      update();
      const evidence = node("label", "شاهد تغییر اختیار، مسئول و موعد بررسی");
      const note = node("textarea");
      note.name = "changeSphereEvidence";
      note.rows = 3;
      note.maxLength = 600;
      note.value = current.changeSphereEvidence || "";
      note.placeholder = "مثلاً مدیر خرید تا پایان ماه بررسی کند چند خرید در سقف مصوب بدون امضای ستاد انجام شده و چند مورد به ستاد برگشته است.";
      evidence.append(note);
      const source = node("p", "مبنا: بخش ۱۲٫۱، شکل ۱۲٫۱، ص. ۳۳۰ تا ۳۳۲ چاپی. نمودار، مثال و سنجه‌ها بازنمایی تألیفی HB هستند. ");
      source.append(link("فصل تغییر و تحول در کتاب تروست", "https://link.springer.com/chapter/10.1007/978-3-030-30592-5_12"));
      exercise.append(node("p", "مثال فرضی HB: یک شرکت توزیع مسیر خریدهای کوچک را عوض می‌کند. بعضی شعب می‌گویند فقط فرم تازه است؛ بعضی انتظار دارند دیگر برای هر خرید از ستاد امضا نگیرند."), grid, gate, feedback, evidence, source);
      form.append(exercise);
    }
    if (unit.ref === "12.3") {
      const field = node("label", "قدم اول برای این تغییر چیست؟");
      const select = node("select");
      select.name = "changeFirstStep";
      for (const name of ["", "تعیین چارچوب ثابت و اجرای مرحله‌ای", "مشارکت تیم‌ها در طراحی پیش از تصمیم", "آزمایش محدود با معیار توقف", "ترکیب چارچوب ثابت و آزمایش محلی", "هنوز نامشخص یا مسیر دیگر؛ شرح در کادر تصمیم"]) {
        const option = node("option", name || "انتخاب نشده");
        option.value = name;
        select.append(option);
      }
      select.value = current.changeFirstStep || "";
      field.append(select);
      form.append(field);
    }
    if (unit.ref === "11.3") {
      const field = node("label", "فایدهٔ اصلی‌ای که باید جدا بسنجیم");
      const select = node("select");
      select.name = "digitalBeneficiary";
      field.style.minWidth = "0";
      Object.assign(select.style, { minWidth: "0", width: "100%", maxWidth: "100%" });
      for (const name of ["", "حذف دوباره‌کاری تیم منابع انسانی", "بهترشدن تجربهٔ کارکنان یا مدیر خط", "هر دو، با سنجهٔ جداگانه", "هنوز معلوم نیست یا گزینهٔ دیگر؛ شرح در کادر تصمیم"]) {
        const option = node("option", name || "انتخاب نشده");
        option.value = name;
        select.append(option);
      }
      select.value = current.digitalBeneficiary || "";
      field.append(select);
      form.append(field);

      const fit = details("سامانهٔ یکپارچه یا ابزار تخصصی؟");
      fit.id = "trost-hr-platform-fit";
      const grid = node("ul", "", "tr-book-diagram");
      grid.setAttribute("aria-label", "مقایسهٔ تناسب با شیوهٔ کار و هزینهٔ یکپارچه‌سازی");
      for (const [title, body] of [
        ["سامانهٔ یکپارچه", "یک مسیر مشترک و اتصال کمتر. بررسی کنید آیا گردش پیش‌فرض سامانه، اختیار و شیوهٔ کار مطلوب شما را محدود می‌کند."],
        ["ابزار تخصصی", "تناسب بهتر با یک نیاز مشخص. هزینهٔ اتصال، دسترسی، پشتیبانی و کار دستی بین سامانه‌ها را هم بسنجید."]
      ]) {
        const card = node("li");
        card.append(node("strong", title), node("p", body));
        grid.append(card);
      }
      const gate = node("label", "با شواهد فعلی، کدام مسیر را پیش می‌برید؟");
      const platform = node("select");
      platform.name = "hrPlatformChoice";
      gate.style.minWidth = "0";
      Object.assign(platform.style, { minWidth: "0", width: "100%", maxWidth: "100%" });
      const paths = [
        ["", "اول یک کار مشترک برای مقایسه تعیین کنید."],
        ["اول سامانهٔ یکپارچه را بسنجیم", "مسئول فرایند یک کار را از درخواست تا بستن آن اجرا کند. ثبت تکراری، تغییر غیرضروری اختیار و زمان انجام را یادداشت کند."],
        ["اول ابزار تخصصی را بسنجیم", "صاحب فرایند و فناوری یک فرایند را با دادهٔ ساختگی اجرا کنند. علاوه بر تناسب با کار، زمان کار دستی و خطاهای اتصال را ثبت کنند."],
        ["پیش از انتخاب هر دو را روی یک کار مقایسه کنیم", "برای هر دو مسیر، یک سناریو و یک معیار یکسان بگذارید. هزینهٔ راه‌اندازی، نگهداری و اختیار تصمیم را در کنار زمان انجام مقایسه کنید."],
        ["هنوز شاهد کافی نداریم", "پیش از انتخاب فروشنده، یک کار پرتکرار و یک استثنای واقعی پیدا کنید. مسئول بررسی و موعد را ثبت کنید."]
      ];
      for (const [value] of paths) {
        const option = node("option", value || "انتخاب نشده");
        option.value = value;
        platform.append(option);
      }
      platform.value = current.hrPlatformChoice || "";
      gate.append(platform);
      const guide = node("p", "", "tr-work-status");
      guide.setAttribute("role", "status");
      const refresh = () => { guide.textContent = paths.find(([value]) => value === platform.value)?.[1] || paths[0][1]; };
      platform.addEventListener("change", refresh);
      refresh();
      const reason = node("label", "کار مشترک، شاهد قابل بررسی، مسئول و موعد تصمیم");
      const note = node("textarea");
      note.name = "hrPlatformEvidence";
      note.rows = 3;
      note.maxLength = 600;
      note.value = current.hrPlatformEvidence || "";
      note.placeholder = "مثلاً مدیر عملیات و فناوری، تا هفتهٔ بعد، درخواست جابه‌جایی یک شیفت را در هر دو گزینه با دادهٔ فرضی اجرا کنند؛ زمان کار دستی و موارد ارجاع اضافه را ثبت کنند.";
      reason.append(note);
      fit.append(node("p", "مثال فرضی HB: یک فروشگاه زنجیره‌ای ثبت درخواست‌ها را یکپارچه می‌خواهد؛ اما شعبه باید بتواند در چارچوب پوشش مشتری، جابه‌جایی شیفت را خودش تأیید کند."), grid, gate, guide, reason,
        node("p", "مبنا: بخش ۱۱٫۳ کتاب تروست، ص. ۳۲۵ و شکل ۱۱٫۹، ص. ۳۲۷ چاپی. مثال، گزینه‌ها و کاربرگ طراحی HB هستند؛ این تمرین برای خرید سامانه توصیهٔ قطعی نمی‌دهد."));
      form.append(fit);
    }
    if (unit.ref === "4.3") {
      const exercise = details("چه زمانی از برنامه به آزمایش کوتاه برویم؟");
      exercise.id = "trost-task-cycle";
      const grid = node("ul", "", "tr-book-diagram");
      grid.setAttribute("aria-label", "بازنمایی تألیفی از چرخه‌های کار");
      for (const [title, body] of [
        ["چرخهٔ بلند", "خروجی و مسیر کار روشن است؛ برنامهٔ اجرا را پیش از شروع مشخص کنید و نتیجه را در موعد توافق‌شده بسنجید."],
        ["چرخهٔ کوتاه", "یک فرض را انتخاب کنید، در مقیاس محدود بیازمایید، از کاربر بازخورد بگیرید و بعد دربارهٔ دور بعد تصمیم بگیرید."]
      ]) {
        const card = node("li");
        card.append(node("strong", title), node("p", body));
        grid.append(card);
      }
      const gate = node("label", "با این شواهد، کدام روش را انتخاب می‌کنید؟");
      const select = node("select");
      select.name = "cycleApproach";
      Object.assign(select.style, { minWidth: "0", width: "100%", maxWidth: "100%" });
      const paths = [
        ["", "ببینید کدام بخش کار معلوم است و کدام فرض را می‌شود پیش از تعمیم آزمود."],
        ["چرخهٔ بلند برای کار تثبیت‌شده", "اگر نیاز و مسیر اجرا قبلاً تأیید شده‌اند، مسئول عملیات ترتیب، کنترل کیفیت و موعد اجرای روال را مشخص کند. این انتخاب برای بخش ناشناخته کافی نیست."],
        ["چرخهٔ کوتاه برای بخش نامطمئن", "مسئول جذب یک نسخهٔ پرسش‌نامه را با یک گروه کوچک بیازماید. فهم پرسش‌ها و زمان تکمیل را ثبت کند؛ سپس دربارهٔ اصلاح یا دور بعد تصمیم بگیرد."],
        ["طرح کلی ثابت، اجرای آزمایشی کوتاه", "هدف پروژه و محدودیت‌ها ثابت بمانند. پرسش‌های جدید را در یک شعبه امتحان کنید و فقط با شاهد قابل مقایسه دربارهٔ گسترش تصمیم بگیرید."],
        ["شاهد کافی نداریم", "یک اجرای واقعیِ روال موجود را مشاهده کنید و از دریافت‌کننده بپرسید چه چیزی مانع اقدام است؛ تا آن موقع طول چرخه را قطعی نکنید."]
      ];
      for (const [value] of paths) select.add(new Option(value || "انتخاب نشده", value));
      select.value = current.cycleApproach || "";
      gate.append(select);
      const feedback = node("p", "", "tr-work-status");
      feedback.setAttribute("role", "status");
      const refresh = () => { feedback.textContent = paths.find(([value]) => value === select.value)?.[1] || paths[0][1]; };
      select.addEventListener("change", refresh);
      refresh();
      const reason = node("label", "فرض یا شاهد، مسئول، زمان بازبینی و شرط ادامه");
      const note = node("textarea");
      note.name = "cycleEvidence";
      note.rows = 3;
      note.maxLength = 600;
      note.value = current.cycleEvidence || "";
      note.placeholder = "مثلاً تا پنج‌شنبه مسئول جذب با سه کاربر فرضی بررسی کند هر پرسش چقدر قابل فهم است؛ اگر سؤال کلیدی مبهم ماند، قبل از تعمیم بازنویسی شود.";
      reason.append(note);
      const source = node("p", "مبنا: بخش ۴٫۳ تروست، شکل ۴٫۱۰، ص. ۶۸ چاپی. نمودار ساده‌شده، مثال و تصمیم‌ها طراحی آموزشی HB هستند. ");
      source.append(sourceLink("دیدن اسلاید ۳۴ تروست", originalSlides + "#page=34"));
      exercise.append(node("p", "مثال فرضی HB: پذیرش مدارک استخدام در شعب طبق روال تثبیت‌شده انجام می‌شود، اما پرسش‌نامهٔ جدید غربال اولیه هنوز با کاربران امتحان نشده است. برای هر بخش چگونه برنامه می‌ریزید؟"), grid, gate, feedback, reason, source);
      form.append(exercise);
    }
    if (unit.ref === "4.4") {
      const exercise = details("وقتی مدیر و متخصص نظر متفاوتی دارند، چه کسی تصمیم بگیرد؟");
      exercise.id = "trost-expertise-location";
      const grid = node("ul", "", "tr-book-diagram");
      grid.setAttribute("aria-label", "سه وضعیت جایگاه دانش تخصصی");
      for (const [title, body] of [
        ["تخصص نزد مدیر", "مدیر دانش مستقیم برای سنجش گزینه‌ها دارد؛ تیم همچنان باید بتواند شواهد مخالف ارائه کند."],
        ["دید کلی نزد مدیر، تخصص عمیق نزد تیم", "مدیر محدودیت‌های کل پروژه را روشن می‌کند و متخصصان شواهد و گزینه‌های فنی را بررسی می‌کنند."],
        ["تخصص میان همتایان", "یکی از متخصصان می‌تواند موقتاً هماهنگ کند؛ مسئولیت و اختیار تصمیم باید روشن بماند."]
      ]) {
        const card = node("li");
        card.append(node("strong", title), node("p", body));
        grid.append(card);
      }
      const gate = node("label", "در این تصمیم، دانش لازم کجاست و اختیار را چطور تقسیم می‌کنید؟");
      const select = node("select");
      select.name = "expertiseLocation";
      Object.assign(select.style, { minWidth: "0", width: "100%", maxWidth: "100%" });
      const paths = [
        ["", "تخصص لازم برای انتخاب را از اختیار تأیید هزینه یا پذیرش ریسک جدا کنید."],
        ["مدیر تصمیم فنی را بگیرد", "اگر مدیر خودش داده و تخصص تازهٔ لازم را دارد، تصمیم مستقیم قابل بررسی است. در این مثال، تغییر اخیر را تیم دیده؛ ابتدا شواهد آن‌ها را بخواهید."],
        ["تیم گزینهٔ فنی را انتخاب کند؛ مدیر حدود هزینه را تعیین کند", "تیم دو روش را در محیط آزمایشی مقایسه کند. مدیر سقف هزینه و شرایط ارجاع را تعیین کند؛ عبور از سقف یا تغییر تعهد مشتری نیازمند تصمیم جداست."],
        ["یک متخصص موقتاً هماهنگ‌کننده باشد", "وقتی تخصص میان همتایان است، فردی برای این تصمیم هماهنگ کند. دورهٔ مأموریت، افراد لازم برای مشورت و صاحب تصمیم نهایی را مشخص کنید."],
        ["فعلاً محل تخصص روشن نیست", "یک نمونه از خطا و تغییر اخیر را کنار هم بگذارید و مشخص کنید چه کسی می‌تواند علت را با داده نشان دهد. تا آن زمان اختیار دائمی جابه‌جا نشود."]
      ];
      for (const [value] of paths) select.add(new Option(value || "انتخاب نشده", value));
      select.value = current.expertiseLocation || "";
      gate.append(select);
      const feedback = node("p", "", "tr-work-status");
      feedback.setAttribute("role", "status");
      const refresh = () => { feedback.textContent = paths.find(([value]) => value === select.value)?.[1] || paths[0][1]; };
      select.addEventListener("change", refresh);
      refresh();
      const reason = node("label", "شاهد تخصص، صاحب تصمیم، حد اختیار و موعد بازبینی");
      const note = node("textarea");
      note.name = "expertiseEvidence";
      note.rows = 3;
      note.maxLength = 600;
      note.value = current.expertiseEvidence || "";
      note.placeholder = "مثلاً تیم اجرا تا پنج‌شنبه دو روش را با دادهٔ آزمایشی مقایسه کند؛ هزینهٔ بیشتر از سقف مصوب دوباره به مدیر ارجاع شود.";
      reason.append(note);
      const source = node("p", "مبنا: اسلاید ۳۵ تروست دربارهٔ نسبت دانش مدیر و کارکنان، در کنار بحث نقش رهبری در بخش ۴٫۴. مثال و توصیه‌های اجرایی طراحی آموزشی HB هستند. ");
      source.append(sourceLink("دیدن اسلاید ۳۵ تروست", originalSlides + "#page=35"));
      exercise.append(node("p", "مثال فرضی HB: در انتقال سامانهٔ داخلی شرکت، مدیر سقف هزینه و موعد تحویل را می‌داند؛ تیم اجرا خطای تازهٔ انتقال داده را دیده و می‌تواند دو روش را آزمایش کند. مدیر می‌خواهد روش فنی را خودش انتخاب کند. شما چه تقسیم اختیاری پیشنهاد می‌کنید؟"), grid, gate, feedback, reason, source);
      form.append(exercise);
    }
    if (unit.ref === "4.4") {
      const exercise = details("ساعت، محل یا شیوهٔ تقسیم کار: کدام را منعطف کنیم؟");
      exercise.id = "trost-self-regulation";
      const choice = node("label", "اول کدام اختیار را در مقیاس کوچک آزمایش می‌کنید؟");
      const select = node("select");
      select.name = "autonomyTrial";
      Object.assign(select.style, { minWidth: "0", width: "100%", maxWidth: "100%" });
      const paths = [
        ["", "مسئله را از نوع اختیار جدا کنید: این سه اختیار الزاماً با هم تغییر نمی‌کنند."],
        ["ساعت شروع منعطف با پوشش مشترک", "اگر مشکل تداخل ساعت شروع است، تیم برای دو هفته نوبت پاسخ‌گویی را خودش بچیند. دقیقه‌های بدون پوشش و زمان پاسخ را مقایسه کنید."],
        ["محل انجام کار برای مراحل قابل‌انتقال", "اگر رفت‌وآمد مانع است، فقط گام‌های قابل انجام خارج از محل را جدا کنید. تحویل به گام حضوری و دسترسی لازم را همان هفته بسنجید."],
        ["تیم ترتیب کار و تقسیم پرونده‌ها را تعیین کند", "اگر گلوگاه انتظار برای تأیید تقسیم کار است، اختیار همان تصمیم را به تیم بدهید. زمان انتظار و پرونده‌های برگشتی را بسنجید؛ زمان و محل کار لزوماً تغییر نکند."],
        ["شاهد کافی نداریم؛ فعلاً قاعده را عوض نکنیم", "مسئول عملیات سه پروندهٔ دیرکرد را تا پایان هفته ردیابی کند: مشکل زمان، محل یا انتظار برای تصمیم بوده؟ سپس یک اختیار محدود را انتخاب کنید."]
      ];
      for (const [value] of paths) select.add(new Option(value || "انتخاب نشده", value));
      select.value = current.autonomyTrial || "";
      choice.append(select);
      const feedback = node("p", "", "tr-work-status");
      feedback.setAttribute("role", "status");
      const refresh = () => { feedback.textContent = paths.find(([value]) => value === select.value)?.[1] || paths[0][1]; };
      select.addEventListener("change", refresh);
      refresh();
      const reason = node("label", "شاهد، اختیار پیشنهادی، مسئول و معیار بازبینی");
      const note = node("textarea");
      note.name = "autonomyEvidence";
      note.rows = 3;
      note.maxLength = 600;
      note.value = current.autonomyEvidence || "";
      note.placeholder = "مثلاً سرپرست تا دو هفته زمان انتظار برای تقسیم پرونده و تعداد پرونده‌های برگشتی را با هفتهٔ قبل مقایسه کند.";
      reason.append(note);
      const source = node("p", "مبنا: اسلاید ۳۷ تروست، سه بُعد خودمختاری و خودتنظیمی؛ سناریو، مرزها و سنجه‌ها طراحی آموزشی HB هستند. ");
      source.append(sourceLink("دیدن اسلاید ۳۷ تروست", originalSlides + "#page=37"));
      exercise.append(node("p", "مثال فرضی HB: تیم خدمات برای پاسخ‌گویی ۹ تا ۱۵ تعهد دارد. بخشی از بررسی پرونده از راه دور شدنی است، اما چند پرونده تا تأیید تقسیم کار معطل مانده‌اند. لازم نیست با تغییر یک اختیار، همهٔ قواعد را تغییر دهید."), choice, feedback, reason, source);
      form.append(exercise);
    }
    if (unit.ref === "4.5") {
      const exercise = details("مشکل از یک مرحله است یا از همکاری بین تیم‌ها؟");
      exercise.id = "trost-task-handoff";
      const grid = node("ul", "", "tr-book-diagram");
      grid.setAttribute("aria-label", "بازنمایی تألیفی دو الگوی تقسیم کار و وابستگی متقابل");
      for (const [title, body] of [
        ["نتیجه از جمع کارها به دست می‌آید", "سه تیم، سه قطعهٔ مستقل را با معیار روشن آماده می‌کنند؛ مسئول مونتاژ خروجی‌ها را کنار هم می‌گذارد."],
        ["نتیجه به رابطهٔ کارها بستگی دارد", "تحلیل ← گزارش برای عملیات؛ عملیات ← نتیجهٔ بررسی برای تحلیل. وقتی قالب گزارش مانع اقدام است، کامل‌شدن کار هر تیم به‌تنهایی کافی نیست."]
      ]) {
        const card = node("li");
        card.append(node("strong", title), node("p", body));
        grid.append(card);
      }
      const label = node("label", "با شواهد فعلی، نخست چه چیزی را می‌آزمایید؟");
      const select = node("select");
      select.name = "handoffDiagnosis";
      Object.assign(select.style, { minWidth: "0", width: "100%", maxWidth: "100%" });
      const paths = [
        ["", "پیش از تغییر ساختار، ببینید خطا در خود مرحله رخ می‌دهد یا در تحویل و بازخورد."],
        ["کیفیت یک مرحله را جدا بسنجیم", "اگر همان مرحله خروجی را خارج از معیار تحویل می‌دهد، مسئول همان مرحله علت را بررسی کند. نمونه‌هایی را با معیار ثابت مقایسه کنید."],
        ["چرخهٔ مشترک تحویل و بازخورد را بیازماییم", "تحلیل و عملیات روی چند پرونده، تعریف «قابل اقدام» را مشترک کنند. پذیرش در بار اول و زمان برگشت برای تکمیل را ثبت کنند."],
        ["کارهای استاندارد و موارد استثنا را جدا کنیم", "اگر گزارش‌های روتین پذیرفته می‌شوند و فقط موارد تازه برمی‌گردند، روال ثابت را نگه دارید و برای استثناها بازبینی دونفره بگذارید."],
        ["هنوز شاهد کافی نداریم", "علت برگشت چند پروندهٔ اخیر را از فرستنده و گیرنده بپرسید. تا پیش از این بررسی، تشخیص و تغییر مسئولیت را قطعی نکنید."]
      ];
      for (const [value] of paths) select.add(new Option(value || "انتخاب نشده", value));
      select.value = current.handoffDiagnosis || "";
      label.append(select);
      const feedback = node("p", "", "tr-work-status");
      feedback.setAttribute("role", "status");
      const update = () => { feedback.textContent = paths.find(([value]) => value === select.value)?.[1] || paths[0][1]; };
      select.addEventListener("change", update);
      update();
      const reason = node("label", "نمونهٔ تحویل، گیرنده، شاهد و ملاک بازبینی");
      const note = node("textarea");
      note.name = "handoffEvidence";
      note.rows = 3;
      note.maxLength = 600;
      note.value = current.handoffEvidence || "";
      note.placeholder = "مثلاً در پنج پروندهٔ برگشتی هفتهٔ پیش، مشخص کنید اطلاعات ناقص بود یا قالب گزارش برای عملیات قابل استفاده نبود.";
      reason.append(note);
      const source = node("p", "مبنا: بخش ۴٫۵ کتاب، شکل‌های ۴٫۱۴ و ۴٫۱۵، ص. ۷۵–۷۶ چاپی. نمودار، مثال و تصمیم‌ها طراحی آموزشی HB هستند. ");
      source.append(sourceLink("دیدن اسلاید ۳۸ تروست", originalSlides + "#page=38"));
      exercise.append(node("p", "مثال فرضی HB: گزارش‌های تحلیل خرابی به‌موقع آماده‌اند، اما عملیات بعضی را برمی‌گرداند. یک مدیر پیشنهاد می‌کند پاداش تیم تحلیل را به تعداد گزارش‌های تحویلی وصل کنیم. نخست چه شاهدی لازم است؟"), grid, label, feedback, reason, source);
      form.append(exercise);
    }
    if (unit.ref === "4.5") {
      const exercise = details("کار از نظر تیم بسته شده؛ از نظر مشتری چطور؟");
      exercise.id = "trost-customer-accountability";
      const choice = node("label", "این هفته معیار بستن درخواست را چطور آزمایش می‌کنید؟");
      const select = node("select");
      select.name = "customerCloseDecision";
      Object.assign(select.style, { minWidth: "0", width: "100%", maxWidth: "100%" });
      const paths = [
        ["", "گزارش به سرپرست و نتیجه‌ای که مشتری می‌بیند، دو شاهد متفاوت‌اند."],
        ["همان رسید تأیید سرپرست کافی است", "رسید نشان می‌دهد مراحل داخلی طی شده؛ نشان نمی‌دهد مشتری توانسته دوباره از خدمت استفاده کند. در بازبینی بعدی، این دو شاهد را جدا گزارش کنید."],
        ["روال تأیید را حفظ کنیم و نتیجه را با مشتری بررسی کنیم", "در ده پروندهٔ بعد، مسئول پشتیبانی علاوه بر ثبت پایان کار، از مشتری بپرسد آیا مشکل حل شده است. نرخ تأیید حل و بازشدن دوبارهٔ درخواست‌ها تا یک هفته را کنار هم بگذارید."],
        ["تأیید سرپرست را برای همهٔ پرونده‌ها حذف کنیم", "برای درخواست‌های کم‌خطر می‌توان کاهش تأیید را آزمود؛ کنترل‌های لازم برای موارد حساس را نگه دارید. رضایت مشتری به‌تنهایی جای کنترل فنی را نمی‌گیرد."],
        ["پیش از تغییر روال، علت باز شدن دوباره را روشن کنیم", "پشتیبانی و سرپرست سه پروندهٔ برگشتی را بررسی کنند: مشکل واقعاً حل نشده، راه‌حل به مشتری نرسیده، یا درخواست تازه‌ای مطرح شده است؟ بعد معیار بستن را انتخاب کنید."]
      ];
      for (const [value] of paths) select.add(new Option(value || "انتخاب نشده", value));
      select.value = current.customerCloseDecision || "";
      choice.append(select);
      const feedback = node("p", "", "tr-work-status");
      feedback.setAttribute("role", "status");
      const refresh = () => { feedback.textContent = paths.find(([value]) => value === select.value)?.[1] || paths[0][1]; };
      select.addEventListener("change", refresh);
      refresh();
      const reason = node("label", "شاهد حل مسئله از نگاه مشتری، مسئول پیگیری و موعد بازبینی");
      const note = node("textarea");
      note.name = "customerCloseEvidence";
      note.rows = 3;
      note.maxLength = 600;
      note.value = current.customerCloseEvidence || "";
      note.placeholder = "مثلاً پشتیبانی تا پایان هفته، تأیید مشتری و بازگشت همان مشکل را جداگانه ثبت کند.";
      reason.append(note);
      const source = node("p", "مبنا: اسلاید ۳۹ تروست و تفاوت جهت تعهد به سرپرست و مشتری. سناریو، گزینه‌ها و سنجه‌ها طراحی آموزشی HB هستند. ");
      source.append(sourceLink("دیدن اسلاید ۳۹ تروست", originalSlides + "#page=39"));
      exercise.append(node("p", "مثال فرضی HB: سرپرست پشتیبانی ده درخواست را تأیید و بسته اعلام کرده است. سه مشتری دوباره تماس گرفته‌اند؛ هنوز معلوم نیست همان مشکل پابرجاست یا درخواست تازه‌ای دارند. تیم قرار است معیار بستن پرونده را بازبینی کند."), choice, feedback, reason, source);
      form.append(exercise);
    }
    if (unit.ref === "4.6") {
      const exercise = details("وضع موجود را با وضع مطلوب اشتباه نگیرید");
      exercise.id = "trost-current-future";
      function addDecision(title, key, paths) {
        const label = node("label", title);
        const select = node("select");
        select.name = key;
        Object.assign(select.style, { minWidth: "0", width: "100%", maxWidth: "100%" });
        for (const [value] of paths) select.add(new Option(value || "انتخاب نشده", value));
        select.value = current[key] || "";
        const feedback = node("p", "", "tr-work-status");
        feedback.setAttribute("role", "status");
        const refresh = () => { feedback.textContent = paths.find(([value]) => value === select.value)?.[1] || paths[0][1]; };
        select.addEventListener("change", refresh);
        refresh();
        label.append(select);
        exercise.append(label, feedback);
      }
      exercise.append(node("p", "مثال فرضی HB: در شرکت سرویس تجهیزات، دستورالعمل به تیم شیفت اختیار جابه‌جایی سرویس عادی را داده؛ اما در چهار مورد از پنج نمونهٔ هفتهٔ قبل، تیم تا تأیید مدیر منتظر مانده است. هدف کاهش انتظار مشتری است. تصمیم‌های ایمنی و تعهد مالی خارج از اختیار تیم می‌مانند."));
      addDecision("۱. در این پنج نمونه چه دیدید؟", "contextCurrent", [
        ["", "وضع موجود را از روی رفتار مشاهده‌شده توصیف کنید، نه صرفاً روی کاغذ."],
        ["در بیشتر نمونه‌ها تیم منتظر تأیید بوده است", "چهار از پنج، نشانه‌ای از روال همین نمونه است. علت انتظار و الگوی سایر شیفت‌ها هنوز معلوم نیست."],
        ["تیم در عمل کاملاً مستقل است", "دستورالعمل، اختیار رسمی را نشان می‌دهد. برای استقلال عملی باید شاهدی از تصمیم بدون تأیید داشته باشید."],
        ["علت انتظار هنوز نامشخص است", "مشاهدهٔ انتظار را ثبت کنید؛ سرپرست و تیم روشن کنند ابهام در اختیار، عادت به تأیید یا علت دیگری در کار بوده است."]
      ]);
      addDecision("۲. برای کاهش انتظار، چه وضع مطلوبی را می‌آزمایید؟", "contextFuture", [
        ["", "هیچ گزینه‌ای ذاتاً بالغ‌تر نیست؛ هدف مشتری و حدود اختیار معیار انتخاب‌اند."],
        ["اختیار محدود تیم را در سرویس عادی آزمایش کنیم", "سرپرست دو هفته تصمیم‌های عادی در محدوده را به تیم بسپارد؛ زمان انتظار و تعداد ارجاع خارج از محدوده را بازبینی کند."],
        ["تأیید مدیر را نگه داریم، ولی زمان پاسخ را مشخص کنیم", "اگر خطر خطا بالاست این گزینه می‌تواند مناسب باشد. سرپرست زمان پاسخ را در دو هفتهٔ بعد با خط مبنا مقایسه کند."],
        ["فعلاً هدف را پس از مشاهدهٔ نمونه‌های بیشتر تعیین کنیم", "تا پایان هفته با دو شیفت نمونهٔ تصمیم را مرور کنید و دلیل ارجاع و زمان انتظار را بنویسید. هنوز هدف عملیاتی ثبت نشده است."]
      ]);
      const evidence = node("label", "شاهد وضع موجود و شرط موفقیت آزمون پیشنهادی");
      const note = node("textarea");
      note.name = "contextEvidence";
      note.rows = 3;
      note.maxLength = 600;
      note.value = current.contextEvidence || "";
      note.placeholder = "مثلاً رسید درخواست‌های هفتهٔ قبل؛ سرپرست تا پایان دو هفته زمان انتظار و موارد ارجاع را ثبت کند.";
      evidence.append(note);
      const source = node("p", "مبنا: بخش ۴٫۶ کتاب و اسلایدهای ۴۰ و ۴۱ تروست. مثال و سنجه‌ها طراحی آموزشی HB هستند. ");
      source.append(sourceLink("دیدن اسلایدهای تروست", originalSlides + "#page=40"));
      exercise.append(evidence, source);
      form.append(exercise);
    }
    if (unit.ref === "5.1") {
      const exercise = details("قبل از انتشار آگهی، وعده را با یک نمونه بسنجید");
      exercise.id = "trost-evp-proof";
      const label = node("label", "فردا با این وعده چه می‌کنید؟");
      const select = node("select");
      select.name = "evpProofDecision";
      Object.assign(select.style, { minWidth: "0", width: "100%", maxWidth: "100%" });
      const paths = [
        ["", "یک تجربهٔ واقعی پیدا کنید. بعد جداگانه بسنجید آیا برای داوطلب مهم است و رقبا هم همان را عرضه می‌کنند."],
        ["همین وعدهٔ کلی را منتشر کنیم", "رضایت یک مدیر شاهد تجربهٔ کارشناس نیست. پیش از انتشار عبارت «مسیر رشد سریع»، مثال مشخص و حدود اعتبارش را پیدا کنید."],
        ["قبل از بازنویسی، نمونهٔ واقعی جمع کنیم", "مسئول جذب این هفته با سه کارشناس از دو شیفت گفت‌وگو کند: آخرین بار چه کسی، چه زمانی و با چه پشتیبانی‌ای کار تازه‌ای انجام داد؟ پاسخ کلی را با مثال واقعی پیگیری کند."],
        ["فعلاً فقط مزیت تأییدشدهٔ این نقش را بنویسیم", "اگر همراهی سرپرست در ماه اول مستند است، همان را با دامنه‌اش بنویسید. تجربهٔ یک شیفت را به کل شرکت تعمیم ندهید."],
        ["این وعده را تا تأیید نگه داریم", "اگر همکاران نمونه‌های متناقض دارند، وعده به آگهی نرود. مسئول جذب زمان بررسی دو شیفت و معیار تصمیم را ثبت کند."]
      ];
      for (const [value] of paths) select.add(new Option(value || "انتخاب نشده", value));
      select.value = current.evpProofDecision || "";
      label.append(select);
      const feedback = node("p", "", "tr-work-status");
      feedback.setAttribute("role", "status");
      const refresh = () => { feedback.textContent = paths.find(([value]) => value === select.value)?.[1] || paths[0][1]; };
      select.addEventListener("change", refresh);
      refresh();
      const evidence = node("label", "سؤال پیگیری، شاهد مورد انتظار، مسئول و موعد");
      const note = node("textarea");
      note.name = "evpProofEvidence";
      note.rows = 3;
      note.maxLength = 600;
      note.value = current.evpProofEvidence || "";
      note.placeholder = "مثلاً آخرین نمونهٔ واگذاری کار تخصصی چه بود؟ مسئول جذب تا پنج‌شنبه دو نمونهٔ مستقل ثبت کند.";
      evidence.append(note);
      const source = node("p", "مبنا: اسلاید ۵۳ تروست و پیگیری پاسخ با درخواست نمونه و شاهد. سناریو و تصمیم‌ها طراحی آموزشی HB هستند. ");
      source.append(sourceLink("دیدن اسلاید ۵۳ تروست", originalSlides + "#page=53"));
      exercise.append(node("p", "مثال فرضی HB: در پیش‌نویس آگهی کارشناس تعمیرات نوشته‌اند «مسیر رشد سریع». مدیر فنی موافق است، اما اولین همکاری که می‌پرسید می‌گوید فرصت یادگیری به شیفت بستگی دارد. هنوز نمونه‌ای از رشد واقعی کسی ثبت نشده است."), label, feedback, evidence, source);
      form.append(exercise);
    }
    if (unit.ref === "5.2") {
      const exercise = details("جست‌وجوی فعال را با چه کسی شروع کنیم؟");
      exercise.id = "trost-sourcing-readiness";
      const grid = node("ul", "", "tr-book-diagram");
      grid.setAttribute("aria-label", "دو تصمیم مستقل در جست‌وجوی داوطلب");
      for (const [title, body] of [
        ["شدت جست‌وجو", "منتظر درخواست می‌مانیم یا خودمان سراغ افراد مناسب می‌رویم؟"],
        ["مسئول جست‌وجو", "منابع انسانی به‌تنهایی پیش می‌برد یا مدیر واحد هم وقت و مسئولیت می‌پذیرد؟"]
      ]) {
        const card = node("li");
        card.append(node("strong", title), node("p", body));
        grid.append(card);
      }
      const label = node("label", "قدم بعدی شما چیست؟");
      const select = node("select");
      select.name = "sourcingReadiness";
      Object.assign(select.style, { minWidth: "0", width: "100%", maxWidth: "100%" });
      const paths = [
        ["", "پیش از انتخاب کانال، شدت تماس و مسئولیت هر طرف را جدا بسنجید."],
        ["همان آگهی را تکرار کنیم", "در این نمونه مسیر فعلی داوطلب واجد شرایط نیاورده است. اگر آن را نگه می‌دارید، مسئول جذب در هفتهٔ بعد تعداد واجدان شرایط را با دو هفتهٔ قبل مقایسه کند."],
        ["منابع انسانی، جست‌وجوی محدود را شروع کند", "منابع انسانی می‌تواند فهرست بی‌نام کانال‌ها را آماده کند؛ پیش از شروع تماس، سرپرست معیار فنی را تأیید و زمان بررسی داوطلبان را رزرو کند."],
        ["پایلوت مشترک بعد از تعهد واحد فنی", "پس از توافق روی زمان و نقش‌ها، دو هفته آزمایش کنید: منابع انسانی تماس اولیه را پیش ببرد و سرپرست تناسب فنی را بسنجد. تعداد داوطلبان واجد شرایط و زمان صرف‌شده را ثبت کنید."],
        ["آمادگی معلوم نیست؛ اول بررسی کنیم", "تا پایان هفته از سرپرست زمان واقعیِ قابل‌اختصاص و از منابع انسانی روش مجاز تماس را بگیرید. تا روشن شدن این دو، شروع جست‌وجوی فعال را قطعی نکنید."]
      ];
      for (const [value] of paths) select.add(new Option(value || "انتخاب نشده", value));
      select.value = current.sourcingReadiness || "";
      label.append(select);
      const feedback = node("p", "", "tr-work-status");
      feedback.setAttribute("role", "status");
      const refresh = () => { feedback.textContent = paths.find(([value]) => value === select.value)?.[1] || paths[0][1]; };
      select.addEventListener("change", refresh);
      refresh();
      const evidence = node("label", "شاهد آمادگی، مسئول، موعد و سنجه");
      const note = node("textarea");
      note.name = "sourcingReadinessEvidence";
      note.rows = 3;
      note.maxLength = 600;
      note.value = current.sourcingReadinessEvidence || "";
      note.placeholder = "مثلاً سرپرست تا پنج‌شنبه دو نوبت بررسی رزرو کند؛ منابع انسانی پس از دو هفته تعداد داوطلبان واجد شرایط را گزارش کند.";
      evidence.append(note);
      const source = node("p", "مبنا: بخش ۵٫۲ کتاب تروست، شکل ۵٫۵، ص. ۹۶ چاپی و اسلایدهای ۵۸ و ۶۰. نمودار ساده‌شده، سناریو و تصمیم‌ها طراحی آموزشی HB هستند. ");
      source.append(sourceLink("دیدن اسلاید ۵۸ تروست", originalSlides + "#page=58"));
      exercise.append(node("p", "مثال فرضی HB: کارخانه یک کارشناس عیب‌یابی کمیاب می‌خواهد. آگهی در دو هفته داوطلب واجد شرایط نیاورده؛ سرپرست شبکهٔ تخصصی دارد، اما هنوز وقتی برای بررسی داوطلبان کنار نگذاشته است."), grid, label, feedback, evidence, source);
      form.append(exercise);
    }
    if (unit.ref === "5.2") {
      const exercise = details("برای جذب بعدی از الان رابطه بسازیم؟");
      exercise.id = "trost-relationship-choice";
      const scenario = node("p", "فرضی: یک شرکت خدمات صنعتی هر فصل برای تعمیراتِ چند سایت متخصص می‌خواهد. امروز پست خالی ندارد؛ دو متخصص به تبادل تجربه فنی علاقه نشان داده‌اند، اما هنوز کسی مسئول پیگیری نشده است.");
      const label = node("label", "نوع ارتباط با داوطلبان");
      const select = node("select");
      select.name = "candidateRelationship";
      Object.assign(select.style, { minWidth: "0", width: "100%", maxWidth: "100%" });
      const paths = [
        ["", "انتخاب کنید تا قدم بعدی و معیار بازبینی را ببینید."],
        ["صبر تا باز شدن پست", "اگر نیاز در عمل تک‌موردی است، مسئول جذب به‌جای نگه‌داری رابطه، زمان پُرشدن آخرین پست مشابه را بررسی کند. در این مثالِ پرتکرار، هزینهٔ شروع از صفر را هم برآورد کنید."],
        ["بانک داوطلبان با تماس منابع انسانی", "منابع انسانی در یک پایلوت ۳۰روزه فقط با افراد مایل ارتباط مستقیم بگیرد. نرخ تمایل به ادامه و زمان به‌روز نگه‌داشتن فهرست را بسنجد. بانک فهرست و ارتباطِ مدیریت‌شده است، نه شبکهٔ تعامل مستقل."],
        ["جامعهٔ حرفه‌ای با مشارکت واحد فنی", "پس از مشخص‌شدن مسئول فنی و رضایت داوطلبان، یک نشست اختیاری تبادل تجربه برگزار کنید. تا پایان ماه مشارکت داوطلبانه و کیفیت تبادل با متخصصان فنی را بسنجید، نه تعداد نام‌ها. تا قبل از تعهد فنی، جامعه را قطعی نکنید."],
        ["اول تقاضا و آمادگی را بسنجیم", "تا پایان هفته، منابع انسانی تعداد جذب‌های قابل‌پیش‌بینی و سرپرست زمان واقعیِ قابل‌اختصاص را ثبت کنند. به شرط تکرار نیاز، وجود مسئول و منفعت دوطرفه، اندازهٔ پایلوت را تعیین کنید."]
      ];
      for (const [value] of paths) select.add(new Option(value || "انتخاب نشده", value));
      select.value = current.candidateRelationship || "";
      label.append(select);
      const feedback = node("p", "", "tr-work-status");
      feedback.setAttribute("role", "status");
      const refresh = () => { feedback.textContent = paths.find(([value]) => value === select.value)?.[1] || paths[0][1]; };
      select.addEventListener("change", refresh);
      refresh();
      const evidence = node("label", "شاهد، مسئول، زمان بازبینی و سنجه");
      const note = node("textarea");
      note.name = "candidateRelationshipEvidence";
      note.rows = 3;
      note.maxLength = 600;
      note.value = current.candidateRelationshipEvidence || "";
      note.placeholder = "بدون نام یا راه تماس واقعی. مثلاً سه جذب مشابه در سال گذشته؛ مسئول فنی تا پنج‌شنبه توان برگزاری نشست را مشخص کند.";
      evidence.append(note);
      const source = details("پشتوانهٔ تصمیم");
      source.append(node("p", "بخش ۵٫۲ کتاب تروست، ص. ۹۷ تا ۱۰۰ چاپی و شکل ۵٫۸؛ اسلایدهای ۶۶ تا ۶۹. سناریو، مرزهای حریم خصوصی و زمان‌بندی پایلوت تألیفی‌اند، نه دستور یا دادهٔ کتاب."));
      exercise.append(scenario, label, feedback, evidence, source);
      form.append(exercise);
    }
    if (unit.ref === "5.3") {
      const exercise = details("از رد و قبول اشتباه چطور کم کنیم؟");
      exercise.id = "trost-selection-risk";
      const scenario = node("p", "فرضی: برای عیب‌یابی خط تولید، واحد فنی به یک نفر آمادهٔ کار مستقل نیاز دارد. نفر اول در مصاحبه نمرهٔ بالا گرفته، اما در آزمون توقف ایمن یک مرحلهٔ ضروری را جا انداخته است. نفر دوم به‌دلیل یک شرط مدرک رد شده و اصلاً به آزمون نرسیده است.");
      const label = node("label", "اول چه تغییری در تصمیم انتخاب می‌دهید؟");
      const select = node("select");
      select.name = "selectionRisk";
      Object.assign(select.style, { minWidth: "0", width: "100%", maxWidth: "100%" });
      const paths = [
        ["", "قبول یک فرد نامتناسب و رد یک فرد متناسب دو خطای متفاوت‌اند. تا شاهد کافی ندارید، احتمال را جای نتیجه ننویسید."],
        ["نمرهٔ مصاحبه را ملاک نهایی کنیم", "نمرهٔ کلی جای شاهد ایمنی را نمی‌گیرد. سرپرست قبل از اجازهٔ کار مستقل، توقف ایمن را با همان معیار از پیش اعلام‌شده بازبینی کند."],
        ["معیار ایمنی را نگه داریم و شرط مدرک را بررسی کنیم", "سرپرست و منابع انسانی تا پایان هفته روشن کنند مدرک الزام است یا جانشینِ مهارت. فقط اگر الزام نیست، دسترسی به همان آزمون استاندارد را گسترش دهند."],
        ["مسیر توسعه با کار تحت نظارت بسازیم", "اگر نقش تحمل دورهٔ یادگیری دارد، سرپرست تا دو هفته شاهد پیشرفت در تمرین مشابه بگیرد. استعداد رشد هنوز مجوز کار مستقل نیست."],
        ["با شواهد فعلی تصمیم را عقب بیندازیم", "تا پایان هفته یک ارزیاب دوم، نمونه‌ها را با معیار یکسان مرور کند. رد نفر دوم بدون آزمون فقط خطر رد اشتباه است، نه اثبات آن."]
      ];
      for (const [value] of paths) select.add(new Option(value || "انتخاب نشده", value));
      select.value = current.selectionRisk || "";
      label.append(select);
      const feedback = node("p", "", "tr-work-status");
      feedback.setAttribute("role", "status");
      const refresh = () => { feedback.textContent = paths.find(([value]) => value === select.value)?.[1] || paths[0][1]; };
      select.addEventListener("change", refresh);
      refresh();
      const evidence = node("label", "شاهد، مسئول، زمان بازبینی و سنجه");
      const note = node("textarea");
      note.name = "selectionRiskEvidence";
      note.rows = 3;
      note.maxLength = 600;
      note.value = current.selectionRiskEvidence || "";
      note.placeholder = "بدون نام واقعی؛ مثلاً سرپرست تا پنج‌شنبه نتیجهٔ توقف ایمن و علت حذف پیش از آزمون را جدا ثبت کند.";
      evidence.append(note);
      const source = details("پشتوانهٔ تصمیم");
      source.append(node("p", "مبنا: بخش ۵٫۳ کتاب تروست، ص. ۱۰۱ تا ۱۰۴ چاپی و اسلایدهای ۷۱ تا ۷۳. سناریو و زمان‌بندی آزمون تألیفی‌اند؛ این تمرین روش گزینش اعتبارسنجی‌شده نیست."));
      exercise.append(scenario, label, feedback, evidence, source);
      form.append(exercise);
    }
    if (unit.ref === "5.3") {
      const exercise = details("داوطلب کجای فرایند جذب را رها می‌کند؟");
      exercise.id = "trost-candidate-experience";
      const scenario = node("p", "فرضی: کارخانه برای تکنسین تعمیرات نیرو می‌گیرد. چند داوطلب پرسیده‌اند پس از آزمون چه می‌شود و بعضی مسیر را نیمه‌کاره رها کرده‌اند. دلیل و مرحلهٔ انصراف‌ها هنوز به‌درستی ثبت نشده است.");
      const label = node("label", "اول کدام بخش تجربهٔ داوطلب را تغییر می‌دهید؟");
      const select = node("select");
      select.name = "candidateExperience";
      Object.assign(select.style, { minWidth: "0", width: "100%", maxWidth: "100%" });
      const paths = [
        ["", "علت انصراف‌ها هنوز روشن نیست. داوطلبی که سؤال نکرده لزوماً از فرایند راضی نبوده است."],
        ["موعد و قدم بعدی را اعلام کنیم", "اگر ابهام عمدتاً پس از آزمون است، موعد و قدم بعد را در همان پیام بنویسید. مسئول جذب تعداد سؤال‌های تکراری طی دو هفته را با خط پایه مقایسه کند."],
        ["ثبت درخواست را کوتاه کنیم", "اگر ریزش پیش از ارسال است، فقط اطلاعات ضروری را نگه دارید. نرخ تکمیل را بسنجید و کنترل کنید دادهٔ لازم برای ارزیابی حذف نشود."],
        ["پاسخ روشن و محترمانه بدهیم", "اگر مشکل بی‌پاسخی یا شیوهٔ اطلاع‌رسانی است، پاسخ و مسئول آن را مشخص کنید. این اقدام معیارهای گزینش را تغییر نمی‌دهد."],
        ["اول مسیر داوطلب را مرور کنیم", "وقتی محل ریزش روشن نیست، یک هفته زمان انتظار و پیام هر مرحله را همراه بازخورد بی‌نام ثبت کنید؛ بعد گلوگاه مشاهده‌شده را هدف بگیرید."]
      ];
      for (const [value] of paths) select.add(new Option(value || "انتخاب نشده", value));
      select.value = current.candidateExperience || "";
      label.append(select);
      const feedback = node("p", "", "tr-work-status");
      feedback.setAttribute("role", "status");
      const refresh = () => { feedback.textContent = paths.find(([value]) => value === select.value)?.[1] || paths[0][1]; };
      select.addEventListener("change", refresh);
      refresh();
      const evidence = node("label", "شاهد، مسئول، زمان بازبینی و سنجه");
      const note = node("textarea");
      note.name = "candidateExperienceEvidence";
      note.rows = 3;
      note.maxLength = 600;
      note.value = current.candidateExperienceEvidence || "";
      note.placeholder = "بدون نام واقعی؛ مثلاً مسئول جذب تا پنج‌شنبه، زمان انتظار پس از آزمون و تعداد سؤال‌های تکراری را ثبت کند.";
      evidence.append(note);
      const source = details("پشتوانهٔ تصمیم");
      source.append(node("p", "مبنا: بخش ۵٫۳ کتاب تروست، ص. ۱۰۶ تا ۱۰۸ چاپی و اسلایدهای ۷۶ و ۷۷؛ سناریو، اقدام‌ها و دورهٔ پایش تألیفی‌اند."));
      exercise.append(scenario, label, feedback, evidence, source);
      form.append(exercise);
    }
    if (unit.ref === "5.4") {
      const exercise = details("تازه‌وارد از چه زمانی کار واقعی را شروع کند؟", true);
      exercise.id = "trost-onboarding-support";
      const scenario = node("p", "فرضی: هفتهٔ اولِ کار هماهنگ‌کنندهٔ ارسال است. ثبت آزمایشی سفارش برگشت‌پذیر است؛ تأیید نهایی بار نه. همتای راهنما فقط بخشی از هر شیفت در دسترس است.");
      const label = node("label", "برای هفتهٔ اول چه روشی انتخاب می‌کنید؟");
      const select = node("select");
      select.name = "onboardingSupport";
      Object.assign(select.style, { minWidth: "0", width: "100%", maxWidth: "100%" });
      const paths = [
        ["", "هنوز تصمیم ثبت نشده است. ریسک هر کار و دسترسی واقعی به کمک را جداگانه بسنجید."],
        ["تمرین گام‌به‌گام با راهنما", "وقتی تجربهٔ قبلی کم است یا خطا هزینه دارد، راهنما ابتدا کار را نشان دهد و سپس اجرای تازه‌وارد را ببیند. سرپرست پایان هفته با یک نمونهٔ مستقل، آمادگی را بازبینی کند."],
        ["کار واقعیِ کم‌ریسک با پشتیبان", "ثبت آزمایشی را در ساعتی واگذار کنید که راهنما می‌تواند مداخله کند. راهنما موارد نیاز به کمک و خطاهای اصلاح‌شده را ثبت کند؛ تأیید نهایی فعلاً واگذار نشود."],
        ["روش ترکیبی بر اساس ریسک کار", "ثبت آزمایشی را به تازه‌وارد بسپارید و تأیید نهایی را با مشاهده و تمرین تحت نظارت آموزش دهید. سرپرست پایان هفته خطاهای تمرین و رعایت مراحل ضروری را جدا بسنجد."],
        ["اول ظرفیت واقعی پشتیبانی را بسنجیم", "تا پوشش هر شیفت و مسیر جایگزین روشن نشده، کار دارای پیامد بیرونی واگذار نشود. سرپرست و راهنما پیش از شیفت بعد، زمان پاسخ‌گویی و مسئول جایگزین را مشخص کنند."]
      ];
      for (const [value] of paths) select.add(new Option(value || "انتخاب نشده", value));
      select.value = current.onboardingSupport || "";
      label.append(select);
      const feedback = node("p", "", "tr-work-status");
      feedback.setAttribute("role", "status");
      const refresh = () => { feedback.textContent = paths.find(([value]) => value === select.value)?.[1] || paths[0][1]; };
      select.addEventListener("change", refresh);
      refresh();
      const evidence = node("label", "شاهد، مسئول، زمان بازبینی و سنجه");
      const note = node("textarea");
      note.name = "onboardingSupportEvidence";
      note.rows = 3;
      note.maxLength = 600;
      note.value = current.onboardingSupportEvidence || "";
      note.placeholder = "بدون نام واقعی؛ مثلاً سرپرست پایان هفته سه تمرین را با چک‌لیست بررسی کند و موارد نیاز به مداخله را ثبت کند.";
      evidence.append(note);
      const source = details("پشتوانهٔ تصمیم");
      source.append(node("p", "مبنا: بخش ۵٫۴ کتاب تروست، ص. ۱۱۵ تا ۱۱۶ چاپی و اسلاید ۸۳، تفاوت آموزش مرحله‌به‌مرحله و تجربهٔ مستقیم با پشتیبانی. سناریو، مرز واگذاری و سنجه‌ها تألیفی‌اند."));
      exercise.append(scenario, label, feedback, evidence, source);
      form.append(exercise);
    }
    if (unit.ref === "5.4") {
      const exercise = details("برنامهٔ ورود از چه زمانی شروع شود و چه چیزهایی را پوشش دهد؟", location.hash === "#trost-onboarding-scope");
      exercise.id = "trost-onboarding-scope";
      const scenario = node("p", "فرضی: کارشناس پشتیبانی از دوشنبه شروع می‌کند. منابع انسانی ثبت اداری را انجام می‌دهد، اما دسترسی سامانه و معرفی همتای راهنما هنوز هماهنگ نشده‌اند.");
      const label = node("label", "برای این نقش کدام برنامه را انتخاب می‌کنید؟");
      const select = node("select");
      select.name = "onboardingScope";
      Object.assign(select.style, { minWidth: "0", width: "100%", maxWidth: "100%" });
      const paths = [
        ["", "هنوز برنامه‌ای انتخاب نشده است. رسیدن مدارک، آماده بودن برای کار و داشتن مسیر کمک را یکی نگیرید."],
        ["روز اول: ثبت اداری", "منابع انسانی روز اول تکمیل مدارک را ثبت کند. این سنجه به‌تنهایی آمادگی کار یا دسترسی به راهنما را نشان نمی‌دهد."],
        ["روز اول: ثبت اداری و آماده‌سازی کار", "سرپرست تا پایان روز اول دسترسی لازم و یک تمرین نمونه را بررسی کند. اگر تازه‌وارد نداند از چه کسی کمک بگیرد، تمرین به‌تنهایی کافی نیست."],
        ["پیش از شروع: هماهنگی اداری، کاری و آشنایی با تیم", "سرپرست پیش از شروع فقط زمان‌بندی و معرفی همتای راهنما را هماهنگ کند؛ کار و تمرین در زمان کاری آغاز شود. تا پایان هفته دسترسی، تمرین و شناخت مسیر کمک را جداگانه بررسی کنید."],
        ["ابتدا مانع اصلی شروع کار را مشخص کنیم", "اگر معلوم نیست مانع از کجاست، منابع انسانی و سرپرست قبل از روز اول برای هر سه بخش یک مسئول و شاهد تعیین کنند. مورد حل‌نشده در پایان روز اول بازبینی شود."]
      ];
      for (const [value] of paths) select.add(new Option(value || "انتخاب نشده", value));
      select.value = current.onboardingScope || "";
      label.append(select);
      const feedback = node("p", "", "tr-work-status");
      feedback.setAttribute("role", "status");
      const refresh = () => { feedback.textContent = paths.find(([value]) => value === select.value)?.[1] || paths[0][1]; };
      select.addEventListener("change", refresh);
      refresh();
      const evidence = node("label", "شاهد، مسئول، زمان بازبینی و سنجه");
      const note = node("textarea");
      note.name = "onboardingScopeEvidence";
      note.rows = 3;
      note.maxLength = 600;
      note.value = current.onboardingScopeEvidence || "";
      note.placeholder = "بدون نام واقعی؛ مثلاً سرپرست روز اول آماده بودن دسترسی و شناخت مسیر کمک را جدا ثبت کند.";
      evidence.append(note);
      const source = details("پشتوانهٔ تصمیم");
      source.append(node("p", "مبنا: بخش ۵٫۴ کتاب تروست، ص. ۱۱۳ تا ۱۱۵ چاپی و اسلایدهای ۸۱ و ۸۲. سناریو، اقدام‌ها و سنجه‌ها تألیفی‌اند؛ اسلاید ۸۰ شاهد عددی اثر بهره‌وری نیست."));
      exercise.append(scenario, label, feedback, evidence, source);
      form.append(exercise);
    }

    if (unit.ref === "5.4") {
      const exercise = details("آیا تازه‌وارد زودتر به کار مستقل رسیده؟", location.hash === "#trost-onboarding-progress");
      exercise.id = "trost-onboarding-progress";
      const scenario = node("p", "فرضی: دورهٔ ورود کوتاه‌تر شده، اما کارهای ساده‌تر را به تازه‌واردهای دورهٔ جدید داده‌اند. هنوز معلوم نیست چه زمانی کار هم‌سطح را بدون کمک و بدون دوباره‌کاری تحویل می‌دهند.");
      const label = node("label", "برای سنجش اثر برنامه چه می‌کنید؟");
      const select = node("select");
      select.name = "onboardingProgress";
      Object.assign(select.style, { minWidth: "0", width: "100%", maxWidth: "100%" });
      const paths = [
        ["", "کوتاه شدن دورهٔ آموزش نشانهٔ قطعیِ زودتر آماده شدن برای کار نیست."],
        ["زمان تا اولین کار مستقلِ قابل قبول را بسنجیم", "سرپرست تا پایان ماه، برای یک کار هم‌سطح معیار پذیرش و نقطهٔ شروع یکسان تعیین کند؛ زمان، نیاز به کمک و دوباره‌کاری را کنار هم ثبت کند."],
        ["پیشرفت هفتگی در کار هم‌سطح را بسنجیم", "اگر آمادگی با یک تحویل معلوم نمی‌شود، سرپرست در چهار مرور هفتگی تعداد تحویل‌های پذیرفته‌شده بدون کمک را کنار تعداد کارهای هم‌سطحِ ارجاع‌شده بگذارد."],
        ["فعلاً فقط خط پایه بسازیم", "وقتی گروه‌ها قابل مقایسه نیستند، مسئول آموزش تا پایان ماه خط پایهٔ یک نقش را بسازد؛ تغییر را فعلاً به برنامه نسبت ندهید."],
        ["شاهد کافی نداریم؛ نتیجه‌گیری را عقب بیندازیم", "مسئول داده تا مرور بعدی، تفاوت دشواری کار و موارد بدون مشاهده را روشن کند؛ نبود شاهد نه موفقیت است و نه شکست."]
      ];
      for (const [value] of paths) select.add(new Option(value || "انتخاب نشده", value));
      select.value = current.onboardingProgress || "";
      label.append(select);
      const feedback = node("p", "", "tr-work-status");
      feedback.setAttribute("role", "status");
      const refresh = () => { feedback.textContent = paths.find(([value]) => value === select.value)?.[1] || paths[0][1]; };
      select.addEventListener("change", refresh);
      refresh();
      const evidence = node("label", "شاهد، مسئول، زمان بازبینی و سنجه");
      const note = node("textarea");
      note.name = "onboardingProgressEvidence";
      note.rows = 3;
      note.maxLength = 600;
      note.value = current.onboardingProgressEvidence || "";
      note.placeholder = "بدون نام واقعی؛ مثلاً سرپرست تا پایان ماه زمان اولین تحویل پذیرفته‌شدهٔ کار هم‌سطح را ثبت کند.";
      evidence.append(note);
      const source = details("پشتوانهٔ تصمیم");
      source.append(node("p", "مبنا: بخش ۵٫۴ کتاب تروست، ص. ۱۱۱ چاپی و نمودار مفهومی اسلاید ۸۰ دربارهٔ رسیدن به بهره‌وری در شروع کار. نمودار شاهد عددی یا اثبات اثر نیست؛ سناریو، معیار و روش مقایسه تألیفی‌اند."));
      exercise.append(scenario, label, feedback, evidence, source);
      form.append(exercise);
    }
    if (unit.ref === "5.4") {
      const exercise = details("اگر ورود تازه‌وارد گیر کرد، چه کسی پیگیری کند؟", location.hash === "#trost-onboarding-ownership");
      exercise.id = "trost-onboarding-ownership";
      const scenario = node("p", "فرضی: مدارک تحلیلگر جدید تکمیل شده، اما تیم تصور می‌کند منابع انسانی همتای راهنما را تعیین کرده است. تازه‌وارد هنوز نمی‌داند سؤال دربارهٔ کار یا هماهنگی تیم را از چه کسی بپرسد.");
      const label = node("label", "برای این هفته، پیگیری بر عهدهٔ چه کسی باشد؟");
      const select = node("select");
      select.name = "onboardingOwnership";
      Object.assign(select.style, { minWidth: "0", width: "100%", maxWidth: "100%" });
      const paths = [
        ["", "«همه مسئول‌اند» به‌تنهایی مسیر دریافت کمک یا رفع مانع را روشن نمی‌کند."],
        ["سرپرست پاسخ‌گو باشد؛ منابع انسانی پشتیبانی کند", "اگر دسترسی یا تخصیص وقت تیم اختیار سرپرست را می‌خواهد، او تا پایان هفته یک راهنما و زمان پاسخ تعیین کند. منابع انسانی فقط موارد خارج از اختیار واحد را پیگیری کند."],
        ["تیم میزبان و تازه‌وارد کار را مشترک پیش ببرند", "اگر تیم می‌تواند راهنما و زمان کمک تعیین کند، تیم مسیر کار را نشان دهد و تازه‌وارد مانع را مطرح کند. روز پنجم بررسی کنید آیا نخستین سؤال کاری واقعاً به پاسخ رسید."],
        ["کار اداری و جاافتادن در تیم را تفکیک کنیم", "منابع انسانی دسترسی اداری را تا روز دوم بررسی کند؛ سرپرست برای کار و آشنایی با تیم همتا تعیین کند. در بازبینی هفته، پیشرفت هر دو مسیر را جدا ثبت کنید."],
        ["اختیار روشن نیست؛ ابتدا مسئول و مسیر ارجاع را تعیین کنیم", "سرپرست تا فردا از تیم و منابع انسانی بپرسد چه کسی می‌تواند زمان راهنما را آزاد کند. تا تعیین مسئول، جاافتادن یا مشکل آن را به تازه‌وارد نسبت ندهید."]
      ];
      for (const [value] of paths) select.add(new Option(value || "انتخاب نشده", value));
      select.value = current.onboardingOwnership || "";
      label.append(select);
      const feedback = node("p", "", "tr-work-status");
      feedback.setAttribute("role", "status");
      const refresh = () => { feedback.textContent = paths.find(([value]) => value === select.value)?.[1] || paths[0][1]; };
      select.addEventListener("change", refresh);
      refresh();
      const evidence = node("label", "شاهد، مسئول، زمان بازبینی و سنجه");
      const note = node("textarea");
      note.name = "onboardingOwnershipEvidence";
      note.rows = 3;
      note.maxLength = 600;
      note.value = current.onboardingOwnershipEvidence || "";
      note.placeholder = "بدون نام واقعی؛ مثلاً سرپرست روز پنجم رسیدگی به یک سؤال واقعی و زمان پاسخ را بررسی کند.";
      evidence.append(note);
      const source = details("پشتوانهٔ تصمیم");
      source.append(node("p", "مبنا: بخش ۵٫۴ کتاب تروست، ص. ۱۱۵ تا ۱۱۷ چاپی، شکل ۵٫۱۳ و دو جهت‌گیری مسئولیت در ورود. سناریو، زمان‌بندی و سنجه‌ها تألیفی‌اند؛ این تمرین برای همهٔ سازمان‌ها یک متولی ثابت تجویز نمی‌کند."));
      exercise.append(scenario, label, feedback, evidence, source);
      form.append(exercise);
    }
    if (unit.ref === "6.1") {
      const exercise = details("استاندارد کار، هدف مشخص یا اولویت تیم؟", location.hash === "#trost-goal-fit");
      exercise.id = "trost-goal-fit";
      const scenario = node("p", "فرضی: شرکت خدمات تجهیزات سه نوع کار دارد: سرویس‌های تکراری با دستور روشن، کاهش زمان ثبت گزارش با ابزار آماده، و ساخت روشی تازه برای تشخیص توقف دستگاه. یک کار را انتخاب کنید و شکل انتظار عملکرد را برای همان کار بنویسید.");
      const label = node("label", "برای کاری که بررسی می‌کنید، کدام شکل مناسب‌تر است؟");
      const select = node("select");
      select.name = "goalFit";
      Object.assign(select.style, { minWidth: "0", width: "100%", maxWidth: "100%" });
      const paths = [
        ["", "اول روشن کنید نتیجه و روش کار چقدر از پیش معلوم‌اند و چه کسانی در نتیجه سهم دارند."],
        ["استاندارد مشترک برای کار تکراری", "برای سرویس تکراری، سرپرست با شیفت‌ها یک معیار واحد تأیید کند و دو هفته درصد سرویس‌های مطابق چک‌لیست و موارد برگشتی را ببیند؛ برای هر نفر هدف تازه نسازید."],
        ["هدف مشخص برای بهبود محدود و قابل‌اندازه‌گیری", "برای زمان ثبت گزارش، مسئول فرایند ابتدا زمان و خطا را ثبت کند؛ هدف زمانی را برای یک دورهٔ دوهفته‌ای فقط در محدودهٔ قابل‌کنترل تعیین و هم‌زمان نقص گزارش را بسنجد."],
        ["اولویت مشترک و بازبینی کوتاه برای کار اکتشافی", "تیم فنی تا جمعه دو علت محتمل توقف را با دادهٔ آزمایشی بسنجد. پیشرفت را با شواهد رد یا تأیید علت بسنجید، نه با وعدهٔ قطعی رفع توقف."],
        ["شاهد کافی نیست؛ فعلاً نوع هدف را تعیین نکنیم", "مسئول عملیات تا پایان هفته سه کار اخیر را با تیم مرور کند: خروجی از اول چقدر معلوم بود، روش چند بار عوض شد و نتیجه دست چه کسانی بود؟ سپس تصمیم بگیرید."]
      ];
      for (const [value] of paths) select.add(new Option(value || "انتخاب نشده", value));
      select.value = current.goalFit || "";
      label.append(select);
      const feedback = node("p", "", "tr-work-status");
      feedback.setAttribute("role", "status");
      const refresh = () => { feedback.textContent = paths.find(([value]) => value === select.value)?.[1] || paths[0][1]; };
      select.addEventListener("change", refresh);
      refresh();
      const evidence = node("label", "شاهد، اقدام، مسئول، زمان بازبینی و سنجه");
      const note = node("textarea");
      note.name = "goalFitEvidence";
      note.rows = 3;
      note.maxLength = 600;
      note.value = current.goalFitEvidence || "";
      note.placeholder = "بدون نام واقعی؛ مثلاً سه گزارش نمونه، مسئول فرایند، دو هفته، زمان ثبت و تعداد نقص‌های گزارش.";
      evidence.append(note);
      const source = details("پشتوانهٔ تصمیم");
      source.append(node("p", "مبنا: آرمین تروست، بخش ۶٫۱ کتاب، ص. ۱۲۰–۱۲۱ چاپی و اسلاید ۹۸ دربارهٔ قطعیت نتیجه و روش کار؛ دامنهٔ کار نیز در متن کتاب مطرح است. سناریو، گزینه‌ها و سنجه‌ها تألیفی‌اند، نه نسخهٔ واحد برای همهٔ سازمان‌ها."));
      exercise.append(scenario, label, feedback, evidence, source);
      form.append(exercise);
    }
    if (unit.ref === "6.1") {
      const id = "trost-goal-review-timing";
      const exercise = details("هدف را سر موعد باز کنیم یا با تغییر شرایط؟", location.hash === "#" + id);
      exercise.id = id;
      const scenario = node("p", "فرضی: تیم خدمات هنوز باید همان کنترل ایمنی را انجام دهد. اما مشتری جدید گزارش سریع‌تری می‌خواهد و یک سامانهٔ تازه ممکن است روند تحویل را عوض کند. جلسهٔ سالانهٔ اهداف سه ماه دیگر است.");
      const label = node("label", "برای بازبینی انتظار عملکرد چه تصمیمی می‌گیرید؟");
      const select = node("select");
      select.name = "goalReviewTiming";
      Object.assign(select.style, { minWidth: "0", width: "100%", maxWidth: "100%" });
      const paths = [
        ["", "روشن کنید کدام انتظار ثابت مانده و چه شواهدی برای تغییر انتظار دیگر دارید."],
        ["استاندارد ثابت؛ مرور در موعد برنامه‌ریزی‌شده", "اگر دامنه و نیاز مشتری تغییر نکرده، تیم سرویس همان معیار ایمنی را نگه دارد؛ سرپرست در مرور دوره‌ای، نقص‌های ثبت‌شده را بررسی کند."],
        ["بازبینی اکنون؛ نیاز مشتری تغییر کرده", "اگر انتظار تازهٔ مشتری مکتوب و قابل‌اندازه‌گیری است، مسئول قرارداد همین هفته زمان گزارش را با تیم بازتنظیم کند؛ پس از دو هفته زمان تحویل و خطاهای گزارش را کنار هم بسنجد."],
        ["گام آزمایشی؛ موعد ثابت را هم حفظ کنیم", "اگر آثار سامانه روشن نیست، تیم دو هفته روی یک شیفت آزمایش کند؛ زمان تحویل و بازکاری را ثبت کند. استاندارد ایمنی و مرور رسمی دست‌نخورده بمانند."],
        ["شاهد ناکافی؛ فعلاً معیار را عوض نکنیم", "مسئول خدمات تا پایان هفته متن درخواست مشتری و سه گزارش واقعی را بررسی کند. پیش از روشن شدن خط مبنا، قول زمان تازه ندهید."]
      ];
      for (const [value] of paths) select.add(new Option(value || "انتخاب نشده", value));
      select.value = current.goalReviewTiming || "";
      label.append(select);
      const feedback = node("p", "", "tr-work-status");
      feedback.setAttribute("role", "status");
      const refresh = () => { feedback.textContent = paths.find(([value]) => value === select.value)?.[1] || paths[0][1]; };
      select.addEventListener("change", refresh);
      refresh();
      const evidence = node("label", "شاهد تغییر، اقدام، مسئول، موعد و سنجه");
      const note = node("textarea");
      note.name = "goalReviewEvidence";
      note.rows = 3;
      note.maxLength = 600;
      note.value = current.goalReviewEvidence || "";
      note.placeholder = "نمونهٔ فرضی: درخواست مکتوب مشتری؛ مسئول قرارداد؛ جمعه؛ درصد تحویل به‌موقع و خطای گزارش.";
      evidence.append(note);
      const source = details("پشتوانهٔ تصمیم");
      source.append(node("p", "مبنا: آرمین تروست، بخش ۶٫۱، ص. ۱۲۰–۱۲۱ چاپی؛ اسلایدهای ۹۹ و ۱۰۰ دربارهٔ استاندارد کار تکراری و زمان تعیین انتظار عملکرد. سناریو، گزینه‌ها و شاخص‌ها طراحی تألیفی‌اند."));
      exercise.append(scenario, label, feedback, evidence, source);
      form.append(exercise);
    }
    if (unit.ref === "6.1") {
      const id = "trost-goal-owner-scope";
      const exercise = details("هدف را برای فرد بگذاریم یا برای تیم؟", location.hash === "#" + id);
      exercise.id = id;
      const scenario = node("p", "فرضی: رسیدگی به هر درخواست مشتری از سه واحد فروش، انبار و خدمات می‌گذرد. کارشناس خدمات زمان ثبت و کامل‌بودن پرونده را کنترل می‌کند، اما زمان تأمین قطعه دست او نیست. الان پاداش فرد با زمان بستن کل درخواست سنجیده می‌شود.");
      const label = node("label", "مالک نتیجه و مالک اقدام را چطور تعیین می‌کنید؟");
      const select = node("select");
      select.name = "goalOwnerScope";
      Object.assign(select.style, { minWidth: "0", width: "100%", maxWidth: "100%" });
      const paths = [
        ["", "اول مشخص کنید چه کاری در اختیار فرد است و نتیجه به همکاری چه کسانی وابسته است."],
        ["فردی؛ فقط برای اقدامِ قابل‌کنترل", "برای کامل‌بودن ثبت، مسئول خدمات هر هفته درصد پرونده‌های کامل را به تفکیک کارشناس مرور کند؛ زمان بستن کل درخواست را معیار عملکرد فرد نگیرد."],
        ["تیمی؛ برای نتیجهٔ مشترک مشتری", "فروش، انبار و خدمات مالک مشترک زمان حل درخواست باشند. مسئول فرایند دو هفته زمان حل و درصد بازگشایی را کنار هم بسنجد تا سرعت جای کیفیت را نگیرد."],
        ["ترکیبی؛ نتیجهٔ تیمی و تعهد اجرایی فردی", "زمان حل و بازگشایی در سطح تیم بماند؛ هر نفر برای تحویلِ قابل‌اثبات کار خودش مسئول باشد. مدیر خدمات پس از دو هفته موارد تأخیر بین واحدها را بررسی کند، نه اینکه نتیجهٔ مشترک را دوبار امتیاز بدهد."],
        ["شاهد ناکافی؛ نسبت‌دهی را فعلاً متوقف کنیم", "مالک فرایند تا جمعه مسیر چند پروندهٔ تأخیردار را با زمان ارجاع و دریافت بررسی کند؛ تا روشن‌شدن گلوگاه، نتیجه را به نام فرد یا تیم ثبت نکند."]
      ];
      for (const [value] of paths) select.add(new Option(value || "انتخاب نشده", value));
      select.value = current.goalOwnerScope || "";
      label.append(select);
      const feedback = node("p", "", "tr-work-status");
      feedback.setAttribute("role", "status");
      const refresh = () => { feedback.textContent = paths.find(([value]) => value === select.value)?.[1] || paths[0][1]; };
      select.addEventListener("change", refresh);
      refresh();
      const evidence = node("label", "شاهدِ اختیار یا وابستگی، مسئول، موعد و سنجه");
      const note = node("textarea");
      note.name = "goalOwnerEvidence";
      note.rows = 3;
      note.maxLength = 600;
      note.value = current.goalOwnerEvidence || "";
      note.placeholder = "نمونهٔ فرضی: دو تأخیر در تحویل قطعه؛ مالک فرایند؛ جمعه؛ نرخ بازگشایی و زمان حل.";
      evidence.append(note);
      const source = details("پشتوانهٔ تصمیم");
      source.append(node("p", "مبنا: آرمین تروست، بخش ۶٫۱، ص. ۱۲۷ چاپی و اسلاید ۱۰۲، سطح فرد در برابر تیم. تفکیک نتیجهٔ مشترک از تعهد فردی، شاخهٔ ترکیبی، سناریو و سنجه‌ها کاربرد تألیفی‌اند، نه نسخهٔ تجویزی کتاب."));
      exercise.append(scenario, label, feedback, evidence, source);
      form.append(exercise);
    }
    if (unit.ref === "6.1") {
      const id = "trost-goal-commitment";
      const exercise = details("تعهد را با چه کسی روشن کنیم؟", location.hash === "#" + id);
      exercise.id = id;
      const scenario = node("p", "فرضی: مدیر انبار هدف «ارسال تا پایان روز» گذاشته است. تیم نصب، گیرندهٔ قطعات، می‌گوید ارسال دیرتر از ظهر برای کار همان روز قابل استفاده نیست. کنترل ایمنی و اختیار تخصیص نیرو همچنان با مدیر انبار است.");
      const label = node("label", "قبل از شروع دوره، انتظار تحویل را با چه کسی روشن می‌کنید؟");
      const select = node("select");
      select.name = "goalCommitment";
      Object.assign(select.style, { minWidth: "0", width: "100%", maxWidth: "100%" });
      const paths = [
        ["", "مسئول تصمیم داخلی و کسی که خروجی را به کار می‌برد، الزاماً یک نفر نیستند."],
        ["تعهد فقط به مدیر انبار", "مدیر اختیار منابع را دارد، اما عبارت پایان روز ممکن است برای نصب دیر باشد. پیش از قطعی‌کردن هدف، زمان قابل استفاده را با تیم نصب بررسی کنید."],
        ["تعهد فقط به تیم نصب", "تیم نصب زمان مورد نیاز را روشن می‌کند، اما دربارهٔ نیروی انبار و کنترل ایمنی اختیار ندارد. پیش از هر قول، ظرفیت را با مدیر انبار بسنجید."],
        ["معیار با تیم نصب، ظرفیت و اختیار با مدیر", "سرپرست انبار برای هفتهٔ بعد با نصب، زمان دریافت و تعریف قطعهٔ آماده را توافق کند؛ مدیر انبار ظرفیت و ایمنی را تأیید کند. جمعه درصد تحویل قابل استفاده در موعد را با هر دو مرور کنید."],
        ["شاهد کافی نداریم؛ اول موعد و ظرفیت را بسنجیم", "تا پایان فردا، سرپرست انبار دو تحویل دیر و زمان شروع واقعی نصب را بررسی کند. تا روشن‌شدن نیاز و ظرفیت، موعد قطعی اعلام نشود."]
      ];
      for (const [value] of paths) select.add(new Option(value || "انتخاب نشده", value));
      select.value = current.goalCommitment || "";
      label.append(select);
      const feedback = node("p", "", "tr-work-status");
      feedback.setAttribute("role", "status");
      const refresh = () => { feedback.textContent = paths.find(([value]) => value === select.value)?.[1] || paths[0][1]; };
      select.addEventListener("change", refresh);
      refresh();
      const evidence = node("label", "گیرنده، شرط تحویل، صاحب اختیار و موعد بازبینی");
      const note = node("textarea");
      note.name = "goalCommitmentEvidence";
      note.rows = 3;
      note.maxLength = 600;
      note.value = current.goalCommitmentEvidence || "";
      note.placeholder = "مثال: تیم نصب؛ قطعه و مستندات تا ظهر؛ مدیر انبار مسئول ظرفیت؛ بازبینی جمعه.";
      evidence.append(note);
      const source = details("پشتوانهٔ تصمیم");
      source.append(node("p", "مبنا: آرمین تروست، بخش ۶٫۱ و اسلایدهای ۱۰۳–۱۰۴، جهت تعهد به مدیر یا ذی‌نفع دریافت‌کننده. جمع این دو در سناریو، گزینه‌ها و سنجه، طراحی تألیفی HB است."));
      source.append(sourceLink("اسلایدهای عمومی تروست", originalSlides + "#page=103"));
      exercise.append(scenario, label, feedback, evidence, source);
      form.append(exercise);
    }
    if (unit.ref === "6.2") {
      const id = "trost-feedback-credibility";
      const exercise = details("آیا کارکنان به مرز بازخورد و ارزیابی اعتماد دارند؟", location.hash === "#" + id);
      exercise.id = id;
      const scenario = node("p", "فرضی: در آزمون محصول، کاربر به طراح می‌گوید محل هشدار قابل تشخیص نیست. در فرایند الف، گفت‌وگو اجباری است و کمیتهٔ پرداخت یادداشت‌ها را می‌بیند، هرچند برچسب «یادگیری» دارند. در فرایند ب، طراح از کاربری که آزمون را دیده بازخورد می‌خواهد و از ابتدا می‌داند چه کسی یادداشت را می‌بیند؛ ثبت رسمی رخداد ایمنی مسیر جداگانه‌ای دارد.");
      const label = node("label", "پیش از اجرای آزمایشی، کدام اقدام را انجام می‌دهید؟");
      const select = node("select");
      select.name = "feedbackCredibilityDecision";
      Object.assign(select.style, { minWidth: "0", width: "100%", maxWidth: "100%" });
      const paths = [
        ["", "فرق دو فرایند فقط لحن بازخورد نیست: پیامد مورد انتظار، هدف گوینده و شناخت او از کار را از دید دریافت‌کننده بسنجید."],
        ["فقط برچسب یادگیری را عوض کنیم", "برچسب به‌تنهایی مسیر دسترسی کمیته را عوض نمی‌کند. از طراح بپرسید این یادداشت به نظرش چه اثری بر ارزیابی یا پرداخت دارد."],
        ["همهٔ ثبت‌ها را حذف کنیم", "حذف یکسره مرز یادگیری را روشن نمی‌کند و می‌تواند ثبت مستقلِ رخداد ایمنی را از بین ببرد. هدف، مخاطب و محل ثبت هرکدام را جدا کنید."],
        ["مرز دسترسی و مشاهدهٔ مستقیم را بسنجیم", "مسئول پایلوت با طراح محرمانگی و استثناها را مرور کند. بازخورد را از کاربرِ حاضر در آزمون بگیرد و در آزمون بعد بسنجد آیا محل هشدار سریع‌تر پیدا می‌شود."],
        ["اول روشن کنیم چه کسی می‌بیند و چه کسی دیده", "اگر دسترسی یا مشاهدهٔ مستقیم معلوم نیست، قبل از وعدهٔ محرمانگی، مسیر دسترسی را عملاً کنترل کنید و از گوینده بپرسید دقیقاً چه چیزی را دیده است."]
      ];
      for (const [value] of paths) select.add(new Option(value || "انتخاب نشده", value));
      select.value = current.feedbackCredibilityDecision || "";
      label.append(select);
      const feedback = node("p", "", "tr-work-status");
      feedback.setAttribute("role", "status");
      const refresh = () => { feedback.textContent = paths.find(([value]) => value === select.value)?.[1] || paths[0][1]; };
      select.addEventListener("change", refresh);
      refresh();
      const evidence = node("label", "شاهد دسترسی و استثناها، شاهد مستقیم و سنجهٔ بازبینی");
      const note = node("textarea");
      note.name = "feedbackCredibilityEvidence";
      note.rows = 3;
      note.maxLength = 600;
      note.value = current.feedbackCredibilityEvidence || "";
      note.placeholder = "بدون نام یا دادهٔ شخصی. مثال: بازبینی تنظیمات دسترسی؛ شاهد حاضر در آزمون؛ زمان پیدا کردن هشدار در آزمون بعد.";
      evidence.append(note);
      const source = details("پشتوانهٔ تصمیم");
      source.append(node("p", "مبنا: آرمین تروست، بخش ۶٫۲، صفحات چاپی ۱۲۹–۱۳۰، شکل ۶٫۳؛ اسلایدهای ۱۰۹ و ۱۱۳. موقعیت، گزینه‌ها و سنجه تألیفی‌اند، نه تضمین اثر."));
      source.append(sourceLink("اسلایدهای عمومی تروست", originalSlides + "#page=113"));
      exercise.append(scenario, label, feedback, evidence, source);
      form.append(exercise);
    }
    if (unit.ref === "6.2") {
      const id = "trost-feedback-app-evidence";
      const exercise = details("آیا تعداد ستاره‌ها برای تصمیم ارتقا کافی است؟", location.hash === "#" + id);
      exercise.id = id;
      const scenario = node("p", "فرضی: دو کارشناس پشتیبانی در یک ماه به‌ترتیب ۲۴ و ۷ ستاره در اپ تشویق همکاران گرفته‌اند. نفر اول ۴۰ تماس داخلی و نفر دوم ۹ تماس داخلی داشته است. کیفیت حل مشکل، پیچیدگی پرونده‌ها و نظر مشتری هنوز بررسی نشده‌اند. کمیتهٔ منابع انسانی می‌خواهد تعداد ستاره‌ها را مبنای ارتقا کند.");
      const label = node("label", "قبل از جلسهٔ تصمیم ارتقا، کدام اقدام مناسب‌تر است؟");
      const select = node("select");
      select.name = "feedbackAppDecision";
      Object.assign(select.style, { minWidth: "0", width: "100%", maxWidth: "100%" });
      const paths = [
        ["", "تعداد تعامل و ستاره فقط مشاهدهٔ فعالیت اپ است. تفاوت فرصت دیده‌شدن و کیفیت واقعی را از هم جدا کنید."],
        ["رتبه‌بندی مستقیم با تعداد ستاره", "رتبه‌بندی شمار ستاره تفاوت فرصت تعامل، نوع وظیفه و رفتار تشویقی همکاران را نادیده می‌گیرد. شواهد کار مستقل لازم است."],
        ["رتبه‌بندی با نسبت ستاره به تماس", "نسبت ستاره به تماس هم کیفیت حل مسئله را نمی‌سنجد؛ همهٔ تماس‌ها فرصت بازخورد برابر ندارند. این نسبت معیار اعتبار ارتقا نیست."],
        ["تفکیک اپ تشویق از تصمیم و شواهد مستقل", "مسئول کمیته معیار شغل و شواهد مستقل حل مسئله و کیفیت را بررسی کند. اپ برای قدردانی داوطلبانه بماند، نه امتیاز ارتقا؛ در پایلوت بعد، اقدام‌های بهبود واقعی را مرور کنید."],
        ["شاهد کافی نداریم؛ تصمیم را معلق کنیم", "موعد بررسی را ثبت کنید؛ نمونهٔ پرونده‌های قابل مقایسه، نتیجهٔ مشتری و معیار رسمی شغل پیش از تصمیم بررسی شوند. تعداد ستاره را جایگزین شاهد نکنید."]
      ];
      for (const [value] of paths) select.add(new Option(value || "انتخاب نشده", value));
      select.value = current.feedbackAppDecision || "";
      label.append(select);
      const feedback = node("p", "", "tr-work-status");
      feedback.setAttribute("role", "status");
      const refresh = () => { feedback.textContent = paths.find(([value]) => value === select.value)?.[1] || paths[0][1]; };
      select.addEventListener("change", refresh);
      refresh();
      const evidence = node("label", "شاهد مستقل کیفیت، مسئول، زمان بازبینی و سنجهٔ پایلوت");
      const note = node("textarea");
      note.name = "feedbackAppEvidence";
      note.rows = 3;
      note.maxLength = 600;
      note.value = current.feedbackAppEvidence || "";
      note.placeholder = "بدون نام یا دادهٔ شخصی؛ مثال: بررسی نمونه پرونده‌های هم‌نوع با نظر مشتری و بازبینی کیفیت در دو هفته.";
      evidence.append(note);
      const source = details("پشتوانهٔ تصمیم");
      source.append(node("p", "مبنا: آرمین تروست، بخش ۶٫۲، صفحات چاپی ۱۳۴–۱۳۶؛ اسلاید ۱۱۱. اعداد، موقعیت، گزینه‌ها و سنجه تألیفی و فرضی‌اند؛ نه دادهٔ حقیقی یا فرمول ارتقا."));
      source.append(sourceLink("اسلایدهای عمومی تروست", originalSlides + "#page=111"));
      exercise.append(scenario, label, feedback, evidence, source);
      form.append(exercise);
    }
    if (unit.ref === "9.3") {
      const exercise = details("برای این کار، پاداش متغیر مناسب است؟");
      exercise.id = "trost-task-certainty";
      const grid = node("ul", "", "tr-book-diagram");
      grid.setAttribute("aria-label", "دو محور قطعیت نتیجه و روش، به همراه دامنهٔ کار");
      for (const [title, body] of [
        ["نتیجه چقدر روشن است؟", "آیا قبل از شروع می‌دانیم خروجی قابل قبول چیست و می‌توانیم کیفیت آن را مستقل بسنجیم؟"],
        ["روش کار چقدر معلوم است؟", "آیا مسیر انجام کار آزموده و تکرارپذیر است یا تیم باید راه‌حل را کشف کند؟"],
        ["دامنهٔ کار چیست؟", "یک کار کوچک و تکرارشونده را با یک پروژهٔ کامل یکی نگیرید. اگر خروجی جمعی است، سهم فرد را از روی تعداد کارها حدس نزنید."]
      ]) {
        const card = node("li");
        card.append(node("strong", title), node("p", body));
        grid.append(card);
      }
      const gate = node("label", "با شواهد فعلی، چه تصمیمی می‌گیرید؟");
      const select = node("select");
      select.name = "taskCertaintyPay";
      Object.assign(select.style, { minWidth: "0", width: "100%", maxWidth: "100%" });
      const paths = [
        ["", "اول نتیجه، روش و دامنهٔ همین کار را مشخص کنید."],
        ["آزمایش محدود پاداش برای کار استاندارد", "این مسیر برای تعویض استاندارد قابل بررسی است؛ کنار تعداد، نرخ دوباره‌کاری را بسنجید و قبل از آزمایش شرط توقف را بنویسید."],
        ["حقوق پایهٔ رقابتی و بدون پاداش حجمی", "در عیب‌یابی تازه، تعداد پروندهٔ بسته‌شده مشارکت و کیفیت تشخیص را به‌تنهایی نشان نمی‌دهد. نتیجهٔ تیم را جدا مرور کنید."],
        ["طراحی جدا برای کار استاندارد و پروژه", "تا پایان پایلوت مرز کارهای مشمول را روشن کنید؛ معیار کار تکراری را به کل پروژه تعمیم ندهید."],
        ["شاهد کافی نداریم؛ فعلاً تصمیم نمی‌گیریم", "مشخص کنید چه شاهدی کم است: کیفیت، قطعیت روش یا سهم افراد؟ مسئول و زمان بررسی را بنویسید."]
      ];
      for (const [value] of paths) select.add(new Option(value || "انتخاب نشده", value));
      select.value = current.taskCertaintyPay || "";
      gate.append(select);
      const feedback = node("p", "", "tr-work-status");
      feedback.setAttribute("role", "status");
      const update = () => { feedback.textContent = paths.find(([value]) => value === select.value)?.[1] || paths[0][1]; };
      select.addEventListener("change", update);
      update();
      const reason = node("label", "دلیل، شاهد، مسئول و موعد بازبینی");
      const note = node("textarea");
      note.name = "taskCertaintyEvidence";
      note.rows = 3;
      note.maxLength = 600;
      note.value = current.taskCertaintyEvidence || "";
      note.placeholder = "مثلاً سرپرست تعمیرگاه تا پایان پایلوت دو هفته‌ای نرخ دوباره‌کاری تعویض قطعه را با دورهٔ مشابه مقایسه کند.";
      reason.append(note);
      const source = node("p", "مبنا: بخش ۹٫۳ کتاب و اسلاید ۲۱۴ تروست. نمودار و مثال بازنمایی آموزشی HB هستند، نه فرمول تعیین مزد. ");
      source.append(sourceLink("دیدن اسلاید ۲۱۴ در PDF اصلی", originalSlides + "#page=214"));
      exercise.append(node("p", "مثال فرضی HB: در تعمیرگاه ناوگان، تعویض قطعه با روش مشخص تکرار می‌شود؛ اما شناسایی علت یک خرابی تازه به آزمون چند فرض و همکاری چند نفر نیاز دارد. مدیر پیشنهاد داده برای هر پروندهٔ بسته‌شده یک پاداش یکسان بدهند."), grid, gate, feedback, reason, source);
      form.append(exercise);
    }
    if (unit.ref === "10.2") {
      const field = node("label", "روش شنیدن متناسب با تصمیم");
      const select = node("select");
      select.name = "surveyApproach";
      for (const name of ["", "نظرخواهی کوتاه دربارهٔ یک اولویت روشن", "گفت‌وگوی امن برای شناخت مسئلهٔ مبهم", "سنجش ادواری برای مقایسهٔ قابل اتکا", "روش ترکیبی یا گزینهٔ دیگر؛ شرح در کادر تصمیم", "هنوز شواهد کافی ندارم"]) {
        const option = node("option", name || "انتخاب نشده");
        option.value = name;
        select.append(option);
      }
      select.value = current.surveyApproach || "";
      field.append(select);
      form.append(field);
    }
    if (unit.ref === "11.1") {
      const field = node("label", "مرجع تصمیم برای این کار");
      const select = node("select");
      select.name = "hrDecisionOwner";
      for (const name of ["", "خدمت مشترک؛ اجرای قاعدهٔ مصوب", "مدیر خط؛ با نظر تخصصی در صورت نیاز", "مدیر خط و تیم بین‌تخصصی؛ در حدود اختیار مصوب", "هنوز معلوم نیست؛ اول اختیار را مستند می‌کنیم"]) {
        const option = node("option", name || "انتخاب نشده");
        option.value = name;
        select.append(option);
      }
      select.value = current.hrDecisionOwner || "";
      field.append(select);
      form.append(field);
    }
    if (unit.ref === "11.1") {
      const brand = details("برند کارفرمایی: اختیار با ستاد باشد یا واحدها؟");
      brand.id = "trost-brand-governance";
      const grid = node("ul", "", "tr-book-diagram");
      grid.setAttribute("aria-label", "دو محور: اختیار تصمیم، و میزان یکسان‌بودن وعدهٔ کارفرمایی");
      const approaches = [
        ["ستاد · وعده‌های متفاوت", "ستاد با توجه به نیاز هر بازار، وعده‌ای جدا طراحی می‌کند؛ مثلاً برای کارخانه و دفتر فروش."],
        ["ستاد · وعدهٔ مشترک", "ستاد یک وعده برای همه تعیین می‌کند؛ واحد می‌تواند شیوهٔ بیان آن را متناسب با بازارش انتخاب کند."],
        ["واحدها · وعده‌های متفاوت", "هر واحد با شواهد بازار و تجربهٔ کارکنان خودش تصمیم می‌گیرد؛ ستاد در صورت نیاز هماهنگ می‌کند."],
        ["واحدها · وعدهٔ مشترک", "واحدها با هم بر یک وعده توافق می‌کنند؛ یکسان‌بودن وعده به معنی تصمیم‌گیری ستاد نیست."]
      ];
      for (const [label, description] of approaches) {
        const item = node("li");
        item.append(node("strong", label), node("p", description));
        grid.append(item);
      }
      const field = node("label", "کدام مسیر را بررسی می‌کنید؟");
      const select = node("select");
      select.name = "employerBrandGovernance";
      for (const label of ["", ...approaches.map(item => item[0]), "هنوز شواهد کافی نداریم"]) {
        const option = node("option", label || "انتخاب نشده");
        option.value = label;
        select.append(option);
      }
      select.value = current.employerBrandGovernance || "";
      field.append(select);
      const evidence = node("label", "شاهد و آزمون: کدام واحد موافق است، مسئول کیست و چه چیزی را می‌سنجید؟");
      const input = node("textarea");
      input.name = "employerBrandEvidence";
      input.rows = 3;
      input.maxLength = 600;
      input.value = current.employerBrandEvidence || "";
      input.placeholder = "مثلاً منابع انسانی دو شعبه، طی دو هفته، یک وعدهٔ مشترک را با کارکنان و داوطلبان بررسی کند؛ مواردی که وعده با تجربهٔ واقعی نمی‌خواند را ثبت کند.";
      evidence.append(input);
      brand.append(node("p", "اول جدا کنید چه کسی اختیار دارد و وعده تا چه حد مشترک است."), grid, field, evidence, node("p", "بازنمایی تألیفی HB از شکل ۱۱٫۳ و بخش ۱۱٫۱ کتاب، ص. ۳۰۰ تا ۳۰۱ چاپی؛ مثال و کاربرگ از HB است."));
      form.append(brand);
    }
    const fields = [
      [unit.ref === "11.1" ? "شاهدِ پیچیدگی و اثر بر روابط کاری" : unit.prompts[0], "evidence", true],
      [unit.ref === "11.1" ? "چه کسی اجرا می‌کند، چه کسی نظر می‌دهد، چه کسی تصمیم می‌گیرد؟" : unit.prompts[1], "choice", true],
      ["مسئول اقدام و موعد بازبینی", "owner", false],
      ["خط مبنا، هدف و سنجهٔ بازبینی", "metric", false],
    ];
    for (const [label, name, multiline] of fields) form.append(requiredText(label, name, current[name], multiline));
    const actions = node("div", "", "actions");
    const save = node("button", "ذخیرهٔ کاربرگ", "primary");
    save.type = "submit";
    const report = node("button", "دریافت گزارش کاربرگ‌های ذخیره‌شده");
    report.type = "button";
    const status = node("p", "", "tr-work-status");
    status.setAttribute("role", "status");
    actions.append(save, report);
    report.addEventListener("click", () => {
      const lines = ["# گزارش کاربرگ‌های استراتژی منابع انسانی تروست", ""];
      const latestBrief = project?.readBrief();
      if (project) {
        lines.push("پرونده: " + project.name, "");
        if (latestBrief) {
          const state = latestBrief.stale ? "نیازمند بازبینی پس از تغییر مبنا" : latestBrief.status;
          lines.push("# خلاصهٔ تصمیم راهبردی", "", "وضعیت: " + state, "");
          for (const [label, value] of latestBrief.sections) lines.push(label, value, "");
        }
        const portfolio = project.roles();
        if (portfolio.length) {
          lines.push("# سبد نقش‌های پرونده", "");
          for (const role of portfolio) {
            lines.push(role.title + " · " + role.priority + " · " + role.count + " نفر در " + role.horizon,
              "سناریوی قابل بررسی: " + role.scenario, "");
          }
        }
      }
      const reportEntries = readEntries();
      for (const record of units) {
        const values = reportEntries[record.ref];
        if (!values) continue;
        lines.push("## " + record.ref + " · " + record.title, "",
          "شواهد", values.evidence, "", ...(record.ref === "7.1" && values.trainingApproach ? ["نوع طراحی آموزش", values.trainingApproach, ""] : []), ...(record.ref === "7.2" && values.developmentApproach ? ["نوع توسعهٔ مدیران", values.developmentApproach, ""] : []), ...(record.ref === "7.3" && values.continuousApproach ? ["ترکیب آموزش و یادگیری در کار", values.continuousApproach, ""] : []), ...(record.ref === "7.4" && values.knowledgeApproach ? ["مسیر انتقال دانش", values.knowledgeApproach, ""] : []), ...(record.ref === "8.2" && values.talentDevelopmentApproach ? ["طراحی تجربهٔ رشد", values.talentDevelopmentApproach, ""] : []), ...(record.ref === "9.1" && values.payPolicyApproach ? ["نخستین تغییر در سیاست پرداخت", values.payPolicyApproach, ""] : []), ...(record.ref === "9.2" && values.basePayDecision ? ["محور بررسی حقوق پایه", values.basePayDecision, ""] : []), ...(record.ref === "10.2" && values.surveyApproach ? ["روش شنیدن", values.surveyApproach, ""] : []), ...(record.ref === "11.1" && values.hrRouting ? ["مسیر خدمت", values.hrRouting, ""] : []), ...(record.ref === "11.3" && values.digitalBeneficiary ? ["فایدهٔ اصلی فناوری", values.digitalBeneficiary, ""] : []), ...(record.ref === "11.2" && values.hrMetricPurpose ? ["کاربرد انتخابی شاخص", values.hrMetricPurpose, ""] : []), "تصمیم و دلیل", values.choice, "",
          ...(record.ref === "11.2" && (values.hireCostBasis || values.hireCostEvidence) ? ["مبنای مقایسهٔ هزینهٔ جذب", values.hireCostBasis || "انتخاب نشده", "شاهد و اقدام", values.hireCostEvidence || "ثبت نشده", ""] : []),
          ...(record.ref === "11.2" && (values.metricGoalFit || values.metricOwnerFit || values.metricActionFit || values.metricFitEvidence) ? [
            "تناسب شاخص با تصمیم", "هدف مشخص: " + (values.metricGoalFit || "نامشخص"),
            "مسئول هدف: " + (values.metricOwnerFit || "نامشخص"), "اقدام هنگام انحراف: " + (values.metricActionFit || "نامشخص"),
            "شاهد و پیگیری", values.metricFitEvidence || "ثبت نشده", ""
          ] : []),
          ...(record.ref === "11.3" && (values.hrPlatformChoice || values.hrPlatformEvidence) ? ["انتخاب معماری فناوری منابع انسانی", values.hrPlatformChoice || "هنوز تصمیم ثبت نشده", "شاهد و موعد تصمیم", values.hrPlatformEvidence || "ثبت نشده", ""] : []),
          ...(record.ref === "11.2" && (values.premortemDecision || values.premortemEvidence) ? ["پیش‌مرگ طرح پیش از اجرا", values.premortemDecision || "هنوز تصمیم ثبت نشده", "نقد، شاهد و پیگیری", values.premortemEvidence || "ثبت نشده", ""] : []),
          ...(record.ref === "11.1" && values.hrDecisionOwner ? ["مرجع تصمیم در سازمان‌دهی HR", values.hrDecisionOwner, ""] : []),
          ...(record.ref === "11.1" && (values.employerBrandGovernance || values.employerBrandEvidence) ? ["اختیار و یکپارچگی برند کارفرمایی", values.employerBrandGovernance || "انتخاب نشده", "شاهد و آزمون", values.employerBrandEvidence || "ثبت نشده", ""] : []),
          ...(record.ref === "4.3" && (values.cycleApproach || values.cycleEvidence) ? ["چرخهٔ فکر و اقدام", values.cycleApproach || "انتخاب نشده", "شاهد و شرط ادامه", values.cycleEvidence || "ثبت نشده", ""] : []),
          ...(record.ref === "4.4" && (values.expertiseLocation || values.expertiseEvidence) ? ["جایگاه تخصص و اختیار تصمیم", values.expertiseLocation || "انتخاب نشده", "شاهد تخصص، حد اختیار و بازبینی", values.expertiseEvidence || "ثبت نشده", ""] : []),
          ...(record.ref === "4.4" && (values.autonomyTrial || values.autonomyEvidence) ? ["آزمون خودمختاری تیم", values.autonomyTrial || "انتخاب نشده", "شاهد، مسئول و بازبینی", values.autonomyEvidence || "ثبت نشده", ""] : []),
          ...(record.ref === "4.5" && (values.handoffDiagnosis || values.handoffEvidence) ? ["تقسیم کار یا وابستگی متقابل", values.handoffDiagnosis || "انتخاب نشده", "نمونهٔ تحویل و شاهد", values.handoffEvidence || "ثبت نشده", ""] : []),
          ...(record.ref === "4.5" && (values.customerCloseDecision || values.customerCloseEvidence) ? ["پاسخ‌گویی به سرپرست و مشتری", values.customerCloseDecision || "انتخاب نشده", "شاهد، مسئول پیگیری و بازبینی", values.customerCloseEvidence || "ثبت نشده", ""] : []),
          ...(record.ref === "4.6" && (values.contextCurrent || values.contextFuture || values.contextEvidence) ? [
            "تشخیص وضع موجود", values.contextCurrent || "انتخاب نشده", "وضع مطلوب و اقدام", values.contextFuture || "انتخاب نشده", "شاهد و شرط موفقیت", values.contextEvidence || "ثبت نشده", ""
          ] : []),
          ...(record.ref === "5.1" && (values.evpProofDecision || values.evpProofEvidence) ? ["تصمیم دربارهٔ وعدهٔ آگهی", values.evpProofDecision || "انتخاب نشده", "سؤال پیگیری و شاهد وعده", values.evpProofEvidence || "ثبت نشده", ""] : []),
          ...(record.ref === "5.2" && (values.candidateRelationship || values.candidateRelationshipEvidence) ? ["مسیر رابطهٔ پیش از نیاز", values.candidateRelationship || "انتخاب نشده", "شاهد، مسئول، زمان بازبینی و سنجه", values.candidateRelationshipEvidence || "ثبت نشده", ""] : []),
          ...(record.ref === "5.3" && (values.selectionRisk || values.selectionRiskEvidence) ? ["تصمیم برای کاهش خطای انتخاب", values.selectionRisk || "انتخاب نشده", "شاهد، مسئول، زمان بازبینی و سنجه", values.selectionRiskEvidence || "ثبت نشده", ""] : []),
          ...(record.ref === "5.3" && (values.candidateExperience || values.candidateExperienceEvidence) ? ["تصمیم برای تجربهٔ داوطلب", values.candidateExperience || "انتخاب نشده", "شاهد، مسئول، زمان بازبینی و سنجه", values.candidateExperienceEvidence || "ثبت نشده", ""] : []),
          ...(record.ref === "5.2" && (values.sourcingReadiness || values.sourcingReadinessEvidence) ? ["مسیر جست‌وجو و مسئولیت", values.sourcingReadiness || "انتخاب نشده", "شاهد آمادگی، مسئول، موعد و سنجه", values.sourcingReadinessEvidence || "ثبت نشده", ""] : []),
          ...(record.ref === "5.4" && (values.onboardingSupport || values.onboardingSupportEvidence) ? ["روش یادگیری و حد واگذاری در شروع کار", values.onboardingSupport || "انتخاب نشده", "شاهد، مسئول، زمان بازبینی و سنجه", values.onboardingSupportEvidence || "ثبت نشده", ""] : []),
          ...(record.ref === "5.4" && (values.onboardingScope || values.onboardingScopeEvidence) ? ["زمان شروع و دامنهٔ برنامهٔ ورود", values.onboardingScope || "انتخاب نشده", "شاهد، مسئول، زمان بازبینی و سنجه", values.onboardingScopeEvidence || "ثبت نشده", ""] : []),
          ...(record.ref === "5.4" && (values.onboardingProgress || values.onboardingProgressEvidence) ? ["سنجش آمادگی برای کار مستقل", values.onboardingProgress || "انتخاب نشده", "شاهد، مسئول، زمان بازبینی و سنجه", values.onboardingProgressEvidence || "ثبت نشده", ""] : []),
          ...(record.ref === "5.4" && (values.onboardingOwnership || values.onboardingOwnershipEvidence) ? ["مسئول پیگیری ورود تازه‌وارد", values.onboardingOwnership || "انتخاب نشده", "شاهد، مسئول، زمان بازبینی و سنجه", values.onboardingOwnershipEvidence || "ثبت نشده", ""] : []),
          ...(record.ref === "6.1" && (values.goalFit || values.goalFitEvidence) ? ["شکل انتظار عملکرد برای این کار", values.goalFit || "انتخاب نشده", "شاهد، اقدام، مسئول، زمان بازبینی و سنجه", values.goalFitEvidence || "ثبت نشده", ""] : []),
          ...(record.ref === "6.1" && (values.goalReviewTiming || values.goalReviewEvidence) ? ["زمان بازبینی انتظار عملکرد", values.goalReviewTiming || "انتخاب نشده", "شاهد تغییر، اقدام، مسئول، موعد و سنجه", values.goalReviewEvidence || "ثبت نشده", ""] : []),
          ...(record.ref === "6.1" && (values.goalOwnerScope || values.goalOwnerEvidence) ? ["مالک نتیجه و تعهد اجرایی", values.goalOwnerScope || "انتخاب نشده", "شاهدِ اختیار یا وابستگی، مسئول، موعد و سنجه", values.goalOwnerEvidence || "ثبت نشده", ""] : []),
          ...(record.ref === "6.1" && (values.goalCommitment || values.goalCommitmentEvidence) ? ["طرف تعهد تحویل", values.goalCommitment || "انتخاب نشده", "گیرنده، شرط تحویل، صاحب اختیار و موعد بازبینی", values.goalCommitmentEvidence || "ثبت نشده", ""] : []),
          ...(record.ref === "6.2" && (values.feedbackCredibilityDecision || values.feedbackCredibilityEvidence) ? ["مرز بازخورد و ارزیابی", values.feedbackCredibilityDecision || "انتخاب نشده", "شاهد دسترسی، مشاهدهٔ مستقیم و سنجهٔ بازبینی", values.feedbackCredibilityEvidence || "ثبت نشده", ""] : []),
          ...(record.ref === "6.2" && (values.feedbackAppDecision || values.feedbackAppEvidence) ? ["مرز اپ تشویق و تصمیم ارتقا", values.feedbackAppDecision || "انتخاب نشده", "شاهد مستقل کیفیت، مسئول، موعد و سنجه", values.feedbackAppEvidence || "ثبت نشده", ""] : []),
          ...(record.ref === "9.3" && (values.taskCertaintyPay || values.taskCertaintyEvidence) ? ["قطعیت کار و انتخاب پاداش", values.taskCertaintyPay || "انتخاب نشده", "دلیل، شاهد، مسئول و موعد", values.taskCertaintyEvidence || "ثبت نشده", ""] : []),
          ...(record.ref === "10.3" && values.retentionFirstStep ? ["اقدام اول در نگهداشت", values.retentionFirstStep, ""] : []),
          ...(record.ref === "13.2" && values.transformationEntry ? ["نقطهٔ شروع تغییر", values.transformationEntry, ""] : []),
          ...(record.ref === "12.1" && (values.changeSphereChoice || values.changeSphereEvidence) ? ["مسیر تغییر و گذار", values.changeSphereChoice || "انتخاب نشده", "شاهد تغییر اختیار و پیگیری", values.changeSphereEvidence || "ثبت نشده", ""] : []),
          ...(record.ref === "12.3" && values.changeFirstStep ? ["قدم اول در طراحی تغییر", values.changeFirstStep, ""] : []),
          "مسئول و موعد", values.owner, "", "خط مبنا، هدف و سنجه", values.metric, "");
        if (project) {
          const anchor = values.anchor;
          if (!anchor) lines.push("پیوند راهبردی: کاربرگ مستقل یا ثبت قدیمی", "");
          else {
            const updated = latestBrief?.revision === anchor.revision && !latestBrief.stale;
            lines.push(
              "مبنای زمان ثبت: " + anchor.status + (updated ? "" : " · نیازمند تطبیق با مبنای فعلی"),
              "چالش: " + anchor.challenge, "نقش: " + anchor.role, "زمینه: " + anchor.contextImpact,
              "جهت: " + anchor.direction, "گزینهٔ جایگزین: " + anchor.alternative, "");
          }
        }
      }
      if (!Object.keys(reportEntries).length && !latestBrief && !project?.roles().length) {
        status.textContent = "ابتدا دست‌کم یک کاربرگ را ذخیره کنید.";
        return;
      }
      const resource = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" }));
      const download = link("", resource);
      download.download = "Trost-HR-Strategy-Workbook.md";
      download.click();
      setTimeout(() => URL.revokeObjectURL(resource), 1000);
    });
    form.addEventListener("submit", event => {
      event.preventDefault();
      const entry = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, String(value).trim()]));
      const invalid = fields.find(([, key]) => !entry[key]);
      if (invalid) {
        const field = form.elements[invalid[1]];
        field.setCustomValidity("این قسمت را تکمیل کنید.");
        field.reportValidity();
        return;
      }
      if (project) {
        const active = project.readBrief();
        const activeBaseline = baseline && !baseline.stale && active && !active.stale && active.revision === baseline.revision;
        if (activeBaseline && (!reconnect || reconnect.checked)) {
          entry.anchor = {
            revision: baseline.revision, status: baseline.status,
            role: baseline.role?.title || "", challenge: baseline.inputs.challenge,
            contextImpact: baseline.inputs.contextImpact, direction: baseline.inputs.direction,
            alternative: baseline.inputs.alternative,
          };
        } else if (current.anchor) {
          entry.anchor = current.anchor;
        }
      }
      const persisted = saveEntry(unit.ref, entry);
      if (persisted) current = entry;
      status.textContent = persisted
        ? (entry.anchor ? "کاربرگ با مبنای ثبت‌شده در این پرونده ذخیره شد." : "کاربرگ در این مرورگر ذخیره شد.")
        : "امکان ذخیره در این مرورگر فراهم نیست.";
    });
    form.addEventListener("input", event => {
      event.target.setCustomValidity?.("");
      status.textContent = "";
    });
    form.append(hint, actions, status);
    area.append(form);
    return area;
  }
}
