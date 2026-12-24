// "Education" on the About page: a school, an engineering college and IIT Patna, each with Shubham at that age.
// The logos sit on the building fronts; every building rises from the ground the first time it is seen.
import { THREE, C, Avatar, mat, mesh, group, at, slab, ball, cyl, caps, tube, blob, lights } from './avatar3d.js';
import school from '../../assets/img/edu/school.webp';
import uem from '../../assets/img/edu/uem.webp';
import iit from '../../assets/img/edu/iit-patna.webp';
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, W = 760, H = 680, LOGO = { school, uem, iit };
const clamp = x => Math.max(0, Math.min(1, x)), rise = x => { x = clamp(x); return x === 0 ? .001 : 1 + 1.9 * Math.pow(x - 1, 3) + .9 * Math.pow(x - 1, 2); };
const box = (w, h, d, c, x, y, z, r = .05, o) => mesh(slab(w, h, d, r), c, { pos: [x, y, z], ...o });
const WALL = '#fdf6e9', TRIM = '#e7dcc6', GLASS = '#8fd0e2';
const lit = mat('#ffe2ae', { emissive: '#ffcf86', emissiveIntensity: .35 }), glass = mat(GLASS, { roughness: .2, emissive: GLASS, emissiveIntensity: .12 });
function logo(img, w, x, y, z) {
  const t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * img.height / img.width), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); m.position.set(x, y, z); return m;
}
const pane = (w, h, x, y, z, m = glass) => group(box(w + .12, h + .12, .06, C.white, x, y, z, .05, { ink: .01 }), box(w, h, .04, m, x, y, z + .04, .03, { ink: 0 }), box(.035, h, .03, C.white, x, y, z + .07, .01, { ink: 0 }), box(w, .035, .03, C.white, x, y, z + .07, .01, { ink: 0 }));
function tree(s = 1, c = '#4FA8AC') { const g = group(mesh(cyl(.07, .1, .6), C.wood, { pos: [0, .3, 0] }), mesh(ball(.42), c, { pos: [0, .95, 0], scale: [1, 1.15, 1] }), mesh(ball(.27), c, { pos: [.28, .72, .1] })); g.scale.setScalar(s); return g; }
const ground = () => group(mesh(cyl(3.35, 3.45, .2, 72), '#d6e4e8', { ink: 0, pos: [0, -.1, 0] }), mesh(new THREE.TorusGeometry(3.37, .035, 10, 90), C.petrolM, { ink: 0, rot: [Math.PI / 2, 0, 0], pos: [0, -.02, 0] }), mesh(slab(1.15, 2.6, .02, .1, .004), '#f1e6d2', { ink: 0, pos: [0, .012, 1.6], rot: [-Math.PI / 2, 0, 0] }));
const steps = w => group(...[0, 1, 2].map(i => box(w - i * .22, .11, .75 - i * .2, i % 2 ? '#dfe8ec' : C.white, 0, .06 + i * .11, .3 - i * .1, .03)));
function gable(w, h, d, c, y, z) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); return mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelSize: .03, bevelThickness: .03, bevelSegments: 2 }), c, { pos: [0, y, z - d] }); }
function cap() { return group(mesh(cyl(.62, .66, .34), C.petrolD, { pos: [0, -.12, 0] }), mesh(slab(1.75, 1.75, .09, .04), C.petrolD, { rot: [-Math.PI / 2, 0, Math.PI / 4], pos: [0, .1, 0] }), mesh(tube([[0, .17, 0], [.6, .18, .5], [.86, -.02, .72], [.88, -.4, .74]], .03), C.gold, { ink: 0 }), mesh(cyl(.03, .08, .24), C.gold, { pos: [.88, -.48, .74], ink: 0 })); }
function gear(r, c) { const s = new THREE.Shape(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, q = i % 4 < 2 ? r : r * .78; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } const h = new THREE.Path(); h.absarc(0, 0, r * .36, 0, Math.PI * 2, true); s.holes.push(h); return mesh(new THREE.ExtrudeGeometry(s, { depth: .12, bevelSize: .02, bevelThickness: .02, bevelSegments: 2 }), c, { ink: .01 }); }

const SET = {
  // School: two wings, a gabled front with the crest, a flag and a schoolboy with his bag
  school(b, g, img) {
    b.add(box(5, 2.3, 1.3, WALL, 0, 1.15, -1.1), box(5.24, .2, 1.5, C.coral, 0, 2.4, -1.1, .05), box(2.15, 3.1, 1.6, WALL, 0, 1.55, -.95), gable(2.5, .85, 1.75, C.coral, 3.1, -.02), box(5.02, .16, .1, TRIM, 0, 1.18, -.44, .03, { ink: 0 }));
    for (const x of [-2, -1.42, 1.42, 2]) b.add(pane(.36, .5, x, 1.72, -.44), pane(.36, .5, x, .66, -.44, lit));
    b.add(logo(img, 1.22, 0, 2.2, -.1), box(.9, 1.02, .08, C.petrolD, 0, .82, -.14, .1), box(.36, .84, .06, lit, -.2, .78, -.08, .05, { ink: 0 }), box(.36, .84, .06, lit, .2, .78, -.08, .05, { ink: 0 }), at(steps(1.5), 0, 0, .1));
    const flag = group(); for (let i = 0; i < 6; i++) flag.add(box(.13, .42, .03, i % 2 ? C.gold : '#ffb45c', .07 + i * .12, 0, 0, .01, { ink: .008 })); flag.position.set(0, 4.75, -.8);
    b.add(mesh(cyl(.03, .035, 1.2), C.petrolD, { pos: [0, 4.4, -.8], ink: .008 }), flag);
    const a = new Avatar({ top: C.white, sleeve: C.white, outfit: 'tie', beard: false, pants: '#7a1a1c' }); at(a.root, 1.45, 0, 1.45, -.12, .46);
    a.body.add(mesh(slab(.95, 1.05, .4, .2), C.coral, { pos: [0, 1.25, -.52] }), ...[-1, 1].map(s => mesh(tube([[s * .3, 1.66, .2], [s * .36, 1.4, .42], [s * .4, 1, .36]], .045), C.coral, { ink: .006 })));
    g.add(a.root, at(tree(1), -2.3, 0, .75), at(blob(1.1, .55, .3), 1.45, .02, 1.45));
    return { a, tick(t) { flag.children.forEach((f, i) => { f.position.z = Math.sin(t * 5 - i * .8) * .025 * i; f.position.y = Math.sin(t * 5 - i * .8) * .02 * i; }); a.pose({ R: [-.72, .95, .15], L: [.95, 2.1 + Math.sin(t * 6) * .1, .35 + Math.cos(t * 6) * .06], mood: t % 7 > 4.5 ? 'joy' : 'smile' }); } };
  },
  // University of Engineering and Management: glass wings, a wide sign wall, turning gears and code on a laptop
  uem(b, g, img) {
    b.add(box(5.1, 3.1, 1.3, C.petrol, 0, 1.55, -1.1, .08), box(5.3, .16, 1.5, C.petrolD, 0, 3.16, -1.1, .05), box(3.1, 3.75, 1.5, WALL, 0, 1.88, -.9, .08), box(3.3, .16, 1.66, C.petrolM, 0, 3.8, -.9, .05));
    for (const s of [-1, 1]) for (let r = 0; r < 4; r++) for (const x of [1.8, 2.26]) b.add(box(.36, .54, .05, (r + (x > 2 ? 1 : 0) + (s > 0 ? 1 : 0)) % 3 ? glass : lit, s * x, .5 + r * .7, -.43, .04, { ink: .008 }));
    b.add(logo(img, 2.5, 0, 2.72, -.1)); for (const x of [-1.05, -.35, .35, 1.05]) b.add(box(.13, 1.36, .13, C.white, x, .78, .16, .04));
    b.add(box(2.6, .16, .5, C.petrolM, 0, 1.5, .08, .05), box(1.9, 1.15, .06, glass, 0, .72, -.12, .05), box(.04, 1.15, .05, C.white, 0, .72, -.07, .01, { ink: 0 }), at(steps(2.7), 0, -.03, .3));
    const g1 = at(gear(.44, C.gold), -1.05, 4.3, -.9), g2 = at(gear(.3, C.petrolL), -.42, 4.52, -.9); b.add(g1, g2, mesh(cyl(.03, .03, 1), C.petrolD, { pos: [1.1, 4.3, -.9], ink: .006 }), mesh(ball(.08), C.coral, { pos: [1.1, 4.82, -.9], ink: .008 }));
    const a = new Avatar({ top: C.petrolM, beard: false }); at(a.root, 1.5, 0, 1.45, -.14, .52);
    const lap = group(mesh(slab(.86, .56, .05, .05), '#dbe7ec', { rot: [-Math.PI / 2 + .12, 0, 0] }), mesh(slab(.86, .58, .05, .05), '#dbe7ec', { pos: [0, .3, .3], rot: [.25, 0, 0] }), mesh(ball(.06), C.coral, { pos: [0, .32, .34], scale: [1, 1, .3], ink: 0 })); lap.position.set(0, 1.12, .72); a.body.add(lap);
    g.add(a.root, at(tree(.9, '#2c7f74'), -2.45, 0, .7), at(tree(.7), -1.95, 0, 1.15), at(blob(1.2, .6, .3), 1.5, .02, 1.45));
    return { a, tick(t) { g1.rotation.z = t * .5; g2.rotation.z = -t * .73 + .2; a.pose({ L: [.3, 1.24 + Math.abs(Math.sin(t * 8)) * .06, .74], R: [-.3, 1.24 + Math.abs(Math.cos(t * 8)) * .06, .74], mood: t % 8 > 6 ? 'joy' : 'focus' }); a.tilt = [t % 8 > 6 ? 0 : .16, 0, 0]; } };
  },
  // IIT Patna: columns, a dome and the seal, with the MBA still under way
  iit(b, g, img) {
    b.add(box(5.2, 2.05, 1.3, WALL, 0, 1.02, -1.15), box(5.4, .18, 1.5, C.petrol, 0, 2.12, -1.15, .05), box(2.9, 3.75, 1.5, WALL, 0, 1.88, -.95), box(3.1, .18, 1.7, C.petrol, 0, 3.8, -.95, .05));
    for (const x of [-2.2, -1.75, 1.75, 2.2]) b.add(pane(.26, 1.15, x, 1.12, -.47, x < 0 === (Math.abs(x) > 2) ? lit : glass));
    b.add(logo(img, 2, 0, 2.62, -.17), box(2.7, .18, .62, TRIM, 0, 1.5, .08, .04)); for (const x of [-1.15, -.6, .6, 1.15]) b.add(mesh(cyl(.1, .12, 1.18), C.white, { pos: [x, .85, .2], ink: .01 }), box(.3, .09, .3, TRIM, x, .27, .2, .02, { ink: .008 }));
    b.add(box(.74, 1.1, .06, C.petrolD, 0, .78, -.16, .1), at(steps(2.9), 0, -.03, .42));
    const dome = new THREE.SphereGeometry(.78, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2); b.add(mesh(cyl(.84, .84, .3, 40), WALL, { pos: [0, 4.02, -.95] }), mesh(dome, C.petrolM, { pos: [0, 4.16, -.95] }), mesh(cyl(.05, .07, .3), C.gold, { pos: [0, 5.02, -.95], ink: .008 }));
    const atom = group(mesh(ball(.11), C.coral, { ink: .008 }), ...[0, 1, 2].map(i => mesh(new THREE.TorusGeometry(.34, .022, 8, 40), C.gold, { rot: [1.25, 0, 0], ink: 0 }))); atom.children.slice(1).forEach((o, i) => { const h = group(o); h.rotation.z = i * Math.PI / 3; atom.add(h); }); atom.position.set(0, 5.42, -.95); b.add(atom);
    const a = new Avatar({ top: C.petrolD, outfit: 'suit' }); at(a.root, 2.02, 0, 1.3, -.16, .54); const c = cap(); c.position.set(.06, 1.42, .02); c.rotation.z = -.08; a.head.add(c);
    const book = group(mesh(slab(.5, .66, .13, .04), C.coral), mesh(slab(.44, .6, .1, .02), C.paper, { pos: [.05, 0, 0], ink: 0 })); a.body.add(book);
    g.add(a.root, at(tree(1.05), -2.35, 0, .8), at(blob(1.25, .62, .3), 2.02, .02, 1.3));
    return { a, tick(t) { atom.rotation.y = Math.sin(t * .8) * .7; atom.rotation.z = t * .35; a.pose({ R: [-.32, 1.2, .62], L: t % 8 > 5 ? [.95, 2.15, .25] : [.74, .95, .2], mood: t % 8 > 5 ? 'joy' : 'smile', talk: t % 8 < 2 }); const h = a.arm.R.hand.position; book.position.set(h.x + .16, h.y + .12, h.z + .02); book.rotation.set(0, .3, -.1); } };
  },
};

const load = src => { const i = new Image(); i.src = src; return i.decode().then(() => i); };
async function start(els) {
  const imgs = await Promise.all(els.map(e => load(LOGO[e.dataset.campus])));
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.setSize(W, H, false);
  const cam = new THREE.PerspectiveCamera(25, W / H, .1, 60); cam.position.set(0, 4, 15.6); cam.lookAt(0, 2.28, 0);
  const all = els.map((el, i) => { const s = new THREE.Scene(), b = group(), g = group(ground(), b), o = SET[el.dataset.campus](b, g, imgs[i]); lights(s); s.add(g); g.rotation.y = .1 * (1 - i); const c = document.createElement('canvas'); c.width = W; c.height = H; return { el, s, b, c, o, t: 0, x: c.getContext('2d') }; });
  const draw = (h, dt) => { h.t += dt; h.o.tick(h.t); h.o.a.update(dt, still); h.b.scale.y = still ? 1 : rise(h.t / .9); r.render(h.s, cam); h.x.clearRect(0, 0, W, H); h.x.drawImage(r.domElement, 0, 0); };
  const pose = h => { h.t = 3; for (let i = 0; i < 30; i++) { h.o.tick(h.t); h.o.a.update(.05, true); } draw(h, 0); };
  if (window.__shoot) return window.__campus = i => { pose(all[i]); return all[i].c.toDataURL('image/webp', .88); };
  if (still) { all.forEach(h => { pose(h); h.el.textContent = ''; h.el.append(h.c); }); return; }
  const seen = new Set(), io = new IntersectionObserver(es => es.forEach(e => { const h = all.find(k => k.el === e.target); if (e.isIntersecting) { seen.add(h); if (!h.on) { h.on = 1; draw(h, .001); h.el.textContent = ''; h.el.append(h.c); } } else seen.delete(h); }), { threshold: .25 });
  els.forEach(e => io.observe(e));
  let last = 0; requestAnimationFrame(function f(n) { requestAnimationFrame(f); if (n - last < 33 || document.hidden || !seen.size) return; const dt = Math.min(.06, (n - last) / 1000); last = n; seen.forEach(h => draw(h, dt)); });
}
const els = [...document.querySelectorAll('[data-campus]')];
if (els.length) start(els).catch(() => { /* no WebGL: the pictures already in the page stay */ });
