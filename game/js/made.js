'use strict';
/* The things he makes and puts down: a tarp shelter, cans on a string, a barrel for the rain, and a line to fish with.
   They stay where he put them, and they are still there the next morning. */

const Made = {
  all: [],
  start() { this.clear(); },
  clear() { for (const m of this.all) { m.mesh.removeFromParent(); if (m.grow) m.grow(); if (m.solid) m.solid.on = false; } this.all = []; this.shore(false); this.reel(null); },

  /* kind: alarm or barrel. o: what is in it, and so on. */
  put(kind, x, z, yaw = 0, o = {}) { const mesh = this[kind + 'Mesh'](), m = { kind, x, z, yaw, mesh, t: 0, full: 0, rung: 0, ...o }; this.settle(mesh, x, z, yaw, kind === 'alarm' ? 1.25 : .3, .3); G.scene.add(mesh); this.all.push(m); if (kind === 'barrel') { m.solid = addRound(x, z, .34, 1); m.grow = bareGround(x, z, .1, .1, yaw, 3); this.level(m); } return m; },
  copy() { return this.all.map(m => [m.kind, +m.x.toFixed(2), +m.z.toFixed(2), +m.yaw.toFixed(2), +m.full.toFixed(2)]); },
  set(L = []) { for (const [kind, x, z, yaw, full] of L) this.put(kind, x, z, yaw, { full }); },
  /* Put something on the ground the way the ground lies there. */
  settle(mesh, x, z, yaw, w = 1, l = 1) { const s = Math.sin(yaw), c = Math.cos(yaw), f = clamp((landY(x + s * l, z + c * l) - landY(x - s * l, z - c * l)) / 2 / l, -.4, .4), g = clamp((landY(x + c * w, z - s * w) - landY(x - c * w, z + s * w)) / 2 / w, -.4, .4), Z = new V3(s, f, c).normalize(), X = new V3(c, g, -s).normalize(), Y = Z.clone().cross(X).normalize(); X.copy(Y).cross(Z); mesh.quaternion.setFromRotationMatrix(tmpM.makeBasis(X, Y, Z)); mesh.position.set(x, (landY(x + s * l, z + c * l) + landY(x - s * l, z - c * l) + landY(x + c * w, z - s * w) + landY(x - c * w, z + s * w)) / 4 - .015, z); return mesh; },
  near(kind, p, r) { let best = null, d0 = r; for (const m of this.all) if (m.kind === kind) { const d = far(m.x, m.z, p.x, p.z); if (d < d0) { d0 = d; best = m; } } return best; },

  /* ---- a tarp over a ridge pole, open at the front ---- */
  tarpShape() {
    return shapeOnce('tarpshelter', () => {
      const k = new Kit(23), B = { kind: 'bark', bare: 1 }, rope = 0xb09a6a, W = 1.5; for (const s of [-1, 1]) { k.pole([s * 1.42, 0, .60], [s * 1.36, 1.55, .50], .042, .034, 0x6b4f38, 8, B); k.pole([s * 1.36, 1.42, .5], [s * 1.47, 1.66, .56], .022, .014, 0x6b4f38, 6, B); }
      k.pole([-1.72, 1.52, .5], [1.72, 1.55, .5], .036, .032, 0x6b4f38, 8, B);
      // the tarp: over the pole, down to the ground behind it. It hangs a little between its corners
      const line = t => (t < .17 ? [lerp(1.30, 1.60, t / .17), lerp(.92, .50, t / .17)] : [lerp(1.60, .03, (t - .17) / .83), lerp(.50, -1.62, (t - .17) / .83)]), hang = (u, v) => { const s = (v - .17) / .83, in_ = Math.sin(clamp(u) * Math.PI), q = s > 0 ? Math.sin(Math.min(1, s) * Math.PI) : 0; return -.11 * in_ * q + .018 * Math.sin(u * 23 + v * 9) * q + .02 * noise(u * 5, v * 7); };
      const f = (u, v) => { const [y, z] = line(v), pull = 1 - .05 * Math.sin(v * Math.PI) - (v < .17 ? .04 * Math.sin(u * Math.PI) : 0); return [lerp(-W, W, u) * pull, Math.max(.012, y + hang(u, v) - (v < .05 ? .06 * Math.abs(Math.sin(u * Math.PI * 2)) : 0)), z - hang(u, v) * .5]; };
      k.sheet(22, 18, f, 0x64798a, { kind: 'canvas', vary: 0, size: [7, 8], tint: (u, v) => .76 + .26 * noise(u * 3 + 4, v * 3) + (Math.abs(u - .5) < .012 || Math.abs(v - .58) < .010 ? .22 : 0) - (v > .86 ? .20 * (v - .86) / .14 : 0) });
      k.box(.34, .30, .012, 0x9b9c98, .55, .92, -.35, -1.05 + .32, .1, .3, { kind: 'canvas', sharp: 1 });      // a patch of tape
      for (const s of [-1, 1]) { k.pole([s * 1.44, 1.29, .92], [s * 1.95, .02, 1.85], .007, .007, rope, 4); k.pole([s * 1.95, -.05, 1.85], [s * 2.0, .16, 1.93], .016, .012, 0x6b4f38, 6, B); } for (const [x, r] of [[-1.36, .15], [-.5, .12], [.42, .14], [1.34, .16]]) k.lump(r, 0x7d776d, x, r * .5, -1.60, { flat: .7, detail: 2, rough: .12 });
      // something to lie on
      k.sheet(18, 26, (u, v) => { const a = u * Math.PI, q = 1 - .10 * Math.pow(Math.abs(v * 2 - 1), 6); return [lerp(-1.0, .98, v), .01 + Math.sin(a) * (.105 + .018 * Math.sin(v * 41) + .016 * noise(u * 5, v * 8)) * q, -.28 - Math.cos(a) * .37 * q]; }, 0x7c4136, { kind: 'canvas', vary: 0, size: [4, 10], tint: (u, v) => .80 + .22 * noise(u * 4, v * 6) + (Math.abs(((v * 11) % 1) - .5) > .44 ? -.22 : 0) - (Math.abs(u - .5) < .02 ? .3 : 0) }); k.sheet(14, 10, (u, v) => { const a = u * TAU, b = (v - .5) * Math.PI, c = Math.pow(Math.max(0, Math.cos(b)), .5); return [-.84 + Math.sin(b) * .13, .155 + Math.sin(a) * .055 * c, -.28 + Math.cos(a) * .25 * c]; }, 0xb7a888, { kind: 'canvas', vary: 0, size: [3, 2] });
      return k.shape();
    });
  },
  tarp() { const m = new THREE.Mesh(this.tarpShape(), plainMat({ snow: .8, twoSided: 1 })); m.castShadow = m.receiveShadow = true; return m; },

  /* ---- cans on a string, across the way in ---- */
  alarmMesh() {
    const g = new THREE.Group(), k = new Kit(41), rope = 0xb09a6a, B = { kind: 'bark', bare: 1 }, Y = x => .50 - .10 * Math.sin((x + 1.3) / 2.6 * Math.PI); for (const s of [-1, 1]) { k.pole([s * 1.32, -.1, 0], [s * 1.28, .62, .02 * s], .024, .018, 0x6b4f38, 7, B); for (let i = 0; i < 3; i++) k.pole([s * 1.305 - .026, .485 + i * .012, 0], [s * 1.305 + .026, .485 + i * .012, 0], .006, .006, rope, 4); }
    for (let i = 0; i < 12; i++) { const a = lerp(-1.3, 1.3, i / 12), b = lerp(-1.3, 1.3, (i + 1) / 12); k.pole([a, Y(a), 0], [b, Y(b), 0], .0045, .0045, rope, 4); } g.add(k.mesh(plainMat({})));
    const can = c => shapeOnce('can' + c, () => { const q = new Kit(42 + c), t = [0xc9ccca, 0xc8402e, 0xe0ac3c, 0x4f8a4a][c], R = { kind: 'steel', worn: .42, straight: 1, bare: 1 }; q.pole([0, 0, 0], [0, -.09, 0], .0022, .0022, rope, 3); q.pole([0, -.09, 0], [0, -.205, 0], .036, .036, t, 14, { ...R, open: 1 }); for (const y of [-.092, -.148, -.203]) q.pole([0, y - .002, 0], [0, y + .002, 0], .0378, .0378, 0xd9dcdc, 14, { ...R, open: 1 }); q.pole([0, -.0905, 0], [0, -.0895, 0], .036, .036, 0xd2d5d5, 14, R); return q.shape(); });
    g.cans = [-1.0, -.62, -.2, .16, .55, .93].map((x, i) => { const m = new THREE.Mesh(can([0, 1, 2, 0, 3, 1][i]), plainMat({ twoSided: 1 })); m.position.set(x, Y(x), 0); m.castShadow = true; g.add(m); return m; }); return g;
  },

  /* ---- a steel drum with a funnel made from a tarp over it ---- */
  barrelMesh() {
    const g = new THREE.Group(), k = new Kit(51), c = 0x2b7fa6, R = { kind: 'steel', worn: .40, straight: 1 }, B = { kind: 'bark', bare: 1 }; k.pole([0, .0, 0], [0, .88, 0], .29, .29, c, 20, { ...R, open: 1, bare: 1 }); k.pole([0, .005, 0], [0, .03, 0], .285, .285, 0x2a2826, 20, R); for (const h of [.015, .30, .59, .872]) k.pole([0, h - .014, 0], [0, h + .014, 0], .303, .303, c, 20, { ...R, worn: .55, open: 1, bare: 1 });
    const L = [0, 1, 2].map(i => i / 3 * TAU + .3); for (const a of L) { k.pole([Math.sin(a) * .74, -.05, Math.cos(a) * .74], [Math.sin(a) * .66, 1.44, Math.cos(a) * .66], .024, .018, 0x6b4f38, 7, B); k.pole([Math.sin(a) * .665, 1.36, Math.cos(a) * .665], [Math.sin(a) * .60, 1.36, Math.cos(a) * .60], .006, .006, 0xb09a6a, 4); }
    const rim = a => { let far_ = 9; for (const b of L) far_ = Math.min(far_, Math.abs(turnGap(a, b))); return far_ / (Math.PI / 3); };      // 0 at a pole, 1 between two
    k.sheet(30, 9, (u, v) => { const a = u * TAU, q = rim(a), r = lerp(.05, lerp(.66, .47, Math.sin(q * Math.PI / 2)), v), y = lerp(.99, lerp(1.38, 1.24, q), Math.pow(v, 1.25)) + .012 * Math.sin(a * 9) * v; return [Math.sin(a) * r, y, Math.cos(a) * r]; }, 0x3f8fc4, { kind: 'canvas', vary: 0, size: [4, 1], tint: (u, v) => .78 + .30 * noise(u * 8, v * 3) - .16 * (1 - v) });
    const m = k.mesh(plainMat({ snow: .5, twoSided: 1 })); g.add(m); g.pool = new THREE.Mesh(shapeOnce('barrelpool', () => new THREE.CircleGeometry(.284, 24).rotateX(-Math.PI / 2)), shapeOnce('barrelwater', () => paint(new THREE.MeshLambertMaterial({ color: 0x16323a }), { key: 'pool2', fHead: 'uniform vec3 uWaterSky;', fNormal: '{ vec2 p = vGround.xz*13.; vec3 up = normalize(vec3((softNoise(p+uTime*.5)-.5)*.08, 1., (softNoise(p-uTime*.45+5.)-.5)*.08)); float f = .04+.96*pow(1.-max(dot(up, normalize(cameraPosition-vGround)), 0.), 5.); totalEmissiveRadiance += mix(uWaterSky, uHaze, .3)*f*.8; normal = normalize((viewMatrix*vec4(up,0.)).xyz); }' }))); g.add(g.pool); return g;
  },
  HOLDS: 6, level(m) { m.mesh.pool.visible = m.full > .2; m.mesh.pool.position.y = lerp(.08, .82, m.full / this.HOLDS); },

  /* ---- fishing from the bank, with a line and a hook made from a paper clip ---- */
  SHORE: null,
  /* Good places to fish: where the bank is low and the water gets deep fast. Looked for once. */
  banks() {
    if (this.SHORE) return this.SHORE; const L = this.SHORE = [], look = (cx, cz, r0, a0, n) => { for (let i = 0; i < n; i++) { const a = a0 + i * 1.3; for (let r = r0 + 5; r > r0 - 7; r -= .35) { const x = cx + Math.sin(a) * r, z = cz + Math.cos(a) * r, w = waterY(x, z); if (w > -900 && w - landY(x, z) > .10) { const o = r + .75, X = cx + Math.sin(a) * o, Z = cz + Math.cos(a) * o; L.push({ x: X, z: Z, fx: cx + Math.sin(a) * (r - 3.4), fz: cz + Math.cos(a) * (r - 3.4), yaw: a + Math.PI, y: w }); break; } } } };
    look(PLACE.tarn.x, PLACE.tarn.z, 14, .5, 2); look(PLACE.pond.x, PLACE.pond.z, 17, 1.6, 1); for (const [x, s] of [[214, -1], [250, 1]]) { for (let d = 12; d > -4; d -= .3) { const z = riverZ(x) + s * (riverHalf(x) + d); if (waterY(x, z) - landY(x, z) > .10) { L.push({ x, z: z + s * .75, fx: x, fz: z - s * 3.6, yaw: s > 0 ? Math.PI : 0, y: waterY(x, z) }); break; } } } return L;
  },
  shore(on) {
    if (on && !this.rods) this.rods = this.banks().map((b, i) => { const k = new Kit(61 + i), g = new THREE.Group(); k.pole([.55, -.1, .10], [.56, .56, .16], .018, .013, 0x6b4f38, 7, { kind: 'bark', bare: 1 }); for (const s of [-1, 1]) k.pole([.56, .54, .16], [.56 + s * .06, .66, .17], .012, .008, 0x6b4f38, 6, { kind: 'bark', bare: 1 }); k.pole([-.62, 0, -.1], [-.62, .27, -.1], .115, .145, 0xc3c9cc, 16, { kind: 'steel', worn: .34, straight: 1, open: 1, bare: 1 }); k.pole([-.62, .01, -.1], [-.62, .02, -.1], .115, .115, 0x8a9094, 16, { kind: 'steel' }); for (let j = 0; j < 8; j++) { const a = j / 8 * Math.PI, b = (j + 1) / 8 * Math.PI; k.pole([-.62 + Math.cos(a) * .145, .27 - Math.sin(a) * .07, -.1 + Math.sin(a) * .13], [-.62 + Math.cos(b) * .145, .27 - Math.sin(b) * .07, -.1 + Math.sin(b) * .13], .004, .004, 0x8d8a84, 4, { kind: 'steel' }); } g.add(k.mesh(plainMat({ snow: .4, twoSided: 1 }))); g.position.set(b.x, groundY(b.x, b.z), b.z); g.rotation.y = b.yaw; G.scene.add(g); return g; });
    if (this.rods) for (const g of this.rods) g.visible = on;
  },
  /* The float on the water and the line to his hand. */
  reel(h) {
    if (!h) { if (this.float) this.float.visible = this.string.visible = false; return; }
    if (!this.float) { const k = new Kit(71); k.lump(.045, 0xb5301f, 0, .02, 0, { detail: 2, rough: 0, kind: 'plain', vary: 0 }); k.lump(.044, 0xe9e2d0, 0, -.012, 0, { detail: 2, rough: 0, kind: 'plain', vary: 0, flat: .8 }); k.pole([0, .05, 0], [0, .12, 0], .006, .004, 0x2a2622, 5, { kind: 'plain' }); this.float = k.mesh(plainMat({})); this.string = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(39), 3)), new THREE.LineBasicMaterial({ color: 0xd8d2c2, transparent: true, opacity: .5 })); this.string.frustumCulled = false; G.scene.add(this.float, this.string); }
    this.float.visible = this.string.visible = true; const dip = h.tug > 0 ? -.05 + Math.sin(G.time * 26) * .03 : Math.sin(G.time * 1.7) * .010, x = h.fx, z = h.fz; this.float.position.set(x + Math.sin(G.time * .6) * .04, h.y + dip, z + Math.cos(G.time * .5) * .04); this.float.rotation.set(Math.sin(G.time * 1.3) * .12, 0, Math.cos(G.time * 1.1) * .12 + (h.tug > 0 ? .5 : 0));
    const a = Man.b.bone.handR.getWorldPosition(tmpV), b = this.float.position, P = this.string.geometry.attributes.position, slack = h.tug > 0 ? .02 : .42; for (let i = 0; i < 13; i++) { const t = i / 12; P.setXYZ(i, lerp(a.x, b.x, t), lerp(a.y, b.y + .04, t) - Math.sin(t * Math.PI) * slack * (1 - t * .3), lerp(a.z, b.z, t)); } P.needsUpdate = true;
  },

  /* ---- every frame ---- */
  update(dt) {
    this.shore(Wild.on && !!Pack.line && !iceOn); const rain = Sky.rain || 0;
    for (const m of this.all) {
      if (m.kind === 'barrel') { if (rain > .25 && m.full < this.HOLDS) { m.full = Math.min(this.HOLDS, m.full + dt * Clock.RATE * 1.6 * rain); this.level(m); } continue; }
      if (m.t > 0) { m.t -= dt; m.mesh.cans.forEach((c, i) => { c.rotation.z = Math.sin(m.t * (15 + i) + i) * .5 * Math.min(1, m.t); c.rotation.x = Math.cos(m.t * (12 + i) + i * 2) * .4 * Math.min(1, m.t); }); if (m.t <= 0) for (const c of m.mesh.cans) c.rotation.set(0, 0, 0); } else { const w = Sky.now ? Sky.now.wind || .4 : .4; m.mesh.cans.forEach((c, i) => { c.rotation.z = Math.sin(G.time * 1.3 + i * 1.7) * .05 * w; }); }
      m.rung -= dt; if (m.rung > 0) continue; let who = null; for (const w of Wolves.all) if (w.state !== 'leave' && far(w.b.x, w.b.z, m.x, m.z) < 5) who = w; for (const t of Thieves.all) if (t.state !== 'sleep' && t.state !== 'sit' && far(t.b.x, t.b.z, m.x, m.z) < 4) who = who || t; if (who) this.ring(m, who);
    }
  },
  /* Somebody walked into the cans. You hear it, the dog hears it, and wolves do not care for it at all. */
  ring(m, who) { m.t = 1.6; m.rung = 9; Sound.cans(m.x, m.z); Hud.hear(m.x, m.z); if (Dog.b && Dog.b.root.visible && gap(Dog.b, Man.b) < 40) Dog.bark(1); if (m.scared !== Clock.day && Wolves.all.length) { m.scared = Clock.day; for (const w of Wolves.all) if (far(w.b.x, w.b.z, m.x, m.z) < 22) w.scare(); } if (who && who.hear) Thieves.hear(m.x, m.z); },
};
