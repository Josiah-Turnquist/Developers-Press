'use strict';
/* The man and the thieves: clothes, faces, and how they walk, run, kneel, sit and carry. */

const MAN_BONES = {
  hips: [null, 0, .98, 0], belly: ['hips', 0, 1.10, 0], chest: ['belly', 0, 1.26, -.005], neck: ['chest', 0, 1.50, -.01], head: ['neck', 0, 1.585, .005],
  ...both('armU', ['chest', .185, 1.435, -.01]), ...both('armL', ['*armU', .225, 1.165, -.02]), ...both('hand', ['*armL', .245, .92, .02]),
  ...both('legU', ['hips', .095, .94, 0]), ...both('legL', ['*legU', .105, .52, .012]), ...both('foot', ['*legL', .11, .10, -.02]),
};
const OUTFITS = {
  man: { coat: 0x5d5945, trim: 0xcdbd9c, pants: 0x33373c, boots: 0x3a2c22, cap: 0x9c3527, capRim: 0x82291e, hair: 0x3f2b1f, skin: 0xc58c67, beard: 1, pack: 1, glove: 0x54412f, long: .5 },
  manOld: { coat: 0x5a5a50, trim: 0xc9c0ae, pants: 0x3b4046, boots: 0x3a2c22, cap: 0x8c4336, capRim: 0x74352a, hair: 0xb8b2a8, skin: 0xc08a68, beard: 1, pack: 0, glove: 0xc08a68, long: .5 },
  thief1: { coat: 0x37322e, trim: 0x2a2624, pants: 0x3a3632, boots: 0x1f1a17, hat: 0x26221f, band: 0x57504a, hair: 0x2a211b, skin: 0xb98868, beard: 0, mask: 0x4b5a4a, long: 1, glove: 0x2a2421 },
  thief2: { coat: 0x5a4a38, trim: 0x44382b, pants: 0x2f3138, boots: 0x2a211a, hat: 0x3c3128, band: 0x1d1916, hair: 0x5c3a22, skin: 0xc79673, beard: 1, long: 1, glove: 0x3a2e24 },
  thief3: { coat: 0x454a50, trim: 0x33373c, pants: 0x40382f, boots: 0x211b17, hat: 0x55504a, band: 0x2a2725, hair: 0x1f1a17, skin: 0xa87a5a, beard: 0, mask: 0x6a4a34, long: 0, glove: 0x25211e },
};
const manIds = {}; Object.keys(MAN_BONES).forEach((n, i) => manIds[n] = i);
const bodyCache = {};
function dress(name) {
  if (bodyCache[name]) return bodyCache[name];
  const o = OUTFITS[name], parts = [], fat = [0, 0, 1, 1.22];
  const piece = (blobs, color, cell = .021, soft = .05) => parts.push({ skin: sculpt(blobs, { cell, soft, bones: manIds, joints: MAN_BONES, blend: .03 }), color });
  piece([
    { a: [0, 1.04, 0], b: [0, 1.22, 0], r: [.158, .162], bone: 'belly', thin: fat }, { a: [0, 1.23, 0], b: [0, 1.38, -.005], r: [.168, .15], bone: 'chest', thin: fat },
    { a: [.05, 1.405, -.008], b: [.165, 1.42, -.01], r: [.09, .078], bone: 'chest', both: true, k: .06 },
    { a: [0, 1.02, 0], b: [0, o.long ? .80 : .90, 0], r: [.158, o.long ? .19 : .172], bone: 'hips', thin: fat },
    ...(o.long ? [{ a: [.06, .86, -.015], b: [.1, o.long < 1 ? .74 : .56, o.long < 1 ? 0 : -.035], r: [.12, .105], bone: 'legU', both: true, k: .06 }] : []),
    { a: [.185, 1.42, -.01], b: [.225, 1.18, -.02], r: [.074, .059], bone: 'armU', both: true, k: .03 }, { a: [.225, 1.165, -.02], b: [.244, .955, .015], r: [.057, .05], bone: 'armL', both: true, k: .02 },
  ], (c, x, y, z) => { c.set(o.coat); const seam = Math.abs(x) < .009 && z > 0 && y > .9 ? .62 : 1; c.multiplyScalar(seam * (y < .95 ? .9 : 1) * (.96 + .08 * noise(x * 9, y * 9 + z * 5))); }, .0205);
  piece([
    { a: [.058, 1.468, .05], b: [.082, 1.492, -.03], r: [.038, .042], bone: 'chest', both: true }, { a: [0, 1.50, -.078], b: [.05, 1.498, -.062], r: [.044, .042], bone: 'chest', both: true },
    { a: [.045, 1.45, .085], b: [.02, 1.33, .142], r: [.034, .02], bone: 'chest', both: true },
  ], o.trim, .016, .03);
  piece([{ a: [0, .985, 0], b: [0, .93, 0], r: [.14, .13], bone: 'hips', thin: [0, 0, 1, 1.15] }, { a: [.085, .92, 0], b: [.105, .53, .012], r: [.09, .064], bone: 'legU', both: true, k: .03 }, { a: [.105, .52, .012], b: [.11, .16, -.015], r: [.0625, .054], bone: 'legL', both: true, k: .02 }], o.pants, .021);
  piece([{ a: [.11, .27, -.012], b: [.11, .12, -.02], r: [.06, .053], bone: 'legL', both: true }, { a: [.11, .075, -.035], b: [.112, .045, .095], r: [.05, .045], bone: 'foot', both: true, k: .04 }, { a: [.112, .03, -.05], b: [.112, .022, .11], r: [.034, .034], bone: 'foot', both: true, k: .02 }], o.boots, .017, .03);
  piece([{ a: [.247, .905, .022], b: [.25, .848, .04], r: [.037, .031], bone: 'hand', both: true }, { a: [.236, .89, .05], b: [.225, .855, .072], r: [.016, .013], bone: 'hand', both: true, k: .012 }], o.glove, .0125, .015);
  piece([
    { a: [0, 1.665, .002], r: .104, bone: 'head' }, { a: [0, 1.62, .038], b: [0, 1.575, .046], r: [.08, .055], bone: 'head' }, { a: [0, 1.642, .112], b: [0, 1.616, .126], r: [.0135, .0185], bone: 'head', k: .014 },
    { a: [.099, 1.635, .0], b: [.101, 1.612, .004], r: [.022, .016], bone: 'head', both: true, k: .01, thin: [1, 0, 0, 1.8] }, { a: [0, 1.47, -.012], b: [0, 1.57, .0], r: [.064, .06], bone: 'neck' },
  ], o.skin, .0125, .03);
  const hair = [{ a: [0, 1.683, -.022], r: .104, bone: 'head' }, { a: [0, 1.61, -.066], r: .066, bone: 'head' }, { a: [.086, 1.655, -.012], b: [.086, 1.615, .012], r: [.03, .02], bone: 'head', both: true }, { a: [.018, 1.686, .1], b: [.05, 1.683, .086], r: [.0105, .008], bone: 'head', both: true, k: 0 }];
  if (o.beard) hair.push({ a: [0, 1.562, .062], b: [0, 1.545, .075], r: [.06, .042], bone: 'head' }, { a: [.05, 1.578, .055], b: [.082, 1.628, .014], r: [.036, .022], bone: 'head', both: true }, { a: [.012, 1.6, .122], b: [.042, 1.588, .104], r: [.0155, .012], bone: 'head', both: true, k: .01 });
  piece(hair, (c, x, y) => c.set(o.hair).multiplyScalar(.85 + .3 * Math.abs(noise(x * 40, y * 40))), .013, .022);
  if (o.mask) piece([{ a: [0, 1.60, .05], b: [0, 1.545, .07], r: [.083, .06], bone: 'head' }, { a: [.06, 1.60, .03], b: [.07, 1.59, -.03], r: [.045, .04], bone: 'head', both: true }], o.mask, .015, .03);
  return bodyCache[name] = joinSkins(parts);
}
function hatShape(color, band) {
  const k = new Kit(8), n = 28, at = (a, r, y, zs = 1.12) => [Math.sin(a) * r, y, Math.cos(a) * r * zs], curl = a => .062 * Math.pow(Math.abs(Math.sin(a)), 2.6) - .012 * Math.abs(Math.cos(a));
  const rings = [[.118, 1.707, 0], [.112, 1.765, 0], [.098, 1.822, 0], [.07, 1.838, 0]];
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU, b = (i + 1) / n * TAU, dent = q => 1 - .16 * Math.pow(Math.max(0, Math.cos(q)), 6);
    for (let j = 0; j < 3; j++) {
      const [r1, y1] = rings[j], [r2, y2] = rings[j + 1], d = j === 2 ? 1 : 0, D = q => (j > 0 ? dent(q) : 1);
      k.face([at(a, r1 * D(a), y1), at(b, r1 * D(b), y1), at(b, r2 * dent(b), y2), at(a, r2 * dent(a), y2)], j === 0 ? band : color, { vary: .05 });
    }
    k.face([at(a, .07 * dent(a), 1.838), at(b, .07 * dent(b), 1.838), [0, 1.806, 0]], color, { vary: .05 });
    const e1 = at(a, .205, 1.704 + curl(a)), e2 = at(b, .205, 1.704 + curl(b)), m1 = at(a, .155, 1.700 + curl(a) * .35), m2 = at(b, .155, 1.700 + curl(b) * .35), i1 = at(a, .1, 1.706), i2 = at(b, .1, 1.706);
    k.face([i1, m1, m2, i2], color, { vary: .05 }); k.face([m1, e1, e2, m2], color, { vary: .05 });
  }
  return k.shape();
}
/* A knitted wool cap with a folded edge. */
function capShape(color, rim) {
  const k = new Kit(12), n = 30, at = (a, r, y, low = 0) => [Math.sin(a) * r, y - low * (.5 - .5 * Math.cos(a)), Math.cos(a) * r * 1.12 - .008];
  const rings = [[.122, 1.692, 1], [.127, 1.712, 1], [.123, 1.744, .8], [.116, 1.745, .8], [.115, 1.778, .4], [.098, 1.812, .2], [.062, 1.834, 0], [0, 1.840, 0]];
  for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < n; i++) {
    const a = i / n * TAU, b = (i + 1) / n * TAU, [r1, y1, l1] = rings[j], [r2, y2, l2] = rings[j + 1], c = new THREE.Color(j < 3 ? rim : color).multiplyScalar(i % 2 ? .84 : 1.06);
    const f = [at(a, r1, y1, l1 * .034), at(b, r1, y1, l1 * .034), at(b, r2, y2, l2 * .034), at(a, r2, y2, l2 * .034)]; k.face(r2 ? f : f.slice(0, 3), c, { vary: .05 });
  }
  return k.shape();
}
function packShape() {
  const k = new Kit(4);
  k.lump(.17, 0x474d3f, 0, 1.235, -.235, { flat: 1.28, rough: .1, detail: 2 }); k.lump(.095, 0x3f4538, 0, 1.15, -.36, { flat: .9, rough: .08 }); k.box(.27, .05, .2, 0x3a4034, 0, 1.40, -.25, .12);
  k.pole([-.22, 1.475, -.225], [.22, 1.475, -.225], .07, .07, 0x5f676c, 10); k.pole([-.225, 1.475, -.225], [.225, 1.475, -.225], .03, .03, 0x8b9298, 8);
  for (const s of [-1, 1]) { k.pole([s * .12, 1.40, -.235], [s * .12, 1.55, -.215], .074, .074, 0x2c241d, 8); k.pole([s * .105, 1.455, .09], [s * .12, 1.51, -.05], .014, .014, 0x3a2c22, 5); k.pole([s * .105, 1.455, .09], [s * .135, 1.15, .11], .014, .014, 0x3a2c22, 5); k.pole([s * .135, 1.15, .11], [s * .15, 1.12, -.08], .014, .014, 0x3a2c22, 5); }
  // a coil of rope on one side. The axe on the other side is its own piece, so he can take it out
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, b = (i + 1) / 12 * TAU; for (const o of [0, .022]) k.pole([.205 + o, 1.22 + Math.cos(a) * .1, -.25 + Math.sin(a) * .075], [.205 + o, 1.22 + Math.cos(b) * .1, -.25 + Math.sin(b) * .075], .0135, .0135, 0xa38a5c, 5); }
  return k.shape();
}
function packAxeShape() { const k = new Kit(4); k.pole([-.2, 1.02, -.3], [-.2, 1.5, -.24], .014, .013, 0x8a6a44, 6); k.box(.03, .085, .15, 0x6f757a, -.2, 1.475, -.275, -.12); k.box(.012, .1, .05, 0xa9b0b5, -.2, 1.477, -.365, -.12); return k.shape(); }
function rifleShape() {
  const k = new Kit(2);
  k.pole([0, 0, .12], [0, .012, .78], .0125, .010, 0x2c2e33, 6); k.box(.032, .055, .26, 0x5a3a22, 0, -.012, .02); k.box(.035, .10, .26, 0x5a3a22, 0, -.055, -.22, .22); k.box(.028, .045, .3, 0x6a4428, 0, -.02, .28); k.box(.03, .05, .12, 0x33353a, 0, .012, .03);
  return k.shape();
}
function lanternShape() {
  const k = new Kit(2);
  k.pole([0, -.30, 0], [0, -.27, 0], .06, .05, 0x3a3530, 8); k.pole([0, -.27, 0], [0, -.15, 0], .042, .042, 0xffd58a, 8, { vary: 0 }); k.pole([0, -.15, 0], [0, -.11, 0], .05, .025, 0x3a3530, 8);
  for (const s of [-1, 1]) k.pole([s * .055, -.28, 0], [s * .045, -.06, 0], .005, .005, 0x3a3530, 4);
  k.pole([-.045, -.06, 0], [.045, -.06, 0], .005, .005, 0x3a3530, 4);
  return k.shape();
}

/* Arm shapes: [shoulder swing, shoulder out, shoulder twist, elbow bend]. Minus means forward. */
const ARMS = {
  easy: { L: [0, .08, 0, -.18], R: [0, .08, 0, -.18] },
  pet: { L: [-.75, .12, 0, -.95], R: [-1.02, -.1, 0, -.22] },
  carry: { L: [-.62, -.12, .2, -1.28], R: [-.62, -.12, .2, -1.28] },
  whistle: { L: [.05, .1, 0, -.3], R: [-1.02, .3, .55, -2.12] },
  warm: { L: [-.95, -.12, 0, -.52], R: [-.95, -.12, 0, -.52] },
  knees: { L: [-.92, .02, 0, -.62], R: [-.92, .02, 0, -.62] },
  aim: { L: [-1.36, -.42, .1, -.32], R: [-1.12, .32, .5, -1.32] },
  hold: { L: [-.55, -.1, .2, -1.2], R: [-.3, .12, .2, -1.0] },
  point: { L: [0, .08, 0, -.2], R: [-1.5, -.05, 0, -.06] },
  reach: { L: [-1.25, 0, 0, -.25], R: [-1.35, 0, 0, -.2] },
  fold: { L: [-.35, -.1, .5, -1.5], R: [-.35, -.1, .5, -1.4] },
  lamp: { L: [0, .08, 0, -.2], R: [-.95, .1, 0, -.42] },
  hug: { L: [-1.0, -.32, .3, -1.0], R: [-1.0, -.32, .3, -1.0] },
  up: { L: [-2.5, -.26, .2, -.75], R: [-2.65, -.2, .2, -.55] },
  down: { L: [-.95, -.3, .2, -.12], R: [-1.05, -.22, .2, -.1] },
  shield: { L: [-.45, -.18, .5, -1.62], R: [-1.72, -.42, .3, -1.15] },
  torch: { L: [0, .08, 0, -.25], R: [-1.35, .3, 0, -.75] },
};
const STANCES = {   // hip drop, lean, feet [z, x] left and right, rise of the heel
  crouch: { drop: .27, lean: .52, L: [.12, .03], R: [-.14, .03], heel: [0, .4] },
  kneel: { drop: .46, lean: .28, L: [.26, .02], R: [-.36, .02], heel: [0, 1.35] },
  sit: { drop: .845, lean: .1, L: [.56, .07], R: [.60, .08], heel: [-.1, -.1] },
  step: { drop: .52, lean: .16, L: [.44, .04], R: [.48, .05], heel: [0, 0] },
  bend: { drop: .2, lean: 1.0, L: [.1, .02], R: [-.1, .02], heel: [0, .2] },
};

class Person {
  constructor(outfit) {
    this.outfit = OUTFITS[outfit];
    this.root = new THREE.Group(); this.tip = new THREE.Group(); this.root.add(this.tip);
    const c = skinnedCopy(dress(outfit), plainMat({ round: 1, snow: .45 }), MAN_BONES);
    this.skin = c.mesh; this.bone = c.by; this.rest = c.rest; this.tip.add(this.skin);
    const onHead = (geo, name) => { const m = new THREE.Mesh(geo, plainMat({ twoSided: 1, snow: .16 })), r = this.rest[name]; m.position.set(-r.x, -r.y, -r.z); m.castShadow = true; this.bone[name].add(m); return m; };
    this.hat = onHead(shapeOnce('hat' + outfit, () => (this.outfit.cap ? capShape(this.outfit.cap, this.outfit.capRim) : hatShape(this.outfit.hat, this.outfit.band))), 'head');
    if (this.outfit.pack) { this.pack = onHead(shapeOnce('pack', packShape), 'chest'); this.packAxe = onHead(shapeOnce('packaxe', packAxeShape), 'chest'); }
    for (const s of [1, -1]) { const e = new THREE.Mesh(shapeOnce('ball', () => new THREE.SphereGeometry(1, 18, 14)), paint(new THREE.MeshPhongMaterial({ color: 0x16110d, shininess: 90, specular: 0x666666 }), { key: 'nose' })); e.scale.set(.0105, .0125, .008); e.position.set(s * .034, 1.655 - 1.585, .1 - .005); this.bone.head.add(e); }
    this.x = 0; this.z = 0; this.y = 0; this.yaw = 0; this.speed = 0; this.turning = 0; this.phase = 0; this.t = Math.random() * 40; this.moving = 0; this.running = 0; this.air = 0; this.airSpeed = 0;
    this.stance = {}; this.stanceGoal = {}; for (const s in STANCES) this.stance[s] = this.stanceGoal[s] = 0;
    this.arms = {}; this.armsGoal = {}; for (const a in ARMS) this.arms[a] = this.armsGoal[a] = 0; this.arms.easy = this.armsGoal.easy = 1;
    this.held = []; this.lie = 0; this.lieGoal = 0; this.lookAt = null; this.lookYaw = 0; this.lookPitch = 0; this.throwT = -1; this.flinch = 0; this.cold = 0; this.stepped = null; this.limp = 0;
    this.bone.head.rotation.order = this.bone.neck.rotation.order = 'YXZ';
    const r = this.rest, d = (a, b) => [b.y - a.y, b.z - a.z], ang = v => Math.atan2(v[1], -v[0]);
    const u = d(r.legUL, r.legLL), l = d(r.legLL, r.footL);
    this.leg = { l1: Math.hypot(...u), l2: Math.hypot(...l), a1: ang(u), a2: ang(l), foot: [-.10, .10] };
    this.inv = new THREE.Matrix4();
  }
  put(x, z, yaw = this.yaw) { this.x = x; this.z = z; this.yaw = yaw; this.y = groundY(x, z); return this; }
  stand(name) { for (const s in this.stanceGoal) this.stanceGoal[s] = s === name ? 1 : 0; this.posed = name || ''; return this; }
  hands(name = 'easy') { for (const a in this.armsGoal) this.armsGoal[a] = a === name ? 1 : 0; this.handsPose = name; return this; }
  snap() { for (const s in this.stance) this.stance[s] = this.stanceGoal[s]; for (const a in this.arms) this.arms[a] = this.armsGoal[a]; this.lie = this.lieGoal; return this; }
  /* Put something in a hand. Long things such as a rifle or a hanging lantern keep their own direction: up is how far the front end points up. */
  hold(mesh, hand = 'R', up = null) { this.bone['hand' + hand].add(mesh); mesh.position.set(0, -.045, .02); mesh.castShadow = true; if (up !== null) this.held.push({ mesh, bone: this.bone['hand' + hand], up, turn: 0 }); return mesh; }

  update(dt) {
    this.t += dt;
    const B = this.bone, v = this.speed, t = this.t;
    this.moving += (part(.05, .5, v + Math.abs(this.turning) * .12) - this.moving) * ease(11, dt);
    this.running += (part(2.2, 4.4, v) - this.running) * ease(8, dt);
    const m = this.moving, run = this.running, go = Math.max(v, Math.abs(this.turning) * .22), stride = lerp(.7 + .5 * v, 1.25 + .3 * v, run), duty = lerp(.62, .36, run);
    this.phase = (this.phase + dt * go / stride) % 1;
    const p = this.phase * TAU, sw = Math.sin(p) * m;
    let drop = 0, lean = 0, posed = 0; const F = { L: [0, 0], R: [0, 0] }, heel = [0, 0];
    for (const s in this.stance) {
      this.stance[s] += (this.stanceGoal[s] - this.stance[s]) * ease(8, dt); const w = this.stance[s]; if (w < .003) continue;
      const q = STANCES[s]; posed += w; drop += q.drop * w; lean += q.lean * w; heel[0] += q.heel[0] * w; heel[1] += q.heel[1] * w;
      for (const f of ['L', 'R']) { F[f][0] += q[f][0] * w; F[f][1] += q[f][1] * w; }
    }
    this.flinch = Math.max(0, this.flinch - dt * 2.2);
    const bob = m * lerp(.014, .045, run) * Math.cos(p * 2 + lerp(0, .9, run)), breath = Math.sin(t * 1.7) * .006, shiver = this.cold * Math.sin(t * 38) * .014;
    const hipY = .98 - drop - m * lerp(.02, .075, run) + bob - this.flinch * .1, fwd = lean + m * lerp(.05, .27, run) + this.flinch * .4;
    this.root.position.set(this.x, this.y + this.air, this.z); this.root.rotation.y = this.yaw;
    this.lie += (this.lieGoal - this.lie) * ease(3, dt);
    this.tip.rotation.x = -Math.PI / 2 * this.lie; this.tip.position.set(0, .13 * this.lie, .8 * this.lie);
    B.hips.position.set(0, hipY, -fwd * .1 - (this.stance.sit > .1 ? .1 * this.stance.sit : 0));
    B.hips.rotation.set(fwd * .35, -sw * lerp(.1, .2, run), clamp(-this.turning * v * .012, -.12, .12) + sw * .03);
    B.belly.rotation.set(fwd * .33 + breath, sw * lerp(.08, .16, run), 0);
    B.chest.rotation.set(fwd * .32 + breath, sw * lerp(.1, .22, run) + shiver, -sw * .02);
    let yaw = 0, pitch = 0;
    if (this.lookAt) { const L = this.lookAt, d = far(this.x, this.z, L.x, L.z); yaw = clamp(turnGap(this.yaw, headingTo(this.x, this.z, L.x, L.z)), -1.2, 1.2); pitch = clamp(-Math.atan2(L.y - (this.y + 1.62 - drop), Math.max(d, .2)), -.7, .85); }
    this.lookYaw += (yaw - this.lookYaw) * ease(6, dt); this.lookPitch += (pitch - this.lookPitch) * ease(6, dt);
    B.neck.rotation.set(-fwd * .45 + this.lookPitch * .4, this.lookYaw * .4, 0); B.head.rotation.set(-fwd * .5 + this.lookPitch * .6, this.lookYaw * .6 + shiver, 0);

    // arms
    const A = { L: [0, 0, 0, 0], R: [0, 0, 0, 0] }; let sum = 0;
    for (const a in this.arms) { this.arms[a] += (this.armsGoal[a] - this.arms[a]) * ease(9, dt); const w = this.arms[a]; if (w < .003) continue; sum += w; for (const f of ['L', 'R']) for (let i = 0; i < 4; i++) A[f][i] += ARMS[a][f][i] * w; }
    const free = this.arms.easy / Math.max(sum, .01);
    if (this.throwT >= 0) { this.throwT += dt; const u = this.throwT; if (u > .75) this.throwT = -1; const w = u < .28 ? smooth(0, .28, u) : 1 - smooth(.42, .75, u); A.R[0] = lerp(A.R[0], u < .28 ? 1.5 * smooth(0, .28, u) : lerp(1.5, -2.1, smooth(.28, .42, u)), Math.max(w, .01)); A.R[3] = lerp(A.R[3], u < .28 ? -1.3 : -.3, w); }
    for (const [f, s] of [['L', 1], ['R', -1]]) {
      const swing = -s * Math.sin(p) * m * lerp(.42, .85, run) * free;
      B['armU' + f].rotation.set(A[f][0] / sum + swing - fwd * .35 * free, s * -A[f][2] / sum, s * (A[f][1] / sum + run * m * .06 * free));
      B['armL' + f].rotation.set(A[f][3] / sum - m * free * lerp(.12, 1.15, run) + Math.min(0, swing) * .4 * free, 0, 0);
    }

    // legs
    B.hips.updateMatrix(); this.inv.copy(B.hips.matrix).invert();
    const G_ = this.leg, reach = Math.min(stride * duty * .5, .44) * m, c = Math.cos(this.yaw), s_ = Math.sin(this.yaw);
    for (const [f, side, off, hi] of [['L', 1, 0, 0], ['R', -1, .5, 1]]) {
      const q = (this.phase + off) % 1, on = q < duty, u = on ? q / duty : (q - duty) / (1 - duty), e = u * u * (3 - 2 * u);
      let z = (on ? lerp(reach, -reach, u) : lerp(-reach, reach, e)) + F[f][0], lift = (on ? 0 : Math.sin(u * Math.PI) * lerp(.07, .17, run)) * m, x = side * (.10 + F[f][1] - .025 * m);
      let fold = on ? (u > .55 ? (u - .55) * 2.2 : u < .2 ? -(.2 - u) * 1.6 : 0) * m : (Math.sin(Math.min(1, u * 1.3) * Math.PI) * lerp(.5, 1.1, run) + (1 - e) * .95 - e * .32) * m;
      fold = lerp(fold, 0, Math.min(1, posed) * (1 - m)) + heel[hi];
      if (this.air) { lift += .12; fold += .5; z += f === 'L' ? .16 : -.1; }
      const wx = this.x + x * c + z * s_, wz = this.z - x * s_ + z * c; let y = lift; if (!this.air && this.lie < .3) y += clamp(groundY(wx, wz) - this.y, -.45, .45);
      if (m > .4 && on !== this['on' + f]) { this['on' + f] = on; if (on && this.stepped) this.stepped(f, wx, wz); }
      const cf = Math.cos(fold), sf = Math.sin(fold), W = tmpV.set(x, y - (G_.foot[0] * cf - G_.foot[1] * sf), z + .08 - (G_.foot[0] * sf + G_.foot[1] * cf)).applyMatrix4(this.inv);
      const P = B['legU' + f].position, ry = W.y - P.y, rz = W.z - P.z, D = clamp(Math.hypot(ry, rz), .1, G_.l1 + G_.l2 - .002), dir = Math.atan2(rz, -ry), a = Math.acos(clamp((G_.l1 ** 2 + D * D - G_.l2 ** 2) / (2 * G_.l1 * D), -1, 1)), au = dir + a;
      const al = Math.atan2(Math.sin(dir) * D - Math.sin(au) * G_.l1, Math.cos(dir) * D - Math.cos(au) * G_.l1), ux = G_.a1 - au, lx = G_.a2 - al - ux;
      B['legU' + f].rotation.set(ux, 0, clamp((W.x - side * .11) / .84, -.5, .5) + side * .05 * this.stance.sit); B['legL' + f].rotation.x = lx; B['foot' + f].rotation.x = fold - B.hips.rotation.x - ux - lx;
    }
    if (this.held.length) this.steady();
  }
  /* Turn held things the right way after the arms have moved. */
  steady() {
    for (const h of this.held) {
      if (!h.mesh.visible) continue;
      h.bone.updateWorldMatrix(true, false); h.bone.matrixWorld.decompose(tmpV, tmpQ, scrap);
      h.mesh.quaternion.setFromEuler(tmpE.set(-h.up, this.yaw + h.turn, 0, 'YXZ')).premultiply(tmpQ.invert());
    }
  }
  drop() { this.root.removeFromParent(); this.skin.skeleton.dispose(); }
}
const scrap = new V3();
