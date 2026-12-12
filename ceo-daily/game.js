'use strict';

window.CeoDecisionRoom = (() => {
  const fa = new Intl.NumberFormat('fa-IR');
  const number = value => fa.format(value);

  function node(tag, className = '', text = '') {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  }

  function button(text, className, action) {
    const element = node('button', className, text);
    element.type = 'button';
    element.addEventListener('click', action);
    return element;
  }

  function evaluate(day, run) {
    const { game } = day;
    if (!run || !game?.moves[run.move] || !game.update.choices[run.response] ||
        !Array.isArray(run.assignment) || run.assignment.length !== game.levers.length) return null;
    const valid = run.assignment.every((count, i) => Number.isInteger(count) && count >= 0 && count <= game.levers[i].target);
    if (!valid || run.assignment.reduce((total, count) => total + count, 0) !== game.budget) return null;
    const boost = game.moves[run.move].boost;
    const coverage = game.levers.map((lever, i) => Math.min(lever.target, run.assignment[i] + Number(lever.id === boost)));
    const full = game.levers.reduce((total, lever) => total + lever.weight * lever.target, 0);
    const achieved = game.levers.reduce((total, lever, i) => total + lever.weight * coverage[i], 0);
    const updateChoice = game.update.choices[run.response];
    const requirement = updateChoice.needs;
    const requiredIndex = requirement ? game.levers.findIndex(lever => lever.id === requirement.lever) : -1;
    const gap = requiredIndex >= 0 && coverage[requiredIndex] < game.levers[requiredIndex].target ? requirement : null;
    const parts = [day.options[run.move].grade * 2, Math.round(40 * achieved / full), updateChoice.score - (gap?.penalty || 0)];
    return { coverage, parts, gap, total: parts.reduce((total, points) => total + points, 0) };
  }

  function mount(root, day, { onComplete, getSaved, canPersist }) {
    const { game } = day;
    let mode = '';
    let round = -1;
    let run;

    function steps(current) {
      const timeline = node('ol', 'game-steps');
      timeline.setAttribute('aria-label', 'مراحل بازی');
      game.rounds.forEach((name, i) => {
        const step = node('li', '', name);
        if (i === current) step.setAttribute('aria-current', 'step');
        if (i < current) step.classList.add('is-complete');
        timeline.append(step);
      });
      return timeline;
    }

    function focus(heading) {
      root.scrollIntoView({ block: 'start' });
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }

    function paint(box, heading, shouldFocus = true) {
      const panel = node('div', 'game-screen');
      panel.append(box);
      root.replaceChildren(steps(round), panel);
      if (shouldFocus) focus(heading);
    }

    function roundHeader(box, title) {
      const meta = node('p', 'game-meta');
      meta.append(node('time', '', game.times[round]));
      if (mode === 'watch') meta.append(node('span', 'game-pill', 'حالت تماشا · بدون XP'));
      if (mode === 'replay') meta.append(node('span', 'game-pill', 'تلاش آزمایشی'));
      const heading = node('h2', '', title);
      box.append(meta, heading);
      return heading;
    }

    function options(entries, confirm) {
      const list = node('div', 'game-options');
      const items = [];
      entries.forEach(({ title, detail }, i) => {
        const wrap = node('div');
        const panel = node('div', 'game-option-panel');
        panel.id = 'game-option-' + i;
        panel.hidden = true;
        const open = button('', 'game-choice', () => {
          const expand = panel.hidden;
          items.forEach(item => {
            item.panel.hidden = true;
            item.open.setAttribute('aria-expanded', 'false');
          });
          panel.hidden = !expand;
          open.setAttribute('aria-expanded', String(expand));
        });
        open.setAttribute('aria-controls', panel.id);
        open.setAttribute('aria-expanded', 'false');
        open.append(node('strong', '', title));
        const arrow = node('span', 'game-arrow', '‹');
        arrow.setAttribute('aria-hidden', 'true');
        open.append(arrow);
        panel.append(node('p', '', detail), button('تصمیم را ثبت کن', 'game-primary', () => confirm(i)));
        wrap.append(open, panel);
        items.push({ open, panel });
        list.append(wrap);
      });
      return list;
    }

    function firstDecision() {
      const box = node('div');
      const heading = roundHeader(box, game.question);
      const facts = node('ul', 'game-facts');
      game.brief.forEach(fact => facts.append(node('li', '', fact)));
      box.append(facts, options(game.moves.map((move, i) => ({
        title: move.title, detail: day.options[i].label
      })), i => {
        run.move = i;
        round = 1;
        allocate();
      }));
      paint(box, heading);
    }

    function allocate() {
      const box = node('div');
      const heading = roundHeader(box, game.allocationTitle);
      const firstMove = game.moves[run.move];
      box.append(node('p', 'game-lead', game.allocationIntro), node('p', 'game-helper', firstMove.effect));
      const banner = node('div', 'game-capacity');
      const bannerText = node('strong');
      bannerText.setAttribute('role', 'status');
      const tokens = node('span', 'game-tokens');
      tokens.setAttribute('aria-hidden', 'true');
      for (let i = 0; i < game.budget; i++) tokens.append(node('i'));
      banner.append(bannerText, tokens);
      const grid = node('div', 'game-grid');
      const controls = [];
      const next = button('تخصیص را تأیید کن', 'game-primary', () => {
        round = 2;
        eventUpdate();
      });
      const back = button('بازبینی تصمیم اول', 'game-secondary', () => {
        round = 0;
        firstDecision();
      });

      function refresh() {
        const remaining = game.budget - run.assignment.reduce((total, count) => total + count, 0);
        bannerText.textContent = `${number(remaining)} از ${number(game.budget)} ${game.unit} برای تخصیص باقی مانده`;
        [...tokens.children].forEach((token, i) => token.toggleAttribute('data-used', i >= remaining));
        next.disabled = remaining !== 0;
        controls.forEach(({ down, up, value }, i) => {
          const count = run.assignment[i];
          const covered = Math.min(game.levers[i].target, count + Number(game.levers[i].id === firstMove.boost));
          value.textContent = number(count) + ' ' + game.unit;
          controls[i].coverage.textContent = 'پوشش ' + number(covered) + ' از ' + number(game.levers[i].target);
          down.disabled = count === 0;
          up.disabled = count >= game.levers[i].target || remaining === 0;
        });
      }

      game.levers.forEach((lever, i) => {
        const card = node('article', 'game-lever');
        const description = node('div');
        const head = node('h3', '', lever.title);
        const stock = firstMove.boost === lever.id ? ' · یک واحد پوشش از تصمیم اول دارید.' : '';
        description.append(head, node('p', '', lever.action + stock));
        const counter = node('div', 'game-counter');
        const assigned = node('div', 'game-assigned');
        const value = node('output');
        const coverage = node('small');
        assigned.append(value, coverage);
        function change(delta) {
          run.assignment[i] += delta;
          refresh();
          if (delta > 0 && up.disabled) (next.disabled ? down : next).focus();
          if (delta < 0 && down.disabled) up.focus();
        }
        const down = button('−', 'game-adjust', () => change(-1));
        const up = button('+', 'game-adjust', () => change(1));
        down.setAttribute('aria-label', 'یک ' + game.unit + ' کم کن از ' + lever.title);
        up.setAttribute('aria-label', 'یک ' + game.unit + ' اضافه کن به ' + lever.title);
        counter.append(down, assigned, up);
        card.append(description, counter);
        grid.append(card);
        controls.push({ down, up, value, coverage });
      });

      const handoff = node('div', 'game-handoff');
      handoff.append(next, back);
      box.append(banner, grid, handoff);
      refresh();
      paint(box, heading);
    }

    function eventUpdate() {
      const box = node('div');
      const heading = roundHeader(box, game.update.title);
      const alert = node('div', 'game-update');
      alert.append(node('p', '', game.update.story));
      const signalIndex = game.levers.findIndex(lever => lever.id === game.update.watchLever);
      const signal = game.levers[signalIndex];
      const available = run.assignment[signalIndex] + Number(game.moves[run.move].boost === signal.id);
      box.append(alert, node('p', 'game-helper', available >= signal.target ? signal.ready : signal.gap));
      box.append(node('h3', '', game.update.question));
      box.append(options(game.update.choices, i => {
        run.response = i;
        round = 3;
        let saved = getSaved();
        if (mode === 'play' && !evaluate(day, saved)) saved = onComplete(run);
        summary(run, saved);
      }));
      paint(box, heading);
    }

    function summary(result, scored, restored = false) {
      const outcome = evaluate(day, result);
      if (!outcome) return;
      const box = node('div');
      const title = node('div', 'game-results-title');
      const heading = node('h2', '', 'کارنامهٔ تصمیم شما');
      title.append(heading, node('strong', 'game-total', number(outcome.total) + ' از ۱۰۰'));
      const baseline = evaluate(day, scored);
      const earned = outcome.total >= game.badge.threshold;
      const label = mode === 'watch' ? 'نتیجهٔ تماشا · پیشرفت ثبت نمی‌شود.'
        : mode === 'replay' && baseline ? 'تلاش آزمایشی · امتیاز ثبت‌شدهٔ شما ' + number(baseline.total) + ' از ۱۰۰ است.'
        : earned ? 'نشان «' + game.badge.title + '» · ۵ امتیاز اضافه' : 'تلاش اول ثبت شد.';
      box.append(title, node('p', 'game-result-mode', label + (mode !== 'watch' && !canPersist() ? ' ذخیرهٔ این مرورگر در دسترس نیست.' : '')));

      const scores = node('div', 'game-scores');
      game.rounds.forEach((name, i) => {
        const card = node('article', 'game-score');
        card.append(node('h3', '', name), node('strong', '', number(outcome.parts[i]) + ' از ' + number([30, 40, 30][i])));
        scores.append(card);
      });
      box.append(scores);
      const explanation = node('div', 'game-evidence');
      explanation.append(node('p', '', day.options[result.move].why), node('p', '', day.options[result.move].next));
      box.append(explanation);

      const impact = node('ul', 'game-impact');
      game.levers.forEach((lever, i) => {
        const ready = outcome.coverage[i] === lever.target;
        const row = node('li');
        row.toggleAttribute('data-gap', !ready);
        row.append(node('b', '', lever.title + (ready ? ' · پوشش کامل' : ' · نیاز به اقدام')), node('div', '', ready ? lever.ready : lever.gap));
        impact.append(row);
      });
      box.append(impact, node('p', '', game.update.choices[result.response].effect));
      if (outcome.gap) box.append(node('p', 'game-update', outcome.gap.effect + ' هزینهٔ این شکاف: ' + number(outcome.gap.penalty) + ' امتیاز از واکنش.'));
      box.append(node('p', 'game-reflection', day.reflection));
      const rule = node('details', 'game-rule');
      rule.append(node('summary', '', 'منطق امتیاز و تصمیم‌های ثبت‌شده'),
        node('p', '', 'تصمیم نخست: ' + game.moves[result.move].title + ' · واکنش نهایی: ' + game.update.choices[result.response].title),
        node('p', '', '۳۰ امتیاز برای تصمیم نخست، ۴۰ برای پوشش مأموریت‌ها و ۳۰ برای واکنش نهایی. اگر مأموریت لازم برای اجرای واکنش آماده نباشد، بخشی از امتیاز واکنش کم می‌شود.'));
      box.append(rule);

      const actions = node('div', 'game-handoff');
      actions.append(button(mode === 'watch' ? 'تماشای دوباره' : 'مسیر دیگری را امتحان کن', 'game-secondary', () => start(mode === 'watch' ? 'watch' : 'play')));
      box.append(actions);
      paint(box, heading, !restored);
    }

    function start(intent) {
      mode = intent === 'play' && evaluate(day, getSaved()) ? 'replay' : intent;
      round = 0;
      run = { move: null, response: null, assignment: game.levers.map(() => 0) };
      firstDecision();
    }

    function home() {
      mode = '';
      round = -1;
      const saved = getSaved();
      if (evaluate(day, saved)) {
        round = 3;
        summary(saved, saved, true);
        return;
      }
      const intro = node('div', 'game-intro');
      intro.append(node('p', '', game.opening), steps(-1));
      root.replaceChildren(intro);
    }

    home();
    return { start, home };
  }

  return { mount, evaluate };
})();
