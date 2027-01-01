document.addEventListener('DOMContentLoaded',()=>{const menus=[...document.querySelectorAll('header details')];menus.forEach(m=>{m.addEventListener('toggle',()=>{if(m.open)menus.filter(x=>x!==m).forEach(x=>x.open=false)});m.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>m.open=false))});document.addEventListener('click',e=>menus.forEach(m=>{if(!m.contains(e.target))m.open=false}));document.addEventListener('keydown',e=>{if(e.key==='Escape')menus.forEach(m=>{if(m.open){m.open=false;m.querySelector('summary').focus()}})});});
document.addEventListener('DOMContentLoaded',()=>document.querySelectorAll('.apple-model').forEach(root=>root.addEventListener('toggle',async()=>{if(!root.open||root.dataset.started)return;root.dataset.started='true';root.querySelector('[role=status]').textContent=root.dataset.loading;try{const module=await import(new URL(root.dataset.loader,document.baseURI));await module.activate(root)}catch(e){root.querySelector('[role=status]').textContent=root.dataset.fail;root.dataset.loaded='false'}})));
document.addEventListener('DOMContentLoaded',()=>{
 const f=document.querySelector('#rfq-form');if(!f)return;
 f.closest('details').hidden=false;
 const result=f.querySelector('.rfq-result'),draft=f.querySelector('.rfq-draft'),save=f.querySelector('.rfq-save');
 let localURL=null;
 const receipt=document.createElement('div');receipt.className='prime-receipt';receipt.hidden=true;
 const cap=document.createElement('div');cap.className='prime-receipt-top';cap.setAttribute('aria-hidden','true');
 const brand=document.createElement('span');brand.textContent='AFRAMAD PRIME';brand.dir='ltr';
 const lamp=document.createElement('span');lamp.className='receipt-lamp';cap.append(brand,lamp);
 const paper=document.createElement('div');paper.className='prime-receipt-paper';
 const data=document.createElement('dl'),notice=document.createElement('p');notice.className='receipt-notice';notice.textContent=f.querySelector('#rfq-privacy').textContent;
 paper.append(data,notice);receipt.append(cap,paper);result.after(receipt);

 function invalidate(){
  if(localURL){URL.revokeObjectURL(localURL);localURL=null}
  result.hidden=true;draft.hidden=true;save.hidden=true;receipt.hidden=true;receipt.removeAttribute('data-printing');data.replaceChildren();save.removeAttribute('href');draft.removeAttribute('href')
 }
 f.addEventListener('input',invalidate);
 f.addEventListener('submit',e=>{
  e.preventDefault();if(!f.reportValidity())return;invalidate();
  const values=new FormData(f),keys=['company','destination','volume','spec','requirements'],labels=['Company','Destination','Required volume','Variety / size / grade','Packing / delivery requirements'];
  const subject='AFRAMAD PRIME — wholesale purchase enquiry';
  const body='AFRAMAD PRIME — wholesale apple enquiry\n\n'+keys.map((key,i)=>labels[i]+': '+String(values.get(key)||'').trim()).join('\n');
  draft.href='mailto:info@aframad.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
  localURL=URL.createObjectURL(new Blob(['\uFEFF'+body+'\n'],{type:'text/plain;charset=utf-8'}));
  for(const key of keys){
   const value=String(values.get(key)||'').trim();if(!value)continue;
   const field=f.elements.namedItem(key),label=field.closest('label');const row=document.createElement('div'),term=document.createElement('dt'),desc=document.createElement('dd');
   term.textContent=[...label.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join(' ').trim();desc.textContent=value;desc.dir='auto';row.append(term,desc);data.append(row);
  }
  receipt.hidden=false;receipt.dataset.printing='true';save.href=localURL;save.hidden=false;draft.hidden=false;result.textContent=f.dataset.ready;result.hidden=false;save.focus();
 });
});
