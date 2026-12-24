// Now That He Has Come: today's reading button, and the journal (nothing written is ever sent).
(function () {
  var btn = document.getElementById('nt-today');
  if (btn) {
    var t;
    try { t = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); } catch (e) { t = ''; }
    if (t > '2026-12-26' && t <= '2026-12-31') {
      btn.href = '/now-that-he-has-come/day-' + (Number(t.slice(8)) - 25) + '/';
      btn.textContent = 'Read today’s reading (Dec ' + Number(t.slice(8)) + ')';
    }
  }

  var save = document.getElementById('nj-save');
  if (!save) return;
  var KEY = 'wrk-after-the-encounter-2026';
  var status = document.getElementById('nj-status');
  var boxes = Array.prototype.slice.call(document.querySelectorAll('.nj-field textarea'));
  function store() {
    if (!save.checked) return;
    var o = {};
    boxes.forEach(function (b) { if (b.value) o[b.id] = b.value; });
    try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { save.checked = false; status.textContent = 'This browser won’t save answers. Copy them before you leave.'; }
  }
  try {
    var old = localStorage.getItem(KEY);
    if (old) { old = JSON.parse(old); save.checked = true; boxes.forEach(function (b) { b.value = old[b.id] || ''; }); }
  } catch (e) {}
  save.addEventListener('change', function () {
    if (save.checked) { status.textContent = 'Saved on this device.'; store(); return; }
    try { localStorage.removeItem(KEY); } catch (e) {}
    status.textContent = 'Saved answers removed from this device.';
  });
  boxes.forEach(function (b) { b.addEventListener('input', store); });
  document.getElementById('nj-copy').addEventListener('click', function () {
    var day = '', out = ['After the Encounter · TheWrkShop.com'];
    boxes.forEach(function (b) {
      if (!b.value.trim()) return;
      if (b.dataset.day !== day) { day = b.dataset.day; out.push('', day); }
      out.push(b.dataset.q, b.value.trim());
    });
    if (!day) { status.textContent = 'Write something first, then copy it.'; return; }
    var fail = function () { status.textContent = 'Couldn’t copy. Select your words and copy them by hand.'; };
    if (!navigator.clipboard) { fail(); return; }
    navigator.clipboard.writeText(out.join('\n')).then(function () { status.textContent = 'Copied. Paste it wherever you keep notes.'; }, fail);
  });
})();
