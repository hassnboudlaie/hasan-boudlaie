const fa = new Intl.NumberFormat('fa-IR');
const number = (value) => fa.format(value);
const byId = (id) => document.getElementById(id);
const storageKey = 'kish-school-dialogue:v1';

function readState() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) || {};
  } catch {
    return {};
  }
}
const saved = readState();
const state = {
  completed: new Set(saved.completed || []),
  notes: saved.notes || {},
  action: saved.action || {}
};

function persist() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({ ...state, completed: [...state.completed] }));
    return true;
  } catch {
    return false;
  }
}

function updateProgress() {
  const count = lessons.filter((lesson, index) => lesson.type !== 'وقفه' && state.completed.has(index)).length;
  byId('progress').value = count;
  byId('progress-text').textContent = `${number(count)} از ۶ بخش`;
}

const brief = [["شروع و سنجش اولیه","یک گفت‌وگوی دشوار و معیار موفقیت آن را مشخص کنید.","یک جمله برای شروع دوباره بنویسید."],["شنیدن فعال","سؤال باز، بازگویی نگرانی و توافق بر گام بعدی.","والد تازه‌وارد به کیش نگران سازگاری فرزندش است؛ ابتدا نگرانی او را روشن کنید."],["مشتری‌مداری و پاسخ‌گویی","مسیر رسمی رسیدگی، مسئول و موعد پاسخ.","زمان خروج تغییر کرده؛ یک پیام روشن با زمان به‌روزرسانی بنویسید."],["استراحت","بازگشت در دقیقه ۱۲۰.",""],["مذاکره و حل مسئله","منافع طرفین، دو گزینه عملی، معیار منصفانه و موعد پیگیری.","والد شیفتی و معلم باید بر زمان جلسه توافق کنند."],["اعتراض والدین و بازخورد به معلم","حفظ حریم، کاهش تنش و بازخورد موقعیت، رفتار و اثر (SBI).","اعتراض به نمره را خصوصی پیگیری کنید؛ سپس با معلم بر اصلاح رفتار توافق کنید."],["سنجش و برنامه عمل","مرور پاسخ اولیه و ثبت اقدام هفت‌روزه.","یک رفتار، موقعیت اجرا و نشانه پیگیری را تعیین کنید."]];
let elapsed = 0;
byId('timeline').innerHTML = lessons.map((lesson, index) => {
  const start = elapsed; elapsed += lesson.minutes;
  const isBreak = lesson.type === 'وقفه';
  const [title, goal, task] = brief[index];
  if (isBreak) return `<div class="break-row"><strong>${title}</strong><span>${goal}</span><span class="duration">${number(lesson.minutes)} دقیقه</span></div>`;
  return `<details class="station">
    <summary><span class="station-title"><strong>${title}</strong></span><span class="duration">${number(lesson.minutes)} دقیقه</span><span class="chevron" aria-hidden="true">⌄</span></summary>
    <div class="station-body">
      <p>${goal}</p>
      <p><strong>تمرین:</strong> ${task}</p>
      <details class="role-details lesson-full"><summary>جزئیات اجرا و نمونه</summary>
      <p class="station-meta">${lesson.type} · دقیقه ${number(start)} تا ${number(elapsed)}</p><p><strong>هدف:</strong> ${lesson.objective}</p>
      <ul>${lesson.flow.map(item => `<li>${item}</li>`).join('')}</ul><p><strong>تمرین کامل:</strong> ${lesson.practice}</p>
      ${lesson.sample ? `<blockquote>${lesson.sample}</blockquote>` : ''}<p><strong>خروجی:</strong> ${lesson.output}</p></details>
      <label class="check screen-only"><input data-lesson="${index}" type="checkbox" ${state.completed.has(index) ? 'checked' : ''}> تکمیل شد</label>
    </div></details>`;
}).join('');

byId('timeline').addEventListener('click', event => { const summary=event.target.closest('.station > summary');if(!summary||summary.parentElement.open||printing)return;byId('timeline').querySelectorAll('.station[open]').forEach(other=>other.open=false); });
byId('timeline').addEventListener('change', (event) => {
  const box = event.target.closest('[data-lesson]');
  if (!box) return;
  const index = Number(box.dataset.lesson);
  if (box.checked) state.completed.add(index);
  else state.completed.delete(index);
  const stored = persist();
  updateProgress();
  if (!stored) byId('progress-text').textContent += ' · ذخیره غیرفعال است';
});
updateProgress();

byId('scenario-selector').insertAdjacentHTML('beforeend', scenarios.map((scenario, index) =>
  `<label class="choice-chip"><input type="radio" name="scenario" value="${index}" ${index === 0 ? 'checked' : ''}><span>${scenario.label}</span></label>`
).join(''));

function showScenario(index) {
  const scenario = scenarios[index];
  byId('scenario-card').innerHTML = `
    <h3>${scenario.title}</h3>
    <p>${scenario.situation}</p>
    <details class="role-details"><summary>راهنمای نقش‌ها</summary><ul>${scenario.roles.map((role) => `<li>${role}</li>`).join('')}</ul></details>
    <label for="scenario-note">${scenario.prompt}</label>
    <textarea id="scenario-note" rows="4" maxlength="1500" placeholder="پاسخ خود را بدون اطلاعات شخصی وارد کنید."></textarea>
    <p class="storage-note" id="note-status" role="status"></p>
    <details class="role-details"><summary>مشاهده نمونه پاسخ</summary><blockquote>${scenario.model}</blockquote></details>`;
  const note = byId('scenario-note');
  note.value = state.notes[index] || '';
  note.addEventListener('input', () => {
    state.notes[index] = note.value;
    byId('note-status').textContent = persist() ? 'پیش‌نویس ذخیره شد.' : 'ذخیره در این مرورگر در دسترس نیست.';
  });
}
byId('scenario-selector').addEventListener('change', (event) => showScenario(Number(event.target.value)));
showScenario(0);

byId('criteria').innerHTML = criteria.map((criterion) =>
  `<label class="check"><input type="checkbox"> <span>${criterion}</span></label>`
).join('');
byId('clear-criteria').addEventListener('click', () => {
  byId('criteria').querySelectorAll('input').forEach((box) => { box.checked = false; });
});

byId('questions').innerHTML = quiz.map((item, index) => `
  <fieldset class="question">
    <legend>${number(index + 1)}. ${item.question}</legend>
    ${item.choices.map((choice, choiceIndex) => `<label class="check"><input type="radio" required name="question${index}" value="${choiceIndex}"> <span>${choice}</span></label>`).join('')}
    <p id="feedback-${index}" class="quiz-feedback" hidden></p>
  </fieldset>
`).join('');

byId('quiz').addEventListener('submit', (event) => {
  event.preventDefault();
  const answers = new FormData(event.currentTarget);
  let score = 0;
  quiz.forEach((item, index) => {
    const correct = Number(answers.get(`question${index}`)) === item.correct;
    score += Number(correct);
    const feedback = byId(`feedback-${index}`);
    feedback.textContent = `${correct ? 'پاسخ درست.' : 'نیاز به بازبینی.'} ${item.feedback}`;
    feedback.hidden = false;
  });
  byId('score').textContent = `امتیاز شما ${number(score)} از ${number(quiz.length)} است.`;
});
byId('quiz').addEventListener('change', () => {
  byId('score').textContent = '';
  document.querySelectorAll('.quiz-feedback').forEach((feedback) => { feedback.hidden = true; });
});

const action = byId('action');
for (const name of ['situation', 'behavior', 'time']) {
  action.elements.namedItem(name).value = state.action[name] || '';
}
action.addEventListener('input', (event) => {
  event.target.setCustomValidity('');
  byId('saved').textContent = 'برای ثبت تغییرات، دکمه ذخیره را بزنید.';
});
action.addEventListener('submit', (event) => {
  event.preventDefault();
  const values = Object.fromEntries([...new FormData(action)].map(([key, value]) => [key, value.trim()]));
  for (const [name, value] of Object.entries(values)) {
    if (!value) {
      const field = action.elements.namedItem(name);
      field.setCustomValidity('این بخش را تکمیل کنید.');
      field.reportValidity();
      return;
    }
  }
  state.action = values;
  byId('saved').textContent = persist() ? 'برنامه اقدام روی همین دستگاه ذخیره شد.' : 'ذخیره در این مرورگر در دسترس نیست.';
});

let printing = false;
let openedForPrint = [];
window.addEventListener('beforeprint', () => {
  printing = true;
  openedForPrint = [...document.querySelectorAll('#agenda details:not([open]), #facilitator details:not([open])')];
  openedForPrint.forEach((details) => { details.open = true; });
});
window.addEventListener('afterprint', () => {
  openedForPrint.forEach((details) => { details.open = false; });
  openedForPrint = [];
  printing = false;
});
byId('print').addEventListener('click', () => window.print());

const views = ['agenda','practice','quiz-view','action-view'];
const aliases = {assessment:'quiz-view',facilitator:'agenda',timeline:'agenda',quiz:'quiz-view',action:'action-view'};
const navLinks = [...document.querySelectorAll('.workshop-nav a')];
function currentView() {
  const id = location.hash.slice(1);
  return views.includes(id) ? id : (aliases[id] || 'agenda');
}
function showView() {
  const id = currentView();
  for (const view of views) byId(view).hidden = view !== id;
  for (const link of navLinks) {
    if (link.hash === '#' + id) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
  byId('print').hidden = id !== 'agenda';
}
window.addEventListener('hashchange', showView);
showView();
