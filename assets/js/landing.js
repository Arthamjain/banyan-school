/* Banyan — landing page behaviour */
(function () {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Header gets a border once you scroll ---------- */
  const header = document.querySelector('.site-header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- The Today board: the school morning fills itself in ----------
     This is the page's single orchestrated animation (DESIGN.md §5).
     Sequence: bell moves to period 3 and rings → classes report attendance
     one by one while the ring fills → the "needs you" items appear. */
  const TOTAL = 900;
  const PRESENT = 846;
  const classes = ['1A', '1B', '2A', '3A', '4B', '5A', '6A', '6B', '7A', '8B', '10A', '11 Sci'];
  const ringFill = document.getElementById('ringFill');
  const ringCount = document.getElementById('ringCount');
  const classList = document.getElementById('tbClasses');
  const marker = document.getElementById('bellMarker');
  const cells = [...document.querySelectorAll('.tb-bells-track span')];
  const needs = [...document.querySelectorAll('#tbNeeds li')];
  const CIRC = 2 * Math.PI * 50;
  const NOW_INDEX = 2; // period 3

  function setRing(value) {
    ringCount.textContent = Math.round(value);
    ringFill.style.strokeDashoffset = CIRC * (1 - value / TOTAL);
  }

  function placeMarker(index) {
    const cell = cells[index];
    const track = cell.parentElement.getBoundingClientRect();
    const box = cell.getBoundingClientRect();
    marker.style.left = `${box.left - track.left + box.width / 2 - 11}px`;
  }

  function chip(name, late) {
    const li = document.createElement('li');
    if (late) li.className = 'is-late';
    li.innerHTML = `<svg aria-hidden="true"><use href="#i-${late ? 'bell' : 'check'}"/></svg>`;
    li.append(late ? `${name} not yet` : name);
    classList.append(li);
  }

  function finalState() {
    cells.forEach((c, i) => c.classList.toggle('is-done', i < NOW_INDEX));
    cells[NOW_INDEX].classList.add('is-now');
    placeMarker(NOW_INDEX);
    classList.innerHTML = '';
    classes.forEach((c) => chip(c));
    chip('9C', true);
    setRing(PRESENT);
    needs.forEach((n) => n.classList.add('is-in'));
  }

  function play() {
    placeMarker(0);
    // 1. the bell walks through the morning
    let step = 0;
    const walk = setInterval(() => {
      if (step < NOW_INDEX) cells[step].classList.add('is-done');
      step++;
      placeMarker(Math.min(step, NOW_INDEX));
      if (step >= NOW_INDEX) {
        clearInterval(walk);
        cells[NOW_INDEX].classList.add('is-now');
        setTimeout(() => marker.classList.add('is-ringing'), 900);
        setTimeout(fillAttendance, 700);
      }
    }, 650);

    // 2. classes report in, the ring fills
    function fillAttendance() {
      let i = 0;
      const per = PRESENT / classes.length;
      const tick = setInterval(() => {
        chip(classes[i]);
        setRing(Math.min(PRESENT, per * (i + 1)));
        i++;
        if (i >= classes.length) {
          clearInterval(tick);
          setRing(PRESENT);
          setTimeout(() => chip('9C', true), 250);
          // 3. what needs the principal
          needs.forEach((n, k) => setTimeout(() => n.classList.add('is-in'), 600 + k * 260));
        }
      }, 150);
    }
  }

  if (reduceMotion) {
    finalState();
  } else {
    // Start when the board is actually on screen (on phones it sits below the
    // fold), and after fonts load so the bell marker lands on the right cell.
    const board = document.getElementById('todayBoard');
    const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
    let started = false;
    const start = () => { if (!started) { started = true; fontsReady.then(() => setTimeout(play, 350)); } };
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) { io.disconnect(); start(); }
      }, { threshold: 0.35 });
      io.observe(board);
    } else {
      start();
    }
  }
  window.addEventListener('resize', () => placeMarker(NOW_INDEX));

  /* ---------- Role switcher (accessible tabs) ---------- */
  const roles = {
    principal: {
      person: 'Mrs. Kavita Rao, Principal',
      quote: '“I don’t want more reports. I want to know what needs me before a parent calls.”',
      gets: [
        'A Today screen with only the things that need a decision',
        'Live attendance for the whole school, by class',
        'Approve notices before they go to parents'
      ],
      link: 'app.html?role=principal',
      preview: `
        <div class="mini">
          <p class="mini-title">Today at Greenfield</p>
          <div class="mini-stat">
            <div><strong>94%</strong><span>students in school</span></div>
            <div><strong>2</strong><span>teachers on leave</span></div>
          </div>
          <div class="mini-row"><span>Class 9C attendance<small>Not taken yet</small></span><span class="tag tag-act">Remind</span></div>
          <div class="mini-row"><span>Sports day notice<small>From Mr. Dsouza</small></span><span class="tag tag-act">Approve</span></div>
          <div class="mini-row"><span>Period 5 substitute<small>For Ms. Kaur, Class 7A</small></span><span class="tag tag-good">Found</span></div>
        </div>`
    },
    teacher: {
      person: 'Mr. Imran Sheikh, Class teacher 6B',
      quote: '“Attendance should take less time than saying good morning.”',
      gets: [
        'Everyone starts as present. Tap only who is missing.',
        'Post homework with a photo of the board',
        'See your timetable and today’s classes on your phone'
      ],
      link: 'app.html?role=teacher#attendance',
      preview: `
        <div class="mini is-phone">
          <p class="mini-title">Class 6B: tap who is absent</p>
          <div class="mini-kids">
            <div class="mini-kid"><i>AK</i>Aarav</div>
            <div class="mini-kid"><i>DS</i>Diya</div>
            <div class="mini-kid is-absent"><i>RV</i>Riya</div>
            <div class="mini-kid"><i>KM</i>Kabir</div>
            <div class="mini-kid"><i>AN</i>Ananya</div>
            <div class="mini-kid"><i>VR</i>Vihaan</div>
            <div class="mini-kid"><i>SP</i>Sara</div>
            <div class="mini-kid"><i>IJ</i>Ishaan</div>
          </div>
          <div class="mini-btn">Save attendance (31 of 32 present)</div>
        </div>`
    },
    office: {
      person: 'Mrs. Lakshmi Iyer, Office & accounts',
      quote: '“I need to be sure before anything goes to 900 parents.”',
      gets: [
        'One list: who has paid, who is due, who is late',
        'Polite reminders with a preview before sending',
        'Receipts made and shared automatically'
      ],
      link: 'app.html?role=office#fees',
      preview: `
        <div class="mini">
          <p class="mini-title">Term 2 fees</p>
          <div class="mini-row"><span>Riya Verma, 6B<small>₹18,500 due 10 Dec</small></span><span class="tag tag-act">Due</span></div>
          <div class="mini-row"><span>Kabir Mehta, 4B<small>₹18,500 paid 2 Dec</small></span><span class="tag tag-good">Paid</span></div>
          <div class="mini-row"><span>Sara Pinto, 8B<small>₹21,000 was due 30 Nov</small></span><span class="tag tag-bad">Late</span></div>
          <div class="mini-btn">Preview 7 reminders</div>
        </div>`
    },
    parent: {
      person: 'Mr. Rakesh Verma, Parent of Riya (6B) and Arjun (3A)',
      quote: '“Just tell me if my children are in school, what homework they have, and when to pay.”',
      gets: [
        'One screen for each child',
        'Homework and notices in large, simple text',
        'Pay fees and get the receipt on your phone'
      ],
      link: 'app.html?role=parent',
      preview: `
        <div class="mini is-phone">
          <p class="mini-title">Riya, Class 6B</p>
          <div class="mini-row"><span>Today<small>In school at 7:52</small></span><span class="tag tag-good">Present</span></div>
          <div class="mini-row"><span>Maths homework<small>Page 42, Q 1–8</small></span><span class="tag tag-calm">Tomorrow</span></div>
          <div class="mini-row"><span>Term 2 fees<small>₹18,500</small></span><span class="tag tag-act">Due 10 Dec</span></div>
          <div class="mini-btn">Pay fees</div>
        </div>`
    }
  };

  const tabs = [...document.querySelectorAll('.role-tabs [role="tab"]')];
  const panel = document.getElementById('panel-role');
  const els = {
    person: document.getElementById('rolePerson'),
    quote: document.getElementById('roleQuote'),
    gets: document.getElementById('roleGets'),
    link: document.getElementById('roleLink'),
    preview: document.getElementById('rolePreview')
  };

  function render(key) {
    const r = roles[key];
    els.person.textContent = r.person;
    els.quote.textContent = r.quote;
    els.gets.innerHTML = r.gets.map((g) => `<li><svg aria-hidden="true"><use href="#i-checkCircle"/></svg><span>${g}</span></li>`).join('');
    els.link.href = r.link;
    els.link.textContent = `Open the demo as ${key === 'office' ? 'the office' : 'a ' + key}`;
    els.preview.innerHTML = r.preview;
  }

  function select(tab, focus) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
    });
    panel.setAttribute('aria-labelledby', tab.id);
    if (focus) tab.focus();
    if (reduceMotion) return render(tab.dataset.role);
    panel.classList.add('is-swapping');
    setTimeout(() => {
      render(tab.dataset.role);
      panel.classList.remove('is-swapping');
    }, 220);
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', (e) => {
      const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
      if (e.key in keys) {
        e.preventDefault();
        select(tabs[(i + keys[e.key] + tabs.length) % tabs.length], true);
      } else if (e.key === 'Home') { e.preventDefault(); select(tabs[0], true); }
      else if (e.key === 'End') { e.preventDefault(); select(tabs[tabs.length - 1], true); }
    });
  });
  render('principal');
})();
