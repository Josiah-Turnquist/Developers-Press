'use strict';
/* The sheep as a group. They graze, stick together, move away from pressure, and end up in the pen if you are patient. */

const Flock = {
  all: [], pen: null, gate: null, road: null, roadPull: 1, threats: [], letOut: false, brave: 1,

  /* spots: [[x, z, how many], ...]. Number one is always Mabel, who wears the bell. */
  make(spots, o = {}) {
    this.clear(); let n = 0;
    for (const [x, z, count, spread = 3.2] of spots) for (let i = 0; i < count; i++) {
      const lead = o.lead !== undefined ? n === o.lead : n === 0, look = o.black === n ? 'black' : ['dark', 'pale', 'dark', 'dark', 'pale'][n % 5], b = new Sheep(lead ? 'pale' : look, lead); G.scene.add(b.root);
      const a = i * 2.4 + n, r = Math.sqrt(i / Math.max(count, 1)) * spread; const s = { b, x: x + Math.cos(a) * r, z: z + Math.sin(a) * r, vx: 0, vz: 0, fear: 0, lead, n, t: rand(4), graze: Math.random() < .7, home: { x, z }, penned: false, bellT: 0, tone: rand(.88, 1.14), hold: false };
      b.scale = rand(.92, 1.04); b.put(s.x, s.z, rand(TAU)); b.setPose(s.graze ? 'graze' : ''); this.all.push(s); n++;
    }
    return this.all;
  },
  clear() { for (const s of this.all) s.b.drop(); this.all = []; this.road = null; this.pen = null; this.gate = null; this.letOut = false; this.threats = []; this.brave = 1; },
  loose() { return this.all.filter(s => (this.letOut || !s.penned) && !s.hold); },
  get penned() { return this.all.reduce((a, s) => a + (s.penned ? 1 : 0), 0); },
  center(list) { let x = 0, z = 0; for (const s of list) { x += s.x; z += s.z; } return { x: x / list.length, z: z / list.length }; },
  get mabel() { return this.all.find(s => s.lead); },

  /* How hard someone pushes on the sheep just by being near. */
  pressure() {
    const L = [], d = Dog.b, m = Man.b;
    if (d && d.root.visible && Dog.mode !== 'carried') { const lying = d.pose.lie + d.pose.sleep + d.pose.sit * .6 > .5, fresh = G.time - Dog.barked < 1.1; L.push({ x: d.x, z: d.z, reach: (Dog.pup ? 6.5 : lying ? 4.2 : 8.6 + Math.min(d.speed, 7) * .35) + (fresh ? 5 : 0), power: (Dog.pup ? .8 : lying ? .22 : .62 + Math.min(d.speed, 8) * .06) + (fresh ? .5 : 0) }); }
    if (m && m.root.visible) L.push({ x: m.x, z: m.z, reach: Man.low ? 1.6 : 3.1, power: .34 + Math.min(m.speed, 6) * .05 });
    return L.concat(this.threats);
  },
  update(dt) {
    if (!this.all.length) return; const T = this.pressure(), A = this.all, cam = G.camera.position;
    for (const s of A) {
      const b = s.b, away = far(s.x, s.z, cam.x, cam.z); b.root.visible = away < 170; b.fast = away > 45; s.t -= dt;
      let fx = 0, fz = 0, scare = 0;
      if (!s.hold) for (const q of T) { const dx = s.x - q.x, dz = s.z - q.z, d = Math.hypot(dx, dz) || .01; if (d < q.reach) { const k = (1 - d / q.reach) * q.power * (s.penned ? .5 : 1) * this.brave; fx += dx / d * k; fz += dz / d * k; scare = Math.max(scare, k); } }
      let cx = 0, cz = 0, n = 0, px = 0, pz = 0, ax = 0, az = 0;
      for (const o of A) { if (o === s) continue; const dx = o.x - s.x, dz = o.z - s.z, d = Math.hypot(dx, dz) || .01; if (d < 1.25) { const k = (1.25 - d) / 1.25; px -= dx / d * k; pz -= dz / d * k; } if (d < 15 && o.penned === s.penned) { cx += o.x; cz += o.z; ax += o.vx; az += o.vz; n++; if (o.fear > scare + .16 && d < 5) scare = Math.max(scare, o.fear - .2); } }
      s.fear = Math.max(scare, s.fear - dt * .42); const moved = s.fear > .035;
      let gx = 0, gz = 0;
      if (moved) {
        const l = Math.hypot(fx, fz); if (l > .001) { gx += fx / l * 1.15; gz += fz / l * 1.15; }
        if (n) { const dx = cx / n - s.x, dz = cz / n - s.z, d = Math.hypot(dx, dz) || 1, w = clamp(d / 6) * .85; gx += dx / d * w; gz += dz / d * w; const al = Math.hypot(ax, az) || 1; gx += ax / al * .3; gz += az / al * .3; }
        const p = this.pull(s); if (p) { gx += p.x * p.w; gz += p.z * p.w; }
      } else if (!s.penned || this.letOut) { if (s.stroll) { gx += s.stroll.x; gz += s.stroll.z; } } else if (s.stroll) { gx += s.stroll.x; gz += s.stroll.z; }
      gx += px * 1.5; gz += pz * 1.5;
      const gl = Math.hypot(gx, gz) || 1, sp = moved ? lerp(1.1, 5.6, clamp(s.fear * 1.15)) : s.stroll || Math.hypot(px, pz) > .3 ? .55 : 0, e = ease(moved ? 5 : 3, dt);
      s.vx += (gx / gl * sp - s.vx) * e; s.vz += (gz / gl * sp - s.vz) * e; const v = Math.hypot(s.vx, s.vz);
      if (v > .08 && !s.hold) {
        const o = { x: s.x, z: s.z }; walkTo(s, s.x + s.vx * dt, s.z + s.vz * dt, .36, { climb: .8, wade: .3 });
        if (s.penned && !this.letOut && this.pen && !Build.inside(s, this.pen, .1)) { s.x = clamp(s.x, this.pen.x0 + .5, this.pen.x1 - .5); s.z = clamp(s.z, this.pen.z0 + .5, this.pen.z1 - .5); }
        const real = far(o.x, o.z, s.x, s.z) / dt; if (v > .2) { const r = clamp(turnGap(b.yaw, Math.atan2(s.vx, s.vz)) * 7, -6, 6); b.yaw += r * dt; b.turning = r * .3; } b.speed += (Math.min(v, real + .2) - b.speed) * ease(10, dt);
      } else { b.speed += -b.speed * ease(8, dt); if (b.speed < .05) b.speed = 0; b.turning = 0; }
      if (this.pen) s.penned = s.penned && !this.letOut ? true : Build.inside(s, this.pen, 1.1);
      // quiet things sheep do
      if (s.t < 0) { s.t = rand(2.5, 8); if (moved) s.stroll = null; else { const r = Math.random(); s.stroll = r < .28 ? (a => ({ x: Math.sin(a), z: Math.cos(a) }))(rand(TAU)) : null; if (s.stroll) { s.t = rand(1.2, 2.6); if (far(s.x, s.z, s.home.x, s.home.z) > 9 && !s.penned) s.stroll = null; } s.graze = r > .42; if (r > .86 && away < 60) { Sound.baa(s.x, s.z, s.tone * (s.lead ? .86 : 1)); b.mouthGoal = 1; setTimeout(() => { b.mouthGoal = 0; }, 600); } } }
      const pose = b.speed > .25 || moved ? '' : s.graze ? 'graze' : s.rest ? 'lie' : ''; if (b.posed !== pose) b.strike(pose); b.nod = pose === 'graze' ? .8 : 0;
      if (moved && Math.random() < dt * .1 * (1 + s.fear) && away < 60) Sound.baa(s.x, s.z, s.tone * 1.05);
      if (s.lead && b.speed > .4) { s.bellT -= dt; if (s.bellT < 0) { s.bellT = rand(.32, .55) * lerp(1.5, .8, part(.5, 4, b.speed)); Sound.bell(s.x, s.z, clamp(b.speed / 3, .35, 1)); } }
      b.x = s.x; b.z = s.z; const g = groundY(s.x, s.z); b.y += (g - b.y) * ease(16, dt); if (Math.abs(g - b.y) > 2) b.y = g; if (b.root.visible) b.update(dt);
    }
  },
  /* Frightened sheep look for the open gate, or for the trail they already know. */
  pull(s) {
    const way = this.around(s); if (way) { const dx = way.x - s.x, dz = way.z - s.z, d = Math.hypot(dx, dz) || 1; return { x: dx / d, z: dz / d, w: 2.4 }; }
    if (this.gate && this.gate.goal > .5 && this.pen && !s.penned && !this.letOut) { const P = this.pen, west = far(s.x, s.z, this.gate.x, this.gate.z); if (west < 19 && s.x < P.x0 + 1.5) { const ix = P.x0 + 4, iz = this.gate.z, dx = (s.x > P.x0 - 3 ? ix : P.x0 - 1.5) - s.x, dz = iz - s.z, d = Math.hypot(dx, dz) || 1; return { x: dx / d, z: dz / d, w: lerp(.5, 2.1, 1 - west / 19) }; } }
    if (this.letOut && this.gate && this.pen && Build.inside(s, this.pen, -.2)) { const dx = this.gate.x - s.x, dz = (Math.abs(s.x - this.gate.x) < 1.4 ? this.pen.z1 + 4 : this.pen.z1 - 1.2) - s.z, d = Math.hypot(dx, dz) || 1; return { x: dx / d, z: dz / d, w: 2.6 }; }
    if (this.road) { const R = this.road; let k = 0, best = 1e9; for (let i = 0; i < R.length; i++) { const d = far(R[i][0], R[i][1], s.x, s.z); if (d < best) { best = d; k = i; } } const q = R[Math.min(R.length - 1, k + 3)], dx = q[0] - s.x, dz = q[1] - s.z, d = Math.hypot(dx, dz) || 1; return { x: dx / d, z: dz / d, w: 1.9 * this.roadPull }; }
    return null;
  },

  /* Next to the pen but on the wrong side of its fence: the corner to go around first. */
  around(p) {
    const g = this.gate, P = this.pen; if (!g || g.goal < .5 || !P || p.penned || this.letOut) return null; const out = P.x0 - p.x, side = p.z < g.z ? -1 : 1, off = Math.abs(p.z - g.z);
    if (out > 12 || p.x > P.x1 + 14 || off > 26 || off < 2 + Math.max(0, out)) return null; return { x: P.x0 - 15, z: g.z + side * 15 };
  },

  /* Where the dog should be next to bring the loose sheep to the man (or into the pen if he is standing by the gate). */
  plan(b, man) {
    let L = this.loose().filter(s => far(s.x, s.z, man.x, man.z) < 115 || far(s.x, s.z, b.x, b.z) < 50); if (!L.length) return null;
    const near = !this.letOut && this.gate && this.gate.goal > .5 && this.pen && far(man.x, man.z, this.gate.x, this.gate.z) < 17, c = this.center(L), limit = 1.5 * Math.sqrt(L.length) + 2.4;
    let tx = man.x, tz = man.z; const way = near && this.around({ x: c.x, z: c.z }); if (way) { tx = way.x; tz = way.z; } else if (near) { const ahead = far(c.x, c.z, this.pen.x0 - 9, this.gate.z); tx = ahead > 9 && c.x < this.pen.x0 - 5 ? this.pen.x0 - 9 : this.pen.x0 + 7; tz = this.gate.z; }
    else if (far(c.x, c.z, man.x, man.z) < 5.5) return null;
    // the sheep that is farthest from the others comes first
    let stray = null, most = 0; for (const s of L) { const d = far(s.x, s.z, c.x, c.z); if (d > most) { most = d; stray = s; } }
    let gx, gz, driving = false;
    if (most > limit) { const near_ = L.filter(s => far(s.x, s.z, stray.x, stray.z) < 9), q = this.center(near_), dx = q.x - c.x, dz = q.z - c.z, d = Math.hypot(dx, dz) || 1, k = 3.4 + Math.sqrt(near_.length); gx = q.x + dx / d * k; gz = q.z + dz / d * k; }
    else { const dx = c.x - tx, dz = c.z - tz, d = Math.hypot(dx, dz) || 1, r = most + 3.1; gx = c.x + dx / d * r; gz = c.z + dz / d * r; driving = true; }
    // go around the flock, never through it
    const R = Math.min(most, limit) + 5.2, a = Math.atan2(b.x - c.x, b.z - c.z), g = Math.atan2(gx - c.x, gz - c.z), turn = turnGap(a, g), out = far(b.x, b.z, c.x, c.z); let speed = Dog.sprint * .72, around = false;
    if (Math.abs(turn) > .6 && out < R + 9) { const to = a + Math.sign(turn) * Math.min(Math.abs(turn), .55), r = Math.max(R, Math.min(out, R + 3)); gx = c.x + Math.sin(to) * r; gz = c.z + Math.cos(to) * r; speed = Dog.sprint * .62; around = true; }
    else if (driving) speed = far(b.x, b.z, gx, gz) > 6 ? Dog.sprint * .5 : 2.7;
    else speed = Dog.sprint * (far(b.x, b.z, gx, gz) > 8 ? .7 : .4);
    return { x: gx, z: gz, speed, stalk: driving && !around && out < R + 3, bark: driving && this.all.some(s => s.fear < .05 && !s.penned) };
  },
};
