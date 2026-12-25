'use strict';
/* Finds a way on foot from one spot to another, around cliffs, deep water, fences and buildings.
   The valley is split into squares, and the search spreads out from the start until it reaches the goal. */

const Paths = {
  CELL: 5, WAYS: [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]], known: null, forIce: null,
  /* Places where you can get across something you normally could not. small: only the dog fits. */
  links: [], wade: .45,      // how deep the water on the way may be
  link(ax, az, bx, bz, on = () => true, small = false) { this.links.push({ ax, az, bx, bz, on, small }); },

  /* Can someone walk the straight line from a to b? */
  clear(ax, az, bx, bz, small = false) {
    const d = far(ax, az, bx, bz), n = Math.max(1, Math.ceil(d / 1.1)), steep = small ? 1.5 : 1.12; let h = groundY(ax, az);
    for (let i = 1; i <= n; i++) { const x = lerp(ax, bx, i / n), z = lerp(az, bz, i / n), y = groundY(x, z); if (Math.abs(y - h) > steep * d / n || waterDepth(x, z) > this.wade) return false; h = y; }
    const m = (small ? .3 : .55) / (d || 1), sx = (bz - az) * m, sz = (ax - bx) * m;      // shoulders: leave some room on both sides
    for (const w of WALLS) if (w.on && !(small && w.small)) for (const k of [0, 1, -1]) if (crossing(ax + sx * k, az + sz * k, bx + sx * k, bz + sz * k, w)) return false;
    return true;
  },
  /* Gives a list of [x, z] points, or null when there is no way. */
  find(ax, az, bx, bz, small = false) {
    if (far(ax, az, bx, bz) < 40 && this.clear(ax, az, bx, bz, small)) return [[ax, az], [bx, bz]];
    // in or out of a building: always through the door
    const inA = Build.roomAt(ax, az), inB = Build.roomAt(bx, bz), sill = R => [R.door.x - R.door.nx * .7, R.door.z - R.door.nz * .7, 1], step_ = R => [R.door.x + R.door.nx * 1.5, R.door.z + R.door.nz * 1.5, 1];
    if (inA && inA !== inB) { const o = step_(inA), r = this.find(o[0], o[1], bx, bz, small); if (!r) return null; const p = [[ax, az], sill(inA), o, ...r.slice(1)]; p.reached = r.reached === undefined || r.reached; return p; }
    if (inB && inA !== inB) { const o = step_(inB), r = this.find(ax, az, o[0], o[1], small); if (!r) return null; const p = [...r.slice(0, -1), o, sill(inB), [bx, bz]]; p.reached = r.reached === undefined || r.reached; return p; }
    const C = this.CELL, N = Math.ceil(HALF * 2 / C), at = v => clamp(Math.floor((v + HALF) / C), 0, N - 1), mid = i => (i + .5) * C - HALF, id = (i, j) => j * N + i;
    const cost = new Float32Array(N * N).fill(1e9), from = new Int32Array(N * N).fill(-1), done = new Uint8Array(N * N), via = new Map(), key = small + '' + iceOn + this.wade;
    if (this.forIce !== key) { this.forIce = key; this.known = new Uint8Array(N * N * 8); }
    const si = at(ax), sj = at(az), gi = at(bx), gj = at(bz), start = id(si, sj), goal = id(gi, gj), heap = [];
    const push = (c, f) => { let i = heap.length; heap.push([f, c]); while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
    const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { let k = i * 2 + 1; if (k >= heap.length) break; if (k + 1 < heap.length && heap[k + 1][0] < heap[k][0]) k++; if (heap[k][0] >= heap[i][0]) break; [heap[k], heap[i]] = [heap[i], heap[k]]; i = k; } } return top[1]; };
    const links = this.links.filter(l => l.on() && (small || !l.small)), ends = new Map(); for (const l of links) for (const [a, b] of [[[l.ax, l.az], [l.bx, l.bz]], [[l.bx, l.bz], [l.ax, l.az]]]) { const k = id(at(a[0]), at(a[1])); if (!ends.has(k)) ends.set(k, []); ends.get(k).push([a, b]); }
    cost[start] = 0; push(start, 0); let best = start, bestD = 1e9, tries = 0;
    while (heap.length && tries++ < 30000) {
      const c = pop(); if (done[c]) continue; done[c] = 1; const i = c % N, j = (c / N) | 0, x = mid(i), z = mid(j), away = far(x, z, bx, bz); if (away < bestD) { bestD = away; best = c; } if (c === goal) break;
      const reach = (n, nx, nz, extra) => { const t = cost[c] + extra; if (t < cost[n]) { cost[n] = t; from[n] = c; push(n, t + far(nx, nz, bx, bz) * .8); return true; } return false; };
      this.WAYS.forEach(([di, dj], w) => {
        const ni = i + di, nj = j + dj; if (ni < 0 || nj < 0 || ni >= N || nj >= N) return; const n = id(ni, nj); if (done[n]) return; const nx = mid(ni), nz = mid(nj), e = c * 8 + w; let k = this.known[e];
        if (!k) { k = this.known[e] = this.slopeOk(x, z, nx, nz, small) ? 1 : 2; } if (k === 2 || this.fenced(x, z, nx, nz, small)) return;
        if (reach(n, nx, nz, far(x, z, nx, nz) * (trailGap(nx, nz) < 3 ? .82 : 1 + woods(nx, nz) * .25))) via.delete(n);
      });
      for (const [a, b] of ends.get(c) || []) { const n = id(at(b[0]), at(b[1])); if (!done[n] && reach(n, b[0], b[1], far(a[0], a[1], b[0], b[1]))) via.set(n, [a, b]); }
    }
    if (best === start) return null; const out = []; let c = best; const reached = bestD < C * 1.6; if (reached) out.push([bx, bz]);
    while (c !== start && c >= 0) { const v = via.get(c); if (v) out.push([v[1][0], v[1][1], 1], [v[0][0], v[0][1], 1]); else out.push([mid(c % N), mid((c / N) | 0)]); c = from[c]; } out.push([ax, az]); out.reverse();
    // pull the line tight, but keep the ends of bridges and doors
    const tight = [out[0]]; let i = 0; while (i < out.length - 1) { let k = i + 1; if (!(out[i][2] && out[k][2])) for (let q = Math.min(out.length - 1, i + 9); q > i + 1; q--) { if (out.slice(i + 1, q).some(p => p[2])) continue; if (this.clear(out[i][0], out[i][1], out[q][0], out[q][1], small)) { k = q; break; } } tight.push(out[k]); i = k; }
    tight.reached = reached; return tight;
  },
  /* The same, but through the river where it is shallow, if there is no dry way. */
  wet(ax, az, bx, bz, small) { const dry = this.find(ax, az, bx, bz, small); if (dry && dry.reached !== false) return dry; this.wade = .62; const w = this.find(ax, az, bx, bz, small); this.wade = .45; return w && w.reached !== false ? w : dry; },
  /* For a dog who is in the river between cliffs: along the middle of it to the nearest low bank. */
  swim(p, to) {
    if (!this.banks_) { this.banks_ = []; for (let x = -372; x <= 372; x += 4) for (const s of [1, -1]) for (let q = -1; q < 6; q += .5) { const z = riverZ(x) + s * (riverHalf(x) + q), up = landY(x, z) - riverY(x); if (up < .02 || up > .7) continue; if (landY(x, z + s * 5) - riverY(x) < 4.2) this.banks_.push([x, z]); break; } }
    if (Math.abs(p.z - riverZ(p.x)) > riverHalf(p.x) + 3) return null; let best = null, w = 1e9; for (const q of this.banks_) { const c = Math.abs(q[0] - p.x) + .5 * far(q[0], q[1], to.x, to.z); if (c < w) { w = c; best = q; } } if (!best) return null;
    const out = [[p.x, p.z]], n = Math.ceil(Math.abs(best[0] - p.x) / 5); for (let i = 1; i < n; i++) { const x = lerp(p.x, best[0], i / n); out.push([x, riverZ(x)]); } out.push(best); return out;
  },
  slopeOk(ax, az, bx, bz, small) { const d = far(ax, az, bx, bz), n = 6, steep = small ? 1.5 : 1.12; let h = iceOn ? groundY(ax, az) : landY(ax, az); for (let i = 1; i <= n; i++) { const x = lerp(ax, bx, i / n), z = lerp(az, bz, i / n), y = iceOn ? groundY(x, z) : landY(x, z); if (Math.abs(y - h) > steep * d / n) return false; if (!iceOn && waterY(x, z) - landY(x, z) > this.wade) return false; h = y; } return true; },
  /* Is there a fence on the way? The line is made a little longer at both ends, so a way never ends right on top of a fence. */
  fenced(ax, az, bx, bz, small) { const L = far(ax, az, bx, bz) || 1, ex = (bx - ax) / L * .6, ez = (bz - az) / L * .6; ax -= ex; az -= ez; bx += ex; bz += ez; for (const w of WALLS) if (w.on && !(small && w.small)) { if (Math.min(w.x1, w.x2) > Math.max(ax, bx) + 1 || Math.max(w.x1, w.x2) < Math.min(ax, bx) - 1 || Math.min(w.z1, w.z2) > Math.max(az, bz) + 1 || Math.max(w.z1, w.z2) < Math.min(az, bz) - 1) continue; if (crossing(ax, az, bx, bz, w)) return true; } return false; },
};

/* Walks along a found path, one point after another. next() gives the spot to head for right now. */
class Route {
  constructor(pts) { this.pts = pts || []; this.i = 1; }
  next(p, reach = 1.6) { while (this.i < this.pts.length - 1 && far(p.x, p.z, this.pts[this.i][0], this.pts[this.i][1]) < (this.pts[this.i][2] ? .8 : reach)) this.i++; const q = this.pts[Math.min(this.i, this.pts.length - 1)]; return q ? { x: q[0], z: q[1] } : { x: p.x, z: p.z }; }
  left(p) { let d = 0, x = p.x, z = p.z; for (let i = this.i; i < this.pts.length; i++) { d += far(x, z, this.pts[i][0], this.pts[i][1]); x = this.pts[i][0]; z = this.pts[i][1]; } return d; }
}
