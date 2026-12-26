'use strict';
/* Chapters 4 to 6: the dog on his own, the man looking for him, and the winter the two of them get through. */

/* A point in the direction of something far away, but close enough to hear a sound from it. */
const toward = (p, q, d) => { const l = far(p.x, p.z, q.x, q.z) || 1, k = Math.min(1, d / l); return { x: lerp(p.x, q.x, k), z: lerp(p.z, q.z, k) }; };

/* The dog by himself, with the man's cap in his mouth. */
function alone(S, o = {}) {
  S.noTrail = S.noPack = true; const { hat, ...rest } = o; S.live({ exact: true, withMan: false, air: .26, hunger: .05, dog: { health: 85, warm: 82, food: 45 }, pack: {}, ...rest }); aloneDown(S); if (hat !== false) Dog.bite(Thing.hat());
}
function aloneDown(S) { Needs.onDown = () => S.fail('{He} had to lie down for a while. Eat, and keep out of the wind.'); }

/* Three men with lanterns, looking for a dog worth money. They want him alive, so they use a rope and not a rifle. */
function searchers(S) {
  if (!Thieves.all.length) {
    const add = (n, x, z, route) => Thieves.add('thief' + n, { x, z, yaw: Math.PI, lamp: true, route, walk: 1.55, range: 21 });
    add(1, 2, 68, [[0, 46, .1], [5, 27, 1.5], [11, 18, 6, Math.PI], [1, 26, .1], [-8, 44, 3], [0, 46, .1]]);
    add(3, -8, 72, [[-7, 48, .1], [-3, 31, 3], [-17, 31, 4, -1.6], [-32, 35, 2], [-15, 41, .1]]);
    add(2, -70, 38, [[-62, 31, 2], [-84, 26, 5, Math.PI], [-99, 24, 2], [-74, 31, .1]]);
  }
  Thieves.grab = true; Thieves.shoot = Thieves.watch = false;
  Thieves.onGrab = (what, t) => { if (what === 'seen') { S.say_("'There {he} is! Get the rope!'"); Hud.goal('Run!', 'Hold Shift. You are faster than they are'); } else if (what === 'lost') S.say_("'Forget it. {He} is gone.'"); else S.fail('They got a rope on {him}. Stay low, or outrun them.'); };
}
/* The way the deer go: along the edge of the gorge to a tree that fell across it. */
const DEER = [[11, 9], [-8, 4], [-28, -3], [-50, -9], [-78, -18], [-108, -20], [-140, -15], [-168, -13], [-190, -15], [-204.6, -22]];
const PINE = { x: -150, z: -239.3 }, GULLY = { x: -91, z: -170.4 };

CHAPTERS.push({
  title: 'Left Behind', card: { season: 'firstSnow', hour: 'night', pos: [38, 4, 14], pos2: [35, 3.8, 14], at: [14, .6, -3], broken: true, storm: .15 }, line: 'I was not there for this part.', about: 'Play as the dog, alone, on the wrong side of the river.', music: 'sad',
  scenes: [
    { // ---- stay
      set(S) {
        S.scene({ season: 'firstSnow', hour: 'morning', dog: [14.5, 11.9, Math.PI], bandana: true, broken: true, burnt: true, as: 'dog', cmds: [], pitch: .1 });
        S.cap = S.prop(Thing.hat(), 15.9, 11.1, .7); alone(S, { hat: false }); S.noSmell = true;
      },
      *run(S) {
        const spot = { x: 14.5, z: 11.9 }, y = Dog.b.y; Dog.pose_ = 'sit'; S.note('But I read the tracks after, and I know my dog.', .5); S.goal('Stay', null, 'It was the last thing he told you'); S.hint = { wait: true }; yield 5.5; Dog.pose_ = '';
        const echo = () => { const p = G.time; S.onTick = () => { if (G.time - p > .85) { Sound.bark(12, -46, 1, .7); S.onTick = null; } }; }; Dog.ears.push(echo); yield* S.barks(3, 'Call for him', 'Bark with F'); yield 1.2; S.note('Nothing came back but {his} own voice.'); let t = 0;
        S.goal('Stay', { ...spot, r: 3, up: .3 }, 'He will come back'); S.hint = { wait: true }; yield dt => { t += dt; return t > 6; }; Dog.ears = []; S.freeze();
        const pass = (hour, pose, sky, side) => () => { Sky.look('firstSnow', hour, 0, sky); Dog.put(spot.x, spot.z, Math.PI + .1); Dog.pose_ = pose; Dog.b.setPose(pose); S.goal(''); Hud.mark(null); S.eyesGoal = 0; U.uDogEyes.value = 0; S.shot({ pos: [spot.x + side, y + 1.15, spot.z + 3.4], pos2: [spot.x + side * .85, y + 1.05, spot.z + 3], look: [spot.x - side * .25, y + .55, spot.z - 2], secs: 8, fov: 42 }); };
        yield* S.cut(pass('noon', 'sit', { falling: .5 }, 1.5), .7); yield* S.say('Noon came. {He} stayed.'); yield* S.cut(pass('dusk', 'lie', { falling: .7, snow: .8 }, -1.4), .7); yield* S.say('Dark came. {He} stayed.');
        yield* S.cut(() => { Cam.end(); Sky.look('firstSnow', 'night', 0, { falling: .35, snow: .85 }); Dog.pose_ = ''; S.eyesGoal = 1; U.uDogEyes.value = 1; Cam.behind(Dog.b, 0); searchers(S); Music.play('sneak'); }, .8); S.freeze(false); const a = Thieves.all[0]; Sound.growl(Dog.x, Dog.z, .8, 1); Hud.hear(a.x, a.z); S.note('Then lanterns, coming down through the trees.'); yield 1.6;
        yield* S.use('Take his hat', { x: 15.9, z: 11.1 }, { goal: 'Take his hat', small: 'They came back for you', r: 1.7, up: .5 }); S.unprop(S.cap); Dog.bite(Thing.hatLimp()); Sound.cloth(Dog.x, Dog.z); S.note('Good dogs stay.'); S.note('The best ones know when not to.');
      },
    },
    { // ---- three lanterns and a rope
      music: 'sneak',
      set(S) { S.scene({ season: 'firstSnow', hour: 'night', sky: { falling: .35, snow: .85 }, dog: [15.2, 11.4, -2.2], bandana: true, broken: true, burnt: true, as: 'dog', cmds: ['low'] }); alone(S); searchers(S); },
      *run(S) {
        S.allow('low'); S.noSmell = false; Scent.add('deer', DEER, 0x7fb4ff); let t = 0; S.goal('Smell for another way across', null, 'Hold R'); S.hint = { press: 'smell', hold: true }; yield dt => { if (Dog.sniffing) t += dt; return t > .9; }; const small = 'Follow the blue scent. Get low with C near the lanterns';
        S.note('A deer had gone by. Deer always know a way over.'); S.goal('Find another way over the river', { x: -204, z: -20, r: 6 }, small); S.hint = { to: { x: -204, z: -20 }, via: DEER, low: () => Thieves.all.some(q => far(q.x, q.z, Dog.x, Dog.z) < 24), run: () => !Thieves.all.some(q => far(q.x, q.z, Dog.x, Dog.z) < 24) };
        let past = false; yield () => { if (!past && Dog.x < -112) { past = true; S.note('They never saw where {he} went.'); Hud.goal('Find another way over the river', 'Follow the blue scent'); } return far(Dog.x, Dog.z, -204, -20) < 9; }; Hud.mark(null); Thieves.clear(); Scent.clear();
      },
    },
    { // ---- the fallen tree
      music: 'tense',
      set(S) { S.scene({ season: 'firstSnow', hour: 'night', sky: { falling: .6, snow: .9, wind: 1.2 }, storm: .3, dog: [-202, -15, -2.8], bandana: true, broken: true, burnt: true, as: 'dog', cmds: ['low'] }); alone(S, { dog: { health: 80, warm: 70, food: 36 } }); },
      *run(S) {
        S.allow('low'); S.noSmell = false; S.stormGoal = .3; const D = Dog.b, words = ['Cross the log', 'When the wind blows, get low with C']; let t = 3, g = 0, now = 'calm', shown_ = '';
        S.note('An old fir, down across the narrows. I had seen it from below. I never once wanted to walk on it.', .4); S.goal(words[0], { x: -205, z: -48, r: 1 }, words[1]); S.hint = { to: { x: -205, z: -51.5 }, via: [[-205, -22], [-205, -24.6], [-205, -48.5], [-205, -51.5]], stop: .5, run: false, low: () => now !== 'calm' };
        const say = (a, b) => { if (shown_ !== a) { shown_ = a; Hud.goal(a, b); } };
        S.onTick = dt => {
          if (S.failing) return; const on = D.z < -25.4 && D.z > -47.8 && Math.abs(D.x + 205) < .8; if (on) { Dog.drag = .42; if (!Dog.low && now === 'calm') D.x += (-205 - D.x) * dt * 1.6; }
          t -= dt; if (t < 0) { if (now === 'calm') { now = 'warn'; t = 1.15; Sound.gust(); } else if (now === 'warn') { now = 'blow'; t = 1.9; } else { now = 'calm'; t = rand(2.8, 4.4); } }
          if (now === 'calm') say(...words); else say('Get low!', Dog.low ? 'Hold on' : 'Press C'); g = step(g, now === 'blow' ? 1 : now === 'warn' ? .35 : 0, dt * 2.2); Sky.storm = .3 + g * .5;
          if (on && now === 'blow' && !Dog.low) { D.x += dt * 1.15 * g; D.tiltGoal = .3; if (Math.random() < dt * 14) FX.dust(D.x, D.y, D.z, 1); if (D.x > -204.42) { const y = groundY(D.x + .5, D.z); D.x += .5; D.air = Math.max(.1, D.y - y); D.y = y; Dog.hop = 1; Dog.whine(1.3); S.fail('The wind took {his} feet. {He} swam out, shook off, and tried again.'); } }
        };
        yield () => Dog.z < -50.3; S.onTick = null; D.tiltGoal = 0; Hud.mark(null); Sound.good(); Dog.low = false; Dog.shakeOff(); S.note('{He} was over. On my side of the river, and nobody there.');
      },
    },
    { // ---- something to eat, somewhere to sleep
      music: 'cold',
      set(S) { S.scene({ season: 'firstSnow', hour: 'night', sky: { falling: .6, snow: .9 }, storm: .3, dog: [-204.6, -53, Math.PI], bandana: true, broken: true, burnt: true, as: 'dog', cmds: ['low'] }); alone(S, { dog: { health: 78, warm: 66, food: 30 } }); },
      *run(S) {
        S.allow('low'); S.noSmell = false; S.stormGoal = .3; Needs.dog.food = Math.min(Needs.dog.food, 28); Build.logWay.on = false; Wild.start({ rabbitsMax: 6, fish: false, sleepy: false, dig: false, quick: .74 }); aloneDown(S); S.note('{He} had not eaten since the day before.', .4); yield 1;
        const close = () => Wild.rabbits.filter(r => !r.gone).sort((a, b) => gap(a, Dog.b) - gap(b, Dog.b))[0]; S.goal('Catch something to eat', null, 'Hold R to smell. Get low with C to sneak up, then run'); S.hint = () => { const r = close(); if (!r) return { to: { x: -188, z: -96 }, stop: 2 }; const d = gap(r, Dog.b); return { to: { x: r.x, z: r.z }, stop: .1, low: !r.run && d < 17 && d > 6, run: r.run || d < 6 || d > 24 }; };
        yield () => Dog.prize; Dog.prize = false; Dog.b.root.visible = true; S.hint = null; S.goal(''); Hud.pop('Got it'); yield .5; Dog.low = false; yield* S.use('Eat', () => Dog.b, { r: 99, hold: .7, goal: 'Eat', mark: false }); S.freeze(); Dog.pose_ = 'lie'; const p = S.by(Dog.b, .55), half = hareBody(); half.limp(); Dog.bite(null); S.prop(half, p.x, p.z, 1.2); half.rotation.z = 1.5; half.position.y += .05;
        for (let i = 0; i < 6; i++) { Dog.b.nod = 1; Sound.chew(Dog.x, Dog.z); yield .42; } Dog.b.nod = 0; Needs.dog.food = Math.min(100, Needs.dog.food + 34); half.scale.setScalar(.72); Dog.pose_ = ''; Dog.bite(Thing.hat()); S.freeze(false); S.note('{He} ate {his} half, left mine, and went back for the hat.'); S.note('Nobody ever told {him} the rule had stopped.', .3);
        Wild.rabbitsMax = 0; S.stormGoal = .72; Needs.air = .34; Sound.gust(); yield* S.reach('Get out of the wind', { x: PINE.x + 1.2, z: PINE.z + 1.4 }, 2.4, { small: 'Find the big pine up the slope', via: [[-198, -84], [-184, -122], [-172, -160], [-164, -200], [-159, -224], [-154, -234], [PINE.x + 1.2, PINE.z + 1.4]], lines: [[.45, 'Uphill, into the trees, away from the river. Nobody taught {him} that either.']] });
        S.freeze(); yield* S.cut(() => { Needs.stop(); Wild.stop(); S.stormGoal = Sky.storm = .35; Dog.bite(null); S.eyesGoal = 0; U.uDogEyes.value = 0; const x = PINE.x + .8, z = PINE.z + .75; Dog.put(x, z, .5); Dog.happy = Dog.tired = 0; Dog.pose_ = 'sleep'; Dog.b.setPose('sleep'); const h = S.by(Dog.b, .5, .05), y = groundY(x, z); S.prop(Thing.hat(), h.x, h.z, .4, groundY(h.x, h.z) + .01); S.lamp(x + 2.6, y + 2, z + 2.8, 14, 0xa9c4ff, 7); S.shot({ pos: [x + 2.05, y + .6, z + 1.05], pos2: [x + 1.8, y + .5, z + .92], look: [x + .08, y + .1, z + .08], secs: 10, fov: 36 }); }, 1);
        yield* S.tell('I found the spot, later on. A pine with its branches down to the snow.', '{He} slept on my hat.');
      },
    },
    { // ---- four notes
      fresh: true, music: 'open',
      set(S) { S.scene({ season: 'firstSnow', hour: 'dawn', sky: { snow: .95, falling: .1 }, dog: [PINE.x + 1.2, PINE.z + 1.1, .5], bandana: true, broken: true, burnt: true, as: 'dog', cmds: [], yaw: 1 }); alone(S, { air: .2, dog: { health: 78, warm: 58, food: 52 } }); Dog.pose_ = 'sleep'; Dog.b.setPose('sleep'); },
      *run(S) {
        const man = { x: 14, z: -20 }, blow = (d = 44) => { const p = toward(Dog.b, man, d); Sound.whistle(p.x, p.z, 1); Hud.hear(p.x, p.z); }; S.hint = { wait: true }; yield 1.8; blow(); yield .9; Dog.pose_ = 'lie'; yield 1.6; blow(); Dog.pose_ = ''; S.note('Four notes.'); S.note('It means me, wherever I am.', .2);
        S.goal('Run to him', { x: -66, z: -140, r: 3 }, 'Hold Shift'); S.hint = { to: { x: -66, z: -140 }, via: [[-150, -236], [-128, -206], [-112, -186], [-96, -170], [-66, -140]], run: true }; let t = 4; yield dt => { t -= dt; if (t < 0) { t = 4.5; blow(); } return (Dog.z > -184 && Dog.z < -157 && Dog.x > -124 && Dog.x < -60) || far(Dog.x, Dog.z, -66, -140) < 9; };
        S.freeze(); S.hint = null; Hud.mark(null); S.goal(''); Hud.hush(); S.chat = []; Music.play('cold'); Sound.crack(Dog.x, Dog.z, .8); FX.dust(Dog.x, Dog.b.y, Dog.z, 14); FX.dust(Dog.x + .6, Dog.b.y, Dog.z + .5, 14); Sound.gust(); yield .22; S.fadeNow = S.fadeGoal = 1; Hud.fade(1); yield .35; Sound.thud(Dog.x, Dog.z); Dog.whine(1.5); yield 1.5;
        Dog.bite(null); Dog.paw = .12; Dog.put(GULLY.x, GULLY.z, 1.9); Dog.pose_ = 'lie'; Dog.b.setPose('lie'); const y = Dog.b.y, h = S.by(Dog.b, .55, .35); S.prop(Thing.hat(), h.x, h.z, .5); Needs.dog.health = 38; Needs.dog.warm = 44; S.onTick = () => { Dog.drag = .015; }; S.shot({ pos: [GULLY.x + 5.2, y + 3.1, GULLY.z + 6.6], pos2: [GULLY.x + 3.2, y + 1.5, GULLY.z + 3.4], look: [GULLY.x, y + .5, GULLY.z], secs: 10, fov: 44 }); S.fadeTo(0, 1.6); yield .9;
        yield* S.tell('It looked like ground. It was just snow, holding its breath.', '{He} tried to get up. One front paw would not take it.'); Cam.end(); S.freeze(false); S.eyesGoal = 1; let k = 0, at = 0; const f = () => { k++; at = G.time; }; Dog.ears.push(f); const near = [0, 0, 40, 40, 30, 30, 20]; let told = 0;
        S.onTick = () => { Dog.drag = .015; if (k > told && k % 2 === 0 && G.time - at > 1.2) { told = k; blow(near[Math.min(6, k)]); } }; yield* S.barks(6, 'Bark until he hears you', 'Press F'); yield 1.6; S.goal(''); S.hint = { wait: true }; yield* S.tell('I was half a day away, on foot, in the snow. {He} did not know that.', 'So {he} kept barking.');
      },
    },
  ],
});

/* ---- helpers for living outside ---- */
/* Bring in enough wood for the fire to last until morning. */
function* woodForNight(S, fire, text = 'Get enough wood to last the night') {
  const at = () => fire || Wild.fires[0], names = ['Put wood on the fire', 'Light the fire']; let t = 0;
  S.hint = () => { const f = at(); return Pack.wood >= Wild.nightWood(f) ? { camp: names, to: f } : { to: S.nearest(['stick', 'log']), press: 'use', hold: true }; };
  yield dt => { t -= dt; const f = at(), need = Wild.nightWood(f), have = Pack.wood; if (t <= 0) { t = .4; const ok = have >= need, s = ok ? f : S.nearest(['stick', 'log']); Hud.goal(text, ok ? 'Now put it on the fire' : `${need - have} more`); Hud.mark(s ? { x: s.x, z: s.z, r: 1, up: .9 } : null); Camp.wants = ok ? names : []; } return need <= 0; };
  Hud.mark(null); S.hint = null; Camp.wants = []; Sound.good();
}
/* The end of a day: wood on the fire, then sleep. If the fire goes out too soon, do it again. */
function* night(S, fire, line, text) {
  if (Clock.h > 5 && Clock.h < 16.9) yield* S.cut(() => { Clock.h = 17; Clock.look = ''; Clock.show(0); }, .8); if (line) S.note(line, .5);
  do { yield* woodForNight(S, fire, text); const n = Wild.slept; yield* S.camp('Sleep until morning', 'Sleep', 'Lie down by the fire', { fire: true, or: () => Wild.slept > n }); yield () => Wild.slept > n && !Wild.busy; } while (Clock.h < 5.5 || Clock.h > 16.8); S.goal('');
}

const DRIFT = [[203, -31], [212, -32], [198, -35], [217, -33], [208, -38], [222, -30], [193, -31], [214, -41], [201, -42], [226, -36]];
/* Which way his voice comes from, quieter as he gets tired. */
function* answer(d) { yield 1.1; const p = toward(Man.b, GULLY, Math.min(d, 40)); Sound.bark(p.x, p.z, 1, lerp(.3, 1, part(40, 230, d))); Hud.hear(p.x, p.z); yield .45; Sound.bark(p.x, p.z, 1, lerp(.2, .8, part(40, 230, d))); }
/* The dog where he fell, waiting. */
function inGully(S) { Dog.put(GULLY.x, GULLY.z, 1.9); Dog.b.root.visible = true; Dog.paw = .12; Dog.b.tie(false); Dog.set('task', { pose: 'lie', ears: -.4 }); Dog.b.setPose('lie'); const h = S.by(Dog.b, .51, .02); S.hat = S.prop(Thing.hat(), h.x, h.z, .5); }

CHAPTERS.push({
  title: 'Find Him', card: { season: 'firstSnow', hour: 'gray', pos: [180, 1.3, -14], pos2: [183, 1.3, -14.5], at: [214, .8, -27] }, line: 'The day before. A mile down the river.', about: 'Get warm, get moving, and follow his voice.', music: 'cold',
  scenes: [
    { // ---- wet and cold
      set(S) {
        S.scene({ season: 'firstSnow', hour: 'golden', man: [201.3, -17.5, -.9], hat: false, broken: true, burnt: true, cmds: [], yaw: 2.9 }); S.live({ exact: true, withDog: false, air: .44, hunger: .05, man: { health: 48, warm: 34, food: 40 }, pack: { cord: 1, food: 1 } }); Needs.wet = 1;
        Clock.start({ day: 0, h: 15.1, season: 'firstSnow' }); Wild.start({ rabbitsMax: 2, fish: false, dig: false, regrow: true, noDays: true }); for (const [x, z] of DRIFT) Spots.drop('stick', x, z); Needs.onDown = () => S.fail('The cold got me. Wood first, then fire, and fast.');
      },
      *run(S) {
        const m = Man.b, y = m.y; S.freeze(); m.lie = m.lieGoal = m.sprawl = 1; Sound.splash(201, -15, .5); S.shot({ pos: [202.4, y + .82, -14.4], pos2: [202.1, y + .66, -15], look: [201.2, y + .08, -17.3], secs: 10, fov: 40 }); yield 1.6;
        yield* S.tell('The river kept me for a mile. Then it spit me out.', 'I had an axe, a pack, and one boot full of water.'); Cam.end(); m.lieGoal = 0; yield 1.5; m.sprawl = 0; S.freeze(false); S.note('Wet and cold will kill you in about half an hour. I had used up ten minutes of it.', .2);
        yield* S.gather('wood', 4, 'Find dry wood', 'stick', { small: 'You are soaked. Be quick' }); yield* S.camp('Make a fire here', 'Make a fire', 'Press B'); yield 1.2; const f = Wild.fires[Wild.fires.length - 1] || Wild.light() || { x: Man.x, z: Man.z }; f.fuel = Math.max(f.fuel || 0, 5);
        yield* S.until_('Get warm', () => Needs.man.warm > 66, { spot: { x: f.x, z: f.z, r: 2.2 }, small: 'Stay right next to the fire' }); Needs.wet = 0; S.allow('call'); S.note('I did not have my hat. I did not have my dog.');
        yield* S.order('call', 'Whistle for {n}', { small: 'Press F' }); yield 2.6; yield* S.say('Just water.'); S.note('If {he} was doing what I told {him}, {he} was still sitting at that bridge.', .3); yield 3; S.note('It was a long way back over bad ground, and the light was going. Going now would have killed me.', .4);
        yield* night(S, f, 'So, wood. A fire eats more in one night than you would believe.');
      },
    },
    { // ---- the bare spot
      set(S) {
        S.scene({ season: 'firstSnow', hour: 'dawn', man: [206, -33, -1.6], hat: false, broken: true, burnt: true, cmds: ['call'] }); S.live({ withDog: false, air: .36, hunger: .05, man: { health: 60, warm: 82, food: 34 }, pack: { cord: 1, food: 1 } });
        Clock.start({ day: 1, h: 6.3, season: 'firstSnow' }); Wild.start({ rabbitsMax: 2, fish: false, dig: false, noDays: true }); Wild.addFire(208, -34, { fuel: 1.4 }); Needs.onDown = () => S.fail('The cold got me. Eat, and stop for a fire if you need one.');
      },
      *run(S) {
        S.allow('call'); S.live({ withDog: false, air: .36, hunger: .05, man: { health: 60, warm: 70, food: 34 } }); Needs.onDown = () => S.fail('The cold got me. Eat, and stop for a fire if you need one.'); const by = landY(14.5, 11.9), bare = new THREE.Mesh(FX.bareSpot(14.5, by, 11.9, .86), FX.meltMat(true)); bare.renderOrder = 1; bare.receiveShadow = true; S.prop(bare, 14.5, 11.9, 0, by + .01); bare.scale.x = .72;
        FX.story.line([[14.3, 11.2], [11, 9], [-8, 4], [-28, -3], [-50, -9]], 1); FX.story.line([[3, 30], [8, 20], [12.4, 14.6]], 0); FX.story.line([[13.3, 14.8], [9.6, 20.5], [4.5, 30.5]], 0);
        yield* S.reach('Get back to the bridge', { x: 15, z: -20.4 }, 3.6, { small: 'West, up the river', via: [[200, -37], [176, -40], [148, -37], [120, -34], [92, -35], [66, -34], [40, -30], [18, -22], [15, -20.4]], lines: [[.12, 'I started before the light did.'], [.26, 'Every so often I stopped and whistled. My lip split. I kept whistling.'], [.4, 'I did not whistle under the highway bridge. They had a fire going up there. I could smell their supper.'], [.75, 'I had it all worked out, what I would say to {him}.']] });
        S.freeze(); S.goal(''); Sound.crow && Sound.crow(); const y = landY(14.5, 11.9); yield* S.cut(() => { S.shot({ pos: [12.6, y + 3.4, 4], pos2: [13.1, y + 2.5, 6.8], look: [14.2, y, 11.7], look2: [14.3, y - .1, 11.8], secs: 9, fov: 42 }); }, .5);
        yield* S.tell('Across the gap there was one bare spot in the snow, the size of a dog.', '{He} had stayed until everything around {him} was white.'); S.shot({ pos: [13.1, y + 2.6, 6.6], pos2: [10.4, y + 2.4, 5.2], look: [13.4, y, 11.4], look2: [4.6, y - .1, 8.4], secs: 6, fov: 42 }); yield* S.say('Then boots came, and then tracks went west. Four paws. No rope.');
        S.freeze(false); Cam.end(); yield* S.order('call', 'Whistle', { small: 'Press F' }); S.hint = { wait: true }; yield 3.1; const p = toward(Man.b, GULLY, 38); Sound.bark(p.x, p.z, 1, .9); Hud.hear(p.x, p.z); yield 1; Sound.bark(p.x, p.z, 1, .7); Hud.hear(p.x, p.z); yield 1.2; Music.play('open'); yield* S.tell('Way off, and so quiet I thought I had made it up.', 'That was my dog. {He} was on my side of the river.');
      },
    },
    { // ---- follow his voice
      set(S) {
        S.scene({ season: 'firstSnow', hour: 'morning', man: [13, -22, -2.4], hat: false, broken: true, burnt: true, cmds: ['call'], sky: { snow: .9 } }); S.live({ withDog: false, air: .36, hunger: .05, man: { health: 60, warm: 62, food: 34 }, pack: { cord: 1, food: 1, wood: 1 } });
        Clock.start({ day: 1, h: 8.4, season: 'firstSnow' }); Wild.start({ rabbitsMax: 2, fish: false, dig: false, noDays: true }); Needs.onDown = () => S.fail('The cold got me. Stop and make a fire before you need one.');
      },
      *run(S) {
        inGully(S); Needs.withDog = false; Needs.onDown = () => S.fail('The cold got me. Stop and make a fire before you need one.'); S.allow('call'); Clock.gray = true; S.stormGoal = .22; let last = -9, chill = false; const end = { x: -70, z: -161.5 }, rag = S.prop(Thing.rag(), end.x, end.z, .8), lines = [[165, 'Every time I whistled, {he} answered.'], [120, 'The weather was coming back in. I went faster.'], [84, 'It was getting closer, and it was getting quieter. Those are not supposed to go together.']];
        S.onCall = () => { const d = far(Man.x, Man.z, GULLY.x, GULLY.z); if (G.time - last > 1.9) { last = G.time; if (d > 36) S.side(answer(d)); } }; S.goal('Follow {his} voice', null, 'Whistle with F. The ripple shows where {he} is'); S.hint = { to: end, via: [[13, -22], [-8, -34], [-30, -44], [-50, -60], [-66, -78], [-72, -104], [-74, -128], [-67, -146], [-64, -157], [-70, -161.5]], run: true };
        yield () => { const d = far(Man.x, Man.z, GULLY.x, GULLY.z); while (lines.length && d < lines[0][0]) S.note(lines.shift()[1]); S.stormGoal = lerp(.22, .5, part(170, 40, d)); if (!chill && Needs.man.warm < 34) { chill = true; S.note('I was losing heat. A fire would cost me an hour. No fire would cost me more.'); Hud.goal('Follow {his} voice', 'You are freezing. Find wood and make a fire, then go on'); } return d < 36; };
        Hud.hear(end.x, end.z); S.note('Then I whistled, and nothing came back.'); Music.play('sad'); yield* S.use('Pick it up', end, { goal: 'There is something red in the snow', up: .4 }); Man.act(.9, 'bend', 'reach'); yield .4; S.unprop(rag); yield* S.say('It was {his}. {He} had crawled that far on three legs, and then crawled back.');
        yield* S.reach('Find {him}', { x: GULLY.x + 1.3, z: GULLY.z + .9 }, 2.7, { via: [[-70, -162], [-70, -168], [-80, -170], [-89.7, -169.5]], small: 'Follow the tracks' });
      },
    },
    { // ---- the gully
      set(S) {
        S.scene({ season: 'firstSnow', hour: 'gray', man: [GULLY.x + 1.6, GULLY.z + 1.2, -2.2], hat: false, broken: true, burnt: true, cmds: [], sky: { snow: .95 }, storm: .4 }); S.live({ withDog: false, air: .3, hunger: .04, man: { health: 60, warm: 55, food: 34 }, dog: { health: 26, warm: 24, food: 22 }, pack: { cord: 1, food: 1 } }); inGully(S);
      },
      *run(S) {
        S.stormGoal = .4; S.allow(); S.onCall = null; Dog.noHug = false; S.freeze(); Music.play('sad'); const D = Dog.b, y = D.y, at = () => Dog.headOf(Man.b); D.lookAt = at(); Dog.set('task', { pose: 'lie', look: at, ears: -.2 }); Dog.frozenWiggle = true; D.wiggle = .7; Dog.whine(.8); Man.face(GULLY.x, GULLY.z, 9); Man.busy = 99; Man.pose('kneel', 'easy'); S.shot({ pos: [GULLY.x + 2.5, y + 1.5, GULLY.z - 1.9], pos2: [GULLY.x + 1.9, y + 1.1, GULLY.z - 1.5], look: [GULLY.x + .3, y + .45, GULLY.z + .25], look2: [GULLY.x + .5, y + .5, GULLY.z + .4], secs: 10, fov: 42 });
        yield* S.tell('{He} was lying on my hat.', '{He} tried to get up when {he} saw me. I told {him} stay, out of habit.', 'Then I took it back.'); Dog.frozenWiggle = false; Man.busy = 0; Man.pose(); Cam.end(); S.freeze(false); Needs.withDog = true; Needs.dog = { health: 26, warm: 24, food: 22 }; yield* S.hold(5, 'Hold {him}', 'Stand next to {him} and hold G', { each: dt => { Needs.dog.warm += dt * 2; } });
        yield* S.use('Hold to wrap {his} paw', () => Dog.b, { hold: 1.5, r: 2.1, goal: 'Wrap {his} paw with the red cloth', during: () => { Man.busy = .12; Man.pose('kneel', 'reach'); } }); D.bandage(); Dog.whine(.7); yield .8; S.unprop(S.hat); Man.setHat(true); Sound.cloth(Man.x, Man.z); yield* S.say('The hat was still warm.');
        Dog.weak = true; Wild.keepCarry = true; Needs.dog.health = Math.max(30, Needs.dog.health); if (!Wild.on) { Clock.start({ day: 1, h: 13, season: 'firstSnow', gray: true }); Wild.start({ rabbitsMax: 0, fish: false, dig: false, sleepy: false, noDays: true }); Wild.keepCarry = Dog.weak = true; } S.goal('Pick {him} up', { x: Dog.x, z: Dog.z, r: 1.4, up: .7 }); S.hint = { to: () => Dog.b, press: 'use', hold: true }; yield () => Man.carrying === 'dog'; Hud.mark(null); yield .5;
      },
    },
    { // ---- carry him
      set(S) {
        S.scene({ season: 'firstSnow', hour: 'gray', man: [GULLY.x + 2, GULLY.z + .6, 1.6], dog: [GULLY.x, GULLY.z, 0], paw: .12, wrapped: true, broken: true, burnt: true, cmds: [], sky: { snow: 1 }, storm: .4 }); S.live({ air: .2, hunger: .04, man: { health: 60, warm: 60, food: 32 }, dog: { health: 32, warm: 44, food: 22 }, pack: { cord: 1, food: 1 } });
        Clock.start({ day: 1, h: 13, season: 'firstSnow', gray: true }); Wild.start({ rabbitsMax: 0, fish: false, dig: false, sleepy: false, noDays: true }); Dog.weak = true; Wild.lift(); Man.b.snap();
      },
      *run(S) {
        const C = Build.den, H = C.hearth, down = () => S.fail('We went down in the snow. Keep moving, and do not stop.'); Dog.weak = true; Wild.keepCarry = true; Needs.air = .2; Needs.man.warm = Math.max(Needs.man.warm, 58); Needs.dog.warm = Math.max(Needs.dog.warm, 44); Needs.onDown = down; S.oven = Wild.addFire(H.x, H.z, { y: H.y, fuel: 0, den: true, ring: false }); S.oven.on = false; S.stormGoal = .85; Music.play('cold'); Sound.gust(); Clock.gray = true;
        S.note('There was an old trapper cabin over past the creek. The trapper was dead. I was hoping the roof was not.', .4);
        yield* S.reach('Carry {him} to the old cabin', { x: C.door.x, z: C.door.z + 1.2 }, 2.2, { small: 'Northeast, along the foot of the slope', via: [[-88, -169.8], [-74, -170], [-56, -173], [-40, -176], [-22, -183], [-6, -190], [10, -198], [22, -204], [33, -201], [40, -201.6]], lines: [[.2, 'Fifty pounds of dog. I could not feel my hands, so I could not tell.'], [.48, '{He} put {his} nose in my collar and left it there.'], [.74, 'I told {him} about the cabin. I told {him} it had a stove and a roast and a feather bed.']] });
        yield* S.use('Lay {him} down', { x: C.rug.x + .3, z: C.rug.z }, { goal: 'Get {him} to the fireplace', r: 2, up: .4 }); Wild.keepCarry = false; Wild.putDown(); Dog.put(C.rug.x + .1, C.rug.z - .25, -1.2); Dog.weak = false; Dog.set('task', { pose: 'lie', ears: -.2, look: () => Dog.headOf(Man.b) }); Dog.b.setPose('lie'); S.note('It had a roof.', .3);
        const add = Math.max(0, 5 - Pack.wood); if (add) Pack.get('wood', add); S.note("And somebody had stacked dry wood by the wall. The note on it said, 'For whoever. R.' I said thank you out loud.", .2); yield* S.camp('Light the fire', 'Light the fire', 'Stand by the fireplace and press E', { fire: true }); yield* S.camp('Put wood on the fire', 'Put more wood on', '', { fire: true, or: () => Pack.wood < 1 || S.oven.fuel > 6 }); S.stormGoal = .6;
        if (Pack.food < 2) { Pack.get('food', 2 - Pack.food, true); Hud.pop('A tin on the shelf, older than you'); } yield* S.camp('Split a meal', 'Split a meal', 'Half each. That is the rule', { fire: true }); Needs.air = .1; yield* S.hold(3, 'Stay with {him}', 'Hold G');
        S.freeze(); yield* S.cut(() => { Clock.h = 21; Clock.look = ''; Clock.show(0); S.oven.fuel = 4.5; S.oven.on = true; S.oven.src.power = 27; Man.wear(false); Man.put(C.rug.x + .9, C.rug.z - .85, -1.17); Man.pose('sit', 'knees'); Man.busy = 99; Dog.put(C.rug.x + 1, C.rug.z - .25, -.75); Dog.set('task', { pose: 'lie', ears: .1, look: () => new V3(C.hearth.x + .5, C.y + .35, C.z + .5) }); Dog.b.setPose('lie'); Dog.happy = Dog.tired = 0;
          Man.b.lookAt = new V3(C.rug.x + .7, C.y + .4, C.rug.z - .1); Man.b.touch = { as: 'knees', out: .4, L: () => { const n = Dog.b.bone.chest; n.updateWorldMatrix(true, false); return new V3(-.06, .19, .03).applyMatrix4(n.matrixWorld); } }; Man.b.snap();
          S.shot({ pos: [C.hearth.x + .52, C.y + .74, C.z + 1.42], pos2: [C.hearth.x + .62, C.y + .6, C.z + 1.2], look: [C.rug.x + .78, C.y + .36, C.rug.z - .4], secs: 11, fov: 44 }); }, 1.2);
        yield* S.tell('I told {him} to stay. {He} went all the way around a river instead.', 'Best order {he} ever broke.');
      },
    },
  ],
});

/* ---- the old cabin ---- */
/* A day at the old cabin, set up from nothing. o: day, h, paw (how well his foot works), fuel (hours of fire), rest (he stays on the rug),
   at and dogAt (where they are), man, dog and pack (how they are doing), wild (what goes on out there) */
function cabinDay(S, o) {
  const C = Build.den, H = C.hearth, well = o.paw >= .9;
  S.scene({ season: 'winter', hour: 'morning', man: o.at || [C.x + .5, C.z + .7, 0], dog: o.dogAt || [C.rug.x + .1, C.rug.z - .25, -1.2], paw: o.paw, wrapped: !well, bandana: well, broken: true, burnt: true, cmds: o.cmds || [], yaw: o.yaw || 0, ...o.scene });
  S.live({ air: .32, hunger: .05, man: { health: 60, warm: 72, food: 34, ...o.man }, dog: { health: 50, warm: 78, food: 34, ...o.dog }, pack: o.pack || {} });
  Clock.start({ day: o.day, h: o.h || 8, season: 'winter', gray: !!o.gray }); Wild.start({ rabbitsMax: 3, dig: false, home: { x: C.door.x, z: C.door.z + 1.2 }, ...o.wild });
  S.oven = Wild.addFire(H.x, H.z, { y: H.y, fuel: o.fuel === undefined ? 3 : o.fuel, den: true, ring: false }); if (o.rest) restHere();
}
/* He lies down on the rug and stays there. */
function restHere() { const C = Build.den; Dog.put(C.rug.x + .1, C.rug.z - .25, -1.2); Dog.set('task', { pose: 'lie', ears: .1, look: () => (gap(Dog.b, Man.b) < 9 ? Dog.headOf(Man.b) : null) }); Dog.b.setPose('lie'); }
const atDoor = () => ({ x: Build.den.door.x, z: Build.den.door.z }), RUNWAY = [[33, -186], [27, -191], [21, -194.5], [14.5, -197], [8, -202], [2, -204.5], [-6, -203]], BRUSH = { x: 30.1, z: -165.2 };
/* Get a fire going in the old cabin again. */
function* relight(S, small = 'Stand by the fireplace and press E') { if (S.oven.on && S.oven.fuel > 2) return; yield* S.camp(S.oven.on ? 'Put wood on the fire' : 'Light the fire', 'Get the fire going', small, { fire: true, or: () => S.oven.on && (S.oven.fuel > 2 || Pack.wood < 1) }); }

CHAPTERS.push({
  title: "What's Left", card: { season: 'winter', hour: 'dusk', lit: true, pos: [29, 1.7, -187], pos2: [31, 1.7, -187.5], at: [40, 1.6, -205] }, line: 'An old cabin. Two of us, five good feet.', about: 'Fish, snares, wolves, and one very long storm.', music: 'open',
  scenes: [
    { // ---- fish and firewood
      set(S) { cabinDay(S, { day: 2, h: 7.7, paw: .15, fuel: 2.4, rest: true, man: { health: 52, warm: 70, food: 26 }, dog: { health: 40, warm: 78, food: 26 }, pack: { wood: 1, cord: 1 }, wild: { shut: 0 } }); },
      *run(S) {
        const H = Wild.HOLES[0]; S.note('{He} could not put that foot down, so one of us did the walking.', .3); S.note('The storm had blown out in the night. It was clear, and cold enough to crack trees.', .4); S.note('Two things to do before dark. Something to eat, and something to burn.', .4);
        yield* S.use('Hold to cut a hole in the ice', { x: H.x, z: H.z, y: waterY(H.x, H.z) }, { hold: 2.4, r: 1.7, during: dt => Wild.swing(dt, H), goal: 'Cut a hole in the ice', small: 'There is a pond down the slope, southeast', up: .8 }); Wild.shut = -1; Sound.ice(H.x, H.z, .6); FX.splash(H.x, waterY(H.x, H.z), H.z, 8, .7);
        S.goal('Catch two fish', { x: H.x, z: H.z, y: waterY(H.x, H.z), r: 1, up: .7 }); S.hint = () => (Wild.fishing ? { press: () => (Wild.fishing && Wild.fishing.tug > 0 ? 'use' : '') } : { to: { x: H.x, z: H.z, r: 1.5 }, press: 'use' });
        yield () => { Hud.goal('Catch two fish', Wild.fishing ? 'Keep still. Press E the moment it splashes' : Wild.caught ? 'One more. Press E at the hole' : 'Press E at the hole'); return Wild.caught >= 2; }; S.hint = null; Hud.mark(null); Man.fixed = null; Man.pose();
        const p = toward(Man.b, Build.den.rug, 20); Sound.bark(p.x, p.z, 1, .7); Hud.hear(p.x, p.z); S.note('I could hear {him} from there, telling me to hurry up.', .2);
        yield* S.gather('wood', 6, 'Bring home some wood', ['stick', 'log'], { small: 'Look around the trees' }); yield* S.reach('Take it all home', atDoor(), 2.2); Dog.happy = 1; Dog.bark(.6); yield* relight(S);
        yield* S.camp('Cook the meat', 'Cook the fish', 'Stand by the fireplace and press E', { fire: true }); yield* S.camp(['Split a meal', 'Feed {n}'], 'Eat', 'Half each. That is the rule', { fire: true }); S.note('{He} would not touch {his} until I started on mine.', .5);
        S.note('Then water. You can not just eat the snow. It takes more out of you than it gives.', .5); yield* S.camp('Boil water', 'Melt some snow', 'Stand by the fireplace and press E', { fire: true, or: () => Pack.water > 2 }); yield* S.camp(['Drink', 'Water for {n}'], 'Drink', '{n} too', { fire: true });
        yield* S.hold(3, 'Keep {him} company', 'Hold G next to {him}'); yield* night(S, S.oven, 'A cabin eats less wood than the open does. Not none.');
      },
    },
    { // ---- where they walk every night
      fresh: true, later: 'Day 10', music: 'open',
      set(S) { cabinDay(S, { day: 10, h: 8, paw: .35, fuel: 3, rest: true, man: { health: 62, warm: 74, food: 22 }, dog: { health: 58, warm: 80, food: 24 }, pack: { wood: 3, food: 1, cord: 1 }, wild: { rabbitsMax: 1 } }); for (const [x, z] of [[30, -181], [17, -186.5], [4, -196]]) Spots.drop('log', x, z); FX.story.line(RUNWAY, 2, .42); FX.story.line(RUNWAY.map(([x, z]) => [x + .5, z + .6]), 2, .5); },
      *run(S) {
        S.note('By then I was on a belt hole I had cut myself.', .4); S.note('The fish quit biting. But something was using the same path every night, out past the trees.', .5); S.note('That is how you catch anything. Find out where it walked yesterday.', .5);
        yield* S.gather('cord', 3, 'Get cord for snares', 'log', { small: 'Chop a log. The bark comes off in strips' });
        for (let i = 0; i < 3; i++) { const [x, z] = RUNWAY[2 + i], q = { x, z }; yield* S.use('Hold to set a snare', q, { hold: 1.1, r: 1.6, goal: 'Set three snares on the rabbit path', small: `${i} of 3`, during: () => { Man.busy = .12; Man.pose('kneel', 'reach'); } }); Pack.cord = Math.max(0, Pack.cord - 1); Pack.wood = Math.max(0, Pack.wood - 1); Wild.setSnare(q); }
        S.note('Then you leave it alone, which is the hard part.', .3); yield* S.reach('Get home before dark', atDoor(), 2.2);
        Wild.onWake = early => { if (early) S.note('The fire is out.'); restHere(); }; yield* night(S, S.oven); restHere(); for (const s of Wild.snares) { s.full = true; s.hare.visible = true; }
        const full = () => { let b = null, d = 1e9; for (const s of Wild.snares) if (s.full && far(s.x, s.z, Man.x, Man.z) < d) { d = far(s.x, s.z, Man.x, Man.z); b = s; } return b; }; S.goal('Check your snares'); S.hint = () => { const s = full(); return s ? { to: s, press: 'use' } : null; }; yield () => { const s = full(); Hud.mark(s ? { x: s.x, z: s.z, r: 1, up: .9 } : null); return !s; }; S.hint = null; Sound.good();
        S.note('Three for three. I said something out loud, and it was not a church word.', .3); yield* S.reach('Take it all home', atDoor(), 2.2); yield* relight(S); yield* S.camp('Cook the meat', 'Cook some of it', 'Stand by the fireplace and press E', { fire: true }); yield* S.camp(['Split a meal', 'Feed {n}'], 'Eat', '', { fire: true });
        if (Pack.cord < 1) Pack.cord = 1; yield* S.camp('Coat for {n}', 'Make {him} a coat out of the hides', 'Press B', { or: () => Pack.dogCoat }); yield 1.3; const C = Build.den, D = Dog.b; S.freeze(); S.goal('');
        yield* S.cut(() => { Dog.paw = .5; Dog.put(C.rug.x + .5, C.rug.z + .1, 1.1); Dog.set('task', { pose: '', ears: .5, look: () => Dog.headOf(Man.b) }); Man.put(C.x + 1.5, C.z + 1, headingTo(C.x + 1.5, C.z + 1, C.rug.x, C.rug.z)); Man.act(30, 'kneel', 'knees'); Man.b.snap(); S.shot({ pos: [C.rug.x + 2.3, C.y + .85, C.rug.z - .75], pos2: [C.rug.x + 2.05, C.y + .78, C.rug.z - .55], look: [C.rug.x + .5, C.y + .42, C.rug.z + .1], secs: 9, fov: 40 }); Dog.happy = 1; }, .7);
        yield* S.tell('It was the ugliest thing I ever made.', '{He} stood up to show it to me. All four feet, for about a second.'); D.wiggle = 1;
      },
    },
    { // ---- the first walk
      fresh: true, later: 'Day 21', music: 'open',
      set(S) {
        const C = Build.den; cabinDay(S, { day: 21, h: 14.2, paw: .6, fuel: 6, at: [C.x + .2, C.z - .2, 0], dogAt: [C.door.x + .1, C.door.z - .7, 0], cmds: ['call'], man: { health: 66, warm: 78, food: 40 }, dog: { health: 72, warm: 84, food: 40 }, pack: { wood: 3, food: 1, cloth: 1, cord: 1, dogCoat: true }, wild: { rabbitsMax: 1, sleepy: false } }); Dog.set('task', { pose: '', ears: .6, look: () => Dog.headOf(Man.b) });
        S.box = Spots.drop('cache', 3.4, -173.5); S.box.loot = [{ food: 4 }, 'Peaches. A whole box of canned peaches'];
      },
      *run(S) {
        const B = S.box; Dog.bark(.8); S.note('{He} had been standing at that door since sunup, telling me about it.', .3); Dog.set('follow'); yield* S.reach('Take {him} for a walk', { x: 31.5, z: -190 }, 3, { small: 'Slow. {He} has three and a half good feet', also: () => gap(Dog.b, Man.b) < 6 });
        S.freeze(); S.goal(''); const D = Dog.b, m = Man.b; Dog.set('task', { pose: 'sniff', face: B, ears: .2 }); Sound.sniff(D.x, D.z); yield 1.3; Dog.set('task', { pose: '', face: B, ears: 1, look: () => new V3(B.x, 31, B.z) }); yield* S.say('Then {his} nose went up.');
        S.freeze(false); S.swap('dog'); S.allow(); Man.auto = dt => { if (gap(m, Dog.b) > 3.4) Man.walkTo(dt, Dog.x, Dog.z, 2.7, 3); else Man.steer(dt, 0, 0); m.lookAt = Dog.headOf(Dog.b); }; Scent.add('box', [[D.x, D.z], [24, -187], [17, -184], [11, -179.5], [7, -176], [B.x, B.z]], 0x7fb4ff);
        S.goal('Find what {n} smells', null, 'Hold R to smell. Follow the blue'); S.hint = { to: { x: B.x, z: B.z, r: 1.6 }, press: 'use', hold: true }; yield () => { const d = far(Dog.x, Dog.z, B.x, B.z); if (d < 3) Hud.goal('Dig', 'Hold E'); return B.back > Spots.day; }; S.hint = null; Scent.remove('box'); Sound.good();
        Dog.happy = 1; Dog.bark(.9); yield 1.2; Man.auto = null; S.swap('man'); S.allow('call'); Dog.set('follow'); yield .8; S.note('Somebody had buried a box of peaches and never come back for it.', .2); yield* S.camp('Split a meal', 'Eat some right now', 'Press B', { or: () => Pack.food < 2 }); S.note('We ate them in the snow with our fingers. Well. I used my fingers.', .6); yield 5;
        Clock.h = Math.max(Clock.h, 16.7); Clock.look = ''; Clock.show(9); S.note('We stayed out too long.', .2); yield 5; const wolves = Game.options.wolves && Wolves.come(3); if (!wolves) { const f = toward(Man.b, { x: -90, z: -150 }, 60); Sound.howl(f.x, f.z, 1.1); Hud.hear(f.x, f.z); }
        Music.play('tense'); if (wolves) S.note('Three of them. {He} was half the size of the smallest one, on three and a half feet, and {he} walked out in front of me.', .8); else S.note('Something howled, not far enough away.', .5);
        const torch = wolves && Pack.wood && Pack.cloth; let lit = false; yield* S.reach('Get back to the cabin', atDoor(), 2, { small: torch ? 'Wolves hate fire. Press B and make a torch' : 'Stay together', also: () => gap(Dog.b, Man.b) < 9, each: () => { if (!lit && Pack.torch > 0) { lit = true; Hud.goal('Get back to the cabin', 'Stay together'); S.note('They did not like that.', .2); } if (torch && !lit) S.hint = { camp: ['Torch'], to: null }; else S.hint = { to: atDoor(), run: false }; } });
        Dog.come(); yield* S.camp(['Put wood on the fire', 'Light the fire'], 'Build up the fire', 'Stand by the fireplace and press E', { fire: true, or: () => Pack.wood < 1 }); Wolves.leave(); const C = Build.den; S.freeze(); S.goal(''); Music.play('open');
        yield* S.cut(() => { Clock.h = 19; Clock.look = ''; Clock.show(0); Wild.torchOff(); S.oven.fuel = 6; Man.put(C.rug.x + 1, C.rug.z - .9, -1.2); Man.wear(false); Man.pose('sit', 'warm'); Man.b.snap(); Man.busy = 99; Dog.put(C.rug.x + 1.1, C.rug.z + .7, .5); Dog.set('task', { pose: 'sit', ears: 1, look: () => new V3(C.door.x, C.y + .8, C.door.z + 2) }); Dog.b.setPose('sit'); S.shot({ pos: [C.x + 2.6, C.y + 1.5, C.z + .7], pos2: [C.x + 2.2, C.y + 1.35, C.z + .6], look: [C.rug.x + .7, C.y + .5, C.rug.z], secs: 10, fov: 46 }); }, 1);
        yield* S.tell(wolves ? 'They sat out there past the light until the moon went down.' : 'We listened to it until the moon went down.', '{n} sat between me and the door the whole time.');
      },
    },
    { // ---- three men and a trail of smoke
      fresh: true, later: 'Day 30', music: 'tense',
      set(S) {
        const C = Build.den; cabinDay(S, { day: 30, h: 9, paw: .85, fuel: 5, at: [C.x + .7, C.z - .1, -.3], dogAt: [C.door.x - .1, C.door.z - .5, .6], cmds: ['low'], gray: true, man: { health: 72, warm: 84, food: 46 }, dog: { health: 84, warm: 90, food: 46 }, pack: { wood: 3, food: 3, cord: 1, dogCoat: true }, wild: { rabbitsMax: 0, sleepy: false } });
        Needs.onDown = () => S.fail('That went badly. Fire out first, then the brush.'); S.men = [0, 1, 2].map(i => Thieves.add('thief' + (i + 1), { x: 119 + i * 1.8, z: -228 + i * 1.3, yaw: -1.3, state: 'idle', range: 26 }));
      },
      *run(S) {
        const C = Build.den, [a, b, c] = S.men, D = Dog.b, m = Man.b; S.freeze(); Dog.set('task', { pose: '', face: { x: 70, z: -196 }, ears: 1, look: () => new V3(70, 31, -200) }); Sound.growl(D.x, D.z, 1, 1.6);
        S.shot({ pos: [C.x - 1.72, C.y + 1.25, C.z - 1.55], pos2: [C.x - 1.6, C.y + 1.15, C.z - 1.2], look: [C.x + .12, C.y + .86, C.z + 1.8], secs: 7, fov: 52 }); yield* S.say('{He} heard them before I did. {He} always does.');
        const y = groundY(94, -217); S.men.forEach((t, i) => t.tell(52 + i * 1.5, -203 - i * 1.6, 1.55, { look: null })); S.shot({ pos: [96, y + 1.5, -216.5], pos2: [95, y + 1.45, -216], look: () => [b.x, b.b.y + 1.1, b.z], secs: 7, fov: 34 }); yield* S.say('Three of them, walking straight down the ridge toward my smoke.'); Cam.end(); S.freeze(false); Dog.come();
        const seen = () => S.fail('They saw us. Put the fire out, then get to the brush.'); Thieves.watch = true; Thieves.shoot = false; Thieves.onSpot = seen;
        yield* S.use('Hold to put the fire out', { x: C.hearth.x + .7, z: C.hearth.z }, { hold: 1, goal: 'Put the fire out', small: 'They are coming toward the smoke', r: 1.9, up: .8, during: () => { Man.busy = .12; Man.pose('kneel', 'reach'); } }); S.oven.fuel = 0; S.oven.on = false; Sound.sizzle(C.hearth.x, C.hearth.z); FX.smoke(C.hearth.x, C.y + .6, C.hearth.z, 1);
        yield* S.reach('Get to the thick brush', BRUSH, 1.7, { small: 'Out the door and straight ahead, south', via: [[C.x, C.z], [C.door.x, C.door.z + 2], [36, -188], [BRUSH.x, BRUSH.z]], also: () => gap(D, m) < 7 }); S.freeze(); S.goal(''); Thieves.watch = false;
        yield* S.cut(() => { Man.put(BRUSH.x, BRUSH.z, Math.PI); Man.low = true; Man.pose('crouch'); m.snap(); Dog.put(BRUSH.x + .9, BRUSH.z - .3, Math.PI); Dog.set('task', { pose: 'cower', ears: -1 }); a.b.put(C.door.x + .6, C.door.z + 1.6, Math.PI); a.set('told'); a.goal = null; a.look = { x: C.x, z: C.z }; b.b.put(45.5, -197.5, -2.2); b.set('told'); b.goal = null; b.look = { x: C.x, z: C.z }; c.b.put(37, -192.5, .1); c.set('told'); c.goal = null; c.look = { x: 33, z: -175 }; for (const t of S.men) t.b.snap(); const h = groundY(33, -189); S.shot({ pos: [32.4, h + 1.5, -189.4], pos2: [33, h + 1.45, -190], look: [41, h + 1.15, -201], secs: 12, fov: 44 }); }, .7);
        yield* S.tell("'Hearth is still warm.'", "'Got tracks here. A man and a dog.'", 'Snow tells everybody everything.'); Cam.end(); S.freeze(false); Dog.set('stay', { x: Dog.x, z: Dog.z }); S.swap('dog'); S.allow('low'); m.lookAt = null; Man.auto = dt => { Man.steer(dt, 0, 0); m.stand('crouch'); };
        c.tell(BRUSH.x + 1, BRUSH.z - 2.4, .34); S.note('I told {him} stay. I want that on the record.', .4); const caught = () => S.fail('They got a rope on {him}. Bark from the far side, then run.'), late = () => { if (!S.failing && far(c.x, c.z, BRUSH.x, BRUSH.z) < 5.5 && c.state === 'told') S.fail('He followed our tracks right up to me. Lead them off sooner.'); };
        const FAR = { x: 43.2, z: -243.5 }; yield* S.reach('Lead them away from him', FAR, 4, { small: 'Go around the cabin to the far side. Stay out of their way', via: [[29, -170], [18, -182], [14, -205], [22, -228], [34, -240], [FAR.x, FAR.z]], each: late }); if (S.failing) return;
        S.onTick = late; yield* S.barks(3, 'Now bark', 'Press F. Make them look this way'); S.onTick = null; if (S.failing) return; Thieves.grab = true; Thieves.onGrab = (w) => { if (w === 'caught') caught(); }; for (const t of S.men) { t.route = null; t.alertDog = 1; t.set('grab'); } S.say_("'There! There he goes!'"); Music.play('chase');
        yield* S.reach('Run! Take them the long way', { x: -58, z: -214 }, 6, { small: 'Hold Shift. Stay ahead of them', via: [[FAR.x, FAR.z], [22, -250], [0, -246], [-24, -236], [-44, -224], [-58, -214]], lines: [[.35, 'Three grown men, chasing a dog through two feet of snow.'], [.75, '{He} was not even trying.']] }); if (S.failing) return;
        Music.play('sneak'); yield* S.reach('Lose them, and get back to him', BRUSH, 3, { small: 'Swing wide, along the low ground', via: [[-58, -214], [-52, -188], [-34, -170], [-10, -160], [12, -158], [BRUSH.x, BRUSH.z]], each: () => { if (far(Dog.x, Dog.z, -20, -170) < 34) for (const t of S.men) if (t.state === 'grab' && gap(t.b, D) > 20) { t.set('idle'); t.alertDog = 0; } } }); if (S.failing) return;
        Thieves.grab = false; S.freeze(); S.goal(''); yield* S.cut(() => { S.swap('man'); Cam.back = 0; Man.auto = null; Man.put(BRUSH.x, BRUSH.z, -2.5); Man.low = true; m.stand('crouch'); m.snap(); Dog.put(BRUSH.x + .8, BRUSH.z + .5, -2.5); Dog.set('task', { pose: 'lie', ears: -.6 }); Dog.b.setPose('lie'); Clock.gray = true; S.stormGoal = .3; [[14, -181], [11.5, -183], [16.5, -184.5]].forEach(([x, z], i) => { const t = S.men[i]; t.b.put(x, z, 1.5); t.vx = t.vz = 0; t.tell(62 + i * 2, -187 - i, 1.5); }); const h = groundY(29, -167); S.shot({ pos: [28.2, h + 1.05, -161.8], pos2: [28.6, h + 1.05, -162], look: () => [lerp(b.x, 30, .3), h + 1.25, b.z], secs: 20, fov: 40 }); }, .8);
        yield* S.tell("'Forget it. Let the cold have him.'", "'What about the sheep?'", "'We take them over the ford as soon as the ice will hold.'"); yield 1; S.men.forEach(t => { t.gone = true; }); Cam.end(); S.freeze(false); Man.low = false; Dog.set('follow'); S.stormGoal = 0; Music.play('open'); yield* S.hold(2.6, 'Hold {n}', 'Hold G next to {him}'); yield* S.say('I had told {him} to stay. We were going to have a talk about that.');
      },
    },
    { // ---- the whole world goes white
      fresh: true, later: 'Day 32', music: 'open',
      set(S) {
        cabinDay(S, { day: 32, h: 11.5, paw: .95, fuel: 0, at: [118, -205, -2.4], dogAt: [119.3, -204.4, -2.4], yaw: -2.4, cmds: ['call', 'go', 'stay'], gray: true, man: { health: 74, warm: 80, food: 30 }, dog: { health: 88, warm: 88, food: 32 }, pack: { wood: 4, cord: 1, dogCoat: true }, wild: { rabbitsMax: 5, quick: .82, sleepy: false } }); Dog.trust = Math.max(Dog.trust, 80);
        Needs.onDown = () => S.fail('We went down in the snow. Stay close to {him} and keep moving.');
      },
      *run(S) {
        S.note('They cleaned out the shelf on their way through. So we went hunting, too far out and too late in the day.', .3); S.note('That is how this place gets you. It waits until you are hungry.', .5); yield* rabbitHunt(S, t => t > 75); S.goal('');
        Sound.gust(1.6); Dog.whine(.9); S.stormGoal = 1; Sky.whiteGoal = .55; Music.play('cold'); yield* S.say('It came over the ridge all at once and took the world with it.'); yield* S.cut(() => { Man.put(131, -229.5, 1.4); Dog.put(132.6, -229, 1.4); Dog.set('follow'); Man.b.snap(); Cam.behind(Man.b, 0); Cam.yaw = 1.4; Sky.storm = 1; Sky.white = Sky.whiteGoal = 1; Wild.home = { x: Build.den.door.x, z: Build.den.door.z + 1.2 }; Needs.man.warm = Math.max(62, Needs.man.warm); Needs.dog.warm = Math.max(62, Needs.dog.warm); }, .9);
        S.note('I could not see my own hands. I turned around once and I was lost.', .1); yield* S.order('home', 'Tell {n} to take you home', { small: 'Press H. {He} knows the way' }); const D = Dog.b, door = atDoor(), lines = [[70, 'I could not see where {he} was going. I went there anyway.'], [44, 'Every time I stopped, {he} came back and got me.'], [20, 'Half a mile, in that. {He} never once put a foot wrong.']]; let said = 0;
        S.goal('Stay close to {him}', null, 'If you lose {him}, stop and listen'); S.hint = { to: () => (far(Man.x, Man.z, door.x, door.z) < 15 ? door : D), stop: 2, run: true }; let near = false;
        yield dt => { const d = far(Man.x, Man.z, door.x, door.z); while (lines.length && d < lines[0][0]) S.note(lines.shift()[1]); said -= dt; if (gap(D, Man.b) > 11 && said < 0) { said = 6; Dog.bark(1); Hud.hear(D.x, D.z); } if (Dog.mode === 'follow' && d > 15 && !Dog.pending) Dog.order('home', Wild.home); if (d < 15 && !near) { near = true; Hud.goal('Get inside'); Hud.mark({ ...door, r: 1.5, up: 1.6 }); } return d < 2.6; };
        S.hint = null; Hud.mark(null); S.note('I found the cabin with my face. I have never been so happy to get hit by anything.', .1); Dog.come(); if (Pack.wood < 2) Pack.get('wood', 2 - Pack.wood, true); yield* relight(S); if (Pack.raw) yield* S.camp('Cook the meat', 'Cook the rabbit', '', { fire: true }); if (Pack.food >= 2) yield* S.camp('Split a meal', 'Split a meal', '', { fire: true }); yield* S.hold(3, 'Get warm together', 'Hold G next to {him}'); yield* S.say('It blew for three days.');
      },
    },
    { // ---- smoke that is not ours
      fresh: true, later: 'Day 36', music: 'open',
      set(S) {
        const C = Build.den; cabinDay(S, { day: 36, h: 9.2, paw: 1, fuel: 5, at: [C.door.x + .2, C.door.z + 2.4, 0], dogAt: [C.door.x - .5, C.door.z + 3.6, -2.6], cmds: ['call', 'low'], man: { health: 80, warm: 86, food: 52 }, dog: { health: 94, warm: 92, food: 52 }, pack: { wood: 3, food: 4, cord: 2, dogCoat: true }, wild: { rabbitsMax: 2, sleepy: false } }); Dog.b.bandage(); Dog.b.tie(false); Dog.trust = Math.max(Dog.trust, 84);
        const way = TRAIL.ridge.concat([[175.3, -247.1]]); FX.story.line([[44, -199], ...way.slice(2)], 0, .5); FX.story.line(way.slice(1).map(([x, z]) => [x + 1.1, z + .9]), 0, .52); S.fire(218, -251.6, { size: 1.1, camp: false }); Build.gates.corral.set(false, true); Flock.make([[240, -263, 12, 5]], { lead: 10, black: 11 });
        S.men = [Thieves.add('thief1', { x: 216.4, z: -250.2, yaw: 1.2, state: 'sit' }), Thieves.add('thief2', { x: 220, z: -249.6, yaw: -1.6, state: 'sit' }), Thieves.add('thief3', { x: 229, z: -254, yaw: -1.8, state: 'idle' })];
      },
      *run(S) {
        const D = Dog.b, LOOK = { x: 175.3, z: -247.1 }; S.note('It quit on the fourth morning. {He} ran a circle around the cabin and came back, and then did it again to be sure.', .3); Dog.sit(() => Dog.headOf(Man.b));
        yield* S.use('Untie the cloth', () => Dog.b, { goal: 'Look at {his} paw', r: 2.1, up: .9 }); yield* S.pet(1.8); D.bandage(false); D.tie(true); Dog.happy = 1; Sound.cloth(Dog.x, Dog.z); S.note('Good as new. The cloth went back around {his} neck, where it belonged.', .2); Dog.come(); Man.auto = null;
        yield* S.reach('Follow their tracks up the ridge', LOOK, 1.9, { small: 'East. They did not cover them', via: [[42, -200], [62, -207], [88, -217.5], [112, -226], [140, -232], [160, -237], [172, -243], [LOOK.x, LOOK.z]], lines: [[.12, '{He} ran. Nothing was after us. {He} just wanted to see if it still worked.'], [.45, 'Their tracks were a week old and easy to read. Nobody up there thought I could be alive.'], [.78, 'Then we both smelled smoke that was not ours.']], each: (dt, d) => { if (d < 16 && !S.near_low) { S.near_low = true; Hud.goal('Follow their tracks up the ridge', 'Get low with C'); S.hint = { to: LOOK, low: true }; } } });
        S.near_low = false; S.freeze(); S.goal(''); Man.low = true; Dog.set('task', { x: LOOK.x + 1.2, z: LOOK.z + .8, stop: .3, pose: 'lie', ears: 1, look: () => new V3(240, 38, -262) }); yield 1; Music.play('sad'); const y = groundY(186, -246); Sound.bell(200, -252, .8);
        yield* S.cut(() => { S.shot({ pos: [185, y + 1.7, -245.4], pos2: [187, y + 1.75, -246], look: [226, y + 2.1, -256], secs: 9, fov: 30 }); }, .7); yield* S.tell('Three tents. Three men.', 'Then I heard a bell. I hung that bell on her myself.'); const q = groundY(240, -262); Sound.baa(214, -256); S.shot({ pos: [229.6, q + 2.6, -252.6], pos2: [230.4, q + 2.3, -253.2], look: [240, q + .5, -263], secs: 8, fov: 44 }); Sound.bell(226, -256, .9); yield* S.say('Twelve sheep behind a bad fence.');
        const h = S.by(D, 1.9, .9); S.shot({ pos: [h.x, D.y + .75, h.z], look: () => [D.x, D.y + .4, D.z], secs: 9, fov: 38 }); yield* S.tell('They had my sheep.', 'I had my dog back.', 'That made it about even.');
      },
    },
  ],
});
