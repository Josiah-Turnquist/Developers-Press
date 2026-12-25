'use strict';
/* Things people wear and carry: hats, the pack, the axe, the rifle, the lantern. */

/* Points along a bent line, spaced evenly, so patterns do not stretch. */
function evenly(pts, n) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => new V3(p[0], p[1], 0)), false, 'centripetal'); return c.getSpacedPoints(n).map(q => [Math.max(0, q.x), q.y]);
}

/* A knitted wool cap with a folded edge, a little loose at the top. Bottom of the fold is at height 0. */
function capShape(color, rim) {
  const c = new Cloth(), lit = linear(color), dark = linear(rim), fold = evenly([[.0930, .012], [.0970, .001], [.1025, .0005], [.1058, .010], [.1070, .028], [.1062, .046], [.1035, .0555], [.0995, .0570], [.0975, .0535]], 26), crown = evenly([[.0965, .050], [.0985, .068], [.0975, .086], [.0915, .106], [.0790, .123], [.0600, .1355], [.0370, .1435], [.0160, .1470], [0, .1475]], 34);
  const low = q => { const a = Math.atan2(q.x, q.z); return .020 * Math.cos(a) + .004 * Math.cos(a * 2); };
  const bend = (q, top) => { const w = 1 - part(.03, .12, q.y), a = Math.atan2(q.x, q.z), y = q.y; q.y += low(q) * (.35 + .65 * w); const t = part(.07, .148, y) * top; q.z -= .017 * t; q.x += .006 * t; const k = (cloudy(q.x * 22 + 3, y * 30, q.z * 22) - .5) * .010 * part(.06, .10, y) * top; q.x += Math.sin(a) * k; q.z += Math.cos(a) * k; q.y -= .006 * part(.10, .14, y) * cloudy(q.x * 30, 2, q.z * 30); };
  c.spin(crown, 72, lit, 'knit', { deep: 1.16, size: [96, 27], bend: q => bend(q, 1) }); c.spin(fold, 72, dark, 'knit', { deep: 1.16, size: [96, 19], bend: q => bend(q, 0) });
  return sew([c.done()]);
}

/* A scuffed plastic hard hat: three ribs over the top, a short brim that is longer in front, and a strip of tape around it. */
function hardHat(color, tape) {
  const c = new Cloth(), lit = linear(color), dome = evenly([[.1130, .004], [.1150, .022], [.1135, .046], [.1065, .072], [.0900, .096], [.0620, .113], [.0300, .1205], [0, .1215]], 34), scuffed = (u, v) => .66 + .46 * cloudy(u * 9, v * 6, 4);
  c.spin(dome, 84, lit, 'leather', { deep: 1.20, shade: scuffed, bend: q => { const up = smooth(.030, .080, q.y); for (const x of [-.032, 0, .032]) q.y += .0070 * up * Math.exp(-Math.pow((q.x - x) / .0095, 4)); } });
  const brim = [[0, .004], [.3, .001], [1, -.004], [1.04, -.002], [1, .000], [.3, .006], [0, .011]]; c.sheet(84, brim.length - 1, (u, v) => { const a = u * TAU, [t, y] = brim[Math.round(v * (brim.length - 1))], f = Math.pow(Math.max(0, Math.cos(a)), 3), r = .112 + (.011 + .040 * f) * t; return new V3(Math.sin(a) * r, y - .013 * f * t * t - .004 * t, Math.cos(a) * r * 1.20); }, lit, 'leather', { shade: scuffed });
  c.spin([[.1152, .013], [.1168, .014], [.1163, .034], [.1148, .035]], 84, linear(tape), 'cotton', { deep: 1.20, shade: (u, v) => .7 + .4 * cloudy(u * 14, v, 9) }); return sew([c.done()]);
}
/* A ball cap with a lighter front, bent bill and all. */
function ballCap(color, front) {
  const c = new Cloth(), dome = evenly([[.0985, -.004], [.1000, .018], [.0985, .044], [.0905, .070], [.0735, .0905], [.0470, .1035], [.0200, .1080], [0, .1085]], 26), dirty = (u, v) => .74 + .36 * cloudy(u * 6, v * 7, 6);
  const part_ = (a0, a1, col) => c.sheet(Math.round((a1 - a0) * 12), 26, (u, v) => { const a = lerp(a0, a1, u), [r, y] = dome[Math.round(v * 26)], f = Math.pow(Math.max(0, Math.cos(a)), 2), up = part(.02, .08, y); return new V3(Math.sin(a) * r * (1 + .008 * Math.cos(a * 6) * part(.10, .03, y)), y + .011 * f * up * part(.108, .085, y), Math.cos(a) * r * 1.17 + .008 * f * up); }, linear(col), 'cotton', { shade: dirty });
  part_(-.95, .95, front); part_(.95, TAU - .95, color); const bill = [[0, .002], [.5, .0025], [.97, .0015], [1, 0], [.97, -.0020], [.5, -.0010], [0, -.0015]];
  c.sheet(36, bill.length - 1, (u, v) => { const a = lerp(-1.08, 1.08, u), [t, y] = bill[Math.round(v * (bill.length - 1))], long = .078 * Math.pow(Math.max(0, 1 - Math.pow(a / 1.08, 4)), .5), r = .098 + long * t, s = Math.sin(a); return new V3(s * r * (1 - .16 * t), y - .010 * t - .030 * s * s * (.25 + .75 * t), Math.cos(a) * r * 1.17); }, linear(color), 'cotton', { shade: dirty });
  c.spin([[.008, .1065], [.007, .1105], [0, .1115]], 12, linear(color), 'cotton'); return sew([c.done()]);
}

/* A curved wooden handle, thicker at the knob. Runs along z. */
const handle = (c, z0, z1, r, color, bow = 0, wide = 1.45) => c.tube(smoothPath([0, .2, .4, .6, .8, 1].map(t => [0, Math.sin(t * Math.PI) * bow, lerp(z0, z1, t)])), (u, w) => r * (1 + .35 * smooth(.10, .0, u) + .10 * smooth(.85, 1, u)) * (u < .004 ? .2 : 1) * (1 + (wide - 1) * Math.cos(w) ** 2 * .8), color, 'wood', 24, 10, [30, 1], 1);
/* The head of an axe, seen from the side: outline points [along the handle, down toward the edge], thick at the eye and thin at the edge. */
function blade(c, z, outline, steel, edge) {
  const k = new Kit(3), n = outline.length, side = s => outline.map(([a, b, t]) => [s * t, b, z + a]), L = side(1), R = side(-1), mid = outline.reduce((a, p) => [a[0] + p[0] / n, a[1] + p[1] / n], [0, 0]), cl = [.0165, mid[1], z + mid[0]], cr = [-.0165, mid[1], z + mid[0]];
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, sharp = outline[i][2] < .003 && outline[j][2] < .003; k.face([cl, L[i], L[j]], sharp ? edge : steel, { vary: .06 }); k.face([cr, R[j], R[i]], sharp ? edge : steel, { vary: .06 }); k.face([L[i], R[i], R[j], L[j]], sharp ? edge : steel, { vary: .04 }); }
  return c.kit(k, 'metal');
}
function axeShape() {
  const c = new Cloth(); handle(c, -.34, .375, .0132, 0x9a7146, .012);
  blade(c, .315, [[-.030, .034, .0150], [.030, .034, .0150], [.034, -.016, .0150], [.044, -.075, .0070], [.066, -.128, .0010], [.040, -.140, .0008], [0, -.144, .0008], [-.040, -.140, .0008], [-.058, -.128, .0010], [-.036, -.070, .0070], [-.032, -.016, .0150]], 0x5b6065, 0xc8cfd4);
  c.strap(u => new V3(Math.sin(u * TAU) * .017, .006 + Math.cos(u * TAU) * .021, .262), null, .030, .003, 0, 0x3a2a1e, 'leather', 16);
  return sew([c.done()]);
}
function rifleShape() {
  const c = new Cloth(), k = new Kit(2), wood = 0x6a4226;
  c.tube(smoothPath([[0, .012, .06], [0, .013, .4], [0, .014, .80]]), (u) => .0098 - .0018 * u, 0x34373c, 'metal', 4, 10); c.tube(smoothPath([[0, -.008, .08], [0, -.007, .4], [0, -.006, .74]]), .0078, 0x2c2e33, 'metal', 4, 8);
  c.tube(smoothPath([[0, .002, .055], [0, 0, .20], [0, .001, .40]]), (u, w) => (.0205 - .004 * u) * (u > .99 ? .6 : 1) * (1 + .12 * Math.cos(w)), wood, 'wood', 10, 10);
  c.sheet(16, 12, (u, v) => { const z = lerp(-.035, -.36, u), w = v * TAU, drop = -.002 - .072 * Math.pow(u, 1.25), tall = lerp(.0195, .056, Math.pow(u, 1.5)), wide = lerp(.0145, .0175, u) * (u > .99 ? .9 : 1); return new V3(Math.sin(w) * wide, drop + Math.cos(w) * tall, z); }, wood, 'wood', { size: [20, 1] });
  k.box(.030, .050, .115, 0x40444a, 0, .001, .012, 0, 0, 0, { vary: .03 }); k.box(.026, .012, .09, 0x4a4f55, 0, .030, .010); k.box(.030, .113, .008, 0x2a2622, 0, -.074, -.362, 0); k.box(.004, .010, .010, 0x222428, 0, .026, .785); k.box(.010, .008, .012, 0x222428, 0, .027, .20);
  k.box(.010, .026, .008, 0x2a2c30, 0, .036, -.052, .5); c.kit(k, 'metal');
  c.tube(smoothPath([[0, -.024, .040], [0, -.052, .036], [0, -.056, .006], [0, -.036, -.016], [0, -.050, -.040], [0, -.074, -.075], [0, -.062, -.100], [0, -.034, -.082], [0, -.026, -.050]]), .0036, 0x33363b, 'metal', 26, 6);
  for (const z of [.33, .70]) c.tube(u => new V3(Math.sin(u * TAU) * .0125, .003 + Math.cos(u * TAU) * .0235, z), .0022, 0x2c2e33, 'metal', 14, 5);
  return sew([c.done()]);
}
/* The glass is its own piece in lanternGlass, because it shines. */
function lanternShape() {
  const c = new Cloth(), tin = 0x4a4d4c, y = -.33, at = new V3(0, y, 0);
  c.spin(evenly([[0, 0], [.056, .001], [.061, .006], [.061, .036], [.050, .048], [.034, .054], [.034, .066], [.024, .070]], 18), 22, tin, 'metal', { at }); c.spin(evenly([[.030, .180], [.036, .184], [.040, .196], [.030, .206], [.026, .222], [.034, .228], [.022, .244], [0, .248]], 16), 20, tin, 'metal', { at });
  for (const s of [-1, 1]) c.tube(smoothPath([[s * .056, y + .030, 0], [s * .066, y + .075, 0], [s * .066, y + .165, 0], [s * .034, y + .205, 0]]), .0046, 0x575b59, 'metal', 16, 7); c.tube(smoothPath([[-.052, y + .188, 0], [-.066, y + .250, 0], [-.030, y + .318, 0], [0, y + .331, 0], [.030, y + .318, 0], [.066, y + .250, 0], [.052, y + .188, 0]]), .0022, 0x8d9290, 'metal', 28, 5);
  for (const h of [.092, .152]) c.tube(u => new V3(Math.sin(u * TAU) * .0415, y + h, Math.cos(u * TAU) * .0415), .0016, 0x8d9290, 'metal', 22, 5);
  c.spin(evenly([[.026, .070], [.036, .088], [.0385, .118], [.034, .150], [.026, .182]], 12), 18, 0xffc873, 'glow', { at }); return sew([c.done()]);
}

/* The pack: canvas bag, lid with two straps, pockets, a rolled blanket, a cup and a coil of rope. body.field is the coat it hangs on. */
function packSkin(coat) {
  const bag = sculpt([
    { a: [.078, 1.085, -.205], b: [.078, 1.360, -.200], r: [.060, .056], both: true }, { a: [.078, 1.080, -.268], b: [.074, 1.345, -.255], r: [.062, .054], both: true }, { a: [0, 1.085, -.236], b: [0, 1.350, -.228], r: [.092, .085] },
    { a: [.040, 1.105, -.326], b: [.040, 1.190, -.322], r: [.050, .046], both: true, k: .012 }, { a: [.150, 1.095, -.235], b: [.150, 1.185, -.232], r: [.043, .040], both: true, k: .012 },
  ], { cell: .0125, soft: .034, bumps: (x, y, z) => (cloudy(x * 15, y * 13, z * 15) - .5) * .013 + .004 * Math.sin(y * 70 + x * 20) * smooth(.12, .03, Math.abs(y - 1.36)) });
  const lid = sculpt([{ a: [.074, 1.382, -.195], b: [.074, 1.372, -.262], r: [.057, .060], both: true }, { a: [0, 1.392, -.195], b: [0, 1.380, -.265], r: [.062, .064] }, { a: [.068, 1.352, -.292], b: [.066, 1.275, -.316], r: [.032, .024], both: true, k: .03 }, { a: [0, 1.352, -.295], b: [0, 1.268, -.322], r: [.034, .026], k: .03 }], { cell: .0120, soft: .030, bumps: (x, y, z) => (cloudy(x * 17 + 4, y * 17, z * 17) - .5) * .010 });
  const both_ = (x, y, z) => Math.min(bag.field(x, y, z), lid.field(x, y, z)), c = new Cloth(), k = new Kit(5), lea = 0x5a3a24;
  made(bag, 'canvas', (o, x, y, z) => { o.copy(linear(0x5d6049)); const pocket = Math.abs(y - 1.205) < .012 && z < -.33 ? .72 : 1; o.multiplyScalar(pocket * (.80 + .24 * part(1.02, 1.3, y))); }); made(lid, 'canvas', (o, x, y, z, nx, ny) => o.copy(linear(0x676a50)).multiplyScalar(ny < -.5 ? .5 : 1));
  for (const s of [-1, 1]) {
    c.strap(smoothPath([[s * .062, 1.42, -.17], [s * .062, 1.445, -.23], [s * .062, 1.40, -.33], [s * .060, 1.30, -.36], [s * .056, 1.20, -.39]]), both_, .024, .0045, .0015, lea, 'leather', 34);
    const q = snug(both_, new V3(s * .059, 1.252, -.38), .008); k.at(q.x, q.y, q.z, 0); for (const [w, h, x, y] of [[.036, .005, 0, .012], [.036, .005, 0, -.012], [.005, .028, .0165, 0], [.005, .028, -.0165, 0]]) k.box(w, h, .005, 0xb39a63, x, y, 0, .15); k.at();
    c.strap(u => { const a = u * Math.PI * 1.98 + .1; return new V3(s * .112, 1.462 + Math.cos(a) * .061, -.226 + Math.sin(a) * .061); }, null, .020, .004, 0, lea, 'leather', 26);
  }
  // the blanket roll: two turns of cloth, seen at the ends
  const wob = u => .0025 * Math.sin(u * 23) + .002 * Math.sin(u * 51), tie = u => .010 * (Math.exp(-(((u - .79) / .035) ** 2)) + Math.exp(-(((u - .21) / .035) ** 2)));
  c.tube(u => new V3(lerp(-.200, .200, u), 1.462 + .004 * Math.sin(u * 9), -.226), (u, w) => (.0600 + wob(u + w * .1) - tie(u)) * (1 + .035 * Math.exp(-(((w - 1.2) / .25) ** 2))), 0x55677a, 'plaid', 44, 26, [1, 1]);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) c.sheet(26, 1, (u, v) => { const a = u * TAU, r = [.060, .042, .022, .002][i + v]; return new V3(s * (.200 + .004 * (i + v) * (i % 2 ? 1 : -1) * .4 - .002 * i), 1.462 + Math.cos(a) * r, -.226 + Math.sin(a) * r); }, i % 2 ? 0x3c4a59 : 0x64788c, 'wool', { flip: s < 0 });
  // cup and rope
  c.spin(evenly([[0, 0], [.030, .001], [.034, .006], [.036, .052], [.0375, .054], [.034, .052], [.032, .010], [0, .008]], 20), 20, 0x9aa1a3, 'metal', { at: new V3(.150, 1.005, -.285) }); c.tube(smoothPath([[.186, 1.050, -.285], [.205, 1.045, -.285], [.206, 1.020, -.285], [.185, 1.014, -.285]]), .0028, 0x9aa1a3, 'metal', 12, 5); c.tube(smoothPath([[.150, 1.055, -.285], [.152, 1.085, -.288], [.148, 1.11, -.285]]), .002, 0x2a2622, 'rope', 6, 5, [6, 1]);
  c.tube(u => { const a = u * TAU * 5, r = .076 + .007 * Math.sin(u * 40); return new V3(-.205 - .010 * Math.cos(u * TAU * 2.5) - .006, 1.215 + Math.cos(a) * r * 1.25, -.232 + Math.sin(a) * r * .86); }, .0066, 0xb59a68, 'rope', 150, 6, [130, 1]); c.strap(u => { const a = u * TAU; return new V3(-.207 + Math.cos(a) * .024, 1.310, -.232 + Math.sin(a) * .020); }, null, .024, .004, 0, lea, 'leather', 14);
  c.kit(k, 'metal'); const parts = [bag, lid, c.done()].map(p => onBone(p, manIds.chest));
  // shoulder straps lie on the coat and move with it
  const s2 = new Cloth(), k2 = new Kit(5);
  for (const s of [-1, 1]) {
    s2.strap(smoothPath([[s * .070, 1.420, -.165], [s * .088, 1.500, -.110], [s * .106, 1.515, -.020], [s * .118, 1.470, .080], [s * .122, 1.370, .135], [s * .134, 1.250, .140], [s * .160, 1.150, .080], [s * .165, 1.105, -.020], [s * .135, 1.085, -.140]]), coat.lay, .046, .0085, .001, 0x4a3525, 'leather', 60);
    s2.strap(smoothPath([[s * .122, 1.372, .135], [s * .130, 1.290, .142], [s * .138, 1.225, .135]]), coat.lay, .024, .004, .0095, lea, 'leather', 14); const q = snug(coat.lay, new V3(s * .128, 1.315, .16), .017); for (const [w, h, x, y] of [[.034, .005, 0, .012], [.034, .005, 0, -.012], [.005, .028, .015, 0], [.005, .028, -.015, 0]]) k2.box(w, h, .005, 0xb39a63, q.x + x, q.y + y, q.z);
  }
  s2.strap(smoothPath([[-.122, 1.345, .15], [0, 1.338, .17], [.122, 1.345, .15]]), coat.lay, .020, .004, .010, lea, 'leather', 26); s2.kit(k2, 'metal'); parts.push(onSkin(s2.done(), coat, 1)); return sew(parts);
}
/* The axe as it hangs on the pack. */
/* His hard hat from work. It hangs on the back of the pack, bill down. */
function packHatShape() { const g = hardHat(0xc08f1f, 0x3c3a36).clone(), m = new THREE.Matrix4().compose(new V3(.012, 1.165, -.372), new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2 + .12, Math.PI, .10, 'XYZ')), new V3(.92, .92, .92)); g.applyMatrix4(m); return g; }
function packAxeShape() { const g = axeShape().clone(), m = new THREE.Matrix4().compose(new V3(-.150, 1.190, -.325), new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2 - .05, .05, Math.PI)), new V3(.86, .86, .86)); g.applyMatrix4(m); return g; }
