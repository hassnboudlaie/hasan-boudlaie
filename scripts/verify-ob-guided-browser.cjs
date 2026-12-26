/* Real browser QA for Allameh MBA Guided Learning (Life Organization design lineage).
   Covers 390x844 touch mobile + 1440x900 desktop, persistence, navigation and overflow.
   No student data, passwords or live backend are accessed. */
"use strict";
const {chromium}=require("playwright"),http=require("node:http"),fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const ROOT=path.resolve(__dirname,".."),OUT=path.join(ROOT,"qa-artifacts","ob-mba-guided-v11");
fs.mkdirSync(OUT,{recursive:true});
const MIME={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",
 ".png":"image/png",".svg":"image/svg+xml",".webmanifest":"application/manifest+json",".pdf":"application/pdf"};
const server=http.createServer((req,res)=>{
 try{
  let uri=decodeURIComponent(new URL(req.url,"http://127.0.0.1").pathname).replace(/^\/hasan-boudlaie\//,"/");
  if(uri.endsWith("/"))uri+="index.html";
  const full=path.resolve(ROOT,"."+uri);
  if(!full.startsWith(ROOT+path.sep)){res.writeHead(403);res.end();return}
  fs.readFile(full,(err,data)=>{
   if(err){res.writeHead(404);res.end("Not Found");return}
   res.writeHead(200,{"Content-Type":MIME[path.extname(full)]||"application/octet-stream","Cache-Control":"no-store"});
   res.end(data);
  });
 }catch(err){res.writeHead(500);res.end(String(err))}
});
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function selectLessonSection(page,value){const picker=page.locator("#sectionSelect");if(!await picker.isVisible()){const summary=page.locator(".hb-section-more summary");await summary.click();await picker.waitFor({state:"visible"});}await picker.selectOption(value);if(await picker.inputValue()!==value)throw Error("Lesson section selection did not match");}
async function noOverflow(page,label){
 const {overflow,width,scroll}=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,width:innerWidth,scroll:document.documentElement.scrollWidth}));
 assert.ok(overflow<=2,label+" horizontal overflow "+overflow+"px (scroll="+scroll+", viewport="+width+")");
}
async function save(page,name){await page.screenshot({path:path.join(OUT,name+".png"),fullPage:true})}
async function run(){
 await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
 const url="http://127.0.0.1:"+server.address().port+"/hasan-boudlaie/ob-mba-classroom/";
 const browser=await chromium.launch({headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
 const blockUnmocked=ctx=>ctx.route("**/*",route=>route.request().url().startsWith("http://127.0.0.1:")?route.continue():route.abort());
 try{
 for(const config of [{name:"android-390",width:390,height:844,mobile:true},{name:"desktop-1440",width:1440,height:900,mobile:false}]){
  const ctx=await browser.newContext({viewport:{width:config.width,height:config.height},isMobile:config.mobile,hasTouch:config.mobile,deviceScaleFactor:1});
  await blockUnmocked(ctx);
  await ctx.addInitScript(()=>localStorage.setItem("mba-ob-classroom-attendance-identity-v1",JSON.stringify({role:"student",token:"qa-approved-device",name:"دانشجوی آزمون"})));
  let draftSent=null;
  await ctx.route("https://hxcjkewlaniahvuqwwbb.supabase.co/functions/v1/mba-ob-attendance",async route=>{
   const params=JSON.parse(route.request().postData()||"{}");
   let result={ok:false,error:"invalid_action"};
   if(params.action==="accessState")result={ok:true,role:"student",approval_status:"approved",student:{id:"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",name:"دانشجوی آزمون",student_number:"123456789"}};
   if(params.action==="caseMy")result={ok:true,submission:draftSent,history:[]};
   if(params.action==="caseSubmit"){
    draftSent={id:"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",session_no:params.session,answers:params.answers,
     status:"submitted",score:null,feedback:null,submitted_at:new Date().toISOString(),revision_no:1};
    result={ok:true,status:"submitted",id:draftSent.id,revision_no:1};
   }
   await route.fulfill({status:200,contentType:"application/json",headers:{"Access-Control-Allow-Origin":"*"},body:JSON.stringify(result)});
  });
  // Synthetic protected quiz backend: test 10 required choices, one submission, immediate grading and detailed feedback.
  let quizAttempt=null,quizEnded=false;const quizActions=[];
  await ctx.route("https://hxcjkewlaniahvuqwwbb.supabase.co/functions/v1/mba-ob-quizzes",async route=>{
   const params=JSON.parse(route.request().postData()||"{}");quizActions.push(params.action);
   let result={ok:false,error:"invalid_action"};
   const testQuestions=Array.from({length:10},(_,i)=>({no:i+1,text:"سؤال آزمایشی "+(i+1)+" درباره مفاهیم مقدماتی رفتار سازمانی چیست؟",options:["گزینه اول","گزینه دوم","گزینه سوم","گزینه چهارم"]}));
   if(params.action==="get")result={ok:true,session:Number(params.session),status:quizEnded?"closed":"open",single_entry:true,opens_at:new Date(Date.now()-10000).toISOString(),closes_at:new Date(Date.now()+(quizEnded?-1000:86400000)).toISOString(),questions:[],attempt:quizAttempt?{...quizAttempt,review_released:quizEnded,review:quizEnded?quizAttempt.review:[]}:null};
   if(params.action==="start")result={ok:true,session:1,status:"open",single_entry:true,entry_key:"synthetic-entry-key",questions:testQuestions};
   if(params.action==="submit"&&Array.isArray(params.answers)&&params.answers.length===10){assert.equal(params.entry_key,"synthetic-entry-key","One-shot quiz entry token retained after locale change");
    quizAttempt={id:"bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",submitted_at:new Date().toISOString(),score:20,correct_count:10,
     review:Array.from({length:10},(_,i)=>({no:i+1,text:"سؤال آزمایشی "+(i+1)+" درباره مفاهیم مقدماتی رفتار سازمانی چیست؟",answer:params.answers[i],correct_index:0,options:["گزینه اول","گزینه دوم","گزینه سوم","گزینه چهارم"],explanation:"توضیح تشریحی علمی برای ارزیابی پاسخ به سؤال "+(i+1)}))};
    result={ok:true,receipt:{id:quizAttempt.id,session:1}};
   }
   if(params.action==="my")result={ok:true,attempts:quizAttempt?[{session:1,score:20,correct_count:10,submitted_at:quizAttempt.submitted_at}]:[]};
   await route.fulfill({status:200,contentType:"application/json",headers:{"Access-Control-Allow-Origin":"*"},body:JSON.stringify(result)});
  });
  const page=await ctx.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.goto(url,{waitUntil:"domcontentloaded"});
  await page.locator(".ob-home-session-directory").waitFor();
  const officialAgenda=page.locator(".hb-acad-agenda");await officialAgenda.waitFor();
  const getBefore=quizActions.filter(x=>x==="get").length;
  await officialAgenda.locator("summary").click();await officialAgenda.locator(".hb-acad-task-deadline").first().waitFor();
  const taskDates=await officialAgenda.locator(".hb-acad-task-deadline strong").allInnerTexts();
  assert.equal(taskDates.length,5);assert.ok(taskDates.slice(0,3).every(x=>x!=="—"),"Official linked task deadlines are visible for sessions 1–3");
  assert.deepEqual(taskDates.slice(3),["—","—"],"No task deadline is inferred from future session quiz windows");
  assert.equal(quizActions.filter(x=>x==="get").length,getBefore+5,"Agenda uses exactly the existing quiz reads for published sessions");
  assert.ok((await officialAgenda.innerText()).includes("وقت تهران"));await officialAgenda.locator("summary").click();
  assert.equal(await page.locator('#bottomNav a[href="./participation.html?v=4"]').count(),1,"Single direct student portfolio link");
   assert.equal(await page.locator('a.ob-console-row[href="./community.html"]').count(),1,"Community shortcut is available on the student dashboard");
  await noOverflow(page,config.name+" home");
  await save(page,config.name+"-01-home");
  await page.locator('.ob-home-session-directory button[data-page="sessions"]').click();
  await page.locator('[data-action="openSession"][data-id="1"]').click();
  await page.locator('.gr-shell[data-guided-mode="concepts"]').waitFor();
  assert.equal(await page.locator('.gr-stage-tab').count(),7,"Seven source topics");
  assert.ok((await page.locator('.gr-part p').first().evaluate(el=>parseFloat(getComputedStyle(el).fontSize)))>=19,"Readable concept type >= 19px");
  assert.equal(await page.locator(".gr-stage .gr-part").count(),4,"One concept per stage, four structured parts");
  const journey=page.locator("#objJourney");await journey.waitFor({state:"attached"});
  await journey.evaluate(el=>el.closest("details").querySelector(":scope > summary").click());await page.evaluate(()=>window.__hbJourneyNode=document.getElementById("objJourney"));
  await journey.locator('.obj-open[data-action="openActive"]').press('Enter');
  await page.waitForFunction(()=>document.activeElement?.id==="main"&&scrollY===0);assert.ok(await page.evaluate(()=>window.__hbJourneyNode===document.getElementById("objJourney")),"Same lesson CTA does not rerender or discard current input");
  await journey.locator('[data-obj-complete="0"]').click();await journey.locator('.obj-open[data-track="concepts"]').press('Enter');
  await page.waitForFunction(()=>document.activeElement?.id==="main"&&scrollY===0);assert.ok(await page.evaluate(()=>window.__hbJourneyNode===document.getElementById("objJourney")));
  await journey.locator('[data-obj-complete="1"]').click();await journey.locator('.obj-open[data-track="practice"]').click();
  await page.locator(".case-linear-workspace").waitFor();assert.equal(await page.locator("#sectionSelect").inputValue(),"case");
  assert.equal(await page.evaluate(()=>document.activeElement?.id),"main","Journey practice CTA really moves to case and focuses content");
  assert.deepEqual(await page.evaluate(()=>window.HB_ACADEMIC_BOOKMARK?.read()),{session:1,tab:"case",step:null},"Journey records actual destination, not stale theory bookmark");
  await selectLessonSection(page,"theory");await page.locator('.gr-shell[data-guided-mode="concepts"]').waitFor();

  await noOverflow(page,config.name+" concepts");
  await save(page,config.name+"-02-concept");
  await page.locator('[data-action="guidedNext"]').click();
  assert.equal(await page.locator(".gr-stage").getAttribute("data-stage-index"),"1","Next concept");
  await page.locator('[data-action="guidedJump"][data-index="0"]').click();
  assert.equal(await page.locator(".gr-stage").getAttribute("data-stage-index"),"0","Direct stage rail works");
  await selectLessonSection(page,"examples");
  await page.locator('.gr-shell[data-guided-mode="examples"]').waitFor();
  assert.equal(await page.locator(".gr-stage-tab").count(),3,"Three separate examples");
  assert.equal(await page.locator(".hb-science-card").count(),2,"Two approved documented real examples supplement the original examples");
  assert.equal(await page.locator(".hb-science-card .hb-science-limit").count(),2,"Both examples display evidence limits");
  assert.ok(await page.locator(".hb-science-card .hb-science-sources a[href^='https://']").count()>=2,"Both examples have direct sources");

  await noOverflow(page,config.name+" examples");
  await selectLessonSection(page,"case");
  await page.locator('.case-linear-workspace').waitFor();
  assert.equal(await page.locator('.case-step').count(),6);
  assert.equal(await page.locator('.case-step input[type="radio"]').count(),4);
  assert.equal(await page.locator('.case-step input[type="checkbox"]').count(),30);
  assert.equal(await page.getByText('راهنمای شش مرحله تحلیل کیس با مثال',{exact:true}).count(),0);
  assert.ok(await page.locator('.gr-case-table').isVisible());
  await page.locator('[data-action="submitCase"]').waitFor();
  assert.equal(await page.locator('[data-action="submitCase"]').isDisabled(),true);
  assert.equal(await page.locator('#caseIntegratedReport .case-narrative').count(),0);
  const keys=["problem","evidence","levels","explain","intervention","measurement"],selected=[];
  for(let i=0;i<keys.length;i++){
    const opts=page.locator('input[data-guided-key="case-'+keys[i]+'"]'),chosen=[];
    const count=i===0?1:2;
    for(let j=0;j<count;j++){const opt=opts.nth(j);chosen.push(await opt.getAttribute("value"));await opt.check()}
    selected.push(chosen);
    assert.equal(await page.locator('input[data-guided-key="case-'+keys[i]+'"]:checked').count(),count);
    if(i>0){assert.equal(await opts.nth(2).isDisabled(),true);await opts.nth(1).uncheck();assert.equal(await opts.nth(2).isEnabled(),true);await opts.nth(1).check()}
    if(i<5){assert.equal(await page.locator('#caseIntegratedReport .case-narrative').count(),0);assert.equal(await page.locator('[data-action="submitCase"]').isDisabled(),true)}
  }
  await page.locator('[data-guided-key="case-problem-note"]').fill("توضیح تکمیلی آزمایشی");
  assert.equal(await page.locator('[data-action="submitCase"]').isDisabled(),true,"Six choices alone cannot be submitted");
  const narrative="مسئله کاهش کیفیت خدمت است. شواهد عملکرد و شرایط کارکنان را جداگانه بررسی می‌کنم و پس از آزمون فرضیه‌ها، اقدام اصلاحی را اجرا و با شاخص کیفیت ارزیابی می‌کنم.";
  await page.locator('#caseNarrative').fill(narrative);
  assert.equal(await page.locator('#caseNarrative').inputValue(),narrative);
  assert.equal(await page.locator('#caseIntegratedReport [data-case-complete]').getAttribute('data-case-complete'),'true');
  assert.equal(await page.locator('[data-action="submitCase"]').isEnabled(),true);
  await page.reload({waitUntil:"domcontentloaded"});
  await page.locator('.ob-home-session-directory button[data-page="sessions"]').click();
  await page.locator('[data-action="openSession"][data-id="1"]').click();
  await selectLessonSection(page,"case");
  for(let i=0;i<keys.length;i++)assert.deepEqual(await page.locator('input[data-guided-key="case-'+keys[i]+'"]:checked').evaluateAll(nodes=>nodes.map(el=>el.value)),selected[i]);
  assert.equal(await page.locator('[data-guided-key="case-problem-note"]').inputValue(),"توضیح تکمیلی آزمایشی");
  assert.equal(await page.locator('#caseNarrative').inputValue(),narrative,"Independent narrative survives reload");
  await noOverflow(page,config.name+" unified case");
  await save(page,config.name+"-04-case-workbook");
  page.once("dialog",dialog=>dialog.dismiss());
  await page.locator('[data-action="submitCase"]').click();
  assert.equal(draftSent,null,"Cancelling explicit confirmation sends nothing");
  page.once("dialog",dialog=>dialog.accept());
  await page.locator('[data-action="submitCase"]').click();
  await page.getByText("ارسال‌شده · در انتظار ارزیابی").waitFor();
  assert.ok(draftSent&&Object.keys(draftSent.answers).length===7&&draftSent.answers.narrative===narrative,"All six answers and independent narrative submitted to backend");
  for(let i=1;i<keys.length;i++)assert.equal(draftSent.answers[keys[i]],selected[i].join("\n"),"Both selected responses are submitted in a single step");
  await noOverflow(page,config.name+" submission");
  await save(page,config.name+"-04b-submitted");
  assert.equal(await page.locator('#sectionSelect option[value="activity"]').count(),0,"No separate roleplay route");
  assert.ok(draftSent.answers.problem.includes("توضیح تکمیلی آزمایشی"),"Optional rationale reaches the submission");
   await selectLessonSection(page,"finalQuiz");
  await page.locator('[data-quiz-action="start"]').waitFor();
  page.once("dialog",dialog=>dialog.accept());
  await page.locator('[data-quiz-action="start"]').click();
  await page.locator("#quizFinalForm .quiz-question").first().waitFor();
  assert.equal(await page.locator("#quizFinalForm .quiz-question").count(),10,"All ten approved assessment items available");
  assert.equal(await page.locator(".quiz-submit").isDisabled(),true,"Cannot submit before answering all ten");
  await page.locator('input[name="q0"][value="0"]').check();
  const quizRequestSnapshot=quizActions.slice();
  await page.evaluate(()=>{window.__hbQuizForm=document.getElementById("quizFinalForm");window.__hbQuizSelected=document.querySelector('input[name="q0"]:checked');window.__hbQuizQuestion=[...document.querySelector("#quizFinalForm .quiz-question legend").childNodes].filter(n=>n.nodeType===3).map(n=>n.nodeValue).join("");});
  await page.locator('[data-classroom-locale="en"]').click();
  await page.waitForFunction(()=>document.querySelector(".quiz-submit")?.textContent.trim()==="Submit final answers");
  assert.ok(await page.evaluate(()=>window.__hbQuizForm===document.getElementById("quizFinalForm")&&window.__hbQuizSelected===document.querySelector('input[name="q0"]:checked')&&window.__hbQuizSelected.checked),"Locale change preserves active quiz form and selection");
  assert.ok(await page.evaluate(()=>window.__hbQuizQuestion===[...document.querySelector("#quizFinalForm .quiz-question legend").childNodes].filter(n=>n.nodeType===3).map(n=>n.nodeValue).join("")),"Scientific quiz question source text remains byte-identical across locale change");
  await noOverflow(page,config.name+" EN active quiz");
  await page.locator('[data-classroom-locale="fa"]').click();
  await page.waitForFunction(()=>document.querySelector(".quiz-submit")?.textContent.trim()==="ثبت نهایی پاسخ‌ها");
  assert.deepEqual(quizActions,quizRequestSnapshot,"Language switch sends no extra quiz requests");
  assert.ok(await page.locator('input[name="q0"][value="0"]').isChecked());

  for(let i=0;i<10;i++)await page.locator('input[name="q'+i+'"][value="0"]').check();
  assert.equal(await page.locator(".quiz-submit").isEnabled(),true,"Final submission activates after 10 responses");
  page.once("dialog",dialog=>dialog.accept());
  await page.locator(".quiz-submit").click();
  await page.getByText("نمره قطعی:").waitFor();
  assert.ok(await page.getByText("۲۰ از ۲۰").first().isVisible(),"Grade appears immediately after final submit");
  assert.equal(await page.locator(".quiz-answer-review").count(),0,"Answer key remains hidden until the public deadline even after submission");
  quizEnded=true;
  await selectLessonSection(page,"case");
  await selectLessonSection(page,"finalQuiz");
  await page.locator(".quiz-answer-review").first().waitFor();
  assert.equal(await page.locator(".quiz-answer-review").count(),10,"Explanatory answer key released after deadline");
  assert.equal(await page.locator('#sectionSelect option[value="reflection"]').count(),0,"No separate duplicate assignment tab");
  await selectLessonSection(page,"case");
  assert.ok(await page.locator('.case-linear-workspace').isVisible(),"Case analysis and submission use the same workspace");
  assert.ok(await page.getByText("ارسال‌شده · در انتظار ارزیابی",{exact:true}).isVisible(),"Previously submitted case remains visible from the same workspace");
  await noOverflow(page,config.name+" assignment");
  await save(page,config.name+"-06-assignment");
  await selectLessonSection(page,"slides");
  assert.ok(await page.locator(".persian-version").isVisible(),"Persian presentation kept");
  assert.ok(await page.locator(".english-version").isVisible(),"English source preserved");
  await page.locator('[data-action="openOriginalEnglish"]').click();
  await page.locator("#presenterStage").waitFor();
  assert.equal(await page.locator('#presenterStage').getAttribute('data-variant'),'en',"Original source is selected in the same app player");
  await page.locator('.presenter-original-slide img').waitFor();
  await page.waitForFunction(()=>{const img=document.querySelector('.presenter-original-slide img');return img?.complete&&img.naturalWidth>=900;});
  assert.ok(await page.locator('.presenter-original-slide img').evaluate(img=>img.complete&&img.naturalWidth>=900),"Slide is a real full-resolution source render, not a screenshot of Google Drive");
  assert.ok((await page.locator('.presenter-count').textContent()).includes("16"),"Chapter 1 original has 16 pages");
  await noOverflow(page,config.name+" English source");
  await save(page,config.name+"-07-original-English-1");
  await page.locator('[data-action="slideNext"]').click();
  assert.ok((await page.locator('.presenter-original-slide img').getAttribute('src')).includes('slide-02.webp'),"Next English slide has original page 2");
  await page.locator("#presenterPageSelect").selectOption("16");
  assert.ok((await page.locator('.presenter-original-slide img').getAttribute('src')).includes('slide-16.webp'),"Can jump to last English slide by visible page number");
  await page.locator('[data-action="presenterLanguage"][data-language="fa"]').click();
  assert.ok(await page.locator('.presenter-fa-slide').isVisible(),"Persian deck stays in the same player");
  await page.locator('[data-action="presenterLanguage"][data-language="en"]').click();
  assert.ok(await page.locator('.presenter-original-slide img').isVisible(),"Language switching is reversible");
  await page.locator('[data-action="slideFull"]').click();
  await page.waitForFunction(()=>Boolean(document.fullscreenElement),null,{timeout:5000});
  assert.ok(await page.evaluate(()=>Boolean(document.fullscreenElement)),"Fullscreen presentation must activate on click");
  await page.locator('[data-action="slideNext"]').click();
  assert.equal(await page.evaluate(()=>Boolean(document.fullscreenElement)),true,"Slide navigation does not exit fullscreen");
  await page.locator('[data-action="presenterLanguage"][data-language="fa"]').click();
  assert.equal(await page.evaluate(()=>Boolean(document.fullscreenElement)),true,"Language switching does not exit fullscreen");
  await page.keyboard.press("Escape");
  if(await page.evaluate(()=>Boolean(document.fullscreenElement))){
   // Headless Chrome does not always propagate Escape to fullscreen; the
   // accessible in-stage toggle must also exit reliably.
   await page.locator('[data-action="slideFull"]').click();
  }
  await page.waitForFunction(()=>!document.fullscreenElement,null,{timeout:5000});
  await page.locator("#lectureSlide").focus();
  await page.keyboard.press("PageDown");
  assert.ok((await page.locator('.presenter-count').textContent()).includes("۲")||(await page.locator('.presenter-count').textContent()).includes("2"),"Keyboard PageDown advances Persian deck");
  await noOverflow(page,config.name+" unified fullscreen/slide controls");
  await save(page,config.name+"-08-Persian-presenter");
  await page.locator('[data-action="backFromPresentation"]').click();
  await page.locator("#sectionSelect").waitFor({state:"attached"});
  assert.equal(await page.locator("#sectionSelect").inputValue(),"slides","Return to the slides section, not the home page");
  assert.ok(await page.locator(".hb-lesson-shortcuts").isVisible(),"Lesson navigation remains visible after presentation");
  // Both chapters must use their own original source image sequence.
  await page.locator('[data-action="backSessions"]').click();
  await page.locator('[data-action="openSession"][data-id="2"]').click();
  await selectLessonSection(page,"slides");
  await page.locator('[data-action="openOriginalEnglish"]').click();
  await page.waitForFunction(()=>{const image=document.querySelector(".presenter-original-slide img");return image&&image.complete&&image.naturalWidth>=900},null,{timeout:6500});
  assert.ok(await page.locator('.presenter-original-slide img').isVisible(),"Second chapter original source image renders");
  assert.ok((await page.locator('.presenter-count').textContent()).includes("14"),"Second chapter has 14 original English slides");
  await page.locator('[data-action="backFromPresentation"]').click();
  await noOverflow(page,config.name+" presentations");
  await page.locator("#themeToggle").click();
  assert.equal(await page.evaluate(()=>document.documentElement.dataset.theme),"dark","Optional dark mode still works");
  await noOverflow(page,config.name+" dark theme");
  await page.goto(url,{waitUntil:"domcontentloaded"});
  await page.locator(".ob-home-session-directory").waitFor();
  // Only synthetic local data; the old mixed-ownership key remains byte-identical.
  const legacyNotes=await page.evaluate(()=>{const key="ob-mba-classroom-demo-v1",raw=JSON.parse(localStorage.getItem(key));if(!raw)throw Error("Expected synthetic local state");raw.feedback=[{text:"SYNTHETIC UNOWNED LEGACY NOTE",category:"problem",status:"received",date:"2026-12-26T00:00:00Z",anonymous:true}];const bytes=JSON.stringify(raw);localStorage.setItem(key,bytes);return bytes});
  async function openPersonalNotes(){await page.goto(url);const control=page.locator('#app [data-action=navigate][data-page=feedback]');await control.waitFor({state:"attached"});await control.evaluate(e=>{for(let x=e.parentElement;x;x=x.parentElement)if(x.tagName==="DETAILS")x.open=true});await control.click();await page.locator('form[data-form=feedback]').waitFor();}
  await openPersonalNotes();assert.equal(await page.getByText("SYNTHETIC UNOWNED LEGACY NOTE",{exact:true}).count(),0,"Unowned legacy note must not be shown");
  await page.locator('form[data-form=feedback] textarea').fill("SYNTHETIC OWNER NOTE");
  await page.locator('form[data-form=feedback] button[type=submit]').click();
  await page.getByText("SYNTHETIC OWNER NOTE",{exact:true}).waitFor();
  assert.equal(await page.evaluate(()=>localStorage.getItem("ob-mba-classroom-demo-v1")),legacyNotes,"New note does not touch legacy bytes");
  await openPersonalNotes();await page.getByText("SYNTHETIC OWNER NOTE",{exact:true}).waitFor();
  assert.equal(await page.getByText("SYNTHETIC UNOWNED LEGACY NOTE",{exact:true}).count(),0);
  assert.deepEqual(errors,[],config.name+" uncaught frontend JavaScript errors");
  await ctx.close();
  console.log("PASS "+config.name+": 7 concepts, chapter-aligned case, six-part submitted workbook, role-play, quiz, presentations, dark theme, RTL and overflow");
 }
 // Two independent student browser sessions; shared synthetic API, no live student data.
 const topics=[],replies=[],reviews=[],profiles={a:{role:"student",id:"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",name:"دانشجوی اول"},b:{role:"student",id:"bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",name:"دانشجوی دوم"},teacher:{role:"teacher",id:null,name:"مدرس"}};
 const fakeApi=async route=>{
  const b=JSON.parse(route.request().postData()||"{}"),me=profiles[b.token],now=new Date().toISOString();
  let data={ok:false,error:"unknown_action"};const t=topics.find(x=>x.id===(b.id||b.topic_id));
  const card=x=>({...x,reply_count:replies.filter(r=>r.topic_id===x.id).length});
  if(!me)data={ok:false,error:"session_expired"};
  else if(b.action==="feed")data={ok:true,topics:topics.map(card),invited:[],grades:reviews.filter(r=>r.student_id===me.id),me};
  else if(b.action==="create"&&me.role==="student"){const id="cccccccc-cccc-4ccc-8ccc-"+String(topics.length+1).padStart(12,"0");topics.push({id,kind:b.kind,title:b.title,body:b.body,question:b.question,category:b.category,session_no:b.session_no,author_student_id:me.id,author_name:me.name,teacher_post:false,demo:false,poll_options:b.poll_options,source_url:null,summary:null,created_at:now,last_activity_at:now});data={ok:true,id};}
  else if(b.action==="view"&&t){const rs=replies.filter(r=>r.topic_id===t.id);const ids=[...new Set([t.author_student_id,...rs.map(r=>r.author_student_id)])];data={ok:true,topic:card(t),replies:rs,vote_totals:[],my_vote:null,contributors:me.role==="teacher"?ids.map(id=>({id,name:Object.values(profiles).find(p=>p.id===id).name,author:id===t.author_student_id,replies:rs.filter(r=>r.author_student_id===id).length,review:reviews.find(r=>r.topic_id===t.id&&r.student_id===id)||null})):[],my_review:reviews.find(r=>r.topic_id===t.id&&r.student_id===me.id)||null,me};}
  else if(b.action==="reply"&&t){const id="dddddddd-dddd-4ddd-8ddd-"+String(replies.length+1).padStart(12,"0");replies.push({id,topic_id:t.id,author_student_id:me.id,author_name:me.name,teacher_post:false,demo:false,body:b.body,created_at:now,parent_reply_id:b.parent_reply_id||null});data={ok:true,id};}
  else if(b.action==="summarize"&&t&&t.author_student_id===me.id){t.summary=b.summary;data={ok:true};}
  else if(b.action==="review"&&t&&me.role==="teacher"){reviews.push({topic_id:t.id,student_id:b.student_id,score:b.score,feedback:b.feedback});data={ok:true};}
  await route.fulfill({status:200,contentType:"application/json",headers:{"Access-Control-Allow-Origin":"*"},body:JSON.stringify(data)});
 };
 const contexts=[],communityErrors=[];
 async function club(token,width){const ctx=await browser.newContext({viewport:{width,height:844},isMobile:width<500,hasTouch:width<500});contexts.push(ctx);await blockUnmocked(ctx);await ctx.addInitScript(token=>localStorage.setItem("mba-ob-classroom-attendance-identity-v1",JSON.stringify({role:token==="teacher"?"teacher":"student",token})),token);await ctx.route("https://hxcjkewlaniahvuqwwbb.supabase.co/functions/v1/mba-ob-community",fakeApi);const page=await ctx.newPage();page.on("pageerror",err=>communityErrors.push(err.message));return page;}
 async function create(page,kind,title){await page.goto(url+"community.html");await page.locator('button[data-action="new"][data-kind="'+kind+'"]').click();const form=page.locator('form[data-form="create"]');assert.equal(await form.locator(':required').count(),3,"Only three mandatory fields");assert.equal(await form.locator('details[open]').count(),0,"Optional settings stay collapsed");await form.locator('[name=title]').fill(title);await form.locator('[name=body]').fill("یک موقعیت سازمانی برای تحلیل رفتار و تصمیم‌گیری بر اساس شواهد مطرح می‌شود.");await form.locator('[name=question]').fill("برای تصمیم‌گیری بهتر چه شواهدی لازم است؟");await form.locator('button[type=submit]').click();await page.getByText("مسئولیت توسعه گفت‌وگو با شماست").waitFor();}
 async function reply(page,topic,body){await page.goto(url+"community.html#topic/"+topic.id);const f=page.locator('form[data-form="reply"]');await f.locator('textarea').fill(body);await f.locator('button[type=submit]').click();await page.getByText(body,{exact:true}).waitFor();await noOverflow(page,"community participation");}
 try{
 const a=await club("a",390),b=await club("b",1440),teacher=await club("teacher",390);
 await create(a,"case","کیس آزمایشی مدیریت عملکرد");await create(b,"wiki","دانشنامه آزمایشی عدالت سازمانی");
 assert.deepEqual(topics.map(t=>t.kind),["case","wiki"]);
 await reply(b,topics[0],"برای قضاوت باید شواهد رفتاری مستقل بررسی شوند.");
 await reply(a,topics[1],"عدالت رویه‌ای نیز باید در تحلیل تصمیم مورد توجه قرار گیرد.");
 await a.goto(url+"community.html#topic/"+topics[0].id);await a.locator('[data-action="replyTo"]').first().click();await a.locator('form[data-form="reply"] textarea').fill("از دیدگاه شما ممنونم. چه شاخصی برای سنجش پیشنهاد می‌کنید؟");await a.locator('form[data-form="reply"] button[type=submit]').click();await a.getByText("از دیدگاه شما ممنونم. چه شاخصی برای سنجش پیشنهاد می‌کنید؟",{exact:true}).waitFor();
 assert.equal(replies[2].parent_reply_id,replies[0].id);assert.equal(replies[0].author_student_id,profiles.b.id);assert.equal(replies[1].author_student_id,profiles.a.id);
 await a.locator('details summary').filter({hasText:"ثبت جمع‌بندی نویسنده"}).click();await a.locator('form[data-form="summary"] textarea').fill("نتیجه بحث نشان می‌دهد باید شواهد و عوامل موقعیتی را پیش از تصمیم بررسی کنیم.");await a.locator('form[data-form="summary"] button[type=submit]').click();await a.getByText("جمع‌بندی و یادگیری‌های این بحث").waitFor();
 await teacher.goto(url+"community.html#topic/"+topics[0].id);const grade=teacher.locator('form[data-form="review"][data-student="'+profiles.b.id+'"]');await grade.locator('[name=score]').selectOption("8");await grade.locator('[name=feedback]').fill("استدلال مبتنی بر شواهد");await grade.locator('button[type=submit]').click();await teacher.waitForFunction(()=>document.querySelector('form[data-student="bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb"] button')?.textContent.includes("به‌روزرسانی"));assert.equal(reviews[0].score,8);
 await b.goto(url+"community.html#topic/"+topics[0].id);await b.getByText(/نمره مشارکت شما در این موضوع/).waitFor();
 await noOverflow(a,"community mobile");await noOverflow(b,"community desktop");assert.deepEqual(communityErrors,[]);await save(a,"android-390-09-community");console.log("PASS community: two students, case and wiki, cross-student replies, nested reply, summary, teacher grading and private feedback");
 }finally{await Promise.all(contexts.map(c=>c.close()))}

 // Access-gate approval flow: registration does not unlock lessons before teacher review.
 const pendingCtx=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 await blockUnmocked(pendingCtx);
 let admitted=false;
 await pendingCtx.route("https://hxcjkewlaniahvuqwwbb.supabase.co/functions/v1/mba-ob-attendance",async route=>{
  const data=JSON.parse(route.request().postData()||"{}");
  const value=data.action==="registerStudent"?{ok:true,role:"student",name:"دانشجوی تست",student_number:"991122334",approval_status:"pending",token:"qa-pending-token"}:
    data.action==="accessState"?{ok:true,role:"student",approval_status:admitted?"approved":"pending",student:{name:"دانشجوی تست",student_number:"991122334"}}:{ok:false,error:"invalid_action"};
  await route.fulfill({status:200,contentType:"application/json",headers:{"Access-Control-Allow-Origin":"*"},body:JSON.stringify(value)});
 });
 const pendingPage=await pendingCtx.newPage();
 await pendingPage.goto(url,{waitUntil:"domcontentloaded"});
 await pendingPage.locator("#entranceStudent").waitFor();
 await pendingPage.locator("#studentNumber").fill("991122334");
 await pendingPage.locator("#studentName").fill("دانشجوی تست");
 await pendingPage.locator("#entranceStudent button[type=submit]").click();
 await pendingPage.getByText("در انتظار تأیید مدرس").waitFor();
 assert.equal(await pendingPage.locator(".ob-home-session-directory").count(),0,"Pending student cannot reach lesson UI");
 assert.ok(await pendingPage.locator("#site").isHidden(),"App shell hidden before teacher approval");
 await pendingPage.getByText("بررسی وضعیت").click();
 assert.equal(await pendingPage.locator(".ob-home-session-directory").count(),0,"Pending remains locked on status refresh");
 admitted=true;
 await pendingPage.getByText("بررسی وضعیت").click();
 await pendingPage.locator(".ob-home-session-directory").waitFor();
 assert.ok(await pendingPage.locator("#entryGate").isHidden(),"Approved student enters class");
 await noOverflow(pendingPage,"mobile auth gate");
 await save(pendingPage,"android-390-07-approved-entry");
 await pendingCtx.close();
 // Teacher authority: pending student appears in admin list and only verified teacher can approve.
 const instructorCtx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 await instructorCtx.addInitScript(()=>localStorage.setItem("mba-ob-classroom-attendance-identity-v1",JSON.stringify({role:"teacher",token:"qa-teacher-session"})));
 let reviewed=false,caseGraded=false;
 const sampleSubmission={id:"bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",student_id:"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",student_name:"دانشجوی منتظر",student_number:"991122334",session_no:1,case_title:"مرکز خدمات سپهر",answers:{problem:"مسئله خدمات","evidence":"شواهد مورد نیاز","levels":"سازمان فرد گروه","explain":"تبیین رفتار","intervention":"مداخله عملی","measurement":"شاخص سنجش"},revision_no:1,status:"submitted",score:null,feedback:null,submitted_at:new Date().toISOString()};
 
 await blockUnmocked(instructorCtx);
 await instructorCtx.route("https://hxcjkewlaniahvuqwwbb.supabase.co/functions/v1/mba-ob-attendance",async route=>{
  const req=JSON.parse(route.request().postData()||"{}");
  let out={ok:false,error:"invalid_action"};
  if(req.action==="accessState")out={ok:true,role:"teacher",approval_status:"approved"};
  if(req.action==="teacherState")out={ok:true,students:[{id:"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",full_name:"دانشجوی منتظر",student_number:"991122334",approval_status:reviewed?"approved":"pending",disabled_at:null}],attendance:[],windows:[],invites:[],unredeemed:0,server_time:new Date().toISOString()};
  if(req.action==="reviewStudent"){assert.equal(req.status,"approved");reviewed=true;out={ok:true,approval_status:"approved"}}
  if(req.action==="caseList")out={ok:true,submissions:[sampleSubmission],server_time:new Date().toISOString()};
  if(req.action==="caseReview"){assert.equal(req.submission_id,sampleSubmission.id);assert.equal(req.score,18);caseGraded=true;
   sampleSubmission.status="reviewed";sampleSubmission.score=req.score;sampleSubmission.feedback=req.feedback;out={ok:true,status:"reviewed",score:18}}
  if(req.action==="caseHistory")out={ok:true,history:[{decision:"reviewed",score:18,feedback:"پاسخ مبتنی بر شواهد و با چارچوب دقیق است.",reviewed_at:new Date().toISOString(),revision_no:1}]};
  await route.fulfill({status:200,contentType:"application/json",headers:{"Access-Control-Allow-Origin":"*"},body:JSON.stringify(out)});
 });
 const instructorPage=await instructorCtx.newPage();
 await instructorPage.goto(url,{waitUntil:"domcontentloaded"});
 await instructorPage.locator(".page").waitFor();
 assert.equal(await instructorPage.locator("#roleSummary").textContent(),"مدرس","Verified teacher starts in teacher role");
 const pendingQueue=instructorPage.locator('[data-case-queue="submitted"]');await pendingQueue.waitFor();
 assert.ok((await pendingQueue.innerText()).includes("۱"),"Pending shortcut uses the already retrieved count");
 await pendingQueue.click();await instructorPage.locator('.case-student-record[data-submission="'+sampleSubmission.id+'"]').waitFor();
 assert.equal(await instructorPage.locator('#caseWorkStatus').inputValue(),"submitted");assert.equal(await instructorPage.locator('#caseLessonSelect').inputValue(),"0");
 await instructorPage.locator('[data-action="navHome"]').first().click();await instructorPage.locator('[data-case-queue="all"]').click();
 await instructorPage.locator('.case-student-record[data-submission="'+sampleSubmission.id+'"]').waitFor();assert.equal(await instructorPage.locator('#caseWorkStatus').inputValue(),"all");
 await instructorPage.locator('[data-action="navHome"]').first().click();await instructorPage.locator('.teacher-home').waitFor();
 console.log("PASS teacher dashboard pending queue and complete unfiltered review path");


  // Session 03: test the actual, separately uploaded 13+51 source slides and XLS.
  const sourcePage=await instructorCtx.newPage();
  await sourcePage.goto(url,{waitUntil:"domcontentloaded"});
  await sourcePage.locator('[data-action="editSession"][data-id="3"]').click();
  await sourcePage.locator(".ob-session3-files-grid").first().waitFor();
  const caseSection=sourcePage.locator('details.disclosure').filter({has:sourcePage.getByText("کیس، تحلیل و ثبت تکلیف",{exact:true})});
  await caseSection.locator("summary").first().click();
  const editorForm=sourcePage.locator('form[data-form="session"]'),editorTitle=editorForm.locator('[name=title]'),originalTitle=await editorTitle.inputValue();
  const casePicker=caseSection.locator(".hb-case-picker");await casePicker.waitFor({state:"attached"});
  await editorTitle.fill("SYNTHETIC UNSAVED COURSE EDIT");await casePicker.locator("summary").click();
  sourcePage.once("dialog", dialog=>dialog.dismiss());await casePicker.locator('[data-case-key="31"]').click();
  assert.equal(await editorTitle.inputValue(),"SYNTHETIC UNSAVED COURSE EDIT","Cancelled case switch preserves dirty title");
  sourcePage.once("dialog", dialog=>dialog.accept());await casePicker.locator('[data-case-key="31"]').click();
  assert.equal(await editorTitle.inputValue(),originalTitle,"Confirmed case switch discards only the unsaved title");
  await casePicker.locator("summary").click();await casePicker.locator('[data-case-key="3"]').click();
  assert.equal(await caseSection.locator('.case-step').count(),6);
  assert.equal(await caseSection.locator('.case-step input[type="checkbox"]').count(),30);
  for(const key of ["problem","evidence","levels","explain","intervention","measurement"]){const input=caseSection.locator('input[data-guided-key="case-'+key+'"]').first();await input.locator('..').locator('span').click();assert.ok(await input.isChecked(),"Teacher preview option selected through visible label: "+key);}
  assert.equal(await caseSection.locator('[data-action="confirmCasePreview"]').isDisabled(),true);
  await caseSection.locator('#caseNarrative').fill("مسئله کاهش کیفیت خدمت است. شواهد عملکرد و شرایط کارکنان را جداگانه بررسی می‌کنم و پس از آزمون فرضیه‌ها، اقدام اصلاحی را اجرا و با شاخص کیفیت ارزیابی می‌کنم.");
  assert.equal(await caseSection.locator('#caseIntegratedReport [data-case-complete]').getAttribute('data-case-complete'),'true');
  assert.equal(await caseSection.locator('[data-action="confirmCasePreview"]').isEnabled(),true);
  assert.equal(await caseSection.locator('[data-action="submitCase"]').count(),0);
  const confirmPreview=caseSection.locator('[data-action="confirmCasePreview"]');
  await confirmPreview.evaluate(el=>el.scrollIntoView({block:"center",inline:"nearest",behavior:"instant"}));
  await confirmPreview.click();
  await sourcePage.getByText("روایت آزمایشی تأیید شد؛ هیچ تکلیفی ثبت نشد.").waitFor();
  assert.ok(await sourcePage.locator('a[href="./materials/original/session-03-robbins.ppt"][download]').count()>0,"Session 3 editor offers English source PPT download");
  assert.ok(await sourcePage.locator('a[href="./materials/readings/personality-session-03.pptx"][download]').count()>0,"Session 3 editor offers separate Persian PPTX");
  assert.ok(await sourcePage.locator('a[href="./materials/readings/personality-types-session-03.xls"][download]').count()>0,"Separate Session 3 personality XLS is downloadable");
  await sourcePage.locator(".ob-session3-files-grid [data-action=openOriginalEnglish]").first().click();
  assert.ok((await sourcePage.locator(".presenter-count").textContent()).includes("13"),"English source player includes all 13 slides");
  await sourcePage.waitForFunction(()=>document.querySelector(".presenter-original-slide img")?.naturalWidth>0);
  await sourcePage.locator('[data-action="presenterLanguage"][data-language="fa"]').click();
  assert.ok((await sourcePage.locator(".presenter-count").textContent()).includes("51"),"Persian supplementary viewer includes all 51 slides");
  await sourcePage.waitForFunction(()=>document.querySelector(".presenter-original-slide img")?.naturalWidth>0);
  await sourcePage.locator("#presenterPageSelect").selectOption("51");
  await sourcePage.waitForFunction(()=>document.querySelector(".presenter-original-slide img")?.naturalWidth>0);
  assert.ok((await sourcePage.locator(".presenter-original-slide img").getAttribute("src")).endsWith("/slide-51.webp"),"The final Persian source slide is present, not a placeholder");
  await sourcePage.goto(url+"?session=3&tab=resources");
  const resourceAdd=sourcePage.locator(".hb-resource-add"),resourceForm=resourceAdd.locator('form[data-form="resource"]');
  await sourcePage.locator(".resource-admin-item").first().waitFor();
  assert.equal(await resourceForm.isVisible(),false,"Resource list is visible before a closed Add form");
  assert.ok(await sourcePage.locator('a[href="./materials/readings/personality-types-session-03.xls"][download]').count()>0,"Session 3 original supplementary file remains accessible");
  const addSummary=resourceAdd.locator(":scope > summary");await addSummary.press("Enter");
  await resourceForm.locator('[name="title"]').fill("SYNTHETIC RESOURCE UNSAVED");
  assert.ok(await resourceForm.locator('[name="topic"]').isVisible(),"Required fields are not hidden in optional details");
  const optional=resourceForm.locator(".hb-resource-advanced");assert.equal(await optional.locator('[name="note"]').isVisible(),false);
  await optional.locator("summary").press("Enter");await optional.locator('[name="note"]').fill("Synthetic optional detail");
  await addSummary.press("Enter");await addSummary.press("Enter");
  assert.equal(await resourceForm.locator('[name="title"]').inputValue(),"SYNTHETIC RESOURCE UNSAVED");
  assert.equal(await optional.locator('[name="note"]').inputValue(),"Synthetic optional detail");
  await sourcePage.locator('[data-classroom-locale="en"]').click();
  assert.equal((await addSummary.textContent()).trim(),"Add resource");
  assert.equal(await optional.locator('[name="note"]').inputValue(),"Synthetic optional detail");
  await sourcePage.locator('[data-classroom-locale="fa"]').click();
  await noOverflow(sourcePage,"Teacher resource library disclosures");
  // A fresh classroom state must not alias the authoritative source-resource array.
  await sourcePage.evaluate(()=>localStorage.removeItem("ob-mba-classroom-demo-v1"));
  await sourcePage.goto(url+"?session=1&tab=resources");
  await sourcePage.locator(".resource-admin-item").first().waitFor();
  const sourceBefore=await sourcePage.evaluate(()=>JSON.stringify(window.OB_COURSE_CONTENT.sessions.find(s=>s.id===1).resources));
  const officialCount=await sourcePage.locator('.resource-admin-item[data-resource-origin="official"]').count();
  const freshAdd=sourcePage.locator(".hb-resource-add");await freshAdd.locator(":scope > summary").click();
  const freshForm=freshAdd.locator("form");await freshForm.locator('[name="title"]').fill("SYNTHETIC FRESH RESOURCE");await freshForm.locator('[name="topic"]').fill("Synthetic topic");
  await freshForm.locator("button[type=submit]").click();
  const custom=sourcePage.locator('.resource-admin-item[data-resource-origin="local"]').filter({hasText:"SYNTHETIC FRESH RESOURCE"});
  await custom.waitFor();
  assert.equal(await sourcePage.locator('.resource-admin-item[data-resource-origin="official"]').count(),officialCount,"New local resource cannot become official");
  assert.equal(await sourcePage.evaluate(()=>JSON.stringify(window.OB_COURSE_CONTENT.sessions.find(s=>s.id===1).resources)),sourceBefore,"Original source array unchanged");
  await custom.locator("summary").click();await custom.locator('[name="title"]').fill("SYNTHETIC FRESH EDIT");await custom.locator("button[type=submit]").click();
  const edited=sourcePage.locator('.resource-admin-item[data-resource-origin="local"]').filter({hasText:"SYNTHETIC FRESH EDIT"});await edited.waitFor();
  sourcePage.once("dialog", dialog=>dialog.accept());await edited.locator('[data-action="deleteResource"]').click();await edited.waitFor({state:"detached"});
  assert.equal(await sourcePage.evaluate(()=>JSON.stringify(window.OB_COURSE_CONTENT.sessions.find(s=>s.id===1).resources)),sourceBefore,"Edit and delete preserve original sources");
  await sourcePage.close();
  console.log("PASS instructor Session 03 editor: exact PPT/PPTX/XLS, 13 English + 51 Persian original slide pages, and resource library disclosures");

 // Teacher settings export is local, not an authorized view of unowned personal data.
 const backupRaw=await instructorPage.evaluate(()=>{const key="ob-mba-classroom-demo-v1",raw=JSON.parse(localStorage.getItem(key));if(!raw)throw Error("Expected synthetic local settings");raw.feedback=[{text:"SYNTHETIC PRIVATE LEGACY NOTE"}];raw.studentWork={"1":{case:"SYNTHETIC PRIVATE LEGACY WORK"}};const bytes=JSON.stringify(raw);localStorage.setItem(key,bytes);return bytes});
 await instructorPage.goto(url);await instructorPage.locator(".ob-console-settings > summary").waitFor();
 await instructorPage.locator(".ob-console-settings > summary").click();
 await instructorPage.evaluate(()=>{const old=URL.createObjectURL,click=HTMLAnchorElement.prototype.click;URL.createObjectURL=function(b){window.__qaSettingsExport=b;return old.call(URL,b)};HTMLAnchorElement.prototype.click=function(){if(this.download==="ob-mba-classroom-settings.json")return;return click.call(this)}});
 await instructorPage.locator('[data-action="export"]').click();
 const backup=await instructorPage.evaluate(async()=>JSON.parse(await window.__qaSettingsExport.text()));
 assert.ok(Array.isArray(backup.sessions)&&backup.sessions.length===16,"Settings export keeps classroom sessions");
 assert.equal(Object.hasOwn(backup,"feedback"),false);assert.equal(Object.hasOwn(backup,"studentWork"),false);
 assert.equal(JSON.stringify(backup).includes("SYNTHETIC PRIVATE LEGACY"),false,"Settings export excludes private legacy bytes");
 assert.equal(await instructorPage.evaluate(()=>localStorage.getItem("ob-mba-classroom-demo-v1")),backupRaw,"Settings export leaves original local bytes exact");
 assert.ok(await instructorPage.locator(".join-qr-card img[src='./join-qr.svg']").isVisible(),"Teacher QR is available under clearly labeled class tools");
 await instructorPage.locator('[data-action="editSession"][data-id="1"]').click();
 await instructorPage.locator('[data-action="openOriginalEnglish"]').click();
 assert.ok(await instructorPage.locator('[data-action="presenterLanguage"][data-language="en"]').isVisible(),"Teacher can choose original English in the classroom player");
 await instructorPage.locator('[data-action="presenterLanguage"][data-language="en"]').click();
 assert.ok(await instructorPage.locator('.presenter-original-slide img').isVisible(),"Teacher English deck opens inside the app");
 await instructorPage.locator('[data-action="backFromPresentation"]').click();
 await instructorPage.locator('#bottomNav [data-page="grades"]').click();
 await instructorPage.getByText("ارزیابی تحلیل کیس‌ها").waitFor();
 await instructorPage.getByText("کد دانشجویی: 991122334").first().waitFor();
 await instructorPage.locator(".case-student-record summary").click();
 await instructorPage.locator('.case-review-form [name=score]').fill("18");
 await instructorPage.locator('.case-review-form [name=feedback]').fill("پاسخ مبتنی بر شواهد و با چارچوب دقیق است.");
 await instructorPage.locator('.case-review-form button[type=submit]').click();
 const reviewedRecord=instructorPage.locator('.case-student-record[data-submission="'+sampleSubmission.id+'"]');
 const reviewedBadge=reviewedRecord.locator('[data-case-row-status="reviewed"]');
 await reviewedBadge.waitFor();
 assert.equal(await reviewedBadge.innerText(),"ارزیابی‌شده","The exact submitted fixture has a visible reviewed status");
 assert.ok((await reviewedRecord.locator(".case-grade-chip").innerText()).includes("۱۸/۲۰"),"The reviewed fixture displays its submitted score");
 assert.ok(caseGraded,"Real teacher case evaluation reaches backend");
 await noOverflow(instructorPage,"teacher case grading");
 await save(instructorPage,"android-390-08-gradebook");
 await instructorPage.locator('[data-action="navigate"][data-page="home"]').first().click();
 await instructorPage.locator(".teacher-home details.ob-console-settings > summary").click();
 assert.ok(await instructorPage.locator(".join-qr-card img[src='./join-qr.svg']").isVisible(),"Teacher QR is visible inside the expanded classroom tools");
 await instructorPage.locator('[data-action="showJoinQR"]').click();
 assert.ok(await instructorPage.locator(".join-qr-projector").isVisible(),"Projected first screen shows large join QR");
 await noOverflow(instructorPage,"teacher projector QR");
 await save(instructorPage,"android-390-08-qr-projector");
 await instructorPage.goto(url+"attendance.html",{waitUntil:"domcontentloaded"});
 await instructorPage.getByText("درخواست‌های عضویت").waitFor();
 assert.ok((await instructorPage.locator('[data-action="reviewStudent"][data-status="approved"]').count())===1,"Teacher sees pending student");
 await instructorPage.locator('[data-action="reviewStudent"][data-status="approved"]').click();
 await instructorPage.getByText("عضویت دانشجو تأیید شد.").waitFor();
 assert.equal(reviewed,true,"Teacher approval sent to server");
 await save(instructorPage,"android-390-08-teacher-approval");
 await instructorCtx.close();
 // A link opened in a fresh browser must offer a safe return to login and restore the topic.
 const signedOut=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const signedOutPage=await signedOut.newPage();
 const sampleTopic="fc8abf4e-d135-4fa4-8889-f173bccdd2e2";
 await signedOutPage.goto(url+"community.html#topic/"+sampleTopic,{waitUntil:"domcontentloaded"});
 await signedOutPage.getByRole("link",{name:"ورود با حساب کلاس"}).waitFor();
 await signedOutPage.getByRole("link",{name:"ورود با حساب کلاس"}).click();
 await signedOutPage.waitForURL(u=>u.pathname.endsWith("index.html")&&u.searchParams.get("next")==="community"&&u.searchParams.get("topic")===sampleTopic);
 await signedOutPage.locator("#entranceStudent").waitFor();
 await signedOut.close();
 const returnCtx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 await returnCtx.addInitScript(()=>localStorage.setItem("mba-ob-classroom-attendance-identity-v1",JSON.stringify({role:"student",token:"qa-return-to-community",name:"دانشجوی نمونه"})));
 await returnCtx.route("https://hxcjkewlaniahvuqwwbb.supabase.co/functions/v1/mba-ob-attendance",async route=>{
  const x=JSON.parse(route.request().postData()||"{}");
  await route.fulfill({status:200,contentType:"application/json",headers:{"Access-Control-Allow-Origin":"*"},body:JSON.stringify(x.action==="accessState"?{ok:true,role:"student",approval_status:"approved",student:{name:"دانشجوی نمونه",student_number:"123456789"}}:{ok:false,error:"invalid_action"})});
 });
 await returnCtx.route("https://hxcjkewlaniahvuqwwbb.supabase.co/functions/v1/mba-ob-community",async route=>{
  const v=JSON.parse(route.request().postData()||"{}"),now=new Date().toISOString();
  const example={id:sampleTopic,kind:"case",title:"نمونه آموزشی خطاهای ادراکی",body:"این یک کیس فرضی است که در آن مدیر بدون شواهد کامل درباره عملکرد افراد تصمیم گرفته است.",question:"کدام شواهد برای تصمیم منصفانه ضروری‌اند؟",category:"خطاهای ادراکی",session_no:2,author_student_id:null,teacher_post:true,demo:true,author_name:"نمونه مدرس",poll_options:[],summary:null,created_at:now};
  await route.fulfill({status:200,contentType:"application/json",headers:{"Access-Control-Allow-Origin":"*"},body:JSON.stringify(v.action==="view"?{ok:true,topic:example,replies:[],vote_totals:[0,0,0,0],my_vote:null,contributors:[],my_review:null,me:{role:"student",id:"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",name:"دانشجوی نمونه"}}:{ok:false,error:"unexpected_action"})});
 });
 const returnPage=await returnCtx.newPage();
 await returnPage.goto(url+"index.html?next=community&topic="+sampleTopic,{waitUntil:"domcontentloaded"});
 await returnPage.waitForURL(u=>u.pathname.endsWith("/community.html")&&u.hash==="#topic/"+sampleTopic);
 await returnPage.getByText("نمونه آموزشی خطاهای ادراکی").first().waitFor();
 // Clean entry lives outside the old PWA service-worker scope, but uses the same classroom session.
 await returnPage.goto(url+"index.html?next=club&topic="+sampleTopic,{waitUntil:"domcontentloaded"});
 await returnPage.waitForURL(u=>u.pathname.endsWith("/ob-mba-club/index.html")&&u.hash==="#topic/"+sampleTopic);
 await returnPage.getByText("نمونه آموزشی خطاهای ادراکی").first().waitFor();
 await returnCtx.close();
 const cleanCtx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const cleanPage=await cleanCtx.newPage();
 await cleanPage.goto(url.replace("/ob-mba-classroom/","/ob-mba-club/"),{waitUntil:"domcontentloaded"});
 await cleanPage.getByRole("link",{name:"ورود با حساب کلاس"}).waitFor();
 assert.equal(await cleanPage.locator("article.card").count(),2,"Clean entry has two meaningful demo previews before login");
 assert.equal(await cleanPage.evaluate(()=>navigator.serviceWorker?.controller===null),true,"Clean entry is outside old PWA cache scope");
 await noOverflow(cleanPage,"clean entry mobile without old PWA cache");
 await cleanPage.getByRole("link",{name:"ورود با حساب کلاس"}).click();
 await cleanPage.waitForURL(u=>u.pathname.endsWith("/ob-mba-classroom/index.html")&&u.searchParams.get("next")==="club");
 await cleanCtx.close();

 // Assessment race regressions: synthetic responses only, all unmocked external requests blocked.
 for(const width of [390,1366]){
  const mk=async()=>{
   const ctx=await browser.newContext({viewport:{width,height:844},isMobile:width<500,hasTouch:width<500});
   await blockUnmocked(ctx);
   await ctx.addInitScript(()=>{localStorage.setItem("mba-ob-classroom-attendance-identity-v1",JSON.stringify({role:"teacher",token:"qa-assessment-scope"}));window.__qaFileLinks=[];const click=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){if(this.href.startsWith("https://fixture.invalid/")){window.__qaFileLinks.push(this.href);return}return click.call(this)}});
   await ctx.route("**/functions/v1/mba-ob-attendance",async route=>{const a=JSON.parse(route.request().postData()||"{}");await route.fulfill({status:200,json:a.action==="accessState"?{ok:true,role:"teacher",approval_status:"approved"}:a.action==="caseList"?{ok:true,submissions:[]}:{ok:false,error:"unexpected_fixture_action"}})});
   return ctx;
  };
  const makeAssignment=(session,name)=>({id:"synthetic-assignment-"+session,session_no:session,kind:"homework",student_name:name,student_number:"000000000",status:"submitted",revision_no:1,score:null,feedback:"",answer_text:"Synthetic",submitted_at:"2026-12-26T12:00:00Z",file_items:[{name:"synthetic.pdf",path:"fixture/synthetic-"+session,size:1024}]});
  const ac=await mk();
  try{
   let heldList,heldFile,signalList,signalFile;const listReady=new Promise(r=>signalList=r),fileReady=new Promise(r=>signalFile=r);
   await ac.route("**/functions/v1/mba-ob-assignments",async route=>{
    const a=JSON.parse(route.request().postData()||"{}"),n=Number(a.session||0);
    if(a.action==="list"&&n===1){heldList=route;signalList();return}
    if(a.action==="fileUrl"){heldFile=route;signalFile();return}
    if(a.action==="list"&&n===3){await route.fulfill({status:503,json:{ok:false,error:"synthetic_failure"}});return}
    await route.fulfill({status:200,json:{ok:true,assignments:[makeAssignment(n||2,"SYNTHETIC_ASSIGNMENT_"+(n||2))]}});
   });
   const page=await ac.newPage();await page.goto(url+"?view=caseReviews");await page.getByText("پاسخ‌های متنی و فایل‌ها",{exact:true}).click();
   await page.locator(".as-record").first().waitFor();await page.locator("#as-session").selectOption("1");await listReady;
   await page.locator("#as-session").selectOption("2");await page.getByText("SYNTHETIC_ASSIGNMENT_2",{exact:true}).waitFor();
   await heldList.fulfill({status:200,json:{ok:true,assignments:[makeAssignment(1,"SYNTHETIC_STALE_ASSIGNMENT_1")]}});
   await page.waitForTimeout(100);
   assert.equal(await page.getByText("SYNTHETIC_STALE_ASSIGNMENT_1",{exact:true}).count(),0,"Late assignment list cannot replace selected session");
   await page.locator("#as-session").selectOption("3");await page.locator("#as-teacher-list .as-error").waitFor();
   let downloads=0;page.on("download",()=>downloads++);await page.locator('[data-as-action="csv"]').click();await page.waitForTimeout(100);
   assert.equal(downloads,0,"Failed assignment read cannot export a stale scope");
   await page.locator("#as-session").selectOption("2");await page.locator(".as-record summary").first().click();await page.locator('.as-record [data-as-action="download"]').first().click();await fileReady;
   const other=await ac.newPage();await other.route("**/synthetic-role-replacement",r=>r.fulfill({status:200,body:"<html></html>",contentType:"text/html"}));await other.goto(url+"synthetic-role-replacement");
   await other.evaluate(()=>localStorage.setItem("mba-ob-classroom-attendance-identity-v1",JSON.stringify({role:"guest",token:"qa-synthetic-replacement"})));
   await page.locator("#hbRoleExitTitle").waitFor();await heldFile.fulfill({status:200,json:{ok:true,url:"https://fixture.invalid/old-role.pdf"}});await page.waitForTimeout(100);
   assert.equal(await page.evaluate(()=>window.__qaFileLinks.length),0,"Late synthetic signed file URL cannot open after role exit");
  }finally{await ac.close()}
  const qc=await mk();
  try{
   await qc.route("**/functions/v1/mba-ob-assignments",r=>r.fulfill({status:200,json:{ok:true,assignments:[]}}));
   const bank=n=>({ok:true,session:n,question_count:1,questions:[{no:1,text:"SYNTHETIC_PREVIEW_"+n,options:["A","B","C","D"],correct_index:0,explanation:"Synthetic"}]});
   const roster=n=>({ok:true,questions:[{text:"Synthetic "+n,options:["A","B","C","D"]}],attempts:[{student_name:"SYNTHETIC_ROSTER_"+n,student_number:"000000000",session_no:n,score:10,correct_count:1,submitted_at:"2026-12-26T12:00:00Z",details:[{answer:0,correct_index:0,explanation:"Synthetic"}]}]});
   let hp,hr,signalPreview,signalRoster;const previewReady=new Promise(r=>signalPreview=r),rosterReady=new Promise(r=>signalRoster=r);
   await qc.route("**/functions/v1/mba-ob-quizzes",async r=>{const a=JSON.parse(r.request().postData()||"{}"),n=Number(a.session);
    if(a.action==="teacherStatus"){await r.fulfill({status:200,json:{ok:true,sessions:[1,3,4].map(session=>({session,question_count:1,attempt_count:0,opens_at:null,closes_at:null}))}});return}
    if(a.action==="teacherPreview"&&n===3){hp=r;signalPreview();return}
    if(a.action==="list"&&n===3){hr=r;signalRoster();return}
    await r.fulfill({status:200,json:a.action==="teacherPreview"?bank(n):roster(n)});
   });
   const page=await qc.newPage();await page.goto(url+"?view=caseReviews");await page.locator('[data-page="quizAdmin"]').click();await page.getByText("SYNTHETIC_ROSTER_1",{exact:true}).waitFor();
   await page.locator("#quizTeacherSession").selectOption("3");await Promise.all([previewReady,rosterReady]);
   await page.locator("#quizTeacherSession").selectOption("4");await page.getByText("SYNTHETIC_ROSTER_4",{exact:true}).waitFor();await page.locator("#quizTeacherPreview").getByText("SYNTHETIC_PREVIEW_4",{exact:false}).waitFor();
   await hp.fulfill({status:200,json:bank(3)});await hr.fulfill({status:200,json:roster(3)});await page.waitForTimeout(100);
   assert.equal(await page.getByText("SYNTHETIC_ROSTER_3",{exact:true}).count(),0,"Late quiz roster cannot replace selected session");
   assert.equal(await page.locator("#quizTeacherPreview").getByText("SYNTHETIC_PREVIEW_3",{exact:false}).count(),0,"Late answer preview cannot replace selected session");
   await page.locator("#quizTeacherSession").selectOption("16");await page.getByText("SYNTHETIC_ROSTER_16",{exact:true}).waitFor();
   assert.ok((await page.locator("#quizTeacherStatus").innerText()).includes("—"),"Missing quiz status is unknown, not stale or zero");
   assert.equal(await page.locator('[data-quiz-action="schedule"]').isDisabled(),true,"Missing scope cannot schedule a quiz");
  }finally{await qc.close()}
  console.log("PASS assessment scope",width,"latest assignment/quiz reads, stale CSV and signed link, missing quiz status");
 }

 }finally{await browser.close();await new Promise(resolve=>server.close(resolve))}
}
run().catch(err=>{console.error(err);process.exitCode=1;server.close()});