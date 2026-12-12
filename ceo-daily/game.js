'use strict';

window.CeoDecisionRoom = (() => {
  const fa = new Intl.NumberFormat('fa-IR');
  const number = value => fa.format(value);
  const icons = ['♟', '♞', '♚'];
  const labels = ['گشایش', 'وسط‌بازی', 'پایان‌بازی'];
  function mark(symbol) {
    const icon = node('span', 'game-mark', symbol);
    icon.setAttribute('aria-hidden', 'true');
    return icon;
  }
  function legend() {
    const list = node('ul', 'command-legend');
    labels.forEach((label, i) => {
      const item = node('li');
      item.append(mark(icons[i]), document.createTextNode(label));
      list.append(item);
    });
    return list;
  }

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

  function mount(root, day, { onComplete, getSaved, canPersist, onMode }) {
    const { game } = day;
    let mode = '';
    let round = -1;
    let run;

    function steps(current) {
      const timeline = node('ol', 'game-steps');
      timeline.setAttribute('aria-label', 'مراحل بازی');
      labels.forEach((name, i) => {
        const step = node('li');
        step.append(mark(icons[i]), document.createTextNode(name));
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
      root.hidden = false;
      document.body.classList.add('in-game');
      const exit = button('بازگشت به خانه', 'exit-game', () => {
        root.hidden = true;
        document.getElementById('start').textContent = evaluate(day,getSaved()) ? 'مرور نتیجه  ←' : 'شروع بازی  ←';
        document.body.classList.remove('in-game');
        document.getElementById('start').focus();
      });
      root.replaceChildren(steps(round), panel, exit);
      document.getElementById('footer').hidden = round !== 3 || mode === 'watch';
      if (shouldFocus) focus(heading);
    }

    function roundHeader(box, title) {
      const meta = node('p', 'game-meta');
      meta.append(mark(icons[round]), node('time', '', game.times[round]));
      if (mode === 'watch') meta.append(node('span', 'game-pill', 'مسیر نمونه · بدون XP'));
      if (mode === 'replay') meta.append(node('span', 'game-pill', 'دور تمرینی'));
      const heading = node('h2', '', title);
      box.append(meta, heading);
      return heading;
    }

    function options(entries, confirm) {
      const list = node('div', 'game-options');
      entries.forEach(({ title, detail }, i) => {
        const control = button('', 'game-choice', () => confirm(i));
        const copy = node('div');
        copy.append(node('strong', '', title));
        if (detail) copy.append(node('span', '', detail));
        const arrow = node('span', 'game-arrow', '←');
        arrow.setAttribute('aria-hidden', 'true');
        control.append(copy, arrow);
        list.append(control);
      });
      return list;
    }

    function firstDecision() {
      const box = node('div');
      const heading = roundHeader(box, game.question);
      box.append(node('p','game-lead',day.hook));
      const facts = node('ul', 'game-facts');
      game.brief.forEach(fact => facts.append(node('li', '', fact)));
      box.append(facts, options(game.moves.map((move, i) => ({
        title: move.title, detail: move.style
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
      box.append(node('p', 'game-helper', 'مهره‌ها را روی خانه‌ها بکشید یا ＋ را بزنید.'));
      box.insertBefore(node('p','opening-effect', (firstMove.style || 'گشایش') + ' · ' + firstMove.effect), box.querySelector('.game-helper'));
      const position = node('p','position');
      position.setAttribute('role','status');
      let selectedToken = null;
      let drag = null;
      const banner = node('div', 'game-capacity');
      const bannerText = node('strong');
      bannerText.setAttribute('role', 'status');
      const tokens = node('div', 'game-tokens');
      tokens.setAttribute('aria-label', 'مهره‌های تیم');
      const pool = Array.from({ length: game.budget }, (_, i) => {
        function select() {
          selectedToken = selectedToken === i ? null : i;
          refresh();
        }
        const token = button('♟', 'game-token', event => {
          if (event.detail === 0) select();
        });
        token.setAttribute('aria-label', 'مهرهٔ ' + number(i + 1));
        token.addEventListener('pointerdown', event => {
          if (!event.isPrimary || event.button !== 0) return;
          drag = { id:event.pointerId, x:event.clientX, y:event.clientY, moved:false, ghost:null };
          token.setPointerCapture(event.pointerId);
        });
        token.addEventListener('pointermove', event => {
          if (drag?.id !== event.pointerId) return;
          if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 8) return;
          if (!drag.moved) {
            drag.moved = true;
            drag.ghost = node('span', 'game-token-ghost', '♟');
            document.body.append(drag.ghost);
          }
          drag.ghost.style.transform = `translate(${event.clientX - 18}px,${event.clientY - 18}px)`;
          const target = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-target]');
          for (const control of controls) control.card.classList.toggle('is-targeted', control.card === target && !control.up.disabled);
        });
        function finish(event, apply) {
          if (drag?.id !== event.pointerId) return;
          if (drag.moved) {
            const target = apply ? document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-target]') : null;
            drag.ghost.remove();
            for (const control of controls) control.card.classList.remove('is-targeted');
            if (target && root.contains(target)) controls[Number(target.dataset.target)].give();
          } else if (apply) {
            select();
          }
          drag = null;
        }
        token.addEventListener('pointerup', event => finish(event, true));
        token.addEventListener('pointercancel', event => finish(event, false));
        token.addEventListener('lostpointercapture', event => finish(event, false));
        tokens.append(token);
        return token;
      });
      banner.append(bannerText, tokens);
      const grid = node('div', 'game-grid');
      grid.setAttribute('aria-label', 'خانه‌های صفحهٔ فرمان');
      const controls = [];
      const next = button('ثبت چیدمان', 'game-primary', () => {
        round = 2;
        eventUpdate();
      });
      const back = button('بازبینی حرکت اول', 'game-secondary', () => {
        round = 0;
        firstDecision();
      });

      function refresh() {
        const remaining = game.budget - run.assignment.reduce((total, count) => total + count, 0);
        bannerText.textContent = remaining ? number(remaining) + ' ' + game.unit + ' آزاد' : 'تیم چیده شد';
        pool.forEach((token, i) => {
          token.disabled = i >= remaining;
          token.setAttribute('aria-pressed', String(i === selectedToken && !token.disabled));
        });
        next.disabled = remaining !== 0;
        const exposed = game.levers.filter((lever, i) =>
          run.assignment[i] + Number(lever.id === firstMove.boost) < lever.target);
        position.textContent = exposed.length ? 'خانه‌های آسیب‌پذیر · ' + exposed.map(lever => lever.title).join('، ') : '✓ پوزیسیون متعادل · همهٔ خانه‌ها پوشش دارند';
        controls.forEach(({ down, up, value, card, target }, i) => {
          const count = run.assignment[i];
          const covered = Math.min(game.levers[i].target, count + Number(game.levers[i].id === firstMove.boost));
          value.textContent = '♟'.repeat(count) || '○';
          value.setAttribute('aria-label', number(count) + ' ' + game.unit);
          controls[i].coverage.textContent = 'پوشش ' + number(covered) + ' از ' + number(game.levers[i].target);
          down.disabled = count === 0;
          up.disabled = count >= game.levers[i].target || remaining === 0;
          card.classList.toggle('is-ready', covered === game.levers[i].target);
          target.disabled = up.disabled;
        });
      }

      game.levers.forEach((lever, i) => {
        const card = node('article', 'game-lever');
        card.dataset.target = String(i);
        const description = node('div');
        const head = node('h3');
        const target = button(lever.title, 'game-drop', () => give(true));
        head.append(target);
        description.append(head);
        card.title = lever.action;
        if (firstMove.boost === lever.id) description.append(node('p', '', '◈ یک پوشش از حرکت اول'));
        const counter = node('div', 'game-counter');
        const assigned = node('div', 'game-assigned');
        const value = node('output');
        const coverage = node('small');
        assigned.append(value, coverage);
        function change(delta, moveFocus = true) {
          selectedToken = null;
          run.assignment[i] += delta;
          refresh();
          if (moveFocus && delta > 0 && up.disabled) (next.disabled ? down : next).focus();
          if (moveFocus && delta < 0 && down.disabled) up.focus();
        }
        function give(moveFocus = false) {
          if (!up.disabled) change(1, moveFocus);
        }
        const down = button('−', 'game-adjust', () => change(-1));
        const up = button('+', 'game-adjust', () => change(1));
        down.setAttribute('aria-label', 'یک ' + game.unit + ' کم کن از ' + lever.title);
        up.setAttribute('aria-label', 'یک ' + game.unit + ' اضافه کن به ' + lever.title);
        counter.append(down, assigned, up);
        card.append(description, counter);
        grid.append(card);
        controls.push({ down, up, value, coverage, card, target, give });
        card.addEventListener('click', event => {
          if (selectedToken !== null && !event.target.closest('button')) give();
        });
      });

      const handoff = node('div', 'game-handoff');
      handoff.append(next, back);
      box.append(banner, grid, position, handoff);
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
      const status = node('p', 'game-helper', available >= signal.target ? '● فروش آمادهٔ تماس است.' : '○ پوشش فروش ناقص است.');
      if (signal.id !== 'customers') status.textContent = (available >= signal.target ? '● ' : '○ ') + signal.title + (available >= signal.target ? ' آماده است.' : ' پوشش کافی ندارد.');
      box.append(alert, status);
      const lines = node('div', 'repair');
      const missing = signal.target - available;
      if (missing === 1) {
        const sources = game.levers.flatMap((lever, i) =>
          i !== signalIndex && run.assignment[i] ? [{lever, i}] : []);
        const adjust = button('یک مهره جابه‌جا کنید', 'game-secondary', () => {
          lines.replaceChildren(node('p','game-helper','برای تقویت ' + signal.title + ' از کجا نیرو می‌گیرید؟'));
          sources.forEach(({lever, i}) => {
            const safe = run.assignment[i] + Number(game.moves[run.move].boost === lever.id) > lever.target;
            lines.append(button(lever.title + (safe ? ' · نیروی مازاد' : ' · کاهش پوشش'), 'game-secondary', () => {
              run.assignment[i]--;
              run.assignment[signalIndex]++;
              status.textContent = '✓ ' + signal.title + ' تقویت شد. ' + (safe ? 'پوشش سایر خانه‌ها حفظ شد.' : lever.title + ' ضعیف‌تر شد.');
              lines.replaceChildren(button('لغو جابه‌جایی', 'game-secondary', () => {
                run.assignment[i]++;
                run.assignment[signalIndex]--;
                eventUpdate();
              }));
            }));
          });
          lines.append(button('حفظ چیدمان', 'game-secondary', () => lines.replaceChildren(adjust)));
        });
        lines.append(adjust);
        box.append(lines);
      }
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
      const heading = node('h2', '', 'نتیجهٔ بازی');
      title.append(heading, node('strong', 'game-total', number(outcome.total) + ' از ۱۰۰'));
      const baseline = evaluate(day, scored);
      const earned = outcome.total >= game.badge.threshold;
      const label = mode === 'watch' ? 'نتیجهٔ مسیر نمونه · بدون XP'
        : mode === 'replay' && baseline ? 'دور تمرینی · رکورد شما ' + number(baseline.total) + ' از ۱۰۰ است.'
        : earned ? 'نشان «' + game.badge.title + '» · ۵ امتیاز اضافه' : 'تلاش اول ثبت شد.';
      box.append(title, node('p', 'game-result-mode', label + (mode !== 'watch' && !canPersist() ? ' ذخیرهٔ این مرورگر در دسترس نیست.' : '')));

      const scores = node('div', 'game-scores');
      labels.forEach((name, i) => {
        const card = node('article', 'game-score');
        card.append(node('h3', '', name), node('strong', '', number(outcome.parts[i]) + ' از ' + number([30, 40, 30][i])));
        scores.append(card);
      });
      box.append(scores);
      const explanation = node('div', 'game-evidence');
      explanation.append(node('p', '', day.options[result.move].why), node('p', '', day.options[result.move].next));


      const impact = node('ul', 'game-impact');
      game.levers.forEach((lever, i) => {
        const ready = outcome.coverage[i] === lever.target;
        const row = node('li');
        row.toggleAttribute('data-gap', !ready);
        row.append(node('b', '', lever.title + (ready ? ' · پوشش کامل' : ' · نیاز به اقدام')), node('div', '', ready ? lever.ready : lever.gap));
        impact.append(row);
      });
      const outcomeCopy = outcome.gap ? outcome.gap.effect : game.update.choices[result.response].effect;
      box.append(node('p', 'game-outcome', outcomeCopy));
      if (outcome.gap) box.append(node('p', 'game-helper', '−' + number(outcome.gap.penalty) + ' امتیاز از پوشش ناکافی'));
      if (game.aftershock && mode !== 'watch') box.append(CeoToday.mount(day, node, button, true));
      const rule = node('details', 'game-rule');
      rule.append(node('summary', '', 'مرور حرکت‌ها'),
        node('p', '', 'تصمیم نخست: ' + game.moves[result.move].title + ' · واکنش نهایی: ' + game.update.choices[result.response].title),
        node('p', '', '۳۰ امتیاز برای تصمیم نخست، ۴۰ برای پوشش مأموریت‌ها و ۳۰ برای واکنش نهایی. اگر مأموریت لازم برای اجرای واکنش آماده نباشد، بخشی از امتیاز واکنش کم می‌شود.'));
      rule.append(explanation, impact, node('p', '', day.reflection));
      rule.append(node('p','',day.trap),node('p','',day.takeaway));
      box.append(rule);

      const actions = node('div', 'game-handoff');
      actions.append(button(mode === 'watch' ? 'حالا فرمان را بگیر' : 'بازی دوباره', 'game-secondary', () => start('play')));
      if (mode !== 'watch') {
        actions.append(button('یک حرکت را عوض کن', 'game-secondary', () => {
          mode = 'replay';
          run = {...result, assignment:[...result.assignment]};
          round = 2;
          eventUpdate();
        }));
      }
      box.append(actions);
      paint(box, heading, !restored);
    }

    function watchStep() {
      const box = node('div');
      const move = game.moves[run.move];
      const response = game.update.choices[run.response];
      const heading = roundHeader(box, [move.title, game.allocationTitle, response.title][round]);
      if (round === 1) {
        const lineup = node('div', 'watch-lineup');
        game.levers.forEach((lever, i) => {
          const item = node('div');
          item.append(node('strong', '', lever.title), node('span', 'lineup-count', number(run.assignment[i]) + ' ' + game.unit));
          lineup.append(item);
        });
        box.append(lineup);
      } else {
        box.append(node('p', 'game-lead', round === 0 ? move.effect : game.update.story));
      }
      const actions = node('div', 'game-handoff');
      actions.append(button(round === 2 ? 'دیدن پیامد' : 'نمای بعد', 'game-primary', () => {
        round++;
        if (round === 3) summary(run);
        else watchStep();
      }));
      box.append(actions);
      paint(box, heading);
    }

    function start(intent) {
      mode = intent === 'play' && evaluate(day, getSaved()) ? 'replay' : intent;
      onMode(mode);
      round = 0;
      run = { move: null, response: null, assignment: game.levers.map(() => 0) };
      if (mode === 'watch') {
        run.move = day.options.findIndex(option => option.grade === 15);
        const boost = game.moves[run.move].boost;
        run.assignment = game.levers.map(lever => lever.target - Number(lever.id === boost));
        run.response = game.update.choices.findIndex(choice => choice.score === 30);
        watchStep();
      } else {
        firstDecision();
      }
    }

    function home() {
      mode = '';
      round = -1;
      const saved = getSaved();
      if (evaluate(day, saved)) {
        round = 3;
        summary(saved, saved, true);
        document.getElementById('start').textContent = 'بازی دوباره  ←';
        return;
      }
      document.getElementById('start').textContent = 'شروع بازی  ←';
      root.replaceChildren();
      root.hidden = true;
      document.body.classList.remove('in-game');
    }

    home();
    function enter() {
      if (evaluate(day,getSaved()) && root.hidden) home();
      else start('play');
    }
    return { start, home, enter };
  }

  return { mount, evaluate, legend };
})();
