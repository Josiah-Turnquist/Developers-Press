'use strict';
/* Living off the land: wood, berries, rabbits, fishing, fires, shelter, making things, sleeping,
   storms, wolves, and men who come looking for you. */

/* ---- things lying around the valley. They come back after a few days. ---- */
const Spots = {
  list: [], meshes: {}, tick: 0, on: false, day: 1,
  build(scene) {
    const r = makeRandom(4207), ok = (x, z) => riverGap(x, z) > 4 && waterY(x, z) < landY(x, z) && Math.hypot(landY(x + 1, z) - landY(x - 1, z), landY(x, z + 1) - landY(x, z - 1)) < 1 && !CLEAR.some(([cx, cz, s]) => far(x, z, cx, cz) < s * .42);
    const sow = (type, n, want) => { let left = n, guard = 0; while (left > 0 && guard++ < n * 40) { const x = (r() - .5) * 760, z = (r() - .5) * 760, w = woods(x, z); if (r() > want(w) || !ok(x, z)) continue; this.list.push({ type, x, z, turn: r() * TAU, size: .85 + r() * .35, back: 0 }); left--; } };
    sow('stick', 780, w => .12 + w); sow('log', 190, w => w); sow('berry', 150, w => (w > .12 && w < .62 ? 1 : .05));
    for (const [x, z] of [[52, -196], [30, -190], [58, -212], [26, -214], [48, -186], [64, -200], [16, 236], [-9, 232], [20, 250], [-16, 224], [12, 226]]) this.list.push({ type: 'stick', x, z, turn: r() * TAU, size: 1.1, back: 0 });
    sow('cache', 46, w => .3 + w * .4); for (const [x, z] of [[22, -178], [66, -222], [96, -196], [-6, -152]]) this.list.push({ type: 'cache', x, z, turn: r() * TAU, size: 1, back: 0 });
    const inst = (name, make, n, snow) => { const m = new THREE.InstancedMesh(make(), plainMat({ snow }), n); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.count = 0; scene.add(m); this.meshes[name] = m; };
    inst('stick', () => { const k = new Kit(6); k.pole([-.45, .05, .06], [.4, .09, -.05], .036, .024, 0x6b4f38, 7, { kind: 'bark' }); k.pole([-.3, .06, -.12], [.42, .06, .12], .03, .02, 0x7a5b40, 7, { kind: 'bark' }); k.pole([-.38, .1, .02], [.3, .12, .0], .026, .018, 0x5d4532, 7, { kind: 'bark' }); k.pole([.1, .09, 0], [.28, .22, .1], .014, .007, 0x6b4f38, 5, { kind: 'bark' }); return k.shape(); }, 70, .3);
    inst('log', () => { const k = new Kit(9), B = { vary: .08, kind: 'bark' }; k.pole([-1.7, .2, 0], [1.8, .18, -.05], .23, .14, 0x6f553c, 12, B); k.pole([-1.70, .2, 0], [-1.715, .2, 0], .215, .21, 0xb79468, 12); for (const [x, s, h] of [[-.8, 1, .5], [.2, -1, .6], [.9, 1, .45], [1.3, -1, .3]]) { k.pole([x, .24, 0], [x + .1, .24 + h * .55, s * h * .5], .05, .034, 0x5d4532, 7, B); k.pole([x + .1, .24 + h * .55, s * h * .5], [x + .24, .24 + h, s * h * 1.1], .034, .012, 0x5d4532, 6, B); } return k.shape(); }, 24, .7);
    inst('berry', () => Thing.berries().geometry, 20, .35);
    inst('cache', () => { const k = new Kit(5); k.box(.5, .26, .36, 0x7c6448, 0, .02, 0, .34, 0, .22, { vary: .2 }); k.box(.53, .04, .1, 0x4a3a2a, .02, .13, .1, .34, 0, .22); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; k.lump(.13 + k.r() * .06, 0x6b5a48, Math.cos(a) * .34, .0, Math.sin(a) * .3, { detail: 0, flat: .6 }); } return k.shape(); }, 6, .55); Scav.build(this.list);
  },
  near: null, close: [], bare: 0,      // how many of the bushes have nothing on them: 0 none, 1 all
  gone(s) { return s.type === 'berry' && (s.turn + Scav.seed) % TAU < this.bare * TAU; },
  update(dt, who) {
    if (!this.on) { for (const n in this.meshes) this.meshes[n].count = 0; return; }
    this.tick -= dt; if (this.tick <= 0) {
      this.tick = .4; const c = { stick: 0, log: 0, berry: 0, cache: 0 }; this.close = [];
      for (const s of this.list) {
        if (s.back > this.day || this.gone(s)) continue; const dx = s.x - who.x, dz = s.z - who.z, d = dx * dx + dz * dz; if (d > 5600) continue; if (d < 900) this.close.push(s); const m = this.meshes[s.type]; if (!m || c[s.type] >= m.instanceMatrix.count) continue;
        tmpQ.setFromEuler(tmpE.set(0, s.turn, 0)); m.setMatrixAt(c[s.type]++, tmpM.compose(tmpV.set(s.x, landY(s.x, s.z), s.z), tmpQ, scrap.setScalar(s.size)));
      }
      for (const n in c) { this.meshes[n].count = c[n]; this.meshes[n].instanceMatrix.needsUpdate = true; }
    }
    let best = 2.1; this.near = null; for (const s of this.close || []) { if (s.back > this.day || (s.only && !s.only()) || (s.type === 'search' && (s.in || null) !== Build.room)) continue; const d = far(s.x, s.z, who.x, who.z) - (s.type === 'log' ? .5 : s.type === 'search' && !s.in ? .35 : 0); if (d < best) { best = d; this.near = s; } }
  },
  LABEL: { stick: 'Pick up wood', log: 'Hold to chop this log', berry: 'Pick berries', cache: 'Dig up the box' },
  LOOT: [[{ food: 2 }, 'A food tin, still good'], [{ food: 3 }, 'Two tins and dried beans'], [{ hide: 1, cord: 1 }, 'A hide, tied with cord'], [{ food: 1, cord: 2 }, 'A tin and some rope'], [{ food: 2, cord: 1 }, 'Somebody hid their supplies']],
  take(s) {
    if (s.type === 'search') { Scav.take(s); return; } s.back = this.day + { stick: 2, log: 4, berry: 3, cache: 99 }[s.type]; this.tick = 0; this.near = null; const y = landY(s.x, s.z) + .3;
    if (s.type === 'stick') { Man.act(.42, 'bend', 'reach'); Sound.wood(s.x, s.z); Pack.get('wood', 1); }
    if (s.type === 'log') { Sound.crack(s.x, s.z, .6); FX.chips(s.x, y, s.z, 0x9a7448, 14); Pack.get('wood', 3, true); Pack.get('cord', 1, true); Hud.pop('+3 wood, +1 cord from the bark'); }
    if (s.type === 'berry') { Man.act(.5, 'bend', 'reach'); Sound.cloth(s.x, s.z); Pack.get('food', 1); }
    if (s.type === 'cache') { if (Game.as === 'man') Man.act(.9, 'kneel', 'reach'); FX.dust(s.x, y, s.z, 8); Sound.wood(s.x, s.z); const [got, words] = s.loot || this.LOOT[Math.floor(Math.abs(s.x * 7 + s.z * 3)) % this.LOOT.length]; for (const k in got) Pack.get(k, got[k], true); Hud.pop(`${words}. +${Pack.words(got)}`); this.dug = (this.dug || 0) + 1; Dog.trust = Math.min(100, Dog.trust + 2); if (Dog.mode === 'find') { Dog.b.dig = 0; Dog.set('follow'); Dog.happy = 1; } Sound.good(); }
  },
  /* Put something down for a story moment. */
  drop(type, x, z) { const s = { type, x, z, turn: rand(TAU), size: 1.1, back: 0, extra: true }; this.list.push(s); this.tick = 0; return s; },
};

/* ---- rabbits ---- */
/* A cottontail: soft brown fur, white tail, big dark eyes. */
const HARE = {
  q: .5, bones: { body: [null, 0, .115, 0], head: ['body', 0, .150, .098], ...both('ear', ['head', .014, .214, .122]), hind: ['body', 0, .085, -.06], fore: ['body', 0, .085, .080] },
  clay: [
    { a: [0, .108, -.078], b: [0, .122, -.012], r: [.076, .075], bone: 'body', part: 1 }, { a: [0, .118, .010], b: [0, .124, .070], r: [.066, .050], bone: 'body', part: 1 }, { a: [0, .132, .080], b: [0, .170, .120], r: [.042, .034], bone: 'head', part: 1 },
    { a: [0, .186, .128], b: [0, .178, .168], r: [.0350, .0265], bone: 'head', part: 2 }, { a: [.0135, .172, .152], r: .0225, bone: 'head', part: 2, both: true, k: .012 }, { a: [0, .1695, .186], r: .0180, bone: 'head', part: 2, k: .012 }, { a: [0, .118, -.158], r: .0270, bone: 'body', part: 3 },
    { a: [.046, .088, -.058], b: [.056, .046, -.028], r: [.048, .029], bone: 'hind', part: 1, both: true }, { a: [.056, .0175, -.058], b: [.058, .0135, .040], r: [.0165, .0135], bone: 'hind', part: 4, both: true, k: .012 },
    { a: [.028, .082, .080], b: [.029, .022, .098], r: [.0220, .0120], bone: 'fore', part: 1, both: true }, { a: [.029, .0135, .098], b: [.029, .0115, .120], r: [.0120, .0110], bone: 'fore', part: 4, both: true, k: .008 },
  ],
  ear: { root: [.0135, .210, .122], line: [[0, 0, 0, .0080], [.003, .022, -.005, .0130], [.007, .050, -.014, .0155], [.010, .076, -.025, .0130], [.012, .095, -.036, .0062], [.0125, .101, -.040, .0015]], wide: [[.80, 0, .60], [.86, 0, .50]], cup: .5, thick: .0028 },
};
const modelHare = () => HARE.made || (HARE.made = (() => {
  const ids = {}; Object.keys(HARE.bones).forEach((n, i) => ids[n] = i); const body = sculpt(HARE.clay, { cell: .0095, soft: .026, bones: ids, joints: HARE.bones, blend: .012 }), skin = gather([body, ...earSkin(HARE, ids)]), c = new THREE.Color(), base = linear(0x7d705f), dark = linear(0x40382f), pale = linear(0xd9d2c4), rust = linear(0x7f5e42);
  const paintAt = (p, x, y, z, ny) => { const n = cloudy(x * 60, y * 60, z * 60); c.copy(base).lerp(dark, .55 * smooth(.45, .75, n)); if (p === 1) { c.lerp(pale, smooth(.062, .036, y) * .9 * smooth(.2, -.3, ny)); c.lerp(rust, .6 * smooth(.022, .008, Math.hypot(x * .4, y - .172, z - .088))); } else if (p === 2) c.lerp(pale, Math.max(smooth(.166, .156, y), smooth(.0150, .0105, Math.hypot(Math.abs(x) - .0285, y - .187, z - .150)) * .45) * .8); else if (p === 3) c.copy(pale); else if (p === 4) c.lerp(pale, .35); else if (p === 5) c.lerp(dark, smooth(.285, .305, y) * .8); else if (p === 15) c.lerp(linear(0xb88a78), .5); return c; };
  const roots = growHair(skin, (p, x, y, z, n) => { if (p === 2 && Math.hypot(Math.abs(x) - .0285, y - .187, z - .150) < .0095) return null; if (p === 3) return { many: 7, len: .020, wide: .0062, lift: .9, messy: .4, comb: [0, .2, -1] }; if (p === 5 || p === 15) return { many: 14, len: .0060, wide: .0024, lift: .3, messy: .15, shine: .3 }; if (p === 2) return { many: 13, len: .0075, wide: .0030, lift: .34, comb: [x, y - .165, z - .205], messy: .14, shine: .3 }; if (p === 4) return { many: 9, len: .0075, wide: .0032, lift: .3, comb: [0, -.5, 1], messy: .2 }; return { many: 5.2, len: .0165, wide: .0058, lift: .55, comb: [n.x * .2, -.45, -1], messy: .2, swirl: .3, swirlSize: 60, shine: .5 }; }, 5, (x, y, z) => body.field(x, y, z) < -.004);
  const sc = new Float32Array(skin.count * 3), tone = new Float32Array(roots.n * 3), more = new Float32Array(roots.n * 4); for (let v = 0; v < skin.count; v++) { paintAt(skin.part[v], skin.position[v * 3], skin.position[v * 3 + 1], skin.position[v * 3 + 2], skin.normal[v * 3 + 1]).multiplyScalar(.6); sc.set([c.r, c.g, c.b], v * 3); } roots.list.forEach((h, i) => { paintAt(h.part, h.x, h.y, h.z, h.n.y); tone.set([c.r, c.g, c.b], i * 3); more[i * 4 + 3] = h.shine; });
  return { skin: skinGeo(skin, sc), roots, tone: new THREE.InstancedBufferAttribute(tone, 3), more: new THREE.InstancedBufferAttribute(more, 4) };
})());
/* One rabbit you can move, hold or hang up. .hop(up, flat): legs stretched 0..1, ears flat 0..1. */
function hareBody() {
  const M = modelHare(), g = new THREE.Group(), c = skinnedCopy(M.skin, shapeOnce('hareskin', () => paint(new THREE.MeshLambertMaterial({ vertexColors: true }), { key: 'hareskin' })), HARE.bones), fur = hairMesh(hairGeo(M.roots, M.tone, M.more), hairTone(), c.mesh), H = HARE.bones.head; g.add(c.mesh, fur); thinHair(fur, G.detail.fur);
  for (const s of [1, -1]) { const e = new THREE.Mesh(shapeOnce('eyebead', () => new THREE.SphereGeometry(1, 16, 12)), shapeOnce('beadmat', () => paint(new THREE.MeshPhongMaterial({ color: 0x140d09, shininess: 120, specular: 0x888888 }), { key: 'bead', fLight: '{ vec3 V = normalize(vViewPosition), R = reflect(-V, normal); totalEmissiveRadiance += vec3(.55)*smoothstep(.93,.96,dot(R, normalize(vec3(-.35,.62,.70)))); }' }))); e.scale.set(.0066, .0090, .0094); e.position.set(s * .0296, .187 - H[2], .150 - H[3]); c.by.head.add(e); }
  g.hop = (up, flat) => { const B = c.by; B.hind.rotation.x = up * 1.05; B.fore.rotation.x = -up * .85; B.body.rotation.x = 0; B.head.rotation.x = flat * .20; for (const e of ['earL', 'earR']) B[e].rotation.x = -.15 - flat * 1.0; };
  g.near = d => { const s = clamp(2.6 / Math.max(d, .1), .06, 1); if (Math.abs(s - (g.share || 0)) > .1 * s) { g.share = s; thinHair(fur, s * G.detail.fur); } }; g.limp = () => { g.hop(.55, .5); c.by.head.rotation.x = 1.0; c.by.fore.rotation.x = .5; }; g.hop(0, 0); g.drop = () => { g.removeFromParent(); c.mesh.skeleton.dispose(); dropHair(fur); }; return g;
}
class Rabbit {
  constructor(x, z, hole) { this.x = x; this.z = z; this.hole = hole || { x: x + rand(-22, 22), z: z + rand(-22, 22) }; this.y = groundY(x, z); this.yaw = rand(TAU); this.hop = 0; this.run = false; this.t = rand(3); this.fast = 8.7; this.quick = Wild.quick || 1; this.mesh = hareBody(); G.scene.add(this.mesh); this.weave = rand(TAU); }
  update(dt) {
    const D = Dog.b, M = Man.b; let fx = 0, fz = 0, push = 0; this.t -= dt;
    if (D && D.root.visible) { const d = gap(this, D), r = Dog.low || Dog.sniffing ? 3.6 : D.speed > 5 ? 11 : 7; if (d < r) { const k = 1 - d / r; fx += (this.x - D.x) / d * k * 1.4; fz += (this.z - D.z) / d * k * 1.4; push = Math.max(push, k + .2); } }
    if (M && M.root.visible) { const d = gap(this, M), r = Man.low ? 3.2 : 8.5; if (d < r) { const k = 1 - d / r; fx += (this.x - M.x) / d * k; fz += (this.z - M.z) / d * k; push = Math.max(push, k + .2); } }
    if (push && !this.run) { this.run = true; this.calm = 0; this.fast = 8.9; if (Math.random() < .5) Sound.swish(this.x, this.z); }
    if (this.run) {
      this.calm = push ? 0 : this.calm + dt; if (this.calm > 2.4) this.run = false; this.fast = Math.max(6.3, this.fast - dt * .42); this.weave += dt * 5.5;
      const hd = far(this.x, this.z, this.hole.x, this.hole.z), hx = (this.hole.x - this.x) / (hd || 1), hz = (this.hole.z - this.z) / (hd || 1); let gx = fx * 1.5 + hx * .55, gz = fz * 1.5 + hz * .55; const a = Math.atan2(gx, gz) + Math.sin(this.weave) * .62; this.yaw += clamp(turnGap(this.yaw, a) * 9, -8, 8) * dt;
      const v = this.fast * this.quick * dt; walkTo(this, this.x + Math.sin(this.yaw) * v, this.z + Math.cos(this.yaw) * v, .1, { climb: .9, wade: .1, small: true }); this.hop = (this.hop + dt * 3.6) % 1; if (hd < 1.1) { this.gone = true; FX.dust(this.x, this.y, this.z, 4); }
    } else if (this.t < 0 || this.hop > 0) { if (this.t < 0) { this.t = rand(1.4, 4.5); this.yaw += rand(-1, 1); this.hop = .01; } this.hop += dt * 3; const v = 1.5 * dt; walkTo(this, this.x + Math.sin(this.yaw) * v, this.z + Math.cos(this.yaw) * v, .1, { small: true }); if (this.hop >= 1) this.hop = 0; }
    this.y = lerp(this.y, groundY(this.x, this.z), ease(18, dt)); this.mesh.position.set(this.x, this.y + Math.sin(this.hop * Math.PI) * (this.run ? .24 : .09), this.z); this.mesh.rotation.set(this.hop ? -Math.cos(this.hop * Math.PI) * (this.run ? .42 : .2) : 0, this.yaw, 0, 'YXZ');
    this.flat = lerp(this.flat || 0, this.run ? 1 : 0, ease(9, dt)); this.mesh.hop(this.hop ? Math.sin(this.hop * Math.PI) * (this.run ? 1 : .45) : 0, this.flat); this.mesh.near(far(this.x, this.z, G.camera.position.x, G.camera.position.z));
  }
  drop() { this.mesh.drop(); }
}

/* ---- wolves. They circle, they test you, and they hate fire. ---- */
class Wolf {
  static look(n) { return { coat: 'wolf', eyes: 'amber', spot: [n * 2.1, n, 0] }; }
  constructor(x, z, n) {
    const b = this.b = new DogBody('grown', Wolf.look(n)); b.scale = 1.16 + n * .05; b.put(x, z, 0); b.earsGoal = 1; G.scene.add(b.root); this.way = n % 2 ? 1 : -1; this.n = n; this.t = rand(5, 9); this.state = 'circle'; this.r = rand(14, 18);
    const glint = shapeOnce('glint', () => new THREE.MeshBasicMaterial({ color: 0xffe08a, fog: false })); for (const e of b.eyes) { const g = new THREE.Mesh(shapeOnce('eyeball', () => 0), glint); g.scale.setScalar(.42); g.position.z = .62; e.group.add(g); }
  }
  go(dt, x, z, v) { const b = this.b, tn = turnGap(b.yaw, headingTo(b.x, b.z, x, z) + (this.dodge > 0 ? this.way * 1.1 : 0)); this.dodge = Math.max(0, (this.dodge || 0) - dt); const r = clamp(tn * 6, -5, 5); b.yaw += r * dt; b.turning = r * .4; b.speed += (v * clamp(Math.cos(tn) * 1.15, .15, 1) - b.speed) * ease(5, dt); const ox = b.x, oz = b.z; walkTo(b, b.x + Math.sin(b.yaw) * b.speed * dt, b.z + Math.cos(b.yaw) * b.speed * dt, .28, { climb: .9, wade: .3, small: true }); if (far(ox, oz, b.x, b.z) < b.speed * dt * .3) this.dodge = .7; }
  update(dt, W) {
    const b = this.b, m = this.prey || Man.b, d = gap(b, m), fire = FX.heatAt(m.x, m.z) > .08 || Wild.nearFire(m, 11), brave = !fire && Pack.torch <= 0 && !Needs.covered(m.x, m.z); this.t -= dt;
    if (this.state === 'leave') { const a = headingTo(m.x, m.z, b.x, b.z); this.go(dt, b.x + Math.sin(a) * 20, b.z + Math.cos(a) * 20, 6.5); if (d > 62) this.gone = true; }
    else if (this.state === 'back') { const a = headingTo(m.x, m.z, b.x, b.z); this.go(dt, b.x + Math.sin(a) * 9, b.z + Math.cos(a) * 9, 6.8); if (this.t < 0) { this.state = 'circle'; this.t = rand(4, 8); } }
    else if (this.state === 'lunge') { this.go(dt, m.x, m.z, 7.6); b.strike(''); if (d < 1.25) { Needs.hurt(11); Man.hurt = 1; Cam.kick = 1; Man.b.flinch = 1; Sound.growl(b.x, b.z, 1.2, .5); Sound.thud(m.x, m.z); this.state = 'back'; this.t = 3.4; W.bites++; } else if (this.t < 0 || !brave) { this.state = 'back'; this.t = 2; } }
    else { const a = headingTo(m.x, m.z, b.x, b.z) + this.way * .5, r = this.prey ? 6.5 : (fire ? 17 : 12.5) + this.n; this.go(dt, m.x + Math.sin(a) * r, m.z + Math.cos(a) * r, d > r + 9 ? 6.4 : 2.7); b.strike(d < 15 && b.speed < 3 ? 'stalk' : ''); if (this.t < 0) { this.t = rand(4, 8); if (Math.random() < .3) this.way = -this.way; if (Math.random() < .5) Sound.growl(b.x, b.z, .7); if (brave && !this.prey && d < 20 && W.turn <= 0) { this.state = 'lunge'; this.t = 4; W.turn = 3.2; Sound.growl(b.x, b.z, 1.3, .8); } } }
    b.lookAt = this.state === 'leave' ? null : Dog.headOf(m); const g = groundY(b.x, b.z); b.y += (g - b.y) * ease(15, dt); b.update(dt);
  }
  scare() { if (this.prey && this.state === 'back') return; if (this.nerve !== undefined && --this.nerve <= 0) this.state = 'leave'; if (this.state !== 'leave') { this.state = 'back'; this.t = rand(2.6, 4.2); } }
}
const Wolves = {
  all: [], turn: 0, bites: 0, calm: 0, on: false,
  come(n = 3) { if (this.all.length || !Game.options.wolves) return false; const a0 = rand(TAU), m = Man.b; for (let i = 0; i < n; i++) { const a = a0 + i * .5, r = 34 + i * 3; this.all.push(new Wolf(m.x + Math.sin(a) * r, m.z + Math.cos(a) * r, i)); } this.turn = 7; this.bites = this.calm = 0; this.on = true; const f = this.all[0].b; Sound.howl(f.x, f.z, 1.15); Hud.hear(f.x, f.z); return true; },
  hear(x, z) { for (const w of this.all) if (gap(w.b, { x, z }) < 13 && (w.prey || Math.random() < .65)) w.scare(); },
  leave() { for (const w of this.all) w.state = 'leave'; },
  clear() { for (const w of this.all) w.b.drop(); this.all = []; this.on = false; },
  update(dt) {
    if (!this.all.length) return; this.turn -= dt; for (const w of this.all) w.update(dt, this); this.all = this.all.filter(w => { if (w.gone) w.b.drop(); return !w.gone; });
    const m = Man.b; this.calm += dt * (Wild.nearFire(m, 9) ? 1.6 : Pack.torch > 0 ? 1 : Needs.covered(m.x, m.z) ? 1.2 : .12); if (this.calm > 26) this.leave(); if (!this.all.length) { this.on = false; if (Wild.onQuiet) Wild.onQuiet(); }
  },
};

/* ---- the free part of the game: everything that keeps going on its own ---- */
const Wild = {
  on: false, fires: [], shelters: [], snares: [], rabbits: [], holes: [], fishing: null, home: null, rabbitT: 0, growl: 0, scentT: 0, men: false, note: null, onQuiet: null, onNight: null, chop: 0, slept: 0,

  start(o = {}) {
    this.stop(); Object.assign(this, { on: true, rabbitsMax: 4, fish: true, sleepy: true, dig: true, onQuiet: null, onWake: null, onBlack: null, home: null, quick: 1, wolfHour: undefined, wolfCount: 3, fishMax: 99, onSaved: null, storms: null, noDays: false, shut: -1, hunted: 0, caught: 0, slept: 0, ...o }); Spots.on = true; Spots.bare = 0; Spots.day = Clock.on ? Clock.day : 1; Spots.tick = 0;
    if (o.regrow) { for (const s of Spots.list) s.back = 0; Spots.list = Spots.list.filter(s => !s.extra); Scav.reset(o.seed); } const me = () => Man.b, free = () => !this.busy && Man.carrying !== 'dog';
    Acts.add({ who: 'man', r: 99, rank: 2, at: me, on: () => !!Spots.near && !this.fishing && free(), label: () => (Spots.near.type === 'search' ? Scav.label(Spots.near) : Spots.LABEL[Spots.near.type]), hold: () => (Spots.near.type === 'log' ? 1.75 : Spots.near.type === 'search' ? Scav.hold(Spots.near) : 0), during: dt => { if (Spots.near.type === 'log') this.swing(dt, Spots.near); else if (Spots.near.type === 'search') Scav.dig(dt, Spots.near); }, fn: () => Spots.take(Spots.near), place: () => Spots.near && (Spots.near.type === 'search' ? Scav.place(Spots.near) : { x: Spots.near.x, z: Spots.near.z, up: Spots.near.type === 'berry' ? .8 : .5 }) });
    Acts.add({ who: 'dog', r: 99, rank: 2, at: () => Dog.b, on: () => !!Spots.near && Spots.near.type === 'cache', label: 'Hold to dig', hold: 1.3, during: dt => { Dog.b.dig = 1; Dog.digT = .1; if (Math.random() < dt * 9) FX.dust(Spots.near.x, groundY(Spots.near.x, Spots.near.z), Spots.near.z, 2); }, fn: () => { Dog.b.dig = 0; Spots.take(Spots.near); }, place: () => Spots.near && { x: Spots.near.x, z: Spots.near.z, up: .4 } });
    Acts.add({ who: 'man', r: 99, rank: 3, at: me, on: () => !!this.hearth(2.6) && free() && Man.b.speed < 3, label: 'Camp', fn: () => Camp.open(), place: () => { const f = this.hearth(2.6); return f && { x: f.x, z: f.z, y: f.y, up: .95 }; } });
    Acts.add({ who: 'man', r: 99, rank: 1, at: me, on: () => !!this.fishing || (this.fish && !!this.hole() && free()), label: () => (!this.fishing ? 'Fish here' : this.fishing.tug > 0 ? 'Pull!' : 'Wait for a bite'), fn: () => this.fishOn(), place: () => { const h = this.fishing ? this.fishing.h : this.hole(); return h && (h.fx === undefined ? { x: h.x, z: h.z, y: waterY(h.x, h.z), up: .45 } : { x: lerp(h.x, h.fx, this.fishing ? .8 : .25), z: lerp(h.z, h.fz, this.fishing ? .8 : .25), y: h.y, up: .5 }); } });
    // water: fill the bottles at the bank, or take the clean water out of the barrel
    Acts.add({ who: 'man', r: 99, rank: 4, at: me, on: () => Needs.on && !Story.noPack && !this.fishing && free() && Man.b.speed < 3 && Pack.dirty < Pack.room('dirty') && !!this.bank(), label: 'Hold to fill the bottles', hold: 1.3, during: dt => { const w = this.bankAt; Man.busy = .12; Man.pose('kneel', 'reach'); if (w) Man.face(w.x, w.z, dt, 9); this.glug = (this.glug || 0) - dt; if (this.glug < 0 && w) { this.glug = .42; Sound.splash(w.x, w.z, .16); FX.splash(w.x, w.y, w.z, 3, .4); } }, fn: () => { Man.act(.5, 'kneel', 'reach'); Pack.get('dirty', 3); if (Needs.on) this.once('dirty', 'Boil it first. I learned that one the hard way.'); }, place: () => this.bankAt && { x: this.bankAt.x, z: this.bankAt.z, y: this.bankAt.y, up: .5 } });
    Acts.add({ who: 'man', r: 1.9, rank: 2, at: () => Made.near('barrel', Man.b, 1.9), on: () => free() && Man.b.speed < 3, label: () => (Made.near('barrel', Man.b, 1.9).full < 1 ? 'Waiting for rain' : Pack.water >= Pack.room('water') ? 'Every bottle is full' : 'Take the clean water'), up: 1.1, fn: () => { const b = Made.near('barrel', Man.b, 1.9), n = Math.min(Math.floor(b.full), Pack.room('water') - Pack.water); if (n < 1) return; b.full -= n; Made.level(b); Man.act(.7, 'bend', 'reach'); Sound.splash(b.x, b.z, .2); Pack.get('water', n); } });
    Acts.add({ who: 'dog', r: 99, rank: 4, at: () => Dog.b, on: () => Needs.on && Needs.dog.water < 90 && !!this.bank(Dog.b), label: 'Hold to drink', hold: 1.2, during: dt => { Dog.pose_ = 'graze'; this.lapT = (this.lapT || 0) - dt; if (this.lapT < 0) { this.lapT = 1; Sound.lap(Dog.x, Dog.z); } this.lapped = G.time; }, fn: () => { Dog.pose_ = ''; Needs.dog.water = Math.min(100, Needs.dog.water + 45); Dog.happy = Math.max(Dog.happy, .3); }, place: () => this.bankAt && { x: this.bankAt.x, z: this.bankAt.z, y: this.bankAt.y, up: .4 } });
    Acts.add({ who: 'man', r: 99, rank: 5, at: me, on: () => Bus.inside && Needs.on && !Story.noPack && Bus.done < 4 && free() && Man.b.speed < 2, label: 'Fix up the bus', fn: () => Camp.open(), place: null });
    Acts.add({ who: 'man', r: 1.8, rank: 1, at: () => this.snares.find(s => s.full && gap(s, Man.b) < 1.8), label: 'Take the rabbit from the snare', up: .5, fn: () => { const s = this.snares.find(q => q.full && gap(q, Man.b) < 1.8); s.full = false; s.hare.visible = false; Man.act(.6, 'kneel', 'reach'); Pack.get('raw', 2, true); Pack.get('hide', 1, true); Hud.pop('+2 raw meat, +1 hide'); } });
    Acts.add({ who: 'man', r: 1.8, rank: 1, at: () => Dog.b, on: () => Dog.weak && Man.carrying !== 'dog', label: 'Pick {n} up', hold: .5, fn: () => this.lift() }); Acts.add({ who: 'man', r: 99, rank: 4, at: me, on: () => Man.carrying === 'dog' && !this.keepCarry, label: 'Put {n} down', fn: () => this.putDown(), place: null });
    Needs.onDown = who => { if (who === 'dog') this.dogDown(); else Story.side(this.blackout()); };
  },
  stop() { this.on = false; Spots.on = false; Made.clear(); for (const r of this.rabbits) r.drop(); this.rabbits = []; for (const s of this.shelters) { s.mesh.removeFromParent(); s.mesh.grow(); } this.shelters = []; for (const s of this.snares) { s.mesh.removeFromParent(); s.hare.drop(); } this.snares = []; for (const f of this.fires.slice()) if (f.own) f.remove(); this.fires = []; this.fishing = null; this.holesShown(false); Wolves.clear(); this.men = false; this.busy = false; this.keepCarry = false; Dog.weak = false; Man.tool(''); this.torchOff(); },

  /* ---- fires burn wood. fuel is in hours. ---- */
  addFire(x, z, o = {}) { const f = FX.fire(x, o.y === undefined ? groundY(x, z) : o.y, z, o); f.fuel = o.fuel === undefined ? 5 : o.fuel; f.own = true; f.on = f.fuel > 0; this.fires.push(f); return f; },
  /* Home is where you last camped, until you fix up the bus. From then on it is the bus. */
  nest(p) { this.home = Bus.done ? Bus.home : p; },
  hearth(r) { let best = null, near = r; const m = Story.who; for (const f of this.fires) { const d = far(f.x, f.z, m.x, m.z); if (d < near) { near = d; best = f; } } return best; },
  nearFire(p, r) { return this.fires.some(f => f.on && f.level > .15 && far(f.x, f.z, p.x, p.z) < r); },
  feed(f) { if (Pack.wood < 1) return false; Pack.wood--; f.fuel = Math.min(14, Math.max(0, f.fuel) + 1.7); f.on = true; Sound.wood(f.x, f.z); return true; },
  light() { const p = Story.by(Man.b, 1.3); if (Pack.wood < 3) { Hud.pop('A fire takes 3 wood'); return null; } if (Build.room || floorAt(p.x, p.z) || waterDepth(p.x, p.z) > .02) { Hud.pop('Not here'); return null; } Pack.wood -= 3; Man.act(1.2, 'kneel', 'warm'); Sound.strike(p.x, p.z); this.nest(p); if (Story.onFire) Story.onFire(p); return this.addFire(p.x, p.z, { fuel: 5 }); },

  /* ---- the axe ---- */
  swing(dt, at) { Man.tool('axe'); Man.busy = .12; if (at) Man.face(at.x, at.z, dt, 9); this.chop += dt; const u = this.chop % .58; Man.pose(u < .34 ? '' : 'bend', u < .34 ? 'up' : 'down'); if (Man.held) Man.held.two = -.25; if (Man.held) Man.held.up = u < .34 ? lerp(-.3, 2.3, smooth(0, .3, u)) : lerp(2.3, -.45, smooth(.34, .44, u)); if (u >= .43 && !this.hitAt) { this.hitAt = 1; const q = at || Story.by(Man.b, .8); Sound.chop(q.x, q.z); FX.chips(q.x, groundY(q.x, q.z) + .35, q.z, 0x9a7448, 6); } if (u < .3) this.hitAt = 0; this.swung = G.time; },

  /* ---- fishing through the ice ---- */
  HOLES: [{ x: 78, z: -176 }, { x: 72.5, z: -180 }, { x: 212, z: riverZ(212) }, { x: 246, z: riverZ(246) }, { x: -58, z: 212 }],
  shut: -1,      // a hole that still has to be cut
  holesShown(on) {
    if (on && !this.holes.length) this.HOLES.forEach((h, q) => {
      const k = new Kit(4 + q), r = k.r, n = 22, rim = Array.from({ length: n }, (_, i) => .30 + .035 * Math.sin(i * 1.9 + q) + r() * .025), at = (i, o, y) => { const a = i / n * TAU, l = rim[i % n] + o; return [Math.cos(a) * l, y, Math.sin(a) * l]; };
      for (let i = 0; i < n; i++) { k.face([at(i, 0, .004), at(i, .045, .032), at(i + 1, .045, .032), at(i + 1, 0, .004)], 0x9fc3cf, { kind: 'ice', vary: .1 }); k.face([at(i, .045, .032), at(i, .15 + r() * .03, .006), at(i + 1, .15, .006), at(i + 1, .045, .032)], 0xdfe9ef, { kind: 'plain', vary: .04 }); }
      for (let i = 0; i < 26; i++) { const a = r() * TAU, l = .37 + r() * r() * .42, s = .018 + r() * .042 * (1.2 - l); k.box(s * 2.2, s * (.7 + r() * .7), s * (1.2 + r()), pick([0xbfdbe4, 0xe2eef3, 0x9cc3d0]), Math.cos(a) * l, .008 + s * .45, Math.sin(a) * l, (r() - .5) * 1.1, r() * TAU, (r() - .5) * 1.1, { kind: 'ice', bare: 1, sharp: 1 }); }
      const m = new THREE.Group(), ring = new THREE.Mesh(k.shape(), plainMat({ twoSided: 1 })), pool = new THREE.Mesh(shapeOnce('pool', () => new THREE.CircleGeometry(.36, 24).rotateX(-Math.PI / 2)), shapeOnce('poolmat', () => paint(new THREE.MeshLambertMaterial({ color: 0x0a2229 }), { key: 'pool', fHead: 'uniform vec3 uWaterSky;', fNormal: '{ vec2 p = vGround.xz*13.; vec3 up = normalize(vec3((softNoise(p+uTime*.5)-.5)*.10, 1., (softNoise(p-uTime*.45+5.)-.5)*.10)); float f = .04+.96*pow(1.-max(dot(up, normalize(cameraPosition-vGround)), 0.), 5.); diffuseColor.rgb *= .55+.9*softNoise(p*.25); totalEmissiveRadiance += mix(uWaterSky, uHaze, .3)*f*.8; normal = normalize((viewMatrix*vec4(up,0.)).xyz); }' })));
      pool.position.y = .006; ring.receiveShadow = ring.castShadow = pool.receiveShadow = true; m.add(ring, pool); m.position.set(h.x, waterY(h.x, h.z) + .012, h.z); G.scene.add(m); this.holes.push(m);
    });
    this.holes.forEach((m, i) => { m.visible = on && i !== this.shut; }); },
  /* Open water he can reach from where he stands, to fill the bottles. */
  bank(p = Man.b) {
    if (p.bankT > G.time && p.bankT < G.time + .3) return this.bankAt; p.bankT = G.time + .2; this.bankAt = null; if (iceOn || Build.room || floorAt(p.x, p.z)) return null; const y = groundY(p.x, p.z);
    for (const r of [.9, 1.5]) for (let i = 0; i < 8; i++) { const a = (p.yaw || 0) + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * TAU / 8, x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r; if (waterDepth(x, z) > .1 && Math.abs(waterY(x, z) - y) < .9) return this.bankAt = { x, z, y: waterY(x, z) }; } return null;
  },
  /* The closest place around the dog where he can drink. */
  drinkAt(b, reach = 13) { if (iceOn) return null; for (let r = 1.5; r < reach; r += 1.5) for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, x = b.x + Math.sin(a) * r, z = b.z + Math.cos(a) * r, d = waterDepth(x, z); if (d > .05 && d < .9 && Math.abs(waterY(x, z) - b.y) < 2.2) { const p = Paths.find(b.x, b.z, x - Math.sin(a) * .5, z - Math.cos(a) * .5, true); if (p && p.reached) return { x: x - Math.sin(a) * .45, z: z - Math.cos(a) * .45, wx: x, wz: z }; } } return null; },
  /* Something he only says the first time. */
  said: {}, once(key, text) { if (this.said[key]) return; this.said[key] = 1; Story.note(text, .4); },
  hole() { if (!iceOn) { if (!Pack.line) return null; for (const h of Made.banks()) if (far(h.x, h.z, Man.x, Man.z) < 1.5) return h; return null; } for (const h of this.HOLES) if (far(h.x, h.z, Man.x, Man.z) < 1.7 && this.HOLES[this.shut] !== h) return h; return null; },
  fishOn() {
    const f = this.fishing, m = Man.b, tired = h => h.day === Clock.day && h.n >= this.fishMax; if (!f) { const h = this.hole(); if (tired(h)) { Hud.pop('Nothing is biting here today'); return; } this.fishing = { h, t: rand(2.6, 6.5), tug: 0 }; Man.fixed = [h.fx === undefined ? 'kneel' : '', h.fx === undefined ? 'reach' : 'line']; m.lookAt = h.fx === undefined ? new V3(h.x, m.y, h.z) : new V3(h.fx, h.y, h.fz); if (h.fx !== undefined) { Sound.swish(h.x, h.z); FX.splash(h.fx, h.y, h.fz, 4, .5); } return; }
    const X = f.h.fx === undefined ? f.h.x : f.h.fx, Z = f.h.fz === undefined ? f.h.z : f.h.fz; if (f.tug > 0) { Sound.splash(X, Z, .4); FX.splash(X, waterY(X, Z), Z, 12, .8); Pack.get('raw', 2, true); Hud.pop('+2 raw meat. A good fish'); this.caught = (this.caught || 0) + 1; f.t = rand(3, 7.5); f.tug = 0; const h = f.h; if (h.day !== Clock.day) { h.day = Clock.day; h.n = 0; } h.n++; if (tired(h)) { Hud.pop('They quit biting for today'); this.fishing = null; Man.fixed = null; Man.pose(); m.lookAt = null; } } else { f.t = Math.max(f.t, 2) + 1.2; Hud.pop('Too soon'); }
  },
  fishStep(dt) { const f = this.fishing; if (!f) { Made.reel(null); return; } if (!Man.fixed) { this.fishing = null; Man.b.lookAt = null; Made.reel(null); return; } const h = f.h, bank = h.fx !== undefined, X = bank ? h.fx : h.x, Z = bank ? h.fz : h.z; Man.face(X, Z, dt, 5); Made.reel(bank ? { ...h, tug: f.tug } : null); if (f.tug > 0) { f.tug -= dt; if (f.tug <= 0) { f.t = rand(2.5, 6); Hud.pop('It got away'); } } else if ((f.t -= dt) < 0) { f.tug = 1.15; Sound.splash(X, Z, .16); FX.splash(X, waterY(X, Z), Z, 5, .5); } },

  /* ---- snares, shelter, torch ---- */
  setSnare(p = Story.by(Man.b, .8)) { const m = new THREE.Group(), wire = () => { const k = new Kit(6); k.pole([0, 0, 0], [.05, .5, 0], .016, .011, 0x7a5b40, 5); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, b = (i + 1) / 9 * TAU; k.pole([.16 + Math.cos(a) * .09, .15 + Math.sin(a) * .1, 0], [.16 + Math.cos(b) * .09, .15 + Math.sin(b) * .1, 0], .006, .006, 0xb09a6a, 4); } k.pole([.05, .48, 0], [.16, .25, 0], .006, .006, 0xb09a6a, 4); return k.shape(); }; m.add(new THREE.Mesh(shapeOnce('snare', wire), plainMat({}))); const hare = hareBody(); hare.limp(); hare.rotation.set(0, 1, 1.5); hare.position.set(.2, .06, 0); hare.visible = false; m.add(hare); m.position.set(p.x, groundY(p.x, p.z), p.z); G.scene.add(m); this.snares.push({ x: p.x, z: p.z, mesh: m, hare, full: false, t: 0 }); Man.act(1, 'kneel', 'reach'); Sound.cloth(p.x, p.z); },
  addShelter(x, z, yaw, quiet) { const m = Made.tarp(); Made.settle(m, x, z, yaw, 1.4, 1.5); m.grow = bareGround(x - Math.sin(yaw) * .5, z - Math.cos(yaw) * .5, .9, .7, yaw, 2); G.scene.add(m); const s = { x, z, yaw, mesh: m }; this.shelters.push(s); if (!quiet) { Sound.cloth(x, z); Sound.wood(x, z); FX.dust(x, groundY(x, z), z, 10); } this.nest({ x, z }); return s; },
  torchOn() { Pack.torch = 150; if (!this.flame) { const stick = () => { const k = new Kit(3); k.pole([0, 0, -.14], [0, 0, .32], .017, .020, 0x6b4f38, 9, { kind: 'bark', bare: 1 }); for (let i = 0; i < 5; i++) k.pole([0, 0, .27 + i * .024], [0, 0, .296 + i * .024], .033 + (i % 2) * .005, .036 - (i % 2) * .003, i % 3 ? 0x2a1a11 : 0x4a2f1d, 10, { kind: 'canvas' }); return k.shape(); }; this.flame = new THREE.Mesh(shapeOnce('torch', stick), plainMat({})); Man.b.hold(this.flame, 'L', 1.25); this.flameSrc = FX.light({ x: Man.x, y: Man.b.y + 1.9, z: Man.z, power: 15, reach: 20, flicker: .3, halo: 1.3 }); } Man.b.litGoal = 1; },
  torchOff() { Pack.torch = 0; if (Man.b) Man.b.litGoal = 0; if (!this.flame) return; this.flame.removeFromParent(); if (Man.b) Man.b.held = Man.b.held.filter(h => h.mesh !== this.flame); FX.drop(this.flameSrc); this.flame = null; },

  /* ---- when one of you can not go on ---- */
  dogDown() { if (Dog.weak) return; Dog.weak = true; if (Game.as === 'dog' && Man.b.root.visible) Story.swap('man'); Dog.prize = false; Dog.bite(null); Dog.set('task', { pose: 'lie', ears: -1, look: () => Dog.headOf(Man.b) }); Dog.whine(); Hud.pop('{n} can not go on. Pick {him} up and get {him} warm'); Hud.hear(Dog.x, Dog.z); },
  lift() { Man.stop(); Man.carrying = 'dog'; Man.pose('', 'carry'); Dog.set('carried'); Dog.whine(.7); Sound.cloth(Man.x, Man.z); },
  putDown() { const p = Story.by(Man.b, .75); Man.carrying = null; Man.pose(); Dog.b.dangle = 0; Dog.put(p.x, p.z, Man.b.yaw + 1.4); if (Dog.weak) Dog.set('task', { pose: 'lie', ears: -1, look: () => Dog.headOf(Man.b) }); else Dog.set('follow'); },
  *blackout() {
    if (this.busy) return; this.busy = true; Camp.close(true); const m = Man.b, d = Dog.b; if (Game.as === 'dog') Story.swap('man'); Man.frozen = Dog.frozen = true; if (Man.carrying === 'dog') this.putDown(); Man.stop(); m.lieGoal = 1; Man.low = false; Hud.hush(); const here = Needs.withDog && d.root.visible; if (here) { const s = Story.by(m, .1, .5); Dog.set('task', { x: s.x, z: s.z, pose: 'lie', stop: .4, speed: Dog.sprint * .6 }); Dog.bark(1); } yield 2.6; yield* Story.out(1.8); if (this.men && Thieves.all.length) Pack.food = Math.floor(Pack.food / 2); Thieves.clear(); this.men = false; Wolves.clear();
    const other = this.onBlack && this.onBlack(); if (other) { yield* other; return; }
    if (Clock.on) { Clock.h = Clock.h > 18 || Clock.h < 6 ? 6.2 : Math.min(Clock.h + 5, 23); if (Clock.h === 6.2 && this.fellAt > 18) Clock.day++; Clock.look = ''; Clock.show(0); } Story.stormGoal = Sky.storm = 0; Needs.man = { health: 36, warm: 48, food: Math.max(26, Needs.man.food), water: Math.max(34, Needs.man.water) }; Needs.dog.water = Math.max(40, Needs.dog.water); Needs.sick = 0; Needs.dog.warm = Math.max(50, Needs.dog.warm); Needs.dog.health = Math.max(40, Needs.dog.health); Needs.wet = 0; Pack.wood = Math.min(Pack.wood, 3); Man.hits = 0; Dog.weak = false; G.fresh = true; yield .4;
    if (here) { Story.say_('I came to with {n} lying on top of me. {He} had kept me warm. There was a rabbit next to my hand.'); Pack.get('raw', 2, true); } else Story.say_(U.uSnow.value > .4 ? 'I came to in the snow. I had to get warm, and soon.' : 'I came to face down in the dirt. I had to get up, and soon.'); yield 1; Story.fadeTo(0, 2); yield 3.2; m.lieGoal = 0; Man.frozen = Dog.frozen = false; Needs.down = false; Dog.set('follow'); this.busy = false; Dog.happy = 1; if (this.onSaved) this.onSaved();
  },

  /* ---- lying down for the night ---- */
  canSleep() { return this.sleepy && !Dog.weak && (Clock.h > 16.8 || Clock.h < 5) && (this.hearth(4.5) || Needs.covered(Man.x, Man.z)) && !Wolves.on && !this.menNear(70); },
  /* How many hours until morning, and how much more wood this fire needs to get there. */
  untilMorning() { return Clock.h > 12 ? 30.3 - Clock.h : 6.3 - Clock.h; }, burn(f) { return (1 + Sky.storm * .5) * (f && f.den ? .72 : 1); },
  nightWood(f) { const have = Math.max(0, f.fuel); return Math.max(0, Math.ceil((Math.min(13.2, this.untilMorning() * this.burn(f)) - have) / 1.7)); },
  *sleep() {
    const m = Man.b, d = Dog.b, f = this.hearth(4.5), S_ = Story; this.busy = true; this.nest({ x: m.x, z: m.z }); Man.frozen = Dog.frozen = true; Man.stop(); if (f) Man.b.yaw = headingTo(m.x, m.z, f.x, f.z) + Math.PI / 2; const bed = Bus.inside && Bus.fixed.bed; if (bed) { yield* S_.out(.5); const B = Bus.room.bed, R = Bus.room.rug; Man.put(B.x, B.z, -Math.PI / 2); m.y = groundY(B.x, B.z); m.lie = 1; if (Needs.withDog && d.root.visible) { Dog.put(R.x, R.z, 2.2); Dog.task({ x: R.x, z: R.z, pose: 'sleep', stop: 2 }); } G.fresh = true; m.lieGoal = 1; yield .1; yield* S_.in(.7); yield 1.6; yield* S_.out(1.5); }
    else { m.lieGoal = 1; const s = S_.by(m, -.2, .85); if (Needs.withDog && d.root.visible) Dog.task({ x: s.x, z: s.z, pose: 'sleep', stop: .5 }); yield 1.8; yield* S_.out(1.5); }
    const inside = !!Build.room, until = this.untilMorning(), burn = this.burn(f), last = f && f.on ? f.fuel / burn : 0, early = last < until - 1.6 && !inside && !(Needs.covered(m.x, m.z) && last > until * .45), hours = early ? Math.min(until, Math.max(1.5, last)) : until, M = Needs.man, D = Needs.dog;
    if (f) { f.fuel = Math.max(0, f.fuel - hours * burn); if (f.fuel <= 0) { f.on = false; f.level = 0; } } Clock.h += hours; if (Clock.h >= 24) { Clock.h -= 24; Clock.day++; } Clock.look = ''; Spots.day = Clock.day; Spots.tick = 0; this.slept++;
    const cold = clamp((until - last) / until); M.warm = early ? 38 : lerp(94, inside ? 52 : 34, cold); D.warm = early ? 55 : lerp(96, inside ? 66 : 50, cold); const eat = hours * 1.35, dry = hours * 1.4, heal = hours * (bed ? 5.4 : 3.4); M.food = Math.max(0, M.food - eat); D.food = Math.max(0, D.food - eat); M.water = Math.max(0, M.water - dry); D.water = Math.max(0, D.water - dry); Needs.sick = Math.max(0, Needs.sick - hours * 24); if (M.food > 8) M.health = Math.min(100, M.health + heal); if (D.food > 8) D.health = Math.min(100, D.health + heal); Needs.wet = 0;
    for (const s of this.snares) if (!s.full && Math.random() < .6) { s.full = true; s.hare.visible = true; } Clock.show(0); G.fresh = true; m.lie = m.lieGoal = 0; Man.frozen = Dog.frozen = false; Dog.set('follow'); d.setPose(''); this.busy = false; this.wokeEarly = early; Cam.behind(m, 0);
    if (!early) { Hud.card(this.noDays ? 'Morning' : `Day ${Clock.day}`, ''); yield 1.5; Hud.card(''); } yield* S_.in(1.4); if (this.onWake) this.onWake(early, inside); else if (early) { S_.note('The fire is out.'); if (!inside && Clock.dark) Wolves.come(this.wolfCount); }
  },

  /* ---- men on your trail ---- */
  menNear(r) { return Thieves.all.some(t => t.state !== 'sleep' && gap(t.b, Man.b) < r); },
  sendMen(n = 2, o = {}) {
    if (Thieves.all.length) return false; const m = Story.who, to = this.home || m; let from = null; for (let i = 0; i < 30 && !from; i++) { const a = rand(TAU), r = rand(85, 120), x = m.x + Math.sin(a) * r, z = m.z + Math.cos(a) * r; if (Math.abs(x) > 370 || Math.abs(z) > 370 || riverGap(x, z) < 8) continue; const p = Paths.find(x, z, to.x + rand(-9, 9), to.z + rand(-9, 9)); if (p && p.reached) from = { x, z, p }; } if (!from) return false;
    const out = Paths.find(to.x, to.z, 2 * to.x - from.x, 2 * to.z - from.z) || [], route = from.p.slice(1).concat(out.slice(1)).map(q => [q[0], q[1], .1]); route[from.p.length - 2] = [route[from.p.length - 2][0], route[from.p.length - 2][1], 7];
    for (let i = 0; i < n; i++) { const t = Thieves.add('thief' + (1 + (i + Clock.day) % 3), { x: from.x + i * 1.6, z: from.z + i * 1.2, route: route.map(q => [q[0] + i * 1.7, q[1] + i * 1.1, q[2]]), walk: 1.7, range: o.range || 27, lamp: Clock.dark }); t.oneWay = true; } Thieves.watch = true; Thieves.ease = o.ease || 2.4; Thieves.keep = o.rob ? 9 : 19; Thieves.canLose = true; this.armed(); if (o.rob) Thieves.rob = o.rob; this.men = true; this.menSince = G.time; return true;
  },

  /* What a bullet does to you, and what the noise does to him. */
  armed() { Thieves.onHit = () => Needs.hurt(27); Thieves.onShot = () => { if (Dog.mode === 'follow' && Dog.b.root.visible && Game.as === 'man' && !Thieves.brave && Math.random() < lerp(.26, .02, part(35, 92, Dog.trust))) this.bolt(); }; },
  /* He panics and hides in the nearest brush. Whistle, or go and hold him. */
  bolt() { const d = Dog.b; let best = null, near = 26; for (const h of BUSHES) { const q = far(h.x, h.z, d.x, d.z); if (q > 5 && q < near && far(h.x, h.z, Man.x, Man.z) < 30) { near = q; best = h; } } if (!best) return false; Dog.set('hide', { x: best.x, z: best.z }); Dog.whine(); Hud.pop('{n} bolted! Whistle for {him}'); return true; },

  /* ---- everything, every frame ---- */
  update(dt) {
    const who = Story.who; if (Clock.on) Spots.day = Clock.day; if (!this.busy) this.fellAt = Clock.h; Spots.update(dt, who); if (Dog.digT > 0) { Dog.digT -= dt; if (Dog.digT <= 0) Dog.b.dig = 0; }
    if (Dog.weak) { const D = Dog.b, cosy = FX.heatAt(D.x, D.z) > .12 || Needs.covered(D.x, D.z) || (G.time - Needs.holding < .3); if (cosy) { Needs.dog.health += dt * 1.9; if (Needs.dog.health > 34 && Man.carrying !== 'dog') { Dog.weak = false; Dog.set('follow'); Dog.happy = 1; Dog.trust = Math.min(100, Dog.trust + 6); Hud.pop('{n} is back on {his} feet'); Sound.good(); } } } if (G.time - (this.swung || -9) > .3 && Man.toolName === 'axe' && !this.keepAxe) Man.tool('');
    if (Pack.torch > 0) { Pack.torch -= dt; const h = Man.b.bone.handL; if (this.flame) { this.flame.getWorldPosition(tmpV); this.flameSrc.x = tmpV.x; this.flameSrc.y = tmpV.y + .42; this.flameSrc.z = tmpV.z; { const z = lerp(.28, .5, part(0, 12, Pack.torch)); FX.flame(tmpV.x, tmpV.y + .36, tmpV.z, z, 1, 3.1); FX.flame(tmpV.x, tmpV.y + .34, tmpV.z, z * .72, 1, 11.7); } if (Math.random() < dt * 5) FX.puff(true, tmpV.x, tmpV.y + .6, tmpV.z, { size: .035, life: rand(.5, 1.1), v: [rand(-.3, .3), rand(.8, 1.6), rand(-.3, .3)], drag: .4, color: 0xffb04a, alpha: 1, windy: 1 }); } if (Pack.torch <= 0) { this.torchOff(); Hud.pop('The torch burned out'); } }
    if (!this.on) return;
    for (const f of this.fires) if (f.on && !f.free) { f.fuel -= dt * Clock.RATE * (1 + Sky.storm * .5) * (f.den ? .72 : 1); f.src.power = f.bright * lerp(.4, 1, part(0, 2, f.fuel)); if (f.fuel <= 0) { f.on = false; if (far(f.x, f.z, who.x, who.z) < 25) Hud.pop('The fire went out'); } }
    this.fishStep(dt); this.holesShown(iceOn); Made.update(dt); if ((Dog.pose_ === 'graze' || Dog.pose_ === 'sniff') && G.time - (this.lapped || -9) > .2) Dog.pose_ = '';
    // rabbits come and go
    this.rabbitT -= dt; if (this.rabbitT < 0) { this.rabbitT = rand(2, 5); if (this.rabbits.length < this.rabbitsMax && Sky.storm < .5) for (let i = 0; i < 12; i++) { const a = rand(TAU), r = rand(26, 62), x = who.x + Math.sin(a) * r, z = who.z + Math.cos(a) * r; if (riverGap(x, z) < 6 || (!iceOn && (z - riverZ(x)) * (who.z - riverZ(who.x)) < 0) || waterY(x, z) > landY(x, z) || Math.abs(landY(x + 2, z) - landY(x - 2, z)) > 2 || floorAt(x, z)) continue; const front = Math.abs(turnGap(Cam.yaw, headingTo(who.x, who.z, x, z))) < .7; if (front && r < 46) continue; this.rabbits.push(new Rabbit(x, z)); break; } }
    for (const r of this.rabbits) { r.update(dt); if (gap(r, who) > 105) r.gone = true; if (r.gone) r.drop(); } this.rabbits = this.rabbits.filter(r => !r.gone);
    Wolves.update(dt);
    // the dog hears trouble before you do
    this.growl -= dt; const D = Dog.b; if (this.growl < 0 && D.root.visible && Needs.withDog) { let n = null, best = 62; for (const t of Thieves.all) if (t.state !== 'sleep') { const d = gap(t.b, D); if (d < best) { best = d; n = t.b; } } for (const w of Wolves.all) { const d = gap(w.b, D); if (d < 30 && w.state !== 'leave') { best = 0; n = w.b; } } if (n) { this.growl = best ? 6 : rand(2.4, 4.5); if (Game.as === 'man') { D.lookAt = null; if (best) Sound.growl(D.x, D.z, .8); else Dog.bark(.9); } Hud.hear(n.x, n.z); } else this.growl = .8; }
    if (this.men && Thieves.watch !== undefined && (Clock.h > 17.6 || G.time - this.menSince > 210) && !this.menHome) { this.menHome = true; Thieves.leave(); } if (this.men && !Thieves.all.length) { this.menHome = false; this.men = false; if (this.onQuiet) this.onQuiet('men'); }
    if (this.wolfHour !== undefined && Clock.on && Clock.dark && !Wolves.on && !this.busy && !this.men && Math.abs(Clock.h - this.wolfHour) < .12 && this.wolfDay !== Clock.day && !Needs.covered(Man.x, Man.z)) { this.wolfDay = Clock.day; Wolves.come(this.wolfCount); }
    if (this.storms && Clock.on) this.weather(dt);
    if (Game.as === 'dog') { this.scentT -= dt; if (this.scentT < 0) { this.scentT = 3; Scent.remove('prey'); const r = this.rabbits.slice().sort((a, b) => gap(a, D) - gap(b, D))[0]; if (r) { const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push([lerp(D.x, r.x, t) + Math.sin(i * 1.7 + r.weave) * 1.6 * (t < 1 ? 1 : 0), lerp(D.z, r.z, t) + Math.cos(i * 1.3 + r.weave) * 1.6 * (t < 1 ? 1 : 0)]); } Scent.add('prey', pts, 0x7fb4ff); } this.trace('cache', (Spots.near2 = Spots.close.filter(c => (c.type === 'cache' && c.back <= Spots.day) || Scav.smells(c)).sort((a, b) => far(a.x, a.z, D.x, D.z) - far(b.x, b.z, D.x, D.z))[0]), 0x7fb4ff); this.trace('men', Thieves.all.map(t => t.b).sort((a, b) => gap(a, D) - gap(b, D))[0], 0xf2f4ff); if (Man.b.root.visible && !Story.noTrail) this.trace('man', Man.b, 0xffc44d); } }
  },
  /* Storms that come by themselves. storms: { from: first day, chance, long: hours }, or { plan } that says what each day brings: a storm from at to end, or a little rain */
  weather(dt) { const w = this.storms; if (w.day !== Clock.day && w.plan) { w.day = Clock.day; Object.assign(w, w.plan(Clock.day)); Clock.gray = w.gray; } if (w.soft) Sky.showerGoal = Clock.h > w.soft[0] && Clock.h < w.soft[1] ? .55 : 0; if (w.day !== Clock.day) { w.day = Clock.day; const on = Clock.day >= w.from && (Clock.day === w.from || Math.random() < w.chance); w.at = on ? rand(8, 19) : 99; w.end = w.at + rand(w.long * .7, w.long * 1.3); w.gray = !on && Math.random() < .45; Clock.gray = w.gray; } const h = Clock.h, now = h > w.at && h < w.end; if (h > w.at - 1.4 && h < w.at && !w.said) { w.said = true; Hud.pop('A storm is coming'); Dog.whine(); Clock.gray = true; } if (h > w.end) w.said = false; Story.stormGoal = now ? w.power || .9 : 0; },
  /* A wavy scent line from the dog to something. */
  trace(name, to, color) { Scent.remove(name); const D = Dog.b; if (!to || gap(to, D) > 90 || gap(to, D) < 4) return; const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10, w = 1.5 * Math.sin(t * Math.PI); pts.push([lerp(D.x, to.x, t) + Math.sin(i * 1.7 + color) * w, lerp(D.z, to.z, t) + Math.cos(i * 1.3 + color) * w]); } Scent.add(name, pts, color); },
  catchRabbit(r) { r.gone = true; Sound.growl(r.x, r.z, .5, .3); FX.dust(r.x, r.y, r.z, 7); const m = hareBody(); m.limp(); Dog.bite(m); m.position.set(.015, -.222, .150); m.rotation.set(0, Math.PI / 2, 0); Dog.prize = true; Dog.happy = 1; this.hunted = (this.hunted || 0) + 1; },
  /* He brings what he caught to the man. */
  give() { Dog.prize = false; Dog.bite(null); Pack.get('raw', 2, true); Pack.get('hide', 1, true); Hud.pop('{n} brought a rabbit. +2 raw meat, +1 hide'); Dog.trust = Math.min(100, Dog.trust + 3); Sound.good(); },
};
