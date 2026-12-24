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

function hair() {
  // several hundred tapering, curling locks thrown up and back
  const pos = [], nor = [], uv = [], idx = [], S = 7, K = 5;
  let seed = 4; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let n = 0; n < 620; n++) {
    const a = rnd() * Math.PI * 2, el = Math.asin(.02 + rnd() * .98);
    let d = new THREE.Vector3(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el));
    if (d.z > .55 && d.y < .62) continue;               // leave the face clear
    if (d.y < .25 && d.z > .1) continue;                 // and the cheeks
    const p = d.clone().multiply(new THREE.Vector3(.098, .118, .112));
    const len = .13 + rnd() * .15 + (d.y > .5 ? .07 : 0), v = d.clone().multiplyScalar(1).add(new THREE.Vector3((rnd() - .5) * .9, .75 + rnd() * .5, -.35 + (rnd() - .5) * .6)).normalize();
    const curl = new THREE.Vector3((rnd() - .5) * 2.4, (rnd() - .7) * 1.6, (rnd() - .5) * 2.2), base = pos.length / 3, r0 = .0085 + rnd() * .007;
    for (let s = 0; s <= S; s++) {
      const t = s / S, up = Math.abs(v.y) > .9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
      const e1 = new THREE.Vector3().crossVectors(v, up).normalize(), e2 = new THREE.Vector3().crossVectors(v, e1);
      for (let k = 0; k < K; k++) {
        const q = k / K * Math.PI * 2, o = e1.clone().multiplyScalar(Math.cos(q)).addScaledVector(e2, Math.sin(q)), r = r0 * (1 - t * .93);
        pos.push(p.x + o.x * r, p.y + o.y * r, p.z + o.z * r); nor.push(o.x, o.y, o.z); uv.push(k / K, t);
      }
      if (s < S) for (let k = 0; k < K; k++) { const i = base + s * K + k, j = base + s * K + (k + 1) % K; idx.push(i, j, i + K, j, j + K, i + K); }
      p.addScaledVector(v, len / S); v.addScaledVector(curl, .16).normalize();
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return new THREE.Mesh(g, dress(new THREE.MeshStandardMaterial({ color: 0x2a1d16, roughness: .55 }), {
    move: 'transformed.x+=sin(uTime*2.1+position.y*14.)*.012*uv.y;transformed.z+=cos(uTime*1.6+position.x*18.)*.01*uv.y;',
    color: 'diffuseColor.rgb*=.75+.9*vLU.y;', ink: 'ln=smoothstep(.1,.5,abs(dot(normalize(normal),normalize(vViewPosition))));'
  }));
}

export class Guide {
  constructor() {
    const g = this.root = new THREE.Group(), S = mat(skin, .62), dark = mat(0x2b2f38), white = mat(0xf3efe6, .35), leather = mat(0x4a2f1d);
    this.legs = [-1, 1].map(s => {
      const l = new THREE.Group(); l.position.set(s * .105, .78, 0); g.add(l);
      add(l, cap(.088, .26), dark, 0, -.2, 0);
      const k = new THREE.Group(); k.position.y = -.4; l.add(k);
      add(k, cap(.066, .24), dark, 0, -.15, 0);
      add(k, ball, leather, 0, -.345, .05, .062, .04, .13);
      l.userData.knee = k; return l;
    });
    const body = this.body = new THREE.Group(); body.position.y = .78; g.add(body);
    add(body, ball, mat(0xe9e0cc), 0, .24, 0, .235, .33, .19);
    // poncho
    const prof = [[.075, .58], [.13, .565], [.215, .52], [.265, .44], [.3, .3], [.325, .14], [.342, -.02], [.35, -.1]].map(p => new THREE.Vector2(...p));
    const pg = new THREE.LatheGeometry(prof, 64), pp = pg.attributes.position;
    for (let i = 0; i < pp.count; i++) {
      const x = pp.getX(i), y = pp.getY(i), z = pp.getZ(i), a = Math.atan2(z, x), low = Math.max(0, .5 - y);
      const f = 1 + low * .13 * Math.sin(a * 9) + low * .06 * Math.sin(a * 17 + 1);
      pp.setXYZ(i, x * f * 1.06, y - low * .1 * Math.cos(a * 2), z * f * .8);
    }
    pg.computeVertexNormals();
    this.poncho = add(body, pg, dress(new THREE.MeshStandardMaterial({ map: weave(), roughness: .95, side: THREE.DoubleSide }), {
      move: 'transformed.xz*=1.+sin(uTime*1.8+position.y*9.+position.x*4.)*.012*smoothstep(.5,-.1,position.y);'
    }));
    // arms
    this.arms = [-1, 1].map(s => {
      const a = new THREE.Group(); a.position.set(s * .235, .46, .02); body.add(a);
      add(a, cap(.056, .2), mat(0xe9e0cc), 0, -.13, 0);
      const e = new THREE.Group(); e.position.y = -.28; a.add(e);
      add(e, cap(.043, .17), S, 0, -.11, 0);
      const h = new THREE.Group(); h.position.y = -.25; e.add(h);
      add(h, ball, S, 0, -.03, 0, .036, .05, .022);
      for (let i = 0; i < 4; i++) { const f = add(h, cap(.0088, .045), S, (i - 1.5) * .018, -.098, 0); f.rotation.z = (i - 1.5) * .09; }
      const t = add(h, cap(.01, .035), S, -s * .04, -.045, .01); t.rotation.z = -s * .75;
      a.userData = { elbow: e, side: s }; return a;
    });
    // head
    add(body, cap(.052, .07), S, 0, .6, 0);
    const hd = this.head = new THREE.Group(); hd.position.y = .775; body.add(hd);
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
      add(eye, ball, white, 0, 0, 0, .0175, .0165, .014);
      add(eye, ball, mat(0x3b2010, .2), 0, 0, .0095, .0088, .0088, .0055);
      add(eye, ball, mat(0x050505, .08), 0, 0, .0125, .0045, .0045, .003);
      const lid = add(eye, new THREE.SphereGeometry(1, 20, 12, 0, 6.3, 0, 1.25), S, 0, .001, 0, .0195, .019, .0165);
      (this.lids ||= []).push(lid);
      const b = add(hd, cap(.0068, .034), mat(0x1c120d), s * .038, .046, .1); b.rotation.set(.1, s * .3, Math.PI / 2 - s * .16);
      (this.brows ||= []).push(b);
    });
    add(hd, cap(.0125, .035), S, 0, -.008, .108).rotation.x = -.28;
    add(hd, ball, S, 0, -.03, .117, .019, .014, .016);
    [-1, 1].forEach(s => add(hd, ball, S, s * .014, -.032, .108, .0105, .009, .011));
    this.mouth = add(hd, ball, mat(0x2a0c0a), 0, -.068, .0925, .026, .004, .013);
    this.lip = add(hd, ball, mat(0x7a3f30, .5), 0, -.075, .093, .024, .0062, .011);
    [-1, 1].forEach(s => { const m = add(hd, cap(.0068, .034), mat(0x2a1d16), s * .02, -.052, .105); m.rotation.set(0, s * .35, Math.PI / 2 - s * .38); });
    const goat = add(hd, ball, mat(0x2a1d16), 0, -.112, .078, .022, .02, .018); goat.rotation.x = .4;
    this.hair = hair(); this.hair.position.y = .012; this.hair.castShadow = true; hd.add(this.hair);
    // satchel
    add(body, new THREE.TorusGeometry(.33, .011, 8, 60), leather, 0, .2, .02, .82, 1.15, .75).rotation.set(0, .0, .62);
    add(body, new THREE.BoxGeometry(.2, .17, .07, 2, 2, 2), leather, .33, -.09, .1).rotation.y = 1.1;
    this.talk = 0; this.walking = 0; this.t = 0; this.target = new THREE.Vector3(); this.look = new THREE.Vector3(); this.point = null; this.phase = 0;
    this.root.scale.setScalar(1.04);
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
    this.mouth.scale.y = .004 + o * .0135; this.lip.position.y = -.074 - o * .013;
    this.brows.forEach((b, i) => b.position.y = .046 + this.talk * .008 * (.5 + .5 * Math.sin(t * 2.3)));
    const bl = (t % 3.7) < .13 ? 1 : 0; this.lids.forEach(l => l.rotation.x = -.35 + bl * 1.5);
    this.head.rotation.set(Math.sin(t * 2.2) * .05 * this.talk, side * .25 * this.talk * Math.max(0, Math.sin(t * .8)), Math.sin(t * 1.9) * .06 * this.talk);
  }
}
