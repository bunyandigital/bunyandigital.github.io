/* Small extras: add-to-calendar after a booking, and highlight today's hours row. */
(function () {
  try {
    var of = window.fetch;
    if (typeof of === 'function') {
      window.fetch = function (u, o) {
        var p = of.apply(this, arguments);
        try {
          if (String(u).indexOf('/api/book') > -1) {
            p.then(function (r) { try { r.clone().json().then(function (j) { if (j && j.booking) window.__lastBooking = j.booking; }); } catch (e) {} });
          }
        } catch (e) {}
        return p;
      };
    }
  } catch (e) {}

  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function icsFor(b) {
    var d = String(b.date).replace(/-/g, '');
    var m = b.time, hh = Math.floor(m / 60), mm = m % 60;
    var start = d + 'T' + pad(hh) + pad(mm) + '00';
    var endMin = m + (b.minutes || 45);
    var end = d + 'T' + pad(Math.floor(endMin / 60)) + pad(endMin % 60) + '00';
    var lines = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Bunyan//Nour Derm//AR', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
      'UID:' + b.code + '@bunyandigital.github.io',
      'DTSTART;TZID=Africa/Cairo:' + start,
      'DTEND;TZID=Africa/Cairo:' + end,
      'SUMMARY:موعد في نور دِرم — ' + b.service,
      'DESCRIPTION:رقم الحجز ' + b.code + ' — الدفع في العيادة',
      'LOCATION:شارع 9، المعادي، القاهرة',
      'BEGIN:VALARM', 'TRIGGER:-PT3H', 'ACTION:DISPLAY', 'DESCRIPTION:ميعادك في نور دِرم بعد ٣ ساعات', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR'
    ];
    return lines.join('\r\n');
  }
  function attach() {
    var box = document.getElementById('doneBox'), btn = document.getElementById('icsBtn');
    if (!box || !btn || !('MutationObserver' in window)) return;
    new MutationObserver(function () {
      if (box.hidden) return;
      var tries = 0;
      (function wait() {
        var b = window.__lastBooking;
        if (!b && tries++ < 12) { setTimeout(wait, 250); return; }
        if (!b) return;
        try {
        var blob = new Blob([icsFor(b)], { type: 'text/calendar;charset=utf-8' });
        btn.href = URL.createObjectURL(blob);
        btn.setAttribute('download', 'nour-derm-' + b.code + '.ics');
        btn.hidden = false;
        } catch (e) {}
      })();
    }).observe(box, { attributes: true, attributeFilter: ['hidden'] });
  }
  function todayRow() {
    var rows = document.querySelectorAll('.hours tbody tr');
    if (!rows.length) return;
    var idx = new Date().getDay();
    if (rows[idx]) rows[idx].className = 'today';
  }
  function syncSticky() {
    var s = document.querySelector('.sticky'), c = document.querySelector('.card');
    if (!s || !c) return;
    var r = c.getBoundingClientRect();
    var inView = r.top < (window.innerHeight || 0) && r.bottom > 0;
    s.style.display = inView ? 'none' : '';
  }
  function init() { attach(); todayRow(); syncSticky();
    window.addEventListener('scroll', syncSticky, { passive: true });
    window.addEventListener('resize', syncSticky);
    setTimeout(syncSticky, 800);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
