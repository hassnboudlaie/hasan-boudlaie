'use strict';
(() => {
 const KEY='hb-ceo-decision-desk-v1', MAX=200;
 const limits={title:120,problem:600,a:300,b:300,evidence:600,unknown:600,criterion:300,risk:600,reason:600,action:300,owner:100,signal:300,outcome:600,lesson:600};
 const topics=['strategy','finance','people','operations','customer','governance','other'];
 const blank=()=>({version:1,entries:[]});
 const clone=v=>JSON.parse(JSON.stringify(v));
 const trim=(v,k)=>String(v??'').trim().slice(0,limits[k]||600);
 const dateFormat=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tehran',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',hourCycle:'h23'});
 function today(now=new Date()){const o=Object.fromEntries(dateFormat.formatToParts(now).map(({type,value})=>[type,value]));return `${o.year}-${o.month}-${o.day}`}
 function isoDay(s){if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=new Date(s+'T00:00:00Z');return Number.isFinite(+d)&&d.toISOString().slice(0,10)===s}
 const plusDays=(n,day=today())=>{const d=new Date(day+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
 const stamp=()=>new Date().toISOString();
 const validInstant=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(s)&&Number.isFinite(Date.parse(s));
 function validEntry(e){
  if(!e||typeof e!=='object'||Array.isArray(e)||typeof e.id!=='string'||!/^[a-z0-9-]{8,70}$/.test(e.id)||!Number.isInteger(e.rev)||e.rev<1||!['draft','active','reviewed'].includes(e.status)||!validInstant(e.createdAt)||!validInstant(e.updatedAt)||!topics.includes(e.topic)||!Number.isInteger(e.step)||e.step<1||e.step>3)return false;
  if(!Object.entries(limits).every(([k,n])=>typeof e[k]==='string'&&e[k].length<=n)||!e.title.trim())return false;
  if(!['','a','b','defer'].includes(e.choice)||typeof e.reviewDate!=='string'||(e.reviewDate&&!isoDay(e.reviewDate)))return false;
  if(e.status!=='draft'&&(!validInstant(e.committedAt)||!e.problem||!e.a||!e.b||!e.evidence||!e.unknown||!e.criterion||!e.risk||!e.choice||!e.reason||!e.action||!e.signal||!e.reviewDate))return false;
  if(e.status==='reviewed'&&(!validInstant(e.reviewedAt)||!['met','partial','notMet','unknown'].includes(e.result)||!e.outcome||!e.lesson))return false;
  return true;
 }
 const validState=v=>!!v&&typeof v==='object'&&v.version===1&&Array.isArray(v.entries)&&v.entries.length<=MAX&&v.entries.every(validEntry)&&new Set(v.entries.map(e=>e.id)).size===v.entries.length;
 let memory=blank(),mode='local';
 function raw(){try{const x=localStorage.getItem(KEY);if(x===null)return {state:blank()};const s=JSON.parse(x);return validState(s)?{state:s}:{error:'corrupt'}}catch(e){return {error:e instanceof SyntaxError?'corrupt':'denied'}}}
 function read(){if(mode!=='local')return {mode,state:clone(memory)};const r=raw();if(r.error){mode=r.error;return {mode,state:clone(memory)}}memory=clone(r.state);return {mode,state:clone(memory)}}
 function write(next){if(!validState(next))return {ok:false,reason:'invalid',mode};if(mode==='local'){try{localStorage.setItem(KEY,JSON.stringify(next))}catch(e){mode='denied'}}memory=clone(next);return {ok:true,mode};}
 function mutate(fn){const {state}=read();let outcome=fn(state);if(outcome?.ok===false)return {...outcome,mode};const r=write(state);return r.ok?{...r,entry:outcome?.entry?clone(outcome.entry):null}:r}
 function newId(){return globalThis.crypto?.randomUUID?.()||'d-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12)}
 function create(title,fields={}){title=trim(title,'title');if(!title)return {ok:false,reason:'title',mode};return mutate(s=>{if(s.entries.length>=MAX)return {ok:false,reason:'limit'};const e={id:newId(),rev:1,status:'draft',step:1,createdAt:stamp(),updatedAt:stamp(),topic:topics.includes(fields.topic)?fields.topic:'other',choice:'',reviewDate:'',committedAt:'',reviewedAt:'',result:''};for(const k of Object.keys(limits))e[k]='';e.title=title;e.problem=trim(fields.problem,'problem');s.entries.unshift(e);return {entry:e}})}
 function get(id){return read().state.entries.find(e=>e.id===id)||null}
 function update(id,rev,fields,step){return mutate(s=>{const e=s.entries.find(x=>x.id===id);if(!e||e.rev!==rev||e.status!=='draft')return {ok:false,reason:'conflict'};for(const k of Object.keys(limits).filter(k=>!['outcome','lesson'].includes(k)))if(Object.hasOwn(fields,k))e[k]=trim(fields[k],k);if(!e.title)return {ok:false,reason:'title'};if(Object.hasOwn(fields,'topic')&&topics.includes(fields.topic))e.topic=fields.topic;if(Object.hasOwn(fields,'choice')&&['','a','b','defer'].includes(fields.choice))e.choice=fields.choice;if(Object.hasOwn(fields,'reviewDate')&&(fields.reviewDate===''||isoDay(fields.reviewDate)))e.reviewDate=fields.reviewDate;if(Number.isInteger(step)&&step>=1&&step<=3)e.step=step;e.updatedAt=stamp();e.rev++;return {entry:e}})}
 function comparable(s){return String(s??'').trim().replace(/[\s\u200c]/g,'').replaceAll('ي','ی').replaceAll('ك','ک').toLowerCase()}
 function needsCommit(e){if(!e.title||!e.problem)return 'problem';if(!e.a||!e.b||comparable(e.a)===comparable(e.b))return 'options';if(!e.evidence||!e.unknown||!e.criterion||!e.risk)return 'evidence';if(!['a','b','defer'].includes(e.choice)||!e.reason||!e.action||!e.signal)return 'action';if(!isoDay(e.reviewDate)||e.reviewDate<today())return 'date';return null}
 function commit(id,rev,fields){return mutate(s=>{const i=s.entries.findIndex(x=>x.id===id);if(i<0||s.entries[i].rev!==rev||s.entries[i].status!=='draft')return {ok:false,reason:'conflict'};const e=clone(s.entries[i]);for(const k of ['reason','action','owner','signal'])e[k]=trim(fields[k],k);e.choice=fields.choice;e.reviewDate=fields.reviewDate;const problem=needsCommit(e);if(problem)return {ok:false,reason:problem};e.status='active';e.step=3;e.committedAt=stamp();e.updatedAt=e.committedAt;e.rev++;s.entries[i]=e;return {entry:e}})}
 function review(id,rev,fields){return mutate(s=>{const i=s.entries.findIndex(x=>x.id===id);if(i<0||s.entries[i].rev!==rev||s.entries[i].status!=='active')return {ok:false,reason:'conflict'};const e=clone(s.entries[i]);e.outcome=trim(fields.outcome,'outcome');e.lesson=trim(fields.lesson,'lesson');e.result=fields.result;if(!e.outcome||!e.lesson||!['met','partial','notMet','unknown'].includes(e.result))return {ok:false,reason:'review'};e.status='reviewed';e.reviewedAt=stamp();e.updatedAt=e.reviewedAt;e.rev++;s.entries[i]=e;return {entry:e}})}
 function remove(id,rev){return mutate(s=>{const i=s.entries.findIndex(e=>e.id===id);if(i<0||s.entries[i].rev!==rev)return {ok:false,reason:'conflict'};s.entries.splice(i,1);return {}})}
 window.DecisionDesk=Object.freeze({KEY,read,get,create,update,commit,review,remove,today,plusDays,isoDay,comparable,limits});
})();
