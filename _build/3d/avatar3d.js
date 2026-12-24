// 3D anime-style Shubham: one character, posed by hand targets, plus the props he uses.
import * as THREE from './vendor/three.module.min.js';
export { THREE };

export const C = { skin:'#f7cfb4', skinD:'#eab393', hair:'#1b2340', hairHi:'#3b4a86', ink:'#14213a',
  petrol:'#4a7c8e', petrolD:'#3b6675', petrolM:'#86b4c3', petrolL:'#cbe0e7', ice:'#e6f3f6', white:'#ffffff',
  pants:'#2a3552', wood:'#d9a877', gold:'#f7c27a', coral:'#f4a07a', paper:'#fbfdfe' };

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);
const matCache = {};
export function mat(color, o = {}) {
  if (color === C.skin) o = { emissive: C.skin, emissiveIntensity: .22, ...o };
  if (color === C.paper || color === C.white) o = { emissive: color, emissiveIntensity: .16, ...o };
  const k = color + JSON.stringify(o);
  return matCache[k] ||= new THREE.MeshStandardMaterial({ color, roughness: .62, metalness: 0, ...o });
}
const inkMats = {};
function inkMat(w) {
  if (inkMats[w]) return inkMats[w];
  const m = new THREE.MeshBasicMaterial({ color: C.ink, side: THREE.BackSide });
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>',
    `vec3 transformed = position + normalize(normal) * ${w.toFixed(4)};`); };
  m.customProgramCacheKey = () => 'ink' + w;
  return inkMats[w] = m;
}
// A mesh with a thin drawn outline.
export function mesh(geo, material, { ink = .014, pos, rot, scale, shadow = true } = {}) {
  const m = new THREE.Mesh(geo, typeof material === 'string' ? mat(material) : material);
  if (pos) m.position.set(...pos);
  if (rot) m.rotation.set(...rot);
  if (scale) Array.isArray(scale) ? m.scale.set(...scale) : m.scale.setScalar(scale);
  m.castShadow = shadow; m.receiveShadow = shadow;
  if (ink) { const o = new THREE.Mesh(geo, inkMat(ink)); o.userData.ink = true; m.add(o); }
  return m;
}
export const group = (...kids) => { const g = new THREE.Group(); kids.flat().forEach(k => k && g.add(k)); return g; };
export const at = (o, x, y, z, ry = 0, s = 1) => { o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(s); return o; };

// Rounded slab, centred on the origin.
export function slab(w, h, d, r = .06, bevel = .02) {
  const x = -w / 2, y = -h / 2, s = new THREE.Shape(); r = Math.min(r, w / 2, h / 2);
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(d - bevel * 2, .001), bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 8 });
  g.translate(0, 0, -Math.max(d - bevel * 2, .001) / 2); return g;
}
export const ball = r => new THREE.SphereGeometry(r, 32, 24);
export const cyl = (a, b, h, n = 28) => new THREE.CylinderGeometry(a, b, h, n);
export const caps = (r, l) => new THREE.CapsuleGeometry(r, l, 8, 20);
export function tube(pts, r = .03, closed = false) {
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p)), closed), 64, r, 10, closed);
}
// A canvas drawn once and used as a picture on a surface.
export function picture(w, h, draw, pw = 512) {
  const c = document.createElement('canvas'); c.width = pw; c.height = Math.round(pw * h / w);
  const x = c.getContext('2d'); x.scale(pw / w, pw / w); draw(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: .7, transparent: true, depthWrite: false }));
  m.userData.redraw = f => { x.clearRect(0, 0, w, h); f(x, w, h); t.needsUpdate = true; };
  return m;
}

/* ---------- face ---------- */
const S = 1024;
function drawFace(g, mood, blink, talk, beard = true) {
  g.fillStyle = C.skin; g.fillRect(0, 0, S, S);
  const px = x => S / 2 + x * S / 2, py = y => S / 2 - y * S / 2, u = S / 2;
  for (const s of [-1, 1]) {
    const b = g.createRadialGradient(px(s * .56), py(-.30), 0, px(s * .56), py(-.30), u * .17);
    b.addColorStop(0, 'rgba(236,120,104,.55)'); b.addColorStop(1, 'rgba(236,120,104,0)');
    g.fillStyle = b; g.fillRect(px(s * .56) - u * .2, py(-.1) - u * .02, u * .4, u * .42);
  }
  g.lineCap = g.lineJoin = 'round';
  for (const s of [-1, 1]) {
    const cx = px(s * .375), cy = py(-.03), rx = u * .18, ry = u * .225;
    // brow
    const lift = mood === 'wow' ? .06 : mood === 'think' && s > 0 ? .05 : mood === 'sad' ? -.01 : 0, tilt = mood === 'sad' ? .06 : mood === 'focus' ? -.05 : 0;
    g.strokeStyle = C.hair; g.lineWidth = u * .05; g.beginPath();
    g.moveTo(px(s * .20), py(.315 + lift + tilt)); g.quadraticCurveTo(px(s * .38), py(.40 + lift), px(s * .56), py(.30 + lift - tilt)); g.stroke();
    if (mood === 'joy' || mood === 'calm' || blink) {
      g.strokeStyle = C.ink; g.lineWidth = u * .036; g.beginPath();
      const k = mood === 'calm' || (blink && mood !== 'joy') ? -.07 : .15;
      g.moveTo(cx - rx, cy + u * .04); g.quadraticCurveTo(cx, cy - u * k * 1.3, cx + rx, cy + u * .04); g.stroke(); continue;
    }
    g.save(); g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, 7); g.fillStyle = '#fff'; g.fill(); g.clip();
    const look = mood === 'think' ? .035 : 0, ix = cx - s * u * .018 + look * u, iy = cy + u * .012 - look * u;
    const gr = g.createLinearGradient(0, iy - ry, 0, iy + ry); gr.addColorStop(0, '#3a1f18'); gr.addColorStop(.55, '#8a4a2c'); gr.addColorStop(1, '#d68f55');
    g.fillStyle = gr; g.beginPath(); g.ellipse(ix, iy, rx * .76, ry * .8, 0, 0, 7); g.fill();
    g.fillStyle = '#1c0f12'; g.beginPath(); g.ellipse(ix, iy - ry * .04, rx * .38, ry * .43, 0, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ix - rx * .28, iy - ry * .36, rx * .26, ry * .24, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(ix + rx * .3, iy + ry * .34, rx * .12, ry * .11, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(40,30,60,.16)'; g.fillRect(cx - rx, cy - ry, rx * 2, ry * .42); g.restore();
    g.strokeStyle = C.ink; g.lineWidth = u * .038; g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
  }
  g.strokeStyle = C.skinD; g.lineWidth = u * .02; g.beginPath(); g.moveTo(px(-.025), py(-.27)); g.quadraticCurveTo(px(.01), py(-.305), px(.045), py(-.27)); g.stroke();
  // goatee: moustache, sides and chin
  if (beard) { g.fillStyle = C.hair; g.beginPath();
  g.moveTo(px(0), py(-.355)); g.bezierCurveTo(px(.12), py(-.33), px(.25), py(-.36), px(.27), py(-.47));
  g.bezierCurveTo(px(.29), py(-.68), px(.20), py(-.86), px(0), py(-.90));
  g.bezierCurveTo(px(-.20), py(-.86), px(-.29), py(-.68), px(-.27), py(-.47)); g.bezierCurveTo(px(-.25), py(-.36), px(-.12), py(-.33), px(0), py(-.355)); g.fill(); }
  g.fillStyle = C.skin; g.beginPath(); g.ellipse(px(0), py(-.555), u * .185, u * .125, 0, 0, 7); g.fill();
  const open = mood === 'joy' || mood === 'wow' ? 1 : talk;
  if (mood === 'calm') blink = true;
  if (mood === 'wow') { g.fillStyle = '#7d2430'; g.beginPath(); g.ellipse(px(0), py(-.56), u * .07, u * .085, 0, 0, 7); g.fill(); }
  else if (mood === 'sad' && !talk) { g.strokeStyle = '#7d2430'; g.lineWidth = u * .026; g.beginPath(); g.moveTo(px(-.09), py(-.585)); g.quadraticCurveTo(px(0), py(-.52), px(.09), py(-.585)); g.stroke(); }
  else if (open > .05) {
    const d = .05 + open * .12; g.save(); g.beginPath(); g.moveTo(px(-.14), py(-.485)); g.quadraticCurveTo(px(0), py(-.52), px(.14), py(-.485));
    g.quadraticCurveTo(px(.11), py(-.5 - d * 1.15), px(0), py(-.5 - d * 1.15)); g.quadraticCurveTo(px(-.11), py(-.5 - d * 1.15), px(-.14), py(-.485)); g.closePath();
    g.fillStyle = '#7d2430'; g.fill(); g.clip(); g.fillStyle = '#fff'; g.fillRect(px(-.13), py(-.48), u * .26, u * .045);
    g.fillStyle = '#ee8a86'; g.beginPath(); g.ellipse(px(0), py(-.51 - d * 1.15), u * .09, u * .05, 0, 0, 7); g.fill(); g.restore();
  } else { g.strokeStyle = '#7d2430'; g.lineWidth = u * .026; g.beginPath(); g.moveTo(px(-.11), py(-.52)); g.quadraticCurveTo(px(0), py(-.61), px(.11), py(-.52)); g.stroke(); }
}

/* ---------- hair ---------- */
function spike(base, tip, bend, r, color) {
  const n = 14, m = 10, pos = [], idx = [], a = V(...base), c = V(...tip), b = V(...bend);
  const curve = new THREE.QuadraticBezierCurve3(a, b, c), side = V(0, 0, 1);
  for (let i = 0; i <= n; i++) {
    const t = i / n, p = curve.getPoint(t), d = curve.getTangent(t), x = V().crossVectors(d, side);
    if (x.lengthSq() < .01) x.set(1, 0, 0); x.normalize(); const y = V().crossVectors(x, d).normalize();
    const q = r * Math.pow(Math.sin(Math.PI * Math.min(1, .38 + t * .62)), .85);
    for (let j = 0; j < m; j++) { const w = j / m * Math.PI * 2; pos.push(p.x + (x.x * Math.cos(w) + y.x * Math.sin(w) * .62) * q, p.y + (x.y * Math.cos(w) + y.y * Math.sin(w) * .62) * q, p.z + (x.z * Math.cos(w) + y.z * Math.sin(w) * .62) * q); }
    if (i) for (let j = 0; j < m; j++) { const k = (i - 1) * m, j2 = (j + 1) % m; idx.push(k + j, k + m + j, k + j2, k + j2, k + m + j, k + m + j2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  // make sure normals point outward
  const nn = g.attributes.normal, p0 = curve.getPoint(.5), v = V(pos[7 * m * 3], pos[7 * m * 3 + 1], pos[7 * m * 3 + 2]).sub(p0);
  if (v.dot(V(nn.getX(7 * m), nn.getY(7 * m), nn.getZ(7 * m))) < 0) { for (let i = 0; i < idx.length; i += 3) [idx[i], idx[i + 1]] = [idx[i + 1], idx[i]]; g.setIndex(idx); g.computeVertexNormals(); }
  return mesh(g, mat(color, { roughness: .45 }), { ink: .012 });
}
function hair() {
  const h = group();
  const cap = new THREE.SphereGeometry(1.05, 40, 24, 0, Math.PI * 2, 0, Math.PI * .56); cap.rotateX(-.74);
  h.add(mesh(cap, mat(C.hair, { roughness: .5, side: THREE.DoubleSide }), { ink: 0, pos: [0, .06, -.05], scale: [1.0, 1.0, .98] }));
  const R = (i => () => { i = (i * 16807) % 2147483647; return i / 2147483647; })(77);
  // crown: rows of tall spikes swept to one side
  for (const [z, y, n, w, len] of [[.52, .74, 8, .74, .62], [.2, .9, 8, .82, .78], [-.18, .88, 8, .86, .78], [-.55, .64, 7, .8, .62]])
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1) * 2 - 1, x = t * w, by = y - t * t * .42, k = len * (.82 + R() * .4);
      const tip = [x * 1.32 + .16 + R() * .1, by + k * (1 - Math.abs(t) * .38), z * 1.15 + (R() - .5) * .12];
      h.add(spike([x * .92, by - .12, z], tip, [x * 1.2 - .08, by + k * .55, z * 1.1], .2, (i + (z > 0 ? 1 : 0)) % 3 === 0 ? C.hairHi : C.hair));
    }
  // fringe and sideburns
  for (const [x, l, c] of [[-.72, .34, 0], [-.48, .30, 1], [-.22, .26, 0], [.05, .28, 0], [.32, .27, 1], [.56, .32, 0], [.76, .36, 0]]) {
    const z = Math.sqrt(Math.max(0, 1 - x * x)) * .8;
    h.add(spike([x * .95, .78 - x * x * .3, z * .82], [x * 1.14 + .12, .80 - l - x * x * .12, z + .22], [x * 1.12, .86 - x * x * .25, z + .24], .15, c ? C.hairHi : C.hair));
  }
  for (const s of [-1, 1]) { h.add(spike([s * .93, .42, .16], [s * .97, -.3, .3], [s * 1.08, .1, .28], .13, C.hair)); h.add(spike([s * .9, .3, -.3], [s * .92, -.45, -.3], [s * 1.12, 0, -.35], .2, C.hair)); }
  for (let i = 0; i < 6; i++) { const x = (i / 5 * 2 - 1) * .7; h.add(spike([x, .1, -.85], [x * 1.05, -.62, -.72], [x * 1.1, -.1, -1.16], .22, C.hair)); }
  return h;
}

function longHair() {
  const h = group(), c = '#2b1d22', m = mat(c, { roughness: .45, side: THREE.DoubleSide });
  const cap = new THREE.SphereGeometry(1.06, 40, 24, 0, Math.PI * 2, 0, Math.PI * .56); cap.rotateX(-.72); h.add(mesh(cap, m, { ink: .012, pos: [0, .05, -.04] }));
  h.add(mesh(new THREE.SphereGeometry(1, 32, 24), c, { pos: [0, -.28, -.42], scale: [1.02, 1.22, .66] }));
  for (const s of [-1, 1]) { h.add(spike([s * .1, .98, .3], [s * 1.02, .0, .5], [s * .85, .9, .78], .26, c)); h.add(spike([s * .92, .42, .22], [s * .86, -1.15, .3], [s * 1.2, -.3, .3], .24, c)); }
  h.add(mesh(ball(.09), C.petrolL, { pos: [.86, .5, .56], ink: .008 })); return h;
}

/* ---------- character ---------- */
export class Avatar {
  constructor({ top = C.petrolM, sleeve, pants = C.pants, outfit = 'hoodie', glasses = true, beard = true, hairStyle = 'spiky' } = {}) {
    this.beard = beard;
    this.root = group(); this.mood = 'smile'; this.talk = 0; this.t = 0; this.nextBlink = 2; this.tilt = [0, 0, 0]; this.walk = 0;
    this.lookAt = [0, 0]; this.hands = { L: V(.72, .95, .15), R: V(-.72, .95, .15) }; this.want = { L: this.hands.L.clone(), R: this.hands.R.clone() };
    const topM = mat(top), slv = mat(sleeve || top), dark = mat(new THREE.Color(top).multiplyScalar(.72).getStyle());
    // legs
    this.legs = [1, -1].map(s => { const hip = group(); hip.position.set(s * .24, .82, 0);
      hip.add(mesh(caps(.2, .34), pants, { pos: [0, -.3, 0] }), mesh(ball(.25), C.white, { pos: [0, -.68, .1], scale: [.92, .56, 1.3] }), mesh(slab(.42, .6, .07, .2), '#dbe7ec', { pos: [0, -.79, .1], rot: [-Math.PI / 2, 0, 0], ink: .01 }));
      this.root.add(hip); return hip; });
    this.body = group(); this.root.add(this.body);
    const prof = [[.02, .7], [.36, .7], [.5, .76], [.53, .92], [.52, 1.15], [.47, 1.42], [.38, 1.62], [.2, 1.74], [.02, 1.76]].map(p => new THREE.Vector2(...p));
    this.body.add(mesh(new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(32), 40), topM, { scale: [1, 1, .8] }));
    this.body.add(mesh(caps(.13, .1), C.skinD, { pos: [0, 1.8, 0], ink: 0 }));
    if (outfit === 'hoodie') {
      const hem = new THREE.TorusGeometry(.49, .055, 12, 40); hem.rotateX(Math.PI / 2); this.body.add(mesh(hem, dark, { pos: [0, .77, 0], scale: [1, 1, .8] }));
      const hood = new THREE.TorusGeometry(.33, .13, 14, 36); hood.rotateX(Math.PI / 2 - .18); this.body.add(mesh(hood, dark, { pos: [0, 1.7, -.04], scale: [1.1, 1, .95] }));
      const pocket = slab(.46, .24, .06, .1); this.body.add(mesh(pocket, dark, { pos: [0, .98, .405], rot: [-.04, 0, 0], ink: .008 }));
      for (const s of [-1, 1]) this.body.add(mesh(caps(.018, .2), C.white, { pos: [s * .1, 1.42, .405], rot: [-.22, 0, 0], ink: 0 }));
    } else {
      if (outfit === 'suit') {
        const v = new THREE.Shape(); v.moveTo(-.2, .3); v.lineTo(.2, .3); v.lineTo(0, -.34); v.closePath();
        this.body.add(mesh(new THREE.ExtrudeGeometry(v, { depth: .02, bevelEnabled: false }), C.white, { pos: [0, 1.4, .37], rot: [-.24, 0, 0], ink: 0 }));
        for (const s of [-1, 1]) this.body.add(mesh(slab(.13, .62, .04, .03), dark, { pos: [s * .17, 1.38, .4], rot: [-.24, 0, s * -.3], ink: .008 }));
      }
      // shirt with collar, buttons and an optional lanyard or tie
      for (const s of [-1, 1]) this.body.add(mesh(slab(.24, .13, .04, .03), mat(C.white), { pos: [s * .12, 1.66, .29], rot: [-.5, s * .3, s * -.55], ink: .008 }));
      if (outfit === 'tie' || outfit === 'suit') { this.body.add(mesh(new THREE.ConeGeometry(.085, .56, 4), C.petrolD, { pos: [0, 1.28, .455], rot: [-.12 + Math.PI, Math.PI / 4, 0], ink: .008 }), mesh(ball(.055), C.petrolD, { pos: [0, 1.58, .37], ink: .008 })); }
      else for (let i = 0; i < 4; i++) this.body.add(mesh(ball(.022), C.white, { pos: [0, 1.46 - i * .17, .395 + i * .012], ink: 0 }));
      if (outfit === 'lanyard') { for (const s of [-1, 1]) this.body.add(mesh(tube([[s * .22, 1.66, .24], [s * .13, 1.4, .41], [0, 1.16, .45]], .018), C.petrolD, { ink: 0 }));
        this.body.add(mesh(slab(.2, .26, .03, .03), C.white, { pos: [0, 1.03, .455], ink: .008 }), mesh(slab(.1, .1, .01, .05, .004), C.petrolM, { pos: [0, 1.07, .475], ink: 0 })); }
    }
    // arms: two segments solved from the hand target
    this.arm = {};
    for (const [k, s] of [['L', 1], ['R', -1]]) {
      const up = mesh(caps(.135, .3), slv), lo = mesh(caps(.125, .28), slv), cuff = mesh(cyl(.135, .135, .08), dark, { ink: .01 }), hand = group(mesh(ball(.15), C.skin, { scale: [.95, 1.05, .85] }), mesh(caps(.045, .09), C.skin, { pos: [-s * .1, .06, .07], rot: [.3, 0, s * .7], ink: .008 }));
      this.arm[k] = { s, up, lo, cuff, hand }; this.body.add(up, lo, cuff, hand);
    }
    // head
    this.head = group(); this.head.position.set(0, 2.62, .02); this.root.add(this.head);
    const g = new THREE.SphereGeometry(1, 64, 48), p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const u0 = z > 0 ? x : Math.sign(x) * .985, v0 = z > 0 ? y : y * .4 + .3;
      uv.setXY(i, .5 + u0 * .5, .5 + v0 * .5); const d = Math.max(0, -y); x *= 1 - .34 * Math.pow(d, 1.5); z *= 1 - .16 * Math.pow(d, 1.5); if (y < 0) y *= 1.04; p.setXYZ(i, x, y, z * .94); }
    g.computeVertexNormals();
    this.cv = document.createElement('canvas'); this.cv.width = this.cv.height = S; this.g = this.cv.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    this.head.add(mesh(g, new THREE.MeshStandardMaterial({ map: this.tex, roughness: .7, emissive: '#ffffff', emissiveMap: this.tex, emissiveIntensity: .3 })));
    for (const s of [-1, 1]) this.head.add(mesh(ball(.2), C.skin, { pos: [s * .98, -.12, -.02], scale: [.55, 1, .8] }));
    this.hair = hairStyle === 'long' ? longHair() : hair(); this.head.add(this.hair);
    if (glasses) {
      const gl = group(), fm = mat('#121a30', { roughness: .28 });
      for (const s of [-1, 1]) {
        const w = .285, h = .245, e = 5, pts = []; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2, c = Math.cos(a), q = Math.sin(a); pts.push([s * .375 + Math.sign(c) * w * Math.pow(Math.abs(c), 2 / e), Math.sign(q) * h * Math.pow(Math.abs(q), 2 / e), 1.0 - Math.abs(s * .375 + c * w) * .17]); }
        gl.add(mesh(tube(pts, .036, true), fm, { ink: 0 }));
        const lens = new THREE.Mesh(new THREE.PlaneGeometry(.52, .44), new THREE.MeshBasicMaterial({ color: '#dff4fa', transparent: true, opacity: .1, depthWrite: false })); lens.position.set(s * .375, 0, .955); lens.rotation.y = s * .17; gl.add(lens);
        gl.add(mesh(tube([[s * .655, .1, .88], [s * .88, .1, .6], [s * 1.02, .04, .05]], .03), fm, { ink: 0 }));
      }
      gl.add(mesh(tube([[-.09, .05, 1.0], [0, .085, 1.03], [.09, .05, 1.0]], .03), fm, { ink: 0 })); gl.position.y = -.03; this.head.add(gl);
    }
    this.sig = ''; this.update(0);
  }
  pose({ L, R, mood, tilt, talk } = {}, now = false) {
    if (L) this.want.L.set(...L); if (R) this.want.R.set(...R); if (mood) this.mood = mood; if (tilt) this.tilt = tilt; if (talk != null) this.talking = talk;
    if (now) { this.hands.L.copy(this.want.L); this.hands.R.copy(this.want.R); this.update(0); } return this;
  }
  solve(k) {
    const a = this.arm[k], sh = V(a.s * .43, 1.5, 0), h = this.hands[k].clone(), l1 = .46, l2 = .46, d = h.clone().sub(sh); let len = d.length();
    if (len > l1 + l2 - .01) { len = l1 + l2 - .01; d.setLength(len); h.copy(sh).add(d); }
    const n = d.clone().normalize(), x = (l1 * l1 - l2 * l2 + len * len) / (2 * len), y = Math.sqrt(Math.max(0, l1 * l1 - x * x));
    const pole = V(a.s * .8, -.7, -.45); pole.addScaledVector(n, -pole.dot(n)).normalize();
    const el = sh.clone().addScaledVector(n, x).addScaledVector(pole, y), put = (m, p, q) => { m.position.copy(p).lerp(q, .5); m.quaternion.setFromUnitVectors(UP, q.clone().sub(p).normalize()); };
    put(a.up, sh, el); put(a.lo, el, h); const dir = h.clone().sub(el).normalize(); a.cuff.position.copy(h).addScaledVector(dir, -.05); a.cuff.quaternion.setFromUnitVectors(UP, dir);
    a.hand.position.copy(h).addScaledVector(dir, .07); a.hand.quaternion.copy(a.cuff.quaternion);
  }
  update(dt, still = false) {
    this.t += dt; const t = this.t, k = 1 - Math.exp(-dt * 7);
    this.hands.L.lerp(this.want.L, k); this.hands.R.lerp(this.want.R, k);
    const br = still ? 0 : Math.sin(t * 2) * .012, ho = this.mood === 'joy' && !still ? Math.abs(Math.sin(t * 5)) * .12 : 0;
    this.body.position.y = br; this.root.children.forEach(c => c); this.head.position.y = 2.62 + br * 1.8; this.root.userData.hop = ho;
    this.head.rotation.set(this.tilt[0] + (still ? 0 : Math.sin(t * 1.1) * .02), this.tilt[1] + (still ? 0 : Math.sin(t * .7) * .05), this.tilt[2] + (still ? 0 : Math.sin(t * .9) * .025));
    this.legs.forEach((l, i) => l.rotation.x = this.sit ? -1.42 : this.walk ? Math.sin(t * 8 + i * Math.PI) * .55 * this.walk : 0);
    if (t > this.nextBlink + .13) this.nextBlink = t + 2 + (Math.sin(t * 91) + 1) * 1.6;
    const blink = !still && t > this.nextBlink, talk = this.talking && !still ? Math.round((Math.sin(t * 13) * .5 + .5) * 3) / 3 : (this.talk || 0), sig = this.mood + blink + talk;
    if (sig !== this.sig) { this.sig = sig; drawFace(this.g, this.mood, blink, talk, this.beard); this.tex.needsUpdate = true; }
    this.solve('L'); this.solve('R');
  }
}

export function lights(scene, shadows = true) {
  scene.add(new THREE.HemisphereLight('#ffffff', '#d9e8ee', 2.3));
  const k = new THREE.DirectionalLight('#fff6ea', 2.1); k.position.set(3.5, 7, 6); k.castShadow = shadows; k.shadow.mapSize.set(1024, 1024); k.shadow.radius = 6; k.shadow.bias = -.0006; k.shadow.normalBias = .03;
  Object.assign(k.shadow.camera, { left: -7, right: 7, top: 7, bottom: -3, near: 1, far: 24 }); scene.add(k);
  const r = new THREE.DirectionalLight('#8fd0e2', 1.3); r.position.set(-5, 3, -4); scene.add(r); return k;
}
// Soft contact shadow that needs no floor.
export function blob(w = 1.6, d = .6, a = .3) {
  const m = picture(1, 1, x => { const g = x.createRadialGradient(.5, .5, 0, .5, .5, .5); g.addColorStop(0, `rgba(59,102,117,${a})`); g.addColorStop(1, 'rgba(59,102,117,0)'); x.fillStyle = g; x.fillRect(0, 0, 1, 1); }, 128);
  m.material = new THREE.MeshBasicMaterial({ map: m.material.map, transparent: true, depthWrite: false }); m.rotation.x = -Math.PI / 2; m.scale.set(w, d, 1); m.position.y = .012; return m;
}

/* ---------- the five steps ---------- */
export const props = {
  magnifier: () => group(mesh(new THREE.TorusGeometry(.36, .06, 14, 40), C.petrolD), new THREE.Mesh(new THREE.CircleGeometry(.34, 32), new THREE.MeshBasicMaterial({ color: '#d8f1f7', transparent: true, opacity: .42, depthWrite: false })), mesh(caps(.065, .34), C.gold, { pos: [.36, -.42, 0], rot: [0, 0, .72] })),
  board: (w, h, draw) => { const b = group(mesh(slab(w, h, .07, .07), C.paper), picture(w, h, draw)); b.children[1].position.z = .045; return b; },
  pin: c => group(mesh(new THREE.ConeGeometry(.13, .28, 24), c, { pos: [0, .14, 0], rot: [Math.PI, 0, 0], ink: .01 }), mesh(ball(.15), c, { pos: [0, .33, 0], ink: .01 }), mesh(ball(.06), C.white, { pos: [0, .34, .11], ink: 0 })),
  pencil: () => { const p = group(mesh(cyl(.075, .075, .9, 6), C.gold), mesh(new THREE.ConeGeometry(.075, .2, 6), C.wood, { pos: [0, -.55, 0] }), mesh(new THREE.ConeGeometry(.028, .07, 6), C.ink, { pos: [0, -.62, 0], ink: 0 }), mesh(cyl(.08, .08, .08), '#b9c9d0', { pos: [0, .48, 0], ink: .008 }), mesh(cyl(.078, .078, .13), C.coral, { pos: [0, .58, 0] })); return p; },
  star: () => { const s = new THREE.Shape(); for (let i = 0; i < 8; i++) { const r = i % 2 ? .08 : .27, a = i / 8 * Math.PI * 2 + Math.PI / 2; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } return mesh(new THREE.ExtrudeGeometry(s, { depth: .04, bevelSize: .02, bevelThickness: .02, bevelSegments: 2 }), C.gold, { ink: .008 }); },
};
export function step(i) {
  const g = group(), P = props; let a;
  const put = (o, ...p) => { at(o, ...p); g.add(o); return o; };
  if (i === 0) { a = new Avatar({ top: C.petrolM }); a.pose({ R: [-.62, .72, .2], L: [.82, 1.82, .8], mood: 'wow', tilt: [0, .12, 0] }, true); const m = put(P.magnifier(), .52, 2.52, 1.32); m.rotation.z = .05; m.scale.setScalar(.95); }
  if (i === 1) { a = new Avatar({ top: '#e4eef2' }); at(a.root, .75, 0, 0, -.12); a.pose({ R: [-1.05, 1.62, .35], L: [.68, .74, .15], talk: 1, tilt: [0, -.22, 0] }, true);
    const b = put(P.board(1.75, 1.45, (x, w, h) => { x.strokeStyle = '#d3e6ec'; x.lineWidth = .02; for (let k = 1; k < 5; k++) { x.beginPath(); x.moveTo(0, k * h / 5); x.lineTo(w, k * h / 5); x.moveTo(k * w / 5, 0); x.lineTo(k * w / 5, h); x.stroke(); } }), -1.3, 1.75, .3, .22);
    b.add(mesh(tube([[-.58, -.36, .08], [-.3, .02, .1], [-.02, -.2, .1], [.26, -.12, .1], [.56, .22, .08]], .035), C.petrolL, { ink: .008 }));
    [[-.58, -.36, C.coral], [0, -.19, C.gold], [.56, .22, C.petrol]].forEach(([x, y, c]) => { const p = P.pin(c); p.position.set(x, y, .12); b.add(p); }); }
  if (i === 2) { a = new Avatar({ top: C.petrol }); at(a.root, -.7, 0, 0, .15); a.pose({ L: [.95, 1.5, .5], R: [-.35, 1.12, .55], mood: 'focus', tilt: [.03, .22, 0] }, true);
    const b = put(P.board(1.35, 1.6, () => {}), 1.25, 1.12, .3, -.18); b.add(mesh(tube([[-.42, -.5, .07], [.02, -.42, .08], [.08, -.12, .08], [-.18, .1, .08], [.02, .36, .08], [.38, .46, .07]], .042), C.petrolM, { ink: .008 }), mesh(ball(.1), C.petrolL, { pos: [-.42, -.5, .08], ink: .01 }), mesh(ball(.09), C.coral, { pos: [.38, .46, .08], ink: .01 }));
    const p = put(P.pencil(), 1.86, 2.12, .62); p.rotation.set(0, 0, -.5); }
  if (i === 3) { a = new Avatar({ top: '#e4eef2' }); at(a.root, .75, 0, 0, -.12); a.pose({ R: [-1.05, 1.62, .35], L: [.75, .8, .2], talk: 1, tilt: [0, -.2, 0], mood: 'smile' }, true);
    const b = put(group(mesh(slab(1.9, 1.3, .12, .1), C.petrol), mesh(slab(1.66, 1.06, .02, .05, .005), '#d5ebf1', { pos: [0, 0, .07], ink: 0 }), mesh(ball(.27), C.white, { pos: [0, .06, .1], scale: [1, 1, .3] }), mesh(new THREE.ConeGeometry(.14, .06, 3), C.petrol, { pos: [.02, .06, .2], rot: [Math.PI / 2, Math.PI / 2, 0], ink: 0 }), mesh(caps(.03, 1.3), C.white, { pos: [0, -.38, .1], rot: [0, 0, Math.PI / 2], ink: 0 }), mesh(caps(.034, .78), C.coral, { pos: [-.26, -.38, .12], rot: [0, 0, Math.PI / 2], ink: 0 })), -1.35, 1.75, .3, .22); void b; }
  if (i === 4) { a = new Avatar({ top: C.petrolM }); at(a.root, .95, 0, 0, -.05); a.pose({ L: [.98, 2.05, .2], R: [-.98, 2.05, .2], mood: 'joy' }, true);
    [[.5, C.petrolL], [.85, '#aecdd7'], [1.25, C.petrolM], [1.75, C.petrolD]].forEach(([h, c], k) => put(mesh(slab(.36, h, .36, .05), c), -1.75 + k * .43, h / 2 + .03, .1)); put(P.star(), -.46, 2.12, .15); }
  const s = blob(1.9, .9, .34); s.position.x = a.root.position.x; g.add(s); g.userData.avatar = a; g.add(a.root); return g;
}
