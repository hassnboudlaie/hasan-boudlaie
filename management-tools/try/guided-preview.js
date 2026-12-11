/* One visible stage at a time; original calculation, AI and inquiry handlers remain in trial.js. */
(()=>{'use strict';
const by=id=>document.getElementById(id),trial=by('trial'),form=by('trialForm'),result=by('result'),request=by('request'),jump=by('requestJump'),back=by('backFromRequest');
const rows=[...document.querySelectorAll('#questions .q')],hasTrial=!!trial&&!trial.hidden&&rows.length===3;
const initial=location.hash==='#request'||['access','subscription'].includes(new URLSearchParams(location.search).get('intent'));
let stage=1,returnStage=1,step=0,hasResult=false;
function setStage(n,focus=false){stage=n;trial.hidden=n!==1||!hasTrial;result.hidden=n!==2||!hasTrial;request.hidden=n!==3;jump.hidden=n!==1||!hasTrial;back.hidden=!hasTrial;[1,2,3].forEach(i=>i===n?by('s'+i).setAttribute('aria-current','step'):by('s'+i).removeAttribute('aria-current'));if(focus){const panel=n===1?trial:n===2?result:request, heading=panel.querySelector('h2');heading.tabIndex=-1;heading.focus({preventScroll:true});panel.scrollIntoView({block:'start'});}}
if(!hasTrial){by('s1').parentElement.hidden=true;setStage(3);return}
const numberBox=by('numberBox'),hasCalc=!numberBox.hidden,submit=form.querySelector('button[type=submit]'),sample=by('sample');
const make=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e};
const count=make('strong','','');count.setAttribute('aria-live','polite');const bar=make('div','hb-wizard-progress');bar.setAttribute('role','progressbar');bar.setAttribute('aria-label','پیشرفت تمرین');bar.setAttribute('aria-valuemin','0');bar.setAttribute('aria-valuemax','3');const fill=make('span');bar.append(fill);const wizard=make('div','hb-wizard');wizard.append(count,bar);form.insertBefore(wizard,by('questions'));
const controls=make('div','hb-wizard-actions');const prev=make('button','','گام قبل'),next=make('button','hb-next','گام بعدی');prev.type=next.type='button';controls.append(prev,next);form.insertBefore(controls,form.querySelector('.actions'));submit.hidden=true;form.noValidate=true;
const selects=rows.map(r=>r.querySelector('select'));
function show(i,focus=false){step=Math.max(0,Math.min(2,i));rows.forEach((r,j)=>r.hidden=j!==step);count.textContent='سؤال '+(step+1).toLocaleString('fa-IR')+' از ۳';fill.style.width=((step+1)/3*100)+'%';bar.setAttribute('aria-valuenow',String(step+1));prev.disabled=step===0;next.textContent=step===2?'مشاهده نتیجه':'گام بعدی';numberBox.hidden=!hasCalc||step!==2;if(focus){const heading=rows[step].querySelector('h3');heading.tabIndex=-1;heading.focus({preventScroll:true});wizard.scrollIntoView({block:'start'});}}
function validate(){for(let i=0;i<3;i++){if(!selects[i].value){show(i,true);selects[i].reportValidity();return false}}return true}
prev.onclick=()=>show(step-1,true);next.onclick=()=>{if(!selects[step].reportValidity())return;if(step<2)show(step+1,true);else if(validate())form.requestSubmit()};
form.addEventListener('submit',e=>{if(!validate()){e.preventDefault();e.stopImmediatePropagation();}},true);
form.addEventListener('submit',()=>{if(!result.hidden){hasResult=true;setStage(2,true)}});
function edit(){setStage(1);show(0,true)}
sample.addEventListener('click',()=>{hasResult=false;form.dispatchEvent(new Event('input',{bubbles:true}));setStage(1);show(0)});
form.addEventListener('input',()=>{hasResult=false;});
form.addEventListener('reset',()=>{hasResult=false;setStage(1);show(0)});
by('backEdit').addEventListener('click',edit);
function openRequest(){if(stage!==3)returnStage=stage;setStage(3,true)}
document.querySelectorAll('a[href="#request"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();openRequest()}));
back.addEventListener('click',()=>{if(location.hash==='#request')history.replaceState(null,'',location.pathname+location.search);setStage(returnStage===2&&hasResult?2:1,true);if(stage===1)show(step,true)});
window.addEventListener('hashchange',()=>{if(location.hash==='#request')openRequest()});
show(0);setStage(initial?3:1);
})();