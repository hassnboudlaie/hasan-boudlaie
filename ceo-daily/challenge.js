'use strict';

const by = id => document.getElementById(id);
const write = (id, value) => { by(id).textContent = value; };
const formatNumber = new Intl.NumberFormat('fa-IR');
const fa = n => formatNumber.format(n);
const storageKey = 'hb-ceo-daily-progress-v1';
const clock = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Tehran', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', hourCycle: 'h23'
});

function tehranTime() {
  const { year, month, day, hour } = Object.fromEntries(
    clock.formatToParts(new Date()).map(({ type, value }) => [type, value])
  );
  return { date: `${year}-${month}-${day}`, hour: Number(hour) };
}

function previousDay(date) {
  const day = new Date(date + 'T12:00:00Z');
  day.setUTCDate(day.getUTCDate() - 1);
  return day.toISOString().slice(0, 10);
}

function readProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
    return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
  } catch {
    return {};
  }
}

let released, active, room, watching = false, ephemeral = false;
let progress = readProgress();

function wonBadgeForPrevious(previous) {
  const run = previous.game;
  if (!run) return false;
  const oldMoves = ['cash','operations','operations','customers',null].map(boost => ({boost}));
  const choices = [{score:16,needs:{lever:'operations',penalty:4}},
    {score:30,needs:{lever:'customers',penalty:6}},{score:8}];
  const oldDay = {...active, game:{...active.game, moves:oldMoves, update:{choices}}};
  return CeoDecisionRoom.evaluate(oldDay, run)?.total >= 85;
}

function progressId(day) {
  return day.revision ? day.id + '@' + day.revision : day.id;
}

function answerFor(day) {
  const answer = progress[progressId(day)];
  return answer && Number.isInteger(answer.choice) && day.options[answer.choice] &&
    typeof answer.on === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(answer.on) ? answer : null;
}

function recordAnswer(choice, game) {
  if (!ephemeral) progress = { ...progress, ...readProgress() };
  const saved = answerFor(active);
  if (saved && (!game || CeoDecisionRoom.evaluate(active, saved.game))) return saved;
  progress[progressId(active)] = { ...(saved || { choice, on: tehranTime().date }), ...(game ? { game } : {}) };
  try {
    localStorage.setItem(storageKey, JSON.stringify(progress));
  } catch {
    ephemeral = true;
  }
  return progress[progressId(active)];
}

function renderProgress() {
  const completed = released.filter(answerFor);
  const completedDates = new Set(completed.map(day => answerFor(day).on));
  let pivot = tehranTime().date;
  let streak = 0;
  if (!completedDates.has(pivot)) pivot = previousDay(pivot);
  while (completedDates.has(pivot)) {
    streak++;
    pivot = previousDay(pivot);
  }
  write('done', fa(completed.length));
  write('streak', fa(streak) + ' روز');
  const wonBadge = day => {
    const outcome = CeoDecisionRoom.evaluate(day, answerFor(day)?.game);
    return outcome && outcome.total >= day.game.badge.threshold;
  };
  write('xp', fa(completed.reduce((total, day) => total + 10 + day.options[answerFor(day).choice].grade + (wonBadge(day) ? 5 : 0), 0)));
  const previous = progress[active.id];
  if (active.id === 1 && active.revision === 2 && Number.isInteger(previous?.choice) && active.options[previous.choice] && previous.on) {
    const points = 10 + active.options[previous.choice].grade + (wonBadgeForPrevious(previous) ? 5 : 0);
    write('badge', 'سه مشتری، یک محموله · نسخهٔ قبلی · ' + fa(points) + ' امتیاز');
    by('badge').hidden = false;
  } else by('badge').hidden = true;
  by('milestone').hidden = true;
}

function renderChoice(i, interactive) {
  const option = active.options[i];
  if (interactive && !watching) recordAnswer(i);
  for (const [j, button] of [...by('choices').children].entries()) {
    button.setAttribute('aria-pressed', String(j === i));
  }
  write('feedback-title', option.grade === 15 ? 'انتخاب مناسب‌تر با اطلاعات فعلی' : 'این انتخاب چه پیامدی دارد؟');
  write('why', option.why);
  write('next', option.next);
  const scored = answerFor(active)?.choice;
  const message = watching ? 'حالت تماشا · بدون امتیاز' : scored === i
    ? `${fa(option.grade + 10)} امتیاز · ${fa(10)} تکمیل + ${fa(option.grade)} تصمیم`
    : 'پیامد گزینهٔ دیگر · امتیاز تلاش اول محفوظ است.';
  write('scored', message + (ephemeral ? ' · ذخیرهٔ این مرورگر در دسترس نیست.' : ''));
  by('feedback').hidden = false;
  by('insight-box').hidden = false;
  by('shift').hidden = !active.shift?.length;
  by('footer').hidden = false;
  renderProgress();
  if (interactive) by('feedback').focus();
}

function addMetric(metric) {
  const outer = document.createElement('div');
  const label = document.createElement('span');
  const value = document.createElement('strong');
  const line = document.createElement('div');
  outer.className = 'metric';
  label.textContent = metric.label;
  value.textContent = metric.value;
  line.append(label, value);
  outer.append(line);
  if (Number.isFinite(metric.bar)) {
    const bar = document.createElement('progress');
    bar.max = 100;
    bar.value = metric.bar;
    bar.setAttribute('aria-label', metric.label);
    outer.append(bar);
  }
  by('metrics').append(outer);
}

function renderArchive(latest, today) {
  by('latest-link').hidden = latest === active;
  by('return-link').hidden = latest === active;
  for (const day of [...released].reverse()) {
    const link = document.createElement('a');
    link.href = '?day=' + day.id;
    link.textContent = `روز ${fa(day.id)} · ${day.title}${day.date === today ? ' (امروز)' : ''}`;
    if (day === active) link.setAttribute('aria-current', 'page');
    by('archive-list').append(link);
  }
}

function prepareShift() {
  if (!active.shift?.length) return;
  by('condition').add(new Option('شرایط پایهٔ پرونده', ''));
  active.shift.forEach((scenario, i) => by('condition').add(new Option(scenario.label, String(i))));
  by('condition').addEventListener('change', event => {
    const selected = event.target.value;
    write('consequence', selected === '' ? '' : active.shift[Number(selected)].effect);
  });
}

function show(days) {
  const { date, hour } = tehranTime();
  released = days.filter(day => day.date < date || (day.date === date && (day.id === 1 || hour >= 7)));
  const latest = released.at(-1);
  if (!latest) {
    write('loading', 'اولین چالش پس از انتشار اینجا نمایش داده می‌شود.');
    return;
  }
  const id = new URL(location.href).searchParams.get('day');
  active = released.find(day => String(day.id) === id) || latest;
  write('day', 'روز ' + fa(active.id));
  write('edition', active.date === date ? 'چالش امروز' : active === latest ? 'آخرین چالش' : 'آرشیو');
  for (const key of ['title','minutes','hook','story','topic','question','insight','trap','takeaway']) write(key, active[key]);

  by('reflection').hidden = !active.reflection;
  write('reflection', active.reflection || '');
  by('decision-stage').hidden = !active.shift?.length;
  const scene = by('scene');
  scene.addEventListener('error', () => { scene.src = 'scene.svg'; }, { once: true });
  scene.src = active.image || 'scene.svg';
  scene.alt = active.imageAlt || '';
  write('latest', latest.date === date ? 'چالش امروز منتشر شده است.' : 'فهرست چالش‌های منتشرشده');
  write('return-copy', active === latest
    ? active.teaser || 'چالش تازه پس از انتشار، ساعت ۷ صبح به وقت تهران در همین صفحه در دسترس است.'
    : 'می‌توانید آخرین چالش منتشرشده را هم تجربه کنید.');

  active.metrics.forEach(addMetric);
  active.options.forEach((option, i) => {
    const button = document.createElement('button');
    const number = document.createElement('span');
    number.className = 'opt-number';
    number.textContent = fa(i + 1);
    button.type = 'button';
    button.className = 'opt';
    button.setAttribute('aria-pressed', 'false');
    button.append(number, document.createTextNode(option.label));
    button.addEventListener('click', () => renderChoice(i, true));
    by('choices').append(button);
  });
  renderArchive(latest, date);
  if (active.game) {
    document.body.classList.add('game-enabled');
    by('context').open = false;
    by('decision').hidden = true;
    by('decision-room').hidden = false;
    by('start').href = '#decision-room';
    const library = by('library');
    library.append(by('archive'), by('settings'));
    by('menu').onclick = () => library.showModal();
    by('close').onclick = () => library.close();
    write('start', 'بررسی مسئله  ←');
    by('watch').hidden = true;
    by('edition').hidden = true;
    by('hero-steps').append(CeoDecisionRoom.legend(active.game.rounds));
    by('hero-steps').hidden = false;
    room = CeoDecisionRoom.mount(by('decision-room'), active, {
      getSaved: () => answerFor(active)?.game,
      canPersist: () => !ephemeral,
      onMode: mode => {
        watching = mode === 'watch';
        by('watch').setAttribute('aria-pressed', String(watching));
      },
      onComplete: run => {
        const answer = recordAnswer(run.move, run);
        renderProgress();
        by('footer').hidden = false;
        return answer?.game;
      }
    });
    if (answerFor(active)?.game) by('footer').hidden = false;
  }
  prepareShift();
  by('app').hidden = false;
  by('loading').hidden = true;
  renderProgress();
  const answer = answerFor(active);
  if (answer && !room) renderChoice(answer.choice, false);
}

function clearFeedback() {
  for (const id of ['feedback', 'shift', 'insight-box', 'footer']) by(id).hidden = true;
  for (const button of by('choices').children) button.setAttribute('aria-pressed', 'false');
  by('insight-box').open = false;
  by('condition').value = '';
  write('consequence', '');
}

function enterDecision(watch) {
  if (room) {
    watching = watch;
    by('watch').setAttribute('aria-pressed', String(watch));
    if (watch) room.start('watch');
    else room.enter();
    return;
  }
  if (watching !== watch) {
    watching = watch;
    clearFeedback();
    const answer = answerFor(active);
    if (!watch && answer) renderChoice(answer.choice, false);
  }
  by('watch').setAttribute('aria-pressed', String(watching));
  by('watch-note').hidden = !watching;
  by('decision').scrollIntoView();
  by('question').focus({ preventScroll: true });
}

by('start').addEventListener('click', event => {
  event.preventDefault();
  enterDecision(false);
});
by('watch').addEventListener('click', () => enterDecision(room ? true : !watching));
by('clear').addEventListener('click', () => {
  by('confirm-clear').hidden = false;
  by('confirm-clear').focus();
});
by('confirm-clear').addEventListener('click', () => {
  try {
    localStorage.removeItem(storageKey);
    CeoToday.clear();
    ephemeral = false;
  } catch {
    ephemeral = true;
  }
  progress = {};
  renderProgress();
  clearFeedback();
  room?.home();
  watching = false;
  by('watch').setAttribute('aria-pressed', 'false');
  by('confirm-clear').hidden = true;
  write('status', ephemeral ? 'پیشرفت نمایش‌داده‌شده پاک شد؛ دسترسی به حافظهٔ مرورگر ممکن نبود.' : 'پیشرفت پاک شد.');
  by('clear').focus();
});
window.addEventListener('storage', event => {
  if (!released?.length || ephemeral || (event.key !== storageKey && event.key !== null)) return;
  progress = readProgress();
  renderProgress();
  if (watching || room) return;
  const answer = answerFor(active);
  if (answer) renderChoice(answer.choice, false);
  else clearFeedback();
});

fetch('days.json', { cache: 'no-cache' })
  .then(response => {
    if (!response.ok) throw new Error('Challenge data unavailable');
    return response.json();
  })
  .then(show)
  .catch(() => {
    write('loading', 'چالش بارگیری نشد.');
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.className = 'minor';
    retry.textContent = 'تلاش دوباره';
    retry.onclick = () => location.reload();
    by('loading').append(' ', retry);
  });
