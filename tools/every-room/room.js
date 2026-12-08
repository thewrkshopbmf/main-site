/* The Every Room Check. Are you the same man in every room?
   Seven rooms, one honest rating each, plus one closing question. Answers stay in this
   browser tab (sessionStorage) and are never sent anywhere. Analytics: start/finish only. */
(function () {
  'use strict';

  var ROOMS = [
    {
      id: 'home', name: 'At home', place: 'At home, with the people closest to you',
      look: 'The people who know you best often get what’s left. Patience runs out at the front door, and the man everyone else gets never quite makes it home.',
      verse: '“But as for me and my household, we will serve the LORD.”', ref: 'Joshua 24:15 (NIV)',
      step: 'Tonight, ask one person at home: “What’s it like to be on the other side of me?” Then just listen. Don’t explain.',
      res: { href: '/tools/pattern-finder/', label: 'The Pattern Finder', why: 'find the reaction that keeps showing up at home' }
    },
    {
      id: 'work', name: 'At work', place: 'At work, around the people you lead or answer to',
      look: 'You’re known for getting it done. But there may be a version of you built for the meeting: the shortcut, the short fuse, the image you protect.',
      verse: '“Whatever you do, work at it with all your heart, as working for the Lord, not for human masters.”', ref: 'Colossians 3:23 (NIV)',
      step: 'Before your next meeting, take a moment and ask: “Who am I trying to impress in there?”',
      res: { href: '/leadership/', label: 'Leadership & Culture', why: 'lead from who you are, not who you perform' }
    },
    {
      id: 'church', name: 'At church', place: 'At church, among other believers',
      look: 'You know the words. You know when to nod. Sunday you can be the easiest version of yourself to keep up, and the hardest to see past.',
      verse: '“These people honor me with their lips, but their hearts are far from me.”', ref: 'Matthew 15:8 (NIV)',
      step: 'This Sunday, tell one man one true thing about your week. Not the polished version.',
      res: { href: '/tools/unexamined-heart/', label: 'The Unexamined Heart', why: 'a 2 Kings 5 reflection on what pride keeps covered' }
    },
    {
      id: 'friends', name: 'With the guys', place: 'With your friends and the guys you trust most',
      look: 'The guys get the jokes and the highlight reel. Nobody gets the weight. Being liked can quietly replace being known.',
      verse: '“As iron sharpens iron, so one person sharpens another.”', ref: 'Proverbs 27:17 (NIV)',
      step: 'Text one friend this week: “How are you really doing?” And when he asks back, answer honestly.',
      res: { href: '/tools/sharpened/', label: 'Sharpened, Not Sheltered', why: 'what comes out of you when iron hits iron' }
    },
    {
      id: 'online', name: 'Online', place: 'On your phone and online',
      look: 'The phone is a room too. What you scroll, say and save tells the truth about what’s feeding you, and it’s the room with the fewest witnesses.',
      verse: '“I will not look with approval on anything that is vile.”', ref: 'Psalm 101:3 (NIV)',
      step: 'Tonight, put your phone in another room an hour before bed. Notice what you reach for instead.',
      res: { href: '/tools/what-feeds-it/', label: 'What’s Feeding It?', why: 'a private self-check on what you let in' }
    },
    {
      id: 'alone', name: 'Alone', place: 'Alone, when no one is watching',
      look: 'When no one is watching, the real man shows up. This is where drift starts, long before anyone else can see it.',
      verse: '“Search me, God, and know my heart; test me and know my anxious thoughts.”', ref: 'Psalm 139:23 (NIV)',
      step: 'Before bed tonight, take a moment and pray Psalm 139:23 out loud. Ask God to show you one thing, and write it down.',
      res: { href: '/tools/invisible-life/', label: 'The Invisible Life', why: 'the life everyone sees is built by the life no one sees' }
    },
    {
      id: 'pressure', name: 'Under pressure', place: 'Under pressure, when things go wrong',
      look: 'Pressure doesn’t create who you are. It reveals it. The reaction shows up before the man you want to be has a chance to.',
      verse: '“Everyone should be quick to listen, slow to speak and slow to become angry.”', ref: 'James 1:19 (NIV)',
      step: 'The next time pressure hits, take a moment before you answer. Name what you feel before you act on it.',
      res: { href: '/tools/interruption-lab/', label: 'The Pattern Interruption Lab', why: 'practice the pause before you need it' }
    }
  ];
  var SCALE = ['Not even close', 'Some days', 'About half the time', 'Most of the time', 'Every time'];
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
  var KEY = 'tws.everyRoom.v1';
  var SHARE_URL = 'https://thewrkshop.com/tools/every-room/';

  var app = document.getElementById('erApp');
  var st = fresh();

  function fresh() { return { stage: 'intro', step: 0, answers: {}, hidden: null }; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function track(name, params) { try { if (window.gtag) window.gtag('event', name, params || {}); } catch (e) {} }
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function load() {
    try {
      var s = JSON.parse(sessionStorage.getItem(KEY) || 'null');
      if (s && s.stage && typeof s.answers === 'object') st = s;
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

  function render() {
    var html = '';
    if (st.stage === 'intro') {
      html =
        '<h2 class="pt-h2">Seven rooms. One honest answer each.</h2>' +
        '<p>Every man lives in more than one room: home, work, church, with his friends, on his phone, alone, under pressure. Most of us are a slightly different man in each.</p>' +
        '<p>For each room, answer one question: <strong>“In this room, how much am I the man I say I am?”</strong> Answer for the last month, not your best day.</p>' +
        '<p class="pt-muted">About 2 minutes. Private: your answers never leave this browser.</p>' +
        '<div class="pt-actions">' + btn('Start the check →', 'start', 'pt-btn--ember') + '</div>';
    } else if (st.stage === 'rooms') {
      var r = ROOMS[st.step];
      html =
        '<div class="pt-tool-top"><span class="pt-count">Room ' + (st.step + 1) + ' of ' + N + '</span></div>' +
        '<div class="pt-track" aria-hidden="true"><div style="width:' + (st.step / (N + 1) * 100) + '%"></div></div>' +
        '<h2 class="pt-h2">' + esc(r.place) + '</h2>' +
        '<fieldset class="pt-fieldset"><legend class="pt-legend">How much am I the man I say I am here?</legend>' +
        SCALE.map(function (c, i) {
          return '<label class="pt-option"><input type="radio" name="answer" value="' + (i + 1) + '"' + (st.answers[st.step] === i + 1 ? ' checked' : '') + '>' + esc(c) + '</label>';
        }).join('') + '</fieldset>' +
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
  }

  function renderResult() {
    var res = result();
    var g = ROOMS[res.gap];
    var b = ROOMS[res.best];
    var headline;
    if (res.max <= 2) {
      headline = '<p>Every room is hard right now. That isn’t a verdict. It’s a starting point, and it’s exactly why you shouldn’t do this alone.</p>';
    } else if (res.spread <= 1 && res.min >= 4) {
      headline = '<p>You’re close to the same man in every room. That’s rare, and it’s worth guarding. Even so, your hardest room is where drift would start.</p>';
    } else {
      headline = '<p>There are <strong>' + res.spread + ' point' + (res.spread === 1 ? '' : 's') + '</strong> between your strongest room (' + esc(b.name.toLowerCase()) + ') and your hardest. That distance is the gap. It’s where a man drifts in private before anything falls apart in public.</p>';
    }
    var hiddenNote = (st.hidden != null && st.hidden >= 0 && st.hidden !== res.gap)
      ? '<div class="pt-callout"><p><strong>Pay attention to this too.</strong> You rated ' + esc(g.name.toLowerCase()) + ' lowest, but the room you’d least want someone to walk in on is <strong>' + esc(ROOMS[st.hidden].name.toLowerCase()) + '</strong>. The room we hide is usually the room that’s shaping us. <a href="' + ROOMS[st.hidden].res.href + '">' + esc(ROOMS[st.hidden].res.label) + ' →</a></p></div>'
      : '';

    var atTop = st.hidden === NONE || (res.spread <= 1 && res.min >= 4);
    var summit = atTop ? renderSummit(st.hidden === NONE) : '';

    return '<span class="pt-eyebrow">Your Every Room Check</span>' +
      '<h2 class="pt-h2">Your widest gap: ' + esc(g.name.toLowerCase()) + '.</h2>' + headline +
      '<div class="pt-bars">' + ROOMS.map(function (r, i) {
        var v = st.answers[i];
        return '<div class="pt-bar-row' + (i === res.gap ? ' is-top' : '') + '"><div class="pt-bar-head">' + esc(r.name) +
          '<span>' + esc(SCALE[v - 1]) + '</span></div><div class="pt-bar" role="img" aria-label="' + esc(r.name) + ': ' + v + ' out of 5"><div style="width:' + (v / 5 * 100) + '%"></div></div></div>';
      }).join('') + '</div>' +
      '<h3 class="pt-h3">What it often looks like</h3><p>' + esc(g.look) + '</p>' +
      '<p class="pt-quote">' + esc(g.verse) + '<br><span class="pt-small">' + esc(g.ref) + '</span></p>' +
      '<div class="pt-callout"><p><strong>One step this week</strong></p><p>' + esc(g.step) + '</p></div>' +
      hiddenNote + summit +
      '<h3 class="pt-h3" style="margin-top:1.75rem;">Go deeper</h3>' +
      '<p><a href="' + g.res.href + '"><strong>' + esc(g.res.label) + '</strong></a>: ' + esc(g.res.why) + '.</p>' +
      '<div class="pt-actions pt-no-print">' +
        '<a class="pt-btn pt-btn--ember" href="' + g.res.href + '">Open ' + esc(g.res.label) + ' →</a>' +
        '<a class="pt-btn pt-btn--ghost" href="/join/?from=every-room">Get The Daily, free</a>' +
      '</div>' +
      '<div class="pt-callout"><p><strong>The same man in every room doesn’t happen alone.</strong> It happens with other men who see all of you. <a href="/get-known.html">Find an online group →</a></p></div>' +
      '<h3 class="pt-h3" style="margin-top:1.75rem;">Send it to a brother</h3>' +
      '<p class="pt-muted">Your answers aren’t included. Only the link, and your widest room if you choose.</p>' +
      '<label class="pt-check" style="display:flex;gap:.5rem;align-items:center;margin:.25rem 0 0;"><input type="checkbox" id="erIncl"> Include my widest room</label>' +
      '<div class="pt-actions pt-no-print">' +
        btn('Share…', 'share', 'pt-btn--ghost') + btn('Copy message', 'copy', 'pt-btn--ghost') + btn('Print / save PDF', 'print', 'pt-btn--ghost') + btn('Start over', 'reset', 'pt-btn--ghost') +
      '</div><p class="pt-muted" id="erNote" role="status" aria-live="polite"></p>';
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
    var g = ROOMS[result().gap];
    var mine = incl && incl.checked ? 'My widest gap: ' + g.name.toLowerCase() + '. ' : '';
    return 'Are you the same man in every room? I took TheWrkShop’s Every Room Check. ' + mine + 'Two minutes, seven rooms, completely private: ' + SHARE_URL;
  }
  function note(t) { var n = document.getElementById('erNote'); if (n) n.textContent = t; }

  app.addEventListener('change', function (e) {
    if (e.target.name === 'answer') { st.answers[st.step] = Number(e.target.value); save(); }
    if (e.target.name === 'hidden') { st.hidden = Number(e.target.value); save(); }
  });

  app.addEventListener('click', function (e) {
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
        if (st.answers[st.step] == null) { alertPick('Pick the answer that’s most true for the last month.'); return; }
        if (st.step < N - 1) st.step++; else st.stage = 'hidden';
      } else if (st.stage === 'hidden') {
        if (st.hidden == null) { alertPick('Pick one room. Only you will see it.'); return; }
        st.stage = 'result';
        track('every_room_finish', { widest_room: ROOMS[result().gap].id });
      }
    } else if (act === 'reset') { st = fresh(); try { sessionStorage.removeItem(KEY); } catch (e2) {} }
    else if (act === 'print') { window.print(); return; }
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
