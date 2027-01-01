"use strict";
(() => {
 const t=JSON.parse(document.querySelector('#locale').textContent), $=id=>document.getElementById(id);
 const loc=t.lang==="fa"?"fa-IR":t.lang==="hi"?"en-IN":"en-US";
 const n=new Intl.NumberFormat(loc,{maximumFractionDigits:3}), money=new Intl.NumberFormat(loc,{style:"currency",currency:"USD",currencyDisplay:"narrowSymbol",minimumFractionDigits:2,maximumFractionDigits:2});
 const rateBase=document.body.dataset.shared;
 const testKey={"kty":"EC","crv":"P-256","x":"J2ejI-uJK4o0YL4AWUSntnjQQgacMLsVx1iQJB1CFmw","y":"s0-1frvH0yY0DBrD-e5bXqvEO_oLQtnGwCdNh3WaaLE","ext":true};
 let testState='missing',testModel=null,modelCard=null;
 const modelKey={"kty":"EC","crv":"P-256","x":"X-pOip3ymEjhjNOeNp0EXUTzUtX6irgdkYtrR-24FQk","y":"io_tO5FtIdxfWhZ4w47gEjclX_pI-XmlJMGyZyn9o70","ext":true};
 const TEST={fa:{title:'TEST · تست غیرالزام‌آور',notice:'فقط آزمون داخلی، برآورد مورخ ۱۱ دی ۱۴۰۵ (۱ ژانویه ۲۰۲۷)، نه پیشنهاد فروش یا تأیید موجودی، کیفیت یا حمل. ارقام فقط سناریوی ارزیابی و قابل تغییرند.',scope:'سیب سرخ تازه، استاندارد، ۷۰–۸۰ میلی‌متر، ۲۰ تن، جعبه پلاستیکی ۱۰ کیلو، FCA Oshnavieh (اشنویه). فقط همین ترکیب محاسبه می‌شود.',invalid:'پیوند آزمایشی نامعتبر یا منقضی است؛ هیچ قیمتی نمایش داده نمی‌شود.',valid:'تست معتبر؛ قیمت فرض ارزیابی',filename:'TEST',copy:'خلاصه آزمایش را شخصاً برای بررسی بفرستید.'},en:{title:'TEST · NONBINDING',notice:'Internal test only, assumptions dated 1 Jan 2027. Not a sale, confirmed lot, quality or freight offer. Values are evaluation estimates and subject to change.',scope:'Fresh red apples, standard grade, 70–80 mm, 20 t, plastic 10 kg, FCA Oshnavieh. Only this combination is priced.',invalid:'Test link invalid or expired; no prices shown.',valid:'Valid test · evaluation only',filename:'TEST',copy:'Send the test summary manually for review.'},hi:{title:'TEST · गैर-बाध्यकारी',notice:'केवल आंतरिक परीक्षण, 1 जनवरी 2027 के अनुमान। बिक्री, उपलब्ध खेप, गुणवत्ता या मालभाड़े की पुष्टि नहीं। आंकड़े मूल्यांकन हेतु हैं।',scope:'ताज़ा लाल सेब, मानक ग्रेड, 70–80 mm, 20 टन, प्लास्टिक 10 kg, FCA Oshnavieh। केवल यही संयोजन मूल्यित है।',invalid:'परीक्षण लिंक अमान्य या समाप्त; कोई मूल्य नहीं।',valid:'वैध परीक्षण · केवल मूल्यांकन',filename:'TEST',copy:'परीक्षण सारांश जाँच के लिए स्वयं भेजें।'}}[t.lang];
 const MODEL_TEXT={fa:{title:'TEST · تست محاسبات متغیر',notice:'آزمون داخلی غیرالزام‌آور؛ مدل برآورد مورخ ۱۱ دی ۱۴۰۵ / ۱ ژانویه ۲۰۲۷، مبتنی بر آخرین مراجع بازار و فرض‌های مدل‌سازی. قیمت قطعی تأمین‌کننده، حمل، موجودی یا پیشنهاد فروش نیست؛ برای بررسی تجربه سامانه.',scope:'۱ کیلو تا ۱۰۰۰ تن؛ سیب، انگور، خرما، بسته‌بندی و مسیر انتخابی. هزینه حمل و اسناد به ازای گروه‌های ۲۰ تنی مدل می‌شود. FCA هر محل نام‌برده فقط فرض تحویل ایران است؛ مسیر سفارشی بدون قیمت. رنگ سیب تازه از یک مبنای مشترک مدل؛ درجه و اندازه فرآوری و درجه انگور/خرما خنثی. بسته‌بندی و بیمه فرض مدل، حمل دریایی معیار ۱۰ دسامبر، نه نرخ حمل‌کننده.',valid:'مدل آزمایشی معتبر؛ برآورد غیرالزام‌آور'},en:{title:'TEST · VARIABLE ESTIMATE',notice:'Internal nonbinding test; model dated 1 Jan 2027 using latest available market references and modeling assumptions. Not a verified supplier/carrier quotation, availability, or sale offer.',scope:'1 kg to 1,000 t; apple/grape/date, packing and delivery. Logistics/documents modeled per 20 t group. A named FCA point is an illustrative Iran-origin assumption; custom routes remain unpriced. Fresh apple colours share a modeled base; processing grade/size and grape/date grade are neutral. Packing and insurance are modeled; ocean freight is a 10 Dec benchmark, not a carrier quote.',valid:'Valid test model · nonbinding estimate'},hi:{title:'TEST · परिवर्तनीय अनुमान',notice:'आंतरिक गैर-बाध्यकारी परीक्षण; 1 जनवरी 2027 के उपलब्ध बाजार संदर्भ और मॉडल मान्यताएँ। पुष्टि की गई आपूर्तिकर्ता/वाहक दर, उपलब्धता या बिक्री ऑफर नहीं।',scope:'1 kg से 1,000 टन; सेब/अंगूर/खजूर, पैकिंग और डिलीवरी। हर 20 टन समूह का परिवहन/दस्तावेज़ मॉडल। नामित FCA ईरान का अनुमान है; अन्य मार्ग मूल्यहीन। ताज़े सेब के रंग समान मॉडल आधार; प्रोसेसिंग ग्रेड/आकार और अंगूर/खजूर ग्रेड तटस्थ। पैकिंग/बीमा मॉडल; समुद्री भाड़ा 10 दिसंबर का बेंचमार्क, वाहक कोटेशन नहीं।',valid:'वैध परीक्षण मॉडल · गैर-बाध्यकारी अनुमान'}}[t.lang];
 const words=()=>testModel?{...TEST,...MODEL_TEXT}:testState==='valid'?TEST:{...TEST,scope:MODEL_TEXT.scope};
 function modelRate(basis,usdMicros){return {basis,usdMicros,minKg:1,maxKg:1000000,expiresAt:modelCard.expiresAt,...(basis==='perContainer'?{capacityKg:testModel.groupKg}:{})}}
 function deriveModelCard(){
  if(!testModel||!modelCard)return null;const m=testModel,c={...modelCard,goods:{},packaging:{},routes:{}};
  const fruit=get('fruit'),purpose=get('purpose'),variety=get('variety'),grade=get('grade'),size=get('size'),packing=get('pack')+'/'+get('weight'),route=get('route'),place=get('place').trim();
  let v=null;if(fruit==='apple'&&['red','green','white'].includes(variety)&&['standard','premium'].includes(grade)&&['60-70','70-80','80-90'].includes(size)){v=purpose==='processing'?m.processingApple:purpose==='fresh'?m.freshApple+(grade==='premium'?m.premium:0)+m.size[size]:null}
  else if(['grape','date'].includes(fruit)&&variety==='specified'&&['standard','premium'].includes(grade)){v=m[fruit]+(grade==='premium'?m.nonApplePremium:0)}
  if(v!==null&&Number.isSafeInteger(v)&&v>=0)c.goods[[fruit,purpose,variety,grade,fruit==='apple'?size:'na'].join('/')]=modelRate('perKg',v);
  if(Object.hasOwn(m.packs,packing))c.packaging[packing]=modelRate('perPackage',m.packs[packing]);
  if(route==='fca-iran'&&place)c.routes[route]={approved:true,namedPlace:place,lines:{origin:modelRate('perContainer',m.fcaOrigin),export:modelRate('perContainer',m.export)}};
  if(route==='cfr-jnpt'||route==='cif-jnpt')c.routes[route]={approved:true,placeId:'IN-JNPT',lines:{origin:modelRate('perContainer',m.indiaOrigin),export:modelRate('perContainer',m.export),freight:modelRate('perContainer',m.sea),...(route==='cif-jnpt'?{insurance:modelRate('perContainer',m.insurance)}:{})}};
  return c;
 }

 let card=null, demo=false, current=null, fingerprint='', clockSignature='', pdfBusy=false, rateBusy=false, refreshPromise=null;
 const asyncText={fa:['در حال بررسی نرخ‌ها','در حال آماده‌سازی PDF'],hi:['दरों की जाँच जारी','PDF तैयार हो रहा है'],en:['Checking current rates','Preparing PDF']}[t.lang];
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

 let issuedAt=new Date(), quoteId='TEST-AP-'+issuedAt.toISOString().replace(/[-:TZ.]/g,'').slice(0,14)+'-'+Array.from(crypto.getRandomValues(new Uint8Array(3)),b=>b.toString(16).padStart(2,'0')).join('').toUpperCase();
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
  if(testModel)card=deriveModelCard();
  const kg=kgValue(), weight=Number(get('weight')), packages=kg?Math.ceil(kg/weight):0, last=kg?kg-(packages-1)*weight:0;
  const route=get('route'), valid=approved(), place=get('place').trim(), routeCard=valid.ok?card.routes?.[route]:null, fruitKey=[get('fruit'),get('purpose'),get('variety'),get('grade'),get('fruit')==='apple'?get('size'):'na'].join('/'), packKey=[get('pack'),weight].join('/');
  // A commercial route is usable only if explicitly approved and the selected named place matches its rate card.
  const routeOk=!!(routeCard&&testState==='valid'&&(testModel||kg===20000&&fruitKey==='apple/fresh/red/standard/70-80'&&packKey==='plastic/10'&&route==='fca-iran')&&routeCard.approved===true&&(route==='cfr-jnpt'||route==='cif-jnpt' ? routeCard.placeId==='IN-JNPT' : route==='fca-iran' ? typeof routeCard.namedPlace==='string'&&routeCard.namedPlace.trim().toLowerCase()===place.toLowerCase()&&place.length>0 : false));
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
  if(fingerprint!==nextFingerprint){fingerprint=nextFingerprint;issuedAt=new Date();quoteId='TEST-AP-'+issuedAt.toISOString().replace(/[-:TZ.]/g,'').slice(0,14)+'-'+Array.from(crypto.getRandomValues(new Uint8Array(3)),b=>b.toString(16).padStart(2,'0')).join('').toUpperCase();}
  $('mobile-qty').textContent=s.total!==null?money.format(s.total/100):good?n.format(s.packages):'—';
  $('mobile-label').textContent=s.total!==null?t.total:t.packages;
  $('quantity-display').textContent=good?n.format(s.kg/1000)+' '+guide[5]:'—';
  $('mobile-rate-caption').textContent=s.total!==null?guide[4]:guide[3];
  $('hero-rate-text').textContent=s.total!==null?words().title+' · '+money.format(s.total/100):words().title+' · '+guide[3];
  document.querySelectorAll('[data-photo]').forEach(e=>e.setAttribute('aria-hidden',String(e.dataset.photo!==get('fruit'))));
  const summaryItems=[selected('fruit'),good?n.format(s.kg/1000)+' '+guide[5]:'—',selected('pack'),selected('route')];
  document.querySelectorAll('[data-summary-index]').forEach(e=>{let next=summaryItems[Number(e.dataset.summaryIndex)];if(e.textContent!==next){e.textContent=next;e.classList.remove('summary-pulse');void e.offsetWidth;e.classList.add('summary-pulse')}});
  const complete=[get('fruit')!=='apple'||(get('grade')!=='other'&&get('size')!=='mixed'),good,get('pack')!=='other',!!s.place];
  document.querySelectorAll('[data-step]').forEach(b=>b.classList.toggle('step-filled',!!complete[Number(b.dataset.step)]));
  if(good){$('qty-range').value=String(Math.max(1,Math.min(1000,Math.round(s.kg/1000))));$('qty-range').style.setProperty('--slider-progress',((Number($('qty-range').value)-1)/999*100)+'%');}
  document.querySelectorAll('[data-fruit]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.fruit===get('fruit'))));
  document.querySelectorAll('[data-tonnes]').forEach(b=>b.setAttribute('aria-pressed',String(good&&Number(b.dataset.tonnes)*1000===s.kg)));

  $('qty').setAttribute('aria-invalid',String(!good));$('qtyerr').textContent=good?'':t.invalid;
  $('netkg').textContent=good?n.format(s.kg):'—';$('cartons').textContent=good?n.format(s.packages):'—';$('last-carton').textContent=!good?'—':s.last===s.weight?t.allfull:t.last+': '+n.format(s.last)+' '+t.partial;
  $('term-note').textContent=({ 'fca-iran':t.fcanote,'cfr-jnpt':t.cfrnote,'cif-jnpt':t.cifnote,'custom':t.customnote})[s.route];
  $('demo-banner').hidden=false;$('demo-banner').textContent=words().title+' · '+words().notice;
  $('test-state').textContent=testState==='valid'&&s.valid.ok?words().valid:words().invalid;
  $('test-scope').textContent=words().scope;
  $('rate-status').textContent=rateBusy?asyncText[0]:testState==='valid'&&s.valid.ok?words().valid:words().invalid;
  $('rate-status').setAttribute('aria-busy',String(rateBusy));
  const container=$('line-items');container.replaceChildren();
  for(const l of s.lines){const row=document.createElement('div'),name=document.createElement('span'),v=document.createElement('b');row.className='line';name.textContent=t[l.key];v.className='is-'+l.status;v.textContent=l.status==='priced'?money.format(l.amount/100):l.status==='excluded'?t.excluded:t.pending;row.append(name,v);container.append(row)}
  $('known-row').hidden=!s.hasKnown||s.total!==null;$('known').textContent=s.hasKnown?money.format(s.known/100):'—';
  $('total').textContent=s.total!==null?money.format(s.total/100):'—';$('unit').textContent=s.unit!==null?money.format(s.unit):'—';
  $('estimate-note').textContent=!good?t.invalid:s.total!==null?words().notice:s.valid.ok&&!s.routeOk?t.pendingroute:t.pendingmsg;
  $('rate-meta').textContent=s.total!==null?t.version+': '+card.commercialRateId+' · '+t.timevalid+': '+timeFmt(s.expiry):t.sourcelabel;
  ['copy','download','print','pdf-direct'].forEach(id=>$(id).disabled=!good||(id==='pdf-direct'&&pdfBusy));
  $('pdf-direct').setAttribute('aria-busy',String(pdfBusy));$('pdf-direct').textContent=pdfBusy?asyncText[1]:pdfLabel;
  const contact=document.querySelector('.contact-link');if(contact){contact.removeAttribute('href');contact.setAttribute('aria-disabled','true');contact.textContent=words().copy;}
 }
 function summary(){
  const s=build(), result=[words().title+' | AFRAMAD PRIME',words().notice,words().scope,t.quoteid+': '+quoteId,t.prepared+': '+timeFmt(issuedAt),t.version+': '+(s.total!==null?card.commercialRateId+' / '+timeFmt(s.expiry):s.valid.label),'',t.specs,t.fruit+': '+selected('fruit'),t.purpose+': '+(get('fruit')==='apple'?selected('purpose'):'—'),t.variety+': '+selected('variety'),t.grade+': '+selected('grade'),t.size+': '+(get('fruit')==='apple'?selected('size'):'—'),t.qtylabel+': '+n.format(s.kg/1000)+' '+t.tons,t.netweight+': '+n.format(s.kg)+' '+t.net,t.pack+': '+selected('pack'),t.weight+': '+selected('weight'),t.packages+': '+n.format(s.packages),t.last+': '+n.format(s.last)+' '+t.kgshort,t.routekind+': '+selected('route'),t.named+': '+(s.place||t.pending),t.date+': '+(get('date')||'—'),t.extra+': '+(get('extra').trim()||'—'),t.contact+': '+(get('company').trim()||'—'),t.email+': '+(get('email').trim()||'—'),'','USD',...s.lines.map(l=>t[l.key]+': '+(l.status==='priced'?money.format(l.amount/100):l.status==='excluded'?t.excluded:t.pending))];
  if(s.hasKnown&&s.total===null)result.push(t.known+': '+money.format(s.known/100));
  result.push(t.total+': '+(s.total===null?t.pendingall:money.format(s.total/100)),t.perkg+': '+(s.unit===null?t.pendingall:money.format(s.unit)),'',t.estnote,t.duties,$('term-note').textContent);
  return result.filter(x=>x!==undefined).join('\n');
 }
 document.documentElement.classList.add('js-ready');
 document.querySelectorAll('[data-step]').forEach(b=>b.addEventListener('click',()=>showStep(Number(b.dataset.step),true)));
 $('step-prev').addEventListener('click',()=>showStep(activeStep-1,true));$('step-next').addEventListener('click',()=>showStep(activeStep+1,true));
 document.querySelector('.mobile-quote a').addEventListener('click',e=>{e.preventDefault();showStep(4,false);$('quote-result').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})});

 document.querySelectorAll('[data-fruit]').forEach(b=>b.addEventListener('click',()=>{if(get('fruit')!==b.dataset.fruit){$('fruit').value=b.dataset.fruit;updateFruit();render()}}));
 const setQty=value=>{$('qty').value=String(value);render()};
 $('qty-range').addEventListener('input',e=>setQty(e.target.value));
 document.querySelectorAll('[data-tonnes]').forEach(b=>b.addEventListener('click',()=>setQty(b.dataset.tonnes)));
 $('specform').addEventListener('submit',e=>e.preventDefault());
 $('specform').addEventListener('input',render);
 $('specform').addEventListener('change',e=>{if(e.target.id==='route')updatePlace();if(e.target.id==='fruit')updateFruit();render()});
 $('specform').addEventListener('reset',()=>setTimeout(()=>{updateFruit();updatePlace();render()},0));
 $('download').addEventListener('click',async()=>{await refreshRates();if(!kgValue())return;let b=new Blob(['\ufeff'+summary()],{type:'text/plain;charset=utf-8'}),a=document.createElement('a'),u=URL.createObjectURL(b);a.href=u;a.download='AFRAMAD-PRIME-'+'TEST-'+'proposal-'+new Date().toISOString().slice(0,10)+'.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000)});
 $('copy').addEventListener('click',async()=>{try{await refreshRates();await navigator.clipboard.writeText(summary());$('action-status').textContent=t.copied}catch{$('action-status').textContent=t.copyfail}});
 function fillPrint(){
  let s=build(),set=(id,x)=>$(id).textContent=x,appendPair=(container,label,value)=>{let d=document.createElement('div'),a=document.createElement('small'),b=document.createElement('strong');a.textContent=label;b.textContent=value;d.append(a,b);container.append(d)};
  $('printed').dataset.fruit=get('fruit');$('printed').dataset.variety=get('variety');$('printed').dataset.priced=String(s.total!==null);
  set('print-title',words().title+' · '+(s.total!==null?t.quote:t.request));let m=$('print-meta');m.replaceChildren();
  appendPair(m,t.quoteid,quoteId);appendPair(m,t.prepared,timeFmt(issuedAt));appendPair(m,t.timevalid,s.total!==null?timeFmt(s.expiry):t.pending);appendPair(m,t.version,s.total!==null?card.commercialRateId:t.pending);
  let c=$('print-specs');c.replaceChildren();
  for(let [lab,val] of [[t.contact,get('company')||'—'],[t.email,get('email')||'—'],[t.fruit,selected('fruit')],[t.variety,selected('variety')],[t.purpose,get('fruit')==='apple'?selected('purpose'):'—'],[t.grade,selected('grade')],[t.size,get('fruit')==='apple'?selected('size'):'—'],[t.qtylabel,n.format(s.kg/1000)+' '+t.tons],[t.pack,selected('pack')],[t.weight,selected('weight')],[t.packages,n.format(s.packages)],[t.last,n.format(s.last)+' '+t.kgshort],[t.routekind,selected('route')],[t.named,s.place||t.pending],[t.date,get('date')||'—'],[t.extra,get('extra')||'—']])appendPair(c,lab,val);
  let rows=$('print-lines');rows.replaceChildren();for(let l of s.lines){let tr=document.createElement('tr'),a=document.createElement('td'),b=document.createElement('td');tr.dataset.status=l.status;a.textContent=t[l.key];b.textContent=l.status==='priced'?money.format(l.amount/100):l.status==='excluded'?t.excluded:t.pending;tr.append(a,b);rows.append(tr)}
  set('print-total',t.total+'  '+(s.total===null?t.pendingall:money.format(s.total/100))+' · '+t.perkg+'  '+(s.unit===null?t.pendingall:money.format(s.unit)));
  set('print-notes',words().title+' · '+words().notice+'\n'+words().scope+'\n'+t.estnote+'\n'+t.duties+'\n'+$('term-note').textContent);
 }
 $('print').addEventListener('click',async()=>{await refreshRates();fillPrint();window.print()});
 $('pdf-direct').addEventListener('click',async()=>{
  if(pdfBusy)return;pdfBusy=true;render();try{await refreshRates();if(!kgValue())return;fillPrint();
   const blob=await window.AframadQuotePDF.create({root:$('printed'),lang:t.lang,dir:t.dir,logo:document.querySelector('.print-head img'),title:quoteId,demo});
   let url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='AFRAMAD-PRIME-'+'TEST-'+quoteId+'.pdf';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)
  }catch(e){fillPrint();window.print()}finally{pdfBusy=false;render()}
 });window.addEventListener('beforeprint',fillPrint);
 showStep(0);updateFruit();updatePlace();render();
 function decode64(s){if(typeof s!=='string'||!s||!/^[-_A-Za-z0-9]+$/.test(s)||s.length>8000)throw Error('format');return Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-s.length%4)%4)),c=>c.charCodeAt(0))}
 async function verifyTest(){
  const token=new URLSearchParams(location.hash.slice(1)).get('test');if(!token||token.length>10000)throw Error('missing');
  const parts=token.split('.');if(parts.length!==2)throw Error('parts');const raw=decode64(parts[0]),sig=decode64(parts[1]);if(sig.length!==64)throw Error('signature');
  const p=JSON.parse(new TextDecoder().decode(raw)),q=p.scope,c=p.card;
  const isModel=p.type==='AFRAMAD-PRIME-PRIVATE-TEST-MODEL-v2';const k=await crypto.subtle.importKey('jwk',isModel?modelKey:testKey,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);if(!await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},k,sig,raw))throw Error('signature');
  if(isModel){
   const m=p.model;if(p.dataDate!=='2027-01-01'||!m||!c||c.schemaVersion!==2||c.currency!=='USD'||c.status!=='approved'||typeof c.commercialRateId!=='string'||!c.commercialRateId.startsWith('TEST-')||!stamp(c.approvedAt)||!stamp(c.validFrom)||!stamp(c.expiresAt)||Date.parse(c.expiresAt)>Date.parse('2027-01-01T20:29:59Z')||Date.now()>=Date.parse(c.expiresAt)||Date.now()<Date.parse(c.validFrom)||Date.parse(c.approvedAt)>Date.parse(c.validFrom)||Date.parse(c.expiresAt)-Date.parse(c.validFrom)>86400000)throw Error('validity');
   const nums=['freshApple','premium','processingApple','grape','date','nonApplePremium','fcaOrigin','indiaOrigin','export','sea','insurance'];if(nums.some(k=>!Number.isSafeInteger(m[k])||m[k]<0||m[k]>1000000000000)||m.groupKg!==20000||!m.size||!m.packs||Object.keys(m.size).sort().join()!=='60-70,70-80,80-90'||Object.values(m.size).some(x=>!Number.isSafeInteger(x)||Math.abs(x)>1000000000)||Object.keys(m.packs).sort().join()!=='carton5/10,carton5/13,carton5/18,plastic/10,plastic/13,plastic/18'||Object.values(m.packs).some(x=>!Number.isSafeInteger(x)||x<0||x>1000000000))throw Error('model');
   return {model:m,card:c};
  }

  if(p.type!=='AFRAMAD-PRIME-PRIVATE-TEST-v1'||p.dataDate!=='2027-01-01'||!q||!c||q.fruit!=='apple'||q.purpose!=='fresh'||q.variety!=='red'||q.grade!=='standard'||q.size!=='70-80'||q.kg!==20000||q.pack!=='plastic'||q.weight!==10||q.route!=='fca-iran'||q.place!=='Oshnavieh')throw Error('scope');
  if(c.schemaVersion!==2||c.currency!=='USD'||c.status!=='approved'||typeof c.commercialRateId!=='string'||!c.commercialRateId.startsWith('TEST-')||!stamp(c.approvedAt)||!stamp(c.validFrom)||!stamp(c.expiresAt)||Date.parse(c.expiresAt)>Date.parse('2027-01-01T20:29:59Z')||Date.now()>=Date.parse(c.expiresAt)||Date.now()<Date.parse(c.validFrom)||Date.parse(c.approvedAt)>Date.parse(c.validFrom)||Date.parse(c.expiresAt)-Date.parse(c.validFrom)>86400000)throw Error('validity');
  if(Object.keys(c.goods||{}).join()!=='apple/fresh/red/standard/70-80'||Object.keys(c.packaging||{}).join()!=='plastic/10'||Object.keys(c.routes||{}).join()!=='fca-iran')throw Error('scope');
  const rt=c.routes['fca-iran'];if(!rt.approved||rt.namedPlace!=='Oshnavieh'||Object.keys(rt.lines||{}).sort().join()!=='export,origin')throw Error('route');
  const entries=[c.goods['apple/fresh/red/standard/70-80'],c.packaging['plastic/10'],rt.lines.origin,rt.lines.export];for(const e of entries)if(!e||e.minKg!==20000||e.maxKg!==20000||!stamp(e.expiresAt)||Date.now()>=Date.parse(e.expiresAt))throw Error('line');
  return {model:null,card:c};
 }
 function refreshRates(){
  if(refreshPromise)return refreshPromise;rateBusy=true;card=null;testModel=null;modelCard=null;testState='checking';render();const hash=location.hash;
  refreshPromise=(async()=>{try{const data=await verifyTest();if(location.hash!==hash)throw Error('changed');testModel=data.model;modelCard=data.card;card=testModel?deriveModelCard():data.card;testState='valid';document.querySelectorAll('.lang a').forEach(a=>{a.hash=hash});}catch{card=null;testModel=null;modelCard=null;testState='invalid';}finally{demo=false;rateBusy=false;refreshPromise=null;render()}})();return refreshPromise;
 }
 window.addEventListener('hashchange',()=>{card=null;testModel=null;modelCard=null;testState='invalid';render();refreshRates()});
 refreshRates();setInterval(refreshRates,60000);setInterval(()=>{const s=build(),sig=JSON.stringify([s.valid.label,s.total,s.expiry,s.lines]);if(sig!==clockSignature){clockSignature=sig;render()}},1000);window.addEventListener('focus',refreshRates);

})();
