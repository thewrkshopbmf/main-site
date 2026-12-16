/* Steven's review page for the Prayer Wall: /prayer/wall/review/?r=KEY (request or answered prayer) or ?w=KEY (a word).
   Nothing happens until he taps a button, so email link scanners can't approve anything. */
(function () {
  'use strict';
  var box = document.getElementById('rv');
  var q = new URLSearchParams(location.search), key = q.get('r') ? { r: q.get('r') } : { w: q.get('w') };
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var CRISIS = { suicide: 'thoughts of suicide or self-harm', others: 'possible danger to someone else', home: 'abuse or danger at home', child: 'a child in danger', assault: 'sexual assault', medical: 'a medical emergency or overdose' };
  var STATUS = { pending: 'Waiting for you', approved: 'Posted', private: 'Kept private', declined: 'Declined', answered: 'Answered (on God moved)', expired: 'Came down after 30 days', removed: 'Taken down by the person who shared it' };

  function render(d, note) {
    if (!d.ok) { box.innerHTML = '<p class="pt-error pw-error">' + esc(d.error) + '</p>'; return; }
    var html = note ? '<p class="pw-thanks" style="margin:0 0 1rem">' + esc(note) + '</p>' : '';
    if (d.type === 'word') {
      html += '<article class="pw-note"><header class="pw-note-head"><span class="pw-who">A word for ' + esc(d.for_name) + '</span><span class="pw-when">' + esc(STATUS[d.status] || d.status) + '</span></header>' +
        '<p class="pw-text">' + esc(d.text) + '</p><p class="pw-was">From: ' + esc(d.from) + '</p><p class="pw-was">Their request: ' + esc(d.for_text) + '</p>' +
        '<div class="pw-actions">' + (d.status !== 'approved' ? '<button class="pt-btn pt-btn--ember" data-act="approve">Approve and deliver it</button>' : '') +
        (d.status !== 'declined' ? '<button class="pt-btn pt-btn--ghost" data-act="decline">' + (d.status === 'approved' ? 'Take it down' : 'Decline') + '</button>' : '') + '</div></article>';
    } else {
      var praise = d.type === 'praise';
      html += (d.crisis && d.crisis.length ? '<div class="pw-crisis" style="margin-bottom:1rem"><h3>This may be an emergency</h3><p>Flagged for: ' + esc(d.crisis.map(function (c) { return CRISIS[c] || c; }).join(', ')) +
        '. They were shown 911, 988 and the matching hotlines, and it was kept off the wall. Reply to the email to reach them: <a href="mailto:' + esc(d.email) + '">' + esc(d.email) + '</a>.</p></div>' : '') +
        '<article class="pw-note' + (praise ? ' pw-note--answered' : '') + '"><header class="pw-note-head"><span class="pw-who">' + esc(d.name) + '</span><span class="pw-when">' + esc(STATUS[d.status] || d.status) + '</span>' +
        (d.cats && d.cats.length ? '<span class="pw-about">' + esc(d.cats.join(', ')) + '</span>' : '') + '</header>' +
        (praise && d.was ? '<p class="pw-was">They were praying for: ' + esc(d.was) + '</p>' : '') +
        '<p class="pw-text">' + esc(d.text) + '</p>' +
        (d.verses && d.verses.length ? '<div class="pw-verses' + (praise ? ' pw-verses--praise' : '') + '"><p class="pw-verses-label">Scripture shown with it</p>' + d.verses.map(function (v) { return '<p class="pw-verse">' + esc(v.text) + '<cite>' + esc(v.ref) + '</cite></p>'; }).join('') + '</div>' : '') +
        '<p class="pw-was">Email (never shown): <a href="mailto:' + esc(d.email) + '">' + esc(d.email) + '</a>' + (d.wants_reach ? '<br><strong>They asked for someone to reach out and pray with them.</strong>' : '') + '</p>' +
        '<div class="pw-actions">' +
        (d.status !== 'approved' && d.status !== 'answered' ? '<button class="pt-btn pt-btn--ember" data-act="approve">' + (praise ? 'Post it on God moved' : 'Post it on the wall') + '</button>' : '') +
        (d.status !== 'private' ? '<button class="pt-btn pt-btn--ghost" data-act="private">' + (d.status === 'approved' ? 'Take it down, keep private' : 'Keep it private') + '</button>' : '') +
        (d.status === 'pending' ? '<button class="pw-link" data-act="decline">Decline</button>' : '') + '</div>' +
        '<p class="pw-left">' + (praise ? 'Posting it moves their earlier request off the wall and onto God moved.' : 'Posting it emails them that it’s up. Keeping it private emails them that you’re praying over it personally. Declining sends nothing.') + '</p></article>';
    }
    box.innerHTML = html;
  }
  function act(action, confirmCrisis) {
    var body = Object.assign({ action: action, confirm_crisis: !!confirmCrisis }, key);
    box.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
    fetch('/prayer/wall/review-api', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json(); }).then(function (d) {
        if (d.needs_confirm) {
          if (window.confirm(d.error + '\n\nPost it anyway?')) return act(action, true);
          return load();
        }
        render(d, d.ok ? ({ approve: 'Done. It’s posted.', private: 'Done. It’s private.', decline: 'Done.' })[action] : '');
      }).catch(function () { render({ ok: false, error: 'Couldn’t reach the site. Try again.' }); });
  }
  function load() {
    fetch('/prayer/wall/review-api?' + new URLSearchParams(key).toString()).then(function (r) { return r.json(); }).then(function (d) { render(d); })
      .catch(function () { render({ ok: false, error: 'Couldn’t reach the site. Try again.' }); });
  }
  box.addEventListener('click', function (e) { var b = e.target.closest('[data-act]'); if (b) act(b.getAttribute('data-act')); });
  load();
})();
