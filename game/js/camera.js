'use strict';
/* The camera. It follows whoever you are playing, or holds a set shot during a story moment. */

const Cam = {
  yaw: 0, pitch: .2, dist: 4, hold: 0, at: new V3(), look: 1, flip: false, kick: 0, shotNow: null, back: 0, was: { pos: new V3(), q: new THREE.Quaternion() }, zoom: 1, fresh: true,
  VIEW: { man: { up: 1.5, dist: 3.7, side: .42, fov: 56 }, low: { up: 1.02, dist: 3.2, side: .42, fov: 56 }, dog: { up: .62, dist: 2.75, side: 0, fov: 62 }, pup: { up: .34, dist: 1.75, side: 0, fov: 60 } },

  /* Put the camera straight behind someone. */
  behind(who, turn = 0) { this.yaw = who.yaw + turn; this.pitch = .16; this.fresh = true; },
  /* A set shot. pos and look are [x, y, z] or a function that gives one. pos2 and look2: where it drifts to over secs. */
  shot(o) { if (!o) { if (this.shotNow) { this.shotNow = null; this.back = 1; this.was.pos.copy(G.camera.position); this.was.q.copy(G.camera.quaternion); this.wasFov = G.camera.fov; } return; } this.shotNow = { t: 0, secs: 6, fov: 45, ...o }; Hud.film(o.bars !== false); },
  end() { this.shot(null); Hud.film(false); },
  cut() { this.shotNow = null; this.back = 0; this.fresh = true; Hud.film(false); },

  update(dt, who, kind) {
    const c = G.camera, s = this.look;
    if (!this.shotNow && Input.on) {
      this.yaw -= Input.lookX * .0021 * s; this.pitch = clamp(this.pitch + Input.lookY * .0017 * s * (this.flip ? -1 : 1), -.42, 1.15);
      const drive = Input.fingers || Input.noLock || Input.pad.x || Input.pad.y;   // no mouse steering: swing around behind by itself
      if (drive && Input.idle > .9 && who.speed > 1) this.yaw += clamp(turnGap(this.yaw, who.yaw), -1.2, 1.2) * ease(.9, dt);
    }
    if (this.shotNow) { if (who.tip) who.tip.visible = true;
      const o = this.shotNow; o.t += dt; const u = smooth(0, 1, o.t / o.secs), val = (a, b) => { const p = typeof a === 'function' ? a() : a; if (!b) return p; const q = typeof b === 'function' ? b() : b; return p.map((v, i) => lerp(v, q[i], u)); };
      const p = val(o.pos, o.pos2), l = val(o.look, o.look2); c.position.set(p[0], p[1], p[2]); if (o.shaky) { c.position.x += noise(o.t * 9, 1) * o.shaky; c.position.y += noise(o.t * 9, 7) * o.shaky; } c.lookAt(l[0], l[1], l[2]); this.setFov(o.fov2 ? lerp(o.fov, o.fov2, u) : o.fov); this.seenAt = l;
      this.fresh = true; this.settle(c); return;
    }
    const v = this.VIEW[kind], k = 1 - Math.exp(-dt * 6), inside = !!Build.room, tall = part(1, .5, c.aspect);   // tall: a phone held upright needs more room
    // while the two of them are close together, come around to the side and look at both
    const held = kind !== 'dog' && kind !== 'pup' && G.time - Dog.heldAt < .3; this.hold = step(this.hold, held ? 1 : 0, dt * (held ? 1.5 : 2.2));
    if (held) { const a = headingTo(Man.b.x, Man.b.z, Dog.b.x, Dog.b.z), q = [a + Math.PI / 2 - .3, a - Math.PI / 2 + .3].sort((x, y) => Math.abs(turnGap(this.yaw, x)) - Math.abs(turnGap(this.yaw, y)))[0]; if (Input.idle > .5 || !this.held_) this.yaw += clamp(turnGap(this.yaw, q), -1.4, 1.4) * ease(2.6, dt); this.pitch += (.12 - this.pitch) * ease(2, dt); } this.held_ = held; const H = smooth(0, 1, this.hold);
    if (this.fresh) { this.up = v.up; this.goal = v.dist * (1 + tall * .24); this.side = v.side * (1 - tall * .5); this.fov = v.fov; }
    this.up = lerp(this.up, v.up, k); this.goal = lerp(this.goal, v.dist * this.zoom * (inside ? 1.12 : 1) * (1 + tall * .24), k); this.side = lerp(this.side, inside ? 0 : v.side * (1 - tall * .5), k); this.fov = lerp(this.fov, v.fov + clamp(who.speed - 4, 0, 6) * 1.3, 1 - Math.exp(-dt * 4));
    const D_ = Dog.b, tx = lerp(who.x, (who.x + D_.x) / 2, H), ty = who.y + (who.air || 0) * .7 + lerp(this.up, .78, H), tz = lerp(who.z, (who.z + D_.z) / 2, H);
    if (this.fresh) this.at.set(tx, ty, tz); else { const e = ease(16, dt), ey = ease(9, dt); this.at.x += (tx - this.at.x) * e; this.at.z += (tz - this.at.z) * e; this.at.y += (ty - this.at.y) * ey; }
    const sy = Math.sin(this.yaw), cy = Math.cos(this.yaw), pitch = inside ? Math.max(this.pitch, .52) : this.pitch, cp = Math.cos(pitch), sp = Math.sin(pitch);
    const side = this.side * (1 - H), ax = this.at.x - cy * side, az = this.at.z + sy * side, ay = this.at.y;
    // shorten the distance if a hill or a building is in the way
    let d = this.goal * lerp(1, .74, H); const reach = d, px = -sy * cp, pz = -cy * cp, py = sp;
    for (let i = 1; i <= 10; i++) { const q = reach * i / 10; if (groundY(ax + px * q, az + pz * q) + .28 > ay + py * q) { d = Math.max(.7, reach * (i - 1) / 10); break; } }
    if (!inside) for (const w of WALLS) if (w.on && w.h > 1.9) { const ex = ax + px * d, ez = az + pz * d; if (crossing(ax, az, ex, ez, w)) { const X = w.x2 - w.x1, Z = w.z2 - w.z1, den = (ex - ax) * Z - (ez - az) * X, t = ((w.x1 - ax) * Z - (w.z1 - az) * X) / (den || 1e-6); d = Math.max(.22, d * clamp(t) - .3); } }
    if (!inside) d = Math.min(d, Road.clear(ax, ay, az, px, py, pz, d)); this.dist = this.fresh ? d : this.dist + (d - this.dist) * ease(d < this.dist ? 30 : 4, dt); if (who.tip) who.tip.visible = this.dist > .62;      // back against a wall: look over his shoulder without him in the way
    const D = this.dist, y = Math.max(ay + py * D, groundY(ax + px * D, az + pz * D) + .28);
    c.position.set(ax + px * D, y, az + pz * D);
    c.lookAt(ax + sy * cp * 8, ay - sp * 8, az + cy * cp * 8);
    this.lift = this.fresh ? +inside : step(this.lift || 0, +inside, dt * 2); if (this.lift) c.rotateX(-.125 * smooth(0, 1, this.lift) * (1 - tall * .6) * this.fov * Math.PI / 180);      // in a room: a bit higher in the picture, so his words do not cover him
    this.kick = Math.max(0, this.kick - dt * 2.4); if (this.kick) { const q = this.kick * this.kick * .05; c.rotateX(noise(G.time * 31, 3) * q); c.rotateY(noise(G.time * 29, 9) * q); }
    this.setFov(this.fov); this.fresh = false;
    if (this.back > 0) { this.back = Math.max(0, this.back - dt / .9); const u = smooth(0, 1, this.back); tmpV.copy(c.position); c.position.lerp(this.was.pos, u); const q = c.quaternion.clone(); c.quaternion.copy(q.slerp(this.was.q, u)); this.setFov(lerp(this.fov, this.wasFov, u)); }
    this.settle(c);
  },
  setFov(f) { const c = G.camera, narrow = c.aspect < 1 ? lerp(1.28, 1, part(.5, 1, c.aspect)) : 1, v = f * narrow; if (Math.abs(c.fov - v) > .01) { c.fov = v; c.updateProjectionMatrix(); } },
  /* Grass right in front of the camera is kept short, so it does not hide a face. */
  settle(c) {
    c.updateMatrixWorld(); const t = U.uTrim.value, o = this.shotNow; if (!o) { t.set(c.position.x, c.position.z, .8); return; }
    const l = this.seenAt, d = far(c.position.x, c.position.z, l[0], l[2]), r = d < 7 ? d / 2 + .7 : 2.2, k = d < 7 ? .5 : 1.4 / d; t.set(lerp(c.position.x, l[0], k), lerp(c.position.z, l[2], k), r);
  },
  /* The spot on the ground the player is looking at. */
  aim(reach = 60) {
    const c = G.camera, d = new V3(); c.getWorldDirection(d);
    for (let t = 1.5; t < reach; t += .4) { const x = c.position.x + d.x * t, y = c.position.y + d.y * t, z = c.position.z + d.z * t; if (groundY(x, z) > y) return { x, z }; }
    const l = Math.hypot(d.x, d.z) || 1; return { x: c.position.x + d.x / l * reach * .6, z: c.position.z + d.z / l * reach * .6 };
  },
};
