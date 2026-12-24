(function () {
  var bar = document.querySelector('header.bar');
  if (!bar) return;
  var btn = bar.querySelector('.burger');
  var nav = bar.querySelector('nav.links');
  if (!btn || !nav) return;

  function setOpen(open) {
    if (open) { bar.classList.add('nav-open'); } else { bar.classList.remove('nav-open'); }
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) { document.body.classList.add('nav-locked'); } else { document.body.classList.remove('nav-locked'); }
  }
  function close() { setOpen(false); }

  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    setOpen(!bar.classList.contains('nav-open'));
  });
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) close();
  });
  document.addEventListener('click', function (e) {
    if (!bar.contains(e.target)) close();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') close();
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth > 720) close();
  });
})();
