'use strict';
/* His old instant camera. It takes real pictures inside the game: your own dog and the man, and the moment you stopped at.
   Every face is taken once and kept. */

const Booth = {
  kept: {}, cam: null, sheet: null,
  /* Even light from the front left, a warm side and a cool side, and nothing in the air. */
  LIGHT: { sun: [128, 34], sunColor: 0xffeedb, sunPower: 4.4, hemiSky: 0xbfd3ea, hemiGround: 0x7c7468, hemi: 2.25, fog: 0, mist: 0, snow: 0, falling: 0, drift: 0, bright: 1, stars: 0, glow: 0 },

  /* One picture. only: what may be in it. from and at are points in the valley. turn: which way the light comes from. */
  snap({ only, from, at, fov = 24, w = 300, h = w, light = {}, back = null }) {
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
    const x = out.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; if (back) x.drawImage(this.woods(back), 0, 0, w, h); x.drawImage(big, 0, 0, w, h); return out;
  },
  /* A copy of a kept picture, ready to put on the page. */
  copy(name, cls = '') { const a = this.kept[name], c = document.createElement('canvas'); c.className = 'photo ' + cls; c.setAttribute('aria-hidden', 'true'); if (a) { c.width = a.width; c.height = a.height; c.getContext('2d').drawImage(a, 0, 0); } return c; },

  /* ---- faces ---- */
  /* What is behind them: a gray sky, trees and dead grass, far out of focus. It is painted very small and then blown up, and that is what blurs it. */
  woods(seed) {
    const c = document.createElement('canvas'), n = 22, x = c.getContext('2d'), r = makeRandom(seed); c.width = c.height = n; const g = x.createLinearGradient(0, 0, 0, n); g.addColorStop(0, '#c3c8c1'); g.addColorStop(.46, '#a9aca0'); g.addColorStop(.60, '#7c7a5c'); g.addColorStop(1, '#5d5337'); x.fillStyle = g; x.fillRect(0, 0, n, n);
    for (let i = 0; i < 13; i++) { const a = r() * n, h = 4 + r() * 9; x.fillStyle = `rgba(${40 + r() * 26 | 0},${50 + r() * 26 | 0},${38 + r() * 18 | 0},${.28 + r() * .34})`; x.fillRect(a, n * .60 - h, 1 + r() * 2.6, h); } for (let i = 0; i < 9; i++) { x.fillStyle = `rgba(${150 + r() * 60 | 0},${120 + r() * 50 | 0},70,${.12 + r() * .2})`; x.fillRect(r() * n, n * (.6 + r() * .36), 1 + r() * 4, 1); } return c;
  },
  dogKey(b = Dog.b, stage = Dog.stage) { return `dog ${stage} ${JSON.stringify([Game.dogInfo.coat, Game.dogInfo.eyes, Game.dogInfo.spot])}`; },
  /* Pictures of the dog: calm, happy, and low (scared, cold or hurt). */
  MOODS: [['calm', .55, 0, 0, 0], ['happy', .85, .62, -.13, 0], ['low', -.85, 0, .05, .16]],
  dog(b = Dog.b, stage = Dog.stage, only = null) {
    const key = this.dogKey(b, stage), L = this.MOODS.filter(q => (!only || q[0] === only) && !this.kept[key + q[0]]); if (!L.length) return key; const keepLook = { pos: [b.x, b.y, b.z, b.yaw], posed: b.posed, look: b.lookAt, mouth: b.mouthGoal, ears: b.earsGoal, tilt: b.tiltGoal, speed: b.speed, seen: b.root.visible, turning: b.turning, dangle: b.dangle, shut: b.shutEyes };
    b.root.visible = true; b.speed = b.turning = 0; b.dangle = 0; b.shutEyes = 0; b.setPose(''); b.lookAt = null; const band = b.bandana && b.bandana.visible;
    for (const [name, ears, mouth, tilt, down] of L) {
      b.earsGoal = b.ears = ears; b.mouthGoal = b.mouth = mouth; b.tiltGoal = b.tilt = tilt; b.wiggle = 0; const s = Math.sin(b.yaw), c = Math.cos(b.yaw), pup = stage === 'pup', k = b.scale || 1, H = pup ? .300 : .645 * k, F = pup ? .13 : .30 * k, D = pup ? .66 : 1.12 * k, put = (l, u, f) => [b.x + c * l + s * f, b.y + u, b.z - s * l + c * f]; b.lookAt = new V3(...put(.34, H - down * 2.2, F + 2));
      for (let i = 0; i < 46; i++) { b.blinkAt = 3; b.update(1 / 60); } b.root.updateMatrixWorld(true); this.kept[key + name] = this.snap({ only: [b.root], from: put(D * .40, H + D * .10, F + D), at: put(0, H - (pup ? .035 : .055 * k), F - (pup ? .03 : .04)), fov: pup ? 24 : 22, light: { sun: [this.sunFor(b.yaw, .75), 34] }, back: 4 });
    }
    if (band !== undefined && b.bandana) b.bandana.visible = band; b.lookAt = keepLook.look; b.mouthGoal = b.mouth = keepLook.mouth || 0; b.earsGoal = b.ears = keepLook.ears || 0; b.tiltGoal = b.tilt = keepLook.tilt || 0; b.speed = keepLook.speed; b.turning = keepLook.turning; b.dangle = keepLook.dangle; b.shutEyes = keepLook.shut; b.setPose(keepLook.posed || ''); b.root.visible = keepLook.seen; for (let i = 0; i < 4; i++) b.update(1 / 60); return key;
  },
  /* The sun's compass direction that lights a face from its front left (or right). */
  sunFor(yaw, side) { return (180 - (yaw + side) * 180 / Math.PI + 720) % 360; },
  man(b = Man.b) {
    const key = 'man ' + (Man.outfit || 'man') + (b.hat && !b.hat.visible ? ' no hat' : ''); if (this.kept[key]) return key; const was = { look: b.lookAt, seen: b.root.visible, stand: b.posed, hands: b.handsPose, speed: b.speed }; b.root.visible = true; b.speed = 0;
    const s = Math.sin(b.yaw), c = Math.cos(b.yaw), put = (l, u, f) => [b.x + c * l + s * f, b.y + u, b.z - s * l + c * f]; b.lookAt = new V3(...put(.5, 1.55, 2)); for (let i = 0; i < 40; i++) { b.stand('').hands('easy'); b.update(1 / 60); } b.root.updateMatrixWorld(true);
    this.kept[key] = this.snap({ only: [b.root], from: put(.42, 1.71, 1.42), at: put(0, 1.655, .04), fov: 16.5, light: { sun: [this.sunFor(b.yaw, .75), 36] }, back: 9 }); b.lookAt = was.look; b.root.visible = was.seen; b.speed = was.speed; b.stand(was.stand || '').hands(was.hands || 'easy'); for (let i = 0; i < 4; i++) b.update(1 / 60); return key;
  },

  /* ---- the moment you are in ---- */
  /* What is on the screen right now, as a photo. It has to be copied in the same moment it is drawn. */
  now(w = 560, h = 470) { const c = document.createElement('canvas'), v = $('view'); c.width = w; c.height = h; Game.paint(0, true); const k = Math.max(w / v.width, h / v.height), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(v, (v.width - w / k) / 2, (v.height - h / k) / 2, w / k, h / k, 0, 0, w, h); return c; },
  /* The same thing, small enough to keep in the save. */
  small() { try { return this.now(252, 212).toDataURL('image/jpeg', .62); } catch (_) { return ''; } },
};
