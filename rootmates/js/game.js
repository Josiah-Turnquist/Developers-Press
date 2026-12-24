/* Ties it all together: taps, rewards, the daily round, the tutorial and saving. */
(function (G) {
  'use strict';
  /* Shows the "Sleep until tomorrow" button. Set this to false before giving the game to real players. */
  G.TESTING = true;

  const S = G.sim, Z = G.scene, H = G.sheets, $ = id => document.getElementById(id);
  const game = G.game = { state: null, tool: null, carry: null, cloud: false };
  let noteTimer = 0, noteSticky = false, lastPull = Date.now(), nudge = 0, started = false;

  /* ---------- Saving and the top bar ---------- */
  game.commit = function () { S.countKinds(game.state); G.save.write(game.state); hud(); Z.sync(); };
  function hud() {
    const s = game.state, l = S.levelInto(s.xp); $('level').textContent = l.level; $('xpbar').style.width = l.into / l.need * 100 + '%'; const bar = $('xpbar').parentElement; bar.setAttribute('aria-valuenow', Math.round(l.into / l.need * 100)); $('chip-level').title = `Level ${l.level}. ${l.need - l.into} points to the next.`;
    if (!coinsFlying) $('coins').textContent = s.coins; $('streak').textContent = s.streak.count;
    $('today-dot').hidden = s.step < 4 || (s.today.done && !!s.today.quiz);
    for (const t of G.TOOLS) if (t.supply) { const e = $('tool-' + t.id).querySelector('.count'), n = s.supplies[t.supply]; e.textContent = n; e.classList.toggle('none', n < 1); }
  }
  let coinsFlying = 0;
  const bump = id => { const e = $(id); e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); };

  /* Pays out coins and points, with coins flying up from a plant if you name its spot. */
  game.reward = function (r, spot) {
    const s = game.state, before = S.level(s.xp); s.coins += r.coins || 0; s.xp += r.xp || 0;
    if (r.coins) { coinsFlying++; const from = spot ? Z.client(spot, 70) : { x: innerWidth / 2, y: innerHeight * 0.6 }; Z.flyCoins(from, r.coins, () => { coinsFlying--; hud(); bump('chip-coins'); }); if (spot) Z.words(spot, '+' + r.coins, '#ffe27a'); }
    const now = S.level(s.xp); for (let l = before + 1; l <= now; l++) { const bonus = 20 + l * 5; s.coins += bonus; H.queue(() => { Z.party(); H.levelUp(l, bonus); }); }
    awards(); game.commit();
  };
  function awards() { S.newAwards(game.state).forEach((a, i) => setTimeout(() => { const e = document.createElement('div'); e.className = 'toast'; e.innerHTML = `<span class="ico">${G.icons.medal}</span><div><b>${a.name}</b>${a.text}. +${a.coins} coins</div>`; $('toasts').append(e); G.sound.play('award'); setTimeout(() => e.remove(), 4900); }, 500 + i * 900)); }

  /* ---------- Messages ---------- */
  game.say = function (text, who, o = {}) {
    clearTimeout(noteTimer); noteSticky = !!o.stay; const n = $('note'), b = $('note-act'); $('note-text').textContent = text; Z.portrait($('note-face'), who); n.hidden = true; void n.offsetWidth; n.hidden = false;
    b.hidden = !o.button; if (o.button) { b.className = 'btn sun'; b.textContent = o.button; b.onclick = o.act; }
    if (!who) Z.talk(Math.min(3.5, text.length * 0.04)); if (!o.stay) noteTimer = setTimeout(() => { n.hidden = true; guide(); }, Math.max(3200, text.length * 62));
  };
  const hush = () => { clearTimeout(noteTimer); noteSticky = false; $('note').hidden = true; };

  /* ---------- Tools ---------- */
  game.choose = function (id) {
    game.tool = game.tool === id && id !== 'glove' ? null : id; if (game.carry && game.carry.type === 'move') game.carry = null;
    document.querySelectorAll('.tool').forEach(b => b.setAttribute('aria-pressed', b.dataset.tool === game.tool)); Z.dropTool(); guide();
  };
  function hint() { /* explains a tool the first two times it is picked up */
    const s = game.state, t = G.TOOLS.find(x => x.id === game.tool); if (!t || s.step < 4) return;
    if ((s.hints[t.id] = (s.hints[t.id] || 0) + 1) <= 2) game.say(t.hint + '.');
  }
  const putDown = () => { game.tool = null; document.querySelectorAll('.tool').forEach(b => b.setAttribute('aria-pressed', 'false')); Z.dropTool(); };
  const plantOn = spot => game.state.plants.find(p => p.spot === spot);

  function gather(p) { /* pick up coins a plant has made */
    if (!p.coins) return false; const n = p.coins; p.coins = 0; game.reward({ coins: n, xp: 0 }, p.spot); return true;
  }

  game.tapSpot = function (id) {
    const s = game.state, spot = G.SPOTS.find(x => x.id === id), p = plantOn(id); if (Z.isBusy(id)) return;
    if (!s.spots.includes(id)) { G.sound.play('tap'); H.crate(spot); return; }
    if (game.carry) return place(id, p);
    if (!p) { G.sound.play('tap'); game.say(game.tool === 'glove' ? 'Pick up a plant first, then tap this spot.' : `A free spot with ${G.LIGHT_NAMES[S.lightAt(s, id)].toLowerCase()}. The shop has plants looking for a home.`); return; }
    if (game.tool === 'glove') { gather(p); game.carry = { type: 'move', id: p.id }; G.sound.play('lift'); game.say(`Where should ${p.nick} go? Tap any spot.`, p, { stay: true, button: 'Put back', act: () => { game.carry = null; hush(); G.sound.play('drop'); } }); return; }
    if (game.tool) return game.use(game.tool, id);
    const got = gather(p); G.sound.play('tap'); if (!got) H.plant(p); else Z.bounce(p, true);
  };

  function place(id, p) {
    const s = game.state, k = game.carry;
    if (k.type === 'move') { const mine = s.plants.find(x => x.id === k.id); game.carry = null; hush(); if (id === mine.spot) { G.sound.play('drop'); return; } const r = S.move(s, mine, id); G.sound.play('drop'); Z.bounce(mine, r.fit >= 0.85); if (r.other) Z.bounce(r.other); game.commit(); const name = G.LIGHT_NAMES[r.light].toLowerCase(), hot = G.SPECIES[mine.species].light[2] < 0.6 && r.light === 3; game.say(hot ? `Ooh, that is a bit much. ${name[0].toUpperCase() + name.slice(1)} will bleach my leaves.` : r.fit >= 0.85 ? `Ahh, ${name}. Perfect.` : r.fit >= 0.5 ? `${name[0].toUpperCase() + name.slice(1)}. I can live with this.` : 'It is awfully dark over here. I will barely grow.', mine); return; }
    if (p) { game.say('That spot is taken. Pick one that is glowing.', null, { stay: true, button: 'Cancel', act: cancel }); return; }
    game.carry = null; hush(); let extra = {}, story = '';
    if (k.type === 'buy') { const sp = G.SPECIES[k.species]; if (s.coins < sp.price) return; s.coins -= sp.price; } else { const j = s.jars[k.jar]; s.jars[k.jar] = null; extra = { seed: j.seed, grown: 2.4 }; story = j.lucky ? `a lucky surprise grown from ${j.from}` : `grown from ${j.from}`; k.species = j.species; }
    const n = S.newPlant(s, k.species, id, extra); game.commit(); Z.land(n); awards(); setTimeout(() => { Z.burst(id, 'spark', 12, 80, 40); H.queue(() => { G.sound.play('good'); H.newPlant(n, story); }); }, 650);
  }
  const cancel = () => { game.carry = null; hush(); G.sound.play('tap'); };

  game.use = async function (tool, spot) {
    const s = game.state, p = plantOn(spot); if (!p || Z.isBusy(spot)) return; G.sound.wake(); gather(p);
    /* Work out first whether the tool does anything, so nobody watches an animation that ends in "no". */
    if (tool === 'snip' && p.yellow < 1) { if (S.canCut(p)) return H.plant(p); game.say(S.trim(s, p).text + ' ' + S.cut(s, p).text, p); Z.bounce(p); G.sound.play('tap'); return; }
    if (tool === 'glove') return;
    if (tool !== 'finger' && tool !== 'water') { const trial = JSON.parse(JSON.stringify(s)), r = { food: S.feed, spray: S.spray, trowel: S.repot, snip: S.trim }[tool](trial, trial.plants.find(x => x.id === p.id)); if (!r.ok && !r.burn) { G.sound.play('oops'); game.say(r.text, null, r.none ? { button: 'Shop', act: () => { hush(); H.shop('supplies'); } } : {}); return; } }
    await Z.play(tool, spot); if (!s.plants.includes(p)) return;
    let r;
    if (tool === 'finger') r = S.check(s, p); else r = { water: S.water, food: S.feed, spray: S.spray, trowel: S.repot, snip: S.trim }[tool](s, p);
    const good = r.ok && !(tool === 'finger' && !r.soil.ok); Z.bounce(p, good);
    if (tool === 'water' && r.ok) { Z.burst(spot, 'heart', 4, 96, 26); setTimeout(() => G.sound.play('good'), 420); }
    if (tool === 'finger' && r.patience) Z.burst(spot, 'spark', 4, 90, 26);
    if (tool === 'food' && r.ok) { Z.burst(spot, 'heart', 3, 96, 26); G.sound.play('good'); } if (tool === 'snip') Z.burst(spot, 'old', r.count * 3, 90, 26);
    if (tool === 'spray') Z.burst(spot, r.cured ? 'spark' : 'puff', 8, 100, 30); if (tool === 'trowel') { Z.burst(spot, 'leaf', 6, 80, 26); G.sound.play('good'); }
    if (!r.ok) { G.sound.play('oops'); }
    game.reward({ coins: r.coins || 0, xp: r.xp || 0 }, spot);
    if (s.step < 4) { tutorial(tool, r, p); return; }
    game.say(r.text, r.over || r.burn ? null : p); finish();
  };
  game.cut = async function (p) { const s = game.state; await Z.play('snip', p.spot); const r = S.cut(s, p); if (r.ok) { Z.burst(p.spot, 'leaf', 8, 100, 24); Z.bounce(p); game.reward(r, p.spot); if (r.lucky) { G.sound.play('award'); Z.party(); } } game.say(r.text, null); };

  function finish() { const r = S.finishRound(game.state); if (!r) return; game.reward({ coins: r.coins + r.bonus, xp: r.xp }); bump('chip-streak'); H.queue(() => { hush(); H.roundDone(r); }); }

  /* ---------- Everything else you can tap ---------- */
  game.tapJar = function (i) { G.sound.play('tap'); if (game.state.jars[i]) H.jar(i); else game.say('An empty jar, ready for a cutting. Use the scissors on a healthy plant with five leaves or more.'); };
  game.startPotting = i => { game.carry = { type: 'jar', jar: i }; putDown(); game.say('Tap a glowing spot for your new plant.', null, { stay: true, button: 'Cancel', act: cancel }); };
  game.giveCutting = (i, n) => { game.state.jars[i] = null; game.reward({ coins: n, xp: 10 }); game.say('Off it goes to a good home. Your neighbour is thrilled.'); };
  game.giveAway = (p, n) => { Z.burst(p.spot, 'heart', 8, 60, 30); game.state.plants = game.state.plants.filter(x => x !== p); game.reward({ coins: n, xp: 0 }); game.say(`${p.nick} has a new home next door. You can wave through the window.`); if (game.state.today.done === false) finish(); };
  game.openSpot = spot => { const s = game.state; if (s.coins < spot.price) return; s.coins -= spot.price; s.spots.push(spot.id); Z.burst(spot.id, 'crumb', 18, 24, 34); G.sound.play('dig'); game.commit(); game.say('Room for one more!'); };
  game.toggleLamp = row => { const l = game.state.lampsOff, i = l.indexOf(row); if (i < 0) l.push(row); else l.splice(i, 1); G.sound.play('tap'); Z.redraw(); game.commit(); };
  game.tapProfessor = function () {
    const s = game.state; G.sound.play('tap'); if (s.step < 4) return guide(true);
    const worst = s.plants.map(p => ({ p, x: S.problems(s, p)[0] })).filter(q => q.x && q.x.bad >= 2).sort((a, b) => b.x.bad - a.x.bad)[0], left = s.plants.filter(p => !s.today.checked[p.id]);
    if (worst) return game.say(`${worst.p.nick}: ${worst.x.title.toLowerCase()}. ${worst.x.text}`); if (!s.today.done && left.length) return game.say(`Feel the soil on ${left[0].nick} next. Fingers beat calendars.`);
    const p = s.plants[nudge++ % s.plants.length], sp = G.SPECIES[p.species]; game.say(`${sp.name} tip: ${sp.care.tip}`);
  };
  game.buy = function (kind, id, tab) {
    const s = game.state;
    if (kind === 'plant') { const sp = G.SPECIES[id]; if (s.coins < sp.price) return; if (!S.freeSpots(s).length) { H.close(); game.say('There is no free spot. Tap a crate to open one up.'); return; } putDown(); H.close(); game.carry = { type: 'buy', species: id }; game.say(`Tap a glowing spot for your ${sp.name}. It likes ${G.LIGHT_NAMES[sp.light.indexOf(Math.max(...sp.light)) + 1].toLowerCase()}.`, null, { stay: true, button: 'Cancel', act: cancel }); return; }
    const item = { pot: G.POTS, room: G.ROOM, supply: G.SUPPLIES }[kind][id]; if (s.coins < item.price) return; s.coins -= item.price;
    if (kind === 'pot') s.pots.push(id); if (kind === 'supply') { if (id === 'rain') s.rain++; else s.supplies[id] += item.amount; }
    if (kind === 'room') { s.stats.decor++; if (item.kind === 'wall') { s.walls.push(item.wall); s.wall = item.wall; } else if (item.kind === 'jar') { s.jars.push(null); s.room.push(id); } else s.room.push(id); Z.redraw(); }
    G.sound.play('good'); awards(); game.commit(); bump('chip-coins'); H.shop(tab);
  };

  /* ---------- Learning the ropes ---------- */
  function guide(again) { /* shows the next step, if there is one */
    const s = game.state; if (!s || s.step >= 4 || H.isOpen() || !s.plants.length) { Z.point(null); return; } const p = s.plants[0], tool = s.step === 1 ? 'finger' : 'water';
    if (again || $('note').hidden) game.say(s.step === 1 ? 'Before you water, always check. Pick the green glove, then tap ' + p.nick + '.' : `Dry all the way down! Pick the watering can, then tap ${p.nick}.`, null, { stay: true });
    Z.point(game.tool === tool ? p.spot : $('tool-' + tool));
  }
  function tutorial(tool, r, p) {
    const s = game.state; if (s.step === 1 && tool === 'finger') s.step = 2; if (s.step === 2 && S.soil(p).ok) s.step = 4; game.commit(); hush();
    if (s.step < 4) return setTimeout(guide, 500); Z.point(null); putDown(); game.say(`Look at ${p.nick} perk up! That is the whole secret: feel the soil, and water only when it is dry.`); setTimeout(finish, 2600);
  }
  /* Called whenever the signs are all put away. */
  game.settle = () => { if (game.state?.step > 0 && game.state.step < 4) guide(); };

  /* ---------- Time ---------- */
  function catchUp(greet) {
    const s = game.state, day = s.today.n, ev = S.advance(s, S.now(s)), find = id => s.plants.find(p => p.id === id), lines = [], leaves = {}; let xp = 0;
    for (const e of ev) if (e.type === 'leaf') { leaves[e.id] = (leaves[e.id] || 0) + 1; xp += 8; }
    const name = p => `<b>${p.nick.replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';')}</b>`;
    for (const e of ev) { const p = find(e.id);
      if (e.type === 'longaway') lines.unshift([null, `You were away for ${e.days} days. I kept an eye on things, but they are glad you are back.`]);
      if (e.type === 'streaksaved') lines.push([null, `A <b>rain check</b> covered ${e.used === 1 ? 'the day' : `the ${e.used} days`} you missed. Your streak is safe.`]);
      if (e.type === 'streakcut') lines.push([null, `You missed a day, so your streak was trimmed from ${e.from} to ${e.to}. It will grow back.`]);
      if (e.type === 'pest') lines.push([p, `Uh oh. ${name(p)} has ${G.PESTS[p.pest.kind].name.toLowerCase()}.`]);
      if (e.type === 'rooted') lines.push([null, 'The cutting in your jar has roots and is ready to pot.']);
      if (e.type === 'mature') { lines.push([p, `${name(p)} is all grown up!`]); xp += 40; }
      if (e.type === 'recovered') { lines.push([p, `${name(p)} has made a full recovery. Well done.`]); xp += 25; }
      if (e.type === 'collapse') lines.push([p, `${name(p)} withered back to its roots, but it is still alive. Treat it gently and it will regrow.`]); }
    for (const id in leaves) { const p = find(+id); lines.push([p, leaves[id] === 1 ? `${name(p)} is opening a new leaf.` : `${name(p)} grew ${leaves[id]} new leaves.`]); }
    const newDay = s.today.n > day;
    if (newDay && game.state.step >= 4) for (const p of s.plants) { if (S.mood(s, p) === 'thirsty') lines.push([p, `${name(p)} looks badly thirsty.`]); else if (p.rot >= 25) lines.push([p, `${name(p)} looks unwell. Check its roots.`]); }
    if ((greet || newDay) && lines.length && s.step >= 4) { Z.hold = true; Z.sync(); H.queue(() => H.morning(newDay ? 'Good morning' : 'Welcome back', lines.slice(0, 6), () => { Z.hold = false; if (xp) game.reward({ xp }); game.commit(); })); } else if (xp) game.reward({ xp });
    if (ev.length || newDay) { awards(); game.commit(); } else if (greet) game.commit(); else hud();
  }
  game.skipDay = function () {
    const s = game.state; hush(); putDown(); game.carry = null; const veil = document.createElement('div'); veil.style.cssText = 'position:fixed;inset:0;background:#1d2456;z-index:40;opacity:0;pointer-events:none'; document.body.append(veil);
    veil.animate([{ opacity: 0 }, { opacity: 1, offset: 0.4 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], 1300).finished.catch(() => {}).then(() => veil.remove()); setTimeout(() => { s.offset += S.DAY; s.tested = true; catchUp(true); }, 650);
  };

  /* ---------- Starting up ---------- */
  function newGarden(era = 0) {
    game.state = S.newState(Date.now()); game.state.era = era; hud(); Z.buttons();
    H.welcome(name => { const s = game.state, p = S.newPlant(s, 'pothos', 'shelf1', { nick: name, moisture: 25, grown: 3.2 }); s.step = 1; G.sound.wake(); game.commit(); Z.land(p); });
  }
  game.startOver = () => { hush(); putDown(); game.carry = null; Z.views.clear(); Z.redraw(); setTimeout(() => newGarden(game.state.era + 1), 260); };
  function open(s) { game.state = s; G.sound.on = s.sound; Z.views.clear(); Z.redraw(); Z.sync(); hud(); catchUp(true); setTimeout(guide, 900); }

  async function start(kept) {
    if (started) return; started = true;
    $('tray').innerHTML = G.TOOLS.map((t, i) => `<button class="tool" id="tool-${t.id}" data-tool="${t.id}" aria-pressed="false" aria-label="${t.name}. ${t.hint}." title="${t.name} (${i + 1})">${G.icons[t.id]}${t.supply ? '<span class="count">0</span>' : ''}</button>`).join('');
    document.querySelectorAll('[data-icon]').forEach(e => { e.innerHTML = G.icons[e.dataset.icon]; });
    document.querySelectorAll('.tool').forEach(b => { b.onclick = () => { G.sound.play('pick'); if (game.carry && game.carry.type !== 'move') cancel(); else if (game.carry) hush(); game.choose(b.dataset.tool); hint(); }; });
    const menu = (id, f) => { $(id).onclick = () => { G.sound.play('tap'); if (game.state.step >= 4 || id === 'open-settings') { if (game.carry) cancel(); if (!noteSticky) hush(); f(); } else guide(true); }; }; menu('open-today', H.today); menu('chip-streak', H.today); menu('open-shop', () => H.shop()); menu('open-book', () => H.book()); menu('open-settings', H.settings);
    addEventListener('pointerdown', () => G.sound.wake(), true);
    addEventListener('keydown', e => { G.sound.wake(); if (H.isOpen() || e.target.matches('input') || e.metaKey || e.ctrlKey) return; if (e.key === 'Escape') { if (game.carry) cancel(); putDown(); guide(); } const t = G.TOOLS[+e.key - 1]; if (t) $('tool-' + t.id).click(); });
    H.start(); let local = G.save.load(); const spare = kept?.save && JSON.parse(kept.save); if (spare?.v === 1 && G.save.better(spare, local)) local = spare; game.state = local || S.newState(Date.now()); Z.start();
    const cloud = G.save.connect().then(s => { game.cloud = !!s || G.save.linked; return s; });
    if (local) open(local);
    else { const s = await Promise.race([cloud, new Promise(r => setTimeout(r, 6000))]); if (s) open(s); else newGarden(); }
    cloud.then(s => { if (s && game.state !== s && G.save.better(s, game.state)) { if (H.isOpen()) H.close(); open(s); game.say('Found your saved garden. Welcome back!'); } else if (game.state.plants.length) game.commit(); });
    setInterval(() => { if (!document.hidden && game.state.step >= 4) catchUp(false); }, 30000);
    document.addEventListener('visibilitychange', async () => { if (document.hidden) { if (game.state.plants.length) G.save.write(game.state); return; } if (Date.now() - lastPull > 60000) { lastPull = Date.now(); const s = await G.save.refresh(); if (s && G.save.better(s, game.state)) return open(s); } if (game.state.step >= 4) catchUp(true); });
    addEventListener('resize', () => setTimeout(() => { if (game.state.step < 4) guide(); }, 100));
    window.claude?.hot?.snapshot?.(() => ({ save: JSON.stringify(game.state) }));
  }
  const hot = window.claude?.hot; if (hot?.ready) hot.ready(d => start(d)); else start(hot?.data);
})(globalThis.Rootmates = globalThis.Rootmates || {});
