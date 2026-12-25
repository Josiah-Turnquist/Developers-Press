'use strict';
/* The school bus beside the highway. It ran out of gas there, and nobody came back for it. With some cloth, tape and scrap metal it is a home:
   covered windows, a stove made from a steel drum, a bed, and a radio.
   Places in here are counted from the middle of the bus: x to its left side, y up, z toward the hood. The hood points east. */

const Bus = {
  room: null, fixed: {}, nodes: {}, solid: {}, X: 0, Z: 0, Y: 0,
  /* What he can fix: the name on his pad, the drawing, what it costs, what it is good for, and where it goes. */
  WORK: {
    windows: ['Cover the windows', 'window', { cloth: 2, tape: 2 }, 'Keeps the wind out', [-.55, -1.0]],
    stove: ['Barrel stove', 'stove', { scrap: 4, tape: 1 }, 'A fire to sleep next to', [.2, .1]],
    bed: ['A real bed', 'bed', { cloth: 3, cord: 1 }, 'Sleep heals you faster', [.1, -2.0]],
    radio: ['Fix the radio', 'radio', { scrap: 2, tape: 1 }, 'Know the weather early', [-.2, -1.9]],
  },
  /* A place in the bus, as a place in the valley. */
  at(x, z, y = 0) { return { x: this.X + z, z: this.Z - x, y: this.Y + y }; },
  get inside() { return Build.room === this.room; }, get done() { return Object.keys(this.WORK).filter(k => this.fixed[k]).length; },
  get home() { const D = this.room.door; return { x: D.x, z: D.z + 1.5 }; },      // where 'Take me home' ends: in front of the steps

  /* g: the bus as it was put down, in named parts. y: the ground under it. */
  build(g, X, Z, y) {
    const F = .80; Object.assign(this, { X, Z, Y: y, g }); const at = (x, z) => [X + z, Z - x], P = g.parts;
    const R = this.room = { name: 'The bus', x: X - 1.4, z: Z, w: 3.6, d: 1.10, y: y + F, roofY: 1.98, draft: .62, group: g, parts: [], door: { x: X + 1.66, z: Z + 1.10, nx: 0, nz: 1 }, light: { size: [3.64, 2.06, 1.125, .22], door: [3.06, 1.1, .8], win: [.9, -1.0, -1.9, 1.0], eyes: .34 } }; Build.rooms.push(R);
    // the snow on the roof goes away together with the roof, the snow on the hood stays
    const cut = (geo, keep) => { const p = geo.attributes.position, ids = []; for (let i = 0; i < p.count; i += 3) if (keep(p.getZ(i))) ids.push(i, i + 1, i + 2); const q = new THREE.BufferGeometry(); for (const n in geo.attributes) { const a = geo.attributes[n], s = a.itemSize, out = new Float32Array(ids.length * s); ids.forEach((j, k) => { for (let e = 0; e < s; e++) out[k * s + e] = a.array[j * s + e]; }); q.setAttribute(n, new THREE.BufferAttribute(out, s)); } return q; };
    const top = g.snow.clone(), hood = g.snow; top.geometry = cut(g.snow.geometry, z => z < 2.3); hood.geometry = cut(g.snow.geometry, z => z >= 2.3);
    for (const [name, nx, nz, px, pz, more] of [['roof', 0, 0, 0, 0, [top]], ['left', 0, -1, 1.1, -1.4, []], ['right', 0, 1, -1.1, -1.4, []], ['front', 1, 0, 0, 2.2, []], ['back', -1, 0, 0, -5, []]]) { const s = new THREE.Group(); s.add(P[name], ...more); g.add(s); R.parts.push({ name, nx, nz, node: s, at: at(px, pz) }); P[name] = s; }
    for (const s of [-1, 1]) { const n = Signs.board('bus'); n.position.set(s * 1.205, 1.34, -2.1); n.rotation.y = s * Math.PI / 2; (s > 0 ? P.left : P.right).add(n); }

    // the way in: up a crate and two steps. The lower floors come first, because the first one that fits counts
    const up = t => (t > 1.35 ? lerp(.16, 0, part(1.35, 1.95, t)) : t > 1.1 ? lerp(.32, .16, part(1.1, 1.35, t)) : t > .9 ? lerp(.57, .32, part(.9, 1.1, t)) : lerp(F, .57, part(.68, .9, t)));
    addFloor(X + 1.66, Z + 1.30, .46, .65, 0, (x, z) => { const t = z - Z, h = y + up(t); return t > 1.35 ? Math.max(h, landY(x, z)) : h; });
    this.bedFloor = addFloor(...at(.70, -2.0), .95, .40, 0, y + F + .42, { on: false }); addFloor(X - 1.4, Z, 3.62, 1.12, 0, y + F);
    const wall = (a, b, h = 2.7, r = .06, o = {}) => addWall(...at(...a), ...at(...b), { h, r, ...o }), L = 1.14; wall([L, -5.05], [L, 2.2]); wall([-L, -5.05], [-L, 1.14]); wall([-L, 2.18], [-L, 2.3]); wall([-L, -5.05], [L, -5.05]); wall([-L, 2.25], [L, 2.25]);
    wall([-1.05, 2.3], [-1.05, 4.1], 1.35, .1); wall([1.05, 2.3], [1.05, 4.1], 1.35, .1); wall([-1.05, 4.05], [1.05, 4.05], 1.35, .1); wall([-.25, 1.95], [1.1, 1.95], 1, .1); wall([-1.08, 1.16], [-.48, 1.16], .9, .04); addRound(...at(.62, 1.36), .27, 1);
    for (const [x, z] of [[.62, -4.35], [.62, -3.55], [-.62, -4.35]]) wall([x - .3, z], [x + .3, z], .9, .2);

    const kit = (seed, mat, fn, into = g) => { const k = new Kit(seed); k.dry = true; fn(k); const m = k.mesh(mat || plainMat({ twoSided: 1 })); into.add(m); return m; };
    // what is lying around in it from the start
    kit(701, null, k => {
      const leaf = [0xe0a02c, 0xc87a28, 0xf0c04a, 0xb8602a]; for (let i = 0; i < 16; i++) { const z = 1.4 - k.r() * 6.2, x = (k.r() - .5) * 2.0, s = .035 + k.r() * .06; if (z > 1 && x < -.5) continue; k.box(s, .004, s * 1.5, pick(leaf), x, F + .008, z, (k.r() - .5) * .4, k.r() * TAU, (k.r() - .5) * .4, { kind: 'canvas', sharp: 1 }); }
      // somebody forgot a lunch box
      k.box(.27, .19, .12, 0x2b8fb0, -.92, F + .10, -3.72, 0, .3, 0, { kind: 'steel', worn: .22 }); k.pole([-.98, F + .21, -3.70], [-.86, F + .21, -3.74], .011, .011, 0x2b2927, 6, { kind: 'rubber' });
      k.at(-1.52, 0, 1.66); for (const q of [-.13, 0, .13]) k.box(.115, .022, .62, 0xb8925f, q, .15, 0, 0, 0, 0, { vary: .22 }); for (const q of [-.27, .27]) k.box(.36, .13, .022, 0xa8834f, 0, .07, q); k.at();
    });

    // the four things to fix. Each one is there from the start, but only shows once the work is done
    const N = this.nodes = { windows: [], stove: [], bed: [], radio: [] }, tape = 0x3f86c4, pane = i => 1.66 - i * .765, make = (name, seed, into, fn, mat) => { const m = kit(seed, mat, fn, into); N[name].push(m); return m; };
    const strips = (k, s, z, w = .33, h = .31) => { for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) k.box(.006, .055, .24, tape, s * 1.088, 1.93 + a * h, z + b * w, a * b * .78, 0, 0, { kind: 'canvas', sharp: 1 }); };
    make('windows', 711, P.left, k => { k.box(.010, .70, .74, 0x3a74a8, 1.098, 1.93, pane(5), 0, 0, 0, { kind: 'canvas' }); strips(k, 1, pane(5)); k.box(.010, .66, .70, 0xcda06a, 1.100, 1.93, pane(2) - .02, 0, 0, .0, { kind: 'canvas', vary: .02 }); strips(k, 1, pane(2)); });
    make('windows', 712, P.right, k => { k.box(.010, .69, .73, 0xd2a870, -1.098, 1.93, pane(3), 0, 0, 0, { kind: 'canvas' }); k.box(.004, .69, .006, 0xa8834f, -1.092, 1.93, pane(3) + .12, 0, 0, 0, { kind: 'canvas', sharp: 1 }); strips(k, -1, pane(3)); strips(k, -1, pane(6)); });
    const plate = Signs.board('speed', .60); plate.position.set(-1.094, 1.93, pane(6)); plate.rotation.set(0, Math.PI / 2, Math.PI / 2, 'YXZ'); P.right.add(plate); N.windows.push(plate); const back = plate.clone(); back.rotation.set(0, -Math.PI / 2, Math.PI / 2, 'YXZ'); back.position.x = -1.106; P.right.add(back); N.windows.push(back);
    make('windows', 713, P.front, k => { k.box(1.0, .82, .010, 0x4f8a6a, -.52, 1.94, 2.235, 0, 0, 0, { kind: 'canvas' }); for (const [x, y, t] of [[-.98, 2.30, .8], [-.06, 2.30, -.8], [-.98, 1.58, -.8], [-.06, 1.58, .8]]) k.box(.24, .055, .006, tape, x, y, 2.226, 0, 0, t, { kind: 'canvas', sharp: 1 }); });
    make('windows', 714, P.back, k => { for (let i = 0; i < 4; i++) k.box(.125, .74, .020, 0xc09a66, -.95 + i * .128, 1.94, -5.02, 0, 0, (k.r() - .5) * .02, { vary: .2 }); });

    const S = this.STOVE = { x: .76, z: .14 }, D = { kind: 'steel', worn: .5, straight: 1 }, pipe = 0x5a6066;
    make('stove', 721, g, k => {
      for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) k.box(.24, .035, .19, 0xb8583a, S.x - .26 + i * .25, F + .018, S.z - .30 + j * .20, 0, 0, 0, { kind: 'concrete', worn: .25, vary: .22 });
      k.pole([S.x, F + .17, S.z], [S.x, F + .76, S.z], .235, .235, 0x3a4047, 18, D); for (const h of [.18, .37, .57, .75]) k.pole([S.x, F + h - .011, S.z], [S.x, F + h + .011, S.z], .246, .246, 0x4a5159, 18, { ...D, open: 1, bare: 1 }); for (const a of [.6, 2.7, 4.8]) k.pole([S.x + Math.cos(a) * .19, F + .03, S.z + Math.sin(a) * .19], [S.x + Math.cos(a) * .19, F + .18, S.z + Math.sin(a) * .19], .016, .016, pipe, 6, D);
      k.box(.03, .20, .25, 0x0c0a09, S.x - .226, F + .40, S.z, 0, 0, 0, { kind: 'coal', sharp: 1 }); for (const q of [-.12, .12]) k.box(.03, .22, .02, 0x2b3036, S.x - .236, F + .40, S.z + q, 0, 0, 0, D); for (const q of [-.105, .105]) k.box(.03, .02, .26, 0x2b3036, S.x - .236, F + .40 + q, S.z, 0, 0, 0, D); k.box(.014, .21, .24, 0x4a5159, S.x - .33, F + .40, S.z - .19, 0, .95, 0, D);
      // the pipe goes up, bends, and leaves through a window that is stuck open
      const Q = [[S.x + .06, F + .76, S.z], [S.x + .06, F + 1.10, S.z], [S.x + .14, F + 1.21, S.z], [1.30, F + 1.25, S.z], [1.38, F + 1.34, S.z], [1.38, F + 2.32, S.z]]; for (let i = 0; i < Q.length - 1; i++) k.pole(Q[i], Q[i + 1], .056, .056, pipe, 12, { ...D, worn: .42 }); k.pole([1.38, F + 2.36, S.z], [1.38, F + 2.44, S.z], .10, .015, pipe, 12, D); for (const q of [-.04, .04]) k.pole([1.38 + q, F + 2.30, S.z], [1.38 + q, F + 2.38, S.z], .006, .006, pipe, 4, D);
      k.pole([S.x - .06, F + .77, S.z - .10], [S.x - .06, F + .90, S.z - .10], .078, .070, 0x2f6fa0, 14, D); k.pole([S.x - .135, F + .84, S.z - .10], [S.x - .185, F + .90, S.z - .13], .012, .009, 0x2f6fa0, 7, D);      // his kettle
      for (let i = 0; i < 7; i++) { const a = i % 4, b = i >> 2; k.pole([S.x - .10 + a * .095 + b * .04, F + .055 + b * .085, S.z - .40], [S.x - .10 + a * .095 + b * .04, F + .055 + b * .085, S.z - .74], .046, .046, 0xa07a50, 9, { kind: 'bark', bare: 1 }); }
    }, solidMat()); make('stove', 722, P.left, k => { k.box(.014, .68, .72, 0xc3c9cc, 1.108, 1.93, pane(2), 0, 0, 0, { kind: 'steel', worn: .42 }); for (const [a, b] of [[.3, .32], [.3, -.32], [-.3, .32], [-.3, -.32]]) k.box(.022, .03, .03, 0x4b4844, 1.106, 1.93 + a, pane(2) + b, .3, 0, 0, D); });

    make('bed', 731, g, k => {
      const z0 = -1.05, z1 = -2.95; for (const z of [-1.2, -2.0, -2.8]) { k.box(.66, .17, .28, 0xb08850, .70, F + .085, z, 0, (k.r() - .5) * .06, 0, { vary: .2 }); k.box(.60, .10, .24, 0x8a6a40, .70, F + .09, z); } for (let i = 0; i < 6; i++) k.box(.115, .022, 1.86, 0xc09a66, .40 + i * .124, F + .185, (z0 + z1) / 2, 0, 0, 0, { vary: .25 });
      k.box(.76, .15, 1.84, 0xe9e6da, .71, F + .275, (z0 + z1) / 2, 0, 0, 0, { kind: 'canvas' }); for (const z of [-1.5, -2.0, -2.5]) k.box(.765, .152, .012, 0x7f9fb8, .71, F + .275, z, 0, 0, 0, { kind: 'canvas', sharp: 1 });
      k.box(.50, .10, .30, 0xf6f1e4, .72, F + .395, -1.24, .10, .06, 0, { kind: 'canvas' }); k.box(.79, .055, 1.18, 0xc4402e, .705, F + .372, -2.28, 0, .012, 0, { kind: 'canvas' }); k.box(.06, .20, 1.16, 0xc4402e, .315, F + .295, -2.28, 0, 0, .06, { kind: 'canvas' }); k.box(.80, .062, .12, 0xf3ead2, .705, F + .374, -1.72, 0, .012, 0, { kind: 'canvas' });
      // one for him too, on the floor
      k.box(.62, .035, .78, 0x2f6fa0, -.12, F + .02, -.62, 0, .14, 0, { kind: 'canvas' }); k.box(.50, .030, .62, 0x5f9fc4, -.10, F + .050, -.60, 0, -.10, 0, { kind: 'canvas' });
    });

    const T = { x: -.84, z: -1.95 }; make('radio', 741, g, k => {
      for (const z of [-.42, .42]) { for (const y of [.09, .27, .45]) k.box(.40, .13, .02, 0xb08850, T.x, F + y, T.z + z, 0, 0, 0, { vary: .22 }); for (const x of [-.18, .18]) k.box(.03, .54, .03, 0x8a6a40, T.x + x, F + .27, T.z + z); } for (const x of [-.13, 0, .13]) k.box(.128, .024, 1.26, 0xc09a66, T.x + x, F + .56, T.z, 0, 0, 0, { vary: .22 });
      // an old two way radio, a lamp glass, a mug and the map
      k.box(.26, .20, .40, 0x4a6a5c, T.x - .03, F + .675, T.z + .10, 0, 0, 0, { kind: 'steel', worn: .22 }); k.box(.012, .055, .15, 0xd9b566, T.x + .103, F + .715, T.z + .19, 0, 0, 0, { kind: 'plain' }); for (const z of [-.02, .06]) k.pole([T.x + .10, F + .645, T.z + z + .14], [T.x + .135, F + .645, T.z + z + .14], .024, .022, 0x1f1d1b, 12, { kind: 'rubber' }); for (let i = 0; i < 6; i++) k.box(.008, .010, .13, 0x1d1c1a, T.x + .102, F + .625 + i * .021, T.z - .01, 0, 0, 0, { kind: 'plain', sharp: 1 });
      k.box(.20, .004, .30, 0xf6efd8, T.x + .02, F + .575, T.z - .36, 0, .25, 0, { kind: 'canvas', sharp: 1 }); k.pole([T.x + .08, F + .574, T.z + .46], [T.x + .08, F + .66, T.z + .46], .038, .040, 0x2f6fa0, 12, { kind: 'steel', worn: .15 });
      k.box(.006, .40, .56, 0xf3ead2, -1.085, 1.40, T.z - .02, 0, 0, 0, { kind: 'canvas', sharp: 1 }); for (const [y, z, w, h, r] of [[1.46, -.12, .34, .008, .3], [1.38, .05, .40, .008, -.5], [1.34, -.16, .20, .008, 1.1]]) k.box(.008, h, w, 0xd62d20, -1.082, y, T.z + z, r, 0, 0, { kind: 'canvas', sharp: 1 });
      for (let i = 0; i < 9; i++) k.pole([T.x - .10 + .03 * Math.sin(i), F + .78 + i * .05, T.z - .02 + i * .024], [T.x - .10 + .03 * Math.sin(i + 1), F + .83 + i * .05, T.z + .004 + i * .024], .005, .005, 0x1b1a19, 4, { kind: 'rubber', bare: 1 });
    }, solidMat()); make('radio', 742, P.roof, k => { k.pole([-.95, 2.55, -1.7], [-1.0, 5.1, -1.75], .018, .010, 0x8d8a84, 7, { kind: 'steel', worn: .3 }); for (const [h, w] of [[4.3, .42], [4.62, .34], [4.9, .24]]) k.pole([-.98 - w, h, -1.74], [-.98 + w, h, -1.74], .007, .007, 0x9b9892, 5, { kind: 'steel', worn: .2 }); for (const [x, z] of [[-.2, -3.0], [-.2, -.5]]) k.pole([-.98, 4.0, -1.74], [x, 2.80, z], .004, .004, 0x2a2927, 4, { kind: 'plain' }); }, solidMat());
    this.solid = { stove: [addRound(...at(S.x, S.z), .27, 1.2)], radio: [wall([T.x - .08, T.z - .6], [T.x - .08, T.z + .6], .7, .16)], bed: [] };
    R.hearth = { ...this.at(S.x - .245, S.z, F + .325) }; R.smoke = this.at(1.38, S.z, F + 2.5); R.bed = this.at(.70, -1.95); R.rug = this.at(-.12, -.62); this.set({});
  },

  /* Show what has been fixed, and nothing else. */
  set(fixed = {}) {
    this.fixed = { ...fixed }; for (const k in this.nodes) { for (const m of this.nodes[k]) m.visible = !!fixed[k]; for (const s of this.solid[k] || []) s.on = !!fixed[k]; } this.bedFloor.on = !!fixed.bed; this.nodes.windows[0].visible = !!fixed.windows;
    const R = this.room; R.draft = fixed.windows ? .26 : .62; R.light.door[2] = fixed.windows ? .70 : .82; Build.lit = null;
  },
  /* The words for the pad and for the spot itself. */
  words(k) { const [name, , cost] = this.WORK[k]; return `${name}: ${Pack.words(cost)}`; },
  fix(k) { this.set({ ...this.fixed, [k]: 1 }); Wild.home = this.home; const p = this.at(...this.WORK[k][4]); Man.act(1.1, k === 'bed' ? 'kneel' : '', 'reach'); (k === 'stove' ? Sound.clunk : k === 'radio' ? Sound.click : Sound.cloth).call(Sound, p.x, p.z); if (k === 'stove') this.light(0); FX.dust(p.x, p.y + 1, p.z, 5, false); if (Dog.b && gap(Dog.b, Man.b) < 6) Dog.happy = Math.max(Dog.happy, .6); if (this.onFix) this.onFix(k); },
  /* The stove is a fire like any other, but it burns slowly. fuel: hours. */
  fire: null, light(fuel) { const H = this.room.hearth; if (Wild.on) this.fire = Wild.addFire(H.x, H.z, { y: H.y, fuel, den: true, ring: false, logs: false, size: .3, power: .5, smoky: false, smoke: this.room.smoke }); return this.fire; },
};
