'use strict';
/* How a four-legged animal moves: walking, trotting, running, sitting, lying down, sniffing and so on.
   Every leg reaches for a spot on the real ground, so paws land where they should on hills. */

const POSES = {   // hip and chest: how far they drop. front/hind: how far the feet slide forward. spread: how far the feet move out to the sides, narrow: takes that back for the front ones. neck/head: tilt (more = down). wrist/hock: how far they come down to the ground behind the toes
  sit:    { hip: -.285, chest: -.055, hipZ: -.02, front: -.07, hind: .185, spread: .050, narrow: .060, neck: -.12, head: .02, hock: .80 },
  lie:    { hip: -.355, chest: -.325, hipZ: 0, front: .135, hind: .165, spread: .05, neck: -.05, head: 0, wrist: 1.05, hock: 1.10 },
  sleep:  { hip: -.362, chest: -.335, hipZ: 0, front: .120, hind: .165, spread: .055, neck: 1.18, head: .12, wrist: 1.05, hock: 1.10 },
  stalk:  { hip: -.075, chest: -.12, hipZ: 0, front: .02, hind: .02, spread: .01, neck: .85, head: -.02 },
  bow:    { hip: .015, chest: -.27, hipZ: -.03, front: .15, hind: -.02, spread: .03, neck: -.25, head: -.05 },
  sniff:  { hip: 0, chest: -.105, hipZ: 0, front: .06, hind: 0, spread: 0, neck: 2.0, head: .62 },
  graze:  { hip: 0, chest: -.055, hipZ: 0, front: .05, hind: 0, spread: 0, neck: 2.2, head: 1.0 },
  howl:   { hip: -.285, chest: -.045, hipZ: -.02, front: -.07, hind: .185, spread: .050, narrow: .060, neck: -.4, head: -.95, hock: .80 },
  cower:  { hip: -.17, chest: -.2, hipZ: 0, front: .05, hind: .08, spread: .02, neck: .75, head: .15, hock: .35 },
};
const LEGS = ['hL', 'hR', 'fL', 'fR'];

class Beast {
  constructor(plan, geo, mat) {
    this.plan = plan;
    this.root = new THREE.Group();
    const c = skinnedCopy(geo, mat, plan.bones);
    this.skin = c.mesh; this.bone = c.by; this.rest = c.rest; this.bones = c.bones;
    this.root.add(this.skin);
    this.size = plan.bones.pelvis[2] / .5;                              // compared with a grown dog
    this.x = 0; this.z = 0; this.y = 0; this.yaw = 0; this.speed = 0; this.turning = 0; this.air = 0; this.airSpeed = 0;
    this.phase = Math.random(); this.t = Math.random() * 50; this.moving = 0; this.gait = 0;
    this.pose = {}; this.poseGoal = {};
    for (const p in POSES) this.pose[p] = this.poseGoal[p] = 0;
    this.lookYaw = 0; this.lookPitch = 0; this.lookAt = null; this.tilt = 0; this.tiltGoal = 0;
    this.mouth = 0; this.mouthGoal = 0; this.wiggle = 0; this.ears = 0; this.earsGoal = 0; this.limp = 0; this.shake = 0; this.dig = 0; this.barkKick = 0; this.nod = 0; this.dangle = 0;
    this.scale = 1; this.lean = 0; this.stepped = null; this.swim = 0; this.swimGoal = 0;      // swim: 1 = off the bottom, legs paddling
    for (const n of ['neck', 'head']) this.bone[n].rotation.order = 'YXZ';
    const r = this.rest, leg = (u, l, p, toe) => {
      const a = r[u], b = r[l], w = r[p], v = (m, n) => [n.y - m.y, n.z - m.z], ang = ([y, z]) => Math.atan2(z, -y), L = ([y, z]) => Math.hypot(y, z), s1 = v(a, b), s2 = v(b, w);
      return { l1: L(s1), l2: L(s2), a1: ang(s1), a2: ang(s2), paw: [-w.y, toe - w.z], x: w.x, toe };
    };
    const F = plan.toes || { f: r.fPL.z + .025, h: r.hPL.z + .035 };
    this.legs = {
      fL: { ...leg('fUL', 'fLL', 'fPL', F.f), u: 'fUL', l: 'fLL', p: 'fPL', t: 'fTL', from: 'chest', bend: -1, on: [.25, .5, .46] },
      fR: { ...leg('fUR', 'fLR', 'fPR', F.f), u: 'fUR', l: 'fLR', p: 'fPR', t: 'fTR', from: 'chest', bend: -1, on: [.75, 1, .62] },
      hL: { ...leg('hUL', 'hLL', 'hPL', F.h), u: 'hUL', l: 'hLL', p: 'hPL', t: 'hTL', from: 'pelvis', bend: 1, on: [0, 0, 0] },
      hR: { ...leg('hUR', 'hLR', 'hPR', F.h), u: 'hUR', l: 'hLR', p: 'hPR', t: 'hTR', from: 'pelvis', bend: 1, on: [.5, .5, .13] },
    };
    this.back = Math.hypot(r.chest.z - r.pelvis.z, r.chest.y - r.pelvis.y);
    this.inv = { pelvis: new THREE.Matrix4(), chest: new THREE.Matrix4() };
    this.fast = false;                                                  // true = skip small touches (for animals far away)
  }
  put(x, z, yaw = this.yaw) { this.x = x; this.z = z; this.yaw = yaw; this.y = groundY(x, z); return this; }
  /* Pick one body pose. '' means standing. */
  strike(name, amount = 1) { for (const p in this.poseGoal) this.poseGoal[p] = p === name ? amount : 0; this.posed = name || ''; }
  setPose(name) { this.strike(name); for (const p in this.pose) this.pose[p] = this.poseGoal[p]; }

  update(dt) {
    this.t += dt;
    const k = this.size, v = this.speed / Math.sqrt(k), t = this.t, r = this.rest, B = this.bone;
    this.swim += (this.swimGoal - this.swim) * ease(this.swimGoal ? 8 : 5, dt); const wet = this.swim < .004 ? 0 : this.swim;
    this.moving += (Math.max(wet, part(.02, .35, v + Math.abs(this.turning) * .14 * k)) - this.moving) * ease(12, dt);
    const gaitGoal = wet > .4 ? 1 : v < 1.75 ? 0 : v < 4.6 ? 1 : 2;
    this.gait += clamp(gaitGoal - this.gait, -dt * 5, dt * 5);
    const g = this.gait, g3 = (a, b, c) => (g < 1 ? lerp(a, b, g) : lerp(b, c, g - 1));
    const stride = g3(.52 + .16 * v, .74 + .13 * v, 1.2 + .21 * v), duty = g3(.66, .46, .28), go = Math.max(v, Math.abs(this.turning) * .16, wet * 1.5);
    const was = this.phase;
    this.phase = (this.phase + dt * go / stride) % 1;
    const ph = this.phase, m = this.moving, run = clamp(g - 1), trot = clamp(1 - Math.abs(g - 1));

    // body pose
    const P = { hip: 0, chest: 0, hipZ: 0, front: 0, hind: 0, spread: 0, narrow: 0, neck: 0, head: 0, wrist: 0, hock: 0 };
    let posed = 0;
    for (const n in this.pose) {
      this.pose[n] += (this.poseGoal[n] - this.pose[n]) * ease(n === 'sleep' ? 3.4 : 7.5, dt);
      const w = this.pose[n]; if (w < .002) continue;
      const q = (this.plan.rest && this.plan.rest[n]) || POSES[n]; posed += w;
      for (const f in q) P[f] += q[f] * w;
    }
    posed = Math.min(1, posed);
    const legScale = this.plan.legScale || 1;                           // short-legged animals fold less
    const still = 1 - m, breath = Math.sin(t * (this.mouth > .3 ? 14 : 2.1)) * .004;
    const bob = m * (g3(.007 * Math.cos(ph * 4 * Math.PI), .014 * Math.cos(ph * 4 * Math.PI + 1), 0));
    // at a run he stays low and level: his nose and shoulders do not pump up and down, his back does the work. It rounds as the hind legs swing in under him and stretches flat as they push off.
    let hip = (P.hip * legScale + bob - run * m * (.014 * Math.cos((ph - .10) * TAU) + .010)) * k, chest = (P.chest * legScale + bob + breath * still - run * m * (.016 * Math.cos((ph - .60) * TAU) + .036)) * k;
    const flex = run * m * (.03 + .13 * Math.cos((ph - .87) * TAU));
    if (this.dig) chest -= .1 * k * this.dig;
    if (wet) { hip -= .085 * k * wet; chest -= .02 * k * wet; }                       // the back end hangs lower in the water

    // the ground under the hips and under the shoulders
    const s = Math.sin(this.yaw), c = Math.cos(this.yaw), sc = this.scale, gy = this.y;
    const yAt = (lx, lz) => this.flat ? gy / sc : groundY(this.x + (lx * c + lz * s) * sc, this.z + (-lx * s + lz * c) * sc) / sc;
    let gh = 0, gc = 0;
    if (!this.dangle && !this.air) { gh = clamp(yAt(0, r.pelvis.z) - gy / sc, -.35 * k, .35 * k); gc = clamp(yAt(0, r.chest.z) - gy / sc, -.35 * k, .35 * k); }
    if (wet) { gh *= 1 - wet; gc *= 1 - wet; } this.gh = lerp(this.gh || 0, gh, ease(14, dt)); this.gc = lerp(this.gc || 0, gc, ease(14, dt));
    hip += this.gh; chest += this.gc;

    this.root.position.set(this.x, gy + this.air, this.z); this.root.rotation.y = this.yaw; this.root.scale.setScalar(sc);
    this.lean += (clamp(this.turning * this.speed * .035, -.3, .3) - this.lean) * ease(8, dt);
    const pitch = -Math.asin(clamp((chest - hip) / this.back, -.96, .96)) + (this.air ? clamp(-this.airSpeed * .09, -.5, .5) : 0);
    const wig = this.wiggle * Math.sin(t * 15) , sh = this.shake * Math.sin(t * 46);
    const pel = B.pelvis, spi = B.spine, che = B.chest;
    pel.position.set(wig * .018 * k, r.pelvis.y + hip, r.pelvis.z + P.hipZ * k + (1 - Math.cos(pitch)) * this.back * .5);
    pel.rotation.set(pitch - flex, wig * .3 + this.lean * .2, -this.lean * .5 + sh * .3);
    spi.rotation.set(flex * 2.05, -wig * .16 + clamp(this.turning * .07, -.3, .3), sh * .1);
    che.rotation.set(flex * .15, -wig * .2 + clamp(this.turning * .07, -.3, .3), sh * .3);
    const bodyPitch = pel.rotation.x + spi.rotation.x + che.rotation.x;

    // head
    let yaw = 0, look = 0;
    if (this.lookAt) {
      const L = this.lookAt, hx = this.x + s * r.head.z * sc, hz = this.z + c * r.head.z * sc, hy = gy + (r.head.y + chest) * sc, d = far(hx, hz, L.x, L.z);
      yaw = clamp(turnGap(this.yaw, headingTo(hx, hz, L.x, L.z)), -1.35, 1.35); look = clamp(-Math.atan2(L.y - hy, Math.max(d, .15)), -.75, .9);
    }
    this.lookYaw += (yaw - this.lookYaw) * ease(6.5, dt); this.lookPitch += (look - this.lookPitch) * ease(6.5, dt);
    this.tilt += (this.tiltGoal - this.tilt) * ease(7, dt);
    this.barkKick = Math.max(0, this.barkKick - dt * 5.5);
    const down = clamp(this.pose.sniff + this.pose.sleep + this.pose.graze), chew = this.nod * Math.sin(t * 9) * .1;
    const neckW = P.neck + (run * .66 + trot * .16) * m * (1 - down) + this.lookPitch * .3 * (1 - down) - this.barkKick * .3 + bob * 2 + chew - wet * .12, headW = P.head - wet * .12 + this.lookPitch * .7 * (1 - down) + run * m * .04 * Math.sin(ph * TAU) - this.barkKick * .35 + breath * still * 2 + chew;
    B.neck.rotation.set(neckW - bodyPitch, this.lookYaw * .48, 0);
    B.head.rotation.set(headW - neckW, this.lookYaw * .52, this.tilt + sh * .9);
    this.mouth += (this.mouthGoal - this.mouth) * ease(9, dt);
    B.jaw.rotation.x = this.mouth * .5 + this.barkKick * .55 + (this.mouth > .3 ? Math.sin(t * 14) * .04 : 0);
    this.ears += (this.earsGoal - this.ears) * ease(8, dt);             // -1 pinned back, 0 easy, 1 up and listening
    const flop = m * (trot * .12 + run * .3) * Math.sin(ph * TAU * (run > .5 ? 1 : 2));
    for (const [e, q] of [['earL', 1], ['earR', -1]]) if (B[e]) B[e].rotation.set(flop - Math.min(0, this.ears) * -.5, q * Math.min(0, this.ears) * -.6, q * (this.ears * .32 + flop * .5) + sh * .6);
    if (B.tail) B.tail.rotation.set(-.15 + run * .15 - this.pose.cower * .9 - (this.pose.sit + this.pose.lie + this.pose.sleep) * .75, wig * 2.1 + Math.sin(t * 1.7) * .08, 0);

    // legs
    pel.updateMatrix(); spi.updateMatrix(); che.updateMatrix();
    this.inv.pelvis.copy(pel.matrix);
    this.inv.chest.multiplyMatrices(pel.matrix, spi.matrix).multiply(che.matrix);
    this.inv.pelvis.invert(); this.inv.chest.invert();
    const reach = Math.min(stride * duty * .5, lerp(.34, .38, run)) * k * m, back = this.speed < 0 ? -1 : 1;
    for (const n of LEGS) {
      const L = this.legs[n], isF = L.bend < 0, side = L.x > 0 ? 1 : -1, off = g3(...L.on);
      const q = (ph * back + off + 2) % 1, stance = q < duty, u = stance ? q / duty : (q - duty) / (1 - duty), e = u * u * (3 - 2 * u);
      let z = stance ? lerp(reach, -reach, u) : lerp(-reach, reach, e), lift = stance ? 0 : Math.sin(u * Math.PI) * g3(.055, .085, isF ? .15 : .12) * k * m;
      let fold = stance ? Math.max(0, -z / k) * (isF ? .9 : 1.7) : Math.sin(Math.min(1, u * 1.25) * Math.PI) * g3(.7, 1, 1.25) * m + (1 - e) * reach / k * (isF ? .9 : 1.7);
      let x = L.x * lerp(1, .78, clamp(v / 5)) + side * (P.spread - (isF ? P.narrow : 0)) * k;
      z += L.toe + (isF ? P.front : P.hind) * k; fold = fold * (1 - posed * .9) - (isF ? P.wrist : P.hock) * (1 - m);
      if (isF && this.limp > .01 && side > 0) { lift += this.limp * .075 * k * (1 - posed * .7); z += .035 * k * this.limp; fold += .85 * this.limp; }
      if (this.dig && isF) { const w = Math.sin(t * 17 + (side > 0 ? 0 : Math.PI)); z += .09 * k * this.dig * w; lift += .06 * k * this.dig * Math.max(0, w); }
      if (this.air) { const rise = clamp(this.airSpeed * .2, -1, 1); z += (isF ? .13 : -.15 * Math.max(0, rise) + .08) * k; lift += (isF ? .1 + .05 * rise : .05) * k; fold += isF ? .6 : .9; }
      if (this.barkKick && isF) lift += .02 * k * this.barkKick;
      let y = lift; if (!this.air && !this.dangle) y += this.fast ? lerp(this.gh, this.gc, isF ? 1 : 0) : clamp(yAt(x, z) - gy / sc, -.4 * k, .4 * k);
      if (wet) { const a = q * TAU, up = -Math.sin(a); y = lerp(y, (isF ? .17 + .10 * up : .12 + .06 * up) * k, wet); z = lerp(z, L.toe + ((isF ? .10 : -.09) + (isF ? .15 : .13) * Math.cos(a)) * k, wet); fold = lerp(fold, .3 + .85 * Math.max(0, up), wet); }      // paws go round: forward up high, then a push down and back
      if (this.dangle) { y = lerp(y, (isF ? .19 : .2) * k, this.dangle); z = lerp(z, (isF ? .27 : -.12) * k, this.dangle); fold = .9; }
      if (m > .5 && !stance !== this[n + 'up']) { this[n + 'up'] = !stance; if (stance && this.stepped) this.stepped(n, x, z); }
      const cf = Math.cos(fold), sf = Math.sin(fold), wy = y - (L.paw[0] * cf - L.paw[1] * sf), wz = z - (L.paw[0] * sf + L.paw[1] * cf);
      const W = tmpV.set(x, wy, wz).applyMatrix4(this.inv[L.from]), U_ = B[L.u].position, ry = W.y - U_.y, rz = W.z - U_.z;
      const D = clamp(Math.hypot(ry, rz), Math.abs(L.l1 - L.l2) + .004 * k, L.l1 + L.l2 - .001 * k), dir = Math.atan2(rz, -ry);
      const A = Math.acos(clamp((L.l1 * L.l1 + D * D - L.l2 * L.l2) / (2 * L.l1 * D), -1, 1)), au = dir + L.bend * A;
      const by = -Math.cos(au) * L.l1, bz = Math.sin(au) * L.l1, al = Math.atan2(Math.sin(dir) * D - bz, -(-Math.cos(dir) * D - by));
      const ux = L.a1 - au, lx = L.a2 - al - ux;
      B[L.u].rotation.set(ux, 0, clamp((W.x - L.x) / (L.l1 + L.l2), -.5, .5));
      B[L.l].rotation.x = lx;
      B[L.p].rotation.x = fold - (isF ? bodyPitch : pel.rotation.x) - ux - lx;
      if (B[L.t]) B[L.t].rotation.x = this.dangle || this.air || wet > .3 ? 0 : clamp(-fold, -.9, 1.15) * (1 - clamp(lift / (.035 * k)));      // toes stay flat on the ground while the heel comes up or goes down
    }
    return was > ph;
  }
}
