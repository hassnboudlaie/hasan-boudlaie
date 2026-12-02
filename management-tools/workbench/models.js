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
      focus:['گزارش فصلی هیئت‌مدیره','صورت‌جلسه بازبینی فرایند','مصاحبه با تیم شیفت'],
      profiles:[[4,3,2,4,3],[3,4,3,2,4],[4,2,4,4,2]]
    },
    '9m-process-assessment':{
      purpose:'ارزیابی ۴۵ معیار کیفی در ۹ بُعد فرایند. سه بُعد نگهداری، مدیریت و منابع مالی توسعه مشاوره‌ای چارچوب پایه‌اند.',
      source:[['ASQ — Fishbone Diagram · مبنای دسته‌های علل','https://asq.org/quality-resources/fishbone']],
      examples:['خط بسته‌بندی','کارگاه مونتاژ','انبار مواد اولیه'],
      focus:['سابقه پایش خط','بازدید نمونه شیفت','برگه ردیابی مواد'],
      profiles:[[4,3,4,2,3,3,2,4,3],[3,4,3,4,2,4,3,3,2],[4,2,5,3,4,2,3,3,4]]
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
          ['q'+i,String(Math.max(1,Math.min(5,settings.profiles[sample][domain]+(i%5===0?1:i%4===0?-1:0))))],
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

  const fieldExample = (keys, values) => values.map((value,i)=>[Object.fromEntries(keys[i].map((key,j)=>[key,value[j]]))]);
  const triangle = [
    ['مشتری','کدام بخش مشتری را هدف گرفته‌اید؟','در تصمیم خرید، مشتری چه معیار قابل مشاهده‌ای دارد؟'],
    ['رقیب','مشتری چه جایگزینی را بررسی می‌کند؟','کدام ویژگی رقیب مستقیماً بر معیار خرید اثر می‌گذارد؟'],
    ['شرکت','چه قابلیت مشخصی در اختیار دارید؟','چه شاهدی نشان می‌دهد این قابلیت در معیار خرید مزیت ایجاد می‌کند؟']
  ];
  models['strategy-3']={
    purpose:'سنجش تناسب قابلیت شرکت با نیاز مشتری و جایگزین رقابتی در یک بخش بازار.',
    method:'مثلث راهبردی سه زاویه را در یک تصمیم کنار هم می‌گذارد. نتیجه یک فرضیه مزیت است که باید با شواهد مشتری آزموده شود.',
    source:[['Kenichi Ohmae — The Strategic Triangle','https://www.sciencedirect.com/science/article/abs/pii/S0263237382800169'],
      ['Kenichi Ohmae — The Mind of the Strategist','https://www.mheducation.com/highered/mhp/product/mind-strategist-art-japanese-business.html']],
    groups:triangle.map(([name,first,second])=>group(name,[texts('first',first,'یک مصداق مرتبط با بخش هدف مشخص کنید.'),
      texts('second',second,'پاسخ را با مصاحبه، مشاهده یا داده مقایسه‌ای بررسی کنید.'),evidence])),
    examples:samples(['بیمه سفر','هتلداری','حمل صنعتی'],[
      fieldExample(Array(3).fill(['first','second']),[['مسافر پرتردد','خرید دو دقیقه‌ای'],['بیمه آنلاین رقیب','فعال‌سازی فوری'],['یکپارچگی سامانه رزرو','خرید در جریان رزرو']]),
      fieldExample(Array(3).fill(['first','second']),[['مسافر تجاری','پذیرش سریع'],['هتل نزدیک فرودگاه','دسترسی آسان'],['پذیرش برخط','کاهش صف از طریق پیش‌ثبت‌نام']]),
      fieldExample(Array(3).fill(['first','second']),[['کارخانه‌های بزرگ','تحویل در پنجره دقیق'],['ناوگان محلی','پوشش مسیر کوتاه'],['پایش ناوگان','اطلاع‌رسانی پیش از تأخیر']])]),
    analyze(groups){
      const rows=groups.map(([r],i)=>[triangle[i][0],r?.first||'—',r?.second||'—']);
      const complete=groups.every(g=>g.length);
      return report(complete?'برای «'+rows[0][1]+'»، قابلیت «'+rows[2][1]+'» را در معیار «'+rows[0][2]+'» مقابل «'+rows[1][1]+'» آزمایش کنید.':
        'برای ساخت فرضیه مزیت، هر سه بخش را تکمیل کنید.',['ضلع','مصادیق','پیامد'],rows,
        complete?['با دو مشتری واقعی آزمون کنید که «'+rows[2][2]+'» معیار انتخاب را تغییر می‌دهد.']:[],
        {matrix:rows.map(r=>[r[0],r.slice(1).join('\n')]),columnsCount:3});
    }
  };

  const riskExample=(rows)=>[rows.map(([name,likelihood,impact,control])=>({name,likelihood:String(likelihood),impact:String(impact),control}))];
  models['strategy-11']={
    purpose:'اولویت‌بندی ریسک‌های یک تصمیم، پروژه یا فرایند با مقیاس احتمال و پیامد.',
    method:'امتیاز غربالگری = احتمال × پیامد. مرزهای عملیاتی نمونه، ۱ تا ۵ پایین، ۶ تا ۱۴ متوسط و ۱۵ تا ۲۵ بالا هستند. تیم می‌تواند آستانه را تغییر دهد. امتیاز بالا یا پایین جایگزین بررسی پیامد بحرانی نیست.',
    source:[['ISO — ISO 31000 Risk Management Guidelines','https://www.iso.org/standard/31000'],
      ['World Bank — Systemic risk assessment','https://ppp.worldbank.org/sites/default/files/2024-07/Handbook-for-Practitioners-and-Decision-Makers.pdf']],
    groups:[group('آستانه و افق',[number('threshold','حد شروع اولویت بالا','برای مقیاس حاصل‌ضرب ۱ تا ۲۵، معیار بازبینی تیم را تعیین کنید.',1,25),
      texts('horizon','افق ارزیابی','مثلاً سه ماه اجرای آزمایشی یا یک سال بهره‌برداری.')]),
      group('ثبت ریسک',[texts('name','رویداد و پیامد ریسک','اگر این رویداد رخ دهد، کدام نتیجه به خطر می‌افتد؟'),
      rated('likelihood','احتمال (۱ تا ۵)','۱ برای بسیار بعید و ۵ برای بسیار محتمل در افق ثبت‌شده.'),
      rated('impact','شدت پیامد (۱ تا ۵)','۱ برای اثر اندک و ۵ برای اثر بحرانی بر هدف.'),
      choice('control','وضعیت کنترل',['اجرا و آزمون شده','وجود دارد، آزمون نشده','کنترل ثبت نشده','اطلاعات کافی ندارم'],'شواهد کارکرد کنترل را جدا از وجود آن بررسی کنید.'),
      {id:'responses',type:'multiple',label:'پاسخ‌های قابل بررسی',options:['کاهش اثر','کاهش احتمال','انتقال','پذیرش و پایش','اجتناب'],
        required:false,hint:'می‌توانید چند پاسخ انتخاب کنید. در برنامه اقدام مشخص کنید کدام گزینه مسئول و موعد دارد.'},evidence],true)],
    examples:samples(['پروژه فناوری','تأمین قطعات','افتتاح شعبه'],[
      [[{threshold:'15',horizon:'فصل پایلوت'}],...riskExample([['مهاجرت ناقص داده',3,5,'وجود دارد، آزمون نشده'],['تأخیر آموزش',4,2,'کنترل ثبت نشده']])],
      [[{threshold:'16',horizon:'شش ماه'}],...riskExample([['توقف تأمین',4,5,'کنترل ثبت نشده'],['افزایش کرایه',3,2,'اجرا و آزمون شده']])],
      [[{threshold:'12',horizon:'سه ماه نخست'}],...riskExample([['تأخیر تحویل محل',3,4,'وجود دارد، آزمون نشده'],['کمبود آموزش',2,3,'اجرا و آزمون شده']])]]),
    analyze(groups){
      const limit=n(groups[0][0]?.threshold);
      const rows=groups[1].filter(r=>Number.isFinite(n(r.likelihood)*n(r.impact))).map(r=>{
        let responses=[];
        try { const parsed=JSON.parse(r.responses); if(Array.isArray(parsed)) responses=parsed; } catch {}
        return [r.name,n(r.likelihood),n(r.impact),n(r.likelihood)*n(r.impact),r.control,responses.join('، ')||'—'];
      }).sort((a,b)=>b[3]-a[3]);
      const priority=rows.filter(r=>r[3]>=limit||r[2]===5);
      const matrix=[5,4,3,2,1].flatMap(impact=>[1,2,3,4,5].map(likelihood=>[
        'پ '+format(likelihood)+' · ش '+format(impact),rows.filter(r=>r[1]===likelihood&&r[2]===impact).map(r=>r[0]).join('\n')||'—'
      ]));
      return report(Number.isFinite(limit)?format(priority.length)+' ریسک از آستانه اولویت گذشته‌اند یا پیامد بحرانی دارند.':'آستانه اولویت و افق را ثبت کنید.',
        ['ریسک','احتمال','شدت','امتیاز','کنترل','پاسخ‌های قابل بررسی'],rows,priority.slice(0,6).map(r=>'مسئول و راه آزمون کنترل «'+r[0]+'» را تعیین کنید.'),{matrix,columnsCount:5});
    }
  };

  const sizeExample = (unit,tam,sam,share,capacity,price)=>[[{unit,tam:String(tam),sam:String(sam),share:String(share),capacity:String(capacity),price:String(price)}]];
  models['growth-6']={
    purpose:'برآورد پایین‌به‌بالای بازار در دسترس و سهم قابل دستیابی برای برنامه جذب مشتری یا سرمایه‌گذاری.',
    method:'TAM و SAM از تعداد خریداران به دست می‌آیند. برآورد SOM، کمینه سهم قابل دستیابی از SAM و ظرفیت فروش است. درآمد برآوردی هر سطح برابر تعداد مشتری × درآمد هر مشتری است. از واحد و دوره مشترک استفاده کنید.',
    source:[['UK Government — Investor Readiness Essentials','https://www.gov.uk/government/publications/unlocking-space-for-investment-growth-hub/track-1-investor-readiness-essentials']],
    groups:[group('بازار، ظرفیت و ارزش',[texts('unit','تعریف بازار، دوره و واحد درآمد','بازار جغرافیایی، مشتری هدف و واحد پول را مشخص کنید.'),
      number('tam','کل خریداران بالقوه (TAM)','چه کسانی در تعریف وسیع بازار واقعاً خریدارند؟',0),
      number('sam','خریداران قابل خدمت (SAM)','فیلترهای کانال، جغرافیا و محصول را اعمال کنید.',0),
      number('share','سهم دست‌یافتنی از SAM (%)','قیف فروش، تجربه بازار و رقابت را مبنای فرض بگیرید.',0,100),
      number('capacity','ظرفیت خدمت‌رسانی در دوره','تعداد حساب یا مشتری را با ظرفیت تیم و عملیات برآورد کنید.',0),
      number('price','درآمد دوره به‌ازای هر مشتری','همان واحد پول و دوره را برای هر سه سطح به کار ببرید.',0),evidence])],
    examples:samples(['نرم‌افزار سازمانی','تور گردشگری','خدمات آموزشی'],[
      sizeExample('شرکت‌ها · میلیون تومان در سال',10000,3000,10,200,30),sizeExample('مسافران هدف · میلیون تومان در فصل',140000,42000,4,1500,3),
      sizeExample('سازمان‌ها · میلیون تومان در سال',750,160,20,45,250)]),
    analyze([[r]]){
      if(!r) return report('تعریف و ورودی‌های بازار را تکمیل کنید.',[],[]);
      if(n(r.sam)>n(r.tam)) return report('SAM نمی‌تواند از TAM بزرگ‌تر باشد. تعریف بازار و فیلترها را بازبینی کنید.',[],[]);
      const attainable=n(r.sam)*n(r.share)/100;
      const som=Math.min(attainable,n(r.capacity));
      const rows=[['TAM',n(r.tam)],['SAM',n(r.sam)],['SOM',som]];
      return report('SOM حدود '+format(som)+' مشتری است. '+(som<attainable?'ظرفیت اجرا سقف برآورد است.':'فرض سهم بازار سقف برآورد است.'),
        ['سطح','تعداد مشتری برآوردی','درآمد برآوردی'],rows.map(([name,count])=>[name,format(count),format(count*n(r.price))]),
        ['اندازه SAM و درصد دست‌یافتنی را با فهرست مشتریان، داده کانال یا آزمایش فروش به‌روز کنید.']);
    }
  };

  const narrativeModel = ({id,purpose,method,source,sections,examples,complete})=>{
    models[id]={
      purpose,method,source,
      groups:sections.map(([title,prompt,hint])=>group(title,[texts('text',prompt,hint),evidence])),
      examples:samples(examples.map(x=>x[0]),examples.map(([,values])=>example(values,'text'))),
      analyze(answers){
        const values=answers.map(a=>a[0]?.text);
        return report(values.every(Boolean)?complete:'بخش‌های باقی‌مانده را تکمیل کنید و پیوند بین آن‌ها را مرور کنید.',
          ['بخش','پاسخ'],sections.map(([title],i)=>[title,values[i]||'—']),[],{
            matrix:sections.map(([title],i)=>[title,values[i]||'—']),columnsCount:sections.length===3?3:2
          });
      }
    };
  };
  narrativeModel({
    id:'brand-2',purpose:'نوشتن پیام برند از هدف وجودی به روش متمایز و سپس به پیشنهاد مشخص.',
    method:'ترتیب پیام Why → How → What است. متن را با مشتری یا مخاطب هدف آزمایش کنید تا رابطه میان هدف، روش و پیشنهاد روشن باشد.',
    source:[['Simon Sinek — The Golden Circle','https://simonsinek.com/golden-circle']],
    sections:[['چرایی (Why)','هدف یا باور محوری','تغییری را مشخص کنید که برای گروه هدف ارزش دارد.'],
      ['چگونگی (How)','روش متمایز','این باور در چه انتخاب‌ها و رفتارهای قابل تشخیصی دیده می‌شود؟'],
      ['چیستی (What)','پیشنهاد مشخص','محصول یا خدمت ملموس چیست و برای چه کسی است؟']],
    examples:[['کارگاه مدیران',['مدیران در گفت‌وگوهای دشوار به تمرین واقعی نیاز دارند.','همراه با تمرین و بازخورد بر مبنای موقعیت واقعی کار می‌کنیم.','کارگاه تمرین بازخورد برای مدیران شعب.']],
      ['هتل مستقل',['سفر کاری باید قابل پیش‌بینی باشد.','پیش از ورود نیازهای مسافر را ثبت و زمان پذیرش را پایش می‌کنیم.','اقامت کوتاه با پذیرش برخط.']],
      ['آموزش دانشگاه',['دانشجو باید بتواند شواهد را به تصمیم مدیریتی تبدیل کند.','کیس واقعی را به گام‌های تمرین با بازخورد تقسیم می‌کنیم.','کلاس رفتار سازمانی با تمرین تحلیل کیس.']]],
    complete:'پیام را به همین ترتیب ارائه کنید و از مخاطب بخواهید آن را با زبان خودش بازگو کند.'
  });

  narrativeModel({
    id:'marketing-3',purpose:'طراحی فرضیه پیام برای چهار مرحله توجه، علاقه، تمایل و اقدام.',
    method:'AIDA یک چارچوب طراحی پیام است. نرخ حرکت مخاطب را جداگانه اندازه بگیرید و ترتیب خطی را برای همه مخاطبان مفروض نگیرید.',
    source:[['The Origin of AIDA — Journal of Marketing History Review','https://www.jstage.jst.go.jp/article/jmhr/3/2/3_150/_article/-char/en']],
    sections:[['توجه (Attention)','شروع پیام','کدام نشانه یک نگرانی واقعی مخاطب را بیان می‌کند؟'],
      ['علاقه (Interest)','دلیل ادامه توجه','کدام اطلاعات مرتبط ارزش دنبال‌کردن پیام را دارد؟'],
      ['تمایل (Desire)','ارزش و پشتوانه','مخاطب چه مزیتی می‌خواهد و چه شاهدی اعتماد او را جلب می‌کند؟'],
      ['اقدام (Action)','یک درخواست روشن','مخاطب دقیقاً کدام کار را باید انجام دهد و اصطکاک آن چیست؟']],
    examples:[['بیمه سفر',['پوشش سفر قبل از پرواز','شرایط را در یک دقیقه بررسی کنید.','مقایسه شفاف هزینه و سقف جبران.','دریافت پیشنهاد.']],
      ['آموزش',['جلسه بازخورد دشوار پیش رو دارید؟','نمونه سه دقیقه‌ای یک گفت‌وگو را ببینید.','با کیس خودتان تمرین می‌کنید.','رزرو جلسه نمونه.']],
      ['خرده‌فروشی',['هزینه تعمیر را قبل از انتخاب قطعه ببینید.','مشخصات و ضمانت را مقایسه کنید.','نمونه نصب همان محصول را ببینید.','بررسی موجودی.']]],
    complete:'یک متغیر پیام را تغییر دهید و اثر آن را روی یک رفتار ثبت‌شدنی بسنجید.'
  });

  const sbiExample=(values)=>fieldExample(Array(4).fill(['answer']),values.map(v=>[v]));
  models['leadership-4']={
    purpose:'آماده‌کردن بازخورد توسعه‌ای بر اساس موقعیت، رفتار و اثر و دعوت به شنیدن دیدگاه طرف مقابل.',
    method:'موقعیت مشخص، رفتار قابل مشاهده و اثر را ثبت کنید. گفت‌وگو را با پرسش درباره دیدگاه یا قصد فرد ادامه دهید و اقدام بعدی را با هم روشن کنید.',
    source:[['Center for Creative Leadership — SBI Feedback Model','https://www.ccl.org/articles/leading-effectively-article/sbi-feedback-model-a-quick-win-to-improve-talent-conversations-development/']],
    groups:[['موقعیت','چه زمانی و کجا؟','یک رخداد مشخص را انتخاب کنید.'],['رفتار','چه رفتار قابل مشاهده‌ای رخ داد؟','از تعبیر درباره شخصیت یا قصد فرد پرهیز کنید.'],
      ['اثر','چه پیامد قابل مشاهده‌ای داشت؟','اثر بر کار، تیم یا مشتری را به داده یا تجربه روشن متصل کنید.'],
      ['گفت‌وگو','پرسش باز و پیشنهاد پیگیری','چه سؤالی به شنیدن دیدگاه فرد و روشن‌کردن گام بعد کمک می‌کند؟']]
      .map(([title,prompt,hint])=>group(title,[texts('answer',prompt,hint),evidence])),
    examples:samples(['بازخورد مدیر شعبه','بازخورد به تسهیلگر','بازخورد سرپرست خط'],[
      sbiExample(['جلسه شنبه شعبه','قبل از اتمام گزارش همکار، موضوع عوض شد','دو مورد از گزارش مرور نشد','از نگاه شما چه اتفاقی افتاد؟ برای جلسه بعد چگونه زمان بدهیم؟']),
      sbiExample(['گفت‌وگوی پایان کارگاه','پس از پاسخ اول، یک سؤال باز پرسیدید','سه نفر دیگر نمونه گفتند','چه چیزی کمک کرد این مکث را ایجاد کنید؟']),
      sbiExample(['تحویل شیفت عصر','شماره سفارش را روی برگه تحویل نوشتید','شیفت بعد سفارش را بدون تماس پیدا کرد','چطور می‌توانیم این روش را برای همه شیفت‌ها اجرا کنیم؟'])]),
    analyze(answers){
      const values=answers.map(a=>a[0]?.answer);
      const titles=['موقعیت','رفتار','اثر','پرسش'];
      return report(values.slice(0,3).every(Boolean)?values.slice(0,3).join(' · '):'موقعیت، رفتار و اثر را پیش از گفت‌وگو تکمیل کنید.',
        ['جزء','متن پیشنهادی برای مرور'],titles.map((title,i)=>[title,values[i]||'—']),values[3]?[values[3]]:[]);
    }
  };

  const idpExample = (goal,current,target,activity,owner,due,measure)=>[[{goal,current,target}],[{activity,owner,due,measure}]];
  models['leadership-3']={
    purpose:'ساخت برنامه توسعه فردی با یک قابلیت هدف و چند تجربه یادگیری قابل پیگیری.',
    method:'تعریف سطح فعلی و مطلوب را با شاهد رفتاری مشخص کنید. فعالیت‌ها در برنامه اقدام ذخیره می‌شوند و پیشرفت را می‌توان در بازبینی بعد ثبت کرد.',
    source:[['OPM — Individual Development Plans','https://www.opm.gov/frequently-asked-questions/hr-strategy-and-evaluation-services-faq/performance-management-solutions/how-do-i-create-an-individual-development-plan-idp/']],
    groups:[group('قابلیت و هدف توسعه',[texts('goal','قابلیت هدف','یک رفتار یا توانایی مرتبط با نقش آینده انتخاب کنید.'),
      texts('current','رفتار فعلی','آخرین موقعیت واقعی و عملکرد مشاهده‌شده را ثبت کنید.'),
      texts('target','رفتار مطلوب','شواهدی را توصیف کنید که نشان دهد پیشرفت رخ داده است.'),evidence]),
      group('فعالیت توسعه',[texts('activity','تجربه یادگیری یا تمرین','فرصتی در کار واقعی برای به‌کارگیری قابلیت پیدا کنید.'),
        texts('owner','مسئول و حامی','نقش خود فرد و فردی را که بازخورد یا فرصت می‌دهد مشخص کنید.'),
        texts('due','تاریخ پیگیری','یک تاریخ قابل هماهنگی در تقویم وارد کنید.'),
        texts('measure','شاهد پیشرفت','از نمونه رفتار یا خروجی به‌عنوان معیار استفاده کنید.'),evidence],true)],
    examples:samples(['سرپرست تازه','مدیر شعبه','مدرس دانشگاه'],[
      idpExample('تفویض اختیار','تصمیم‌ها نزد سرپرست می‌ماند','تیم دو تصمیم را مستقل انجام دهد','واگذاری تصمیم زمان‌بندی در پایلوت','سرپرست و مدیر تولید','پایان ماه بعد','ثبت تصمیم‌های مستقل'),
      idpExample('گفت‌وگوی بازخورد','بازخورد فقط سالانه است','بازخورد مبتنی بر مشاهده هر دو هفته','تمرین همراه با منتور','مدیر شعبه و منتور','دو هفته دیگر','دو نمونه ثبت‌شده'),
      idpExample('تسهیل بحث','پاسخ‌ها از سه نفر می‌آیند','نیمی از کلاس در بحث مشارکت کند','اجرای بحث دونفره','مدرس و دستیار','جلسه چهارم','تعداد مشارکت‌کننده یکتا')]),
    analyze(groups){
      const target=groups[0][0];
      const rows=groups[1].map(r=>[r.activity,r.owner,r.due,r.measure]);
      return report(target?target.goal+' · از «'+target.current+'» به «'+target.target+'»':'قابلیت هدف، شواهد مبنا و رفتار مطلوب را ثبت کنید.',
        ['فعالیت','مسئول و حامی','پیگیری','شاهد پیشرفت'],rows,rows.map(r=>r[0]+'؛ پیگیری '+r[2]+'؛ شاهد '+r[3]));
    }
  };

  const tocExample = (unit,stages,work) => [[{unit}],stages.map(([name,capacity])=>({name,capacity:String(capacity)})),[{work}]];
  models['operations-1']={
    purpose:'تشخیص گلوگاه ظرفیتی در یک جریان ترتیبی و طراحی گام بعد به روش Theory of Constraints.',
    method:'کمترین ظرفیت مؤثر در مراحل سری، سقف اولیه برآورد است. ظرفیت با واحد و دوره مشترک ثبت می‌شود. در مسیرهای موازی، تقاضای ناکافی یا محدودیت سیاستی، این محاسبه به‌تنهایی کافی نیست.',
    source:[['Lean Enterprise Institute — Theory of Constraints','https://www.lean.org/the-lean-post/articles/what-is-the-theory-of-constraints-and-how-does-it-compare-to-lean-thinking/']],
    groups:[group('جریان و واحد',[texts('unit','محصول یا خدمت و واحد ظرفیت','مثلاً پرونده کامل در یک روز، در مسیر معمول.')]),
      group('مرحله جریان',[texts('name','نام مرحله','هر ردیف یک مرحله سری از جریان است.'),
        number('capacity','ظرفیت مؤثر مرحله','توقف‌ها و زمان‌های واقعی را در برآورد لحاظ کنید.',0),evidence],true),
      group('اقدام روی محدودیت',[texts('work','آزمون استفاده بهتر از محدودیت','پیش از افزودن سرمایه، اتلاف وقت گلوگاه را بررسی کنید.'),evidence])],
    examples:samples(['تولید قطعه','پرداخت خسارت','خدمات آموزشی'],[
      tocExample('قطعه سالم در ساعت',[['برش',55],['مونتاژ',30],['کنترل',45]],'تأمین قطعات پیش از شروع شیفت مونتاژ'),
      tocExample('پرونده در روز',[['ثبت',90],['ارزیابی',42],['پرداخت',60]],'تفکیک پرونده‌های کامل از ناقص پیش از ارزیابی'),
      tocExample('متقاضی در هفته',[['درخواست',120],['مصاحبه',35],['ثبت‌نام',45]],'رزرو بازه مصاحبه و حذف نوبت‌های دوباره‌کاری')]),
    analyze(groups){
      const rows=groups[1].map(r=>[r.name,n(r.capacity)]);
      const minimum=Math.min(...rows.map(r=>r[1]));
      const constraints=rows.filter(r=>r[1]===minimum);
      return report(rows.length>1?'گلوگاه ظرفیتی برآوردی: '+constraints.map(r=>r[0]).join('، ')+' · ظرفیت '+format(minimum)+' · '+(groups[0][0]?.unit||''):
        'برای مقایسه ظرفیت، دست‌کم دو مرحله معتبر ثبت کنید.',['مرحله','ظرفیت مؤثر'],rows,
        groups[2][0]?[groups[2][0].work,'پس از آزمون گلوگاه، جریان ورودی را با ظرفیت تنظیم و محدودیت را دوباره اندازه‌گیری کنید.']:[],
        {meter:{column:1,max:Math.max(1,...rows.map(r=>r[1]))}});
    }
  };

  const decisionExample = (options, criteria) => [[{a:options[0],b:options[1],c:options[2]||''}],
    criteria.map(([criterion,weight,a,b,c])=>({criterion,weight:String(weight),a:String(a),b:String(b),c:c==null?'':String(c)}))];
  models['operations-3']={
    purpose:'مقایسه دو یا سه گزینه روی معیارهای یکسان با وزن‌دهی و سنجش حساسیت.',
    method:'برای هر گزینه، مجموع امتیاز معیار × وزن بر مجموع وزن تقسیم می‌شود. ۵ همیشه مطلوب‌تر است. ابتدا گزینه‌هایی را حذف کنید که شرط الزامی را ندارند و سپس حساسیت رتبه را به تغییر وزن بسنجید.',
    source:[['ASQ — Decision Matrix','https://asq.org/quality-resources/decision-matrix']],
    groups:[group('گزینه‌های واجد شرایط',[texts('a','نام گزینه الف','شرایط الزامی را پیش از ثبت کنترل کنید.'),texts('b','نام گزینه ب','گزینه مشابه با نام متفاوت ثبت نکنید.'),
      {...texts('c','نام گزینه ج (اختیاری)','با دو گزینه هم می‌توانید تحلیل کنید.'),required:false}]),
      group('معیار و امتیاز گزینه‌ها',[texts('criterion','نام معیار','معیارها را مستقل و با معنای روشن تعریف کنید.'),
        number('weight','وزن معیار','اهمیت نسبی معیار را وارد کنید.',0.01),
        number('a','امتیاز گزینه الف (۱ تا ۵)','۱ برای کمترین تطابق و ۵ برای بیشترین تطابق.',1,5),
        number('b','امتیاز گزینه ب (۱ تا ۵)','مقیاس مشترک را رعایت کنید.',1,5),
        {...number('c','امتیاز گزینه ج (۱ تا ۵)','اگر گزینه ج دارید، امتیاز آن برای تمام ردیف‌ها لازم است.',1,5),required:false}],true)],
    examples:samples(['انتخاب سامانه آموزشی','تأمین مواد','انتخاب محل شعبه'],[
      decisionExample(['سامانه ابری','سامانه داخلی'],[['سهولت اجرا',4,5,3],['یکپارچگی',3,3,5],['هزینه سالانه',2,4,3]]),
      decisionExample(['تأمین‌کننده شرق','تأمین‌کننده غرب','تأمین‌کننده جنوب'],[['زمان تحویل',4,4,3,5],['کیفیت پایدار',5,4,5,3]]),
      decisionExample(['مرکز شهر','نزدیک صنعت'],[['دسترسی مشتری',4,5,3],['هزینه اجاره',2,2,4],['پوشش بازار هدف',4,3,5]])]),
    analyze(groups){
      const options=groups[0][0], criteria=groups[1];
      if(!options||!criteria.length) return report('گزینه‌ها و دست‌کم یک معیار را وارد کنید.',[],[]);
      const keys=['a','b',...(options.c?['c']:[])];
      if(new Set(keys.map(key=>options[key].trim())).size!==keys.length) return report('برای هر گزینه نام متمایز وارد کنید.',[],[]);
      if(options.c&&criteria.some(c=>!c.c)) return report('برای همه معیارها امتیاز گزینه ج را وارد کنید.',[],[]);
      const total=criteria.reduce((sum,c)=>sum+n(c.weight),0);
      const scores=keys.map(key=>[options[key],criteria.reduce((sum,c)=>sum+n(c.weight)*n(c[key]),0)/total]).sort((a,b)=>b[1]-a[1]);
      return report('رتبه اول بر اساس وزن‌های فعلی: '+scores.filter(s=>Math.abs(s[1]-scores[0][1])<1e-10).map(s=>s[0]).join('، '),
        ['معیار','وزن',...keys.map(key=>options[key])],
        [...criteria.map(c=>[c.criterion,c.weight,...keys.map(key=>c[key])]),['میانگین وزنی',format(total),...keys.map(key=>format(scores.find(x=>x[0]===options[key])[1]))]],
        ['وزن معیارهای مورد اختلاف را تغییر دهید و پایداری رتبه را بررسی کنید.']);
    }
  };

  narrativeModel({
    id:'negotiation-3',purpose:'آماده‌سازی مذاکره اصولی با تفکیک رابطه از مسئله، روشن‌کردن منافع، ساخت گزینه و توافق روی معیار.',
    method:'خروجی، پیش‌نویس دستور مذاکره است. پیش از ارائه پیشنهاد، از طرف مقابل بخواهید منافع و معیارها را با بیان خودش توضیح دهد.',
    source:[['Harvard Program on Negotiation — Six Guidelines for Getting to Yes','https://www.pon.harvard.edu/daily/negotiation-skills-daily/six-guidelines-for-getting-to-yes/']],
    sections:[['افراد و مسئله','توصیف خنثی مسئله','چگونه مسئله را طوری بیان می‌کنید که مسئولیت یا نیت تحمیل نشود؟'],
      ['منافع','منافع هر طرف','چه نیازی پشت موضع اولیه هر طرف قرار دارد؟'],
      ['گزینه‌ها','گزینه‌های منفعت متقابل','آیا می‌توان حجم، زمان، کیفیت یا شیوه پرداخت را مبادله کرد؟'],
      ['معیار عینی','معیار مستقل','طرفین برای بررسی منصفانه‌بودن پیشنهاد به چه داده یا قاعده‌ای مراجعه می‌کنند؟']],
    examples:[['تأمین صنعتی',['نوسان تحویل در فصل پیک','پایداری برنامه خریدار و انعطاف ظرفیت فروشنده','برنامه غلتان با رزرو ظرفیت','نرخ تحویل به‌موقع و نرخ‌های قرارداد مشابه']],
      ['آموزش سازمانی',['تداخل تاریخ‌های کلاس با عملیات','پوشش شیفت و حفظ کیفیت یادگیری','کارگاه دوگروهی و تمرین برخط','حضور کامل تیم‌ها و زمان تمرین مؤثر']],
      ['اجاره هتل',['اختلاف بر سر زمان تسویه','جریان نقد هتل و قطعیت تعهد خریدار','پیش‌پرداخت کمتر با تسویه مرحله‌ای','شرایط قراردادهای قابل مقایسه']]],
    complete:'گزینه‌ها را با معیار مشترک مقایسه کنید و روشن کنید طرفین قبل از تعهد چه چیزی را باید بررسی کنند.'
  });


  const readinessOptions=['دارای شاهد','فرض اولیه','اطلاعات کافی ندارم'];
  const mapGroups=(sections)=>sections.map(([title,prompt,hint])=>group(title,[texts('response',prompt,hint),
    choice('basis','پشتوانه این پاسخ',readinessOptions,'شاهد مستقیم را از فرضیه‌ای که نیاز به آزمون دارد جدا کنید.'),evidence]));
  const mapExample=values=>values.map((response,i)=>[{response,basis:readinessOptions[i%3===0?0:1]}]);
  function addPlanningModel({id,purpose,method,source,sections,scenarios,action}){
    models[id]={
      purpose,method,source,groups:mapGroups(sections),
      examples:samples(scenarios.map(r=>r[0]),scenarios.map(([,values])=>mapExample(values))),
      analyze(answers){
        const rows=sections.map(([title],i)=>[title,answers[i][0]?.response||'—',answers[i][0]?.basis||'—']);
        const open=rows.filter(r=>r[2]!=='دارای شاهد');
        return report(open.length?'موضوعات قابل بررسی: '+open.map(r=>r[0]).join('، '):'برای همه بخش‌ها پشتوانه ثبت شده است. اعتبار شاهدها را با ذی‌نفعان مرور کنید.',
          ['بخش','تصمیم یا فرضیه','پشتوانه'],rows,open.filter(r=>r[1]!=='—').slice(0,4).map(r=>action(r[0],r[1])),
          {matrix:rows.map(r=>[r[0],r[1]])});
      }
    };
  }
  addPlanningModel({
    id:'growth-7',purpose:'ساخت بوم ارزش پیشنهادی برای یک بخش مشتری و یافتن فرضیه‌های تناسبی که باید آزموده شوند.',
    method:'سه بخش نخست از منظر مشتری و سه بخش بعد از منظر پیشنهاد تکمیل می‌شوند. تناسب نهایی با شواهد رفتار خرید یا استفاده بررسی می‌شود.',
    source:[['Strategyzer — The Value Proposition Canvas','https://www.strategyzer.com/library/the-value-proposition-canvas']],
    sections:[['کارهای مشتری','مشتری می‌خواهد چه کاری انجام دهد؟','در کنار نیاز کاربردی، پیامد اجتماعی یا احساسی را نیز بررسی کنید.'],
      ['دردها','چه هزینه، مانع یا ریسکی تجربه می‌کند؟','شدت یک درد را با شاهدی از رفتار یا گفت‌وگو بسنجید.'],
      ['منافع مشتری','نتیجه مطلوب چطور دیده می‌شود؟','منافع مورد انتظار، مطلوب و غیرمنتظره را بررسی کنید.'],
      ['محصول یا خدمت','چه پیشنهاد مشخصی ارائه می‌دهید؟','پیشنهاد را با موقعیت استفاده توضیح دهید.'],
      ['کاهنده‌های درد','کدام قابلیت، کدام درد ثبت‌شده را کاهش می‌دهد؟','رابطه علت و معلول را در جمله‌ای قابل آزمون بنویسید.'],
      ['ایجادکننده‌های منفعت','کدام قابلیت به کدام نتیجه مطلوب کمک می‌کند؟','یک متغیر قابل مشاهده برای آزمون مشخص کنید.']],
    scenarios:[['هتل تجاری',['رسیدن به جلسه صبح','صف پذیرش','اطمینان از رسیدن به جلسه','پذیرش برخط','ثبت مدارک پیش از ورود','کاهش زمان حضور در پذیرش']],
      ['بیمه مشاغل',['تمدید پوشش بدون وقفه','نگرانی فراموشی','دیدن وضعیت و موعد پوشش','داشبورد تمدید','یادآوری توافقی','تأیید پرداخت و صدور همان روز']],
      ['تأمین صنعتی',['تأمین پیوسته خط','ریسک تأخیر تحویل','رصد دقیق سفارش','قرارداد تحویل برنامه‌ای','ظرفیت رزرو شده','مشاهده زمان ورود پیش‌بینی‌شده']]],
    action:(section,answer)=>'برای «'+section+'» شاهد رفتاری یا آزمایش مشخص کنید. فرضیه: '+answer
  });
  addPlanningModel({
    id:'marketing-1',purpose:'طراحی یا بازبینی آمیخته بازاریابی خدمت در هفت مؤلفه و کشف ناهماهنگی بین وعده و اجرا.',
    method:'پیشنهادهای هفت مؤلفه را برای یک بخش مشتری و یک خدمت مشخص بررسی کنید. ابتدا وابستگی‌های بین قیمت، کانال، نیروی انسانی و فرایند را روشن کنید.',
    source:[['Central Board of Secondary Education — Marketing Mix for Services','https://cbseacademic.nic.in/web_material/Curriculum21/publication/srsec/812%20MARKETING%20XI.pdf'],
      ['Aalto University — Service productisation and marketing mix','https://aaltodoc.aalto.fi/bitstreams/3f2b9e53-7078-455b-9df9-a785e3931157/download']],
    sections:[['محصول (Product)','پیشنهاد اصلی و اجزای خدمت','مشتری در عمل چه چیزی دریافت می‌کند؟'],['قیمت (Price)','مبنای قیمت و پرداخت','مشتری مبلغ و شرایط را با چه جایگزینی مقایسه می‌کند؟'],
      ['توزیع (Place)','کانال دسترسی','خرید یا استفاده در کدام کانال برای بخش هدف آسان‌تر است؟'],['ترویج (Promotion)','پیام و نقطه تماس','وعده را با نشانه‌ای قابل اثبات بیان کنید.'],
      ['افراد (People)','رفتار مورد انتظار کارکنان','کارکنان در لحظه حساس به چه قابلیت و اختیاری نیاز دارند؟'],
      ['فرایند (Process)','مراحل و نقطه اصطکاک','کم‌کردن کدام مرحله بیشترین اثر را بر تجربه دارد؟'],
      ['شواهد ملموس (Physical Evidence)','نشانه‌ای برای اعتماد','کدام بخش کیفیت قبل یا بعد از خرید برای مشتری مشاهده‌پذیر است؟']],
    scenarios:[['هتل ساحلی',['اقامت خانوادگی','قیمت بسته سه‌شب','رزرو مستقیم','آگهی شبکه گردشگری','پذیرش پاسخ‌گو','پذیرش پیش از ورود','نمای واقعی اتاق']],
      ['بیمه درمان',['طرح سازمانی','نرخ متناسب با جمعیت','مشاور سازمانی','نمونه راهنمای خسارت','مدیر حساب مشخص','بارگذاری پرونده دیجیتال','رسید پیگیری']],
      ['آموزش مدیران',['کارگاه تمرین گفتگو','حق ثبت‌نام هر نفر','ثبت‌نام برخط','نمایش نمونه کیس','تسهیلگر آموزش‌دیده','پیش‌آزمون کوتاه و تمرین','گزارش مشارکت']]],
    action:(section,answer)=>'فرض «'+answer+'» را درباره مؤلفه «'+section+'» با یک مشتری یا یک نقطه تماس بررسی کنید.'
  });
  addPlanningModel({
    id:'marketing-6',purpose:'ساخت برنامه بازاریابی دیجیتال در چرخه برنامه‌ریزی، دستیابی، تعامل اولیه، تبدیل و درگیرسازی پس از خرید.',
    method:'برای هر مرحله، اقدام و شاخص همان مرحله را بنویسید. Action و Conversion را با رفتارهای متمایز تعریف کنید و شاخص‌های انتساب را مستقل بسنجید.',
    source:[['Smart Insights — The RACE Framework','https://www.smartinsights.com/digital-marketing-strategy/race-a-practical-framework-to-improve-your-digital-marketing/']],
    sections:[['برنامه (Plan)','هدف و گروه مخاطب','نسخه خط مبنا و دوره هدف را روشن کنید.'],['دستیابی (Reach)','کانال و نشانگر دسترسی','مخاطب هدف کجا پیام را می‌بیند و حجم آن چگونه سنجیده می‌شود؟'],
      ['تعامل اولیه (Act)','فعالیت پیش از خرید','کدام رفتار علاقه واجد شرایط را نشان می‌دهد؟'],
      ['تبدیل (Convert)','عمل نهایی و معیار','خرید، ثبت‌نام یا قرارداد را به‌عنوان تبدیل به‌روشنی تعریف کنید.'],
      ['تعامل پایدار (Engage)','فعالیت پس از خرید و شاخص','شاخص نگهداشت، تکرار خرید یا توصیه را متناسب با چرخه فروش تعریف کنید.']],
    scenarios:[['فروشگاه آنلاین',['افزایش ۱۰٪ خرید از مشتری تازه','بازدید واجد شرایط از جست‌وجو','افزودن به سبد','خرید پرداخت‌شده','تکرار خرید در ۹۰ روز']],
      ['بیمه گروهی',['دریافت ۲۰ سرنخ کارفرمایی','حضور در رویداد صنفی','درخواست استعلام','قرارداد صادرشده','تمدید سالانه']],
      ['برنامه دانشگاه',['جذب متقاضی دوره اجرایی','نمایش هدفمند اطلاعیه','دریافت برنامه درسی','ثبت‌نام قطعی','مشارکت دانش‌آموختگان']]],
    action:(section,answer)=>'برای مرحله «'+section+'» روش جمع‌آوری شاخص و موعد بازبینی را ثبت کنید. اقدام پیشنهادی: '+answer
  });

  narrativeModel({
    id:'brand-8',purpose:'ساخت نمونه رفتار شغلی برای مصاحبه، معرفی تجربه مدیریتی یا پرونده توسعه.',
    method:'بین تکلیف تیم و اقدام شخصی تفکیک قائل شوید. بخش نتیجه باید اثر و سهم قابل توضیح شما را نشان دهد.',
    source:[['Harvard Mignone Center for Career Success — Interviewing','https://careerservices.fas.harvard.edu/resources/interviewing/']],
    sections:[['موقعیت (Situation)','زمینه و مسئله','یک موقعیت مشخص را در حدی توضیح دهید که خواننده بتواند چالش را درک کند.'],
      ['مسئولیت (Task)','مسئولیت شخصی','از شما مشخصاً چه انتظاری می‌رفت؟'],
      ['اقدام (Action)','رفتار و تصمیم شما','با فعل کنشی، انتخاب خودتان و دلیل آن را شرح دهید.'],
      ['نتیجه (Result)','اثر و شاهد','چه نتیجه قابل مشاهده‌ای رخ داد و چه شاهدی برای آن دارید؟']],
    examples:[['مدیر شعبه',['صف مشتری در شروع هفته','کاهش زمان انتظار','دو دسته درخواست را در مسیر جدا قرار دادم','میانه انتظار از ۱۸ به ۱۱ دقیقه رسید']],
      ['کارشناس منابع انسانی',['جذب نیروی فنی کند بود','بهبود زمان غربال','معیار مشترک با مدیر فنی تعریف کردم','مرور هر پرونده از ۲۰ به ۱۲ دقیقه رسید']],
      ['مدرس',['بحث کلاسی محدود بود','گسترش مشارکت','بحث دونفره پیش از ارائه گروهی اضافه کردم','تعداد مشارکت‌کننده از ۵ به ۱۳ نفر رسید']]],
    complete:'پاسخ را بلند تمرین کنید. سهم شخصی و شاهد نتیجه باید در یک روایت کوتاه روشن باشد.'
  });


  narrativeModel({
    id:'brand-1',purpose:'روایت تحول مشتری یا تیم در قالب جدایی، آزمون و بازگشت.',
    method:'این کاربرگ سه بخش کلی روایت کمپبل را برای داستان مدیریتی به کار می‌گیرد. مسیر واقعی را با جزئیات ساختگی پر نکنید.',
    source:[['Joseph Campbell Foundation — Separation, Initiation, and Return','https://www.jcf.org/post/separation-initiation-and-return']],
    sections:[['جدایی','دعوت به تغییر و تصمیم ورود','چه چیزی شخصیت را از وضعیت آشنا بیرون می‌آورد؟'],
      ['آزمون','مانع، کمک و یادگیری','شخصیت با چه دشواری مواجه می‌شود و کدام انتخاب توان او را تغییر می‌دهد؟'],
      ['بازگشت','کاربرد دستاورد و شاهد تحول','چه تغییر قابل مشاهده‌ای پس از بازگشت برای دیگران رخ می‌دهد؟']],
    examples:[['مدیر کارخانه',['خرابی تکراری او را به بازنگری شیوه کار کشاند','در آزمایش کوچک به سرپرستان اختیار داد','با ثبت اقدام‌های مستقل، روش را در شیفت دوم جاری کرد']],
      ['مشتری بیمه',['با خسارت برای نخستین بار وارد مسیر ثبت پرونده شد','کارشناس به تکمیل مدارک کمک کرد','از تجربه به‌عنوان راهنمای همکاران استفاده کرد']],
      ['دانشجو',['در برابر تحلیل یک کیس واقعی مردد بود','با تمرین و بازخورد، فرض‌هایش را بازبینی کرد','توانست تصمیم خود را در کلاس با شواهد توضیح دهد']]],
    complete:'در بازخوانی، انتخاب شخصیت و شواهد تغییر را روشن کنید.'
  });
  narrativeModel({
    id:'brand-3',purpose:'بازاندیشی پس از تجربه، استخراج معنا و تبدیل یادگیری به عمل.',
    method:'ابتدا رویداد و مشاهدات، سپس اهمیت و یادگیری و در آخر یک اقدام با زمان پیگیری ثبت می‌شود.',
    source:[['University of Edinburgh — What? So What? Now What?','https://reflection.ed.ac.uk/reflectors-toolkit/reflecting-on-experience/what-so-what-now-what'],
      ['University of Warwick — Reflection Toolkit','https://warwick.ac.uk/services/skills/warwickaward/help-centre/selfreflection/what/']],
    sections:[['چه رخ داد؟','رویداد و مشاهده','کدام جزئیات برای فهم اتفاق ضروری است؟'],
      ['چه اهمیتی دارد؟','تفسیر و یادگیری','کدام فرض شما پس از این تجربه تغییر کرد؟'],
      ['حالا چه کنیم؟','آزمایش یا تغییر بعدی','در موقعیت مشابه چه کار متفاوتی انجام می‌دهید و چه زمانی آن را مرور می‌کنید؟']],
    examples:[['جلسه مشتری',['در بازبینی فرصت صحبت به تیم اجرا نرسید','فرض آمادگی اجرا را از مدیران گرفته بودیم','جلسه چهارشنبه با گزارش مستقیم اجرا شروع شود']],
      ['کلاس MBA',['بیشتر گروه‌ها بر یک فرضیه توافق کردند','داده‌های ناسازگار در کیس نادیده گرفته شد','جلسه بعد هر گروه یک شاهد مخالف معرفی کند']],
      ['تولید',['پایلوت در شیفت صبح موفق بود','ساعت حضور تعمیرکار در نتیجه دخیل بود','جمعه آزمایش را در شیفت عصر تکرار کنیم']]],
    complete:'اقدام را در تقویم بگذارید و در موعد بازبینی، اثر آن را ثبت کنید.'
  });
  narrativeModel({
    id:'brand-4',purpose:'چیدن یک داستان حول زمینه، افزایش تنش، نقطه اوج، پیامد و فرجام.',
    method:'نسخه آموزشی پنج‌مرحله‌ای هرم فرایتاگ برای طراحی روایت استفاده شده است. می‌توان ترتیب ارائه را در تدوین تغییر داد.',
    source:[['Texas A&M University — Narrative Structures','https://manifold.artsci.tamu.edu/read/images-in-motion/section/2-4-narrative-structures']],
    sections:[['معرفی','شخصیت، زمینه و انتظار','در شروع چه وضعیتی عادی است؟'],
      ['افزایش تنش','زنجیره رویدادهای دشوارتر','چرا ادامه وضع موجود برای شخصیت سخت‌تر می‌شود؟'],
      ['اوج','انتخاب تعیین‌کننده','کدام عمل جهت داستان را عوض می‌کند؟'],
      ['پیامد','نتیجه نزدیک تصمیم','بعد از انتخاب چه چیز به‌طور مستقیم تغییر می‌کند؟'],
      ['فرجام','وضعیت تازه و معنی','داستان چه تغییری را به مخاطب نشان می‌دهد؟']],
    examples:[['بسته‌بندی',['خط با برنامه عادی کار می‌کرد','سفارش اضافه و خرابی هم‌زمان شد','تیم ترتیب سفارش را با مشتری بازتنظیم کرد','سفارش فوری به‌موقع رسید','قاعده ظرفیت رزرو تعریف شد']],
      ['گردشگری',['هتل به پذیرش حضوری متکی بود','ورود هم‌زمان گروه‌ها صف ساخت','پذیرش گروهی پیش از ورود آزمایش شد','صف روز بعد کوتاه شد','پذیرش پیش‌هنگام به گزینه رزرو تبدیل شد']],
      ['بیمه',['شعبه فرم واحد داشت','پرونده‌های ناقص برمی‌گشت','پرونده‌ها بر اساس نوع خسارت تفکیک شدند','تعداد برگشت کمتر شد','چک‌لیست‌های تخصصی تدوین شدند']]],
    complete:'ریتم روایت را مرور کنید. نقطه اوج باید با پیامد قابل مشاهده پیوند داشته باشد.'
  });
  narrativeModel({
    id:'brand-6',purpose:'ساخت ستون فقرات روایت با وضعیت عادی، رخداد برهم‌زننده، پیامدهای علّی و وضعیت تازه.',
    method:'کاربرگ از Story Spine کِن آدامز الهام گرفته است که در روایت‌پردازی پیکسار نیز رواج یافت. در بخش پیامد، رابطه علت را روشن کنید.',
    source:[['Aerogramme Writers’ Studio — The Story Spine','https://www.aerogrammestudio.com/2013/03/22/the-story-spine-pixars-4th-rule-of-storytelling/']],
    sections:[['آغاز','شخصیت و وضع معمول','جریان روزمره پیش از تغییر چطور بود؟'],
      ['رخداد آغازگر','اتفاقی که نظم را برهم زد','چرا ادامه روش قدیمی دیگر کافی نبود؟'],
      ['زنجیره پیامد','پیامد اول و پیامد بعدی','هر واکنش چگونه شرایط را برای رخداد بعدی ساخت؟'],
      ['گره‌گشایی','نقطه حل مسئله و وضعیت تازه','در پایان، کدام رفتار یا نتیجه پایدارتر شد؟']],
    examples:[['استارتاپ',['تیم هر هفته تغییر کوچک منتشر می‌کرد','یک ویژگی باعث تماس‌های زیاد شد','تیم تماس‌ها را کدگذاری کرد و زبان رابط را تغییر داد','پرسش‌ها کمتر شد و تست فهم پیش از انتشار اضافه شد']],
      ['پشتیبانی',['سفارش‌های تأخیری جدا ثبت نمی‌شدند','یک مشتری در جلسه موعد را زیر سؤال برد','تیم گزارش روزانه ساخت و علت تأخیر را تفکیک کرد','بازبینی موعد از ابتدا به مشتری اعلام شد']],
      ['دانشگاه',['هر فرد تحلیل را جدا می‌نوشت','بخش شواهد در تکلیف‌ها ضعیف بود','گروه‌ها شاهدهای یکدیگر را بررسی کردند','در نسخه بعد، استدلال‌ها با شاهد مشخص همراه شد']]],
    complete:'در بازخوانی، بررسی کنید که هر پیامد از رخداد یا انتخاب قبلی نتیجه می‌شود.'
  });
  narrativeModel({
    id:'brand-9',purpose:'ساخت مقدمه تحلیلی و پاسخ مدیریتی در قالب وضعیت، پیچیدگی، پرسش و پاسخ.',
    method:'توصیه باید به پرسشی پاسخ دهد که مستقیماً از پیچیدگی ایجاد شده است. اجزای پاسخ را بعد از معرفی به شواهد متصل کنید.',
    source:[['Barbara Minto — The Pyramid Principle','https://www.barbaraminto.com/concept']],
    sections:[['وضعیت (S)','زمینه مورد توافق','چه واقعیت مشترکی مخاطب را وارد مسئله می‌کند؟'],
      ['پیچیدگی (C)','تغییر یا تعارض جدید','چه چیزی باعث شده تصمیم امروز ضرورت پیدا کند؟'],
      ['پرسش (Q)','پرسش تصمیم','مخاطب باید دقیقاً درباره چه انتخابی تصمیم بگیرد؟'],
      ['پاسخ (A)','پیشنهاد و دلیل اصلی','توصیه خود را در یک جمله عملی همراه با پشتوانه بنویسید.']],
    examples:[['مدیرعامل کارخانه',['تقاضای سه محصول پایدار است','ظرفیت بسته‌بندی محدود شده است','کدام محصول اولویت دارد؟','محصول با بیشترین حاشیه در ساعت گلوگاه را آزمون کنید']],
      ['مدیر شعبه',['ثبت پرونده برخط راه افتاده است','شکایت درباره ابهام در بارگذاری بالا رفته است','چطور شکایت را کم کنیم؟','راهنمای تصویری یک شعبه را آزمایش کنید']],
      ['هیئت‌مدیره هتل',['رزرو مستقیم رشد کرده است','ظرفیت پذیرش در ساعات پیک کافی نیست','چه تغییر کم‌هزینه‌ای صف را کم می‌کند؟','پیش‌ثبت‌نام گروه‌های بزرگ در یک هفته آزموده شود']]],
    complete:'پاسخ را با پرسش مقایسه کنید و شواهد اصلی را در نخستین بند ارائه دهید.'
  });
  narrativeModel({
    id:'brand-10',purpose:'فشرده‌کردن استدلال به زمینه مشترک، تعارض و پیامد عملی.',
    method:'AND زمینه را می‌سازد، BUT تغییر یا مانع را روشن می‌کند و THEREFORE پاسخ را به همان مانع پیوند می‌دهد.',
    source:[['ABT Narrative Training Program','https://abtnarrative.com/']],
    sections:[['و (AND)','زمینه یا هدف مشترک','کدام زمینه برای شنونده آشنا و به تصمیم مرتبط است؟'],
      ['اما (BUT)','معضل تعیین‌کننده','یکی از مانع‌هایی را بیان کنید که هدف را تهدید می‌کند.'],
      ['بنابراین (THEREFORE)','اقدام یا پیامد','اقدام، دقیقاً چه بخشی از مانع را برطرف می‌کند؟']],
    examples:[['بیمه',['می‌خواهیم خسارت را زودتر بپردازیم','پرونده ناقص زمان ارزیابی را زیاد می‌کند','اعتبارسنجی اولیه را در یک شعبه آزمایش کنیم']],
      ['تولید',['سفارش جدید رشد کرده است','ترکیب محصول گلوگاه را تشدید می‌کند','حاشیه هر ساعت گلوگاه را معیار اولویت کنیم']],
      ['آموزش',['تمرین کیس فهم مفاهیم را آشکار می‌کند','تعریف مسئله بدون شواهد نوشته می‌شود','یک شاهد پایه پیش از ارسال پاسخ الزامی شود']]],
    complete:'این سه بخش را در یک پاراگراف کوتاه بخوانید و رابطه تصمیم با مانع را بررسی کنید.'
  });
  narrativeModel({
    id:'brand-11',purpose:'ساخت روایت سه‌پرده‌ای برای کیس مدیریتی، معرفی تحول یا ارتباط سازمانی.',
    method:'پرده اول قرارداد روایت را می‌سازد، پرده دوم آزمون و رویارویی را نشان می‌دهد و پرده سوم مسیر حل را روشن می‌کند.',
    source:[['CUNY Academic Commons — The Syd Field Paradigm','https://s3.amazonaws.com/files.commons.gc.cuny.edu/wp-content/blogs.dir/13117/files/2018/08/Three-Act-Structure.Jim-Soto-glosses-SYD_FIELD.pdf']],
    sections:[['آغاز','زمینه، شخصیت و تغییر آغازگر','چه رویدادی سؤال اصلی داستان را ایجاد کرد؟'],
      ['رویارویی','مانع، انتخاب و نقطه چرخش','کدام تصمیم یا شکست موجب شد مسیر اجرا تغییر کند؟'],
      ['حل','نتیجه و تصویر پایان','رفتار یا شرایط در پایان چه تفاوتی دارد؟']],
    examples:[['هتل',['گروه بزرگی خارج از زمان معمول رسید','صف شکل گرفت و مدیر شیفت فرایند را دوشاخه کرد','پذیرش گروهی به برنامه رزرو اضافه شد']],
      ['سازمان عمومی',['تقاضا برای خدمت غیرحضوری زیاد شد','تیم بین سرعت و دقت ثبت در پایلوت گیر کرد','اعتبارسنجی خودکار و بررسی موارد خاص تفکیک شد']],
      ['برند آموزشی',['مشتری به‌دنبال آموزش مذاکره بود','آزمون نخست نشان داد مسئله اصلی تمرین بازخورد است','تمرین مبتنی بر موقعیت واقعی جای اسلایدهای اضافی را گرفت']]],
    complete:'بررسی کنید هر پرده تغییر مشخصی در موقعیت یا فهم مخاطب ایجاد می‌کند.'
  });

  window.HB_TOOL_MODELS=models;
  window.HB_MODEL_BUILDERS={texts,number,choice,rated,group,report,n,format,samples,evidence,addPlanningModel,narrativeModel};
})();
