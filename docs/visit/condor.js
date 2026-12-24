// An Andean condor: black, with a white ruff and white wing patches.
import * as THREE from '../walk/three.module.min.js';
import { dress } from '../walk/world.js';
const mat = (color, side) => dress(new THREE.MeshStandardMaterial({ color, roughness: .85, side: side ? THREE.DoubleSide : THREE.FrontSide }));
function shape(pts, m) { const g = new THREE.ShapeGeometry(new THREE.Shape(pts.map(p => new THREE.Vector2(...p)))).rotateX(-Math.PI / 2); const o = new THREE.Mesh(g, m); o.castShadow = true; return o; }
export class Condor {
  constructor() {
    const black = mat(0x17171a), blackW = mat(0x1b1b1f, 1), white = mat(0xe9e6dc), whiteW = mat(0xd9d7ce, 1), skin = mat(0x9c5a4c);
    this.root = new THREE.Group(); const ball = (m, sx, sy, sz, x, y, z) => { const o = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), m); o.scale.set(sx, sy, sz); o.position.set(x, y, z); o.castShadow = true; this.root.add(o); return o; };
    ball(black, .17, .15, .5, 0, 0, .05); ball(white, .125, .115, .09, 0, .035, -.42); ball(skin, .06, .06, .1, 0, .04, -.54); ball(white, .025, .022, .055, 0, .015, -.65);
    const tail = shape([[-.1, -.45], [.1, -.45], [.22, -.95], [.08, -1], [-.08, -1], [-.22, -.95]], blackW); this.root.add(tail);
    this.wings = [-1, 1].map(s => {
      const a = new THREE.Group(), b = new THREE.Group(); a.position.set(s * .1, .06, 0); const f = p => p.map(([x, y]) => [x * s, y]);
      a.add(shape(f([[0, .26], [.5, .34], [.8, .3], [.8, -.3], [.4, -.34], [0, -.3]]), blackW)); const patch = shape(f([[.12, -.02], [.8, .04], [.8, -.27], [.4, -.31], [.12, -.27]]), whiteW); patch.position.y = .012; a.add(patch);
      b.position.set(s * .8, 0, 0); b.add(shape(f([[0, .3], [.35, .24], [.5, .16], [.5, -.18], [.3, -.28], [0, -.3]]), blackW));
      for (let i = 0; i < 6; i++) { const t = shape(f([[0, .035], [.34, .02], [.4, 0], [.34, -.03], [0, -.035]]), blackW); t.position.set(s * .47, .004 * i, .13 - .3 + i * .058 - .0); t.rotation.y = s * (.42 - i * .2); b.add(t); }
      a.add(b); this.root.add(a); return { a, b, s };
    });
    this.beat = 0; this.t = 0;
  }
  update(dt, effort) { // effort 0 = gliding, 1 = working hard
    this.t += dt * (3.2 + effort * 4); this.beat += (effort - this.beat) * Math.min(1, dt * 3);
    const w = Math.sin(this.t) * (.05 + this.beat * .62), w2 = Math.sin(this.t - .9) * (.05 + this.beat * .5);
    for (const { a, b, s } of this.wings) { a.rotation.z = s * (.13 + w); b.rotation.z = s * (.12 + w2); }
  }
}
