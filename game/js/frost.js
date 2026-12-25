'use strict';
/* Frost on the glass: feathers of ice that lean in from the edges, thickest in the corners.
   It creeps over the picture when you get cold, and over the photo of whoever is freezing. */

const Frost = {
  make(W, H, seed = 5) {
    const r = makeRandom(seed), M = Math.min(W, H), sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
    // a handful of feathers, drawn once in fine detail and then stamped many times
    const plumes = Array.from({ length: 5 }, () => {
      const L = 300, w = 190, [c, x] = sheet(L, w), bend = (r() - .5) * .9, n = 74; let px = 2, py = w / 2 - bend * 60, d = bend * -.2; x.strokeStyle = '#fff'; x.lineCap = 'round';
      for (let i = 0; i < n; i++) { const s = 1 - i / n, qx = px + Math.cos(d) * L / n * .97, qy = py + Math.sin(d) * L / n * .97; x.globalAlpha = .95; x.lineWidth = .7 + s * 1.5; x.beginPath(); x.moveTo(px, py); x.lineTo(qx, qy); x.stroke(); px = qx; py = qy; d += bend / n;
        for (const side of [-1, 1]) { const l = 74 * Math.pow(s, .85) * (.55 + r() * .6), a = d + side * (.82 + r() * .16), m = Math.max(2, Math.round(l / 4.4)); let bx = px, by = py, e = a; x.globalAlpha = .55 + r() * .4; x.lineWidth = .45 + s * .6; x.beginPath(); x.moveTo(bx, by); const t = []; for (let j = 0; j < m; j++) { e -= side * .012; bx += Math.cos(e) * l / m; by += Math.sin(e) * l / m; x.lineTo(bx, by); t.push([bx, by]); } x.stroke(); x.lineWidth = .4; x.globalAlpha *= .75; x.beginPath(); t.forEach(([u, v], j) => { const q = (1 - j / m) * 8.5 * (.5 + r()); for (const o of [-1, 1]) { x.moveTo(u, v); x.lineTo(u + Math.cos(e + o * .95) * q, v + Math.sin(e + o * .95) * q); } }); x.stroke(); } }
      return c;
    });
    const [c, x] = sheet(W, H), sw = Math.max(8, W >> 2), sh = Math.max(8, H >> 2), [t, y] = sheet(sw, sh), im = y.createImageData(sw, sh);
    for (let j = 0; j < sh; j++) for (let i = 0; i < sw; i++) { const X = i / sw * W, Y = j / sh * H, a = Math.min(X, W - X) / M, b = Math.min(Y, H - Y) / M, n1 = noise(X / M * 9 + 4, Y / M * 9), n2 = noise(X / M * 27, Y / M * 27 + 8), d = Math.min(a, b) + .055 * n1 + .022 * n2, k = a + b + .10 * n1 + .04 * n2, v = smooth(.11, 0, d) * .85 + smooth(.40, .06, k) * .62, o = (j * sw + i) * 4; im.data[o] = 214; im.data[o + 1] = 230; im.data[o + 2] = 240; im.data[o + 3] = clamp(v * (.80 + .3 * n2)) * 205; }
    y.putImageData(im, 0, 0); x.imageSmoothingEnabled = true; x.drawImage(t, 0, 0, W, H);
    const stamp = (a, b, dir, l) => { const p = plumes[Math.floor(r() * 5)], s = M * l * (.45 + r() * .85) / 300; x.save(); x.translate(a, b); x.rotate(dir + (r() - .5) * 1.1); x.scale(s, s * (r() < .5 ? 1 : -1)); x.globalAlpha = .30 + r() * .45; x.drawImage(p, -8, -95); x.restore(); }, gapE = M * .034, deep = u => .13 + .30 * Math.pow(Math.abs(u * 2 - 1), 2.6);
    for (let i = 0; i < W; i += gapE * (.5 + r())) { stamp(i, 0, Math.PI / 2, deep(i / W)); stamp(i, H, -Math.PI / 2, deep(i / W)); } for (let j = 0; j < H; j += gapE * (.5 + r())) { stamp(0, j, 0, deep(j / H)); stamp(W, j, Math.PI, deep(j / H)); }
    return c;
  },
};
