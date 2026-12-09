'use strict';

const byId = id => document.getElementById(id);
const form = byId('questionnaire');
const questions = [...form.querySelectorAll('fieldset[data-question]')];
const formatNumber = new Intl.NumberFormat('fa-IR');
const result = byId('result');
const status = byId('status');
const sendButton = byId('send-report');
const deliveryStatus = byId('delivery-status');
const deliveryUrl = 'https://hxcjkewlaniahvuqwwbb.supabase.co/rest/v1/rpc/hb_submit_sustainability_report';
// Public browser key. Only the submission function is available for this report table.
const publishableKey = 'sb_publishable_KpklYvrvXyorJVy4gQOWAw_SA8zaQy6';
let output = '';
let submission = null;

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
  submission = null;
  sendButton.disabled = false;
  sendButton.textContent = 'ارسال گزارش به دکتر بودلایی';
  deliveryStatus.textContent = '';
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

sendButton.addEventListener('click', async () => {
  if (!output || sendButton.disabled) return;
  submission ??= { receipt: crypto.randomUUID(), report: output };
  const pending = submission;
  sendButton.disabled = true;
  sendButton.textContent = 'در حال ثبت گزارش…';
  deliveryStatus.textContent = '';

  let accepted = false;
  try {
    const response = await fetch(deliveryUrl, {
      method: 'POST',
      headers: { apikey: publishableKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_receipt: pending.receipt, p_report: pending.report }),
      signal: AbortSignal.timeout(15000)
    });
    accepted = response.ok && await response.json() === pending.receipt;
  } catch {
    // The same receipt is reused if the network fails after the server saves the report.
  }

  if (submission !== pending) return;
  sendButton.disabled = accepted;
  sendButton.textContent = accepted ? 'گزارش ثبت شد' : 'تلاش دوباره برای ثبت گزارش';
  if (!accepted) {
    deliveryStatus.textContent = 'ثبت گزارش تأیید نشد. دوباره تلاش کنید یا فایل را از طریق ایمیل بفرستید.';
    return;
  }

  const receipt = document.createElement('bdi');
  receipt.textContent = pending.receipt;
  deliveryStatus.replaceChildren(
    'گزارش ثبت شد و در صف تحویل به ایمیل دکتر بودلایی قرار گرفت. شمارهٔ پیگیری ',
    receipt
  );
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
