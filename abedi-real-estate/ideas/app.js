'use strict';
const form=document.querySelector('#idea-form'), statusEl=document.querySelector('#status'), select=document.querySelector('#idea-select'), submit=document.querySelector('#submit');
const selected = id => {document.querySelectorAll('.idea-card').forEach(c=>c.classList.toggle('selected',c.id==='idea-'+id));};
document.querySelectorAll('.choose').forEach(button=>button.addEventListener('click',()=>{select.value=button.dataset.idea;selected(select.value);document.querySelector('#request').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});select.focus({preventScroll:true});}));
select.addEventListener('change',()=>selected(select.value));
const params=new URLSearchParams(location.search), idea=params.get('idea'), service=params.get('service');
if(idea && Array.from(select.options).some(o=>o.value===idea)) select.value=idea;
if(['business-model','feasibility','launch'].includes(service)) {
 const target=Array.from(form.querySelectorAll('input[name=service]')).find(x=>x.value===service);
 if(target) target.checked=true;
}
const ascii=s=>s.replace(/[۰-۹٠-٩]/g,c=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c)>=0?'۰۱۲۳۴۵۶۷۸۹'.indexOf(c):'٠١٢٣٤٥٦٧٨٩'.indexOf(c)));
const contactValue=()=>{let v=ascii(document.querySelector('#contact').value.trim()); return v.includes('@')?v:v.replace(/[\s()-]/g,'');};
const validContact=v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)||/^\+?\d{10,15}$/.test(v);
function fail(message,el){statusEl.textContent=message;el?.focus();}
let submitting=false,token=null;
form.addEventListener('input',()=>{if(!submitting){token=null;statusEl.textContent='';}});
form.addEventListener('submit',async e=>{
 e.preventDefault();if(submitting)return;
 if(!select.value)return fail('لطفاً یک ایده انتخاب کن.',select);
 let service=form.querySelector('input[name=service]:checked');
 if(!service)return fail('نوع کمکی که می‌خواهی را انتخاب کن.',form.querySelector('input[name=service]'));
 let contact=contactValue();if(contact.length>160||!validContact(contact))return fail('شماره همراه یا ایمیل معتبر وارد کن.',document.querySelector('#contact'));
 if(!document.querySelector('#consent').checked)return fail('برای ثبت درخواست، رضایت به پیگیری لازم است.',document.querySelector('#consent'));
 const note=document.querySelector('#note').value.trim();if(note.length>600)return fail('توضیحات حداکثر ۶۰۰ نویسه باشد.',document.querySelector('#note'));
 if(!crypto.randomUUID)return fail('برای ثبت امن از مرورگر به‌روز استفاده کن.');
 token=token||crypto.randomUUID();submitting=true;submit.disabled=true;submit.textContent='در حال ثبت امن…';statusEl.textContent='';
 const fields=[...form.querySelectorAll('input,select,textarea')];fields.forEach(x=>x.disabled=true);
 try{
  const response=await fetch('https://hxcjkewlaniahvuqwwbb.supabase.co/rest/v1/rpc/abedi_submit_idea_v1',{method:'POST',headers:{apikey:'sb_publishable_KpklYvrvXyorJVy4gQOWAw_SA8zaQy6','Content-Type':'application/json'},body:JSON.stringify({p_request_id:token,p_idea_id:select.value,p_service:service.value,p_contact:contact,p_note:note,p_consent:true}),cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(18000)});
  const result=await response.json().catch(()=>null);
  if(!response.ok||result?.status!=='received'||result.request_id!==token){
   if(result?.code==='23505'){fail('این شناسه قبلاً ثبت شده است؛ نتیجه ارسال را نمی‌توانیم از این مرورگر تأیید کنیم. لطفاً دوباره درخواست جدید ثبت نکن.');return;}
   if(result?.code==='P0001'){fail('ظرفیت ثبت موقتاً تکمیل است؛ کمی بعد دوباره امتحان کن.');return;}
   throw new Error('unconfirmed');
  }
  document.querySelector('#receipt-id').textContent=token;document.querySelector('#form-content').hidden=true;
  const receipt=document.querySelector('#receipt');receipt.hidden=false;receipt.classList.add('receipt-reveal');form.reset();selected('');token=null;receipt.focus();
 }catch{fail('ثبت درخواست تأیید نشد. اطلاعاتت هنوز اینجاست؛ برای تلاش مجدد همین دکمه را بزن.');}
 finally{submitting=false;fields.forEach(x=>x.disabled=false);submit.disabled=false;submit.textContent='ثبت درخواست بررسی';}
});
document.querySelector('#again').addEventListener('click',()=>{document.querySelector('#receipt').hidden=true;document.querySelector('#receipt-id').textContent='';document.querySelector('#form-content').hidden=false;select.focus();});

const back=document.querySelector('#request-back');
if(back && /^[a-z][a-z0-9-]{1,59}$/.test(idea||'') && idea!=='custom' && Array.from(select.options).some(o=>o.value===idea)) {back.href='../'+idea+'/';back.lastChild.textContent=' بازگشت به جزئیات ایده';}
