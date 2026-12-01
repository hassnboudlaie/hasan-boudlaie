/* HB guided preview — enhances the existing trial without replacing its AI, calculations or lead submission. */
(()=>{'use strict';
const by=id=>document.getElementById(id), trial=by('trial'), form=by('trialForm'), result=by('result'), request=by('request'), jump=by('requestJump');
const rows=[...document.querySelectorAll('#questions .q')];
if(!trial||!form||trial.hidden||rows.length!==3){if(jump)jump.hidden=true;return;}
const numberBox=by('numberBox'), submit=form.querySelector('button[type=submit]'), sample=by('sample'), reset=form.querySelector('button[type=reset]');
let step=0;
const make=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e};
const count=make('strong','','');count.setAttribute('aria-live','polite');
const bar=make('div','hb-wizard-progress');bar.setAttribute('role','progressbar');bar.setAttribute('aria-label','پیشرفت تمرین');bar.setAttribute('aria-valuemin','0');bar.setAttribute('aria-valuemax','3');const fill=make('span');bar.append(fill);
const wizard=make('div','hb-wizard');const top=make('div','hb-wizard-top');top.append(count);wizard.append(top,bar);
const tabs=make('div','hb-wizard-tabs');const buttons=rows.map((r,i)=>{const b=make('button','',('محور '+(i+1).toLocaleString('fa-IR')));b.type='button';b.onclick=()=>{if(i<=step||validThrough(i))show(i,true)};tabs.append(b);return b});wizard.append(tabs);
form.insertBefore(wizard,by('questions'));
const controls=make('div','hb-wizard-actions');const prev=make('button','','گام قبل'),next=make('button','hb-next','گام بعدی');prev.type=next.type='button';controls.append(prev,next);form.insertBefore(controls,form.querySelector('.actions'));submit.hidden=true;
const selects=rows.map(r=>r.querySelector('select'));form.noValidate=true;
function validThrough(i){for(let j=0;j<i;j++){if(!selects[j].value){show(j,true);selects[j].reportValidity();return false}}return true}
function show(i,focus=false){step=Math.max(0,Math.min(2,i));rows.forEach((r,j)=>r.hidden=j!==step);buttons.forEach((b,j)=>{if(j===step)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});count.textContent='گام '+(step+1).toLocaleString('fa-IR')+' از ۳';fill.style.width=((step+1)/3*100)+'%';bar.setAttribute('aria-valuenow',String(step+1));prev.disabled=step===0;next.textContent=step===2?'مشاهده نتیجه اولیه':'گام بعدی';if(numberBox&&!numberBox.hasAttribute('data-hb-no-calculator'))numberBox.hidden=step!==2;if(focus){const heading=rows[step].querySelector('h3');heading.tabIndex=-1;heading.focus({preventScroll:true});wizard.scrollIntoView({block:'start',behavior:'smooth'})}}
if(numberBox?.hidden)numberBox.setAttribute('data-hb-no-calculator','');
prev.onclick=()=>show(step-1,true);
next.onclick=()=>{if(!selects[step].reportValidity())return;if(step<2)show(step+1,true);else if(validThrough(3))form.requestSubmit()};
function hideOldResult(){result.hidden=true;trial.hidden=false;by('shareLabel').hidden=true;by('share').checked=false;show(0)}
sample.addEventListener('click',()=>{hideOldResult();form.dispatchEvent(new Event('input',{bubbles:true}));});
reset.addEventListener('click',()=>{hideOldResult();});
form.addEventListener('submit',e=>{if(!validThrough(3)){e.preventDefault();e.stopImmediatePropagation();return;}},true);
form.addEventListener('submit',e=>{if(!e.defaultPrevented)return;if(!result.hidden){trial.hidden=true;request.hidden=true;jump.hidden=false}});
by('backEdit').addEventListener('click',()=>{trial.hidden=false;result.hidden=true;show(0,true)});
function openRequest(){request.hidden=false;jump.hidden=true;for(let i=1;i<=3;i++){let s=by('s'+i);if(i===3)s.setAttribute('aria-current','step');else s.removeAttribute('aria-current')}request.scrollIntoView({block:'start',behavior:'smooth'})}
document.querySelectorAll('a[href="#request"]').forEach(a=>a.addEventListener('click',openRequest));
window.addEventListener('hashchange',()=>{if(location.hash==='#request')openRequest()});
const initial=location.hash==='#request'||['access','subscription'].includes(new URLSearchParams(location.search).get('intent'));
request.hidden=!initial;jump.hidden=initial;show(0);
if(initial){request.hidden=false;request.scrollIntoView({block:'start'});}
})();