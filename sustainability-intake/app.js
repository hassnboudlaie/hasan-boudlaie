'use strict';

const byId = id => document.getElementById(id);
const form = byId('questionnaire');
const questions = [...form.querySelectorAll('fieldset[data-question]')];
const formatNumber = new Intl.NumberFormat('fa-IR');
const result = byId('result');
const status = byId('status');
let output = '';

function readAnswer(question) {
  return {
    title: question.querySelector('.question-title').textContent,
    choices: [...question.querySelectorAll('input:checked')].map(input => input.value),
    open: question.querySelector('textarea').value.trim()
  };
}

function updateProgress() {
  const count = questions.map(readAnswer).filter(answer => answer.choices.length || answer.open).length;
  byId('progress').max = questions.length;
  byId('progress').value = count;
  byId('progress-label').textContent =
    `${formatNumber.format(count)} از ${formatNumber.format(questions.length)} پرسش پاسخ داده شده`;
}

function invalidateReview() {
  output = '';
  result.hidden = true;
  status.textContent = '';
  updateProgress();
}

function showError(question, control, message) {
  const chapter = question.closest('details');
  chapter.open = true;
  const hint = question.querySelector('.hint');
  hint.textContent = message;
  hint.setAttribute('role', 'alert');
  hint.dataset.error = 'true';
  control.focus();
}

const requiredQuestions = [
  {
    question: form.querySelector('[data-question="identity"]'),
    message: 'نام سازمان یا واحد پاسخ‌دهنده را بنویسید.',
    valid: answer => answer.open
  },
  {
    question: form.querySelector('[data-question="problem"]'),
    message: 'یک گزینه را انتخاب کنید یا مسئلهٔ اصلی را بنویسید.',
    valid: answer => answer.choices.length || answer.open
  }
];
const hints = new Map(requiredQuestions.map(({ question }) => {
  const hint = question.querySelector('.hint');
  return [hint, hint.textContent];
}));

function clearErrors() {
  for (const [hint, original] of hints) {
    if (!hint.dataset.error) continue;
    hint.textContent = original;
    hint.removeAttribute('role');
    delete hint.dataset.error;
  }
}

function openLinkedSection(focus = false) {
  if (!/^#(section-[1-6]|delivery)$/.test(location.hash)) return;
  const section = byId(location.hash.slice(1));
  if (section instanceof HTMLDetailsElement) section.open = true;
  if (focus) {
    section.querySelector('summary, h2').focus({ preventScroll: true });
    section.scrollIntoView();
  }
}

window.addEventListener('hashchange', () => openLinkedSection(true));
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (link && link.hash === location.hash) openLinkedSection(true);
});
openLinkedSection();

form.addEventListener('input', event => {
  const input = event.target;
  if (input.matches('input[type="checkbox"]:checked')) {
    const question = input.closest('fieldset');
    const conflicting = input.hasAttribute('data-undecided')
      ? question.querySelectorAll('input:checked:not([data-undecided])')
      : question.querySelectorAll('input[data-undecided]:checked');
    for (const option of conflicting) option.checked = false;
  }
  clearErrors();
  invalidateReview();
});

form.addEventListener('submit', event => {
  event.preventDefault();
  clearErrors();
  for (const { question, message, valid } of requiredQuestions) {
    if (valid(readAnswer(question))) continue;
    const control = question.querySelector('textarea');
    showError(question, control, message);
    return;
  }

  const lines = questions.map(readAnswer).map(answer => {
    const details = [];
    if (answer.choices.length) details.push(...answer.choices.map(choice => `• ${choice}`));
    if (answer.open) details.push(`پاسخ آزاد: ${answer.open}`);
    if (!details.length) details.push('پاسخ داده نشده');
    return [answer.title, ...details].join('\n');
  });
  output = [
    'نیازسنجی ارزیابی پایداری وزارتخانه | HB Hub',
    'پاسخ‌های فرم تدوین پیشنهاد مشاوره · نسخهٔ ۳',
    ...lines
  ].join('\n\n');
  byId('preview').textContent = output;
  result.hidden = false;
  status.textContent = 'پاسخ‌ها برای مرور و دریافت فایل آماده‌اند.';
  byId('result-title').focus();
});

byId('download').addEventListener('click', () => {
  if (!output) return;
  const url = URL.createObjectURL(new Blob(['\uFEFF', output], { type: 'text/plain;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'HB-Sustainability-Needs.txt';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

byId('copy').addEventListener('click', async () => {
  if (!output) return;
  try {
    await navigator.clipboard.writeText(output);
    status.textContent = 'گزارش کپی شد.';
  } catch {
    status.textContent = 'متن گزارش را انتخاب کنید یا فایل متنی را دریافت کنید.';
  }
});

byId('print').addEventListener('click', () => {
  if (output) window.print();
});

byId('clear-form').addEventListener('click', () => {
  if (!window.confirm('همهٔ پاسخ‌های واردشده پاک شوند؟')) return;
  form.reset();
  clearErrors();
  invalidateReview();
  status.textContent = 'پاسخ‌های واردشده پاک شدند.';
});

updateProgress();
