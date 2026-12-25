'use strict';
/* Surface patterns, drawn by code once: creases in cloth, weave, leather, bark, planks, rock and snow.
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
};
