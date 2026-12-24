/* Offers carousel: reads offers.json, shows only active offers inside their date range,
   one slide at a time, autoplay 4s, swipe + arrows + dots, respects prefers-reduced-motion. */
(function () {
  var box = document.getElementById('offersBox');
  if (!box) return;

  var AUTOPLAY_MS = 4000;
  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;

  function todayCairo() {
    try { return new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' }); }
    catch (e) { return new Date().toISOString().slice(0, 10); }
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmtEnd(s2) {
    try { return new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long' }).format(new Date(s2 + 'T00:00:00')); }
    catch (e) { return s2; }
  }
  function arNum(n) { return String(n); }

  fetch('offers.json?v=' + Date.now(), { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : { offers: [] }; })
    .then(function (j) {
      var today = todayCairo();
      var list = (j.offers || []).filter(function (o) {
        return o && o.active !== false && o.starts && o.ends && o.starts <= today && o.ends >= today;
      });
      if (!list.length) { box.hidden = true; return; }
      build(list);
    })
    .catch(function () { box.hidden = true; });

  function card(o) {
    var bookHref = document.getElementById('booking') ? '#booking' : 'index.html#booking';
    var price = '<b>' + esc(o.price_after) + ' ج.م</b>' + (o.price_before ? '<s>' + esc(o.price_before) + ' ج.م</s>' : '');
    var d = document.createElement('article');
    d.className = 'offer-card';
    d.innerHTML =
      '<div class="offer-top"><span class="offer-tag">عرض محدود</span>' +
      (o.ends ? '<span class="offer-until">لحد ' + esc(fmtEnd(o.ends)) + '</span>' : '') + '</div>' +
      '<b class="offer-title">' + esc(o.title) + '</b>' +
      (o.descr ? '<span class="offer-desc">' + esc(o.descr) + '</span>' : '') +
      '<div class="offer-foot"><div class="offer-price">' + price + '</div>' +
      '<a class="offer-cta" href="' + bookHref + '">احجز العرض</a></div>';
    return d;
  }

  function build(list) {
    var n = list.length;
    box.innerHTML = '';
    box.hidden = false;
    box.className = 'offers of';
    box.setAttribute('role', 'region');
    box.setAttribute('aria-roledescription', 'carousel');
    box.setAttribute('aria-label', 'العروض');

    var vp = document.createElement('div');
    vp.className = 'of-vp';
    var track = document.createElement('div');
    track.className = 'of-track';
    list.forEach(function (o, i) {
      var c = card(o);
      c.setAttribute('role', 'group');
      c.setAttribute('aria-roledescription', 'slide');
      c.setAttribute('aria-label', arNum(i + 1) + ' من ' + arNum(n));
      track.appendChild(c);
    });
    vp.appendChild(track);
    box.appendChild(vp);

    var dots = null, nav = null, prev = null, next = null;
    if (n > 1) {
      nav = document.createElement('div');
      nav.className = 'of-nav';

      prev = document.createElement('button');
      prev.type = 'button';
      prev.className = 'of-arrow of-prev';
      prev.setAttribute('aria-label', 'العرض السابق');
      prev.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7"/></svg>';

      dots = document.createElement('div');
      dots.className = 'of-dots';

      next = document.createElement('button');
      next.type = 'button';
      next.className = 'of-arrow of-next';
      next.setAttribute('aria-label', 'العرض التالي');
      next.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 5l7 7-7 7"/></svg>';

      nav.appendChild(prev);
      nav.appendChild(dots);
      nav.appendChild(next);
      box.appendChild(nav);

      for (var i = 0; i < n; i++) {
        (function (k) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'of-dot';
          b.setAttribute('aria-label', 'العرض ' + arNum(k + 1));
          b.addEventListener('click', function () { go(k, true); });
          dots.appendChild(b);
        })(i);
      }
    }

    var idx = 0, timer = null, resumeTimer = null, dragging = false, startX = 0, dx = 0, width = 1;

    function place(pct, animate) {
      track.style.transition = animate ? '' : 'none';
      track.style.transform = 'translate3d(' + pct + '%,0,0)';
      if (!animate) { void track.offsetWidth; track.style.transition = ''; }
    }
    function paint() {
      place(idx * 100, true);
      if (dots) {
        Array.prototype.forEach.call(dots.children, function (b, k) {
          if (k === idx) b.setAttribute('aria-current', 'true');
          else b.removeAttribute('aria-current');
        });
      }
      Array.prototype.forEach.call(track.children, function (c, k) {
        c.setAttribute('aria-hidden', k === idx ? 'false' : 'true');
      });
    }
    function go(k, manual) {
      idx = (k + n) % n;
      paint();
      if (manual) restart();
    }
    function stop() { if (timer) { clearInterval(timer); timer = null; } }
    function start() {
      if (n < 2 || (reduce && reduce.matches)) return;
      stop();
      timer = setInterval(function () { idx = (idx + 1) % n; paint(); }, AUTOPLAY_MS);
    }
    function restart() { stop(); if (resumeTimer) clearTimeout(resumeTimer); resumeTimer = setTimeout(start, AUTOPLAY_MS); }
    function hold() { stop(); if (resumeTimer) { clearTimeout(resumeTimer); resumeTimer = null; } }

    // first paint without animation so nothing jumps on load
    place(0, false);
    paint();
    start();

    if (prev) prev.addEventListener('click', function () { go(idx - 1, true); });
    if (next) next.addEventListener('click', function () { go(idx + 1, true); });

    box.addEventListener('mouseenter', hold);
    box.addEventListener('mouseleave', function () { restart(); });
    box.addEventListener('focusin', hold);
    box.addEventListener('focusout', function (e) {
      if (!box.contains(e.relatedTarget)) restart();
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) hold(); else restart();
    });
    if (reduce) {
      var onReduce = function () { if (reduce.matches) hold(); else restart(); };
      if (reduce.addEventListener) reduce.addEventListener('change', onReduce);
      else if (reduce.addListener) reduce.addListener(onReduce);
    }

    // touch / pointer swipe
    vp.addEventListener('pointerdown', function (e) {
      if (n < 2 || (e.pointerType === 'mouse' && e.button !== 0)) return;
      dragging = true; startX = e.clientX; dx = 0;
      width = vp.getBoundingClientRect().width || 1;
      hold();
      track.style.transition = 'none';
    });
    vp.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      dx = e.clientX - startX;
      if (Math.abs(dx) > 6 && e.cancelable) e.preventDefault();
      place(idx * 100 + (dx / width) * 100, false);
    });
    function endDrag() {
      if (!dragging) return;
      dragging = false;
      var threshold = Math.max(36, width * 0.14);
      if (Math.abs(dx) >= threshold) {
        // RTL: dragging right (dx > 0) reveals the next slide
        go(dx > 0 ? idx + 1 : idx - 1, false);
      } else {
        paint();
      }
      dx = 0;
      restart();
    }
    vp.addEventListener('pointerup', endDrag);
    vp.addEventListener('pointercancel', endDrag);
    vp.addEventListener('pointerleave', endDrag);
    vp.addEventListener('dragstart', function (e) { e.preventDefault(); });

    // keyboard
    box.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { go(idx + 1, true); e.preventDefault(); }
      else if (e.key === 'ArrowLeft') { go(idx - 1, true); e.preventDefault(); }
    });
  }
})();
