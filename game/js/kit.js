'use strict';
/* A kit for building things out of simple pieces (planks, poles, cones, rocks).
   All the pieces of one thing are joined into a single shape, which is fast to draw.
   Every piece also knows what it is made of and which way its grain runs (see plainMat at the end). */

const SHAPES = {};
const shapeOnce = (name, make) => SHAPES[name] || (SHAPES[name] = make());
const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler(), tmpV = new V3(), tmpC = new THREE.Color();

const KIND = { plain: 0, plank: 1, log: 2, end: 3, stone: 4, canvas: 5, rope: 6, metal: 7, straw: 8, paint: 9, bark: 10, coal: 11, snow: 12, ice: 13, chink: 14, rust: 15, concrete: 16, rubber: 17, glass: 18 };      // rust: painted metal that has been out in the weather for years
/* Some colors always mean the same stuff. */
const KIND_OF = { 0x8c877e: 'stone', 0x7d776d: 'stone', 0x5d5850: 'stone', 0x6b5a48: 'stone', 0xb9ab8f: 'chink', 0xa58a5c: 'rope', 0xb09566: 'rope', 0xc9a94f: 'straw', 0x8d4438: 'paint', 0x7d3a30: 'paint', 0xcfc2aa: 'paint', 0x1d1a18: 'coal', 0x2b2724: 'coal', 0x3a342f: 'coal', 0x55504b: 'stone', 0xb08a3c: 'metal', 0xb9923f: 'metal', 0x9da3a8: 'metal' };

class Kit {
  constructor(seed = 1) { this.dry = false; this.pos = []; this.nor = []; this.col = []; this.uv = []; this.kind = []; this.r = makeRandom(seed); this.base = new THREE.Matrix4(); this.caps = []; this.q = new THREE.Matrix3(); }

  /* Everything added after this is placed relative to a spot. */
  at(x = 0, y = 0, z = 0, turn = 0) { this.base.makeRotationY(turn).setPosition(x, y, z); return this; }

  tone(color, o = {}) { const vary = o.vary === undefined ? .1 : o.vary, shade = 1 + (this.r() - .5) * vary; tmpC.set(color); return [tmpC.r * shade, tmpC.g * shade, tmpC.b * shade]; }
  /* One corner point. p and n are in the piece's own space, m moves it into place. */
  dot(m, p, n, uv, c, kind) { if (kind > 14) uv = [this.worn + (this.rim || 0), uv[1]]; tmpV.set(p[0], p[1], p[2]).applyMatrix4(m); this.pos.push(tmpV.x, tmpV.y, tmpV.z); tmpV.set(n[0], n[1], n[2]).applyMatrix3(this.q).normalize(); this.nor.push(tmpV.x, tmpV.y, tmpV.z); this.uv.push(uv[0], uv[1]); this.col.push(c[0], c[1], c[2]); this.kind.push(kind + (this.dry ? 32 : 0)); }
  start(m) { const full = new THREE.Matrix4().copy(this.base); if (m) full.multiply(m); this.q.getNormalMatrix(full); return full; }
  kindOf(color, o, usual) { this.worn = o && o.worn !== undefined ? o.worn : .30; return KIND[o && o.kind || KIND_OF[color] || usual]; }

  place(x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    return new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new V3(sx, sy, sz));
  }
  /* A board or block with slightly rounded edges. The grain runs along its longest side. */
  box(w, h, d, color, x, y, z, rx = 0, ry = 0, rz = 0, o = {}) {
    const m = this.start(this.place(x, y, z, rx, ry, rz)), S = [w / 2, h / 2, d / 2], long = w >= h && w >= d ? 0 : h >= d ? 1 : 2, thin = Math.min(w, h, d), b = o.sharp ? 0 : Math.min(.016, thin * .24), c = this.tone(color, o), kind = this.kindOf(color, o, 'plank'), slip = [this.r() * 3, this.r() * 3], woody = kind === KIND.plank || kind === KIND.paint || kind === KIND.coal, V = (x, y, z) => [x, y, z];
    const put = (p, n, axis) => {
      let uv; if (woody && axis === long) { const a = (long + 1) % 3, e = (long + 2) % 3; uv = [p[a] + slip[0], p[e] - .22]; } else { const across = axis === long ? (long + 1) % 3 : 3 - long - axis, along = axis === long ? (long + 2) % 3 : long; uv = woody ? [p[across] / .5 + slip[0], p[along] / 1.6 + slip[1]] : [p[across] + slip[0], p[along] + slip[1]]; }
      this.dot(m, p, n, uv, c, woody && axis === long ? KIND.end : kind);
    };
    for (let a = 0; a < 3; a++) for (const s of [-1, 1]) {
      const u = (a + 1) % 3, v = (a + 2) % 3, n = [0, 0, 0]; n[a] = s; const P = (i, j) => { const p = [0, 0, 0]; p[a] = s * S[a]; p[u] = i * (S[u] - b); p[v] = j * (S[v] - b); return p; }, A = P(-1, -1), B = P(1, -1), C = P(1, 1), D = P(-1, 1);
      for (const p of s > 0 ? [A, B, C, A, C, D] : [A, C, B, A, D, C]) put(p, n, a);
    }
    this.rim = .30; if (b > 0) for (let a = 0; a < 3; a++) { const u = (a + 1) % 3, v = (a + 2) % 3; for (const i of [-1, 1]) for (const j of [-1, 1]) {
      const nu = [0, 0, 0], nv = [0, 0, 0]; nu[u] = i; nv[v] = j; const P = (t, side) => { const p = [0, 0, 0]; p[a] = t * (S[a] - b); p[u] = i * (side ? S[u] - b : S[u]); p[v] = j * (side ? S[v] : S[v] - b); return p; }, A = P(-1, 0), B = P(1, 0), C = P(1, 1), D = P(-1, 1);
      for (const [p, n, ax] of i * j > 0 ? [[A, nu, u], [C, nv, v], [B, nu, u], [A, nu, u], [D, nv, v], [C, nv, v]] : [[A, nu, u], [B, nu, u], [C, nv, v], [A, nu, u], [C, nv, v], [D, nv, v]]) put(p, n, ax);
    } }
    this.rim = 0; return this;
  }
  /* A round pole from one point to another. Thick ones are never perfectly round or straight. */
  pole(a, b, r1, r2, color, sides = 6, o = {}) {
    const A = new V3(...a), dir = new V3(...b).sub(A), len = dir.length(), thick = Math.max(r1, r2), n = thick > .1 ? Math.max(sides, 11) : thick > .03 ? Math.max(sides, 8) : sides; if (len < 1e-6) return this;
    const m = this.start(new THREE.Matrix4().compose(A, new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), dir.normalize()), new V3(1, 1, 1))), c = this.tone(color, o), kind = this.kindOf(color, o, 'log'), rope = kind === KIND.rope, round = Math.max(1, Math.round(thick * TAU / .5)), slip = [this.r() * 3, this.r() * 3], slope = (r1 - r2) / len;
    const bits = o.straight || rope || thick < .04 || len < thick * 5 ? 1 : clamp(Math.round(len / 1.1), 1, 5), wob = thick * .05, rows = [], lump = Array.from({ length: n }, () => 1 + (this.r() - .5) * (thick > .05 ? .07 : 0));
    for (let k = 0; k <= bits; k++) { const t = k / bits, r = lerp(r1, r2, t) * (k && k < bits ? 1 + (this.r() - .5) * .08 : 1), ox = k && k < bits ? (this.r() - .5) * wob * 2 : 0, oz = k && k < bits ? (this.r() - .5) * wob * 2 : 0, row = []; for (let j = 0; j <= n; j++) { const q = j / n * TAU, s = Math.sin(q), e = Math.cos(q), R = r * lump[j % n]; row.push([[ox + s * R, t * len, oz + e * R], [s, slope, e], rope ? [j / n, t * len / .055 + slip[1]] : [j / n * round + slip[0], t * len / 1.6 + slip[1]]]); } rows.push(row); }
    for (let k = 0; k < bits; k++) for (let j = 0; j < n; j++) for (const [y, x] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) { const q = rows[k + y][j + x]; this.dot(m, q[0], q[1], q[2], c, kind); }
    if (!o.open && !rope) for (const [row, s] of [[rows[0], -1], [rows[bits], 1]]) { const y = row[0][0][1], f = kind === KIND.log || kind === KIND.bark ? KIND.end : kind, uv = p => kind === KIND.metal || kind === KIND.plain ? [0, 0] : [p[0], p[2]]; for (let j = 0; j < n; j++) for (const p of s > 0 ? [[0, y, 0], row[j][0], row[j + 1][0]] : [[0, y, 0], row[j + 1][0], row[j][0]]) this.dot(m, p, [0, s, 0], uv(p), c, f); }
    if (!o.bare && !this.dry && thick > .035 && len > .5) { if (Math.abs(dir.y) < .28) this.caps.push(['pole', a, b, r1, r2, this.base.clone()]); else if (dir.y > .93 && r2 > .045) this.caps.push(['post', b, r2, this.base.clone()]); }
    return this;
  }
  /* Any ready-made shape. */
  add(geo, color, m, o = {}, usual = 'plain') {
    const g = geo.index ? geo.toNonIndexed() : geo, P = g.attributes.position, full = this.start(m), c = this.tone(color, o), kind = this.kindOf(color, o, usual), jig = o.rough || 0, seen = {}, p = [], N = new Map(), key = q => `${q[0].toFixed(3)},${q[1].toFixed(3)},${q[2].toFixed(3)}`, slip = [this.r() * 5, this.r() * 5], e1 = new V3(), e2 = new V3();
    for (let i = 0; i < P.count; i++) { const q = [P.getX(i), P.getY(i), P.getZ(i)]; if (jig) { const k = key(q), j = seen[k] || (seen[k] = [this.r() - .5, this.r() - .5, this.r() - .5]); q[0] += j[0] * jig; q[1] += j[1] * jig; q[2] += j[2] * jig; } p.push(q); }
    const flat = []; for (let i = 0; i < p.length; i += 3) { e1.set(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1], p[i + 1][2] - p[i][2]); e2.set(p[i + 2][0] - p[i][0], p[i + 2][1] - p[i][1], p[i + 2][2] - p[i][2]); const n = e1.cross(e2), a = [n.x, n.y, n.z]; flat.push(a); if (o.soft) for (let k = 0; k < 3; k++) { const q = key(p[i + k]), s = N.get(q) || [0, 0, 0]; s[0] += a[0]; s[1] += a[1]; s[2] += a[2]; N.set(q, s); } }
    const s = new V3().setFromMatrixScale(full); for (let i = 0; i < p.length; i++) { const f = flat[(i / 3) | 0], n = o.soft ? N.get(key(p[i])) : f, ax = Math.abs(f[0]) > Math.abs(f[1]) && Math.abs(f[0]) > Math.abs(f[2]) ? 0 : Math.abs(f[1]) > Math.abs(f[2]) ? 1 : 2, q = [p[i][0] * s.x, p[i][1] * s.y, p[i][2] * s.z]; this.dot(full, p[i], n, [q[ax === 0 ? 2 : 0] + slip[0], q[ax === 1 ? 2 : 1] + slip[1]], c, kind); }
    return this;
  }
  cone(r, h, color, x, y, z, sides = 7, o) {
    return this.add(shapeOnce('cone' + sides, () => new THREE.ConeGeometry(1, 1, sides).translate(0, .5, 0)), color, this.place(x, y, z, 0, this.r() * TAU, 0, r, h, r), { soft: true, ...o });
  }
  /* A lumpy ball: rocks, bushes, leaf clumps. */
  lump(r, color, x, y, z, o = {}) {
    const d = o.low ? 0 : Math.max(1, o.detail || 1);
    const g = shapeOnce('lump' + d, () => new THREE.IcosahedronGeometry(1, d));
    const sy = o.flat || 1;
    return this.add(g, color, this.place(x, y, z, this.r() * 3, this.r() * 6, this.r() * 3, r, r * sy, r), { rough: .32, vary: .14, soft: true, ...o });
  }
  /* A flat piece given by its corner points (3 or 4). */
  face(pts, color, o = {}) {
    const g = new THREE.BufferGeometry(), v = pts.length === 3 ? [0, 1, 2] : [0, 1, 2, 0, 2, 3];
    g.setAttribute('position', new THREE.Float32BufferAttribute(v.flatMap(i => pts[i]), 3));
    return this.add(g, color, null, o);
  }

  /* A soft sheet, such as a tarp. f(u, v) gives the place of every point, with u and v from 0 to 1. o.tint(u, v): lighter or darker there. */
  sheet(nu, nv, f, color, o = {}) {
    const m = this.start(), c = this.tone(color, o), kind = this.kindOf(color, o, 'canvas'), e = .012, slip = [this.r() * 3, this.r() * 3], size = o.size || [1, 1], P = [], a = new V3(), b = new V3(), at = (u, v) => f(clamp(u), clamp(v));
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = i / nu, v = j / nv, l = at(u - e, v), r = at(u + e, v), d = at(u, v - e), t = at(u, v + e); a.set(r[0] - l[0], r[1] - l[1], r[2] - l[2]).cross(b.set(t[0] - d[0], t[1] - d[1], t[2] - d[2])); const k = o.tint ? o.tint(u, v) : 1; P.push([at(u, v), [a.x, a.y, a.z], [u * size[0] + slip[0], v * size[1] + slip[1]], [c[0] * k, c[1] * k, c[2] * k]]); }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const A = i * (nv + 1) + j, B = A + nv + 1; for (const q of [A, B, B + 1, A, B + 1, A + 1]) this.dot(m, P[q][0], P[q][1], P[q][2], P[q][3], kind); } return this;
  }

  /* ---- snow lying on things. It is always part of the shape, and rises out of it when there is snow (uv.x = how high). ---- */
  snowDot(p, n, lift) { this.pos.push(...p); const l = Math.hypot(...n) || 1; this.nor.push(n[0] / l, n[1] / l, n[2] / l); this.uv.push(lift, 0); this.col.push(1, 1, 1); this.kind.push(KIND.snow); }
  snowGrid(rows) { for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < rows[i].length - 1; j++) { const a = rows[i][j], b = rows[i][j + 1], c = rows[i + 1][j + 1], d = rows[i + 1][j]; for (const t of [[a, b, c], [a, c, d]]) { const [e, f, g] = t.map(([p, , l]) => new V3(p[0], p[1] + l, p[2])), n = f.sub(e).cross(g.sub(e)), out = t.reduce((v, q) => v + q[1][0] * n.x + q[1][1] * n.y + q[1][2] * n.z, 0); for (const q of out < 0 ? [t[0], t[2], t[1]] : t) this.snowDot(...q); } } }
  /* A ridge of snow along the top of a rail, a log or a beam. */
  ridge(a, b, r1, r2, high = 1, base) {
    const A = new V3(...a).applyMatrix4(base || this.base), B = new V3(...b).applyMatrix4(base || this.base), d = B.clone().sub(A), len = d.length(); d.normalize(); const side = new V3(d.z, 0, -d.x).normalize(), up = new V3().crossVectors(d, side); if (up.y < 0) { up.negate(); side.negate(); }
    const n = clamp(Math.round(len / .34), 2, 12), H = clamp(Math.max(r1, r2) * .95, .035, .13) * high, cut = this.r() < .5 ? this.r() : -1, rows = [], S = [-.98, -.72, -.3, .3, .72, .98], L = [0, .62, .97, .97, .62, 0];
    for (let i = 0; i <= n; i++) { const t = i / n, r = lerp(r1, r2, t), edge = Math.min(1, Math.min(t, 1 - t) * n * 1.4), gone = cut >= 0 && Math.abs(t - cut) * len < .16 ? .1 : 1, h = H * (.62 + this.r() * .55) * Math.sqrt(edge) * gone, row = []; S.forEach((s, j) => { const x = s * r * .93, y = Math.sqrt(Math.max(0, r * r - x * x)) - .006 - r * .05, p = A.clone().addScaledVector(d, t * len).addScaledVector(side, x).addScaledVector(up, y); row.push([[p.x, p.y, p.z], [side.x * s * .9 + up.x * .8, up.y * .8 + side.y * s, side.z * s * .9 + up.z * .8], L[j] * h]); }); rows.push(row); }
    this.snowGrid(rows);
  }
  /* A little hat of snow on top of a post. */
  hat(p, r, base) { const c = new V3(...p).applyMatrix4(base || this.base), n = 8, h = clamp(r * 1.15, .05, .16) * (.7 + this.r() * .6), rows = [0, 1, 2, 3].map(k => { const q = [.02, .55, .9, 1.02][k], l = [1, .86, .45, 0][k]; return Array.from({ length: n + 1 }, (_, i) => { const a = -i / n * TAU; return [[c.x + Math.cos(a) * r * q, c.y - .006, c.z + Math.sin(a) * r * q], [Math.cos(a) * q, 1.25 - q * .8, Math.sin(a) * q], h * l]; }); }); this.snowGrid(rows); }
  /* A thick blanket of snow on a roof, hanging over the low edge. Corners run low left, low right, high right, high left. */
  blanket(P0, P1, P2, P3, high = .24, over = .1) {
    const M = this.base, C = [P0, P1, P2, P3].map(p => new V3(...p).applyMatrix4(M)), wide = C[0].distanceTo(C[1]), long = C[1].distanceTo(C[2]), nu = Math.max(3, Math.round(wide / .42)), nv = Math.max(3, Math.round(long / .42)), seed = this.r() * 90, down = C[0].clone().sub(C[3]).setY(0).normalize(), side = C[1].clone().sub(C[0]).normalize(), rows = [], at = (u, v) => { const a = C[0].clone().lerp(C[1], u), b = C[3].clone().lerp(C[2], u); return a.lerp(b, v); }, lift = (u, v) => high * (.72 + .34 * noise(u * wide * .7 + seed, v * long * .7) + .12 * noise(u * wide * 2.3, v * long * 2.3 + seed)) * Math.min(1, .55 + v * long * .9);
    const N = new V3().crossVectors(C[1].clone().sub(C[0]), C[3].clone().sub(C[0])).normalize(); if (N.y < 0) N.negate();
    // under the lip, then over the edge, then up the roof
    const lines = [[-.02, -.05, 0], [-.055, over * .75, .16], [-.02, over, .55], [0, over * .72, .86]]; for (let i = 0; i <= nv; i++) lines.push([i / nv, 0, 1]);
    for (const [v, out, amount] of lines) { const row = []; for (let j = 0; j <= nu; j++) { const u = j / nu, end = Math.min(j, nu - j) === 0 ? .38 : 1, p = at(u, Math.max(0, v)), wave = out * (1 + .5 * noise(u * wide * 1.3 + seed, 3)); p.addScaledVector(down, wave); if (v < 0) p.y += v * 1.2 - .02; const h = lift(u, Math.max(0, v)) * amount * end, e = .05, gx = (lift(u + e, Math.max(0, v)) - lift(u - e, Math.max(0, v))) / (2 * e * wide), nn = N.clone().multiplyScalar(amount * 1.1).addScaledVector(down, out * 9).addScaledVector(side, -gx * .9 + (j === 0 ? -.8 : j === nu ? .8 : 0)); if (v < -.03) nn.y -= .25; row.push([[p.x, p.y - .015, p.z], [nn.x, nn.y, nn.z], h]); } rows.push(row); }
    this.snowGrid(rows);
  }
  /* Icicles along an edge. */
  icicles(a, b, n = 14, big = .3) { for (let i = 0; i < n; i++) { const t = clamp((i + this.r()) / n), l = big * (.25 + this.r() * this.r() * 1.1), r = .008 + l * .035, x = lerp(a[0], b[0], t), y = lerp(a[1], b[1], t), z = lerp(a[2], b[2], t), m = this.start(this.place(x, y, z)), c = [.75, .86, .95]; for (let j = 0; j < 5; j++) { const q = [j / 5 * TAU, (j + 1) / 5 * TAU].map(w => [Math.cos(w), Math.sin(w)]); for (const [p, k] of [[[0, -l, 0], [(q[0][0] + q[1][0]) / 2, .1, (q[0][1] + q[1][1]) / 2]], [[q[0][0] * r, .03, q[0][1] * r], [q[0][0], .1, q[0][1]]], [[q[1][0] * r, .03, q[1][1] * r], [q[1][0], .1, q[1][1]]]]) this.dot(m, p, k, [0, p[1] < 0 ? 1 : 0], c, KIND.ice); } } }

  shape() {
    const g = new THREE.BufferGeometry(); for (const c of this.caps.splice(0)) c[0] === 'pole' ? this.ridge(c[1], c[2], c[3], c[4], 1, c[5]) : this.hat(c[1], c[2], c[3]);
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2)); g.setAttribute('aKind', new THREE.Float32BufferAttribute(this.kind, 1));
    return g;
  }
  mesh(mat, o = {}) {
    const m = new THREE.Mesh(this.shape(), mat || plainMat({ snow: 1 }));
    m.castShadow = o.cast !== false; m.receiveShadow = true;
    return m;
  }
}

/* The everyday material. It draws whatever stuff a piece says it is made of: sawn wood, logs, stone, canvas, rope, metal, straw, old paint, coal, snow, ice.
   o.snow: how much snow settles on it. o.round: smooth, for soft animal shapes. o.glow: gives off light. */
const MATS = {};
function plainMat(o = {}) {
  const name = 'plain' + JSON.stringify(o); if (MATS[name]) return MATS[name];
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: o.twoSided ? THREE.DoubleSide : THREE.FrontSide }); if (o.glow) m.emissive = linear(o.glow);
  return MATS[name] = paint(m, {
    key: name, nearFade: o.nearFade, uniforms: { uWood: { value: TILES.wood() }, uBark: { value: TILES.bark() }, uRockTile: { value: TILES.rock() }, uWeave: { value: TILES.weave() }, uFolds: { value: TILES.folds() }, uRust: { value: TILES.rust() } },
    vHead: 'attribute float aKind; varying vec2 vGrain; varying float vStuff, vDry; uniform float uSnow, uIce;',
    vPlace: `vGrain = uv; vDry = step(31.5, aKind); vStuff = aKind - 32.*vDry;
      if (aKind > 11.5 && aKind < 12.5) { float up = smoothstep(.12, 1., uSnow)*${(o.snow ? 1 : 0).toFixed(1)}; transformed.y += uv.x*up; if (up < .02) transformed *= 0.; }
      if (aKind > 12.5 && aKind < 13.5) { if (uSnow < .5) transformed *= 0.; }
      ${o.thin ? `transformed += objectNormal*max(0., length((modelMatrix*vec4(transformed,1.)).xyz-cameraPosition)*${(.00062 * o.thin).toFixed(6)} - .028);   // thin steel far away stays wide enough to see` : ''}`,
    fHead: `uniform sampler2D uWood, uBark, uRockTile, uWeave, uFolds, uRust; uniform vec3 uWaterSky; uniform float uIce; varying vec2 vGrain; varying float vStuff, vDry;
      // the sky, the trees and the ground around you, as something smooth shows them. r: which way it looks
      vec3 around(vec3 r) { vec2 d = normalize(r.xz + 1e-4), s = r.xz/(max(r.y, 0.) + .22); float t = .030 + .10*softNoise(d*6.3 + 40.) + .045*softNoise(d*23. + 80.), up = smoothstep(t - .014, t + .014, r.y), cloud = smoothstep(.42, .80, softNoise(s*1.7 + 9.)*.65 + softNoise(s*4.3)*.35);
        return uWaterSky*mix(mix(vec3(.30,.28,.19), vec3(.15,.17,.13), smoothstep(-.10,-.02, r.y)), vec3(mix(1.20, .58, clamp(r.y*1.3, 0., 1.))) + vec3(.58,.50,.44)*cloud, up); }
      ${GLSL_PRESS}${GLSL_SIDES}`,
    fNormal: `
      float shiny = 0., rough = .5; vec3 mirrored = vec3(0.); {
      int k = int(vStuff + .5); vec3 c = diffuseColor.rgb, n = normalize(normal); vec2 g = vGrain; float stain = softNoise(vGround.xz*1.1 + vGround.y*1.7);
      if (k == 1 || k == 2 || k == 9) {                                       // boards, logs, old paint
        vec2 q = k == 2 ? g*vec2(1.,.8) : g; vec4 t = texture2D(uWood, q), f = texture2D(uWood, q*vec2(3.1,.7)+.31); float h = t.b*.65+f.b*.35; rough = h;
        c *= mix(.52, 1.30, h)*(.74+.52*t.a)*(.84+.30*stain); float gray = (.22+.55*smoothstep(.30,.85,stain*.6+f.a*.55))*(1.-.7*vDry); c = mix(c, vec3(dot(c, vec3(.34,.46,.20)))*vec3(1.04,1.,.95), gray);
        n = pressed(n, q, (t.xy-.5)*2.*.7 + (f.xy-.5)*2.*.45, k == 2 ? .62 : .50);
        if (k == 9) { float worn = smoothstep(.56,.74, f.a*.42 + (1.-h)*.52 + softNoise(vec2(g.x*1.7, g.y*.9))*.34); c = mix(diffuseColor.rgb*(.60+.34*h)*(.78+.34*stain), vec3(.215,.185,.15)*(.5+.8*h), worn*.8); }
      } else if (k == 3) {                                                    // cut ends: rings and small cracks
        float r = length(g), a = atan(g.y, g.x), ring = .5+.5*sin(r*165. + softNoise(g*21.)*4.5), crack = smoothstep(.045,.0,abs(fract(a*1.114+softNoise(vec2(a*1.3,r*9.))*.12+.5)-.5))*smoothstep(.015,.07,r); c = mix(c, vec3(.52,.385,.235)*(.5+dot(c,vec3(1.1))), .42)*(.70+.32*ring)*(1.-.55*crack)*(.82+.3*stain);
      } else if (k == 4) {                                                    // stone
        vec4 t = texture2D(uRockTile, g*.62), f = texture2D(uRockTile, g*2.3+.4); rough = t.b; c *= (.48+.74*t.b)*(.74+.34*t.a+.22*f.b); c = mix(c, c*vec3(.86,.95,1.1), stain*.6); n = pressed(n, g, (t.xy-.5)*2. + (f.xy-.5)*.9, .62);
      } else if (k == 5) {                                                    // canvas
        vec4 t = texture2D(uFolds, g*.55), f = texture2D(uWeave, g*9.); rough = t.b; c *= (.70+.46*t.b)*(.88+.24*f.b)*(.80+.34*stain); n = pressed(n, g, (t.xy-.5)*2., .85); if (!gl_FrontFacing) c *= .62;
      } else if (k == 6) {                                                    // rope
        float s = fract(g.y + g.x*2.); rough = sin(s*3.1416); c *= .52+.62*rough; n = pressed(n, g*vec2(.12,.055), vec2(cos(s*3.1416)*.5, cos(s*3.1416)), .7);
      } else if (k == 7) { shiny = .55; c *= .82+.3*texture2D(uWood, g*2.).a; }
      else if (k == 8) {                                                      // straw
        vec4 t = texture2D(uWood, g*vec2(.9,3.4)), f = texture2D(uWood, g.yx*vec2(1.3,2.7)+.5); rough = t.b; c *= vec3(.80,.78,.72)*(.10+.95*t.b*t.b+.75*f.b*f.b); n = pressed(n, g, (t.xy-.5)*2.+(f.xy-.5)*1.4, 1.1);
      } else if (k == 10 || k == 11) {                                        // bark, coal
        vec4 t = texture2D(uBark, k == 11 ? g*vec2(2.,2.6) : g*vec2(1.,1.3)); rough = t.b; c *= .40+.95*t.b+.3*(t.a-.5); n = pressed(n, g, (t.xy-.5)*2., k == 11 ? 1.0 : .85); if (k == 11) shiny = .16*smoothstep(.5,.9,t.b);
      } else if (k == 12) c = uSnowTint*(.97+.05*softNoise(vGround.xz*9.));
      else if (k == 13) { shiny = .9; c = mix(vec3(.55,.70,.80), vec3(.80,.90,.96), clamp(g.y,0.,1.)); }
      else if (k > 14) {
        vec3 wn = normalize((vec4(normal,0.)*viewMatrix).xyz), q3 = vGround, tn = wn, eye = normalize(cameraPosition - q3); float low = softNoise(q3.xz*.8+q3.y*1.1)*.50 + softNoise(q3.zy*2.1+q3.x*1.7+4.)*.32 + softNoise(q3.xy*5.3+q3.z*3.9)*.18, upright = 1.-abs(wn.y);
        if (k == 15) {                                                        // painted metal: bleached by the sun, dusty on top, and rust that eats in from the edges and seams, where g.x says it is worn
          vec2 a = layTile(uRust, q3*.83, tn, 0.), b = layTile(uRust, q3*3.3+.4, tn, 0.); float up = max(wn.y, 0.), eat = g.x*1.02 - .10 + (low-.5)*.78 + (a.x-.5)*.80 + (b.x-.5)*.42, r = smoothstep(.50,.56,eat), lift = smoothstep(.435,.50,eat)*(1.-r);
          vec3 rust = mix(vec3(.034,.019,.013), vec3(.150,.066,.031), clamp(a.y*.95+b.y*.62-.30, 0., 1.))*mix(1.12, .66, smoothstep(.62,1.05,eat)), coat = c*(.80+.28*low)*(.90+.18*b.y); float chalk = .14 + .24*smoothstep(.3,.8,low) + .32*up; coat = mix(coat, vec3(dot(coat,vec3(.36,.5,.14)))*1.14+.014, chalk);
          float run = smoothstep(.62,.92, softNoise(vec2(dot(q3.xz,vec2(13.3,11.7)), q3.y*.9)))*upright; coat = mix(coat, coat*vec3(.66,.50,.38), run*smoothstep(.14,.60,g.x+low*.4-.1)*.60); coat = mix(coat, min(coat*1.40+.045, vec3(.72)), lift*.7);
          float car = step(900., g.y), dirt = car*smoothstep(.74,.14, g.y-1000. + (low-.5)*.55 + (b.x-.5)*.30)*.60, dust = up*(.06+.24*low); c = mix(mix(coat, rust, r), vec3(.150,.122,.092)*(.75+.5*b.y), min(dirt+dust, .8));      // a car also has road dirt on it, low down
          rough = mix(.5, b.x, r); shiny = .42*(1.-r)*(1.-chalk*1.1)*(1.-dirt); if (r > .02) { tn = wn; layTile(uRust, q3*.83, tn, .42*r); layTile(uRust, q3*3.3+.4, tn, .42*r); n = normalize((viewMatrix*vec4(tn,0.)).xyz); }
          if (car > .5 && r < .98) { float f = pow(1.-max(dot(wn, eye), 0.), 4.); mirrored = around(reflect(-eye, wn))*(.022+.30*f)*(1.-r)*(1.-dirt*1.3)*(1.-min(dust*2.5, .8)); }
        } else if (k == 16) {                                                 // concrete: pitted, darker where water runs down, a little green low on the wall
          vec2 a = layTile(uRockTile, q3*.41, tn, .18), b = layTile(uRust, q3*1.9, tn, .13); n = normalize((viewMatrix*vec4(tn,0.)).xyz); rough = b.x; float run = smoothstep(.48,.88, softNoise(vec2(dot(q3.xz,vec2(4.3,3.7)), q3.y*.35)))*upright;
          c *= (.72+.28*a.y+.18*b.y)*(.83+.25*low); c = mix(c, c*vec3(.56,.53,.48), run*.46); c = mix(c, vec3(.10,.115,.055)*(.6+.8*b.x), smoothstep(.66,.92,low+(a.x-.5)*.6)*.34*g.x*2.); c *= 1.-.56*smoothstep(.040,.0,abs(a.x-.33))*step(.55,low);
        } else if (k == 17) {                                                 // old tire: gray, dusty, cracked
          vec2 b = layTile(uRust, q3*4.7, tn, .2); n = normalize((viewMatrix*vec4(tn,0.)).xyz); c *= .74+.44*b.y; c = mix(c, vec3(.17,.145,.115)*(.7+.5*b.y), (.16+.42*max(wn.y,0.))*(.6+.6*low));
        } else {                                                              // dusty window glass with the sky and the trees in it. It has no inner side, so from in there you see straight out
          float f = pow(1.-max(dot(wn, eye), 0.), 4.), dust = clamp(.13+.55*low*low+.26*softNoise(vec2(dot(q3.xz,vec2(11.,9.)), q3.y*1.3)), 0., 1.); vec3 bent = normalize(wn + .045*vec3(sin(q3.y*4.+q3.x*2.), sin(q3.x*2.4+q3.z*2.1), sin(q3.y*3.-q3.z*1.7)));
          c = mix(vec3(.012,.016,.019), c, dust*.62); mirrored = around(reflect(-eye, bent))*(.17+.66*f)*(1.-dust*.78); shiny = .85*(1.-dust*.7);
          vec3 rp = q3-uRoom; if (abs(rp.x) < uRoomSize.x+.5 && abs(rp.z) < uRoomSize.z+.5 && abs(rp.y-1.5) < 2.5 && dot(wn.xz, rp.xz) < 0.) { c *= .4; mirrored = uWaterSky*(.40+.62*dust)*(.90+.25*softNoise(q3.zy*.9+q3.x)); shiny = 0.; }      // from inside the room it belongs to: daylight coming through the dust
        }
      } else if (k == 14) { rough = softNoise(vGround.xy*19.+vGround.z*17.); c *= (.66+.44*rough)*(.74+.4*stain); }
      ${o.snow ? `
      if (k != 12 && k != 13) { vec3 un = normalize((vec4(n,0.)*viewMatrix).xyz), hn = normalize((vec4(normal,0.)*viewMatrix).xyz); float patchy = softNoise(vGround.xz*1.7 + vGround.y);
        float lie = smoothstep(.62-.26*uSnow, .84-.26*uSnow, hn.y*.7+un.y*.3 + (patchy-.5)*.30 + (.5-rough)*.24)*smoothstep(1.-uSnow*2.2, 1.2-uSnow*2.2, patchy);
        lie = max(lie, smoothstep(.60,.86, dot(hn, normalize(vec3(-.80,.22,-.46))) + (.5-rough)*.5 + (patchy-.5)*.7)*smoothstep(.4,1.,uSnow)*(k > 14 ? .55*smoothstep(.52,.80,patchy) : .55));
        lie *= ${o.snow.toFixed(2)}*(1.-vDry); c = mix(c, uSnowTint, lie); n = normalize(mix(n, normal, lie*.7)); shiny *= 1.-lie; mirrored *= 1.-lie; }` : ''}
      totalEmissiveRadiance += mirrored;
      diffuseColor.rgb = c; normal = n; }`,
    fLight: `
      #if NUM_DIR_LIGHTS > 0
        if (shiny > 0.) { vec3 v = normalize(vViewPosition), hv = normalize(directLight.direction + v); float edge = pow(1.-max(dot(normal, v), 0.), 4.); reflectedLight.directDiffuse += directLight.color*pow(max(dot(normal, hv), 0.), 38.)*shiny*.5; totalEmissiveRadiance += hemisphereLights[0].skyColor*(.10+edge)*shiny*.16; }
      #endif`,
  });
}
