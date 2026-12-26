'use strict';
/* The Australian shepherd: the shape of a pup and a grown dog, coat patterns, fur, face, bandana and hide coat.
   The body is modeled in pieces (body, legs, head, jaw, ears), each as fine as it needs to be, then covered in tufts of fur. */

const both = (name, b) => { const o = {}; o[name + 'L'] = [b[0][0] === '*' ? b[0].slice(1) + 'L' : b[0], b[1], b[2], b[3]]; o[name + 'R'] = [b[0][0] === '*' ? b[0].slice(1) + 'R' : b[0], -b[1], b[2], b[3]]; return o; };

/* Part numbers: 1 body, 2 neck, 3 head, 4 muzzle, 5 ear, 6 tail, 7 front leg, 8 front paw, 9 back leg, 10 back paw,
   15 inside of the ear, 20 nails, 21 inside of the mouth, 22 teeth, 23 dark lip. */
const DOG = {
  grown: {
    q: 1, seed: 5, lickNear: 0, wayOut: [.0635, .0135, .0170], earBack: [.22, 1.08, 1.0, .02],
    bones: {
      pelvis: [null, 0, .47, -.23], spine: ['pelvis', 0, .485, -.05], chest: ['spine', 0, .48, .12], neck: ['chest', 0, .54, .225], head: ['neck', 0, .672, .328], jaw: ['head', 0, .645, .3716],
      ...both('ear', ['head', .0440, .7440, .3030]), tail: ['pelvis', 0, .50, -.335],
      ...both('fU', ['chest', .082, .40, .185]), ...both('fL', ['*fU', .085, .275, .155]), ...both('fP', ['*fL', .085, .10, .175]), ...both('fT', ['*fP', .0865, .024, .201]),
      ...both('hU', ['pelvis', .078, .425, -.215]), ...both('hL', ['*hU', .085, .28, -.145]), ...both('hP', ['*hL', .085, .152, -.272]), ...both('hT', ['*hP', .0865, .023, -.237]),
      ...both('brow', ['head', .0255, .7290, .4040]), ...both('lip', ['head', .0330, .6420, .3900]), snout: ['head', 0, .6680, .4900], ...both('tip', ['*ear', .0585, .7683, .3188]),
    },
    toes: { f: .205, h: -.232 }, cells: { body: .0142, legs: .0066, head: .0062, jaw: .0052 }, soft: .04,
    body: [
      { a: [0, .484, -.248], b: [0, .484, -.10], r: [.088, .092], bone: 'pelvis', part: 1 },
      { a: [0, .476, -.10], b: [0, .466, .05], r: [.092, .108], bone: 'spine', part: 1 },
      { a: [0, .450, .04], b: [0, .442, .178], r: [.120, .114], bone: 'chest', part: 1 },
      { a: [0, .512, .06], b: [0, .542, .195], r: [.063, .064], bone: 'chest', part: 1 },
      { a: [0, .425, .185], b: [0, .468, .258], r: [.086, .070], bone: 'chest', part: 1 },
      { a: [0, .520, .200], b: [0, .655, .302], r: [.093, .066], bone: 'neck', part: 2 },
      { a: [0, .468, .256], b: [0, .604, .330], r: [.064, .050], bone: 'neck', part: 2 },
      { a: [0, .520, -.318], b: [0, .522, -.350], r: [.031, .024], bone: 'tail', part: 6 },
      { a: [.074, .405, .178], b: [.084, .285, .158], r: [.056, .037], bone: 'fU', part: 7, both: true },
      { a: [.060, .430, -.215], b: [.084, .310, -.160], r: [.084, .052], bone: 'hU', part: 9, both: true },
    ],
    legs: [
      { a: [.083, .315, .163], b: [.085, .272, .156], r: [.040, .0335], bone: 'fU', part: 7, both: true },
      { a: [.085, .275, .156], b: [.085, .125, .174], r: [.0300, .0182], bone: 'fL', part: 7, both: true, k: .02 },
      { a: [.085, .112, .177], r: .0212, bone: 'fL', part: 7, both: true, k: .012 },
      { a: [.085, .094, .180], b: [.086, .045, .191], r: [.0180, .0205], bone: 'fP', part: 8, both: true, k: .014 },
      { a: [.086, .030, .196], b: [.0865, .023, .212], r: [.0245, .0205], bone: 'fP', part: 8, both: true, k: .012 },
      ...[[-.0195, .221], [-.0068, .2305], [.0068, .2305], [.0195, .221]].map(([dx, z]) => ({ a: [.0865 + dx * .7, .023, .206], b: [.0865 + dx, .0145, z], r: [.0112, .0114], bone: 'fT', part: 8, both: true, k: .0025 })),
      { a: [.082, .335, -.168], b: [.085, .285, -.15], r: [.058, .043], bone: 'hU', part: 9, both: true },
      { a: [.085, .285, -.150], b: [.085, .172, -.262], r: [.042, .0195], bone: 'hL', part: 9, both: true, k: .02 },
      { a: [.085, .166, -.284], r: .0165, bone: 'hP', part: 10, both: true, k: .014 },
      { a: [.085, .150, -.274], b: [.086, .048, -.253], r: [.0188, .0182], bone: 'hP', part: 10, both: true, k: .014 },
      { a: [.086, .029, -.246], b: [.0865, .022, -.227], r: [.0228, .0195], bone: 'hP', part: 10, both: true, k: .012 },
      ...[[-.0178, -.2185], [-.0062, -.2095], [.0062, -.2095], [.0178, -.2185]].map(([dx, z]) => ({ a: [.0865 + dx * .7, .022, -.231], b: [.0865 + dx, .014, z], r: [.0105, .0106], bone: 'hT', part: 10, both: true, k: .0025 })),
    ],
    nails: [['fT', [[-.0195, .2315], [-.0068, .240], [.0068, .240], [.0195, .2315]]], ['hT', [[-.0178, -.208], [-.0062, -.200], [.0062, -.200], [.0178, -.208]]]],
    head: [
      { a: [0, .612, .296], b: [0, .668, .318], r: [.060, .063], bone: 'neck', part: 2 },
      { a: [.0165, .6980, .300], b: [.0150, .7010, .362], r: [.0570, .0535], bone: 'head', part: 3, both: true },             // the skull: broad, nearly flat on top
      { a: [0, .7030, .282], r: .0500, bone: 'head', part: 3 },
      { a: [0, .6660, .400], b: [0, .6600, .4800], r: [.0335, .0262], bone: 'head', part: 4, k: .026 },                         // muzzle
      { a: [0, .6800, .410], b: [0, .6735, .4900], r: [.0190, .0158], bone: 'head', part: 4, k: .018 },                         // its bridge, level with the top of the skull
      { a: [.0165, .6525, .404], b: [.0140, .6480, .4790], r: [.0232, .0184], bone: 'head', part: 4, both: true, k: .012 },     // lips
      { a: [0, .6650, .4850], r: .0205, bone: 'head', part: 4, k: .012 },
      { a: [.0385, .6680, .352], b: [.0285, .6610, .402], r: [.0385, .0280], bone: 'head', part: 3, both: true, k: .03 },       // cheeks
      { a: [.0235, .7255, .3895], r: .0212, bone: 'head', part: 3, both: true, k: .022 },                                       // brow
      { a: [0, .642, .350], r: .045, bone: 'head', part: 3, k: .03 },
      { a: [.0480, .7430, .3120], b: [.0520, .7440, .3260], r: [.0150, .0120], bone: 'head', part: 3, both: true, k: .014 },     // the root of the ear
      { a: [0, .7660, .370], b: [0, .7200, .4240], r: [.004, .004], cut: true, k: .022 },
    ],
    jaw: [
      { a: [0, .6385, .385], b: [0, .6350, .4640], r: [.0190, .0125], bone: 'jaw', part: 4 },
      { a: [.018, .6410, .378], b: [.0095, .6365, .4610], r: [.0135, .0092], bone: 'jaw', part: 4, both: true, k: .012 },
      { a: [0, .6350, .4765], r: .0128, bone: 'jaw', part: 4, k: .01 },
    ],
    ear: { root: [.0440, .7440, .3030], line: [[-.0050, -.0120, .0010, .0250], [.0015, .0100, -.0010, .0315], [.0070, .0240, .0020, .0335], [.0132, .0262, .0130, .0312], [.0196, .0165, .0270, .0262], [.0240, -.0020, .0375, .0194], [.0262, -.0225, .0445, .0112], [.0266, -.0420, .0485, .0016]], wide: [[.50, -.16, -.85], [.80, -.20, -.56]], cup: .30, thick: .0042 },
    eye: { at: [.0352, .6970, .4080], r: .0138, yaw: .46, pitch: .02, roll: -.07, up: .68 },
    nose: { at: [0, .6700, .5060], k: .94 },
    // landmarks the coat pattern is painted around
    mark: { neckA: [0, .52, .215], neckB: [0, .652, .318], bib: [0, .455, .285, .125], cheek: [[.0330, .6540, .4240], [.0600, .6720, .3400], .0290], brow: [.0262, .7290, .4090, .0122], fSock: .165, hSock: .105, fTan: .250, hTan: .20, lip: [.6340, -.02, .384, .476], blazeEnd: .345, front: .462, chinY: .6390 },
    fur: { back: .046, ruff: .080, bib: .078, rump: .070, belly: .056, legBack: .040, leg: .0115, paw: .0058, skull: .0150, cheek: .036, muzzle: .0062, ear: .0150, tail: .058, breech: .078, lift: 1, many: 1 },
  },
  pup: {
    q: .46, seed: 6, lickNear: -.029, wayOut: [.0535, .0190, .0280], gape: .62, earBack: [.30, .62, .20, .12], legScale: .82,
    bones: {
      pelvis: [null, 0, .215, -.105], spine: ['pelvis', 0, .222, -.02], chest: ['spine', 0, .22, .055], neck: ['chest', 0, .245, .105], head: ['neck', 0, .322, .142], jaw: ['head', 0, .309, .168],
      ...both('ear', ['head', .0370, .3700, .1380]), tail: ['pelvis', 0, .23, -.155],
      ...both('fU', ['chest', .042, .185, .085]), ...both('fL', ['*fU', .044, .12, .072]), ...both('fP', ['*fL', .044, .045, .08]), ...both('fT', ['*fP', .046, .015, .0925]),
      ...both('hU', ['pelvis', .042, .195, -.10]), ...both('hL', ['*hU', .046, .13, -.068]), ...both('hP', ['*hL', .046, .072, -.122]), ...both('hT', ['*hP', .0465, .014, -.102]),
      ...both('brow', ['head', .0170, .3575, .1975]), ...both('lip', ['head', .0225, .3020, .1840]), snout: ['head', 0, .3130, .2200], ...both('tip', ['*ear', .0550, .3735, .1470]),
    },
    toes: { f: .095, h: -.10 }, cells: { body: .0085, legs: .0044, head: .0043, jaw: .0034 }, soft: .024,
    body: [
      { a: [0, .213, -.115], b: [0, .218, -.045], r: [.056, .060], bone: 'pelvis', part: 1 },
      { a: [0, .202, -.045], b: [0, .204, .03], r: [.065, .066], bone: 'spine', part: 1 },
      { a: [0, .21, .02], b: [0, .209, .083], r: [.064, .057], bone: 'chest', part: 1 },
      { a: [0, .235, .095], b: [0, .305, .138], r: [.047, .042], bone: 'neck', part: 2 },
      { a: [0, .208, .098], r: .046, bone: 'chest', part: 1 },
      { a: [0, .232, -.152], b: [0, .243, -.178], r: [.018, .012], bone: 'tail', part: 6 },
      { a: [.039, .185, .083], b: [.044, .125, .072], r: [.032, .023], bone: 'fU', part: 7, both: true },
      { a: [.037, .195, -.095], b: [.045, .14, -.07], r: [.045, .031], bone: 'hU', part: 9, both: true },
    ],
    legs: [
      { a: [.0435, .14, .0745], b: [.044, .122, .0725], r: [.0255, .0225], bone: 'fU', part: 7, both: true },
      { a: [.044, .12, .073], b: [.045, .05, .08], r: [.0200, .0152], bone: 'fL', part: 7, both: true, k: .012 },
      { a: [.045, .044, .0815], b: [.0455, .024, .0865], r: [.0152, .0172], bone: 'fP', part: 8, both: true, k: .01 },
      { a: [.0455, .019, .089], b: [.046, .016, .096], r: [.0178, .0145], bone: 'fP', part: 8, both: true, k: .008 },
      ...[[-.0125, .1005], [-.0044, .1050], [.0044, .1050], [.0125, .1005]].map(([dx, z]) => ({ a: [.046 + dx * .7, .015, .095], b: [.046 + dx, .0102, z], r: [.0082, .0078], bone: 'fT', part: 8, both: true, k: .0035 })),
      { a: [.0445, .152, -.074], b: [.046, .132, -.069], r: [.0315, .0275], bone: 'hU', part: 9, both: true },
      { a: [.046, .13, -.07], b: [.046, .078, -.116], r: [.0245, .0170], bone: 'hL', part: 9, both: true, k: .012 },
      { a: [.046, .07, -.12], b: [.046, .028, -.112], r: [.0165, .0165], bone: 'hP', part: 10, both: true, k: .01 },
      { a: [.046, .019, -.107], b: [.0465, .016, -.098], r: [.0170, .0140], bone: 'hP', part: 10, both: true, k: .008 },
      ...[[-.0118, -.0935], [-.0041, -.0895], [.0041, -.0895], [.0118, -.0935]].map(([dx, z]) => ({ a: [.0465 + dx * .7, .015, -.099], b: [.0465 + dx, .0100, z], r: [.0080, .0074], bone: 'hT', part: 10, both: true, k: .0035 })),
    ],
    nails: [['fT', [[-.0125, .1075], [-.0044, .112], [.0044, .112], [.0125, .1075]]], ['hT', [[-.0118, -.087], [-.0041, -.083], [.0041, -.083], [.0118, -.087]]]],
    head: [
      { a: [0, .290, .130], b: [0, .318, .140], r: [.038, .042], bone: 'neck', part: 2 },
      { a: [.0060, .3400, .136], b: [.0055, .3405, .162], r: [.0495, .0468], bone: 'head', part: 3, both: true },
      { a: [0, .3140, .182], b: [0, .3085, .218], r: [.0250, .0192], bone: 'head', part: 4, k: .017 },
      { a: [0, .3215, .188], b: [0, .3160, .2235], r: [.0142, .0116], bone: 'head', part: 4, k: .012 },
      { a: [.0105, .3060, .192], b: [.0092, .3035, .215], r: [.0162, .0128], bone: 'head', part: 4, both: true, k: .008 },
      { a: [.0255, .3165, .162], b: [.0165, .3110, .190], r: [.0290, .0200], bone: 'head', part: 3, both: true, k: .018 },
      { a: [.0180, .3560, .1850], r: .0155, bone: 'head', part: 3, both: true, k: .016 },
      { a: [.0370, .3690, .1420], b: [.0395, .3700, .1500], r: [.0105, .0085], bone: 'head', part: 3, both: true, k: .01 },
      { a: [0, .300, .156], r: .031, bone: 'head', part: 3, k: .02 },
      { a: [0, .390, .170], b: [0, .3500, .2060], r: [.0025, .0025], cut: true, k: .015 },
    ],
    jaw: [
      { a: [0, .2985, .180], b: [0, .2950, .206], r: [.0134, .0092], bone: 'jaw', part: 4 },
      { a: [.0105, .2995, .178], b: [.0060, .2960, .2025], r: [.0092, .0074], bone: 'jaw', part: 4, both: true, k: .008 },
      { a: [0, .2952, .2080], r: .0098, bone: 'jaw', part: 4, k: .006 },
    ],
    ear: { root: [.0370, .3700, .1380], line: [[-.0040, -.0100, .0005, .0170], [.0040, .0040, -.0005, .0205], [.0110, .0092, .0030, .0212], [.0168, .0040, .0100, .0196], [.0202, -.0080, .0165, .0160], [.0216, -.0215, .0210, .0106], [.0214, -.0335, .0232, .0016]], wide: [[.50, -.16, -.85], [.76, -.16, -.62]], cup: .30, thick: .0032 },
    eye: { at: [.0256, .3335, .1950], r: .0096, yaw: .42, pitch: .02, roll: -.10, up: .74 },
    nose: { at: [0, .3165, .2375], k: .54 },
    mark: { neckA: [0, .235, .095], neckB: [0, .305, .138], bib: [0, .212, .120, .064], cheek: [[.0260, .3080, .1900], [.0455, .3190, .1540], .0225], brow: [.0172, .3580, .2010, .0088], fSock: .075, hSock: .05, fTan: .110, hTan: .092, lip: [.2975, -.02, .180, .2020], rim: .0064, teeth: .1980, blazeEnd: .150, front: .2110, chinY: .300 },
    fur: { back: .021, ruff: .025, bib: .026, rump: .024, belly: .021, legBack: .014, leg: .0088, paw: .0050, skull: .0105, cheek: .0160, muzzle: .0044, ear: .0100, tail: .030, breech: .023, lift: 1.5, many: 3.1 },
  },
};
/* Wolves share the dog's bones and way of moving, with a longer nose, ears that stand up, and a leaner coat. */
DOG.wolf = { ...DOG.grown, seed: 9, tailLong: true, ear: { root: [.046, .752, .314], line: [[-.008, -.012, .004, .0250], [.002, .020, .000, .0275], [.009, .046, -.002, .0240], [.014, .068, -.002, .0165], [.017, .084, -.001, .0085], [.018, .092, 0, .0020]], wide: [[.62, -.10, -.78], [.72, -.06, -.69]], cup: .42, thick: .0042 },
  eye: { at: [.0350, .6965, .4115], r: .0122, yaw: .50, pitch: .02, roll: .26 }, fur: { ...DOG.grown.fur, back: .050, ruff: .072, bib: .058, rump: .056, breech: .052, legBack: .022, cheek: .040, many: .72 } };

const COATS = {
  blueMerle: { name: 'Blue merle', base: 0x808b9a, patch: 0x15171d, merle: 1, tan: 0x91603c, nose: 0x232328 },
  redMerle: { name: 'Red merle', base: 0xc09a7e, patch: 0x64301d, merle: 1, tan: 0xa97a4e, nose: 0x5e362b, liver: 1 },
  blackTri: { name: 'Black tri', base: 0x17181d, patch: 0x101115, merle: 0, tan: 0x91603c, nose: 0x232328 },
  redTri: { name: 'Red tri', base: 0x6d3823, patch: 0x552818, merle: 0, tan: 0xb08558, nose: 0x5e362b, liver: 1 },
  wolf: { name: 'Wolf', base: 0x7d7a73, patch: 0x3b3834, merle: .5, tan: 0x8d8272, nose: 0x232328, plain: 1 },
};
/* Each eye: [light part of the iris, dark part]. */
const IRIS = { brown: [0x8a4f22, 0x3a1d0c], blue: [0xbfe2f6, 0x4f8fbd], amber: [0xe0a23c, 0x7a4310] };
const EYES = { brown: { name: 'Brown', c: ['brown', 'brown'] }, blue: { name: 'Blue', c: ['blue', 'blue'] }, odd: { name: 'One of each', c: ['blue', 'brown'] }, amber: { name: 'Amber', c: ['amber', 'amber'] } };

/* An ear is a sheet that rises from the skull and folds over. Points run from the root to the tip: [x, y, z, half width]. */
function earSkin(plan, ids) {
  const E = plan.ear, nu = 18, nv = 10, L = E.line, out = [], W0 = new V3(...E.wide[0]).normalize(), W1 = new V3(...E.wide[1]).normalize(), at = (u, k) => { const f = u * (L.length - 1), i = Math.min(L.length - 2, Math.floor(f)), t = f - i, P = j => L[clamp(j, 0, L.length - 1)][k], a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2); return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); };
  for (const side of [1, -1]) {
    const P = [], N = [], F = [], I = [], SI = [], SW = [], PT = [], mid = u => new V3(E.root[0] + at(u, 0), E.root[1] + at(u, 1), E.root[2] + at(u, 2)), wide = u => W0.clone().lerp(W1, smooth(.2, .7, u)).normalize(), way = u => mid(Math.min(1, u + .02)).sub(mid(Math.max(0, u - .02))).normalize(), face = u => wide(u).cross(way(u)).normalize();
    const put = (u, v, skin) => { const hw = Math.max(.0012 * plan.q, at(u, 3) * (v < 0 && !plan.tailLong ? 1 + .34 * Math.exp(-(((u - .36) / .17) ** 2)) * v : 1)), n = face(u), p = mid(u).addScaledVector(wide(u), hw * v).addScaledVector(n, hw * E.cup * (1 - u * .55) * (v * v - .35) + skin * E.thick * .5 * (1 - v * v * .7) * (1 - u * .4)); return p; };
    // the outer face shows its back after the fold, so the furry side is the one that points up at the root's back
    const base = [];
    for (const skin of [-1, 1]) for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
      const u = i / nu, v = j / nv * 2 - 1, p = put(u, v, skin), e = .012, a = put(clamp(u + e), v, skin).sub(put(clamp(u - e), v, skin)), b = put(u, Math.min(1, v + .05), skin).sub(put(u, Math.max(-1, v - .05), skin)), n = b.cross(a).normalize().multiplyScalar(skin), w = way(u);
      if (n.lengthSq() < .5) n.copy(face(u)).multiplyScalar(skin); P.push(p.x * side, p.y, p.z); N.push(n.x * side, n.y, n.z); F.push(w.x * side, w.y, w.z); const h = clamp(u / .16), e2 = smooth(.40, .68, u), S = side > 0 ? 'L' : 'R'; SI.push(ids['ear' + S], ids.head, ids['tip' + S], 0); SW.push(h * (1 - e2), 1 - h, h * e2, 0); PT.push(skin < 0 ? 5 : 15);
    }
    const one = (nu + 1) * (nv + 1), tri = (a, b, c) => (side > 0 ? I.push(a, b, c) : I.push(a, c, b));
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; tri(a, b, a + 1); tri(a + 1, b, b + 1); tri(one + a, one + a + 1, one + b); tri(one + a + 1, one + b + 1, one + b); }
    for (let i = 0; i < nu; i++) for (const j of [0, nv]) { const a = i * (nv + 1) + j, b = a + nv + 1; if (j) { tri(a, b, one + a); tri(one + a, b, one + b); } else { tri(a, one + a, b); tri(one + a, one + b, b); } }
    out.push({ position: new Float32Array(P), normal: new Float32Array(N), flow: new Float32Array(F), index: I, skinIndex: new Uint16Array(SI), skinWeight: new Float32Array(SW), part: new Float32Array(PT), count: P.length / 3 });
  }
  return out;
}

/* His brows, the corners of his mouth and the tip of his muzzle each get a bone of their own, so his face can move. Fur follows the skin. */
function loosen(s, plan, ids) {
  const B = plan.bones, f = plan.eye.r / .0138, spots = [['brow', .0235, .0165, .024, 1], ['lip', .017, .0165, .034, 1]].flatMap(([n, a, b, c, m]) => ['L', 'R'].map(S => [ids[n + S], B[n + S], a * f, b * f, c * f, m])), Z = B.snout[3];
  for (let v = 0; v < s.count; v++) {
    const x = s.position[v * 3], y = s.position[v * 3 + 1], z = s.position[v * 3 + 2]; let best = smooth(Z - .034 * f, Z + .006 * f, z), id = ids.snout;
    for (const [i, p, a, b, c, m] of spots) { const w = m * smooth(1, .15, Math.hypot((x - p[1]) / a, (y - p[2]) / b, (z - p[3]) / c)); if (w > best) { best = w; id = i; } }
    if (best < .004) continue; let at = -1, free = -1; for (let j = 0; j < 4; j++) { if (s.skinWeight[v * 4 + j] > 0) { if (s.skinIndex[v * 4 + j] === ids.head) at = j; } else free = j; } if (at < 0 || free < 0) continue;
    const w = s.skinWeight[v * 4 + at]; s.skinWeight[v * 4 + at] = w * (1 - best); s.skinWeight[v * 4 + free] = w * best; s.skinIndex[v * 4 + free] = id;
  }
}

/* Model a dog once: skin plus the roots of every tuft. Colors come later, they depend on the coat you pick. */
function modelDog(plan) {
  if (plan.made) return plan.made;
  const ids = {}; Object.keys(plan.bones).forEach((n, i) => ids[n] = i); const C = plan.cells, q = plan.q, M = plan.mark, E = plan.eye, f = plan.fur, H = plan.bones.head;
  const clay = (blobs, cell, soft) => sculpt(blobs, { cell, soft, bones: ids, joints: plan.bones, blend: Math.max(cell * 1.5, .012 * q) }), socket = { a: [E.at[0] + Math.sin(E.yaw) * E.r * .5, E.at[1], E.at[2] + Math.cos(E.yaw) * E.r * .5], r: E.r * 1.16, cut: true, both: true, k: E.r * .5 };
  const body = clay(plan.body, C.body, plan.soft), legs = clay(plan.legs, C.legs, .018 * q), head = clay([...plan.head, socket], C.head, .03 * q), jaw = clay(plan.jaw, C.jaw, .012 * q), ears = earSkin(plan, ids), hard = []; loosen(head, plan, ids);
  for (const [bone, toes] of plan.nails) for (const s of ['L', 'R']) { const k = new Kit(3), sx = s === 'L' ? 1 : -1; for (const [dx, z] of toes) { const x = sx * ((q === 1 ? .0865 : bone === 'fT' ? .046 : .0465) + dx), g = q === 1 ? 1 : .62; k.pole([x, .0150 * g, z - .006 * g], [x, .0085 * g, z + .0062 * g], .0042 * g, .0012 * g, 0x2a2624, 6); } hard.push(bitSkin(k, ids[bone + s], 20)); }
  const teeth = (list, bone) => { const k = new Kit(2); for (const [x, y, z, h, r] of list) for (const s of [1, -1]) k.pole([x * s, y, z], [x * s * 1.04, y + h, z + Math.abs(h) * .12], r, r * .25, 0xf2ead8, 6); hard.push(bitSkin(k, ids[bone], 22)); };
  { const F = M.teeth || M.front, y = M.lip[0]; teeth([[.0115 * q, y + .003 * q, F - .004 * q, .0125 * q, .0026 * q], [.0070 * q, y + .003 * q, F + .003 * q, .0055 * q, .0018 * q], [.0025 * q, y + .003 * q, F + .005 * q, .005 * q, .0017 * q]], 'jaw'); teeth([[.0128 * q, y + .012 * q, F + .002 * q, -.0135 * q, .0028 * q]], 'head'); }
  // the inside of the mouth: skin that faces the gap between the jaws and is covered when his mouth is shut
  for (const [s, way, other] of [[head, -1, jaw], [jaw, 1, head]]) for (let v = 0; v < s.count; v++) { const x = s.position[v * 3], y = s.position[v * 3 + 1], z = s.position[v * 3 + 2]; if (s.part[v] === 4 && s.normal[v * 3 + 1] * way > .72 && Math.abs(x) < .022 * q && z > M.lip[2] - .003 * q && z < M.lip[3] + .002 * q && (way > 0 ? y > M.lip[0] - .006 * q : y < M.lip[0] + .012 * q) && other.field(x, y, z) < (way > 0 ? .0045 : .0005) * q) s.part[v] = 21; else if (way > 0 && s.part[v] === 4 && z > M.lip[2] && y > M.lip[0] - (M.rim || 1) && head.field(x, y, z) < -.0012 * q) s.part[v] = 23; }
  const skins = [body, legs, head, jaw, ...ears, ...hard], skin = gather(skins);

  /* ---- which way fur grows, how long and how thick, for every spot ---- */
  const A = new V3(...M.neckA), dir = new V3(...M.neckB).sub(A), len = dir.length(); dir.normalize(); const nose = plan.nose.at, eye = E.at, many = f.many, z0 = plan.bones.pelvis[3], zc = plan.bones.chest[3], up = f.lift;
  const along = (x, y, z) => ((x - A.x) * dir.x + (y - A.y) * dir.y + (z - A.z) * dir.z) / len;
  const rule = (p, x, y, z, n) => {
    if (p >= 20) return null; const ax = Math.abs(x), sx = Math.sign(x) || 1, W = q < 1 ? .6 : 1;
    if (p === 5) { const r = far(x, y, sx * plan.ear.root[0], plan.ear.root[1]), fold = plan.tailLong ? 0 : smooth(.014 * q, .024 * q, y - plan.ear.root[1]); return { many: 16 * many, len: f.ear * (r < .022 * q ? 1.8 : 1) * (1 - .55 * fold), wide: .0036 * W, lift: lerp(.12, .035, fold) * up, messy: .10, swirl: .13, swirlSize: 60 / q, shine: .5 }; }
    if (p === 15) return { many: 6 * many, len: f.ear * .9, wide: .0034 * W, lift: .16, messy: .2, shine: .2 };
    if (p === 3 || p === 4) {
      const e = Math.hypot(ax - eye[0], y - eye[1], z - eye[2]) / E.r; if (e < 1.04) return null; const nz = Math.hypot(x, y - nose[1], z - nose[2]); if (nz < .0150 * q) return null;
      const close = smooth(1.0, 2.6, e), back = clamp((H[3] + .072 * q - z) / (.075 * q)), low = clamp((H[2] - .008 * q - y) / (.03 * q)), c = [x * .9, y - nose[1] + .012 * q, z - nose[2] - .02 * q];
      if (p === 4) { const lip = Math.abs(y - lipAt(M, q, z)); return { many: 30 * many, len: lerp(f.muzzle * .8, f.muzzle * 1.7, smooth(nose[2] - .02 * q, H[3] + .07 * q, z)) * (lip < .004 * q ? .7 : 1), wide: .0025 * W, lift: .10 * up, comb: c, messy: .09, swirl: .10, swirlSize: 90 / q, shine: .35 }; }
      const side = clamp((ax - .036 * q) / (.02 * q)), long = back * clamp(low + side * .8); return { many: lerp(20, 8, long) * many, len: lerp(f.muzzle * 1.15, lerp(f.skull, f.cheek, long), close), wide: lerp(.0030, .0062, long * close) * (q < 1 ? .72 : 1), lift: lerp(.13, .40, long) * up, comb: [c[0] + sx * side * .03 * q, c[1] - long * .06 * q, c[2]], messy: lerp(.12, .2, long), swirl: .22, swirlSize: 55 / q, shine: .5 };
    }
    const t = along(x, y, z);
    if (p === 2) { const front = n.z * .8 - n.y * .5; return { many: (q < 1 ? 5.2 : 3.6) * many, len: lerp(f.ruff, f.bib, clamp(front)) * smooth(1.3, .7, t), wide: .0098 * (q < 1 ? .46 : 1), lift: .5 * up, comb: [n.x * .55 - dir.x, -dir.y - .1, -dir.z - .25 + (front > .3 ? .35 : 0)], messy: .14, swirl: .34, shine: .5 }; }
    if (p === 1) {
      const belly = smooth(-.35, -.75, n.y), top = smooth(.45, .85, n.y), front = smooth(zc + .07 * q, zc + .15 * q, z) * smooth(-.1, .5, n.z), rear = smooth(z0 + .005, z0 - .045 * q, z), sh = smooth(-.35, .25, t) * (1 - belly);
      return { many: 3 * many, len: lerp(lerp(lerp(lerp(f.back, f.ruff * .85, sh), f.belly, belly), f.bib, front), f.rump, rear), wide: .0094 * W, lift: lerp(.38, .28, top) * up, comb: [n.x * .12 * (1 - belly), lerp(lerp(-.55, -.06, top), -.75, Math.max(belly, front, rear * .8)), lerp(-1, -.2, Math.max(front, belly * .6))], messy: .13, swirl: .36, shine: .7 };
    }
    if (p === 6) return { many: 6 * many, len: f.tail, wide: .0098 * W, lift: .42 * up, comb: [n.x * .3, -.8, -.75], messy: .2, swirl: .25, shine: .6 };
    if (p === 7) { const high = smooth(M.fTan, M.fTan * 1.3, y), rearF = smooth(-.15, -.7, n.z) * smooth(M.fSock * .45, M.fTan * .8, y), flow = smooth(.82, 1.12, y / plan.bones.fUL[2]); return { many: lerp(q < 1 ? 9 : 12, 3.9, Math.max(high, rearF * .6)) * many, len: lerp(lerp(f.leg, f.back * .8, high), f.legBack, rearF * (1 - high)), wide: lerp(.0038, .0088, Math.max(high, rearF)) * W, lift: lerp(.12, .44, Math.max(rearF, high * .5)) * up, comb: [n.x * .1, lerp(-1, -.6, flow), lerp(-.12 - rearF * .75, -1, flow)], messy: lerp(.10, .14, Math.max(high, rearF)), swirl: .16, swirlSize: 45 / q, shine: .5 }; }
    if (p === 8 || p === 10) { const toe = smooth(.05 * q, .02 * q, y), rearF = p === 10 ? smooth(-.2, -.7, n.z) * smooth(.05 * q, .09 * q, y) : 0; if (n.y < -.75) return null; return { many: (q < 1 ? 12 : 17) * many, len: lerp(f.paw * 1.15, f.leg * 1.6, rearF), wide: .0032 * W, lift: lerp(.11, .34, rearF) * up, comb: [0, -.7, lerp(-.1, 1, toe) - rearF], messy: .11, swirl: .12, swirlSize: 60 / q, shine: .3 }; }
    if (p === 9) { const high = smooth(M.hTan, M.hTan * 1.55, y), rearF = smooth(-.1, -.6, n.z) * smooth(M.hTan * .75, M.hTan * 1.25, y), flow = smooth(.74, 1.08, y / plan.bones.hUL[2]); return { many: lerp(q < 1 ? 9 : 11.5, 3.6, Math.max(high, rearF)) * many, len: lerp(lerp(f.leg, f.back, high), f.breech, rearF), wide: lerp(.0038, .0092, Math.max(high, rearF)) * W, lift: lerp(.12, .42, Math.max(high, rearF)) * up, comb: [n.x * .1, lerp(-1, -.66, flow), lerp(lerp(-.35, -.7, rearF), -1, flow)], messy: lerp(.10, .15, Math.max(high, rearF)), swirl: .26, shine: .55 }; }
    return null;
  };
  const deep = -.0035 * q, F4 = [body.field, legs.field, head.field, jaw.field], chin = (y, z) => M.rim && y < M.lip[0] - M.rim && z > M.lip[2], buried = (x, y, z) => { for (const g of F4) if (g(x, y, z) < deep && !(g === head.field && chin(y, z))) return true; return false; };      // a pup's chin hides inside his muzzle, but you see it when he yawns
  const roots = growHair(skin, rule, plan.seed, buried);

  // under the bandana and under the hide coat the fur is pressed flat
  const ring = .42, under = (x, y, z, L) => {
    if (q === 1 && x > .03 && z > .09 && y < .172 && y > .054) return [2, 0];      // 2: under the cloth around his paw
    const t = along(x, y, z), cloth = t < ring && z > A.z - .01 * q ? smooth(-.012 * q, .012 * q, y - (A.y - .012 * q - .178 * q * (1 - Math.abs(x) / (.118 * q)))) : 0;
    const band = t > ring ? clamp((1 - (Math.max(0, t - ring - .10) * len + .004) / L) / .78) : smooth(.17, .11, ring - t); return [Math.max(band, cloth * .97), q === 1 ? smooth(-.315, -.29, z) * smooth(.205, .18, z) * smooth(.36, .41, y) : 0];
  };
  return plan.made = { ids, skin, roots, under, along, hull: body.field, legs: legs.field };
}

/* Where his lips meet, at this distance along the muzzle. It curves up at the corner. */
const lipAt = (M, q, z) => { const b = Math.max(0, M.lip[2] + .022 * q - z) / q; return M.lip[0] - .006 * q * smooth(M.lip[3] - .02 * q, M.lip[2] + .03 * q, z) + b * b * 9 * q; };

/* Paint one spot of the coat. Puts the color in out and gives back how gray that spot turns with age. */
function coatAt(o, plan, p, x, y, z, nx, ny, nz, out) {
  const M = plan.mark, q = plan.q, k = 1 / (q < 1 ? .56 : 1), X = (x + o.spot[0]) * k, Y = (y + o.spot[1]) * k, Z = (z + o.spot[2]) * k, a = cloudy(X * 13 + 3, Y * 13, Z * 13), b = cloudy(X * 31 + 9, Y * 31, Z * 31), d = cloudy(X * 88, Y * 88 + 5, Z * 88), ax = Math.abs(x);
  const edge = (a - .5) * .55 + (b - .5) * .55 + (d - .5) * .3, spots = smooth(.485, .545, cloudy(X * 10.5 + b * .5, Y * 10.5 + d * .22 + 7, Z * 10.5 + b * .4) * .72 + b * .28), fleck = smooth(.64, .74, b * .5 + d * .5);
  out.copy(o.base).multiplyScalar(.80 + .42 * b); tmpC.copy(o.patch).multiplyScalar(.8 + .5 * d); out.lerp(tmpC, Math.max(spots, fleck * .75) * o.merle);
  let white = -1, tan = -1, age = 0, crack = 1;
  if (p === 1 || p === 2) {
    const A = M.neckA, B = M.neckB, L2 = (B[1] - A[1]) ** 2 + (B[2] - A[2]) ** 2, t = ((y - A[1]) * (B[1] - A[1]) + (z - A[2]) * (B[2] - A[2])) / L2, topside = clamp(ny * .7 - nz * .4);
    white = Math.max((1 - Math.hypot(ax, y - M.bib[1], z - M.bib[2]) / M.bib[3]) * 2 + .35, 1.25 - Math.abs(t - .40) / lerp(.27, .15, topside) - smooth(.12, .62, topside) * 2.2, p === 2 ? nz * 1.5 - ny * .4 : -1, p === 1 ? (-ny - .62) * 2.6 : -1); if (p === 2) age = .1 * clamp(t);
  } else if (p === 7) { white = (M.fSock - y) / (.065 * q) + .5; tan = (M.fTan + .02 * q - y) / (.095 * q) + (nx * Math.sign(x) < -.3 ? .3 : 0) - nz * .18; }
  else if (p === 8 || p === 10) { white = 2; const w = q === 1 ? [.0865, .0133, .204, -.232] : [p === 8 ? .046 : .0465, .0086, .0905, -.0995], dx = Math.min(Math.abs(ax - w[0]), Math.abs(Math.abs(ax - w[0]) - w[1])), fwd = z - (p === 8 ? w[2] : w[3]); if (fwd > 0 && y < .032 * q) crack = lerp(1, .34, smooth(.0030 * q, .0008 * q, dx) * smooth(0, .012 * q, fwd)); if (p === 10) { white = (M.hSock - y) / (.05 * q) + .5; tan = 1; } }
  else if (p === 9) { white = (M.hSock - y) / (.05 * q) + .4; tan = (M.hTan + .01 * q - y) / (.09 * q) + (nx * Math.sign(x) < -.3 ? .4 : 0) - nz * .15; }
  else if (p === 3 || p === 4) {
    const H = plan.bones.head, E = plan.eye.at, lz = z - H[3], open = smooth(E[2] + .006 * q, M.front - .016 * q, z + (E[1] - .020 * q - y) * .55) * smooth(E[1] + .026 * q, E[1] - .004 * q, y);      // a stripe between the eyes that opens out over the muzzle, further back the lower you look
    const half = lerp(.0050, .0088, smooth(M.blazeEnd, E[2], z)) * q + open * (q < 1 ? .021 : .030) * q, off = Math.abs(x + (cloudy(Z * 30, Y * 30, 4.5) - .5) * .010 * q * (1 - open));
    if (z > M.blazeEnd - .012 * q && y > M.chinY) white = (half - off) / (lerp(.0055, .0140, open) * q) + .5 - smooth(M.blazeEnd + .02 * q, M.blazeEnd - .012 * q, z) * 1.6;
    white = Math.max(white, (z - M.front) / (.012 * q) + .5 - smooth(E[1] - .012 * q, E[1] + .012 * q, y) * 9, (M.chinY - y) / (.012 * q) + .5);
    const [ca, cb, cr] = M.cheek, cx = cb[0] - ca[0], cy = cb[1] - ca[1], cz = cb[2] - ca[2], ct = clamp(((ax - ca[0]) * cx + (y - ca[1]) * cy + (z - ca[2]) * cz) / (cx * cx + cy * cy + cz * cz));
    tan = Math.max((1 - Math.hypot(ax - ca[0] - cx * ct, y - ca[1] - cy * ct, z - ca[2] - cz * ct) / cr) * 1.5 + .26, 1.2 - Math.hypot(y - M.lip[0] - .008 * q, z - M.lip[2] + .004 * q) / (.021 * q), (1 - Math.hypot(((ax - M.brow[0]) - (y - M.brow[1]) * .45) * .80, ((y - M.brow[1]) + (ax - M.brow[0]) * .45) * 1.15, (z - M.brow[2]) * .8) / M.brow[3]) * 1.7);
    const near = Math.hypot(ax - E[0], y - E[1], z - E[2]) / plan.eye.r; age = p === 4 ? 1 : clamp((.05 + .30 * smooth(.03 * q, .11 * q, lz) + .30 * smooth(2.8, 1.2, near)) * (.55 + .9 * d)); if (near < 1.75) { white = Math.min(white, (near - 1.35) * 2); tan = Math.min(tan, (near - 1.2) * 3); }
  } else if (p === 5) age = .14;
  if (o.plain) {                                                       // wolves: gray on top, pale below, dark along the back
    out.lerp(o.tan, smooth(.45, .30, y) * .6); out.lerp(tmpC.copy(o.patch), smooth(.5, .62, y) * (p === 1 || p === 2 ? .55 : .2)); if (white > .4 + edge) out.lerp(tmpC.setRGB(.44, .41, .36), .7);
  } else {
    if (p === 15) { out.lerp(tmpC.copy(o.tan).multiplyScalar(.30), .6); return .1; }
    const T = smooth(.24, .74, tan + edge * .8), Wh = smooth(.38, .58, white + edge); out.lerp(tmpC.copy(o.tan).multiplyScalar(.66 + .6 * b), T * .94); out.lerp(tmpC.setRGB(.87, .835, .78).multiplyScalar((.92 + .14 * b) * crack), Wh);
  }
  if (p === 4 || p === 3) { const lip = Math.abs(y - lipAt(M, q, z)) / (.0024 * q); if (lip < 1 && z > M.lip[2] && z < M.lip[3] && ny < .5 && ny > -.75) out.multiplyScalar(lerp(lerp(.72, .12, smooth(M.lip[2] + .008 * q, M.lip[2] + .034 * q, z)), 1, smooth(.3, 1, lip)));      // the line of his mouth fades out at the corner
    if (p === 4 && Math.hypot(ax, (y - plan.nose.at[1]) * 1.25, z - plan.nose.at[2] + .006 * q) < .0165 * q) out.multiplyScalar(.10);      // dark skin behind his nose
    if (p === 4 && ax < .0022 * q && z > M.front && y < plan.nose.at[1] - .008 * q) out.multiplyScalar(.28);                     // the crease under his nose
    const rim = Math.hypot(ax - plan.eye.at[0], y - plan.eye.at[1], z - plan.eye.at[2]) / plan.eye.r; if (rim < 1.5) out.multiplyScalar(lerp(o.liver ? .42 : .16, 1, smooth(1.12, 1.5, rim))); }
  return age;
}
const HARD = { 20: 0x26211f, 21: 0x4a2021, 22: 0xe8dfca, 23: 0x2b2121 };

/* The finished look for one coat: colored skin and colored fur. Kept, so three wolves share one. */
function dressDog(plan, look) {
  const key = JSON.stringify([look.coat, look.spot || 0]); plan.looks = plan.looks || {}; if (plan.looks[key]) return plan.looks[key];
  const { skin, roots, under } = modelDog(plan), c = COATS[look.coat] || COATS.blackTri, o = { base: linear(c.base), patch: linear(c.patch), tan: linear(c.tan), merle: c.merle, plain: c.plain, liver: c.liver, spot: look.spot || [0, 0, 0] }, col = new THREE.Color(), n = skin.count, sc = new Float32Array(n * 3), sa = new Float32Array(n);
  for (let v = 0; v < n; v++) { const p = skin.part[v]; if (HARD[p]) col.set(p === 23 && o.liver ? 0x4f2f25 : HARD[p]); else { sa[v] = coatAt(o, plan, p, skin.position[v * 3], skin.position[v * 3 + 1], skin.position[v * 3 + 2], skin.normal[v * 3], skin.normal[v * 3 + 1], skin.normal[v * 3 + 2], col); col.multiplyScalar(p > 2 && p !== 6 ? lerp(.55, .88, smooth(.18, .5, col.g)) : .55); } sc[v * 3] = col.r; sc[v * 3 + 1] = col.g; sc[v * 3 + 2] = col.b; }
  const tone = new Float32Array(roots.n * 3), more = new Float32Array(roots.n * 4);
  roots.list.forEach((h, i) => { const age = coatAt(o, plan, h.part, h.x, h.y, h.z, h.n.x, h.n.y, h.n.z, col), u = under(h.x, h.y, h.z, h.len); tone.set([col.r, col.g, col.b], i * 3); more.set([age, u[0], u[1], h.shine], i * 4); });
  const lid = new THREE.Color(); coatAt(o, plan, 3, plan.eye.at[0] + .004, plan.eye.at[1] + plan.eye.r * 1.5, plan.eye.at[2] - .004, .5, .5, .6, lid);
  const geo = skinGeo(skin, sc); geo.setAttribute('aAge', new THREE.BufferAttribute(sa, 1));
  return plan.looks[key] = { skin: geo, tone: new THREE.InstancedBufferAttribute(tone, 3), more: new THREE.InstancedBufferAttribute(more, 4), lid: new THREE.Color(Math.max(.030, lid.r), Math.max(.031, lid.g), Math.max(.036, lid.b)) };
}

/* The nose: leather with two nostrils and a groove. */
const noseShape = () => shapeOnce('nose', () => {
  const s = sculpt([
    { a: [-.0078, .0038, 0], b: [.0078, .0038, 0], r: [.0110, .0110] }, { a: [0, -.003, -.001], b: [0, -.0092, -.003], r: [.0092, .0066] }, { a: [.0118, -.0008, -.003], r: .0074, both: true, k: .006 }, { a: [0, .002, -.012], r: .013 },
    { a: [.0078, -.0002, .0112], r: .0040, both: true, cut: true, k: .002 }, { a: [.0080, -.0014, .0100], b: [.0172, -.0032, .0010], r: [.0025, .0014], both: true, cut: true, k: .0018 }, { a: [0, .0005, .0122], b: [0, -.013, .0075], r: [.0010, .0012], cut: true, k: .0018 },
  ], { cell: .00165, soft: .007 }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(s.position, 3)); g.setAttribute('normal', new THREE.BufferAttribute(s.normal, 3)); g.setIndex(s.index); return g;
});
const wetMat = color => paint(new THREE.MeshPhongMaterial({ color, shininess: 26, specular: 0x262626 }), { key: 'wet', vHead: 'varying vec3 vLocal;', vPlace: 'vLocal = position;', fHead: 'varying vec3 vLocal; float wetHole;',
  fColor: `{ vec3 h = vec3(abs(vLocal.x), vLocal.yz) - vec3(.0084, -.0006, .0112); float hole = smoothstep(.0026, .0052, length(h*vec3(.8,1.1,.6))); vec3 w = vec3(abs(vLocal.x), vLocal.yz) - vec3(.0080,-.0014,.0100), d = vec3(.0092,-.0018,-.0090); float t = clamp(dot(w, d)/dot(d, d), 0., 1.), r = mix(.0033, .0027, t); hole = min(hole, smoothstep(r*1.15, r*1.8, length(w - d*t))); wetHole = hole; diffuseColor.rgb *= mix(.05, 1., hole); }`,
  fNormal: `{ vec3 q = vLocal*1250., r = vLocal*2900.; normal = normalize(normal + ((vec3(softNoise(q.xy+q.z), softNoise(q.yz+4.+q.x), softNoise(q.zx+9.+q.y))-.5)*.16 + (vec3(softNoise(r.xy+r.z), softNoise(r.yz+7.+r.x), softNoise(r.zx+2.+r.y))-.5)*.14)*wetHole); }`,
  fLight: `{ reflectedLight.directSpecular *= wetHole; vec3 up = normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz), sky = vec3(.6); float open = smoothstep(.0, .06, max(diffuseColor.g, diffuseColor.r)*4.);
    #if NUM_HEMI_LIGHTS > 0
      sky = hemisphereLights[0].skyColor;
    #endif
    sky = mix(sky, vec3(dot(sky, vec3(.333))), .6); totalEmissiveRadiance += sky*open*wetHole*(.012 + .046*smoothstep(.15, .95, dot(normal, up))); }` });
/* The tongue: a soft strip, thicker in the middle, with a crease down the top. It lies in his mouth, slides out over his lower lip and hangs down from there, or curls up over his nose.
   Here it is flat. TONGUE bends it along the way out of his mouth: uWay is where the lip is, how high, and how round his chin is. */
const LICK = [[.0115, .052], [.0165, .080], [.0400, .0915], [.0665, .0965], [.0900, .0885]];
const tongueShape = () => shapeOnce('tongue', () => {
  const p = [], l = [], f = [], i = [], nu = 24, nv = 10, ring = nv * 2; for (let a = 0; a <= nu; a++) for (let b = 0; b < ring; b++) {
    const u = a / nu, top = b <= nv, v = top ? b / nv * 2 - 1 : 3 - b / nv * 2, tip = Math.sqrt(1 - Math.pow(u, 7)), end = 1 - smooth(.78, 1, u), t = Math.max(0, u - .42) / .58, up = Math.sin(Math.min(1, u / .42) * Math.PI * .5), x = v * .0140 * tip;
    const o = top ? .0046 * (1 - v * v) * lerp(.4, 1, end) - .0024 * Math.exp(-v * v * 26) * end : -.0030 * Math.sqrt(1 - v * v) * lerp(.35, 1, end);
    p.push(x * (.78 + .30 * u), o, u); f.push(x * (.78 + .30 * u), o, u * .118);
    { const g = t * 4, k = Math.min(3, Math.floor(g)), w = g - k, P = j => LICK[clamp(j, 0, 4)], c = q => { const [A, B, C, D] = [P(k - 1)[q], P(k)[q], P(k + 1)[q], P(k + 2)[q]]; return .5 * (2 * B + (C - A) * w + (2 * A - 5 * B + 4 * C - D) * w * w + (3 * B - A - 3 * C + D) * w * w * w); }; l.push(x * (.78 + .34 * u), t ? c(0) + o * (1 - t) : o + LICK[0][0] * up, t ? c(1) + o * t : LICK[0][1] * u / .42); }
    if (a < nu) { const q = a * ring + b, n = a * ring + (b + 1) % ring; i.push(q, q + ring, n, n, q + ring, n + ring); } }
  const sides = L => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(L, 3)); g.setIndex(i); g.computeVertexNormals(); return g.attributes.normal; };
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', sides(f)); g.setAttribute('licking', new THREE.Float32BufferAttribute(l, 3)); g.setAttribute('lickSide', sides(l)); g.setIndex(i); g.boundingSphere = new THREE.Sphere(new V3(0, .01, .06), .11); return g;
});
const TONGUE = {
  vHead: `attribute vec3 licking, lickSide; uniform float uOut, uLick, uSide, uNear, uHang, uLoll, uCurl; uniform vec3 uWay;
    vec4 wayOut(float d) {      // d along the way. xy: how far forward and up that is, zw: which way it goes there
      float q = min(1., d/.026)*1.5708; if (d < uWay.x) return vec4(d, uWay.y*sin(q), normalize(vec2(1., uWay.y*60.4*cos(q))));
      float e = min((d - uWay.x)/uWay.z, uHang), m = max(0., d - uWay.x - uWay.z*uHang); return vec4(uWay.x + uWay.z*sin(e) + cos(uHang)*m, uWay.y - uWay.z*(1. - cos(e)) - sin(uHang)*m, cos(e), -sin(e)); }`,
  vNormal: `{ vec4 w = wayOut(position.z*mix(.052, .124, uOut)); objectNormal = normalize(mix(vec3(objectNormal.x, objectNormal.y*w.z + objectNormal.z*w.w, objectNormal.z*w.z - objectNormal.y*w.w), lickSide, uLick)); }`,
  vPlace: `{ float d = position.z*mix(.052, .124, uOut), o = position.y + uCurl*uOut*.012*pow(max(0., position.z - .6)/.4, 2.); vec4 w = wayOut(d);
    transformed = mix(vec3(position.x*mix(.90, 1., uOut) + uLoll*max(0., d - uWay.x), w.y + o*w.z, w.x - o*w.w), licking + vec3(uSide*.020*smoothstep(.40, 1., position.z), 0., -uNear*smoothstep(.16, .60, position.z)), uLick); }`,
};

class DogBody extends Beast {
  constructor(stage, look) {
    const plan = DOG[look.coat === 'wolf' ? 'wolf' : stage], coat = COATS[look.coat] || COATS.blackTri, dress = dressDog(plan, look);
    const tone = hairTone({ uSleek: { value: .45 } }), skinMat = paint(new THREE.MeshLambertMaterial({ vertexColors: true }), {
      key: 'dogskin', uniforms: tone, vHead: 'attribute float aAge; varying float vAge; varying vec3 vRest;', vPlace: 'vRest = position; vAge = aAge;', fHead: 'uniform float uWetDog, uOld; varying vec3 vRest; varying float vAge;',
      fColor: 'diffuseColor.rgb = mix(diffuseColor.rgb, max(diffuseColor.rgb, vec3(.42,.41,.40)), vAge*uOld); diffuseColor.rgb *= (.82 + .36*softNoise(vRest.xz*420. + vRest.y*150.))*(1.-uWetDog*.4);',
    });
    super(plan, dress.skin, skinMat); this.stage = stage; this.tone = tone; this.dress = dress;
    // shadows come from a slightly bigger body, so the fur seems to cast one too
    const fat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); fat.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normalize(objectNormal_)*${(.011 * plan.q).toFixed(4)}*smoothstep(${(.08 * plan.q).toFixed(3)}, ${(.3 * plan.q).toFixed(3)}, position.y);`).replace('void main() {', 'void main() { vec3 objectNormal_ = normal;'); }; fat.customProgramCacheKey = () => 'fat' + plan.q; this.skin.customDepthMaterial = fat;
    this.fur = hairMesh(hairGeo(modelDog(plan).roots, dress.tone, dress.more), tone, this.skin); this.root.add(this.fur); this.furry(1);
    this.face(plan, coat, EYES[look.eyes] || EYES.brown, dress); this.blinkAt = 2; Emote.start(this); this.flow = new V3(); this.glance = { x: 0, y: 0, tx: 0, ty: 0, t: 1 };
    if (plan.tailLong) this.longTail(look);
  }
  /* How much of the fur to draw. share: 1 all of it. */
  furry(share) { this.share = share; thinHair(this.fur, share * G.detail.fur); }
  face(plan, coat, eyes, dress) {
    const H = plan.bones.head, head = this.bone.head, rel = p => new V3(p[0] - H[1], p[1] - H[2], p[2] - H[3]), N = plan.nose, E = plan.eye, dark = coat.liver ? new THREE.Color(.050, .019, .012) : new THREE.Color(.004, .0034, .0034);      // red dogs have brown skin around their eyes
    const n = new THREE.Mesh(noseShape(), wetMat(linear(coat.nose))); const Z = plan.bones.snout, tip = this.bone.snout; n.position.set(N.at[0] - Z[1], N.at[1] - Z[2], N.at[2] - Z[3]); n.scale.setScalar(N.k); n.rotation.x = -.08; n.receiveShadow = true; tip.add(n); this.nose = n; this.eyes = [];
    [1, -1].forEach((s, i) => {
      const c = IRIS[eyes.c[i]], e = new Eye({ r: E.r, iris: c, lid: dress.lid, rim: dark, up: E.up || (plan.q < 1 ? .76 : .60), low: plan.q < 1 ? .50 : .46, thick: .11, seam: .34, flat: .20, shape: [.89, plan.q < 1 ? .56 : .46, 1, 1], whites: 0x4a3a32 });
      e.group.position.copy(rel([E.at[0] * s, E.at[1], E.at[2]])); e.group.rotation.set(-E.pitch, E.yaw * s, E.roll * s, 'YXZ'); head.add(e.group); this.eyes.push(e);
    });
    { const whiskers = () => { const k = new Kit(11), q = plan.q, r = makeRandom(4), c = linear(0xb9b4ac), F = plan.mark.front; for (const s of [1, -1]) for (let i = 0; i < 9; i++) { const row = i % 3, col = Math.floor(i / 3), a = new V3(s * (.0265 - col * .0022) * q, plan.mark.lip[0] + (.012 + row * .0055) * q, F - (.026 - col * .0105) * q), L = (.050 + r() * .022) * q, d = new V3(s * (.86 + r() * .1), .12 - row * .12 - r() * .1, -.18 + col * .22).normalize(), w = .00042 * Math.max(q, .7); let p = a, u; for (let j = 1; j <= 4; j++) { const t = j / 4, n = a.clone().addScaledVector(d, L * t); n.y -= t * t * L * .22; const e = w * (1 - (j - 1) / 4), g = w * (1 - t); k.face([[p.x, p.y + e, p.z], [p.x, p.y - e, p.z], [n.x, n.y - g, n.z], [n.x, n.y + g, n.z]], 0xb9b4ac); p = n; } } return k.shape(); };
      const m = new THREE.Mesh(plan.whiskers || (plan.whiskers = whiskers()), plainMat({ twoSided: 1 })); m.position.set(-Z[1], -Z[2], -Z[3]); this.whiskers = m; tip.add(m); }
    const J = plan.bones.jaw, chin = plan.jaw[plan.jaw.length - 1], t = new THREE.Mesh(tongueShape(), paint(new THREE.MeshPhongMaterial({ color: 0xc9606c, shininess: 50, specular: 0x4a3a3a, side: THREE.DoubleSide }), { key: 'tongue', uniforms: this.lick = { uOut: { value: 0 }, uLick: { value: 0 }, uSide: { value: 0 }, uNear: { value: plan.lickNear }, uHang: { value: 1.3 }, uLoll: { value: 0 }, uCurl: { value: .35 }, uWay: { value: new V3(...plan.wayOut) } }, ...TONGUE })); t.position.set(0, plan.mark.lip[0] - J[2] - .001 * plan.q, chin.a[2] + chin.r - J[3] - .0793 * plan.q); t.receiveShadow = true; this.tongue = t; this.tongueY = t.position.y; this.bone.jaw.add(t);
  }
  /* When he is old he is gray around the eyes and on his muzzle. */
  age(old) { const c = this.dress.lid; this.tone.uOld.value = old ? 1 : 0; for (const e of this.eyes) e.lids(old ? new THREE.Color(Math.max(c.r, .135), Math.max(c.g, .130), Math.max(c.b, .126)) : c); }
  /* A long bushy tail, for wolves. */
  longTail(look) {
    const m = new THREE.Mesh(shapeOnce('wolftail', () => { const k = new Kit(4); k.pole([0, .01, .02], [0, -.07, -.13], .024, .034, 0x5c5952, 8); k.pole([0, -.07, -.13], [0, -.2, -.2], .034, .03, 0x4c4943, 8); k.pole([0, -.2, -.2], [0, -.32, -.225], .03, .008, 0x33302c, 8); return k.shape(); }), plainMat({ round: 1 })); m.castShadow = true; this.bone.tail.add(m);
    const ids = this.dress.tailHair || (this.dress.tailHair = (() => { const id = modelDog(DOG.wolf).ids.tail, T = DOG.wolf.bones.tail, P = [[0, .01, .02], [0, -.07, -.13], [0, -.2, -.2], [0, -.32, -.225]], skin = sculpt([0, 1, 2].map(i => ({ a: P[i].map((v, j) => v + T[j + 1]), b: P[i + 1].map((v, j) => v + T[j + 1]), r: [[.026, .036], [.036, .032], [.032, .010]][i], bone: 'tail', part: 6 })), { cell: .015, soft: .02, bones: modelDog(DOG.wolf).ids, joints: DOG.wolf.bones }); const h = growHair(skin, (p, x, y, z, n) => ({ many: 9, len: .070, wide: .0060, lift: .27, comb: y > T[2] - .08 ? [n.x * .3, -.5, -1] : [n.x * .3, -1, -.35], messy: .15, shine: .5 }), 3), tone = new Float32Array(h.n * 3), more = new Float32Array(h.n * 4), c = new THREE.Color(), dark = linear(0x37332f), base = linear(0x7d7a73); h.list.forEach((q, i) => { c.copy(base).lerp(dark, clamp((q.y < T[2] - .24 ? 1 : .15) + .5 * cloudy(q.x * 30, q.y * 30, q.z * 30))); tone.set([c.r, c.g, c.b], i * 3); more.set([0, 0, 0, .5], i * 4); }); return { h, tone: new THREE.InstancedBufferAttribute(tone, 3), more: new THREE.InstancedBufferAttribute(more, 4), id }; })());
    this.brush = hairMesh(hairGeo(ids.h, ids.tone, ids.more), { ...this.tone, uWide: { value: 1 } }, this.skin); this.root.add(this.brush);
  }
  /* The red bandana: a rolled band around his neck, a knot at the back and a cloth hanging over his chest. */
  tie(on = true) {
    if (!this.bandana && on) {
      const M = this.plan.mark, k = this.size, a = new V3(...M.neckA), dir = new V3(...M.neckB).sub(a).normalize(), side = new V3(1, 0, 0), back = dir.clone().cross(side), p = [], uv = [], idx = [];
      const spot = (ang, h, r) => a.clone().addScaledVector(dir, .056 * k + h).addScaledVector(side, Math.cos(ang) * r).addScaledVector(back, Math.sin(ang) * r), sheet = (nu, nv, f) => { const s = p.length / 3; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const [q, u, v] = f(i / nu, j / nv); p.push(q.x, q.y, q.z); uv.push(u, v); if (i < nu && j < nv) { const A = s + i * (nv + 1) + j, B = A + nv + 1; idx.push(A, B, A + 1, A + 1, B, B + 1); } } };
      const hull = modelDog(this.plan).hull, h = .004;
      // push a point out until it rests on his fur
      const drape = (q, gap) => { for (let i = 0; i < 7; i++) { const d = hull(q.x, q.y, q.z); if (d > gap) break; const g = new V3(hull(q.x + h, q.y, q.z) - hull(q.x - h, q.y, q.z), hull(q.x, q.y + h, q.z) - hull(q.x, q.y - h, q.z), hull(q.x, q.y, q.z + h) - hull(q.x, q.y, q.z - h)); if (g.lengthSq() < 1e-12) break; q.addScaledVector(g.normalize(), (gap - d) * .9); } return q; };
      const line = t => drape(spot(t, -.004 * k + .004 * k * Math.sin(t * 3), .098 * k), .0135 * k), out = t => new V3().addScaledVector(side, Math.cos(t)).addScaledVector(back, Math.sin(t));
      sheet(60, 12, (u, v) => { const t = u * TAU, w = v * TAU, tw = t * 6 + Math.sin(t * 3) * 1.2; return [line(t).addScaledVector(out(t), (.0075 * Math.cos(w) + .0024 * Math.sin(w * 2 + tw) + .0013 * Math.sin(w * 5 - tw * 1.7)) * k).addScaledVector(dir, (.0165 * Math.sin(w) + .0016 * Math.sin(tw)) * k), u * 7, v * .7 + u * 1.5]; });
      sheet(34, 26, (u, v) => { const s = u * 2 - 1, t = -Math.PI / 2 + s * 1.28, L = (.192 * (1 - Math.pow(Math.abs(s), 1.15)) + .012) * k, q = line(t); q.y -= L * v; q.z += .010 * k * v; q.x *= 1 - .10 * v; const fold = (Math.sin(s * 8 + 1) * .55 + Math.sin(s * 15 + v * 4) * .45) * .005 * k * smooth(0, .3, v) * (1 - .4 * v); drape(q, (.0135 + .004 * v) * k + fold * .8); return [q, u * 3.2, v * (1 - Math.abs(s)) * 2.6 + Math.abs(s) * .4]; });
      const K = line(Math.PI / 2).addScaledVector(back, .010 * k); sheet(10, 8, (u, v) => { const t = u * Math.PI, w = v * TAU; return [K.clone().add(new V3(Math.cos(t) * .017 * k, Math.sin(t) * Math.sin(w) * .013 * k, Math.sin(t) * Math.cos(w) * .013 * k)), u * .8, v]; });
      for (const s of [1, -1]) sheet(8, 4, (u, v) => { const w = (v - .5) * lerp(.012, .034, u) * k; return [K.clone().add(new V3(s * (.012 + .045 * u) * k + w * .3, (.004 - .034 * u * u + Math.sin(u * 5) * .004) * k + w, (-.012 - .030 * u) * k)), u * 1.2, v * .8]; });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
      this.bandana = stickTo(g, modelDog(this.plan).skin, clothMat(), this.skin); this.root.add(this.bandana);
    }
    if (this.bandana) this.bandana.visible = on; this.tone.uBand.value = on && this.bandana ? 1 : 0; return this;
  }
  /* The same red cloth, wound five times around his hurt front paw. It bends with the joint. */
  bandage(on = true) {
    if (!this.cloth && on) {
      const { legs, skin } = modelDog(this.plan), top = .176, low = .052, turns = 5, wide = .213, NH = 9, NA = 24, R = [], p = [], uv = [], idx = [];
      const mid = y => new V3(.0855, y, y > .10 ? lerp(.175, .163, (y - .10) / .11) : lerp(.175, .200, (.10 - y) / .076));
      // how far his leg reaches from its middle, at each height and in each direction
      for (let i = 0; i <= NH; i++) for (let j = 0; j < NA; j++) { const c = mid(lerp(top, low, i / NH)), a = j / NA * TAU; let r0 = .004, r1 = .06; for (let k = 0; k < 11; k++) { const r = (r0 + r1) / 2; if (legs(c.x + Math.cos(a) * r, c.y, c.z + Math.sin(a) * r) < 0) r0 = r; else r1 = r; } R.push(r0); }
      const leg = (h, a) => { const i = clamp(h) * NH, j = ((a / TAU) % 1 + 1) % 1 * NA, i0 = Math.min(NH - 1, Math.floor(i)), j0 = Math.floor(j) % NA, j1 = (j0 + 1) % NA, t = j - Math.floor(j); return lerp(lerp(R[i0 * NA + j0], R[i0 * NA + j1], t), lerp(R[i0 * NA + NA + j0], R[i0 * NA + NA + j1], t), i - i0); };
      const lay = (h, a, gap) => { const r = leg(h, a) + gap; return mid(lerp(top, low, h)).add(new V3(Math.cos(a) * r, 0, Math.sin(a) * r)); };
      const sheet = (nu, nv, f) => { const s = p.length / 3; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const [q, u, v] = f(i / nu, j / nv); p.push(q.x, q.y, q.z); uv.push(u, v); if (i < nu && j < nv) { const A = s + i * (nv + 1) + j, B = A + nv + 1; idx.push(A, B, A + 1, A + 1, B, B + 1); } } };
      sheet(110, 4, (u, v) => { const a = u * TAU * turns, h = clamp(u * (1 - wide) + v * wide); return [lay(h, a, .0024 + .0040 * v + .0007 * Math.sin(a * 2.3 + v * 3) + .0005 * Math.sin(a * 7.1)), u * turns * 2.4, v * .42]; });
      const K = lay(.30, .2, .0062); sheet(10, 8, (u, v) => { const t = u * Math.PI, w = v * TAU; return [K.clone().add(new V3(Math.sin(t) * Math.sin(w) * .0062, Math.sin(t) * Math.cos(w) * .0088, Math.cos(t) * .0105)), u * .5, v * .5]; });      // the knot, and two short ends lying on the leg
      for (const s of [1, -1]) sheet(7, 3, (u, v) => { const h = .30 + (s > 0 ? .40 : .33) * u, a = .2 + s * (.12 + .40 * u) + (v - .5) * lerp(.22, .56, u); return [lay(h, a, .0074 + .0045 * u * u + .0014 * Math.sin(u * 7 + s)), u * .6, v * .25]; });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
      this.cloth = stickTo(g, skin, clothMat(), this.skin, true); this.root.add(this.cloth);
    }
    if (this.cloth) this.cloth.visible = on; this.tone.uPaw.value = on && this.cloth ? 1 : 0; return this;
  }
  /* A warm wrap made of hide with the fleece turned in, tied under his belly. */
  dressUp(on = true) {
    if (!this.wrap && on) {
      const B = this.plan.bones, ids = modelDog(this.plan).ids, zs = [], n = 34, pos = [], col = [], si = [], sw = [], idx = [], hide = linear(0x6a4b36), strap = linear(0x33241a), c = new THREE.Color(), prof = [[-.295, .118, .480], [-.25, .128, .482], [-.16, .130, .482], [-.06, .132, .478], [.04, .146, .470], [.12, .152, .476], [.175, .150, .487], [.198, .140, .495]];
      for (let i = 0; i <= 22; i++) zs.push(lerp(prof[0][0], prof[7][0], i / 22)); const at = (z, k) => { let i = 0; while (i < 6 && z > prof[i + 1][0]) i++; return lerp(prof[i][k], prof[i + 1][k], smooth(prof[i][0], prof[i + 1][0], z)); };
      const weigh = z => { const P = B.pelvis[3], S_ = B.spine[3], C = B.chest[3]; if (z <= P) return [ids.pelvis, 1, ids.spine, 0]; if (z < S_) { const t = (z - P) / (S_ - P); return [ids.pelvis, 1 - t, ids.spine, t]; } if (z < C) { const t = (z - S_) / (C - S_); return [ids.spine, 1 - t, ids.chest, t]; } return [ids.chest, 1, ids.spine, 0]; };
      const add = (x, y, z, k) => { pos.push(x, y, z); col.push(c.r * k, c.g * k, c.b * k); const w = weigh(z); si.push(w[0], w[2], 0, 0); sw.push(w[1], w[3], 0, 0); return pos.length / 3 - 1; }, span = 1.92, skin = { rim: [] };
      zs.forEach((z, j) => { for (let i = 0; i <= n; i++) { const a = lerp(-span, span, i / n), rim = Math.min(j, zs.length - 1 - j, i, n - i), r = at(z, 1) + noise(a * 2.4, z * 19) * .006 + (rim === 0 ? -.004 : 0) + .003 * Math.sin(z * 60 + a * 2) * smooth(1, 3, rim); c.copy(hide); const v = add(Math.sin(a) * r, at(z, 2) + Math.cos(a) * r * (Math.abs(a) > 1.4 ? .95 : 1.05), z, .74 + .5 * cloudy(a * 5 + 4, z * 34, 2) - (rim === 1 ? .18 : 0)); if (rim === 0) skin.rim.push(v); } });
      for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
      c.copy(strap); for (const z of [.055, -.17]) { let last = -1; for (let i = 0; i <= 16; i++) { const a = lerp(span - .12, TAU - span + .12, i / 16), r = at(z, 1) + .006, y = at(z, 2), p = add(Math.sin(a) * r, y + Math.cos(a) * r * .99, z - .012, 1); add(Math.sin(a) * r, y + Math.cos(a) * r * .99, z + .012, 1); if (last >= 0) idx.push(last, p, last + 1, last + 1, p, p + 1); last = p; } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); g.setIndex(idx); g.computeVertexNormals();
      const m = this.wrap = new THREE.SkinnedMesh(g, plainMat({ twoSided: 1, round: 1, snow: .35 })); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.bind(this.skin.skeleton, this.skin.bindMatrix); this.root.add(m);
      // the fleece that shows along the edge
      const list = [], N = g.attributes.normal, r = makeRandom(8), V = new V3(), C = new V3(); for (const v of skin.rim) for (let k = 0; k < 7; k++) { const z = pos[v * 3 + 2] + (r() - .5) * .012, a = Math.atan2(pos[v * 3], pos[v * 3 + 1] - at(z, 2)) + (r() - .5) * .1, R = Math.hypot(pos[v * 3], pos[v * 3 + 1] - at(z, 2)); V.fromBufferAttribute(N, v).multiplyScalar(-1); if (V.x * Math.sin(a) + V.y * Math.cos(a) < 0) V.multiplyScalar(-1); C.set((r() - .5) * 1.2, (r() - .5) * 1.2, z < -.27 ? -1 : z > .17 ? 1 : 0).addScaledVector(V, -.2); if (Math.abs(a) > 1.7) C.y -= 1; const w = weigh(z); list.push({ x: Math.sin(a) * R, y: at(z, 2) + Math.cos(a) * R, z, n: V.clone(), c: C.clone().normalize(), w, len: .015 + r() * .012, wide: .010, lift: .8, rnd: r() }); }
      const L = list.length, H = { n: L, root: new Float32Array(L * 3), up: new Float32Array(L * 3), comb: new Float32Array(L * 3), hair: new Float32Array(L * 4), si: new Uint16Array(L * 4), sw: new Float32Array(L * 4) }, tn = new Float32Array(L * 3), mo = new Float32Array(L * 4);
      list.forEach((q, i) => { H.root.set([q.x, q.y, q.z], i * 3); H.up.set(q.n.toArray(), i * 3); H.comb.set(q.c.toArray(), i * 3); H.hair.set([q.len, q.wide, q.lift, q.rnd], i * 4); H.si.set([q.w[0], q.w[2], 0, 0], i * 4); H.sw.set([q.w[1], q.w[3], 0, 0], i * 4); const s = .8 + q.rnd * .3; tn.set([.66 * s, .58 * s, .45 * s], i * 3); mo.set([0, 0, 0, .2], i * 4); }); for (const [k, s] of [['root', 3], ['up', 3], ['comb', 3], ['hair', 4], ['si', 4], ['sw', 4]]) H[k] = new THREE.InstancedBufferAttribute(H[k], s);
      m.add(this.fleece = hairMesh(hairGeo(H, new THREE.InstancedBufferAttribute(tn, 3), new THREE.InstancedBufferAttribute(mo, 4)), hairTone({ uRootDark: { value: .55 } }), this.skin));
    }
    if (this.wrap) this.wrap.visible = on; this.tone.uCoat.value = on && this.wrap ? 1 : 0; return this;
  }
  /* Two canvas bags over his back, so he can carry his share. */
  packUp(on = true) {
    if (!this.bags && on) {
      const N = this.plan.bones.chest, k = new Kit(81), olive = 0x6a6d4c, strap = 0x43352a, tan = 0x9a8258, soft = c => Math.sign(c) * Math.pow(Math.abs(c), .55), cy = .462;
      const band = (z, r, a0, a1, w, color) => k.sheet(18, 1, (u, v) => { const a = lerp(a0, a1, u); return [Math.sin(a) * r, cy + Math.cos(a) * r * 1.04, z + (v - .5) * w]; }, color, { kind: 'canvas', vary: 0, size: [2, .2] });
      const bag = (x, y, z, w, h, l, color) => k.sheet(18, 11, (u, v) => { const a = u * TAU, b = (v - .5) * Math.PI, c = soft(Math.cos(b)); return [x + c * soft(Math.cos(a)) * w / 2 * (1 - .18 * v), y + soft(Math.sin(b)) * h / 2, z + c * soft(Math.sin(a)) * l / 2]; }, color, { kind: 'canvas', vary: 0, size: [2, 1], tint: (u, v) => .74 + .30 * v + .10 * noise(u * 9, v * 5) });
      k.sheet(16, 6, (u, v) => { const a = lerp(-1.25, 1.25, u), r = .166 + .004 * Math.sin(v * Math.PI); return [Math.sin(a) * r, cy + Math.cos(a) * r * 1.05, lerp(-.085, .125, v)]; }, 0x7a4130, { kind: 'canvas', vary: 0, size: [2, 1], tint: (u, v) => (Math.abs(v - .5) > .36 ? 1.5 : .95) });
      band(.080, .169, -Math.PI, Math.PI, .026, strap); band(-.045, .167, -Math.PI, Math.PI, .026, strap);
      for (const s of [1, -1]) { bag(s * .197, .432, .020, .078, .165, .215, olive); k.sheet(8, 8, (u, v) => { const t = v * 1.0, z = .020 + (u - .5) * .222; return t < .45 ? [s * lerp(.158, .230, t / .45), .520 + .006 * Math.sin(u * Math.PI) - .006 * t, z] : [s * (.236 + .005 * Math.sin(u * 9)), lerp(.516, .425, (t - .45) / .55) - .012 * Math.sin(u * Math.PI), z]; }, tan, { kind: 'canvas', vary: 0, size: [1, 1], tint: (u, v) => .82 + .25 * noise(u * 4, v * 4 + s) }); k.box(.010, .115, .020, strap, s * .243, .440, .055, 0, 0, 0, { kind: 'canvas' }); k.box(.010, .115, .020, strap, s * .243, .440, -.020, 0, 0, 0, { kind: 'canvas' }); k.box(.012, .018, .026, 0x8d8a84, s * .247, .432, .055, 0, 0, 0, { kind: 'rust', worn: .2 }); k.box(.012, .018, .026, 0x8d8a84, s * .247, .432, -.020, 0, 0, 0, { kind: 'rust', worn: .2 }); }
      const m = this.bags = new THREE.Mesh(k.shape(), plainMat({ twoSided: 1, snow: .2 })); m.position.set(-N[1], -N[2], -N[3]); m.castShadow = m.receiveShadow = true; this.bone.chest.add(m);
    }
    if (this.bags) this.bags.visible = on; return this;
  }
  update(dt) {
    const M = Emote.run(this, dt); super.update(dt);
    this.blinkAt -= dt; if (this.blinkAt < -.13) this.blinkAt = rand(1.4, 5); const g = this.glance; g.t -= dt; if (g.t < 0) { g.t = rand(.5, 2.6); g.tx = rand(-.16, .16); g.ty = rand(-.08, .08); } g.x += (g.tx - g.x) * ease(22, dt); g.y += (g.ty - g.y) * ease(22, dt);
    const shut = Math.max(this.blinkAt < 0 ? Math.sin(clamp(-this.blinkAt / .13) * Math.PI) : 0, smooth(.4, .8, this.pose.sleep), this.shutEyes || 0, M.shut + clamp(this.pose.cower) * .10);
    const lx = clamp(this.lookYaw * .18, -.22, .22) + g.x + M.lx, ly = clamp(this.lookPitch * .16, -.15, .15) + g.y + M.ly; this.eyes.forEach((e, i) => e.set(clamp(shut), lx, ly, M.wide, M.grin, (i ? 1 : -1) * M.slant));
    // brows go up when he looks up, and each one a little when he looks to its side. inner: only the inner ends lift, that is the look he gives you when he wants something
    const k = this.plan.q, fs = this.plan.eye.r / .0138, open = clamp(this.mouth * 1.3), pant = this.mouth > .3 ? Math.sin(this.t * 14) * .07 : 0, B = this.bone, R = this.rest;
    for (const [S, q, more] of [['L', 1, M.browL], ['R', -1, M.browR]]) { const w = B['brow' + S], up = clamp(M.brow + more - ly * 1.7 + lx * q * 1.1, -.7, 1.25) - shut * .35; w.position.set(R['brow' + S].x - R.head.x - q * M.inner * .0026 * fs, R['brow' + S].y - R.head.y + (up * .0092 + M.inner * .0034) * fs, R['brow' + S].z - R.head.z + (up * .0012 + M.inner * .0014) * fs); w.rotation.z = -q * M.inner * .52; }
    for (const [S, q] of [['L', 1], ['R', -1]]) { const w = B['lip' + S], a = M.smile; w.position.set(R['lip' + S].x - R.head.x + q * a * .0034 * fs, R['lip' + S].y - R.head.y + a * .0088 * fs, R['lip' + S].z - R.head.z - a * .0070 * fs); }
    { const n = M.nose * Math.sin(this.t * 34), w = B.snout; w.position.set(R.snout.x - R.head.x, R.snout.y - R.head.y + (n * .0013 + M.nose * .0006) * fs, R.snout.z - R.head.z - Math.abs(n) * .0006 * fs); w.rotation.set(-n * .030, 0, 0); this.nose.scale.setScalar(this.plan.nose.k * (1 + n * .030)); }
    this.tongue.visible = open > .1 || M.lick > .02 || M.blep > .02; this.tongue.scale.setScalar(k * 1.04); const agape = Math.max(smooth(.35, 1, this.A.jaw), smooth(.12, .45, this.mouth) * .55), out = Math.max(smooth(.44, .68, this.mouth), M.blep), held = smooth(.1, .4, M.blep), J = B.jaw.matrixWorld.elements, L = this.lick;
    this.tongue.rotation.x = lerp(.04 - .10 * open, 0, out); this.tongue.position.y = this.tongueY + k * lerp(.011 * agape, .006, out); L.uOut.value = out * (1 + pant);
    // it hangs straight down whichever way he holds his head, a little stiff and a little late. held: he stretches it out himself, in a yawn (a pup's jaw is so short that it still falls over his chin)
    L.uHang.value += (lerp(clamp(lerp(1.3, Math.atan2(J[5], -J[9]), .7), .45, 1.65), k < 1 ? 1 : .2, held) - L.uHang.value) * ease(9, dt); L.uCurl.value = lerp(.35, 1, held); L.uLoll.value += (clamp(-J[1] / (Math.hypot(J[1], J[5], J[9]) || 1) * .8 - this.turning * .10 + .22 * Math.sin(this.t * .31), -.7, .7) - L.uLoll.value) * ease(6, dt);
    this.lick.uLick.value = M.lick; this.lick.uSide.value = M.tside;
    this.flow.set(-this.turning * .1, -clamp(this.airSpeed * .06, -.4, .4), -clamp(this.speed * .075 / Math.sqrt(this.size), 0, .75)); this.tone.uFlow.value.lerp(this.flow, ease(6, dt));
    // far away fewer, wider tufts are enough
    const c = G.camera.position, d = Math.hypot(c.x - this.x, c.y - this.y, c.z - this.z) * Math.tan(G.camera.fov * Math.PI / 360) / .53, share = clamp(6.5 / Math.max(d, .1), .05, 1); if (Math.abs(share - this.share) > .08 * this.share) { this.furry(share); if (this.brush) thinHair(this.brush, share * G.detail.fur); }
  }
  drop() { this.root.removeFromParent(); this.skin.skeleton.dispose(); this.skin.material.dispose(); this.skin.customDepthMaterial.dispose(); dropHair(this.fur); if (this.brush) dropHair(this.brush); if (this.fleece) dropHair(this.fleece); for (const m of [this.bandana, this.cloth, this.wrap, this.bags]) if (m) m.geometry.dispose(); }
}
/* Red cotton with a small white print. */
const clothMat = () => shapeOnce('clothmat', () => paint(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), {
  key: 'cloth', vHead: 'varying vec2 vWeave;', vPlace: 'vWeave = uv;', vSkinned: 'transformed.y = max(transformed.y, .008);', fHead: 'varying vec2 vWeave;',      // when he gets low the cloth lies on the ground, it does not sink in
  fColor: `{ vec2 w = vWeave; vec3 c = mix(vec3(.27,.022,.016), vec3(.37,.042,.028), softNoise(w*3.)); c = mix(c, vec3(.36,.17,.12), .10 + .30*smoothstep(.35, .85, softNoise(w*1.1+3.))); vec2 g = fract(w*2.)-.5, h = fract(w*2.+.5)-.5; float r1 = length(g), r2 = length(h);
    float dot1 = max(1.-smoothstep(.075,.10,r1), (1.-smoothstep(.015,.035,abs(r1-.20)))*step(.3,fract(atan(g.y,g.x)*1.2732)));
    c = mix(c, vec3(.52,.44,.36), max(dot1, 1.-smoothstep(.045,.07,r2))*.8); vec2 t = w*140.; float px = clamp(1.2-length(fwidth(t)), 0., 1.); c *= 1. + (sin(t.x)*sin(t.y)*.16)*px; diffuseColor.rgb = c; }`,
}), true);
