'use strict';
/* Chapters 7 and 8: into the camp and out again, and what came after. */

/* ---- chapter 7 ---- */
/* Spots around the camp: the brush we start from, the box with the key, the man who sleeps, the gate, the brush by the gate, and the far side. */
const RAID = { nest: { x: 195.1, z: -235.6 }, key: { x: 209.2, z: -253.4 }, snore: { x: 211.9, z: -254.3 }, gate: { x: 236.1, z: -256 }, east: { x: 248.9, z: -235.1 }, west: { x: 204, z: -264 } };
/* The camp at night, set up from nothing. open: is the pen open? */
function campNight(S, o) {
  S.scene({ season: 'winter', hour: 'night', sky: { aurora: .85, wind: .35 }, bandana: true, burnt: true, broken: true, ...o });
  S.live({ air: .16, hunger: .03, man: { health: 85, warm: 78, food: 55 }, dog: { health: 94, warm: 88, food: 55 }, pack: { wood: 3, food: 3, cord: 1, dogCoat: true } });
  S.fire(218, -251.6, { size: 1.25, camp: false }); Build.gates.corral.set(!!o.open, true); Dog.trust = Math.max(Dog.trust, 88);
  Flock.make([[240, -263, 12, 5]], { lead: 10, black: 11 }); Flock.pen = Build.CORRAL; Flock.gate = Build.gates.corral; for (const s of Flock.all) s.penned = true;
}
/* The box, and the key on top of it. */
function keyBox(S, withKey) { const k = RAID.key, y = groundY(k.x, k.z); S.box = S.prop(Thing.box(), k.x, k.z, .4); S.key = withKey ? S.prop(Thing.key(), k.x, k.z, .8, y + .36) : null; }
/* Standing guard in front of the pen, with a lamp. */
function guardGate(t) { t.route = [[233.6, -252.9, 11, .35], [241.5, -252.7, 7, -.1]]; t.leg = 0; t.wait = 0; t.nextLeg = false; t.alert = t.alertDog = 0; t.set('round'); }
/* While you play as the dog, the man stays down in the brush. */
const stayDown = dt => { Man.steer(dt, 0, 0); Man.low = true; Man.b.stand('crouch'); };
/* A hole in the river ice with pieces floating in it. */
function brokenIce(S, x, z, r) {
  const k = new Kit(77), n = 22, rim = i => { const q = r * (.8 + .32 * ((i % n) * 7 % 5) / 5), a = i % n / n * TAU; return [Math.cos(a) * q * 1.35, .03, Math.sin(a) * q]; };
  for (let i = 0; i < n; i++) { const p = rim(i); k.face([[0, .03, 0], rim(i + 1), p], 0x12303d, { vary: .05 }); k.lump(.36, 0xdfeaf2, p[0], .04, p[2], { detail: 0, flat: .35, rough: .2 }); }
  for (let i = 0; i < 18; i++) { const a = i * 2.4, q = r * .85 * Math.sqrt((i + .5) / 18); k.box(.5 + k.r() * .9, .12, .4 + k.r() * .8, 0xdfeaf2, Math.cos(a) * q * 1.3, .05, Math.sin(a) * q, (k.r() - .5) * .35, k.r() * TAU, (k.r() - .5) * .35, { vary: .08 }); }
  return S.prop(new THREE.Mesh(k.shape(), plainMat({ twoSided: 1 })), x, z, 0, waterY(x, z));
}

CHAPTERS.push({
  title: 'Take Them Back', card: { season: 'winter', hour: 'night', pos: [202, 2.6, -239], pos2: [204, 2.4, -240], at: [217.5, .8, -252.5], set: S => S.fire(218, -251.6, { size: 1.2 }) }, line: 'That night. Three rifles up there, and none down here.', about: 'Steal the key, open the pen, and run for the river.', music: 'sneak',
  scenes: [
    { // ---- the key
      set(S) {
        const N = RAID.nest; campNight(S, { man: [N.x, N.z, 2.15], dog: [N.x + 1.2, N.z + .9, 2.15], yaw: 2.15 }); Man.low = true; keyBox(S, true);
        S.men = [Thieves.add('thief1', { x: 218, z: -255.1, yaw: 0, state: 'sit', range: 12 }), Thieves.add('thief2', { x: 226, z: -247, yaw: -1.4, lamp: true, range: 13, walk: 1.15, route: [[233.5, -252.6, 6, 0], [226.5, -246.6, 1.5], [214.5, -243.4, 1.5], [209.8, -243.2, 5, -2], [214.5, -243.4, 1], [226.5, -246.6, 1]] }), Thieves.add('thief3', { x: RAID.snore.x, z: RAID.snore.z, yaw: 1.2, state: 'sleep', gun: false })];
      },
      *run(S) {
        const N = RAID.nest, K = RAID.key, D = Dog.b, m = Man.b, [a, b, c] = S.men, y = groundY(212, -252); S.freeze(); Man.put(N.x - 1.4, N.z + 1.2, 2.15); Man.low = true; Man.b.stand('crouch').snap(); const s0 = S.by(m, .35, 1.05); Dog.put(s0.x, s0.z, 2.15); Dog.set('task', { pose: 'sit', ears: 1, look: () => new V3(218, y + 1, -252) });
        S.shot({ pos: [199.5, y + 2.3, -240.6], pos2: [201, y + 2, -241.8], look: [221, y + .9, -256], secs: 13, fov: 42 }); yield* S.tell('I waited for dark. Then I waited for them to get tired.', 'The pen had a lock on it. The key sat on a box next to the one who snored.');
        const q = S.by(m, 1.1, 3.1); S.shot({ pos: [q.x, m.y + 1.15, q.z], look: () => [lerp(m.x, D.x, .4), m.y + .70, lerp(m.z, D.z, .4)], secs: 8, fov: 48 }); Man.b.hands('point'); yield 1; Dog.set('task', { pose: 'sit', ears: 1, look: () => Dog.headOf(m) }); yield* S.say('I pointed at the box. {n} looked at the box, and then at me, like I was being slow.'); Man.b.hands('easy');
        Cam.end(); S.freeze(false); S.swap('dog'); S.allow('low'); Man.auto = stayDown; let wake = 0, stirred = false, snore = 1, seen = false; Thieves.grab = true; Dog.ears.push((x, z) => { Thieves.hear(x, z); if (far(x, z, c.x, c.z) < 9) wake += .6; });
        Thieves.onGrab = (w, t) => {
          if (w === 'caught') S.fail('They got a rope on {him}. Stay out of the light, and go slow near the one who sleeps.');
          if (w === 'seen') { Music.play('chase'); if (!seen) S.say_("'Hey! That is that dog!'"); seen = true; Hud.pop('Run! Get out of sight'); } if (w === 'lost') { if (!Thieves.all.some(o => o.state === 'grab')) Music.play('sneak'); if (t === c) t.tell(RAID.snore.x, RAID.snore.z, 1.6, { then: () => { t.set('sleep'); t.b.lieGoal = 1; wake = 0; } }); }
        };
        S.onTick = dt => {
          if (c.state !== 'sleep') return; snore -= dt; if (snore < 0) { snore = 3.4; if (wake < .4) Sound.snore(c.x, c.z); } const d = gap(D, c.b); wake = Math.max(0, wake + dt * (d < 5.5 && D.speed > 2.6 ? 1.15 : -.25));
          if (wake > .5 && !stirred) { stirred = true; S.say_('He stopped snoring. {n} stopped breathing.'); } if (wake < .1) stirred = false; if (wake > 1.25) { c.set('idle'); c.alertDog = 1; }
        };
        Scent.add('key', [[N.x + 1, N.z], [198, -246], [202, -255], [206, -256], [K.x, K.z]], 0x7fb4ff); S.note('Nobody ever looks down.', 5);
        yield* S.use('Take the key', K, { who: 'dog', r: 1.5, up: .7, goal: 'Steal the key', small: 'Get low with C. Do not run near the one who sleeps', hint: { via: [[N.x + 1, N.z], [198, -246], [202, -255], [206, -256], [K.x, K.z]], low: true, run: false } }); if (S.failing) return;
        S.unprop(S.key); Dog.bite(Thing.key()); Sound.click(D.x, D.z); Scent.remove('key'); S.note('Iron, at ten below zero. That can not have tasted good.', .2);
        yield* S.reach('Take it back to him', N, 2.2, { small: 'The same way you came', hint: { via: [[K.x, K.z], [206, -256], [202, -255], [198, -246], [N.x, N.z]], low: true, run: false } }); if (S.failing) return;
        S.onTick = null; Thieves.grab = false; S.freeze(); S.goal(''); Music.play('sneak'); yield* S.cut(() => { Dog.bite(null); Dog.ears = []; S.swap('man'); Cam.back = 0; Man.auto = null; Man.put(N.x - 1.4, N.z + 1.2, 2.6); Man.low = true; m.stand('crouch').hands('reach'); m.snap(); const e = S.by(m, 1.05, .35); Dog.put(e.x, e.z, m.yaw + Math.PI - .3); Dog.set('task', { pose: 'sit', look: () => Dog.headOf(m) }); D.setPose('sit'); Dog.happy = 1; const h = S.by(m, .8, 3.1); S.shot({ pos: [h.x, m.y + 1.15, h.z], look: () => [lerp(m.x, D.x, .4), m.y + .66, lerp(m.z, D.z, .4)], secs: 8, fov: 48 }); }, .5);
        yield* S.say('Over the years {he} has brought me a boot, a dead bird, and half a skunk. This was better.'); Cam.end(); S.freeze(false);
      },
    },
    { // ---- the gate
      set(S) {
        const N = RAID.nest; campNight(S, { man: [N.x, N.z, 2.15], dog: [N.x + .9, N.z - .5, 2.15], yaw: 2.15, cmds: ['low'] }); Man.low = true; keyBox(S, false);
        S.men = [Thieves.add('thief1', { x: 218, z: -255.1, yaw: 0, state: 'sit', range: 12 }), Thieves.add('thief2', { x: 233.6, z: -252.9, yaw: .3, lamp: true, range: 18, route: [[233.6, -252.9, 11, .35]] }), Thieves.add('thief3', { x: RAID.snore.x, z: RAID.snore.z, yaw: 1.2, state: 'sleep', gun: false })];
      },
      *run(S) {
        const N = RAID.nest, E = RAID.east, W = RAID.west, g = RAID.gate, D = Dog.b, m = Man.b, [a, b, c] = S.men; S.allow('low'); Man.low = true; Dog.set('stay', { x: D.x, z: D.z }); Dog.patience = 1e9; for (const t of S.men) { t.alert = t.alertDog = 0; if (t !== c) t.range = 17; } if (c.state !== 'sleep') { c.b.put(RAID.snore.x, RAID.snore.z, 1.2); c.set('sleep'); c.b.lieGoal = 1; c.b.snap(); } if (a.state !== 'sit') { a.b.put(218, -255.1, 0); a.set('sit'); } guardGate(b);
        const seen = () => S.fail('They saw me. Stay low, and stay wide of the light.'); Thieves.shoot = false; Thieves.grab = false; Thieves.watch = true; Thieves.onSpot = seen; Thieves.lure = 26; Thieves.loud = 50;
        S.note('The other one had parked himself in front of the gate, with a lamp and a rifle.', .3); yield* S.reach('Get to the brush by the gate', E, 1.6, { small: 'Go around the light, not through it', via: [[N.x, N.z], [203, -227], [216, -223], [230, -224], [242, -229], [E.x, E.z]], hint: { low: () => far(m.x, m.z, E.x, E.z) < 9 }, lines: [[.45, '{n} stayed put. {He} hated it, but {he} stayed put.']] }); if (S.failing) return; Man.low = true;
        yield* S.say('He was not going to move on his own.'); S.allow('low', 'swap'); yield* S.until_('Be {n}', () => Game.as === 'dog', { small: 'Press Q', want: 'swap', hint: { press: 'swap' } }); if (S.failing) return; S.allow('low'); Man.auto = stayDown; Man.low = true;
        yield* S.reach('Get to the far side of the camp', W, 2.6, { small: 'Behind the tents. Stay out of the light', via: [[N.x, N.z], [193.5, -246], [195, -257], [199, -264], [W.x, W.z]] }); if (S.failing) return;
        let n = 0; const loud = (x, z) => { n++; if (n === 1) { S.say_("'You hear that?'"); a.set('idle'); a.look = null; } if (n === 2) S.say_("'That is a dog.'"); if (n === 3) S.say_("'We do not have a dog.'"); if (n > 1) { a.last = { x, z }; } Thieves.hear(x, z); };
        Dog.ears.push(loud); yield* S.barks(3, 'Make some noise', 'Press F to bark'); yield 1; S.note('The one who snored slept through all of it.', .6);
        // while you are the man, he keeps them busy on his own
        const spots = [[200, -271], [194, -266], [205, -275], [197, -260]]; let k = 0, next = 0; S.onTick = dt => { if (Game.as !== 'man') return; next -= dt; if (next < 0) { next = rand(3, 4.4); const q = spots[k++ % spots.length]; Dog.set('task', { x: q[0], z: q[1], speed: 7, stop: .5, ears: 1, face: b.b }); Dog.bark(1); Hud.hear(D.x, D.z); } };
        S.allow('low', 'swap'); yield* S.until_('Be the man again', () => Game.as === 'man', { small: 'Press Q. {n} will keep them busy', want: 'swap', hint: { press: 'swap' } }); if (S.failing) return; S.allow('low'); Man.auto = null; Man.low = true;
        yield* S.use('Hold to unlock the gate', { x: g.x, z: g.z + 1.3 }, { hold: 1.8, r: 1.9, up: 1.2, goal: 'Unlock the gate', small: 'Be quick. They will get tired of looking', during: dt => { Man.busy = .12; Man.pose('', 'reach'); if (Math.random() < dt * 5) Sound.click(g.x, g.z); }, hint: { run: false } }); if (S.failing) return;
        S.onTick = null; Dog.ears = []; Thieves.watch = false; S.freeze(); S.goal(''); Build.gates.corral.set(true); Sound.gate(g.x, g.z); yield .9; const y = groundY(240, -262), M = Flock.mabel;
        yield* S.cut(() => { Man.put(g.x + .3, g.z + 2.6, Math.PI); Man.b.snap(); Dog.put(240, -267.6, 0); Dog.set('task', { pose: 'stalk', ears: 1 }); const L = Flock.all; L.forEach((s, i) => { const u = i / 11, w = (i % 3) * 1.25; s.x = 235 + u * 7.5; s.z = -260.6 - w - u * .8; s.vx = s.vz = 0; s.fear = 0; s.graze = false; s.b.strike(''); s.b.put(s.x, s.z, headingTo(s.x, s.z, m.x, m.z) + rand(-.2, .2)); }); M.x = 236.4; M.z = -259.5; M.b.put(M.x, M.z, headingTo(M.x, M.z, m.x, m.z)); S.lamp(236.5, y + 2.1, -255.2, 7, 0xffd9a0, 10); S.shot({ pos: [236.9, y + 1.62, -254.7], pos2: [236.8, y + 1.5, -255.3], look: [237.6, y + .55, -261], secs: 9, fov: 46 }); }, .5);
        yield* S.say('Twelve sheep turned around and looked at me.'); const h = S.by(m, 1.7, -.35); S.shot({ pos: [h.x, m.y + 1.5, h.z], look: () => [m.x, m.y + 1.42, m.z], secs: 5, fov: 34 }); Man.b.hands('whistle'); yield* S.say('I put a finger to my lips.'); Man.b.hands('easy'); S.shot({ pos: [M.x + .5, y + 1, M.z + 1.75], look: () => [M.x, y + .72, M.z], secs: 4, fov: 38 }); Sound.bell(M.x, M.z, 1.6); yield .35; Sound.bell(M.x, M.z, 1.5); Sound.baa(M.x, M.z, .86); M.b.mouthGoal = 1; yield* S.say('Mabel rang her bell.'); M.b.mouthGoal = 0;
      },
    },
    { // ---- twelve sheep and three rifles
      music: 'chase',
      set(S) {
        const g = RAID.gate; campNight(S, { open: true, man: [g.x + .3, g.z + 2.6, .1], dog: [240, -267.6, 0] }); S.men = [Thieves.add('thief1', { x: 204, z: -262, yaw: 1.4, state: 'idle' }), Thieves.add('thief2', { x: 201, z: -266, yaw: 1.4, lamp: true, state: 'idle' }), Thieves.add('thief3', { x: RAID.snore.x, z: RAID.snore.z, yaw: 1.4, state: 'idle' })];
      },
      *run(S) {
        const M = S.men, R = TRAIL.out, road = R.slice(0, R.findIndex(q => q[1] > 14)), g = RAID.gate, FORD = PLACE.ford, near = p => { let k = 0, best = 1e9; road.forEach((q, i) => { const d = far(q[0], q[1], p.x, p.z); if (d < best) { best = d; k = i; } }); return k; }; Cam.end(); S.freeze(false); Man.low = false; Man.auto = null; Man.stop(); Man.b.yaw = .1; Cam.behind(Man.b, 0); S.allow('call', 'stay', 'bring');
        Thieves.watch = Thieves.grab = false; Thieves.keep = 26; Thieves.ease = 2.4; Thieves.warn = 4; Thieves.fired = 0; Thieves.brave = true; Thieves.shoot = true; underFire(S, 9, 'Keep them moving, and stay ahead of the rifles.'); Flock.letOut = true; Flock.road = road; Flock.roadPull = 1; for (const s of Flock.all) s.penned = false; Thieves.onShot = () => { for (const s of Flock.all) s.fear = Math.max(s.fear, rand(.6, 1)); };
        if (gap(Dog.b, { x: 240, z: -267.6 }) > 3) Dog.put(240, -267.6, 0); Dog.set('stay', { x: Dog.x, z: Dog.z }); Dog.patience = 1e9; Dog.bark(1); S.note('{n} came over the back fence like it was not there.'); let t = 0; S.onTick = dt => { t += dt; Flock.threats = M.filter(q => q.state === 'chase' || q.state === 'aim').map(q => ({ x: q.x, z: q.z, reach: 12, power: .9 })); if (t > 3.2 && t - dt <= 3.2) { S.say_("'The sheep! He is after the sheep!'"); for (const q of M) { if (q.state === 'sleep') q.b.lieGoal = 0; q.set('chase'); q.cool = rand(1.5, 4); } } };
        yield* S.order('two', 'Get them moving', { small: 'Press 2. {n} knows the work', or: () => t > 14 }); if (Dog.mode !== 'bring' && !Dog.pending) Dog.order('bring'); const lines = [[.12, 'There is no quiet way to move twelve sheep.'], [.4, 'They shot at the noise. There was plenty of noise.'], [.72, 'I had a lot of plans about that river. Every one of them started with the ice holding.']];
        const ahead = () => { const L = Flock.all, k = near(Flock.center(L)), q = road[Math.min(road.length - 1, k + 3)]; return { x: q[0], z: q[1] }; }, end = near({ x: FORD.x, z: FORD.z - 20 }); let best = 0, tick = 0;
        yield dt => {
          tick -= dt; if (tick < 0) { tick = .5; const c = Flock.center(Flock.all), k = near(c), n = Flock.all.filter(s => far(s.x, s.z, Man.x, Man.z) < 42).length; best = Math.max(best, k / end); while (lines.length && best > lines[0][0]) S.note(lines.shift()[1]); Hud.goal('Get them down to the river', `Lead the way. ${n} of 12 with you`); Hud.mark({ x: FORD.x, z: FORD.z - 14, r: 8 }); S.hint = { to: ahead, stop: 2, press: () => (Dog.mode === 'bring' || Dog.pending ? '' : 'two'), run: true }; if (Dog.mode === 'follow' && !Dog.pending && Flock.loose().length) Dog.order('bring'); for (const s of Flock.all) s.fear = Math.max(s.fear, near(s) < k - 5 ? .85 : .5); }
          return Man.z > FORD.z - 24 && Flock.all.filter(s => s.z > FORD.z - 34).length >= 11;
        };
      },
    },
    { // ---- the ice
      set(S) {
        const F = PLACE.ford; campNight(S, { open: true, man: [F.x + 1, F.z - 18, 0], dog: [F.x - 1, F.z - 34, 0] }); Flock.make([[F.x, F.z - 25, 12, 5]], { lead: 10, black: 11 }); S.men = [0, 1, 2].map(i => Thieves.add('thief' + (i + 1), { x: F.x - 6 + i * 5, z: F.z - 62 - i * 3, yaw: 0, state: 'idle', lamp: i === 1 }));
      },
      *run(S) {
        const M = S.men, F = PLACE.ford, R = TRAIL.out, road = R.slice(0, R.findIndex(q => q[1] > 14)), D = Dog.b; S.allow('call', 'stay', 'bring'); Man.auto = null; Flock.pen = null; Flock.letOut = true; Flock.road = road; Flock.roadPull = 1.1; for (const s of Flock.all) s.penned = false; Thieves.watch = false; Thieves.keep = 26; Thieves.ease = 2.6; Thieves.warn = 6; Thieves.fired = 0; Thieves.brave = true; Thieves.shoot = true; underFire(S, 9, 'Get everybody over the ice, and do not stop.'); for (const t of M) if (t.state !== 'aim') t.set('chase');
        let moan = 0, t = 0; S.onTick = dt => { t += dt; moan -= dt; Flock.threats = M.map(q => ({ x: q.x, z: q.z, reach: 12, power: .9 })); if (moan < 0 && Math.abs(Man.z - F.z) < 13) { moan = rand(1.1, 2.2); Sound.ice(Man.x + rand(-6, 6), Man.z - 4, .55); } if (Dog.mode === 'follow' && !Dog.pending && Flock.loose().length) Dog.order('bring'); if (t > 14) for (const s of Flock.all) if (s.z < F.z + 9) s.fear = Math.max(s.fear, .7); };
        if (Dog.mode !== 'bring') Dog.order('bring'); S.note('It talked the whole way over. I did not like what it was saying.', 1); S.goal('Get everybody over the ice', { x: F.x, z: F.z + 16, r: 5 }, 'All twelve, and then some distance'); S.hint = { to: { x: F.x - 1, z: F.z + 17 }, run: true };
        Thieves.onShot = () => { for (const s of Flock.all) s.fear = Math.max(s.fear, rand(.5, .9)); }; yield () => Man.z > F.z + 13 && Flock.all.filter(s => s.z > F.z + 8.5).length >= (t > 40 ? 8 : 11); S.freeze(); S.goal(''); S.onTick = null; Hud.mark(null); Thieves.shoot = false; Flock.threats = [];
        const y = waterY(F.x, F.z), hole = brokenIce(S, F.x, F.z - 2, 4.4), h = groundY(F.x - 7, F.z + 15); hole.visible = false; for (const s of Flock.all) if (s.z < F.z + 9) { s.x = F.x + rand(-4, 4); s.z = F.z + rand(13, 20); s.b.put(s.x, s.z, 0); }
        yield* S.cut(() => { M.forEach((q, i) => { q.b.put(F.x - 2.6 + i * 2.5, F.z - 17 - i * 1.7, 0); q.vx = q.vz = 0; q.tell(F.x - 2.2 + i * 2.1, F.z + 9, 5.2); }); S.lamp(F.x + 2, y + 5, F.z + 2, 14, 0xa9c2f0, 22); S.shot({ pos: [F.x - 6.4, h + 1.35, F.z + 13.6], pos2: [F.x - 5.6, h + 1.2, F.z + 12.4], look: [F.x + .2, y + .7, F.z - 3], secs: 16, fov: 40, shaky: .012 }); }, .35);
        S.say_("'There he is! Go! Go!'"); yield () => M[0].z > F.z - 4.4; Sound.ice(F.x, F.z, 1.7); Sound.crack(F.x, F.z, 1.3); Cam.kick = 1; yield .45; Sound.ice(F.x, F.z, 1.8); hole.visible = true; Music.play('open'); for (const q of M) { q.sunk = 1.02; q.tell(clamp(q.x, F.x - 3, F.x + 3), clamp(q.z, F.z - 4.4, F.z + .6), 1); q.look = { x: q.x + rand(-2, 2), z: q.z + 4 }; if (q.gun) q.gun.visible = false; q.b.hands('up'); q.b.cold = 1; Sound.splash(q.x, q.z, 1.2); FX.splash(q.x, y, q.z, 34, 1.5); } yield 1.2;
        yield* S.say('Twelve sheep, a dog and a man had just walked over that ice. It had about had enough.'); for (const q of M) { q.look = null; q.tell(q.x + rand(-1, 1), F.z - 34, 1.15); q.b.hands('fold'); } S.onTick = dt => { for (const q of M) { q.b.cold = 1; if (q.z < F.z - 6) q.sunk = step(q.sunk || 0, 0, dt * .55); if (q.state === 'told' && q.b.handsPose !== 'fold') q.b.hands('fold'); } };
        yield* S.tell('It is only waist deep there. Nobody drowned.', 'But I had made that walk myself, soaked, in the cold. I knew just how bad they wanted a fire.'); const p = S.by(Man.b, 3.3, 1.2); Dog.put(Man.x + .9, Man.z - .4, Man.b.yaw); Dog.set('task', { pose: 'sit', look: () => Dog.headOf(Man.b) }); S.shot({ pos: [p.x, Man.b.y + 1.25, p.z], look: () => [Man.x + .3, Man.b.y + 1.05, Man.z], secs: 6, fov: 42 }); yield* S.say('They went up. We went home.');
      },
    },
    { // ---- home
      fresh: true, later: 'Sunup', music: 'home',
      set(S) {
        S.scene({ season: 'winter', hour: 'dawn', sky: { snow: .92 }, burnt: true, broken: true, bandana: true, man: [47, 196, -1.4], dog: [50, 194.5, -1.4], cmds: ['bring', 'stay', 'call', 'go'], yaw: -1.4 }); S.live({ air: .2, hunger: .03, man: { health: 70, warm: 55, food: 45 }, dog: { health: 85, warm: 65, food: 45 }, pack: { wood: 3, food: 3, dogCoat: true } });
        Flock.make([[38, 198, 12, 3.6]], { lead: 10, black: 11 }); Flock.pen = Build.PEN; Flock.gate = Build.gates.pen; Flock.road = [[44, 196], [32, 197], [22, 201], [16, 208], [15, 216], [18, 222], [24, 222], [30, 222]]; Flock.roadPull = .8; Build.gates.pen.set(true, true); for (const s of Flock.all) s.penned = false; Needs.onDown = () => S.fail('Almost. Get them in, and then get warm.');
      },
      *run(S) {
        S.note('It took all night. Nobody lay down, not even Mabel.', .4); S.note('The house was black sticks. But the barn was standing, and so was the pen.', .4); yield* penThem(S, 12, 'Put them back where they belong', { tips: [[25, 'I stood by the gate. {He} did the rest. Same as ever.']] });
        yield* S.use('Close the gate', { x: 28.6, z: 222 }, { goal: 'Close the gate', r: 2.6 }); Build.gates.pen.set(false); Sound.gate(30, 222); Man.act(.7, '', 'reach'); yield* S.say('Twelve.'); yield* S.say('I counted again. I just like how it sounds.'); Dog.come(); yield* S.hold(2.5, 'Hold {n}', 'Hold G next to {him}'); S.freeze(); S.goal('');
        yield* S.cut(() => { Needs.stop(); Man.put(26.2, 212.6, -2.2); Man.wear(false); Man.pose('sit', 'warm'); Man.b.snap(); Man.busy = 99; const q = S.by(Man.b, .35, -.8); Dog.put(q.x, q.z, Man.b.yaw + .25); Dog.set('task', { pose: 'lie', look: null }); Dog.b.setPose('lie'); const m = Man.b, h = S.by(m, 3.8, -1.7), k = S.by(m, 3.4, -1.5), y = m.y; S.shot({ pos: [h.x, y + .9, h.z], pos2: [k.x, y + 1, k.z], look: [lerp(m.x, Dog.x, .4), y + .48, lerp(m.z, Dog.z, .4)], secs: 16, fov: 42 }); }, 1);
        yield* S.tell('We lived in the barn until the thaw. Twelve sheep put out a lot of heat.', 'In April I walked back up there. They had cleared out and left the tents.', 'I took the tents.');
      },
    },
  ],
});

/* ---- chapter 8 ---- */
/* Where the pup from the box ended up: under the brush by the hill trail. */
const LOST = { x: -91.3, z: 195.4 };
/* The second dog never looks like the first one. */
const newPup = () => ({ ...Game.dogInfo, coat: Game.dogInfo.coat === 'redTri' ? 'blueMerle' : 'redTri', eyes: Game.dogInfo.eyes === 'amber' ? 'blue' : 'amber', spot: [1, -2, .5] });
/* Ten years on: the same yard, an older man and an older dog. */
function yearsOn(S, o) {
  S.scene({ season: 'lateFall', outfit: 'manOld', gear: false, stage: 'old', bandana: true, ...o }); Dog.trust = 100;
  S.live({ exact: true, air: .2, hunger: .03, man: { health: 86, warm: 74, food: 52 }, dog: { health: 86, warm: 80, food: 52 }, pack: { food: 3, dogCoat: true } });
  Flock.make([[40, 222, 13, 5.4]], { lead: 0, black: 5 }); Flock.pen = Build.PEN; Flock.gate = Build.gates.pen; for (const s of Flock.all) s.penned = true; Build.gates.pen.set(false, true); Needs.onDown = () => S.fail('Slow down. There is no hurry now.');
}

CHAPTERS.push({
  title: 'One Night', card: { season: 'firstSnow', hour: 'dusk', lit: true, pos: [-13, 1.6, 239], pos2: [-10.5, 1.6, 239.5], at: [0, 2.4, 257] }, line: 'Ten years later. First snow.', about: 'An empty box, a cold night, and small tracks.', music: 'open',
  scenes: [
    { // ---- another box
      set(S) {
        yearsOn(S, { hour: 'golden', sky: { snow: .42, falling: .45 }, man: [6.7, 247.7, .9], dog: [5, 246.6, 1.2], cmds: [] }); Build.axe.visible = false; Dog.noHug = true;
        const y = groundY(.9, 254.7); S.box = S.prop(Thing.box(), .75, 254.9, .5, y + .2); S.box.rotation.set(0, .5, 1.5); Dog.set('task', { pose: 'lie', look: () => Dog.headOf(Man.b) }); Dog.b.setPose('lie');
      },
      *run(S) {
        const c = 'Split the firewood', D = Dog.b, y = groundY(.9, 254.7), spot = () => new V3(.9, y + .4, 254.7);
        S.note('Nobody ever did come to fix the power. After fifteen years you quit listening for the truck.', .8); S.note('This was the first snow. We were almost ready.', .5); yield* splitLog(S, c, '0 of 2'); yield .5; S.note('{n} used to run off with the kindling. Now {he} lies there and counts it.', .4); yield* splitLog(S, c, '1 of 2'); Man.stop(); yield 1;
        Dog.set('task', { x: 1.5, z: 251.6, stop: .4, speed: 1.7, ears: 1, face: { x: .9, z: 254.7 }, look: spot, then: () => Dog.bark(.9) }); S.goal(''); S.hint = { wait: true }; let t = 0; yield dt => { t += dt; return Dog.there || t > 7; }; Hud.hear(D.x, D.z); S.note('{n} barked at the porch. {He} does not waste a bark these days.', .3);
        yield* S.reach('See what is on the porch', { x: .9, z: 253.8 }, 1.7); yield* S.use('Look in the box', { x: .9, z: 254.7 }, { goal: 'Look in the box', up: .9 });
        S.freeze(); S.goal(''); FX.story.line([[.6, 254.2], [.2, 252.6], [-.4, 250.6], [-1.6, 248], [-3.6, 245.6], [-6.4, 243.4], [-9.6, 241.4], [-13, 239]], 1, .23);
        yield* S.cut(() => { Man.put(1.9, 253.9, -.9); Man.pose('kneel', 'easy'); Man.b.snap(); Man.busy = 99; Dog.put(-.7, 253.75, 1.1); Dog.set('task', { pose: '', face: { x: .9, z: 254.7 }, look: spot }); S.shot({ pos: [.35, y + 1.1, 251.5], pos2: [.4, y + 1, 251.9], look: [.55, y + .42, 254.6], secs: 12, fov: 46 }); }, .5);
        yield* S.tell('A box on my porch. This time it was empty.', "The note said, 'Smallest of seven. You did all right with the last one. R.'", 'Ten years I had been reading her notes in that ice box. She never said a word about the first box.', 'One corner of this one was chewed clean through.');
        yield* S.cut(() => { Sky.look('firstSnow', 'dusk', 0, { snow: .92, falling: .7 }); const g = groundY(.3, 252); S.shot({ pos: [.62, g + .5, 253.3], pos2: [.35, g + .42, 252.3], look: [-.72, g + .04, 249.9], look2: [-1.4, g + .06, 248.4], secs: 9, fov: 36 }); }, .6); Sound.gust(.5); yield* S.tell('Small tracks went off the porch and out toward the hill.', 'And it was getting dark.');
      },
    },
    { // ---- the old dog goes looking
      fresh: true, music: 'cold',
      set(S) {
        const P = LOST; yearsOn(S, { season: 'firstSnow', hour: 'dusk', sky: { falling: .7, wind: 1 }, storm: .22, as: 'dog', man: [-11.5, 238.6, -1.3], dog: [-15, 236.2, -1.35], yaw: -1.35 }); Needs.air = .24;
        const way = TRAIL.hill.filter(q => q[0] < -15 && q[0] > -91.5); S.way = [...way, [P.x, P.z]]; FX.story.line([[-13, 239], ...S.way], 2, .2); Scent.add('pup', S.way.filter((q, i) => i % 3 === 0 || i === S.way.length - 1), 0x7fb4ff); Little.make(newPup(), P.x, P.z); Little.held = true; Little.b.yaw = .7; Little.b.setPose('cower');
      },
      *run(S) {
        const D = Dog.b, m = Man.b, P = LOST, gone = () => far(D.x, D.z, P.x, P.z), start = gone(); let cry = 2.5, found = false;
        Man.auto = dt => { const d = gap(m, D); if (gone() > 36 && d > 4) Man.walkTo(dt, D.x, D.z, clamp(d * .5, .9, 2.7), 3.6); else Man.steer(dt, 0, 0); };
        S.onTick = dt => { Little.b.shake = found ? 0 : .05; if (found) return; S.stormGoal = lerp(.24, .5, clamp(1 - gone() / start)); cry -= dt; if (cry < 0) { cry = rand(4, 6); const d = gone(), q = toward(D, P, Math.min(d, 11)); Sound.whine(q.x, q.z, .5, clamp(1.3 - d / start, .35, 1)); if (d < 46) Hud.hear(P.x, P.z); } };
        S.note('{n} had {his} nose down before I finished reading.', .4);
        yield* S.reach('Follow the small tracks', P, 3.3, { small: 'Hold R to smell', lines: [[.3, '{He} used to cover this hill in a minute. Now {he} takes {his} time, and {he} does not miss anything.'], [.66, 'The snow got thick, and I lost sight of {him}.']], hint: { via: S.way } });
        found = true; S.freeze(); S.goal(''); Hud.mark(null); const y = groundY(P.x, P.z), L = Little.b;
        yield* S.cut(() => { Dog.put(P.x + 1.15, P.z + 1.05, headingTo(P.x + 1.15, P.z + 1.05, P.x, P.z)); Dog.pose_ = 'sniff'; D.setPose('sniff'); L.setPose('lie'); L.yaw = 1.5; S.shot({ pos: [P.x + 2.25, y + .6, P.z - .75], pos2: [P.x + 1.95, y + .5, P.z - .6], look: [P.x + .2, y + .06, P.z + .38], secs: 11, fov: 46 }); }, .5);
        yield* S.tell('She was under the brush, covered in snow, about as big as my boot.', 'She had quit crying. That is the bad part of getting cold.'); Dog.pose_ = ''; Cam.end(); S.freeze(false); Cam.behind(D, 0);
        yield* S.use('Lie down around her', P, { who: 'dog', r: 2.3, up: .7, goal: 'Get her warm', small: '{n} knows how this works' });
        S.freeze(); S.goal(''); Sound.cloth(P.x, P.z);
        yield* S.cut(() => { Dog.put(P.x + .4, P.z + .35, .45); Dog.pose_ = 'lie'; D.setPose('lie'); const q = S.by(D, .1, .3); L.x = q.x; L.z = q.z; L.yaw = D.yaw + .5; L.setPose('sleep'); D.lookAt = null; Dog.happy = Dog.tired = 0; S.eyesGoal = U.uDogEyes.value = 0; const c = S.by(D, .9, 2), e = S.by(D, .8, 1.75); S.shot({ pos: [c.x, y + .66, c.z], pos2: [e.x, y + .54, e.z], look: [D.x + .1, y + .12, D.z + .1], secs: 9, fov: 40 }); }, .6);
        yield* S.say('{He} did for her what I did for {him}, the night the wind took our fire.'); Cam.end(); Cam.behind(D, .5); S.eyesGoal = 1; S.freeze(false); S.onTick = () => { Dog.drag = 0; };
        yield* S.barks(2, 'Call him', 'Press F to bark'); yield .5; S.onTick = null; S.freeze(); S.goal('');
        yield* S.cut(() => { const q = S.by(D, 1.05, -.2); Man.auto = null; Man.put(q.x, q.z, D.yaw + Math.PI); Man.pose('kneel', 'hug'); m.snap(); Man.busy = 99; Little.hold({ ahead: .3, up: .7, turn: -1, pose: 'lie', dangle: 0 }); Dog.pose_ = 'sit'; D.setPose('sit'); D.lookAt = null; S.eyesGoal = U.uDogEyes.value = 0; const c = S.by(m, .72, -2.4), e = S.by(m, .66, -2.15); S.shot({ pos: [c.x, y + 1, c.z], pos2: [e.x, y + .9, e.z], look: () => [lerp(m.x, D.x, .4), y + .62, lerp(m.z, D.z, .4)], secs: 14, fov: 42 }); }, .7);
        yield* S.tell('I would know that bark anywhere.', 'She weighed about as much as a loaf of bread. I put her inside my coat, where {n} used to ride.');
      },
    },
    { // ---- three of them, walking home
      fresh: true,
      set(S) {
        yearsOn(S, { season: 'firstSnow', hour: 'dusk', sky: { snow: .74, falling: 1, wind: 1 }, storm: .5, man: [-88, 200.6, 1.25], dog: [-89.6, 202, 1.25], cmds: [], yaw: 1.25 }); Needs.air = .34; Little.make(newPup(), -88, 200); Little.hold(); Man.carrying = 'pup'; Man.pose('', 'carry'); Dog.noHug = true;
      },
      *run(S) {
        const m = Man.b, D = Dog.b; let far_ = false, said = 0; Dog.come(); S.note('Then the storm showed up. It had good timing, I will give it that.', .3); S.onTick = () => { if (G.time % 6 < .02) Sound.whine(m.x, m.z, .5, .35); };
        const leg = (x, z, r, lines) => S.reach('Get everybody home', { x, z }, r, {
          small: 'Go at {his} speed', also: () => gap(D, m) < 9, hint: { stop: 2, run: false, to: () => (gap(D, m) > 7 ? { x: m.x, z: m.z } : { x, z }) }, lines,
          each: () => { const g = gap(D, m), now = far_ ? g > 6 : g > 10; if (now !== far_) { far_ = now; Hud.goal('Get everybody home', now ? 'Wait for {n}' : 'Go at {his} speed'); Hud.mark(now ? D : { x, z, r }); if (now && said++ < 1) S.note('I left {him} behind once. Once was enough.'); } },
        });
        yield* leg(-66, 227, 7, [[.4, '{n} walked right behind me, where the wind was not so bad. {He} did not get old by being dumb.']]);      // around the pond, not through it
        yield* leg(0, 252.4, 3, [[.5, 'I could feel her shaking. Then I could feel her chewing on my shirt, and I quit worrying.']]);
        yield* S.use('Go inside', { x: .2, z: 254.7 }, { goal: 'Get inside', up: 1.2 }); S.freeze(); S.goal(''); Sound.gate(0, 256); yield* S.say('The wood was in. The stove was lit. The wind could do what it wanted.');
      },
    },
    { // ---- one night
      fresh: true, later: 'It snowed for two days', music: 'home',
      set(S) {
        yearsOn(S, { season: 'firstSnow', hour: 'morning', sky: { snow: .95, falling: .04, wind: .4 }, man: [-1.1, 253.9, 1.2], dog: [.55, 253.75, -.3], cmds: [] }); Needs.air = .12; Needs.dog.food = Needs.man.food = 46; Dog.set('task', { pose: 'sit', look: () => Dog.headOf(Man.b) }); Dog.b.setPose('sit'); S.bowl = S.prop(Thing.bowl(), .1, 254.55, 0); Little.make(newPup(), -.55, 254.75); Little.held = true; Little.b.yaw = 1.4; Little.b.setPose('sit');
      },
      *run(S) {
        const D = Dog.b, m = Man.b, L = Little.b, bowl = { x: .1, z: 254.55 }; yield* S.use('Split breakfast three ways', () => D, { goal: 'Breakfast', small: 'There are three of you now', r: 2.4, up: .8 }); S.freeze(); S.goal(''); const y0 = groundY(.1, 254.5); yield* S.cut(() => { Man.put(-.62, 253.62, .75); Man.pose('kneel', 'reach'); m.snap(); Man.busy = 99; m.lookAt = new V3(.1, y0 + .1, 254.5); Dog.put(.75, 253.7, -.65); S.shot({ pos: [1.25, y0 + .95, 256.5], pos2: [1.05, y0 + .82, 256.3], look: [-.05, y0 + .42, 254.05], secs: 11, fov: 46 }); }, .4);
        Dog.set('task', { x: .25, z: 254.05, pose: '', face: bowl, stop: .2 }); L.strike(''); Little.held = false; Little.send(-.32, 254.62, 9); yield 1.1; for (let i = 0; i < 6; i++) { D.nod = 1; if (i > 1) L.nod = 1; Sound.chew(D.x, D.z); if (i === 1) Man.b.hands('hold'); yield .5; } D.nod = L.nod = 0; Needs.dog.food += 24; Needs.man.food += 20; Dog.set('task', { x: D.x, z: D.z, pose: 'sit', look: () => Dog.headOf(m) }); Dog.happy = .5;
        yield* S.say('{He} ate {his} third, then looked at mine. So did she.'); Cam.end(); m.lookAt = null; Man.busy = 0; Dog.set('follow'); Dog.happy = 1; S.freeze(false); S.note('That is the rule. Whatever we have, we split it.', .2);
        Little.send(7, 241, 30); yield 3; S.note('Then she found out about snow.', .2); yield* S.reach('Go after her', { x: 1.4, z: 248.4 }, 2.4, { small: 'She has never seen a yard before' }); Dog.come(); Dog.noHug = false;
        S.note('The first thing you teach them is the whistle.', .2); yield 1.6; S.allow('call'); let first = true;
        for (const [text, small] of [['Whistle', 'Press F'], ['Whistle again', 'Watch {n}']]) {
          const from = first ? { x: 7, z: 241 } : { x: 4, z: 238 }; Little.send(from.x, from.z, 30); if (first) { Dog.set('stay', { x: D.x, z: D.z }); } else { Dog.set('task', { x: 4.6, z: 243.5, speed: 1.7, pose: '', ears: 1 }); yield () => Dog.there || Dog.stuck > 2; }
          yield* S.order('call', text, { small }); yield 1.2;
          if (first) { L.strike('bow'); L.barkKick = 1; Sound.bark(L.x, L.z, .42, .6); yield 1.2; yield* S.say('She thought that was very funny.'); Dog.set('follow'); first = false; }
          else { Dog.come(); Dog.happy = 1; yield 1.1; S.hint = { wait: true }; const near = () => Little.send(m.x + (D.x - m.x) * .5 + .4, m.z + (D.z - m.z) * .5 + .3, 3); near(); let t = 0; yield dt => { t += dt; if (Little.t < 2) near(); return (gap(D, m) < 2.4 && gap(L, m) < 2.6) || t > 14; }; }
        }
        S.less('call'); S.goal(''); yield* S.say('{n} came. {He} always does. She watched {him} do it, and then she came too.'); S.freeze();
        yield* S.cut(() => { Needs.stop(); const y = groundY(1, 249.4); Man.put(.4, 249.6, Math.PI); Man.pose('sit', 'knees'); m.snap(); Man.busy = 99; Dog.put(1.3, 249.5, Math.PI); Dog.set('task', { pose: 'lie' }); D.setPose('lie'); Little.held = true; L.dangle = 0; L.x = 1.72; L.z = 249.3; L.yaw = Math.PI + .7; L.setPose('sleep'); S.shot({ pos: [3.5, y + .85, 245.9], pos2: [3, y + 1, 246.3], look: [.9, y + .5, 249.6], secs: 14, fov: 38 }); }, 1);
        yield* S.tell('{n} is slower now. So am I. {He} still gets up before me, and {he} still wants {his} share.', 'And {he} is not done. {He} has a pup to train.', 'Eight tapes. I figured somebody ought to know about {him}.'); const e = groundY(1, 249); S.shot({ pos: [.35, e + 1.3, 252.6], pos2: [.12, e + 1.55, 256.15], look: [.8, e + .8, 249.4], look2: [.72, e + 1.45, 249.4], secs: 9.5, fov: 46, sharp: true });
        yield* S.tell('Nobody ever came to fix it. We did all right.', 'I told her one night.'); yield 1.4;
      },
    },
  ],
});
