'use strict';

window.CeoToday = (() => {
  const prefix = 'hb-ceo-today-v1:';
  const dateKey = () => {
    const now = new Date();
    return [now.getFullYear(), now.getMonth() + 1, now.getDate()].join('-');
  };
  const keyFor = day => prefix + day.id + (day.revision ? '@' + day.revision : '');
  const escapeIcs = value => value.replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\r?\n/g, '\\n');
  const stamp = date => date.toISOString().replace(/[-:]|\.\d{3}/g, '');

  function fold(line) {
    const encoder = new TextEncoder();
    const parts = [];
    let part = '';
    let length = 0;
    for (const char of line) {
      const bytes = encoder.encode(char).length;
      if (length + bytes > 75) {
        parts.push(part);
        part = ' ';
        length = 1;
      }
      part += char;
      length += bytes;
    }
    return [...parts, part].join('\r\n');
  }

  function download(slot, action, day) {
    const end = new Date(slot.getTime() + 10 * 60 * 1000);
    const lines = [
      'BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//HB Hub//CEO Daily Challenge//FA','CALSCALE:GREGORIAN',
      'BEGIN:VEVENT', 'UID:' + day.id + '-' + slot.getTime() + '@hb-hub.ceo-daily',
      'DTSTAMP:' + stamp(new Date()), 'DTSTART:' + stamp(slot), 'DTEND:' + stamp(end),
      'SUMMARY:' + escapeIcs(action), 'DESCRIPTION:' + escapeIcs(day.game.aftershock.question),
      'BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:PT0M','DESCRIPTION:' + escapeIcs(action),
      'END:VALARM','END:VEVENT','END:VCALENDAR',''
    ];
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([lines.map(fold).join('\r\n')], {type:'text/calendar;charset=utf-8'}));
    link.download = 'ceo-daily-follow-through.ics';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1500);
  }

  function mount(day, node, button, canSave) {
    const mission = day.game.aftershock;
    const panel = node('section', 'game-today');
    panel.append(node('h3', '', 'اقدام امروز شما'), node('p', '', mission.question));
    const actions = node('div', 'today-actions');
    const calendar = node('div', 'today-calendar');
    calendar.hidden = true;
    const label = node('label', '', 'ساعت محلی یادآور');
    const time = node('input');
    time.type = 'time';
    const soon = new Date(Date.now() + 30 * 60 * 1000);
    if (soon.getDate() === new Date().getDate()) {
      time.value = [soon.getHours(), soon.getMinutes()].map(n => String(n).padStart(2, '0')).join(':');
    }
    label.append(time);
    const status = node('p', 'game-helper');
    status.setAttribute('role','status');
    let choice = null;
    if (canSave) {
      try {
        const saved = JSON.parse(localStorage.getItem(keyFor(day)));
        if (saved?.date === dateKey() && mission.actions[saved.choice]) choice = saved.choice;
      } catch {
        // The mission remains usable if browser storage is disabled.
      }
    }

    function choose(index) {
      choice = index;
      for (const [i, control] of [...actions.children].entries()) control.setAttribute('aria-pressed', String(i === index));
      calendar.hidden = false;
      status.textContent = '';
      if (canSave) {
        try {
          localStorage.setItem(keyFor(day), JSON.stringify({date:dateKey(),choice:index}));
        } catch {
          status.textContent = 'این مرورگر انتخاب را ذخیره نمی‌کند.';
        }
      }
    }

    mission.actions.forEach((action, i) => {
      const control = button(action, 'game-secondary', () => choose(i));
      control.setAttribute('aria-pressed','false');
      actions.append(control);
    });
    calendar.append(label, button('دانلود یادآور تقویم', 'game-secondary', () => {
      if (!time.value) { status.textContent = 'ساعت را انتخاب کنید.'; time.focus(); return; }
      const [hour, minute] = time.value.split(':').map(Number);
      const slot = new Date();
      slot.setHours(hour, minute, 0, 0);
      if (slot <= new Date()) { status.textContent = 'یک ساعتِ بعد از الان برای امروز بگذارید.'; time.focus(); return; }
      download(slot, mission.actions[choice], day);
      status.textContent = 'فایل آماده است. برای فعال شدن یادآور، آن را در تقویم باز کنید.';
    }));
    panel.append(actions, calendar, status);
    if (choice !== null) choose(choice);
    return panel;
  }

  function clear() {
    try {
      Object.keys(localStorage).filter(key => key.startsWith(prefix)).forEach(key => localStorage.removeItem(key));
    } catch {
      // The browser controls access to storage.
    }
  }

  return { mount, clear };
})();
