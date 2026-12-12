const $ = id => document.getElementById(id);
const isClassroom = new URLSearchParams(location.search).get('view') === 'classroom';
const format = new Intl.NumberFormat('fa-IR');
const challenge = $('challenge');
const skill = $('skill');

if (isClassroom) {
  document.title = 'غرقگی و نقشهٔ تجربهٔ کاری | جلسهٔ ۵ علامه';
  $('page-title').innerHTML = 'غرقگی و نقشهٔ تجربهٔ کاری <bdi>Flow</bdi>';
  $('context').textContent = 'MBA دانشگاه علامه طباطبایی / جلسهٔ ۵ انگیزش';
  $('back').href = '../../ob-mba-classroom/?lesson=5&tab=flowLab';
  $('back').textContent = '↗ بازگشت به جلسهٔ ۵ علامه';
  const learningPrompt = document.createElement('p');
  learningPrompt.textContent = 'برای تحلیل کلاسی، یک فعالیت ثابت را برای دو نفر با مهارت متفاوت مقایسه کنید. سپس توضیح دهید چه شواهدی از تجربهٔ خود فرد برای تأیید برداشت‌تان لازم است.';
  $('evidence').before(learningPrompt);
  $('evidence').open = true;
  $('real').hidden = true;
  $('real-link').hidden = true;
}

function appendRows(list, rows) {
  for (const [label, value] of rows) {
    const term = document.createElement('dt');
    const description = document.createElement('dd');
    term.textContent = label;
    description.textContent = value;
    list.append(term, description);
  }
}

function showState() {
  const c = Number(challenge.value);
  const s = Number(skill.value);
  const state = states[c][s];
  for (const cell of $('matrix').querySelectorAll('button')) {
    cell.setAttribute('aria-pressed', String(Number(cell.dataset.challenge) === c && Number(cell.dataset.skill) === s));
  }
  $('state').innerHTML = `<h3>${state.fa} <bdi>${state.en}</bdi></h3><p>چالش ${levels[c]}، مهارت ${levels[s]}</p><dl></dl>`;
  appendRows($('state').querySelector('dl'), [
    ['احساس محتمل', state.feeling],
    ['مثال سازمانی', state.example],
    ['اقدام مدیریتی', state.action],
    ['ریسک', state.risk],
  ]);
  $('state-status').textContent = `${state.fa}، چالش ${levels[c]}، مهارت ${levels[s]}`;
}

for (const c of [2, 1, 0]) {
  const row = $('matrix').insertRow();
  const heading = document.createElement('th');
  heading.scope = 'row';
  heading.textContent = levels[c];
  row.append(heading);
  states[c].forEach((state, s) => {
    const cell = row.insertCell();
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.challenge = c;
    button.dataset.skill = s;
    button.style.setProperty('--tone', state.tone);
    button.innerHTML = `<span class="mark" aria-hidden="true">${state.symbol}</span>${state.fa}`;
    button.setAttribute('aria-label', `${state.fa}، چالش ${levels[c]}، مهارت ${levels[s]}`);
    button.addEventListener('click', () => selectState(c, s));
    cell.append(button);
  });
}

function selectState(c, s) {
  challenge.value = c;
  skill.value = s;
  showState();
}

challenge.addEventListener('change', showState);
skill.addEventListener('change', showState);
showState();

function choiceForm(name, prompt, options) {
  const form = document.createElement('form');
  form.innerHTML = `<fieldset><legend>${prompt}</legend><div class="options">${options.map((option, i) =>
    `<label><input required type="radio" name="${name}" value="${i}">${option}</label>`).join('')}</div></fieldset><button type="submit" class="primary">بررسی پاسخ</button><p class="feedback" role="status" hidden></p>`;
  return form;
}

function showFeedback(form, correct, reason) {
  const message = form.querySelector('.feedback');
  message.hidden = false;
  message.textContent = (correct ? 'درست است. ' : 'دوباره بررسی کنید. ') + reason;
}

for (const [i, item] of (isClassroom ? cases.slice(0, 6) : cases).entries()) {
  const card = document.createElement('details');
  card.innerHTML = `<summary>${item.title}</summary><p>${item.scene}</p>`;
  const form = choiceForm(`decision-${i}`, 'چه اقدامی مناسب‌تر است؟', item.choices);
  const mapLink = document.createElement('a');
  mapLink.href = '#map';
  mapLink.hidden = true;
  mapLink.textContent = 'دیدن وضعیت روی نقشه';
  mapLink.addEventListener('click', () => {
    selectState(item.c, item.s);
    $('map-title').tabIndex = -1;
    $('map-title').focus({ preventScroll: true });
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const choice = Number(new FormData(form).get(`decision-${i}`));
    const state = states[item.c][item.s];
    showFeedback(form, choice === item.answer, `${item.feedback} وضعیت محتمل در نقشه «${state.fa}» است.`);
    mapLink.hidden = false;
  });
  card.append(form, mapLink);
  $('case-list').append(card);
}

const quiz = isClassroom ? questions.slice(0, 5) : questions;
let questionIndex = 0;
let score = 0;

function showQuestion(moveFocus = false) {
  const question = quiz[questionIndex];
  $('quiz').replaceChildren();
  if (!question) {
    const result = document.createElement('h3');
    result.textContent = `نتیجهٔ تمرین: ${format.format(score)} از ${format.format(quiz.length)} پاسخ درست`;
    result.tabIndex = -1;
    const restart = document.createElement('button');
    restart.textContent = 'شروع دوباره';
    restart.addEventListener('click', () => {
      questionIndex = 0;
      score = 0;
      showQuestion(true);
    });
    $('quiz').append(result, restart);
    result.focus();
    return;
  }
  const position = document.createElement('p');
  position.className = 'muted';
  position.textContent = `سؤال ${format.format(questionIndex + 1)} از ${format.format(quiz.length)}`;
  const form = choiceForm('quiz-choice', question.prompt, question.choices);
  const legend = form.querySelector('legend');
  legend.tabIndex = -1;
  $('quiz').append(position, form);
  if (moveFocus) legend.focus();
  form.addEventListener('submit', event => {
    event.preventDefault();
    const correct = Number(new FormData(form).get('quiz-choice')) === question.answer;
    if (correct) score++;
    form.querySelector('fieldset').disabled = true;
    form.querySelector('[type=submit]').disabled = true;
    showFeedback(form, correct, `پاسخ مناسب: «${question.choices[question.answer]}». ${question.feedback}`);
    const next = document.createElement('button');
    next.type = 'button';
    next.textContent = questionIndex + 1 === quiz.length ? 'دیدن نتیجه' : 'سؤال بعدی';
    next.addEventListener('click', () => {
      questionIndex++;
      showQuestion(true);
    });
    form.append(next);
  }, { once: true });
}

showQuestion();

if (!isClassroom) {
  const form = $('case-form');
  const report = $('report');
  const coaching = $('flow-coaching');
  for (const name of ['challenge', 'skill']) {
    const select = form.elements[name];
    select.append(new Option('سطح را انتخاب کنید', ''));
    levels.forEach((level, index) => select.append(new Option(level, index)));
  }
  for (const textarea of form.querySelectorAll('textarea')) {
    textarea.addEventListener('input', () => textarea.setCustomValidity(''));
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    const values = new FormData(form);
    const context = values.get('context').trim();
    const evidence = values.get('evidence').trim();
    for (const [name, value] of [['context', context], ['evidence', evidence]]) {
      form.elements[name].setCustomValidity(value ? '' : 'لطفاً این بخش را کامل کنید.');
    }
    if (!form.reportValidity()) return;
    const c = Number(values.get('challenge'));
    const s = Number(values.get('skill'));
    const state = states[c][s];
    report.innerHTML = '<h3>برنامهٔ پیشنهادی برای گفت‌وگو و اقدام</h3><dl></dl>';
    appendRows(report.querySelector('dl'), [
      ['موقعیت', context],
      ['شاهد گزارش‌شده', evidence],
      ['فرضیهٔ اولیه', `${state.fa}؛ چالش ${levels[c]} و مهارت ${levels[s]}. ${state.feeling} فرضیه از سطح‌های انتخابی شما می‌آید. شاهد بالا را در گفت‌وگو با فرد بررسی کنید.`],
      ['سؤال گفت‌وگو', 'کدام بخش کار برایت دشوارتر است و برای انجام مستقل آن به چه چیزی نیاز داری؟'],
      ['اقدام پیشنهادی', state.action],
      ['ریسک', state.risk],
      ['شاخص متناسب با هدف', goals[values.get('goal')]],
      ['نشانهٔ تکمیلی', state.measure],
      ['مسئول و موعد بازبینی', 'مدیر مستقیم و فرد، یک تغییر کوچک را برای چرخهٔ بعد توافق کنند. شاخص را پیش از اقدام ثبت کنید و در پایان همان چرخه، کیفیت کار و تجربهٔ فرد را با خط پایه بسنجید.'],
    ]);
    report.hidden = false;
    coaching.hidden = false;
    report.focus();
  });
  form.addEventListener('reset', () => {
    for (const textarea of form.querySelectorAll('textarea')) textarea.setCustomValidity('');
    report.replaceChildren();
    report.hidden = true;
    coaching.open = false;
    coaching.hidden = true;
  });
}
