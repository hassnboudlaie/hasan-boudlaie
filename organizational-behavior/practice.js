(() => {
  const {cases, explorer} = practiceContent;
  const panel = document.getElementById('exercise');
  const picker = document.getElementById('case-select');
  const progress = document.getElementById('progress');
  const number = new Intl.NumberFormat('fa-IR');
  const attempts = cases.map(() => []);
  let current = 0;

  function node(tag, text = '', className = '') {
    const element = document.createElement(tag);
    element.textContent = text;
    if (className) element.className = className;
    return element;
  }

  function button(label, fn, className = '') {
    const element = node('button', label, className);
    element.type = 'button';
    element.addEventListener('click', fn);
    return element;
  }

  function focus(element) {
    element.tabIndex = -1;
    element.focus();
  }

  function exploreCards(container, cards, intro) {
    const selectors = node('div', '', 'model-options');
    const result = node('div', '', 'state');
    const controls = [];
    let selected = 0;
    let level = 1;
    const levelField = node('label', 'جایگاه روی طیف');
    levelField.className = 'trait-level';
    const levels = node('select');
    ['پایین‌تر', 'میانه', 'بالاتر'].forEach((label, index) => levels.add(new Option(label, index)));
    levels.value = level;
    levelField.append(levels);
    levelField.hidden = !cards[0].spectrum;

    function display() {
      const card = cards[selected];
      controls.forEach((control, index) => control.setAttribute('aria-pressed', String(index === selected)));
      const title = node('h3', card.name + ' ');
      title.append(node('bdi', card.english));
      result.replaceChildren(title, node('p', card.description));
      if (card.spectrum) result.append(node('p', card.spectrum[level]), node('p', card.action));
      if (card.competencies) {
        const list = node('ul', '', 'competencies');
        for (const [name, behavior] of card.competencies) {
          const item = node('li');
          item.append(node('strong', name + ' · '), document.createTextNode(behavior));
          list.append(item);
        }
        result.append(list);
      }
    }

    cards.forEach((card, index) => {
      const control = button(card.name, () => {
        selected = index;
        display();
      });
      controls.push(control);
      selectors.append(control);
    });
    levels.addEventListener('change', () => {
      level = Number(levels.value);
      display();
    });
    result.setAttribute('aria-live', 'polite');
    container.append(node('p', intro), selectors, levelField, result);
    display();
  }

  function showResult(section, stage, answer) {
    const matched = answer === 0;
    const feedback = node('div', '', 'feedback');
    feedback.append(
      node('h3', matched ? 'انتخاب مناسب برای این موقعیت' : 'این گزینه چه زمانی مناسب است؟'),
      node('p', stage.feedback[answer]),
    );
    if (!matched) feedback.append(node('p', 'در این موقعیت: ' + stage.feedback[0]));
    section.append(feedback);
    return feedback;
  }

  function render(moveFocus = false) {
    const item = cases[current];
    const answers = attempts[current];
    const complete = attempts.filter(entry => entry.length === 2).length;
    picker.value = current;
    progress.textContent = `${number.format(complete)} از ${number.format(cases.length)} کیس کامل شده`;
    const title = node('h3', item.title);
    const situation = node('div', '', 'practice-case');
    situation.append(node('p', item.context));
    panel.replaceChildren(title, situation);

    if (answers.length === 2) {
      const summary = node('h3', 'جمع‌بندی تصمیم');
      const evidence = node('div', '', 'state practice-evidence');
      evidence.append(node('strong', 'شاهد تکمیلی'), node('p', item.evidence));
      panel.append(evidence, summary);
      item.steps.forEach((stage, index) => showResult(panel, stage, answers[index]));
      const nav = node('div', '', 'actions practice-actions');
      if (complete < cases.length) {
        nav.append(button('کیس تمرین‌نشدهٔ بعدی', () => {
          const next = attempts.findIndex((entry, index) => index > current && entry.length < 2);
          current = next < 0 ? attempts.findIndex(entry => entry.length < 2) : next;
          render(true);
        }, 'primary'));
      } else {
        const total = attempts.flat().filter(answer => answer === 0).length;
        panel.append(node('p', `نتیجهٔ کل: ${number.format(total)} پاسخ مناسب از ${number.format(cases.length * 2)}`));
      }
      nav.append(button('تمرین دوبارهٔ همین کیس', () => {
        attempts[current] = [];
        render(true);
      }));
      panel.append(nav);
      if (moveFocus) focus(summary);
      return;
    }

    const index = answers.length;
    const stage = item.steps[index];
    panel.append(node('p', `گام ${number.format(index + 1)} از ۲`, 'muted'));
    let evidenceTitle;
    if (index === 1) {
      const evidence = node('div', '', 'state practice-evidence');
      evidenceTitle = node('h3', 'شاهد تازه');
      evidence.append(evidenceTitle, node('p', item.evidence));
      panel.append(evidence);
    }

    const form = node('form');
    const fieldset = node('fieldset');
    const legend = node('legend', stage.question);
    const options = node('div', '', 'options');
    const first = (current + index) % 2;
    for (const choice of [first, 1 - first]) {
      const label = node('label');
      const radio = node('input');
      radio.type = 'radio';
      radio.name = 'answer';
      radio.value = choice;
      radio.required = true;
      label.append(radio, document.createTextNode(stage.options[choice]));
      options.append(label);
    }
    const submit = node('button', 'بررسی پاسخ', 'primary');
    fieldset.append(legend, options);
    form.append(fieldset, submit);
    form.addEventListener('submit', event => {
      event.preventDefault();
      const answer = Number(new FormData(form).get('answer'));
      answers.push(answer);
      fieldset.disabled = true;
      submit.disabled = true;
      const feedback = showResult(panel, stage, answer);
      panel.append(button(index === 0 ? 'دیدن شاهد تازه' : 'مرور جمع‌بندی', () => render(true), 'primary'));
      focus(feedback);
    }, {once: true});
    panel.append(form);
    if (moveFocus) focus(evidenceTitle || legend);
  }

  if (typeof explorer === 'function') explorer(document.getElementById('explorer'), node);
  else exploreCards(document.getElementById('explorer'), explorer.cards, explorer.intro);
  cases.forEach((item, index) => picker.add(new Option(item.title, index)));
  picker.addEventListener('change', () => {
    current = Number(picker.value);
    render(true);
  });
  render();
})();
