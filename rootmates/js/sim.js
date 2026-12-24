/* The rules of plant care. Nothing in here draws or touches the page, so it can be tested on its own. */
(function (G) {
  'use strict';
  const HOUR = 3600e3, DAY = 86400e3;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const S = G.sim = { HOUR, DAY, rng: Math.random };

  /* After this many hours away, time stops for the plants. A long break should never wipe out a collection. */
  S.MAX_AWAY = 60;
  S.POT_ROOM = [0.4, 0.7, 1]; /* share of a plant's full leaf count that each pot size can support */
  S.POT_NAMES = ['Small', 'Medium', 'Large'];

  S.dayOf = ms => Math.floor((ms - new Date(ms).getTimezoneOffset() * 60e3) / DAY);
  S.now = state => Date.now() + (state.offset || 0);

  /* ---------- Starting out ---------- */
  S.newState = function (ms) {
    return {
      v: 1, era: 0, savedAt: 0, offset: 0, lastSim: ms, begun: S.dayOf(ms), nextId: 1,
      coins: 10, xp: 0, streak: { count: 0, best: 0, last: null }, rain: 1,
      today: S.newDay(S.dayOf(ms)), plants: [], jars: [null], spots: ['sill1', 'sill2', 'shelf1', 'shelf2', 'floor1'],
      supplies: { food: 2, spray: 2, soil: 1 }, pots: ['clay'], wall: 'coral', walls: ['coral'], room: [], lampsOff: [], stored: [],
      seen: {}, awards: {}, quizAt: 0, step: 0, hints: {}, sound: true, tested: false,
      stats: { leaves: 0, matured: 0, patience: 0, rooted: 0, recovered: 0, rotsaved: 0, pestsgone: 0, beststreak: 0, kinds: 0, rares: 0, quizright: 0, decor: 0 }
    };
  };
  S.newDay = n => ({ n, checked: {}, fed: {}, done: false, quiz: null });

  S.newPlant = function (state, species, spot, extra) {
    const sp = G.SPECIES[species], used = state.plants.map(p => p.nick);
    const p = Object.assign({
      id: state.nextId++, species, nick: sp.names.find(n => !used.includes(n)) || sp.names[0], spot, pot: 'clay', size: 0,
      grown: 2.2, lost: 0, moisture: sp.dry + 22, health: 92, food: 55, rot: 0, wetH: 0, dryH: 0, burnH: 0, yellow: 0, pest: null,
      low: false, coins: 0, seed: Math.floor(S.rng() * 1e6), born: S.dayOf(S.now(state))
    }, extra);
    state.plants.push(p);
    state.seen[species] = true;
    S.countKinds(state);
    return p;
  };
  S.countKinds = function (state) {
    const kinds = new Set(state.plants.map(p => p.species));
    state.stats.kinds = Math.max(state.stats.kinds, kinds.size);
    state.stats.rares = Math.max(state.stats.rares, [...kinds].filter(k => G.SPECIES[k].rare).length);
  };

  /* ---------- Reading a plant ---------- */
  S.leaves = p => Math.floor(p.grown) - p.lost;
  S.room = p => Math.max(3, Math.round(G.SPECIES[p.species].max * S.POT_ROOM[p.size]));
  S.cramped = p => p.size < 2 && S.leaves(p) >= S.room(p);
  S.mature = p => Math.floor(p.grown) >= G.SPECIES[p.species].mature;
  S.canCut = p => S.leaves(p) >= 5 && p.health >= 60 && p.rot < 8 && !p.pest;

  S.rowOf = spot => G.SPOTS.find(s => s.id === spot).row;
  S.lampOn = function (state, row) {
    const lamp = row === 'shelf' ? 'lampShelf' : row === 'floor' ? 'lampFloor' : null;
    return !!lamp && state.room.includes(lamp) && !state.lampsOff.includes(row);
  };
  S.lightAt = (state, spot) => { const row = S.rowOf(spot); return G.ROWS[row].light + (S.lampOn(state, row) ? 1 : 0); };

  /* How fast this pot of soil dries, in moisture points a day. */
  S.dryRate = function (p, light) {
    const sp = G.SPECIES[p.species];
    const roots = clamp(S.leaves(p) / S.room(p), 0.2, 1);
    return sp.thirst * [0, 0.7, 1, 1.2][light] * G.POTS[p.pot].breath * (0.88 + 0.17 * roots);
  };

  /* What a finger in the soil would tell you. ok means "do not water". */
  S.soil = function (p) {
    const sp = G.SPECIES[p.species], m = p.moisture;
    if (m <= sp.crit) return { id: 'bone', name: 'Bone dry', ok: false, text: 'The soil has shrunk away from the pot. Water it now.' };
    if (m <= sp.dry) return { id: 'dry', name: 'Dry', ok: false, text: 'That is as dry as this plant likes it. Time for a good soak.' };
    if (m <= sp.dry + 6) return { id: 'nearly', name: 'Nearly dry', ok: false, text: 'Close enough. You can water today.' };
    if (m <= sp.wet) return { id: 'good', name: 'Lightly moist', ok: true, text: 'Still moist below the surface. Leave it be.' };
    return { id: 'wet', name: 'Wet', ok: true, text: 'Plenty of water in there. Let it dry out.' };
  };

  /* Everything wrong with a plant, worst first. */
  S.problems = function (state, p) {
    const sp = G.SPECIES[p.species], out = [], light = S.lightAt(state, p.spot), fit = sp.light[light - 1];
    const add = (id, bad, tool, title, text) => out.push({ id, bad, tool, title, text });
    if (p.rot >= 25) add('rot', 5, 'trowel', 'Root rot', 'The roots have been wet too long and are turning to mush. Repot into fresh mix to cut the bad roots away. Do not water it.');
    else if (p.rot >= 6) add('rot', 3, 'wait', 'Roots short of air', 'The soil has stayed wet too long. Hold off on water and let it dry out. It can still recover by itself.');
    if (p.moisture <= sp.crit) add('thirst', 4, 'water', 'Very thirsty', 'It is drooping because the soil is bone dry. A good soak should fix it.');
    if (p.pest) {
      const treated = p.pest.day === state.today.n;
      add('pest', treated ? 1 : 4, treated ? 'wait' : 'spray', G.PESTS[p.pest.kind].name,
        treated ? 'Treated for today. Spray once more tomorrow to catch the eggs that hatch.' : G.PESTS[p.pest.kind].about + ' Use the bug spray.');
    }
    if (p.burnH > 0) add('burn', 2, 'wait', 'Too much plant food', 'The tips are scorched. Skip feeding for a few days and it will settle.');
    if (sp.light[2] < 0.6 && light === 3) add('light', 2, 'glove', 'Too bright here', 'Strong light is bleaching the leaves. Move it somewhere softer.');
    else if (fit < 0.5) add('light', 2, 'glove', 'Too dark here', 'It will hardly grow in this spot. Move it nearer the window or add a grow light.');
    if (S.cramped(p) && p.rot < 25) add('cramped', 2, 'trowel', 'Out of room', 'Roots are circling the pot, so growth has almost stopped. Go up one pot size.');
    if (p.yellow >= 1) add('yellow', 2, 'snip', 'Yellow leaves', 'These will not turn green again. Trim them so the plant can put its energy into new ones.');
    if (p.food < 15 && p.health >= 60 && p.rot < 6) add('hungry', 1, 'food', 'Hungry', 'It has used up the goodness in its soil. A dose of plant food will help it grow.');
    return out.sort((a, b) => b.bad - a.bad);
  };

  S.mood = function (state, p) {
    const sp = G.SPECIES[p.species];
    if (p.rot >= 25 || p.health < 35) return 'sick';
    if (p.moisture <= sp.crit) return 'thirsty';
    if (p.pest) return 'itchy';
    if (p.rot >= 6 || p.wetH > sp.wetTol * 0.85) return 'soggy';
    if (p.moisture <= sp.dry * 0.75) return 'peckish';
    if (p.health > 80 && !S.problems(state, p).some(x => x.bad >= 2)) return 'happy';
    return 'ok';
  };

  /* 0 stands tall, 1 is flat out. Used by the drawing code. */
  S.droop = function (p) {
    const sp = G.SPECIES[p.species];
    const thirst = clamp((sp.dry * 0.8 - p.moisture) / (sp.dry * 0.8), 0, 1);
    return clamp(Math.max(thirst * 0.95, p.rot / 110, (55 - p.health) / 65), 0, 1);
  };

  /* ---------- Time passing ---------- */
  S.stepPlant = function (state, p, floor, events) {
    const sp = G.SPECIES[p.species], light = S.lightAt(state, p.spot), fit = sp.light[light - 1];
    p.moisture = Math.max(0, p.moisture - S.dryRate(p, light) / 24);

    if (p.moisture > sp.wet) p.wetH += 1; else p.wetH = Math.max(0, p.wetH - 2);
    if (p.wetH > sp.wetTol) p.rot = Math.min(100, p.rot + 1.1);
    else if (p.rot > 0 && p.rot < 25 && p.moisture <= sp.wet) p.rot = Math.max(0, p.rot - 0.5);
    else if (p.rot >= 25) p.rot = Math.min(100, p.rot + 0.15);

    if (p.moisture <= sp.crit) p.dryH += 1; else p.dryH = 0;
    if (p.burnH > 0) p.burnH -= 1;

    const parched = p.dryH > sp.dryTol, bleached = light === 3 && sp.light[2] < 0.6;
    let harm = 0;
    if (p.rot >= 25) harm += 0.3 + p.rot / 100;
    if (parched) harm += 0.7;
    if (p.pest) harm += p.pest.left > 1 ? 0.35 : 0.12;
    if (bleached) harm += 0.15;
    if (harm) p.health -= harm;
    else if (p.rot < 6 && p.moisture > sp.crit) p.health += 0.9;
    p.health = clamp(p.health, floor, 100);

    if (p.health < 40) p.low = true;
    if (p.low && p.health >= 85) { p.low = false; state.stats.recovered++; events.push({ type: 'recovered', id: p.id }); }

    if ((p.health < 55 || p.rot >= 25 || parched) && harm) p.yellow = Math.min(3, S.leaves(p) - 1, p.yellow + 0.035);

    /* Growing */
    const leaves = p.grown - p.lost, full = leaves >= sp.max;
    if (!full && p.health > 45 && p.rot < 25 && p.moisture > sp.crit) {
      let g = sp.rate / 24 * fit * (p.health / 100);
      if (p.food < 5) g *= 0.45;
      if (S.cramped(p)) g *= 0.12;
      if (p.pest) g *= 0.5;
      const before = Math.floor(p.grown), wasMature = S.mature(p);
      p.grown += g;
      if (Math.floor(p.grown) > before) {
        state.stats.leaves++;
        p.coins += 4;
        events.push({ type: 'leaf', id: p.id });
        if (!wasMature && S.mature(p)) { state.stats.matured++; events.push({ type: 'mature', id: p.id }); }
      }
      p.food = Math.max(0, p.food - sp.hunger / 24 * fit);
    }

    /* A plant never truly dies. It falls back to its roots and starts again. */
    if (p.health <= 0) {
      p.lost = Math.floor(p.grown) - 1; p.yellow = 0; p.rot = 0; p.wetH = 0; p.dryH = 0; p.pest = null;
      p.health = 30; p.moisture = sp.dry + 5; p.low = true;
      events.push({ type: 'collapse', id: p.id });
    }
  };

  S.stepJar = function (jar) { jar.roots = Math.min(100, jar.roots + 100 / (jar.days * 24)); };

  S.newDayStarts = function (state, day, events) {
    const missed = state.streak.last === null ? 0 : day - state.streak.last - 1;
    if (missed > 0 && state.streak.count > 0) {
      const used = Math.min(missed, state.rain), from = state.streak.count;
      state.rain -= used;
      for (let i = used; i < missed && state.streak.count > 0; i++) state.streak.count = Math.floor(state.streak.count / 2);
      state.streak.last = day - 1;
      events.push(state.streak.count === from ? { type: 'streaksaved', used } : { type: 'streakcut', from, to: state.streak.count });
    }
    state.today = S.newDay(day);
    for (const p of state.plants) if (p.health > 70) p.coins = Math.min(12, p.coins + 2 + Math.floor(S.leaves(p) / 5));

    /* At most one new pest a day, and none while the player is still learning. */
    if (S.level(state.xp) >= 3) {
      for (const p of state.plants) {
        if (p.pest) continue;
        const sp = G.SPECIES[p.species], damp = p.wetH > sp.wetTol * 0.9; /* only soil kept too wet breeds gnats */
        const chance = sp.pest * (p.health < 60 ? 1.8 : 1) + (damp ? 0.15 : 0);
        if (S.rng() < chance) {
          p.pest = { kind: damp ? 'gnats' : sp.likes, left: 2, day: null };
          events.push({ type: 'pest', id: p.id });
          break;
        }
      }
    }
  };

  /* Bring the garden up to date. Returns the list of things that happened. */
  S.advance = function (state, ms) {
    const events = [], hours = Math.floor((ms - state.lastSim) / HOUR);
    if (hours > 0) {
      const run = Math.min(hours, S.MAX_AWAY);
      const floors = state.plants.map(p => hours > 30 ? Math.min(p.health, 35) : 0);
      for (let h = 0; h < run; h++) {
        state.plants.forEach((p, i) => S.stepPlant(state, p, floors[i], events));
        state.jars.forEach((j, i) => {
          if (!j) return;
          const ready = j.roots >= 100;
          S.stepJar(j);
          if (!ready && j.roots >= 100) { state.stats.rooted++; events.push({ type: 'rooted', jar: i }); }
        });
      }
      state.lastSim += hours * HOUR;
      if (hours > S.MAX_AWAY) events.push({ type: 'longaway', days: Math.floor(hours / 24) });
    } else if (hours < -1) state.lastSim = ms; /* the device clock went backwards */
    const day = S.dayOf(ms);
    if (day > state.today.n) S.newDayStarts(state, day, events);
    return events;
  };

  /* ---------- Caring for a plant ----------
     Each returns { ok, text, coins, xp, ... }. ok is false when nothing was done or it was a mistake. */
  S.check = function (state, p) {
    const soil = S.soil(p), first = !state.today.checked[p.id];
    state.today.checked[p.id] = true;
    const r = { ok: true, soil, first, text: soil.name + '. ' + soil.text, coins: first ? 2 : 0, xp: first ? 4 : 0 };
    if (first && soil.ok) { r.coins += 2; r.xp += 3; r.patience = true; state.stats.patience++; }
    return r;
  };

  S.water = function (state, p) {
    const sp = G.SPECIES[p.species], soil = S.soil(p), before = p.moisture;
    p.moisture = Math.max(before, sp.soak);
    if (soil.ok) {
      /* The deep soil never got a chance to dry, so the roots have been without air for longer. */
      p.wetH += before > sp.wet ? sp.wetTol * 0.8 : sp.wetTol * 0.5;
      return { ok: false, over: true, text: soil.id === 'wet' ? 'That soil was already wet. Roots need air too, so let it dry out now.' : 'It was still moist down there. Once is fine, but a habit of this rots the roots.', coins: 0, xp: 0 };
    }
    p.dryH = 0;
    const text = soil.id === 'bone' ? 'Just in time! Watch it perk up.' : p.rot >= 25 ? 'Watered, but those roots are rotting. It needs fresh soil.' : 'A deep soak, right on time.';
    return { ok: true, text, coins: 5, xp: 9, rescue: soil.id === 'bone' };
  };

  S.feed = function (state, p) {
    if (state.supplies.food < 1) return { ok: false, none: 'food', text: 'You are out of plant food. The shop has more.' };
    if (p.health < 60 || p.rot >= 6) return { ok: false, text: 'Plant food is not medicine. Help it recover first, then feed it.' };
    if (p.moisture <= G.SPECIES[p.species].crit) return { ok: false, text: 'Water it first. Plant food burns dry roots.' };
    state.supplies.food--;
    if (p.food > 60) {
      p.burnH = 60; p.health = Math.max(20, p.health - 14); p.food = 100;
      return { ok: false, burn: true, text: 'Too much! It was still well fed, and the extra has scorched its tips.' };
    }
    p.food = Math.min(100, p.food + 55);
    return { ok: true, text: 'Yum. That should fuel some new leaves.', coins: 4, xp: 7 };
  };

  S.trim = function (state, p) {
    const n = Math.min(Math.floor(p.yellow), S.leaves(p) - 1);
    if (n < 1) return { ok: false, text: 'There is nothing to trim. Every leaf is earning its keep.' };
    p.lost += n; p.yellow = 0;
    return { ok: true, count: n, text: 'Snip! ' + (n === 1 ? 'One tired leaf' : n + ' tired leaves') + ' gone.', coins: 3, xp: 6 };
  };

  S.cut = function (state, p) {
    const slot = state.jars.indexOf(null), sp = G.SPECIES[p.species];
    if (!S.canCut(p)) return { ok: false, text: 'It needs at least five leaves and good health before you take a cutting.' };
    if (slot < 0) return { ok: false, text: 'Your rooting jar is in use. Pot up that cutting first.' };
    p.grown -= 1.0; p.health = Math.max(60, p.health - 5);
    /* Now and then a plain plant throws a patterned shoot. Growers call this a sport. */
    const special = Object.values(G.SPECIES).find(s => s.parent === p.species);
    const lucky = special && S.rng() < 0.06;
    state.jars[slot] = { species: lucky ? special.id : p.species, from: p.nick, roots: 0, days: sp.rare ? 4 : 2.5, seed: Math.floor(S.rng() * 1e6), lucky: !!lucky };
    return { ok: true, jar: slot, lucky, text: lucky ? 'Wait. Look at that leaf. This cutting is patterned!' : 'A clean cut below the node. Into the jar it goes.', coins: 0, xp: 12 };
  };

  S.spray = function (state, p) {
    if (!p.pest) return { ok: false, text: 'No bugs here. Save the spray for when you need it.' };
    if (p.pest.day === state.today.n) return { ok: false, text: 'Already treated today. The second round goes on tomorrow.' };
    if (state.supplies.spray < 1) return { ok: false, none: 'spray', text: 'You are out of bug spray. The shop has more.' };
    state.supplies.spray--;
    p.pest.left--; p.pest.day = state.today.n;
    if (p.pest.left <= 0) {
      const kind = p.pest.kind; p.pest = null; state.stats.pestsgone++;
      return { ok: true, cured: true, text: G.PESTS[kind].name + ' gone for good.', coins: 12, xp: 18 };
    }
    return { ok: true, text: 'Take that! Spray again tomorrow to catch the ones still in their eggs.', coins: 3, xp: 8 };
  };

  S.repot = function (state, p) {
    const rotten = p.rot >= 6, cramped = S.cramped(p), sp = G.SPECIES[p.species];
    if (!rotten && !cramped) return { ok: false, text: p.size === 2 && S.leaves(p) >= sp.max ? 'It is fully grown and settled in the biggest pot.' : 'It still has room to grow. A pot that is too big stays wet for too long.' };
    if (state.supplies.soil < 1) return { ok: false, none: 'soil', text: 'You need a bag of fresh potting mix. The shop has some.' };
    state.supplies.soil--;
    p.moisture = sp.dry + 18; p.wetH = 0; p.dryH = 0; p.food = Math.min(100, p.food + 25);
    if (cramped && p.rot < 25) p.size++;
    if (rotten) {
      const bad = p.rot >= 25; p.rot = 0; p.health = Math.max(p.health, 38);
      if (bad) state.stats.rotsaved++;
      return { ok: true, rot: true, text: 'Mushy roots trimmed, fresh mix in. Now go easy on the water.', coins: 6, xp: 16 };
    }
    return { ok: true, text: 'Ahh, legroom. New roots will fill this pot in no time.', coins: 8, xp: 16 };
  };

  S.move = function (state, p, spot) {
    const other = state.plants.find(o => o.spot === spot);
    if (other) other.spot = p.spot;
    p.spot = spot;
    return { ok: true, other, light: S.lightAt(state, spot), fit: G.SPECIES[p.species].light[S.lightAt(state, spot) - 1] };
  };

  S.giftValue = sp => sp.rare ? Math.round(sp.price * 0.4) : 25 + Math.round(sp.price * 0.3);

  /* ---------- The daily round and streak ---------- */
  S.roundGoal = state => Math.min(5, state.plants.length);
  S.roundCount = state => state.plants.filter(p => state.today.checked[p.id]).length;
  S.finishRound = function (state) {
    if (state.today.done || !state.plants.length || S.roundCount(state) < S.roundGoal(state)) return null;
    const st = state.streak, day = state.today.n;
    state.today.done = true;
    st.count++; st.last = day; st.best = Math.max(st.best, st.count);
    state.stats.beststreak = st.best;
    const r = { count: st.count, coins: 10 + Math.min(st.count, 10) * 2, xp: 20, rain: false, bonus: 0 };
    if (st.count % 7 === 0) { r.bonus = 50; if (state.rain < 2) { state.rain++; r.rain = true; } }
    return r;
  };

  /* ---------- Levels ---------- */
  S.need = level => 40 + (level - 1) * 55; /* xp to get from this level to the next */
  S.level = function (xp) { let l = 1; while (xp >= S.need(l)) { xp -= S.need(l); l++; } return l; };
  S.levelInto = function (xp) { let l = 1; while (xp >= S.need(l)) { xp -= S.need(l); l++; } return { level: l, into: xp, need: S.need(l) }; };

  S.freeSpots = state => state.spots.filter(s => !state.plants.some(p => p.spot === s));

  S.newAwards = function (state) {
    const won = G.AWARDS.filter(a => !state.awards[a.id] && (state.stats[a.stat] || 0) >= a.goal);
    for (const a of won) { state.awards[a.id] = state.today.n; state.coins += a.coins; }
    return won;
  };
})(globalThis.Rootmates = globalThis.Rootmates || {});
