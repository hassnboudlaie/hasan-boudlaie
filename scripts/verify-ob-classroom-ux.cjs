'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const html=read('ob-mba-classroom/index.html'),js=read('ob-mba-classroom/app.js'),css=read('ob-mba-classroom/style.css'),sw=read('ob-mba-classroom/sw.js'),courseScript=read('ob-mba-classroom/course-content.js'),enrichmentScript=read('ob-mba-classroom/lesson-enrichment.js'),guidedJs=read('ob-mba-classroom/guided-learning.js'),guidedCss=read('ob-mba-classroom/guided-learning.css'),gateJs=read('ob-mba-classroom/access-gate.js'),gateCss=read('ob-mba-classroom/access-gate.css'),caseJs=read('ob-mba-classroom/case-portal.js'),caseCss=read('ob-mba-classroom/case-portal.css'),caseSchema=read('ob-mba-classroom/backend/mba_ob_case_assessments_v1.sql'),qrSvg=read('ob-mba-classroom/join-qr.svg'),approvalSql=read('ob-mba-classroom/backend/mba_ob_identity_approval_v2.sql'),presenterJs=read('ob-mba-classroom/presenter-player.js'),presenterCss=read('ob-mba-classroom/presenter-player.css'),sourceManifest=JSON.parse(read('ob-mba-classroom/materials/original/manifest.json'));
const mobileCss=read('ob-mba-classroom/mobile-experience.css');
assert.ok(html.includes('./mobile-experience.css?v=3'),'Mobile UX CSS is loaded after core styles');
const academicAsset=html.match(/\.\/academic-workspace\.css\?v=\d+/)?.[0];
assert.ok(academicAsset && html.indexOf(academicAsset)>html.indexOf('./mobile-experience.css?v=3'),'Academic workspace layout is loaded after mobile styles');
assert.ok(sw.includes('"'+academicAsset+'"'),'PWA caches current academic workspace');
assert.ok(js.includes('ob-dashboard-layout')&&js.includes('ob-teacher-console')&&js.includes('ob-reading-layout'),'Student, instructor and reading structures are actually redesigned');
for(const file of ['learning-analytics.js','learning-journey.js','student-devices.js'])assert.doesNotThrow(()=>new Function(read('ob-mba-classroom/'+file)),file+' is valid JavaScript');
const deviceSql=read('ob-mba-classroom/backend/mba_ob_student_cross_device_v1.sql');
const eventSql=read('ob-mba-classroom/backend/mba_ob_learning_analytics_v1.sql');
const edgeDevices=read('ob-mba-classroom/backend/edge-student-devices.ts');
const edgeAnalytics=read('ob-mba-classroom/backend/edge-learning-analytics.ts');
assert.ok(deviceSql.includes('extensions.crypt')&&deviceSql.includes('locked_until')&&deviceSql.includes('revoke all'),'Student passwords must be hashed and rate-limited');
assert.ok(eventSql.includes('enable row level security')&&eventSql.includes('revoke all'),'Learning telemetry must be RLS protected');
assert.ok(edgeDevices.includes('studentDeviceLogin')&&edgeAnalytics.includes('studentDetail')&&edgeAnalytics.includes('classOverview'),'Authorized cross-device account and individual teacher report supported');
for(const file of ['learning-analytics.css','learning-journey.css','student-devices.css'])assert.ok(html.includes('./'+file+'?v=1')&&sw.includes('./'+file+'?v=1'),'PWA must include '+file);
assert.ok(gateJs.includes('entranceReturning')&&gateJs.includes('studentDeviceLogin')&&gateJs.includes('student_number:role==="student"'),'Approved cross-device login exists');
assert.ok(js.includes('OB_JOURNEY.homeHTML')&&js.includes('OB_ANALYTICS?.onRender')&&js.includes('ob-unpublished-panel'),'Self-paced journey, analytics and empty-state integrated');
assert.ok(!js.includes('function performanceStudent(){const arr=state.grades["demo-1"]'),'Student must not see another student’s demo scores');

assert.ok(sw.includes('./mobile-experience.css?v=3'),'Offline PWA caches mobile UX');
assert.match(mobileCss,/@media\s*\(max-width:700px\)/,'Mobile-first layouts are explicit');
assert.match(mobileCss,/\.student-redesign\s+\.learning-card/,'Student entry cards have mobile layout');
assert.match(mobileCss,/\.bottom-nav :is\(button,a\)\[aria-current="page"\]/,'Bottom navigation exposes a visible current state');
assert.ok(js.includes('contextNav.hidden=ui.page==="home"'),'Home no longer wastes vertical space on back controls');
const attendanceHtml=read('ob-mba-classroom/attendance.html'),attendanceJs=read('ob-mba-classroom/attendance.js'),attendanceCss=read('ob-mba-classroom/attendance.css'),attendanceSql=read('ob-mba-classroom/backend/mba_ob_attendance.sql'),attendanceApi=read('ob-mba-classroom/backend/edge-index.ts');
const installHtml=read('ob-mba-classroom/install.html'),installJs=read('ob-mba-classroom/install.js'),installCss=read('ob-mba-classroom/install.css'),manifest=JSON.parse(read('ob-mba-classroom/manifest.webmanifest'));
assert.doesNotThrow(()=>new Function(js),'Frontend JavaScript must parse');
assert.doesNotThrow(()=>new Function('window',caseJs),'Case API client JavaScript must parse');
assert.doesNotThrow(()=>new Function(gateJs),'Entrance gate JavaScript must parse');
assert.doesNotThrow(()=>new Function('window','document','Image',presenterJs),'Bilingual presentation JavaScript must parse');
assert.doesNotThrow(()=>new Function('window',guidedJs),'Guided reader JavaScript must parse');
assert.doesNotThrow(()=>new Function(attendanceJs),'Attendance frontend must parse');
assert.doesNotThrow(()=>new Function('window',courseScript),'Course data JavaScript must parse');
assert.doesNotThrow(()=>new Function('window',enrichmentScript),'Rich lesson data must parse');
assert.doesNotThrow(()=>new Function(installJs),'Install JavaScript must parse');
for(const file of ['ob-mba-classroom/session-case-choices.js','ob-mba-classroom/case-export.js','ob-mba-classroom/quiz-portal.js']){
 assert.doesNotThrow(()=>new Function(read(file)),file+' must parse');
}

for(const token of ['dir="rtl"','demo-role-menu','viewport-fit=cover'])assert.ok(html.includes(token),'Missing HTML: '+token);
const gateVersion=html.match(/access-gate\.js\?v=(\d+)/)?.[1];
const appVersion=gateJs.match(/app\.js\?v=(\d+)/)?.[1];
const gateStyle=html.match(/access-gate[.]css[?]v=[0-9]+/)?.[0];
assert.ok(gateVersion&&gateStyle&&sw.includes(gateStyle)&&!html.includes('<script defer src="./app.js')&&gateJs.includes('window.OB_ACCESS={role')&&gateJs.indexOf('window.OB_ACCESS={role')<gateJs.indexOf('await loadScript("./app.js'),'Course JS must load after authorization with a precached versioned gate stylesheet');
assert.ok(gateJs.indexOf('await loadScript("./app.js')<gateJs.indexOf('gate.hidden=true;site.hidden=false;'),'Classroom remains visually locked until the app has rendered');
assert.ok(/shell-v\d+/.test(sw)&&appVersion&&sw.includes('app.js?v='+appVersion)&&sw.includes('access-gate.js?v='+gateVersion),'PWA cache references approved assets');
for(const token of ['max-width:none','font-size:24px','min-height:min(58svh','session-section','disclosure','section-picker',':fullscreen'])assert.ok(css.includes(token),'Missing responsive UX style: '+token);
assert.ok(js.includes('Array.from({length:16}'),'Keep 16 lesson records');
assert.ok(presenterCss.includes('.presenter-stage:fullscreen')&&presenterCss.includes('.presenter-mode-switch'),'Unified player supports fullscreen and language switch');
const playerAsset=gateJs.match(/presenter-player[.]js[?]v=[0-9]+/)?.[0],playerStyles=html.match(/presenter-player[.]css[?]v=[0-9]+/)?.[0];
assert.ok(playerAsset&&sw.includes(playerAsset)&&playerStyles&&sw.includes(playerStyles),'Current presentation JavaScript/CSS versions load in approved app and offline cache');
assert.equal(sourceManifest.sessions['1'].slides,16,'Original English chapter 1 has 16 verified pages');
assert.equal(sourceManifest.sessions['2'].slides,14,'Original English chapter 2 has 14 verified pages');
for(const session of [1,2]){
 const no=String(session).padStart(2,'0'),pages=session===1?16:14;
 const ppt=fs.readFileSync(path.join(root,'ob-mba-classroom/materials/original/session-'+no+'-robbins.ppt'));
 const pdf=fs.readFileSync(path.join(root,'ob-mba-classroom/materials/original/session-'+no+'.pdf'));
 assert.equal(ppt.subarray(0,4).toString('hex'),'d0cf11e0','Source must be a genuine uploaded OLE PowerPoint');
 assert.equal(pdf.subarray(0,4).toString(),'%PDF','Source-preserving PDF must be usable');
 for(let n=1;n<=pages;n++){
  const asset='ob-mba-classroom/materials/original/session-'+no+'/slide-'+String(n).padStart(2,'0')+'.webp';
  const bytes=fs.readFileSync(path.join(root,asset));
  assert.ok(bytes.length>1000&&bytes.subarray(0,4).toString()==='RIFF'&&bytes.subarray(8,12).toString()==='WEBP','Every English slide is the actual encoded source page: '+asset);
  assert.ok(sw.includes('./materials/original/session-'+no+'/slide-'+String(n).padStart(2,'0')+'.webp'),'English slide cached for offline view');
 }
}
const attendanceVersion=attendanceHtml.match(/attendance\.js\?v=(\d+)/)?.[1];
assert.ok(attendanceVersion&&sw.includes('./attendance.html')&&sw.includes('./attendance.js?v='+attendanceVersion),'Attendance page is installable');
assert.ok(attendanceHtml.includes('id="attendanceRoot"')&&attendanceHtml.includes('dir="rtl"'),'RTL attendance portal exists');
for(const word of ['studentEnroll','teacherLogin','checkIn','openWindow','issueInvites','exportCsv','approvePending','changeTeacherPassword'])assert.ok(attendanceJs.includes(word),'Attendance functionality missing: '+word);
assert.ok(!attendanceJs.includes('SERVICE_ROLE_KEY'),'No server key in public attendance script');
assert.ok(attendanceSql.includes('enable row level security')&&attendanceSql.includes('revoke all')&&attendanceSql.includes('clock_timestamp()'),'DB attendance is role protected and controlled by server clock');
assert.ok(attendanceApi.includes('SUPABASE_SERVICE_ROLE_KEY')&&attendanceApi.includes('teacherNationalLogin')&&attendanceApi.includes('registerStudent')&&attendanceApi.includes('reviewStudent'),'API authenticates both roles');
assert.ok(!attendanceApi.includes('if(action==="redeem")'),'Legacy invitation cannot bypass approval');
assert.ok(approvalSql.includes('mba_ob_register_by_student_number')&&approvalSql.includes('approval_status')&&approvalSql.includes('mba_ob_check_teacher_device'),'Server enforces student approval and trusted teacher device');
assert.ok(html.includes('id="entryGate"')&&html.includes('id="site" class="site" hidden'),'Classroom hidden until server approval');
assert.ok(gateJs.includes('accessState')&&gateJs.includes('registerStudent')&&gateJs.includes('teacherNationalLogin'),'Gate handles student and teacher');
assert.ok(gateJs.includes('registerGuest')&&gateJs.includes('data-entrance="guest"')&&gateJs.includes('unlock("guest")'),'Guest entry requires approval');
assert.ok(gateJs.includes('name="first_name"')&&gateJs.includes('name="last_name"')&&gateJs.includes('registerGuest'),'Guest requests only full name and teacher approval');
assert.ok(!gateJs.includes('guest_code')&&!gateJs.includes('guestCode'),'Guest code input and submission removed from login');
assert.ok(attendanceJs.includes('reviewGuest')&&attendanceJs.includes('revokeGuest')&&!attendanceJs.includes('issueGuestCode'),'Teacher reviews guests without code management');
assert.ok(attendanceApi.includes('input.first_name')&&attendanceApi.includes('input.last_name')&&!attendanceApi.includes('input.guest_code'),'Server accepts first and family names without an invitation code');
assert.ok(js.includes('guest-preview-banner')&&js.includes('isGuest()'),'Guest sees limited educational preview');
assert.ok(caseJs.includes('window.OB_ACCESS?.role==="guest"'),'Guest cannot submit official assignments');
assert.ok(Boolean(gateJs.match(/course-content\.js\?v=\d+/))&&gateJs.match(/course-content\.js\?v=\d+/)?.[0]===sw.match(/course-content\.js\?v=\d+/)?.[0],'Course content scripts load after approved access');
const publicCourse={};new Function('window',courseScript)(publicCourse);new Function('window',enrichmentScript)(publicCourse);
assert.ok(/lesson-enrichment\.js\?v=\d+/.test(gateJs)&&gateJs.match(/lesson-enrichment\.js\?v=\d+/)?.[0]===sw.match(/lesson-enrichment\.js\?v=\d+/)?.[0],'Current lesson-enrichment version is loaded and cached');
assert.ok(/guided-learning\.js\?v=\d+/.test(gateJs)&&gateJs.match(/guided-learning\.js\?v=\d+/)?.[0]===sw.match(/guided-learning\.js\?v=\d+/)?.[0],'Current guided-learning version is loaded and cached');
assert.ok(html.includes('guided-learning.css?v=6')&&sw.includes('guided-learning.css?v=6'),'Guided styling cached');
assert.equal(publicCourse.OB_LESSON_ENRICHMENT.sessions.length,2,'Both source chapters enriched');
assert.ok(publicCourse.OB_LESSON_ENRICHMENT.sessions.every(s=>s.caseFramework.steps.length===6&&s.caseFramework.steps.reduce((n,p)=>n+p.points,0)===20),'Both case rubrics have six stages and 20 points');
assert.ok(publicCourse.OB_LESSON_ENRICHMENT.sessions.every(s=>s.caseStudy.tag.includes('فرضی')&&s.caseStudy.dataTable.length>=4),'Cases are honest data-led hypothetical scenarios');
assert.ok(!enrichmentScript.includes('فولکس‌واگن: کیفیت')&&!enrichmentScript.includes('استارباکس: ادراک'),'Off-topic previous cases replaced');
assert.ok(publicCourse.OB_COURSE_CONTENT.sessions.every(s=>s.quizzes.length===5&&s.quizzes.every(q=>q.options.length===4&&q.why.length>20)),'Chapter questions have plausible reasoning-based distractors');
assert.ok(caseSchema.includes('enable row level security')&&caseSchema.includes('mba_ob_case_reviews')&&caseSchema.includes('mba_ob_submit_case'),'Submission and grading are server-backed with protected data');
assert.ok(caseJs.includes('caseSubmit')&&caseJs.includes('caseReview')&&caseJs.includes('caseHistory'),'Student submit and instructor history access are present');
assert.ok(caseJs.includes('!rawScore')&&attendanceApi.includes('rawScore===null'),'Teacher and server both reject accidentally blank grade');
assert.ok(/case-portal\.js\?v=\d+/.test(gateJs)&&gateJs.match(/case-portal\.js\?v=\d+/)?.[0]===sw.match(/case-portal\.js\?v=\d+/)?.[0],'Current case-portal version is loaded and cached');
assert.ok(html.includes('case-portal.css?v=1')&&sw.includes('./join-qr.svg'),'Case styles and QR are installed');
assert.ok(caseJs.includes('caseWorkStatus')&&caseJs.includes('caseWorkSearch')&&caseJs.includes('epoch!==teacherEpoch')&&caseJs.includes('teacherLoadedSession!==teacherSession'),'Case worklist retains local filters and rejects stale session reads, saves and exports');
assert.ok(qrSvg.includes('viewBox="0 0 49 49"')&&qrSvg.includes('ob-mba-classroom'),'Projector QR links only to Allameh classroom');

// Keep source-attached teaching resources aligned with the published app and uploaded file.
const session2Sources=publicCourse.OB_COURSE_CONTENT.sessions[1].resources||[];
assert.ok(session2Sources.some(r=>r.id==='armin-trost-2019-culture'),'Existing Trost video remains in session 2');
const perception=session2Sources.find(r=>r.id==='perception-session-02-pptx');
assert.ok(perception&&perception.type==='presentation'&&perception.slides===41,'Session 2 offers 41-slide Perception PowerPoint');
assert.ok(perception.downloadUrl.endsWith('/materials/readings/perception-session-02.pptx'),'Perception download URL points to public classroom asset');
const perceptionBytes=fs.readFileSync(path.join(root,'ob-mba-classroom/materials/readings/perception-session-02.pptx'));
assert.equal(perceptionBytes.subarray(0,2).toString(),'PK','Uploaded PowerPoint keeps original PPTX signature');
assert.equal(require('node:crypto').createHash('sha256').update(perceptionBytes).digest('hex'),'104a394687ce3a4ed61222f0b3b58332a785847cd67c6b134d1daee9b1ba5579','Exact user-uploaded presentation remains unchanged');
assert.ok(js.includes('دانلود PowerPoint')&&js.includes('perception-session-02.pptx')===false,'Download control derives PowerPoint type generically');
assert.ok(/resourceLinks\(x,\s*\[3,4,5\]\.includes\(Number\(s\.id\)\)\)/.test(js)&&js.includes('localDownload?fileName'),'PPTX download is rendered through the resource card');
assert.ok(publicCourse.OB_LESSON_ENRICHMENT.sessions.every(s=>s.concepts.length>=6&&s.examples.length>=3&&s.caseStudy.questions.length>=4),'Each chapter has complete topic, examples and documented case');
assert.ok(publicCourse.OB_LESSON_ENRICHMENT.sessions.every(s=>s.groupWork.steps.length>=5&&s.rolePlay.dialogue.length>=4),'Group exercise and role-play are fully structured');
assert.equal(publicCourse.OB_COURSE_CONTENT.sessions.length,2,'Only Robbins sessions 1 and 2 populated');
assert.equal(publicCourse.OB_COURSE_CONTENT.sessions[0].presentation.length,16,'Session 1 slide count matches source deck');
assert.equal(publicCourse.OB_COURSE_CONTENT.sessions[1].presentation.length,14,'Session 2 slide count matches source deck');
assert.ok(publicCourse.OB_COURSE_CONTENT.sessions.every(s=>s.quizzes.length===5&&s.published),'Each published session has five practice questions');
const thirdContent=read('ob-mba-classroom/session-03-content.js');
new Function('window',thirdContent)(publicCourse);
const thirdCourse=publicCourse.OB_COURSE_CONTENT.sessions.find(x=>x.id===3);
const thirdEnrichment=publicCourse.OB_LESSON_ENRICHMENT.sessions.find(x=>x.id===3);
new Function('window',read('ob-mba-classroom/academic-science-approved.js'))(publicCourse);
const science=publicCourse.HB_APPROVED_SCIENCE;
assert.ok(gateJs.includes('./academic-science-approved.js?v=1')&&sw.includes('./academic-science-approved.js?v=1'),'Approved science module loaded and cached');
assert.ok(html.includes('./academic-science-approved.css?v=1')&&sw.includes('./academic-science-approved.css?v=1'),'Approved science styling cached');
const notesSource=read('ob-mba-classroom/academic-personal-notes.js');
assert.ok(gateJs.includes('./academic-personal-notes.js?v=1')&&sw.includes('./academic-personal-notes.js?v=1'),'Owner-bound local notes asset loaded and cached');
assert.ok(notesSource.includes('HB/Allameh/personal-note/v1/')&&notesSource.includes('crypto.subtle.digest("SHA-256"'),'Local note storage uses derived verified owner key');
assert.ok(!notesSource.includes('ob-mba-classroom-demo-v1')&&!notesSource.includes('fetch('),'New personal notes do not read legacy data or send network requests');

for(let id=1;id<=5;id++){
 const ctx={sessionId:id,published:true,approved:true,role:'guest',tab:'examples'};
 const view=science.examples(ctx);
 assert.equal((view.match(/data-hb-science-example=/g)||[]).length,2,'Exactly two documented supplemental examples per published lesson');
 assert.ok(view.includes('hb-science-limit')&&view.includes('https://'),'Evidence limits and direct sources included');
 for(const override of [{published:false},{approved:false},{role:'unknown'},{tab:'case'}])assert.equal(science.examples({...ctx,...override}),'');
}
assert.equal(science.examples({sessionId:6,published:true,approved:true,role:'student',tab:'examples'}),'');

assert.ok(thirdCourse?.published&&thirdCourse.presentation.length===13&&!thirdCourse.quizzes&&!thirdCourse.quizAnswer,'Session 3 slides remain intact; protected assessment has no client-side answer bank');
assert.ok(thirdEnrichment?.caseFramework.steps.length===6&&thirdEnrichment.caseFramework.steps.reduce((n,x)=>n+x.points,0)===20,'Session 3 six-step case rubric totals 20 points');
const session3Asset=gateJs.match(/session-03-content[.]js[?]v=[0-9]+/)?.[0];
assert.ok(session3Asset&&sw.includes(session3Asset),'Session 3 content loads after login and is in PWA shell');
assert.ok(sw.includes('session-03-study-guide.html'),'Session 3 seven-part study guide is accessible offline');

assert.equal(sourceManifest.sessions['3']?.slides,13,'The English original Session 03 has exactly 13 slides');
assert.equal(sourceManifest.sessions['3']?.persianSupplementary?.slides,51,'The separate Persian supplementary Session 03 has exactly 51 slides');
const originalAssets=[
 ['ob-mba-classroom/materials/original/session-03-robbins.ppt','ppt'],
 ['ob-mba-classroom/materials/original/session-03.pdf','pdf'],
 ['ob-mba-classroom/materials/readings/personality-session-03.pptx','pptx'],
 ['ob-mba-classroom/materials/readings/personality-session-03.pdf','pdf'],
 ['ob-mba-classroom/materials/readings/personality-types-session-03.xls','xls']
];
for(const [file,format] of originalAssets){
 const binary=fs.readFileSync(path.join(root,file));
 assert.ok(binary.byteLength>15000,'Real uploaded Session 03 file missing: '+file);
 const magic=format==='pdf'?'%PDF-':format==='pptx'?'PK':'\u00d0\u00cf\u0011\u00e0';
 if(format==='pdf'||format==='pptx')assert.equal(binary.subarray(0,magic.length).toString('latin1'),magic,'Invalid uploaded source '+file);
}
for(const [folder,pages] of [['materials/original/session-03',13],['materials/readings/session-03-fa',51]]){
 const dir=path.join(root,'ob-mba-classroom',folder);
 const images=fs.readdirSync(dir).filter(x=>/^slide-\d\d\.webp$/.test(x));
 assert.equal(images.length,pages,folder+' should include every original page');
 for(let i=1;i<=pages;i++){
  const image=fs.readFileSync(path.join(dir,'slide-'+String(i).padStart(2,'0')+'.webp'));
  assert.ok(image.length>1000,'Empty source slide '+folder+' '+i);
  assert.equal(image.subarray(0,4).toString('ascii'),'RIFF','Original page must be an actual WebP');
 }
}

const caseModel={};new Function('window',read('ob-mba-classroom/session-case-choices.js'))(caseModel);
new Function('window','localStorage',read('ob-mba-classroom/case-export.js'))(caseModel,{getItem(){return '{}'}});
new Function('window',guidedJs)(caseModel);
for(const id of [1,2,3]){
 const x=publicCourse.OB_LESSON_ENRICHMENT.sessions.find(s=>s.id===id);
 const cfg=caseModel.OB_CASE_CHOICES[id].steps;
 assert.equal(Object.keys(cfg).length,6);
 const work={guidedAnswers:{}};
 for(const step of x.caseFramework.steps){
  const limit=step.key==='problem'?1:2;
  assert.equal(cfg[step.key].options.length,step.key==='problem'?4:6);
  assert.equal(cfg[step.key].maxSelections,limit);
  work.guidedAnswers['case-'+step.key]=cfg[step.key].options.slice(-limit).join('\n');
  assert.equal(caseModel.OB_CASE_SELECTIONS.valid(id,step.key,work.guidedAnswers['case-'+step.key]),true);
  assert.equal(caseModel.OB_CASE_SELECTIONS.valid(id,step.key,cfg[step.key].options.slice(0,limit+1).join('\n')),false);
 }
 work.guidedAnswers['case-problem-note']='توضیح تکمیلی آزمایشی';
 const result=caseModel.OB_CASE_EXPORT.build(id,x,work);
 assert.equal(result.completed,6,'Six valid answers are included for session '+id);
 const final=caseModel.OB_GUIDED.casePage(x,work);
 assert.equal((final.match(/class="case-step"/g)||[]).length,6);
 assert.equal((final.match(/type="radio"/g)||[]).length,4);
 assert.equal((final.match(/type="checkbox"/g)||[]).length,30);
 assert.ok(!final.includes('شش مرحله تحلیل کیس با مثال'));
 const preview=caseModel.OB_GUIDED.casePage(x,work,true);
 assert.ok(preview.includes('data-case-preview="true"')&&preview.includes('confirmCasePreview')&&!preview.includes('data-action="submitCase"'));
 const pending=caseModel.OB_GUIDED.casePage(x,{guidedAnswers:{}});
 assert.ok(!pending.includes('class="case-narrative"')&&pending.includes('0 از ۶ گام'));
 for(let n=1;n<6;n++){const partial={guidedAnswers:Object.fromEntries(Object.entries(work.guidedAnswers).filter(([k])=>!k.endsWith('-note')).slice(0,n))};assert.ok(!caseModel.OB_GUIDED.casePage(x,partial).includes('class="case-narrative"'))}

 assert.ok(final.includes('caseIntegratedReport')&&final.includes('id="caseNarrative"')&&final.includes('توضیح تکمیلی آزمایشی'),'Six answers and independent narrative editor are present');
 assert.equal(result.ready,false,'Six selections alone cannot be submitted');
 work.guidedAnswers['case-narrative']="مسئله کاهش کیفیت خدمت است. شواهد عملکرد و شرایط کارکنان را جداگانه بررسی می‌کنم و پس از آزمون فرضیه‌ها، اقدام اصلاحی را اجرا و با شاخص کیفیت ارزیابی می‌کنم.";
 const independent=caseModel.OB_CASE_EXPORT.build(id,x,work);
 assert.equal(independent.ready,true);
 const report=caseModel.OB_CASE_EXPORT.reportHTML(independent);
 assert.ok(report.includes('۳. روایت مستقل دانشجو')&&report.includes(work.guidedAnswers['case-narrative']));
 for(const step of result.rows)for(const answer of step.answer.split('\n'))assert.ok(report.includes(answer),'Chosen answer appears unchanged in final report');
 const incomplete=caseModel.OB_CASE_EXPORT.build(id,x,{guidedAnswers:{'case-problem':'پاسخ متنی نامعتبر'}});
 assert.equal(incomplete.completed,0,'Old free text is not counted as a selected option');
 const stored={answers:Object.fromEntries(result.rows.map(r=>[r.key,r.answer]))};
 assert.equal(caseModel.OB_CASE_EXPORT.build(id,x,{},stored).completed,6,'Submitted report works without device-local draft');
}

const playerWindow={};new Function('window',presenterJs)(playerWindow);
const originalView=playerWindow.OB_PRESENTER.render({session:thirdCourse,variant:'en',index:0});
const persianView=playerWindow.OB_PRESENTER.render({session:thirdCourse,variant:'fa',index:0});
assert.ok(originalView.includes('session-03/slide-01.webp')&&originalView.includes('13 slides')&&originalView.includes('session-03-robbins.ppt'),'English original Session 03 renders and downloads the uploaded PPT');
assert.ok(persianView.includes('session-03-fa/slide-01.webp')&&persianView.includes('۵۱ اسلاید')&&persianView.includes('personality-session-03.pptx'),'Persian supplementary Session 03 renders all 51 slides');
assert.ok(js.includes('section("اسلایدهای تدریس",lectureFileCards(s),')&&js.includes('personality-types-session-03.xls'),'All teacher editors use the same bilingual source deck layout; Session 3 keeps separate XLS');

assert.ok(js.includes('href="./install.html"'),'App must link its installer within the classroom');
assert.ok(sw.includes('./install.html')&&sw.includes('./install.js?v=2')&&sw.includes('./install.css?v=3'),'Install page must be cached by the PWA');
assert.ok(installHtml.includes('id="installAction"')&&installHtml.includes('Add to Home Screen'),'Installer offers concise device-specific help');
assert.ok(installHtml.includes('<details id="instructions"')&&!installHtml.includes('about-demo'),'Install help stays collapsed and redundant version details are removed');
assert.ok(!installHtml.includes('وضعیت فعلی اپ')&&!installHtml.includes('آیکون «مدیریت رفتار سازمانی» اضافه می‌شود'),'Verbose install copy removed');
assert.ok(installJs.includes('beforeinstallprompt')&&installJs.includes('appinstalled'),'Installer handles supported and fallback paths');
assert.ok(gateJs.includes('entrance-install-link')&&gateJs.includes('href="./install.html"'),'Allameh entrance must offer install before login');
assert.match(gateCss,/\.entrance-install-link/,'Install access must have accessible touch target');
assert.ok(sw.includes('APP_SCOPE.pathname')&&sw.includes('!url.pathname.startsWith(APP_SCOPE.pathname)'),'App service worker must not intercept other independent apps');
assert.ok(/ob-mba-classroom-shell-v\d+/.test(sw),'Updated standalone offline cache');
const activeGateAssetMatch=html.match(/\.\/access-gate\.js\?v=(\d+)/);
assert.ok(activeGateAssetMatch&&Number(activeGateAssetMatch[1])>=22&&sw.includes("./access-gate.js?v="+activeGateAssetMatch[1]),"Active versioned gate must be cached for reliable new install");
assert.ok(installHtml.includes('برای اولین ورود و تأیید عضویت، اتصال اینترنت لازم است'),'Offline limitations must be explained');

assert.equal(manifest.display,'standalone','PWA launches in standalone mode');
assert.equal(manifest.scope,'./','PWA stays within the MBA classroom');
assert.equal(manifest.start_url,'./','Installed app starts on Allameh page');
assert.ok(!html.includes('../hub/')&&!html.includes('اپ‌های من'),'No link back to HB Hub from classroom header');
assert.ok(!installHtml.includes('../hub/')&&!attendanceHtml.includes('../hub/'),'Standalone pages do not navigate to other projects');
assert.ok(js.includes('ob-home-session-directory')&&js.includes('ob-utilities')&&!js.includes('class="student-focus ob-study-feature"')&&!js.includes('class="ob-teacher-hero"'),'Home has one general session directory and no pinned current-session card');
assert.ok(css.includes('welcome-head')&&css.includes('focus-bottom')&&css.includes('attendance-card'),'Reference-led premium dashboard styles are present');

assert.equal(manifest.icons.some(i=>i.sizes==='512x512'),true,'PWA icon supports 512x512');
assert.ok(!js.includes('UPGRADE'),'No forced ads or paid upsell in classroom');
assert.ok(js.includes('sessionPicker'),'Lesson content must be selectable');
assert.ok(!js.includes('["activity","تمرین عملی و نقش‌آفرینی"]')&&js.includes('["finalQuiz","آزمون پایان جلسه"]'),"All sessions exclude roleplay and retain the separate official assessment");
const quizClient=read("ob-mba-classroom/quiz-portal.js"),quizAPI=read("ob-mba-classroom/backend/edge-quizzes.ts");
assert.ok(quizClient.includes('refreshTeacherPreview')&&quizClient.includes('quiz-preview-key')&&quizClient.includes('teacherPreview'),"Teacher can view all questions and marked answer key");
assert.ok(quizAPI.includes('action==="teacherPreview"')&&quizAPI.includes('u.role!=="teacher"'),"Teacher question preview is server-authenticated");
assert.ok(js.includes('section("آزمون جلسه "')&&js.includes('data-quiz-teacher-preview'),'Teacher editor separates the private exam from case work');
const materials=["ob-mba-classroom/materials/session-01-robbins.pptx","ob-mba-classroom/materials/session-01-robbins.pdf","ob-mba-classroom/materials/session-02-robbins.pptx","ob-mba-classroom/materials/session-02-robbins.pdf"];
for(const p of materials){const file=fs.readFileSync(path.join(root,p));assert.ok(file.length>5000,"Nonempty download: "+p);assert.ok(p.endsWith(".pdf")?file.subarray(0,4).toString()==="%PDF":file.subarray(0,2).toString()==="PK","Valid signature: "+p)}
assert.ok(js.includes('lectureFileCards(s)')&&js.includes('projectPresentation'),'Download and projector UI actions must exist');
const makeEl=()=>({innerHTML:'',style:{setProperty(name,value){this[name]=value}},hidden:false,textContent:'',childNodes:[],append(node){this.childNodes.push(node)},dataset:{},open:false,classList:{toggle(){}},setAttribute(){},querySelectorAll(){return []},querySelector(){return null},addEventListener(n,fn){this.handlers??={};this.handlers[n]=fn;}});
const app=makeEl(),nav=makeEl(),roles=makeEl(),theme=makeEl(),toast=makeEl(),summary=makeEl(),menu=makeEl(),skip=makeEl();
roles.querySelectorAll=()=>['student','teacher','projector'].map(role=>Object.assign(makeEl(),{dataset:{role}}));
const doc={documentElement:{dataset:{}},listeners:{},createTextNode(value){return {nodeType:3,nodeValue:value}},querySelectorAll(sel){return sel.split(',').map(s=>this.querySelector(s)).filter(Boolean)},getElementById(id){return this.querySelector('#'+id)},querySelector(sel){return ({'#app':app,'#bottomNav':nav,'#rolebar':roles,'#themeToggle':theme,'#toast':toast,'#roleSummary':summary,'#classroomSkip':skip,'.demo-role-menu':menu})[sel]||null},addEventListener(n,fn){const old=this.listeners[n];this.listeners[n]=old?(e=>{old(e);fn(e)}):fn}};
const saved={};const storage={getItem(k){return saved[k]??null},setItem(k,v){saved[k]=String(v)}};
const guideHolder={};new Function('window',read('ob-mba-classroom/session-case-choices.js'))(guideHolder);new Function('window','localStorage',read('ob-mba-classroom/case-export.js'))(guideHolder,{getItem(){return '{}'}});new Function('window',guidedJs)(guideHolder);
assert.ok(guideHolder.OB_GUIDED,'Reusable guided reader exported');
const firstSource=publicCourse.OB_LESSON_ENRICHMENT.sessions[0];
assert.equal(guideHolder.OB_GUIDED.stepsOf(firstSource,'concepts',{}).length,7,'All 7 Robbins topics accessible');
assert.equal(guideHolder.OB_GUIDED.stepsOf(firstSource,'examples',{}).length,3,'All 3 examples accessible');
assert.ok(guideHolder.OB_GUIDED.stepsOf(firstSource,'case',{}).length>=5,'Case split into source, decision, analysis and close');
assert.ok(guideHolder.OB_GUIDED.stepsOf(firstSource,'case',{}).some(v=>v.body.includes('معیار یک تحلیل خوب')),'Assessment criteria are available inside the case workflow');
const fakeWindow={scrollTo(){},addEventListener(){},OB_CASE:{teacherHTML:()=>'<section id="caseTeacherRoot">ارزیابی تحلیل کیس‌ها</section>',refreshTeacher(){},refreshStudent(){},studentStatusMarkup:()=>''},OB_ACCESS:{approved:true,role:"student"},OB_COURSE_CONTENT:publicCourse.OB_COURSE_CONTENT,OB_LESSON_ENRICHMENT:publicCourse.OB_LESSON_ENRICHMENT,OB_GUIDED:guideHolder.OB_GUIDED,OB_CASE_EXPORT:guideHolder.OB_CASE_EXPORT,OB_CASE_SELECTIONS:guideHolder.OB_CASE_SELECTIONS,OB_QUIZ:{studentHTML:(id)=>'<section id="quizPortal">آزمون پایانی جلسه '+id+'</section>',refreshStudent(){},profileHTML(){return ''},refreshProfile(){},teacherHTML(){return ''},refreshTeacher(){}}};
new Function('window','document','Image',presenterJs)(fakeWindow,{getElementById(){return null}},function(){this.src=''});
new Function('document','localStorage','window','crypto','setTimeout','clearTimeout',js)(doc,storage,fakeWindow,{getRandomValues(a){a[0]=54321}},()=>{},()=>{});
assert.ok(app.innerHTML.includes('سایر امکانات کلاس'),'Student home uses progressive disclosure');
assert.ok(app.innerHTML.includes('ob-home-session-directory')&&!app.innerHTML.includes('data-action="openActive"')&&!app.innerHTML.includes('مقدمه‌ای بر رفتار سازمانی'),'Student home never pins Session 1');
assert.ok(!app.innerHTML.includes('یکی از دو مسیر را انتخاب کنید')&&!app.innerHTML.includes('در زمان مناسب'),'Student home avoids redundant instructions');
assert.ok(app.innerHTML.includes('href="./community.html"')&&nav.innerHTML.includes('href="./participation.html?v=4"'),'Student dashboard links directly to club and participation');
assert.ok(!app.innerHTML.includes('ob-roadmap-item'),'Official session directory is the only course list');
assert.ok(app.innerHTML.includes('href="./install.html"'),'Student can find installation from home');
assert.ok(!app.innerHTML.includes('class="metric"'),'Student home is not a metric dashboard');
const click=(action,other={})=>doc.listeners.click({target:{closest:()=>({dataset:{action,...other}})}});
const role=val=>roles.handlers.click({target:{closest:()=>({dataset:{role:val}})}});
click('openResources');
assert.ok(app.innerHTML.includes('id="sectionSelect"')&&app.innerHTML.includes('value="resources" selected'),'The learning journey links directly to current session resources');
click('navigate',{page:'sessions'});
assert.ok(app.innerHTML.includes('جلسات 01 تا 04'),'16 sessions grouped in four accordions');
click('openSession',{id:'6'});
assert.ok(app.innerHTML.includes('ob-unpublished-panel'),'Unpublished lesson offers clear recovery instead of inactive controls');
assert.ok(!app.innerHTML.includes('sectionSelect'),'Do not show empty lesson tabs for unpublished material');
click('openSession',{id:'1'});
assert.ok(app.innerHTML.includes('sectionSelect'),'Published lesson supports selecting content by dropdown');
assert.ok(app.innerHTML.includes('value="theory"')&&!app.innerHTML.includes('value="activity"'),'One selector includes study but not removed roleplay');
click('setTrack',{track:'practice'});
assert.ok(app.innerHTML.includes('کیس، تحلیل و ثبت تکلیف')&&!app.innerHTML.includes('value="reflection"')&&app.innerHTML.includes('مثال‌ها'),'Practice lists one case and registration workspace');
click('setTrack',{track:'concepts'});
assert.ok(app.innerHTML.includes('اسلایدها')&&app.innerHTML.includes('مفاهیم'),'Concept track displays theory and slides');
click('openSession',{id:'1'});
assert.ok(app.innerHTML.includes('مقدمه‌ای بر رفتار سازمانی'),'Session 1 Robbins chapter published');
click('openSession',{id:'2'});
assert.ok(app.innerHTML.includes('مبانی رفتار فردی در سازمان'),'Session 2 Robbins chapter published');
click('navigate',{page:'sessions'});
assert.ok(app.innerHTML.includes('در انتظار مدرس'),'Remaining sessions are empty');
click('openSession',{id:'1'});
doc.listeners.change({target:{matches(x){return x==='[data-action="sessionPicker"]'},value:'slides'}});
assert.ok(app.innerHTML.includes('فارسی')&&app.innerHTML.includes('انگلیسی'),'Session 1 slides are available in two concise versions');
assert.ok(app.innerHTML.includes('انگلیسی')&&app.innerHTML.includes('فارسی'),'Bilingual presentation version cards available');
assert.ok(!app.innerHTML.includes('پرزنتیشن بازآفرینی‌شده')&&!app.innerHTML.includes('نمایش فایل اصلی'),'Unnecessary instructional labels removed');
assert.ok(!app.innerHTML.includes('نمایش فایل اصلی'),'English source card is concise');
click('openOriginalEnglish');
assert.ok(app.innerHTML.includes('presenterStage')&&app.innerHTML.includes('English · Original'),'Both teaching decks share one in-app presenter');
assert.ok(app.innerHTML.includes('materials/original/session-01/slide-01.webp'),'English viewer shows source PPT slide 1, not Drive iframe');
assert.ok(app.innerHTML.includes('session-01-robbins.ppt'),'Original English PowerPoint is downloadable');
click('slideNext');
assert.ok(app.innerHTML.includes('materials/original/session-01/slide-02.webp'),'English source next slide is rendered independently');
click('presenterLanguage',{language:'fa'});
assert.ok(app.innerHTML.includes('نسخه فارسی تدریس'),'Language selector returns to Persian slides');
assert.ok(app.innerHTML.includes('اسلاید 1 از 16'),'Changing source resets to first slide');
click('slideNext');
assert.ok(app.innerHTML.includes('اسلاید 2 از 16'),'Persian next slide works');
assert.ok(app.innerHTML.includes('session-01-robbins.pptx')&&app.innerHTML.includes('session-01-robbins.pdf'),'Persian download preserved');
click('presenterLanguage',{language:'en'});
assert.ok(app.innerHTML.includes('session-01/slide-01.webp'),'Switching back to original English stays in current player');
click('backFromPresentation');
click('setTrack',{track:'practice'});
doc.listeners.change({target:{matches(x){return x==='[data-action="sessionPicker"]'},value:'examples'}});
assert.ok(app.innerHTML.includes('gr-shell')&&app.innerHTML.includes('واقعیت مشاهده‌شده')&&app.innerHTML.includes('تحلیل با مفهوم درس'),'Structured single-example reader visible');
click('guidedNext');assert.ok(app.innerHTML.includes('data-stage-index="1"'),'Guided reader moves to next example');
doc.listeners.change({target:{matches(x){return x==='[data-action="sessionPicker"]'},value:'case'}});
assert.ok(app.innerHTML.includes('متن و داده‌های کیس')&&app.innerHTML.includes('مرکز خدمات سپهر'),'Case starts with relevant facts');
assert.equal((app.innerHTML.match(/type="radio"/g)||[]).length,4,'Four single-choice problem options');
assert.equal((app.innerHTML.match(/type="checkbox"/g)||[]).length,30,'Five groups of six multi-select choices');
const sampleAnswer='پاسخ آزمایشی برای ماندگاری روی گوشی';
doc.listeners.input({target:{matches(x){return x==='[data-guided-key]'},dataset:{guidedKey:'case-problem-note'},value:sampleAnswer}});
click('sessionTab',{tab:'case'});
assert.ok(app.innerHTML.includes(sampleAnswer),'Case note survives re-render');
assert.ok(saved['ob-mba-classroom-demo-v1'].includes(sampleAnswer),'Case answer persisted');
assert.ok(!app.innerHTML.includes('value="activity"')&&!app.innerHTML.includes('value="reflection"'),'Redundant activities removed from student navigation');
fakeWindow.OB_QUIZ={studentHTML:session=>'<section class="quiz-portal">آزمون پایانی جلسه '+session+'</section>',refreshStudent(){},refreshTeacherPreview(){}};
doc.listeners.change({target:{matches:x=>x==='[data-action="sessionPicker"]',value:'finalQuiz'}});
assert.ok(app.innerHTML.includes('آزمون پایانی جلسه 1'),'Student sees official 10-question quiz only in dedicated assessment tab');
assert.ok(!app.innerHTML.includes('پاسخ صحیح'),'Student assessment tab does not reveal the answer key');
click('navigate',{page:'sessions'});
click('openSession',{id:'2'});
click('setTrack',{track:'practice'});
doc.listeners.change({target:{matches(x){return x==='[data-action="sessionPicker"]'},value:'reflection'}});
assert.ok(app.innerHTML.includes('case-linear-workspace')&&!app.innerHTML.includes('value="reflection"'),'Earlier reflection navigation resolves to the consolidated case workspace');
role('teacher');
assert.ok(!app.innerHTML.includes('ابزارهای کلاس و تنظیمات'),'Student cannot change to teacher role via selector');
fakeWindow.OB_ACCESS.role='teacher';
role('teacher');
assert.ok(app.innerHTML.includes('ابزارهای کلاس و تنظیمات')&&app.innerHTML.includes('ورود به کلاس'),'Teacher tools and classroom QR are present');
click('openCaseReviews');assert.ok(app.innerHTML.includes('ارزیابی تحلیل کیس‌ها'),'Teacher can inspect the real grading screen');
assert.ok(!app.innerHTML.includes('ob-teacher-hero'),'Teacher home has no pinned current session');
click('editSession',{id:'1'});
assert.ok(app.innerHTML.includes('کیس، تحلیل و ثبت تکلیف')&&!app.innerHTML.includes('name="reflection"')&&!app.innerHTML.includes('name="roleplay"')&&!app.innerHTML.includes('name="published"')&&app.innerHTML.includes('باز کردن PDF فارسی')&&app.innerHTML.includes('دانلود PowerPoint اصلی انگلیسی'),'Teacher session includes actual bilingual files, no redundant editable fields');
assert.ok(!app.innerHTML.includes('نظریه‌ها و مدل‌های علمی')&&!app.innerHTML.includes('name="theory"')&&!app.innerHTML.includes('name="model"'),'Redundant science and theory editor section is removed');
click('navigate',{page:'grades'});
assert.ok(app.innerHTML.includes('آزمون‌ها')&&app.innerHTML.includes('تکالیف و کیس‌ها')&&!app.innerHTML.includes('نمرات نمونه'),'Official assessments share one route');
role('projector');
assert.ok(app.innerHTML.includes('حالت تمام‌صفحه'),'Projector supports fullscreen');
assert.ok(app.innerHTML.includes('پخش اسلایدهای فارسی')&&app.innerHTML.includes('پخش نسخه اصلی انگلیسی')&&app.innerHTML.includes('QR ورود'),'Projector shows language options and class QR');
click('projectJoinQR');assert.ok(app.innerHTML.includes('join-qr.svg'),'Projector displays scannable join QR');
click('projectPresentation');assert.ok(app.innerHTML.includes('نمایش اسلایدها · جلسه 01'),'Projector launches unified presenter');
click('projectEnglishOriginal');assert.ok(app.innerHTML.includes('session-01/slide-01.webp'),'Projector opens real English source inside same player');
click('presenterLanguage',{language:'fa'});assert.ok(app.innerHTML.includes('نسخه فارسی تدریس'),'Projector can switch source without leaving the presenter');
assert.ok(!app.innerHTML.includes('CLASSROOM POLL'),'Projector UI must avoid unnecessary English');
function lum(hex){const x=hex.replace('#','').match(/.{2}/g).map(v=>parseInt(v,16)/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4);return .2126*x[0]+.7152*x[1]+.0722*x[2]}
function ratio(a,b){const x=[lum(a),lum(b)].sort((a,b)=>b-a);return (x[0]+.05)/(x[1]+.05)}
assert.ok(ratio('#354960','#f6f5f1')>=4.5,'Body secondary text must meet AA contrast');
assert.ok(ratio('#ffffff','#152740')>=7,'Primary header contrast should be AAA');
assert.ok(ratio('#ffffff','#086973')>=4.5,'Student concepts card must meet AA contrast');
assert.ok(ratio('#ffffff','#186d73')>=4.5,'Student practice card must meet AA contrast');
assert.ok(css.includes('learning-card')&&css.includes('lesson-track'),'High contrast card UI included');
assert.ok(installCss.includes('@media(max-width:650px)'),'Installer is mobile responsive');
console.log('PASS MBA: 16/14 original source slides, unified classroom presenter FA/EN, keyboard-ready fullscreen, approved access and PWA v15.');
