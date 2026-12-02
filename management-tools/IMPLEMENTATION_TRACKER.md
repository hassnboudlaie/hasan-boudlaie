# HB Management Toolkit — Implementation Tracker

## وضعیت اجرا

| وضعیت | تعداد |
|---|---:|
| میز کار جدید، آزموده‌شده در Chromium | ۶۵ |
| نسخه اجرایی پیشین | ۱۲ |
| نسخه اختصاصی پیشین | ۸ |
| عنوان بدون مسیر اجرایی | ۰ |

۶۵ میز کار جدید: ۱۹۵ مثال، آزمون موبایل ۳۹۰ پیکسل، تحلیل، ذخیره و بازیابی، ثبت اقدام، ثبت سابقه و خروجی CSV و JSON. چاپ PDF برای یک نمونه مالی و ثبت ارقام فارسی، شاخه تطبیقی GROW، پاسخ چندانتخابی، بازیابی JSON و بازبینی خلاصه هم آزمون جدا داشتند.

آزمون انتشار برای ۸۰ نشانی متمایز مربوط به ۸۵ عنوان، پاسخ HTTP 200 را تأیید کرد. وب‌سایت و HB Hub به همان Catalog پیوند دارند. نمونه آموزشی و CSV در بودجه تبلیغات و بازسازی جداگانه اجرا شدند. آزمون‌های موجود OKR عمومی، TRM، بوم کسب‌وکار (۱۵ مورد) و استودیوی کسب‌وکار کوچک (۱۸ مورد) گذشتند. مدل عددی امکان‌سنجی، NPV و بازگشت سرمایه و گزارش KPI نیز با داده نمونه بررسی شدند.

## موارد باز

- بررسی کامل گردش‌کار داخلی نسخه‌های اختصاصی و موارد آزمون‌نشده در نسخه‌های پیشین. آزمون قدیمی دایرکتوری HB Hub با دسته‌بندی نسخه پیش از بازطراحی نوشته شده و روی نسخه پایه نیز رد می‌شود.
- ذخیره چنددستگاهی، دسترسی‌های سازمانی و اشتراک کنترل‌شده برای موتور عمومی؛ پروژه‌ها محلی و تبادل گزارش با فایل است.
- بنچمارک‌های محلی و صنعتی نیازمند منبع معتبر برای هر ابزار هستند. راهنمای میز کار قاعده‌محور است و ارسال داده‌های پروژه به سرویس بیرونی ندارد.

## پیوند و وضعیت هر ابزار

### راهبرد و اجرای استراتژی

| ابزار | وضعیت | پیوند |
|---|---|---|
| سه افق مک‌کینزی / Three Horizons | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=strategy-1) |
| پنج نیروی پورتر / Porter's Five Forces | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=strategy-2) |
| مدل 3C / 3C | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=strategy-3) |
| ماتریس GE–McKinsey / GE–McKinsey Matrix | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=strategy-4) |
| عملیات جاری و تحول / Run & Change | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=strategy-5) |
| ماتریس رشد–سهم / BCG Matrix | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=strategy-6) |
| ماتریس فرصت / Opportunity Matrix | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=strategy-7) |
| هفت درجه رشد / Seven Degrees of Growth | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=strategy-8) |
| فرایند مدیریت استراتژیک / Strategy Process | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=strategy-9) |
| ماتریس آنسوف / Ansoff Matrix | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=strategy-10) |
| ماتریس ریسک / Risk Matrix | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=strategy-11) |
| برنامه‌ریزی استراتژیک / Strategic Planning | نسخه اختصاصی · QA کامل باز | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/strategy-review/) |
| نقشه راه استراتژیک / Strategy Roadmap | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=strategy-13) |
| هرم استراتژی / Strategy Pyramid | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=strategy-14) |
| تحلیل SWOT / SWOT | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=strategy-15) |
| نبردهای بردنی / Must-Win Battles | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=strategy-16) |
| تحلیل محیط کلان / PESTEL | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=strategy-17) |
| اهداف و نتایج کلیدی / OKR | نسخه پیشین · QA کامل باز | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/okr-service/index.html) |
| داشبورد مدیریتی و شاخص‌های کلیدی عملکرد / Management Dashboard / KPI Studio | نسخه پیشین · QA کامل باز | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/kpi-dashboard/) |
| نقشه استراتژی / Strategy Map | نسخه اختصاصی · QA کامل باز | [بازکردن](https://hassnboudlaie.github.io/behparvar-leadership-lab/okr/) |
| هویت و انتخاب راهبردی / Strategic Identity & Choices | نسخه اختصاصی · QA کامل باز | [بازکردن](https://hassnboudlaie.github.io/behparvar-leadership-lab/okr/) |
| مرور عملکرد کسب‌وکار / Business Review | نسخه اختصاصی · QA کامل باز | [بازکردن](https://hassnboudlaie.github.io/behparvar-leadership-lab/okr/) |
| ۱۰۰ سؤال کلیدی مدیرعامل / 100 Questions for the CEO | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=ceo-100-questions) |
| چهار صدای کلیدی مدیریت / Four Golden Voices of Management (VOB / VOC / VOE / VOP) | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=four-golden-voices) |

### توسعه کسب‌وکار و کارآفرینی

| ابزار | وضعیت | پیوند |
|---|---|---|
| اعتبارسنجی نیاز بازار / Problem Validation | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=growth-1) |
| کارهای مورد انتظار مشتری / Jobs to Be Done (JTBD) | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=growth-2) |
| تناسب زبان با بازار / Language–Market Fit | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=growth-3) |
| حلقه رشد / Growth Loop | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=growth-4) |
| اهرم‌های رشد / Growth Levers | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=growth-5) |
| اندازه بازار / TAM / SAM / SOM | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=growth-6) |
| ارزش پیشنهادی / Value Proposition | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=growth-7) |
| بوم مدل کسب‌وکار / Business Model Canvas | نسخه پیشین · QA کامل باز | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/business-model-canvas/studio.html) |
| مطالعه امکان‌سنجی / Feasibility Study (FS) | نسخه پیشین · QA کامل باز | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/business-model-canvas/fs.html) |
| راه‌اندازی کسب‌وکار / Small Business Studio | نسخه پیشین · QA کامل باز | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/small-business/) |

### بازاریابی، فروش و تجربه مشتری

| ابزار | وضعیت | پیوند |
|---|---|---|
| آمیخته بازاریابی هفت‌گانه / 7P Marketing Mix | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=marketing-1) |
| بخش‌بندی مشتریان / Customer Segmentation | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=marketing-2) |
| مدل AIDA / AIDA | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=marketing-3) |
| قیف تبدیل فروش / Conversion Funnel | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=marketing-4) |
| نقشه محتوای چرخه مشتری / Customer Lifecycle Content Map | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=marketing-5) |
| چارچوب RACE / Smart Insights RACE | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=marketing-6) |
| بودجه تبلیغات / Advertising Budget & ROMI | نسخه پیشین · QA کامل باز | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/advertising-budget/) |
| بازده تبلیغات / ROAS / ROMI | نسخه پیشین · QA کامل باز | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/advertising-budget/) |
| تجربه مشتری / Customer Experience | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=marketing-9) |

### برندینگ و داستان‌گویی

| ابزار | وضعیت | پیوند |
|---|---|---|
| سفر قهرمان / Hero's Journey | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=brand-1) |
| دایره طلایی / Golden Circle | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=brand-2) |
| چه شد، چرا مهم است، حالا چه؟ / What? So What? Now What? | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=brand-3) |
| هرم فرایتگ / Freytag's Pyramid | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=brand-4) |
| داستان مبدأ / Origin Story | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=brand-5) |
| الگوی پیکسار / Pixar Story Spine | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=brand-6) |
| گاو بنفش / Purple Cow | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=brand-7) |
| روش STAR / STAR | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=brand-8) |
| چارچوب SCQA / SCQA | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=brand-9) |
| چارچوب ABT / And–But–Therefore | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=brand-10) |
| ساختار سه‌پرده‌ای / Three-Act Structure | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=brand-11) |
| توالی انگیزشی مونرو / Monroe's Motivated Sequence | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=brand-12) |

### مذاکره و ارتباطات

| ابزار | وضعیت | پیوند |
|---|---|---|
| چارچوب IFORSAWIT / IFORSAWIT | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=negotiation-1) |
| تکنیک‌های کریس واس / Chris Voss Techniques | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=negotiation-2) |
| مذاکره اصولی هاروارد / Principled Negotiation | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=negotiation-3) |
| بهترین گزینه جایگزین توافق / BATNA | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=negotiation-4) |
| محدوده توافق ممکن / ZOPA | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=negotiation-5) |

### مالی و سرمایه‌گذاری

| ابزار | وضعیت | پیوند |
|---|---|---|
| ارزیابی سرمایه‌گذاری بازسازی / Renovation Investment | نسخه پیشین · QA کامل باز | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/renovation-budget/) |
| بازگشت سرمایه و دوره بازگشت / ROI & Payback | نسخه پیشین · QA کامل باز | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/renovation-budget/) |
| ارزش فعلی خالص و نرخ بازده داخلی / NPV & IRR | نسخه پیشین · QA کامل باز | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/renovation-budget/) |
| نقطه سربه‌سر / Break-even Analysis | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=finance-4) |
| بودجه‌بندی و تحلیل انحراف / Budget Variance | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=finance-5) |

### منابع انسانی و توسعه سازمانی

| ابزار | وضعیت | پیوند |
|---|---|---|
| مدل 7S مک‌کینزی / McKinsey 7S | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=people-1) |
| آمادگی قابلیت‌ها / Capability Readiness | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=people-2) |
| نیازسنجی خدمات منابع انسانی / HR Needs Assessment | نسخه اختصاصی · QA کامل باز | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/nekoufekr-hr/) |
| نیازسنجی سامانه آموزش / L&D System Discovery | نسخه اختصاصی · QA کامل باز | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/alborz-training-system-discovery/) |
| مصاحبه شایستگی‌محور / Competency-based Interview | نسخه اختصاصی · QA کامل باز | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/ceo-office-interview/) |
| مدیریت روابط با استعداد / Talent Relationship Management | نسخه پیشین · QA کامل باز | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/trm-workspace/) |
| ارزیابی فرهنگ سازمانی / Organizational Culture | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=people-7) |
| ارزیابی عملکرد / Performance Review | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=people-8) |

### رهبری، کوچینگ و توسعه فردی

| ابزار | وضعیت | پیوند |
|---|---|---|
| نه الگوی ذهنی مدیران اثربخش / Managerial Mindsets | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=leadership-1) |
| مدل کوچینگ GROW / GROW | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=leadership-2) |
| برنامه توسعه فردی / Individual Development Plan (IDP) | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=leadership-3) |
| بازخورد توسعه‌ای / Developmental Feedback | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=leadership-4) |
| توسعه تیم / Team Development | نسخه اختصاصی · QA کامل باز | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/oman-mr-team-development/) |
| قطب‌نمای مسیر شغلی / Career Compass | نسخه پیشین · QA کامل باز | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/career-compass/) |

### عملیات، بهره‌وری و تصمیم‌گیری

| ابزار | وضعیت | پیوند |
|---|---|---|
| نظریه محدودیت‌ها / Theory of Constraints (TOC) | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=operations-1) |
| تحلیل ریشه‌ای مسئله / Root Cause Analysis / 5 Whys | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=operations-2) |
| ماتریس تصمیم‌گیری / Weighted Decision Matrix | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=operations-3) |
| چرخه بهبود مستمر / PDCA | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=operations-4) |
| تحلیل بهره‌وری / Productivity Analysis | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=operations-5) |
| ارزیابی فرایند بر اساس مدل 9M / 9M Process Assessment | میز کار v1.2 · آزمون Chromium | [بازکردن](https://hassnboudlaie.github.io/hasan-boudlaie/management-tools/workbench/?tool=9m-process-assessment) |
