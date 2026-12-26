'use strict';
/* Trees, bushes, rocks and grass.
   Plants are built from round stems plus cut-out pictures (see leaves.js). Every plant comes in a few shapes,
   from very detailed to very simple, and only the ones you can see are drawn. */

/* Collects the corner points of one plant. Each point knows what it is:
   part x: 0 = bark, 1 = cut-out picture, 2 = snow piled at the foot, 3 = the dark inside of a pine.
   part y: how open it is to the light (0 = deep inside). part z: how much it moves in the wind. */
class Sprout {
  constructor() { this.p = []; this.n = []; this.t = []; this.a = []; this.i = []; this.c = 0; }
  dot(x, y, z, nx, ny, nz, u, v, kind, open, sway) { const l = Math.hypot(nx, ny, nz) || 1; this.p.push(x, y, z); this.n.push(nx / l, ny / l, nz / l); this.t.push(u, v); this.a.push(kind, open, sway); return this.c++; }
  /* A round stem through a list of points [x, y, z, thickness]. */
  stem(pts, sides, o = {}) {
    const around = Math.max(1, Math.round(pts[0][3] * TAU / .55)), rows = [], d = new V3(), a = new V3(), b = new V3(); let run = o.from || 0;
    pts.forEach((q, k) => {
      const f = pts[Math.max(0, k - 1)], g = pts[Math.min(pts.length - 1, k + 1)]; d.set(g[0] - f[0], g[1] - f[1], g[2] - f[2]).normalize(); a.set(1, 0, .01); if (Math.abs(d.x) > .9) a.set(0, 0, 1); a.addScaledVector(d, -a.dot(d)).normalize(); b.crossVectors(d, a); if (k) run += Math.hypot(q[0] - f[0], q[1] - f[1], q[2] - f[2]);
      const row = []; for (let j = 0; j <= sides; j++) { const w = j / sides * TAU, c = Math.cos(w), s = Math.sin(w), nx = a.x * c + b.x * s, ny = a.y * c + b.y * s, nz = a.z * c + b.z * s; row.push(this.dot(q[0] + nx * q[3], q[1] + ny * q[3], q[2] + nz * q[3], nx, ny, nz, j / sides * around, run / 1.5, 0, o.open === undefined ? 1 : o.open, 0)); } rows.push(row);
    });
    for (let k = 0; k < rows.length - 1; k++) for (let j = 0; j < sides; j++) { const p = rows[k][j], q = rows[k][j + 1], r = rows[k + 1][j + 1], s = rows[k + 1][j]; this.i.push(p, q, r, p, r, s); }
    return this;
  }
  /* A flat cut-out standing at p, reaching up along dir. cell: which of the four twig pictures. mid: the middle of the crown, which decides how light falls on it. */
  card(p, dir, side, wide, tall, cell, mid, open = 1, sway = 1) {
    const u0 = (cell % 2) * .5 + .004, v0 = (cell >> 1) * .5 + .003, id = []; for (const [s, t] of [[-.5, 0], [.5, 0], [.5, 1], [-.5, 1]]) { const x = p[0] + side[0] * s * wide + dir[0] * t * tall, y = p[1] + side[1] * s * wide + dir[1] * t * tall, z = p[2] + side[2] * s * wide + dir[2] * t * tall; id.push(this.dot(x, y, z, x - mid[0], (y - mid[1]) * .8 + .5, z - mid[2], u0 + (s + .5) * .492, v0 + t * .490, 1, open * lerp(.62, 1, t), sway * t)); }
    this.i.push(id[0], id[1], id[2], id[0], id[2], id[3]); return this;
  }
  /* Snow that collects around the foot of a tree. */
  mound(r, h) { const n = 9, c = this.dot(0, h, 0, 0, 1, 0, 0, 0, 2, 1, 0), A = [], B = []; for (let i = 0; i <= n; i++) { const a = i / n * TAU, q = 1 + .16 * Math.sin(a * 2 + 1) + .08 * Math.sin(a * 5); A.push(this.dot(Math.cos(a) * r * .55 * q, h * .72, Math.sin(a) * r * .55 * q, Math.cos(a) * .4, 1, Math.sin(a) * .4, 0, 0, 2, 1, 0)); B.push(this.dot(Math.cos(a) * r * q, -.34, Math.sin(a) * r * q, Math.cos(a) * .7, 1, Math.sin(a) * .7, 0, 0, 2, 1, 0)); } for (let i = 0; i < n; i++) this.i.push(c, A[i + 1], A[i], A[i], A[i + 1], B[i + 1], A[i], B[i + 1], B[i]); return this; }
  done() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.t, 2)); g.setAttribute('aPart', new THREE.Float32BufferAttribute(this.a, 3)); g.setIndex(this.i); return g; }
}

/* A pine. rows: layers of branches, arms: branches in each layer, bends: joints in a branch. full: how wide the tree is. */
function pineShape(seed, o) {
  const s = new Sprout(), r = makeRandom(seed), H = 9.3, lean = [(r() - .5) * .6, (r() - .5) * .6], axis = y => { const u = Math.max(0, y / H); return [lean[0] * u * u + Math.sin(u * 5 + seed) * .06 * u, lean[1] * u * u]; }, full = o.full || 1, low = o.low || 1.0;
  const trunk = []; for (let k = 0; k <= o.joints; k++) { const t = k / o.joints, y = lerp(-.5, o.bends ? H - .4 : 3, t), [x, z] = axis(y); trunk.push([x, y, z, lerp(.235, .03, Math.pow(clamp((y + .5) / H), .85)) * (k ? 1 : 1.35)]); } s.stem(trunk, o.sides, { open: .8 });
  if (o.twigs) for (let i = 0; i < 9; i++) { const y = .7 + r() * 1.9, a = r() * TAU, l = .35 + r() * .7, [x, z] = axis(y); s.stem([[x, y, z, .026], [x + Math.sin(a) * l * .6, y - .02 + r() * .1, z + Math.cos(a) * l * .6, .015], [x + Math.sin(a + .3) * l, y - .14 + r() * .2, z + Math.cos(a + .3) * l, .005]], 4, { open: .7 }); }
  const arm = (y0, turn, L, rise, droop, wide, fold, u) => {
    const [ax, az] = axis(y0), dx = Math.sin(turn), dz = Math.cos(turn), sx = dz, sz = -dx, half = [r() < .5 ? 0 : .5, r() < .5 ? 0 : .5], C = [], A = [], B = [], n = Math.max(1, o.bends);
    for (let k = 0; k <= n; k++) {
      const t = k / n, f = n === 1 ? (k ? .62 : 1) : t < .3 ? lerp(.52, 1, t / .3) : lerp(1, .36, (t - .3) / .7), out = L * (t - droop * .2 * t * t), y = y0 + L * (rise * t - droop * t * t + droop * .42 * t * t * t * t), w = L * wide * f, wx = w * Math.cos(fold), wy = w * Math.sin(fold), x = ax + dx * out, z = az + dz * out, open = lerp(.26, 1, Math.pow(t, .8)) * lerp(.74, 1, u);
      C.push(s.dot(x, y, z, dx * .5, .9, dz * .5, lerp(.012, .992, t), half[0] + .003, 1, open * .92, t)); A.push(s.dot(x + sx * wx, y - wy, z + sz * wx, dx * .55 + sx * .55, .55, dz * .55 + sz * .55, lerp(.012, .992, t), half[0] + f * .468, 1, open, t)); B.push(s.dot(x - sx * wx, y - wy, z - sz * wx, dx * .55 - sx * .55, .55, dz * .55 - sz * .55, lerp(.012, .992, t), half[1] + f * .468, 1, open, t));
      if (half[0] !== half[1]) { const q = s.dot(x, y, z, dx * .5, .9, dz * .5, lerp(.012, .992, t), half[1] + .003, 1, open * .92, t); C[k] = [C[k], q]; } else C[k] = [C[k], C[k]];
    }
    for (let k = 0; k < n; k++) s.i.push(C[k][0], C[k + 1][0], A[k + 1], C[k][0], A[k + 1], A[k], C[k][1], B[k + 1], C[k + 1][1], C[k][1], B[k], B[k + 1]);
  };
  // layers get closer together toward the top, as the branches get shorter
  const ys = []; { let y = low; const top = H - .55; const g = u => lerp(1, .30, Math.pow(u, .8)); let sum = 0; for (let i = 0; i < o.rows; i++) { ys.push(sum); sum += g(i / (o.rows - 1)); } const k = (top - low) / ys[o.rows - 1]; for (let i = 0; i < o.rows; i++) ys[i] = y + ys[i] * k; }
  for (let i = 0; i < o.rows; i++) {
    const y = ys[i], u = (y - low) / (H - .55 - low), L = lerp(2.45, .34, Math.pow(u, .92)) * full * (.90 + r() * .2), m = u > .9 ? Math.max(3, o.arms - 2) : o.arms, turn = i * 2.4 + r() * .6;
    for (let j = 0; j < m; j++) arm(y + (r() - .5) * .30 * (1 - u * .8), turn + (j + (r() - .5) * .55) / m * TAU, L * (.80 + r() * .36), lerp(-.06, .72, u * u * u) + (r() - .5) * .14, lerp(.46, .34, u) * (.8 + r() * .4), (o.wide || .5) * lerp(1, 1.25, u), lerp(.74, .66, u), u);
  }
  { const [x, z] = axis(H), y = H - .75; for (let j = 0; j < 3; j++) { const a = j / 3 * Math.PI + r(), dx = Math.sin(a), dz = Math.cos(a), w = .17, tall = 1.0; for (const q of [-1, 1]) { const id = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([p, t]) => s.dot(x + dx * q * p * w * (1 - t * .8), y + t * tall, z + dz * q * p * w * (1 - t * .8), dx * q * .7, .5, dz * q * .7, lerp(.45, .995, t), .003 + p * .20 * (1 - t * .6), 1, 1, 1)); s.i.push(id[0], id[1], id[2], id[0], id[2], id[3]); } } }
  // a dark cone inside, so you can not look straight through the tree
  { const n = o.bends > 1 ? 7 : 5, y0 = low + .35, y1 = H - 1.2, w = (o.bends ? .40 : .75) * full, [x, z] = axis(y1), tip = s.dot(x, y1, z, 0, 1, 0, 0, 0, 3, .6, 0), ring = []; for (let i = 0; i <= n; i++) { const a = i / n * TAU, c = Math.cos(a), q = Math.sin(a); ring.push(s.dot(c * w, y0 + .2 * Math.sin(a * 3), q * w, c, .35, q, 0, 0, 3, .2, 0)); } for (let i = 0; i < n; i++) s.i.push(tip, ring[i + 1], ring[i]); }
  if (o.mound) s.mound(.95, .16);
  return s.done();
}
/* A tree that died standing: a bare trunk with broken arms. */
function snagShape(seed, near) {
  const s = new Sprout(), r = makeRandom(seed), pts = []; for (let k = 0; k < 7; k++) { const t = k / 6; pts.push([Math.sin(t * 3 + seed) * .16 * t, lerp(-.5, 6.2, t), Math.cos(t * 2.3) * .14 * t, lerp(.27, .07, t) * (k ? 1 : 1.3)]); } s.stem(pts, near ? 8 : 4, {});
  for (let i = 0; i < (near ? 17 : 7); i++) { const t = .24 + r() * .72, q = pts[Math.min(5, Math.floor(t * 6))], y = lerp(-.5, 6.2, t), a = i * 2.4 + r(), l = lerp(1.5, .4, t) * (.4 + r() * .8), up = -.15 + r() * .5; s.stem([[q[0], y, q[2], .05 * (1.3 - t)], [q[0] + Math.sin(a) * l * .55, y + up * l * .4, q[2] + Math.cos(a) * l * .55, .028], [q[0] + Math.sin(a + .25) * l, y + up * l + .1, q[2] + Math.cos(a + .25) * l, .008]], near ? 5 : 3, {}); }
  s.mound(.9, .15); return s.done();
}
/* A tall thin aspen. Its leaves are part of the twig pictures and are only there in the warm seasons. */
function aspenShape(seed, near) {
  const s = new Sprout(), r = makeRandom(seed), H = 7.8, pts = [], bend = (r() - .5) * 1.1, turn = r() * TAU, mid = [Math.sin(turn) * bend * .4, 5.2, Math.cos(turn) * bend * .4]; for (let k = 0; k < (near ? 9 : 5); k++) { const t = k / (near ? 8 : 4), w = bend * t * t; pts.push([Math.sin(turn) * w + Math.sin(t * 9 + seed) * .06, lerp(-.4, H, t), Math.cos(turn) * w + Math.cos(t * 7 + seed) * .06, lerp(.155, .018, Math.pow(t, .9)) * (k ? 1 : 1.3)]); } s.stem(pts, near ? 8 : 4, {});
  const at = y => { const t = clamp((y + .4) / (H + .4)) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(t)), f = t - i, a = pts[i], b = pts[i + 1]; return [lerp(a[0], b[0], f), y, lerp(a[2], b[2], f), lerp(a[3], b[3], f)]; }, n = near ? 19 : 11;
  const spray = (p, d, size) => { const dir = new V3(...d).normalize(), a = new V3(0, 1, 0).cross(dir); if (a.lengthSq() < .01) a.set(1, 0, 0); a.normalize(); const b = new V3().crossVectors(dir, a), t = r() * Math.PI; for (let q = 0; q < (near ? 2 : 1); q++) { const c = Math.cos(t + q * 1.5), e = Math.sin(t + q * 1.5); s.card(p, dir.toArray(), [a.x * c + b.x * e, a.y * c + b.y * e, a.z * c + b.z * e], size, size * 1.02, r() < .5 ? 0 : 2, mid); } };
  for (let i = 0; i < n; i++) { const u = (i + r() * .7) / n, y = lerp(2.7, H - .5, u), p = at(y), a = i * 2.4 + r() * .8, l = lerp(1.65, .6, u) * (.7 + r() * .5), d = [Math.sin(a) * .8, .55 + u * .5, Math.cos(a) * .8], e = [p[0] + d[0] * l, y + d[1] * l, p[2] + d[2] * l]; if (near) s.stem([[p[0], y, p[2], p[3] * .52], [p[0] + d[0] * l * .5, y + d[1] * l * .38, p[2] + d[2] * l * .5, p[3] * .3], [...e, .009]], 5, {}); const size = lerp(2.05, 1.5, u) * (near ? 1 : 1.35); spray([p[0] + d[0] * l * .45, y + d[1] * l * .36, p[2] + d[2] * l * .45], d, size); if (near) spray([lerp(p[0], e[0], .85), lerp(y, e[1], .85), lerp(p[2], e[2], .85)], [d[0], d[1] + .2, d[2]], size * .9); }
  spray(at(H - .8), [0, 1, .1], 1.6); spray(at(H - 1.8), [.3, 1, 0], 1.8); spray(at(H - 2.6), [-.4, 1, .3], 1.8); if (near) s.mound(.7, .12);
  return s.done();
}
function bushShape(seed, near) {
  const s = new Sprout(), r = makeRandom(seed), n = near ? 9 : 4; for (let i = 0; i < n; i++) { const a = i * 2.4 + r(), out = i ? .16 + r() * .22 : 0, tip = i ? .25 + r() * .5 : 0, d = new V3(Math.sin(a) * tip, 1, Math.cos(a) * tip).normalize(), c = r() * TAU, side = new V3(Math.cos(c), 0, Math.sin(c)); side.addScaledVector(d, -side.dot(d)).normalize(); const w = (1.0 + r() * .4) * (near ? 1 : 1.2); s.card([Math.sin(a) * out, -.03, Math.cos(a) * out], d.toArray(), side.toArray(), w, w * (.70 + r() * .22), r() < .5 ? 1 : 3, [0, .1, 0], .92, .7); }
  return s.done();
}
/* The big old cottonwood on the hill. The story starts and ends under it. */
function loneTree() {
  const s = new Sprout(), r = makeRandom(5), mid = [0, 7.6, 0], tips = [];
  const grow = (a, d, len, rad, deep) => {
    const bend = new V3((r() - .5) * .5, .12, (r() - .5) * .5), m = [a[0] + d.x * len * .5 + bend.x * len * .2, a[1] + d.y * len * .5, a[2] + d.z * len * .5 + bend.z * len * .2], b = [a[0] + d.x * len, a[1] + d.y * len, a[2] + d.z * len]; s.stem([[...a, rad], [...m, rad * .84], [...b, rad * .68]], deep > 2 ? 11 : deep > 1 ? 8 : 5, { from: r() * 3 });
    if (deep < 2) tips.push([m, d, 1.9], [b, d, 2.3]); if (deep === 0) return;
    const n = deep > 2 ? 5 : 3; for (let i = 0; i < n; i++) { const t = i / n * TAU + r() * 1.2, w = .55 + r() * .45; grow(b, new V3(d.x + Math.cos(t) * w, d.y * .7 + .26, d.z + Math.sin(t) * w).normalize(), len * (.66 + r() * .16), rad * .60, deep - 1); }
  };
  grow([0, -.5, 0], new V3(.05, 1, .02).normalize(), 3.4, .66, 3);
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + .3 + r() * .3, l = 1.1 + r() * .7; s.stem([[Math.cos(a) * .32, .62, Math.sin(a) * .32, .30], [Math.cos(a) * l * .62, .12, Math.sin(a) * l * .62, .19], [Math.cos(a) * l, -.35, Math.sin(a) * l, .07]], 7, {}); }
  for (const [p, d, size] of tips) for (let q = 0; q < 2; q++) { const dir = new V3(d.x + (r() - .5) * .7, d.y + .15, d.z + (r() - .5) * .7).normalize(), a = new V3(r() - .5, r() - .5, r() - .5); a.addScaledVector(dir, -a.dot(dir)).normalize(); s.card(p, dir.toArray(), a.toArray(), size, size, r() < .5 ? 0 : 2, mid, 1, .8); }
  return s.done();
}
/* A boulder: a ball with flat faces knocked off it. */
function rockShape(seed, detail) {
  const g = new THREE.IcosahedronGeometry(1, detail), P = g.attributes.position, r = makeRandom(seed), seen = new Map(), p = [], idx = [], cuts = []; for (let i = 0; i < 15; i++) { const a = i * 2.4 + r() * .9, y = r() * 1.6 - .5, q = Math.sqrt(Math.max(0, 1 - y * y)); cuts.push([Math.cos(a) * q, y, Math.sin(a) * q, .46 + r() * .30]); }
  for (let i = 0; i < P.count; i++) {
    let x = P.getX(i), y = P.getY(i), z = P.getZ(i); const k = `${x.toFixed(3)},${y.toFixed(3)},${z.toFixed(3)}`; if (!seen.has(k)) { seen.set(k, p.length / 3); const m = 1.04 + noise(x * 1.7 + seed, z * 1.7 + y) * .20 + noise(x * 4 + y * 3, z * 4 + seed) * .06; x *= m; y *= m; z *= m; for (const [a, b, c, d] of cuts) { const e = x * a + y * b + z * c - d; if (e > 0) { x -= a * e * .92; y -= b * e * .92; z -= c * e * .92; } } p.push(x * 1.34, y * .98 + .26, z * 1.18); } idx.push(seen.get(k));
  }
  const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setIndex(idx); q.computeVertexNormals(); return q;
}

const SWAY = `{ float hy = max(transformed.y, 0.); float ph = 0.;
  #ifdef USE_INSTANCING
    ph = instanceMatrix[3].x*.21 + instanceMatrix[3].z*.17;
  #endif
  float w = sin(uTime*1.15+ph) + .5*sin(uTime*2.3+ph*1.7);
  transformed.x += w*uWind*.0021*hy*hy; transformed.z += cos(uTime*.9+ph)*uWind*.0013*hy*hy;
  float own = sin(uTime*(2.1+fract(position.x*3.1)) + position.x*2.3 + position.z*2.9 + ph*3.)*uWind*aPart.z;
  transformed.y += own*FLUTTER; transformed.x += own*FLUTTER*.5; }`;
/* How many leaves a tree still has. Some let go weeks before the others. */
const GLSL_LEAFY = `vLeafy = uLeafy;
  #ifdef USE_INSTANCING
    vLeafy *= mix(.70, 1.16, fract(sin(dot(instanceMatrix[3].xz, vec2(12.99,78.23)))*4375.8));
  #endif`;
/* Cutting the pictures out. Snow sits on needles and twigs and makes them fuller. */
const GLSL_CUT = `
uniform sampler2D uPic; varying float vLeafy; varying vec3 vPart; varying vec2 vPic;
float cutOut(out vec4 q, out float lie){
  q = texture2D(uPic, vPic); float full = smoothstep(.06, .4, uSnow); lie = q.b*.5/mix(1.02, LOW_SNOW, uSnow)*full;
  float c = q.a;
  #ifdef LEAVES
    c = max(c, q.g*vLeafy);
  #endif
  return max(c, lie);
}`;

/* o: pic (which picture), leaves (true for trees that lose them), pale (white aspen bark), flutter, from and to: between which distances this shape is used. */
function plantMat(key, o) {
  const defs = `${o.leaves ? '#define LEAVES\n' : ''}#define LOW_SNOW ${o.lowSnow || '.24'}\n`, mat = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }); mat.alphaToCoverage = true; const reach = { value: new THREE.Vector2(o.from || 0, o.to || 9999) }; mat.reach = reach;
  return paint(mat, {
    key: 'plant-' + key, nearFade: true, uniforms: { uPic: { value: PICS[o.pic]() }, uBark: { value: TILES.bark() }, uReach: reach },
    vHead: 'attribute vec3 aPart; varying vec3 vPart; varying vec2 vPic; varying vec3 vWho; varying float vLeafy; uniform float uSnow, uLeafy; uniform vec2 uReach;',
    vPlace: `vPart = aPart; vPic = uv; ${GLSL_LEAFY}
      if (aPart.x > 1.5 && aPart.x < 2.5) transformed *= vec3(1., smoothstep(.25,.8,uSnow), 1.)*step(.25,uSnow);
      ${SWAY.replace(/FLUTTER/g, o.flutter || '.022')}
      { vWho = vec3(.5, 0., 2.);
      #ifdef USE_INSTANCING
        vec2 at = instanceMatrix[3].xz; float dd = distance(at, cameraPosition.xz); vWho = vec3(hash1(at*.371), smoothstep(uReach.y-6., uReach.y, dd), uReach.x > 0. ? smoothstep(uReach.x-6., uReach.x, dd) : 2.);
      #endif
      }`,
    fHead: `${defs}${GLSL_CUT}
      uniform sampler2D uBark; uniform vec3 uPineA, uPineB, uLeaf, uBush; varying vec3 vWho;
      ${GLSL_PRESS}
      vec2 picSlope(vec2 at, vec4 q, float white){ vec4 a = texture2D(uPic, at+vec2(.0032,0.)), b = texture2D(uPic, at+vec2(0.,.0032)); return mix(vec2(a.r-q.r, b.r-q.r)*.9, vec2(a.b-q.b, b.b-q.b)*${o.puff || '2.2'}, white); }`,
    fNormal: `
      { float h = fract(52.98*fract(dot(floor(gl_FragCoord.xy), vec2(.0671,.00584)))); if (h < vWho.y || h >= vWho.z) discard; }
      vec3 own = normalize(vNormal), skyward = normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz); float away = length(vViewPosition), seeThru = 0.; diffuseColor.a = 1.;
      if (vPart.x > .5 && vPart.x < 1.5) {
        vec4 q; float lie, a = cutOut(q, lie); a = clamp((a-.5)/max(fwidth(a), .02)+.5, 0., 1.);
        #ifdef LEAVES
          a *= smoothstep(.08,.34, abs(dot(normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))), normalize(vViewPosition))));      // seen from the side a flat picture would only be a smear
        #endif
        if (a < .07) discard; diffuseColor.a = a; bool top = gl_FrontFacing; float soft = max(fwidth(lie), .05), white = smoothstep(.47-soft, .53+soft, lie);
        #ifdef LEAVES
          float leaf = smoothstep(.40,.56,q.g)*step(.05,vLeafy), who = fract(vWho.x*7.31), age = clamp(q.r*1.35-.25 + (softNoise(vGround.xy*1.9+vGround.z*1.3)-.5)*.7, 0., 1.);      // no two trees turn on the same day, and no two leaves
          vec3 hue = ${o.bush ? 'uBush' : 'uLeaf'}*mix(mix(vec3(.60,.52,.50), vec3(.66,.86,.74), who), mix(vec3(.98,.84,.76), vec3(1.05,1.05,.94), fract(who*5.3)), age); vec3 c = mix(TWIG*(.55+.9*q.r), hue*(.26+.98*q.r)*(.78+.40*vWho.x), leaf); seeThru = leaf*.58; top = true;
        #else
          vec3 c = mix(uPineA, uPineB, smoothstep(.12,.85,q.r)); c = mix(c, vec3(.085,.055,.035), step(.6,q.g)*.7); c = mix(c, vec3(.140,.072,.040)*(.45+.95*q.r), step(.93, vWho.x)*.88); c *= .80+.42*vWho.x; seeThru = .35*q.r;      // one in fourteen has died and turned brown
          if (!top) { c *= .72; white = 0.; }
        #endif
        c *= mix(.30, 1., vPart.y); normal = own; float close = 1.-smoothstep(22., 44., away); vec2 slope = close > 0. ? picSlope(vPic, q, white)*close : vec2(0.); if (close > 0.) normal = pressed(own, vPic, slope, 1.-white);
        if (white > 0.) { vec3 sn = normalize(own*.55 + skyward*.75); if (close > 0.) sn = pressed(sn, vPic, slope, 1.); c = mix(c, uSnowTint*mix(.62,1.,vPart.y), white); normal = normalize(mix(normal, sn, white)); seeThru *= 1.-white; }
        diffuseColor.rgb = c;
      } else if (vPart.x < .5) {
        vec4 t = texture2D(uBark, vPic*${o.pale ? 'vec2(1.,.45)' : 'vec2(1.,1.)'}); normal = own; vec3 un = normalize((vec4(own,0.)*viewMatrix).xyz);
        ${o.pale ? `vec2 g = vPic*vec2(2., 3.6), cell = floor(g), f = fract(g)-.5; float k = hash1(cell+vWho.x*9.), eye = (1.-smoothstep(.02,.16, abs(f.y+(k-.5)*.5)+.10*f.x*f.x*4.))*step(.52,k)*smoothstep(.5,.3,abs(f.x)); float dash = smoothstep(.62,.72, softNoise(vec2(vPic.x*5., vPic.y*46.)))*.35;
        diffuseColor.rgb = mix(vec3(.50,.485,.41)*(.80+.34*t.a), vec3(.045,.038,.032), clamp(eye+dash,0.,1.)*.88); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.12,.10,.08), smoothstep(1.,.2,vGround.y-vFoot)*.0);` : 'diffuseColor.rgb = mix(BARK_A, BARK_B, t.a)*(.84+.32*vWho.x); normal = pressed(own, vPic, (t.xy-.5)*2., .85*(1.-smoothstep(20.,46.,away)));'}
        float stuck = smoothstep(.42, .80, dot(un, normalize(vec3(-.80,.34,-.46))) + (softNoise(vGround.xy*3.1+vGround.z*2.3)-.5)*.75 + (.5-t.b)*.3)*smoothstep(.3,.9,uSnow); diffuseColor.rgb = mix(diffuseColor.rgb, uSnowTint, stuck*.92); diffuseColor.rgb *= mix(.45,1.,vPart.y);
      } else if (vPart.x < 2.5) { normal = own; diffuseColor.rgb = uSnowTint; }
      else { normal = own; vec4 q = texture2D(uPic, vec2(vGround.x*.31+vGround.z*.31+vGround.y*.09, .04+fract(vGround.y*.61)*.36)), q2 = texture2D(uPic, vec2(.55-vGround.x*.27+vGround.z*.27, .54+fract(vGround.y*.47+.3)*.34)); q = max(q, q2); diffuseColor.rgb = mix(uPineA*.9, mix(uPineA, uPineB, q.r)*1.2, smoothstep(.3,.7,q.a))*(.72+.5*vPart.y); diffuseColor.rgb = mix(diffuseColor.rgb, uSnowTint*.72, smoothstep(.38,.55,q.b)*smoothstep(.3,.9,uSnow)); }`.replace('smoothstep(1.,.2,vGround.y-vFoot)*.0', '0.').replace(/TWIG/g, o.bush ? 'vec3(.115,.070,.050)' : 'vec3(.16,.135,.11)').replace('BARK_A', o.barkA || 'vec3(.030,.022,.017)').replace('BARK_B', o.barkB || 'vec3(.185,.130,.095)'),
    fLight: `
      #if NUM_DIR_LIGHTS > 0
        if (seeThru > 0.) reflectedLight.directDiffuse += directLight.color*diffuseColor.rgb*seeThru*(.10 + .55*pow(max(dot(-normalize(vViewPosition), directLight.direction), 0.), 4.))*vPart.y;
      #endif`,
  });
}
/* The same cut-outs for the shadow pass, so shadows have branches in them too. */
function plantShade(key, o) {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
  m.onBeforeCompile = sh => { for (const k in U) sh.uniforms[k] = U[k]; sh.uniforms.uPic = { value: PICS[o.pic]() }; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aPart; varying vec3 vPart; varying vec2 vPic; varying float vLeafy; uniform float uTime, uWind, uSnow, uLeafy;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvPart = aPart; vPic = uv; ${GLSL_LEAFY}\n${SWAY.replace(/FLUTTER/g, o.flutter || '.022')}`); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\n${o.leaves ? '#define LEAVES\n' : ''}#define LOW_SNOW ${o.lowSnow || '.24'}\nuniform float uSnow;\n${GLSL_CUT}`).replace('#include <map_fragment>', 'if (vPart.x > .5 && vPart.x < 1.5) { vec4 q; float lie; if (cutOut(q, lie) < .5) discard; }'); };
  m.customProgramCacheKey = () => 'plant-shade-' + key; return m;
}
/* Rock: a relief laid on from three sides, darker cracks, a little lichen, and a thick cap of snow. */
const rockMat = o => { const mat = new THREE.MeshLambertMaterial(), reach = { value: new THREE.Vector2(o.from || 0, o.to || 9999) }; mat.reach = reach; return paint(mat, {
  key: 'rock', nearFade: true, uniforms: { uRockTile: { value: TILES.rock() }, uReach: reach },
  vHead: 'uniform float uSnow; uniform vec2 uReach; varying vec3 vWho;', vPlace: `{ vWho = vec3(.5,0.,2.);
    #ifdef USE_INSTANCING
      vec3 up = normalize(mat3(instanceMatrix)*normal); transformed.y += smoothstep(.35,.85,up.y)*uSnow*.085; vec2 at = instanceMatrix[3].xz; float dd = distance(at, cameraPosition.xz); vWho = vec3(hash1(at*.371), smoothstep(uReach.y-6., uReach.y, dd), uReach.x > 0. ? smoothstep(uReach.x-6., uReach.x, dd) : 2.);
    #endif
    }`,
  fHead: `uniform sampler2D uRockTile; uniform vec3 uRock; varying vec3 vWho; ${GLSL_SIDES}`,
  fNormal: `{ float h = fract(52.98*fract(dot(floor(gl_FragCoord.xy), vec2(.0671,.00584)))); if (h < vWho.y || h >= vWho.z) discard;
    vec3 un = normalize((vec4(normal,0.)*viewMatrix).xyz), rn = un; vec2 a = layTile(uRockTile, vGround*.21, rn, .62), b = layTile(uRockTile, vGround*.83+.3, rn, .40);
    vec3 c = uRock*(.42+.92*a.y)*(.70+.6*b.y)*(.82+.36*vWho.x); c = mix(c, c*vec3(.88,.96,1.10), softNoise(vGround.xz*.7)*.6); c = mix(c, vec3(.17,.17,.09), smoothstep(.62,.80,softNoise(vGround.xz*2.3+vGround.y*2.9))*smoothstep(.1,.6,un.y)*.45*(1.-uSnow));
    float hold = un.y*.72 + rn.y*.28 + (softNoise(vGround.xz*2.6)-.5)*.16 + (.5-a.x)*.22, lie = smoothstep(.70-.32*uSnow, .78-.32*uSnow, hold)*smoothstep(.04,.35,uSnow); diffuseColor.rgb = mix(c, uSnowTint, lie); normal = normalize((viewMatrix*vec4(normalize(mix(rn, un, lie*.9)),0.)).xyz); }`,
}); };

/* Many copies of one plant. Whenever the view changes, the copies you can see are dealt out again:
   close ones get the detailed shape, farther ones simpler shapes. */
const STANDS = [];
class Stand {
  /* levels: [{ geo, mat, shade (its shadow), cast }], from close to far. at: how far each level reaches, as a share of the tree distance setting. */
  constructor(scene, list, levels, o) {
    const n = this.n = list.length, m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new V3(0, 1, 0); this.o = o; this.pos = new Float32Array(n * 4); this.mats = new Float32Array(n * 16); this.levels = levels; this.tall = o.tall || 5;
    list.forEach((it, i) => { q.setFromAxisAngle(up, it.turn); m.compose(new V3(it.x, it.y, it.z), q, new V3(it.size, it.size * (it.tall || 1), it.size)); this.mats.set(m.elements, i * 16); this.pos.set([it.x, it.y + this.tall * it.size * .9, it.z, this.tall * it.size * 1.15 + 1], i * 4); });
    for (const L of levels) { const k = L.mesh = new THREE.InstancedMesh(L.geo, L.mat, Math.max(1, n)); k.frustumCulled = false; k.castShadow = !!L.cast; k.receiveShadow = true; if (L.shade) k.customDepthMaterial = L.shade; k.instanceMatrix.setUsage(THREE.DynamicDrawUsage); k.count = 0; scene.add(k); }
    STANDS.push(this);
  }
  /* sides: the four side planes of the view. */
  deal(cam, sides) {
    const { n, pos, mats, levels } = this, near = G.detail.trees, last = levels.length - 1, to = levels.map((L, i) => i === last ? (this.o.sight || 9999) : near * this.o.at[i]), from = to.map((v, i) => i ? to[i - 1] : 0), num = levels.map(() => 0), arr = levels.map(L => L.mesh.instanceMatrix.array), cx = cam.x, cz = cam.z, end = to[last] + 6;
    levels.forEach((L, i) => L.mat.reach.value.set(from[i], i === last && !this.o.sight ? 9999 : to[i]));
    for (let i = 0, p = 0; i < n; i++, p += 4) {
      const x = pos[p], y = pos[p + 1], z = pos[p + 2], r = pos[p + 3], dx = x - cx, dz = z - cz, d = Math.sqrt(dx * dx + dz * dz); if (d > end) continue; let seen = true;
      for (let k = 0; k < 16; k += 4) if (sides[k] * x + sides[k + 1] * y + sides[k + 2] * z + sides[k + 3] < -r - 1.5 - d * .05) { seen = false; break; }
      for (let l = 0; l <= last; l++) if (d <= to[l] && d >= from[l] - 6 && (seen || levels[l].cast && d < G.detail.shadowSpan + 10)) { const a = arr[l], o = num[l]++ * 16, s = i * 16; for (let e = 0; e < 16; e++) a[o + e] = mats[s + e]; }
    }
    levels.forEach((L, i) => { const k = L.mesh, a = k.instanceMatrix; k.count = num[i]; k.visible = num[i] > 0; a.clearUpdateRanges(); a.addUpdateRange(0, num[i] * 16); a.needsUpdate = true; });
  }
}

const TREES = [], ROCKS = [], BUSHES = [];
function buildPlants(scene) {
  const r = makeRandom(2024), pines = [[], []], aspens = [], rocks = [[], []], bushes = [], snags = [];
  const gapOf = 5.6;
  for (let z = -HALF + 6; z < HALF - 6; z += gapOf) for (let x = -HALF + 6; x < HALF - 6; x += gapOf) {
    const px = x + (r() - .5) * gapOf * .95, pz = z + (r() - .5) * gapOf * .95, roll = r(), roll2 = r(), size = r(), turn = r() * TAU, tone = .82 + r() * .32;
    const w = woods(px, pz), tg = trailGap(px, pz);
    if (tg < 2.6 || CLEAR.some(([cx, cz, cr], i) => i !== 3 && i !== 8 && far(px, pz, cx, cz) < cr * .8) || Math.hypot(px, pz) > HALF * 1.12) continue;
    if (roadGap(px, pz) < 7.4 && pz < ROAD.south + 16) continue;             // nothing grows on the highway but grass
    const y = landY(px, pz), steep = Math.hypot(landY(px + 1.5, pz) - landY(px - 1.5, pz), landY(px, pz + 1.5) - landY(px, pz - 1.5)) / 3;
    if (roll < w * w * .56 && steep < .95) {
      const grove = noise(px * .013 + 20, pz * .013) + (pz > 0 ? .12 : -.12);
      if (grove > .16 && steep < .6) {
        const s = .85 + size * .5;
        aspens.push({ x: px, y: y - .1, z: pz, size: s, tall: .95 + roll2 * .25, turn, tone });
        addRound(px, pz, .2 * s, 6, { tree: true });
      } else {
        const s = .72 + size * size * .85;
        (tone > 1.11 && size < .75 ? snags : pines[roll2 < .5 ? 0 : 1]).push({ x: px, y: y - .15, z: pz, size: s, tall: 1 + roll2 * .22, turn, tone });
        addRound(px, pz, .32 * s + .06, 8, { tree: true });
      }
      TREES.push({ x: px, z: pz });
    } else if (roll > .982 || (steep > .8 && roll > .86) || (riverGap(px, pz) < 6 && riverGap(px, pz) > -3 && roll > .8)) {
      const s = .45 + size * size * 1.5 + (steep > .8 ? .5 : 0);
      if (far(px, pz, 14, riverZ(14)) < 16 || (s > 1 && woods(px, pz) < .02 && Math.hypot(px * .8, pz - 205) < 90)) continue;
      rocks[roll2 < .5 ? 0 : 1].push({ x: px, y: y - .12 * s - Math.min(1.1, steep) * .42 * s, z: pz, size: s, tall: .8 + roll2 * .5, turn, tone });
      if (s > .7) addRound(px, pz, s * .88, s * 1.05, { rock: true });
      ROCKS.push({ x: px, z: pz, r: s });
    } else if (roll2 < .06 + .1 * (1 - w) * part(-.1, .5, noise(px * .04, pz * .04)) && steep < .7 && Math.hypot(px * .8, pz - 205) > 46) {
      bushes.push({ x: px, y: y - .05, z: pz, size: .7 + size * .9, turn, tone });
      BUSHES.push({ x: px, z: pz });
    }
  }
  for (const [x, z, size, turn] of [[-91.95, 195.75, 1.3, .6], [-92.2, 194.75, 1.05, 2.4]]) { bushes.push({ x, y: landY(x, z) - .05, z, size, turn, tone: 1 }); BUSHES.push({ x, z }); }      // the brush the last pup hides under
  const NEEDLES = { pic: 'needles' }, LEAFY = { pic: 'twigs', leaves: true, pale: true, flutter: '.045', lowSnow: '.42', puff: '1.2' }, BUSHY = { pic: 'twigs', leaves: true, bush: true, lowSnow: '.40', puff: '1.2' }, mats = (key, o, n) => Array.from({ length: n }, () => plantMat(key, o));
  const pineLevels = (a, full, low) => { const M = mats('pine', NEEDLES, 3); return [{ geo: pineShape(a, { rows: 19, arms: 6, bends: 3, joints: 5, sides: 8, twigs: 1, mound: 1, full, low }), mat: M[0], shade: plantShade('pine', NEEDLES), cast: true }, { geo: pineShape(a, { rows: 12, arms: 5, bends: 2, joints: 2, sides: 5, mound: 1, wide: .62, full: full * 1.02, low }), mat: M[1] }, { geo: pineShape(a, { rows: 8, arms: 5, bends: 0, joints: 1, sides: 3, wide: .80, full: full * 1.06, low }), mat: M[2] }]; };
  new Stand(scene, pines[0], pineLevels(11, 1.0, 1.05), { at: [.36, 1.15], tall: 5 }); new Stand(scene, pines[1], pineLevels(14, .80, .75), { at: [.36, 1.15], tall: 5 });
  { const M = mats('snag', { pic: 'twigs', barkA: 'vec3(.045,.040,.036)', barkB: 'vec3(.20,.180,.155)' }, 2); new Stand(scene, snags, [{ geo: snagShape(3, true), mat: M[0], cast: true }, { geo: snagShape(3, false), mat: M[1] }], { at: [.40], tall: 4 }); }
  { const M = mats('aspen', LEAFY, 2); new Stand(scene, aspens, [{ geo: aspenShape(21, true), mat: M[0], shade: plantShade('aspen', LEAFY), cast: true }, { geo: aspenShape(21, false), mat: M[1] }], { at: [.42], tall: 5 }); }
  { const M = mats('bush', BUSHY, 2); new Stand(scene, bushes, [{ geo: bushShape(41, true), mat: M[0], shade: plantShade('bush', BUSHY), cast: true }, { geo: bushShape(41, false), mat: M[1] }], { at: [.30], tall: 1, sight: 170 }); }
  for (let k = 0; k < 2; k++) new Stand(scene, rocks[k], [{ geo: rockShape(31 + k * 2, 4), mat: rockMat({}), cast: true }, { geo: rockShape(31 + k * 2, 2), mat: rockMat({}) }], { at: [.30], tall: 1, sight: 260 });
  const h = PLACE.hill, big = new THREE.Mesh(loneTree(), plantMat('lone', { ...LEAFY, pale: false, barkA: 'vec3(.045,.036,.028)', barkB: 'vec3(.26,.205,.155)' })); big.position.set(h.x, landY(h.x, h.z), h.z); big.castShadow = big.receiveShadow = true; big.customDepthMaterial = plantShade('lone', LEAFY); scene.add(big);
  addRound(h.x, h.z, .75, 8, { tree: true });
}
const viewWas = { x: 1e9, y: 0, z: 0, q: new THREE.Quaternion(), fov: 0, trees: 0 }, viewM = new THREE.Matrix4(), sidePlanes = new Float32Array(16);
/* Deal the plants out again if the camera has moved or turned enough to matter. */
function showPlants(cam, now) {
  const p = cam.position, w = viewWas; if (!now && Math.abs(p.x - w.x) + Math.abs(p.y - w.y) + Math.abs(p.z - w.z) < .6 && Math.abs(w.q.dot(cam.quaternion)) > .99985 && Math.abs(w.fov - cam.fov) < 1.5 && w.trees === G.detail.trees) return;
  w.x = p.x; w.y = p.y; w.z = p.z; w.q.copy(cam.quaternion); w.fov = cam.fov; w.trees = G.detail.trees; cam.updateMatrixWorld(); const e = viewM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).elements;
  for (let k = 0; k < 4; k++) { const s = k % 2 ? -1 : 1, c = k >> 1, a = e[3] + s * e[c], b = e[7] + s * e[4 + c], d = e[11] + s * e[8 + c], f = e[15] + s * e[12 + c], l = Math.hypot(a, b, d); sidePlanes.set([a / l, b / l, d / l, f / l], k * 4); }
  for (const s of STANDS) s.deal(p, sidePlanes);
}

/* Grass only exists in a square around the camera. It is moved along as you walk, so it seems endless. */
const lawn = [];
function buildGrass(scene, count) {
  while (lawn.length) { const m = lawn.pop(); scene.remove(m); m.geometry.dispose(); }
  if (!count) return;
  sowGrass(scene, count, false);
  sowGrass(scene, Math.round(count / 14), true); sowGrass(scene, 0, false, weedSpots());
}
/* Weeds that came up through the road: along its open cracks, down the middle, and in from both edges. [x, z, height 0..1] */
let weeds = null;
function weedSpots() {
  if (weeds) return weeds; const r = makeRandom(515), L = weeds = [], bridge = riverZ(122), put = (along, q, tall) => { const [x, z] = roadSpot(along, q); if (z < ROAD.north + 8 || z > ROAD.south - 3 || Math.abs(z - bridge) < 29) return; L.push([x, z, tall]); }, end = ROAD.at[420];
  for (const c of CRACKS) { if (c[2]) continue; for (let i = 0, n = 2 + Math.floor(r() * 7); i < n; i++) { const q = (r() - .5) * 8.8; if (c[3] && q * c[3] < .2) continue; put(crackLine(c, q) + (r() - .5) * .05, q, r() * r() * .8 + (Math.abs(q) > 3.4 ? .25 : 0)); } }
  for (let a = 60; a < end; a += .55 + r() * 2.3) if (middleOpen(a) && noise(a * .11, 7) > -.18) put(a, middleCrack(a) + (r() - .5) * .04, r() * .55);
  for (let a = 60; a < end; a += .20 + r() * .8) put(a, (r() < .5 ? -1 : 1) * (4.75 - r() * r() * 1.1), .15 + r() * .85); return L;
}
/* spots: grow just there, and not in a square around the camera. */
function sowGrass(scene, count, flower, spots) {
  const pos = [], tip = [], uvs = [], idx = [], r = makeRandom(flower ? 4 : 9), g = new THREE.InstancedBufferGeometry();
  if (flower) {
    pos.push(-.006, 0, 0, .006, 0, 0, 0, .9, 0); tip.push(0, 0, .6); idx.push(0, 1, 2);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, b = a + .45, c = a - .45, k = pos.length / 3; pos.push(0, .885, 0, Math.cos(c) * .055, .96, Math.sin(c) * .055, Math.cos(b) * .055, .96, Math.sin(b) * .055); tip.push(1.5, 2, 2); idx.push(k, k + 1, k + 2); }
    for (let i = 0; i < pos.length / 3; i++) uvs.push(0, 0);
  } else for (let c = 0; c < 3; c++) {                                 // three curved cards of grass, standing across each other
    const a = c / 3 * Math.PI + r() * .4, dx = Math.cos(a), dz = Math.sin(a), nx = -dz, nz = dx, off = (c - 1) * .07, k = pos.length / 3;
    for (let j = 0; j < 3; j++) for (const s of [-.5, .5]) { const t = j / 2; pos.push(dx * s * .62 + nx * (off + t * t * .10), t, dz * s * .62 + nz * (off + t * t * .10)); tip.push(t); uvs.push(s + .5, t); }
    for (let j = 0; j < 2; j++) { const q = k + j * 2; idx.push(q, q + 1, q + 3, q, q + 3, q + 2); }
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx);
  g.setAttribute('aTip', new THREE.Float32BufferAttribute(tip, 1));
  if (spots) count = spots.length; const off = new Float32Array(count * 2), rnd = new Float32Array(count * 4), side = Math.ceil(Math.sqrt(count));
  if (spots) spots.forEach(([x, z, tall], i) => { off[i * 2] = x; off[i * 2 + 1] = z; rnd.set([r(), tall, r(), r()], i * 4); }); else for (let i = 0; i < count; i++) {
    off[i * 2] = ((i % side) + r()) / side % 1; off[i * 2 + 1] = (Math.floor(i / side) + r()) / side % 1;
    for (let k = 0; k < 4; k++) rnd[i * 4 + k] = r();
  }
  g.setAttribute('aOff', new THREE.InstancedBufferAttribute(off, 2));
  g.setAttribute('aRnd', new THREE.InstancedBufferAttribute(rnd, 4));
  g.instanceCount = count;
  const mat = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }); mat.alphaToCoverage = !flower;
  paint(mat, {
    key: flower ? 'flowers' : spots ? 'weeds' : 'grass',
    uniforms: { uSpan: { value: G.detail.grassSpan }, uAt: G.grassAt, uPic: { value: PICS.grass() } },
    vHead: `${GLSL_GROUND}
      attribute vec2 aOff; attribute vec4 aRnd; attribute float aTip;
      uniform float uSpan, uFlowers, uGrassTall, uSnow; uniform vec2 uAt; uniform vec3 uPush[3]; uniform vec3 uTrim, uStraw;
      varying vec3 vBlade, vTipColor; varying float vTip; varying vec2 vPic;
      ${GLSL_LAND}`,
    vNormal: 'objectNormal = vec3(0.,1.,0.);',
    vPlace: `{
      ${spots ? 'vec2 w = aOff;' : 'vec2 base = aOff*uSpan; vec2 w = base + uSpan*floor((uAt-base)/uSpan+.5);'}
      vec4 m = groundMask(w); float gy; vec3 gc = groundColor(w, m, gy);
      float edge = 1.-smoothstep(uSpan*.36, uSpan*.5, length(w-uAt)), snowy = smoothstep(.3,.9,uSnow);
      float patchy = .45 + .9*softNoise(w*.16+3.), clump = softNoise(w*.55+11.)*.6 + softNoise(w*.13+4.)*.5;
      float tall = gy*edge*patchy*(.55+.75*aRnd.y)*uGrassTall*(.75+.6*m.b)*smoothstep(.04,.18,m.b);
      ${flower ? 'tall = gy*edge*(.55+.5*aRnd.y)*step(.5,uFlowers)*step(.47, m.b + (softNoise(w*.11)-.5)*.35)*step(gy*1.02, 1.03)*step(.8,gy);' : 'tall *= step(aRnd.z, .25+gy)*mix(1., step(fract(aRnd.z*7.3), .50)*smoothstep(.52,.74,clump)*(1.7+.5*aRnd.y), snowy);'}
      tall *= mix(.30, 1., smoothstep(uTrim.z*.8, uTrim.z, length(w - uTrim.xy)));   // short grass in front of a close shot
      ${flower ? '' : 'tall = max(tall, (1.-snowy)*edge*smoothstep(.3,.7,gy)*smoothstep(.0,.05,m.b)*(.17+.15*aRnd.y)); transformed.xz *= mix(.42, 1., smoothstep(.12,.62,tall));'}   // between the tall tufts the grass is short, never bare
      ${spots ? 'gc = mix(uGrassA, uGrassB, aRnd.z)*.92; tall = (.13+.40*aRnd.y)*(.55+.45*uGrassTall)*(1.-smoothstep(62., 84., distance(w, cameraPosition.xz)))*mix(1., step(.5, aRnd.z)*.9, snowy); transformed.xz *= mix(.34, .74, aRnd.y);' : ''}
      float a = aRnd.x*6.283; mat2 rot = mat2(cos(a),sin(a),-sin(a),cos(a));
      transformed.xz = rot*transformed.xz*(.75+.55*aRnd.w)*mix(1., .8, snowy);
      transformed.y *= tall*.66;
      float lean = min(aTip,1.); float bend = (sin(uTime*1.7 + w.x*.35 + w.y*.22) + .6*sin(uTime*3.1 + w.x*.9))*uWind*.09 + uWind*.07; lean *= lean;
      transformed.x += bend*lean*tall; transformed.z += bend*.5*lean*tall;
      float ly = landAt(w);
      for (int i=0;i<3;i++) { vec2 away = w - uPush[i].xz; float pd = length(away); float near = (1.-smoothstep(.15,.95,pd))*step(abs(uPush[i].y-ly),1.2);
        transformed.xz += away/max(pd,.05)*near*.42*lean*tall; transformed.y *= 1.-near*.62; }
      if (tall < .09) transformed *= 0.;
      transformed += vec3(w.x, ly-.03, w.y);
      float dry = uStraw.r; float kind = snowy > .5 ? 3. : fract(aRnd.w*5.7) < dry ? 2. : step(.55, fract(aRnd.w*9.1)); vPic = vec2((kind + .004 + uv.x*.992)*.25, .004 + uv.y*.985);
      vec3 straw = vec3(.46,.33,.16)*(.75+.5*aRnd.w); vBlade = gc*(.50+.25*aRnd.w); vTipColor = mix(gc*(1.05+.35*aRnd.w), straw, kind > 1.5 ? .75 : .12*aRnd.y); vBlade = mix(vBlade, straw*.72, snowy); vTipColor = mix(vTipColor, straw*1.15, snowy);
      vec3 petal = aRnd.w<.35 ? vec3(.80,.56,.06) : aRnd.w<.62 ? vec3(.80,.80,.76) : aRnd.w<.86 ? vec3(.24,.22,.60) : vec3(.66,.15,.10);
      if (aTip > 1.2) vBlade = vTipColor = aTip > 1.8 ? petal : vec3(.60,.36,.03);
      vTip = aTip; }`,
    fHead: 'varying vec3 vBlade, vTipColor; varying float vTip; varying vec2 vPic; uniform sampler2D uPic;',
    fColor: flower ? 'diffuseColor.rgb = vBlade;' : 'vec4 q = texture2D(uPic, vPic); { float a = clamp((q.a-.5)/max(fwidth(q.a), .02)+.5, 0., 1.); if (a < .07) discard; diffuseColor = vec4(mix(vBlade, vTipColor, clamp(vTip*.75 + (q.r-.45)*.9, 0., 1.))*(.62+.62*vTip), a); }',
    fNormal: 'normal = normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);',
    fLight: flower ? '' : `
      #if NUM_DIR_LIGHTS > 0
        reflectedLight.directDiffuse += directLight.color*diffuseColor.rgb*vTip*.32*pow(max(dot(-normalize(vViewPosition), directLight.direction), 0.), 3.);
      #endif`,
  });
  const m = new THREE.Mesh(g, mat);
  m.frustumCulled = false; m.receiveShadow = true;
  scene.add(m); lawn.push(m);
}
