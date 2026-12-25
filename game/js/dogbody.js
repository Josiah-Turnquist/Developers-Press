'use strict';
/* The Australian shepherd: the shape of a pup and a grown dog, coat patterns, fur, face, bandana and hide coat.
   The body is modeled in pieces (body, legs, head, jaw, ears), each as fine as it needs to be, then covered in tufts of fur. */

const both = (name, b) => { const o = {}; o[name + 'L'] = [b[0][0] === '*' ? b[0].slice(1) + 'L' : b[0], b[1], b[2], b[3]]; o[name + 'R'] = [b[0][0] === '*' ? b[0].slice(1) + 'R' : b[0], -b[1], b[2], b[3]]; return o; };

/* Part numbers: 1 body, 2 neck, 3 head, 4 muzzle, 5 ear, 6 tail, 7 front leg, 8 front paw, 9 back leg, 10 back paw,
   15 inside of the ear, 16 eyelids, 17 the bare edge inside the ear, 20 nails, 21 inside of the mouth, 22 teeth. */
const DOG = {
  grown: {
    q: 1, seed: 5, legX: { f: .0690, h: .0705 }, headSize: 1.13, headMove: [0, -.012, .007],
    bones: {
      pelvis: [null, 0, .47, -.23], spine: ['pelvis', 0, .485, -.05], chest: ['spine', 0, .48, .12], neck: ['chest', 0, .54, .215], head: ['neck', 0, .672, .318], jaw: ['head', 0, .6490, .3700],
      ...both('ear', ['head', .0385, .7330, .3120]), tail: ['pelvis', 0, .498, -.300],
      ...both('fU', ['chest', .0660, .40, .182]), ...both('fL', ['*fU', .0680, .280, .148]), ...both('fP', ['*fL', .0685, .10, .168]),
      ...both('hU', ['pelvis', .0620, .425, -.215]), ...both('hL', ['*hU', .0690, .28, -.145]), ...both('hP', ['*hL', .0700, .152, -.272]),
    },
    toes: { f: .199, h: -.232 }, cells: { body: .0125, legs: .0064, head: .0044, jaw: .0042 }, soft: .035,
    body: [
      { a: [0, .514, .100], b: [0, .507, -.060], r: [.0680, .0680], bone: 'chest', part: 1 },                   // shoulders and upper back
      { a: [0, .507, -.060], b: [0, .496, -.200], r: [.0680, .0660], bone: 'spine', part: 1 },                  // the small of his back
      { a: [0, .478, -.180], b: [0, .462, -.264], r: [.0780, .0660], bone: 'pelvis', part: 1 },                 // rump
      { a: [0, .450, .155], b: [0, .460, -.020], r: [.0850, .0890], bone: 'chest', part: 1 },                   // ribs
      { a: [0, .388, .170], b: [0, .402, .020], r: [.0600, .0670], bone: 'chest', part: 1 },                    // deep chest, down to the elbows
      { a: [0, .440, -.040], b: [0, .472, -.180], r: [.0800, .0640], bone: 'spine', part: 1 },                  // belly, tucked up at the back
      { a: [0, .428, .205], b: [0, .462, .244], r: [.0680, .0580], bone: 'chest', part: 1 },                    // front of his chest
      { a: [.040, .500, .105], b: [.054, .412, .196], r: [.0460, .0420], bone: 'chest', part: 1, both: true },  // shoulder blades
      { a: [0, .535, .160], b: [0, .668, .284], r: [.0820, .0540], bone: 'neck', part: 2 },
      { a: [0, .566, .092], b: [0, .698, .266], r: [.0370, .0340], bone: 'neck', part: 2 },                     // back of the neck: one line from his head to his shoulders
      { a: [0, .470, .236], b: [0, .620, .318], r: [.0620, .0400], bone: 'neck', part: 2 },                     // throat
      { a: [0, .490, -.296], b: [0, .468, -.322], r: [.0300, .0200], bone: 'tail', part: 6 },
      { a: [.0610, .400, .178], b: [.0680, .290, .150], r: [.0470, .0335], bone: 'fU', part: 7, both: true },
      { a: [.0420, .455, -.222], b: [.0660, .330, -.165], r: [.0760, .0490], bone: 'hU', part: 9, both: true },
      { a: [.0380, .448, -.270], b: [.0600, .345, -.212], r: [.0550, .0390], bone: 'hU', part: 9, both: true },
    ],
    legs: [
      { a: [.0675, .318, .157], b: [.0685, .272, .150], r: [.0325, .0305], bone: 'fU', part: 7, both: true },
      { a: [.0685, .275, .150], b: [.0685, .125, .168], r: [.0278, .0165], bone: 'fL', part: 7, both: true, k: .02 },
      { a: [.0685, .112, .171], r: .0190, bone: 'fL', part: 7, both: true, k: .012 },
      { a: [.0685, .094, .174], b: [.0690, .045, .185], r: [.0162, .0186], bone: 'fP', part: 8, both: true, k: .014 },
      { a: [.0690, .030, .190], b: [.0690, .023, .206], r: [.0232, .0196], bone: 'fP', part: 8, both: true, k: .012 },
      ...[[-.0188, .2150], [-.0066, .2240], [.0066, .2240], [.0188, .2150]].map(([dx, z]) => ({ a: [.0690 + dx * .7, .0225, .200], b: [.0690 + dx, .0142, z], r: [.0108, .0110], bone: 'fP', part: 8, both: true, k: .0025 })),
      { a: [.0680, .338, -.168], b: [.0700, .285, -.150], r: [.0430, .0385], bone: 'hU', part: 9, both: true },
      { a: [.0700, .285, -.150], b: [.0700, .172, -.262], r: [.0390, .0178], bone: 'hL', part: 9, both: true, k: .02 },
      { a: [.0700, .166, -.284], r: .0152, bone: 'hP', part: 10, both: true, k: .014 },
      { a: [.0700, .150, -.274], b: [.0703, .048, -.253], r: [.0172, .0166], bone: 'hP', part: 10, both: true, k: .014 },
      { a: [.0705, .029, -.246], b: [.0705, .022, -.227], r: [.0218, .0186], bone: 'hP', part: 10, both: true, k: .012 },
      ...[[-.0174, -.2185], [-.0061, -.2095], [.0061, -.2095], [.0174, -.2185]].map(([dx, z]) => ({ a: [.0705 + dx * .7, .0215, -.231], b: [.0705 + dx, .0138, z], r: [.0102, .0103], bone: 'hP', part: 10, both: true, k: .0025 })),
    ],
    nails: [['fP', [[-.0188, .2255], [-.0066, .2335], [.0066, .2335], [.0188, .2255]]], ['hP', [[-.0174, -.208], [-.0061, -.200], [.0061, -.200], [.0174, -.208]]]],
    head: [
      { a: [0, .632, .284], b: [0, .686, .292], r: [.0540, .0440], bone: 'neck', part: 2, k: .024 },
      { a: [0, .7000, .3590], b: [0, .7015, .3120], r: [.0455, .0480], thin: [0, 1, 0, 1.26], bone: 'head', part: 3, k: .018 },        // skull: long and nearly flat on top
      { a: [0, .6700, .3560], b: [0, .6690, .3140], r: [.0350, .0385], bone: 'head', part: 3, k: .02 },                                 // under it, down to the throat
      { a: [.0285, .6930, .3820], b: [.0385, .6920, .3400], r: [.0130, .0125], bone: 'head', part: 3, both: true, k: .02 },              // cheekbones
      { a: [.0090, .6500, .3760], b: [.0190, .6520, .3360], r: [.0165, .0205], bone: 'head', part: 3, both: true, k: .016 },             // the corner of his jaw
      { a: [.0215, .6660, .3840], b: [.0275, .6710, .3380], r: [.0182, .0190], bone: 'head', part: 3, both: true, k: .02 },              // cheeks
      { a: [.0120, .7190, .3900], b: [.0300, .7165, .3770], r: [.0088, .0080], bone: 'head', part: 3, both: true, k: .014 },             // brows
      { a: [0, .6960, .3830], b: [0, .6800, .4060], r: [.0230, .0205], bone: 'head', part: 3, k: .020 },                                 // his forehead slopes down into his nose
      { a: [0, .6755, .4020], b: [0, .6718, .4715], r: [.0215, .0162], bone: 'head', part: 4, k: .016 },                                 // bridge of the nose
      { a: [.0150, .6620, .3980], b: [.0104, .6584, .4650], r: [.0186, .0152], bone: 'head', part: 4, both: true, k: .007 },             // lips
      { a: [0, .6650, .4715], r: .0148, bone: 'head', part: 4, k: .008 },
    ],
    jaw: [
      { a: [0, .6520, .3560], b: [0, .6490, .3880], r: [.0200, .0172], bone: 'jaw', part: 4 },
      { a: [0, .6490, .3880], b: [0, .6480, .4540], r: [.0172, .0120], bone: 'jaw', part: 4, k: .012 },
      { a: [.0100, .6505, .3820], b: [.0050, .6490, .4470], r: [.0128, .0098], bone: 'jaw', part: 4, both: true, k: .012 },
      { a: [0, .6476, .4590], r: .0112, bone: 'jaw', part: 4, k: .01 },
    ],
    ear: { root: [.0375, .7280, .3060], line: [[-.0020, -.0110, .0020, .0240], [.0020, .0050, .0000, .0290], [.0055, .0145, .0040, .0310], [.0105, .0180, .0140, .0305], [.0165, .0130, .0275, .0280], [.0215, -.0010, .0395, .0225], [.0248, -.0190, .0480, .0145], [.0262, -.0385, .0530, .0015]], wide: [[.62, -.40, -.68], [.80, -.36, -.48]], cup: .30, thick: .0040, folds: true },
    eye: { at: [.0290, .7045, .3930], r: .0136, yaw: .42, pitch: .02, roll: .20, deep: .80, open: [.93, .50], lids: [.42, .36], iris: [.66, .31] },
    nose: { at: [0, .6745, .4838], k: .68 },
    // landmarks the coat pattern is painted around
    mark: { neckA: [0, .52, .205], neckB: [0, .660, .304], bib: [0, .450, .285, .120], stop: .398, cheek: [[.0240, .6560, .4380, .0085], [.0370, .6700, .3960, .0185], [.0440, .6560, .3560, .0190]], brow: [.0190, .7215, .3930, .0082], fSock: .150, hSock: .105, fTan: .250, hTan: .20, lip: [.6480, 0, .3800, .4610], blazeEnd: .345, front: .4470, chinY: .6440 },
    fur: { back: .050, ruff: .078, bib: .074, rump: .066, belly: .052, legBack: .034, leg: .0105, paw: .0075, skull: .0150, cheek: .046, muzzle: .0068, ear: .0145, tail: .052, breech: .070, lift: 1, many: 1 },
  },
  pup: {
    q: .46, seed: 6, legScale: .82, legX: { f: .0380, h: .0390 }, headSize: 1,
    bones: {
      pelvis: [null, 0, .215, -.105], spine: ['pelvis', 0, .222, -.02], chest: ['spine', 0, .22, .055], neck: ['chest', 0, .245, .095], head: ['neck', 0, .322, .138], jaw: ['head', 0, .3090, .1660],
      ...both('ear', ['head', .0330, .3620, .1260]), tail: ['pelvis', 0, .222, -.142],
      ...both('fU', ['chest', .0360, .185, .085]), ...both('fL', ['*fU', .0375, .12, .072]), ...both('fP', ['*fL', .0380, .045, .08]),
      ...both('hU', ['pelvis', .0340, .195, -.10]), ...both('hL', ['*hU', .0385, .13, -.068]), ...both('hP', ['*hL', .0390, .072, -.122]),
    },
    toes: { f: .095, h: -.10 }, cells: { body: .0070, legs: .0042, head: .0038, jaw: .0034 }, soft: .020,
    body: [
      { a: [0, .2180, .0660], b: [0, .2200, -.0400], r: [.0470, .0490], bone: 'chest', part: 1 },
      { a: [0, .2110, -.0650], b: [0, .2030, -.1160], r: [.0510, .0440], bone: 'pelvis', part: 1 },
      { a: [0, .1980, .0650], b: [0, .1980, -.0100], r: [.0490, .0530], bone: 'chest', part: 1 },
      { a: [0, .1880, .0100], b: [0, .1950, -.0700], r: [.0530, .0490], bone: 'spine', part: 1 },               // a round belly
      { a: [0, .1980, .0850], b: [0, .2120, .1040], r: [.0410, .0360], bone: 'chest', part: 1 },
      { a: [.0220, .2200, .0550], b: [.0310, .1800, .0900], r: [.0290, .0260], bone: 'chest', part: 1, both: true },
      { a: [0, .2420, .0830], b: [0, .3080, .1220], r: [.0450, .0370], bone: 'neck', part: 2 },
      { a: [0, .2560, .0620], b: [0, .3300, .1120], r: [.0240, .0200], bone: 'neck', part: 2 },
      { a: [0, .2200, .1060], b: [0, .2920, .1380], r: [.0340, .0280], bone: 'neck', part: 2 },
      { a: [0, .2200, -.1400], b: [0, .2100, -.1540], r: [.0150, .0110], bone: 'tail', part: 6 },
      { a: [.0330, .1850, .0820], b: [.0375, .1280, .0720], r: [.0270, .0210], bone: 'fU', part: 7, both: true },
      { a: [.0260, .1980, -.0970], b: [.0375, .1420, -.0720], r: [.0410, .0280], bone: 'hU', part: 9, both: true },
      { a: [.0230, .1950, -.1160], b: [.0340, .1480, -.0940], r: [.0320, .0245], bone: 'hU', part: 9, both: true },
    ],
    legs: [
      { a: [.0372, .140, .0745], b: [.0376, .122, .0725], r: [.0208, .0205], bone: 'fU', part: 7, both: true },
      { a: [.0376, .120, .073], b: [.0380, .050, .080], r: [.0196, .0160], bone: 'fL', part: 7, both: true, k: .012 },
      { a: [.0380, .044, .0815], b: [.0380, .024, .0865], r: [.0158, .0174], bone: 'fP', part: 8, both: true, k: .01 },
      { a: [.0380, .019, .0890], b: [.0380, .016, .0960], r: [.0172, .0142], bone: 'fP', part: 8, both: true, k: .008 },
      ...[[-.0125, .1005], [-.0044, .1050], [.0044, .1050], [.0125, .1005]].map(([dx, z]) => ({ a: [.0380 + dx * .7, .015, .095], b: [.0380 + dx, .0102, z], r: [.0080, .0076], bone: 'fP', part: 8, both: true, k: .0030 })),
      { a: [.0374, .152, -.074], b: [.0385, .132, -.069], r: [.0265, .0250], bone: 'hU', part: 9, both: true },
      { a: [.0385, .130, -.070], b: [.0390, .078, -.116], r: [.0228, .0156], bone: 'hL', part: 9, both: true, k: .012 },
      { a: [.0390, .070, -.120], b: [.0390, .028, -.112], r: [.0152, .0156], bone: 'hP', part: 10, both: true, k: .01 },
      { a: [.0390, .019, -.107], b: [.0390, .016, -.098], r: [.0164, .0136], bone: 'hP', part: 10, both: true, k: .008 },
      ...[[-.0118, -.0935], [-.0041, -.0895], [.0041, -.0895], [.0118, -.0935]].map(([dx, z]) => ({ a: [.0390 + dx * .7, .015, -.099], b: [.0390 + dx, .0100, z], r: [.0078, .0072], bone: 'hP', part: 10, both: true, k: .0030 })),
    ],
    nails: [['fP', [[-.0125, .1075], [-.0044, .112], [.0044, .112], [.0125, .1075]]], ['hP', [[-.0118, -.087], [-.0041, -.083], [.0041, -.083], [.0118, -.087]]]],
    head: [
      { a: [0, .288, .126], b: [0, .326, .122], r: [.0360, .0360], bone: 'neck', part: 2, k: .014 },
      { a: [0, .3370, .1480], b: [0, .3380, .1240], r: [.0440, .0445], thin: [0, 1, 0, 1.12], bone: 'head', part: 3, k: .012 },             // skull: a pup's is rounder and higher
      { a: [0, .3180, .1480], b: [0, .3170, .1260], r: [.0345, .0355], bone: 'head', part: 3, k: .014 },
      { a: [.0185, .3140, .1660], b: [.0245, .3180, .1420], r: [.0175, .0190], bone: 'head', part: 3, both: true, k: .013 },             // chubby cheeks
      { a: [.0115, .3500, .1790], b: [.0260, .3485, .1700], r: [.0082, .0076], bone: 'head', part: 3, both: true, k: .010 },
      { a: [0, .3235, .1780], b: [0, .3228, .2062], r: [.0180, .0134], bone: 'head', part: 4, k: .012 },                                   // a short muzzle
      { a: [.0110, .3160, .1780], b: [.0080, .3142, .2052], r: [.0150, .0126], bone: 'head', part: 4, both: true, k: .006 },
      { a: [0, .3160, .2070], r: .0118, bone: 'head', part: 4, k: .007 },
    ],
    jaw: [
      { a: [0, .3070, .1740], b: [0, .3058, .2000], r: [.0148, .0108], bone: 'jaw', part: 4 },
      { a: [.0110, .3080, .1700], b: [.0060, .3063, .1960], r: [.0104, .0080], bone: 'jaw', part: 4, both: true, k: .008 },
      { a: [0, .3058, .2025], r: .0096, bone: 'jaw', part: 4, k: .006 },
    ],
    ear: { root: [.0330, .3620, .1260], line: [[-.0015, -.0080, .0014, .0165], [.0014, .0036, .0000, .0200], [.0040, .0104, .0029, .0214], [.0074, .0129, .0100, .0210], [.0112, .0093, .0197, .0193], [.0138, -.0010, .0283, .0155], [.0150, -.0140, .0345, .0100], [.0150, -.0280, .0378, .0010]], wide: [[.62, -.42, -.66], [.78, -.38, -.50]], cup: .28, thick: .0032, folds: true },
    eye: { at: [.0245, .3365, .1850], r: .0112, yaw: .44, pitch: .02, roll: .10, deep: .74, open: [.93, .56], lids: [.48, .40], iris: [.70, .44], dark: .55 },
    nose: { at: [0, .3260, .2196], k: .515 },
    mark: { neckA: [0, .232, .084], neckB: [0, .304, .126], bib: [0, .208, .116, .060], stop: .1860, cheek: [[.0190, .3110, .1980, .0060], [.0330, .3190, .1760, .0140], [.0410, .3120, .1540, .0140]], brow: [.0160, .3515, .1800, .0088], fSock: .074, hSock: .050, fTan: .112, hTan: .092, lip: [.3040, 0, .1690, .2040], blazeEnd: .144, front: .1960, chinY: .2990 },
    fur: { back: .025, ruff: .029, bib: .029, rump: .027, belly: .022, legBack: .014, leg: .0085, paw: .0058, skull: .0110, cheek: .0125, muzzle: .0046, ear: .0085, tail: .024, breech: .024, lift: 1.5, many: 2.6 },
  },
};
/* Wolves share the dog's bones and way of moving, with a longer nose, ears that stand up, and a leaner coat. */
DOG.wolf = { ...DOG.grown, bones: { ...DOG.grown.bones }, seed: 9, headSize: 1.04, tailLong: true, ear: { root: [.0385, .7330, .3120], line: [[-.006, -.014, .004, .0300], [.000, .006, .001, .0330], [.005, .024, .000, .0275], [.009, .040, .001, .0185], [.012, .053, .003, .0090], [.013, .061, .004, .0012]], wide: [[.80, -.22, -.56], [.86, -.14, -.49]], cup: .40, thick: .0042 },
  eye: { at: [.0290, .7045, .3930], r: .0126, yaw: .46, pitch: .02, roll: .32, deep: .80, open: [.93, .46], lids: [.33, .31], iris: [.60, .20] }, fur: { ...DOG.grown.fur, back: .050, ruff: .072, bib: .058, rump: .056, breech: .052, legBack: .022, cheek: .040, many: .72 } };

/* The head as it is drawn above, made bigger or smaller around the joint where it meets the neck, and moved a little. */
function sizeHead(P) {
  const k = P.headSize || 1, O = P.bones.head.slice(1), W = P.headMove || [0, 0, 0], at = v => v.map((c, i) => O[i] + W[i] + (c - O[i]) * k), z = v => O[2] + W[2] + (v - O[2]) * k, y = v => O[1] + W[1] + (v - O[1]) * k, r = v => (Array.isArray(v) ? v.map(n => n * k) : v * k), B = P.bones, M = P.mark;
  const blob = b => (b.bone === 'neck' ? b : { ...b, a: at(b.a), ...(b.b ? { b: at(b.b) } : {}), r: r(b.r), ...(b.k ? { k: b.k * k } : {}) }), bone = b => [b[0], ...at(b.slice(1))]; P.head = P.head.map(blob); P.jaw = P.jaw.map(blob); for (const n of ['jaw', 'earL', 'earR', 'head']) B[n] = bone(B[n]);
  P.ear = { ...P.ear, root: at(P.ear.root), line: P.ear.line.map(r), thick: P.ear.thick * k }; P.eye = { ...P.eye, at: at(P.eye.at), r: P.eye.r * k}; P.nose = { at: at(P.nose.at), k: P.nose.k * k };
  P.mark = { ...M, stop: z(M.stop), cheek: M.cheek.map(c => [...at(c.slice(0, 3)), c[3] * k]), brow: [...at(M.brow.slice(0, 3)), M.brow[3] * k], lip: [y(M.lip[0]), 0, z(M.lip[2]), z(M.lip[3])], blazeEnd: z(M.blazeEnd), front: z(M.front), chinY: y(M.chinY) };
}
for (const k of ['grown', 'pup', 'wolf']) sizeHead(DOG[k]);

const COATS = {
  blueMerle: { name: 'Blue merle', base: 0x808b9a, patch: 0x15171d, merle: 1, tan: 0x91603c, nose: 0x1b1a1b },
  redMerle: { name: 'Red merle', base: 0xc09a7e, patch: 0x64301d, merle: 1, tan: 0xa97a4e, nose: 0x5e362b },
  blackTri: { name: 'Black tri', base: 0x17181d, patch: 0x101115, merle: 0, tan: 0x8a5731, nose: 0x1b1a1b },
  redTri: { name: 'Red tri', base: 0x6d3823, patch: 0x552818, merle: 0, tan: 0xb08558, nose: 0x5e362b },
  wolf: { name: 'Wolf', base: 0x7d7a73, patch: 0x3b3834, merle: .5, tan: 0x8d8272, nose: 0x232328, plain: 1 },
};
/* Each eye: [light part of the iris, dark part]. */
const IRIS = { brown: [0x63391b, 0x2b1409], blue: [0xa9d0e8, 0x4683ad], amber: [0xb9802e, 0x5c300d] };
const EYES = { brown: { name: 'Brown', c: ['brown', 'brown'] }, blue: { name: 'Blue', c: ['blue', 'blue'] }, odd: { name: 'One of each', c: ['blue', 'brown'] }, amber: { name: 'Amber', c: ['amber', 'amber'] } };

/* An ear is a sheet that rises from the skull and folds over. Points run from the root to the tip: [x, y, z, half width]. */
function earSkin(plan, ids) {
  const E = plan.ear, nu = 18, nv = 10, L = E.line, out = [], W0 = new V3(...E.wide[0]).normalize(), W1 = new V3(...E.wide[1]).normalize(), at = (u, k) => { const f = u * (L.length - 1), i = Math.min(L.length - 2, Math.floor(f)), t = f - i, P = j => L[clamp(j, 0, L.length - 1)][k], a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2); return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); };
  for (const side of [1, -1]) {
    const P = [], N = [], F = [], I = [], SI = [], SW = [], PT = [], mid = u => new V3(E.root[0] + at(u, 0), E.root[1] + at(u, 1), E.root[2] + at(u, 2)), wide = u => W0.clone().lerp(W1, smooth(.2, .7, u)).normalize(), way = u => mid(Math.min(1, u + .02)).sub(mid(Math.max(0, u - .02))).normalize(), face = u => wide(u).cross(way(u)).normalize();
    const put = (u, v, skin) => { const hw = Math.max(.0012 * plan.q, at(u, 3) * (v < 0 ? 1 - .34 * Math.exp(-(((u - .36) / .17) ** 2)) * -v : 1)), n = face(u), p = mid(u).addScaledVector(wide(u), hw * v).addScaledVector(n, hw * E.cup * (1 - u * .55) * (v * v - .35) + skin * E.thick * .5 * (1 - v * v * .7) * (1 - u * .4)); return p; };
    // the outer face shows its back after the fold, so the furry side is the one that points up at the root's back
    const base = [];
    for (const skin of [-1, 1]) for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
      const u = i / nu, v = j / nv * 2 - 1, p = put(u, v, skin), e = .012, a = put(clamp(u + e), v, skin).sub(put(clamp(u - e), v, skin)), b = put(u, Math.min(1, v + .05), skin).sub(put(u, Math.max(-1, v - .05), skin)), n = b.cross(a).normalize().multiplyScalar(skin), w = way(u);
      if (n.lengthSq() < .5) n.copy(face(u)).multiplyScalar(skin); P.push(p.x * side, p.y, p.z); N.push(n.x * side, n.y, n.z); F.push(w.x * side, w.y, w.z); const h = clamp(u / .16); SI.push(ids[side > 0 ? 'earL' : 'earR'], ids.head, 0, 0); SW.push(h, 1 - h, 0, 0); PT.push(skin < 0 ? 5 : Math.abs(v) > .55 || u > .86 ? 17 : 15);
    }
    const one = (nu + 1) * (nv + 1), tri = (a, b, c) => (side > 0 ? I.push(a, b, c) : I.push(a, c, b));
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; tri(a, b, a + 1); tri(a + 1, b, b + 1); tri(one + a, one + a + 1, one + b); tri(one + a + 1, one + b + 1, one + b); }
    for (let i = 0; i < nu; i++) for (const j of [0, nv]) { const a = i * (nv + 1) + j, b = a + nv + 1; if (j) { tri(a, b, one + a); tri(one + a, b, one + b); } else { tri(a, one + a, b); tri(one + a, one + b, b); } }
    out.push({ position: new Float32Array(P), normal: new Float32Array(N), flow: new Float32Array(F), index: I, skinIndex: new Uint16Array(SI), skinWeight: new Float32Array(SW), part: new Float32Array(PT), count: P.length / 3 });
  }
  return out;
}

/* His eyelids: two thin shells over each eyeball. They are part of his skin, so fur and markings go right up to a narrow dark edge.
   Each one turns on a small bone in the middle of the eyeball. */
const ALMOND = 1.05;                                                   // how much the lids close toward the corners of the eye
function lidSkins(plan, ids) {
  const E = plan.eye, n = 24, rows = [[0, 1.012], [.035, 1.055], [.09, 1.075], [.16, 1.082], [.26, 1.085], [.40, 1.085], [.58, 1.08], [.82, 1.075], [1.12, 1.07], [1.5, 1.05], [2.0, .99]], out = [];
  for (const side of [1, -1]) for (const way of [1, -1]) {
    const P = [], N = [], F = [], I = [], id = ids[(way > 0 ? 'lidU' : 'lidD') + (side > 0 ? 'L' : 'R')], put = (x, y, z, to, r) => to.push((E.wide[0] * x + E.high[0] * y + E.out[0] * z) * r * side, (E.wide[1] * x + E.high[1] * y + E.out[1] * z) * r, (E.wide[2] * x + E.high[2] * y + E.out[2] * z) * r);
    rows.forEach(([a, r], j) => { for (let i = 0; i <= n; i++) {
      const b = lerp(-Math.PI / 2, Math.PI / 2, i / n) * .995, e = E.lids[way > 0 ? 0 : 1] + a - ALMOND * Math.pow(Math.abs(Math.sin(b)), 2.4) * Math.max(0, 1 - a / 2), y = way * Math.cos(b) * Math.sin(e), z = Math.cos(b) * Math.cos(e), x = Math.sin(b); put(x, y, z, P, E.r * r); put(x, y, z, N, 1); put(0, way * Math.cos(e), -Math.sin(e), F, 1);
      if (j && i < n) { const q = (j - 1) * (n + 1) + i, w = q + n + 1; if (way * side > 0) I.push(q, q + 1, w, w, q + 1, w + 1); else I.push(q, w, q + 1, w, w + 1, q + 1); } } });
    const count = P.length / 3, SI = new Uint16Array(count * 4), SW = new Float32Array(count * 4); for (let v = 0; v < count; v++) { P[v * 3] += E.at[0] * side; P[v * 3 + 1] += E.at[1]; P[v * 3 + 2] += E.at[2]; SI[v * 4] = id; SW[v * 4] = 1; }
    out.push({ position: new Float32Array(P), normal: new Float32Array(N), flow: new Float32Array(F), index: I, skinIndex: SI, skinWeight: SW, part: new Float32Array(count).fill(16), count });
  }
  return out;
}
/* How far a spot on an eyelid is from the edge of that lid, as an angle around the eyeball. */
const fromLash = (E, ax, y, z) => { const a = ax - E.at[0], b = y - E.at[1], c = z - E.at[2], on = V => a * V[0] + b * V[1] + c * V[2], u = on(E.wide), v = on(E.high), w = on(E.out), e = Math.atan2(v, w), corner = ALMOND * Math.pow(Math.min(1, Math.abs(u) / (Math.hypot(u, v, w) || 1)), 2.4); return e > 0 ? e - E.lids[0] + corner * Math.max(0, 1 - e / 2) : -e - E.lids[1] + corner * Math.max(0, 1 + e / 2); };

/* Model a dog once: skin plus the roots of every tuft. Colors come later, they depend on the coat you pick. */
function modelDog(plan) {
  if (plan.made) return plan.made;
  { const E = plan.eye, face = gapTo(plan.head.filter(b => !b.cut), .03 * plan.q), d = [Math.sin(E.yaw), -Math.sin(E.pitch), Math.cos(E.yaw)], at = t => E.at.map((c, i) => c + d[i] * t); let t = -.03 * plan.q; while (t < .04 * plan.q && face(...at(t)) < 0) t += .0004; E.spot = at(t); E.at = at(t - E.r * E.deep);
    const turn = new THREE.Euler(-E.pitch, E.yaw, E.roll, 'YXZ'); E.wide = new V3(1, 0, 0).applyEuler(turn).toArray(); E.high = new V3(0, 1, 0).applyEuler(turn).toArray(); E.out = new V3(0, 0, 1).applyEuler(turn).toArray(); for (const n of ['lidU', 'lidD']) { plan.bones[n + 'L'] = ['head', ...E.at]; plan.bones[n + 'R'] = ['head', -E.at[0], E.at[1], E.at[2]]; } }      // find the skin in front of the eye, and set the eye that deep in it
  const ids = {}; Object.keys(plan.bones).forEach((n, i) => ids[n] = i); const C = plan.cells, q = plan.q, M = plan.mark, E = plan.eye, f = plan.fur, H = plan.bones.head;
  const clay = (blobs, cell, soft) => sculpt(blobs, { cell, soft, bones: ids, joints: plan.bones, blend: Math.max(cell * 1.5, .012 * q) }), socket = { a: [E.at[0] + Math.sin(E.yaw) * E.r * E.deep, E.at[1], E.at[2] + Math.cos(E.yaw) * E.r * E.deep], r: E.r * E.open[0], thin: [...E.high, E.open[0] / E.open[1]], cut: true, both: true, k: E.r * .22 };
  const body = clay(plan.body, C.body, plan.soft), legs = clay(plan.legs, C.legs, .018 * q), head = clay([...plan.head, socket], C.head, .03 * q), jaw = clay(plan.jaw, C.jaw, .012 * q), ears = earSkin(plan, ids), lids = lidSkins(plan, ids), hard = [];
  for (const [bone, toes] of plan.nails) for (const s of ['L', 'R']) { const k = new Kit(3), sx = s === 'L' ? 1 : -1; for (const [dx, z] of toes) { const x = sx * ((bone === 'fP' ? plan.legX.f : plan.legX.h) + dx), g = q === 1 ? 1 : .62; k.pole([x, .0150 * g, z - .006 * g], [x, .0085 * g, z + .0062 * g], .0042 * g, .0012 * g, 0x2a2624, 6); } hard.push(bitSkin(k, ids[bone + s], 20)); }
  const teeth = (list, bone) => { const k = new Kit(2); for (const [x, y, z, h, r] of list) for (const s of [1, -1]) k.pole([x * s, y, z], [x * s * 1.04, y + h, z + Math.abs(h) * .12], r, r * .25, 0xf2ead8, 6); hard.push(bitSkin(k, ids[bone], 22)); };
  // the mouth: where the lower jaw ends in front, and how high it is there. Teeth and tongue stand on it
  const chin = gapTo(plan.jaw, .012 * q), rise = (x, z) => { let y = M.lip[0] + .035 * q; while (y > M.lip[0] - .012 * q && chin(x, y, z) > 0) y -= .0004 * q; return y; }; let tip = M.front - .01 * q; while (chin(0, M.lip[0] + .003 * q, tip) < 0) tip += .0004 * q; plan.mouth = { tip, top: rise(0, tip - .026 * q), back: rise(0, tip - .052 * q) };
  teeth([[.0112, -.013, .0098, .0025], [.0072, -.0075, .0046, .0018], [.0025, -.0055, .0044, .0018]].map(([x, z, h, r]) => [x * q, rise(x * q, tip + z * q) - .0016 * q, tip + z * q, h * q, r * q]), 'jaw'); teeth([[.0128 * q, M.lip[0] + .011 * q, tip - .014 * q, -.0140 * q, .0027 * q]], 'head');
  // the inside of the mouth: skin that faces the gap between the jaws
  for (const [s, way] of [[head, -1], [jaw, 1]]) for (let v = 0; v < s.count; v++) { const x = s.position[v * 3], y = s.position[v * 3 + 1], z = s.position[v * 3 + 2]; if (s.part[v] === 4 && (way > 0 ? y > lipAt(M, q, z, Math.abs(x)) + .0012 * q || head.field(x, y, z) < -.002 * q : jaw.field(x, y, z) < -.0015 * q || (s.normal[v * 3 + 1] < -.72 && Math.abs(x) < .022 * q && z > H[3] + .05 * q && z < M.lip[3] + .004 * q && y < M.lip[0] + .012 * q))) s.part[v] = 21; }
  const skins = [body, legs, head, jaw, ...ears, ...lids, ...hard], skin = gather(skins);

  /* ---- which way fur grows, how long and how thick, for every spot ---- */
  const A = new V3(...M.neckA), dir = new V3(...M.neckB).sub(A), len = dir.length(); dir.normalize(); const nose = plan.nose.at, eye = E.spot, many = f.many, z0 = plan.bones.pelvis[3], zc = plan.bones.chest[3], up = f.lift;
  const along = (x, y, z) => ((x - A.x) * dir.x + (y - A.y) * dir.y + (z - A.z) * dir.z) / len;
  const rule = (p, x, y, z, n) => {
    if (p >= 20 || p === 17) return null; const ax = Math.abs(x), sx = Math.sign(x) || 1, W = q < 1 ? .6 : 1;
    if (p === 5) { const r = far(x, y, sx * plan.ear.root[0], plan.ear.root[1]), fold = smooth(.012 * q, .020 * q, y - plan.ear.root[1]); return { many: 15 * many, len: f.ear * (r < .020 * q ? 1.6 : 1) * (1 - .58 * fold), wide: .0034 * W, lift: lerp(.07, .03, fold) * up, messy: .06, swirl: .08, swirlSize: 60 / q, shine: .5 }; }
    if (p === 15) return { many: 7 * many, len: f.ear * .6, wide: .0034 * W, lift: .05, messy: .12, shine: .2 };
    if (p === 16) { const a = fromLash(E, ax, y, z), v = Math.sign((ax - E.at[0]) * E.high[0] + (y - E.at[1]) * E.high[1] + (z - E.at[2]) * E.high[2]) || 1; if (a < .17 || a > 1.2) return null; return { many: 34 * many, len: f.muzzle * lerp(.45, .75, smooth(.17, .5, a)), wide: .0021 * W, lift: .06 * up, comb: [sx * (E.high[0] * v + E.wide[0] * .7), E.high[1] * v + E.wide[1] * .7, E.high[2] * v + E.wide[2] * .7], messy: .07, swirl: .05, swirlSize: 90 / q, shine: .4 }; }
    if (p === 3 || p === 4) {
      const e = fromEye(E, ax, y, z); if (e < .98) return null; const nz = Math.hypot(x * .74, y - nose[1], z - nose[2]) / plan.nose.k; if (nz < (y < nose[1] ? .0136 : .0148)) return null;
      const close = smooth(1.0, 2.6, e), back = smooth(H[3] + .052 * q, H[3] - .018 * q, z), low = smooth(H[2] + .012 * q, H[2] - .024 * q, y), out = smooth(2.2, 1.0, e), c = [x * .9 + sx * out * (ax - eye[0]) * 2.2, y - nose[1] + .012 * q + out * (y - eye[1]) * 2.2, z - nose[2] - .02 * q];
      if (p === 4) { const lip = y - lipAt(M, q, z, Math.abs(x)); if (Math.abs(lip) < .0014 * q) return null; return { many: lerp(26, 36, smooth(.1, -.6, n.y)) * many, len: lerp(f.muzzle * .8, f.muzzle * 1.6, smooth(nose[2] - .02 * q, H[3] + .07 * q, z)) * lerp(.55, 1, smooth(.002 * q, .006 * q, Math.abs(lip))) * lerp(.6, 1, smooth(.012, .022, nz)), wide: .0027 * W, lift: .055 * up, comb: c, messy: .06, swirl: .07, swirlSize: 90 / q, shine: .35 }; }
      const side = clamp((ax - .030 * q) / (.02 * q)), long = back * clamp(low * .9 + side * .5), far_ = smooth(M.stop, H[3], z); return { many: lerp(24, 9, long) * many, len: lerp(f.muzzle * .75, lerp(lerp(f.muzzle * 1.5, f.skull, far_), f.cheek, long), close), wide: lerp(.0027, .0062, long * close) * (q < 1 ? .72 : 1), lift: lerp(.055, .40, long) * up, comb: [c[0] + sx * side * .05 * q, c[1] - long * .06 * q, c[2]], messy: lerp(.055, .16, long), swirl: lerp(.09, .16, long), swirlSize: 55 / q, shine: .5 };
    }
    const t = along(x, y, z);
    if (p === 2) { const front = n.z * .8 - n.y * .5; return { many: 4.4 * many, len: lerp(f.ruff, f.bib, clamp(front)) * lerp(lerp(.70, .34, smooth(.1, .6, n.y - n.z * .3)), 1, smooth(1.12, .62, t)), wide: .0088 * W, lift: lerp(.44, .34, clamp(front)) * up, comb: [n.x * .55 - dir.x, -dir.y - .1, -dir.z - .25 + (front > .3 ? .35 : 0)], messy: .14, swirl: .34, shine: .5 }; }
    if (p === 1) {
      const belly = smooth(-.35, -.75, n.y), top = smooth(.45, .85, n.y), front = smooth(zc + .07 * q, zc + .15 * q, z) * smooth(-.1, .5, n.z), rear = smooth(z0 + .005, z0 - .045 * q, z), sh = smooth(-.35, .25, t) * (1 - belly);
      return { many: 3.8 * many, len: lerp(lerp(lerp(lerp(f.back, f.ruff * .85, sh), f.belly, belly), f.bib, front), f.rump, rear * (1 - .6 * top)), wide: .0086 * W, lift: lerp(.27, .17, top) * up, comb: [n.x * .12 * (1 - belly), lerp(lerp(-.55, -.06, top), -.75, Math.max(belly, front, rear * .8)), lerp(-1, -.2, Math.max(front, belly * .6))], messy: .11, swirl: .28, shine: .7 };
    }
    if (p === 6) return { many: 6 * many, len: f.tail, wide: .0098 * W, lift: .42 * up, comb: [n.x * .3, -.8, -.75], messy: .2, swirl: .25, shine: .6 };
    if (p === 7) { const high = smooth(M.fTan * .92, M.fTan * 1.7, y), rearF = smooth(-.15, -.7, n.z) * smooth(M.fSock * .5, M.fTan, y); return { many: lerp(15, 4.2, Math.max(high, rearF * .6)) * many, len: lerp(lerp(f.leg, f.back * .8, high), f.legBack, rearF * (1 - high)), wide: lerp(.0036, .0084, Math.max(high, rearF)) * W, lift: lerp(.10, .34, Math.max(rearF, high * .5)) * up, comb: [n.x * .1, -1, -.12 - rearF * .75], messy: lerp(.08, .14, Math.max(high, rearF)), swirl: .16, swirlSize: 45 / q, shine: .5 }; }
    if (p === 8 || p === 10) { const toe = smooth(.05 * q, .02 * q, y), rearF = p === 10 ? smooth(-.2, -.7, n.z) * smooth(.05 * q, .09 * q, y) : 0; if (n.y < -.75) return null; return { many: 19 * many, len: lerp(f.paw, f.leg * 1.6, rearF), wide: .0032 * W, lift: lerp(.10, .28, rearF) * up, comb: [0, -.7, lerp(-.1, 1, toe) - rearF], messy: .09, swirl: .10, swirlSize: 60 / q, shine: .3 }; }
    if (p === 9) { const high = smooth(M.hTan, M.hTan * 2.25, y), rearF = smooth(-.1, -.6, n.z) * smooth(M.hTan * .8, M.hTan * 1.7, y); return { many: lerp(14, 4, Math.max(high, rearF)) * many, len: lerp(lerp(f.leg, f.back, high), f.breech, rearF), wide: lerp(.0036, .0088, Math.max(high, rearF)) * W, lift: lerp(.10, .32, Math.max(high, rearF)) * up, comb: [n.x * .1, -1, lerp(-.35, -.7, rearF)], messy: lerp(.08, .14, Math.max(high, rearF)), swirl: .26, shine: .55 }; }
    return null;
  };
  const deep = -.0035 * q, F4 = [body.field, legs.field, head.field, jaw.field], buried = (x, y, z) => { let k = 0; for (const g of F4) { const d = g(x, y, z); if (d < deep && ++k) return true; } return false; };
  const roots = growHair(skin, rule, plan.seed, buried);

  // under the bandana and under the hide coat the fur is pressed flat
  const ring = .36, under = (x, y, z, L) => {
    const t = along(x, y, z), cloth = t < ring && z > A.z + .02 * q ? smooth(-.012 * q, .012 * q, y - (A.y - .006 * q - .150 * q * (1 - Math.abs(x) / (.100 * q)))) : 0;
    const band = t > ring ? smooth(1, .55, (t - ring - .08) * len / L) : smooth(.17, .11, ring - t); return [Math.max(band, cloth * .97), q === 1 ? smooth(-.315, -.29, z) * smooth(.205, .18, z) * smooth(.36, .41, y) : 0];
  };
  const flow = new Float32Array(skin.count * 3), up_ = new V3(), lie = new V3(); for (let v = 0; v < skin.count; v++) { up_.set(skin.normal[v * 3], skin.normal[v * 3 + 1], skin.normal[v * 3 + 2]); const h = rule(skin.part[v], skin.position[v * 3], skin.position[v * 3 + 1], skin.position[v * 3 + 2], up_); if (h && h.comb) lie.set(...h.comb); else lie.set(skin.flow[v * 3], skin.flow[v * 3 + 1], skin.flow[v * 3 + 2]); lie.addScaledVector(up_, -lie.dot(up_)); if (lie.lengthSq() < 1e-9) lie.set(0, -1, 0); lie.normalize(); flow.set([lie.x, lie.y, lie.z], v * 3); }
  return plan.made = { ids, skin, roots, under, along, flow, hull: body.field };
}

/* How far a spot on his face is from his eye: 1 at the edge of the lids, 2 as far out again. */
const fromEye = (E, ax, y, z) => { const a = ax - E.spot[0], b = y - E.spot[1], c = z - E.spot[2], W = E.wide, U = E.high; return Math.hypot((a * W[0] + b * W[1] + c * W[2]) / E.open[0], (a * U[0] + b * U[1] + c * U[2]) / E.open[1]) / E.r; };
/* Where his lips meet, at this distance along the muzzle. It curves up at the corner. */
const lipAt = (M, q, z, ax = 1) => { const b = Math.max(0, M.lip[2] + .022 * q - z) / q; return M.lip[0] - .004 * q * smooth(M.lip[3] - .02 * q, M.lip[2] + .03 * q, z) + b * b * 9 * q + .0045 * q * smooth(.011 * q, .001 * q, ax) * smooth(M.lip[3] - .012 * q, M.lip[3] + .006 * q, z); };

/* Paint one spot of the coat. Puts the color in out and gives back how gray that spot turns with age. */
function coatAt(o, plan, p, x, y, z, nx, ny, nz, out, bare) {
  const lid = p === 16; if (lid) p = 3;
  const M = plan.mark, q = plan.q, k = 1 / (q < 1 ? .56 : 1), X = (x + o.spot[0]) * k, Y = (y + o.spot[1]) * k, Z = (z + o.spot[2]) * k, a = cloudy(X * 13 + 3, Y * 13, Z * 13), b = cloudy(X * 31 + 9, Y * 31, Z * 31), d = cloudy(X * 88, Y * 88 + 5, Z * 88), ax = Math.abs(x);
  const h = p === 1 || p === 2 ? .5 : cloudy(X * 260, Y * 260 + 2, Z * 260), face = p === 3 || p === 4, edge = (a - .5) * .55 + (b - .5) * .55 + (bare || face ? 0 : (d - .5) * .4 + (h - .5) * .35), spots = smooth(.485, .545, cloudy(X * 10.5 + b * .5, Y * 10.5 + d * .22 + 7, Z * 10.5 + b * .4) * .72 + b * .28), fleck = smooth(.64, .74, b * .5 + d * .5);
  out.copy(o.base).multiplyScalar(.80 + .42 * b); tmpC.copy(o.patch).multiplyScalar(.8 + .5 * d); out.lerp(tmpC, Math.max(spots, fleck * .75) * o.merle);
  let white = -1, tan = -1, age = 0, crack = 1;
  if (p === 1 || p === 2) {
    const A = M.neckA, B = M.neckB, L2 = (B[1] - A[1]) ** 2 + (B[2] - A[2]) ** 2, t = ((y - A[1]) * (B[1] - A[1]) + (z - A[2]) * (B[2] - A[2])) / L2, topside = clamp(ny * .7 - nz * .4);
    white = Math.max((1 - Math.hypot(ax, y - M.bib[1], z - M.bib[2]) / M.bib[3]) * 2 + .35, 1.15 - Math.abs(t - .42) / .24 - smooth(-.25, .45, topside) * 2.4, p === 2 ? nz * 1.5 - ny * .4 - smooth(.030 * q, .056 * q, ax) * 1.6 * smooth(.35, .7, t) : -1, p === 1 ? (-ny - .62) * 2.6 : -1);      // chest, throat and a wedge up each side of the neck. The back of the neck stays black if (p === 2) age = .1 * clamp(t);
  } else if (p === 7) { const in_ = -nx * Math.sign(x); white = (M.fSock + .022 * q * (in_ + nz * .5) - y) / (.060 * q) + .5; tan = (M.fTan - .012 * q + .050 * q * in_ + .018 * q * nz - y) / (.075 * q) + .3; }      // the white and the brown reach higher on the inside of the leg
  else if (p === 8 || p === 10) { white = 2; const w = q === 1 ? [p === 8 ? plan.legX.f : plan.legX.h, .0127, .198, -.232] : [p === 8 ? plan.legX.f : plan.legX.h, .0086, .0905, -.0995], dx = Math.min(Math.abs(ax - w[0]), Math.abs(Math.abs(ax - w[0]) - w[1])), fwd = z - (p === 8 ? w[2] : w[3]); if (fwd > 0 && y < .032 * q) crack = lerp(1, .34, smooth(.0030 * q, .0008 * q, dx) * smooth(0, .012 * q, fwd)); if (p === 10) { white = (M.hSock - y) / (.05 * q) + .5; tan = 1; } }
  else if (p === 9) { const in_ = -nx * Math.sign(x); white = (M.hSock - y) / (.05 * q) + .4; tan = (M.hTan - .010 * q + .060 * q * in_ - .02 * q * nz - y) / (.080 * q) + .3; }
  else if (p === 3 || p === 4) {
    const H = plan.bones.head, E = plan.eye.spot, lz = z - H[3], N = plan.nose.at, m = (z - M.stop) / (N[2] - M.stop), fine = cloudy(X * 150, Y * 150 + 4, Z * 150) - .5, small = d - .5;      // m: 0 between his eyes, 1 at the nose
    // the blaze: narrow between his eyes, wider down the nose, never quite straight and never quite in the middle
    const bend = (cloudy(5, 2, Z * 34) - .5) * .0075 * q * smooth(.35, -.1, m), half = (lerp(.0036, .0078, smooth(-.50, .05, m)) * (1 + .5 * (cloudy(9 + Math.sign(x) * 3, 4, Z * 60) - .5)) + .021 * smooth(.02, .74, m)) * q; white = (half - Math.abs(x - bend) + (small * .0032 + fine * .0030) * q) / (.0060 * q) + .5 - smooth(M.blazeEnd + .034 * q, M.blazeEnd - .004 * q, z) * 1.8;
    const drop = smooth(N[1] + .002 * q, M.lip[0] + .004 * q, y); white = Math.max(white, (m - lerp(.44, .66, drop) + small * .20 + fine * .13 + (cloudy(X * 40 + 2, Y * 40, Z * 40) - .5) * .22) / .15 + .5, (M.chinY - y - .013 * q * smooth(M.lip[2] + .006 * q, M.lip[2] - .036 * q, z) + (small * .006 + fine * .004) * q) / (.010 * q) + .5, p === 4 && z > M.lip[2] - .014 * q ? (lipAt(M, q, z, Math.abs(x)) - y) / (.003 * q) + .8 : -1);      // the front of the muzzle, the lower jaw and the throat
    if (o.plain) white = (N[1] - .010 * q - y + (small * .010 + fine * .006) * q) / (.016 * q) + .5;      // a wolf has no blaze: gray on top, pale along the jaw
    // the brown on his cheek: thin where it starts beside his nose, full under his eye, and it fades out toward the ear
    let gap = 9; for (let i = 0; i < 2; i++) { const A = M.cheek[i], B = M.cheek[i + 1], cx = B[0] - A[0], cy = B[1] - A[1], cz = B[2] - A[2], t = clamp(((ax - A[0]) * cx + (y - A[1]) * cy + (z - A[2]) * cz) / (cx * cx + cy * cy + cz * cz)); gap = Math.min(gap, Math.hypot((ax - A[0] - cx * t) * .7, y - A[1] - cy * t, z - A[2] - cz * t) / lerp(A[3], B[3], t)); }
    tan = Math.max((1 - gap) * 1.35 + .14 + small * .40 + fine * .30, (1 - Math.hypot((ax - M.brow[0]) * .72, (y - M.brow[1]) * 1.2, z - M.brow[2]) / M.brow[3]) * 1.7 + small * .3 + fine * .3);
    const near = fromEye(plan.eye, ax, y, z); age = p === 4 ? lerp(.34, .10, smooth(.45, .0, m)) : clamp((.025 + .20 * smooth(.035 * q, .10 * q, lz) * smooth(E[1] + .010 * q, E[1] - .016 * q, y) + .10 * (1 - Math.min(1, Math.abs(y - M.brow[1]) / (.010 * q)))) * (.6 + .8 * b)) * smooth(1.2, 2.0, near); if (near < 1.9) { white = Math.min(white, (near - 1.4) * 2.4); tan = Math.min(tan, (near - 1.25) * 2.6); }
  } else if (p === 5) age = .022;
  if (o.plain) {                                                       // wolves: gray on top, pale below, dark along the back
    out.lerp(o.tan, smooth(.45, .30, y) * .6); out.lerp(tmpC.copy(o.patch), smooth(.5, .62, y) * (p === 1 || p === 2 ? .55 : .2)); if (white > .4 + edge) out.lerp(tmpC.setRGB(.44, .41, .36), .7);
  } else {
    if (p === 15 || p === 17) { out.lerp(tmpC.copy(o.tan).multiplyScalar(.045), .55); return .1; }
    const T = smooth(.12, .88, tan + edge * .95), Wh = face ? (bare ? smooth(.45, .95, white + edge) : smooth(.30, .70, white + edge)) : bare ? smooth(.25, .75, white + edge) : smooth(.38, .58, white + edge); out.lerp(tmpC.copy(o.tan).multiplyScalar(.66 + .6 * b), T * .94); out.lerp(tmpC.setRGB(.87, .835, .78).multiplyScalar((.92 + .14 * b) * crack), Wh);
  }
  if (p === 4 || p === 3) { const lip = Math.abs(y - lipAt(M, q, z, Math.abs(x))) / (.0024 * q); if (lip < 1 && z > M.lip[2] - .006 * q && z < M.lip[3] + .012 * q && ny < .5 && ny > -.75) out.multiplyScalar(lerp(.10, 1, smooth(.35, 1, lip)));
    if (p === 4 && ax < .0022 * q && z > M.front && y < plan.nose.at[1] - .008 * q) out.multiplyScalar(bare ? .2 : .62);                     // the crease under his nose
    if (lid) { const a = fromLash(plan.eye, ax, y, z); if (a < .24) out.lerp(tmpC.setRGB(.010, .008, .007), 1 - smooth(.11, .24, a)); }
    const n = plan.nose, leather = Math.hypot(x * .74, y - n.at[1], z - n.at[2]) / n.k; if (leather < .0150) out.multiplyScalar(lerp(.05, 1, smooth(.0125, .0150, leather))); }      // dark skin around the eyes and the nose
  return age;
}
const HARD = { 20: 0x26211f, 21: 0x33120f, 22: 0xe8dfca };

/* The finished look for one coat: colored skin and colored fur. Kept, so three wolves share one. */
function dressDog(plan, look) {
  const key = JSON.stringify([look.coat, look.spot || 0]); plan.looks = plan.looks || {}; if (plan.looks[key]) return plan.looks[key];
  const { skin, roots, under, flow } = modelDog(plan), c = COATS[look.coat] || COATS.blackTri, o = { base: linear(c.base), patch: linear(c.patch), tan: linear(c.tan), merle: c.merle, plain: c.plain, spot: look.spot || [0, 0, 0] }, col = new THREE.Color(), n = skin.count, sc = new Float32Array(n * 3), old = new Float32Array(n);
  for (let v = 0; v < n; v++) { const p = skin.part[v]; if (HARD[p]) col.set(HARD[p]); else { old[v] = coatAt(o, plan, p, skin.position[v * 3], skin.position[v * 3 + 1], skin.position[v * 3 + 2], skin.normal[v * 3], skin.normal[v * 3 + 1], skin.normal[v * 3 + 2], col, true); const pale = Math.max(col.r, col.g, col.b); col.multiplyScalar((p >= 3 && p <= 5) || (p >= 15 && p <= 17) || p === 8 || p === 10 || ((p === 7 || p === 9) && skin.position[v * 3 + 1] < plan.mark.fTan) ? .95 : lerp(.55, .80, clamp(pale * 1.4))); } sc[v * 3] = col.r; sc[v * 3 + 1] = col.g; sc[v * 3 + 2] = col.b; }
  const tone = new Float32Array(roots.n * 3), more = new Float32Array(roots.n * 4);
  roots.list.forEach((h, i) => { const age = coatAt(o, plan, h.part, h.x, h.y, h.z, h.n.x, h.n.y, h.n.z, col), u = under(h.x, h.y, h.z, h.len); tone.set([col.r, col.g, col.b], i * 3); more.set([age, u[0], u[1], h.shine], i * 4); });
  const g = skinGeo(skin, sc); g.setAttribute('aOld', new THREE.BufferAttribute(old, 1)); g.setAttribute('aFlow', new THREE.BufferAttribute(flow, 3));
  return plan.looks[key] = { skin: g, tone: new THREE.InstancedBufferAttribute(tone, 3), more: new THREE.InstancedBufferAttribute(more, 4) };
}

/* The nose: leather with two nostrils and a groove. */
const noseShape = () => shapeOnce('nose', () => {
  const s = sculpt([
    { a: [-.0078, .0038, 0], b: [.0078, .0038, 0], r: [.0110, .0110] }, { a: [0, -.003, -.001], b: [0, -.0092, -.003], r: [.0092, .0066] }, { a: [.0118, -.0008, -.003], r: .0074, both: true, k: .006 }, { a: [0, .002, -.012], r: .013 },
    { a: [.0078, -.0002, .0112], r: .0040, both: true, cut: true, k: .002 }, { a: [.0080, -.0014, .0100], b: [.0150, -.0030, .0040], r: [.0025, .0012], both: true, cut: true, k: .0018 }, { a: [0, .0005, .0122], b: [0, -.013, .0075], r: [.0010, .0012], cut: true, k: .0018 },
  ], { cell: .00165, soft: .007 }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(s.position, 3)); g.setAttribute('normal', new THREE.BufferAttribute(s.normal, 3)); g.setIndex(s.index); return g;
});
const wetMat = color => paint(new THREE.MeshPhongMaterial({ color, shininess: 40, specular: 0x242424 }), { key: 'wet', vHead: 'varying vec3 vLocal;', vPlace: 'vLocal = position;', fHead: 'varying vec3 vLocal;',
  fColor: `vec3 h = vec3(abs(vLocal.x), vLocal.yz) - vec3(.0084, -.0006, .0112); float hole = smoothstep(.0026, .0052, length(h*vec3(.8,1.1,.6))); vec3 w = vec3(abs(vLocal.x)-.0125, vLocal.y+.0026, vLocal.z-.0055); hole = min(hole, smoothstep(.0010, .0026, length(w*vec3(.35,1.3,.2)))); diffuseColor.rgb *= mix(.06, 1., hole);`,
  fNormal: `{ vec3 q = vLocal*1150.; normal = normalize(normal + (vec3(softNoise(q.xy+q.z), softNoise(q.yz+4.+q.x), softNoise(q.zx+9.+q.y))-.5)*.30); specularStrength = hole*smoothstep(.0022, .0064, length(w*vec3(.35,1.,.2))); }`,
  fLight: `{ vec3 up = normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz), sky = vec3(.6); float open = smoothstep(.0, .06, max(diffuseColor.g, diffuseColor.r)*4.);
    #if NUM_HEMI_LIGHTS > 0
      sky = hemisphereLights[0].skyColor;
    #endif
    totalEmissiveRadiance += sky*open*(.008 + .026*smoothstep(.25, .98, dot(normal, up))); }` });
/* The tongue: a soft strip with a crease down the middle, hanging out over the front of the jaw. */
const tongueShape = () => shapeOnce('tongue', () => {
  const p = [], i = [], nu = 16, nv = 8; for (let a = 0; a <= nu; a++) for (let b = 0; b <= nv; b++) { const u = a / nu, v = b / nv * 2 - 1, w = .0142 * Math.sqrt(Math.max(.02, 1 - Math.pow(u, 6))) * (.80 + .28 * u), t = Math.max(0, u - .42) / .58; p.push(v * w, .0050 * (1 - v * v) - .0030 * Math.exp(-v * v * 26) + .006 * Math.sin(Math.min(1, u / .42) * Math.PI * .5) - .044 * Math.pow(t, 1.5), .058 * Math.min(u, .42) / .42 + .016 * Math.sin(t * 2.2)); if (a < nu && b < nv) { const q = a * (nv + 1) + b, r = q + nv + 1; i.push(q, r, q + 1, q + 1, r, r + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(i); g.computeVertexNormals(); return g;
});

class DogBody extends Beast {
  constructor(stage, look) {
    const plan = DOG[look.coat === 'wolf' ? 'wolf' : stage], coat = COATS[look.coat] || COATS.blackTri, dress = dressDog(plan, look);
    const tone = hairTone({ uSleek: { value: 1 } }), skinMat = paint(new THREE.MeshLambertMaterial({ vertexColors: true }), {
      key: 'dogskin', uniforms: tone, vHead: 'attribute float aOld; attribute vec3 aFlow; varying vec4 vRest; varying vec3 vLie;', vPlace: 'vRest = vec4(position, aOld);', vSkinned: 'vLie = normalMatrix * mat3(skinMatrix) * aFlow;', fHead: 'uniform float uWetDog, uOld; varying vec4 vRest; varying vec3 vLie;',
      fColor: 'diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.46,.45,.44), vRest.w*uOld); diffuseColor.rgb *= (.82 + .36*softNoise(vRest.xz*420. + vRest.y*150.))*(1.-uWetDog*.4);',
      fLight: `{ float nl = dot(normal, directLight.direction), glowy = clamp(diffuseColor.g*1.2, 0., 1.); reflectedLight.directDiffuse += directLight.color*RECIPROCAL_PI*diffuseColor.rgb*(max(0., (nl+.5)/1.5) - max(0., nl))*(.42+.4*glowy);
        vec3 V = normalize(vViewPosition), T = normalize(vLie), sunC = directLight.color*RECIPROCAL_PI; float along = dot(T, normalize(directLight.direction+V)), deep = 1.-smoothstep(.03, .30, max(diffuseColor.r, diffuseColor.g));
        reflectedLight.directDiffuse += sunC*vec3(1.,.95,.90)*pow(max(1.-along*along, 0.), 14.)*max(0., (nl+.25)/1.25)*deep*.022;
        #if NUM_HEMI_LIGHTS > 0
          vec3 up = normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz); float open = .5+.5*dot(normal, up), lie = dot(T, normalize(up+V)), band = pow(max(1.-lie*lie, 0.), 5.), edge = pow(1.-max(dot(normal, V), 0.), 3.);
          reflectedLight.indirectDiffuse += mix(hemisphereLights[0].groundColor, hemisphereLights[0].skyColor, open)*RECIPROCAL_PI*(.2 + band*open + edge)*mix(.020, .034, deep);
        #endif
      }`,
    });
    super(plan, dress.skin, skinMat); this.stage = stage; this.tone = tone; this.dress = dress;
    // shadows come from a slightly bigger body, so the fur seems to cast one too
    const fat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); fat.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = position + normalize(objectNormal_)*${(.011 * plan.q).toFixed(4)}*smoothstep(${(.08 * plan.q).toFixed(3)}, ${(.3 * plan.q).toFixed(3)}, position.y);`).replace('void main() {', 'void main() { vec3 objectNormal_ = normal;'); }; fat.customProgramCacheKey = () => 'fat' + plan.q; this.skin.customDepthMaterial = fat;
    this.fur = hairMesh(hairGeo(modelDog(plan).roots, dress.tone, dress.more), tone, this.skin); this.root.add(this.fur); this.furry(1);
    this.face(plan, coat, EYES[look.eyes] || EYES.brown, dress); this.blinkAt = 2; this.flow = new V3(); this.glance = { x: 0, y: 0, tx: 0, ty: 0, t: 1 };
    if (plan.tailLong) this.longTail(look);
  }
  /* Close his eyelids. shut: 0 open, 1 closed. */
  lidsTo(shut) { const E = this.plan.eye, W = E.wide, B = this.bone; for (const [n, a] of [['lidU', shut * (E.lids[0] + E.lids[1] * .72)], ['lidD', shut * E.lids[1] * -.26]]) { B[n + 'L'].quaternion.setFromAxisAngle(tmpV.set(W[0], W[1], W[2]), a); B[n + 'R'].quaternion.setFromAxisAngle(tmpV.set(W[0], -W[1], -W[2]), a); } }
  /* How much of the fur to draw. share: 1 all of it. */
  furry(share) { this.share = share; thinHair(this.fur, share * G.detail.fur); }
  face(plan, coat, eyes, dress) {
    const H = plan.bones.head, head = this.bone.head, rel = p => new V3(p[0] - H[1], p[1] - H[2], p[2] - H[3]), N = plan.nose, E = plan.eye;
    const n = new THREE.Mesh(noseShape(), wetMat(linear(coat.nose))); n.position.copy(rel(N.at)); n.scale.setScalar(N.k); n.rotation.x = -.08; n.receiveShadow = true; head.add(n); this.nose = n; this.eyes = [];
    [1, -1].forEach((s, i) => {
      const c = IRIS[eyes.c[i]].map(n => linear(n).multiplyScalar(E.dark || 1)), e = new Eye({ r: E.r, iris: c, bare: true, glint: .965, shape: [...E.iris, 1, 1], whites: 0x2c211c });
      e.group.position.copy(rel([E.at[0] * s, E.at[1], E.at[2]])); e.group.rotation.set(-E.pitch, E.yaw * s, E.roll * s, 'YXZ'); head.add(e.group); this.eyes.push(e);
    });
    { const whiskers = () => { const k = new Kit(11), q = plan.q, r = makeRandom(4), c = linear(0xb9b4ac), F = plan.mark.front; for (const s of [1, -1]) for (let i = 0; i < 9; i++) { const row = i % 3, col = Math.floor(i / 3), a = new V3(s * (.0265 - col * .0022) * q, plan.mark.lip[0] + (.012 + row * .0055) * q, F - (.026 - col * .0105) * q), L = (.050 + r() * .022) * q, d = new V3(s * (.86 + r() * .1), .12 - row * .12 - r() * .1, -.18 + col * .22).normalize(), w = .00021 * Math.max(q, .7); let p = a, u; for (let j = 1; j <= 4; j++) { const t = j / 4, n = a.clone().addScaledVector(d, L * t); n.y -= t * t * L * .22; const e = w * (1 - (j - 1) / 4), g = w * (1 - t); k.face([[p.x, p.y + e, p.z], [p.x, p.y - e, p.z], [n.x, n.y - g, n.z], [n.x, n.y + g, n.z]], 0xb9b4ac); p = n; } } return k.shape(); };
      const m = new THREE.Mesh(plan.whiskers || (plan.whiskers = whiskers()), plainMat({ twoSided: 1 })); m.position.set(-H[1], -H[2], -H[3]); this.whiskers = m; head.add(m); }
    const J = plan.bones.jaw, t = new THREE.Mesh(tongueShape(), paint(new THREE.MeshPhongMaterial({ color: 0xc9606c, shininess: 50, specular: 0x4a3a3a, side: THREE.DoubleSide }), { key: 'tongue' })); t.position.set(0, plan.mouth.back - J[2] - .002 * plan.q, 0); t.receiveShadow = true; this.tongue = t; this.bone.jaw.add(t);
  }
  /* A long bushy tail, for wolves. */
  longTail(look) {
    const m = new THREE.Mesh(shapeOnce('wolftail', () => { const k = new Kit(4); k.pole([0, .01, .02], [0, -.07, -.13], .024, .034, 0x5c5952, 8); k.pole([0, -.07, -.13], [0, -.2, -.2], .034, .03, 0x4c4943, 8); k.pole([0, -.2, -.2], [0, -.32, -.225], .03, .008, 0x33302c, 8); return k.shape(); }), plainMat({ round: 1 })); m.castShadow = true; this.bone.tail.add(m);
    const ids = this.dress.tailHair || (this.dress.tailHair = (() => { const id = modelDog(DOG.wolf).ids.tail, T = DOG.wolf.bones.tail, P = [[0, .01, .02], [0, -.07, -.13], [0, -.2, -.2], [0, -.32, -.225]], skin = sculpt([0, 1, 2].map(i => ({ a: P[i].map((v, j) => v + T[j + 1]), b: P[i + 1].map((v, j) => v + T[j + 1]), r: [[.026, .036], [.036, .032], [.032, .010]][i], bone: 'tail', part: 6 })), { cell: .015, soft: .02, bones: modelDog(DOG.wolf).ids, joints: DOG.wolf.bones }); const h = growHair(skin, (p, x, y, z, n) => ({ many: 5, len: .058, wide: .0098, lift: .32, comb: y > T[2] - .08 ? [n.x * .3, -.5, -1] : [n.x * .3, -1, -.35], messy: .16, shine: .5 }), 3), tone = new Float32Array(h.n * 3), more = new Float32Array(h.n * 4), c = new THREE.Color(), dark = linear(0x37332f), base = linear(0x7d7a73); h.list.forEach((q, i) => { c.copy(base).lerp(dark, clamp((q.y < T[2] - .24 ? 1 : .15) + .5 * cloudy(q.x * 30, q.y * 30, q.z * 30))); tone.set([c.r, c.g, c.b], i * 3); more.set([0, 0, 0, .5], i * 4); }); return { h, tone: new THREE.InstancedBufferAttribute(tone, 3), more: new THREE.InstancedBufferAttribute(more, 4), id }; })());
    this.brush = hairMesh(hairGeo(ids.h, ids.tone, ids.more), { ...this.tone, uWide: { value: 1 } }, this.skin); this.root.add(this.brush);
  }
  /* The red bandana: a rolled band around his neck, a knot at the back and a cloth hanging over his chest. */
  tie(on = true) {
    if (!this.bandana && on) {
      const M = this.plan.mark, k = this.size, a = new V3(...M.neckA), dir = new V3(...M.neckB).sub(a).normalize(), side = new V3(1, 0, 0), back = dir.clone().cross(side), p = [], uv = [], idx = [], len = new V3(...M.neckB).distanceTo(a);
      const sheet = (nu, nv, f) => { const s = p.length / 3; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const [q, u, v] = f(i / nu, j / nv); p.push(q.x, q.y, q.z); uv.push(u, v); if (i < nu && j < nv) { const A = s + i * (nv + 1) + j, B = A + nv + 1; idx.push(A, B, A + 1, A + 1, B, B + 1); } } };
      const hull = modelDog(this.plan).hull, h = .004, out = t => new V3().addScaledVector(side, Math.cos(t)).addScaledVector(back, Math.sin(t));
      // the band lies on his neck: go out from the middle of the neck until there is just room for the flat hair under it
      const line = t => { const o = out(t), c = a.clone().addScaledVector(dir, .36 * len + .004 * k * Math.sin(t * 3)), q = new V3(); let r = .02 * k; for (; r < .2 * k; r += .0015 * k) { q.copy(c).addScaledVector(o, r); if (hull(q.x, q.y, q.z) > .0105 * k) break; } return q; };
      // the cloth hangs straight down, and rests on his chest where the chest sticks out
      const drape = (q, gap) => { for (let i = 0; i < 7; i++) { const d = hull(q.x, q.y, q.z); if (d > gap) break; const g = new V3(hull(q.x + h, q.y, q.z) - hull(q.x - h, q.y, q.z), hull(q.x, q.y + h, q.z) - hull(q.x, q.y - h, q.z), hull(q.x, q.y, q.z + h) - hull(q.x, q.y, q.z - h)); if (g.lengthSq() < 1e-12) break; q.addScaledVector(g.normalize(), (gap - d) * .9); } return q; };
      sheet(72, 12, (u, v) => { const t = u * TAU, w = v * TAU, tw = t * 6 + Math.sin(t * 3) * 1.2; return [line(t).addScaledVector(out(t), (.0062 * Math.cos(w) + .0020 * Math.sin(w * 2 + tw) + .0011 * Math.sin(w * 5 - tw * 1.7)) * k).addScaledVector(dir, (.0140 * Math.sin(w) + .0018 * Math.sin(tw)) * k), u * 7, v * .7 + u * 1.5]; });
      sheet(36, 26, (u, v) => { const s = u * 2 - 1, t = -Math.PI / 2 + s * 1.12, L = (.150 * (1 - Math.pow(Math.abs(s), 1.25)) + .012) * k, q = line(t); q.y -= L * v; q.z += .004 * k * v; q.x *= 1 - .16 * v; const fold = (Math.sin(s * 7 + 1 + v * 1.5) * .6 + Math.sin(s * 15 + v * 4) * .4) * .0062 * k * smooth(0, .35, v); drape(q, (.0120 + .010 * v) * k + Math.max(0, fold)); q.z += Math.min(0, fold) * .5; return [q, u * 3.2, v * (1 - Math.abs(s)) * 2.6 + Math.abs(s) * .4]; });
      const K = line(Math.PI / 2).addScaledVector(back, .008 * k); sheet(10, 8, (u, v) => { const t = u * Math.PI, w = v * TAU; return [K.clone().add(new V3(Math.cos(t) * .015 * k, Math.sin(t) * Math.sin(w) * .011 * k, Math.sin(t) * Math.cos(w) * .011 * k)), u * .8, v]; });
      for (const s of [1, -1]) sheet(8, 4, (u, v) => { const w = (v - .5) * lerp(.010, .028, u) * k; return [K.clone().add(new V3(s * (.010 + .034 * u) * k + w * .3, (.002 - .030 * u * u + Math.sin(u * 5) * .003) * k + w * .6, (-.010 - .030 * u) * k + w * .5)), u * 1.2, v * .8]; });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
      this.bandana = stickTo(g, modelDog(this.plan).skin, clothMat(), this.skin); this.root.add(this.bandana);
    }
    if (this.bandana) this.bandana.visible = on; this.tone.uBand.value = on && this.bandana ? 1 : 0; return this;
  }
  /* The same red cloth, tied around his hurt front paw. */
  bandage(on = true) {
    if (!this.cloth && on) {
      const N = this.plan.bones.fLL, p = [], uv = [], idx = [], at = t => new V3(.0685, lerp(.212, .092, t), lerp(.1575, .1745, t)), sheet = (nu, nv, f) => { const s = p.length / 3; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const [q, u, v] = f(i / nu, j / nv); p.push(q.x, q.y, q.z); uv.push(u, v); if (i < nu && j < nv) { const A = s + i * (nv + 1) + j, B = A + nv + 1; idx.push(A, B, A + 1, A + 1, B, B + 1); } } };
      sheet(60, 6, (u, v) => { const t = u * TAU * 5, h = clamp(u * .84 + v * .16), c = at(h), r = lerp(.0335, .0290, h) + .0035 * Math.sin(v * Math.PI) + .0010 * Math.sin(t * 3); return [c.add(new V3(Math.cos(t) * r, 0, Math.sin(t) * r)), u * 9, v]; });
      for (const s of [1, -1]) sheet(6, 3, (u, v) => [new V3(.100 + .03 * u, .165 - .045 * u + s * .012 * u, .164 + s * .02 * u).add(new V3(0, (v - .5) * .022 * (.5 + u), 0)), u, v]);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
      const m = this.cloth = new THREE.Mesh(g, clothMat()); m.position.set(-N[1], -N[2], -N[3]); m.castShadow = m.receiveShadow = true; this.bone.fLL.add(m);
    }
    if (this.cloth) this.cloth.visible = on; return this;
  }
  /* A warm wrap made of hide with the fleece turned in, tied under his belly. */
  dressUp(on = true) {
    if (!this.wrap && on) {
      const B = this.plan.bones, ids = modelDog(this.plan).ids, zs = [], n = 34, pos = [], col = [], si = [], sw = [], idx = [], hide = linear(0x6a4b36), strap = linear(0x33241a), c = new THREE.Color(), prof = [[-.295, .466], [-.25, .466], [-.16, .472], [-.06, .474], [.04, .470], [.12, .476], [.175, .487], [.198, .495]], hull = modelDog(this.plan).hull;
      for (let i = 0; i <= 22; i++) zs.push(lerp(prof[0][0], prof[7][0], i / 22)); const at = (z, k) => { let i = 0; while (i < 6 && z > prof[i + 1][0]) i++; return lerp(prof[i][k], prof[i + 1][k], smooth(prof[i][0], prof[i + 1][0], z)); };
      // how far out from the middle of his body the hide lies: just over the flat fur, without dipping into every hollow
      const out = (z, a, gap) => { const s = Math.sin(a), c = Math.cos(a), y = at(z, 1); let r = .04; while (r < .2 && hull(s * r, y + c * r, z) < gap) r += .002; return r; };
      const weigh = z => { const P = B.pelvis[3], S_ = B.spine[3], C = B.chest[3]; if (z <= P) return [ids.pelvis, 1, ids.spine, 0]; if (z < S_) { const t = (z - P) / (S_ - P); return [ids.pelvis, 1 - t, ids.spine, t]; } if (z < C) { const t = (z - S_) / (C - S_); return [ids.spine, 1 - t, ids.chest, t]; } return [ids.chest, 1, ids.spine, 0]; };
      const add = (x, y, z, k) => { pos.push(x, y, z); col.push(c.r * k, c.g * k, c.b * k); const w = weigh(z); si.push(w[0], w[2], 0, 0); sw.push(w[1], w[3], 0, 0); return pos.length / 3 - 1; }, span = 1.86, skin = { rim: [] }, cut = (z, a) => z - .085 * Math.max(0, Math.cos(a)) * smooth(-.02, .198, z);
      const snug = zs.map(z => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(-span, span, i / n); return out(cut(z, a), a, .0150); })); let wide = snug; for (let k = 0; k < 6; k++) wide = wide.map((row, j) => row.map((r, i) => Math.max(snug[j][i], (r * 2 + wide[Math.max(0, j - 1)][i] + wide[Math.min(zs.length - 1, j + 1)][i] + row[Math.max(0, i - 1)] + row[Math.min(n, i + 1)]) / 6)));
      zs.forEach((z0, j) => { for (let i = 0; i <= n; i++) { const a = lerp(-span, span, i / n), z = cut(z0, a), rim = Math.min(j, zs.length - 1 - j, i, n - i), r = wide[j][i] + noise(a * 2.4, z * 19) * .004 + (rim === 0 ? -.005 : 0) + .002 * Math.sin(z * 60 + a * 2) * smooth(1, 3, rim); c.copy(hide); const v = add(Math.sin(a) * r, at(z, 1) + Math.cos(a) * r, z, .74 + .5 * cloudy(a * 5 + 4, z * 34, 2) - (rim === 1 ? .18 : 0)); if (rim === 0) skin.rim.push([v, j === 0 ? -1 : j === zs.length - 1 ? 1 : 0]); } });
      for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
      c.copy(strap); for (const z of [.055, -.105]) { let last = -1; for (let i = 0; i <= 16; i++) { const a = lerp(span - .12, TAU - span + .12, i / 16), r = Math.max(out(z - .012, a, .010), out(z + .012, a, .010)), y = at(z, 1), p = add(Math.sin(a) * r, y + Math.cos(a) * r, z - .012, 1); add(Math.sin(a) * r, y + Math.cos(a) * r, z + .012, 1); if (last >= 0) idx.push(last, p, last + 1, last + 1, p, p + 1); last = p; } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); g.setIndex(idx); g.computeVertexNormals();
      const m = this.wrap = new THREE.SkinnedMesh(g, plainMat({ twoSided: 1, round: 1, snow: .35 })); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.bind(this.skin.skeleton, this.skin.bindMatrix); this.root.add(m);
      // the fleece that shows along the edge
      const list = [], N = g.attributes.normal, r = makeRandom(8), V = new V3(), C = new V3(); for (const [v, end] of skin.rim) for (let k = 0; k < 18; k++) { const z = pos[v * 3 + 2] + (r() - .5) * (end ? .008 : .026), a = Math.atan2(pos[v * 3], pos[v * 3 + 1] - at(z, 1)) + (r() - .5) * (end ? .13 : .06), R = Math.hypot(pos[v * 3], pos[v * 3 + 1] - at(z, 1)); V.fromBufferAttribute(N, v).multiplyScalar(-1); if (V.x * Math.sin(a) + V.y * Math.cos(a) < 0) V.multiplyScalar(-1); C.set((r() - .5) * 1.2, (r() - .5) * 1.2, end).addScaledVector(V, -.2); if (Math.abs(a) > 1.7) C.y -= 1; const w = weigh(z); list.push({ x: Math.sin(a) * R, y: at(z, 1) + Math.cos(a) * R, z, n: V.clone(), c: C.clone().normalize(), w, len: .008 + r() * .010, wide: .0044, lift: .8, rnd: r() }); }
      const L = list.length, H = { n: L, root: new Float32Array(L * 3), up: new Float32Array(L * 3), comb: new Float32Array(L * 3), hair: new Float32Array(L * 4), si: new Uint16Array(L * 4), sw: new Float32Array(L * 4) }, tn = new Float32Array(L * 3), mo = new Float32Array(L * 4);
      list.forEach((q, i) => { H.root.set([q.x, q.y, q.z], i * 3); H.up.set(q.n.toArray(), i * 3); H.comb.set(q.c.toArray(), i * 3); H.hair.set([q.len, q.wide, q.lift, q.rnd], i * 4); H.si.set([q.w[0], q.w[2], 0, 0], i * 4); H.sw.set([q.w[1], q.w[3], 0, 0], i * 4); const s = .8 + q.rnd * .3; tn.set([.66 * s, .58 * s, .45 * s], i * 3); mo.set([0, 0, 0, .2], i * 4); }); for (const [k, s] of [['root', 3], ['up', 3], ['comb', 3], ['hair', 4], ['si', 4], ['sw', 4]]) H[k] = new THREE.InstancedBufferAttribute(H[k], s);
      m.add(this.fleece = hairMesh(hairGeo(H, new THREE.InstancedBufferAttribute(tn, 3), new THREE.InstancedBufferAttribute(mo, 4)), hairTone({ uStrands: { value: woolPicture() }, uKinds: { value: 4 }, uDroop: { value: .06 }, uRootDark: { value: .45 }, uCurl: { value: 1 } }), this.skin));
    }
    if (this.wrap) this.wrap.visible = on; this.tone.uCoat.value = on && this.wrap ? 1 : 0; return this;
  }
  /* Two canvas bags over his back, so he can carry his share. */
  packUp(on = true) {
    if (!this.bags && on) {
      const N = this.plan.bones.chest, k = new Kit(81), olive = 0x6a6d4c, strap = 0x43352a, tan = 0x9a8258, soft = c => Math.sign(c) * Math.pow(Math.abs(c), .55), cy = .462, hull = modelDog(this.plan).hull;
      const out = (z, a, gap) => { const s = Math.sin(a), c = Math.cos(a); let r = .04; while (r < .2 && hull(s * r, cy + c * r, z) < gap) r += .002; return r; }, X = out(.020, 1.5, .016) + .036;
      const band = (z, a0, a1, w, color) => k.sheet(28, 1, (u, v) => { const a = lerp(a0, a1, u), r = out(z, a, .013); return [Math.sin(a) * r, cy + Math.cos(a) * r, z + (v - .5) * w]; }, color, { kind: 'canvas', vary: 0, size: [2, .2] });
      const bag = (x, y, z, w, h, l, color) => k.sheet(18, 11, (u, v) => { const a = u * TAU, b = (v - .5) * Math.PI, c = soft(Math.cos(b)); return [x + c * soft(Math.cos(a)) * w / 2 * (1 - .18 * v), y + soft(Math.sin(b)) * h / 2, z + c * soft(Math.sin(a)) * l / 2]; }, color, { kind: 'canvas', vary: 0, size: [2, 1], tint: (u, v) => .74 + .30 * v + .10 * noise(u * 9, v * 5) });
      k.sheet(20, 6, (u, v) => { const a = lerp(-1.5, 1.5, u), z = lerp(-.088, .118 - .045 * Math.max(0, Math.cos(a)), v), r = out(z, a, .021) + .003 * Math.sin(v * Math.PI); return [Math.sin(a) * r, cy + Math.cos(a) * r, z]; }, 0x7a4130, { kind: 'canvas', vary: 0, size: [2, 1], tint: (u, v) => (Math.abs(v - .5) > .36 ? 1.5 : .95) });
      band(.080, -Math.PI, Math.PI, .024, strap); band(-.045, -Math.PI, Math.PI, .024, strap);
      for (const s of [1, -1]) { bag(s * X, .432, .020, .078, .165, .215, olive); k.sheet(8, 8, (u, v) => { const t = v * 1.0, z = .020 + (u - .5) * .222; return t < .45 ? [s * lerp(X - .039, X + .033, t / .45), .520 + .006 * Math.sin(u * Math.PI) - .006 * t, z] : [s * (X + .039 + .005 * Math.sin(u * 9)), lerp(.516, .425, (t - .45) / .55) - .012 * Math.sin(u * Math.PI), z]; }, tan, { kind: 'canvas', vary: 0, size: [1, 1], tint: (u, v) => .82 + .25 * noise(u * 4, v * 4 + s) }); k.box(.010, .115, .020, strap, s * (X + .046), .440, .055, 0, 0, 0, { kind: 'canvas' }); k.box(.010, .115, .020, strap, s * (X + .046), .440, -.020, 0, 0, 0, { kind: 'canvas' }); k.box(.012, .018, .026, 0x8d8a84, s * (X + .050), .432, .055, 0, 0, 0, { kind: 'steel', worn: .2 }); k.box(.012, .018, .026, 0x8d8a84, s * (X + .050), .432, -.020, 0, 0, 0, { kind: 'steel', worn: .2 }); }
      const m = this.bags = new THREE.Mesh(k.shape(), plainMat({ twoSided: 1, snow: .2 })); m.position.set(-N[1], -N[2], -N[3]); m.castShadow = m.receiveShadow = true; this.bone.chest.add(m);
    }
    if (this.bags) this.bags.visible = on; return this;
  }
  update(dt) {
    super.update(dt);
    this.blinkAt -= dt; if (this.blinkAt < -.13) this.blinkAt = rand(1.4, 5); const g = this.glance; g.t -= dt; if (g.t < 0) { g.t = rand(.5, 2.6); g.tx = rand(-.16, .16); g.ty = rand(-.08, .08); } g.x += (g.tx - g.x) * ease(22, dt); g.y += (g.ty - g.y) * ease(22, dt);
    const happy = clamp(this.mouth) * .18, shut = Math.max(this.blinkAt < 0 ? Math.sin(clamp(-this.blinkAt / .13) * Math.PI) : 0, smooth(.4, .8, this.pose.sleep), this.shutEyes || 0, happy + clamp(this.pose.cower) * .15);
    const lx = clamp(this.lookYaw * .18, -.22, .22) + g.x, ly = clamp(this.lookPitch * .16, -.15, .15) + g.y; for (const e of this.eyes) e.set(shut, lx, ly); this.lidsTo(shut);
    const open = clamp(this.mouth * 1.3), k = this.plan.q, pant = this.mouth > .3 ? Math.sin(this.t * 14) * .07 : 0; const O = this.plan.mouth, J = this.plan.bones.jaw; this.tongue.visible = open > .1; this.tongue.scale.set(k * .86, k * (.50 + .5 * open + pant), k * (.80 + .20 * open + pant)); this.tongue.position.z = O.tip - J[3] - .0530 * k - .017 * k * (1 - open); this.tongue.rotation.x = Math.atan2(O.back - O.top, .026 * k) * .8;
    this.flow.set(-this.turning * .1, -clamp(this.airSpeed * .06, -.4, .4), -clamp(this.speed * .075 / Math.sqrt(this.size), 0, .75)); this.tone.uFlow.value.lerp(this.flow, ease(6, dt));
    // far away fewer, wider tufts are enough
    const c = G.camera.position, d = Math.hypot(c.x - this.x, c.y - this.y, c.z - this.z) * Math.tan(G.camera.fov * Math.PI / 360) / .53, share = clamp(5.4 / Math.max(d, .1), .05, 1); if (Math.abs(share - this.share) > .08 * this.share) { this.furry(share); if (this.brush) thinHair(this.brush, share * G.detail.fur); }
  }
  drop() { this.root.removeFromParent(); this.skin.skeleton.dispose(); this.skin.material.dispose(); this.skin.customDepthMaterial.dispose(); dropHair(this.fur); if (this.brush) dropHair(this.brush); if (this.fleece) dropHair(this.fleece); for (const m of [this.bandana, this.cloth, this.wrap, this.bags]) if (m) m.geometry.dispose(); }
}
/* Red cotton with a small white print. */
const clothMat = () => shapeOnce('clothmat', () => paint(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), {
  key: 'cloth', vHead: 'varying vec2 vWeave;', vPlace: 'vWeave = uv;', fHead: 'varying vec2 vWeave;',
  fColor: `{ vec2 w = vWeave*1.55; vec3 c = mix(vec3(.235,.010,.014), vec3(.33,.018,.021), softNoise(w*2.)); vec2 g = fract(w*2.)-.5, h = fract(w*2.+.5)-.5; float r1 = length(g), r2 = length(h);
    float dot1 = max(1.-smoothstep(.075,.10,r1), (1.-smoothstep(.015,.035,abs(r1-.20)))*step(.3,fract(atan(g.y,g.x)*1.2732)));
    c = mix(c, vec3(.62,.56,.49), max(dot1, 1.-smoothstep(.045,.07,r2))*.8); vec2 t = w*140.; float px = clamp(1.2-length(fwidth(t)), 0., 1.); c *= 1. + (sin(t.x)*sin(t.y)*.16)*px; diffuseColor.rgb = c; }`,
}), true);
