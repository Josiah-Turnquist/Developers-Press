'use strict';
/* The camp page: how the two of you are doing, what is in the pack, and what you can do about it.
   Eat, cook, keep the fire going, sleep, and make things. The game holds still while it is open. */

const Camp = {
  up: false, made: '', ate: '', cooked: 0, count: {}, want: '', wants: [], was: {},
  /* name, its picture, what it costs, what it does, what happens, when it is on the list */
  MAKE: [
    ['Bandage', 'bandage', { hide: 1 }, 'Heals whoever is worse off', () => { const who = !Needs.withDog || Needs.man.health <= Needs.dog.health ? 'man' : 'dog'; Needs[who].health = Math.min(100, Needs[who].health + 40); Man.act(1, 'kneel', 'reach'); Sound.cloth(Man.x, Man.z); }],
    ['Torch', 'torch', { wood: 1, cord: 1 }, 'Light, and wolves hate it', () => Wild.torchOn()],
    ['Snare', 'snare', { wood: 1, cord: 1 }, 'Catches rabbits while you sleep', () => Wild.setSnare(), () => !Build.den.inside],
    ['Lean-to', 'leanto', { wood: 6, cord: 1 }, 'Keeps the wind off. Sleep in it', () => { const p = Story.by(Man.b, 2.4); Wild.addShelter(p.x, p.z, Man.b.yaw + Math.PI); }, () => !Build.den.inside],
    ['Coat for {n}', 'dogcoat', { hide: 2, cord: 1 }, '{He} stays warm twice as long', () => { Pack.dogCoat = true; Dog.b.dressUp(true); Dog.happy = 1; Sound.cloth(Man.x, Man.z); }, () => !Pack.dogCoat && Needs.withDog && !Dog.pup],
    ['Fur in your coat', 'fur', { hide: 3, cord: 1 }, 'You stay warm longer', () => { Pack.coat = true; Sound.cloth(Man.x, Man.z); }, () => !Pack.coat],
  ],

  open() {
    if (this.up || Game.state !== 'play' || Man.frozen || Man.carrying === 'dog' || !Needs.on) return;
    this.up = true; Game.free(true); Game.held = true; $('pause').hidden = true; this.was = {}; this.draw();
  },

  /* The three meters of one of the two. They slide from where they were. */
  one(who, name, mood, face) {
    const N = Needs[who], g = el('div', '', el('div', 'name', name, mood ? el('span', '', mood) : '')); for (const [k, c, s] of Hud.NEED) { const i = el('i'), v = N[k] / 100, from = this.was[who + k] === undefined ? v : this.was[who + k]; i.style.transform = `scaleX(${from})`; requestAnimationFrame(() => { i.style.transform = `scaleX(${v})`; }); this.was[who + k] = v; const q = el('div', `gauge ${c}${N[k] < 25 ? ' low' : ''}`, sign(s), el('div', '', i)); q.setAttribute('role', 'img'); q.setAttribute('aria-label', `${{ health: 'Health', warm: 'Warmth', food: 'Food' }[k]} ${Math.round(N[k])} of 100`); g.append(q); }
    return el('div', '', el('div', 'face', face), g);
  },
  draw() {
    const N = Needs, f = Wild.hearth(2.9), lit = !!(f && f.on), dog = N.withDog && Dog.b.root.visible && gap(Dog.b, Man.b) < 10, before = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.name : '', s = Menu.board('camp' + (lit ? ' lit' : ''), null, !lit && !Build.den.inside && U.uSnow.value > .4);
    const shut = Menu.pointed(el('button', 'nav hot', sign('back'))); shut.setAttribute('aria-label', 'Back'); shut.dataset.name = 'Back'; shut.onclick = () => { Sound.tick(); this.close(); }; const head = el('div', 'head', shut, el('h2', 't', lit ? 'By the fire' : Build.den.inside ? 'In the cabin' : 'Your pack')); if (Clock.on) head.append(el('p', 'when', `Day ${Clock.day}, ${Clock.words().toLowerCase()}`));
    const stat = el('div', 'stat', this.one('man', 'You', '', Booth.copy(Booth.man()))), mood = Dog.mood(); if (N.withDog) stat.append(this.one('dog', Game.dogInfo.name, dog ? mood : 'Not here', Booth.copy(Booth.dog() + (Hud.FACE[mood] || 'calm'))));
    const slots = el('div', 'slots'); for (const k of ['wood', 'food', 'raw', 'hide', 'cord']) slots.append(el('div', 'slot' + (Pack[k] ? '' : ' none'), Booth.later(k), el('div', '', el('b', '', String(Pack[k]), el('i', '', ` of ${Pack.MAX[k]}`)), el('span', '', Pack.NAMES[k][0].toUpperCase() + Pack.NAMES[k].slice(1)))));
    const left = el('div', 'rows'), right = el('div', 'rows'), price = cost => { const c = el('span', 'cost'); for (const k in cost) { const q = el('span', Pack[k] < cost[k] ? 'short' : '', sign(k), String(cost[k])); q.setAttribute('role', 'img'); q.setAttribute('aria-label', `${cost[k]} ${Pack.NAMES[k]}${Pack[k] < cost[k] ? ', you have ' + Pack[k] : ''}`); c.append(q); } return c; };
    const row = (into, text, art, small, cost, ok, fn, stay) => { const b = Menu.pointed(el('button', 'row hot' + (this.wants.includes(text) ? ' want' : ''), art, el('span', 't', Hud.names(text), small ? el('small', '', Hud.names(small)) : ''), cost ? price(cost) : '')); b.disabled = !ok; b.dataset.name = text; b.onclick = () => { Sound.tick(); this.count[text] = (this.count[text] || 0) + 1; fn(); if (stay) this.draw(); else this.close(); }; into.append(b); };

    if (dog) row(left, 'Split a meal', sign('half'), '', { food: 2 }, Pack.food >= 2, () => { Pack.food -= 2; N.eat('both'); this.ate = 'both'; }, true);
    row(left, dog ? 'Eat alone' : 'Eat', sign('food'), '', { food: 1 }, Pack.food >= 1, () => { Pack.food--; N.eat('man'); this.ate = 'man'; }, true);
    if (dog) row(left, 'Feed {n}', sign('dog'), Pack.raw ? '{He} does not mind it raw' : '', Pack.raw ? { raw: 1 } : { food: 1 }, Pack.food + Pack.raw >= 1, () => { if (Pack.raw) Pack.raw--; else Pack.food--; N.eat('dog'); this.ate = 'dog'; }, true);
    if (lit) row(left, 'Cook the meat', sign('cook'), Pack.raw ? '' : 'Nothing to cook', Pack.raw ? { raw: Pack.raw } : null, Pack.raw > 0, () => { const n = Pack.raw; Pack.food = Math.min(Pack.MAX.food, Pack.food + n); Pack.raw = 0; Sound.sizzle(f.x, f.z); this.cooked += n; }, true);
    if (f && !f.free) row(left, lit ? 'Put wood on the fire' : 'Light the fire', sign('warm'), lit ? `It will burn ${Math.max(1, Math.round(f.fuel))} more ${Math.round(f.fuel) < 2 ? 'hour' : 'hours'}` : '', { wood: lit ? 1 : 2 }, Pack.wood >= (lit ? 1 : 2) && f.fuel < 13.2, () => { if (!lit) { Pack.wood--; Sound.strike(f.x, f.z); } Wild.feed(f); }, true);
    if (!f) row(left, 'Make a fire here', sign('warm'), '', { wood: 3 }, Pack.wood >= 3, () => Wild.light());
    if (Clock.on && Wild.sleepy) { const late = Clock.h > 16.8 || Clock.h < 5, need = f ? Wild.nightWood(f) : 9; row(left, 'Sleep until morning', sign('sleep'), !late ? 'It is too early' : !f && !N.covered(Man.x, Man.z) ? 'You need a fire or a shelter' : need > 0 ? `The fire needs ${need} more wood to last the night` : 'The fire will last the night', null, Wild.canSleep(), () => Story.side(Wild.sleep())); }
    for (const [name, pic, cost, small, fn, on] of this.MAKE) if (!on || on()) row(right, name, Booth.later(pic), small, cost, Pack.can(cost), () => { Pack.pay(cost); fn(); this.made = name; Hud.pop(`${name}: done`); });

    s.append(head, el('div', 'scroll', stat, slots, el('div', 'cols', left, el('div', '', el('h3', '', 'Make'), right)))); const L = [...s.querySelectorAll('button:not(:disabled)')], best = L.find(b => this.wants.includes(b.dataset.name)) || L.find(b => b.dataset.name === before && before !== 'Back') || L.find(b => b.dataset.name !== 'Back') || shut; best.focus({ preventScroll: true }); Booth.work();
  },
  close(quick) { if (!this.up) return; this.up = false; Booth.jobs = []; $('over').hidden = true; $('over').textContent = ''; Game.held = false; if (!quick || Game.state === 'play') { Game.free(false); $('pause').hidden = false; } },
};
