'use strict';
/* The man: walking, running, crouching, whistling, and the things he can do with his hands. */

function surfaceAt(x, z) {
  if (floorAt(x, z)) return 'wood'; const w = waterY(x, z), h = landY(x, z);
  if (iceOn && w > h) return 'ice'; if (waterDepth(x, z) > .05) return 'water';
  if (U.uSnow.value > .45) return 'snow'; return trailGap(x, z) < 1.6 ? 'dirt' : 'grass';
}
/* The sound, dust and prints that a foot leaves. */
function footfall(x, z, yaw, kind, speed, vol) {
  const s = surfaceAt(x, z); Sound.step(x, z, s, vol * lerp(.55, 1.1, part(1, 6, speed)));
  if (s === 'snow' || s === 'dirt') FX.prints.add(x, z, yaw, kind);
  if (speed > 3.8 && (s === 'snow' || s === 'dirt')) FX.dust(x, groundY(x, z), z, 1);
  if (s === 'water') { FX.splash(x, waterY(x, z), z, 4, .6); FX.ripple(x, z, .9); }
}

const Man = {
  b: null, x: 0, z: 0, frozen: false, low: false, fixed: null, toolName: '', held: null, carrying: null, busy: 0, vx: 0, vz: 0, hop: 0, slow: 1, still: 0, crumbs: [], hits: 0, hurt: 0, hatOn: true, aimAt: null,
  WALK: 2.7, RUN: 5.7, LOW: 1.45,

  dress(name = 'man') { this.toolName = ''; this.held = null; if (this.b) this.b.drop(); const b = this.b = new Person(name); G.scene.add(b.root); b.stepped = (f, x, z) => { if (this.b.root.visible) footfall(x, z, b.yaw, 0, b.speed, this.low ? .35 : .8); }; this.outfit = name; this.setHat(this.hatOn); this.wear(this.gear); return b; },
  setHat(on) { this.hatOn = on; this.b.hat.visible = on; },
  put(x, z, yaw = 0) { this.b.put(x, z, yaw); this.x = x; this.z = z; this.vx = this.vz = 0; this.b.speed = 0; this.crumbs = []; this.stop(); return this; },
  /* Back to normal: standing, hands free. */
  stop() { this.low = false; this.busy = 0; this.fixed = null; this.tool(''); this.pose('', this.carrying ? 'carry' : 'easy'); this.b.lookAt = null; },
  pose(stand = '', hands = 'easy') { this.b.stand(stand).hands(hands); return this; },
  /* Take the axe in his hand, or put it back on the pack. */
  tool(name) {
    if (this.toolName === name || !this.b) return; this.toolName = name; const b = this.b; if (this.held) { this.held.mesh.removeFromParent(); b.held = b.held.filter(h => h !== this.held); this.held = null; } if (b.packAxe) b.packAxe.visible = name !== 'axe' && this.gear;
    if (name === 'axe') { const m = Thing.axe(); b.hold(m, 'R', .3); this.held = b.held[b.held.length - 1]; }
  },
  /* The pack on his back, on or off. */
  gear: true, wear(on) { this.gear = on; const b = this.b; if (b.pack) { b.pack.visible = b.packHat.visible = on; b.packAxe.visible = on && this.toolName !== 'axe'; } },
  /* Do something for a moment, and do not let the player walk off until it is over. */
  act(secs, stand, hands) { this.busy = secs; this.pose(stand, hands); this.b.speed = 0; this.vx = this.vz = 0; },

  /* The player is steering. */
  control(dt) {
    const b = this.b; let m = this.frozen || this.busy > 0 ? { x: 0, y: 0, l: 0 } : Input.move();
    if (this.fixed) { if (m.l > .35 || this.frozen) { this.fixed = null; this.pose(); } else { m = { x: 0, y: 0, l: 0 }; Input.hits.delete('low'); Input.hits.delete('jump'); } }   // kneeling at a fishing hole
    if (Input.hit('low') && !this.frozen && !this.carrying) this.low = !this.low;
    const run = Input.running() && !this.low && this.carrying !== 'dog', top = (this.low ? this.LOW : run ? this.RUN : this.WALK) * this.slow * (this.carrying === 'dog' ? .72 : 1) * (waterDepth(b.x, b.z) > .25 ? .6 : 1);
    if (run && m.l > .3) this.low = false;
    const s = Math.sin(Cam.yaw), c = Math.cos(Cam.yaw), gx = (s * m.y - c * m.x) * top, gz = (c * m.y + s * m.x) * top;
    this.steer(dt, gx, gz);
    if (this.fixed) this.pose(this.fixed[0], this.fixed[1]); else if (this.busy <= 0) b.stand(this.low ? 'crouch' : '');
    if (Input.hit('jump') && !b.air && !this.frozen && !this.carrying && !this.low) { this.hop = 3.9; b.air = .01; }
  },
  steer(dt, gx, gz) {
    const b = this.b, e = ease(9, dt); this.vx += (gx - this.vx) * e; this.vz += (gz - this.vz) * e;
    const v = Math.hypot(this.vx, this.vz), ox = b.x, oz = b.z;
    if (v > .05) { walkTo(b, b.x + this.vx * dt, b.z + this.vz * dt, .3, { climb: .62, wade: 1.05 }); if (v > .25) { const t = turnGap(b.yaw, Math.atan2(this.vx, this.vz)), r = clamp(t * 11, -9, 9); b.turning = r * .3; b.yaw += r * dt; } }
    const real = far(ox, oz, b.x, b.z) / Math.max(dt, .001); b.speed += (Math.min(v, real + .3) - b.speed) * ease(14, dt); if (v < .05) b.speed = 0;
  },
  /* Walk by himself during story moments. */
  walkTo(dt, x, z, speed = this.WALK, stop = .3) { const b = this.b, d = far(b.x, b.z, x, z); if (d < stop) { this.steer(dt, 0, 0); return true; } const k = speed * clamp(d / .8, .35, 1) / d; this.steer(dt, (x - b.x) * k, (z - b.z) * k); return false; },
  face(x, z, dt, rate = 7) { const b = this.b; b.yaw += turnGap(b.yaw, headingTo(b.x, b.z, x, z)) * ease(rate, dt); },

  update(dt) {
    const b = this.b; if (this.busy > 0) { this.busy = Math.max(0, this.busy - dt); if (!this.busy) this.pose('', this.carrying ? 'carry' : 'easy'); }
    if (b.air) { b.air += this.hop * dt; this.hop -= 13 * dt; if (b.air <= 0) { b.air = 0; footfall(b.x, b.z, b.yaw, 0, 4, 1); } }
    const g = groundY(b.x, b.z); b.y += (g - b.y) * ease(b.y < g ? 22 : 16, dt); if (Math.abs(g - b.y) > 2) b.y = g;
    this.still = b.speed > .3 ? 0 : this.still + dt; this.x = b.x; this.z = b.z;
    const last = this.crumbs[this.crumbs.length - 1]; if (!last || far(last.x, last.z, b.x, b.z) > 1.4) { this.crumbs.push({ x: b.x, z: b.z }); if (this.crumbs.length > 90) this.crumbs.shift(); }
    this.hurt = Math.max(0, this.hurt - dt * .5);
    b.update(dt);
    if (U.uSnow.value > .4 && b.root.visible && !Build.room) { this.puff = (this.puff || 0) - dt; if (this.puff < 0) { this.puff = b.speed > 3 ? 1 : 2.6; FX.breath(b.x + Math.sin(b.yaw) * .2, b.y + 1.55 - b.stance.crouch * .3 - b.stance.sit * .85 - b.stance.kneel * .45, b.z + Math.cos(b.yaw) * .2, b.yaw); } }
  },
  /* Two fingers and the four notes. */
  whistle() { if (this.carrying) return false; const b = this.b; Sound.whistle(b.x, b.z); if (b.speed < .5 && !this.busy) this.act(1.1, this.low ? 'crouch' : '', 'whistle'); return true; },
  headY() { const s = this.b.stance; return this.b.y + 1.55 - s.crouch * .42 - s.kneel * .5 - s.sit * .85; },
  /* How easy he is to see: 1 standing in the open, less when crouching, almost nothing in the brush. */
  showing() { const b = this.b; let k = this.low ? .5 : 1; if (this.low && Hide.at(b.x, b.z)) k = .12; return k; },
};

/* Bushes and thick brush you can hide in. */
const Hide = { at(x, z) { for (const h of BUSHES) if (Math.abs(h.x - x) < 1.6 && Math.abs(h.z - z) < 1.6 && far(h.x, h.z, x, z) < 1.55) return h; for (const h of this.extra) if (far(h.x, h.z, x, z) < h.r) return h; return null; }, extra: [] };

/* Things you can do at a spot: the words that show up, and what happens when you press the button. */
const Acts = {
  list: [], now: null, held: 0,
  /* o: label, at (something with x and z, or a function that gives one), r (how close), hold (seconds, or a function that gives them), who ('man', 'dog' or 'both'), fn, on (is it possible right now?),
     rank (when several are close, the smallest number wins; story moments are 0), place (where the words show up, if that is not "at"), up (how high above it) */
  add(o) { const a = { r: 1.9, hold: 0, who: 'man', rank: o.first ? 0 : 5, ...o }; a.off = () => { const i = this.list.indexOf(a); if (i >= 0) this.list.splice(i, 1); if (this.now === a) this.now = null; }; this.list.push(a); return a; },
  clear() { this.list = []; this.now = null; Hud.act(''); },
  update(dt, who, as, busy) {
    let best = null, near = 1e9, rank = 99; const n = this.now, going = n && n.during && this.held > 0 && Input.is('use') && this.list.includes(n) && (!n.on || n.on());
    if (going) best = n; else if (!busy) for (const a of this.list) {
      if (a.who !== 'both' && a.who !== as) continue; if (a.on && !a.on()) continue;
      const p = typeof a.at === 'function' ? a.at() : a.at; if (!p) continue; const d = far(who.x, who.z, p.x, p.z); if (d > a.r || a.rank > rank || (a.rank === rank && d >= near)) continue; near = d; rank = a.rank; best = a;
    }
    if (best !== this.now) { this.now = best; this.held = 0; }
    if (!best) { Hud.act(''); return; }
    const label = typeof best.label === 'function' ? best.label() : best.label, hold = typeof best.hold === 'function' ? best.hold() : best.hold;
    if (hold) { if (Input.is('use')) this.held += dt; else this.held = Math.max(0, this.held - dt * 2); if (best.during && Input.is('use')) best.during(dt); if (this.held >= hold) { this.held = 0; Input.release('use'); best.fn(); return; } }
    else if (Input.hit('use')) { Input.hits.delete('use'); best.fn(); return; }
    let p = best.place === undefined ? (typeof best.at === 'function' ? best.at() : best.at) : typeof best.place === 'function' ? best.place() : best.place; if (p === who) p = null; if (p) p = { x: p.x, z: p.z, y: (p.y === undefined ? groundY(p.x, p.z) : p.y) + (best.up !== undefined ? best.up : p.up !== undefined ? p.up : .8) };
    Hud.act(label, hold ? this.held / hold : 0, p);
  },
};
