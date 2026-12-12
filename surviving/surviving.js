/* Surviving, Not Living. One script for every page; the page is chosen by <body data-sv>.
   hub       the encounter: a walk through 1 Kings 19, night to dawn, ending in a letter written to him
   send      make a personal link for a brother (names go only into the link; nothing is stored)
   brother   reply guide (copy buttons, print)
   mornings  Seven Mornings Out of the Cave (check-offs on this device + optional email path)
   Everything a man chooses or types stays in this browser tab (sessionStorage) and is never sent anywhere.
   The only network call is the optional Seven Mornings email sign-up: email, optional first name and,
   if he took the walk, the first thing he named. Never what he typed.
   Content comes from /surviving/surviving-data.js (built from scripts/surviving/surviving-data.mjs). */
(function () {
  'use strict';
  var S = window.TWS_SURVIVING;
  if (!S) return;
  var KEY = 'tws.surviving.v1';
  var DAYS_KEY = 'tws.surviving.mornings.v1';
  var page = document.body.getAttribute('data-sv');
  var D = S.distances;

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(id) { return document.getElementById(id); }
  function track(name) { try { if (window.gtag) window.gtag('event', name); } catch (e) {} }
  function bible(ref) { return 'https://www.biblegateway.com/passage/?search=' + encodeURIComponent(ref.replace(/–/g, '-')) + '&version=NIV'; }
  function verse(v, cls) { return '<blockquote class="sv-verse' + (cls ? ' ' + cls : '') + '"><p>“' + esc(v[1]) + '”</p><cite><a href="' + bible(v[0]) + '" target="_blank" rel="noopener">' + esc(v[0]) + '</a> (NIV)</cite></blockquote>'; }
  function load() { try { return JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function fresh() { return { stage: 0, gauge: null, body: [], dist: [], whisper: '', person: '', noOne: false, msg: '', msgEdited: false, step: null, finished: false, started: false, emailed: '' }; }
  var st = load();
  if (!st || typeof st !== 'object') st = fresh();
  var F = fresh(); Object.keys(F).forEach(function (k) { if (st[k] == null) st[k] = F[k]; });
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function toggle(arr, v) { var i = arr.indexOf(v); if (i > -1) arr.splice(i, 1); else arr.push(v); }
  function lower(s) { return s.charAt(0).toLowerCase() + s.slice(1); }
  function feedback(id, m) { var el = $(id); if (el) { el.textContent = m; setTimeout(function () { if (el.textContent === m) el.textContent = ''; }, 3000); } }
  function copyText(text, fbId) {
    function fallback() {
      try {
        var t = document.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
        document.body.appendChild(t); t.select(); var ok = document.execCommand('copy'); t.remove();
        feedback(fbId, ok ? 'Copied.' : 'Couldn’t copy here. Try Print / save as PDF instead.');
      } catch (e) { feedback(fbId, 'Couldn’t copy here. Try Print / save as PDF instead.'); }
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(function () { feedback(fbId, 'Copied.'); }, fallback); else fallback();
  }
  // First names only: letters, spaces, apostrophes, periods and hyphens, up to 30 characters.
  function cleanName(v) {
    v = String(v || '').replace(/\s+/g, ' ').trim();
    if (!v || v.length > 30) return '';
    try { return /^[\p{L}][\p{L}\p{M} .'’-]*$/u.test(v) ? v : ''; } catch (e) { return /^[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ .'’-]*$/.test(v) ? v : ''; }
  }
  function param(name) { try { return new URLSearchParams(location.search).get(name); } catch (e) { return null; } }

  // Print: open every <details> first.
  window.addEventListener('beforeprint', function () { document.querySelectorAll('details').forEach(function (d) { d.open = true; }); });
  document.addEventListener('click', function (e) {
    var p = e.target.closest('[data-print]'); if (p) { e.preventDefault(); window.print(); return; }
    var c = e.target.closest('[data-copy]'); if (c) { e.preventDefault(); copyText(c.getAttribute('data-copy'), 'svCopyFb'); }
  });

  /* ---------- optional Seven Mornings email path ---------- */
  function focusKey() { return st.dist.length && D[st.dist[0]] ? st.dist[0] : 'general'; }
  function planHtml() {
    if (st.emailed) return '<div class="pt-plan pt-no-print"><p class="pt-plan-msg is-ok" role="status">' + esc(st.emailed) + '</p></div>';
    var f = focusKey(), line = f !== 'general' ? ' On Day 1 we’ll add a short word for what you named first: ' + esc(lower(D[f].name)) + '.' : '';
    return '<section class="pt-plan pt-no-print" aria-labelledby="svPlanTitle">' +
      '<span class="pt-eyebrow">Free · 7 days</span>' +
      '<h3 class="pt-h3" id="svPlanTitle">Get Seven Mornings Out of the Cave by email</h3>' +
      '<p>One short email each morning for a week, walking through 1 Kings 19: a passage, a question and one step.' + line + ' Stop anytime.</p>' +
      '<form id="svPlanForm" novalidate>' +
        '<div class="pt-plan-row">' +
          '<div class="pt-field"><label for="svPlanName">First name <span class="pt-optional">(optional)</span></label><input id="svPlanName" type="text" autocomplete="given-name" maxlength="60"></div>' +
          '<div class="pt-field"><label for="svPlanEmail">Email</label><input id="svPlanEmail" type="email" autocomplete="email" required></div>' +
        '</div>' +
        '<div class="pt-hp" aria-hidden="true"><label for="svPlanCompany">Company</label><input id="svPlanCompany" type="text" tabindex="-1" autocomplete="off"></div>' +
        '<label class="pt-check" for="svPlanDaily"><input id="svPlanDaily" type="checkbox"><span>Also send me The Daily: one Scripture, one hard question and one step, every weekday morning.</span></label>' +
        '<button class="pt-btn pt-btn--ember" type="submit" id="svPlanBtn">Send me the seven mornings</button>' +
        '<p class="pt-small pt-muted" style="margin-top:.8rem">Nothing you chose or typed is sent. We keep only your email, first name' + (line ? ' and the one thing you named first' : '') + ' to send the seven mornings.</p>' +
      '</form>' +
      '<p class="pt-plan-msg" id="svPlanMsg" role="status" aria-live="polite"></p>' +
    '</section>';
  }
  function postJson(url, data) {
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (body) {
          if (!r.ok || body.ok === false) throw new Error(body.error || 'Something went wrong. Please try again.');
          return body;
        });
      });
  }
  document.addEventListener('submit', function (e) {
    if (e.target.id !== 'svPlanForm') return;
    e.preventDefault();
    var msg = $('svPlanMsg'), email = $('svPlanEmail').value.trim(), name = $('svPlanName').value.trim(), wantsDaily = $('svPlanDaily').checked;
    msg.className = 'pt-plan-msg';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { msg.textContent = 'Please enter a valid email address.'; msg.classList.add('is-error'); $('svPlanEmail').focus(); return; }
    var btn = $('svPlanBtn'); btn.disabled = true; btn.textContent = 'Sending…';
    postJson('/reflection/surviving-send', { email: email, first_name: name, focus: focusKey(), company: $('svPlanCompany').value })
      .then(function () {
        track('surviving_plan_signup');
        var note = 'Sent. Check your inbox for a welcome email. Day 1 arrives tomorrow morning.';
        if (!wantsDaily) return note;
        return postJson('/email/subscribe', { email: email, first_name: name, source: 'surviving', company: '' })
          .then(function (r) { return r && r.status === 'active' ? note + ' You’re already on The Daily list.' : note + ' We also sent a separate email to confirm The Daily.'; })
          .catch(function () { return note + ' The Daily sign-up didn’t go through, but you can sign up on any Daily page.'; });
      })
      .then(function (text) { st.emailed = text; save(); $('svPlanForm').hidden = true; msg.textContent = text; msg.classList.add('is-ok'); })
      .catch(function (err) { msg.textContent = err.message; msg.classList.add('is-error'); btn.disabled = false; btn.textContent = 'Send me the seven mornings'; });
  });

  /* ---------- share row ---------- */
  document.querySelectorAll('.sv-share').forEach(function (bar) {
    var url = bar.getAttribute('data-url'), title = bar.getAttribute('data-title');
    var native = bar.querySelector('[data-share="native"]');
    if (native) { if (!navigator.share) native.style.display = 'none'; else native.addEventListener('click', function () { navigator.share({ title: title, url: url }).catch(function () {}); }); }
    var copy = bar.querySelector('[data-share="copy"]');
    if (copy) copy.addEventListener('click', function () {
      var done = function () { copy.textContent = 'Copied ✓'; setTimeout(function () { copy.textContent = 'Copy link'; }, 2000); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, function () { window.prompt('Copy this link:', url); });
      else window.prompt('Copy this link:', url);
    });
  });

  /* =====================================================================
     The encounter
     ===================================================================== */
  function encounter() {
    var app = $('svApp'), scene = $('svScene');
    if (!app || !scene) return;
    var FROM = cleanName(param('from')), TO = cleanName(param('to'));
    var STAGES = ['intro', 'tree', 'eat', 'cave', 'whisper', 'seven', 'road', 'letter'];
    var DAWN = [0, 0.04, 0.18, 0.34, 0.52, 0.68, 0.84, 1];
    var TITLES = ['', 'Under the broom tree', 'Get up and eat', 'What are you doing here?', 'A gentle whisper', 'Seven thousand', 'Go back the way you came', 'A letter for you'];
    var WHISPERS = ['I’m still here.', 'Come and rest.', 'You’re not done.', 'I never left you.', 'Come back to Me.'];
    var stillTimer = null;

    function gauge() { for (var i = 0; i < S.gauge.length; i++) if (S.gauge[i].key === st.gauge) return S.gauge[i]; return null; }
    function needsCare() { var g = gauge(); return !!((g && g.care) || st.dist.some(function (k) { return D[k] && D[k].care; })); }
    function steps() {
      var list = st.dist.map(function (k) { return { key: 'd:' + k, text: D[k].step, link: D[k].link, tag: D[k].name }; });
      return list.concat(S.commonSteps.map(function (c) { return { key: 'c:' + c.key, text: c.text, link: c.link }; }));
    }
    function stepObj() { var all = steps(); for (var i = 0; i < all.length; i++) if (all[i].key === st.step) return all[i]; return null; }
    function personMsg() {
      var n = cleanName(st.person);
      return 'Hey' + (n ? ' ' + n : '') + ', honest answer: I’ve been surviving, not living lately. Could we grab coffee or talk this week?';
    }

    function careCard() {
      return '<div class="sv-care" role="note"><span class="pt-label">A word of care</span>' +
        '<p>Feeling numb, or carrying a deep hurt, can be more than a dry season. Depression is real and treatable, and it isn’t a lack of faith. Elijah himself asked God to let him die, and God answered with rest, food and His presence, not shame.</p>' +
        '<p>Please talk with a doctor or licensed counselor and a pastor you trust. <strong>If you’re thinking about ending your life, call or text 988</strong> (US) right now, or call 911.</p></div>';
    }
    function top(n) {
      return '<div class="sv-top"><span class="sv-count">' + n + ' of 6 · ' + esc(TITLES[n]) + '</span>' +
        '<div class="sv-dots" aria-hidden="true">' + [1, 2, 3, 4, 5, 6].map(function (k) { return '<span class="' + (k < n ? 'is-done' : k === n ? 'is-here' : '') + '"></span>'; }).join('') + '</div></div>';
    }
    function nav(backLabel, nextLabel, nextAttr) {
      return '<div class="pt-actions sv-nav"><button type="button" class="pt-btn pt-btn--ghost" data-a="back">← ' + esc(backLabel || 'Back') + '</button>' +
        '<button type="button" class="pt-btn pt-btn--ember" data-a="' + (nextAttr || 'next') + '">' + esc(nextLabel) + ' →</button></div>';
    }

    /* ---------- screens ---------- */
    function intro() {
      var resume = st.started && st.stage > 0;
      var h = '';
      if (FROM) {
        h += '<div class="sv-from"><p><strong>' + esc(FROM) + '</strong> sent you this' + (TO ? ', ' + esc(TO) : '') + '.</p><p>' + esc(FROM) + ' is praying for you.</p></div>';
      }
      h += '<span class="pt-eyebrow">Surviving, Not Living</span>' +
        '<h1 class="sv-h1" tabindex="-1">If you’ve been surviving, not living, this is for you.</h1>' +
        '<p class="sv-lead">You don’t have to explain it. You don’t have to fix it first.</p>' +
        '<p>Walk with one man who got there too: Elijah. One day he watched God send fire from heaven. The next day he was alone in the wilderness, done.</p>' +
        '<p>Six short stops, about 10 minutes. At the end, a letter written to you from God’s Word.</p>' +
        '<div class="pt-actions"><button type="button" class="pt-btn pt-btn--ember" data-a="begin">' + (resume ? 'Pick up where I left off' : 'Walk with me') + '</button>' +
        (resume ? '<button type="button" class="pt-btn pt-btn--ghost" data-a="restart">Start over</button>' : '') + '</div>' +
        '<p class="sv-promise">Private · Nothing you choose leaves your screen · No sign-up</p>';
      return h;
    }

    function tree() {
      var g = gauge();
      return top(1) +
        '<h2 class="sv-h2" tabindex="-1">He sat down under a broom bush, alone, and prayed.</h2>' +
        verse(S.v.enough) +
        '<p>Elijah had just seen the greatest victory of his life. Then one threat, and he ran for his life. That’s how it often goes. Not a slow fade. A sudden empty.</p>' +
        '<p class="sv-ask">Where are you right now?</p>' +
        '<div class="sv-gauge" role="radiogroup" aria-label="Where are you right now?">' + S.gauge.map(function (x, i) {
          return '<button type="button" role="radio" class="sv-gauge-opt" data-a="gauge" data-v="' + x.key + '" aria-checked="' + (st.gauge === x.key) + '" style="--i:' + i + '"><strong>' + esc(x.label) + '</strong><span>' + esc(x.line) + '</span></button>';
        }).join('') + '</div>' +
        (g ? '<p class="sv-reply-line">' + esc(g.reply) + '</p>' + (g.care ? careCard() : '') : '') +
        nav('Start', 'Keep going');
    }

    function eat() {
      return top(2) +
        '<h2 class="sv-h2" tabindex="-1">God’s first answer wasn’t a sermon.</h2>' +
        '<p>No correction. No “Where’s your faith?” Elijah fell asleep under the bush, and God sent an angel to wake him with fresh bread and water. Then He let him sleep again. Then He fed him again.</p>' +
        verse(S.v.eat2) +
        '<p class="sv-ask">What has your body been running on?</p><p class="pt-small pt-muted">Tap any that are true.</p>' +
        '<div class="sv-chips">' + S.body.map(function (b, i) { return '<button type="button" data-a="body" data-v="' + i + '" aria-pressed="' + (st.body.indexOf(i) > -1) + '">' + esc(b) + '</button>'; }).join('') + '</div>' +
        '<div class="sv-permission"><span class="pt-label">Permission</span><p>“The journey is too much for you.” God said that, not you. Sometimes the most spiritual thing a tired man can do is go to bed. Rest isn’t quitting. It’s admitting you’re not God.</p></div>' +
        nav('Back', 'Keep going');
    }

    function cave() {
      return top(3) +
        '<h2 class="sv-h2" tabindex="-1">Then God asked a question.</h2>' +
        '<p>Rested and fed, Elijah walked forty days to the mountain of God and crawled into a cave. That’s where God spoke. Not an accusation. A question.</p>' +
        verse(S.v.here) +
        '<p>He asked it twice. He wanted the honest answer.</p>' +
        '<p class="sv-ask">What’s really going on with you?</p><p class="pt-small pt-muted">Tap everything that’s true. God’s Word will meet each one.</p>' +
        '<div class="sv-dist">' + S.ids.map(function (k) {
          var d = D[k], on = st.dist.indexOf(k) > -1;
          return '<div class="sv-dist-item' + (on ? ' is-on' : '') + '"><button type="button" data-a="dist" data-v="' + k + '" aria-pressed="' + on + '" aria-expanded="' + on + '">' + esc(d.label) + '</button>' +
            (on ? '<div class="sv-dist-word"><p>' + esc(d.word) + '</p>' + verse(d.verse) + '</div>' : '') + '</div>';
        }).join('') + '</div>' +
        (st.dist.length ? '<p class="sv-reply-line">Elijah answered honestly, and part of what he said wasn’t true (“I am the only one left”). God didn’t argue with his feelings first. He let him say it. You just did too.</p>' : '') +
        (st.dist.some(function (k) { return D[k].care; }) && !(gauge() && gauge().care) ? careCard() : '') +
        nav('Back', 'Keep going');
    }

    function whisper() {
      return top(4) +
        '<h2 class="sv-h2" tabindex="-1">Not the wind. Not the earthquake. Not the fire.</h2>' +
        verse(S.v.whisper) +
        '<p>Maybe you’ve been waiting for God to do something loud. He may be speaking quietly.</p>' +
        '<div class="sv-still" id="svStill">' +
          '<div class="sv-breath" aria-hidden="true"><span></span></div>' +
          '<p class="sv-still-line" id="svStillLine" aria-live="polite">Take a few minutes to be still with God.</p>' +
          '<div class="pt-actions sv-still-actions"><button type="button" class="pt-btn" data-a="still" id="svStillBtn">Be still with me</button></div>' +
        '</div>' +
        '<div class="pt-field"><label for="svWhisper">If God whispered one thing to you right now, what do you think He’d say?</label>' +
        '<textarea id="svWhisper" maxlength="400" placeholder="Write it if you want. It stays on your screen.">' + esc(st.whisper) + '</textarea></div>' +
        '<p class="pt-small pt-muted">Not sure? Some men sense something like:</p>' +
        '<div class="sv-chips sv-chips--quiet">' + WHISPERS.map(function (w) { return '<button type="button" data-a="wfill" data-v="' + esc(w) + '">' + esc(w) + '</button>'; }).join('') + '</div>' +
        '<p class="pt-small pt-muted">Hold on to what lines up with His Word. He never whispers condemnation (Romans 8:1).</p>' +
        nav('Back', 'Keep going');
    }

    function seven() {
      var n = cleanName(st.person);
      var msg = st.msgEdited && st.msg ? st.msg : personMsg();
      return top(5) +
        '<h2 class="sv-h2" tabindex="-1">“I am the only one left.”</h2>' +
        '<p>That’s what Elijah told God. It felt true. It wasn’t.</p>' +
        verse(S.v.seven) +
        '<p>Seven thousand. Then God gave him a friend for the road: a young man named Elisha. Isolation always lies about the numbers.</p>' +
        '<p class="sv-ask">Who’s one man you could tell?</p>' +
        '<div class="pt-field sv-person"><label for="svPerson">His first name</label><input id="svPerson" type="text" maxlength="30" autocomplete="off" value="' + esc(st.person) + '" placeholder="Just a first name. It stays on your screen."></div>' +
        (st.noOne ? '' :
          '<div class="pt-field"><label for="svMsg">A text you could send him</label><textarea id="svMsg" maxlength="500">' + esc(msg) + '</textarea></div>' +
          '<div class="pt-actions sv-inline"><a class="pt-btn" id="svSms" href="sms:?&amp;body=' + encodeURIComponent(msg) + '">Text it</a><button type="button" class="pt-btn pt-btn--ghost" data-a="copymsg">Copy</button></div>' +
          '<p class="pt-feedback" id="svMsgFb" aria-live="polite"></p>') +
        '<label class="pt-check"><input type="checkbox" data-a="noone"' + (st.noOne ? ' checked' : '') + '><span>I don’t have anyone like that right now.</span></label>' +
        (st.noOne ? '<div class="sv-permission"><span class="pt-label">Then let this be a start</span><p>A lot of men are where you are. That’s why TheWrkShop exists: small online groups of men being honest with each other. Or just talk with Steven, who leads TheWrkShop. No pressure, no agenda.</p><p><a class="pt-btn pt-btn--ember" href="/get-known.html">Start a conversation</a></p></div>' : '') +
        nav('Back', 'Keep going');
    }

    function road() {
      var all = steps();
      return top(6) +
        '<h2 class="sv-h2" tabindex="-1">God didn’t leave him in the cave.</h2>' +
        verse(S.v.goBack) +
        '<p>Not a whole new life all at once. A next step, a purpose and a companion. God wasn’t done with Elijah, and He isn’t done with you.</p>' +
        '<p class="sv-ask">Pick one step for this week.</p>' +
        '<div class="sv-steps" role="radiogroup" aria-label="One step for this week">' + all.map(function (s) {
          return '<button type="button" role="radio" class="pt-option sv-step" data-a="step" data-v="' + esc(s.key) + '" aria-checked="' + (st.step === s.key) + '">' +
            (s.tag ? '<span class="sv-step-tag">' + esc(s.tag) + '</span>' : '') + '<span>' + esc(s.text) + '</span></button>';
        }).join('') + '</div>' +
        nav('Back', 'Read your letter', 'letter');
    }

    /* ---------- the letter ---------- */
    function letterParts() {
      var g = gauge(), parts = [];
      parts.push({ p: g ? (g.key === 'living' ? 'You came looking today even though things are mostly steady. That matters. A man who checks his roots in a good season is a man who stays rooted.' :
        'You told the truth today: you’ve been ' + (g.key === 'getting-by' ? 'getting by' : g.key === 'empty' ? 'running on empty' : lower(g.label)) + '. That honesty isn’t weakness. It’s exactly where Elijah’s way back started too.') :
        'You walked with Elijah today. That took more than you might think.' });
      if (st.body.length) parts.push({ p: 'Your body has been running on ' + st.body.map(function (i) { return lower(S.body[i]); }).join(', ') + '. God’s first words to a worn-out prophet were “Get up and eat.” He cares about your sleep as much as your soul. Rest tonight isn’t quitting.' });
      if (st.dist.length) {
        parts.push({ p: 'When God asked, “What are you doing here?” you answered honestly. Here’s what His Word says to what you named:' });
        st.dist.forEach(function (k) { parts.push({ name: D[k].name, p: D[k].word, v: D[k].verse }); });
      }
      if (st.whisper.trim()) parts.push({ p: 'In the quiet, you sensed this:', quote: st.whisper.trim(), after: 'Hold on to what lines up with His Word. He doesn’t whisper condemnation.' });
      var n = cleanName(st.person);
      if (n) parts.push({ p: 'You thought of ' + n + '. Tell him. You are not the only one left. You never were.' });
      else if (st.noOne) parts.push({ p: 'You said you don’t have anyone right now. That’s honest, and it can change. God gave Elijah Elisha. Ask Him for your Elisha this week, and let TheWrkShop help.' });
      var s = stepObj();
      if (s) parts.push({ p: 'Your one step this week: ' + s.text, link: s.link });
      parts.push({ p: 'Jesus didn’t come so you could get through the day. He came so you could have life, and have it to the full. Surviving is getting through. Living is walking through it with Him.', v: S.v.life });
      return parts;
    }
    function salutation() { return TO ? 'To ' + TO + ',' : 'To the man under the broom tree,'; }

    function letter() {
      var parts = letterParts();
      var h = '<span class="pt-label">A letter for you</span>' +
        '<h2 class="sv-h2" tabindex="-1">The sun’s coming up.</h2>' +
        '<p class="pt-muted pt-small pt-no-print">Built from what you chose. Save it, print it or email it to yourself. Read it again tomorrow morning.</p>';
      if (needsCare()) h += careCard();
      h += '<article class="sv-letter" id="svLetter"><p class="sv-salute">' + esc(salutation()) + '</p>';
      parts.forEach(function (x) {
        if (x.name) h += '<div class="sv-letter-item"><h3>' + esc(x.name) + '</h3><p>' + esc(x.p) + '</p>' + verse(x.v) + '</div>';
        else {
          h += '<p>' + esc(x.p) + (x.link ? ' <a class="pt-no-print" href="' + esc(x.link[0]) + '">' + esc(x.link[1]) + ' →</a>' : '') + '</p>';
          if (x.quote) h += '<p class="sv-letter-quote">“' + esc(x.quote) + '”</p>' + (x.after ? '<p>' + esc(x.after) + '</p>' : '');
          if (x.v) h += verse(x.v);
        }
      });
      h += '<div class="sv-blessing"><p>' + esc(S.v.bless[1]) + '</p><cite>' + esc(S.v.bless[0]) + '</cite></div>' +
        '<p class="sv-sign">Your brothers at TheWrkShop<br><span>thewrkshop.com/surviving</span></p></article>';
      h += '<div class="pt-actions pt-no-print"><button type="button" class="pt-btn" data-a="print">Print / save as PDF</button>' +
        '<a class="pt-btn pt-btn--ghost" href="mailto:?subject=' + encodeURIComponent('A letter for me: Surviving, Not Living') + '&body=' + encodeURIComponent(letterText().slice(0, 1800)) + '">Email it to myself</a>' +
        '<button type="button" class="pt-btn pt-btn--ghost" data-a="copyletter">Copy</button></div>' +
        '<p class="pt-feedback pt-no-print" id="svLetterFb" aria-live="polite"></p>';
      h += '<div id="svPlan">' + planHtml() + '</div>';
      h += '<div class="sv-next pt-no-print"><div><span class="pt-label">Know a man who’s surviving?</span><p>You know what this is like now. Send him a personal link with your name on it.</p><a class="pt-btn pt-btn--ghost" href="' + S.pages.send + '">Send this to a brother</a></div>' +
        '<div><span class="pt-label">Want to talk?</span><p>Small online groups of men being honest with each other, or a no-pressure conversation with Steven.</p><a class="pt-btn pt-btn--ghost" href="/get-known.html">Get known</a></div></div>';
      h += '<div class="pt-actions pt-no-print"><button type="button" class="pt-btn pt-btn--ghost" data-a="back">← Back</button><button type="button" class="pt-btn pt-btn--ghost" data-a="clear">Clear my answers</button></div>' +
        '<p class="pt-muted pt-small pt-no-print">Your answers stay in this browser tab only. Closing the tab or pressing “Clear my answers” erases them.</p>';
      return h;
    }
    function letterText() {
      var L = [salutation(), ''];
      letterParts().forEach(function (x) {
        if (x.name) L.push(x.name.toUpperCase());
        L.push(x.p + (x.link ? ' ' + location.origin + x.link[0] : ''));
        if (x.quote) L.push('"' + x.quote + '"', x.after || '');
        if (x.v) L.push('"' + x.v[1] + '" (' + x.v[0] + ', NIV)');
        L.push('');
      });
      L.push('"' + S.v.bless[1] + '" (' + S.v.bless[0] + ')', '', 'Your brothers at TheWrkShop', location.origin + S.pages.hub);
      return L.join('\n');
    }

    /* ---------- stillness ---------- */
    function stopStill() { if (stillTimer) { clearTimeout(stillTimer); stillTimer = null; } var w = $('svStill'); if (w) w.classList.remove('is-on'); }
    function startStill() {
      var wrap = $('svStill'), line = $('svStillLine'), btn = $('svStillBtn'); if (!wrap) return;
      track('surviving_stillness');
      wrap.classList.add('is-on'); btn.textContent = 'Stop'; btn.setAttribute('data-a', 'stillstop');
      var i = 0;
      (function nextLine() {
        line.classList.remove('is-shown');
        setTimeout(function () {
          if (!$('svStillLine')) return;
          line.textContent = S.stillness[i]; line.classList.add('is-shown');
          i++;
          if (i < S.stillness.length) stillTimer = setTimeout(nextLine, 9000);
          else { stillTimer = null; wrap.classList.remove('is-on'); btn.textContent = 'Again'; btn.setAttribute('data-a', 'still'); }
        }, 400);
      })();
    }

    /* ---------- render + events ---------- */
    function render(focus) {
      stopStill();
      var name = STAGES[st.stage] || 'intro';
      var fn = { intro: intro, tree: tree, eat: eat, cave: cave, whisper: whisper, seven: seven, road: road, letter: letter }[name];
      app.innerHTML = fn();
      scene.style.setProperty('--dawn', DAWN[st.stage] || 0);
      scene.setAttribute('data-stage', name);
      document.body.classList.toggle('sv-has-letter', name === 'letter');
      if (focus) {
        var y = app.getBoundingClientRect().top + window.pageYOffset - 90;
        if (Math.abs(window.pageYOffset - y) > 40) window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
        var h = app.querySelector('[tabindex="-1"]'); if (h) h.focus({ preventScroll: true });
      }
    }
    function go(n) {
      st.stage = Math.max(0, Math.min(STAGES.length - 1, n));
      if (STAGES[st.stage] === 'letter' && !st.finished) { st.finished = true; track('surviving_finish'); }
      save(); render(true);
    }
    // Re-render the current screen without moving focus or scroll (for in-place updates).
    function refresh() { var y = window.pageYOffset; save(); render(false); window.scrollTo(0, y); }

    app.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]'); if (!b || b.tagName === 'INPUT' || b.tagName === 'A') return;
      var a = b.getAttribute('data-a'), v = b.getAttribute('data-v');
      if (a === 'begin') { if (!st.started) { st.started = true; track('surviving_start'); } go(st.stage > 0 ? st.stage : 1); }
      else if (a === 'restart') { st = fresh(); st.started = true; track('surviving_start'); go(1); }
      else if (a === 'next') go(st.stage + 1);
      else if (a === 'back') go(st.stage - 1);
      else if (a === 'letter') { if (!st.step) { var all = steps(); st.step = all[0] ? all[0].key : null; } go(7); }
      else if (a === 'gauge') { st.gauge = v; refresh(); var r = app.querySelector('.sv-reply-line'); if (r) r.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
      else if (a === 'body') { toggle(st.body, +v); save(); b.setAttribute('aria-pressed', st.body.indexOf(+v) > -1); }
      else if (a === 'dist') { toggle(st.dist, v); refresh(); var it = app.querySelector('[data-v="' + v + '"]'); if (it) it.focus({ preventScroll: true }); }
      else if (a === 'still') startStill();
      else if (a === 'stillstop') { stopStill(); b.textContent = 'Be still with me'; b.setAttribute('data-a', 'still'); }
      else if (a === 'wfill') { st.whisper = v; save(); var t = $('svWhisper'); if (t) t.value = v; }
      else if (a === 'copymsg') { var m = $('svMsg'); copyText(m ? m.value : personMsg(), 'svMsgFb'); }
      else if (a === 'step') { st.step = v; save(); app.querySelectorAll('[data-a="step"]').forEach(function (x) { x.setAttribute('aria-checked', x === b); }); }
      else if (a === 'print') window.print();
      else if (a === 'copyletter') copyText(letterText(), 'svLetterFb');
      else if (a === 'clear') { if (window.confirm('Erase your answers?')) { try { sessionStorage.removeItem(KEY); } catch (er) {} st = fresh(); save(); go(0); } }
    });
    app.addEventListener('input', function (e) {
      var id = e.target.id;
      if (id === 'svWhisper') { st.whisper = e.target.value; save(); }
      else if (id === 'svPerson') {
        st.person = e.target.value; save();
        if (!st.msgEdited) { var m = $('svMsg'); if (m) m.value = personMsg(); }
        var sms = $('svSms'); var mm = $('svMsg'); if (sms && mm) sms.href = 'sms:?&body=' + encodeURIComponent(mm.value);
      }
      else if (id === 'svMsg') { st.msg = e.target.value; st.msgEdited = true; save(); var s2 = $('svSms'); if (s2) s2.href = 'sms:?&body=' + encodeURIComponent(e.target.value); }
    });
    app.addEventListener('change', function (e) {
      if (e.target.getAttribute('data-a') === 'noone') { st.noOne = e.target.checked; refresh(); }
    });
    document.querySelectorAll('[data-sv-restart-top]').forEach(function (l) {
      l.addEventListener('click', function (e) { e.preventDefault(); render(true); });
    });

    // Someone sent him here: always open on the welcome, even if this tab walked it before.
    if (FROM && !st.started) st.stage = 0;
    render(false);
  }

  /* =====================================================================
     Send to a brother
     ===================================================================== */
  function sendPage() {
    var app = $('svSend'); if (!app) return;
    var s = { from: '', to: '', msg: '', edited: false };
    function link() {
      var q = [];
      var f = cleanName(s.from), t = cleanName(s.to);
      if (f) q.push('from=' + encodeURIComponent(f));
      if (t) q.push('to=' + encodeURIComponent(t));
      return location.origin + S.pages.hub + (q.length ? '?' + q.join('&') : '');
    }
    function msg() {
      var t = cleanName(s.to);
      return 'Hey' + (t ? ' ' + t : '') + ', I’ve been thinking about you and praying for you. Here’s something short for anyone who’s been surviving, not living. Ten minutes, totally private: ' + link() + ' Can we talk this week?';
    }
    function current() { return s.edited ? s.msg : msg(); }
    function update() {
      var f = cleanName(s.from), t = cleanName(s.to);
      $('svFromErr').textContent = s.from && !f ? 'First name only, letters only, up to 30 characters.' : '';
      $('svToErr').textContent = s.to && !t ? 'First name only, letters only, up to 30 characters.' : '';
      $('svLink').textContent = link();
      if (!s.edited) $('svOutMsg').value = msg();
      var m = current();
      $('svOutSms').href = 'sms:?&body=' + encodeURIComponent(m);
      $('svOutMail').href = 'mailto:?subject=' + encodeURIComponent('Thinking about you') + '&body=' + encodeURIComponent(m);
      $('svPreview').innerHTML = f ? '<strong>' + esc(f) + '</strong> sent you this' + (t ? ', ' + esc(t) : '') + '. ' + esc(f) + ' is praying for you.' : 'Add your first name to see what he’ll see.';
    }
    app.innerHTML =
      '<div class="sv-send-row">' +
        '<div class="pt-field"><label for="svFrom">Your first name</label><input id="svFrom" type="text" maxlength="30" autocomplete="given-name"><p class="pt-error" id="svFromErr" aria-live="polite"></p></div>' +
        '<div class="pt-field"><label for="svTo">His first name <span class="pt-optional">(optional)</span></label><input id="svTo" type="text" maxlength="30" autocomplete="off"><p class="pt-error" id="svToErr" aria-live="polite"></p></div>' +
      '</div>' +
      '<p class="pt-label">What he’ll see first</p><div class="sv-from sv-from--preview"><p id="svPreview"></p></div>' +
      '<div class="pt-field"><label for="svOutMsg">Your text to him <span class="pt-optional">(edit it to sound like you)</span></label><textarea id="svOutMsg" maxlength="700"></textarea></div>' +
      '<div class="pt-actions"><a class="pt-btn pt-btn--ember" id="svOutSms" href="#">Text it</a><button type="button" class="pt-btn pt-btn--ghost" id="svOutCopy">Copy text</button><button type="button" class="pt-btn pt-btn--ghost" id="svOutShare">Share</button><a class="pt-btn pt-btn--ghost" id="svOutMail" href="#">Email</a></div>' +
      '<p class="pt-feedback" id="svSendFb" aria-live="polite"></p>' +
      '<p class="pt-small pt-muted">His link: <span id="svLink" class="sv-link"></span> <button type="button" class="sv-mini" id="svCopyLink">Copy link</button></p>';
    if (!navigator.share) $('svOutShare').style.display = 'none';
    $('svFrom').addEventListener('input', function (e) { s.from = e.target.value; update(); });
    $('svTo').addEventListener('input', function (e) { s.to = e.target.value; update(); });
    $('svOutMsg').addEventListener('input', function (e) { s.msg = e.target.value; s.edited = true; update(); });
    $('svOutCopy').addEventListener('click', function () { track('surviving_link_made'); copyText(current(), 'svSendFb'); });
    $('svCopyLink').addEventListener('click', function () { track('surviving_link_made'); copyText(link(), 'svSendFb'); });
    $('svOutSms').addEventListener('click', function () { track('surviving_link_made'); });
    $('svOutShare').addEventListener('click', function () { track('surviving_link_made'); navigator.share({ text: current() }).catch(function () {}); });
    update();
  }

  /* =====================================================================
     Seven Mornings
     ===================================================================== */
  function morningsPage() {
    var done = {};
    try { done = JSON.parse(localStorage.getItem(DAYS_KEY) || '{}') || {}; } catch (e) {}
    var boxes = document.querySelectorAll('#svDays input[data-day]');
    function progress() {
      var n = 0; boxes.forEach(function (b) { if (b.checked) n++; });
      $('svDaysProgress').textContent = n ? n + ' of 7 mornings done' + (n === 7 ? '. You walked out of the cave. Keep walking.' : '.') : 'Check off each morning as you go. This saves only on this device.';
    }
    boxes.forEach(function (b) {
      b.checked = !!done[b.getAttribute('data-day')];
      b.addEventListener('change', function () {
        done[b.getAttribute('data-day')] = b.checked;
        try { localStorage.setItem(DAYS_KEY, JSON.stringify(done)); } catch (e) {}
        progress();
      });
    });
    progress();
    $('svPlan').innerHTML = planHtml();
    if (location.hash === '#email') setTimeout(function () { var p = $('svPlan'); if (p) p.scrollIntoView({ block: 'start' }); }, 50);
  }

  var run = { hub: encounter, send: sendPage, mornings: morningsPage }[page];
  if (run) run();
})();
