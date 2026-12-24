/* Offers strip: reads offers.json from the repo, shows only offers that are active and inside their date range. */
(function () {
  var box = document.getElementById('offersBox');
  if (!box) return;
  function todayCairo() {
    try { return new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' }); }
    catch (e) { return new Date().toISOString().slice(0, 10); }
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  fetch('offers.json?v=' + Date.now(), { cache: 'no-store' })
    .then(function (r) { return r.ok ? r.json() : { offers: [] }; })
    .then(function (j) {
      var today = todayCairo();
      var list = (j.offers || []).filter(function (o) {
        return o && o.active !== false && o.starts && o.ends && o.starts <= today && o.ends >= today;
      });
      if (!list.length) { box.hidden = true; return; }
      box.innerHTML = '';
      var bookHref = document.getElementById('booking') ? '#booking' : 'index.html#booking';
      function fmtEnd(s2) {
        try { return new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long' }).format(new Date(s2 + 'T00:00:00')); }
        catch (e) { return s2; }
      }
      list.forEach(function (o) {
        var d = document.createElement('div');
        d.className = 'offer-card';
        var price = '<b>' + esc(o.price_after) + ' ج.م</b>' + (o.price_before ? '<s>' + esc(o.price_before) + ' ج.م</s>' : '');
        d.innerHTML =
          '<div class="offer-top"><span class="offer-tag">عرض محدود</span>' +
          (o.ends ? '<span class="offer-until">لحد ' + esc(fmtEnd(o.ends)) + '</span>' : '') + '</div>' +
          '<b class="offer-title">' + esc(o.title) + '</b>' +
          (o.descr ? '<span class="offer-desc">' + esc(o.descr) + '</span>' : '') +
          '<div class="offer-foot"><div class="offer-price">' + price + '</div>' +
          '<a class="offer-cta" href="' + bookHref + '">احجز العرض</a></div>';
        box.appendChild(d);
      });
      box.hidden = false;
    })
    .catch(function () { box.hidden = true; });
})();
