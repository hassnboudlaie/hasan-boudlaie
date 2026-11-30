window.HB_KPI_GROUPS=[
  {
    "id": "finance",
    "fa": "مالی و سرمایه‌گذاری",
    "items": [
      {
        "id": "revenue",
        "fa": "درآمد خالص فروش",
        "en": "Net Sales",
        "desc": "فروش پس از برگشت و تخفیف",
        "kind": "sub",
        "fields": [
          "فروش ناخالص",
          "برگشت و تخفیف"
        ],
        "example": [
          1200,
          100
        ],
        "unit": "میلیون تومان",
        "direction": "up",
        "target": 1200
      },
      {
        "id": "growth",
        "fa": "رشد درآمد",
        "en": "Revenue Growth",
        "desc": "رشد نسبت به دوره هم‌طول قبلی",
        "kind": "growth",
        "fields": [
          "درآمد جاری",
          "درآمد دوره قبل"
        ],
        "example": [
          1200,
          1000
        ],
        "unit": "%",
        "direction": "up",
        "target": 15
      },
      {
        "id": "gross",
        "fa": "حاشیه سود ناخالص",
        "en": "Gross Margin",
        "desc": "سهم درآمد پس از کسر بهای تمام‌شده",
        "kind": "margin",
        "fields": [
          "درآمد خالص",
          "بهای تمام‌شده"
        ],
        "example": [
          1000,
          700
        ],
        "unit": "%",
        "direction": "up",
        "target": 30
      },
      {
        "id": "operating",
        "fa": "حاشیه سود عملیاتی",
        "en": "Operating Margin",
        "desc": "سود عملیاتی نسبت به درآمد خالص",
        "kind": "pct",
        "fields": [
          "سود عملیاتی",
          "درآمد خالص"
        ],
        "example": [
          150,
          1000
        ],
        "unit": "%",
        "direction": "up",
        "target": 15
      },
      {
        "id": "net",
        "fa": "حاشیه سود خالص",
        "en": "Net Profit Margin",
        "desc": "سود پس از مالیات نسبت به درآمد خالص",
        "kind": "pct",
        "fields": [
          "سود خالص",
          "درآمد خالص"
        ],
        "example": [
          100,
          1000
        ],
        "unit": "%",
        "direction": "up",
        "target": 10
      },
      {
        "id": "current",
        "fa": "نسبت جاری",
        "en": "Current Ratio",
        "desc": "توان پوشش بدهی جاری با دارایی جاری",
        "kind": "ratio",
        "fields": [
          "دارایی جاری",
          "بدهی جاری"
        ],
        "example": [
          300,
          200
        ],
        "unit": "برابر",
        "direction": "up",
        "target": 1.5
      },
      {
        "id": "roi",
        "fa": "بازگشت سرمایه",
        "en": "ROI",
        "desc": "سود خالص سرمایه‌گذاری نسبت به هزینه سرمایه‌گذاری",
        "kind": "pct",
        "fields": [
          "سود خالص سرمایه‌گذاری",
          "هزینه سرمایه‌گذاری"
        ],
        "example": [
          30,
          200
        ],
        "unit": "%",
        "direction": "up",
        "target": 15
      },
      {
        "id": "roe",
        "fa": "بازده حقوق صاحبان سهام",
        "en": "ROE",
        "desc": "سود خالص نسبت به متوسط حقوق صاحبان سهام",
        "kind": "pct",
        "fields": [
          "سود خالص",
          "متوسط حقوق صاحبان سهام"
        ],
        "example": [
          80,
          500
        ],
        "unit": "%",
        "direction": "up",
        "target": 16
      },
      {
        "id": "budget",
        "fa": "انحراف هزینه از بودجه",
        "en": "Cost Budget Variance",
        "desc": "انحراف مثبت یعنی هزینه بالاتر از بودجه",
        "kind": "growth",
        "fields": [
          "هزینه واقعی",
          "بودجه مصوب"
        ],
        "example": [
          110,
          100
        ],
        "unit": "%",
        "direction": "down",
        "target": 0
      },
      {
        "id": "dso",
        "fa": "دوره وصول مطالبات",
        "en": "DSO",
        "desc": "متوسط روزهای وصول؛ فروش نسیه همان دوره",
        "kind": "days",
        "fields": [
          "متوسط مطالبات تجاری",
          "فروش نسیه خالص",
          "روزهای دوره"
        ],
        "example": [
          150,
          900,
          90
        ],
        "unit": "روز",
        "direction": "down",
        "target": 20
      }
    ]
  },
  {
    "id": "sales",
    "fa": "بازاریابی و فروش",
    "items": [
      {
        "id": "ach",
        "fa": "تحقق هدف فروش",
        "en": "Sales Attainment",
        "desc": "فروش واقعی نسبت به هدف دوره",
        "kind": "pct",
        "fields": [
          "فروش واقعی",
          "هدف فروش"
        ],
        "example": [
          900,
          1000
        ],
        "unit": "%",
        "direction": "up",
        "target": 100
      },
      {
        "id": "conv",
        "fa": "نرخ تبدیل",
        "en": "Conversion Rate",
        "desc": "نسبت فرصت‌های تبدیل‌شده به فرصت‌های واجد شرایط؛ مبنای شمارش یکسان",
        "kind": "bounded",
        "fields": [
          "تعداد تبدیل",
          "تعداد فرصت واجد شرایط"
        ],
        "example": [
          30,
          200
        ],
        "unit": "%",
        "direction": "up",
        "target": 18
      },
      {
        "id": "aov",
        "fa": "متوسط ارزش سفارش",
        "en": "AOV",
        "desc": "درآمد خالص سفارش‌ها به تعداد سفارش",
        "kind": "ratio",
        "fields": [
          "درآمد خالص سفارش‌ها (میلیون تومان)",
          "تعداد سفارش"
        ],
        "example": [
          600,
          120
        ],
        "unit": "میلیون تومان",
        "direction": "up",
        "target": 5
      },
      {
        "id": "cac",
        "fa": "هزینه جذب مشتری",
        "en": "CAC",
        "desc": "هزینه جذب منتسب به مشتریان جدید همان گروه",
        "kind": "ratio",
        "fields": [
          "هزینه جذب (میلیون تومان)",
          "مشتریان جدید"
        ],
        "example": [
          90,
          30
        ],
        "unit": "میلیون تومان",
        "direction": "down",
        "target": 3
      },
      {
        "id": "roas",
        "fa": "بازده هزینه تبلیغات",
        "en": "ROAS",
        "desc": "درآمد منتسب به تبلیغ نسبت به هزینه آن؛ سود نیست",
        "kind": "ratio",
        "fields": [
          "درآمد منتسب به تبلیغ",
          "هزینه تبلیغ"
        ],
        "example": [
          300,
          100
        ],
        "unit": "برابر",
        "direction": "up",
        "target": 3
      },
      {
        "id": "romi",
        "fa": "بازده سرمایه‌گذاری بازاریابی",
        "en": "ROMI",
        "desc": "سود مشارکت افزایشی پیش از هزینه بازاریابی، منهای هزینه بازاریابی",
        "kind": "growth",
        "fields": [
          "سود مشارکت افزایشی قبل از هزینه بازاریابی",
          "هزینه بازاریابی"
        ],
        "example": [
          130,
          100
        ],
        "unit": "%",
        "direction": "up",
        "target": 20
      },
      {
        "id": "win",
        "fa": "نرخ برد فرصت فروش",
        "en": "Win Rate",
        "desc": "فرصت‌های برنده نسبت به کل فرصت‌های بسته‌شده",
        "kind": "bounded",
        "fields": [
          "فرصت برنده",
          "کل فرصت بسته‌شده"
        ],
        "example": [
          24,
          60
        ],
        "unit": "%",
        "direction": "up",
        "target": 40
      },
      {
        "id": "ctr",
        "fa": "نرخ کلیک",
        "en": "CTR",
        "desc": "کلیک نسبت به نمایش در یک کمپین",
        "kind": "bounded",
        "fields": [
          "کلیک",
          "نمایش"
        ],
        "example": [
          200,
          10000
        ],
        "unit": "%",
        "direction": "up",
        "target": 2
      }
    ]
  },
  {
    "id": "customer",
    "fa": "مشتری و تجربه مشتری",
    "items": [
      {
        "id": "csat",
        "fa": "رضایت مشتری",
        "en": "CSAT",
        "desc": "پاسخ‌های راضی و بسیار راضی نسبت به پاسخ معتبر",
        "kind": "bounded",
        "fields": [
          "پاسخ راضی",
          "کل پاسخ معتبر"
        ],
        "example": [
          80,
          100
        ],
        "unit": "%",
        "direction": "up",
        "target": 85
      },
      {
        "id": "nps",
        "fa": "شاخص خالص مروجان",
        "en": "NPS",
        "desc": "مروج ۹–۱۰، منتقد ۰–۶، منفعل ۷–۸",
        "kind": "nps",
        "fields": [
          "تعداد مروج",
          "تعداد منتقد",
          "کل پاسخ معتبر"
        ],
        "example": [
          60,
          20,
          100
        ],
        "unit": "امتیاز",
        "direction": "up",
        "target": 45
      },
      {
        "id": "churn",
        "fa": "نرخ ریزش مشتری",
        "en": "Customer Churn",
        "desc": "مشتریان ازدست‌رفته از گروه موجود ابتدای دوره",
        "kind": "bounded",
        "fields": [
          "مشتریان ازدست‌رفته",
          "مشتریان ابتدای دوره"
        ],
        "example": [
          8,
          200
        ],
        "unit": "%",
        "direction": "down",
        "target": 4
      },
      {
        "id": "repeat",
        "fa": "نرخ خرید مجدد",
        "en": "Repeat Purchase Rate",
        "desc": "مشتریان دارای بیش از یک خرید در دوره نسبت به مشتریان دوره",
        "kind": "bounded",
        "fields": [
          "مشتریان خرید مجدد",
          "کل مشتریان دوره"
        ],
        "example": [
          40,
          100
        ],
        "unit": "%",
        "direction": "up",
        "target": 40
      },
      {
        "id": "sla",
        "fa": "حل شکایت در مهلت مقرر",
        "en": "Complaint SLA",
        "desc": "شکایت‌های حل‌شده در مهلت نسبت به شکایت‌های سررسیدشده",
        "kind": "bounded",
        "fields": [
          "شکایت حل‌شده در مهلت",
          "شکایت سررسیدشده"
        ],
        "example": [
          90,
          100
        ],
        "unit": "%",
        "direction": "up",
        "target": 95
      },
      {
        "id": "response",
        "fa": "میانگین زمان پاسخ",
        "en": "First Response Time",
        "desc": "زمان پاسخ اولیه پرونده‌ها، نه زمان حل کامل",
        "kind": "ratio",
        "fields": [
          "مجموع زمان پاسخ اولیه (ساعت)",
          "تعداد پرونده پاسخ‌داده‌شده"
        ],
        "example": [
          90,
          30
        ],
        "unit": "ساعت",
        "direction": "down",
        "target": 3
      }
    ]
  },
  {
    "id": "hr",
    "fa": "منابع انسانی و توسعه سازمانی",
    "items": [
      {
        "id": "turnover",
        "fa": "نرخ ترک خدمت",
        "en": "Employee Turnover",
        "desc": "خروج کارکنان تقسیم بر میانگین تعداد کارکنان همان دوره",
        "kind": "pct",
        "fields": [
          "تعداد خروج",
          "میانگین تعداد کارکنان"
        ],
        "example": [
          8,
          200
        ],
        "unit": "%",
        "direction": "down",
        "target": 4
      },
      {
        "id": "absence",
        "fa": "نرخ غیبت",
        "en": "Absenteeism",
        "desc": "ساعات غیبت تعریف‌شده نسبت به ساعات کاری برنامه‌ریزی‌شده",
        "kind": "bounded",
        "fields": [
          "ساعت غیبت",
          "ساعت برنامه‌ریزی‌شده"
        ],
        "example": [
          150,
          10000
        ],
        "unit": "%",
        "direction": "down",
        "target": 2
      },
      {
        "id": "hire",
        "fa": "میانگین زمان جذب",
        "en": "Time to Fill",
        "desc": "از تأیید درخواست تا پذیرش پیشنهاد؛ فقط موقعیت‌های تکمیل‌شده",
        "kind": "ratio",
        "fields": [
          "مجموع روزهای جذب",
          "تعداد موقعیت تکمیل‌شده"
        ],
        "example": [
          240,
          8
        ],
        "unit": "روز",
        "direction": "down",
        "target": 30
      },
      {
        "id": "cph",
        "fa": "هزینه جذب هر نفر",
        "en": "Cost per Hire",
        "desc": "مجموع هزینه داخلی و خارجی جذب نسبت به استخدام",
        "kind": "ratio",
        "fields": [
          "هزینه جذب (میلیون تومان)",
          "تعداد استخدام"
        ],
        "example": [
          120,
          8
        ],
        "unit": "میلیون تومان",
        "direction": "down",
        "target": 15
      },
      {
        "id": "training",
        "fa": "سرانه آموزش",
        "en": "Training Hours per Employee",
        "desc": "ساعات نفرآموزش نسبت به میانگین تعداد کارکنان",
        "kind": "ratio",
        "fields": [
          "مجموع نفرساعت آموزش",
          "میانگین تعداد کارکنان"
        ],
        "example": [
          1200,
          200
        ],
        "unit": "ساعت",
        "direction": "up",
        "target": 6
      },
      {
        "id": "coverage",
        "fa": "پوشش برنامه توسعه فردی",
        "en": "IDP Coverage",
        "desc": "کارکنان دارای برنامه توسعه فعال نسبت به مشمولان",
        "kind": "bounded",
        "fields": [
          "کارکنان دارای IDP",
          "کارکنان مشمول"
        ],
        "example": [
          70,
          100
        ],
        "unit": "%",
        "direction": "up",
        "target": 80
      },
      {
        "id": "engagement",
        "fa": "نرخ پاسخ مثبت مشارکت",
        "en": "Engagement Favorability",
        "desc": "پاسخ‌های مثبت به گویه‌های تعریف‌شده نسبت به پاسخ‌های معتبر؛ نه نمره استاندارد",
        "kind": "bounded",
        "fields": [
          "پاسخ مثبت",
          "کل پاسخ معتبر"
        ],
        "example": [
          360,
          500
        ],
        "unit": "%",
        "direction": "up",
        "target": 75
      },
      {
        "id": "succession",
        "fa": "پوشش جانشین‌پروری",
        "en": "Succession Coverage",
        "desc": "نقش‌های حیاتی دارای جانشین آماده نسبت به همه نقش‌های حیاتی",
        "kind": "bounded",
        "fields": [
          "نقش دارای جانشین آماده",
          "نقش حیاتی"
        ],
        "example": [
          6,
          10
        ],
        "unit": "%",
        "direction": "up",
        "target": 80
      }
    ]
  },
  {
    "id": "operations",
    "fa": "عملیات، تولید و کیفیت",
    "items": [
      {
        "id": "oee",
        "fa": "اثربخشی کلی تجهیزات",
        "en": "OEE",
        "desc": "حاصل‌ضرب دسترس‌پذیری، عملکرد و کیفیت",
        "kind": "oee",
        "fields": [
          "دسترس‌پذیری (٪)",
          "عملکرد (٪)",
          "کیفیت (٪)"
        ],
        "example": [
          90,
          95,
          99
        ],
        "unit": "%",
        "direction": "up",
        "target": 85
      },
      {
        "id": "output",
        "fa": "بهره‌وری نیروی کار",
        "en": "Labor Productivity",
        "desc": "خروجی سالم بر نفرساعت؛ واحد خروجی را ثابت نگه دارید",
        "kind": "ratio",
        "fields": [
          "تعداد خروجی سالم",
          "نفرساعت کار"
        ],
        "example": [
          800,
          400
        ],
        "unit": "واحد/ساعت",
        "direction": "up",
        "target": 2
      },
      {
        "id": "fpy",
        "fa": "بازده عبور اول",
        "en": "First Pass Yield",
        "desc": "محصول سالم بدون دوباره‌کاری نسبت به کل ورودی فرایند",
        "kind": "bounded",
        "fields": [
          "تعداد سالم بدون دوباره‌کاری",
          "کل ورودی"
        ],
        "example": [
          950,
          1000
        ],
        "unit": "%",
        "direction": "up",
        "target": 98
      },
      {
        "id": "defect",
        "fa": "نرخ اقلام معیوب",
        "en": "Defective Rate",
        "desc": "اقلام معیوب نسبت به کل اقلام بازرسی‌شده",
        "kind": "bounded",
        "fields": [
          "اقلام معیوب",
          "اقلام بازرسی‌شده"
        ],
        "example": [
          25,
          1000
        ],
        "unit": "%",
        "direction": "down",
        "target": 2
      },
      {
        "id": "mtbf",
        "fa": "میانگین زمان بین خرابی‌ها",
        "en": "MTBF",
        "desc": "زمان کارکرد تجهیزات تعمیرپذیر نسبت به تعداد خرابی",
        "kind": "ratio",
        "fields": [
          "ساعات کارکرد",
          "تعداد خرابی"
        ],
        "example": [
          500,
          5
        ],
        "unit": "ساعت",
        "direction": "up",
        "target": 100
      },
      {
        "id": "mttr",
        "fa": "میانگین زمان تعمیر",
        "en": "MTTR",
        "desc": "مجموع زمان تعمیر نسبت به تعداد تعمیر تکمیل‌شده",
        "kind": "ratio",
        "fields": [
          "ساعات تعمیر",
          "تعداد تعمیر تکمیل‌شده"
        ],
        "example": [
          20,
          5
        ],
        "unit": "ساعت",
        "direction": "down",
        "target": 4
      },
      {
        "id": "cycle",
        "fa": "میانگین زمان چرخه",
        "en": "Cycle Time",
        "desc": "مجموع زمان چرخه تکمیل‌شده به تعداد خروجی‌ها",
        "kind": "ratio",
        "fields": [
          "مجموع زمان چرخه (دقیقه)",
          "تعداد چرخه"
        ],
        "example": [
          500,
          100
        ],
        "unit": "دقیقه",
        "direction": "down",
        "target": 5
      },
      {
        "id": "plan",
        "fa": "تحقق برنامه تولید",
        "en": "Production Attainment",
        "desc": "تولید واقعی سالم نسبت به برنامه تولید سالم",
        "kind": "pct",
        "fields": [
          "تولید واقعی سالم",
          "برنامه تولید سالم"
        ],
        "example": [
          900,
          1000
        ],
        "unit": "%",
        "direction": "up",
        "target": 100
      }
    ]
  },
  {
    "id": "supply",
    "fa": "زنجیره تأمین و تدارکات",
    "items": [
      {
        "id": "otif",
        "fa": "تحویل کامل و به‌موقع",
        "en": "OTIF",
        "desc": "سفارش‌های کامل و به‌موقع نسبت به کل سفارش‌های سررسیدشده",
        "kind": "bounded",
        "fields": [
          "سفارش کامل و به‌موقع",
          "کل سفارش سررسیدشده"
        ],
        "example": [
          95,
          100
        ],
        "unit": "%",
        "direction": "up",
        "target": 98
      },
      {
        "id": "inv",
        "fa": "گردش موجودی",
        "en": "Inventory Turnover",
        "desc": "بهای کالای فروش‌رفته نسبت به متوسط موجودی به بهای تمام‌شده؛ برای همان دوره",
        "kind": "ratio",
        "fields": [
          "بهای کالای فروش‌رفته",
          "متوسط موجودی"
        ],
        "example": [
          900,
          150
        ],
        "unit": "بار در دوره",
        "direction": "up",
        "target": 6
      },
      {
        "id": "stockout",
        "fa": "نرخ عدم موجودی",
        "en": "Stockout Rate",
        "desc": "خطوط درخواست تأمین‌نشده به علت نبود موجودی نسبت به کل خطوط درخواست",
        "kind": "bounded",
        "fields": [
          "خطوط بدون موجودی",
          "کل خطوط درخواست"
        ],
        "example": [
          12,
          300
        ],
        "unit": "%",
        "direction": "down",
        "target": 3
      },
      {
        "id": "supplier",
        "fa": "تحویل به‌موقع تأمین‌کننده",
        "en": "Supplier OTD",
        "desc": "تحویل‌های به‌موقع نسبت به تحویل‌های سررسیدشده",
        "kind": "bounded",
        "fields": [
          "تحویل به‌موقع",
          "تحویل سررسیدشده"
        ],
        "example": [
          90,
          100
        ],
        "unit": "%",
        "direction": "up",
        "target": 95
      }
    ]
  },
  {
    "id": "strategy",
    "fa": "راهبرد، پروژه و حاکمیت",
    "items": [
      {
        "id": "milestone",
        "fa": "تحقق نقاط عطف پروژه",
        "en": "Milestone Attainment",
        "desc": "نقاط عطف تحقق‌یافته در موعد نسبت به سررسیدشده",
        "kind": "bounded",
        "fields": [
          "نقاط عطف تحقق‌یافته در موعد",
          "نقاط عطف سررسیدشده"
        ],
        "example": [
          8,
          10
        ],
        "unit": "%",
        "direction": "up",
        "target": 90
      },
      {
        "id": "kr",
        "fa": "تحقق نتیجه کلیدی افزایشی",
        "en": "KR Progress",
        "desc": "پیشرفت از خط پایه تا هدف؛ فقط KR افزایشی، مقدار بالاتر از ۱۰۰ مجاز",
        "kind": "kr",
        "fields": [
          "خط پایه",
          "مقدار فعلی",
          "هدف"
        ],
        "example": [
          40,
          70,
          100
        ],
        "unit": "%",
        "direction": "up",
        "target": 100
      },
      {
        "id": "action",
        "fa": "تکمیل اقدامات اصلاحی در موعد",
        "en": "Action Closure",
        "desc": "اقدامات اصلاحی بسته‌شده در موعد به اقدامات سررسیدشده",
        "kind": "bounded",
        "fields": [
          "اقدام بسته‌شده در موعد",
          "اقدام سررسیدشده"
        ],
        "example": [
          15,
          20
        ],
        "unit": "%",
        "direction": "up",
        "target": 90
      },
      {
        "id": "risk",
        "fa": "پوشش برنامه پاسخ ریسک",
        "en": "Risk Response Coverage",
        "desc": "ریسک‌های اولویت‌دار دارای برنامه پاسخ نسبت به کل ریسک‌های اولویت‌دار",
        "kind": "bounded",
        "fields": [
          "ریسک دارای برنامه پاسخ",
          "ریسک اولویت‌دار"
        ],
        "example": [
          18,
          20
        ],
        "unit": "%",
        "direction": "up",
        "target": 100
      }
    ]
  },
  {
    "id": "digital",
    "fa": "فناوری اطلاعات و تحول دیجیتال",
    "items": [
      {
        "id": "uptime",
        "fa": "دسترس‌پذیری خدمت",
        "en": "Service Availability",
        "desc": "زمان دسترس‌پذیر نسبت به زمان خدمت توافق‌شده",
        "kind": "bounded",
        "fields": [
          "زمان دسترس‌پذیر (ساعت)",
          "زمان خدمت توافق‌شده (ساعت)"
        ],
        "example": [
          719,
          720
        ],
        "unit": "%",
        "direction": "up",
        "target": 99.9
      },
      {
        "id": "inc",
        "fa": "رفع رخداد در مهلت",
        "en": "Incident SLA",
        "desc": "رخدادهای رفع‌شده در مهلت نسبت به رخدادهای سررسیدشده",
        "kind": "bounded",
        "fields": [
          "رخداد رفع‌شده در مهلت",
          "رخداد سررسیدشده"
        ],
        "example": [
          46,
          50
        ],
        "unit": "%",
        "direction": "up",
        "target": 95
      },
      {
        "id": "adoption",
        "fa": "پذیرش ابزار دیجیتال",
        "en": "Digital Adoption",
        "desc": "کاربران فعال طبق تعریف مشخص نسبت به کاربران هدف",
        "kind": "bounded",
        "fields": [
          "کاربر فعال",
          "کاربر هدف"
        ],
        "example": [
          150,
          200
        ],
        "unit": "%",
        "direction": "up",
        "target": 80
      },
      {
        "id": "patch",
        "fa": "پوشش اصلاحیه امنیتی",
        "en": "Patch Compliance",
        "desc": "دارایی‌های مشمول با اصلاحیه به‌روز نسبت به کل دارایی‌های مشمول",
        "kind": "bounded",
        "fields": [
          "دارایی به‌روز",
          "دارایی مشمول"
        ],
        "example": [
          92,
          100
        ],
        "unit": "%",
        "direction": "up",
        "target": 95
      }
    ]
  }
];
