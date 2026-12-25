'use strict';
/* Makes soft, rounded bodies (dog, sheep, people) out of overlapping blobs, the way you would
   with modeling clay, then attaches the skin to a set of bones so it can move.

   A blob is a tapered rod from point a to point b, with a radius at each end:
     { a:[x,y,z], b:[x,y,z], r:[ra, rb], bone:'chest' }
   Skin only follows the nearest bone and the bones joined to it, so a raised arm does not drag the coat along.
   Extra settings: both:true  makes the same blob on the left and right (bone name gets L or R),
                   k          how softly it melts into its neighbors,
                   thin:[nx,ny,nz, amount]  squashes it in one direction (for ears),
                   cut:true   scoops clay away instead of adding it (eye sockets, nostrils),
                   part       a number that colors can use. */

/* Finds the point of a skin that is nearest to a spot. The points are sorted into small boxes first, so only a few have to be looked at.
   use(v): which points count. */
function nearestOn(skin, step = 1, use = null) {
  const Q = skin.position, size = .045, boxes = new Map(), box = n => Math.floor(n / size) + 2048, key = (a, b, c) => (a * 4096 + b) * 4096 + c, all = [];
  for (let v = 0; v < skin.count; v += step) { if (use && !use(v)) continue; all.push(v); const k = key(box(Q[v * 3]), box(Q[v * 3 + 1]), box(Q[v * 3 + 2])), l = boxes.get(k); if (l) l.push(v); else boxes.set(k, [v]); }
  return (x, y, z) => {
    let best = -1, d = 1e9; const look = l => { for (const v of l) { const a = Q[v * 3] - x, b = Q[v * 3 + 1] - y, c = Q[v * 3 + 2] - z, e = a * a + b * b + c * c; if (e < d || (e === d && v < best)) { d = e; best = v; } } }, A = box(x), B = box(y), C = box(z);
    for (let r = 0; r < 7; r++) { if (best >= 0 && (r - 1) * size > Math.sqrt(d)) return best; for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) for (let k = -r; k <= r; k++) { if (Math.max(Math.abs(i), Math.abs(j), Math.abs(k)) !== r) continue; const l = boxes.get(key(A + i, B + j, C + k)); if (l) look(l); } }
    look(all); return Math.max(0, best);
  };
}
function rodGap(px, py, pz, B) {
  px -= B.ax; py -= B.ay; pz -= B.az;
  if (B.thin) { const d = (px * B.tx + py * B.ty + pz * B.tz) * B.ts; px += B.tx * d; py += B.ty * d; pz += B.tz * d; }
  if (B.l2 < 1e-9) return Math.sqrt(px * px + py * py + pz * pz) - B.ra;
  const y = px * B.bx + py * B.by + pz * B.bz, z = y - B.l2;
  const qx = px * B.l2 - B.bx * y, qy = py * B.l2 - B.by * y, qz = pz * B.l2 - B.bz * y;
  const x2 = qx * qx + qy * qy + qz * qz, y2 = y * y * B.l2, z2 = z * z * B.l2, k = Math.sign(B.rr) * B.rr * B.rr * x2;
  if (Math.sign(z) * B.a2 * z2 > k) return Math.sqrt(x2 + z2) * B.il2 - B.rb;
  if (Math.sign(y) * B.a2 * y2 < k) return Math.sqrt(x2 + y2) * B.il2 - B.ra;
  return (Math.sqrt(x2 * B.a2 * B.il2) + y * B.rr) * B.il2 - B.ra;
}
function prepBlob(b, softness) {
  const [ax, ay, az] = b.a, e = b.b || b.a, [ra, rb] = Array.isArray(b.r) ? b.r : [b.r, b.r];
  const bx = e[0] - ax, by = e[1] - ay, bz = e[2] - az, l2 = bx * bx + by * by + bz * bz, rr = ra - rb;
  const B = { ax, ay, az, bx, by, bz, ra, rb, l2, rr, a2: l2 - rr * rr, il2: 1 / (l2 || 1), both: !!b.both, bone: b.bone, k: b.k === undefined ? softness : b.k, part: b.part || 0, cut: !!b.cut };
  if (b.thin) { const n = new V3(b.thin[0], b.thin[1], b.thin[2]).normalize(); B.thin = true; B.tx = n.x; B.ty = n.y; B.tz = n.z; B.ts = b.thin[3] - 1; }
  const R = Math.max(ra, rb);
  B.cx = ax + bx / 2; B.cy = ay + by / 2; B.cz = az + bz / 2; B.reach = Math.sqrt(l2) / 2 + R;
  B.lo = [Math.min(ax, e[0]) - R, Math.min(ay, e[1]) - R, Math.min(az, e[2]) - R]; B.hi = [Math.max(ax, e[0]) + R, Math.max(ay, e[1]) + R, Math.max(az, e[2]) + R];
  return B;
}

/* How far a point is from a pile of blobs, without building it. Used to lay straps and cloth on a body. */
function gapTo(blobs, soft) {
  const B = blobs.map(b => prepBlob(b, soft)); return (x, y, z) => { let d = 1e3; const mx = Math.abs(x); for (const b of B) { const e = rodGap(b.both ? (b.ax >= 0 ? mx : -mx) : x, y, z, b); if (e > d + b.k) continue; const h = b.k > 0 ? Math.max(b.k - Math.abs(d - e), 0) / b.k : 0; d = Math.min(d, e) - h * h * b.k * .25; } return d; };
}
/* blobs -> { position, normal, index, skinIndex, skinWeight, part } */
function sculpt(blobs, o) {
  const all = blobs.map(b => prepBlob(b, o.soft === undefined ? .035 : o.soft)), B = all.filter(b => !b.cut), cuts = all.filter(b => b.cut), cell = o.cell, bumps = o.bumps;
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const b of B) for (let i = 0; i < 3; i++) {
    lo[i] = Math.min(lo[i], b.lo[i]); hi[i] = Math.max(hi[i], b.hi[i]);
    if (b.both && i === 0) { lo[0] = Math.min(lo[0], -b.hi[0]); hi[0] = Math.max(hi[0], -b.lo[0]); }
  }
  const pad = cell * 2.2 + (o.pad || .02), n = [0, 1, 2].map(i => { lo[i] -= pad; hi[i] += pad; return Math.ceil((hi[i] - lo[i]) / cell) + 1; }), [nx, ny, nz] = n;
  /* How far a point is from the clay (minus means inside), looking only at the blobs in the two lists. */
  const measure = (x, y, z, L, C) => {
    let d = 1e3; const mx = Math.abs(x);
    for (let i = 0; i < L.length; i++) {
      const b = L[i], px = b.both ? (b.ax >= 0 ? mx : -mx) : x, e = rodGap(px, y, z, b); if (e > d + b.k) continue;
      const h = b.k > 0 ? Math.max(b.k - Math.abs(d - e), 0) / b.k : 0; d = Math.min(d, e) - h * h * b.k * .25;
    }
    for (let i = 0; i < C.length; i++) {
      const b = C[i], px = b.both ? (b.ax >= 0 ? mx : -mx) : x, e = -rodGap(px, y, z, b); if (e < d - b.k) continue;
      const h = b.k > 0 ? Math.max(b.k - Math.abs(d - e), 0) / b.k : 0; d = Math.max(d, e) + h * h * b.k * .25;
    }
    return bumps && d < .05 && d > -.05 ? d - bumps(x, y, z) : d;
  };
  /* The space is cut into little blocks. Each block remembers which blobs are close enough to matter, and blocks that are all air or all clay are skipped. */
  const S4 = 4, mx = Math.ceil(nx / S4), my = Math.ceil(ny / S4), mz = Math.ceil(nz / S4), near = new Array(mx * my * mz), half = cell * (S4 * .5 + 1.6) * 1.7321, K = Math.max(...all.map(b => b.k)), F = new Float32Array(nx * ny * nz), rough = bumps ? .025 : 0, G_ = new Float64Array(all.length);
  for (const b of all) b.pull = b.thin ? Math.max(1, b.ts + 1) : 1;
  for (let k = 0, q = 0; k < mz; k++) for (let j = 0; j < my; j++) for (let i = 0; i < mx; i++, q++) {
    const x = lo[0] + (i * S4 + S4 * .5 - .5) * cell, y = lo[1] + (j * S4 + S4 * .5 - .5) * cell, z = lo[2] + (k * S4 + S4 * .5 - .5) * cell, ax = Math.abs(x); let least = 1e9, low = 1e9;
    B.forEach((b, v) => { const d = G_[v] = rodGap(b.both ? (b.ax >= 0 ? ax : -ax) : x, y, z, b), r = half * b.pull; if (d + r < least) least = d + r; if (d - r < low) low = d - r; });
    const L = B.filter((b, v) => G_[v] - half * b.pull < least + K * 2.5), C = cuts.filter(b => rodGap(b.both ? (b.ax >= 0 ? ax : -ax) : x, y, z, b) - half * b.pull < K + rough + Math.max(0, -low)); near[q] = [L, C];
    const air = low > K * .6 + rough + cell, clay = !C.length && least < -rough - cell, i1 = Math.min(nx, i * S4 + S4), j1 = Math.min(ny, j * S4 + S4), k1 = Math.min(nz, k * S4 + S4);
    for (let c = k * S4; c < k1; c++) for (let b = j * S4; b < j1; b++) for (let a = i * S4, w = (c * ny + b) * nx + a; a < i1; a++, w++) F[w] = air ? 1 : clay ? -1 : measure(lo[0] + a * cell, lo[1] + b * cell, lo[2] + c * cell, L, C);
  }
  const field = (x, y, z) => { const i = Math.round((x - lo[0]) / cell), j = Math.round((y - lo[1]) / cell), k = Math.round((z - lo[2]) / cell); if (i < 0 || j < 0 || k < 0 || i >= nx || j >= ny || k >= nz) return measure(x, y, z, B, cuts); const q = near[((k >> 2) * my + (j >> 2)) * mx + (i >> 2)]; return measure(x, y, z, q[0], q[1]); };

  const at = new Int32Array(nx * ny * nz).fill(-1), P = [], sy = nx, sz = nx * ny;
  const EDGE = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], g = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const q = i + j * sy + k * sz; let mask = 0;
    for (let c = 0; c < 8; c++) { g[c] = F[q + (c & 1) + ((c >> 1) & 1) * sy + ((c >> 2) & 1) * sz]; if (g[c] < 0) mask |= 1 << c; }
    if (mask === 0 || mask === 255) continue;
    let x = 0, y = 0, z = 0, m = 0;
    for (const [a, b] of EDGE) {
      if ((g[a] < 0) === (g[b] < 0)) continue;
      const t = g[a] / (g[a] - g[b]);
      x += (a & 1) + ((b & 1) - (a & 1)) * t; y += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; z += ((a >> 2) & 1) + (((b >> 2) & 1) - ((a >> 2) & 1)) * t; m++;
    }
    at[q] = P.length / 3;
    P.push(lo[0] + (i + x / m) * cell, lo[1] + (j + y / m) * cell, lo[2] + (k + z / m) * cell);
  }
  const I = [];
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) I.push(a, d, c, a, c, b); else I.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const q = i + j * sy + k * sz, s = F[q] < 0;
    if (s !== F[q + 1] < 0) quad(at[q - sy - sz], at[q - sz], at[q], at[q - sy], !s);
    if (s !== F[q + sy] < 0) quad(at[q - sz - 1], at[q - 1], at[q], at[q - sz], !s);
    if (s !== F[q + sz] < 0) quad(at[q - 1 - sy], at[q - sy], at[q], at[q - 1], !s);
  }
  const count = P.length / 3, N = new Float32Array(count * 3), SI = new Uint16Array(count * 4), SW = new Float32Array(count * 4), PT = new Float32Array(count), e = cell * .35, tau = o.blend || .022;
  for (let v = 0; v < count; v++) {
    let x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2], gx, gy, gz;
    for (let pass = 0; pass < 2; pass++) {
      const a = field(x + e, y - e, z - e), b = field(x - e, y - e, z + e), c = field(x - e, y + e, z - e), d = field(x + e, y + e, z + e);
      gx = a - b - c + d; gy = c + d - a - b; gz = b + d - a - c; const l = Math.sqrt(gx * gx + gy * gy + gz * gz) || 1; gx /= l; gy /= l; gz /= l;
      if (pass === 0) { const d = clamp(field(x, y, z), -cell, cell); x -= gx * d; y -= gy * d; z -= gz * d; }
    }
    P[v * 3] = x; P[v * 3 + 1] = y; P[v * 3 + 2] = z; N[v * 3] = gx; N[v * 3 + 1] = gy; N[v * 3 + 2] = gz;
    if (!o.bones) continue;
    const pull = new Map(), boneOf = b => { const name = b.both ? b.bone + ((x >= 0) === (b.ax >= 0) ? 'L' : 'R') : b.bone; return o.bones[name] === undefined ? b.bone : name; };
    let near = 1e9, part = 0, main = ''; const ds = B.map(b => { const d = rodGap(b.both ? (b.ax >= 0 ? Math.abs(x) : -Math.abs(x)) : x, y, z, b); if (d < near) { near = d; part = b.part; main = boneOf(b); } return d; });
    B.forEach((b, i) => {
      const w = Math.exp(-(ds[i] - near) / tau); if (w < .01) return;
      const name = boneOf(b), id = o.bones[name];
      if (o.joints && name !== main && o.joints[name][0] !== main && o.joints[main][0] !== name) return;
      pull.set(id, Math.max(pull.get(id) || 0, w));
    });
    const top = [...pull].sort((a, b) => b[1] - a[1]).slice(0, 4), sum = top.reduce((a, t) => a + t[1], 0);
    top.forEach(([id, w], i) => { SI[v * 4 + i] = id; SW[v * 4 + i] = w / sum; });
    PT[v] = part;
  }
  return { position: new Float32Array(P), normal: N, index: I, skinIndex: SI, skinWeight: SW, part: PT, count, field };
}

/* Hard bits made with the kit (nails, teeth, buckles), stuck to one bone. */
function bitSkin(kit, bone, part) {
  const g = kit.shape(), n = g.attributes.position.count, SI = new Uint16Array(n * 4), SW = new Float32Array(n * 4); for (let v = 0; v < n; v++) { SI[v * 4] = bone; SW[v * 4] = 1; }
  return { position: g.attributes.position.array, normal: g.attributes.normal.array, index: Array.from({ length: n }, (_, i) => i), skinIndex: SI, skinWeight: SW, part: new Float32Array(n).fill(part), count: n };
}
/* Several skins put into one, still as plain lists so hair can be grown on it. flow = the way hair lies, where a piece knows it. */
function gather(skins) {
  const n = skins.reduce((a, s) => a + s.count, 0), o = { position: new Float32Array(n * 3), normal: new Float32Array(n * 3), flow: new Float32Array(n * 3), skinIndex: new Uint16Array(n * 4), skinWeight: new Float32Array(n * 4), part: new Float32Array(n), index: [], count: n }; let at = 0;
  for (const s of skins) { o.position.set(s.position, at * 3); o.normal.set(s.normal, at * 3); if (s.flow) o.flow.set(s.flow, at * 3); o.skinIndex.set(s.skinIndex, at * 4); o.skinWeight.set(s.skinWeight, at * 4); o.part.set(s.part, at); for (const i of s.index) o.index.push(i + at); at += s.count; }
  return o;
}
function skinGeo(s, color) {
  const g = new THREE.BufferGeometry(), put = (name, a, k) => g.setAttribute(name, new THREE.BufferAttribute(a, k));
  put('position', s.position, 3); put('normal', s.normal, 3); put('skinIndex', s.skinIndex, 4); put('skinWeight', s.skinWeight, 4); if (color) put('color', color, 3); g.setIndex(s.index); return g;
}

/* Join several sculpted pieces into one skin. color can be a hex number or a function (x,y,z,part) => Color. */
function joinSkins(pieces) {
  const total = pieces.reduce((a, p) => a + p.skin.count, 0), pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), col = new Float32Array(total * 3), si = new Uint16Array(total * 4), sw = new Float32Array(total * 4), idx = [];
  let at = 0; const c = new THREE.Color();
  for (const { skin: s, color } of pieces) {
    pos.set(s.position, at * 3); nor.set(s.normal, at * 3); si.set(s.skinIndex, at * 4); sw.set(s.skinWeight, at * 4);
    for (let v = 0; v < s.count; v++) {
      if (typeof color === 'function') color(c, s.position[v * 3], s.position[v * 3 + 1], s.position[v * 3 + 2], s.part[v]); else c.set(color);
      col[(at + v) * 3] = c.r; col[(at + v) * 3 + 1] = c.g; col[(at + v) * 3 + 2] = c.b;
    }
    for (const i of s.index) idx.push(i + at);
    at += s.count;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); g.setIndex(idx);
  return g;
}

/* Bones from a plain list: { name: [parent, x, y, z] } with positions for the whole body, not relative. */
function makeBones(list) {
  const bones = [], id = {}, by = {}, rest = {};
  for (const name in list) {
    const [parent, x, y, z] = list[name], b = new THREE.Bone();
    b.name = name; rest[name] = new V3(x, y, z); id[name] = bones.length; by[name] = b; bones.push(b);
    if (parent) { b.position.copy(rest[name]).sub(rest[parent]); by[parent].add(b); } else b.position.copy(rest[name]);
  }
  return { bones, id, by, rest };
}
/* A fresh copy of a body's bones, so many animals can share one skin. */
const skinnedCopy = (geo, mat, list) => {
  const rig = makeBones(list), m = new THREE.SkinnedMesh(geo, mat), root = rig.bones[0];
  m.add(root); m.updateMatrixWorld(true);
  m.bind(new THREE.Skeleton(rig.bones));
  m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true;
  return { mesh: m, ...rig };
};
