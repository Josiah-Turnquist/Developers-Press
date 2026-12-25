'use strict';
/* Drawn things for the menus: big letters with snow lying on them, dark plates with rough edges,
   snow on top of a page, and the frost that creeps in from the edges when you get cold. */

const Snowy = {
  /* A soft line of numbers, each one mixed with its neighbors. */
  blur(a, r) { if (r < 1) return a; let b = a; for (let k = 0; k < 2; k++) { const o = new Float32Array(b.length); let sum = 0; for (let i = -r; i <= r; i++) sum += b[clamp(i, 0, b.length - 1)]; for (let i = 0; i < b.length; i++) { o[i] = sum / (r * 2 + 1); sum += b[Math.min(b.length - 1, i + r + 1)] - b[Math.max(0, i - r)]; } b = o; } return b; },

  /* Big letters. Measures the text once, then .draw(amount) paints it with that much snow on top (0 to 1).
     dress: snow, grass (spring), leaves (fall) or none. */
  letters(text, { size = 120, color = '#171d21', dress = 'snow', scale = Math.min(2, devicePixelRatio || 1), tight = -.022, seed = 4 } = {}) {
    const k = scale, px = Math.round(size * k), up = Math.round(px * .30), down = Math.round(px * .36), side = Math.round(px * .10), font = `800 ${px}px "National Park", system-ui, sans-serif`, c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), gapX = tight * px;
    x.font = font; const wide = t => { let w = 0; for (const ch of t) w += x.measureText(ch).width + gapX; return w - gapX; }, W = Math.ceil(wide(text) + side * 2), rise = Math.round(px * .72), H = up + rise + down, base = up + rise;
    c.width = W; c.height = H; x.font = font; x.textBaseline = 'alphabetic'; const put = q => { q.font = font; q.textBaseline = 'alphabetic'; let at = side; for (const ch of text) { q.fillText(ch, at, base); at += q.measureText(ch).width + gapX; } };
    x.fillStyle = '#000'; put(x); const A = x.getImageData(0, 0, W, H).data, on = (i, j) => i >= 0 && i < W && j >= 0 && j < H && A[(j * W + i) * 4 + 3] > 127;

    // every edge that faces up (for snow) or down (for icicles), joined into runs from left to right
    const runs = way => { const open = [], all = []; for (let i = 0; i < W; i++) { const ys = []; for (let j = 1; j < H - 1; j++) if (way > 0 ? on(i, j) && !on(i, j - 1) : on(i, j) && !on(i, j + 1)) ys.push(j); for (let q = open.length - 1; q >= 0; q--) { const R = open[q], last = R.y[R.y.length - 1]; let best = -1, d = Math.max(2, 1.5 * k); ys.forEach((y, n) => { if (Math.abs(y - last) <= d) { d = Math.abs(y - last); best = n; } }); if (best < 0) { open.splice(q, 1); all.push(R); } else { R.y.push(ys[best]); ys.splice(best, 1); } } for (const y of ys) open.push({ x: i, y: [y] }); } return all.concat(open).filter(R => R.y.length > px * .035); };
    const tops = runs(1), r = makeRandom(seed * 77 + text.length);
    const caps = tops.map(R => {
      const n = R.y.length, y = this.blur(Float32Array.from(R.y), Math.round(px * .008)), h = new Float32Array(n), thin = smooth(px * .36, px * .20, n), most = lerp(Math.min(px * .085, n * .34), Math.min(px * .062, n * .30), thin), s = r() * 90;
      for (let i = 0; i < n; i++) { const a = Math.max(0, i - 3), b = Math.min(n - 1, i + 3), tilt = Math.abs((y[b] - y[a]) / Math.max(1, b - a)), e = Math.min(i + 1, n - i) / lerp(most * 1.15, n * .5, thin), end = e >= 1 ? 1 : Math.sqrt(Math.max(0, 1 - (1 - e) * (1 - e))); h[i] = most * end * lerp(clamp(1.25 - tilt * .85), 1, thin * .9) * (.86 + .30 * noise(i / px * 6 + s, 2.5) + .13 * noise(i / px * 21 + s, 7.5)) * (1 + .26 * (i / n * 2 - 1)); }
      return { x: R.x, y, h: this.blur(h, Math.round(px * .010)), n, seed: s };
    }).filter(R => R.h.some(v => v > px * .012));
    const lows = dress === 'snow' ? runs(-1).filter(R => R.y.length > px * .10) : [], ice = [];
    for (const R of lows) { let i = Math.round(r() * px * .05); while (i < R.y.length - px * .02) { const a = Math.max(0, i - 4), b = Math.min(R.y.length - 1, i + 4); if (Math.abs(R.y[b] - R.y[a]) < 3.4 && r() < .55) ice.push({ x: R.x + i, y: R.y[i] - 1, l: px * (.03 + r() * r() * .16), w: px * (.0055 + r() * .0085) }); i += Math.round(px * (.018 + r() * .05)); } }
    const specks = []; if (dress === 'snow') for (let q = 0; q < W * 7; q++) { const i = Math.floor(r() * W), j = Math.floor(up + r() * rise); if (!on(i, j)) continue; let d = 0; while (d < px * .10 && on(i - d, j)) d += 1 + (d >> 2); const low = part(.45, 1, (j - up) / rise), v = noise(i / px * 9, j / px * 9 + 40); if (r() < Math.pow(1 - d / (px * .10), 2.6) * (.55 + v) + low * low * .10) specks.push([i, j, (.22 + r() * r() * .85) * k * size / 130, .16 + r() * .55]); }
    // chips along the edges, so the letters look cut by hand
    const chips = []; for (let q = 0; q < W * 40 && chips.length < W * .9; q++) { const i = Math.floor(r() * W), j = Math.floor(up * .9 + r() * (rise + down * .5)); if (on(i, j) && (!on(i - 1, j) || !on(i + 1, j) || !on(i, j + 1) || !on(i, j - 1)) && noise(i / px * 16, j / px * 16 + 9) > -.05) chips.push([i, j, px * (.0020 + r() * r() * .0062)]); }
    const cover = document.createElement('canvas'); cover.width = W; cover.height = H; const q = cover.getContext('2d');
    const cap = (g, R, a, dy, grow) => { if (a <= 0) return; const lip = px * .010 * a; g.beginPath(); g.moveTo(R.x - lip, R.y[0] + lip * 1.4 + dy); for (let i = 0; i < R.n; i++) g.lineTo(R.x + i, R.y[i] - R.h[i] * a * grow + dy); g.lineTo(R.x + R.n + lip, R.y[R.n - 1] + lip * 1.4 + dy); for (let i = R.n - 1; i >= 0; i--) g.lineTo(R.x + i, R.y[i] + Math.min(R.h[i] * a * (.20 + .26 * Math.max(0, noise(i / px * 13 + R.seed, 11.5))), px * .05) + dy); g.closePath(); g.fill(); };

    c.className = 'letters'; c.style.width = W / k + 'px'; c.style.height = H / k + 'px'; c.style.margin = `${-up / k}px 0 ${(/[gjpqy,]/.test(text) ? px * .20 - down : -down) / k}px ${-side / k}px`; c.setAttribute('aria-hidden', 'true');
    c.draw = (amount = 1) => {
      x.clearRect(0, 0, W, H); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; const g = x.createLinearGradient(0, up, 0, base); if (Array.isArray(color)) color.forEach((h, i) => g.addColorStop(i / (color.length - 1), h)); x.fillStyle = Array.isArray(color) ? g : color; put(x); x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; for (const [i, j, s] of chips) { x.beginPath(); x.arc(i, j, s, 0, TAU); x.fill(); } x.globalCompositeOperation = 'source-over';
      if (dress === 'none' || amount <= 0) return c;
      if (dress === 'snow') {
        // a shadow right under the snow, and snow the wind has pressed onto the letters
        x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(4,8,12,.42)'; for (const R of caps) cap(x, R, amount, px * .020, .4);
        x.fillStyle = '#e9f0f5'; for (const [i, j, s, a] of specks) { x.globalAlpha = a * amount; x.beginPath(); x.arc(i, j, s, 0, TAU); x.fill(); } x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
        for (const I of ice) { const l = I.l * part(.35, 1, amount); if (l < 1) continue; const t = x.createLinearGradient(I.x - I.w, 0, I.x + I.w, 0); t.addColorStop(0, 'rgba(244,250,255,.95)'); t.addColorStop(.45, 'rgba(178,205,222,.85)'); t.addColorStop(1, 'rgba(120,152,174,.8)'); x.fillStyle = t; x.beginPath(); x.moveTo(I.x - I.w, I.y); x.quadraticCurveTo(I.x - I.w * .5, I.y + l * .5, I.x, I.y + l); x.quadraticCurveTo(I.x + I.w * .5, I.y + l * .5, I.x + I.w, I.y); x.fill(); }
        // the snow itself: a cool body, then the lit part on top of it
        q.clearRect(0, 0, W, H); q.globalCompositeOperation = 'source-over'; q.fillStyle = '#b4c6d3'; for (const R of caps) cap(q, R, amount, 0, 1); q.globalCompositeOperation = 'source-atop'; q.fillStyle = '#dbe6ed'; for (const R of caps) cap(q, R, amount, -px * .014 * amount, 1); q.fillStyle = '#fbfdfe'; for (const R of caps) cap(q, R, amount, -px * .030 * amount, 1.06); x.drawImage(cover, 0, 0);
      }
      const z = makeRandom(seed + 3);
      if (dress === 'grass') { const n = Math.round(W / k / size * 120); for (let i = 0; i < n * amount; i++) { const gx = side * .5 + z() * (W - side), t = z(), l = px * (.07 + t * t * .23), b = (z() - .45) * l * .7, w = px * (.005 + z() * .006), y0 = base + px * (.02 + z() * .07), hue = z(); x.fillStyle = hue < .3 ? '#47592f' : hue < .7 ? '#6b8038' : '#93a548'; x.beginPath(); x.moveTo(gx - w, y0); x.quadraticCurveTo(gx + b * .2 - w, y0 - l * .6, gx + b, y0 - l); x.quadraticCurveTo(gx + b * .2 + w, y0 - l * .5, gx + w, y0); x.fill(); if (z() < .07) { x.fillStyle = z() < .5 ? '#f3f5ee' : '#e9c64a'; for (let p = 0; p < 5; p++) { const a = p / 5 * TAU; x.beginPath(); x.arc(gx + b + Math.cos(a) * px * .013, y0 - l + Math.sin(a) * px * .013, px * .0095, 0, TAU); x.fill(); } x.fillStyle = '#b8792a'; x.beginPath(); x.arc(gx + b, y0 - l, px * .008, 0, TAU); x.fill(); } } }
      if (dress === 'leaves') { const leaf = (lx, ly, s, a, h) => { x.save(); x.translate(lx, ly); x.rotate(a); x.scale(s, s * (.45 + z() * .5)); x.fillStyle = h; x.beginPath(); x.moveTo(0, 1.02); x.bezierCurveTo(-1.15, .62, -1.05, -.45, 0, -1.05); x.bezierCurveTo(1.05, -.45, 1.15, .62, 0, 1.02); x.fill(); x.strokeStyle = 'rgba(70,40,8,.5)'; x.lineWidth = .10; x.beginPath(); x.moveTo(0, 1.6); x.lineTo(0, -.7); x.stroke(); x.restore(); }, C = ['#e0a531', '#c98622', '#edc255', '#b5661d', '#d99527']; for (const R of caps) for (let i = z() * px * .10; i < R.n; i += px * (.08 + z() * .22)) { if (z() > .72 * amount || R.h[Math.floor(i)] < px * .012) continue; leaf(R.x + i, R.y[Math.floor(i)] - px * .014, px * (.040 + z() * .018), z() * TAU, C[Math.floor(z() * 5)]); } const n = Math.round(W / k / size * 7 * amount); for (let i = 0; i < n; i++) leaf(side + z() * (W - side * 2), base + px * (.02 + z() * .14), px * (.042 + z() * .020), z() * TAU, C[Math.floor(z() * 5)]); }
      return c;
    };
    return c.draw(1);
  },

  /* A rough outline, like something cut by hand. Works for any size and any color. wide, tall: how many points a side has. */
  rough(wide, tall, deep, seed = 3) {
    const r = makeRandom(seed), P = [], bump = () => (r() < .16 ? .55 + r() * .45 : r() * .42) * deep, f = v => v.toFixed(2), E = v => `calc(100% - ${f(v)}px)`, side = (n, put) => { const at = []; let t = 0; for (let i = 0; i <= n; i++) at.push(t += .35 + r()); for (let i = 0; i < n; i++) put(at[i] / t * 100, bump()); };
    // four corners with a bit broken off, and a wandering line between them
    const C = () => deep * (.35 + r() * .5); P.push(`${f(C())}px ${f(C())}px`); side(wide, (u, d) => P.push(`${f(u)}% ${f(d)}px`)); P.push(`${E(C())} ${f(C())}px`); side(tall, (u, d) => P.push(`${E(d)} ${f(u)}%`)); P.push(`${E(C())} ${E(C())}`); side(wide, (u, d) => P.push(`${f(100 - u)}% ${E(d)}`)); P.push(`${f(C())}px ${E(C())}`); side(tall, (u, d) => P.push(`${f(d)}px ${f(100 - u)}%`)); return `polygon(${P.join(',')})`;
  },

  /* Snow along the top edge of a page, as wide as the page. */
  ledge(wide, seed = 1) {
    const k = Math.min(2, devicePixelRatio || 1), H = 46, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = Math.max(8, wide * k); c.height = H * k; c.style.width = wide + 'px'; c.style.height = H + 'px'; c.className = 'ledge'; c.setAttribute('aria-hidden', 'true'); x.scale(k, k);
    const y0 = 22, hump = i => { const e = Math.min(i - 3, wide - 3 - i) / 15, end = e >= 1 ? 1 : Math.sqrt(Math.max(0, 1 - (1 - e) * (1 - e))); return Math.max(0, end) * (10.5 + 5.5 * noise(i / 88 + seed * 9, 1.5) + 2 * noise(i / 27 + seed * 9, 5.5)); }, under = i => Math.max(0, 2.6 + 4.6 * Math.max(-.4, noise(i / 34 + seed * 5, 9.5)));
    const cap = (dy, grow) => { x.beginPath(); x.moveTo(3, y0 + dy); for (let i = 3; i <= wide - 3; i += 2) x.lineTo(i, y0 - hump(i) * grow + dy); for (let i = wide - 3; i >= 3; i -= 2) x.lineTo(i, y0 + under(i) + dy); x.closePath(); x.fill(); };
    const r = makeRandom(seed + 40); for (let i = 26 + r() * 40; i < wide - 26; i += 14 + r() * r() * 150) { const l = 5 + r() * 15, w = 1.1 + r() * 1.2, y = y0 + under(i) - 1.5, g = x.createLinearGradient(i - w, 0, i + w, 0); g.addColorStop(0, 'rgba(240,248,253,.95)'); g.addColorStop(1, 'rgba(132,166,188,.75)'); x.fillStyle = g; x.beginPath(); x.moveTo(i - w, y); x.quadraticCurveTo(i - w * .4, y + l * .6, i, y + l); x.quadraticCurveTo(i + w * .4, y + l * .6, i + w, y); x.fill(); }
    x.fillStyle = '#adc0ce'; cap(0, 1); x.globalCompositeOperation = 'source-atop'; x.fillStyle = '#d9e4ec'; cap(-2.4, 1); x.fillStyle = '#fafcfe'; cap(-4.8, 1.06); return c;
  },

  /* Frost: feathers of ice that lean in from the edges, thickest in the corners. */
  frost(W, H, seed = 5) {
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

  /* Make the rough outlines once and hand them to the page's styles. */
  ready() { const s = document.documentElement.style; s.setProperty('--cut', this.rough(46, 22, 5)); s.setProperty('--cut-small', this.rough(22, 7, 3.6, 8)); s.setProperty('--cut-row', this.rough(30, 6, 4.4, 12)); s.setProperty('--cut-tall', this.rough(16, 46, 7, 21)); },
};
