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

function recordAnswer(choice, game, handoverRun) {
  if (!ephemeral) progress = { ...progress, ...readProgress() };
  const saved = answerFor(active);
  if (saved && (!game || CeoDecisionRoom.evaluate(active, saved.game))) return saved;
  progress[progressId(active)] = { ...(saved || { choice, on: tehranTime().date, ...(handoverRun ? { handoverRun } : {}) }), ...(game ? { game } : {}) };
  try {
    localStorage.setItem(storageKey, JSON.stringify(progress));
  } catch {
    ephemeral = true;
  }
  return progress[progressId(active)];
}

function completionDate(day) {
  const answer = answerFor(day);
  if (!answer) return null;
  if (!day.quick || day.id === 2) return answer.on;
  return typeof answer.completedOn === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(answer.completedOn)
    ? answer.completedOn : null;
}

function recordQuickCompletion(choice, taskIndex) {
  const answer = recordAnswer(choice);
  if (completionDate(active)) return;
  const branch = active.quick?.choices?.find(c => c.key === choice);
  const completedPath = branch && Number.isInteger(taskIndex) && branch.tasks[taskIndex] ? {v:1, choice, task:taskIndex} : null;
  progress[progressId(active)] = {...answer, completedOn: tehranTime().date, ...(completedPath ? {completedPath} : {})};
  try {
    localStorage.setItem(storageKey, JSON.stringify(progress));
  } catch {
    ephemeral = true;
  }
}

function renderProgress() {
  by("storage-warning").hidden = !ephemeral;
  const completedDates = new Set(released.map(completionDate).filter(Boolean));
  let pivot = tehranTime().date;
  let streak = 0;
  if (!completedDates.has(pivot)) pivot = previousDay(pivot);
  while (completedDates.has(pivot)) {
    streak++;
    pivot = previousDay(pivot);
  }
  write('done', fa(released.filter(completionDate).length));
  write('streak', fa(streak) + ' روز');
  const wonBadge = day => {
    const outcome = CeoDecisionRoom.evaluate(day, answerFor(day)?.game);
    return outcome && outcome.total >= day.game.badge.threshold;
  };
  by('xp').parentElement.hidden = Boolean(active.quick);
  if (!active.quick) write('xp', fa(released.filter(answerFor).reduce((total, day) => total + 10 + day.options[answerFor(day).choice].grade + (wonBadge(day) ? 5 : 0), 0)));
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
  for (const id of ['latest-link', 'return-link']) {
    const link = by(id);
    link.href = '?day=' + encodeURIComponent(latest.id);
    link.hidden = latest === active;
  }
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
    if (active.id === 2 && active.quick) {
      room = handover();
    } else if (active.quick) {
      room = quickCase();
    } else {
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
  }
  prepareShift();
  by('app').hidden = false;
  by('loading').hidden = true;
  renderProgress();
  const answer = answerFor(active);
  if (answer && !room) renderChoice(answer.choice, false);
  if (new URL(location.href).searchParams.get('archive') === '1') {
    by('archive').open = true;
    if (active.game) by('library').showModal();
    else by('archive').scrollIntoView({block:'start'});
  }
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


function sourceSupplements(parent, source) {
  for (const support of Array.isArray(source?.secondary)?source.secondary:[]) {
    if (!support||!/^https:\/\//.test(support.url)||!support.title) continue;
    const block=document.createElement('div');block.className='source-supplement';
    const a=document.createElement('a');a.textContent=[support.title,support.publisher,support.date].filter(Boolean).join(' · ');a.href=support.url;a.target='_blank';a.rel='noopener noreferrer';
    const p=document.createElement('p');p.textContent=support.note||'';block.append(a,p);parent.append(block);
  }
}
function executiveDebrief(parent, day, review = {}) {
  parent.querySelector('.hb-debrief')?.remove();
  const section=document.createElement('section');section.className='hb-debrief';section.setAttribute('aria-label','جمع‌بندی پرونده');
  const add=(tag,text,root=section)=>{const el=document.createElement(tag);el.textContent=text;root.append(el);return el};
  add('small','✓ تمرین تصمیم‌گیری تکمیل شد');
  if(ephemeral){const warning=add('p','ذخیرهٔ این مرورگر در دسترس نیست؛ نتیجه در مسیر رشد ثبت نشده است.');warning.setAttribute('role','status');warning.style.color='#7a2c20';}
  add('h2','جمع‌بندی مدیرعامل');
  if (review.decision) { add('h3','تصمیم و بازنگری شما'); add('p',review.decision); }
  if (review.analysis) { add('h3','تحلیل تصمیم'); add('p',review.analysis); }
  if (day.conclusion) { add('h3','نتیجهٔ این پرونده');add('p',day.conclusion); }
  const preferred=day.options.find(o=>o.grade===15);
  if(day.id!==2&&preferred&&review.choice!==undefined&&day.options[review.choice]?.grade!==15){
    add('h3','گزینهٔ مناسب‌تر با فرض‌های این پرونده');add('p',preferred.label);
  }
  for(const [label,value] of [['درس مدیریتی',day.insight],['خطای رایج',day.trap],['اقدام در سازمان شما',day.takeaway],['سؤال برای تأمل',day.reflection]]){if(value){add('h3',label);add('p',value)}}
  if(day.source){
    const ref=add('details','');add('summary','پشتوانهٔ علمی و حرفه‌ای',ref);
    if(/^https:\/\//.test(day.source.url)){const link=add('a',[day.source.title,day.source.publisher,day.source.date].filter(Boolean).join(' · '),ref);link.href=day.source.url;link.target='_blank';link.rel='noopener noreferrer';}
    add('p',day.source.note,ref);sourceSupplements(ref,day.source);
  }
  const reflect=add('a','تأمل درباره همین تصمیم');reflect.href='think/?day='+day.id;
  const link=add('a','مشاهده مسیر رشد و سوابق');link.href='growth/';
  const btn=add('button','داشبورد پیشرفت من');btn.type='button';btn.onclick=()=>location.assign(ephemeral?'dashboard/':'dashboard/?review='+day.id+'#decision-review');
  parent.append(section);
}
function quickCase() {
  const data = active.quick;
  const panel = document.createElement('section');
  panel.className = 'quick';
  panel.innerHTML = `
    <div class="quick-photo"><span></span><h1></h1></div>
    <div class="quick-body">
      <p class="story"></p>
      <div class="cash-line"><span class="funds"></span><span class="reserve"></span><small></small></div>
      <div class="cash-meter" aria-hidden="true"></div>
      <div class="quick-answer" aria-live="polite"></div>
      <div class="quick-options"><h2 tabindex="-1"></h2></div>
      <button type="button" class="subtle resume-review" hidden>مرور نتیجهٔ ثبت‌شده</button>
      <div class="quick-more" hidden>
        <div class="delegation">
          <p></p><div class="person" aria-hidden="true">یک کارشناس</div>
          <div class="tasks"></div>
        </div>
        <button class="team back">بازگشت به تصمیم من</button>
        <button class="again" aria-expanded="false" aria-controls="quick-comparison">مقایسهٔ سه تصمیم</button>
        <div class="compare" id="quick-comparison" hidden></div>
        <small class="next-case"></small>
      </div>
    </div>`;
  const find = selector => panel.querySelector(selector);
  const hero = document.querySelector('.hero');
  hero.hidden = true;
  hero.before(panel);
  const photo = find('.quick-photo');
  photo.style.backgroundImage = 'linear-gradient(0deg,#102125ec,transparent 95%),url("' + active.image + '")';
  find('.quick-photo span').textContent = 'روز ' + fa(active.id) + ' · ' + data.time + ' · سناریوی فرضی';
  find('h1').textContent = active.title;
  const board = by('decision-room');
  const footer = by('footer');
  const options = find('.quick-options');
  const output = find('.quick-answer');
  const more = find('.quick-more');
  const meter = find('.cash-meter');
  const team = find('.team');
  const delegation = find('.delegation');
  const tasks = find('.tasks');
  const story = find('.story');
  const comparison = find('.compare');
  const again = find('.again');
  const resume = find('.resume-review');
  function savedReview() {
    const answer = answerFor(active);
    const path = answer?.completedPath;
    if (!completionDate(active) || path?.v !== 1 || !Number.isInteger(path.choice) || !Number.isInteger(path.task)) return null;
    const choice = data.choices.find(c => c.key === path.choice);
    return choice?.tasks[path.task] ? {choice, report: choice.tasks[path.task]} : null;
  }
  resume.onclick = () => {
    const saved = savedReview();
    if (saved) showResult(saved.choice, saved.report, true);
    else resume.hidden = true;
  };
  story.textContent = active.narrative || active.hook;
  find('.reserve').textContent = data.reserve + ' ' + fa(data.target);
  find('.cash-line small').textContent = data.unit;
  find('.quick-options h2').textContent = data.question;
  if (data.actor) find('.person').textContent = data.actor;
  let context,stepSource;
  if (active.source) {
    context = document.createElement('details');
    const summary = document.createElement('summary');
    const text = document.createElement('p');
    summary.textContent = 'جزئیات دوراهی';
    text.textContent = active.story;
    const objective=document.createElement('p');objective.className='learning-objective';objective.textContent='هدف تمرین: '+(active.objective||active.topic);
    context.append(summary, objective, text);
    story.after(context);
    const source = document.createElement('details');stepSource=source;
    const title = document.createElement('summary');
    const link = document.createElement('a');
    const note = document.createElement('p');
    title.textContent = 'پشتوانهٔ تصمیم';
    link.textContent = [active.source.title, active.source.publisher, active.source.date].filter(Boolean).join(' · ');
    if (/^https:\/\//.test(active.source.url)) link.href = active.source.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    note.textContent = active.source.note;
    source.append(title, link, note);sourceSupplements(source,active.source);
    more.append(source);
  }
  find('.delegation p').textContent = data.prompt;
  find('.next-case').textContent = 'پروندهٔ بعدی · ' + active.teaser;
  meter.style.setProperty('--target', data.target / data.initial * 100 + '%');

  function updateCash(value, label = data.metric) {
    find('.funds').textContent = label + ' ' + fa(value);
    meter.style.setProperty('--balance', value / data.initial * 100 + '%');
    meter.classList.toggle('shortfall', value < data.target);
  }
  function reset() {
    drawEvidence(null, null);
    story.hidden = false;
    if (context) context.hidden = false;
    output.replaceChildren();
    updateCash(data.initial, data.initialLabel || data.metric);
    options.hidden = false;
    resume.hidden = !savedReview();
    more.hidden = true;
    comparison.hidden = true;
    again.setAttribute("aria-expanded", "false");
  }
  const evidence = data.evidence;
  let boardCard;
  const cashReview = data.cashReview;
  if (evidence || cashReview) {
    panel.classList.add('quick-evidence-case');
    if (evidence?.followupQuestion && !/؟$/.test(data.prompt.trim())) {
      const question = document.createElement('p');
      question.textContent = evidence.followupQuestion;
      delegation.querySelector('.tasks').before(question);
    }
    boardCard = document.createElement('section');
    boardCard.className = 'case-evidence';
    boardCard.setAttribute('aria-label', 'شواهد تصمیم');
    find('.cash-line').hidden = true;
    meter.hidden = true;
    output.before(boardCard);
  }
  function drawCashReview(choice, report) {
    const node = (tag, cls, txt) => {
      const el = document.createElement(tag);
      if (cls) el.className = cls;
      if (txt) el.textContent = txt;
      return el;
    };
    const dash = n => n<0 ? fa(-n)+' زیر کف' : n>0 ? fa(n)+' بالای کف' : 'در حد کف';
    boardCard.replaceChildren(node('small','case-evidence-step',!choice?'۱ از ۳ · پیش از مذاکره':report?'۳ از ۳ · شرط تصمیم':'۲ از ۳ · شرایط تازه'));
    boardCard.append(node('h2','',choice?cashReview.after:cashReview.first));
    boardCard.append(node('p','cash-floor','ارقام فرضی، میلیارد تومان · کف مصوب: '+fa(data.target)));
    const matrix = node('ul','cash-review-options');
    data.choices.forEach((row,i)=>{
      const item=node('li',row===choice?'current':'');
      const detail=node('div','');
      detail.append(node('b','',row.short),node('small','',cashReview.tradeoffs[i]));
      const amount=node('div','cash-review-amount');
      const update=row.balance-(choice && i<2?cashReview.delta:0);
      if (choice && i<2) amount.append(node('small','cash-before','قبل: '+fa(row.balance)));
      amount.append(node('b',update<data.target?'below':'above',fa(update)),node('small','',dash(update-data.target)));
      item.append(detail,amount);
      matrix.append(item);
    });
    boardCard.append(matrix);
    if (!report) return;
    const i=data.choices.indexOf(choice),j=choice.tasks.indexOf(report);
    const result=node('div','cash-review-result');
    result.append(node('p','cash-review-decision',fa(report[1])+' میلیارد · '+dash(report[1]-data.target)),node('small','',cashReview.outcomes[i][j]));
    const minutes=node('div','cash-review-minutes');
    minutes.append(node('h3','','متن پیشنهادی برای صورت‌جلسه'),node('p','',cashReview.minutes[i][j]));
    boardCard.append(result,minutes);
  }
  function drawEvidence(choice, report) {
    if (!boardCard) return;
    if (cashReview) { drawCashReview(choice, report); return; }
    const node = (tag, cls, txt) => {
      const el = document.createElement(tag);
      if (cls) el.className = cls;
      if (txt) el.textContent = txt;
      return el;
    };
    const rows = choice ? evidence.revised : evidence.opening;
    const step = !choice ? '۱ از ۳ · تصمیم اولیه' : report ? '۳ از ۳ · نتیجهٔ بازنگری' : '۲ از ۳ · خبر تازه';
    const bar = node('div', 'case-evidence-bar');
    bar.setAttribute('aria-hidden', 'true');
    const list = node('ul', 'case-evidence-list');
    for (const row of rows) {
      const tone = ['confirmed','pending','outside'].includes(row.tone) ? row.tone : 'outside';
      const swatch = node('span', 'ev-' + tone);
      swatch.style.flexGrow = String(row.count);
      bar.append(swatch);
      const li = node('li', 'ev-' + tone);
      li.append(node('b', '', fa(row.count)), node('span', '', row.label));
      list.append(li);
    }
    boardCard.replaceChildren(node('small','case-evidence-step',step), node('h2','',evidence.subject), bar, list);
    if (choice) boardCard.append(node('p','case-evidence-source',evidence.reason));
    if (choice) {
      const rank = data.choices.indexOf(choice);
      const task = report ? choice.tasks.indexOf(report) : -1;
      const label = task < 0 ? evidence.firstLabels[rank] : evidence.outcomeLabels[rank][task];
      const box = node('p','case-evidence-decision');
      box.append(node('span','',label),node('b','',fa(report ? report[1] : choice.balance)));
      boardCard.append(box);
    }
  }
  let selected;
  function showResult(choice, report, reviewing = false) {
    selected = choice;
    const [label, cash, title, detail] = report || [choice.short, choice.balance, choice.title, choice.detail];
    story.hidden = true;
    if (context) context.hidden = true;
    options.hidden = true;
    resume.hidden = true;
    more.hidden = false;
    if(stepSource)stepSource.hidden=Boolean(report);
    delegation.hidden = Boolean(report);
    team.hidden = !report;
    comparison.hidden = true;
    again.setAttribute("aria-expanded", "false");
    again.textContent = 'مقایسهٔ سه تصمیم';
    find('.next-case').hidden = !report;
    updateCash(cash);
    drawEvidence(choice, report);
    const decision = document.createElement('small');
    decision.textContent = report ? choice.short + ' ← ' + label : 'تصمیم شما · ' + label;
    const heading = document.createElement('h2');
    heading.textContent = title;
    heading.tabIndex = -1;
    const note = document.createElement('p');
    note.textContent = detail;
    output.replaceChildren(decision, heading, note);
    tasks.replaceChildren();
    if (!report) {
      for (const task of choice.tasks) {
        const control = document.createElement('button');
        control.textContent = task[0];
        control.onclick = () => showResult(choice, task);
        tasks.append(control);
      }
    }
    if (report) {
      if (!reviewing) recordQuickCompletion(choice.key, choice.tasks.indexOf(report));
      renderProgress();
      executiveDebrief(output,active,{choice:choice.key,decision:choice.label+'؛ بازنگری: '+label,analysis:active.options[choice.key].why+' '+detail});
    }
    heading.focus({preventScroll:true});
  }
  function choose(choice) {
    recordAnswer(choice.key);
    renderProgress();
    showResult(choice);
  }
  for (const choice of data.choices) {
    const button = document.createElement('button');
    button.textContent = choice.label;
    button.onclick = () => choose(choice);
    options.append(button);
    const row = document.createElement('button');
    row.textContent = choice.short + ' · ' + choice.title;
    row.onclick = () => choose(choice);
    comparison.append(row);
  }
  const restart = document.createElement('button');
  restart.textContent = 'خواندن دوبارهٔ پرونده';
  restart.onclick = () => {
    reset();
    const question = options.querySelector('h2');
    question.focus({preventScroll:true});
    question.scrollIntoView({block:'start', behavior:'instant'});
  };
  comparison.append(restart);
  team.onclick = () => showResult(selected);
  again.onclick = () => {
    comparison.hidden = !comparison.hidden;
    again.setAttribute('aria-expanded', String(!comparison.hidden));
    delegation.hidden = !comparison.hidden || !team.hidden;
    again.textContent = comparison.hidden ? 'مقایسهٔ سه تصمیم' : 'بستن مقایسه';
    if (!comparison.hidden) comparison.scrollIntoView({block:'nearest'});
  };
  reset();
  const person = panel.querySelector('.person');
  let target;
  person.onclick = () => tasks.firstElementChild?.focus();
  person.onpointerdown = event => {
    if (!event.isPrimary) return;
    person.setPointerCapture(event.pointerId);
    const origin = person.getBoundingClientRect();
    person.onpointermove = move => {
      person.style.transform = 'translate(' + (move.clientX-origin.left-origin.width/2) + 'px,' + (move.clientY-origin.top-origin.height/2) + 'px)';
      target = [...tasks.children].find(task => {
        const rect = task.getBoundingClientRect();
        return move.clientX >= rect.left && move.clientX <= rect.right && move.clientY >= rect.top && move.clientY <= rect.bottom;
      });
      for (const task of tasks.children) task.classList.toggle('over', task === target);
    };
  };
  function clearDrag() {
    person.onpointermove = null;
    person.style.transform = '';
    for (const task of tasks.children) task.classList.remove('over');
    target = null;
  };
  person.onlostpointercapture = clearDrag;
  person.onpointercancel = clearDrag;
  person.onpointerup = () => {
    const task = target;
    clearDrag();
    task?.click();
  };
  board.hidden = true;
  footer.hidden = true;
  document.body.classList.remove('in-game');
  return {home:reset, enter:reset};
}

function handover() {
  const panel = document.createElement('section');
  panel.className = 'quick handover';
  const hero = document.querySelector('.hero');
  hero.hidden = true;
  hero.before(panel);
  by('decision-room').hidden = true;
  by('footer').hidden = true;
  const jobs = [
    ['ارسال سفارش‌ها','فردا ۷ صبح','سرپرست شیفت'],
    ['رسیدگی به مرجوعی‌ها','فردا ۹ صبح','مسئول خدمات مشتری'],
    ['گزارش هفتگی','سه روز دیگر','تحلیلگر فروش']
  ];
  const selected = new Set();
  let tested;
  let executionVerified = false;
  let previous;
  function screen(step, title, copy) {
    panel.innerHTML = `<div class="phase"><small>روز ۲ · شرکت پخش مواد غذایی · فرضی</small>
      <div class="rail" aria-hidden="true">${[1,2,3].map(n=>n<=step?'<i class="lit"></i>':'<i></i>').join('')}</div>
      <h1 tabindex="-1">${title}</h1></div><div class="quick-body"><p>${copy}</p></div>`;
    panel.querySelector('h1').focus({preventScroll:true});
    window.scrollTo(0,0);
    return panel.querySelector('.quick-body');
  }
  function control(parent, label, name, fn) {
    const button = document.createElement('button');
    button.className = name;
    button.textContent = label;
    button.onclick = fn;
    parent.append(button);
    return button;
  }
  function start() {
    selected.clear();
    const body = screen(1,'«فردا دیگر اینجا نیستم.»','مدیر عملیات در آخرین شیفتش فقط برای دو کار وقت دارد. کدام دو کار را امروز به جانشین‌ها می‌سپارید؟');
    const context=document.createElement('details');
    const caption=document.createElement('summary');caption.textContent='روایت و محدودیت‌های پرونده';
    const narrative=document.createElement('p');narrative.textContent=active.narrative||active.hook;
    const constraints=document.createElement('p');constraints.textContent=active.story;
    const objective=document.createElement('p');objective.className='learning-objective';objective.textContent='هدف تمرین: '+(active.objective||active.topic);
    context.append(caption,objective,narrative,constraints);
    const illustration=document.createElement('img');illustration.src=active.image;illustration.alt=active.imageAlt;illustration.className='handover-illustration';illustration.width=760;illustration.height=520;
    body.append(illustration,context);
    const status = document.createElement('p');
    status.setAttribute('role','status');
    const commit = control(body,'تأیید برنامه','primary',verify);
    commit.id = 'commit';
    function update() {
      const remaining = 2 - selected.size;
      commit.disabled = remaining > 0;
      status.textContent = remaining ? fa(remaining)+' فرصت باقی مانده' : 'به تعویق افتاد · '+jobs.find((_,i)=>!selected.has(i))[0];
    }
    jobs.forEach(([name,time],i)=>{
      const job = control(body,name,'job',()=>{
        if (selected.has(i)) selected.delete(i);
        else if (selected.size < 2) selected.add(i);
        else {
          status.textContent = 'برای تغییر، یکی از دو کار انتخاب‌شده را لمس کنید.';
          return;
        }
        job.setAttribute('aria-pressed',String(selected.has(i)));
        update();
      });
      job.setAttribute('aria-pressed','false');
      const deadline = document.createElement('small');
      deadline.textContent = time;
      job.append(deadline);
      body.insertBefore(job,commit);
    });
    body.insertBefore(status,commit);
    update();
  }
  function verify() {
    const names = [...selected].map(i=>jobs[i][2]).join(' و ');
    const body = screen(2,'«هردو آموزش دیدند. امضا کنم؟»',names+' دستورالعمل را گرفته‌اند. ۲۰ دقیقه مانده. برای تأیید تحویل چه می‌خواهید؟');
    control(body,'هر نفر یک مورد واقعی را بدون کمک تا آخر انجام دهد','verify',()=>review(true));
    control(body,'هر نفر مراحل را توضیح دهد و صورت‌جلسه را امضا کند','verify',()=>review(false));
    control(body,'تغییر دو کار','subtle',start);
  }
  function review(executed) {
    executionVerified = executed;
    tested = executed ? [...selected].filter(i=>i<2).length : 0;
    const missing = [0,1].filter(i=>!selected.has(i)).map(i=>jobs[i][0]);
    const reason = executed ? 'هر دو نفر کار خود را مستقل انجام دادند.' : 'هر دو مراحل را درست گفتند. هنوز اجرای مستقل را ندیده‌اید.';
    const body = screen(3,fa(tested)+' از ۲ کار حیاتی آزموده شد',reason+(missing.length?' '+missing[0]+' برای فردا مسئول آزموده‌شده ندارد. گزارش سه روز فرصت داشت.':''));
    body.insertAdjacentHTML('beforeend','<h2>حالا در شعبهٔ دیگر</h2><p>مسئول پرداخت حقوق مرخصی می‌رود. کدام شاهد برای واگذاری کار قوی‌تر است؟</p>');
    control(body,'جانشین فهرست کنترل را از حفظ توضیح می‌دهد','transfer',()=>finish(false));
    control(body,'جانشین در محیط آزمایشی یک مغایرت را پیدا و اصلاح می‌کند','transfer',()=>finish(true));
  }
  function finish(correct) {
    const score = tested + Number(correct);
    const body = screen(3,correct?'مغایرت را پیدا کردید':'یک مرحله جا ماند',correct?'جانشین در عمل نشان داد از پس یک خطا برمی‌آید.':'توضیح مراحل، توان اصلاح خطا را نشان نمی‌دهد. یک اجرای آزمایشی با مغایرت بخواهید.');
    const summary = document.createElement('div');
    summary.id = 'outcome';
    summary.textContent = 'پوشش فردا '+fa(tested)+' از ۲ · تشخیص شاهد '+fa(Number(correct))+' از ۱';
    if (previous !== undefined) summary.textContent += ' · قبلی '+fa(previous)+' از ۳';
    previous = score;
    body.append(summary);
    const takeaway = document.createElement('p');
    takeaway.textContent = 'در تحویل بعدی بپرسید «آخرین بار چه کسی این کار را بدون کمک شما انجام داد؟»';
    body.append(takeaway);
    if (!answerFor(active)) recordAnswer(score === 3 ? 0 : tested ? 1 : 2, undefined, {v:1,jobs:[...selected].sort((a,b)=>a-b),executionVerified,transferVerified:correct});
    executiveDebrief(body,active,{decision:[...selected].map(i=>jobs[i][0]).join(' و '),analysis:'از دو کار حیاتی فردا، '+fa(tested)+' کار مستقل آزموده شده است. '+(correct?'در تمرین شعبه، شاهد اجرای مستقل را انتخاب کردید.':'در تمرین شعبه، توضیح مراحل را انتخاب کردید که شاهد کافی برای اجرا نیست.')});
    const alternative=document.createElement('details');alternative.className='handover-comparison';
    const caption=document.createElement('summary');caption.textContent='مقایسهٔ سه برنامه تحویل';alternative.append(caption);
    const combinations=[[0,1],[0,2],[1,2]];
    for(const pair of combinations){const p=document.createElement('p'),strong=document.createElement('strong');strong.textContent=pair.map(i=>jobs[i][0]).join(' + ');p.append(strong,document.createElement('br'));const absent=[0,1].filter(i=>!pair.includes(i));p.append(document.createTextNode(absent.length?'یک کار فردا، '+jobs[absent[0]][0]+'، در برنامه تحویل نیست.':'هر دو کار فردا در برنامه‌اند؛ گزارش سه روز فرصت دارد.'));alternative.append(p)}
    const limit=document.createElement('p');limit.textContent='در هر برنامه، اگر اجرای مستقل را نبینید، تعداد کارهای حیاتی آزموده‌شده صفر است.';alternative.append(limit);const resultTitle=[...body.querySelectorAll('.hb-debrief h3')].find(h=>h.textContent==='نتیجهٔ این پرونده');if(resultTitle)resultTitle.before(alternative);else body.append(alternative);
    renderProgress();
    control(body,score===3?'بررسی یک مسیر دیگر':'اصلاح برنامهٔ تحویل','primary',start).id='retry';
    const next = document.createElement('small');
    next.textContent = 'پروندهٔ بعدی · '+active.teaser;
    body.append(next);
  }
  start();
  return {home:()=>{previous=undefined;start();},enter:start};
}
