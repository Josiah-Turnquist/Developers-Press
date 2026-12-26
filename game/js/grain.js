'use strict';
/* Surface patterns, drawn by code once: creases in cloth, weave, leather, bark, wood, rock and snow.
   Each is a square tile that repeats. Red and green hold the slope, blue the height, alpha a second pattern used for color. */

/* Soft noise that repeats, so tiles fit together. n and m: how many bumps across and up one tile. */
function tileNoise(n, seed, m = n) {
  const r = makeRandom(seed), g = new Float32Array(n * m); for (let i = 0; i < g.length; i++) g[i] = r();
  return (u, v) => { const x = (u - Math.floor(u)) * n, y = (v - Math.floor(v)) * m, i = Math.min(n - 1, x | 0), j = Math.min(m - 1, y | 0), i1 = i + 1 === n ? 0 : i + 1, j1 = j + 1 === m ? 0 : j + 1; let a = x - i, b = y - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const p = g[j * n + i], q = g[j * n + i1], s = g[j1 * n + i], t = g[j1 * n + i1]; return (p + (q - p) * a) * (1 - b) + (s + (t - s) * a) * b; };
}
const crest = x => 1 - Math.abs(x * 2 - 1);
/* height(u, v) and tone(u, v) run from 0 to 1. steep: the slope that fills the scale. */
function reliefTile(name, size, height, tone, steep) {
  return shapeOnce('tile-' + name, () => {
    const H = new Float32Array(size * size), D = new Uint8Array(size * size * 4); for (let j = 0, q = 0; j < size; j++) for (let i = 0; i < size; i++, q++) H[q] = height((i + .5) / size, (j + .5) / size);
    for (let j = 0, q = 0; j < size; j++) for (let i = 0; i < size; i++, q++) {
      const l = H[j * size + (i ? i - 1 : size - 1)], r = H[j * size + (i + 1 === size ? 0 : i + 1)], d = H[(j ? j - 1 : size - 1) * size + i], u = H[(j + 1 === size ? 0 : j + 1) * size + i];
      D[q * 4] = clamp(.5 + (r - l) * size * .25 / steep) * 255; D[q * 4 + 1] = clamp(.5 + (u - d) * size * .25 / steep) * 255; D[q * 4 + 2] = clamp(H[q]) * 255; D[q * 4 + 3] = clamp(tone((i + .5) / size, (j + .5) / size, H[q])) * 255;
    }
    const t = new THREE.DataTexture(D, size, size); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
  });
}

const TILES = {
  /* Creased cloth: long folds that fade in and out, with smaller ones between. */
  folds() {
    const w1 = tileNoise(4, 1), w2 = tileNoise(4, 2), a = tileNoise(5, 3), b = tileNoise(11, 4), c = tileNoise(24, 5), d = tileNoise(70, 6), m = tileNoise(3, 7), m2 = tileNoise(7, 8), e = tileNoise(6, 9), f = tileNoise(15, 10), g = tileNoise(40, 12);
    return reliefTile('folds', 512, (u, v) => { const x = u + (w1(u, v) - .5) * .16, y = v + (w2(u, v) - .5) * .16, k = smooth(.25, .65, m(u, v)), k2 = smooth(.30, .75, m2(u, v)); return .10 + .46 * Math.pow(crest(a(x, y)), 2.6) * (.35 + .65 * k) + .27 * Math.pow(crest(b(x + .02 * w2(u, v), y)), 2.8) * (.25 + .75 * k2) + .10 * Math.pow(crest(c(x, y)), 2) * (.3 + .7 * k) + .05 * d(u, v); }, (u, v) => .42 * e(u, v) + .33 * f(u, v) + .25 * g(u, v), 7.5);
  },
  /* Threads going over and under each other: 32 across. */
  weave() {
    const n = tileNoise(32, 21), n2 = tileNoise(64, 22), n3 = tileNoise(9, 23);
    return reliefTile('weave', 256, (u, v) => { const x = u * 32, y = v * 32, i = Math.floor(x), j = Math.floor(y), a = Math.sin((x - i) * Math.PI), b = Math.sin((y - j) * Math.PI), over = (i + j) % 2, h = over ? a * (.62 + .38 * b) : b * (.62 + .38 * a); return .15 + .6 * h * (.7 + .5 * n(u, v)) + .12 * n2(u, v); }, (u, v, h) => .35 + .45 * h + .3 * (n(u, v) - .5) + .2 * (n3(u, v) - .5), 60);
  },
  /* Leather: small pebbles split by fine lines. */
  hide() {
    const r = makeRandom(31), N = 22, P = []; for (let i = 0; i < N * N; i++) P.push(.15 + r() * .7, .15 + r() * .7); const n = tileNoise(6, 32), n2 = tileNoise(90, 33), big = tileNoise(5, 34);
    const cell = (u, v) => { const x = u * N, y = v * N, i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9; for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) { const k = (((j + q) % N + N) % N * N + ((i + p) % N + N) % N) * 2, d = Math.hypot(i + p + P[k] - x, j + q + P[k + 1] - y); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return b - a; };
    return reliefTile('hide', 256, (u, v) => { const x = u + (n(u, v) - .5) * .05, y = v + (n(v, u) - .5) * .05; return .2 + .55 * smooth(0, .38, cell(x, y)) + .12 * n2(u, v) + .1 * big(u, v); }, (u, v, h) => .3 + .4 * h + .4 * (big(u, v) - .5) + .15 * (n2(u, v) - .5) + .1, 26);
  },
  /* Pine bark: long upright plates with deep cracks between them. */
  bark() {
    const a = tileNoise(9, 41, 3), b = tileNoise(19, 42, 7), c = tileNoise(40, 43, 22), d = tileNoise(90, 44, 60), w = tileNoise(6, 45, 9), e = tileNoise(5, 46, 4);
    return reliefTile('bark', 256, (u, v) => { const x = u + (w(u, v) - .5) * .07, y = v + (w(v, u) - .5) * .05, k = Math.abs(a(x, y) * 2 - 1), q = Math.abs(b(x, y) * 2 - 1); return .10 + .50 * smooth(.0, .42, k) + .20 * smooth(0, .5, q) + .14 * c(u, v) + .08 * d(u, v); }, (u, v, h) => .22 + .5 * h + .4 * (e(u, v) - .5) + .2 * (d(u, v) - .5), 26);
  },
  /* Sawn or split wood. The grain runs along v. */
  wood() {
    const a = tileNoise(14, 51, 2), b = tileNoise(46, 52, 3), c = tileNoise(120, 53, 9), w = tileNoise(3, 54, 4), e = tileNoise(6, 55, 2), f = tileNoise(120, 56, 80), K = [[.27, .31, .035], [.72, .78, .028]];
    return reliefTile('wood', 256, (u, v) => { let x = u + (w(u, v) - .5) * .05, dark = 0; for (const [p, q, r] of K) { const dx = u - p, dy = (v - q) * .5, d = Math.hypot(dx, dy); x += dx * Math.exp(-((d / r) ** 2)) * -.6; dark = Math.max(dark, 1 - smooth(r * .3, r * .9, d)); } return clamp(.30 + .28 * a(x, v) + .26 * Math.abs(b(x, v) * 2 - 1) + .18 * c(x, v) - .30 * dark * .7); }, (u, v, h) => clamp(.10 + .62 * h + .38 * (e(u, v) - .5) + .12 * f(u, v)), 20);
  },
  /* Broken rock: flat faces, ledges and cracks. */
  rock() {
    const a = tileNoise(4, 61), b = tileNoise(9, 62), c = tileNoise(21, 63), d = tileNoise(52, 64), f = tileNoise(120, 65), w = tileNoise(5, 66), e = tileNoise(6, 67), s = (x, n) => { const q = x * n, i = Math.floor(q); return (i + smooth(.25, .75, q - i)) / n; };
    return reliefTile('rock', 512, (u, v) => { const x = u + (w(u, v) - .5) * .10, y = v + (w(v, u) - .5) * .10; return clamp(.42 * s(a(x, y), 4) + .26 * Math.pow(crest(b(x, y)), 1.4) + .17 * Math.pow(crest(c(x, y)), 1.2) + .10 * d(u, v) + .07 * f(u, v)); }, (u, v, h) => clamp(.25 + .45 * h + .5 * (e(u, v) - .5) + .18 * (f(u, v) - .5)), 9);
  },
  /* Rusted steel: pits, blisters and thin flakes. */
  rust() {
    const a = tileNoise(6, 81), b = tileNoise(14, 82), c = tileNoise(34, 83), d = tileNoise(80, 84), w = tileNoise(7, 85), e = tileNoise(5, 86), f = tileNoise(26, 87);
    return reliefTile('rust', 256, (u, v) => { const x = u + (w(u, v) - .5) * .09, y = v + (w(v, u) - .5) * .09; return clamp(.10 + .40 * a(x, y) + .26 * b(x, y) + .22 * Math.pow(crest(c(x, y)), 1.5) + .12 * d(u, v)); }, (u, v, h) => clamp(.12 + .40 * e(u, v) + .34 * f(u, v) + .30 * h + .16 * (d(u, v) - .5)), 11);
  },
  /* Snow after wind: long soft ripples that break up, and fine grains. */
  drift() {
    const a = tileNoise(3, 71, 9), b = tileNoise(6, 72, 21), c = tileNoise(9, 73), d = tileNoise(128, 74), w = tileNoise(4, 75), m = tileNoise(4, 76), e = tileNoise(30, 77);
    return reliefTile('drift', 512, (u, v) => { const y = v + (w(u, v) - .5) * .16, k = smooth(.30, .72, m(u, v)); return .16 + .30 * a(u, y) + .26 * Math.pow(crest(b(u, y)), 1.6) * k + .14 * c(u, v) + .035 * e(u, v) + .02 * d(u, v); }, (u, v) => d(u, v) * .6 + e(v, u) * .4, 4.2);
  },
  /* An old road: small stones held together by worn tar. The second pattern (alpha) is how pale each bit is. */
  tar() {
    const N = 84, r = makeRandom(95), at = Array.from({ length: N * N }, () => [.5 + (r() - .5) * .62, .5 + (r() - .5) * .62, .40 + r() * .30, r()]), a = tileNoise(7, 91), b = tileNoise(19, 92), c = tileNoise(230, 93), w = tileNoise(52, 94), hit = [0, 0];
    const stone = (u, v) => { const x = (u + (w(u, v) - .5) * .006) * N, y = (v + (w(v, u) - .5) * .006) * N, i = Math.floor(x - .5), j = Math.floor(y - .5); let best = -9, tone = 0; for (let n = 0; n < 2; n++) for (let m = 0; m < 2; m++) { const s = at[((j + n + N) % N) * N + (i + m + N) % N], h = s[2] - Math.hypot(x - i - m - s[0], (y - j - n - s[1]) * (.8 + s[3] * .5)); if (h > best) { best = h; tone = s[3]; } } hit[0] = smooth(-.10, .22, best); hit[1] = tone; return hit; };
    return reliefTile('tar', 512, (u, v) => clamp(.18 + .52 * stone(u, v)[0] + .16 * a(u, v) + .10 * b(u, v) + .10 * c(u, v)), (u, v) => { const s = stone(u, v); return clamp(.16 + s[0] * (.14 + .52 * s[1]) + .22 * a(u, v) * b(v, u) + .18 * (c(u, v) - .3)); }, 34);
  },
  /* Bare earth with small stones in it. The second pattern (alpha) is short grass seen from above. */
  soil() {
    const a = tileNoise(6, 81), b = tileNoise(16, 82), c = tileNoise(44, 83), d = tileNoise(120, 84), t = tileNoise(9, 85), q = tileNoise(38, 86), z = tileNoise(110, 87), r = makeRandom(88), N = 22, at = Array.from({ length: N * N }, () => [r(), r(), .10 + r() * r() * .32, r()]);
    const stone = (u, v) => { const x = u * N, y = v * N, i = Math.floor(x), j = Math.floor(y); let best = 0; for (let m = -1; m <= 1; m++) for (let n = -1; n <= 1; n++) { const s = at[((j + n + N) % N) * N + (i + m + N) % N]; if (s[3] > .42) continue; const e = Math.hypot(x - i - m - s[0], (y - j - n - s[1]) * 1.25) / s[2]; if (e < 1) best = Math.max(best, Math.sqrt(1 - e * e) * s[2] * 1.6); } return best; };
    return reliefTile('soil', 512, (u, v) => clamp(.10 + .24 * a(u, v) + .18 * b(u, v) + .12 * c(u, v) + .06 * d(u, v) + stone(u, v)), (u, v) => clamp(.46 * t(u, v) + .34 * Math.pow(crest(q(u, v)), 1.3) + .30 * z(u, v)), 9);
  },
};
