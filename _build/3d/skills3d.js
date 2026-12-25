// "Skill stack" on the About page: a cutaway apartment building with one skill on each floor.
// Shubham rides the lift between the floors; pointing at a floor, or at its row beside the building, calls him there.
import { THREE, C, Avatar, mat, mesh, group, at, slab, ball, cyl, caps, tube, picture, props, lights } from './avatar3d.js';
import { desk, laptop, books, plant, rack, gear, videoCam, panel, lamp, rbox, text } from './scenes3d.js';
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FH = 2.2, N = 5, K = .43, SHAFT = -2.5, ROOM = .72;      // floor height, floors, room scale, lift and room centres
const VIEW = { w: 7.5, h: 13.3, y: 6.02 }, W = 640, H = Math.round(W * VIEW.h / VIEW.w);
const clamp = x => Math.max(0, Math.min(1, x)), smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const face = (o, x, y, z, ry = 0, s = 1) => at(o, x, y, z, ry, s);
const robot = () => { const eye = [-1, 1].map(s => mesh(ball(.09), '#7ff0d0', { pos: [s * .22, 1.52, .44], ink: 0 })); return Object.assign(group(rbox(1.05, .8, .8, C.white, .22, { pos: [0, 1.5, 0] }), rbox(.82, .5, .06, C.petrolD, .16, { pos: [0, 1.52, .4], ink: 0 }), ...eye, rbox(.8, .75, .62, C.petrolM, .18, { pos: [0, .68, 0] }), mesh(cyl(.03, .03, .32), C.petrolD, { pos: [0, 2.04, 0] }), mesh(ball(.09), C.coral, { pos: [0, 2.24, 0] }), ...[-1, 1].map(s => mesh(caps(.1, .3), C.petrolL, { pos: [s * .52, .75, 0], rot: [0, 0, s * .4] })), ...[-1, 1].map(s => mesh(ball(.17), C.petrolD, { pos: [s * .22, .16, .05] }))), { eye }); };
const code = (x, w, h) => { x.lineCap = 'round'; x.lineWidth = h * .055; [[.1, .2, 0], [.18, .5, 1], [.18, .34, 2], [.26, .42, 3], [.26, .26, 1], [.1, .3, 0]].forEach(([a, l, c], i) => { x.strokeStyle = ['#F79B33', '#7FC4D8', '#fff', '#7ff0d0'][c]; x.beginPath(); x.moveTo(w * a, h * (.17 + i * .135)); x.lineTo(w * (a + l), h * (.17 + i * .135)); x.stroke(); }); };

// Each room: x is where Shubham stands, tick animates the furniture, act poses him.
const ROOMS = [
  // Technical: servers and code
  g => { const r = face(rack(), 3.9, 0, -1.1, -.12), s = face(panel(2.7, 1.75, code, C.petrolD), -1.4, 2.75, -2.1), l = face(laptop(), 1, 1.12, 1.25, Math.PI); g.add(r, s, face(desk(3), 1, 0, 1.25), l, face(plant(1.1), -3.9, 0, -.6));
    return { x: 1, tick(t) { r.userData.leds.forEach((m, i) => m.visible = Math.sin(t * 5 + i * 1.9) > -.3); }, act(a, t) { a.pose({ L: [.3, 1.3 + Math.abs(Math.sin(t * 9)) * .07, .74], R: [-.3, 1.3 + Math.abs(Math.cos(t * 9)) * .07, .74], mood: 'focus' }); a.tilt = [.1, 0, 0]; } }; },
  // Education: a learning path on the board, books and a cap
  g => { const pins = [], b = face(props.board(3.7, 2.5, (x, w, h) => { x.strokeStyle = C.petrolL; x.lineWidth = .07; x.setLineDash([.12, .12]); x.beginPath(); x.moveTo(w * .12, h * .8); x.bezierCurveTo(w * .3, h * .1, w * .5, h * 1.1, w * .88, h * .22); x.stroke(); }), 2.2, 2.35, -1.9);
    [[-1.4, -.75, C.petrol], [-.45, -.02, C.petrolM], [.45, -.12, C.gold], [1.4, .7, C.coral]].forEach(([x, y, c]) => { const p = props.pin(c); p.position.set(x, y, .1); p.scale.setScalar(1.35); b.add(p); pins.push(p); }); g.add(b, face(books(), -3.9, 0, -.7, .2, 1.25), face(books([C.petrolM, C.gold, C.petrol]), 4.3, 0, .9, -.2, 1.1));
    return { x: -.6, tick(t) { pins.forEach((p, i) => p.scale.setScalar(1.35 + Math.max(0, Math.sin(t * 2.2 - i * .9)) * .3)); }, act(a, t) { a.pose({ L: [1, 1.75 + Math.sin(t * 1.6) * .22, .3], R: [-.7, .95, .2], mood: 'smile', talk: true }); a.tilt = [0, .2, 0]; } }; },
  // Video: a camera, a light and the clip on the timeline
  g => { const bar = mesh(caps(.05, 1), C.coral, { rot: [0, 0, Math.PI / 2], ink: 0 }), s = face(group(rbox(2.7, 1.8, .14, C.petrolD, .12), rbox(2.45, 1.55, .04, '#bfe3ee', .06, { pos: [0, 0, .08], ink: 0 }), mesh(ball(.42), C.white, { pos: [0, .12, .1], scale: [1, 1, .2], ink: 0 }), mesh(new THREE.ConeGeometry(.2, .06, 3), C.petrol, { pos: [.03, .12, .22], rot: [Math.PI / 2, Math.PI / 2, 0], ink: 0 }), bar), 2.9, 2.6, -1.8, -.06); bar.position.set(0, -.55, .13);
    const cam = face(videoCam(), -4, 0, 1, 1.15, .92), soft = face(group(mesh(cyl(.05, .06, 2.9), C.petrolD, { pos: [0, 1.45, 0] }), rbox(1.15, .85, .2, C.white, .08, { pos: [0, 3.1, 0] })), -2.35, 0, -1.2, .4); g.add(s, cam, soft, face(plant(1), 4.4, 0, .4));
    return { x: .2, tick(t) { const u = (t * .16) % 1; bar.scale.y = .15 + u * 1.55; bar.position.x = -1.02 + bar.scale.y * .56; }, act(a, t) { a.pose({ L: [.92, 1.5 + Math.sin(t * 2.4) * .3, .5], R: [-.92, 1.45 + Math.cos(t * 2) * .25, .5], mood: t % 5 > 3.6 ? 'joy' : 'smile', talk: true }); a.tilt = [0, -.18, 0]; } }; },
  // AI and automation: a helper robot and a flow that runs by itself
  g => { const r = face(robot(), 2, 0, .5, -.25, 1.25), g1 = face(gear(.72, C.gold), 3.1, 3.2, -1.9), g2 = face(gear(.5, C.petrolM), 4.15, 2.55, -1.9), node = [C.petrol, C.petrolM, C.coral].map((c, i) => rbox(.8, .62, .16, c, .16, { pos: [-3.6 + i * 1.6, 3.15 - (i % 2) * .5, -1.9] })), dot = mesh(ball(.13), C.gold, { ink: 0 });
    g.add(r, g1, g2, ...node, dot, mesh(tube([[-3.6, 3.15, -2.02], [-2, 2.65, -2.02], [-.4, 3.15, -2.02]], .035), C.petrolD, { ink: 0 }), face(plant(1), 4.4, 0, .5));
    return { x: -.7, tick(t) { g1.rotation.z = t * .8; g2.rotation.z = -t * 1.15 + .3; const u = (t * .45) % 1, v = u * 2, i = Math.min(1, Math.floor(v)), k = v - i; dot.position.set(-3.6 + v * 1.6, i ? 2.65 + k * .5 : 3.15 - k * .5, -1.72); r.rotation.z = Math.sin(t * 2) * .05; r.position.y = Math.abs(Math.sin(t * 2)) * .1; r.eye.forEach(e => e.scale.y = Math.sin(t * 1.3) > .97 ? .15 : 1); }, act(a, t) { a.pose({ L: [1.02, 1.7 + Math.sin(t * 5) * .1, .4], R: [-.7, .95, .2], mood: 'joy' }); a.tilt = [0, .28, 0]; } }; },
  // Product: a board of stories that move to done
  g => { const b = face(props.board(4.5, 2.7, (x, w, h) => { x.strokeStyle = C.petrolL; x.lineWidth = .05; [1, 2].forEach(i => { x.beginPath(); x.moveTo(w * i / 3, h * .08); x.lineTo(w * i / 3, h * .92); x.stroke(); }); x.fillStyle = C.petrol; [0, 1, 2].forEach(i => x.fillRect(w * (i / 3 + .08), h * .09, w * .17, h * .05)); }), 1.9, 2.35, -1.9);
    [[0, .4, C.gold], [0, -.35, C.petrolM], [1, .4, C.petrolL], [2, .4, C.petrolM], [2, -.35, C.petrolL]].forEach(([c, y, k]) => b.add(rbox(1, .56, .05, k, .06, { pos: [(c - 1) * 1.5, y, .08], ink: .01 }))); const m = rbox(1, .56, .06, C.coral, .06, { ink: .012 }); b.add(m); g.add(b, face(lamp(), -4.2, 0, -.6, 0, 1.9), face(books([C.coral, C.petrol, C.white]), 4.3, 0, .9, .2, 1.1));
    return { x: -.9, tick(t) { const c = t % 6, u = smooth((c - 1) / 1.1) + smooth((c - 3.4) / 1.1) * (c < 5.6); m.position.set((Math.min(u, 2) - 1) * 1.5, -.35 - (u % 1 ? Math.sin((u % 1) * Math.PI) * -.18 : 0) - (u > 1.98 || u < .02 ? .62 : 0) * 1, .14); m.visible = c > .3 && c < 5.7; }, act(a, t) { a.pose({ L: [.98, 1.55 + Math.sin(t * 1.3) * .3, .4], R: [-.3, 1.62, .62], mood: t % 6 > 4 ? 'joy' : 'think' }); a.tilt = [0, .24, 0]; } }; },
];
const WALL = ['#cfe3ea', '#fdeed6', '#d5e6f3', '#dff0ea', '#fbe6d3'];

function building() {
  const g = group(), rooms = [], top = N * FH;
  g.add(mesh(cyl(3.6, 3.66, .16, 72), '#d6e4e8', { ink: 0, pos: [0, -.1, 0], scale: [1, 1, .62] }), rbox(6.7, .2, 2.7, C.petrolD, .05, { pos: [0, 0, 0] }));
  for (let i = 0; i < N; i++) {
    const y = i * FH, wall = new THREE.MeshStandardMaterial({ color: WALL[i], roughness: .8, emissive: '#ffd9a0', emissiveIntensity: 0 }), back = mesh(new THREE.BoxGeometry(4.95, FH, .08), wall, { pos: [ROOM, y + FH / 2, -1.12], ink: 0 }), r = group();
    g.add(back, rbox(6.56, .15, 2.5, C.white, .04, { pos: [0, y + FH, 0] }), rbox(.13, FH, 2.4, C.petrol, .03, { pos: [3.24, y + FH / 2, 0] }), rbox(.13, FH, 2.4, C.petrol, .03, { pos: [-3.24, y + FH / 2, 0] }), rbox(.1, FH, .9, C.petrolL, .03, { pos: [-1.76, y + FH / 2, -.72] }));
    r.position.set(ROOM, y + .08, 0); r.scale.setScalar(K); g.add(r); rooms.push({ ...ROOMS[i](r), wall, glow: 0 });
  }
  g.add(mesh(new THREE.BoxGeometry(1.4, top, .08), '#1d3d59', { pos: [SHAFT, top / 2, -1.12], ink: 0 }));
  // roof: name board, tank and plants
  const name = picture(3.3, .62, (x, w, h) => text(x, 'SKILL STACK', w / 2, h / 2 + .02, .36, '#fff', 800)); name.position.z = .08; g.add(face(group(rbox(3.5, .74, .12, C.coral, .1), name), .75, top + 1.02, .4), ...[-1, 1].map(s => mesh(cyl(.04, .04, .6), C.petrolD, { pos: [.75 + s * 1.3, top + .36, .4] })));
  g.add(rbox(1.5, .95, 1.6, C.petrol, .06, { pos: [SHAFT + .02, top + .52, -.2] }), rbox(1.66, .1, 1.76, C.petrolD, .04, { pos: [SHAFT + .02, top + 1.02, -.2] }), face(plant(.62), 2.82, top + .06, .5), face(plant(.45), -1.35, top + .06, .7));
  const cab = group(rbox(1.26, .08, 1.5, C.gold, .03, { pos: [0, .04, .1] }), rbox(1.26, .08, 1.5, C.gold, .03, { pos: [0, 1.98, .1] }), rbox(1.2, 1.9, .05, '#ffe9c4', .03, { pos: [0, 1, -.7], ink: 0 }), ...[-1, 1].map(s => rbox(.06, 1.92, .06, C.gold, .02, { pos: [s * .6, 1, -.6] }))); cab.position.set(SHAFT, .06, 0); g.add(cab);
  const cable = mesh(cyl(.02, .02, 1), '#9fb8c4', { ink: 0 }); cable.position.set(SHAFT, 0, 0); g.add(cable);
  return { g, rooms, cab, cable, top };
}
function start(el) {
  const rows = [...document.querySelectorAll('.skills li')].reverse();   // the page lists the top floor first
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: !!window.__shoot }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.setPixelRatio(1); r.setSize(W, H, false);
  const cam = new THREE.OrthographicCamera(-VIEW.w / 2, VIEW.w / 2, VIEW.h / 2, -VIEW.h / 2, .1, 60); cam.position.set(2.4, VIEW.y + 2.6, 20); cam.lookAt(0, VIEW.y, 0);
  const s = new THREE.Scene(), b = building(), a = new Avatar({ top: C.petrolM }); const k = lights(s); k.position.set(3, 9.5, 18); k.target.position.set(0, 6, 0); s.add(k.target); Object.assign(k.shadow.camera, { left: -8, right: 8, top: 9, bottom: -9, near: 1, far: 34 }); k.shadow.mapSize.set(2048, 2048); s.add(b.g, a.root); a.root.scale.setScalar(K);
  const st = { f: 0, to: 0, x: SHAFT, y: 0, phase: 'in', u: 0, t: 0, wait: 0, hold: 0, dir: 1 }, spot = f => ROOM + b.rooms[f].x * K;
  const mark = f => rows.forEach((li, i) => li.classList.toggle('on', i === f));
  function go(f, byHand) { if (byHand) st.hold = 9; if (f === st.to) return; st.to = f; mark(f); if (st.phase === 'stay') { st.phase = 'out'; } else if (st.phase === 'in') st.phase = 'out'; }
  function step(dt) {
    st.t += dt; const speed = 3.1 * dt; let walk = 0;
    if (st.phase === 'in') { const d = spot(st.f) - st.x; st.x += Math.sign(d) * Math.min(Math.abs(d), speed); walk = 1; if (Math.abs(d) < .02) { st.phase = 'stay'; st.wait = 0; } }
    else if (st.phase === 'out') { const d = SHAFT - st.x; st.x += Math.sign(d) * Math.min(Math.abs(d), speed); walk = -1; if (Math.abs(d) < .02) { st.phase = 'lift'; st.from = st.y; st.u = 0; st.goal = st.to; } }
    else if (st.phase === 'lift') { const n = st.goal * FH, far = Math.abs(n - st.from) / FH; st.u += dt / (.45 + far * .42); st.y = st.from + (n - st.from) * smooth(st.u); if (st.u >= 1) { st.f = st.goal; st.y = n; if (st.to !== st.f) { st.from = n; st.u = 0; st.goal = st.to; } else st.phase = 'in'; } }
    else { st.wait += dt; if (st.hold > 0) st.hold -= dt; else if (st.wait > 4.6) { if (st.f + st.dir < 0 || st.f + st.dir >= N) st.dir *= -1; go(st.f + st.dir); } }
    a.walk = walk ? 1 : 0; a.root.rotation.y += ((walk > 0 ? 1.15 : walk < 0 ? -1.15 : 0) - a.root.rotation.y) * Math.min(1, dt * 10);
    a.root.position.set(st.x, st.y + .1, .12); b.cab.position.y = st.y + .06; b.cable.scale.y = Math.max(.01, b.top - st.y - 2); b.cable.position.y = (b.top + st.y + 2) / 2;
    if (st.phase === 'stay') b.rooms[st.f].act(a, st.t); else { a.pose({ L: [.68, .95, .2], R: [-.68, .95, .2], mood: 'smile', talk: false }); a.tilt = [0, 0, 0]; }
    b.rooms.forEach((o, i) => { o.tick(st.t); o.glow += ((i === st.f && (st.phase === 'stay' || st.phase === 'in') ? 1 : 0) - o.glow) * Math.min(1, dt * 5); o.wall.emissiveIntensity = o.glow * .4; o.wall.color.set(WALL[i]).multiplyScalar(.8 + o.glow * .2); });
    a.update(dt, still);
  }
  const draw = dt => { step(dt); r.render(s, cam); };
  const settle = f => { Object.assign(st, { f, to: f, x: spot(f), y: f * FH, phase: 'stay', wait: 0, t: 2.5, hold: 99 }); for (let i = 0; i < 40; i++) step(.04); mark(f); };
  if (window.__shoot) return window.__skills = f => { settle(f); draw(0); return [r.domElement.toDataURL('image/webp', .88), [...Array(N + 1)].map((_, i) => { const v = new THREE.Vector3(0, i * FH + .07, 1.25).project(cam); return +((1 - v.y) / 2).toFixed(4); })]; };
  r.domElement.setAttribute('aria-hidden', 'true');
  if (still) { settle(1); draw(0); el.textContent = ''; el.append(r.domElement); rows.forEach((li, i) => li.addEventListener('pointerenter', () => { settle(i); draw(0); })); return; }
  st.x = spot(0); st.phase = 'stay'; mark(0); draw(.001); el.textContent = ''; el.append(r.domElement);
  rows.forEach((li, i) => { ['pointerenter', 'click', 'focusin'].forEach(e => li.addEventListener(e, () => go(i, true))); });
  const pick = e => { const q = el.getBoundingClientRect(), f = Math.floor((1 - (e.clientY - q.top) / q.height - .0665) * VIEW.h / FH); if (f >= 0 && f < N) go(f, true); }; el.addEventListener('click', pick); el.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') pick(e); });
  let seen = false, last = 0; new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(el);
  requestAnimationFrame(function f(n) { requestAnimationFrame(f); if (!seen || document.hidden || n - last < 33) return; const dt = Math.min(.06, (n - last) / 1000); last = n; draw(dt); });
}
const el = document.querySelector('[data-skills]');
const run = () => { try { start(el); } catch (e) { /* no WebGL: the picture already in the page stays */ } };
if (el) window.__shoot ? run() : document.fonts.load('800 20px Montserrat').then(run, run);   // the roof sign uses the site's font
