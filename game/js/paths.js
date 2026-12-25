'use strict';
/* Finds a way on foot from one spot to another, around cliffs, deep water, fences and buildings.
   The valley is split into squares, and the search spreads out from the start until it reaches the goal. */

const W0 = { x1: 0, z1: 0, x2: 0, z2: 0 };
const Paths = {
  CELL: 5, get N() { return Math.ceil(HALF * 2 / this.CELL); }, WAYS: [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]], known: null, forIce: null,
  /* Places where you can get across something you normally could not. small: only the dog fits. */
  links: [], wade: .45, bold: false,      // how deep the water on the way may be, and whether very steep places are fine too
  link(ax, az, bx, bz, on = () => true, small = false) { this.links.push({ ax, az, bx, bz, on, small }); },

  /* Is this line too steep? A step is as long as one of his (.45 m), looked at three times on the way, because a cliff can be very short.
     Beside the line it may not fall away like a cliff either, or he would walk across the face of it. */
  steep(ax, az, bx, bz, small, high) {
    const d = far(ax, az, bx, bz) || 1, n = Math.max(3, Math.ceil(d / .15)), k = d / n / .15, most = (small ? .66 : this.bold ? .6 : .53) * k, side = this.bold ? 9 : small ? 1 : .72, sx = (bz - az) / d * .45, sz = (ax - bx) / d * .45; let h1 = high(ax, az), h2 = h1, h3 = h1;
    for (let i = 1; i <= n; i++) { const x = lerp(ax, bx, i / n), z = lerp(az, bz, i / n), y = high(x, z); if (Math.abs(y - h3) > most) return true; if (i % 4 === 2 && (Math.abs(high(x + sx, z + sz) - y) > side || Math.abs(high(x - sx, z - sz) - y) > side)) return true; h3 = h2; h2 = h1; h1 = y; }
    return false;
  },
  /* Is there a dead car or a big rock on this line? Next to one, he may still walk along it or away from it. */
  blocked(ax, az, bx, bz, room) {
    const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz || 1, n = Math.ceil(Math.sqrt(L) / BIN); let hit = false;
    for (let i = 0; i <= n && !hit; i++) nearBins(lerp(ax, bx, i / (n || 1)), lerp(az, bz, i / (n || 1)), s => { if (hit || s.r < .5) return; const t = clamp(((s.x - ax) * dx + (s.z - az) * dz) / L); if (far(ax + dx * t, az + dz * t, s.x, s.z) < Math.min(s.r + room, far(ax, az, s.x, s.z) - .1, far(bx, bz, s.x, s.z) - .1)) hit = true; });
    return hit;
  },
  /* Is this spot inside a dead car or a big rock? */
  inside(x, z) { let hit = false; nearBins(x, z, s => { if (s.r >= .5 && far(x, z, s.x, s.z) < s.r + .3) hit = true; }); return hit; },
  /* How far from the middle of a fence he has to stay. */
  room(w, small) { return (small ? .26 : .4) + w.r; },
  /* Can someone walk the straight line from a to b? */
  clear(ax, az, bx, bz, small = false) {
    const d = far(ax, az, bx, bz), n = Math.max(1, Math.ceil(d / 1.1)); for (let i = 1; i <= n; i++) if (waterDepth(lerp(ax, bx, i / n), lerp(az, bz, i / n)) > this.wade) return false;
    if (this.steep(ax, az, bx, bz, small, groundY) || this.blocked(ax, az, bx, bz, small ? .3 : .45)) return false;
    for (const w of WALLS) if (w.on && !(small && w.small)) { const m = this.room(w, small) / (d || 1), sx = (bz - az) * m, sz = (ax - bx) * m; for (const k of [0, 1, -1]) if (crossing(ax + sx * k, az + sz * k, bx + sx * k, bz + sz * k, w)) return false; }      // shoulders: leave some room on both sides
    return true;
  },
  /* Gives a list of [x, z] points, or null when there is no way. */
  find(ax, az, bx, bz, small = false) {
    if (far(ax, az, bx, bz) < 40 && this.clear(ax, az, bx, bz, small)) return [[ax, az], [bx, bz]];
    // in or out of a building: always through the door
    const inA = Build.roomAt(ax, az), inB = Build.roomAt(bx, bz), sill = R => [R.door.x - R.door.nx * .7, R.door.z - R.door.nz * .7, 1], step_ = R => [R.door.x + R.door.nx * 1.5, R.door.z + R.door.nz * 1.5, 1];
    if (inA && inA !== inB) { const o = step_(inA), r = this.find(o[0], o[1], bx, bz, small); if (!r) return null; const p = [[ax, az], sill(inA), o, ...r.slice(1)]; p.reached = r.reached === undefined || r.reached; return p; }
    if (inB && inA !== inB) { const o = step_(inB), r = this.find(ax, az, o[0], o[1], small); if (!r) return null; const p = [...r.slice(0, -1), o, sill(inB), [bx, bz]]; p.reached = r.reached === undefined || r.reached; return p; }
    const C = this.CELL, N = this.N, at = v => clamp(Math.floor((v + HALF) / C), 0, N - 1), mid = i => (i + .5) * C - HALF, id = (i, j) => j * N + i;
    const cost = new Float32Array(N * N).fill(1e9), from = new Int32Array(N * N).fill(-1), done = new Uint8Array(N * N), via = new Map(), key = small + '' + iceOn + this.wade + this.bold;
    if (this.forIce !== key) { this.forIce = key; this.known = new Uint8Array(N * N * 8); } if (this.wallCount !== WALLS.length) this.sortWalls();
    const heap = [], push = (c, f) => { let i = heap.length; heap.push([f, c]); while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
    const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { let k = i * 2 + 1; if (k >= heap.length) break; if (k + 1 < heap.length && heap[k + 1][0] < heap[k][0]) k++; if (heap[k][0] >= heap[i][0]) break; [heap[k], heap[i]] = [heap[i], heap[k]]; i = k; } } return top[1]; };
    const links = this.links.filter(l => l.on() && (small || !l.small)), ends = new Map(); for (const l of links) for (const [a, b] of [[[l.ax, l.az], [l.bx, l.bz]], [[l.bx, l.bz], [l.ax, l.az]]]) { const k = id(at(a[0]), at(a[1])); if (!ends.has(k)) ends.set(k, []); ends.get(k).push([a, b]); }
    // start from every square nearby whose middle he can walk straight to, and stop at any square from where he can walk straight to the goal
    const round = (x, z) => { const out = [], ci = at(x), cj = at(z); for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++) if (i >= 0 && j >= 0 && i < N && j < N && !this.inside(mid(i), mid(j)) && this.clear(x, z, mid(i), mid(j), small)) out.push(id(i, j)); return out.length ? out : [id(ci, cj)]; };
    const goals = new Set(round(bx, bz)), starts = round(ax, az); for (const c of starts) { const x = mid(c % N), z = mid((c / N) | 0); cost[c] = far(ax, az, x, z); push(c, cost[c] + far(x, z, bx, bz) * .8); }
    let best = -1, bestD = 1e9, tries = 0, reached = false;
    while (heap.length && tries++ < 30000) {
      const c = pop(); if (done[c]) continue; done[c] = 1; const i = c % N, j = (c / N) | 0, x = mid(i), z = mid(j), away = far(x, z, bx, bz); if (away < bestD) { bestD = away; best = c; } if (goals.has(c)) { best = c; reached = true; break; }
      const reach = (n, nx, nz, extra) => { const t = cost[c] + extra; if (t < cost[n]) { cost[n] = t; from[n] = c; push(n, t + far(nx, nz, bx, bz) * .8); return true; } return false; };
      this.WAYS.forEach(([di, dj], w) => {
        const ni = i + di, nj = j + dj; if (ni < 0 || nj < 0 || ni >= N || nj >= N) return; const n = id(ni, nj); if (done[n]) return; const nx = mid(ni), nz = mid(nj), e = c * 8 + w; let k = this.known[e]; if (Math.abs(nx) > HALF - 31 || Math.abs(nz) > HALF - 31) return;
        if (!k) { k = this.known[e] = this.slopeOk(x, z, nx, nz, small) ? 1 : 2; } if (k === 2 || this.fenced(x, z, nx, nz, small, c, n) || this.blocked(x, z, nx, nz, .35) || (this.inside(nx, nz) && !goals.has(n))) return;
        if (reach(n, nx, nz, far(x, z, nx, nz) * (trailGap(nx, nz) < 3 ? .82 : 1 + woods(nx, nz) * .25))) via.delete(n);
      });
      for (const [a, b] of ends.get(c) || []) { const n = id(at(b[0]), at(b[1])); if (!done[n] && reach(n, b[0], b[1], far(a[0], a[1], b[0], b[1]))) via.set(n, [a, b]); }
    }
    if (best < 0 || (!reached && starts.includes(best))) return null; const out = reached ? [[bx, bz]] : [];
    for (let c = best; c >= 0; c = from[c]) { const v = via.get(c), x = mid(c % N), z = mid((c / N) | 0); if (v) out.push([v[1][0], v[1][1], 1], [v[0][0], v[0][1], 1]); else if (c !== best || !this.inside(x, z)) out.push([x, z]); } out.push([ax, az]); out.reverse();
    // pull the line tight, but keep the ends of bridges and doors
    const tight = [out[0]]; let i = 0; while (i < out.length - 1) { let k = i + 1; if (!(out[i][2] && out[k][2])) for (let q = Math.min(out.length - 1, i + 9); q > i + 1; q--) { if (out.slice(i + 1, q).some(p => p[2])) continue; if (this.clear(out[i][0], out[i][1], out[q][0], out[q][1], small)) { k = q; break; } } tight.push(out[k]); i = k; }
    tight.reached = reached; return tight;
  },
  /* The same, but if there is no easy way: through the river where it is shallow, and then up places so steep that he has to climb. */
  wet(ax, az, bx, bz, small) {
    let first = null; for (const [wade, bold] of iceOn ? [[.45, false], [.45, true]] : [[.45, false], [.62, false], [.62, true]]) { this.wade = wade; this.bold = bold; const w = this.find(ax, az, bx, bz, small); this.wade = .45; this.bold = false; if (w && w.reached !== false) return w; first = first || w; }
    return first;
  },
  /* For a dog who is in the river between cliffs: along the middle of it to the nearest low bank. */
  swim(p, to) {
    if (!this.banks_) { this.banks_ = []; for (let x = -372; x <= 372; x += 4) for (const s of [1, -1]) for (let q = -1; q < 6; q += .5) { const z = riverZ(x) + s * (riverHalf(x) + q), up = landY(x, z) - riverY(x); if (up < .02 || up > .7) continue; if (landY(x, z + s * 5) - riverY(x) < 4.2) this.banks_.push([x, z]); break; } }
    if (Math.abs(p.z - riverZ(p.x)) > riverHalf(p.x) + 3) return null; let best = null, w = 1e9; for (const q of this.banks_) { const c = Math.abs(q[0] - p.x) + .5 * far(q[0], q[1], to.x, to.z); if (c < w) { w = c; best = q; } } if (!best) return null;
    const out = [[p.x, p.z]], n = Math.ceil(Math.abs(best[0] - p.x) / 5); for (let i = 1; i < n; i++) { const x = lerp(p.x, best[0], i / n); out.push([x, riverZ(x)]); } out.push(best); return out;
  },
  slopeOk(ax, az, bx, bz, small) { if (this.steep(ax, az, bx, bz, small, iceOn ? groundY : landY)) return false; if (!iceOn) for (let i = 1; i <= 6; i++) { const x = lerp(ax, bx, i / 6), z = lerp(az, bz, i / 6); if (waterY(x, z) - landY(x, z) > this.wade) return false; } return true; },
  /* Which fences are near each square, so a search does not have to look at every fence in the valley. */
  sortWalls() {
    this.wallCount = WALLS.length; const C = this.CELL, N = this.N, at = v => clamp(Math.floor((v + HALF) / C), 0, N - 1); this.wallsAt = new Map();
    for (const w of WALLS) for (let j = at(Math.min(w.z1, w.z2) - 1.2); j <= at(Math.max(w.z1, w.z2) + 1.2); j++) for (let i = at(Math.min(w.x1, w.x2) - 1.2); i <= at(Math.max(w.x1, w.x2) + 1.2); i++) { const k = j * N + i; if (!this.wallsAt.has(k)) this.wallsAt.set(k, []); this.wallsAt.get(k).push(w); }
  },
  /* Is there a fence between two squares? The line is made a little longer at both ends, so a way never ends right on top of a fence.
     The fence too, because he needs room to get around the end of it. */
  fenced(ax, az, bx, bz, small, a, b) {
    const A = this.wallsAt.get(a), B = this.wallsAt.get(b); if (!A && !B) return false; const L = far(ax, az, bx, bz) || 1, ex = (bx - ax) / L * .6, ez = (bz - az) / L * .6; ax -= ex; az -= ez; bx += ex; bz += ez;
    const cut = w => { if (!w.on || (small && w.small)) return false; const wx = w.x2 - w.x1, wz = w.z2 - w.z1, k = this.room(w, small) / (Math.hypot(wx, wz) || 1); W0.x1 = w.x1 - wx * k; W0.z1 = w.z1 - wz * k; W0.x2 = w.x2 + wx * k; W0.z2 = w.z2 + wz * k; return crossing(ax, az, bx, bz, W0); };
    return (!!A && A.some(cut)) || (!!B && B.some(cut));
  },
};

/* Walks along a found path, one point after another. next() gives the spot to head for right now. */
class Route {
  constructor(pts) { this.pts = pts || []; this.i = 1; }
  /* led: he is showing the man the way, so he may only cut a corner where the man can. Without this he goes under the end of a guard rail. */
  next(p, reach = 1.6, led = false) {
    while (this.i < this.pts.length - 1) {
      const [x, z, end] = this.pts[this.i], q = this.pts[this.i + 1], d = far(p.x, p.z, x, z); if (d >= (end ? .8 : reach)) break;
      if (led && d > .6 && !Paths.clear(p.x, p.z, q[0], q[1])) { this.near = this.near || G.time; if (G.time - this.near < 5) break; } this.near = 0; this.i++;
    }
    const q = this.pts[Math.min(this.i, this.pts.length - 1)], o = this.pts[Math.min(this.i, this.pts.length - 1) - 1]; if (!q) return { x: p.x, z: p.z };
    if (q[2] && o && o[2]) { const dx = q[0] - o[0], dz = q[1] - o[1], L = Math.hypot(dx, dz) || 1, t = clamp(((p.x - o[0]) * dx + (p.z - o[1]) * dz) / L / L + 1.5 / L); return { x: o[0] + dx * t, z: o[1] + dz * t }; }      // on a bridge or a log: keep to the middle of it
    return { x: q[0], z: q[1] };
  }
  left(p) { let d = 0, x = p.x, z = p.z; for (let i = this.i; i < this.pts.length; i++) { d += far(x, z, this.pts[i][0], this.pts[i][1]); x = this.pts[i][0]; z = this.pts[i][1]; } return d; }
}
