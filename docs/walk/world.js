// Shared look: every material can turn into a line drawing, spreading out from the visitor.
import * as THREE from './three.module.min.js';

export const U = { uWipe: { value: -2 }, uEye: { value: new THREE.Vector3() }, uTime: { value: 0 }, uFade: { value: new THREE.Vector2(30, 130) } };
export const PAPER = 'vec3(.965,.955,.925)', INK = 'vec3(.13,.16,.19)';

const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+17.;a*=.5;}return s;}`;

// opts: line (texture), color (GLSL that edits diffuseColor using vWP), bump (GLSL that edits normal), ink (GLSL giving drawing brightness)
export function dress(mat, opts = {}) {
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    if (opts.line) s.uniforms.uLine = { value: opts.line };
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vWP; varying vec2 vLU; uniform float uTime;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${opts.move || ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 wq=vec4(transformed,1.);
        #ifdef USE_INSTANCING
        wq=instanceMatrix*wq;
        #endif
        vWP=(modelMatrix*wq).xyz; vLU=uv;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vWP; varying vec2 vLU; uniform float uWipe; uniform vec3 uEye; uniform float uTime; uniform vec2 uFade;
      ${opts.line ? 'uniform sampler2D uLine;' : ''}${NOISE}`)
      .replace('#include <map_fragment>', `#include <map_fragment>\n${opts.color || ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${opts.bump || ''}`)
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>
        float wd=distance(vWP,uEye)+fbm(vWP.xz*1.5+vWP.y)*2.;
        float wm=smoothstep(uWipe+.25,uWipe-.25,wd);
        float ln=1.;
        ${opts.line ? 'ln=texture2D(uLine,vLU).r;' : opts.ink || 'ln=smoothstep(.12,.42,abs(dot(normalize(normal),normalize(vViewPosition))));'}
        float shade=.86+.14*clamp(dot(normal,normalize(vec3(.4,.7,.5))),0.,1.);
        vec3 page=mix(${INK},${PAPER}*shade,ln);
        page=mix(page,${PAPER},smoothstep(uFade.x,uFade.y,wd)*.85);
        gl_FragColor.rgb=mix(gl_FragColor.rgb,page,wm);
        gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.64,.26,.11),smoothstep(.7,0.,abs(wd-uWipe))*step(.5,uWipe)*step(uWipe,150.)*.8);`);
  };
  mat.customProgramCacheKey = () => JSON.stringify([!!opts.line, opts.color, opts.bump, opts.ink, opts.move]);
  return mat;
}

export function sky() {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { ...U, uSun: { value: new THREE.Vector3(.55, .62, .35).normalize() } },
    vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 uSun;uniform float uWipe,uTime;${NOISE}
      void main(){vec3 v=normalize(d);float y=max(v.y,0.);
      vec3 c=mix(vec3(.70,.80,.88),vec3(.16,.36,.66),pow(y,.55));
      float s=max(dot(v,uSun),0.);c+=vec3(1.,.82,.55)*(pow(s,900.)*3.+pow(s,24.)*.22+pow(s,5.)*.08);
      vec2 p=v.xz/(v.y+.12)*1.25+uTime*.004;
      float n=fbm(p),n2=fbm(p+uSun.xz*.18);
      float cl=smoothstep(.47,.78,n)*smoothstep(.0,.16,v.y);
      vec3 cc=mix(vec3(.62,.66,.72),vec3(1.,.985,.95),clamp(.62+(n-n2)*3.2,0.,1.));
      c=mix(c,cc,cl*.92);
      float m=smoothstep(70.,150.,uWipe);
      float edge=smoothstep(.0,.035,abs(n-.58))+step(v.y,.03);
      vec3 page=mix(${INK},${PAPER},clamp(.72+edge*.28,0.,1.));
      gl_FragColor=vec4(mix(c,page,m),1.);
      }`
  });
  return new THREE.Mesh(new THREE.SphereGeometry(600, 48, 24), m);
}

export const STREET = [-58.5, -91];   // z range paved with cobbles
export const height = (x, z) => {
  // flat where people walk, gentle hills outside
  const d = Math.max(0, Math.abs(x) - 13);
  return Math.min(1, d / 40) * (4 + 5 * Math.sin(x * .05 + z * .03) + 3 * Math.sin(z * .07 - x * .02));
};

export function ground() {
  const g = new THREE.PlaneGeometry(420, 520, 210, 260).rotateX(-Math.PI / 2).translate(0, 0, -110);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, height(p.getX(i), p.getZ(i)));
  g.computeVertexNormals();
  const cell = `vec2 q=vWP.xz*3.4;vec2 iq=floor(q),fq=fract(q);float d1=9.,d2=9.,id=0.;
    for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){vec2 o=vec2(a,b);vec2 r=o+.5+.36*(vec2(h21(iq+o),h21(iq+o+7.3))*2.-1.)-fq;float e=dot(r,r);
    if(e<d1){d2=d1;d1=e;id=h21(iq+o+3.1);}else if(e<d2)d2=e;}
    float gap=smoothstep(.02,.22,sqrt(d2)-sqrt(d1));`;
  const street = `float st=smoothstep(${STREET[0].toFixed(1)}+1.,${STREET[0].toFixed(1)}-1.,vWP.z)*smoothstep(${STREET[1].toFixed(1)}-1.,${STREET[1].toFixed(1)}+1.,vWP.z)*smoothstep(4.6,3.8,abs(vWP.x));`;
  const m = dress(new THREE.MeshStandardMaterial({ roughness: 1 }), {
    color: `${street}${cell}
      float n=fbm(vWP.xz*.35),f=fbm(vWP.xz*5.),ff=vn(vWP.xz*38.);
      vec3 grass=mix(vec3(.16,.19,.065),vec3(.33,.31,.12),smoothstep(.3,.7,n))*(.55+.75*f)*(.75+.5*ff);
      vec3 dirt=mix(vec3(.30,.225,.15),vec3(.46,.37,.26),f)*(.8+.35*ff);
      float way=smoothstep(3.1,1.5,abs(vWP.x+.5*sin(vWP.z*.12))+(n-.5)*2.6);
      vec3 cob=mix(vec3(.20,.20,.205),vec3(.40,.37,.34),id)*(.7+.5*ff)*mix(.28,1.,gap);
      diffuseColor.rgb=mix(mix(grass,dirt,way),cob,st);`,
    bump: `{vec3 dn=vec3(vn(vWP.xz*22.)-vn(vWP.xz*22.+vec2(.6,0.)),0.,vn(vWP.xz*22.)-vn(vWP.xz*22.+vec2(0.,.6)));
      normal=normalize(normal+(viewMatrix*vec4(dn*.5,0.)).xyz);
      normal=normalize(normal+(viewMatrix*vec4(-dFdx(gap),0.,-dFdy(gap),0.)).xyz*st*.6);}`,
    ink: `{vec2 gg=abs(fract(vWP.xz*.5)-.5)/fwidth(vWP.xz*.5);ln=.82+.18*smoothstep(0.,1.2,min(gg.x,gg.y));${street}${cell}ln=mix(ln,.45+.55*smoothstep(.0,.3,gap),st);}`
  });
  const mesh = new THREE.Mesh(g, m);
  mesh.receiveShadow = true;
  return mesh;
}

export function mountains() {
  const grp = new THREE.Group();
  const rnd = (x, s) => { const v = Math.sin(x * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
  const smooth = (x, s) => { const i = Math.floor(x), f = x - i, t = f * f * (3 - 2 * f); return rnd(i, s) * (1 - t) + rnd(i + 1, s) * t; };
  const ridge = (x, s) => { let a = 1, v = 0, f = 1; for (let k = 0; k < 6; k++) { v += a * (1 - Math.abs(2 * smooth(x * f, s + k) - 1)); a *= .5; f *= 2.1; } return v / 1.97; };
  [[250, 48, 1, 0x5e6a4d], [340, 95, 5, 0x6d7278], [440, 150, 9, 0x8d99a6]].forEach(([r, h, s, col], li) => {
    const N = 420, R = 16, g = new THREE.PlaneGeometry(1, 1, N, R), p = g.attributes.position;
    for (let j = 0; j <= R; j++) for (let i = 0; i <= N; i++) {
      const a = i / N * Math.PI * 2, k = j / R, t = (i % N) / N * 26;
      const top = h * (.35 + .8 * ridge(t, s)), rough = (ridge(t * 3 + j * .7, s + 20) - .5) * h * .22 * Math.sin(k * Math.PI);
      const y = -6 + (1 - k) * top, rr = r - k * h * 1.15 + rough;
      p.setXYZ(j * (N + 1) + i, Math.cos(a) * rr, y, Math.sin(a) * rr);
    }
    g.computeVertexNormals();
    const m = dress(new THREE.MeshStandardMaterial({ color: col, roughness: 1, side: THREE.DoubleSide }), {
      color: `float mn=fbm(vWP.xy*.06+vWP.z*.05);diffuseColor.rgb*=.6+.8*mn;
        ${li === 2 ? 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.95,.98),smoothstep(78.,112.,vWP.y+mn*34.));' : ''}`,
      ink: 'ln=.72+.28*smoothstep(.05,.3,abs(dot(normalize(normal),normalize(vViewPosition))));'
    });
    const mesh = new THREE.Mesh(g, m);
    mesh.position.z = -110;
    grp.add(mesh);
  });
  return grp;
}

export function grass(count) {
  const blade = new THREE.BufferGeometry(), v = [], uv = [], nrm = [], ix = [];
  for (let b = 0; b < 7; b++) {
    const a = b * 2.4, r = .05 * (b % 3), lean = .06 + .05 * (b % 4), hh = .16 + .05 * (b % 3), w = .009;
    const cx = Math.cos(a), cz = Math.sin(a), o = v.length / 3;
    v.push(cx * r - cz * w, 0, cz * r + cx * w, cx * r + cz * w, 0, cz * r - cx * w, cx * (r + lean), hh, cz * (r + lean));
    nrm.push(0, 1, 0, 0, 1, 0, 0, 1, 0); uv.push(0, 0, 1, 0, .5, 1); ix.push(o, o + 1, o + 2);
  }
  blade.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  blade.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  blade.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  blade.setIndex(ix);
  const m = dress(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .9, side: THREE.DoubleSide }), {
    move: `#ifdef USE_INSTANCING\ntransformed.x+=sin(uTime*1.7+instanceMatrix[3].x*.6+instanceMatrix[3].z*.4)*.05*uv.y;\n#endif`,
    color: 'diffuseColor.rgb*=.35+.9*vLU.y;', ink: 'ln=.62;'
  });
  const mesh = new THREE.InstancedMesh(blade, m, count), o = new THREE.Object3D(), c = new THREE.Color();
  let i = 0, guard = 0;
  while (i < count && guard++ < count * 6) {
    const side = Math.random() < .5 ? -1 : 1, x = side * (1.7 + Math.pow(Math.random(), 1.6) * 13), z = 12 - Math.random() * 215;
    if (z < STREET[0] + 1.5 && z > STREET[1] - 1.5) continue;
    if (z > -44 && x < -4.2) continue;
    o.position.set(x, height(x, z), z); o.rotation.y = Math.random() * 6.3; o.scale.setScalar(.35 + Math.random() * .62); o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
    mesh.setColorAt(i++, c.setHSL(.17 + Math.random() * .07, .42 + Math.random() * .2, .2 + Math.random() * .16));
  }
  mesh.count = i; mesh.receiveShadow = true; mesh.frustumCulled = false;
  return mesh;
}
