"use strict";
(() => {
 const t=JSON.parse(document.querySelector('#locale').textContent), $=id=>document.getElementById(id);
 const loc=t.lang==="fa"?"fa-IR":t.lang==="hi"?"en-IN":"en-US";
 const n=new Intl.NumberFormat(loc,{maximumFractionDigits:3}), money=new Intl.NumberFormat(loc,{style:"currency",currency:"USD",currencyDisplay:"narrowSymbol",minimumFractionDigits:2,maximumFractionDigits:2});
 const rateBase=document.body.dataset.shared;
 let card=null, demo=false, current=null, fingerprint='', clockSignature='', pdfBusy=false, rateBusy=false, refreshPromise=null;
 const asyncText={fa:['در حال بررسی نرخ‌ها','در حال آماده‌سازی PDF'],hi:['दरों की जाँच जारी','PDF तैयार हो रहा है'],en:['Checking current rates','Preparing PDF']}[t.lang];
 const stateLabels={fa:{waiting:'مشخصات یا نرخ کامل نیست',checking:'در حال بررسی نرخ‌ها',ready:'برآورد قیمت آماده است',creating:'در حال ساخت فایل PDF',downloaded:'فایل PDF آماده دانلود است',error:'ساخت PDF کامل نشد'},en:{waiting:'Details or rates incomplete',checking:'Checking today’s rates',ready:'Price estimate ready',creating:'Creating the PDF',downloaded:'PDF prepared for download',error:'PDF could not be created'},hi:{waiting:'विवरण या दर अधूरी है',checking:'आज की दरें जाँची जा रही हैं',ready:'मूल्य का अनुमान तैयार है',creating:'PDF बन रहा है',downloaded:'PDF डाउनलोड के लिए तैयार है',error:'PDF नहीं बन सका'}}[t.lang];
 let pdfOutcome='',pdfFingerprint='';
 function updateFeedback(s){
  const state=pdfBusy?'creating':rateBusy?'checking':pdfOutcome&&pdfFingerprint===fingerprint?pdfOutcome:s.total!==null?'ready':'waiting';
  const node=$('quote-feedback');if(node.dataset.state!==state)node.dataset.state=state;
  if($('quote-state-text').textContent!==stateLabels[state])$('quote-state-text').textContent=stateLabels[state];
  const paperValues={'paper-product':selected('fruit'),'paper-qty':s.kg===null?'—':n.format(s.kg/1000)+' '+guide[5],'paper-amount':s.total===null?'—':money.format(s.total/100)};for(const [id,value] of Object.entries(paperValues)){const e=$(id);if(e.textContent!==value)e.textContent=value;}
 }
 const pdfLabel=$('pdf-direct').textContent;
 const guide={fa:['مرحله','ادامه','مشاهده پیشنهاد','در انتظار نرخ تجاری','قیمت برآوردی','تن'],en:['Step','Continue','Review proposal','Commercial price pending','Indicative price','t'],hi:['चरण','आगे','प्रस्ताव देखें','व्यापारिक दर बाकी','अनुमानित मूल्य','टन']}[t.lang];
 let activeStep=0;
 function showStep(step,focus=false){
  activeStep=Math.max(0,Math.min(4,step));document.body.dataset.quoteStep=String(activeStep);
  document.querySelectorAll('[data-panel]').forEach(p=>{p.hidden=Number(p.dataset.panel)!==activeStep;if(!p.hidden){p.classList.remove('panel-enter');void p.offsetWidth;p.classList.add('panel-enter')}});
  document.querySelectorAll('[data-step]').forEach(b=>{if(Number(b.dataset.step)===activeStep)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
  $('step-counter').textContent=guide[0]+' '+n.format(activeStep+1)+' / '+n.format(5);
  $('step-prev').hidden=activeStep===0;$('step-next').hidden=activeStep===4;$('step-next').textContent=activeStep===3?guide[2]:guide[1];
  if(focus){const panel=document.querySelector('[data-panel="'+activeStep+'"]');panel.querySelector('.wizard-title').focus({preventScroll:true});if(matchMedia('(max-width:880px)').matches){document.querySelector('.studio-steps').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})}}
 }

 let issuedAt=new Date(), quoteId='AP-'+issuedAt.toISOString().replace(/[-:TZ.]/g,'').slice(0,14)+'-'+Array.from(crypto.getRandomValues(new Uint8Array(3)),b=>b.toString(16).padStart(2,'0')).join('').toUpperCase();
 const tehranTime=new Intl.DateTimeFormat(loc,{timeZone:"Asia/Tehran",dateStyle:"medium",timeStyle:"medium"});
 const timeFmt=value=>tehranTime.format(new Date(value));
 const stamp=s=>typeof s==="string"&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(s)&&Number.isFinite(Date.parse(s));
 function localOpt(key,label){let o=document.createElement('option');o.value=key;o.textContent=t[label];return o}
 function updateFruit(){
  let apple=get('fruit')==='apple', v=$('variety');v.replaceChildren(...(apple?[localOpt('red','red'),localOpt('green','green'),localOpt('white','white'),localOpt('other','otherfruit')]:[localOpt('specified','specified')]));
  $('purpose-field').hidden=!apple;$('size-field').hidden=!apple;
  if(!apple){$('purpose').value='fresh';$('size').value='mixed'}
  else $('size').value='mixed';
 }

 const normalize=s=>{let x=s.replace(/[०-९]/g,c=>String(c.charCodeAt(0)-2406)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776)).replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/٫/g,'.').replace(/٬/g,',').trim();return x.includes(',')&&!/^\d{1,3}(?:,\d{3})+(?:\.\d{1,3})?$/.test(x)?'invalid':x.replace(/,/g,'');};
 function kgValue(){let s=normalize($('qty').value.trim());if(!/^\d{1,4}(?:\.\d{1,3})?$/.test(s))return null;let [a,b='']=s.split('.');let kg=Number(a)*1000+Number(b.padEnd(3,'0'));return Number.isSafeInteger(kg)&&kg>=1&&kg<=1000000?kg:null}
 function cents(micro,units){if(!Number.isSafeInteger(micro)||micro<0||micro>1000000000000||!Number.isSafeInteger(units)||units<0)return null;let result=(BigInt(micro)*BigInt(units)+5000n)/10000n;if(result>BigInt(Number.MAX_SAFE_INTEGER))return null;return Number(result)}
 const get=(key)=>$(key).value;
 const selected=(key)=>$(key).selectedOptions[0]?.textContent||'';
 function approved(now=Date.now()){
  if(!card||card.schemaVersion!==2||card.currency!=="USD"||card.status!=="approved"||!card.commercialRateId||!stamp(card.approvedAt)||!stamp(card.validFrom)||!stamp(card.expiresAt))return {ok:false,label:t.valid};
  const a=Date.parse(card.approvedAt),f=Date.parse(card.validFrom),e=Date.parse(card.expiresAt);
  if(a>now||a>f||f>=e||(!demo&&e-f>86400000))return {ok:false,label:t.valid};
  if(now<f)return {ok:false,label:t.ratefuture};
  if(now>=e)return {ok:false,label:t.rateexpired};
  return {ok:true,label:card.commercialRateId,expires:e};
 }
 function rateCost(entry,kg,packages,valid){
  const candidates=(Array.isArray(entry)?entry:[entry]).filter(e=>e&&Number.isSafeInteger(e.minKg)&&Number.isSafeInteger(e.maxKg)&&e.minKg>=1&&e.maxKg>=e.minKg&&kg>=e.minKg&&kg<=e.maxKg);
  if(candidates.length!==1)return null;entry=candidates[0];
  if(!entry||!stamp(entry.expiresAt)||Date.now()>=Date.parse(entry.expiresAt)||!["perKg","perPackage","perShipment","perContainer"].includes(entry.basis))return null;
  let units=entry.basis==="perKg"?kg:entry.basis==="perPackage"?packages:entry.basis==="perShipment"?1:(Number.isSafeInteger(entry.capacityKg)&&entry.capacityKg>0?Math.ceil(kg/entry.capacityKg):null);
  let amount=units===null?null:cents(entry.usdMicros,units);return amount===null?null:{amount,expires:Math.min(valid.expires,Date.parse(entry.expiresAt))};
 }
 function updatePlace(){
  let route=get('route');$('place').value=route==='fca-iran'?'':route==='custom'?'':t.portloc;
  $('place').placeholder=route==='fca-iran'?t.fcaloc:route==='custom'?t.customloc:t.portloc;
  $('place').readOnly=route==='cfr-jnpt'||route==='cif-jnpt';
 }
 function build(){
  const kg=kgValue(), weight=Number(get('weight')), packages=kg?Math.ceil(kg/weight):0, last=kg?kg-(packages-1)*weight:0;
  const route=get('route'), valid=approved(), place=get('place').trim(), routeCard=valid.ok?card.routes?.[route]:null, fruitKey=[get('fruit'),get('purpose'),get('variety'),get('grade'),get('fruit')==='apple'?get('size'):'na'].join('/'), packKey=[get('pack'),weight].join('/');
  // A commercial route is usable only if explicitly approved and the selected named place matches its rate card.
  const routeOk=!!(routeCard&&routeCard.approved===true&&(route==='cfr-jnpt'||route==='cif-jnpt' ? routeCard.placeId==='IN-JNPT' : route==='fca-iran' ? typeof routeCard.namedPlace==='string'&&place.length>0&&[routeCard.namedPlace,...(Array.isArray(routeCard.aliases)?routeCard.aliases:[])].some(v=>typeof v==='string'&&v.trim().toLowerCase()===place.toLowerCase()) : false));
  const applicable=(key)=>key==='freight'?route!=='fca-iran':key==='insurance'?route==='cif-jnpt'||route==='custom':true;
  const lines=['goods','packline','origin','export','freight','insurance'].map(key=>{
   if(!applicable(key))return {key,status:'excluded',amount:null};
   let amt=null;if(kg&&valid.ok){
    if(key==='goods'&&get('variety')!=='other'&&get('grade')!=='other'&&(get('fruit')!=='apple'||get('size')!=='mixed'))amt=rateCost(card.goods?.[fruitKey],kg,packages,valid);
    if(key==='packline'&&get('pack')!=='other')amt=rateCost(card.packaging?.[packKey],kg,packages,valid);
    if(['origin','export','freight','insurance'].includes(key)&&routeOk)amt=rateCost(routeCard.lines?.[key],kg,packages,valid);
   }
   return {key,status:amt===null?'pending':'priced',amount:amt?.amount??null,expires:amt?.expires??null};
  });
  const priced=lines.filter(l=>l.status==='priced'), known=priced.reduce((a,l)=>a+l.amount,0);
  const ready=!!(kg&&valid.ok&&routeOk&&lines.every(l=>l.status!=='pending'));
  const expiry=ready?Math.min(valid.expires,...priced.map(l=>l.expires)):null;
  if(!ready&&!demo)lines.forEach(l=>{if(l.status==='priced'){l.status='pending';l.amount=null;}});
  return {kg,weight,packages,last,route,place,valid,routeOk,lines,known,hasKnown:demo&&priced.length>0,total:ready?known:null,unit:ready?known/100/kg:null,expiry};
 }
 function render(){
  current=build();const s=current;const good=s.kg!==null;
  const nextFingerprint=JSON.stringify([Array.from($('specform').querySelectorAll('input:not([type=range]),select,textarea')).map(e=>e.value),s.total,s.expiry,s.lines,card?.commercialRateId,demo]);
  if(fingerprint!==nextFingerprint){fingerprint=nextFingerprint;issuedAt=new Date();quoteId='AP-'+issuedAt.toISOString().replace(/[-:TZ.]/g,'').slice(0,14)+'-'+Array.from(crypto.getRandomValues(new Uint8Array(3)),b=>b.toString(16).padStart(2,'0')).join('').toUpperCase();}
  $('mobile-qty').textContent=s.total!==null?money.format(s.total/100):good?n.format(s.packages):'—';
  $('mobile-label').textContent=s.total!==null?t.total:t.packages;
  $('quantity-display').textContent=good?n.format(s.kg/1000)+' '+guide[5]:'—';
  $('mobile-rate-caption').textContent=s.total!==null?guide[4]:guide[3];
  $('hero-rate-text').textContent=s.total!==null?guide[4]+' · '+money.format(s.total/100):guide[3];
  document.querySelectorAll('[data-photo]').forEach(e=>e.setAttribute('aria-hidden',String(e.dataset.photo!==get('fruit'))));
  const summaryItems=[selected('fruit'),good?n.format(s.kg/1000)+' '+guide[5]:'—',selected('pack'),selected('route')];
  document.querySelectorAll('[data-summary-index]').forEach(e=>{let next=summaryItems[Number(e.dataset.summaryIndex)];if(e.textContent!==next){e.textContent=next;e.classList.remove('summary-pulse');void e.offsetWidth;e.classList.add('summary-pulse')}});
  const complete=[get('fruit')!=='apple'||(get('grade')!=='other'&&get('size')!=='mixed'),good,get('pack')!=='other',!!s.place];
  document.querySelectorAll('[data-step]').forEach(b=>b.classList.toggle('step-filled',!!complete[Number(b.dataset.step)]));
  if(good){$('qty-range').value=String(Math.max(1,Math.min(1000,Math.round(s.kg/1000))));$('qty-range').style.setProperty('--slider-progress',((Number($('qty-range').value)-1)/999*100)+'%');}
  document.querySelectorAll('button[data-fruit]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.fruit===get('fruit'))));
  document.querySelectorAll('[data-tonnes]').forEach(b=>b.setAttribute('aria-pressed',String(good&&Number(b.dataset.tonnes)*1000===s.kg)));

  $('qty').setAttribute('aria-invalid',String(!good));$('qtyerr').textContent=good?'':t.invalid;
  $('netkg').textContent=good?n.format(s.kg):'—';$('cartons').textContent=good?n.format(s.packages):'—';$('last-carton').textContent=!good?'—':s.last===s.weight?t.allfull:t.last+': '+n.format(s.last)+' '+t.partial;
  $('term-note').textContent=({ 'fca-iran':t.fcanote,'cfr-jnpt':t.cfrnote,'cif-jnpt':t.cifnote,'custom':t.customnote})[s.route];
  $('demo-banner').hidden=!demo;
  $('rate-status').textContent=rateBusy?asyncText[0]:demo?t.sampletitle:s.valid.label;
  $('rate-status').setAttribute('aria-busy',String(rateBusy));
  updateFeedback(s);
  const container=$('line-items');container.replaceChildren();
  for(const l of s.lines){const row=document.createElement('div'),name=document.createElement('span'),v=document.createElement('b');row.className='line';name.textContent=t[l.key];v.className='is-'+l.status;v.textContent=l.status==='priced'?money.format(l.amount/100):l.status==='excluded'?t.excluded:t.pending;row.append(name,v);container.append(row)}
  $('known-row').hidden=!s.hasKnown||s.total!==null;$('known').textContent=s.hasKnown?money.format(s.known/100):'—';
  $('total').textContent=s.total!==null?money.format(s.total/100):'—';$('unit').textContent=s.unit!==null?money.format(s.unit):'—';
  $('estimate-note').textContent=!good?t.invalid:s.total!==null?t.estimate:s.valid.ok&&!s.routeOk?t.pendingroute:s.valid.ok?(t.modelIncomplete||t.pendingmsg):t.pendingmsg;
  $('rate-meta').textContent=s.total!==null?t.version+': '+card.commercialRateId+' · '+(card.referenceDate?(t.refdate||'Model reference')+': '+card.referenceDate+' · ':'')+t.timevalid+': '+timeFmt(s.expiry):t.sourcelabel;
  ['copy','download','print','pdf-direct'].forEach(id=>$(id).disabled=!good||(id==='pdf-direct'&&pdfBusy));
  $('pdf-direct').setAttribute('aria-busy',String(pdfBusy));$('pdf-direct').textContent=pdfBusy?asyncText[1]:pdfLabel;
  const contact=document.querySelector('.contact-link');contact.href='mailto:info@aframad.com'+(good&&!demo?'?subject='+encodeURIComponent('AFRAMAD PRIME | '+quoteId)+'&body='+encodeURIComponent(summary()):'');
 }
 function summary(){
  const s=build(), result=[t.ref+' | AFRAMAD PRIME',demo?t.demo:'',t.quoteid+': '+quoteId,t.prepared+': '+timeFmt(issuedAt),t.version+': '+(s.total!==null?card.commercialRateId+' / '+(card.referenceDate?(t.refdate||'Model reference')+': '+card.referenceDate+' / ':'')+timeFmt(s.expiry):s.valid.label),'',t.specs,t.fruit+': '+selected('fruit'),t.purpose+': '+(get('fruit')==='apple'?selected('purpose'):'—'),t.variety+': '+selected('variety'),t.grade+': '+selected('grade'),t.size+': '+(get('fruit')==='apple'?selected('size'):'—'),t.qtylabel+': '+n.format(s.kg/1000)+' '+t.tons,t.netweight+': '+n.format(s.kg)+' '+t.net,t.pack+': '+selected('pack'),t.weight+': '+selected('weight'),t.packages+': '+n.format(s.packages),t.last+': '+n.format(s.last)+' '+t.kgshort,t.routekind+': '+selected('route'),t.named+': '+(s.place||t.pending),t.date+': '+(get('date')||'—'),t.extra+': '+(get('extra').trim()||'—'),t.contact+': '+(get('company').trim()||'—'),t.email+': '+(get('email').trim()||'—'),'','USD',...s.lines.map(l=>t[l.key]+': '+(l.status==='priced'?money.format(l.amount/100):l.status==='excluded'?t.excluded:t.pending))];
  if(s.hasKnown&&s.total===null)result.push(t.known+': '+money.format(s.known/100));
  result.push(t.total+': '+(s.total===null?t.pendingall:money.format(s.total/100)),t.perkg+': '+(s.unit===null?t.pendingall:money.format(s.unit)),'',t.estnote,t.duties,$('term-note').textContent);
  return result.filter(x=>x!==undefined).join('\n');
 }
 document.documentElement.classList.add('js-ready');
 document.querySelectorAll('[data-step]').forEach(b=>b.addEventListener('click',()=>showStep(Number(b.dataset.step),true)));
 $('step-prev').addEventListener('click',()=>showStep(activeStep-1,true));$('step-next').addEventListener('click',()=>showStep(activeStep+1,true));
 document.querySelector('.mobile-quote a').addEventListener('click',e=>{e.preventDefault();showStep(4,false);$('quote-result').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})});

 document.querySelectorAll('button[data-fruit]').forEach(b=>b.addEventListener('click',()=>{if(get('fruit')!==b.dataset.fruit){$('fruit').value=b.dataset.fruit;updateFruit();render()}}));
 const setQty=value=>{$('qty').value=String(value);render()};
 $('qty-range').addEventListener('input',e=>setQty(e.target.value));
 document.querySelectorAll('[data-tonnes]').forEach(b=>b.addEventListener('click',()=>setQty(b.dataset.tonnes)));
 $('specform').addEventListener('submit',e=>e.preventDefault());
 $('specform').addEventListener('input',render);
 $('specform').addEventListener('change',e=>{if(e.target.id==='route')updatePlace();if(e.target.id==='fruit')updateFruit();render()});
 $('specform').addEventListener('reset',()=>setTimeout(()=>{updateFruit();updatePlace();render()},0));
 $('download').addEventListener('click',async()=>{await refreshRates();if(!kgValue())return;let b=new Blob(['\ufeff'+summary()],{type:'text/plain;charset=utf-8'}),a=document.createElement('a'),u=URL.createObjectURL(b);a.href=u;a.download='AFRAMAD-PRIME-'+(demo?'DEMO-':'')+'proposal-'+new Date().toISOString().slice(0,10)+'.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000)});
 $('copy').addEventListener('click',async()=>{try{await refreshRates();await navigator.clipboard.writeText(summary());$('action-status').textContent=t.copied}catch{$('action-status').textContent=t.copyfail}});
 function fillPrint(){
  let s=build(),set=(id,x)=>$(id).textContent=x,appendPair=(container,label,value)=>{let d=document.createElement('div'),a=document.createElement('small'),b=document.createElement('strong');a.textContent=label;b.textContent=value;d.append(a,b);container.append(d)};
  $('printed').dataset.fruit=get('fruit');$('printed').dataset.variety=get('variety');$('printed').dataset.priced=String(s.total!==null);
  set('print-title',(demo?t.sampletitle+' · ':'')+(s.total!==null?t.quote:t.request));let m=$('print-meta');m.replaceChildren();
  appendPair(m,t.quoteid,quoteId);appendPair(m,t.prepared,timeFmt(issuedAt));appendPair(m,t.timevalid,s.total!==null?timeFmt(s.expiry):t.pending);appendPair(m,t.version,s.total!==null?card.commercialRateId+(card.referenceDate?' · '+(t.refdate||'Model reference')+': '+card.referenceDate:''):t.pending);
  let c=$('print-specs');c.replaceChildren();
  for(let [lab,val] of [[t.contact,get('company')||'—'],[t.email,get('email')||'—'],[t.fruit,selected('fruit')],[t.variety,selected('variety')],[t.purpose,get('fruit')==='apple'?selected('purpose'):'—'],[t.grade,selected('grade')],[t.size,get('fruit')==='apple'?selected('size'):'—'],[t.qtylabel,n.format(s.kg/1000)+' '+t.tons],[t.pack,selected('pack')],[t.weight,selected('weight')],[t.packages,n.format(s.packages)],[t.last,n.format(s.last)+' '+t.kgshort],[t.routekind,selected('route')],[t.named,s.place||t.pending],[t.date,get('date')||'—'],[t.extra,get('extra')||'—']])appendPair(c,lab,val);
  let rows=$('print-lines');rows.replaceChildren();for(let l of s.lines){let tr=document.createElement('tr'),a=document.createElement('td'),b=document.createElement('td');tr.dataset.status=l.status;a.textContent=t[l.key];b.textContent=l.status==='priced'?money.format(l.amount/100):l.status==='excluded'?t.excluded:t.pending;tr.append(a,b);rows.append(tr)}
  set('print-total',t.total+'  '+(s.total===null?t.pendingall:money.format(s.total/100))+' · '+t.perkg+'  '+(s.unit===null?t.pendingall:money.format(s.unit)));
  set('print-notes',(demo?t.demo+'\n':'')+t.estnote+'\n'+t.duties+'\n'+$('term-note').textContent);
 }
 $('print').addEventListener('click',async()=>{await refreshRates();fillPrint();window.print()});
 $('pdf-direct').addEventListener('click',async()=>{
  if(pdfBusy)return;pdfOutcome='';pdfBusy=true;render();try{await refreshRates();if(!kgValue())return;fillPrint();
   const creatingFingerprint=fingerprint;const blob=await window.AframadQuotePDF.create({root:$('printed'),lang:t.lang,dir:t.dir,logo:document.querySelector('.print-head img'),title:quoteId,demo});
   let url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='AFRAMAD-PRIME-'+(demo?'DEMO-':'')+quoteId+'.pdf';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);pdfOutcome='downloaded';pdfFingerprint=creatingFingerprint
  }catch(e){pdfOutcome='error';pdfFingerprint=fingerprint;fillPrint();window.print()}finally{pdfBusy=false;render()}
 });window.addEventListener('beforeprint',fillPrint);
 showStep(0);updateFruit();updatePlace();render();
 function refreshRates(){
  if(refreshPromise)return refreshPromise;
  rateBusy=true;render();
  refreshPromise=(async()=>{try{
   const r=await fetch(rateBase+'rates.json?ts='+Date.now(),{cache:'no-store',credentials:'same-origin'});if(!r.ok)throw new Error('rates');const data=await r.json();
   demo=data?.status==='demo'&&data?.privatePreview===true&&['localhost','127.0.0.1'].includes(location.hostname);
   card=demo?{...data,status:'approved'}:data;
  }catch{card=null;demo=false}
  finally{rateBusy=false;refreshPromise=null;render()}})();return refreshPromise;
 }
 refreshRates();setInterval(refreshRates,60000);setInterval(()=>{const s=build(),sig=JSON.stringify([s.valid.label,s.total,s.expiry,s.lines]);if(sig!==clockSignature){clockSignature=sig;render()}},1000);window.addEventListener('focus',refreshRates);

})();
