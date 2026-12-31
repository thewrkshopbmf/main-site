/* The Authority Snapshot (Who Is on the Throne?, Day 7 and Day 31).
   The fields are the ones S's two practices name. Day 7: one actual incident, your explanation, what remains unknown,
   Scripture, one trustworthy observation. Day 31: one observed change, one unresolved area, one 30-day practice,
   a Scripture anchor, a support person or community, a restart plan.
   Everything stays in this browser (localStorage) so a man can come back on Day 31. Nothing is sent to a server.
   Google Analytics receives start/finish counts only, never what was written. */
(function () {
  'use strict';
  var KEY = 'tws.authoritysnapshot.v1', MAX = 2000;
  var app = document.getElementById('asApp');
  if (!app) return;

  var PARTS = {
    first: { day: 'Day 7', name: 'Take the snapshot', fields: [
      ['incident', 'What happened?', 'One actual incident from the past week or two. Just the facts: who was there, what was said, what you did.'],
      ['explanation', 'How do you explain it?', 'The reason you gave, out loud or in your own head.'],
      ['unknown', 'What remains unknown?', 'What you can’t see yet about yourself, about them or about why it went that way.'],
      ['scripture', 'What does Psalm 19 bring to light?', 'Read Psalm 19:7–14 slowly. Ask God to show you what He wants you to see. If nothing comes, write that.', true],
      ['person', 'Who could you ask?', 'One trustworthy person who would tell you what they saw, if that’s appropriate here.', true]
    ] },
    back: { day: 'Day 31', name: 'Look back', fields: [
      ['change', 'One change you’ve observed', 'Something small and real. A response that has become a little different.'],
      ['unresolved', 'One area that’s unresolved', 'You don’t have to fix it today. Name it honestly.'],
      ['practice', 'One practice for the next 30 days', 'Small enough to keep on a hard day.'],
      ['anchor', 'Your Scripture anchor', 'One passage you’ll come back to.'],
      ['support', 'Who will walk with you?', 'A person or a community, by name.'],
      ['restart', 'Your restart plan', 'When you miss a day or fall back into the old pattern, what is the next faithful step?']
    ] }
  };
  var NEED = { first: ['incident', 'explanation', 'unknown'], back: ['change', 'unresolved', 'practice'] };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function track(name) { try { if (window.gtag) window.gtag('event', name); } catch (e) {} }
  function fresh() { return { v: {}, date: {}, sent: {} }; }
  var canSave = true, st = null;
  try { st = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { canSave = false; }
  if (!st || typeof st !== 'object' || !st.v || !st.date || !st.sent) st = fresh();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); canSave = true; } catch (e) { canSave = false; } }
  function val(k) { return String(st.v[k] || '').trim(); }
  function has(part) { return PARTS[part].fields.some(function (f) { return val(f[0]); }); }
  function today() { return new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }); }

  /* #day-31 opens the second part; otherwise it opens by itself once the snapshot is two weeks old */
  var part = location.hash === '#day-31' ? 'back' : 'first';
  if (part === 'first' && location.hash !== '#day-7' && has('first') && (has('back') || (st.started && Date.now() - st.started > 14 * 864e5))) part = 'back';

  function field(f) {
    return '<div class="pt-field as-field"><label for="as-' + f[0] + '">' + esc(f[1]) + (f[3] ? ' <span class="as-opt">(optional)</span>' : '') + '</label>' +
      '<p class="as-hint" id="as-' + f[0] + '-h">' + esc(f[2]).replace('Psalm 19:7–14', '<a href="https://www.biblegateway.com/passage/?search=Psalm+19%3A7-14&amp;version=NIV" target="_blank" rel="noopener">Psalm 19:7–14</a>') + '</p>' +
      '<textarea id="as-' + f[0] + '" data-field="' + f[0] + '" maxlength="' + MAX + '" aria-describedby="as-' + f[0] + '-h">' + esc(st.v[f[0]]) + '</textarea></div>';
  }
  function written(p) {
    return PARTS[p].fields.filter(function (f) { return val(f[0]); }).map(function (f) {
      return '<span class="pt-label">' + esc(f[1]) + '</span><p>' + esc(val(f[0])) + '</p>';
    }).join('');
  }
  function tabs() {
    return '<div class="as-tabs" role="group" aria-label="Choose a part">' + ['first', 'back'].map(function (p) {
      return '<button type="button" data-a="tab" data-p="' + p + '" aria-pressed="' + (p === part) + '"><span>' + PARTS[p].day + '</span>' + PARTS[p].name + '</button>';
    }).join('') + '</div>';
  }
  function printable() {
    return '<div class="as-print">' + ['first', 'back'].map(function (p) {
      return has(p) ? '<h2 class="pt-h3">' + PARTS[p].day + (st.date[p] ? ' · ' + esc(st.date[p]) : '') + '</h2>' + written(p) : '';
    }).join('') + '</div>';
  }

  function render(focus) {
    var html = '<div class="as-screen">' + tabs();
    if (part === 'first') {
      html += '<h2 class="pt-h2">One incident. Not your whole life.</h2>' +
        '<p>Pick something ordinary. A conversation, a decision, a reaction that felt like “just the way I am.” Write what you know, and be honest about what you don’t.</p>' +
        '<div class="pt-callout"><p>You don’t have to find a fault. If you can’t identify one, don’t invent one. Leave it open before God.</p></div>';
    } else {
      html += '<h2 class="pt-h2">Look back without grading yourself.</h2>' +
        (has('first')
          ? '<p>This is what you wrote' + (st.date.first ? ' on ' + esc(st.date.first) : '') + '. Read it slowly before you write anything new.</p><div class="as-back">' + written('first') + '</div>'
          : '<p>There’s no Day 7 snapshot saved in this browser. If you wrote it on another device or on paper, have it in front of you. If you didn’t write one, start with what you remember.</p>');
    }
    html += PARTS[part].fields.map(field).join('') +
      '<p class="pt-feedback" id="asFb" role="status">' + (canSave ? 'Saved in this browser as you type.' : 'This browser isn’t saving. Copy or print before you leave.') + '</p>' +
      '<div class="pt-actions">' +
        '<button type="button" class="pt-btn pt-btn--ember" data-a="done">' + (part === 'first' ? 'I’m finished for today' : 'I’m ready for tomorrow') + '</button>' +
        '<button type="button" class="pt-btn pt-btn--ghost" data-a="copy">Copy</button>' +
        '<button type="button" class="pt-btn pt-btn--ghost" data-a="print">Print / save as PDF</button>' +
        '<button type="button" class="pt-btn pt-btn--ghost as-erase" data-a="erase">Erase</button>' +
      '</div><div id="asEnd" tabindex="-1"></div></div>' + printable();
    app.innerHTML = html;
    if (focus) { var h = app.querySelector('h2'); h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); app.scrollIntoView({ block: 'start' }); }
  }
  function say(m) { var f = document.getElementById('asFb'); if (f) f.textContent = m; }

  function text() {
    var out = ['THE AUTHORITY SNAPSHOT', 'Who Is on the Throne? · TheWrkShop', ''];
    ['first', 'back'].forEach(function (p) {
      if (!has(p)) return;
      out.push((PARTS[p].day + ' · ' + PARTS[p].name).toUpperCase() + (st.date[p] ? ' · ' + st.date[p] : ''));
      PARTS[p].fields.forEach(function (f) { if (val(f[0])) out.push(f[1], val(f[0]), ''); });
    });
    return out.join('\n').trim();
  }
  function copy() {
    function fallback() {
      var t = document.createElement('textarea'), ok = false;
      t.value = text(); t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select();
      try { ok = document.execCommand('copy'); } catch (e) {}
      t.remove(); say(ok ? 'Copied.' : 'Copy isn’t available in this browser. Use Print / save as PDF instead.');
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text()).then(function () { say('Copied.'); }, fallback);
    else fallback();
  }
  function finish() {
    var missing = NEED[part].filter(function (k) { return !val(k); });
    var end = document.getElementById('asEnd');
    if (!has(part)) { say('Nothing is written yet. One honest sentence is enough to start.'); return; }
    if (!st.sent[part]) { st.sent[part] = 1; save(); track(part === 'first' ? 'authority_snapshot_finish' : 'authority_snapshot_return_finish'); }
    end.innerHTML = '<div class="pt-callout"><p><strong>' + (part === 'first' ? 'That’s your snapshot.' : 'Begin tomorrow without grading yourself.') + '</strong></p>' +
      (part === 'first'
        ? '<p>' + (missing.length ? 'You left something blank. That’s fine. You can come back to it. ' : '') + (canSave ? 'It’s saved in this browser. Come back to it on Day 31.' : 'This browser isn’t saving, so copy or print it now.') + '</p><p><em>Familiarity with myself is not the same as understanding what governs me.</em></p><p><a href="/who-is-on-the-throne/day-7/">Back to Day 7</a></p>'
        : '<p><em>The Shepherd who calls me to follow Him is the Shepherd who knows and holds me.</em></p><p><a href="/who-is-on-the-throne/day-31/">Back to Day 31</a> · <a href="/get-known.html">Find men to walk with</a></p>') + '</div>';
    end.focus({ preventScroll: true }); end.scrollIntoView({ block: 'nearest' });
  }

  var armed = 0;
  app.addEventListener('click', function (e) {
    var b = e.target.closest('[data-a]');
    if (!b) return;
    var a = b.getAttribute('data-a');
    if (a !== 'erase' && armed) { armed = 0; var x = app.querySelector('[data-a="erase"]'); if (x) x.textContent = 'Erase'; }
    if (a === 'tab') { part = b.getAttribute('data-p'); render(true); }
    else if (a === 'done') finish();
    else if (a === 'copy') { if (has('first') || has('back')) copy(); else say('Nothing is written yet.'); }
    else if (a === 'print') window.print();
    else if (a === 'erase') {
      if (!armed) { armed = 1; b.textContent = 'Tap again to erase everything'; say('This erases Day 7 and Day 31 from this browser. It can’t be undone.'); }
      else { armed = 0; st = fresh(); try { localStorage.removeItem(KEY); } catch (err) {} part = 'first'; render(true); say('Erased from this browser.'); }
    }
  });
  app.addEventListener('input', function (e) {
    var k = e.target.getAttribute('data-field');
    if (!k) return;
    if (!st.started) { st.started = Date.now(); track('authority_snapshot_start'); }
    st.v[k] = e.target.value.slice(0, MAX);
    if (!st.date[part]) st.date[part] = today();
    save();
    say(canSave ? 'Saved in this browser as you type.' : 'This browser isn’t saving. Copy or print before you leave.');
    var p = app.querySelector('.as-print'); if (p) p.outerHTML = printable();
  });
  render(false);
})();
