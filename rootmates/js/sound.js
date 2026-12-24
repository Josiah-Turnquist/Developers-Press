/* Every sound is made on the spot by the browser, so there are no audio files to load. */
(function (G) {
  'use strict';
  let ac = null, out = null, hiss = null;
  const X = G.sound = { on: true };
  X.wake = function () { /* browsers only allow sound after a tap */
    if (!X.on) return;
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = 0.9;
        const squash = ac.createDynamicsCompressor(); out.connect(squash); squash.connect(ac.destination);
        hiss = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ac.state === 'suspended') ac.resume().catch(() => {});
    } catch { X.on = false; }
  };
  function tone(at, freq, len, vol, type = 'sine', to) {
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.setValueAtTime(freq, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len); o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.03);
  }
  function rush(at, len, vol, freq, q = 1, to) {
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + at; s.buffer = hiss; b.type = 'bandpass'; b.frequency.setValueAtTime(freq, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + len); b.Q.value = q;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.06, len * 0.3)); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random()); s.stop(t + len + 0.03);
  }
  const chime = (notes, gap, vol, len = 0.5) => notes.forEach((n, i) => { tone(i * gap, n, len, vol, 'triangle'); tone(i * gap, n * 2, len * 0.6, vol * 0.3); });
  const SOUNDS = {
    tap: () => tone(0, 520, 0.07, 0.16, 'triangle', 700),
    pick: () => { tone(0, 330, 0.09, 0.2, 'triangle', 520); rush(0, 0.05, 0.06, 2600); },
    poke: () => { tone(0, 190, 0.13, 0.3, 'sine', 95); rush(0.02, 0.12, 0.12, 700, 0.8, 300); tone(0.24, 180, 0.13, 0.24, 'sine', 90); },
    water: () => { rush(0, 1, 0.2, 1500, 0.7, 700); for (let i = 0; i < 12; i++) tone(0.05 + i * 0.075, 500 + Math.random() * 700, 0.07, 0.06, 'sine', 900 + Math.random() * 600); },
    food: () => { for (let i = 0; i < 5; i++) rush(i * 0.11, 0.07, 0.17, 4200, 2); },
    snip: () => { for (const t of [0, 0.2]) { rush(t, 0.05, 0.24, 5200, 3); tone(t, 1900, 0.05, 0.08, 'square', 1200); } },
    spray: () => { rush(0, 0.22, 0.25, 5200, 0.6, 3000); rush(0.32, 0.24, 0.25, 5200, 0.6, 3000); },
    dig: () => { for (let i = 0; i < 3; i++) rush(i * 0.17, 0.13, 0.26, 650, 1, 260); tone(0.52, 170, 0.16, 0.28, 'sine', 80); },
    lift: () => tone(0, 260, 0.16, 0.2, 'sine', 560),
    drop: () => { tone(0, 210, 0.14, 0.34, 'sine', 90); rush(0, 0.07, 0.1, 500); },
    coin: () => { tone(0, 988, 0.09, 0.15, 'square'); tone(0.07, 1319, 0.26, 0.13, 'square'); },
    leaf: () => { tone(0, 420, 0.22, 0.2, 'sine', 980); tone(0.16, 1180, 0.2, 0.12, 'triangle'); },
    good: () => chime([523, 659, 784], 0.08, 0.16),
    oops: () => { tone(0, 300, 0.2, 0.2, 'triangle', 210); tone(0.18, 220, 0.3, 0.2, 'triangle', 140); },
    award: () => chime([523, 659, 784, 1047], 0.1, 0.17, 0.7),
    level: () => { chime([392, 523, 659, 784, 1047], 0.11, 0.19, 0.9); chime([1319, 1568], 0.12, 0.08, 1.1); },
    purr: () => { for (let i = 0; i < 14; i++) rush(i * 0.075, 0.06, 0.16, 120, 2); tone(0.1, 620, 0.35, 0.07, 'triangle', 470); }
  };
  X.names = Object.keys(SOUNDS);
  X.play = function (name) { if (!X.on || !ac || ac.state === 'closed') return; try { SOUNDS[name]?.(); } catch { /* a missing sound should never stop the game */ } };
  /* Lets the tests render a sound without speakers. */
  X.useContext = function (ctx) { ac = ctx; out = ctx.createGain(); out.gain.value = 0.5; out.connect(ctx.destination); hiss = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; };
  X.forget = () => { ac = null; };
})(globalThis.Rootmates = globalThis.Rootmates || {});
