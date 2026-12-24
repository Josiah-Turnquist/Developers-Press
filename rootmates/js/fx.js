/* Little flying things: water drops, leaves, sparkles, crumbs of soil and floating words. */
(function (G) {
  'use strict';
  const A = G.art, TAU = Math.PI * 2; let bits = [];
  const any = (a, b) => a + Math.random() * (b - a), pick = l => l[Math.floor(Math.random() * l.length)];
  const KINDS = {
    drop: () => ({ vx: any(-16, 16), vy: any(20, 70), g: 620, life: 0.62, size: any(2.4, 4), color: pick(['#4fb8ea', '#8fd8f7']) }),
    splash: () => ({ vx: any(-90, 90), vy: any(-130, -50), g: 520, life: 0.5, size: any(1.8, 3), color: '#8fd8f7', kind: 'drop' }),
    leaf: () => ({ vx: any(-90, 90), vy: any(-190, -70), g: 210, life: any(0.9, 1.5), size: any(5, 9), color: pick(['#7ccb48', '#58b04a', '#a5dd57']), spin: any(-5, 5) }),
    old: () => ({ vx: any(-60, 60), vy: any(-120, -30), g: 190, life: 1.3, size: any(8, 11), color: pick(['#f5cf3d', '#d79a26']), spin: any(-5, 5), kind: 'leaf' }),
    confetti: () => ({ vx: any(-190, 190), vy: any(-330, -120), g: 330, life: any(1.2, 2), size: any(5, 9), color: pick(['#f0684f', '#ffcf45', '#4fb7a5', '#f58fb0', '#7ccb48', '#57b7dc']), spin: any(-8, 8), kind: 'leaf' }),
    crumb: () => ({ vx: any(-100, 100), vy: any(-170, -60), g: 560, life: 0.75, size: any(2, 4.4), color: pick(['#5b3a22', '#7d5434', '#3f2514']) }),
    grain: () => ({ vx: any(-14, 14), vy: any(20, 50), g: 420, life: 0.55, size: any(1.6, 2.6), color: pick(['#8ed64f', '#fff6dc', '#ffcf45']), kind: 'crumb' }),
    puff: () => ({ vx: any(-95, -30), vy: any(-22, 26), g: 0, life: any(0.5, 0.9), size: any(6, 12), color: '#eafaff' }),
    spark: () => ({ vx: any(-80, 80), vy: any(-120, -10), g: 40, life: any(0.6, 1.1), size: any(5, 10), color: pick(['#fff6c4', '#ffe27a', '#ffffff']), spin: any(-3, 3) }),
    heart: () => ({ vx: any(-26, 26), vy: any(-78, -46), g: -8, life: any(1, 1.5), size: any(6, 9), color: pick(['#ff6f7d', '#ff9fb0']) }),
    zed: () => ({ vx: 9, vy: -17, g: 0, life: 2.1, size: 12, text: 'z', color: '#fff8e6' })
  };
  G.fx = {
    quiet: false,
    add(kind, x, y, n = 1, spread = 6) { if (G.fx.quiet && kind !== 'heart') n = Math.min(n, 3); for (let i = 0; i < n && bits.length < 260; i++) bits.push(Object.assign({ kind, x: x + any(-spread, spread), y: y + any(-spread / 2, spread / 2), t: 0, rot: any(0, TAU) }, KINDS[kind]())); },
    words(text, x, y, color = '#fff8e6') { bits.push({ kind: 'text', text, x, y, vx: 0, vy: -42, g: 26, life: 1.5, t: 0, size: 19, color }); },
    step(dt) { for (const b of bits) { b.t += dt; b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.rot += (b.spin || 0) * dt; if (b.kind === 'leaf') { b.vy = Math.min(b.vy, 95); b.vx *= 0.985; } } bits = bits.filter(b => b.t < b.life); },
    draw(c) {
      for (const b of bits) {
        const k = b.t / b.life, fade = Math.min(1, (1 - k) * 3); c.save(); c.globalAlpha = fade; c.translate(b.x, b.y); c.fillStyle = b.color; c.strokeStyle = A.INK; c.lineWidth = 1.7;
        if (b.kind === 'text' || b.kind === 'zed') { const s = b.kind === 'zed' ? 1 : Math.min(1, b.t * 9) * (1 + Math.max(0, 0.25 - b.t)); c.scale(s, s); c.font = `${b.size}px "Titan One", system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 5.5; c.strokeText(b.text, 0, 0); c.fillText(b.text, 0, 0); }
        else if (b.kind === 'drop') { c.rotate(Math.atan2(b.vy, b.vx) - Math.PI / 2); c.beginPath(); c.moveTo(0, -b.size * 1.8); c.quadraticCurveTo(b.size * 1.3, b.size * 0.4, 0, b.size); c.quadraticCurveTo(-b.size * 1.3, b.size * 0.4, 0, -b.size * 1.8); c.fill(); c.stroke(); }
        else if (b.kind === 'leaf') { c.rotate(b.rot); c.scale(1, 0.4 + 0.6 * Math.abs(Math.cos(b.t * 6 + b.rot))); c.beginPath(); c.moveTo(-b.size, 0); c.quadraticCurveTo(0, -b.size * 0.9, b.size, 0); c.quadraticCurveTo(0, b.size * 0.9, -b.size, 0); c.fill(); c.stroke(); }
        else if (b.kind === 'spark') A.star(c, 0, 0, b.size * Math.sin(Math.min(1, k * 1.2) * Math.PI), b.color, b.rot);
        else if (b.kind === 'heart') { const s = b.size / 8; c.scale(s, s); c.beginPath(); c.moveTo(0, 7); c.bezierCurveTo(-13, -2, -7, -11, 0, -4); c.bezierCurveTo(7, -11, 13, -2, 0, 7); c.fill(); c.stroke(); }
        else if (b.kind === 'puff') { c.globalAlpha = fade * 0.75; c.beginPath(); c.arc(0, 0, b.size * (0.5 + k), 0, TAU); c.fill(); }
        else { c.beginPath(); c.arc(0, 0, b.size, 0, TAU); c.fill(); c.lineWidth = 1.2; c.stroke(); }
        c.restore();
      }
    }
  };
})(globalThis.Rootmates = globalThis.Rootmates || {});
