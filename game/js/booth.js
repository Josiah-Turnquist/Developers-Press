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
  /* Every look has its own pictures: how old he is, his coat, and what he is wearing. */
  dogKey(b = Dog.b, stage = Dog.stage) { return `dog ${stage} ${JSON.stringify([Game.dogInfo.coat, Game.dogInfo.eyes, Game.dogInfo.spot])}|${['bandana', 'cloth', 'wrap', 'bags'].filter(k => b[k] && b[k].visible)}|`; },
  /* The pictures to show while you play. He has to hold still for new ones, so those wait for a moment when nobody sees it: a new scene, or an open pack. */
  dogNow() { const k = this.dogKey(), who = s => s.split('|')[0]; if (this.MOODS.every(q => this.kept[k + q[0]])) this.last = k; else if (!this.last || who(this.last) !== who(k)) this.last = this.dog(); return this.last; },
  /* Pictures of the dog: calm, happy, and low (scared, cold or hurt). */
  MOODS: [['calm', .55, 0, 0, 0, {}], ['happy', .85, .62, -.13, 0, { joy: 1 }], ['low', -.2, 0, .05, .16, { worry: .55, plead: .8 }]],
  dog(b = Dog.b, stage = Dog.stage, only = null) {
    const key = this.dogKey(b, stage), L = this.MOODS.filter(q => (!only || q[0] === only) && !this.kept[key + q[0]]); if (!L.length) return key; const keepLook = { posed: b.posed, look: b.lookAt, mouth: b.mouthGoal, ears: b.earsGoal, tilt: b.tiltGoal, speed: b.speed, seen: b.root.visible, turning: b.turning, dangle: b.dangle, shut: b.shutEyes, swim: b.swim, paddle: b.swimGoal, dig: b.dig, posing: b.posing };
    b.root.visible = b.flat = true; b.speed = b.turning = b.swim = b.swimGoal = b.dig = 0; b.dangle = 0; b.shutEyes = 0; b.setPose(''); b.lookAt = null;
    for (const [name, ears, mouth, tilt, down, feels] of L) { b.posing = feels;
      b.earsGoal = b.ears = ears; b.mouthGoal = b.mouth = mouth; b.tiltGoal = b.tilt = tilt; b.wiggle = 0; const s = Math.sin(b.yaw), c = Math.cos(b.yaw), pup = stage === 'pup', k = b.scale || 1, H = pup ? .300 : .645 * k, F = pup ? .13 : .30 * k, D = pup ? .66 : 1.12 * k, put = (l, u, f) => [b.x + c * l + s * f, b.y + u, b.z - s * l + c * f]; b.lookAt = new V3(...put(.34, H - down * 2.2, F + 2));
      for (let i = 0; i < 46; i++) { b.blinkAt = 3; b.update(1 / 60); } b.root.updateMatrixWorld(true); thinHair(b.fur, 1); this.kept[key + name] = this.snap({ only: [b.root], from: put(D * .40, H + D * .10, F + D), at: put(0, H - (pup ? .035 : .055 * k), F - (pup ? .03 : .04)), fov: pup ? 24 : 22, light: { sun: [this.sunFor(b.yaw, .75), 34] }, back: 4 });
    }
    b.posing = keepLook.posing; b.lookAt = keepLook.look; b.mouthGoal = b.mouth = keepLook.mouth || 0; b.earsGoal = b.ears = keepLook.ears || 0; b.tiltGoal = b.tilt = keepLook.tilt || 0; b.speed = keepLook.speed; b.turning = keepLook.turning; b.dangle = keepLook.dangle; b.shutEyes = keepLook.shut; b.swim = keepLook.swim; b.swimGoal = keepLook.paddle; b.dig = keepLook.dig; b.flat = false; b.furry(b.share); b.setPose(keepLook.posed || ''); b.root.visible = keepLook.seen; for (let i = keepLook.posed ? 0 : 36; i < 40; i++) b.update(1 / 60); return key;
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
  /* The two of them, for his collection. The camera goes on a rock, he gets down on one knee, and the dog sits next to him.
     It all happens in one frame: they are moved, the picture is taken, and they are put back. */
  pair(w = 252, h = 212) {
    const m = Man.b, d = Dog.b, c = G.camera, R = Build.room, sun = Math.atan2(Sky.sun.position.x - Sky.sun.target.position.x, Sky.sun.position.z - Sky.sun.target.position.z), bus = !R && Bus.room && far(m.x, m.z, Bus.room.x, Bus.room.z) < 16 ? headingTo(m.x, m.z, Bus.room.x, Bus.room.z) : null, near = R ? [] : [...TREES.map(t => [t.x, t.z, 1.7]), ...BUSHES.map(t => [t.x, t.z, 1.25])].filter(t => far(t[0], t[1], m.x, m.z) < 6), size = d.scale || 1, ways = [];
    for (const r of R ? [1.5, 2.1] : [2.35, 1.9]) for (let i = 0; i < 24; i++) {      // from which side
      const a = i / 24 * TAU, sx = Math.sin(a), cz = Math.cos(a), x = m.x + sx * r, z = m.z + cz * r, y = groundY(x, z), dx = m.x + cz * .5, dz = m.z - sx * .5, side = groundY(dx, dz); if (Math.abs(y - m.y) > .55 || Math.abs(side - m.y) > .3 || waterDepth(x, z) > .4 || waterDepth(dx, dz) > .05) continue;
      if (R ? Math.abs(x - R.x) > R.w - .35 || Math.abs(z - R.z) > R.d - .35 || Math.abs(dx - R.x) > R.w - .3 || Math.abs(dz - R.z) > R.d - .22 : sightBlocked(x, y + .9, z, m.x, m.y + .9, m.z) || unstick({ x: dx, z: dz }, .4) || unstick({ x, z }, .45) || WALLS.some(w => w.on && w.h > .5 && (crossing(x, z, m.x, m.z, w) || crossing(x, z, dx, dz, w) || crossing(m.x, m.z, dx, dz, w) || crossing(x, z, 2 * m.x - dx, 2 * m.z - dz, w))) || near.some(([tx, tz, w]) => { const f = clamp((tx - m.x) * sx + (tz - m.z) * cz, 0, r + .5); return far(tx, tz, m.x + sx * f + cz * .25, m.z + cz * f - sx * .25) < w; })) continue;
      const v = Math.cos(turnGap(m.yaw, a)) * .3 + (R ? r * .4 : Math.cos(turnGap(sun, a) - .6) * 1.2 + (bus === null ? 0 : -Math.cos(turnGap(bus, a)) * 1.6)) + (r > 2.2 ? .5 : 0); ways.push([v, a, x, y, z, dx, dz, side]);
    }
    ways.sort((p, q) => q[0] - p[0]); const ray = new THREE.Raycaster(), clear = ([, , x, y, z, dx, dz, h]) => [[m.x, m.y + 1.15, m.z], [m.x, m.y + .6, m.z], [dx, h + .5, dz]].every(p => { const o = new V3(x, y + 1, z), g = new V3(...p).sub(o), n = g.length(); ray.set(o, g.normalize()); ray.far = n - .3; return !ray.intersectObjects(R.parts.map(q => q.node).concat(R.group || []), true).length; });      // indoors: nothing in the way
    const best = R ? ways.slice(0, 9).find(clear) : ways[0]; if (!best) return null; const [, a, x, y, z, dx, dz, side] = best, sx = Math.sin(a), cz = Math.cos(a), eye = new V3(x, y + (R ? 1.02 : .98), z), t = U.uTrim.value, out = document.createElement('canvas'), v = $('view');
    const was = [m, d].map(b => ({ b, at: [b.x, b.y, b.z, b.yaw], posed: b.posed, hands: b.handsPose, look: b.lookAt, touch: b.touch, speed: b.speed, turning: b.turning, limp: b.limp, mouth: b.mouthGoal, ears: b.earsGoal, tilt: b.tiltGoal })), cam = [c.position.clone(), c.quaternion.clone(), c.fov, t.clone()], settle = n => { for (let i = 0; i < n; i++) { m.blinkAt = d.blinkAt = 3; m.update(1 / 60); d.update(1 / 60); } };
    m.put(m.x, m.z, a + .12); m.y = was[0].at[1]; d.put(dx, dz, a - .22); d.y = side; m.speed = d.speed = d.turning = d.limp = 0; m.lookAt = d.lookAt = eye; d.setPose('sit'); d.posing = { joy: .8 }; d.mouthGoal = d.mouth = .55; d.earsGoal = d.ears = .7; d.tiltGoal = d.tilt = (this.shots = (this.shots || 0) + 1) % 2 ? .16 : -.1;
    m.touch = { as: 'knees', out: .5, L: () => { const n = d.bone.chest; n.updateWorldMatrix(true, false); return new V3(.03 * size, .17 * size, -.02).applyMatrix4(n.matrixWorld); } }; m.stand('kneel').hands('knees').snap(); settle(40);
    c.position.copy(eye); c.fov = R ? 54 : 41; c.lookAt(m.x + cz * .26, m.y + (R ? .78 : .84), m.z - sx * .26); c.updateProjectionMatrix(); c.updateMatrixWorld(); if (R) Build.peekInside(m, c.position); else t.set(lerp(x, m.x, .6), lerp(z, m.z, .6), 2.6); const flash = FX.light({ x: x + cz * .25, y: y + 1.3, z: z - sx * .25, color: 0xfff1dc, power: 18, reach: 9, flicker: 0, halo: 0, first: true }); G.fresh = true; Game.paint(0, true); FX.sources.splice(FX.sources.indexOf(flash), 1);
    out.width = w; out.height = h; const s = Math.max(w / v.width, h / v.height), g = out.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(v, (v.width - w / s) / 2, (v.height - h / s) / 2, w / s, h / s, 0, 0, w, h);
    c.position.copy(cam[0]); c.quaternion.copy(cam[1]); c.fov = cam[2]; c.updateProjectionMatrix(); c.updateMatrixWorld(); t.copy(cam[3]); m.touch = null; for (const q of was) { const b = q.b; [b.x, b.y, b.z, b.yaw] = q.at; b.lookAt = q.look; b.speed = q.speed; b.turning = q.turning; b.limp = q.limp; } m.stand(was[0].posed || '').hands(was[0].hands || 'easy').snap(); m.touch = was[0].touch; d.posing = null; d.setPose(was[1].posed || ''); d.mouthGoal = d.mouth = was[1].mouth || 0; d.earsGoal = d.ears = was[1].ears || 0; d.tiltGoal = d.tilt = was[1].tilt || 0; settle(8); if (R) Build.peekInside(m, c.position); G.fresh = true; return out;
  },
};
