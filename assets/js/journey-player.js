// "Know my journey": a 3D story that plays by itself (default) and a page-turning storybook.
// The story has no player controls: a click on the scene or the space bar pauses it, and a replay button appears at the end.
// The words live once, in the <article> list in journey.html; both views read them from there.
(() => {
'use strict';
const root = document.getElementById('journey'), $ = (s, e = root) => e.querySelector(s), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const CH = [...root.querySelectorAll('article')].map(a => ({ year: a.dataset.year, tag: $('.tag', a).textContent, org: $('h2', a).textContent, role: $('.role', a)?.textContent || '', beats: [...a.querySelectorAll('.beats li')].map(l => l.textContent), flow: [...a.querySelectorAll('.flow li')].map(l => l.textContent), end: $('.end', a)?.textContent || '', links: $('.links', a)?.innerHTML || '', alt: a.dataset.alt }));
const N = CH.length, pad = k => String(k).padStart(2, '0'), img = k => `assets/img/journey/${pad(k)}.webp`;
CH.forEach(c => { c.lines = [...c.beats, ...(c.end ? [c.end] : [])]; c.dur = c.lines.map(l => Math.max(2.6, l.length / 17) + 1); c.total = c.dur.reduce((a, b) => a + b, 0); });
const svg = p => `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">${p}</svg>`;
const IC = { play: '<path d="M7 4l13 8-13 8z"/>', again: '<path d="M12 5V1.500L6.500 6 12 10.500V7a5.500 5.500 0 1 1-5.500 5.500H4.500A7.500 7.500 0 1 0 12 5z"/>' };

const host = document.createElement('div'); host.className = 'j-host'; host.innerHTML = `
<div class="j-switch" role="group" aria-label="Choose how to view the journey"><button data-mode="story">${svg(IC.play)}Story</button><button data-mode="read">${svg('<path d="M4 5c3-1.500 6-1 8 1 2-2 5-2.500 8-1v14c-3-1.500-6-1-8 1-2-2-5-2.500-8-1z"/>')}Read</button></div>
<section class="film" aria-label="Journey story">
 <div class="screen"><div class="dusk"></div><div class="set"><img alt=""></div>
  <div class="words"><div class="w-card"><div class="w-in"><div class="kick"></div><h2></h2><div class="role"></div><p class="line" aria-live="polite"><span></span></p><ol class="chips"></ol><div class="links"></div></div><i class="thread" aria-hidden="true"><u></u></i></div></div>
  <button class="again" hidden>${svg(IC.again)}Replay story</button></div>
</section>
<section class="tome" aria-label="Journey storybook"><div class="spread"><div class="pg L"></div><div class="pg R"></div><nav class="marks" aria-label="Bookmarks">${CH.map((c, k) => `<button data-pg="${k}" aria-label="Open chapter ${k}, ${c.year}: ${esc(c.org)}">${c.year}</button>`).join('')}</nav></div>
 <div class="turn"><button data-t="-1">← Previous</button><span></span><button data-t="1">Next page →</button></div></section>`;
root.append(host); root.classList.add('ready');

/* ---------- story ---------- */
let k = 0, beat = 0, clock = 0, playing = false, started = false, mode = 'story', stage = null, ready = false, muted = false;
const song = new Audio(); song.src = 'assets/audio/journey.mp3'; song.loop = true; song.preload = 'none'; song.volume = 0; let fade = 0;
function tune() { const want = playing && mode === 'story' && !document.hidden ? (k === 8 ? .16 : .34) : 0; if (want && song.paused) song.play().then(() => { muted = false; note(); }, e => { if (e.name === 'NotAllowedError') { muted = true; note(); } }); clearInterval(fade);
  fade = setInterval(() => { const v = song.volume + Math.sign(want - song.volume) * Math.min(.015, Math.abs(want - song.volume)); song.volume = Math.max(0, Math.min(1, v)); if (Math.abs(v - want) < .002) { clearInterval(fade); if (!want) song.pause(); } }, 40); }
function words() { const c = CH[k], w = $('.w-in'); w.style.animation = 'none'; w.offsetWidth; w.style.animation = ''; $('.words .kick').textContent = c.tag; $('.words h2').textContent = c.org; $('.words .role').textContent = c.role; $('.chips').innerHTML = c.flow.map(f => `<li>${esc(f)}</li>`).join(''); $('.words .links').innerHTML = c.links; $('.screen').dataset.k = k; line(); }
function line() { const c = CH[k], p = $('.line'), s = $('.line span'); s.textContent = c.lines[beat]; p.classList.toggle('fin', !!c.end && beat === c.lines.length - 1); p.style.animation = 'none'; p.offsetWidth; p.style.animation = ''; s.style.setProperty('--p', 0); [...$('.chips').children].forEach((e, i) => e.classList.toggle('on', (beat + 1) / c.lines.length >= (i + 1) / c.flow.length || beat === c.lines.length - 1)); }
// browsers hold back sound until the first click or key press on the page, so say so
function note() { const f = $('.film'), s = done() ? '' : started && !playing ? 'Paused · click to continue' : playing && muted ? 'Click anywhere for music' : ''; s ? f.dataset.note = s : delete f.dataset.note; }
function hud() { root.classList.toggle('playing', playing); $('.again').hidden = playing || !done(); note(); bar(); }
const done = () => k === N - 1 && beat === CH[k].lines.length - 1 && clock >= CH[k].dur[beat];
const all = CH.reduce((a, c) => a + c.total, 0);
function bar() { const past = CH.slice(0, k).reduce((a, c) => a + c.total, 0) + CH[k].dur.slice(0, beat).reduce((a, b) => a + b, 0) + clock; $('.thread u').style.width = Math.min(100, past / all * 100) + '%'; }
function chapterTo(n, b = 0) { k = Math.max(0, Math.min(N - 1, n)); beat = b; clock = 0; words(); hud(); stage ? stage.show(k) : poster(); tune(); }
function poster() { const i = $('.set img'); if (i) { i.src = img(k); i.alt = CH[k].alt; } }
function play(on) { if (on && done()) chapterTo(0); if (on) started = true; playing = on; hud(); tune(); }
let tock = performance.now(); setInterval(() => { const now = performance.now(), dt = Math.min(1, (now - tock) / 1000); tock = now; if (!playing || mode !== 'story' || document.hidden) return; const c = CH[k]; clock += dt; $('.line span').style.setProperty('--p', Math.min(1, clock / (c.dur[beat] - .9))); bar(); if (clock < c.dur[beat]) return; if (beat < c.lines.length - 1) { beat++; clock = 0; line(); } else if (k < N - 1) chapterTo(k + 1); else play(false); }, 100);

async function film() { // the 3D set, with the still pictures as a fallback
  if (!window.Scenes3D) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'assets/js/3d.bundle.js'; s.onload = ok; s.onerror = no; document.head.append(s); }); const { THREE, chapter, lights } = window.Scenes3D; await Promise.all(['600', '700', '800'].map(w => document.fonts.load(w + ' 20px Montserrat')));
  const el = $('.set'), r = new THREE.WebGLRenderer({ antialias: true, alpha: true }); r.setPixelRatio(Math.min(2, devicePixelRatio)); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1.6, .1, 80); lights(scene); let cur = null, next = null, out = 0, age = 0, w = 0, h = 0, visible = true, over = false, zoom = 17.5;
  const drop = c => { scene.remove(c.group); c.group.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material?.map) { o.material.map.dispose(); o.material.dispose(); } }); };
  const put = n => { if (cur) drop(cur); cur = chapter(n); scene.add(cur.group); age = 0; cur.step(still ? 12 : .01, beat, still); };
  const size = () => { w = el.clientWidth; h = el.clientHeight; if (!w) return; r.setSize(w, h, false); cam.aspect = w / h; over = getComputedStyle($('.words')).position === 'absolute'; if (over) cam.setViewOffset(w, h, w * .215, 0, w, h); else cam.clearViewOffset(); cam.updateProjectionMatrix(); };
  put(k); new ResizeObserver(size).observe(el); size(); el.textContent = ''; el.append(r.domElement); r.domElement.setAttribute('role', 'img'); r.domElement.setAttribute('aria-label', CH[k].alt);
  new IntersectionObserver(e => visible = e[0].isIntersecting).observe(el);
  let last = performance.now(); requestAnimationFrame(function f(n) { requestAnimationFrame(f); const dt = Math.min(.05, Math.max(0, (n - last) / 1000)); last = n; if (!visible || mode !== 'story' || document.hidden || !w) return;
    if (next != null) { out += dt * 3.2; if (out >= 1 || still) { put(next); next = null; out = 0; } }
    age += dt; cur.step(still ? 0 : dt, Math.min(beat, CH[k].beats.length - 1), still); const g = cur.group, i = still ? 1 : 1 - Math.pow(1 - Math.min(1, age / .9), 3), o = next != null ? out * out : 0;
    g.scale.setScalar(Math.max(.001, (.55 + .45 * i) * (1 - o * .6))); g.rotation.y = (1 - i) * -1.5 + o * 1.4; g.position.y = (1 - i) * -2 - o * 3; r.domElement.style.opacity = next != null ? 1 - o : Math.min(1, age * 4);
    const push = still ? 0 : (beat % 2) * 1.1; zoom += (17.6 * Math.max(1, (over ? 1.95 : 1.24) / cam.aspect) - push - zoom) * (1 - Math.exp(-dt * 1.4)); const a = still ? .08 : .08 + Math.sin(age * .16) * .16; cam.position.set(Math.sin(a) * zoom, 4.4 + Math.sin(age * .2) * .25, Math.cos(a) * zoom); cam.lookAt(0, 2.05, 0);
    $('.dusk').style.opacity = g.userData.dusk || 0; r.render(scene, cam); });
  stage = { show(n) { r.domElement.setAttribute('aria-label', CH[n].alt); next = n; out = 0; } }; if (cur && k !== 0) stage.show(k);
}

/* ---------- storybook ---------- */
let pg = 0, busy = false; const L = c => { const i = CH.indexOf(c); return `<figure><img src="${img(i)}" width="1120" height="840" alt="${esc(c.alt)}"></figure>${c.flow.length ? `<ol class="chips">${c.flow.map(f => `<li class="on">${esc(f)}</li>`).join('')}</ol>` : ''}${c.end ? `<p class="moral">${esc(c.end)}</p>` : ''}<span class="no">${i * 2 + 1}</span>`; };
const Rr = c => { const i = CH.indexOf(c); return `<div class="kick">${esc(c.tag)}</div><h2>${esc(c.org)}</h2>${c.role ? `<div class="role">${esc(c.role)}</div>` : ''}<ul${c.beats.length > 5 ? ' class="dense"' : ''}>${c.beats.map(b => `<li>${esc(b)}</li>`).join('')}</ul><div class="links">${c.links}</div><span class="no">${i * 2 + 2}</span>`; };
const paint = n => { $('.pg.L').innerHTML = L(CH[n]); $('.pg.R').innerHTML = Rr(CH[n]); };
function marks() { root.querySelectorAll('[data-pg]').forEach((b, i) => { b.setAttribute('aria-current', i === pg); }); $('.turn span').textContent = `${pg} of ${N - 1}`; $('[data-t="-1"]').disabled = pg === 0; $('[data-t="1"]').disabled = pg === N - 1; const m = $('.marks'), b = m.children[pg]; if (m.scrollWidth > m.clientWidth) m.scrollTo({ left: b.offsetLeft - m.clientWidth / 2, behavior: 'smooth' }); }
function turn(n) { n = Math.max(0, Math.min(N - 1, n)); if (busy || n === pg) return; const f = n > pg, from = CH[pg], to = CH[n]; pg = n; marks(); const single = getComputedStyle($('.pg.L')).position === 'static'; if (still || single) { paint(n); if (single && !still) $('.spread').animate([{ opacity: 0, transform: `translateX(${f ? 40 : -40}px)` }, { opacity: 1, transform: 'none' }], 320); return; }
  busy = true; const leaf = document.createElement('div'); leaf.className = 'leaf'; leaf.setAttribute('aria-hidden', 'true'); leaf.innerHTML = `<div class="pg R">${Rr(f ? from : to)}</div><div class="pg L">${L(f ? to : from)}</div>`; $('.spread').append(leaf); if (f) $('.spread>.pg.R').innerHTML = Rr(to); else $('.spread>.pg.L').innerHTML = L(to);
  const a = leaf.animate([{ transform: `rotateY(${f ? 0 : -180}deg)` }, { transform: `rotateY(${f ? -180 : 0}deg)` }], { duration: 850, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'forwards' }); a.onfinish = () => { $('.spread>.pg.L').innerHTML = L(to); $('.spread>.pg.R').innerHTML = Rr(to); leaf.remove(); busy = false; }; }

/* ---------- wiring ---------- */
function setMode(m, push) { if (m === 'read' && mode === 'story' && started) { pg = k; } mode = m; root.dataset.mode = m; root.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === m)); if (m === 'read') { if (playing) { playing = false; hud(); } paint(pg); marks(); } if (m === 'story' && ready && !done()) play(true); else tune(); if (push) try { history.replaceState(null, '', m === 'read' ? '#read' : location.pathname); } catch (e) {} }
let woke = false; const wake = () => { if (muted && playing) { woke = true; tune(); setTimeout(() => woke = false); } };
document.addEventListener('click', wake, true); document.addEventListener('keydown', wake, true);
root.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) { if (e.target.closest('.screen') && !e.target.closest('a') && !woke && !done() && !String(getSelection())) play(!playing); return; } const d = b.dataset;
  if (d.mode) return setMode(d.mode, true); if (b.classList.contains('again')) return play(true); if (d.pg) return turn(+d.pg); if (d.t) turn(pg + +d.t); });
addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return; const s = mode === 'story'; if (e.key === 'ArrowRight') s ? chapterTo(k + 1) : turn(pg + 1); else if (e.key === 'ArrowLeft') s ? chapterTo(k - 1) : turn(pg - 1); else if (e.key === ' ' && s && !e.target.closest('button,a')) play(!playing); else return; e.preventDefault(); });
let sx = null; $('.spread').addEventListener('pointerdown', e => sx = e.clientX); $('.spread').addEventListener('pointerup', e => { if (sx != null && Math.abs(e.clientX - sx) > 60 && !String(getSelection())) turn(pg + (e.clientX < sx ? 1 : -1)); sx = null; });
document.addEventListener('visibilitychange', tune); root.song = song; addEventListener('hashchange', () => setMode(location.hash === '#read' ? 'read' : 'story')); setMode(location.hash === '#read' ? 'read' : 'story'); words(); hud(); poster();
film().catch(() => poster()).then(() => setTimeout(() => { ready = true; if (mode === 'story') play(true); }, 700));
})();
