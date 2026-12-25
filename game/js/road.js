'use strict';
/* The dead highway and everything people left along it: the bridge over the gorge, the choked tunnel, the rock slide,
   the power line, poles and signs, the gas station, and the cars that never got any further. */

const STEEL = 0x8d8a84, GALV = 0x9da19f, CONC = 0xa39d91, TAR = 0x4b4238;
const deckMat = () => MATS.deck || (MATS.deck = paint(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), {
  key: 'deck', uniforms: { uRoad: { value: roadPic } }, fHead: `${GLSL_GROUND}${GLSL_ROAD}`, fNormal: `{
    vec2 p = vGround.xz; float away = length(vViewPosition), close = 1.-smoothstep(20.,90.,away), side, bump; vec4 rd = roadAt(p.y); side = (p.x-rd.x)*rd.y; vec3 c = roadColor(p, side, rd.z, close, bump);
    float edge = smoothstep(4.0, 4.7, abs(side)); c = mix(c, uDirt*.5*(.7+.5*softNoise(p*5.)), edge*.7); normal = normalize(normal + vec3(dFdx(bump), dFdy(bump), 0.)*-.10*close);
    float lie = smoothstep(1.-uSnow*2., 1.14-uSnow*2., softNoise(p*.21)*.55+softNoise(p*.9+5.)*.30+softNoise(p*3.1)*.15); lie *= 1.-smoothstep(.50,.66, softNoise(vec2(p.x*.55, p.y*.16)+4.)*.62+softNoise(p*1.9)*.38)*mix(.95,.72,smoothstep(.6,1.,uSnow)); diffuseColor.rgb = mix(c, uSnowTint, lie); }` }));

const Road = {
  things: [], wrecks: [], map: [], line: null, spots: {},

  /* A place by the road: z is how far along, q how far to the east of the middle line. */
  at(z, q = 0) { const t = roadTurn(z); return { x: roadX(z) + Math.cos(t) * q, z: z - Math.sin(t) * q, turn: t }; },
  add(node, reach = 260) { this.group.add(node); const b = new THREE.Box3().setFromObject(node), c = b.getCenter(new V3()); this.things.push({ node, x: c.x, z: c.z, reach: reach + b.getSize(new V3()).length() / 2 }); return node; },
  put(k, mat, reach) { return this.add(k.mesh(mat || solidMat()), reach); },

  build(scene) {
    this.group = new THREE.Group(); scene.add(this.group); this.line = Array.from({ length: 170 }, (_, i) => { const z = 345 - i * 4; return [roadX(z), z]; });
    this.bridge(); this.tunnel(); this.slide(); this.towers(); this.poles(); this.rails(); this.boards(); this.station(); this.cars(); this.toll();
  },
  /* Things that are far away are not drawn. */
  tick: 0, last: new V3(),
  update(dt) { this.tick -= dt; const c = G.camera.position; if (this.tick > 0 && this.last.distanceToSquared(c) < 150) return; this.tick = .4; this.last.copy(c); for (const t of this.things) t.node.visible = far(c.x, c.z, t.x, t.z) < t.reach; },

  /* ---- the concrete bridge ---- */
  bridge() {
    const X = roadX(riverZ(122)), Zc = riverZ(122), top = bankY(122) + .55, L = 27, k = new Kit(301), B = this.span = { x: X, z: Zc, y: top, L, half: 4.75, hole: [Zc - 7.5, Zc + 2.5, .7] }; k.at(X, top, Zc);
    const edge = z => { const w = z + Zc; if (w < B.hole[0] || w > B.hole[1]) return 5.2; const t = part(B.hole[0], B.hole[1], w), bite = smooth(0, .22, t) * (1 - smooth(.74, 1, t)); return lerp(5.2, 1.0 + noise(z * 1.7, 3) * .7, bite); }, con = { kind: 'concrete', worn: .2, vary: .06 }, moss = { kind: 'concrete', worn: .5, vary: .1 };
    const pos = [], n = 72; for (let i = 0; i < n; i++) { const z0 = lerp(-L, L, i / n), z1 = lerp(-L, L, (i + 1) / n), e0 = edge(z0), e1 = edge(z1), e = Math.max(.6, (e0 + e1) / 2 - .06); k.box(e + 5.2, .42, z1 - z0 + .01, CONC, (e - 5.2) / 2, -.23, (z0 + z1) / 2, 0, 0, 0, { ...con, sharp: e0 > 5 }); pos.push(-4.75, 0, z0, -4.75, 0, z1, Math.min(4.75, e1), 0, z1, -4.75, 0, z0, Math.min(4.75, e1), 0, z1, Math.min(4.75, e0), 0, z0); if (e < 4.9) for (let j = 0; j < 2; j++) { const y = -.12 - .2 * j, zz = lerp(z0, z1, k.r()); k.pole([e - .1, y, zz], [e + .25 + k.r() * .9, y - k.r() * .5, zz + (k.r() - .5) * .3], .012, .012, 0x6b5a4c, 4, { kind: 'rust', worn: .9 }); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos.map((v, i) => v + [X, top + .015, Zc][i % 3]), 3)); g.computeVertexNormals(); const deck = new THREE.Mesh(g, deckMat()); deck.receiveShadow = true; this.add(deck, 400);
    // two arches with posts standing on them
    const rise = z => -1.15 - 9.6 * Math.pow(Math.abs(z) / 13.4, 2.1);
    for (const s of [-1, 1]) { const m = 18; for (let i = 0; i < m; i++) { const a = lerp(-13.4, 13.4, i / m), b = lerp(-13.4, 13.4, (i + 1) / m), ya = rise(a), yb = rise(b), l = Math.hypot(b - a, yb - ya), th = lerp(.75, 1.25, Math.abs((a + b) / 2) / 13.4); k.box(1.0, th, l + .16, CONC, s * 3.3, (ya + yb) / 2, (a + b) / 2, Math.atan2(-(yb - ya), b - a), 0, 0, moss); }
      for (const z of [-11.6, -9.1, -6.6, -4.1, 4.1, 6.6, 9.1, 11.6]) { const y = rise(z); k.box(.55, -.44 - y, .55, CONC, s * 3.3, (y - .44) / 2, z, 0, 0, 0, moss); } k.box(.7, .5, L * 2, CONC, s * 3.3, -.66, 0, 0, 0, 0, con); }
    for (const z of [-11.6, -6.6, -1.5, 4.1, 9.1]) { k.box(6.4, .45, .4, CONC, 0, -.66, z, 0, 0, 0, con); } for (const s of [-1, 1]) { k.box(10.6, 7, 3, CONC, 0, -3.95, s * 15.4, 0, 0, 0, moss); k.box(1.6, 5, 2.4, CONC, 3.3, -10.6, s * 13.9, s * .5, 0, 0, moss); k.box(1.6, 5, 2.4, CONC, -3.3, -10.6, s * 13.9, s * .5, 0, 0, moss); }
    // the railing, with pieces gone
    const gone = [[1, 8.2], [1, 5.6], [1, 3], [1, .4], [1, -2.2], [1, -4.8], [-1, 13.4], [1, -20.4]].map(([s, z]) => s + ':' + z.toFixed(1));
    for (const s of [-1, 1]) for (let z = -26; z <= 26.1; z += 2.6) {
      const w = z + Zc, inHole = s > 0 && w > B.hole[0] - .3 && w < B.hole[1] + .3; if (!inHole) k.box(.34, 1.04, .34, CONC, s * 5.0, .50, z, 0, 0, (k.r() - .5) * .03, con); if (z > 25.9) continue; const m = z + 1.3, wm = m + Zc; if (s > 0 && wm > B.hole[0] - 1.4 && wm < B.hole[1] + 1.4) continue;
      if (k.r() < .08 && Math.abs(z) < 24) { for (const y of [.42, .86]) k.pole([s * 5, y, z], [s * (5 + k.r() * .5), y - .3 * k.r(), z + .8 + k.r()], .012, .012, 0x6b5a4c, 4, { kind: 'rust', worn: .9 }); continue; }
      k.box(.20, .20, 2.4, CONC, s * 5.0, .88, m, 0, 0, 0, con); k.box(.16, .22, 2.4, CONC, s * 5.0, .40, m, 0, 0, 0, con); for (let j = 0; j < 5; j++) k.box(.12, .32, .14, CONC, s * 5.0, .64, z + .45 + j * .43, 0, 0, 0, con);
    }
    for (const s of [-1, 1]) k.box(.44, .20, L * 2, CONC, s * 4.95, .06, 0, 0, 0, 0, { ...con, sharp: 1 }) && 0; this.put(k, null, 420);
    // ground under the feet, and nothing to fall through: the broken lane has an edge you can not step over
    const [h0, h1, hx] = B.hole; B.floors = [addFloor(X, (h1 + Zc + L) / 2, 4.95, (Zc + L - h1) / 2, 0, top), addFloor(X, (Zc - L + h0) / 2, 4.95, (h0 - Zc + L) / 2, 0, top), addFloor(X + (hx - 4.95) / 2, (h0 + h1) / 2, (4.95 + hx) / 2, (h1 - h0) / 2 + .02, 0, top)];
    addWall(X - 4.9, Zc - L, X - 4.9, Zc + L, { h: 1 }); addWall(X + 4.9, Zc - L, X + 4.9, h0, { h: 1 }); addWall(X + 4.9, h1, X + 4.9, Zc + L, { h: 1 }); addWall(X + 4.9, h0, X + hx, h0 + 1.6, { h: .3 }); addWall(X + hx, h0 + 1.6, X + hx, h1 - 1.6, { h: .3 }); addWall(X + hx, h1 - 1.6, X + 4.9, h1, { h: .3 });
  },

  /* ---- the tunnel in the south. The roof came down on the ones who tried it last. ---- */
  tunnel() {
    const Z = ROAD.south - 1.2, X = roadX(Z), Y = roadY(Z), t = roadTurn(Z), k = new Kit(311), con = { kind: 'concrete', worn: .5, vary: .05 }, dark = { kind: 'plain', sharp: 1 }; k.at(X, Y, Z, t);
    const R = 5.5, H = 2.2, top = 9.2, W = 11, N = 22, rim = a => [Math.cos(a) * R, H + Math.sin(a) * R * .82];
    // the face of the tunnel, cut around the opening
    for (let i = 0; i < N; i++) { const a0 = i / N * Math.PI, a1 = (i + 1) / N * Math.PI, p = rim(a0), q = rim(a1), P = [p[0], p[1], 0], Q = [q[0], q[1], 0], up = v => [v[0], top + 1.1 * (1 - Math.abs(v[0]) / W), 0]; k.face([Q, P, up(P), up(Q)], CONC, con); k.face([P, Q, [Q[0], Q[1], 5], [P[0], P[1], 5]], 0x6d675d, con); const m = (a0 + a1) / 2, c = rim(m); k.box(.85, .62, .5, 0x8b8579, c[0] * 1.06, H + (c[1] - H) * 1.07, -.12, 0, 0, m, con); }
    for (const s of [-1, 1]) { k.face(s > 0 ? [[R, 0, 0], [W, -1, 0], [W, top, 0], [R, top + .55, 0]] : [[-W, -1, 0], [-R, 0, 0], [-R, top + .55, 0], [-W, top, 0]], CONC, con); k.face(s > 0 ? [[R, 0, 5], [R, 0, 0], [R, H, 0], [R, H, 5]] : [[-R, 0, 0], [-R, 0, 5], [-R, H, 5], [-R, H, 0]], 0x6d675d, con); k.box(1.5, top + .6, 1.4, CONC, s * W, top / 2 - .4, .1, 0, 0, 0, con); k.box(.7, 1.5, 6.5, CONC, s * (W + .3), 4.6, -2.7, .72, 0, 0, con); }
    k.box(W * 2 + 1.8, .55, 1.0, CONC, 0, top + .35, 0, 0, 0, 0, con); k.face([[-R, 0, 4.9], [R, 0, 4.9], [R, 8, 4.9], [-R, 8, 4.9]].reverse(), 0x0b0a09, dark);
    // rock and dirt that came down inside
    for (let i = 0; i < 46; i++) { const a = k.r() * TAU, q = Math.sqrt(k.r()), x = Math.cos(a) * q * 5.2, z = 4.4 - k.r() * 5.6, y = Math.max(0, (z + 1.6) * .82 - Math.abs(x) * .12) * (.45 + k.r() * .5); k.lump(.35 + k.r() * k.r() * 1.5, k.r() < .5 ? 0x8a8174 : 0x726a5f, x, y, z, { kind: 'stone', rough: .42, flat: .8 }); }
    const m = this.put(k, thinMat(), 420), s = Signs.board('tunnel'), f = new THREE.Group(); s.rotation.y = Math.PI; s.position.set(0, 7.55, -.04); f.position.set(X, Y, Z); f.rotation.y = t; f.add(s); this.add(f, 300);
    const e = (a, b) => [X + Math.cos(t) * a + Math.sin(t) * b, Z - Math.sin(t) * a + Math.cos(t) * b]; const L1 = e(-W, .4), L2 = e(-3, -.6), L3 = e(3, -.6), L4 = e(W, .4); addWall(...L1, ...L2, { h: 6, r: .6 }); addWall(...L2, ...L3, { h: 4, r: .6 }); addWall(...L3, ...L4, { h: 6, r: .6 });
  },

  /* ---- the rock slide in the north ---- */
  slide() {
    const k = new Kit(321), Z = ROAD.north; for (let i = 0; i < 120; i++) { const z = Z - 2 + (k.r() - .62) * 26, q = (k.r() - .5) * 30, p = this.at(clamp(z, -372, 0), q), big = .4 + Math.pow(k.r(), 3) * 3.1, y = landY(p.x, p.z); if (z > Z + 3 && big > 1.1) continue; k.lump(big, k.r() < .5 ? 0x8a857b : 0x746d63, p.x, y + big * .22, p.z, { kind: 'stone', rough: .46, flat: .72 + k.r() * .3 }); if (big > .9) addRound(p.x, p.z, big * .82, big); } this.put(k, null, 420);
  },

  /* ---- the power line he worked on for nineteen years ---- */
  towers() {
    const k = new Kit(331), H = 27, half = y => (y < 17 ? lerp(2.7, .85, y / 17) : lerp(.85, .5, (y - 17) / 10)), S = { kind: 'rust', worn: .22, vary: .12, bare: 1, straight: 1, open: 1 }, bar = (a, b, r) => k.pole(a, b, r, r, GALV, 4, S), lv = [0, 4.4, 8, 11.2, 13.9, 16.2, 18.2, 20.1, 22, 23.9, 25.6, 27];
    for (let i = 0; i < lv.length - 1; i++) { const a = lv[i], b = lv[i + 1], p = half(a), q = half(b); for (const [x, z] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) bar([x * p, a, z * p], [x * q, b, z * q], .075); for (let f = 0; f < 4; f++) { const T = (u, h, y) => (f === 0 ? [u * h, y, h] : f === 1 ? [h, y, -u * h] : f === 2 ? [-u * h, y, -h] : [-h, y, u * h]); bar(T(-1, p, a), T(1, q, b), .028); bar(T(1, p, a), T(-1, q, b), .028); bar(T(-1, q, b), T(1, q, b), .028); } }
    const ARMS = this.ARMS = [[18.6, 5.4], [22.3, 6.6], [25.7, 4.8]]; for (const [y, w] of ARMS) for (const s of [-1, 1]) { const h = half(y), tip = [s * w, y + .15, 0]; for (const z of [-h, h]) { bar([s * h, y, z], tip, .04); bar([s * h, y + 1.5, z], tip, .032); } for (const t of [.3, .6]) { const x = lerp(h, w, t) * s, dz = h * (1 - t); bar([x, y + .15 * t, -dz], [x, y + 1.5 * (1 - t) + .15 * t, 0], .024); bar([x, y + .15 * t, dz], [x, y + 1.5 * (1 - t) + .15 * t, 0], .024); bar([x, y + .15 * t, -dz], [x, y + .15 * t, dz], .024); } for (let i = 0; i < 9; i++) k.pole([s * w, y - .15 - i * .17, 0], [s * w, y - .25 - i * .17, 0], .125, .05, 0x5d7468, 8, { kind: 'glass', open: 1, straight: 1, bare: 1 }); bar([s * w, y + .1, 0], [s * w, y - 1.75, 0], .02); }
    for (const [x, z] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) k.box(.95, 1.4, .95, CONC, x * 2.7, -.35, z * 2.7, 0, 0, 0, { kind: 'concrete', worn: .5 }); k.box(.62, .5, .02, 0xd8b23a, 0, 3.1, half(3.1) + .05, 0, 0, 0, { kind: 'rust', worn: .2 });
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
      const o = { kind: 'log', vary: .1, bare: 1 }, H = 9.6; k.pole([p.x, p.y - .6, p.z], top(p, 0, H), .17, .115, 0x6d5c4a, 10, o); const arm = (h, w) => { const a = top(p, -w, h), b = top(p, w, h); k.pole(a, b, .065, .065, 0x75634f, 6, { kind: 'log', bare: 1 }); k.pole(top(p, -w * .55, h), top(p, 0, h - .7), .018, .018, STEEL, 4, { kind: 'rust', worn: .6, bare: 1 }); k.pole(top(p, w * .55, h), top(p, 0, h - .7), .018, .018, STEEL, 4, { kind: 'rust', worn: .6, bare: 1 }); }; arm(9.0, 1.25); if (i % 3 === 1) arm(8.1, 1.0);
      for (const u of [-1.12, -.42, 1.12]) k.pole(top(p, u, 9.06), top(p, u, 9.24), .05, .03, 0x4f6d62, 8, { kind: 'glass', bare: 1 }); if (p.can) { k.pole(top(p, .36, 7.1), top(p, .36, 8.0), .24, .24, GALV, 14, { kind: 'rust', worn: .45, bare: 1 }); k.pole(top(p, .36, 8.0), top(p, .36, 8.12), .25, .10, GALV, 14, { kind: 'rust', worn: .5, bare: 1 }); } if (!p.down) addRound(p.x, p.z, .22, 8);
      const q = P[i + 1]; if (q && Math.abs(q.z - p.z) < 60) for (const u of [-1.12, -.42, 1.12]) { const A = top(p, u, 9.2), B = top(q, u, 9.2); if (r() < .14) { const f = pick([0, 1]) ? [A, B] : [B, A], L = 9 + r() * 7; let a = f[0]; for (let j = 1; j <= 12; j++) { const t = j / 12, x = lerp(f[0][0], f[1][0], t * L / 40) + Math.sin(t * 6) * .8, z = lerp(f[0][2], f[1][2], t * L / 40) + Math.cos(t * 5) * .6, g = landY(x, z) + .04, b = [x, Math.max(g, f[0][1] - (f[0][1] - g) * Math.min(1, t * 1.6)), z]; k.pole(a, b, .012, .012, 0x1c1b1a, 4, wire); a = b; } continue; } let a = A; const sag = .9 + r() * 1.0; for (let j = 1; j <= 14; j++) { const t = j / 14, b = [lerp(A[0], B[0], t), Math.max(landY(lerp(A[0], B[0], t), lerp(A[2], B[2], t)) + .05, lerp(A[1], B[1], t) - sag * 4 * t * (1 - t)), lerp(A[2], B[2], t)]; k.pole(a, b, .012, .012, 0x1c1b1a, 4, wire); a = b; } }
      if (++n % 4 === 0 || i === P.length - 1) { this.put(k, plainMat({ snow: .8, thin: 1 }), 420); k = new Kit(342 + i); }
    });
  },

  /* ---- guard rails: [from z, to z, side] ---- */
  RAILS: [[56, 20, 1], [56, 20, -1], [-42, -88, 1], [-46, -84, -1], [-140, -196, 1], [176, 156, 1], [128, 84, 1], [330, 300, 1]],
  rails() {
    const r = makeRandom(351); for (const [a, b, s] of this.RAILS) { const k = new Kit(352 + Math.round(a)), n = Math.round(Math.abs(a - b) / 2.6), P = []; for (let i = 0; i <= n; i++) { const p = this.at(lerp(a, b, i / n), s * 5.55), hit = r() < .08 ? .3 + r() * .5 : 0; P.push([p.x + hit * s * .8, landY(p.x, p.z), p.z, hit]); }
      const M = { kind: 'rust', worn: .34, vary: .1 }; P.forEach(([x, y, z, hit], i) => { k.box(.13, 1.0, .16, 0x6b5a48, x + s * .13, y + .32, z, 0, 0, -s * hit * .5, { kind: 'log', vary: .2 }); const q = P[i + 1]; if (!q || r() < .05) return; const h0 = y + .60 - hit * .25, h1 = q[1] + .60 - q[3] * .25; for (const [dy, th] of [[.085, .055], [-.085, .055]]) k.pole([x, h0 + dy, z], [q[0], h1 + dy, q[2]], th, th, GALV, 6, { ...M, straight: 1, open: 1, bare: dy < 0 ? 1 : 0 }); k.pole([x + s * .03, h0, z], [q[0] + s * .03, h1, q[2]], .05, .05, GALV, 4, { ...M, straight: 1, open: 1, bare: 1 }); });
      this.put(k, null, 200); for (let i = 0; i < n; i += 3) { const p = P[i], q = P[Math.min(n, i + 3)]; addWall(p[0], p[2], q[0], q[2], { small: true, h: .75, r: .12 }); } }
  },

  /* ---- signs. toward: which way the driver was going who should read it: 1 = north, -1 = south. ---- */
  sign(name, z, o = {}) {
    const s = Signs.ALL[name], way = o.toward || 1, p = this.at(z, (o.q || 7.6) * way), g = new THREE.Group(), k = new Kit(361 + Math.round(z)), w = s.w * (o.scale || 1), h = s.h * (o.scale || 1), lift = o.lift || 1.9, y = landY(p.x, p.z), post = { kind: 'rust', worn: .3, bare: 1, straight: 1 };
    const legs = o.legs || (w > 1.6 ? [-w * .36, w * .36] : [0]); for (const x of legs) k.box(.07, lift + h + .3, .06, STEEL, x, (lift + h - .5) / 2, -.05, 0, 0, 0, post); if (s.draw !== 'diamond' && s.draw !== 'stop') { k.box(w * .985, h * .985, .02, GALV, 0, lift + h / 2, -.012, 0, 0, 0, { kind: 'rust', worn: .25, sharp: 1 }); for (const e of [.25, .75]) k.box(w * .9, .05, .03, STEEL, 0, lift + h * e, -.03, 0, 0, 0, post); }
    const b = Signs.board(name, o.scale || 1); b.position.set(0, lift + h / 2, .003); g.add(k.mesh(solidMat()), b); g.position.set(p.x, y - .05, p.z); g.rotation.order = 'YXZ'; g.rotation.set(o.back || 0, (way > 0 ? 0 : Math.PI) + p.turn + (o.turn || 0), o.lean || 0); this.add(g, w > 3 ? 260 : 170); for (const x of legs) { const t = g.rotation.y; addRound(p.x + Math.cos(t) * x, p.z - Math.sin(t) * x, .1, 2); } return g;
  },
  boards() {
    this.sign('last', 306, { lean: -.05 }); this.sign('gone', 176, { q: 8.4, lift: 1.6, lean: .03 }); this.sign('speed', 146, { lean: .12, back: -.06 }); this.sign('limit', 66, { lean: -.04 }); this.sign('bridge', 82, { lean: .05 }); this.sign('view', 47, { q: 8.2, lift: 1.4, back: .05 });
    this.sign('curve', -64, { toward: -1, lean: .09 }); this.sign('bridge', -92, { toward: -1, lean: -.06 }); this.sign('rest', -172, { q: 8.2, lean: -.03 }); this.sign('speed', -118, { lean: -.2, back: .14 }); this.sign('rocks', -298, { lean: .05 }); this.sign('speed', 110, { toward: -1 }); this.sign('last', -204, { toward: -1, lean: .06 });
    // the billboard: what is left of a vacation
    const p = this.at(116, -17), s = Signs.ALL.board, g = new THREE.Group(), k = new Kit(371), b = Signs.board('board'), y = landY(p.x, p.z); for (const x of [-3.9, -1.3, 1.3, 3.9]) { k.pole([x, -.6, -.35], [x, 5.9, -.35], .15, .12, 0x6d5c4a, 9, { kind: 'log' }); k.pole([x, -.3, -2.6], [x, 3.9, -.4], .08, .07, 0x6d5c4a, 7, { kind: 'log' }); }
    for (let i = 0; i < 12; i++) k.box(s.w / 12 * .97, s.h + .1, .05, 0x8a7a62, -s.w / 2 + (i + .5) * s.w / 12, 2.4 + s.h / 2, -.06, 0, 0, 0, { vary: .24 }); for (const q of [-.08, s.h + .08]) k.box(s.w + .3, .16, .16, 0x6b5a48, 0, 2.4 + q, 0, 0, 0, 0, { kind: 'plank' }); k.box(s.w, .06, .7, 0x75654f, 0, 2.2, .4); b.position.set(0, 2.4 + s.h / 2, 0); g.add(k.mesh(solidMat()), b); g.position.set(p.x, y, p.z); g.rotation.y = p.turn + .95; this.add(g, 330); const t = g.rotation.y; for (const x of [-3.9, -1.3, 1.3, 3.9]) addRound(p.x + Math.cos(t) * x - Math.sin(t) * .35, p.z - Math.sin(t) * x - Math.cos(t) * .35, .2, 5); this.map.push(['billboard', p.x, p.z]);
  },

  /* ---- putting a dead car somewhere. turn: from the way the road runs. ---- */
  car(name, x, z, yaw, a, b, o = {}) {
    const g = Wrecks.make(name, a, b, o), [bx0, bx1, by0, by1] = g.box, s = Math.sin(yaw), c = Math.cos(yaw), F = Math.min(2.2, -by0 * .7), B = Math.min(3.3, by1 * .7), W = .8, H = (u, v) => groundY(x + c * u + s * v, z - s * u + c * v); const f = H(0, F), r = H(0, -B), l = H(W, 0), q = H(-W, 0);
    g.rotation.order = 'YXZ'; g.rotation.set(-Math.atan2(f - r, F + B) + (o.nose || 0), yaw, Math.atan2(l - q, W * 2) + (o.roll || 0)); g.position.set(x, lerp(r, f, B / (F + B)) - (o.sink || .03), z); this.add(g, 230); this.wrecks.push(Object.assign(g, { at: { x, z, yaw }, kind: name }));
    const n = Math.max(3, Math.round((by1 - by0) / 1.3)), R = o.r || Math.min(1.15, (bx1 - bx0) / 2 * .86); if (!o.free) for (let i = 0; i < n; i++) { const v = lerp(-by1 + R * .8, -by0 - R * .8, i / (n - 1)); addRound(x + s * v, z + c * v, R, o.h || (g.box[4] > 2.2 ? 2.6 : 1.4)); } this.map.push([name, x, z]); if (roadGap(x, z) > 4.4) bareGround(x, z, .55, (by1 - by0) / 2 - .5, yaw, 2.2); return g;
  },
  on(name, z, q, turn, a, b, o) { const p = this.at(z, q); return this.car(name, p.x, p.z, p.turn + turn, a, b, o); },
  cars() {
    const N = Math.PI, S = 0;       // N: pointing north, S: pointing south
    this.on('sedan', 344, -2.3, S + .12, 0x7a7468, 0x6b6b66, { nose: .05 }); this.on('wagon', 339.5, 2.2, S - .3, 0x59684f, 0x6b6b66); this.on('boxtruck', 326, -.6, S + 1.18, 0x6d7a74, 0xb0a890); this.on('pickup', 318.5, 3.0, S - .14, 0x7c8a86, 0xb0a890); this.on('sedan', 313, -2.1, S + .06, 0x7d3a2c, 0x55524d);
    this.on('sedan', 262, 6.9, N + .5, 0xa79c80, 0x6b6b66, { nose: .10, roll: .06 }); this.on('wagon', 134, 3.3, N - .05, 0x7d7348, 0x6b6b66); this.on('pickup', 94, -2.4, S + .1, 0x8a4a2a, 0xb0a890); this.on('sedan', 73, 1.9, N + .22, 0x41616b, 0x6b6b66); this.on('boxtruck', 38, 1.5, N - .16, 0x8a7f62, 0xb0a890);
    this.on('sedan', -55, -2.0, S - .2, 0x8b8577, 0x6b6b66); this.on('pickup', -139, 6.3, S - .5, 0x4d6052, 0xb0a890, { nose: .09 }); this.on('wagon', -181, -2.2, S + .08, 0x6b2f26, 0x6b6b66); this.on('sedan', -224, 2.3, N, 0x6a7f86, 0x6b6b66); this.on('boxtruck', -279, 3.0, N + .06, 0xb3ab97, 0xb0a890); this.on('sedan', -326, -1.4, N - .4, 0x9a8a5c, 0x6b6b66, { nose: -.08 });
    this.car('pickup', 113.6, 221.4, .06, 0xb5ad97, 0xb0a890); this.car('sedan', 95.5, 203.5, 1.9, 0x5c6a4a, 0x6b6b66);
    this.truck = this.car('buckettruck', 27.5, 262, Math.PI - .12, 0x3f6a78, 0xd8cfae); this.bus();
  },

  /* ---- the school bus: a home for whoever fixes it (see bus.js) ---- */
  bus() { const x = 101, z = -101, y = landY(x, z), g = this.car('bus', x, z, Math.PI / 2, 0xc48a1c, 0xb0a890, { parts: true, free: true, sink: .02 }); g.rotation.set(0, Math.PI / 2, 0); g.position.y = y - .02; Bus.build(g, x, z, y - .02); this.busBody = g; },

  /* ---- the gas station ---- */
  station() {
    const X = 109, Z = 216, Y = landY(X, Z), k = new Kit(381), con = { kind: 'concrete', worn: .3, vary: .10 }, wall = 0xc9bfa6, red = 0x9c3324; this.STATION = { x: X, z: Z, y: Y }; k.at(X, Y, Z);
    // the slab, broken into plates
    for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) k.box(3.28, .3, 3.28, CONC, -6.5 + i * 3.3, -.115 + (k.r() - .5) * .03, -6.6 + j * 3.3, (k.r() - .5) * .012, 0, (k.r() - .5) * .012, { ...con, sharp: 1 }); addFloor(X + 1.75, Z, 9.9, 8.2, 0, Y + .035); bareGround(X + 1.75, Z, 9.4, 7.7, 0, .4); bareGround(X - 5.6, Z, 2.9, 4.4, 0, 0);
    // the island with two pumps, and the roof over it
    k.box(1.1, .22, 5.2, CONC, 5.2, .13, 0, 0, 0, 0, con); const P = { kind: 'rust', worn: .3 };
    for (const [z, c] of [[-1.35, red], [1.35, 0xc8bca0]]) { k.box(.52, 1.05, .78, c, 5.2, .76, z, 0, 0, 0, P); k.box(.50, .42, .74, 0xd0c7b0, 5.2, 1.49, z, 0, 0, 0, P); k.box(.52, .12, .80, c, 5.2, 1.76, z, 0, 0, 0, P); for (const s of [-1, 1]) { k.box(.01, .26, .50, 0x1d1b19, 5.2 + s * .256, 1.50, z, 0, 0, 0, { kind: 'glass', sharp: 1 }); k.box(.05, .20, .09, 0x24211f, 5.2 + s * .28, 1.12, z + .25, .2, 0, 0, { kind: 'rubber' }); let a = [5.2 + s * .28, 1.05, z + .25]; for (let i = 1; i <= 8; i++) { const t = i / 8, b = [5.2 + s * (.28 + .22 * Math.sin(t * 3.1)), 1.05 - .85 * Math.sin(t * 3.1) + .5 * t, z + .25 - .5 * t]; k.pole(a, b, .018, .018, 0x1a1817, 5, { kind: 'rubber', bare: 1 }); a = b; } } }
    for (const z of [-2.2, 2.2]) { k.pole([5.2, .1, z], [5.2, 4.7, z], .11, .11, 0xcfc6ae, 12, { kind: 'rust', worn: .3, straight: 1 }); addRound(X + 5.2, Z + z, .2, 5); } addWall(X + 5.2, Z - 1.9, X + 5.2, Z + 1.9, { h: 1.7, r: .36 });
    k.box(7.2, .14, 9.4, 0x8f897c, 5.2, 4.72, 0, 0, 0, .035, { kind: 'rust', worn: .4 }); for (const [w, d, x, z] of [[7.4, .10, 5.2, 4.72], [7.4, .10, 5.2, -4.72], [.10, 9.5, 8.86, 0], [.10, 9.5, 1.54, 0]]) { const t = .035 * (x - 5.2); k.box(w, .62, d, 0xd3c8ab, x, 4.92 + t, z, 0, 0, w > 1 ? .035 : 0, { kind: 'rust', worn: .24 }); k.box(w * 1.004, .16, d * 1.004 + (w > 1 ? .02 : 0), red, x, 4.76 + t, z, 0, 0, w > 1 ? .035 : 0, { kind: 'rust', worn: .24 }); } for (const z of [-2.6, 0, 2.6]) k.box(1.6, .06, .34, 0xdcd8cc, 5.2, 4.62, z, 0, 0, .035 + (z === 0 ? .32 : 0), { kind: 'plain' });
    k.blanket([1.5, 5.12, -4.7], [1.5, 5.12, 4.7], [8.9, 5.36, 4.7], [8.9, 5.36, -4.7], .28, .06);
    // things standing around: tires, a chest that held ice, drums, a cart, a phone
    const tire = (x, y, z, tilt = 0, r = .33) => { for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, b = (i + 1) / 14 * TAU, q = t => { const c = Math.cos(t) * (r - .1), s = Math.sin(t) * (r - .1); return tilt ? [x + c * Math.cos(tilt), y + s * Math.sin(1.3) + r, z + s * Math.cos(1.3) + c * Math.sin(tilt)] : [x + c, y, z + s]; }; k.pole(q(a), q(b), .095, .095, 0x3a3836, 7, { kind: 'rubber', bare: 1, open: 1, straight: 1 }); } };
    for (let i = 0; i < 4; i++) tire(-3.0 + (k.r() - .5) * .06, .12 + i * .19, 5.9 + (k.r() - .5) * .06); for (let i = 0; i < 2; i++) tire(-2.1, .12 + i * .19, 6.3); addRound(X - 2.7, Z + 6.05, .7, .9); for (const [x, z, c] of [[-6.6, 6.4, 0x4d6a72], [-5.9, 6.7, 0x7d3a2c]]) { k.pole([x, .02, z], [x, .90, z], .29, .29, c, 16, { kind: 'rust', worn: .42, straight: 1 }); for (const h of [.3, .6]) k.pole([x, h - .015, z], [x, h + .015, z], .302, .302, c, 16, { kind: 'rust', worn: .6, open: 1, straight: 1, bare: 1 }); addRound(X + x, Z + z, .32, 1); }
    this.shop(k, X, Y, Z, wall, red, con); this.put(k, null, 300);
    // the sign on its tall pole
    const p = this.at(200, -8.2), g = new THREE.Group(), q = new Kit(382), y = landY(p.x, p.z); q.pole([0, -.4, 0], [0, 7.2, 0], .15, .13, 0xbdb4a0, 12, { kind: 'rust', worn: .35, straight: 1 }); q.box(2.62, 1.27, .20, 0x7a2a1e, 0, 6.55, 0, 0, 0, 0, { kind: 'rust', worn: .3 }); q.box(2.1, 2.0, .16, 0x6d6a62, 0, 4.72, 0, 0, 0, 0, { kind: 'rust', worn: .3 }); for (const s of [-1, 1]) { const a = Signs.board('gas'), b = Signs.board('price'); a.position.set(0, 6.55, s * .106); b.position.set(0, 4.72, s * .086); if (s < 0) a.rotation.y = b.rotation.y = Math.PI; g.add(a, b); } g.add(q.mesh(solidMat())); g.position.set(p.x, y, p.z); g.rotation.order = 'YXZ'; g.rotation.set(.02, p.turn + .1, -.05); this.add(g, 380); addRound(p.x, p.z, .25, 7);
  },
  /* The shop behind the pumps: you can go in. */
  shop(k0, X, Y, Z, wall, red, con) {
    const cx = -5.6, w = 2.9, d = 4.4, h = 3.0, g = new THREE.Group(), S = this.SHOP = { name: 'The Skyline', x: X + cx, z: Z, w: w - .1, d: d - .1, y: Y + .05, parts: [], group: g, roofY: h, draft: .55, door: { x: X + cx + w, z: Z + 2.6, nx: 1, nz: 0 }, light: { size: [2.76, 3.1, 4.26, 0], door: [2.8, 2.6, .5], win: [2.8, -3.1, 2.8, .8], eyes: .3 } }; g.position.set(X + cx, Y + .035, Z); const C = { kind: 'concrete', worn: .18, vary: .05 }, T = { kind: 'rust', worn: .3, vary: .06 };
    const piece = (name, nx, nz, fn) => { const k = new Kit(391 + S.parts.length), s = new THREE.Group(); k.dry = name !== 'roof'; fn(k, s); s.add(k.mesh(name === 'roof' ? solidMat() : plainMat({ snow: .4 }))); g.add(s); S.parts.push({ name, nx, nz, node: s, at: [S.x + nx * w, S.z + nz * d] }); }, block = (k, x0, x1, y0, y1, z0, z1, c = wall) => k.box(x1 - x0, y1 - y0, z1 - z0, c, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, 0, 0, 0, { ...C, sharp: 1 });
    // the glass front looks east, at the pumps. The door is in it, to the south.
    piece('front', 1, 0, (k, s) => {
      block(k, w - .16, w, 0, .62, -d, 2.0); block(k, w - .16, w, 2.35, h + .5, -d, d); block(k, w - .16, w, 0, 2.35, -d, -d + .3); block(k, w - .16, w, 0, 2.35, 3.2, d); block(k, w - .16, w, .62, 2.35, 1.84, 2.0); for (const z of [-2.1, -.2]) k.box(.09, 1.74, .07, 0xb5b0a4, w - .08, 1.48, z, 0, 0, 0, T); k.box(.14, .08, 5.9, 0xb5b0a4, w - .08, .66, -1.1, 0, 0, 0, T);
      const jag = (z0, z1, seed) => { const r = makeRandom(seed), y0 = .70, y1 = 2.35, P = [[z0, y0], [z1, y0], [z1, y1], [z0, y1]], mid = [(z0 + z1) / 2, (y0 + y1) / 2]; P.forEach((a, i) => { const b = P[(i + 1) % 4]; for (let j = 0; j < 5; j++) { if (r() < .25) continue; const s0 = j / 5, s1 = (j + 1) / 5, m = lerp(s0, s1, r()), q = .15 + r() * .45, A = [lerp(a[0], b[0], s0), lerp(a[1], b[1], s0)], B = [lerp(a[0], b[0], s1), lerp(a[1], b[1], s1)], M = [lerp(lerp(a[0], b[0], m), mid[0], q), lerp(lerp(a[1], b[1], m), mid[1], q)]; const f = [[w - .08, A[1], A[0]], [w - .08, B[1], B[0]], [w - .08, M[1], M[0]]]; k.face(f, 0x8c877b, { kind: 'glass' }); k.face([...f].reverse(), 0x8c877b, { kind: 'glass' }); } }); }; jag(-4.1, -2.14, 3); jag(-.16, 1.84, 9); for (const f of [[[w - .08, .7, -.24], [w - .08, .7, -2.06], [w - .08, 2.35, -2.06], [w - .08, 2.35, -.24]]]) { k.face(f, 0x9a9484, { kind: 'glass' }); k.face([...f].reverse(), 0x9a9484, { kind: 'glass' }); }
      const b = Signs.board('store'); b.position.set(w + .012, 2.95, 0); b.rotation.y = Math.PI / 2; s.add(b); const c = Signs.board('open'); c.position.set(w - .065, 1.75, -1.1); c.rotation.y = Math.PI / 2; s.add(c);
      k.box(.05, 2.24, 1.06, 0x8b8578, w + .47, 1.14, 3.12, 0, Math.PI / 2 - .25, 0, T); });
    piece('back', -1, 0, k => { block(k, -w, -w + .16, 0, h + .5, -d, d); }); piece('north', 0, -1, k => { block(k, -w + .16, w - .16, 0, h + .5, -d, -d + .16); }); piece('south', 0, 1, k => { block(k, -w + .16, w - .16, 0, h + .5, d - .16, d); });
    piece('roof', 0, 0, k => { k.box(w * 2 - .2, .16, d * 2 - .2, 0x6d675c, 0, h + .04, 0, 0, 0, 0, C); k.blanket([w - .1, h + .1, -d + .1], [w - .1, h + .1, d - .1], [-w + .1, h + .12, d - .1], [-w + .1, h + .12, -d + .1], .3, .02); });
    const k = new Kit(399); k.dry = true; for (let i = 0; i < 9; i++) for (let j = 0; j < 14; j++) k.box(.62, .02, .62, (i + j) % 2 ? 0x9a917c : 0x6b5146, -w + .4 + i * .635, .004 + (k.r() < .08 ? .012 : 0), -d + .42 + j * .635, 0, 0, 0, { kind: 'concrete', worn: .3, sharp: 1 });
    // shelves: mostly bare
    const shelf = (x, z, turn, L = 2.4) => { const m = new THREE.Matrix4().makeRotationY(turn), P = (a, y, b) => { const v = new V3(a, y, b).applyMatrix4(m); return [x + v.x, v.y, z + v.z]; }; for (const y of [.25, .72, 1.19, 1.62]) k.box(L, .025, .42, 0x8f897b, ...P(0, y, 0), 0, turn, 0, T); k.box(L, 1.7, .02, 0x7d776a, ...P(0, .86, 0), 0, turn, 0, T); for (const a of [-1, 1]) k.box(.04, 1.75, .44, 0x6d685d, ...P(a * L / 2, .88, 0), 0, turn, 0, T); for (let i = 0; i < 5; i++) { const y = pick([.26, .73, 1.2]) + .06, a = (k.r() - .5) * L * .85, b = (k.r() < .5 ? -1 : 1) * .12; k.pole(P(a, y - .05, b), P(a + (k.r() < .4 ? .1 : 0), y + .055, b), .036, .036, pick([0x8c3d2e, 0x55704c, 0xa58a4a, 0x8f8b82]), 9, { kind: 'rust', worn: .3, bare: 1 }); } addWall(S.x + P(-L / 2, 0, 0)[0], S.z + P(-L / 2, 0, 0)[2], S.x + P(L / 2, 0, 0)[0], S.z + P(L / 2, 0, 0)[2], { h: 1.6, r: .2, small: true }); };
    shelf(-.2, -2.6, 0); shelf(-.3, -.7, 0); k.box(.66, .98, 2.3, 0x7a6a50, -1.9, .49, 2.55, 0, 0, 0, { kind: 'plank' }); k.box(.78, .05, 2.45, 0xa39a86, -1.9, 1.0, 2.55, 0, 0, 0, { kind: 'plain' }); k.box(.38, .32, .44, 0x3f3b37, -1.9, 1.18, 1.95, 0, .2, 0, T); k.box(.34, .06, .36, 0x57524b, -1.62, 1.05, 1.98, 0, .2, 0, T); addWall(S.x - 1.9, S.z + 1.5, S.x - 1.9, S.z + 3.6, { h: 1, r: .32 });
    for (let i = 0; i < 26; i++) { const x = (k.r() - .5) * w * 1.7, z = (k.r() - .5) * d * 1.7, s = .05 + k.r() * .13; k.box(s, .01 + k.r() * .03, s * 1.5, pick([0xb9ae94, 0x8d7d62, 0x6f6a60, 0xa98f63]), x, .03, z, k.r() * .3, k.r() * 6, 0, { kind: 'canvas', sharp: 1 }); }
    g.add(k.mesh(plainMat({ twoSided: 1 }))); this.group.add(g); const wl = (a, b, c, e) => addWall(S.x + a, S.z + b, S.x + c, S.z + e, { h: 3 }); wl(-w, -d, w, -d); wl(-w, -d, -w, d); wl(-w, d, w, d); wl(w, -d, w, 2.0); wl(w, 3.2, w, d); addFloor(S.x, S.z, w, d, 0, Y + .05); Build.rooms.push(S);
  },

  /* ---- the men who hold the bridge ---- */
  toll() {
    const Z = 24, k = new Kit(401), p = this.at(Z, 0), Y = (x, z) => groundY(x, z), bag = (x, y, z, t) => k.lump(.27, pick([0xa3967a, 0x97896c, 0xab9f84]), x, y, z, { kind: 'canvas', flat: .55, rough: .10, detail: 2 }), con = { kind: 'concrete', worn: .4, vary: .06 };
    const barrier = (z, q, turn) => { const a = this.at(z, q), t = a.turn + turn, y = Y(a.x, a.z); k.at(a.x, y, a.z, t); k.box(3.0, .28, .62, CONC, 0, .13, 0, 0, 0, 0, con); k.box(3.0, .30, .40, CONC, 0, .38, 0, 0, 0, 0, con); k.box(3.0, .36, .22, CONC, 0, .68, 0, 0, 0, 0, con); k.at(); addWall(a.x - Math.cos(t) * 1.4, a.z + Math.sin(t) * 1.4, a.x + Math.cos(t) * 1.4, a.z - Math.sin(t) * 1.4, { h: .9, r: .3 }); };
    barrier(27, -3.3, .1); barrier(22.5, 3.2, -.06); barrier(31.5, 2.6, .2); for (const [z, q, c] of [[25.6, 1.6, 0x7d3a2c], [25.2, -1.4, 0x4d6a72], [20.6, -4.0, 0x6d6a4a]]) { const a = this.at(z, q), y = Y(a.x, a.z); k.pole([a.x, y, a.z], [a.x, y + .9, a.z], .29, .29, c, 16, { kind: 'rust', worn: .45, straight: 1 }); for (const h of [.3, .6]) k.pole([a.x, y + h - .015, a.z], [a.x, y + h + .015, a.z], .302, .302, c, 16, { kind: 'rust', worn: .6, open: 1, straight: 1, bare: 1 }); addRound(a.x, a.z, .32, 1); }
    // the pole they lower across the road, and a nest of sand bags
    const g0 = this.at(24.4, -4.4), g1 = this.at(24.4, 4.6); k.pole([g0.x, Y(g0.x, g0.z), g0.z], [g0.x, Y(g0.x, g0.z) + 1.15, g0.z], .09, .09, STEEL, 10, { kind: 'rust', worn: .4 }); k.pole([g1.x, Y(g1.x, g1.z), g1.z], [g1.x, Y(g1.x, g1.z) + 1.1, g1.z], .09, .09, STEEL, 10, { kind: 'rust', worn: .4 }); for (let i = 0; i < 9; i++) { const a = i / 9, b = (i + 1) / 9, q = t => [lerp(g0.x, g1.x, t), lerp(Y(g0.x, g0.z), Y(g1.x, g1.z), t) + 1.08, lerp(g0.z, g1.z, t)]; k.pole(q(a), q(b), .055, .055, i % 2 ? 0xcfc8b8 : 0x9c2a1e, 9, { kind: 'rust', worn: .2, straight: 1, open: 1, bare: i ? 1 : 0 }); } this.gate = addWall(g0.x, g0.z, g1.x, g1.z, { h: 1.1, r: .1, small: true });
    for (let j = 0; j < 4; j++) for (let i = 0; i < 9 - j; i++) { const a = this.at(18.2 + (i + j * .5) * .02, 2.0 + (i + j * .5) * .44), y = Y(a.x, a.z); bag(a.x, y + .13 + j * .21, a.z + Math.sin((i + j * .5) / 9 * Math.PI) * .7); } const n0 = this.at(18.8, 2.0), n1 = this.at(18.8, 5.0); addWall(n0.x, n0.z, n1.x, n1.z, { h: 1, r: .4 });
    // a chair under an umbrella, for whoever has the watch
    const c = this.at(16.4, 3.4), y = Y(c.x, c.z); k.at(c.x, y, c.z, .2); for (const s of [-1, 1]) { k.pole([s * .26, 0, .2], [s * .26, .42, -.2], .014, .014, GALV, 6, { kind: 'rust', worn: .2, bare: 1 }); k.pole([s * .26, 0, -.24], [s * .26, .86, -.34], .014, .014, GALV, 6, { kind: 'rust', worn: .2, bare: 1 }); k.pole([s * .26, .42, .2], [s * .26, .42, -.28], .014, .014, GALV, 6, { kind: 'rust', worn: .2, bare: 1 }); k.pole([s * .26, 0, -.2], [s * .26, .42, .2], .014, .014, GALV, 6, { kind: 'rust', worn: .2, bare: 1 }); } k.box(.5, .02, .46, 0x59704e, 0, .41, -.03, 0, 0, 0, { kind: 'canvas' }); k.box(.5, .42, .02, 0x59704e, 0, .66, -.31, -.24, 0, 0, { kind: 'canvas' }); k.at(); this.put(k, null, 260);
    const u = new Kit(403), up = this.at(16.2, 4.1), uy = Y(up.x, up.z); u.at(up.x, uy, up.z); u.pole([0, 0, 0], [.12, 2.35, 0], .02, .02, STEEL, 7, { kind: 'rust', worn: .4, bare: 1 }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, b = (i + 1) / 8 * TAU; u.face([[.12, 2.42, 0], [.12 + Math.cos(b) * 1.15, 2.05, Math.sin(b) * 1.15], [.12 + Math.cos(a) * 1.15, 2.05, Math.sin(a) * 1.15]], i % 2 ? 0xb8ad93 : 0x8d3a2a, { kind: 'canvas' }); } this.put(u, thinMat(), 200);
    this.sign('stop', 29.5, { q: 6.1, lift: 1.7, lean: .05 }); const t = this.at(33.5, 0), s = this.sign('toll', 33.5, { q: 6.4, lift: 1.05, lean: -.03, legs: [-.95, .95] }); this.TOLL = { x: p.x, z: p.z }; this.map.push(['toll', p.x, p.z]); return s && t;
  },
};
