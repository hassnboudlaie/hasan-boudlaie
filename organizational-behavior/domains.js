(() => {
  const selector = document.querySelector('[data-ob-domains]');
  if (!selector || new URLSearchParams(location.search).get('view') === 'classroom') return;

  const root = new URL(selector.dataset.obDomains, location.href);
  const routes = new Map([
    ['home', ['', 'انتخاب حوزه']],
    ['motivation', ['#motivation', 'انگیزش']],
    ['flow', ['flow/', 'غرقگی']],
    ['perception', ['perception/', 'ادراک']],
    ['attribution', ['attribution/', 'نظریهٔ اسناد']],
    ['personality', ['personality/', 'شخصیت و مدل پنج عامل بزرگ']],
    ['emotional-intelligence', ['emotional-intelligence/', 'هوش هیجانی گلمن']],
    ['johari', ['johari/', 'پنجرهٔ جوهری']],
    ['amo', ['amo/', 'چارچوب AMO و عملکرد فردی']],
    ['talent', ['talent/', 'آزمایشگاه کشف و توسعه استعدادها']],
  ]);
  const select = document.createElement('select');
  const label = document.createElement('label');
  label.htmlFor = select.id = 'ob-domain';
  label.textContent = 'حوزه‌های رفتار سازمانی';
  for (const [value, [, name]] of routes) select.add(new Option(name, value));
  select.value = selector.dataset.current || 'home';
  select.addEventListener('change', () => {
    location.assign(new URL(routes.get(select.value)[0], root));
  });

  selector.append(label, select);
  selector.hidden = false;
  window.addEventListener('pageshow', () => {
    select.value = selector.dataset.current || 'home';
  });
})();
