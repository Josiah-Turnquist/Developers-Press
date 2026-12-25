'use strict';
/* The pack page: everything you have, laid out on a tarp. How the two of you are doing, what you can do about it right now,
   and his yellow pad with the things he knows how to make. The game holds still while it is open. */

const Camp = {
  up: false, made: '', ate: '', cooked: 0, boiled: 0, count: {}, want: '', wants: [], was: {},
  /* name, his drawing of it, what it costs, what it is good for, what happens, when it is on the pad */
  MAKE: [
    ['Bandage', 'bandage', { cloth: 1 }, 'For whoever is hurt', () => { const who = !Needs.withDog || Needs.man.health <= Needs.dog.health ? 'man' : 'dog'; Needs[who].health = Math.min(100, Needs[who].health + 40); Man.act(1, 'kneel', 'reach'); Sound.cloth(Man.x, Man.z); }],
    ['Torch', 'torch', { wood: 1, cloth: 1 }, 'Wolves hate it', () => Wild.torchOn()],
    ['Snare', 'snare', { wood: 1, cord: 1 }, 'Rabbits by morning', () => Wild.setSnare(), () => !Build.room],
    ['Tarp shelter', 'tarp', { wood: 4, cloth: 1, cord: 1 }, 'Sleep out of the wind', () => { const p = Story.by(Man.b, 2.4); Wild.addShelter(p.x, p.z, Man.b.yaw + Math.PI); }, () => !Build.room],
    ['Can alarm', 'alarm', { scrap: 1, cord: 1 }, 'Wakes you when something comes', () => { const p = Story.by(Man.b, 1.5); Made.put('alarm', p.x, p.z, Man.b.yaw); Man.act(1.1, 'kneel', 'reach'); Sound.cans(p.x, p.z); }, () => !Build.room],
    ['Rain barrel', 'barrel', { scrap: 2, tape: 1 }, 'Rain is clean water', () => { const p = Story.by(Man.b, 1.3); Made.put('barrel', p.x, p.z, Man.b.yaw); Man.act(1.1, 'bend', 'reach'); Sound.clunk(); }, () => !Build.room],
    ['Fishing line', 'fish', { cord: 1, scrap: 1 }, 'Fish from the bank', () => { Pack.line = true; Man.act(1, '', 'fold'); Sound.click(Man.x, Man.z); Hud.pop('Look for the forked stick by the water'); }, () => !Pack.line],
    ['Pack for {n}', 'dogpack', { cloth: 2, cord: 2 }, '{He} carries some of it', () => { Pack.bags = true; Dog.b.packUp(true); Dog.happy = 1; Sound.cloth(Man.x, Man.z); }, () => !Pack.bags && Needs.withDog && !Dog.pup],
    ['Coat for {n}', 'dogcoat', { hide: 2, cord: 1 }, '{He} stays warmer', () => { Pack.dogCoat = true; Dog.b.dressUp(true); Dog.happy = 1; Sound.cloth(Man.x, Man.z); }, () => !Pack.dogCoat && Needs.withDog && !Dog.pup],
    ['Fur in your coat', 'fur', { hide: 3, cord: 1 }, 'You stay warmer', () => { Pack.coat = true; Sound.cloth(Man.x, Man.z); }, () => !Pack.coat],
  ],

  open() {
    if (this.up || Game.state !== 'play' || Man.frozen || Man.carrying === 'dog' || !Needs.on) return;
    this.up = true; Game.free(true); Game.held = true; $('pause').hidden = true; this.was = {}; Sound.cloth(Man.x, Man.z); this.draw();
  },

  /* One of the two: the picture, and the four things that empty out. They slide from where they were. */
  one(who, key, name, mood) {
    const N = Needs[who], p = pola(Booth.copy(key), name), jars = el('div', 'jars'); if (mood) p.append(el('span', 'mood flag', mood)); p.querySelector('b').style.fontSize = name.length > 8 ? Math.max(.6, 8 / name.length) * 2.1 + 'rem' : '';
    for (const k in Hud.NEED) { const j = Hud.jar(k), v = N[k], from = this.was[who + k] === undefined ? v : this.was[who + k]; j.set(from); if (from !== v) requestAnimationFrame(() => { j.set(v); if (v > from) j.classList.add('up'); }); this.was[who + k] = v; jars.append(j); } return el('div', 'who', p, jars);
  },

  /* What something costs, as little pictures. Red: you do not have that many. */
  price(cost) { const c = el('span', 'cost'); for (const k in cost) { const q = el('span', Pack[k] < cost[k] ? 'short' : '', thing(k, ''), String(cost[k])); q.setAttribute('role', 'img'); q.setAttribute('aria-label', `${cost[k]} ${Pack.NAMES[k]}${Pack[k] < cost[k] ? ', you have ' + Pack[k] : ''}`); c.append(q); } return c; },

  draw() {
    const N = Needs, f = Wild.hearth(2.9), lit = !!(f && f.on), dog = N.withDog && Dog.b.root.visible && gap(Dog.b, Man.b) < 10, now = document.activeElement, before = now && now.dataset ? now.dataset.name : '', on = (k, n = 1) => Pack[k] >= n;
    const when = Clock.on ? `Day ${Clock.day}, ${Clock.words().toLowerCase()}` : '', where = Build.room ? Build.room.name || 'Home' : lit ? 'Campground' : 'What we have';
    Menu.open(where, s => {
      const stat = el('div', 'stat', this.one('man', Booth.man(), 'Me', N.sick > 0 ? 'Sick' : N.wet > .5 ? 'Soaked' : '')), mood = Dog.mood(); if (N.withDog) stat.append(this.one('dog', Booth.dog() + (Hud.FACE[mood] || 'calm'), Game.dogInfo.name === 'the pup' ? 'Pup' : Game.dogInfo.name, dog ? (Hud.TELL.includes(mood) ? mood : '') : 'Not here'));
      const goods = el('div', 'goods'); for (const k in Pack.NAMES) { const g = el('div', 'good' + (Pack[k] ? '' : ' none'), thing(k), Pack[k] ? el('b', '', String(Pack[k])) : '', el('span', 'flag', Pack.NAMES[k])); g.setAttribute('role', 'img'); g.setAttribute('aria-label', `${Pack[k]} ${Pack.NAMES[k]}`); if (Pack[k] >= Pack.room(k)) { g.classList.add('full'); g.title = 'No room for more'; } goods.append(g); }
      const doit = el('div', 'doit'), make = el('div', 'strips');
      const row = (into, text, icon, small, cost, ok, fn, stay) => { const b = strip({ text: Hud.names(text), icon, small: small && Hud.names(small), end: cost ? this.price(cost) : '', cls: this.wants.includes(text) ? 'want' : '', fn: () => { this.count[text] = (this.count[text] || 0) + 1; fn(); if (stay) this.draw(); else this.close(); } }); b.disabled = !ok; b.dataset.name = text; into.append(b); };

      if (dog && on('food')) row(doit, 'Split a meal', 'half', '', { food: 2 }, on('food', 2), () => { Pack.food -= 2; N.eat('both'); this.ate = 'both'; }, true);
      row(doit, dog ? 'Eat alone' : 'Eat', 'food', '', { food: 1 }, on('food'), () => { Pack.food--; N.eat('man'); this.ate = 'man'; }, true);
      if (dog) row(doit, 'Feed {n}', 'bone', Pack.raw ? '{He} does not mind it raw' : '', Pack.raw ? { raw: 1 } : { food: 1 }, Pack.food + Pack.raw >= 1, () => { if (Pack.raw) Pack.raw--; else Pack.food--; N.eat('dog'); this.ate = 'dog'; }, true);
      if (on('water') || !on('dirty')) row(doit, 'Drink', 'drink', '', { water: 1 }, on('water'), () => { Pack.water--; N.drink('man'); }, true); else row(doit, 'Drink river water', 'drink', 'It might make you sick', { dirty: 1 }, true, () => { Pack.dirty--; N.drink('man', false); }, true);
      if (dog && (on('dirty') || on('water')) && N.dog.water < 88) row(doit, 'Water for {n}', 'dog', on('dirty') ? '{He} does not mind the river' : '', on('dirty') ? { dirty: 1 } : { water: 1 }, true, () => { Pack[on('dirty') ? 'dirty' : 'water']--; N.drink('dog'); }, true);
      if (on('med')) row(doit, 'Take medicine', 'medicine', N.sick > 0 ? 'For your stomach' : N.dog.health < N.man.health && dog ? 'For {n}' : 'For you', { med: 1 }, N.sick > 0 || Math.min(N.man.health, dog ? N.dog.health : 100) < 92, () => { const who = N.sick > 0 || !dog || N.man.health <= N.dog.health ? 'man' : 'dog'; Pack.med--; N.sick = who === 'man' ? 0 : N.sick; N[who].health = Math.min(100, N[who].health + 45); Sound.gulp(); }, true);
      if (lit) { const snow = U.uSnow.value > .4, n = Math.min(3, Pack.room('water') - Pack.water, Pack.dirty || (snow ? 3 : 0)); row(doit, 'Boil water', 'boil', !Pack.dirty && !snow ? 'You need river water' : n < 1 ? 'Every bottle is full' : Pack.dirty ? 'Makes it safe to drink' : 'Melt some snow', Pack.dirty && n > 0 ? { dirty: n } : null, n > 0, () => { if (Pack.dirty) Pack.dirty -= n; Pack.water += n; this.boiled += n; Sound.sizzle(f.x, f.z); }, true); }
      if (lit) row(doit, 'Cook the meat', 'cook', Pack.raw ? '' : 'Nothing to cook', Pack.raw ? { raw: Pack.raw } : null, Pack.raw > 0, () => { const n = Pack.raw; Pack.food = Math.max(Pack.food, Math.min(Pack.room('food'), Pack.food + n)); Pack.raw = 0; Sound.sizzle(f.x, f.z); this.cooked += n; }, true);
      if (f && !f.free) row(doit, lit ? 'Put wood on the fire' : 'Light the fire', 'warm', lit ? `It will burn ${Math.max(1, Math.round(f.fuel))} more ${Math.round(f.fuel) < 2 ? 'hour' : 'hours'}` : '', { wood: lit ? 1 : 2 }, on('wood', lit ? 1 : 2) && f.fuel < 13.2, () => { if (!lit) { Pack.wood--; Sound.strike(f.x, f.z); } Wild.feed(f); }, true);
      if (!f && !Build.room) row(doit, 'Make a fire here', 'warm', '', { wood: 3 }, on('wood', 3), () => Wild.light());
      if (Clock.on && Wild.sleepy) { const late = Clock.h > 16.8 || Clock.h < 5, need = f ? Wild.nightWood(f) : 9; row(doit, 'Sleep until morning', 'sleep', !late ? 'It is too early' : !f && !N.covered(Man.x, Man.z) ? 'You need a fire or a shelter' : need > 0 ? `The fire needs ${need} more wood to last the night` : 'The fire will last the night', null, Wild.canSleep(), () => Story.side(Wild.sleep())); }
      if (Scav.papers.length) row(doit, 'What people wrote', 'note', '', null, true, () => { this.close(); Scav.album(() => this.open()); });
      const book = el('div', 'book paper'), fix = el('div', 'strips'), work = Bus.inside ? Object.keys(Bus.WORK).filter(k => !Bus.fixed[k]) : []; for (const k of work) { const [name, pic, cost, small] = Bus.WORK[k]; row(fix, name, pic, small, cost, Pack.can(cost), () => { Pack.pay(cost); this.made = name; Bus.fix(k); Hud.pop(`${name}: done`); }); } if (work.length) book.append(el('h3', '', 'What the bus needs'), fix);
      for (const [name, pic, cost, small, fn, when_] of this.MAKE) if (!when_ || when_()) row(make, name, pic, small, cost, Pack.can(cost), () => { Pack.pay(cost); fn(); this.made = name; Hud.pop(`${name}: done`); });
      s.append(el('div', 'lay', el('div', 'left', el('div', 'top', stat, goods), doit), book)); book.append(el('h3', '', 'Things I can make'), make); book.classList.toggle('many', make.children.length + fix.children.length > 9);
    }, () => this.close(), { on: 'tarp', dark: lit || !!Build.room, aside: when, cls: 'camp', focus: false });
    const L = [...$('over').querySelectorAll('button:not(:disabled)')], best = L.find(b => this.wants.includes(b.dataset.name)) || L.find(b => b.dataset.name === before && before !== 'Back') || L.find(b => b.dataset.name !== 'Back') || L[0]; best.focus({ preventScroll: true });
  },
  close(quick) { if (!this.up) return; this.up = false; Menu.backTo = null; $('over').hidden = true; $('over').textContent = ''; Game.held = false; if (!quick || Game.state === 'play') { Game.free(false); $('pause').hidden = false; } },
};
