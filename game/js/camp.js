'use strict';
/* The camp page: eat, cook, keep the fire going, sleep, and make things out of what you found.
   The game holds still while it is open. */

const Camp = {
  up: false, made: '', ate: '', cooked: 0, count: {}, want: '', wants: [],
  /* name, what it costs, what it does, what happens, when it is on the list */
  MAKE: [
    ['Bandage', { hide: 1 }, 'Heals whoever is worse off', () => { const who = !Needs.withDog || Needs.man.health <= Needs.dog.health ? 'man' : 'dog'; Needs[who].health = Math.min(100, Needs[who].health + 40); Man.act(1, 'kneel', 'reach'); Sound.cloth(Man.x, Man.z); }],
    ['Torch', { wood: 1, cord: 1 }, 'Light, and wolves hate it', () => Wild.torchOn()],
    ['Snare', { wood: 1, cord: 1 }, 'Catches rabbits while you sleep', () => Wild.setSnare(), () => !Build.den.inside],
    ['Lean-to', { wood: 6, cord: 1 }, 'Keeps the wind off. Sleep in it', () => { const p = Story.by(Man.b, 2.4); Wild.addShelter(p.x, p.z, Man.b.yaw + Math.PI); }, () => !Build.den.inside],
    ['Coat for {n}', { hide: 2, cord: 1 }, '{He} stays warm twice as long', () => { Pack.dogCoat = true; Dog.b.dressUp(true); Dog.happy = 1; Sound.cloth(Man.x, Man.z); }, () => !Pack.dogCoat && Needs.withDog && !Dog.pup],
    ['Fur in your coat', { hide: 3, cord: 1 }, 'You stay warm longer', () => { Pack.coat = true; Sound.cloth(Man.x, Man.z); }, () => !Pack.coat],
  ],

  open() {
    if (this.up || Game.state !== 'play' || Man.frozen || Man.carrying === 'dog' || !Needs.on) return;
    this.up = true; Game.free(true); Game.held = true; this.draw();
  },
  draw() {
    const N = Needs, f = Wild.hearth(2.9), lit = f && f.on, dog = N.withDog && Dog.b.root.visible && gap(Dog.b, Man.b) < 10, box = $('over'), s = el('div', 'sheet camp'), top = el('div', 'top'), cols = el('div', 'cols'), left = el('div'), right = el('div');
    if ($('needs').parentNode !== $('hud')) $('hud').append($('needs')); box.textContent = ''; top.append(el('h2', '', lit ? 'By the fire' : 'Your pack'), $('needs')); s.append(top, cols); cols.append(left, right); box.append(s); box.hidden = false; N.show();
    const row = (into, text, small, ok, fn, stay) => { const b = el('button', 'row'), t = el('span', '', Hud.fill(text)); if (small) t.append(el('small', '', Hud.fill(small))); b.append(t); b.disabled = !ok; b.dataset.name = text; if (this.wants.includes(text)) b.classList.add('want'); b.onclick = () => { Sound.tick(); this.count[text] = (this.count[text] || 0) + 1; fn(); if (stay) this.draw(); else this.close(); }; into.append(b); };

    if (dog) row(left, 'Split a meal', `2 food. You have ${Pack.food}`, Pack.food >= 2, () => { Pack.food -= 2; N.eat('both'); this.ate = 'both'; }, true);
    row(left, dog ? 'Eat alone' : 'Eat', '1 food', Pack.food >= 1, () => { Pack.food--; N.eat('man'); this.ate = 'man'; }, true);
    if (dog) row(left, 'Feed {n}', Pack.raw ? '1 raw meat. {He} does not mind' : '1 food', Pack.food + Pack.raw >= 1, () => { if (Pack.raw) Pack.raw--; else Pack.food--; N.eat('dog'); this.ate = 'dog'; }, true);
    if (lit) row(left, 'Cook the meat', `${Pack.raw} raw`, Pack.raw > 0, () => { const n = Pack.raw; Pack.food = Math.min(Pack.MAX.food, Pack.food + n); Pack.raw = 0; Sound.sizzle(f.x, f.z); this.cooked += n; }, true);
    if (f && !f.free) row(left, lit ? 'Put wood on the fire' : 'Light the fire', lit ? `1 wood. It will burn ${Math.max(1, Math.round(f.fuel))} more hours` : '2 wood', Pack.wood >= (lit ? 1 : 2) && f.fuel < 13.2, () => { if (!lit) { Pack.wood--; Sound.strike(f.x, f.z); } Wild.feed(f); }, true);
    if (!f) row(left, 'Make a fire here', '3 wood', Pack.wood >= 3, () => Wild.light());
    if (Clock.on && Wild.sleepy) { const late = Clock.h > 16.8 || Clock.h < 5, need = f ? Wild.nightWood(f) : 9; row(left, 'Sleep until morning', !late ? 'It is too early' : !f && !N.covered(Man.x, Man.z) ? 'You need a fire or a shelter' : need > 0 ? `The fire needs ${need} more wood to last the night` : 'The fire will last the night', Wild.canSleep(), () => Story.side(Wild.sleep())); }

    right.append(el('p', 'lab', 'Make')); for (const [name, cost, small, fn, on] of this.MAKE) if (!on || on()) row(right, name, `${Pack.words(cost)}. ${small}`, Pack.can(cost), () => { Pack.pay(cost); fn(); this.made = name; Hud.pop(`${name}: done`); });
    row(right, 'Back', '', true, () => {}); const want = [...s.querySelectorAll('button')].find(b => this.wants.includes(b.dataset.name) && !b.disabled); (want || s.querySelector('button:not(:disabled)')).focus({ preventScroll: true });
  },
  close(quick) { if (!this.up) return; this.up = false; $('hud').append($('needs')); $('over').hidden = true; $('over').textContent = ''; Game.held = false; if (!quick || Game.state === 'play') Game.free(false); },
};
