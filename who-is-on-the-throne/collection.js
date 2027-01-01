// Who Is on the Throne?: today's reading button, and January labels on readings that haven't opened
// (advent.js locks them and writes "December").
(function () {
  document.querySelectorAll('.wg-pager a.is-locked[data-release]').forEach(function (a) {
    var em = a.querySelector('em');
    if (em) em.textContent = 'Opens January ' + Number(a.getAttribute('data-release').slice(8));
  });
  // Day 1 opened early, on New Year's Eve.
  var first = document.querySelector('.wg-list li[data-release="2027-01-01"]');
  if (first) first.classList.remove('is-locked');
  var btn = document.getElementById('wt-today');
  if (!btn) return;
  var t;
  try { t = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); } catch (e) { t = ''; }
  if (t > '2027-01-01' && t <= '2027-01-31') {
    var d = Number(t.slice(8));
    btn.href = '/who-is-on-the-throne/day-' + d + '/';
    btn.textContent = 'Read today’s reading (Jan ' + d + ')';
  }
})();
