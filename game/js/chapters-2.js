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
  title: 'Left Behind', line: 'I was not there for this part.', about: 'Play as the dog, alone, on the wrong side of the river.', music: 'sad',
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
        yield* S.use('Take his hat', { x: 15.9, z: 11.1 }, { goal: 'Take his hat', small: 'They came back for you', r: 1.7, up: .5 }); S.unprop(S.cap); Dog.bite(Thing.hat()); Sound.cloth(Dog.x, Dog.z); S.note('Good dogs stay.'); S.note('The best ones know when not to.');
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
        yield () => Dog.prize; Dog.prize = false; Dog.b.root.visible = true; S.hint = null; S.goal(''); Hud.pop('Got it'); yield .5; Dog.low = false; yield* S.use('Eat', () => Dog.b, { r: 99, hold: .7, goal: 'Eat', mark: false }); S.freeze(); Dog.pose_ = 'lie'; const p = S.by(Dog.b, .55), half = new THREE.Mesh(rabbitShape(), plainMat({})); Dog.bite(null); S.prop(half, p.x, p.z, 1.2); half.rotation.z = 1.5; half.position.y += .05;
        for (let i = 0; i < 6; i++) { Dog.b.nod = 1; Sound.chew(Dog.x, Dog.z); yield .42; } Dog.b.nod = 0; Needs.dog.food = Math.min(100, Needs.dog.food + 34); half.scale.setScalar(.72); Dog.pose_ = ''; Dog.bite(Thing.hat()); S.freeze(false); S.note('{He} ate {his} half, left mine, and went back for the hat.'); S.note('Nobody ever told {him} the rule had stopped.', .3);
        Wild.rabbitsMax = 0; S.stormGoal = .72; Needs.air = .34; Sound.gust(); yield* S.reach('Get out of the wind', { x: PINE.x + 1.2, z: PINE.z + 1.4 }, 2.4, { small: 'Find the big pine up the slope', via: [[-198, -84], [-184, -122], [-172, -160], [-164, -200], [-159, -224], [-154, -234], [PINE.x + 1.2, PINE.z + 1.4]], lines: [[.45, 'Uphill, into the trees, away from the river. Nobody taught {him} that either.']] });
        S.freeze(); yield* S.cut(() => { Needs.stop(); Wild.stop(); S.stormGoal = Sky.storm = .35; Dog.bite(null); S.eyesGoal = 0; U.uDogEyes.value = 0; const x = PINE.x + 1.15, z = PINE.z + 1.05; Dog.put(x, z, .5); Dog.pose_ = 'sleep'; Dog.b.setPose('sleep'); const h = S.by(Dog.b, .34, .06), y = groundY(x, z); S.prop(Thing.hat(), h.x, h.z, .4, groundY(h.x, h.z) + .01); S.lamp(x + 2.4, y + 1.8, z + 2.4, 4); S.shot({ pos: [x + 1.7, y + .95, z + 2.5], pos2: [x + 1.35, y + .8, z + 2], look: [x, y + .2, z + .1], secs: 10, fov: 38 }); }, 1);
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
function inGully(S) { Dog.put(GULLY.x, GULLY.z, 1.9); Dog.b.root.visible = true; Dog.paw = .12; Dog.b.tie(false); Dog.set('task', { pose: 'lie', ears: -.4 }); Dog.b.setPose('lie'); const h = S.by(Dog.b, .4, .1); S.hat = S.prop(Thing.hat(), h.x, h.z, .5); }

CHAPTERS.push({
  title: 'Find Him', line: 'The day before. A mile down the river.', about: 'Get warm, get moving, and follow his voice.', music: 'cold',
  scenes: [
    { // ---- wet and cold
      set(S) {
        S.scene({ season: 'firstSnow', hour: 'golden', man: [208.4, -25.4, 2.5], hat: false, broken: true, burnt: true, cmds: [] }); S.live({ exact: true, withDog: false, air: .44, hunger: .05, man: { health: 48, warm: 34, food: 40 }, pack: { cord: 1, food: 1 } }); Needs.wet = 1;
        Clock.start({ day: 0, h: 15.1, season: 'firstSnow' }); Wild.start({ rabbitsMax: 2, fish: false, dig: false, regrow: true, noDays: true }); for (const [x, z] of DRIFT) Spots.drop('stick', x, z); Needs.onDown = () => S.fail('The cold got me. Wood first, then fire, and fast.');
      },
      *run(S) {
        const m = Man.b, y = m.y; S.freeze(); m.lie = m.lieGoal = 1; Sound.splash(208, -20, .5); S.shot({ pos: [211.6, y + .75, -22.6], pos2: [211, y + .95, -23.4], look: [208.2, y + .3, -25.6], secs: 9, fov: 42 }); yield 1.6;
        yield* S.tell('The river kept me for a mile. Then it spit me out.', 'I had an axe, a pack, and one boot full of water.'); Cam.end(); m.lieGoal = 0; yield 1.5; S.freeze(false); S.note('Wet and cold will kill you in about half an hour. I had used up ten minutes of it.', .2);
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
        S.allow('call'); S.live({ withDog: false, air: .36, hunger: .05, man: { health: 60, warm: 70, food: 34 } }); Needs.onDown = () => S.fail('The cold got me. Eat, and stop for a fire if you need one.'); const bare = new THREE.Mesh(new THREE.CircleGeometry(.6, 11).rotateX(-Math.PI / 2).scale(1, 1, 1.3), new THREE.MeshLambertMaterial({ color: 0x5d5038, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); bare.receiveShadow = true; S.prop(bare, 14.5, 11.9, .3, landY(14.5, 11.9) + .035);
        FX.story.line([[14.3, 11.2], [11, 9], [-8, 4], [-28, -3], [-50, -9]], 1); FX.story.line([[3, 30], [8, 20], [12.4, 14.6]], 0); FX.story.line([[13.3, 14.8], [9.6, 20.5], [4.5, 30.5]], 0);
        yield* S.reach('Get back to the bridge', { x: 15, z: -20.4 }, 3.6, { small: 'West, up the river', via: [[200, -37], [176, -40], [148, -37], [120, -34], [92, -35], [66, -34], [40, -30], [18, -22], [15, -20.4]], lines: [[.12, 'I started before the light did.'], [.4, 'Every so often I stopped and whistled. My lip split. I kept whistling.'], [.75, 'I had it all worked out, what I would say to {him}.']] });
        S.freeze(); S.goal(''); Sound.crow && Sound.crow(); const y = landY(14.5, 11.9); yield* S.cut(() => { S.shot({ pos: [12.6, y + 3.6, 3.4], pos2: [13, y + 3, 5], look: [14.2, y, 11.9], look2: [13.6, y, 11.4], secs: 9, fov: 44 }); }, .5);
        yield* S.tell('Across the gap there was one bare spot in the snow, the size of a dog.', '{He} had stayed until everything around {him} was white.'); S.shot({ pos: [13, y + 3, 5], pos2: [10.5, y + 2.8, 4.2], look: [13.6, y, 11.4], look2: [4, y, 7.6], secs: 6, fov: 44 }); yield* S.say('Then boots came, and then tracks went west. Four paws. No rope.');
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
        S.stormGoal = .4; S.allow(); S.onCall = null; Dog.noHug = false; S.freeze(); Music.play('sad'); const D = Dog.b, y = D.y, at = () => Dog.headOf(Man.b); D.lookAt = at(); Dog.set('task', { pose: 'lie', look: at, ears: -.2 }); Dog.frozenWiggle = true; D.wiggle = .7; Dog.whine(.8); S.shot({ pos: [GULLY.x + 2.5, y + 1.5, GULLY.z - 1.9], pos2: [GULLY.x + 1.9, y + 1.1, GULLY.z - 1.5], look: [GULLY.x + .2, y + .4, GULLY.z + .2], secs: 10, fov: 42 });
        yield* S.tell('{He} was lying on my hat.', '{He} tried to get up when {he} saw me. I told {him} stay, out of habit.', 'Then I took it back.'); Dog.frozenWiggle = false; Cam.end(); S.freeze(false); Needs.withDog = true; Needs.dog = { health: 26, warm: 24, food: 22 }; yield* S.hold(5, 'Hold {him}', 'Stand next to {him} and hold G', { each: dt => { Needs.dog.warm += dt * 2; } });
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
        const add = Math.max(0, 5 - Pack.wood); if (add) Pack.get('wood', add); S.note('And somebody had left dry wood by the wall. I said thank you out loud.', .2); yield* S.camp('Light the fire', 'Light the fire', 'Stand by the fireplace and press E', { fire: true }); yield* S.camp('Put wood on the fire', 'Put more wood on', '', { fire: true, or: () => Pack.wood < 1 || S.oven.fuel > 6 }); S.stormGoal = .6;
        if (Pack.food < 2) { Pack.get('food', 2 - Pack.food, true); Hud.pop('A tin on the shelf, older than you'); } yield* S.camp('Split a meal', 'Split a meal', 'Half each. That is the rule', { fire: true }); Needs.air = .1; yield* S.hold(3, 'Stay with {him}', 'Hold G');
        S.freeze(); yield* S.cut(() => { Clock.h = 21; Clock.look = ''; Clock.show(0); S.oven.fuel = 7; S.oven.on = true; Man.put(C.rug.x + 1.05, C.rug.z + .75, -2.2); Man.pose('sit', 'warm'); Man.b.snap(); Man.busy = 99; Dog.put(C.rug.x + .25, C.rug.z - .15, -1); Dog.set('task', { pose: 'sleep' }); Dog.b.setPose('sleep'); S.shot({ pos: [C.x + 2.5, C.y + 1.75, C.z + 1.5], pos2: [C.x + 1.7, C.y + 1.45, C.z + 1.2], look: [C.rug.x + .3, C.y + .45, C.rug.z + .1], secs: 11, fov: 44 }); }, 1.2);
        yield* S.tell('I told {him} to stay. {He} went all the way around a river instead.', 'Best order {he} ever broke.'); Man.busy = 0;
      },
    },
  ],
});
