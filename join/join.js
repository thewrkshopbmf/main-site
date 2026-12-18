// "Share it with a brother" box on /join and /join/welcome/.
// Buttons: phone share sheet (where supported), text message, email, copy.
(function () {
  var box = document.querySelector('[data-share-box]');
  if (!box) return;
  var msgEl = box.querySelector('[data-share-message]');
  var note = box.querySelector('[data-share-note]');
  var url = 'https://thewrkshop.com/join/';
  var message = msgEl ? msgEl.textContent.trim() : url;
  // The sent link is labeled so Analytics can count men a friend sent
  message = message.replace(url, url + '?via=friend');
  url += '?via=friend';
  var subject = 'Thought of you: TheWrkShop';

  function track(method) { if (window.gtag) gtag('event', 'share', { method: method, content_type: 'join_page' }); }
  function say(text) { if (note) note.textContent = text; }

  var nativeBtn = box.querySelector('[data-share="native"]');
  if (nativeBtn) {
    if (navigator.share) {
      nativeBtn.hidden = false;
      nativeBtn.addEventListener('click', function () {
        navigator.share({ title: 'TheWrkShop', text: message.replace(url, '').trim(), url: url })
          .then(function () { track('native'); })
          .catch(function () {});
      });
    } else {
      nativeBtn.hidden = true;
    }
  }

  var sms = box.querySelector('[data-share="sms"]');
  if (sms) {
    // iPhones use "&body=", most others "?body="; "?&body=" works on both.
    sms.href = 'sms:?&body=' + encodeURIComponent(message);
    sms.addEventListener('click', function () { track('sms'); });
  }

  var mail = box.querySelector('[data-share="email"]');
  if (mail) {
    mail.href = 'mailto:?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(message);
    mail.addEventListener('click', function () { track('email'); });
  }

  var copy = box.querySelector('[data-share="copy"]');
  if (copy) {
    copy.addEventListener('click', function () {
      var done = function () { say('Copied. Paste it into a text, email or post.'); track('copy'); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(message).then(done, function () { say('Press and hold the message above to copy it.'); });
      } else {
        say('Press and hold the message above to copy it.');
      }
    });
  }
})();
