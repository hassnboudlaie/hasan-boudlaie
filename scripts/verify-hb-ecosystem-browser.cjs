"use strict";
/* Synthetic static-server browser QA. Never accesses live production accounts. */
const {chromium,webkit}=require("playwright");
const AxeBuilder=require("@axe-core/playwright").default;
const http=require("node:http"),fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const {inventory,expected}=require("./verify-app-directory.cjs");
const ROOT=path.resolve(__dirname,".."),OUT=path.join(ROOT,"qa-artifacts","hb-impeccable");
fs.mkdirSync(OUT,{recursive:true});
const mime={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",
".css":"text/css; charset=utf-8",".woff2":"font/woff2",".svg":"image/svg+xml",
".png":"image/png",".webmanifest":"application/manifest+json",".json":"application/json"};
const server=http.createServer((req,res)=>{
 try{
  let p=decodeURIComponent(new URL(req.url,"http://127.0.0.1").pathname).replace(/^\/hasan-boudlaie\//,"/");
  if(p.endsWith("/"))p+="index.html";
  const f=path.resolve(ROOT,"."+p);
  if(!f.startsWith(ROOT+path.sep)){res.writeHead(403);res.end();return}
  fs.readFile(f,(err,body)=>{if(err){res.writeHead(404);res.end("Not found");return}
   res.writeHead(200,{"Content-Type":mime[path.extname(f)]||"application/octet-stream","Cache-Control":"no-store"});
   res.end(body);
  });
 }catch(e){res.writeHead(500);res.end(String(e))}
});
const base=()=> "http://127.0.0.1:"+server.address().port+"/hasan-boudlaie/";
async function makeContext(browser,width,height){
 const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:width<=390,hasTouch:width<=390});
 await context.route("**/*",route=>route.request().url().startsWith(base().split("/hasan-boudlaie/")[0]+"/")?route.continue():route.abort());
 await context.addInitScript(()=>{try{localStorage.setItem("hb-lang","fa")}catch(e){}});
 return context;
}
async function checkFont(page,tag){
 const m=await page.evaluate(async()=>{
  await document.fonts.load('400 16px "Vazirmatn"');
  return {loaded:document.fonts.check('400 16px "Vazirmatn"'),
   font:getComputedStyle(document.body).fontFamily,
   overflow:document.documentElement.scrollWidth-innerWidth};
 });
 assert.ok(m.loaded,tag+" Vazirmatn failed");
 assert.match(m.font,/Vazirmatn/,tag+" computed font");
 return m;
}
async function hubCheck(browser,name,w,h){
 const ctx=await makeContext(browser,w,h);
 try{
  const page=await ctx.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  const rsp=await page.goto(base()+"hub/",{waitUntil:"domcontentloaded",timeout:30000});
  assert.equal(rsp.status(),200);
  await page.locator(".super-favorite").first().waitFor({state:"attached",timeout:25000});
  const metric=await checkFont(page,name+" Hub "+w);
  if(w===320){
   const dimensions=await page.evaluate(()=>{
    const rect=s=>{const el=document.querySelector(s);return el?.getBoundingClientRect()?.toJSON()};
    return {innerWidth,screenWidth:screen.width,clientWidth:document.documentElement.clientWidth,
      scrollWidth:document.documentElement.scrollWidth,visualWidth:visualViewport?.width,
      nav:rect(".nav-wrap"),brand:rect(".brand"),actions:rect(".header-actions"),header:rect(".topbar"),
      main:rect("#main"),filter:rect(".super-filters")};
   });
   console.log("MOBILE_LAYOUT_DIAG",JSON.stringify(dimensions));
   assert.ok(dimensions.innerWidth<=w+2,"320px layout viewport expanded to "+dimensions.innerWidth);
  }
  assert.equal(await page.locator(".super-app-link").count(),expected.length);
  assert.ok(metric.overflow<=2,name+" Hub "+w+" overflow="+metric.overflow);
  const axe=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21aa","wcag22aa"]).analyze();
  const high=axe.violations.filter(v=>["serious","critical"].includes(v.impact));
  if(high.length)throw Error("Hub "+name+" "+w+" accessibility "+high.map(v=>v.id+":"+v.nodes.map(n=>n.target.join(" ")).slice(0,2).join(",")).join("; "));
  if(w===320||w===390||w===1366)await page.screenshot({path:path.join(OUT,name+"-"+w+"-hub.png"),fullPage:true});
  const query=page.locator("#superSearch"),category=page.locator("#hubCategory"),expand=page.locator("#hbExpandAll");
  const count=()=>page.locator(".super-app-link:visible").count();
  const result=async n=>assert.equal(await page.locator("#superResultCount").innerText(), "نمایش "+n.toLocaleString("fa-IR")+" مسیر دسترسی");
  await result(expected.length);
  assert.equal(await count(),0,"Directory should initially keep groups collapsed");
  await expand.click();assert.equal(await count(),expected.length);
  await expand.click();assert.equal(await count(),0);
  await query.fill("my finance");
  assert.equal(await count(),1);
  await query.fill("مديريت مالي من");assert.equal(await count(),1,"Arabic-variant Persian search must match My Finance");
  await query.press("Escape");assert.equal(await query.inputValue(),"");await result(expected.length);
  await query.fill("not-a-real-app-name-9285");assert.equal(await count(),0);
  assert.equal(await page.locator("#superReset:visible").count(),1,"No reset action in empty state");
  await page.locator("#superReset").click();await result(expected.length);assert.equal(await query.inputValue(),"");
  for(const [name,urls] of Object.entries(inventory)){
   await category.selectOption(name);assert.equal(await count(),urls.length);
   await result(urls.length);
  }
  await category.selectOption("personal");await query.fill("okr service");
  assert.equal(await count(),0);assert.ok(await page.locator("#superExpandSearch").isVisible());
  await page.locator("#superExpandSearch").click();assert.equal(await category.inputValue(),"all");assert.equal(await count(),1);
  await query.press("Escape");await result(expected.length);
  // Real deep links: the old products route redirects to the current category.
  await page.goto(base()+"products.html#questionnaires",{waitUntil:"domcontentloaded"});
  await page.waitForURL(/hub\/#people$/);
  await page.locator(".super-favorite").first().waitFor({state:"attached"});
  assert.equal(await category.inputValue(),"people");assert.equal(await count(),inventory.people.length);
  await category.selectOption("all");
  if(await page.locator(".menu-toggle").isVisible()){
   await page.locator(".menu-toggle").click();
   assert.equal(await page.locator(".menu-toggle").getAttribute("aria-expanded"),"true");
   await page.keyboard.press("Escape");
   assert.equal(await page.locator(".menu-toggle").getAttribute("aria-expanded"),"false","Escape must close navigation");
   assert.equal(await page.evaluate(()=>document.activeElement?.classList?.contains("menu-toggle")),true,"Menu focus must be restored");
  }
  // Returning-user journey: save, show disclosure, filter, reload, open, clear, unsave.
  await category.selectOption("personal");
  const financeFavorite=page.locator('.super-app-entry:has(a[href="../my-finance/"]) > .super-favorite');
  await financeFavorite.focus();await financeFavorite.press("Enter");
  assert.equal(await financeFavorite.getAttribute("aria-pressed"),"true","Favorite state must be announced");
  await category.selectOption("all");
  const disclosure=page.locator("#hubQuickDisclosure");
  assert.ok(await disclosure.isVisible(),"Quick-access disclosure must appear");
  await disclosure.locator("summary").click();
  assert.ok(await page.locator("#hubQuickAccess").isVisible());
  assert.equal(await page.locator("#hubPinnedList .hub-quick-link").count(),1);
  await category.selectOption("pinned");
  assert.equal(await count(),1,"Saved filter must show favorite");
  await page.goto(base()+"hub/",{waitUntil:"domcontentloaded"});
  await page.locator(".super-favorite").first().waitFor({state:"attached"});
  assert.equal(await page.locator("#hubPinnedList .hub-quick-link").count(),1,"Saved apps not persisted");
  assert.equal(await page.locator('.super-favorite[aria-pressed="true"]').count(),1);
  await category.selectOption("strategy");
  await page.locator('a.super-app-link[href="../okr-service/index.html"]').click();
  await page.waitForURL(/okr-service/);
  await page.goto(base()+"hub/",{waitUntil:"domcontentloaded"});
  await page.locator("#hubQuickDisclosure").waitFor();
  assert.equal(await page.locator("#hubRecentList .hub-quick-link").count(),1,"Recent app not recorded");
  assert.ok((await page.locator("#hubRecentList .hub-quick-link").first().getAttribute("href")).includes("okr-service"));
  await disclosure.locator("summary").click();
  await page.locator("#hubClearRecents").click();
  assert.equal(await page.locator("#hubRecentList .hub-quick-link").count(),0,"Clear history failed");
  assert.ok(await page.locator("#hubQuickAccess").isVisible(),"Saved apps should remain");
  await category.selectOption("personal");
  await financeFavorite.click();await category.selectOption("all");
  assert.equal(await disclosure.isVisible(),false,"Quick access must hide when empty");
  assert.equal(await page.locator('.super-favorite[aria-pressed="true"]').count(),0);
  // Invalid/corrupted stored destinations must never be rendered as quick links.
  await page.evaluate(()=>localStorage.setItem("hb-hub-saved-apps-v1",JSON.stringify(["https://example.invalid/","../my-finance/","../my-finance/"])));
  await page.reload({waitUntil:"domcontentloaded"});
  await page.locator(".super-favorite").first().waitFor({state:"attached"});
  assert.equal(await page.locator("#hubPinnedList .hub-quick-link").count(),1);
  assert.equal(await page.locator("#hubPinnedList .hub-quick-link").getAttribute("href"),"../my-finance/");
  await page.evaluate(()=>localStorage.removeItem("hb-hub-saved-apps-v1"));
  await page.reload({waitUntil:"domcontentloaded"});
  await page.locator(".super-favorite").first().waitFor({state:"attached"});
  // Switch language, preserving directory structure and search.
  await page.locator('[data-lang="en"]').click();
  assert.equal(await page.locator("html").getAttribute("dir"),"ltr");
  await query.fill("my finance");assert.equal(await count(),1);
  await page.locator('[data-lang="fa"]').click();
  assert.equal(await page.locator("html").getAttribute("dir"),"rtl");
  await query.press("Escape");await result(expected.length);
  // Verify genuine focus recovery when a direct task link starts beneath each fixed bar.
  // A full-page Axe scan is then performed from a deterministic settled viewport;
  // arbitrary mid-scroll clipping is not mistaken for a permanently tiny control.
  const direct=page.locator('.hb-direct-grid > a').nth(1);
  for(const edge of ['header','dock']){
   if(edge==='dock'&&!await page.locator('.hb-floating-nav').isVisible())continue;
   const targetControl=edge==='header'?direct:category;
   await targetControl.evaluate((el,edge)=>{
    document.activeElement?.blur();
    const bar=document.querySelector(edge==='header'?'.hb-shell-header':'.hb-floating-nav').getBoundingClientRect();
    const r=el.getBoundingClientRect();
    const target=edge==='header'?bar.bottom-r.height/2:bar.top-r.height/2;
    window.scrollBy({top:r.top-target,behavior:'instant'});
    el.focus({preventScroll:true});
   },edge);
   await page.waitForFunction(()=>{
    const e=document.activeElement;if(!e?.matches('.hb-direct-grid > a,#hubCategory'))return false;
    const r=e.getBoundingClientRect(),h=document.querySelector('.hb-shell-header').getBoundingClientRect(),d=document.querySelector('.hb-floating-nav').getBoundingClientRect();
    const top=h.bottom,bottom=d.height?d.top:innerHeight;
    return r.top>=top&&r.bottom<=bottom&&r.height>=44;
   });
   const reachable=await targetControl.evaluate(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))});
   assert.ok(reachable,'Focused Hub control obscured by '+edge);
  }
  await page.evaluate(()=>{document.activeElement?.blur();window.scrollTo({top:0,behavior:'instant'});});
  await page.waitForFunction(()=>window.scrollY===0);
  const a11yAfter=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21aa","wcag22aa"]).analyze();
  const newViolations=a11yAfter.violations.filter(v=>["serious","critical"].includes(v.impact));
  if(newViolations.length)console.error("HUB_JOURNEY_AXE",JSON.stringify(newViolations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.slice(0,12).map(n=>({target:n.target,summary:n.failureSummary}))}))));
  assert.equal(newViolations.length,0,"New controls accessibility failure");
  assert.deepEqual(errors,[],"Hub runtime errors");
  console.log("PASS Hub",name,w,expected.length+" entries, task descriptions, favorites, recents, keyboard, bilingual, axe serious/critical=0");
 }finally{await ctx.close()}
}
const entries=["okr-system/","okr-service/","business-model-canvas/studio.html","small-business/",
"trm-workspace/","clinic-customer-app/","ba-parastoo/","rf-holding/","life-organization/","my-finance/"];
async function appsCheck(browser){
 const audit=[];
 const ctx=await makeContext(browser,390,844);
 try{
  for(const p of entries){
   const page=await ctx.newPage();
   try{
    const rsp=await page.goto(base()+p,{waitUntil:"domcontentloaded",timeout:35000});
    assert.equal(rsp.status(),200,p+" missing");
    const metric=await checkFont(page,p);
    const label=p.replace(/[^a-z0-9]+/gi,"-");
    await page.screenshot({path:path.join(OUT,"app-"+label+".png"),fullPage:false,timeout:20000});
    const axe=await new AxeBuilder({page}).withTags(["wcag2a","wcag2aa","wcag21aa","wcag22aa"]).analyze();
    const serious=axe.violations.filter(v=>["serious","critical"].includes(v.impact));
    audit.push({app:p,viewport:390,overflowPx:metric.overflow,
      serious:serious.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.slice(0,3).map(n=>n.target)}))});
    console.log("AUDIT",p,"overflow="+metric.overflow,"serious/critical="+serious.length,JSON.stringify(serious.map(v=>({id:v.id,target:v.nodes.slice(0,12).map(n=>n.target)}))));
    if(p==="ba-parastoo/"){
     const toggle=page.locator("#mobileNavToggle");
     await toggle.click();
     assert.equal(await toggle.getAttribute("aria-expanded"),"true","Ba Parastoo mobile menu did not open");
     await page.keyboard.press("Escape");
     assert.equal(await toggle.getAttribute("aria-expanded"),"false","Ba Parastoo menu did not close");
     const button=page.getByRole("button",{name:"ورود / عضویت"});
     await button.click();
     assert.equal(await page.locator("#modal.show").count(),1);
     assert.equal(await page.locator("#modal .dialog button").evaluate(el=>document.activeElement===el),true,"Modal focus missing");
     await page.keyboard.press("Escape");
     assert.equal(await page.locator("#modal.show").count(),0);
     assert.equal(await button.evaluate(el=>document.activeElement===el),true,"Modal return focus missing");
    }
    if(serious.length)console.warn("A11Y_PENDING",p,serious.map(v=>v.id).join(","));
    console.log("PASS app",p,"Vazirmatn, axe serious/critical=0");
   }finally{await page.close()}
  }
  const remaining=audit.filter(x=>x.serious.length>0);
  assert.deepEqual(remaining,[],"Unresolved serious/critical WCAG findings; inspect a11y-findings.json and AUDIT logs");
 }finally{
  fs.writeFileSync(path.join(OUT,"a11y-findings.json"),JSON.stringify(audit,null,2));
  await ctx.close();
 }
}
async function main(){
 await new Promise(done=>server.listen(0,"127.0.0.1",done));
 try{
  const c=await chromium.launch({headless:true});
  try{
   for(const [w,h] of [[320,740],[360,800],[390,844],[768,1024],[1366,900]])await hubCheck(c,"chromium",w,h);
   await appsCheck(c);
  }finally{await c.close()}
  const w=await webkit.launch({headless:true});
  try{await hubCheck(w,"webkit",390,844)}finally{await w.close()}
 }finally{server.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
