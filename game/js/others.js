'use strict';
/* The other people who are still around: the men who hold the highway bridge, the woman who fills the box at the gas station,
   and her voice on the radio in the bus. You never have to like any of them. */

/* ---- the Toll. Three men, one pole across the road. Pay and they let you through for a day. Sneak past and they come after you. ---- */
const Toll = {
  on: false, here: false, till: -1, price: 3, mad: -1, met: 0, over: false, stole: 0, shouted: 0, seenT: 0,
  /* Told once, when they first see you. After that they keep it short. */
  AGAIN: ["'You know the price.'", "'Back again. Same price.'", "'Food first.'", "'We are open.'"],
  PAID: ["'Go on, then. Watch the hole in the deck.'", "'Good for a day. After that we never met you.'", "'Nice dog. He for sale?'", "'Go on. Tell Gary to wake up.'"],
  get now() { return Clock.day * 24 + Clock.h; }, get open() { return this.on && this.now < this.till; },
  /* Which side of the pole somebody is on: 1 is south, -1 is north, 0 is nowhere near it. */
  side: p => { const g = Road.GATE; return Math.abs(p.x - g.x) < 7 && Math.abs(p.z - g.z) < 60 ? (p.z > g.z ? 1 : -1) : 0; },

  start(o) {
    Object.assign(this, { on: true, here: false, till: -1, price: 3, mad: -1, met: 0, over: false, stole: 0, shouted: 0, seenT: 0, ...o }); Road.lift(this.open, true); const g = Road.GATE, near = r => { const m = Man.b; return Math.abs(m.z - g.z) < r && Math.abs(m.x - g.x) < 5.2; }, calm = () => !Thieves.all.some(t => t.state === 'chase' || t.state === 'aim');
    const awake = () => this.here && Thieves.all.some(t => !t.nap && gap(t.b, Man.b) < 15);
    Acts.add({ who: 'man', r: 99, rank: 1, at: () => Man.b, on: () => this.on && !this.open && near(6.5) && awake() && calm() && this.mad !== Clock.day && Man.b.speed < 3, label: () => (Pack.food >= this.price ? `Hold to pay ${this.price} food` : `They want ${this.price} food. You have ${Pack.food}`), hold: () => (Pack.food >= this.price ? .9 : 0), during: () => { Man.busy = .12; Man.pose('', 'reach'); }, fn: () => { if (Pack.food >= this.price) this.pay(); else Hud.pop('Not enough food'); }, place: () => ({ x: g.x, z: g.z, y: g.y, up: 1.35 }) });
    Acts.add({ who: 'man', r: 99, rank: 2, at: () => Man.b, on: () => this.on && !this.open && near(1.5) && (!awake() || this.mad === Clock.day || this.over) && !this.hopping && Man.carrying !== 'dog', label: 'Hold to climb over', hold: 1.5, during: dt => { Man.busy = .12; Man.pose('bend', 'reach'); Man.face(Man.x, Man.z < g.z ? Man.z + 3 : Man.z - 3, dt, 9); }, fn: () => Story.side(this.climb()), place: () => ({ x: clamp(Man.x, g.x - 3.4, g.x + 3.4), z: g.z, y: g.y, up: 1.15 }) });
    Acts.add({ who: 'dog', r: 1.5, rank: 3, at: Road.COOLER, on: () => this.here && this.stole !== Clock.day, label: 'Steal their lunch', hold: .8, during: () => { Dog.pose_ = 'sniff'; Wild.lapped = G.time; }, fn: () => { Dog.pose_ = ''; this.stole = Clock.day; Sound.clunk(); Dog.happy = 1; Pack.get('food', 2, true); Hud.pop('{n} got their lunch. +2 food'); Sound.good(); if (this.met && !this.laughed) { this.laughed = true; Story.note("'Did that dog just open the cooler?'", 1); } }, up: .7 });
  },
  stop() { this.on = this.here = this.hopping = false; Road.lift(false, true); },
  copy() { return { till: this.till, price: this.price, mad: this.mad, met: this.met, stole: this.stole, laughed: this.laughed }; },

  /* They only sit there while somebody is close enough to see them. */
  come() {
    const night = Clock.dark, at = (z, q) => { const p = Road.at(z, q); return [p.x, p.z]; }, [cx, cz] = at(16.4, 3.4), [ax, az] = at(20.6, -1.7); this.here = true; this.shouted = 0; this.seenT = 0;
    const g = this.gary = Thieves.add('thief1', { x: cx, z: cz, yaw: .2, state: 'sit', range: night ? 12 : 25, seat: .43 }); g.nap = night;
    if (night) { const [bx, bz] = at(27, .6); Thieves.add('thief2', { x: bx, z: bz, lamp: true, range: 19, walk: 1.05, route: [[bx, bz, 6, Math.PI], [...at(29.2, .4), .1], [...at(41, -2.4), .1], [...at(52, 1.6), 8, 0], [...at(41, -2.4), .1], [...at(29.2, .4), .1]] }); }
    else { Thieves.add('thief2', { x: ax, z: az, yaw: Math.PI, range: 32, walk: 1.0, route: [[ax, az, 11, Math.PI], [...at(21.4, 1.0), 9, 0]] }); if (Clock.day > 9) { const [x, z] = at(28.4, -.6); Thieves.add('thief3', { x, z, yaw: 0, state: 'idle', range: 28 }); } }
    Thieves.ease = 2.3; Thieves.keep = 9; Thieves.canLose = true; Thieves.rob = () => this.fine(); Wild.armed(); this.guard(); if (!Dog.ears.includes(this.ear)) Dog.ears.push(this.ear);
  },
  ear: (x, z) => { if (Toll.here && (Toll.over || Toll.mad === Clock.day || Clock.dark)) Thieves.hear(x, z); },
  /* Do they shoot at sight? Only when you owe them. */
  guard() {
    const angry = this.mad === Clock.day || this.over; Thieves.watch = angry && !this.open;
    Thieves.onSpot = angry ? () => { if (this.mad !== Clock.day) { this.mad = Clock.day; this.price = Math.min(7, this.price + 2); Story.say_("'Hey! HEY! That is not how this works!'"); } this.over = false; Thieves.wake(); } : null;
  },
  leave() { this.here = false; if (Thieves.all.length) Thieves.clear(); Dog.ears = Dog.ears.filter(f => f !== this.ear); },
  pay() {
    Pack.pay({ food: this.price }); this.till = this.now + 24; this.over = false; this.price = Math.max(3, this.price - 1); Man.stop(); Sound.cans(Road.GATE.x, Road.GATE.z); this.guard(); Road.lift(true); Sound.creak(Road.GATE.x, Road.GATE.z); Story.say_(this.PAID[(this.paidN = (this.paidN || 0) + 1) % this.PAID.length]); if (this.onPay) this.onPay();
  },
  /* They caught him on the wrong side of the pole. He pays, and then some, and after that they lose interest. */
  fine() {
    const n = Math.min(Pack.food, this.price + 1); Pack.food -= n; this.till = this.now + 24; this.over = false; this.mad = -1; this.guard(); Thieves.settle(); Sound.cloth(Man.x, Man.z); Cam.kick = .6; if (n) Hud.pop(`They took ${n} food`);
    Story.say_(n ? "'There. That is what it costs to climb. Now you are a customer.'" : "'He has got nothing. Look at him. Let him go.'");
  },
  /* Over the pole he goes. The dog fits under it. */
  *climb() {
    const g = Road.GATE, m = Man.b, to = m.z < g.z ? g.z + 1.25 : g.z - 1.25, z0 = m.z; this.hopping = true; Man.frozen = true; Man.stop(); Road.gate.on = false; Man.hop = 4.3; m.air = .01; Sound.cloth(m.x, m.z); let t = 0;
    yield dt => { t += dt; const u = part(0, .62, t); m.z = lerp(z0, to, u); m.speed = 1.2; return t > .66; }; Road.gate.on = !this.open; Man.frozen = false; this.hopping = false; Sound.creak(g.x, g.z); this.over = true; this.guard();
  },
  update() {
    if (!this.on) return; const g = Road.GATE, w = Story.who, d = far(w.x, w.z, g.x, 18), hot = Thieves.all.some(t => t.state === 'chase' || t.state === 'aim'); if (this.wasOpen !== this.open) { this.wasOpen = this.open; Road.lift(this.open); }
    if (!this.here) { if (d < 108 && !Thieves.all.length && !Wild.busy && !Wolves.on) this.come(); return; }
    if (!Thieves.all.length || (d > 142 && !hot)) { this.leave(); return; }
    if (this.over && (d > 62 || this.open)) { this.over = false; this.guard(); if (!this.open && this.mad !== Clock.day) Story.note('Nobody saw a thing.', .4); }
    // the first time they see you they tell you what it costs
    if (!hot && !this.open && this.mad !== Clock.day && !this.over && Game.as === 'man' && !this.shouted) { const m = Man.b, s = d < 40 && Thieves.all.some(t => !t.nap && t.sees(m.x, Man.headY() - .3, m.z, Man.showing(), 40)); this.seenT = s ? this.seenT + .1 : 0; if (this.seenT > .5) { this.shouted = 1; Hud.hear(g.x, g.z); Story.say_(this.met ? (this.price > 3 ? `'You again. It is ${this.price} for you now.'` : this.AGAIN[this.met % this.AGAIN.length]) : "'That is close enough. Three food to cross. Good for a day.'"); if (!this.met) Story.note('They had a chair and an umbrella. They were very proud of the umbrella.', .5); this.met++; } }
  },
};

/* ---- the box at the gas station. Somebody called R keeps it going. Take one, leave one. ---- */
const Swap = {
  day: 0, took: [], kind: 0, notes: 0, gifts: 0, gift: 0,
  /* What you give, and what you get for it. */
  OFFERS: [[{ scrap: 2 }, { tape: 1 }], [{ food: 2 }, { med: 1 }], [{ hide: 1 }, { cloth: 2 }], [{ cloth: 1 }, { cord: 2 }], [{ scrap: 3 }, { food: 2 }], [{ cord: 2 }, { cloth: 1 }], [{ tape: 1 }, { food: 2 }], [{ hide: 2 }, { med: 1 }], [{ raw: 2 }, { cloth: 1 }], [{ water: 2 }, { tape: 1 }]],
  NOTES: [
    'The lid still works, and so do you.\n\nTake what you need. Leave what you can. I come by when my knees let me.\n\nR.',
    'Somebody was here. Somebody with a dog.\n\nGood. I was starting to think I was writing to the raccoons.\n\nR.',
    'The men on the bridge want three food now. Last month it was one.\n\nAt night it is Gary in the chair. Gary sleeps.\n\nYou did not hear that from me.\n\nR.',
    'What is the dog\'s name? Write it on the lid.\n\nI am tired of calling {him} The Dog.\n\nR.',
    '{n}. That is a good name.\n\nI had one like {him} once. He ate a couch.\n\nR.',
    'If you ever get a radio going, I am on it. Mostly I talk to nobody.\n\nIt would be nice if it was somebody.\n\nR.',
    'I saw your smoke. I did not come over. I hope that is all right.\n\nSome of us are out of practice.\n\nR.',
    'Do not use the tape on something stupid. It is the good kind, and nobody is making more.\n\nYes, I used some on my glasses.\n\nR.',
    'There is a sunny spot behind the pumps around four. If you see an old woman asleep in it, let her.\n\nR.',
    'I do not have any news. I just like knowing you will open this.\n\nR.',
  ],
  /* What she leaves for people who leave things: how much you left, what you get, and what the paper says. */
  GIFTS: [
    [2, () => { Pack.get('med', 1, true); Pack.get('tape', 1, true); return '+1 medicine, +1 tape'; }, 'You left food. Nobody leaves food.\n\nThere is something under the lid for you. Do not argue, I will not be here.\n\nR.'],
    [5, () => { if (Pack.dogCoat) { Pack.get('hide', 2, true); return '+2 hide'; } Pack.dogCoat = true; Dog.b.dressUp(true); Dog.happy = 1; return 'A coat for {n}'; }, 'This was my good coat. I cut it down.\n\nIt will fit {n} better than it fits me.\n\nR.'],
    [8, () => { Needs.man.food = Needs.man.water = Needs.dog.food = Needs.dog.water = 100; Dog.happy = 1; return 'A root beer. Warm, and a year old. We split it'; }, 'I was saving this for a special day.\n\nThen I thought: what day would that be?\n\nR.'],
  ],

  start(o) { Object.assign(this, { day: 0, took: [], kind: 0, notes: 0, gifts: 0, gift: 0, ...o }); Acts.add({ who: 'man', at: Road.BOX, r: 1.5, rank: 1, on: () => !Wild.busy && Needs.on && Man.b.speed < 3, label: 'Open the box', up: 1.05, fn: () => this.open() }); },
  copy() { return { day: this.day, took: this.took.slice(), kind: this.kind, notes: this.notes, gifts: this.gifts, gift: this.gift }; },
  today() { const r = makeRandom(Scav.seed * 53 + Clock.day * 17 + 3), L = this.OFFERS.slice(), out = []; r(); while (out.length < 3) out.push(L.splice(Math.floor(r() * L.length), 1)[0]); return out; },
  /* A new day: other things in the box, and the next piece of paper. */
  fresh() { if (this.day === Clock.day) return; this.day = Clock.day; this.took = []; const g = this.GIFTS[this.gifts]; this.gift = g && this.kind >= g[0] ? 1 : 0; if (!this.gift) this.notes = Math.min(this.NOTES.length, this.notes + 1); },
  open() { this.fresh(); Man.act(.6, 'bend', 'reach'); Sound.creak(Road.BOX.x, Road.BOX.z); Game.free(true); Game.held = true; $('pause').hidden = true; this.draw(); if (this.onOpen) this.onOpen(); },
  draw() {
    const gift = this.gift === 1 && this.GIFTS[this.gifts], words = this.gift ? this.GIFTS[this.gifts - (this.gift === 2 ? 1 : 0)][2] : this.NOTES[Math.max(0, this.notes - 1)], shut = () => { Menu.backTo = null; $('over').hidden = true; $('over').textContent = ''; Game.held = false; Game.free(false); $('pause').hidden = false; Sound.clunk(); };
    Menu.open('Take one, leave one', s => {
      const L = el('div', 'strips'), again = () => { this.draw(); };
      if (gift) L.append(strip({ text: 'Take what she left for us', icon: 'box', main: true, fn: () => { const t = gift[1](); this.gift = 2; this.gifts++; Hud.pop(t); Sound.good(); again(); } }));
      this.today().forEach(([give, get], i) => { const k = Object.keys(get)[0], gone = this.took.includes(i), b = strip({ text: gone ? 'Gone' : `${get[k]} ${Pack.NAMES[k]}`, face: thing(k), end: gone ? '' : el('span', 'for', 'for', Camp.price(give)), fn: () => { if (Pack[k] >= Pack.room(k)) { Hud.pop(`No room for more ${Pack.NAMES[k]}`); return; } Pack.pay(give); Pack.get(k, get[k], true); this.took.push(i); Sound.cloth(Man.x, Man.z); again(); } }); b.disabled = gone || !Pack.can(give); L.append(b); });
      const left = strip({ text: 'Leave 1 food', small: 'For whoever comes next', icon: 'food', cls: 'leave', fn: () => { Pack.food--; this.kind++; Sound.good(); Dog.trust = Math.min(100, Dog.trust + 1); again(); } }); left.disabled = Pack.food < 1; L.append(left);
      const have = el('div', 'goods small'); for (const k in Pack.NAMES) if (Pack[k]) have.append(el('div', 'good', thing(k), el('b', '', String(Pack[k])), el('span', 'flag', Pack.NAMES[k]))); s.append(el('div', 'swap', Hud.paper('note', words), el('div', 'col', L, have.children.length ? have : '')));
    }, shut, { on: 'icebox', aside: 'The ice box by the gas station', cls: 'box', focus: false }); const f = $('over').querySelector('.strips button:not(:disabled)') || $('over').querySelector('.nav'); f.focus({ preventScroll: true });
  },
};

/* ---- the radio in the bus. Once a day she talks, and she always ends with the weather. ---- */
const Radio = {
  heard: 0, n: 0, playing: false,
  TALKS: [
    ['This is Ruth, at the dam. If anybody can hear this, you do not have to answer.', 'I would not know how to hear you anyway.'],
    ['One of the turbines still turns. It makes enough for this radio and one light bulb.', 'I leave the bulb on at night.'],
    ['Somebody asked me once what happened. I told her what I tell everybody.', 'It was a Tuesday.'],
    ['Here is something useful. If your water looks clean, boil it. If it looks dirty, boil it longer.', 'That is the whole show.'],
    ['I get down to the gas station when my knees let me. There is a box by the door.', 'Take something. Leave something. It is not complicated.'],
    ['The men on the bridge call themselves the Toll. I knew one of them when he was eight.', 'He could not sit still then either. That is Gary.'],
    ['I drove a school bus for thirty one years. Number fourteen.', 'She is still out there on the highway, where I left her.'],
    ['The last day, there were twenty three kids on it. I walked every one of them home.', 'It took until dark. I still know all the stops.'],
    ['If somebody is living in that bus: good.', 'The heater never worked. Kick the door on the left side, low.'],
    ['I counted today. I have talked on this thing for more than four hundred days.', 'This is the first week I brushed my hair for it.'],
    ['Do you know what I miss?', 'Being annoyed by somebody.'],
    ['There was a light out that way last night. I am not going to say where.', 'You know where.'],
    ['I could walk out there and say this to your face. Maybe I will, when it is warmer.', 'I am glad you are there. Both of you. I heard {him} bark once, when the wind was right.'],
    ['That is about everything I know.', 'From here on it is mostly weather.'],
  ],
  SHORT: [['Still here.', 'Still talking.'], ['No news today. That is good news.'], ['The bulb is on.'], ['I made soup. That is the news.'], ['I think the raccoons have a leader now.']],
  at() { return Bus.at(-.40, -1.95); },
  start(o) { Object.assign(this, { heard: 0, n: 0, playing: false, ...o }); Acts.add({ who: 'man', r: .95, rank: 2, at: () => this.at(), on: () => Bus.inside && !!Bus.fixed.radio && Clock.on && this.heard !== Clock.day && !Wild.busy && !this.playing, label: 'Listen to the radio', place: () => { const p = Bus.at(-.84, -1.85, .8); return { x: p.x, z: p.z, y: p.y, up: .85 }; }, fn: () => this.listen() }); },
  copy() { return { heard: this.heard, n: this.n }; },
  /* Her words, one line after another. They stop when he walks away. */
  listen() {
    const t = this.n < this.TALKS.length ? this.TALKS[this.n] : this.SHORT[(this.n - this.TALKS.length) % this.SHORT.length], w = Survive.on ? Survive.forecast(Clock.day) : []; this.heard = Clock.day; this.n++; this.playing = true; Sound.radio = true; Sound.static_(); Man.fixed = ['kneel', 'easy']; const p = Bus.at(-.84, -1.95); Man.b.lookAt = new V3(p.x, Bus.Y + 1.5, p.z); Man.b.yaw = headingTo(Man.x, Man.z, p.x, p.z);
    Story.chat = []; const L = [...t, ...w, 'This is Ruth, at the dam. Somebody is always up.']; if (this.n > 1 && t.length) L[0] = 'Ruth here. ' + L[0]; L.forEach((s, i) => Story.note(`'${s}'`, i ? .35 : 1.2)); if (Dog.b && gap(Dog.b, Man.b) < 7) Dog.b.tiltGoal = .32; if (this.onHear) this.onHear(this.n);
  },
  update() { if (!this.playing) return; const done = !Story.chat.length && Hud.talkFor <= .05; if (done || !Bus.inside || !Man.fixed) { this.stop(); if (!done) { Story.chat = []; Hud.hush(); Sound.click(Man.x, Man.z); } } },
  stop() { if (!this.playing) return; this.playing = false; Sound.radio = false; if (Man.fixed) { Man.fixed = null; Man.pose(); } if (Man.b) Man.b.lookAt = null; if (Dog.b) Dog.b.tiltGoal = 0; },
};

/* All of them together. */
const Others = {
  start(o = {}) { Toll.start(o.toll); Swap.start(o.swap); Radio.start(o.radio); }, stop() { Toll.stop(); Radio.stop(); Radio.playing = Sound.radio = false; Toll.onPay = Swap.onOpen = Radio.onHear = null; },
  copy: () => ({ toll: Toll.copy(), swap: Swap.copy(), radio: Radio.copy() }), t: 0,
  update(dt) { Radio.update(); this.t -= dt; if (this.t < 0) { this.t = .1; Toll.update(); } },
};
