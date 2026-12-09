import { periods, missions, dimensions, indicators, roadmap } from './data.js?v=2';
import { normalize, calculateIndex } from './model.js?v=2';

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

function renderScores() {
  const score = allScores[periodIndex];
  if (!score) {
    byId('scores').replaceChildren(
      scoreCard('ایندکس پایداری', null, 'در انتظار دادهٔ معتبر', true),
      scoreCard(dimensions.internal, null, 'منابع و تداوم خدمات'),
      scoreCard(dimensions.outcomes, null, 'نتایج و دسترسی به خدمات'),
      scoreCard('پوشش داده', null, 'دورهٔ سنجش ثبت نشده است')
    );
    const message = element('div', 'empty-trend');
    message.append(element('strong', '', 'روند هنوز در دسترس نیست'),
      element('p', '', 'روند پس از ثبت سنجش‌های قابل مقایسه نمایش داده می‌شود.'));
    byId('trend').replaceChildren(message);
    return;
  }
  const count = part => `${whole.format(part.present)} از ${whole.format(part.count)} شاخص دارای داده`;
  byId('scores').replaceChildren(
    scoreCard('ایندکس پایداری', score.score, 'امتیاز از ۱۰۰', true),
    scoreCard(dimensions.internal, score.internal.score, count(score.internal)),
    scoreCard(dimensions.outcomes, score.outcomes.score, count(score.outcomes)),
    scoreCard('پوشش داده', score.count ? 100 * score.present / score.count : null, `درصد · ${count(score)}`)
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
    if (score === null) return [{ item, text: item.criticalBelow ? 'دادهٔ حیاتی در دسترس نیست' : 'دادهٔ ناکافی', style: 'unavailable' }];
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

function renderIndicators() {
  const mission = byId('mission').value;
  const dimension = byId('dimension').value;
  const items = indicators.filter(item => (mission === 'all' || item.mission === mission) &&
    (dimension === 'all' || item.dimension === dimension));
  byId('indicator-period').textContent = periods[periodIndex]?.label ?? 'شناسنامه‌های پیشنهادی';
  byId('indicator-count').textContent = `${whole.format(items.length)} شاخص`;
  byId('indicator-list').replaceChildren(...items.map(item => {
    const details = element('details', 'indicator');
    details.name = 'indicator';
    const value = item.values?.[periodIndex] ?? null;
    const summary = element('summary');
    summary.append(element('strong', '', item.title), element('span', 'metric-value', metricText(value, item.unit)));
    const body = element('div', 'indicator-body');
    body.append(definitionList([
      ['مأموریت و بُعد', `${missions[item.mission]} · ${dimensions[item.dimension]}`],
      ['تعریف سنجش', item.definition],
      ['واحد سنجش', item.unit],
      ['حد و هدف سنجش', Number.isFinite(item.weak) && Number.isFinite(item.target)
        ? `${metricText(item.weak, item.unit)} · ${metricText(item.target, item.unit)}` : 'در انتظار تأیید'],
      ['امتیاز از ۱۰۰', scoreText(normalize(value, item.weak, item.target))],
      ['منبع پیشنهادی', item.source],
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

const tabs = [...document.querySelectorAll('[role="tab"]')];
const sectionIds = tabs.map(tab => tab.getAttribute('aria-controls'));

function openTab(requested, { focus = false, updateUrl = false } = {}) {
  const active = sectionIds.includes(requested) ? requested : 'overview';
  for (const tab of tabs) {
    const id = tab.getAttribute('aria-controls');
    const selected = id === active;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    byId(id).hidden = !selected;
    if (selected && focus) tab.focus();
  }
  if (updateUrl && location.hash !== '#' + active) history.pushState(null, '', '#' + active);
}

for (const tab of tabs) {
  tab.addEventListener('click', () => openTab(tab.getAttribute('aria-controls'), { updateUrl: true }));
}

document.querySelector('.tabs').addEventListener('keydown', event => {
  const index = tabs.indexOf(event.target);
  if (index < 0) return;
  const next = {
    ArrowLeft: (index + 1) % tabs.length,
    ArrowRight: (index + tabs.length - 1) % tabs.length,
    Home: 0, End: tabs.length - 1
  }[event.key];
  if (next === undefined) return;
  event.preventDefault();
  openTab(sectionIds[next], { focus: true, updateUrl: true });
});

document.querySelector('[data-open-tab]').addEventListener('click', event => {
  openTab(event.currentTarget.dataset.openTab, { focus: true, updateUrl: true });
});

window.addEventListener('hashchange', () => openTab(location.hash.slice(1)));

function renderPeriod() {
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
renderRoadmap();
renderPeriod();
openTab(location.hash.slice(1));
