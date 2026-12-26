'use strict';
/* Every sound in the game is made here from scratch: the dog, the sheep, the wind, the river, the music.
   There are no sound files. Nothing plays until the player clicks something, because browsers require that. */

const Sound = {
  ctx: null, level: .8, song: .7, ear: { x: 0, z: 0, yaw: 0 },

  start() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); return; }
    try { this.build(new (window.AudioContext || window.webkitAudioContext)()); } catch (e) { this.ctx = null; }
  },
  build(c) {
    this.ctx = c;
    const squash = c.createDynamicsCompressor(); squash.threshold.value = -16; squash.ratio.value = 5; squash.attack.value = .004; squash.release.value = .2;
    this.main = c.createGain(); this.main.gain.value = this.level; this.main.connect(squash); squash.connect(c.destination);
    this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // the valley's echo
    const n = c.sampleRate * 1.9 | 0, room = c.createBuffer(2, n, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const q = room.getChannelData(ch); let low = 0; for (let i = 0; i < n; i++) { const t = i / n; low += ((Math.random() * 2 - 1) - low) * lerp(.55, .12, t); q[i] = low * Math.pow(1 - t, 2.6) * (i < c.sampleRate * .03 ? .2 : 1); } }
    this.echo = c.createConvolver(); this.echo.buffer = room; const eg = c.createGain(); eg.gain.value = .9; this.echo.connect(eg); eg.connect(this.main);
    this.beds();
    Music.build(c);
  },
  setLevel(v) { this.level = v; if (this.ctx) this.main.gain.setTargetAtTime(v, this.ctx.currentTime, .05); },
  setSong(v) { this.song = v; if (this.ctx) Music.out.gain.setTargetAtTime(v * .62, this.ctx.currentTime, .1); },

  /* Where a sound goes: quieter with distance, left or right of the listener. */
  spot(x, z, vol = 1, echo = .12, reach = 14) {
    const c = this.ctx, g = c.createGain(); let v = vol, p = 0;
    if (x !== undefined && x !== null) {
      const e = this.ear, d = far(x, z, e.x, e.z); v = vol / (1 + Math.pow(d / reach, 1.7)); echo += part(8, 90, d) * .4;
      const a = turnGap(e.yaw, headingTo(e.x, e.z, x, z)); p = -Math.sin(a) * part(.5, 5, d) * .75;
    }
    g.gain.value = v;
    if (c.createStereoPanner) { const s = c.createStereoPanner(); s.pan.value = p; g.connect(s); s.connect(this.main); if (echo > 0) { const w = c.createGain(); w.gain.value = echo; s.connect(w); w.connect(this.echo); } } else g.connect(this.main);
    return g;
  },
  /* A burst of filtered noise. */
  hiss(out, t, o) {
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; s.loop = true;
    f.type = o.type || 'bandpass'; f.frequency.setValueAtTime(o.f, t); if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + o.len); f.Q.value = o.q === undefined ? 1 : o.q;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.v, t + (o.in || .003)); g.gain.exponentialRampToValueAtTime(.0008, t + o.len);
    s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 1.5); s.stop(t + o.len + .05);
  },
  /* A tone that slides through a list of [time, pitch], with a matching loudness list. */
  tone(out, t, o) {
    const c = this.ctx, s = c.createOscillator(), g = c.createGain(); s.type = o.wave || 'sine';
    o.pitch.forEach(([dt, f], i) => (i ? s.frequency.exponentialRampToValueAtTime(f, t + dt) : s.frequency.setValueAtTime(f, t + dt)));
    g.gain.setValueAtTime(0, t); o.loud.forEach(([dt, v]) => g.gain.linearRampToValueAtTime(v, t + dt));
    const end = o.loud[o.loud.length - 1][0];
    if (o.shake) { const l = c.createOscillator(), a = c.createGain(); l.frequency.value = o.shake[0]; a.gain.value = o.shake[1]; l.connect(a); a.connect(s.frequency); l.start(t); l.stop(t + end + .05); }
    s.connect(g); let last = g;
    if (o.formants) { const mix = c.createGain(); for (const [f, q, v] of o.formants) { const b = c.createBiquadFilter(), w = c.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; w.gain.value = v; g.connect(b); b.connect(w); w.connect(mix); } last = mix; }
    if (o.low) { const b = c.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = o.low; last.connect(b); last = b; }
    last.connect(out); s.start(t); s.stop(t + end + .05); return s;
  },
  get t() { return this.ctx.currentTime + .005; },
  /* The wind picking up: a warning first, then the blow. */
  gust(vol = 1) { if (!this.ctx) return; const o = this.spot(null, null, .5 * vol, .1), t = this.t; this.hiss(o, t, { f: 260, f2: 820, len: 3, v: .8, q: .7, in: 1.2 }); this.hiss(o, t + .5, { f: 900, f2: 1700, len: 2.4, v: .22, q: 1.6, in: .9 }); },

  /* ---- the dog. size: 1 grown, about .5 for a pup ---- */
  bark(x, z, size = 1, vol = 1) {
    if (!this.ctx) return; const o = this.spot(x, z, .95 * vol, .2, 24), t = this.t, k = Math.pow(1 / size, .72) * rand(.95, 1.06), L = lerp(.13, .19, size);
    this.tone(o, t, { wave: 'sawtooth', pitch: [[0, 330 * k], [.03, 560 * k], [L * .55, 470 * k], [L, 230 * k]], loud: [[.012, .9], [L * .5, .75], [L, 0]], formants: [[780 * k, 2.2, 1.5], [1500 * k, 3, .9], [2700, 3, .35]] });
    this.hiss(o, t, { f: 1500 * k, len: L * .9, v: .55, q: .8, in: .008 }); this.tone(o, t, { wave: 'triangle', pitch: [[0, 210 * k], [L, 120 * k]], loud: [[.01, .5], [L, 0]] });
  },
  whine(x, z, size = 1, vol = 1) {
    if (!this.ctx) return; const o = this.spot(x, z, .2 * vol, .15, 12), t = this.t, k = Math.pow(1 / size, .5) * rand(.94, 1.08), L = rand(.5, .85);
    this.tone(o, t, { wave: 'triangle', pitch: [[0, 780 * k], [L * .35, 1130 * k], [L * .6, 1060 * k], [L, 720 * k]], loud: [[.08, .9], [L * .7, .7], [L, 0]], shake: [7, 22], low: 3800 });
  },
  growl(x, z, vol = 1, len = 1.3) {
    if (!this.ctx) return; const o = this.spot(x, z, .55 * vol, .05, 12), t = this.t;
    this.tone(o, t, { wave: 'sawtooth', pitch: [[0, 74], [len * .4, 92], [len, 70]], loud: [[.15, .7], [len * .8, .6], [len, 0]], shake: [27, 16], formants: [[260, 1.6, 1.4], [620, 2.5, .7], [1300, 3, .2]] }); this.hiss(o, t, { f: 420, len, v: .16, q: .7, in: .15 });
  },
  howl(x, z, size = 1, vol = 1) {
    if (!this.ctx) return; const o = this.spot(x, z, .42 * vol, .75, 40), t = this.t, k = Math.pow(1 / size, .6);
    this.tone(o, t, { wave: 'sawtooth', pitch: [[0, 300 * k], [.35, 560 * k], [1.5, 590 * k], [2.4, 400 * k]], loud: [[.2, .7], [1.6, .75], [2.4, 0]], shake: [5, 7], formants: [[620 * k, 2.4, 1.6], [1180 * k, 4, .5]], low: 2200 });
  },
  pant(x, z, size = 1) { if (!this.ctx) return; const o = this.spot(x, z, .13, 0, 7), t = this.t; this.hiss(o, t, { f: 1700 / Math.sqrt(size), len: .1, v: .8, q: 1.4, in: .03 }); this.hiss(o, t + .15, { f: 1150 / Math.sqrt(size), len: .12, v: .6, q: 1.2, in: .03 }); },
  sniff(x, z) { if (!this.ctx) return; const o = this.spot(x, z, .22, 0, 8), t = this.t; for (let i = 0; i < 3; i++) this.hiss(o, t + i * .13 + rand(.02), { type: 'highpass', f: 2600, f2: 4200, len: .08, v: .7, in: .025 }); },
  lap(x, z) { if (!this.ctx) return; const o = this.spot(x, z, .34, 0, 8), t = this.t; for (let i = 0; i < 7; i++) { this.hiss(o, t + i * .16, { f: 1300, f2: 2100, len: .05, v: .5, q: 2.4 }); this.tone(o, t + i * .16 + .02, { pitch: [[0, 420], [.05, 720]], loud: [[.01, .22], [.06, 0]] }); } },
  /* tin cans on a string */
  cans(x, z) { if (!this.ctx) return; const o = this.spot(x, z, .9, .2, 40), t = this.t; for (let i = 0; i < 11; i++) { const d = i * .09 + Math.random() * .06, f = 1500 + Math.random() * 2400; this.tone(o, t + d, { pitch: [[0, f], [.06, f * .985]], loud: [[.001, .34 * (1 - i / 14)], [.09, 0]] }); this.tone(o, t + d, { pitch: [[0, f * 1.51], [.06, f * 1.49]], loud: [[.001, .16 * (1 - i / 14)], [.06, 0]] }); } },
  chew(x, z) { if (!this.ctx) return; const o = this.spot(x, z, .2, 0, 6), t = this.t; this.hiss(o, t, { f: 900, len: .07, v: .8, q: 2 }); this.hiss(o, t + .07, { f: 2300, len: .04, v: .4, q: 2 }); },
  shake(x, z) { if (!this.ctx) return; const o = this.spot(x, z, .22, 0, 9), t = this.t; for (let i = 0; i < 9; i++) this.hiss(o, t + i * .062, { f: 700 + (i % 2) * 260, len: .06, v: .7, q: .8, in: .015 }); },

  /* A breath through the nose: a sneeze when it is loud, a sigh when it is soft. voiced: a small bark with his mouth shut. */
  huff(x, z, size = 1, vol = 1, voiced = false) {
    if (!this.ctx) return; const o = this.spot(x, z, .34 * vol, .05, 10), t = this.t, k = Math.pow(1 / size, .5);
    if (voiced) { this.tone(o, t, { wave: 'sawtooth', pitch: [[0, 190 * k], [.04, 260 * k], [.15, 150 * k]], loud: [[.012, .8], [.07, .6], [.16, 0]], formants: [[420 * k, 1.8, 1.5], [900 * k, 3, .4]], low: 1400 }); this.hiss(o, t, { f: 700 * k, len: .12, v: .35, q: .8, in: .01 }); }
    else if (vol > .8) { this.hiss(o, t - .004, { f: 2600 * k, f2: 1500 * k, len: .17, v: 1.3, q: .6, in: .006 }); this.tone(o, t, { wave: 'triangle', pitch: [[0, 520 * k], [.10, 260 * k]], loud: [[.008, .3], [.11, 0]] }); }
    else this.hiss(o, t, { f: 760 * k, f2: 340 * k, len: .95, v: .75, q: .7, in: .12 });
  },
  lick(x, z) { if (!this.ctx) return; const o = this.spot(x, z, .17, 0, 5), t = this.t; this.hiss(o, t, { f: 1500, f2: 2600, len: .07, v: .6, q: 2.2, in: .012 }); this.tone(o, t + .05, { pitch: [[0, 380], [.05, 760]], loud: [[.01, .22], [.06, 0]] }); },
  /* A yawn with the little squeak at the end. */
  yawn(x, z, size = 1) {
    if (!this.ctx) return; const o = this.spot(x, z, .19, .08, 9), t = this.t, k = Math.pow(1 / size, .5) * rand(.94, 1.06);
    this.hiss(o, t, { f: 620 * k, f2: 1500 * k, len: 1.0, v: .55, q: 1.1, in: .4 }); this.tone(o, t + .48, { wave: 'triangle', pitch: [[0, 620 * k], [.16, 1180 * k], [.32, 1420 * k], [.52, 760 * k]], loud: [[.10, .32], [.30, .55], [.52, 0]], shake: [9, 26], low: 3600 }); this.hiss(o, t + .95, { f: 900 * k, f2: 420 * k, len: .4, v: .35, q: .9, in: .05 });
  },
  /* Teeth closing on nothing. */
  snap(x, z) { if (!this.ctx) return; const o = this.spot(x, z, .3, .04, 8), t = this.t; this.hiss(o, t, { type: 'highpass', f: 1900, len: .035, v: .8, in: .001 }); this.tone(o, t, { wave: 'triangle', pitch: [[0, 900], [.03, 420]], loud: [[.002, .5], [.045, 0]] }); },
  /* A bark in his sleep: small, and his mouth stays shut. */
  dream(x, z, size = 1) { if (!this.ctx) return; const o = this.spot(x, z, .13, .05, 7), t = this.t, k = Math.pow(1 / size, .5) * rand(.95, 1.1); for (let i = 0; i < 3; i++) this.tone(o, t + i * .21 + rand(.05), { wave: 'triangle', pitch: [[0, 430 * k], [.04, 620 * k], [.10, 400 * k]], loud: [[.015, .8], [.06, .5], [.11, 0]], low: 1700 }); },

  /* ---- sheep ---- */
  baa(x, z, high = 1) {
    if (!this.ctx) return; const o = this.spot(x, z, .3, .12, 16), t = this.t, k = high * rand(.92, 1.1), L = rand(.55, 1.05);
    this.tone(o, t, { wave: 'sawtooth', pitch: [[0, 270 * k], [.1, 330 * k], [L * .7, 310 * k], [L, 240 * k]], loud: [[.05, .8], [L * .75, .7], [L, 0]], shake: [rand(7.5, 9.5), 26 * k], formants: [[640, 3, 1.3], [1250, 4, .9], [2500, 4, .3]] });
  },
  bell(x, z, vol = 1) {
    if (!this.ctx) return; const o = this.spot(x, z, .2 * vol, .2, 26), t = this.t, f = rand(.985, 1.015);
    for (const [m, v, L] of [[640, .8, .5], [1010, .55, .32], [1790, .35, .2], [2630, .2, .11]]) this.tone(o, t, { pitch: [[0, m * f], [L, m * f * .996]], loud: [[.002, v], [L * .3, v * .35], [L, 0]] });
    this.hiss(o, t, { f: 2100, len: .025, v: .5, q: 1.5 });
  },

  /* ---- the man ---- */
  whistle(x, z, vol = 1, notes = [[0, 1175, .17], [.21, 1568, .34], [.6, 1319, .2], [.85, 1175, .5]]) {
    if (!this.ctx) return; const o = this.spot(x, z, .26 * vol, .55, 60), t = this.t;
    for (const [s, f, L] of notes) { this.tone(o, t + s, { pitch: [[0, f * .93], [.045, f], [L, f * .99]], loud: [[.03, .9], [L * .7, .8], [L, 0]], shake: [5.5, 9] }); this.hiss(o, t + s, { f: f * 1.02, len: L, v: .12, q: 9, in: .02 }); }
  },
  step(x, z, where, vol = 1) {
    if (!this.ctx) return; const o = this.spot(x, z, .3 * vol, 0, 7), t = this.t, r = rand(.88, 1.14);
    if (where === 'snow') { this.hiss(o, t, { f: 1500 * r, f2: 700, len: .1, v: .5, q: .7, in: .012 }); this.hiss(o, t + .05, { f: 3300 * r, len: .06, v: .22, q: 1, in: .01 }); }
    else if (where === 'wood') { this.tone(o, t, { pitch: [[0, 170 * r], [.09, 85]], loud: [[.004, .8], [.1, 0]] }); this.hiss(o, t, { f: 520 * r, len: .06, v: .4, q: 1.4 }); }
    else if (where === 'water') { this.hiss(o, t, { f: 900 * r, f2: 420, len: .2, v: .6, q: .9, in: .02 }); }
    else if (where === 'ice') { this.hiss(o, t, { f: 2600 * r, len: .05, v: .3, q: 1.5 }); this.tone(o, t, { pitch: [[0, 260 * r], [.07, 170]], loud: [[.003, .4], [.08, 0]] }); }
    else if (where === 'dirt') this.hiss(o, t, { f: 620 * r, len: .075, v: .55, q: .8, in: .006 });
    else { this.hiss(o, t, { f: 2100 * r, len: .1, v: .2, q: .6, in: .02 }); this.hiss(o, t, { f: 420 * r, len: .06, v: .35, q: .9 }); }
  },
  chop(x, z) { if (!this.ctx) return; const o = this.spot(x, z, .7, .3, 26), t = this.t; this.tone(o, t, { pitch: [[0, 320], [.1, 120]], loud: [[.003, .8], [.12, 0]] }); this.hiss(o, t, { f: 1700, len: .07, v: .7, q: 1.2 }); this.hiss(o, t + .05, { f: 500, len: .12, v: .3, q: 1 }); },
  wood(x, z) { if (!this.ctx) return; const o = this.spot(x, z, .4, .08, 12), t = this.t; for (const s of [0, .07, .16]) { this.tone(o, t + s, { pitch: [[0, rand(330, 480)], [.07, 210]], loud: [[.003, .6], [.08, 0]] }); this.hiss(o, t + s, { f: 1300, len: .04, v: .3, q: 2 }); } },
  cloth(x, z) { if (!this.ctx) return; const o = this.spot(x, z, .2, 0, 6); this.hiss(o, this.t, { f: 1500, f2: 800, len: .28, v: .6, q: .5, in: .08 }); },
  gate(x, z) { if (!this.ctx) return; const o = this.spot(x, z, .3, .12, 16), t = this.t; this.tone(o, t, { wave: 'sawtooth', pitch: [[0, 190], [.3, 270], [.75, 205]], loud: [[.05, .5], [.6, .3], [.8, 0]], shake: [31, 60], formants: [[900, 5, 1], [1700, 6, .6]] }); this.tone(o, t + .85, { pitch: [[0, 210], [.12, 100]], loud: [[.003, 1], [.14, 0]] }); this.hiss(o, t + .85, { f: 900, len: .06, v: .8, q: 1 }); },
  strike(x, z) { if (!this.ctx) return; const o = this.spot(x, z, .4, 0, 8), t = this.t; this.hiss(o, t, { f: 3600, f2: 5600, len: .22, v: .6, q: .8, in: .02 }); this.hiss(o, t + .2, { f: 700, len: .7, v: .4, q: .5, in: .1 }); },
  sizzle(x, z) { if (!this.ctx) return; const o = this.spot(x, z, .14, 0, 7); this.hiss(o, this.t, { type: 'highpass', f: 3500, len: 2.4, v: .6, in: .4 }); },

  snore(x, z) { if (!this.ctx) return; const o = this.spot(x, z, .34, .05, 10), t = this.t; this.tone(o, t, { wave: 'sawtooth', pitch: [[0, 62], [.7, 88], [1.1, 70]], loud: [[.4, .5], [.9, .45], [1.15, 0]], shake: [24, 14], formants: [[300, 2, 1.3], [700, 3, .5]] }); this.hiss(o, t + 1.5, { f: 900, f2: 500, len: .9, v: .22, q: .8, in: .2 }); },

  /* ---- trouble ---- */
  shot(x, z) {
    if (!this.ctx) return; const o = this.spot(x, z, 1.15, .75, 60), t = this.t;
    this.hiss(o, t, { type: 'lowpass', f: 7000, f2: 260, len: .34, v: 1, q: .3, in: .001 }); this.hiss(o, t, { type: 'highpass', f: 2400, len: .05, v: .9, in: .001 }); this.tone(o, t, { pitch: [[0, 150], [.22, 42]], loud: [[.002, 1.1], [.24, 0]] });
    this.hiss(o, t + .36, { type: 'lowpass', f: 900, f2: 180, len: .8, v: .2, q: .3, in: .05 });
  },
  zing(x, z) { if (!this.ctx) return; const o = this.spot(x, z, .3, .25, 14), t = this.t, f = rand(1700, 2700); this.tone(o, t, { pitch: [[0, f], [.3, f * .42]], loud: [[.004, .6], [.32, 0]], shake: [34, 60] }); this.hiss(o, t, { f: 3000, f2: 1100, len: .16, v: .5, q: 1.5 }); },
  thud(x, z) { if (!this.ctx) return; const o = this.spot(x, z, .6, .1, 14), t = this.t; this.tone(o, t, { pitch: [[0, 130], [.16, 48]], loud: [[.004, 1], [.18, 0]] }); this.hiss(o, t, { f: 480, len: .14, v: .6, q: .7 }); },
  click(x, z) { if (!this.ctx) return; const o = this.spot(x, z, .3, .05, 24), t = this.t; for (const s of [0, .09]) this.hiss(o, t + s, { f: 2900, len: .022, v: .9, q: 3 }); },
  crack(x, z, big = 1) { if (!this.ctx) return; const o = this.spot(x, z, .75 * big, .4, 30), t = this.t; for (let i = 0; i < 5; i++) { const s = i * rand(.05, .16); this.hiss(o, t + s, { f: rand(700, 2100), len: .09, v: .9, q: 1, in: .001 }); this.tone(o, t + s, { pitch: [[0, rand(200, 360)], [.09, 80]], loud: [[.002, .6], [.1, 0]] }); } },
  creak(x, z) { if (!this.ctx) return; const o = this.spot(x, z, .24, .15, 16), t = this.t, f = rand(110, 170); this.tone(o, t, { wave: 'sawtooth', pitch: [[0, f], [.4, f * 1.5], [.7, f * 1.2]], loud: [[.1, .6], [.5, .5], [.7, 0]], shake: [23, 34], formants: [[520, 5, 1.2], [1100, 6, .7]] }); },
  ice(x, z, big = 1) { if (!this.ctx) return; const o = this.spot(x, z, .55 * big, .7, 45), t = this.t; for (let i = 0; i < 3; i++) { const s = i * rand(.1, .3), f = rand(900, 2200); this.tone(o, t + s, { pitch: [[0, f], [.28, f * .16]], loud: [[.003, .5], [.3, 0]] }); this.hiss(o, t + s, { f: 2600, f2: 800, len: .12, v: .6, q: .9, in: .001 }); } },
  splash(x, z, big = 1) { if (!this.ctx) return; const o = this.spot(x, z, .7 * big, .25, 26), t = this.t; this.hiss(o, t, { type: 'lowpass', f: 2600, f2: 420, len: .8, v: .9, q: .4, in: .01 }); this.hiss(o, t + .1, { f: 1700, len: .7, v: .4, q: .6, in: .12 }); },
  swish(x, z) { if (!this.ctx) return; const o = this.spot(x, z, .2, 0, 10); this.hiss(o, this.t, { f: 900, f2: 2400, len: .2, v: .6, q: 1, in: .07 }); },
  /* ---- menus and little rewards ---- */
  tick() { if (!this.ctx) return; const o = this.spot(null, 0, .14, 0), t = this.t; this.tone(o, t, { pitch: [[0, 760], [.05, 520]], loud: [[.003, .7], [.06, 0]] }); },
  /* ---- the things on the pages ---- */
  peel() { if (!this.ctx) return; const o = this.spot(null, 0, .30, .02), t = this.t; for (let i = 0; i < 5; i++) this.hiss(o, t + i * .022 + Math.random() * .008, { f: 1500 + i * 420, f2: 2300 + i * 500, len: .035, v: .5 + Math.random() * .4, q: .9 }); this.hiss(o, t + .115, { f: 420, len: .05, v: .7, q: .8 }); },
  mark() { if (!this.ctx) return; const o = this.spot(null, 0, .16, .02), t = this.t; this.hiss(o, t, { f: 2700, f2: 3900, len: .13, v: .5, q: 3, in: .02 }); this.tone(o, t + .02, { pitch: [[0, 1750], [.05, 2350], [.12, 1900]], loud: [[.02, .10], [.12, 0]] }); },
  clunk() { if (!this.ctx) return; const o = this.spot(null, 0, .5, .03), t = this.t; this.tone(o, t, { pitch: [[0, 190], [.05, 88]], loud: [[.002, .8], [.07, 0]] }); this.hiss(o, t, { f: 2100, len: .03, v: .8, q: .8 }); this.hiss(o, t + .07, { f: 900, len: .045, v: .6, q: .9 }); },
  clink() { if (!this.ctx) return; const o = this.spot(null, 0, .22, .05), t = this.t; for (const [d, f, v] of [[0, 3150, .5], [0, 5230, .3], [.05, 3420, .28], [.05, 5800, .16]]) this.tone(o, t + d, { pitch: [[0, f], [.1, f * .995]], loud: [[.002, v], [.13, 0]] }); },
  rewind() { if (!this.ctx) return; const o = this.spot(null, 0, .20, .02), t = this.t; this.tone(o, t, { wave: 'sawtooth', pitch: [[0, 210], [.5, 640], [1.5, 760], [1.75, 240]], loud: [[.1, .22], [1.5, .18], [1.75, 0]], low: 1500, shake: [31, 40] }); this.hiss(o, t, { f: 1800, f2: 3200, len: 1.7, v: .3, q: 1.4, in: .2 }); },
  snapshot() { if (!this.ctx) return; const o = this.spot(null, 0, .5, .03), t = this.t; this.hiss(o, t, { f: 3300, len: .025, v: .9, q: .7 }); this.hiss(o, t + .055, { f: 1700, len: .04, v: .8, q: .7 }); this.tone(o, t + .10, { wave: 'sawtooth', pitch: [[0, 96], [.1, 128], [.55, 122]], loud: [[.04, .16], [.5, .14], [.6, 0]], low: 700, shake: [47, 12] }); },
  paper() { if (!this.ctx) return; const o = this.spot(null, 0, .3, .02), t = this.t; for (let i = 0; i < 4; i++) this.hiss(o, t + i * .05 + Math.random() * .02, { f: 2600 + Math.random() * 1500, len: .06 + Math.random() * .05, v: .4, q: .6, in: .01 }); },
  gulp() { if (!this.ctx) return; const o = this.spot(null, 0, .4, .03), t = this.t; for (let i = 0; i < 3; i++) this.tone(o, t + i * .24, { pitch: [[0, 230], [.05, 150], [.12, 330]], loud: [[.02, .4], [.08, .3], [.14, 0]] }); },
  good() { if (!this.ctx) return; const t = this.t; [67, 74, 79].forEach((m, i) => Music.pluck(m, t + i * .09, .32, this.main)); },

  /* Thunder, somewhere behind the mountains. */
  thunder() { if (!this.ctx) return; const o = this.spot(null, 0, .75, .3), t = this.t; for (const [d, f, f2, len, v] of [[0, 170, 70, 1.1, .9], [.35, 110, 55, 2.4, .8], [1.3, 95, 45, 2.8, .55]]) this.hiss(o, t + d + rand(0, .15), { f, f2, len, v, q: .5, in: .12 }); },
  /* An old radio finding its station. */
  static_() { if (!this.ctx) return; const o = this.spot(null, 0, .3, .02), t = this.t; this.hiss(o, t, { f: 2400, f2: 1500, len: .7, v: .6, q: .8, in: .05 }); this.tone(o, t + .2, { pitch: [[0, 380], [.25, 1300], [.5, 760]], loud: [[.05, .14], [.4, .1], [.55, 0]] }); },

  /* ---- sounds that never stop: wind, river, crickets ---- */
  beds() {
    const c = this.ctx, loop = (type, f, q) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; s.loop = true; s.playbackRate.value = rand(.8, 1); b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b); b.connect(g); g.connect(this.main); s.start(); return { g, b }; };
    this.bed = {}; this.bed.wind = loop('bandpass', 420, .7); this.bed.gust = loop('bandpass', 900, 2.2); this.bed.river = loop('lowpass', 780, .3); this.bed.flame = loop('lowpass', 260, .4); this.bed.rain = loop('highpass', 1500, .3); this.bed.roof = loop('bandpass', 620, .9); this.bed.hum = loop('bandpass', 1900, .8);
    const o = c.createOscillator(), a = c.createGain(), m = c.createOscillator(), w = c.createGain(); o.frequency.value = 4300; m.type = 'square'; m.frequency.value = 17; w.gain.value = .5; a.gain.value = .5; m.connect(w); w.connect(a.gain); this.cricket = c.createGain(); this.cricket.gain.value = 0; o.connect(a); a.connect(this.cricket); this.cricket.connect(this.main); o.start(); m.start();
    this.bird = 3; this.pop = 0; this.chirp = 0;
  },
  update(dt, cam, yaw, indoors) {
    const c = this.ctx; if (!c) return;
    this.ear.x = cam.x; this.ear.z = cam.z; this.ear.yaw = yaw;
    const n = Sky.now, t = U.uTime.value, now = c.currentTime, set = (p, v) => p.setTargetAtTime(v, now, .25), blow = (n.wind + Sky.storm * 1.2) * (indoors ? .32 : 1), swell = .6 + .4 * Math.sin(t * .37) * Math.sin(t * .23 + 1);
    set(this.bed.wind.g.gain, .05 * blow * swell + Sky.storm * .1 * (indoors ? .4 : 1)); set(this.bed.wind.b.frequency, 330 + 220 * swell + Sky.storm * 160); set(this.bed.gust.g.gain, Sky.storm * .06 * (.5 + .5 * Math.sin(t * .8)) * (indoors ? .4 : 1));
    const rain = Sky.rain || 0; set(this.bed.rain.g.gain, rain * (indoors ? .022 : .075)); set(this.bed.roof.g.gain, rain * (indoors ? .15 : .02)); set(this.bed.hum.g.gain, this.radio ? .02 : 0); if (indoors && rain > .1) { this.tap = (this.tap || 0) - dt; if (this.tap < 0) { this.tap = rand(.02, .11) / rain; const o = this.spot(null, 0, rand(.03, .11), .06); this.hiss(o, this.t, { f: rand(700, 2100), len: rand(.012, .03), v: .9, q: 2.2, in: .001 }); } }
    const rd = Math.max(0, riverGap(cam.x, cam.z)); set(this.bed.river.g.gain, (n.ice > .6 ? .012 : .19) / (1 + Math.pow(rd / 11, 1.6)));
    let fire = 0; for (const f of FX.fires) fire = Math.max(fire, f.level / (1 + Math.pow(far(cam.x, cam.z, f.x, f.z) / 5, 2)));
    set(this.bed.flame.g.gain, fire * .2); this.pop -= dt * (.5 + fire); if (this.pop < 0 && fire > .06) { this.pop = rand(.05, .5); const o = this.spot(null, 0, .16 * fire, .05); this.hiss(o, this.t, { f: rand(1200, 4200), len: rand(.012, .05), v: .9, q: 1.5, in: .001 }); }
    const warm = n.snow < .3, night = n.stars > .5; this.chirp += dt; set(this.cricket.gain, warm && night && Math.sin(this.chirp * 1.9) > -.2 ? .009 : 0);
    this.bird -= dt; if (this.bird < 0) { this.bird = rand(1.5, 7); if (warm && !night && n.sunPower > 2 && Sky.storm < .2) { const o = this.spot(null, 0, .05, .3), f = rand(2700, 4300), k = Math.floor(rand(2, 6)), b = this.t; for (let i = 0; i < k; i++) this.tone(o, b + i * rand(.1, .16), { pitch: [[0, f * rand(.9, 1.1)], [.05, f * rand(1.05, 1.3)], [.09, f * .95]], loud: [[.012, .8], [.09, 0]] }); } }
    Music.tick();
  },
};

/* The music: a soft piano, low bowed strings, and plucked strings for when there is trouble. It leaves a lot of quiet. */
const Music = {
  mood: '', want: '', strings: {}, next: 0, bar: 0, rest: 0,
  build(c) {
    this.c = c; this.out = c.createGain(); this.out.gain.value = Sound.song * .62;
    const body = c.createBiquadFilter(); body.type = 'peaking'; body.frequency.value = 210; body.gain.value = 4; body.Q.value = .9; const top = c.createBiquadFilter(); top.type = 'lowpass'; top.frequency.value = 5200;
    this.out.connect(body); body.connect(top); top.connect(Sound.main); const wet = c.createGain(); wet.gain.value = .3; top.connect(wet); wet.connect(Sound.echo);
    if (this.want) { const w = this.want; this.want = this.mood = ''; this.play(w); }
  },
  string(m) {
    if (this.strings[m]) return this.strings[m];
    const sr = 22050, f = 440 * Math.pow(2, (m - 69) / 12), D = sr / f - .5, n = Math.floor(D), fr = D - n, L = n + 3, line = new Float32Array(L), len = Math.round(sr * lerp(3, 1.7, part(40, 84, m))), b = this.c.createBuffer(1, len, sr), out = b.getChannelData(0), r = makeRandom(m * 31), hold = Math.pow(.001, 1 / (f * lerp(3.4, 1.8, part(40, 84, m))));
    let low = 0; const spot_ = Math.max(1, Math.round(n * .17)), kick = new Float32Array(n + 1);
    for (let i = 0; i <= n; i++) { low += ((r() * 2 - 1) - low) * .52; kick[i] = low; }
    let was = 0, at = 0;
    for (let i = 0; i < len; i++) {
      const a = line[(at - n + L * 2) % L], q = line[(at - n - 1 + L * 2) % L], d = a + (q - a) * fr, y = (i <= n ? kick[i] - (i >= spot_ ? kick[i - spot_] * .8 : 0) : 0) + hold * .5 * (d + was);
      was = d; line[at] = y; at = (at + 1) % L; out[i] = y * Math.min(1, (len - i) / 900);
    }
    let top = 0; for (let i = 0; i < len; i++) top = Math.max(top, Math.abs(out[i])); for (let i = 0; i < len; i++) out[i] *= .8 / (top || 1);
    return this.strings[m] = b;
  },
  pluck(m, t, v, out) { const s = this.c.createBufferSource(), g = this.c.createGain(); s.buffer = this.string(m); g.gain.value = v; s.connect(g); g.connect(out); s.start(t); },
  /* A soft held note underneath. */
  hum(m, t, len, v, out) {
    const c = this.c, f = 440 * Math.pow(2, (m - 69) / 12), g = c.createGain(), b = c.createBiquadFilter(); b.type = 'lowpass'; b.frequency.value = Math.min(1400, f * 4);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + len * .35); g.gain.linearRampToValueAtTime(0, t + len * 1.15); b.connect(g); g.connect(out);
    for (const d of [-4, 4]) { const o = c.createOscillator(); o.type = 'triangle'; o.frequency.value = f; o.detune.value = d; o.connect(b); o.start(t); o.stop(t + len * 1.2); }
  },
  /* One soft piano note, felt on the hammer, left to ring. */
  key(m, t, v, out) {
    const c = this.c, f = 440 * Math.pow(2, (m - 69) / 12), ring = lerp(4.6, 2.2, part(36, 88, m)), g = c.createGain(), b = c.createBiquadFilter(); b.type = 'lowpass'; b.Q.value = .3; b.frequency.setValueAtTime(Math.min(4200, f * 6), t); b.frequency.exponentialRampToValueAtTime(Math.max(260, f * 1.5), t + ring * .5);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .014); g.gain.exponentialRampToValueAtTime(v * .38, t + ring * .16); g.gain.exponentialRampToValueAtTime(.0005, t + ring); b.connect(g); g.connect(out);
    for (const [k, w, off] of [[1, .8, -2], [1, .45, 3], [2, .3, 1], [3, .11, -3], [4.02, .05, 0]]) { const o = c.createOscillator(), q = c.createGain(); o.frequency.value = f * k; o.detune.value = off; q.gain.value = w; o.connect(q); q.connect(b); o.start(t); o.stop(t + ring + .05); }
    const s = c.createBufferSource(), n = c.createGain(), l = c.createBiquadFilter(); s.buffer = Sound.noise; l.type = 'lowpass'; l.frequency.value = 520; n.gain.setValueAtTime(v * .35, t); n.gain.exponentialRampToValueAtTime(.0006, t + .06); s.connect(l); l.connect(n); n.connect(out); s.start(t, .3); s.stop(t + .08);
  },
  /* Low strings, bowed slowly. */
  bow(m, t, len, v, out) {
    const c = this.c, f = 440 * Math.pow(2, (m - 69) / 12), g = c.createGain(), b = c.createBiquadFilter(), w = c.createOscillator(), a = c.createGain(); b.type = 'lowpass'; b.Q.value = .6; b.frequency.setValueAtTime(f * 1.6, t); b.frequency.linearRampToValueAtTime(Math.min(1300, f * 4.2), t + len * .5); b.frequency.linearRampToValueAtTime(f * 1.5, t + len * 1.25);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + len * .42); g.gain.linearRampToValueAtTime(v * .8, t + len * .8); g.gain.linearRampToValueAtTime(0, t + len * 1.3); b.connect(g); g.connect(out); w.frequency.value = 4.6; a.gain.value = f * .0035; w.connect(a); w.start(t); w.stop(t + len * 1.35);
    for (const d of [-7, 0, 6]) { const o = c.createOscillator(), q = c.createGain(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = d; q.gain.value = .33; a.connect(o.frequency); o.connect(q); q.connect(b); o.start(t); o.stop(t + len * 1.35); }
  },
  thump(t, v, out) { const c = this.c, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(44, t + .13); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(g); g.connect(out); o.start(t); o.stop(t + .25); },

  play(mood) {
    this.want = mood; if (!this.c || mood === this.mood) return;
    const now = this.c.currentTime; if (this.bus) { const b = this.bus; b.gain.setTargetAtTime(0, now, .7); setTimeout(() => b.disconnect(), 5000); }
    this.mood = mood; this.bus = this.c.createGain(); this.bus.gain.value = 0; this.bus.gain.setTargetAtTime(1, now, .5); this.bus.connect(this.out); this.bar = 0; this.next = now + .25;
  },
  tick() { if (!this.c || !this.mood || !SONGS[this.mood]) return; const now = this.c.currentTime; if (this.next < now - 1) this.next = now + .1; let guard = 0; while (this.next < now + .5 && guard++ < 6) this.next += SONGS[this.mood](this.bar++, this.next, this); },
};

/* The whistle that calls the dog, slowed down, turns up in most of these. */
const CALL = [[0, 74], [.55, 79], [1.5, 76]];
const few = (m, t, list, v, by = 1) => { for (const [q, n, k] of list) m.key(n, t + q * by + rand(.03), v * (k || 1) * rand(.88, 1.06), m.bus); };
/* One bar of each song. It gets the bar number and the time, plays its notes, and says how many seconds it took. */
const SONGS = {
  /* Walking through open country: a long low note, a few far apart, then nothing for a while. */
  open(b, t, m) {
    const L = 5.4, k = b % 10, low = [40, 36, 43, 38, 40, 36, 45, 47, 40, 0][k]; if (!low) return L * 1.4; m.bow(low, t, L, .1, m.bus); if (k % 2) m.bow(low + 7, t + .5, L * .8, .04, m.bus);
    const P = [[[.4, 64], [1.6, 71], [3, 67]], [[.8, 72], [3.4, 71, .7]], [[.4, 62], [1.5, 67], [2.6, 74]], [[1.2, 69]], [[.4, 64], [1.6, 71], [2.4, 76], [3.6, 74, .7]], [[.6, 67], [2.8, 64, .8]], [[.4, 60], [1.5, 64], [2.6, 69]], [[1, 66], [2.8, 62, .7]], []][k]; few(m, t, P, .2); if (k === 8) few(m, t + 1, CALL, .17, 1.3); return L;
  },
  /* The title. Snow, and somebody whistling a long way off. */
  winter(b, t, m) { const L = 6.2, k = b % 6; m.bow([40, 43, 36, 40, 38, 35][k], t, L, .11, m.bus); m.bow([52, 55, 48, 52, 50, 47][k], t + 1, L * .8, .045, m.bus); if (k % 3 === 0) few(m, t + .6, CALL, .22, 1.5); else few(m, t, [[], [[1, 71], [3.4, 67, .7]], [[.8, 72], [2.6, 71, .8], [4.2, 64, .7]], [], [[1.2, 66], [2.4, 69], [4, 74, .8]], [[1.4, 66], [3.6, 59, .8]]][k], .19); return L; },
  /* Night, by a fire. Hardly there. */
  night(b, t, m) { const L = 7.5, k = b % 4; m.bow([33, 40, 36, 35][k], t, L, .075, m.bus); if (k !== 2) m.key(pick([76, 79, 71, 74, 83]), t + rand(1, 2.4), .12, m.bus); if (k === 1) m.key(64, t + 4.2, .13, m.bus); return L; },
  /* A roof and a dog. The warmest it gets. */
  home(b, t, m) {
    const e = .74, k = b % 9, C = [[43, 59, 62, 67], [40, 59, 64, 67], [48, 60, 64, 67], [50, 57, 62, 66], [43, 59, 62, 71], [40, 59, 64, 67], [48, 60, 64, 72], [43, 59, 62, 67], null][k]; if (!C) return e * 4; few(m, t, [[0, C[0], .9], [1, C[1], .7], [2, C[2], .75], [3, C[3], .8], [4, C[2], .6]], .17, e); m.bow(C[0], t, e * 6, .05, m.bus);
    const T = [[[1.5, 74]], [[1.5, 71]], [[1.5, 72], [4.5, 76]], [[1.5, 74]], [[0, 74], [1, 79], [3, 76]], [[1.5, 71]], [[1.5, 76], [4.5, 74]], [[1.5, 71]]][k]; few(m, t, T, .2, e); return e * 6;
  },
  /* Hands busy: a steady low pulse with a little tune over it. */
  work(b, t, m) { const e = .27, k = b % 8, r = [40, 40, 36, 36, 43, 43, 38, 38][k]; [0, 3, 6].forEach((q, i) => m.pluck(r + (i === 1 ? 7 : 0), t + q * e, .24 * (i ? .7 : 1), m.bus)); m.thump(t, .13, m.bus); if (k % 2) m.bow(r + 12, t, e * 8, .035, m.bus); few(m, t, [[[2, 71], [5, 74]], [], [[2, 72], [4, 71], [6, 67]], [], [[1, 74], [3, 79], [6, 76]], [[4, 74]], [[2, 69], [5, 66]], []][k], .17, e); return e * 8; },
  sad(b, t, m) { const e = 1.05, k = b % 7, C = [[40, 59, 64], [36, 60, 64], [43, 59, 62], [38, 57, 62], [36, 60, 67], [35, 59, 62], null][k]; if (!C) return e * 3; m.bow(C[0], t, e * 5, .09, m.bus); m.bow(C[0] + 12, t + .4, e * 4, .04, m.bus); few(m, t, [[0, C[1], .8], [1.02, C[2], .8]], .16, e); if (k === 0 || k === 4) few(m, t + e * 2, CALL, .2, 1.25); else m.key([0, 71, 74, 69, 0, 66][k], t + e * 2.1, .19, m.bus); return e * 5; },
  /* Deep cold and storms: two low notes that do not quite sit together, and now and then a high one. */
  cold(b, t, m) { const L = 5.6, k = b % 6; m.bow([40, 41, 40, 38, 40, 35][k], t, L, .1, m.bus); m.bow([47, 47, 52, 45, 46, 47][k], t + 1.2, L * .7, .035, m.bus); if (k % 2 === 0) m.key(pick([76, 79, 83, 71]), t + rand(.6, 3), .15, m.bus); if (k === 5) few(m, t + .8, CALL, .14, 1.7); return L; },
  tense(b, t, m) { const e = .34; [40, 47, 52, 47, 53, 47, 52, 47].forEach((n, i) => m.pluck(n, t + i * e, .2 * (i % 4 ? .75 : 1.1), m.bus)); m.hum(28 + 12, t, e * 8, .09, m.bus); if (b % 2) m.hum(53, t, e * 8, .025, m.bus); m.thump(t, .22, m.bus); m.thump(t + e * 4, .16, m.bus); return e * 8; },
  chase(b, t, m) { const e = .148, low = [40, 40, 43, 38][Math.floor(b / 2) % 4]; [0, 0, 12, 0, 10, 0, 12, 7].forEach((n, i) => m.pluck(low + n, t + i * e, .34 * (i % 4 ? .8 : 1.1), m.bus)); for (const i of [0, 3, 6]) m.thump(t + i * e, .5, m.bus); if (b % 4 === 3) [64, 67, 71, 74].forEach((n, i) => m.pluck(n, t + (4 + i) * e, .26, m.bus)); m.hum(low, t, e * 8, .08, m.bus); return e * 8; },
  sneak(b, t, m) { const e = .42; [[0, 40], [1.5, 47], [2.5, 46], [4, 45], [5.5, 47]].forEach(([q, n]) => m.pluck(n, t + q * e, .24, m.bus)); if (b % 2) m.hum(52, t, e * 8, .035, m.bus); if (b % 4 === 2) m.pluck(76, t + 6 * e, .13, m.bus); return e * 8; },
};
