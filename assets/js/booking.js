/* The meeting scheduler on the Contact page.

   ENDPOINT is the public address of the small Google Apps Script in _build/booking. While it is empty, the
   scheduler prepares an email with the chosen time. Once it is filled in, the scheduler shows only the times
   that are free in Google Calendar and books them with a Google Meet link.
   Nothing secret belongs in this file: everything in it can be read by any visitor. */
(function () {
  var ENDPOINT = '';
  var EMAIL = 'shubhamsayon@gmail.com';
  // Weekly hours in India time (day 0 is Sunday). Keep them the same as in _build/booking/Code.gs.
  var HOURS = { days: [1, 2, 3, 4, 5], from: 18.5, to: 21.5, minutes: 30, noticeHours: 12, aheadDays: 30 };
  var TOPICS = ['A role', 'A project', 'Training or docs', 'Just a chat'];

  var root = document.getElementById('booking'); if (!root) return;
  var IST = 5.5 * 3600e3, DAY = 864e5, live = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(ENDPOINT);
  var mine = 'Asia/Kolkata'; try { mine = Intl.DateTimeFormat().resolvedOptions().timeZone || mine; } catch (e) {}
  var ZONES = [['Asia/Kolkata', 'India'], ['America/New_York', 'US Eastern'], ['America/Chicago', 'US Central'], ['America/Los_Angeles', 'US Pacific'], ['Europe/London', 'London'], ['Europe/Berlin', 'Central Europe'], ['Asia/Dubai', 'Dubai'], ['Asia/Singapore', 'Singapore'], ['Australia/Sydney', 'Sydney']];
  if (mine === 'Asia/Calcutta') mine = 'Asia/Kolkata';
  if (!ZONES.some(function (z) { return z[0] === mine; })) ZONES.unshift([mine, mine.split('/').pop().replace(/_/g, ' ')]);
  var S = { zone: mine, slots: null, month: null, day: null, slot: null, step: 'time', topic: '', name: '', email: '', note: '', busy: false, error: '', opened: Date.now() };

  // Small helper: el('button.big', { type: 'button' }, 'text or children'). Text is always set as text, never as HTML.
  function el(tag, attrs, kids) {
    var p = tag.split('.'), n = document.createElement(p[0]); if (p.length > 1) n.className = p.slice(1).join(' ');
    Object.keys(attrs || {}).forEach(function (k) { var v = attrs[k]; if (v === false || v == null) return; if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v); else if (k === 'value') n.value = v; else n.setAttribute(k, v === true ? '' : v); });
    [].concat(kids == null ? [] : kids).forEach(function (c) { if (c != null) n.append(c); }); return n;
  }
  function icon(d) { var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', d); s.append(p); return s; }
  var I = { clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3.500 2', video: 'M4 7h9a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zM15 11l6-3v8l-6-3', cal: 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM3 10h18M8 3v4M16 3v4', globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3.500 3 3.500 15 0 18M12 3c-3.500 3-3.500 15 0 18', left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', tick: 'M5 12.500l4.500 4.500L19 7.500' };
  function fmt(ms, o, zone) { o.timeZone = zone || S.zone; return new Intl.DateTimeFormat('en-US', o).format(ms); }
  function key(ms, zone) { return new Intl.DateTimeFormat('en-CA', { timeZone: zone || S.zone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(ms); }
  function time(ms, zone) { return fmt(ms, { hour: 'numeric', minute: '2-digit' }, zone); }
  function zoneName(z) { return ZONES.filter(function (k) { return k[0] === z; })[0][1]; }
  function longDay(ms, zone) { return fmt(ms, { weekday: 'long', month: 'long', day: 'numeric' }, zone); }

  function weekly() {
    var out = [], now = Date.now(), start = Math.floor((now + IST) / DAY) * DAY - IST;
    for (var d = 0; d <= HOURS.aheadDays; d++) {
      var base = start + d * DAY; if (HOURS.days.indexOf(new Date(base + IST).getUTCDay()) < 0) continue;
      for (var h = HOURS.from; h + HOURS.minutes / 60 <= HOURS.to; h += HOURS.minutes / 60) { var t = base + h * 3600e3; if (t > now + HOURS.noticeHours * 3600e3) out.push(t); }
    }
    return out;
  }
  function load() {
    if (!live) { S.slots = weekly(); return draw(); }
    draw();
    fetch(ENDPOINT, { credentials: 'omit', referrerPolicy: 'no-referrer' }).then(function (r) { return r.json(); }).then(function (r) {
      if (!r.ok) throw 0; S.slots = r.slots.map(Number).filter(isFinite); draw();
    }).catch(function () { live = false; S.slots = weekly(); draw(); });   // calendar unreachable: fall back to email
  }

  function summary() {
    var row = function (i, t, s) { return el('li', {}, [icon(I[i]), el('span', {}, [t, s ? el('small', {}, s) : null])]); };
    return el('div.b-sum', {}, [
      el('div.b-k', {}, 'YOUR CALL'), el('h3', {}, '30 minutes with Shubham'),
      el('ul', {}, [row('clock', '30 minutes'), row('video', 'Google Meet', live ? 'The link arrives by email' : 'I’ll send the link when I confirm'),
        S.slot ? row('cal', longDay(S.slot), time(S.slot) + ' – ' + time(S.slot + HOURS.minutes * 6e4) + ', ' + zoneName(S.zone)) : row('cal', 'Pick a day and a time'),
        S.slot && S.zone !== 'Asia/Kolkata' ? row('globe', time(S.slot, 'Asia/Kolkata') + ' in India', key(S.slot, 'Asia/Kolkata') !== key(S.slot) ? longDay(S.slot, 'Asia/Kolkata') : 'My side of the call') : null]),
      el('ol.b-dots', { 'aria-hidden': 'true' }, ['time', 'you', 'done'].map(function (s) { return el('li' + (s === S.step ? '.on' : ''), {}); }))]);
  }
  function calendar() {
    var by = {}; S.slots.forEach(function (t) { var k = key(t); (by[k] = by[k] || []).push(t); });
    var days = Object.keys(by).sort(); if (!days.length) return el('p.b-none', {}, ['No open times right now. ', el('a', { href: 'mailto:' + EMAIL }, 'Email me'), ' and we’ll find one.']);
    if (!S.day || !by[S.day]) S.day = days[0]; if (!S.month) S.month = S.day.slice(0, 7);
    var y = +S.month.slice(0, 4), m = +S.month.slice(5) - 1, first = new Date(Date.UTC(y, m, 1)), n = new Date(Date.UTC(y, m + 1, 0)).getUTCDate(), min = days[0].slice(0, 7), max = days[days.length - 1].slice(0, 7);
    var go = function (d) { return function () { var q = new Date(Date.UTC(y, m + d, 1)); S.month = q.toISOString().slice(0, 7); S.focus = d < 0 ? 'prev' : 'next'; draw(); }; };
    var cells = 'Sun Mon Tue Wed Thu Fri Sat'.split(' ').map(function (d) { return el('span.b-wd', { 'aria-hidden': 'true' }, d); });
    for (var i = 0; i < first.getUTCDay(); i++) cells.push(el('span', {}));
    for (var d = 1; d <= n; d++) (function (d) {
      var k = S.month + '-' + ('0' + d).slice(-2), open = by[k], label = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' }).format(Date.UTC(y, m, d));
      cells.push(el('button.b-d', { type: 'button', disabled: !open, 'aria-pressed': open ? String(k === S.day) : null, 'aria-label': label + (open ? ', ' + open.length + ' times' : ', no times'), 'data-f': k, onclick: function () { S.day = k; S.slot = null; S.focus = k; draw(); } }, String(d)));
    })(d);
    var pick = by[S.day];
    return el('div.b-pick', {}, [
      el('div.b-cal', {}, [el('div.b-m', {}, [el('strong', { 'aria-live': 'polite' }, new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(first)),
        el('button', { type: 'button', 'aria-label': 'Previous month', disabled: S.month <= min, 'data-f': 'prev', onclick: go(-1) }, icon(I.left)), el('button', { type: 'button', 'aria-label': 'Next month', disabled: S.month >= max, 'data-f': 'next', onclick: go(1) }, icon(I.right))]),
        el('div.b-grid', {}, cells),
        el('label.b-zone', {}, [icon(I.globe), el('span', {}, 'Times in'), el('select', { 'data-f': 'zone', onchange: function (e) { S.zone = e.target.value; S.day = S.slot ? key(S.slot) : null; S.month = null; S.focus = 'zone'; draw(); } }, ZONES.map(function (z) { return el('option', { value: z[0], selected: z[0] === S.zone }, z[1]); }))])]),
      el('div.b-times', {}, [el('strong', {}, fmt(pick[0], { weekday: 'short', month: 'short', day: 'numeric' })),
        el('div', { role: 'group', 'aria-label': 'Times on ' + longDay(pick[0]) }, pick.map(function (t, i) { return el('button.b-t', { type: 'button', style: '--i:' + i, 'aria-pressed': String(t === S.slot), 'data-f': 't' + t, onclick: function () { S.slot = t; S.focus = 't' + t; draw(); } }, time(t)); })),
        el('button.b-go', { type: 'button', disabled: !S.slot, onclick: function () { S.step = 'you'; S.focus = 'name'; draw(); } }, 'Continue')])]);
  }
  function form() {
    var field = function (k, label, o) { return el('label', {}, [label, el(o.area ? 'textarea' : 'input', Object.assign({ name: k, 'data-f': k, value: S[k], oninput: function (e) { S[k] = e.target.value; root.querySelector('.b-err').textContent = S.error = ''; } }, o.at))]); };
    var trap = el('input.b-hp', { name: 'website', tabindex: '-1', autocomplete: 'off', 'aria-hidden': 'true' });
    return el('form.b-form', { novalidate: true, onsubmit: function (e) { e.preventDefault(); submit(trap.value); } }, [
      el('button.b-back', { type: 'button', onclick: function () { S.step = 'time'; S.error = ''; S.focus = 't' + S.slot; draw(); } }, [icon(I.left), 'Change the time']),
      el('div.b-two', {}, [field('name', 'Your name', { at: { maxlength: 60, autocomplete: 'name', required: true } }), field('email', 'Your email', { at: { type: 'email', maxlength: 120, autocomplete: 'email', required: true } })]),
      el('div.b-top', { role: 'group', 'aria-label': 'What is it about?' }, [el('span', {}, 'What is it about?'), el('div', {}, TOPICS.map(function (t) { return el('button', { type: 'button', 'aria-pressed': String(S.topic === t), 'data-f': t, onclick: function () { S.topic = S.topic === t ? '' : t; S.focus = t; draw(); } }, t); }))]),
      field('note', 'Anything I should know? (optional)', { area: true, at: { rows: 3, maxlength: 600 } }), trap,
      el('p.b-err', { role: 'alert' }, S.error),
      el('button.b-go', { type: 'submit', disabled: S.busy }, S.busy ? 'Booking…' : live ? 'Schedule the meeting' : 'Write the request email'),
      el('p.b-fine', {}, live ? 'Your details are used only to arrange this call.' : 'This opens your email app with everything filled in. Nothing is sent until you press Send there.')]);
  }
  function letter() {
    var when = longDay(S.slot) + ', ' + time(S.slot) + ' (' + zoneName(S.zone) + ')', ind = longDay(S.slot, 'Asia/Kolkata') + ', ' + time(S.slot, 'Asia/Kolkata') + ' India time';
    return { subject: 'Meeting request: ' + ind, body: ['Hi Shubham,', '', 'I’d like to book a 30-minute Google Meet call.', '', 'When: ' + when, S.zone === 'Asia/Kolkata' ? null : 'In India: ' + ind, S.topic ? 'About: ' + S.topic : null, S.note.trim() ? 'Note: ' + S.note.trim() : null, '', S.name.trim(), S.email.trim()].filter(function (l) { return l !== null; }).join('\r\n') };
  }
  function done() {
    var L = letter(), link = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(L.subject) + '&body=' + encodeURIComponent(L.body), copy;
    return el('div.b-done', { tabindex: '-1', 'data-f': 'done' }, [el('span.b-tick', {}, icon(I.tick)), el('h3', {}, S.booked ? 'You’re booked!' : 'Almost there: press Send'),
      el('p', {}, S.booked ? 'A calendar invite with the Google Meet link is on its way to ' + S.email.trim() + '.' : 'Your email app should be open with the request ready. Once you send it, I’ll reply with a Google Meet invite.'),
      el('div', {}, [S.booked ? null : el('a.b-go', { href: link }, 'Open the email again'),
        S.booked ? null : (copy = el('button.b-alt', { type: 'button', onclick: function () { navigator.clipboard.writeText('To: ' + EMAIL + '\n' + L.subject + '\n\n' + L.body).then(function () { copy.textContent = 'Copied ✓'; }, function () { copy.textContent = 'Email ' + EMAIL; }); } }, 'Copy the request')),
        el('button.b-alt', { type: 'button', onclick: function () { S.step = 'time'; S.slot = null; S.booked = false; draw(); } }, 'Pick another time')])]);
  }
  function fail(msg, focus) { S.error = msg; S.focus = focus; S.busy = false; draw(); }
  function submit(trap) {
    if (S.busy) return; S.error = '';
    if (S.name.trim().length < 2) return fail('Please add your name.', 'name');
    if (!/^[^\s@<>,;:"()]+@[^\s@<>,;:"()]+\.[^\s@<>,;:"()]{2,}$/.test(S.email.trim())) return fail('Please check your email address.', 'email');
    if (!live) { S.step = 'done'; S.focus = 'done'; draw(); root.querySelector('a.b-go').click(); return; }
    S.busy = true; draw();
    // Sent as plain text so that the browser needs no extra permission request, which Apps Script cannot answer.
    fetch(ENDPOINT, { method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ start: S.slot, name: S.name.trim(), email: S.email.trim(), topic: S.topic, note: S.note.trim(), zone: S.zone, website: trap, took: Date.now() - S.opened }) })
      .then(function (r) { return r.json(); }).then(function (r) {
        S.busy = false; if (r.ok) { S.booked = true; S.step = 'done'; S.focus = 'done'; S.slots = S.slots.filter(function (t) { return t !== S.slot; }); return draw(); }
        if (r.error === 'taken') { S.slots = S.slots.filter(function (t) { return t !== S.slot; }); S.slot = null; S.step = 'time'; return draw(); }
        fail(r.error === 'busy' ? 'Lots of requests today. Please email me instead.' : 'That didn’t go through. Please check the details or email me.', 'name');
      }).catch(function () { fail('I couldn’t confirm the booking. If no invite reaches you in a few minutes, please email me.', 'name'); });
  }
  function draw() {
    var main = !S.slots ? el('p.b-none', { role: 'status' }, 'Looking for open times…') : S.step === 'you' ? form() : S.step === 'done' ? done() : calendar();
    root.textContent = ''; root.append(el('div.b-wrap', {}, [summary(), el('div.b-main', {}, main)]));
    if (S.focus) { var f = [].filter.call(root.querySelectorAll('[data-f]'), function (n) { return n.dataset.f === S.focus; })[0]; S.focus = null; if (f && !f.disabled) f.focus({ preventScroll: true }); }
  }
  load();
})();
