/* The living picture: lays out the room, animates every plant, and plays the tool animations. */
(function (G) {
  'use strict';
  const A = G.art, S = G.sim, $ = id => document.getElementById(id);
  const Z = G.scene = { hold: false, time: 'day', views: new Map() };
  const still = matchMedia('(prefers-reduced-motion: reduce)'), mouse = matchMedia('(hover: hover) and (pointer: fine)');
  let L, k = 1, css = 1, canvas, c, back, mid, last = 0, clock = 0, look = null, talkUntil = 0, purrUntil = 0, busy = new Set(), icons = {}, skip = 0, stale = true;
  const game = () => G.game, state = () => G.game.state;
  const ease = (a, b, dt, speed) => a + (b - a) * Math.min(1, dt * speed);
  const has = id => state().room.includes(id) && !state().stored.includes(id);

  /* ---------- Setting up ---------- */
  Z.start = function () {
    canvas = $('room'); c = canvas.getContext('2d');
    for (const n of ['water', 'trowel', 'spray', 'snip', 'food', 'glove']) { const i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(G.icons[n].replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" ')); icons[n] = i; }
    new ResizeObserver(Z.resize).observe($('stage')); Z.resize();
    const stage = $('stage');
    stage.addEventListener('pointermove', e => { const r = stage.getBoundingClientRect(); look = { x: (e.clientX - r.left) / css, y: (e.clientY - r.top) / css, at: clock }; if (e.pointerType === 'mouse') follow(e.clientX, e.clientY); });
    stage.addEventListener('pointerleave', () => { look = null; if (!ghostBusy) $('ghost').hidden = true; });
    document.fonts?.ready.then(() => { stale = true; });
    requestAnimationFrame(frame);
  };
  Z.resize = function () {
    const r = $('stage').getBoundingClientRect(); if (r.width < 10 || r.height < 10) return;
    const dpr = Math.min(2, devicePixelRatio || 1); L = Z.layout = A.layout(r.width, r.height); css = r.width / L.W; k = css * dpr;
    canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr); A.setDetail(k * L.scale); stale = true; if (G.game?.state) Z.buttons();
  };
  function still_layers() { /* repaint the parts of the room that do not move */
    const s = state(), o = { time: Z.time, wall: s.wall, has, off: s.lampsOff };
    [back, mid] = [A.roomBack, A.roomMid].map(paint => { const v = document.createElement('canvas'); v.width = canvas.width; v.height = canvas.height; const q = v.getContext('2d'); q.scale(k, k); paint(q, L, o); return v; }); stale = false;
  }
  Z.redraw = () => { stale = true; };

  /* ---------- Keeping the picture in step with the garden ---------- */
  Z.sync = function () {
    const s = state(), ids = new Set(s.plants.map(p => p.id));
    for (const id of Z.views.keys()) if (!ids.has(id)) Z.views.delete(id);
    for (const p of s.plants) if (!Z.views.has(p.id)) Z.views.set(p.id, Object.assign(A.view(p.species), { seed: p.seed, grown: p.shown ?? p.grown, lost: p.lost, droop: S.droop(p), dv: 0, sv: 0, size: p.size, soil: p.moisture / 100, blinkAt: 1 + Math.random() * 4, lift: 0, joyUntil: 0, spots: [], drop: 0 }));
    Z.buttons();
  };
  function update(p, v, dt) {
    const s = state(), want = Math.max(p.lost + 0.4, p.grown);
    if (v.lost !== p.lost) v.lost = p.lost;
    if (want < v.grown) v.grown = want;
    else if (!Z.hold && want > v.grown) { /* leaves open in front of you, a little at a time */
      const before = Math.floor(v.grown); v.grown = Math.min(want, v.grown + dt * Math.max(0.35, Math.min(1.3, (want - v.grown) * 0.9)));
      if (Math.floor(v.grown) > before && v.grown < want + 0.01) { const q = v.spots[0]; if (q) { const at = Z.at(p.spot); G.fx.add('spark', at.x + q[0] * L.scale, at.y + q[1] * L.scale, 7, 14); } G.sound.play('leaf'); v.sv -= 1.1; }
    }
    p.shown = v.grown;
    const pull = (S.droop(p) - v.droop) * 34 - v.dv * 6.2; v.dv += pull * dt; v.droop = A.clamp(v.droop + v.dv * dt, -0.09, 1);
    const spring = -v.squash * 190 - v.sv * 10; v.sv += spring * dt; v.squash = A.clamp(v.squash + v.sv * dt, -0.2, 0.2);
    v.size = ease(v.size, p.size, dt, 5); v.soil = ease(v.soil, p.moisture / 100, dt, 3); v.yellow = p.yellow; v.pot = p.pot;
    v.pale = p.food < 6 ? 0.9 : 0; v.burn = p.burnH > 0; v.crisp = p.dryH > G.SPECIES[p.species].dryTol * 0.7 ? 0.8 : 0;
    v.bloom = ease(v.bloom, S.mature(p) && p.health > 70 && p.grown > G.SPECIES[p.species].mature + 0.5 ? 1 : 0, dt, 1.4);
    v.mood = S.mood(s, p); v.pest = p.pest; v.cramped = S.cramped(p); v.sway = still.matches ? 0 : 1; v.joy = clock < v.joyUntil; if (v.joy && (v.mood === 'ok' || v.mood === 'happy')) v.mood = 'happy';
    if (clock > v.blinkAt + 0.16) v.blinkAt = clock + 1.6 + Math.random() * 4.6; v.blink = clock > v.blinkAt ? 1 : 0;
    const at = Z.at(p.spot), near = look && clock - look.at < 3; v.lookX = ease(v.lookX || 0, near ? A.clamp((look.x - at.x) / 90, -1, 1) : Math.sin(clock * 0.4 + p.id) * 0.4, dt, 7); v.lookY = ease(v.lookY || 0, near ? A.clamp((look.y - at.y + 30) / 90, -1, 1) : 0, dt, 7);
    v.asleep = Z.time === 'night' && (v.mood === 'ok' || v.mood === 'happy') && !v.joy && !near; if (v.asleep && !still.matches && Math.random() < dt * 0.35) G.fx.add('zed', at.x + 22 * L.scale, at.y - 46 * L.scale, 1);
    v.lift = ease(v.lift, game().carry?.id === p.id ? 1 : 0, dt, 12); v.drop = Math.max(0, v.drop - dt * 3.2);
  }

  /* ---------- Drawing ---------- */
  const at = (x, y, s, draw) => { c.save(); c.translate(x, y); c.scale(s, s); draw(); c.restore(); };
  Z.at = spot => L.spots[spot];
  function frame(ms) {
    requestAnimationFrame(frame); const dt = Math.min(0.05, (ms - last) / 1000 || 0);
    if (document.hidden || !G.game?.state || !L) { last = ms; return; }
    if ($('sheet').open && ++skip % 5) return; /* mostly covered, so take it easy */
    last = ms; clock += dt; const s = state(), t = still.matches ? 1 : clock, time = A.partOfDay(new Date(S.now(s)).getHours() + new Date(S.now(s)).getMinutes() / 60);
    if (time !== Z.time) { Z.time = time; stale = true; } if (stale) still_layers();
    const o = { time, has, off: s.lampsOff };
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(back, 0, 0); c.setTransform(k, 0, 0, k, 0, 0); A.roomSky(c, L, t, time); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(mid, 0, 0); c.setTransform(k, 0, 0, k, 0, 0); A.lampGlow(c, L, o);
    if (has('cat')) at(L.cat.x, L.cat.y, L.cat.k, () => A.cat(c, t, clock < purrUntil));
    const carry = game().carry;
    for (const spot of G.SPOTS) {
      const q = L.spots[spot.id], p = s.plants.find(x => x.spot === spot.id);
      if (!p) at(q.x, q.y, L.scale, () => s.spots.includes(spot.id) ? A.emptySpot(c, carry && Math.sin(clock * 6) > -0.2) : A.crate(c, spot.price));
    }
    const row = r => ['sill', 'shelf', 'floor'].indexOf(r);
    for (const p of [...s.plants].sort((a, b) => row(S.rowOf(a.spot)) - row(S.rowOf(b.spot)))) {
      const v = Z.views.get(p.id), q = L.spots[p.spot]; if (!v) continue; update(p, v, dt);
      c.fillStyle = 'rgba(70,24,10,.25)'; c.beginPath(); c.ellipse(q.x + 4 * L.scale, q.y + 1, A.potSize(v.size).w * 0.5 * L.scale * (1 - v.lift * 0.25), 5 * L.scale, 0, 0, 7); c.fill();
      c.save(); c.translate(q.x, q.y - (v.lift * 20 + v.drop * v.drop * 130) * L.scale); c.rotate(v.lift * Math.sin(clock * 5) * 0.045); c.scale(L.scale, L.scale); v.spots = A.plant(c, v, t); c.restore();
    }
    s.jars.forEach((j, i) => { const q = Z.jarAt(i); at(q.x, q.y, L.stool.k * 0.95, () => A.jar(c, j, t)); });
    at(L.prof.x, L.prof.y, L.prof.k, () => A.professor(c, t, { talk: clock < talkUntil && !still.matches, still: still.matches, lookX: look ? A.clamp((look.x - L.prof.x) / 160, -1, 1) : -0.3, lookY: look ? A.clamp((look.y - L.prof.y + 90) / 160, -1, 1) : 0 }));
    for (const r in L.tags) at(L.tags[r].x, L.tags[r].y, 1, () => { const lamp = S.lampOn(s, r); A.lightTag(c, G.ROWS[r].light + (lamp ? 1 : 0), lamp); });
    A.roomFront(c, L, t, o);
    for (const p of s.plants) badge(p, L.spots[p.spot]);
    G.fx.quiet = still.matches; G.fx.step(dt); G.fx.draw(c);
  }
  function badge(p, q) { /* the small bubble beside a pot: not checked yet, or needs a tool */
    const s = state(), v = Z.views.get(p.id); if (!v) return; const w = A.potSize(v.size).w / 2, sc = L.scale, bob = Math.sin(clock * 3 + p.id) * 2; if (v.lift > 0.1 || v.drop > 0) return;
    if (p.coins > 0) at(q.x + (w + 13) * sc, q.y - 13 * sc - Math.abs(Math.sin(clock * 3.2 + p.id)) * 7, sc, () => A.coin(c, 0, 0, 12, Math.cos(clock * 2.6 + p.id)));
    if (s.step < 4) return; const checked = s.today.checked[p.id]; let icon = null;
    if (checked) { if (!S.soil(p).ok && p.rot < 25) icon = 'water'; else icon = S.problems(s, p).find(x => x.bad >= 2 && x.tool !== 'wait')?.tool || null; if (!icon) return; }
    at(q.x - (w + 15) * sc, q.y - 40 * sc + bob, sc, () => { A.outlined(c, new Path2D('M9 9L20 20L15 4Z'), '#fff6dc', 2.6); A.outlined(c, A.oval(0, 0, 15, 15), checked ? '#fff6dc' : '#ffcf45', 2.8); c.fillStyle = checked ? '#fff6dc' : '#ffcf45'; c.beginPath(); c.arc(4, 4, 9, 0, 7); c.fill(); if (icon) c.drawImage(icons[icon], -11.5, -11.5, 23, 23); else { c.fillStyle = A.INK; c.font = '20px "Titan One", system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 0, 1.5); } });
  }
  Z.jarAt = i => { const n = state().jars.length, z = L.stool; return { x: z.x + (n > 1 ? (i ? 23 : -23) : 0) * z.k, y: z.y - 42 * z.k }; };

  /* ---------- Invisible buttons over the picture, so it works with touch, mouse, keyboard and screen readers ---------- */
  Z.buttons = function () {
    if (!L) return; const s = state(), box = $('spots'), items = [];
    const add = (id, label, x, y, w, h, act) => items.push({ id, label, x: x - w / 2, y: y - h, w, h, act });
    const wide = Math.min(150, 158 * L.scale), tall = Math.min(L.wide ? 230 : L.H * 0.29, 200 * L.scale);
    for (const spot of G.SPOTS) {
      const q = L.spots[spot.id], p = s.plants.find(x => x.spot === spot.id), where = G.ROWS[spot.row].name;
      add('spot-' + spot.id, p ? `${p.nick}, ${G.SPECIES[p.species].name}, ${where}. ${MOODS[S.mood(s, p)]}${s.today.checked[p.id] ? '' : ' Not checked today.'}` : s.spots.includes(spot.id) ? `Empty spot, ${where}` : `Closed spot, ${where}, costs ${spot.price} coins`, q.x, q.y + 8, wide, p ? tall : 70 * L.scale, () => game().tapSpot(spot.id));
    }
    s.jars.forEach((j, i) => { const q = Z.jarAt(i); add('jar-' + i, j ? `Rooting jar with ${G.SPECIES[j.species].name}, ${Math.floor(j.roots)}% rooted` : 'Empty rooting jar', q.x, q.y + 12, Math.max(46 / css, 44 * L.stool.k), 92 * L.stool.k, () => game().tapJar(i)); });
    add('prof', 'Professor Loam, ask for advice', L.prof.x, L.prof.y, Math.max(48 / css, 56 * L.prof.k), 136 * L.prof.k, () => game().tapProfessor());
    if (has('cat')) add('cat', 'Pet Biscuit the cat', L.cat.x, L.cat.y, 100 * L.cat.k, 46 * L.cat.k, () => { purrUntil = clock + 2.4; G.sound.play('purr'); G.fx.add('heart', L.cat.x - 20, L.cat.y - 44 * L.cat.k, 5, 14); });
    for (const r of ['shelf', 'floor']) if (state().room.includes(r === 'shelf' ? 'lampShelf' : 'lampFloor')) add('lamp-' + r, `${G.ROWS[r].name} light, ${S.lampOn(s, r) ? 'on' : 'off'}`, L.tags[r].x + 29, L.tags[r].y + 27, 66, 36, () => game().toggleLamp(r));
    /* reuse the same elements so keyboard focus is never lost */
    const old = new Map([...box.children].map(b => [b.id, b]));
    items.forEach((it, i) => { let b = old.get(it.id); if (!b) { b = document.createElement('button'); b.id = it.id; b.onclick = () => b.act(); } old.delete(it.id); b.act = it.act; b.setAttribute('aria-label', it.label); b.style.cssText = `left:${it.x * css}px;top:${it.y * css}px;width:${it.w * css}px;height:${it.h * css}px`; if (box.children[i] !== b) box.insertBefore(b, box.children[i] || null); });
    old.forEach(b => b.remove());
  };
  const MOODS = Z.MOODS = { sick: 'Looks very unwell.', thirsty: 'Looks badly thirsty.', itchy: 'Something is crawling on it.', soggy: 'Looks queasy.', peckish: 'Looks like it could use a drink.', happy: 'Looks delighted.', ok: 'Looks fine.' };

  /* ---------- Helpers for the game ---------- */
  Z.client = (spot, up = 0) => { const r = $('stage').getBoundingClientRect(), q = L.spots[spot]; return { x: r.left + q.x * css, y: r.top + (q.y - up * L.scale) * css }; };
  Z.talk = secs => { talkUntil = clock + secs; };
  const plantAt = spot => state().plants.find(p => p.spot === spot);
  Z.bounce = (p, happy) => { const v = Z.views.get(p.id); if (v) { v.sv += happy ? 1.6 : 0.8; if (happy) v.joyUntil = clock + 2.6; } };
  Z.land = p => { const v = Z.views.get(p.id); if (v) { v.drop = 1; setTimeout(() => { v.sv += 2.6; const q = L.spots[p.spot]; G.fx.add('crumb', q.x, q.y, 9, 24); G.sound.play('drop'); }, 300); } };
  Z.burst = (spot, kind, n, up = 60, spread = 20) => { const q = L.spots[spot]; if (q) G.fx.add(kind, q.x, q.y - up * L.scale, n, spread * L.scale); };
  Z.words = (spot, text, color) => { const q = L.spots[spot]; if (q) G.fx.words(text, q.x, q.y - 98 * L.scale, color); };
  Z.party = () => { for (let i = 0; i < 5; i++) setTimeout(() => G.fx.add('confetti', L.W * (0.15 + Math.random() * 0.7), L.H * 0.5, 16, 40), i * 130); };

  /* ---------- The tool in your hand ---------- */
  let ghostBusy = false;
  function follow(x, y) { const g = $('ghost'); if (ghostBusy) return; if (!game().tool || !mouse.matches || $('sheet').open) { g.hidden = true; return; } if (g.dataset.tool !== game().tool) { g.innerHTML = G.icons[game().tool]; g.dataset.tool = game().tool; } g.hidden = false; g.style.transform = `translate(${x}px,${y}px)`; }
  Z.dropTool = () => { if (!ghostBusy) $('ghost').hidden = true; $('stage').classList.toggle('aiming', !!game().tool && mouse.matches); };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  Z.isBusy = spot => busy.has(spot);
  /* Plays a tool on a spot. Finishes at the moment the tool takes effect. */
  Z.play = async function (tool, spot) {
    const p = plantAt(spot), g = $('ghost'), pot = p ? A.potSize(p.size).h : 40, q = L.spots[spot]; busy.add(spot); ghostBusy = true;
    g.innerHTML = G.icons[tool]; g.dataset.tool = tool; g.hidden = false; const s = css * L.scale, soil = Z.client(spot, pot), X = soil.x, Y = soil.y;
    const go = (frames, ms) => { const a = g.animate(frames.map(([x, y, r = 0, z = 1, o]) => ({ transform: `translate(${X + x}px,${Y + y}px) rotate(${r}deg) scale(${z})`, offset: o })), { duration: still.matches ? 1 : ms, easing: 'ease-in-out', fill: 'forwards' }); return a.finished.catch(() => {}).then(() => { g.style.transform = `translate(${X + frames.at(-1)[0]}px,${Y + frames.at(-1)[1]}px)`; a.cancel(); }); };
    const rain = (kind, ms, dx, up, n = 1) => { const end = performance.now() + (still.matches ? 60 : ms), tick = () => { G.fx.add(kind, q.x + dx * L.scale, q.y - (pot + up) * L.scale, n, 8 * L.scale); if (performance.now() < end) setTimeout(tick, 34); }; tick(); };
    let done, tail; const h = 74 * s;
    if (tool === 'water') { done = wait(860); tail = go([[60, -h - 40, 10, 1], [44, -h - 14, -40, 1.1, 0.22], [44, -h - 14, -46, 1.1, 0.85], [60, -h - 40, 0, 0.7]], 1250); setTimeout(() => { G.sound.play('water'); rain('drop', 720, -2, 66, 2); }, 240); setTimeout(() => G.fx.add('splash', q.x, q.y - pot * L.scale, 12, 16), 560); }
    else if (tool === 'finger') { done = wait(520); tail = go([[8, -78, 8], [6, -24, 0, 1, 0.28], [6, -40, 0, 1, 0.45], [6, -20, 0, 1, 0.66], [8, -78, 8, 0.8]], 860); setTimeout(() => { G.sound.play('poke'); Z.bounce(p); G.fx.add('crumb', q.x, q.y - pot * L.scale, 4, 8); }, 210); }
    else if (tool === 'food') { done = wait(660); tail = go([[34, -h - 34, 0], [26, -h, 142, 1.05, 0.2], [30, -h - 14, 126, 1.05, 0.38], [24, -h, 146, 1.05, 0.54], [30, -h - 14, 126, 1.05, 0.7], [34, -h - 34, 0, 0.8]], 1050); setTimeout(() => { G.sound.play('food'); rain('grain', 460, 0, 44, 2); }, 220); }
    else if (tool === 'snip') { done = wait(430); const a = Z.views.get(p.id)?.spots.at(-1) || [0, -90]; const x = a[0] * s, y = (a[1] + pot) * s; tail = go([[x + 40, y - 30, 80], [x + 14, y, -58, 1, 0.3], [x + 10, y, -58, 0.84, 0.42], [x + 14, y, -58, 1.04, 0.56], [x + 10, y, -58, 0.84, 0.68], [x + 50, y - 40, 0, 0.8]], 800); setTimeout(() => G.sound.play('snip'), 260); }
    else if (tool === 'spray') { done = wait(720); tail = go([[78, -h, 0], [62, -h * 0.75, -8, 1.05, 0.2], [68, -h * 0.75, 4, 1.05, 0.36], [62, -h * 0.75, -8, 1.05, 0.55], [68, -h * 0.75, 4, 1.05, 0.72], [90, -h, 0, 0.8]], 1050); setTimeout(() => { G.sound.play('spray'); const puff = () => G.fx.add('puff', q.x + 24 * L.scale, q.y - (pot + 62) * L.scale, 9, 12); puff(); setTimeout(puff, 320); }, 200); }
    else if (tool === 'trowel') { done = wait(760); tail = go([[30, -60, 20], [18, -14, 24, 1, 0.2], [28, -30, -24, 1, 0.36], [14, -12, 24, 1, 0.52], [28, -34, -24, 1, 0.7], [34, -70, 0, 0.8]], 1060); setTimeout(() => { G.sound.play('dig'); rain('crumb', 520, 4, 4, 1); }, 180); }
    else { done = wait(60); tail = wait(80); }
    tail.then(() => { ghostBusy = false; g.hidden = true; });
    await done; busy.delete(spot);
  };

  /* Coins hop from a plant up to the counter. */
  Z.flyCoins = function (from, n, after) {
    const end = $('chip-coins').querySelector('.ico').getBoundingClientRect(); n = Math.min(7, Math.max(1, Math.ceil(n / 3)));
    for (let i = 0; i < n; i++) {
      const e = document.createElement('span'); e.innerHTML = G.icons.coin; $('flying').append(e); const x1 = end.left + end.width / 2, y1 = end.top + end.height / 2, mx = (from.x + x1) / 2 + (Math.random() - 0.5) * 130, my = Math.min(from.y, y1 + 130) - 30, pts = [];
      for (let q = 0; q <= 1.001; q += 0.1) { const u = 1 - q; pts.push({ transform: `translate(${u * u * from.x + 2 * u * q * mx + q * q * x1}px,${u * u * from.y + 2 * u * q * my + q * q * y1}px) scale(${1.15 - q * 0.3})` }); }
      e.style.transform = pts[0].transform; e.animate(pts, { duration: still.matches ? 1 : 620, delay: i * 65, easing: 'cubic-bezier(.4,0,.7,1)', fill: 'forwards' }).finished.catch(() => {}).then(() => { e.remove(); if (i === 0) G.sound.play('coin'); if (i === n - 1) after?.(); });
    }
  };

  /* The bouncing arrow used while learning. Give it an element, a spot name, or nothing to hide it. */
  Z.point = function (to) {
    const a = $('arrow'); if (!to) { a.hidden = true; return; }
    if (!a.firstChild) a.innerHTML = '<svg viewBox="0 0 44 52"><path d="M14 4h16v22h10L22 48 4 26h10z" fill="#ffcf45" stroke="#33190f" stroke-width="4" stroke-linejoin="round"/></svg>';
    const r = typeof to === 'string' ? Z.client(to, 122) : (b => ({ x: b.left + b.width / 2, y: b.top - 4 }))(to.getBoundingClientRect()); a.hidden = false; a.style.left = r.x + 'px'; a.style.top = r.y + 'px';
  };

  /* A small round portrait for messages. */
  Z.portrait = function (cv, p) {
    const q = cv.getContext('2d'), d = 2; cv.width = cv.height = 64 * d; q.setTransform(d, 0, 0, d, 0, 0);
    if (!p) { q.translate(32, 118); q.scale(1.05, 1.05); A.professor(q, 1, { still: true, noTin: true }); return; }
    const w = A.potSize(0); q.translate(32, 60); q.scale(0.98, 0.98); A.pot(q, p.pot, 0, p.moisture / 100); A.face(q, G.SPECIES[p.species].face, S.mood(state(), p), w.w, w.h, { lid: G.POTS[p.pot].shade });
  };
})(globalThis.Rootmates = globalThis.Rootmates || {});
