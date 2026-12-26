'use strict';
/* The sheep: a thick curly fleece over a real body, with a bare face and bare legs. They share a few looks, and each has its own bones. */

const SHEEP = {
  q: 1,
  bones: {
    pelvis: [null, 0, .62, -.31], spine: ['pelvis', 0, .635, -.07], chest: ['spine', 0, .62, .17], neck: ['chest', 0, .68, .33], head: ['neck', 0, .87, .475], jaw: ['head', 0, .83, .52],
    ...both('ear', ['head', .06, .905, .455]), tail: ['pelvis', 0, .65, -.45],
    ...both('fU', ['chest', .105, .50, .23]), ...both('fL', ['*fU', .108, .33, .215]), ...both('fP', ['*fL', .108, .12, .235]),
    ...both('hU', ['pelvis', .105, .52, -.30]), ...both('hL', ['*hU', .108, .35, -.235]), ...both('hP', ['*hL', .108, .185, -.35]),
  },
  toes: { f: .265, h: -.305 }, legScale: 1.02, rest: { lie: { ...POSES.lie, spread: .01, hock: 1.32 } },      // a lying sheep keeps its legs tucked under the wool
  // parts: 1 body, 2 neck, 3 tops of the legs, 4 woolly head, 6 face, 7 bare legs, 8 hooves
  wool: [
    { a: [0, .600, -.325], b: [0, .618, -.12], r: [.186, .208], bone: 'pelvis', part: 1 }, { a: [0, .604, -.12], b: [0, .600, .09], r: [.212, .208], bone: 'spine', part: 1 }, { a: [0, .530, -.16], b: [0, .528, .08], r: [.172, .170], bone: 'spine', part: 1 },
    { a: [0, .604, .10], b: [0, .620, .225], r: [.202, .172], bone: 'chest', part: 1 }, { a: [0, .530, .215], r: .142, bone: 'chest', part: 1 },
    { a: [0, .655, .25], b: [0, .820, .388], r: [.150, .100], bone: 'neck', part: 2 }, { a: [0, .640, -.485], b: [0, .535, -.512], r: [.042, .030], bone: 'tail', part: 1 },
    { a: [.092, .535, -.300], b: [.106, .405, -.262], r: [.112, .064], bone: 'hU', part: 3, both: true }, { a: [.095, .515, .215], b: [.106, .388, .213], r: [.088, .052], bone: 'fU', part: 3, both: true },
    { a: [0, .935, .425], b: [0, .943, .472], r: [.064, .040], bone: 'head', part: 4 }, { a: [.040, .868, .400], r: .058, bone: 'head', part: 4, both: true },
  ],
  face: [
    { a: [0, .892, .452], b: [0, .886, .520], r: [.067, .058], bone: 'head', part: 6 }, { a: [0, .880, .535], b: [0, .826, .648], r: [.0455, .0335], bone: 'head', part: 6 }, { a: [0, .815, .648], b: [0, .811, .664], r: [.0325, .0270], bone: 'head', part: 6 },
    { a: [.0130, .817, .6700], r: .0150, bone: 'head', part: 6, both: true, k: .012 }, { a: [.0115, .7985, .6610], r: .0165, bone: 'head', part: 6, both: true, k: .010 }, { a: [.0330, .856, .520], b: [.0210, .823, .606], r: [.0400, .0265], bone: 'head', part: 6, both: true, k: .02 },
    { a: [.0510, .9130, .5080], b: [.0440, .9080, .5300], r: [.0190, .0150], bone: 'head', part: 6, both: true, k: .018 }, { a: [.0150, .8200, .6880], b: [.0260, .8290, .6720], r: [.0036, .0022], bone: 'head', both: true, cut: true, k: .004 },
  ],
  jaw: [{ a: [0, .822, .540], b: [0, .7860, .636], r: [.0350, .0205], bone: 'jaw', part: 6 }, { a: [0, .7830, .6470], r: .0175, bone: 'jaw', part: 6, k: .012 }],
  legs: [
    { a: [.106, .420, .216], b: [.107, .325, .2165], r: [.0420, .0355], bone: 'fL', part: 7, both: true, k: .02 }, { a: [.108, .300, .2190], b: [.108, .140, .2320], r: [.0275, .0235], bone: 'fL', part: 7, both: true, k: .018 }, { a: [.108, .118, .2350], b: [.108, .062, .2460], r: [.0290, .0240], bone: 'fP', part: 7, both: true, k: .012 },
    { a: [.106, .420, -.262], b: [.108, .222, -.3400], r: [.0500, .0310], bone: 'hL', part: 7, both: true, k: .02 }, { a: [.108, .222, -.3640], r: .0190, bone: 'hL', part: 7, both: true, k: .018 }, { a: [.108, .185, -.3500], b: [.109, .085, -.3290], r: [.0275, .0240], bone: 'hP', part: 7, both: true, k: .018 }, { a: [.109, .088, -.3280], b: [.109, .060, -.3190], r: [.0285, .0240], bone: 'hP', part: 7, both: true, k: .012 },
    ...[[.0965, 0], [.1195, 1]].flatMap(([x]) => [{ a: [x, .0400, .2480], b: [x, .0170, .2720], r: [.0170, .0135], bone: 'fP', part: 8, both: true, k: .003 }, { a: [x + .001, .0400, -.3150], b: [x + .001, .0170, -.2920], r: [.0170, .0135], bone: 'hP', part: 8, both: true, k: .003 }]),
  ],
  ear: { root: [.0560, .9060, .4400], line: [[-.006, 0, 0, .0140], [.018, .006, .001, .0230], [.045, .006, .004, .0290], [.072, -.001, .008, .0270], [.095, -.012, .012, .0200], [.110, -.021, .015, .0110], [.117, -.026, .016, .0020]], wide: [[.05, .95, -.42], [.20, .92, -.36]], cup: .55, thick: .0050 },
  eye: { at: [.0560, .8860, .5190], r: .0172, yaw: 1.02, pitch: .03 },
};
/* wool and face colors, how white the nose is, and how much wool grows on the head */
const SHEEP_LOOKS = { dark: { wool: 0xe6dac0, face: 0x2a2523, nose: 0x141110, crown: .35 }, pale: { wool: 0xece2cc, face: 0xd8cab0, nose: 0x8a6a60, crown: 1 }, black: { wool: 0x4b3f37, face: 0x211c1a, nose: 0x100e0d, crown: 1 } };

/* Four tufts side by side: three of crinkled wool, one of short straight hair. Red = how light, alpha = where there is hair. */
const woolPicture = () => shapeOnce('wool', () => {
  const W = 96, H = 160, kinds = 4, data = new Uint8Array(W * kinds * H * 4), r = makeRandom(77);
  for (let k = 0; k < kinds; k++) {
    const locks = [], fine = k === 3; for (let i = 0; i < (fine ? 15 : 7); i++) { const f = (i + .25 + r() * .5) / 7, x = fine ? .1 + .8 * (i + r()) / 15 : .30 + .40 * f; locks.push({ x, to: fine ? lerp(x, .5, .1) + (r() - .5) * .16 : .14 + .72 * f + (r() - .5) * .06, len: fine ? .64 + r() * .36 : .97 - 1.15 * Math.pow(f - .5, 2) * 1.4 - r() * .10, w: fine ? .020 + r() * .014 : .086 + r() * .026, turn: r() * TAU, waves: 3.6 + r() * 1.6, amp: fine ? .004 : .024 + r() * .014, light: .42 + r() * .46 }); }
    if (!fine) for (let i = locks.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [locks[i], locks[j]] = [locks[j], locks[i]]; }
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const t = j / (H - 1), x = (i + .5) / W; let a = smooth(.22, .05, t) * smooth(.04, .14, x) * smooth(.96, .86, x), l = .30;
      for (const s of locks) { const u = t / s.len; if (u >= 1) continue; const b = u * s.waves * TAU + s.turn, at = lerp(s.x, s.to, u) + Math.sin(b) * s.amp * (.35 + .65 * u), w = s.w * Math.pow(1 - Math.pow(u, fine ? 1.4 : 9), .5) * (fine ? 1 : (.62 + .38 * u) * (.88 + .12 * Math.cos(b * 2))) + .002, d = (x - at) / w; if (Math.abs(d) > 1.2) continue; const c = smooth(1.08, .86, Math.abs(d)), round = Math.sqrt(Math.max(0, 1 - d * d)); l = lerp(l, s.light * (.42 + .62 * round) * (fine ? 1.1 : .78 + .30 * Math.cos(b + d * 1.4)) + (fine ? 0 : .10 * Math.sin(d * 11 + b)), c); a = Math.max(a, c); }
      const q = (j * W * kinds + k * W + i) * 4; data[q] = data[q + 1] = data[q + 2] = clamp(l) * 255; data[q + 3] = clamp(a) * 255;
    }
  }
  const t = new THREE.DataTexture(data, W * kinds, H); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
});

/* Model a sheep once: skin and the roots of every lock of wool. Colors come later. */
function modelSheep() {
  if (SHEEP.made) return SHEEP.made; const ids = {}; Object.keys(SHEEP.bones).forEach((n, i) => ids[n] = i); const E = SHEEP.eye, socket = { a: [E.at[0] + Math.sin(E.yaw) * E.r * .5, E.at[1], E.at[2] + Math.cos(E.yaw) * E.r * .5], r: E.r * 1.14, cut: true, both: true, k: E.r * .5 };
  const clay = (blobs, cell, soft, bumps) => sculpt(blobs, { cell, soft, bones: ids, joints: SHEEP.bones, blend: Math.max(cell * 1.4, .014), bumps }), lumps = (x, y, z) => .016 * (cloudy(x * 17 + 4, y * 17, z * 17) - .5) + .012 * (cloudy(x * 38, y * 38 + 3, z * 38) - .5);
  const wool = clay(SHEEP.wool, .030, .065, lumps), face = clay([...SHEEP.face, socket], .0088, .03), jaw = clay(SHEEP.jaw, .0095, .02), legs = clay(SHEEP.legs, .0100, .02), skin = gather([wool, face, jaw, legs, ...earSkin(SHEEP, ids)]);
  const noseAt = [0, .815, .682], rule = (p, x, y, z, n) => {
    if (p === 1 || p === 2 || p === 3) { const under = smooth(-.35, -.85, n.y), top = smooth(.5, .95, n.y), small = p === 3 ? .72 : p === 2 ? .88 : 1; return { many: .74 / small / small, len: .031 * small * lerp(1, .72, under), wide: .0128 * small, lift: lerp(1.05, .9, top), comb: [n.x * .25, -1, -.25 + n.z * .3], messy: .42, swirl: 1.1, swirlSize: 17, shine: .10, pick: [0, .749] }; }
    if (p === 4) return z > .475 && y < .915 ? null : { many: 1.25, len: .020, wide: .0102, lift: 1.0, comb: [n.x * .3, -.35, .75], messy: .5, swirl: .9, swirlSize: 30, shine: .10, pick: [0, .749] };
    if (p === 6) { const e = Math.hypot(Math.abs(x) - E.at[0], y - E.at[1], z - E.at[2]) / E.r; if (e < 1.22 || Math.hypot(x * .8, (y - noseAt[1]) * 1.3, z - noseAt[2]) < .021) return null; return { many: lerp(11, 6.5, smooth(.60, .50, z)), len: .0062 + .0034 * smooth(.58, .48, z), wide: .0022, lift: .30, comb: [x * .6, y - noseAt[1] + .02, z - noseAt[2] - .02], messy: .18, swirl: .16, swirlSize: 60, shine: .3, pick: [.76, .999], late: .45 }; }
    if (p === 7) return { many: 1.9, len: .0085, wide: .0046, lift: .34, comb: [n.x * .1, -1, -.1], messy: .16, swirl: .14, swirlSize: 40, shine: .25, pick: [.76, .999], late: .45 };
    if (p === 5 || p === 15) return { many: 4, len: p === 5 ? .0085 : .0100, wide: .0036, lift: .34, messy: .22, shine: .2, pick: [.76, .999], late: .45 };
    return null;
  };
  const F = [wool.field, face.field, jaw.field, legs.field], buried = (x, y, z) => { let k = 0; for (const g of F) { const d = g(x, y, z); if (d < -.004 && ++k) return true; } return false; };
  return SHEEP.made = { ids, skin, lumps, roots: growHair(skin, rule, 12, buried) };
}
/* Paint one spot of a sheep. */
function sheepTone(c, p, x, y, z, ny, out) {
  const dirt = cloudy(x * 9 + 3, y * 9, z * 9), ax = Math.abs(x);
  if (p <= 4) { out.set(c.wool).multiplyScalar(.66 * (.82 + .30 * cloudy(x * 26, y * 26 + 7, z * 26)) * lerp(.62, 1, smooth(.34, .60, y))); out.lerp(tmpC.set(0x6e5c44).multiplyScalar(.8), .42 * smooth(.40, .72, dirt) * smooth(.75, .42, y) + .16 * smooth(.6, .8, dirt)); return; }
  out.set(c.face).multiplyScalar(.82 + .3 * dirt);
  if (p === 6) {
    const E = SHEEP.eye, e = Math.hypot(ax - E.at[0], y - E.at[1], z - E.at[2]) / E.r; out.multiplyScalar(lerp(.25, 1, smooth(1.1, 1.7, e))); const wet = Math.hypot(x * .8, (y - .815) * 1.2, z - .686); out.lerp(tmpC.set(c.nose), smooth(.026, .015, wet)); if (Math.abs(ax - .0185) < .0085 && Math.abs(y - (.8235 + (ax - .0185) * .7)) < .0040 && z > .666) out.multiplyScalar(.10);
    const mouth = .7985 - .010 + smooth(.655, .585, z) * .010; if (Math.abs(y - mouth) < .0032 && z > .585) out.multiplyScalar(.22); if (ax < .0018 && z > .672 && y < .812 && y > .790) out.multiplyScalar(.3);
  } else if (p === 7) out.lerp(tmpC.set(0x5a4a38).multiplyScalar(.7), .5 * smooth(.20, .05, y)); else if (p === 8) out.set(0x221c18).multiplyScalar(.8 + .5 * dirt); else if (p === 15) out.lerp(tmpC.set(0xa87a6a), .45);
}
function dressSheep(look) {
  SHEEP.looks = SHEEP.looks || {}; if (SHEEP.looks[look]) return SHEEP.looks[look]; const { skin, roots } = modelSheep(), c = SHEEP_LOOKS[look], col = new THREE.Color(), n = skin.count, sc = new Float32Array(n * 3), tone = new Float32Array(roots.n * 3), more = new Float32Array(roots.n * 4), hair = roots.hair.array.slice();
  for (let v = 0; v < n; v++) { const p = skin.part[v]; sheepTone(c, p, skin.position[v * 3], skin.position[v * 3 + 1], skin.position[v * 3 + 2], skin.normal[v * 3 + 1], col); if (p <= 4) col.multiplyScalar(.52); sc.set([col.r, col.g, col.b], v * 3); }
  roots.list.forEach((h, i) => { sheepTone(c, h.part, h.x, h.y, h.z, h.n.y, col); tone.set([col.r, col.g, col.b], i * 3); more.set([0, h.part === 2 ? 1 - smooth(.012, .030, Math.abs((h.y - .742) * .743 + (h.z - .318) * .669)) : 0, 0, h.shine], i * 4); if (h.part === 4 && c.crown < 1) hair[i * 4] *= c.crown; });
  return SHEEP.looks[look] = { skin: skinGeo(skin, sc), roots: { ...roots, hair: new THREE.InstancedBufferAttribute(hair, 4) }, tone: new THREE.InstancedBufferAttribute(tone, 3), more: new THREE.InstancedBufferAttribute(more, 4), lid: linear(c.face).multiplyScalar(.75) };
}
/* A leather strap with a buckle, and a hammered brass bell. */
const collarShape = () => shapeOnce('collar', () => {
  const k = new Kit(3), n = 40, R = .150, H = .015; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, at = (q, h, r) => [Math.sin(q) * r, h, Math.cos(q) * r]; for (const [h0, r0, h1, r1] of [[-H, R, H, R], [H, R, H, R - .005], [-H, R - .005, -H, R]]) k.face([at(a, h0, r0), at(b, h0, r0), at(b, h1, r1), at(a, h1, r1)], 0x6e2a20, { vary: .05 }); }
  for (const [x, y, w, h] of [[-.014, 0, .004, .034], [.014, 0, .004, .034], [0, .015, .030, .004], [0, -.015, .030, .004], [0, 0, .003, .030]]) k.box(w, h, .005, 0x9a8250, R * .62 + x * .8, y, R * .80 - x * .6, 0, .66, 0, { kind: 'metal', bare: 1 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, b = (i + 1) / 12 * TAU; k.pole([Math.cos(a) * .010, -.016 + Math.sin(a) * .010, R + .004], [Math.cos(b) * .010, -.016 + Math.sin(b) * .010, R + .004], .0018, .0018, 0x9a8250, 6, { kind: 'metal', open: 1, bare: 1, straight: 1 }); } return k.shape();
});
const bellShape = () => shapeOnce('bell', () => {
  const k = new Kit(5), rows = [[0, .014, .009], [-.006, .022, .015], [-.030, .026, .018], [-.058, .031, .022], [-.066, .034, .025], [-.068, .031, .022], [-.050, .024, .016]], n = 22, at = ([y, rx, rz], a) => [Math.cos(a) * rx * (1 + .12 * Math.abs(Math.sin(2 * a))), y, Math.sin(a) * rz * (1 + .12 * Math.abs(Math.sin(2 * a)))];
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU; k.face([at(rows[j], b), at(rows[j], a), at(rows[j + 1], a), at(rows[j + 1], b)], j > 4 ? 0x4a3818 : 0x8f7440, { kind: 'metal' }); }
  k.face(Array.from({ length: n }, (_, i) => at(rows[0], (n - i) / n * TAU)), 0x8f7440, { kind: 'metal' }); k.pole([0, -.030, 0], [0, -.070, 0], .003, .0055, 0x3a2c18, 8, { kind: 'metal', bare: 1 }); k.pole([0, .010, 0], [0, -.002, 0], .004, .004, 0x8f7440, 8, { kind: 'metal', bare: 1 }); return k.shape();
});
class Sheep extends Beast {
  constructor(look = 'dark', bell = false) {
    const d = dressSheep(look), tone = hairTone({ uKinds: { value: 4 }, uStrands: { value: woolPicture() }, uDroop: { value: .06 }, uRootDark: { value: .30 }, uCurl: { value: 1 } });
    super(SHEEP, d.skin, paint(new THREE.MeshLambertMaterial({ vertexColors: true }), { key: 'sheepskin', vHead: 'varying vec3 vRest;', vPlace: 'vRest = position;', fHead: 'varying vec3 vRest;', fColor: 'diffuseColor.rgb *= .80 + .40*softNoise(vRest.xy*170. + vRest.z*190.);' }));
    const fat = shapeOnce('sheepshade', () => { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = position + normalize(normal)*.022*smoothstep(.38, .48, position.y)*(1.-smoothstep(.40,.46,position.z));'); }; m.customProgramCacheKey = () => 'sheepshade'; return m; }); this.skin.customDepthMaterial = fat;
    this.look = look; this.tone = tone; this.fur = hairMesh(hairGeo(d.roots, d.tone, d.more), tone, this.skin); this.root.add(this.fur); this.share = 1; thinHair(this.fur, G.detail.fur); this.blinkAt = rand(1, 5); this.eyes = [];
    const E = SHEEP.eye, H = SHEEP.bones.head; for (const s of [1, -1]) { const e = new Eye({ r: E.r, iris: [0xb8873c, 0x6a4720], lid: d.lid, rim: new THREE.Color(.010, .008, .007), up: .58, low: .50, thick: .12, shape: [.90, .40, 1.55, .62], whites: 0x3a2c22 }); e.group.position.set(E.at[0] * s, E.at[1] - H[2], E.at[2] - H[3]); e.group.rotation.set(-E.pitch, E.yaw * s, 0, 'YXZ'); this.bone.head.add(e.group); this.eyes.push(e); }
    if (bell) { const m = new THREE.Mesh(collarShape(), plainMat({ twoSided: 1 })), b = new THREE.Mesh(bellShape(), plainMat({ twoSided: 1 })); m.position.set(0, .062, -.012); m.rotation.x = .74; tone.uBand.value = 1; m.castShadow = b.castShadow = m.receiveShadow = b.receiveShadow = true; b.position.set(0, -.026, .152); m.add(b); this.bone.neck.add(m); this.collar = m; this.bell = b; }
  }
  update(dt) {
    super.update(dt); this.blinkAt -= dt; if (this.blinkAt < -.16) this.blinkAt = rand(2, 7); const shut = this.blinkAt < 0 ? Math.sin(clamp(-this.blinkAt / .16) * Math.PI) : 0, c = G.camera, d = Math.hypot(c.position.x - this.x, c.position.y - this.y, c.position.z - this.z) * Math.tan(c.fov * Math.PI / 360) / .53, near = d < 14;
    for (const e of this.eyes) { e.group.visible = near; if (near) e.set(shut, 0, 0); } if (this.bell) this.bell.rotation.set(-.74 - this.bone.neck.rotation.x * .8, 0, Math.sin(this.t * 9) * .22 * clamp(this.speed));
    const share = clamp(3.4 / Math.max(d, .1), .035, 1); if (Math.abs(share - this.share) > .1 * this.share) { this.share = share; thinHair(this.fur, share * G.detail.fur); }
  }
  drop() { this.root.removeFromParent(); this.skin.skeleton.dispose(); this.skin.material.dispose(); dropHair(this.fur); }
}
