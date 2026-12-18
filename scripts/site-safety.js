/* TheWrkShop site safety: one small script on every page. It does three things.
 *
 * 1. Analytics consent. Visitors whose device is set to a time zone outside the United States are
 *    asked before Google Analytics loads (Europe, the UK, Brazil, Quebec, South Korea and others
 *    require it, and more countries keep adding similar laws). US visitors get Analytics as before.
 *    Anyone can change their choice from the Privacy page (it calls window.wrkCookieSettings()).
 *
 * 2. Bot check on forms that send email. Before a sign-up or form is sent, Cloudflare Turnstile
 *    (free, almost always invisible) confirms a person is there, and its one-time token rides
 *    along in the form's JSON as `turnstile_token`. netlify/shared/human-check.js checks it.
 *    The forms themselves don't need to know: their fetch() calls are handled here.
 *
 * 3. Source labels. A short ?via=name on any link (thewrkshop.com/join/?via=substack) tells Analytics
 *    where the visit came from. Share buttons add it with window.wrkVia(url, name).
 *
 * This replaces the old googletagmanager <script async> tag; each page's inline gtag('config')
 * line stays and simply waits until Analytics is allowed to load.
 */
(function () {
  'use strict';

  /* ---------- 1. Analytics consent ---------- */
  var GA_ID = 'G-N48478JV2Z';
  var CONSENT_KEY = 'wrk-analytics-consent'; // 'yes' | 'no'
  // US time zones (all 50 states, plus Puerto Rico and the other US territories).
  var US_ZONE = /^(America\/(New_York|Chicago|Denver|Phoenix|Los_Angeles|Anchorage|Juneau|Sitka|Metlakatla|Yakutat|Nome|Adak|Boise|Detroit|Menominee|Indiana\/.+|Kentucky\/.+|North_Dakota\/.+|Puerto_Rico|St_Thomas)|Pacific\/(Honolulu|Guam|Saipan|Pago_Pago)|US\/.+)$/;

  function askFirst() {
    var tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return true; }
    if (!tz) return true; // can't tell: ask, to be safe
    return !US_ZONE.test(tz);
  }
  function getChoice() { try { return localStorage.getItem(CONSENT_KEY); } catch (e) { return null; } }
  function setChoice(v) { try { localStorage.setItem(CONSENT_KEY, v); } catch (e) {} }

  /* ---------- Source labels (?via=name) ---------- */
  var SOCIAL = /^(facebook|instagram|linkedin|x|youtube|tiktok|threads|pinterest)$/;
  // Adds ?via=name to one of our own links (before any #section). Other links come back unchanged.
  window.wrkVia = function (url, name) {
    var m = /^(https:\/\/(?:www\.)?thewrkshop\.com(?:\/[^?#]*)?)(#.*)?$/.exec(String(url || ''));
    return m ? m[1] + '?via=' + name + (m[2] || '') : url;
  };
  // If this page was opened from a labeled link, hand Analytics the same address with the standard
  // campaign tags. Runs before Analytics loads, so it is in place for the first page view.
  function labelVisit() {
    var m = /[?&]via=([a-z0-9-]{1,40})(?:&|$)/i.exec(location.search);
    if (/[?&]utm_source=/.test(location.search)) return;
    // /today/ is only linked from the morning text, so an unlabeled direct visit there came from it.
    var fromText = !m && /^\/today(\/\d\d-\d\d)?\/?$/.test(location.pathname) && !document.referrer;
    if (!m && !fromText) return;
    var via = m ? m[1].toLowerCase() : 'text';
    var medium = SOCIAL.test(via) ? 'social' : via === 'text' ? 'sms' : 'referral';
    var tags = 'utm_source=' + via + '&utm_medium=' + medium + '&utm_campaign=' + via;
    var where = location.origin + location.pathname + (m ? location.search.replace(/([?&])via=[^&]*/i, '$1' + tags) : (location.search ? location.search + '&' : '?') + tags);
    var dl = window.dataLayer = window.dataLayer || [];
    (function () { dl.splice(dl.length ? 1 : 0, 0, arguments); })('set', 'page_location', where);
  }

  var gaLoaded = false;
  function loadAnalytics() {
    if (gaLoaded) return;
    gaLoaded = true;
    try { labelVisit(); } catch (e) {}
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
  }
  function clearAnalyticsCookies() {
    var host = location.hostname;
    var domains = ['', host, '.' + host, '.' + host.split('.').slice(-2).join('.')];
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (name.indexOf('_ga') !== 0) return;
      domains.forEach(function (d) {
        document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + (d ? '; domain=' + d : '');
      });
    });
  }

  function whenReady(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  var banner = null;
  function showBanner() {
    if (banner) { banner.hidden = false; return; }
    var css = document.createElement('style');
    css.textContent =
      '.wrk-consent{position:fixed;left:12px;right:12px;bottom:12px;z-index:2147483000;max-width:560px;margin:0 auto;' +
      'background:#fffefa;color:#243d37;border:1px solid #dedfd6;border-radius:10px;box-shadow:0 8px 28px rgba(36,61,55,.18);' +
      'padding:16px 18px;font:15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}' +
      '.wrk-consent p{margin:0 0 12px}.wrk-consent a{color:#243d37}' +
      '.wrk-consent__row{display:flex;gap:10px;flex-wrap:wrap}' +
      '.wrk-consent button{font:inherit;font-weight:600;border-radius:6px;padding:9px 16px;cursor:pointer;border:1px solid #243d37}' +
      '.wrk-consent__yes{background:#243d37;color:#fffefa}.wrk-consent__no{background:transparent;color:#243d37}' +
      '@media print{.wrk-consent{display:none}}';
    document.head.appendChild(css);

    banner = document.createElement('div');
    banner.className = 'wrk-consent';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Cookie choice');
    banner.innerHTML =
      '<p>May we use Google Analytics cookies to see which pages and tools are helping men most? ' +
      'Nothing is sold or used for ads. <a href="/privacy/">Privacy</a></p>' +
      '<div class="wrk-consent__row">' +
      '<button type="button" class="wrk-consent__yes">Yes, that’s fine</button>' +
      '<button type="button" class="wrk-consent__no">No thanks</button></div>';
    banner.querySelector('.wrk-consent__yes').addEventListener('click', function () {
      setChoice('yes'); banner.hidden = true; loadAnalytics();
    });
    banner.querySelector('.wrk-consent__no').addEventListener('click', function () {
      var hadAnalytics = gaLoaded;
      setChoice('no'); banner.hidden = true; clearAnalyticsCookies();
      if (hadAnalytics) location.reload(); // stop the copy already running on this page
    });
    document.body.appendChild(banner);
  }

  window.wrkCookieSettings = function () { whenReady(showBanner); };

  var choice = getChoice();
  if (choice === 'no') { /* respect it */ }
  else if (choice === 'yes' || !askFirst()) loadAnalytics();
  else whenReady(showBanner);

  /* ---------- 2. Bot check on forms that send email ---------- */
  var SITE_KEY = '';                          // TheWrkShop's Cloudflare Turnstile site key (public) goes here
  var TEST_KEY = '1x00000000000000000000BB';  // Cloudflare's invisible always-pass test key (staging only)
  var PROTECTED = ['/email/join', '/email/subscribe', '/email/weekend/subscribe', '/contact/send', '/groups/apply',
    '/every-room/check', '/prayer/wall/submit', '/prayer/wall/word', '/reflection/send', '/reflection/pattern-send', '/reflection/belief-send', '/reflection/surviving-send', '/search/miss'];

  var key = SITE_KEY || (location.hostname.indexOf('staging--') === 0 ? TEST_KEY : '');
  if (!key || !window.fetch || !window.Promise) return;

  var apiPromise = null;
  function loadApi() {
    if (apiPromise) return apiPromise;
    apiPromise = new Promise(function (resolve, reject) {
      if (window.turnstile) return resolve();
      var s = document.createElement('script');
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      s.async = true;
      s.onload = function () { resolve(); };
      s.onerror = function () { apiPromise = null; reject(new Error('Turnstile did not load')); };
      document.head.appendChild(s);
    });
    return apiPromise;
  }

  var box = null, widgetId = null, waiting = null;
  function freshToken() {
    return loadApi().then(function () {
      return new Promise(function (resolve) {
        var settled = false;
        var finish = function (t) { if (!settled) { settled = true; waiting = null; resolve(t || ''); } };
        waiting = finish;
        if (!box) {
          box = document.createElement('div');
          box.style.cssText = 'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:2147483001';
          document.body.appendChild(box);
        }
        if (widgetId === null) {
          widgetId = window.turnstile.render(box, {
            sitekey: key,
            appearance: 'interaction-only', // only shows itself if Cloudflare needs a click
            execution: 'execute',
            callback: function (t) { if (waiting) waiting(t); },
            'error-callback': function () { if (waiting) waiting(''); return true; },
            'expired-callback': function () {},
            'timeout-callback': function () { if (waiting) waiting(''); }
          });
        } else {
          window.turnstile.reset(widgetId);
        }
        window.turnstile.execute(widgetId);
        setTimeout(function () { finish(''); }, 60000);
      });
    }).catch(function () { return ''; });
  }

  // One token at a time (each is single-use), plus one fetched early while he's typing his email.
  var queue = Promise.resolve();
  var early = null; // { token, at }
  function inLine(job) { var p = queue.then(job); queue = p.then(null, function () {}); return p; }
  function prefetch() {
    if (early) return;
    early = { token: '', at: 0 };
    inLine(freshToken).then(function (t) { early = t ? { token: t, at: Date.now() } : null; });
  }
  function getToken() {
    return inLine(function () {
      if (early && early.token && Date.now() - early.at < 240000) { var t = early.token; early = null; return t; }
      early = null;
      return freshToken();
    });
  }

  document.addEventListener('focusin', function (e) {
    var el = e.target;
    if (el && el.tagName === 'INPUT' && (el.type === 'email' || el.type === 'tel' || /mail/i.test(el.name || ''))) prefetch();
  });

  var nativeFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    try {
      var url = typeof input === 'string' ? input : (input && input.url) || '';
      var path = new URL(url, location.href).pathname.replace(/\/+$/, '');
      var method = String((init && init.method) || 'GET').toUpperCase();
      if (method === 'POST' && PROTECTED.indexOf(path) > -1 && init && typeof init.body === 'string') {
        return getToken().then(function (token) {
          var data;
          try { data = JSON.parse(init.body); } catch (e) { return nativeFetch(input, init); }
          if (token) data.turnstile_token = token;
          var next = {};
          for (var k in init) next[k] = init[k];
          next.body = JSON.stringify(data);
          return nativeFetch(input, next);
        });
      }
    } catch (e) { /* fall through to a normal request */ }
    return nativeFetch(input, init);
  };
})();
