'use strict';
/* Pictures of needles, twigs, leaves and grass, drawn by code once and then cut out and used all over the valley.
   Red = how light, green = leaves (or wood, on a pine), blue = where snow sits, alpha = needles, twigs or blades. */

class Brush {
  constructor(w, h, seed) { this.w = w; this.h = h; this.r = makeRandom(seed); this.on = {}; for (const k of ['light', 'green', 'snow', 'cover']) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = k === 'light' ? '#6a6a6a' : '#000'; x.fillRect(0, 0, w, h); x.lineCap = x.lineJoin = 'round'; this.on[k] = x; } }
  /* A curved stroke that gets thinner. light: 0..1 at the start and the end. into: which layers it covers. */
  stroke(pts, w0, w1, l0, l1, into) {
    const n = pts.length - 1, g = v => { const q = Math.round(clamp(v) * 255); return `rgb(${q},${q},${q})`; };
    for (let i = 0; i < n; i++) { const t = (i + .5) / n, w = lerp(w0, w1, t); for (const k in into) { const x = this.on[k]; x.strokeStyle = g(into[k]); x.lineWidth = w; x.beginPath(); x.moveTo(pts[i][0], pts[i][1]); x.lineTo(pts[i + 1][0], pts[i + 1][1]); x.stroke(); } const x = this.on.light; x.strokeStyle = g(lerp(l0, l1, t)); x.lineWidth = w + 1.5; x.beginPath(); x.moveTo(pts[i][0], pts[i][1]); x.lineTo(pts[i + 1][0], pts[i + 1][1]); x.stroke(); }
  }
  /* A soft blob of snow. */
  pad(x, y, rx, ry, turn, power) { const c = this.on.snow; c.save(); c.globalCompositeOperation = 'lighten'; c.translate(x, y); c.rotate(turn); c.scale(rx, ry); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1), q = Math.round(clamp(power) * 255); g.addColorStop(0, `rgb(${q},${q},${q})`); g.addColorStop(.62, `rgb(${q * .8 | 0},${q * .8 | 0},${q * .8 | 0})`); g.addColorStop(1, 'rgb(0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore(); }
  leaf(x, y, r, turn, light, long = 1.15, hold = 1) { const g = v => { const q = Math.round(clamp(v) * 255); return `rgb(${q},${q},${q})`; }; for (const k of ['green', 'light']) { const c = this.on[k]; c.save(); c.translate(x, y); c.rotate(turn); c.scale(1, long); c.fillStyle = g(k === 'green' ? hold : light); c.beginPath(); c.moveTo(0, -r * 1.15); c.quadraticCurveTo(r * 1.15, -r * .55, r * .8, r * .35); c.quadraticCurveTo(r * .4, r, 0, r); c.quadraticCurveTo(-r * .4, r, -r * .8, r * .35); c.quadraticCurveTo(-r * 1.15, -r * .55, 0, -r * 1.15); c.fill(); if (k === 'light') { c.strokeStyle = g(light + .13); c.lineWidth = Math.max(1, r * .12); c.beginPath(); c.moveTo(0, -r * .9); c.lineTo(0, r * 1.1); c.stroke(); } c.restore(); } }
  /* Put the four layers together. Smaller copies for far away keep as much cover as the big one, so trees do not get thin with distance. */
  done() {
    const { w, h } = this, L = {}; for (const k in this.on) L[k] = this.on[k].getImageData(0, 0, w, h).data; const D = new Uint8Array(w * h * 4); for (let i = 0; i < D.length; i += 4) { D[i] = L.light[i]; D[i + 1] = L.green[i]; D[i + 2] = L.snow[i]; D[i + 3] = L.cover[i]; }
    const share = (d, c) => { let n = 0; for (let i = c; i < d.length; i += 4) if (d[i] > 127) n++; return n * 4 / d.length; }, want = [0, share(D, 1), share(D, 2), share(D, 3)], maps = [{ data: D, width: w, height: h }]; let a = D, aw = w, ah = h;
    while (aw > 1 || ah > 1) {
      const bw = Math.max(1, aw >> 1), bh = Math.max(1, ah >> 1), b = new Uint8Array(bw * bh * 4), sx = aw > 1 ? 1 : 0, sy = ah > 1 ? 1 : 0;
      for (let j = 0, o = 0; j < bh; j++) for (let i = 0; i < bw; i++) { const p = (j * (sy + 1) * aw + i * (sx + 1)) * 4, q = p + sx * 4, u = p + sy * aw * 4, v = u + sx * 4; for (let c = 0; c < 4; c++) b[o++] = (a[p + c] + a[q + c] + a[u + c] + a[v + c]) >> 2; }
      a = b; aw = bw; ah = bh; const out = new Uint8Array(b);
      if (bw * bh > 16) for (let c = 1; c < 4; c++) { if (!want[c]) continue; const tall = new Uint32Array(256); for (let i = c; i < b.length; i += 4) tall[b[i]]++; let v = 255, n = 0; while (v > 12 && n * 4 / b.length < want[c]) n += tall[v--]; const m = Math.min(6, 128 / (v + 1)); for (let i = c; i < b.length; i += 4) out[i] = Math.min(255, b[i] * m); }
      maps.push({ data: out, width: bw, height: bh });
    }
    const t = new THREE.DataTexture(D, w, h); t.mipmaps = maps; t.generateMipmaps = false; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t;
  }
}
/* Points along a bent line: start, direction, length, and how much it turns on the way. */
function bendLine(x, y, a, len, turn, n = 6) { const p = [[x, y]]; for (let i = 0; i < n; i++) { a += turn / n; x += Math.cos(a) * len / n; y += Math.sin(a) * len / n; p.push([x, y]); } return p; }

const PICS = {
  /* Two halves of a pine branch, one above the other. The stem runs along the lower edge of each half, from the trunk (left) to the tip (right). */
  needles: () => shapeOnce('pic-needles', () => {
    const W = 512, H = 512, k = new Brush(W, H, 77), r = k.r;
    for (let half = 0; half < 2; half++) {
      const y0 = half * 256 + 3, prickly = (pts, long, dark) => {
        const n = pts.length - 1; for (let i = 0; i < n; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], a = Math.atan2(by - ay, bx - ax), l = Math.hypot(bx - ax, by - ay), m = Math.max(2, Math.round(l / 2.5)); for (let j = 0; j < m; j++) for (const s of [-1, 1]) { const t = (j + r()) / m, x = lerp(ax, bx, t), y = lerp(ay, by, t), u = (i + t) / n, q = a + s * lerp(1.0, .42, u) * (.75 + r() * .5), L = long * (.65 + r() * .5) * lerp(1, .8, u); if (y < y0 - 2) continue; k.stroke(bendLine(x, y, q, L, -s * .25, 2), 2.7, 1.3, dark + u * .2 + r() * .14, dark + .2 + u * .3 + r() * .2, { cover: 1, green: 0 }); } }
      };
      const twig = (x, y, a, len, deep) => {
        const pts = bendLine(x, y, a, len, (r() - .62) * .45, 7); prickly(pts, deep ? 13 : 17, .20 + r() * .08); k.stroke(pts, deep ? 2.2 : 3.4, 1, .42, .5, { cover: 1, green: 1 });
        if (!deep) { const n = Math.floor(len / 30); for (let i = 1; i <= n; i++) { const p = pts[Math.min(6, Math.round(i / (n + 1) * 7))], s = i % 2 ? 1 : -1; twig(p[0], p[1], a + s * (.55 + r() * .3), len * (.40 - i / n * .16) * (.8 + r() * .4), 1); } }
        const m = Math.max(2, Math.round(len / 19)); for (let i = 0; i < m; i++) { const u = (i + .3 + r() * .5) / m, p = pts[Math.min(6, Math.floor(u * 7))], f = lerp(1, .5, u) * (deep ? .7 : 1); k.pad(p[0] + (r() - .5) * 6, p[1] + (r() - .5) * 6, (22 + r() * 12) * f, (14 + r() * 8) * f, a, (.66 + r() * .34) * lerp(1, .62, u)); }
      };
      const n = 15; for (let i = 0; i < n; i++) { const u = (i + .2 + r() * .5) / n, x = 6 + u * 470, wide = Math.pow(1 - u, .72) * (.42 + .58 * smooth(0, .2, u)) * 1.06, len = clamp(276 * wide * (.80 + r() * .34) * (i % 3 === half ? .74 : 1), 20, 250); twig(x, y0, lerp(1.12, .62, u) + (r() - .5) * .16, len, 0); }
      const stem = bendLine(0, y0, 0, 486, 0, 12); prickly(stem, 17, .22); k.stroke(stem, 7, 2, .38, .48, { cover: 1, green: 1 }); prickly(bendLine(440, y0, .1, 62, 0, 4), 16, .4);
      for (let i = 0; i < 26; i++) { const u = i / 26; k.pad(8 + u * 470, y0 + 2 + r() * 6, 24 + r() * 10, lerp(24, 9, u) + r() * 7, 0, .85 + r() * .15); }
    }
    return k.done();
  }),
  /* Bare twigs with leaves on them. Two for trees on the left, two for bushes on the right. How green a leaf is drawn here says how long it hangs on: the pale ones drop first when the year gets late. */
  twigs: () => shapeOnce('pic-twigs', () => {
    const k = new Brush(1024, 1024, 41), r = k.r; for (const c of Object.values(k.on)) c.scale(2, 2);      // drawn twice as fine as the numbers below say
    for (let q = 0; q < 4; q++) {
      const cx = q % 2 * 256 + 128, cy = (q >> 1) * 256, bush = q % 2, x0 = cx - 122, x1 = cx + 122, y1 = cy + 250;
      const grow = (x, y, a, len, w, deep) => {
        if (x < x0 + 14 || x > x1 - 14 || y > y1 - 12) return; const pts = bendLine(x, y, a + (cx - x) * -.0022 * Math.sin(a), len, (r() - .5) * .7, 5); for (const p of pts) { p[0] = clamp(p[0], x0, x1); p[1] = clamp(p[1], cy + 2, y1); } k.stroke(pts, w, w * .62, .30 + r() * .12, .45 + r() * .2, { cover: 1 });
        for (let i = 1; i < 6; i++) if (r() < (deep > 1 ? .8 : .5)) k.pad(pts[i][0], pts[i][1] + w * .35, len * .12, w * .7 + 1.3, a, .5 + r() * .5);
        const many = bush ? 3 + (r() < .5) : 2 + (r() < .6); if (deep > 0) for (let i = 0; i < many; i++) { const u = i === 0 ? 1 : .45 + r() * .5, p = pts[Math.round(u * 5)]; grow(p[0], p[1], a + (i === 0 ? (r() - .5) * .3 : (i % 2 ? 1 : -1) * (.35 + r() * .5)) + (Math.PI / 2 - a) * .12, len * (.60 + r() * .22), Math.max(1.4, w * .60), deep - 1); }
        if (deep < 2) for (let i = 0; i < (bush ? 4 : 9); i++) { const p = pts[1 + Math.floor(r() * 5)], s = bush ? 2.3 + r() * 2.2 : 2.5 + r() * 1.9, w = bush ? 9 : 10; k.leaf(clamp(p[0] + (r() + r() - 1) * w * 1.5, x0 + s, x1 - s), clamp(p[1] + (r() + r() - 1) * w * 1.5, cy + s + 2, y1 - s), s, r() * TAU, .22 + r() * .66, bush ? 1.8 : 1.1, .56 + r() * .44); }
      };
      if (bush) for (let i = 0; i < 5; i++) grow(cx + (i - 2) * 9, cy + 1, Math.PI / 2 + (2 - i) * .30 + (r() - .5) * .15, 78 + r() * 14, 5, 3); else for (let i = 0; i < 3; i++) grow(cx, cy + 1, Math.PI / 2 + (i - 1) * .40, 74 - (i % 2 ? 0 : 6), 6, 4);
    }
    return k.done();
  }),
  /* Grass, four kinds side by side: two for a green meadow, a dry one with seed heads, and a few stalks that stick out of the snow. */
  grass: () => shapeOnce('pic-grass', () => {
    const W = 1024, H = 256, k = new Brush(W, H, 19), r = k.r;
    for (let q = 0; q < 4; q++) {
      const x0 = q * 256, many = [84, 74, 46, 13][q];
      for (let i = 0; i < many; i++) {
        const u = (i * .618 + r() * .3) % 1, x = x0 + lerp(26, 230, u), edge = 1 - Math.pow(Math.abs(u - .5) * 2, 2.2), tall = (q > 1 ? .52 + r() * .44 : .30 + Math.pow(r(), 1.3) * .66) * (.55 + .45 * edge) * 246, lean = (r() - .5) * .34 + (u - .5) * .42, bent = (r() - .5) * (q > 1 ? 1.1 : 1.5) + lean, pts = bendLine(x, 0, Math.PI / 2 - lean, tall, -bent * .55, 8).map(([X, Y]) => [clamp(X, x0 + 5, x0 + 250), Math.min(Y, 251)]), t = r();
        k.stroke(pts, q > 1 ? 3.6 : 6.2, q > 1 ? 1.7 : 1.5, .14 + t * .12, .55 + t * .35, { cover: 1 });
        if (q > 1 && r() < .7 || q === 1 && r() < .16) { const [ax, ay] = pts[7], [bx, by] = pts[8], a = Math.atan2(by - ay, bx - ax); for (let j = 0; j < 10; j++) { const s = j / 10, L = 30 + 12 * t, px = bx - Math.cos(a) * s * L, py = by - Math.sin(a) * s * L; for (const w of [-1, 1]) k.stroke(bendLine(px, py, a + w * .38, 4 + 4.5 * Math.sin(s * Math.PI), 0, 1), 1.9, 1, .5 + r() * .3, .8 + r() * .2, { cover: 1, green: .8 }); } }
        else if (q > 1 && r() < .55) { const p = pts[3 + Math.floor(r() * 3)]; k.stroke(bendLine(p[0], p[1], Math.PI / 2 + (r() < .5 ? 1 : -1) * (.7 + r() * .5), 34 + r() * 30, (r() - .5) * 1.8, 4).map(([X, Y]) => [clamp(X, x0 + 5, x0 + 250), clamp(Y, 0, 251)]), 2.8, 1.3, .4, .8, { cover: 1 }); }
      }
    }
    return k.done();
  }),
};
