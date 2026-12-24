/**
 * Books meetings from the Contact page of shubhamsayon.com into Google Calendar, with a Google Meet link.
 * It runs inside Shubham's own Google account, so no password, key or token is needed here or on the website.
 * Setup steps: _build/booking/README.md
 */
const OWNER = 'shubhamsayon@gmail.com';
const TZ = 'Asia/Kolkata';
// Weekly hours in India time (day 0 is Sunday). Keep them the same as in assets/js/booking.js.
const HOURS = { days: [1, 2, 3, 4, 5], from: 18.5, to: 21.5, minutes: 30, noticeHours: 12, aheadDays: 30 };
const LIMIT = { perDay: 12, perPerson: 2 };           // bookings accepted in 24 hours
const TOPICS = ['A role', 'A project', 'Training or docs', 'Just a chat'];
const HOUR = 3600e3, DAY = 24 * HOUR, IST = 5.5 * HOUR;

/** The website asks for open times. It gets start times only, never what is in the calendar. */
function doGet() {
  try { return reply({ ok: true, slots: openSlots() }); } catch (e) { console.error(e); return reply({ ok: false, error: 'server' }); }
}

/** The website sends a booking. */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    if (!e || !e.postData || e.postData.length > 4000) return reply({ ok: false, error: 'invalid' });
    const b = check(JSON.parse(e.postData.contents));
    if (!b) return reply({ ok: false, error: 'invalid' });
    if (!lock.tryLock(15000)) return reply({ ok: false, error: 'busy' });      // one booking at a time
    const log = recent();
    if (log.length >= LIMIT.perDay || log.filter(x => x.who === b.who).length >= LIMIT.perPerson) return reply({ ok: false, error: 'busy' });
    if (openSlots().indexOf(b.start) < 0) return reply({ ok: false, error: 'taken' });
    const ev = book(b);
    log.push({ at: Date.now(), who: b.who });
    PropertiesService.getScriptProperties().setProperty('log', JSON.stringify(log));
    try { tellOwner(b, ev); } catch (err) { console.error(err); }              // the meeting is already in the calendar
    return reply({ ok: true });
  } catch (err) {
    console.error(err);
    return reply({ ok: false, error: 'server' });                               // no internal details leave the script
  } finally {
    lock.releaseLock();
  }
}

/** Accepts only the fields it expects, in the shape it expects. Returns null for anything else. */
function check(d) {
  if (!d || typeof d !== 'object' || d.website || !(d.took > 3000)) return null;  // filled-in trap field or too fast: a bot
  if (/https?:|www\.|\/|\w\.\w{2,}/i.test(String(d.name))) return null;          // a link instead of a name
  const line = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, n);
  const name = line(d.name, 60).replace(/[^\p{L}\p{M} .'’-]/gu, '').trim();
  const email = line(d.email, 120).toLowerCase(), start = Number(d.start);
  if (name.length < 2 || !Number.isInteger(start) || !/^[^\s@<>,;:"()]+@[^\s@<>,;:"()]+\.[^\s@<>,;:"()]{2,}$/.test(email)) return null;
  const who = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, email)).slice(0, 16);
  return { name, email, start, who, topic: TOPICS.indexOf(d.topic) < 0 ? '' : d.topic, note: String(d.note == null ? '' : d.note).replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, ' ').trim().slice(0, 600) };
}

function openSlots() {
  const now = Date.now(), day0 = Math.floor((now + IST) / DAY) * DAY - IST, len = HOURS.minutes * 60e3, all = [];
  for (let d = 0; d <= HOURS.aheadDays; d++) {
    const base = day0 + d * DAY;
    if (HOURS.days.indexOf(new Date(base + IST).getUTCDay()) < 0) continue;
    for (let t = base + HOURS.from * HOUR; t + len <= base + HOURS.to * HOUR; t += len) if (t > now + HOURS.noticeHours * HOUR) all.push(t);
  }
  if (!all.length) return all;
  const q = Calendar.Freebusy.query({ timeMin: new Date(all[0]).toISOString(), timeMax: new Date(all[all.length - 1] + len).toISOString(), items: [{ id: 'primary' }] }).calendars.primary;
  if (q.errors && q.errors.length) throw new Error('Calendar not readable');
  const busy = (q.busy || []).map(b => [Date.parse(b.start), Date.parse(b.end)]);
  return all.filter(t => !busy.some(b => t < b[1] && t + len > b[0]));
}

function book(b) {
  const when = t => ({ dateTime: new Date(t).toISOString(), timeZone: TZ });
  return Calendar.Events.insert({
    summary: 'Call: ' + b.name + ' and Shubham Sayon',
    description: 'Booked on shubhamsayon.com. Reply to this invite if you need to change the time.',   // the visitor's note stays out of the invite
    start: when(b.start), end: when(b.start + HOURS.minutes * 60e3),
    attendees: [{ email: b.email, displayName: b.name }],
    guestsCanInviteOthers: false,
    conferenceData: { createRequest: { requestId: Utilities.getUuid(), conferenceSolutionKey: { type: 'hangoutsMeet' } } },
    reminders: { useDefault: true },
  }, 'primary', { conferenceDataVersion: 1, sendUpdates: 'all' });
}

function tellOwner(b, ev) {
  const at = Utilities.formatDate(new Date(b.start), TZ, "EEEE, d MMMM 'at' h:mm a");
  MailApp.sendEmail({ to: OWNER, replyTo: b.email, subject: 'New meeting: ' + b.name + ', ' + at,
    body: [b.name + ' booked a call from your website.', '', 'When: ' + at + ' (India time)', 'Email: ' + b.email, 'About: ' + (b.topic || 'not given'), 'Note: ' + (b.note || 'none'), '', 'Google Meet: ' + (ev.hangoutLink || 'open the calendar event'), 'Calendar: ' + ev.htmlLink].join('\n') });
}

function recent() {
  const l = JSON.parse(PropertiesService.getScriptProperties().getProperty('log') || '[]');
  return l.filter(x => x.at > Date.now() - DAY);
}
function reply(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/** Run this once from the editor: it asks for the permissions and lists the next open times. */
function setup() { console.log(openSlots().slice(0, 10).map(t => Utilities.formatDate(new Date(t), TZ, 'EEE d MMM, h:mm a')).join('\n') || 'No open times'); }
