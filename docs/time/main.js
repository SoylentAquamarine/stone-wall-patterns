import * as THREE from '../walk/three.module.min.js';
import { U, dress, sky } from '../walk/world.js';
import { Guide } from '../walk/guide.js';
import { speak, hush, language, selector } from '../walk/voice.js';
import { Condor } from '../visit/condor.js';
import { TIMES, stones, DIG, axis, polar } from './stones.js';

const $ = id => document.getElementById(id), Q = new URLSearchParams(location.search), touch = matchMedia('(pointer:coarse)').matches;
const HI = (Q.get('q') || (touch ? 'low' : 'high')) === 'high';
const renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, HI ? 2 : 1.25));
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(60, 1, .08, 1200);
scene.fog = new THREE.FogExp2(0xbccad3, .0021);
const SUN = new THREE.Vector3(.55, .62, .35).normalize(), sun = new THREE.DirectionalLight(0xffe6c4, 3.5);
sun.castShadow = true; sun.shadow.mapSize.setScalar(HI ? 4096 : 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;
Object.assign(sun.shadow.camera, { left: -27, right: 27, top: 27, bottom: -27, near: 1, far: 140 });
scene.add(sun, sun.target, new THREE.HemisphereLight(0xc4d8ea, 0x5f6144, .8));
const dome = sky(); scene.add(dome);
{ const s = new THREE.Scene(); s.add(sky()); scene.environment = new THREE.PMREMGenerator(renderer).fromScene(s, .04, .1, 1000).texture; scene.environmentIntensity = .4; }

// ---------- the earthwork ----------
let dig = 1;
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const bump = (r, c, w) => Math.exp(-(((r - c) / w) ** 2));
const land = (x, z) => .5 * Math.sin(x * .013 + 1) * Math.sin(z * .011) + Math.max(0, Math.hypot(x, z) - 130) * .03 * Math.sin(x * .008 + z * .006);
function rough(x, z) { // ditch, banks and causeways
  const r = Math.hypot(x, z); if (r < 38 || r > 60) return 0;
  const along = x * axis[0] + z * axis[1], side = Math.abs(-x * axis[1] + z * axis[0]), gate = along > 0 ? smooth(4, 8, side) : 1, south = z > 0 ? smooth(1.2, 3, Math.abs(x)) : 1;
  return (bump(r, 45.8, 1.9) * 1.7 - bump(r, 50.5, 1.8) * 1.75 + bump(r, 54.2, 1.3) * .45) * gate * south;
}
const height = (x, z) => land(x, z) + rough(x, z) * dig;
const gGeo = new THREE.PlaneGeometry(1000, 1000, 1, 1);
{ // fine mesh near the stones, coarse far away
  const M = HI ? 320 : 200, v = [], uv = [], ix = [], f = t => { const s = Math.sign(t), a = Math.abs(t); return s * (a * 78 + a ** 5 * 422); };
  for (let j = 0; j <= M; j++) for (let i = 0; i <= M; i++) { const x = f(i / M * 2 - 1), z = f(j / M * 2 - 1); v.push(x, 0, z); uv.push(0, 0); if (i < M && j < M) { const a = j * (M + 1) + i; ix.push(a, a + M + 1, a + 1, a + 1, a + M + 1, a + M + 2); } }
  gGeo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); gGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); gGeo.setIndex(ix);
}
const base = [], ridge = []; { const p = gGeo.attributes.position; for (let i = 0; i < p.count; i++) { base.push(land(p.getX(i), p.getZ(i))); ridge.push(rough(p.getX(i), p.getZ(i))); } }
const digU = { value: 1 };
function mould() { const p = gGeo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, base[i] + ridge[i] * dig); p.needsUpdate = true; gGeo.computeVertexNormals(); digU.value = dig; }
mould(); gGeo.computeBoundingSphere();
const gMat = dress(new THREE.MeshStandardMaterial({ roughness: 1 }), {
  color: `float n=fbm(vWP.xz*.11),f=fbm(vWP.xz*2.4),ff=vn(vWP.xz*34.),r=length(vWP.xz);
    vec3 grass=mix(vec3(.115,.17,.05),vec3(.25,.27,.10),smoothstep(.3,.72,n))*(.62+.62*f)*(.74+.5*ff);
    vec3 chalk=mix(vec3(.74,.73,.67),vec3(.55,.52,.43),f)*(.85+.25*ff);
    float cut=smoothstep(42.6,44.4,r+(f-.5)*2.)*smoothstep(55.8,54.,r+(f-.5)*2.);
    float side=abs(-vWP.x*${axis[1].toFixed(4)}+vWP.z*${axis[0].toFixed(4)}),al=vWP.x*${axis[0].toFixed(4)}+vWP.z*${axis[1].toFixed(4)};
    cut*=1.-step(0.,al)*smoothstep(7.,4.5,side);
    diffuseColor.rgb=mix(grass,chalk,cut*smoothstep(.35,.95,uDig));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.27,.22,.14)*(.7+.6*f),smoothstep(17.5,14.,r)*smoothstep(.42,.6,f)*.4);`,
  bump: `{float b0=vn(vWP.xz*19.);vec3 dn=vec3(b0-vn(vWP.xz*19.+vec2(.6,0.)),0.,b0-vn(vWP.xz*19.+vec2(0.,.6)));normal=normalize(normal+(viewMatrix*vec4(dn*.45,0.)).xyz);}`,
  ink: '{vec2 g=abs(fract(vWP.xz*.2)-.5)/fwidth(vWP.xz*.2);ln=.86+.14*smoothstep(0.,1.2,min(g.x,g.y));ln=min(ln,.35+.65*smoothstep(.0,.05,1.-normalize(cross(dFdx(vWP),dFdy(vWP))).y)*0.+ln*.65);}'
});
const patched = gMat.onBeforeCompile; gMat.onBeforeCompile = s => { patched(s); s.uniforms.uDig = digU; s.fragmentShader = 'uniform float uDig;\n' + s.fragmentShader; };
const groundMesh = new THREE.Mesh(gGeo, gMat); groundMesh.receiveShadow = true; groundMesh.frustumCulled = false; scene.add(groundMesh);

// 56 Aubrey Holes
const pits = new THREE.Group(); scene.add(pits);
{ const disc = new THREE.CircleGeometry(.52, 28).rotateX(-Math.PI / 2), rim = new THREE.TorusGeometry(.6, .13, 8, 28).rotateX(Math.PI / 2);
  const dark = dress(new THREE.MeshStandardMaterial({ color: 0x15120d, roughness: 1 }), { ink: 'ln=.15;' }), white = dress(new THREE.MeshStandardMaterial({ color: 0xb9b5a4, roughness: 1 }), { ink: 'ln=.8;' });
  for (let i = 0; i < 56; i++) { const [x, z] = polar(50.3 + 3.2 + i * 360 / 56, 41.8), y = land(x, z); const a = new THREE.Mesh(disc, dark), b = new THREE.Mesh(rim, white); a.position.set(x, y + .035, z); b.position.set(x, y + .02, z); b.scale.y = .8; b.receiveShadow = true; pits.add(a, b); } }

// ---------- stones ----------
const sarsenTex = kind => ({
  color: `float n=fbm(vWP.xy*1.7+vWP.zz*1.3+vSeed*7.),f=fbm(vWP.xz*6.+vWP.y*5.+vSeed*3.),g=vn(vWP.zy*26.+vWP.x*23.);
    vec3 c=${kind === 'blue' ? 'mix(vec3(.13,.16,.18),vec3(.27,.30,.31),n)' : kind === 'altar' ? 'mix(vec3(.24,.25,.20),vec3(.38,.37,.30),n)' : 'mix(vec3(.255,.25,.225),vec3(.50,.475,.415),n)'};
    c*=.62+.62*f;c*=.8+.34*g;
    float lich=smoothstep(.56,.72,fbm(vWP.xy*2.6+vWP.zx*2.2+vSeed*11.));c=mix(c,vec3(.52,.53,.44)*(.7+.5*g),lich*.5);
    c=mix(c,vec3(.50,.40,.15),smoothstep(.70,.80,fbm(vWP.yz*3.+vWP.xx*2.+vSeed*5.))*.35);
    c*=mix(.62,1.,smoothstep(0.,.55,vWP.y-uFloor));
    diffuseColor.rgb=mix(c,mix(c,vec3(.30,.55,.80),.55),vLost*uGuess);`,
  bump: `{vec3 q=vWP*7.+vSeed*3.;float e=.09;float b0=fbm(q.xy+q.z)+.5*vn(q.zy*3.6+q.x);vec3 dn=vec3(b0-fbm(q.xy+q.z+vec2(e*3.,0.))-.5*vn(q.zy*3.6+q.x+e*3.),b0-fbm(q.xy+q.z+vec2(0.,e*3.))-.5*vn(q.zy*3.6+q.x+vec2(0.,e*3.)),b0-fbm(q.xy+q.z+e*3.)-.5*vn(q.zy*3.6+q.x+vec2(e*3.,0.)));normal=normalize(normal+(viewMatrix*vec4(dn*1.05,0.)).xyz);}`,
  ink: 'ln=smoothstep(.10,.46,abs(dot(normalize(normal),normalize(vViewPosition))))*(.9+.1*smoothstep(.30,.36,abs(fbm(vWP.xy*2.+vWP.z)-.05)));if(vLost>.5)ln=max(ln,step(.5,fract((vWP.x+vWP.y+vWP.z)*3.)));'
});
const guessU = { value: 0 };
const stoneMat = {};
for (const k of ['sarsen', 'blue', 'altar']) {
  const m = stoneMat[k] = dress(new THREE.MeshStandardMaterial({ roughness: .95 }), sarsenTex(k)), old = m.onBeforeCompile;
  m.onBeforeCompile = s => { old(s); s.uniforms.uGuess = guessU; s.uniforms.uFloor = { value: 0 };
    s.vertexShader = 'attribute vec2 aInfo;varying float vSeed,vLost;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvSeed=aInfo.x;vLost=aInfo.y;');
    s.fragmentShader = 'varying float vSeed,vLost;uniform float uGuess,uFloor;\n' + s.fragmentShader; };
  m.customProgramCacheKey = () => 'stone-' + k;
}
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function carve([w, h, d], s, kind) { // a rough, slightly tapering block standing on y = 0, sunk a little in the ground
  const lintel = kind === 'lintel', g = new THREE.BoxGeometry(1, 1, 1, HI ? 16 : 9, HI ? 26 : 14, HI ? 10 : 6), p = g.attributes.position, k = [1, 2, 3, 4, 5, 6].map(() => rnd() * 6.28);
  const wob = (x, y, z) => Math.sin(x * 2.1 + k[0] + y * 1.3) * .5 + Math.sin(y * 2.7 + k[1] + z * 2) * .35 + Math.sin(z * 4 + k[2] + x * 3.1 + y * 4.2) * .22 + Math.sin(y * 8.5 + k[3] + x * 6) * .1;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i) * 2, y = p.getY(i) * 2, z = p.getZ(i) * 2;                         // -1..1
    const e = lintel ? 9 : 5.2, n = Math.pow(Math.abs(x) ** e + Math.abs(y) ** (e + 3) + Math.abs(z) ** e, 1 / e), m = Math.max(Math.abs(x), Math.abs(y), Math.abs(z)); if (n > 0) { x *= m / n; y *= m / n; z *= m / n; }
    const t = (y + 1) / 2, tap = lintel ? 1 : 1.03 - t * .16 - (kind === 'heel' ? t * t * .5 : 0);
    let X = x * w / 2 * tap, Y = t * h, Z = z * d / 2 * (lintel ? 1 : 1.03 - t * .2); const a = lintel ? .05 : .085, q = wob(X, Y, Z);
    X += q * a * Math.sign(x) * Math.abs(x) + (lintel ? 0 : Math.sin(Y * .9 + k[4]) * .06); Z += wob(Z + 3, Y, X) * a * z; Y += wob(X, Z + 5, Y) * a * .7 * Math.max(0, y);
    p.setXYZ(i, X, Y, Z);
  }
  // join the box's seams so light flows around the edges
  g.computeVertexNormals(); const nn = g.attributes.normal, map = new Map(), key = i => [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 200)).join();
  for (let i = 0; i < p.count; i++) { const q = key(i), v = map.get(q) || map.set(q, new THREE.Vector3()).get(q); v.x += nn.getX(i); v.y += nn.getY(i); v.z += nn.getZ(i); }
  for (let i = 0; i < p.count; i++) { const v = map.get(key(i)).clone().normalize(); nn.setXYZ(i, v.x, v.y, v.z); }
  return g;
}
const rad = Math.PI / 180, YUP = new THREE.Vector3(0, 1, 0), objs = [];
const facing = turn => new THREE.Quaternion().setFromAxisAngle(YUP, Math.PI - turn * rad); // broad face looks toward the heading
stones.forEach((s, i) => {
  const li = String(s.id)[0] === 'L' || [152, 154, 156, 158, 160].includes(s.id) || /^160/.test(s.id), geo = carve(s.size, i, li ? 'lintel' : s.id === 96 ? 'heel' : 'stone');
  geo.setAttribute('aInfo', new THREE.Float32BufferAttribute(new Float32Array(geo.attributes.position.count * 2).map((_, j) => j % 2 ? +s.lost : i * .37 % 9), 2));
  const m = new THREE.Mesh(geo, stoneMat[s.kind]); m.castShadow = m.receiveShadow = true; scene.add(m);
  const [w, h, d] = s.size, poses = s.poses.map(p => {
    if (!p) return null; const y0 = land(p.x, p.z), q = facing(p.turn), pos = new THREE.Vector3(p.x, y0 + p.y - (li || s.kind === 'altar' ? 0 : .06), p.z), sc = 1;
    if (p.flat) { // tip the stone over along its heading, then centre it on the recorded spot
      const dir = new THREE.Vector3(Math.sin(p.turn * rad), 0, -Math.cos(p.turn * rad)), side = new THREE.Vector3().crossVectors(YUP, dir);
      q.premultiply(new THREE.Quaternion().setFromAxisAngle(side, 88 * rad)); const L = h * (p.short || 1);
      pos.set(p.x - dir.x * L / 2, y0 + p.y + d * .36, p.z - dir.z * L / 2); return { pos, q, len: p.short || 1 };
    }
    if (p.lean) { const a = p.lean[1] * rad; q.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(-Math.cos(a), 0, -Math.sin(a)).negate(), -p.lean[0] * rad * -1)); }
    return { pos, q, len: 1 };
  });
  objs.push({ s, m, poses, i });
});

// ---------- moving through time ----------
let now = TIMES.length - 1, T = now;          // T glides toward the chosen period
const ease = t => t * t * (3 - 2 * t), tq = new THREE.Quaternion();
function place(t) {
  const a = Math.floor(t), b = Math.min(TIMES.length - 1, a + 1), f = t - a;
  for (const o of objs) {
    const A = o.poses[a], B = o.poses[b], m = o.m, late = (o.i * 37 % 100) / 100 * .45, k = Math.max(0, Math.min(1, (f - late) / .55)), e = ease(k);
    if (!A && !B) { m.visible = false; continue; }
    m.visible = true;
    if (A && B) {
      if (A === B) { m.position.copy(A.pos); m.quaternion.copy(A.q); m.scale.set(1, A.len, 1); continue; }
      const fall = B.pos.y < A.pos.y - .5 || (B.q.angleTo(A.q) > 1), g = fall ? k * k * k : e;
      m.position.lerpVectors(A.pos, B.pos, g); m.quaternion.slerpQuaternions(A.q, B.q, g); m.scale.set(1, A.len + (B.len - A.len) * g, 1);
    } else { const P = A || B, g = A ? 1 - e : e, H = o.s.size[1] + 1; m.position.copy(P.pos); m.position.y -= (1 - g) * (P.pos.y - land(P.pos.x, P.pos.z) > 1 ? P.pos.y + 1 : H); m.quaternion.copy(P.q); m.scale.set(1, P.len, 1); if (g < .01) m.visible = false; }
  }
  const d = DIG[a] + (DIG[b] - DIG[a]) * f; if (Math.abs(d - dig) > .004 || (f === 0 && d !== dig)) { dig = d; mould(); }
  const holes = t < 2 ? 1 : Math.max(0, 3 - t); pits.visible = holes > .02; pits.position.y = (holes - 1) * .3;
}
place(T);

// grass
{ const v = [], uv = [], nr = [], ix = []; for (let b = 0; b < 6; b++) { const a = b * 2.4, r = .06 * (b % 3), hh = .1 + .035 * (b % 3), w = .007, c = Math.cos(a), s = Math.sin(a), o = v.length / 3; v.push(c * r - s * w, 0, s * r + c * w, c * r + s * w, 0, s * r - c * w, c * (r + .05), hh, s * (r + .05)); nr.push(0, 1, 0, 0, 1, 0, 0, 1, 0); uv.push(0, 0, 1, 0, .5, 1); ix.push(o, o + 1, o + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nr, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
  const n = HI ? 90000 : 26000, m = new THREE.InstancedMesh(g, dress(new THREE.MeshStandardMaterial({ roughness: .9, side: THREE.DoubleSide }), { move: '#ifdef USE_INSTANCING\ntransformed.x+=sin(uTime*1.7+instanceMatrix[3].x*.6+instanceMatrix[3].z*.4)*.03*uv.y;\n#endif', color: 'diffuseColor.rgb*=.4+.8*vLU.y;', ink: 'ln=.72;' }), n), o = new THREE.Object3D(), c = new THREE.Color();
  for (let i = 0; i < n; i++) { const r = Math.sqrt(Math.random()) * 41, a = Math.random() * 6.283; o.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); o.position.y = land(o.position.x, o.position.z); o.rotation.y = Math.random() * 6.3; o.scale.setScalar(.6 + Math.random() * .8); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setHSL(.2 + Math.random() * .06, .42, .16 + Math.random() * .14)); }
  m.receiveShadow = true; m.frustumCulled = false; scene.add(m); }
// distant woods on the horizon
{ const g = new THREE.IcosahedronGeometry(1, 2), m = new THREE.InstancedMesh(g, dress(new THREE.MeshStandardMaterial({ color: 0x46543a, roughness: 1 }), { color: 'diffuseColor.rgb*=.5+.8*vn(vWP.xz*.7+vWP.y);', ink: 'ln=.8;' }), 420), o = new THREE.Object3D(); let k = 0;
  for (let i = 0; i < 420; i++) { const a = Math.floor(rnd() * 9) * .74 + rnd() * .33, r = 300 + rnd() * 110; o.position.set(Math.cos(a) * r, land(Math.cos(a) * r, Math.sin(a) * r) + 2, Math.sin(a) * r); o.scale.set(6 + rnd() * 5, 5 + rnd() * 5, 6 + rnd() * 5); o.updateMatrix(); m.setMatrixAt(k++, o.matrix); } m.frustumCulled = false; scene.add(m); }

const guide = new Guide(), V = (x, y, z) => new THREE.Vector3(x, y, z); scene.add(guide.root); const condor = new Condor(); condor.root.visible = false; scene.add(condor.root);
// ---------- views ----------
const ax = (a, b, y = 1.66) => V(axis[0] * a - axis[1] * b, y, axis[1] * a + axis[0] * b);
const VIEWS = [['Outside the circle', ax(27, -13), V(0, 2.4, 0)], ['Inside', ax(3.6, 2.2), V(...(([x, z]) => [x, 3.6, z])([-6.5, 3.8]))], ['From the Heel Stone', ax(84, -5), V(0, 2, 0)], ['From above', ax(46, -40, 34), V(0, 0, 0)]];
let yaw = 0, pitch = 0, glide = null, fly = false, drawing = false, wipeTo = -2, sound = true, started = false, playing = false; const pos = V(0, 1.66, 30), vel = V(0, 0, 0), keys = {}, stick = { x: 0, y: 0 };
const aim = (p, look) => { const d = look.clone().sub(p); return [Math.atan2(-d.x, -d.z), Math.atan2(d.y, Math.hypot(d.x, d.z))]; };
const air = { on: false, p: V(0, 20, 40), yaw: 0, climb: 0, bank: 0, speed: 14, lift: 0 };
function soar(on) { if (air.on === on) return; air.on = on; condor.root.visible = on; $('bird').setAttribute('aria-pressed', on); $('birdtip').hidden = !on; clearTimeout(soar.t); soar.t = setTimeout(() => $('birdtip').hidden = true, 9000); glide = null; if (on) { air.p.set(pos.x, Math.max(16, camera.position.y + 12), pos.z); air.yaw = yaw; air.climb = .2; air.lift = 1.5; air.fresh = true; } }
$('bird').onclick = () => { if (air.on) { soar(false); view(0); } else soar(true); };
function flight(dt) {
  const turn = Math.max(-1, Math.min(1, (keys.KeyD || 0) + (keys.ArrowRight || 0) - (keys.KeyA || 0) - (keys.ArrowLeft || 0) + stick.x)), up = Math.max(-1, Math.min(1, (keys.KeyW || 0) + (keys.ArrowUp || 0) - (keys.KeyS || 0) - (keys.ArrowDown || 0) - stick.y)), R = Math.hypot(air.p.x, air.p.z), g = height(air.p.x, air.p.z); let want = turn;
  if (R > 170) { const d = Math.atan2(air.p.x, air.p.z) - air.yaw; want = Math.max(-1, Math.min(1, -Math.atan2(Math.sin(d), Math.cos(d)) * 1.5)); }
  air.lift = Math.max(0, air.lift - dt); air.bank += (want * .75 - air.bank) * Math.min(1, dt * 2.6); air.yaw -= air.bank * 1.25 * dt; let c = up * .6 + (air.lift > 0 ? .25 : 0); if (air.p.y - g < 9) c = Math.max(c, (9 - air.p.y + g) * .14); if (air.p.y > 150) c = Math.min(c, -.1);
  air.climb += (c - air.climb) * Math.min(1, dt * 2.2); air.speed += ((keys.ShiftLeft ? 28 : 13) - air.climb * 9 - air.speed) * Math.min(1, dt); air.p.x -= Math.sin(air.yaw) * Math.cos(air.climb) * air.speed * dt; air.p.z -= Math.cos(air.yaw) * Math.cos(air.climb) * air.speed * dt; air.p.y = Math.max(g + 3, air.p.y + Math.sin(air.climb) * air.speed * dt);
  condor.root.position.copy(air.p); condor.root.rotation.set(air.climb, air.yaw, -air.bank, 'YXZ'); condor.update(dt, Math.max(0, Math.min(1, air.climb * 1.7))); const q = air.climb * .55 - .32, at = V(air.p.x + Math.sin(air.yaw) * Math.cos(q) * 5.2, air.p.y - Math.sin(q) * 5.2 + .3, air.p.z + Math.cos(air.yaw) * Math.cos(q) * 5.2);
  if (air.fresh) { camera.position.copy(at); air.fresh = false; } camera.position.lerp(at, Math.min(1, dt * 7)); const [y, p] = aim(camera.position, V(air.p.x, air.p.y + .7, air.p.z)); camera.rotation.set(p, y, -air.bank * .28, 'YXZ'); pos.set(air.p.x, air.p.y, air.p.z); yaw = air.yaw; pitch = 0; U.uEye.value.copy(camera.position); dome.position.set(pos.x, 0, pos.z);
}
function view(i, jump) { soar(false); const [, p, look] = VIEWS[i], [y, q] = aim(p, look); fly = p.y > 5; if (jump) { pos.copy(p); yaw = y; pitch = q; } else glide = { from: pos.clone(), to: p.clone(), y0: yaw, y1: yaw + Math.atan2(Math.sin(y - yaw), Math.cos(y - yaw)), p0: pitch, p1: q, t: 0 }; stand(p, look); }
function stand(p, look) { const d = look.clone().sub(p).setY(0).normalize(), s = V(-d.z, 0, d.x), g = p.clone().addScaledVector(d, fly ? 30 : 4.1).addScaledVector(s, 1.9); guide.target.set(g.x, 0, g.z); guide.point = V(0, 3, 0); if (!started) guide.root.position.copy(guide.target); }
VIEWS.forEach(([n], i) => { const b = document.createElement('button'); b.textContent = n; b.onclick = () => { view(i); $('menu').open = false; }; $('views').append(b); });

addEventListener('keydown', e => { if (e.target.tagName === 'INPUT' && /Arrow/.test(e.code)) return; keys[e.code] = 1; if (e.code === 'KeyL') draw(); if (e.code === 'KeyB') $('bird').click(); if (air.on && /Arrow/.test(e.code)) e.preventDefault(); }); addEventListener('keyup', e => keys[e.code] = 0); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; });
const cv = $('view'); let drag = null;
cv.addEventListener('pointerdown', e => { if (drag) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', e => { if (!drag || drag.id !== e.pointerId) return; const k = touch ? .0052 : .0036; yaw += (e.clientX - drag.x) * k; pitch = Math.max(-1.3, Math.min(1.25, pitch + (e.clientY - drag.y) * k)); drag.x = e.clientX; drag.y = e.clientY; if (glide) glide = null; });
['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, () => drag = null));
const pad = $('pad'), knob = $('knob'); let pid = null; const padMove = e => { const r = pad.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } stick.x = x; stick.y = y; knob.style.transform = `translate(${x * R * .55}px,${y * R * .55}px)`; };
pad.addEventListener('pointerdown', e => { pid = e.pointerId; pad.setPointerCapture(pid); padMove(e); }); pad.addEventListener('pointermove', e => { if (e.pointerId === pid) padMove(e); }); ['pointerup', 'pointercancel'].forEach(n => pad.addEventListener(n, () => { pid = null; stick.x = stick.y = 0; knob.style.transform = ''; }));

// ---------- talking and the slider ----------
let talkUntil = 0;
function say(t) { talkUntil = speak(t, sound, () => talkUntil = performance.now() + 150); }
selector($('lang'), () => show(now));
const KNOW = { seen: 'Seen: visible today or in photographs', documented: 'Documented: from plans, other records or excavations', guessed: 'Partly guessed: missing stones are filled in' };
function show(i, quiet) {
  now = i; const t = TIMES[i]; $('slide').value = i; $('slide').setAttribute('aria-valuetext', t.big + ': ' + t.head);
  $('year').textContent = t.big; $('headline').textContent = t.head; $('text').textContent = t.text; $('guess').textContent = t.guess; $('guess').hidden = !t.guess; $('know').textContent = KNOW[t.know]; $('know').className = t.know; $('es').hidden = language() !== 'es'; $('es').textContent = '“' + t.es + '”';
  const sources = t.sources ?? [];
  const list = $('source-links');
  list.replaceChildren();
  for (const { label, url } of sources) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = url;
    link.textContent = label;
    item.append(link);
    list.append(item);
  }
  $('sources').hidden = sources.length === 0;
  document.querySelectorAll('#ticks button').forEach((b, k) => b.setAttribute('aria-current', k === i)); if (started && !quiet) say(t);
}
$('slide').max = TIMES.length - 1; $('slide').oninput = e => { stopPlay(); show(+e.target.value); };
TIMES.forEach((t, i) => { const b = document.createElement('button'); b.textContent = t.y < 0 ? -t.y + ' BC' : t.y === 2026 ? 'Today' : t.y; b.onclick = () => { stopPlay(); show(i); }; $('ticks').append(b); });
let timer = 0; const stopPlay = () => { playing = false; clearTimeout(timer); $('play').textContent = 'Play through time'; };
$('play').onclick = () => { if (playing) return stopPlay(); playing = true; $('play').textContent = 'Pause'; if (now === TIMES.length - 1) show(0); else show(now + 1); const step = () => { if (!playing) return; if (performance.now() < talkUntil + 1500 || Math.abs(T - now) > .01) return timer = setTimeout(step, 400); if (now >= TIMES.length - 1) return stopPlay(); show(now + 1); timer = setTimeout(step, 3500); }; timer = setTimeout(step, 3500); };
function draw() { drawing = !drawing; wipeTo = drawing ? 1300 : -2; $('draw').setAttribute('aria-pressed', drawing); $('draw').textContent = drawing ? 'Show realistic' : 'Show line drawing'; }
$('draw').onclick = draw; $('mark').onclick = () => { guessU.value = guessU.value ? 0 : 1; $('mark').setAttribute('aria-pressed', !!guessU.value); };
$('sound').onclick = () => { sound = !sound; $('sound').textContent = sound ? 'Voice on' : 'Voice off'; $('sound').setAttribute('aria-pressed', sound); if (!sound) hush(); talkUntil = Math.min(talkUntil, performance.now() + 2500); };
const narrowCard = matchMedia('(max-width:820px)'), info = $('info');
let narrowCardCollapsed = true;
function updateCard() {
  const collapsed = narrowCard.matches && narrowCardCollapsed;
  $('card').classList.toggle('small', collapsed);
  info.textContent = collapsed ? 'Read more' : 'Read less';
  info.setAttribute('aria-expanded', String(!collapsed));
}
info.onclick = () => {
  if (!narrowCard.matches) return;
  narrowCardCollapsed = !narrowCardCollapsed;
  updateCard();
};
narrowCard.addEventListener('change', updateCard);
updateCard();
$('go').onclick = () => { started = true; $('start').hidden = true; $('hud').hidden = false; pad.hidden = !touch; view(0); show(TIMES.length - 1); };

function size() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.fov = camera.aspect < 1 ? 74 : 58; camera.updateProjectionMatrix(); } addEventListener('resize', size); size();
let last = performance.now(), bob = 0;
function frame(n) {
  const dt = Math.min(.05, (n - last) / 1000); last = n; U.uTime.value += dt;
  if (T !== now) { const far = Math.abs(now - T), v = dt * Math.max(.42, far * .55); T = far <= v ? now : T + Math.sign(now - T) * v; place(T); }
  if (air.on) flight(dt); else {
  if (glide) { const g = glide; g.t = Math.min(1, g.t + dt / 3.2); const e = ease(g.t); pos.lerpVectors(g.from, g.to, e); yaw = g.y0 + (g.y1 - g.y0) * e; pitch = g.p0 + (g.p1 - g.p0) * e; if (g.t >= 1) glide = null; }
  const f = (keys.KeyW || keys.ArrowUp || 0) - (keys.KeyS || keys.ArrowDown || 0) - stick.y, r = (keys.KeyD || 0) - (keys.KeyA || 0) + stick.x; yaw += ((keys.ArrowLeft || 0) - (keys.ArrowRight || 0)) * dt * 1.7;
  if (Math.abs(f) + Math.abs(r) > .05) glide = null;
  const sp = (keys.ShiftLeft ? 7 : 3.4) * (fly ? 3 : 1), sn = Math.sin(yaw), cs = Math.cos(yaw); vel.lerp(V((-sn * f + cs * r) * sp, 0, (-cs * f - sn * r) * sp), Math.min(1, dt * 9));
  if (!glide) {
    pos.addScaledVector(vel, dt); const R = Math.hypot(pos.x, pos.z); if (R > 120) { pos.x *= 120 / R; pos.z *= 120 / R; }
    if (!fly) for (const o of objs) if (o.m.visible && o.m.position.y < 1.6 && o.s.size[1] > .7) { const p = o.poses[now]; if (!p || p.q.angleTo(tq.identity()) > 4) continue; const up = V(0, 1, 0).applyQuaternion(o.m.quaternion).y; if (up < .6) continue; const dx = pos.x - o.m.position.x, dz = pos.z - o.m.position.z, d = Math.hypot(dx, dz), m = o.s.size[0] * .5 + .3; if (d < m && d > 0) { pos.x += dx / d * (m - d); pos.z += dz / d * (m - d); } }
  }
  bob += Math.min(1, vel.length() / 3) * dt * 7; const eye = (fly || (glide && glide.from.y > 5) ? pos.y : 1.66) + height(pos.x, pos.z);
  camera.position.set(pos.x, eye + Math.sin(bob) * .018, pos.z); camera.rotation.set(pitch, yaw, 0, 'YXZ'); U.uEye.value.copy(camera.position); dome.position.set(pos.x, 0, pos.z);
  }
  const u = U.uWipe; if (u.value < wipeTo) u.value = Math.min(wipeTo, u.value + dt * (8 + Math.max(0, u.value) * 1.4)); else if (u.value > wipeTo) u.value = Math.max(wipeTo, Math.min(u.value, 90) - dt * (9 + Math.min(u.value, 90) * .9));
  const R = Math.hypot(pos.x, pos.z), k = R > 60 ? Math.min(1, 24 / R) : 0; sun.target.position.set(Math.round(pos.x * k), 0, Math.round(pos.z * k)); sun.position.copy(sun.target.position).addScaledVector(SUN, 70);
  guide.talk += ((n < talkUntil ? 1 : 0) - guide.talk) * Math.min(1, dt * 6); guide.update(dt, camera.position); guide.root.position.y = height(guide.root.position.x, guide.root.position.z);
  renderer.render(scene, camera);
}
view(0, true); show(TIMES.length - 1); $('go').disabled = false; $('go').textContent = 'Step inside';
if (Q.has('test')) window.T = { set(i, v, w = -2, g = 0) { started = true; now = i; T = i; place(T); started = false; view(v, true); show(i); $('start').hidden = true; $('hud').hidden = false; U.uWipe.value = wipeTo = w; guessU.value = g; talkUntil = 1e12; for (let k = 0; k < 6; k++) frame(last + 40); }, step(n) { for (let k = 0; k < n; k++) frame(last + 50); return T; } , to(i) { show(i); }, soar, keys, at: () => camera.position.toArray(), info: () => JSON.stringify(renderer.info.render) };
else renderer.setAnimationLoop(frame);
