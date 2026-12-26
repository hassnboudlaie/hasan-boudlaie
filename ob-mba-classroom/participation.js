(() => {
  "use strict";

  try { document.documentElement.dataset.theme = localStorage.getItem("ob-mba-theme") || "light"; } catch {}

  const api = "https://hxcjkewlaniahvuqwwbb.supabase.co/functions/v1/mba-ob-participation";
  const analyticsApi = api.replace("mba-ob-participation", "mba-ob-learning-analytics");
  const key = "mba-ob-classroom-attendance-identity-v1";
  const controls = document.querySelector("#portfolioControls");
  const status = document.querySelector("#portfolioStatus");
  const content = document.querySelector("#portfolioContent");
  const digits = new Intl.NumberFormat("fa-IR", { useGrouping: false });
  const dates = new Intl.DateTimeFormat("fa-IR", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Tehran" });
  const date = value => value ? dates.format(new Date(value)) : "";
  const escape = value => String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);

  const quizStatus = {
    not_ready: "آزمون آماده نشده", unscheduled: "زمان آزمون تعیین نشده",
    upcoming: "هنوز شروع نشده", open: "باز برای پاسخ‌گویی", missed: "مهلت گذشته، ارسالی ثبت نشده",
    started_no_submission: "شروع شده، ثبت نهایی انجام نشده",
    awaiting_release: "پاسخ‌ها ثبت شد، در انتظار انتشار نمره", graded: "ارزیابی‌شده",
  };
  const classroomStatus = {
    submitted: "ثبت‌شده", reviewed: "ارزیابی‌شده", revision_requested: "نیازمند بازبینی",
    pending: "در انتظار تأیید", approved: "تأییدشده", rejected: "تأیید نشده",
  };
  const teacherOnly = '<a class="btn" href="./index.html">بازگشت به کلاس</a>';
  let teacher = false;
  let generation = 0;
  const readIdentity=()=>{try{return JSON.parse(localStorage.getItem(key)||"null")}catch{return null}};
  const initial=readIdentity(),initialRole=initial?.role;let bound=initial?.token&&initialRole!=="guest"?{token:initial.token,role:initialRole}:null,invalidated=false;
  function current(){const id=readIdentity();return Boolean(bound&&id?.token===bound.token&&id?.role===bound.role)}
  function invalidate(){if(invalidated)return;invalidated=true;bound=null;teacher=false;generation++;controls.replaceChildren();content.replaceChildren();message(new Error("session_expired"),()=>{});}
  function checkIdentity(){if(bound&&!current())invalidate()}
  window.addEventListener("storage",e=>{if(e.key===key||e.key===null)checkIdentity()});
  window.addEventListener("pageshow",checkIdentity);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)checkIdentity()});

  async function call(action, studentId, endpoint = api) {
    if(!bound){if(initialRole==="guest")throw Error("forbidden");throw Error("session_expired")}
    if(!current()){invalidate();throw Error("session_expired")}
    const token=bound.token;
    const response = await fetch(endpoint, {
      method: "POST", cache: "no-store", headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(16000), body: JSON.stringify({
        action, token, ...(studentId ? { student_id: studentId } : {}),
      }),
    });
    const payload = await response.json();
    if(!current()||invalidated){invalidate();throw Error("session_expired")}
    if (!response.ok || !payload.ok) {const error=payload.error||"server_error";if(["forbidden","session_expired","student_disabled","teacher_auth_required"].includes(error))invalidate();throw Error(error)}
    return payload;
  }

  function message(error, retry) {
    const code = error?.message;
    status.textContent = "";
    if (code === "session_expired" || code === "forbidden") {
      controls.replaceChildren();teacher=false;
      content.innerHTML = '<section class="card"><p>' +
        (code === "forbidden" ? "این پرونده برای دانشجوی تأییدشده و مدرس کلاس در دسترس است." : "برای دیدن پرونده با حساب کلاس وارد شوید.") +
        '</p><a class="btn primary" href="./index.html?next=participation">ورود به کلاس</a></section>';
      return;
    }
    content.innerHTML = '<section class="card alert"><p>' +
      (code === "student_not_found" ? "پرونده این دانشجو در دسترس نیست." : "دریافت پرونده انجام نشد. دوباره تلاش کنید.") +
      '</p><button type="button" class="btn">تلاش مجدد</button></section>';
    content.querySelector("button").addEventListener("click", retry);
  }

  function quizRow(quiz) {
    const review = !teacher && ["graded", "open", "awaiting_release"].includes(quiz.status)
      ? '<a href="./index.html?session=' + quiz.session + '&amp;tab=finalQuiz">' +
        (quiz.status === "open" ? "رفتن به آزمون" : "مشاهده آزمون") + '</a>'
      : "";
    return '<div class="portfolio-session"><div class="portfolio-line"><strong>جلسه ' +
      digits.format(quiz.session) + '</strong><span>' +
      (quiz.score == null ? quizStatus[quiz.status] : digits.format(quiz.score) + ' از ۲۰ · ' +
        digits.format(quiz.correct_count) + ' پاسخ درست') +
      '</span></div>' + (quiz.submitted_at ? '<p class="portfolio-meta">ثبت نهایی ' + date(quiz.submitted_at) + '</p>' : '') +
      (quiz.started_at ? '<p class="portfolio-meta">شروع آزمون ' + date(quiz.started_at) + '</p>' : '') + review + '</div>';
  }

  function group(label, items, render) {
    return '<details class="portfolio-details"><summary>' + label + ' (' + digits.format(items.length) +
      ')</summary>' + (items.length ? items.map(render).join("") : '<p class="portfolio-session">سابقه‌ای ثبت نشده است.</p>') +
      '</details>';
  }

  function classroomSection({ quizzes, attendance, assignments, cases, participation = [] }) {
    const caseItems = [...cases, ...assignments.filter(item => item.kind === "case")];
    const visible = quiz => !["not_ready", "unscheduled"].includes(quiz.status) ||
      caseItems.some(item => item.session_no === quiz.session) || participation.some(item => item.session_no === quiz.session);
    const current = quizzes.filter(visible);
    const remaining = quizzes.filter(quiz => !visible(quiz));
    const work = assignments.filter(item => item.kind !== "case").sort((a,b) => a.session_no-b.session_no);
    function caseStatus(session) {
      const records = caseItems.filter(item => item.session_no === session && item.submitted_at);
      if (!records.length) return '<div class="portfolio-session"><div class="portfolio-line"><strong>تحلیل کیس جلسه ' +
        digits.format(session) + '</strong><span>هنوز ثبت نشده</span></div></div>';
      return records.map(item => '<div class="portfolio-session"><div class="portfolio-line"><strong>تحلیل کیس جلسه ' +
        digits.format(session) + (item.case_no ? ' · کیس ' + digits.format(item.case_no) + ' · ' + escape(item.case_title || '') : '') + '</strong><span style="font-weight:700;color:#08776b">' +
        escape(item.status === "submitted" ? "ثبت نهایی شد · در انتظار ارزیابی" : (classroomStatus[item.status] || "ثبت‌شده")) +
        (item.score == null ? "" : " · " + digits.format(item.score) + " از ۲۰") +
        '</span></div><p class="portfolio-meta">ثبت نهایی ' + date(item.submitted_at) + '</p>' +
        (item.feedback ? '<p class="portfolio-copy">بازخورد مدرس · ' + escape(item.feedback) + '</p>' : '') +
        (teacher ? '<a class="btn" href="./index.html?view=caseReviews">مشاهده پاسخ‌ها و ارزیابی کیس</a>' : '') + '</div>').join("");
    }
    function participationStatus(session) {
      return participation.filter(item => item.session_no === session).map(item => '<div class="portfolio-session"><div class="portfolio-line"><strong>' + (item.score == null ? 'مشارکت کلاسی جلسه ' : 'مشارکت گروهی جلسه ') + digits.format(session) + '</strong><span>' + (item.score == null ? 'مشارکت داشت' : 'امتیاز ' + digits.format(item.score) + (item.recoverable ? ' · قابل جبران' : '')) + '</span></div><p class="portfolio-copy">' + escape(item.feedback) + '</p><p class="portfolio-meta">ثبت ' + date(item.recorded_at) + '</p></div>').join('');
    }
    return '<section class="card" id="classroomHistory"><h2>فعالیت‌های کلاسی</h2><h3>وضعیت آزمون و تحلیل کیس هر جلسه</h3>' +
      (current.length ? current.map(quiz => '<section style="border:1px solid #9994;border-radius:12px;padding:.5rem;margin:.5rem 0"><h4 style="margin:.25rem .5rem">جلسه ' + digits.format(quiz.session) +
        '</h4>' + quizRow(quiz).replace('<strong>جلسه ', '<strong>آزمون جلسه ') + caseStatus(quiz.session) + participationStatus(quiz.session) + '</section>').join("") : '<p>هنوز آزمون برنامه‌ریزی‌شده یا ارسالی ثبت نشده است.</p>') +
      (remaining.length ? group("جلسات بدون آزمون زمان‌بندی‌شده", remaining, quizRow) : "") +
      (work.length ? group("سایر تکالیف کلاسی", work, item => '<article class="portfolio-record"><div class="portfolio-line"><strong>تکلیف جلسه ' +
        digits.format(item.session_no) + '</strong><span>' + escape(classroomStatus[item.status] || "") +
        (item.score == null ? '' : ' · ' + digits.format(item.score) + ' از ۲۰') + '</span></div><p class="portfolio-meta">ثبت ' +
        date(item.submitted_at) + '</p>' + (item.feedback ? '<p class="portfolio-copy">بازخورد مدرس · ' + escape(item.feedback) + '</p>' : '') + '</article>') : "") +
      group("حضور و غیاب", [...attendance].sort((a, b) => a.session_no - b.session_no), item => '<div class="portfolio-session portfolio-line"><strong>جلسه ' +
        digits.format(item.session_no) + '</strong><span>' + (item.status === 'absent' ? 'غایب' : classroomStatus[item.status]) + ' · ' + date(item.checked_at) + '</span></div>') +
      '</section>';
  }

  function topicLink(topic) {
    return '<a href="./community.html#topic/' + encodeURIComponent(topic.id) + '">' + escape(topic.title) + '</a>';
  }

  function record(topic, label, timestamp, details = "") {
    return '<article class="portfolio-record"><div class="portfolio-line"><strong>' + topicLink(topic) + '</strong><span class="portfolio-meta">' +
      label + ' · ' + date(timestamp) + '</span></div>' + details + '</article>';
  }

  function communitySection({ topics, replies, votes, reviews }) {
    const owned = new Set(topics.map(topic => topic.id));
    const replyCounts = new Map();
    for (const reply of replies) replyCounts.set(reply.topic.id, (replyCounts.get(reply.topic.id) || 0) + 1);
    return '<section class="card" id="communityHistory"><h2>باشگاه اندیشه</h2>' +
      group("موضوع‌های ساخته‌شده و هدایت بحث", topics, topic => record(topic, topic.kind === "wiki" ? "دانشنامه" : "کیس مدیریتی",
        topic.created_at, '<p>' + digits.format(topic.invites) + ' دعوت · ' + digits.format(replyCounts.get(topic.id) || 0) +
        ' دیدگاه یا پاسخ در بحث خود · ' + (topic.summary ? 'جمع‌بندی ثبت شده' : 'جمع‌بندی ثبت نشده') +
        '</p>' + (topic.summary ? '<p class="portfolio-copy">' + escape(topic.summary) + '</p>' : ''))) +
      group("دیدگاه‌ها و پاسخ‌ها در موضوع‌های دیگران", replies.filter(reply => !owned.has(reply.topic.id)),
        reply => record(reply.topic, reply.parent_reply_id ? "پاسخ" : "دیدگاه", reply.created_at,
          '<p class="portfolio-copy">' + escape(reply.body) + '</p>')) +
      group("رأی‌های ثبت‌شده", votes, vote => record(vote.topic, "شرکت در نظرسنجی", vote.updated_at)) +
      group("نمره‌ها و بازخورد مدرس", reviews, review => record(review.topic, digits.format(review.score) + " از ۱۰", review.reviewed_at,
        review.feedback ? '<p class="portfolio-copy">' + escape(review.feedback) + '</p>' : '')) +
      '</section>';
  }

  const areaNames = {
    home: "خانه", sessions: "جلسات", session: "جلسه", concepts: "مفاهیم", case: "کیس",
    resources: "منابع", quiz: "آزمون", performance: "پرونده", reflection: "تأمل", journey: "سفر یادگیری",
  };
  const actionNames = {
    open: "ورود", navigate: "مرور بخش", guided_step: "پیمودن گام آموزشی", case_work: "تحلیل کیس",
    quiz_open: "آزمون", resource_open: "مرور منبع", reflection_saved: "ثبت پاسخ", journey_check: "سفر یادگیری",
    assignment_open: "مشاهده تکلیف",
  };
  const minutes = seconds => digits.format(Math.floor((Number(seconds) || 0) / 60)) + " دقیقه";
  function usageMarkup({ summary, recent = [] }) {
    return '<div class="portfolio-line"><strong>' + digits.format(summary.visits) + ' ورود</strong><strong>' +
      minutes(summary.active_seconds) + ' استفادهٔ فعال</strong><strong>' +
      digits.format(summary.activity_count) + ' فعالیت</strong></div>' +
      (summary.latest_at ? '<p class="portfolio-meta">آخرین استفاده · ' + date(summary.latest_at) + '</p>' : '') +
      '<p class="portfolio-meta">زمان استفادهٔ فعال و نوع فعالیت در اپ ثبت می‌شود.</p>' +
      group("فعالیت‌های اخیر", recent.slice(0, 18), event => '<div class="portfolio-session portfolio-line"><strong>' +
        escape(actionNames[event.action] || "فعالیت آموزشی") + ' · ' + escape(areaNames[event.area] || "بخش دیگر") +
        (event.session_no ? ' · جلسه ' + digits.format(event.session_no) : '') + '</strong><span>' +
        date(event.recorded_at) + '</span></div>');
  }

  function loadOnOpen(panel, read, draw) {
    if (!panel) return;
    const host = panel.querySelector("[data-usage]");
    if (!host) return;
    async function refresh() {
      host.textContent = "در حال دریافت گزارش…";
      try {
        const result = await read();
        if (host.isConnected) draw(host, result);
      } catch {
        if (!host.isConnected) return;
        host.innerHTML = '<p>دریافت آمار ممکن نشد.</p><button type="button" class="btn">تلاش مجدد</button>';
        host.querySelector("button").addEventListener("click", refresh);
      }
    }
    function open() {
      if (!panel.open) return;
      panel.removeEventListener("toggle", open);
      refresh();
    }
    panel.addEventListener("toggle", open);
  }

  function render(data) {
    status.textContent = "";
    content.innerHTML = '<header class="portfolio-header"><h2>' + escape(data.student.full_name) +
        '</h2>' + (teacher && data.student.student_number ? '<p>شماره دانشجویی <bdi>' + escape(data.student.student_number) + '</bdi></p>' : '') +
        '</header><nav class="portfolio-menu" aria-label="بخش‌های پرونده"><a class="btn" href="#classroomHistory">فعالیت‌های کلاسی</a>' +
        '<a class="btn" href="#communityHistory">باشگاه اندیشه</a></nav>' + classroomSection(data.classroom) + communitySection(data.community) +
      '<details class="card" id="usageHistory"><summary>ورودها و فعالیت یادگیری</summary><div data-usage role="status"></div></details>';
    loadOnOpen(content.querySelector("#usageHistory"),
      () => teacher ? call("studentDetail", data.student.id, analyticsApi) : call("mine", null, analyticsApi),
      (host, result) => { host.innerHTML = usageMarkup(result); });
  }

  async function load(studentId) {
    const id = ++generation;
    content.innerHTML = "";
    status.textContent = "در حال دریافت پرونده…";
    try {
      const data = await call("portfolio", studentId);
      if (id !== generation) return;
      render(data);
    } catch (error) {
      if (id === generation) message(error, () => load(studentId));
    }
  }

  async function start() {
    if(invalidated)return;
    const run=++generation;
    status.textContent = "در حال بررسی دسترسی…";
    content.innerHTML = "";
    try {
      const data = await call("open");
      if(run!==generation||invalidated)return;
      let localRole;try{localRole=JSON.parse(localStorage.getItem(key)||"null")?.role}catch{}
      if(data.students&&localRole!=="teacher")throw Error("forbidden");
      if (!data.students) { render(data); return; }
      const { students } = data;
      teacher = true;
      status.textContent = "";
      if (!students.length) {
        content.innerHTML = '<section class="card"><p>هنوز دانشجوی تأییدشده‌ای برای نمایش پرونده وجود ندارد.</p>' + teacherOnly + '</section>';
        return;
      }
      controls.innerHTML = '<form class="card portfolio-picker"><label class="field"><span>انتخاب دانشجو</span>' +
        '<select name="student" required><option value="">نام دانشجو را انتخاب کنید</option>' +
        students.map(student => '<option value="' + escape(student.id) + '">' + escape(student.full_name) +
          (student.student_number ? ' · ' + escape(student.student_number) : '') + '</option>').join("") +
        '</select></label><button class="btn primary" type="submit">مشاهده پرونده</button></form>';
      const select = controls.querySelector("select");
      controls.querySelector("form").addEventListener("submit", event => {
        event.preventDefault();
        load(event.currentTarget.elements.student.value);
      });
      select.addEventListener("change", () => { if (select.value) load(select.value); });
      loadOnOpen(controls.querySelector("#classUsage"), () => call("classOverview", null, analyticsApi), (host, result) => {
        const roster = new Map(students.map(student => [student.id, student.full_name]));
        const visible = result.students.filter(student => roster.has(student.student_id));
        host.innerHTML = '<p class="portfolio-meta">' + digits.format(visible.length) + ' دانشجو · ' +
          minutes(visible.reduce((sum, student) => sum + Number(student.active_seconds || 0), 0)) + ' استفادهٔ فعال</p>' +
          visible.map(student => '<div class="portfolio-session portfolio-line"><button type="button" class="btn" data-usage-student="' +
            escape(student.student_id) + '">' + escape(roster.get(student.student_id)) + '</button><span>' +
            digits.format(student.visits) + ' ورود · ' + minutes(student.active_seconds) + '</span></div>').join("");
        host.querySelectorAll("[data-usage-student]").forEach(button => button.addEventListener("click", () => {
          select.value = button.dataset.usageStudent;
          host.closest("details").open = false;
          load(select.value);
        }));
      });

    } catch (error) {
      if(run===generation&&!invalidated)message(error, start);
    }
  }
  start();
})();
