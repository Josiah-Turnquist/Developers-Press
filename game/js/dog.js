'use strict';
/* The dog: what he decides to do on his own, how he takes commands, and what happens when you play as him. */

/* Where the man's palms go when he touches a dog, so they really land on him.
   pet: one hand strokes from his head down his neck. hug: both arms around him. carry: a forearm under his chest and one under his belly. */
function handsOn(b, as) {
  const kept = b.palms || (b.palms = {}); if (kept[as]) { if (as === 'pet') kept.pet.low = (b.stage === 'pup' ? .55 : 0) + smooth(.1, .8, b.A.belly) * (b.stage === 'pup' ? .40 : .62); return kept[as]; }
  const k = b.size / .94, at = (bone, x, y, z) => { const B = b.bone[bone]; B.updateWorldMatrix(true, false); return new V3(x * k, y * k, z * k).applyMatrix4(B.matrixWorld); }, near = () => { const m = Man.b; return (m.x - b.x) * Math.cos(b.yaw) - (m.z - b.z) * Math.sin(b.yaw) < 0 ? -1 : 1; };
  const T = { as, out: .5 };
  if (as === 'pet') { T.low = b.stage === 'pup' ? .55 : 0; T.R = () => { const s = .5 - .5 * Math.cos(G.time * 2.7), p = at('head', 0, b.stage === 'pup' ? .118 : .098, -.030).lerp(at('chest', near() * .05, .190, .060), s); p.y += .035 * Math.sin(s * Math.PI) * k; return b.A.belly > .02 ? p.lerp(at('chest', .045 * Math.sin(G.time * 5.4), -.165, -.10 + .07 * Math.cos(G.time * 5.4)), smooth(.3, .9, b.A.belly)) : p; }; T.L = () => { const p = at('chest', near() * .150, .020, .045); return b.A.belly > .02 ? p.lerp(at('chest', .02, -.15, .09), smooth(.3, .9, b.A.belly)) : p; }; }      // over on his back: it is his belly he wants rubbed
  if (as === 'hug') { T.R = () => at('chest', -near() * .10, .150, -.030); T.L = () => at('chest', -near() * .07, -.045, .165); T.out = .9; }
  if (as === 'carry') { T.L = () => at('chest', -near() * .10, -.150, .020); T.R = () => at('pelvis', -near() * .10, -.135, .060); T.out = .15; }
  return kept[as] = T;
}

const Dog = {
  b: null, x: 0, z: 0, stage: 'grown', size: 1, trust: 45, mode: 'follow', t: 0, spot: null, frozen: false, hop: 0, tired: 0, paw: 1, scared: 0, happy: 0,
  off: { side: 1.1, ahead: -.7 }, out_: null, bank_: null, next: 0, idle: 'look', idleT: 0, stuck: 0, dodge: 0, dodgeT: 0, dodgeWay: 1, sniffing: 0, barked: -9, pant: 0, load: null, then: null, called: 0, low: false, voice: 0,

  /* stage: pup, teen, grown or old */
  make(stage) {
    this.showOff = this.dozing = false; this.want = null; this.apart = this.lain = 0; this.stage = stage; const pup = stage === 'pup', yaw = this.b ? this.b.yaw : 0, x = this.b ? this.b.x : 0, z = this.b ? this.b.z : 0, tied = this.b && this.b.bandana && this.b.bandana.visible;
    if (this.b) this.b.drop();
    const b = this.b = new DogBody(pup ? 'pup' : 'grown', Game.dogInfo); G.scene.add(b.root);
    b.scale = stage === 'teen' ? .8 : 1; this.prize = false; this.sees_ = null; b.tone.uOld.value = stage === 'old' ? 1 : 0; this.soaked = b.tone.uWetDog.value = b.swim = b.swimGoal = 0; this.size = pup ? .5 : stage === 'teen' ? .85 : stage === 'old' ? 1.12 : 1;
    b.stepped = (n, lx, lz) => { if (!b.root.visible) return; const s = Math.sin(b.yaw), c = Math.cos(b.yaw), px = b.x + lx * c + lz * s, pz = b.z - lx * s + lz * c, w = surfaceAt(px, pz); if (w === 'snow' || (w === 'dirt' && !pup)) FX.prints.add(px, pz, b.yaw, pup ? 2 : 1); if (b.speed > 5 && (w === 'snow' || w === 'dirt')) FX.dust(px, b.y, pz, 1); if (w === 'water') FX.splash(px, waterY(px, pz), pz, 2, .5); if (far(px, pz, Sound.ear.x, Sound.ear.z) < 9 && (n[0] === 'f' || b.speed < 4)) Sound.step(px, pz, w, pup ? .1 : .17); };
    b.put(x, z, yaw); this.load = null; this.paw = 1; this.scared = 0; this.tired = 0; if (tied && !pup) b.tie(); this.set('follow'); return b;
  },
  prize: false, sees_: null, heldAt: -9, petAt: -9, petT: 0, bellyAt: -99, leanAt: -99, apart: 0, glee: -9, was_: 0, whimT: 4, lain: 0, dozing: false, want: null, stare: 0, staredAt: -99, peekT: 5, showOff: false,
  put(x, z, yaw = 0) { this.b.put(x, z, yaw); this.b.speed = 0; this.x = x; this.z = z; this.stuck = this.dodgeT = 0; this.b.air = 0; return this; },
  get old() { return this.stage === 'old'; }, get pup() { return this.stage === 'pup'; },
  get trot() { return (this.pup ? 2.9 : this.old ? 1.75 : 4.6) * lerp(.36, 1, this.paw); }, get sprint() { return (this.pup ? 5.2 : this.old ? 2.3 : 10.2) * lerp(.24, 1, this.paw); },

  set(mode, spot = null) { if (this.b.doing && !this.b.doing.d.free) Emote.stop(this.b); this.want = null; this.dozing = false; this.mode = mode; this.spot = spot; this.t = 0; this.out_ = this.bank_ = null; this.stuck = 0; this.dodgeT = 0; this.then = null; this.b.lookAt = null; if (mode !== 'stay') this.b.strike(''); return this; },
  /* Story moments: go somewhere, take a pose, then maybe do something. */
  task(o) { this.set('task', o); this.then = o.then || null; this.there = false; return this; },
  /* Come back to the man, all the way. */
  come() { this.set('follow'); this.called = G.time; return this; },
  sit(look) { return this.task({ x: this.b.x, z: this.b.z, pose: 'sit', look }); },

  /* ---- commands from the man ---- */
  order(what, spot) {
    if (this.frozen || !['follow', 'stay', 'go', 'bring', 'hide', 'hunt', 'fetch', 'home', 'find', 'drink'].includes(this.mode)) return false;
    if (this.mode === 'hide' && what !== 'follow') return false;
    const slow = lerp(.75, .1, part(20, 90, this.trust)) * (this.pup ? 1.7 : 1); this.b.tiltGoal = rand(-1, 1) > 0 ? .3 : -.3; this.b.earsGoal = 1;
    this.pending = { what, spot, at: G.time + slow }; return true;
  },
  obey(p) {
    this.b.tiltGoal = 0;
    if (p.what === 'follow') { this.set('follow'); this.off = { side: 1.1, ahead: -.6 }; this.next = 6; this.called = G.time; if (gap(this.b, Man.b) < 14) this.happy = Math.max(this.happy, .5); }
    if (p.what === 'stay') { this.set('stay', { x: this.b.x, z: this.b.z }); this.patience = this.pup ? rand(2.5, 5) : 1e9; }
    if (p.what === 'go') this.set('go', p.spot);
    if (p.what === 'hunt') { this.set('hunt', p.spot); this.bark(.7); }
    if (p.what === 'home') { const w = Paths.wet(this.b.x, this.b.z, p.spot.x, p.spot.z, false); if (!w) { Emote.play(this.b, 'tilt'); Hud.pop('{n} does not know the way'); return; } this.set('home', p.spot); this.route = new Route(w); this.wayT = 0; this.bark(.8); }
    if (p.what === 'bring') { if (Flock.all.length && Flock.loose().length) this.set('bring'); else Emote.play(this.b, 'tilt'); }
  },

  /* ---- his voice ---- */
  bark(vol = 1) { const b = this.b; b.barkKick = 1; this.barked = G.time; Sound.bark(b.x, b.z, this.size, vol); if (Wolves.all.length) Wolves.hear(b.x, b.z); for (const f of this.ears) f(b.x, b.z); },
  ears: [],
  whine(vol = 1) { Sound.whine(this.b.x, this.b.z, this.size, vol); this.b.tiltGoal = 0; },
  howl() { Sound.howl(this.b.x, this.b.z, this.size); },
  petted(dt) { const b = this.b; if (G.time - this.petAt > 1.2) this.petT = 0; this.petAt = G.time; this.petT += dt; this.happy = Math.min(1, this.happy + dt * .6); b.wiggle = lerp(b.wiggle, 1, ease(4, dt)); if (Math.random() < dt * 1.5) FX.fluff(b.x + rand(-.12, .12), b.y + rand(.35, .6) * b.size, b.z + rand(-.12, .12), Math.random() < .5 ? 0xe9e4da : (COATS[Game.dogInfo.coat] || COATS.blackTri).base); },      // he sheds, like all of them
  mood() {
    if (this.paw < .5) return 'Hurt'; if (this.mode === 'hide' || this.scared > .4) return 'Scared'; const n = Needs.dog; if (Needs.on && n.warm < 28) return 'Cold'; if (Needs.on && n.food < 25) return 'Hungry'; if (Needs.on && n.water < 25) return 'Thirsty';
    if (this.mode === 'bring') return 'Working'; if (this.mode === 'hunt') return 'Hunting'; if (this.mode === 'home') return 'Leading'; if (this.mode === 'find') return 'Found it'; if (this.mode === 'stay') return 'Staying'; if (this.happy > .35) return 'Happy'; if (this.tired > .7) return 'Tired'; if (this.b.posed === 'sleep') return 'Asleep'; if (this.pup) return 'Curious'; return this.trust > 70 ? 'With you' : 'Watchful';
  },
  /* Something in his mouth. */
  bite(mesh) { if (this.load) { if (this.load.drop) this.load.drop(); else this.load.removeFromParent(); } this.load = mesh; if (!mesh) return; const k = this.b.size, h = this.b.bone.head; h.add(mesh); if (this.pup) mesh.position.set(0, -.022, .086); else mesh.position.set(0, -.052, .185); mesh.scale.setScalar(this.pup ? .62 : 1); mesh.rotation.set(0, 0, 0); this.b.mouthGoal = .5; return mesh; },

  /* Move toward a spot at a pace, turning like an animal and sliding around things in the way. */
  go(dt, tx, tz, want, stop = .35) {
    const b = this.b, d = far(b.x, b.z, tx, tz); let sp = d < stop ? 0 : Math.min(want, this.swims ? 1.9 : this.sprint) * clamp((d - stop) / (want * .3 + .25), .22, 1);
    if (this.dodgeT > 0) this.dodgeT -= dt; const turn = turnGap(b.yaw, headingTo(b.x, b.z, tx, tz) + (this.dodgeT > 0 ? this.dodge : 0));
    const top = b.speed > 6 ? 5 : 7.5, r = sp > 0 ? clamp(turn * 8, -top, top) : 0; b.turning += (r * .5 - b.turning) * ease(14, dt); b.yaw += r * dt; sp *= clamp(Math.cos(turn) * 1.15, .1, 1);
    b.speed += (sp - b.speed) * ease(sp > b.speed ? 5.5 : 9, dt); if (sp === 0 && b.speed < .06) b.speed = 0;
    const ox = b.x, oz = b.z; this.shift(dt);
    if (sp > .4) { if (far(ox, oz, b.x, b.z) < b.speed * dt * .35) this.stuck += dt; else this.stuck = Math.max(0, this.stuck - dt * .5); if (this.stuck > .35 && this.dodgeT <= 0) { this.dodgeWay = -this.dodgeWay; this.dodge = this.dodgeWay * rand(.8, 1.5); this.dodgeT = rand(.4, .9); } } else this.stuck = 0;
    return d;
  },
  shift(dt) { const b = this.b; if (b.speed > .02) walkTo(b, b.x + Math.sin(b.yaw) * b.speed * dt, b.z + Math.cos(b.yaw) * b.speed * dt, .22 * b.size / .94 + .02, { climb: b.air ? 1.5 : this.pup ? .5 : .85, wade: this.pup ? .2 : 9, small: true }); },
  /* How deep the water has to be before he has to swim. */
  get afloat() { return this.pup || !this.b ? 9 : .42 * this.b.size / .94; }, swims: false,
  face(x, z, dt, rate = 5) { const b = this.b, r = clamp(turnGap(b.yaw, headingTo(b.x, b.z, x, z)) * rate, -5, 5); if (Math.abs(r) > .25) { b.yaw += r * dt; b.turning += (r * .5 - b.turning) * ease(12, dt); } else b.turning *= Math.exp(-10 * dt); },
  halt(dt) { const b = this.b; b.speed += (0 - b.speed) * ease(9, dt); if (b.speed < .06) b.speed = 0; b.turning *= Math.exp(-10 * dt); this.shift(dt); },

  /* ---- on his own ---- */
  think(dt) {
    const b = this.b, m = Man.b; this.t += dt; if (this.pending && G.time >= this.pending.at) { const p = this.pending; this.pending = null; this.obey(p); }
    this.sniffing = 0; if (this.mode === 'lap') { if (this.nested && G.time - this.heldAt > .25) { this.nested = false; const p = Story.by(m, .55); this.put(p.x, p.z, m.yaw + 1.4); this.set('follow'); this.shakeOff(); } return; }
    if (this.mode === 'follow') this.follow(dt, b, m);
    else if (this.mode === 'stay') { const d = gap(b, m); this.halt(dt); if (this.t > .35 && !b.doing) { if (b.posed !== 'lie') { b.strike(this.t > 16 && !this.pup ? 'lie' : 'sit'); if (b.posed === 'lie') Emote.play(b, 'sigh'); } } b.lookAt = b.doing && b.doing.d.low ? null : this.headOf(m); if (d > 9) { if (this.apart < 9) { this.voice = 0; Sound.whine(b.x, b.z, this.size, .6); } this.apart = d; } else if (d < 3 && this.apart > 9) { this.apart = 0; this.happy = Math.max(this.happy, .7); Emote.play(b, 'dance'); } if (b.posed) this.whim(dt, b, m, d); if (this.t > this.patience) { this.set('follow'); this.broke = true; } }
    else if (this.mode === 'go') { const d = this.go(dt, this.spot.x, this.spot.z, this.sprint * .8, .5); if (d < 1 || this.t > 14 || this.stuck > 2.5) { this.set('stay'); this.patience = 9; } }
    else if (this.mode === 'bring') { const p = Flock.plan(b, Man.b); if (!p) { this.set('follow'); this.done = G.time; this.happy = 1; } else { b.strike(p.stalk ? 'stalk' : ''); this.go(dt, p.x, p.z, p.speed, .4); b.earsGoal = 1; if (p.bark && Math.random() < dt * .5) this.bark(.8); } }
    else if (this.mode === 'hunt') this.hunt(dt, b);
    else if (this.mode === 'fetch') { const d = this.go(dt, m.x, m.z, this.sprint * .62, .9); b.lookAt = null; b.earsGoal = .6; if (d < 1.7) { this.set('follow'); this.idle = 'sit'; this.idleT = 5; if (this.prize) Wild.give(); } }
    else if (this.mode === 'home') this.lead(dt, b, m);
    else if (this.mode === 'find') this.find(dt, b, m);
    else if (this.mode === 'drink') this.sip(dt, b, m);
    else if (this.mode === 'task') this.doTask(dt, b);
    else if (this.mode === 'hide') { if (this.spot && far(b.x, b.z, this.spot.x, this.spot.z) > .7 && this.t < 12) this.go(dt, this.spot.x, this.spot.z, this.sprint * .8, .4); else { this.halt(dt); b.strike('cower'); this.scared = 1; this.voice -= dt; if (this.voice < 0) { this.voice = rand(1.8, 3.4); this.whine(.8); } } b.earsGoal = -1; }
    else this.halt(dt);
  },
  /* After a rabbit: aim for where it will be, not where it is. */
  hunt(dt, b) {
    const r = this.spot, d = gap(b, r); if (r.gone || !Wild.rabbits.includes(r)) { this.set('follow'); if (!this.prize) { b.tiltGoal = 0; if (gap(b, Man.b) < 70) Hud.pop('It got away'); } return; }
    const ahead = clamp(d / 13, 0, .7) * (r.run ? r.fast : 0), creep = !r.run && d > 5 && d < 16; b.strike(creep ? 'stalk' : ''); this.sniffing = creep ? 1 : 0;
    this.go(dt, r.x + Math.sin(r.yaw) * ahead, r.z + Math.cos(r.yaw) * ahead, creep ? 3 : this.sprint * lerp(.82, .97, part(30, 90, this.trust)), .1); b.earsGoal = 1; b.lookAt = null;
    if (r.run && d < 2.6 && !b.air && G.time - (this.leapt || -9) > 1.5 && Math.abs(turnGap(b.yaw, headingTo(b.x, b.z, r.x, r.z))) < .5) { this.leapt = G.time; this.hop = 2.3; b.air = .01; b.speed = Math.max(b.speed, this.sprint); Sound.swish(b.x, b.z); }
    if (d < (G.time - (this.leapt || -9) < .6 ? 1.25 : .85)) { Wild.catchRabbit(r); this.set('fetch'); } else if (this.t > 15 || gap(b, Man.b) > 85) { this.set('follow'); Hud.pop('It got away'); }
  },
  /* Show the man the way: run ahead a little, wait, bark so he can hear where. */
  lead(dt, b, m) {
    const d = gap(b, m), left = far(b.x, b.z, this.spot.x, this.spot.z); this.wayT -= dt; b.earsGoal = .6;
    if (left < 3.5) { this.halt(dt); this.face(m.x, m.z, dt); if (b.posed !== 'sit') b.strike('sit'); b.lookAt = this.headOf(m); if (d < 7 || this.t > 200) { this.set('follow'); this.happy = 1; this.homeAt = G.time; } }
    else if (d > 9.5) { this.halt(dt); this.face(m.x, m.z, dt); b.lookAt = this.headOf(m); if (d > 16 && this.wayT < 2) this.go(dt, m.x, m.z, this.trot, 8); } else { const q = this.route.next(b, 1.6, true); this.go(dt, q.x, q.z, d > 7.5 ? 1.2 : Math.max(2.4, m.speed + 1), .1); b.lookAt = null; if (b.posed) b.strike(''); }
    if (this.wayT < 0) { this.wayT = rand(4, 6.5); this.bark(.9); Hud.hear(b.x, b.z); }
  },
  /* Water: he goes to it on his own and has a drink. When there is snow he just eats some. */
  sip(dt, b, m) {
    const s = this.spot; if (!s.snow && far(b.x, b.z, s.x, s.z) > .5 && this.t < 9 && this.stuck < 1.4) { this.go(dt, s.x, s.z, this.trot, .25); b.lookAt = null; return; }
    if (!this.there_) { this.there_ = true; this.t = 20; this.voice = .5; } this.halt(dt); if (!s.snow) this.face(s.wx, s.wz, dt); b.strike(this.t < 20.4 ? '' : 'graze'); b.lookAt = null; b.earsGoal = 0; this.voice -= dt;
    if (this.voice < 0) { this.voice = s.snow ? .5 : 1.05; if (s.snow) Sound.chew(b.x, b.z); else { Sound.lap(b.x, b.z); FX.splash(s.wx, waterY(s.wx, s.wz), s.wz, 2, .25); } }
    if (this.t > (s.snow ? 22 : 23.2) || gap(b, m) > 24) { if (this.t > 21.5) { Needs.dog.water = Math.min(100, Needs.dog.water + (s.snow ? 16 : 50)); this.happy = Math.max(this.happy, .25); } this.there_ = false; this.set('follow'); Emote.play(b, 'licks'); }
  },
  /* He smells something buried and wants you to come and look. */
  find(dt, b, m) {
    const s = this.spot, d = far(b.x, b.z, s.x, s.z), car = s.type === 'search'; if (s.back > Spots.day || (car && !Scav.smells(s))) { b.dig = 0; this.set('follow'); return; } if (d > (car ? 2 : .8) && this.t < 9 && !(car && this.stuck > 1.2)) { this.go(dt, s.x, s.z, this.trot, car ? 1.7 : .5); return; }
    if (car) {      // something in a car: he sits down next to it and tells you
      this.halt(dt); this.face(s.x, s.z, dt); if (b.posed !== 'sit') b.strike('sit'); b.earsGoal = 1; b.lookAt = this.voice > .8 ? this.eye2 = (this.eye2 || new V3()).set(s.x, b.y + .8, s.z) : this.headOf(m); this.voice -= dt; if (this.voice < 0) { this.voice = rand(2.6, 4.4); this.bark(.75); Hud.hear(b.x, b.z); }
      if (this.t > 24 || gap(b, m) > 30) { s.shy = G.time + 120; this.set('follow'); } return;
    }
    this.halt(dt); this.face(s.x, s.z, dt); b.strike('sniff'); b.dig = .8; if (Math.random() < dt * 5) FX.dust(b.x + Math.sin(b.yaw) * .4, b.y, b.z + Math.cos(b.yaw) * .4, 2); this.voice -= dt; if (this.voice < 0) { this.voice = rand(2.4, 4); b.dig = 0; b.strike(''); this.bark(.8); Hud.hear(b.x, b.z); } if (this.t > 26 || gap(b, m) > 30) { b.dig = 0; s.shy = G.time + 90; this.set('follow'); }
  },
  /* Kneel down with him. It warms you both and he likes it. */
  canHug() { const b = this.b; return b.root.visible && Man.b.root.visible && ['follow', 'stay', 'hide', 'task', 'lap'].includes(this.mode) && !this.noHug && Man.carrying !== 'dog' && !Man.fixed && gap(b, Man.b) < 1.9 && Man.b.speed < 1.6; },
  hug(dt) {
    const m = Man.b, b = this.b, cold = Needs.on && Needs.chill(m.x, m.z) > .25; Needs.holding = this.heldAt = G.time; Man.busy = .14; Man.pose('kneel', cold && gap(m, b) < 1 ? 'hug' : 'pet'); m.lookAt = this.headOf(b); m.touch = handsOn(b, cold && gap(m, b) < 1 ? 'hug' : 'pet'); Man.face(b.x, b.z, dt, 8); this.petted(dt); this.trust = Math.min(100, this.trust + dt * (this.scared > .3 ? 1.6 : .7)); if (this.mode !== 'hide' && this.scared > 0) this.scared = Math.max(0, this.scared - dt * .5); this.hugT = (this.hugT || 0) + dt;
    if (this.pup && cold && gap(m, b) < .8 && this.mode !== 'lap') { this.nested = true; this.set('lap', { ahead: .27, up: .66, left: 0, turn: 1.3, pose: 'lie' }); Sound.cloth(b.x, b.z); }   // a pup fits inside the coat
    const rub = b.doing && b.doing.name === 'belly' ? b.doing.s : 0;
    if (gap(m, b) > (rub ? this.pup ? .5 : .66 : this.pup ? .6 : cold ? .62 : .84) && this.mode !== 'lap') { const a = headingTo(m.x, m.z, b.x, b.z); walkTo(m, m.x + Math.sin(a) * dt * 1.5, m.z + Math.cos(a) * dt * 1.5, .2, { climb: .6, wade: .4 }); } if (this.mode === 'follow') { b.lookAt = this.headOf(m); const q = headingTo(b.x, b.z, m.x, m.z) - rub * 1.2; this.face(b.x + Math.sin(q), b.z + Math.cos(q), dt, 4); this.halt(dt); if (b.posed !== 'sit' && !this.old) b.strike('sit'); this.still_ = .3; if (!cold && !b.doing && this.petT > (this.pup ? 1.4 : 2.6) && this.trust > 48 && this.scared < .1 && G.time - this.bellyAt > 50 && !Build.room && !Man.low) { this.bellyAt = G.time; Emote.play(b, 'belly', { after: () => { if (this.b === b && this.mode === 'follow') Emote.play(b, 'shake'); } }); } }
    if (this.mode === 'hide') { this.scared -= dt * .8; this.soothed = (this.soothed || 0) + dt; if (this.soothed > 1.7) { this.soothed = 0; this.scared = 0; this.set('follow'); } }
  },
  /* Thunder. The more he trusts you, the less it gets to him. Holding him helps right away. */
  spook() { if (this.pup || !this.b.root.visible || !['follow', 'stay', 'find', 'drink'].includes(this.mode)) return; this.scared = Math.max(this.scared, lerp(1.5, .5, part(40, 95, this.trust))); if (this.mode !== 'stay') this.set('follow'); this.off = { side: .6, ahead: -.3 }; this.next = 9; this.whine(.6); if (Needs.on && this.scared > .6) Wild.once('thunder', '{n} hates thunder. It helps if I hold {him}.'); },
  headOf(p) { const k = p === Man.b ? 'eyes_' : 'ears_'; return (this[k] || (this[k] = new V3())).set(p.x, (p === Man.b ? Man.headY() : p.y + (p === this.b ? .6 * this.size : .5)) - .05, p.z); },
  doTask(dt, b) {
    const o = this.spot, at = o.x === undefined ? 0 : far(b.x, b.z, o.x, o.z);
    if (at > (o.stop || .4) && !this.there) { b.strike(o.gait || ''); this.go(dt, o.x, o.z, o.speed || this.trot, (o.stop || .4) * .8); if (this.stuck > 3) this.there = true; }
    else { if (!this.there) { this.there = true; if (this.then) { const f = this.then; this.then = null; f(); if (this.spot !== o) return; } } this.halt(dt); if (o.face) this.face(o.face.x, o.face.z, dt); if (b.posed !== (o.pose || '')) b.strike(o.pose || ''); }
    b.lookAt = o.look ? (typeof o.look === 'function' ? o.look() : o.look) : null; b.earsGoal = o.ears === undefined ? .3 : o.ears; if (this.there && b.speed < .05 && this.paw > .8 && !(o.ears < 0) && (!o.pose || ['sit', 'lie', 'sleep'].includes(o.pose))) this.whim(dt, b, Man.b, 9);
  },
  follow(dt, b, m) {
    if (this.still_ > 0) { this.still_ -= dt; if (b.doing && b.doing.name === 'belly') this.halt(dt); return; }
    const d = gap(b, m), moving = m.speed > .35, crumbs = Man.crumbs; if (this.busy(dt, b, m, d, moving)) return; b.earsGoal = d < 3 ? .1 : .5; if (this.prize && d < 1.9) Wild.give(); if (Wild.on && !this.pup && !this.old) { const n = this.notice(dt, b, d, moving); if (n) return; }
    if (d > 58 && !this.seen()) { this.out_ = null; const c = crumbs[Math.max(0, crumbs.length - 9)]; if (c) this.put(c.x, c.z, headingTo(c.x, c.z, m.x, m.z)); return; }
    if (!this.pup && this.snag(dt, b, m, d, moving)) return;
    if (moving) {
      if (b.posed) { const nap = this.lain; b.strike(''); this.lain = 0; if (nap > 9 && m.speed < 3 && d < 5 && this.calm && Math.random() < .6) { Emote.play(b, 'shake'); return; } } this.idle = 'look'; this.idleT = 0; this.dozing = false; this.next -= dt;
      if (this.next < 0) { this.next = rand(3, 7); const r = Math.random(); this.off = this.old ? { side: rand(-1.4, 1.4), ahead: rand(-3, -1.4) } : r < .42 ? { side: pick([-1.15, 1.15]), ahead: rand(-.8, .3) } : r < .74 ? { side: rand(-1.8, 1.8), ahead: rand(3, 6) } : { side: rand(-6, 6), ahead: rand(1, 4) }; if (Man.low) this.off = { side: 1, ahead: -.8 }; }
      const s = Math.sin(m.yaw), c = Math.cos(m.yaw); let tx = m.x + s * this.off.ahead + c * this.off.side, tz = m.z + c * this.off.ahead - s * this.off.side;
      if (this.stuck > .9 && crumbs.length > 4) { let k = 0, best = 1e9; crumbs.forEach((q, i) => { const e = far(q.x, q.z, b.x, b.z); if (e < best) { best = e; k = i; } }); const q = crumbs[Math.min(crumbs.length - 1, k + 2)]; tx = q.x; tz = q.z; }
      const e = far(b.x, b.z, tx, tz), want = d > 11 ? this.sprint : d > 5.5 ? Math.max(m.speed + 2.4, this.trot) : m.speed + clamp(e * 1.1 - .5, -.6, 2.6);
      this.go(dt, tx, tz, Math.max(.8, want), .3); this.peekT -= dt; const front = (b.x - m.x) * s + (b.z - m.z) * c; if (this.peekT < -1.1) this.peekT = rand(3.5, 8); b.lookAt = this.peekT < 0 && front > 1.2 ? this.headOf(m) : null;      // when he is out in front he looks back to see if you are coming
      this.whim(dt, b, m, d); return;
    }
    if (d > (G.time - this.called < 6 ? 1.75 : 3.1 + (this.idle === 'sniff' ? 2.6 : 0))) { if (b.posed) b.strike(''); const a = headingTo(m.x, m.z, b.x, b.z); this.go(dt, m.x + Math.sin(a) * 1.35, m.z + Math.cos(a) * 1.35, d > 9 ? this.sprint : Math.max(2.2, this.trot * .8), .3); this.idleT = rand(1, 2); this.idle = 'look'; this.dozing = false; this.lain = 0; b.lookAt = this.headOf(m); return; }
    if (this.apart > 12 && !this.load) { if (d > 1.2 && this.calm && this.stuck < .5) { if (b.posed) b.strike(''); this.beside(dt, b, m, .9, clamp(d * 2.2, 1.5, this.sprint * .7)); return; } this.apart = 0; this.happy = 1; if (this.calm) { Emote.play(b, this.pup && Math.random() < .4 ? 'tumble' : 'greet', { after: () => { if (this.mode === 'follow') { this.idle = 'lean'; this.idleT = 7; } } }); return; } }
    if (this.scared > .3) { this.idle = 'look'; this.idleT = 1; this.dozing = false; this.lain = 0; if (d > .95 && this.stuck < .5) { if (b.posed) b.strike(''); this.beside(dt, b, m, .68, d > 4 ? this.sprint * .8 : 2.2); return; } this.halt(dt); const p = this.scared < .75 ? 'sit' : 'cower'; if (b.posed !== p) b.strike(p); this.face(m.x, m.z, dt, 4); b.lookAt = this.headOf(m); return; }      // he wants to be as close to you as he can get
    if (this.idle === 'zoom') { this.zoom(dt, b, m); return; } if (this.idle === 'lean') { this.lean(dt, b, m); return; }
    this.idleT -= dt;
    if (this.idleT < 0) {
      const tired = this.old || Man.still > 16, r = Math.random(), lay = this.lain; if (this.idle === 'lie' && this.dozing && Man.still > 12) { this.idleT = rand(8, 16); return; } this.lain = 0; this.dozing = false; if (lay > 7 && this.calm) { this.idle = 'look'; this.idleT = 5.4; b.strike(''); Emote.play(b, 'stretch'); return; }
      this.idle = this.calm && this.trust > 55 && !Man.low && !Build.room && Man.still > 4 && G.time - this.leanAt > 45 && Math.random() < .4 ? 'lean' : tired && r < .75 ? 'lie' : r < (this.pup ? .3 : .6) ? 'sit' : r < .82 ? 'sniff' : this.pup || this.happy > .3 ? 'play' : 'look'; this.idleT = this.idle === 'lie' ? rand(9, 18) : this.idle === 'lean' ? 7 : this.idle === 'sit' ? rand(5, 10) : rand(2.5, 5);
      if (this.idle === 'sniff') { const a = rand(TAU); this.nose = { x: m.x + Math.sin(a) * rand(1.6, 3.6), z: m.z + Math.cos(a) * rand(1.6, 3.6) }; }
      if (this.idle === 'play') { if (!this.calm || Man.low) this.idle = 'look'; else if (!this.old && !Build.room && Math.random() < .35 && waterDepth(m.x, m.z) < .02) { this.idle = 'zoom'; this.idleT = rand(2.6, 3.6); this.zoomA = headingTo(m.x, m.z, b.x, b.z); this.zoomWay = pick([-1, 1]); b.strike(''); } else Emote.play(b, pick(['bow', 'bow', 'spin', 'dance'])); }
    }
    if (this.idle === 'sniff') { const e = this.go(dt, this.nose.x, this.nose.z, 1.1, .4); b.strike(e < .8 ? 'sniff' : ''); b.lookAt = null; this.voice -= dt; if (e < .8 && this.voice < 0) { this.voice = rand(.7, 1.4); Sound.sniff(b.x, b.z); if (this.idleT < 1 && Math.random() < .3) { this.idle = 'look'; this.idleT = rand(2, 4); b.strike(''); Emote.play(b, 'sneeze'); } } return; }
    this.halt(dt); if (this.idle === 'sit' || this.idle === 'lie') { const p = this.dozing ? 'sleep' : this.idle; if (b.posed !== p) b.strike(p); } else if (b.posed) b.strike('');
    if (this.idle === 'lie') { this.lain += dt; if (this.lain > 17 && !this.dozing && Man.still > 14 && this.calm && this.happy < .3) this.dozing = true; } if (this.dozing) { b.lookAt = null; b.earsGoal = 0; this.whim(dt, b, m, d); return; }
    if (Math.abs(turnGap(b.yaw, headingTo(b.x, b.z, m.x, m.z))) > (this.want ? .25 : 1.3)) this.face(m.x, m.z, dt, 3.4); else if (this.want) { Emote.play(b, this.want); this.want = null; } b.lookAt = this.headOf(m); if (!this.want) this.whim(dt, b, m, d);
  },
  /* Trouble while he follows. Water: he does not sit down in it, he gets out on the nearest bank and waits there. A cliff in the way: he looks for a way around, or swims along until there is a bank he can climb. */
  snag(dt, b, m, d, moving) {
    const deep = waterDepth(b.x, b.z); if (this.out_) { const p = this.out_.pts[this.out_.pts.length - 1]; if (d < 4 || (deep < .03 && far(b.x, b.z, p[0], p[1]) < 1.6) || (!this.swims && gap(m, this.out_.to) > 16)) { this.out_ = null; return false; } const q = this.out_.next(b); if (b.posed) b.strike(''); b.lookAt = null; this.go(dt, q.x, q.z, this.sprint * .8, .2); return true; }
    if ((this.swims || !moving) && d > 6) { const L = this.low_ || (this.low_ = { d: 1e9, t: 0 }); if (d < L.d - .5) { L.d = d; L.t = 0; } else if ((L.t += dt) > 3.5) { L.d = 1e9; L.t = -8; const way = (deep > .05 && Paths.swim(b, m)) || Paths.find(b.x, b.z, m.x, m.z, true); if (way && way.reached !== false) { this.out_ = new Route(way); this.out_.to = { x: m.x, z: m.z }; } } } else this.low_ = null;
    if (moving || (deep < .06 && !(waterDepth(m.x, m.z) > .15 && d < 16))) { this.bank_ = null; return false; }
    if (deep < .06) { if (this.bank_ !== true) { this.bank_ = true; b.strike('sit'); } this.halt(dt); if (Math.abs(turnGap(b.yaw, headingTo(b.x, b.z, m.x, m.z))) > 1.1) this.face(m.x, m.z, dt, 3); b.lookAt = this.headOf(m); return true; }      // the man is standing in the water: wait for him here
    this.bankT = (this.bankT || 0) - dt; if (!this.bank_ || this.bank_ === true || this.bankT < 0) { this.bankT = 1.5; let best = null, w = 1e9; for (let r = 1; r < 15; r += 1) for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, x = b.x + Math.sin(a) * r, z = b.z + Math.cos(a) * r; if (waterDepth(x, z) > .01 || Math.abs(groundY(x, z) - waterY(b.x, b.z)) > .9) continue; const c = r + far(x, z, m.x, m.z) * .7; if (c < w) { w = c; best = { x, z }; } } this.bank_ = best; }
    if (!this.bank_) return false; if (b.posed) b.strike(''); b.lookAt = null; this.go(dt, this.bank_.x, this.bank_.z, 2.6, .1); return true;
  },
  /* A rabbit close by: he freezes and stares at it. That is your sign. Something buried: he goes to dig. */
  notice(dt, b, d, moving) {
    this.look_ = (this.look_ || 0) - dt; const r = this.sees_; if (r && (r.gone || !Wild.rabbits.includes(r) || gap(r, b) > 34)) this.sees_ = null;
    if (this.look_ < 0) { this.look_ = .5; if (!this.sees_) { for (const q of Wild.rabbits) if (gap(q, b) < 27 && !q.gone) { this.sees_ = q; this.pointT = rand(3, 4.5); if (!moving || Math.random() < .5) Hud.hear(q.x, q.z); break; } } if (Wild.dig && d < 12 && this.trust > 35 && !this.prize) for (const s of Spots.close || []) if (((s.type === 'cache' && s.back <= Spots.day) || (Scav.smells(s) && (s.in || null) === Build.room)) && !(s.shy > G.time) && far(s.x, s.z, b.x, b.z) < 15) { this.set('find', s); this.voice = 0; return true; }
      if (Needs.on && Needs.withDog && d < 14 && Needs.dog.water < 72 && !this.prize && !(this.dryT > G.time)) { this.dryT = G.time + 4; const w = Wild.drinkAt(b); if (w) { this.there_ = false; this.set('drink', w); return true; } if (U.uSnow.value > .6 && !Build.room && !moving && Needs.dog.water < 60) { this.dryT = G.time + 25; this.there_ = false; this.set('drink', { snow: true }); return true; } } }
    if (this.sees_ && this.pointT > 0 && d < 13) { this.pointT -= dt; this.halt(dt); this.face(this.sees_.x, this.sees_.z, dt, 6); b.strike(this.pointT > .4 ? 'stalk' : ''); b.earsGoal = 1; b.lookAt = this.eye2 = (this.eye2 || new V3()).set(this.sees_.x, this.sees_.y + .15, this.sees_.z); return true; } return false;
  },
  seen() { const p = tmpV.set(this.b.x, this.b.y + .4, this.b.z).project(G.camera); return p.z < 1 && Math.abs(p.x) < 1.1 && Math.abs(p.y) < 1.1; },

  /* ---- what he feels, and the small things he does about it ---- */
  /* Nobody after you, nothing to do. */
  get calm() { return this.scared < .15 && this.paw > .8 && !this.load && !this.swims && !Wolves.all.length && !Thieves.all.some(t => t.state !== 'sleep' && gap(t.b, this.b) < 60); },
  /* Is there food out? He would like you to know that he has noticed. */
  smells(m) { if (!Needs.on || !Needs.withDog || Needs.dog.food > 88) return 0; const f = Wild.on && Wild.hearth ? Wild.hearth(4) : null; return Needs.dog.food < 34 ? 1 : f && f.on && (Pack.raw || Pack.cooked) && Man.still > 1 ? .8 : 0; },
  /* His feelings. The face and the ears follow them on their own (emotes.js). */
  feel(dt, b) {
    const f = b.mood, m = Man.b, n = Needs.dog, held = G.time - this.petAt < .3, near = m.root.visible ? gap(b, m) : 99, nap = b.posed === 'sleep', idle = b.speed < .3 && ['follow', 'stay'].includes(this.mode); if (this.happy - this.was_ > .4) this.glee = G.time; this.was_ = this.happy; if (this.apart > 0 || near > 12) this.apart = Math.max(this.apart, near < 99 ? near : 0);
    f.worry = clamp(Math.max(this.scared, this.mode === 'hide' ? 1 : 0, this.paw < .5 ? .5 : 0)) * (held ? .4 : 1); f.joy = clamp(Math.max(this.happy * 1.1, held ? 1 : 0)); f.bliss = held && f.worry < .5 ? 1 : 0;
    f.alert = this.pending || (this.sees_ && this.pointT > 0) || ['hunt', 'bring', 'find', 'home'].includes(this.mode) ? 1 : 0; f.cold = Needs.on && Needs.withDog && n.warm < 36 ? 1 - n.warm / 60 : 0;
    f.plead = held || nap ? 0 : idle && G.time - this.petAt < 3 ? .9 : idle && near < 4 ? this.smells(m) : this.mode === 'stay' && near > 5 && this.t > 2 ? .7 : 0; f.sleepy = nap ? 1 : b.posed === 'lie' ? part(3, 12, this.lain) * .9 : idle && (Clock.h > 21.5 || Clock.h < 5) && Clock.on ? .45 : 0;
  },
  /* He wants something from you, or he is just glad: you look down at him. */
  noticed(b, m) { const o = b.doing, on = o && o.t > .25 && (o.d.poses || o.d.finish || ['boop', 'tilt', 'dance', 'yawn', 'sneeze'].includes(o.name)) && this.mode === 'follow' && Game.as === 'man' && m.speed < .3 && !Man.low && !Man.fixed && gap(b, m) < 3.2; if (on) { m.lookAt = this.headOf(b); this.eyed = true; } else if (this.eyed) { this.eyed = false; if (m.lookAt === this.ears_) m.lookAt = null; } },
  /* In the middle of something: he finishes it, or drops it when you walk off. */
  busy(dt, b, m, d, moving) {
    const o = b.doing; if (!o || o.d.free) return false; if (!o.off && (d > 9 || this.pending || !this.calm || (moving && !o.d.finish && d > 2))) Emote.stop(b); if (o.off && o.w < .16) return false;
    this.halt(dt); b.lookAt = o.d.low ? null : this.headOf(m); return true;
  },
  /* Round and round you, as fast as he can. */
  zoom(dt, b, m) {
    this.idleT -= dt; const a = this.zoomA += this.zoomWay * dt * 2.1, r = this.pup ? 1.9 : 3.3; if (this.idleT < 0 || this.stuck > .5 || !this.calm) { this.idle = 'look'; this.idleT = 2.6; this.zoomed = G.time; if (this.calm) Emote.play(b, 'bow'); return; }
    this.go(dt, m.x + Math.sin(a + this.zoomWay * .5) * r, m.z + Math.cos(a + this.zoomWay * .5) * r, this.sprint * (this.pup ? .8 : .66), .1); this.happy = Math.max(this.happy, .6); b.lookAt = null; b.earsGoal = -.2;
  },
  /* Right up to you, by the short way. */
  beside(dt, b, m, r, speed) { const a = headingTo(m.x, m.z, b.x, b.z); b.lookAt = this.headOf(m); return this.go(dt, m.x + Math.sin(a) * r, m.z + Math.cos(a) * r, speed, .12); },
  /* He sits down next to your leg and leans on it with everything he has. Every owner of an Aussie knows this one. */
  lean(dt, b, m) {
    this.idleT -= dt; if (this.idleT < 0 || !this.calm || this.stuck > .5) { this.idle = 'look'; this.idleT = 2; return; } if (b.posed) b.strike(''); const s = Math.sin(m.yaw), c = Math.cos(m.yaw), L = (b.x - m.x) * c - (b.z - m.z) * s > 0 ? 1 : -1, r = .17 + .20 * b.size, x = m.x + c * r * L - s * .03, z = m.z - s * r * L - c * .03, e = far(b.x, b.z, x, z);
    if (e > .13) { this.go(dt, x, z, clamp(e * 2, .6, 2), .05); b.lookAt = null; return; } this.halt(dt); if (Math.abs(turnGap(b.yaw, m.yaw)) > .16) { this.face(b.x + s, b.z + c, dt, 6); return; } this.leanAt = G.time; this.idle = 'look'; this.idleT = 3; Emote.play(b, 'lean', { s: L });
  },
  /* You look at him for a while: he tilts his head at you. */
  stared(dt, b) {
    const p = tmpV.set(b.x, b.y + .6 * b.size, b.z), away = p.distanceTo(G.camera.position); p.project(G.camera); const on = p.z < 1 && away < 6.5 && Math.abs(p.x) < .2 && Math.abs(p.y) < .34; this.stare = on ? this.stare + dt : 0;
    if (this.stare > 1.5 && G.time - this.staredAt > 16) { this.staredAt = G.time; this.stare = 0; return Emote.play(b, 'tilt'); } return false;
  },
  /* Every few seconds he does something dogs do. What it is depends on how he feels, how he sits and what is around. */
  whim(dt, b, m, d) {
    this.whimT -= dt; if (b.doing || b.air || this.swims || this.load || this.pending || b.mood.alert > .5 || this.scared > .3 || this.mode === 'lap') return; const walks = b.speed > .3, p = b.posed, up = !p, sit = p === 'sit', lie = p === 'lie', scene = this.mode === 'task', you = Game.as === 'dog', calm = this.calm;
    if (!walks && !scene && !you && !p.startsWith('sl') && this.stared(dt, b)) return; if (this.whimT > 0) { if (G.time - this.glee < 3 && calm && !walks && !scene && !you && !Man.low && !lie) { this.glee = -9; Emote.play(b, sit ? 'dance' : pick(this.old ? ['dance'] : ['spin', 'bow', 'dance'])); this.whimT = rand(4, 7); } return; }
    this.whimT = walks ? rand(6, 14) : this.showOff ? rand(2.2, 4) : scene ? rand(6, 12) : rand(3.6, 8.5); if (p === 'sleep') { Emote.play(b, 'dream', { quiet: scene }); return; }
    const L = [], add = (w, name) => { if (w > 0 && name !== this.last_) L.push([w, name]); }, glad = this.happy > .35 || this.pup, food = scene ? 0 : this.smells(m), F = Sky.flakes.material.uniforms, snow = F.uAmount.value > .12 && F.uRain.value < .3, late = b.mood.sleepy > .3, close = d < 2.3 && !you;
    add(food ? 3 : 1.4, 'lick'); add(.8, 'whiff'); add(.3, 'sneeze'); add(late ? 2.4 : walks ? 0 : .4, 'yawn'); if (!walks) add(.7, 'hm');
    if (!walks && !scene && calm && !Man.low) {
      if (sit) { add(1.3, 'scratch'); if (close) { add(food ? 5 : .9, 'paw'); add(food ? 2 : 0, 'dance'); } }
      if (up) { add(.7, 'shake'); if (!this.old) { add(glad ? 1.6 : .12, 'bow'); add(glad ? .8 : 0, 'spin'); add(snow ? 3 : 0, 'snap'); } if (this.pup) add(2, 'tumble'); if (close) { add(food ? 3 : 1.3, 'boop'); add(food ? 3 : 0, 'dance'); } }
      if (lie) { add(1, 'licks'); add(2, 'chin'); if (close && this.trust > 55 && !you) add(glad ? 1.4 : .35, 'belly'); }
    } else if (scene && this.showOff) { add(2, 'tilt'); add(1.6, 'paw'); add(1, 'scratch'); add(1.2, 'yawn'); add(1.4, 'dance'); } else if (sit) add(.5, 'scratch');
    let r = Math.random() * L.reduce((q, [w]) => q + w, 0); for (const [w, name] of L) { r -= w; if (r <= 0) { this.last_ = name; if (name === 'paw' || name === 'boop') { if (scene) Emote.play(b, name, { quiet: true }); else this.want = name; } else Emote.play(b, name, { quiet: scene && !this.showOff, after: name === 'chin' ? () => { if (this.mode === 'follow' && this.idle === 'lie' && Man.still > 14) this.dozing = true; } : null }); if (food && !scene && Needs.dog.food < 25 && Math.random() < .4) Sound.whine(b.x, b.z, this.size, .5); return; } }
  },

  /* ---- you are the dog ---- */
  control(dt) {
    const b = this.b, m = this.frozen ? { x: 0, y: 0, l: 0 } : Input.move(), smell = !this.frozen && (Input.is('smell') || Input.is('mouse2')); this.sniffing = smell ? 1 : 0; if (Input.hit('low') && !this.frozen) this.low = !this.low;
    const run = Input.running() && !smell, top = this.swims ? 2.1 : (smell ? 2.3 : run ? this.sprint : this.low ? 1.7 : this.trot) * this.drag; if (run) this.low = false; let sp = top * m.l;
    if (m.l > .08) { const s = Math.sin(Cam.yaw), c = Math.cos(Cam.yaw), dir = Math.atan2(s * m.y - c * m.x, c * m.y + s * m.x), turn = turnGap(b.yaw, dir), cap = b.speed > 6 ? 5.2 : 9, r = clamp(turn * 10, -cap, cap); b.yaw += r * dt; b.turning += (r * .45 - b.turning) * ease(14, dt); sp *= clamp(Math.cos(turn) * 1.2, .12, 1); } else b.turning *= Math.exp(-10 * dt);
    b.speed += (sp - b.speed) * ease(sp > b.speed ? 4.5 : 8, dt); if (sp < .02 && b.speed < .06) b.speed = 0; this.shift(dt);
    if (Input.hit('jump') && !b.air && !this.frozen && this.paw > .6) { this.hop = this.pup ? 2.9 : 4.7; b.air = .01; Sound.swish(b.x, b.z); }
    if (!this.frozen && (Input.hit('call') || Input.hit('mouse1')) && G.time - this.barked > .32) this.bark();
    this.restT = b.speed > .1 || smell ? 0 : (this.restT || 0) + dt;
    if (b.doing && !b.doing.d.free && (this.restT < .1 || this.pose_ || this.frozen)) Emote.stop(b); if (!this.pose_) b.strike(smell ? 'sniff' : this.low ? 'stalk' : this.restT > 6 ? 'sit' : ''); else b.strike(this.pose_); if (this.restT > 2.5 && !this.low && !this.pose_ && !this.frozen) this.whim(dt, b, Man.b, 9);
    b.earsGoal = smell ? 0 : .6; b.lookAt = null; if (smell) { this.voice -= dt; if (this.voice < 0) { this.voice = .75; Sound.sniff(b.x, b.z); } }
    this.t += dt; if (Wild.on && !this.prize && b.speed > 2.5) for (const r of Wild.rabbits) if (!r.gone && gap(r, b) < (b.air ? 1.25 : .95)) { Wild.catchRabbit(r); break; } if (this.prize && Man.b.root.visible && gap(b, Man.b) < 1.9 && !Man.gone) Wild.give();
  },
  drag: 1, pose_: '',

  update(dt) {
    const b = this.b; if (!b) return;
    if (b.air) { b.air += this.hop * dt; b.airSpeed = this.hop; this.hop -= 12.5 * dt; if (b.air <= 0) { b.air = 0; b.airSpeed = 0; FX.dust(b.x, b.y, b.z, 2); Sound.step(b.x, b.z, surfaceAt(b.x, b.z), .4); } }
    if (this.mode !== 'carried' && this.mode !== 'lap') { this.paddle(dt, b); const g = this.swims ? Math.max(groundY(b.x, b.z), waterY(b.x, b.z) - this.afloat - .03 * b.size + Math.sin(G.time * 5.2) * .012) : groundY(b.x, b.z), k = b.y < g ? 22 : b.air ? 6 : 15; b.y += (g - b.y) * ease(k, dt); if (Math.abs(g - b.y) > 2.4) b.y = g; } else b.swimGoal = 0;
    this.x = b.x; this.z = b.z; this.tired = clamp(this.tired + (b.speed > 6 ? dt * .09 : -dt * .05)); this.happy = Math.max(0, this.happy - dt * .035); this.scared = Math.max(0, this.scared - dt * .12);
    const want = this.happy > .35 && this.mode !== 'bring' ? this.happy : 0; if (!this.frozenWiggle) b.wiggle += (want * (b.speed > 3 ? .4 : 1) - b.wiggle) * ease(3, dt);
    b.limp = this.paw < .95 ? clamp(1 - this.paw + .25) : 0;
    const nap = b.posed === 'sleep', pant = !nap && (this.tired > .22 && b.speed < 9 || this.happy > .55); b.mouthGoal = this.load ? .42 : pant ? .72 : this.happy > .3 && !nap ? .34 : 0; this.pant -= dt; if (pant && !this.load && this.pant < 0) { this.pant = .44; if (far(b.x, b.z, Sound.ear.x, Sound.ear.z) < 7) Sound.pant(b.x, b.z, this.size); }
    if (b.shake) b.shake = Math.max(0, b.shake - dt * .8);
    if (U.uSnow.value > .4 && !Build.room) { this.puff = (this.puff || 0) - dt; if (this.puff < 0 && b.root.visible) { this.puff = pant ? .45 : 2.2; FX.breath(b.x + Math.sin(b.yaw) * .5 * b.size, b.y + .6 * b.size * (1 - b.pose.lie * .5), b.z + Math.cos(b.yaw) * .5 * b.size, b.yaw, .6); } }
    this.feel(dt, b); this.noticed(b, Man.b); b.update(dt);
  },
  /* In water. Deep enough and he swims, only his back and his head showing. Back on land he shakes it all out. */
  paddle(dt, b) {
    const deep = b.root.visible ? waterDepth(b.x, b.z) : 0; this.swims = deep > this.afloat; if (deep > .18 && !this.pup) this.soaked = Math.min(1, (this.soaked || 0) + dt * (this.swims ? 1.4 : .4)); else if (this.soaked > .5) { this.dryT_ = (this.dryT_ || 0) + dt; if (this.dryT_ > .5) { this.dryT_ = 0; this.soaked = .34; this.shakeOff(); } } else this.soaked = Math.max(0, (this.soaked || 0) - dt * .012);
    b.swimGoal = this.swims ? 1 : 0; const wet = b.tone.uWetDog; wet.value += (clamp(this.soaked * 1.5) - wet.value) * ease(this.soaked > .4 ? 3 : .6, dt);
    if (deep > .04 && (b.speed > .3 || this.swims) && (this.rippleT = (this.rippleT || 0) - dt) < 0) { this.rippleT = this.swims ? (b.speed > .4 ? .2 : .55) : .3; const s = Math.sin(b.yaw), c = Math.cos(b.yaw), q = (this.swims ? .30 : .1) * b.size; FX.ripple(b.x + s * q, b.z + c * q, this.swims ? 1 : .6); }
    if (this.swims) { if (b.posed) b.strike(''); this.splashT = (this.splashT || 0) - dt; if (this.splashT < 0) { this.splashT = b.speed > .4 ? .34 : .9; const y = waterY(b.x, b.z), s = Math.sin(b.yaw), c = Math.cos(b.yaw), l = rand(-.1, .1); FX.splash(b.x + s * .36 + c * l, y, b.z + c * .36 - s * l, b.speed > .4 ? 3 : 1, .24); if (far(b.x, b.z, Sound.ear.x, Sound.ear.z) < 22) Sound.splash(b.x, b.z, .09); } }
  },
  soaked: 0,
  shakeOff() { Emote.play(this.b, 'shake'); },
};
