'use strict';
/* The Australian shepherd: body shape for a pup and a grown dog, coat patterns, fluffy fur,
   eyes, nose and bandana. */

const both = (name, b) => { const o = {}; o[name + 'L'] = [b[0][0] === '*' ? b[0].slice(1) + 'L' : b[0], b[1], b[2], b[3]]; o[name + 'R'] = [b[0][0] === '*' ? b[0].slice(1) + 'R' : b[0], -b[1], b[2], b[3]]; return o; };

const DOG = {
  grown: {
    bones: {
      pelvis: [null, 0, .47, -.23], spine: ['pelvis', 0, .485, -.05], chest: ['spine', 0, .48, .12], neck: ['chest', 0, .54, .225], head: ['neck', 0, .672, .328], jaw: ['head', 0, 0.6448, 0.3716],
      ...both('ear', ['head', 0.0589, 0.7407, 0.3106]), tail: ['pelvis', 0, .50, -.335],
      ...both('fU', ['chest', .082, .40, .185]), ...both('fL', ['*fU', .085, .275, .155]), ...both('fP', ['*fL', .085, .10, .175]),
      ...both('hU', ['pelvis', .078, .425, -.215]), ...both('hL', ['*hU', .085, .28, -.145]), ...both('hP', ['*hL', .085, .152, -.272]),
    },
    toes: { f: .205, h: -.232 }, cell: .0142, soft: .042, fur: .052, strands: 165, elbow: .27,
    // part numbers: 1 body, 2 neck, 3 head, 4 muzzle, 5 ears, 6 tail, 7 front leg, 8 front paw, 9 back leg, 10 back paw
    blobs: [
      { a: [0, .472, -.255], b: [0, .485, -.10], r: [.098, .100], bone: 'pelvis', part: 1 },
      { a: [0, .478, -.10], b: [0, .468, .05], r: [.100, .118], bone: 'spine', part: 1 },
      { a: [0, .452, .04], b: [0, .444, .185], r: [.130, .125], bone: 'chest', part: 1 },
      { a: [0, .515, .06], b: [0, .545, .20], r: [.070, .074], bone: 'chest', part: 1 },
      { a: [0, .425, .20], b: [0, .475, .275], r: [.096, .080], bone: 'chest', part: 1 },
      { a: [0, .52, .215], b: [0, .652, .318], r: [.098, .078], bone: 'neck', part: 2 },
      { a: [0, .475, .275], b: [0, .600, .345], r: [.068, .056], bone: 'neck', part: 2 },
      { a: [0, 0.6971, 0.328], b: [0, 0.6992, 0.3651], r: [0.0883, 0.0818], bone: 'head', part: 3 },
      { a: [0.0327, 0.7287, 0.3956], r: 0.0327, bone: 'head', part: 3, both: true, k: .032 },
      { a: [0.048, 0.6567, 0.376], b: [0.0283, 0.648, 0.4392], r: [0.0436, 0.0316], bone: 'head', part: 3, both: true, k: .032 },
      { a: [0, 0.6633, 0.4174], b: [0, 0.6448, 0.5242], r: [0.0463, 0.0322], bone: 'head', part: 4, k: .034 },
      { a: [0, 0.6262, 0.4065], b: [0, 0.6142, 0.5068], r: [0.0283, 0.0191], bone: 'jaw', part: 4, k: .008 },
      { a: [0.0545, 0.7592, 0.3106], b: [0.0872, 0.781, 0.3149], r: [0.0316, 0.0294], bone: 'ear', part: 5, both: true, k: .014, thin: [.15, .3, 1, 2.3] },
      { a: [0.0927, 0.781, 0.3236], b: [0.1297, 0.6873, 0.3694], r: [0.0343, 0.0093], bone: 'ear', part: 5, both: true, k: .012, thin: [.74, .3, .6, 2.7] },
      { a: [0, .50, -.335], b: [0, .515, -.378], r: [.038, .031], bone: 'tail', part: 6 },
      { a: [.076, .40, .180], b: [.085, .285, .158], r: [.060, .041], bone: 'fU', part: 7, both: true },
      { a: [.085, .275, .156], b: [.085, .11, .176], r: [.0355, .0265], bone: 'fL', part: 7, both: true, k: .02 },
      { a: [.085, .085, .180], b: [.086, .034, .195], r: [.0265, .0285], bone: 'fP', part: 8, both: true, k: .02 },
      { a: [.086, .028, .198], b: [.087, .024, .223], r: [.0295, .0245], bone: 'fP', part: 8, both: true, k: .015 },
      { a: [.066, .425, -.205], b: [.085, .305, -.158], r: [.090, .058], bone: 'hU', part: 9, both: true },
      { a: [.085, .285, -.150], b: [.085, .165, -.265], r: [.047, .029], bone: 'hL', part: 9, both: true, k: .02 },
      { a: [.085, .155, -.272], b: [.086, .05, -.253], r: [.027, .025], bone: 'hP', part: 10, both: true, k: .02 },
      { a: [.086, .028, -.246], b: [.087, .024, -.213], r: [.029, .0245], bone: 'hP', part: 10, both: true, k: .015 },
    ],
    // landmarks the coat pattern is painted around
    mark: { neckA: [0, .52, .215], neckB: [0, .652, .318], bib: [0, .47, .30, .16], blaze: [0.6535, 0.3629], muzzle: 0.4664, cheek: [0.0545, 0.6535, 0.3901, .062], brow: [0.0316, 0.7516, 0.4065, .0205], fSock: .165, hSock: .105, fTan: .245, hTan: .19, nose: [0.0, 0.6606, 0.5531],
      skull: [0.0, 0.6982, 0.3465], eyeDir: [.60, .20, .775], eyeR: .0195, rim: .031, mouth: [0.6355, -.13, 0.4392, 0.4337] },
  },
  pup: {
    bones: {
      pelvis: [null, 0, .215, -.105], spine: ['pelvis', 0, .222, -.02], chest: ['spine', 0, .22, .055], neck: ['chest', 0, .245, .105], head: ['neck', 0, .322, .142], jaw: ['head', 0, .309, .168],
      ...both('ear', ['head', .046, .368, .135]), tail: ['pelvis', 0, .23, -.155],
      ...both('fU', ['chest', .042, .185, .085]), ...both('fL', ['*fU', .044, .12, .072]), ...both('fP', ['*fL', .044, .045, .08]),
      ...both('hU', ['pelvis', .042, .195, -.10]), ...both('hL', ['*hU', .046, .13, -.068]), ...both('hP', ['*hL', .046, .072, -.122]),
    },
    toes: { f: .095, h: -.10 }, cell: .0082, soft: .024, fur: .024, strands: 300, legScale: .82, elbow: .11,
    blobs: [
      { a: [0, .213, -.115], b: [0, .218, -.045], r: [.058, .062], bone: 'pelvis', part: 1 },
      { a: [0, .202, -.045], b: [0, .204, .03], r: [.067, .069], bone: 'spine', part: 1 },
      { a: [0, .21, .02], b: [0, .209, .083], r: [.067, .060], bone: 'chest', part: 1 },
      { a: [0, .235, .095], b: [0, .305, .138], r: [.050, .045], bone: 'neck', part: 2 },
      { a: [0, .208, .098], r: .049, bone: 'chest', part: 1 },
      { a: [0, .342, .140], b: [0, .343, .166], r: [.0665, .0625], bone: 'head', part: 3 },
      { a: [.022, .368, .190], r: .021, bone: 'head', part: 3, both: true, k: .02 },
      { a: [.031, .313, .172], b: [.017, .307, .205], r: [.032, .021], bone: 'head', part: 3, both: true, k: .02 },
      { a: [0, .315, .195], b: [0, .308, .229], r: [.0285, .0215], bone: 'head', part: 4, k: .018 },
      { a: [0, .298, .188], b: [0, .294, .219], r: [.0165, .0115], bone: 'jaw', part: 4, k: .005 },
      { a: [.045, .378, .130], b: [.069, .388, .134], r: [.022, .021], bone: 'ear', part: 5, both: true, k: .01, thin: [.15, .3, 1, 2.2] },
      { a: [.073, .388, .140], b: [.097, .325, .165], r: [.0255, .0075], bone: 'ear', part: 5, both: true, k: .009, thin: [.78, .22, .58, 2.5] },
      { a: [0, .232, -.156], b: [0, .242, -.18], r: [.021, .017], bone: 'tail', part: 6 },
      { a: [.039, .185, .083], b: [.044, .125, .072], r: [.033, .024], bone: 'fU', part: 7, both: true },
      { a: [.044, .12, .073], b: [.045, .05, .08], r: [.0225, .019], bone: 'fL', part: 7, both: true, k: .012 },
      { a: [.045, .024, .086], b: [.046, .019, .10], r: [.0215, .019], bone: 'fP', part: 8, both: true, k: .01 },
      { a: [.037, .195, -.095], b: [.045, .14, -.07], r: [.046, .032], bone: 'hU', part: 9, both: true },
      { a: [.046, .13, -.07], b: [.046, .078, -.116], r: [.0255, .019], bone: 'hL', part: 9, both: true, k: .012 },
      { a: [.046, .07, -.12], b: [.046, .03, -.112], r: [.018, .018], bone: 'hP', part: 10, both: true, k: .01 },
      { a: [.046, .021, -.108], b: [.047, .018, -.09], r: [.0205, .018], bone: 'hP', part: 10, both: true, k: .01 },
    ],
    mark: { neckA: [0, .235, .095], neckB: [0, .305, .138], bib: [0, .215, .125, .075], blaze: [.312, .16], muzzle: .206, cheek: [.036, .308, .180, .034], brow: [.0235, .388, .200, .0125], fSock: .07, hSock: .05, fTan: .11, hTan: .085, nose: [0, .3185, .2495],
      skull: [0, .343, .153], eyeDir: [.585, .10, .805], eyeR: .0152, rim: .0225, mouth: [.3035, -.1, .195, .192] },
  },
};

const COATS = {
  blueMerle: { name: 'Blue merle', base: 0x9aa5b4, patch: 0x202127, merle: 1, tan: 0xb8683a, nose: 0x15151a },
  redMerle: { name: 'Red merle', base: 0xd2a586, patch: 0x6e2f1a, merle: 1, tan: 0xc98a55, nose: 0x5a2c20 },
  blackTri: { name: 'Black tri', base: 0x1b1b20, patch: 0x131317, merle: 0, tan: 0xb8683a, nose: 0x131317 },
  redTri: { name: 'Red tri', base: 0x7b3820, patch: 0x662b17, merle: 0, tan: 0xd09a68, nose: 0x5a2c20 },
  wolf: { name: 'Wolf', base: 0x77746e, patch: 0x47443f, merle: .75, tan: 0x8d8272, nose: 0x131317, plain: 1 },
};
const EYES = { brown: { name: 'Brown', c: [0x6b3f1f, 0x6b3f1f] }, blue: { name: 'Blue', c: [0x8fc7ee, 0x8fc7ee] }, odd: { name: 'One of each', c: [0x8fc7ee, 0x6b3f1f] }, amber: { name: 'Amber', c: [0xc98f35, 0xc98f35] } };

/* Work out, for every spot on the skin, how white, how tan and how fluffy it is. */
function dogSkin(plan) {
  if (plan.geo) return plan.geo;
  const ids = {}; Object.keys(plan.bones).forEach((n, i) => ids[n] = i);
  const s = sculpt(plan.blobs, { cell: plan.cell, soft: plan.soft, bones: ids, joints: plan.bones, blend: plan.cell * 1.5 }), M = plan.mark, n = s.count, big = plan.cell / .0145;
  const coat = new Float32Array(n * 4), dark = new Float32Array(n);
  const A = new V3(...M.neckA), dir = new V3(...M.neckB).sub(A), len = dir.length(); dir.normalize();
  const from = new V3(...M.skull), aim = new V3(...M.eyeDir).normalize(); let best = -1;
  for (let v = 0; v < n; v++) {                                         // the eye goes where this direction meets the skin
    if (s.part[v] !== 3 && s.part[v] !== 4) continue;
    tmpV.set(s.position[v * 3], s.position[v * 3 + 1], s.position[v * 3 + 2]).sub(from);
    const l = tmpV.length(), d = tmpV.dot(aim) / l;
    if (d > best) { best = d; M.eye = from.clone().addScaledVector(aim, l - M.eyeR * .52).toArray(); }
  }
  const near = (x, y, z, m) => 1 - Math.hypot(Math.abs(x) - m[0], y - m[1], z - m[2]) / m[3];
  for (let v = 0; v < n; v++) {
    const x = s.position[v * 3], y = s.position[v * 3 + 1], z = s.position[v * 3 + 2], ny = s.normal[v * 3 + 1], nz = s.normal[v * 3 + 2], p = s.part[v], body = p === 1 || p === 2;
    let white = 0, tan = 0, fur = .5;
    const t = ((x - A.x) * dir.x + (y - A.y) * dir.y + (z - A.z) * dir.z) / len;
    if (body) {
      white = Math.max(white, near(x, y, z, M.bib) * 1.6, (1 - Math.abs(t - .38) / .34) * 1.15, p === 2 ? nz * 1.7 + .1 : 0, p === 1 ? (-ny - .5) * 1.7 : 0);
      fur = p === 2 ? .95 : lerp(.55, .95, smooth(-.1, .5, t)) + (ny < -.4 ? .15 : 0);
    }
    if (p === 7) { white = Math.max(white, (M.fSock - y) / (.09 * big) + .35); tan = Math.min(1, (M.fTan + .055 * big - y) / (.05 * big)); fur = y > M.fTan ? .5 : lerp(.1, .3, smooth(.3, -.8, nz)) + (nz < -.4 ? .3 : 0); }
    if (p === 8) { white = 1.4; fur = .07; }
    if (p === 9) { white = Math.max(white, (M.hSock - y) / (.06 * big) + .3); tan = Math.min(1, (M.hTan + .07 * big - y) / (.05 * big)); const up = smooth(M.hTan, M.hTan * 1.7, y); fur = lerp(.14, .6, up) + (nz < -.25 ? .45 * smooth(M.hTan * .9, M.hTan * 1.4, y) : 0); }
    if (p === 10) { white = 1.4; fur = .08; }
    if (p === 6) { fur = 1; }
    if (p === 3 || p === 4) {
      const mid = 1 - Math.abs(x) / (.017 * big);
      if (y > M.blaze[0] && z > M.blaze[1]) white = Math.max(white, mid * 1.3);
      if (p === 4) white = Math.max(white, (z - M.muzzle) / (.03 * big) + .45, y < M.nose[1] - .028 * big ? .9 : 0);
      if (y < M.cheek[1] - .012 * big && z < M.muzzle) white = Math.max(white, .8);
      tan = Math.max(near(x, y, z, M.cheek) * 1.5, near(x, y, z, M.brow) * 1.7);
      fur = p === 4 ? .075 : lerp(.09, .42, smooth(M.eye[2] - .01 * big, M.eye[2] - .075 * big, z));
      const e = Math.hypot(Math.abs(x) - M.eye[0], y - M.eye[1], z - M.eye[2]);
      dark[v] = clamp((1 - e / M.rim) * 3.2); fur *= smooth(M.rim * .7, M.rim * 1.5, e);
      if (e < M.rim * 1.25) white = Math.min(white, .1);
    }
    if (p === 5) { fur = .17 + .2 * smooth(.3, -.5, nz); }
    if (t > .12 && t < .5 && body) fur *= .8;
    coat[v * 4] = clamp(white, -1, 1.5); coat[v * 4 + 1] = clamp(tan, -1, 1.5); coat[v * 4 + 2] = fur;
    coat[v * 4 + 3] = p === 4 ? 1 : p === 3 ? clamp(.35 + .8 * smooth(.35, 1, (z - M.eye[2] + .09 * big) / (.09 * big)), 0, 1) : p === 2 ? .25 : 0;   // where gray shows with age
  }
  const g = joinSkins([{ skin: s, color: 0xffffff }]);
  g.setAttribute('aCoat', new THREE.BufferAttribute(coat, 4)); g.setAttribute('aDark', new THREE.BufferAttribute(dark, 1));
  return plan.geo = g;
}

const COAT_V = 'attribute vec4 aCoat; attribute float aDark; varying vec4 vCoat; varying float vDark; varying vec3 vRest;';
const COAT_F = `varying vec4 vCoat; varying float vDark; varying vec3 vRest;
  uniform vec3 uBase, uPatch, uTan; uniform float uMerle, uPlain, uOld, uPatchSize, uWetDog; uniform vec4 uMouth; uniform vec3 uSpot;
  float hash3(vec3 p){ p = fract(p*.3183099+.1); p *= 17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
  float noise3(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y),f.z); }
  vec3 coatColor(){
    vec3 q = (vRest+uSpot)*uPatchSize; float a = noise3(q*13.+3.), b = noise3(q*34.+7.), d = noise3(q*95.);
    float blot = smoothstep(.50,.56, a*.68+b*.32), fleck = smoothstep(.70,.76, b*.55+d*.45);
    vec3 c = mix(uBase*(.86+.26*b), uPatch, max(blot*(1.-uPlain*.5), fleck*.85)*uMerle); if (uPlain > .5) { c = mix(c, uTan, smoothstep(.5,.2,vRest.y)*.55); c = mix(c, uPatch, smoothstep(.5,.6,vRest.y)*.5); }
    float wob = (a-.5)*.55 + (b-.5)*.5 + (d-.5)*.2;
    c = mix(c, uTan*(.86+.28*b), smoothstep(.34,.5, vCoat.y + wob)*(1.-uPlain));
    c = mix(c, vec3(.89,.86,.81)*(.95+.08*b), smoothstep(.42,.56, vCoat.x + wob*.8)*(1.-uPlain*.8));
    c = mix(c, vec3(.72,.71,.70), clamp(vCoat.w*uOld*1.25 + (b-.5)*.5*uOld*step(.05,vCoat.w), 0., 1.)*.85);
    c = mix(c, vec3(.028,.024,.024), vDark);
    float lip = abs(vRest.y - (uMouth.x + uMouth.y*(vRest.z-uMouth.z)))*uPatchSize; c = mix(c, vec3(.05,.035,.035), (1.-smoothstep(.0016,.0042,lip))*smoothstep(uMouth.w, uMouth.w+.012/uPatchSize, vRest.z)*step(.6,vCoat.w));
    return c * (1.-uWetDog*.35);
  }`;

class DogBody extends Beast {
  constructor(stage, look) {
    const plan = DOG[stage], geo = dogSkin(plan), coat = COATS[look.coat] || COATS.blueMerle;
    const tone = {
      uBase: { value: linear(coat.base) }, uPatch: { value: linear(coat.patch) }, uTan: { value: linear(coat.tan) }, uMerle: { value: coat.merle }, uPlain: { value: coat.plain || 0 }, uOld: { value: 0 }, uWetDog: { value: 0 },
      uPatchSize: { value: stage === 'pup' ? 1.9 : 1 }, uMouth: { value: new THREE.Vector4(...plan.mark.mouth) }, uSpot: { value: new V3(...(look.spot || [0, 0, 0])) }, uElbow: { value: plan.elbow }, uShells: { value: G.detail.fur }, uFur: { value: plan.fur }, uFlow: { value: new V3() }, uStrands: { value: plan.strands }, uSnowy: { value: 0 },
    };
    const skinMat = paint(new THREE.MeshLambertMaterial(), {
      key: 'dogskin', uniforms: tone, vHead: COAT_V, vPlace: 'vCoat = aCoat; vDark = aDark; vRest = position;',
      fHead: COAT_F, fColor: 'diffuseColor.rgb = coatColor()*mix(1., .55, clamp(vCoat.z*1.6,0.,1.));',
    });
    super(plan, geo, skinMat);
    this.stage = stage; this.tone = tone;

    // fluffy fur: many thin layers, each a little further out, with holes between the hairs
    const layered = new THREE.InstancedBufferGeometry();
    layered.index = geo.index; for (const a in geo.attributes) layered.setAttribute(a, geo.attributes[a]);
    layered.instanceCount = G.detail.fur;
    const furMat = paint(new THREE.MeshLambertMaterial({ alphaToCoverage: true }), {
      key: 'dogfur', uniforms: tone,
      vHead: COAT_V + 'uniform float uShells, uFur, uElbow; uniform vec3 uFlow; varying float vOut;',
      vPlace: 'vCoat = aCoat; vDark = aDark; vRest = position;',
      vSkinned: `vOut = (float(gl_InstanceID)+1.)/uShells;
        { float hair = aCoat.z*uFur; vec3 nn = normalize(objectNormal);
          vec3 sway = vec3(sin(uTime*2.1+position.z*9.), 0., cos(uTime*1.7+position.y*8.))*uWind*.12;
          vec3 comb = mix(vec3(0.,-1.,-.12), vec3(0.,-.34,-.94), smoothstep(uElbow*.8, uElbow*1.25, position.y));
          comb -= normal*dot(comb, normal); comb = mat3(skinMatrix)*comb;
          transformed += (nn*vOut*.86 + (comb*.95 + vec3(0.,-.22,0.) + uFlow + sway)*vOut*vOut*.8)*hair; }`,
      fHead: COAT_F + 'varying float vOut; uniform float uStrands, uSnowy;',
      fColor: `{ if (vCoat.z < .05) discard;
        vec3 q = vRest*uStrands; q += (noise3(vRest*uStrands*.16)-.5)*3.2; vec3 cell = floor(q), f = fract(q)-.5; float r = hash3(cell), tiny = smoothstep(.45, 1.25, length(fwidth(vRest))*uStrands);   // hairs thinner than a dot on the screen are drawn as a smooth coat
        float tall = .45+.55*r, thick = .62*(1.-pow(vOut/tall, 1.6)); float d = length(f-(vec3(hash3(cell+3.1),hash3(cell+7.7),hash3(cell+1.3))-.5)*.3);
        float a = mix(smoothstep(thick+.1, thick-.1, d)*step(vOut, tall), step(vOut, .64), tiny); if (a < .3) discard;
        diffuseColor.a = a;
        diffuseColor.rgb = coatColor()*mix(mix(.58, 1.12, smoothstep(0.,.85,vOut))*(.9+.2*r), .96, tiny);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86,.9,.95), uSnowy*smoothstep(.62,.8,noise3(vRest*uStrands*.12))*smoothstep(.5,.8,vOut)); }`,
    });
    this.fur = new THREE.SkinnedMesh(layered, furMat);
    this.fur.frustumCulled = false; this.fur.receiveShadow = true; this.fur.castShadow = false;
    this.fur.bind(this.skin.skeleton, this.skin.bindMatrix);
    this.root.add(this.fur);
    this.face(plan, coat, EYES[look.eyes] || EYES.brown);
    this.blinkAt = 2; this.flow = new V3();
  }
  face(plan, coat, eyes) {
    const M = plan.mark, H = plan.bones.head, head = this.bone.head, k = this.size, rel = (x, y, z) => new V3(x - H[1], y - H[2], z - H[3]);
    const gloss = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), nose = paint(new THREE.MeshPhongMaterial({ color: coat.nose, shininess: 60, specular: 0x555555 }), { key: 'nose' });
    const n = new THREE.Mesh(shapeOnce('ball', () => new THREE.SphereGeometry(1, 18, 14)), nose);
    n.position.copy(rel(...M.nose)); const ns = plan === DOG.pup ? .0125 : .0195; n.scale.set(ns, ns * .76, ns * .8); head.add(n);
    this.eyes = [];
    [1, -1].forEach((side, i) => {
      const g = new THREE.SphereGeometry(1, 20, 16), col = [], p = g.attributes.position, iris = linear(eyes.c[i]), ring = iris.clone().multiplyScalar(.32), black = new THREE.Color(.004, .004, .005);
      for (let v = 0; v < p.count; v++) { const a = Math.acos(clamp(p.getZ(v), -1, 1)); const c = a < .5 ? black : a < .92 ? iris : a < 1.08 ? ring : black; col.push(c.r, c.g, c.b); }
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      const e = new THREE.Mesh(g, paint(new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 90, specular: 0x333333 }), { key: 'eye' })), hold = new THREE.Group();
      hold.position.copy(rel(side * M.eye[0], M.eye[1], M.eye[2])); hold.rotation.y = side * .42; hold.rotation.x = -.05; e.scale.setScalar(M.eyeR);
      const spark = new THREE.Mesh(shapeOnce('ball', () => 0), gloss); spark.position.set(.0042 * side * -1 + .003, .0058, .0128).multiplyScalar(M.eyeR / .0152); spark.scale.setScalar(M.eyeR * .2);
      hold.add(e, spark); head.add(hold); this.eyes.push(hold);
    });
    const tongue = new THREE.Mesh(shapeOnce('ball', () => 0), paint(new THREE.MeshPhongMaterial({ color: 0xd9707a, shininess: 40, specular: 0x332222 }), { key: 'nose' }));
    tongue.position.set(0, .012 * k, (M.muzzle - plan.bones.jaw[3]) + .004 * k); this.tongue = tongue; this.bone.jaw.add(tongue);
  }
  /* The red bandana. */
  tie(on = true) {
    if (!this.bandana && on) {
      const M = this.plan.mark, N = this.plan.bones.neck, k = this.size, a = new V3(...M.neckA), dir = new V3(...M.neckB).sub(a).normalize(), kit = new Kit(3), R = .142 * k, seg = 20;
      const side = new V3(1, 0, 0), up = dir.clone().cross(side).negate();   // up points to the back of the neck
      const pt = (ang, h, r) => a.clone().addScaledVector(dir, .058 * k + h).addScaledVector(side, Math.cos(ang) * r).addScaledVector(up, Math.sin(ang) * r).toArray();
      for (let i = 0; i < seg; i++) {
        const p = i / seg * TAU, q = (i + 1) / seg * TAU, w = x => (.024 + .006 * Math.sin(x * 3)) * k;
        kit.face([pt(p, -w(p), R), pt(q, -w(q), R), pt(q, w(q), R * .93), pt(p, w(p), R * .93)], 0xc23b2a, { vary: .16 });
      }
      const c = -Math.PI / 2, tip = pt(c, -.175 * k, R * 1.1);
      for (let i = -4; i < 4; i++) { const p = c + i * .24, q = c + (i + 1) * .24; kit.face([pt(p, -.012 * k, R * 1.01), tip, pt(q, -.012 * k, R * 1.01)], i % 2 ? 0xc23b2a : 0xb23325, { vary: .12 }); }
      const m = new THREE.Mesh(kit.shape(), plainMat({ twoSided: 1 }));
      m.position.set(-N[1], -N[2], -N[3]); m.castShadow = true;
      this.bandana = m; this.bone.neck.add(m);
    }
    if (this.bandana) this.bandana.visible = on;
    return this;
  }
  /* The same red cloth, tied around his hurt front paw. */
  bandage(on = true) {
    if (!this.cloth && on) {
      const N = this.plan.bones.fLL, k = new Kit(8), q = t => [.085, lerp(.205, .088, t), lerp(.164, .18, t)], c = [0xc23b2a, 0xb23325];
      for (let i = 0; i < 4; i++) k.pole(q(i / 4 - .05), q((i + 1) / 4 + .05), lerp(.047, .041, i / 3), lerp(.049, .042, i / 3), c[i % 2], 10, { vary: .14 });
      k.lump(.017, c[0], .132, .165, .166, { detail: 0 }); k.pole([.132, .165, .166], [.165, .112, .15], .007, .015, c[1], 4); k.pole([.132, .165, .166], [.152, .1, .19], .007, .014, c[0], 4);
      const m = this.cloth = new THREE.Mesh(k.shape(), plainMat({ twoSided: 1 })); m.position.set(-N[1], -N[2], -N[3]); m.castShadow = true; this.bone.fLL.add(m);
    }
    if (this.cloth) this.cloth.visible = on; return this;
  }
  /* A warm wrap made of hide, tied under his belly. */
  dressUp(on = true) {
    if (!this.wrap && on) {
      const B = this.plan.bones, ids = {}; Object.keys(B).forEach((n, i) => ids[n] = i); const zs = [-.29, -.25, -.16, -.06, .04, .12, .165, .185], R = [.132, .15, .15, .152, .166, .172, .166, .15], Y = [.482, .482, .482, .478, .47, .474, .485, .49];
      const pos = [], col = [], si = [], sw = [], idx = [], n = 22, hide = linear(0x7a5636), fleece = linear(0xd8cbb0), strap = linear(0x3a2a1e);
      const weigh = z => { const P = B.pelvis[3], S = B.spine[3], C = B.chest[3]; if (z <= P) return [ids.pelvis, 1, ids.spine, 0]; if (z < S) { const t = (z - P) / (S - P); return [ids.pelvis, 1 - t, ids.spine, t]; } if (z < C) { const t = (z - S) / (C - S); return [ids.spine, 1 - t, ids.chest, t]; } return [ids.chest, 1, ids.spine, 0]; };
      const add = (x, y, z, c, k) => { pos.push(x, y, z); col.push(c.r * k, c.g * k, c.b * k); const w = weigh(z); si.push(w[0], w[2], 0, 0); sw.push(w[1], w[3], 0, 0); return pos.length / 3 - 1; };
      const span = 1.86; zs.forEach((z, j) => { for (let i = 0; i <= n; i++) { const a = lerp(-span, span, i / n), edge = j === 0 || j === zs.length - 1 || i === 0 || i === n, r = R[j] + (edge ? .008 : 0) + noise(a * 2.2, z * 21) * .005; add(Math.sin(a) * r, Y[j] + Math.cos(a) * r * (Math.abs(a) > 1.4 ? .92 : 1.06), z, edge ? fleece : hide, edge ? 1 : .86 + .22 * noise(a * 4 + 9, z * 30) + .06 * (i % 2)); } });
      for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
      for (const z of [.055, -.17]) { let last = -1; for (let i = 0; i <= 12; i++) { const a = lerp(span, TAU - span, i / 12), r = z > 0 ? .163 : .148, y = z > 0 ? .472 : .482, p = add(Math.sin(a) * r, y + Math.cos(a) * r * .96, z - .014, strap, 1); add(Math.sin(a) * r, y + Math.cos(a) * r * .96, z + .014, strap, 1); if (last >= 0) idx.push(last, p, last + 1, last + 1, p, p + 1); last = p; } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); g.setIndex(idx); g.computeVertexNormals();
      const m = this.wrap = new THREE.SkinnedMesh(g, plainMat({ twoSided: 1, round: 1, snow: .35 })); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.bind(this.skin.skeleton, this.skin.bindMatrix); this.root.add(m);
    }
    if (this.wrap) this.wrap.visible = on; return this;
  }
  update(dt) {
    super.update(dt);
    this.blinkAt -= dt; if (this.blinkAt < -.13) this.blinkAt = rand(1.4, 5);
    const shut = Math.max(this.blinkAt < 0 ? 1 : 0, smooth(.4, .8, this.pose.sleep), this.shutEyes || 0);
    for (const e of this.eyes) e.scale.set(1, lerp(1, .1, shut), 1);
    const open = clamp(this.mouth * 1.3), k = this.size, pant = this.mouth > .3 ? Math.sin(this.t * 14) * .006 : 0;
    this.tongue.scale.set(.0135 * k, .0045 * k, (.012 + .034 * open + pant) * k); this.tongue.visible = open > .1; this.tongue.rotation.x = .28 * open;
    this.flow.set(-this.turning * .1, -clamp(this.airSpeed * .06, -.4, .4), -clamp(this.speed * .085 / Math.sqrt(k), 0, .85));
    this.tone.uFlow.value.lerp(this.flow, ease(6, dt));
  }
  drop() { this.root.removeFromParent(); this.skin.skeleton.dispose(); this.skin.material.dispose(); this.fur.material.dispose(); }
}
