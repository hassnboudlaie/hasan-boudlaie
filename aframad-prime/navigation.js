document.addEventListener('DOMContentLoaded',()=>{const menus=[...document.querySelectorAll('header details')];menus.forEach(m=>{m.addEventListener('toggle',()=>{if(m.open)menus.filter(x=>x!==m).forEach(x=>x.open=false)});m.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>m.open=false))});document.addEventListener('click',e=>menus.forEach(m=>{if(!m.contains(e.target))m.open=false}));document.addEventListener('keydown',e=>{if(e.key==='Escape')menus.forEach(m=>{if(m.open){m.open=false;m.querySelector('summary').focus()}})});});
document.addEventListener('DOMContentLoaded',()=>document.querySelectorAll('.apple-model').forEach(root=>root.addEventListener('toggle',async()=>{if(!root.open||root.dataset.started)return;root.dataset.started='true';root.querySelector('[role=status]').textContent=root.dataset.loading;try{const module=await import(new URL(root.dataset.loader,document.baseURI));await module.activate(root)}catch(e){root.querySelector('[role=status]').textContent=root.dataset.fail;root.dataset.loaded='false'}})));
document.addEventListener('DOMContentLoaded',()=>{
 const f=document.querySelector('#rfq-form');if(!f)return;
 f.closest('details').hidden=false;
 const result=f.querySelector('.rfq-result'),draft=f.querySelector('.rfq-draft'),save=f.querySelector('.rfq-save');
 let localURL=null;
 function invalidate(){
  if(localURL){URL.revokeObjectURL(localURL);localURL=null}
  result.hidden=true;draft.hidden=true;save.hidden=true;save.removeAttribute('href');draft.removeAttribute('href')
 }
 f.addEventListener('input',invalidate);
 f.addEventListener('submit',e=>{
  e.preventDefault();if(!f.reportValidity())return;invalidate();
  const values=new FormData(f),keys=['company','destination','volume','spec','requirements'],labels=['Company','Destination','Required volume','Variety / size / grade','Packing / delivery requirements'];
  const subject='AFRAMAD PRIME — wholesale purchase enquiry';
  const body='AFRAMAD PRIME — wholesale apple enquiry\n\n'+keys.map((key,i)=>labels[i]+': '+String(values.get(key)||'').trim()).join('\n');
  draft.href='mailto:info@aframad.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
  localURL=URL.createObjectURL(new Blob(['\uFEFF'+body+'\n'],{type:'text/plain;charset=utf-8'}));
  save.href=localURL;save.hidden=false;draft.hidden=false;result.textContent=f.dataset.ready;result.hidden=false;save.focus();
 });
});
