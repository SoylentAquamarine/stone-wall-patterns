// Wayra, the guide: an original character, built from simple shapes. He speaks Spanish.
import * as THREE from './three.module.min.js';
import { dress } from './world.js';

const skin = 0x8a5638;
const mat = (color, rough = .8, extra = {}) => dress(new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra }));
const add = (parent, geo, m, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => {
  const o = new THREE.Mesh(geo, m);
  o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; o.receiveShadow = true;
  parent.add(o); return o;
};
const ball = new THREE.SphereGeometry(1, 32, 24);
const cap = (r, l) => new THREE.CapsuleGeometry(r, l, 8, 18);

function weave() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d'), bands = ['#7d1f2b', '#7d1f2b', '#d99a2b', '#1f4e5f', '#7d1f2b', '#e6d9bd', '#7d1f2b', '#3d6b3a', '#d99a2b', '#7d1f2b', '#5a1420', '#7d1f2b'];
  let y = 0;
  bands.forEach((b, i) => {
    const h = [70, 20, 14, 46, 16, 10, 60, 40, 12, 80, 44, 100][i];
    g.fillStyle = b; g.fillRect(0, y, 512, h);
    if (h > 38 && i % 3 === 0 || i === 7) for (let x = 0; x < 512; x += 32) {
      g.fillStyle = i === 3 ? '#e6d9bd' : '#d99a2b';
      const m = y + h / 2, q = Math.min(11, h / 3);
      g.beginPath(); g.moveTo(x + 16, m - q); g.lineTo(x + 16 + q, m); g.lineTo(x + 16, m + q); g.lineTo(x + 16 - q, m); g.fill();
    }
    y += h;
  });
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,240,210'},.07)`; g.fillRect(Math.random() * 512, Math.random() * 512, 3, 1); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.x = 3; t.anisotropy = 8;
  return t;
}

// how low the hair grows: high over the forehead, down past the ears at the back
const hairline = z => z > 0 ? .08 + .44 * Math.min(1, z / .6) : .1 + .55 * Math.max(-1, z / .8);

function hair() {
  // short hair: many small locks that lie along the head, combed back from the forehead
  const pos = [], nor = [], uv = [], idx = [], S = 3, K = 4;
  let seed = 4; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let n = 0; n < 2500; n++) {
    const a = rnd() * Math.PI * 2, y = -.45 + rnd() * 1.45, c = Math.sqrt(Math.max(0, 1 - y * y)), d = new THREE.Vector3(Math.cos(a) * c, y, Math.sin(a) * c);
    if (y < hairline(d.z) + rnd() * .05) continue;
    const p = d.clone().multiply(new THREE.Vector3(.1015, .1265, .1095)), v = new THREE.Vector3((rnd() - .5) * .5 + d.x * .25, -.1, -1); v.addScaledVector(d, -v.dot(d)).normalize().addScaledVector(d, .2 + rnd() * .12).normalize();
    const len = .026 + rnd() * .022, base = pos.length / 3, r0 = .005 + rnd() * .0024;
    for (let s = 0; s <= S; s++) {
      const t = s / S, up = Math.abs(v.y) > .9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0), e1 = new THREE.Vector3().crossVectors(v, up).normalize(), e2 = new THREE.Vector3().crossVectors(v, e1);
      for (let k = 0; k < K; k++) { const q = k / K * Math.PI * 2, o = e1.clone().multiplyScalar(Math.cos(q)).addScaledVector(e2, Math.sin(q)), r = r0 * (1 - t * .8); pos.push(p.x + o.x * r, p.y + o.y * r, p.z + o.z * r); nor.push(o.x, o.y, o.z); uv.push(k / K, t); }
      if (s < S) for (let k = 0; k < K; k++) { const i = base + s * K + k, j = base + s * K + (k + 1) % K; idx.push(i, j, i + K, j, j + K, i + K); }
      p.addScaledVector(v, len / S); v.addScaledVector(d, -.14).normalize();
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const cg = new THREE.SphereGeometry(1, 64, 48), cp = cg.attributes.position; for (let i = 0; i < cp.count; i++) { const x = cp.getX(i), y = cp.getY(i), z = cp.getZ(i), k = Math.min(1, Math.max(0, (y - hairline(z) - .01) / .12)), q = .93 + k * .1; cp.setXYZ(i, x * .1015 * q, y * .1265 * q, z * .1095 * q); } cg.computeVertexNormals();
  const scalp = new THREE.Mesh(cg, mat(0x1d140f, .9)), locks = new THREE.Mesh(g, dress(new THREE.MeshStandardMaterial({ color: 0x2a1d16, roughness: .55 }), {
    move: 'transformed.x+=sin(uTime*2.1+position.y*14.)*.0012*uv.y;',
    color: 'diffuseColor.rgb*=.75+.9*vLU.y;', ink: 'ln=smoothstep(.1,.5,abs(dot(normalize(normal),normalize(vViewPosition))));'
  })); scalp.add(locks); locks.castShadow = true; return scalp;
}

export class Guide {
  constructor() {
    const g = this.root = new THREE.Group(), S = mat(skin, .62), dark = mat(0x4b4a45), shirt = mat(0xe4dcc8), white = mat(0xf3efe6, .35), leather = mat(0x4a2f1d);
    this.legs = [-1, 1].map(s => {
      const l = new THREE.Group(); l.position.set(s * .105, .78, 0); g.add(l);
      add(l, new THREE.CylinderGeometry(.094, .069, .42, 20), dark, 0, -.19, 0);
      const k = new THREE.Group(); k.position.y = -.4; l.add(k);
      add(k, ball, dark, 0, 0, 0, .069, .069, .069);
      add(k, new THREE.CylinderGeometry(.068, .058, .33, 20), dark, 0, -.165, 0);
      add(k, ball, leather, 0, -.345, .045, .056, .045, .118);
      l.userData.knee = k; return l;
    });
    const body = this.body = new THREE.Group(); body.position.y = .78; g.add(body);
    const turn = (prof, m, gap, grow) => { const g = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r + grow, y)), 56, gap, Math.PI * 2 - gap * 2); g.scale(1.1, 1, .76); return add(body, g, m); };
    const cut = [[.054, .6], [.075, .572], [.14, .548], [.188, .5], [.203, .43], [.196, .28], [.182, .12], [.186, -.02], [.19, -.07]];
    shirt.side = THREE.DoubleSide; turn(cut, shirt, 0, 0);
    turn(cut.slice(1), dress(new THREE.MeshStandardMaterial({ map: weave(), roughness: .95, side: THREE.DoubleSide })), .36, .009);
    add(body, ball, dark, 0, -.06, 0, .196, .1, .14);
    for (let i = 0; i < 4; i++) add(body, ball, leather, 0, .44 - i * .12, [.152, .15, .143, .139][i], .0075, .0075, .004);
    // arms
    this.arms = [-1, 1].map(s => {
      const a = new THREE.Group(); a.position.set(s * .222, .468, 0); body.add(a);
      add(a, cap(.055, .2), shirt, 0, -.125, 0);
      const e = new THREE.Group(); e.position.y = -.28; a.add(e);
      add(e, cap(.047, .05), shirt, 0, -.035, 0); add(e, cap(.036, .17), S, 0, -.12, 0);
      const h = new THREE.Group(); h.position.y = -.25; e.add(h);
      add(h, ball, S, 0, -.03, 0, .036, .05, .022);
      for (let i = 0; i < 4; i++) { const f = add(h, cap(.0088, .045), S, (i - 1.5) * .018, -.098, 0); f.rotation.z = (i - 1.5) * .09; }
      const t = add(h, cap(.01, .035), S, -s * .04, -.045, .01); t.rotation.z = -s * .75;
      a.userData = { elbow: e, side: s }; return a;
    });
    // head
    add(body, cap(.047, .08), S, 0, .6, 0);
    const hd = this.head = new THREE.Group(); hd.position.y = .762; body.add(hd);
    const hg = new THREE.SphereGeometry(1, 48, 36), hp = hg.attributes.position;
    for (let i = 0; i < hp.count; i++) {
      let x = hp.getX(i), y = hp.getY(i), z = hp.getZ(i);
      const jaw = Math.max(0, -y), brow = Math.exp(-((y - .22) ** 2) / .02) * Math.max(0, z), sock = Math.exp(-(((Math.abs(x) - .36) ** 2) / .03 + ((y - .05) ** 2) / .025)) * (z > 0 ? 1 : 0), cheek = Math.exp(-(((Math.abs(x) - .48) ** 2) / .05 + ((y + .25) ** 2) / .05)) * (z > 0 ? 1 : 0);
      x *= 1 - jaw * jaw * .3; z *= 1 - jaw * .08; z += brow * .05 - sock * .13 + cheek * .06;
      hp.setXYZ(i, x * .1, y * .125, z * .108);
    }
    hg.computeVertexNormals();
    add(hd, hg, S);
    [-1, 1].forEach(s => {
      const e = add(hd, ball, S, s * .1, .0, -.004, .013, .03, .02); e.rotation.y = s * .3;
      const eye = new THREE.Group(); eye.position.set(s * .036, .012, .084); hd.add(eye);
      add(eye, ball, white, 0, 0, 0, .0158, .0138, .013);
      add(eye, ball, mat(0x3b2010, .2), 0, 0, .0088, .0085, .0085, .0052);
      add(eye, ball, mat(0x050505, .08), 0, 0, .0116, .0045, .0045, .003);
      const lid = add(eye, new THREE.SphereGeometry(1, 20, 12, 0, 6.3, 0, 1.25), S, 0, .001, 0, .0176, .0162, .0152);
      (this.lids ||= []).push(lid);
      const b = add(hd, cap(.0036, .03), mat(0x1c120d), s * .037, .04, .0985); b.rotation.set(.1, s * .35, Math.PI / 2 - s * .07);
      (this.brows ||= []).push(b);
    });
    add(hd, cap(.0125, .035), S, 0, -.008, .108).rotation.x = -.28;
    add(hd, ball, S, 0, -.028, .113, .0165, .0125, .0145);
    [-1, 1].forEach(s => add(hd, ball, S, s * .0125, -.03, .105, .009, .008, .0095));
    this.mouth = add(hd, ball, mat(0x2a0c0a), 0, -.069, .0865, .019, .003, .011);
    this.lip = add(hd, new THREE.TorusGeometry(.036, .0042, 8, 24, 1.3), mat(0x7a3f30, .5), 0, -.036, .0925); this.lip.rotation.z = -Math.PI / 2 - .65; // a small smile
    this.hair = hair(); this.hair.position.y = .012; this.hair.castShadow = true; hd.add(this.hair);
    // satchel
    const hug = v => Math.sign(v) * Math.abs(v) ** .72, loop = []; for (let i = 0; i < 40; i++) { const q = i / 40 * Math.PI * 2, c = hug(Math.cos(q)); loop.push(new THREE.Vector3(.045 - c * .185, .25 + c * .325, hug(Math.sin(q)) * .162)); }
    add(body, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(loop, true), 90, .008, 6, true), leather);
    const bag = new THREE.Group(); bag.position.set(.245, -.1, .02); bag.rotation.y = Math.PI / 2; body.add(bag);
    add(bag, ball, leather, 0, 0, 0, .088, .078, .036); add(bag, new THREE.BoxGeometry(.15, .1, .058), leather, 0, .015, 0); add(bag, ball, mat(0xb08d4a, .4), 0, -.02, .037, .009, .009, .006);
    this.talk = 0; this.walking = 0; this.t = 0; this.target = new THREE.Vector3(); this.look = new THREE.Vector3(); this.point = null; this.phase = 0;
    this.root.scale.setScalar(1.05);
  }
  update(dt, eye) {
    this.t += dt; const t = this.t, p = this.root.position;
    const to = this.target.clone().sub(p); to.y = 0; const dist = to.length();
    const going = dist > .08;
    this.walking += ((going ? 1 : 0) - this.walking) * Math.min(1, dt * 6);
    if (going) { p.addScaledVector(to.normalize(), Math.min(dist, dt * (dist > 9 ? 9 : 2.6))); this.phase += dt * (dist > 9 ? 13 : 7.2); }
    const face = going ? Math.atan2(to.x, to.z) : Math.atan2(eye.x - p.x, eye.z - p.z);
    let da = face - this.root.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); this.root.rotation.y += da * Math.min(1, dt * 5);
    const w = this.walking, s = Math.sin(this.phase);
    this.legs.forEach((l, i) => { const q = i ? s : -s; l.rotation.x = q * .55 * w; l.userData.knee.rotation.x = Math.max(0, -q) * .9 * w; });
    this.body.position.y = .78 + Math.abs(Math.cos(this.phase)) * .025 * w + Math.sin(t * 1.7) * .004;
    this.body.rotation.y = s * .08 * w + Math.sin(t * 1.3) * .05 * this.talk;
    // big gestures while talking, one arm toward the wall when there is something to show
    let side = 0;
    if (this.point && !going) { const local = this.root.worldToLocal(this.point.clone()); side = local.x < 0 ? -1 : 1; }
    this.arms.forEach((a, i) => {
      const sd = a.userData.side, k = this.talk * (1 - w), wave = Math.sin(t * 3.1 + i * 2.1), wave2 = Math.sin(t * 4.7 + i);
      const show = side === sd ? k : 0;
      const rx = (i ? -s : s) * .5 * w - k * (1 - show) * (.75 + .35 * wave) - show * .35, rz = sd * (.13 + k * (1 - show) * (.3 + .15 * wave2) + show * (1.25 + .12 * wave));
      a.rotation.x += (rx - a.rotation.x) * Math.min(1, dt * 7); a.rotation.z += (rz - a.rotation.z) * Math.min(1, dt * 7);
      const el = -.25 - k * (1 - show) * (1.0 + .45 * wave2) - .3 * w - show * .1;
      a.userData.elbow.rotation.x += (el - a.userData.elbow.rotation.x) * Math.min(1, dt * 8);
    });
    const o = this.talk * (.35 + .65 * Math.abs(Math.sin(t * 9.3) * Math.sin(t * 5.1 + 1)));
    this.mouth.scale.y = .003 + o * .011; this.lip.position.y = -.036 - o * .011;
    this.brows.forEach((b, i) => b.position.y = .04 + this.talk * .008 * (.5 + .5 * Math.sin(t * 2.3)));
    const bl = (t % 3.7) < .13 ? 1 : 0; this.lids.forEach(l => l.rotation.x = .06 + bl * 1.3);
    this.head.rotation.set(Math.sin(t * 2.2) * .05 * this.talk, side * .25 * this.talk * Math.max(0, Math.sin(t * .8)), Math.sin(t * 1.9) * .06 * this.talk);
  }
}
