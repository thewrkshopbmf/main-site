/* His private answers page: his room ratings next to the answers of the people he invited. */
(function () {
  'use strict';
  var ROOMS = window.TWS_ROOMS || [];
  var SCALE = window.TWS_ROOM_SCALE || [];
  var RELS = {}; (window.TWS_ROOM_RELATIONSHIPS || []).forEach(function (r) { RELS[r[0]] = r[1].replace(/^His /, 'Your ').replace(/^A /, 'A '); });
  var app = document.getElementById('erResults');
  var key = new URLSearchParams(location.search).get('k') || '';

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function who(r) { var rel = RELS[r.relationship] || 'Someone'; return r.name ? r.name + ' (' + rel.toLowerCase() + ')' : rel; }
  function avg(a) { return a.reduce(function (x, y) { return x + y; }, 0) / a.length; }
  function fmt(n) { return (Math.round(n * 10) / 10).toString(); }
  function him(t) { return window.TWS_roomText(t, 'you'); }
  function tapsOf(obj, id) { return (obj && obj[id]) || null; }
  function countLabel(room, taps, fallback) {
    if (!taps) return fallback ? SCALE[fallback - 1] : '';
    if (taps.indexOf('none') !== -1) return 'None fit';
    var d = 0, b = 0;
    room.items.forEach(function (it) { if (taps.indexOf(it.id) !== -1) { if (it.side === 'best') b++; else d++; } });
    return (d ? d + ' drift' : '') + (d && b ? ' · ' : '') + (b ? b + ' best' : '');
  }
  // Statements others tapped about him in this room that he didn't tap himself.
  function theyNoticed(room, mineTaps, responses) {
    var mine = mineTaps || [];
    var found = { drift: [], best: [] };
    room.items.forEach(function (it) {
      if (mine.indexOf(it.id) !== -1) return;
      var by = responses.filter(function (x) { var t = tapsOf(x.taps, room.id); return t && t.indexOf(it.id) !== -1; }).map(who);
      if (by.length) found[it.side].push({ t: him(it.t), by: by });
    });
    var out = '';
    if (found.drift.length) out += '<div class="er-theytapped"><b>They noticed (you didn’t tap):</b><ul>' + found.drift.map(function (x) { return '<li>' + esc(x.t) + ' <span class="pt-small">— ' + esc(x.by.join(', ')) + '</span></li>'; }).join('') + '</ul></div>';
    if (found.best.length) out += '<div class="er-theytapped is-best"><b>They see in you (you didn’t tap):</b><ul>' + found.best.map(function (x) { return '<li>' + esc(x.t) + ' <span class="pt-small">— ' + esc(x.by.join(', ')) + '</span></li>'; }).join('') + '</ul></div>';
    return out;
  }

  function bar(v) { return '<div class="pt-bar" role="img" aria-label="' + fmt(v) + ' out of 5"><div style="width:' + (v / 5 * 100) + '%"></div></div>'; }

  function shareBlock(url, name) {
    var msg = name + ' here. I took the Every Room Check, about being the same man in every room. Would you rate me honestly in the rooms you see? It takes 2 minutes and your answers come only to me: ' + url;
    return '<div class="er-ask"><h3 class="pt-h3">Ask someone else</h3><p>Your wife, your kids, a friend or a coworker. Same link for everyone.</p><p class="er-linkbox">' + esc(url) + '</p>' +
      '<div class="pt-actions"><a class="pt-btn pt-btn--ember" href="sms:?&body=' + encodeURIComponent(msg) + '">Text it</a>' +
      '<a class="pt-btn pt-btn--ghost" href="mailto:?subject=' + encodeURIComponent('Would you answer this honestly for me?') + '&body=' + encodeURIComponent(msg) + '">Email it</a></div></div>';
  }

  function render(d) {
    document.getElementById('erTitle').textContent = d.first_name + ', here’s how they see you.';
    var rs = d.responses || [];
    var rows = ROOMS.map(function (r) {
      var mine = d.self && d.self[r.id];
      var theirs = rs.filter(function (x) { return x.ratings && x.ratings[r.id]; });
      var them = theirs.length ? avg(theirs.map(function (x) { return x.ratings[r.id]; })) : null;
      return { r: r, mine: mine, them: them, theirs: theirs };
    });

    var html = '';
    if (!rs.length) {
      document.getElementById('erLead').textContent = 'No one has answered yet. When they do, their answers will show up here next to yours.';
      html += '<p>Send your invite link to your wife, your kids or a friend. Come back to this page (bookmark it) to see their answers.</p>';
    } else {
      document.getElementById('erLead').textContent = rs.length + (rs.length === 1 ? ' person has' : ' people have') + ' answered. Before you read on, take a moment and pray: “Search me, God, and know my heart.” Then receive it. Don’t defend it.';
      var cmp = rows.filter(function (x) { return x.them != null && x.mine; });
      var blind = cmp.slice().sort(function (a, b) { return (b.mine - b.them) - (a.mine - a.them); })[0];
      var more = cmp.slice().sort(function (a, b) { return (b.them - b.mine) - (a.them - a.mine); })[0];
      if (blind && blind.mine - blind.them >= 1) {
        html += '<div class="er-insight is-warm"><p><strong>Your biggest blind spot: ' + esc(blind.r.name.toLowerCase()) + '.</strong> What you tapped here leans further toward the best side than what they tapped. Look at what they noticed below. Then ask them about it, and just listen.</p><p class="pt-small">' + esc(blind.r.verse) + ' ' + esc(blind.r.ref) + '</p></div>';
      }
      if (more && more.them - more.mine >= 1) {
        html += '<div class="er-insight"><p><strong>They see more in you than you do: ' + esc(more.r.name.toLowerCase()) + '.</strong> They tapped more of the best side here than you did. Receive that too. God may be growing something you haven’t noticed yet.</p></div>';
      }
      if (!(blind && blind.mine - blind.them >= 1) && !(more && more.them - more.mine >= 1)) {
        html += '<div class="er-insight"><p><strong>You and they see you about the same.</strong> That’s rare. Thank God for it, and don’t coast. “So, if you think you are standing firm, be careful that you don’t fall!” 1 Corinthians 10:12 (NIV)</p></div>';
      }
    }

    html += '<h2 class="pt-h2" style="margin-top:1.5rem;">Room by room</h2><p class="pt-muted"><span style="color:var(--ember);font-weight:700;">Green</span> is you. <span style="color:#b47737;font-weight:700;">Bronze</span> is the average of everyone who sees you in that room.</p>';
    html += rows.map(function (x) {
      var s = '<div class="er-room"><h3 class="pt-h3">' + esc(x.r.name) + '</h3><div class="er-cmp">';
      if (x.mine) s += '<div class="er-cmp-row"><span>You</span>' + bar(x.mine) + '<span>' + esc(countLabel(x.r, tapsOf(d.self_taps, x.r.id), x.mine)) + '</span></div>';
      if (x.r.selfOnly) s += '<p class="pt-muted" style="margin:.4rem 0 0;">Only you can see this room. Others weren’t asked about it.</p>';
      else if (x.them != null) {
        s += '<div class="er-cmp-row is-them"><span>Them</span>' + bar(x.them) + '<span>' + fmt(x.them) + ' of 5 · ' + x.theirs.length + (x.theirs.length === 1 ? ' answer' : ' answers') + '</span></div>';
        s += '<div class="er-chips">' + x.theirs.map(function (t) { return '<span>' + esc(who(t)) + ': ' + esc(countLabel(x.r, tapsOf(t.taps, x.r.id), t.ratings[x.r.id])) + '</span>'; }).join('') + '</div>';
        s += theyNoticed(x.r, tapsOf(d.self_taps, x.r.id), x.theirs);
      } else if (rs.length) s += '<p class="pt-muted" style="margin:.4rem 0 0;">No one who answered sees you here.</p>';
      return s + '</div></div>';
    }).join('');

    var notes = rs.filter(function (x) { return x.note; });
    if (notes.length) {
      html += '<h2 class="pt-h2" style="margin-top:1.5rem;">What they want you to know</h2><div class="er-notes">' +
        notes.map(function (x) { return '<blockquote>' + esc(x.note) + '<cite>— ' + esc(who(x)) + '</cite></blockquote>'; }).join('') + '</div>';
    }
    if (rs.length) {
      html += '<div class="pt-callout"><p><strong>One step this week</strong></p><p>Thank each person who answered. Then ask one of them: “What would it look like for me to close the gap here?” Don’t explain. Just listen.</p></div>' +
        '<div class="pt-callout"><p><strong>Don’t do this alone.</strong> Closing the gap happens with other men who see all of you. <a href="/get-known.html">Find an online group →</a></p></div>';
    }
    html += shareBlock(d.invite_url, d.first_name);
    html += '<p class="pt-muted" style="margin-top:1rem;">This page is private to you. Anyone with this exact link can open it, so don’t share it. Bookmark it to come back.</p>';
    app.innerHTML = html;
  }

  if (!/^[a-f0-9]{48}$/.test(key)) { app.innerHTML = '<p>This link is incomplete. Use the full link from your email or from the page where you created your invite.</p>'; return; }
  fetch('/every-room/results?k=' + encodeURIComponent(key)).then(function (r) { return r.json(); }).then(function (d) {
    if (!d.ok) { app.innerHTML = '<p>' + esc(d.error || 'We couldn’t find these answers.') + '</p>'; return; }
    render(d);
  }).catch(function () { app.innerHTML = '<p>We couldn’t load your answers. Check your connection and try again.</p>'; });
})();
