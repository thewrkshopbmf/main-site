/* /newyear/ : the film starts by itself without sound (browsers block sound until someone taps).
   "Tap for sound" starts it again from the beginning with the voice. It never loops.
   Without this script the browser's own video controls still work. */
(function () {
  'use strict';
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var video = document.querySelector('.ny-frame video');
  var frame = video.parentNode;
  var bar = frame.querySelector('.ny-bar');
  var buttons = {};
  [].forEach.call(bar.querySelectorAll('button'), function (b) { buttons[b.getAttribute('data-do')] = b; });
  var label = buttons.sound.querySelector('span');
  var heard = false;      // has the film been started with sound yet?
  var away = false;       // paused only because it was scrolled out of view

  function play() { var p = video.play(); if (p && p.catch) p.catch(draw); }
  function draw() {
    frame.classList.toggle('is-muted', video.muted);
    frame.classList.toggle('is-paused', video.paused);
    buttons.play.setAttribute('aria-label', video.paused ? 'Play' : 'Pause');
    label.textContent = !video.muted ? 'Turn sound off' : heard ? 'Sound on' : 'Tap for sound';
  }
  function sound() {
    if (video.muted && !heard) { heard = true; video.currentTime = 0; count('sound'); video.muted = false; video.volume = 1; play(); }
    else video.muted = !video.muted;
    draw();
  }
  function toggle() { if (video.paused) play(); else video.pause(); }

  buttons.play.addEventListener('click', toggle);
  buttons.sound.addEventListener('click', sound);
  buttons.restart.addEventListener('click', function () { video.currentTime = 0; play(); });
  // The first tap anywhere on the film turns the sound on; after that a tap pauses and plays.
  video.addEventListener('click', function () { if (video.muted && !heard) sound(); else toggle(); });
  ['play', 'pause', 'ended', 'volumechange'].forEach(function (e) { video.addEventListener(e, draw); });

  // Analytics: start, sound, 25, 50, 75 and finish, once per visit. Nothing is sent unless site-safety.js has allowed it.
  var sent = {};
  function count(step) {
    if (sent[step]) return;
    sent[step] = true;
    if (typeof window.gtag === 'function') window.gtag('event', video.getAttribute('data-count') + '_' + step);
  }
  video.addEventListener('play', function () { count('start'); });
  video.addEventListener('ended', function () { count('finish'); });
  // How far people get: same_throne_25, _50 and _75, as the film passes each point.
  video.addEventListener('timeupdate', function () {
    if (!video.duration || video.seeking) return;
    var done = video.currentTime / video.duration * 100;
    [25, 50, 75].forEach(function (mark) { if (done >= mark) count(String(mark)); });
  });

  // When the film ends it rests on the invitation to pray. After a few quiet seconds the page glides
  // slowly down to the prayer line and the January series. Any touch, key or scroll leaves the page alone.
  var glided = false;
  video.addEventListener('ended', function () {
    if (glided || calm || document.hidden) return;
    var start = window.pageYOffset;
    var signs = ['pointerdown', 'touchstart', 'wheel', 'keydown'];
    var timer, raf;
    function stop() {
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      signs.forEach(function (e) { window.removeEventListener(e, stop); });
    }
    signs.forEach(function (e) { window.addEventListener(e, stop, { passive: true }); });
    timer = setTimeout(function () {
      var far = document.getElementById('next').getBoundingClientRect().top;
      // Already scrolled on, or moved since the film ended: nothing to do.
      if (far < 80 || Math.abs(window.pageYOffset - start) > 20) return stop();
      glided = true;
      var began = null, took = 3800;
      raf = requestAnimationFrame(function step(now) {
        if (began === null) began = now;
        var t = Math.min(1, (now - began) / took);
        var eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        window.scrollTo({ top: start + far * eased, behavior: 'instant' });
        if (t < 1) raf = requestAnimationFrame(step); else stop();
      });
    }, 4000);
  });

  // Scrolling away pauses the film; coming back picks it up again.
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (seen) {
      var visible = seen[0].isIntersecting;
      if (!visible && !video.paused) { away = true; video.pause(); }
      else if (visible && away) { away = false; play(); }
    }, { threshold: 0.15 }).observe(frame);
  }

  video.controls = false;
  video.muted = true;
  bar.hidden = false;
  draw();
  if (!calm) play();

  // "Send this to one person": the phone's own share sheet, or copy the link on a computer. The plain link opens a text.
  var send = document.querySelector('.ny-send a');
  var note = document.querySelector('.ny-send span');
  var link = 'https://thewrkshop.com/newyear/?via=friend';
  var words = 'Before you decide what you want from 2027, take a moment with this.';
  send.addEventListener('click', function (e) {
    if (navigator.share) {
      e.preventDefault();
      navigator.share({ text: words, url: link }).catch(function () {});
    } else if (navigator.clipboard && !/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)) {
      e.preventDefault();
      navigator.clipboard.writeText(words + ' ' + link).then(
        function () { note.textContent = 'Copied. Paste it into a message.'; },
        function () { note.textContent = link; });
    }
  });
})();
