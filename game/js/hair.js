'use strict';
/* Hair, fur and wool. Thousands of small tufts are rooted in the skin and follow the bones under it.
   Each tuft is a thin strip with fine strands drawn on it, so up close you see hair and from far away a soft edge. */

/* The strands are drawn by code, once: four different tufts side by side, then two thin ones for short hair, where you see single hairs with the skin between them.
   Red = how light a strand is, alpha = where there is hair. The bottom of the picture is the root. */
const strandPicture = () => shapeOnce('strands', () => {
  const W = 128, H = 256, kinds = 6, data = new Uint8Array(W * kinds * H * 4), r = makeRandom(31), L = new Float32Array(W), A = new Float32Array(W);
  for (let k = 0; k < kinds; k++) {
    const heads = [.27 + r() * .08, .47 + r() * .08, .66 + r() * .08], strands = [], short = k > 3;
    if (short) for (let i = 0; i < 17; i++) { const x = .05 + .90 * (i + .15 + r() * .7) / 17; strands.push({ x, to: x + (r() - .5) * .07, len: .62 + r() * .38, w: .0135 + r() * .008, light: .22 + r() * .56, wave: (r() - .5) * .03 }); }
    else for (let i = 0; i < 46; i++) { const x = .06 + .88 * (i + r()) / 46, to = heads[Math.min(2, Math.floor(x * 3))]; strands.push({ x, to: lerp(x, to, .30 + r() * .5) + (r() - .5) * .08, len: (1 - .42 * Math.pow(Math.abs(2 * x - 1), 1.6)) * (.68 + r() * .32), w: .0085 + r() * .0105, light: .15 + r() * .72, wave: (r() - .5) * .05 }); }
    if (!short) for (let i = 0; i < 6; i++) { const x = .15 + r() * .7; strands.push({ x, to: x + (r() - .5) * .30, len: .8 + r() * .2, w: .005 + r() * .005, light: .6 + r() * .4, wave: (r() - .5) * .10 }); }
    for (let i = strands.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [strands[i], strands[j]] = [strands[j], strands[i]]; }
    for (let j = 0; j < H; j++) {
      const t = j / (H - 1); for (let i = 0; i < W; i++) { const x = (i + .5) / W; A[i] = short ? 0 : smooth(.20, .04, t) * smooth(.04, .12, x) * smooth(.96, .88, x); L[i] = .40; }
      for (const s of strands) {
        const u = t / s.len; if (u >= 1) continue; const at = lerp(s.x, s.to, Math.pow(u, 1.3)) + Math.sin(u * 4) * s.wave, w = s.w * Math.pow(1 - u, .55) + .0016, i1 = Math.min(W - 1, Math.ceil((at + w + .008) * W));
        for (let i = Math.max(0, Math.floor((at - w - .008) * W)); i <= i1; i++) { const d = Math.abs((i + .5) / W - at), c = smooth(w + .006, w - .003, d); if (c > 0) { L[i] = lerp(L[i], s.light * (1.1 - .45 * d / w), c); A[i] = Math.max(A[i], c); } }
      }
      for (let i = 0; i < W; i++) { const q = (j * W * kinds + k * W + i) * 4; data[q] = data[q + 1] = data[q + 2] = clamp(L[i]) * 255; data[q + 3] = clamp(A[i]) * 255; }
    }
  }
  const t = new THREE.DataTexture(data, W * kinds, H); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
});

/* Soft cloudy noise in three directions, 0..1. Coats are painted with it, and hair swirls with it. */
const cloudy = (() => {
  const h = (x, y, z) => { let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1440662683)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  return (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let u = x - i, v = y - j, w = z - k; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w); return lerp(lerp(lerp(h(i, j, k), h(i + 1, j, k), u), lerp(h(i, j + 1, k), h(i + 1, j + 1, k), u), v), lerp(lerp(h(i, j, k + 1), h(i + 1, j, k + 1), u), lerp(h(i, j + 1, k + 1), h(i + 1, j + 1, k + 1), u), v), w); };
})();

/* Plant tufts on a skin. rule(part, x, y, z, n) says what grows there:
   { many: tufts per square cm, len, wide, lift: how much it stands up, comb: [x,y,z] the way it lies, messy, swirl, shine,
     pick: which of the drawn tufts to use, late: the first to be left out far away } or null for bare skin.
   buried(x, y, z) is true for spots hidden inside another piece. */
function growHair(skin, rule, seed, buried) {
  const r = makeRandom(seed), P = skin.position, N = skin.normal, I = skin.index, F = skin.flow, list = [], n = new V3(), c = new V3(), e1 = new V3(), e2 = new V3(), at = (A, i, o) => o.set(A[i * 3], A[i * 3 + 1], A[i * 3 + 2]);
  const A = new V3(), B = new V3(), C = new V3();
  for (let t = 0; t < I.length; t += 3) {
    const a = I[t], b = I[t + 1], d = I[t + 2]; at(P, a, A); at(P, b, B); at(P, d, C); const size = e1.subVectors(B, A).cross(e2.subVectors(C, A)).length() * .5 * 1e4; if (size < 1e-9) continue;
    const part = skin.part[a]; at(N, a, n); const mid = rule(part, (A.x + B.x + C.x) / 3, (A.y + B.y + C.y) / 3, (A.z + B.z + C.z) / 3, n); if (!mid || !mid.many) continue;
    let k = Math.floor(mid.many * size + r());
    while (k-- > 0) {
      let u = r(), v = r(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const w = 1 - u - v, x = A.x * w + B.x * u + C.x * v, y = A.y * w + B.y * u + C.y * v, z = A.z * w + B.z * u + C.z * v;
      if (buried && buried(x, y, z)) continue; n.set(N[a * 3] * w + N[b * 3] * u + N[d * 3] * v, N[a * 3 + 1] * w + N[b * 3 + 1] * u + N[d * 3 + 1] * v, N[a * 3 + 2] * w + N[b * 3 + 2] * u + N[d * 3 + 2] * v).normalize();
      const o = rule(part, x, y, z, n); if (!o || o.len < .0008) continue; if (o.comb) c.set(o.comb[0], o.comb[1], o.comb[2]).normalize(); else at(F, a, c);
      const mess = o.messy === undefined ? .2 : o.messy, sw = o.swirl || 0, f = o.swirlSize || 26; if (sw) { c.x += (cloudy(x * f, y * f, z * f) - .5) * sw * 2; c.y += (cloudy(x * f + 9, y * f, z * f + 3) - .5) * sw * 2; c.z += (cloudy(x * f, y * f + 5, z * f + 8) - .5) * sw * 2; } c.x += (r() - .5) * mess * 2; c.y += (r() - .5) * mess * 2; c.z += (r() - .5) * mess * 2; c.addScaledVector(n, -c.dot(n)); if (c.lengthSq() < 1e-6) c.set(n.z, n.x, n.y).addScaledVector(n, -(n.z * n.x + n.x * n.y + n.y * n.z)); c.normalize();
      const near = w > u && w > v ? a : u > v ? b : d; list.push({ x, y, z, n: n.clone(), c: c.clone(), len: o.len * (.72 + r() * .56), wide: o.wide * (.8 + r() * .4), lift: o.lift * (.7 + r() * .6), rnd: o.pick ? lerp(o.pick[0], o.pick[1], r()) : r(), near, part, shine: o.shine === undefined ? .5 : o.shine, key: r() + (o.late || 0) });
    }
  }
  list.sort((a, b) => a.key - b.key);                                   // mixed up, so using only the first half still covers the whole body evenly
  const m = list.length, o = { n: m, list, root: new Float32Array(m * 3), up: new Float32Array(m * 3), comb: new Float32Array(m * 3), hair: new Float32Array(m * 4), si: new Uint16Array(m * 4), sw: new Float32Array(m * 4) };
  list.forEach((q, i) => { o.root.set([q.x, q.y, q.z], i * 3); o.up.set([q.n.x, q.n.y, q.n.z], i * 3); o.comb.set([q.c.x, q.c.y, q.c.z], i * 3); o.hair.set([q.len, q.wide, q.lift, q.rnd], i * 4); for (let j = 0; j < 4; j++) { o.si[i * 4 + j] = skin.skinIndex[q.near * 4 + j]; o.sw[i * 4 + j] = skin.skinWeight[q.near * 4 + j]; } });
  for (const [k, s] of [['root', 3], ['up', 3], ['comb', 3], ['hair', 4], ['si', 4], ['sw', 4]]) o[k] = new THREE.InstancedBufferAttribute(o[k], s);
  return o;
}
/* The strip every tuft is drawn on: 4 rows from root to tip. */
const tuftShape = () => shapeOnce('strip', () => { const rows = [0, .34, .68, 1], p = [], i = []; rows.forEach((t, j) => { p.push(-1, t, 0, 1, t, 0); if (j) { const a = j * 2 - 2; i.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }); return { p: new THREE.Float32BufferAttribute(p, 3), n: new THREE.Float32BufferAttribute(p.map((_, k) => (k % 3 === 2 ? 1 : 0)), 3), i: new THREE.Uint16BufferAttribute(i, 1) }; });

/* tone: three numbers per tuft (its color). more: age, under cloth (2: the cloth on his paw), under coat, shine. */
function hairGeo(h, tone, more) {
  const g = new THREE.InstancedBufferGeometry(), s = tuftShape(); g.setAttribute('position', s.p); g.setAttribute('normal', s.n); g.setIndex(s.i);
  g.setAttribute('aRoot', h.root); g.setAttribute('aUp', h.up); g.setAttribute('aComb', h.comb); g.setAttribute('aHair', h.hair); g.setAttribute('skinIndex', h.si); g.setAttribute('skinWeight', h.sw); g.setAttribute('aTone', tone); g.setAttribute('aMore', more); g.instanceCount = h.n; g.full = h.n; return g;
}
/* Let go of the hair of one body. The tufts themselves stay: every other body like it uses them too. */
function dropHair(m) { const g = m.geometry; for (const k in g.attributes) g.deleteAttribute(k); g.setIndex(null); g.dispose(); m.material.dispose(); }
/* uSleek 1: short hair lies flat, stiff and even, like on a dog's face and legs. */
const hairTone = (o = {}) => ({ uStrands: { value: strandPicture() }, uKinds: { value: 6 }, uWide: { value: 1 }, uFlow: { value: new V3() }, uDroop: { value: .22 }, uOld: { value: 0 }, uWetDog: { value: 0 }, uSnowy: WEAR.uDust, uBand: { value: 0 }, uCoat: { value: 0 }, uPaw: { value: 0 }, uRootDark: { value: .4 }, uCurl: { value: 0 }, uSleek: { value: 0 }, ...o });
const hairMat = tone => paint(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, alphaToCoverage: true }), {
  key: 'hair', uniforms: tone,
  vHead: `attribute vec3 aRoot, aUp, aComb, aTone; attribute vec4 aHair, aMore; uniform float uWide, uBand, uCoat, uPaw, uDroop, uSleek; uniform vec3 uFlow;
    varying vec2 vTuft; varying vec4 vTone; varying vec3 vStrand; varying vec4 vMore;`,
  vNormal: 'float hShort = 1.-smoothstep(.009, .026, aHair.x); objectNormal = normalize(aUp + (aComb*((aHair.w-.5)*.45) + cross(aUp, aComb)*((fract(aHair.w*7.13)-.5)*.6))*(1.-(.75+.17*uSleek)*hShort)); float hT = position.y, hPress = clamp(max(aMore.y > 1.5 ? uPaw : aMore.y*uBand, aMore.z*uCoat), 0., 1.), hLen = aHair.x*(1.-hPress*.30), hLift = aHair.z*(1.-hPress*.95);',
  vPlace: `{ float turn = (aHair.w-.5)*1.7; vec3 across = cross(aUp, aComb)*cos(turn) + aUp*sin(turn);
    transformed = aRoot - aUp*min(.002, hLen*.09) + aComb*hLen*(hT - .1*hT*hT) + aUp*hLen*hLift*(1.4*hT - .8*hT*hT) + across*position.x*aHair.y*uWide*(1.-.25*hT);
    vTuft = position.xy; vTone = vec4(aTone, aHair.w); vMore = vec4(aMore.x, aMore.w, aUp.y, hShort); }`,
  vSkinned: `{ vec3 sway = vec3(sin(uTime*2.1 + aRoot.z*9. + aHair.w*2.), 0., cos(uTime*1.7 + aRoot.y*8.))*uWind*.12;
    transformed += (uFlow + sway - vec3(0., uDroop, 0.))*hLen*hT*hT*(1.-hPress)*(1.-.9*hShort*uSleek);
    vStrand = normalMatrix * mat3(skinMatrix) * (aComb*(1.-.2*hT) + aUp*hLift*(1.4-1.6*hT)); }`,
  fHead: 'uniform sampler2D uStrands; uniform float uKinds, uOld, uWetDog, uSnowy, uRootDark, uCurl, uSleek; varying vec2 vTuft; varying vec4 vTone; varying vec3 vStrand; varying vec4 vMore; float strandLit;',
  fColor: `{ float kind = vMore.w > .5 && uKinds > 5. ? 4.+floor(fract(vTone.a*17.3)*1.999) : floor(vTone.a*3.999); vec4 h = texture2D(uStrands, vec2((vTuft.x*.47+.5+kind)/uKinds, vTuft.y));
    float sleek = vMore.w*uSleek, a = clamp((h.a-.42)/max(fwidth(h.a)*1.1, .07)+.5, 0., 1.)*mix(1., smoothstep(1.02, .52, vTuft.y), sleek*.8); if (a < .08) discard;
    vec3 c = mix(vTone.rgb, max(vTone.rgb, vec3(.56,.55,.54)), vMore.x*uOld); float pale = clamp(max(c.r, max(c.g, c.b))*1.15, 0., 1.)*(1.-uCurl*.8*step(vTone.a,.75));
    float shade = mix(mix(mix(uRootDark, .82, pale), .94, vMore.w*.85), 1.08, smoothstep(-.05, .7, vTuft.y))*mix(mix(.58+.84*h.r, .84+.32*h.r, pale), .90+.20*h.r, vMore.w*.75)*mix(.84+.32*fract(vTone.a*13.7), .95+.10*fract(vTone.a*13.7), vMore.w);
    c *= mix(shade, .94+.05*h.r+.05*smoothstep(-.05, .7, vTuft.y)+.04*fract(vTone.a*13.7), sleek*.9)*(1.-uWetDog*.45);
    c = mix(c, vec3(.84,.88,.95), uSnowy*smoothstep(.15,.75,vMore.z)*smoothstep(.35,.8,vTuft.y)*step(.45,fract(vTone.a*5.3)));
    strandLit = h.r; diffuseColor = vec4(c, a); }`,
  fNormal: 'normal = normalize(vNormal);',
  fLight: `{ vec3 L = directLight.direction, V = normalize(vViewPosition), T = normalize(vStrand), sunC = directLight.color*RECIPROCAL_PI; float nl = dot(normal, L), tip = smoothstep(.1, 1., vTuft.y), sleek = vMore.w*uSleek;
    float wrap = max(0., (nl+.5)/1.5) - max(0., nl), through = pow(max(dot(V, -L), 0.), 3.)*(1.-max(dot(normal, V), 0.));
    float glowy = clamp(diffuseColor.g*1.2, 0., 1.); reflectedLight.directDiffuse += sunC*diffuseColor.rgb*(wrap*(.42+.4*glowy) + through*tip*2.2*(1.-.7*sleek));
    float along = dot(T, normalize(L+V)), shine = pow(max(1.-along*along, 0.), 22.)*(.5+.5*nl)*vMore.y*(1.+uWetDog);
    reflectedLight.directDiffuse += mix(sunC, vec3(dot(sunC, vec3(.333))), .55)*(diffuseColor.rgb*.9+.035)*shine*(1.-.55*vMore.w)*(1.-.65*sleek);
    // hair also mirrors a little of the sky, which is what gives a black coat its shape
    float own = mix(2.*strandLit*(.7 + .6*fract(vTone.a*13.7)), .9, vMore.w*.7)*smoothstep(-.1, .55, vTuft.y), deep = 1.-smoothstep(.03, .30, max(diffuseColor.r, diffuseColor.g));
    reflectedLight.directDiffuse += sunC*vec3(1.,.95,.90)*pow(max(1.-along*along, 0.), 14.)*max(0., (nl+.25)/1.25)*own*deep*vMore.y*.055;
    #if NUM_HEMI_LIGHTS > 0
      vec3 up = normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz); float open = .5+.5*dot(normal, up), lie = dot(T, normalize(up+V)), band = pow(max(1.-lie*lie, 0.), 5.), edge = pow(1.-max(dot(normal, V), 0.), 3.);
      reflectedLight.indirectDiffuse += mix(hemisphereLights[0].groundColor, hemisphereLights[0].skyColor, open)*RECIPROCAL_PI*(.2 + band*open + edge)*own*vMore.y*mix(.05, .080, deep);
    #endif
  }`,
});
function hairMesh(geo, tone, skin) {
  const m = new THREE.SkinnedMesh(geo, hairMat(tone)); m.frustumCulled = false; m.receiveShadow = true; m.castShadow = false; m.bind(skin.skeleton, skin.bindMatrix); m.tone = tone; return m;
}
/* Use only a share of the tufts, each a little wider, so far away animals cost less. */
function thinHair(m, share) { share = clamp(share, .02, 1); const g = m.geometry, n = Math.max(1, Math.round(g.full * share)); if (g.instanceCount === n) return; g.instanceCount = n; m.tone.uWide.value = Math.min(3.2, Math.pow(share, -.52)); }

/* Make cloth follow the body: every point of it moves with the nearest spot of skin (paw: of his left front leg). */
function stickTo(geo, skin, mat, body, paw = false) {
  const P = geo.attributes.position, n = P.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), key = paw ? 'nearPaw' : 'nearBody', near = skin[key] || (skin[key] = nearestOn(skin, 1, v => (paw ? (skin.part[v] === 7 || skin.part[v] === 8) && skin.position[v * 3] > 0 : skin.part[v] <= 2)));
  for (let i = 0; i < n; i++) { const best = near(P.getX(i), P.getY(i), P.getZ(i)); for (let j = 0; j < 4; j++) { si[i * 4 + j] = skin.skinIndex[best * 4 + j]; sw[i * 4 + j] = skin.skinWeight[best * 4 + j]; } }
  geo.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); const m = new THREE.SkinnedMesh(geo, mat); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.bind(body.skeleton, body.bindMatrix); return m;
}
