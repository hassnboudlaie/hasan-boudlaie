const CACHE='ob-mba-classroom-shell-v148';
const FILES=["./index.html","./classroom-v80.html","./classroom-v81.html","./classroom-v82.html","./classroom-v83.html","./classroom-v84.html","./classroom-v85.html","./classroom-v86.html","./classroom-v87.html","./classroom-v88.html","./assets/fonts/Vazirmatn.woff2","./icon.svg","./icon-192.png","./icon-512.png","./assets/brand/atu-university-seal.svg","./assets/brand/hb-ob-mark.svg","./join-qr.svg","./attendance.html","./attendance.js?v=10","./install.html","./install.js?v=2","./install.css?v=3","./materials/readings/session-03-study-guide.html","./materials/readings/session-05-sdt-lab.html","./style.css?v=22","./syllabus.css?v=1","./guided-learning.css?v=6","./case-portal.css?v=1","./quiz-portal.css?v=2","./assignment-portal.css?v=1","./presenter-player.css?v=4","./access-gate.css?v=3","./impeccable.css?v=2","./mobile-experience.css?v=3","./learning-journey.css?v=1","./learning-analytics.css?v=1","./student-devices.css?v=1","./academic-workspace.css?v=26","./academic-visual-r9.css?v=3","./academic-motion-r10.js?v=1","./academic-shell.css?v=4","./academic-copy.js?v=1","./academic-secondary-locale.js?v=3","./ob-lab.css?v=6","./lab-bank.js?v=1","./ob-lab.js?v=9","./access-gate.js?v=116","./acknowledgements.js?v=4","./learning-analytics.js?v=3","./learning-journey.js?v=2","./student-devices.js?v=1","./course-content.js?v=10","./syllabus.js?v=1","./lesson-enrichment.js?v=4","./session-03-content.js?v=12","./case-portal.js?v=23","./assignment-portal.js?v=8","./guided-learning.js?v=25","./presenter-player.js?v=4","./session-case-choices.js?v=10","./case-export.js?v=9","./quiz-portal.js?v=17","./motivation-content.js?v=8","./session-terminology.js?v=2","./academic-bookmark.js?v=1","./academic-personal-notes.js?v=1","./academic-dashboard.js?v=9","./academic-learning-addon.js?v=1","./academic-science-approved.js?v=1","./academic-science-approved.css?v=1","./app.js?v=102","./materials/original/session-01/slide-01.webp","./materials/original/session-01/slide-02.webp","./materials/original/session-01/slide-03.webp","./materials/original/session-01/slide-04.webp","./materials/original/session-01/slide-05.webp","./materials/original/session-01/slide-06.webp","./materials/original/session-01/slide-07.webp","./materials/original/session-01/slide-08.webp","./materials/original/session-01/slide-09.webp","./materials/original/session-01/slide-10.webp","./materials/original/session-01/slide-11.webp","./materials/original/session-01/slide-12.webp","./materials/original/session-01/slide-13.webp","./materials/original/session-01/slide-14.webp","./materials/original/session-01/slide-15.webp","./materials/original/session-01/slide-16.webp","./materials/original/session-02/slide-01.webp","./materials/original/session-02/slide-02.webp","./materials/original/session-02/slide-03.webp","./materials/original/session-02/slide-04.webp","./materials/original/session-02/slide-05.webp","./materials/original/session-02/slide-06.webp","./materials/original/session-02/slide-07.webp","./materials/original/session-02/slide-08.webp","./materials/original/session-02/slide-09.webp","./materials/original/session-02/slide-10.webp","./materials/original/session-02/slide-11.webp","./materials/original/session-02/slide-12.webp","./materials/original/session-02/slide-13.webp","./materials/original/session-02/slide-14.webp"];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>Promise.allSettled(FILES.map(path=>cache.add(new Request(path,{cache:'reload'}))))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('ob-mba-classroom-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const APP_SCOPE=new URL(self.registration.scope);
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const url=new URL(event.request.url);
 if(url.origin!==APP_SCOPE.origin||!url.pathname.startsWith(APP_SCOPE.pathname))return;
 // The static entry and fixed legacy aliases do not vary by query. Keep navigation parameters in
 // the browser URL, never in the worker's fetch/cache key; the canonical access gate still runs.
 const relative=url.pathname.slice(APP_SCOPE.pathname.length);
 const entry=event.request.mode==='navigate'&&(relative===''||relative==='index.html'||/^classroom-v8[0-8][.]html$/.test(relative));
 if(entry){
  const base=new URL(relative===''?'index.html':relative,APP_SCOPE).href;
  event.respondWith(fetch(base,{cache:'no-store',referrerPolicy:'no-referrer'}).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(base,copy)).catch(()=>{})}return r}).catch(async()=>await caches.match(base)||Response.error()));return;
 }
 // Participation needs a live authenticated API; never serve an obsolete cached shell.
 if(url.pathname.endsWith('/participation.html')||url.pathname.endsWith('/participation.js')){
  event.respondWith(fetch(event.request,{cache:'no-store'}));return;
 }
 event.respondWith(fetch(event.request,{cache:'no-store'}).then(r=>{
  if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(event.request,copy)).catch(()=>{})}
  return r;
 }).catch(async()=>{const hit=await caches.match(event.request);if(hit)return hit;
  // The installed root navigation may be cached only as index.html after a version change.
  // No fallback for account/API or participation routes; the normal access gate still applies.
  if(event.request.mode==='navigate'&&url.pathname===APP_SCOPE.pathname){const shell=await caches.match(new URL('index.html',APP_SCOPE).href);if(shell)return shell;}
  return Response.error();}));
});
