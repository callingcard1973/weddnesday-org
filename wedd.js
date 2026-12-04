/* Weddnesday: Google sign-in, RSVP by event id, DB-driven event cards. */
(function () {
  'use strict';
  var MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  var LEVEL = { member: 'Member', organizer: 'Organizer', admin: 'Host' };
  var state = null;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function clear(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function paintAuth() {
    var box = document.getElementById('wedd-auth');
    if (!box) return;
    clear(box);
    if (!state || !state.signed_in) {
      var a = el('a', 'btn btn-small wedd-google', 'Sign in');
      a.href = '/login.php';
      box.appendChild(a);
      return;
    }
    if (state.avatar) {
      var img = el('img', 'wedd-av');
      img.src = state.avatar;
      img.alt = '';
      box.appendChild(img);
    }
    box.appendChild(el('span', 'wedd-who', state.name || 'Member'));
    if (state.level) box.appendChild(el('span', 'wedd-badge', LEVEL[state.level] || state.level));
    if (state.can_organize) {
      var host = el('a', 'wedd-out', 'Organizer');
      host.href = '/host/';
      box.appendChild(host);
    }
    var out = el('a', 'wedd-out', 'Sign out');
    out.href = '/logout.php';
    box.appendChild(out);
  }

  function dateBadge(iso) {
    var parts = iso.split('-');
    var wrap = el('div', 'event-date');
    wrap.appendChild(el('span', 'day', String(parseInt(parts[2], 10))));
    wrap.appendChild(el('span', 'month', MON[parseInt(parts[1], 10) - 1]));
    wrap.appendChild(el('span', 'year', parts[0]));
    return wrap;
  }

  function paintRsvp(details, ev) {
    var old = details.querySelector('.wedd-rsvp');
    if (old) old.remove();
    var wrap = el('div', 'wedd-rsvp');

    if (!state || !state.signed_in) {
      wrap.appendChild(el('span', 'wedd-count', ev.going + ' going'));
      var signin = el('a', 'wedd-signin', 'Sign in to RSVP');
      signin.href = '/login.php';
      wrap.appendChild(signin);
      details.appendChild(wrap);
      return;
    }

    var label = ev.mine ? 'Going - cancel' : (ev.waitingMine ? 'On the waiting list - leave'
      : (ev.full ? 'Join the waiting list' : 'RSVP'));
    var btn = el('button', 'btn btn-small' + (ev.mine ? ' is-on' : ''), label);
    btn.type = 'button';
    btn.addEventListener('click', function () {
      btn.disabled = true;
      fetch('/rsvp.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ event_id: ev.id })
      }).then(function (r) { return r.json(); }).then(function (res) {
        if (!res.ok) {
          btn.textContent = res.error === 'full' ? 'Waiting list' : 'Try again';
          btn.disabled = false;
          return;
        }
        ev.mine = res.going;
        ev.waitingMine = res.waiting;
        ev.going = res.count;
        ev.waiting = res.waitlist;
        paintRsvp(details, ev);
      }).catch(function () {
        btn.disabled = false;
        btn.textContent = 'Try again';
      });
    });
    wrap.appendChild(btn);
    wrap.appendChild(el('span', 'wedd-count', ev.going + ' going'
      + (ev.capacity ? ' / ' + ev.capacity : '')
      + (ev.waiting ? ' - ' + ev.waiting + ' waiting' : '')));
    details.appendChild(wrap);
  }

  function buildCard(ev) {
    var card = el('article', 'event-card upcoming');
    card.appendChild(dateBadge(ev.event_date));

    var details = el('div', 'event-details');
    var h = el('h3');
    var titleLink = el('a', null, ev.title);
    titleLink.href = ev.url || '#upcoming';
    h.appendChild(titleLink);
    details.appendChild(h);
    details.appendChild(el('p', 'event-time', ev.start + ' - ' + ev.end));
    details.appendChild(el('p', 'event-location', ev.venue || ev.city));
    if (ev.notes) details.appendChild(el('p', 'event-desc', ev.notes));
    var more = el('a', 'btn btn-small', 'Details');
    more.href = ev.url || '#upcoming';
    details.appendChild(more);
    paintRsvp(details, ev);
    card.appendChild(details);
    return card;
  }

  function renderEvents(events) {
    if (!events.length) return;
    var section = document.getElementById('upcoming');
    if (!section) return;
    var grid = section.querySelector('.events-grid');
    if (!grid) return;
    clear(grid);
    events.slice(0, 6).forEach(function (ev) { grid.appendChild(buildCard(ev)); });
  }

  function wireToggle() {
    var btn = document.getElementById('ev-toggle');
    if (!btn || btn.getAttribute('data-wired')) return;
    btn.setAttribute('data-wired', '1');
    btn.addEventListener('click', function () {
      btn.disabled = true;
      fetch('/rsvp.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ event_id: parseInt(btn.getAttribute('data-event'), 10) })
      }).then(function (r) { return r.json(); }).then(function (res) {
        if (!res.ok) {
          btn.disabled = false;
          btn.textContent = res.error === 'login_required' ? 'Sign in first' : 'Try again';
          return;
        }
        location.reload();
      }).catch(function () {
        btn.disabled = false;
        btn.textContent = 'Try again';
      });
    });
  }

  function boot(data) {
    state = data;
    paintAuth();
    renderEvents(data.events || []);
    wireToggle();
  }

  var q = new URLSearchParams(location.search).get('login');
  if (q === 'failed' || q === 'state' || q === 'email' || q === 'ok') {
    var msg = q === 'email' ? 'Google did not confirm your email address. Try another account.'
            : q === 'ok' ? 'Signed in. Pick your Wednesday below.'
            : 'Sign-in did not complete. Please try again.';
    var bar = document.getElementById('wedd-flash');
    if (bar) { bar.textContent = msg; bar.hidden = false; }
  }

  fetch('/events.php', { credentials: 'same-origin' })
    .then(function (r) { return r.json(); })
    .then(boot)
    .catch(function () { wireToggle(); /* static page still works */ });
})();
