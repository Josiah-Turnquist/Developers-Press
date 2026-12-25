'use strict';
/* Staying alive. Health, warmth and food for the two of you, one shared pack, and the clock.
   Nobody dies here. When things go wrong, the other one has to pull you through. */

const Clock = {
  on: false, day: 1, h: 8, season: 'winter', RATE: 1 / 24, look: '', onDay: null, gray: false,      // one hour takes 24 seconds
  HOURS: [[0, 'night'], [5.6, 'dawn'], [7.4, 'morning'], [11, 'noon'], [14.8, 'golden'], [16.6, 'dusk'], [18, 'night']],
  start(o = {}) { Object.assign(this, { on: true, day: 1, h: 8, season: 'winter', gray: false, onDay: null, ...o }); this.look = ''; this.show(0); },
  stop() { this.on = false; },
  get name() { let n = 'night'; for (const [h, k] of this.HOURS) if (this.h >= h) n = k; return n; },
  get dark() { return this.h < 5.8 || this.h > 17.8; },
  show(secs = 20) { let n = this.name; const wild = Sky.storm > .55 || Story.stormGoal > .55; if (wild && !this.dark) n = 'storm'; else if (this.gray && (n === 'morning' || n === 'noon' || n === 'golden')) n = 'gray'; const k = n + this.season; if (k === this.look) return; this.look = k; Sky.look(this.season, n, secs); windowMat.emissiveIntensity = this.dark ? 1.5 : .06; },
  update(dt) { if (!this.on) return; this.h += dt * this.RATE; if (this.h >= 24) { this.h -= 24; this.day++; if (this.onDay) this.onDay(this.day); } this.show(); },
  words() { const n = this.name; return { night: 'Night', dawn: 'Dawn', morning: 'Morning', noon: 'Midday', golden: 'Afternoon', dusk: 'Dusk' }[n]; },
};

/* What you carry between you. */
const Pack = {
  wood: 0, food: 0, raw: 0, hide: 0, cord: 0, coat: false, dogCoat: false, torch: 0,
  NAMES: { wood: 'wood', food: 'food', raw: 'raw meat', hide: 'hide', cord: 'cord' }, MAX: { wood: 14, food: 12, raw: 8, hide: 9, cord: 9 },
  set(o = {}) { Object.assign(this, { wood: 0, food: 0, raw: 0, hide: 0, cord: 0, coat: false, dogCoat: false, torch: 0 }, o); },
  copy() { const { wood, food, raw, hide, cord, coat, dogCoat } = this; return { wood, food, raw, hide, cord, coat, dogCoat }; },
  /* Add things and say so on screen. */
  get(what, n, quiet) { const was = this[what]; this[what] = Math.min(this.MAX[what], was + n); const got = this[what] - was; if (!quiet) Hud.pop(got ? `+${got} ${this.NAMES[what]}` : `No room for more ${this.NAMES[what]}`); return got; },
  can(cost) { return Object.keys(cost).every(k => this[k] >= cost[k]); }, pay(cost) { for (const k in cost) this[k] -= cost[k]; },
  words(cost) { return Object.keys(cost).map(k => `${cost[k]} ${this.NAMES[k]}`).join(', '); },
};

const Needs = {
  on: false, man: { health: 100, warm: 90, food: 80 }, dog: { health: 100, warm: 90, food: 80 }, withMan: true, withDog: true, wet: 0, air: .3, hunger: .075, holding: 0, shelter: false, onDown: null, down: false,

  start(o = {}) {
    Object.assign(this, { on: true, air: .3, hunger: .075, withMan: true, withDog: true, wet: 0, holding: 0, onDown: null, down: false }); const { man, dog, pack, ...rest } = o; Object.assign(this, rest);
    if (man) this.man = { health: 100, warm: 90, food: 80, ...man }; if (dog) this.dog = { health: 100, warm: 90, food: 80, ...dog }; if (pack) Pack.set(pack); if (this.withDog && Dog.b) Booth.dog(); if (Man.b) Booth.man(); Hud.needs(true);
  },
  stop() { this.on = false; this.down = false; Hud.needs(false); Man.slow = 1; Dog.drag = 1; if (Man.b) Man.b.cold = 0; Hud.frost(0); },

  covered(x, z) { const C = Build.den; if (Math.abs(x - C.x) < C.w && Math.abs(z - C.z) < C.d) return true; for (const s of Wild.shelters) if (far(x, z, s.x, s.z) < 2.6) return true; return false; },
  /* How fast someone cools down at this spot. Below zero means they are warming up. */
  chill(x, z) { const heat = FX.heatAt(x, z), air = this.air + Sky.storm * .55 + (Sky.now.stars > .5 ? .16 : 0); return heat > .1 ? -heat * 7.5 : air * (this.covered(x, z) ? .3 : 1); },
  word() { const m = this.chill(this.at.x, this.at.z); return m < 0 ? 'Warm by the fire' : m < .14 ? 'Mild' : m < .34 ? 'Cold' : m < .62 ? 'Freezing' : 'Deadly cold'; },
  get at() { return Story.who || Man.b; },

  update(dt) {
    if (!this.on) return; const m = Man.b, d = Dog.b, held = G.time - this.holding < .25, one = (n, c, eat) => {
      if (n.health <= 0) return;
      n.warm = clamp(n.warm - c * dt, 0, 100); n.food = clamp(n.food - eat * dt, 0, 100); const bad = (n.warm <= 0 ? .95 : 0) + (n.food <= 0 ? .32 : 0);
      n.health = clamp(n.health + (bad ? -bad : n.warm > 30 && n.food > 25 ? .22 : 0) * dt, 0, 100);
    };
    if (this.withMan && m.root.visible) { let c = this.chill(m.x, m.z); if (c > 0) c *= (1 + this.wet * 1.4) * (m.speed > 3 ? .8 : 1) * (Pack.coat ? .62 : 1); if (held) c = Math.min(c, 0) - 1.5; if (Pack.torch > 0 && c > 0) c *= .75; one(this.man, c, this.hunger); this.wet = Math.max(0, this.wet - dt * (c < 0 ? .05 : .003)); }
    if (this.withDog && d && d.root.visible) { let c = this.chill(d.x, d.z); if (c > 0) c *= .6 * (Pack.dogCoat ? .5 : 1) * (d.speed > 4 ? .8 : 1); if (held) c = Math.min(c, 0) - 1.5; one(this.dog, c, this.hunger); }
    const M = this.man, D = this.dog, who = Game.as === 'dog' ? D : M; Hud.frost(1 - part(4, 34, who.warm));
    m.cold = 1 - part(5, 38, M.warm); Man.slow = lerp(.66, 1, Math.min(part(2, 26, M.warm), part(4, 30, M.health))); Dog.drag = lerp(.62, 1, Math.min(part(2, 26, D.warm), part(4, 30, D.health)));
    this.show();
    if (!this.down && this.withMan && M.health <= 0) { this.down = true; if (this.onDown) this.onDown('man'); } if (this.withDog && D.health <= 0) { D.health = 1; if (this.onDown && !Dog.weak) this.onDown('dog'); } if (Dog.weak) D.health = Math.max(1, D.health);
  },
  show() { Hud.meters(this.withMan ? this.man : null, this.withDog ? this.dog : null, Dog.mood()); },
  /* A mouthful. who: man, dog or both. */
  eat(who) {
    const M = this.man, D = this.dog; if (who !== 'dog') { M.food = Math.min(100, M.food + 24); M.health = Math.min(100, M.health + 3); } if (who !== 'man') { D.food = Math.min(100, D.food + 28); D.health = Math.min(100, D.health + 4); Dog.trust = Math.min(100, Dog.trust + 3); Dog.happy = 1; Sound.chew(Dog.x, Dog.z); }
    if (who !== 'dog') Sound.chew(Man.x, Man.z);
  },
  hurt(n, who = 'man') { this[who].health = Math.max(0, this[who].health - n); },
};
