/* Weddnesday.org - cookie consent gate.
   Analytics (PostHog) starts only after an explicit "Accept". Nothing loads before that. */
(function () {
  'use strict';

  var KEY = 'wedd_consent';
  var PH_KEY = 'phc_shRANXNXNAHmSgf3Y3pBHWyg3X2h7C87B8xoem3rWehi';
  var choice = null;
  try { choice = window.localStorage.getItem(KEY); } catch (e) { choice = null; }

  function startAnalytics() {
    if (window.__weddPh) { return; }
    window.__weddPh = 1;
    !function (t, e) {
      var o, n, p, r;
      e.__SV || (window.posthog && window.posthog.__loaded) || (window.posthog = e, e._i = [], e.init = function (i, s, a) {
        function g(t, e) { var o = e.split('.'); 2 == o.length && (t = t[o[0]], e = e[o[1]]), t[e] = function () { t.push([e].concat(Array.prototype.slice.call(arguments, 0))); }; }
        (p = t.createElement('script')).type = 'text/javascript', p.crossOrigin = 'anonymous', p.async = !0,
          p.src = s.api_host.replace('.i.posthog.com', '-assets.i.posthog.com') + '/static/array.js',
          (r = t.getElementsByTagName('script')[0]).parentNode.insertBefore(p, r);
        var u = e;
        for (void 0 !== a ? u = e[a] = [] : a = 'posthog', u.people = u.people || [], u.toString = function (t) {
          var e = 'posthog'; 'posthog' !== a && (e += '.' + a); return t || (e += ' (stub)'), e;
        }, u.people.toString = function () { return u.toString(1) + '.people (stub)'; },
          o = ('init capture register register_once unregister opt_in_capturing opt_out_capturing identify reset get_distinct_id get_property debug').split(' '),
          n = 0; n < o.length; n++) g(u, o[n]);
        e._i.push([i, s, a]);
      }, e.__SV = 1);
    }(document, window.posthog || []);
    window.posthog.init(PH_KEY, {
      api_host: 'https://us.i.posthog.com',
      defaults: '2026-01-30',
      person_profiles: 'identified_only'
    });
  }

  function save(v) {
    try { window.localStorage.setItem(KEY, v); } catch (e) {}
  }

  function banner() {
    var css = document.createElement('style');
    css.textContent = '#wedd-cc{position:fixed;left:0;right:0;bottom:0;z-index:9999;background:#12233a;color:#f7f4ee;' +
      'font:15px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;padding:16px 20px;box-shadow:0 -6px 24px rgba(0,0,0,.18)}' +
      '#wedd-cc .in{max-width:980px;margin:0 auto;display:flex;gap:14px;align-items:center;flex-wrap:wrap;justify-content:space-between}' +
      '#wedd-cc p{margin:0;max-width:620px;font-size:14px;color:rgba(247,244,238,.92)}' +
      '#wedd-cc a{color:#f7f4ee;text-decoration:underline}' +
      '#wedd-cc .btns{display:flex;gap:10px;flex-wrap:wrap}' +
      '#wedd-cc button{font:inherit;font-size:14px;padding:9px 16px;border-radius:999px;cursor:pointer;border:1px solid #f2a08c}' +
      '#wedd-cc .yes{background:#f2a08c;color:#12233a;font-weight:600}' +
      '#wedd-cc .no{background:transparent;color:#f7f4ee}' +
      '#wedd-cc button:focus{outline:2px solid #fff;outline-offset:2px}';
    document.head.appendChild(css);

    var b = document.createElement('div');
    b.id = 'wedd-cc';
    b.setAttribute('role', 'dialog');
    b.setAttribute('aria-label', 'Cookies');
    var html = '<div class="in"><p>We use one optional cookie to count visits. It stays off unless you say yes. ' +
      '<a href="/privacy.html">Privacy</a></p><div class="btns">' +
      '<button type="button" class="yes">Accept</button>' +
      '<button type="button" class="no">Essential only</button></div></div>';
    b.innerHTML = html;
    document.body.appendChild(b);

    function done(v) {
      save(v);
      b.remove();
      if (v === 'all') { startAnalytics(); }
    }
    b.querySelector('.yes').addEventListener('click', function () { done('all'); });
    b.querySelector('.no').addEventListener('click', function () { done('none'); });
  }

  if (choice === 'all') {
    startAnalytics();
  } else if (choice !== 'none') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', banner);
    } else {
      banner();
    }
  }
}());
