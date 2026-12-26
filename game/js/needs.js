'use strict';
/* Staying alive. Health, warmth and food for the two of you, one shared pack, and the clock.
   Nobody dies here. When things go wrong, the other one has to pull you through. */

const Clock = {
  on: false, day: 1, h: 8, season: 'winter', RATE: 1 / 24, look: '', onDay: null, gray: false,      // one hour takes 24 seconds
  HOURS: [[0, 'night'], [5.6, 'dawn'], [7.4, 'morning'], [11, 'noon'], [14.8, 'golden'], [16.6, 'dusk'], [18, 'night']],
  start(o = {}) { Object.assign(this, { on: true, day: 1, h: 8, season: 'winter', gray: false, onDay: null, RATE: 1 / 24, ...o }); this.look = ''; this.show(0); },
  stop() { this.on = false; },
  get name() { let n = 'night'; for (const [h, k] of this.HOURS) if (this.h >= h) n = k; return n; },
  get dark() { return this.h < 5.8 || this.h > 17.8; },
  show(secs = 20) { let n = this.name; const wild = Sky.storm > .55 || Story.stormGoal > .55; const wet = Sky.rainy(SEASONS[this.season]) > .5, soft = Sky.showerGoal > .3; if (wild && !this.dark) n = wet ? 'rain' : 'storm'; else if ((this.gray || soft) && (n === 'morning' || n === 'noon' || n === 'golden')) n = 'gray'; const k = n + this.season + (this.dark && (wild || soft)); if (k === this.look) return; this.look = k; Sky.look(this.season, n, secs, this.dark && (wild || soft) ? { cloud: .98, sunPower: .8, fog: .0048 } : {}); windowMat.emissiveIntensity = this.dark ? 1.5 : .06; },
  update(dt) { if (!this.on) return; this.h += dt * this.RATE; if (this.h >= 24) { this.h -= 24; this.day++; if (this.onDay) this.onDay(this.day); } this.show(); },
  words() { const n = this.name; return { night: 'Night', dawn: 'Dawn', morning: 'Morning', noon: 'Midday', golden: 'Afternoon', dusk: 'Dusk' }[n]; },
};

/* What you carry between you. */
const Pack = {
  NAMES: { wood: 'wood', food: 'food', water: 'clean water', dirty: 'river water', raw: 'raw meat', hide: 'hide', cloth: 'cloth', cord: 'cord', scrap: 'scrap metal', tape: 'tape', med: 'medicine' },
  MAX: { wood: 14, food: 12, water: 6, dirty: 6, raw: 8, hide: 9, cloth: 9, cord: 9, scrap: 9, tape: 6, med: 4 },
  EXTRA: { coat: false, dogCoat: false, bags: false, line: false, torch: 0 },      // fur in your coat, a coat for the dog, a pack for the dog, a line to fish with, seconds of torch left
  set(o = {}) { for (const k in this.NAMES) this[k] = 0; Object.assign(this, this.EXTRA, o); },
  copy() { const o = {}; for (const k in this.NAMES) o[k] = this[k]; for (const k of ['coat', 'dogCoat', 'bags', 'line']) o[k] = this[k]; return o; },
  /* How many of something fit. With a pack of his own the dog carries some of it. */
  room(k) { return this.bags ? Math.ceil(this.MAX[k] * 1.5) : this.MAX[k]; },
  /* Add things and say so on screen. */
  get(what, n, quiet) { const was = this[what]; this[what] = Math.max(was, Math.min(this.room(what), was + n)); const got = this[what] - was; if (!quiet) Hud.pop(got ? `+${got} ${this.NAMES[what]}` : `No room for more ${this.NAMES[what]}`); return got; },
  can(cost) { return Object.keys(cost).every(k => this[k] >= cost[k]); }, pay(cost) { for (const k in cost) this[k] -= cost[k]; },
  words(cost) { return Object.keys(cost).map(k => `${cost[k]} ${this.NAMES[k]}`).join(', '); },
};
Pack.set();

const Needs = {
  FRESH: { health: 100, warm: 90, food: 80, water: 86 },
  on: false, man: null, dog: null, withMan: true, withDog: true, wet: 0, air: .3, hunger: .075, thirst: .05, sick: 0, holding: 0, shelter: false, onDown: null, down: false,

  start(o = {}) {
    Object.assign(this, { on: true, air: .3, hunger: .075, thirst: .05, sick: 0, withMan: true, withDog: true, wet: 0, holding: 0, onDown: null, down: false, hot: false }); const { man, dog, pack, ...rest } = o; Object.assign(this, rest);
    if (man) this.man = { ...this.FRESH, ...man }; if (dog) this.dog = { ...this.FRESH, ...dog }; if (pack) Pack.set(pack); if (Man.b) Booth.man(); Hud.needs(true);
  },
  stop() { this.on = false; this.down = false; Hud.needs(false); Man.slow = 1; Dog.drag = 1; if (Man.b) Man.b.cold = 0; Hud.frost(0); },

  covered(x, z) { return !!Build.roomAt(x, z) || Wild.shelters.some(s => far(x, z, s.x, s.z) < 2.6); },
  /* How much of the cold gets to you here: 1 in the open, less behind a wall. */
  draft(x, z) { const R = Build.roomAt(x, z); return R ? R.draft : Wild.shelters.some(s => far(x, z, s.x, s.z) < 2.6) ? .38 : 1; },
  /* How fast someone cools down at this spot. Below zero means they are warming up. */
  chill(x, z) { const heat = FX.heatAt(x, z), river = waterDepth(x, z) > .28 ? .25 + this.air * 1.6 : 0, air = this.air + river + Sky.storm * lerp(.55, .16, Sky.rainy(Sky.now)) + (Sky.now.stars > .5 ? (this.air > .02 ? .16 : .07) : 0); return heat > .1 ? -heat * 7.5 : air * this.draft(x, z); },
  hot: false,      // a summer afternoon: you both get thirsty fast
  word() { const m = this.chill(this.at.x, this.at.z); return m < 0 ? 'Warm by the fire' : this.hot && !Build.room ? 'Hot out' : m < .05 ? 'Warm out' : m < .14 ? 'Mild' : m < .34 ? 'Cold' : m < .62 ? 'Freezing' : 'Deadly cold'; },
  get at() { return Story.who || Man.b; },

  update(dt) {
    if (!this.on) return; const m = Man.b, d = Dog.b, held = G.time - this.holding < .25, ill = this.sick > 0 ? 2.2 : 1, one = (n, c, eat, drink, sick) => {
      if (n.water === undefined) n.water = 80; if (n.health <= 0) return;
      n.warm = clamp(n.warm - c * dt, 0, 100); n.food = clamp(n.food - eat * dt, 0, 100); n.water = clamp(n.water - drink * dt, 0, 100); const bad = (n.warm <= 0 ? .95 : 0) + (n.food <= 0 ? .32 : 0) + (n.water <= 0 ? .55 : 0) + (sick ? .16 : 0);
      n.health = clamp(n.health + (bad ? -bad : n.warm > 30 && n.food > 25 && n.water > 25 ? .22 : 0) * dt, sick ? Math.min(n.health, 12) : 0, 100);      // bad water alone never puts him down
    }; if (this.sick > 0) { this.sick -= dt; if (this.sick <= 0) { this.sick = 0; Hud.pop('Your stomach settled'); } }
    if (this.withMan && m.root.visible) { let c = this.chill(m.x, m.z); if (c > 0) c *= (1 + this.wet * 1.4) * (m.speed > 3 ? .8 : 1) * (Pack.coat ? .62 : 1); if (held) c = Math.min(c, 0) - 1.5; if (Pack.torch > 0 && c > 0) c *= .75; one(this.man, c, this.hunger * ill, this.thirst * ill * (m.speed > 3 ? 1.35 : 1), this.sick > 0); const out = Sky.rain > .15 && !this.covered(m.x, m.z), wade = waterDepth(m.x, m.z); this.wet = clamp(this.wet + dt * (wade > .28 ? .13 : out ? .013 * Sky.rain : c < 0 ? -.05 : Build.room ? -.012 : -.004)); }
    if (this.withDog && d && d.root.visible) { let c = this.chill(d.x, d.z); if (c > 0) c *= .6 * (Pack.dogCoat ? .5 : 1) * (d.speed > 4 ? .8 : 1) * (1 + Dog.soaked); if (held) c = Math.min(c, 0) - 1.5; const D = this.dog, lost = Dog.mode === 'hide' ? { ...D } : null; one(D, c, this.hunger, this.thirst); if (lost) for (const k of ['food', 'water', 'warm']) D[k] = Math.max(D[k], Math.min(lost[k], 25)); }      // on his own he finds enough to get by
    const M = this.man, D = this.dog, who = Game.as === 'dog' ? D : M; Hud.frost(1 - part(4, 34, who.warm));
    m.cold = 1 - part(5, 38, M.warm); Man.slow = lerp(.66, 1, Math.min(part(2, 26, M.warm), part(4, 30, M.health), part(-8, 14, M.water))) * (this.sick > 0 ? .86 : 1); Dog.drag = lerp(.62, 1, Math.min(part(2, 26, D.warm), part(4, 30, D.health), part(-8, 14, D.water)));
    this.show();
    if (!this.down && this.withMan && M.health <= 0) { this.down = true; if (this.onDown) this.onDown('man'); } if (this.withDog && D.health <= 0) { D.health = 1; if (this.onDown && !Dog.weak) this.onDown('dog'); } if (Dog.weak) D.health = Math.max(1, D.health);
  },
  show() { Hud.meters(this.withMan ? this.man : null, this.withDog ? this.dog : null, Dog.mood()); },
  /* A meal. who: man, dog or both. */
  eat(who) {
    const M = this.man, D = this.dog; if (who !== 'dog') { M.food = Math.min(100, M.food + 24); M.health = Math.min(100, M.health + 3); } if (who !== 'man') { D.food = Math.min(100, D.food + 28); D.health = Math.min(100, D.health + 4); Dog.trust = Math.min(100, Dog.trust + 3); Dog.happy = 1; Sound.chew(Dog.x, Dog.z); if (Dog.b && !Dog.load) Emote.play(Dog.b, 'licks'); }
    if (who !== 'dog') Sound.chew(Man.x, Man.z);
  },
  /* A drink. River water does not bother the dog, but it can make the man sick. */
  drink(who, clean = true) {
    if (who !== 'dog') { this.man.water = Math.min(100, this.man.water + 40); Sound.gulp(); if (!clean && Math.random() < .5) { this.sick = Math.max(this.sick, 170); Hud.pop('That water was bad'); } } if (who !== 'man') { this.dog.water = Math.min(100, this.dog.water + 45); Sound.lap(Dog.x, Dog.z); }
  },
  hurt(n, who = 'man') { this[who].health = Math.max(0, this[who].health - n); },
};
Needs.man = { ...Needs.FRESH }; Needs.dog = { ...Needs.FRESH };
