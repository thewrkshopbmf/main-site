/* /newyear/ : one tap starts a film with its sound. Nothing autoplays, loops or leads into the next film.
   Without this script the browser's own video controls still work. */
(function () {
  'use strict';
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var videos = [].slice.call(document.querySelectorAll('.ny-frame video'));

  videos.forEach(function (video) {
    var frame = video.parentNode;
    var button = frame.querySelector('.ny-play');
    video.controls = false;
    button.hidden = false;

    function reveal() { button.hidden = true; video.controls = true; }

    button.addEventListener('click', function () {
      video.muted = false;
      video.volume = 1;
      reveal();
      var started = video.play();
      video.focus({ preventScroll: true });
      frame.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
      // If the browser refuses, its own controls are already showing.
      if (started && started.catch) started.catch(function () {});
    });

    video.addEventListener('play', function () {
      reveal();
      videos.forEach(function (other) { if (other !== video) other.pause(); });
    });
    // Analytics: one start and one finish per visit, e.g. same_throne_start / same_throne_finish.
    // Nothing is sent unless site-safety.js has allowed Analytics to load.
    function count(step) {
      if (typeof window.gtag === 'function') window.gtag('event', video.getAttribute('data-count') + '_' + step);
    }
    video.addEventListener('play', function () { count('start'); }, { once: true });
    video.addEventListener('ended', function () { count('finish'); }, { once: true });
    // When a film ends it simply rests on its last frame, the invitation to pray.
  });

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
