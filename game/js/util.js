'use strict';
/* Small helpers for math and randomness. Every other file uses these. */

const TAU = Math.PI * 2;
const V3 = THREE.Vector3;

/* The one place that holds what is going on right now. */
const G = { scene: null, camera: null, renderer: null, time: 0, grassAt: { value: new THREE.Vector2() }, detail: null };

/* How much to draw. The game picks one by itself and changes it if the machine struggles. */
const DETAIL = {
  low: { name: 'low', pixels: .8, trees: 48, grass: 3600, grassSpan: 34, shadow: 1024, shadowSpan: 24, close: 0, closeMap: 0, fur: .4, samples: 2, corner: 0, glow: 4, rays: false, blur: false },
  medium: { name: 'medium', pixels: 1.25, trees: 80, grass: 10000, grassSpan: 46, shadow: 2048, shadowSpan: 32, close: 4.5, closeMap: 1024, fur: .75, samples: 4, corner: 8, glow: 5, rays: true, blur: true },
  high: { name: 'high', pixels: 2, trees: 115, grass: 19600, grassSpan: 56, shadow: 2048, shadowSpan: 38, close: 5.5, closeMap: 2048, fur: 1, samples: 4, corner: 12, glow: 6, rays: true, blur: true },
};

const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const lerp = (a, b, t) => a + (b - a) * t;
const part = (a, b, x) => clamp((x - a) / (b - a));                     // how far x is from a to b, 0..1
const smooth = (a, b, x) => { const t = part(a, b, x); return t * t * (3 - 2 * t); };
const ease = (rate, dt) => 1 - Math.exp(-rate * dt);                    // blend amount that feels the same at any frame rate
const step = (x, goal, by) => (x < goal ? Math.min(goal, x + by) : Math.max(goal, x - by));
const far = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
const gap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const headingTo = (ax, az, bx, bz) => Math.atan2(bx - ax, bz - az);     // angle where 0 faces +z

function turnGap(from, to) {
  let d = (to - from) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
}

/* A repeatable random number maker, so the valley is the same every time. */
function makeRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
const pick = list => list[Math.floor(Math.random() * list.length)];

/* Soft bumpy noise, about -1..1. Used for hills, coats and clouds. */
const noise = (() => {
  const r = makeRandom(77), p = new Uint8Array(512), g = [];
  const order = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  for (let i = 0; i < 512; i++) p[i] = order[i & 255];
  for (let i = 0; i < 16; i++) g.push([Math.cos(i / 16 * TAU), Math.sin(i / 16 * TAU)]);
  const dot = (h, x, y) => { const v = g[h & 15]; return v[0] * x + v[1] * y; };
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10), v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
    const X = xi & 255, Y = yi & 255;
    const a = dot(p[p[X] + Y], xf, yf), b = dot(p[p[X + 1] + Y], xf - 1, yf);
    const c = dot(p[p[X] + Y + 1], xf, yf - 1), d = dot(p[p[X + 1] + Y + 1], xf - 1, yf - 1);
    return (a + (b - a) * u + (c + (d - c) * u - a - (b - a) * u) * v) * 1.5;
  };
})();
function layered(x, y, layers) {
  let sum = 0, amp = 1, total = 0;
  for (let i = 0; i < layers; i++) { sum += noise(x, y) * amp; total += amp; amp *= .5; x = x * 2.03 + 11.7; y = y * 2.03 - 5.3; }
  return sum / total;
}

/* Distance from a point to a line made of several points. Also says how far along (0..1). */
function alongLine(x, z, pts) {
  let best = 1e9, at = 0, side = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1];
    const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1;
    const t = clamp(((x - ax) * dx + (z - az) * dz) / l2);
    const d = Math.hypot(x - ax - dx * t, z - az - dz * t);
    if (d < best) { best = d; at = (i + t) / (pts.length - 1); side = Math.sign(dx * (z - az) - dz * (x - ax)); }
  }
  return { d: best, at, side };
}
/* A soft curve through a list of [x,z] points. */
function softLine(pts, perPart = 8) {
  const out = [];
  const P = i => pts[clamp(i, 0, pts.length - 1)];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2);
    for (let k = 0; k < perPart; k++) {
      const t = k / perPart, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map(n => .5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t2 + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t3)));
    }
  }
  out.push(pts[pts.length - 1].slice());
  return out;
}

const linear = hex => new THREE.Color(hex);                             // color for lit things
const shown = hex => { const c = new THREE.Color(); c.setHex(hex, THREE.LinearSRGBColorSpace); return c; }; // color exactly as it appears on screen
