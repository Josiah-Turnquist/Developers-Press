'use strict';
/* The man and the thieves: faces, beards, clothes, and how they walk, run, kneel, sit and carry. */

const MAN_BONES = {
  hips: [null, 0, .98, 0], belly: ['hips', 0, 1.10, 0], chest: ['belly', 0, 1.26, -.005], neck: ['chest', 0, 1.50, -.01], head: ['neck', 0, 1.585, .005],
  ...both('armU', ['chest', .185, 1.435, -.01]), ...both('armL', ['*armU', .225, 1.165, -.02]), ...both('hand', ['*armL', .245, .92, .012]),
  ...both('finA', ['*hand', .2525, .840, .026]), ...both('finB', ['*finA', .2500, .803, .028]), ...both('thumb', ['*hand', .238, .896, .044]),
  ...both('legU', ['hips', .095, .94, 0]), ...both('legL', ['*legU', .105, .52, .012]), ...both('foot', ['*legL', .11, .10, -.02]),
};
const manIds = {}; Object.keys(MAN_BONES).forEach((n, i) => manIds[n] = i);
/* cut: which coat. hem: how low it ends. fur: root, middle and tip color of the hood trim or collar. */
const OUTFITS = {
  man: { cut: 'parka', kind: 'waxed', coat: 0x746d50, lining: 0x2b2520, fur: [0x3a2e24, 0x9c8465, 0xe0cfae], scarf: 0x585c5e, taped: 1, pants: 0x444a50, boots: 0x5a3b26, sock: 0xb9ab92, glove: 0x7d5433, belt: 0x4c3222, cap: 0x9e3527, capRim: 0x892c20, hair: 0x3f2c20, tip: 0x6e4e36, skin: 0xcb9b7c, beard: 1, pack: 1, eyes: [0x86988c, 0x34433f] },
  manOld: { cut: 'jacket', kind: 'coat', coat: 0x746650, lining: 0x3a2f28, fur: [0x5a4c3e, 0xb0a084, 0xd6cab0], scarf: 0x7a3a2c, pants: 0x4a4c4c, boots: 0x56402e, sock: 0xb9ab92, glove: 0, belt: 0x4c3222, cap: 0x93463a, capRim: 0x7c392e, hair: 0xa9a39a, tip: 0xe4e0d8, skin: 0xc79778, beard: 1.25, pack: 0, eyes: [0x86988c, 0x34433f], old: 1 },
  // the men who hold the bridge dress out of a road crew's locker
  thief1: { cut: 'short', kind: 'coat', coat: 0x6c5a43, lining: 0x2c241d, vest: 0xc4581c, scarf: 0, pants: 0x4a4b46, boots: 0x4a3524, glove: 0, belt: 0x33251b, ball: [0x33475a, 0xa89f8a], hair: 0x54371f, tip: 0x8a6040, skin: 0xc79673, beard: .62, eyes: [0x6d8794, 0x28363e] },
  thief2: { cut: 'duster', kind: 'waxed', coat: 0x7c6a34, lining: 0x2f2b1c, bands: [[1.155, .19], [.560, .23]], scarf: 0x3f4a4c, pants: 0x34363a, boots: 0x23211e, glove: 0x4f4336, belt: 0x241d17, hard: [0xcfcabb, 0xb8482a], hair: 0x4a4039, tip: 0x9a8d7d, skin: 0xb98868, beard: 1.15, eyes: [0x7a5a3c, 0x2c1d12] },
  thief3: { cut: 'parka', kind: 'coat', coat: 0x4a4e41, lining: 0x22261f, scarf: 0, pants: 0x54483a, boots: 0x2c231d, glove: 0x2c2723, belt: 0x33251b, cap: 0x30343a, capRim: 0x262a2f, hair: 0x1f1a17, tip: 0x40362f, skin: 0xa87a5a, beard: 0, mask: 0x7a4a35, shells: 1, eyes: [0x6a4a30, 0x20140c] },
};
const CUTS = { parka: { hem: .765, hood: 1 }, jacket: { hem: .845, collar: 1 }, duster: { hem: .40, collar: 1 }, short: { hem: .86, collar: 1 } };
const bodyCache = {}, tailor = (name, make) => bodyCache[name] || (bodyCache[name] = make());
const bones = (cell, soft, blend, more = {}) => ({ cell, soft, blend, bones: manIds, joints: MAN_BONES, ...more });
const mirror = (x, y, z) => new V3(-x, y, z);

/* Sleeves are modeled with the arms held out, so they do not melt into the coat, then swung down to his sides. */
const ARM_OUT = .66, swung = (x, y, a) => { const s = Math.sign(x) || 1, dx = Math.abs(x) - .185, dy = y - 1.435, c = Math.cos(a), n = Math.sin(a); return [s * (.185 + dx * c - dy * n), 1.435 + dx * n + dy * c]; };
const heldOut = b => { const o = { ...b }; for (const k of ['a', 'b']) if (b[k]) { const [x, y] = swung(b[k][0], b[k][1], ARM_OUT); o[k] = [x, y, b[k][2]]; } return o; };
function armsDown(s) {
  const arm = new Set(['armUL', 'armUR', 'armLL', 'armLR'].map(n => manIds[n])), P = s.position, N = s.normal; s.uv = new Float32Array(s.count * 2);
  for (let v = 0; v < s.count; v++) { let w = 0; for (let j = 0; j < 4; j++) if (arm.has(s.skinIndex[v * 4 + j])) w += s.skinWeight[v * 4 + j]; s.uv[v * 2] = w; if (!w) continue; const a = -ARM_OUT * w, side = Math.sign(P[v * 3]) || 1, [x, y] = swung(P[v * 3], P[v * 3 + 1], a), c = Math.cos(a), n = Math.sin(a), nx = N[v * 3] * side, ny = N[v * 3 + 1]; P[v * 3] = x; P[v * 3 + 1] = y; N[v * 3] = side * (nx * c - ny * n); N[v * 3 + 1] = nx * n + ny * c; }
  return s;
}

/* ---------- the pieces every person shares ---------- */
const headSkin = () => tailor('head', () => sculpt([
  { a: [0, 1.700, .018], b: [0, 1.698, -.022], r: [.0785, .0780], bone: 'head' }, { a: [.022, 1.706, .050], r: .0475, bone: 'head', both: true }, { a: [0, 1.640, .038], r: .0610, bone: 'head' },
  { a: [.0420, 1.6400, .0580], r: .0240, bone: 'head', both: true, k: .028 }, { a: [0, 1.6010, .0640], r: .0405, bone: 'head', k: .03 }, { a: [.0490, 1.6070, .002], b: [.0190, 1.5660, .0680], r: [.0235, .0235], bone: 'head', both: true, k: .024 },
  { a: [0, 1.5620, .0800], r: .0205, bone: 'head', k: .018 }, { a: [0, 1.5880, .026], r: .0450, bone: 'head' }, { a: [0, 1.462, -.020], b: [0, 1.590, -.014], r: [.0610, .0570], bone: 'neck', k: .03 },
  { a: [.0105, 1.6730, .0930], b: [.0470, 1.6765, .0750], r: [.0110, .0100], bone: 'head', both: true, k: .014 },
  { a: [0, 1.6660, .0965], b: [0, 1.6340, .1185], r: [.0066, .0078], bone: 'head', k: .012 }, { a: [0, 1.6270, .1205], r: .0098, bone: 'head', k: .008 }, { a: [.0096, 1.6228, .1085], r: .0068, bone: 'head', both: true, k: .006 },
  { a: [0, 1.5985, .1040], b: [.0190, 1.5950, .0930], r: [.0058, .0036], bone: 'head', both: true, k: .005 }, { a: [0, 1.5885, .1020], b: [.0160, 1.5905, .0930], r: [.0068, .0040], bone: 'head', both: true, k: .005 },
  { a: [.0785, 1.6620, -.004], b: [.0795, 1.6300, .004], r: [.0185, .0110], bone: 'head', both: true, k: .008, thin: [.96, 0, -.28, 2.1] },
  { a: [.0054, 1.6152, .1130], r: .0033, cut: true, both: true, k: .003 }, { a: [.0315, 1.6575, .1030], r: .0158, cut: true, both: true, k: .012 }, { a: [.0920, 1.6560, .006], r: .0095, cut: true, both: true, k: .007 },
], bones(.0047, .032, .016)));
const gloveSkin = () => tailor('hands', () => {
  const F = [[.0530, .842, .036, .042, .0101], [.0335, .839, .040, .047, .0103], [.0142, .840, .037, .043, .0100], [-.0045, .845, .030, .034, .0090]], list = [
    { a: [.2440, .968, .010], b: [.2458, .916, .013], r: [.0405, .0310], bone: 'hand', both: true, thin: [1, 0, 0, 1.12] }, { a: [.2460, .908, .015], b: [.2505, .852, .024], r: [.0305, .0335], bone: 'hand', both: true, thin: [1, 0, 0, 1.75], k: .014 },
    { a: [.2525, .846, .048], b: [.2525, .848, .002], r: [.0140, .0125], bone: 'hand', both: true, k: .012 }, { a: [.2395, .900, .040], b: [.2310, .864, .064], r: [.0165, .0132], bone: 'thumb', both: true, k: .014 }, { a: [.2310, .864, .064], b: [.2300, .832, .071], r: [.0126, .0104], bone: 'thumb', both: true, k: .005 }]; for (const [z, y, l1, l2, r] of F) list.push({ a: [.2530, y, z], b: [.2505, y - l1, z + (z - .025) * .06], r: [r, r * .95], bone: 'finA', both: true, k: .003 }, { a: [.2505, y - l1, z + (z - .025) * .06], b: [.2415, y - l1 - l2, z + (z - .025) * .02], r: [r * .94, r * .80], bone: 'finB', both: true, k: .003 });
  return sculpt(list, bones(.0057, .016, .008, { pad: .01 }));
});
const bootSkin = () => tailor('boots', () => sculpt([
  { a: [.110, .330, -.008], b: [.110, .150, -.020], r: [.0590, .0500], bone: 'legL', both: true }, { a: [.110, .130, -.022], b: [.110, .076, -.036], r: [.0490, .0465], bone: 'foot', both: true, k: .02 },
  { a: [.110, .104, -.010], b: [.1125, .056, .080], r: [.0440, .0395], bone: 'foot', both: true, k: .034 }, { a: [.1130, .050, .096], r: .0435, bone: 'foot', both: true, k: .018, thin: [0, 1, 0, 1.12] },
  { a: [0, -4.984, 0], r: 5, cut: true, k: .003 }, { a: [.110, .43, -.006], b: [.110, .335, -.008], r: [.055, .048], cut: true, both: true, k: .005 },
], bones(.0094, .03, .02, { bumps: (x, y, z) => .0028 * Math.sin(y * 150 + z * 40) * smooth(.10, .13, y) * smooth(.19, .15, y) * part(-.06, .03, z) + .0016 * smooth(.0745, .0765, z) })));
const soleSkin = () => tailor('soles', () => sculpt([
  { a: [.1095, .018, -.046], b: [.1100, .018, -.030], r: [.0385, .0365], bone: 'foot', both: true, k: .012 }, { a: [.1100, .018, -.030], b: [.1125, .018, .050], r: [.0330, .0420], bone: 'foot', both: true, k: .012 }, { a: [.1125, .018, .055], b: [.1132, .018, .095], r: [.0440, .0462], bone: 'foot', both: true, k: .012 }, { a: [0, -5.0005, 0], r: 5, cut: true, k: .002 }, { a: [0, 5.031, 0], r: 5, cut: true, k: .002 }, { a: [.04, -.003, .004], b: [.18, -.003, .004], r: .0125, cut: true, both: true, k: .002 },
], bones(.0094, .01, .02)));
const pantsSkin = () => tailor('pants', () => sculpt([
  { a: [0, 1.00, 0], b: [0, .930, 0], r: [.132, .127], bone: 'hips', thin: [0, 0, 1, 1.12] }, { a: [.083, .915, 0], b: [.103, .560, .012], r: [.0905, .0690], bone: 'legU', both: true, k: .03 }, { a: [.104, .535, .014], b: [.1095, .395, .002], r: [.0690, .0690], bone: 'legL', both: true, k: .02 }, { a: [.1095, .39, .0], b: [.110, .330, -.006], r: [.0700, .0570], bone: 'legL', both: true, k: .02 },
], bones(.0128, .04, .03, { bumps: (x, y, z) => { const ax = Math.abs(x), a = Math.atan2(ax - .105, z); return (cloudy(ax * 13, y * 22, z * 13) - .5) * .014 + .0045 * Math.sin(y * 110 + a * 2.2) * Math.exp(-(((y - .40) / .055) ** 2)) + .0045 * Math.sin(y * 85 + a * 1.4) * Math.exp(-(((y - .545) / .055) ** 2)) * part(.03, -.05, z); } })));

/* ---------- coats ---------- */
const coatSkin = cut => tailor('coat' + cut, () => {
  const { hem, hood, collar } = CUTS[cut], long = hem < .6, B = [
    { a: [0, 1.300, -.008], b: [0, 1.395, -.014], r: [.161, .145], bone: 'chest', thin: [0, 0, 1, 1.27] }, { a: [.062, 1.335, .034], r: .083, bone: 'chest', both: true }, { a: [.050, 1.415, -.014], b: [.176, 1.424, -.014], r: [.080, .0750], bone: 'chest', both: true, k: .055 },
    { a: [0, 1.120, .002], b: [0, 1.230, -.002], r: [.149, .153], bone: 'belly', thin: [0, 0, 1, 1.15] }, { a: [0, 1.055, .002], b: [0, .985, .003], r: [.147, .160], bone: 'hips', thin: [0, 0, 1, 1.10] }, { a: [0, 1.0, .002], b: [0, hem, 0], r: [.158, long ? .200 : .176], bone: 'hips', thin: [0, 0, 1, 1.08] },
    { a: [.064, .93, 0], b: [.098, long ? .62 : hem + .02, long ? -.012 : 0], r: [.112, long ? .122 : .110], bone: 'legU', both: true, k: .06 },
    heldOut({ a: [.183, 1.416, -.012], b: [.223, 1.190, -.020], r: [.0755, .0620], bone: 'armU', both: true, k: .034 }), heldOut({ a: [.225, 1.168, -.020], b: [.2435, .985, .006], r: [.0620, .0550], bone: 'armL', both: true, k: .02 }),
    // hollow below, and an opening at the end of each sleeve
    { a: [0, 1.0, .002], b: [0, hem - .1, 0], r: [.128, long ? .184 : .160], cut: true, thin: [0, 0, 1, 1.08], k: .012 }, { a: [.064, .90, 0], b: [.099, long ? .56 : hem - .06, long ? -.014 : 0], r: [.084, long ? .100 : .087], cut: true, both: true, k: .02 }, { a: [0, hem - 5, 0], r: 5, cut: true, k: .006 },
    { a: [0, hem - .10, .2], b: [0, long ? .96 : .915, .2], r: [long ? .036 : .020, .003], cut: true, k: .010, thin: [0, 0, 1, .22] }, heldOut({ a: [.2480, .845, .028], b: [.2445, .960, .008], r: [.085, .0430], cut: true, both: true, k: .005 }),
  ];
  if (long) B.push({ a: [.100, .62, -.014], b: [.108, hem, -.030], r: [.120, .122], bone: 'legU', both: true, k: .06 }, { a: [0, hem - .12, -.3], b: [0, .88, -.3], r: [.03, .003], cut: true, k: .010, thin: [0, 0, 1, .22] });
  if (hood) B.push(
    { a: [.036, 1.462, .086], b: [.084, 1.492, .022], r: [.027, .033], bone: 'chest', both: true, k: .02 }, { a: [.084, 1.492, .022], b: [.074, 1.505, -.080], r: [.033, .043], bone: 'chest', both: true, k: .02 }, { a: [.074, 1.505, -.080], b: [0, 1.500, -.124], r: [.043, .050], bone: 'chest', both: true, k: .02 },
    { a: [0, 1.485, -.128], b: [0, 1.405, -.142], r: [.064, .040], bone: 'chest', thin: [0, 0, 1, 1.35] }, { a: [.050, 1.480, -.115], b: [.026, 1.410, -.140], r: [.052, .036], bone: 'chest', both: true, k: .03 }, { a: [0, 1.575, -.012], b: [0, 1.500, -.030], r: [.100, .064], cut: true, k: .012 });
  if (collar) B.push({ a: [.028, 1.452, .086], b: [.078, 1.500, .018], r: [.0165, .0185], bone: 'chest', both: true, k: .016 }, { a: [.078, 1.500, .018], b: [.058, 1.512, -.060], r: [.0185, .0195], bone: 'chest', both: true, k: .016 }, { a: [.058, 1.512, -.060], b: [0, 1.514, -.082], r: [.0195, .0195], bone: 'chest', both: true, k: .016 });
  const solid = B.filter(b => !b.cut), hang = [{ a: [.183, 1.416, -.012], b: [.223, 1.190, -.020], r: [.0755, .0620], both: true }], body = gapTo(solid.filter(b => !/arm/.test(b.bone)), .05), sleeves = gapTo(hang, 0);
  const coat = armsDown(sculpt(B, bones(.0126, .05, .03, { bumps: (x, y, z) => {
    const [hx, hy] = swung(x, y, -ARM_OUT), off = Math.abs(Math.abs(hx) - .185 - (1.435 - hy) * .126), arm = Math.abs(x) > .15 ? part(.115, .085, off) * part(1.45, 1.38, hy) * part(.90, .94, hy) : 0, a = Math.atan2(x, z); let h = (cloudy(x * 10 + 5, y * 12, z * 10) - .5) * .008;
    if (arm) h += arm * (.0062 * Math.sin(hy * 105 + z * 34) * Math.exp(-(((hy - 1.165) / .055) ** 2)) + .0036 * Math.sin(hy * 130 + z * 20) * Math.exp(-(((hy - 1.02) / .035) ** 2)) + .0035 * Math.sin(hy * 60 - z * 40) * Math.exp(-(((hy - 1.33) / .05) ** 2)));
    return h + (1 - arm) * (.0030 * Math.sin(a * 17 + y * 14) * Math.exp(-(((y - 1.062) / .055) ** 2)) - .005 * Math.exp(-(((y - 1.062) / .030) ** 2)) + (long ? .010 : .0055) * part(1.0, hem, y) * Math.sin(a * 6 + 1.3 + y * 3));
  } })));
  coat.lay = (x, y, z) => body(x, y, z) - .0022; coat.over = (x, y, z) => Math.min(body(x, y, z), sleeves(x, y, z)) - .0022; return coat;
});
/* The edge of the hood, or a fur collar: a soft roll that hair grows on. */
const trimPath = cut => (cut === 'parka' ? [[.026, 1.446, .112], [.054, 1.478, .090], [.090, 1.513, .040], [.106, 1.534, -.030], [.090, 1.548, -.100], [.046, 1.553, -.146], [0, 1.553, -.158]] : [[.024, 1.430, .124], [.052, 1.462, .098], [.082, 1.500, .040], [.086, 1.520, -.020], [.066, 1.532, -.072], [.034, 1.535, -.096], [0, 1.536, -.102]]);
function trimSkin(cut, coat) {
  const half = trimPath(cut), pts = [...half, ...half.slice(0, -1).reverse().map(([x, y, z]) => [-x, y, z])], c = new Cloth(), path = smoothPath(pts); c.tube(path, (u) => (cut === 'parka' ? .0150 : .0170) * Math.pow(Math.sin(Math.PI * clamp(u, .02, .98)), .16), 0xffffff, 'wool', 52, 9); const s = c.done(); onSkin(s, coat, 1);
  s.part = new Float32Array(s.count).fill(5); s.flow = new Float32Array(s.count * 3); s.mid = path; return s;
}

/* ---------- hair ---------- */
/* Where hair grows on a head: 1 scalp, 2 eyebrow, 3 beard, 4 mustache. */
function hairAt(x, y, z, n) {
  const ax = Math.abs(x); if (z > .062 && ax > .0095 && ax < .0520) { const mid = 1.6728 + .0062 * smooth(.008, .040, ax) - .0042 * part(.040, .054, ax), thick = lerp(.0038, .0014, part(.014, .052, ax)); if (Math.abs(y - mid) < thick) return 2; if (y > 1.668 && y < 1.692) return 0; }
  const line = z > .045 ? 1.737 - Math.max(0, .098 - z) * .30 + Math.sin(ax * 80) * .003 : z > .022 ? lerp(1.672, 1.722, part(.022, .045, z)) : z > -.008 ? (y > 1.676 ? 0 : 9) : lerp(1.655, 1.560, part(-.008, -.055, z));
  if (y > line && !(z > -.022 && z < .016 && ax > .074 && y < 1.684) && !(z > -.045 && z < .02 && ax > .0785 && y < 1.692)) return 1;
  const cheek = z < .030 ? 1.668 : z < .062 ? lerp(1.668, 1.622, smooth(.030, .062, z)) : lerp(1.622, 1.6075, part(.062, .095, z));
  if (z > .012 && y < cheek && y > 1.528 - z * .1 && !(ax > .076 && z < .02)) { if (ax < .0150 && y > 1.5840 && y < 1.5935 && z > .085) return 0; if (ax < .031 && y > 1.5935 && z > .080) return y < 1.6165 - ax * .20 ? 4 : 0; return 3; }
  return 0;
}
/* o.beard: how full it is. Colors: hair at the root and at the tip. */
function manHair(name) {
  return tailor('hair' + name, () => {
    const o = OUTFITS[name], head = headSkin(), coat = coatSkin(o.cut), B = o.beard, list = [head], line = z => 1.690 + z * .10; if (o.fur) list.push(o.trim = trimSkin(o.cut, coat));
    head.part.fill(3); head.flow = head.flow || new Float32Array(head.count * 3); const all = gather(list), v = new V3(), mid = [];
    if (o.fur) for (let i = 0; i <= 60; i++) mid.push(o.trim.mid(i / 60));
    const roots = growHair(all, (part_, x, y, z, n) => {
      const s = Math.sign(x) || 1, ax = Math.abs(x);
      if (part_ === 5) { let best = mid[0], d = 1e9; for (const q of mid) { const e = (q.x - x) ** 2 + (q.y - y) ** 2 + (q.z - z) ** 2; if (e < d) { d = e; best = q; } } v.set(best.x, 0, best.z + .02).normalize(); return { many: o.cut === 'parka' ? 17 : 24, len: o.cut === 'parka' ? .040 : .019, wide: o.cut === 'parka' ? .0026 : .0022, lift: .85, comb: [v.x * .9, .10, v.z * .9], messy: o.cut === 'parka' ? .42 : .8, swirl: .45, swirlSize: 26, shine: .35 }; }
      const h = hairAt(x, y, z, n); if (!h) return null;
      if (h === 1) return y > 1.672 || z < -.02 ? { many: 9, len: y < 1.60 ? .016 : z > .05 ? .040 : .032, wide: .0036, lift: .20, comb: y > 1.735 ? [s * .35 + .3, -.05, -1] : [s * .1, -1, -.75], messy: .20, swirl: .30, swirlSize: 24, shine: .7 } : { many: 9, len: .012, wide: .0026, lift: .2, comb: [0, -1, -.2], messy: .2, shine: .5 };
      if (h === 2) return { many: 90, len: .0088, wide: .0010, lift: .26, comb: [s, .50 - ax * 17, -.35], messy: .14, shine: .3 };
      if (!B) return null; const chin = Math.exp(-((ax / .030) ** 2)) * part(1.60, 1.555, y), edge = 1;
      if (h === 4) return { many: 26, len: .0165 * B, wide: .0020, lift: .30, comb: [s * lerp(.55, 1, part(0, .02, ax)), -.75, .2], messy: .16, shine: .6 };
      return { many: 17, len: (lerp(.011, .017, part(1.655, 1.60, y)) + chin * .012) * B, wide: .0026, lift: .38, comb: [s * .12, -1, chin * .35 + .05], messy: .26, swirl: .3, swirlSize: 40, shine: .55 };
    }, 11, null), n = roots.n, tone = new Float32Array(n * 3), more = new Float32Array(n * 4), c = new THREE.Color(), r = makeRandom(4), root = linear(o.hair), tip = linear(o.tip), F = o.fur && o.fur.map(linear);
    roots.list.forEach((q, i) => {
      if (q.part === 5) { const k = r(); c.copy(F[1]).lerp(k < .3 ? F[0] : F[2], k < .3 ? .55 : r() * .9); } else { const h = hairAt(q.x, q.y, q.z, q.n); c.copy(root).lerp(tip, Math.pow(r(), 2) * (h > 2 ? .9 : .5)); if (h > 2) c.lerp(linear(0x8a4a2a), r() * (o.old ? .04 : .12)); if (o.old && h === 2) c.multiplyScalar(.7); if (h === 1 && q.y > line(q.z)) more[i * 4 + 1] = 1; }
      tone[i * 3] = c.r; tone[i * 3 + 1] = c.g; tone[i * 3 + 2] = c.b; more[i * 4 + 3] = q.shine;
    });
    return hairGeo(roots, new THREE.InstancedBufferAttribute(tone, 3), new THREE.InstancedBufferAttribute(more, 4));
  });
}

/* ---------- putting a person together ---------- */
function dress(name) {
  return tailor('body' + name, () => {
    const o = OUTFITS[name], coat = coatSkin(o.cut), { hem } = CUTS[o.cut], copy = s => ({ ...s }), lit = {}, at = q => lit[q] || (lit[q] = linear(q)), parts = [], c = new Cloth(), h = new Cloth(), k = new Kit(6), brass = 0xb0935a;
    const wrap = (r, y, zr = r) => u => new V3(Math.sin(u * TAU) * r, y, Math.cos(u * TAU) * zr);
    // coat: darker inside, where the lining shows
    parts.push(made(copy(coat), o.kind, (out, x, y, z, nx, ny, nz) => { const ax = Math.abs(x), arm = ax > .165 && y > .93 && y < 1.46, inside = !arm && y < 1.0 && nx * x + nz * z < -.002 && ny < .5 || arm && y < .97 && ny < -.6; out.copy(at(inside ? o.lining : o.coat)); if (y > 1.44 && CUTS[o.cut].hood && ny > .1 && ax < .085 && z > -.12) out.lerp(at(o.lining), .55); }));
    parts.push(made(copy(pantsSkin()), 'pants', o.pants), made(copy(bootSkin()), 'leather', (out, x, y, z) => out.copy(at(o.boots)).multiplyScalar((z > .0755 && y < .09 ? .82 : 1) * lerp(.72, 1, part(.02, .12, y)))), made(copy(soleSkin()), 'rubber', 0x1f1b18));
    parts.push(made(copy(gloveSkin()), o.glove ? 'leather' : 'skin', o.glove ? (out, x, y) => out.copy(at(o.glove)).multiplyScalar(y > .925 ? .80 : 1) : o.skin));
    // head: blood in the nose, cheeks and ears, shade where a beard is cut close
    const red = linear(0xb8503c), dark = linear(o.hair), gone = linear(0x8a4a3a), near = (x, y, z, a, b, d, r) => Math.exp(-((x - a) ** 2 + (y - b) ** 2 + (z - d) ** 2) / (r * r));
    parts.push(made(copy(headSkin()), 'skin', (out, x, y, z) => { const ax = Math.abs(x); out.copy(at(o.skin)); out.lerp(red, .34 * near(ax, y, z, 0, 1.627, .120, .018) + .24 * near(ax, y, z, .044, 1.634, .076, .022) + .30 * near(ax, y, z, .082, 1.648, 0, .022)); out.multiplyScalar(1 - .08 * near(ax, y, z, .030, 1.666, .088, .012)); const t = hairAt(x, y, z); if (t > 2) out.lerp(dark, o.beard ? .62 : .20); if (t === 1) out.lerp(dark, .75); if (ax < .0185 && y > 1.5835 && y < 1.6015 && z > .088) out.lerp(gone, .45).multiplyScalar(Math.abs(y - 1.5938) < .0017 ? .35 : .9); }));
    // belt, buckle, knife and pouch
    const by = 1.062; c.strap(wrap(.19, by), coat.lay, .034, .0060, .0022, o.belt, 'leather', 80); const b0 = snug(coat.lay, new V3(.004, by, .2), .0092); for (const [w, t, x, y] of [[.044, .007, 0, .0195], [.044, .007, 0, -.0195], [.007, .046, .0205, 0], [.007, .046, -.0205, 0], [.020, .005, .008, 0]]) k.box(w, t, .006, brass, b0.x + x, b0.y + y, b0.z + .001);
    c.strap(smoothPath([[.150, 1.085, .070], [.158, 1.020, .075], [.166, .900, .080]]), coat.lay, .036, .013, .004, 0x3a2719, 'leather', 16); c.tube(smoothPath([[.158, 1.090, .092], [.156, 1.150, .094], [.152, 1.182, .098]].map(q => snug(coat.lay, new V3(...q), .016))), (u, w) => .0105 * (1 + .25 * Math.cos(w) ** 2) * (u > .97 ? .5 : 1), 0x6b4426, 'wood', 10, 10, [12, 1]);
    if (o.pack || o.cut !== 'jacket') { const pouch = sculpt([{ a: [.022, .018, 0], b: [.022, -.020, 0], r: .024, both: true }, { a: [0, -4.955, 0], r: 0, k: 0 }].slice(0, 1), { cell: .0085, soft: .02 }), q = snug(coat.lay, new V3(-.118, 1.030, .2), .012), out = outOf(coat.lay, q), turn = Math.atan2(out.x, out.z), S_ = Math.sin(turn), C_ = Math.cos(turn); for (let v = 0; v < pouch.count; v++) { for (const A of [pouch.position, pouch.normal]) { const x = A[v * 3], z = A[v * 3 + 2] * (A === pouch.position ? .72 : 1); A[v * 3] = x * C_ + z * S_; A[v * 3 + 2] = -x * S_ + z * C_; } pouch.position[v * 3] += q.x; pouch.position[v * 3 + 1] += q.y; pouch.position[v * 3 + 2] += q.z; } parts.push(onSkin(made(pouch, 'leather', 0x4a3020), coat, 1)); }
    // snaps down the front
    if (o.kind !== 'wool') for (const y of hem < .6 ? [1.40, 1.30, 1.20, 1.12, .98] : [1.405, 1.315, 1.225, 1.135, .985, .925]) { const q = snug(coat.lay, new V3(.018, y, .2), .0035), n = outOf(coat.lay, q), a = new V3(0, 1, 0).cross(n).normalize(), b = n.clone().cross(a); c.sheet(10, 3, (u, v) => { const w = u * TAU, r = [.0075, .0070, .0045, 0][Math.round(v * 3)], up = [-.002, .0015, .0028, .0032][Math.round(v * 3)]; return q.clone().addScaledVector(a, Math.cos(w) * r).addScaledVector(b, Math.sin(w) * r).addScaledVector(n, up); }, brass, 'metal'); }
    else for (const y of [1.38, 1.27, 1.16]) for (const s of [-1, 1]) { const q = snug(coat.lay, new V3(s * .042, y, .2), .004), n = outOf(coat.lay, q), a = new V3(0, 1, 0).cross(n).normalize(), b = n.clone().cross(a); c.sheet(12, 3, (u, v) => { const w = u * TAU, r = [.0125, .0120, .0085, 0][Math.round(v * 3)], up = [-.002, .0025, .0040, .0032][Math.round(v * 3)]; return q.clone().addScaledVector(a, Math.cos(w) * r).addScaledVector(b, Math.sin(w) * r).addScaledVector(n, up); }, 0x2a211b, 'leather'); }
    if (o.shells) { c.strap(smoothPath([[-.150, 1.44, .06], [-.080, 1.36, .16], [.030, 1.23, .18], [.120, 1.12, .12], [.165, 1.07, .0], [.09, 1.12, -.17], [-.05, 1.29, -.19], [-.140, 1.43, -.10], [-.155, 1.47, -.01], [-.150, 1.44, .06]]), coat.lay, .044, .006, .002, 0x3a271a, 'leather', 90); for (let i = 0; i < 11; i++) { const q = snug(coat.lay, smoothPath([[-.110, 1.40, .13], [-.040, 1.31, .18], [.050, 1.21, .18], [.120, 1.12, .12]])(i / 10), .013); c.tube(u => new V3(q.x + (u - .5) * .030, q.y + (u - .5) * .034, q.z), (u) => .0058 * (u > .85 ? .7 : 1), 0xb48c4a, 'metal', 4, 7); } }
    // boot laces and wool socks
    if (o.sock) for (const s of [-1, 1]) c.spin(evenly([[.0560, .300], [.0650, .303], [.0680, .318], [.0670, .345], [.0610, .356], [.0560, .350]], 16), 30, o.sock, 'knit', { at: new V3(s * .110, 0, -.008), size: [44, 11] });
    const boot = bootSkin(); for (const s of [-1, 1]) { const y = [.118, .148, .178, .208, .238, .268, .292], z = [.05, .03, .06, .06, .06, .06, .06]; for (let i = 0; i < y.length - 1; i++) for (const w of [-1, 1]) c.tube(smoothPath([[-w * .021, y[i], .07], [0, (y[i] + y[i + 1]) / 2, .08], [w * .021, y[i + 1], .07]].map(([x, yy, zz]) => snug(boot.field, new V3(s * .110 + x, yy, zz), .0022))), .0021, 0xc2a878, 'rope', 7, 5, [10, 1]); for (const yy of y) for (const w of [-1, 1]) { const q = snug(boot.field, new V3(s * .110 + w * .023, yy, .07), .001); c.sheet(8, 2, (u, v) => { const a = u * TAU, r = [.0042, .0040, 0][Math.round(v * 2)]; return new V3(q.x + Math.cos(a) * r, q.y + Math.sin(a) * r, q.z + [0, .0018, .0016][Math.round(v * 2)]); }, brass, 'metal'); } }
    // a road crew's vest: two halves that go over the shoulders, with shiny strips
    const shiny = 0x9a9d95; if (o.vest) {
      for (const s of [-1, 1]) c.sheet(12, 48, (u, v) => { const t = v * 2 - 1, m = Math.abs(t), z = t < 0 ? 1 : -1, w = smooth(0, .30, m), a = lerp(z > 0 ? lerp(.55, .13, part(.10, .42, m)) : 0, m > .44 ? Math.PI / 2 : lerp(.86, 1.02, part(.1, .44, m)), u); return snug(coat.lay, new V3(s * lerp(lerp(.062, .128, u), Math.sin(a) * .20, w), lerp(1.505, lerp(1.500, 1.000, m), w), lerp(-.012, z * Math.cos(a) * .19, w)), .0088 + .0022 * Math.sin(m * 30 + u * 5) + .0075 * Math.exp(-Math.pow((lerp(1.5, 1, m) - 1.062) / .034, 2))); }, o.vest, 'cotton', { flip: s < 0, shade: (u, v) => .74 + .42 * cloudy(u * 5 + s, v * 13, 4) });
      for (const y of [1.085, 1.205]) c.strap(u => { const a = lerp(.17, TAU - .17, u); return new V3(Math.sin(a) * .20, y, Math.cos(a) * .19); }, coat.lay, .044, .0016, .0112, shiny, 'metal', 84); for (const s of [-1, 1]) c.strap(smoothPath([[s * .098, 1.215, .17], [s * .100, 1.36, .16], [s * .100, 1.47, .08], [s * .098, 1.505, -.01], [s * .098, 1.47, -.09], [s * .098, 1.36, -.17], [s * .098, 1.215, -.17]]), coat.lay, .040, .0016, .0112, shiny, 'metal', 60);
    }
    for (const [y, r] of o.bands || []) { c.strap(wrap(r, y), coat.lay, .074, .0014, .0015, 0xb7a63c, 'cotton', 84); c.strap(wrap(r, y), coat.lay, .036, .0014, .0030, shiny, 'metal', 84); }
    // scarf, cape, mask
    if (o.scarf) { const ring = (y, r, zr, z0, w, seed) => { h.tube(u => { const a = u * TAU, n = cloudy(Math.sin(a) * 2 + seed, 1, Math.cos(a) * 2) - .5; return new V3(Math.sin(a) * (r + n * .012), y + n * .018 - .010 * Math.cos(a), z0 + Math.cos(a) * (zr + n * .010)); }, (u, v) => w * (1 + .18 * Math.sin(u * 40 + v * 2) * .5), o.scarf, 'knit', 60, 14, [90, 14]); }; ring(1.484, .080, .084, .002, .0270, 1); ring(1.516, .075, .080, .002, .0225, 5); }
    if (o.mask) {
      // the cloth hangs from the nose and the cheekbones: find the face along each line from outside, then pull the cloth tight between the high points
      const F = headSkin().field, nu = 56, nv = 20, r = [], at = (i, j) => { const a = lerp(-1.95, 1.95, i / nu), v = j / nv, front = Math.cos(a / 1.95 * Math.PI / 2); return { a, v, front, y: lerp(1.648, 1.520, v) - .012 * (1 - front) - v * .020 * front }; };
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const { a, y, v, front } = at(i, j), sx = Math.sin(a), cz = Math.cos(a); let q = .150; while (q > .05 && F(sx * q * .92, y, .022 + cz * q) > .0040) q -= .0015; r.push(q + .004 * v * front); }
      for (let k = 0; k < 16; k++) for (let j = 0; j <= nv; j++) for (let i = 1; i < nu; i++) { const n = j * (nu + 1) + i, side = (r[n - 1] + r[n + 1]) / 2, down = j ? (r[n - nu - 1] + (j < nv ? r[n + nu + 1] : r[n - nu - 1])) / 2 : side; r[n] = Math.max(r[n], side * .72 + down * .28); }
      h.sheet(nu, nv, (u, v) => { const i = Math.round(u * nu), j = Math.round(v * nv), { a, y } = at(i, j), q = r[j * (nu + 1) + i] + Math.sin(u * 46 + v * 5) * .0016 * v; return new V3(Math.sin(a) * q * .92, y, .022 + Math.cos(a) * q); }, o.mask, 'cotton', { flip: true, shade: (u, v) => .82 + .3 * cloudy(u * 14, v * 6, 3) });
      const low = r[nv * (nu + 1) + nu / 2], edge = at(nu / 2, nv).y; h.sheet(16, 12, (u, v) => { const w = (u - .5) * 2 * (1 - v * .94), a = w * .78, q = new V3(Math.sin(a) * (low + .003) * .92, edge + .022 - v * .150, .022 + Math.cos(a) * (low + .003) + .004 * v); return v < .2 ? q : hug(coat.lay, q, .007); }, o.mask, 'cotton', { flip: true, shade: (u, v) => .80 + .3 * cloudy(u * 7, v * 5, 8) });
    }
    c.kit(k, 'metal'); const extra = c.done(); const both_ = gather([coat, bootSkin()].map(s => ({ ...s, flow: null }))); both_.uv = new Float32Array(both_.count * 2); both_.uv.set(coat.uv); parts.push(onSkin(extra, both_, 1));
    if (h.p.length) { const s = h.done(), n = s.count; parts.push(onBone(s, manIds.neck)); for (let v = 0; v < n; v++) { const y = s.position[v * 3 + 1], up = part(1.49, 1.56, y) * (o.mask ? 1 : .4); s.skinIndex[v * 4] = manIds[y < 1.50 && !o.mask ? 'chest' : 'neck']; s.skinIndex[v * 4 + 1] = manIds.head; s.skinWeight[v * 4] = 1 - up; s.skinWeight[v * 4 + 1] = up; } }
    if (o.cape) { const cape = new Cloth(); cape.sheet(72, 18, (u, v) => { const a = u * TAU * .985 + .024, side = Math.abs(Math.sin(a)), r = lerp(.070, lerp(.175, .285, side), Math.pow(v, .66)), y = 1.505 - .010 * v - lerp(.255, .215, side) * Math.pow(v, 2.2) - .008 * Math.sin(a * 9 + 1) * v, q = hug(coat.over, new V3(Math.sin(a) * r, y, Math.cos(a) * r * .74 - .010), .009 + .008 * v); q.x += Math.sin(a) * .006 * Math.sin(a * 11) * v; q.z += Math.cos(a) * .008 * Math.sin(a * 11) * v; return q; }, new THREE.Color().copy(at(o.coat)).multiplyScalar(.82), 'waxed', { size: [0, 0], flip: true }); const s = cape.done(); s.uv.fill(1).forEach((q, i) => { if (i % 2 === 0) s.uv[i] = 0; }); onSkin(s, coat, 1, true); parts.push(s); }
    // the elbow and the knee have been fixed with the same roll of tape
    if (o.taped) { const a = new Cloth(), b = new Cloth(), pants = pantsSkin(), ring = (q, on, x, y, z, r, tilt) => q.strap(u => new V3(x + Math.sin(u * TAU) * r, y + Math.sin(u * TAU + tilt) * .010, z + Math.cos(u * TAU) * r), on, .044, .0014, .0026, 0x767a77, 'metal', 40); ring(a, coat.over, .221, 1.205, -.018, .085, 1); ring(a, coat.over, .223, 1.178, -.018, .085, 2.6); parts.push(onSkin(a.done(), coat, 1, true)); ring(b, pants.field, -.105, .556, .013, .090, 0); ring(b, pants.field, -.106, .528, .013, .090, 1.9); parts.push(onSkin(b.done(), pants, 1)); }
    if (o.fur) { const t = o.trim || (manHair(name), o.trim); t.color = new Float32Array(t.count * 3); t.kind = new Float32Array(t.count).fill(STUFF.wool); const q = linear(o.fur[0]); for (let v = 0; v < t.count; v++) t.color.set([q.r, q.g, q.b], v * 3); parts.push(t); }
    return sew(parts);
  });
}
/* Arm shapes: [shoulder swing, shoulder out, shoulder twist, elbow bend, wrist bend, wrist turn, grip]. Minus means forward. Grip: 0 is a flat hand, 1 is a fist. */
const ARMS = {
  easy: { L: [.03, .10, 0, -.24], R: [.03, .10, 0, -.24] },
  pet: { L: [-.75, .12, 0, -.95, 0, 1.2, .2], R: [-1.02, -.1, 0, -.22, .25, 1.4, .1] },
  carry: { L: [-.62, -.12, .2, -1.28, 0, 1.0, .5], R: [-.62, -.12, .2, -1.28, 0, 1.0, .5] },
  whistle: { L: [.05, .1, 0, -.3], R: [-1.02, .3, .55, -2.12, -.2, -.4, .75] },
  warm: { L: [-.95, -.12, 0, -.52, -.6, 1.4, .06], R: [-.95, -.12, 0, -.52, -.6, 1.4, .06] },
  knees: { L: [-.92, .02, 0, -.62, .1, 1.4, .45], R: [-.92, .02, 0, -.62, .1, 1.4, .45] },
  aim: { L: [-1.36, -.42, .1, -.32, 0, -.3, .7], R: [-1.12, .32, .5, -1.32, 0, 0, .9] },
  hold: { L: [-.55, -.1, .2, -1.2, 0, 0, .85], R: [-.3, .12, .2, -1.0, 0, 0, .9] },
  point: { L: [0, .08, 0, -.2], R: [-1.5, -.05, 0, -.06, 0, 1.2, .12] },
  reach: { L: [-1.25, 0, 0, -.25, 0, .8, .2], R: [-1.35, 0, 0, -.2, 0, .8, .2] },
  fold: { L: [-.35, -.1, .5, -1.5, 0, .2, .4], R: [-.35, -.1, .5, -1.4, 0, .2, .4] },
  line: { L: [-.42, -.16, .3, -1.35, 0, .5, .8], R: [-.86, -.04, .1, -.72, .1, .9, .8] },
  lamp: { L: [0, .08, 0, -.2], R: [-.95, .1, 0, -.42, 0, 0, 1] },
  hug: { L: [-1.0, -.32, .3, -1.0, 0, .4, .3], R: [-1.0, -.32, .3, -1.0, 0, .4, .3] },
  up: { L: [-2.5, -.26, .2, -.75, 0, 0, .5], R: [-2.65, -.2, .2, -.55, 0, 0, .5] },
  down: { L: [-.95, -.3, .2, -.12, 0, 0, .5], R: [-1.05, -.22, .2, -.1, 0, 0, .5] },
  shield: { L: [-.45, -.18, .5, -1.62, 0, .2, .5], R: [-1.72, -.42, .3, -1.15, 0, .6, .15] },
  torch: { L: [-1.05, .80, 0, -1.05, 0, 0, 1], R: [0, .08, 0, -.25] },
};
const ARM_REST = [0, 0, 0, 0, 0, .35, .27];
/* In some poses a palm goes to an exact spot, measured from a bone: [bone, toward his left, up, ahead, how far the elbow sticks out]. */
const REACH = {
  whistle: { R: ['head', -.020, -.012, .150, .7] }, shield: { R: ['head', -.012, .128, .168, 2.2] },
  aim: { R: ['chest', -.075, .200, .350, 1.2] }, hold: { R: ['chest', -.165, -.095, .235, .5] },
};
const STANCES = {   // hip drop, lean, feet [z, x] left and right, rise of the heel
  crouch: { drop: .27, lean: .52, L: [.12, .03], R: [-.14, .03], heel: [0, .4] },
  kneel: { drop: .46, lean: .28, L: [.26, .02], R: [-.36, .02], heel: [0, 1.35] },
  sit: { drop: .845, lean: .1, L: [.56, .07], R: [.60, .08], heel: [-.1, -.1] },
  step: { drop: .52, lean: .16, L: [.44, .04], R: [.48, .05], heel: [0, 0] },
  bend: { drop: .2, lean: 1.0, L: [.1, .02], R: [-.1, .02], heel: [0, .2] },
};

/* How a leg moves through one step, taken from how people really walk and run. While it is free, the foot peels off and folds up behind him,
   and only then the knee comes forward, never higher than his belt buckle.
   Each row: how far along (0 the toes leave the ground, 1 the foot lands), thigh forward, knee bend, heel up, in degrees.
   Kept as the path of his toes: [ahead, up, turn of the foot]. peel: how far into the standing part of the step the heel starts to rise. */
const footPath = (K, hipUp, peel) => {
  const out = [], rad = Math.PI / 180, at = (w, c) => { let i = 0; while (i < K.length - 2 && w > K[i + 1][0]) i++; const a = K[Math.max(0, i - 1)], b = K[i], d = K[i + 1], e = K[Math.min(K.length - 1, i + 2)], h = d[0] - b[0], t = (w - b[0]) / h, m0 = i ? (d[c] - a[c]) / (d[0] - a[0]) * h : d[c] - b[c], m1 = i < K.length - 2 ? (e[c] - b[c]) / (e[0] - b[0]) * h : d[c] - b[c], t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * b[c] + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * d[c] + (t3 - t2) * m1; };
  for (let i = 0; i <= 40; i++) { const w = i / 40, T = at(w, 1) * rad, S = T - at(w, 2) * rad, f = at(w, 3) * rad; out.push([-.116 + .42 * (Math.sin(T) + Math.sin(S)) - .10 * Math.sin(f) + .10 * Math.cos(f), hipUp - .42 * (Math.cos(T) + Math.cos(S)) - .10 * Math.cos(f) - .10 * Math.sin(f), f]); }
  const lo = out[0][1], hi = out[40][1]; out.forEach((q, i) => q[1] = Math.max(0, q[1] - lerp(lo, hi, i / 40))); out.peel = peel; return out;      // he leaves the ground and lands on it exactly
};
const RUN_STEP = footPath([[0, -23, 17, 54], [.12, -22, 44, 82], [.24, -11, 76, 100], [.36, 3, 97, 102], [.48, 18, 101, 88], [.60, 31, 89, 60], [.72, 38, 64, 28], [.84, 38, 34, 3], [.93, 33, 18, -8], [1, 27, 14, -6]], .866, .42);
const WALK_STEP = footPath([[0, -20, 14, 50], [.15, -13, 41, 64], [.30, 1, 59, 57], [.45, 14, 59, 36], [.60, 23, 45, 14], [.75, 27, 24, -4], [.88, 25, 9, -13], [1, 20, 4, -13]], .872, .5);
/* Where that foot is: on the ground it moves straight back, in the air it follows the path. c: 0 ahead, 1 up, 2 turn. */
const footAt = (P, on, u, c) => { if (on) return c === 0 ? lerp(P[40][0], P[0][0], u) : c === 1 ? 0 : u > P.peel ? P[0][2] * Math.pow((u - P.peel) / (1 - P.peel), 1.5) : u < .16 ? P[40][2] * (1 - u / .16) : 0; const f = clamp(u) * 40, i = Math.min(39, Math.floor(f)); return lerp(P[i][c], P[i + 1][c], f - i); };

class Person {
  constructor(outfit) {
    const o = this.outfit = OUTFITS[outfit]; this.root = new THREE.Group(); this.tip = new THREE.Group(); this.root.add(this.tip); const hair = manHair(outfit);
    const c = skinnedCopy(dress(outfit), wearMat(), MAN_BONES); this.skin = c.mesh; this.bone = c.by; this.rest = c.rest; this.tip.add(this.skin);
    const g = new THREE.InstancedBufferGeometry(); for (const k in hair.attributes) g.setAttribute(k, hair.attributes[k]); g.setIndex(hair.index); g.instanceCount = g.full = hair.full;
    this.fur = hairMesh(g, this.tone = hairTone({ uRootDark: { value: .5 }, uDroop: { value: .10 } }), this.skin); this.tip.add(this.fur);
    const onHead = (geo, name, mat, at) => { const m = new THREE.Mesh(geo, mat), r = this.rest[name]; if (at) m.position.set(at[0] - r.x, at[1] - r.y, at[2] - r.z); else m.position.set(-r.x, -r.y, -r.z); m.castShadow = m.receiveShadow = true; this.bone[name].add(m); return m; };
    const [make, up, tip] = o.cap ? [() => capShape(o.cap, o.capRim), 1.671, 0] : o.hard ? [() => hardHat(...o.hard), 1.690, .04] : [() => ballCap(...o.ball), 1.688, .06]; this.hat = onHead(shapeOnce('hat' + outfit, make), 'head', wearMat({ twoSided: 1 }), [0, up, -.004]); this.hat.rotation.x = tip;
    if (o.pack) { const p = this.pack = new THREE.SkinnedMesh(shapeOnce('pack', () => packSkin(coatSkin('parka'))), wearMat({ twoSided: 1 })); p.frustumCulled = false; p.castShadow = p.receiveShadow = true; p.bind(this.skin.skeleton, this.skin.bindMatrix); this.tip.add(p); this.packAxe = onHead(shapeOnce('packaxe', packAxeShape), 'chest', wearMat({ twoSided: 1 })); this.packHat = onHead(shapeOnce('packhat', packHatShape), 'chest', wearMat({ twoSided: 1 })); }
    const lid = linear(o.skin).multiplyScalar(.86), rim = linear(o.skin).multiply(new THREE.Color(.34, .22, .19));
    this.eyes = [1, -1].map(s => { const e = new Eye({ r: .0125, iris: o.eyes, whites: 0xc9beb2, lid, rim, up: .27, low: .23, thick: .10, shape: [.48, .17, 1, 1] }); e.group.position.set(s * .0315, 1.6575 - 1.585, .0812 - .005); e.group.rotation.set(.02, s * .10, s * .045, 'YXZ'); this.bone.head.add(e.group); return e; });
    this.blinkAt = 2; this.glance = { x: 0, y: 0, tx: 0, ty: 0, t: 1 }; this.grip = { L: .42, R: .42 }; this.shutEyes = 0; this.reachWait = []; this.touch = null; this.stoop = 0;
    this.x = 0; this.z = 0; this.y = 0; this.yaw = 0; this.speed = 0; this.turning = 0; this.phase = 0; this.t = Math.random() * 40; this.moving = 0; this.running = 0; this.air = 0; this.airSpeed = 0;
    this.stance = {}; this.stanceGoal = {}; for (const s in STANCES) this.stance[s] = this.stanceGoal[s] = 0;
    this.arms = {}; this.armsGoal = {}; for (const a in ARMS) this.arms[a] = this.armsGoal[a] = 0; this.arms.easy = this.armsGoal.easy = 1;
    this.held = []; this.lit = this.litGoal = 0; this.lie = 0; this.lieGoal = 0; this.sprawl = 0; this.lookAt = null; this.lookYaw = 0; this.lookPitch = 0; this.throwT = -1; this.flinch = 0; this.cold = 0; this.stepped = null; this.limp = 0;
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
  hold(mesh, hand = 'R', up = null) { this.bone['hand' + hand].add(mesh); mesh.position.set((hand === 'L' ? -1 : 1) * .026, -.070, .015); mesh.castShadow = true; if (up !== null) this.held.push({ mesh, bone: this.bone['hand' + hand], up, turn: 0 }); return mesh; }

  update(dt) {
    this.t += dt;
    const B = this.bone, v = this.speed, t = this.t;
    this.moving += (part(.05, .5, v + Math.abs(this.turning) * .12) - this.moving) * ease(11, dt);
    this.running += (part(2.2, 4.4, v) - this.running) * ease(8, dt);
    const m = this.moving, run = this.running, go = Math.max(v, Math.abs(this.turning) * .22), stride = lerp(.7 + .5 * v, 1.25 + .36 * v, run), duty = lerp(.62, .31, run);
    this.phase = (this.phase + dt * go / stride) % 1;
    const p = this.phase * TAU, sw = Math.sin(p) * m, turn = Math.cos(p + .5 * run) * m;      // turn: hips go forward with the leading leg, shoulders and arms the other way
    let drop = 0, lean = 0, posed = 0; const F = { L: [0, 0], R: [0, 0] }, heel = [0, 0];
    for (const s in this.stance) {
      this.stance[s] += (this.stanceGoal[s] - this.stance[s]) * ease(8, dt); const w = this.stance[s]; if (w < .003) continue;
      const q = STANCES[s]; posed += w; drop += q.drop * w; lean += q.lean * w; heel[0] += q.heel[0] * w; heel[1] += q.heel[1] * w;
      for (const f of ['L', 'R']) { F[f][0] += q[f][0] * w; F[f][1] += q[f][1] * w; }
    }
    const T0 = this.touch; this.stoop += ((T0 && T0.low && this.handsPose === T0.as ? T0.low : 0) - this.stoop) * ease(6, dt); lean += this.stoop;      // a pup is small: lean down to reach him
    this.flinch = Math.max(0, this.flinch - dt * 2.2);
    const bob = m * lerp(.026 * part(.3, 1.8, v), .032, run) * Math.cos(p * 2 + lerp(2.39, 1.17, run)), breath = Math.sin(t * 1.7) * .006, shiver = this.cold * Math.sin(t * 38) * .014;
    const hipY = .98 - drop - m * lerp(.008 + .022 * part(.3, 1.8, v), .075, run) + bob - this.flinch * .1, fwd = lean + m * lerp(.075, .32, run) + this.flinch * .4;
    this.root.position.set(this.x, this.y + this.air, this.z); this.root.rotation.y = this.yaw;
    this.lie += (this.lieGoal - this.lie) * ease(3, dt);
    let feetY = 0, tilt = 0; if (this.lie > .02) { const s = Math.sin(this.yaw), c = Math.cos(this.yaw), f = groundY(this.x + s * .8, this.z + c * .8), h = groundY(this.x - s, this.z - c); feetY = clamp(f - this.y, -.4, .4); tilt = Math.atan(clamp((h - f) / 1.8, -.6, .6)); }   // lie along the slope
    this.tip.rotation.x = (tilt - Math.PI / 2) * this.lie; this.tip.position.set(0, (.13 - .04 * this.sprawl + feetY) * this.lie, .8 * this.lie);
    B.hips.position.set(0, hipY, -fwd * .1 - (this.stance.sit > .1 ? .1 * this.stance.sit : 0));
    B.hips.rotation.set(fwd * .35, -turn * lerp(.09, .15, run), clamp(-this.turning * v * .012, -.12, .12) + sw * .03);
    B.belly.rotation.set(fwd * .33 + breath, turn * lerp(.07, .13, run), 0);
    B.chest.rotation.set(fwd * .32 + breath, turn * lerp(.1, .20, run) + shiver, -sw * .02);
    let yaw = 0, pitch = 0;
    if (this.lookAt) { const L = this.lookAt, d = far(this.x, this.z, L.x, L.z); yaw = clamp(turnGap(this.yaw, headingTo(this.x, this.z, L.x, L.z)), -1.2, 1.2); pitch = clamp(-Math.atan2(L.y - (this.y + 1.62 - drop), Math.max(d, .2)), -.7, .85); }
    this.lookYaw += (yaw - this.lookYaw) * ease(6, dt); this.lookPitch += (pitch - this.lookPitch) * ease(6, dt);
    B.neck.rotation.set(-fwd * .45 + this.lookPitch * .4, this.lookYaw * .4, 0); B.head.rotation.set(-fwd * .5 + this.lookPitch * .6, this.lookYaw * .6 + shiver, 0);

    // arms
    const A = { L: [0, 0, 0, 0, 0, 0, 0], R: [0, 0, 0, 0, 0, 0, 0] }; let sum = 0;
    for (const a in this.arms) { this.arms[a] += (this.armsGoal[a] - this.arms[a]) * ease(9, dt); const w = this.arms[a]; if (w < .003) continue; sum += w; for (const f of ['L', 'R']) { const q = ARMS[a][f]; for (let i = 0; i < 7; i++) A[f][i] += (q[i] === undefined ? ARM_REST[i] : q[i]) * w; } }
    const free = this.arms.easy / Math.max(sum, .01); this.lit += (this.litGoal - this.lit) * ease(6, dt); if (this.lit > .003) for (let i = 0; i < 7; i++) A.L[i] = lerp(A.L[i], (ARMS.torch.L[i] === undefined ? ARM_REST[i] : ARMS.torch.L[i]) * sum, this.lit * free);      // a torch is held up whenever that hand has nothing else to do
    if (this.throwT >= 0) { this.throwT += dt; const u = this.throwT; if (u > .75) this.throwT = -1; const w = u < .28 ? smooth(0, .28, u) : 1 - smooth(.42, .75, u); A.R[0] = lerp(A.R[0], u < .28 ? 1.5 * smooth(0, .28, u) : lerp(1.5, -2.1, smooth(.28, .42, u)), Math.max(w, .01)); A.R[3] = lerp(A.R[3], u < .28 ? -1.3 : -.3, w); }
    for (const [f, s] of [['L', 1], ['R', -1]]) {
      const loose = f === 'L' ? free * (1 - this.lit) : free, swing = s * turn * lerp(.36, .56, run) * loose, drive = run * m * loose;
      B['armU' + f].rotation.set(A[f][0] / sum + swing - fwd * .35 * loose + drive * .24, s * -A[f][2] / sum, s * (A[f][1] / sum + drive * .06));
      B['armL' + f].rotation.set(A[f][3] / sum - m * loose * lerp(.12, 1.42, run) + (run > .5 ? swing * .30 : Math.min(0, swing) * .4) * loose, 0, 0);
      const h = B['hand' + f], full = h.children.some(q => q.isMesh && q.visible), want = full ? 1 : lerp(A[f][6] / sum, .8, run * free); this.grip[f] += (want - this.grip[f]) * ease(12, dt); const g = this.grip[f];
      h.rotation.set(A[f][4] / sum, -s * A[f][5] / sum, 0); B['finA' + f].rotation.z = -s * (.02 + 1.42 * g); B['finB' + f].rotation.z = -s * (.02 + 1.62 * g); B['thumb' + f].rotation.set(.30 * g, 0, -s * (.10 + .55 * g));
    }

    // hands that go to an exact spot
    for (const a in REACH) { const w = this.arms[a] / sum; if (w > .02) for (const f in REACH[a]) { const [bone, x, y, z, out] = REACH[a][f]; if (a === 'hold' && !this.held.length) continue; this.reachWait.push([f, bone, x, y, z, out, w]); } }
    // legs
    B.hips.updateMatrix(); this.inv.copy(B.hips.matrix).invert();
    const G_ = this.leg, far_ = clamp(stride * duty / .78), quick = Math.min(1, v / 4.4), c = Math.cos(this.yaw), s_ = Math.sin(this.yaw);
    for (const [f, side, off, hi] of [['L', 1, 0, 0], ['R', -1, .5, 1]]) {
      const q = (this.phase + off) % 1, on = q < duty, u = on ? q / duty : (q - duty) / (1 - duty), mix = (c, a, b) => (run < .003 ? footAt(WALK_STEP, on, u, c) * a : lerp(footAt(WALK_STEP, on, u, c) * a, footAt(RUN_STEP, on, u, c) * b, run)) * m;
      let z = mix(0, far_, quick) + F[f][0], lift = mix(1, .45 + .55 * far_, lerp(.62, 1, part(3, 5.6, v))), fold = mix(2, .4 + .6 * far_, 1), x = side * (.10 + F[f][1] - .025 * m);
      fold = lerp(fold, 0, Math.min(1, posed) * (1 - m)) + heel[hi];
      if (this.air) { lift += .12; fold += .5; z += f === 'L' ? .16 : -.1; }
      const wx = this.x + x * c + z * s_, wz = this.z - x * s_ + z * c; let y = lift; if (!this.air && this.lie < .3) y += clamp(groundY(wx, wz) - this.y, -.45, .45);
      if (m > .4 && on !== this['on' + f]) { this['on' + f] = on; if (on && this.stepped) this.stepped(f, wx, wz); }
      const cf = Math.cos(fold), sf = Math.sin(fold), W = tmpV.set(x, y - (G_.foot[0] * cf - G_.foot[1] * sf), z + .08 - (G_.foot[0] * sf + G_.foot[1] * cf)).applyMatrix4(this.inv);
      const P = B['legU' + f].position, ry = W.y - P.y, rz = W.z - P.z, D = clamp(Math.hypot(ry, rz), .1, G_.l1 + G_.l2 - .002), dir = Math.atan2(rz, -ry), a = Math.acos(clamp((G_.l1 ** 2 + D * D - G_.l2 ** 2) / (2 * G_.l1 * D), -1, 1)), au = dir + a;
      const al = Math.atan2(Math.sin(dir) * D - Math.sin(au) * G_.l1, Math.cos(dir) * D - Math.cos(au) * G_.l1), ux = G_.a1 - au, lx = G_.a2 - al - ux;
      B['legU' + f].rotation.set(ux, 0, clamp((W.x - side * .11) / .84, -.5, .5) + side * .05 * this.stance.sit); B['legL' + f].rotation.x = lx; B['foot' + f].rotation.x = fold - B.hips.rotation.x - ux - lx;
    }
    // flat out, the way a river leaves someone: one knee up, one arm flung out, head to the side
    const flat = this.lie * this.sprawl; if (flat > .01) {
      B.legUR.rotation.x -= .60 * flat; B.legLR.rotation.x += 1.12 * flat; B.footR.rotation.x += .18 * flat; B.legUL.rotation.x += .07 * flat; B.legUL.rotation.z += .16 * flat; B.legUR.rotation.z -= .12 * flat; B.footL.rotation.x += .30 * flat;
      B.armUL.rotation.x = lerp(B.armUL.rotation.x, .16, flat); B.armUL.rotation.z += 1.25 * flat; B.armLL.rotation.x = lerp(B.armLL.rotation.x, -.12, flat); B.armUR.rotation.x = lerp(B.armUR.rotation.x, .12, flat); B.armUR.rotation.z -= .42 * flat; B.armLR.rotation.x = lerp(B.armLR.rotation.x, -.22, flat); B.neck.rotation.y += .42 * flat; B.head.rotation.y += .34 * flat;
    }
    if (this.reachWait.length || this.held.length || this.touch) { this.root.updateWorldMatrix(false, false); for (const [f, bone, x, y, z, out, w] of this.reachWait) { B[bone].updateWorldMatrix(true, false); this.reach(f, spotV.set(x, y, z).applyMatrix4(B[bone].matrixWorld), w, out); } this.reachWait.length = 0; const T = this.touch; if (T) { const w = (this.arms[T.as] || 0) / sum; if (w > .02) for (const f of ['L', 'R']) if (T[f]) this.reach(f, T[f](), w, T.out); if (w < .01 && this.handsPose !== T.as) this.touch = null; } }
    if (this.held.length) this.steady(dt);

    // eyes: they look first and the head follows
    this.blinkAt -= dt; if (this.blinkAt < -.14) this.blinkAt = rand(1.6, 5.5); const g = this.glance; g.t -= dt; if (g.t < 0) { g.t = rand(.6, 2.8); g.tx = rand(-.14, .14); g.ty = rand(-.06, .06); } g.x += (g.tx - g.x) * ease(20, dt); g.y += (g.ty - g.y) * ease(20, dt);
    const shut = Math.max(this.blinkAt < 0 ? Math.sin(clamp(-this.blinkAt / .14) * Math.PI) : 0, this.shutEyes, smooth(.4, .8, this.lie), this.cold * .25); for (const e of this.eyes) e.set(shut, clamp(yaw - this.lookYaw, -.5, .5) + g.x, clamp(pitch - this.lookPitch, -.3, .3) + g.y);
    this.tone.uBand.value = this.hat.visible ? 1 : 0;
  }
  /* Bend an arm so the palm lands on a spot in the world. share: 0 keeps the pose, 1 goes all the way there. */
  reach(f, spot, share = 1, out = .4) {
    const B = this.bone, s = f === 'L' ? 1 : -1, A = B['armU' + f], E = B['armL' + f], H = B['hand' + f]; B.chest.updateWorldMatrix(true, false); const [T, u0, v0, p, u1, v1, n0, n1] = armV; T.copy(spot).applyMatrix4(tmpM.copy(B.chest.matrixWorld).invert()).sub(A.position);
    u0.copy(E.position); v0.set(-s * .026, -.070, .015).applyQuaternion(H.quaternion).add(H.position); const l1 = u0.length(), l2 = v0.length(), D = clamp(T.length(), .1, l1 + l2 - .004), a = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)); u0.divideScalar(l1); v0.divideScalar(l2); T.normalize();
    p.set(s * out, -1, -.2); p.addScaledVector(T, -p.dot(T)).normalize(); u1.copy(T).multiplyScalar(a).addScaledVector(p, h); v1.copy(T).multiplyScalar(D).sub(u1).normalize(); u1.normalize(); n1.crossVectors(u1, v1); if (n1.lengthSq() < 1e-6) return; n1.normalize(); n0.set(-1, 0, 0).addScaledVector(u0, u0.x).normalize();
    tmpM.makeBasis(u1, n1, p.crossVectors(u1, n1)); armM.makeBasis(u0, n0, T.crossVectors(u0, n0)).transpose(); armQ.setFromRotationMatrix(tmpM.multiply(armM)); A.quaternion.slerp(armQ, share); v1.applyQuaternion(armQ.invert()); armQ.setFromUnitVectors(v0, v1); E.quaternion.slerp(armQ, share);
  }
  /* Turn held things the right way after the arms have moved. two: where along it the other hand holds on. */
  steady(dt) {
    for (const h of this.held) {
      if (!h.mesh.visible) continue;
      if (h.soft) { h.upNow = h.upNow === undefined ? h.up : h.upNow + (h.up - h.upNow) * ease(h.soft, dt); h.turnNow = h.turnNow === undefined ? h.turn : h.turnNow + (h.turn - h.turnNow) * ease(h.soft, dt); } const up = h.soft ? h.upNow : h.up, turn = this.yaw + (h.soft ? h.turnNow : h.turn);
      h.bone.updateWorldMatrix(true, false); h.bone.matrixWorld.decompose(tmpV, tmpQ, scrap);
      h.mesh.quaternion.setFromEuler(tmpE.set(-up, turn, 0, 'YXZ')).premultiply(tmpQ.invert());
      if (h.two) { spotV.copy(h.mesh.position).applyMatrix4(h.bone.matrixWorld); const c = Math.cos(up) * h.two; spotV.x += Math.sin(turn) * c; spotV.y += Math.sin(up) * h.two - .012; spotV.z += Math.cos(turn) * c; this.reach(h.bone === this.bone.handR ? 'L' : 'R', spotV, 1, .15); }
    }
  }
  drop() { this.root.removeFromParent(); this.skin.skeleton.dispose(); dropHair(this.fur); }
}
const scrap = new V3(), spotV = new V3(), armV = Array.from({ length: 8 }, () => new V3()), armM = new THREE.Matrix4(), armQ = new THREE.Quaternion();
