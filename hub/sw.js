/* HB Hub v3. Offline shell only; no child-app API, state or navigation interception. */
const NAME='hb-executive-hub-shell-v47-forest-role-brand';
const FILES=["../assets/hb-ink/experience.css?v=forest1","../assets/hb-ink/hub--catalog.css?v=forest1","../assets/hb-ink/hub--impeccable.css?v=forest1","../assets/hb-ink/discovery.css?v=forest1","../assets/hb-ink/hb-unified.css?v=forest1","../assets/hb-ink/hb-contacts.css?v=forest1","../assets/hb-ink/hb-product-experience.css?v=forest1","../assets/hb-ink/hb-champagne.css?v=forest1","../assets/hb-ink/hb-public-ia.css?v=forest1","../assets/hb-ink/hb-shell.css?v=forest1","../assets/hb-ink/hb-welcome.css?v=forest1","../assets/hb-ink/hb-mobile-dock.css?v=forest1","../assets/hb-ink/hub--launcher.css?v=forest1","../assets/hb-ink/hb-wordmark.css?v=forest1","../hb-ink-brand.css?v=forest2",'./','./index.html','./catalog.css?v=2','./launcher.css?v=1','./catalog.js?v=12','./impeccable.css?v=20261115','./icon.svg','./icon-192.png','./icon-512.png','./manifest.webmanifest?v=2',
'../hb-wordmark.css?v=1','../hb-wordmark.js?v=1','../hb-contacts.css?v=1','../hb-contacts.js?v=1','../hb-unified.css?v=1','../hb-product-experience.css?v=3','../hb-champagne.css?v=4','../hb-public-ia.css?v=1','../hb-shell.css?v=1','../hb-welcome.css?v=1','../hb-mobile-dock.css?v=3','../assets/gallery/ministry-workshop.jpg','../assets/hb-profile-portrait.jpg','../discovery.css?v=1','../experience.css?v=2.0','../experience.js?v=2.1','../assets/fonts/Vazirmatn.woff2'];
const SCOPE=new URL(self.registration.scope);
const ALLOWED=new Set(FILES.map(p=>new URL(p,SCOPE).pathname));
self.addEventListener('install',event=>event.waitUntil(caches.open(NAME).then(cache=>cache.addAll(FILES.map(p=>new Request(new URL(p,SCOPE).href,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(Promise.all([
 caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('hb-executive-hub-shell-')&&k!==NAME).map(k=>caches.delete(k)))),
 self.clients.claim()
])));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==SCOPE.origin)return;
 const inHub=url.pathname.startsWith(SCOPE.pathname);
 if(req.mode==='navigate'){
  if(!inHub)return;
  event.respondWith(fetch(req).catch(()=>caches.match(new URL('./index.html',SCOPE).href)));
  return;
 }
 if(!inHub&&!ALLOWED.has(url.pathname))return;
 // Never mix versioned CSS from different releases. Network first for the shell; exact offline fallback only.
 if(!ALLOWED.has(url.pathname))return;
 event.respondWith(fetch(req).catch(()=>caches.match(req).then(hit=>hit||Response.error())));
});
