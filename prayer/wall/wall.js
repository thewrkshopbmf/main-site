/* Prayer Wall (/prayer/wall/).
   Loads approved requests and answered prayers from /prayer/wall/list, and sends requests,
   stands, words and thanks to the Netlify functions in netlify/functions/prayer-wall-*.mjs.
   Nothing is posted until Steven reads it. Counts are never shown. */
(function () {
  'use strict';
  var S = window.PW_SCRIPTURE || {};
  var CAT_KEYS = Object.keys(S).filter(function (k) { return k !== 'praise'; });

  var REQUESTS = [], PRAISE = [], PRAY_ORDER = [], loaded = false, loadError = '';
  var STORE = 'tws-prayer-wall';
  function mine() { try { return JSON.parse(localStorage.getItem(STORE) || '{}'); } catch (e) { return {}; } }
  function remember(kind, id) { try { var m = mine(); m[kind] = m[kind] || {}; m[kind][id] = 1; localStorage.setItem(STORE, JSON.stringify(m)); } catch (e) {} }
  function post(path, data) {
    return fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      .then(function (res) { return res.json().catch(function () { return { ok: false }; }).then(function (b) { b.httpStatus = res.status; return b; }); })
      .catch(function () { return { ok: false, error: 'Couldn\u2019t reach the wall. Check your connection and try again.' }; });
  }
  function hoursSince(iso) { return Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 3600000)); }
  function load() {
    return fetch('/prayer/wall/list', { headers: { Accept: 'application/json' } }).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.ok) throw new Error(d && d.error);
      var m = mine();
      REQUESTS = d.requests.map(function (r) {
        return { id: r.id, name: r.name, cats: r.cats, text: r.text, verses: r.verses, hours: hoursSince(r.created_at), expires_at: r.expires_at,
          words: r.words || [], stood: !!(m.stood && m.stood[r.id]), stands: 0 };
      });
      PRAISE = d.answered.map(function (p) {
        return { id: p.id, name: p.name, cats: p.cats, was: p.was, moved: p.text, verse: p.verse, days: p.days, thanked: !!(m.thanked && m.thanked[p.id]) };
      });
      PRAY_ORDER = d.pray_order || [];
      loaded = true; loadError = '';
    }).catch(function (e) { loaded = true; loadError = (e && e.message) || 'The wall couldn\u2019t load. Please refresh in a minute.'; });
  }

  // ---------- helpers ----------
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function who(r) { return r.name ? r.name : 'Anonymous'; }
  function forWhom(r) { return r.name ? r.name : 'them'; }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function ago(h) {
    if (h < 1) return 'just now';
    if (h < 24) return h + (h === 1 ? ' hour ago' : ' hours ago');
    var d = Math.floor(h / 24); if (d < 14) return d + (d === 1 ? ' day ago' : ' days ago');
    return Math.floor(d / 7) + ' weeks ago';
  }
  function daysLeft(iso) { var d = Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000); return d <= 1 ? 'Last day on the wall' : d + ' days left on the wall'; }
  function label(k) { return (S[k] && S[k].label) || k; }

  // Two verses for a request: one from each need when there are two, otherwise two different
  // verses from the one need. Seeded by the request so it doesn't change between visits.
  function pickVerses(cats, seed) {
    cats = (cats && cats.length ? cats : ['other']).filter(function (c) { return S[c]; });
    if (!cats.length) cats = ['other'];
    var h = hash(seed || 'x');
    var a = S[cats[0]].verses, out = [a[h % a.length]];
    if (cats[1]) { var b = S[cats[1]].verses; out.push(b[(h >>> 8) % b.length]); }
    else { var j = (h % a.length + 1 + ((h >>> 8) % (a.length - 1))) % a.length; out.push(a[j]); }
    return out;
  }
  function versesHTML(vs, title, praise) {
    return '<div class="pw-verses' + (praise ? ' pw-verses--praise' : '') + '"><p class="pw-verses-label">' + esc(title) + '</p>' +
      vs.map(function (v) { return '<p class="pw-verse">' + esc(v.text) + '<cite>' + esc(v.ref) + '</cite></p>'; }).join('') + '</div>';
  }
  function starterHTML(r, open) {
    var s = S[r.cats[0]] || S.other;
    return '<details class="pw-starter"' + (open ? ' open' : '') + '><summary>Not sure what to pray? Start here.</summary><p>' + esc(s.starter) + '</p></details>';
  }
  function tagsHTML(cats) { return '<span class="pw-about">' + cats.map(function (c) { return esc(label(c)); }).join(', ') + '</span>'; }
  var FLAME = '<svg class="pw-flame" viewBox="0 0 20 26" aria-hidden="true" focusable="false"><path d="M10 1.5c1.2 4.3 6.5 7.6 6.5 13.4A6.5 6.5 0 0 1 3.5 15c0-3.4 2-5.6 3.6-7.5.3 2.2 1.2 3.6 2.6 4.3C9.4 8.7 9 5 10 1.5z"/></svg>';

  // ---------- request card (wall + pray now) ----------
  function standLabel(r) {
    return FLAME + '<span>' + (r.stood ? 'You’re standing with ' + esc(r.name || 'them') : 'I’m standing with you') + '</span>';
  }
  function cardHTML(r, big) {
    var vs = r.verses && r.verses.length ? r.verses : pickVerses(r.cats, r.id);
    var words = r.words && r.words.length
      ? '<details class="pw-words"><summary>' + r.words.length + (r.words.length === 1 ? ' word' : ' words') + ' of encouragement</summary><ul>' +
        r.words.map(function (w) { return '<li>' + esc(w.text) + '<span>— ' + esc(w.from) + '</span></li>'; }).join('') + '</ul></details>' : '';
    var scripture = versesHTML(vs, 'Scripture for ' + (r.name || 'this request'));
    return '<article class="pw-note' + (big ? ' pw-note--focus' : '') + (r.stood ? ' is-lit' : '') + '" data-id="' + r.id + '">' +
      '<header class="pw-note-head"><span class="pw-who">' + esc(who(r)) + '</span><span class="pw-when">' + ago(r.hours) + '</span>' + tagsHTML(r.cats) + '</header>' +
      '<p class="pw-text">' + esc(r.text) + '</p>' +
      (big ? scripture + starterHTML(r, false) : '<details class="pw-more"><summary>Scripture for ' + esc(r.name || 'this request') + '</summary>' + scripture + starterHTML(r, true) + '</details>') +
      '<div class="pw-actions"><button type="button" class="pw-stand" data-stand="' + r.id + '" aria-pressed="' + (r.stood ? 'true' : 'false') + '">' + standLabel(r) + '</button>' +
      '<button type="button" class="pw-link" data-word="' + r.id + '">Send a word</button></div>' +
      '<div class="pw-word-slot"></div>' + words +
      (big ? '' : '<p class="pw-left">' + daysLeft(r.expires_at) + '</p>') +
      '</article>';
  }

  function find(id) { for (var i = 0; i < REQUESTS.length; i++) if (REQUESTS[i].id === id) return REQUESTS[i]; }

  // stand + word handlers (delegated, work in both views)
  document.addEventListener('click', function (e) {
    var st = e.target.closest('[data-stand]');
    if (st) {
      var r = find(st.getAttribute('data-stand'));
      if (!r || r.stood) return;
      r.stood = true; sessionCount++; remember('stood', r.id); post('/prayer/wall/stand', { id: r.id });
      $$('.pw-note[data-id="' + r.id + '"]').forEach(function (n) { n.classList.add('is-lit'); });
      $$('[data-stand="' + r.id + '"]').forEach(function (b) { b.setAttribute('aria-pressed', 'true'); b.innerHTML = standLabel(r); });
      var card = st.closest('.pw-note');
      var slot = $('.pw-word-slot', card);
      if (slot && !slot.innerHTML) slot.innerHTML = '<p class="pw-thanks">Thank you. ' + esc(r.name || 'They') + ' will get an email letting them know someone is standing with them.</p>';
      if (card.closest('#pw-one')) renderProgress();
      return;
    }
    var wd = e.target.closest('[data-word]');
    if (wd) { openWord(find(wd.getAttribute('data-word')), wd.closest('.pw-note')); return; }
  });

  function openWord(r, card) {
    var slot = $('.pw-word-slot', card);
    var vs = r.verses && r.verses.length ? r.verses : pickVerses(r.cats, r.id);
    var opts = vs.map(function (v) { return { t: v.ref + ' over you today.', l: v.ref } })
      .concat([{ t: 'Praying for you today.', l: 'Praying for you today' }, { t: '', l: 'Write my own' }]);
    slot.innerHTML = '<div class="pw-word"><p>Send ' + esc(forWhom(r)) + ' a short word. It’s read before it’s delivered.</p>' +
      '<div class="pw-word-opts">' + opts.map(function (o, i) { return '<button type="button" data-opt="' + i + '" aria-pressed="false">' + esc(o.l) + '</button>'; }).join('') + '</div>' +
      '<label class="pt-sr" for="w-' + r.id + '">Your word</label><textarea class="pr-input" id="w-' + r.id + '" rows="2" maxlength="200" placeholder="A sentence or a verse. 200 characters max."></textarea>' +
      '<label class="pt-sr" for="wf-' + r.id + '">Your first name (optional)</label><input class="pr-input pw-word-from" id="wf-' + r.id + '" maxlength="30" autocomplete="given-name" placeholder="Your first name (optional)">' +
      '<p class="pt-error pw-error" role="alert" hidden></p>' +
      '<div class="pw-actions"><button type="button" class="pt-btn pt-btn--ember pw-small" data-send>Send</button><button type="button" class="pw-link" data-cancel>Cancel</button></div></div>';
    var ta = $('textarea', slot);
    $$('[data-opt]', slot).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('[data-opt]', slot).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        ta.value = opts[+b.getAttribute('data-opt')].t; ta.focus();
      });
    });
    $('[data-cancel]', slot).addEventListener('click', function () { slot.innerHTML = ''; });
    $('[data-send]', slot).addEventListener('click', function () {
      if (!ta.value.trim()) { ta.focus(); return; }
      if (crisisFlags(ta.value).length) { slot.innerHTML = '<div class="pw-crisis">' + crisisHTML(crisisFlags(ta.value), false) + '</div>'; return; }
      var btn = $('[data-send]', slot), err = $('.pw-error', slot);
      btn.disabled = true; btn.textContent = 'Sending…'; err.hidden = true;
      post('/prayer/wall/word', { id: r.id, text: ta.value.trim(), from: $('.pw-word-from', slot).value.trim() }).then(function (res) {
        if (res.ok) { slot.innerHTML = '<p class="pw-thanks">Sent for review. ' + esc(r.name || 'They') + ' will get it once it’s been read.</p>'; return; }
        if (res.crisis && res.crisis.length) { slot.innerHTML = '<div class="pw-crisis">' + crisisHTML(res.crisis, false) + '</div>'; return; }
        btn.disabled = false; btn.textContent = 'Send'; err.textContent = res.error || 'Something went wrong. Please try again.'; err.hidden = false;
      });
    });
    ta.focus();
  }

  // ---------- PRAY NOW ----------
  var queue = [], qi = 0, sessionCount = 0;
  function buildQueue() {
    // Least prayed-for first (order from the server; counts are never sent), so no one is overlooked.
    var pos = {}; PRAY_ORDER.forEach(function (id, i) { pos[id] = i; });
    queue = REQUESTS.slice().sort(function (a, b) { return (a.id in pos ? pos[a.id] : 1e6) - (b.id in pos ? pos[b.id] : 1e6); }); qi = 0;
  }
  function renderProgress() {
    var p = $('#pw-one .pw-progress span:last-child');
    if (p) p.textContent = sessionCount ? 'You’ve stood with ' + sessionCount + (sessionCount === 1 ? ' person' : ' people') + ' today' : 'Requests with the least prayer come first';
  }
  function stateHTML(empty) {
    if (!loaded) return '<div class="pw-note pw-end"><p class="pt-muted">Loading the wall…</p></div>';
    if (loadError) return '<div class="pw-note pw-end"><p class="pt-muted">' + esc(loadError) + '</p></div>';
    return empty;
  }
  var EMPTY_WALL = '<div class="pw-note pw-end"><h3 class="pt-h3">The wall is quiet right now.</h3><p class="pt-muted">Be the first to share what you\u2019re carrying.</p><div class="pt-actions" style="justify-content:center"><button type="button" class="pt-btn pt-btn--ember" data-go="share">Share a request</button></div></div>';
  function renderOne() {
    var box = $('#pw-one');
    if (!loaded || loadError || !REQUESTS.length) { box.innerHTML = stateHTML(EMPTY_WALL); return; }
    if (qi >= queue.length) {
      box.innerHTML = '<div class="pw-note pw-end"><h3 class="pt-h3">You prayed through the whole wall.</h3><p class="pt-muted">Thank you. ' +
        (sessionCount ? 'You stood with ' + sessionCount + (sessionCount === 1 ? ' person' : ' people') + ' today. ' : '') +
        'Every one of them will know they weren’t alone.</p><div class="pt-actions" style="justify-content:center"><button type="button" class="pt-btn pt-btn--ember" data-go="moved">See how God has moved</button><button type="button" class="pt-btn pt-btn--ghost" data-restart>Start again</button></div></div>';
      return;
    }
    var r = queue[qi];
    box.innerHTML = '<div class="pw-progress"><span>' + (qi + 1) + ' of ' + queue.length + '</span><span></span></div>' + cardHTML(r, true);
    var actions = $('.pw-actions', box);
    var next = document.createElement('button');
    next.type = 'button'; next.className = 'pt-btn pt-btn--ghost pw-small pw-next'; next.textContent = qi + 1 < queue.length ? 'Next person' : 'Finish';
    next.addEventListener('click', function () { qi++; renderOne(); $('#panel-pray').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    actions.appendChild(next);
    renderProgress();
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-restart]')) { buildQueue(); renderOne(); }
    var g = e.target.closest('[data-go]'); if (g) showTab(g.getAttribute('data-go'), true);
  });

  // ---------- THE WALL ----------
  var filter = 'all';
  function renderFilters() {
    var used = {}; REQUESTS.forEach(function (r) { r.cats.forEach(function (c) { used[c] = 1; }); });
    var keys = ['all'].concat(CAT_KEYS.filter(function (k) { return used[k]; }));
    $('#pw-filters').innerHTML = keys.map(function (k) {
      return '<button type="button" data-filter="' + k + '" aria-pressed="' + (filter === k) + '">' + (k === 'all' ? 'All' : esc(label(k))) + '</button>';
    }).join('');
  }
  function renderWall() {
    renderFilters();
    var list = REQUESTS.filter(function (r) { return filter === 'all' || r.cats.indexOf(filter) > -1; })
      .sort(function (a, b) { return a.hours - b.hours; });
    $('#pw-filters').hidden = !REQUESTS.length;
    $('#pw-wall').innerHTML = (!loaded || loadError || !REQUESTS.length) ? stateHTML(EMPTY_WALL) : list.map(function (r) { return cardHTML(r, false); }).join('');
  }
  document.addEventListener('click', function (e) {
    var f = e.target.closest('[data-filter]'); if (!f) return;
    filter = f.getAttribute('data-filter'); renderWall();
  });

  // ---------- GOD MOVED ----------
  function answeredAfter(d) {
    if (!d) return '';
    if (d < 14) return 'Answered after ' + d + (d === 1 ? ' day' : ' days');
    var w = Math.round(d / 7); return 'Answered after ' + w + ' weeks';
  }
  function renderMoved() {
    if (!loaded || loadError || !PRAISE.length) {
      $('#pw-moved').innerHTML = stateHTML('<div class="pw-note pw-end"><h3 class="pt-h3">Answered prayers will show up here.</h3><p class="pt-muted">When God answers a prayer from the wall, the person who shared it can tell us, and it goes here for everyone still waiting.</p></div>');
      return;
    }
    $('#pw-moved').innerHTML = PRAISE.map(function (p) {
      var v = p.verse || S.praise.verses[hash(p.id) % S.praise.verses.length];
      return '<article class="pw-note pw-note--answered' + (p.thanked ? ' is-lit' : '') + '">' +
        '<header class="pw-note-head"><span class="pw-who">' + esc(who(p)) + '</span>' + (p.days ? '<span class="pw-when">' + answeredAfter(p.days) + '</span>' : '') + (p.cats && p.cats.length ? tagsHTML(p.cats) : '') + '</header>' +
        (p.was ? '<p class="pw-was">They prayed for: ' + esc(p.was) + '</p>' : '') +
        '<p class="pw-text">' + esc(p.moved) + '</p>' +
        versesHTML([v], 'Give thanks', true) +
        '<div class="pw-actions"><button type="button" class="pw-stand" data-thank="' + p.id + '" aria-pressed="' + (p.thanked ? 'true' : 'false') + '">' + FLAME +
        '<span>' + (p.thanked ? 'You gave thanks with ' + esc(p.name || 'them') : 'Give thanks with ' + esc(p.name || 'them')) + '</span></button></div></article>';
    }).join('');
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-thank]'); if (!t) return;
    var p = PRAISE.filter(function (x) { return x.id === t.getAttribute('data-thank'); })[0];
    if (!p || p.thanked) return; p.thanked = true; remember('thanked', p.id); post('/prayer/wall/stand', { id: p.id, thanks: true }); renderMoved();
  });

  // ---------- crisis safeguard ----------
  // If the words sound like an emergency, show help right away and keep it off the wall.
  var CRISIS = [
    { k: 'suicide', re: /\b(suicid\w*|kill(ing)? myself|end(ing)? (my life|it all)|take my (own )?life|want(ed|ing)? to die|don'?t want to (live|be here|wake up)|no reason to live|better off (dead|without me)|hurt(ing)? myself|self[- ]?harm\w*|cut(ting)? myself)\b/ },
    { k: 'others', re: /\b(kill (him|her|them|someone|somebody)|going to hurt (him|her|them|someone|somebody))\b/ },
    { k: 'home', re: /\b(abus(e|es|ed|ing) me|abusive (husband|wife|partner|boyfriend|girlfriend|spouse)|being abused|(hits|hit|hitting|beats|beat|beating|chokes|choked|choking) me|threaten(s|ed|ing)? to kill|afraid for my (life|safety)|(not|un)safe at home|domestic (violence|abuse))\b/ },
    { k: 'child', re: /\b(child abuse|abus(ing|ed|es) (my|a|the|our|his|her) (child|kid|son|daughter|children|kids)|molest\w*|grooming (my|a|our) (child|kid|son|daughter))\b/ },
    { k: 'assault', re: /\b(rape[ds]?|raping|sexual(ly)? assault(ed)?)\b/ },
    { k: 'medical', re: /\b(overdos(e|ed|ing)|not breathing|can'?t breathe|having a (heart attack|stroke|seizure)|unconscious|poison(ed|ing))\b/ }
  ];
  function crisisFlags(t) {
    t = String(t || '').toLowerCase().replace(/[‘’]/g, "'");
    return CRISIS.filter(function (c) { return c.re.test(t); }).map(function (c) { return c.k; });
  }
  function crisisHTML(flags, forForm) {
    var has = function (k) { return flags.indexOf(k) > -1; };
    var lines = [];
    if (has('suicide')) lines.push('<li><strong>Thinking about ending your life:</strong> call or text <a href="tel:988">988</a>, the Suicide &amp; Crisis Lifeline, any time. Veterans: call 988 and press 1, or text <a href="sms:838255">838255</a>.</li>');
    if (has('others')) lines.push('<li><strong>Afraid you might hurt someone:</strong> call <a href="tel:911">911</a> if anyone is in danger now, or call or text <a href="tel:988">988</a> to talk to someone right away.</li>');
    if (has('home')) lines.push('<li><strong>Abuse at home:</strong> National Domestic Violence Hotline, <a href="tel:18007997233">1-800-799-7233</a>, or text START to <a href="sms:88788&body=START">88788</a>. If someone may check your phone or computer, use one they can’t.</li>');
    if (has('child')) lines.push('<li><strong>A child being hurt:</strong> call <a href="tel:911">911</a> if the child is in danger now. Childhelp: call or text <a href="tel:18004224453">1-800-422-4453</a>.</li>');
    if (has('assault')) lines.push('<li><strong>Sexual assault:</strong> RAINN, <a href="tel:18006564673">1-800-656-4673</a>. You can also get care at any emergency room.</li>');
    if (has('medical')) lines.push('<li><strong>Medical emergency or overdose:</strong> call <a href="tel:911">911</a> now. Poison Help: <a href="tel:18002221222">1-800-222-1222</a>.</li>');
    var main = has('suicide') && !has('medical') && !has('others') && !has('child')
      ? '<a href="tel:988">Call 988</a><a class="pw-alt" href="sms:988">Text 988</a><a class="pw-alt" href="tel:911">Call 911</a>'
      : '<a href="tel:911">Call 911</a>' + (has('suicide') || has('others') ? '<a class="pw-alt" href="tel:988">Call or text 988</a>' : '');
    return '<h3>You matter. Please get help right now.</h3>' +
      '<p>What you wrote sounds like it could be an emergency. A prayer wall can’t reach you fast enough, but these people can, any time of day or night.</p>' +
      '<div class="pw-callrow">' + main + '</div><ul>' + lines.join('') + '</ul>' +
      '<p class="pt-small">Outside the U.S., call your local emergency number or find a free helpline at <a href="https://findahelpline.com" target="_blank" rel="noopener">findahelpline.com</a>.</p>' +
      (forForm ? '<p class="pt-small"><strong>Because of what you shared, this won’t be posted on the wall.</strong> If you send it, it goes privately to Steven, who will read it personally. Please don’t wait on a reply here.</p>' : '');
  }

  // ---------- SHARE form ----------
  var picked = [];
  function mode() { return ($('input[name="pw-mode"]:checked') || {}).value || 'request'; }
  function setMode(m) {
    $$('input[name="pw-mode"]').forEach(function (i) { i.checked = i.value === m; });
    $('.pw-only-request').hidden = m !== 'request';
    $('.pw-only-praise').hidden = m !== 'praise';
    $('#pw-submit').textContent = m === 'praise' ? 'Share what God did' : 'Send my request';
    updatePreview(); checkCrisis();
  }
  function renderChips() {
    $('#pw-cats').innerHTML = CAT_KEYS.map(function (k) {
      var on = picked.indexOf(k) > -1;
      return '<button type="button" data-cat="' + k + '" aria-pressed="' + on + '"' + (!on && picked.length >= 2 ? ' disabled' : '') + '>' + esc(label(k)) + '</button>';
    }).join('');
  }
  function toggleCat(k) {
    var i = picked.indexOf(k);
    if (i > -1) picked.splice(i, 1); else if (picked.length < 2) picked.push(k);
    renderChips(); suggest(); updatePreview();
    var priv = picked.some(function (c) { return S[c] && S[c].private; });
    $('#pw-name-hint').textContent = priv ? 'First name or initial only. Many people share this kind of request anonymously, and that’s completely fine.' : 'First name or initial only.';
  }
  $('#pw-cats') && document.addEventListener('click', function (e) {
    var c = e.target.closest('[data-cat]'); if (c) { toggleCat(c.getAttribute('data-cat')); return; }
    var sg = e.target.closest('[data-suggest]'); if (sg) toggleCat(sg.getAttribute('data-suggest'));
  });
  // Suggest a need from the words they typed (they can ignore it).
  function guessCats(t) {
    t = ' ' + t.toLowerCase().replace(/[‘’]/g, "'") + ' ';
    var scores = CAT_KEYS.map(function (k) {
      var n = 0; (S[k].keywords || []).forEach(function (w) { if (new RegExp('\\b' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b').test(t)) n++; });
      return { k: k, n: n };
    }).filter(function (x) { return x.n; }).sort(function (a, b) { return b.n - a.n; });
    return scores.map(function (x) { return x.k; });
  }
  function suggest() {
    var box = $('#pw-suggest');
    var g = guessCats($('#pw-text').value).filter(function (k) { return picked.indexOf(k) < 0; }).slice(0, 2);
    if (!g.length || picked.length >= 2) { box.hidden = true; return; }
    box.hidden = false;
    box.innerHTML = 'Sounds like it might be about: ' + g.map(function (k) { return '<button type="button" class="pw-link" data-suggest="' + k + '">' + esc(label(k)) + '</button>'; }).join(' ') ;
  }
  function currentCats() {
    if (picked.length) return picked.slice();
    var g = guessCats($('#pw-text').value); return g.length ? g.slice(0, 1) : ['other'];
  }
  function updatePreview() {
    var box = $('#pw-verse-preview'), name = $('#pw-name').value.trim();
    if (mode() === 'praise') {
      var v = S.praise.verses[hash(name + 'praise') % S.praise.verses.length];
      box.innerHTML = versesHTML([v], 'We’ll give thanks with you', true); return;
    }
    if (!picked.length && $('#pw-text').value.trim().length < 12) { box.innerHTML = ''; return; }
    box.innerHTML = versesHTML(pickVerses(currentCats(), (name || 'anon') + currentCats().join()), 'Scripture we’ll pray over you');
  }
  var crisisNow = [];
  function checkCrisis() {
    var text = mode() === 'praise' ? $('#pw-praise').value + ' ' + $('#pw-was').value : $('#pw-text').value;
    crisisNow = crisisFlags(text);
    var box = $('#pw-crisis');
    if (crisisNow.length) {
      box.innerHTML = crisisHTML(crisisNow, true); box.hidden = false;
      $('input[name="pw-vis"][value="private"]').checked = true;
      $$('input[name="pw-vis"]').forEach(function (i) { i.disabled = true; });
    } else {
      box.hidden = true; box.innerHTML = '';
      $$('input[name="pw-vis"]').forEach(function (i) { i.disabled = false; });
    }
  }
  var t1;
  function onType() {
    var n = $('#pw-text').value.length; $('#pw-count').textContent = n + ' / 600';
    clearTimeout(t1); t1 = setTimeout(function () { suggest(); updatePreview(); checkCrisis(); }, 250);
  }

  function showError(msg, el) {
    var e = $('#pw-error'); e.textContent = msg; e.hidden = false;
    $$('.pw-form [aria-invalid]').forEach(function (x) { x.removeAttribute('aria-invalid'); });
    if (el) { el.setAttribute('aria-invalid', 'true'); el.focus(); }
  }
  function submit(ev) {
    ev.preventDefault();
    $('#pw-error').hidden = true;
    var f = ev.target;
    if (f.company.value) return; // bot trap
    var email = $('#pw-email'), m = mode();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) return showError('Please enter your email so we can let you know when people stand with you.', email);
    var body = m === 'praise' ? $('#pw-praise') : $('#pw-text');
    if (body.value.trim().length < 8) return showError(m === 'praise' ? 'Tell us a little about what God did.' : 'Tell us a little about what you’d like us to pray for.', body);
    if (/https?:\/\/|www\./i.test(body.value)) return showError('Please leave out links. Requests with links can’t be posted.', body);
    if (!$('#pw-agree').checked) return showError('Please confirm the wall guidelines.', $('#pw-agree'));
    checkCrisis();
    var name = $('#pw-name').value.trim().split(/\s+/)[0] || '';
    var priv = $('input[name="pw-vis"]:checked').value === 'private';
    var cats = m === 'praise' ? [] : currentCats();
    var btn = $('#pw-submit'), label0 = btn.textContent;
    btn.disabled = true; btn.textContent = 'Sending…';
    post('/prayer/wall/submit', {
      mode: m, email: email.value.trim(), name: name, cats: cats, text: body.value.trim(), vis: priv ? 'private' : 'wall',
      reach: $('#pw-reach').checked, posted: ($('input[name="pw-posted"]:checked') || {}).value, was: $('#pw-was').value.trim(), company: f.company.value
    }).then(function (res) {
      btn.disabled = false; btn.textContent = label0;
      if (!res.ok) return showError(res.error || 'Something went wrong. Please try again in a minute.');
      showDone(m, res, name, cats, priv);
    });
  }
  function showDone(m, res, name, cats, priv) {
    var f = $('#pw-form'), done = $('#pw-done'), html;
    var flags = res.crisis && res.crisis.length ? res.crisis : crisisNow;
    var vs = res.verses && res.verses.length ? res.verses : (m === 'praise' ? [S.praise.verses[0]] : pickVerses(cats, name + cats.join()));
    if (m === 'praise') {
      html = '<div class="pt-tool-card pw-done"><h3 class="pt-h3">Praise God' + (name ? ', ' + esc(name) : '') + '.</h3>' +
        '<p>Thank you for coming back to tell us. ' + (flags.length ? 'Steven will read this personally.' : priv ? 'This one is just for Steven. It won’t be posted.' :
        'Once Steven has read it, it goes on <strong>God moved</strong>, where people still waiting can read it.') + '</p>' +
        versesHTML(vs, 'Giving thanks with you', true) + nextButtons() + '</div>';
    } else {
      var st = S[cats[0]] || S.other;
      html = '<div class="pt-tool-card pw-done"><h3 class="pt-h3">Thank you' + (name ? ', ' + esc(name) : '') + '. We’re with you.</h3>' +
        '<p>' + (flags.length ? 'Your request is going privately to Steven, who will read it personally. <strong>Please reach out to the help above now.</strong> Don’t wait on a reply here.'
          : priv ? 'Your request is going to Steven only. It won’t be posted, and he’ll pray over it personally.'
          : 'Your request is with Steven. Once he’s read it, it goes up on the wall, and we’ll email you when people are standing with you.') + '</p>' +
        ($('#pw-reach').checked ? '<p>Someone from TheWrkShop will email you to find a time to pray together.</p>' : '') +
        versesHTML(vs, 'Scripture for you' + (name ? ', ' + name : '')) +
        '<div class="pw-verses"><p class="pw-verses-label">We’re praying this with you</p><p class="pw-verse" style="font-style:italic">' + esc(st.starter) + '</p></div>' +
        (cats.some(function (c) { return ['anxiety', 'grief', 'lonely', 'faith'].indexOf(c) > -1; }) ? '<p class="pt-small pt-muted">Carrying a lot right now? You don’t have to be in crisis to talk to someone. Text HOME to <a href="sms:741741&body=HOME">741741</a> any time, or call the NAMI HelpLine at <a href="tel:18009506264">1-800-950-6264</a>. Both are free. <a href="#pw-help">More free support</a></p>' : '') +
        (cats.indexOf('grief') > -1 ? '<p class="pt-small pt-muted">Grief is heavy to carry alone. <a href="https://www.griefshare.org" target="_blank" rel="noopener">GriefShare</a> is a Christ-centered grief support group that meets at churches near you and online, and many groups are free.</p>' : '') +
        (cats.indexOf('temptation') > -1 ? '<p class="pt-small pt-muted">You don’t have to fight this alone. <a href="https://www.celebraterecovery.com" target="_blank" rel="noopener">Celebrate Recovery</a> is a free, Christ-centered recovery group that meets at churches near you and online. For treatment options, SAMHSA’s free, confidential helpline is open any time: <a href="tel:18006624357">1-800-662-4357</a>.</p>' : '') +
        (priv || flags.length ? '' : '<p class="pt-small pt-muted">We sent you an email with a link to update your request. After 30 days we’ll email you to renew it or tell us how God answered.</p>') + nextButtons() + '</div>';
    }
    if (flags.length) html = '<div class="pw-crisis">' + crisisHTML(flags, false) + '</div>' + html;
    f.hidden = true; $('.pw-mode').hidden = true; $('.pw-help-strip').hidden = true;
    done.innerHTML = '<div class="pw-done">' + html + '</div>';
    done.focus(); done.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function nextButtons() {
    return '<div class="pt-actions"><button type="button" class="pt-btn pt-btn--ember" data-go="pray">Pray for someone else</button><button type="button" class="pt-btn pt-btn--ghost" data-reset>Share another</button></div>';
  }
  function resetForm() {
    var f = $('#pw-form'); f.reset(); picked = []; renderChips(); f.hidden = false; $('.pw-mode').hidden = false; $('.pw-help-strip').hidden = false;
    $('#pw-done').innerHTML = ''; $('#pw-suggest').hidden = true; $('#pw-count').textContent = '0 / 600'; setMode('request');
  }
  document.addEventListener('click', function (e) { if (e.target.closest('[data-reset]')) resetForm(); });

  // ---------- tabs ----------
  var TABS = ['pray', 'wall', 'moved', 'share'];
  var HASH = { pray: 'pray', wall: 'wall', moved: 'god-moved', share: 'share' };
  function showTab(name, focus) {
    TABS.forEach(function (t) {
      var on = t === name;
      $('#tab-' + t).setAttribute('aria-selected', on); $('#tab-' + t).tabIndex = on ? 0 : -1;
      $('#panel-' + t).hidden = !on;
    });
    if (name === 'pray') { if (!queue.length && loaded) buildQueue(); renderOne(); }
    if (name === 'wall') renderWall();
    if (name === 'moved') renderMoved();
    if (history.replaceState) history.replaceState(null, '', '#' + HASH[name]);
    if (focus) { $('.pw-tabs').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  }
  $$('.pw-tabs [data-tab]').forEach(function (b) {
    b.addEventListener('click', function () { showTab(b.getAttribute('data-tab')); });
    b.addEventListener('keydown', function (e) {
      var i = TABS.indexOf(b.getAttribute('data-tab'));
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        var n = TABS[(i + (e.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length];
        showTab(n); $('#tab-' + n).focus(); e.preventDefault();
      }
    });
  });
  $$('[data-tab-link]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); showTab(a.getAttribute('data-tab-link'), true); }); });
  $$('[data-share-mode]').forEach(function (b) { b.addEventListener('click', function () { resetForm(); setMode(b.getAttribute('data-share-mode')); showTab('share', true); }); });
  $$('[data-open-guidelines]').forEach(function (a) { a.addEventListener('click', function () { $('#pw-guidelines').open = true; }); });

  // ---------- share the wall (thewrkshop.com/pray) ----------
  var shareBtn = $('#pw-share');
  if (shareBtn) shareBtn.addEventListener('click', function () {
    var url = 'https://thewrkshop.com/pray';
    var text = 'Nobody should carry it alone. Share what you\u2019re carrying, or stand with someone in theirs.';
    if (navigator.share) { navigator.share({ title: 'Prayer Wall | TheWrkShop', text: text, url: url }).catch(function () {}); return; }
    var done = function () { $('#pw-share-done').hidden = false; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text + ' ' + url).then(done, function () { window.prompt('Copy this link:', url); });
    else window.prompt('Copy this link:', url);
  });

  // ---------- wire up ----------
  renderChips();
  $$('input[name="pw-mode"]').forEach(function (i) { i.addEventListener('change', function () { setMode(i.value); }); });
  $$('input[name="pw-posted"]').forEach(function (i) {
    i.addEventListener('change', function () {
      var yes = i.value === 'yes' && i.checked;
      $('#pw-was-wrap').hidden = yes;
      $('#pw-posted-hint').textContent = yes ? 'We’ll find it using your email and move it to God moved, where people still waiting can read it.' : 'That’s fine. Tell us what you were praying for, and what happened.';
    });
  });
  $('#pw-text').addEventListener('input', onType);
  $('#pw-name').addEventListener('input', function () { clearTimeout(t1); t1 = setTimeout(updatePreview, 250); });
  ['#pw-praise', '#pw-was'].forEach(function (s) { $(s).addEventListener('input', function () { clearTimeout(t1); t1 = setTimeout(checkCrisis, 250); }); });
  $('#pw-form').addEventListener('submit', submit);

  var start = (location.hash || '').replace('#', '');
  var map = { pray: 'pray', wall: 'wall', 'god-moved': 'moved', moved: 'moved', share: 'share' };
  var first = map[start] || 'pray';
  showTab(first);
  load().then(function () {
    var cur = TABS.filter(function (t) { return !$('#panel-' + t).hidden; })[0] || first;
    if (cur === 'pray') { buildQueue(); renderOne(); }
    if (cur === 'wall') renderWall();
    if (cur === 'moved') renderMoved();
  });
})();
