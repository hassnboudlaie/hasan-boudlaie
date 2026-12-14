'use strict';
$('findCase').oninput=e=>{
 const clean=x=>x.replace(/[\s\u200c]/g,'').replaceAll('ي','ی').replaceAll('ك','ک');
 for(const b of $('map').querySelectorAll('button'))b.hidden=!clean(b.dataset.search).includes(clean(e.target.value));
};
function reportText(){
 const done=order().filter(c=>ledger[c.id]?.last);
 return ['صبح مدیرعامل · گزارش شخصی این مرورگر · '+today(),'تکمیل '+num(done.length)+' از ۸ | پیگیری کامل '+num(done.filter(c=>ledger[c.id].status===2).length),
 ...done.map(c=>{
 const r=ledger[c.id],{n,i,date}=r.last,b=board[c.id];
 if(c.id==='behavior'&&r.last.e!=null)return [date+' · سنجش اعتبار عملکرد',factoryText(r.last),factoryEvidence[r.last.e].gap,factoryQuestion(),titles[r.status||0]].join('\n');
 return [date+' · '+coaching[c.id][0],b.title,(b.range?b.calc(n):b.options[n])[0]+' ← '+b.paths[i][0],b.paths[i][2],coaching[c.id][1],b.paths[i][3],titles[r.status||0]].join('\n')
 }), 'تمرین پیشنهادی · '+(order().find(c=>!ledger[c.id]?.last)||daily()).title].join('\n\n')
}
$('access').onsubmit=async e=>{
 e.preventDefault();
 const form=e.target,out=$('response'),signup=e.submitter?.value==='signup';
 const [mail,pw]=form.querySelectorAll('input');
 const base='https://hxcjkewlaniahvuqwwbb.supabase.co/auth/v1/';
 const headers={apikey:'sb_publishable_KpklYvrvXyorJVy4gQOWAw_SA8zaQy6','Content-Type':'application/json'};
 if(form.dataset.busy)return;
 form.dataset.busy='1';out.textContent='در حال بررسی…';
 try{
 const res=await fetch(base+(signup?'signup?redirect_to='+encodeURIComponent(location.origin+location.pathname):'token?grant_type=password'),{method:'POST',headers,body:JSON.stringify({email:mail.value.trim(),password:pw.value}),signal:AbortSignal.timeout(15000)});
 const data=await res.json();
 if(!res.ok){out.textContent=res.status===429?'لطفاً کمی بعد دوباره تلاش کنید.':signup?'ثبت‌نام انجام نشد. ایمیل و قدرت رمز را بررسی کنید.':'ایمیل، رمز و تأیید ایمیل را بررسی کنید.';return}
 if(!data.access_token){out.textContent='برای ادامه، ایمیل تأیید را بررسی کنید و سپس وارد شوید.';return}
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob(['\ufeff'+reportText()],{type:'text/plain;charset=utf-8'}));
 a.href=url;a.download='CEO-Morning-'+today()+'.txt';a.textContent='دانلود گزارش شخصی';out.replaceChildren(a);a.click();
 setTimeout(()=>URL.revokeObjectURL(url),120000);
 await fetch(base+'logout?scope=local',{method:'POST',headers:{...headers,Authorization:'Bearer '+data.access_token}});
 }catch{if(!out.querySelector('a'))out.textContent='اتصال به سرویس حساب برقرار نشد. تمرین‌ها در دسترس‌اند.'}
 finally{pw.value='';delete form.dataset.busy}
};
if(location.hash.includes('access_token=')){history.replaceState(null,'',location.pathname+location.search);$('panel').showModal();$('member').open=true;$('response').textContent='برای دریافت گزارش وارد شوید.'}
