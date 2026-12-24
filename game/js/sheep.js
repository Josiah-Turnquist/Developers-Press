'use strict';
/* The sheep. All of them share a few skins, each has its own bones. */

const SHEEP = {
  bones: {
    pelvis: [null, 0, .62, -.31], spine: ['pelvis', 0, .635, -.07], chest: ['spine', 0, .62, .17], neck: ['chest', 0, .68, .33], head: ['neck', 0, .87, .475], jaw: ['head', 0, .83, .52],
    ...both('ear', ['head', .06, .905, .455]), tail: ['pelvis', 0, .65, -.45],
    ...both('fU', ['chest', .105, .50, .23]), ...both('fL', ['*fU', .108, .33, .215]), ...both('fP', ['*fL', .108, .12, .235]),
    ...both('hU', ['pelvis', .105, .52, -.30]), ...both('hL', ['*hU', .108, .35, -.235]), ...both('hP', ['*hL', .108, .185, -.35]),
  },
  toes: { f: .265, h: -.305 }, legScale: 1.02,
  wool: [
    { a: [0, .635, -.30], b: [0, .65, -.05], r: [.175, .195], bone: 'pelvis' }, { a: [0, .635, -.06], b: [0, .635, .14], r: [.20, .20], bone: 'spine' }, { a: [0, .625, .10], b: [0, .63, .24], r: [.195, .165], bone: 'chest' },
    { a: [0, .66, .26], b: [0, .82, .41], r: [.135, .092], bone: 'neck' }, { a: [0, .66, -.45], b: [0, .56, -.48], r: [.045, .035], bone: 'tail' },
    { a: [.09, .54, -.29], b: [.105, .40, -.25], r: [.105, .06], bone: 'hU', both: true }, { a: [.095, .53, .22], b: [.105, .39, .215], r: [.085, .052], bone: 'fU', both: true }, { a: [0, .935, .435], r: .062, bone: 'head' },
  ],
  bare: [
    { a: [0, .885, .46], b: [0, .875, .52], r: [.075, .066], bone: 'head' }, { a: [0, .865, .53], b: [0, .815, .645], r: [.056, .040], bone: 'head' }, { a: [0, .825, .54], b: [0, .79, .625], r: [.032, .024], bone: 'jaw', k: .01 },
    { a: [.062, .905, .45], b: [.152, .895, .435], r: [.026, .014], bone: 'ear', both: true, k: .01, thin: [0, .35, 1, 2.2] },
    { a: [.106, .42, .216], b: [.108, .14, .233], r: [.036, .026], bone: 'fL', both: true, k: .015 }, { a: [.108, .11, .236], b: [.109, .04, .25], r: [.027, .027], bone: 'fP', both: true, k: .01 }, { a: [.109, .022, .25], b: [.109, .02, .275], r: [.029, .025], bone: 'fP', both: true, k: .01 },
    { a: [.106, .40, -.25], b: [.108, .19, -.345], r: [.042, .029], bone: 'hL', both: true, k: .015 }, { a: [.108, .18, -.35], b: [.109, .04, -.32], r: [.028, .027], bone: 'hP', both: true, k: .01 }, { a: [.109, .022, -.315], b: [.109, .02, -.29], r: [.029, .025], bone: 'hP', both: true, k: .01 },
  ],
};
const SHEEP_LOOKS = { dark: { wool: 0xe6dfce, face: 0x2b2725 }, pale: { wool: 0xefe8d8, face: 0xcdb99c }, black: { wool: 0x4a423c, face: 0x1f1b1a } };
function sheepSkin(look) {
  if (SHEEP[look]) return SHEEP[look];
  const ids = {}; Object.keys(SHEEP.bones).forEach((n, i) => ids[n] = i);
  const lumps = (x, y, z) => .012 * (Math.sin(x * 52 + Math.sin(z * 31) * 1.6) * Math.sin(y * 55 + Math.sin(x * 37) * 1.3) * Math.sin(z * 49 + Math.sin(y * 29) * 1.5)) + .011 * noise(z * 9 + x * 5, y * 9 - x * 4);
  if (!SHEEP.woolSkin) {
    SHEEP.woolSkin = sculpt(SHEEP.wool, { cell: .03, soft: .06, bones: ids, joints: SHEEP.bones, blend: .035, bumps: lumps });
    SHEEP.bareSkin = sculpt(SHEEP.bare, { cell: .0175, soft: .03, bones: ids, joints: SHEEP.bones, blend: .02 });
  }
  const c = SHEEP_LOOKS[look];
  return SHEEP[look] = joinSkins([
    { skin: SHEEP.woolSkin, color: (o, x, y, z) => o.set(c.wool).multiplyScalar(clamp(.84 + lumps(x, y, z) * 11, .5, 1.12) * lerp(.72, 1, smooth(.42, .62, y))) },
    { skin: SHEEP.bareSkin, color: (o, x, y, z) => o.set(y < .045 ? 0x1d1917 : c.face).multiplyScalar(y > .8 && z > .62 ? .8 : 1) },
  ]);
}
function bellShape() {
  const k = new Kit(3), n = 14, R = .148;
  for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, p = (q, h, r) => [Math.sin(q) * r, h - Math.cos(q) * r * .55, Math.cos(q) * r * .82]; k.face([p(a, -.016, R), p(b, -.016, R), p(b, .016, R * .96), p(a, .016, R * .96)], 0x8e3226); }
  k.pole([0, -.10, .125], [0, -.185, .15], .026, .046, 0xc79a3c, 8); k.pole([0, -.18, .148], [0, -.20, .154], .013, .013, 0x3a2c18, 6);
  return k.shape();
}
class Sheep extends Beast {
  constructor(look = 'dark', bell = false) {
    super(SHEEP, sheepSkin(look), plainMat({ round: 1, snow: .35 }));
    const e = shapeOnce('ball', () => new THREE.SphereGeometry(1, 18, 14)), mat = shapeOnce('sheepEye', () => paint(new THREE.MeshPhongMaterial({ color: 0x1a120a, shininess: 80, specular: 0x777777 }), { key: 'nose' })), H = SHEEP.bones.head;
    for (const s of [1, -1]) { const m = new THREE.Mesh(e, mat); m.scale.set(.008, .0115, .013); m.position.set(s * .0655, .893 - H[2], .505 - H[3]); this.bone.head.add(m); }
    this.look = look;
    if (bell) { const m = new THREE.Mesh(shapeOnce('bell', bellShape), plainMat({ twoSided: 1 })); m.position.set(0, .05, .035); m.rotation.x = .5; m.castShadow = true; this.bone.neck.add(m); this.bell = m; }
  }
  drop() { this.root.removeFromParent(); this.skin.skeleton.dispose(); }
}
