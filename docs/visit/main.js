import * as THREE from '../walk/three.module.min.js';
import { U, dress, sky } from '../walk/world.js';
import { Guide } from '../walk/guide.js';
import { speak, hush, language, selector } from '../walk/voice.js';
import { Condor } from './condor.js';
import { PLACES } from './places.js';

const $ = id => document.getElementById(id), V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
const Q = new URLSearchParams(location.search), touch = matchMedia('(pointer:coarse)').matches, HI = (Q.get('q') || (touch ? 'low' : 'high')) === 'high';
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

export async function start(key) {
  const P = PLACES[key], get = async (f, k) => { const r = await fetch('data/' + f); if (!r.ok) throw Error(f); return r[k](); };
  const [D, gb, fb] = await Promise.all([get(key + '.json', 'json'), get(key + '-ground.bin', 'arrayBuffer'), get(key + '-far.bin', 'arrayBuffer')]);
  const [HX, HZ] = D.half, W = 2 * HX + 1, H = 2 * HZ + 1, cm = new Uint16Array(gb), far = new Float32Array(fb), NR = D.rings, NS = D.spokes;
  const cell = (i, j) => cm[clamp(j, 0, H - 1) * W + clamp(i, 0, W - 1)] / 100;
  const inner = (x, z) => { const u = x + HX, v = z + HZ, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j; return mix(mix(cell(i, j), cell(i + 1, j), a), mix(cell(i, j + 1), cell(i + 1, j + 1), a), b); };
  const outer = (x, z) => { const s = ((Math.atan2(z, x) / 6.283185 + 1) % 1) * NS, a = Math.floor(s) % NS, r = Math.hypot(x, z); let lo = 0, hi = NR - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; far[m * NS + a] < r ? lo = m : hi = m; } const r0 = far[lo * NS + a], r1 = far[hi * NS + a]; return mix(far[NR * NS + lo * NS + a], far[NR * NS + hi * NS + a], clamp((r - r0) / (r1 - r0 || 1), 0, 1)); };
  const G = (x, z) => Math.abs(x) < HX - 1 && Math.abs(z) < HZ - 1 ? inner(x, z) : outer(x, z);

  const renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance', logarithmicDepthBuffer: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio, HI ? 2 : 1.25)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(60, 1, .15, 14000); scene.fog = new THREE.FogExp2(0xb4c6d4, .000135); U.uFade.value.set(500, 5200);
  const SUN = V(...P.sun).normalize(), sun = new THREE.DirectionalLight(0xffe8c8, 3.6); sun.castShadow = true; sun.shadow.mapSize.setScalar(HI ? 4096 : 2048); sun.shadow.bias = -.0005;
  scene.add(sun, sun.target, new THREE.HemisphereLight(0xc6dcf0, 0x7a7c62, 1.35));
  const dome = sky(); dome.scale.setScalar(18); dome.material.uniforms.uSun.value = SUN; dome.renderOrder = -1; scene.add(dome);
  { const s = new THREE.Scene(), d = sky(); d.material.uniforms.uSun.value = SUN; s.add(d); scene.environment = new THREE.PMREMGenerator(renderer).fromScene(s, .04, .1, 1000).texture; scene.environmentIntensity = .55; }

  // ---------- what covers the ground: red = path, green = trees, blue = floor or bare rock ----------
  const cvs = document.createElement('canvas'), S2 = 2; cvs.width = W * S2; cvs.height = H * S2; const c2 = cvs.getContext('2d', { willReadFrequently: true }); c2.fillStyle = '#000'; c2.fillRect(0, 0, cvs.width, cvs.height); c2.globalCompositeOperation = 'lighter';
  const trace = p => { c2.beginPath(); p.forEach(([x, z], i) => c2[i ? 'lineTo' : 'moveTo']((x + HX) * S2, (z + HZ) * S2)); };
  c2.fillStyle = '#0f0'; D.woods.forEach(p => { trace(p); c2.fill(); }); c2.strokeStyle = '#f00'; c2.lineJoin = c2.lineCap = 'round';
  D.paths.forEach(p => { c2.lineWidth = (/service|tertiary|unclassified|residential|track/.test(p.k) ? 4.5 : 1.7) * S2; trace(p.p); c2.stroke(); });
  c2.fillStyle = '#00f'; D.houses.forEach(h => { trace(h.p); c2.fill(); });
  const cover = c2.getImageData(0, 0, cvs.width, cvs.height).data, cov = (x, z, k) => cover[(clamp(Math.floor((z + HZ) * S2), 0, cvs.height - 1) * cvs.width + clamp(Math.floor((x + HX) * S2), 0, cvs.width - 1)) * 4 + k];
  const covTex = new THREE.CanvasTexture(cvs); covTex.flipY = false; covTex.colorSpace = THREE.NoColorSpace; covTex.anisotropy = 4;
  const drawn = Float32Array.from(cm, v => v / 100), dcell = (i, j) => drawn[clamp(j, 0, H - 1) * W + clamp(i, 0, W - 1)];
  const prep = D.walls.map(w => { const p = w.p.filter((q, i) => !i || Math.hypot(q[0] - w.p[i - 1][0], q[1] - w.p[i - 1][1]) > .15); let diff = 0, len = 0; // which side is downhill?
    for (let i = 0; i < p.length - 1; i++) { const [a, b] = [p[i], p[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L, x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2; diff += (G(x + nx * 1.6, z + nz * 1.6) - G(x - nx * 1.6, z - nz * 1.6)) * L; len += L; }
    const s = diff > 0 ? -1 : 1, held = Math.abs(diff / len) > .45; // s points to the low side
    if (held) for (let i = 0; i < p.length - 1; i++) { const [a, b] = [p[i], p[i + 1]], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), nx = -dz / L * s, nz = dx / L * s;
      for (let z = Math.floor(Math.min(a[1], b[1]) - 1.2); z <= Math.max(a[1], b[1]) + 1.2; z++) for (let x = Math.floor(Math.min(a[0], b[0]) - 1.2); x <= Math.max(a[0], b[0]) + 1.2; x++) { const t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / L / L, 0, 1), px = a[0] + dx * t, pz = a[1] + dz * t; if (Math.hypot(x - px, z - pz) > 1.06 || Math.abs(x) > HX || Math.abs(z) > HZ) continue; const k = (z + HZ) * W + x + HX; drawn[k] = Math.min(drawn[k], G(px + nx * 1.5, pz + nz * 1.5)); } }
    return { p, s, held, k: w.k, r: w.r, pil: w.pil }; });
  const slopeAt = (x, z) => Math.hypot(G(x + 2, z) - G(x - 2, z), G(x, z + 2) - G(x, z - 2)) / 4;

  const LAND = `float n=fbm(vWP.xz*.045),f=fbm(vWP.xz*.6),ff=vn(vWP.xz*7.),fff=vn(vWP.xz*31.);float dist=distance(vWP,uEye);
    vec3 nw=normalize((vec4(normalize(vNormal),0.)*viewMatrix).xyz);float flat_=abs(nw.y);`;
  const lush = P.sand ? 'mix(vec3(.40,.32,.18),vec3(.60,.49,.30),n)' : P.green ? 'mix(vec3(.105,.17,.035),vec3(.21,.255,.065),n)' : 'mix(vec3(.19,.19,.07),vec3(.34,.29,.13),n)';
  const groundMat = dress(new THREE.MeshStandardMaterial({ roughness: 1 }), {
    color: `${LAND}vec4 cv=texture2D(uCover,(vWP.xz+vec2(${HX}.5,${HZ}.5))/vec2(${W}.,${H}.));
      vec3 grass=${lush}*(.6+.62*f)*(.8+.35*mix(.5,ff,smoothstep(260.,60.,dist)))*(.8+.4*mix(.5,fff,smoothstep(40.,8.,dist)));
      vec3 dirt=mix(vec3(.30,.255,.18),vec3(.47,.42,.32),f)*(.8+.35*ff);vec3 rock=mix(vec3(.23,.225,.21),vec3(.44,.43,.40),f)*(.65+.6*ff);vec3 wood=vec3(.05,.085,.025)*(.6+1.*ff);
      vec3 c=mix(grass,wood,cv.g*.75);c=mix(c,rock,smoothstep(.62,.42,flat_+(f-.5)*.3));c=mix(c,dirt,max(cv.r*.85,cv.b*.7)*smoothstep(-.1,.35,f));diffuseColor.rgb=c;`,
    bump: `{float s=smoothstep(60.,10.,distance(vWP,uEye));vec3 dn=vec3(vn(vWP.xz*13.)-vn(vWP.xz*13.+vec2(.6,0.)),0.,vn(vWP.xz*13.)-vn(vWP.xz*13.+vec2(0.,.6)));normal=normalize(normal+(viewMatrix*vec4(dn*.55*s,0.)).xyz);}`,
    ink: `{float y=vWP.y*.5;float w=fwidth(y);float a=abs(fract(y)-.5)/max(w,1e-4);ln=.62+.38*smoothstep(0.,1.3,a);ln=mix(ln,.93,smoothstep(.25,.8,w));}`
  });
  const o1 = groundMat.onBeforeCompile; groundMat.onBeforeCompile = s => { o1(s); s.uniforms.uCover = { value: covTex }; s.fragmentShader = 'uniform sampler2D uCover;\n' + s.fragmentShader; };
  const tiles = []; const detail = () => { for (const t of tiles) t.m.visible = (Math.hypot(t.x - camera.position.x, t.z - camera.position.z, Math.max(0, camera.position.y - G(t.x, t.z))) < 150) === t.fine; };
  { // ground in tiles, so only what is in view gets drawn
    const T = 58; for (const st of HI ? [1, 2] : [2]) for (let z0 = 0; z0 < H - 1; z0 += T) for (let x0 = 0; x0 < W - 1; x0 += T) {
      const nx = Math.min(T, W - 1 - x0) / st, nz = Math.min(T, H - 1 - z0) / st, p = [], nr = [], ix = []; if (nx < 1 || nz < 1) continue;
      for (let j = 0; j <= Math.floor(nz); j++) for (let i = 0; i <= Math.floor(nx); i++) { const a = x0 + i * st, b = z0 + j * st; p.push(a - HX, dcell(a, b), b - HZ); const v = V(cell(a - 1, b) - cell(a + 1, b), 2, cell(a, b - 1) - cell(a, b + 1)).normalize(); nr.push(v.x, v.y, v.z); if (i < Math.floor(nx) && j < Math.floor(nz)) { const k = Math.floor(nx) + 1, q = j * k + i; ix.push(q, q + k, q + 1, q + 1, q + k, q + k + 1); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nr, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.setIndex(ix); const m = new THREE.Mesh(g, groundMat); m.receiveShadow = true; m.castShadow = true; m.matrixAutoUpdate = false; scene.add(m); if (HI) tiles.push({ m, fine: st === 1, x: x0 + T / 2 - HX, z: z0 + T / 2 - HZ });
    } }
  { // the real mountains
    const p = [], ix = []; for (let r = 0; r < NR; r++) for (let s = 0; s < NS; s++) { const a = s / NS * 6.283185, R = far[r * NS + s]; p.push(Math.cos(a) * R, far[NR * NS + r * NS + s] - (r ? 0 : .6), Math.sin(a) * R); if (r < NR - 1) { const t = (s + 1) % NS, q = r * NS; ix.push(q + s, q + t, q + NS + s, q + t, q + NS + t, q + NS + s); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.setIndex(ix); g.computeVertexNormals();
    const sl = (P.green ? 3300 : 9999) - D.base, snow = 4750 - D.base;
    const m = dress(new THREE.MeshStandardMaterial({ roughness: 1 }), {
      color: `float n=fbm(vWP.xz*.006),f=fbm(vWP.xz*.035+vWP.y*.01),ff=fbm(vWP.xz*.17);float up=abs((vec4(normalize(vNormal),0.)*viewMatrix).y);
        vec3 forest=mix(vec3(.035,.07,.022),vec3(.10,.145,.045),f)*(.55+.9*ff);vec3 dry=mix(${P.sand ? 'vec3(.42,.33,.19),vec3(.62,.50,.31)' : 'vec3(.20,.185,.08),vec3(.36,.30,.155)'},n)*(.6+.7*f)*(.8+.4*ff);
        vec3 rock=mix(vec3(.24,.23,.21),vec3(.42,.40,.37),f)*(.6+.75*ff);vec3 c=mix(${P.green ? 'forest' : P.bare ? 'dry' : 'mix(dry,forest,smoothstep(.58,.70,n)*.6)'},dry,smoothstep(${sl.toFixed(1)}-250.,${sl.toFixed(1)}+250.,vWP.y+n*300.));
        c=mix(c,rock,smoothstep(.56,.36,up+(f-.5)*.42+(ff-.5)*.2));c=mix(c,vec3(.86,.89,.94),smoothstep(${snow.toFixed(1)}-60.,${snow.toFixed(1)}+120.,vWP.y+f*160.)*smoothstep(.35,.6,up));diffuseColor.rgb=c;`,
      ink: `{float y=vWP.y*.04;float w=fwidth(y);ln=.6+.4*smoothstep(0.,1.3,abs(fract(y)-.5)/max(w,1e-4));ln=mix(ln,.9,smoothstep(.2,.7,w));}` });
    const M = new THREE.Mesh(g, m); M.receiveShadow = true; M.frustumCulled = false; scene.add(M); }

  // ---------- stone ----------
  const STONE = `vec2 sz=vec2(1.25,1.)*vSize;vec2 sp=vLU/sz;float px=max(fwidth(sp.x),fwidth(sp.y));sp+=${P.ashlar ? '.035' : '.16'}*vec2(vn(sp*1.7),vn(sp*1.7+9.));vec2 iq=floor(sp),fq=fract(sp);float d1=9.,d2=9.,id=0.;
    for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){vec2 o=vec2(a,b);vec2 r=o+.5+vec2(.25*(mod(iq.y+o.y,2.)*2.-1.),0.)+${P.ashlar ? 'vec2(.3,.05)' : 'vec2(.3)'}*(vec2(h21(iq+o),h21(iq+o+7.3))*2.-1.)*vec2(.8,1.)-fq;float e=max(abs(r.x)*.94,abs(r.y))*.6+length(r)*.4;if(e<d1){d2=d1;d1=e;id=h21(iq+o+3.1);}else if(e<d2)d2=e;}
    float gap=smoothstep(.0,.13+px,d2-d1);float keep=smoothstep(.9,.25,px);float puff=smoothstep(0.,.42,d2-d1);`;
  const stoneMat = dress(new THREE.MeshStandardMaterial({ roughness: .94, side: THREE.DoubleSide }), {
    color: `${STONE}float n=fbm(vWP.xz*.7+vWP.y*.9),g=vn(vLU*17.)*.6+vn(vLU*41.)*.4;vec3 c=mix(${P.green ? 'vec3(.235,.232,.215),vec3(.44,.435,.405)' : 'vec3(.27,.25,.215),vec3(.47,.44,.38)'},mix(.5,id,keep));
      c*=.72+.34*n+.22*g;c=mix(c,vec3(.17,.18,.13),smoothstep(.56,.75,n)*.45);c*=mix(1.,mix(vSize>1.?.30:.36,1.,gap),keep);c=mix(c,vec3(.16,.18,.08)*(.6+.8*n),smoothstep(.7,.95,abs((vec4(normalize(vNormal),0.)*viewMatrix).y))*smoothstep(.3,.6,n)*.8);diffuseColor.rgb=c;`,
    bump: `{float hh=(puff*.55+vn(vLU*9.)*.05+vn(vLU*23.)*.025)*keep*min(vSize,.9)*.5;vec3 sx=dFdx(vViewPosition),sy=dFdy(vViewPosition);vec3 R1=cross(sy,normal),R2=cross(normal,sx);float dt=dot(sx,R1);vec3 gr=sign(dt)*(dFdx(hh)*R1+dFdy(hh)*R2);vec3 nn=abs(dt)*normal-(-1.)*gr*-1.;if(length(nn)>1e-9)normal=normalize(mix(normal,normalize(nn),.85));}`,
    ink: `ln=mix(.9,.12+.88*smoothstep(.25,.75,gap),keep);ln*=.55+.45*smoothstep(.02,.2,abs(dot(normalize(vNormal),normalize(vViewPosition))));` });
  const o2 = stoneMat.onBeforeCompile; stoneMat.onBeforeCompile = s => { o2(s); s.vertexShader = 'attribute float aSize;varying float vSize;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvSize=aSize;'); s.fragmentShader = 'varying float vSize;\n' + s.fragmentShader; };
  class Pile { // collects quads into one mesh
    constructor() { this.p = []; this.n = []; this.u = []; this.s = []; }
    quad(a, b, c, d, ua, ub, uc, ud, size, nrm) { const N = nrm || b.clone().sub(a).cross(d.clone().sub(a)).normalize(); for (const [v, t] of [[a, ua], [b, ub], [c, uc], [a, ua], [c, uc], [d, ud]]) { this.p.push(v.x, v.y, v.z); this.n.push(N.x, N.y, N.z); this.u.push(t[0], t[1]); this.s.push(size); } }
    mesh(m) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('aSize', new THREE.Float32BufferAttribute(this.s, 1)); const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; return o; }
  }
  const rag = (x, z) => Math.sin(x * 1.7 + z * 2.3) * .5 + Math.sin(x * .61 - z * .83 + 2) * .5; // broken wall tops
  const mitre = (p, o, closed) => p.map((q, i) => { const n = p.length, a = i ? p[i - 1] : closed ? p[n - 2] : null, b = i < n - 1 ? p[i + 1] : closed ? p[1] : null, nn = (s, t) => { const x = t[0] - s[0], z = t[1] - s[1], l = Math.hypot(x, z) || 1; return [-z / l, x / l]; }; const u = a && nn(a, q), v = b && nn(q, b); if (!u || !v) { const w = u || v; return [q[0] + w[0] * o, q[1] + w[1] * o]; } let m = [u[0] + v[0], u[1] + v[1]]; const l = Math.hypot(...m) || 1; m = [m[0] / l, m[1] / l]; const k = o / Math.max(.72, m[0] * u[0] + m[1] * u[1]); return [q[0] + m[0] * k, q[1] + m[1] * k]; });
  const walls = new Pile(); let grown = 0;
  // one stretch of wall between an outer and an inner line, following the ground
  function strip(pile, O, I, yBase, yTop, size, step = 1.1, batter = 0) {
    for (let i = 0; i < O.length - 1; i++) {
      const [a, b, c, d] = [O[i], O[i + 1], I[i], I[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .05) continue; const n = Math.max(1, Math.round(L / step)), off = grown + i * 3.7;
      const at = t => { const ox = mix(a[0], b[0], t), oz = mix(a[1], b[1], t), ix = mix(c[0], d[0], t), iz = mix(c[1], d[1], t), top = yTop((ox + ix) / 2, (oz + iz) / 2, t), lo = yBase(ox, oz), li = yBase(ix, iz), dx = ox - ix, dz = oz - iz, w = Math.hypot(dx, dz) || 1, k = batter * Math.max(0, top - lo) / w; return { ot: V(ox, top, oz), ob: V(ox + dx * k, lo, oz + dz * k), it: V(ix, top, iz), ib: V(ix, li, iz), u: off + t * L }; };
      let q = at(0); for (let k = 1; k <= n; k++) { const r = at(k / n), uv = (e, v) => [e.u, v.y - q.ob.y];
        const u0 = q.u, u1 = r.u, b0 = D.base * 0; const w = v => v.y;
        pile.quad(q.ob, r.ob, r.ot, q.ot, [u0, w(q.ob)], [u1, w(r.ob)], [u1, w(r.ot)], [u0, w(q.ot)], size); pile.quad(r.ib, q.ib, q.it, r.it, [u1, w(r.ib)], [u0, w(q.ib)], [u0, w(q.it)], [u1, w(r.it)], size); pile.quad(q.ot, r.ot, r.it, q.it, [u0, 0], [u1, 0], [u1, .9], [u0, .9], Math.min(size, .7), V(0, 1, 0));
        if (k === 1) pile.quad(q.ib, q.ob, q.ot, q.it, [0, w(q.ib)], [.9, w(q.ob)], [.9, w(q.ot)], [0, w(q.it)], size); if (k === n) pile.quad(r.ob, r.ib, r.it, r.ot, [0, w(r.ob)], [.9, w(r.ib)], [.9, w(r.it)], [0, w(r.ot)], size); q = r; }
    } grown += 13.1;
  }
  const lips = new Pile(), posts = [], heads = [];
  for (const { p, s, held, k, r, pil } of prep) {
    if (p.length < 2) continue; const closed = Math.hypot(p[0][0] - p.at(-1)[0], p[0][1] - p.at(-1)[1]) < .3, big = k === 2, o = held ? (big ? .75 : .4) : .42, i_ = held ? (big ? .5 : .15) : .42, O = mitre(p, s * o, closed), I = mitre(p, -s * i_, closed);
    const rise = r ?? (big ? .4 : k ? .1 : held ? .25 : P.wall), size = big ? P.big || 1.75 : k ? .42 : P.green ? .42 : .75, rimAt = (x, z, nx, nz) => G(x - nx * 1.7, z - nz * 1.7);
    for (let i = 0; i < p.length - 1; i++) { const [a, b, c, d] = [O[i], O[i + 1], I[i], I[i + 1]], L = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]), nx = -(p[i + 1][1] - p[i][1]) / L * s, nz = (p[i + 1][0] - p[i][0]) / L * s; // n points downhill
      const low = (x, z) => Math.min(G(x + nx, z + nz), G(x, z)) - .6, high = held ? (x, z) => rimAt(x, z, nx, nz) + rise : (x, z) => Math.max(G(x + nx, z + nz), G(x - nx, z - nz)) + rise * (.8 + .25 * rag(x, z)); strip(walls, [a, b], [c, d], low, high, size, 1.2, held ? .09 : 0);
      if (pil && held && L > 1.5) { const ux = (p[i + 1][0] - p[i][0]) / L, uz = (p[i + 1][1] - p[i][1]) / L, turn = Math.atan2(-uz, ux), gap = pil === 1 ? 4.3 : 1.9, m = Math.max(1, Math.round(L / gap)); // standing stones set into the wall
        for (let e = 0; e < m; e++) { const t = (e + .5) / m, x = mix(p[i][0], p[i + 1][0], t), z = mix(p[i][1], p[i + 1][1], t), y0 = low(x + nx * .6, z + nz * .6), y1 = high(x, z) + (pil === 1 ? .35 + rnd() * .55 : .12 + rnd() * .2), w = pil === 1 ? .8 + rnd() * .35 : .42 + rnd() * .2; posts.push([x + nx * (pil === 1 ? .5 : .32), (y0 + y1) / 2, z + nz * (pil === 1 ? .5 : .32), turn, w, y1 - y0, pil === 1 ? .7 : .4]);
          if (pil === 2) for (const [dt, hy] of [[.33, .95], [.72, 1.45], [.5, .5]]) { const tt = (e + .5 + dt) / m; if (tt > 1 || rnd() < .12) continue; const hx = mix(p[i][0], p[i + 1][0], tt), hz = mix(p[i][1], p[i + 1][1], tt), sz = .2 + rnd() * .1; heads.push([hx + nx * .52, G(hx + nx * 1.5, hz + nz * 1.5) + hy + rnd() * .12, hz + nz * .52, turn, sz, sz * 1.15, .3]); } } }
      if (!held) continue; const n = Math.max(1, Math.round(L / 1.2)), at = t => { const x = mix(c[0], d[0], t), z = mix(c[1], d[1], t), y0 = rimAt(mix(p[i][0], p[i + 1][0], t), mix(p[i][1], p[i + 1][1], t), nx, nz) + rise * .5; let r = .6; while (r < 2.6 && G(x - nx * (r + .4), z - nz * (r + .4)) - y0 < .6) r += .4; return [V(x, y0, z), V(x - nx * r, G(x - nx * r, z - nz * r) + .03, z - nz * r)]; };
      let q = at(0); for (let e = 1; e <= n; e++) { const v = at(e / n); lips.quad(q[0], v[0], v[1], q[1], [0, 0], [0, 0], [0, 0], [0, 0], 1, V(0, 1, 0)); q = v; } }
  }
  { const m = lips.mesh(groundMat.clone()); m.material.side = THREE.DoubleSide; m.material.onBeforeCompile = groundMat.onBeforeCompile; m.material.customProgramCacheKey = () => 'lip'; scene.add(m); }

  // ---------- houses ----------
  const thatch = new Pile(), always = new Pile(), niches = [], boxes = [], modern = h => P.ruin ? !h.r : !P.green || (h.p[0][0] > 158 && h.p[0][1] > 185) || (h.p[0][0] > 200);
  const near = (x, z) => { let b = 1e9; for (const w of D.paths) for (const q of w.p) b = Math.min(b, Math.hypot(q[0] - x, q[1] - z)); return b; };
  for (const h of D.houses) {
    if (modern(h)) continue; let p = h.p.slice(0, -1); if (p.length < 3) continue; let A = 0; p.forEach((q, i) => { const r = p[(i + 1) % p.length]; A += q[0] * r[1] - r[0] * q[1]; }); if (A < 0) p.reverse(); p = [...p, p[0]]; // now the inside is on the left-hand normal
    const cx = p.slice(0, -1).reduce((s, q) => s + q[0], 0) / (p.length - 1), cz = p.slice(0, -1).reduce((s, q) => s + q[1], 0) / (p.length - 1), floor = G(cx, cz), T = .75, I = mitre(p, T, true), sides = p.slice(0, -1).map((a, i) => ({ a, b: p[i + 1], L: Math.hypot(p[i + 1][0] - a[0], p[i + 1][1] - a[1]) })), quad = sides.length === 4, tall = 2.5 + (Math.abs(cx * 7 + cz) % 5) * .12, big = Math.abs(A) / 2;
    if (big < 7) continue; const roomy = big < 420, longA = quad && sides[0].L + sides[2].L > sides[1].L + sides[3].L, w2 = quad ? (longA ? sides[1].L + sides[3].L : sides[0].L + sides[2].L) / 4 : 0, peak = quad && roomy && w2 < 6.5 && !P.ruin ? w2 * .95 : 0, thatched = !h.r, eave = P.ruin ? floor + P.ruin * (.7 + (Math.abs(cx * 3 + cz) % 5) * .15) : roomy ? floor + tall : floor + 1.7;
    let door = 0, best = 1e9; sides.forEach((s, i) => { if (peak && (i % 2 === 0) !== longA) return; if (s.L < 3.2) return; const x = (s.a[0] + s.b[0]) / 2, z = (s.a[1] + s.b[1]) / 2, ox = x + (x - cx) * .5, oz = z + (z - cz) * .5, c = near(x, z) + Math.max(0, floor - G(ox, oz) - .5) * 9 + Math.max(0, G(ox, oz) - floor - .4) * 9; if (c < best) { best = c; door = i; } });
    const base = (x, z) => Math.min(G(x, z), floor) - .5;
    sides.forEach((s, i) => { const gable = peak && (i % 2 === 0) !== longA, top = (x, z, t) => eave + (gable ? peak * (1 - Math.abs(2 * t - 1)) : 0) + (thatched ? 0 : .13 * rag(x, z)), at = (o, t) => { const a = o ? p[i] : I[i], b = o ? p[i + 1] : I[i + 1]; return [mix(a[0], b[0], t), mix(a[1], b[1], t)]; };
      if (gable) { for (const [u, v] of [[0, .5], [.5, 1]]) strip(walls, [at(1, u), at(1, v)], [at(0, u), at(0, v)], base, (x, z, t) => top(x, z, mix(u, v, t)), .4); }
      else if (i === door && s.L > 3) { const g = .6 / s.L, y = Math.max(floor, G(...at(1, .5))) + 1.95, u = .5 - g, v = .5 + g; strip(walls, [at(1, 0), at(1, u)], [at(0, 0), at(0, u)], base, top, .4); strip(walls, [at(1, v), at(1, 1)], [at(0, v), at(0, 1)], base, top, .4); strip(walls, [at(1, u - .4 / s.L), at(1, v + .4 / s.L)], [at(0, u - .4 / s.L), at(0, v + .4 / s.L)], () => Math.min(y, eave - .3), () => eave + .02, .9, 9); }
      else strip(walls, [at(1, 0), at(1, 1)], [at(0, 0), at(0, 1)], base, top, .4);
      if (roomy && !P.ruin && i !== door && s.L > 4.5) { const n = Math.floor(s.L / 2.1); for (let k = 0; k < n; k++) { const t = (k + 1) / (n + 1), q = at(0, t), nx = -(s.b[1] - s.a[1]) / s.L, nz = (s.b[0] - s.a[0]) / s.L; if (Math.min(t, 1 - t) * s.L > 1.1) niches.push([q[0] + nx * .025, floor + 1.35, q[1] + nz * .025, Math.atan2(nx, nz)]); } }
      const blocks = i === door && !gable ? [[0, .5 - .55 / s.L], [.5 + .55 / s.L, 1]] : [[0, 1]]; blocks.forEach(([u, v]) => boxes.push([...at(1, u), ...at(1, v)])); });
    if (peak) { const c = longA ? [p[0], p[1], p[2], p[3]] : [p[1], p[2], p[3], p[0]], pile = thatched ? always : thatch, grow = (a, b, k) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] - (b[0] - a[0]) / l * k, a[1] - (b[1] - a[1]) / l * k]; }; // two thick slopes, hanging over the walls
      const m0 = [(c[0][0] + c[3][0]) / 2, (c[0][1] + c[3][1]) / 2], m1 = [(c[1][0] + c[2][0]) / 2, (c[1][1] + c[2][1]) / 2], r0 = grow(m0, m1, .35), r1 = grow(m1, m0, .35), yr = eave + peak + .42, k = .5, drop = peak / w2 * k;
      for (const [a, b] of [[c[0], c[1]], [c[3], c[2]]]) { const e = (q, m) => { const l = Math.hypot(q[0] - m[0], q[1] - m[1]); return [q[0] + (q[0] - m[0]) / l * k, q[1] + (q[1] - m[1]) / l * k]; }, a1 = grow(e(a, m0), e(b, m1), .35), b1 = grow(e(b, m1), e(a, m0), .35), ye = eave - drop + .42, L = Math.hypot(b1[0] - a1[0], b1[1] - a1[1]), sl = Math.hypot(peak, w2), pt = (q, y) => V(q[0], y, q[1]);
        const n = V(b1[0] - a1[0], 0, b1[1] - a1[1]).cross(V(r0[0] - a1[0], yr - ye, r0[1] - a1[1])).normalize(); if (n.y < 0) n.negate();
        pile.quad(pt(a1, ye), pt(b1, ye), pt(r1, yr), pt(r0, yr), [0, 0], [L, 0], [L, sl], [0, sl], 1, n); pile.quad(pt(a1, ye - .4), pt(b1, ye - .4), pt(b1, ye), pt(a1, ye), [0, -.4], [L, -.4], [L, 0], [0, 0], 1); pile.quad(pt(a1, ye - .4), pt(r0, yr - .4), pt(r0, yr), pt(a1, ye), [0, 0], [sl, 0], [sl, .4], [0, .4], 1); pile.quad(pt(b1, ye - .4), pt(r1, yr - .4), pt(r1, yr), pt(b1, ye), [0, 0], [sl, 0], [sl, .4], [0, .4], 1); pile.quad(pt(a1, ye - .4), pt(b1, ye - .4), pt(r1, yr - .4), pt(r0, yr - .4), [0, 0], [L, 0], [L, sl], [0, sl], 1); } }
  }
  const thatchMat = dress(new THREE.MeshStandardMaterial({ roughness: 1, side: THREE.DoubleSide }), { color: 'float t=vn(vec2(vLU.x*34.,vLU.y*2.3)),l=fract(vLU.y*1.6+.25*vn(vLU*3.));diffuseColor.rgb=mix(vec3(.25,.19,.10),vec3(.52,.42,.24),t)*(.7+.35*l)*(.75+.5*fbm(vWP.xz*.8));', ink: 'ln=.45+.55*smoothstep(.25,.5,vn(vec2(vLU.x*16.,vLU.y*1.5)));' });
  const roofs = thatch.mesh(thatchMat); roofs.visible = false; scene.add(roofs, always.mesh(thatchMat));
  if (niches.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.24, 0, 0, .24, 0, 0, .19, .62, 0, -.24, 0, 0, .19, .62, 0, -.19, .62, 0], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Array(6).fill([0, 0, 1]).flat(), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(12), 2)); const m = new THREE.InstancedMesh(g, dress(new THREE.MeshStandardMaterial({ color: 0x35322b, roughness: 1, side: THREE.DoubleSide }), { ink: 'ln=.35;' }), niches.length), o = new THREE.Object3D(); niches.forEach(([x, y, z, r], i) => { o.position.set(x, y, z); o.rotation.y = r; o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.frustumCulled = false; scene.add(m); }

  // ---------- single landmarks ----------
  const find = n => (D.names.find(q => q[0].startsWith(n)) || []).slice(1);
  const rockMat = dress(new THREE.MeshStandardMaterial({ roughness: .95 }), { color: `float n=fbm(vWP.xz*1.3+vWP.y*1.1),g=vn(vWP.xy*19.+vWP.z*17.);vec3 c=mix(vec3(.30,.295,.275),vec3(.58,.57,.54),n)*(.75+.4*g);diffuseColor.rgb=mix(c,vec3(.20,.23,.12),smoothstep(.55,.75,fbm(vWP.zx*.9+5.))*.5);`, ink: 'ln=smoothstep(.1,.5,abs(dot(normalize(normal),normalize(vViewPosition))));' });
  function boulder(x, z, sx, sy, sz, turn = 0, sunk = .25) { const g = new THREE.IcosahedronGeometry(1, 4), p = g.attributes.position, k = rnd() * 50; for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)), f = 1 + .16 * Math.sin(v.x * 3.1 + k) * Math.cos(v.z * 2.7 + k * 2) + .1 * Math.sin(v.y * 5.3 + v.x * 4 + k) + .035 * Math.sin(v.z * 13 + v.y * 11 + k); const q = V(Math.sign(v.x) * Math.abs(v.x) ** .8, Math.sign(v.y) * Math.abs(v.y) ** .75, Math.sign(v.z) * Math.abs(v.z) ** .8).multiplyScalar(f); p.setXYZ(i, q.x, q.y, q.z); } g.computeVertexNormals(); const m = new THREE.Mesh(g, rockMat); m.scale.set(sx, sy, sz); m.rotation.y = turn; m.position.set(x, G(x, z) + sy * (1 - sunk * 2), z); m.castShadow = m.receiveShadow = true; scene.add(m); return m; }
  const block = (x, y, z, w, h, d, r = 0) => { const pl = new THREE.Mesh(new THREE.BoxGeometry(w, h, d, 1, 1, 1), rockMat); pl.position.set(x, y + h / 2, z); pl.rotation.y = r; pl.castShadow = pl.receiveShadow = true; scene.add(pl); return pl; };
  const hewn = (a, b) => dress(new THREE.MeshStandardMaterial({ roughness: .85 }), { color: `float n=fbm(vWP.xz*1.1+vWP.y*1.3),g=vn(vWP.xy*31.+vWP.z*27.);diffuseColor.rgb*=mix(${a},${b},n)*(.82+.26*g);`, ink: 'ln=smoothstep(.02,.3,abs(dot(normalize(normal),normalize(vViewPosition))));' });
  const many = (geo, mat, list) => { if (!list.length) return; const m = new THREE.InstancedMesh(geo, mat, list.length), o = new THREE.Object3D(); list.forEach(([x, y, z, ry, sx, sy, sz], i) => { o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.set(sx, sy, sz); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m; };
  many(new THREE.BoxGeometry(1, 1, 1), hewn('vec3(.36,.22,.16)', 'vec3(.56,.40,.30)'), posts); many(new THREE.BoxGeometry(1, 1, 1), hewn('vec3(.42,.38,.33)', 'vec3(.66,.62,.56)'), heads);
  // stairs: a row of stone treads over a ramp in the ground
  for (const st of D.stairs || []) { const [ax, az] = st.a, [bx, bz] = st.b, L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, ya = G(ax - ux * L * .3, az - uz * L * .3), yb = G(bx + ux * L * .15, bz + uz * L * .15), n = Math.max(2, Math.ceil(Math.abs(yb - ya) / .2)), list = [];
    for (let i = 0; i < n; i++) { const t = (i + .5) / n, top = yb > ya ? mix(ya, yb, (i + 1) / n) : mix(ya, yb, i / n); list.push([ax + ux * L * t, top - .3, az + uz * L * t, Math.atan2(-uz, ux), L / n + .02, .6, st.w]); }
    many(new THREE.BoxGeometry(1, 1, 1), hewn('vec3(.40,.38,.35)', 'vec3(.60,.58,.54)'), list); }
  // a drawing cut into stone: dark lines on a pale ground, used for colour and for depth
  const carve = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.fillStyle = '#e4e4e4'; g.fillRect(0, 0, w, h); g.strokeStyle = g.fillStyle = '#5a5a5a'; g.lineWidth = Math.max(2, w / 90); g.lineJoin = 'round'; f(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  if (D.pyramids) { const pile = new Pile(); // each pyramid: flat stone faces from the mapped base up to the top, laid just over the ground
    for (const q of D.pyramids) { const f0 = q.foot - D.base + .5, top = V(q.top[0], f0 + q.h, q.top[1]); q.p.forEach((a, i) => { const b = q.p[(i + 1) % q.p.length]; let A = V(a[0], f0, a[1]), B = V(b[0], f0, b[1]); A.add(A.clone().sub(top).multiplyScalar(.06)); B.add(B.clone().sub(top).multiplyScalar(.06)); if (B.clone().sub(A).cross(top.clone().sub(A)).y < 0) [A, B] = [B, A]; const L = A.distanceTo(B), S = top.distanceTo(A.clone().lerp(B, .5)); pile.quad(A, B, top, top, [0, 0], [L, 0], [L / 2, S], [L / 2, S], q.h > 100 ? 1.5 : 1.1); }); }
    scene.add(pile.mesh(stoneMat)); }
  if (D.stones) { const list = []; // standing stones: upright boulders where the map marks them. Heights are mapped ones, or else an estimate
    for (const [x, z, h] of D.stones) { const t = h || (P.stone || 2) * (.6 + rnd() * .8), w = Math.min(t * .5, 1.6) * (.7 + rnd() * .5); list.push([x, G(x, z) + t * .42, z, rnd() * 6.3, w, t * .6, w * (.45 + rnd() * .3)]); boxes.push([x - .4, z, x + .4, z]); }
    many(new THREE.IcosahedronGeometry(1, 2), rockMat, list); }
  if (key === 'tiwanaku') {
    const tone = { grey: ['vec3(.33,.33,.325)', 'vec3(.55,.545,.53)'], red: ['vec3(.40,.25,.18)', 'vec3(.60,.42,.31)'] }, plainM = { grey: hewn(...tone.grey), red: hewn(...tone.red) };
    const carved = (tex, c) => { const m = hewn(...tone[c]); m.map = tex; m.bumpMap = tex; m.bumpScale = 2.2; return m; };
    const box = (x, z, w, h, d, turn, mats, sink = .25) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats); o.position.set(x, G(x, z) + h / 2 - sink, z); o.rotation.y = turn; o.castShadow = o.receiveShadow = true; scene.add(o); return o; };
    // a standing figure in the Tiwanaku manner: banded headdress, square eyes with tear lines, both hands on the chest holding a cup and a sceptre
    const figure = beard => carve(256, 768, (g, w, h) => { const R = (x, y, a, b) => g.strokeRect(x * w, y * h, a * w, b * h), F = (x, y, a, b) => g.fillRect(x * w, y * h, a * w, b * h);
      R(.1, .02, .8, .07); for (let i = 0; i < 6; i++) R(.14 + i * .125, .035, .09, .04); R(.12, .09, .76, .2); F(.24, .13, .16, .035); F(.6, .13, .16, .035); for (const x of [.28, .34, .64, .7]) F(x, .165, .02, .06); R(.44, .13, .12, .1); R(.34, .245, .32, .03); F(.02, .12, .08, .12); F(.9, .12, .08, .12);
      if (beard) { g.beginPath(); g.moveTo(.16 * w, .24 * h); g.lineTo(.3 * w, .33 * h); g.lineTo(.7 * w, .33 * h); g.lineTo(.84 * w, .24 * h); g.stroke(); }
      R(.08, .33, .84, .3); R(.12, .37, .2, .18); R(.68, .37, .2, .18); R(.2, .4, .12, .11); F(.22, .36, .08, .04); R(.72, .34, .06, .2); F(.7, .34, .1, .03); for (let i = 0; i < 4; i++) { F(.36 + i * .025, .47, .015, .05); F(.56 + i * .025, .47, .015, .05); }
      R(.06, .63, .88, .05); for (let i = 0; i < 7; i++) R(.09 + i * .12, .64, .08, .03); R(.1, .68, .8, .24); F(.49, .68, .02, .24); for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { g.beginPath(); g.arc((.17 + i * .13) * w, (.715 + j * .055) * h, .035 * w, 0, 7); g.stroke(); } R(.06, .92, .88, .06); });
    const stela = (name, w, h, d, c, turn, beard) => { const q = find(name); if (!q.length) return; const f = carved(figure(beard), c), s = plainM[c]; return box(q[0], q[1], w, h + .3, d, turn, [s, s, s, s, f, f], .3); };
    stela('Monolito Ponce', .85, 3, .6, 'grey', Math.PI / 2); stela('Monolito del Fraile', .8, 3, .6, 'red', -Math.PI / 2); { const b = stela('Monolito Barbado', .75, 2.5, .6, 'red', Math.PI, true); if (b) for (const e of [-1, 1]) box(b.position.x + e * 1.5, b.position.z + .4, .4, 1.1, .3, .2 * e, plainM.red); }
    { const q = find('Monolito sin cabeza'); if (q.length) box(q[0], q[1], .75, 1.5, .55, .3, plainM.red); }
    { // the Gate of the Sun: one block, 3 m by 4 m, with the frieze over the doorway
      const [x, z] = find('Puerta del Sol'), tex = carve(1024, 768, (g, w, h) => { const cx = w / 2, R = (x, y, a, b) => g.strokeRect(x, y, a, b); g.lineWidth = 5;
        R(40, 40, w - 80, 250); R(cx - 80, 30, 160, 270); g.beginPath(); g.arc(cx, 120, 44, 0, 7); g.stroke(); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; g.beginPath(); g.moveTo(cx + Math.cos(a) * 48, 120 + Math.sin(a) * 48); g.lineTo(cx + Math.cos(a) * 68, 120 + Math.sin(a) * 68); g.stroke(); } g.fillRect(cx - 22, 108, 12, 10); g.fillRect(cx + 10, 108, 12, 10); g.fillRect(cx - 12, 136, 24, 6);
        R(cx - 40, 190, 80, 80); g.fillRect(cx - 72, 170, 10, 110); g.fillRect(cx + 62, 170, 10, 110); g.lineWidth = 3;
        for (const side of [-1, 1]) for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) { const px = cx + side * (112 + i * 46) - 18, py = 54 + r * 62; R(px, py, 36, 50); g.beginPath(); g.arc(px + 18 + side * -6, py + 15, 7, 0, 7); g.stroke(); g.beginPath(); g.moveTo(px + 18, py + 24); g.lineTo(px + 18 + side * 10, py + 44); g.lineTo(px + 18 - side * 10, py + 44); g.stroke(); }
        g.lineWidth = 4; g.beginPath(); for (let i = 0; i <= 20; i++) { const px = 50 + i * (w - 100) / 20; g.lineTo(px, i % 2 ? 300 : 322); g.lineTo(px + (w - 100) / 20, i % 2 ? 300 : 322); } g.stroke(); });
      tex.repeat.set(1 / 4, 1 / 3); tex.offset.set(.5, 0);
      const sh = new THREE.Shape([[-2, 0], [-.42, 0], [-.42, 1.4], [.42, 1.4], [.42, 0], [2, 0], [2, 3], [-2, 3]].map(q => new THREE.Vector2(...q))), o = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .5, bevelEnabled: true, bevelSize: .015, bevelThickness: .015, bevelSegments: 1 }).translate(0, 0, -.25), [carved(tex, 'grey'), plainM.grey]);
      o.position.set(x, G(x, z) - .05, z); o.rotation.y = Math.PI / 2; o.castShadow = o.receiveShadow = true; scene.add(o); boxes.push([x, z - 2, x, z - .45], [x, z + .45, x, z + 2]); }
    if (D.gate) { const [x, z] = D.gate.at, [fx, fz] = D.gate.face, y = G(x - fx * 2, z - fz * 2), turn = Math.atan2(-fz, fx); for (const e of [-1, 1]) block(x - fz * e * 2.1, y - .3, z + fx * e * 2.1, .9, 3.6, 1.1, turn); block(x, y + 2.9, z, .9, .7, 5.4, turn); }
  } else if (key === 'mycenae') {
    const lime = hewn('vec3(.40,.385,.35)', 'vec3(.63,.61,.56)'), area = n => (D.areas.find(a => a.n === n) || {}).p;
    { // the Lion Gate: two upright stones, a lintel 4.5 m long, and the carved slab in the triangle above it
      const [x, z] = find('Lion Gate'), ux = .68, uz = .733, vx = -uz, vz = ux, y = G(x, z), turn = Math.atan2(-vz, vx), at = (a, d) => [x + vx * a + ux * d, z + vz * a + uz * d];
      const put = (a, d, y0, w, h, dp, m = lime) => { const [px, pz] = at(a, d), o = new THREE.Mesh(new THREE.BoxGeometry(w, h, dp), m); o.position.set(px, y + y0 + h / 2, pz); o.rotation.y = turn; o.castShadow = o.receiveShadow = true; scene.add(o); };
      for (const e of [-1, 1]) { put(e * 2.05, 0, -.4, 1, 3.35, 1.7); put(e * 3.6, 0, -.4, 2.1, 7.2, 2.2); boxes.push([...at(e * 1.55, 0), ...at(e * 4.6, 0)]); } put(0, 0, 2.95, 4.5, .8, 2); put(0, .75, 3.75, 4.5, 3.05, .7);
      const tex = carve(720, 600, (g, w, h) => { g.fillStyle = '#b9b9b9'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2f2f2'; g.strokeStyle = '#555'; g.lineWidth = 5; const shape = pts => { g.beginPath(); pts.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](a, b)); g.closePath(); g.fill(); g.stroke(); };
        shape([[200, 590], [520, 590], [520, 486], [200, 486]]); shape([[338, 470], [382, 470], [396, 200], [324, 200]]); shape([[300, 200], [420, 200], [420, 165], [300, 165]]); for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(318 + i * 28, 145, 12, 0, 7); g.fill(); g.stroke(); }
        for (const e of [-1, 1]) { const X = a => 360 + e * a; // a lioness, hind feet on the ground, front paws on the altar, head lost
          shape([[X(310), 590], [X(240), 590], [X(225), 520], [X(190), 452], [X(152), 484], [X(112), 484], [X(112), 458], [X(140), 440], [X(125), 360], [X(95), 290], [X(70), 232], [X(98), 206], [X(130), 270], [X(170), 340], [X(225), 420], [X(262), 500]]); } });
      tex.repeat.set(1 / 3.6, 1 / 3); tex.offset.set(.5, 0); const m = hewn('vec3(.45,.43,.39)', 'vec3(.66,.64,.59)'); m.map = tex; m.bumpMap = tex; m.bumpScale = 5;
      const tri = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape([[-1.8, 0], [1.8, 0], [0, 3]].map(q => new THREE.Vector2(...q))), { depth: .6, bevelEnabled: false }), [m, lime]), [tx, tz] = at(0, .3);
      tri.position.set(tx, y + 3.75, tz); tri.rotation.y = Math.atan2(-ux, -uz); tri.castShadow = tri.receiveShadow = true; scene.add(tri); }
    { const p = area('Grave Circle A'), list = []; // a double ring of upright slabs round the royal graves
      if (p) for (let i = 0; i < p.length - 1; i++) { const [a, b] = [p[i], p[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / .95)), nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L; for (let e = 0; e < n; e++) for (const o of [-.6, .6]) { const t = (e + .5) / n, x = mix(a[0], b[0], t) + nx * o, z = mix(a[1], b[1], t) + nz * o; list.push([x, G(x, z) + .5, z, Math.atan2(-(b[1] - a[1]), b[0] - a[0]), .88, 1.3 + rnd() * .15, .16]); } }
      many(new THREE.BoxGeometry(1, 1, 1), lime, list); }
  } else if (key === 'giza') {
    { const a = (D.areas.find(q => q.n === 'The Great Sphinx') || {}).p; // the Sphinx from simple blocks: 73 m long, 19 m wide at the back, 20 m high, facing east
      if (a) { const xs = a.map(q => q[0]), zs = a.map(q => q[1]), x0 = Math.min(...xs), zc = (Math.min(...zs) + Math.max(...zs)) / 2, y = G(x0 + 30, zc) - .5, lime = hewn('vec3(.50,.43,.31)', 'vec3(.80,.71,.54)');
        const put = (a0, a1, w, y0, h, dz = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(a1 - a0, h, w), lime); o.position.set(x0 + (a0 + a1) / 2, y + y0 + h / 2, zc + dz); o.castShadow = o.receiveShadow = true; scene.add(o); };
        put(3, 50, 12, 0, 10.5); put(1, 17, 19, 0, 8.5); put(44, 56, 10.5, 0, 13.5); put(52, 73, 4, 0, 3.2, -4.6); put(52, 73, 4, 0, 3.2, 4.6); put(48.5, 53, 9.5, 11.5, 8);
        const head = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 3), lime); head.scale.set(4, 4.6, 3.6); head.position.set(x0 + 54, y + 16, zc); head.castShadow = true; scene.add(head); boxes.push([x0 + 1, zc, x0 + 73, zc]); } }
  } else if (P.auto) { // a place built straight from the map, with no hand-made landmarks
  } else if (key === 'machu-picchu') {
    { const [x, z] = find('Intihuantana'), y = G(x, z); block(x, y - .6, z, 4.6, 1.0, 3.6, .3); block(x + .2, y + .4, z, 3.2, .45, 2.5, .3); block(x + .3, y + .85, z + .1, 2, .35, 1.6, .3); block(x + .1, y + 1.2, z, .55, 1.15, .45, .3); }
    { const [x, z] = find('Roca Sagrada'); boulder(x, z, 3.9, 2.9, .75, -.75, .16); }
    { const [x, z] = find('Roca Funeraria'); boulder(x, z, 2.2, 1.1, 1.5, .4); }
    { const [x, z] = find('Caos Granatico'); for (let i = 0; i < 46; i++) { const a = rnd() * 6.3, r = Math.sqrt(rnd()) * 17, s = .5 + rnd() * 1.5; boulder(x + Math.cos(a) * r * .8, z + Math.sin(a) * r, s * 1.2, s * .7, s, rnd() * 6); } }
    { const [x, z] = find('Templo del Condor'); boulder(x - 2.8, z - 1.4, 3.3, 2.6, .9, .5, .1); boulder(x + 2.6, z - 1.8, 3.1, 2.4, .9, -.6, .1); }
    { const [x, z] = find('Templo del Sol'), y = G(x, z), O = [], I = []; for (let i = 0; i <= 18; i++) { const a = -.5 + i / 18 * 3.9; O.push([x + Math.cos(a) * 5.2, z + Math.sin(a) * 4.4]); I.push([x + Math.cos(a) * 4.45, z + Math.sin(a) * 3.65]); } strip(walls, O, I, (a, b) => Math.min(G(a, b), y) - .5, () => y + 3.5, .5, .9, .05); boulder(x, z, 2.5, .7, 2, 0, .1); O.slice(0, -1).forEach((q, i) => boxes.push([...q, ...O[i + 1]])); }
  } else if (key === 'pumapunku') {
    const cut = (a, b) => dress(new THREE.MeshStandardMaterial({ roughness: .8 }), { color: `float n=fbm(vWP.xz*1.1+vWP.y*1.3),g=vn(vWP.xy*31.+vWP.z*27.);diffuseColor.rgb=mix(${a},${b},n)*(.82+.26*g);`, ink: 'ln=smoothstep(.02,.3,abs(dot(normalize(normal),normalize(vViewPosition))));' });
    const red = cut('vec3(.30,.16,.105)', 'vec3(.50,.31,.215)'), grey = cut('vec3(.27,.27,.265)', 'vec3(.47,.465,.45)');
    const put = (g, m, x, z, y = 0, turn = 0, tilt = 0, roll = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, G(x, z) + y, z); o.rotation.set(tilt, turn, roll, 'YXZ'); o.castShadow = o.receiveShadow = true; scene.add(o); return o; };
    // an H-block: 1 m tall, with stepped notches above and below, a hollow behind the crossbar and little niches in the arms
    const outline = (w, h, nw, nd) => new THREE.Shape([[-w, -h], [-nw, -h], [-nw, -h + nd], [nw, -h + nd], [nw, -h], [w, -h], [w, h], [nw, h], [nw, h - nd], [-nw, h - nd], [-nw, h], [-w, h]].map(q => new THREE.Vector2(...q)));
    const niche = (s, x, y, w, h) => { const p = new THREE.Path(); p.moveTo(x - w, y - h); p.lineTo(x - w, y + h); p.lineTo(x + w, y + h); p.lineTo(x + w, y - h); p.closePath(); s.holes.push(p); };
    const front = outline(.5, .5, .2, .24), mid = outline(.5, .5, .15, .19), back = outline(.5, .5, .15, .19); niche(front, 0, 0, .13, .13); for (const a of [-1, 1]) for (const b of [-1, 1]) niche(front, a * .35, b * .3, .055, .075); niche(mid, 0, 0, .085, .085);
    const parts = [[front, .1, .2], [mid, .1, .1], [back, .34, -.24]].map(([s, d, z]) => new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, bevelSegments: 1 }).translate(0, 0, z)); const hBlock = new THREE.BufferGeometry(); for (const n of ['position', 'normal', 'uv']) hBlock.setAttribute(n, new THREE.Float32BufferAttribute(parts.flatMap(g => [...g.attributes[n].array]), n === 'uv' ? 2 : 3));
    const [hx, hz] = find('Bloques en H'); for (let i = 0; i < 9; i++) put(hBlock, grey, hx - 4.6 + i * 1.17, hz - .6 + Math.sin(i * 2.1) * .06, .47, Math.PI + Math.sin(i * 3.3) * .05, 0, Math.sin(i * 1.7) * .012);
    for (let i = 0; i < 7; i++) put(hBlock, grey, hx - 12 + rnd() * 26, hz + 5 + rnd() * 17, .16, rnd() * 6, -1.5 + rnd() * .1, rnd() * .1);
    // the stone platform: a row of enormous sandstone slabs, the two biggest at their published sizes
    let zz = -18; [[5.17, 7.81, 1.07], [6.4, 6.2, .9], [2.5, 7.9, 1.86], [6.6, 6.6, .95], [6.2, 5.6, .85], [5.6, 4.4, .8]].forEach(([w, l, h], i) => { put(new THREE.BoxGeometry(w, h, l), red, 52 + (6.6 - w) / 2 * (i % 2 ? 1 : -1) * .4, zz + l / 2, h / 2 - (h > 1.5 ? .7 : .35), .05 + Math.sin(i * 4) * .025, Math.sin(i * 5) * .02, Math.cos(i * 3) * .025); zz += l + .35; });
    for (let i = 0; i < 74; i++) { const s = .35 + rnd() * 1.5, r = rnd() < .55, x = 22 + rnd() * 46, z = -27 + rnd() * 54; if (Math.abs(x - 52) < 4.4 && z > -19 && z < 22) continue; if (Math.abs(z - hz) < 4.5 && Math.abs(x - hx) < 8) continue; put(new THREE.BoxGeometry(s * (.8 + rnd()), s * (.3 + rnd() * .5), s * (.7 + rnd() * .8)), r ? red : grey, x, z, s * .1, rnd() * 6, (rnd() - .5) * .24, (rnd() - .5) * .24); }
    { const [x, z] = find('Puerta'), gate = new THREE.Shape([[-1.5, 0], [-.42, 0], [-.42, 1.8], [.42, 1.8], [.42, 0], [1.5, 0], [1.5, 2.8], [-1.5, 2.8]].map(q => new THREE.Vector2(...q))); niche(gate, -.95, 1.1, .2, .3); niche(gate, .95, 1.1, .2, .3); put(new THREE.ExtrudeGeometry(gate, { depth: .42, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 1 }), grey, x, z, -.08, Math.PI / 2 + .1); }
  } else {
    { const [x, z] = find('Trono del Inka'), y = G(x, z); boulder(x, z - 3.5, 11, 3, 5.5, .1, .28); for (let i = 0; i < 6; i++) block(x - 1 + (i % 2) * .5, y - .5, z + 3.4 - i * .8, 7.4 - i * .9, .7 + i * .42, .9, .05); }
    { const [x, z] = find('Suchuna'); for (let i = 0; i < 9; i++) boulder(x - 26 + i * 6.4 + rnd() * 2, z + Math.sin(i) * 7, 6.5, 1.5 + rnd(), 9 + rnd() * 5, rnd() * .6 - .3, .34); }
  }
  scene.add(walls.mesh(stoneMat));

  // ---------- trees and grass ----------
  { const spots = [], want = P.sand ? 0 : HI ? 2600 : 900; for (let i = 0; i < want * 14 && spots.length < want; i++) { const x = (rnd() * 2 - 1) * (HX + 170), z = (rnd() * 2 - 1) * (HZ + 170), inn = Math.abs(x) < HX - 2 && Math.abs(z) < HZ - 2, s = slopeAt(x, z); if (inn ? !(cov(x, z, 1) > 100 && cov(x, z, 0) < 50) : P.green ? s < .35 : rnd() > .1) continue; if (D.houses.some(h => Math.hypot(h.p[0][0] - x, h.p[0][1] - z) < 11)) continue; spots.push([x, z]); }
    const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .2 * Math.sin(x * 5 + y * 3) * Math.sin(z * 6 + y * 4); p.setXYZ(i, x * k, y * k, z * k); } g.computeVertexNormals();
    const m = new THREE.InstancedMesh(g, dress(new THREE.MeshStandardMaterial({ roughness: 1 }), { color: 'diffuseColor.rgb*=.45+.9*vn(vWP.xz*3.+vWP.y*2.7);', ink: 'ln=.5+.5*smoothstep(.15,.5,abs(dot(normalize(normal),normalize(vViewPosition))));' }), spots.length), o = new THREE.Object3D(), c = new THREE.Color(); spots.forEach(([x, z], i) => { const s = 1.8 + rnd() * 2.6; o.position.set(x, G(x, z) + s * .75, z); o.scale.set(s, s * (1 + rnd() * .6), s); o.rotation.y = rnd() * 6; o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, c.setHSL(.23 + rnd() * .07, .42, .13 + rnd() * .09)); }); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); }
  const TILE = 34, NG = HI ? 26000 : 7000, seeds = Array.from({ length: NG }, () => [Math.random() * TILE, Math.random() * TILE, .6 + Math.random() * .9, Math.random() * 6.3, 1e9, 1e9]); let turf;
  { const v = [], uv = [], nr = [], ix = []; for (let b = 0; b < 7; b++) { const a = b * 2.4, r = .07 * (b % 3), hh = .1 + .04 * (b % 3), w = .008, c = Math.cos(a), s = Math.sin(a), o = v.length / 3; v.push(c * r - s * w, -.03, s * r + c * w, c * r + s * w, -.03, s * r - c * w, c * (r + .06), hh, s * (r + .06)); nr.push(0, 1, 0, 0, 1, 0, 0, 1, 0); uv.push(0, 0, 1, 0, .5, 1); ix.push(o, o + 1, o + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nr, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
    turf = new THREE.InstancedMesh(g, dress(new THREE.MeshStandardMaterial({ roughness: .9, side: THREE.DoubleSide }), { move: '#ifdef USE_INSTANCING\ntransformed.x+=sin(uTime*1.7+instanceMatrix[3].x*.6+instanceMatrix[3].z*.4)*.03*uv.y;\n#endif', color: `diffuseColor.rgb*=.45+.85*vLU.y;`, ink: 'ln=.7;' }), NG); const c = new THREE.Color(); seeds.forEach((s, i) => turf.setColorAt(i, P.green ? c.setHSL(.21 + Math.random() * .06, .5, .15 + Math.random() * .12) : c.setHSL(.13 + Math.random() * .06, .42, .22 + Math.random() * .15))); turf.receiveShadow = true; turf.frustumCulled = false; if (!P.sand) scene.add(turf); }
  const ob = new THREE.Object3D(); function mow(x, z) { let ch = false; for (let i = 0; i < NG; i++) { const s = seeds[i], a = s[0] + Math.round((x - s[0]) / TILE) * TILE, b = s[1] + Math.round((z - s[1]) / TILE) * TILE; if (a === s[4] && b === s[5]) continue; s[4] = a; s[5] = b; ch = true; const bad = Math.abs(a) > HX - 2 || Math.abs(b) > HZ - 2 || cov(a, b, 0) > 90 || cov(a, b, 2) > 90 || Math.abs(G(a + .7, b) - G(a - .7, b)) + Math.abs(G(a, b + .7) - G(a, b - .7)) > 1.1; ob.position.set(a, bad ? -99 : G(a, b), b); ob.rotation.y = s[3]; ob.scale.setScalar(bad ? .001 : s[2]); ob.updateMatrix(); turf.setMatrixAt(i, ob.matrix); } if (ch) turf.instanceMatrix.needsUpdate = true; }

  // ---------- moving ----------
  const guide = new Guide(), condor = new Condor(); scene.add(guide.root, condor.root); condor.root.visible = false;
  let mode = 'walk', yaw = 0, pitch = 0, glide = null, stop = 0, drawing = false, wipeTo = -2, sound = true, talkUntil = 0, said = null, names = false, lookX = 0, lookY = 0; const pos = V(0, 0, 0), vel = V(0, 0, 0), keys = {}, stick = { x: 0, y: 0 }, lift = { v: 0 }, fly = { p: V(0, 0, 0), yaw: 0, climb: 0, bank: 0, speed: 15 };
  const aim = (p, l) => { const d = l.clone().sub(p); return [Math.atan2(-d.x, -d.z), Math.atan2(d.y, Math.hypot(d.x, d.z))]; };
  let eyeY = 0; const EYE = 1.66;
  function say(s) { said = s; const es = language() === 'es'; $('es').hidden = !es; $('es').textContent = s.es; $('en').textContent = s.en; $('talk').hidden = false; talkUntil = speak(s, sound, () => talkUntil = performance.now() + 150); }
  selector($('lang'), () => { if (said && !$('talk').hidden) say(said); });
  function go(i, jump) {
    const n = P.stops.length; stop = (i + n) % n; const s = P.stops[stop], to = V(s.at[0], G(...s.at) + EYE + (s.up || 0), s.at[1]), look = V(s.look[0], G(s.look[0], s.look[1]) + s.look[2], s.look[1]), [y, p] = aim(to, look); hush(); $('talk').hidden = true; setMode('walk', true);
    const d = V(look.x - to.x, 0, look.z - to.z).normalize(), side = V(-d.z, 0, d.x), g = to.clone().addScaledVector(d, 3.9).addScaledVector(side, 2.05); guide.target.set(g.x, 0, g.z); guide.point = look; if (jump || guide.root.position.distanceTo(g) > 30) guide.root.position.set(g.x, 0, g.z);
    if (jump) { pos.copy(to); eyeY = to.y; yaw = y; pitch = p; if (!Q.has('test')) say(s); } else { const L = pos.distanceTo(to); glide = { from: V(pos.x, eyeY, pos.z), to, y0: yaw, y1: yaw + Math.atan2(Math.sin(y - yaw), Math.cos(y - yaw)), p0: pitch, p1: p, t: 0, T: clamp(L / 22, 2.2, 7), up: L > 25 ? L * .22 + 6 : 0, then: () => say(s) }; }
    $('place').textContent = s.name; document.querySelectorAll('#stops button').forEach((b, k) => b.setAttribute('aria-current', k === stop));
  }
  P.stops.forEach((s, i) => { const b = document.createElement('button'); b.textContent = s.name; b.onclick = () => { go(i); $('menu').open = false; }; $('stops').append(b); });
  const TIPS = { bird: touch ? 'Use the pad: left and right to turn, up to climb, down to dive.' : 'Arrow keys fly the condor: left and right to turn, up to climb, down to dive. Hold Shift to go faster.', drone: touch ? 'Use the pad to move, Up and Down for height, and drag to look around.' : 'Arrow keys or W, A, S, D move the drone. E goes up, Q goes down, and dragging looks around.', walk: touch ? 'Drag to look. Walk with the pad.' : 'Drag to look. Walk with the arrow keys or W, A, S, D.' };
  let over = false, overA = Math.atan2(P.bird[0], P.bird[2]); // the fly-over: the drone circles the site by itself until you steer
  const setOver = v => { over = v; $('over').setAttribute('aria-pressed', v); if (v) { setMode('drone', true); $('tip').textContent = 'Flying over by itself. Press an arrow key or drag to take the controls.'; $('tip').hidden = false; } };
  function setMode(m, quiet) {
    if (m !== 'drone' && over) setOver(false);
    if (m === mode && quiet) return; const was = mode; mode = m; ['walk', 'bird', 'drone'].forEach(k => $(k).setAttribute('aria-pressed', k === m)); condor.root.visible = m === 'bird'; $('lift').hidden = !(touch && m === 'drone'); $('help').textContent = TIPS[m]; $('tip').textContent = TIPS[m]; $('tip').hidden = m === 'walk'; $('next').hidden = m !== 'walk'; lookX = lookY = 0; glide = null; vel.set(0, 0, 0); clearTimeout(setMode.t);
    if (m !== 'walk') { hush(); talkUntil = 0; $('talk').hidden = true; $('place').textContent = P.name; setMode.t = setTimeout(() => $('tip').hidden = true, 12000); }
    if (m === 'bird') { if (was === 'walk') fly.p.set(pos.x, Math.max(eyeY + 14, G(pos.x, pos.z) + 16), pos.z); else fly.p.copy(pos); fly.yaw = yaw; fly.climb = .28; fly.bank = 0; fly.boost = 2.2; }
    if (m === 'drone') { if (was === 'bird') pos.copy(fly.p); else pos.y = G(pos.x, pos.z) + 9; pitch = -.25; }
    if (m === 'walk' && !quiet) { const q = was === 'bird' ? fly.p : pos; let b = 0, bd = 1e9; P.stops.forEach((s, i) => { const d = Math.hypot(s.at[0] - q.x, s.at[1] - q.z); if (d < bd) { bd = d; b = i; } }); pos.copy(q); eyeY = q.y; go(b); } // land at the nearest stop
  }
  $('walk').onclick = () => mode !== 'walk' && setMode('walk'); $('bird').onclick = () => setMode(mode === 'bird' ? 'walk' : 'bird'); $('drone').onclick = () => setMode(mode === 'drone' ? 'walk' : 'drone'); $('next').onclick = () => go(stop + 1); $('over').onclick = () => setOver(!over); if (new URLSearchParams(location.search).has('fly')) setTimeout(() => setOver(true), 1200);
  const toggle = (id, f) => $(id).onclick = () => $(id).setAttribute('aria-pressed', f()); toggle('roofs', () => roofs.visible = !roofs.visible); toggle('names', () => names = !names); if (!P.green) $('roofs').hidden = true;
  const draw = () => { drawing = !drawing; wipeTo = drawing ? 9500 : -2; $('draw').textContent = drawing ? 'Realistic view' : 'Line drawing'; $('draw').setAttribute('aria-pressed', drawing); }; $('draw').onclick = draw;
  // wireframe: the land becomes a survey grid with height lines, and everything built becomes its bare mesh, glowing on black
  const night = new THREE.Color(0x05090c), fog0 = scene.fog.color.clone(), wires = [];
  const gridMat = new THREE.ShaderMaterial({ uniforms: { uEye: U.uEye }, vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `varying vec3 w;uniform vec3 uEye;float ln(float v,float s){float q=v/s;return 1.-smoothstep(0.,1.4*fwidth(q),abs(fract(q-.5)-.5));}
      void main(){float d=distance(w,uEye);float a=smoothstep(420.,120.,d),b=smoothstep(60.,300.,d)*smoothstep(9000.,2500.,d);
      float g=max(ln(w.x,5.),ln(w.z,5.))*a*.55+max(ln(w.x,50.),ln(w.z,50.))*max(b,.35);float fy=fwidth(w.y);float c=(ln(w.y,2.)*a*.8+ln(w.y,20.)*b)*smoothstep(.004,.03,fy);
      vec3 col=vec3(.07,.42,.36)*g+vec3(.30,.85,.62)*c;gl_FragColor=vec4(mix(vec3(.02,.035,.047),col,clamp(g+c,0.,1.))*exp(-d*.00018),1.);}` });
  // stone walls show every joint between their stones as a bright line
  const jointMat = new THREE.ShaderMaterial({ uniforms: { uEye: U.uEye }, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2, vertexShader: 'attribute float aSize;varying float vSize;varying vec2 vLU;varying vec3 w;void main(){vSize=aSize;vLU=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `varying float vSize;varying vec2 vLU;varying vec3 w;uniform vec3 uEye;float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
      void main(){${STONE}float d=distance(w,uEye);float line=(1.-smoothstep(.0,.05+px*1.5,d2-d1))*keep;gl_FragColor=vec4(mix(vec3(.02,.035,.047),vec3(1.,.93,.75),line*exp(-d*.0012)),1.);}` });
  const backMat = new THREE.MeshBasicMaterial({ color: night, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2, side: THREE.DoubleSide }), lineMat = c => new THREE.MeshBasicMaterial({ wireframe: true, color: c }), stoneLine = lineMat(0x8a7d5c), otherLine = lineMat(0x8fe3ff), treeLine = lineMat(0x2f8f5f);
  let wired = false;
  const wire = () => { wired = !wired;
    if (wired && !wires.length) { const todo = []; scene.traverse(o => { if (o.isMesh && o !== dome && o !== turf && !guide.root.getObjectById(o.id) && !condor.root.getObjectById(o.id)) todo.push(o); });
      for (const o of todo) { const land = o.material === groundMat || o.material.customProgramCacheKey?.() === 'lip' || (o.geometry.index && o.geometry.index.count === (NR - 1) * NS * 6); o.userData.solid = o.material; o.userData.dark = land ? gridMat : o.material === stoneMat ? jointMat : Array.isArray(o.material) ? o.material.map(() => backMat) : backMat;
        if (!land) { const keep = o.userData; o.userData = {}; const w = o.clone(false); o.userData = keep; w.material = o.material === stoneMat ? stoneLine : o.isInstancedMesh && o.count > 800 ? treeLine : otherLine; w.castShadow = w.receiveShadow = false; w.visible = false; o.parent.add(w); wires.push(w); } wires.push(o); } }
    for (const o of wires) { if (o.userData.dark) o.material = wired ? o.userData.dark : o.userData.solid; else o.visible = wired; }
    dome.visible = !wired; scene.background = wired ? night : null; scene.fog.color.copy(wired ? night : fog0); scene.fog.density = wired ? .0009 : .000135; renderer.shadowMap.enabled = !wired; renderer.toneMapping = wired ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping; turf.visible = !wired; $('wire').setAttribute('aria-pressed', wired); $('draw').disabled = wired; shade = ''; };
  $('wire').onclick = wire;
  $('sound').onclick = () => { sound = !sound; $('sound').textContent = sound ? 'Voice on' : 'Voice off'; $('sound').setAttribute('aria-pressed', sound); if (!sound) hush(); talkUntil = Math.min(talkUntil, performance.now() + 2500); };
  addEventListener('keydown', e => { if (e.target.tagName === 'SELECT') return; keys[e.code] = 1; if (/Arrow|Space/.test(e.code)) { if (e.code !== 'Space' || e.target.tagName !== 'BUTTON') e.preventDefault(); } if (e.code === 'KeyB') setMode(mode === 'bird' ? 'walk' : 'bird'); if (e.code === 'KeyL' && !wired) draw(); if (e.code === 'KeyF') wire(); if (e.code === 'KeyN') go(stop + 1); }); addEventListener('keyup', e => keys[e.code] = 0); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; });
  const cv = $('view'); let drag = null; cv.addEventListener('pointerdown', e => { if (!drag) { drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); } }); ['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, () => drag = null));
  cv.addEventListener('pointermove', e => { if (!drag || drag.id !== e.pointerId) return; if (over) setOver(false); const k = touch ? .0052 : .0036, dx = (e.clientX - drag.x) * k, dy = (e.clientY - drag.y) * k; drag.x = e.clientX; drag.y = e.clientY; if (mode === 'bird') { lookX = clamp(lookX + dx, -2.6, 2.6); lookY = clamp(lookY + dy, -.7, .9); } else { yaw += dx; pitch = clamp(pitch + dy, -1.45, 1.25); if (glide) { glide.y0 = glide.y1 = yaw; glide.p0 = glide.p1 = pitch; } } });
  const pad = $('pad'), knob = $('knob'); let pid = null; const pm = e => { const r = pad.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } stick.x = x; stick.y = y; knob.style.transform = `translate(${x * R * .55}px,${y * R * .55}px)`; };
  pad.addEventListener('pointerdown', e => { pid = e.pointerId; pad.setPointerCapture(pid); pm(e); }); pad.addEventListener('pointermove', e => { if (e.pointerId === pid) pm(e); }); ['pointerup', 'pointercancel'].forEach(n => pad.addEventListener(n, () => { pid = null; stick.x = stick.y = 0; knob.style.transform = ''; }));
  for (const [id, v] of [['up', 1], ['down', -1]]) { $(id).addEventListener('pointerdown', () => lift.v = v);['pointerup', 'pointercancel', 'pointerleave'].forEach(n => $(id).addEventListener(n, () => lift.v = 0)); }

  const tags = P.stops.map(s => { const d = document.createElement('div'); d.className = 'tag'; d.textContent = s.name; d.hidden = true; $('hud').append(d); return d; });
  const size = () => { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.fov = camera.aspect < 1 ? 74 : 60; camera.updateProjectionMatrix(); }; addEventListener('resize', size); size();
  function bump() { for (const [x0, z0, x1, z1] of boxes) { if (Math.abs(x0 - pos.x) > 30 || Math.abs(z0 - pos.z) > 30) continue; const dx = x1 - x0, dz = z1 - z0, L = dx * dx + dz * dz, t = clamp(((pos.x - x0) * dx + (pos.z - z0) * dz) / L, 0, 1), ax = pos.x - x0 - dx * t, az = pos.z - z0 - dz * t, d = Math.hypot(ax, az), inside = (dx * az - dz * ax) > 0, R = inside ? 1.05 : .32; if (d < R && d > 1e-4) { pos.x += ax / d * (R - d); pos.z += az / d * (R - d); } } }

  // keep it smooth: draw fewer pixels on slower machines, more on faster ones
  const most = Math.min(devicePixelRatio, HI ? 2 : 1.25); let sharp = most, slow = 0, count = 0, before = 0, shade = '', ticks = 0;
  function pace(n) { const d = n - before; before = n; if (d > 250) return; slow += d; if (++count < 30) return; const ms = slow / count; slow = count = 0; const want = ms > 24 ? sharp * Math.max(.75, Math.sqrt(20 / ms)) : ms < 17.5 && sharp < most ? sharp * 1.06 : sharp, to = clamp(want, Math.min(.85, most), most); if (Math.abs(to - sharp) > .03) { sharp = to; renderer.setPixelRatio(sharp); size(); } }
  const mown = { x: 1e9, z: 0, yaw: 0 }; const fence = []; prep.forEach(({ p, s, held, k }) => { const rise = held ? 0 : k ? .1 : P.wall; if (!held && rise < 1) return; for (let i = 0; i < p.length - 1; i++) { const [a, b] = [p[i], p[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L > .1) fence.push({ a, L, ux: (b[0] - a[0]) / L, uz: (b[1] - a[1]) / L, nx: -(b[1] - a[1]) / L * s, nz: (b[0] - a[0]) / L * s, held }); } });
  function stopAt() { // you can't walk up through a wall; you can hop down one, and paths go through
    for (const f of fence) { const x = pos.x - f.a[0], z = pos.z - f.a[1], t = x * f.ux + z * f.uz; if (t < -.4 || t > f.L + .4) continue; const d = x * f.nx + z * f.nz; if (Math.abs(d) > 1.1) continue; const px = f.a[0] + f.ux * clamp(t, 0, f.L), pz = f.a[1] + f.uz * clamp(t, 0, f.L); if (cov(px, pz, 0) > 60 || cov(px + f.nx, pz + f.nz, 0) > 60) continue;
      if (f.held) { if (d < 0 || G(px - f.nx * 1.7, pz - f.nz * 1.7) - G(px + f.nx * 1.4, pz + f.nz * 1.4) < .9) continue; pos.x += f.nx * (1.1 - d); pos.z += f.nz * (1.1 - d); } else { const r = .75, e = d < 0 ? -1 : 1; if (Math.abs(d) < r) { pos.x += f.nx * e * (r - Math.abs(d)); pos.z += f.nz * e * (r - Math.abs(d)); } } } }
  let last = performance.now(), bob = 0; const tmp = V(0, 0, 0);
  function frame(n) {
    const dt = Math.min(.05, (n - last) / 1000); last = n; U.uTime.value += dt; const K = k => keys[k] || 0, fast = K('ShiftLeft') || K('ShiftRight');
    let fwd = K('KeyW') + K('ArrowUp') - K('KeyS') - K('ArrowDown') - stick.y, right = K('KeyD') - K('KeyA') + stick.x, turn = K('ArrowRight') - K('ArrowLeft');
    if (mode === 'bird') {
      const tx = clamp(right + turn, -1, 1), ty = clamp(fwd, -1, 1), R = Math.hypot(fly.p.x, fly.p.z), ground = G(fly.p.x, fly.p.z); let wantT = tx; if (R > 1500) { const home = Math.atan2(fly.p.x, fly.p.z), d = Math.atan2(Math.sin(home - fly.yaw), Math.cos(home - fly.yaw)); wantT = clamp(-d * 1.5, -1, 1); } // turn for home
      fly.boost = Math.max(0, (fly.boost || 0) - dt); fly.bank += (wantT * .75 - fly.bank) * Math.min(1, dt * 2.6); fly.yaw -= fly.bank * 1.15 * dt;
      let wc = ty * .62 + (fly.boost > 0 ? .3 : 0); const over = fly.p.y - ground; if (over < 7) wc = Math.max(wc, (7 - over) * .14); if (fly.p.y > ground + 420) wc = Math.min(wc, -.1); fly.climb += (wc - fly.climb) * Math.min(1, dt * 2.2); fly.speed += ((fast ? 38 : 17) - fly.climb * 12 - fly.speed) * Math.min(1, dt * .9);
      fly.p.x -= Math.sin(fly.yaw) * Math.cos(fly.climb) * fly.speed * dt; fly.p.z -= Math.cos(fly.yaw) * Math.cos(fly.climb) * fly.speed * dt; fly.p.y = Math.max(fly.p.y + Math.sin(fly.climb) * fly.speed * dt, G(fly.p.x, fly.p.z) + 2.4);
      condor.root.position.copy(fly.p); condor.root.rotation.set(fly.climb, fly.yaw, -fly.bank, 'YXZ'); condor.update(dt, clamp(Math.max(0, fly.climb) * 1.7 + (fast ? .5 : 0), 0, 1));
      if (!drag) { lookX *= Math.exp(-dt * 1.6); lookY *= Math.exp(-dt * 1.6); } const cy = fly.yaw + lookX, cp = clamp(fly.climb * .55 - .3 + lookY, -1.2, .8), D_ = 5.2;
      tmp.set(fly.p.x + Math.sin(cy) * Math.cos(cp) * D_, fly.p.y - Math.sin(cp) * D_ + .35, fly.p.z + Math.cos(cy) * Math.cos(cp) * D_); tmp.y = Math.max(tmp.y, G(tmp.x, tmp.z) + .8); if (fly.snap !== mode) { camera.position.copy(tmp); fly.snap = mode; } camera.position.lerp(tmp, Math.min(1, dt * 7)); const [ay, ap] = aim(camera.position, tmp.clone().set(fly.p.x, fly.p.y + .7, fly.p.z)); camera.rotation.set(ap, ay, -fly.bank * .28, 'YXZ'); yaw = fly.yaw; pitch = 0; pos.copy(fly.p); eyeY = fly.p.y;
    } else {
      fly.snap = 0; yaw -= turn * dt * 1.7;
      if (glide) { const g = glide; if (Math.abs(fwd) + Math.abs(right) > .1) { const f = g.then; glide = null; if (g.up) { eyeY = Math.max(eyeY, G(pos.x, pos.z) + EYE); } } else { g.t = Math.min(1, g.t + dt / g.T); const e = ease(g.t); pos.lerpVectors(g.from, g.to, e); eyeY = Math.max(mix(g.from.y, g.to.y, e) + Math.sin(e * Math.PI) * g.up, G(pos.x, pos.z) + 1.3); yaw = mix(g.y0, g.y1, e); pitch = mix(g.p0, g.p1, e) - Math.sin(e * Math.PI) * (g.up ? .3 : 0); if (g.t >= 1) { glide = null; g.then(); } } }
      if (!glide) {
        if (over && mode === 'drone') { if (Math.abs(fwd) + Math.abs(right) > .1) setOver(false); else { overA += dt * .07; const R = Math.min(HX, HZ) * (.62 + .3 * Math.sin(overA * .6)), x = Math.sin(overA) * R, z = Math.cos(overA) * R, y = Math.max(G(x, z), G(0, 0)) + 30 + R * .42; pos.set(x, y, z); eyeY = y; yaw = Math.atan2(x, z); pitch = -Math.atan2(y - G(0, 0) - 4, R); vel.set(0, 0, 0); lookX = lookY = 0; } }
        const sp = mode === 'drone' ? (fast ? 38 : 14) : (fast ? 8 : 3.6), sn = Math.sin(yaw), cs = Math.cos(yaw), l = Math.max(1, Math.hypot(fwd, right)); vel.lerp(tmp.set((-sn * fwd + cs * right) / l * sp, mode === 'drone' ? (K('KeyE') + K('Space') - K('KeyQ') - K('KeyC') + lift.v) * sp * .7 : 0, (-cs * fwd - sn * right) / l * sp), Math.min(1, dt * (mode === 'drone' ? 2.4 : 9)));
        pos.x += vel.x * dt; pos.z += vel.z * dt; const R = Math.hypot(pos.x, pos.z), M = mode === 'drone' ? 1500 : 1e9; if (R > M) { pos.x *= M / R; pos.z *= M / R; }
        if (mode === 'drone') { const g = G(pos.x, pos.z); pos.y = clamp(pos.y + vel.y * dt, g + 1.6, g + 450); eyeY = pos.y; }
        else { pos.x = clamp(pos.x, -HX + 4, HX - 4); pos.z = clamp(pos.z, -HZ + 4, HZ - 4); stopAt(); bump(); const up = Math.hypot(pos.x - P.stops[stop].at[0], pos.z - P.stops[stop].at[1]) < 2 ? P.stops[stop].up || 0 : 0; eyeY += (G(pos.x, pos.z) + EYE + up - eyeY) * Math.min(1, dt * (up || eyeY > G(pos.x, pos.z) + 4 ? 2 : 7)); bob += Math.min(1, vel.length() / 3) * dt * 7; }
      }
      camera.position.set(pos.x, eyeY + (mode === 'walk' ? Math.sin(bob) * .018 : Math.sin(n / 900) * .05), pos.z); camera.rotation.set(pitch, yaw, mode === 'drone' ? -vel.dot(tmp.set(Math.cos(yaw), 0, -Math.sin(yaw))) * .006 : 0, 'YXZ');
    }
    U.uEye.value.copy(camera.position); dome.position.copy(camera.position); const u = U.uWipe; if (u.value < wipeTo) u.value = Math.min(wipeTo, u.value + dt * (9 + Math.max(0, u.value) * 1.9)); else if (u.value > wipeTo) u.value = Math.max(wipeTo, u.value - dt * (9 + u.value * 1.9));
    const above = camera.position.y - G(camera.position.x, camera.position.z), rad = clamp(Math.round(above / 25) * 25 + 48, 48, 330), sc = sun.shadow.camera; if (sc.right !== rad) { Object.assign(sc, { left: -rad, right: rad, top: rad, bottom: -rad, near: 1, far: 1300 }); sc.updateProjectionMatrix(); sun.shadow.normalBias = rad / 900; }
    const q = rad / 8, cx = camera.position.x - Math.sin(yaw) * rad * .62, cz = camera.position.z - Math.cos(yaw) * rad * .62; sun.target.position.set(Math.round(cx / q) * q, 0, Math.round(cz / q) * q); sun.target.position.y = G(sun.target.position.x, sun.target.position.z); sun.position.copy(sun.target.position).addScaledVector(SUN, 650);
    detail(); turf.visible = above < 24 && !wired; if (turf.visible && Math.hypot(camera.position.x - mown.x, camera.position.z - mown.z) + Math.abs(yaw - mown.yaw) * 6 > .6) { Object.assign(mown, { x: camera.position.x, z: camera.position.z, yaw }); mow(camera.position.x - Math.sin(yaw) * 12, camera.position.z - Math.cos(yaw) * 12); }
    guide.talk += ((n < talkUntil ? 1 : 0) - guide.talk) * Math.min(1, dt * 6); guide.update(dt, camera.position); guide.root.position.y = G(guide.root.position.x, guide.root.position.z);
    const sk = sun.target.position.x + ',' + sun.target.position.z + ',' + rad + roofs.visible; if (sk !== shade || (++ticks % (above < 24 ? 3 : 8) === 0 && (mode === 'walk' || above < 40))) { shade = sk; renderer.shadowMap.needsUpdate = true; }
    renderer.render(scene, camera);
    const show = names || mode !== 'walk', used = []; tags.map((t, i) => { const s = P.stops[i]; tmp.set(s.look[0], G(s.look[0], s.look[1]) + 9, s.look[1]); const d = tmp.distanceTo(camera.position); tmp.project(camera); return { t, d, x: (tmp.x + 1) / 2 * innerWidth, y: (1 - tmp.y) / 2 * innerHeight, on: s.tag !== 0 && show && tmp.z < 1 && Math.abs(tmp.x) < 1.05 && Math.abs(tmp.y) < 1 }; }).sort((a, b) => a.d - b.d).forEach(q => { q.on &&= !used.some(u => Math.abs(u.x - q.x) < 170 && Math.abs(u.y - q.y) < 30); if (q.on) { used.push(q); q.t.style.transform = `translate(${q.x}px,${q.y}px) translate(-50%,-100%)`; } q.t.hidden = !q.on; });
  }
  $('help').textContent = TIPS.walk; pad.hidden = !touch; go(0, true); frame(last + 16); $('load').hidden = true; $('hud').hidden = false;
  if (Q.has('test')) window.T = { over: v => setOver(v), frame: (k = 1) => { for (let i = 0; i < k; i++) frame(last + 45); }, go: i => go(i, true), mode: m => setMode(m, m === 'walk'), cam(x, z, h, lx, lz, lh = 0) { setMode('drone'); pos.set(x, G(x, z) + h, z);[yaw, pitch] = aim(pos, V(lx, G(lx, lz) + lh, lz)); vel.set(0, 0, 0); this.frame(3); }, roofs: v => roofs.visible = v, ink: v => { U.uWipe.value = wipeTo = v ? 9500 : -2; }, wire: v => { if (v !== wired) wire(); }, bird(x, z, h, y) { setMode('bird'); fly.p.set(x, G(x, z) + h, z); fly.yaw = y; fly.climb = 0; fly.boost = 0; fly.snap = 0; this.frame(8); }, key: (k, v) => keys[k] = v, info: () => ({ ...renderer.info.render, p: camera.position.toArray().map(v => +v.toFixed(1)) }) };
  else renderer.setAnimationLoop(n => { pace(n); frame(n); });
}
