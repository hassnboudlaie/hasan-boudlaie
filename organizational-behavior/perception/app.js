const exercise = document.querySelector('#exercise');
const picker = document.querySelector('#case-select');
const progress = document.querySelector('#progress');
const number = new Intl.NumberFormat('fa-IR');
const stepLabels = ['مشاهدهٔ قابل ثبت', 'سوگیری برجسته', 'تصمیم بعد از شواهد تازه'];
let progressByCase = scenarios.map(() => ({step: 0, answers: []}));
let caseIndex = 0;

function element(tag, value, className) {
  const node = document.createElement(tag);
  if (value) node.textContent = value;
  if (className) node.className = className;
  return node;
}

function button(label, handler, className) {
  const control = element('button', label, className);
  control.type = 'button';
  control.addEventListener('click', handler);
  return control;
}

function heading(tag, value) {
  const node = element(tag, value);
  node.tabIndex = -1;
  return node;
}

function choiceForm(question, options, correctIndex, onAnswer) {
  const form = element('form');
  const fieldset = element('fieldset');
  const legend = heading('legend', question);
  const choices = element('div', null, 'options');
  const start = (caseIndex * 2 + progressByCase[caseIndex].step) % options.length;
  for (let offset = 0; offset < options.length; offset++) {
    const index = (start + offset) % options.length;
    const label = element('label');
    const radio = element('input');
    radio.type = 'radio';
    radio.name = 'answer';
    radio.value = String(index);
    radio.required = true;
    label.append(radio, document.createTextNode(options[index]));
    choices.append(label);
  }
  fieldset.append(legend, choices);
  const submit = element('button', 'بررسی پاسخ', 'primary');
  submit.type = 'submit';
  form.append(fieldset, submit);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const picked = Number(new FormData(form).get('answer'));
    fieldset.disabled = true;
    submit.disabled = true;
    onAnswer(picked === correctIndex, form);
  }, {once: true});
  return {form, legend};
}

function showFeedback(form, correct, expected, reason) {
  const feedback = element('div', null, 'feedback');
  feedback.tabIndex = -1;
  feedback.append(element('strong', correct ? 'انتخاب مناسب' : 'پاسخ پیشنهادی'), element('p', expected), element('p', reason));
  form.after(feedback);
  return feedback;
}

function render(moveFocus = false) {
  const item = scenarios[caseIndex];
  const state = progressByCase[caseIndex];
  const completed = progressByCase.filter(item => item.step === stepLabels.length).length;
  picker.value = String(caseIndex);
  progress.textContent = `${number.format(completed)} از ${number.format(scenarios.length)} کیس کامل شده`;

  const title = heading('h3', item.title);
  const scene = element('div', null, 'scene');
  scene.append(element('p', item.scene), element('blockquote', item.judgment));
  exercise.replaceChildren(title, scene);

  if (state.step === stepLabels.length) {
    const correct = state.answers.filter(Boolean).length;
    const summary = heading('h4', `${number.format(correct)} از ${number.format(stepLabels.length)} پاسخ این کیس درست بود`);
    const review = element('ul');
    [item.observations[0], biases[item.bias][0], item.decisions[0]].forEach((value, index) => {
      review.append(element('li', `${stepLabels[index]} — ${value}`));
    });
    const details = element('div', null, 'state evidence-reveal');
    details.append(element('strong', 'شاهد تکمیلی'), element('p', item.evidence), element('p', item.reason));
    exercise.append(summary, review, details);
    const practice = element('details', null, 'feedback');
    practice.append(element('summary', 'در کار واقعی چه کنم؟'), element('p', item.decisions[0]),
      element('p', 'مسئول و موعد پیشنهادی: ' + item.next[0]), element('p', 'سنجهٔ پیگیری: ' + item.next[1]));
    exercise.append(practice);
    const consulting = element('details', null, 'feedback');
    const caseLink = element('a', 'این ابزار برای مسئلهٔ من ←');
    caseLink.href = '../../your-case/?from=perception&tool=hb-app-perception';
    caseLink.style.cssText = 'display:inline-flex;align-items:center;min-height:44px';
    consulting.append(element('summary', 'بازبینی تخصصی یک تصمیم واقعی'),
      element('p', 'تمرین و نتیجه رایگان‌اند. بررسی شواهد و بازطراحی معیار تصمیم با مشاور، اختیاری و پس از توافق هزینه است. چیزی از پاسخ‌ها منتقل نمی‌شود.'), caseLink);
    exercise.append(consulting);
    const actions = element('div', null, 'actions');
    if (completed < scenarios.length) {
      actions.append(button('کیس تمرین‌نشدهٔ بعدی', () => {
        for (let offset = 1; offset <= scenarios.length; offset++) {
          const index = (caseIndex + offset) % scenarios.length;
          if (progressByCase[index].step < stepLabels.length) {
            caseIndex = index;
            render(true);
            break;
          }
        }
      }, 'primary'));
    } else {
      const total = progressByCase.flatMap(item => item.answers).filter(Boolean).length;
      exercise.append(element('p', `نتیجهٔ کل تمرین — ${number.format(total)} پاسخ درست از ${number.format(scenarios.length * stepLabels.length)} پاسخ`));
    }
    actions.append(button('تمرین دوبارهٔ همین کیس', () => {
      progressByCase[caseIndex] = {step: 0, answers: []};
      render(true);
    }));
    if (completed === scenarios.length) {
      actions.append(button('شروع دوبارهٔ همهٔ کیس‌ها', () => {
        progressByCase = scenarios.map(() => ({step: 0, answers: []}));
        caseIndex = 0;
        render(true);
      }));
    }
    exercise.append(actions);
    if (moveFocus) summary.focus();
    return;
  }

  const step = state.step;
  exercise.append(element('p', `گام ${number.format(step + 1)} از ۳ · ${stepLabels[step]}`, 'question-step'));
  if (step === 2) {
    const evidence = element('div', null, 'state evidence-reveal');
    evidence.append(element('strong', 'شاهد تازه'), element('p', item.evidence));
    exercise.append(evidence);
  }

  const bias = biases[item.bias];
  const prompts = [
    ['کدام گزاره یک مشاهدهٔ قابل ثبت است؟', item.observations, 'مشاهده را می‌توان از روی سناریو یا یک ثبت کاری وارسی کرد. تفسیر به شواهد بیشتری نیاز دارد.'],
    ['کدام سوگیری در گفتهٔ مدیر برجسته‌تر است؟', [bias[0], ...item.alternatives.map(key => biases[key][0])], bias[2] + ' ' + bias[3]],
    ['با این شواهد، گام بعدی شما چیست؟', item.decisions, item.reason],
  ];
  const [question, choices, reason] = prompts[step];
  const {form, legend} = choiceForm(question, choices, 0, (correct, answeredForm) => {
    state.answers.push(correct);
    state.step++;
    const feedback = showFeedback(answeredForm, correct, choices[0], reason);
    feedback.after(button(['گام بعدی', 'دیدن شواهد تازه', 'جمع‌بندی کیس'][step], () => render(true), 'primary'));
    feedback.focus();
  });
  exercise.append(form);
  if (moveFocus) {
    // When fresh evidence is revealed, moving to the case title keeps it in the reading order.
    (step === 2 ? title : legend).focus();
  }
}

for (const [index, item] of scenarios.entries()) picker.add(new Option(item.title, index));
picker.addEventListener('change', () => {
  caseIndex = Number(picker.value);
  render(true);
});
const glossary = document.querySelector('#bias-list');
for (const [fa, en, definition, action] of Object.values(biases)) {
  const card = element('details', null, 'bias-glossary');
  const summary = element('summary', fa + ' ');
  summary.append(element('bdi', en));
  card.append(summary, element('p', definition + ' ' + action));
  glossary.append(card);
}
render();
