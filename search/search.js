/* TheWrkShop site search (/search/).
 * Searches /data/search-index.json (built by scripts/build-search-index.js) right in the browser:
 * titles, headings, descriptions and each page's topics. Topic words count too, so "porn" finds
 * the temptation pieces and "temper" finds anger, even when a page never uses that word.
 * When a search finds nothing, Steven gets an email (once per search per visit) so he can pull
 * something from the vault or build it. Visitors can add a note or their email, never required.
 */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var input = $('srInput'), form = $('srForm'), status = $('srStatus'), list = $('srResults');
  var topicsBox = $('srTopics'), miss = $('srMiss'), missQ = $('srMissQ'), ask = $('srAsk');
  var askForm = $('srAskForm'), askLead = $('srAskLead'), askWhat = $('srAskWhat'), askNote = $('srAskNote');
  var askBtn = $('srAskBtn'), more = $('srMore'), moreBtn = $('srMoreBtn');

  var STOP = ' a an and are as at be but by can do does for from get how i if in into is it its me my of on or our so that the their them then there they this to was we what when where which who why will with you your about am im dont ive help christian man men '.split(' ')
    .reduce(function (o, w) { if (w) o[w] = 1; return o; }, {});
  var KIND_ORDER = { Topic: 0, Tool: 1, Study: 2, Question: 3, Leadership: 4, Daily: 5, Blog: 6, Resource: 7, Page: 8 };

  var index = null, pages = [], topics = [];
  var lastQuery = '', settleTimer = null, typeTimer = null, lastCount = 0, lastDirect = 0;

  function norm(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }
  function stem(w) {
    if (w.length > 5 && /ing$/.test(w)) return w.slice(0, -3);
    if (w.length > 4 && /ies$/.test(w)) return w.slice(0, -3) + 'y';
    if (w.length > 4 && /ed$/.test(w)) return w.slice(0, -2);
    if (w.length > 3 && /s$/.test(w) && !/ss$/.test(w)) return w.slice(0, -1);
    return w;
  }
  function words(q) { return norm(q).split(' ').filter(function (w) { return w.length > 1 && !STOP[w]; }); }
  function tokens(q) { return words(q).map(stem); }
  // Long words match as a prefix (pray-er, forgiv-eness); short ones only with plain endings,
  // so "fast" finds fasting but not "faster".
  function matcher(word) {
    var st = stem(word);
    if (st.length >= 5) return function (f) { return !!f && (' ' + f).indexOf(' ' + st) > -1; };
    // "fasting" shouldn't match a bare "fast"; "fast" itself still matches fasting/fasted.
    var bareOk = st === word || !/ing$/.test(word);
    var re = new RegExp('(^| )' + st + (bareOk ? '(s|es|ed|ing|ings)?' : '(s|es|ed|ing|ings)') + '( |$)');
    return function (f) { return !!f && re.test(f); };
  }

  // Everyday words men type, pointed at the site's topics. Search only: Google wording is untouched.
  var RELATED = {
    porn: 'temptation lust', pornography: 'temptation lust', sex: 'temptation lust', sexual: 'temptation lust',
    addiction: 'temptation', addicted: 'temptation', drinking: 'temptation', alcohol: 'temptation',
    depression: 'trials suffering', depressed: 'trials suffering', sad: 'trials', grief: 'trials suffering',
    loss: 'trials suffering', hopeless: 'trials', stress: 'anxiety burnout', stressed: 'anxiety burnout',
    worried: 'worry', panic: 'anxiety', lonely: 'isolation brotherhood', loneliness: 'isolation brotherhood',
    friends: 'brotherhood', mad: 'anger', rage: 'anger', yelling: 'anger', resentment: 'bitterness forgiv',
    dad: 'fatherhood legacy', father: 'fatherhood legacy', son: 'fatherhood legacy', sons: 'fatherhood legacy',
    kids: 'fatherhood legacy', children: 'fatherhood legacy', job: 'workplace purpose', work: 'workplace purpose',
    career: 'workplace purpose', boss: 'leadership workplace', calling: 'purpose', tired: 'burnout rest',
    phone: 'social media distraction', guilt: 'shame grace', failure: 'shame failure', ego: 'pride'
  };
  function relatedText(q) {
    return norm(q).split(' ').map(function (w) { return RELATED[w] || ''; }).join(' ').trim();
  }

  function prepare(data) {
    topics = (data.topics || []).map(function (t) {
      return { slug: t.slug, name: t.name, u: t.u, phrases: (t.phrases || []).map(norm), match: (t.match || []).map(norm) };
    });
    pages = (data.pages || []).map(function (p) {
      return { p: p, t: norm(p.t), h: norm(p.h), d: norm(p.d), k: norm(p.k), s: p.s || [] };
    });
  }

  function topicsFor(q, toks) {
    var nq = norm(q);
    return topics.filter(function (t) {
      if (norm(t.name) === nq) return true;
      var byPhrase = t.phrases.some(function (ph) { return ph && (nq.indexOf(ph) > -1 || (nq.length > 3 && ph.indexOf(nq) === 0)); });
      if (byPhrase) return true;
      return t.match.some(function (m) {
        return m.length > 2 && toks.some(function (w) {
          return w.indexOf(m) === 0 || (w.length > 3 && m.indexOf(' ') < 0 && m.indexOf(w) === 0);
        });
      });
    });
  }

  function search(q) {
    var toks = tokens(q);
    if (!toks.length) return { results: [], topics: [], direct: 0 };
    var direct = topicsFor(q, toks);
    var rel = relatedText(q);
    var found = direct.slice();
    if (rel) topicsFor(rel, tokens(rel)).forEach(function (t) { if (found.indexOf(t) < 0) found.push(t); });
    var directHubs = direct.map(function (t) { return t.u; });
    var directSlugs = direct.map(function (t) { return t.slug; });
    var tests = words(q).map(matcher);
    var directCount = 0;
    var slugs = found.map(function (t) { return t.slug; });
    var hubs = found.map(function (t) { return t.u; });
    var phrase = norm(q);
    var need = Math.ceil(toks.length / 2);
    var out = [];
    pages.forEach(function (e) {
      var score = 0, hit = 0;
      tests.forEach(function (m) {
        var s = m(e.t) ? 8 : m(e.h) ? 6 : m(e.k) ? 5 : m(e.d) ? 3 : 0;
        if (s) { hit++; score += s; }
      });
      if (toks.length > 1 && phrase.length > 4) {
        if (e.t.indexOf(phrase) > -1 || e.h.indexOf(phrase) > -1) score += 10;
        else if (e.d.indexOf(phrase) > -1) score += 5;
      }
      var topical = slugs.length && e.s.some(function (s) { return slugs.indexOf(s) > -1; });
      if (topical) score += 6;
      if (hubs.indexOf(e.p.u) > -1) score += 15;
      var isDirect = hit >= need || directHubs.indexOf(e.p.u) > -1 ||
        (directSlugs.length && e.s.some(function (s) { return directSlugs.indexOf(s) > -1; }));
      if (isDirect) directCount++;
      if (isDirect || topical || hubs.indexOf(e.p.u) > -1) out.push({ e: e.p, score: score });
    });
    out.sort(function (a, b) {
      return (b.score - a.score) || ((KIND_ORDER[a.e.y] || 9) - (KIND_ORDER[b.e.y] || 9)) || String(b.e.dt || '').localeCompare(String(a.e.dt || ''));
    });
    return { results: out.slice(0, 40).map(function (r) { return r.e; }), topics: found, direct: directCount };
  }

  function esc(s) { return String(s || '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function niceDate(d) {
    if (!d) return '';
    var x = new Date(d + 'T12:00:00');
    return isNaN(x) ? '' : x.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function chips(list, matched) {
    topicsBox.innerHTML = list.map(function (t) {
      return '<a class="sr-chip' + (matched ? ' sr-chip--match' : '') + '" href="' + esc(t.u) + '">' + esc(t.name) + '</a>';
    }).join('');
  }

  function showBrowse() {
    status.textContent = 'Or browse by topic:';
    chips(topics, false);
    list.innerHTML = '';
    miss.hidden = true; ask.hidden = true; more.hidden = true;
  }

  function render(q) {
    q = q.trim();
    lastQuery = q;
    clearTimeout(settleTimer);
    try { history.replaceState(null, '', q ? '?q=' + encodeURIComponent(q) : location.pathname); } catch (e) {}
    if (!q) { showBrowse(); return; }
    var r = search(q);
    lastCount = r.results.length; lastDirect = r.direct;
    chips(r.topics, true);
    list.innerHTML = r.results.map(function (e) {
      return '<li class="sr-item"><span class="sr-kind">' + esc(e.y) + '</span>' +
        (e.dt ? '<span class="sr-date">' + esc(niceDate(e.dt)) + '</span>' : '') +
        '<div><a class="sr-title" href="' + esc(e.u) + '">' + esc(e.t) + '</a></div>' +
        (e.d ? '<p class="sr-desc">' + esc(e.d) + '</p>' : '') + '</li>';
    }).join('');
    ask.hidden = true; askNote.textContent = '';
    if (r.results.length) {
      status.textContent = (r.direct ? '' : 'Nothing exactly on that yet. Here’s what’s closest: ') +
        r.results.length + (r.results.length === 1 ? ' result' : ' results') + (r.results.length === 40 ? ' (showing the best 40)' : '');
      miss.hidden = true; more.hidden = false;
      // Only related pages, nothing direct: Steven still hears about it, quietly.
      if (!r.direct) settleTimer = setTimeout(function () { reportRelatedOnly(q); }, 1800);
    } else {
      status.textContent = '';
      more.hidden = true;
      missQ.textContent = '“' + q + '”';
      // Wait until he stops typing (or presses Search) before telling Steven.
      settleTimer = setTimeout(function () { reportMiss(q); }, 1800);
    }
  }

  function reported() { try { return JSON.parse(sessionStorage.getItem('wrk-search-misses') || '[]'); } catch (e) { return []; } }
  function remember(q) { try { var a = reported(); a.push(norm(q)); sessionStorage.setItem('wrk-search-misses', JSON.stringify(a.slice(-50))); } catch (e) {} }

  function reportMiss(q) {
    if (q !== lastQuery || lastCount || norm(q).length < 3) return;
    miss.hidden = false;
    askLead.textContent = 'Want a note when it’s ready? Add your email (optional).';
    askWhat.placeholder = 'Anything else Steven should know? (optional)';
    ask.hidden = false;
    if (window.gtag) gtag('event', 'site_search', { results: 0 });
    if (reported().indexOf(norm(q)) > -1) return;
    remember(q);
    send({ q: q, kind: 'nothing-found' }).catch(function () {});
  }

  function reportRelatedOnly(q) {
    if (q !== lastQuery || norm(q).length < 3 || reported().indexOf(norm(q)) > -1) return;
    remember(q);
    send({ q: q, kind: 'only-related-results' }).catch(function () {});
  }

  function send(body) {
    body.from = (document.referrer && document.referrer.indexOf(location.origin) === 0) ? document.referrer.slice(location.origin.length) : '';
    body.company = $('srCompany').value;
    return fetch('/search/miss', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok || d.ok === false) throw new Error(d.error || 'Please try again.'); return d; }); });
  }

  input.addEventListener('input', function () {
    clearTimeout(typeTimer);
    typeTimer = setTimeout(function () { if (index) render(input.value); }, 150);
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!index) return;
    render(input.value);
    if (!lastCount && lastQuery) { clearTimeout(settleTimer); reportMiss(lastQuery); }
    else if (lastQuery && lastDirect === 0) { clearTimeout(settleTimer); reportRelatedOnly(lastQuery); }
    if (window.gtag && lastCount) gtag('event', 'site_search', { results: lastCount });
  });
  moreBtn.addEventListener('click', function () {
    askLead.textContent = 'Tell Steven what you were hoping to find. Add your email if you’d like a note back (optional).';
    askWhat.placeholder = 'What were you hoping to find?';
    ask.hidden = false; askNote.textContent = '';
    askWhat.focus();
  });
  askForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var email = $('srAskEmail').value.trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { askNote.textContent = 'Please check your email address, or leave it blank.'; return; }
    askBtn.disabled = true; askNote.textContent = 'Sending…';
    send({ q: lastQuery, kind: lastCount ? 'not-what-i-needed' : 'nothing-found-note', note: askWhat.value.trim(), email: email, first_name: $('srAskName').value.trim() })
      .then(function () {
        askNote.textContent = email ? 'Sent. Steven will let you know when it’s ready.' : 'Sent to Steven. Thank you.';
        askForm.reset();
      })
      .catch(function (err) { askNote.textContent = err.message; })
      .then(function () { askBtn.disabled = false; });
  });

  var params = new URLSearchParams(location.search);
  var start = params.get('q') || '';
  // Opened from Steven's own alert email: show the page, but don't send him the same search again.
  if (start && params.get('seen') === '1') remember(start);
  input.value = start;
  status.textContent = 'Loading…';
  fetch('/data/search-index.json')
    .then(function (r) { if (!r.ok) throw new Error(); return r.json(); })
    .then(function (data) {
      index = data; prepare(data);
      if (start) { render(start); if (!lastCount) { clearTimeout(settleTimer); reportMiss(start); } }
      else showBrowse();
      if (!start || window.matchMedia('(min-width: 700px)').matches) input.focus();
    })
    .catch(function () { status.textContent = 'Search is having trouble loading. Please refresh the page.'; });
})();
