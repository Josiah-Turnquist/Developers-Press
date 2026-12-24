/* Draws the sunroom: wallpaper, window, shelves, floor and everything you can buy for it. */
(function (G) {
  'use strict';
  const A = G.art, { INK, mix, lerp, clamp, outlined, oval, box, star, dice } = A, TAU = Math.PI * 2;

  /* Works out where everything goes. Phones get three rows, wide screens get two. */
  A.layout = function (cw, ch) {
    const ratio = cw / ch, L = { spots: {} };
    if (ratio > 1.25) {
      const H = L.H = 640, W = L.W = H * ratio;
      L.wide = true; L.win = { x: W * 0.045, y: 30, w: W * 0.5, h: 300 }; L.sillY = 350; L.shelfY = 356; L.floorY = 604; L.skirt = 500;
      L.shelf = { x: W * 0.585, w: W * 0.385 };
      L.scale = Math.min(1.32, L.shelf.w / 3 / 148);
      [1, 2, 3].forEach(i => { L.spots['sill' + i] = { x: L.win.x + L.win.w * (i * 2 - 1) / 6, y: L.sillY }; L.spots['shelf' + i] = { x: L.shelf.x + L.shelf.w * (i * 2 - 1) / 6, y: L.shelfY }; });
      L.spots.floor1 = { x: W * 0.46, y: L.floorY }; L.spots.floor2 = { x: W * 0.655, y: L.floorY };
      L.prof = { x: W * 0.085, y: L.floorY + 6, k: 1.3 }; L.stool = { x: W * 0.245, y: L.floorY + 2, k: 1.25 }; L.cat = { x: W * 0.865, y: L.floorY - 2, k: 1.35 };
      L.lamps = { shelf: { x: L.shelf.x + 20, w: L.shelf.w - 40, y: 52 }, floor: { x: W * 0.37, w: W * 0.38, y: L.sillY + 50 } };
      L.tags = { sill: { x: L.win.x + 6, y: L.sillY + 9 }, shelf: { x: L.shelf.x + 8, y: L.shelfY + 9 }, floor: { x: W * 0.53, y: L.floorY + 11 } };
      L.disco = { x: W * 0.563, y: 78 };
    } else {
      const W = L.W = Math.max(420, 600 * ratio), H = L.H = W / ratio;
      L.win = { x: W * 0.06, y: H * 0.018, w: W * 0.88, h: H * 0.318 }; L.sillY = H * 0.35; L.shelfY = H * 0.655; L.floorY = H * 0.955; L.skirt = H * 0.845;
      L.shelf = { x: W * 0.03, w: W * 0.94 };
      L.scale = Math.min(1.25, W / 3 / 150, H * 0.295 / 205);
      [1, 2, 3].forEach(i => { const x = W * [0.185, 0.5, 0.815][i - 1]; L.spots['sill' + i] = { x, y: L.sillY }; L.spots['shelf' + i] = { x, y: L.shelfY }; });
      L.spots.floor1 = { x: W * 0.165, y: L.floorY }; L.spots.floor2 = { x: W * 0.445, y: L.floorY };
      const k = L.scale * 0.95; L.stool = { x: W * 0.71, y: L.floorY, k }; L.prof = { x: W * 0.905, y: L.floorY + 2, k }; L.cat = { x: W * 0.71, y: L.floorY + 7, k: k * 0.76 }; /* curled up under the stool */
      L.lamps = { shelf: { x: W * 0.08, w: W * 0.84, y: L.sillY + 32 }, floor: { x: W * 0.05, w: W * 0.54, y: L.shelfY + 30 } };
      L.tags = { sill: { x: W * 0.045, y: L.sillY + 7 }, shelf: { x: W * 0.045, y: L.shelfY + 7 }, floor: { x: W * 0.045, y: L.floorY + 6 } };
      L.disco = { x: W * 0.5, y: L.sillY + 62 };
    }
    return L;
  };

  A.partOfDay = h => h < 5.5 || h >= 20.5 ? 'night' : h < 8 ? 'dawn' : h < 17.5 ? 'day' : 'dusk';
  const SKY = {
    day: { top: '#59bdf0', low: '#d6f4ff', hill: ['#a8dc8a', '#7cc860', '#58b04a'], sun: '#fff3a8', glow: 'rgba(255,246,190,.55)' },
    dawn: { top: '#8cc6ee', low: '#ffe0c4', hill: ['#b9d69a', '#8fc474', '#6bac58'], sun: '#ffe08a', glow: 'rgba(255,214,150,.6)' },
    dusk: { top: '#7d6cc0', low: '#ffb27c', hill: ['#a98a86', '#7d8464', '#5a7350'], sun: '#ffcf6b', glow: 'rgba(255,176,102,.6)' },
    night: { top: '#1d2456', low: '#4a4f94', hill: ['#3d4a7a', '#2d3c62', '#22304f'], sun: '#fff6d5', glow: 'rgba(214,224,255,.35)' }
  };

  function wallpaper(c, W, H, id) {
    if (id === 'mint') {
      c.fillStyle = '#8fd8c4'; c.fillRect(0, 0, W, H); const s = 38, r = dice(4);
      for (let y = 0, n = 0; y < H; y += s, n++) for (let x = -(n % 2) * s * 0.5; x < W; x += s) { c.fillStyle = mix('#a5e4d2', '#82cfba', r()); c.beginPath(); c.roundRect(x + 1.6, y + 1.6, s - 3.2, s - 3.2, 5); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.roundRect(x + 6, y + 6, 10, 3.4, 2); c.fill(); }
    } else if (id === 'lemon') {
      c.fillStyle = '#fff3c0'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(250,200,62,.42)'; const s = 24; for (let x = 0; x < W; x += s * 2) c.fillRect(x, 0, s, H); for (let y = 0; y < H; y += s * 2) c.fillRect(0, y, W, s);
    } else if (id === 'night') {
      c.fillStyle = '#6b4479'; c.fillRect(0, 0, W, H); const r = dice(9); for (let y = 24, n = 0; y < H; y += 44, n++) for (let x = (n % 2) * 32 + 14; x < W; x += 64) star(c, x + r() * 8, y + r() * 8, 4 + r() * 4, r() < 0.7 ? '#f7ce68' : '#c79ad4', r());
    } else {
      c.fillStyle = '#f7a48c'; c.fillRect(0, 0, W, H); const s = 34; c.fillStyle = '#f29179'; for (let x = 0; x < W; x += s * 2) c.fillRect(x, 0, s, H);
      c.fillStyle = 'rgba(255,214,190,.75)'; for (let y = 26, n = 0; y < H; y += 50, n++) for (let x = s * 1.5 + (n % 2) * s * 2; x < W; x += s * 4) for (const a of [-0.6, 0.6]) { c.beginPath(); c.ellipse(x + a * 9, y, 7, 3.6, a, 0, TAU); c.fill(); }
    }
  }
  function grain(c, x, y, w, h, seed, col) { const r = dice(seed); c.strokeStyle = col; c.lineWidth = 1.5; c.lineCap = 'round'; for (let i = 0; i < w / 26; i++) { const gx = x + r() * w, gy = y + 3 + r() * (h - 6), len = 12 + r() * 34; c.beginPath(); c.moveTo(gx, gy); c.lineTo(Math.min(x + w - 4, gx + len), gy); c.stroke(); } }
  function plank(c, x, y, w, h, seed) { /* a thick wooden board seen from the front */
    c.fillStyle = 'rgba(70,24,10,.22)'; c.beginPath(); c.roundRect(x + 5, y + h - 2, w - 4, 12, 6); c.fill();
    outlined(c, box(x + 5, y - 9, w - 10, 13, 5), '#f0bb74', 3); outlined(c, box(x, y, w, h, 7), '#cf8640', 3.4);
    c.save(); c.clip(box(x, y, w, h, 7)); c.fillStyle = '#b06c2e'; c.fillRect(x, y + h * 0.68, w, h); c.fillStyle = '#e4a45c'; c.fillRect(x, y, w, 3.5); grain(c, x, y, w, h, seed, 'rgba(110,56,20,.5)'); c.restore();
  }
  function tree(c, x, y, r, col) { c.fillStyle = mix(col, '#5a3a22', 0.6); c.fillRect(x - r * 0.12, y - r * 0.4, r * 0.24, r); c.fillStyle = col; for (const [a, b, k] of [[-0.5, -0.8, 0.62], [0.5, -0.8, 0.62], [0, -1.3, 0.75], [0, -0.7, 0.7]]) { c.beginPath(); c.arc(x + a * r, y + b * r, r * k, 0, TAU); c.fill(); } }

  /* The parts that do not move are drawn once, in two layers, and reused every frame.
     roomBack is the wall and the view. roomMid is everything in front of the clouds. */
  A.roomBack = function (c, L, o) {
    const { W, H, win } = L, S = SKY[o.time];
    wallpaper(c, W, H, o.wall);
    /* panelling and floor */
    const wain = L.wide ? L.skirt - 84 : L.skirt - H * 0.085, tone = o.wall === 'night' ? '#d9c6dc' : '#fdeccb';
    c.fillStyle = tone; c.fillRect(0, wain, W, L.skirt - wain); c.strokeStyle = 'rgba(120,70,40,.28)'; c.lineWidth = 2; for (let x = 13; x < W; x += 26) { c.beginPath(); c.moveTo(x, wain + 10); c.lineTo(x, L.skirt); c.stroke(); }
    outlined(c, box(-8, wain - 4, W + 16, 11, 4), '#fff8e6', 3);
    c.fillStyle = '#b9703a'; c.fillRect(0, L.skirt, W, H - L.skirt);
    const n = Math.ceil(W / 74), r = dice(3); for (let i = -n; i < n * 2; i++) { const x0 = W / 2 + (i - n / 2) * 60, x1 = W / 2 + (i - n / 2) * 118; c.fillStyle = ['#c37a41', '#b56b35', '#cb8449'][(i + n * 3) % 3]; c.beginPath(); c.moveTo(x0, L.skirt); c.lineTo(x0 + 60, L.skirt); c.lineTo(x1 + 118, H + 2); c.lineTo(x1, H + 2); c.fill(); c.strokeStyle = 'rgba(88,38,16,.55)'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x0, L.skirt); c.lineTo(x1, H + 2); c.stroke(); const y = L.skirt + r() * (H - L.skirt), k = (y - L.skirt) / (H - L.skirt); c.beginPath(); c.moveTo(lerp(x0, x1, k), y); c.lineTo(lerp(x0 + 60, x1 + 118, k), y); c.stroke(); }
    outlined(c, box(-8, L.skirt - 13, W + 16, 17, 3), '#fff8e6', 3); c.fillStyle = 'rgba(80,30,12,.25)'; c.fillRect(0, L.skirt + 5, W, 9);
    /* window */
    const { x, y, w, h } = win; c.fillStyle = 'rgba(90,30,16,.2)'; c.beginPath(); c.roundRect(x - 8, y - 2, w + 26, h + 18, 16); c.fill();
    outlined(c, box(x - 10, y - 10, w + 20, h + 24, 14), '#fffaf0', 3.6);
    c.save(); c.beginPath(); c.roundRect(x, y, w, h + 10, 7); c.clip();
    let g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, S.top); g.addColorStop(1, S.low); c.fillStyle = g; c.fillRect(x, y, w, h + 12);
    const sx = x + w * 0.77, sy = y + h * (o.time === 'dusk' ? 0.52 : o.time === 'dawn' ? 0.46 : 0.25);
    g = c.createRadialGradient(sx, sy, 6, sx, sy, h * 0.62); g.addColorStop(0, S.glow); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x, y, w, h);
    if (o.time === 'night') { const q = dice(12); for (let i = 0; i < 46; i++) star(c, x + q() * w, y + q() * h * 0.7, 1.4 + q() * 3, '#fff8d8'); c.fillStyle = S.sun; c.beginPath(); c.arc(sx, sy, 21, 0, TAU); c.fill(); c.fillStyle = mix(S.top, S.low, 0.25); c.beginPath(); c.arc(sx + 9, sy - 6, 17, 0, TAU); c.fill(); }
    else { c.fillStyle = S.sun; c.beginPath(); c.arc(sx, sy, 22, 0, TAU); c.fill(); }
    S.hill.forEach((col, i) => { const by = y + h * (0.66 + i * 0.12); c.fillStyle = col; c.beginPath(); c.moveTo(x, y + h + 12); for (let q = 0; q <= 24; q++) c.lineTo(x + w * q / 24, by + Math.sin(q * (0.42 - i * 0.05) + i * 2.1) * h * 0.055); c.lineTo(x + w, y + h + 12); c.fill(); const q = dice(20 + i); if (i < 2) for (let k = 0; k < 5; k++) tree(c, x + w * (k + q()) / 5, by + h * 0.045, h * (0.06 + i * 0.03) * (0.8 + q() * 0.5), mix(col, '#2f7a3a', o.time === 'night' ? 0.12 : 0.36)); });
    c.restore();
  };

  A.roomMid = function (c, L, o) {
    const { W, H } = L, { x, y, w, h } = L.win;
    c.save(); c.beginPath(); c.roundRect(x, y, w, h + 10, 7); c.clip(); c.fillStyle = 'rgba(255,255,255,.16)'; for (const q of [0.1, 0.44, 0.78]) { c.beginPath(); c.moveTo(x + w * q, y + h + 10); c.lineTo(x + w * (q + 0.13), y); c.lineTo(x + w * (q + 0.19), y); c.lineTo(x + w * (q + 0.06), y + h + 10); c.fill(); } c.restore();
    for (const q of [1 / 3, 2 / 3]) outlined(c, box(x + w * q - 5, y - 2, 10, h + 14, 2), '#fffaf0', 2.8);
    outlined(c, box(x - 2, y + h * 0.3 - 4, w + 4, 9, 2), '#fffaf0', 2.8); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(box(x, y, w, h + 10, 7));
    /* curtains */
    for (const s of [-1, 1]) { const ex = s < 0 ? x - 16 : x + w + 16, cw = Math.min(62, w * 0.13), p = new Path2D(`M${ex} ${y - 12}L${ex - s * cw * 1.5} ${y - 12}Q${ex - s * cw * 1.2} ${y + h * 0.36} ${ex - s * cw * 0.22} ${y + h * 0.62}Q${ex - s * cw * 0.6} ${y + h * 0.8} ${ex - s * cw * 0.62} ${y + h + 8}L${ex} ${y + h + 8}Z`); outlined(c, p, '#ffd257', 3.2); c.save(); c.clip(p); c.strokeStyle = '#e9a92c'; c.lineWidth = 5; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(ex - s * cw * (0.2 + i * 0.36), y - 14); c.quadraticCurveTo(ex - s * cw * (0.15 + i * 0.28), y + h * 0.4, ex - s * cw * (0.02 + i * 0.05), y + h * 0.62); c.stroke(); } c.restore(); c.strokeStyle = INK; c.lineWidth = 3.2; c.stroke(p); outlined(c, box(ex - (s < 0 ? 2 : cw * 0.32), y + h * 0.59, cw * 0.34, 9, 4), '#f0684f', 2.6); }
    outlined(c, box(x - 26, y - 19, w + 52, 9, 5), '#b9703a', 3); for (const q of [x - 27, x + w + 27]) outlined(c, oval(q, y - 14.5, 7, 7), '#f0bb74', 3);
    /* boards */
    for (const q of [0.1, 0.9]) { const bx = L.shelf.x + L.shelf.w * q; outlined(c, new Path2D(`M${bx - 5} ${L.shelfY + 8}L${bx + 5} ${L.shelfY + 8}L${bx + 5} ${L.shelfY + 40}Q${bx} ${L.shelfY + 47} ${bx - 5} ${L.shelfY + 40}Z`), '#8c5226', 3); }
    plank(c, x - 24, L.sillY, w + 48, 19, 5); plank(c, L.shelf.x, L.shelfY, L.shelf.w, 19, 8);
    if (o.has('rug')) { const cx = L.wide ? W * 0.56 : W * 0.31, cy = L.floorY + 2, rx = L.wide ? W * 0.24 : W * 0.3, ry = L.wide ? 30 : H * 0.036; for (const [k, col] of [[1, '#e8594a'], [0.84, '#fff0cf'], [0.7, '#3aa695'], [0.48, '#ffcf45'], [0.26, '#e8594a']]) outlined(c, oval(cx, cy, rx * k, ry * k), col, k === 1 ? 3.2 : 1.6); }
    if (o.has('bunting')) { const cols = ['#f0684f', '#ffcf45', '#4fb7a5', '#f58fb0', '#7cc860'], m = Math.round(w / 40), by = y - 6; c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x - 10, by); c.quadraticCurveTo(x + w / 2, by + 46, x + w + 10, by); c.stroke(); for (let i = 0; i < m; i++) { const k = (i + 0.5) / m, px = lerp(x - 10, x + w + 10, k), py = by + 92 * k * (1 - k); c.save(); c.translate(px, py); c.rotate((0.5 - k) * 0.4); outlined(c, new Path2D('M-9 0Q-12 13 0 25Q12 13 9 0Z'), cols[i % 5], 2.4); c.strokeStyle = 'rgba(51,25,15,.4)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, 2); c.lineTo(0, 19); c.stroke(); c.restore(); } }
    for (const row of ['shelf', 'floor']) if (o.has(row === 'shelf' ? 'lampShelf' : 'lampFloor')) { const q = L.lamps[row], on = !o.off.includes(row); c.strokeStyle = INK; c.lineWidth = 2.6; for (const k of [0.15, 0.85]) { c.beginPath(); c.moveTo(q.x + q.w * k, q.y); c.lineTo(q.x + q.w * k, q.y - (L.wide && row === 'shelf' ? 60 : 16)); c.stroke(); } outlined(c, box(q.x, q.y - 3, q.w, 12, 6), '#e9eef0', 3); outlined(c, box(q.x + 8, q.y + 5, q.w - 16, 7, 3), on ? '#fff3b0' : '#9aa5a8', 2.4); }
    /* stool for the rooting jars */
    c.save(); c.translate(L.stool.x, L.stool.y); c.scale(L.stool.k, L.stool.k); c.fillStyle = 'rgba(70,24,10,.25)'; c.beginPath(); c.ellipse(4, 2, 50, 7, 0, 0, TAU); c.fill(); for (const s of [-1, 1]) outlined(c, new Path2D(`M${s * 26} -36L${s * 36} -36L${s * 43} 0L${s * 34} 0Z`), '#a9632c', 3); outlined(c, box(-33, -24, 66, 7, 2), '#8c5226', 2.6); outlined(c, box(-50, -43, 100, 12, 5), '#e4a45c', 3.2); c.restore();
  };

  A.crate = function (c, price) { /* a spot that is not open yet */
    c.fillStyle = 'rgba(70,24,10,.2)'; c.beginPath(); c.ellipse(3, 0, 42, 6, 0, 0, TAU); c.fill(); outlined(c, box(-36, -48, 72, 47, 4), '#c98a4b', 3.2);
    for (let i = 0; i < 3; i++) outlined(c, box(-36, -48 + i * 15.8, 72, 14.6, 3), ['#d89a58', '#c98a4b', '#ba7a3d'][i], 2.4); outlined(c, box(-33, -50, 9, 50, 2), '#a9632c', 2.4); outlined(c, box(24, -50, 9, 50, 2), '#a9632c', 2.4);
    outlined(c, box(-23, -36, 46, 21, 6), '#fff6dc', 2.6); A.coin(c, -12, -25.5, 6.4); c.fillStyle = INK; c.font = '800 15px Grandstander, system-ui, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(price, -3, -24.6);
  };
  A.emptySpot = function (c, glow) { outlined(c, oval(0, -1, 30, 6), glow ? '#ffe88a' : '#f7d9a8', 2.6); c.strokeStyle = 'rgba(120,70,40,.5)'; c.lineWidth = 1.6; c.stroke(oval(0, -1, 20, 3.6)); };

  A.lightTag = function (c, level, lamp) { /* small sign showing how bright a shelf is */
    outlined(c, box(0, -2, 58, 21, 6), '#fff6dc', 2.6);
    for (let i = 0; i < 3; i++) { const x = 11 + i * 18, on = i < level; c.save(); c.translate(x, 8.5); if (on) { c.strokeStyle = lamp && i === level - 1 ? '#8b5fd0' : '#ef9a1a'; c.lineWidth = 2; c.lineCap = 'round'; for (let k = 0; k < 8; k++) { const a = k * TAU / 8; c.beginPath(); c.moveTo(Math.cos(a) * 5.4, Math.sin(a) * 5.4); c.lineTo(Math.cos(a) * 7.4, Math.sin(a) * 7.4); c.stroke(); } } outlined(c, oval(0, 0, 4.2, 4.2), on ? (lamp && i === level - 1 ? '#c9a5ff' : '#ffc52e') : '#e6d3b0', on ? 1.6 : 1.2); c.restore(); }
  };

  A.cat = function (c, t, purr) {
    const b = Math.sin(t * (purr ? 3 : 1.5)) * 1.6; c.fillStyle = 'rgba(70,24,10,.22)'; c.beginPath(); c.ellipse(4, 0, 56, 8, 0, 0, TAU); c.fill();
    const body = new Path2D(`M-48 -4C-56 ${-34 - b} -20 ${-46 - b * 1.6} 8 ${-42 - b * 1.6}C40 ${-40 - b} 58 -20 48 -3Q0 5 -48 -4Z`); outlined(c, body, '#f4a24a', 3); c.save(); c.clip(body); c.fillStyle = '#d97f2b'; for (const x of [-6, 12, 30]) { c.beginPath(); c.ellipse(x, -42 - b, 4.4, 15, 0.3, 0, TAU); c.fill(); } c.fillStyle = 'rgba(140,60,16,.25)'; c.fillRect(-60, -11, 120, 20); c.restore(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(body);
    c.lineCap = 'round'; const tail = new Path2D('M46 -8C30 4 -6 5 -22 -3'); c.strokeStyle = INK; c.lineWidth = 15; c.stroke(tail); c.strokeStyle = '#f4a24a'; c.lineWidth = 9.4; c.stroke(tail); c.strokeStyle = '#fff3dd'; c.beginPath(); c.moveTo(-15, -1); c.lineTo(-22, -3); c.stroke();
    c.save(); c.translate(-34, -20 - b * 0.4); c.rotate(-0.1); for (const s of [-1, 1]) { outlined(c, new Path2D(`M${s * 5} -13L${s * 16} -25L${s * 18} -6Z`), '#f4a24a', 3); outlined(c, new Path2D(`M${s * 9} -13L${s * 14.5} -19L${s * 15.5} -9Z`), '#ffb3b0', 0); } outlined(c, oval(0, 0, 20, 16), '#f4a24a', 3); outlined(c, oval(0, 6, 9, 6.4), '#fff3dd', 0);
    c.strokeStyle = '#d97f2b'; c.lineWidth = 3; for (const x of [-5, 0, 5]) { c.beginPath(); c.moveTo(x, -13); c.lineTo(x * 0.8, -8); c.stroke(); } c.strokeStyle = INK; c.lineWidth = 2.3; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 8, -2, 3.8, purr ? Math.PI * 1.1 : 0.2, purr ? Math.PI * 1.9 : Math.PI - 0.2); c.stroke(); c.lineWidth = 1.4; c.beginPath(); c.moveTo(s * 11, 5); c.lineTo(s * 23, 3); c.moveTo(s * 11, 7.4); c.lineTo(s * 22, 9); c.stroke(); c.lineWidth = 2.3; }
    outlined(c, new Path2D('M-2.6 2.4L2.6 2.4L0 5.4Z'), '#f0684f', 1.4); c.beginPath(); c.moveTo(-3.6, 8); c.quadraticCurveTo(-1.8, 10, 0, 7); c.quadraticCurveTo(1.8, 10, 3.6, 8); c.lineWidth = 1.7; c.stroke(); c.restore();
  };

  /* Clouds go behind the plants, so they are drawn between the back wall and everything else. */
  A.roomSky = function (c, L, t, time) {
    const { x, y, w, h } = L.win; c.save(); c.beginPath(); c.rect(x, y, w, h * 0.62); c.clip();
    c.fillStyle = time === 'night' ? 'rgba(130,138,200,.5)' : time === 'dusk' ? 'rgba(255,220,214,.85)' : 'rgba(255,255,255,.94)';
    for (const [o, cy, k, sp] of [[0.1, 0.17, 1, 5], [0.55, 0.42, 0.75, 3.4], [0.85, 0.12, 0.8, 4.2]]) { const cx = x - 60 + ((o * (w + 120) + t * sp) % (w + 120)), py = y + h * cy; for (const [a, b, q] of [[-22, 3, 11], [-7, -4, 15], [11, -1, 13], [25, 4, 9]]) { c.beginPath(); c.arc(cx + a * k, py + b * k, q * k, 0, TAU); c.fill(); } c.fillRect(cx - 24 * k, py + 3 * k, 50 * k, 10 * k); }
    c.restore();
  };

  A.lampGlow = function (c, L, o) {
    for (const row of ['shelf', 'floor']) if (o.has(row === 'shelf' ? 'lampShelf' : 'lampFloor') && !o.off.includes(row)) { const q = L.lamps[row], low = row === 'shelf' ? L.shelfY : L.floorY, g = c.createLinearGradient(0, q.y, 0, low); g.addColorStop(0, 'rgba(255,244,176,.8)'); g.addColorStop(1, 'rgba(255,226,236,.12)'); c.fillStyle = g; c.beginPath(); c.moveTo(q.x + 8, q.y + 12); c.lineTo(q.x + q.w - 8, q.y + 12); c.lineTo(q.x + q.w + 14, low); c.lineTo(q.x - 14, low); c.fill(); }
  };

  /* Lights and shade that lie on top of everything. */
  A.roomFront = function (c, L, t, o) {
    const { W, H, win } = L, night = o.time === 'night';
    if (night || o.time === 'dusk') { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = night ? '#b3b0e2' : '#ffe3cd'; c.fillRect(0, 0, W, H); c.restore(); }
    else { c.save(); c.globalAlpha = 0.1 + Math.sin(t * 0.3) * 0.02; c.fillStyle = '#fff3a0'; for (const q of [0.06, 0.4, 0.74]) { c.beginPath(); c.moveTo(win.x + win.w * q, win.y); c.lineTo(win.x + win.w * (q + 0.2), win.y); c.lineTo(win.x + win.w * (q + 0.2) - H * 0.26, H * 0.93); c.lineTo(win.x + win.w * q - H * 0.36, H * 0.93); c.fill(); } c.restore();
      c.fillStyle = '#fffbe0'; for (let i = 0; i < 14; i++) { const p = (t * 0.02 + i * 0.137) % 1; c.globalAlpha = 0.55 * Math.sin(p * Math.PI); c.beginPath(); c.arc(W * ((i * 0.31 + Math.sin(t * 0.13 + i) * 0.03) % 1), H * (0.95 - p * 0.8), 1.5, 0, TAU); c.fill(); } c.globalAlpha = 1; }
    if (o.has('fairy')) { const n = Math.round(W / 38), cols = ['#ffe27a', '#ff9d8a', '#9fe8ff', '#c8f58a']; c.strokeStyle = '#3f5a34'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i <= n * 4; i++) c.lineTo(W * i / (n * 4), 5 + Math.abs(Math.sin(i / (n * 4) * Math.PI * 4)) * 15); c.stroke(); for (let i = 0; i < n; i++) { const k = (i + 0.5) / n, x = W * k, y = 9 + Math.abs(Math.sin(k * Math.PI * 4)) * 15, a = 0.6 + 0.4 * Math.sin(t * 2.2 + i * 1.9); if (night || o.time === 'dusk') { c.globalAlpha = a * 0.45; c.fillStyle = cols[i % 4]; c.beginPath(); c.arc(x, y + 5, 15, 0, TAU); c.fill(); c.globalAlpha = 1; } outlined(c, oval(x, y + 5, 3.8, 5.2), mix(cols[i % 4], '#ffffff', a * 0.5), 1.8); } }
    if (o.has('disco')) { const d = L.disco; c.save(); c.globalAlpha = night ? 0.42 : 0.24; for (let i = 0; i < 20; i++) { const a = i * 2.4 + t * 0.25, r = 60 + (i * 53) % (W * 0.5); c.fillStyle = ['#fff', '#ffd6ec', '#d8fbff', '#fff6c4'][i % 4]; c.beginPath(); c.ellipse(d.x + Math.cos(a) * r, d.y + 40 + Math.sin(a) * r * 0.8, 8, 5.4, a, 0, TAU); c.fill(); } c.restore();
      c.strokeStyle = INK; c.lineWidth = 2.6; c.beginPath(); c.moveTo(d.x, L.wide ? 0 : L.sillY + 18); c.lineTo(d.x, d.y - 18); c.stroke(); const ball = oval(d.x, d.y, 20, 20); outlined(c, ball, '#c9d6e6', 3); c.save(); c.clip(ball); for (let y = -3; y <= 2; y++) for (let x = -4; x <= 4; x++) { const tw = Math.sin(t * 2 + x * 2.1 + y * 3.7); c.fillStyle = tw > 0.5 ? '#ffffff' : tw > 0 ? '#e7f0fb' : tw > -0.6 ? '#b3c4dc' : '#8fa2c4'; c.fillRect(d.x + x * 6.4 + ((t * 6) % 6.4) - 3, d.y + y * 6.4 + 0.6, 5.4, 5.4); } c.restore(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(ball); }
  };
})(globalThis.Rootmates = globalThis.Rootmates || {});
