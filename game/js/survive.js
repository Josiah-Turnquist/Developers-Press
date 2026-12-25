'use strict';
/* Survive: no story. The two of you, an open valley, and as many days as you can last.
   Every morning it gets a little harder: colder air, longer storms, fewer rabbits, more wolves, and men who follow smoke. */

const Survive = {
  on: false, saves: 1, stats: null, menAt: 99, loot: [], camp: null, campT: 0, lastDay: 1, told: {}, moodT: 0,
  CARD: { season: 'firstSnow', hour: 'morning', pos: [150, 3, -226], pos2: [147, 3, -225], at: [78, 0, -176], fov: 44 },      // the picture behind "Day 1"
  CRATES: [{ x: 207, z: -246 }, { x: 228, z: -250 }, { x: 226.6, z: -263.5 }],      // food in the men's camp
  /* What he thinks about it, on some mornings. */
  DIARY: {
    2: 'One night down. Nobody lost a toe.', 3: 'The river froze in the night. That means fish, if you know where to stand.', 5: 'The berries are done for the year.', 6: 'It gets a little colder every day. I quit waiting for it to stop.',
    7: 'A week. I have had worse company.', 8: '{n} sleeps against my back. I do not think {he} does it for me.', 10: 'Ten days. {n} quit asking when we are going home.', 12: 'We eat less than we used to. {He} still checks my half.',
    14: 'Two weeks. Anybody who was looking for us went home by now.', 17: 'I talk to {n} all day. {He} has started to walk ahead.', 20: 'Twenty days. The dark comes early, and it brings friends.', 25: 'I found a gray hair on {n}. Then I found out it was mine.', 30: 'Thirty days. I would like to see somebody else do it.',
  },

  /* Pick or make the dog who comes along. */
  make(done) {
    const S = Story, x = 2, z = 226, y = () => groundY(x, z); S.clear(); S.free = true; Game.state = 'play'; Game.enter(); S.scene({ season: 'firstSnow', hour: 'golden', burnt: true, dog: [x, z, 0] }); Hud.show(false); S.fadeNow = S.fadeGoal = 0; Hud.fade(0); Dog.frozen = true;
    const wide = innerWidth > 700, eye = () => [x + .25, y() + .86, z + 1.95], show = () => { Dog.make('grown'); Dog.madeFor = JSON.stringify(Game.dogInfo); Dog.put(x, z, .12); Dog.b.tie(true); Dog.set('task', { pose: 'sit', ears: 1, look: () => new V3(...eye()) }); Dog.b.setPose('sit'); }; show();
    Cam.shot({ pos: eye(), look: () => [x + (wide ? .5 : 0), y() + (wide ? .6 : .28), z], fov: 40, bars: false }); if (Game.dogInfo.name === 'the pup') Game.dogInfo.name = '';
    Maker.open(() => { show(); Dog.b.tiltGoal = pick([-.3, .3]); if (Math.random() < .4) Dog.bark(.5); }, done, 'Who is coming with you?', () => Game.title());
  },

  begin(r) {
    const S = Story; S.clear(); S.kit = null; S.free = true; Game.state = 'play'; Game.enter(); Hud.fade(1); S.fadeNow = S.fadeGoal = 1; S.time = 0; S.until = null; S.gen = this.play(r);
  },
  *play(r) {
    const S = Story, day = `Day ${r ? r.day : 1}`, line = r ? '' : 'One man, one dog, and winter on the way.'; Music.play('open'); yield* S.warm(day, line); yield* S.opening(day, line, { ...this.CARD, season: this.season(r ? r.day : 1) });
    this.set(r); this.keep(); Hud.show(true); yield .15; S.fadeTo(0, 1.5); if (!r) yield* this.first(); for (;;) yield 600;
  },

  /* How cold the air is on a day. */
  air: d => Math.min(.5, .18 + d * .02),
  season: d => (d < 3 ? 'firstSnow' : 'winter'),
  /* Put everything in place, for a new run or for a morning you come back to. */
  set(r) {
    const S = Story, day = r ? r.day : 1, at = r ? r.at : [13.4, -46, Math.PI], H = Build.den.hearth; this.on = true; this.saves = r ? r.saves : 1; this.stats = { hunted: 0, fish: 0, boxes: 0, fixed: 0, storms: 0, wolves: 0, raids: 0, ...(r && r.stats) }; this.snaps = r && r.snaps ? r.snaps.slice() : []; this.loot = r ? r.loot.slice() : [0, 0, 0]; this.lastDay = day; this.camp = null; this.menAt = 99; this.told = r ? { ...r.told } : {}; this.count = {};
    S.scene({ season: this.season(day), hour: 'morning', man: at, dog: [at[0] + 1.3, at[1] + .8, at[2]], bandana: true, burnt: true, cmds: ['go', 'stay', 'call', 'low', 'swap', 'home'], yaw: at[2] }); Dog.trust = r ? r.trust : 50;
    S.live({ exact: true, air: this.air(day), hunger: .072, man: r ? r.man : { health: 100, warm: 84, food: 72 }, dog: r ? r.dogNeeds : { health: 100, warm: 92, food: 72 }, pack: r ? r.pack : { wood: 2, food: 3, cord: 1 } });
    Clock.start({ day, h: r ? 6.4 : 7.6, season: this.season(day) }); Wild.start({ regrow: true, storms: { from: 2, chance: .3, long: 4, power: .8 }, onWake: early => this.woke(early), onBlack: () => (this.saves > 0 && !Dog.weak ? null : this.end()), onSaved: () => { this.saves--; S.note('{He} can not do that every week. I had to be smarter than that.', 1); }, onQuiet: what => { if (what !== 'men') { this.stats.wolves++; S.note('The wolves gave up on us.', .5); } }, home: r ? r.home : null });
    this.den = Wild.addFire(H.x, H.z, { y: H.y, fuel: r ? r.den : 0, den: true, ring: false });
    if (r) {
      for (const [x, z, fuel] of r.fires) Wild.addFire(x, z, { fuel }); for (const [x, z, yaw] of r.shelters) Wild.addShelter(x, z, yaw, true); for (const [x, z, full] of r.snares) { Wild.setSnare({ x, z }); const s = Wild.snares[Wild.snares.length - 1]; s.full = !!full; s.hare.visible = s.full; } Man.stop(); Man.busy = 0; Wild.home = r.home;
      for (const i in r.taken) if (Spots.list[i]) Spots.list[i].back = r.taken[i]; Spots.tick = 0;
    }
    this.CRATES.forEach((p, i) => Acts.add({ label: 'Hold to take their food', at: p, r: 2.1, rank: 1, hold: 1.4, on: () => this.loot[i] <= Clock.day && !Wild.busy, during: () => { Man.busy = .12; Man.pose('bend', 'reach'); }, fn: () => { this.loot[i] = Clock.day + 4; Man.stop(); Pack.get('food', 5, true); Pack.get('cord', 1, true); Hud.pop('+5 food, +1 cord. They will not like that'); Sound.wood(p.x, p.z); Sound.good(); this.stats.raids++; } }));
    this.harder(day); S.onTick = dt => this.tick(dt);
  },
  /* Everything that changes with the days. */
  harder(d) {
    const snap = d > 4 && Math.random() < .2, w = Wild.storms; Needs.air = this.air(d) + (snap ? .15 : 0); Wild.rabbitsMax = Math.max(2, 5 - Math.floor(d / 3)); Wild.fishMax = d < 6 ? 3 : d < 12 ? 2 : 1; w.chance = Math.min(.7, .22 + d * .04); w.long = Math.min(8, 3.5 + d * .3); w.power = Math.min(1, .72 + d * .03);
    Wild.wolfHour = d > 1 && Math.random() < Math.min(.85, .3 + d * .07) ? rand(18.6, 22.4) : undefined; Wild.wolfCount = Math.min(5, 2 + Math.floor(d / 4)); this.menAt = d > 2 && Math.random() < Math.min(.55, .18 + d * .05) ? rand(8.6, 15.4) : 99; if (d > 4) for (const s of Spots.list) if (s.type === 'berry') s.back = 999; return snap;
  },
  woke(early) { if (early) { Story.note('The fire is out.'); if (!Build.den.inside && Clock.dark) Wolves.come(Wild.wolfCount); } else this.morning(true); },
  morning(slept) {
    const d = Clock.day; if (d <= this.lastDay) return; this.lastDay = d; Clock.season = this.season(d); Clock.look = ''; Clock.show(slept ? 0 : 20); const snap = this.harder(d); if (snap) Story.note('The cold came down hard in the night. Stay close to a fire today.', .6); else if (this.DIARY[d]) Story.note(this.DIARY[d], .6); this.keep();
  },
  /* Save, so you can come back to this morning. */
  keep() {
    const m = Man.b, taken = {}; Spots.list.forEach((s, i) => { if (s.back > Clock.day && !s.extra) taken[i] = s.back; }); Game.best = Math.max(Game.best, Clock.day - 1);
    Game.run = { day: Clock.day, dog: { ...Game.dogInfo }, trust: Math.round(Dog.trust), at: [m.x, m.z, m.yaw], man: { ...Needs.man }, dogNeeds: { ...Needs.dog }, pack: Pack.copy(), den: this.den.fuel, fires: Wild.fires.filter(f => f.own && !f.den && f.fuel > .1).map(f => [f.x, f.z, f.fuel]), shelters: Wild.shelters.map(s => [s.x, s.z, s.yaw]), snares: Wild.snares.map(s => [s.x, s.z, s.full ? 1 : 0]), taken, home: Wild.home, saves: this.saves, stats: { ...this.stats }, loot: this.loot.slice(), told: { ...this.told }, snaps: this.snaps }; Game.keep();
  },
  once(key, text, gap_ = .3) { if (this.told[key]) return; this.told[key] = 1; Story.note(text, gap_); },

  /* Take a picture of a moment worth keeping. The wall of the bus shows the last six at the end. */
  snap(words) { const src = Booth.small(); if (!src) return; this.snaps.push([src, words]); if (this.snaps.length > 6) this.snaps.splice(1, 1); Sound.snapshot(); },

  /* The first day shows you how it goes. After that you are on your own. */
  *first() {
    const S = Story, night = () => Clock.h > 16.4 || Clock.day > 1, had = Pack.food, dug = Spots.dug || 0; S.note('First snow. We had an axe, three meals, and each other.', .7);
    yield* S.gather('wood', 6, 'Find wood', ['stick', 'log'], { small: 'A fallen log gives more than a stick', or: night });
    S.goal('Find something to eat', null, 'Berries, rabbits, or whatever {n} digs up'); S.hint = { find: 'food' }; yield () => night() || Wild.hunted + Wild.caught > 0 || (Spots.dug || 0) > dug || Pack.food > had || Pack.raw > 0; if (!night()) S.note('Not much. But it all counts.', .3);
    const D = Build.den, door = { x: D.x, z: D.z + 3.6 }, near = () => far(Man.x, Man.z, D.x, D.z) < 9; S.goal('Find a place for the night', null, 'There is an old cabin up the north trail. Or make a fire and a lean-to'); S.hint = { to: door }; yield () => Clock.day > 1 || Clock.h > 17.7 || near() || Wild.fires.some(f => f !== this.den && f.on); if (near()) S.note('A trapper built it, a long time ago. The roof was still on.', .3);
    S.goal('Get through the night', null, 'Keep the fire fed, stay close to it, and sleep'); S.hint = { find: 'night' }; yield () => Clock.day > 1 && Clock.h > 5.8 && !Wild.busy; S.goal(''); S.hint = null;
  },

  tick(dt) {
    const h = Clock.h, d = Clock.day, C = this.count, was = (k, now) => { const n = now - (C[k] || 0); C[k] = now; return Math.max(0, n); }; if (d > this.lastDay && h > 6.3 && h < 20 && !Wild.busy) this.morning(false);
    this.stats.hunted += was('hunted', Wild.hunted); this.stats.fish += was('caught', Wild.caught); if (C.dug === undefined) C.dug = Spots.dug || 0; this.stats.boxes += was('dug', Spots.dug || 0); if (Sky.storm > .6 && !this.inStorm) { this.inStorm = true; this.stats.storms++; } if (Sky.storm < .2) this.inStorm = false;
    if (h > this.menAt && h < 17 && !Wild.busy && !Wolves.on && !this.camp && !Thieves.all.length) { if (Wild.sendMen(d > 9 ? 3 : 2, { range: 26 })) { this.menAt = 99; this.once('men', 'Men with rifles. They follow smoke. Get low in thick brush, or get gone.', 3); } else this.menAt = h + .3; } if (Wolves.on) this.once('wolves', 'Wolves. They hate fire, and they do not think much of {n} barking either.', 1);
    this.campT -= dt; if (this.campT < 0) { this.campT = .8; this.watchCamp(); } this.moodT -= dt; if (this.moodT < 0) { this.moodT = 1.5; this.mood(); }
  },
  /* The men's camp only wakes up when you come near it. */
  watchCamp() {
    const w = Story.who, d = far(w.x, w.z, 218, -252), busy = Thieves.all.some(t => t.state === 'chase' || t.state === 'aim'); if (this.camp) { if ((d > 145 && !busy) || !Thieves.all.length) { if (Thieves.all.length) Thieves.clear(); this.camp.remove(); this.camp = null; } return; } if (d > 112 || Thieves.all.length || Wild.busy) return;
    this.camp = FX.fire(218, groundY(218, -251.6), -251.6, { size: 1.15 }); this.camp.free = true; const dark = Clock.dark; Thieves.add('thief1', { x: 218, z: -255.1, yaw: 0, state: 'sit', range: 15 }); Thieves.add('thief2', { x: 226, z: -247, lamp: dark, range: 23, walk: 1.2, route: [[233.5, -252.6, 7, 0], [226.5, -246.6, 2], [214.5, -243.4, 2], [205, -249, 7, -2], [214.5, -243.4, 1], [226.5, -246.6, 1]] }); if (dark) Thieves.add('thief3', { x: 211.9, z: -254.3, yaw: 1.2, state: 'sleep', gun: false });
    Thieves.watch = true; Thieves.ease = 2.3; Thieves.keep = 20; Thieves.canLose = true; Wild.armed(); this.once('camp', 'That was their camp. They had food in those crates, and they had rifles.', .5);
  },
  mood() { const T = Thieves.all, hot = T.some(t => t.state === 'chase' || t.state === 'aim'), close = T.some(t => t.state !== 'sleep' && gap(t.b, Story.who) < 46); Music.play(hot ? 'chase' : Wolves.on ? 'tense' : close ? 'sneak' : Sky.storm > .5 ? 'cold' : Clock.dark ? 'night' : 'open'); },

  /* The second time he goes down, it is over. Both of them are fine, but the run is done. */
  *end() {
    const d = Clock.day, was = Game.best; this.on = false; Game.best = Math.max(was, d); Game.run = null; Game.keep(); Story.onTick = null; Hud.show(false); Hud.goal(''); Music.play('sad'); yield .5; Hud.say('{n} lay down on me and barked until somebody came.', 4.2); yield 4.4; Hud.say('We were both on our feet again by spring.', 3.2); yield 3.4;
    this.camp = null; Menu.over({ day: d, best: Game.best, record: d > was, stats: this.stats, snaps: this.snaps });
  },
};
