/* The invite page: someone he asked (wife, kids, a friend) rates him in the rooms they see.
   Answers go only to him (his private answers page). Nothing about them is used for anything else. */
(function () {
  'use strict';
  var ROOMS = (window.TWS_ROOMS || []).filter(function (r) { return !r.selfOnly; });
  var RELS = window.TWS_ROOM_RELATIONSHIPS || [];
  var app = document.getElementById('erAsk');
  var code = new URLSearchParams(location.search).get('c') || '';
  var him = 'him';

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function track(n) { try { if (window.gtag) gtag('event', n); } catch (e) {} }
  function fail(msg) { app.innerHTML = '<h2 class="pt-h2">That link didn’t work</h2><p>' + esc(msg) + '</p><p><a class="pt-btn pt-btn--ember" href="/tools/every-room/">Take the Every Room Check yourself</a></p>'; }

  function tx(t) { return window.TWS_roomText(t, 'him'); }
  function tapList(r) {
    return '<div class="er-taps">' + r.items.map(function (it) {
      return '<label class="pt-option"><input type="checkbox" name="t_' + r.id + '" value="' + it.id + '">' + esc(tx(it.t)) + '</label>';
    }).join('') +
    '<label class="pt-option er-none"><input type="checkbox" name="t_' + r.id + '" value="none" data-only="1">None of these fit this month</label>' +
    '<label class="pt-option er-none"><input type="checkbox" name="t_' + r.id + '" value="skip" data-only="1">I don’t see him in this room</label></div>';
  }

  function render(name) {
    him = name;
    document.getElementById('erTitle').textContent = name + ' asked you to be honest.';
    document.getElementById('erLead').textContent = name + ' took the Every Room Check, about being the same man in every room. He wants to know how you see him.';
    document.title = name + ' asked you to be honest | TheWrkShop';
    app.innerHTML =
      '<form id="erForm" novalidate>' +
      '<p>Each room lists six short statements. Tap everything that’s been true of ' + esc(name) + ' over the last month: a normal week, not his best or worst day. If you don’t see him in a room, tap “I don’t see him in this room.” It takes about 2 minutes.</p>' +
      '<p>This isn’t about judging him. It’s about helping him see what he can’t see on his own. Be honest, and be kind. That’s a gift.</p>' +
      '<p class="pt-muted">Your answers go only to ' + esc(name) + '. He’ll see how you know him, and your name only if you add it.</p>' +
      '<h2 class="pt-h3" style="margin-top:1.5rem;">How do you know ' + esc(name) + '?</h2>' +
      '<div class="er-rel" role="radiogroup" aria-label="How you know him">' + RELS.map(function (r) {
        return '<label><input type="radio" name="relationship" value="' + r[0] + '">' + esc(r[1]) + '</label>';
      }).join('') + '</div>' +
      '<div class="pt-field"><label for="erWho">Your first name <span class="pt-optional">(optional: leave blank and he’ll see only how you know him)</span></label><input id="erWho" maxlength="40" autocomplete="given-name"></div>' +
      ROOMS.map(function (r) {
        return '<fieldset class="er-room"><legend class="pt-sr">' + esc(r.seen) + ': tap everything that’s true of him</legend><h3 class="pt-h3">' + esc(r.seen) + '</h3>' +
          '<p class="pt-legend" aria-hidden="true">Tap everything that’s true of him here.</p>' + tapList(r) +
          '</fieldset>';
      }).join('') +
      '<div class="pt-field"><label for="erNoteIn">One thing you’d want ' + esc(name) + ' to know <span class="pt-optional">(optional. Encouragement counts too.)</span></label><textarea id="erNoteIn" maxlength="600" rows="4" style="width:100%;box-sizing:border-box;font:inherit;padding:.6rem;border:1px solid var(--line);border-radius:5px;"></textarea></div>' +
      '<div class="pt-hp" aria-hidden="true"><input id="erCo" tabindex="-1" autocomplete="off"></div>' +
      '<div class="pt-actions"><button class="pt-btn pt-btn--ember" type="submit" id="erSend">Send my answers to ' + esc(name) + ' →</button></div>' +
      '<p class="pt-error" id="erErr" role="alert"></p>' +
      '</form>';
    var form = document.getElementById('erForm');
    form.addEventListener('change', function (e) {
      var t = e.target;
      if (!t.name || t.name.indexOf('t_') !== 0 || !t.checked) return;
      form.querySelectorAll('input[name="' + t.name + '"]').forEach(function (x) {
        if (x === t) return;
        if (t.getAttribute('data-only') || x.getAttribute('data-only')) x.checked = false;
      });
    });
    form.addEventListener('submit', submit);
  }

  async function submit(e) {
    e.preventDefault();
    var f = e.target, err = document.getElementById('erErr'), btn = document.getElementById('erSend');
    err.textContent = '';
    var rel = (f.querySelector('input[name="relationship"]:checked') || {}).value;
    var taps = {}, any = false;
    ROOMS.forEach(function (r) {
      var vals = [];
      f.querySelectorAll('input[name="t_' + r.id + '"]:checked').forEach(function (x) { if (x.value !== 'skip') vals.push(x.value); });
      taps[r.id] = vals.length ? vals : null;
      if (vals.length) any = true;
    });
    if (!rel) { err.textContent = 'Please choose how you know ' + him + '.'; return; }
    if (!any) { err.textContent = 'Please answer at least one room where you see ' + him + '.'; return; }
    btn.disabled = true; btn.textContent = 'Sending…';
    try {
      var res = await fetch('/every-room/respond', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ c: code, relationship: rel, name: document.getElementById('erWho').value, taps: taps, note: document.getElementById('erNoteIn').value, company: document.getElementById('erCo').value }) });
      var d = await res.json().catch(function () { return {}; });
      if (!res.ok || !d.ok) throw new Error(d.error || 'Something went wrong. Please try again.');
      track('every_room_response_sent');
      app.innerHTML = '<h2 class="pt-h2">Thank you.</h2><p>Your answers went to ' + esc(him) + '. Asking for this took courage on his part, and answering honestly took love on yours.</p>' +
        '<p>Is there another man in your life who should take it: a son, a dad, a friend? Send it to him. And if you want to see what TheWrkShop is about, start here.</p>' +
        '<div class="pt-actions"><a class="pt-btn pt-btn--ember" href="sms:?&body=' + encodeURIComponent('Are you the same man in every room? This made me think of you. It takes 3 minutes and it’s private: https://thewrkshop.com/tools/every-room/') + '">Send it to a man you love</a><a class="pt-btn pt-btn--ghost" href="/join/?from=every-room-invite">Learn about TheWrkShop</a></div>';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e2) {
      err.textContent = e2.message; btn.disabled = false; btn.textContent = 'Send my answers to ' + him + ' →';
    }
  }

  if (!/^[A-Za-z0-9_-]{12}$/.test(code)) { fail('This invite link is incomplete. Ask him to send it again.'); return; }
  fetch('/every-room/invite?c=' + encodeURIComponent(code)).then(function (r) { return r.json(); }).then(function (d) {
    if (!d.ok) return fail(d.error || 'We couldn’t find this invite.');
    render(d.first_name);
  }).catch(function () { fail('We couldn’t load this invite. Check your connection and try again.'); });
})();
