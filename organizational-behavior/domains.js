(() => {
  'use strict';
  if (new URLSearchParams(location.search).get('view') === 'classroom') return;
  const selector = document.querySelector('[data-ob-domains]');
  if (!selector) return;
  const root = new URL(selector.dataset.obDomains, location.href);
  const routes = new Map([
    ['home', ['', 'همه ابزارها']],
    ['amo', ['amo/', 'AMO و عملکرد فردی']],
    ['motivation', ['#motivation', 'انگیزش']],
    ['flow', ['flow/', 'غرقگی']],
    ['perception', ['perception/', 'ادراک و خطاهای قضاوت']],
    ['attribution', ['attribution/', 'نظریه اسناد']],
    ['personality', ['personality/', 'شخصیت و پنج عامل بزرگ']],
    ['emotional-intelligence', ['emotional-intelligence/', 'هوش هیجانی گلمن']],
    ['johari', ['johari/', 'پنجره جوهری']],
    ['talent', ['talent/', 'کشف و توسعه استعدادها']]
  ]);
  const select = document.createElement('select'), label = document.createElement('label');
  label.htmlFor = select.id = 'ob-domain';
  label.textContent = 'تغییر ابزار';
  for (const [value, [,name]] of routes) select.add(new Option(name,value));
  select.value = selector.dataset.current || 'home';
  select.addEventListener('change', () => location.assign(new URL(routes.get(select.value)[0],root)));
  selector.append(label,select);selector.hidden=false;
  window.addEventListener('pageshow',()=>{select.value=selector.dataset.current||'home'});
  const stageMap={
    flow:[['concept','مفهوم غرقگی'],['map','شبیه‌ساز چالش و مهارت'],['cases','تمرین با کیس'],['practice','آزمون یادگیری'],['real','مسئله واقعی من']],
    perception:[['practice','تمرین با کیس'],['glossary','راهنمای خطاهای قضاوت']],
    attribution:[['model','آشنایی و شبیه‌ساز'],['practice','تمرین با کیس']],
    personality:[['model','آشنایی و شبیه‌ساز'],['practice','تمرین با کیس']],
    'emotional-intelligence':[['model','آشنایی با شایستگی‌ها'],['practice','تمرین با کیس']],
    johari:[['concept','آشنایی با چهار خانه'],['practice','تمرین با کیس'],['real','خودآگاهی در کار']],
    amo:[['learn','آشنایی با AMO'],['cases','تمرین با کیس'],['sim','شبیه‌ساز'],['own','مسئله واقعی من']],
    talent:[['learn','آشنایی با استعداد'],['discover','خودارزیابی اختیاری HB'],['profile','پروفایل من'],['practice','تمرین مدیریتی'],['plan','برنامه توسعه'],['coach','کوچینگ تخصصی']],
    motivation:[['motivation','شروع انگیزش'],['learn','شناخت انگیزش'],['cases','تمرین با کیس'],['quiz','آزمون یادگیری'],['real','مسئله واقعی من']]
  };
  const nfmt=new Intl.NumberFormat('fa-IR');
  function node(tag,text){const el=document.createElement(tag);if(text)el.textContent=text;return el}
  function guide(stages,onChoose){
    const box=node('div');box.className='ob-guide';box.setAttribute('role','group');box.setAttribute('aria-label','مسیر یادگیری');
    const field=node('div'), label=node('label','بخش ابزار'), dropdown=node('select');
    label.htmlFor=dropdown.id='ob-stage';stages.forEach(([id,title],i)=>dropdown.add(new Option(nfmt.format(i+1)+' · '+title,id)));field.append(label,dropdown);
    const controls=node('div');controls.className='ob-guide-nav';
    const prev=node('button','قبلی'), next=node('button','بعدی');prev.type=next.type='button';controls.append(prev,next);
    const status=node('p');status.className='ob-guide-status';status.setAttribute('aria-live','polite');box.append(field,controls,status);
    let at=0;
    function set(id){const i=stages.findIndex(x=>x[0]===id);if(i<0)return;at=i;dropdown.value=id;prev.disabled=i===0;next.disabled=i===stages.length-1;status.textContent='بخش '+nfmt.format(i+1)+' از '+nfmt.format(stages.length)+' · انتخاب هر بخش آزاد است.'}
    prev.onclick=()=>{if(at>0)onChoose(stages[at-1][0])};next.onclick=()=>{if(at<stages.length-1)onChoose(stages[at+1][0])};dropdown.onchange=()=>onChoose(dropdown.value);
    return {box,set};
  }
  function start(){
    const main=document.querySelector('main');if(!main)return;
    const domain=selector.dataset.current||'home';
    const isRoot=main.id==='ob-main';
    if(isRoot){
      const nav=document.getElementById('motivation-nav');if(!nav)return;
      const stages=stageMap.motivation;
      const g=guide(stages,id=>nav.querySelector('[data-view="'+id+'"]')?.click());
      nav.after(g.box);nav.classList.add('ob-original-nav');
      // Keep the original application state machine. Hide only duplicate navigation.
      const sync=()=>{const v=main.dataset.obView;g.box.hidden=v==='home'||v==='motivation';if(v!=='home')g.set(v);nav.style.display='none';};
      new MutationObserver(sync).observe(main,{attributes:true,attributeFilter:['data-ob-view']});sync();
      return;
    }
    const stages=stageMap[domain];if(!stages)return;
    const panels=stages.map(([id])=>document.getElementById(id));if(panels.some(p=>!p))return;
    if(domain==='talent'){
      const nav=main.querySelector('nav');if(!nav)return;
      const g=guide(stages,id=>{nav.querySelector('[data-tab="'+id+'"]')?.click();g.set(id)});
      nav.after(g.box);nav.hidden=true;
      const sync=()=>{const shown=panels.find(p=>!p.hidden);if(shown)g.set(shown.id)};
      const observer=new MutationObserver(sync);panels.forEach(p=>observer.observe(p,{attributes:true,attributeFilter:['hidden']}));sync();
      document.body.classList.add('ob-guided');const own=main.querySelector('.hb-case-entry');if(own)main.append(own);
      return;
    }
    const original=document.querySelector('header nav')||main.querySelector('.mode');
    let active='';
    const byId=id=>stages.findIndex(x=>x[0]===id);
    const fromHash=()=>{let hash=location.hash.slice(1);try{hash=decodeURIComponent(hash)}catch{};if(byId(hash)>=0)return hash;const target=document.getElementById(hash);return panels.find(p=>target&&p.contains(target))?.id||stages[0][0]};
    const g=guide(stages,id=>show(id,true,true));
    function show(id,write=false,move=false){
      if(byId(id)<0)return;
      active=id;panels.forEach(p=>p.hidden=p.id!==id);g.set(id);
      if(write&&location.hash!=='#'+id)history.pushState(null,'','#'+id);
      if(move){const heading=document.getElementById(id).querySelector('h2')||document.getElementById(id);heading.tabIndex=-1;heading.focus({preventScroll:true});g.box.scrollIntoView({block:'start',behavior:'auto'})}
    }
    const first=main.querySelector('section.panel');if(!first)return;
    first.before(g.box);if(original){original.hidden=true;original.classList.add('ob-original-nav')}
    const own=main.querySelector('.hb-case-entry');if(own)main.append(own);
    document.body.classList.add('ob-guided');
    // Keep links between stages (e.g. case → flow matrix) and deep links working.
    document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const id=a.getAttribute('href').slice(1);if(byId(id)<0)return;show(id,false,false)},true);
    window.addEventListener('hashchange',()=>show(fromHash()));window.addEventListener('popstate',()=>show(fromHash()));
    show(fromHash()); 
    if(domain==='flow'){const list=document.getElementById('case-list');list?.addEventListener('toggle',e=>{if(e.target.tagName==='DETAILS'&&e.target.open&&e.target.parentElement===list)for(const d of list.children)if(d!==e.target&&d.tagName==='DETAILS')d.open=false},true)}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();