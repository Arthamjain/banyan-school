/* Banyan — demo app.
   Plain JavaScript, no build step. Each section of the app is a "view" function
   that returns HTML and then wires up its own buttons. Routes are the URL hash
   (#today, #attendance …) and the role comes from ?role= or the "Viewing as" menu. */
(function () {
  const D = window.BANYAN_DATA;
  const view = document.getElementById('view');
  const nav = document.getElementById('nav');
  const pageTitle = document.getElementById('pageTitle');
  const roleSelect = document.getElementById('roleSelect');
  const rupees = (n) => '₹' + n.toLocaleString('en-IN');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const icon = (id) => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const toast = window.banyanToast;

  /* ---------- What each role sees (six jobs, never sixty menus) ---------- */
  const SECTIONS = {
    today:      { label: 'Today', icon: 'today' },
    attendance: { label: 'Attendance', icon: 'attendance' },
    fees:       { label: 'Fees', icon: 'fees' },
    homework:   { label: 'Homework', icon: 'homework' },
    messages:   { label: 'Messages', icon: 'messages' },
    timetable:  { label: 'Timetable', icon: 'timetable' },
    reports:    { label: 'Report cards', icon: 'report' }
  };
  const ROLE_NAV = {
    principal: ['today', 'attendance', 'fees', 'messages', 'timetable', 'reports'],
    teacher:   ['today', 'attendance', 'homework', 'messages', 'timetable', 'reports'],
    office:    ['today', 'fees', 'messages', 'reports'],
    parent:    ['today', 'homework', 'fees', 'messages']
  };

  /* ---------- State (kept in memory only — this is a demo) ---------- */
  const state = {
    role: new URLSearchParams(location.search).get('role') || 'principal',
    absent: new Set(['Riya Verma']),
    attendanceSaved: false,
    fees: D.fees.map((f) => ({ ...f, reminded: false })),
    feeFilter: 'all',
    homework: [...D.homework],
    approved: false
  };
  if (!ROLE_NAV[state.role]) state.role = 'principal';

  /* ---------- Date line ---------- */
  /* The demo is set on one fixed school morning, during period 3, so every
     screen tells the same story whatever day you open it. */
  document.getElementById('pageDate').textContent = D.demoDay;

  /* ---------- Text size switch (A / A+ / A++) ---------- */
  const sizeButtons = [...document.querySelectorAll('.text-size button')];
  function setScale(scale) {
    document.documentElement.style.setProperty('--text-scale', scale);
    sizeButtons.forEach((b) => b.setAttribute('aria-pressed', b.dataset.scale === String(scale)));
    try { localStorage.setItem('banyan-scale', scale); } catch (e) { /* private mode */ }
  }
  sizeButtons.forEach((b) => b.addEventListener('click', () => setScale(b.dataset.scale)));
  try { const s = localStorage.getItem('banyan-scale'); if (s) setScale(s); } catch (e) { /* ignore */ }

  /* ---------- Confirm dialog helper ---------- */
  const dialog = document.getElementById('confirm');
  function confirmAction({ title, body, ok }) {
    return new Promise((resolve) => {
      document.getElementById('confirmTitle').textContent = title;
      document.getElementById('confirmBody').innerHTML = body;
      document.getElementById('confirmOk').textContent = ok;
      dialog.returnValue = '';
      dialog.showModal();
      dialog.addEventListener('close', () => resolve(dialog.returnValue === 'ok'), { once: true });
    });
  }
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close('cancel'); });

  /* ---------- Role + navigation ---------- */
  function renderChrome() {
    const person = D.people[state.role];
    roleSelect.value = state.role;
    document.getElementById('me').innerHTML =
      `<span class="avatar">${person.short}</span><span class="me-text"><strong>${person.name}</strong><small>${person.title}</small></span>`;
    nav.innerHTML = ROLE_NAV[state.role].map((key) => {
      const s = SECTIONS[key];
      return `<a href="#${key}" data-key="${key}">${icon(s.icon)}<span>${s.label}</span></a>`;
    }).join('');
  }

  roleSelect.addEventListener('change', () => {
    state.role = roleSelect.value;
    const url = new URL(location.href);
    url.searchParams.set('role', state.role);
    url.hash = 'today';
    history.replaceState(null, '', url);
    renderChrome();
    route();
    toast(`You are now viewing Banyan as ${roleSelect.options[roleSelect.selectedIndex].text.toLowerCase()}`);
  });

  function route() {
    let key = location.hash.replace('#', '') || 'today';
    if (!ROLE_NAV[state.role].includes(key)) key = 'today';
    nav.querySelectorAll('a').forEach((a) => {
      if (a.dataset.key === key) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    pageTitle.textContent = SECTIONS[key].label;
    document.title = `${SECTIONS[key].label} · Banyan demo`;
    view.classList.remove('view-enter');
    void view.offsetWidth; // restart the enter animation
    view.classList.add('view-enter');
    VIEWS[key]();
    window.scrollTo({ top: 0 });
  }
  window.addEventListener('hashchange', () => { route(); view.focus({ preventScroll: true }); });

  /* =====================================================================
     VIEWS
     ===================================================================== */
  const VIEWS = {};

  /* ---------- Today ---------- */
  VIEWS.today = function () {
    const r = state.role;
    if (r === 'parent') return todayParent();

    const greet = 'Good morning';
    const parts = D.people[r].name.split(' ');
    const name = `${parts[0]} ${parts[parts.length - 1]}`; // "Mrs. Rao", the way staff are addressed
    const needs = {
      principal: [
        { text: 'Class 9C has not taken attendance yet', sub: 'Ms. Batra, 44 students', action: 'Remind Ms. Batra', id: 'remind9c' },
        { text: 'Sports day notice is waiting for you', sub: 'Written by Mr. Dsouza, to go to all parents', action: state.approved ? null : 'Read and approve', id: 'approve' },
        { text: '3 fees are late this month', sub: 'Total ₹62,500', action: 'See fees', href: '#fees' }
      ],
      teacher: [
        { text: state.attendanceSaved ? 'Attendance for 6B is saved' : 'Take attendance for 6B', sub: state.attendanceSaved ? 'Parents of absent children were told' : '32 students, takes about 30 seconds', action: state.attendanceSaved ? null : 'Take attendance', href: '#attendance' },
        { text: '6 children have not handed in Science work', sub: 'Parts of a flower, due yesterday', action: 'Send a gentle reminder', id: 'hwRemind' },
        { text: 'You have a free period at 10:20', sub: 'Staff room', action: null }
      ],
      office: [
        { text: '7 fee reminders are ready', sub: 'Term 2 fees, due 10 December', action: 'Review reminders', href: '#fees' },
        { text: '2 admission forms to check', sub: 'Class 1 for next year', action: null },
        { text: 'Bonafide certificate requested', sub: 'For Pranav Iyer, 6B', action: null }
      ]
    }[r];

    const stats = {
      principal: [
        { big: '94%', small: 'students in school today', tone: 'good' },
        { big: '2', small: 'teachers on leave, both covered', tone: 'calm' },
        { big: '₹4.2L', small: 'fees collected this week', tone: 'calm' }
      ],
      teacher: [
        { big: '4', small: 'classes left today', tone: 'calm' },
        { big: '31/32', small: 'in 6B today', tone: 'good' },
        { big: '3', small: 'homework posted this week', tone: 'calm' }
      ],
      office: [
        { big: '71%', small: 'of Term 2 fees collected', tone: 'good' },
        { big: '3', small: 'payments late', tone: 'bad' },
        { big: '₹4.2L', small: 'collected this week', tone: 'calm' }
      ]
    }[r];

    const openCount = needs.filter((n) => n.action).length;
    view.innerHTML = `
      <section class="hello">
        <h2>${greet}, ${esc(name)}.</h2>
        <p>${openCount === 0 ? 'Nothing needs you right now. Enjoy the quiet.' : `${openCount} ${openCount === 1 ? 'thing needs' : 'things need'} you today. Everything else is running.`}</p>
      </section>

      <section class="needs-panel" aria-labelledby="needsTitle">
        <h3 id="needsTitle">${icon('bell')} Needs you</h3>
        <ul class="needs">
          ${needs.map((n) => `
            <li class="${n.action ? 'is-open' : 'is-done'}">
              <span class="need-mark">${icon(n.action ? 'bell' : 'check')}</span>
              <div><strong>${esc(n.text)}</strong><small>${esc(n.sub)}</small></div>
              ${n.action ? (n.href
                ? `<a class="btn btn-small btn-primary" href="${n.href}">${esc(n.action)}</a>`
                : `<button class="btn btn-small btn-primary" data-act="${n.id}">${esc(n.action)}</button>`) : ''}
            </li>`).join('')}
        </ul>
      </section>

      <section class="stat-row" aria-label="Today in numbers">
        ${stats.map((s) => `<div class="stat stat-${s.tone}"><strong>${s.big}</strong><span>${s.small}</span></div>`).join('')}
      </section>

      ${r !== 'office' ? `
      <section class="panel" aria-labelledby="bellTitle">
        <div class="panel-head"><h3 id="bellTitle">The school day</h3><a href="#timetable">Full timetable</a></div>
        ${bellRibbon()}
      </section>` : ''}
    `;

    view.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', async () => {
      const act = b.dataset.act;
      if (act === 'remind9c') {
        doneButton(b, 'Reminder sent');
        toast('Reminder sent to Ms. Batra');
      } else if (act === 'hwRemind') {
        doneButton(b, 'Reminder sent');
        toast('Reminder sent to 6 children and their parents');
      } else if (act === 'approve') {
        const ok = await confirmAction({
          title: 'Sports day notice',
          body: `<p class="dialog-note">This will go to the parents of all 900 students.</p>
                 <div class="bubble">${esc(D.messageTemplates[2].text)}</div>`,
          ok: 'Approve and send'
        });
        if (ok) {
          state.approved = true;
          VIEWS.today();
          toast('Sports day notice approved and sent to 900 parents');
        }
      }
    }));
  };

  function bellRibbon() {
    const periods = ['1', '2', '3', '4', 'Lunch', '5', '6', '7'];
    return `<div class="ribbon">${periods.map((p, i) =>
      `<span class="${i < 2 ? 'is-done' : i === 2 ? 'is-now' : ''}">${i === 2 ? icon('bell') : ''}${p === 'Lunch' ? p : 'Period ' + p}</span>`).join('')}</div>
      <p class="ribbon-note">Period 3 is on now. Lunch at 11:00.</p>`;
  }

  function todayParent() {
    view.innerHTML = `
      <section class="hello">
        <h2>Hello, Mr. Verma.</h2>
        <p>Both children are in school today.</p>
      </section>
      <div class="kids">
        ${D.children.map((c) => `
          <article class="kid-card">
            <header><span class="avatar avatar-lg">${c.short}</span><div><h3>${esc(c.name)}</h3><p>Class ${c.cls}</p></div></header>
            <ul>
              <li><span>Today</span><strong>In school at ${c.inAt}</strong><span class="tag tag-good">Present</span></li>
              <li><span>Homework</span><strong>${esc(c.homework)}</strong><span class="tag tag-calm">Tomorrow</span></li>
              <li><span>Fees</span><strong>${rupees(c.fee.amount)}</strong><span class="tag tag-act">Due ${c.fee.due}</span></li>
            </ul>
            <a class="btn btn-primary" href="#fees">Pay ${esc(c.name.split(' ')[0])}’s fees</a>
          </article>`).join('')}
      </div>
      <section class="panel notice">
        ${icon('messages')}
        <div><strong>From the school, yesterday</strong><p>${esc(D.messageTemplates[1].text)}</p></div>
      </section>`;
  }

  /* ---------- Attendance ---------- */
  VIEWS.attendance = function () {
    if (state.role === 'principal') return attendanceSchool();
    const kids = D.students6B;
    const initials = (n) => n.split(' ').map((p) => p[0]).join('');
    view.innerHTML = `
      <section class="att-head">
        <div>
          <h2>Class 6B, Period 1</h2>
          <p>Everyone starts as present. <strong>Tap a child who is absent.</strong> Tap again to undo.</p>
        </div>
        <div class="att-count" aria-live="polite" id="attCount"></div>
      </section>
      ${state.attendanceSaved ? `<p class="saved-note">${icon('checkCircle')} Saved at 8:05. You can still change it until 10:00.</p>` : ''}
      <ul class="kid-grid" id="kidGrid">
        ${kids.map((k) => `
          <li><button type="button" class="kid ${state.absent.has(k) ? 'is-absent' : ''}" aria-pressed="${state.absent.has(k)}" data-name="${esc(k)}">
            <span class="kid-face">${initials(k)}</span>
            <span class="kid-name">${esc(k.split(' ')[0])}<small>${esc(k.split(' ').slice(1).join(' '))}</small></span>
            <span class="kid-state">${state.absent.has(k) ? 'Absent' : 'Present'}</span>
          </button></li>`).join('')}
      </ul>
      <div class="sticky-actions">
        <button type="button" class="btn btn-ghost" id="allPresent">${icon('undo')} Mark all present</button>
        <button type="button" class="btn btn-primary" id="saveAtt">${icon('check')} <span id="saveLabel"></span></button>
      </div>`;

    const count = () => {
      const a = state.absent.size;
      const p = kids.length - a;
      document.getElementById('attCount').innerHTML =
        `<span class="tag tag-good">${p} present</span><span class="tag ${a ? 'tag-bad' : 'tag-calm'}">${a} absent</span>`;
      document.getElementById('saveLabel').textContent = state.attendanceSaved ? 'Update attendance' : 'Save attendance';
    };
    count();

    view.querySelectorAll('.kid').forEach((btn) => btn.addEventListener('click', () => {
      const n = btn.dataset.name;
      const absent = !state.absent.has(n);
      absent ? state.absent.add(n) : state.absent.delete(n);
      btn.classList.toggle('is-absent', absent);
      btn.setAttribute('aria-pressed', absent);
      btn.querySelector('.kid-state').textContent = absent ? 'Absent' : 'Present';
      btn.classList.remove('flip'); void btn.offsetWidth; btn.classList.add('flip');
      count();
    }));

    document.getElementById('allPresent').addEventListener('click', () => {
      const before = new Set(state.absent);
      state.absent.clear();
      VIEWS.attendance();
      toast('Everyone is marked present', { undo: () => { state.absent = before; VIEWS.attendance(); } });
    });

    document.getElementById('saveAtt').addEventListener('click', () => {
      const a = [...state.absent];
      state.attendanceSaved = true;
      VIEWS.attendance();
      toast(a.length
        ? `Attendance saved for Class 6B. ${a.length === 1 ? a[0] + '’s parents were' : 'Parents of ' + a.length + ' children were'} told.`
        : 'Attendance saved for Class 6B. Everyone is present.');
    });
  };

  function attendanceSchool() {
    const rows = D.classAttendance;
    view.innerHTML = `
      <section class="hello">
        <h2>Attendance this morning</h2>
        <p>9 of 10 classes have taken attendance.</p>
      </section>
      <ul class="class-bars">
        ${rows.map((c) => {
          const pct = c.present == null ? 0 : Math.round((c.present / c.total) * 100);
          return `<li>
            <strong class="cb-name">${c.cls}</strong>
            <span class="cb-teacher">${c.teacher}</span>
            <span class="cb-bar" aria-hidden="true"><i style="--w:${pct}%"></i></span>
            ${c.present == null
              ? `<button class="btn btn-small btn-pencil" data-remind="${c.teacher}">Remind ${c.teacher}</button>`
              : `<span class="cb-num">${c.present} of ${c.total}<small>${pct}%</small></span>`}
          </li>`;
        }).join('')}
      </ul>`;
    view.querySelectorAll('[data-remind]').forEach((b) => b.addEventListener('click', () => {
      doneButton(b, 'Reminder sent');
      toast(`Reminder sent to ${b.dataset.remind}`);
    }));
  }

  /* ---------- Fees ---------- */
  VIEWS.fees = function () {
    if (state.role === 'parent') return feesParent();
    const f = state.feeFilter;
    const list = state.fees.filter((x) => f === 'all' || x.status === f);
    const label = { due: 'Due', late: 'Late', paid: 'Paid' };
    const tone = { due: 'act', late: 'bad', paid: 'good' };
    const toRemind = state.fees.filter((x) => x.status !== 'paid' && !x.reminded);
    const sum = (s) => state.fees.filter((x) => x.status === s).reduce((t, x) => t + x.amount, 0);

    view.innerHTML = `
      <section class="stat-row">
        <div class="stat stat-good"><strong>${rupees(sum('paid'))}</strong><span>paid this term</span></div>
        <div class="stat stat-act"><strong>${rupees(sum('due'))}</strong><span>due on 10 December</span></div>
        <div class="stat stat-bad"><strong>${rupees(sum('late'))}</strong><span>late</span></div>
      </section>

      <div class="toolbar">
        <div class="filters" role="group" aria-label="Show">
          ${['all', 'due', 'late', 'paid'].map((k) =>
            `<button type="button" aria-pressed="${f === k}" data-filter="${k}">${k === 'all' ? 'Everyone' : label[k]}</button>`).join('')}
        </div>
        <button type="button" class="btn btn-primary" id="bulkRemind" ${toRemind.length ? '' : 'disabled'}>
          ${icon('send')} ${toRemind.length ? `Preview ${toRemind.length} reminders` : 'All reminders sent'}
        </button>
      </div>

      <ul class="fee-list">
        ${list.map((x) => `
          <li>
            <span class="avatar">${x.name.split(' ').map((p) => p[0]).join('')}</span>
            <div class="fee-who"><strong>${esc(x.name)}</strong><small>Class ${x.cls}</small></div>
            <div class="fee-amt"><strong>${rupees(x.amount)}</strong><small>${x.status === 'paid' ? 'Paid' : x.status === 'late' ? 'Was due' : 'Due'} ${x.date}</small></div>
            <span class="tag tag-${tone[x.status]}">${label[x.status]}</span>
            ${x.status === 'paid'
              ? `<button type="button" class="btn btn-small btn-ghost" data-receipt="${esc(x.name)}">Share receipt</button>`
              : x.reminded
                ? `<span class="sent">${icon('check')} Reminder sent</span>`
                : `<button type="button" class="btn btn-small btn-ghost" data-remind="${esc(x.name)}">Send reminder</button>`}
          </li>`).join('') || `<li class="empty">No one here. Choose “Everyone” to see the full list.</li>`}
      </ul>`;

    view.querySelectorAll('[data-filter]').forEach((b) => b.addEventListener('click', () => { state.feeFilter = b.dataset.filter; VIEWS.fees(); }));
    view.querySelectorAll('[data-remind]').forEach((b) => b.addEventListener('click', () => {
      state.fees.find((x) => x.name === b.dataset.remind).reminded = true;
      doneButton(b, 'Reminder sent', () => VIEWS.fees());
      toast(`Reminder sent to ${b.dataset.remind}’s parents`);
    }));
    view.querySelectorAll('[data-receipt]').forEach((b) => b.addEventListener('click', () => {
      doneButton(b, 'Receipt shared');
      toast(`Receipt shared with ${b.dataset.receipt}’s parents`);
    }));
    document.getElementById('bulkRemind').addEventListener('click', async () => {
      const ok = await confirmAction({
        title: `Send ${toRemind.length} fee reminders?`,
        body: `<p class="dialog-note">Each family gets this message with their own child’s name and amount. Here is how Riya’s parents will see it:</p>
               <div class="bubble">Dear parent, Term 2 fees of ₹18,500 for Riya Verma (Class 6B) are due on 10 December. You can pay in the Banyan app or at the school office. Thank you. — Greenfield Public School</div>
               <p class="dialog-list"><strong>Going to:</strong> ${toRemind.map((x) => esc(x.name)).join(', ')}</p>`,
        ok: `Send ${toRemind.length} reminders`
      });
      if (ok) {
        toRemind.forEach((x) => { x.reminded = true; });
        VIEWS.fees();
        toast(`${toRemind.length} fee reminders sent`);
      }
    });
  };

  function feesParent() {
    view.innerHTML = `
      <section class="hello"><h2>Fees</h2><p>Term 2 fees are due on 10 December.</p></section>
      <ul class="fee-list">
        ${D.children.map((c) => `
          <li>
            <span class="avatar">${c.short}</span>
            <div class="fee-who"><strong>${esc(c.name)}</strong><small>Class ${c.cls}, Term 2</small></div>
            <div class="fee-amt"><strong>${rupees(c.fee.amount)}</strong><small>Due ${c.fee.due}</small></div>
            <span class="tag tag-act">Due</span>
            <button type="button" class="btn btn-small btn-primary" data-pay="${esc(c.name)}" data-amt="${c.fee.amount}">Pay ${rupees(c.fee.amount)}</button>
          </li>`).join('')}
      </ul>`;
    view.querySelectorAll('[data-pay]').forEach((b) => b.addEventListener('click', async () => {
      const ok = await confirmAction({
        title: `Pay ${rupees(+b.dataset.amt)} for ${b.dataset.pay}?`,
        body: `<p class="dialog-note">This is a demo. No money will move. In the real app you would pay by UPI, card or net banking here, and the receipt would appear straight away.</p>`,
        ok: 'Pay (demo)'
      });
      if (ok) { doneButton(b, 'Paid'); toast(`Demo payment done for ${b.dataset.pay}. The receipt is in Messages.`); }
    }));
  }

  /* ---------- Homework & lessons ---------- */
  VIEWS.homework = function () {
    const parent = state.role === 'parent';
    view.innerHTML = `
      <div class="hw-layout ${parent ? 'is-parent' : ''}">
        ${parent ? '' : `
        <form class="panel hw-form" id="hwForm" novalidate>
          <h2>Post homework</h2>
          <label>Class
            <select name="cls"><option>6B</option><option>6A</option><option>7A</option><option>8B</option></select>
          </label>
          <fieldset>
            <legend>Subject</legend>
            <div class="choice-row">
              ${['Maths', 'Science', 'English', 'Hindi'].map((s, i) => `<label class="choice"><input type="radio" name="subject" value="${s}" ${i === 0 ? 'checked' : ''}><span>${s}</span></label>`).join('')}
            </div>
          </fieldset>
          <label>What should students do?
            <textarea name="task" rows="3" placeholder="For example: Page 43, questions 1 to 5"></textarea>
          </label>
          <p class="field-error" id="taskError" hidden>${icon('help')} Write what the students should do, so parents know too.</p>
          <fieldset>
            <legend>When is it due?</legend>
            <div class="choice-row">
              ${['Tomorrow', 'In 2 days', 'Next Monday'].map((s, i) => `<label class="choice"><input type="radio" name="due" value="${s}" ${i === 0 ? 'checked' : ''}><span>${s}</span></label>`).join('')}
            </div>
          </fieldset>
          <button class="btn btn-primary" type="submit">${icon('send')} Post homework</button>
        </form>`}

        <section class="hw-list" aria-labelledby="hwTitle">
          <h2 id="hwTitle">${parent ? 'Riya’s homework, Class 6B' : 'Posted for Class 6B'}</h2>
          <ul id="hwItems">
            ${state.homework.map(hwItem).join('')}
          </ul>
        </section>
      </div>`;

    if (parent) return;
    const form = document.getElementById('hwForm');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const task = data.get('task').trim();
      const err = document.getElementById('taskError');
      if (!task) {
        err.hidden = false;
        form.task.focus();
        form.task.classList.add('shake');
        setTimeout(() => form.task.classList.remove('shake'), 500);
        return;
      }
      err.hidden = true;
      const item = { cls: data.get('cls'), subject: data.get('subject'), task, due: data.get('due'), by: 'Mr. Sheikh', fresh: true };
      state.homework.unshift(item);
      document.getElementById('hwItems').insertAdjacentHTML('afterbegin', hwItem(item));
      item.fresh = false;
      form.task.value = '';
      toast(`Homework posted to Class ${item.cls}. Students and parents can see it now.`);
    });
  };

  function hwItem(h) {
    const colour = { Maths: 'chalk', Science: 'leaf', English: 'sky', Hindi: 'pencil' }[h.subject] || 'sky';
    return `<li class="hw-item ${h.fresh ? 'is-fresh' : ''}">
      <span class="hw-subject hw-${colour}">${esc(h.subject)}</span>
      <p>${esc(h.task)}</p>
      <small>Class ${esc(h.cls)}, set by ${esc(h.by)}</small>
      <span class="tag ${h.due === 'Tomorrow' ? 'tag-act' : 'tag-calm'}">Due ${esc(h.due.replace(/^In /, 'in ').replace(/^Next /, 'next '))}</span>
    </li>`;
  }

  /* ---------- Messages ---------- */
  VIEWS.messages = function () {
    const parent = state.role === 'parent';
    const audiences = parent
      ? [{ v: 'teacher', t: 'Riya’s class teacher', s: 'Mr. Sheikh' }, { v: 'office', t: 'School office', s: 'Fees, certificates, transport' }]
      : [{ v: 'one', t: 'One parent', s: 'Choose a child' }, { v: 'class', t: 'A class', s: 'Class 6B, 32 families' }, { v: 'school', t: 'Whole school', s: '900 families' }];
    const counts = { one: 1, class: 32, school: 900, teacher: 1, office: 1 };

    view.innerHTML = `
      <div class="msg-layout">
        <form class="panel msg-form" id="msgForm" novalidate>
          <fieldset>
            <legend>Who is this for?</legend>
            <div class="audience">
              ${audiences.map((a, i) => `
                <label class="aud"><input type="radio" name="to" value="${a.v}" ${i === (parent ? 0 : 1) ? 'checked' : ''}>
                  <span><strong>${a.t}</strong><small>${a.s}</small></span></label>`).join('')}
            </div>
          </fieldset>
          ${parent ? '' : `
          <div class="templates">
            <span>Start from:</span>
            ${D.messageTemplates.map((t, i) => `<button type="button" class="chip" data-tpl="${i}">${t.label}</button>`).join('')}
          </div>`}
          <label>Your message
            <textarea name="body" rows="5" placeholder="Write as you would on WhatsApp. Short is best."></textarea>
          </label>
          <p class="field-error" id="msgError" hidden>${icon('help')} The message is empty. Write something or start from a ready message above.</p>
          <button class="btn btn-primary" type="submit">${icon('eye')} Preview and send</button>
        </form>

        <aside class="phone-preview" aria-label="How parents will see it">
          <p class="pp-label">How it will look on a parent’s phone</p>
          <div class="phone">
            <div class="phone-top"><span class="avatar">GP</span><strong>Greenfield Public School</strong></div>
            <div class="phone-body"><div class="bubble" id="bubble"><em>Your message will appear here as you type.</em></div></div>
          </div>
        </aside>
      </div>`;

    const form = document.getElementById('msgForm');
    const bubble = document.getElementById('bubble');
    const sync = () => {
      const v = form.body.value.trim();
      bubble.innerHTML = v ? esc(v).replace(/\n/g, '<br>') : '<em>Your message will appear here as you type.</em>';
    };
    form.body.addEventListener('input', sync);
    view.querySelectorAll('[data-tpl]').forEach((b) => b.addEventListener('click', () => {
      form.body.value = D.messageTemplates[+b.dataset.tpl].text;
      sync();
      bubble.classList.remove('pop'); void bubble.offsetWidth; bubble.classList.add('pop');
      form.body.focus();
    }));
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const body = form.body.value.trim();
      const err = document.getElementById('msgError');
      if (!body) { err.hidden = false; form.body.focus(); return; }
      err.hidden = true;
      const to = form.to.value;
      const n = counts[to];
      const who = audiences.find((a) => a.v === to).t.toLowerCase();
      const ok = await confirmAction({
        title: n > 1 ? `Send to ${n} families?` : `Send to ${who}?`,
        body: `${n > 30 ? `<p class="dialog-note warn">${icon('bell')} This goes to ${n} families at once. Check it carefully.</p>` : ''}
               <div class="bubble">${esc(body).replace(/\n/g, '<br>')}</div>`,
        ok: n > 1 ? `Send to ${n} families` : 'Send message'
      });
      if (ok) {
        form.body.value = '';
        sync();
        toast(n > 1 ? `Message sent to ${n} families` : `Message sent to ${who}`);
      }
    });
  };

  /* ---------- Timetable ---------- */
  VIEWS.timetable = function () {
    const principal = state.role === 'principal';
    view.innerHTML = `
      <section class="hello">
        <h2>${principal ? 'Mr. Sheikh’s day' : 'Your day'}</h2>
        <p>${principal ? 'Choose any teacher to see where they are. Ms. Kaur is on leave; her classes are covered.' : 'Science with 6B is on now, in the Science lab.'}</p>
      </section>
      <ol class="timeline">
        ${D.timetable.map((t) => `
          <li class="${t.now ? 'is-now' : ''} ${t.free ? 'is-free' : ''}">
            <time>${t.time}</time>
            <div><strong>${t.label}</strong>${t.room ? `<small>${t.room}</small>` : ''}</div>
            ${t.now ? `<span class="tag tag-act">On now</span>` : ''}
          </li>`).join('')}
      </ol>
      ${principal ? `<div class="panel sub-panel">
        <div><strong>Need a substitute?</strong><p>Banyan finds teachers who are free in that period and teach the same subject.</p></div>
        <button class="btn btn-primary" id="findSub">${icon('search')} Find a substitute for period 5</button>
      </div>` : ''}`;
    const fs = document.getElementById('findSub');
    if (fs) fs.addEventListener('click', () => { doneButton(fs, 'Ms. Gill will cover 7A'); toast('Ms. Gill will cover Class 7A in period 5. She has been told.'); });
  };

  /* ---------- Report cards (an empty state that invites action) ---------- */
  VIEWS.reports = function () {
    view.innerHTML = `
      <section class="empty-state">
        <div class="empty-art" aria-hidden="true">${icon('report')}</div>
        <h2>Term 2 report cards open on 15 December</h2>
        <p>Start entering marks now. When every subject is in, Banyan makes each child’s report card and shares it with their parents after your approval.</p>
        <button class="btn btn-primary" id="startMarks">${icon('plus')} Start entering marks</button>
        <p class="empty-hint">This part of the demo is still being designed. See the project’s GitHub issues to help build it.</p>
      </section>`;
    document.getElementById('startMarks').addEventListener('click', () => toast('Marks entry is coming soon in this demo'));
  };

  /* ---------- Helpers ---------- */
  function doneButton(btn, text, after) {
    btn.disabled = true;
    btn.classList.add('is-done');
    btn.innerHTML = `${icon('check')} ${esc(text)}`;
    if (after) setTimeout(after, 900);
  }

  renderChrome();
  route();
})();
