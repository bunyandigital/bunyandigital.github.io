/* Clinic demo booking — five steps: branch → service → day → time → details.
   Structure lives in the HTML; this only handles state, locking and the API. */
(function () {
  var formBox = document.getElementById('bookForm');
  if (!formBox) return;

  var API = (document.currentScript && document.currentScript.getAttribute('data-api')) || '';
  var cfg = null, services = [], branches = [];
  var state = { branch: null, svc: null, date: null, time: null, allDays: false };

  var branchRow = document.getElementById('branchRow');
  var grid = document.getElementById('svcGrid');
  var svcPick = document.getElementById('svcPick');
  var dateRow = document.getElementById('dateRow');
  var timeRow = document.getElementById('timeRow');
  var dateEmpty = document.getElementById('dateEmpty');
  var timeEmpty = document.getElementById('timeEmpty');
  var err = document.getElementById('formErr');
  var doneBox = document.getElementById('doneBox');
  var stepsBar = document.getElementById('stepsBar');

  var steps = {};
  Array.prototype.forEach.call(formBox.querySelectorAll('.step'), function (el) {
    steps[Number(el.getAttribute('data-step'))] = el;
  });

  function get(path) {
    return fetch(API + path, { headers: { accept: 'application/json' } }).then(function (r) {
      if (!r.ok) throw new Error('http ' + r.status);
      return r.json();
    });
  }
  function post(path, body) {
    return fetch(API + path, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body)
    }).then(function (r) { return r.json().then(function (j) { return { status: r.status, body: j }; }); });
  }

  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function keyOf(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function label12(m) {
    var h = Math.floor(m / 60), mm = m % 60, ap = h < 12 ? 'ص' : 'م', hh = h % 12;
    if (hh === 0) hh = 12;
    return hh + ':' + pad(mm) + ' ' + ap;
  }
  var wdShort = new Intl.DateTimeFormat('ar-EG', { weekday: 'short' });
  var wdLong = new Intl.DateTimeFormat('ar-EG', { weekday: 'long' });
  var mdShort = new Intl.DateTimeFormat('ar-EG', { month: 'short' });
  var mdLong = new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long' });

  function money(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  // one number, four ways to type it: +201060594850 / 00201060594850 / 201060594850 / 01060594850
  function normPhone(v) {
    var d = String(v || '').replace(/[^\d]/g, '');
    if (d.indexOf('00') === 0) d = d.slice(2);
    if (d.length > 10 && d.indexOf('20') === 0) d = '0' + d.slice(2);
    return d;
  }
  function phoneOk(d) { return /^01[0125]\d{8}$/.test(d); }
  function branchObj(id) {
    for (var i = 0; i < branches.length; i++) if (branches[i].id === id) return branches[i];
    return null;
  }
  function currentSvc() {
    for (var i = 0; i < services.length; i++) if (services[i].id === state.svc) return services[i];
    return null;
  }

  /* ---------- steps ---------- */
  function reached() {
    // highest step the visitor is allowed to touch
    if (!state.branch) return 1;
    if (!state.svc) return 2;
    if (!state.date) return 3;
    if (state.time == null) return 4;
    return 5;
  }
  function paintSteps() {
    var open = reached();
    for (var n = 1; n <= 5; n++) {
      var el = steps[n];
      if (!el) continue;
      var locked = n > open;
      el.classList.toggle('locked', locked);
      if (locked) { el.setAttribute('aria-disabled', 'true'); el.inert = true; }
      else { el.removeAttribute('aria-disabled'); el.inert = false; }
    }
    if (stepsBar) {
      Array.prototype.forEach.call(stepsBar.children, function (seg, i) {
        seg.classList.toggle('on', i < open);
      });
    }
  }

  /* ---------- branches ---------- */
  function paintBranches() {
    if (!branchRow) return;
    Array.prototype.forEach.call(branchRow.children, function (b) {
      var on = b.getAttribute('data-branch') === state.branch;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  function hoursLabel(b) {
    var h = b && b.hours;
    if (typeof h === 'string') { try { h = JSON.parse(h); } catch (e) { h = null; } }
    if (!h || !Number.isFinite(Number(h.open)) || !Number.isFinite(Number(h.close))) return '';
    return label12(Number(h.open)) + ' — ' + label12(Number(h.close));
  }
  function renderBranches(list) {
    if (!branchRow || !list || !list.length) return;
    branchRow.innerHTML = '';
    list.forEach(function (b) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'branch';
      btn.setAttribute('data-branch', b.id);
      btn.innerHTML = '<b>' + (b.name || b.id) + '</b>' +
        (b.address ? '<span>' + b.address + '</span>' : '') +
        (hoursLabel(b) ? '<em>' + hoursLabel(b) + '</em>' : '');
      branchRow.appendChild(btn);
    });
    paintBranches();
  }

  /* ---------- services ---------- */
  function renderServices() {
    svcPick.innerHTML = '';
    if (grid) grid.innerHTML = '';
    services.forEach(function (s) {
      var card = document.createElement('div');
      card.className = 'svc';
      card.setAttribute('data-svc', s.id);
      card.innerHTML = '<div class="top"><b>' + s.name + '</b><span class="price">' + money(s.price) + ' ج.م</span></div>' +
        '<span>' + s.dur + ' دقيقة</span>' +
        '<button type="button">احجز</button>';
      if (grid) grid.appendChild(card);

      var pick = document.createElement('button');
      pick.type = 'button';
      pick.className = 'pick';
      pick.setAttribute('data-id', s.id);
      pick.innerHTML = '<b>' + s.name + '</b><span>' + money(s.price) + ' ج.م · ' + s.dur + ' دقيقة</span>';
      svcPick.appendChild(pick);
    });
  }

  function renderPicks() {
    Array.prototype.forEach.call(svcPick.children, function (el) {
      el.className = 'pick' + (el.getAttribute('data-id') === state.svc ? ' on' : '');
    });
    if (grid) Array.prototype.forEach.call(grid.children, function (el) {
      el.classList.toggle('on', el.getAttribute('data-svc') === state.svc);
    });
  }

  /* ---------- days ---------- */
  function dayList() {
    var out = [], base = new Date();
    base.setHours(0, 0, 0, 0);
    var total = Math.min((cfg && cfg.days) || 14, 14);
    for (var i = 0; i < total; i++) {
      var d = new Date(base.getTime());
      d.setDate(base.getDate() + i);
      out.push(d);
    }
    return out;
  }
  function branchClosedDay(d) {
    var b = branchObj(state.branch);
    var h = b && b.hours;
    if (typeof h === 'string') { try { h = JSON.parse(h); } catch (e) { h = null; } }
    var days = (h && h.days) || (cfg && cfg.hours);
    if (!days) return false;
    return !days[String(d.getDay())];
  }

  function renderDates() {
    dateRow.innerHTML = '';
    if (!state.branch || !state.svc) {
      dateEmpty.hidden = false;
      dateEmpty.textContent = 'اختار الفرع والخدمة الأول.';
      return;
    }
    dateEmpty.hidden = true;
    var list = dayList();
    var shown = state.allDays ? list : list.slice(0, 8);
    shown.forEach(function (d) {
      var k = keyOf(d), closed = branchClosedDay(d);
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'date' + (state.date === k ? ' on' : '') + (closed ? ' off' : '');
      b.disabled = closed;
      b.innerHTML = '<b>' + wdShort.format(d) + '</b><span>' + d.getDate() + ' ' + mdShort.format(d) + '</span>';
      if (!closed) b.addEventListener('click', function () {
        state.date = k; state.time = null;
        renderDates(); renderTimes(); paintSteps();
      });
      dateRow.appendChild(b);
    });
    if (list.length > 8) {
      var more = document.createElement('button');
      more.type = 'button';
      more.className = 'dates-more';
      more.textContent = state.allDays ? 'أيام أقل' : 'شوفي باقي الأيام';
      more.addEventListener('click', function () { state.allDays = !state.allDays; renderDates(); });
      dateRow.appendChild(more);
    }
  }

  /* ---------- times ---------- */
  function renderTimes() {
    timeRow.innerHTML = '';
    var svc = currentSvc();
    if (!state.branch || !svc || !state.date) {
      timeEmpty.hidden = false;
      timeEmpty.textContent = !state.branch ? 'اختار الفرع الأول.' : (!svc ? 'اختار الخدمة الأول.' : 'اختار اليوم، وهتلاقي المواعيد الفاضية هنا.');
      return;
    }
    timeEmpty.hidden = false;
    timeEmpty.textContent = 'بنجيب المواعيد الفاضية…';
    get('/api/availability?branch=' + encodeURIComponent(state.branch) +
        '&service=' + encodeURIComponent(state.svc) +
        '&date=' + encodeURIComponent(state.date))
      .then(function (res) {
        timeRow.innerHTML = '';
        if (res.closed) {
          timeEmpty.hidden = false;
          timeEmpty.textContent = 'الفرع مقفول اليوم ده. اختار يوم تاني.';
          return;
        }
        var slots = res.slots || [];
        if (state.date === keyOf(new Date())) {
          var d0 = new Date();
          var nowMins = d0.getHours() * 60 + d0.getMinutes();
          slots = slots.filter(function (t) { return t > nowMins + 30; });
        }
        if (!slots.length) {
          timeEmpty.hidden = false;
          timeEmpty.textContent = 'مفيش مواعيد فاضية في اليوم ده. جرّب يوم تاني.';
          return;
        }
        timeEmpty.hidden = true;
        slots.forEach(function (t) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'time' + (state.time === t ? ' on' : '');
          b.textContent = label12(t);
          b.addEventListener('click', function () {
            state.time = t;
            renderTimes();
            paintSteps();
          });
          timeRow.appendChild(b);
        });
        paintSteps();
      })
      .catch(function () {
        timeEmpty.hidden = false;
        timeEmpty.textContent = 'مش قادرين نجيب المواعيد دلوقتي. جرّب تحديث الصفحة.';
      });
  }

  /* ---------- selection handlers (delegated, so the static HTML works before the API answers) ---------- */
  if (branchRow) branchRow.addEventListener('click', function (e) {
    var b = e.target.closest('[data-branch]');
    if (!b) return;
    var id = b.getAttribute('data-branch');
    if (state.branch !== id) { state.branch = id; state.date = null; state.time = null; }
    paintBranches();
    renderDates(); renderTimes(); paintSteps();
  });
  svcPick.addEventListener('click', function (e) {
    var b = e.target.closest('[data-id]');
    if (!b) return;
    var id = b.getAttribute('data-id');
    if (state.svc !== id) { state.svc = id; state.date = null; state.time = null; }
    renderPicks(); renderDates(); renderTimes(); paintSteps();
  });
  if (grid) grid.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var card = b.closest('[data-svc]');
    if (!card) return;
    var id = card.getAttribute('data-svc');
    if (state.svc !== id) { state.svc = id; state.date = null; state.time = null; }
    renderPicks(); renderDates(); renderTimes(); paintSteps();
    document.getElementById('booking').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  /* ---------- errors ---------- */
  function clearErr() { err.textContent = ''; err.classList.remove('show'); }
  function fail(m) { err.textContent = m; err.classList.add('show'); }

  /* ---------- book ---------- */
  document.getElementById('doBook').addEventListener('click', function () {
    clearErr();
    var name = document.getElementById('fName').value.trim();
    var phone = document.getElementById('fPhone').value.trim();
    var web = document.getElementById('fWeb');
    if (web && web.value) return; // honeypot
    if (!state.branch) { fail('اختار الفرع.'); return; }
    if (!state.svc) { fail('اختار الخدمة.'); return; }
    if (!state.date) { fail('اختار اليوم.'); return; }
    if (state.time == null) { fail('اختار الساعة.'); return; }
    if (!name) { fail('اكتب اسمك.'); return; }
    var phoneN = normPhone(phone);
    if (!phoneOk(phoneN)) { fail('رقم الموبايل لازم 11 رقم ويبدأ بـ 010 أو 011 أو 012 أو 015 — وممكن تكتبيه بـ +20 أو 0020.'); return; }

    var btn = this;
    btn.disabled = true; btn.textContent = 'بنحجز…';
    post('/api/book', {
      branch: state.branch, service: state.svc, date: state.date, time: state.time,
      name: name, phone: phoneN
    }).then(function (res) {
      if (res.status === 200 && res.body && res.body.ok) {
        var b = res.body.booking;
        document.getElementById('doneCode').textContent = b.code;
        var d = new Date(b.date + 'T00:00:00');
        document.getElementById('doneBranch').textContent = b.branch;
        document.getElementById('doneService').textContent = b.service;
        document.getElementById('doneWhen').textContent = wdLong.format(d) + ' ' + mdLong.format(d) + ' · ' + label12(b.time);
        document.getElementById('donePrice').textContent = money(b.price) + ' ج.م';
        formBox.hidden = true;
        doneBox.hidden = false;
        doneBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
        try { document.dispatchEvent(new CustomEvent('booking:done', { detail: b })); } catch (e) {}
        btn.disabled = false; btn.textContent = 'احجز الميعاد';
        return;
      }
      btn.disabled = false; btn.textContent = 'احجز الميعاد';
      var err2 = res.body && res.body.error;
      if (err2 === 'taken') { fail('الميعاد ده اتقفل للتو. اختار ساعة تانية.'); renderTimes(); return; }
      if (err2 === 'closed') { fail('الفرع مقفول اليوم ده.'); return; }
      if (err2 === 'branch') { fail('الفرع ده مش متاح دلوقتي.'); return; }
      fail('مش قادرين نحجز دلوقتي. جرّب تاني.');
    }).catch(function () {
      btn.disabled = false; btn.textContent = 'احجز الميعاد';
      fail('مش قادرين نحجز دلوقتي. جرّب تاني.');
    });
  });

  document.getElementById('again').addEventListener('click', function () {
    state = { branch: null, svc: null, date: null, time: null, allDays: false };
    document.getElementById('fName').value = '';
    document.getElementById('fPhone').value = '';
    clearErr();
    paintBranches(); renderPicks(); renderDates(); renderTimes(); paintSteps();
    doneBox.hidden = true;
    formBox.hidden = false;
    document.getElementById('booking').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  paintSteps();
  paintBranches();

  get('/api/config').then(function (c) {
    cfg = c;
    services = c.services || [];
    branches = c.branches || [];
    /* the branch buttons and their hours stay exactly as written in the HTML */
    renderServices();
    renderDates();
    renderTimes();
    paintSteps();
  }).catch(function () {
    // keep the static branch + service lists visible; only the day/time steps need the API
    dateEmpty.hidden = false;
    dateEmpty.textContent = 'مش قادرين نحمّل المواعيد دلوقتي. جرّب تحديث الصفحة.';
    timeEmpty.hidden = false;
    timeEmpty.textContent = 'مش قادرين نحمّل المواعيد دلوقتي. جرّب تحديث الصفحة.';
  });
})();
