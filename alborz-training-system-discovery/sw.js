/* Retirement notice for this Alborz-only service-worker scope. No storage is changed. */
const PAGE = "<!doctype html>\n<html lang=\"fa\" dir=\"rtl\">\n<head>\n  <meta charset=\"utf-8\">\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n  <meta name=\"robots\" content=\"noindex,nofollow,noarchive\">\n  <meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'\">\n  <title>اپ بیمه البرز غیرفعال است</title>\n  <style>*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:1.25rem;background:#f3f6f7;color:#173247;font:1rem/1.9 Tahoma,Arial,sans-serif}main{width:min(100%,36rem);padding:clamp(1.25rem,5vw,2.5rem);border:1px solid #d5e0e5;border-radius:1rem;background:#fff}h1{font-size:clamp(1.3rem,5vw,1.8rem);margin:0 0 .5rem}p{margin:0}</style>\n</head>\n<body><main><h1>اپ بیمه البرز غیرفعال است</h1><p>این اپ دیگر در دسترس نیست.</p></main></body>\n</html>\n";
const SCOPE = new URL(self.registration.scope);
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.mode !== 'navigate') return;
  const url = new URL(request.url);
  if (url.origin !== SCOPE.origin || !url.pathname.startsWith(SCOPE.pathname)) return;
  event.respondWith(Promise.resolve(new Response(PAGE, {
    headers: {'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store'}
  })));
});
