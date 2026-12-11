"use strict";

(() => {
  if (document.body.dataset.book !== "trost") return;

  const byId = id => document.getElementById(id);
  const number = new Intl.NumberFormat("fa-IR");
  const source = "https://armintrost.de/wp-content/uploads/2021/01/HUMAN-RESOURCES-STRATEGIES.pdf";
  const captions = {
    13: "دو سپهر و لایه‌های نهادینه‌شدن سازمان",
    14: "مثلث HR؛ استخدام و پرداخت، کنترل مرکزی و توانمندسازی",
    15: "ارتباط راهبرد کسب‌وکار، زمینه و تصمیم‌های HR",
    18: "نمونه‌هایی از چالش‌های راهبردی مرتبط با افراد",
    20: "چهار سطح تصمیم در توسعهٔ استراتژی HR",
    21: "دو جهت‌گیری در راهبرد برند کارفرما",
    23: "نقش‌های کلیدی و گلوگاهی در ماتریس سه‌بُعدی",
    24: "رابطهٔ عملکرد و ارزش افزوده در نقش کلیدی و سایر نقش‌ها",
    28: "دوازده بُعد زمینهٔ ساختاری و فرهنگی در چهار حوزه",
    33: "قطعیت فرایند، قطعیت نتیجه و اندازهٔ کار",
    36: "چهار نقش رهبری و جایگاه آنها نسبت به تیم",
    39: "جهت تعهد فرد و تیم در روابط عمودی و افقی",
    40: "علائم تشخیص زمینهٔ سازمان؛ بخش اول",
    41: "علائم تشخیص زمینهٔ سازمان؛ بخش دوم",
    44: "نقش‌های هدف جذب بر حسب اهمیت، دسترسی و حجم نیاز",
    45: "چهار سناریوی متفاوت جذب",
    46: "نمونهٔ راهبرد جذب و انتخاب سازوکار برای هر سناریو",
    47: "ارزش پیشنهادی کارفرما و گروه هدف",
    93: "تفاوت بازخورد، تحسین و قضاوت",
    141: "یادگیری چابک در جریان کار",
    195: "چهار گونهٔ مسیر شغلی کارشناسی",
    205: "بازه‌های حقوقی پهن",
    233: "قاعده‌گذاری دربارهٔ انعطاف شرایط کار",
    247: "دو نگاه به نگهداشت نیروی انسانی"
  };

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function slideFigure(page) {
    const figure = element("figure", "", "tr-slide-card");
    const picture = new Image(1440, 1019);
    picture.src = "trost-slides/" + page + ".svg";
    picture.alt = captions[page];
    picture.loading = "lazy";
    picture.decoding = "async";
    const fullSize = element("a");
    fullSize.href = picture.src;
    fullSize.target = "_blank";
    fullSize.rel = "noopener";
    fullSize.setAttribute("aria-label", "نمای بزرگ اسلاید " + number.format(page) + "، " + captions[page]);
    fullSize.append(picture);

    const caption = element("figcaption");
    const original = element("a", "اسلاید " + number.format(page) + " در PDF اصلی");
    original.href = source + "#page=" + page;
    original.target = "_blank";
    original.rel = "noopener";
    caption.append(element("strong", captions[page]), element("small", "آرمین تروست · دانشگاه فورت‌وانگن"), original);
    figure.append(fullSize, caption);
    return figure;
  }

  function showFigures(host, pages, label = "تصاویر تکمیلی این بخش") {
    host.replaceChildren();
    if (!pages.length) return;
    host.append(slideFigure(pages[0]));
    if (pages.length === 1) return;
    const more = element("details", "", "tr-more-slides");
    more.append(element("summary", label + " (" + number.format(pages.length - 1) + ")"));
    for (const page of pages.slice(1)) more.append(slideFigure(page));
    host.append(more);
  }

  const track = document.body.dataset.track;
  byId(track === "learn" ? "trost-learn-link" : "trost-org-link").setAttribute("aria-current", "page");
  if (new URLSearchParams(location.search).has("chapter")) return;
  if (track === "organization") {
    const modules = {
      balance: [13, 14], context: [28, 33, 36, 39, 40, 41],
      talent: [45, 44, 46], feedback: [93], learning: [141],
      career: [195], pay: [205], retention: [247, 233]
    };
    for (const host of document.querySelectorAll("[data-trost-slides]")) {
      showFigures(host, host.dataset.trostSlides.split(" ").map(Number));
    }
    const display = key => showFigures(byId("tr-practice-figures"), modules[key] || []);
    byId("exercise").addEventListener("trost:module", event => display(event.detail));
    display(byId("module").value);
    return;
  }

  const lessons = [
    {
      id: "hemispheres", title: "دو سپهر و مثلث HR", slides: [13, 14],
      story: "فراز پایش خدمات پایش تجهیزات صنعتی ارائه می‌کند. در کار با تجهیزات پرخطر، دستور کار مشخص است و سرپرست تأیید نهایی را می‌دهد. تیم توسعهٔ حسگر مسئله‌های تازه را در چرخه‌های دو هفته‌ای حل می‌کند و مستقیماً از مشتری بازخورد می‌گیرد.",
      question: "برای شروع تحلیل تروست، چارچوب مناسب کدام است؟",
      options: ["هر دو بخش را قاعده‌مندتر کنیم، چون شرکت رشد کرده است.", "نهادینه‌شدن و توزیع مسئولیت را جدا بسنجیم و زمینهٔ هر بخش را تحلیل کنیم.", "شرکت سه سپهر دارد. یکی از آن‌ها استخدام و پرداخت است."],
      answer: 1,
      reasoning: "برای هر یک از دو بخش مشخص کنید مسئولیت تصمیم کجاست و یک شاهد از کیس بیاورید.",
      rubric: "برای عملیات به تأیید سرپرست و برای توسعه به چرخهٔ کوتاه یا بازخورد مستقیم مشتری ارجاع داده باشید.",
      feedback: "سپهرها با محل اختیار و مسئولیت تفاوت دارند. نهادینه‌شدن مسیر دیگری در شکل است. استخدام و پرداخت یکی از رأس‌های مثلث HR است. در این کیس، ثبات در عملیات پرخطر و اختیار در توسعهٔ حسگر می‌توانند در یک شرکت هم‌زمان باشند."
    },
    {
      id: "strategy", title: "راهبرد کسب‌وکار", slides: [15],
      story: "وعدهٔ فراز پایش کاهش توقف ناخواستهٔ خطوط مشتری است. رقیبان هم خدمات پایش دارند. فراز پایش می‌خواهد با تشخیص سریع‌تر خرابی و واکنش دقیق‌تر از آن‌ها متمایز شود. مشتری جدید، ظرفیت پایش بیشتری می‌خواهد.",
      question: "کدام صورت‌بندی برای ورود به بحث HR مبنای بهتری فراهم می‌کند؟",
      options: ["وعده کاهش توقف است، تمایز سرعت و دقت تشخیص است و چالش، حفظ آن تمایز در مقیاس بزرگ‌تر است.", "تمایز شرکت تدوین برنامهٔ جانشینی و استفاده از نرم‌افزار جذب است.", "وعدهٔ شرکت افزایش تعداد حسگرهاست و چالش آن اجرای یک دورهٔ آموزشی است."],
      answer: 0,
      reasoning: "توضیح دهید کدام بخش از راهبرد شرکت به تصمیم دربارهٔ نقش‌های انسانی جهت می‌دهد.",
      rubric: "سرعت و دقت تشخیص را به ارزش مشتری وصل کرده باشید و توضیح داده باشید کدام توان انسانی از تمایز پشتیبانی می‌کند.",
      feedback: "وعدهٔ مشتری، وجه تمایز و چالش کسب‌وکار سه پرسش متفاوت‌اند. با این سه پاسخ می‌توان بررسی کرد کدام نقش‌ها یا چالش‌های انسانی روی نتیجهٔ مشتری اثر تعیین‌کننده دارند."
    },
    {
      id: "roles", title: "نقش کلیدی و گلوگاهی", slides: [23, 24],
      story: "فراز پایش در سال آینده دو مهندس الگوریتم نیاز دارد. تخصص کمیاب است و کار ممتاز آن‌ها زمان تشخیص خرابی را به‌شدت کاهش می‌دهد. هم‌زمان به ۲۰ تکنسین کالیبراسیون نیاز دارد. بازار این تکنسین‌ها محدود است و استاندارد کار روشن است. عملکرد بالاتر از استاندارد در نقش دوم اثر افزودهٔ اندکی بر تمایز شرکت دارد.",
      question: "با شواهد فعلی، این دو نقش را چگونه دسته‌بندی می‌کنید؟",
      options: ["هر دو نقش گلوگاهی‌اند، زیرا هر دو در بازار کمیاب‌اند.", "تکنسین نقش کلیدی است، زیرا تعداد بیشتری لازم است.", "مهندس الگوریتم نقش کلیدی و تکنسین کالیبراسیون نقش گلوگاهی است."],
      answer: 2,
      reasoning: "برای هر نقش، اهمیت راهبردی، دسترسی در بازار و حجم نیاز را جداگانه توضیح دهید.",
      rubric: "در مورد مهندس، اثر عملکرد ممتاز و حجم کم را آورده باشید و دربارهٔ تکنسین، کمبود عرضه و نیاز بالا را کنار هم نشان داده باشید.",
      feedback: "کمیابی به‌تنهایی گلوگاه را ثابت نمی‌کند. اثر نامتناسب عملکرد بر تمایز، مهندس را کلیدی می‌کند. کمبود عرضه همراه با نیاز بالا، تکنسین را گلوگاهی می‌کند. اندازهٔ حباب در نمودار بیانگر حجم نیاز است."
    },
    {
      id: "challenge", title: "چالش انسانی", slides: [18],
      story: "تأمین‌نشدن تکنسین‌های کالیبراسیون، فعال‌سازی تجهیزات مشتری جدید را عقب می‌اندازد. مدیر عملیات پیشنهاد کرده بود بودجهٔ آگهی‌های استخدام را دو برابر کند.",
      question: "کدام جمله خودِ چالش انسانی را به نتیجهٔ کسب‌وکار وصل می‌کند؟",
      options: ["بودجهٔ انتشار آگهی را بیشتر کنیم.", "تا موعد شروع قرارداد، تعداد تکنسین‌های آمادهٔ کار برای پوشش کالیبراسیون کافی نیست.", "یک نرم‌افزار جدید جذب نصب کنیم."],
      answer: 1,
      reasoning: "بنویسید با چه شاهدی می‌فهمید این چالش واقعاً تحویل را تهدید می‌کند.",
      rubric: "احتیاج به نیروی آماده، زمان شروع قرارداد و اثر کمبود بر راه‌اندازی تجهیزات را به هم وصل کرده باشید.",
      feedback: "یک چالش انسانی می‌گوید چه توان یا ظرفیتی کم است و کدام نتیجه به خطر می‌افتد. افزایش بودجه یا نصب ابزار، گزینه‌ای برای پاسخ دادن به آن چالش است."
    },
    {
      id: "context", title: "زمینهٔ سازمان و رهبری", slides: [28, 33, 36, 39, 40, 41],
      story: "مدیر توسعه اکنون همهٔ تغییرهای الگوریتم را شخصاً تأیید می‌کند. متخصصان تیم علت خطاها را زودتر تشخیص می‌دهند و مشتری هر دو هفته بازخورد می‌دهد. در کالیبراسیون پرخطر هنوز ثبت و کنترل رسمی الزامی است.",
      question: "کدام انتخاب، یک وضعیت مطلوب قابل دفاع برای توسعه را بیان می‌کند؟",
      options: ["همهٔ فرایندهای شرکت را با یک قاعدهٔ کاملاً غیرمتمرکز اداره کنیم.", "به تیم توسعه اختیار آزمایش در محدودهٔ توافق‌شده بدهیم و رهبر نقش توانمندساز داشته باشد.", "چون وضع فعلی متمرکز است، در هر دو بخش باید همان وضعیت را حفظ کنیم."],
      answer: 1,
      reasoning: "برای دو بُعد از جدول زمینه، وضع فعلی، وضع مطلوب و یک شاهد را مشخص کنید.",
      rubric: "برای هر بُعد نام آن، وضعیت فعلی، وضعیت مطلوب و یک شاهد مستقل از قضاوت خود را نوشته باشید.",
      feedback: "قطعیت کار، محل تخصص و ریتم بازخورد برای دو بخش متفاوت است. انتخاب دربارهٔ اختیار تیم باید به این شواهد وصل شود. بررسی چارچوب ۱۲بُعدی می‌تواند برای هر واحد به نتیجهٔ متفاوتی برسد."
    },
    {
      id: "alignment", title: "موضوع و جهت راهبردی", slides: [20, 21],
      story: "کمبود تکنسین به اولویت تبدیل شده است. عملیات می‌تواند با مراکز فنی همکاری کند و HR می‌تواند برای همان نقش، ظرفیت یک تیم جذب متمرکز را افزایش دهد.",
      question: "در سطح سوم تروست، کدام تصمیم را باید روشن کرد؟",
      options: ["کدام‌یک از دو رویکرد، جذب شبکه‌ای با مشارکت عملیات یا جذب متمرکز HR، با مسئله و زمینه تناسب بیشتری دارد؟", "آیا شرکت اصولاً نیروی انسانی جذب می‌کند؟", "فرم درخواست استخدام چند فیلد داشته باشد؟"],
      answer: 0,
      reasoning: "دو جهت قابل دفاع بنویسید و برای انتخاب یکی به یک ویژگی Context استناد کنید.",
      rubric: "هر دو گزینه واقعی باشند و دلیل انتخاب با شواهد کیس، مانند شبکهٔ عملیات یا ظرفیت هماهنگی HR، ارتباط داشته باشد.",
      feedback: "انتخاب موضوع راهبردی از دل چالش می‌آید. سطح سوم مشخص می‌کند شرکت با چه جهت‌گیری‌ای آن موضوع را پیش می‌برد. طراحی فرم و اجرای فرایند در سطح چهارم می‌آید."
    },
    {
      id: "acquisition", title: "طراحی اجرا و ورود به جذب", slides: [45, 44, 46, 47],
      story: "برای استخدام ۲۰ تکنسین، آگهی‌های عمومی ماه گذشته داوطلب کافی نداشت. تیم عملیات با چند مرکز فنی رابطه دارد و می‌تواند در شناسایی و ارزیابی داوطلبان مشارکت کند.",
      question: "کدام انتخاب، یک جهت‌گیری سطح سوم برای این نقش بیان می‌کند؟",
      options: ["راهبرد ما جذب، توسعه و نگهداشت افراد شایسته است.", "فرم استخدام را به سامانهٔ منابع انسانی اضافه می‌کنیم.", "برای جذب انبوه دشوار تکنسین، با مشارکت عملیات شبکهٔ داوطلبان هدف را پیش از بازشدن موقعیت‌ها توسعه می‌دهیم."],
      answer: 2,
      reasoning: "یک گزینهٔ جایگزین واقعی بنویسید و بگویید چه شواهدی می‌تواند انتخاب شما را تغییر دهد.",
      rubric: "یک جایگزین عملی مثل جذب مبتنی بر آگهی یا افزایش عرضه از مسیر آموزش و یک شرط مشخص برای تغییر تصمیم نوشته باشید.",
      feedback: "جذب نیرو یک حوزهٔ عمومی است. تأمین نقش گلوگاهی موضوع منتخب است و انتخاب جذب فعال شبکه‌ای جهت راهبردی است. فرم، کانال، ظرفیت و سنجه به طراحی اجرا تعلق دارند."
    }
  ];

  const storageKey = "hb-trost-learning-faraz-v1";
  let attempts = {};
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
    for (const lesson of lessons) {
      const item = saved?.[lesson.id];
      if (Number.isInteger(item?.choice) && lesson.options[item.choice] && typeof item.reason === "string") {
        attempts[lesson.id] = { choice: item.choice, reason: item.reason.slice(0, 650) };
      }
    }
  } catch {
    // The case remains available when the browser blocks storage.
  }

  function progress() {
    const checked = Object.keys(attempts).length;
    for (const button of buttons) button.dataset.checked = String(Object.hasOwn(attempts, button.dataset.lesson));
    byId("tr-progress").textContent = checked === lessons.length
      ? "هر هفت تصمیم را بررسی کردید. برای بازبینی استدلال‌ها می‌توانید به هر مرحله برگردید."
      : number.format(checked) + " از " + number.format(lessons.length) + " تصمیم بررسی شده";
  }

  const nav = byId("tr-lesson-nav");
  const host = byId("tr-lesson");
  const headingId = "tr-lesson-heading";
  const buttons = lessons.map((lesson, index) => {
    const button = element("button");
    button.append(element("span", number.format(index), "tr-step-number"), element("strong", lesson.title));
    button.dataset.lesson = lesson.id;
    button.type = "button";
    button.addEventListener("click", () => render(index, true));
    return button;
  });
  nav.replaceChildren(...buttons);

  function render(index, focus) {
    const lesson = lessons[index];
    const previous = attempts[lesson.id];
    for (const [position, button] of buttons.entries()) {
      if (position === index) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
    }

    const heading = element("h3", lesson.title);
    heading.id = headingId;
    heading.tabIndex = -1;
    const figures = element("details", "", "tr-lesson-figures");
    const figureContent = element("div");
    figures.append(element("summary", "اسلایدهای این گام (" + number.format(lesson.slides.length) + ")"), figureContent);
    showFigures(figureContent, lesson.slides);
    const form = element("form", "", "tr-case-form");
    const group = element("fieldset");
    group.append(element("legend", lesson.question));
    for (const [optionIndex, option] of lesson.options.entries()) {
      const label = element("label", "", "tr-case-option");
      const radio = element("input");
      radio.type = "radio";
      radio.name = "choice";
      radio.value = optionIndex;
      radio.required = true;
      radio.checked = previous?.choice === optionIndex;
      label.append(radio, element("span", option));
      group.append(label);
    }
    const reasonLabel = element("label", lesson.reasoning);
    const reason = element("textarea");
    reason.rows = 3;
    reason.name = "reason";
    reason.maxLength = 650;
    reason.required = true;
    reason.value = previous?.reason || "";
    reason.addEventListener("input", () => reason.setCustomValidity(""));
    reasonLabel.append(reason);

    const actions = element("div", "", "actions");
    const check = element("button", "بررسی تصمیم", "primary");
    check.type = "submit";
    actions.append(check);
    if (index > 0) {
      const previousStep = element("button", "گام قبل");
      previousStep.type = "button";
      previousStep.addEventListener("click", () => render(index - 1, true));
      actions.append(previousStep);
    }
    const next = element("button", index + 1 === lessons.length ? "مرور از گام اول" : "مرحلهٔ بعد");
    next.type = "button";
    next.hidden = !previous;
    next.addEventListener("click", () => render((index + 1) % lessons.length, true));
    actions.append(next);
    if (lesson.id === "acquisition") {
      const continueLink = element("a", "ادامه در فصل جذب و انتخاب");
      continueLink.href = "?book=trost&track=learn&chapter=5";
      actions.append(continueLink);
    }
    const feedback = element("div", "", "tr-case-feedback");
    feedback.tabIndex = -1;
    feedback.hidden = true;

    function feedbackFor(attempt) {
      const right = attempt.choice === lesson.answer;
      feedback.replaceChildren(
        element("strong", right ? "انتخاب با شواهد کیس سازگار است" : "انتخاب را با این شواهد دوباره بسنجید"),
        element("p", lesson.feedback),
        element("small", "معیار خودارزیابی استدلال: " + lesson.rubric)
      );
      feedback.hidden = false;
    }

    form.addEventListener("submit", event => {
      event.preventDefault();
      const choice = Number(new FormData(form).get("choice"));
      const rationale = reason.value.trim();
      if (!rationale) {
        reason.setCustomValidity("استدلال کوتاه خود را بنویسید.");
        reason.reportValidity();
        return;
      }
      attempts[lesson.id] = { choice, reason: rationale };
      try {
        localStorage.setItem(storageKey, JSON.stringify(attempts));
      } catch {
        // Feedback and navigation also work without browser storage.
      }
      feedbackFor(attempts[lesson.id]);
      progress();
      next.hidden = false;
      feedback.focus();
    });
    form.append(group, reasonLabel, actions, feedback);
    if (previous) feedbackFor(previous);
    host.replaceChildren(heading, element("p", lesson.story, "tr-case-story"), figures, form);
    if (focus) {
      heading.focus({ preventScroll: true });
      heading.scrollIntoView({ block: "start" });
    }
  }

  progress();
  const firstUnchecked = lessons.findIndex(lesson => !attempts[lesson.id]);
  render(Math.max(0, firstUnchecked), false);
})();
