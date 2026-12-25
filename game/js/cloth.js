'use strict';
/* Clothes and gear: sheets, straps and tubes that hug a body, and one material that knows how each kind of
   cloth looks up close: wrinkles, seams, pockets, knitting, leather, canvas, skin. */

const STUFF = { skin: 0, coat: 1, pants: 2, leather: 3, knit: 4, canvas: 5, metal: 6, wool: 7, rubber: 8, waxed: 9, cotton: 10, rope: 11, plaid: 12, wood: 13, felt: 14, glow: 15 };

/* Push a point out until it rests this far above a modeled surface. */
function hug(field, q, gap, tries = 8) {
  const h = .004; for (let i = 0; i < tries; i++) { const d = field(q.x, q.y, q.z); if (d > gap) break; const g = new V3(field(q.x + h, q.y, q.z) - field(q.x - h, q.y, q.z), field(q.x, q.y + h, q.z) - field(q.x, q.y - h, q.z), field(q.x, q.y, q.z + h) - field(q.x, q.y, q.z - h)); if (g.lengthSq() < 1e-12) break; q.addScaledVector(g.normalize(), (gap - d) * .92); }
  return q;
}
/* The same, but also pulls a point in if it floats too far out, so straps lie snug. */
function snug(field, q, gap) { const h = .004; for (let i = 0; i < 10; i++) { const d = field(q.x, q.y, q.z) - gap; if (Math.abs(d) < .0004) break; const g = new V3(field(q.x + h, q.y, q.z) - field(q.x - h, q.y, q.z), field(q.x, q.y + h, q.z) - field(q.x, q.y - h, q.z), field(q.x, q.y, q.z + h) - field(q.x, q.y, q.z - h)); if (g.lengthSq() < 1e-12) break; q.addScaledVector(g.normalize(), -d * .9); } return q; }
const outOf = (field, q) => { const h = .004; return new V3(field(q.x + h, q.y, q.z) - field(q.x - h, q.y, q.z), field(q.x, q.y + h, q.z) - field(q.x, q.y - h, q.z), field(q.x, q.y, q.z + h) - field(q.x, q.y, q.z - h)).normalize(); };
/* A smooth line through a few points. */
const smoothPath = pts => { const c = new THREE.CatmullRomCurve3(pts.map(p => (p.isVector3 ? p : new V3(...p)))); return u => c.getPoint(u); };

class Cloth {
  constructor() { this.p = []; this.uv = []; this.col = []; this.kind = []; this.idx = []; }
  /* A grid of points bent into any form. f(u, v) gives the spot, u and v run from 0 to 1. size: how the pattern is scaled. */
  sheet(nu, nv, f, color, kind, o = {}) {
    const s = this.p.length / 3, c = color.isColor ? color : linear(color), [su, sv] = o.size || [1, 1], k = STUFF[kind];
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = i / nu, v = j / nv, q = f(u, v), t = o.shade ? o.shade(u, v) : 1; this.p.push(q.x, q.y, q.z); this.uv.push(u * su + (o.slant || 0) * v, v * sv); this.col.push(c.r * t, c.g * t, c.b * t); this.kind.push(k); if (i < nu && j < nv) { const A = s + i * (nv + 1) + j, B = A + nv + 1; if (o.flip) this.idx.push(A, A + 1, B, A + 1, B + 1, B); else this.idx.push(A, B, A + 1, A + 1, B, B + 1); } }
    return this;
  }
  /* A band with a little thickness that follows a path over a surface. */
  strap(path, field, wide, thick, gap, color, kind, n = 40) {
    const mid = [], out = [], side = []; for (let i = 0; i <= n; i++) { const q = path(i / n); if (field) snug(field, q, gap); mid.push(q); }
    for (let i = 0; i <= n; i++) { const t = mid[Math.min(n, i + 1)].clone().sub(mid[Math.max(0, i - 1)]).normalize(), o = field ? outOf(field, mid[i]) : new V3(0, 0, 1); side.push(new V3().crossVectors(o, t).normalize()); out.push(o); }
    const prof = [[-1, 0], [-1, .75], [-.88, 1], [.88, 1], [1, .75], [1, 0]]; let len = 0; for (let i = 1; i <= n; i++) len += mid[i].distanceTo(mid[i - 1]);
    return this.sheet(n, prof.length - 1, (u, v) => { const i = Math.round(u * n), [a, b] = prof[Math.round(v * (prof.length - 1))]; return mid[i].clone().addScaledVector(side[i], a * wide * .5).addScaledVector(out[i], b * thick); }, color, kind, { size: [len * 40, 1] });
  }
  /* A round tube along a path, for rope and rolled cloth. */
  tube(path, r, color, kind, n = 40, sides = 8, size = [30, 1], squash = 1) {
    const fr = []; let up = new V3(0, 1, 0); for (let i = 0; i <= n; i++) { const t = path(Math.min(1, (i + .5) / n)).sub(path(Math.max(0, (i - .5) / n))).normalize(); up.addScaledVector(t, -up.dot(t)); if (up.lengthSq() < 1e-6) up.set(1, 0, 0).addScaledVector(t, -t.x); up.normalize(); fr.push([path(i / n), up.clone(), new V3().crossVectors(t, up)]); }
    return this.sheet(n, sides, (u, v) => { const [q, a, b] = fr[Math.round(u * n)], w = v * TAU, R = typeof r === 'function' ? r(u, w) : r; return q.clone().addScaledVector(a, Math.cos(w) * R).addScaledVector(b, Math.sin(w) * R * squash); }, color, kind, { size, flip: true });
  }
  /* Spun around the up axis: prof is a list of [radius, height]. */
  spin(prof, n, color, kind, o = {}) { return this.sheet(n, prof.length - 1, (u, v) => { const [r, y] = prof[Math.round(v * (prof.length - 1))], a = u * TAU, q = new V3(Math.sin(a) * r * (o.wide || 1), y, Math.cos(a) * r * (o.deep || 1)); if (o.bend) o.bend(q, a, v); return o.at ? q.add(o.at) : q; }, color, kind, { size: o.size || [1, 1], shade: o.shade }); }
  /* Straight pieces from the kit: buckles, boxes, nails. */
  kit(k, kind) { const s = this.p.length / 3, n = k.pos.length / 3; for (let i = 0; i < n; i++) { this.p.push(k.pos[i * 3], k.pos[i * 3 + 1], k.pos[i * 3 + 2]); this.uv.push(0, 0); this.col.push(k.col[i * 3], k.col[i * 3 + 1], k.col[i * 3 + 2]); this.kind.push(STUFF[kind]); this.idx.push(s + i); } return this; }

  /* Ready to join with other pieces. Edges that meet are shaded as one surface. */
  done() {
    const n = this.p.length / 3, N = new Float32Array(n * 3), P = this.p, a = new V3(), b = new V3(), c = new V3(), same = new Map(), of = new Int32Array(n);
    for (let i = 0; i < n; i++) { const key = `${Math.round(P[i * 3] * 2e4)},${Math.round(P[i * 3 + 1] * 2e4)},${Math.round(P[i * 3 + 2] * 2e4)},${this.kind[i]}`; if (!same.has(key)) same.set(key, i); of[i] = same.get(key); }
    for (let t = 0; t < this.idx.length; t += 3) { const [i, j, k] = [this.idx[t], this.idx[t + 1], this.idx[t + 2]]; a.fromArray(P, i * 3); b.fromArray(P, j * 3).sub(a); c.fromArray(P, k * 3).sub(a); b.cross(c); const hard = this.kind[i] === STUFF.metal || this.kind[i] === STUFF.wood; for (const v of [i, j, k]) { const w = (hard ? v : of[v]) * 3; N[w] += b.x; N[w + 1] += b.y; N[w + 2] += b.z; } }
    for (let i = 0; i < n; i++) { const w = (this.kind[i] === STUFF.metal || this.kind[i] === STUFF.wood ? i : of[i]) * 3, x = N[w], y = N[w + 1], z = N[w + 2]; a.set(x, y, z).normalize(); c.x = 0; P.n = P.n || new Float32Array(n * 3); P.n[i * 3] = a.x; P.n[i * 3 + 1] = a.y; P.n[i * 3 + 2] = a.z; }
    return { position: new Float32Array(P), normal: P.n, index: this.idx, uv: new Float32Array(this.uv), color: new Float32Array(this.col), kind: new Float32Array(this.kind), count: n };
  }
}

/* Tie a piece to one bone, or let every point follow the nearest spot of a skin. */
function onBone(s, id) { s.skinIndex = new Uint16Array(s.count * 4); s.skinWeight = new Float32Array(s.count * 4); for (let v = 0; v < s.count; v++) { s.skinIndex[v * 4] = id; s.skinWeight[v * 4] = 1; } return s; }
/* Points of a sleeve are left out unless arms is true, so a belt does not stick to a passing arm. */
function onSkin(s, skin, step = 2, arms = false) {
  s.skinIndex = new Uint16Array(s.count * 4); s.skinWeight = new Float32Array(s.count * 4); const Q = skin.position, P = s.position;
  for (let i = 0; i < s.count; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; let best = 0, d = 1e9; for (let v = 0; v < skin.count; v += step) { if (!arms && skin.uv && skin.uv[v * 2] > .3) continue; const a = Q[v * 3] - x, b = Q[v * 3 + 1] - y, c = Q[v * 3 + 2] - z, e = a * a + b * b + c * c; if (e < d) { d = e; best = v; } } for (let j = 0; j < 4; j++) { s.skinIndex[i * 4 + j] = skin.skinIndex[best * 4 + j]; s.skinWeight[i * 4 + j] = skin.skinWeight[best * 4 + j]; } }
  return s;
}
/* Color a modeled piece and say what it is made of. color: a number, or a function (out, x, y, z, nx, ny, nz, part). */
function made(skin, kind, color) {
  const n = skin.count, col = new Float32Array(n * 3), c = new THREE.Color(), k = STUFF[kind]; if (typeof color !== 'function') { const base = linear(color); color = o => o.copy(base); }
  for (let v = 0; v < n; v++) { color(c, skin.position[v * 3], skin.position[v * 3 + 1], skin.position[v * 3 + 2], skin.normal[v * 3], skin.normal[v * 3 + 1], skin.normal[v * 3 + 2], skin.part[v]); col[v * 3] = c.r; col[v * 3 + 1] = c.g; col[v * 3 + 2] = c.b; }
  skin.color = col; skin.kind = new Float32Array(n).fill(k); return skin;
}
/* Put finished pieces into one shape. */
function sew(pieces) {
  const n = pieces.reduce((a, s) => a + s.count, 0), g = new THREE.BufferGeometry(), idx = [], put = (name, k, Type, get) => { const a = new Type(n * k); let at = 0; for (const s of pieces) { const q = get(s); if (q) a.set(q, at * k); at += s.count; } g.setAttribute(name, new THREE.BufferAttribute(a, k)); };
  put('position', 3, Float32Array, s => s.position); put('normal', 3, Float32Array, s => s.normal); put('color', 3, Float32Array, s => s.color); put('uv', 2, Float32Array, s => s.uv); put('aKind', 1, Float32Array, s => s.kind);
  if (pieces.some(s => s.skinIndex)) { put('skinIndex', 4, Uint16Array, s => s.skinIndex); put('skinWeight', 4, Float32Array, s => s.skinWeight); }
  let at = 0; for (const s of pieces) { for (const i of s.index) idx.push(i + at); at += s.count; } g.setIndex(idx); return g;
}

/* One material for everything a person wears. Heights are in meters, so a 3 mm seam is a 3 mm seam.
   Folds, weave and leather come from tiles in grain.js, laid on from three sides so they never stretch. */
const WEAR = { uFolds: { value: null }, uWeave: { value: null }, uHide: { value: null }, uDust: { value: 0 } };   // uDust: how much fresh snow lies on everyone
const GLSL_WEAR = `
  varying vec3 vRest, vRestN; varying float vKind; varying vec2 vCloth;
  uniform sampler2D uFolds, uWeave, uHide; uniform float uDust;
  vec4 wrapped(sampler2D t, vec3 p, vec3 w, out vec3 g){
    vec4 a = texture2D(t, p.zy), b = texture2D(t, p.xz+.37), c = texture2D(t, p.xy+.71);
    g = vec3(0., a.g-.5, a.r-.5)*2.*w.x + vec3(b.r-.5, 0., b.g-.5)*2.*w.y + vec3(c.r-.5, c.g-.5, 0.)*2.*w.z; return a*w.x + b*w.y + c*w.z;
  }
  float boxy(vec2 p, vec2 b, float r){ vec2 q = abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
  float rise(float d, float w){ return smoothstep(w, -w, d); }
  float dash(float s){ return smoothstep(.28,.36,abs(fract(s*150.)-.5)); }
  /* Pockets, flaps, seams, stitches of wool, twists of rope. */
  float lift(vec3 p, vec2 w, int k){
    float ax = abs(p.x), h = 0.;
    if ((k == 1 || k == 9) && w.y < .5) {
      if (w.x < .5) {
        if (p.z > 0.) {
          vec2 q = vec2(ax, p.y); h += .0034*rise(max(abs(p.x-.004)-.031, p.y-1.44), .0018);
          h += .0034*rise(boxy(q-vec2(.092,1.262), vec2(.041,.046), .010), .0018) + .0030*rise(boxy(q-vec2(.092,1.298), vec2(.045,.018), .006), .0015);
          h += .0042*rise(boxy(q-vec2(.102,.900), vec2(.055,.064), .012), .0020) + .0032*rise(boxy(q-vec2(.102,.954), vec2(.059,.021), .008), .0016);
        }
        h += .0018*smoothstep(1.352,1.357,p.y);
      } else h += .0026*rise(length(vec2(p.z+.045,(p.y-1.168)*.62))-.044, .0018) + .0030*rise(p.y-.992, .0018);
      return h;
    }
    if (k == 2) return p.z > .0 ? .0028*rise(boxy(vec2(ax-.104, p.y-.518), vec2(.045,.080), .012), .0018) : 0.;
    if (k == 4) { float c = fract(w.x)-.5, v = w.y + abs(c)*1.1; return .0024*(1.-4.*c*c) + .0011*abs(sin(v*3.14159))*(1.-3.4*c*c); }
    if (k == 8) return .0030*step(.5, fract(p.z*62.))*step(p.y,.012);
    if (k == 11) return .0030*abs(sin((w.x+w.y)*3.14159));
    return 0.;
  }
  /* Gaps, stitching and patches. Below 1 is darker, above 1 is lighter. */
  float sewn(vec3 p, vec2 w, int k, float close){
    float ax = abs(p.x), m = 1.;
    if ((k == 1 || k == 9) && w.y < .5) {
      float arm = step(.5, w.x), s = 0., gap = rise(abs(w.x-.5)-.012, .02)*.8;
      if (arm < .5 && p.z > 0.) {
        vec2 q = vec2(ax, p.y); float a = boxy(q-vec2(.092,1.262), vec2(.041,.046), .010), f = boxy(q-vec2(.092,1.298), vec2(.045,.018), .006), b = boxy(q-vec2(.102,.900), vec2(.055,.064), .012), g = boxy(q-vec2(.102,.954), vec2(.059,.021), .008), e = abs(p.x-.004)-.031;
        gap = max(gap, max(max(rise(abs(a),.0018), rise(abs(f),.0020)), max(max(rise(abs(b),.0018), rise(abs(g),.0020)), rise(abs(e),.0020)*step(p.y,1.44))));
        s = max(max(rise(abs(a+.005),.0008), rise(abs(b+.005),.0008)), rise(abs(e+.005),.0008)*step(p.y,1.44))*dash(p.x+p.y);
      }
      s = max(s, rise(abs(p.y-1.349),.0009)*dash(p.x+p.z)*(1.-arm)); s = max(s, arm*rise(abs(p.y-.998),.0009)*dash(p.z+p.x));
      float patch_ = arm*rise(length(vec2(p.z+.045,(p.y-1.168)*.62))-.044, .0018); m = (1.-gap*.46)*(1.+s*.6*close)*mix(1., .72, patch_); m *= mix(1., .82, smoothstep(.95,.76,p.y)*(1.-arm));
    } else if (k == 2) { float d = boxy(vec2(ax-.104, p.y-.518), vec2(.045,.080), .012), on = step(0.,p.z); m = (1.-rise(abs(d),.0018)*.42*on)*(1.+rise(abs(d+.005),.0008)*dash(p.x+p.y)*.8*close*on)*(1.+.22*on*rise(d,.001))*mix(1.,.74,smoothstep(.44,.26,p.y)); }
    else if (k == 4) { float c = fract(w.x)-.5; m = mix(.60, 1.06, 1.-4.*c*c)*(.84+.28*abs(sin((w.y+abs(c)*1.1)*3.14159))); }
    else if (k == 11) m = mix(.55,1.1,abs(sin((w.x+w.y)*3.14159)));
    return m;
  }`;
const wearMat = (o = {}) => { const key = 'wear' + JSON.stringify(o); if (!WEAR.uFolds.value) { WEAR.uFolds.value = TILES.folds(); WEAR.uWeave.value = TILES.weave(); WEAR.uHide.value = TILES.hide(); } return MATS[key] || (MATS[key] = paint(new THREE.MeshLambertMaterial({ vertexColors: true, side: o.twoSided ? THREE.DoubleSide : THREE.FrontSide }), {
  key, uniforms: WEAR,
  vHead: 'attribute float aKind; varying vec3 vRest, vRestN; varying float vKind; varying vec2 vCloth;', vPlace: 'vRest = position; vRestN = normal; vKind = aKind; vCloth = uv;', fHead: GLSL_WEAR,
  fColor: `int kind = int(vKind+.5); float fine = max(length(dFdx(vRest)), length(dFdy(vRest))), close = smoothstep(.0021, .0007, fine); vec3 tw = pow(abs(normalize(vRestN)), vec3(5.)); tw /= tw.x+tw.y+tw.z;
    vec3 g1 = vec3(0.), g2 = vec3(0.); vec4 f1 = vec4(.5), f2 = vec4(.5); vec2 sl = vec2(0.); float arm = kind == 1 || kind == 9 ? vCloth.x : 0.;
    { vec3 q = vRest; float big = 0., tiny = 0.;
      if (kind == 1 || kind == 9 || kind == 12) { big = 2.5; tiny = 26.; sl = vec2(kind == 9 ? .62 : .50, .30); q.y *= 1. + .5*arm; float bendy = arm*(exp(-pow((vRest.y-1.165)/.075, 2.)) + .6*exp(-pow((vRest.y-1.02)/.05, 2.))) + (1.-arm)*.7*exp(-pow((vRest.y-1.062)/.05, 2.)); sl.x *= .75 + .9*bendy; }
      else if (kind == 2) { big = 2.6; tiny = 30.; sl = vec2(.44, .32); q.y *= 1.35; sl.x *= .7 + .8*exp(-pow((vRest.y-.42)/.09, 2.)); }
      else if (kind == 5) { big = 2.7; tiny = 20.; sl = vec2(.50, .45); }
      else if (kind == 7) { big = 3.; tiny = 17.; sl = vec2(.42, .55); }
      else if (kind == 10) { big = 4.6; tiny = 34.; sl = vec2(.62, .24); }
      else if (kind == 14) { big = 3.4; tiny = 0.; sl = vec2(.24, .0); }
      else if (kind == 3) { big = 5.; tiny = -13.; sl = vec2(.30, .42); }
      else if (kind == 0) { big = 9.; tiny = -26.; sl = vec2(.05, .13); }
      else if (kind == 8) { big = 6.; tiny = -9.; sl = vec2(.1, .35); }
      else if (kind == 13) { big = 1.; q *= vec3(16., 16., 2.2); sl = vec2(.10, 0.); }
      else if (kind == 6) { big = 6.; sl = vec2(.05, 0.); }
      if (big > 0.) f1 = wrapped(uFolds, q*big, tw, g1); if (tiny > 0.) f2 = wrapped(uWeave, vRest*tiny, tw, g2); else if (tiny < 0.) f2 = wrapped(uHide, -vRest*tiny, tw, g2); else if (kind == 14) { f2 = wrapped(uFolds, vRest*19., tw, g2); sl.y = .5; }
    }
    if (kind == 4 || kind == 11) { float f = max(length(dFdx(vCloth)), length(dFdy(vCloth))); diffuseColor.rgb *= mix(kind == 4 ? .82 : .86, sewn(vRest, vCloth, kind, close), smoothstep(.7, .3, f)); }
    else {
      float hollow = f1.b, spot = f1.a; diffuseColor.rgb *= sewn(vRest, vCloth, kind, close);
      if (kind == 0) diffuseColor.rgb *= (.93+.14*spot)*mix(vec3(1.), vec3(1.05,.94,.90), smoothstep(.5,.8,spot))*(.95+.10*f2.b);
      else if (kind == 3) diffuseColor.rgb *= (.62+.62*spot)*(.80+.36*f2.b)*(.90+.30*smoothstep(.35,.7,hollow));
      else if (kind == 13) diffuseColor.rgb *= .66+.42*spot+.42*hollow;
      else if (kind == 6 || kind == 8) diffuseColor.rgb *= .72+.5*spot;
      else if (kind != 15) diffuseColor.rgb *= (.70+.52*spot)*(.86+.30*smoothstep(.1,.6,hollow))*mix(1., .74+.55*f2.a, .55+.45*close) + (kind == 9 || kind == 5 ? .16*smoothstep(.42,.74,hollow) : 0.);
    }
    if (kind == 12) { vec2 q = vec2(vRest.x, atan(vRest.z+.226, vRest.y-1.462)*.06)*17.; float a = step(.5, fract(q.x*.5)), b = step(.5, fract(q.y*.5)); vec3 stripe = mix(vec3(1.), vec3(.42,.44,.48), a*.7)*mix(vec3(1.), vec3(.46,.48,.52), b*.7); stripe = mix(stripe, vec3(2.6,2.3,1.9), max(step(.9, fract(q.x*.5+.27)), step(.9, fract(q.y*.5+.27)))*.55); diffuseColor.rgb *= stripe; }`,
  fNormal: `{ vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition), px = dFdx(vRest), py = dFdy(vRest), g = g1*sl.x + g2*sl.y; float hx = dot(g, px), hy = dot(g, py);
      float s = kind == 4 || kind == 11 ? smoothstep(.55, .2, max(length(dFdx(vCloth)), length(dFdy(vCloth)))) : smoothstep(.006, .002, fine);
      if (s > .01) { vec2 cx = kind == 4 || kind == 11 ? dFdx(vCloth) : vec2(0.), cy = kind == 4 || kind == 11 ? dFdy(vCloth) : vec2(0.); float h0 = lift(vRest, vCloth, kind); hx += (lift(vRest+px, vCloth+cx, kind)-h0)*s; hy += (lift(vRest+py, vCloth+cy, kind)-h0)*s; }
      vec3 r1 = cross(dy, normal), r2 = cross(normal, dx); float det = dot(dx, r1); normal = normalize(abs(det)*normal - sign(det)*(hx*r1 + hy*r2)); }
    { vec3 upN = normalize((vec4(normal,0.)*viewMatrix).xyz); float take = kind == 0 || kind == 15 ? 0. : kind == 6 || kind == 3 || kind == 8 || kind == 13 ? .45 : 1.; float lie = smoothstep(.10, .42, (upN.y-.70+.30*uDust)*1.1 + (f1.a-.5)*1.0 + (f2.a-.5)*.55 + (softNoise(vRest.xz*260.+vRest.y*90.)-.5)*.35); diffuseColor.rgb = mix(diffuseColor.rgb, uSnowTint*.96, lie*take*smoothstep(0.,.25,uDust)*.92); }`,
  fLight: `{ vec3 L = directLight.direction, V = normalize(vViewPosition), sunC = directLight.color*RECIPROCAL_PI, H = normalize(L+V); float nl = dot(normal, L), nv = max(dot(normal, V), 0.), nh = max(dot(normal, H), 0.), soft = max(0., (nl+.4)/1.4)-max(0., nl);
    if (kind == 0) { reflectedLight.directDiffuse += sunC*diffuseColor.rgb*vec3(1., .46, .34)*soft*.55 + sunC*(pow(nh, 18.)*.05 + pow(nh, 70.)*.07)*step(0., nl)*f2.b*1.4; }
    else if (kind == 3 || kind == 8 || kind == 9) reflectedLight.directDiffuse += sunC*(kind == 9 ? pow(nh, 14.)*.030 : pow(nh, 26.)*.13)*step(0., nl)*(.4+1.2*f2.b);
    else if (kind == 6) reflectedLight.directDiffuse += sunC*pow(nh, 46.)*1.3*step(0., nl);
    else if (kind == 15) totalEmissiveRadiance += diffuseColor.rgb*1.35;
    if (kind == 1 || kind == 2 || kind == 4 || kind == 5 || kind == 7 || kind >= 9 && kind < 13 || kind == 14) reflectedLight.directDiffuse += sunC*diffuseColor.rgb*(soft*.30 + pow(1.-nv, 3.)*max(0., (nl+.6)/1.6)*(kind == 9 ? .25 : .6));
    #if NUM_HEMI_LIGHTS > 0
      { vec3 up = normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz); float sky = smoothstep(-.2, 1., dot(reflect(-V, normal), up)), edge = pow(1.-nv, 4.); vec3 s = hemisphereLights[0].skyColor;
        if (kind == 6) totalEmissiveRadiance += s*diffuseColor.rgb*(.22+.5*sky)*.5; else if (kind == 3 || kind == 8) totalEmissiveRadiance += s*(.010+.07*edge)*sky; else if (kind == 0) totalEmissiveRadiance += s*(.005+.04*edge)*sky; else if (kind != 15) totalEmissiveRadiance += s*diffuseColor.rgb*edge*.16; }
    #endif
  }`,
})); };
