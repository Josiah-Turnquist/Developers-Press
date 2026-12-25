'use strict';
/* Trees, bushes, rocks and grass. */

const COLOR = {
  bark: 0x5b4636, pineDark: 0x2c4a34, pineMid: 0x3a6040, aspenBark: 0xd9d6c8, aspenMark: 0x3a352e,
  rock: 0x8a857b, sage: 0x7d8f74, log: 0x6e5641, stump: 0x9c7a55,
};

function pineShape(seed, near) {
  const k = new Kit(seed), r = k.r, tiers = near ? 6 : 3, points = near ? 9 : 5;
  k.pole([0, -.4, 0], [0, 3, 0], .24, .17, COLOR.bark, near ? 6 : 4);
  for (let t = 0; t < tiers; t++) {
    const u = t / (tiers - 1), y = lerp(1.7, 7.6, u), rad = lerp(2.25, .62, u) * (.88 + r() * .24), tall = lerp(2.7, 1.9, u) * (near ? 1 : 1.35);
    const ring = [], turn = r() * TAU, lean = [(r() - .5) * .3, (r() - .5) * .3];
    for (let i = 0; i < points * 2; i++) {
      const a = turn + i / (points * 2) * TAU, out = i % 2 ? .66 : 1 + (r() - .5) * .22, drop = i % 2 ? .3 : -.12 - r() * .22;
      ring.push([Math.cos(a) * rad * out + lean[0] * .4, y + drop, Math.sin(a) * rad * out + lean[1] * .4]);
    }
    const top = [lean[0] * .2, y + tall, lean[1] * .2], under = [0, y + .75, 0];
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i], b = ring[(i + 1) % ring.length], tone = tmpC.set(COLOR.pineDark).lerp(new THREE.Color(COLOR.pineMid), u * .7 + r() * .3).getHex();
      k.face([top, b, a], tone, { vary: .2 });
      if (near) k.face([under, a, b], 0x1c3325, { vary: .05 });
    }
  }
  return k.shape();
}
function aspenTrunk(seed, near) {
  const k = new Kit(seed), r = k.r;
  let p = [0, -.3, 0];
  for (let i = 0; i < 6; i++) {
    const q = [p[0] + (r() - .5) * .22, p[1] + 1.25, p[2] + (r() - .5) * .22];
    k.pole(p, q, .17 - i * .021, .15 - i * .021, i % 2 && near ? 0xc4c0b0 : COLOR.aspenBark, near ? 6 : 4, { vary: .06 });
    if (near && i < 5) k.pole([q[0], q[1] - .3, q[2]], [q[0], q[1] - .22, q[2]], .165 - i * .021, .165 - i * .021, COLOR.aspenMark, 6);
    if (i > 1) for (let b = 0; b < 2; b++) {
      const a = r() * TAU, l = 1.3 - i * .12;
      k.pole(q, [q[0] + Math.cos(a) * l, q[1] + .7 + r() * .4, q[2] + Math.sin(a) * l], .045, .015, 0xb9b4a2, 4);
    }
    p = q;
  }
  return k.shape();
}
function aspenLeaves(seed, near) {
  const k = new Kit(seed), r = k.r, n = near ? 15 : 6;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1), a = i * 2.4 + r(), wide = Math.sin(.35 + u * 2.5), out = (near ? 1.25 : .85) * wide;
    const s = (near ? .88 : 1.5) * lerp(1, .62, u) * (.85 + r() * .3);
    k.lump(s, 0xffffff, Math.cos(a) * out, lerp(3, 7.5, u), Math.sin(a) * out, { detail: near ? 1 : 0, flat: .86, vary: .3, rough: .42, shadeY: [.66, 1.12, -.9, .8] });
  }
  return k.shape();
}
function rockShape(seed) {
  const k = new Kit(seed);
  k.lump(1, COLOR.rock, 0, .25, 0, { detail: 1, flat: .72, rough: .5, vary: .1 });
  return k.shape();
}
function bushShape(seed) {
  const k = new Kit(seed), r = k.r;
  for (let i = 0; i < 3; i++) k.lump(.3 + r() * .12, 0x8a8a8a, (r() - .5) * .55, .2 + r() * .1, (r() - .5) * .55, { detail: 0, flat: .8, vary: .2 });
  for (let i = 0; i < 46; i++) {
    const a = i * 2.4 + r(), up = .25 + r() * .75, out = Math.sqrt(1 - up * up * .8), l = .62 + r() * .34, w = .085 + r() * .05;
    const x = Math.cos(a) * out, z = Math.sin(a) * out, bx = x * .18, bz = z * .18, sx = -Math.sin(a) * w, sz = Math.cos(a) * w;
    const tip = [bx + x * l, .12 + up * l * .95, bz + z * l], mid = [bx + x * l * .55, .12 + up * l * .6, bz + z * l * .55];
    k.face([[bx, .1, bz], [mid[0] + sx, mid[1], mid[2] + sz], tip, [mid[0] - sx, mid[1], mid[2] - sz]], 0xffffff, { vary: .5 });
  }
  return k.shape();
}
/* The big old cottonwood on the hill. The story starts and ends under it. */
function loneTree() {
  const k = new Kit(5), r = k.r, tips = [];
  const grow = (a, dir, len, rad, depth) => {
    const b = [a[0] + dir[0] * len, a[1] + dir[1] * len, a[2] + dir[2] * len];
    k.pole(a, b, rad, rad * .68, 0x6f5c49, depth > 2 ? 9 : 6, { vary: .12 });
    if (depth === 0) { tips.push(b); return; }
    const n = depth > 2 ? 4 : 2 + (r() < .6);
    for (let i = 0; i < n; i++) {
      const t = i / n * TAU + r() * 1.3, spread = .55 + r() * .4;
      const d = new V3(dir[0] + Math.cos(t) * spread, dir[1] * .72 + .28, dir[2] + Math.sin(t) * spread).normalize();
      grow(b, [d.x, d.y, d.z], len * (.7 + r() * .12), rad * .62, depth - 1);
    }
  };
  grow([0, -.5, 0], [.05, 1, .02], 3.3, .62, 3);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3; k.pole([Math.cos(a) * .3, .5, Math.sin(a) * .3], [Math.cos(a) * 1.35, -.25, Math.sin(a) * 1.35], .3, .1, 0x66543f, 5); }
  const l = new Kit(6);
  tips.forEach(t => { for (let i = 0; i < 2; i++) l.lump(1.15 + l.r() * .7, 0xffffff, t[0] + (l.r() - .5) * 1.3, t[1] + (l.r() - .3) * 1, t[2] + (l.r() - .5) * 1.3, { detail: 1, flat: .78, vary: .3, rough: .4, shadeY: [.62, 1.12, -1, .9] }); });
  return { wood: k.shape(), leaves: l.shape() };
}

const SWAY = `{ float hy = max(transformed.y, 0.); float ph = 0.;
  #ifdef USE_INSTANCING
    ph = instanceMatrix[3].x*.21 + instanceMatrix[3].z*.17;
  #endif
  float w = sin(uTime*1.15+ph) + .5*sin(uTime*2.3+ph*1.7);
  transformed.x += w*uWind*SWAY_BY*hy*hy; transformed.z += cos(uTime*.9+ph)*uWind*SWAY_BY*.6*hy*hy; }`;

const plantMats = {
  pine: paint(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), { key: 'pine', snow: .96, nearFade: true, vPlace: SWAY.replace(/SWAY_BY/g, '.0022') }),
  wood: paint(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), { key: 'wood', snow: .7, nearFade: true, vPlace: SWAY.replace(/SWAY_BY/g, '.0016') }),
  leaf: paint(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), {
    key: 'leaf', snow: .5, nearFade: true, vPlace: SWAY.replace(/SWAY_BY/g, '.0016'),
    fHead: 'uniform vec3 uLeaf;', fColor: 'diffuseColor.rgb *= uLeaf;',
  }),
  bush: paint(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide }), {
    key: 'bush', snow: .85, nearFade: true, vPlace: SWAY.replace(/SWAY_BY/g, '.02'), fHead: 'uniform vec3 uBush;', fColor: 'diffuseColor.rgb *= uBush;',
  }),
  plain: paint(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), { key: 'plant-plain', snow: 1, nearFade: true }),
};

/* Many copies of one plant, grouped in squares. Close squares get the detailed shape, far ones a simple shape. */
const PLOTS = [];
const plotSize = 105;
function scatter(scene, list, near, low, mat, o = {}) {
  const groups = new Map();
  for (const it of list) {
    const k = Math.floor((it.x + HALF) / plotSize) * 100 + Math.floor((it.z + HALF) / plotSize);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(it);
  }
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(), up = new V3(0, 1, 0), out = [];
  for (const items of groups.values()) {
    const a = new THREE.InstancedMesh(near, mat, items.length);
    let cx = 0, cz = 0;
    items.forEach((it, i) => {
      q.setFromAxisAngle(up, it.turn);
      m.compose(new V3(it.x, it.y, it.z), q, new V3(it.size, it.size * (it.tall || 1), it.size));
      a.setMatrixAt(i, m);
      a.setColorAt(i, c.setScalar(it.tone || 1));
      cx += it.x / items.length; cz += it.z / items.length;
    });
    a.castShadow = o.cast !== false; a.receiveShadow = true;
    a.computeBoundingSphere();
    scene.add(a);
    let b = null;
    if (low) {
      b = new THREE.InstancedMesh(low, mat, items.length);
      b.instanceMatrix = a.instanceMatrix; b.instanceColor = a.instanceColor;
      b.boundingSphere = a.boundingSphere;
      scene.add(b);
    }
    const plot = { near: a, low: b, x: cx, z: cz, sight: o.sight || 999, leafy: !!o.leafy };
    PLOTS.push(plot); out.push(plot);
  }
  return out;
}

const TREES = [], ROCKS = [], BUSHES = [];
function buildPlants(scene) {
  const r = makeRandom(2024), pines = [[], []], aspens = [], rocks = [[], []], bushes = [];
  const gapOf = 5.6;
  for (let z = -HALF + 6; z < HALF - 6; z += gapOf) for (let x = -HALF + 6; x < HALF - 6; x += gapOf) {
    const px = x + (r() - .5) * gapOf * .95, pz = z + (r() - .5) * gapOf * .95, roll = r(), roll2 = r(), size = r(), turn = r() * TAU, tone = .82 + r() * .32;
    const w = woods(px, pz), tg = trailGap(px, pz);
    if (tg < 2.6 || CLEAR.some(([cx, cz, cr], i) => i !== 3 && i !== 8 && far(px, pz, cx, cz) < cr * .8) || Math.hypot(px, pz) > HALF * 1.12) continue;
    const y = landY(px, pz), steep = Math.hypot(landY(px + 1.5, pz) - landY(px - 1.5, pz), landY(px, pz + 1.5) - landY(px, pz - 1.5)) / 3;
    if (roll < w * w * .56 && steep < .95) {
      const grove = noise(px * .013 + 20, pz * .013) + (pz > 0 ? .12 : -.12);
      if (grove > .16 && steep < .6) {
        const s = .85 + size * .5;
        aspens.push({ x: px, y: y - .1, z: pz, size: s, tall: .95 + roll2 * .25, turn, tone });
        addRound(px, pz, .2 * s, 6, { tree: true });
      } else {
        const s = .72 + size * size * .85;
        pines[roll2 < .5 ? 0 : 1].push({ x: px, y: y - .15, z: pz, size: s, tall: 1 + roll2 * .22, turn, tone });
        addRound(px, pz, .32 * s + .06, 8, { tree: true });
      }
      TREES.push({ x: px, z: pz });
    } else if (roll > .982 || (steep > .8 && roll > .86) || (riverGap(px, pz) < 6 && riverGap(px, pz) > -3 && roll > .8)) {
      const s = .45 + size * size * 1.5 + (steep > .8 ? .5 : 0);
      if (far(px, pz, 14, riverZ(14)) < 16 || (s > 1 && woods(px, pz) < .02 && Math.hypot(px * .8, pz - 205) < 90)) continue;
      rocks[roll2 < .5 ? 0 : 1].push({ x: px, y: y - .12 * s, z: pz, size: s, tall: .8 + roll2 * .5, turn, tone });
      if (s > .7) addRound(px, pz, s * .88, s * 1.05, { rock: true });
      ROCKS.push({ x: px, z: pz, r: s });
    } else if (roll2 < .06 + .1 * (1 - w) * part(-.1, .5, noise(px * .04, pz * .04)) && steep < .7 && Math.hypot(px * .8, pz - 205) > 46) {
      bushes.push({ x: px, y: y - .05, z: pz, size: .7 + size * .9, turn, tone });
      BUSHES.push({ x: px, z: pz });
    }
  }
  scatter(scene, pines[0], pineShape(11, true), pineShape(11, false), plantMats.pine);
  scatter(scene, pines[1], pineShape(12, true), pineShape(12, false), plantMats.pine);
  scatter(scene, aspens, aspenTrunk(21, true), aspenTrunk(21, false), plantMats.wood);
  scatter(scene, aspens, aspenLeaves(22, true), aspenLeaves(22, false), plantMats.leaf, { leafy: true });
  scatter(scene, rocks[0], rockShape(31), null, plantMats.plain, { sight: 230 });
  scatter(scene, rocks[1], rockShape(33), null, plantMats.plain, { sight: 230 });
  scatter(scene, bushes, bushShape(41), null, plantMats.bush, { sight: 150 });

  const big = loneTree(), h = PLACE.hill, wood = new THREE.Mesh(big.wood, plantMats.wood), leaves = new THREE.Mesh(big.leaves, plantMats.leaf);
  for (const m of [wood, leaves]) { m.position.set(h.x, landY(h.x, h.z), h.z); m.castShadow = m.receiveShadow = true; scene.add(m); }
  addRound(h.x, h.z, .75, 8, { tree: true });
  PLOTS.push({ near: leaves, low: null, x: h.x, z: h.z, sight: 999, leafy: true });
}
let leavesOn = true;
function showPlants(cam) {
  for (const p of PLOTS) {
    const d = far(cam.x, cam.z, p.x, p.z), on = d < p.sight + 60 && (!p.leafy || leavesOn);
    if (!p.low) { p.near.visible = on; continue; }
    const close = d < G.detail.trees;
    p.near.visible = on && close; p.low.visible = on && !close;
  }
}

/* Grass only exists in a square around the camera. It is moved along as you walk, so it seems endless. */
const lawn = [];
function buildGrass(scene, count) {
  while (lawn.length) { const m = lawn.pop(); scene.remove(m); m.geometry.dispose(); }
  if (!count) return;
  sowGrass(scene, count, false);
  sowGrass(scene, Math.round(count / 14), true);
}
function sowGrass(scene, count, flower) {
  const pos = [], tip = [], blades = flower ? 0 : 5, r = makeRandom(flower ? 4 : 9), g = new THREE.InstancedBufferGeometry();
  if (flower) {
    pos.push(-.012, 0, 0, .012, 0, 0, 0, .9, 0); tip.push(0, 0, .6);
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * TAU, b = a + .5, c = a - .5;
      pos.push(0, .88, 0, Math.cos(c) * .075, .97, Math.sin(c) * .075, Math.cos(b) * .075, .97, Math.sin(b) * .075); tip.push(1.5, 2, 2);
    }
  }
  for (let b = 0; b < blades; b++) {
    const a = b / blades * TAU + r(), out = .05 + r() * .16, x = Math.cos(a) * out, z = Math.sin(a) * out, w = .026 + r() * .014, h = .55 + r() * .45, lx = Math.cos(a) * .13, lz = Math.sin(a) * .13;
    const sx = -Math.sin(a) * w, sz = Math.cos(a) * w;
    const P = [[x - sx, 0, z - sz, 0], [x + sx, 0, z + sz, 0], [x + lx * .4 - sx * .7, h * .55, z + lz * .4 - sz * .7, .55], [x + lx * .4 + sx * .7, h * .55, z + lz * .4 + sz * .7, .55], [x + lx, h, z + lz, 1]];
    for (const i of [0, 1, 2, 2, 1, 3, 2, 3, 4]) { pos.push(P[i][0], P[i][1], P[i][2]); tip.push(P[i][3]); }
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aTip', new THREE.Float32BufferAttribute(tip, 1));
  const off = new Float32Array(count * 2), rnd = new Float32Array(count * 4), side = Math.ceil(Math.sqrt(count));
  for (let i = 0; i < count; i++) {
    off[i * 2] = ((i % side) + r()) / side % 1; off[i * 2 + 1] = (Math.floor(i / side) + r()) / side % 1;
    for (let k = 0; k < 4; k++) rnd[i * 4 + k] = r();
  }
  g.setAttribute('aOff', new THREE.InstancedBufferAttribute(off, 2));
  g.setAttribute('aRnd', new THREE.InstancedBufferAttribute(rnd, 4));
  g.instanceCount = count;
  const mat = paint(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), {
    key: flower ? 'flowers' : 'grass',
    uniforms: { uSpan: { value: G.detail.grassSpan }, uAt: G.grassAt },
    vHead: `${GLSL_GROUND}
      attribute vec2 aOff; attribute vec4 aRnd; attribute float aTip;
      uniform highp sampler2D uHeights; uniform float uSpan, uFlowers, uGrassTall, uSnow; uniform vec2 uAt; uniform vec3 uPush[3]; uniform vec3 uTrim;
      varying vec3 vBlade; varying float vTip;
      float hAt(ivec2 c){ return texelFetch(uHeights, clamp(c, ivec2(0), ivec2(${ROW - 1})), 0).r; }
      float landAt(vec2 p){ vec2 g=(p+${HALF.toFixed(1)})/${CELL.toFixed(1)}; ivec2 c=ivec2(floor(g)); vec2 f=fract(g);
        float a=hAt(c), b=hAt(c+ivec2(0,1)), e=hAt(c+ivec2(1,0)), d=hAt(c+ivec2(1,1));
        return f.x+f.y<1. ? a+(e-a)*f.x+(b-a)*f.y : d+(b-d)*(1.-f.x)+(e-d)*(1.-f.y); }`,
    vNormal: 'objectNormal = vec3(0.,1.,0.);',
    vPlace: `{
      vec2 base = aOff*uSpan; vec2 w = base + uSpan*floor((uAt-base)/uSpan+.5);
      vec4 m = groundMask(w); float gy; vec3 gc = groundColor(w, m, gy);
      float edge = 1.-smoothstep(uSpan*.36, uSpan*.5, length(w-uAt));
      float patchy = .45 + .9*softNoise(w*.16+3.) ;
      float tall = gy*edge*patchy*(.5+.7*aRnd.y)*uGrassTall*(.75+.6*m.b)*smoothstep(.04,.18,m.b)*step(fract(aRnd.z*7.3), 1.-.78*smoothstep(.3,.9,uSnow));
      ${flower ? 'tall = gy*edge*(.55+.5*aRnd.y)*step(.5,uFlowers)*step(.47, m.b + (softNoise(w*.11)-.5)*.35)*step(gy*1.02, 1.03)*step(.8,gy);' : 'tall *= step(aRnd.z, .25+gy);'}
      tall *= mix(.16, 1., smoothstep(uTrim.z*.8, uTrim.z, length(w - uTrim.xy)));   // short grass in front of a close shot
      float a = aRnd.x*6.283; mat2 rot = mat2(cos(a),sin(a),-sin(a),cos(a));
      transformed.xz = rot*transformed.xz*(.7+.6*aRnd.w);
      transformed.y *= tall*.62;
      float lean = min(aTip,1.); float bend = (sin(uTime*1.7 + w.x*.35 + w.y*.22) + .6*sin(uTime*3.1 + w.x*.9))*uWind*.09 + uWind*.07;
      transformed.x += bend*lean*tall; transformed.z += bend*.5*lean*tall;
      float ly = landAt(w);
      for (int i=0;i<3;i++) { vec2 away = w - uPush[i].xz; float pd = length(away); float near = (1.-smoothstep(.15,.95,pd))*step(abs(uPush[i].y-ly),1.2);
        transformed.xz += away/max(pd,.05)*near*.42*lean*tall; transformed.y *= 1.-near*.62; }
      if (tall < .09) transformed *= 0.;
      transformed += vec3(w.x, ly-.02, w.y);
      vBlade = gc*(.62+.62*lean)*(.86+.3*aRnd.w);
      vBlade = mix(vBlade, vec3(.80,.86,.93), smoothstep(.15,.9,uSnow)*(.85-.6*lean));
      vec3 petal = aRnd.w<.35 ? vec3(.88,.62,.05) : aRnd.w<.62 ? vec3(.86,.86,.84) : aRnd.w<.86 ? vec3(.27,.25,.72) : vec3(.80,.18,.12);
      if (aTip > 1.2) vBlade = aTip > 1.8 ? petal : vec3(.72,.42,.03);
      vTip = aTip; }`,
    fHead: 'varying vec3 vBlade; varying float vTip;',
    fColor: 'diffuseColor.rgb = vBlade;',
    fNormal: 'normal = normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);',
  });
  const m = new THREE.Mesh(g, mat);
  m.frustumCulled = false; m.receiveShadow = true;
  scene.add(m); lawn.push(m);
}
