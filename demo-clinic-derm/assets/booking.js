/* Clinic demo booking widget — talks to the Cloudflare Worker API */
(function () {
  var grid = document.getElementById('svcGrid');
  if (!grid) return;

  var API = (document.currentScript && document.currentScript.getAttribute('data-api')) || '';
  var cfg = null, services = [], state = { svc: null, date: null, time: null };

  var svcPick = document.getElementById('svcPick');
  var dateRow = document.getElementById('dateRow');
  var timeRow = document.getElementById('timeRow');
  var timeEmpty = document.getElementById('timeEmpty');
  var toStep2 = document.getElementById('toStep2');
  var toStep3 = document.getElementById('toStep3');
  var err = document.getElementById('formErr');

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

  function currentSvc() {
    for (var i = 0; i < services.length; i++) if (services[i].id === state.svc) return services[i];
    return null;
  }
  function money(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  function renderServices() {
    grid.innerHTML = '';
    svcPick.innerHTML = '';
    services.forEach(function (s) {
      var card = document.createElement('div');
      card.className = 'svc';
      card.innerHTML = '<div class="top"><b>' + s.name + '</b><span class="price">' + money(s.price) + ' ج.م</span></div>' +
        '<span>' + s.dur + ' دقيقة</span>' +
        '<button type="button">احجز</button>';
      card.querySelector('button').addEventListener('click', function () {
        state.svc = s.id;
        renderPicks();
        document.getElementById('booking').scrollIntoView({ behavior: 'smooth', block: 'start' });
        goStep(1);
        toStep2.disabled = false;
      });
      grid.appendChild(card);

      var pick = document.createElement('button');
      pick.type = 'button';
      pick.className = 'pick';
      pick.setAttribute('data-id', s.id);
      pick.innerHTML = '<b>' + s.name + '</b><span>' + money(s.price) + ' ج.م · ' + s.dur + ' دقيقة</span>';
      pick.addEventListener('click', function () {
        state.svc = s.id; state.time = null;
        renderPicks();
        toStep2.disabled = false;
      });
      svcPick.appendChild(pick);
    });
  }

  function renderPicks() {
    Array.prototype.forEach.call(svcPick.children, function (el) {
      el.className = 'pick' + (el.getAttribute('data-id') === state.svc ? ' on' : '');
    });
  }

  function dayList() {
    var out = [], base = new Date();
    base.setHours(0, 0, 0, 0);
    var total = (cfg && cfg.days) || 14;
    for (var i = 0; i < total; i++) {
      var d = new Date(base.getTime());
      d.setDate(base.getDate() + i);
      out.push(d);
    }
    return out;
  }
  function isClosed(d) {
    if (!cfg || !cfg.hours) return false;
    return !cfg.hours[String(d.getDay())];
  }

  function renderDates() {
    dateRow.innerHTML = '';
    dayList().forEach(function (d) {
      var k = keyOf(d), closed = isClosed(d);
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'date' + (state.date === k ? ' on' : '') + (closed ? ' off' : '');
      b.disabled = closed;
      b.innerHTML = '<b>' + wdShort.format(d) + '</b><span>' + d.getDate() + ' ' + mdShort.format(d) + '</span>';
      if (!closed) b.addEventListener('click', function () {
        state.date = k; state.time = null;
        renderDates(); loadTimes();
      });
      dateRow.appendChild(b);
    });
  }

  function loadTimes() {
    var svc = currentSvc();
    timeRow.innerHTML = '';
    toStep3.disabled = true;
    if (!svc || !state.date) { timeEmpty.hidden = true; return; }
    timeEmpty.textContent = 'بنحمّل المواعيد…';
    timeEmpty.hidden = false;
    get('/api/availability?date=' + encodeURIComponent(state.date) + '&service=' + encodeURIComponent(svc.id))
      .then(function (res) {
        var slots = res.slots || [];
        if (!slots.length) {
          timeEmpty.textContent = res.closed ? 'العيادة مقفولة في اليوم ده.' : 'مفيش مواعيد فاضية في اليوم ده، جرّب يوم تاني.';
          timeEmpty.hidden = false;
          return;
        }
        timeEmpty.hidden = true;
        slots.forEach(function (t) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'time' + (state.time === t ? ' on' : '');
          b.textContent = label12(t);
          b.addEventListener('click', function () {
            state.time = t; loadTimes(); toStep3.disabled = false;
          });
          timeRow.appendChild(b);
        });
      })
      .catch(function () {
        timeEmpty.textContent = 'مش قادرين نجيب المواعيد دلوقتي. جرّب تاني.';
        timeEmpty.hidden = false;
      });
  }

  function goStep(n) {
    Array.prototype.forEach.call(document.querySelectorAll('.step'), function (el) {
      el.hidden = el.getAttribute('data-step') !== String(n);
    });
    Array.prototype.forEach.call(document.querySelectorAll('#steps div'), function (el) {
      var s = parseInt(el.getAttribute('data-s'), 10);
      el.className = s === n ? 'on' : (s < n ? 'done' : '');
    });
    if (n === 2) { renderDates(); loadTimes(); }
    if (n === 3) fillSummary();
  }

  function fillSummary() {
    var svc = currentSvc();
    var d = new Date(state.date + 'T00:00:00');
    document.getElementById('sumBox').innerHTML =
      '<div><span>الخدمة</span><b>' + svc.name + '</b></div>' +
      '<div><span>الميعاد</span><b>' + wdLong.format(d) + ' ' + mdLong.format(d) + ' · ' + label12(state.time) + '</b></div>' +
      '<div><span>المدة</span><b>' + svc.dur + ' دقيقة</b></div>' +
      '<div><span>السعر</span><b>' + money(svc.price) + ' ج.م</b></div>';
  }

  function fail(msg) { err.textContent = msg; err.className = 'err show'; }
  function clearErr() { err.className = 'err'; }

  document.getElementById('toStep2').addEventListener('click', function () { goStep(2); });
  toStep3.addEventListener('click', function () { clearErr(); goStep(3); });
  Array.prototype.forEach.call(document.querySelectorAll('[data-back]'), function (b) {
    b.addEventListener('click', function () { goStep(parseInt(b.getAttribute('data-back'), 10)); });
  });

  document.getElementById('doBook').addEventListener('click', function () {
    clearErr();
    var name = document.getElementById('fName').value.trim();
    var phone = document.getElementById('fPhone').value.trim();
    var note = document.getElementById('fNote').value.trim();
    if (!name) { fail('اكتب اسمك.'); return; }
    if (phone.replace(/\D/g, '').length < 8) { fail('اكتب رقم موبايل صح.'); return; }
    var btn = this;
    btn.disabled = true; btn.textContent = 'بنحجز…';
    post('/api/book', { service: state.svc, date: state.date, time: state.time, name: name, phone: phone, note: note })
      .then(function (res) {
        btn.disabled = false; btn.textContent = 'تأكيد الحجز';
        if (res.status !== 200 || !res.body.booking) {
          var e = (res.body && res.body.error) || 'unknown';
          if (e === 'taken') { fail('الميعاد ده اتحجز قبلك. اختار ميعاد تاني.'); goStep(2); loadTimes(); }
          else if (e === 'closed') { fail('العيادة مقفولة في اليوم ده. اختار يوم تاني.'); goStep(2); }
          else if (e === 'contact') { fail('راجع الاسم والرقم.'); }
          else { fail('مش قادرين نحجز دلوقتي. جرّب تاني.'); }
          return;
        }
        var b = res.body.booking;
        document.getElementById('doneCode').textContent = b.code;
        var d = new Date(b.date + 'T00:00:00');
        document.getElementById('doneSum').innerHTML =
          '<div><span>الخدمة</span><b>' + b.service + '</b></div>' +
          '<div><span>الميعاد</span><b>' + wdLong.format(d) + ' ' + mdLong.format(d) + ' · ' + label12(b.time) + '</b></div>' +
          '<div><span>السعر</span><b>' + money(b.price) + ' ج.م</b></div>';
        goStep(4);
      })
      .catch(function () {
        btn.disabled = false; btn.textContent = 'تأكيد الحجز';
        fail('مش قادرين نحجز دلوقتي. جرّب تاني.');
      });
  });

  get('/api/config').then(function (c) {
    cfg = c; services = c.services || [];
    renderServices();
  }).catch(function () {
    grid.innerHTML = '<div class="empty">مش قادرين نحمّل الخدمات دلوقتي.</div>';
  });
})();
