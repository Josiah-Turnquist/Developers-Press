/* The wooden signs that pop up: plant cards, the shop, the plant book, today's list and celebrations. */
(function (G) {
  'use strict';
  const A = G.art, S = G.sim, $ = id => document.getElementById(id), H = G.sheets = {};
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), ico = n => `<span class="ico">${G.icons[n]}</span>`;
  const st = () => G.game.state, still = matchMedia('(prefers-reduced-motion: reduce)');
  const price = n => `${ico('coin')}${n}`;
  let live = null, onClose = null, line = [];

  /* ---------- Opening and closing ---------- */
  H.open = function (title, html, setup, closed) {
    const d = $('sheet'), body = $('sheet-body'); live = null; onClose = closed || null; $('sheet-title').textContent = title; body.innerHTML = html;
    if (!d.open) d.showModal(); body.scrollTop = 0; body.focus({ preventScroll: true }); setup?.(body); G.scene.dropTool(); G.scene.point(null); $('ghost').hidden = true;
  };
  H.close = () => $('sheet').close();
  H.isOpen = () => $('sheet').open;
  H.start = function () {
    const d = $('sheet'); $('sheet-close').innerHTML = G.icons.close; $('sheet-close').onclick = () => { G.sound.play('tap'); d.close(); };
    d.addEventListener('click', e => { if (e.target === d) d.close(); });
    d.addEventListener('close', () => { live = null; const f = onClose; onClose = null; f?.(); setTimeout(next, 220); });
  };
  /* Celebrations wait their turn, so two never land on top of each other. */
  H.queue = f => { line.push(f); if (!$('sheet').open) setTimeout(next, 350); };
  function next() { if (!$('sheet').open && line.length) line.shift()(); else if (!$('sheet').open) G.game.settle(); }

  /* Keeps drawing onto the pictures in a sign while it is open. */
  function animate(list) {
    const mine = live = {}; let t0 = performance.now();
    (function go(ms) { if (live !== mine) return; const t = still.matches ? 1 : (ms - t0) / 1000; for (const [cv, high, foot, draw, wide] of list) if (cv.isConnected) A.snapshot(cv, c => draw(c, t), high, foot, wide); if (!still.matches) requestAnimationFrame(go); })(t0);
  }
  const showOff = (id, o) => A.view(id, Object.assign({ grown: G.SPECIES[id].max * 0.62, size: 1, seed: 11, mood: 'happy', bloom: 1 }, o));
  const paintCards = body => body.querySelectorAll('canvas[data-plant]').forEach(cv => A.snapshot(cv, c => A.plant(c, showOff(cv.dataset.plant), 1.2), 205));
  const paintPots = body => body.querySelectorAll('canvas[data-pot]').forEach(cv => A.snapshot(cv, c => { A.pot(c, cv.dataset.pot, 0, 0.6); A.face(c, { eye: 'round', brow: 'none', mouth: 'grin' }, 'ok', 58, 50, { lid: G.POTS[cv.dataset.pot].shade }); }, 84, 0.86));
  const on = (body, sel, f) => body.querySelectorAll(sel).forEach(b => { b.onclick = () => { G.sound.play('tap'); f(b.dataset, b); }; });
  const tabs = (list, at) => `<div class="tabs" role="tablist">${list.map(([id, name]) => `<button role="tab" data-tab="${id}" aria-selected="${id === at}">${name}</button>`).join('')}</div>`;

  /* ---------- First visit ---------- */
  H.welcome = function (done) {
    const names = G.SPECIES.pothos.names; let name = names[0], sent = false;
    H.open('Welcome!', `<div class="stack"><p class="logo">Rootmates</p><canvas class="hero" id="w-hero"></canvas>
      <p>I'm <b>Professor Loam</b>. I live in this bean tin and I know rather a lot about dirt. This golden pothos needs a home, and you look like a natural.</p>
      <label for="w-name">What will you call it?</label><div class="row"><input type="text" id="w-name" maxlength="14" value="${names[0]}" autocomplete="off" style="flex:1 1 180px"><button class="btn sun big" id="w-go">Take it home</button></div></div>`, body => {
      const baby = A.view('pothos', { grown: 3.3, mood: 'happy', soil: 0.6 }); animate([[$('w-hero'), 172, 0.92, (c, t) => { c.save(); c.translate(-46, 0); c.scale(1.12, 1.12); baby.blink = t % 3.7 < 0.14 ? 1 : 0; baby.lookX = 0.8; A.plant(c, baby, t); c.restore(); c.translate(66, 2); c.scale(1.1, 1.1); A.professor(c, t, { talk: t % 5 < 2.6 && !still.matches, lookX: -0.8 }); }]]);
      $('w-go').onclick = () => { sent = true; name = $('w-name').value.trim() || names[0]; H.close(); }; $('w-name').onkeydown = e => { if (e.key === 'Enter') $('w-go').click(); };
    }, () => done(sent ? name : names[0]));
  };

  /* ---------- One plant ---------- */
  const QUOTES = { sick: 'I do not feel well at all.', thirsty: 'Water... please... so dusty...', itchy: 'Something is tickling my leaves and I do not like it!', soggy: 'My feet are wet. My feet have been wet for ages.', peckish: 'I could go for a drink soon.' };
  H.plant = function (p) {
    const s = st(), sp = G.SPECIES[p.species], light = S.lightAt(s, p.spot), fit = sp.light[light - 1], issues = S.problems(s, p), checked = s.today.checked[p.id], soil = S.soil(p), mood = S.mood(s, p);
    const first = checked && !soil.ok && p.rot < 25 && !issues.some(x => x.id === 'thirst') ? { bad: 3, tool: 'water', title: 'Ready for water', text: soil.text } : null;
    const needs = (first ? [first] : []).concat(issues), age = Math.max(0, s.today.n - p.born), sunny = sp.light[2] < 0.6 && light === 3;
    const verb = { water: 'Water', food: 'Feed', snip: 'Trim', spray: 'Spray', trowel: 'Repot', glove: 'Move' };
    const fact = (label, value, cls = '') => `<li class="${cls}"><small>${label}</small><b>${value}</b></li>`;
    H.open(p.nick, `<div class="stack">
      <div class="plant-top"><figure><canvas id="p-live"></canvas><figcaption>${sp.rare ? 'Rare! ' : ''}<b>${sp.name}</b><br><i>${esc(sp.latin)}</i></figcaption></figure><figure><canvas id="p-cut"></canvas><figcaption>${checked ? `<b>${soil.name}.</b> Yellow mark: time to water. Blue mark: too wet.` : 'You have not felt the soil today.'}</figcaption></figure></div>
      <p class="quote">${esc(QUOTES[mood] || sp.line)}</p>
      ${needs.length ? needs.map(x => `<div class="need"><h3>${x.title}</h3><p>${x.text}</p>${verb[x.tool] ? `<button class="btn sun" data-do="${x.tool}">${ico(x.tool)}${verb[x.tool]}</button>` : ''}</div>`).join('') : `<div class="need calm"><h3>${checked ? 'All good' : 'Nothing obvious'}</h3><p>${checked ? 'No water, no fuss. Sometimes the best care is leaving it alone.' : 'It looks fine from here, but only the soil can tell you if it needs water.'}</p></div>`}
      ${checked ? '' : `<button class="btn big center" data-do="finger">${ico('finger')}Feel the soil</button>`}
      <ul class="facts">${fact('Light', G.LIGHT_NAMES[light], sunny || fit < 0.5 ? 'bad' : fit >= 0.85 ? 'good' : '')}${fact('Plant food', p.burnH > 0 ? 'Too much' : p.food > 60 ? 'Well fed' : p.food >= 15 ? 'Enough' : 'Hungry', p.burnH > 0 ? 'bad' : p.food >= 15 ? 'good' : 'bad')}${fact('Roots', p.rot >= 25 ? 'Rotting' : p.rot >= 6 ? 'Struggling' : S.cramped(p) ? 'Cramped' : S.leaves(p) >= sp.max ? 'Settled' : 'Room to grow', p.rot >= 6 || S.cramped(p) ? 'bad' : 'good')}${fact('Health', p.health > 85 ? 'Thriving' : p.health > 60 ? 'Fair' : p.health > 35 ? 'Poorly' : 'Very ill', p.health > 85 ? 'good' : p.health > 60 ? '' : 'bad')}${fact('Leaves', `${S.leaves(p)}${S.mature(p) ? ', grown up' : ''}`)}${fact('With you', age === 0 ? 'Since today' : age === 1 ? '1 day' : age + ' days')}</ul>
      <details><summary>How to care for a real one</summary><dl><dt>Water</dt><dd>${sp.care.water}</dd><dt>Light</dt><dd>${sp.care.light}</dd><dt>Soil</dt><dd>${sp.care.soil}</dd><dt>Making more</dt><dd>${sp.prop}</dd><dt>Tip</dt><dd>${sp.care.tip}</dd><dt>Good to know</dt><dd>${sp.fact}</dd></dl></details>
      <h3>Pot</h3><div class="swatches">${s.pots.map(id => `<button data-pot="${id}" aria-pressed="${p.pot === id}" aria-label="${G.POTS[id].name}" title="${G.POTS[id].name}"><canvas data-pot="${id}"></canvas></button>`).join('')}<button class="btn plain" data-shop style="width:auto;font-size:15px">More pots</button></div><p class="small">${S.POT_NAMES[p.size]} size. ${G.POTS[p.pot].note}</p>
      <div class="row"><button class="btn" data-cut ${S.canCut(p) && s.jars.includes(null) ? '' : 'disabled'}>${ico('snip')}Take a cutting</button><button class="btn plain" data-name>${ico('pencil')}Rename</button>${s.plants.length > 1 ? '<button class="btn plain" data-give>Give away</button>' : ''}</div>
      ${S.canCut(p) ? s.jars.includes(null) ? '' : '<p class="small">Your rooting jar is in use.</p>' : '<p class="small">Cuttings need a healthy plant with at least five leaves.</p>'}
      <div class="row" id="p-rename" hidden><input type="text" id="p-name" maxlength="14" value="${esc(p.nick)}" aria-label="New name" style="flex:1 1 160px"><button class="btn sun" id="p-save">Save name</button></div></div>`, body => {
      const v = G.scene.views.get(p.id); paintPots(body);
      animate([[$('p-live'), 215, 0.93, (c, t) => A.plant(c, Object.assign({}, v, { sway: still.matches ? 0 : 1, asleep: false, blink: t % 3.9 < 0.13 ? 1 : 0, lookX: Math.sin(t * 0.6) * 0.7, lookY: 0, squash: 0 }), t), 212], [$('p-cut'), 164, 0.94, (c, t) => A.cutaway(c, p, s, t), 212]]);
      on(body, '[data-do]', d => { H.close(); G.game.choose(d.do); if (d.do === 'glove') G.game.tapSpot(p.spot); else G.game.use(d.do, p.spot); });
      on(body, 'button[data-pot]', d => { p.pot = d.pot; G.game.commit(); H.plant(p); G.scene.bounce(p, true); });
      on(body, '[data-shop]', () => H.shop('pots')); on(body, '[data-cut]', () => { H.close(); G.game.cut(p); }); on(body, '[data-give]', () => H.give(p));
      on(body, '[data-name]', () => { $('p-rename').hidden = false; $('p-name').select(); }); const save = () => { p.nick = $('p-name').value.trim() || p.nick; G.game.commit(); H.plant(p); }; $('p-save').onclick = save; $('p-name').onkeydown = e => { if (e.key === 'Enter') save(); };
    });
  };
  H.give = function (p) {
    const n = S.giftValue(G.SPECIES[p.species]);
    H.open('Give away?', `<div class="stack"><p>A neighbour would love to look after <b>${esc(p.nick)}</b>, and will give you ${n} coins for it. This frees up a spot. You cannot undo it.</p><div class="row"><button class="btn red" id="g-yes">Give ${esc(p.nick)} away</button><button class="btn plain" id="g-no">Keep it</button></div></div>`, () => { $('g-no').onclick = () => H.plant(p); $('g-yes').onclick = () => { H.close(); G.game.giveAway(p, n); }; });
  };

  /* ---------- Shop ---------- */
  H.shop = function (tab = 'plants') {
    const s = st(), level = S.level(s.xp), room = S.freeSpots(s).length; let cards = '';
    const buy = (kind, id, cost, need, owned) => owned || (need > level ? `<button class="btn" disabled>${ico('lock')}Level ${need}</button>` : `<button class="btn sun" data-buy="${kind}" data-id="${id}" ${s.coins < cost ? 'disabled' : ''} aria-label="Buy for ${cost} coins">${price(cost)}</button>`);
    if (tab === 'plants') cards = Object.values(G.SPECIES).sort((a, b) => a.level - b.level || a.price - b.price).map(sp => `<div class="card ${sp.rare ? 'rare' : ''} ${sp.level > level ? 'locked' : ''}">${sp.rare ? '<span class="ribbon">Rare</span>' : ''}<canvas data-plant="${sp.id}"></canvas><h3>${sp.name}</h3><p class="small">${sp.level > level ? 'Keep caring for your plants to unlock it.' : sp.care.water}</p>${buy('plant', sp.id, sp.price, sp.level)}</div>`).join('');
    if (tab === 'pots') cards = Object.entries(G.POTS).map(([id, q]) => `<div class="card"><canvas data-pot="${id}"></canvas><h3>${q.name}</h3><p class="small">${q.note}</p>${buy('pot', id, q.price, 1, s.pots.includes(id) && '<button class="btn" disabled>Yours</button>')}</div>`).join('');
    if (tab === 'room') cards = `<div class="card"><canvas data-room="coral"></canvas><h3>Coral stripes</h3><p class="small">The wallpaper it came with.</p><button class="btn" data-wall="coral" ${s.wall === 'coral' ? 'disabled' : ''}>${s.wall === 'coral' ? 'On the wall' : 'Put it up'}</button></div>` + Object.entries(G.ROOM).map(([id, q]) => {
      let owned = null; if (q.kind === 'wall' && s.walls.includes(q.wall)) owned = `<button class="btn" data-wall="${q.wall}" ${s.wall === q.wall ? 'disabled' : ''}>${s.wall === q.wall ? 'On the wall' : 'Put it up'}</button>`;
      if (q.kind !== 'wall' && s.room.includes(id)) owned = q.kind === 'deco' ? `<button class="btn plain" data-store="${id}">${s.stored.includes(id) ? 'Put it out' : 'Put it away'}</button>` : '<button class="btn" disabled>Yours</button>';
      return `<div class="card"><canvas data-room="${id}"></canvas><h3>${q.name}</h3><p class="small">${q.note}</p>${buy('room', id, q.price, q.level, owned)}</div>`; }).join('');
    if (tab === 'supplies') cards = Object.entries(G.SUPPLIES).map(([id, q]) => { const have = id === 'rain' ? s.rain : s.supplies[id]; return `<div class="card"><div class="pic">${ico(id)}</div><h3>${q.name}</h3><p class="small">${q.note}<br><b>You have ${have}.</b></p>${buy('supply', id, q.price, 1, id === 'rain' && s.rain >= 2 && '<button class="btn" disabled>Full</button>')}</div>`; }).join('');
    H.open('Garden shop', `${tabs([['plants', 'Plants'], ['pots', 'Pots'], ['room', 'Room'], ['supplies', 'Supplies']], tab)}<p style="margin:0 0 11px">You have <b>${s.coins} coins</b>.${tab === 'plants' && !room ? ' <b>Your room is full.</b> Tap a crate to open another spot, or give a plant away.' : ''}</p><div class="cards">${cards}</div>`, body => {
      paintCards(body); paintPots(body); body.querySelectorAll('canvas[data-room]').forEach(paintRoomCard);
      on(body, '[data-tab]', d => H.shop(d.tab)); on(body, '[data-wall]', d => { st().wall = d.wall; G.game.commit(); G.scene.redraw(); H.shop('room'); });
      on(body, '[data-store]', d => { const l = st().stored, i = l.indexOf(d.store); if (i < 0) l.push(d.store); else l.splice(i, 1); G.game.commit(); G.scene.redraw(); H.shop('room'); });
      on(body, '[data-buy]', d => G.game.buy(d.buy, d.id, tab));
    });
  };
  function paintRoomCard(cv) { /* a real corner of the room, showing the item */
    const id = cv.dataset.room, q = G.ROOM[id]; A.snapshot(cv, c => {
      const w = cv.clientWidth, h = cv.clientHeight; c.save(); c.translate(-w / 2, -h);
      if (id === 'jar2') { c.translate(w / 2, h - 14); c.scale(1.05, 1.05); c.translate(-24, 0); A.jar(c, { species: 'pothos', roots: 80, seed: 3 }, 1); c.translate(48, 0); A.jar(c, { species: 'lily', roots: 40, seed: 5 }, 1); }
      else if (id === 'cat') { c.translate(w / 2, h - 28); c.scale(1.15, 1.15); A.cat(c, 1); }
      else {
        const L = A.layout(420, 560), o = { time: id === 'fairy' ? 'night' : 'day', wall: id === 'coral' ? 'coral' : q?.wall || st().wall, has: x => x === id, off: [] };
        const [x, y, z] = { bunting: [30, 0, 0.42], fairy: [30, -14, 0.5], rug: [-8, 455, 0.5], disco: [112, 205, 0.75], lampShelf: [0, 195, 0.36], lampFloor: [0, 355, 0.5] }[id] || [90, 205, 0.62]; c.scale(z, z); c.translate(-x, -y); A.roomBack(c, L, o); A.roomMid(c, L, o); A.lampGlow(c, L, o); A.roomFront(c, L, 1, o);
      } c.restore();
    }, cv.clientHeight, 1);
  }

  /* ---------- Plant book ---------- */
  H.book = function (tab = 'plants') {
    const s = st(), all = Object.values(G.SPECIES).sort((a, b) => a.level - b.level || a.price - b.price); let html = '';
    if (tab === 'plants') html = `<p style="margin:0 0 11px">You have met <b>${Object.keys(s.seen).length} of ${all.length}</b> plants.</p><div class="cards">${all.map(sp => { const met = s.seen[sp.id]; return `<div class="card ${sp.rare ? 'rare' : ''} ${met ? '' : 'locked'}">${sp.rare ? '<span class="ribbon">Rare</span>' : ''}<canvas data-plant="${sp.id}"></canvas><h3>${met ? sp.name : 'Not met yet'}</h3><p class="small">${met ? `<i>${esc(sp.latin)}</i>` : `Unlocks at level ${sp.level}`}</p>${met ? `<button class="btn plain" data-read="${sp.id}">Read</button>` : ''}</div>`; }).join('')}</div>`;
    else html = `<div class="two">${G.AWARDS.map(a => { const won = s.awards[a.id] !== undefined, n = Math.min(a.goal, s.stats[a.stat] || 0); return `<div class="award ${won ? 'won' : ''}">${ico('medal')}<div><h3>${a.name}</h3><p class="small">${a.text}</p>${won ? '' : `<span class="bar"><i style="width:${n / a.goal * 100}%"></i></span><span class="vh">${n} of ${a.goal}</span>`}</div></div>`; }).join('')}</div>`;
    H.open('Plant book', tabs([['plants', 'Plants'], ['awards', 'Awards']], tab) + html, body => { paintCards(body); on(body, '[data-tab]', d => H.book(d.tab)); on(body, '[data-read]', d => H.read(d.read)); });
  };
  const careList = sp => `<details open><summary>Care notes</summary><dl><dt>Water</dt><dd>${sp.care.water}</dd><dt>Light</dt><dd>${sp.care.light}</dd><dt>Soil</dt><dd>${sp.care.soil}</dd><dt>Making more</dt><dd>${sp.prop}</dd><dt>Tip</dt><dd>${sp.care.tip}</dd></dl></details>`;
  H.read = function (id) { const sp = G.SPECIES[id]; H.open(sp.name, `<div class="stack"><canvas class="hero" id="r-hero"></canvas><p class="quote">${sp.fact}</p>${careList(sp)}<button class="btn plain" data-back>Back to the book</button></div>`, body => { animate([[$('r-hero'), 232, 0.93, (c, t) => A.plant(c, showOff(id, { grown: sp.max - 0.2, size: 2 }), t)]]); on(body, '[data-back]', () => H.book()); }); };

  /* ---------- Today ---------- */
  H.today = function () {
    const s = st(), t = s.today, goal = S.roundGoal(s), done = Math.min(goal, S.roundCount(s)), fix = s.plants.filter(p => S.problems(s, p).some(x => x.bad >= 2 && x.tool !== 'wait') || (t.checked[p.id] && !S.soil(p).ok && p.rot < 25)), left = s.plants.filter(p => !t.checked[p.id]);
    const n = s.streak.count, filled = n % 7 === 0 && t.done && n ? 7 : n % 7, q = t.quiz ? G.QUIZ[t.quiz.i] : null;
    H.open('Today', `<div class="stack">
      <div class="goal ${t.done ? 'done' : ''}"><span class="tick"></span><div><h3>Feel the soil</h3>${t.done ? 'Round finished. Your streak is safe.' : `${done} of ${goal} plants checked.${left.length ? ' Still to go: ' + esc(left.slice(0, 5).map(p => p.nick).join(', ')) + '.' : ''}`}</div></div>
      <div class="goal ${fix.length ? '' : 'done'}"><span class="tick"></span><div><h3>Give help where it is needed</h3>${fix.length ? esc(fix.map(p => p.nick).join(', ')) + (fix.length > 1 ? ' need' : ' needs') + ' something. Tap the plant to see what.' : 'Everyone is comfortable.'}</div></div>
      <div class="goal ${t.quiz ? 'done' : ''}"><span class="tick"></span><div><h3>Question of the day</h3>${q ? q.why : 'One quick question from the professor.'}</div>${t.quiz ? '' : '<button class="btn sun" data-quiz>Answer</button>'}</div>
      <h3>${n === 0 ? 'Start your streak today' : n === 1 ? '1 day streak' : n + ' day streak'}</h3><ul class="week">${Array.from({ length: 7 }, (_, i) => `<li class="${i < filled ? 'on' : i === 6 ? 'gift' : ''}">${i < filled ? G.icons.streak : i === 6 ? G.icons.rain : i + 1}</li>`).join('')}</ul>
      <p class="small">Every seventh day earns 50 extra coins and a rain check. ${s.rain === 1 ? 'You hold 1 rain check, which covers' : s.rain ? `You hold ${s.rain} rain checks. Each covers` : 'You have no rain checks. One covers'} a missed day by itself. Without one, a missed day trims your streak in half instead of ending it. Best so far: ${s.streak.best}.</p>
      ${G.TESTING ? `<div class="test stack"><p><b>For testing.</b> Real days are slow, so skip ahead to see how your care turns out.</p><button class="btn plain" data-skip>${ico('moon')}Sleep until tomorrow</button></div>` : ''}</div>`, body => { on(body, '[data-quiz]', () => H.quiz()); on(body, '[data-skip]', () => { H.close(); G.game.skipDay(); }); });
  };
  H.quiz = function () {
    const s = st(), i = s.quizAt % G.QUIZ.length, q = G.QUIZ[i], order = [0, 1, 2].sort(() => Math.random() - 0.5);
    H.open('Question time', `<div class="stack"><h3 style="font-size:20px">${q.q}</h3><div class="quiz">${order.map(n => `<button data-n="${n}">${q.a[n]}</button>`).join('')}</div><div id="q-why" hidden></div></div>`, body => {
      on(body, '[data-n]', (d, b) => {
        const right = d.n === '0'; s.today.quiz = { i, right }; s.quizAt++; if (right) s.stats.quizright++; body.querySelectorAll('.quiz button').forEach(x => { x.disabled = true; if (x.dataset.n === '0') x.classList.add('right'); else if (x === b) x.classList.add('wrong'); });
        const w = $('q-why'); w.hidden = false; w.className = 'stack'; w.innerHTML = `<p class="quote"><b>${right ? 'Quite right!' : 'Not quite.'}</b> ${q.why}</p><button class="btn big sun" id="q-ok">${right ? 'Collect 6 coins' : 'Got it'}</button>`; G.sound.play(right ? 'good' : 'oops'); $('q-ok').onclick = () => H.close(); $('q-ok').focus(); G.game.reward({ coins: right ? 6 : 0, xp: right ? 12 : 4 });
      });
    });
  };

  /* ---------- Settings ---------- */
  H.settings = function () {
    const s = st(); let sure = false;
    H.open('Settings', `<div class="stack"><button class="btn" data-sound>${ico(s.sound ? 'sound' : 'mute')}Sound is ${s.sound ? 'on' : 'off'}</button>
      <details><summary>How to play</summary><dl><dt>Every day</dt><dd>Pick the green glove and tap each plant to feel its soil. That keeps your streak going and takes about a minute.</dd><dt>Watering</dt><dd>Water only when the soil is dry. Too much is as harmful as too little.</dd><dt>Clues</dt><dd>Pale soil is dry and dark soil is wet. Faces, drooping and yellow leaves tell you the rest.</dd><dt>Light</dt><dd>The window sill is brightest, the wall shelf is in between and the floor is dim. The little suns show how bright a spot is.</dd><dt>If you go away</dt><dd>Plants slow right down after two and a half days, so a holiday will not cost you your collection.</dd></dl></details>
      <p class="small">${G.save.linked ? 'Your garden is saved to your Claude account.' : 'Your garden is saved in this browser. Clearing your browser data will erase it.'}</p>
      <button class="btn plain" data-reset>Start over</button></div>`, body => {
      on(body, '[data-sound]', () => { s.sound = G.sound.on = !s.sound; G.sound.wake(); G.game.commit(); H.settings(); G.sound.play('good'); });
      on(body, '[data-reset]', (d, b) => { if (!sure) { sure = true; b.className = 'btn red'; b.textContent = 'Tap again to erase this garden for good'; } else { H.close(); G.game.startOver(); } });
    });
  };

  /* ---------- Good news ---------- */
  function cheer(title, draw, high, words, button, extra = '', closed) {
    H.open(title, `<div class="stack"><canvas class="hero rays" id="c-hero"></canvas>${words}${extra}<div class="row center"><button class="btn big sun" id="c-ok">${button}</button></div></div>`, body => { animate([[$('c-hero'), high, 0.92, draw]]); paintCards(body); $('c-ok').onclick = () => H.close(); $('c-ok').focus({ preventScroll: true }); }, closed);
  }
  const pop = t => { const q = Math.min(1, t * 2.4); return still.matches ? 1 : 1 + Math.pow(2, -9 * q) * Math.sin((q * 9 - 0.75) * 2.1) * -1; };
  const sparkle = (c, t) => { for (let i = 0; i < 9; i++) { const a = i * 0.7 + t * 0.3; A.star(c, Math.cos(a) * 118, -92 + Math.sin(a) * 74, 5 + 6 * Math.abs(Math.sin(t * 2 + i)), '#fffdf0', t + i); } };
  H.newPlant = function (p, story) {
    const sp = G.SPECIES[p.species], fit = sp.light[S.lightAt(st(), p.spot) - 1], hot = sp.light[2] < 0.6 && S.lightAt(st(), p.spot) === 3;
    cheer(`Meet ${p.nick}`, (c, t) => { sparkle(c, t); c.save(); const z = 1.35 * pop(t); c.scale(z, z); A.plant(c, showOff(p.species, { grown: p.grown + 1.3, size: 0, seed: p.seed, bloom: 0, pot: p.pot }), t); c.restore(); }, 205,
      `<p class="center"><b>${esc(p.nick)}</b> is a ${sp.name}${story ? ', ' + story : ''}. ${sp.fact}</p>`, 'Hello, you', (hot || fit < 0.5 ? `<div class="need"><h3>A note on this spot</h3><p>It is ${hot ? 'too bright' : 'too dark'} here for this plant. Use the Move tool to find it somewhere better.</p></div>` : '') + careList(sp));
  };
  H.levelUp = function (level, bonus) {
    const fresh = Object.values(G.SPECIES).filter(x => x.level === level), room = Object.values(G.ROOM).filter(x => x.level === level); G.sound.play('level');
    cheer(`Level ${level}!`, (c, t) => { sparkle(c, t); c.save(); c.translate(0, -84); const z = pop(t); c.scale(z * 1.35, z * 1.35); c.rotate(Math.sin(t * 1.6) * 0.06); const p = new Path2D(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 30 : 58; p.lineTo(Math.cos(a) * r, Math.sin(a) * r); } p.closePath(); A.outlined(c, p, '#ffcf45', 6); c.fillStyle = '#ffe88a'; c.beginPath(); c.arc(0, 2, 25, 0, 7); c.fill(); c.fillStyle = A.INK; c.font = '34px "Titan One", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(level, 0, 4); c.restore(); }, 196,
      `<p class="center">Your thumbs are getting greener. Here are <b>${bonus} coins</b>.</p>`, 'Lovely', fresh.length ? `<h3 class="center">New in the shop</h3><div class="cards" style="justify-content:center;grid-template-columns:repeat(auto-fit,minmax(130px,190px))">${fresh.map(sp => `<div class="card ${sp.rare ? 'rare' : ''}">${sp.rare ? '<span class="ribbon">Rare</span>' : ''}<canvas data-plant="${sp.id}"></canvas><h3>${sp.name}</h3></div>`).join('')}</div>` : room.length ? `<p class="center">New in the shop: ${room.map(r => r.name).join(', ')}.</p>` : '');
  };
  H.roundDone = function (r) {
    G.sound.play('award'); G.scene.party();
    cheer(r.count === 1 ? 'Day one, done!' : `${r.count} days in a row!`, (c, t) => { sparkle(c, t); c.save(); c.translate(0, -84); const z = pop(t); c.scale(z * 2.05 * (1 + Math.sin(t * 5) * 0.015), z * 2.05); c.translate(-32, -32); A.outlined(c, new Path2D('M33 4q3 10 12 18 9 9 9 20 0 18-22 18T10 42q0-10 8-17 1 6 5 8 0-18 10-29z'), '#ff8a2b', 3.6); A.outlined(c, new Path2D('M23 50q-3-19 18-21 3 21-18 21z'), '#8ed64f', 3.6); c.restore(); }, 180,
      `<p class="center">Every plant checked. That is all they need from you today. You earned <b>${r.coins + r.bonus} coins</b>${r.rain ? ' and a <b>rain check</b>, which covers one missed day' : ''}.</p>`, 'See you tomorrow');
  };
  H.morning = function (title, lines, closed) { H.open(title, `<div class="stack"><ul class="stack">${lines.map(([p, text]) => `<li class="goal" style="grid-template-columns:56px minmax(0,1fr)"><canvas data-face="${p ? p.id : ''}" style="width:56px;height:56px;border:3px solid var(--ink);border-radius:50%;background:#a9e0f0"></canvas><div>${text}</div></li>`).join('')}</ul><div class="row center"><button class="btn big sun" id="m-ok">Say good morning</button></div></div>`, body => { body.querySelectorAll('[data-face]').forEach((cv, i) => G.scene.portrait(cv, lines[i][0])); $('m-ok').onclick = () => H.close(); $('m-ok').focus({ preventScroll: true }); }, closed); };
  H.crate = function (spot) { const s = st(); H.open('Open this spot?', `<div class="stack"><p>Clear away the crate and you will have room for one more plant on the ${G.ROWS[spot.row].name.toLowerCase()}. It gets ${G.LIGHT_NAMES[G.ROWS[spot.row].light].toLowerCase()}.</p><div class="row"><button class="btn sun" id="k-yes" ${s.coins < spot.price ? 'disabled' : ''}>${price(spot.price)} Clear it</button><button class="btn plain" id="k-no">Not now</button></div>${s.coins < spot.price ? `<p class="small">You have ${s.coins} coins.</p>` : ''}</div>`, () => { $('k-no').onclick = () => H.close(); $('k-yes').onclick = () => { H.close(); G.game.openSpot(spot); }; }); };
  H.jar = function (i) {
    const s = st(), j = s.jars[i], sp = G.SPECIES[j.species], ready = j.roots >= 100, days = Math.max(1, Math.ceil((100 - j.roots) / 100 * j.days)), n = S.giftValue(sp), full = !S.freeSpots(s).length;
    H.open(ready ? 'Ready to pot' : 'Rooting', `<div class="stack"><canvas class="hero" id="j-hero"></canvas><p>${ready ? `This ${sp.name} cutting has a fine set of roots. Pot it up as a new plant, or give it to a neighbour.` : `A ${sp.name} cutting from ${esc(j.from)}. The roots need about ${days} more ${days === 1 ? 'day' : 'days'}.`}</p><p class="small">${sp.prop}</p>${ready ? `<div class="row"><button class="btn sun" id="j-pot" ${full ? 'disabled' : ''}>${ico('trowel')}Pot it up</button><button class="btn plain" id="j-give">Give away for ${price(n)}</button></div>${full ? '<p class="small">There is no free spot. Tap a crate to open one.</p>' : ''}` : ''}</div>`, () => { animate([[$('j-hero'), 118, 0.9, (c, t) => { c.scale(1.15, 1.15); A.jar(c, j, t); }]]); if (ready) { $('j-pot').onclick = () => { H.close(); G.game.startPotting(i); }; $('j-give').onclick = () => { H.close(); G.game.giveCutting(i, n); }; } });
  };
})(globalThis.Rootmates = globalThis.Rootmates || {});
