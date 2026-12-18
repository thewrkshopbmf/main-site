/* The Every Room Check. Are you the same man in every room?
   Nine rooms (tools/every-room/rooms-data.js), one honest rating each, plus one closing question. Answers stay in this
   browser tab (sessionStorage). Only if he chooses "Ask the people who see you" are his room
   ratings (never his hidden-room answer) saved with his invite, so he can compare. Analytics: start/finish only. */
(function () {
  'use strict';

  var ROOMS = window.TWS_ROOMS || [];
  var SCALE = window.TWS_ROOM_SCALE || [];
  // For the man who'd be fine if someone walked in on any room, or whose rooms are all strong:
  // the danger at the top. Success is one of the greatest gateways for the evil one.
  var SUMMIT = {
    verse: '“So, if you think you are standing firm, be careful that you don’t fall!”', ref: '1 Corinthians 10:12 (NIV)',
    men: [
      ['Adam and Eve', 'They had everything in the garden. The lie that got in: “you will be like God.”', 'Genesis 3:5'],
      ['Saul', 'Chosen when he was “small in your own eyes.” Success made him big in his own eyes.', '1 Samuel 15:17'],
      ['Samson', 'So sure of his strength that “he did not know that the LORD had left him.”', 'Judges 16:20'],
      ['Gideon', 'After the great victory, the gold he collected “became a snare to Gideon and his family.”', 'Judges 8:27'],
      ['David', 'At the height of his reign, when kings go off to war, he stayed home.', '2 Samuel 11:1'],
      ['Solomon', 'The wisest, richest man alive. Over time his heart was turned after other gods.', '1 Kings 11:4'],
      ['Uzziah', '“After Uzziah became powerful, his pride led to his downfall.”', '2 Chronicles 26:16'],
      ['Hezekiah', 'After God healed him and blessed him, “Hezekiah’s heart was proud.”', '2 Chronicles 32:25'],
      ['Nebuchadnezzar', '“Is not this the great Babylon I have built … by my mighty power?”', 'Daniel 4:30'],
      ['The rich young ruler', 'He had kept the commandments. He walked away sad, “because he had great wealth.”', 'Mark 10:22'],
      ['Peter', '“Even if all fall away, I will not.” Before morning he denied Jesus three times.', 'Mark 14:29'],
      ['The church in Laodicea', '“I am rich; I have acquired wealth and do not need a thing.”', 'Revelation 3:17']
    ],
    step: 'Tomorrow morning, before you do anything else, say it out loud: “Everything I have was given. I can’t do today without You.” Then ask one man to tell you the moment he sees you running on your own strength.',
    res: { href: '/tools/steward-or-owner/', label: 'Steward or Owner?', why: 'a private reflection on control and trust' }
  };
  var NONE = -1; // "none of them" on the last question

  var N = ROOMS.length;
  var KEY = 'tws.everyRoom.v3';
  var SHARE_URL = 'https://thewrkshop.com/tools/every-room/?via=friend';

  var app = document.getElementById('erApp');
  var st = fresh();

  function fresh() { return { stage: 'intro', step: 0, answers: {}, taps: {}, hidden: null, askName: '', invite: null }; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function track(name, params) { try { if (window.gtag) window.gtag('event', name, params || {}); } catch (e) {} }
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function load() {
    try {
      var s = JSON.parse(sessionStorage.getItem(KEY) || 'null');
      if (s && s.stage && typeof s.answers === 'object' && typeof s.taps === 'object') st = s;
    } catch (e) {}
  }
  function btn(label, act, cls) { return '<button class="pt-btn ' + (cls || '') + '" type="button" data-act="' + act + '">' + label + '</button>'; }
  function focusTop() { var h = app.querySelector('h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } app.scrollIntoView({ behavior: 'smooth', block: 'start' }); }

  // Result: strongest room, widest-gap room (lowest; ties go to the room he'd least want seen, then the more hidden room).
  function result() {
    var vals = ROOMS.map(function (r, i) { return { i: i, v: st.answers[i] }; });
    var max = Math.max.apply(null, vals.map(function (x) { return x.v; }));
    var min = Math.min.apply(null, vals.map(function (x) { return x.v; }));
    var lows = vals.filter(function (x) { return x.v === min; }).map(function (x) { return x.i; });
    var gap = lows.indexOf(st.hidden) !== -1 ? st.hidden : lows[lows.length - 1];
    var best = vals.filter(function (x) { return x.v === max; }).map(function (x) { return x.i; })[0];
    return { max: max, min: min, spread: max - min, gap: gap, best: best };
  }

  var NONE_TAP = window.TWS_ROOM_NONE || 'none';
  function tx(t) { return window.TWS_roomText(t, 'you'); }
  function tapList(r, taps) {
    taps = taps || [];
    return '<fieldset class="pt-fieldset er-taps"><legend class="pt-sr">Tap everything that’s true of you here</legend>' +
      r.items.map(function (it) {
        return '<label class="pt-option"><input type="checkbox" name="tap" value="' + it.id + '"' + (taps.indexOf(it.id) !== -1 ? ' checked' : '') + '>' + esc(tx(it.t)) + '</label>';
      }).join('') +
      '<label class="pt-option er-none"><input type="checkbox" name="tap" value="' + NONE_TAP + '"' + (taps.indexOf(NONE_TAP) !== -1 ? ' checked' : '') + '>None of these fit this month</label>' +
      '</fieldset>';
  }
  function tappedIn(i, side) {
    var taps = st.taps[i] || [];
    return ROOMS[i].items.filter(function (it) { return it.side === side && taps.indexOf(it.id) !== -1; });
  }

  function render() {
    var html = '';
    if (st.stage === 'intro') {
      html =
        '<h2 class="pt-h2">Nine rooms. One honest answer each.</h2>' +
        '<p>Every man lives in more than one room: home, work, church, with his friends, online, in private conversations, alone, in his own thoughts, under pressure. Most of us are a slightly different man in each.</p>' +
        '<p>This isn’t about judging. It’s about knowing.</p>' +
        '<p>Each room lists six short statements. <strong>Tap everything that’s true of you over the last month</strong>: a normal week, not your best or worst day. If none of them fit, say so.</p>' +
        '<p class="pt-muted">About 3 minutes. Private: your answers stay in this browser. At the end you can ask your wife, your kids or a friend to answer for the rooms they see.</p>' +
        '<div class="pt-actions">' + btn('Start the check →', 'start', 'pt-btn--ember') + '</div>';
    } else if (st.stage === 'rooms') {
      var r = ROOMS[st.step];
      html =
        '<div class="pt-tool-top"><span class="pt-count">Room ' + (st.step + 1) + ' of ' + N + '</span></div>' +
        '<div class="pt-track" aria-hidden="true"><div style="width:' + (st.step / (N + 1) * 100) + '%"></div></div>' +
        '<h2 class="pt-h2">' + esc(r.place) + '</h2>' +
        '<p class="pt-legend">Tap everything that’s true of you here.</p>' +
        '<p class="pt-muted" style="margin-top:-.4rem;">Think about the last month: a normal week, not your best or worst day.</p>' +
        tapList(r, st.taps[st.step]) +
        '<div class="pt-actions">' + btn('Back', 'back', 'pt-btn--ghost') + btn('Next →', 'next') + '</div>';
    } else if (st.stage === 'hidden') {
      html =
        '<div class="pt-tool-top"><span class="pt-count">Last question</span></div>' +
        '<div class="pt-track" aria-hidden="true"><div style="width:' + (N / (N + 1) * 100) + '%"></div></div>' +
        '<h2 class="pt-h2">Which room would you least want someone to walk in on?</h2>' +
        '<p class="pt-muted">Be honest. Only you will see this.</p>' +
        '<fieldset class="pt-fieldset"><legend class="pt-sr">Room you’d least want seen</legend>' +
        ROOMS.map(function (r, i) {
          return '<label class="pt-option"><input type="radio" name="hidden" value="' + i + '"' + (st.hidden === i ? ' checked' : '') + '>' + esc(r.name) + '</label>';
        }).join('') +
        '<label class="pt-option"><input type="radio" name="hidden" value="' + NONE + '"' + (st.hidden === NONE ? ' checked' : '') + '>None. I’d be fine if someone walked in on any room.</label>' +
        '</fieldset>' +
        '<div class="pt-actions">' + btn('Back', 'back', 'pt-btn--ghost') + btn('See my rooms →', 'next', 'pt-btn--ember') + '</div>';
    } else {
      html = renderResult();
    }
    app.innerHTML = html;
    if (st.stage === 'result' && st.invite) askDone(st.invite);
  }

  // Which room the result should focus on. When every room got the same answer there is no
  // "hardest room", so the focus is the room he'd least want walked in on, or none at all.
  function focusRoom(res) {
    if (res.spread > 0) return res.gap;
    return (st.hidden != null && st.hidden >= 0) ? st.hidden : null;
  }

  function barLabel(i) {
    var taps = st.taps[i] || [];
    if (taps.indexOf(NONE_TAP) !== -1) return 'None fit';
    var d = tappedIn(i, 'drift').length, b = tappedIn(i, 'best').length;
    return (d ? d + ' drift' : '') + (d && b ? ' · ' : '') + (b ? b + ' best' : '');
  }

  function tappedNote(i) {
    var d = tappedIn(i, 'drift');
    if (!d.length) return '';
    return '<div class="er-tapped"><p><strong>' + esc(ROOMS[i].name) + ': what you tapped</strong></p><ul>' +
      d.map(function (it) { return '<li>' + esc(tx(it.t)) + '</li>'; }).join('') + '</ul></div>';
  }

  function renderResult() {
    var res = result();
    var same = res.spread === 0;
    var fi = focusRoom(res);
    var g = fi == null ? null : ROOMS[fi];
    var b = ROOMS[res.best];
    var title, headline;
    if (!same) {
      title = 'Your widest gap: ' + esc(g.name.toLowerCase()) + '.';
      if (res.max <= 2) headline = '<p>Every room is hard right now. That isn’t a verdict. It’s a starting point, and it’s exactly why you shouldn’t do this alone.</p>';
      else if (res.spread <= 1 && res.min >= 4) headline = '<p>You’re close to the same man in every room. That’s rare, and it’s worth guarding. Even so, ' + esc(g.name.toLowerCase()) + ' is where drift would start.</p>';
      else headline = '<p>There are <strong>' + res.spread + ' point' + (res.spread === 1 ? '' : 's') + '</strong> between your strongest room (' + esc(b.name.toLowerCase()) + ') and your hardest. That distance is the gap. It’s where a man drifts in private before anything falls apart in public.</p>';
    } else if (res.min === 5) {
      title = 'The same man in every room.';
      headline = '<p>In every room, you tapped only the best side. Thank God for that. Read the next part slowly.</p>';
    } else {
      title = 'Every room, the same answer.';
      if (res.max <= 2) headline = '<p>Every room is hard right now. That isn’t a verdict. It’s a starting point, and it’s exactly why you shouldn’t do this alone.</p>';
      else headline = '<p>No single room stands out. That can mean real consistency, or it can mean you answered from the surface. Only you know which.</p>';
    }
    if (same && g) headline += '<p>You named the room you’d least want someone to walk in on: <strong>' + esc(g.name.toLowerCase()) + '</strong>. Start there.</p>';

    var hiddenNote = (!same && st.hidden != null && st.hidden >= 0 && st.hidden !== res.gap)
      ? '<div class="pt-callout"><p><strong>Pay attention to this too.</strong> You rated ' + esc(g.name.toLowerCase()) + ' lowest, but the room you’d least want someone to walk in on is <strong>' + esc(ROOMS[st.hidden].name.toLowerCase()) + '</strong>. The room we hide is usually the room that’s shaping us. <a href="' + ROOMS[st.hidden].res.href + '">' + esc(ROOMS[st.hidden].res.label) + ' →</a></p></div>'
      : '';

    var atTop = st.hidden === NONE || (res.spread <= 1 && res.min >= 4);
    var summit = atTop ? renderSummit(st.hidden === NONE) : '';
    var deeper = g ? g.res : (atTop ? SUMMIT.res : { href: '/tools/pattern-finder/', label: 'The Pattern Finder', why: 'find the pattern behind your reactions' });

    var focus = g
      ? tappedNote(fi) +
        '<h3 class="pt-h3">' + (same ? esc(g.name) + ': what it often looks like' : 'What it often looks like') + '</h3><p>' + esc(g.look) + '</p>' +
        '<p class="pt-quote">' + esc(g.verse) + '<br><span class="pt-small">' + esc(g.ref) + '</span></p>' +
        '<div class="pt-callout"><p><strong>One step this week</strong></p><p>' + esc(g.step) + '</p></div>'
      : '';

    return '<span class="pt-eyebrow">Your Every Room Check</span>' +
      '<h2 class="pt-h2">' + title + '</h2>' + headline +
      '<div class="pt-bars">' + ROOMS.map(function (r, i) {
        var v = st.answers[i];
        return '<div class="pt-bar-row' + (i === fi ? ' is-top' : '') + '"><div class="pt-bar-head">' + esc(r.name) +
          '<span>' + esc(barLabel(i)) + '</span></div><div class="pt-bar" role="img" aria-label="' + esc(r.name) + ': ' + v + ' out of 5"><div style="width:' + (v / 5 * 100) + '%"></div></div></div>';
      }).join('') + '</div>' +
      (atTop && !g ? summit + focus : focus + hiddenNote + summit) +
      '<h3 class="pt-h3" style="margin-top:1.75rem;">Go deeper</h3>' +
      '<p><a href="' + deeper.href + '"><strong>' + esc(deeper.label) + '</strong></a>: ' + esc(deeper.why) + '.</p>' +
      '<div class="pt-actions pt-no-print">' +
        '<a class="pt-btn pt-btn--ember" href="' + deeper.href + '">Open ' + esc(deeper.label) + ' →</a>' +
        '<a class="pt-btn pt-btn--ghost" href="/join/?from=every-room">Get The Daily, free</a>' +
      '</div>' +
      '<div class="pt-callout"><p><strong>The same man in every room doesn’t happen alone.</strong> It happens with other men who see all of you. <a href="/get-known.html">Find an online group →</a></p></div>' +
      '<div class="er-ask pt-no-print" id="erAsk">' +
        '<h3 class="pt-h3">Ask the people who see you</h3>' +
        '<p>You see yourself from the inside. Your wife, your kids and your friends see you from the outside. Send them a link. They tap what’s true of you in the rooms they actually see (never your thoughts), and their answers come back to you, side by side with yours.</p>' +
        '<p class="pt-muted">They never see your answers. Your hidden-room answer is never saved or shared. If you invite people, what you tapped in each room is saved with your invite so you can compare.</p>' +
        '<div class="pt-field"><label for="erName">Your first name <span class="pt-optional">(so they know who’s asking)</span></label><input id="erName" type="text" maxlength="40" autocomplete="given-name"></div>' +
        '<div class="pt-field"><label for="erEmail">Your email <span class="pt-optional">(optional: we’ll email you when someone answers)</span></label><input id="erEmail" type="email" maxlength="254" autocomplete="email"></div>' +
        '<div class="pt-hp" aria-hidden="true"><input id="erCompany" tabindex="-1" autocomplete="off"></div>' +
        '<div class="pt-actions">' + btn('Create my invite link →', 'ask', 'pt-btn--ember') + '</div>' +
        '<p class="pt-error" id="erAskErr" role="alert"></p>' +
      '</div>' +
      '<h3 class="pt-h3" style="margin-top:1.75rem;">Know a man who should take this?</h3>' +
      '<p class="pt-muted">A friend, your son, your dad, your brother. Send him the check so he can take it for himself. Your answers aren’t included. Only the link, and your widest room if you choose.</p>' +
      '<label class="pt-check" style="display:flex;gap:.5rem;align-items:center;margin:.25rem 0 0;"><input type="checkbox" id="erIncl"> Include my widest room</label>' +
      '<div class="pt-actions pt-no-print">' +
        btn('Share…', 'share', 'pt-btn--ghost') + btn('Copy message', 'copy', 'pt-btn--ghost') + btn('Print / save PDF', 'print', 'pt-btn--ghost') + btn('Start over', 'reset', 'pt-btn--ghost') +
      '</div><p class="pt-muted" id="erNote" role="status" aria-live="polite"></p>';
  }

  function askDone(d) {
    var box = document.getElementById('erAsk');
    var who = st.askName ? st.askName : 'I';
    var msg = (st.askName ? st.askName + ' here. ' : '') + 'I took the Every Room Check, about being the same man in every room. Would you answer honestly for the rooms where you see me? It takes 2 minutes and your answers come only to me: ' + d.invite_url;
    box.innerHTML =
      '<h3 class="pt-h3">Your invite link is ready</h3>' +
      '<p>Send it to your wife, your kids, a friend or a coworker. Everyone can use the same link, and each answer comes back to you separately.</p>' +
      '<p class="er-linkbox">' + esc(d.invite_url) + '</p>' +
      '<div class="pt-actions">' +
        '<a class="pt-btn pt-btn--ember" href="sms:?&body=' + encodeURIComponent(msg) + '">Text it</a>' +
        '<a class="pt-btn pt-btn--ghost" href="mailto:?subject=' + encodeURIComponent('Would you answer this honestly for me?') + '&body=' + encodeURIComponent(msg) + '">Email it</a>' +
        '<button class="pt-btn pt-btn--ghost" type="button" data-copy="' + esc(msg) + '">Copy message</button>' +
      '</div>' +
      '<div class="pt-callout"><p><strong>Save your answers link.</strong> This is where their answers show up next to yours. ' + (d.emailed ? 'We also emailed it to you.' : 'Bookmark it or email it to yourself. It’s the only way back.') + '</p>' +
      '<p><a class="pt-btn pt-btn--ghost" href="' + esc(d.results_url) + '">Open my answers page →</a> <a class="pt-btn pt-btn--ghost" href="mailto:?subject=' + encodeURIComponent('My Every Room Check answers') + '&body=' + encodeURIComponent(d.results_url) + '">Email it to myself</a></p></div>' +
      '<p class="pt-muted" id="erAskNote" role="status" aria-live="polite"></p>';
    void who;
  }

  async function createInvite() {
    var err = document.getElementById('erAskErr');
    var name = (document.getElementById('erName').value || '').trim();
    var email = (document.getElementById('erEmail').value || '').trim();
    err.textContent = '';
    if (!name) { err.textContent = 'Add your first name so they know who’s asking.'; return; }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { err.textContent = 'That email doesn’t look right. Fix it or leave it blank.'; return; }
    var self = {};
    var selfTaps = {};
    ROOMS.forEach(function (r, i) { self[r.id] = st.answers[i]; selfTaps[r.id] = st.taps[i] || []; });
    var b = app.querySelector('[data-act="ask"]'); b.disabled = true; b.textContent = 'Creating…';
    try {
      var res = await fetch('/every-room/check', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ first_name: name, email: email, self: self, self_taps: selfTaps, company: document.getElementById('erCompany').value }) });
      var d = await res.json().catch(function () { return {}; });
      if (!res.ok || !d.ok) throw new Error(d.error || 'Something went wrong. Please try again.');
      st.askName = name; st.invite = d; save();
      askDone(d);
      track('every_room_invite_created');
    } catch (e) {
      err.textContent = e.message; b.disabled = false; b.textContent = 'Create my invite link →';
    }
  }

  function renderSummit(saidNone) {
    var open = saidNone
      ? 'You said you’d be fine if someone walked in on any room. Good. Thank God for that. Now guard it.'
      : 'Your rooms are close together. Good. Thank God for that. Now guard it.';
    return '<div class="er-summit">' +
      '<h3 class="pt-h3">The danger at the top</h3>' +
      '<p>' + open + '</p>' +
      '<p>When you feel like you’re on top of your game and fully transparent, the enemy likes that spot even more. From the top, a man can slowly drift into self-reliance, until he’s doing more of this than God is. Success can be one of the greatest gateways for the evil one to get in.</p>' +
      '<p class="pt-quote">' + esc(SUMMIT.verse) + '<br><span class="pt-small">' + esc(SUMMIT.ref) + '</span></p>' +
      '<details class="er-men"><summary>12 people who fell from the top</summary><ol>' +
        SUMMIT.men.map(function (m) { return '<li><strong>' + esc(m[0]) + '.</strong> ' + esc(m[1]) + ' <span class="pt-small">' + esc(m[2]) + '</span></li>'; }).join('') +
      '</ol></details>' +
      '<div class="pt-callout"><p><strong>One step to stay surrendered</strong></p><p>' + esc(SUMMIT.step) + '</p></div>' +
      '<p style="margin-top:1rem;"><a href="' + SUMMIT.res.href + '"><strong>' + esc(SUMMIT.res.label) + '</strong></a>: ' + esc(SUMMIT.res.why) + '.</p>' +
    '</div>';
  }

  function shareText() {
    var incl = document.getElementById('erIncl');
    var r = result();
    var mine = incl && incl.checked ? (r.spread === 0 ? 'My rooms all got the same answer. ' : 'My widest gap: ' + ROOMS[r.gap].name.toLowerCase() + '. ') : '';
    return 'Are you the same man in every room? I took TheWrkShop’s Every Room Check. ' + mine + 'Three minutes, nine rooms, completely private: ' + SHARE_URL;
  }
  function note(t) { var n = document.getElementById('erNote'); if (n) n.textContent = t; }

  app.addEventListener('change', function (e) {
    if (e.target.name === 'tap') {
      var boxes = app.querySelectorAll('input[name="tap"]');
      if (e.target.value === NONE_TAP && e.target.checked) boxes.forEach(function (x) { if (x.value !== NONE_TAP) x.checked = false; });
      if (e.target.value !== NONE_TAP && e.target.checked) boxes.forEach(function (x) { if (x.value === NONE_TAP) x.checked = false; });
      var taps = [];
      boxes.forEach(function (x) { if (x.checked) taps.push(x.value); });
      st.taps[st.step] = taps;
      st.answers[st.step] = window.TWS_roomScore(taps, ROOMS[st.step]);
      save();
    }
    if (e.target.name === 'hidden') { st.hidden = Number(e.target.value); save(); }
  });

  app.addEventListener('click', function (e) {
    var c = e.target.closest('[data-copy]');
    if (c) {
      var txt = c.getAttribute('data-copy');
      var n = document.getElementById('erAskNote');
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { if (n) n.textContent = 'Copied. Paste it into a text or email.'; });
      return;
    }
    var t = e.target.closest('[data-act]');
    if (!t) return;
    var act = t.getAttribute('data-act');
    if (act === 'start') { st.stage = 'rooms'; st.step = 0; track('every_room_start'); }
    else if (act === 'back') {
      if (st.stage === 'hidden') { st.stage = 'rooms'; st.step = N - 1; }
      else if (st.step > 0) st.step--;
      else st.stage = 'intro';
    } else if (act === 'next') {
      if (st.stage === 'rooms') {
        if (st.answers[st.step] == null) { alertPick('Tap what’s true, or “None of these fit this month.”'); return; }
        if (st.step < N - 1) st.step++; else st.stage = 'hidden';
      } else if (st.stage === 'hidden') {
        if (st.hidden == null) { alertPick('Pick one room. Only you will see it.'); return; }
        st.stage = 'result';
        track('every_room_finish', { widest_room: ROOMS[result().gap].id });
      }
    } else if (act === 'reset') { st = fresh(); try { sessionStorage.removeItem(KEY); } catch (e2) {} }
    else if (act === 'print') { window.print(); return; }
    else if (act === 'ask') { createInvite(); return; }
    else if (act === 'copy') {
      var text = shareText();
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { note('Copied. Paste it into a text or email.'); track('share', { method: 'copy', content_type: 'every_room' }); });
      else note(text);
      return;
    } else if (act === 'share') {
      var msg = shareText();
      if (navigator.share) navigator.share({ title: 'The Every Room Check', text: msg.replace(SHARE_URL, '').trim(), url: SHARE_URL }).then(function () { track('share', { method: 'native', content_type: 'every_room' }); }).catch(function () {});
      else location.href = 'sms:?&body=' + encodeURIComponent(msg);
      return;
    }
    save(); render(); focusTop();
  });

  function alertPick(msg) {
    var old = app.querySelector('.pt-error'); if (old) old.remove();
    var p = document.createElement('p'); p.className = 'pt-error'; p.setAttribute('role', 'alert'); p.textContent = msg;
    app.querySelector('.pt-actions').before(p);
  }

  load();
  render();
})();
