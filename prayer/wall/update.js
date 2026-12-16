/* The requester's own page: /prayer/wall/update/?k=KEY (the link is in their email).
   Renew for another 30 days, take it down, or tell us what God did. */
(function () {
  'use strict';
  var box = document.getElementById('ow');
  var k = new URLSearchParams(location.search).get('k') || '';
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function daysLeft(iso) { var d = Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000); return d <= 1 ? 'its last day' : d + ' more days'; }
  function statusLine(d) {
    if (d.status === 'approved') return 'It’s on the Prayer Wall for ' + daysLeft(d.expires_at) + '.';
    if (d.status === 'pending') return 'Steven hasn’t read it yet. Once he does, it goes up on the wall.';
    if (d.status === 'expired') return 'It came down after 30 days.';
    if (d.status === 'answered') return 'God answered, and it’s on God moved now.';
    if (d.status === 'removed') return 'You took it down.';
    if (d.status === 'private') return 'It’s just for Steven, and it isn’t posted.';
    return 'It isn’t on the wall.';
  }
  function render(d, note) {
    if (!d.ok) { box.innerHTML = '<p class="pt-error pw-error">' + esc(d.error) + '</p>'; return; }
    var canRenew = d.was_approved && (d.status === 'approved' || d.status === 'expired');
    var canAnswer = !d.answer_sent && d.status !== 'answered';
    box.innerHTML = (note ? '<p class="pw-thanks" style="margin:0 0 1rem">' + esc(note) + '</p>' : '') +
      '<article class="pw-note"><p class="pw-text">' + esc(d.text) + '</p><p class="pw-was">' + esc(statusLine(d)) + '</p>' +
      (d.verses && d.verses.length ? '<div class="pw-verses"><p class="pw-verses-label">Scripture for you</p>' + d.verses.map(function (v) { return '<p class="pw-verse">' + esc(v.text) + '<cite>' + esc(v.ref) + '</cite></p>'; }).join('') + '</div>' : '') +
      '<div class="pw-actions">' + (canRenew ? '<button class="pt-btn pt-btn--ghost" data-act="renew">' + (d.status === 'expired' ? 'Put it back up for 30 days' : 'Keep it up another 30 days') + '</button>' : '') +
      (d.status === 'approved' || d.status === 'pending' ? '<button class="pw-link" data-act="remove">Take it down</button>' : '') + '</div></article>' +
      (canAnswer ? '<div class="pt-tool-card pw-form" style="margin-top:1.25rem"><div class="pw-field"><label for="ow-text">Has God answered? Tell us what He did.</label>' +
        '<textarea class="pr-input" id="ow-text" rows="4" maxlength="600" placeholder="It goes to Steven, then on God moved for people still waiting."></textarea></div>' +
        '<p class="pt-error pw-error" id="ow-err" role="alert" hidden></p><button class="pt-btn pt-btn--ember pw-submit" data-act="answered">Share what God did</button></div>'
        : (d.answer_sent ? '<p class="pw-thanks" style="margin-top:1rem">Thank you for telling us what God did. Steven will read it, and then it goes on God moved.</p>' : '')) +
      '<p class="pt-small pt-muted" style="margin-top:1.25rem"><a href="/prayer/wall/">Back to the Prayer Wall</a></p>';
  }
  function call(action, text) {
    box.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
    fetch('/prayer/wall/owner-api', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ k: k, action: action, text: text }) })
      .then(function (r) { return r.json(); }).then(function (d) {
        if (!d.ok && action === 'answered') { load(); setTimeout(function () { var e = document.getElementById('ow-err'); if (e) { e.textContent = d.error; e.hidden = false; } }, 400); return; }
        render(d, d.ok ? ({ renew: 'Done. It’s up for another 30 days.', remove: 'Done. It’s off the wall.', answered: 'Praise God. Thank you for telling us.' })[action] : '');
      }).catch(function () { render({ ok: false, error: 'Couldn’t reach the site. Try again.' }); });
  }
  function load() {
    fetch('/prayer/wall/owner-api?k=' + encodeURIComponent(k)).then(function (r) { return r.json(); }).then(function (d) { render(d); })
      .catch(function () { render({ ok: false, error: 'Couldn’t reach the site. Try again.' }); });
  }
  box.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b) return;
    var a = b.getAttribute('data-act');
    if (a === 'remove' && !window.confirm('Take your request off the wall?')) return;
    if (a === 'answered') {
      var t = document.getElementById('ow-text').value.trim(), err = document.getElementById('ow-err');
      if (t.length < 8) { err.textContent = 'Tell us a little about what God did.'; err.hidden = false; return; }
      return call(a, t);
    }
    call(a);
  });
  load();
})();
