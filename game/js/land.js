'use strict';
/* The valley. One map is used for the whole story.
   North is -z. Home is in the south, the river gorge runs across the middle,
   and the high country is in the north. All sizes are in meters. */

const HALF = 420, CELL = 3, CELLS = (HALF * 2) / CELL, ROW = CELLS + 1;

/* ---- the river ---- */
const riverZ = x => -22 + 20 * Math.sin(x * .0115 + .4) + 8 * Math.sin(x * .033 + 1);
const riverY = x => 2.5 - x * .006;                              // height of the water
const riverOpen = x => Math.max(smooth(120, 190, x), smooth(-300, -345, x));   // 0 = deep gorge, 1 = shallow banks
const riverHalf = x => lerp(6.4, 12, riverOpen(x)) - 2.4 * Math.exp(-(((x + 205) / 16) ** 2));
const bankY = x => riverY(x) + lerp(12.5, 1.4, riverOpen(x));

/* ---- places the story uses ---- */
const PLACE = {
  home: { x: 0, z: 262 }, porch: { x: 0, z: 254.6 }, yard: { x: 1, z: 242 },
  barn: { x: 44, z: 262 }, pen: { x: 38, z: 222 }, pond: { x: -58, z: 212 },
  hill: { x: -128, z: 150 },
  bridge: { x: 14, z: riverZ(14) },
  log: { x: -205, z: riverZ(-205) },
  beach: { x: 208, z: riverZ(208) - 17 },
  draw: { x: -96, z: -172 },
  oldCabin: { x: 40, z: -206 }, tarn: { x: 78, z: -176 },
  lookout: { x: 150, z: -232 },
  camp: { x: 218, z: -252 }, corral: { x: 240, z: -262 },
  ford: { x: 262, z: riverZ(262) },
};

/* ---- trails: [points, how worn they look 0..1] ---- */
const gorge = (x, s, off) => [x, riverZ(x) + s * (riverHalf(x) + off)];
const TRAIL = {
  north: softLine([[0, 250], [1, 240], [2, 224], [-9, 190], [5, 150], [24, 118], [12, 86], [-14, 54], [0, 26], [14, riverZ(14) + 15], [14, riverZ(14) + 8]]),
  hill: softLine([[1, 240], [-26, 232], [-66, 226], [-92, 200], [-110, 172], [-125, 156]]),
  pen: softLine([[1, 240], [16, 236], [26, 224], [30, 222]]),
  barn: softLine([[1, 240], [22, 246], [38, 252]]),
  high: softLine([[14, riverZ(14) - 8], [12, -40], [-4, -78], [22, -128], [34, -165], [40, -194]]),
  ridge: softLine([[40, -194], [70, -210], [112, -226], [150, -234], [184, -243], [206, -248]]),
  out: softLine([[236, -244], [252, -210], [246, -160], [262, -104], [262, riverZ(262) - 14], [260, riverZ(262) + 16], [232, 40], [196, 92], [140, 146], [96, 190], [60, 222], [46, 222]]),
  west: softLine([[6, 22], [-34, 38], [-84, 24], [-140, 26], [-186, -4], gorge(-205, 1, 4)]),
  search: softLine([gorge(208, -1, 8), [176, -40], [120, -34], [66, -34], [14, riverZ(14) - 14], [-30, -44], [-66, -78], [-74, -128], [-62, -160], [-74, -170]]),
  carry: softLine([[-74, -170], [-40, -176], [-6, -190], [22, -204], [36, -200]]),
};
const WORN = [[TRAIL.north, 1], [TRAIL.hill, .75], [TRAIL.pen, .8], [TRAIL.barn, .8], [TRAIL.high, .55], [TRAIL.ridge, .5]];

/* ---- flat spots for buildings and camps: x, z, size ---- */
const FLATS = [
  [0, 256, 24], [44, 262, 18], [38, 222, 26], [40, -206, 16], [218, -252, 26], [240, -262, 20], [78, -176, 15], [150, -234, 7], [-128, 150, 7], [208, riverZ(208) - 17, 9],
];

const DRAW = [[-116, -174], [-100, -171], [-84, -172], [-70, -168]];     // the gully where the dog gets stuck

function bareLand(x, z) {
  let h = 4 + layered(x * .0062 + 3.1, z * .0062 - 7.7, 4) * 17 + layered(x * .023, z * .023, 3) * 2.6;
  h += smooth(60, -330, z) * 30;
  const r = Math.hypot(x, z) / HALF;
  const crag = 1 - Math.abs(layered(x * .011 + 40, z * .011, 4));
  h += smooth(.82, 1.1, r) * (34 + 62 * crag * crag);
  const meadow = 1 - smooth(74, 156, Math.hypot(x * .8, z - 205));       // home meadow
  h = lerp(h, 4 + layered(x * .02 + 9, z * .02, 3) * 1.3, meadow * .96);
  h += 14 * Math.exp(-((x + 128) ** 2 + (z - 150) ** 2) / (2 * 25 * 25));  // the hill with the lone tree
  const o = riverOpen(x), d = Math.abs(z - riverZ(x)), by = bankY(x);
  h = lerp(by + layered(x * .03, z * .03, 2) * .8, h, smooth(26, 92, d));
  const wall = smooth(riverHalf(x), riverHalf(x) + lerp(5, 15, o), d);
  return lerp(riverY(x) - lerp(2.6, .55, o), h, wall);
}
const flatY = FLATS.map(([x, z]) => bareLand(x, z)); flatY[9] = riverY(208) + .34;   // the gravel bar where the river spits him out stays dry

function shapeLand(x, z) {
  let h = bareLand(x, z);
  FLATS.forEach(([fx, fz, r], i) => {
    const d = far(x, z, fx, fz);
    if (d < r * 1.7) h = lerp(flatY[i], h, smooth(r * .72, r * 1.7, d));
  });
  const pd = far(x, z, PLACE.pond.x, PLACE.pond.z) + noise(x * .12, z * .12) * 2.2;
  h -= 1.25 * (1 - smooth(8, 17, pd));
  const td = far(x, z, PLACE.tarn.x, PLACE.tarn.z);
  h -= 1.1 * (1 - smooth(9, 14, td));
  const g = alongLine(x, z, DRAW);
  if (g.d < 12) h -= 4.6 * (1 - smooth(2.6, 7.4, g.d)) * (1 - smooth(.62, 1, g.at));
  return h;
}

const heights = new Float32Array(ROW * ROW);
for (let j = 0; j < ROW; j++) for (let i = 0; i < ROW; i++) heights[j * ROW + i] = shapeLand(i * CELL - HALF, j * CELL - HALF);

/* Height of the bare ground at any spot. Matches the drawn land exactly. */
function landY(x, z) {
  const u = clamp((x + HALF) / CELL, 0, CELLS - .001), v = clamp((z + HALF) / CELL, 0, CELLS - .001);
  const i = Math.floor(u), j = Math.floor(v), fx = u - i, fz = v - j, k = j * ROW + i;
  const a = heights[k], b = heights[k + ROW], c = heights[k + 1], d = heights[k + ROW + 1];
  return fx + fz < 1 ? a + (c - a) * fx + (b - a) * fz : d + (b - d) * (1 - fx) + (c - d) * (1 - fz);
}
const PONDS = [
  { x: PLACE.pond.x, z: PLACE.pond.z, r: 17, y: landY(PLACE.pond.x, PLACE.pond.z) + .62 },
  { x: PLACE.tarn.x, z: PLACE.tarn.z, r: 14, y: landY(PLACE.tarn.x, PLACE.tarn.z) + .7 },
];

/* Floors that sit above the ground: porch, bridge, the fallen log. */
const FLOORS = [];
function addFloor(x, z, halfW, halfL, angle, y, o = {}) {
  const f = { x, z, halfW, halfL, c: Math.cos(angle), s: Math.sin(angle), y, on: true, ...o };
  FLOORS.push(f);
  return f;
}
function floorAt(x, z) {
  for (const f of FLOORS) {
    if (!f.on) continue;
    const dx = x - f.x, dz = z - f.z, lx = dx * f.c - dz * f.s, lz = dx * f.s + dz * f.c;
    if (Math.abs(lx) <= f.halfW && Math.abs(lz) <= f.halfL) return f;
  }
  return null;
}
let iceOn = false;                                                     // in deep winter the river and ponds hold weight
function waterY(x, z) {
  if (Math.abs(z - riverZ(x)) < riverHalf(x) + 12) return riverY(x);
  for (const p of PONDS) if (far(x, z, p.x, p.z) < p.r) return p.y;
  return -999;
}
function groundY(x, z) {
  const f = floorAt(x, z);
  if (f) return typeof f.y === 'function' ? f.y(x, z) : f.y;
  const h = landY(x, z);
  if (!iceOn) return h;
  const w = waterY(x, z);
  return w > h ? w : h;
}
const waterDepth = (x, z) => (iceOn || floorAt(x, z) ? 0 : Math.max(0, waterY(x, z) - landY(x, z)));

/* ---- what covers the ground: worn trail, woods, meadow, water ---- */
const riverGap = (x, z) => Math.abs(z - riverZ(x)) - riverHalf(x);
const CLEAR = [                                                         // no trees here: x, z, size
  [0, 256, 40], [44, 258, 34], [38, 222, 38], [-128, 150, 26], [40, -206, 17], [218, -252, 30], [240, -262, 26], [78, -176, 19], [150, -236, 13], [208, riverZ(208) - 17, 13],
];
const MASK = 512, MASK_SIZE = HALF * 2 / MASK;
/* How far each spot is from a set of trails, worked out once and stored in a grid. */
function trailMap(trails, reach) {
  const map = new Float32Array(MASK * MASK).fill(reach);
  for (const [pts, worn] of trails) for (let n = 0; n < pts.length - 1; n++) {
    const [ax, az] = pts[n], [bx, bz] = pts[n + 1], dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1;
    const cell = v => (v + HALF) / MASK_SIZE - .5;
    const i0 = Math.max(0, Math.floor(cell(Math.min(ax, bx) - reach))), i1 = Math.min(MASK - 1, Math.ceil(cell(Math.max(ax, bx) + reach)));
    const j0 = Math.max(0, Math.floor(cell(Math.min(az, bz) - reach))), j1 = Math.min(MASK - 1, Math.ceil(cell(Math.max(az, bz) + reach)));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = (i + .5) * MASK_SIZE - HALF, z = (j + .5) * MASK_SIZE - HALF, t = clamp(((x - ax) * dx + (z - az) * dz) / l2);
      const d = Math.hypot(x - ax - dx * t, z - az - dz * t) + (1 - worn) * 1.6, k = j * MASK + i;
      if (d < map[k]) map[k] = d;
    }
  }
  return map;
}
const allTrails = trailMap(Object.values(TRAIL).map(t => [t, 1]), 12);
const trailGap = (x, z) => allTrails[clamp(Math.floor((z + HALF) / MASK_SIZE), 0, MASK - 1) * MASK + clamp(Math.floor((x + HALF) / MASK_SIZE), 0, MASK - 1)];
function woods(x, z) {
  let w = .5 + layered(x * .012 + 5, z * .012 + 2, 3) * .95;
  w = Math.max(w, 1.05 * smooth(8, 24, z) * (1 - smooth(96, 122, z)) * (1 - smooth(190, 240, x)));   // the belt of woods north of home
  w *= smooth(60, 124, Math.hypot(x * .8, z - 205));
  w *= 1 - .75 * smooth(170, 215, x) * smooth(-90, -40, z) * (1 - smooth(150, 200, z));             // open country on the east side
  for (const [cx, cz, r] of CLEAR) w *= smooth(r * .8, r * 1.25, far(x, z, cx, cz));
  w *= smooth(2, 9, riverGap(x, z));
  return clamp(w);
}

const maskData = new Uint8Array(MASK * MASK * 4);
(() => {
  const worn = trailMap(WORN, 12);
  for (let j = 0; j < MASK; j++) for (let i = 0; i < MASK; i++) {
    const x = (i + .5) / MASK * HALF * 2 - HALF, z = (j + .5) / MASK * HALF * 2 - HALF, k = (j * MASK + i) * 4;
    let trail = worn[j * MASK + i];
    for (const [fx, fz, r] of [[0, 246, 5], [44, 249, 5], [40, -196, 4], [214, -248, 9], [30, 222, 2]]) trail = Math.min(trail, Math.max(0, far(x, z, fx, fz) - r) + .5);
    let wet = clamp(riverGap(x, z) / 14);
    for (const p of PONDS) wet = Math.min(wet, clamp((far(x, z, p.x, p.z) - p.r + 5) / 14));
    maskData[k] = trail / 12 * 255;
    maskData[k + 1] = woods(x, z) * 255;
    const slope = Math.hypot(landY(x + 1.5, z) - landY(x - 1.5, z), landY(x, z + 1.5) - landY(x, z - 1.5)) / 3;
    maskData[k + 2] = clamp(.5 + layered(x * .03 + 31, z * .03, 3), .2, 1) * (1 - smooth(.55, .85, slope)) * 255;   // 0 = too steep for grass
    for (const [fx, fz, w, l] of [[0, 258, 5.4, 6.4], [45, 264, 6.6, 7.4], [40, -206, 4.4, 3.8], [14, 10.6, 2, 2.2], [14, -17.4, 2, 2.2]]) if (Math.abs(x - fx) < w && Math.abs(z - fz) < l) maskData[k + 2] = 0;   // no grass under the buildings
    maskData[k + 3] = wet * 255;
  }
})();
U.uMask.value = new THREE.DataTexture(maskData, MASK, MASK, THREE.RGBAFormat, THREE.UnsignedByteType);
U.uMask.value.magFilter = U.uMask.value.minFilter = THREE.LinearFilter;
U.uMask.value.needsUpdate = true;
U.uHeights.value = new THREE.DataTexture(heights, ROW, ROW, THREE.RedFormat, THREE.FloatType);
U.uHeights.value.needsUpdate = true;

/* The height of the bare ground, worked out inside a drawing program. Used by the grass and the water. */
const GLSL_LAND = `uniform highp sampler2D uHeights;
      float hAt(ivec2 c){ return texelFetch(uHeights, clamp(c, ivec2(0), ivec2(${ROW - 1})), 0).r; }
      float landAt(vec2 p){ vec2 g=(p+${HALF.toFixed(1)})/${CELL.toFixed(1)}; ivec2 c=ivec2(floor(g)); vec2 f=fract(g);
        float a=hAt(c), b=hAt(c+ivec2(0,1)), e=hAt(c+ivec2(1,0)), d=hAt(c+ivec2(1,1));
        return f.x+f.y<1. ? a+(e-a)*f.x+(b-a)*f.y : d+(b-d)*(1.-f.x)+(e-d)*(1.-f.y); }`;

/* The same coloring is used by the ground and by the grass growing on it, so they blend. */
const GLSL_GROUND = `
uniform sampler2D uMask;
uniform vec3 uGrassA, uGrassB, uDirt, uForest, uRock;
vec4 groundMask(vec2 p){ return texture2D(uMask, p/${(HALF * 2).toFixed(1)} + .5); }
vec3 groundColor(vec2 p, vec4 m, out float grassy){
  float big = softNoise(p*.045), mid = softNoise(p*.33+7.), fine = softNoise(p*2.1);
  vec3 c = mix(uGrassA, uGrassB, clamp(big*.75 + mid*.45 - .1, 0., 1.));
  c *= .9 + .2*fine;
  float wood = smoothstep(.35, .8, m.g + (mid-.5)*.3);
  c = mix(c, uForest*(.8+.4*fine), wood*.82);
  float trail = 1. - smoothstep(.5, 1.35, m.r*12. + (softNoise(p*1.3)-.5)*1.3);
  c = mix(c, uDirt*(.82+.36*fine), trail*.92);
  float shore = 1. - smoothstep(.02, .3, m.a + (mid-.5)*.14);
  c = mix(c, uDirt*.9, shore*.7);
  grassy = (1.-wood*.72)*(1.-trail)*(1.-shore);
  return c;
}`;

/* Draw the land in square pieces so the hidden ones can be skipped.
   Flat ground is grass, earth or rippled snow. Steep ground is broken rock, with snow only where it can hold. */
function buildLand(scene) {
  const mat = paint(new THREE.MeshLambertMaterial(), {
    key: 'land', uniforms: { uRockTile: { value: TILES.rock() }, uDrift: { value: TILES.drift() }, uSoil: { value: TILES.soil() } },
    fHead: `${GLSL_GROUND}${GLSL_SIDES} uniform sampler2D uRockTile, uDrift, uSoil;
      vec3 lean(sampler2D t, vec2 p, mat2 m){ vec2 g = (texture2D(t, m*p).xy-.5)*2.*m; g /= length(m[0]); return vec3(g.x, 0., g.y); }
      vec3 tilt(vec3 n, vec3 g, float k){ return normalize(n - k*(g - n*dot(g, n))); }`,
    fNormal: `
      float white = 0.; {
      vec3 un = normalize((vec4(normal,0.)*viewMatrix).xyz), n = un; vec2 p = vGround.xz; float away = length(vViewPosition), close = 1.-smoothstep(20., 90., away);
      vec4 gm = groundMask(p); float gy; vec3 c = groundColor(p, gm, gy); vec4 so = texture2D(uSoil, p*.31), so2 = texture2D(uSoil, p*.071+.37);
      vec4 so3 = texture2D(uSoil, p*1.33+.21); float tight = 1.-smoothstep(5., 17., away); float bare = max(1.-gy, (1.-smoothstep(.02,.16,gm.b + (softNoise(p*1.7)-.5)*.10))*smoothstep(.84,.95,un.y)*.8); c = mix(c, uDirt*.8, (bare-(1.-gy))*.75); c *= mix(mix(.70+.62*so.a, 1., .35)*(.72+.56*so2.a), .62+.75*mix(so.b, so2.b, .35), bare); c *= 1.-.30*smoothstep(.35,.9,gm.g); c *= 1.-.20*(1.-bare);
      c *= 1.+(so3.b-.5)*.75*tight*mix(.35,1.,bare); n = tilt(n, lean(uSoil, p, mat2(.31)), .55*bare*close); if (tight > .01) n = tilt(n, lean(uSoil, p, mat2(1.33)), .42*tight*mix(.3,1.,bare));
      float cliff = smoothstep(.80, .66, un.y + (softNoise(p*.8)-.5)*.10), relief = .5; vec3 rn = un;
      if (cliff > .004) {
        vec2 a = layTile(uRockTile, vGround*vec3(.019,.0095,.019)+vec3(0.,softNoise(p*.03)*.35,0.), rn, 1.0), b = layTile(uRockTile, vGround*vec3(.071,.045,.071)+.2, rn, .85), d = layTile(uRockTile, vGround*.31+.6, rn, .5*close); relief = a.x*.5+b.x*.35+d.x*.15;
        float band = softNoise(vec2(vGround.y*.42 + softNoise(p*.05)*4., dot(p, vec2(.05))));
        vec3 rock = uRock*(.32+.74*relief)*(.62+.42*a.y+.38*b.y)*(.86+.28*band); rock = mix(rock, rock*vec3(.86,.95,1.10), softNoise(p*.09+vGround.y*.05)*.7); c = mix(c, rock, cliff); n = normalize(mix(n, rn, cliff));
      }
      // snow: patches when there is little of it, everything but the steep faces when there is a lot
      float patchy = softNoise(p*.21)*.55 + softNoise(p*.9+5.)*.30 + softNoise(p*3.1)*.15, cover = smoothstep(1.-uSnow*2., 1.14-uSnow*2., patchy);
      float ledge = softNoise(vec2(vGround.y*.30 + softNoise(p*.07)*4., dot(p, vec2(.021,.027)))), chute = softNoise(p*.085+9.);
      float hold = un.y + (rn.y-un.y)*.40 + (ledge-.5)*.10 + (chute-.5)*.34 + (softNoise(p*.31)-.5)*.12 + (.5-relief)*.20; white = cover*smoothstep(.76-.25*uSnow, .87-.25*uSnow, hold);
      float path = 1.-smoothstep(.4, 1.5, gm.r*12. + (softNoise(p*1.3)-.5)*1.3); white *= 1.-path*mix(.85, .22, smoothstep(.55,1.,uSnow))*smoothstep(.34,.62,softNoise(p*2.3)*.6+so.b*.5);
      if (white > .004) {
        float calm = smoothstep(.25,.8,softNoise(p*.031+2.)), k = mix(.18, 1., calm); vec3 g = lean(uDrift, p, mat2(.034,.021,-.021,.034))*mix(.55,1.1,k) + lean(uDrift, p, mat2(.122,.071,-.071,.122))*.62*k + lean(uDrift, p, mat2(.52,-.31,.31,.52))*.34*close*mix(.5,1.,k);
        vec3 sn = tilt(normalize(mix(un, n, .25)), g, .46); vec4 fine = texture2D(uDrift, p*.9);
        vec3 sc = uSnowTint*(.965+.06*(fine.a-.5)*close)*(1.-.13*smoothstep(.3,.9,gm.g)*(.5+.5*softNoise(p*.6))); sc *= 1.-.16*path*smoothstep(.35,.6,softNoise(p*4.1));
        c = mix(c, sc, white); n = normalize(mix(n, sn, white));
      }
      diffuseColor.rgb = c; normal = normalize((viewMatrix*vec4(n,0.)).xyz); }`,
    fLight: `
      #if NUM_DIR_LIGHTS > 0
        { float d = length(vViewPosition); if (white > .5 && d < 34.) {                 // sparkles in sunlit snow
          float s = 95./exp2(floor(log2(max(d, 1.)))); vec2 q = vGround.xz*s, cell = floor(q); float h = hash1(cell*.137), turn = fract(h*61. + dot(normalize(vViewPosition), vec3(13.,9.,17.)));
          float glint = step(.962, h)*smoothstep(.86, 1., turn)*smoothstep(.42,.12,length(fract(q)-.5)); totalEmissiveRadiance += directLight.color*glint*.42*smoothstep(34., 12., d); } }
      #endif`,
  });
  const per = 40, group = new THREE.Group();
  for (let cz = 0; cz < CELLS; cz += per) for (let cx = 0; cx < CELLS; cx += per) {
    const pos = [], nor = [], idx = [], n = per + 1;
    for (let j = 0; j <= per; j++) for (let i = 0; i <= per; i++) {
      const gi = cx + i, gj = cz + j, H = (a, b) => heights[clamp(b, 0, CELLS) * ROW + clamp(a, 0, CELLS)];
      pos.push(gi * CELL - HALF, H(gi, gj), gj * CELL - HALF);
      const v = new V3(H(gi - 1, gj) - H(gi + 1, gj), CELL * 2, H(gi, gj - 1) - H(gi, gj + 1)).normalize();
      nor.push(v.x, v.y, v.z);
      if (i < per && j < per) { const a = j * n + i, b = a + n; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setIndex(idx);
    const m = new THREE.Mesh(g, mat);
    m.receiveShadow = true;
    group.add(m);
  }
  scene.add(group);
  return group;
}

/* ---- things you can bump into ---- */
const BIN = 8, bins = new Map();
const binKey = (x, z) => Math.floor(x / BIN) * 4096 + Math.floor(z / BIN);
const SOLIDS = [];
/* A round solid such as a tree or rock. h is how tall it is, for hiding behind. */
function addRound(x, z, r, h = 5, o = {}) {
  const s = { x, z, r, h, on: true, ...o };
  SOLIDS.push(s);
  for (let i = Math.floor((x - r) / BIN); i <= Math.floor((x + r) / BIN); i++) for (let j = Math.floor((z - r) / BIN); j <= Math.floor((z + r) / BIN); j++) {
    const k = i * 4096 + j;
    if (!bins.has(k)) bins.set(k, []);
    bins.get(k).push(s);
  }
  return s;
}
/* A straight solid such as a fence or wall. */
const WALLS = [];
function addWall(x1, z1, x2, z2, o = {}) {
  const w = { x1, z1, x2, z2, r: .16, h: 1.2, on: true, ...o };
  WALLS.push(w);
  return w;
}
const nearBins = (x, z, fn) => {
  const a = Math.floor(x / BIN), b = Math.floor(z / BIN);
  for (let i = a - 1; i <= a + 1; i++) for (let j = b - 1; j <= b + 1; j++) { const l = bins.get(i * 4096 + j); if (l) for (const s of l) if (s.on) fn(s); }
};
/* Push a moving thing out of anything solid. */
function unstick(p, r, o = {}) {
  let hit = false;
  nearBins(p.x, p.z, s => {
    if (o.small && s.small) return;                                    // a dog fits through gaps a man can't
    const dx = p.x - s.x, dz = p.z - s.z, d = Math.hypot(dx, dz), min = r + s.r;
    if (d < min && d > 1e-5) { p.x = s.x + dx / d * min; p.z = s.z + dz / d * min; hit = true; }
  });
  for (const w of WALLS) {
    if (!w.on || (o.small && w.small)) continue;
    const dx = w.x2 - w.x1, dz = w.z2 - w.z1, t = clamp(((p.x - w.x1) * dx + (p.z - w.z1) * dz) / (dx * dx + dz * dz));
    const cx = p.x - w.x1 - dx * t, cz = p.z - w.z1 - dz * t, d = Math.hypot(cx, cz), min = r + w.r;
    if (d < min && d > 1e-5) { p.x = w.x1 + dx * t + cx / d * min; p.z = w.z1 + dz * t + cz / d * min; hit = true; }
  }
  return hit;
}
/* Is the straight line between two spots blocked by a tree, rock, building or hill? */
function sightBlocked(ax, ay, az, bx, by, bz) {
  const d = far(ax, az, bx, bz), n = Math.ceil(d / 3), seen = new Set();
  for (let i = 1; i < n; i++) {
    const t = i / n, x = lerp(ax, bx, t), z = lerp(az, bz, t), y = lerp(ay, by, t);
    if (landY(x, z) > y) return true;
    const l = bins.get(binKey(x, z));
    if (l) for (const s of l) {
      if (!s.on || seen.has(s)) continue;
      seen.add(s);
      const u = clamp(((s.x - ax) * (bx - ax) + (s.z - az) * (bz - az)) / (d * d));
      if (u * d < 1.2 || (1 - u) * d < .6) continue;
      if (far(s.x, s.z, lerp(ax, bx, u), lerp(az, bz, u)) < s.r + .1 && landY(s.x, s.z) + s.h > lerp(ay, by, u)) return true;
    }
  }
  for (const w of WALLS) {                                             // houses and other tall walls
    if (!w.on || w.h < 1.9 || !crossing(ax, az, bx, bz, w)) continue;
    return true;
  }
  return false;
}
function crossing(ax, az, bx, bz, w) {
  const side = (px, pz, qx, qz, rx, rz) => (qx - px) * (rz - pz) - (qz - pz) * (rx - px);
  return side(ax, az, bx, bz, w.x1, w.z1) * side(ax, az, bx, bz, w.x2, w.z2) < 0 && side(w.x1, w.z1, w.x2, w.z2, ax, az) * side(w.x1, w.z1, w.x2, w.z2, bx, bz) < 0;
}
/* Move someone, stopping them at cliffs, deep water and solid things. */
function walkTo(p, nx, nz, r, o = {}) {
  const y0 = groundY(p.x, p.z), d = far(p.x, p.z, nx, nz);
  if (d < 1e-6) return;
  const ok = (x, z) => {
    const reach = .45, k = reach / Math.max(far(p.x, p.z, x, z), 1e-5), rise = groundY(p.x + (x - p.x) * k, p.z + (z - p.z) * k) - y0;
    if (Math.abs(rise) > (o.climb || .62)) return false;
    return waterDepth(x, z) < (o.wade || .75) || waterDepth(x, z) < waterDepth(p.x, p.z);
  };
  if (ok(nx, nz)) { p.x = nx; p.z = nz; }
  else if (ok(nx, p.z)) p.x = nx;
  else if (ok(p.x, nz)) p.z = nz;
  unstick(p, r, o);
  p.x = clamp(p.x, -HALF + 30, HALF - 30); p.z = clamp(p.z, -HALF + 30, HALF - 30);
}
