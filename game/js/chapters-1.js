'use strict';
/* Chapters 1 and 2: the pup, and his first flock. */

/* Split one log at the chopping block. */
function* splitLog(S, goal, small) {
  const B = Build.block, log = S.prop(Thing.round(), B.x, B.z, 0, B.y);
  yield* S.use('Hold to split the log', { x: B.x, z: B.z }, { hold: 1.2, r: 1.75, during: dt => Wild.swing(dt, B), goal, small, up: 1.5 });
  S.unprop(log); Sound.crack(B.x, B.z, .6); FX.chips(B.x, B.y + .2, B.z, 0xc9a878, 12);
  for (const s of [-1, 1]) S.prop(Thing.half(), B.x + s * rand(.5, .8), B.z + rand(-.3, .4), s * rand(.3, 1.2));
}

CHAPTERS.push({
  title: 'Pup', line: 'April. One man, one cabin, twelve sheep.', about: 'Somebody leaves a box on the porch.', music: 'open',
  scenes: [
    { // ---- a box on the porch
      set(S) {
        S.scene({ season: 'spring', hour: 'morning', stage: 'pup', gear: false, man: [6.7, 247.7, .9], cmds: [] }); Build.axe.visible = false;
        S.box = S.prop(Thing.box(), .9, 254.75, .12); Dog.put(.9, 254.75, Math.PI); Dog.b.root.visible = false; Dog.frozen = true; Dog.set('task', { pose: 'sit' });
      },
      *run(S) {
        const c = 'Split the firewood', whine = () => { Sound.whine(.9, 254.7, .5, 1.4); Hud.hear(.9, 254.7); };
        S.note('Winter runs seven months up here. The other five, you get ready for it.', .8);
        yield* splitLog(S, c, '0 of 3'); yield .5; S.note('Last winter I ran out of wood in March. I burned the chairs.', .5); yield* splitLog(S, c, '1 of 3'); yield .5; yield* splitLog(S, c, '2 of 3'); Man.stop(); yield .8;
        whine(); yield 1.3; S.note('Something whined on my porch.'); whine(); let t = 2.5;
        yield* S.reach('See what is on the porch', { x: .9, z: 253.8 }, 1.7, { each: dt => { t -= dt; if (t < 0) { t = 3; whine(); } } });
        yield* S.use('Look in the box', { x: .9, z: 254.7 }, { goal: 'Look in the box', up: .9 });
        S.freeze(); Hud.goal(''); const y = Build.homeY, eye = [.15, y + .92, 252.95], show = () => { Dog.make('pup'); Dog.madeFor = JSON.stringify(Game.dogInfo); Dog.put(.9, 254.72, Math.PI + .25); Dog.set('task', { pose: 'sit', look: () => new V3(...eye), ears: 1 }); Dog.b.setPose('sit'); };
        yield* S.cut(() => { Man.put(2.5, 254, -1.3); Man.pose('kneel', 'easy'); Man.b.snap(); Dog.b.root.visible = true; show(); Cam.shot({ pos: eye, look: () => [innerWidth > 700 ? .42 : .9, y + (innerWidth > 700 ? .24 : -.08), 254.72], fov: 40 }); }, .5);
        yield* S.say('Somebody had left a box by my door. No tracks. No name.'); Dog.whine();
        let done = false; Maker.open(() => { show(); Dog.b.tiltGoal = pick([-.3, .3]); if (Math.random() < .4) Dog.whine(.7); }, () => { done = true; }); S.hint = { maker: true }; yield () => done; S.hint = null; S.save(); Dog.b.tiltGoal = 0; Dog.bark(.8);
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
        S.note('One night was three weeks ago.', .5); yield 3.4; S.note('A pup up here gets lost, or gets eaten, unless he knows two things.');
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
        yield* S.reach('Follow the smell', spot, 9.5, { small: 'Follow the ribbon in the air' }); Scent.remove('sheep'); S.note('{He} had never seen a sheep.');
        yield* S.barks(2, 'Tell them who is in charge', 'Bark with F'); yield .8; S.note('Ten of them, each one ten times {his} size. They moved.'); yield 3;
        S.goal('Get around behind them', null, 'They move away from you'); S.hint = { to: { x: -46, z: 198 }, run: true }; yield () => Dog.x < -38 || Dog.z < 197 || S.time > 200; yield* S.barks(2, 'Bark at them again', 'F'); yield 2.2; S.goal('');
        yield* S.say("That's when I saw what {he} was for."); yield* S.say('I quit calling {him} a guest.');
      },
    },
    { // ---- the first cold night
      fresh: true, later: 'May. One last storm', music: 'night',
      set(S) {
        S.scene({ season: 'spring', hour: 'night', stage: 'pup', sky: { snow: .5, wind: 1 }, storm: .45, man: [-4.8, 245, -.8], dog: [-4, 244.4, -.8], cmds: ['call'] }); S.stormGoal = .5;
        S.live({ exact: true, air: .34, hunger: .05, man: { health: 80, warm: 62, food: 38 }, dog: { health: 80, warm: 58, food: 38 }, pack: { food: 2 } }); Wild.start({ rabbitsMax: 0, fish: false, sleepy: false, dig: false, regrow: true }); const Y = Build.yardFire; S.pit = S.fire(Y.x, Y.z, { ring: true, fuel: .12, power: 40 }); S.pit.level = .2; Flock.make([[-14, 236, 5, 2]], {}); for (const s of Flock.all) s.rest = true;
        Needs.onDown = () => S.fail('The cold got us. Stay close to the fire.');
      },
      *run(S) {
        const f = S.pit, fires = ['Light the fire', 'Put wood on the fire']; S.note('The ewes were lambing, so I slept out with them. {n} would not stay inside.', .5); yield 1;
        yield* S.gather('wood', 4, 'Find wood before the fire dies', 'stick', { small: 'Press E to pick it up' }); S.note('Three things keep you alive out here. Fire is the first.');
        yield* S.camp(fires, 'Get the fire going', 'Stand by the fire and press E', { fire: true }); yield .7; if (Pack.wood > 0 && f.fuel < 5) yield* S.camp('Put wood on the fire', 'Put more wood on', 'It has to last', { fire: true, or: () => Pack.wood < 1 }); f.fuel = Math.max(f.fuel, 4);
        S.note('Food is the second.'); yield* S.camp('Split a meal', 'Split a meal', 'You two eat from the same pack', { fire: true }); yield 1.4;
        S.stormGoal = 1; Sound.swish(Man.x, Man.z); Needs.air = .7; S.note('Then the wind came up and took the heat right out of the fire.'); const t0 = G.time; S.hint = { wait: true }; yield dt => { f.heat = Math.max(.04, f.heat - dt * .3); return G.time - t0 > 6; }; Dog.whine(); Dog.set('task', { pose: 'cower', ears: -1, look: () => Dog.headOf(Man.b) }); Needs.dog.warm = Math.min(Needs.dog.warm, 34); Needs.man.warm = Math.min(Needs.man.warm, 44); S.note('{He} was shaking.');
        yield* S.hold(9, 'Hold {him} inside your coat', 'Stand next to {him} and hold G. It warms you both', { each: (dt, t) => { Needs.dog.warm = Math.max(Needs.dog.warm, 34 + t * 4); Needs.man.warm = Math.max(Needs.man.warm, 44 + t * 3); } }); S.note('The third one is not being alone.'); yield 3.4;
        yield* S.cut(() => { S.stormGoal = Sky.storm = 0; Needs.stop(); Wild.stop(); Sky.look('spring', 'dawn', 0, { snow: .55 }); Man.put(-5.6, 246.1, -.9); Man.b.hands('hug').stand('sit'); Man.b.snap(); Man.frozen = Dog.frozen = true; Man.fixed = null; Man.busy = 99; const p = S.by(Man.b, .52, .1); Dog.put(p.x, p.z, Man.b.yaw + 1.9); Dog.set('task', { pose: 'sleep' }); Dog.b.setPose('sleep'); f.fuel = .5; f.on = true; Music.play('open'); const y = groundY(-5.6, 246.1); Cam.shot({ pos: [-8.6, y + 1.15, 243.4], pos2: [-8, y + .95, 243.9], look: [-5.5, y + .62, 246.2], secs: 9, fov: 40 }); }, 1.4);
        yield* S.tell('We were both still there in the morning.', 'After that {he} was my dog. Or I was {his} man. Same job.'); Man.busy = 0;
      },
    },
  ],
});
