'use strict';
/* The highway and everything people left along it: the bridge over the gorge, the blocked tunnel, the rock slide,
   the power line, poles and signs, the gas station, and the cars that ran out of gas. */

const STEEL = 0x9aa1a5, GALV = 0xb9bfc2, CONC = 0xbdbab1;
const deckMat = () => MATS.deck || (MATS.deck = paint(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), {
  key: 'deck', uniforms: { uRoad: { value: roadPic } }, fHead: `${GLSL_GROUND}${GLSL_ROAD}`, fNormal: `{
    vec2 p = vGround.xz; float away = length(vViewPosition), close = 1.-smoothstep(20.,90.,away), side, bump; vec4 rd = roadAt(p.y); side = (p.x-rd.x)*rd.y; vec3 c = roadColor(p, side, rd.z, close, bump);
    normal = normalize(normal + vec3(dFdx(bump), dFdy(bump), 0.)*-.10*close);
    float lie = smoothstep(1.-uSnow*2., 1.14-uSnow*2., softNoise(p*.21)*.55+softNoise(p*.9+5.)*.30+softNoise(p*3.1)*.15); lie *= 1.-smoothstep(.50,.66, softNoise(vec2(p.x*.55, p.y*.16)+4.)*.62+softNoise(p*1.9)*.38)*mix(.95,.72,smoothstep(.6,1.,uSnow)); diffuseColor.rgb = mix(c, uSnowTint, lie); }` }));

const Road = {
  things: [], wrecks: [], hulls: [], map: [], line: null, spots: {},

  /* A place by the road: z is how far along, q how far to the east of the middle line. */
  at(z, q = 0) { const t = roadTurn(z); return { x: roadX(z) + Math.cos(t) * q, z: z - Math.sin(t) * q, turn: t }; },
  add(node, reach = 260) { this.group.add(node); const b = new THREE.Box3().setFromObject(node), c = b.getCenter(new V3()); this.things.push({ node, x: c.x, z: c.z, reach: reach + b.getSize(new V3()).length() / 2 }); return node; },
  put(k, mat, reach) { return this.add(k.mesh(mat || solidMat()), reach); },

  build(scene) {
    this.group = new THREE.Group(); scene.add(this.group); this.line = Array.from({ length: 170 }, (_, i) => { const z = 345 - i * 4; return [roadX(z), z]; });
    this.bridge(); this.tunnel(); this.slide(); this.towers(); this.poles(); this.rails(); this.boards(); this.station(); this.cars(); this.toll();
  },
  /* The pole across the road at the bridge, up or down. now: without waiting for it to move. */
  up: 0, lift(on, now) { this.up = on ? 1 : 0; if (this.gate) this.gate.on = !on; if (now && this.bar) this.bar.rotation.z = this.barLow + this.up * 1.22; },
  /* Things that are far away are not drawn. */
  tick: 0, last: new V3(),
  update(dt) { if (this.bar) { const z = this.barLow + this.up * 1.22, r = this.bar.rotation; if (Math.abs(z - r.z) > .002) r.z += clamp((z - r.z) * 3, -1.1, 1.1) * dt; } this.tick -= dt; const c = G.camera.position; if (this.tick > 0 && this.last.distanceToSquared(c) < 150) return; this.tick = .4; this.last.copy(c); for (const t of this.things) t.node.visible = far(c.x, c.z, t.x, t.z) < t.reach; },

  /* ---- the concrete bridge ---- */
  bridge() {
    const X = roadX(riverZ(122)), Zc = riverZ(122), top = bankY(122) + .55, L = 27, k = new Kit(301), B = this.span = { x: X, z: Zc, y: top, L, half: 4.75, hole: [Zc - 7.5, Zc + 2.5, .7] }; k.at(X, top, Zc);
    // one lane was being replaced the week the power went out: sawn out in a straight line, the new bars tied, nothing poured yet
    const c0 = -6.9, c1 = 1.9, cx = 1.45, con = { kind: 'concrete', worn: .08, vary: .03 }, moss = { kind: 'concrete', worn: .2, vary: .06 }, pos = [];
    for (const [a, b, e] of [[-L, c0, 5.2], [c0, c1, cx], [c1, L, 5.2]]) { const n = Math.ceil((b - a) / 2.3), q = Math.min(4.75, e); for (let i = 0; i < n; i++) { const z0 = lerp(a, b, i / n), z1 = lerp(a, b, (i + 1) / n); k.box(e + 5.2, .42, z1 - z0, CONC, (e - 5.2) / 2, -.23, (z0 + z1) / 2, 0, 0, 0, { ...con, sharp: 1 }); pos.push(-4.75, 0, z0, -4.75, 0, z1, q, 0, z1, -4.75, 0, z0, q, 0, z1, q, 0, z0); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos.map((v, i) => v + [X, top + .015, Zc][i % 3]), 3)); g.computeVertexNormals(); const deck = new THREE.Mesh(g, deckMat()); deck.receiveShadow = true; this.add(deck, 400);
    // two arches with posts standing on them
    const rise = z => -1.15 - 9.6 * Math.pow(Math.abs(z) / 13.4, 2.1);
    for (const s of [-1, 1]) { const m = 18; for (let i = 0; i < m; i++) { const a = lerp(-13.4, 13.4, i / m), b = lerp(-13.4, 13.4, (i + 1) / m), ya = rise(a), yb = rise(b), l = Math.hypot(b - a, yb - ya), th = lerp(.75, 1.25, Math.abs((a + b) / 2) / 13.4); k.box(1.0, th, l + .16, CONC, s * 3.3, (ya + yb) / 2, (a + b) / 2, Math.atan2(-(yb - ya), b - a), 0, 0, moss); }
      for (const z of [-11.6, -9.1, -6.6, -4.1, 4.1, 6.6, 9.1, 11.6]) { const y = rise(z); k.box(.55, -.44 - y, .55, CONC, s * 3.3, (y - .44) / 2, z, 0, 0, 0, moss); } k.box(.7, .5, L * 2, CONC, s * 3.3, -.66, 0, 0, 0, 0, con); }
    for (const z of [-11.6, -6.6, -1.5, 4.1, 9.1]) { k.box(6.4, .45, .4, CONC, 0, -.66, z, 0, 0, 0, con); } for (const s of [-1, 1]) { k.box(10.6, 7, 3, CONC, 0, -3.95, s * 15.4, 0, 0, 0, moss); k.box(1.6, 5, 2.4, CONC, 3.3, -10.6, s * 13.9, s * .5, 0, 0, moss); k.box(1.6, 5, 2.4, CONC, -3.3, -10.6, s * 13.9, s * .5, 0, 0, moss); }
    // the railing, whole except where the work is
    for (const s of [-1, 1]) for (let z = -26; z <= 26.1; z += 2.6) {
      if (!(s > 0 && z > c0 && z < c1)) k.box(.34, 1.04, .34, CONC, s * 5.0, .50, z, 0, 0, 0, con); const m = z + 1.3; if (z > 25.9 || (s > 0 && m > c0 - 1 && m < c1 + 1)) continue;
      k.box(.20, .20, 2.4, CONC, s * 5.0, .88, m, 0, 0, 0, con); k.box(.16, .22, 2.4, CONC, s * 5.0, .40, m, 0, 0, 0, con); for (let j = 0; j < 5; j++) k.box(.12, .32, .14, CONC, s * 5.0, .64, z + .45 + j * .43, 0, 0, 0, con);
    }
    for (const [s, a, b] of [[-1, -L, L], [1, -L, c0], [1, c1, L]]) k.box(.44, .20, b - a, CONC, s * 4.95, .06, (a + b) / 2, 0, 0, 0, { ...con, sharp: 1 });
    this.works(k, X, top, Zc, c0, c1, cx); this.put(k, null, 420);
    // ground under the feet, and nothing to fall through: the barriers around the open lane stop everybody
    const [h0, h1, hx] = B.hole; B.floors = [addFloor(X, (h1 + Zc + L) / 2, 4.95, (Zc + L - h1) / 2, 0, top), addFloor(X, (Zc - L + h0) / 2, 4.95, (h0 - Zc + L) / 2, 0, top), addFloor(X + (cx - 4.95) / 2, (h0 + h1) / 2, (4.95 + cx) / 2, (h1 - h0) / 2 + .02, 0, top)];
    addWall(X - 4.9, Zc - L, X - 4.9, Zc + L, { h: 1 }); addWall(X + 4.9, Zc - L, X + 4.9, h0, { h: 1 }); addWall(X + 4.9, h1, X + 4.9, Zc + L, { h: 1 }); addWall(X + 4.9, h0, X + hx, h0, { h: .9 }); addWall(X + hx, h0, X + hx, h1, { h: .9 }); addWall(X + hx, h1, X + 4.9, h1, { h: .9 });
  },
  /* The lane they never finished: straight new bars, a plywood floor under half of it, and barriers and cones all around.
     z0, z1 and x0: where the old concrete was cut, measured from the middle of the bridge. */
  works(k, X, top, Zc, z0, z1, x0) {
    const orange = 0xf26a1b, white = 0xfaf7ee, x1 = 5.0, mid = lerp(z0, z1, .46), P = { kind: 'plain', sharp: 1 }, E = { kind: 'plain', straight: 1, bare: 1, even: 1 }, rod = (a, b) => k.pole(a, b, .013, .013, 0x4f9e74, 5, { kind: 'steel', worn: .05, bare: 1, straight: 1 });
    for (let z = z0 + .22; z < z1; z += .36) rod([x0 - .05, -.13, z], [z < mid ? x1 : x0 + .62, -.13, z]); for (let x = x0 + .24; x < x1; x += .42) { rod([x, -.156, z0 - .05], [x, -.156, mid + .34]); rod([x, -.156, z1 + .05], [x, -.156, z1 - .62]); }
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) k.box((x1 - x0) / 3 - .012, .03, (mid - z0) / 2 - .012, 0xdcb679, x0 + (i + .5) * (x1 - x0) / 3, -.42, z0 + (j + .5) * (mid - z0) / 2, 0, 0, 0, { kind: 'plank', vary: .10 }); for (let x = x0 + .5; x < x1; x += 1.05) k.box(.09, .15, mid - z0 + .1, 0xc99f62, x, -.51, (z0 + mid) / 2, 0, 0, 0, { kind: 'plank' });
    // a barrier: two striped boards on folding legs, with a lamp that is long dead
    const barrier = (x, z, turn, W = 1.75) => { k.at(X + x, top, Zc + z, turn); for (const s of [-1, 1]) for (const e of [-1, 1]) k.pole([s * W * .37, 1.08, 0], [s * W * .37, .015, e * .29], .017, .017, GALV, 6, { kind: 'steel', worn: .05, bare: 1 }); const n = Math.round(W / .35), w = W / n;
      for (const [y, h] of [[.92, .105], [.56, .105]]) { k.box(W, h * 2, .030, white, 0, y, 0, 0, 0, 0, P); for (let i = 0; i < n; i++) { const a = -W / 2 + i * w, b = a + w / 2, t = .15, q = .0165; k.face([[a, y - h, q], [b, y - h, q], [b + t, y + h, q], [a + t, y + h, q]], orange, { ...P, vary: 0 }); k.face([[a + t, y + h, -q], [b + t, y + h, -q], [b, y - h, -q], [a, y - h, -q]], orange, { ...P, vary: 0 }); } }
      k.box(.11, .08, .08, 0xf0bd1c, W * .37, 1.09, 0, 0, 0, 0, P); k.pole([W * .37, 1.20, -.038], [W * .37, 1.20, .038], .085, .085, 0xffa321, 14, E); k.at(X, top, Zc); };
    for (const z of [z0 - .42, z1 + .42]) for (const x of [1.95, 3.95]) barrier(x, z, (k.r() - .5) * .12); for (let i = 0; i < 4; i++) barrier(1.10, lerp(z0 + .85, z1 - .85, i / 3), Math.PI / 2 + (k.r() - .5) * .1, 1.65);
    const cone = (x, z) => { k.box(.36, .034, .36, 0x262b33, x, .018, z, 0, k.r() * 1.5, 0, { kind: 'rubber' }); k.pole([x, .03, z], [x, .72, z], .135, .028, orange, 14, E); k.pole([x, .34, z], [x, .48, z], .0915, .0700, white, 14, { ...E, open: 1 }); addRound(X + x, Zc + z, .15, .7); };
    for (const [z, way] of [[z0 - 1.9, -1], [z1 + 1.9, 1]]) for (let i = 0; i < 5; i++) cone(lerp(1.15, 4.45, i / 4) + (k.r() - .5) * .1, z + way * (i * 1.7 + (k.r() - .5) * .2));
    // what the crew was going to use on Monday: bags of cement on a pallet, and somebody's hat
    const px = 3.95, pz = z1 + 2.5; for (let i = 0; i < 6; i++) k.box(1.12, .022, .12, 0xc9a368, px, .125, pz - .46 + i * .184, 0, 0, 0, { kind: 'plank' }); for (const e of [-.5, 0, .5]) k.box(.09, .10, 1.04, 0xb98f55, px + e, .06, pz, 0, 0, 0, { kind: 'plank' }); for (let y = 0; y < 3; y++) for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) if (y < 2 || i + j < 3) k.box(.53, .125, .335, 0xd7d2c4, px - .27 + i * .54, .20 + y * .128, pz - .34 + j * .34, 0, (k.r() - .5) * .05, 0, { kind: 'canvas', vary: .05 });
    k.lump(.145, 0xf7f4ea, px - .24, .605, pz - .32, { kind: 'plain', rough: 0, flat: .8, detail: 3, vary: 0 }); k.pole([px - .24, .582, pz - .32], [px - .24, .594, pz - .32], .19, .185, 0xf7f4ea, 16, E); addRound(X + px, Zc + pz, .72, .7);
  },

  /* ---- the tunnel in the south. The roof came down on the ones who tried it last. ---- */
  tunnel() {
    const Z = ROAD.south - 1.2, X = roadX(Z), Y = roadY(Z), t = roadTurn(Z), k = new Kit(311), con = { kind: 'concrete', worn: .5, vary: .05 }, dark = { kind: 'plain', sharp: 1 }; k.at(X, Y, Z, t);
    const R = 5.5, H = 2.2, top = 9.2, W = 11, N = 22, rim = a => [Math.cos(a) * R, H + Math.sin(a) * R * .82];
    // the face of the tunnel, cut around the opening
    for (let i = 0; i < N; i++) { const a0 = i / N * Math.PI, a1 = (i + 1) / N * Math.PI, p = rim(a0), q = rim(a1), P = [p[0], p[1], 0], Q = [q[0], q[1], 0], up = v => [v[0], top + 1.1 * (1 - Math.abs(v[0]) / W), 0]; k.face([Q, P, up(P), up(Q)], CONC, con); k.face([P, Q, [Q[0], Q[1], 5], [P[0], P[1], 5]], 0x6d675d, con); const m = (a0 + a1) / 2, c = rim(m); k.box(.85, .62, .5, 0x8b8579, c[0] * 1.06, H + (c[1] - H) * 1.07, -.12, 0, 0, m, con); }
    for (const s of [-1, 1]) { k.face(s > 0 ? [[R, 0, 0], [W, -1, 0], [W, top, 0], [R, top + .55, 0]] : [[-W, -1, 0], [-R, 0, 0], [-R, top + .55, 0], [-W, top, 0]], CONC, con); k.face(s > 0 ? [[R, 0, 5], [R, 0, 0], [R, H, 0], [R, H, 5]] : [[-R, 0, 0], [-R, 0, 5], [-R, H, 5], [-R, H, 0]], 0x6d675d, con); k.box(1.5, top + .6, 1.4, CONC, s * W, top / 2 - .4, .1, 0, 0, 0, con); // the walls that hold the hill back on both sides, lower and lower toward the road
      const a = s * (W - .1), b = s * (W + 2.6), z = -7.6, q = .55, wall = [[a, -1, -.4], [b, -1, z], [b, 1.0, z], [a, top - .5, -.4]], back = wall.map(v => [v[0] + s * q, v[1], v[2]]); k.face(s > 0 ? wall.slice().reverse() : wall, CONC, con); k.face(s > 0 ? back : back.slice().reverse(), CONC, con); k.face(s > 0 ? [wall[1], back[1], back[2], wall[2]] : [back[1], wall[1], wall[2], back[2]], CONC, con);
      for (let i = 0; i < 5; i++) { const t = (i + .5) / 5, L = Math.hypot(b - a, z + .4, top - 1.5) / 5; k.box(q + .28, .26, L * 1.01, CONC, lerp(a, b, t) + s * q / 2, lerp(top - .5, 1, t) + .1, lerp(-.4, z, t), Math.atan2(top - 1.5, Math.hypot(b - a, z + .4)) * -1, Math.atan2(-(b - a), -(z + .4)), 0, con); } }
    k.box(W * 2 + 1.8, .55, 1.0, CONC, 0, top + .35, 0, 0, 0, 0, con); k.face([[-R, 0, 4.9], [R, 0, 4.9], [R, 8, 4.9], [-R, 8, 4.9]].reverse(), 0x0b0a09, dark);
    // rock and dirt that came down inside
    for (let i = 0; i < 46; i++) { const a = k.r() * TAU, q = Math.sqrt(k.r()), x = Math.cos(a) * q * 5.2, z = 4.4 - k.r() * 5.6, y = Math.max(0, (z + 1.6) * .82 - Math.abs(x) * .12) * (.45 + k.r() * .5); k.lump(.35 + k.r() * k.r() * 1.5, k.r() < .5 ? 0x8a8174 : 0x726a5f, x, y, z, { kind: 'stone', rough: .42, flat: .8 }); }
    const m = this.put(k, thinMat(), 420), s = Signs.board('tunnel'), f = new THREE.Group(); s.rotation.y = Math.PI; s.position.set(0, 8.2, -.04); f.position.set(X, Y, Z); f.rotation.y = t; f.add(s); this.add(f, 300);
    const e = (a, b) => [X + Math.cos(t) * a + Math.sin(t) * b, Z - Math.sin(t) * a + Math.cos(t) * b]; const L1 = e(-W, .4), L2 = e(-3, -.6), L3 = e(3, -.6), L4 = e(W, .4); addWall(...L1, ...L2, { h: 6, r: .6 }); addWall(...L2, ...L3, { h: 4, r: .6 }); addWall(...L3, ...L4, { h: 6, r: .6 });
  },

  /* ---- the rock slide in the north ---- */
  slide() {
    const k = new Kit(321), Z = ROAD.north; for (let i = 0; i < 120; i++) { const z = Z - 2 + (k.r() - .62) * 26, q = (k.r() - .5) * 30, p = this.at(clamp(z, -372, 0), q), big = .4 + Math.pow(k.r(), 3) * 3.1, y = landY(p.x, p.z); if (z > Z + 3 && big > 1.1) continue; k.lump(big, k.r() < .5 ? 0x8a857b : 0x746d63, p.x, y + big * .22, p.z, { kind: 'stone', rough: .46, flat: .72 + k.r() * .3 }); if (big > .9) addRound(p.x, p.z, big * .82, big); } this.put(k, null, 420);
  },

  /* ---- the power line he worked on for nineteen years ---- */
  towers() {
    const k = new Kit(331), H = 27, half = y => (y < 17 ? lerp(2.7, .85, y / 17) : lerp(.85, .5, (y - 17) / 10)), S = { kind: 'steel', worn: .22, vary: .12, bare: 1, straight: 1, open: 1 }, bar = (a, b, r) => k.pole(a, b, r, r, GALV, 4, S), lv = [0, 4.4, 8, 11.2, 13.9, 16.2, 18.2, 20.1, 22, 23.9, 25.6, 27];
    for (let i = 0; i < lv.length - 1; i++) { const a = lv[i], b = lv[i + 1], p = half(a), q = half(b); for (const [x, z] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) bar([x * p, a, z * p], [x * q, b, z * q], .075); for (let f = 0; f < 4; f++) { const T = (u, h, y) => (f === 0 ? [u * h, y, h] : f === 1 ? [h, y, -u * h] : f === 2 ? [-u * h, y, -h] : [-h, y, u * h]); bar(T(-1, p, a), T(1, q, b), .028); bar(T(1, p, a), T(-1, q, b), .028); bar(T(-1, q, b), T(1, q, b), .028); } }
    const ARMS = this.ARMS = [[18.6, 5.4], [22.3, 6.6], [25.7, 4.8]]; for (const [y, w] of ARMS) for (const s of [-1, 1]) { const h = half(y), tip = [s * w, y + .15, 0]; for (const z of [-h, h]) { bar([s * h, y, z], tip, .04); bar([s * h, y + 1.5, z], tip, .032); } for (const t of [.3, .6]) { const x = lerp(h, w, t) * s, dz = h * (1 - t); bar([x, y + .15 * t, -dz], [x, y + 1.5 * (1 - t) + .15 * t, 0], .024); bar([x, y + .15 * t, dz], [x, y + 1.5 * (1 - t) + .15 * t, 0], .024); bar([x, y + .15 * t, -dz], [x, y + .15 * t, dz], .024); } for (let i = 0; i < 9; i++) k.pole([s * w, y - .15 - i * .17, 0], [s * w, y - .25 - i * .17, 0], .125, .05, 0x7fb3a4, 8, { kind: 'plain', open: 1, straight: 1, bare: 1 }); bar([s * w, y + .1, 0], [s * w, y - 1.75, 0], .02); }
    for (const [x, z] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) k.box(.95, 1.4, .95, CONC, x * 2.7, -.35, z * 2.7, 0, 0, 0, { kind: 'concrete', worn: .5 }); k.box(.62, .5, .02, 0xffc01f, 0, 3.1, half(3.1) + .05, 0, 0, 0, { kind: 'steel', worn: .2 });
    const geo = k.shape(), mat = plainMat({ snow: .6, thin: 1 }), T = this.TOWERS = TOWERS.map(([x, z], i) => { const a = TOWERS[Math.max(0, i - 1)], b = TOWERS[Math.min(TOWERS.length - 1, i + 1)], m = new THREE.Mesh(geo, mat), t = { x, z, y: landY(x, z), turn: Math.atan2(b[0] - a[0], b[1] - a[1]), down: i === 3, mesh: m }; m.castShadow = m.receiveShadow = true; m.position.set(x, t.y - .1, z); m.rotation.order = 'YXZ'; m.rotation.y = t.turn; if (t.down) { m.rotation.x = -1.46; m.rotation.z = .10; m.position.y += 1.0; } this.add(m, 900); if (!t.down) for (const [u, v] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) { const c = Math.cos(t.turn), s = Math.sin(t.turn); addRound(x + c * u * 2.7 + s * v * 2.7, z - s * u * 2.7 + c * v * 2.7, .55, 6); } return t; });
    // the wires: hanging between the ones that stand, torn down at the one that fell
    const w = new Kit(332), wire = { kind: 'plain', bare: 1, straight: 1, open: 1, vary: .02 }, end = (t, s, [y, l]) => { const c = Math.cos(t.turn), q = Math.sin(t.turn); return [t.x + c * s * l, t.y + y - 1.75, t.z - q * s * l]; }, run = (P, r = .024) => { for (let i = 0; i < P.length - 1; i++) w.pole(P[i], P[i + 1], r, r, 0x2b2a29, 4, wire); };
    for (let i = 0; i < T.length - 1; i++) { const a = T[i], b = T[i + 1]; for (const arm of ARMS) for (const s of [-1, 1]) {
      const A = !a.down && end(a, s, arm), B = !b.down && end(b, s, arm); if (A && B) { if (i === 5 && s > 0 && arm === ARMS[0]) continue; const sag = 5.2 + (arm[1] % 1) * 1.6 + s * .4; run(Array.from({ length: 27 }, (_, n) => { const t = n / 26; return [lerp(A[0], B[0], t), lerp(A[1], B[1], t) - sag * 4 * t * (1 - t), lerp(A[2], B[2], t)]; })); continue; }
      const P = A || B, o = A ? b : a, L = 40 + w.r() * 46, bend = (w.r() - .5) * 16, side = s * 3 + (w.r() - .5) * 5; run(Array.from({ length: 24 }, (_, n) => { const t = n / 23, d = far(P[0], P[2], o.x, o.z), u = t * L / d, x = lerp(P[0], o.x, u) + Math.sin(t * 5 + bend) * side * t, z = lerp(P[2], o.z, u) + Math.cos(t * 4 + bend) * side * t, g = landY(x, z) + .05; return [x, Math.max(g, P[1] - (P[1] - g) * Math.min(1, Math.pow(t * 2.1, .62)) - (t > 0 ? .02 : 0)), z]; }));
    } }
    this.put(w, plainMat({ thin: 1 }), 900).castShadow = false;
  },

  /* ---- wooden poles beside the road, with the wire still on most of them ---- */
  poles() {
    const P = [], r = makeRandom(77); for (let z = 330; z > -320; z -= 39) { const q = -9.5 - r() * .8, a = this.at(z, q); if (Math.abs(z - riverZ(122)) < 24 || far(a.x, a.z, 109, 216) < 15) continue; const lean = r() < .24 ? .10 + r() * .16 : (r() - .5) * .05, dir = r() * TAU, down = [8].includes(P.length); P.push({ ...a, z: a.z, y: landY(a.x, a.z), lean: down ? 1.42 : lean, dir, down, can: r() < .3 }); }
    this.POLES = P; let k = new Kit(341), n = 0; const wire = { kind: 'plain', bare: 1, straight: 1, open: 1, vary: .02 }, top = (p, u, h = 9.05) => { const m = new THREE.Matrix4().makeRotationAxis(new V3(Math.cos(p.dir), 0, -Math.sin(p.dir)), p.lean).multiply(new THREE.Matrix4().makeRotationY(p.turn)); const v = new V3(u, h, 0).applyMatrix4(m); return [p.x + v.x, p.y + v.y, p.z + v.z]; };
    P.forEach((p, i) => {
      const o = { kind: 'log', vary: .1, bare: 1 }, H = 9.6; k.pole([p.x, p.y - .6, p.z], top(p, 0, H), .17, .115, 0x6d5c4a, 10, o); const arm = (h, w) => { const a = top(p, -w, h), b = top(p, w, h); k.pole(a, b, .065, .065, 0x75634f, 6, { kind: 'log', bare: 1 }); k.pole(top(p, -w * .55, h), top(p, 0, h - .7), .018, .018, STEEL, 4, { kind: 'steel', worn: .6, bare: 1 }); k.pole(top(p, w * .55, h), top(p, 0, h - .7), .018, .018, STEEL, 4, { kind: 'steel', worn: .6, bare: 1 }); }; arm(9.0, 1.25); if (i % 3 === 1) arm(8.1, 1.0);
      for (const u of [-1.12, -.42, 1.12]) k.pole(top(p, u, 9.06), top(p, u, 9.24), .05, .03, 0x7fb3a4, 8, { kind: 'plain', bare: 1 }); if (p.can) { k.pole(top(p, .36, 7.1), top(p, .36, 8.0), .24, .24, GALV, 14, { kind: 'steel', worn: .45, bare: 1 }); k.pole(top(p, .36, 8.0), top(p, .36, 8.12), .25, .10, GALV, 14, { kind: 'steel', worn: .5, bare: 1 }); } if (!p.down) addRound(p.x, p.z, .22, 8);
      const q = P[i + 1]; if (q && Math.abs(q.z - p.z) < 60) for (const u of [-1.12, -.42, 1.12]) { const A = top(p, u, 9.2), B = top(q, u, 9.2); if (r() < .14) { const f = pick([0, 1]) ? [A, B] : [B, A], L = 9 + r() * 7; let a = f[0]; for (let j = 1; j <= 12; j++) { const t = j / 12, x = lerp(f[0][0], f[1][0], t * L / 40) + Math.sin(t * 6) * .8, z = lerp(f[0][2], f[1][2], t * L / 40) + Math.cos(t * 5) * .6, g = landY(x, z) + .04, b = [x, Math.max(g, f[0][1] - (f[0][1] - g) * Math.min(1, t * 1.6)), z]; k.pole(a, b, .012, .012, 0x1c1b1a, 4, wire); a = b; } continue; } let a = A; const sag = .9 + r() * 1.0; for (let j = 1; j <= 14; j++) { const t = j / 14, b = [lerp(A[0], B[0], t), Math.max(landY(lerp(A[0], B[0], t), lerp(A[2], B[2], t)) + .05, lerp(A[1], B[1], t) - sag * 4 * t * (1 - t)), lerp(A[2], B[2], t)]; k.pole(a, b, .012, .012, 0x1c1b1a, 4, wire); a = b; } }
      if (++n % 4 === 0 || i === P.length - 1) { this.put(k, plainMat({ snow: .8, thin: 1 }), 420); k = new Kit(342 + i); }
    });
  },

  /* ---- guard rails: [from z, to z, side] ---- */
  RAILS: [[56, 20, 1], [56, 20, -1], [-42, -88, 1], [-46, -84, -1], [-140, -196, 1], [176, 156, 1], [128, 84, 1], [330, 300, 1]],
  rails() {
    const r = makeRandom(351); for (const [a, b, s] of this.RAILS) { const k = new Kit(352 + Math.round(a)), n = Math.round(Math.abs(a - b) / 2.6), P = []; for (let i = 0; i <= n; i++) { const p = this.at(lerp(a, b, i / n), s * 5.55), hit = r() < .08 ? .3 + r() * .5 : 0; P.push([p.x + hit * s * .8, landY(p.x, p.z), p.z, hit]); }
      const M = { kind: 'steel', worn: .34, vary: .1 }; P.forEach(([x, y, z, hit], i) => { k.box(.13, 1.0, .16, 0x6b5a48, x + s * .13, y + .32, z, 0, 0, -s * hit * .5, { kind: 'log', vary: .2 }); const q = P[i + 1]; if (!q || r() < .05) return; const h0 = y + .60 - hit * .25, h1 = q[1] + .60 - q[3] * .25; for (const [dy, th] of [[.085, .055], [-.085, .055]]) k.pole([x, h0 + dy, z], [q[0], h1 + dy, q[2]], th, th, GALV, 6, { ...M, straight: 1, open: 1, bare: dy < 0 ? 1 : 0 }); k.pole([x + s * .03, h0, z], [q[0] + s * .03, h1, q[2]], .05, .05, GALV, 4, { ...M, straight: 1, open: 1, bare: 1 }); });
      this.put(k, null, 200); for (let i = 0; i < n; i += 3) { const p = P[i], q = P[Math.min(n, i + 3)]; addWall(p[0], p[2], q[0], q[2], { small: true, h: .75, r: .12 }); } }
  },

  /* ---- signs. toward: which way the driver was going who should read it: 1 = north, -1 = south. ---- */
  sign(name, z, o = {}) {
    const s = Signs.ALL[name], way = o.toward || 1, p = this.at(z, (o.q || 7.6) * way), g = new THREE.Group(), k = new Kit(361 + Math.round(z)), w = s.w * (o.scale || 1), h = s.h * (o.scale || 1), lift = o.lift || 1.9, y = landY(p.x, p.z), post = { kind: 'steel', worn: .3, bare: 1, straight: 1 };
    const legs = o.legs || (w > 1.6 ? [-w * .36, w * .36] : [0]); for (const x of legs) k.box(.07, lift + h + .3, .06, STEEL, x, (lift + h - .5) / 2, -.05, 0, 0, 0, post); if (s.draw !== 'diamond' && s.draw !== 'stop') { k.box(w * .985, h * .985, .02, GALV, 0, lift + h / 2, -.012, 0, 0, 0, { kind: 'steel', worn: .25, sharp: 1 }); for (const e of [.25, .75]) k.box(w * .9, .05, .03, STEEL, 0, lift + h * e, -.03, 0, 0, 0, post); }
    const b = Signs.board(name, o.scale || 1); b.position.set(0, lift + h / 2, .003); g.add(k.mesh(solidMat()), b); const back = { stop: 'backStop', diamond: 'backDiamond' }[s.draw]; if (back) { const r = Signs.board(back, w / Signs.ALL[back].w); r.position.set(0, lift + h / 2, -.012); r.rotation.y = Math.PI; g.add(r); } g.position.set(p.x, y - .05, p.z); g.rotation.order = 'YXZ'; g.rotation.set(o.back || 0, (way > 0 ? 0 : Math.PI) + p.turn + (o.turn || 0), o.lean || 0); this.add(g, w > 3 ? 260 : 170); for (const x of legs) { const t = g.rotation.y; addRound(p.x + Math.cos(t) * x, p.z - Math.sin(t) * x, .1, 2); } return g;
  },
  boards() {
    this.sign('last', 306, { lean: -.05 }); this.sign('gone', 176, { q: 8.8, lift: 1.6, lean: .03 }); this.sign('speed', 146, { lean: .12, back: -.06 }); this.sign('limit', 66, { lean: -.04 }); this.sign('bridge', 82, { lean: .05 }); this.sign('view', 47, { q: 8.2, lift: 1.4, back: .05 }); this.sign('work', 56, { lean: .02 });
    this.sign('curve', -64, { toward: -1, lean: .09 }); this.sign('work', -52, { toward: -1, lean: -.02 }); this.sign('bridge', -92, { toward: -1, lean: -.06 }); this.sign('rest', -172, { q: 8.2, lean: -.03 }); this.sign('speed', -118, { lean: -.2, back: .14 }); this.sign('rocks', -298, { lean: .05 }); this.sign('speed', 110, { toward: -1 }); this.sign('last', -204, { toward: -1, lean: .06 });
    // the billboard: an ad for a vacation
    const p = this.at(116, -17), s = Signs.ALL.board, g = new THREE.Group(), k = new Kit(371), b = Signs.board('board'), y = landY(p.x, p.z); for (const x of [-3.9, -1.3, 1.3, 3.9]) { k.pole([x, -.6, -.35], [x, 5.9, -.35], .15, .12, 0x6d5c4a, 9, { kind: 'log' }); k.pole([x, -.3, -2.6], [x, 3.9, -.4], .08, .07, 0x6d5c4a, 7, { kind: 'log' }); }
    for (let i = 0; i < 12; i++) k.box(s.w / 12 * .97, s.h + .1, .05, 0x8a7a62, -s.w / 2 + (i + .5) * s.w / 12, 2.4 + s.h / 2, -.06, 0, 0, 0, { vary: .24 }); for (const q of [-.08, s.h + .08]) k.box(s.w + .3, .16, .16, 0x6b5a48, 0, 2.4 + q, 0, 0, 0, 0, { kind: 'plank' }); k.box(s.w, .06, .7, 0x75654f, 0, 2.2, .4); b.position.set(0, 2.4 + s.h / 2, 0); g.add(k.mesh(solidMat()), b); g.position.set(p.x, y, p.z); g.rotation.y = p.turn + .95; this.add(g, 330); const t = g.rotation.y; for (const x of [-3.9, -1.3, 1.3, 3.9]) addRound(p.x + Math.cos(t) * x - Math.sin(t) * .35, p.z - Math.sin(t) * x - Math.cos(t) * .35, .2, 5); this.map.push(['billboard', p.x, p.z]);
  },

  /* ---- putting a parked car somewhere. turn: from the way the road runs. ---- */
  car(name, x, z, yaw, a, b, o = {}) {
    const g = Wrecks.make(name, a, b, o), [bx0, bx1, by0, by1] = g.box, s = Math.sin(yaw), c = Math.cos(yaw), F = Math.min(2.2, -by0 * .7), B = Math.min(3.3, by1 * .7), W = .8, H = (u, v) => groundY(x + c * u + s * v, z - s * u + c * v); const f = H(0, F), r = H(0, -B), l = H(W, 0), q = H(-W, 0);
    g.rotation.order = 'YXZ'; g.rotation.set(-Math.atan2(f - r, F + B) + (o.nose || 0), yaw, Math.atan2(l - q, W * 2) + (o.roll || 0)); g.position.set(x, lerp(r, f, B / (F + B)) - (o.sink || .03), z); this.add(g, 230); this.wrecks.push(Object.assign(g, { at: { x, z, yaw }, kind: name })); this.hulls.push({ x, z, y: g.position.y, s, c, box: g.box });
    const n = Math.max(3, Math.round((by1 - by0) / 1.3)), R = o.r || Math.min(1.15, (bx1 - bx0) / 2 * .86); if (!o.free) for (let i = 0; i < n; i++) { const v = lerp(-by1 + R * .8, -by0 - R * .8, i / (n - 1)); addRound(x + s * v, z + c * v, R, o.h || (g.box[4] > 2.2 ? 2.6 : 1.4)); } this.map.push([name, x, z]); if (roadGap(x, z) > 4.4) bareGround(x, z, .55, (by1 - by0) / 2 - .5, yaw, 2.2); return g;
  },
  /* How far you can look from a spot before a car is in the way. The camera uses it, so that it never ends up inside one. */
  clear(x, y, z, dx, dy, dz, d) {
    for (const q of this.hulls) {
      const X = x - q.x, Z = z - q.z; if (X * X + Z * Z > 170) continue; const u = X * q.c - Z * q.s, v = X * q.s + Z * q.c, du = dx * q.c - dz * q.s, dv = dx * q.s + dz * q.c, [a, b, e, f, top] = q.box; for (const m of [.22, 0]) { let t0 = 0, t1 = d, inside = true;
      for (const [p, w, lo, hi] of [[u, du, a - m, b + m], [v, dv, -f - m, -e + m], [y - q.y, dy, -1, top + m]]) { if (p < lo || p > hi) inside = false; if (Math.abs(w) < 1e-5) { if (p < lo || p > hi) t0 = 1e9; continue; } const A = (lo - p) / w, B = (hi - p) / w; t0 = Math.max(t0, Math.min(A, B)); t1 = Math.min(t1, Math.max(A, B)); }
      if (inside) continue; if (t0 < t1) d = Math.max(.22, t0); break; }
    } return d;
  },
  on(name, z, q, turn, a, b, o) { const p = this.at(z, q); return this.car(name, p.x, p.z, p.turn + turn, a, b, o); },
  cars() {
    const N = Math.PI, S = 0, DARK = 0x3a3f45, WHITE = 0xeceae2;       // N: pointing north, S: pointing south
    this.on('sedan', 344, -2.3, S + .12, 0xc4cbd0, DARK, { nose: .05 }); this.on('wagon', 339.5, 2.2, S - .3, 0x3f7a57, DARK); this.on('boxtruck', 326, -.6, S + 1.18, 0x3f86b4, WHITE); this.on('pickup', 318.5, 3.0, S - .14, 0x6fa9c4, WHITE); this.on('sedan', 313, -2.1, S + .06, 0xc23a2a, DARK);
    this.on('sedan', 262, 6.9, N + .5, 0xf0e6cc, DARK, { nose: .10, roll: .06 }); this.on('wagon', 134, 3.3, N - .05, 0xe0a93c, DARK); this.on('pickup', 94, -2.4, S + .1, 0xd2622c, WHITE); this.on('sedan', 73, 1.9, N + .22, 0x2f83a0, DARK); this.on('boxtruck', 38, 1.5, N - .16, 0xf0ead8, WHITE);
    this.on('sedan', -55, -2.0, S - .2, 0xd9dbd8, DARK); this.on('pickup', -139, 6.3, S - .5, 0x4a8763, WHITE, { nose: .09 }); this.on('wagon', -181, -2.2, S + .08, 0xa83428, DARK); this.on('sedan', -224, 2.3, N, 0x7fb3cf, DARK); this.on('boxtruck', -279, 3.0, N + .06, 0xefece2, WHITE); this.on('sedan', -326, -1.4, N - .4, 0xe6c057, DARK, { nose: -.08 });
    this.car('pickup', 113.6, 221.4, .06, 0xf1ede1, WHITE); this.car('sedan', 95.5, 203.5, 1.9, 0x5a8f6a, DARK);
    this.truck = this.car('buckettruck', 27.5, 262, Math.PI - .12, 0x2b7fa6, 0xf3efe3); this.bus();
  },

  /* ---- the school bus: a home for whoever fixes it (see bus.js) ---- */
  bus() { const x = 101, z = -101, y = landY(x, z), g = this.car('bus', x, z, Math.PI / 2, 0xf5aa1a, 0xf1ede1, { parts: true, free: true, sink: .02 }); g.rotation.set(0, Math.PI / 2, 0); g.position.y = y - .02; Bus.build(g, x, z, y - .02); this.busBody = g; },

  /* ---- the gas station ---- */
  station() {
    const X = 109, Z = 216, Y = landY(X, Z), k = new Kit(381), con = { kind: 'concrete', worn: .3, vary: .10 }, wall = 0xf2ead8, red = 0xd23a26; this.STATION = { x: X, z: Z, y: Y }; k.at(X, Y, Z);
    // the slab, poured in plates
    for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) k.box(3.28, .3, 3.28, CONC, -6.5 + i * 3.3, -.115 + (k.r() - .5) * .006, -6.6 + j * 3.3, (k.r() - .5) * .002, 0, (k.r() - .5) * .002, { ...con, sharp: 1 }); addFloor(X + 1.75, Z, 9.9, 8.2, 0, Y + .035); bareGround(X + 1.75, Z, 9.4, 7.7, 0, .4); bareGround(X - 5.6, Z, 2.9, 4.4, 0, 0);
    // the island with two pumps, and the roof over it
    k.box(1.1, .22, 5.2, CONC, 5.2, .13, 0, 0, 0, 0, con); const P = { kind: 'steel', worn: .3 };
    for (const [z, c] of [[-1.35, red], [1.35, 0xf3ecdc]]) { k.box(.52, 1.05, .78, c, 5.2, .76, z, 0, 0, 0, P); k.box(.50, .42, .74, 0xf6f1e4, 5.2, 1.49, z, 0, 0, 0, P); k.box(.52, .12, .80, c, 5.2, 1.76, z, 0, 0, 0, P); for (const s of [-1, 1]) { k.box(.01, .26, .50, 0x1d1b19, 5.2 + s * .256, 1.50, z, 0, 0, 0, { kind: 'glass', sharp: 1 }); k.box(.05, .20, .09, 0x24211f, 5.2 + s * .28, 1.12, z + .25, .2, 0, 0, { kind: 'rubber' }); let a = [5.2 + s * .28, 1.05, z + .25]; for (let i = 1; i <= 8; i++) { const t = i / 8, b = [5.2 + s * (.28 + .22 * Math.sin(t * 3.1)), 1.05 - .85 * Math.sin(t * 3.1) + .5 * t, z + .25 - .5 * t]; k.pole(a, b, .018, .018, 0x1a1817, 5, { kind: 'rubber', bare: 1 }); a = b; } } }
    for (const z of [-2.2, 2.2]) { k.pole([5.2, .1, z], [5.2, 4.7, z], .11, .11, 0xf3ecdc, 12, { kind: 'steel', worn: .3, straight: 1 }); addRound(X + 5.2, Z + z, .2, 5); } addWall(X + 5.2, Z - 1.9, X + 5.2, Z + 1.9, { h: 1.7, r: .36 });
    k.box(7.2, .14, 9.4, 0xe3dfd3, 5.2, 4.72, 0, 0, 0, .035, { kind: 'steel', worn: .4 }); for (const [w, d, x, z] of [[7.4, .10, 5.2, 4.72], [7.4, .10, 5.2, -4.72], [.10, 9.5, 8.86, 0], [.10, 9.5, 1.54, 0]]) { const t = .035 * (x - 5.2); k.box(w, .62, d, 0xf6f0e0, x, 4.92 + t, z, 0, 0, w > 1 ? .035 : 0, { kind: 'steel', worn: .24 }); k.box(w * 1.004, .16, d * 1.004 + (w > 1 ? .02 : 0), red, x, 4.76 + t, z, 0, 0, w > 1 ? .035 : 0, { kind: 'steel', worn: .24 }); } for (const z of [-2.6, 0, 2.6]) k.box(1.6, .06, .34, 0xf4f3ee, 5.2, 4.62, z, 0, 0, .035, { kind: 'plain' });
    k.blanket([1.5, 5.12, -4.7], [1.5, 5.12, 4.7], [8.9, 5.36, 4.7], [8.9, 5.36, -4.7], .28, .06);
    // things standing around: tires, a chest that held ice, drums, a cart, a phone
    const tire = (x, y, z, tilt = 0, r = .33) => { for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, b = (i + 1) / 14 * TAU, q = t => { const c = Math.cos(t) * (r - .1), s = Math.sin(t) * (r - .1); return tilt ? [x + c * Math.cos(tilt), y + s * Math.sin(1.3) + r, z + s * Math.cos(1.3) + c * Math.sin(tilt)] : [x + c, y, z + s]; }; k.pole(q(a), q(b), .095, .095, 0x3a3836, 7, { kind: 'rubber', bare: 1, open: 1, straight: 1 }); } };
    for (let i = 0; i < 4; i++) tire(-3.0 + (k.r() - .5) * .06, .12 + i * .19, 5.9 + (k.r() - .5) * .06); for (let i = 0; i < 2; i++) tire(-2.1, .12 + i * .19, 6.3); addRound(X - 2.7, Z + 6.05, .7, .9); for (const [x, z, c] of [[-6.6, 6.4, 0x2b7fa6], [-5.9, 6.7, 0xd23a26]]) { k.pole([x, .02, z], [x, .90, z], .29, .29, c, 16, { kind: 'steel', worn: .42, straight: 1 }); for (const h of [.3, .6]) k.pole([x, h - .015, z], [x, h + .015, z], .302, .302, c, 16, { kind: 'steel', worn: .6, open: 1, straight: 1, bare: 1 }); addRound(X + x, Z + z, .32, 1); }
    { const x = -2.27, z = -1.95, E = { kind: 'steel', worn: .27, vary: .03 }; this.BOX = { x: X + x + .75, z: Z + z }; k.box(.74, .80, 1.62, 0xf3f1ea, x, .44, z, 0, 0, 0, E); k.box(.70, .06, 1.56, 0x3a3835, x, .06, z, 0, 0, 0, { kind: 'rubber' }); k.box(.78, .09, 1.68, 0xfbf9f3, x, .89, z, 0, 0, 0, E); k.box(.03, .035, .34, GALV, x + .40, .87, z, 0, 0, 0, { kind: 'steel', worn: .2 }); for (const s of [-.6, .6]) k.box(.05, .06, .09, GALV, x - .38, .88, z + s, 0, 0, 0, { kind: 'steel', worn: .3 }); addWall(X + x, Z + z - .5, X + x, Z + z + .5, { h: .94, r: .39 });
      const a = Signs.board('ice'); a.position.set(X + x + .373, Y + .47, Z + z); a.rotation.y = Math.PI / 2; this.add(a, 120); const b = Signs.board('note'); b.position.set(X + x - .24, Y + 1.32, Z + z + .1); b.rotation.set(-.20, Math.PI / 2, .03, 'YXZ'); this.add(b, 120); }
    this.shop(k, X, Y, Z, wall, red, con); this.put(k, null, 300);
    // the sign on its tall pole
    const p = this.at(200, -8.2), g = new THREE.Group(), q = new Kit(382), y = landY(p.x, p.z); q.pole([0, -.4, 0], [0, 7.2, 0], .15, .13, 0xe9e4d6, 12, { kind: 'steel', worn: .35, straight: 1 }); q.box(2.62, 1.27, .20, 0xb02a1a, 0, 6.55, 0, 0, 0, 0, { kind: 'steel', worn: .3 }); q.box(2.1, 2.0, .16, 0xc3c2ba, 0, 4.72, 0, 0, 0, 0, { kind: 'steel', worn: .3 }); for (const s of [-1, 1]) { const a = Signs.board('gas'), b = Signs.board('price'); a.position.set(0, 6.55, s * .106); b.position.set(0, 4.72, s * .086); if (s < 0) a.rotation.y = b.rotation.y = Math.PI; g.add(a, b); } g.add(q.mesh(solidMat())); g.position.set(p.x, y, p.z); g.rotation.order = 'YXZ'; g.rotation.set(.02, p.turn + .1, -.05); this.add(g, 380); addRound(p.x, p.z, .25, 7);
  },
  /* The shop behind the pumps: you can go in. */
  shop(k0, X, Y, Z, wall, red, con) {
    const cx = -5.6, w = 2.9, d = 4.4, h = 3.0, g = new THREE.Group(), S = this.SHOP = { name: 'The Skyline', x: X + cx, z: Z, w: w - .1, d: d - .1, y: Y + .05, parts: [], group: g, roofY: h, draft: .55, door: { x: X + cx + w, z: Z + 2.6, nx: 1, nz: 0 }, light: { size: [2.76, 3.1, 4.26, 0], door: [2.8, 2.6, .84], win: [2.8, -3.1, 2.8, .8], eyes: .3 } }; g.position.set(X + cx, Y + .035, Z); const C = { kind: 'concrete', worn: .18, vary: .05 }, T = { kind: 'steel', worn: .3, vary: .06 };
    const piece = (name, nx, nz, fn) => { const k = new Kit(391 + S.parts.length), s = new THREE.Group(); k.dry = name !== 'roof'; fn(k, s); s.add(k.mesh(name === 'roof' ? solidMat() : plainMat({ snow: .4 }))); g.add(s); S.parts.push({ name, nx, nz, node: s, at: [S.x + nx * w, S.z + nz * d] }); }, block = (k, x0, x1, y0, y1, z0, z1, c = wall) => k.box(x1 - x0, y1 - y0, z1 - z0, c, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, 0, 0, 0, { ...C, sharp: 1 });
    // the glass front looks east, at the pumps. The door is in it, to the south.
    piece('front', 1, 0, (k, s) => {
      block(k, w - .16, w, 0, .62, -d, 2.0); block(k, w - .16, w, 2.35, h + .5, -d, d); block(k, w - .16, w, 0, 2.35, -d, -d + .3); block(k, w - .16, w, 0, 2.35, 3.2, d); block(k, w - .16, w, .62, 2.35, 1.84, 2.0); for (const z of [-2.1, -.2]) k.box(.09, 1.74, .07, 0xd9dcdc, w - .08, 1.48, z, 0, 0, 0, T); k.box(.14, .08, 5.9, 0xd9dcdc, w - .08, .66, -1.1, 0, 0, 0, T);
      for (const [z0, z1] of [[-4.1, -2.14], [-2.06, -.24], [-.16, 1.84]]) { const f = [[w - .08, .7, z1], [w - .08, .7, z0], [w - .08, 2.35, z0], [w - .08, 2.35, z1]]; k.face(f, 0x9aa6aa, { kind: 'glass' }); }
      const b = Signs.board('store'); b.position.set(w + .012, 2.95, 0); b.rotation.y = Math.PI / 2; s.add(b); const c = Signs.board('open'); c.position.set(w - .065, 1.75, -1.1); c.rotation.y = Math.PI / 2; s.add(c);
      k.box(.05, 2.24, 1.06, 0xd23a26, w + .47, 1.14, 3.12, 0, Math.PI / 2 - .25, 0, T); });
    piece('back', -1, 0, k => { block(k, -w, -w + .16, 0, h + .5, -d, d); }); piece('north', 0, -1, k => { block(k, -w + .16, w - .16, 0, h + .5, -d, -d + .16); }); piece('south', 0, 1, k => { block(k, -w + .16, w - .16, 0, h + .5, d - .16, d); });
    piece('roof', 0, 0, k => { k.box(w * 2 - .2, .16, d * 2 - .2, 0x9a978e, 0, h + .04, 0, 0, 0, 0, C); k.blanket([w - .1, h + .1, -d + .1], [w - .1, h + .1, d - .1], [-w + .1, h + .12, d - .1], [-w + .1, h + .12, -d + .1], .3, .02); });
    const k = new Kit(399); k.dry = true; for (let i = 0; i < 9; i++) for (let j = 0; j < 14; j++) k.box(.62, .02, .62, (i + j) % 2 ? 0xe9e2d0 : 0xc4483a, -w + .4 + i * .635, .004, -d + .42 + j * .635, 0, 0, 0, { kind: 'concrete', worn: .3, sharp: 1 });
    // shelves: mostly bare
    const shelf = (x, z, turn, L = 2.4) => { const m = new THREE.Matrix4().makeRotationY(turn), P = (a, y, b) => { const v = new V3(a, y, b).applyMatrix4(m); return [x + v.x, v.y, z + v.z]; }; for (const y of [.25, .72, 1.19, 1.62]) k.box(L, .025, .42, 0xe4e2da, ...P(0, y, 0), 0, turn, 0, T); k.box(L, 1.7, .02, 0xd2d0c7, ...P(0, .86, 0), 0, turn, 0, T); for (const a of [-1, 1]) k.box(.04, 1.75, .44, 0xc9c7be, ...P(a * L / 2, .88, 0), 0, turn, 0, T); for (let i = 0; i < 5; i++) { const y = pick([.26, .73, 1.2]) + .06, a = (k.r() - .5) * L * .85, b = (k.r() < .5 ? -1 : 1) * .12; k.pole(P(a, y - .05, b), P(a + (k.r() < .4 ? .1 : 0), y + .055, b), .036, .036, pick([0xc8402e, 0x4f8a4a, 0xe0ac3c, 0xc9ccca]), 9, { kind: 'steel', worn: .3, bare: 1 }); } addWall(S.x + P(-L / 2, 0, 0)[0], S.z + P(-L / 2, 0, 0)[2], S.x + P(L / 2, 0, 0)[0], S.z + P(L / 2, 0, 0)[2], { h: 1.6, r: .2, small: true }); };
    shelf(-.2, -2.6, 0); shelf(-.3, -.7, 0); k.box(.66, .98, 2.3, 0xa8804f, -1.9, .49, 2.55, 0, 0, 0, { kind: 'plank' }); k.box(.78, .05, 2.45, 0xe9e2d0, -1.9, 1.0, 2.55, 0, 0, 0, { kind: 'plain' }); k.box(.38, .32, .44, 0x3f3b37, -1.9, 1.18, 1.95, 0, .2, 0, T); k.box(.34, .06, .36, 0x4a4f55, -1.62, 1.05, 1.98, 0, .2, 0, T); addWall(S.x - 1.9, S.z + 1.5, S.x - 1.9, S.z + 3.6, { h: 1, r: .32 });
    for (let i = 0; i < 26; i++) { const x = (k.r() - .5) * w * 1.7, z = (k.r() - .5) * d * 1.7, s = .05 + k.r() * .13; k.box(s, .01 + k.r() * .03, s * 1.5, pick([0xf4efe0, 0xf4efe0, 0xe0b04a, 0xd98a3a]), x, .03, z, k.r() * .3, k.r() * 6, 0, { kind: 'canvas', sharp: 1 }); }
    g.add(k.mesh(plainMat({ twoSided: 1 }))); this.group.add(g); const wl = (a, b, c, e) => addWall(S.x + a, S.z + b, S.x + c, S.z + e, { h: 3 }); wl(-w, -d, w, -d); wl(-w, -d, -w, d); wl(-w, d, w, d); wl(w, -d, w, 2.0); wl(w, 3.2, w, d); addFloor(S.x, S.z, w, d, 0, Y + .05); Build.rooms.push(S);
  },

  /* ---- the men who hold the bridge ---- */
  /* A wall made of whatever was lying around: roof sheets, car hoods, doors, pallets, plywood. P: corners, each [x, z]. */
  junk(k, P, o = {}) {
    const r = k.r, PAINT = [0x3b8fa0, 0xc8402e, 0xf0e8d2, 0x4f8a5a, 0xb4bcc0, 0xe0a02c], some = L => L[Math.floor(r() * L.length)], log = { kind: 'log', vary: .2 }, tin = { kind: 'steel', worn: .3 + r() * .3 }; let last = -1;
    for (let c = 0; c < P.length - 1; c++) {
      const [ax, az] = P[c], [bx, bz] = P[c + 1], L = far(ax, az, bx, bz), n = Math.max(1, Math.round(L / 1.2)), t = Math.atan2(az - bz, bx - ax), w = L / n, spot = u => { const x = lerp(ax, bx, u), z = lerp(az, bz, u); return [x, groundY(x, z), z]; };
      for (let i = 0; i <= n; i++) {
        const [x, y, z] = spot(i / n), h = (o.h || 1.7) + r() * .4; k.at(x, y, z, t); k.box(.09, h + .3, .09, 0x6b5a48, 0, h / 2 - .15, -.08, (r() - .5) * .05, 0, (r() - .5) * .07, log); if (i === n) break;
        const [mx, my, mz] = spot((i + .5) / n), lean = (r() - .5) * .09, tilt = (r() - .5) * .08; let kind; do kind = Math.floor(r() * 5); while (kind === last); last = kind; k.at(mx, my, mz, t);
        if (kind === 0) { const m = 10, h1 = 1.45 + r() * .35, col = r() < .6 ? GALV : 0xb8bfc2; for (let j = 0; j < m; j++) k.box(w * 1.08 / m + .02, h1, .01, col, (j - (m - 1) / 2) * w * 1.08 / m, h1 / 2 + .02 + (j - m / 2) * tilt * .11, (j % 2) * .02, lean, (j % 2 ? 1 : -1) * .42, tilt, { kind: 'steel', worn: .42, sharp: 1 }); }
        else if (kind === 1) { for (const [y0, q] of [[.04, 1], [1.16, .6]]) { const T = tilt * (y0 ? 2.4 : 1); for (const x1 of [-.46, 0, .46]) k.box(.08, 1.04 * q, .09, 0x7a664c, x1 * w, y0 + .52 * q, -.02, lean, 0, T, { kind: 'plank', vary: .2 }); for (let j = 0; j < Math.round(7 * q); j++) if (r() > .1) k.box(w * 1.0, .10, .02, 0x9a8466, 0, y0 + .07 + j * .155, .04, lean, 0, T + (r() - .5) * .02, { kind: 'plank', vary: .3 }); } }
        else if (kind === 2) { const col = some(PAINT), E = { kind: 'paint', worn: .42 }; k.box(w * 1.06, .78, .03, col, 0, .48, 0, lean, 0, tilt, E); k.box(w * 1.02, .34, .03, col, 0, 1.02, -.045, lean - .27, 0, tilt, E); for (const s of [-1, 1]) k.box(.05, .8, .05, col, s * w * .46, .48, .02, lean, 0, tilt, E); k.box(w * .9, .42, .02, 0x9da19f, r() * .1, 1.42, .01, lean, 0, -tilt * 1.6, { kind: 'steel', worn: .4 }); }
        else if (kind === 3) { const col = some(PAINT), E = { kind: 'paint', worn: .38 }, y0 = .12 + r() * .1; k.box(w * .98, .66, .09, col, 0, y0 + .33, 0, lean, 0, tilt, E); k.box(w * .94, .05, .10, 0x3a3734, 0, y0 + .30, .012, lean, 0, tilt, { kind: 'rubber' }); k.box(.14, .03, .05, 0xb5b8b8, w * .32, y0 + .54, .06, 0, 0, tilt, { kind: 'metal' }); for (const [p, q] of [[[-.46, .66], [-.30, 1.10]], [[-.30, 1.10], [.36, 1.12]], [[.36, 1.12], [.47, .66]]]) k.pole([p[0] * w, y0 + p[1], 0], [q[0] * w, y0 + q[1], -.03], .026, .026, col, 6, { ...E, bare: 1 }); k.box(w * 1.0, .16, .03, 0x8a7a62, 0, y0 + 1.36, -.01, 0, 0, tilt * 2 + .03, { kind: 'plank', vary: .2 }); }
        else { const m = 6; for (let j = 0; j < m; j++) { const h1 = 1.35 + r() * .55; k.box(w / m * .97, h1, .025, 0x93806a, (j - (m - 1) / 2) * w / m, h1 / 2 + .02, (r() - .5) * .02, lean, 0, (r() - .5) * .03, { kind: 'plank', vary: .3 }); } for (const y1 of [.45, 1.15]) k.box(w * 1.02, .09, .03, 0x7a664c, 0, y1, -.035, lean, 0, 0, { kind: 'plank' }); }
        const [x2, y2, z2] = spot((i + 1) / n); k.at(); for (const h2 of [1.42, 1.72]) k.pole([x, y + h2 + (r() - .5) * .06, z], [x2, y2 + h2 + (r() - .5) * .06, z2], .007, .007, 0x5a4c40, 4, { ...tin, bare: 1 });
      }
      addWall(ax, az, bx, bz, { h: 1.6, r: .16 });
    } k.at();
  },
  toll() {
    const Z = 24, k = new Kit(401), p = this.at(Z, 0), Y = (x, z) => groundY(x, z), bag = (x, y, z, t) => k.lump(.27, pick([0xd3c194, 0xc7b485, 0xdccba0]), x, y, z, { kind: 'canvas', flat: .55, rough: .10, detail: 2 }), con = { kind: 'concrete', worn: .4, vary: .06 };
    const barrier = (z, q, turn) => { const a = this.at(z, q), t = a.turn + turn, y = Y(a.x, a.z); k.at(a.x, y, a.z, t); k.box(3.0, .28, .62, CONC, 0, .13, 0, 0, 0, 0, con); k.box(3.0, .30, .40, CONC, 0, .38, 0, 0, 0, 0, con); k.box(3.0, .36, .22, CONC, 0, .68, 0, 0, 0, 0, con); k.at(); addWall(a.x - Math.cos(t) * 1.4, a.z + Math.sin(t) * 1.4, a.x + Math.cos(t) * 1.4, a.z - Math.sin(t) * 1.4, { h: .9, r: .3 }); };
    barrier(27, -3.3, .1); barrier(22.5, 3.2, -.06); barrier(31.5, 2.6, .2); for (const [z, q, c] of [[25.6, 1.6, 0xd23a26], [25.2, -1.4, 0x2b7fa6], [20.6, -4.0, 0xe0a02c]]) { const a = this.at(z, q), y = Y(a.x, a.z); k.pole([a.x, y, a.z], [a.x, y + .9, a.z], .29, .29, c, 16, { kind: 'steel', worn: .45, straight: 1 }); for (const h of [.3, .6]) k.pole([a.x, y + h - .015, a.z], [a.x, y + h + .015, a.z], .302, .302, c, 16, { kind: 'steel', worn: .6, open: 1, straight: 1, bare: 1 }); addRound(a.x, a.z, .32, 1); }
    // the pole they lower across the road, and a nest of sand bags
    const g0 = this.at(24.4, -4.4), g1 = this.at(24.4, 4.6); k.pole([g0.x, Y(g0.x, g0.z), g0.z], [g0.x, Y(g0.x, g0.z) + 1.15, g0.z], .09, .09, STEEL, 10, { kind: 'steel', worn: .4 }); k.pole([g1.x, Y(g1.x, g1.z), g1.z], [g1.x, Y(g1.x, g1.z) + 1.1, g1.z], .09, .09, STEEL, 10, { kind: 'steel', worn: .4 }); { const L = far(g0.x, g0.z, g1.x, g1.z), y0 = Y(g0.x, g0.z), b = new Kit(402), hinge = new THREE.Group(), arm = this.bar = b.group = new THREE.Group(); for (let i = 0; i < 9; i++) b.pole([L * i / 9, 0, 0], [L * (i + 1) / 9, 0, 0], .055, .055, i % 2 ? 0xf7f4ea : 0xd62d20, 9, { kind: 'steel', worn: .2, straight: 1, open: 1, bare: i ? 1 : 0 }); b.pole([-1.05, 0, 0], [0, 0, 0], .05, .05, STEEL, 9, { kind: 'steel', worn: .5, straight: 1, bare: 1 }); b.pole([-.86, -.46, 0], [-.86, -.14, 0], .15, .17, 0x8c8f8c, 14, { kind: 'steel', worn: .35, straight: 1, bare: 1 }); b.pole([-.86, -.14, .15], [-.86, .03, 0], .006, .006, STEEL, 4, { kind: 'steel', bare: 1 }); b.pole([-.86, -.14, -.15], [-.86, .03, 0], .006, .006, STEEL, 4, { kind: 'steel', bare: 1 }); arm.add(b.mesh(solidMat())); hinge.add(arm); hinge.position.set(g0.x, y0 + 1.08, g0.z); hinge.rotation.y = Math.atan2(g0.z - g1.z, g1.x - g0.x); this.barLow = Math.atan2(Y(g1.x, g1.z) - y0, L); arm.rotation.z = this.barLow; this.add(hinge, 260); }
    this.gate = addWall(g0.x, g0.z, g1.x, g1.z, { h: 1.1, r: .1, small: true }); this.GATE = { x: (g0.x + g1.x) / 2, z: (g0.z + g1.z) / 2, y: Y((g0.x + g1.x) / 2, (g0.z + g1.z) / 2) };
    for (let j = 0; j < 4; j++) for (let i = 0; i < 9 - j; i++) { const a = this.at(18.2 + (i + j * .5) * .02, 2.0 + (i + j * .5) * .44), y = Y(a.x, a.z); bag(a.x, y + .13 + j * .21, a.z + Math.sin((i + j * .5) / 9 * Math.PI) * .7); } const n0 = this.at(18.8, 2.0), n1 = this.at(18.8, 5.0); addWall(n0.x, n0.z, n1.x, n1.z, { h: 1, r: .4 });
    // their lunch, and the rules, taped to a barrier for the ones who forget
    const l = this.at(17.3, 2.5), ly = Y(l.x, l.z); this.COOLER = { x: l.x, z: l.z }; k.at(l.x, ly, l.z, -.35); k.box(.56, .30, .34, 0xd62d20, 0, .155, 0, 0, 0, 0, { kind: 'plain' }); k.box(.575, .035, .355, 0xfbf8ef, 0, .288, 0, 0, 0, 0, { kind: 'plain' }); k.box(.58, .07, .36, 0xfbf8ef, 0, .345, 0, 0, 0, 0, { kind: 'plain' }); k.box(.44, .02, .24, 0xefebdf, 0, .388, 0, 0, 0, 0, { kind: 'plain' }); k.box(.05, .06, .03, 0xd9dcdc, 0, .30, .185, 0, 0, 0, { kind: 'plain' }); for (const e of [-1, 1]) { k.box(.03, .05, .10, 0xfbf8ef, e * .29, .22, 0, 0, 0, 0, { kind: 'plain' }); k.pole([e * .305, .21, -.10], [e * .33, .13, -.10], .008, .008, 0xd9dcdc, 6, { kind: 'plain' }); k.pole([e * .305, .21, .10], [e * .33, .13, .10], .008, .008, 0xd9dcdc, 6, { kind: 'plain' }); k.pole([e * .33, .13, -.105], [e * .33, .13, .105], .013, .013, 0xfbf8ef, 7, { kind: 'plain' }); } k.at(); addRound(l.x, l.z, .24, .4);
    const rl = this.at(22.5, 3.2), rt = rl.turn - .06, ry = Y(rl.x, rl.z), paper = Signs.board('rules'); paper.position.set(rl.x - Math.sin(rt) * .122 + Math.cos(rt) * .5, ry + .67, rl.z - Math.cos(rt) * .122 - Math.sin(rt) * .5); paper.rotation.set(0, Math.PI + rt, .05, 'YXZ'); this.add(paper, 60); this.RULES = { x: paper.position.x, z: paper.position.z - .3 };
    // a chair under an umbrella, for whoever has the watch
    const c = this.at(16.4, 3.4), y = Y(c.x, c.z); k.at(c.x, y, c.z, .2); for (const s of [-1, 1]) { k.pole([s * .26, 0, .2], [s * .26, .42, -.2], .014, .014, GALV, 6, { kind: 'steel', worn: .2, bare: 1 }); k.pole([s * .26, 0, -.24], [s * .26, .86, -.34], .014, .014, GALV, 6, { kind: 'steel', worn: .2, bare: 1 }); k.pole([s * .26, .42, .2], [s * .26, .42, -.28], .014, .014, GALV, 6, { kind: 'steel', worn: .2, bare: 1 }); k.pole([s * .26, 0, -.2], [s * .26, .42, .2], .014, .014, GALV, 6, { kind: 'steel', worn: .2, bare: 1 }); } k.box(.5, .02, .46, 0x3f86c4, 0, .41, -.03, 0, 0, 0, { kind: 'canvas' }); k.box(.5, .42, .02, 0x3f86c4, 0, .66, -.31, -.24, 0, 0, { kind: 'canvas' }); k.at(); this.put(k, null, 260);
    const u = new Kit(403), up = this.at(16.2, 4.1), uy = Y(up.x, up.z); u.at(up.x, uy, up.z); u.pole([0, 0, 0], [.12, 2.35, 0], .02, .02, STEEL, 7, { kind: 'steel', worn: .4, bare: 1 }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, b = (i + 1) / 8 * TAU; u.face([[.12, 2.42, 0], [.12 + Math.cos(b) * 1.15, 2.05, Math.sin(b) * 1.15], [.12 + Math.cos(a) * 1.15, 2.05, Math.sin(a) * 1.15]], i % 2 ? 0xfbf4e0 : 0xd8402c, { kind: 'canvas' }); } this.put(u, thinMat(), 200);
    // both sides are walled off with junk, so the pole is the only way through. The dog fits under it
    { const j = new Kit(405), W = q => [this.at(q > 0 ? 24.5 : 24.3, q * .9), this.at(23.9, q * 1.10), this.at(18.2, q * 1.09), { x: this.span.x + Math.sign(q) * 5, z: this.span.z + this.span.L - .3 }].map(p => [p.x, p.z]); this.junk(j, W(-5.45)); this.junk(j, W(5.45)); this.put(j, null, 260); }
    this.sign('pay', 19.3, { toward: -1, q: 4.25, lift: .55, lean: -.04, legs: [-.55, .55], back: -.05 });
    this.sign('stop', 29.5, { q: 6.1, lift: 1.7, lean: .05 }); const t = this.at(33.5, 0), s = this.sign('toll', 33.5, { q: 6.4, lift: 1.05, lean: -.03, legs: [-.95, .95] }); this.TOLL = { x: p.x, z: p.z }; this.map.push(['toll', p.x, p.z]); return s && t;
  },
};
