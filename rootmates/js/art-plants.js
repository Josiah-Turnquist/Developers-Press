/* Draws every plant, pot, face, bug and jar. Everything is original and drawn in code, so a leaf can
   really unfurl, droop and turn yellow. Sizes are in "garden units": a small pot is about 54 units wide. */
(function (G) {
  'use strict';
  const A = G.art = {};
  const INK = A.INK = '#33190f', TAU = Math.PI * 2;
  const clamp = A.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = A.lerp = (a, b, t) => a + (b - a) * t;
  const smooth = A.smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

  /* The same seed always gives the same numbers, so a plant looks the same every time you visit. */
  A.dice = function (seed) {
    let a = (seed * 2654435761) >>> 0;
    return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  };
  const one = (seed, n) => A.dice(seed * 31 + n * 977 + 7)();

  const rgb = h => { h = h.replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
  const mix = A.mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(lerp(v, y[i], clamp(t, 0, 1))).toString(16).padStart(2, '0')).join(''); };

  const outlined = A.outlined = (c, path, fill, w = 2.6) => { c.fillStyle = fill; c.fill(path); if (w) { c.strokeStyle = INK; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.stroke(path); } };
  const oval = A.oval = (x, y, rx, ry, r = 0) => { const p = new Path2D(); p.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), r, 0, TAU); return p; };
  A.box = (x, y, w, h, r) => { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; };
  A.star = function (c, x, y, r, color, spin = 0) {
    c.save(); c.translate(x, y); c.rotate(spin); c.fillStyle = color; c.beginPath();
    for (let i = 0; i < 4; i++) { const a = i * TAU / 4; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); c.quadraticCurveTo(0, 0, Math.cos(a + TAU / 4) * r, Math.sin(a + TAU / 4) * r); }
    c.fill(); c.restore();
  };

  /* ================= Leaves =================
     Each shape grows up from 0,0 (where the stem joins) to a tip at 0,-L. */
  const bez = (p, t) => { const u = 1 - t; return [0, 1].map(i => u * u * u * p[0][i] + 3 * u * u * t * p[1][i] + 3 * u * t * t * p[2][i] + t * t * t * p[3][i]); };

  const SHAPES = {
    heart(L, W) {
      return new Path2D(`M0 0C${-0.1 * W} ${0.15 * L} ${-0.44 * W} ${0.17 * L} ${-0.51 * W} ${-0.1 * L}C${-0.58 * W} ${-0.44 * L} ${-0.2 * W} ${-0.7 * L} ${0.02 * W} ${-L}C${0.2 * W} ${-0.7 * L} ${0.6 * W} ${-0.42 * L} ${0.51 * W} ${-0.1 * L}C${0.44 * W} ${0.17 * L} ${0.1 * W} ${0.15 * L} 0 0Z`);
    },
    oval(L, W) { return new Path2D(`M0 0C${-0.62 * W} ${-0.1 * L} ${-0.6 * W} ${-0.74 * L} 0 ${-L}C${0.6 * W} ${-0.74 * L} ${0.62 * W} ${-0.1 * L} 0 0Z`); },
    lance(L, W) { return new Path2D(`M0 0C${-0.7 * W} ${-0.2 * L} ${-0.56 * W} ${-0.68 * L} ${0.03 * W} ${-L}C${0.56 * W} ${-0.68 * L} ${0.7 * W} ${-0.2 * L} 0 0Z`); },
    coin(L) { return oval(0, -0.1 * L, L * 0.5, L * 0.47); },
    sword(L, W) { return new Path2D(`M${-0.3 * W} 2C${-0.52 * W} ${-0.3 * L} ${-0.6 * W} ${-0.62 * L} ${-0.12 * W} ${-0.94 * L}L${0.05 * W} ${-L}L${0.2 * W} ${-0.93 * L}C${0.58 * W} ${-0.6 * L} ${0.5 * W} ${-0.3 * L} ${0.3 * W} 2Z`); },
    arrow(L, W) {
      const p = new Path2D(), n = 16; p.moveTo(0, 0.03 * L);
      for (const s of [-1, 1]) {
        const pts = [], edge = [[0.52 * W, -0.04 * L], [0.5 * W, -0.36 * L], [0.2 * W, -0.62 * L], [0, -L]];
        for (let i = 0; i <= n; i++) { const t = i / n, q = bez(edge, t); pts.push([s * (q[0] + Math.sin(t * TAU * 2.5) * 0.028 * W * (1 - t)), q[1]]); }
        if (s < 0) { p.bezierCurveTo(-0.06 * W, 0.14 * L, -0.2 * W, 0.36 * L, -0.32 * W, 0.35 * L); p.bezierCurveTo(-0.46 * W, 0.32 * L, -0.54 * W, 0.1 * L, pts[0][0], pts[0][1]); pts.slice(1).forEach(q => p.lineTo(q[0], q[1])); }
        else { pts.reverse().slice(1).forEach(q => p.lineTo(q[0], q[1])); p.bezierCurveTo(0.54 * W, 0.1 * L, 0.46 * W, 0.32 * L, 0.32 * W, 0.35 * L); p.bezierCurveTo(0.2 * W, 0.36 * L, 0.06 * W, 0.14 * L, 0, 0.03 * L); }
      }
      p.closePath(); return p;
    },
    monstera(L, W, splits) {
      const p = new Path2D(), lobe = [[0, 0], [0.12 * W, 0.17 * L], [0.47 * W, 0.2 * L], [0.54 * W, -0.08 * L]], edge = [[0.54 * W, -0.08 * L], [0.62 * W, -0.46 * L], [0.26 * W, -0.78 * L], [0, -L]];
      const cuts = [0.2, 0.42, 0.63, 0.03].slice(0, splits), half = 0.032;
      const side = s => {
        const out = [['m', bez(lobe, 0)]], off = s > 0 ? 0.035 : 0;
        for (let i = 1; i <= 10; i++) out.push(['l', bez(lobe, i / 10)]);
        let t = 0; const marks = cuts.map(c => c + off).sort((a, b) => a - b);
        for (const m of marks) {
          for (; t < m - half; t += 0.05) out.push(['l', bez(edge, t)]);
          const a = bez(edge, Math.max(0, m - half)), b = bez(edge, m + half), mid = bez(edge, m), inner = [mid[0] * 0.3, mid[1] + 0.13 * L];
          out.push(['l', a], ['q', [mid[0] * 0.6, a[1] + 0.05 * L], inner], ['q', [mid[0] * 0.68, b[1] + 0.02 * L], b]); t = m + half + 0.02;
        }
        for (; t < 1; t += 0.05) out.push(['l', bez(edge, t)]);
        out.push(['l', [0, -L]]);
        return out.map(o => [o[0], ...o.slice(1).map(q => [q[0] * s, q[1]])]);
      };
      const draw = o => { if (o[0] === 'q') p.quadraticCurveTo(o[1][0], o[1][1], o[2][0], o[2][1]); else p.lineTo(o[1][0], o[1][1]); };
      const left = side(-1), right = side(1);
      p.moveTo(0, 0); left.forEach(draw);
      /* walk the right side backwards, from tip to base */
      let at = right.length - 1;
      while (at > 0) {
        const o = right[at], prev = right[at - 1], end = prev[prev.length - 1];
        if (o[0] === 'q') p.quadraticCurveTo(o[1][0], o[1][1], end[0], end[1]); else p.lineTo(end[0], end[1]);
        at--;
      }
      p.closePath(); return p;
    }
  };

  function blob(c, x, y, len, wid, ang, r) {
    c.save(); c.translate(x, y); c.rotate(ang); c.beginPath();
    for (let i = 0; i <= 9; i++) { const a = i / 9 * TAU, k = 0.72 + r() * 0.5; c.lineTo(Math.cos(a) * len * k, Math.sin(a) * wid * k); }
    c.closePath(); c.fill(); c.restore();
  }

  function paintLeaf(c, leaf, L, W, o) {
    const r = A.dice(o.seed), K = leaf.kind, path = SHAPES[K](L, W, o.splits || 0);
    let base = leaf.base, dark = leaf.dark, light = leaf.light, vein = leaf.vein, splash = leaf.splash;
    if (o.fresh) { base = mix(base, light, 0.55 * o.fresh); dark = mix(dark, base, 0.5 * o.fresh); if (leaf.edge) splash = mix(splash, leaf.edge, 0.7 * o.fresh); }
    if (o.pale) { base = mix(base, '#d8e08c', 0.55 * o.pale); dark = mix(dark, '#b5c06a', 0.5 * o.pale); }
    if (o.yellow) { const y = o.yellow; base = mix(base, '#f5cf3d', y); dark = mix(dark, '#d79a26', y); light = mix(light, '#ffe98a', y); vein = mix(vein, '#c98f22', y); splash = mix(splash, '#fbe9a0', y); }
    c.fillStyle = base; c.fill(path);
    c.save(); c.clip(path);
    if (K !== 'sword') { /* the half away from the window sits in shade */
      c.fillStyle = dark; c.globalAlpha = 0.75; c.beginPath(); c.moveTo(0, L * 0.4); c.quadraticCurveTo(W * 0.1, -L * 0.5, 0, -L); c.lineTo(W, -L); c.lineTo(W, L * 0.4); c.fill();
      c.globalAlpha = 0.6; c.fillStyle = light; c.beginPath(); c.ellipse(-W * 0.3, -L * 0.42, W * 0.12, L * 0.3, 0.16, 0, TAU); c.fill(); c.globalAlpha = 1;
    }
    c.fillStyle = splash;
    const amt = leaf.amount * (o.lively ?? 1);
    if (leaf.pattern === 'streak') for (let i = 0; i < 7 * amt + 2; i++) { const s = r() < 0.5 ? -1 : 1; blob(c, s * W * (0.1 + r() * 0.3), -L * (0.12 + r() * 0.6), L * (0.06 + r() * 0.1), W * 0.045, -Math.PI / 2 + s * 0.75, r); }
    if (leaf.pattern === 'marble') for (let i = 0; i < 26 * amt; i++) { const s = r() < 0.5 ? -1 : 1; blob(c, s * W * r() * 0.46, -L * (r() * 0.95 - 0.08), L * (0.07 + r() * 0.13), W * (0.05 + r() * 0.09), -Math.PI / 2 + s * 0.8, r); }
    if (leaf.pattern === 'speckle') { for (let i = 0; i < 70 * amt; i++) blob(c, W * (r() - 0.5) * 1.05, -L * (r() * 1.1 - 0.15), 0.8 + r() * r() * L * 0.055, 0.8 + r() * L * 0.026, r() * 3, r); for (let i = 0; i < 4; i++) blob(c, W * (r() - 0.5) * 0.9, -L * r() * 0.8, L * 0.13, W * 0.09, r() * 3, r); }
    if (leaf.pattern === 'sector') { const s = r() < 0.5 ? -1 : 1, reach = r(); if (reach > 0.55) { c.beginPath(); c.moveTo(0, L * 0.35); for (let i = 0; i <= 8; i++) c.lineTo(s * W * (r() * 0.13 - 0.03), L * 0.3 - i * L * 1.3 / 8); c.lineTo(s * W, -L); c.lineTo(s * W, L * 0.35); c.fill(); } for (let i = 0; i < 11; i++) blob(c, W * (r() - 0.5), -L * (r() * 1.1 - 0.2), L * (0.03 + r() * 0.09), W * (0.03 + r() * 0.07), r() * 3, r); }
    if (leaf.pattern === 'margin') { c.strokeStyle = splash; c.lineWidth = W * 0.42; c.stroke(path); c.strokeStyle = leaf.edge; c.globalAlpha = 0.8; c.lineWidth = W * 0.16; c.stroke(path); c.globalAlpha = 1; }
    if (leaf.pattern === 'fleck') for (let i = 0; i < 12; i++) blob(c, W * (r() - 0.5) * 0.8, -L * (0.1 + r() * 0.75), 1 + r() * 1.1, 0.8, r() * 3, r);
    if (leaf.pattern === 'bands') {
      c.strokeStyle = dark; c.lineWidth = 3.2; c.lineCap = 'round';
      for (let y = 6; y < L; y += 7.5 + r() * 3) { c.globalAlpha = 0.55 + r() * 0.35; c.beginPath(); c.moveTo(-W * 0.5, -y); for (let x = -0.5; x <= 0.5; x += 0.2) c.lineTo(W * x, -y - (r() - 0.5) * 6); c.stroke(); }
      c.globalAlpha = 1; c.strokeStyle = splash; c.lineWidth = W * 0.42; c.stroke(path);
      c.globalAlpha = 0.35; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-W * 0.12, -L * 0.5, 1.6, L * 0.33, 0.02, 0, TAU); c.fill(); c.globalAlpha = 1;
    }
    /* Veins */
    c.strokeStyle = vein; c.lineCap = 'round';
    if (K === 'arrow') {
      c.lineWidth = L * 0.05; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -L * 0.92); c.stroke();
      c.lineWidth = L * 0.034; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(s * W * 0.18, L * 0.1, s * W * 0.32, L * 0.3); c.stroke(); for (let i = 0; i < 5; i++) { const y = -L * (0.02 + i * 0.165); c.beginPath(); c.moveTo(0, y); c.quadraticCurveTo(s * W * 0.26, y - L * 0.03, s * W * (0.5 - i * 0.06), y - L * 0.16); c.stroke(); } }
      c.strokeStyle = splash === '#fff' ? light : splash; c.globalAlpha = 0.75; c.lineWidth = 3.4; c.stroke(path); c.globalAlpha = 1;
    } else if (K === 'coin') {
      c.lineWidth = 1.1; for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.62; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * L * 0.4, Math.sin(a) * L * 0.42); c.stroke(); }
      c.fillStyle = '#eefbd0'; c.beginPath(); c.arc(0, 0, L * 0.075, 0, TAU); c.fill();
    } else if (K !== 'sword') {
      c.lineWidth = Math.max(1.3, L * 0.03); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -L * 0.9); c.stroke();
      c.lineWidth = Math.max(0.9, L * 0.018); c.globalAlpha = 0.85;
      const n = K === 'lance' ? 5 : K === 'oval' ? 0 : K === 'monstera' ? 5 : 4;
      for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const y = -L * (0.03 + i * 0.16); c.beginPath(); c.moveTo(0, y); c.quadraticCurveTo(s * W * 0.2, y - L * 0.05, s * W * (0.44 - i * 0.05), y - L * (K === 'lance' ? 0.24 : 0.17)); c.stroke(); }
      c.globalAlpha = 1;
    }
    if (o.crisp) { c.strokeStyle = '#a8672c'; c.globalAlpha = 0.9; c.lineWidth = L * 0.09 * o.crisp; c.save(); c.beginPath(); c.rect(-W, -L * 1.1, W * 2, L * (0.25 + 0.4 * o.crisp)); c.clip(); c.stroke(path); c.restore(); c.globalAlpha = 1; }
    if (K === 'oval' || K === 'heart') { c.strokeStyle = '#fff'; c.globalAlpha = 0.5; c.lineWidth = L * 0.045; c.beginPath(); c.moveTo(-W * 0.3, -L * 0.28); c.quadraticCurveTo(-W * 0.34, -L * 0.48, -W * 0.2, -L * 0.62); c.stroke(); c.globalAlpha = 1; }
    c.restore();
    if (K === 'monstera' && o.splits >= 3) for (const s of [-1, 1]) for (const y of [0.16, 0.36, 0.55]) { /* little windows beside the rib */
      const h = oval(s * W * 0.115, -L * y - L * 0.03, W * 0.03, L * 0.045, s * 0.5);
      c.save(); c.globalCompositeOperation = 'destination-out'; c.fill(h); c.restore(); c.strokeStyle = INK; c.lineWidth = 1.7; c.stroke(h);
    }
    c.strokeStyle = INK; c.lineWidth = o.ink || 2.7; c.lineJoin = 'round'; c.stroke(path);
  }

  /* Leaves are painted once, kept, and reused, so a full greenhouse stays smooth on a phone. */
  let shelf = new Map(), detail = 2;
  A.setDetail = d => { d = clamp(d, 1, 3.2); if (Math.abs(d - detail) > 0.05) { detail = d; shelf = new Map(); } };
  function leafPic(leafId, leaf, L, W, o) {
    const key = [leafId, Math.round(L), Math.round(W), o.seed, o.splits | 0, o.fresh, o.pale, o.yellow, o.crisp].join();
    let s = shelf.get(key);
    if (!s) {
      if (shelf.size > 700) shelf.clear();
      const pad = 5, up = L + pad, down = L * 0.42 + pad, half = Math.max(W, L * 0.5) * 0.62 + pad, cv = document.createElement('canvas');
      cv.width = Math.ceil(half * 2 * detail); cv.height = Math.ceil((up + down) * detail);
      const c = cv.getContext('2d'); c.scale(detail, detail); c.translate(half, up); paintLeaf(c, leaf, L, W, o);
      s = { cv, x: -half, y: -up, w: cv.width / detail, h: cv.height / detail }; shelf.set(key, s);
    }
    return s;
  }
  const steps = (v, n) => Math.round(clamp(v, 0, 1) * n) / n;
  function putLeaf(c, sp, x, y, ang, sx, sy, L, W, o) {
    const pic = leafPic(sp.id, sp.leaf, L, W, o);
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(sx, sy); c.drawImage(pic.cv, pic.x, pic.y, pic.w, pic.h); c.restore();
  }
  function stem(c, pts, color, w) {
    c.lineCap = c.lineJoin = 'round';
    for (const [col, wid] of [[INK, w + 4], [color, w]]) { c.strokeStyle = col; c.lineWidth = wid; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); if (pts.length === 3) c.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); else pts.slice(1).forEach(p => c.lineTo(p[0], p[1])); c.stroke(); }
  }

  /* ================= Pots ================= */
  const POT = A.POT = [{ w: 58, h: 50 }, { w: 70, h: 57 }, { w: 82, h: 64 }];
  A.potSize = size => { const a = POT[Math.floor(size)], b = POT[Math.min(2, Math.ceil(size))], t = size % 1; return { w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t) }; };

  function potBody(w, h) { const b = w * 0.36, t = w * 0.47; return new Path2D(`M${-t} ${-h + 8}L${-b} ${-5}Q${-b + 1} 0 ${-b + 7} 0L${b - 7} 0Q${b - 1} 0 ${b} ${-5}L${t} ${-h + 8}Z`); }

  A.pot = function (c, id, size, soil) {
    const P = G.POTS[id], { w, h } = A.potSize(size), hw = w / 2, body = potBody(w, h);
    /* saucer */
    outlined(c, A.box(-w * 0.44, -4, w * 0.88, 8, 4), P.shade, 2.6);
    if (P.pattern === 'kitty') for (const s of [-1, 1]) { outlined(c, new Path2D(`M${s * hw * 0.98} ${-h + 4}L${s * hw * 0.86} ${-h - 17}L${s * hw * 0.36} ${-h - 2}Z`), P.color); outlined(c, new Path2D(`M${s * hw * 0.84} ${-h}L${s * hw * 0.78} ${-h - 9}L${s * hw * 0.56} ${-h - 1}Z`), '#ff9fb0', 0); }
    outlined(c, body, P.color, 0);
    c.save(); c.clip(body);
    if (P.pattern === 'stripe') { c.fillStyle = '#fff4cf'; for (let i = -3; i <= 3; i += 2) c.fillRect(i * w * 0.09 - w * 0.045, -h, w * 0.09, h); }
    if (P.pattern === 'dots') { c.fillStyle = '#fff'; for (let y = 0; y < 5; y++) for (let x = -3; x <= 3; x++) { c.beginPath(); c.arc((x + (y % 2) / 2) * w * 0.17, -5 - y * 11, 2.6, 0, TAU); c.fill(); } }
    if (P.pattern === 'moon') { c.fillStyle = '#ffe28a'; for (const q of [[-0.33, 0.2], [0.34, 0.62], [-0.36, 0.66], [0.3, 0.18], [0, 0.1]]) A.star(c, q[0] * w, -q[1] * h, 4, '#ffe28a'); }
    if (P.pattern === 'gold' || P.pattern === 'drip') {
      const col = P.pattern === 'gold' ? '#f1b930' : '#f3fbff', p = new Path2D(); p.moveTo(-hw, -h); p.lineTo(-hw, -h + 16);
      const n = 6, d = [20, 13, 24, 15, 27, 17]; for (let i = 0; i < n; i++) { const x0 = -hw + i * w / n, x1 = x0 + w / n; p.lineTo(x0, -h + 15); p.bezierCurveTo(x0 + 1, -h + d[i] + 4, x1 - 1, -h + d[i] + 4, x1, -h + 15); } p.lineTo(hw, -h); p.closePath(); outlined(c, p, col, 1.8);
    }
    c.fillStyle = P.shade; c.globalAlpha = 0.55; c.beginPath(); c.moveTo(hw * 0.52, -h); c.quadraticCurveTo(hw * 0.6, -h * 0.4, hw * 0.3, 2); c.lineTo(w, 2); c.lineTo(w, -h); c.fill();
    c.globalAlpha = 0.45; c.fillRect(-w, -h + 8, w * 2, 6); /* shadow under the rim */
    c.globalAlpha = 0.7; c.fillStyle = P.light; c.beginPath(); c.ellipse(-hw * 0.7, -h * 0.4, 2.6, h * 0.22, 0.12, 0, TAU); c.fill();
    c.restore(); c.strokeStyle = INK; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke(body);
    /* rim, with the soil showing inside it. Wet soil is dark, dry soil is pale. */
    outlined(c, oval(0, -h, hw * 0.98, 7), P.shade, 3);
    outlined(c, oval(0, -h + 0.5, hw * 0.86, 5), mix('#b98d5e', '#3b2114', soil == null ? 0.6 : soil), 1.6);
    if (soil != null && soil < 0.16) { c.strokeStyle = '#7d5a37'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(-hw * 0.5, -h + 1); c.lineTo(-hw * 0.3, -h - 1); c.lineTo(-hw * 0.14, -h + 2); c.moveTo(hw * 0.2, -h + 2); c.lineTo(hw * 0.42, -h); c.stroke(); }
    const rim = new Path2D(`M${-hw * 0.98} ${-h}C${-hw * 0.8} ${-h + 9} ${hw * 0.8} ${-h + 9} ${hw * 0.98} ${-h}L${hw * 0.98} ${-h + 8}C${hw * 0.8} ${-h + 17} ${-hw * 0.8} ${-h + 17} ${-hw * 0.98} ${-h + 8}Z`);
    outlined(c, rim, P.pattern === 'gold' ? '#f1b930' : P.light, 3);
  };

  /* ================= Faces ================= */
  A.face = function (c, look, mood, w, h, o = {}) {
    const k = w / 58 * 1.08, y0 = -h * 0.37;
    c.save(); c.translate(0, y0); c.scale(k, k); c.lineCap = c.lineJoin = 'round';
    const blink = o.blink || 0, lx = (o.lookX || 0) * 1.8, ly = (o.lookY || 0) * 1.8;
    const sad = mood === 'thirsty' || mood === 'sick' || mood === 'soggy';
    const size = { round: [5.6, 6.8], big: [6.6, 7.8], narrow: [5.8, 4.4], lash: [5.6, 6.6], happy: [5.4, 6.4], lid: [6, 6.8] }[look.eye] || [5.6, 6.8];
    /* cheeks */
    c.fillStyle = mood === 'soggy' ? '#7fbf9a' : mood === 'sick' ? '#b9c27a' : '#ff6f7d'; c.globalAlpha = sad ? 0.5 : 0.45;
    for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 15.5, 6, 4, 2.7, 0, 0, TAU); c.fill(); } c.globalAlpha = 1;
    for (const s of [-1, 1]) {
      c.save(); c.translate(s * 8.6, -1);
      const joy = mood === 'happy' && (look.eye === 'happy' || o.joy);
      if (o.asleep || joy || blink > 0.85) { c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); if (joy && !o.asleep) c.arc(0, 3, 5, Math.PI * 1.12, Math.PI * 1.88); else c.arc(0, -2, 5, Math.PI * 0.14, Math.PI * 0.86); c.stroke(); }
      else {
        const rx = size[0], ry = size[1] * (1 - blink * 0.8), e = oval(0, 0, rx, ry);
        outlined(c, e, '#fffdf6', 2.2); c.save(); c.clip(e);
        const pr = mood === 'happy' ? 4 : mood === 'thirsty' ? 2.7 : 3.4;
        c.fillStyle = '#2a140c'; c.beginPath(); c.arc(lx, ly + (sad ? 1.4 : 0.3), pr, 0, TAU); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(lx - 1.2, ly - 1.2 + (sad ? 1.4 : 0.3), 1.3, 0, TAU); c.fill(); if (mood === 'happy') { c.beginPath(); c.arc(lx + 1.5, ly + 1.6, 0.8, 0, TAU); c.fill(); }
        const lid = sad ? 0.52 : look.eye === 'lid' ? 0.42 : mood === 'peckish' ? 0.2 : 0;
        if (lid) { c.fillStyle = o.lid || '#c2632f'; c.fillRect(-9, -ry - 1, 18, ry * 2 * lid + 1); c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(-9, -ry + ry * 2 * lid); c.lineTo(9, -ry + ry * 2 * lid); c.stroke(); }
        c.restore();
      }
      if (look.eye === 'lash') { c.strokeStyle = INK; c.lineWidth = 1.8; for (const a of [0.2, 0.62, 1.04]) { const q = -Math.PI / 2 + s * a * 1.1 + s * 0.35; c.beginPath(); c.moveTo(Math.cos(q) * size[0], Math.sin(q) * size[1]); c.lineTo(Math.cos(q) * (size[0] + 3.4), Math.sin(q) * (size[1] + 3.4)); c.stroke(); } }
      const brow = sad ? 'worry' : mood === 'itchy' ? 'cross' : look.brow;
      if (brow !== 'none') { c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); const by = -size[1] - 3.6, tilt = { worry: -2.6, cross: 3, flat: 0, arch: 0 }[brow]; if (brow === 'arch') { c.moveTo(-s * 4.4, by + 1); c.quadraticCurveTo(s * 1, by - 3.4, s * 5, by + 0.4); } else { c.moveTo(-s * 4.4, by + tilt); c.lineTo(s * 4.4, by - tilt * 0.6); } c.stroke(); }
      c.restore();
    }
    /* mouth */
    c.translate(0, 8.6); c.strokeStyle = INK; c.lineWidth = 2.3;
    const kind = o.asleep ? 'doze' : { thirsty: 'pant', soggy: 'wave', sick: 'wave', itchy: 'grit', peckish: 'oh' }[mood] || (mood === 'happy' && look.mouth !== 'line' ? 'joy' : look.mouth);
    const line = f => { c.beginPath(); f(); c.stroke(); };
    if (kind === 'joy' || kind === 'open' || kind === 'pant') { const mw = kind === 'joy' ? 6.6 : 5, mh = kind === 'joy' ? 7 : 5.4, m = new Path2D(`M${-mw} -1.5Q0 0.4 ${mw} -1.5Q${mw - 0.6} ${mh} 0 ${mh}Q${-mw + 0.6} ${mh} ${-mw} -1.5Z`); outlined(c, m, '#7c1f22', 2.2); c.save(); c.clip(m); c.fillStyle = '#ff7f86'; c.beginPath(); c.ellipse(0, mh, 4, 3, 0, 0, TAU); c.fill(); c.restore(); if (kind === 'pant') outlined(c, new Path2D('M-2.6 3L-2.6 8Q0 11.6 2.6 8L2.6 3Z'), '#ff8a90', 1.7); }
    if (kind === 'grin') line(() => { c.moveTo(-6.5, -1); c.quadraticCurveTo(0, 6.4, 6.5, -1); });
    if (kind === 'small') line(() => { c.moveTo(-3.4, 0); c.quadraticCurveTo(0, 3.4, 3.4, 0); });
    if (kind === 'smirk') line(() => { c.moveTo(-4, 1.6); c.quadraticCurveTo(3, 3.4, 6, -1.6); });
    if (kind === 'line') line(() => { c.moveTo(-4, 0.8); c.lineTo(4, 0.8); });
    if (kind === 'wave') line(() => { c.moveTo(-6, 2); c.quadraticCurveTo(-3.5, -2, -1, 1.4); c.quadraticCurveTo(1.6, 4.6, 5.6, 0.6); });
    if (kind === 'oh') outlined(c, oval(0, 1.6, 2.4, 2.9), '#7c1f22', 2);
    if (kind === 'doze') outlined(c, oval(0, 1.4, 2, 1.6), '#7c1f22', 1.8);
    if (kind === 'grit') { const m = A.box(-6, -1.6, 12, 5.4, 2.4); outlined(c, m, '#fff', 2); line(() => { c.moveTo(-5.6, 1); c.lineTo(5.6, 1); for (const x of [-2.4, 1.2]) { c.moveTo(x, -1.4); c.lineTo(x, 3.6); } }); }
    c.restore();
  };

  /* ================= Whole plants ================= */
  function leafLook(v, sp, i, age, seedPlus) {
    const nth = i - v.lost, y = clamp(v.yellow - nth, 0, 1);
    return { seed: (v.seed + i * 13 + (seedPlus || 0)) % 9973, fresh: steps(1.6 - age, 2), yellow: steps(y, 3), pale: steps(v.pale || 0, 2), crisp: steps(Math.max(v.burn ? 0.8 : 0, v.crisp || 0), 2), splits: 0 };
  }

  function stalks(c, v, sp, t, rim, spots, short) {
    const upto = short ? Math.min(v.grown, v.lost + short) : v.grown, list = []; /* short: just the tuft on top of a trailing plant */
    for (let i = v.lost; i < Math.ceil(upto); i++) { const age = v.grown - i; if (age > 0) list.push([i, age]); }
    list.reverse();
    for (const [i, age] of list) {
      const a = one(v.seed, i), b = one(v.seed, i + 50), side = (i + (v.seed & 1)) % 2 ? 1 : -1, open = smooth(age);
      const eldest = short ? 1 - Math.exp(-Math.max(0, age - 0.3) * 0.55) : 1 - Math.exp(-Math.max(0, age - 0.45) * 0.42);
      const S = short ? { stem: 34, spread: 0.72, tilt: 0.35 } : sp, f = 0.5 + 0.5 * Math.min(1, (i + 1) / sp.mature), d = v.droop;
      const lean = side * S.spread * eldest * (0.78 + 0.44 * a) + (b - 0.5) * 0.16;
      const len = S.stem * f * (0.42 + 0.58 * smooth(age / 1.7)) * (1 - 0.2 * eldest) * (0.9 + 0.2 * b);
      const sway = Math.sin(t * 1.15 + i * 1.9 + v.seed) * 0.04 * (0.5 + eldest) * v.sway;
      const a2 = clamp(lean + sway + side * d * (0.75 + 0.5 * a), -1.95, 1.95);
      const x0 = side * 3 * a, tx = x0 + Math.sin(a2) * len, ty = rim - Math.cos(a2) * len * (1 - 0.12 * d);
      const cx = x0 + Math.sin(lean * 0.3) * len * 0.5, cy = rim - Math.cos(lean * 0.3) * len * 0.62 * (1 - 0.1 * d);
      const look = leafLook(v, sp, i, age);
      if (sp.leaf.kind === 'monstera') look.splits = clamp(i - 1, 0, 4);
      stem(c, [[x0, rim + 1], [cx, cy], [tx, ty]], mix(mix(sp.leaf.base, sp.leaf.light, 0.45), '#e0b63c', look.yellow), short ? 2.4 : 3.2);
      const L = sp.leaf.len * f * (short ? 1.12 : 1), W = sp.leaf.wid * f * (short ? 1.12 : 1);
      const turn = a2 + side * S.tilt * eldest * open + side * d * 0.55 + sway * 1.4, grow = 0.34 + 0.66 * smooth(age / 1.25);
      putLeaf(c, sp, tx, ty, turn, (0.16 + 0.84 * open) * grow * (1 - 0.34 * d), grow, L, W, look);
      spots.push([tx + Math.sin(turn) * L * 0.4 * grow, ty - Math.cos(turn) * L * 0.4 * grow]);
    }
  }

  function vines(c, v, sp, t, rim, hw, spots) {
    const first = v.lost + 5, V = 4, d = v.droop, flowers = [];
    for (let j = 0; j < V; j++) {
      const mine = []; for (let i = first + j; i < Math.ceil(v.grown); i += V) { const age = v.grown - i; if (age > 0) mine.push([i, age]); }
      if (!mine.length) continue;
      const side = (j + (v.seed & 1)) % 2 ? 1 : -1, wide = j > 1 ? 30 : 11, x0 = side * hw * 0.3, xe = side * (hw + wide), up = j > 1 ? 40 : 26;
      const arc = [[x0, rim], [x0 + side * 6, rim - up], [xe, rim - up], [xe, rim + 14]], arcLen = 52 + wide;
      const at = s => {
        const swing = Math.sin(t * 0.95 + j * 1.8 + v.seed) * v.sway;
        if (s <= arcLen) { const q = bez(arc, s / arcLen); return [q[0] + swing * 0.8 * s / arcLen, q[1]]; }
        const e = s - arcLen; return [xe + Math.sin(e * 0.055 + j) * 3.5 + swing * (0.8 + e * 0.035), rim + 14 + e];
      };
      const gap = 19, last = mine[mine.length - 1], end = 30 + (mine.length - 1) * gap + 10 * smooth(last[1]), pts = [];
      for (let s = 0; s <= end; s += 5) pts.push(at(s));
      if (pts.length < 2) continue;
      stem(c, pts, mix(sp.leaf.light, '#b98a4a', sp.leaf.kind === 'oval' ? 0.45 : 0.1), 2.3);
      mine.forEach(([i, age], m) => {
        const s = 30 + m * gap, p = at(s), q = at(s + 3), dir = Math.atan2(q[0] - p[0], -(q[1] - p[1])), alt = m % 2 ? 1 : -1, open = smooth(age), f = 0.62 + 0.38 * Math.min(1, (i + 1) / sp.mature);
        const pair = sp.leaf.kind === 'oval' ? [1, -1] : [alt], sway = Math.sin(t * 1.3 + i * 2.1) * 0.06 * v.sway;
        for (const k of pair) { const look = leafLook(v, sp, i, age, k > 0 ? 0 : 5), turn = dir + k * (0.95 - 0.55 * d) + sway, g = (0.3 + 0.7 * open) * (sp.leaf.kind === 'oval' ? 0.82 : 0.86); putLeaf(c, sp, p[0], p[1], turn, g * (0.2 + 0.8 * open) * (1 - 0.4 * d), g, sp.leaf.len * f, sp.leaf.wid * f, look); }
        spots.push([p[0] + side * 6, p[1] + 6]);
        if (sp.bloom === 'umbel' && v.bloom > 0.02 && m === 1) flowers.push([p[0] + side * 3, p[1] + 10, sp.rare]);
      });
    }
    for (const f of flowers) umbel(c, f[0], f[1], v.bloom, f[2]);
  }

  function swords(c, v, sp, t, rim, hw, spots) {
    const list = []; for (let i = v.lost; i < Math.ceil(v.grown); i++) { const age = v.grown - i; if (age > 0) list.push([i, age]); }
    const order = list.map(([i, age]) => { const nth = i - v.lost, side = nth % 2 ? 1 : -1, ring = Math.ceil(nth / 2); return { i, age, side, ring }; }).sort((a, b) => b.ring - a.ring || a.i - b.i);
    for (const { i, age, side, ring } of order) {
      const a = one(v.seed, i), f = (0.55 + 0.45 * Math.min(1, (i + 1) / sp.mature)) * (0.78 + 0.3 * a) * (1 - ring * 0.075), grow = smooth(age / 1.4);
      const x = side * ring * hw * 0.2, sway = Math.sin(t * 0.8 + i * 1.4 + v.seed) * 0.014 * v.sway, turn = side * (ring * 0.085 + 0.015) + (a - 0.5) * 0.05 + sway + side * v.droop * (0.35 + 0.35 * a);
      putLeaf(c, sp, x, rim + 3, turn, (0.55 + 0.45 * grow) * (1 - 0.25 * v.droop), (0.12 + 0.88 * grow) * (1 - 0.08 * v.droop), sp.leaf.len * f, sp.leaf.wid * (0.85 + 0.25 * f), leafLook(v, sp, i, age));
      spots.push([x + Math.sin(turn) * sp.leaf.len * f * 0.6, rim - sp.leaf.len * f * 0.6 * grow]);
    }
  }

  function spathes(c, v, sp, t, rim) {
    for (let j = 0; j < 3; j++) {
      const k = smooth(v.bloom * 1.5 - j * 0.25); if (k < 0.03) continue;
      const lean = [0.12, -0.42, 0.5][j] + Math.sin(t * 0.9 + j * 2) * 0.03 * v.sway + (j ? Math.sign([0, -1, 1][j]) * v.droop * 0.7 : v.droop * 0.5), len = [96, 80, 74][j] * (0.4 + 0.6 * k), x = Math.sin(lean) * len, y = rim - Math.cos(lean) * len;
      stem(c, [[0, rim], [x * 0.3, rim - len * 0.6], [x, y]], '#8ccf74', 2.6);
      c.save(); c.translate(x, y); c.rotate(lean + 0.25); c.scale(k, k);
      const p = new Path2D('M0 3C-17 -4 -15 -24 2 -38C17 -24 15 -5 0 3Z'); outlined(c, p, '#fffdf3', 2.6); c.save(); c.clip(p); c.fillStyle = '#dfe9cf'; c.beginPath(); c.ellipse(11, -14, 8, 20, 0.1, 0, TAU); c.fill(); c.restore();
      outlined(c, A.box(-3, -21, 6, 19, 3), '#ffe27a', 2); c.fillStyle = '#e0a72c'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(i % 2 ? 1 : -1, -5 - i * 2.5, 0.8, 0, TAU); c.fill(); } c.restore();
    }
  }
  function umbel(c, x, y, k, rosy) {
    c.save(); c.translate(x, y); c.scale(k, k); outlined(c, oval(0, 8, 13.5, 11.5), rosy ? '#f58fae' : '#f3a9bd', 2.6);
    for (const [fx, fy] of [[-7, 3], [0, 0], [7, 3], [-9, 10], [-2.5, 8], [4.5, 9], [10, 10], [-5, 15], [2, 16], [7, 15]]) { c.save(); c.translate(fx, fy); c.fillStyle = '#fff4f2'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * TAU / 10 - Math.PI / 2, q = i % 2 ? 1.5 : 3.9; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.fill(); c.fillStyle = '#c92f55'; c.beginPath(); c.arc(0, 0, 1.2, 0, TAU); c.fill(); c.restore(); }
    c.restore();
  }

  function roots(c, w) { /* poking out of a pot that is too small */
    c.lineCap = 'round'; for (const [x, dx, y] of [[-0.3, -9, 7], [-0.12, -4, 9], [0.2, 7, 8], [0.34, 11, 5]]) for (const [col, wd] of [[INK, 4.6], ['#f3dfb4', 2.2]]) { c.strokeStyle = col; c.lineWidth = wd; c.beginPath(); c.moveTo(x * w, -2); c.quadraticCurveTo(x * w + dx * 0.2, y, x * w + dx, y - 1); c.stroke(); }
  }

  A.bug = function (c, kind, x, y, t, n) {
    c.save(); c.translate(x, y);
    if (kind === 'gnats') { c.translate(Math.sin(t * 3 + n * 2) * 13, Math.cos(t * 2.3 + n) * 9 - 6); const f = 0.4 + Math.abs(Math.sin(t * 30 + n)) * 0.6; for (const s of [-1, 1]) { c.save(); c.scale(s, f); outlined(c, oval(4, -4, 4.4, 2.6, -0.6), '#e6f4ff', 1.3); c.restore(); } outlined(c, oval(0, 0, 3, 3.8), G.PESTS.gnats.color, 1.4); }
    else {
      c.translate(Math.sin(t * 1.1 + n * 2.4) * 5, Math.cos(t * 0.8 + n) * 3); c.rotate(Math.sin(t * 2 + n) * 0.3);
      c.strokeStyle = INK; c.lineWidth = 1.4; for (const s of [-1, 1]) for (const q of [-2, 0.5, 3]) { c.beginPath(); c.moveTo(0, q); c.lineTo(s * 7, q + Math.sin(t * 14 + q + n) * 1.3); c.stroke(); }
      if (kind === 'mealy') { c.fillStyle = INK; c.beginPath(); for (let i = 0; i < 9; i++) { const a = i * TAU / 9; c.moveTo(0, 0); c.arc(Math.cos(a) * 4, Math.sin(a) * 4.6, 3.4, 0, TAU); } c.fill(); c.fillStyle = '#fffaf0'; for (let i = 0; i < 9; i++) { const a = i * TAU / 9; c.beginPath(); c.arc(Math.cos(a) * 3.6, Math.sin(a) * 4.2, 2.5, 0, TAU); c.fill(); } c.beginPath(); c.arc(0, 0, 4, 0, TAU); c.fill(); }
      else outlined(c, oval(0, 0.6, 4.8, 5.4), G.PESTS.mites.color, 1.8);
    }
    c.fillStyle = '#fff'; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 1.7, -2.2, 1.6, 0, TAU); c.fill(); } c.fillStyle = INK; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 1.5, -2, 0.8, 0, TAU); c.fill(); }
    c.restore();
  };

  /* What the drawing code needs to know about a plant, with calm defaults. */
  A.view = (species, o) => Object.assign({ species, seed: 7, grown: 3, lost: 0, droop: 0, yellow: 0, pale: 0, crisp: 0, burn: 0, bloom: 0, pot: 'clay', size: 0, soil: 0.7, mood: 'ok', sway: 1, squash: 0, pest: null, cramped: false }, o);

  /* Draws one plant standing on 0,0. Returns places on its leaves, for bugs and sparkles to land on. */
  A.plant = function (c, v, t) {
    const sp = G.SPECIES[v.species], { w, h } = A.potSize(v.size), rim = -h + 1, spots = [];
    c.save(); c.scale(1 + v.squash * 0.7, 1 - v.squash);
    if (v.cramped) roots(c, w);
    A.pot(c, v.pot, v.size, v.soil);
    if (!v.noFace) A.face(c, sp.face, v.mood, w, h, { blink: v.blink, lookX: v.lookX, lookY: v.lookY, joy: v.joy, asleep: v.asleep, lid: G.POTS[v.pot].shade });
    if (sp.habit === 'stalk') { if (sp.bloom && v.bloom > 0.02) spathes(c, v, sp, t, rim); stalks(c, v, sp, t, rim, spots); }
    if (sp.habit === 'sword') swords(c, v, sp, t, rim, w / 2, spots);
    if (sp.habit === 'trail') { vines(c, v, sp, t, rim, w / 2, spots); stalks(c, v, sp, t, rim, spots, 5); }
    if (sp.rare) for (let i = 0; i < 6; i++) { /* rare plants twinkle */
      const q = spots[(i * 3) % Math.max(1, spots.length)]; if (!q) break;
      const p = (t * 0.45 + i / 6 + one(v.seed, i)) % 1; A.star(c, q[0] + Math.sin(i * 5) * 16, q[1] - 6 - p * 26, 6.5 * Math.sin(p * Math.PI), ['#fff6c4', '#ffd6ec', '#d8fbff'][i % 3], t + i);
    }
    if (v.pest) for (let n = 0; n < v.pest.left * 3; n++) { const q = spots[(n * 2 + 1) % Math.max(1, spots.length)]; if (q) A.bug(c, v.pest.kind, q[0] + (n % 3 - 1) * 8, q[1] + (n % 2) * 7, t, n); }
    c.restore();
    return spots;
  };

  /* A pot cut in half, so you can see the soil and roots. Used on the plant card. */
  A.cutaway = function (c, p, state, t) {
    const sp = G.SPECIES[p.species], P = G.POTS[p.pot], w = 170, h = 128, b = w * 0.37, k = w * 0.47;
    const body = new Path2D(`M${-k} ${-h}L${-b} -8Q${-b + 2} 0 ${-b + 14} 0L${b - 14} 0Q${b - 2} 0 ${b} -8L${k} ${-h}Z`);
    outlined(c, body, P.color, 4); const inside = new Path2D(`M${-k + 11} ${-h + 12}L${-b + 10} -12Q${-b + 12} -9 ${-b + 18} -9L${b - 18} -9Q${b - 12} -9 ${b - 10} -12L${k - 11} ${-h + 12}Z`);
    const known = state.today.checked[p.id]; c.save(); c.clip(inside);
    c.fillStyle = known ? mix('#c39a68', '#6d4427', p.moisture / 100) : '#7d5434'; c.fillRect(-w, -h, w * 2, h);
    if (known) { const top = -9 - (h - 24) * clamp(p.moisture / 100, 0, 1); c.fillStyle = '#3f6f9c'; c.globalAlpha = 0.42; c.beginPath(); c.moveTo(-w, 0); c.lineTo(-w, top); for (let x = -w; x <= w; x += 10) c.lineTo(x, top + Math.sin(x * 0.09 + t * 1.6) * 2.4); c.lineTo(w, 0); c.fill(); c.globalAlpha = 1; }
    const r = A.dice(p.seed); c.fillStyle = '#3a2113'; for (let i = 0; i < 34; i++) { c.globalAlpha = 0.35; c.beginPath(); c.ellipse((r() - 0.5) * w, -r() * h, 2 + r() * 3, 1.5 + r() * 2, r() * 3, 0, TAU); c.fill(); } c.globalAlpha = 1;
    const fill = clamp((p.grown - p.lost) / G.sim.room(p), 0.25, 1), n = 7 + Math.round(fill * 7), bad = p.rot / 100;
    c.lineCap = 'round'; for (let i = 0; i < n; i++) {
      const rotten = r() < bad * 1.3, a = (i / (n - 1) - 0.5) * 2, len = (h - 30) * (0.45 + 0.55 * fill) * (0.7 + 0.35 * r()), x1 = a * (22 + 42 * fill) + (r() - 0.5) * 12, y1 = -h + 14 + len, bend = (r() - 0.5) * 40;
      for (const [col, wd] of [[INK, 5.6], [rotten ? '#6b3c22' : '#f7e6bd', 3]]) { c.strokeStyle = col; c.lineWidth = wd; c.beginPath(); c.moveTo(a * 13, -h + 10); c.quadraticCurveTo(a * 20 + bend, -h + 14 + len * 0.5, x1, Math.min(-14, y1)); c.stroke(); }
    }
    c.restore(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(inside);
    outlined(c, A.box(-k - 7, -h - 8, w * 0.94 + 14, 18, 7), P.light, 4); c.save(); c.beginPath(); c.rect(-k + 10, -h - 12, k * 2 - 20, 24); c.clip(); outlined(c, A.box(-k + 9, -h - 2, k * 2 - 18, 26, 0), '#6d4427', 0); c.restore();
    /* two marks showing where this plant likes to be watered, and where wet starts */
    if (known) for (const [m, col] of [[sp.dry, '#ffcf45'], [sp.wet, '#8fd3ff']]) { const y = -9 - (h - 24) * m / 100; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(k - 4, y); c.lineTo(k + 14, y); c.stroke(); c.strokeStyle = col; c.lineWidth = 2.4; c.stroke(); }
  };

  /* ================= Rooting jar, coin, professor ================= */
  A.jar = function (c, jar, t) {
    const glass = A.box(-19, -46, 38, 46, 10); outlined(c, glass, 'rgba(214,241,246,.55)', 0);
    c.save(); c.clip(glass); c.fillStyle = 'rgba(96,186,214,.6)'; c.beginPath(); c.moveTo(-20, 0); c.lineTo(-20, -32); for (let x = -20; x <= 20; x += 5) c.lineTo(x, -32 + Math.sin(x * 0.3 + t * 1.5) * 1); c.lineTo(20, 0); c.fill();
    if (jar) { const r = A.dice(jar.seed), k = jar.roots / 100; c.lineCap = 'round'; for (let i = 0; i < 8; i++) { const len = 25 * clamp(k * 1.35 - i * 0.045, 0, 1), dx = (i - 3.5) * 3.8 * (0.5 + k * 0.6), b = (r() - 0.5) * 9; if (len < 1) continue; for (const [col, wd] of [[INK, 3.6], ['#fff6da', 1.8]]) { c.strokeStyle = col; c.lineWidth = wd; c.beginPath(); c.moveTo((i - 3.5) * 0.6, -28); c.quadraticCurveTo(dx * 0.6 + b + Math.sin(t + i) * 0.8, -28 + len * 0.5, dx + Math.sin(t * 1.2 + i) * 1.2, -28 + len); c.stroke(); } } }
    c.restore();
    if (jar) {
      const sp = G.SPECIES[jar.species], s = Math.sin(t * 1.1 + jar.seed) * 0.04; stem(c, [[0, -24], [-1, -44], [2, -58]], mix(sp.leaf.base, sp.leaf.light, 0.4), 3);
      if (sp.habit === 'sword') putLeaf(c, sp, 0, -34, 0.06 + s, 0.95, 0.5, sp.leaf.len, sp.leaf.wid, { seed: jar.seed % 999, fresh: 0, pale: 0, yellow: 0, crisp: 0 });
      else [[-0.95, 0.66], [0.85, 0.74], [0.02, 0.8]].forEach(([a, k], i) => { const big = 40 / sp.leaf.len; putLeaf(c, sp, i === 2 ? 2 : (i ? 1 : -1), i === 2 ? -58 : -50 + i * 2, a + s, k, k, sp.leaf.len * big, sp.leaf.wid * big, { seed: (jar.seed + i) % 999, fresh: i === 2 ? 0.5 : 0, pale: 0, yellow: 0, crisp: 0 }); });
      if (sp.rare) A.star(c, 15, -72 + Math.sin(t * 2) * 3, 5 + Math.sin(t * 3) * 2, '#fff6c4', t);
    }
    c.strokeStyle = INK; c.lineWidth = 3; c.stroke(glass); outlined(c, A.box(-16, -51, 32, 8, 4), 'rgba(235,250,252,.9)', 2.6);
    c.strokeStyle = '#fff'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(-12, -34); c.lineTo(-12, -14); c.stroke();
  };

  A.coin = function (c, x, y, r, turn = 1) {
    c.save(); c.translate(x, y); c.scale(Math.max(0.12, Math.abs(turn)), 1); outlined(c, oval(0, 0, r, r), '#ffc52e', r * 0.24); c.fillStyle = '#ffe88a'; c.beginPath(); c.arc(0, 0, r * 0.68, 0, TAU); c.fill();
    c.fillStyle = '#4fa33a'; c.beginPath(); c.moveTo(-r * 0.36, r * 0.36); c.quadraticCurveTo(-r * 0.5, -r * 0.4, r * 0.42, -r * 0.42); c.quadraticCurveTo(r * 0.44, r * 0.42, -r * 0.36, r * 0.36); c.fill(); c.restore();
  };

  /* Professor Loam, an earthworm who knows everything about dirt. Lives in a bean tin. */
  A.professor = function (c, t, o = {}) {
    const bob = Math.sin(t * 1.4) * 3 * (o.still ? 0 : 1), talk = o.talk ? Math.abs(Math.sin(t * 11)) : 0, lean = Math.sin(t * 0.7) * 3 * (o.still ? 0 : 1);
    const pts = []; for (let i = 0; i <= 14; i++) { const k = i / 14; pts.push([Math.sin(k * 3.4 + 0.2) * 9 + lean * k * k, -34 - k * (52 + bob)]); }
    if (!o.noTin) { outlined(c, oval(0, -38, 23, 6), '#5b3a22', 3); }
    c.lineCap = c.lineJoin = 'round'; const trace = () => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1] + 4)); c.stroke(); };
    c.strokeStyle = INK; c.lineWidth = 26; trace(); c.strokeStyle = '#f2938b'; c.lineWidth = 20.5; trace();
    c.strokeStyle = '#d86f6c'; c.lineWidth = 1.8; for (let i = 1; i < 10; i++) { const p = pts[i]; c.beginPath(); c.moveTo(p[0] - 9, p[1] - 1); c.quadraticCurveTo(p[0], p[1] + 3, p[0] + 9, p[1] - 1); c.stroke(); }
    c.strokeStyle = '#ffc0b4'; c.lineWidth = 3.4; c.beginPath(); for (let i = 1; i < 12; i++) c.lineTo(pts[i][0] - 5.6, pts[i][1]); c.stroke();
    const head = pts[14]; c.save(); c.translate(head[0], head[1]); c.rotate(lean * 0.02);
    outlined(c, oval(0, -4, 17, 16), '#f2938b', 3); c.fillStyle = '#ffc0b4'; c.beginPath(); c.ellipse(-8, -11, 4.5, 3, -0.6, 0, TAU); c.fill();
    c.fillStyle = '#e8605f'; c.globalAlpha = 0.5; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 12, 3, 3.4, 2.4, 0, 0, TAU); c.fill(); } c.globalAlpha = 1;
    const shut = (t % 4.3) < 0.13; for (const s of [-1, 1]) { outlined(c, oval(s * 7.2, -5, 6.8, 6.8), '#f4fcff', 2.4); if (shut) { c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(s * 7.2 - 3.5, -5); c.lineTo(s * 7.2 + 3.5, -5); c.stroke(); } else { c.fillStyle = '#2a140c'; c.beginPath(); c.arc(s * 7.2 + (o.lookX || 0) * 2, -4.6 + (o.lookY || 0) * 2, 3, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(s * 7.2 - 1 + (o.lookX || 0) * 2, -5.8 + (o.lookY || 0) * 2, 1.1, 0, TAU); c.fill(); } }
    if (talk > 0.2) outlined(c, oval(0, 6, 4.2, 1.2 + talk * 3.4), '#7c1f22', 2); else { c.strokeStyle = INK; c.lineWidth = 2.2; c.beginPath(); c.moveTo(-4.4, 5); c.quadraticCurveTo(0, 9, 4.4, 5); c.stroke(); }
    outlined(c, oval(0, -17, 21, 5), '#f0c95c', 2.8); outlined(c, new Path2D('M-12 -18Q-12 -33 0 -33Q12 -33 12 -18Q0 -14 -12 -18Z'), '#f7d873', 2.8); c.strokeStyle = '#d9543f'; c.lineWidth = 4; c.beginPath(); c.moveTo(-11, -20.5); c.quadraticCurveTo(0, -17, 11, -20.5); c.stroke();
    stem(c, [[4, -32], [6, -38], [9, -41]], '#6fbf3a', 1.6); outlined(c, oval(14, -44, 7, 4, -0.6), '#7ccb48', 2);
    c.restore();
    if (!o.noTin) {
      const tin = new Path2D('M-23 -38C-20 -31 20 -31 23 -38L22 -3Q0 5 -22 -3Z'); outlined(c, tin, '#c8d3d6', 3); c.save(); c.clip(tin); c.fillStyle = '#4aa58c'; c.beginPath(); c.moveTo(-24, -26); c.quadraticCurveTo(0, -19, 24, -26); c.lineTo(24, -9); c.quadraticCurveTo(0, -2, -24, -9); c.fill(); c.fillStyle = 'rgba(51,25,15,.18)'; c.fillRect(10, -40, 16, 46); c.restore(); c.stroke(tin);
      outlined(c, oval(-3, -15, 6.4, 5.2, 0.2), '#ffcf45', 1.8); outlined(c, oval(4, -13, 5, 4.4, 0.4), '#f2718a', 1.8);
    }
  };

  /* A still picture for shop cards and the plant book. */
  A.snapshot = function (canvas, draw, unitsHigh, footY = 0.94, unitsWide = 0) {
    const ratio = Math.min(2.5, devicePixelRatio || 1), w = canvas.clientWidth || canvas.width, h = canvas.clientHeight || canvas.height;
    canvas.width = w * ratio; canvas.height = h * ratio; const c = canvas.getContext('2d'), k = Math.min(h / unitsHigh, unitsWide ? w / unitsWide : 1e9) * ratio;
    c.setTransform(k, 0, 0, k, canvas.width / 2, canvas.height * footY); draw(c);
  };
})(globalThis.Rootmates = globalThis.Rootmates || {});
