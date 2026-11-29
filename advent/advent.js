// When God Came Near: today's reading button, "opens Dec N" labels, share and print.
// Readings open at 12:01 am Central. The staging preview shows everything so S can review ahead.
(function () {
  var isPreview = /^staging--|localhost|127\.0\.0\.1/.test(location.hostname);

  function todayCentral() {
    try {
      return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    } catch (e) { return new Date().toISOString().slice(0, 10); }
  }
  var today = todayCentral();
  var isOpen = function (iso) { return isPreview || !iso || iso <= today; };

  // Landing page: lock future readings, highlight today, point the main button at today's reading.
  document.querySelectorAll('.wg-list li[data-release]').forEach(function (li) {
    var rel = li.getAttribute('data-release');
    if (!isOpen(rel)) li.classList.add('is-locked');
    if (rel === today && !li.classList.contains('wg-opt')) li.classList.add('is-today');
  });
  var btn = document.getElementById('wg-today');
  if (btn && today >= '2026-12-01' && today <= '2026-12-25') {
    var d = Number(today.slice(8));
    btn.href = '/advent/day-' + String(d).padStart(2, '0') + '/';
    btn.textContent = "Read today's reading (Dec " + d + ')';
  } else if (btn && today > '2026-12-25') {
    btn.href = '/advent/day-01/';
    btn.textContent = 'Start with Day 1';
  }

  // Reading pages: don't link forward to a reading that hasn't opened yet.
  document.querySelectorAll('.wg-pager a[data-release]').forEach(function (a) {
    var rel = a.getAttribute('data-release');
    if (!isOpen(rel)) {
      a.classList.add('is-locked');
      a.setAttribute('aria-disabled', 'true');
      a.removeAttribute('href');
      var em = a.querySelector('em');
      var d = Number(rel.slice(8));
      if (em) em.textContent = 'Opens ' + (rel.slice(5, 7) === '11' ? 'November ' : 'December ') + d;
    }
  });

  // Share: the phone's share sheet when available, otherwise copy the link.
  document.querySelectorAll('[data-share]').forEach(function (b) {
    b.addEventListener('click', function () {
      var data = { title: document.title.split(' | ')[0], url: location.origin + location.pathname };
      if (navigator.share) { navigator.share(data).catch(function () {}); return; }
      if (navigator.clipboard) {
        navigator.clipboard.writeText(data.url).then(function () {
          var t = b.textContent; b.textContent = 'Link copied'; setTimeout(function () { b.textContent = t; }, 1800);
        });
      }
    });
  });
  document.querySelectorAll('[data-print]').forEach(function (b) {
    b.addEventListener('click', function () { window.print(); });
  });
})();
