// "What I do, in three frames": complex, clear, adopted. Real 3D, no card behind it.
import { THREE, C, mat, mesh, group, slab, ball, tube, blob, props, lights } from './avatar3d.js';
const el = document.getElementById('frames3d'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = x => { x = Math.max(0, Math.min(1, x)); return 1 - Math.pow(1 - x, 3); };
export function start(el) {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: !!window.__shoot }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.setPixelRatio(Math.min(2, devicePixelRatio));
  const s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 2.3, .1, 60); lights(s);
  // complex: one long knotted thread
  const N = 26, pts = [...Array(N)].map((_, i) => { const a = i * 2.4, y = 1 - i / (N - 1) * 2, q = Math.sqrt(1 - y * y); const k = i % 2 ? 1.0 : .52; return [Math.cos(a * 1.7) * q * k, Math.sin(i * 1.93) * k, Math.sin(a) * q * k]; });
  const g1 = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 520, .06, 12), knot = mesh(g1, mat(C.petrolM, { roughness: .35 }), { ink: 0 }), K = group(knot, mesh(ball(.11), C.coral, { pos: pts[0] }), mesh(ball(.11), C.gold, { pos: pts[N - 1] })); K.position.x = -3.35;
  // clear: the same thread, laid out as tidy lines
  const L = group(); L.position.x = 0; const ln = [1.7, 1.3, 1.55, .95].map((w, i) => { const b = mesh(slab(w, .27, .3, .13, .05), i % 2 ? '#F79B33' : i ? C.petrolM : '#2E6E86', { ink: .012 }); b.geometry.translate(w / 2, 0, 0); b.position.set(-.55, .82 - i * .54, 0); const d = mesh(ball(.13), i === 0 ? C.coral : '#dbeef3', { pos: [-.86, .82 - i * .54, 0] }); L.add(b, d); return b; }); L.rotation.y = -.42;
  // adopted: rising bars
  const B = group(); B.position.x = 3.35; const hs = [.7, 1.15, 1.6, 2.15].map((h, i) => { const b = mesh(slab(.4, h, .42, .08, .05), [C.petrolL, '#A9CEDE', C.petrolM, '#2E6E86'][i], { ink: .012 }); b.geometry.translate(0, h / 2, 0); b.position.set(-.8 + i * .53, -1.02, 0); B.add(b); return b; }), st = props.star(); st.position.set(.79, 1.52, .1); st.scale.setScalar(1.1); B.add(st); B.rotation.y = -.4;
  const ar = [-1.72, 1.72].map(x => { const a = group(mesh(tube([[-.26, 0, 0], [.16, 0, 0]], .055), '#5D96B3', { ink: 0 }), mesh(new THREE.ConeGeometry(.16, .28, 24), '#5D96B3', { pos: [.26, 0, 0], rot: [0, 0, -Math.PI / 2], ink: 0 })); a.position.set(x, 0, 0); s.add(a); return a; });
  [-3.35, 0, 3.35].forEach(x => { const b = blob(2.7, 1.1, .3); b.position.set(x, -1.38, 0); s.add(b); }); s.add(K, L, B);
  const draw = t => { const c = still ? 5 : t % 11;
    const u = ease(c / 1.8); knot.geometry.setDrawRange(0, Math.floor(520 * u) * 72); K.rotation.set(.25, t * .35, Math.sin(t * .5) * .1); K.children[2].visible = u > .98;
    ln.forEach((b, i) => { b.scale.x = Math.max(.001, ease((c - 1.6 - i * .22) / .9)); b.visible = b.scale.x > .02; b.position.z = Math.sin(t * 1.2 + i) * .04; }); L.rotation.y = -.42 + Math.sin(t * .6) * .12;
    hs.forEach((b, i) => { b.scale.y = Math.max(.001, ease((c - 3 - i * .22) / .9)); b.visible = b.scale.y > .02; }); const k = ease((c - 4.4) / .6); st.scale.setScalar(Math.max(.001, k * 1.15)); st.rotation.y = Math.sin(t * 1.2) * .6; B.rotation.y = -.4 + Math.sin(t * .6) * .1;
    ar.forEach((a, i) => a.position.x = (i ? 1.72 : -1.72) + Math.sin(t * 3 + i) * .06); K.position.y = Math.sin(t * 1.1) * .06; r.render(s, cam); };
  const size = () => { const w = el.clientWidth, h = el.clientHeight; if (!w) return; r.setSize(w, h, false); cam.aspect = w / h; const d = Math.max(9.6, 5.05 / (Math.tan(12 * Math.PI / 180) * cam.aspect)); cam.position.set(0, 2.1, d); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix(); if (still) draw(5); };
  new ResizeObserver(size).observe(el); size(); el.textContent = ''; el.append(r.domElement); r.domElement.style.cssText = 'width:100%;height:100%;display:block'; el.dataset.live = '1';
  if (window.__shoot) { window.__shoot = () => { draw(5.6); return r.domElement.toDataURL('image/webp', .9); }; return; }
  if (still) return draw(5);
  let on = true, last = 0, t = 0; new IntersectionObserver(e => on = e[0].isIntersecting).observe(el);
  requestAnimationFrame(function f(n) { const dt = Math.min(.05, (n - last) / 1000); last = n; if (on && !document.hidden) draw(t += dt); requestAnimationFrame(f); });
}
if (el) { try { start(el); } catch (e) { /* no WebGL: the picture already in the page stays */ } }
