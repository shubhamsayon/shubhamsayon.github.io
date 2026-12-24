// "Know my journey": a 3D story player (default) and a page-turning storybook.
// The words live once, in the <article> list in journey.html; both views read them from there.
(() => {
'use strict';
const root = document.getElementById('journey'), $ = (s, e = root) => e.querySelector(s), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const CH = [...root.querySelectorAll('article')].map(a => ({ year: a.dataset.year, tag: $('.tag', a).textContent, org: $('h2', a).textContent, role: $('.role', a)?.textContent || '', beats: [...a.querySelectorAll('.beats li')].map(l => l.textContent), flow: [...a.querySelectorAll('.flow li')].map(l => l.textContent), end: $('.end', a)?.textContent || '', links: $('.links', a)?.innerHTML || '', alt: a.dataset.alt }));
const N = CH.length, pad = k => String(k).padStart(2, '0'), img = k => `assets/img/journey/${pad(k)}.webp`;
CH.forEach(c => { c.lines = [...c.beats, ...(c.end ? [c.end] : [])]; c.dur = c.lines.map(l => Math.max(2.6, l.length / 17) + 1); c.total = c.dur.reduce((a, b) => a + b, 0); });
const mins = Math.round(CH.reduce((a, c) => a + c.total, 0) / 60);
const svg = p => `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">${p}</svg>`;
const IC = { play: '<path d="M7 4l13 8-13 8z"/>', pause: '<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>', prev: '<path d="M6 5h2v14H6zM20 5v14L9 12z"/>', next: '<path d="M16 5h2v14h-2zM4 5v14l11-7z"/>', on: '<path d="M9 17.500V5l11-2v12.500a2.800 2.800 0 1 1-2-2.700V7.300L11 8.600v9.900a2.800 2.800 0 1 1-2-2.700z"/>', off: '<path d="M9 17.500V11l2 2v5.500a2.800 2.800 0 1 1-2-2.700zM9 5l11-2v11l-2-2V7.300l-6 1.100-3-3zM3.500 2.100L2.100 3.500l18.400 18.400 1.400-1.400z"/>', full: '<path d="M4 4h6v2H6v4H4zM14 4h6v6h-2V6h-4zM4 14h2v4h4v2H4zM18 14h2v6h-6v-2h4z"/>' };

const host = document.createElement('div'); host.innerHTML = `
<div class="j-switch" role="group" aria-label="Choose how to view the journey"><button data-mode="story">${svg(IC.play)}Story</button><button data-mode="read">${svg('<path d="M4 5c3-1.500 6-1 8 1 2-2 5-2.500 8-1v14c-3-1.500-6-1-8 1-2-2-5-2.500-8-1z"/>')}Read</button></div>
<section class="film" aria-label="Journey story player">
 <div class="screen"><div class="dusk"></div><div class="set"><img alt=""></div>
  <div class="words"><div class="w-in"><div class="kick"></div><h2></h2><div class="role"></div><p class="line" aria-live="polite"><span></span></p><ol class="chips"></ol><div class="links"></div></div></div>
  <button class="begin"><span>${svg(IC.play)}</span><b>Play my story</b><small>About ${mins} minutes, with soft music</small></button></div>
 <div class="bar"><div class="segs2" role="group" aria-label="Chapters">${CH.map((c, k) => `<button data-ch="${k}" aria-label="Chapter ${k}, ${c.year}: ${esc(c.org)}"><i><u></u></i><span>${c.year}</span></button>`).join('')}</div>
  <div class="ctl"><button data-a="prev" aria-label="Previous chapter">${svg(IC.prev)}</button><button data-a="play" class="main" aria-label="Play story"></button><button data-a="next" aria-label="Next chapter">${svg(IC.next)}</button><span class="stat"></span><button data-a="music"></button><button data-a="full" aria-label="Full screen" title="Full screen">${svg(IC.full)}</button></div></div>
</section>
<section class="tome" aria-label="Journey storybook"><div class="spread"><div class="pg L"></div><div class="pg R"></div><nav class="marks" aria-label="Bookmarks">${CH.map((c, k) => `<button data-pg="${k}" aria-label="Open chapter ${k}, ${c.year}: ${esc(c.org)}">${c.year}</button>`).join('')}</nav></div>
 <div class="turn"><button data-t="-1">← Previous</button><span></span><button data-t="1">Next page →</button></div></section>`;
root.append(host); root.classList.add('ready');

/* ---------- story ---------- */
let k = 0, beat = 0, clock = 0, playing = false, started = false, mode = 'story', stage = null, music = true;
try { music = localStorage.getItem('ss-music') !== 'off'; } catch (e) {}
const song = new Audio(); song.src = 'assets/audio/journey.mp3'; song.loop = true; song.preload = 'none'; song.volume = 0; let fade = 0;
function tune() { const want = music && playing && mode === 'story' && !document.hidden ? (k === 8 ? .16 : .34) : 0; if (want && song.paused) song.play().catch(() => {}); clearInterval(fade);
  fade = setInterval(() => { const v = song.volume + Math.sign(want - song.volume) * Math.min(.015, Math.abs(want - song.volume)); song.volume = Math.max(0, Math.min(1, v)); if (Math.abs(v - want) < .002) { clearInterval(fade); if (!want) song.pause(); } }, 40); }
function words() { const c = CH[k], w = $('.w-in'); w.style.animation = 'none'; w.offsetWidth; w.style.animation = ''; $('.words .kick').textContent = c.tag; $('.words h2').textContent = c.org; $('.words .role').textContent = c.role; $('.chips').innerHTML = c.flow.map(f => `<li>${esc(f)}</li>`).join(''); $('.words .links').innerHTML = c.links; $('.screen').dataset.k = k; line(); }
function line() { const c = CH[k], p = $('.line'), s = $('.line span'); s.textContent = c.lines[beat]; p.classList.toggle('fin', !!c.end && beat === c.lines.length - 1); p.style.animation = 'none'; p.offsetWidth; p.style.animation = ''; s.style.setProperty('--p', 0); [...$('.chips').children].forEach((e, i) => e.classList.toggle('on', (beat + 1) / c.lines.length >= (i + 1) / c.flow.length || beat === c.lines.length - 1)); }
function hud() { $('[data-a=play]').innerHTML = svg(playing ? IC.pause : IC.play); $('[data-a=play]').setAttribute('aria-label', playing ? 'Pause story' : 'Play story'); const m = $('[data-a=music]'); m.innerHTML = svg(music ? IC.on : IC.off); m.setAttribute('aria-label', music ? 'Turn music off' : 'Turn music on'); m.title = m.getAttribute('aria-label'); m.setAttribute('aria-pressed', music);
  $('.stat').textContent = playing ? `Chapter ${k} of ${N - 1}` : done() ? 'The end. Thanks for watching!' : started ? 'Paused' : 'Ready when you are'; root.classList.toggle('playing', playing); root.classList.toggle('started', started); root.querySelectorAll('[data-ch]').forEach((b, i) => b.setAttribute('aria-current', i === k)); bar(); }
const done = () => k === N - 1 && beat === CH[k].lines.length - 1 && clock >= CH[k].dur[beat];
function bar() { const c = CH[k], at = c.dur.slice(0, beat).reduce((a, b) => a + b, 0) + clock; root.querySelectorAll('.segs2 u').forEach((u, i) => u.style.width = (i < k ? 100 : i > k ? 0 : Math.min(100, at / c.total * 100)) + '%'); }
function chapterTo(n, b = 0) { k = Math.max(0, Math.min(N - 1, n)); beat = b; clock = 0; words(); hud(); stage ? stage.show(k) : poster(); tune(); }
function poster() { const i = $('.set img'); if (i) { i.src = img(k); i.alt = CH[k].alt; } }
function play(on) { if (on && done()) chapterTo(0); if (on) started = true; playing = on; hud(); tune(); }
let tock = performance.now(); setInterval(() => { const now = performance.now(), dt = Math.min(1, (now - tock) / 1000); tock = now; if (!playing || mode !== 'story' || document.hidden) return; const c = CH[k]; clock += dt; $('.line span').style.setProperty('--p', Math.min(1, clock / (c.dur[beat] - .9))); bar(); if (clock < c.dur[beat]) return; if (beat < c.lines.length - 1) { beat++; clock = 0; line(); } else if (k < N - 1) chapterTo(k + 1); else play(false); }, 100);

async function film() { // the 3D set, with the still pictures as a fallback
  if (!window.Scenes3D) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'assets/js/3d.bundle.js'; s.onload = ok; s.onerror = no; document.head.append(s); }); const { THREE, chapter, lights } = window.Scenes3D; await Promise.all(['600', '700', '800'].map(w => document.fonts.load(w + ' 20px Montserrat')));
  const el = $('.set'), r = new THREE.WebGLRenderer({ antialias: true, alpha: true }); r.setPixelRatio(Math.min(2, devicePixelRatio)); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1.6, .1, 80); lights(scene); let cur = null, next = null, out = 0, age = 0, w = 0, h = 0, visible = true, zoom = 17.5;
  const drop = c => { scene.remove(c.group); c.group.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material?.map) { o.material.map.dispose(); o.material.dispose(); } }); };
  const put = n => { if (cur) drop(cur); cur = chapter(n); scene.add(cur.group); age = 0; cur.step(still ? 12 : .01, beat, still); };
  const size = () => { w = el.clientWidth; h = el.clientHeight; if (!w) return; r.setSize(w, h, false); cam.aspect = w / h; const over = getComputedStyle($('.words')).position === 'absolute'; if (over) cam.setViewOffset(w, h, w * .205, 0, w, h); else cam.clearViewOffset(); cam.updateProjectionMatrix(); };
  put(k); new ResizeObserver(size).observe(el); size(); el.textContent = ''; el.append(r.domElement); r.domElement.setAttribute('role', 'img'); r.domElement.setAttribute('aria-label', CH[k].alt);
  new IntersectionObserver(e => visible = e[0].isIntersecting).observe(el);
  let last = performance.now(); requestAnimationFrame(function f(n) { requestAnimationFrame(f); const dt = Math.min(.05, Math.max(0, (n - last) / 1000)); last = n; if (!visible || mode !== 'story' || document.hidden || !w) return;
    if (next != null) { out += dt * 3.2; if (out >= 1 || still) { put(next); next = null; out = 0; } }
    age += dt; cur.step(still ? 0 : dt, Math.min(beat, CH[k].beats.length - 1), still); const g = cur.group, i = still ? 1 : 1 - Math.pow(1 - Math.min(1, age / .9), 3), o = next != null ? out * out : 0;
    g.scale.setScalar(Math.max(.001, (.55 + .45 * i) * (1 - o * .6))); g.rotation.y = (1 - i) * -1.5 + o * 1.4; g.position.y = (1 - i) * -2 - o * 3; r.domElement.style.opacity = next != null ? 1 - o : Math.min(1, age * 4);
    const wide = cam.aspect > 1.45, push = still ? 0 : (beat % 2) * 1.1; zoom += ((wide ? 17.6 : 17.6 * Math.max(1, 1.12 / cam.aspect)) - push - zoom) * (1 - Math.exp(-dt * 1.4)); const a = still ? .08 : .08 + Math.sin(age * .16) * .16; cam.position.set(Math.sin(a) * zoom, 4.4 + Math.sin(age * .2) * .25, Math.cos(a) * zoom); cam.lookAt(0, 2.05, 0);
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
function setMode(m, push) { if (m === 'read' && mode === 'story' && started) { pg = k; } mode = m; root.dataset.mode = m; root.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === m)); if (m === 'read') { if (playing) play(false); paint(pg); marks(); } tune(); if (push) try { history.replaceState(null, '', m === 'read' ? '#read' : location.pathname); } catch (e) {} }
root.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.mode) return setMode(d.mode, true); if (b.classList.contains('begin')) return play(true); if (d.ch) { started = true; chapterTo(+d.ch); return; } if (d.pg) return turn(+d.pg); if (d.t) return turn(pg + +d.t);
  if (d.a === 'play') play(!playing); if (d.a === 'prev') { started = true; chapterTo(clock > 3 || beat ? k : k - 1); } if (d.a === 'next') { started = true; chapterTo(k + 1); } if (d.a === 'music') { music = !music; try { localStorage.setItem('ss-music', music ? 'on' : 'off'); } catch (x) {} hud(); tune(); }
  if (d.a === 'full') { const f = $('.film'); document.fullscreenElement ? document.exitFullscreen() : f.requestFullscreen?.().catch(() => {}); } });
addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return; const s = mode === 'story'; if (e.key === 'ArrowRight') s ? chapterTo(k + 1) : turn(pg + 1); else if (e.key === 'ArrowLeft') s ? chapterTo(k - 1) : turn(pg - 1); else if (e.key === ' ' && s && !e.target.closest('button,a')) play(!playing); else return; if (s) { started = true; hud(); } e.preventDefault(); });
let sx = null; $('.spread').addEventListener('pointerdown', e => sx = e.clientX); $('.spread').addEventListener('pointerup', e => { if (sx != null && Math.abs(e.clientX - sx) > 60 && !String(getSelection())) turn(pg + (e.clientX < sx ? 1 : -1)); sx = null; });
document.addEventListener('visibilitychange', tune); root.song = song; addEventListener('hashchange', () => setMode(location.hash === '#read' ? 'read' : 'story')); setMode(location.hash === '#read' ? 'read' : 'story'); words(); hud(); poster(); film().catch(() => poster());
})();
