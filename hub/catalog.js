/* HB Hub · purpose-led discovery, quick access and accessible app directory.
   Only app destination identifiers are stored on this device. Never app data or credentials. */
(function(){'use strict';
 const input=document.getElementById('superSearch');
 const groups=[...document.querySelectorAll('.super-group')];
 const categorySelect=document.getElementById('hubCategory');
 const options=[...categorySelect.options];
 const empty=document.getElementById('superEmpty');
 const expandSearch=document.getElementById('superExpandSearch');
 const emptyMessage=document.getElementById('superEmptyMessage');
 const reset=document.getElementById('superReset');
 const status=document.getElementById('superResultCount');
 if(!input||!groups.length||!empty)return;
 const appLinks=[...document.querySelectorAll('.super-app-link')];
 const appMap=new Map(appLinks.map(a=>[a.getAttribute('href'),a]));
 const favKey='hb-hub-saved-apps-v1',recentKey='hb-hub-recent-apps-v1';
 const valid=values=>[...new Set(Array.isArray(values)?values:[])].filter(v=>typeof v==='string'&&appMap.has(v));
 const read=key=>{try{return valid(JSON.parse(localStorage.getItem(key)||'[]'))}catch(e){return []}};
 let saved=read(favKey),recent=read(recentKey),active='all';
 const write=(key,values)=>{try{localStorage.setItem(key,JSON.stringify(values))}catch(e){}};
 const lang=()=>document.documentElement.lang==='fa'?'fa':'en';
 const translate=(en,fa)=>lang()==='fa'?fa:en;
 const normalize=value=>String(value||'').normalize('NFKC').toLocaleLowerCase()
  .replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[\u064b-\u065f\u0670]/g,'')
  .replace(/[\u200c\u200d]/g,' ').replace(/\s+/g,' ').trim();
 const squash=s=>s.replace(/\s/g,'');
 const descriptions=new Map(appLinks.map(a=>[a,normalize([
  a.dataset.search,...[...a.querySelectorAll('[data-en][data-fa]')].flatMap(e=>[e.dataset.en,e.dataset.fa])
 ].join(' '))]));
 const titleOf=(a)=>a.querySelector('.super-app-meta strong')?.getAttribute('data-'+lang())||
  a.querySelector('.super-app-meta strong')?.textContent||'';
 const descOf=(a)=>a.querySelector('.super-app-meta small')?.getAttribute('data-'+lang())||'';
 function announce(text){const node=document.getElementById('hubFavoriteStatus');if(node)node.textContent=text;}
 function iconStar(){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('width','22');svg.setAttribute('height','22');
  svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');
  svg.setAttribute('stroke-width','1.9');svg.setAttribute('stroke-linejoin','round');
  svg.setAttribute('aria-hidden','true');
  const path=document.createElementNS('http://www.w3.org/2000/svg','path');
  path.setAttribute('d','m12 2.9 2.82 5.72 6.32.92-4.57 4.45 1.08 6.29L12 17.31l-5.65 2.97 1.08-6.29-4.57-4.45 6.32-.92L12 2.9Z');
  svg.append(path);return svg;
 }
 const controls=new Map();
 function syncFavoriteControls(){
  for(const [href,button] of controls){
   const isSaved=saved.includes(href),a=appMap.get(href);
   button.setAttribute('aria-pressed',String(isSaved));
   const label=translate(isSaved?'Remove saved app: ':'Save app: ',isSaved?'حذف از نشان‌شده‌ها: ':'نشان‌کردن اپ: ')+titleOf(a);
   button.setAttribute('aria-label',label);button.title=label;
  }
  const chip=options.find(o=>o.value==='pinned');
  if(chip){chip.dataset.en='Saved ('+saved.length+')';chip.dataset.fa='نشان‌شده ('+saved.length.toLocaleString('fa-IR')+')';chip.textContent=lang()==='fa'?chip.dataset.fa:chip.dataset.en;}
 }
 function quickLink(href){
  const source=appMap.get(href),a=document.createElement('a');
  a.className='hub-quick-link';a.setAttribute('href',href);
  const img=source.querySelector('.super-app-media img');
  const frame=document.createElement('span');frame.className='hub-quick-media';
  if(img){const copy=img.cloneNode(false);copy.removeAttribute('onerror');copy.loading='lazy';copy.alt='';frame.append(copy);}
  else {frame.textContent='HB';frame.setAttribute('aria-hidden','true');}
  const names=document.createElement('span');names.className='hub-quick-meta';
  const title=document.createElement('strong');title.textContent=titleOf(source);
  const sub=document.createElement('small');sub.textContent=descOf(source);
  names.append(title,sub);a.append(frame,names);
  return a;
 }
 function fillQuick(id,values,emptyText){
  const host=document.getElementById(id);if(!host)return;
  host.replaceChildren();
  if(!values.length){
   const p=document.createElement('p');p.className='hub-quick-empty';p.textContent=emptyText;
   host.append(p);return;
  }
  values.forEach(href=>host.append(quickLink(href)));
 }
 function renderQuick(){
  const section=document.getElementById('hubQuickAccess');
  if(section)section.hidden=!saved.length&&!recent.length;
  const disclosure=document.getElementById('hubQuickDisclosure');if(disclosure)disclosure.hidden=!saved.length&&!recent.length;
  document.getElementById('hubPinnedList').closest('.hub-quick-panel').hidden=!saved.length;
  document.getElementById('hubRecentList').closest('.hub-quick-panel').hidden=!recent.length;
  fillQuick('hubPinnedList',saved,translate('Tap the star on an app below to save it here.','برای دسترسی سریع، ستاره کنار اپ‌های پایین را انتخاب کنید.'));
  fillQuick('hubRecentList',recent,translate('Open an app to see it here.','پس از بازکردن یک اپ، مسیر آن اینجا نمایش داده می‌شود.'));
  const clear=document.getElementById('hubClearRecents');
  if(clear)clear.hidden=!recent.length;
  syncFavoriteControls();
 }
 const groupPanels=new Map(),expandedGroups=new Set();
 const expandAll=document.getElementById('hbExpandAll');
 function setPanel(group,open){const p=groupPanels.get(group);if(!p)return;p.grid.hidden=!open;p.button.setAttribute('aria-expanded',String(open))}
 function syncExpand(){if(!expandAll)return;const visible=groups.filter(g=>!g.hidden&&groupPanels.has(g));const open=visible.length>0&&visible.every(g=>!groupPanels.get(g).grid.hidden);const label=expandAll.querySelector('span');if(label){label.dataset.en=open?'Collapse all':'Expand all';label.dataset.fa=open?'بستن همه':'باز کردن همه';label.textContent=translate(label.dataset.en,label.dataset.fa)}expandAll.hidden=!visible.length;expandAll.setAttribute('aria-expanded',String(open))}
 for(const group of groups){const head=group.querySelector('.super-group-head'),grid=group.querySelector('.super-grid'),title=head?.querySelector('h3'),badge=head?.querySelector('.group-count');if(!head||!grid||!title||!badge)continue;const button=document.createElement('button');button.type='button';button.className='hb-group-toggle';const name=document.createElement('span');name.textContent=title.textContent;for(const k of ['en','fa'])if(title.dataset[k])name.dataset[k]=title.dataset[k];grid.id='hb-group-'+group.dataset.group;button.setAttribute('aria-controls',grid.id);button.append(name,badge);head.replaceChildren(button);groupPanels.set(group,{grid,button});button.addEventListener('click',()=>{const open=grid.hidden;if(open)expandedGroups.add(group);else expandedGroups.delete(group);setPanel(group,open);syncExpand()})}
 expandAll?.addEventListener('click',()=>{const visible=groups.filter(g=>!g.hidden&&groupPanels.has(g));const open=!visible.every(g=>!groupPanels.get(g).grid.hidden);visible.forEach(g=>{if(open)expandedGroups.add(g);else expandedGroups.delete(g);setPanel(g,open)});syncExpand()});
 function update(){
  const query=normalize(input.value),compact=squash(query);
  let count=0,outside=0;
  for(const group of groups){
   let found=0;
   for(const a of group.querySelectorAll('.super-app-link')){
    const href=a.getAttribute('href'),hay=descriptions.get(a)||'';
    const category=active==='all'||(active==='pinned'?saved.includes(href):group.dataset.group===active);
    const textMatch=!query||hay.includes(query)||squash(hay).includes(compact);
    const match=category&&textMatch;
    if(!category&&textMatch)outside++;
    const card=a.closest('.super-app-entry')||a;
    card.hidden=!match;a.hidden=!match;
    if(match){found++;count++;}
   }
   group.hidden=!found;
   const badge=group.querySelector('.group-count');if(badge)badge.textContent=String(found);
   setPanel(group,!!found&&(!!query||active!=='all'||expandedGroups.has(group)));
  }
  syncExpand();
  empty.hidden=count>0;
  const broaden=!!query&&count===0&&outside>0;
  if(expandSearch)expandSearch.hidden=!broaden;
  if(reset)reset.hidden=broaden;
  if(emptyMessage){
   emptyMessage.dataset.fa=broaden?'در این بخش پیدا نشد، اما در بخش‌های دیگر نتیجه هست.':'اپی پیدا نشد. عبارت دیگری بنویسید یا فیلترها را پاک کنید.';
   emptyMessage.dataset.en=broaden?'No matches in this section. Other sections have results.':'No apps match. Try another term or clear the filters.';
   emptyMessage.textContent=translate(emptyMessage.dataset.en,emptyMessage.dataset.fa);
  }
  const fa=lang()==='fa';
  if(status)status.textContent=fa?'نمایش '+count.toLocaleString('fa-IR')+' مسیر دسترسی':
   'Showing '+count+' launcher entr'+(count===1?'y':'ies');
  input.setAttribute('aria-label',translate('Search applications','جست‌وجوی اپلیکیشن‌ها'));
  categorySelect.setAttribute('aria-label',translate('Application category','حوزه فعالیت'));
  const disclosure=document.getElementById('hubQuickDisclosure');if(disclosure)disclosure.hidden=!!query||active!=='all'||(!saved.length&&!recent.length);
 }
 function setFilter(kind){active=kind;categorySelect.value=kind;update();}
 function clearFilters(){input.value='';setFilter('all');input.focus();}
 function toggle(href){
  const a=appMap.get(href);if(!a)return;
  const removing=saved.includes(href);
  const restoreFocus=removing&&active==='pinned'&&document.activeElement===controls.get(href);
  saved=removing?saved.filter(x=>x!==href):[href,...saved];
  write(favKey,saved);renderQuick();update();
  if(restoreFocus){
   const next=appLinks.map(a=>a.closest('.super-app-entry')).find(card=>card&&!card.hidden&&card.getClientRects().length)?.querySelector('.super-favorite');
   (next||categorySelect).focus({preventScroll:true});
  }
  announce(translate(
   removing?'Removed from saved apps: ':'Added to saved apps: ',
   removing?'از نشان‌شده‌ها حذف شد: ':'به نشان‌شده‌ها اضافه شد: '
  )+titleOf(a));
 }
 function open(href){
  if(!appMap.has(href))return;
  recent=[href,...recent.filter(x=>x!==href)].slice(0,5);
  write(recentKey,recent);renderQuick();
 }
 for(const a of appLinks){
  const href=a.getAttribute('href');
  const wrap=document.createElement('div');wrap.className='super-app-entry';
  a.parentNode.insertBefore(wrap,a);wrap.append(a);
  const b=document.createElement('button');b.type='button';b.className='super-favorite';
  b.append(iconStar());b.addEventListener('click',()=>toggle(href));
  wrap.append(b);controls.set(href,b);
  a.addEventListener('click',()=>open(href));
 }
 document.getElementById('hubQuickAccess')?.addEventListener('click',e=>{
  const link=e.target.closest?.('a.hub-quick-link');
  if(link)open(link.getAttribute('href'));
 });
 document.getElementById('hubClearRecents')?.addEventListener('click',event=>{
  const restoreFocus=document.activeElement===event.currentTarget;
  recent=[];write(recentKey,[]);renderQuick();
  if(restoreFocus){
   const disclosure=document.getElementById('hubQuickDisclosure');
   const summary=disclosure&&!disclosure.hidden?disclosure.querySelector('summary'):null;
   (summary||categorySelect).focus({preventScroll:true});
  }
  announce(translate('Recently opened apps cleared.','سابقه اپ‌های بازشده پاک شد.'));
 });
 categorySelect.addEventListener('change',()=>setFilter(categorySelect.value));
 input.addEventListener('input',update);
 expandSearch?.addEventListener('click',()=>{setFilter('all');input.focus();});
 reset?.addEventListener('click',clearFilters);
 document.addEventListener('keydown',e=>{
  const typing=e.target.closest?.('input,textarea,select,[contenteditable="true"]');
  if((e.key==='/'||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'))&&!typing&&!e.altKey){
   e.preventDefault();input.focus();return;
  }
  if(e.key!=='Escape')return;
  if(document.activeElement===input&&input.value){e.preventDefault();input.value='';update();}
 });
 document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>{
  renderQuick();update();
 }));
 // Keep keyboard focus clear of the sticky header and mobile shortcut dock.
 // Normal scrolling remains unchanged; only an obscured focused main control moves.
 document.addEventListener('focusin',event=>{
  const target=event.target;
  if(!(target instanceof HTMLElement)||!target.closest('main')||!target.matches('a,button,input,select,textarea,summary,[tabindex]'))return;
  requestAnimationFrame(()=>{
   if(document.activeElement!==target)return;
   const r=target.getBoundingClientRect();
   if(!r.width||!r.height)return;
   const header=document.querySelector('.hb-shell-header'),dock=document.querySelector('.hb-floating-nav');
   const h=header?.getBoundingClientRect(),d=dock?.getBoundingClientRect();
   const top=(h&&h.height&&h.top<=0?h.bottom:0)+8;
   const bottom=(d&&d.height&&d.top>0?Math.min(innerHeight,d.top):innerHeight)-8;
   if(bottom<=top)return;
   if(r.top<top||r.bottom>bottom){
    const usable=bottom-top;
    const delta=r.height>usable?r.top-top:r.top<top?r.top-top:r.bottom-bottom;
    window.scrollBy({top:delta,behavior:'instant'});
   }
  });
 });
 const all=options.find(o=>o.value==='all');
 if(all){
  all.dataset.en='All ('+appLinks.length+')';
  all.dataset.fa='همه ('+appLinks.length.toLocaleString('fa-IR')+')';
  all.textContent=lang()==='fa'?all.dataset.fa:all.dataset.en;
 }
 function applyCategoryLink(){
  const requested=location.hash.slice(1);
  const category=options.find(o=>o.value===requested);
  if(category)setFilter(category.value);
 }
 window.addEventListener('hashchange',applyCategoryLink);
 renderQuick();update();applyCategoryLink();
})();