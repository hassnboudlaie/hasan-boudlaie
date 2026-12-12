(() => {
  const panel = document.getElementById("talent-catalog");
  if (!panel) return;
  const domains = [
  {
    "id": "executing",
    "fa": "اجرا",
    "en": "Executing",
    "description": "کارها را چگونه به نتیجه می‌رسانیم؟",
    "source": "https://www.gallup.com/cliftonstrengths/en/252086/executing-domain.aspx",
    "themes": [
      {
        "id": "achiever",
        "en": "Achiever",
        "fa": "دستاوردجویی",
        "description": "برای جلو بردن کار انرژی و پشتکار دارد و از به‌نتیجه‌رساندن کارهای روزانه رضایت می‌گیرد.",
        "example": "کارشناس ارسال در چند شیفت، حتی وقتی سرپرست پیگیری نمی‌کند، خودش پرونده‌ای نیمه‌تمام را تا تأیید تحویل پیش می‌برد و از بستن کار رضایت می‌گیرد. اضافه‌کاری اجباری یا تعداد بالای پرونده‌ها به‌تنهایی نشانهٔ این مضمون نیست."
      },
      {
        "id": "arranger",
        "en": "Arranger",
        "fa": "هماهنگ‌سازی منابع",
        "description": "آدم‌ها، زمان و امکانات را با هم جور می‌کند. وقتی شرایط عوض می‌شود، ترکیب را عوض می‌کند تا کار بهتر پیش برود.",
        "example": "در یک نانوایی زنجیره‌ای، فرِ یک شعبه از کار می‌افتد. سرپرست بخشی از پخت را به شعبهٔ نزدیک می‌سپارد و زمان بسته‌بندی و توزیع را هم‌زمان تنظیم می‌کند، بی‌آنکه کنترل کیفیت حذف شود. صرفاً اجرای جدول ثابت شیفت‌ها نشانهٔ این مضمون نیست."
      },
      {
        "id": "belief",
        "en": "Belief",
        "fa": "پایبندی به ارزش‌ها",
        "description": "چند ارزش پایدار به کارش معنا می‌دهند و وقتی انتخاب سخت می‌شود، جهت تصمیمش را روشن می‌کنند. این ارزش‌ها برای همه یکسان نیستند.",
        "example": "مدیر یک فروشگاه که اطلاع‌رسانی صادقانه به مشتری برایش اصل است، حتی زیر فشار فروش، شرایط مرجوعی را پیش از خرید روشن می‌گوید و همین رویه را در موقعیت‌های مشابه حفظ می‌کند. اجرای یک‌بارهٔ بخشنامه، به‌تنهایی شاهد این مضمون نیست."
      },
      {
        "id": "consistency",
        "en": "Consistency",
        "fa": "یکسانی معیارها",
        "description": "برای رفتار منصفانه، معیارهای روشن و مشترک می‌خواهد تا موقعیت‌های مشابه بدون رابطه و سلیقهٔ شخصی بررسی شوند. علاقه به نظم شخصی یا پایبندی به یک ارزش، به‌تنهایی این مضمون را نشان نمی‌دهد.",
        "example": "مسئول شیفت یک نانوایی زنجیره‌ای می‌بیند اضافه‌کاری بیشتر به افراد نزدیک به سرپرست می‌رسد. معیار نوبت‌بندی و شرایط استثنا را پیشاپیش اعلام می‌کند و درخواست‌های مشابه را با همان معیار می‌سنجد. هدف فرصت منصفانه است، نه ساعت اضافه‌کاریِ یکسان برای همه.",
        "source": "https://www.gallup.com/cliftonstrengths/en/252203/consistency-theme.aspx"
      },
      {
        "id": "deliberative",
        "en": "Deliberative",
        "fa": "سنجیدگی پیش از اقدام",
        "description": "پیش از تعهد، سراغ موانعی می‌رود که ممکن است تصمیم را به دردسر بیندازند و می‌سنجد چطور می‌شود اثرشان را کم کرد. به تعویق انداختن تصمیم، بدون بررسی روشن خطر، به‌تنهایی نشانهٔ این مضمون نیست.",
        "example": "کارشناس خرید می‌پرسد: اگر نخستین بارِ تأمین‌کنندهٔ تازه رد شد یا دیر رسید، تولید چه می‌کند؟ اول یک سفارش آزمایشی می‌گذارد و مسیر جایگزین را باز نگه می‌دارد. پی‌بردن به علت تأخیرهای قبلی بیشتر جنس «تحلیل‌گری» دارد؛ آماده‌شدن برای مانع پیش از تعهد، جنس سنجیدگی است.",
        "source": "https://www.gallup.com/cliftonstrengths/en/252215/deliberative-theme.aspx"
      },
      {
        "id": "discipline",
        "en": "Discipline",
        "fa": "نظم و ساختار",
        "description": "برای پیش‌بینی‌پذیر کردن کار، به‌طور طبیعی به روال، ترتیب و زمان‌بندی روشن روی می‌آورد. مرتب بودن ظاهر میز یا پیروی از روالی که دیگران تعیین کرده‌اند، به‌تنهایی نشانهٔ این مضمون نیست.",
        "example": "سرپرست آشپزخانهٔ یک رستوران زنجیره‌ای برای هر تحویل شیفت سه گام ثابت می‌چیند: سفارش‌های باز، موجودی حساس و مسئول پیگیری. دغدغه‌اش این است که کاری جا نماند؛ یکسان‌بودن قاعده برای همه بیشتر به «یکسانی معیارها» مربوط است و جابه‌جایی سریع نفرات با تغییر حجم سفارش، به «هماهنگ‌سازی منابع».",
        "source": "https://www.gallup.com/cliftonstrengths/en/252227/discipline-theme.aspx"
      },
      {
        "id": "focus",
        "en": "Focus",
        "fa": "تمرکز بر مقصد",
        "description": "مقصد روشن، ملاک انتخاب کار بعدی است: کارهای کم‌ربط را کنار می‌گذارد، پیشرفت را پی می‌گیرد و اگر راه فعلی جواب نداد، روش کار را عوض می‌کند. تمرکز به معنی چسبیدن به یک روش نیست.",
        "example": "هدف تیم یک ایرلاین این است که پاسخ مسافرانِ پرواز لغوشده همان روز داده شود. سرپرست، بازطراحی قالب گزارش را به بعد موکول می‌کند. وقتی می‌بیند تماس تلفنی صف را کوتاه نکرده، برای پرونده‌های ساده سراغ اطلاع‌رسانی پیامکی می‌رود و نتیجه را با تعداد پرونده‌های بی‌پاسخ می‌سنجد. روال ثابتِ تحویل شیفت بیشتر «نظم و ساختار» است؛ تصویر کشیدن از تجربهٔ آیندهٔ سفر، «آینده‌نگری».",
        "source": "https://www.gallup.com/cliftonstrengths/en/252239/focus-theme.aspx"
      },
      {
        "id": "responsibility",
        "en": "Responsibility",
        "fa": "پایبندی به تعهد",
        "description": "کاری را که قول داده از آنِ خود می‌داند و تا انجامش پیگیری می‌کند. اگر تحویل به خطر بیفتد، زود خبر می‌دهد و دربارهٔ راه جبران یا موعد تازه توافق می‌کند. نشانهٔ این مضمون، عمل به قول مشخص است؛ نه زیاد کار کردن یا قبول هر درخواست.",
        "example": "مسئول خریدِ یک بیکری زنجیره‌ای قول داده قطعهٔ فر را تا پیش از شیفت شب برساند. وقتی تأمین‌کننده تأخیر را اعلام می‌کند، خودش به مدیر شعبه خبر می‌دهد، زمان تازه را با او هماهنگ می‌کند و رسیدن قطعه را پی می‌گیرد. درخواست خرید دیگری را هم که نمی‌تواند به‌موقع انجام دهد، نمی‌پذیرد.",
        "exercise": "این هفته یک تعهد کاری را انتخاب کنید. از ابتدا نتیجه و موعد را روشن کنید. در پایان ببینید آیا همان نتیجه را تحویل دادید یا پیش از موعد، تغییر را با طرف مقابل هماهنگ کردید. یک موقعیت مخالف را هم بنویسید: چه وقتی از روی رودربایستی قول دادید و پیگیری نکردید؟",
        "source": "https://www.gallup.com/cliftonstrengths/en/252320/responsibility-theme.aspx"
      },
      {
        "id": "restorative",
        "en": "Restorative",
        "fa": "عیب‌یابی و رفع مشکل",
        "description": "وقتی چیزی درست کار نمی‌کند، دنبال علت می‌گردد و از دوباره راه‌افتادن کار رضایت می‌گیرد. رسیدگی به هر دردسر یا فقط خاموش‌کردن بحران، نشانهٔ این مضمون نیست.",
        "example": "مسئول مرجوعی فروشگاه می‌بیند تعویض بسته‌ها مشکل را حل نکرده است. سفارش‌ها را از ثبت تا ارسال دنبال می‌کند، متوجه می‌شود دو کد کالا برچسب یکسان دارند و با انبار، برچسب‌ها را در یک شیفت آزمایشی اصلاح می‌کند.",
        "exercise": "یک اشکال تکرارشونده را انتخاب کنید. پیش از تغییر، یک نشانهٔ قابل مشاهده ثبت کنید؛ بعد یک علت را با تغییری کوچک و برگشت‌پذیر بیازمایید. در نوبت بعد ببینید خطا کمتر شده یا فقط علامتش ناپدید شده است. یک بار هم بنویسید چه زمانی پیگیری مشکل به شما واگذار شده بود، اما خودتان به عیب‌یابی کشش نداشتید.",
        "source": "https://www.gallup.com/cliftonstrengths/en/252323/restorative-theme.aspx"
      }
    ]
  },
  {
    "id": "influencing",
    "fa": "اثرگذاری",
    "en": "Influencing",
    "description": "چگونه دیگران را به شنیدن، تصمیم یا اقدام ترغیب می‌کنیم؟",
    "source": "https://www.gallup.com/cliftonstrengths/en/252089/influencing-domain.aspx",
    "themes": [
      {
        "id": "activator",
        "en": "Activator",
        "fa": "به‌حرکت‌درآوردن",
        "description": "وقتی گفت‌وگو دور خودش می‌چرخد، میل دارد ایده را به نخستین اقدام تبدیل کند. ارزش این کار در شروعی است که چیزی به تیم یاد بدهد؛ شروعِ عجولانه پیش از روشن‌شدن شرط‌های ضروری، نشانهٔ استفادهٔ خوب از این مضمون نیست.",
        "example": "تیم یک فروشگاه زنجیره‌ای چند هفته دربارهٔ کوتاه‌کردن صف بحث کرده است. یکی از اعضا، با هماهنگی سرپرست، پیشنهاد می‌دهد فردا فقط در یک شعبه و یک شیفت، راهنمای صف را جابه‌جا کنند و مدت انتظار را قبل و بعد بسنجند.",
        "exercise": "یک ایدهٔ معطل را انتخاب کنید. پیش‌شرط شروع را مشخص کنید، بعد با مسئول کار روی یک اقدام کوچکِ برگشت‌پذیر و یک نشانهٔ قابل مشاهده توافق کنید. پس از اجرا بنویسید چه یاد گرفتید. یک نمونهٔ مخالف هم پیدا کنید: چه زمانی شروع‌نکردن، تصمیم بهتری بود؟",
        "source": "https://www.gallup.com/cliftonstrengths/en/252140/activator-theme.aspx"
      },
      {
        "id": "command",
        "en": "Command",
        "fa": "صراحت در هدایت",
        "description": "وقتی فضا پرتنش است یا تصمیم روی زمین مانده، با حضور و صراحت اختلاف را نام می‌برد و برای روشن‌شدن تصمیم مسئولیت می‌پذیرد. این مضمون به معنی بلندتر حرف‌زدن یا تحمیل نظر نیست.",
        "example": "در یک شرکت فرضی پخش، فروش می‌خواهد سفارش امروز برود اما انبار از ناقص‌بودن بار خبر می‌دهد. سرپرست اختلاف را روشن می‌کند، نظر هر دو نفر را می‌شنود و در حدود اختیارش تعیین می‌کند چه چیزی امروز ارسال شود و چه چیزی به مشتری اطلاع داده شود.",
        "exercise": "یک تصمیم معطل را انتخاب کنید. پیش از پیشنهاد خودتان، از یک نفر بخواهید مخالفتش را بگوید. سپس یک تصمیم موقت، مسئول و زمان بازبینی مشخص کنید. هفتهٔ بعد نگاه کنید آیا مسئولیت روشن شد و اختلاف مهم ناگفته نماند. یک شاهد مخالف هم بنویسید: چه وقتی قاطعیت شما باعث شد کسی اطلاعات مهمی را نگوید؟",
        "source": "https://www.gallup.com/cliftonstrengths/en/252176/command-theme.aspx"
      },
      {
        "id": "communication",
        "en": "Communication",
        "fa": "بیان روشن و اثرگذار",
        "description": "فکر یا تجربه‌اش را به‌راحتی به کلمه تبدیل می‌کند و آن را در گفت‌وگو، روایت یا ارائه طوری بیان می‌کند که مخاطب بتواند دنبال کند. زیاد حرف‌زدن یا مسلط بودن به یک ارائهٔ تمرین‌شده، به‌تنهایی شاهد این مضمون نیست.",
        "example": "در یک شرکت بیمهٔ فرضی، کارشناس به‌جای خواندن بخشنامهٔ خسارت، پرونده‌ای ساختگی را از ثبت تا پرداخت روایت می‌کند. همکار تازه‌کار می‌تواند با زبان خودش بگوید کدام مدرک را چه زمانی می‌خواهد.",
        "exercise": "یک فرایند را برای یک همکار، در یک دقیقه و با یک مثال واقعیِ بی‌نام توضیح دهید. از او بخواهید گام بعد را با زبان خودش بگوید. اگر گام را اشتباه گفت، مثال را عوض کنید، نه صرفاً طول توضیح را. یک شاهد مخالف هم بنویسید: چه زمانی توضیح شما جذاب بود، اما مخاطب هنوز نمی‌دانست باید چه کار کند؟",
        "source": "https://www.gallup.com/cliftonstrengths/en/252185/communication.aspx"
      },
      {
        "id": "competition",
        "en": "Competition",
        "fa": "انگیزه از رقابت",
        "description": "مقایسه با عملکرد دیگران برایش معیار پیشرفت است و رقابت به او انگیزه می‌دهد. یک بار اول‌شدن یا صرفاً بهترشدن نسبت به گذشتهٔ خود، شاهد کافی برای این مضمون نیست.",
        "example": "در یک فروشگاه زنجیره‌ای فرضی، سرپرست دو شعبهٔ هم‌شرایط را با سهم سفارش‌های تحویل‌شده به‌موقع مقایسه می‌کند، نه تعداد خام سفارش‌ها. شعبهٔ شلوغ‌تر الزاماً عملکرد بهتری ندارد.",
        "exercise": "دو تیم با بار کار و نوع سفارش مشابه را در یک دوره مقایسه کنید: سفارش‌های به‌موقع تقسیم بر همهٔ سفارش‌های دارای موعد. هم‌زمان سهم سفارش‌های ناقص را ببینید تا سرعت به قیمت کیفیت تمام نشود. یک شاهد مخالف بنویسید: چه زمانی بدون مقایسه با دیگران هم همان‌قدر مشتاق بودید؟",
        "source": "https://www.gallup.com/cliftonstrengths/en/252191/competition.aspx"
      },
      {
        "id": "maximizer",
        "en": "Maximizer",
        "fa": "رساندن کار خوب به عالی",
        "description": "نقطهٔ قوتِ خودش یا دیگران را پیدا می‌کند و برای رساندن همان توان به سطحی بالاتر وقت می‌گذارد. کمال‌گرایی در همهٔ کارها یا رفع یک ضعف، به‌تنهایی شاهد این مضمون نیست.",
        "example": "در یک شرکت بازرگانی فرضی، کارشناس خرید در چند سفارش، پیشنهادهای فنی پیچیده را دقیق و سریع مقایسه کرده است. سرپرست یک پروندهٔ پیچیده‌تر به او می‌دهد تا همین مهارت را با بازخورد متخصص فنی گسترش دهد، نه اینکه صرفاً فرم مقایسه را زیباتر کند.",
        "exercise": "یک توانِ ازپیش‌مشهود را انتخاب کنید و دو نمونه از کار قبلی برایش پیدا کنید. همان توان را روی یک کار دشوارتر تمرین کنید. در کارهای هم‌سطح، زمان رسیدن به تصمیم را کنار تعداد خطاهای فنی که بازبین پیدا می‌کند ببینید. اگر کار فقط خوش‌ظاهرتر شده یا دقت افت کرده، آن را پیشرفت نخوانید. چه شواهدی خلاف برداشت اولیهٔ شماست؟",
        "source": "https://www.gallup.com/cliftonstrengths/en/252299/maximizer.aspx"
      },
      {
        "id": "self-assurance",
        "en": "Self-Assurance",
        "fa": "اتکا به قضاوت خود",
        "description": "در موقعیت نامطمئن به توان و قضاوت خودش اعتماد دارد و می‌تواند مسئولیت انتخاب را بپذیرد. لزوماً هدایت جمع را به دست نمی‌گیرد و اعتماد به قضاوت، دلیل درستیِ همیشگی تصمیم نیست.",
        "example": "در یک شرکت بیمهٔ فرضی، کارشناس رسیدگی پیشنهاد می‌دهد مسیر ثبت یک نوع خسارت، فقط در یک شعبه آزمایشی شود. پس از شنیدن مخالفت همکار، دلیل انتخابش و شرط بازگشت به مسیر قبلی را می‌نویسد؛ لازم نیست رئیس جلسه باشد.",
        "exercise": "یک تصمیم کوچک و قابل‌برگشت را انتخاب کنید. پیش از اجرا، دلیل خودتان و یک شاهدِ مخالف که می‌تواند نظرتان را عوض کند بنویسید. در موعد بازبینی، زمان رسیدگی را کنار سهم پرونده‌های برگشتی برای نقص بررسی کنید؛ اگر سرعت بهتر شد ولی خطا بیشتر شد، تصمیم را دوباره بسنجید. چه زمانی اطمینان شما از شواهد بیشتر بود؟",
        "source": "https://www.gallup.com/cliftonstrengths/en/252332/self-assurance-theme.aspx"
      },
      {
        "id": "significance",
        "en": "Significance",
        "fa": "میل به اثر مهم",
        "description": "وقتی میان چند کار حق انتخاب دارد، سراغ کاری می‌رود که بتواند اثر بیشتری بر آدم‌ها یا سازمان بگذارد. برای پیش‌بردن آن استقلال عمل می‌خواهد. شناخته‌شدن می‌تواند برایش مهم باشد، اما تحسین یا عنوان به‌تنهایی نشانهٔ این مضمون نیست.",
        "example": "در یک شرکت پخش مواد غذاییِ فرضی، سرپرست می‌تواند ارائهٔ گزارش هفتگی را به عهده بگیرد یا با اختیار تغییر مسیرها، تحویل دیرهنگام چند محله را کم کند. گزینهٔ دوم را انتخاب می‌کند، با اینکه کمتر دیده می‌شود؛ چون نتیجه‌اش برای مشتری و تیم محسوس‌تر است.",
        "exercise": "دو کارِ هم‌هزینه را مقایسه کنید: یکی بیشتر دیده می‌شود و دیگری مشکل مهم‌تری را حل می‌کند. پیش از انتخاب، بنویسید چه کسی نفع می‌برد و برای اثرگذاری به چه اختیاری نیاز دارید. در بازبینی، سهم تحویل‌های به‌موقع و شکایت‌های تکراری را کنار هم ببینید. اگر تنها چیزی که انتخابتان را عوض می‌کند نام شما روی پروژه است، این را به‌عنوان شاهد ناسازگار یادداشت کنید، نه نتیجهٔ قطعی.",
        "source": "https://www.gallup.com/cliftonstrengths/en/252341/significance-theme.aspx"
      },
      {
        "id": "woo",
        "en": "Woo",
        "fa": "گرم‌گرفتن با افراد تازه",
        "description": "از باز کردن سر صحبت با کسی که نمی‌شناسد و پیدا کردن یک نقطهٔ مشترک لذت می‌برد. این مضمون دربارهٔ شروع ارتباط است؛ نه لزوماً رابطهٔ عمیق، قانع‌کردن طرف یا پیگیری طولانی.",
        "example": "مثال فرضی HB: در نمایشگاه صنایع غذایی، کارشناس خرید از تأمین‌کننده‌ای که تا حالا ندیده می‌پرسد چه مدل بسته‌بندی‌ای برای تحویل سرد دارند. حرف از یک مشکل مشترک باز می‌شود و هر دو برای دیدن یک نمونه توافق می‌کنند. این شروع یک گفت‌وگوست، نه نشانهٔ نهایی‌شدن خرید.",
        "exercise": "در دو موقعیت کاریِ متفاوت نگاه کنید: آیا خودتان گفت‌وگو با فرد ناآشنا را شروع کردید؟ با چه سؤال یا موضوع مشترکی طرف مقابل وارد گفت‌وگو شد؟ اگر بیشتر از پیگیری رابطه‌ای جاافتاده انرژی می‌گیرید تا شروع ارتباط تازه، آن را به‌عنوان شاهد ناسازگار یادداشت کنید. در تمرین بعد، فقط با رضایت طرف مقابل یک گام پیگیری مشخص کنید؛ شمار آشنایی‌ها را نمرهٔ استعداد نگیرید.",
        "source": "https://www.gallup.com/cliftonstrengths/en/252359/woo.aspx"
      }
    ]
  },
  {
    "id": "relationship",
    "fa": "رابطه‌سازی",
    "en": "Relationship Building",
    "description": "چگونه پیوندهای کاری و همکاری را تقویت می‌کنیم؟",
    "source": "https://www.gallup.com/cliftonstrengths/en/252083/relationship-building-domain.aspx",
    "themes": [
      {
        "id": "adaptability",
        "en": "Adaptability",
        "fa": "سازگاری در لحظه",
        "description": "وقتی شرایط عوض می‌شود، به اقتضای موقعیت مسیر را تنظیم می‌کند و کار را پیش می‌برد. این یعنی پاسخ‌دادن به تغییرِ همین لحظه؛ نه بی‌برنامگی، کوتاه‌آمدن از معیارها یا پیش‌بینی همهٔ مسیرهای آینده.",
        "example": "مثال فرضی HB: در یک بیکری، فر پیش از موج سفارش صبح از کار می‌افتد. سرپرست با رعایت قواعد ایمنی، سفارش‌هایی را که با تجهیزات سالم آماده می‌شوند جلو می‌اندازد و زمان تازهٔ تحویل را شفاف می‌گوید. هدف ثابت مانده، راه رسیدن به آن تغییر کرده است.",
        "exercise": "در دو تغییرِ غیرمنتظره، یک واکنش و یک نتیجهٔ قابل مشاهده را ثبت کنید: چه چیزی عوض شد، کدام معیار را ثابت نگه داشتید و چند تعهدِ قابل انجام به‌موقع انجام شد؟ اگر بیشتر از طراحی مسیرهای جایگزین پیش از رخداد انرژی می‌گیرید، یا تغییرها فقط از سر اجبار بوده‌اند، آن را به‌عنوان شاهد ناسازگار یادداشت کنید، نه نمرهٔ استعداد.",
        "source": "https://www.gallup.com/cliftonstrengths/en/252146/adaptabiity.aspx"
      },
      {
        "id": "connectedness",
        "en": "Connectedness",
        "fa": "دیدن پیوندها",
        "description": "آدم‌ها و رخدادها را جدا از هم نمی‌بیند و دنبال پیوند و اثر متقابل می‌گردد.",
        "example": "در بحث خرید، اثر یک تصمیم را بر کارکنان خط، فروشندهٔ کوچک و تجربهٔ مصرف‌کننده کنار هم می‌بیند."
      },
      {
        "id": "developer",
        "en": "Developer",
        "fa": "پرورش دیگران",
        "description": "نشانه‌های کوچک پیشرفت افراد را می‌بیند و برای رشد بعدی‌ فرصت فراهم می‌کند.",
        "example": "به کارآموز نشان می‌دهد کدام بخش گزارشش بهتر شده و تمرین بعدی را بر همان پیشرفت بنا می‌کند."
      },
      {
        "id": "empathy",
        "en": "Empathy",
        "fa": "همدلی",
        "description": "به احساس احتمالی دیگران حساس است و با شنیدن و پرسیدن درکش را می‌آزماید.",
        "example": "قبل از قضاوت دربارهٔ سکوت همکار پس از تغییر سمت، در گفت‌وگویی خصوصی حال او را می‌پرسد."
      },
      {
        "id": "harmony",
        "en": "Harmony",
        "fa": "یافتن زمینهٔ توافق",
        "description": "در اختلاف‌ها به دنبال نقطهٔ اشتراک و توافق عملی است.",
        "example": "دو واحد مخالف دربارهٔ روش خرید را روی معیار مشترکِ زمان تحویل به گفت‌وگو می‌آورد."
      },
      {
        "id": "includer",
        "en": "Includer",
        "fa": "گشودن جا برای دیگران",
        "description": "می‌بیند چه کسی بیرون مانده و راه مشارکتش را باز می‌کند.",
        "example": "در بازبینی محصول برای نمایندهٔ شیفت شب که قبلاً دعوت نشده بود فرصت ارائهٔ نظر فراهم می‌کند."
      },
      {
        "id": "individualization",
        "en": "Individualization",
        "fa": "دیدن تفاوت‌های فردی",
        "description": "تفاوت‌های افراد را می‌بیند و شیوهٔ کار یا حمایت را برای هرکدام تنظیم می‌کند.",
        "example": "دو همکار تازه‌کار را با نسخهٔ یکسان آموزش نمی‌دهد؛ یکی نمونه می‌خواهد و دیگری تمرین مستقل."
      },
      {
        "id": "positivity",
        "en": "Positivity",
        "fa": "آوردن انرژی مثبت",
        "description": "امید و انرژی به جمع می‌آورد تا افراد بتوانند قدم بعدی را ببینند.",
        "example": "پس از تجربهٔ ناموفق، یک دستاورد کوچک و کار قابل انجام فردا را برجسته می‌کند، بی‌آنکه مشکل را انکار کند."
      },
      {
        "id": "relator",
        "en": "Relator",
        "fa": "ژرف‌کردن رابطه‌ها",
        "description": "از پیوند نزدیک و کارِ مشترک با افرادی که می‌شناسد رضایت می‌گیرد.",
        "example": "با چند همکار نزدیک، رابطه‌ای پرورش می‌دهد که در آن بتوانند خطاهای واقعی را بدون تعارف مطرح کنند."
      }
    ]
  },
  {
    "id": "thinking",
    "fa": "تفکر راهبردی",
    "en": "Strategic Thinking",
    "description": "چگونه اطلاعات، ایده‌ها و مسیرهای آینده را درک می‌کنیم؟",
    "source": "https://www.gallup.com/cliftonstrengths/en/252080/strategic-thinking-domain.aspx",
    "themes": [
      {
        "id": "analytical",
        "en": "Analytical",
        "fa": "تحلیل شواهد",
        "description": "برای داوری، علت‌های ممکن و کیفیت داده را بررسی می‌کند.",
        "example": "پیش از نسبت‌دادن افت فروش به تیم، روند موجودی، فصل و نرخ تبدیل را جدا مقایسه می‌کند."
      },
      {
        "id": "context",
        "en": "Context",
        "fa": "فهم امروز از راه گذشته",
        "description": "برای تفسیر موقعیت کنونی، سابقهٔ شکل‌گیری آن را می‌خواند.",
        "example": "پیش از اصلاح رویهٔ کنترل کیفیت می‌پرسد رویهٔ قبلی پس از کدام خطا شکل گرفته بود."
      },
      {
        "id": "futuristic",
        "en": "Futuristic",
        "fa": "آینده‌نگری",
        "description": "تصویری از آیندهٔ ممکن می‌سازد که به تصمیم امروز جهت می‌دهد.",
        "example": "قبل از بحث بودجه، تجربهٔ مطلوب مشتری در سال آینده را به شکل یک روز کاری قابل تصور می‌کند."
      },
      {
        "id": "ideation",
        "en": "Ideation",
        "fa": "ایده‌پردازی و پیوند ایده‌ها",
        "description": "از ارتباط‌دادن مفاهیم ظاهراً نامربوط و ساختن گزینهٔ تازه انرژی می‌گیرد.",
        "example": "برای صف پشتیبانی از شیوهٔ اولویت‌بندی واحد تعمیرات الهام می‌گیرد و نمونه‌ای متفاوت پیشنهاد می‌کند."
      },
      {
        "id": "input",
        "en": "Input",
        "fa": "گردآوری منابع",
        "description": "اطلاعات و منابع قابل استفاده را جمع و نگهداری می‌کند تا در تصمیم بعدی به کار بیایند.",
        "example": "برای خرید فنی، نمونهٔ مشخصات، تجربه‌های تأمین و مدارک مقایسه را با منبع و تاریخ دسته‌بندی می‌کند."
      },
      {
        "id": "intellection",
        "en": "Intellection",
        "fa": "تأمل فکری",
        "description": "درنگ و فکرکردن دربارهٔ یک موضوع، از جمله گفت‌وگوی فکری، برایش ارزشمند است.",
        "example": "قبل از پیشنهاد راه‌حل، چند دقیقه فرض‌های خودش را می‌نویسد تا مسئله را دقیق‌تر صورت‌بندی کند."
      },
      {
        "id": "learner",
        "en": "Learner",
        "fa": "لذت از فرایند یادگیری",
        "description": "از خود یادگرفتن و احساس پیشرفت در مسیر کسب مهارت لذت می‌برد.",
        "example": "سامانهٔ تازه را با یک مسئلهٔ کوچک تمرین می‌کند و هر هفته نکته‌ای جدید برای کارش به دست می‌آورد."
      },
      {
        "id": "strategic",
        "en": "Strategic",
        "fa": "دیدن مسیرهای ممکن",
        "description": "از میان چند مسیر، الگوها و بن‌بست‌های احتمالی را زود تشخیص می‌دهد.",
        "example": "با تغییر زمان تأمین، سه مسیر تحویل را مقایسه می‌کند و گزینه‌ای برای شرایط جایگزین کنار می‌گذارد."
      }
    ]
  }
];
  const domainMap = new Map(domains.map(d => [d.id,d]));
  const all = domains.flatMap(d => d.themes.map(t => [d,t]));
  const themes = new Map(all.map(([d,t]) => [t.id,[d,t]]));
  const digits = new Intl.NumberFormat("fa-IR");
  const normalize = s => s.toLowerCase().replace(/ي/g,"ی").replace(/ك/g,"ک").replace(/[\s\u200c-]+/g,"");
  const pick = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g,c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  let term = "";
  let prior = null;
  let beforeTheme = null;
  function locationFor(domain,theme) {
    const u = new URL(location.href);
    if(domain) u.searchParams.set("talent-domain",domain); else u.searchParams.delete("talent-domain");
    if(theme) u.searchParams.set("talent-theme",theme); else u.searchParams.delete("talent-theme");
    u.hash = "learn";
    return u.pathname+u.search+u.hash;
  }
  function state() {
    const q = new URLSearchParams(location.search);
    const active = q.get("talent-domain");
    const theme = themes.get(q.get("talent-theme"));
    if(theme) return {domain:theme[0].id,theme:theme[1].id};
    return {domain:active==="search"||domainMap.has(active)?active:null,theme:null};
  }
  const link = (domain,theme) => esc(locationFor(domain,theme));
  const products = "https://www.gallup.com/cliftonstrengths/en/253715/34-cliftonstrengths-themes.aspx";
  const nav = ({domain,theme}, d) => {
    if(!domain) return "";
    const base = '<a data-catalog-link href="'+link(null,null)+'">همهٔ حوزه‌ها</a>';
    if(!theme) return '<nav class="tl-crumb" aria-label="مسیر دانشنامه">'+base+'<span aria-hidden="true">‹</span><span aria-current="page">'+(d?esc(d.fa):"جست‌وجو")+'</span></nav>';
    return '<nav class="tl-crumb" aria-label="مسیر دانشنامه">'+base+'<span aria-hidden="true">‹</span><a data-catalog-link href="'+link(d.id,null)+'">'+esc(d.fa)+'</a><span aria-hidden="true">‹</span><span aria-current="page">'+esc(themes.get(theme)[1].fa)+'</span></nav>';
  };
  const keywords = t => normalize(t.en+" "+t.fa+" "+t.description);
  const tile = ([d,t]) => '<li><a id="tl-theme-'+t.id+'" class="tl-tile tl-'+d.id+'" data-catalog-link href="'+link(d.id,t.id)+'"><span><strong>'+esc(t.fa)+'</strong><bdi lang="en">'+esc(t.en)+'</bdi></span><span class="tl-arrow" aria-hidden="true">←</span></a></li>';
  const list = rows => '<ul class="tl-tiles">'+rows.map(tile).join("")+'</ul>';
  function render(focus=false){
    const now=state(), d=domainMap.get(now.domain);
    if (d) { const details = panel.closest("details"); if (details) details.open = true; }
    const requestedHome=prior && !now.domain && prior.domain;
    const requestedList=prior?.theme && !now.theme && now.domain===prior.domain;
    let main="";
    if(now.theme){
      const t=themes.get(now.theme)[1];
      const returnTo=(beforeTheme?.domain==="search"&&term)? "search" : d.id;
      main='<article class="tl-detail tl-'+d.id+'"><p class="tl-kicker">'+esc(d.fa)+' <bdi lang="en">'+esc(d.en)+'</bdi></p><h2 tabindex="-1" id="tl-heading">'+esc(t.fa)+' <bdi lang="en">'+esc(t.en)+'</bdi></h2><p>'+esc(t.description)+'</p><div class="tl-example"><h3>در محیط کار</h3><p>'+esc(t.example)+'</p></div><h3>تمرین مشاهده و پرورش</h3><p>'+esc(t.exercise||"یک موقعیت واقعی شبیه مثال پیدا کنید. بنویسید دقیقاً چه کردید و چه نتیجه‌ای دیدید. سپس یک موقعیت مخالف را هم به یاد بیاورید: چه زمانی این رفتار کمکی نکرد یا اصلاً فرصت بروز نداشت؟ برای هفتهٔ بعد یک اقدام کوچک و نشانه‌ای قابل مشاهده برای نتیجه تعیین کنید.")+'</p><div class="tl-actions"><a class="btn" data-catalog-link href="'+link(returnTo,null)+'">'+(returnTo==="search"?"بازگشت به نتایج جست‌وجو":"بازگشت به "+esc(d.fa))+'</a><a href="'+esc(t.source||d.source)+'" target="_blank" rel="noopener noreferrer">'+(t.source?"مرجع این مضمون در گالوپ":"صفحهٔ رسمی حوزه در گالوپ")+'</a></div></article>';
    }else if(d){
      main='<div class="tl-subhead tl-'+d.id+'"><h2 tabindex="-1" id="tl-heading">'+esc(d.fa)+' <bdi lang="en">'+esc(d.en)+'</bdi></h2><p>'+esc(d.description)+' <strong>'+digits.format(d.themes.length)+' مضمون</strong></p></div>'+list(d.themes.map(t=>[d,t]));
    }else if(now.domain==="search"){
      const k=normalize(term);const rows=k ? all.filter(([,t])=>keywords(t).includes(k)) : [];
      main='<h2 tabindex="-1" id="tl-heading">جست‌وجوی مضمون‌ها</h2><p role="status">'+(!k?"برای شروع، نام یا یک کلیدواژه بنویسید.":rows.length?digits.format(rows.length)+" مضمون یافت شد.":"مضمونی پیدا نشد. نام انگلیسی یا یک واژهٔ کوتاه‌تر را امتحان کنید.")+'</p>'+list(rows);
    }else{
      main='<h2 tabindex="-1" id="tl-heading">نقشهٔ استعدادها</h2><p>از چهار حوزهٔ رسمی کلیفتون شروع کنید. هر کارت، یک تعریف کاربردی و یک مثال کاری دارد.</p><ul class="tl-domains">'+domains.map(x=>'<li><a id="tl-domain-'+x.id+'" data-catalog-link href="'+link(x.id,null)+'" class="tl-domain tl-'+x.id+'"><span class="tl-count">'+digits.format(x.themes.length)+' مضمون</span><strong>'+esc(x.fa)+'</strong><bdi lang="en">'+esc(x.en)+'</bdi><span class="tl-desc">'+esc(x.description)+'</span><span aria-hidden="true" class="tl-arrow">←</span></a></li>').join("")+'</ul>';
    }
    const form = !now.theme?'<form class="tl-search"><label for="tl-query">نام یا کلیدواژهٔ فارسی یا انگلیسی</label><div><input id="tl-query" type="search" maxlength="60" placeholder="مثلاً همدلی یا Empathy" value="'+esc(term)+'"><button type="submit">جست‌وجو</button>'+(now.domain==="search"?'<button type="button" data-catalog-clear>پاک‌کردن</button>':'')+'</div></form>':"";
    const withSearch=now.theme?main:main.replace(now.domain==="search"?'<p role="status">':d?'<ul class="tl-tiles">':'<ul class="tl-domains">',m=>form+m);
    panel.innerHTML=nav(now,d)+withSearch+'<p class="tl-source">این بخش برای یادگیری است، نه آزمون رسمی یا تعیین رتبهٔ استعداد. <a href="'+products+'" target="_blank" rel="noopener noreferrer">فهرست رسمی ۳۴ مضمون گالوپ</a></p>';
    let target=null;
    if(requestedHome&&prior.domain!=="search") target=pick("tl-domain-"+prior.domain);
    if(requestedList||(!now.theme&&now.domain==="search"&&prior?.theme)) target=pick("tl-theme-"+prior.theme);
    if(focus) (target||pick("tl-heading"))?.focus();
    prior=now;
  }
  function go(path) {
    history.pushState(null,"",path);
    render(true);
  }
  panel.addEventListener("click", e=>{
    if(e.target.closest("[data-catalog-clear]")){term="";render(false);pick("tl-query")?.focus();return;}
    const a=e.target.closest("a[data-catalog-link]");
    if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey) return;
    if(new URL(a.href).searchParams.has("talent-theme") && !state().theme) beforeTheme=state();
    e.preventDefault();go(a.getAttribute("href"));
  });
  panel.addEventListener("submit", e=>{
    if(!e.target.matches(".tl-search")) return;
    e.preventDefault();term=pick("tl-query").value.trim().slice(0,60);
    go(locationFor("search",null));
  });
  window.addEventListener("popstate",()=>{ if(!location.hash||location.hash==="#learn")setTimeout(()=>{if(!location.hash||location.hash==="#learn")render(true);},0); });
  render();
})();