'use strict';
/* Tapes 1 to 3: the pup, his first flock and first trip to the highway, and the night the two of them had to run. */

/* Split one log at the chopping block. */
function* splitLog(S, goal, small) {
  const B = Build.block, log = S.prop(Thing.round(), B.x, B.z, 0, B.y);
  yield* S.use('Hold to split the log', { x: B.x, z: B.z }, { hold: 1.2, r: 1.75, during: dt => Wild.swing(dt, B), goal, small, up: 1.5 });
  S.unprop(log); Sound.crack(B.x, B.z, .6); FX.chips(B.x, B.y + .2, B.z, 0xc9a878, 12);
  for (const s of [-1, 1]) S.prop(Thing.half(), B.x + s * rand(.5, .8), B.z + rand(-.3, .4), s * rand(.3, 1.2));
}

/* Hunt a rabbit together. It gets easier the longer it takes. or: stop early when this gives true. */
function* rabbitHunt(S, or) {
  let tries = 0; const was = Pack.raw, near = () => { let b = null, d = 1e9; for (const r of Wild.rabbits) if (!r.gone && gap(r, Man.b) < d) { d = gap(r, Man.b); b = r; } return b; };
  S.hint = () => { if (Dog.prize || Dog.mode === 'fetch') return { wait: true }; const r = near(); return r ? { to: { x: r.x, z: r.z }, stop: 24, run: false, look: r, press: Dog.mode === 'hunt' || Dog.pending ? '' : 'one' } : { to: { x: Man.x, z: Man.z - 9 } }; };
  yield dt => { const see = Dog.sees_ || Game.prey; tries += dt; Hud.goal('Catch a rabbit', Dog.mode === 'hunt' ? 'Go, go, go' : Dog.prize ? 'Good {boy}. Let {him} bring it to you' : see ? 'Look at it and press 1 to send {him}' : 'Walk around. When {he} freezes and stares, {he} has found one'); Hud.want = see && Dog.mode !== 'hunt' && !Dog.prize ? 'one' : ''; if (tries > 100) Wild.quick = .7; if (tries > 170 && Wild.rabbits.length) Wild.quick = .5; return Pack.raw >= was + 2 || (or && or(tries)); };
  S.hint = null; Hud.want = '';
}

CHAPTERS.push({
  title: 'Pup', dress: 'grass', card: { season: 'spring', hour: 'morning', sky: { sun: [52, 24] }, pos: [-15.5, 1.6, 238], pos2: [-13, 1.6, 238.5], at: [0, 2.2, 257], set: () => { Build.gates.pen.set(false, true); Flock.make([[-3, 247, 7, 5]], {}); } }, line: 'Year five. One man, one cabin, twelve sheep.', about: 'Somebody leaves a box on the porch.', music: 'open',
  scenes: [
    { // ---- a box on the porch
      set(S) {
        S.scene({ season: 'spring', hour: 'morning', stage: 'pup', gear: false, man: [6.7, 247.7, .9], cmds: [] }); Build.axe.visible = false;
        S.box = S.prop(Thing.box(), .9, 254.75, .12); Dog.put(.9, 254.75, Math.PI); Dog.b.root.visible = false; Dog.frozen = true; Dog.set('task', { pose: 'sit' });
      },
      *run(S) {
        const c = 'Split the firewood', whine = () => { Sound.whine(.9, 254.7, .5, 1.4); Hud.hear(.9, 254.7); };
        S.note('The power went out five years ago. Nobody is coming to fix it. I know, because that was my job.', .8);
        yield* splitLog(S, c, '0 of 3'); yield .5; S.note('Last winter I ran out of wood in March. I burned the chairs.', .5); yield* splitLog(S, c, '1 of 3'); yield .5; yield* splitLog(S, c, '2 of 3'); Man.stop(); yield .8;
        whine(); yield 1.3; S.note('Something whined on my porch.'); whine(); let t = 2.5;
        yield* S.reach('See what is on the porch', { x: .9, z: 253.8 }, 1.7, { each: dt => { t -= dt; if (t < 0) { t = 3; whine(); } } });
        yield* S.use('Look in the box', { x: .9, z: 254.7 }, { goal: 'Look in the box', up: .9 });
        S.freeze(); Hud.goal(''); const y = Build.homeY, eye = [.15, y + .92, 252.95], show = () => { Dog.make('pup'); Dog.madeFor = JSON.stringify(Game.dogInfo); Dog.put(.9, 254.72, Math.PI + .25); Dog.set('task', { pose: 'sit', look: () => new V3(...eye), ears: 1 }); Dog.b.setPose('sit'); Dog.showOff = true; Dog.whimT = 2.5; };
        yield* S.cut(() => { Man.put(2.5, 254, -1.3); Man.pose('kneel', 'easy'); Man.b.snap(); Dog.b.root.visible = true; show(); Cam.shot({ pos: eye, look: () => [innerWidth > innerHeight ? .42 : .9, Maker.aim(eye, y + .24), 254.72], fov: 40 }); }, .5);
        yield* S.say('Somebody had left a box by my door. No tracks. No name.'); Dog.whine();
        let done = false; Maker.open(() => { show(); Emote.play(Dog.b, pick(['tilt', 'hm', 'dance', 'lick', 'paw', 'yawn'])); if (Math.random() < .4) Dog.whine(.7); }, () => { done = true; }); S.hint = { maker: true }; yield () => done; S.hint = null; S.save(); Dog.b.tiltGoal = 0; Dog.bark(.8); S.shot({ pos: eye, pos2: [.32, y + .74, 253.45], look: [.82, y + .2, 254.72], look2: [.88, y + .24, 254.72], fov: 40, fov2: 34, secs: 9 });
        yield* S.tell("The note said, 'Smallest of nine. I can't feed {him}.'", 'I could barely feed me.', 'I told {him} one night.');
        yield* S.cut(() => { Cam.end(); S.unprop(S.box); Man.put(-1.1, 253.9, 1.2); Man.pose(); Dog.put(.5, 254.1, -1.7); Dog.set('follow'); Dog.trust = 32; S.freeze(false); Cam.behind(Man.b, .35); });
        const bowl = S.prop(Thing.bowl(), .1, 254.55, 0);
        yield* S.use('Give {n} half your breakfast', () => Dog.b, { goal: '{n} is hungry', small: 'So are you', r: 2, up: .7 }); const q = { x: .1, z: 254.05 };
        Man.act(.9, 'kneel', 'reach'); Dog.set('task', { x: q.x, z: q.z, pose: '', face: { x: .1, z: 254.6 }, stop: .2 }); yield 1; for (let i = 0; i < 5; i++) { Dog.b.nod = 1; Sound.chew(Dog.x, Dog.z); yield .5; } Dog.b.nod = 0; Dog.set('follow'); Dog.happy = 1;
        yield* S.say('{He} ate {his} half, then looked at mine.'); yield* S.say('That turned into the rule. Whatever we had, we split it.'); S.unprop(bowl);
      },
    },
    { // ---- the whistle, and stay
      fresh: true, later: 'Three weeks later',
      set(S) { S.scene({ season: 'spring', hour: 'noon', stage: 'pup', gear: false, man: [1, 244, Math.PI], dog: [10.5, 232.5, 2.4], cmds: ['call'] }); Dog.set('task', { pose: 'sniff' }); },
      *run(S) {
        S.note('One night was three weeks ago.', .5); yield 3.4; S.note('A pup out here gets lost, or gets eaten, unless {he} knows two things.');
        yield* S.order('call', 'Whistle for {n}', { small: 'Press F' }); yield 1.1; Dog.come(); Dog.happy = .7; Dog.bark(.8); S.hint = { wait: true }; yield () => gap(Dog.b, Man.b) < 2.2; S.note('The first one was the whistle. It means me, wherever I am.');
        yield* S.hold(2, 'Tell {him} {he} did well', 'Stand next to {him} and hold G'); Dog.trust = 40; yield .6;
        S.note('The second one was stay.'); const post = { x: 1, z: 227.5, r: 1.6 }; let tries = 0;
        for (;;) {
          tries++; Dog.broke = false; yield* S.order('three', tries === 1 ? 'Tell {him} to stay' : 'Tell {him} to stay again', { small: 'Press 3' }); yield 1; Dog.patience = tries < 3 ? rand(1.8, 2.6) : 1e9; const from = { x: Dog.x, z: Dog.z }, away = () => ({ x: from.x + (post.x - from.x) * .01, z: from.z - 13 }), to = away(); if (far(to.x, to.z, from.x, from.z) < 9) to.z -= 9;
          S.goal('Walk away from {him}', { ...to, r: 1.6 }); yield () => Dog.broke || far(Man.x, Man.z, to.x, to.z) < 1.8; Hud.mark(null); S.hint = null;
          if (!Dog.broke) break; Dog.happy = 1; Dog.bark(.7); S.goal(''); yield* S.say(tries === 1 ? '{He} was terrible at it.' : 'I mean really terrible.'); yield () => gap(Dog.b, Man.b) < 3;
        }
        yield .5; S.note('Then, one time, {he} got it.'); yield* S.order('call', 'Now whistle', { small: 'Press F' }); yield 1.4; Dog.happy = 1; S.hint = { wait: true }; yield () => gap(Dog.b, Man.b) < 2.4; Dog.trust = 46; yield* S.say('Ten seconds. You start with ten seconds.');
      },
    },
    { // ---- what he is good for
      fresh: true,
      set(S) {
        S.scene({ season: 'spring', hour: 'golden', stage: 'pup', gear: false, man: [2, 243.5, -2.2], dog: [.4, 242.2, -2.2], as: 'dog', cmds: [] }); S.noTrail = true; Man.pose('', 'easy');
        Flock.make([[-35, 206, 7, 2.6], [-41, 202, 3, 2]], { black: 8 }); Flock.brave = .85; Man.auto = dt => { const d = gap(Man.b, Dog.b), p = Dog.b; if (d > 11) Man.walkTo(dt, p.x, p.z, 2.4, 10); else Man.steer(dt, 0, 0); };
        Scent.add('sheep', [[-1, 241], [-6, 237], [-9, 231], [-15, 228], [-17, 221], [-23, 217], [-27, 210], [-33, 207]], 0x7fb4ff);
      },
      *run(S) {
        S.note('{He} had a better nose than I did.', .3); S.goal('Smell the air', null, 'Hold R'); S.hint = { press: 'smell', hold: true }; let t = 0; yield dt => { if (Dog.sniffing) t += dt; return t > 1; };
        S.note('One evening it told {him} something, and {he} just left.', .2); const spot = { x: -31, z: 210 };
        yield* S.reach('Follow the smell', spot, 9.5, { small: 'Follow the glow in the air' }); Scent.remove('sheep'); S.note('{He} had never seen a sheep.');
        yield* S.barks(2, 'Tell them who is in charge', 'Bark with F'); yield .8; S.note('Ten of them, each one ten times {his} size. They moved.'); yield 3;
        S.goal('Get around behind them', null, 'They move away from you'); S.hint = { to: { x: -46, z: 198 }, run: true }; yield () => Dog.x < -38 || Dog.z < 197 || S.time > 200; yield* S.barks(2, 'Bark at them again', 'F'); yield 2.2; S.goal('');
        yield* S.say("That's when I saw what {he} was for."); yield* S.say('I quit calling {him} a guest.');
      },
    },
    { // ---- the first cold night
      fresh: true, later: 'May. One last storm', music: 'night',
      set(S) {
        S.scene({ season: 'spring', hour: 'night', stage: 'pup', sky: { snow: .5, wind: 1 }, storm: .45, man: [-4.8, 245, -.8], dog: [-4, 244.4, -.8], cmds: ['call'] }); S.stormGoal = .5;
        S.live({ exact: true, air: .34, hunger: .05, man: { health: 80, warm: 62, food: 38 }, dog: { health: 80, warm: 58, food: 38 }, pack: { food: 2 } }); Wild.start({ rabbitsMax: 0, fish: false, sleepy: false, dig: false, regrow: true }); const Y = Build.yardFire; S.pit = S.fire(Y.x, Y.z, { ring: true, fuel: .12 }); S.pit.level = .2; Flock.make([[-14, 236, 5, 2]], {}); for (const s of Flock.all) s.rest = true;
        Needs.onDown = () => S.fail('The cold got us. Stay close to the fire.');
      },
      *run(S) {
        const f = S.pit, fires = ['Light the fire', 'Put wood on the fire']; S.note('The ewes were lambing, so I slept out with them. {n} would not stay inside.', .5); yield 1;
        yield* S.gather('wood', 4, 'Find wood before the fire dies', 'stick', { small: 'Press E to pick it up' }); S.note('Three things keep you alive out here. Fire is the first.');
        yield* S.camp(fires, 'Get the fire going', 'Stand by the fire and press E', { fire: true }); yield .7; if (Pack.wood > 0 && f.fuel < 5) yield* S.camp('Put wood on the fire', 'Put more wood on', 'It has to last', { fire: true, or: () => Pack.wood < 1 }); f.fuel = Math.max(f.fuel, 4);
        S.note('Food is the second.'); yield* S.camp('Split a meal', 'Split a meal', 'You two eat from the same pack', { fire: true }); yield 1.4;
        S.stormGoal = 1; Sound.swish(Man.x, Man.z); Needs.air = .7; S.note('Then the wind came up and took the heat right out of the fire.'); const t0 = G.time; S.hint = { wait: true }; yield dt => { f.heat = Math.max(.04, f.heat - dt * .3); return G.time - t0 > 6; }; Dog.whine(); Dog.set('task', { pose: 'cower', ears: -1, look: () => Dog.headOf(Man.b) }); Needs.dog.warm = Math.min(Needs.dog.warm, 34); Needs.man.warm = Math.min(Needs.man.warm, 44); S.note('{He} was shaking.');
        yield* S.hold(9, 'Hold {him} inside your coat', 'Stand next to {him} and hold G. It warms you both', { each: (dt, t) => { Needs.dog.warm = Math.max(Needs.dog.warm, 34 + t * 4); Needs.man.warm = Math.max(Needs.man.warm, 44 + t * 3); } }); S.note('The third one is not being alone.'); yield 3.4;
        yield* S.cut(() => { S.stormGoal = Sky.storm = 0; Needs.stop(); Wild.stop(); Sky.look('spring', 'dawn', 0, { snow: .55 }); Man.put(-5.6, 246.1, -.9); Man.b.hands('hug').stand('sit'); Man.b.snap(); Man.frozen = Dog.frozen = true; Man.fixed = null; Man.busy = 99; Dog.set('lap', { ahead: .25, up: .47, left: 0, turn: -1.25 }); Dog.b.setPose('sleep'); f.fuel = .5; f.on = true; Music.play('open'); const y = groundY(-5.6, 246.1); Cam.shot({ pos: [-8.6, y + 1.15, 243.4], pos2: [-8, y + .95, 243.9], look: [-5.5, y + .62, 246.2], secs: 9, fov: 40 }); }, 1.4);
        yield* S.tell('We were both still there in the morning.', 'After that {he} was my dog. Or I was {his} man. Same job.');
      },
    },
  ],
});

/* ---- helpers for the sheep chapters ---- */
/* The twelve: ten close to home, and two that wander. home: the ten are already in the pen. all: every one of them is. */
function twelve(home, all) {
  Flock.make([...(home ? [[40, 222, 10, 5.4]] : [[-6, 211, 4, 3], [6, 202, 4, 3], [-15, 219, 2, 2]]), all ? [43, 225, 2, 1.5] : [62, 130, 2, 1.7]], { lead: 10, black: 11 });
  Flock.pen = Build.PEN; Flock.gate = Build.gates.pen; if (!all) for (const s of Flock.all.slice(10)) { s.hold = true; s.graze = false; } for (const s of Flock.all) s.penned = Build.inside(s, Build.PEN, .4);
}
/* Wait until enough sheep are in the pen, and say how it is going. */
function* penThem(S, n, text, o = {}) {
  let t = 0, best = Flock.penned, slow = 0, tips = o.tips ? o.tips.slice() : []; const G_ = Build.gates.pen;
  S.hint = o.hint || (() => (Dog.mode === 'bring' || Dog.pending ? { to: { x: 26.5, z: 222, r: 2 } } : { to: { x: 26.5, z: 222, r: 2 }, press: 'two' }));
  yield dt => {
    t += dt; const now = Flock.penned; if (now > best) { best = now; slow = 0; Sound.tick(); } else slow += dt; Hud.goal(text, `${now} of ${n}`); Hud.mark({ x: G_.x, z: G_.z, r: 6 }); if (!o.dog) Hud.want = Dog.mode === 'bring' || Dog.pending ? '' : 'two';
    if (tips.length && slow > tips[0][0]) { S.note(tips.shift()[1]); slow = 0; } if (slow > 45) for (const s of Flock.loose()) if (far(s.x, s.z, 24, 222) < 12) { s.vx += dt * 3; s.fear = Math.max(s.fear, .3); } return now >= n;
  };
  Hud.want = ''; Hud.mark(null); S.hint = null;
}

CHAPTERS.push({
  title: 'First Flock', dress: 'leaves', card: { season: 'fall', hour: 'golden', pos: [-101, 3.4, 161], pos2: [-103.5, 3.3, 160], at: [-126, 3.2, 150], set: () => Flock.make([[-111, 158, 12, 5]], {}) }, line: 'October. Seven months old, and no brakes.', about: 'Sheep to find, a gas station to search, and three men to stay away from.', music: 'work',
  scenes: [
    { // ---- the sheep got out
      set(S) { S.scene({ season: 'fall', hour: 'morning', stage: 'teen', man: [13, 236, 2.3], dog: [11.8, 236.4, 2.3], cmds: ['call', 'stay', 'bring', 'go'] }); twelve(false); },
      *run(S) {
        S.note('The wind had the gate open by morning. The sheep went with it.', .5); S.note('Money is just paper now. Sheep are money. I need all twelve.', .3);
        yield* S.reach('Stand by the pen gate', { x: 26.5, z: 222 }, 3.2); S.note('{He} had watched me do this the slow way all summer.');
        yield* S.order('two', 'Send {him} to bring the sheep', { small: 'Press 2' }); yield 1; S.note('Turns out {he} was taking notes.', 2.5);
        yield* penThem(S, 10, 'Get the sheep in the pen', { tips: [[20, 'I stayed by the gate and let {him} work.'], [24, 'I could stop {him} with 3, or point with 1 to send {him} around.']] });
        yield* S.use('Close the gate', { x: 28.6, z: 222 }, { goal: 'Close the gate', r: 2.6 }); Build.gates.pen.set(false); Sound.gate(30, 222); Man.act(.7, '', 'reach'); yield* S.say('Ten.'); yield* S.say('I counted again. Ten.'); S.note('The old one with the bell was gone. So was the black one.');
        Dog.task({ x: 25, z: 214.5, pose: '', stop: .6, face: { x: 40, z: 160 }, ears: 1 }); yield 3.4; Dog.bark(.9); yield .6;
      },
    },
    { // ---- the dog goes after the last two
      set(S) { S.scene({ season: 'fall', hour: 'noon', stage: 'teen', man: [27.2, 220.5, -2.6], dog: [25, 214.5, 2.9], as: 'dog', cmds: [] }); twelve(true); Build.gates.pen.set(false, true); },
      *run(S) {
        if (Game.as !== 'dog') { S.swap('dog'); S.allow(); } S.noTrail = true; Man.auto = dt => { Man.steer(dt, 0, 0); if (gap(Man.b, Dog.b) > 3) Man.face(Dog.x, Dog.z, dt, 3); };
        const path = [[25, 213], [21, 204], [20, 194], [26, 181], [35, 167], [44, 153], [54, 140], [61, 131]], sheep = Flock.all.slice(10); Scent.add('ewe', path, 0x7fb4ff);
        S.goal('Smell the air', null, 'Hold R'); S.hint = { press: 'smell', hold: true }; let t = 0; yield dt => { if (Dog.sniffing) t += dt; return t > .8; }; S.note('{He} never asked. {He} just went.');
        const wolf = Game.options.wolves; if (wolf) { Wild.start({ rabbitsMax: 0, fish: false, sleepy: false, dig: false }); const w = new Wolf(69, 121, 1); w.prey = Flock.mabel.b; w.nerve = 3; w.r = 7; w.t = 99; Wolves.all.push(w); }
        yield* S.reach('Follow the smell of the lost sheep', { x: 60, z: 132 }, 15, { via: path, small: 'Hold R to see it', lines: [[.3, 'I lost sight of {him} at the big rock. I read the rest in the tracks.'], [.72, wolf ? 'Something else had smelled them first.' : 'They were stuck in the brush, too scared to move.']] });
        if (wolf) {
          Music.play('tense'); const w = Wolves.all[0]; if (w) { Sound.growl(w.b.x, w.b.z, 1.3, 1); S.goal('Scare the wolf off', null, 'Get close and bark with F'); S.note('{He} weighed thirty pounds. {He} did not do the math.', .4); S.hint = () => { const q = Wolves.all[0]; return q ? { to: { x: q.b.x, z: q.b.z }, stop: 9, press: 'call' } : null; }; let long = 0; yield dt => { long += dt; const q = Wolves.all[0]; if (q) Hud.mark({ x: q.b.x, z: q.b.z, r: 3, up: 1.4 }); if (long > 50 && q) q.state = 'leave'; return !q || q.state === 'leave'; }; }
          Hud.mark(null); Dog.happy = 1; yield 1; Music.play('work'); S.note('It left. I think it was embarrassed.');
        } else yield* S.barks(2, 'Bark to get them moving', 'F');
        for (const s of sheep) { s.hold = false; s.fear = .5; } Flock.road = [[62, 130], [54, 140], [44, 153], [35, 167], [26, 181], [19, 194], [16, 206], [15, 217], [18, 222], [24, 222], [30, 222]]; Flock.roadPull = .8; Build.gates.pen.set(true);
        S.note('{He} got around behind them, the way I never could teach {him}.', 1); let far_ = 0;
        const tell = () => { const p = Flock.plan(Dog.b, { x: 26, z: 222 }); return p ? { to: { x: p.x, z: p.z }, run: false, stop: .6 } : null; }; S.goal('Bring them home', null, 'Stay behind them. They move away from you'); S.hint = tell;
        yield dt => { const L = Flock.loose(), c = L.length ? Flock.center(L) : { x: 30, z: 222 }, d = far(c.x, c.z, 30, 222), q = L.length && gap(Dog.b, c) > 16; far_ += dt; Hud.mark(q ? { x: c.x, z: c.z, r: 4 } : { x: 30, z: 222, r: 6 }); if (far_ > 12 && d < 60) { far_ = -40; Man.b.hands('whistle'); setTimeout(() => Man.b.hands('easy'), 1100); Sound.whistle(Man.x, Man.z); } return Flock.penned >= 12; };
        Hud.mark(null); S.hint = null; Build.gates.pen.set(false); Sound.gate(30, 222); Flock.road = null; Wild.stop(); S.goal(''); Dog.happy = 1; Man.auto = null; yield .6; S.swap('man'); S.allow('call'); Dog.come(); yield 1.2; yield* S.say('Twelve.'); yield* S.hold(1.6, 'Tell {him} {he} did good', 'Stand next to {him} and hold G'); Dog.trust = Math.max(Dog.trust, 60); yield .4;
      },
    },
    { // ---- shopping: what is left at the gas station, and who else is around
      fresh: true, later: 'We went shopping',
      set(S) {
        S.scene({ season: 'fall', hour: 'noon', stage: 'teen', man: [89, 229.5, 2.1], dog: [90.4, 230.4, 2.1], cmds: ['go', 'stay', 'call'] }); Dog.trust = Math.max(Dog.trust, 60);
        S.live({ exact: true, air: .12, hunger: .03, man: { health: 90, warm: 85, food: 52 }, dog: { health: 90, warm: 90, food: 52 }, pack: { food: 1 } }); Wild.start({ rabbitsMax: 0, fish: false, sleepy: false, regrow: true, seed: 298 });
      },
      *run(S) {
        const X = Road.BOX, m = Man.b, D = Dog.b; let inside = false, nose = false; S.note('We needed tape, cloth, and anything in a can. So we went shopping.', .6); S.note('Every car on that highway stopped the same week. Nobody ever came back for them.', 1);
        S.onTick = () => { if (!inside && Build.room === Road.SHOP) { inside = true; S.note('I used to get coffee here. It was terrible coffee. I would give a lot for it now.', .4); } if (!nose && Dog.mode === 'find') { nose = true; S.note('{He} could smell a can through a car door. Watch {him}, and you eat.', .3); } };
        yield* S.search('Go through what is left', 'Hold E at a car or a shelf', ['shop:0', 'shop:1', 'shop:2', '16:cabin', '16:bed', '17:trunk']); S.onTick = null; S.note('Five cans. That was a good day.', .4);
        yield* S.use('Open the ice box', X, { goal: 'See what is in the old ice box', small: 'By the door of the shop', r: 1.6, up: 1.05 }); Man.act(.7, 'bend', 'reach'); Sound.creak(X.x, X.z); yield .6;
        let read = false; Game.held = true; Hud.found('note', 'Take one. Leave one.\n\nNobody is checking. I just like knowing somebody is out there.\n\nR.', { text: 'Put it back', after: () => { Game.held = false; read = true; } }); yield () => read; S.goal(''); yield .3;
        const q = yield* S.ask('Clean gauze, and nobody watching', [{ text: 'Take it, leave a can', small: 'That is the deal' }, { text: 'Just take it', small: 'We need every can' }]); Man.act(.6, 'bend', 'reach'); Sound.clunk(); Pack.get('med', 1); if (q === 0 && Pack.food > 0) { Pack.food--; Dog.happy = 1; }
        yield* S.say(q === 0 ? 'I left a can of peaches. We were not people with peaches to spare, but there you go.' : 'I took it and I left nothing. I thought about that the whole way home.'); S.note('I had seen that handwriting before. It took me ten years to work out where.', .2); yield 4.4;
        // the men from the bridge, for the first time
        const far_ = { x: 126, z: 193 }; S.goal(''); Dog.set('task', { x: 112.4, z: 211.2, speed: 3.4, stop: .5, pose: '', face: far_, ears: 1 }); yield 1.3; Music.play('tense'); Sound.growl(Dog.x, Dog.z, 1.1, 1.8); Hud.hear(far_.x, far_.z); S.note('Then {he} stopped, and looked up the road.'); yield 2.4; S.freeze(); const [a, b, c] = S.men = [Thieves.add('thief1', { x: 124.4, z: 196, yaw: -.8, state: 'idle' }), Thieves.add('thief2', { x: 127.4, z: 197.6, yaw: -.8, state: 'idle' }), Thieves.add('thief3', { x: 123.4, z: 192, yaw: -.8, state: 'idle' })], y = groundY(111, 212);
        yield* S.cut(() => { Man.put(110.6, 213.2, headingTo(110.6, 213.2, 121, 202)); Man.pose(); m.snap(); Dog.put(111.9, 212.9, headingTo(111.9, 212.9, 121, 202)); Dog.set('task', { pose: 'stalk', look: () => Dog.headOf(a.b), ears: -1 }); a.tell(118.4, 204.6, 1.15, { look: m }); b.tell(121.4, 206.4, 1.1, { look: m }); c.tell(118.2, 200.4, 1.1, { look: m }); const p = S.by(m, -2.3, -1.15), l = S.by(m, 9, .2); S.shot({ pos: [p.x, y + 1.8, p.z], pos2: [p.x + .4, y + 1.72, p.z - .4], look: [l.x, y + 1.05, l.z], secs: 12, fov: 40 }); }, .6);
        yield* S.say('Three men with rifles. They came down the middle of the road, like it was theirs.'); yield () => far(a.x, a.z, 118.4, 204.6) < 1.2;
        const A = S.by(a.b, 4.2, 2.3), A2 = S.by(a.b, 3.8, 2.1), low = S.by(m, 2.6, -.85), low2 = S.by(m, 2.35, -.75), ya = groundY(a.x, a.z), near = (p, p2, at, h, fov) => S.shot({ pos: [p.x, p.y, p.z], pos2: [p2.x, p2.y, p2.z], look: () => [at.x, at.y + h, at.z], secs: 8, fov });
        near({ ...A, y: ya + 1.55 }, { ...A2, y: ya + 1.55 }, a.b, 1.42, 25); yield* S.say("'That bridge up there is ours. Three food to cross. Everybody pays.'");
        near({ ...low, y: y + 1.5 }, { ...low2, y: y + 1.52 }, m, 1.5, 32); yield* S.say('I told them I was not crossing.');
        a.look = D; near({ ...A2, y: ya + 1.5 }, { ...A, y: ya + 1.5 }, a.b, 1.46, 20); yield* S.say("'Nice dog.'");
        const N = S.by(D, 1.75, .75), N2 = S.by(D, 1.55, .62); near({ ...N, y: D.y + .40 }, { ...N2, y: D.y + .38 }, D, .30, 34); Sound.growl(Dog.x, Dog.z, 1.2, 1.8); yield* S.say('{n} did not like how he said it. Neither did I.');
        yield* S.cut(() => { Cam.end(); S.freeze(false); Man.stop(); Dog.set('follow'); Cam.behind(m, 0); Cam.yaw = .5; const up = Road.at(150, 0); for (const [i, t] of S.men.entries()) S.side((function* () { yield 7 + i * 1.6; t.tell(127 + i, 188, 1.15, { then: q2 => { q2.tell(up.x + i - 1, up.z, 1.2); } }); })()); }, .6);
        S.note('We took the long way home, so they would not see which way home was.', .3); yield* S.reach('Go home the long way', { x: 91, z: 290 }, 3.4, { small: 'Down the road, then into the trees', via: [[111, 213], [119, 232], [120, 252], [112, 270], [100, 282], [91, 290]], lines: [[.42, 'Nobody followed us. I checked. {n} checked more.']] });
        S.goal(''); yield* S.say('I should have thought harder about how long that man looked at {n}.');
      },
    },
    { // ---- getting ready for winter
      fresh: true, later: 'Getting ready',
      set(S) {
        S.scene({ season: 'fall', hour: 'golden', stage: 'teen', man: [-3.4, 243.4, -2.4], dog: [-2, 242.6, -2.4], cmds: ['go', 'stay', 'call', 'home'] }); twelve(true, true); Build.gates.pen.set(false, true); Dog.trust = Math.max(Dog.trust, 60);
        S.live({ air: .2, hunger: .05, man: { health: 90, warm: 85, food: 42 }, dog: { health: 90, warm: 90, food: 42 } }); Clock.start({ day: 0, h: 14.8, season: 'fall' }); Wild.start({ rabbitsMax: 5, fish: false, sleepy: false, regrow: true, quick: .82 }); const Y = Build.yardFire, f = S.fire(Y.x, Y.z, { fuel: 0 }); f.on = false; Wild.home = { x: Y.x, z: Y.z };
      },
      *run(S) {
        S.note('Nobody plows the road anymore. You get ready in October, or you do not get through.', .6); S.note('Wood first. It takes more than you think. It always does.', 1.2);
        yield* S.gather('wood', 7, 'Stock up on firewood', ['stick', 'log'], { small: 'A log gives you three. Hold E to chop it' }); S.note('Then meat. I had two good hands and a rifle with no bullets.', .3); S.note('I also had {n}.');
        yield* rabbitHunt(S);
        S.note('{He} brought it back without a tooth mark on it. Almost.'); const Y = Build.yardFire;
        yield* S.camp(['Light the fire', 'Put wood on the fire'], 'Light the fire in the yard', 'Stand by it and press E', { fire: true }); yield* S.camp('Cook the meat', 'Cook the meat', 'Raw is fine for {him}. Not for you', { fire: true }); yield* S.camp('Split a meal', 'Split a meal', 'Half for {him}, half for you', { fire: true }); yield 1.2;
        S.note('I had been saving one thing from the gas station. A red bandana. Two for five dollars. I left the five dollars.'); Dog.come(); yield 1;
        yield* S.use('Tie it on {him}', () => Dog.b, { goal: 'Tie it on {him}', r: 2.1, up: .9 }); Sound.cloth(Dog.x, Dog.z); yield* S.pet(1.7); Dog.b.tie(true); Dog.happy = 1; yield* S.say('So I could find {him} in the snow.');
        Sky.look('fall', 'dusk', 5, { falling: .3, drift: .3 }); Clock.stop(); yield 1.5; const m = Man.b; S.freeze(); Hud.goal(''); Dog.set('task', { pose: '', face: { x: -6, z: 150 }, ears: 1, look: () => new V3(-6, 6, 150) }); Sound.swish(Man.x, Man.z); yield 1.6; Dog.noHug = true; Sound.growl(Dog.x, Dog.z, 1, 1.6);
        yield* S.cut(() => { Man.put(Y.x + 2.4, Y.z - 1.2, Math.PI); Man.pose(); Man.b.snap(); Dog.put(Y.x + 1.55, Y.z - 2.5, Math.PI); Dog.set('task', { pose: '', look: () => new V3(-6, 6, 150), ears: 1 }); Man.b.lookAt = null; const y = groundY(Y.x, Y.z); S.shot({ pos: [Y.x + 3.6, y + 1.5, Y.z + 3.4], pos2: [Y.x + 3.2, y + 1.35, Y.z + 2.9], look: [Y.x + .8, y + 1.05, Y.z - 4], secs: 12, fov: 42 }); }, .7); m.lookAt = null;
        yield* S.tell('The first flakes came down that night, two weeks early.', '{n} kept looking at the trees.', 'I told {him} there was nothing out there.'); S.shot({ pos: [Dog.x - .3, Dog.b.y + .36, Dog.z - 2.4], pos2: [Dog.x - .25, Dog.b.y + .4, Dog.z - 2.1], look: [Dog.x + .25, Dog.b.y + .72, Dog.z], secs: 5, fov: 44 }); Sound.growl(Dog.x, Dog.z, 1.1, 1.4); yield 3;
      },
    },
  ],
});

/* ---- helpers for the men with rifles ---- */
/* Bullets hurt, and if they hurt too much the scene starts over. */
function underFire(S, hurt = 16, line = 'Keep moving, and keep trees between you and them.') { Thieves.onHit = () => Needs.hurt(hurt); Needs.onDown = () => S.fail(line); }
/* The cabin going up in flames. */
function houseFire(S) {
  Build.ablaze = true; const y = Build.homeY; for (const [x, h, z, size] of [[-2.4, 1.9, 256.8, 2.5], [2.3, 2.1, 256.9, 2.9], [0, 3.9, 259.2, 3.6], [-2.9, 2.9, 260.6, 2.7], [3.1, 1, 256.5, 2.1], [.2, .7, 256.2, 2]]) S.fire(x, z, { y: y + h, size, ring: false, logs: false, power: 2.6, camp: false });
  // the smoke has been going up for a while when we get to see it
  FX.soft.list.length = 0; const L = FX.soft.list, up = () => FX.blaze(rand(-2.8, 2.8), y + rand(3.8, 5.2), 259.4 + rand(-1.8, 1.8)), wind = U.uWind.value + Sky.storm; for (let i = 0; i < 170; i++) { const p = up(), t = p.age = rand(0, p.life), go = (1 - Math.exp(-p.drag * t)) / p.drag; p.x += p.vx * go + wind * p.windy * t; p.y += p.vy * go; p.z += p.vz * go + wind * .4 * p.windy * t; p.vy *= Math.exp(-p.drag * t); } L.sort((a, b) => b.age - a.age);
  S.onTick = dt => { if (Math.random() < dt * 16) up(); };
}
/* An orange glow over the trees where the house was. */
function glowAtHome(S) { const s = FX.light({ x: 0, y: Build.homeY + 13, z: 255, power: 1, reach: 1, halo: 34, flicker: .25, color: 0xff6a22 }); S.props.push({ removeFromParent() { FX.drop(s); } }); return s; }

CHAPTERS.push({
  title: 'The Toll', card: { season: 'lateFall', hour: 'dusk', pos: [38, 4, 14], pos2: [35, 3.8, 14], at: [14, .6, -3] }, line: 'A year later. The men on the bridge wanted more.', about: 'Men with rifles, and nowhere to go but north.', music: 'cold',
  scenes: [
    { // ---- three men in the pen
      set(S) {
        S.scene({ season: 'lateFall', hour: 'dusk', man: [2.5, 247, -2.6], dog: [3.7, 246.2, -2.6], bandana: true, cmds: ['call', 'stay'] }); Dog.trust = Math.max(Dog.trust, 68); twelve(true, true); Build.gates.pen.set(true, true);
        S.live({ air: .24, hunger: .04, man: { health: 90, warm: 80, food: 62 }, dog: { health: 95, warm: 90, food: 62 }, pack: { wood: 3, food: 3, cord: 2 } });
        S.men = [Thieves.add('thief1', { x: 31.6, z: 220.6, yaw: -.8, state: 'idle', lamp: true }), Thieves.add('thief2', { x: 36.5, z: 224.6, yaw: 2.4, state: 'idle' }), Thieves.add('thief3', { x: 27.4, z: 213.4, yaw: .4, state: 'idle', lamp: true })];
      },
      *run(S) {
        const [a, b, c] = S.men; Thieves.shoot = false; S.note('We had a full year of that. Wood to the roof, meat on the hook.', .5); S.note('I thought we were ready for anything.', .3);
        yield* S.reach('Check on the sheep before dark', { x: 14.5, z: 231.5 }, 3.4, { small: 'The pen is that way', each: (dt, d) => { if (d < 12 && !S.heard) { S.heard = true; Dog.set('task', { pose: '', face: { x: 31, z: 220 }, ears: 1 }); Sound.growl(Dog.x, Dog.z, 1.2, 1.8); Hud.hear(31, 220); S.note('{He} stopped dead. {He} never once growled at sheep.'); } } });
        S.heard = false; S.freeze(); Hud.goal(''); Music.play('tense'); const m = Man.b, y = groundY(14, 231);
        yield* S.cut(() => { Man.put(14.6, 230.6, headingTo(14.6, 230.6, 31, 220)); Dog.put(15.9, 229.2, headingTo(15.9, 229.2, 31, 220)); Dog.set('task', { pose: 'stalk', look: () => Dog.headOf(a.b), ears: -1 }); a.tell(25.4, 223, 1.1, { look: m }); b.tell(28.6, 219.2, 1, { look: m }); c.tell(22, 217, 1.1, { look: m }); const p = S.by(m, -2.1, -1.05); S.shot({ pos: [p.x, y + 1.75, p.z], look: [25, y + 1.2, 222], pos2: [p.x + .5, y + 1.7, p.z - .35], secs: 14, fov: 40 }); }, .6);
        yield* S.say('The men from the bridge were standing in my pen like they had paid for it.'); const g = S.by(a.b, 1.5, .5), glow = S.lamp(g.x, a.b.y + 1.3, g.z, 26, 0xffb066, 8); S.shot({ pos: [21.4, y + 1.55, 226.6], look: () => [a.x, a.b.y + 1.42, a.z], pos2: [21.9, y + 1.55, 226.2], secs: 9, fov: 32 }); yield* S.say("'Toll went up. It is sheep now.'"); yield* S.say("'That is a good dog, too. You could trade a dog like that for a year of food.'");
        const q = S.by(m, 2.5, -.9), q2 = S.by(m, 2.3, -.8), l = S.by(m, 3.4, -2.2); FX.drop(glow); const lamp = S.lamp(l.x, m.y + 2.1, l.z, 60, 0xffc08a, 16); S.shot({ pos: [q.x, m.y + 1.5, q.z], pos2: [q2.x, m.y + 1.52, q2.z], look: () => [m.x, m.y + 1.46, m.z], secs: 9, fov: 30 }); yield* S.say('I told him {he} was not for sale.'); FX.drop(lamp);
        const lit = S.lamp(g.x, a.b.y + 1.3, g.z, 26, 0xffb066, 8); S.shot({ pos: [21.6, y + 1.6, 226.4], look: () => [a.x, a.b.y + 1.42, a.z], pos2: [22.3, y + 1.6, 225.7], secs: 6, fov: 30 }); S.say_('He told me he was not buying.'); yield 1.5; a.set('aim'); a.hold = 99; Sound.click(a.x, a.z); yield 1.5; FX.drop(lit);
      },
      music: 'cold',
    },
    { // ---- under fire, to the brush
      set(S) {
        S.scene({ season: 'lateFall', hour: 'dusk', man: [14.6, 230.6, -2.4], dog: [13.6, 229, -2.4], bandana: true, cmds: ['call', 'low'] }); twelve(true, true); Build.gates.pen.set(true, true);
        S.live({ air: .24, hunger: .04, man: { health: 90, warm: 75, food: 55 }, dog: { health: 95, warm: 85, food: 55 }, pack: { wood: 3, food: 3, cord: 2 } }); S.men = [Thieves.add('thief1', { x: 25.4, z: 223, yaw: -.9, lamp: true, state: 'idle' }), Thieves.add('thief2', { x: 28.6, z: 219.2, yaw: -.8, state: 'idle' }), Thieves.add('thief3', { x: 22, z: 217, yaw: -.6, lamp: true, state: 'idle' })];
      },
      *run(S) {
        Cam.end(); S.freeze(false); S.allow('call', 'low'); Man.stop(); Dog.set('follow'); Cam.behind(Man.b, 0); Cam.yaw = -2.5; Music.play('chase'); underFire(S); for (const t of S.men) t.set('chase'); Thieves.shoot = true; Thieves.wake(); Thieves.ease = 1.5; Thieves.warn = 3; Thieves.keep = 16; Man.hits = 0; Sound.shot(S.men[0].x, S.men[0].z); FX.flash(S.men[0].x, S.men[0].b.y + 1.5, S.men[0].z); Cam.kick = .8; Dog.bark();
        yield* S.reach('Run! Get to the thick brush', { x: 14.2, z: 101.7 }, 4, { small: 'Hold Shift to run. Trees stop bullets', via: [[14, 230], [2, 212], [-9, 190], [-2, 170], [5, 150], [16, 130], [24, 118], [17, 106], [14.2, 101.7]], lines: [[.1, 'We ran for the trees.'], [.42, 'They were shooting at me and never at {him}. {He} was worth something.'], [.75, 'I knew every stump in those woods. They did not.']] });
        S.freeze(); S.goal(''); Thieves.shoot = false; Music.play('tense'); yield* S.out(.7); Thieves.clear(); Man.put(14.2, 101.9, Math.PI); Dog.put(15, 102.3, Math.PI); Dog.set('stay', { x: 15, z: 102.3 }); houseFire(S); const y = groundY(-9, 238), t = Thieves.add('thief2', { x: -3.6, z: 246.2, yaw: .3, state: 'told' }); t.look = { x: 0, z: 259 };
        S.shot({ pos: [-10.5, y + 1.5, 235], pos2: [-9.3, y + 1.35, 236.6], look: [-.4, y + 2.6, 257], secs: 10, fov: 46 }); yield .3; S.fadeTo(0, .9); yield 1; yield* S.tell('They lit my house on their way out.', 'Five years I kept that house up. Now I had what was on my back.'); yield* S.out(.9); Cam.end(); S.freeze(false);
      },
    },
    { // ---- not a sound
      fresh: true, music: 'sneak',
      set(S) {
        S.scene({ season: 'lateFall', hour: 'night', man: [14.2, 101.8, .4], dog: [15, 102.4, .2], bandana: true, cmds: ['low'], yaw: .35 }); Man.low = true; glowAtHome(S); Dog.set('stay', { x: Dog.x, z: Dog.z }); Dog.patience = 1e9;
        S.live({ air: .34, hunger: .03, man: { health: 75, warm: 62, food: 50 }, dog: { health: 95, warm: 75, food: 50 }, pack: { wood: 3, food: 3, cord: 2 } }); S.noPack = true; Thieves.watch = true; Thieves.shoot = false;
        const walk = (n, x, z, pts, lamp) => { const t = Thieves.add('thief' + n, { x, z, yaw: Math.PI, lamp, route: pts, walk: 1.75, range: 17 }); t.oneWay = true; return t; };
        S.men = [walk(1, 27, 137, [[23.5, 113, 1.5], [21, 100, 4.5, -1.6], [30, 92, 1], [41, 120, .1], [36, 160, .1]], true), walk(2, 9, 141, [[4, 118, 2], [5.5, 106, 4, 1.4], [-4, 98, 1], [-10, 125, .1], [-4, 160, .1]], false), walk(3, 20, 149, [[16, 124, 3], [23, 121, 4, -2.6], [30, 132, .1], [30, 164, .1]], true)];
      },
      *run(S) {
        let nerve = .35, told = 0, t = 0; S.goal('Keep {him} quiet', null, 'Stay low. Hold G to hold {him}'); Hud.want = 'pet'; S.hint = { press: 'pet', hold: true, low: true }; S.note('We got down in the brush and I put my arm over {him}.', .5);
        const lines = [[9, "'He went to ground somewhere.'"], [15, "'So let him. The cold will do it for us.'"], [21, "'I want that dog.'"]];
        yield dt => {
          t += dt; const held = G.time - Dog.heldAt < .25, near = S.men.reduce((a, q) => (q.gone ? a : Math.min(a, gap(q.b, Man.b))), 99); nerve = clamp(nerve + dt * (held ? -.35 : near < 16 ? .17 : .08)); Dog.b.earsGoal = -1; Hud.goal('Keep {him} quiet', nerve > .62 ? '{He} is about to whine. Hold {him}!' : 'Stay low. Hold G to hold {him}');
          if (nerve > .55 && G.time - told > 1.6) { told = G.time; Dog.whine(.25); } if (lines.length && t > lines[0][0]) S.say_(lines.shift()[1]);
          if (nerve >= 1) { Dog.bark(1); for (const q of S.men) { q.last = { x: Man.x, z: Man.z }; q.set('lured'); } S.fail('{He} barked, and that was that. Hold {him} close.'); return true; }
          if (far(Man.x, Man.z, 14.2, 101.7) > 9 && near < 30) { S.fail('Stay down in the brush until they are gone.'); return true; } return t > 24 && near > 24;
        };
        if (S.failing) return; Thieves.watch = false;
      },
    },
    { // ---- he bolts
      set(S) {
        S.scene({ season: 'lateFall', hour: 'night', man: [14.2, 101.8, .4], dog: [15, 102.4, .2], bandana: true, cmds: ['low'], yaw: .35 }); Man.low = true; glowAtHome(S); Dog.set('stay', { x: Dog.x, z: Dog.z }); Dog.patience = 1e9; S.noPack = true;
        S.live({ air: .34, hunger: .03, man: { health: 75, warm: 60, food: 50 }, dog: { health: 95, warm: 72, food: 50 }, pack: { wood: 3, food: 3, cord: 2 } });
      },
      *run(S) {
        S.goal(''); Hud.want = ''; S.hint = { wait: true }; yield 1.4; const x = 33, z = 131; Sound.shot(x, z); FX.flash(x, groundY(x, z) + 1.5, z); Cam.kick = 1; FX.chips(15.6, groundY(15.6, 101) + .6, 101, 0x6e5641, 12); Sound.zing(15, 101); Thieves.clear(); const spot = { x: -20.4, z: 48.6 }; Dog.noHug = true; Dog.whine(1.2); Dog.set('task', { x: 6, z: 84, speed: 10, stop: 1.2, pose: '', ears: -1, then: () => { Dog.put(spot.x, spot.z, 1); Dog.set('task', { pose: 'cower', ears: -1 }); Dog.noHug = false; } });
        yield* S.say('One of them put a round into the brush for luck. {n} was gone before I could grab {him}.'); S.allow('low', 'call'); if (far(Dog.x, Dog.z, spot.x, spot.z) > 2) { Dog.put(spot.x, spot.z, 1); Dog.set('task', { pose: 'cower', ears: -1 }); } Dog.noHug = false; Man.low = false;
        const answer = () => setTimeout(() => { if (Story.at === 3 && Dog.b) { Dog.whine(1.5); Hud.hear(Dog.x, Dog.z); } }, 1500); S.onCall = answer; yield* S.order('call', 'Whistle for {n}', { small: 'Press F' }); yield 1.7; yield* S.say('Nothing. Then a whine, way off in the dark.');
        let t = 0; S.goal('Find {him}', null, 'Whistle with F. The ripple shows where the whine came from'); S.hint = () => ({ to: Dog.b }); S.note('I kept off the trail and I kept my voice down.', 4); yield dt => { t += dt; if (t > 38 && !Hud.spot) Hud.mark({ x: Dog.x, z: Dog.z, r: 2 }); return gap(Man.b, Dog.b) < 2.4; }; S.onCall = null; Hud.mark(null);
        yield* S.hold(3.2, 'Hold {him} until {he} stops shaking'); Dog.scared = 0; Dog.set('follow'); Dog.trust = Math.max(Dog.trust, 74); yield* S.say('I told {him} I was not mad. I told {him} some other things too.');
      },
    },
    { // ---- a night with no fire
      set(S) {
        S.scene({ season: 'lateFall', hour: 'night', man: [-19.2, 47.4, -.8], dog: [-20.4, 48.6, 2.2], bandana: true, cmds: ['call', 'low', 'stay'] }); glowAtHome(S); S.live({ air: .52, hunger: .03, man: { health: 75, warm: 56, food: 45 }, dog: { health: 90, warm: 66, food: 45 }, pack: { wood: 3, food: 3, cloth: 1, cord: 2 } });
      },
      *run(S) {
        S.allow('call', 'low', 'stay'); S.noPack = false; Sky.look('lateFall', 'night', 8, { falling: .45, wind: 1 }); Needs.air = .52; if (Pack.cord < 1) Pack.cord = 1; if (Pack.cloth < 1) Pack.cloth = 1; Wild.start({ rabbitsMax: 0, fish: false, sleepy: false, dig: false }); Needs.onDown = () => S.fail('The cold got us. Find wood fast, and hold {him} to stay warm.');
        const r = makeRandom(31); for (let i = 0; i < 9; i++) { const a = i * 2.4, d = 6 + r() * 11, x = -17 + Math.cos(a) * d, z = 46 + Math.sin(a) * d; if (riverGap(x, z) > 5) Spots.drop('stick', x, z); }
        S.note('No fire. They would have seen it for miles.', .3); S.note('So it had to be a roof, and each other.', .3); yield* S.gather('wood', 6, 'Gather wood for a shelter', 'stick', { small: 'You are losing heat. Hold G with {him} to warm up' });
        yield* S.camp('Tarp shelter', 'Put up a tarp', 'Press B to open your pack'); yield 1; const h = Wild.shelters[Wild.shelters.length - 1] || { x: Man.x, z: Man.z }; Dog.come(); yield* S.reach('Get under it', { x: h.x, z: h.z }, 1.7); S.note('Branches and dirt. I have paid for worse rooms.');
        yield* S.hold(6, 'Hold {him} close until the shaking stops', 'Hold G'); S.freeze();
        yield* S.cut(() => { Needs.stop(); Wild.on = false; Acts.clear(); const s = Wild.shelters[Wild.shelters.length - 1], yaw = s ? s.yaw : 0; if (s) Man.put(s.x + Math.sin(yaw) * .1, s.z + Math.cos(yaw) * .1, yaw); Man.pose('sit', 'hug'); Man.b.snap(); Man.busy = 99; const m = Man.b, y = m.y, p = S.by(m, .35, .58), q = S.by(m, 3.1, -.5), q2 = S.by(m, 2.75, -.3), l = S.by(m, 7, 2), k = S.by(m, .2, .25), w = S.by(m, 4, -.5); Dog.put(p.x, p.z, m.yaw + .1); Dog.set('task', { pose: 'lie', ears: 1, look: () => new V3(w.x, y + .8, w.z) }); Dog.b.setPose('lie'); Dog.happy = Dog.tired = 0; m.lookAt = Dog.headOf(Dog.b); S.lamp(l.x, y + 3.6, l.z, 125, 0xa9c2f0, 24); Sky.look('lateFall', 'night', 0, { falling: .45, wind: .6, snow: 0 }); S.shot({ pos: [q.x, y + .62, q.z], pos2: [q2.x, y + .60, q2.z], look: [k.x, y + .42, k.z], secs: 12, fov: 35 }); }, 1.1);
        yield* S.tell('I counted what we had left.', 'An axe. A pack. Two boots, four paws.', 'I slept maybe an hour. {He} did not sleep at all.');
      },
    },
    { // ---- the bridge
      fresh: true, music: 'tense',
      set(S) {
        S.scene({ season: 'lateFall', hour: 'dawn', sky: { snow: .25, falling: .3 }, man: [-14, 50, 2.6], dog: [-12.8, 49.4, 2.6], bandana: true, cmds: ['call'], burnt: true }); Wild.addShelter(-15.4, 51.6, 2.5, true); Man.crumbs = [];
        S.live({ air: .3, hunger: .03, man: { health: 70, warm: 45, food: 40 }, dog: { health: 85, warm: 60, food: 40 }, pack: { food: 2, cord: 1 } }); S.men = [Thieves.add('thief1', { x: -27, z: 97, yaw: 2.9, state: 'idle' }), Thieves.add('thief3', { x: -20, z: 101, yaw: 2.9, state: 'idle' })];
      },
      *run(S) {
        const B = Build.span, [a, b] = S.men; S.noPack = true; yield .6; Dog.set('task', { pose: '', face: a.b, ears: 1 }); Dog.bark(1); Hud.hear(a.x, a.z); yield 1; Dog.bark(1); S.say_('{He} heard them before I did.'); yield 1.3; Dog.set('follow'); Music.play('chase'); Sound.shot(a.x, a.z); FX.flash(a.x, a.b.y + 1.5, a.z); Cam.kick = .7;
        underFire(S, 8); Thieves.shoot = true; Thieves.wake(); Thieves.ease = 2; Thieves.warn = 99; Thieves.keep = 30;
        yield* S.reach('Get to the bridge', { x: B.x, z: B.zS + 2.6 }, 3, { via: [[-14, 50], [-14, 46], [-7, 35], [0, 26], [8, 18], [B.x, B.zS + 2.6]], lines: [[.35, 'If we got across, I could cut it behind us.']] });
        Thieves.keep = 34; S.say_('That bridge holds one at a time. I hung it myself, out of old power line, so I would know.'); Dog.set('task', { x: B.x + .5, z: B.zS + 2.3, stop: .4, pose: '', look: () => Dog.headOf(Man.b) }); yield .9; Dog.set('follow'); S.allow('stay');
        yield* S.order('three', 'Tell {him} to stay', { small: 'Press 3', or: () => Man.z < B.zS - .5 }); yield .25; Dog.pending = null; Dog.set('stay', { x: Dog.x, z: Dog.z }); Dog.patience = 1e9; if (Dog.z < B.zS + 1.2 || far(Dog.x, Dog.z, B.x, B.zS + 2) > 4) Dog.put(B.x + .5, B.zS + 2.2, Math.PI); Dog.set('stay', { x: Dog.x, z: Dog.z }); Dog.patience = 1e9; Dog.b.strike('sit'); S.allow(); S.note('{He} was shaking all over. {He} sat.');
        let hat = false, sway = 0; S.goal('Cross the bridge', { x: B.x, z: B.zN, r: 1 }, 'Then whistle for {him}'); S.hint = { to: { x: B.x, z: B.zN - 1 }, run: false };
        yield dt => { if (Man.z < B.zS - 1.4 && !hat) { hat = true; Sound.shot(a.x, a.z); Sound.zing(Man.x, Man.z); Cam.kick = 1; Man.setHat(false); S.cap = S.prop(Thing.hat(), B.x + 2.1, B.zS + 1.5, .7); S.note('The first shot took my hat off.'); } if (Man.z < B.zS - 4) { sway -= dt; if (sway < 0) { sway = 1.5; B.sway = 1; Sound.creak(Man.x, Man.z); } } return Man.z < (B.zN * .55 + B.zS * .45); };
        S.freeze(); S.goal(''); Hud.mark(null); S.hint = null; Sound.shot(b.x, b.z); Cam.kick = 1; Sound.crack(Man.x, B.zS, 1.2); B.sway = 1; Dog.bark(1); const y = 15, h = groundY(B.x, 16.4); S.chat = []; Hud.hush(); Dog.put(B.x + .62, B.zS + 1.9, headingTo(B.x + .62, B.zS + 1.9, B.x, Man.z)); S.shot({ pos: [B.x, h + 1, 16.4], pos2: [B.x + .06, h + .95, 15.8], look: [B.x + .1, Dog.b.y + .5, 2], secs: 9, fov: 25 }); yield 1.15;
        Music.play('sad'); Man.b.hands('up'); Build.crackBridge(); Sound.crack(Man.x, Man.z, 1.4); const drop = y - groundY(Man.x, Man.z); Man.b.y = groundY(Man.x, Man.z); Man.b.air = drop; Man.hop = 0; Dog.b.strike(''); Dog.bark(1); yield () => Man.b.air < (waterY(Man.x, Man.z) - Man.b.y) + .2; Sound.splash(Man.x, Man.z, 1.4); FX.splash(Man.x, waterY(Man.x, Man.z), Man.z, 40, 1.8); Man.b.root.visible = false; Man.b.air = 0; yield .5; Dog.bark(1); yield .7;
        S.shot({ pos: [Dog.x - .7, Dog.b.y + .72, Dog.z - 2.2], pos2: [Dog.x - .6, Dog.b.y + .7, Dog.z - 1.75], look: () => [Dog.x, Dog.b.y + .52, Dog.z], secs: 8, fov: 40 }); Dog.set('task', { pose: '', face: { x: B.x, z: -3 }, ears: 1, look: () => new V3(B.x + 1, 4, -4) }); yield .9; Dog.whine(1.2); yield* S.say('The last thing I told {him} was stay.', 4.2); yield .5;
      },
    },
  ],
});
