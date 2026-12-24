// "Outside work" on the About page: 3D Shubham sketching, singing, reading and with the puppy.
// One hidden renderer draws all four little scenes; each figure shows its own copy.
import { THREE, C, Avatar, mat, mesh, group, at, slab, ball, cyl, caps, tube, blob, props, lights } from './avatar3d.js';
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, W = 560, H = 490;
const ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const heartAt = u => { const a = u * Math.PI * 2; return [.4 * Math.pow(Math.sin(a), 3), .026 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) + .05]; };
function heart(s, c = C.coral) { const h = new THREE.Shape(); h.moveTo(0, -.9); h.bezierCurveTo(-1.6, .1, -.9, 1.3, 0, .45); h.bezierCurveTo(.9, 1.3, 1.6, .1, 0, -.9); const m = mesh(new THREE.ExtrudeGeometry(h, { depth: .25, bevelSize: .12, bevelThickness: .12, bevelSegments: 4 }), c, { ink: .03 }); m.scale.setScalar(s); return m; }
function note(c) { return group(mesh(ball(.13), c, { scale: [1.15, .85, .7], rot: [0, 0, .35], ink: .01 }), mesh(cyl(.025, .025, .5), c, { pos: [.12, .26, 0], ink: .008 }), mesh(tube([[.12, .5, 0], [.24, .42, 0], [.3, .24, 0]], .035), c, { ink: .008 })); }
function puppy() {
  const fur = '#d9a877', dark = '#a8703f', cream = '#fbeedd', g = group(), head = group(), tail = group(mesh(caps(.07, .32), fur, { pos: [0, .2, 0] }));
  g.add(mesh(ball(.46), fur, { pos: [0, .52, -.05], scale: [.9, 1.15, .9] }), mesh(ball(.3), cream, { pos: [0, .55, .2], scale: [.85, 1.15, .6], ink: 0 }));
  for (const s of [-1, 1]) g.add(mesh(caps(.1, .34), fur, { pos: [s * .2, .27, .3] }), mesh(ball(.13), cream, { pos: [s * .2, .1, .38], scale: [1, .75, 1.25] }), mesh(ball(.2), fur, { pos: [s * .36, .2, .06], scale: [.8, .9, 1.2] }));
  head.add(mesh(ball(.42), fur, { scale: [1.05, .95, .95] }), mesh(ball(.2), cream, { pos: [0, -.12, .34], scale: [1.1, .8, .8], ink: .008 }), mesh(ball(.07), C.ink, { pos: [0, -.03, .51], scale: [1.2, .85, .8], ink: 0 }), mesh(ball(.075), C.coral, { pos: [0, -.25, .43], scale: [.9, 1.2, .5], ink: 0 }));
  for (const s of [-1, 1]) head.add(mesh(ball(.065), C.ink, { pos: [s * .17, .07, .375], ink: 0 }), mesh(ball(.022), C.white, { pos: [s * .17 + .02, .1, .435], ink: 0 }), mesh(ball(.2), dark, { pos: [s * .42, -.02, .02], scale: [.42, 1.25, .75], rot: [0, 0, s * .22] }));
  head.position.set(0, 1.24, .12); tail.position.set(.1, .3, -.42); g.add(head, tail, mesh(new THREE.TorusGeometry(.27, .05, 10, 30), C.petrolM, { pos: [0, .93, .03], rot: [Math.PI / 2, 0, 0], ink: .008 }), mesh(ball(.06), C.gold, { pos: [0, .87, .32], ink: .008 }));
  return Object.assign(g, { head, tail });
}
const SET = {
  // Contact page: waving hello while a paper plane loops around
  hello(g) {
    const a = new Avatar({ top: C.petrolM }), pl = group(), s = new THREE.Shape(); s.moveTo(-.34, -.24); s.lineTo(.42, 0); s.lineTo(-.34, .24); s.lineTo(-.2, 0); s.closePath();
    pl.add(mesh(new THREE.ExtrudeGeometry(s, { depth: .05, bevelEnabled: false }), C.gold, { ink: .012 })); g.add(a.root, pl);
    return { a, x: 0, tick(t) { a.pose({ L: [.98, 2.2 + Math.sin(t * 7) * .06, .35 + Math.cos(t * 7) * .12], R: [-.74, .98, .2], mood: t % 6 > 3.4 ? 'joy' : 'smile', talk: t % 6 < 1.8 }); a.tilt = [0, .05, Math.sin(t * 1.6) * .06];
      const u = t * .9; pl.position.set(Math.cos(u) * 1.75, 2.5 + Math.sin(u * 2) * .7, Math.sin(u) * 1.3); pl.rotation.set(.5, 0, Math.atan2(Math.cos(u * 2) * 1.4, -Math.sin(u) * 1.75)); }, at: 4.2 };
  },
  sketch(g) {
    const a = new Avatar({ top: C.petrolM }); at(a.root, -.72, 0, 0, .12); const b = at(props.board(1.35, 1.6, () => {}), 1.0, 1.35, .45, -.12); g.add(a.root, b, at(blob(1.3, .6, .22), 1.0, .012, .4)); b.add(mesh(slab(1.42, .16, .12, .05), C.petrolD, { pos: [0, .8, 0], ink: .01 }));
    const N = 240, geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([...Array(60)].map((_, i) => new THREE.Vector3(...heartAt(i / 60), .08)), true), N, .042, 10, true), line = mesh(geo, C.coral, { ink: 0 }), p = props.pencil(); b.add(line); g.add(p);
    return { a, x: -.72, tick(t) { const c = t % 7, u = ease(c / 4.6), [x, y] = heartAt(u), rest = ease((c - 4.8) / .6) * (1 - ease((c - 6.4) / .6)); geo.setDrawRange(0, Math.floor(N * u) * 60); const px = 1.0 + x, py = 1.35 + y;
      p.position.set(px - .33 + rest * -.1, py + .52 + rest * .25, .72); p.rotation.z = .57; a.pose({ L: [p.position.x + .72, p.position.y - .12, .74], R: [-.62, .98, .3], mood: rest > .5 ? 'joy' : 'focus' }); a.tilt = [.04, .3 - rest * .25, 0]; }, at: 5.6 };
  },
  sing(g) {
    const a = new Avatar({ top: C.petrol }), m = group(mesh(cyl(.065, .05, .42), C.ink, { ink: .008 }), mesh(ball(.13), '#b9c9d0', { pos: [0, .28, 0] }), mesh(cyl(.095, .095, .05), C.gold, { pos: [0, .19, 0], ink: 0 })); g.add(a.root); a.body.add(m);
    const ns = [C.coral, C.petrolM, C.gold, C.petrolM].map((c, i) => { const n = note(c); g.add(n); return n; });
    return { a, x: 0, tick(t) { a.pose({ R: [-.3, 1.66, .84], L: [.98, 1.5 + Math.sin(t * 2.6) * .35, .45], mood: Math.sin(t * .8) > .5 ? 'calm' : 'smile', talk: true }); a.tilt = [-.05, .06, Math.sin(t * 2.6) * .09]; a.root.rotation.z = Math.sin(t * 2.6) * .04; const h = a.arm.R.hand.position; m.position.set(h.x + .05, h.y + .1, h.z + .12); m.rotation.set(-.15, 0, -.3);
      ns.forEach((n, i) => { const u = (t * .24 + i / 4) % 1, s = i % 2 ? 1 : -1; n.position.set(s * (1.25 + u * .45) + Math.sin(t * 2 + i) * .1, 1.7 + u * 2.2, .3); n.rotation.z = Math.sin(t * 2 + i) * .25; const k = Math.sin(Math.PI * u); n.visible = k > .06; n.scale.setScalar(k * 1.35 + .001); }); }, at: 3.1 };
  },
  read(g) {
    const a = new Avatar({ top: '#e4eef2' }); a.sit = true; at(a.root, 0, .18, -.2); const stack = [C.petrol, C.gold, C.petrolM].map((c, i) => group(mesh(slab(1.5 - i * .12, .2, 1.05, .05), c, { pos: [0, .1 + i * .21, -.3], rot: [0, (i - 1) * .1, 0] }), mesh(slab(1.42 - i * .12, .13, 1.03, .03), C.paper, { pos: [.06, .1 + i * .21, -.27], rot: [0, (i - 1) * .1, 0], ink: 0 }))); g.add(a.root, ...stack);
    const bk = at(group(), 0, 1.42, .86); bk.rotation.x = -.62; g.add(bk); const leaf = s => { const h = group(mesh(slab(.72, .92, .05, .04), C.coral, { pos: [s * .37, 0, -.04] }), mesh(slab(.66, .86, .06, .02), C.paper, { pos: [s * .34, 0, .01], ink: 0 }), ...[0, 1, 2, 3, 4].map(i => mesh(slab(i === 4 ? .28 : .46, .035, .01, .015, .003), C.petrolL, { pos: [s * .36 - (i === 4 ? .09 : 0), .27 - i * .13, .055], ink: 0 }))); h.rotation.y = s * -.2; return h; }; bk.add(leaf(-1), leaf(1));
    const pg = group(mesh(slab(.64, .84, .012, .02, .004), C.paper, { pos: [.33, 0, 0], ink: .006 })); pg.position.z = .07; bk.add(pg);
    return { a, x: 0, tick(t) { const c = t % 4.2, u = ease((c - 2.6) / 1.1); pg.visible = u > 0 && u < 1; pg.rotation.y = -.2 - u * 2.74; a.pose({ L: [.74 - u * .1 * (u < 1), 1.2, .92], R: [-.74, 1.2, .92], mood: t % 12.6 > 9 ? 'wow' : 'smile' }); a.tilt = [.24, Math.sin(t * 1.5) * .1, 0]; }, at: 3.15 };
  },
  pet(g) {
    const a = new Avatar({ top: C.petrolM }); a.sit = true; at(a.root, -.62, -.52, -.1, .22); const d = at(puppy(), .98, 0, .3, -.3, 1.12), hs = [0, 1].map(i => { const h = heart(.16 + i * .05); g.add(h); return h; }); g.add(a.root, d, at(blob(1.3, .8, .3), .98, .012, .3));
    return { a, x: -.62, tick(t) { const p = Math.sin(t * 3.2); a.pose({ L: [1.12, 1.98 + p * .06, .5 + p * .08], R: [-.55, .95, .45], mood: t % 8 > 5 ? 'joy' : 'smile', talk: t % 8 < 1.6 }); a.tilt = [.1, .34, -.08]; d.tail.rotation.z = Math.sin(t * 13) * .6; d.head.rotation.z = Math.sin(t * 1.7) * .14; d.head.rotation.y = -.22; d.head.position.y = 1.24 - Math.abs(p) * .02;
      hs.forEach((h, i) => { const u = (t * .32 + i * .5) % 1; h.position.set(.62 + i * .55 + Math.sin(t * 2 + i) * .08, 2.3 + u * 1.25, .5); const k = Math.sin(Math.PI * u); h.visible = k > .1; h.scale.setScalar(k * (.17 + i * .05) + .001); }); }, at: 6.2 };
  },
};
export function start(els) {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.setSize(W, H, false);
  const cam = new THREE.PerspectiveCamera(25.5, W / H, .1, 60); cam.position.set(0, 2.35, 11.2); cam.lookAt(0, 2.12, 0);
  const all = els.map(el => { const s = new THREE.Scene(), g = group(), o = SET[el.dataset.hobby](g); lights(s); s.add(g); const b = blob(1.9, .9, .34); b.position.x = o.x; g.add(b); const c = document.createElement('canvas'); c.width = W; c.height = H; return { el, s, c, o, t: 0, x: c.getContext('2d') }; });
  const draw = (h, dt) => { h.t += dt; h.o.tick(h.t); const y = h.o.a.root.position.y; h.o.a.update(dt, still); h.o.a.root.position.y = y; r.render(h.s, cam); h.x.clearRect(0, 0, W, H); h.x.drawImage(r.domElement, 0, 0); };
  const pose = h => { h.t = h.o.at; for (let i = 0; i < 30; i++) { h.o.tick(h.t); h.o.a.update(.05, true); } draw(h, 0); };
  if (window.__shoot) return window.__shoot = i => { pose(all[i]); return all[i].c.toDataURL('image/webp', .9); };
  all.forEach(h => { pose(h); h.el.textContent = ''; h.el.append(h.c); h.el.dataset.live = '1'; }); if (still) return;
  const seen = new Set(), io = new IntersectionObserver(es => es.forEach(e => { const h = all.find(k => k.el === e.target); e.isIntersecting ? seen.add(h) : seen.delete(h); })); els.forEach(e => io.observe(e));
  let last = 0; requestAnimationFrame(function f(n) { requestAnimationFrame(f); if (n - last < 30 || document.hidden) return; const dt = Math.min(.06, (n - last) / 1000); last = n; seen.forEach(h => draw(h, dt)); });
}
const els = [...document.querySelectorAll('[data-hobby]')];
if (els.length) { try { start(els); } catch (e) { /* no WebGL: the pictures already in the page stay */ } }
