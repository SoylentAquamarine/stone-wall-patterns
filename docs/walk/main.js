import * as THREE from './three.module.min.js';
import { U, dress, sky, ground, mountains, grass, height, STREET } from './world.js';
import { Guide } from './guide.js';
import { speak, hush, language, selector } from './voice.js';

const $ = id => document.getElementById(id), Q = new URLSearchParams(location.search);
const touch = matchMedia('(pointer:coarse)').matches;
let quality = Q.get('q') || localGet('q') || (touch ? 'low' : 'high');
function localGet(k) { try { return localStorage.getItem('walk-' + k); } catch { return null; } }
const HI = quality === 'high';

const renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, HI ? 2 : 1.25));
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(62, 1, .08, 900);
scene.fog = new THREE.FogExp2(0xb4c6d4, .0034);

const SUN = new THREE.Vector3(.55, .62, .35).normalize(), sun = new THREE.DirectionalLight(0xffe9c8, 3.7);
sun.castShadow = true; sun.shadow.mapSize.set(HI ? 4096 : 2048, HI ? 4096 : 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02;
Object.assign(sun.shadow.camera, { left: -19, right: 19, top: 19, bottom: -19, near: 1, far: 90 });
scene.add(sun, sun.target, new THREE.HemisphereLight(0xbfd6ee, 0x6b5c45, .75));
const dome = sky(); scene.add(dome);
{ // soft light from the sky
  const s = new THREE.Scene(); s.add(sky());
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(s, .04, .1, 1000).texture; scene.environmentIntensity = .42;
}
scene.add(ground(), mountains());

// ---------- loading ----------
let need = 0, got = 0;
const tick = () => { got++; $('bar').style.width = Math.round(got / need * 100) + '%'; };
const image = src => { need++; return new Promise((ok, no) => { const i = new Image(); i.onload = () => { tick(); ok(i); }; i.onerror = no; i.src = src; }); };
const tex = async (src, srgb) => { const t = new THREE.Texture(await image(src)); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; return t; };
const meta = await (await fetch('tex/walls.json')).json();
const cache = {};
const pack = k => cache[k] ||= Promise.all([tex(`tex/${k}-c.jpg`, true), tex(`tex/${k}-n.jpg`), tex(`tex/${k}-l.png`), tex(`tex/${k}-h.png`)]);

const nubs = [], solids = [];   // solids: boxes the visitor can't walk through
const stoneFill = dress(new THREE.MeshStandardMaterial({ color: 0x6f6a60, roughness: 1 }), { color: 'diffuseColor.rgb*=.55+.8*fbm(vWP.xy*2.+vWP.z*1.7)*(.7+.6*vn(vWP.yz*17.+vWP.x*9.));' });

// A wall with real depth: each stone bulges, joints sink in, nubs stick out.
async function wall(key, h, { depth = .4, flip = false, detail = 1 } = {}) {
  const [c, n, l, hm] = await pack(key), w = h * meta[key].aspect, img = hm.image;
  const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height;
  const g2 = cv.getContext('2d', { willReadFrequently: true }); g2.drawImage(img, 0, 0);
  const px = g2.getImageData(0, 0, cv.width, cv.height).data;
  const at = (u, v) => { const x = Math.min(cv.width - 1.001, u * (cv.width - 1)), y = Math.min(cv.height - 1.001, v * (cv.height - 1)), i = x | 0, j = y | 0, a = x - i, b = y - j, q = (p, r) => px[(r * cv.width + p) * 4]; return ((q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b) / 255; };
  const step = (HI ? .028 : .055) / detail, nx = Math.min(900, Math.round(w / step)), ny = Math.round(h / step);
  const geo = new THREE.PlaneGeometry(w, h, nx, ny).translate(0, h / 2, 0), p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) p.setZ(i, at(uv.getX(i), 1 - uv.getY(i)) * depth);
  const mat = dress(new THREE.MeshStandardMaterial({ map: c, normalMap: n, normalScale: new THREE.Vector2(1.15, 1.15), alphaMap: hm, alphaTest: .012, roughness: .93, side: THREE.DoubleSide }), {
    line: l, color: 'diffuseColor.rgb*=mix(.62,1.12,smoothstep(.05,.42,texture2D(alphaMap,vLU).g));'
  });
  const mesh = new THREE.Mesh(geo, mat); mesh.castShadow = mesh.receiveShadow = true;
  mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaMap: hm, alphaTest: .012, side: THREE.DoubleSide });
  const grp = new THREE.Group(); grp.add(mesh); if (flip) grp.scale.x = -1;
  grp.userData = { w, h };
  meta[key].nubs.forEach(([u, v, k]) => nubs.push({ grp, x: (u - .5) * w, y: (1 - v) * h, z: at(Math.min(1, u), Math.min(1, v)) * depth + .03, k, r: key.endsWith('long-wall') ? .15 : .2 }));
  return grp;
}
const box = (w, h, d, x, y, z, m = stoneFill, parent = scene) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y + h / 2, z); b.castShadow = b.receiveShadow = true; parent.add(b); return b; };

// ---------- 1. Sacsayhuamán: a zigzag like the real terraces ----------
const H1 = 4.9, zig = [], seq = ['sacsayhuaman-01', 'sacsayhuaman-02', 'sacsayhuaman-03-snake', 'sacsayhuaman-04-duck', 'sacsayhuaman-05-paw'];
const turf = dress(new THREE.MeshStandardMaterial({ roughness: 1 }), {
  color: 'float n=fbm(vWP.xz*.5),f=fbm(vWP.xz*6.+vWP.y*3.);vec3 gr=mix(vec3(.17,.20,.07),vec3(.34,.31,.12),n)*(.6+.8*f);vec3 di=vec3(.33,.26,.18)*(.6+.8*f);diffuseColor.rgb=mix(di,gr,step(.5,normalize(cross(dFdx(vWP),dFdy(vWP))).y));', ink: 'ln=.9;'
});
const slope = dress(new THREE.MeshStandardMaterial({ roughness: 1 }), {
  color: 'float n=fbm(vWP.xz*.4+vWP.y*.3),f=fbm(vWP.xz*5.+vWP.y*5.);diffuseColor.rgb=mix(mix(vec3(.17,.20,.07),vec3(.36,.32,.13),n),vec3(.36,.30,.22),smoothstep(.62,.74,fbm(vWP.zy*.8+3.)))*(.55+.85*f);', ink: 'ln=.9;' });
async function tier(level, order, flip) {
  const back = level * 6.4, base = level * 4.15; let z = 5, x = -5.2 - back; const line = [[-75, z + .2]], jobs = [], zs = z;
  line.push([x, z]);
  order.forEach((k, i) => {
    const w = H1 * meta[k].aspect, a = (i % 2 ? -1 : 1) * .34, nx = x - Math.sin(a) * w, nz = z - Math.cos(a) * w, cx = (x + nx) / 2, cz = (z + nz) / 2;
    jobs.push(wall(k, H1, { depth: .5, flip, detail: level ? .6 : 1 }).then(g => {
      g.position.set(cx, base - (k.includes('snake') && !level ? .62 : .12), cz); g.rotation.y = Math.PI / 2 + a; scene.add(g); if (!level) zig.push([k, cx, cz, a]);
    }));
    if (!level) solids.push([Math.min(x, nx) - 9, Math.min(z, nz), Math.max(x, nx) + .55, Math.max(z, nz), [x, z, nx, nz]]);
    x = nx; z = nz; line.push([x, z]);
  });
  line.push([-75, z]);
  const s = new THREE.Shape(line.map(([a, b]) => new THREE.Vector2(a - .06, -b)));
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: H1 - .75, bevelEnabled: false }).rotateX(-Math.PI / 2), turf);
  m.position.y = base - .1; m.castShadow = m.receiveShadow = true; scene.add(m);
  // grassy hillsides close off both ends of the terraces
  if (!level) [[zs + 11, 1], [z - 11.5, 1]].forEach(([hz]) => {
    const g = new THREE.SphereGeometry(1, 72, 36), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const k = 1 + .07 * Math.sin(p.getX(i) * 7 + p.getZ(i) * 4) + .05 * Math.sin(p.getZ(i) * 11 + p.getY(i) * 5); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); }
    g.computeVertexNormals();
    const hill = new THREE.Mesh(g, slope); hill.scale.set(27, 14, 13.5); hill.position.set(-33, -1.5, hz); hill.castShadow = hill.receiveShadow = true; scene.add(hill);
  });
  await Promise.all(jobs);
}
const plaster = dress(new THREE.MeshStandardMaterial({ color: 0xe6ddcb, roughness: 1 }), { color: 'diffuseColor.rgb*=.78+.3*fbm(vWP.zy*vec2(1.3,.6)+vWP.x)-.14*smoothstep(.55,.8,fbm(vWP.zy*vec2(3.,.35)));' });
const tile = dress(new THREE.MeshStandardMaterial({ color: 0x9a4f31, roughness: .95 }), {
  color: 'float tc=vWP.z*5.;diffuseColor.rgb*=(.55+.6*pow(abs(sin(tc*3.1416)),.6))*(.7+.6*h21(floor(vec2(tc,vWP.y*7.))));', ink: 'ln=.55+.45*smoothstep(.05,.2,abs(fract(vWP.z*5.)-.5));' });
const wood = dress(new THREE.MeshStandardMaterial({ color: 0x274c5e, roughness: .7 }));

// ---------- 2. A Cusco street ----------
async function street() {
  const L = await wall('cusco-05-long-wall', 4.3, { depth: .3 }), zc = (STREET[0] + STREET[1]) / 2, len = L.userData.w;
  L.position.set(-3.1, -.05, zc); L.rotation.y = Math.PI / 2; scene.add(L);
  solids.push([-14, zc - len / 2, -2.65, zc + len / 2]);
  box(5, 7.4, len + .02, -5.65, -.1, zc, plaster);
  const C = await wall('cusco-04-coricancha', 4.1, { depth: .16 }), cw = C.userData.w;
  for (let i = 0; i < 4; i++) {
    const g = i ? C.clone() : C; g.position.set(3.1, -.05, zc + len / 2 - cw * (i + .5)); g.rotation.y = -Math.PI / 2; scene.add(g);
  }
  const rl = cw * 4; solids.push([2.75, zc + len / 2 - rl, 14, zc + len / 2]);
  box(5, 6.9, rl, 5.65, -.1, zc + len / 2 - rl / 2, plaster);
  [[-1, len, zc, 7.35], [1, rl, zc + len / 2 - rl / 2, 6.85]].forEach(([s, l, z, y]) => {
    const r = new THREE.Mesh(new THREE.BoxGeometry(4.2, .14, l + .6), tile); r.position.set(s * 4.3, y + .5, z); r.rotation.z = -s * -.42; r.castShadow = r.receiveShadow = true; scene.add(r);
    for (let i = 0; i < l / 4.4 - .6; i++) {
      const wz = z + l / 2 - 2.2 - i * 4.4; box(.12, 1.25, .95, s * 3.12, 5.0, wz, wood); box(.55, .1, 1.35, s * 2.98, 4.86, wz, wood);
      for (let b = 0; b < 5; b++) box(.03, .55, .03, s * 2.74, 4.94, wz - .56 + b * .28, wood);
    }
  });
}
// ---------- 3. Ollantaytambo: walk through the gateway ----------
async function ollanta() {
  const z = -103, g = await wall('ollantaytambo-02-gate', 4.6, { depth: .22 }), w = g.userData.w, x0 = -(.529 - .5) * w;
  g.position.set(x0, -.08, z); scene.add(g);
  const b = g.clone(); b.rotation.y = Math.PI; b.position.x = -b.position.x; b.position.z = z - 1.1; scene.add(b);
  const X = u => x0 + (u - .5) * w, fill = (u0, u1, v0, v1) => box((u1 - u0) * w, (v1 - v0) * 4.6, 1.0, X((u0 + u1) / 2), v0 * 4.6 - .08, z - .55);
  fill(.045, .425, .06, .985); fill(.425, .69, .79, .965); fill(.645, .72, .05, .8); fill(.72, .88, .1, .58);
  solids.push([-30, z - 1.4, X(.436), z + .4], [X(.632), z - 1.4, 30, z + .4]);
  const rub = dress(new THREE.MeshStandardMaterial({ color: 0x7d7263, roughness: 1 }), { color: 'diffuseColor.rgb*=.5+fbm(vWP.xy*3.+vWP.z);' });
  const rock = new THREE.IcosahedronGeometry(1, 2), rp = rock.attributes.position;
  for (let i = 0; i < rp.count; i++) { const f = .8 + .3 * Math.sin(rp.getX(i) * 5 + rp.getY(i) * 3) * Math.cos(rp.getZ(i) * 4); rp.setXYZ(i, rp.getX(i) * f, rp.getY(i) * f, rp.getZ(i) * f); }
  rock.computeVertexNormals();
  const R = new THREE.InstancedMesh(rock, rub, 520), o = new THREE.Object3D(); let n = 0;
  for (const s of [-1, 1]) for (let i = 0; i < 260; i++) {
    const t = Math.random(), top = 3.3 - t * 1.2; o.position.set((s < 0 ? X(.03) : X(.93)) + s * t * 13, Math.random() * top, z - .5 + (Math.random() - .5) * .8);
    o.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6); o.scale.set(.34 + Math.random() * .3, .2 + Math.random() * .16, .34 + Math.random() * .25); o.updateMatrix(); R.setMatrixAt(n++, o.matrix);
  }
  R.castShadow = R.receiveShadow = true; scene.add(R);
  const t = await wall('ollantaytambo-01', 4.8, { depth: .36 }); t.position.set(-4.4, -.1, -116); t.rotation.y = Math.PI / 2 - .12; scene.add(t); solids.push([-14, -120, -3.6, -112]);
  const bank = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20), slope); bank.scale.set(5.5, 3.3, 7.5); bank.position.set(-9.6, -.4, -116); bank.receiveShadow = true; scene.add(bank);
  const berm = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 20), slope); berm.scale.set(1.5, 1.95, 2.5); berm.position.set(-4.1, -.25, -112.3); berm.receiveShadow = true; scene.add(berm);
}
// ---------- 4. Other places ----------
async function stand(key, h, x, z, ry, depth) {
  const g = await wall(key, h, { depth }), w = g.userData.w; g.position.set(x, .22, z); g.rotation.y = ry; scene.add(g);
  const hold = new THREE.Group(); hold.position.copy(g.position); hold.rotation.y = ry; scene.add(hold);
  box(w - .04, h - .04, .8, 0, .02, -.36, stoneFill, hold); box(w + .5, .34, 1.7, 0, -.34, -.2, stoneFill, hold);
  const r = w / 2 + .3; solids.push([x - Math.abs(Math.cos(ry)) * r - .5, z - Math.abs(Math.sin(ry)) * r - .5, x + Math.abs(Math.cos(ry)) * r + .5, z + Math.abs(Math.sin(ry)) * r + .5]);
}
// ---------- 5. Shared images on stone slabs ----------
const PICS = [['bag-assyria', -1, -167], ['bag-olmec', 1, -167], ['bag-jiroft', -1, -173.5], ['cats-gebel', 1, -173.5], ['cats-indus', -1, -180], ['cats-persia', 1, -180], ['cats-sayburc', -1, -186.5], ['staff-tiwanaku', 1, -186.5]];
async function slab([k, s, z]) {
  const t = await tex(`../img/motifs/${k}.jpg`, true), a = t.image.width / t.image.height, h = Math.min(2.5, 3.1 / a), w = h * a, g = new THREE.Group();
  g.position.set(s * 4.1, 0, z); g.rotation.y = -s * (Math.PI / 2 - .42); scene.add(g);
  box(w + .5, h + 1.15, .42, 0, -.1, -.24, stoneFill, g);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), dress(new THREE.MeshStandardMaterial({ map: t, roughness: .8 }), {
    ink: 'float e=dot(diffuseColor.rgb,vec3(.33));ln=clamp(1.-length(vec2(dFdx(e),dFdy(e)))*9.,0.,1.);' }));
  m.position.set(0, .62 + h / 2, -.02); m.receiveShadow = true; g.add(m);
  solids.push([s * 4.1 - 1.3, z - 1.5, s * 4.1 + 1.3, z + 1.5]);
}

const TREES = 26;
function trees() { // eucalyptus-like trees, away from the path
  const trunk = new THREE.CylinderGeometry(.09, .2, 6, 8).translate(0, 3, 0), leaf = new THREE.IcosahedronGeometry(1, 3), lp = leaf.attributes.position;
  for (let i = 0; i < lp.count; i++) { const f = .72 + .4 * Math.abs(Math.sin(lp.getX(i) * 7) * Math.cos(lp.getY(i) * 6 + lp.getZ(i) * 5)); lp.setXYZ(i, lp.getX(i) * f, lp.getY(i) * f * 1.25, lp.getZ(i) * f); }
  leaf.computeVertexNormals();
  const T = new THREE.InstancedMesh(trunk, dress(new THREE.MeshStandardMaterial({ color: 0x8d7f6c, roughness: 1 })), TREES);
  const F = new THREE.InstancedMesh(leaf, dress(new THREE.MeshStandardMaterial({ color: 0x4a5f3a, roughness: .9 }), {
    move: '#ifdef USE_INSTANCING\ntransformed.xz+=sin(uTime*1.1+instanceMatrix[3].x+position.y*2.)*.05;\n#endif', color: 'diffuseColor.rgb*=.35+1.1*vn(vWP.xz*6.+vWP.y*7.);' }), TREES * 6);
  const o = new THREE.Object3D(); let f = 0, tn = 0;
  for (let i = 0; i < TREES; i++) {
    const s = i % 2 ? 1 : -1, z = s > 0 ? 8 - i * 8.2 : -118 - i * 3.4, x = s * (13 + Math.random() * 18), k = .9 + Math.random() * .7;
    if (s > 0 && z < STREET[0] + 5 && z > STREET[1] - 4) { continue; }
    o.rotation.set(0, Math.random() * 6, 0); o.position.set(x, height(x, z) - .1, z); o.scale.setScalar(k); o.updateMatrix(); T.setMatrixAt(tn++, o.matrix);
    for (let j = 0; j < 6; j++) { o.position.set(x + (Math.random() - .5) * 2.1 * k, height(x, z) + (3.6 + j * .72) * k, z + (Math.random() - .5) * 2.1 * k); o.scale.setScalar((1.35 - j * .13) * k); o.updateMatrix(); F.setMatrixAt(f++, o.matrix); }
  }
  F.count = f; T.count = tn; [T, F].forEach(m => { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); });
}

// ---------- stops and what Wayra says ----------
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const STOPS = [
  { name: 'Sacsayhuamán', at: [2, 5.6], look: V(-3.2, 2.0, .2), guide: [-.7, .6], point: V(-4, 2, 2),
    es: '¡Allillanchu! ¡Bienvenidos! Soy Wayra, que en quechua significa viento. ¡Con este pelo, ya ven por qué! Estas son piedras de Sacsayhuamán. No hay dos iguales, ¡y encajan sin mortero!',
    en: "Hello! Welcome! I'm Wayra, which means wind in Quechua. With this hair, you can see why! These are stones from Sacsayhuamán. No two are the same, and they fit together without mortar!" },
  { name: 'The snake', at: [2.6, -11.2], look: V(-3.2, 1.8, -17.2), guide: [.2, -17], point: V(-4, 2, -15),
    es: '¡Miren bien! ¿Ven una serpiente en estas piedras? Muchos visitantes la ven. ¿La hicieron a propósito? Todavía no lo sabemos.',
    en: 'Look closely! Do you see a snake in these stones? Many visitors do. Did they make it on purpose? We still don\'t know.' },
  { name: 'The paw', at: [2.2, -30.2], look: V(-3.8, 2.2, -34), guide: [-.3, -35.2], point: V(-4, 2.6, -33),
    es: '¡La garra del puma! O quizás un sol que sale entre las montañas. ¡Es como mirar las nubes!',
    en: "The puma's paw! Or maybe a sun rising between the mountains. It's like looking at clouds!" },
  { name: 'Cusco street', at: [.9, -66], look: V(-3, 2.4, -70.5), guide: [-1.1, -69.3], point: V(-3, 1.6, -71),
    es: 'Miren el muro del palacio de Inca Roca en Cusco. En esta foto, los bultos claros que pudimos medir están cerca de la base de las piedras. En nuestra muestra, las piedras con dos bultos claros se ven más anchas en promedio que las que tienen uno.',
    en: 'Look at the Inca Roca palace wall in Cusco. In this photo, the clear nubs we could measure sit low on the stones. In our sample, stones with two clear nubs look wider on average than stones with one.' },
  { name: 'Ollantaytambo gate', at: [.2, -95.5], look: V(-.5, 2.2, -103), guide: [-1.7, -99.6], point: V(-2.4, 3, -103),
    es: 'Esta es la puerta de Ollantaytambo. En la foto, los bultos claros que medimos están en el cuarto inferior de sus piedras. Quizás los constructores apoyaban palancas en algunos bultos para mover los bloques. ¡Pasen, pasen!',
    en: 'This is the Ollantaytambo gateway. In the photo, the clear nubs we measured sit in the bottom quarter of their stones. Builders may have used levers against some nubs to shift the blocks. Come in, come in!' },
  { name: 'Giant blocks', at: [1.7, -113.2], look: V(-4.2, 2.3, -116.6), guide: [-1.1, -117.9], point: V(-4.3, 1.4, -115.5),
    es: '¡Miren los bultos del muro de la terraza! En esta foto, cuatro piedras tienen dos bultos claros cada una y una piedra tiene un solo bulto claro.',
    en: 'Look at the nubs on the terrace wall! In this photo, four stones have two clear nubs each, and one stone has a single clear nub.' },
  { name: 'Easter Island', at: [.5, -130], look: V(5, 2, -134), guide: [1.9, -133.6], point: V(5, 2, -134),
    es: 'Isla de Pascua. ¡Una piedra pequeña entre cuatro gigantes! Tal vez fue la última que pusieron.',
    en: 'Easter Island. One small stone between four giants! Maybe it was the last one they put in.' },
  { name: 'The Greek walls', at: [.6, -145], look: V(-4, 2.4, -149.5), guide: [-.9, -148.4], point: V(-5, 2.5, -150),
    es: 'En esta foto de Dídima trazamos veinte bloques. Cuatro tienen un solo bulto claro cada uno y hay dos marcas dudosas. Los bultos claros están más o menos a media altura, más arriba que en las fotos de Perú que medimos.',
    en: 'We traced twenty blocks in this photo of Didyma. Four have one clear nub each, and two marks are uncertain. The clear nubs sit roughly halfway up, higher than in the photos from Peru that we measured.' },
  { name: 'The handbags', at: [0, -161.5], look: V(-1.6, 1.9, -168.5), guide: [1.1, -165.6], point: V(-4, 1.8, -167),
    es: '¿Bolsos de mano? En Asiria era un balde para rituales. En México, quizás una bolsa de incienso. Se parecen, ¡pero no son lo mismo!',
    en: "Handbags? In Assyria it was a bucket for rituals. In Mexico, perhaps an incense pouch. They look alike, but they aren't the same thing!" },
  { name: 'The big cats', at: [-.4, -175.2], look: V(2.4, 1.8, -181), guide: [.2, -179], point: V(4, 1.8, -180),
    es: '¡Una persona entre dos fieras! Los arqueólogos lo llaman el Señor de los Animales. Aparece en Egipto, en Irán y en el valle del Indo. ¡Gracias por caminar conmigo!',
    en: 'A person between two wild beasts! Archaeologists call it the Master of Animals. It appears in Egypt, in Iran and in the Indus Valley. Thank you for walking with me!' }
];

await Promise.all([tier(0, seq, false), tier(1, [seq[3], seq[1], seq[0], seq[2], seq[3]], false), tier(2, [seq[1], seq[2], seq[3], seq[0], seq[1]], false),
  street(), ollanta(), stand('vinapu-01', 4.1, 5.4, -134.5, -Math.PI / 2 + .35, .14), stand('didyma-01', 5.4, -5.2, -150.5, Math.PI / 2 - .4, .2),
  stand('delphi-01', 4.3, 5.6, -151.5, -Math.PI / 2 + .3, .16), ...PICS.map(slab)]);
trees(); scene.add(grass(HI ? 60000 : 20000));
const guide = new Guide(); guide.root.position.set(-.7, 0, .6); scene.add(guide.root);

// nub markers
scene.updateMatrixWorld(true);
const rings = new THREE.Group(); rings.visible = false; scene.add(rings);
{ const g = new THREE.TorusGeometry(1, .13, 10, 40), a = new THREE.MeshBasicMaterial({ color: 0xff6a2b, toneMapped: false }), b = new THREE.MeshBasicMaterial({ color: 0x58b7e8, toneMapped: false });
  nubs.forEach(n => { const m = new THREE.Mesh(g, n.k === 'c' ? a : b); m.position.set(n.x, n.y, n.z).applyMatrix4(n.grp.matrixWorld); n.grp.getWorldQuaternion(m.quaternion); m.scale.setScalar(n.r); rings.add(m); }); }

// ---------- moving around ----------
let yaw = 0, pitch = 0, stop = -1, glide = null, drawing = false, wipeTo = -2, sound = true, started = false;
const pos = V(1.2, 1.66, 8), vel = V(0, 0, 0), keys = {}, stick = { x: 0, y: 0 };
addEventListener('keydown', e => { keys[e.code] = 1; if (e.target.tagName !== 'BUTTON' && e.code === 'Space') { next(); e.preventDefault(); } if (e.code === 'KeyL') draw(); if (e.code === 'KeyN') marks(); });
addEventListener('keyup', e => keys[e.code] = 0); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; });
const cv = $('view'); let drag = null;
cv.addEventListener('pointerdown', e => { if (drag) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); if (glide && glide.t > .97) glide = null; });
cv.addEventListener('pointermove', e => { if (!drag || drag.id !== e.pointerId) return; const k = touch ? .0052 : .0036; yaw += (e.clientX - drag.x) * k; pitch = Math.max(-1.2, Math.min(1.25, pitch + (e.clientY - drag.y) * k)); drag.x = e.clientX; drag.y = e.clientY; if (glide) glide.free = true; });
['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, () => drag = null));
const pad = $('pad'), knob = $('knob'); let pid = null;
const padMove = e => { const r = pad.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } stick.x = x; stick.y = y; knob.style.transform = `translate(${x * R * .55}px,${y * R * .55}px)`; };
pad.addEventListener('pointerdown', e => { pid = e.pointerId; pad.setPointerCapture(pid); padMove(e); }); pad.addEventListener('pointermove', e => { if (e.pointerId === pid) padMove(e); });
['pointerup', 'pointercancel'].forEach(n => pad.addEventListener(n, () => { pid = null; stick.x = stick.y = 0; knob.style.transform = ''; }));

function collide(p) {
  p.x = Math.max(-12, Math.min(12, p.x)); p.z = Math.max(-196, Math.min(13, p.z));
  for (const [x0, z0, x1, z1, seg] of solids) {
    if (seg) { // zigzag: stay in front of the wall line
      const [ax, az, bx, bz] = seg; if (p.z > az || p.z < bz) continue;
      const t = (p.z - az) / (bz - az), wx = ax + (bx - ax) * t + 1.15; if (p.x < wx) p.x = wx; continue;
    }
    const m = .4; if (p.x > x0 - m && p.x < x1 + m && p.z > z0 - m && p.z < z1 + m) {
      const d = [p.x - x0 + m, x1 + m - p.x, p.z - z0 + m, z1 + m - p.z], i = d.indexOf(Math.min(...d));
      if (i === 0) p.x = x0 - m; else if (i === 1) p.x = x1 + m; else if (i === 2) p.z = z0 - m; else p.z = z1 + m;
    }
  }
}
// ---------- talking ----------
let talkUntil = 0, said = null;
function say(s) {
  said = s; const es = language() === 'es'; $('es').hidden = !es; $('es').textContent = s.es; $('en').textContent = s.en; $('talk').hidden = false;
  talkUntil = speak(s, sound, () => talkUntil = performance.now() + 150);
}
selector($('lang'), () => { if (said && !$('talk').hidden) say(said); });
const quiet = () => { talkUntil = 0; hush(); };
function go(i, jump) {
  stop = (i + STOPS.length) % STOPS.length; const s = STOPS[stop];
  quiet(); $('talk').hidden = true;
  const to = V(s.at[0], 1.66, s.at[1]), d = Math.hypot(to.x - pos.x, to.z - pos.z);
  const dir = s.look.clone().sub(to), ty = Math.atan2(-dir.x, -dir.z), tp = Math.atan2(dir.y, Math.hypot(dir.x, dir.z));
  glide = { from: pos.clone(), to, y0: yaw, y1: ty, p0: pitch, p1: tp, t: jump ? 1 : 0, dur: Math.max(2.4, Math.min(9, d / 3.6)), said: false };
  guide.target.set(s.guide[0], 0, s.guide[1]); if (jump) guide.root.position.copy(guide.target); guide.point = s.point;
  $('place').textContent = s.name; $('next').textContent = stop === STOPS.length - 1 ? 'Back to start' : 'Next stop';
  document.querySelectorAll('#stops button').forEach((b, k) => b.setAttribute('aria-current', k === stop));
}
const next = () => go(stop + 1);
function draw() { drawing = !drawing; wipeTo = drawing ? 900 : -2; $('draw').setAttribute('aria-pressed', drawing); $('draw').textContent = drawing ? 'Show photos' : 'Show line drawing'; }
function marks() { rings.visible = !rings.visible; $('nubs').setAttribute('aria-pressed', rings.visible); }
$('next').onclick = next; $('draw').onclick = draw; $('nubs').onclick = marks;
$('sound').onclick = () => { sound = !sound; $('sound').textContent = sound ? 'Voice on' : 'Voice off'; $('sound').setAttribute('aria-pressed', sound); if (!sound) hush(); talkUntil = Math.min(talkUntil, performance.now() + 2500); };
$('quality').textContent = HI ? 'Use lighter graphics' : 'Use best graphics';
$('quality').onclick = () => { try { localStorage.setItem('walk-q', HI ? 'low' : 'high'); } catch {} const u = new URL(location); u.searchParams.set('q', HI ? 'low' : 'high'); location = u; };
STOPS.forEach((s, i) => { const b = document.createElement('button'); b.textContent = s.name; b.onclick = () => { go(i); $('menu').open = false; }; $('stops').append(b); });
$('go').onclick = () => { started = true; $('start').hidden = true; $('hud').hidden = false; pad.hidden = !touch; go(0); if (glide) glide.dur = 3; };

function size() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.fov = camera.aspect < 1 ? 74 : 60; camera.updateProjectionMatrix(); }
addEventListener('resize', size); size();

const ease = t => t * t * (3 - 2 * t); let last = performance.now(), bob = 0;
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; U.uTime.value += dt;
  if (glide) {
    const g = glide; g.t = Math.min(1, g.t + dt / g.dur); const e = ease(g.t);
    pos.lerpVectors(g.from, g.to, e); pos.x += Math.sin(e * Math.PI) * (.35 - (g.from.x + g.to.x) / 2) * .8;
    if (!g.free) {
      const go = Math.hypot(g.to.x - g.from.x, g.to.z - g.from.z) > 6, a = go ? Math.min(1, g.t * 4) : 0, b = ease(Math.max(0, (g.t - .62) / .38));
      const ahead = g.to.z < g.from.z ? 0 : Math.PI, mix = (p, q, k) => p + Math.atan2(Math.sin(q - p), Math.cos(q - p)) * k;
      const mid = go ? mix(g.y0, ahead, ease(a)) : g.y0; yaw = mix(mid, g.y1, go ? b : e); pitch = (g.p0 * (1 - ease(a))) * (1 - b) + g.p1 * (go ? b : e);
    }
    if (g.t > .97 && !g.said) { g.said = true; if (started) say(STOPS[stop]); }
    if (g.t >= 1) glide = null;
  }
  const f = (keys.KeyW || keys.ArrowUp || 0) - (keys.KeyS || keys.ArrowDown || 0) - stick.y, r = (keys.KeyD || 0) - (keys.KeyA || 0) + stick.x;
  yaw += ((keys.ArrowLeft || 0) - (keys.ArrowRight || 0)) * dt * 1.7;
  if (Math.abs(f) + Math.abs(r) > .05) { if (glide && glide.said !== true) say(STOPS[stop]); glide = null; }
  const sp = keys.ShiftLeft ? 5.4 : 2.9, sn = Math.sin(yaw), cs = Math.cos(yaw);
  vel.lerp(V((-sn * f + cs * r) * sp, 0, (-cs * f - sn * r) * sp), Math.min(1, dt * 9));
  if (!glide) { pos.addScaledVector(vel, dt); collide(pos); }
  bob += (glide ? 1 : Math.min(1, vel.length() / 2.5)) * dt * 7;
  camera.position.set(pos.x, 1.66 + height(pos.x, pos.z) + Math.sin(bob) * .018, pos.z); camera.rotation.set(pitch, yaw, 0, 'YXZ');
  U.uEye.value.copy(camera.position); dome.position.set(pos.x, 0, pos.z);
  const u = U.uWipe; if (u.value < wipeTo) u.value = Math.min(wipeTo, u.value + dt * (6 + Math.max(0, u.value) * 1.3)); else if (u.value > wipeTo) { u.value = Math.max(wipeTo, Math.min(u.value, 60) - dt * (7 + Math.min(u.value, 60) * .9)); }
  const sx = Math.round(pos.x / 2) * 2, sz = Math.round((pos.z + Math.cos(yaw) * -7) / 2) * 2;
  sun.target.position.set(sx - Math.sin(yaw) * 5, 1, sz); sun.position.copy(sun.target.position).addScaledVector(SUN, 42);
  guide.talk += ((now < talkUntil && !glide || now < talkUntil ? 1 : 0) - guide.talk) * Math.min(1, dt * 6); guide.update(dt, camera.position);
  if (now > talkUntil + 5000 && !$('talk').hidden && talkUntil) $('talk').hidden = true;
  const pulse = 1 + .12 * Math.sin(now / 260); if (rings.visible) rings.children.forEach((m, i) => m.scale.setScalar(nubs[i].r * pulse));
  renderer.render(scene, camera);
}
$('go').disabled = false; $('go').textContent = 'Start walking'; $('barwrap').hidden = true;
go(0, true); glide = null; pos.set(2.2, 1.66, 9.5); yaw = .52; pitch = .1; stop = -1; $('talk').hidden = true;
if (Q.has('test')) window.T = { info: () => JSON.stringify(renderer.info.render), STOPS, camera, scene, renderer, U, guide, rings, frame, set(i, w = -2, talk = 1) { const s = STOPS[i]; go(i, true); glide = null; pos.copy(V(s.at[0], 1.66, s.at[1])); const d = s.look.clone().sub(pos); yaw = Math.atan2(-d.x, -d.z); pitch = Math.atan2(d.y, Math.hypot(d.x, d.z)); $('start').hidden = true; $('hud').hidden = false; wipeTo = w; U.uWipe.value = w; $('es').textContent = s.es; $('en').textContent = s.en; $('talk').hidden = false; talkUntil = 1e12; for (let k = 0; k < 25; k++) frame(last + 40); } };
else renderer.setAnimationLoop(frame);
