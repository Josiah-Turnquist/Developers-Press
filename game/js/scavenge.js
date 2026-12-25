'use strict';
/* Going through what people left behind: the dead cars, the shelves of the gas station, the school bus.
   What is in them is decided once for every run, so looking twice does not change it. Some of them hold something that somebody wrote down. */

const Scav = {
  seed: 1, spots: [], marks: [], seen: {}, all: 0,

  /* The parts of a car he can search: name, how far to its left, how far toward its front (meters from the middle). */
  PARTS: {
    sedan: [['cabin', 0, .3], ['trunk', 0, -2.2], ['hood', 0, 2.1]], wagon: [['cabin', 0, .3], ['trunk', 0, -2.2], ['hood', 0, 2.1]], pickup: [['cabin', 0, .4], ['bed', 0, -2.1], ['hood', 0, 2.3]],
    boxtruck: [['cabin', 0, .5], ['box', 0, -4.9], ['hood', 0, 2.3]], buckettruck: [['cabin', 0, .5], ['bins', 0, -2.4], ['hood', 0, 2.3]],
  },
  /* What the button says, how many seconds it takes, how he stands, how high up it is, and what it sounds like. */
  WAYS: {
    cabin: ['Hold to search the car', 1.6, 'bend', 1.0, 'cloth'], trunk: ['Hold to open the trunk', 1.4, 'bend', .95, 'cloth'], bed: ['Hold to search the back', 1.4, 'bend', 1.1, 'wood'], box: ['Hold to open the truck', 1.8, 'bend', 1.3, 'wood'],
    hood: ['Hold to pull off scrap metal', 1.8, 'bend', 1.0, 'cans'], bins: ['Hold to open the side bins', 1.6, 'bend', 1.0, 'cans'], shelf: ['Hold to search the shelf', 1.3, '', 1.2, 'cans'], counter: ['Hold to look under the counter', 1.3, 'bend', .9, 'cloth'],
    lunch: ['Open the lunch box', 0, 'kneel', .35, ''], wheel: ['Look at the clipboard', 0, 'bend', 1.0, ''], rules: ['Read their rules', 0, 'bend', .75, ''],
  },
  /* What can be in there: how likely, what, and what he sees. */
  LOTS: {
    cabin: [[21, {}, ''], [19, { cloth: 1 }, 'A coat on the back seat'], [13, { cloth: 2 }, 'Two blankets on the back seat'], [17, { tape: 1 }, 'Tape in the glove box'], [13, { food: 1 }, 'A can under the seat'], [9, { water: 1 }, 'A bottle, still sealed'], [8, { med: 1 }, 'A first aid kit']],
    trunk: [[14, {}, ''], [18, { cloth: 2 }, 'A suitcase full of clothes'], [15, { cord: 2 }, 'A tow rope'], [17, { tape: 1, scrap: 1 }, 'A tool box, and a good jack'], [17, { food: 2 }, 'Groceries. The cans are still good'], [12, { water: 2 }, 'A case of water, two left'], [7, { med: 1 }, 'A first aid kit']],
    hood: [[62, { scrap: 2 }, 'Good steel'], [38, { scrap: 2, cord: 1 }, 'Good steel, and a belt that still holds']],
    box: [[40, { food: 4 }, 'Somebody missed a crate'], [30, { cloth: 3 }, 'Moving blankets'], [30, { water: 3 }, 'Water, under the pallets']],
  },
  EMPTY: ['Nothing. Somebody got here first', 'Empty', 'Maps, a comb, and no food', 'Nothing left in here'],
  /* These are always the same, so the first days work out. Place: [what, what he sees, something written]. */
  SURE: {
    '10:cabin': [{ cloth: 2 }, 'Two blankets on the back seat', 'keys'], '10:trunk': [{ tape: 2 }, 'Two rolls of tape'], '10:hood': [{ scrap: 2 }, 'Good steel'],
    '11:cabin': [{ tape: 1 }, 'Tape in the glove box'], '11:bed': [{ food: 2 }, 'Two cans rolled under the boards'], '11:hood': [{ scrap: 2, cord: 1 }, 'Good steel, and a belt that still holds'],
    '12:cabin': [{ med: 1 }, 'A first aid kit', 'receipt'], '12:trunk': [{ cloth: 2, cord: 1 }, 'A suitcase, tied shut'], '13:cabin': [{ water: 1 }, 'A bottle, still sealed', 'bingo'],
    '14:cabin': [{ tape: 1 }, 'Tape behind the seat', 'log'], '14:box': [{ food: 3 }, 'Three cans of peaches'], '15:trunk': [{ tape: 2 }, 'A roll and a half of tape', 'poster'],
    '9:box': [{ food: 4 }, 'Mail, and somebody\'s groceries under it', 'post'], '7:cabin': [{ med: 1 }, 'Aspirin and clean gauze', 'list'], '5:cabin': [{ cloth: 2 }, 'A sleeping bag, or most of one'],
    '18:cabin': [{ cloth: 1 }, 'My old rain coat', 'order'], '18:bins': [{ tape: 3, cord: 3 }, 'My own tape. My own rope'], '18:hood': [{ scrap: 2 }, 'Sorry, old girl'],
    '0:cabin': [{ med: 1 }, 'A first aid kit'], '3:cabin': [{ water: 2 }, 'Two bottles, still sealed', 'tunnel'], '2:box': [{ water: 3 }, 'Water, under the pallets'], '16:cabin': [{ cord: 1 }, 'Fishing gear, all in one knot'],
    'shop:0': [{ food: 2 }, 'Two cans at the back of the shelf'], 'shop:1': [{ water: 2 }, 'Two bottles nobody saw'], 'shop:2': [{ tape: 1, med: 1 }, 'Aspirin and tape, by the till', 'napkin'], 'bus:lunch': [{ food: 1 }, 'A can of fruit. Somebody packed a good lunch', 'lunch'], 'bus:wheel': [{}, '', 'driver'], 'toll:rules': [{}, '', 'rules'],
  },

  /* ---- things people wrote. Kind of paper, and the words. ---- */
  NOTES: {
    keys: ['napkin', 'If you need the car, take it. The keys are in it.\n\nIt won\'t start. Nothing will.\n\nWe went north.\nPat'],
    receipt: ['receipt', '|DUNMORE FOODS\n|Route 9\n\n|BATTERIES\tSOLD OUT\n|CANDLES\tSOLD OUT\n|WATER\tSOLD OUT\n|PEACHES, 11\t14.19\n\n|CASH ONLY TODAY\n\nDan, the car quit. They all did. We are walking to your mother\'s.'],
    log: ['pad', 'Mon. No dispatch. Radio is dead too.\nTue. Gave the milk away before it turned.\nWed. Nobody is coming to tow this truck.\nThu. Home is 212 miles. Walking.\n\nIt\'s open. Take what you need.'],
    lunch: ['note', 'Have a good day, bug.\nEat the apple FIRST.\n\nLove,\nMom'],
    driver: ['pad', '|BUS 14\tMONDAY\n\n23 kids on.\n23 kids off.\n\nWalked every one of them home. Took till dark. Nobody cried but me.'],
    bingo: ['pad', 'CAR BINGO\n\nA cow   X\nA red truck   X\nSomebody waving   X\nA dog in a window   X\nA light that is on'],
    poster: ['note', 'LOST DOG\n\nBiscuit. Brown, one white sock. Answers to anything if you have cheese.\n\nReward: whatever I have.'],
    napkin: ['napkin', 'We take turns watching the road.\n\nNobody came Tuesday.\nNobody came Wednesday.\n\nIf you are reading this, somebody came.'],
    post: ['post', 'The lights are out here too. The whole town came down to the beach to look at the stars.\n\nYou would not believe how many there are.\n\nJ.'],
    order: ['pad', '|WORK ORDER 4471\n|SKYLINE SUBSTATION\nPower out at the whole station.\nProbably nothing.\n\nThat was a year ago. I never closed it.'],
    rules: ['pad', 'RULES\n\n1. Everybody pays.\n2. If they pay, nobody gets hurt.\n3. No dogs on the bridge.\n4. Whoever has the watch does NOT sleep.\n\nThis means you, GARY.'],
    list: ['receipt', 'FIRST THINGS I WILL BUY\n\nA cold root beer\nSocks\nMore socks\nA ticket to anywhere\n\n(ask Mom for her number, I never learned it)'],
    tunnel: ['note', 'Do not go in.\n\nWe tried. A little more of it comes down every time it rains.\n\nThere is a valley behind you. There are worse places to be stuck.\nM.'],
  },

  /* ---- putting the places in the valley ---- */
  build(list) {
    const put = o => { const s = { type: 'search', turn: 0, size: 1, back: 0, n: this.spots.length, ...o }; this.spots.push(s); list.push(s); return s; };
    Road.wrecks.forEach((w, i) => { const { x, z, yaw } = w.at, c = Math.cos(yaw), s = Math.sin(yaw); for (const [part, a, b] of this.PARTS[w.kind] || []) put({ id: `${i}:${part}`, part, car: i, x: x + c * a + s * b, z: z - s * a + c * b }); });
    const R = Road.SHOP; [['shelf', -.2, -2.6], ['shelf', -.3, -.7], ['counter', -1.75, 2.75]].forEach(([part, x, z], i) => put({ id: 'shop:' + i, part, in: R, x: R.x + x, z: R.z + z, y: R.y }));
    put({ id: 'toll:rules', part: 'rules', x: Road.RULES.x, z: Road.RULES.z }); for (const [part, x, z] of [['lunch', -.92, -3.72], ['wheel', .42, 1.55]]) { const p = Bus.at(x, z, .8); put({ id: 'bus:' + part, part, in: Bus.room, x: p.x, z: p.z, y: p.y }); }
  },
  label(s) { const t = this.WAYS[s.part][0]; return s.part === 'cabin' && s.car !== undefined && !/sedan|wagon/.test(Road.wrecks[s.car].kind) ? 'Hold to search the cab' : t; },
  hold(s) { return this.WAYS[s.part][1]; },
  place(s) { return { x: s.x, z: s.z, ...(s.y === undefined ? {} : { y: s.y }), up: this.WAYS[s.part][3] }; },

  /* What is in this place: [things, what he sees, something written]. */
  lot(s) {
    if (this.SURE[s.id]) return this.SURE[s.id]; if (s.lot && s.lot[3] === this.seed) return s.lot; const r = makeRandom(this.seed * 31 + s.n * 7 + 5); r(); const L = this.LOTS[{ bed: 'trunk', bins: 'trunk' }[s.part] || s.part], sum = L.reduce((a, q) => a + q[0], 0); let t = r() * sum, i = 0; while (i < L.length - 1 && (t -= L[i][0]) > 0) i++;
    return s.lot = [L[i][1], L[i][2] || this.EMPTY[Math.floor(r() * this.EMPTY.length)], '', this.seed];
  },
  /* A dog can tell from outside. */
  smells(s) { if (s.type !== 'search' || s.back > Spots.day) return false; const g = s.left || this.lot(s)[0]; return !!(g.food || g.med); },
  plus: got => Object.keys(got).map(k => `+${got[k]} ${Pack.NAMES[k]}`).join(', '),

  /* While he holds the button. */
  dig(dt, s) { const W = this.WAYS[s.part]; Man.busy = .12; Man.pose(W[2], 'reach'); Man.face(s.x, s.z, dt, 9); this.noise = (this.noise || 0) - dt; if (this.noise < 0) { this.noise = rand(.35, .7); if (Math.random() < .35) Sound.creak(s.x, s.z); else if (W[4] === 'cans') Sound.clunk(); else if (W[4]) Sound[W[4]](s.x, s.z); } },
  take(s) {
    const [all, words, note] = this.lot(s), got = s.left || all, took = {}, left = {}, W = this.WAYS[s.part]; Spots.tick = 0; Spots.near = null; Man.act(.5, W[2], 'reach'); if (!W[1]) Sound.click(s.x, s.z);
    for (const k in got) { const n = Pack.get(k, got[k], true); if (n) took[k] = n; if (n < got[k]) left[k] = got[k] - n; }
    const some = Object.keys(took).length > 0, more = Object.keys(left); if (some) { Hud.pop(`${words}. ${this.plus(took)}`); Sound.good(); } else if (!more.length && words) Hud.pop(words); for (const k of more) Hud.pop(`No room for more ${Pack.NAMES[k]}`);
    if (Dog.mode === 'find' && Dog.spot === s) { Dog.set('follow'); Dog.happy = 1; Dog.trust = Math.min(100, Dog.trust + 2); }
    s.left = more.length ? left : null; if (!more.length) { s.back = 999; Spots.dug = (Spots.dug || 0) + 1; this.finish(s.car, Man.b); if (this.onTake) this.onTake(s); } if (note && !s.told) { s.told = true; this.show(note); }
  },
  /* Read something. The game holds still while the paper is up. */
  show(id) { this.keep(id); Game.held = true; Hud.found(...this.NOTES[id], { text: 'Keep it', icon: 'note', after: () => { Game.held = false; if (this.onRead) this.onRead(id); } }); },
  keep(id) { const L = Game.papers; if (!L.includes(id)) { L.push(id); Game.keep(false); } },
  get papers() { return Game.papers.filter(k => this.NOTES[k]); },
  /* Everything he has read so far, laid out. */
  album(back) {
    const L = this.papers, n = Object.keys(this.NOTES).length, shut = () => { Menu.backTo = null; $('over').hidden = true; $('over').textContent = ''; Game.held = false; Game.free(false); $('pause').hidden = false; back(); }; Game.held = true; Game.free(true); $('pause').hidden = true; Menu.open('What people wrote', s => { const g = el('div', 'papers'); L.forEach((k, i) => { const p = Hud.paper(...this.NOTES[k]); p.style.setProperty('--tilt', [-1.6, 1.1, -.5, 1.8, -1.1][i % 5] + 'deg'); g.append(p); }); s.append(g); }, shut, { on: 'tarp', dark: !!Build.room || (Clock.on && Clock.dark), aside: L.length < n ? `${L.length} so far. There are more out there` : 'That is all of them', cls: 'album' });
  },

  /* ---- a chalk X on the door: nothing left in this one ---- */
  finish(i, from) { const w = Road.wrecks[i], L = this.spots.filter(q => q.car === i); if (!w || w.chalk || !L.length || L.some(q => q.back <= Spots.day)) return; this.chalk(w, from); if (from) Sound.mark(); },
  tone() {
    return shapeOnce('chalkmat', () => {
      const c = document.createElement('canvas'), x = c.getContext('2d'), r = makeRandom(77); c.width = c.height = 128; x.fillStyle = '#efe9da';
      for (const [ax, ay, bx, by] of [[20, 24, 108, 104], [104, 18, 24, 110]]) for (let i = 0; i < 1500; i++) { const t = r(), q = (r() + r() - 1) * 9.5, X = ax + (bx - ax) * t + Math.sin(t * 5) * 3, Y = ay + (by - ay) * t; x.globalAlpha = .25 + r() * .6; if (r() < .25 + .2 * Math.sin(t * 40)) continue; x.fillRect(X + q * .7, Y - q * .7, 1 + r() * 2.6, 1 + r() * 2.2); }
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return paint(new THREE.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), { key: 'chalk' });
    });
  },
  /* The mark follows the shape of the door: every point of it is pushed against the metal. */
  chalk(w, from) {
    const { x, z, yaw } = w.at, side = from && Math.cos(yaw) * (from.x - x) - Math.sin(yaw) * (from.z - z) < 0 ? -1 : 1, n = 6, size = .44, mid = { sedan: [.56, .30], wagon: [.56, .30], pickup: [.84, .30], boxtruck: [.84, .62], buckettruck: [.84, .62] }[w.kind], ray = new THREE.Raycaster(), P = [], uv = [], idx = [], a = new V3(), d = new V3(); w.updateWorldMatrix(true, true); let last = 0;
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const u = i / n, v = j / n, ly = mid[0] + (v - .5) * size, lz = mid[1] - side * (u - .5) * size; a.set(side * 2, ly, lz).applyMatrix4(w.matrixWorld); d.set(-side, 0, 0).transformDirection(w.matrixWorld); ray.set(a, d); const hit = ray.intersectObject(w.children[0], false)[0]; let q = hit && hit.distance < 1.45 ? 2 - hit.distance : last || .9; if (last && Math.abs(q - last) > .07) q = last; last = q; P.push(side * (q + .006), ly, lz); uv.push(u, v); if (i < n && j < n) { const A = i * (n + 1) + j, B = A + n + 1; idx.push(A, B, A + 1, A + 1, B, B + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const m = w.chalk = new THREE.Mesh(g, this.tone()); m.receiveShadow = true; m.renderOrder = 2; w.add(m); this.marks.push(w);
  },

  /* ---- a new run, or back into an old one ---- */
  reset(seed = 1) { this.seed = seed; for (const w of this.marks) { w.chalk.removeFromParent(); w.chalk.geometry.dispose(); w.chalk = null; } this.marks = []; for (const s of this.spots) { s.back = 0; s.left = null; s.told = false; } this.onTake = this.onRead = null; },
  copy() { const left = {}, told = []; for (const s of this.spots) { if (s.left) left[s.id] = s.left; if (s.told) told.push(s.id); } return { seed: this.seed, left, told, done: this.spots.filter(s => s.back > 900).map(s => s.id) }; },
  set(o) { if (!o) return; this.seed = o.seed || 1; for (const s of this.spots) { if (o.left[s.id]) s.left = o.left[s.id]; if (o.told.includes(s.id)) s.told = true; if (o.done.includes(s.id)) s.back = 999; } Road.wrecks.forEach((w, i) => this.finish(i)); },
};
