'use strict';
/* A small photo booth. It takes real pictures inside the game: your own dog and the man for the
   health panel, and the things you carry and make for the camp page. Every picture is taken once and kept. */

const Booth = {
  kept: {}, cam: null, sheet: null,
  /* Even light from the front left, a warm side and a cool side, and nothing in the air. */
  LIGHT: { sun: [128, 34], sunColor: 0xffeedb, sunPower: 4.4, hemiSky: 0xbfd3ea, hemiGround: 0x7c7468, hemi: 2.25, fog: 0, mist: 0, snow: 0, falling: 0, drift: 0, bright: 1, stars: 0, glow: 0 },

  /* One picture. only: what may be in it. from and at are points in the valley. turn: which way the light comes from. */
  snap({ only, from, at, fov = 24, w = 176, h = w, light = {}, back = null }) {
    const r = G.renderer, scene = G.scene, S = 2, W = w * S, H = h * S, c = this.cam || (this.cam = new THREE.PerspectiveCamera(24, 1, .04, 90)), hid = [], dim = [], was = { now: Sky.now, t: Sky.t, storm: Sky.storm, white: Sky.white, dog: U.uDogEyes.value, dust: WEAR.uDust.value, cut: Sky.cut, trim: U.uTrim.value.clone() }, keep = new Set([...only, Sky.sun.target, Sky.close.target]);
    const out = document.createElement('canvas'), big = document.createElement('canvas'); out.width = w; out.height = h; big.width = W; big.height = H;
    if (!this.sheet || this.sheet.width !== W || this.sheet.height !== H) { if (this.sheet) this.sheet.dispose(); this.sheet = new THREE.WebGLRenderTarget(W, H, { samples: 4, depthBuffer: true, type: THREE.UnsignedByteType }); }
    const bg = scene.background, clear = r.getClearColor(new THREE.Color()).clone(), alpha = r.getClearAlpha(), had = r.getRenderTarget();
    try {
      for (const k of scene.children) { if (k.isLight) { if (k !== Sky.sun && k !== Sky.hemi && k !== Sky.close) { dim.push([k, k.intensity]); k.intensity = 0; } } else if (!keep.has(k) && k.visible) { k.visible = false; hid.push(k); } }
      Sky.now = { ...SEASONS.winter, ...HOURS.morning, ...this.LIGHT, ...light }; Sky.t = 1; Sky.storm = 0; Sky.white = 0; U.uDogEyes.value = WEAR.uDust.value = 0; U.uTrim.value.set(0, 0, 0); Sky.apply(Sky.now);
      c.fov = fov; c.aspect = w / h; c.updateProjectionMatrix(); c.position.set(...from); c.lookAt(...at); c.updateMatrixWorld(); const f = new V3(...at); Sky.update(0, c, f, f); for (const k of [Sky.dome, Sky.flakes, Sky.leaves]) if (k) k.visible = false;
      scene.background = null; r.setClearColor(0x000000, 0); r.setRenderTarget(this.sheet); r.clear(); r.render(scene, c);
      const px = new Uint8Array(W * H * 4); r.readRenderTargetPixels(this.sheet, 0, 0, W, H, px); const x = big.getContext('2d'), im = x.createImageData(W, H), d = im.data;
      for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const a = ((H - 1 - j) * W + i) * 4, b = (j * W + i) * 4, o = px[a + 3], k = o ? 255 / o : 0, R = px[a] * k, g = px[a + 1] * k, B = px[a + 2] * k, l = (R * .3 + g * .59 + B * .11) * .16; d[b] = R * .84 + l; d[b + 1] = g * .84 + l; d[b + 2] = B * .84 + l; d[b + 3] = o; } x.putImageData(im, 0, 0);
    } finally {
      for (const k of hid) k.visible = true; for (const [k, v] of dim) k.intensity = v; scene.background = bg; r.setClearColor(clear, alpha); r.setRenderTarget(had); U.uTrim.value.copy(was.trim); U.uDogEyes.value = was.dog; WEAR.uDust.value = was.dust; Sky.now = was.now; Sky.t = was.t; Sky.storm = was.storm; Sky.white = was.white; Sky.apply(Sky.now); Sky.cut = was.cut; G.fresh = true;
    }
    const x = out.getContext('2d'); if (back) { const g = x.createRadialGradient(w * .36, h * .24, 0, w * .5, h * .5, w * .82); back.forEach((q, i) => g.addColorStop(i / (back.length - 1), q)); x.fillStyle = g; x.fillRect(0, 0, w, h); } x.imageSmoothingQuality = 'high'; x.drawImage(big, 0, 0, w, h); return out;
  },
  /* A picture for the page that may still have to be taken. work() takes them one at a time, so nothing stands still. */
  jobs: [],
  later(name) { if (name === 'dogcoat' && this.coatFor !== this.dogKey()) delete this.kept.dogcoat; if (this.kept[name]) return this.copy(name); const c = document.createElement('canvas'); c.width = c.height = 144; c.className = 'photo'; c.setAttribute('aria-hidden', 'true'); this.jobs.push([c, name]); return c; },
  work() { if (this.busy || !this.jobs.length) return; this.busy = true; setTimeout(() => { this.busy = false; const j = this.jobs.shift(); if (!j) return; const [c, name] = j; if (c.isConnected) { this.thing(name); c.getContext('2d').drawImage(this.kept[name], 0, 0, 144, 144); } this.work(); }, 20); },
  /* A copy of a kept picture, ready to put on the page. */
  copy(name, cls = '') { const a = this.kept[name], c = document.createElement('canvas'); c.className = 'photo ' + cls; c.setAttribute('aria-hidden', 'true'); if (a) { c.width = a.width; c.height = a.height; c.getContext('2d').drawImage(a, 0, 0); } return c; },

  /* ---- faces ---- */
  SKY: ['#9fb4c1', '#5f7482', '#2c3840'],
  dogKey(b = Dog.b, stage = Dog.stage) { return `dog ${stage} ${JSON.stringify([Game.dogInfo.coat, Game.dogInfo.eyes, Game.dogInfo.spot])}`; },
  /* Pictures of the dog: calm, happy, and low (scared, cold or hurt). */
  MOODS: [['calm', .55, 0, 0, 0], ['happy', .85, .62, -.13, 0], ['low', -.85, 0, .05, .16]],
  dog(b = Dog.b, stage = Dog.stage, only = null) {
    const key = this.dogKey(b, stage), L = this.MOODS.filter(q => (!only || q[0] === only) && !this.kept[key + q[0]]); if (!L.length) return key; const keepLook = { pos: [b.x, b.y, b.z, b.yaw], posed: b.posed, look: b.lookAt, mouth: b.mouthGoal, ears: b.earsGoal, tilt: b.tiltGoal, speed: b.speed, seen: b.root.visible, turning: b.turning, dangle: b.dangle, shut: b.shutEyes };
    b.root.visible = true; b.speed = b.turning = 0; b.dangle = 0; b.shutEyes = 0; b.setPose(''); b.lookAt = null; const band = b.bandana && b.bandana.visible;
    for (const [name, ears, mouth, tilt, down] of L) {
      b.earsGoal = b.ears = ears; b.mouthGoal = b.mouth = mouth; b.tiltGoal = b.tilt = tilt; b.wiggle = 0; const s = Math.sin(b.yaw), c = Math.cos(b.yaw), pup = stage === 'pup', k = b.scale || 1, H = pup ? .300 : .645 * k, F = pup ? .13 : .30 * k, D = pup ? .66 : 1.12 * k, put = (l, u, f) => [b.x + c * l + s * f, b.y + u, b.z - s * l + c * f]; b.lookAt = new V3(...put(.34, H - down * 2.2, F + 2));
      for (let i = 0; i < 46; i++) { b.blinkAt = 3; b.update(1 / 60); } b.root.updateMatrixWorld(true); this.kept[key + name] = this.snap({ only: [b.root], from: put(D * .40, H + D * .10, F + D), at: put(0, H - (pup ? .035 : .055 * k), F - (pup ? .03 : .04)), fov: pup ? 24 : 22, light: { sun: [this.sunFor(b.yaw, .75), 34] }, back: this.SKY });
    }
    if (band !== undefined && b.bandana) b.bandana.visible = band; b.lookAt = keepLook.look; b.mouthGoal = b.mouth = keepLook.mouth || 0; b.earsGoal = b.ears = keepLook.ears || 0; b.tiltGoal = b.tilt = keepLook.tilt || 0; b.speed = keepLook.speed; b.turning = keepLook.turning; b.dangle = keepLook.dangle; b.shutEyes = keepLook.shut; b.setPose(keepLook.posed || ''); b.root.visible = keepLook.seen; for (let i = 0; i < 4; i++) b.update(1 / 60); return key;
  },
  /* The sun's compass direction that lights a face from its front left (or right). */
  sunFor(yaw, side) { return (180 - (yaw + side) * 180 / Math.PI + 720) % 360; },
  man(b = Man.b) {
    const key = 'man ' + (Man.outfit || 'man'); if (this.kept[key]) return key; const was = { look: b.lookAt, seen: b.root.visible, stand: b.posed, hands: b.handsPose, speed: b.speed, hat: b.hat && b.hat.visible }; b.root.visible = true; b.speed = 0; if (b.hat) b.hat.visible = true;
    const s = Math.sin(b.yaw), c = Math.cos(b.yaw), put = (l, u, f) => [b.x + c * l + s * f, b.y + u, b.z - s * l + c * f]; b.lookAt = new V3(...put(.5, 1.55, 2)); for (let i = 0; i < 40; i++) { b.stand('').hands('easy'); b.update(1 / 60); } b.root.updateMatrixWorld(true);
    this.kept[key] = this.snap({ only: [b.root], from: put(.42, 1.71, 1.42), at: put(0, 1.655, .04), fov: 16.5, light: { sun: [this.sunFor(b.yaw, .75), 36] }, back: this.SKY }); b.lookAt = was.look; b.root.visible = was.seen; b.speed = was.speed; if (b.hat) b.hat.visible = was.hat; b.stand(was.stand || '').hands(was.hands || 'easy'); for (let i = 0; i < 4; i++) b.update(1 / 60); return key;
  },

  /* ---- things ---- */
  /* What each thing is made of. Each one gives back something to photograph, how big it is and how high its middle is. */
  THINGS: {
    wood: k => { for (const [x, y, t, r] of [[-.105, .10, .06, .098], [.108, .10, -.05, .104], [.004, .275, .03, .10]]) k.pole([x - t, y, -.30], [x + t, y, .30], r, r * .97, 0x8a6847, 12, { vary: .25, kind: 'bark', bare: 1 }); return [.74, .16, [.75, .62, 1.25]]; },
    food: k => { const M = { rough: .05, detail: 2, kind: 'plain' }; k.lump(.165, 0x5e3218, -.05, .20, 0, { ...M, flat: .9, vary: .2 }); k.lump(.12, 0x6b3a1c, .07, .145, .01, { ...M, flat: .92 }); k.lump(.105, 0x43220f, -.11, .27, .05, { ...M, flat: .75 }); k.lump(.07, 0x7a4522, .02, .25, .09, { ...M, flat: .7 }); k.pole([.12, .115, .01], [.275, .045, .02], .030, .022, 0xd9cfba, 9, { kind: 'plain' }); k.lump(.034, 0xe2d9c5, .290, .052, .022, { ...M, rough: .02 }); k.lump(.034, 0xe2d9c5, .274, .018, .022, { ...M, rough: .02 }); return [.68, .175, [.35, .45, 1.4]]; },
    raw: k => {
      const cut = (pts, d, e) => { const h = new THREE.Shape(); h.moveTo(...pts[0]); h.splineThru([...pts.slice(1), pts[0]].map(q => new THREE.Vector2(...q))); return new THREE.ExtrudeGeometry(h, { depth: d, bevelEnabled: true, bevelThickness: e, bevelSize: e, bevelSegments: 3, curveSegments: 5 }).rotateX(-Math.PI / 2); }, P = [[-.24, -.02], [-.20, .12], [-.06, .17], [.08, .15], [.22, .16], [.27, .04], [.20, -.10], [.06, -.13], [-.10, -.17]], grow = (f, x = 0, y = 0) => P.map(([u, v]) => [u * f + x, v * f + y]);
      k.add(cut(grow(1), .045, .018), 0xd9c3b2, null, { kind: 'plain', soft: true }); k.add(cut(grow(.86), .052, .014), 0x7d2a26, null, { kind: 'plain', soft: true, vary: .1 }); k.add(cut([[.02, -.10], [.05, .02], [.03, .10], [.06, .105], [.085, .02], [.06, -.10]], .058, .010), 0xe6dac6, null, { kind: 'plain', soft: true }); k.add(cut([[-.16, .02], [-.09, .055], [-.04, .04], [-.09, .03]], .060, .005), 0xc58d80, null, { kind: 'plain', soft: true }); k.add(cut([[.14, .0], [.18, .055], [.20, .04], [.17, -.02]], .060, .005), 0xc58d80, null, { kind: 'plain', soft: true }); return [.60, .035, [.25, 1.15, .95]];
    },
    hide: k => { const out = [[.02, .40], [.14, .37], [.25, .41], [.31, .33], [.24, .24], [.22, .08], [.235, -.08], [.26, -.22], [.35, -.31], [.27, -.40], [.15, -.34], [.05, -.38], [.03, -.52], [-.03, -.52], [-.05, -.38], [-.15, -.34], [-.27, -.40], [-.35, -.31], [-.26, -.22], [-.235, -.08], [-.22, .08], [-.24, .24], [-.31, .33], [-.25, .41], [-.14, .37]], n = out.length, ring = (s, z) => out.map(([x, y]) => [x * s, y * s, z + (s > .9 ? .03 * Math.sin(x * 19) : 0)]), A = ring(1, 0), B = ring(.93, .028), C = ring(.55, .05); for (let i = 0; i < n; i++) { const j = (i + 1) % n; k.face([A[i], A[j], B[j], B[i]], 0xd8c6a8, { kind: 'canvas', vary: .1 }); k.face([B[i], B[j], C[j], C[i]], 0xa58a6c, { kind: 'canvas', vary: .08 }); k.face([C[i], C[j], [0, 0, .06]], 0x84694f, { kind: 'canvas', vary: .08 }); } return [1.0, -.04, [.35, .25, 1.6]]; },
    cord: k => { const loop = (R, y, z, w, h) => { const n = 22; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU; k.pole([Math.cos(a) * R * w, y + Math.sin(a) * R * h, z], [Math.cos(b) * R * w, y + Math.sin(b) * R * h, z], .021, .021, 0xb8a06d, 8, { kind: 'rope' }); } }; for (let i = 0; i < 5; i++) loop(.20 + (i % 2) * .012, .22 + (i % 3) * .005, -.075 + i * .037, .92, 1.06); for (let i = 0; i < 5; i++) k.pole([-.03 + i * .016, .37, -.11], [-.03 + i * .016, .455, .11], .020, .020, 0xc7b07d, 8, { kind: 'rope' }); k.pole([.17, .06, .075], [.30, .005, .12], .021, .02, 0xb8a06d, 8, { kind: 'rope' }); return [.66, .215, [.8, .35, 1.25]]; },
    bandage: k => { k.pole([-.13, .12, 0], [.13, .12, 0], .118, .118, 0xe6dcc8, 20, { kind: 'canvas', vary: .04 }); k.pole([.128, .12, 0], [.134, .12, 0], .075, .075, 0xc9bda5, 16, { kind: 'canvas' }); k.pole([.133, .12, 0], [.138, .12, 0], .030, .030, 0x8f846f, 12, { kind: 'canvas' }); const P = [[.02, .115], [.10, .085], [.19, .035], [.30, .008], [.40, .02]]; for (let i = 0; i < 4; i++) k.face([[-.128, P[i][1], P[i][0]], [.128, P[i][1], P[i][0]], [.128, P[i + 1][1], P[i + 1][0]], [-.128, P[i + 1][1], P[i + 1][0]]], 0xeee5d3, { kind: 'canvas', vary: .03 }); k.pole([-.022, .12, 0], [.022, .12, 0], .1215, .1215, 0xa93324, 22, { kind: 'canvas', open: 1, vary: .04 }); return [.76, .085, [.75, .75, 1.15]]; },
    torch: k => { k.pole([-.16, -.02, 0], [.09, .50, 0], .021, .026, 0x6b4f38, 9, { kind: 'bark', bare: 1 }); for (let i = 0; i < 6; i++) k.pole([.075 + i * .0135, .47 + i * .029, 0], [.082 + i * .0135, .492 + i * .029, 0], .046 + (i % 2) * .006, .050 - (i % 2) * .004, i % 3 ? 0x3a2417 : 0x5b3a22, 10, { kind: 'canvas' }); return [1.02, .40, [.2, .1, 1.6]]; },
    snare: k => { const P = [[-.20, 0], [-.225, .20], [-.20, .38], [-.12, .52], [-.01, .575], [.09, .55]]; for (let i = 0; i < 5; i++) k.pole([P[i][0], P[i][1], 0], [P[i + 1][0], P[i + 1][1], 0], .031 - i * .0034, .0276 - i * .0034, 0x7a5b40, 9, { kind: 'bark', bare: 1 }); k.pole([.088, .552, 0], [.11, .335, 0], .014, .014, 0xc4ad78, 7, { kind: 'rope' }); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, b = (i + 1) / 18 * TAU; k.pole([.115 + Math.cos(a) * .115, .20 + Math.sin(a) * .135, 0], [.115 + Math.cos(b) * .115, .20 + Math.sin(b) * .135, 0], .015, .015, 0xc4ad78, 8, { kind: 'rope' }); } for (const x of [.0, .23]) k.pole([x, 0, .01], [x + .004, .13, .01], .019, .015, 0x7a5b40, 7, { kind: 'bark', bare: 1 }); return [.80, .275, [.35, .22, 1.6]]; },
    fur: k => { for (let row = 0; row < 2; row++) for (let i = 0; i < 34; i++) { const t = i / 33, a = lerp(-2.45, 2.45, t) - Math.PI / 2, R = .235 + row * .062, x = Math.cos(a) * R, y = .25 + Math.sin(a) * R * .82; k.lump(.046 + k.r() * .016, pick([0xd8c8a4, 0xc6b38c, 0xe2d5b6]), x + (k.r() - .5) * .02, y + (k.r() - .5) * .02, .02 - row * .035 + (k.r() - .5) * .03, { rough: .42, detail: 2, vary: .2, kind: 'canvas' }); } for (let i = 0; i < 20; i++) { const t = i / 19, a = lerp(-2.5, 2.5, t) - Math.PI / 2; k.lump(.05, 0x5b4a31, Math.cos(a) * .345, .25 + Math.sin(a) * .29, -.07, { rough: .1, detail: 2, kind: 'canvas' }); } return [.86, .235, [.25, .3, 1.5]]; },
    leanto: null, dogcoat: null,
  },
  /* A picture of one thing. */
  thing(name) {
    if (this.kept[name]) return name; let m, own = true, size, mid, from = [.6, .4, 1.3], light = {};
    if (name === 'dogcoat') { this.coat(); return name; }
    if (name === 'leanto') { m = Wild.shelterMesh(0); size = 4.0; mid = .74; from = [1.25, .70, -.95]; light = { sun: [this.sunFor(Math.PI, -.7), 44] }; }
    else { const k = new Kit(5); [size, mid, from] = this.THINGS[name](k); m = new THREE.Mesh(k.shape(), plainMat({ twoSided: 1 })); m.castShadow = m.receiveShadow = true; }
    const X = Man.b ? Man.b.x : 0, Y = 40, Z = Man.b ? Man.b.z : 0; m.position.set(X, Y, Z); G.scene.add(m); m.updateMatrixWorld(true); const l = Math.hypot(...from), D = size * 3.0;
    const c = this.snap({ only: [m], from: [X + from[0] / l * D, Y + mid + from[1] / l * D, Z + from[2] / l * D], at: [X, Y + mid, Z], fov: 20.5, w: 144, light: { sun: [this.sunFor(0, 1.0), 42], ...light } }); m.removeFromParent(); if (name !== 'leanto') m.geometry.dispose();
    if (name === 'torch') this.flames(c); return (this.kept[name] = c, name);
  },
  /* Flames, painted on top of the torch. */
  flames(c) {
    const x = c.getContext('2d'), w = c.width, X = w * .625, Y = w * .315; x.globalCompositeOperation = 'lighter'; const g = x.createRadialGradient(X, Y - w * .05, 0, X, Y - w * .05, w * .34); g.addColorStop(0, 'rgba(255,150,50,.55)'); g.addColorStop(1, 'rgba(255,110,20,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w); x.globalCompositeOperation = 'source-over';
    for (const [s, h, dx, col] of [[.105, .33, 0, '#ee6a1c'], [.078, .25, .004, '#fb9a2c'], [.05, .165, .002, '#ffd06a'], [.026, .09, 0, '#fff3c4']]) { x.fillStyle = col; x.beginPath(); const b = Y + w * .085, a = w * s, t = b - w * h; x.moveTo(X + w * dx, b); x.bezierCurveTo(X - a * 1.35, b - a * .2, X - a * 1.05, b - w * h * .48, X - a * .1 + w * .012, t); x.bezierCurveTo(X + a * .15, b - w * h * .62, X + a * 1.5, b - w * h * .42, X + a * .95, b - a * .3); x.quadraticCurveTo(X + a * .5, b + a * .15, X + w * dx, b); x.fill(); }
  },
  /* Your own dog, wearing the coat you could make. Kept for one look only. */
  coat() {
    const b = Dog.b, on = b.wrap && b.wrap.visible, was = { posed: b.posed, look: b.lookAt, seen: b.root.visible, speed: b.speed }; b.root.visible = true; b.speed = 0; b.setPose(''); b.lookAt = null; b.dressUp(true); for (let i = 0; i < 30; i++) { b.blinkAt = 3; b.update(1 / 60); } b.root.updateMatrixWorld(true);
    const s = Math.sin(b.yaw), c = Math.cos(b.yaw), k = b.scale || 1, put = (l, u, f) => [b.x + c * l * k + s * f * k, b.y + u * k, b.z - s * l * k + c * f * k]; const pic = this.snap({ only: [b.root], from: put(2.45, .95, 1.35), at: put(0, .395, .02), fov: 23.5, w: 144, light: { sun: [this.sunFor(b.yaw, 1.5), 42] } });
    b.dressUp(!!on); b.setPose(was.posed || ''); b.lookAt = was.look; b.root.visible = was.seen; b.speed = was.speed; for (let i = 0; i < 4; i++) b.update(1 / 60); this.kept.dogcoat = pic; this.coatFor = this.dogKey();
  },
};
