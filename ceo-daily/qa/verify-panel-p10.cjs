"use strict";
// Stage-only synthetic browser QA. All storage remains inside fresh loopback contexts.
const {chromium}=require("playwright"), {AxeBuilder}=require("@axe-core/playwright");
const http=require("node:http"),fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),cp=require("node:child_process");
const ROOT=process.cwd(),BASE="39010a9c53368b276eef52025ea6c1449572853e",OUT=path.join(ROOT,"qa-artifacts","ceo-panel-p10");
fs.mkdirSync(OUT,{recursive:true});
const original=cp.execFileSync("git",["show",BASE+":ceo-daily/growth/index.html"]);
const days=JSON.parse(fs.readFileSync(path.join(ROOT,"ceo-daily/days.json"),"utf8"));
const epoch=new Date("2026-12-27T09:00:00+03:30");
const types={".html":"text/html; charset=utf-8",".js":"application/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json; charset=utf-8",".svg":"image/svg+xml",".webp":"image/webp",".woff2":"font/woff2"};
const report={nav:[],branches:[],mission:[],errors:[]};
const server=http.createServer((req,res)=>{
 if(req.method!=="GET"&&req.method!=="HEAD"){res.writeHead(405);return res.end();}
 try{
  let u=new URL(req.url,"http://127.0.0.1"),p=decodeURIComponent(u.pathname),baseline=p.startsWith("/baseline/");
  if(baseline)p=p.slice(9);
  if(p==="/favicon.ico"){res.writeHead(204);return res.end();}
  if(!p.startsWith("/ceo-daily/")&&!p.startsWith("/assets/fonts/")&&!["/hb-wordmark.css","/hb-wordmark.js"].includes(p)){res.writeHead(404);return res.end();}
  if(p.endsWith("/"))p+="index.html";
  const f=path.resolve(ROOT,"."+p);
  if(!f.startsWith(ROOT+path.sep)){res.writeHead(403);return res.end();}
  if(baseline&&p==="/ceo-daily/growth/index.html"){res.writeHead(200,{"content-type":types[".html"]});return res.end(original);}
  if(!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);return res.end();}
  res.writeHead(200,{"content-type":types[path.extname(f)]||"application/octet-stream"});
  if(req.method==="HEAD")return res.end();fs.createReadStream(f).pipe(res);
 }catch(e){res.writeHead(500);res.end(String(e));}
});
const ids=[[1,4,2],[3,0,1],[10,0,1],[7,0,1],[8,0,1],[6,1,2],[9,0,1],[4,1,2],[11,0,1],[5,0,2]];
const widths=[320,390,768,1366];
const latest=days.slice().sort((a,b)=>a.id-b.id).at(-1);
const recordKey="hb-ceo-daily-progress-v1",noteKey="hb-ceo-mission-notes-v1",actionKey="hb-ceo-missions-v1";
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function check(cond,msg){assert.ok(cond,msg);}
(async()=>{
 await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));const host="http://127.0.0.1:"+server.address().port;
 const browser=await chromium.launch({headless:true});
 async function fresh(w){
  const c=await browser.newContext({viewport:{width:w,height:w<768?844:936},locale:"fa-IR",timezoneId:"Asia/Tehran",hasTouch:w<768,isMobile:w<768,deviceScaleFactor:1});
  await c.route("**/*",route=>{const r=route.request(),u=new URL(r.url());if(u.origin!==host){report.errors.push("Unexpected external "+u.origin);return route.abort();}if(r.method()!=="GET"&&r.method()!=="HEAD"){report.errors.push("Unexpected write "+r.method());return route.abort();}return route.continue()});
  const p=await c.newPage();await p.clock.setFixedTime(epoch);
  p.on("pageerror",e=>report.errors.push("JS "+e.message));
  p.on("response",r=>{if(r.status()>=400)report.errors.push(r.status()+" "+r.url())});return {c,p};
 }
 async function openGrowth(p,prefix=""){await p.goto(host+prefix+"/ceo-daily/");await p.locator("#title").waitFor();await p.waitForFunction(()=>!!document.querySelector("#title")?.textContent&&document.querySelector("#daily-surface")?.getAttribute("href")?.includes("day="));await p.evaluate(()=>document.fonts.ready);}
 async function measure(p){return p.evaluate(()=>({w:innerWidth,h:innerHeight,overflow:document.documentElement.scrollWidth>innerWidth,dailyBelow:document.querySelector("#daily-surface").getBoundingClientRect().top,heroTitle:document.querySelector("#title").textContent,firstDecision:document.querySelector("#body button")?.getBoundingClientRect().top,nav:[...document.querySelectorAll("main>nav>*")].map(e=>{const r=e.getBoundingClientRect();return {className:e.className,id:e.id,text:e.textContent.trim()||e.getAttribute("aria-label"),x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}})}));}
 async function storage(p,key){return p.evaluate(k=>localStorage.getItem(k),key);}
 async function openDaily(p,id){await p.goto(host+"/ceo-daily/?day="+id);await p.locator(".quick-options button").first().waitFor();}
 async function finishChoice(p,day,key,taskIndex,fromCompare=false){
  const idx=day.quick.choices.findIndex(c=>c.key===key);check(idx>=0,"Choice not visible "+day.id+"/"+key);
  const c=day.quick.choices[idx],choice=p.locator(fromCompare?"#quick-comparison>button":".quick-options>button").nth(idx);
  if(!fromCompare)assert.equal((await choice.innerText()).trim(),c.label);
  await choice.click();await p.locator(".tasks>button").nth(taskIndex).click();
  const debrief=p.locator(".hb-debrief");await debrief.waitFor();const t=await debrief.innerText();
  check(t.includes(c.label)&&t.includes(c.tasks[taskIndex][0]),"Selected branch missing "+day.id);
  for(const s of ["تحلیل تصمیم","نتیجهٔ این پرونده","درس مدیریتی","اقدام در سازمان شما","سؤال برای تأمل",day.takeaway])check(t.includes(s),"Debrief lacks "+s+" day "+day.id);
  const source=await debrief.locator("details>a").first().getAttribute("href");assert.equal(source,day.source.url);
  return t;
 }
 try{
  for(const w of widths){
   const b=await fresh(w);await openGrowth(b.p,"/baseline");const before=await measure(b.p);await b.p.screenshot({path:path.join(OUT,"before-"+w+".png")});await b.c.close();
   const a=await fresh(w);await openGrowth(a.p);const after=await measure(a.p);await a.p.screenshot({path:path.join(OUT,"after-"+w+".png")});
   assert.equal(after.heroTitle,before.heroTitle);check(!after.overflow,"Overflow "+w);
   const target=after.nav.find(x=>x.className==="daily-quick");check(target&&target.w>=44&&target.h>=44&&target.y>=0&&target.bottom<after.h,"Daily target not visible "+w);
   for(const e of after.nav)check(e.w>=44&&e.h>=44&&e.x>=0&&e.right<=after.w+1,"Nav target/clip "+w+" "+JSON.stringify(e));
   for(let i=0;i<after.nav.length;i++)for(let j=i+1;j<after.nav.length;j++){let x=after.nav[i],y=after.nav[j];check(Math.min(x.right,y.right)-Math.max(x.x,y.x)<=0.5||Math.min(x.bottom,y.bottom)-Math.max(x.y,y.y)<=0.5,"Nav overlap "+w);}
   check(after.firstDecision-before.firstDecision<=32,"Primary decision displaced "+w);
   const ax=await new AxeBuilder({page:a.p}).include("main>nav").analyze();check(ax.violations.length===0,"Navigation axe "+w+" "+JSON.stringify(ax.violations.map(v=>v.id)));
   await a.p.locator(".daily-quick").focus();await a.p.keyboard.press("Tab");assert.equal(await a.p.evaluate(()=>document.activeElement.id),"menu");
   await a.p.keyboard.press("Shift+Tab");assert.equal(await a.p.evaluate(()=>document.activeElement.className),"daily-quick");
   const beforeProgress=await storage(a.p,recordKey);
   await a.p.locator(".daily-quick").click();await a.p.locator(".quick-photo h1").waitFor();assert.equal((await a.p.locator(".quick-photo h1").innerText()).trim(),latest.title);assert.equal(await storage(a.p,recordKey),beforeProgress);
   await a.p.goBack();await a.p.locator("#menu").click();check(await a.p.locator("#panel").isVisible(),"Menu not open");await a.p.locator("#close").click();check(!(await a.p.locator("#panel").isVisible()),"Menu not closed");
   await a.p.locator(".growth-link").click();await a.p.locator("#next-step a").waitFor();
   report.nav.push({width:w,before,after,latestTitle:latest.title,axe:0,tabOrder:true,menu:true,dashboard:true,noProgressWrite:true});await a.c.close();
  }
  for(const [id,k1,k2] of ids){
   const day=days.find(x=>x.id===id),a=await fresh(390);await openDaily(a.p,id);
   const t1=await finishChoice(a.p,day,k1,0),saved=await storage(a.p,recordKey);
   await a.p.locator(".quick-more>.again").click();check(await a.p.locator("#quick-comparison").isVisible(),"Compare unavailable "+id);
   check(await a.p.locator("#quick-comparison>button").count()===day.quick.choices.length+1,"Unexpected compare size");
   const t2=await finishChoice(a.p,day,k2,1,true);check(t1!==t2,"Identical debrief "+id);assert.equal(await storage(a.p,recordKey),saved);
   const rec=JSON.parse(saved)[day.revision?id+"@"+day.revision:String(id)];check(rec.choice===k1&&rec.completedOn==="2026-12-27","Progress inconsistent "+id);
   report.branches.push({id,title:day.title,first:k1,second:k2,firstLabel:day.quick.choices.find(c=>c.key===k1).label,secondLabel:day.quick.choices.find(c=>c.key===k2).label,distinct:true,source:true,noDoubleCredit:true});await a.c.close();
  }
  for(const w of widths){
   const a=await fresh(w);const day=latest;await openDaily(a.p,day.id);await finishChoice(a.p,day,day.quick.choices[0].key,0);
   const saved=await storage(a.p,recordKey);await a.p.getByRole("button",{name:"داشبورد پیشرفت من",exact:true}).click();
   await a.p.locator(".mission select").waitFor();await a.p.locator(".mission select").selectOption("reviewed");
   await a.p.locator(".mission-note summary").click();const nt=a.p.locator(".mission-note textarea"),message="یادداشت ساختگی آزمون: بررسی نتیجه اقدام";
   await nt.fill(message);await a.p.getByRole("button",{name:"ذخیره یادداشت",exact:true}).click();check((await storage(a.p,noteKey)).includes(message),"Note not stored");
   await a.p.reload();await a.p.locator(".mission-note summary").click();assert.equal(await a.p.locator(".mission-note textarea").inputValue(),message);assert.equal(await a.p.locator(".mission select").inputValue(),"reviewed");assert.equal(await storage(a.p,recordKey),saved);
   await a.p.locator(".mission-note textarea").fill(message+"؛ اصلاح");await a.p.getByRole("button",{name:"ذخیره یادداشت",exact:true}).click();check((await storage(a.p,noteKey)).includes("اصلاح"),"Note edit failed");
   const noteBefore=await storage(a.p,noteKey);await a.p.goto(host+"/ceo-daily/?day="+day.id);await a.p.locator(".quick-options button").first().waitFor();await a.p.locator("#menu").click();await a.p.locator("#settings summary").click();await a.p.locator("#clear").click();await a.p.locator("#confirm-clear").click();assert.equal(await storage(a.p,noteKey),noteBefore);
   await a.p.goto(host+"/ceo-daily/dashboard/");await a.p.locator(".mission-note summary").click();assert.equal(await a.p.locator(".mission-note textarea").inputValue(),message+"؛ اصلاح");check(!(await a.p.locator(".mission select").count()),"Reset should not show completed status");
   a.p.on("dialog",async d=>{assert.equal(d.message(),"یادداشت پیگیری این پرونده حذف شود؟");await d.accept()});await a.p.getByRole("button",{name:"حذف یادداشت",exact:true}).click();await a.p.reload();check((await a.p.locator("#missions").innerText()).includes("بعد از نخستین پرونده کامل"),"Note not removed");
   report.mission.push({width:w,noteSave:true,reload:true,edit:true,resetRetention:true,delete:true,actionStatus:true});await a.c.close();
  }
  check(report.errors.length===0,"Network/JS errors: "+JSON.stringify(report.errors));
  console.log("PASS nav",report.nav.length,"comparisons",report.branches.length,"mission",report.mission.length,"errors",report.errors.length);
 }finally{fs.writeFileSync(path.join(OUT,"evidence.json"),JSON.stringify(report,null,2));await browser.close();server.close();}
})().catch(err=>{console.error(err);server.close();process.exitCode=1;});
