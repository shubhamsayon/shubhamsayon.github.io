/**
 * Handles call requests from the Contact page of shubhamsayon.com.
 * A visitor suggests a time. Shubham gets an email with a link to accept or decline it. Accepting creates the
 * Google Calendar event with a Google Meet link and invites the visitor. Declining sends a short, polite email.
 * It runs inside Shubham's own Google account, so no password, key or token is needed here or on the website.
 * Setup steps: _build/booking/README.md
 *
 * Functions whose names end in "_" can't be called from a web page. Keep that ending on every new helper.
 */
const OWNER = 'shubhamsayon@gmail.com';
const CONTACT = 'https://shubhamsayon.com/contact.html';
const TZ = 'Asia/Kolkata';
const MINUTES = 30;
const LIMIT = { perDay: 12, perPerson: 2 };           // requests accepted in 24 hours
const TOPICS = ['A role', 'A project', 'Training or docs', 'Just a chat'];
const HOUR = 3600e3, DAY = 24 * HOUR;

/** The website sends a request. */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    if (!e || !e.postData || e.postData.length > 4000) return json_({ ok: false, error: 'invalid' });
    const r = check_(JSON.parse(e.postData.contents));
    if (!r) return json_({ ok: false, error: 'invalid' });
    if (!lock.tryLock(15000)) return json_({ ok: false, error: 'busy' });
    const store = PropertiesService.getScriptProperties(), log = tidy_(store);
    if (log.length >= LIMIT.perDay || log.filter(x => x.who === r.who).length >= LIMIT.perPerson) return json_({ ok: false, error: 'busy' });
    const id = Utilities.getUuid();
    store.setProperty('r_' + id, JSON.stringify(r));
    try { tellOwner_(id, r); } catch (err) { store.deleteProperty('r_' + id); throw err; }   // not delivered: the visitor is told to email
    log.push({ at: Date.now(), who: r.who });
    store.setProperty('log', JSON.stringify(log));
    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: 'server' });                               // no internal details leave the script
  } finally {
    lock.releaseLock();
  }
}

/** The link in Shubham's email opens this page. Opening it decides nothing: mail scanners open links too. */
function doGet(e) {
  const id = String((e && e.parameter && e.parameter.r) || ''), r = load_(id);
  if (!r) return page_('<h1>Nothing to answer here</h1><p>This request was already answered, or its time has passed.</p>');
  let busy = null; try { busy = busy_(r.start); } catch (err) { console.error(err); }
  const row = (k, v) => v ? '<dt>' + k + '</dt><dd>' + esc_(v) + '</dd>' : '';
  return page_('<h1>' + esc_(r.name) + ' would like a call</h1><dl>' + row('When', when_(r.start, TZ) + ' (India time)') + (r.zone && r.zone !== TZ ? row('For them', when_(r.start, r.zone)) : '') +
    row('Email', r.email) + row('About', r.topic) + row('Note', r.note) + row('Your calendar', busy === null ? 'Could not be checked' : busy ? 'You already have something at this time' : 'Free at this time') + '</dl>' +
    '<label>Message to them if you decline (optional)<textarea id="n" rows="3" maxlength="500" placeholder="For example: could we do Thursday at the same time?"></textarea></label>' +
    '<p id="s" role="status"></p><p id="b"><button class="y" data-c="accept">Accept and send the Meet invite</button> <button data-c="decline">Decline</button></p>' +
    '<script>var B=document.querySelectorAll("button"),s=document.getElementById("s");function lock(v){B.forEach(function(b){b.disabled=v})}' +
    'B.forEach(function(b){b.onclick=function(){lock(true);s.textContent="Working…";google.script.run.withSuccessHandler(function(r){s.textContent=r.text;if(r.done)document.getElementById("b").remove();else lock(false)})' +
    '.withFailureHandler(function(){s.textContent="That didn\'t work. Please try again.";lock(false)}).decide(' + JSON.stringify(id) + ',b.dataset.c,document.getElementById("n").value)}})</script>');
}

/** Called by the buttons on that page. It works only with the unguessable id from the email, and only once. */
function decide(id, choice, note) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return { done: false, text: 'Busy. Please try again.' };
  try {
    const r = load_(id);
    if (!r) return { done: true, text: 'This request was already answered, or its time has passed.' };
    if (choice === 'accept') invite_(r);
    else if (choice === 'decline') decline_(r, clean_(note, 500));
    else return { done: false, text: 'Please choose Accept or Decline.' };
    PropertiesService.getScriptProperties().deleteProperty('r_' + id);
    return { done: true, text: choice === 'accept' ? 'Done. The call is in your calendar, and ' + r.name + ' has the invite.' : 'Done. ' + r.name + ' has been told that this time doesn’t work.' };
  } catch (err) {
    console.error(err);
    return { done: false, text: 'That didn’t work. Please try again.' };
  } finally {
    lock.releaseLock();
  }
}

/** Accepts only the fields it expects, in the shape it expects. Returns null for anything else. */
function check_(d) {
  if (!d || typeof d !== 'object' || d.website || !(d.took > 3000)) return null;  // filled-in trap field or too fast: a bot
  if (/https?:|www\.|\/|\w\.\w{2,}/i.test(String(d.name))) return null;          // a link instead of a name
  const name = clean_(d.name, 60).replace(/[^\p{L}\p{M} .'’-]/gu, '').trim();
  const email = clean_(d.email, 120).toLowerCase(), start = Number(d.start), now = Date.now();
  if (name.length < 2 || !/^[^\s@<>,;:"()]+@[^\s@<>,;:"()]+\.[^\s@<>,;:"()]{2,}$/.test(email)) return null;
  if (!Number.isInteger(start) || start % (15 * 60e3) || start < now + 11 * HOUR || start > now + 33 * DAY) return null;
  const who = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, email)).slice(0, 16);
  return { name, email, start, who, zone: /^[A-Za-z_]+(\/[A-Za-z0-9_+-]+){1,2}$/.test(d.zone) ? d.zone : '', topic: TOPICS.indexOf(d.topic) < 0 ? '' : d.topic, note: clean_(d.note, 600) };
}
function clean_(v, n) { return String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, n); }
function esc_(v) { return String(v).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'); }
function when_(ms, zone) { return Utilities.formatDate(new Date(ms), zone, "EEEE, d MMMM 'at' h:mm a"); }

function load_(id) {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const r = JSON.parse(PropertiesService.getScriptProperties().getProperty('r_' + id) || 'null');
  return r && r.start > Date.now() ? r : null;
}
/** Deletes requests whose time has passed. Returns the last 24 hours of the request log. */
function tidy_(store) {
  const all = store.getProperties(), now = Date.now();
  Object.keys(all).forEach(k => { if (k.slice(0, 2) === 'r_' && JSON.parse(all[k]).start < now) store.deleteProperty(k); });
  return JSON.parse(all.log || '[]').filter(x => x.at > now - DAY);
}
function busy_(start) {
  const q = Calendar.Freebusy.query({ timeMin: new Date(start).toISOString(), timeMax: new Date(start + MINUTES * 60e3).toISOString(), items: [{ id: 'primary' }] }).calendars.primary;
  if (q.errors && q.errors.length) throw new Error('Calendar not readable');
  return (q.busy || []).length > 0;
}

function tellOwner_(id, r) {
  MailApp.sendEmail({ to: OWNER, replyTo: r.email, subject: 'Call request: ' + r.name + ', ' + when_(r.start, TZ),
    body: [r.name + ' would like a 30-minute call.', '', 'When: ' + when_(r.start, TZ) + ' (India time)', 'Email: ' + r.email, 'About: ' + (r.topic || 'not given'), 'Note: ' + (r.note || 'none'), '',
      'Accept or decline: ' + ScriptApp.getService().getUrl() + '?r=' + id, '', 'Nothing is sent to ' + r.name + ' until you choose. Keep this link to yourself.'].join('\n') });
}
function invite_(r) {
  const t = ms => ({ dateTime: new Date(ms).toISOString(), timeZone: TZ });
  return Calendar.Events.insert({
    summary: 'Call: ' + r.name + ' and Shubham Sayon',
    description: 'Requested on shubhamsayon.com. Reply to this invite if you need to change the time.',   // the visitor's note stays out of the invite
    start: t(r.start), end: t(r.start + MINUTES * 60e3),
    attendees: [{ email: r.email, displayName: r.name }],
    guestsCanInviteOthers: false,
    conferenceData: { createRequest: { requestId: Utilities.getUuid(), conferenceSolutionKey: { type: 'hangoutsMeet' } } },
    reminders: { useDefault: true },
  }, 'primary', { conferenceDataVersion: 1, sendUpdates: 'all' });
}
function decline_(r, note) {
  MailApp.sendEmail({ to: r.email, replyTo: OWNER, name: 'Shubham Sayon', subject: 'About your call request',
    body: ['Hi ' + r.name + ',', '', 'Thank you for asking for a call. Unfortunately I can’t make ' + when_(r.start, r.zone || TZ) + (r.zone ? ' (your time).' : ' (India time).'), note ? '\n' + note : '', '',
      'You can reply to this email or suggest another time here: ' + CONTACT, '', 'Shubham'].join('\n') });
}

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function page_(html) {
  return HtmlService.createHtmlOutput('<style>body{font:16px/1.5 "Open Sans",Arial,sans-serif;color:#12283d;max-width:560px;margin:40px auto;padding:0 20px}h1{font-size:24px}dl{display:grid;grid-template-columns:auto 1fr;gap:8px 18px}dt{color:#4b6478}dd{margin:0;font-weight:600;overflow-wrap:anywhere}' +
    'label{display:block;margin-top:22px}textarea{display:block;box-sizing:border-box;width:100%;margin-top:6px;padding:10px;font:inherit;border:1.5px solid #6b8294;border-radius:10px}button{font:inherit;font-weight:700;padding:11px 20px;margin:0 8px 8px 0;border-radius:99px;border:1.5px solid #6b8294;background:#fff;cursor:pointer}.y{background:#15395b;border-color:#15395b;color:#fff}button:disabled{opacity:.5}</style>' + html)
    .setTitle('Call request').addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/** Run this once from the editor: it asks for the permissions and checks that the calendar can be read. */
function setup() { busy_(Date.now()); console.log('Ready. The calendar can be read. Emails left today: ' + MailApp.getRemainingDailyQuota()); }
