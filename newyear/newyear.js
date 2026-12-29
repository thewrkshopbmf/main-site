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
    // When a film ends it simply rests on its last frame, the invitation to pray.
  });
})();
