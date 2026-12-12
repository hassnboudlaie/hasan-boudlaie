"use strict";

(() => {
  const page = new URL(location.href);
  if (page.searchParams.get("book") !== "trost" || page.searchParams.get("track") === "learn") return;

  const prefix = "hb-trost-project-v1";
  const defaultId = "default";
  const defaultName = "پروندهٔ پیش‌فرض";
  const read = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  };
  const write = (key, data) => {
    try { localStorage.setItem(key, JSON.stringify(data)); return true; }
    catch { return false; }
  };
  const projects = () => ({ [defaultId]: defaultName, ...read(prefix + ":index", {}) });
  const requested = page.searchParams.get("project") || read(prefix + ":active", defaultId);
  const id = Object.hasOwn(projects(), requested) ? requested : defaultId;
  const name = projects()[id];
  const key = item => prefix + ":" + id + ":" + item;
  const birth = () => crypto.randomUUID();
  const fieldKey = field => key("field:" + field);
  const readFields = fields => Object.fromEntries(fields.map(field => [field, read(fieldKey(field), "")]));
  const roles = () => Object.entries(read(key("role-index"), {}))
    .map(([id]) => read(key("role:" + id), null)).filter(Boolean);
  const legacy = () => id === defaultId ? read("hb-trost-book-v1-organization", {}) : {};
  const readWorksheet = ref => read(key("worksheet:" + ref), legacy()[ref]);
  const readBrief = () => {
    const brief = read(key("brief"), null);
    if (!brief) return null;
    const values = readFields(Object.keys(brief.fields));
    return { ...brief, stale: Object.keys(values).some(field => values[field] !== brief.fields[field]) };
  };

  function pin(href, target = id) {
    const url = new URL(href, location.href);
    url.searchParams.set("project", target);
    return url.href;
  }

  window.HBTrostProject = {
    id, name, pin, roles, readFields, readBrief, readWorksheet,
    saveField: (field, value) => write(fieldKey(field), value),
    saveBrief: brief => write(key("brief"), brief),
    saveWorksheet: (ref, entry) => write(key("worksheet:" + ref), entry),
    saveRole(role, existingId) {
      const roleId = existingId || birth();
      if (!write(key("role:" + roleId), { ...role, id: roleId })) return null;
      if (!existingId && !write(key("role-index"), { ...read(key("role-index"), {}), [roleId]: true })) return null;
      return roleId;
    },
  };

  const panel = document.getElementById("tr-project-panel");
  if (!page.searchParams.has("chapter")) document.getElementById("trost-map").after(panel);
  const picker = document.getElementById("tr-project-select");
  const input = document.getElementById("tr-project-name");
  const status = document.getElementById("tr-project-status");
  const go = target => {
    const url = new URL(location.href);
    url.hash = "";
    location.href = pin(url, target);
  };
  document.getElementById("tr-project-title").textContent = "پروندهٔ سازمانی · " + name;
  for (const [value, label] of Object.entries(projects())) picker.add(new Option(label, value, false, value === id));
  picker.addEventListener("change", () => go(picker.value));
  document.getElementById("tr-project-add").addEventListener("click", () => {
    const title = input.value.trim();
    if (!title) {
      status.textContent = "نام سازمان، واحد یا پروژه را بنویسید.";
      input.focus();
      return;
    }
    const next = birth();
    if (!write(prefix + ":index", { ...read(prefix + ":index", {}), [next]: title })) {
      status.textContent = "مرورگر اجازهٔ ذخیرهٔ پرونده را نمی‌دهد.";
      return;
    }
    go(next);
  });
  document.querySelectorAll("[data-project-link]").forEach(link => { link.href = pin(link.href); });
  const orgLink = document.getElementById("trost-org-link");
  orgLink.href = pin(orgLink.href);
  document.getElementById("tr-project-base-link").href = pin("?book=trost&track=organization");
  document.getElementById("tr-project-book-link").href = pin("?book=trost&track=organization&chapter=all");
  panel.hidden = false;
  write(prefix + ":active", id);
})();
