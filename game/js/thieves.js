'use strict';
/* The men who steal sheep. They walk their rounds, notice things, chase, and shoot.
   They always miss the first shots, trees and rocks stop bullets, and nobody ever aims at the dog: he is worth money. */

class Thief {
  /* o: route [[x, z, wait]], lamp, gun, state, range */
  constructor(outfit, o) {
    const b = this.b = new Person(outfit); G.scene.add(b.root); this.o = o; this.route = o.route || null; this.leg = 0; this.wait = 0; this.state = o.state || (o.route ? 'round' : 'idle'); this.alert = 0; this.alertDog = 0; this.t = 0; this.shots = 0; this.cool = rand(.4, 1.6); this.pace = rand(.93, 1.07); this.vx = this.vz = 0; this.last = null; this.stuck = 0; this.dodge = 0; this.dodgeT = 0;
    this.range = o.range || 25; b.put(o.x, o.z, o.yaw || 0); b.stepped = (f, x, z) => { if (far(x, z, Sound.ear.x, Sound.ear.z) < 24) footfall(x, z, b.yaw, 0, b.speed, .7); };
    if (o.gun !== false) this.gun = b.hold(Thing.rifle(), 'R', .75); if (this.gun) { this.grip = b.held[b.held.length - 1]; this.grip.turn = 1; this.grip.soft = 9; this.grip.two = o.lamp ? 0 : .30; }
    if (o.lamp) { this.lamp = Thing.lantern(); b.hold(this.lamp, o.gun !== false ? 'L' : 'R', 0); this.light = FX.light({ x: o.x, y: 0, z: o.z, power: 11, reach: 17, flicker: .12, halo: 1.25 }); }
    this.pose(); if (this.state === 'sleep') { b.lieGoal = 1; b.snap(); }
  }
  pose() {
    const b = this.b, s = this.state; if (s === 'sleep') return; if (s === 'sit') { b.stand('step').hands('knees'); if (this.gun) this.gun.visible = false; return; }
    if (this.gun) this.gun.visible = true; b.stand('').hands(s === 'aim' ? 'aim' : this.gun ? 'hold' : this.lamp ? 'lamp' : 'easy'); if (this.grip) { this.grip.up = s === 'aim' ? 0 : .62; this.grip.turn = s === 'aim' ? 0 : 1; }
  }
  set(state) { if (state === this.state) return this; if (this.state === 'sleep') this.b.lieGoal = 0; this.state = state; if (state !== 'sit') this.nap = false; this.t = 0; this.pose(); return this; }
  get x() { return this.b.x; } get z() { return this.b.z; }

  step(dt, x, z, speed, stop = .5) {
    const b = this.b, d = far(b.x, b.z, x, z), e = ease(6, dt); let a = headingTo(b.x, b.z, x, z); if (this.dodgeT > 0) { this.dodgeT -= dt; a += this.dodge; } const v = d < stop ? 0 : speed * this.pace;
    this.vx += (Math.sin(a) * v - this.vx) * e; this.vz += (Math.cos(a) * v - this.vz) * e; const ox = b.x, oz = b.z, s = Math.hypot(this.vx, this.vz);
    if (s > .05) { walkTo(b, b.x + this.vx * dt, b.z + this.vz * dt, .3, { climb: .75, wade: .4 }); if (v) { const r = clamp(turnGap(b.yaw, Math.atan2(this.vx, this.vz)) * 8, -7, 7); b.yaw += r * dt; b.turning = r * .3; } }
    const real = far(ox, oz, b.x, b.z) / dt; b.speed += (Math.min(s, real + .2) - b.speed) * ease(12, dt); if (s < .06) b.speed = 0;
    this.hung = v && real < v * .3 ? (this.hung || 0) + dt : Math.max(0, (this.hung || 0) - dt * .5); if (v && real < v * .3) { this.stuck += dt; if (this.stuck > .4) { this.dodge = (Math.random() < .5 ? 1 : -1) * rand(.8, 1.4); this.dodgeT = rand(.4, 1); this.stuck = 0; } } else this.stuck = 0;
    return d;
  }
  halt(dt) { this.step(dt, this.b.x, this.b.z, 0, 9); }
  face(x, z, dt, rate = 6) { const b = this.b, r = clamp(turnGap(b.yaw, headingTo(b.x, b.z, x, z)) * rate, -6, 6); b.yaw += r * dt; b.turning = r * .3; }
  eyeY() { return this.b.y + 1.6 - this.b.stance.step * .5; }

  /* Can this man see that spot? Gives 0 (no) to 1 (plainly). */
  sees(x, y, z, showing, reach = this.range) {
    if (this.state === 'sleep' || this.nap) return 0; const b = this.b, d = far(b.x, b.z, x, z), r = reach * showing; if (d > r) return 0;
    const side = Math.cos(turnGap(b.yaw + b.lookYaw * .6, headingTo(b.x, b.z, x, z))), close = d < 2.6 * Math.max(showing, .5); if (side < .3 && !close) return 0; if (sightBlocked(b.x, this.eyeY(), b.z, x, y, z)) return 0;
    return clamp(1.15 - d / r, .12, 1);
  }
  update(dt) {
    const b = this.b, m = Man.b; this.t += dt; this.cool -= dt;
    if (Thieves.watch && !['chase', 'aim', 'sleep', 'told'].includes(this.state)) {
      const s = m.root.visible ? this.sees(m.x, Man.headY() - .3, m.z, Man.showing()) : 0; this.alert = clamp(this.alert + (s ? s * 1.5 * dt : -.22 * dt), 0, 1);
      if (this.alert > .4 && this.state !== 'check' && this.state !== 'lured') { this.set('check'); this.last = { x: m.x, z: m.z }; if (!Thieves.quiet) Thieves.say(this, 'huh'); } if (s) this.last = { x: m.x, z: m.z };
      if (this.alert >= 1) Thieves.spot(this);
    }
    if (this.state === 'round') { const p = this.route[this.leg]; if (this.wait > 0) { this.wait -= dt; this.halt(dt); b.lookAt = null; if (p[3] !== undefined) this.face(b.x + Math.sin(p[3]), b.z + Math.cos(p[3]), dt, 3); } else if (this.step(dt, p[0], p[1], this.o.walk || 1.25, .5) < .8) { this.wait = p[2] || .01; this.nextLeg = true; } if (this.nextLeg && this.wait <= 0) { this.nextLeg = false; if (this.oneWay && this.leg === this.route.length - 1) this.gone = true; this.leg = (this.leg + 1) % this.route.length; } if (this.hung > 4) { this.hung = 0; if (this.oneWay && this.leg === this.route.length - 1) this.gone = true; this.leg = (this.leg + 1) % this.route.length; } }
    else if (this.state === 'check' || this.state === 'lured') { const q = this.last, d = this.step(dt, q.x, q.z, this.state === 'lured' ? 1.9 : 1.1, this.state === 'lured' ? 2 : 4); this.face(q.x, q.z, dt, 4); if ((d < 4.5 && this.t > 4) || this.t > (this.state === 'lured' ? Thieves.lure : 7)) { if (this.alert < .4) this.set(this.route ? 'round' : this.o.state || 'idle'); else this.t = 3; } }
    else if (this.state === 'chase') this.chase(dt, m);
    else if (this.state === 'aim') { this.halt(dt); this.face(m.x, m.z, dt, 9); b.lookAt = null; if (this.t > this.hold) this.fire(m); }
    else if (this.state === 'told') { const q = this.goal; if (q) { const d = this.step(dt, q.x, q.z, q.speed || 1.3, .4); if (d < .7) { if (q.face) this.face(q.face.x, q.face.z, dt); if (q.then) { const f = q.then; q.then = null; f(this); } } } else this.halt(dt); if (this.look) this.face(this.look.x, this.look.z, dt); }
    else if (this.state !== 'sleep') { this.halt(dt); if (this.nap) b.lookAt = (this.doze || (this.doze = new V3())).set(b.x + Math.sin(b.yaw + .35) * .5, b.y + .25 + .03 * Math.sin(G.time * 1.1), b.z + Math.cos(b.yaw + .35) * .5); } else b.speed = 0;
    const g = groundY(b.x, b.z) - (this.sunk || 0); b.y += (g - b.y) * ease(16, dt); if (Math.abs(g - b.y) > 2) b.y = g;
    const near = far(b.x, b.z, G.camera.position.x, G.camera.position.z); b.root.visible = near < 190; if (b.root.visible) b.update(dt);
    if (this.light) { this.lamp.getWorldPosition(tmpV); this.light.x = tmpV.x; this.light.y = tmpV.y - .2; this.light.z = tmpV.z; this.light.on = b.root.visible; }
  }
  /* Tell him where to go, for story moments. */
  tell(x, z, speed, o = {}) { this.set('told'); this.goal = { x, z, speed, ...o }; this.look = o.look || null; return this; }

  chase(dt, m) {
    const b = this.b, d = far(b.x, b.z, m.x, m.z), T = Thieves, open = d < 52 && !sightBlocked(b.x, this.eyeY(), b.z, m.x, Man.headY() - .35, m.z); if (open) this.last = { x: m.x, z: m.z, t: G.time };
    if (T.rob && open && d < 2.3) { T.rob(this); return; } if (open && !(T.canLose && d > 45)) this.lost = 0; else this.lost = (this.lost || 0) + dt * (open ? .7 : 1); if (T.canLose && this.lost > (d > 30 ? 9 : 34)) { this.lost = 0; this.alert = 0; if (this.route) { let k = 0, best = 1e9; this.route.forEach((p, i) => { const e = far(p[0], p[1], b.x, b.z); if (e < best) { best = e; k = i; } }); this.leg = k; this.wait = 0; } this.set(this.route ? 'round' : 'idle'); if (!T.all.some(t => t.state === 'chase' || t.state === 'aim')) { T.watch = true; T.fired = 0; if (T.onLost) T.onLost(); } return; }
    const keep = T.keep, speed = d < keep ? 2.2 : d < keep * 1.7 ? 4.4 : d < keep * 3 ? 5.6 : 7.2, q = this.last && !open ? this.last : m; this.step(dt, q.x + Math.sin(this.pace * 90) * 3, q.z + Math.cos(this.pace * 70) * 3, speed, 1); if (this.gun === undefined) return;
    if (open && T.shoot && this.cool < 0 && T.turn <= 0 && d > 3) { T.turn = rand(.5, 1.3) * T.ease; this.hold = rand(.75, 1.15); this.set('aim'); Sound.click(b.x, b.z); }
  }
  fire(m) {
    const b = this.b, T = Thieves, s = Math.sin(b.yaw), c = Math.cos(b.yaw), mx = b.x + s * 1.15 - c * .12, my = b.y + 1.52, mz = b.z + c * 1.15 + s * .12, d = far(b.x, b.z, m.x, m.z); Sound.shot(mx, mz); FX.flash(mx, my, mz); T.fired++; this.shots++; if (T.onShot) T.onShot(this); this.cool = rand(2.2, 4) * T.ease;
    const covered = sightBlocked(b.x, this.eyeY(), b.z, m.x, Man.headY() - .35, m.z) || Man.showing() < .2, chance = T.fired <= T.warn || G.time - T.lastHit < 3.5 ? 0 : clamp(lerp(.62, .12, part(8, 46, d)) * (m.speed > 4 ? .45 : m.speed > 1 ? .75 : 1.15) * (Man.low ? .6 : 1)) / T.ease;
    if (!covered && Math.random() < chance) { T.lastHit = G.time; Man.hits++; Man.hurt = 1; Cam.kick = 1; Sound.thud(m.x, m.z); FX.chips(m.x, m.y + 1.2, m.z, 0xa87a42, 5); if (T.onHit) T.onHit(Man.hits); }
    else { const a = rand(TAU), r = covered ? rand(.4, 1.1) : rand(.9, 2.6), x = m.x + Math.sin(m.yaw) * m.speed * .3 + Math.sin(a) * r, z = m.z + Math.cos(m.yaw) * m.speed * .3 + Math.cos(a) * r; let y = groundY(x, z) + .05, col = U.uSnow.value > .5 ? 0xf0f5fb : 0x8a6b4a; if (covered) { y += rand(.8, 1.6); col = 0x6e5641; } setTimeout(() => { FX.chips(x, y, z, col); if (Math.random() < .6) Sound.zing(x, z); else Sound.thud(x, z); Cam.kick = Math.max(Cam.kick, .55); }, 50); }
    this.set('chase');
  }
  drop() { if (this.light) FX.drop(this.light); this.b.drop(); }
}

const Thieves = {
  all: [], watch: false, shoot: true, keep: 17, ease: 1, turn: 0, fired: 0, warn: 3, lastHit: -9, canLose: false, brave: false, onHit: null, onShot: null, onLost: null, onSpot: null, quiet: false, grab: false, onGrab: null, lure: 16, loud: 34, rob: null,      // lure: how long a noise keeps them looking. loud: how far off they hear it. rob: what happens when one of them walks up to him
  add(outfit, o) { const t = new Thief(outfit, o); this.all.push(t); return t; },
  clear() { for (const t of this.all) t.drop(); this.all = []; this.watch = false; this.shoot = true; this.keep = 17; this.ease = 1; this.fired = 0; this.warn = 3; this.lastHit = -9; this.onHit = this.onShot = this.onLost = this.onSpot = this.onGrab = null; this.quiet = this.grab = this.canLose = this.brave = false; this.lure = 16; this.loud = 34; this.rob = null; },
  /* They have what they came for, or it is getting late: off they go, along the last part of the way they had in mind. */
  leave() { this.watch = false; this.rob = null; this.onLost = null; for (const t of this.all) { if (!t.route || !t.oneWay) { t.gone = true; continue; } const L = t.route, half = Math.floor(L.length * .55); let k = L.length - 1, best = 1e9; for (let i = half; i < L.length; i++) { const e = far(L[i][0], L[i][1], t.x, t.z); if (e < best) { best = e; k = i; } } t.leg = k; t.wait = 0; t.alert = 0; t.set('round'); } },
  /* It is over, and everybody goes back to where he was. */
  settle() {
    this.watch = false; for (const t of this.all) { if (t.state === 'sleep') continue; const o = t.o; t.alert = 0; t.cool = 9; if (t.route) { t.set('round'); continue; } if (far(t.x, t.z, o.x, o.z) < .3) { t.set(o.state || 'idle'); continue; } t.tell(o.x, o.z, 1.5, { then: q => { q.b.x = o.x; q.b.z = o.z; q.b.yaw = o.yaw || 0; q.set(o.state || 'idle'); } }); }
  },
  /* One of them is sure he saw you. */
  spot(t) { if (this.onSpot) { const f = this.onSpot; this.onSpot = null; f(t); return; } this.wake(); },
  wake() { this.watch = false; for (const t of this.all) if (t.state !== 'told') { t.set('chase'); t.cool = rand(.8, 2.6); } },
  /* A bark in the dark: whoever is on his feet nearby goes to look. */
  hear(x, z) { let n = 0; for (const t of this.all) if (t.nap) { if (far(t.x, t.z, x, z) < 15) { t.nap = false; t.last = { x, z }; t.set('check'); n++; } } else if (['round', 'idle', 'check', 'lured'].includes(t.state) && far(t.x, t.z, x, z) < this.loud) { t.last = { x: lerp(t.x, x, .82), z: lerp(t.z, z, .82) }; t.set('lured'); t.t = 0; n++; } return n; },
  say() {},
  update(dt) {
    this.turn -= dt; for (const t of this.all) t.update(dt); if (this.all.some(t => t.gone)) { for (const t of this.all) if (t.gone) t.drop(); this.all = this.all.filter(t => !t.gone); }
    // men trying to catch the dog by hand
    if (this.grab && Dog.b) for (const t of this.all) {
      const d = far(t.x, t.z, Dog.x, Dog.z), b = Dog.b, hid = Dog.low && Hide.at(b.x, b.z), s = t.state === 'told' ? 0 : t.sees(b.x, b.y + .4, b.z, hid ? .12 : Dog.low ? .55 : 1, t.range); t.alertDog = clamp(t.alertDog + (s ? s * 1.9 : -.3) * dt, 0, 1);
      if (t.state !== 'told' && t.state !== 'grab' && t.alertDog >= 1) { t.set('grab'); t.say = 1; if (this.onGrab) this.onGrab('seen', t); }
      if (t.state === 'grab') { t.step(dt, b.x, b.z, 5.1, .4); if (d < 1.15 && !b.air) { if (this.onGrab) this.onGrab('caught', t); } else if (t.t > 5 && (d > 26 || t.alertDog <= .02)) { t.set(t.route ? 'round' : 'idle'); if (this.onGrab) this.onGrab('lost', t); } }
    }
  },
};
