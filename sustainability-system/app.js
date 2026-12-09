import { periods, missions, dimensions, indicators, roadmap } from './data.js?v=3';
import { normalize, calculateIndex } from './model.js?v=3';

const byId = id => document.getElementById(id);
const number = new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 1 });
const whole = new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 0 });
const allScores = periods.map((_, index) => calculateIndex(indicators, index));
const periodSelect = byId('period');
let periodIndex = periods.length - 1;

function element(tag, classes, content) {
  const node = document.createElement(tag);
  if (classes) node.className = classes;
  if (content !== undefined) node.textContent = content;
  return node;
}

const scoreText = score => score === null ? 'سنجش نشده' : whole.format(score);
const metricText = (value, unit) => Number.isFinite(value) ? `${number.format(value)} ${unit}` : 'ثبت نشده';

function scoreCard(title, value, note, primary = false) {
  const card = element('article', primary ? 'score primary' : 'score');
  const label = element('strong', value === null ? 'empty' : '', value === null && periodIndex >= 0 ? 'دادهٔ ناکافی' : scoreText(value));
  card.append(element('h3', '', title), label, element('p', '', note));
  return card;
}

function renderCoverage(score) {
  const panel = byId('coverage-chart');
  const percent = score?.count ? 100 * score.present / score.count : null;
  const ring = element('div', 'coverage-ring');
  ring.setAttribute('aria-hidden', 'true');
  if (percent !== null) {
    ring.classList.add('measured');
    ring.style.setProperty('--coverage', `${percent}%`);
  }
  const caption = element('div', 'coverage-caption');
  caption.append(element('strong', '', percent === null ? 'سنجش نشده' : `${whole.format(percent)}٪`),
    element('p', '', percent === null ? 'پس از ثبت یک دورهٔ سنجش نمایش داده می‌شود.' : `${whole.format(score.present)} از ${whole.format(score.count)} شاخص دارای داده`));
  panel.replaceChildren(ring, caption);
}

function renderScores() {
  const score = allScores[periodIndex];
  renderCoverage(score);
  if (!score) {
    byId('scores').replaceChildren(
      scoreCard('ایندکس پایداری', null, 'در انتظار دادهٔ معتبر', true),
      scoreCard(dimensions.internal, null, 'منابع و تداوم خدمات'),
      scoreCard(dimensions.outcomes, null, 'نتایج و دسترسی به خدمات')
    );
    const message = element('div', 'empty-trend chart-placeholder');
    const plot = element('div', 'chart-grid');
    plot.setAttribute('aria-hidden', 'true');
    const text = element('div', 'chart-message');
    text.append(element('strong', '', 'هنوز داده‌ای ثبت نشده'),
      element('p', '', 'روند پس از ثبت سنجش‌های قابل مقایسه نمایش داده می‌شود.'));
    message.append(plot, text);
    byId('trend').replaceChildren(message);
    return;
  }
  const count = part => `${whole.format(part.present)} از ${whole.format(part.count)} شاخص دارای داده`;
  byId('scores').replaceChildren(
    scoreCard('ایندکس پایداری', score.score, 'امتیاز از ۱۰۰', true),
    scoreCard(dimensions.internal, score.internal.score, count(score.internal)),
    scoreCard(dimensions.outcomes, score.outcomes.score, count(score.outcomes))
  );
  byId('trend').replaceChildren(...periods.map((period, index) => {
    const row = element('div', 'trend-row');
    if (index === periodIndex) row.setAttribute('aria-current', 'true');
    const track = element('div', 'bar-track');
    track.setAttribute('aria-hidden', 'true');
    const bar = element('span');
    bar.style.width = `${allScores[index].score ?? 0}%`;
    track.append(bar);
    row.append(element('span', '', period.label), track,
      element('span', 'trend-number', allScores[index].score === null ? 'دادهٔ ناکافی' : scoreText(allScores[index].score)));
    return row;
  }));
}

function renderAttention() {
  const host = byId('attention');
  if (periodIndex < 0) {
    const list = element('ul', 'data-prereq');
    for (const step of ['تأیید شناسنامه و متولی هر شاخص', 'تعیین دورهٔ پایه و دسترسی به دادهٔ معتبر']) {
      list.append(element('li', '', step));
    }
    host.replaceChildren(element('strong', '', 'پیش‌نیازهای نخستین سنجش'), list);
    return;
  }
  const alerts = indicators.flatMap(item => {
    const score = normalize(item.values?.[periodIndex] ?? null, item.weak, item.target);
    if (score === null) return [{ item, text: Number.isFinite(item.criticalBelow) ? 'دادهٔ حیاتی در دسترس نیست' : 'دادهٔ ناکافی', style: 'unavailable' }];
    if (Number.isFinite(item.criticalBelow) && score < item.criticalBelow) return [{ item, text: 'هشدار خدمت', style: 'alert' }];
    return [];
  });
  if (!alerts.length) {
    host.replaceChildren(element('p', 'quiet', 'در این دوره، هشدار یا خلأ دادهٔ قابل پیگیری ثبت نشده است.'));
    return;
  }
  host.replaceChildren(...alerts.map(({ item, text, style }) => {
    const row = element('article', 'attention-item');
    const title = element('strong', '', item.title);
    title.append(element('span', `status-pill ${style}`, text));
    row.append(title, element('p', '', item.action));
    return row;
  }));
}

function definitionList(fields, className) {
  const list = element('dl', className);
  for (const [label, value] of fields) {
    const item = element('div');
    item.append(element('dt', '', label), element('dd', '', value));
    list.append(item);
  }
  return list;
}

function searchKey(value) {
  return value.normalize('NFKC').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک')
    .replace(/[\u200c\u200d]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
}

function renderIndicators() {
  const mission = byId('mission').value;
  const dimension = byId('dimension').value;
  const query = searchKey(byId('indicator-search').value);
  const items = indicators.filter(item => (mission === 'all' || item.mission === mission) &&
    (dimension === 'all' || item.dimension === dimension) &&
    searchKey([item.title, item.definition, missions[item.mission], dimensions[item.dimension]].join(' ')).includes(query));
  byId('indicator-period').textContent = periods[periodIndex]?.label ?? 'شناسنامه‌های پیشنهادی';
  byId('indicator-count').textContent = `${whole.format(items.length)} شاخص`;
  byId('indicator-list').replaceChildren(...items.map(item => {
    const details = element('details', 'indicator');
    details.name = 'indicator';
    const value = item.values?.[periodIndex] ?? null;
    const summary = element('summary');
    const title = element('span', 'indicator-name');
    title.append(element('strong', '', item.title), element('small', '', `${missions[item.mission]} · ${dimensions[item.dimension]}`));
    summary.append(title, element('span', 'metric-value', metricText(value, item.unit)));
    const body = element('div', 'indicator-body');
    body.append(definitionList([
      ['مبنای نیازسنجی', `سؤال‌های ${item.questions} · چارچوب سنجش پروپوزال`],
      ['تعریف سنجش', item.definition],
      ['واحد سنجش', item.unit],
      ['خط مبنا و دورهٔ پایش', 'در انتظار تأیید متولی و دادهٔ معتبر'],
      ['حد و هدف سنجش', Number.isFinite(item.weak) && Number.isFinite(item.target)
        ? `${metricText(item.weak, item.unit)} · ${metricText(item.target, item.unit)}` : 'در انتظار تأیید'],
      ['امتیاز از ۱۰۰', scoreText(normalize(value, item.weak, item.target))],
      ['منبع پیشنهادی', item.source],
      ['اطمینان به شاهد', value === null ? 'پس از بررسی داده تعیین می‌شود' : 'در انتظار بازبینی شاهد'],
      ['نقش مسئول', item.owner],
      ['اقدام قابل بررسی', item.action]
    ], 'sheet'));
    details.append(summary, body);
    return details;
  }));
  if (!items.length) byId('indicator-list').append(element('p', 'notice', 'با این ترکیب فیلتر، شاخصی برای نمایش وجود ندارد.'));
}

function renderRoadmap() {
  byId('roadmap-steps').replaceChildren(...roadmap.map((phase, index) => {
    const details = element('details', 'road-step');
    details.name = 'roadmap';
    details.open = index === 0;
    const summary = element('summary');
    summary.append(element('span', 'step-index', whole.format(index + 1)),
      element('strong', 'road-title', phase.title), element('span', 'road-time', phase.time));
    const body = element('div', 'road-body');
    body.append(element('p', '', phase.description), definitionList([
      ['مسئول پیشنهادی', phase.owner], ['خروجی', phase.output],
      ['معیار عبور', phase.gate], ['پیش‌نیاز', phase.dependency]
    ], 'road-fields'));
    details.append(summary, body);
    return details;
  }));
}

const views = new Set(['roadmap', 'overview', 'indicators']);
const sections = { scope: 'roadmap', method: 'overview' };
const destinations = [...document.querySelectorAll('[data-view]')];
const drawer = byId('mobile-menu');
const menuButton = byId('open-menu');

function showRoute(hash, moveFocus = false) {
  const section = Object.hasOwn(sections, hash) ? sections[hash] : null;
  const active = section ?? (views.has(hash) ? hash : 'roadmap');

  for (const id of views) byId(id).hidden = id !== active;
  for (const link of destinations) {
    if (link.dataset.view === active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }

  if (section) byId(hash).open = true;
  if (!moveFocus) return;
  const target = section ? byId(hash).querySelector('summary') : byId(active + '-title');
  target.focus({ preventScroll: true });
  if (section) target.scrollIntoView({ block: 'start' });
  else window.scrollTo({ top: 0 });
}

document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
  const route = link.hash.slice(1);
  if (!views.has(route) && !Object.hasOwn(sections, route)) return;
  event.preventDefault();
  if (drawer.open) drawer.close();
  if (link.hash !== location.hash) history.pushState(null, '', link.hash);
  if (route === 'indicators' && (link.dataset.missionFilter || link.closest('#overview'))) {
    byId('mission').value = Object.hasOwn(missions, link.dataset.missionFilter) ? link.dataset.missionFilter : 'all';
    byId('dimension').value = 'all';
    byId('indicator-search').value = '';
    renderIndicators();
  }
  showRoute(route, true);
});

window.addEventListener('hashchange', () => {
  const route = location.hash.slice(1);
  if (route !== 'main') showRoute(route, true);
});

menuButton.addEventListener('click', () => {
  drawer.showModal();
  menuButton.setAttribute('aria-expanded', 'true');
});
byId('close-menu').addEventListener('click', () => drawer.close());
drawer.addEventListener('close', () => menuButton.setAttribute('aria-expanded', 'false'));
const desktop = matchMedia('(min-width: 801px)');
desktop.addEventListener('change', event => { if (event.matches && drawer.open) drawer.close(); });

function renderPeriod() {
  byId('overview-status').textContent = periods[periodIndex]?.label ?? 'در انتظار نخستین سنجش';
  renderScores();
  renderAttention();
  renderIndicators();
}

for (const period of periods) {
  const option = element('option', '', period.label);
  option.value = period.id;
  periodSelect.append(option);
}
byId('period-filter').hidden = !periods.length;
if (periods.length) periodSelect.value = periods[periodIndex].id;
periodSelect.addEventListener('change', () => {
  periodIndex = periods.findIndex(period => period.id === periodSelect.value);
  renderPeriod();
});
for (const key of ['mission', 'dimension']) byId(key).addEventListener('change', renderIndicators);
byId('indicator-search').addEventListener('input', renderIndicators);
renderRoadmap();
renderPeriod();
showRoute(location.hash.slice(1));
if (Object.hasOwn(sections, location.hash.slice(1))) {
  requestAnimationFrame(() => byId(location.hash.slice(1))?.scrollIntoView({ block: 'start' }));
}
