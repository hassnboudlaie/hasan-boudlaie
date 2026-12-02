(() => {
  'use strict';
  const texts = (id, label, hint) => ({id, label, hint, type:'text', required:true});
  const number = (id, label, hint, min, max) => ({id, label, hint, type:'number', required:true, min, max});
  const choice = (id, label, options, hint) => ({id, label, options, hint, type:'choice', required:true});
  const rated = (id, label, hint) => ({id, label, hint, type:'scale', required:true});
  const group = (title, fields, repeat = false) => ({title, fields, repeat});
  const report = (summary, columns, rows, suggestions = [], extra = {}) => ({summary, columns, rows, suggestions, ...extra});
  const n = value => Number(value);
  const label = (row, key) => row[key] || '—';
  const format = x => Number.isFinite(x) ? x.toLocaleString('fa-IR',{maximumFractionDigits:2}) : '—';
  const groupsOf = (items, makeFields) => items.map(([title,hint]) => group(title, makeFields(hint)));
  const samples = (titles, data) => titles.map((title,i) => ({title, groups:data[i]}));
  const evidence = { ...texts('evidence','شواهد یا توضیح','منبع، تاریخ و دامنه مشاهده را بنویسید.'), required:false };
  const example = (values, id = 'score') => values.map(value => [{[id]:String(value)}]);
  const models = {};

  const swot = [['قوت (S)','چه قابلیت داخلی به‌طور مستند به پیشبرد هدف کمک می‌کند؟'],
    ['ضعف (W)','کدام کاستی داخلی مانع پیشبرد هدف است؟'],
    ['فرصت (O)','کدام تغییر بیرونی را می‌توانید به منفعت تبدیل کنید؟'],
    ['تهدید (T)','کدام روند بیرونی ممکن است به هدف آسیب بزند؟']];
  const swotRows = (factors, weights = [5,4,5,3]) => factors.map((factor,i) => [{factor, weight:String(weights[i])}]);
  models['strategy-15'] = {
    purpose:'برای تیم راهبرد، مشاور و مدیرانی که می‌خواهند از شناخت وضعیت به گزینه‌های تصمیم برسند.',
    method:'وزن اهمیت هر عامل را از ۱ تا ۵ وارد کنید. موتور در هر خانه TOWS جفت‌ها را به ترتیب حاصل‌ضرب وزن‌ها نمایش می‌دهد. وزن‌ها برآورد تیم‌اند و جفت‌ها نقطه شروع برای طراحی گزینه‌اند.',
    source:[['Heinz Weihrich — The TOWS Matrix (1982)','https://doi.org/10.1016/0024-6301(82)90120-0']],
    groups:swot.map(([title,hint]) => group(title,[texts('factor','عامل',hint),number('weight','وزن اهمیت (۱ تا ۵)','اثر عامل بر هدف و بازه تصمیم را مبنا قرار دهید.',1,5),evidence],true)),
    examples:samples(['کارخانه مواد غذایی','بیمه‌گر منطقه‌ای','هتل ساحلی'],[
      swotRows(['شبکه توزیع سرد','ضایعات بسته‌بندی','تقاضای غذای آماده','افزایش هزینه انرژی']),
      swotRows(['پاسخ‌گویی سریع شعب','خطای ثبت خسارت','رشد تقاضای بیمه آنلاین','ورود بیمه‌گران دیجیتال']),
      swotRows(['نرخ بازگشت بالای مهمانان','کمبود ظرفیت خانه‌داری','رشد سفرهای خارج از فصل','افزایش رقابت قیمتی'])]),
    analyze(groups) {
      const factors=groups.map(rows => rows.filter(r=>r.factor && r.weight).sort((a,b)=>n(b.weight)-n(a.weight)));
      const combinations=[['SO','با تکیه بر این قوت، فرصت را دنبال کنید',0,2],['WO','برای بهره‌گیری از فرصت، این ضعف را کاهش دهید',1,2],
        ['ST','از قوت برای کاهش مواجهه با تهدید استفاده کنید',0,3],['WT','ضعف و مواجهه با تهدید را هم‌زمان کاهش دهید',1,3]];
      const matrix=combinations.map(([kind,verb,a,b])=>{
        const pairs=factors[a].flatMap(left=>factors[b].map(right=>({left,right,score:n(left.weight)*n(right.weight)})))
          .sort((x,y)=>y.score-x.score).slice(0,3);
        return [kind,pairs.map(({left,right})=>left.factor+' × '+right.factor).join('\n') || 'عامل کافی ثبت نشده است',
          pairs.length?verb+ ' — '+pairs[0].left.factor+' × '+pairs[0].right.factor:''];
      });
      return report('عوامل را مرور کنید و برای هر جفت منتخب، یک گزینه مشخص و قابل آزمون بنویسید.',
        ['دسته','عامل','وزن'],factors.flatMap((rows,i)=>rows.map(r=>[swot[i][0],r.factor,r.weight])),
        matrix.map(cell=>cell[2]).filter(Boolean),{matrix});
    }
  };

  const pestel=[['سیاسی','کدام تغییر در سیاست عمومی، تجارت یا ثبات مقرراتی اثر می‌گذارد؟'],
    ['اقتصادی','کدام تغییر در هزینه سرمایه، تقاضا، ارز یا تورم مهم است؟'],
    ['اجتماعی','کدام تغییر جمعیتی، فرهنگی یا رفتاری تقاضا را تغییر می‌دهد؟'],
    ['فناورانه','کدام فناوری مدل خدمت یا ساختار هزینه را تغییر می‌دهد؟'],
    ['زیست‌محیطی','کدام تغییر اقلیمی یا محدودیت منبع روی عملیات اثر دارد؟'],
    ['حقوقی','کدام قانون، مجوز یا تعهد قراردادی برای تصمیم تعیین‌کننده است؟']];
  const pExample = factors => factors.map((driver,i)=>[{driver,direction:i%2?'تهدید':'فرصت',impact:String(3+i%3),uncertainty:String(2+i%3),horizon:i<3?'کوتاه‌مدت':'میان‌مدت'}]);
  models['strategy-17'] = {
    purpose:'پایش محیط کلان و ساخت فهرست اولویت‌دار برای برنامه‌ریزی و سناریونویسی.',
    method:'شدت اثر و عدم‌قطعیت در مقیاس ۱ تا ۵، قضاوت کارشناسی‌اند. عوامل با اثر بالاتر در صدر می‌آیند. اثر و عدم‌قطعیت ۴ یا ۵، محرک بررسی سناریو است.',
    source:[['CIPD — PESTLE analysis','https://www.cipd.org/uk/knowledge/factsheets/pestle-analysis-factsheet/']],
    groups:pestel.map(([title,hint])=>group(title,[texts('driver','عامل قابل مشاهده',hint),choice('direction','جهت اثر',['فرصت','تهدید','دووجهی','اطلاعات کافی ندارم'],'اثر را نسبت به هدف همین ارزیابی بسنجید.'),
      number('impact','شدت اثر (۱ تا ۵)','حجم تأثیر را مستقل از اطمینان ارزیابی کنید.',1,5),
      number('uncertainty','عدم‌قطعیت (۱ تا ۵)','آیا دامنه یا زمان وقوع به شواهد بیشتری نیاز دارد؟',1,5),
      choice('horizon','افق زمانی',['کوتاه‌مدت','میان‌مدت','بلندمدت','اطلاعات کافی ندارم'],'افق را با چرخه برنامه‌ریزی سازمان هماهنگ کنید.'),evidence],true)),
    examples:samples(['پتروشیمی','هتل ساحلی','پرداخت دیجیتال'],[
      pExample(['سیاست صادرات','هزینه حمل','پذیرش صنایع مجاور','پایش هوشمند فرایند','تنش آبی','بازنگری حدود انتشار']),
      pExample(['سیاست گردشگری داخلی','توان خرید مسافران','رشد سفر خانوادگی','رزرو آنلاین','گرمای فصلی','الزامات ایمنی']),
      pExample(['سیاست حمایت از رقابت','هزینه تأمین مالی','تغییر عادت پرداخت','احراز هویت برخط','مصرف انرژی مرکز داده','مقررات حفاظت داده'])]),
    analyze(groups){
      const factors=groups.flatMap((rows,i)=>rows.filter(r=>r.driver).map(r=>({...r,category:pestel[i][0]})))
        .sort((a,b)=>n(b.impact||0)-n(a.impact||0)||n(b.uncertainty||0)-n(a.uncertainty||0));
      const watch=factors.filter(r=>n(r.impact)>=4 && n(r.uncertainty)>=4);
      return report(watch.length?format(watch.length)+' عامل پراثر و نامطمئن برای سناریونویسی شناسایی شد.':'برآورد فعلی را در تاریخ بازبینی به‌روزرسانی کنید.',
        ['بُعد','عامل','جهت','اثر','عدم‌قطعیت','افق'],factors.map(r=>[r.category,r.driver,label(r,'direction'),label(r,'impact'),label(r,'uncertainty'),label(r,'horizon')]),
        (watch.length?watch:factors).slice(0,4).map(r=>'برای «'+r.driver+'» نشانه پایش و تاریخ بازبینی تعیین کنید.'));
    }
  };

  const forces=[['رقابت میان بازیگران','شدت رقابت قیمتی، کندی رشد، شباهت پیشنهادها یا موانع خروج را بررسی کنید.'],
    ['تهدید تازه‌واردان','نیاز به سرمایه، اعتبار، مجوز، دسترسی به کانال و واکنش رقبا را بررسی کنید.'],
    ['قدرت خریداران','تمرکز خریداران، حساسیت قیمت و هزینه تغییر عرضه‌کننده را بسنجید.'],
    ['قدرت تأمین‌کنندگان','تمرکز عرضه، جایگزینی نهاده، هزینه تغییر و امکان یکپارچگی را بررسی کنید.'],
    ['تهدید جایگزین‌ها','راه دیگری را شناسایی کنید که همان نیاز را با نسبت قیمت به عملکرد قابل رقابت برطرف می‌کند.']];
  models['strategy-2'] = {
    purpose:'ارزیابی فشارهای ساختاری بر سودآوری یک صنعت مشخص برای مدیران راهبرد و سرمایه‌گذاری.',
    method:'فشار هر نیرو از ۱ تا ۵ رتبه‌بندی می‌شود. شدت ۴ یا ۵ برای بررسی اولویت دارد. جذابیت نهایی به شواهد، تعریف صنعت و واکنش راهبردی بستگی دارد.',
    source:[['Michael Porter — The Five Competitive Forces That Shape Strategy','https://hbr.org/2008/01/the-five-competitive-forces-that-shape-strategy'],
      ['Harvard Business School — The Five Forces','https://www.isc.hbs.edu/strategy/business-strategy/Pages/the-five-forces.aspx']],
    groups:groupsOf(forces,hint=>[rated('score','شدت فشار این نیرو',hint),evidence]),
    examples:samples(['تولید بسته‌بندی','بیمه خودرو','فروش آنلاین پوشاک'],[
      example([4,2,4,5,2]),example([5,2,3,2,3]),example([5,5,4,2,4])]),
    analyze(groups){
      const rows=groups.map(([r],i)=>[forces[i][0],r?.score||'—',r?.evidence||'—']);
      const high=rows.filter(r=>n(r[1])>=4).sort((a,b)=>n(b[1])-n(a[1]));
      const unknown=rows.filter(r=>!Number.isFinite(n(r[1]))).length;
      return report(high.length?format(high.length)+' نیروی پرفشار در ارزیابی دیده می‌شود.'+(unknown?' درباره '+format(unknown)+' نیرو داده کافی ثبت نشده است.':'') :
        (unknown?'برای جمع‌بندی جذابیت، شواهد نیروهای نامشخص را تکمیل کنید.':'در ارزیابی ثبت‌شده، نیرویی با فشار ۴ یا ۵ دیده نمی‌شود. فرضیات را بازبینی کنید.'),
        ['نیرو','شدت فشار','شواهد'],rows,high.map(r=>'برای «'+r[0]+'» یک راه کاهش مواجهه و یک نشانه پایش تعریف کنید.'),{meter:{column:1,max:5}});
    }
  };

  const seven=[['راهبرد','آیا اولویت‌های راهبردی مشخص‌اند و تصمیم تخصیص منابع از آن‌ها پشتیبانی می‌کند؟'],
    ['ساختار','آیا مرز نقش‌ها و حقوق تصمیم با اجرای راهبرد هم‌خوان است؟'],
    ['سیستم‌ها','آیا فرایندها و سامانه‌های روزمره رفتار مورد انتظار را پشتیبانی می‌کنند؟'],
    ['ارزش‌های مشترک','آیا در تصمیم‌های دشوار، ارزش‌های اعلام‌شده در رفتار مشاهده می‌شوند؟'],
    ['سبک مدیریت','آیا رفتار مدیران الگوی مناسبی برای تغییر موردنظر است؟'],
    ['کارکنان','آیا ترکیب و ظرفیت نیروی انسانی متناسب با نیاز است؟'],
    ['مهارت‌ها','آیا قابلیت‌های بالفعل کارکنان برای اجرای تغییر کافی است؟']];
  const sExample=(current,target)=>current.map((v,i)=>[{current:String(v),target:String(target[i])}]);
  models['people-1'] = {
    purpose:'تشخیص هم‌راستایی اجزای سازمان در آغاز پروژه تحول یا بازطراحی سازمانی.',
    method:'شکاف = وضعیت مطلوب − وضعیت موجود. مقیاس توافقی ۱ تا ۵ است. داده نامشخص در شکاف دخالت ندارد. 7S چارچوب تشخیص است و این مقیاس برای گفت‌وگوی مشاوره طراحی شده است.',
    source:[['McKinsey — The 7-S Framework','https://www.mckinsey.com/capabilities/people-and-organization/our-insights/enduring-ideas-the-7-s-framework']],
    groups:groupsOf(seven,hint=>[rated('current','هم‌راستایی فعلی',hint),rated('target','سطح مطلوب','چه سطحی برای اجرای تغییر در افق مشخص کافی است؟'),evidence]),
    examples:samples(['تحول دیجیتال بیمه','افزایش ظرفیت کارخانه','تغییر برنامه دانشگاه'],[
      sExample([4,3,2,3,2,4,2],[5,4,5,4,4,4,5]),sExample([4,4,2,4,4,2,3],[4,4,4,4,4,4,4]),sExample([3,2,3,3,4,4,2],[4,4,4,4,4,4,5])]),
    analyze(groups){
      const rows=groups.map(([r],i)=>[seven[i][0],r?.current||'—',r?.target||'—',
        r?.current && r?.target && Number.isFinite(n(r.current)-n(r.target))?n(r.target)-n(r.current):'—']);
      const gaps=rows.filter(r=>r[3]>0).sort((a,b)=>b[3]-a[3]);
      return report(gaps.length?'بزرگ‌ترین شکاف مشاهده‌شده در «'+gaps[0][0]+'» است. وابستگی آن به سایر مؤلفه‌ها را بررسی کنید.':'شواهد و توافق درباره سطح مطلوب را قبل از تصمیم مرور کنید.',
        ['مؤلفه','فعلی','مطلوب','شکاف'],rows,gaps.slice(0,3).map(r=>'با ذی‌نفعان علت و وابستگی‌های شکاف «'+r[0]+'» را بررسی کنید.'),{meter:{column:1,max:5}});
    }
  };

  const bcgGroup = group('محصول یا واحد کسب‌وکار',[texts('name','نام محصول','بازار و دوره مقایسه را در توضیحات مشخص کنید.'),
    number('growth','نرخ رشد بازار (٪)','رشد بازار مرجع را وارد کنید.',-100),number('own','سهم شما از بازار (٪)','همان بازار و دوره را به کار ببرید.',0,100),
    number('competitor','سهم بزرگ‌ترین رقیب (٪)','اگر رهبر هستید، سهم نزدیک‌ترین رقیب را وارد کنید.',0.01,100),evidence],true);
  const bcgExample=(threshold,rows)=>[[{threshold:String(threshold)}],rows.map(([name,growth,own,competitor])=>({name,growth:String(growth),own:String(own),competitor:String(competitor)}))];
  models['strategy-6'] = {
    purpose:'مرور نیازهای سرمایه‌گذاری سبد محصول با دو محور رشد بازار و سهم نسبی.',
    method:'سهم نسبی = سهم شما ÷ سهم بزرگ‌ترین رقیب. مرز سهم نسبی ۱ است و مرز رشد را متناسب با بازار خود تعیین می‌کنید. طبقه‌بندی به دامنه بازار و دوره داده حساس است.',
    source:[['BCG — The Growth Share Matrix','https://www.bcg.com/about/overview/our-history/growth-share-matrix']],
    groups:[group('مرز رشد',[number('threshold','آستانه رشد بالا (٪)','آستانه توافقی صنعت یا شرکت را وارد کنید.',-100)]),bcgGroup],
    examples:samples(['سبد محصولات غذایی','خدمات بیمه‌ای','خدمات نرم‌افزار'],[
      bcgExample(10,[['محصول آماده',16,22,18],['محصول پایه',4,34,18]]),bcgExample(12,[['بیمه آنلاین',20,10,28],['بیمه سفر',5,8,30]]),
      bcgExample(15,[['تحلیل فروش',24,18,16],['صندوق فروش',6,42,30],['اتوماسیون',17,9,28],['گزارش‌ساز',3,8,34]])]),
    analyze(groups){
      const threshold=groups[0][0]?.threshold;
      const names=['ستاره','علامت سؤال','گاو شیرده','محصول کم‌رشد و کم‌سهم'];
      const direction=['نیاز سرمایه‌گذاری و ظرفیت رشد','فرضیه رشد و مسیر کسب سهم','پایداری جریان نقد و کیفیت نگهداشت','گزینه‌های بازطراحی، واگذاری یا توقف'];
      const rows=groups[1].filter(r=>r.name && r.growth && r.own && n(r.competitor)>0 && threshold).map(r=>{
        const relative=n(r.own)/n(r.competitor);
        const cell=(n(r.growth)>=n(threshold)?0:2)+(relative>=1?0:1);
        return [r.name,format(n(r.growth)),format(relative),names[cell],direction[cell]];
      });
      return report('جایگاه‌ها را با جریان نقد و وابستگی میان محصولات تطبیق دهید.',['محصول','رشد ٪','سهم نسبی','جایگاه','موضوع بررسی'],rows,
        rows.slice(0,4).map(r=>'برای «'+r[0]+'» بررسی کنید: '+r[4]),{matrix:names.map(name=>[name,rows.filter(r=>r[3]===name).map(r=>r[0]).join('\n') || '—'])});
    }
  };

  const geCriteria = [texts('criterion','معیار','معیار مستقل و دارای تعریف قابل مقایسه انتخاب کنید.'),
    number('weight','وزن (بزرگ‌تر از صفر)','وزن‌ها نسبت به مجموع وزن‌های همان محور نرمال می‌شوند.',0.01),
    number('score','امتیاز (۱ تا ۵)','۵ یعنی جذابیت یا توان رقابتی بیشتر.',1,5),evidence];
  const geExample=(market,strength)=>[market,strength].map(rows=>rows.map(([criterion,weight,score])=>({criterion,weight:String(weight),score:String(score)})));
  models['strategy-4'] = {
    purpose:'اولویت‌گذاری یک واحد کسب‌وکار در ماتریس نه‌خانه‌ای. برای واحدهای دیگر پروژه‌ جدا بسازید و معیارها را ثابت نگه دارید.',
    method:'برای هر محور، مجموع وزن × امتیاز بر مجموع وزن تقسیم می‌شود. مرزهای نمونه ابزار کمتر از ۲٫۵، کمتر از ۳٫۵ و ۳٫۵ به بالا هستند. این مرزها قرارداد عملیاتی ابزارند.',
    source:[['McKinsey — The GE–McKinsey Nine-Box Matrix','https://www.mckinsey.com/capabilities/strategy-and-corporate-finance/our-insights/enduring-ideas-the-ge-and-mckinsey-nine-box-matrix']],
    groups:[group('جذابیت صنعت',geCriteria,true),group('توان رقابتی',geCriteria,true)],
    examples:samples(['صادرات محصولات پلیمری','خدمات هتل اقتصادی','بیمه درمان گروهی'],[
      geExample([['رشد تقاضا',3,5],['پایداری قیمت',2,3]],[['دسترسی به مشتری',3,4],['هزینه تحویل',2,4]]),
      geExample([['تقاضای فصلی',3,3],['رقابت منطقه',2,2]],[['کیفیت کانال فروش',4,2],['هزینه ثابت',1,3]]),
      geExample([['رشد کارفرمایان',3,4],['حاشیه بازار',2,4]],[['شبکه درمان',3,5],['کنترل خسارت',2,3]])]),
    analyze(groups){
      const axes=groups.map(rows=>rows.filter(r=>r.criterion&&n(r.weight)>0&&r.score));
      const averages=axes.map(rows=>rows.reduce((sum,r)=>sum+n(r.weight)*n(r.score),0)/rows.reduce((sum,r)=>sum+n(r.weight),0));
      const band=x=>x>=3.5?2:x>=2.5?1:0;
      const levels=['کم','متوسط','زیاد']; const valid=averages.every(Number.isFinite);
      const recommend=['بررسی بهره‌برداری یا خروج','سرمایه‌گذاری گزینشی','بررسی رشد و سرمایه‌گذاری'];
      const total=averages.reduce((sum,x)=>sum+band(x),0);
      const cellRecommendation=score=>recommend[score>=3?2:score===2?1:0];
      const names=['جذابیت صنعت','توان رقابتی'];
      const matrix=[2,1,0].flatMap(y=>[2,1,0].map(x=>[
        'جذابیت '+levels[y]+' / توان '+levels[x],
        (valid&&band(averages[0])===y&&band(averages[1])===x?'جایگاه این پروژه\n':'')+cellRecommendation(x+y)
      ]));
      return report(valid?cellRecommendation(total)+' · '+names.map((name,i)=>name+' '+format(averages[i])).join('، '):'برای تعیین خانه، هر دو محور را تکمیل کنید.',
        ['محور','معیار','وزن','امتیاز'],axes.flatMap((rows,i)=>rows.map(r=>[names[i],r.criterion,r.weight,r.score])),
        valid?['حساسیت نتیجه را با تغییر وزن معیارهای مورد اختلاف بررسی کنید.']:[],{matrix,columnsCount:3});
    }
  };

  const ansoff = [['نفوذ در بازار','همان محصول، همان بازار','چه چیزی می‌تواند سهم خرید مشتری فعلی را بالا ببرد؟'],
    ['توسعه بازار','همان محصول، بازار جدید','آیا بخش یا جغرافیای تازه حاضر است محصول فعلی را بخرد؟'],
    ['توسعه محصول','محصول جدید، همان بازار','چه نیاز برآورده‌نشده‌ای در مشتریان فعلی دارید؟'],
    ['تنوع‌بخشی','محصول جدید، بازار جدید','کدام قابلیت تازه و کدام فرضیه تقاضا باید آزموده شود؟']];
  const ansoffExample = (opportunities, capability) => opportunities.map((option,i)=>[{option,capability:capability[i],risk:i>1?'زیاد':'متوسط'}]);
  models['strategy-10'] = {
    purpose:'تبدیل ایده‌های رشد به چهار انتخاب محصول–بازار و ساخت آزمایش برای گزینه‌های منتخب.',
    method:'در هر خانه می‌توانید چند گزینه ثبت کنید. گزینه آماده با ریسک کم یا متوسط، نامزد آزمون زودهنگام است. ارزیابی ریسک و ظرفیت به شواهد همین سازمان متکی است.',
    source:[['H. Igor Ansoff — Strategies for Diversification (1957)','https://michiganscouting.org/wp-content/uploads/2017/11/The-Ansoff-Matrix.pdf'],
      ['H. Igor Ansoff — A Model for Diversification (1958)','https://doi.org/10.1287/mnsc.4.4.392']],
    groups:ansoff.map(([title,axis,hint])=>group(title+' · '+axis,[texts('option','گزینه رشد',hint),
      choice('capability','آمادگی قابلیت',['آماده','قابل توسعه','ناکافی','اطلاعات کافی ندارم'],'توان تیم، کانال، سرمایه و عملیات را به‌تناسب گزینه بررسی کنید.'),
      choice('risk','ریسک اجرا',['کم','متوسط','زیاد','اطلاعات کافی ندارم'],'مهم‌ترین فرضیه تائیدنشده را ثبت کنید.'),evidence],true)),
    examples:samples(['خرده‌فروشی','بیمه','دانشگاه'],[
      ansoffExample(['باشگاه خرید مجدد','عرضه در جزیره دوم','بسته اشتراکی','فروش خدمات تحویل به کسب‌وکارها'],['آماده','قابل توسعه','قابل توسعه','ناکافی']),
      ansoffExample(['تمدید آنلاین','عامل فروش در استان تازه','پوشش سایبری برای مشتری سازمانی','خدمت مدیریت ریسک بین‌المللی'],['آماده','قابل توسعه','قابل توسعه','ناکافی']),
      ansoffExample(['ثبت‌نام مجدد دانش‌آموختگان','عرضه دوره فعلی برای صنایع محلی','ریزگواهی برای دانشجویان','پلتفرم آموزش بیرونی'],['آماده','آماده','قابل توسعه','ناکافی'])]),
    analyze(groups){
      const rows=groups.flatMap((list,i)=>list.filter(r=>r.option).map(r=>[ansoff[i][0],r.option,label(r,'capability'),label(r,'risk')]));
      const favorable=rows.filter(r=>r[2]==='آماده' && ['کم','متوسط'].includes(r[3]));
      return report(favorable.length?format(favorable.length)+' گزینه آماده برای آزمون اولیه شناسایی شد.':'برای گزینه‌ها، شواهد آمادگی و ریسک را تکمیل کنید.',
        ['مسیر رشد','گزینه','آمادگی','ریسک'],rows,(favorable.length?favorable:rows).slice(0,4).map(r=>'برای «'+r[1]+'» یک فرضیه، آزمایش و معیار عبور تعیین کنید.'),
        {matrix:ansoff.map(([title])=>[title,rows.filter(r=>r[0]===title).map(r=>r[1]).join('\n')||'—'])});
    }
  };

  const pon = [['Harvard Program on Negotiation — Negotiation Preparation Checklist','https://www.pon.harvard.edu/daily/negotiation-skills-daily/negotiation-preparation-checklist/']];
  const zExample=(unit,buyer,seller,confidence)=>[[{unit,buyer:String(buyer),seller:String(seller),confidence}]];
  models['negotiation-5'] = {
    purpose:'بررسی هم‌پوشانی حدود پذیرش در مذاکره تک‌موضوعی خرید و فروش.',
    method:'کران پایین، حداقل فروشنده و کران بالا، حداکثر خریدار است. برآورد طرف مقابل ممکن است تغییر کند. در مذاکره چندموضوعی، بسته‌های مبادله را جدا بررسی کنید.',
    source:pon,
    groups:[group('حدود پذیرش',[texts('unit','واحد مشترک','قیمت نقد و شرایط تحویل یکسان را مبنا بگیرید.'),
      number('buyer','سقف پذیرش خریدار','سقف را از ارزش معامله و گزینه جایگزین استخراج کنید.',0),
      number('seller','کف پذیرش فروشنده','مقدار قطعی یا برآورد را با شواهد ثبت کنید.',0),
      choice('confidence','پشتوانه حدود پذیرش',['هر دو مستند','دست‌کم یکی برآوردی','اطلاعات کافی ندارم'],'اگر حدود قطعی نیستند، فاصله را با چند سناریو بازبینی کنید.'),evidence])],
    examples:samples(['قرارداد آموزش','خرید مواد اولیه','اجاره انبار'],[
      zExample('میلیون تومان',120,100,'هر دو مستند'),zExample('میلیون تومان در تن',18,20,'دست‌کم یکی برآوردی'),zExample('میلیون تومان در ماه',35,35,'هر دو مستند')]),
    analyze(groups){
      const row=groups[0][0]||{};
      const width=n(row.buyer)-n(row.seller);
      if(!row.buyer||!row.seller||!row.unit) return report('هر دو حد را با واحد مشترک وارد کنید.',[],[]);
      const summary=width>0?'بازه توافق از '+format(n(row.seller))+' تا '+format(n(row.buyer))+' '+row.unit :
        width===0?'توافق از نظر قیمت در یک نقطه امکان‌پذیر است.':'با حدود ثبت‌شده هم‌پوشانی وجود ندارد. فاصله '+format(-width)+' '+row.unit+' است.';
      return report((row.confidence==='هر دو مستند'?'':'نتیجه برآوردی · ')+summary,['کف فروشنده','سقف خریدار','واحد'],[[row.seller,row.buyer,row.unit]],
        [width<0?'امکان تغییر شرایط تحویل، حجم یا زمان پرداخت را بررسی کنید.':'ریسک‌ها و شروط غیرقیمتی را پیش از پیشنهاد بررسی کنید.']);
    }
  };

  const batnaExample=(unit,rows)=>[[{unit}],rows.map(([name,value,cost,ready])=>({name,value:String(value),cost:String(cost),ready}))];
  models['negotiation-4'] = {
    purpose:'مقایسه گزینه‌های عملی در صورت به نتیجه نرسیدن مذاکره برای تعیین پشتوانه تصمیم.',
    method:'ارزش خالص هر گزینه = منفعت قابل مقایسه − هزینه اجرا. ابزار گزینه‌های تأییدشده را مرتب می‌کند. امتیازهای کیفی، زمان و احتمال تحقق را در شواهد بررسی کنید.',
    source:pon,
    groups:[group('مبنای مقایسه',[texts('unit','واحد پول و افق مقایسه','برای مثال میلیون تومان طی یک سال. همه اعداد به یک مبنا نیاز دارند.')]),
      group('گزینه خارج از مذاکره',[texts('name','نام گزینه','اگر توافق نشود، در عمل چه کاری می‌توانید انجام دهید؟'),
        number('value','منفعت برآوردی','مبلغ منفعت و مفروضات خود را مشخص کنید.'),
        number('cost','هزینه اجرا','هزینه تغییر، تأخیر، انتقال یا اجرا را وارد کنید.',0),
        choice('ready','امکان اجرا',['تأیید شده','نیازمند بررسی','غیرقابل اجرا','اطلاعات کافی ندارم'],'پیشنهاد رسمی یا تأیید طرف جایگزین را بررسی کنید.'),evidence],true)],
    examples:samples(['تأمین بسته‌بندی','رزرو محل کارگاه','برون‌سپاری پشتیبانی'],[
      batnaExample('میلیون تومان در سال',[['تأمین‌کننده دوم',400,320,'تأیید شده'],['خرید موردی',350,210,'نیازمند بررسی']]),
      batnaExample('میلیون تومان برای دوره',[['فضای دانشگاه',75,40,'تأیید شده'],['هتل',90,63,'تأیید شده']]),
      batnaExample('میلیون تومان در سال',[['تیم داخلی',500,300,'تأیید شده'],['قرارداد کوتاه‌مدت',520,280,'نیازمند بررسی']])]),
    analyze(groups){
      const rows=groups[1].filter(r=>r.name&&r.value&&r.cost).map(r=>[r.name,r.ready,n(r.value)-n(r.cost)]).sort((a,b)=>b[2]-a[2]);
      const eligible=rows.filter(r=>r[1]==='تأیید شده');
      return report(eligible.length?'بالاترین ارزش خالص در میان گزینه‌های تأییدشده: '+eligible.filter(r=>r[2]===eligible[0][2]).map(r=>r[0]).join('، ') :
        'گزینه تأییدشده ثبت نشده است. پیش از مذاکره، امکان اجرای گزینه‌ها را روشن کنید.',
        ['گزینه','امکان اجرا','ارزش خالص · '+(groups[0][0]?.unit||'واحد ثبت‌شده')],rows.map(([name,ready,net])=>[name,ready||'—',format(net)]),
        ['قبل از تعیین حد پذیرش، هزینه تغییر و زمان دسترسی به گزینه جایگزین را دوباره بررسی کنید.']);
    }
  };

  const breakExample=(unit,fixed,price,variable,volume)=>[[{unit,fixed:String(fixed),price:String(price),variable:String(variable),volume:String(volume)}]];
  models['finance-4'] = {
    purpose:'محاسبه حجم سربه‌سر و حاشیه ایمنی برای یک محصول یا خدمت در یک دوره معین.',
    method:'حاشیه مشارکت = قیمت − هزینه متغیر واحد. حجم سربه‌سر = هزینه ثابت ÷ حاشیه مشارکت، گرد شده به بالا. درآمد سربه‌سر پیوسته از حجم گردنشده به دست می‌آید. فرض کنید قیمت و هزینه واحد در بازه تحلیل ثابت‌اند.',
    source:[['U.S. SBA — Break Even Calculator','https://bec.www.sba.gov/breakevenpointcalculator']],
    groups:[group('قیمت، هزینه و حجم در یک دوره',[texts('unit','واحد پول و دوره','مثلاً هزار تومان در ماه. همه ورودی‌های پولی باید همین واحد را داشته باشند.'),
      number('fixed','هزینه ثابت دوره','هزینه‌هایی مانند اجاره که در دامنه بررسی با حجم تغییر نمی‌کنند.',0),
      number('price','قیمت فروش واحد','قیمت پس از تخفیف معمول را وارد کنید.',0.01),
      number('variable','هزینه متغیر هر واحد','تولید، بسته‌بندی، کارمزد یا هزینه مستقیم هر واحد را در نظر بگیرید.',0),
      number('volume','حجم فروش پیش‌بینی‌شده','تعداد واحد در همان دوره را وارد کنید.',0),evidence])],
    examples:samples(['کارگاه آموزشی','بسته‌بندی صنعتی','فروشگاه قهوه'],[
      breakExample('هزار تومان در ماه',60000,5000,2000,26),breakExample('هزار تومان در ماه',150000,70,40,5600),breakExample('هزار تومان در ماه',80000,180,100,850)]),
    analyze(groups){
      const row=groups[0][0]||{};
      if(!['fixed','price','variable','volume'].every(k=>row[k])) return report('ورودی‌ها را تکمیل کنید.',[],[]);
      const contribution=n(row.price)-n(row.variable);
      if(contribution<=0) return report('حاشیه مشارکت مثبت نیست. افزایش حجم در این شرایط به جبران هزینه ثابت کمک نمی‌کند.',
        ['شاخص','مقدار'],[['حاشیه مشارکت هر واحد',format(contribution)]],['قیمت یا هزینه متغیر واحد را بازبینی کنید.']);
      const threshold=n(row.fixed)/contribution;
      const profit=contribution*n(row.volume)-n(row.fixed);
      const margin=n(row.volume)>0?(1-threshold/n(row.volume))*100:NaN;
      return report(profit<0?'فروش پیش‌بینی‌شده پایین‌تر از سطح سربه‌سر است.':'فروش پیش‌بینی‌شده هزینه‌های دوره را پوشش می‌دهد.',
        ['شاخص','مقدار'],[['حاشیه مشارکت هر واحد',format(contribution)],['حداقل واحد کامل',format(Math.ceil(threshold))],
          ['درآمد سربه‌سر پیوسته',format(threshold*n(row.price))],['سود عملیاتی پیش‌بینی‌شده',format(profit)],['حاشیه ایمنی (%)',format(margin)]],
        ['سناریوی کاهش قیمت یا افزایش هزینه متغیر را پیش از تصمیم بررسی کنید.'],{comparable:true});
    }
  };

  const budgetExample=(unit,rows)=>[[{unit}],rows.map(([name,kind,budget,actual])=>({name,kind,budget:String(budget),actual:String(actual)}))];
  models['finance-5'] = {
    purpose:'تشخیص انحراف درآمد و هزینه از بودجه و انتخاب اقلامی که توضیح مدیریتی می‌خواهند.',
    method:'انحراف = واقعی − بودجه. افزایش درآمد و کاهش هزینه، انحراف مساعد است. درصد نسبت به قدر مطلق بودجه محاسبه می‌شود. برای بودجه صفر، درصد تعریف نشده است. برای تفکیک اثر حجم و کارایی، بودجه منعطف را وارد کنید.',
    source:[['OpenStax — Prepare Flexible Budgets','https://openstax.org/books/principles-managerial-accounting/pages/7-4-prepare-flexible-budgets'],
      ['OpenStax — How Budgets Are Used to Evaluate Goals','https://openstax.org/books/principles-managerial-accounting/pages/7-5-explain-how-budgets-are-used-to-evaluate-goals']],
    groups:[group('دوره و واحد پول',[texts('unit','دوره، واحد پول و نوع بودجه','مثلاً آبان، میلیون تومان، بودجه منعطف.')]),
      group('ردیف بودجه',[texts('name','نام ردیف','ردیف دارای تعریف ثابت در بودجه و عملکرد باشد.'),
        choice('kind','نوع ردیف',['درآمد','هزینه'],'علامت انحراف مساعد به نوع قلم بستگی دارد.'),
        number('budget','بودجه','عدد دوره را وارد کنید.'),number('actual','عملکرد واقعی','عدد همین دوره را با مبنای حسابداری یکسان وارد کنید.'),evidence],true)],
    examples:samples(['هتل','کارگاه صنعتی','واحد آموزشی'],[
      budgetExample('مهر، میلیون تومان، ثابت',[['درآمد اقامت','درآمد',800,760],['هزینه انرژی','هزینه',100,125]]),
      budgetExample('فصل دوم، میلیون تومان، منعطف',[['مواد مصرفی','هزینه',450,410],['فروش','درآمد',720,790]]),
      budgetExample('آبان، میلیون تومان، ثابت',[['ثبت‌نام','درآمد',85,80],['نگهداری','هزینه',0,7]])]),
    analyze(groups){
      const rows=groups[1].filter(r=>r.name&&r.kind&&r.budget&&r.actual).map(r=>{
        const diff=n(r.actual)-n(r.budget);
        return {r,diff,delta:r.kind==='درآمد'?diff:-diff};
      }).sort((a,b)=>a.delta-b.delta);
      const unfavorable=rows.filter(x=>x.delta<0);
      return report(unfavorable.length?format(unfavorable.length)+' ردیف نامساعد برای بررسی ثبت شده است. واحد و دوره: '+(groups[0][0]?.unit||'—') :
        'انحراف نامساعد در ردیف‌های تکمیل‌شده دیده نمی‌شود.',
        ['ردیف','نوع','بودجه','واقعی','انحراف','درصد','نتیجه'],rows.map(({r,diff,delta})=>[r.name,r.kind,r.budget,r.actual,format(diff),
          n(r.budget)?format(100*diff/Math.abs(n(r.budget)))+'٪':'—',delta<0?'نامساعد':delta>0?'مساعد':'برابر']),
        unfavorable.slice(0,4).map(({r})=>'علت انحراف «'+r.name+'» را با بررسی حجم فعالیت، قیمت و مفروضات بودجه روشن کنید.'));
    }
  };

  const voices=[['صدای کسب‌وکار (VOB)','نتیجه راهبردی یا اقتصادی مورد انتظار و نشانه تحقق آن چیست؟'],
    ['صدای مشتری (VOC)','مشتری چه نیازی را بیان می‌کند و آن را از کدام کانال شنیده‌اید؟'],
    ['صدای کارکنان (VOE)','کارکنان کدام مانع، نیاز یا فرصت بهبود را در کار روزمره گزارش می‌کنند؟'],
    ['صدای فرایند (VOP)','چه داده‌ای ظرفیت، زمان، تغییرپذیری یا کیفیت فرایند را نشان می‌دهد؟']];
  const voiceExample=(items,conflict)=>[...items.map(([signal,indicator,current,target])=>[{signal,indicator,current:String(current),target:String(target)}]),[{first:voices[0][0],second:voices[2][0],conflict}]];
  models['four-golden-voices'] = {
    purpose:'کاربرگ مشاوره‌ای HB برای جمع‌کردن چهار دیدگاه و مستندسازی موازنه‌های مدیریتی.',
    method:'برای هر منظر، شواهد و شاخص را از همان منبع ثبت کنید. شکاف، مقدار هدف منهای مقدار فعلی است. واحدهای مختلف با هم جمع نمی‌شوند و تعارض‌ها را خود تیم ثبت می‌کند.',
    source:[['ASQ — Voice of the Customer · مرجع مکمل','https://asq.org/quality-resources/voice-of-the-customer']],
    groups:[...groupsOf(voices,hint=>[texts('signal','صدای شنیده‌شده یا یافته',hint),texts('indicator','شاخص و واحد','روش اندازه‌گیری و واحد را مشخص کنید.'),
      number('current','مقدار فعلی','مقدار مشاهده‌شده را با شواهد ثبت کنید.'),number('target','مقدار مطلوب','مقدار مطلوب را با همان واحد وارد کنید.'),evidence]),
      group('تعارض میان دو منظر',[choice('first','منظر اول',voices.map(v=>v[0]),'خواسته یا محدودیت اول را شناسایی کنید.'),
        choice('second','منظر دوم',voices.map(v=>v[0]),'دیدگاهی متفاوت را انتخاب کنید.'),
        texts('conflict','تعارض و پیامد','اگر یک منظر را بهینه کنید، چه اتفاقی برای منظر دیگر می‌افتد؟'),evidence],true)],
    examples:samples(['خسارت بیمه','تولید مواد غذایی','پذیرش هتل'],[
      voiceExample([['کنترل هزینه','هزینه رسیدگی (واحد پولی)',18,14],['پرداخت سریع','زمان پرداخت (روز)',8,5],['تراکم پرونده','پرونده روزانه کارشناس',33,25],['مراحل تکراری','نرخ دوباره‌کاری (%)',12,5]],'کاهش هزینه رسیدگی ممکن است بار کارشناسان را بالا ببرد.'),
      voiceExample([['کاهش ضایعات','ضایعات (%)',6,3],['ثبات کیفیت','مرجوعی (%)',4,1],['تعویض دشوار خط','زمان آموزش (ساعت)',3,8],['توقف مکرر','زمان تعویض (دقیقه)',70,45]],'کاهش ضایعات به زمان آموزش بیشتری در کوتاه‌مدت نیاز دارد.'),
      voiceExample([['رشد درآمد','درآمد هر اتاق (واحد پولی)',50,58],['پذیرش سریع','زمان پذیرش (دقیقه)',14,6],['ازدحام شیفت','تراکم پذیرش در ساعت',23,17],['دوباره‌کاری','تکرار ورود داده (%)',11,3]],'افزایش اشغال ممکن است تراکم هنگام پذیرش را افزایش دهد.')]),
    analyze(groups){
      const rows=voices.map(([title],i)=>{
        const r=groups[i][0]||{};
        return [title,label(r,'signal'),label(r,'indicator'),label(r,'current'),label(r,'target'),r.current&&r.target?format(n(r.target)-n(r.current)):'—'];
      });
      const conflicts=groups[4].filter(r=>r.first&&r.second&&r.first!==r.second&&r.conflict);
      return report(conflicts.length?conflicts.map(r=>r.first+' / '+r.second+' — '+r.conflict).join(' | '):'نظر هر چهار ذی‌نفع را پیش از طراحی اقدام مشترک بررسی کنید.',
        ['منظر','مشاهده','شاخص','فعلی','مطلوب','شکاف'],rows,
        conflicts.map(r=>'برای این تعارض، اقدام آزمایشی و دو معیار پایش تعیین کنید: '+r.conflict),{matrix:rows.map(r=>[r[0],r[1]])});
    }
  };


  const horizonNames = ['افق ۱ · کسب‌وکار اصلی','افق ۲ · کسب‌وکارهای در حال رشد','افق ۳ · گزینه‌های آینده'];
  const horizonPrompts = ['برای بهبود نتیجه امروز، کدام اقدام از کسب‌وکار فعلی پشتیبانی می‌کند؟',
    'کدام پیشنهاد نوپا شواهد کافی برای حرکت به‌سوی مقیاس دارد؟','کدام فرضیه ارزش آزمایش محدود دارد؟'];
  const horizonExample = (initiatives, percentages, milestones) => initiatives.map((initiative,i)=>[{initiative,share:String(percentages[i]),milestone:milestones[i]}]);
  models['strategy-1'] = {
    purpose:'سامان‌دادن سبد ابتکارها بین عملکرد امروز، رشدهای نوپا و آزمایش گزینه‌های آینده.',
    method:'افق‌ها هم‌زمان مدیریت می‌شوند. سهم منابع همه ابتکارها باید با مبنای مشترک ۱۰۰٪ شود. توزیع مطلوب را تیم بر اساس موقعیت خود تعیین می‌کند.',
    source:[['McKinsey — The Three Horizons of Growth','https://www.mckinsey.com/capabilities/strategy-and-corporate-finance/our-insights/enduring-ideas-classic-mckinsey-frameworks-that-continue-to-inform-management-thinking']],
    groups:horizonNames.map((title,i)=>group(title,[texts('initiative','نام ابتکار',horizonPrompts[i]),
      number('share','سهم از منابع سبد (٪)','برای همه ابتکارها یک مخرج ثابت مثل بودجه مصوب به کار ببرید.',0,100),
      texts('milestone','نقطه بازبینی','خروجی قابل مشاهده یا معیار ادامه، توقف یا تغییر مسیر چیست؟'),evidence],true)),
    examples:samples(['صنعت بسته‌بندی','بیمه','گردشگری'],[
      horizonExample(['کاهش زمان تعویض خط','توسعه سبد بسته‌بندی سرد','آزمایش مواد بازیافتی'],[70,22,8],['کاهش ۱۰٪ توقف','تأیید دو مشتری','نمونه آزمایشگاهی']),
      horizonExample(['کاهش زمان پرداخت خسارت','عرضه بیمه دیجیتال','آزمایش قیمت‌گذاری مبتنی بر مصرف'],[75,20,5],['پرداخت زیر پنج روز','۱۰۰ خرید آزمایشی','مرور نظر نهاد ناظر']),
      horizonExample(['افزایش رزرو مستقیم','بسته اقامت سازمانی','آزمایش بازار اقامت بلندمدت'],[60,32,8],['سهم رزرو مستقیم ۴۰٪','پنج قرارداد','سه مصاحبه خرید'])]),
    analyze(groups){
      const totals=groups.map(rows=>rows.reduce((sum,r)=>sum+n(r.share),0));
      const total=totals.reduce((sum,x)=>sum+x,0);
      return report('سهم منابع ثبت‌شده '+format(total)+'٪ است. '+(Math.abs(total-100)<0.01?'مجموع با کل منابع سبد برابر است.':'مخرج و تخصیص منابع را بازبینی کنید.'),
        ['افق','ابتکار','سهم منابع (٪)','نقطه بازبینی'],groups.flatMap((rows,i)=>rows.map(r=>[horizonNames[i],r.initiative,r.share,r.milestone])),
        horizonNames.filter((_,i)=>totals[i]===0).map(title=>'بررسی کنید آیا خالی‌بودن «'+title+'» یک انتخاب آگاهانه است.'),
        {matrix:horizonNames.map((title,i)=>[title,format(totals[i])+'٪']),columnsCount:3});
    }
  };

  const productivityExample = (definition,beforeOut,beforeIn,afterOut,afterIn) => [[{definition,beforeOut:String(beforeOut),beforeIn:String(beforeIn),afterOut:String(afterOut),afterIn:String(afterIn)}]];
  models['operations-5'] = {
    purpose:'مقایسه بهره‌وری یک نهاده در دو دوره یا دو وضعیت عملیاتی.',
    method:'بهره‌وری = خروجی ÷ نهاده. تغییر نسبی = (بهره‌وری مقایسه ÷ بهره‌وری مبنا − ۱) × ۱۰۰. تعریف خروجی، کیفیت و نهاده را برای هر دو دوره ثابت نگه دارید.',
    source:[['OECD — Measuring Productivity','https://www.oecd.org/en/publications/measuring-productivity-oecd-manual_9789264194519-en.html']],
    groups:[group('خروجی و نهاده در دو دوره',[texts('definition','تعریف و واحد خروجی و نهاده','مثلاً پرونده کامل بدون برگشت، به‌ازای نفرساعت.'),
      number('beforeOut','خروجی دوره مبنا','فقط خروجی قابل مقایسه را محاسبه کنید.',0),
      number('beforeIn','نهاده دوره مبنا','ورودی باید مثبت باشد و برای هر دو دوره واحد یکسان داشته باشد.',0.000001),
      number('afterOut','خروجی دوره مقایسه','تغییر در ترکیب یا کیفیت خروجی را در شواهد ثبت کنید.',0),
      number('afterIn','نهاده دوره مقایسه','زمان توقف یا کار غیرمستقیم را با تعریف یکسان منظور کنید.',0.000001),evidence])],
    examples:samples(['رسیدگی خسارت','تولید قطعه','آموزش سازمانی'],[
      productivityExample('پرونده معتبر به‌ازای نفرساعت',120,160,170,170),productivityExample('قطعه سالم به‌ازای ساعت دستگاه',800,50,810,60),
      productivityExample('دوره تکمیل‌شده به‌ازای نفرروز مدرس',12,24,12,24)]),
    analyze([[r]]) {
      if(!r) return report('خروجی و نهاده هر دو دوره را ثبت کنید.',[],[]);
      const base=n(r.beforeOut)/n(r.beforeIn), after=n(r.afterOut)/n(r.afterIn);
      const change=base>0?(after/base-1)*100:NaN;
      return report(r.definition+(Number.isFinite(change)?' · تغییر '+format(change)+'٪':' · مبنا صفر است و تغییر درصدی تعریف نمی‌شود.'),
        ['دوره','خروجی','نهاده','بهره‌وری'],[['مبنا',r.beforeOut,r.beforeIn,format(base)],['مقایسه',r.afterOut,r.afterIn,format(after)]],
        ['تغییر کیفیت، ترکیب کار و حجم فعالیت را پیش از نسبت‌دادن تغییر به یک اقدام بررسی کنید.']);
    }
  };

  const pdca = [['برنامه‌ریزی','مشکل و تغییر پیشنهادی','با چه فرضیه‌ای تغییر را آزمایش می‌کنید؟'],
    ['اجرا','آزمایش انجام‌شده','آزمایش را با دامنه، مکان و بازه مشخص شرح دهید.'],
    ['بررسی','مشاهده و تفسیر','آیا شواهد توضیح دیگری برای تغییر شاخص نشان می‌دهند؟'],
    ['اقدام','درس برای چرخه بعد','آزمایش را گسترش می‌دهید، اصلاح می‌کنید یا متوقف می‌کنید؟']];
  const pdcaExample = (notes, metric, baseline, target, actual, direction) => notes.map((note,i)=>i===0?[{note,metric,baseline:String(baseline),target:String(target),direction}]:
    i===2?[{note,actual:String(actual)}]:[{note}]);
  models['operations-4'] = {
    purpose:'مستندسازی یک چرخه آزمایشی بهبود برای تیم‌های عملیات، کیفیت و خدمات.',
    method:'نتیجه مشاهده‌شده با هدف و وضعیت مبنا مقایسه می‌شود. تحقق هدف برای تصمیم گسترش کافی نیست و تکرارپذیری و اثرهای جانبی باید بررسی شوند.',
    source:[['ASQ — Plan-Do-Check-Act Cycle','https://asq.org/quality-resources/pdca-cycle']],
    groups:pdca.map(([title,prompt,hint],i)=>group(title,[texts('note',prompt,hint),...(
      i===0?[texts('metric','شاخص و واحد','شاخص نتیجه را با واحد و روش اندازه‌گیری ثابت تعریف کنید.'),
        number('baseline','مقدار مبنا','مقدار مشاهده‌شده پیش از آزمایش را وارد کنید.'),
        number('target','مقدار هدف','سطح موفقیت آزمایش را پیش از اجرا تعیین کنید.'),
        choice('direction','جهت بهبود',['کمتر بهتر است','بیشتر بهتر است'],'جهت را با تعریف شاخص بررسی کنید.')]:
      i===2?[number('actual','مقدار مشاهده‌شده','مقدار را با همان واحد و روش مبنا ثبت کنید.')]:[]),evidence])),
    examples:samples(['تحویل سفارش','پاسخ‌گویی شعبه','ثبت حضور کلاس'],[
      pdcaExample(['کوتاه‌کردن صف بسته‌بندی','آزمایش یک شیفت','تراکم صف کاهش یافت','تکرار در شیفت عصر'],'زمان تحویل (دقیقه)',50,40,38,'کمتر بهتر است'),
      pdcaExample(['افزایش حل در اولین تماس','آزمایش چک‌لیست','اثر از هدف کمتر بود','بازبینی دسته‌های تماس'],'حل در تماس اول (%)',55,70,65,'بیشتر بهتر است'),
      pdcaExample(['کاهش خطای ثبت','آزمایش یادآور','خطا کاهش یافت','ارزیابی در کلاس دیگر'],'خطا (مورد)',12,5,4,'کمتر بهتر است')]),
    analyze(groups){
      const plan=groups[0][0],check=groups[2][0];
      const notes=groups.map(([r],i)=>[pdca[i][0],r?.note||'—']);
      if(!plan||!check) return report('برای مقایسه، برنامه و داده بررسی را تکمیل کنید.',['مرحله','یادداشت'],notes);
      const passed=plan.direction==='کمتر بهتر است'?n(check.actual)<=n(plan.target):n(check.actual)>=n(plan.target);
      return report(plan.metric+' · مبنا '+format(n(plan.baseline))+'، هدف '+format(n(plan.target))+'، مشاهده '+format(n(check.actual))+
        ' · '+(passed?'هدف آزمایش محقق شد.':'سطح هدف آزمایش محقق نشد.'),['مرحله','یادداشت'],notes,
        [passed?'تکرارپذیری و اثرهای جانبی را پیش از گسترش بررسی کنید.':'فرضیه آزمایش و محدودیت اجرا را بازبینی و دور بعد را تعریف کنید.']);
    }
  };

  const whysExample = (event, chain, test)=>[[{event}],chain.map(([cause,proof])=>({cause,proof})),[{test}]];
  models['operations-2'] = {
    purpose:'دنبال‌کردن یک زنجیره علت محتمل از یک مسئله مشخص و تعریف آزمون برای علت نهایی.',
    method:'هر ردیف باید توضیحی برای ردیف قبلی باشد. ۵ یک راهنمای پرسشگری است. در مسئله چندعلتی، شاخه‌های دیگر را جدا بررسی کنید.',
    source:[['ASQ — Five Whys and Five Hows','https://asq.org/quality-resources/five-whys']],
    groups:[group('رویداد قابل مشاهده',[texts('event','صورت مسئله','چه چیزی، کجا، چه زمانی و به چه میزان از وضعیت انتظار فاصله گرفت؟'),evidence]),
      group('زنجیره چراها',[texts('cause','چرا این اتفاق رخ داد؟','برای ردیف بعدی، نسبت آن را با علت ردیف قبلی بررسی کنید.'),
        choice('proof','پشتوانه علت',['شواهد مشاهده‌ای','فرضیه نیازمند آزمون','اطلاعات کافی ندارم'],'مشاهده یا داده‌ای را ثبت کنید که رابطه را پشتیبانی کند.'),evidence],true),
      group('آزمون علت',[texts('test','آزمون قابل اجرا','اگر این علت را تغییر دهیم، چه تغییر قابل مشاهده‌ای باید رخ دهد؟'),evidence])],
    examples:samples(['صف انبار','خطای ثبت خسارت','مرجوعی سفارش'],[
      whysExample('ارسال ۱۵ سفارش دیر انجام شد',[['زمان جمع‌آوری طولانی بود','شواهد مشاهده‌ای'],['چیدمان سفارش‌های پرتکرار دور بود','فرضیه نیازمند آزمون']],'انتقال دو گروه کالا و مقایسه زمان جمع‌آوری'),
      whysExample('پنج پرونده ناقص ثبت شد',[['شناسه شعبه وارد نشده بود','شواهد مشاهده‌ای'],['فرم در بعضی مسیرها اعتبارسنجی ندارد','فرضیه نیازمند آزمون']],'اجرای اعتبارسنجی در شعبه نمونه'),
      whysExample('نرخ مرجوعی افزایش یافت',[['سایز با انتظار مشتری فرق داشت','شواهد مشاهده‌ای'],['جدول سایز به‌روز نیست','فرضیه نیازمند آزمون']],'به‌روزرسانی جدول برای یک گروه کالا')]),
    analyze(groups){
      const chain=groups[1].map((r,i)=>[format(i+1),r.cause,r.proof]);
      const final=chain.at(-1);
      return report(final?'علت نهایی زنجیره ثبت‌شده: '+final[1]+' · '+final[2]:'برای مسئله ثبت‌شده، زنجیره چراها را تکمیل کنید.',
        ['سطح','علت محتمل','پشتوانه'],chain,
        groups[2][0]?['آزمون پیشنهادی: '+groups[2][0].test]:['یک آزمون تعیین کنید که بتواند فرضیه علت را رد یا تقویت کند.']);
    }
  };


  const assessments = {
    'ceo-100-questions':{
      purpose:'خودارزیابی مدیرعامل در پنج حوزه برای گفت‌وگو با هیئت‌مدیره، منتور یا تیم ارشد. صد پرسش با حفظ ترتیب موضوعی تصویر ارسالی بازنویسی شده‌اند.',
      source:[['NIST — Baldrige Excellence Framework · مرجع مکمل','https://www.nist.gov/baldrige/about-baldrige-excellence-framework']],
      examples:['رشد بیمه‌گر منطقه‌ای','تحول تولیدکننده صنعتی','ارتقای مدیریت هتل'],
      focus:['گزارش فصلی هیئت‌مدیره','صورت‌جلسه بازبینی فرایند','مصاحبه با تیم شیفت']
    },
    '9m-process-assessment':{
      purpose:'ارزیابی ۴۵ معیار کیفی در ۹ بُعد فرایند. سه بُعد نگهداری، مدیریت و منابع مالی توسعه مشاوره‌ای چارچوب پایه‌اند.',
      source:[['ASQ — Fishbone Diagram · مبنای دسته‌های علل','https://asq.org/quality-resources/fishbone']],
      examples:['خط بسته‌بندی','کارگاه مونتاژ','انبار مواد اولیه'],
      focus:['سابقه پایش خط','بازدید نمونه شیفت','برگه ردیابی مواد']
    }
  };
  for (const [id, settings] of Object.entries(assessments)) {
    const domains=window.HB_ASSESSMENTS[id];
    let sequence=0;
    const groups=domains.map(([title,questions])=>group(title,questions.flatMap((question,i)=>{
      sequence+=1;
      return [rated('q'+i,format(sequence)+' · '+question,'سطح اجرای قابل مشاهده را از ۱ تا ۵ ثبت کنید. اگر این موضوع به ارزیابی شما مربوط نیست یا شواهد ندارید، گزینه مناسب را انتخاب کنید.'),
        {...evidence,id:'e'+i,label:'شواهد یا توضیح سؤال '+format(sequence)}];
    })));
    for (const step of groups) for (const spec of step.fields) {
      if(spec.type==='scale') spec.options=['1','2','3','4','5','اطلاعات کافی ندارم','نامرتبط'];
    }
    models[id]={
      purpose:settings.purpose,
      method:'امتیاز هر بُعد، میانگین پاسخ‌های ۱ تا ۵ است. «اطلاعات کافی ندارم»، «نامرتبط» و پرسش بی‌پاسخ در میانگین منظور نمی‌شوند. پاسخ‌های ۱ یا ۲ برای بررسی اولویت دارند. این امتیازدهی کاربرگ خودارزیابی مشاوره‌ای است و اعتبارسنجی روان‌سنجی نشده است.',
      source:settings.source,
      allowPartial:true,
      groups,
      examples:samples(settings.examples,settings.examples.map((_,sample)=>domains.map(([,questions],domain)=>[
        Object.fromEntries(questions.flatMap((__,i)=>[
          ['q'+i,String(1+(2*sample+domain+i)%5)],
          ...(i===0?[['e0','شاهد فرضی آموزشی · '+settings.focus[sample]]]:[])
        ]))
      ]))),
      analyze(answers){
        const gaps=[];
        const rows=domains.map(([title,questions],i)=>{
          const ratings=answers[i][0]||{};
          const scores=questions.map((question,index)=>{
            const value=n(ratings['q'+index]);
            if(value>=1&&value<=2) gaps.push({question,value});
            return value;
          }).filter(value=>value>=1&&value<=5);
          const mean=scores.length?Math.round(scores.reduce((sum,value)=>sum+value,0)/scores.length*100)/100:'—';
          return [title,mean,format(scores.length)+' از '+format(questions.length)];
        });
        gaps.sort((a,b)=>a.value-b.value);
        return report(gaps.length?format(gaps.length)+' پاسخ در سطح ۱ یا ۲ ثبت شد؛ ابتدا شواهد موارد اولویت‌دار را بررسی کنید.':
          'پوشش پاسخ‌ها را در هر بُعد بررسی کنید و درباره خلأ شواهد تصمیم بگیرید.',
          ['بُعد','میانگین از ۵','پوشش عددی'],rows,gaps.slice(0,8).map(x=>'شواهد و اقدام قابل سنجش را برای این معیار روشن کنید. '+x.question),
          {meter:{column:1,max:5},details:gaps.map(x=>[x.question,format(x.value)])});
      }
    };
  }


  const grow=[['هدف (Goal)','نتیجه قابل مشاهده','چطور می‌فهمید این گفت‌وگو شما را به هدف نزدیک کرده است؟'],
    ['واقعیت (Reality)','وضعیت فعلی و مانع اصلی','چه چیز را مشاهده کرده‌اید و چه چیز هنوز برداشت شماست؟'],
    ['گزینه‌ها (Options)','گزینه قابل بررسی','چه انتخاب دیگری دارید و برای ارزیابی آن به چه شواهدی نیاز است؟'],
    ['تعهد به اقدام (Will)','گام بعدی و زمان انجام','برای پیگیری چه حمایتی می‌خواهید و چطور از انجام اقدام مطمئن می‌شوید؟']];
  const growExample = (goal,reality,options,commit,barrier) => [[{answer:goal}],[{answer:reality}],
    options.map(answer=>({answer})),[{answer:commit,barrier,...(barrier==='بله'?{support:'هماهنگی اولیه با مسئول و ثبت زمان پیگیری'}:{})}]];
  models['leadership-2']={
    purpose:'ساختاردهی گفت‌وگوی کوچینگ برای روشن‌کردن هدف، درک وضعیت و رسیدن به تعهدی که خود فرد انتخاب می‌کند.',
    method:'پاسخ‌ها به نقشه گفت‌وگو و تعهد خود فرد تبدیل می‌شوند. در صورت وجود مانع، پرسش درباره حمایت موردنیاز فعال می‌شود.',
    source:[['Performance Consultants — The GROW Coaching Model','https://www.performanceconsultants.com/resources/the-grow-model/']],
    groups:grow.map(([title,label,hint],i)=>group(title,[texts('answer',label,hint),...(i===3?[
      choice('barrier','مانع قابل پیش‌بینی دارید؟',['بله','خیر','اطلاعات کافی ندارم'],'مانعی را در نظر بگیرید که می‌تواند پیگیری تعهد را مختل کند.'),
      {...texts('support','حمایت یا اقدام پیشگیرانه','چه کمکی نیاز دارید و از چه کسی؟'),dependsOn:'barrier',when:r=>r.barrier==='بله'}
    ]:[]),evidence],i===2)),
    examples:samples(['تفویض اختیار در تولید','مدیریت بازخورد در شعبه','تقویت تدریس دانشگاه'],[
      growExample('واگذاری جلسه روزانه تا ماه بعد','تصمیم‌ها هنوز از مدیر عبور می‌کنند',['تعریف حدود اختیار','آزمایش در یک شیفت'],'تا سه‌شنبه اختیار یک تصمیم به سرپرست واگذار شود.','بله'),
      growExample('گفت‌وگوهای بازخورد منظم','مکالمه‌ها به پایان فصل موکول می‌شوند',['رزرو زمان ثابت','استفاده از مثال رفتاری'],'پنجشنبه نخستین گفت‌وگو انجام شود.','خیر'),
      growExample('مشارکت بیشتر در بحث کلاسی','بحث با چند نفر ثابت پیش می‌رود',['کار در گروه‌های کوچک','نوبت فکرکردن پیش از پاسخ'],'جلسه بعد دو دقیقه فکر فردی در نظر بگیرم.','خیر')]),
    analyze(groups){
      const rows=groups.flatMap((rows,i)=>rows.map(r=>[grow[i][0],r.answer,r.barrier==='بله'?r.support:'']));
      const commitment=groups[3][0];
      return report(commitment?'تعهد ثبت‌شده: '+commitment.answer:'گزینه‌ها را مرور کنید و خودتان یک گام انتخاب کنید.',
        ['مرحله','پاسخ','حمایت'],rows,commitment?[commitment.answer]:[],
        {matrix:grow.map(([title],i)=>[title,groups[i].map(r=>r.answer).join('\n')||'—'])});
    }
  };

  const funnelExample=(definition, values)=>[[{definition}],values.map(([name,count])=>({name,count:String(count)}))];
  models['marketing-4']={
    purpose:'شناسایی ریزش در قیف بسته فروش یا خدمت با ثبت یک گروه قابل‌مقایسه از آغاز تا پایان.',
    method:'نرخ عبور هر مرحله = تعداد همان مرحله ÷ تعداد مرحله پیشین. نرخ کل = تعداد آخر ÷ تعداد اول. در قیف بسته تعداد مرحله بعد نباید افزایش پیدا کند.',
    source:[['Google Analytics — Funnel exploration','https://support.google.com/analytics/answer/9327974']],
    groups:[group('دامنه قیف',[texts('definition','گروه، بازه و واحد شمارش','برای مثال افراد یکتا که در یک ماه از نخستین مرحله شروع کردند.')]),
      group('مرحله به ترتیب مسیر',[texts('name','نام مرحله','به ترتیب واقعی از ورود تا پایان اضافه کنید.'),
        number('count','تعداد افراد یا موارد','مواردی را بشمارید که در گروه آغازین به این مرحله رسیدند.',0),evidence],true)],
    examples:samples(['فروشگاه آنلاین','بیمه سفر','ثبت‌نام دوره'],[
      funnelExample('افراد یکتا · ماه نخست',[['صفحه محصول',400],['سبد خرید',180],['پرداخت',90]]),
      funnelExample('مشتریان یکتا · فصل دوم',[['استعلام',800],['دریافت پیشنهاد',320],['خرید بیمه',192]]),
      funnelExample('متقاضیان یکتا · چرخه پاییز',[['ورود',250],['درخواست',150],['مصاحبه',120],['ثبت‌نام',90]])]),
    analyze(groups){
      const items=groups[1];
      if(items.length<2) return report('برای محاسبه نرخ عبور، حداقل دو مرحله را تکمیل کنید.',[],[]);
      if(items.some((item,i)=>i>0&&n(item.count)>n(items[i-1].count))) return report('تعداد یک مرحله از مرحله پیشین بیشتر است. گروه، ترتیب یا شیوه شمارش را بازبینی کنید.',[],
        [],['آمار را برای یک قیف بسته و گروه ثابت بازسازی کنید.']);
      const rates=items.map((item,i)=>i>0&&n(items[i-1].count)>0?n(item.count)/n(items[i-1].count)*100:NaN);
      const weakest=rates.reduce((best,value,i)=>Number.isFinite(value)&&(best===0||value<rates[best])?i:best,0);
      const total=n(items[0].count)>0?n(items.at(-1).count)/n(items[0].count)*100:NaN;
      return report('نرخ تبدیل کل '+(Number.isFinite(total)?format(total)+'٪':'تعریف نشده است.')+
        (weakest?' · بیشترین ریزش پیش از «'+items[weakest].name+'»': ''),['مرحله','تعداد','نرخ عبور (%)'],
        items.map((item,i)=>[item.name,item.count,format(rates[i])]),weakest?['دلایل ریزش پیش از «'+items[weakest].name+'» را با مشاهده یا داده مرحله بررسی کنید.']:[],
        {meter:{column:1,max:Math.max(1,n(items[0].count))}});
    }
  };
  window.HB_TOOL_MODELS=Object.freeze(models);
})();
