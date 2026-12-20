import { periods, missions, dimensions, indicators, roadmap } from './data.js?v=6';
import { normalize, calculateIndex } from './model.js?v=3';

const byId = id => document.getElementById(id);
const number = new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 1 });
const whole = new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 0 });
let allScores = periods.map((_, index) => calculateIndex(indicators, index));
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
  card.append(element('h3', '', title), label);
  if (note) card.append(element('p', '', note));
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
  caption.append(element('strong', '', percent === null ? 'سنجش نشده' : `${whole.format(percent)}٪`));
  if (percent !== null) caption.append(element('p', '', `${whole.format(score.present)} از ${whole.format(score.count)} شاخص دارای داده`));
  panel.replaceChildren(ring, caption);
}

function renderScores() {
  const score = allScores[periodIndex];
  renderCoverage(score);
  if (!score) {
    byId('scores').replaceChildren(
      scoreCard('شاخص ترکیبی پایداری', null, '', true),
      scoreCard(dimensions.internal, null, 'منابع و تداوم خدمات'),
      scoreCard(dimensions.outcomes, null, 'نتایج و دسترسی به خدمات')
    );
    const message = element('div', 'empty-trend chart-placeholder');
    const plot = element('div', 'chart-grid');
    plot.setAttribute('aria-hidden', 'true');
    const text = element('div', 'chart-message');
    text.append(element('strong', '', 'هنوز داده‌ای ثبت نشده'));
    message.append(plot, text);
    byId('trend').replaceChildren(message);
    return;
  }
  const count = part => `${whole.format(part.present)} از ${whole.format(part.count)} شاخص دارای داده`;
  byId('scores').replaceChildren(
    scoreCard('شاخص ترکیبی پایداری', score.score, 'امتیاز از ۱۰۰', true),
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
    host.replaceChildren(element('p', 'quiet', 'هشدار یا خلأ داده ثبت نشده.'));
    return;
  }
  host.replaceChildren(...alerts.map(({ item, text, style }) => {
    const row = element('article', 'attention-item');
    const title = element('strong');
    const link = element('a', 'attention-indicator', item.title);
    link.href = '#indicator-' + item.id;
    title.append(link, element('span', `status-pill ${style}`, text));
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
    details.id = 'indicator-' + item.id;
    const value = item.values?.[periodIndex] ?? null;
    const summary = element('summary');
    const title = element('span', 'indicator-name');
    title.append(element('strong', '', item.title), element('small', '', `${missions[item.mission]} · ${dimensions[item.dimension]}`));
    summary.append(title, element('span', 'metric-value', metricText(value, item.unit)));
    const body = element('div', 'indicator-body');
    const section = (label, tone, fields) => {
      const area = element('section', `indicator-group ${tone}`);
      area.append(element('h3', '', label), definitionList(fields, 'sheet'));
      return area;
    };
    body.append(
      section('تعریف و روش', 'indicator-method', [
        ['تعریف سنجش', item.definition],
        ...(item.method ? [['روش محاسبه', item.method[1]], ['جهت و دورهٔ پیشنهادی', item.method[2]], ['تفکیک', item.method[3]]] : []),
        ['واحد سنجش', item.unit],
        ['مبنای نیازسنجی', `سؤال‌های ${item.questions} · چارچوب سنجش پروپوزال`]
      ]),
      section('شواهد و نتیجه', 'indicator-evidence', [
        ['منبع پیشنهادی', item.source],
        ...(item.method ? [['کفایت و مقایسه', item.method[4]]] : []),
        ['خط مبنا', 'در انتظار تأیید متولی و دادهٔ معتبر'],
        ['حد و هدف سنجش', Number.isFinite(item.weak) && Number.isFinite(item.target)
          ? `${metricText(item.weak, item.unit)} · ${metricText(item.target, item.unit)}` : 'در انتظار تأیید'],
        ['اطمینان به شاهد', value === null ? 'پس از بررسی داده تعیین می‌شود' : 'در انتظار بازبینی شاهد'],
        ['امتیاز از ۱۰۰', scoreText(normalize(value, item.weak, item.target))]
      ]),
      section('تصمیم و اقدام', 'indicator-action', [
        ...(item.method ? [['پرسش تصمیم', item.method[0]]] : []),
        ['نقش مسئول', item.owner],
        ['اقدام قابل بررسی', item.action]
      ])
    );
    details.append(summary, body);
    return details;
  }));
  if (!items.length) {
    const empty = element('div', 'notice');
    const reset = element('button', 'text-button', 'نمایش همهٔ شاخص‌ها');
    reset.type = 'button';
    reset.id = 'reset-indicator-filters';
    reset.addEventListener('click', () => {
      byId('mission').value = byId('dimension').value = 'all';
      byId('indicator-search').value = '';
      if (missionRoutes.has(location.hash.slice(1))) {
        history.replaceState(history.state, '', '#indicators');
      }
      renderIndicators();
      byId('indicator-search').focus();
    });
    empty.append(element('p', '', 'شاخصی با این جست‌وجو و فیلترها پیدا نشد.'), reset);
    byId('indicator-list').append(empty);
  }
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
    body.append(definitionList([
      ['مسئول پیشنهادی', phase.owner], ['خروجی', phase.output],
      ['معیار عبور', phase.gate], ['پیش‌نیاز', phase.dependency],
      ...(index === 1 ? [['کنترل داده', 'کامل‌بودن، اعتبار و مقایسه‌پذیری']] : []),
      ...(index === 3 ? [['کنترل پایلوت', 'حساسیت وزن‌ها، کیفیت داده و آزمون با کاربران منتخب']] : [])
    ], 'road-fields'));
    details.append(summary, body);
    return details;
  }));
}

const views = new Set(['home', 'roadmap', 'overview', 'indicators', 'assessment']);
const sections = { scope: 'roadmap', method: 'overview' };
const missionRoutes = new Map(['work', 'coop', 'welfare'].map(mission => ['mission-' + mission, mission]));
const destinations = [...document.querySelectorAll('[data-view]')];
const indicatorRoutes = new Set(indicators.map(item => 'indicator-' + item.id));

function showRoute(hash, moveFocus = false) {
  const section = Object.hasOwn(sections, hash) ? sections[hash] : null;
  const indicatorRoute = indicatorRoutes.has(hash);
  const routeMission = missionRoutes.get(hash);
  const active = indicatorRoute || routeMission ? 'indicators' : section ?? (views.has(hash) ? hash : 'home');

  for (const id of views) byId(id).hidden = id !== active;
  for (const link of destinations) {
    if (link.dataset.view === active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }

  if (routeMission) {
    byId('mission').value = routeMission;
    byId('dimension').value = 'all';
    byId('indicator-search').value = '';
    renderIndicators();
  }
  if (indicatorRoute && !byId(hash)) {
    byId('mission').value = byId('dimension').value = 'all';
    byId('indicator-search').value = '';
    renderIndicators();
  }
  if (section || indicatorRoute) byId(hash).open = true;
  if (!moveFocus) return;
  const target = section || indicatorRoute ? byId(hash).querySelector('summary') : byId(active + '-title');
  target.focus({ preventScroll: true });
  if (section || indicatorRoute) target.scrollIntoView({ block: 'start' });
  else window.scrollTo({ top: 0 });
}

document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
  const route = link.hash.slice(1);
  if (!views.has(route) && !Object.hasOwn(sections, route) && !indicatorRoutes.has(route) && !missionRoutes.has(route)) return;
  event.preventDefault();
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


function renderPeriod() {
  byId('overview-status').textContent = periods[periodIndex]?.label ?? 'در انتظار سنجش';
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
const initialRoute = location.hash.slice(1);
showRoute(initialRoute);
if (indicatorRoutes.has(initialRoute) || Object.hasOwn(sections, initialRoute)) {
  const settleInitialFragment = () => requestAnimationFrame(() => {
    if (location.hash.slice(1) !== initialRoute) return;
    if (indicatorRoutes.has(initialRoute) && document.activeElement === document.body) {
      showRoute(initialRoute, true);
    } else {
      byId(initialRoute)?.scrollIntoView({ block: 'start' });
    }
  });
  if (document.readyState === 'complete') settleInitialFragment();
  else window.addEventListener('load', settleInitialFragment, { once: true });
}

// Blank central values are missing, not measured zero.
function centralNumber(raw) {
  if (typeof raw !== 'number' && (typeof raw !== 'string' || raw.trim() === '')) return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

window.addEventListener('hb-sus-central-values',event=>{
 const d=event.detail;if(!d||!Array.isArray(d.periods)||!Array.isArray(d.values))return;
 periods.splice(0,periods.length,...d.periods.map(p=>({id:p.id,label:p.label})));
 for(const i of indicators){i.values=periods.map(p=>{const r=d.values.find(v=>v.period_id===p.id&&v.indicator_id===i.id);return centralNumber(r?.value)});const first=d.values.find(v=>v.indicator_id===i.id);i.weak=centralNumber(first?.weak);i.target=centralNumber(first?.target);}
 allScores=periods.map((_,index)=>calculateIndex(indicators,index));
 periodIndex=periods.length-1;
 periodSelect.replaceChildren(...periods.map(p=>{const o=element('option','',p.label);o.value=p.id;return o}));
 byId('period-filter').hidden=!periods.length;
 if(periods.length)periodSelect.value=periods[periodIndex].id;
 renderPeriod();
});