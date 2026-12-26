'use strict';
/* The dead cars, trucks and the school bus. They were modeled once (see art/ in this folder) and are kept as packed lists of corner points in wrecks-data.js.
   Every point knows what it is made of, how dark its corner is, how worn it is, and (as 1000 and more) how high above the road it sits, for the dirt. The paint color is picked when one is put in the valley. */

const Wrecks = {
  /* What the parts are made of, in the order the models use: [surface, color]. A and B are the paint of this one car. */
  STUFF: [['rust', 'A'], ['rust', 'B'], ['rust', 0x86827a], ['rust', 0xb4b0a6], ['rust', 0x2e2c2b], ['glass', 0x8c877b], ['rubber', 0x3a3836], ['plain', 0x191715], ['canvas', 0x5a4030], ['rust', 0x7d1c14], ['rust', 0xb4691c], ['glass', 0xb8b2a0], ['rust', 0x6e5236], ['canvas', 0x5f6a52], ['canvas', 0x3b332b], ['canvas', 0x7a6a50], ['rubber', 0x2c2a28], ['rust', 0xd3cdbd]],
  /* Some models use a color of their own for a part: the inside of the bus is pale green steel, and it has stayed dry, so there is less rust on it. */
  OWN: { bus: { 14: ['rust', 0xa3ad97, .52] } }, stuff(name, i) { const o = this.OWN[name]; return o && o[i] || this.STUFF[i]; },
  shapes: {}, tones: {},
  bytes(s) { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; },
  /* Unpack one model. The models look toward -y with z up. In the valley they look toward +z with y up. */
  unpack(name) {
    if (this.shapes[name]) return this.shapes[name]; const D = WRECK_DATA[name], n = D.n, buf = this.bytes(D.data), P = new Int16Array(buf, 0, n * 3), N = new Int8Array(buf, n * 6, n * 3), Q = new Uint8Array(buf, n * 9, n * 3), at = n * 12, I = n > 65535 ? new Uint32Array(buf.slice(at)) : new Uint16Array(buf.slice(at));
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), kind = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = P[i] / 4096, y = P[n * 2 + i] / 4096, z = -P[n + i] / 4096, a = N[i] / 127, b = N[n * 2 + i] / 127, c = -N[n + i] / 127, s = this.stuff(name, Q[i]); pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; nor[i * 3] = a; nor[i * 3 + 1] = b; nor[i * 3 + 2] = c; kind[i] = KIND[s[0]];
      if (kind[i] > 14) { uv[i * 2] = Q[n * 2 + i] / 255 * (s[2] || 1); uv[i * 2 + 1] = 1000 + y; } else { const A = Math.abs(a), B = Math.abs(b), C = Math.abs(c); uv[i * 2] = A > B && A > C ? z : x; uv[i * 2 + 1] = B > A && B > C ? z : y; }
    }
    const f = (a, k) => new THREE.BufferAttribute(a, k); return this.shapes[name] = { n, I, stuff: Q.subarray(0, n), shade: Q.subarray(n, n * 2), pos: f(pos, 3), nor: f(nor, 3), uv: f(uv, 2), kind: f(kind, 1), groups: D.groups, box: D.box, snow: this.snow(D) };
  },
  /* Snow on the hood, the roof and everything else that lies open to the sky. It thins out toward the edges. */
  snow(D) {
    const [x0, y0, nx, ny, cell] = D.snow, H = new Int16Array(this.bytes(D.snowData)), at = (i, j) => (i < 0 || j < 0 || i >= nx || j >= ny ? -1 : H[j * nx + i]), near = new Float32Array(nx * ny), k = new Kit(9);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const h = at(i, j); let d = 0; if (h >= 0) for (d = 1; d < 4; d++) { let ok = true; for (let b = -d; b <= d && ok; b++) for (let a = -d; a <= d; a++) { const q = at(i + a, j + b); if (q < 0 || Math.abs(q - h) > 260 * d) { ok = false; break; } } if (!ok) break; } near[j * nx + i] = Math.max(0, d - 1); }
    const row = j => Array.from({ length: nx }, (_, i) => { const h = at(i, j), d = near[j * nx + i], x = x0 + i * cell, z = -(y0 + j * cell), hx = (at(i + 1, j) < 0 || at(i - 1, j) < 0 ? 0 : (at(i + 1, j) - at(i - 1, j)) / 4000 / cell), hz = (at(i, j + 1) < 0 || at(i, j - 1) < 0 ? 0 : (at(i, j + 1) - at(i, j - 1)) / 4000 / cell); return h < 0 ? null : [[x, h / 2000 - .012, z], [-hx, 1, hz], (d ? .055 + .035 * Math.min(d, 3) : .004) * (.8 + .5 * noise(x * 2.3 + D.n, z * 2.1))]; });
    let a = row(0); for (let j = 1; j < ny; j++) { const b = row(j); for (let i = 0; i < nx - 1; i++) { const q = [a[i], a[i + 1], b[i + 1], b[i]]; if (q.some(p => !p) || Math.max(...q.map(p => p[0][1])) - Math.min(...q.map(p => p[0][1])) > cell * 1.5) continue; for (const t of [[q[0], q[1], q[2]], [q[0], q[2], q[3]]]) for (const p of t) k.snowDot(p[0], p[1], p[2]); } a = b; }
    return k.pos.length ? k.shape() : null;
  },
  /* One car. a, b: paint colors. o.parts: give back the named parts one by one, for a bus you can walk into. */
  make(name, a, b = 0xb9b4a8, o = {}) {
    const S = this.unpack(name), id = name + a + b, col = this.tones[id] || (this.tones[id] = (() => { const T = this.STUFF.map((_, i) => this.stuff(name, i)[1]).map(c => linear(c === 'A' ? a : c === 'B' ? b : c)), out = new Float32Array(S.n * 3); for (let i = 0; i < S.n; i++) { const t = T[S.stuff[i]], k = Math.pow(S.shade[i] / 255, 1.15); out[i * 3] = t.r * k; out[i * 3 + 1] = t.g * k; out[i * 3 + 2] = t.b * k; } return new THREE.BufferAttribute(out, 3); })());
    const g = new THREE.Group(), mat = o.mat || solidMat(), one = I => { const q = new THREE.BufferGeometry(); q.setAttribute('position', S.pos); q.setAttribute('normal', S.nor); q.setAttribute('color', col); q.setAttribute('uv', S.uv); q.setAttribute('aKind', S.kind); q.setIndex(new THREE.BufferAttribute(I, 1)); const m = new THREE.Mesh(q, mat); m.castShadow = m.receiveShadow = true; return m; };
    if (o.parts) { g.parts = {}; for (const n in S.groups) { const [from, count] = S.groups[n], m = one(S.I.slice(from, from + count)); g.parts[n] = m; g.add(m); } } else g.add(one(S.I));
    if (S.snow) { const m = new THREE.Mesh(S.snow, solidMat()); m.castShadow = false; m.receiveShadow = true; g.add(m); g.snow = m; } g.box = S.box; return g;
  },
};
