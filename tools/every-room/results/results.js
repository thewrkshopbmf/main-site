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
        html += '<div class="er-insight is-warm"><p><strong>Your biggest blind spot: ' + esc(blind.r.name.toLowerCase()) + '.</strong> You rated yourself ' + esc(SCALE[blind.mine - 1].toLowerCase()) + '. They see it closer to ' + esc(SCALE[Math.round(blind.them) - 1].toLowerCase()) + '. Ask them what they see there, and just listen.</p><p class="pt-small">' + esc(blind.r.verse) + ' ' + esc(blind.r.ref) + '</p></div>';
      }
      if (more && more.them - more.mine >= 1) {
        html += '<div class="er-insight"><p><strong>They see more in you than you do: ' + esc(more.r.name.toLowerCase()) + '.</strong> You rated yourself lower here than they did. Receive that too. God may be growing something you haven’t noticed yet.</p></div>';
      }
      if (!(blind && blind.mine - blind.them >= 1) && !(more && more.them - more.mine >= 1)) {
        html += '<div class="er-insight"><p><strong>You and they see you about the same.</strong> That’s rare. Thank God for it, and don’t coast. “So, if you think you are standing firm, be careful that you don’t fall!” 1 Corinthians 10:12 (NIV)</p></div>';
      }
    }

    html += '<h2 class="pt-h2" style="margin-top:1.5rem;">Room by room</h2><p class="pt-muted"><span style="color:var(--ember);font-weight:700;">Green</span> is you. <span style="color:#b47737;font-weight:700;">Bronze</span> is the average of everyone who sees you in that room.</p>';
    html += rows.map(function (x) {
      var s = '<div class="er-room"><h3 class="pt-h3">' + esc(x.r.name) + '</h3><div class="er-cmp">';
      if (x.mine) s += '<div class="er-cmp-row"><span>You</span>' + bar(x.mine) + '<span>' + esc(SCALE[x.mine - 1]) + '</span></div>';
      if (x.r.selfOnly) s += '<p class="pt-muted" style="margin:.4rem 0 0;">Only you can see this room. Others weren’t asked about it.</p>';
      else if (x.them != null) {
        s += '<div class="er-cmp-row is-them"><span>Them</span>' + bar(x.them) + '<span>' + fmt(x.them) + ' of 5 · ' + x.theirs.length + (x.theirs.length === 1 ? ' answer' : ' answers') + '</span></div>';
        s += '<div class="er-chips">' + x.theirs.map(function (t) { return '<span>' + esc(who(t)) + ': ' + esc(SCALE[t.ratings[x.r.id] - 1]) + '</span>'; }).join('') + '</div>';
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
