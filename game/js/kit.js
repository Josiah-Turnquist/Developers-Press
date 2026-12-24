'use strict';
/* A kit for building things out of simple pieces (planks, poles, cones, rocks).
   All the pieces of one thing are joined into a single shape, which is fast to draw. */

const SHAPES = {};
const shapeOnce = (name, make) => SHAPES[name] || (SHAPES[name] = make());
const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler(), tmpV = new V3(), tmpC = new THREE.Color();

class Kit {
  constructor(seed = 1) { this.pos = []; this.col = []; this.r = makeRandom(seed); this.base = new THREE.Matrix4(); }

  /* Everything added after this is placed relative to a spot. */
  at(x = 0, y = 0, z = 0, turn = 0) { this.base.makeRotationY(turn).setPosition(x, y, z); return this; }

  add(geo, color, m, o = {}) {
    const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, c = tmpC.set(color);
    const vary = o.vary === undefined ? .1 : o.vary, shade = 1 + (this.r() - .5) * vary, full = tmpM.copy(this.base).multiply(m || new THREE.Matrix4());
    const jig = o.rough || 0, seen = {};
    for (let i = 0; i < p.count; i++) {
      tmpV.fromBufferAttribute(p, i);
      let fade = 1;
      if (o.shadeY) fade = lerp(o.shadeY[0], o.shadeY[1], part(o.shadeY[2], o.shadeY[3], tmpV.y));
      if (jig) {
        const k = `${tmpV.x.toFixed(3)},${tmpV.y.toFixed(3)},${tmpV.z.toFixed(3)}`;
        const j = seen[k] || (seen[k] = [this.r() - .5, this.r() - .5, this.r() - .5]);
        tmpV.x += j[0] * jig; tmpV.y += j[1] * jig; tmpV.z += j[2] * jig;
      }
      tmpV.applyMatrix4(full);
      this.pos.push(tmpV.x, tmpV.y, tmpV.z);
      this.col.push(c.r * shade * fade, c.g * shade * fade, c.b * shade * fade);
    }
    return this;
  }
  place(x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    return new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new V3(sx, sy, sz));
  }
  box(w, h, d, color, x, y, z, rx = 0, ry = 0, rz = 0, o) {
    return this.add(shapeOnce('box', () => new THREE.BoxGeometry(1, 1, 1)), color, this.place(x, y, z, rx, ry, rz, w, h, d), o);
  }
  /* A round pole from one point to another. */
  pole(a, b, r1, r2, color, sides = 6, o) {
    const A = new V3(...a), B = new V3(...b), dir = B.clone().sub(A), len = dir.length();
    const g = shapeOnce(`pole${sides},${(r2 / r1).toFixed(2)}`, () => new THREE.CylinderGeometry(r2 / r1, 1, 1, sides, 1).translate(0, .5, 0));
    const q = new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), dir.normalize());
    return this.add(g, color, new THREE.Matrix4().compose(A, q, new V3(r1, len, r1)), o);
  }
  cone(r, h, color, x, y, z, sides = 7, o) {
    return this.add(shapeOnce('cone' + sides, () => new THREE.ConeGeometry(1, 1, sides).translate(0, .5, 0)), color, this.place(x, y, z, 0, this.r() * TAU, 0, r, h, r), o);
  }
  /* A lumpy ball: rocks, bushes, leaf clumps. */
  lump(r, color, x, y, z, o = {}) {
    const d = o.detail === undefined ? 1 : o.detail;
    const g = shapeOnce('lump' + d, () => new THREE.IcosahedronGeometry(1, d));
    const sy = o.flat || 1;
    return this.add(g, color, this.place(x, y, z, this.r() * 3, this.r() * 6, this.r() * 3, r, r * sy, r), { rough: .32, vary: .14, ...o });
  }
  /* A flat piece given by its corner points (3 or 4). */
  face(pts, color, o = {}) {
    const g = new THREE.BufferGeometry(), v = pts.length === 3 ? [0, 1, 2] : [0, 1, 2, 0, 2, 3];
    g.setAttribute('position', new THREE.Float32BufferAttribute(v.flatMap(i => pts[i]), 3));
    return this.add(g, color, null, o);
  }
  shape() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.computeVertexNormals();
    return g;
  }
  mesh(mat, o = {}) {
    const m = new THREE.Mesh(this.shape(), mat || plainMat({ snow: 1 }));
    m.castShadow = o.cast !== false; m.receiveShadow = true;
    return m;
  }
}
