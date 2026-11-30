/* APQC PCF level 1 mapping; original HB measures, not APQC licensed measure definitions. Suggested Parmenter types require local validation. */
window.HB_KPI_GROUPS=[
  {
    "id": "1.0",
    "fa": "1.0 · تدوین چشم‌انداز و راهبرد",
    "en": "Develop Vision and Strategy",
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
        "target": 90,
        "financial": false,
        "suggested": "PI"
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
        "target": 100,
        "financial": false,
        "suggested": "RI"
      }
    ]
  },
  {
    "id": "2.0",
    "fa": "2.0 · توسعه و مدیریت محصولات و خدمات",
    "en": "Develop and Manage Products and Services",
    "items": [
      {
        "id": "development-late",
        "fa": "طرح‌های توسعه محصول عقب‌افتاده",
        "en": "Overdue Product Development Milestones",
        "desc": "تعداد نقاط عطف توسعه محصول که در پایان دوره سررسید شده ولی تکمیل نشده‌اند.",
        "kind": "count",
        "fields": [
          "تعداد نقاط عطف عقب‌افتاده"
        ],
        "example": [
          3
        ],
        "unit": "مورد",
        "direction": "down",
        "target": 0,
        "suggested": "PI",
        "financial": false
      },
      {
        "id": "launch",
        "fa": "تحقق عرضه به‌موقع محصول",
        "en": "On-time Product Launch",
        "desc": "محصولات عرضه‌شده در موعد به محصولات دارای سررسید عرضه در دوره.",
        "kind": "bounded",
        "fields": [
          "عرضه به‌موقع",
          "عرضه سررسیدشده"
        ],
        "example": [
          8,
          10
        ],
        "unit": "%",
        "direction": "up",
        "target": 90,
        "suggested": "RI",
        "financial": false
      }
    ]
  },
  {
    "id": "3.0",
    "fa": "3.0 · بازاریابی و فروش محصولات و خدمات",
    "en": "Market and Sell Products and Services",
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
        "target": 100,
        "financial": false,
        "suggested": "KRI"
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
        "target": 18,
        "financial": false,
        "suggested": "RI"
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
        "target": 5,
        "financial": true,
        "suggested": "RI"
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
        "target": 3,
        "financial": true,
        "suggested": "RI"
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
        "target": 3,
        "financial": true,
        "suggested": "RI"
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
        "target": 20,
        "financial": true,
        "suggested": "RI"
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
        "target": 40,
        "financial": false,
        "suggested": "RI"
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
        "target": 2,
        "financial": false,
        "suggested": "RI"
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
        "target": 40,
        "financial": false,
        "suggested": "RI"
      },
      {
        "id": "key-visits",
        "fa": "ملاقات‌های برنامه‌ریزی‌شده با مشتریان کلیدی",
        "en": "Planned Key Customer Meetings",
        "desc": "تعداد ملاقات‌های تأییدشده آتی با مشتریان کلیدی در افق تعریف‌شده؛ کیفیت تعامل نیز پایش شود.",
        "kind": "count",
        "fields": [
          "تعداد ملاقات تأییدشده"
        ],
        "example": [
          6
        ],
        "unit": "مورد",
        "direction": "up",
        "target": 8,
        "suggested": "PI",
        "financial": false
      }
    ]
  },
  {
    "id": "4.0",
    "fa": "4.0 · تحویل محصولات فیزیکی",
    "en": "Deliver Physical Products",
    "items": [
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
        "target": 2,
        "financial": false,
        "suggested": "PI"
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
        "target": 98,
        "financial": false,
        "suggested": "PI"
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
        "target": 2,
        "financial": false,
        "suggested": "PI"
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
        "target": 5,
        "financial": false,
        "suggested": "PI"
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
        "target": 100,
        "financial": false,
        "suggested": "PI"
      },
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
        "target": 98,
        "financial": false,
        "suggested": "KRI"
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
        "target": 6,
        "financial": true,
        "suggested": "RI"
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
        "target": 3,
        "financial": false,
        "suggested": "PI"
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
        "target": 95,
        "financial": false,
        "suggested": "PI"
      },
      {
        "id": "late-key-delivery",
        "fa": "سفارش‌های معوق مشتریان کلیدی",
        "en": "Late Deliveries to Key Customers",
        "desc": "تعداد سفارش‌های سررسیدشده و هنوز تحویل‌نشده مشتریان کلیدی.",
        "kind": "count",
        "fields": [
          "تعداد سفارش معوق"
        ],
        "example": [
          2
        ],
        "unit": "مورد",
        "direction": "down",
        "target": 0,
        "suggested": "PI",
        "financial": false
      }
    ]
  },
  {
    "id": "5.0",
    "fa": "5.0 · ارائه خدمات",
    "en": "Deliver Services",
    "items": [
      {
        "id": "service-late",
        "fa": "خدمات مشتریان کلیدی در معرض تأخیر",
        "en": "Key Customer Services at Risk",
        "desc": "خدمات باز مشتریان کلیدی که طبق معیار مصوب در معرض نقض موعد هستند.",
        "kind": "count",
        "fields": [
          "تعداد خدمات در معرض تأخیر"
        ],
        "example": [
          4
        ],
        "unit": "مورد",
        "direction": "down",
        "target": 0,
        "suggested": "PI",
        "financial": false
      },
      {
        "id": "service-ontime",
        "fa": "تحویل به‌موقع خدمت",
        "en": "On-time Service Delivery",
        "desc": "خدمات تحویل‌شده در موعد نسبت به خدمات سررسیدشده.",
        "kind": "bounded",
        "fields": [
          "خدمت به‌موقع",
          "خدمت سررسیدشده"
        ],
        "example": [
          95,
          100
        ],
        "unit": "%",
        "direction": "up",
        "target": 98,
        "suggested": "RI",
        "financial": false
      }
    ]
  },
  {
    "id": "6.0",
    "fa": "6.0 · مدیریت خدمات مشتری",
    "en": "Manage Customer Service",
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
        "target": 85,
        "financial": false,
        "suggested": "KRI"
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
        "target": 45,
        "financial": false,
        "suggested": "KRI"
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
        "target": 4,
        "financial": false,
        "suggested": "KRI"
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
        "target": 95,
        "financial": false,
        "suggested": "PI"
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
        "target": 3,
        "financial": false,
        "suggested": "PI"
      }
    ]
  },
  {
    "id": "7.0",
    "fa": "7.0 · توسعه و مدیریت سرمایه انسانی",
    "en": "Develop and Manage Human Capital",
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
        "target": 4,
        "financial": false,
        "suggested": "KRI"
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
        "target": 2,
        "financial": false,
        "suggested": "RI"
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
        "target": 30,
        "financial": false,
        "suggested": "PI"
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
        "target": 15,
        "financial": true,
        "suggested": "RI"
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
        "target": 6,
        "financial": false,
        "suggested": "PI"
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
        "target": 80,
        "financial": false,
        "suggested": "PI"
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
        "target": 75,
        "financial": false,
        "suggested": "RI"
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
        "target": 80,
        "financial": false,
        "suggested": "PI"
      },
      {
        "id": "key-resign",
        "fa": "اعلام استعفای کارکنان نقش‌های حیاتی",
        "en": "Critical-role Resignations Today",
        "desc": "تعداد کارکنان نقش‌های از پیش تعریف‌شده حیاتی که در دوره اعلام استعفا کرده‌اند؛ بدون محدودکردن حق استعفا.",
        "kind": "count",
        "fields": [
          "تعداد اعلام استعفا"
        ],
        "example": [
          1
        ],
        "unit": "نفر",
        "direction": "down",
        "target": 0,
        "suggested": "PI",
        "financial": false
      }
    ]
  },
  {
    "id": "8.0",
    "fa": "8.0 · مدیریت فناوری اطلاعات",
    "en": "Manage Information Technology",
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
        "target": 99.9,
        "financial": false,
        "suggested": "PI"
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
        "target": 95,
        "financial": false,
        "suggested": "PI"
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
        "target": 95,
        "financial": false,
        "suggested": "PI"
      },
      {
        "id": "inc-critical",
        "fa": "رخدادهای بحرانی باز فناوری اطلاعات",
        "en": "Open Critical IT Incidents",
        "desc": "تعداد رخدادهای باز با شدت بحرانی طبق تعریف سازمان.",
        "kind": "count",
        "fields": [
          "تعداد رخداد بحرانی باز"
        ],
        "example": [
          1
        ],
        "unit": "مورد",
        "direction": "down",
        "target": 0,
        "suggested": "PI",
        "financial": false
      }
    ]
  },
  {
    "id": "9.0",
    "fa": "9.0 · مدیریت منابع مالی",
    "en": "Manage Financial Resources",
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
        "target": 1200,
        "financial": true,
        "suggested": "KRI"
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
        "target": 15,
        "financial": true,
        "suggested": "KRI"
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
        "target": 30,
        "financial": true,
        "suggested": "KRI"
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
        "target": 15,
        "financial": true,
        "suggested": "KRI"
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
        "target": 10,
        "financial": true,
        "suggested": "KRI"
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
        "target": 1.5,
        "financial": true,
        "suggested": "KRI"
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
        "target": 15,
        "financial": true,
        "suggested": "KRI"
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
        "target": 16,
        "financial": true,
        "suggested": "KRI"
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
        "target": 0,
        "financial": true,
        "suggested": "RI"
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
        "target": 20,
        "financial": true,
        "suggested": "RI"
      }
    ]
  },
  {
    "id": "10.0",
    "fa": "10.0 · تحصیل، احداث و مدیریت دارایی‌ها",
    "en": "Acquire, Construct, and Manage Assets",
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
        "target": 85,
        "financial": false,
        "suggested": "KRI"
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
        "target": 100,
        "financial": false,
        "suggested": "RI"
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
        "target": 4,
        "financial": false,
        "suggested": "PI"
      },
      {
        "id": "pm-overdue",
        "fa": "سرویس‌های پیشگیرانه معوق تجهیزات حیاتی",
        "en": "Overdue Critical Asset Maintenance",
        "desc": "تعداد فعالیت‌های نگهداری پیشگیرانه سررسیدشده و ناتمام تجهیزات حیاتی؛ ایمنی مقدم بر سرعت است.",
        "kind": "count",
        "fields": [
          "تعداد فعالیت معوق"
        ],
        "example": [
          3
        ],
        "unit": "مورد",
        "direction": "down",
        "target": 0,
        "suggested": "PI",
        "financial": false
      }
    ]
  },
  {
    "id": "11.0",
    "fa": "11.0 · مدیریت ریسک، انطباق، اصلاح و تاب‌آوری سازمان",
    "en": "Manage Enterprise Risk, Compliance, Remediation, and Resiliency",
    "items": [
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
        "target": 100,
        "financial": false,
        "suggested": "PI"
      },
      {
        "id": "risk-overdue",
        "fa": "اقدامات بحرانی ریسک معوق",
        "en": "Overdue Critical Risk Actions",
        "desc": "تعداد اقدامات کاهش ریسک حیاتی که سررسید شده و هنوز تأیید تکمیل ندارند.",
        "kind": "count",
        "fields": [
          "تعداد اقدام معوق"
        ],
        "example": [
          2
        ],
        "unit": "مورد",
        "direction": "down",
        "target": 0,
        "suggested": "PI",
        "financial": false
      }
    ]
  },
  {
    "id": "12.0",
    "fa": "12.0 · مدیریت روابط بیرونی",
    "en": "Manage External Relationships",
    "items": [
      {
        "id": "partner-overdue",
        "fa": "تعهدات معوق شرکای کلیدی",
        "en": "Overdue Key Partner Commitments",
        "desc": "تعهدات سررسیدشده و انجام‌نشده در برابر شرکای کلیدی.",
        "kind": "count",
        "fields": [
          "تعداد تعهدات معوق"
        ],
        "example": [
          2
        ],
        "unit": "مورد",
        "direction": "down",
        "target": 0,
        "suggested": "PI",
        "financial": false
      },
      {
        "id": "partner-met",
        "fa": "تحقق تعهدات شرکای راهبردی",
        "en": "Strategic Partner Commitment Fulfillment",
        "desc": "تعهدات تکمیل‌شده در موعد نسبت به تعهدات سررسیدشده.",
        "kind": "bounded",
        "fields": [
          "تعهد انجام‌شده در موعد",
          "تعهد سررسیدشده"
        ],
        "example": [
          9,
          10
        ],
        "unit": "%",
        "direction": "up",
        "target": 95,
        "suggested": "RI",
        "financial": false
      }
    ]
  },
  {
    "id": "13.0",
    "fa": "13.0 · توسعه و مدیریت قابلیت‌های کسب‌وکار",
    "en": "Develop and Manage Business Capabilities",
    "items": [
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
        "target": 90,
        "financial": false,
        "suggested": "PI"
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
        "target": 80,
        "financial": false,
        "suggested": "PI"
      },
      {
        "id": "improve-overdue",
        "fa": "اقدامات بهبود اولویت‌دار معوق",
        "en": "Overdue Priority Improvement Actions",
        "desc": "تعداد اقدامات بهبود اولویت‌دار که سررسید شده و تکمیل نشده‌اند.",
        "kind": "count",
        "fields": [
          "تعداد اقدام معوق"
        ],
        "example": [
          4
        ],
        "unit": "مورد",
        "direction": "down",
        "target": 0,
        "suggested": "PI",
        "financial": false
      }
    ]
  }
];
