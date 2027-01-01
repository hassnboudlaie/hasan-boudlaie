/* Approved temporary brand artwork; permanent identity remains the default. */
(() => {
  const script = document.currentScript;
  const target = new URL('assets/aframad-prime-wordmark-seasonal-2027.webp', script.src).href;
  const start = Date.parse('2026-12-31T19:47:44Z');
  const end = Date.parse('2027-01-07T20:30:00Z');
  const img = document.querySelector('.brand img[src*="aframad-prime-wordmark"]');
  if (!img) return;
  const original = img.getAttribute('src');
  let timer = 0, pending = false;
  function refresh() {
    clearTimeout(timer);
    const now = Date.now();
    const active = now >= start && now < end;
    if (!active) {
      if (img.getAttribute('src') !== original) img.setAttribute('src', original);
      img.classList.remove('seasonal-brand');
      if (now < start) timer = setTimeout(refresh, Math.min(start-now,2147483647));
      return;
    }
    if (!img.classList.contains('seasonal-brand') && !pending) {
      pending = true;
      const preload = new Image();
      preload.onload = () => {
        pending = false;
        if (Date.now() >= start && Date.now() < end) {
          img.src = target;
          img.classList.add('seasonal-brand');
        }
      };
      preload.onerror = () => {pending = false;};
      preload.src = target;
    }
    timer = setTimeout(refresh, Math.min(end-now,2147483647));
  }
  refresh();
  window.addEventListener('pageshow', refresh);
  document.addEventListener('visibilitychange', refresh);
})();
