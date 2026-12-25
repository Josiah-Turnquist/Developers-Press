'use strict';
/* Survive: no story. The two of you, a dead highway, and as many days as you can last.
   A year is 38 days long. Then it starts over, a little harder than the one before. */

const Survive = {
  on: false, saves: 1, stats: null, menAt: 99, loot: [], camp: null, campT: 0, lastDay: 1, told: {}, moodT: 0, snaps: [], film: null, visited: false,
  CARD: { hour: 'golden', pos: [111, 2.2, -84], pos2: [109.4, 2.1, -86], at: [101, 1.2, -101], fov: 40, broken: true },      // the picture behind "Day 1"
  CRATES: [{ x: 207, z: -246 }, { x: 228, z: -250 }, { x: 226.6, z: -263.5 }],      // where the Toll keeps what it takes

  /* ---- the year ---- */
  LONG: 38,
  /* From which day on, how cold the air is, how many rabbits are around you and how often fish bite, and how likely these are on a day:
     wolves, a storm (for how many hours, how hard), a gray sky, a little rain. */
  YEAR: [
    { d: 1, season: 'fall', air: .10, rabbits: 5, fish: 4, wolves: .12, storm: .20, long: 3.5, power: .75, gray: .30, soft: .30 },
    { d: 6, season: 'lateFall', air: .16, rabbits: 4, fish: 3, wolves: .32, storm: .30, long: 4, power: .80, gray: .50, soft: .35 },
    { d: 10, season: 'firstSnow', air: .24, rabbits: 4, fish: 2, wolves: .42, storm: .34, long: 4, power: .80, gray: .50, soft: 0 },
    { d: 12, season: 'winter', air: .34, rabbits: 2, fish: 2, wolves: .55, storm: .42, long: 6, power: .95, gray: .40, soft: 0 },
    { d: 21, season: 'thaw', air: .20, rabbits: 3, fish: 2, wolves: .36, storm: .34, long: 4, power: .80, gray: .50, soft: .40 },
    { d: 23, season: 'spring', air: .10, rabbits: 5, fish: 4, wolves: .15, storm: .28, long: 3, power: .80, gray: .30, soft: .50 },
    { d: 31, season: 'summer', air: 0, rabbits: 6, fish: 5, wolves: .08, storm: .22, long: 2.4, power: .95, gray: .10, soft: .08 },
  ],
  inYear(d) { return (d - 1) % this.LONG + 1; }, years(d) { return Math.floor((d - 1) / this.LONG); },
  time(d) { const k = this.inYear(d); let p = this.YEAR[0]; for (const q of this.YEAR) if (k >= q.d) p = q; return p; },
  season(d) { return this.time(d).season; },
  air(d) { const p = this.time(d); return p.air + (p.season === 'winter' ? Math.min(.06, (this.inYear(d) - 12) * .01) : 0) + (p.air ? Math.min(.16, this.years(d) * .04) : 0); },

  /* What the sky does on a day. The run decides it ahead of time, so the radio can know about tomorrow.
     at and end: a storm. soft: a little rain. snap: much colder than it should be. All times in hours. */
  plan(d) {
    const r = makeRandom(Scav.seed * 97 + d * 131 + 7), p = this.time(d), o = { at: 99, end: 99, power: p.power, gray: false, soft: [99, 99], snap: false }; r(); r();
    const storm = r() < p.storm + this.years(d) * .06, at = 8 + r() * 11, long = p.long * (.7 + r() * .6), gray = r() < p.gray, soft = r() < p.soft, from = 9 + r() * 7, last = 1.5 + r() * 3, snap = r() < .22;
    if (d === 1) return o; if (d === 2) { o.gray = true; o.soft = [12.5, 16]; return o; } if (d === 3) { o.at = 15.2; o.end = 19.6; return o; }
    if (storm) { o.at = at; o.end = at + long; } else { o.gray = gray || soft; if (soft) o.soft = [from, from + last]; } o.snap = snap && p.air > .2; return o;
  },
  /* What she says about it on the radio. */
  AHEAD: {
    lateFall: 'The leaves are about done. Cold is next. I would have a stove by now.', firstSnow: 'My knee says snow. My knee is never wrong.', winter: 'It is about to freeze hard. Once the river is solid you can walk on it. Not before.', thaw: 'The ice is getting loud. Stay off the river.',
    spring: 'I saw something green today. I will not say where. I do not want to scare it.', summer: 'Heat is coming. Fill every bottle you own.', fall: 'The leaves are turning again. That makes a year. Look at us.',
  },
  forecast(d) {
    const a = this.plan(d), b = this.plan(d + 1), h = Clock.h, snow = k => Sky.rainy(SEASONS[this.season(k)]) < .5, L = [], today = t => (t < 11 ? 'before noon' : t < 13.5 ? 'around noon' : t < 17 ? 'this afternoon' : 'after dark'), next = t => (t < 11 ? 'in the morning' : t < 13.5 ? 'around noon' : t < 17 ? 'in the afternoon' : 'after dark');
    if (h >= a.at && h < a.end) L.push(snow(d) ? 'You do not need me to tell you that it is snowing.' : 'That noise is thunder. It quits when it is done.'); else if (a.at > h && a.at < 90) L.push(snow(d) ? `Snow today, the heavy kind. It starts ${today(a.at)}.` : `Rain today, the loud kind. It starts ${today(a.at)}.`);
    else if (a.soft[1] > h && a.soft[0] < 90) L.push(`A little rain ${today(Math.max(h, a.soft[0]))}. Put a barrel out.`); else if (a.snap) L.push('It is bitter out there. Stay close to a stove.'); else if (this.season(d) === 'summer') L.push('Hot today. Drink before you are thirsty.'); else L.push(a.gray ? 'Gray all day. Nothing in it, though.' : 'Clear today. Use it.');
    L.push(b.at < 90 ? (snow(d + 1) ? `Tomorrow it snows hard, ${next(b.at)}. Get your wood in tonight.` : `Tomorrow there is a big one coming, ${next(b.at)}. Be under something.`) : b.snap ? 'Tomorrow morning will hurt. Keep the stove fed tonight.' : b.soft[0] < 90 ? `Tomorrow, some rain ${next(b.soft[0])}.` : b.gray ? 'Tomorrow is gray.' : 'Tomorrow looks clear.');
    for (const k of [1, 2]) { const s = this.season(d + k); if (s !== this.season(d + k - 1)) { L.push(this.AHEAD[s]); break; } } return L;
  },

  /* ---- what he thinks about it, on some mornings ---- */
  FIRST: {
    lateFall: 'Most of the leaves came down in the night. The wind has teeth now.', firstSnow: 'Snow. {n} ate some of it, to be sure.', winter: 'The river froze. You can walk on it, as long as you do not think about it.', thaw: 'Everything drips. The ice is going bad. We stay off it.',
    spring: 'Something green came up next to the road. I walked around it all day.', summer: 'Hot. {n} has found every piece of shade in this valley.', fall: 'The leaves are turning again. One year. I owe {n} a can of peaches.',
  },
  DIARY: {
    2: 'One night down. I have slept in worse places, but not by much.', 4: 'Day four. {n} knows every car on this road by smell.', 5: 'I used to fix the power. Now I fix everything else.', 7: 'A week. I have had worse company.', 8: '{n} sleeps against my back. I do not think {he} does it for me.',
    9: 'I said good morning to a road sign today. It has been that kind of week.', 11: 'Cold enough to keep meat. That is the only nice thing I will say about it.', 14: 'Two weeks. I quit listening for cars.', 16: 'Nineteen years I kept those wires up. Now they hold snow.', 18: 'I talk to {n} all day. {He} has started to walk ahead.',
    20: 'Twenty days. We eat less than we used to. {n} still checks my half.', 25: 'I found a gray hair on {n}. Then I found out it was mine.', 28: '{n} chased a butterfly into the river. We do not talk about it.', 34: 'I can not remember my last boss. I remember every dog.', 38: 'Tomorrow makes a year. I counted twice.', 45: 'Still here. So is {n}. So are the raccoons.', 60: 'Sixty days. I would like to see somebody else do it.',
  },

  /* Pick or make the dog who comes along. */
  make(done) {
    const S = Story, p = Road.at(-47, 1.6), x = p.x, z = p.z, y = () => groundY(x, z); S.clear(); S.free = true; Game.state = 'play'; Game.enter(); S.scene({ season: 'fall', hour: 'golden', burnt: true, broken: true, dog: [x, z, 0] }); Hud.show(false); S.fadeNow = S.fadeGoal = 0; Hud.fade(0); Dog.frozen = true;
    const wide = innerWidth > 700, eye = () => [x + .25, y() + .86, z + 1.95], show = () => { Dog.make('grown'); Dog.madeFor = JSON.stringify(Game.dogInfo); Dog.put(x, z, .12); Dog.b.tie(true); Dog.set('task', { pose: 'sit', ears: 1, look: () => new V3(...eye()) }); Dog.b.setPose('sit'); }; show();
    Cam.shot({ pos: eye(), look: () => [x + (wide ? .5 : 0), y() + (wide ? .6 : .28), z], fov: 40, bars: false }); if (Game.dogInfo.name === 'the pup') Game.dogInfo.name = '';
    Maker.open(() => { show(); Dog.b.tiltGoal = pick([-.3, .3]); if (Math.random() < .4) Dog.bark(.5); }, done, 'Who is coming with you?', () => Game.title());
  },

  begin(r) {
    const S = Story; S.clear(); S.kit = null; S.free = true; Game.state = 'play'; Game.enter(); Hud.fade(1); S.fadeNow = S.fadeGoal = 1; S.time = 0; S.until = null; S.gen = this.play(r);
  },
  *play(r) {
    const S = Story, n = r ? r.day : 1, day = `Day ${n}`, line = r ? '' : 'One man, one dog, and a bus nobody is coming back for.'; Music.play('open'); yield* S.warm(day, line); yield* S.opening(day, line, { ...this.CARD, season: this.season(n) });
    this.set(r); this.keep(); Hud.show(true); yield .15; S.fadeTo(0, 1.5); if (n < 2) yield* this.first(); yield* this.later();
  },

  /* Put everything in place, for a new run or for a morning you come back to. */
  set(r) {
    const S = Story, day = r ? r.day : 1, p0 = Road.at(-42.5, .5), at = r ? r.at : [p0.x, p0.z, p0.turn + Math.PI], H = Build.den.hearth, by = { x: at[0] + 1.3, z: at[1] + .8 }; this.on = true; this.film = null; this.saves = r ? r.saves : 1; this.stats = { hunted: 0, fish: 0, boxes: 0, fixed: 0, storms: 0, wolves: 0, raids: 0, ...(r && r.stats) }; this.snaps = r && r.snaps ? r.snaps.slice() : []; this.loot = r ? r.loot.slice() : [0, 0, 0]; this.lastDay = day; this.camp = null; this.menAt = 99; this.told = r ? { ...r.told } : {}; this.count = {}; this.inStorm = false; this.rest = 0;
    S.scene({ season: this.season(day), hour: 'morning', man: at, dog: r && r.dogAt ? r.dogAt : [by.x, by.z, at[2]], bandana: true, burnt: true, broken: true, cmds: ['go', 'stay', 'call', 'low', 'swap', 'home'], yaw: at[2] }); Dog.trust = r ? r.trust : 50;
    S.live({ exact: true, air: this.air(day), hunger: .06, man: r ? r.man : { health: 100, warm: 88, food: 60, water: 56 }, dog: r ? r.dogNeeds : { health: 100, warm: 95, food: 62, water: 64 }, pack: r ? r.pack : { food: 1, water: 1, cord: 1 } });
    Clock.start({ day, h: r ? 6.4 : 7.6, season: this.season(day), RATE: day < 2 ? 1 / 52 : 1 / 30 }); Wild.start({ regrow: true, seed: r ? r.cars.seed : 1 + Math.floor(Math.random() * 9000), storms: { plan: d => this.plan(d) }, onWake: (early, inside) => this.woke(early, inside), onBlack: () => (this.saves > 0 && !Dog.weak ? null : this.end()), onSaved: () => { this.saves--; S.note('{He} can not do that every week. I had to be smarter than that.', 1); }, onQuiet: what => { if (what !== 'men') { this.stats.wolves++; S.note('The wolves gave up on us.', .5); this.snap('wolves', 'They left. We did not'); } }, home: r ? r.home : null });
    Wild.said = r ? { ...r.said } : {}; this.den = Wild.addFire(H.x, H.z, { y: H.y, fuel: r ? r.den : 0, den: true, ring: false }); if (r) Scav.set(r.cars); Bus.set(r ? r.bus : {}); if (Bus.fixed.stove) Bus.light(r.stove);
    if (r) {
      for (const [x, z, fuel] of r.fires) Wild.addFire(x, z, { fuel }); for (const [x, z, yaw] of r.shelters) Wild.addShelter(x, z, yaw, true); for (const [x, z, full] of r.snares) { Wild.setSnare({ x, z }); const s = Wild.snares[Wild.snares.length - 1]; s.full = !!full; s.hare.visible = s.full; } Made.set(r.made); Man.stop(); Man.busy = 0; Wild.home = r.home;
      for (const i in r.taken) if (Spots.list[i]) Spots.list[i].back = r.taken[i]; Spots.tick = 0;
    }
    Others.start(r ? r.others : { toll: { till: 55.6 } }); Swap.onOpen = () => { this.told.shop = 1; }; Bus.onFix = k => { this.stats.fixed++; if (k === 'windows') { S.note('It looked better already. Not good. Better.', .7); this.snap('bus1', 'Home, I guess', Bus.room); } if (k === 'radio') S.note('It hummed. Somebody might be on it, once a day.', .7); if (k === 'bed') S.note('A bed, with a real blanket. {n} got in first.', .7); if (Bus.done > 3) this.snap('bus', 'All four things fixed', Bus.room); };
    this.CRATES.forEach((p, i) => Acts.add({ label: 'Hold to take their food', at: p, r: 2.1, rank: 1, hold: 1.4, on: () => this.loot[i] <= Clock.day && !Wild.busy, during: () => { Man.busy = .12; Man.pose('bend', 'reach'); }, fn: () => { this.loot[i] = Clock.day + 4; Man.stop(); Pack.get('food', 5, true); Pack.get('cord', 1, true); Hud.pop('+5 food, +1 cord. They will not like that'); Sound.wood(p.x, p.z); Sound.good(); this.stats.raids++; Toll.price = Math.min(7, Toll.price + 1); } }));
    this.harder(day); S.onTick = dt => this.tick(dt);
  },
  /* Everything that changes with the days. */
  harder(d) {
    const p = this.time(d), y = this.years(d), snap = this.plan(d).snap, cold = p.season !== 'fall' && p.season !== 'spring' && p.season !== 'summer'; Needs.air = this.air(d) + (snap ? .15 : 0); Wild.rabbitsMax = Math.max(2, p.rabbits - y); Wild.fishMax = Math.max(1, p.fish - y); Spots.bare = { fall: .55, lateFall: .82, spring: .7, summer: .3 }[p.season] ?? 1; if (d > 1) Clock.RATE = 1 / 30;
    Wild.wolfHour = d > 2 && Math.random() < Math.min(.85, p.wolves + y * .12) ? rand(18.6, 22.4) : undefined; Wild.wolfCount = Math.min(5, 2 + y + (cold ? 1 : 0)); this.menAt = d > 4 && d >= (this.rest || 0) && Math.random() < Math.min(.42, .12 + d * .015 + (Toll.mad > d - 3 && Toll.mad > 0 ? .2 : 0)) ? rand(8.6, 15.4) : 99; return snap;
  },

  /* ---- nights and mornings ---- */
  woke(early, inside) { if (early) { Story.note('The fire is out.'); if (!inside && Clock.dark) Wolves.come(Wild.wolfCount); } else { this.morning(true); if (!inside) this.visitor(); } },
  morning(slept) {
    const d = Clock.day; if (d <= this.lastDay) return; const was = this.season(this.lastDay), now = this.season(d); this.lastDay = d; Clock.season = now; Clock.look = ''; Clock.show(slept ? 0 : 20); const snap = this.harder(d), words = now !== was ? this.FIRST[now] : snap ? 'The cold came down hard in the night. Close to a fire today, or not at all.' : this.DIARY[d]; if (words) Story.note(words, .6);
    if (now !== was && now === 'firstSnow') this.snap('snow', 'First snow'); if (this.inYear(d) === 1) this.snap('year' + d, d < 40 ? 'One year' : `${this.years(d)} years`); this.keep();
  },
  /* Something small comes by when he sleeps outside with food around. Cans on a string stop it, and so does a dog who takes the job seriously. */
  visitor() {
    if (Clock.day < 4 || Pack.food < 2 || Math.random() < .5) return; if (Made.near('alarm', Man.b, 14)) { Story.note('The cans went off in the night. Whatever it was left without the food.', .6); return; } if (Dog.trust > 75) { Story.note('{n} growled half the night. Nothing got near the food.', .6); return; }
    const n = Math.random() < .5 ? 1 : 2; Pack.food -= n; Story.note(n > 1 ? 'Something ate two cans in the night. I would like to know how it opened them.' : 'Something got into the food in the night. It was very neat about it.', .6); this.once('cans', 'Cans on a string would have woken us up.');
  },
  /* Save, so you can come back to this morning. */
  keep() {
    const m = Man.b, d = Dog.b, taken = {}; Spots.list.forEach((s, i) => { if (s.back > Clock.day && !s.extra && s.type !== 'search') taken[i] = s.back; }); Game.best = Math.max(Game.best, Clock.day - 1);
    Game.run = { day: Clock.day, dog: { ...Game.dogInfo }, trust: Math.round(Dog.trust), at: [m.x, m.z, m.yaw], dogAt: gap(m, d) < 9 ? [d.x, d.z, d.yaw] : null, man: { ...Needs.man }, dogNeeds: { ...Needs.dog }, pack: Pack.copy(), den: this.den.fuel, fires: Wild.fires.filter(f => f.own && !f.den && f.fuel > .1).map(f => [f.x, f.z, f.fuel]), shelters: Wild.shelters.map(s => [s.x, s.z, s.yaw]), snares: Wild.snares.map(s => [s.x, s.z, s.full ? 1 : 0]), taken, home: Wild.home, saves: this.saves, stats: { ...this.stats }, loot: this.loot.slice(), told: { ...this.told }, said: { ...Wild.said }, snaps: this.snaps, cars: Scav.copy(), bus: { ...Bus.fixed }, stove: Bus.fire && Bus.fixed.stove ? Bus.fire.fuel : 0, made: Made.copy(), others: Others.copy() }; Game.keep();
  },
  once(key, text, gap_ = .3) { if (this.told[key]) return; this.told[key] = 1; Story.note(text, gap_); },

  /* Take a picture of a moment worth keeping, once each. The wall of the bus shows six of them at the end. */
  snap(key, words, at = null) { if (this.told['pic ' + key]) return; this.told['pic ' + key] = 1; this.film = { words: Hud.names(words), t: 1.1, at }; },
  shoot(dt) {
    const f = this.film, m = Man.b; if (!f || Wild.busy || Man.frozen || Game.as !== 'man' || !Dog.b.root.visible || m.speed > (Build.room ? .4 : 4.4) || (f.at && far(m.x, m.z, f.at.x, f.at.z) > 13)) return; f.t -= dt; if (f.t > 0 || (f.t > -14 && (gap(m, Dog.b) > 6 || (Build.roomAt(Dog.x, Dog.z) || null) !== (Build.room || null)))) return; const pic = Booth.pair(); if (!pic) { f.t = 2.5; return; } this.film = null;
    this.snaps.push([pic.toDataURL('image/jpeg', .62), f.words]); if (this.snaps.length > 6) this.snaps.splice(1, 1); Sound.snapshot(); Hud.photo(pic, f.words);
  },

  /* ---- things to do ---- */
  /* Go through these places, nearest first. */
  *search(text, small, ids, or) {
    const L = Scav.spots.filter(s => ids.includes(s.id)), next = () => L.filter(s => s.back <= Spots.day).sort((a, b) => far(a.x, a.z, Man.x, Man.z) - far(b.x, b.z, Man.x, Man.z))[0]; let t = 0; Story.hint = { to: next, press: 'use', hold: true };
    yield dt => { t -= dt; if (t <= 0) { t = .3; const s = next(), n = L.filter(q => q.back > Spots.day).length; if (s) { Hud.goal(text, `${n} of ${L.length}. ${small}`); Hud.mark({ x: s.x, z: s.z, r: 1.2, up: 1.5 }); } } return !next() || or(); }; Hud.mark(null); Story.hint = null;
  },
  /* The first day shows you how it goes. Nothing in it has to be done, and dark ends it. */
  *first() {
    const S = Story, late = () => Clock.day > 1 || Clock.h > 17.3, D = Bus.room.door, bus = { x: D.x, z: D.z, r: 2, up: 2 }, seat = Bus.at(-.1, -.9), miss = k => !Bus.fixed[k] && !late();
    S.note('They took the last of our food to let us over that bridge. Good for one day, they said.', .8); S.note('Everything I own is in my pockets. {n} owns a bandana.', .3);
    yield* this.search('Go through that car', 'Doors, trunk, hood', ['10:cabin', '10:trunk', '10:hood'], late); if (!late()) S.note('Two blankets and some tape. People have started with less.', .5);
    if (!Bus.inside && !late()) { S.goal('See about that yellow bus', bus, 'We need somewhere to sleep'); S.hint = { to: seat }; yield () => Bus.inside || late(); } if (Bus.inside) { S.note('Eleven years, and it still smells like crayons.', .4); }
    if (miss('windows')) yield* S.camp('Cover the windows', 'Cover the broken windows', '2 cloth, 2 tape. Open your pack', { or: () => !miss('windows'), spot: bus, at: seat });
    if (!late()) {      // the pond, seen from the bus
      const T = PLACE.tarn, far_ = far(D.x, D.z, T.x, T.z); let i = 0; while (i < far_ && waterDepth(lerp(D.x, T.x, i / far_), lerp(D.z, T.z, i / far_)) < .1) i += .4; const u = (i - .7) / far_, shore = { x: lerp(D.x, T.x, u), z: lerp(D.z, T.z, u) };
      S.goal('Fill the bottles', { x: shore.x, z: shore.z, r: 1.5, up: .8 }, 'There is a pond past those trees'); S.hint = { to: shore, press: 'use', hold: true }; yield () => Pack.dirty > 2 || late(); if (!late()) S.note('It looked clean. It always looks clean.', .4);
    }
    if (!late()) yield* S.gather('wood', 6, 'Get wood', ['stick', 'log'], { small: 'A fallen log gives more than a stick', or: late });
    if (miss('stove') && !Pack.can(Bus.WORK.stove[2])) { S.note('A bus with no stove is a cold lunch box.', .3); yield* this.search('Find steel for a stove', 'That pickup up the road will do', ['11:cabin', '11:bed', '11:hood'], () => !miss('stove')); }
    if (miss('stove')) yield* S.camp('Barrel stove', 'Build a stove in the bus', '4 scrap, 1 tape', { or: () => !miss('stove'), spot: bus, at: seat });
    const lit = () => Bus.fire && Bus.fire.on; if (Bus.fixed.stove && !late()) { if (!lit()) yield* S.camp('Light the fire', 'Light the stove', '2 wood', { or: () => lit() || late(), spot: bus, at: seat }); if (!late() && Pack.dirty > 0) yield* S.camp('Boil water', 'Boil the water', 'River water makes you sick', { or: late, spot: bus, at: seat }); if (!late() && Pack.water > 0 && Needs.man.water < 90) yield* S.camp('Drink', 'Drink some of it', '{n} already had {his}', { or: late, spot: bus, at: seat }); if (!late() && Pack.food > 0 && Needs.man.food < 80) yield* S.camp(['Split a meal', 'Eat alone', 'Eat'], 'Eat something', 'A split meal makes {him} trust you', { or: late, spot: bus, at: seat }); if (!late()) S.note('Fire, water, and a door that shuts. That is most of it.', .5); }
    if (Clock.day < 2 && Clock.h < 16.9) { S.goal('The rest of the day is ours', null, 'Find food. Be back before dark'); S.hint = { find: 'food' }; yield () => Clock.day > 1 || Clock.h > 16.9; }
    if (Clock.day < 2) { S.goal('Get some sleep', Bus.inside || !Bus.fixed.stove ? null : bus, Bus.fixed.stove ? 'Put enough wood in the stove first' : 'Next to a fire, or behind a door'); S.hint = { find: 'night', at: seat }; yield () => Clock.day > 1 && Clock.h > 5.8 && !Wild.busy; } S.goal(''); S.hint = null;
  },
  /* After that there is one thing on the list, and he can take his time. What, small print, where. */
  next() {
    if (Dog.weak && Man.carrying !== 'dog') return ['Get to {n}', '{He} can not walk. Pick {him} up', { x: Dog.x, z: Dog.z, r: 1.4, up: .8 }]; if (Dog.weak) return ['Get {n} warm', 'A fire, or the stove']; if (Dog.mode === 'hide') return ['Find {n}', 'Whistle, then listen']; const d = Clock.day, h = Clock.h, k = Object.keys(Bus.WORK).find(q => !Bus.fixed[q]), D = Bus.room.door; if (h > 17.6 || h < 5.6) return d < 4 && !Build.room ? ['Get some sleep', 'Next to a fire, or behind a door'] : ['', ''];
    if (k) { const [name, , cost] = Bus.WORK[k]; return ['Fix up the bus', `${Bus.done} of 4. ${name}: ${Pack.words(cost)}`, Pack.can(cost) && !Bus.inside ? { x: D.x, z: D.z, r: 2, up: 2 } : null]; }
    if (!this.told.shop) return ['See what is at the gas station', Toll.open ? 'South, over the bridge. We are paid up' : `South, over the bridge. They want ${Toll.price} food`, { x: Road.BOX.x, z: Road.BOX.z, r: 2, up: 1.6 }];
    if (this.season(d) === 'lateFall' || (this.season(d) === 'fall' && this.inYear(d) > 3)) { const L = []; if (Pack.wood < 10) L.push('wood'); if (Pack.food < 6) L.push('food'); if (!Pack.dogCoat) L.push('a coat for {n}'); if (!Pack.coat) L.push('fur in my coat'); if (L.length) return ['Get ready for winter', 'Still need ' + L.join(', ')]; }
    return ['', ''];
  },
  *later() { for (;;) { const [text, small, spot] = this.next(), done = Hud.goalWas === 'Fix up the bus' ? Bus.done > 3 : Hud.goalWas === 'See what is at the gas station' ? this.told.shop : false; if (Hud.goalWas !== text && !done) Hud.goalWas = ''; Hud.goal(text, small); Hud.mark(spot || null); yield 1; } },

  tick(dt) {
    const h = Clock.h, d = Clock.day, C = this.count, was = (k, now) => { const n = now - (C[k] || 0); C[k] = now; return Math.max(0, n); }; if (d > this.lastDay && h > 6.3 && h < 20 && !Wild.busy) this.morning(false);
    const got = was('hunted', Wild.hunted); this.stats.hunted += got; if (got) this.snap('rabbit', '{n}, very proud'); this.stats.fish += was('caught', Wild.caught); if (C.dug === undefined) C.dug = Spots.dug || 0; this.stats.boxes += was('dug', Spots.dug || 0); if (Sky.storm > .6 && !this.inStorm) { this.inStorm = true; this.stats.storms++; } if (Sky.storm < .15 && this.inStorm) { this.inStorm = false; if (!Clock.dark) this.snap('storm', 'After the storm'); }
    Needs.hot = this.season(d) === 'summer' && h > 11 && h < 17.4 && Sky.storm < .3; Needs.thirst = Needs.hot ? .10 : .05; if (Sky.rain > .3 && !Needs.covered(Man.x, Man.z)) this.once('rain', 'Rain. A wet coat lets the cold in twice as fast.', 1); if (Dog.swims) this.once('swim', 'Nobody ever taught {him} that.', .6); if (Swap.gifts > 0) this.snap('gift', 'Somebody left us something');
    if (h > this.menAt && h < 17 && !Wild.busy && !Wolves.on && !this.camp && !Toll.here && !Thieves.all.length) { if (Wild.fires.some(f => f.on && f.level > .1) && Wild.sendMen(this.years(d) || d > 16 ? 3 : 2, { range: 26, rob: () => this.robbed() })) { this.menAt = 99; this.once('men', 'Men from the bridge. They follow smoke. Get low in thick brush, or get gone.', 3); } else this.menAt = h + .3; } if (Wolves.on) this.once('wolves', 'Wolves. They hate fire, and they do not think much of {n} barking either.', 1);
    this.campT -= dt; if (this.campT < 0) { this.campT = .8; this.watchCamp(); } this.moodT -= dt; if (this.moodT < 0) { this.moodT = 1.5; this.mood(); } this.shoot(dt);
  },
  /* They walk right up to him, take what they like and leave. The dog has something to say about how much. */
  robbed(home) {
    const guard = Dog.trust > 66 && gap(Dog.b, Man.b) < 9 && !Dog.weak, n = Math.min(Pack.food, Math.ceil(Pack.food * (guard ? .35 : .7))), m = !guard && Pack.med ? 1 : 0; Pack.food -= n; Pack.med -= m; if (home) { Thieves.settle(); this.calmTill = G.time + 35; } else Thieves.leave(); this.rest = Clock.day + 4; this.stats.robbed = (this.stats.robbed || 0) + 1; if (guard) { Dog.b.barkKick = 1; Sound.growl(Dog.x, Dog.z, 1.1, .4); Dog.bark(1); } Sound.cloth(Man.x, Man.z); Cam.kick = .6; if (n) Hud.pop(`They took ${n} food${m ? ' and 1 medicine' : ''}`);
    Story.note(home ? (n ? 'They took it back, and some of mine, and pointed at the road.' : 'They pointed at the road. I took the road.') : !n ? 'They went through my pack and looked sorry for us. That was worse.' : guard ? '{n} stood in front of me and showed them every tooth. They took some and left fast.' : 'They took what they liked and told me to have a nice day.', .5);
  },
  /* The camp of the Toll only wakes up when you come near it. */
  watchCamp() {
    const w = Story.who, d = far(w.x, w.z, 218, -252), busy = Thieves.all.some(t => t.state === 'chase' || t.state === 'aim'); if (this.camp) { if (this.calmTill && G.time > this.calmTill) { this.calmTill = 0; Thieves.watch = true; } if ((d > 145 && !busy) || !Thieves.all.length) { if (Thieves.all.length) Thieves.clear(); this.camp.remove(); this.camp = null; } return; } if (d > 112 || Thieves.all.length || Wild.busy) return;
    this.camp = FX.fire(218, groundY(218, -251.6), -251.6, { size: 1.15 }); this.camp.free = true; const dark = Clock.dark; Thieves.add('thief1', { x: 218, z: -255.1, yaw: 0, state: 'sit', range: 15 }); Thieves.add('thief2', { x: 226, z: -247, lamp: dark, range: 23, walk: 1.2, route: [[233.5, -252.6, 7, 0], [226.5, -246.6, 2], [214.5, -243.4, 2], [205, -249, 7, -2], [214.5, -243.4, 1], [226.5, -246.6, 1]] }); if (dark) Thieves.add('thief3', { x: 211.9, z: -254.3, yaw: 1.2, state: 'sleep', gun: false });
    Thieves.watch = true; Thieves.ease = 2.3; Thieves.keep = 9; Thieves.canLose = true; Thieves.onSpot = null; Thieves.rob = () => this.robbed(true); this.calmTill = 0; Wild.armed(); this.once('camp', 'This is where the Toll keeps what it takes. Food in the crates, and rifles next to them.', .5);
  },
  mood() { const T = Thieves.all, hot = T.some(t => t.state === 'chase' || t.state === 'aim'), close = Thieves.watch && T.some(t => t.state !== 'sleep' && !t.nap && gap(t.b, Story.who) < 46); Music.play(hot ? 'chase' : Wolves.on ? 'tense' : close ? 'sneak' : Sky.storm > .5 ? 'cold' : Clock.dark ? 'night' : 'open'); },

  /* The second time he goes down, it is over. Both of them are fine, but the run is done. */
  *end() {
    const d = Clock.day, was = Game.best; this.on = false; Game.best = Math.max(was, d); Game.run = null; Game.keep(); Story.onTick = null; Hud.show(false); Hud.goal(''); Music.play('sad'); yield .5; Hud.say('{n} lay down on me and barked until somebody came.', 4.2); yield 4.5; Hud.say('It was an old woman with tape on her glasses.', 3.4); yield 3.7; Hud.say("'You must be the bus,' she said.", 3.2); yield 3.4;
    this.camp = null; Menu.over({ day: d, best: Game.best, record: d > was, stats: this.stats, snaps: this.snaps });
  },
};
