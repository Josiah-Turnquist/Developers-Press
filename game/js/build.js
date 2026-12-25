'use strict';
/* Everything people have built in the valley: the cabin, the barn, the sheep pen, the rope bridge,
   the old trapper's cabin and the thieves' camp. Also small things you can hold. */

const WOOD = { log: 0x8b6a47, dark: 0x5d4532, gray: 0x8d8272, plank: 0xa07e58, chink: 0xb9ab8f, roof: 0x6b5847, stone: 0x8c877e };
const solidMat = () => plainMat({ snow: 1 }), thinMat = () => plainMat({ snow: 1, twoSided: 1 });
/* Window glass: dark, with the sky in it, frost in the corners when it is cold, and lamp light behind it at night. */
const windowMat = paint(new THREE.MeshLambertMaterial({ color: 0x28323c, emissive: 0xffa94d, emissiveIntensity: 0 }), { key: 'window', vHead: 'varying vec2 vPane;', vPlace: 'vPane = uv;', fHead: 'varying vec2 vPane; uniform vec3 uWaterSky;', fNormal: `
  { vec2 e = min(vPane, 1.-vPane); float edge = min(e.x, e.y), n = softNoise(vPane*17.)*.6+softNoise(vPane*43.)*.4, frost = smoothstep(.20,.0,edge-.10*n)*smoothstep(.3,.9,uSnow)*(.45+.55*n);
    float f = pow(1.-max(dot(normalize(normal), normalize(vViewPosition)),0.), 3.), warm = max(emissive.r, max(emissive.g, emissive.b)); diffuseColor.rgb = mix(vec3(.016,.020,.024), vec3(.72,.80,.88), frost);
    totalEmissiveRadiance *= (.42+.85*smoothstep(.0,.75,1.-length((vPane-vec2(.5,.62))*vec2(1.1,1.3))))*(1.-.5*frost); totalEmissiveRadiance += uWaterSky*(.10+.55*f+.10*softNoise(vPane*vec2(2.,5.)+vGround.x))*(1.-frost)*(1.-min(warm*.6,.9));
    // from inside the old cabin you look out at the sky, not at lamp light
    vec3 rp = vGround-uRoom; if (abs(rp.x) < uRoomSize.x+.5 && abs(rp.z) < uRoomSize.z+.5 && abs(rp.y-1.5) < 2.5 && (cameraPosition.z-vGround.z)*rp.z < 0.) totalEmissiveRadiance = uWaterSky*(.75+.5*vPane.y)*mix(1., .55, frost); }` });

/* A wall of stacked logs from a to b (seen from above). holes: doors and windows as [from, to, low, high]. */
function logWall(k, ax, az, bx, bz, h, holes = [], r = .14) {
  const L = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / L, dz = (bz - az) / L, n = Math.round(h / (r * 1.8)), gapY = h / n;
  for (let i = 0; i < n; i++) {
    const y = (i + .5) * gapY, cuts = holes.filter(o => y > o[2] && y < o[3]).sort((p, q) => p[0] - q[0]);
    let from = -.24 - k.r() * .08; const runs = [];
    for (const c of cuts) { runs.push([from, c[0]]); from = c[1]; }
    runs.push([from, L + .24 + k.r() * .08]);
    for (const [s, e] of runs) {
      if (e - s < .05) continue;
      k.pole([ax + dx * s, y, az + dz * s], [ax + dx * e, y, az + dz * e], r, r * .96, WOOD.log, 9, { vary: .26, bare: 1 });
      const a = Math.max(s, 0), b = Math.min(e, L); if (b - a > .05) k.box(b - a, gapY * 1.02, .1, WOOD.chink, ax + dx * (a + b) / 2, y, az + dz * (a + b) / 2, 0, -Math.atan2(dz, dx), 0, { vary: .05 });
    }
  }
}
/* A sloping roof of long boards. From the low edge (y0,z0) to the high edge (y1,z1), as wide as x0..x1. */
function boards(k, x0, x1, y0, z0, y1, z1, color, wide = .34, thick = .06, snow = .26) {
  const len = Math.hypot(y1 - y0, z1 - z0), tilt = Math.atan2(y1 - y0, z1 - z0), n = Math.round((x1 - x0) / wide), w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) k.box(w * .95, thick, len + k.r() * .14, color, x0 + (i + .5) * w, (y0 + y1) / 2 + k.r() * .02, (z0 + z1) / 2, -tilt, 0, (k.r() - .5) * .012, { vary: .26 });
  if (snow) { k.blanket([x0 - .03, y0 + thick, z0], [x1 + .03, y0 + thick, z0], [x1 + .03, y1 + thick * .8, z1], [x0 - .03, y1 + thick * .8, z1], snow); k.icicles([x0, y0 - .02, z0], [x1, y0 - .02, z0], Math.round((x1 - x0) * 2.6), .34); }
}
function chimney(k, x, z, top, r = .42) {
  for (let y = 0; y < top; y += .3) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + y * 2.1; k.lump(.23, WOOD.stone, x + Math.cos(a) * r * .72, y + .1, z + Math.sin(a) * r * .72, { detail: 0, vary: .3 }); }
  k.box(r * 1.5, top, r * 1.5, 0x5d5850, x, top / 2, z);
}
function gableEnd(k, x, d, h, rise, color) {
  const n = 12;
  for (let i = 0; i < n; i++) {
    const z0 = lerp(-d, d, i / n), z1 = lerp(-d, d, (i + 1) / n), t0 = h + rise * (1 - Math.abs(z0) / d), t1 = h + rise * (1 - Math.abs(z1) / d), m = .05;
    k.face([[x - m, h, z0], [x - m, h, z1], [x - m, t1, z1], [x - m, t0, z0]], color, { vary: .22, kind: 'plank' }); k.face([[x + m, h, z1], [x + m, h, z0], [x + m, t0, z0], [x + m, t1, z1]], color, { vary: .22, kind: 'plank' });
    if (i) k.box(.17, t0 - h - .02, .045, color, x, (h + t0) / 2, z0, 0, 0, 0, { vary: .3 });
  }
}
function windowAt(k, group, x, y, z, turn, w = .8, h = .7, lift = 0) {
  const c = Math.cos(turn), s = Math.sin(turn), P = (a, b, o) => [x + a * c + o * s, y + b, z - a * s + o * c], bar = (bw, bh, bd, a, b) => k.box(bw, bh, bd, WOOD.dark, ...P(a, b, 0), 0, turn, 0, { vary: .12 });
  bar(w + .26, .11, .37, 0, h / 2 + .05); bar(w + .32, .07, .46, 0, -h / 2 - .04); for (const q of [-1, 1]) bar(.10, h + .02, .35, q * (w / 2 + .04), 0);
  bar(.035, h, .075, 0, 0); for (const q of [-1, 1]) bar(w, .03, .07, 0, q * h / 6);
  const g = new THREE.Mesh(shapeOnce('pane', () => new THREE.BoxGeometry(1, 1, .03)), windowMat); g.scale.set(w, h, 1); g.position.set(x, y + lift, z); g.rotation.y = turn; group.add(g);
}

const Build = {
  gates: {}, fires: {}, all: null, rooms: [], room: null,      // rooms: places with a roof that you can walk into. room: the one the player is in right now

  put(kit, x, y, z, turn = 0, mat = solidMat()) { const m = kit.mesh(mat); m.position.set(x, y, z); m.rotation.y = turn; this.all.add(m); return m; },

  make(scene) {
    this.all = new THREE.Group(); scene.add(this.all);
    this.home(); this.barn(); this.pen(); this.bridge(); this.log(); this.oldCabin(); this.camp(); this.odds(); Road.build(scene);
  },

  /* ---- home ---- */
  home() {
    const X = 0, Z = 259.6, Y = landY(X, 256), w = 3.7, d = 2.9, h = 2.7, rise = 1.75, k = new Kit(61), g = new THREE.Group();
    g.position.set(X, Y, Z);
    k.box(w * 2 + .3, .5, d * 2 + .3, WOOD.stone, 0, .02, 0);
    const base = .34; k.at(0, base, 0);
    logWall(k, -w, -d, w, -d, h, [[3.2, 4.2, 0, 2.15], [1, 1.95, 1, 1.85], [5.45, 6.4, 1, 1.85]]); logWall(k, w, d, -w, d, h, [[3.2, 4.2, 1, 1.85]]); logWall(k, -w, d, -w, -d, h, [[2.4, 3.4, 1, 1.85]]); logWall(k, w, -d, w, d, h, [[1, 1.9, 1, 1.85]]);
    gableEnd(k, -w, d, h, rise, WOOD.plank); gableEnd(k, w, d, h, rise, WOOD.plank);
    boards(k, -w - .55, w + .55, h - .28, -d - .5, h + rise + .06, .04, WOOD.roof); boards(k, -w - .55, w + .55, h - .28, d + .5, h + rise + .06, -.04, WOOD.roof);
    k.box(1.0, 2.1, .1, 0x5f4a35, 0, 1.06, -d); for (const x of [-.3, 0, .3]) k.box(.02, 2.0, .12, 0x3b2d20, x, 1.05, -d); k.box(.9, .1, .13, 0x4a3828, 0, .5, -d); k.box(.9, .1, .13, 0x4a3828, 0, 1.6, -d); k.lump(.045, 0xb08a3c, .38, 1.02, -d - .09, { detail: 1, rough: 0 });
    windowAt(k, g, -2.22, 1.425, -d, 0, .92, .83, base); windowAt(k, g, 2.22, 1.425, -d, 0, .92, .83, base); windowAt(k, g, w, 1.425, -1.45, Math.PI / 2, .88, .83, base); windowAt(k, g, -w, 1.425, 0, Math.PI / 2, .97, .83, base);
    chimney(k, w + .45, .9, h + rise + .5);
    // porch
    const pz = -d - 3.2; k.dry = true;
    for (let i = 0; i < 24; i++) k.box(.29, .07, 3.25, WOOD.gray, -w + .15 + i * .31, -.03, -d - 1.62, 0, 0, 0, { vary: .22 });
    for (const x of [-w, -1.15, 1.15, w]) { k.pole([x, -.4, pz + .12], [x, h - .75, pz + .12], .085, .08, WOOD.log, 7); }
    k.pole([-w - .3, h - .7, pz + .12], [w + .3, h - .7, pz + .12], .09, .09, WOOD.log, 7); k.dry = false;
    boards(k, -w - .55, w + .55, h - .78, pz - .35, h + .02, -d - .1, 0x5f4e40);
    for (const s of [-1, 1]) { for (const y of [.45, .9]) { k.pole([s * w, y, pz + .12], [s * 1.15, y, pz + .12], .045, .045, WOOD.gray, 5); k.pole([s * w, y, pz + .12], [s * w, y, -d], .045, .045, WOOD.gray, 5); } }
    for (let i = 0; i < 2; i++) k.box(1.9, .1, .34, WOOD.gray, 0, -.12 - i * .13, pz - .1 - i * .3);
    // bench and firewood on the porch
    k.dry = true;
    k.box(1.5, .07, .42, WOOD.plank, -2.35, .46, -d - .45); k.box(1.5, .4, .06, WOOD.plank, -2.35, .74, -d - .22, .12); for (const x of [-3, -1.7]) k.box(.08, .46, .4, WOOD.dark, x, .23, -d - .45);
    for (let i = 0; i < 17; i++) { const row = i < 7 ? 0 : i < 13 ? 1 : 2, n = i - [0, 7, 13][row]; k.pole([1.75 + n * .2 + row * .1, .1 + row * .17, -d - .55], [1.75 + n * .2 + row * .1, .1 + row * .17, -d - .12], .095, .095, i % 3 ? 0x94724e : 0x7d5f42, 6, { vary: .3, kind: 'bark' }); }
    k.dry = false; const m = k.mesh(solidMat()); g.add(m); this.all.add(g); this.homeY = Y + base; this.cabin = g; this.ruin = this.burntHome(X, Y, Z, w, d, h, rise, base); this.ruin.visible = false;
    addWall(X - w, Z - d, X + w, Z - d, { h: 3.6 }); addWall(X + w, Z - d, X + w, Z + d, { h: 3.6 }); addWall(X + w, Z + d, X - w, Z + d, { h: 3.6 }); addWall(X - w, Z + d, X - w, Z - d, { h: 3.6 });
    for (const s of [-1, 1]) { addWall(X + s * w, Z + pz + .12, X + s * 1.15, Z + pz + .12, { h: 1, r: .08 }); addWall(X + s * w, Z + pz + .12, X + s * w, Z - d, { h: 1, r: .08 }); }
    addWall(X - 3.1, Z - d - .4, X - 1.6, Z - d - .4, { h: .5, r: .22 }); addWall(X + 1.7, Z - d - .35, X + 3.2, Z - d - .35, { h: .5, r: .25 }); addRound(X + w + .45, Z + .9, .6, 5);
    addFloor(X, Z - d - 1.62, w + .1, 1.7, 0, Y + base + .01); addFloor(X, Z + pz - .1, 1, .2, 0, Y + base - .07); addFloor(X, Z + pz - .4, 1, .2, 0, Y + base - .2);
    this.smoke = { x: X + w + .45, y: Y + base + h + rise + .6, z: Z + .9 };
    this.porchLamp = this.lamp(X + 1.15, Y + base + h - 1.15, Z + pz + .12 - .12);
  },
  /* What is left after the fire: the stone floor, the chimney, and black stumps of wall. */
  burntHome(X, Y, Z, w, d, h, rise, base) {
    const g = new THREE.Group(), k = new Kit(67), coal = 0x1d1a18, ash = 0x55504b; g.position.set(X, Y, Z); k.box(w * 2 + .3, .5, d * 2 + .3, WOOD.stone, 0, .02, 0); k.at(0, base, 0);
    const wall = (ax, az, bx, bz) => { const L = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / L, dz = (bz - az) / L; for (let i = 0; i < 9; i++) { const y = .13 + i * .25, a = i < 2 ? 0 : k.r() * L * .16 * i * .5, b = i < 2 ? L : a + (L - a) * Math.max(0, k.r() * 1.25 - i * .13); if (b - a < .3) continue; k.pole([ax + dx * a, y, az + dz * a], [ax + dx * b, y + (k.r() - .5) * .08, az + dz * b], .135, .1, coal, 6, { vary: .5, bare: i < 5 ? 1 : 0 }); } };
    wall(-w, -d, -.6, -d); wall(.6, -d, w, -d); wall(w, d, -w, d); wall(-w, d, -w, -d); wall(w, -d, w, d); chimney(k, w + .45, .9, h + rise + .5);
    for (let i = 0; i < 16; i++) { const x = (k.r() - .5) * w * 1.7, z = (k.r() - .5) * d * 1.6, a = k.r() * TAU, l = .8 + k.r() * 1.4; k.pole([x, .12, z], [x + Math.cos(a) * l, .1 + k.r() * .9, z + Math.sin(a) * l], .09, .06, coal, 5, { vary: .5 }); } for (let i = 0; i < 26; i++) k.lump(.2 + k.r() * .25, i % 3 ? ash : 0x2b2724, (k.r() - .5) * w * 1.8, .02, (k.r() - .5) * d * 1.8, { detail: 0, flat: .5 });
    const pz = -d - 3.2; for (let i = 0; i < 24; i++) if (k.r() < .6) k.box(.29, .07, 1 + k.r() * 2.2, i % 2 ? coal : 0x3a342f, -w + .15 + i * .31, -.05, -d - 1.62 + (k.r() - .5), (k.r() - .5) * .06, 0, 0, { vary: .3 });
    for (const x of [-w, -1.15, 1.15, w]) k.pole([x, -.4, pz + .12], [x + (k.r() - .5) * .2, .3 + k.r() * 1.3, pz + .12], .085, .06, coal, 6); const m = k.mesh(plainMat({ snow: .8 })); g.add(m); this.all.add(g); return g;
  },
  /* Switch between the home and what the men left of it. */
  burn(on) { this.ablaze = false; if (!this.cabin) return; this.cabin.visible = !on; this.ruin.visible = on; this.porchLamp.visible = !on; },
  /* A lantern on a hook. */
  lamp(x, y, z) { const m = new THREE.Mesh(shapeOnce('lantern', lanternShape), wearMat({ twoSided: 1 })); m.position.set(x, y, z); this.all.add(m); return m; },

  barn() {
    const X = 45, Z = 264, Y = landY(44, 262), w = 5, d = 6.4, h = 3.4, k = new Kit(71), red = 0x8d4438, trim = 0xcfc2aa;
    const side = (ax, az, bx, bz, h2) => { const L = Math.hypot(bx - ax, bz - az), n = Math.round(L / .32), turn = -Math.atan2(bz - az, bx - ax); for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = lerp(ax, bx, t), z = lerp(az, bz, t), top = typeof h2 === 'function' ? h2(lerp(-w, w, t)) : h2; k.box(L / n * .94, top, .1, red, x, top / 2, z, 0, turn, 0, { vary: .24 }); } };
    const peak = x => { const a = Math.abs(x); return a > w * .56 ? lerp(h + 2.1, h, (a - w * .56) / (w * .44)) : lerp(h + 3.1, h + 2.1, a / (w * .56)); };
    side(-w, -d, w, -d, peak); side(-w, d, w, d, peak); side(-w, -d, -w, d, h); side(w, -d, w, d, h);
    const slab = (x0, y0, x1, y1) => { const L = Math.hypot(x1 - x0, y1 - y0), n = 28, tilt = Math.atan2(y1 - y0, x1 - x0); for (let i = 0; i < n; i++) k.box(L + .12, .08, (d * 2 + 1) / n * .96, WOOD.gray, (x0 + x1) / 2, (y0 + y1) / 2, -d - .5 + (i + .5) * (d * 2 + 1) / n, 0, 0, tilt, { vary: .24 }); };
    slab(-w - .45, h - .38, -w * .56, h + 2.16); slab(-w * .56, h + 2.16, 0, h + 3.18); slab(w * .56, h + 2.16, w + .45, h - .38); slab(0, h + 3.18, w * .56, h + 2.16);
    for (const s of [-1, 1]) { const a = -d - .5, b = d + .5, P = (x, y, z) => [s * x, y + .06, s > 0 ? -z : z]; k.blanket(P(w + .45, h - .38, a), P(w + .45, h - .38, b), P(w * .56, h + 2.16, b), P(w * .56, h + 2.16, a), .2); k.blanket(P(w * .56, h + 2.18, a), P(w * .56, h + 2.18, b), P(0, h + 3.2, b), P(0, h + 3.2, a), .3, .05); k.icicles([s * (w + .45), h - .4, a], [s * (w + .45), h - .4, b], 26, .34); }
    k.box(3.1, 2.9, .12, 0x7d3a30, 0, 1.45, -d - .06); for (const x of [-1.5, 0, 1.5]) k.box(.13, 2.9, .16, trim, x, 1.45, -d - .08); k.box(3.1, .13, .16, trim, 0, 2.85, -d - .08); k.box(3.1, .13, .16, trim, 0, .1, -d - .08);
    for (const s of [-1, 1]) k.box(.11, 3.05, .15, trim, s * .75, 1.46, -d - .08, 0, 0, s * .5);
    k.box(1.2, 1.1, .14, 0x2d221b, 0, h + 1.35, -d - .06); for (const s of [-1, 1]) { k.box(.12, h, .16, trim, s * w, h / 2, -d - .04); }
    k.box(1.4, .1, .18, trim, 0, h + .78, -d - .08); k.box(1.4, .1, .18, trim, 0, h + 1.92, -d - .08);
    for (const [x, z, y] of [[-w - 1.4, -3, 0], [-w - 1.3, -1.6, 0], [-w - 1.35, -2.3, .55]]) k.box(1.3, .55, .62, 0xb8995c, x, .28 + y, z, 0, .1 * z, 0, { vary: .2, kind: 'straw' });
    this.put(k, X, Y, Z);
    addWall(X - w, Z - d, X + w, Z - d, { h: 5 }); addWall(X + w, Z - d, X + w, Z + d, { h: 5 }); addWall(X + w, Z + d, X - w, Z + d, { h: 5 }); addWall(X - w, Z + d, X - w, Z - d, { h: 5 }); addWall(X - w - 1.4, Z - 3.1, X - w - 1.4, Z - 1.5, { h: 1.1, r: .6 });
  },

  /* A rail fence through a list of points. The dog can slip through, people and sheep can not. */
  fence(pts, o = {}) {
    const k = new Kit(o.seed || 5), tall = o.tall || 1.15;
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = far(ax, az, bx, bz), n = Math.max(1, Math.round(L / 2.5)), P = t => { const x = lerp(ax, bx, t), z = lerp(az, bz, t); return [x, landY(x, z), z]; };
      for (let j = 0; j <= n; j++) { const p = P(j / n); if (j < n || i === pts.length - 2) k.pole([p[0], p[1] - .3, p[2]], [p[0] + (k.r() - .5) * .06, p[1] + tall + .12, p[2] + (k.r() - .5) * .06], .075, .065, WOOD.dark, 6, { vary: .25 }); }
      for (let j = 0; j < n; j++) { const p = P(j / n), q = P((j + 1) / n); for (let m = 0; m < 3; m++) { const y = tall * (.3 + m * .32); k.pole([p[0], p[1] + y + (k.r() - .5) * .07, p[2]], [q[0], q[1] + y + (k.r() - .5) * .07, q[2]], .045, .04, WOOD.gray, 5, { vary: .25 }); } }
      addWall(ax, az, bx, bz, { small: true, h: 1.1, r: .12 });
    }
    return this.put(k, 0, 0, 0);
  },
  gate(name, x1, z1, x2, z2, swing) {
    const L = far(x1, z1, x2, z2), k = new Kit(3), y = landY(x1, z1);
    for (const h of [.3, .62, .95]) k.box(L - .1, .1, .05, WOOD.plank, L / 2, h, 0, 0, 0, 0, { vary: .2 });
    k.box(.1, .85, .07, WOOD.plank, .1, .62, 0); k.box(.1, .85, .07, WOOD.plank, L - .1, .62, 0); k.box(L * 1.0, .09, .06, WOOD.plank, L / 2, .62, .02, 0, 0, .32 * 2.2 / L);
    const m = this.put(k, x1, y, z1), base = -Math.atan2(z2 - z1, x2 - x1), g = { mesh: m, base, swing, open: 0, goal: 0, x: (x1 + x2) / 2, z: (z1 + z2) / 2, wall: addWall(x1, z1, x2, z2, { small: true, h: 1.1, r: .12 }) };
    m.rotation.y = base; this.gates[name] = g;
    g.set = (open, now) => { g.goal = open ? 1 : 0; g.wall.on = !open; if (now) g.open = g.goal; g.mesh.rotation.y = g.base + g.swing * smooth(0, 1, g.open); };
    return g;
  },
  PEN: { x0: 30, x1: 50, z0: 214, z1: 230 }, CORRAL: { x0: 232, x1: 248, z0: -270, z1: -256 },
  inside(p, a, pad = .3) { return p.x > a.x0 + pad && p.x < a.x1 - pad && p.z > a.z0 + pad && p.z < a.z1 - pad; },
  pen() {
    const p = this.PEN;
    this.fence([[p.x0, 224.2], [p.x0, p.z1], [p.x1, p.z1], [p.x1, p.z0], [p.x0, p.z0], [p.x0, 219.8]]);
    this.fence([[p.x0, 224.2], [19, 235]], { seed: 8 }); this.fence([[p.x0, 219.8], [19, 209]], { seed: 9 });
    this.gate('pen', p.x0, 224.2, p.x0, 219.8, 1.75).set(true, true);
    const k = new Kit(12), y = landY(40, 222);
    k.box(2.6, .4, .8, WOOD.gray, 46, y + .25, 217); k.box(2.4, .06, .62, 0x6f93a0, 46, y + .43, 217, 0, 0, 0, { vary: 0 });
    for (const x of [-1.2, 1.2]) k.box(.12, .5, .9, WOOD.dark, 46 + x, y + .22, 217);
    this.put(k, 0, 0, 0); addWall(44.9, 217, 47.1, 217, { h: .5, r: .4 });
  },

  /* ---- the rope bridge ---- */
  bridge() {
    const x = 14, zc = riverZ(14), H = 13, zN = zc - H, zS = zc + H, yN = landY(x, zN) + .12, yS = landY(x, zS) + .12, sag = 1.1;
    const yAt = z => { const t = clamp((z - zN) / (zS - zN)); return lerp(yN, yS, t) - sag * 4 * t * (1 - t); };
    const b = this.span = { x, zN, zS, yAt, broken: false, fall: 0, sway: 0, loose: [], t: 0 };
    const n = 46, halves = [new Kit(31), new Kit(32)], sideX = .95;
    for (let i = 0; i < n; i++) {
      const t = (i + .5) / n, z = lerp(zN, zS, t), k = halves[t < .5 ? 0 : 1], piv = t < .5 ? [zN, yN] : [zS, yS], gapBoard = k.r() < .07;
      if (!gapBoard) k.box(1.75 + k.r() * .12, .06, .42, WOOD.gray, (k.r() - .5) * .06, yAt(z) - .03 - piv[1], z - piv[0], Math.atan2(yAt(z - .2) - yAt(z + .2), .4), (k.r() - .5) * .05, (k.r() - .5) * .03, { vary: .3 });
      const zz = lerp(zN, zS, (i + 1) / n), z0 = lerp(zN, zS, i / n);
      for (const s of [-1, 1]) {
        k.pole([s * sideX, yAt(z0) - piv[1], z0 - piv[0]], [s * sideX, yAt(zz) - piv[1], zz - piv[0]], .028, .028, 0xa58a5c, 4);
        const ry = q => yAt(q) + 1.02 + .35 * Math.pow(Math.abs((q - zc) / H), 2);
        k.pole([s * (sideX + .05), ry(z0) - piv[1], z0 - piv[0]], [s * (sideX + .05), ry(zz) - piv[1], zz - piv[0]], .026, .026, 0xb09566, 4);
        if (i % 3 === 1) k.pole([s * sideX, yAt(z) - piv[1], z - piv[0]], [s * (sideX + .05), ry(z) - piv[1], z - piv[0]], .013, .013, 0xa58a5c, 4);
      }
    }
    b.north = this.put(halves[0], x, yN, zN); b.south = this.put(halves[1], x, yS, zS);
    const k = new Kit(33);
    for (const [z, y] of [[zN, yN], [zS, yS]]) for (const s of [-1, 1]) { k.pole([x + s * 1.05, y - .9, z], [x + s * 1.05, y + 1.5, z], .13, .11, WOOD.dark, 7); k.pole([x + s * 1.05, y + 1.35, z], [x + s * 1.35, y - .2, z + (z > zc ? 2.2 : -2.2)], .026, .026, 0xb09566, 4); }
    this.put(k, 0, 0, 0);
    for (const z of [zN, zS]) for (const s of [-1, 1]) addRound(x + s * 1.05, z, .16, 1.4);
    b.floor = addFloor(x, zc, .95, H + .35, 0, (px, pz) => yAt(pz), { bridge: true });
    b.set = broken => { b.broken = broken; b.fall = broken ? 9 : 0; b.floor.on = !broken; b.wobble = 0; this.poseBridge(b); };
    b.set(false);
  },
  poseBridge(b) {
    if (!b.broken) {
      const s = Math.sin(b.t * 2.6) * .012 * b.sway;
      b.north.rotation.set(s, 0, Math.sin(b.t * 1.9) * .02 * b.sway); b.south.rotation.set(s, 0, Math.sin(b.t * 1.9 + .4) * .02 * b.sway);
      return;
    }
    const f = b.fall, drop = 1.36 * Math.min(1, f * f * .9) + (f > 1.05 ? Math.exp(-(f - 1.05) * 1.6) * .22 * Math.cos((f - 1.05) * 5) - .1 * 0 : 0);
    b.north.rotation.set(drop, 0, 0); b.south.rotation.set(-drop, 0, 0);
  },
  crackBridge() { const b = this.span; b.broken = true; b.fall = 0; b.floor.on = false; },

  /* A fallen tree over the narrow part of the gorge. Only the dog dares to cross it. */
  log() {
    const x = -205, zc = riverZ(x), H = 11.4, zN = zc - H, zS = zc + H, yN = landY(x, zN) + .1, yS = landY(x, zS) + .1, k = new Kit(41), n = 10;
    const yAt = z => lerp(yN, yS, clamp((z - zN) / (zS - zN))) + .42;
    for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, q = t => [(t - .5) * .5, lerp(yN, yS, t), lerp(zN, zS, t) - zc]; k.pole(q(a), q(b), lerp(.46, .58, a), lerp(.46, .58, b), WOOD.log, 12, { vary: .05, kind: 'bark', bare: 1, straight: 1, open: i > 0 && i < n - 1 }); } k.ridge([-.25, yN, zN - zc], [.25, yS, zS - zc], .47, .58, .55);
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, y = yS + Math.cos(a) * .2; k.pole([.25, yS, H - .2], [.25 + Math.cos(a) * 1.25, y + Math.sin(a) * 1.05, H + .55 + k.r() * .4], .17, .035, WOOD.dark, 5); }
    for (const [t, s] of [[.3, 1], [.45, -1], [.62, 1], [.2, -1]]) { const z = lerp(zN, zS, t) - zc; k.pole([(t - .5) * .5, lerp(yN, yS, t), z], [(t - .5) * .5 + s * 1.1, lerp(yN, yS, t) + .75, z - .5], .09, .03, WOOD.log, 5); }
    this.put(k, x, 0, zc);
    this.logWay = addFloor(x, zc, .5, H + .5, 0, (px, pz) => yAt(pz), { logWay: true });
  },

  /* ---- the old trapper's cabin, with an inside ---- */
  oldCabin() {
    const X = 40, Z = -206, Y = landY(X, Z), w = 3.3, d = 2.6, h = 2.3, rise = 1.35, g = new THREE.Group(), kits = {}, C = this.den = { x: X, z: Z, w, d, y: Y + .12, roofY: 2.3, draft: .3, group: g, parts: [], light: { size: [3.2, 3.5, 2.52, .52], door: [0, 2.5, .40], win: [2, 2.4, 1.5, -2.4] } };
    g.position.set(X, Y + .1, Z); this.all.add(g); this.rooms.push(C);
    const part_ = (name, nx, nz, fn) => { const k = new Kit(81 + C.parts.length), s = new THREE.Group(); k.dry = name !== 'roof'; fn(k, s); s.add(k.mesh(name === 'roof' ? solidMat() : plainMat({}))); g.add(s); C.parts.push({ name, nx, nz, node: s, at: [X + nx * w, Z + nz * d] }); return s; };
    // the door side faces south (+z), toward the trail
    part_('front', 0, 1, (k, s) => { logWall(k, w, d, -w, d, h, [[2.75, 3.85, 0, 1.95], [.9, 1.7, .9, 1.55]]); windowAt(k, s, w - 1.3, 1.22, d, 0, .8, .66); k.box(.12, 2, .24, WOOD.dark, .55, 1, d); k.box(.12, 2, .24, WOOD.dark, -.55, 1, d); k.box(1.3, .12, .26, WOOD.dark, 0, 2, d); });
    part_('back', 0, -1, (k, s) => { logWall(k, -w, -d, w, -d, h, [[4.4, 5.2, .9, 1.55]]); windowAt(k, s, 1.5, 1.22, -d, 0, .8, .66); });
    part_('left', 1, 0, k => { logWall(k, w, -d, w, d, h); gableEnd(k, w, d, h, rise, WOOD.gray); });
    part_('right', -1, 0, k => {
      logWall(k, -w, d, -w, -d, h); gableEnd(k, -w, d, h, rise, WOOD.gray);
      for (let y = 0; y < 1.5; y += .26) for (const z of [-.95, -.7, .7, .95]) k.lump(.2, WOOD.stone, -w + .42, y + .1, z, { detail: 0, vary: .3 });
      for (let z = -.9; z <= .9; z += .3) { k.lump(.22, WOOD.stone, -w + .42, 1.28, z, { detail: 0, vary: .3 }); k.lump(.2, WOOD.stone, -w + .3, 1.6, z * .8, { detail: 0, vary: .3 }); }
      k.box(.2, 1.3, 1.6, 0x2a2521, -w + .22, .65, 0); k.box(.7, .1, 1.9, WOOD.stone, -w + .55, .05, 0); k.box(.4, .09, 2.1, WOOD.dark, -w + .45, 1.5, 0); chimney(k, -w - .3, 0, h + rise + .5, .4);
    });
    part_('roof', 0, 0, k => { boards(k, -w - .45, w + .45, h - .24, d + .45, h + rise + .05, -.03, WOOD.gray); boards(k, -w - .45, w + .45, h - .24, -d - .45, h + rise + .05, .03, WOOD.gray); });
    const k = new Kit(91); k.dry = true;
    for (let i = 0; i < 20; i++) k.box(.31, .08, d * 2, WOOD.plank, -w + .17 + i * .328, -.04, 0, 0, 0, 0, { vary: .24 }); k.box(w * 2, .05, d * 2, 0x1a1410, 0, -.07, 0);   // dark under the boards and a sill under the walls, so no snow shows in the gaps
    for (const s of [-1, 1]) { k.box(w * 2 + .1, .09, .05, WOOD.dark, 0, 0, s * (d - .03)); k.box(.05, .09, d * 2 + .1, WOOD.dark, s * (w - .03), 0, 0); }
    k.box(1.0, .1, 2.1, WOOD.dark, w - .7, .42, -1.35); for (const z of [-2.35, -.35]) k.box(1.0, .5, .1, WOOD.dark, w - .7, .3, z); k.box(.92, .16, 1.95, 0x7c8a72, w - .7, .52, -1.35, 0, 0, 0, { kind: 'canvas' }); k.box(.94, .09, 1.1, 0xa14a38, w - .7, .6, -.95, 0, 0, 0, { kind: 'canvas' }); k.box(.7, .13, .36, 0xd8cfba, w - .7, .64, -2.1, 0, 0, 0, { kind: 'canvas' });
    k.box(1.1, .07, .7, WOOD.plank, w - .85, .76, 1.45); for (const [x, z] of [[-.45, -.25], [.45, -.25], [-.45, .25], [.45, .25]]) k.box(.07, .74, .07, WOOD.dark, w - .85 + x, .37, 1.45 + z); k.pole([w - 1.7, 0, 1.4], [w - 1.7, .45, 1.4], .2, .17, WOOD.log, 8);
    k.box(1.5, .05, .25, WOOD.plank, -.5, 1.5, -d + .25); for (const x of [-1, -.7, -.35, .05]) k.pole([x, 1.52, -d + .25], [x, 1.7, -d + .25], .065, .065, 0x8d9296, 12, { kind: 'metal' }), k.pole([x, 1.545, -d + .25], [x, 1.675, -d + .25], .0665, .0665, pick([0x8a4234, 0x5f6c57, 0x9c7c3a]), 12, { kind: 'paint', open: 1 });
    for (let i = 0; i < 9; i++) k.pole([-w + .5 + (i % 5) * .19, .1 + Math.floor(i / 5) * .17, -d + .2], [-w + .5 + (i % 5) * .19, .1 + Math.floor(i / 5) * .17, -d + .65], .09, .09, 0x8f6e4b, 9, { vary: .3, kind: 'bark' });
    for (let j = 0; j < 9; j++) for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, b = (i + 1) / 28 * TAU, q = (t, r, y) => [-w + 1.65 + Math.cos(t) * r, y, Math.sin(t) * r * 1.18], r0 = j / 9 * .86, r1 = (j + 1) / 9 * .86, m = (r0 + r1) / 2, c = [0x6a4438, 0x7c6a50, 0x5a4a3c, 0x6a4438, 0x857458, 0x5a4a3c, 0x7c6a50, 0x6a4438, 0x5a4a3c][j]; k.face([q(a, r0, .012), q(b, r0, .012), q(b, m, .026), q(a, m, .026)], c, { kind: 'rope', vary: .12 }); k.face([q(a, m, .026), q(b, m, .026), q(b, r1, .012), q(a, r1, .012)], c, { kind: 'rope', vary: .12 }); }
    const m = k.mesh(plainMat({ twoSided: 1 })); g.add(m);
    addWall(X - w, Z - d, X + w, Z - d, { h: 3 }); addWall(X + w, Z - d, X + w, Z + d, { h: 3 }); addWall(X - w, Z + d, X - w, Z - d, { h: 3 }); addWall(X - w, Z + d, X - .55, Z + d, { h: 3 }); addWall(X + .55, Z + d, X + w, Z + d, { h: 3 });
    addWall(X + w - .7, Z - 2.3, X + w - .7, Z - .4, { h: .6, r: .45 }); addWall(X + w - 1.2, Z + 1.45, X + w - .5, Z + 1.45, { h: .8, r: .3 }); addWall(X - w + .3, Z - .9, X - w + .3, Z + .9, { h: 1.5, r: .35 }); addRound(X - w - .3, Z, .6, 4);
    addFloor(X, Z, w, d + .15, 0, Y + .12);
    C.hearth = { x: X - w + .55, z: Z, y: Y + .18 }; C.rug = { x: X - w + 1.65, z: Z }; C.door = { x: X, z: Z + d, nx: 0, nz: 1 }; C.smoke = { x: X - w - .3, y: Y + h + rise + .7, z: Z };
    // things outside
    const o = new Kit(95), oy = (x, z) => landY(x, z);
    o.pole([44.6, oy(44.6, -199), -199], [44.6, oy(44.6, -199) + .55, -199], .34, .32, WOOD.log, 14, { kind: 'bark' }); for (let i = 0; i < 8; i++) o.pole([46.2 + (i % 4) * .2, oy(46.5, -200) + .1 + Math.floor(i / 4) * .17, -200.3], [46.2 + (i % 4) * .2, oy(46.5, -200) + .1 + Math.floor(i / 4) * .17, -199.8], .095, .095, 0x8f6e4b, 9, { vary: .3, kind: 'bark' });
    this.put(o, 0, 0, 0); addRound(44.6, -199, .36, .6);
  },
  unseen: new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }),
  /* The room that holds this spot, if there is one. */
  roomAt(x, z) { for (const R of this.rooms) if (Math.abs(x - R.x) < R.w && Math.abs(z - R.z) < R.d) return R; return null; },
  /* When someone is inside, hide the roof and whichever walls are between them and the camera. A camera that stands in the room sees the roof.
     A room: x, z, w and d (half as wide and deep), y (its floor), roofY (how high the walls are), parts [{ name, nx, nz, node, at }], door { x, z, nx, nz }, way (spots to walk by from the door in),
     draft (how much of the cold gets in), light (see GLSL_ROOM). */
  peekInside(p, cam) {
    const here = this.room = this.roomAt(p.x, p.z); let near = null, best = 1e9;
    for (const C of this.rooms) {
      const d = far(cam.x, cam.z, C.x, C.z); if (d < best) { best = d; near = C; } const inside = C === here; if (!inside && !C.open) continue; C.open = inside;
      const room = Math.abs(cam.x - C.x) < C.w && Math.abs(cam.z - C.z) < C.d && cam.y < C.y + C.roofY;
      for (const q of C.parts) {      // what is hidden still throws its shadow, so no sun falls into the room
        const see = !inside || (q.name === 'roof' ? room : ((cam.x - q.at[0]) * q.nx + (cam.z - q.at[1]) * q.nz) < .3); if (q.seen === see) continue; q.seen = see;
        q.node.traverse(m => { if (!m.isMesh) return; if (!m.userData.look) m.userData.look = m.material; m.material = see ? m.userData.look : this.unseen; });
      }
    }
    if (near && near !== this.lit) { this.lit = near; const L = near.light; U.uRoom.value.set(near.x, near.y - .02, near.z); U.uRoomSize.value.set(...L.size); U.uRoomDoor.value.set(...L.door, 0); U.uRoomWin.value.set(...L.win); }
    return here;
  },

  /* ---- the thieves' camp ---- */
  tent(x, z, turn, color) {
    const k = new Kit(Math.round(x)), L = 1.6, w = 1.25, h = 1.75, y = landY(x, z);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const z0 = lerp(-L, L, i / 4), z1 = lerp(-L, L, (i + 1) / 4), dip = q => h - .1 * (1 - (q / L) ** 2); k.face([[s * w, 0, z0], [s * w, 0, z1], [s * .5, dip(z1) * .55, z1], [s * .5, dip(z0) * .55, z0]], color, { vary: .03, kind: 'canvas' }); k.face([[s * .5, dip(z0) * .55, z0], [s * .5, dip(z1) * .55, z1], [0, dip(z1), z1], [0, dip(z0), z0]], color, { vary: .03, kind: 'canvas' }); }
    for (const f of [[[-w, 0, -L], [w, 0, -L], [0, h, -L]], [[w * .45, 0, L], [w, 0, L], [0, h, L]], [[-w, 0, L], [-w * .75, 0, L + .2], [0, h, L]]]) k.face(f, color, { vary: .03, kind: 'canvas' }); k.pole([0, 0, L], [0, h + .12, L], .035, .035, WOOD.dark, 5); k.pole([0, 0, -L], [0, h + .12, -L], .035, .035, WOOD.dark, 5);
    for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) k.pole([0, h, sz * L], [sx * 1.0, 0, sz * (L + 1.1)], .012, .012, 0xb09566, 3);
    this.put(k, x, y, z, turn, thinMat()); const c = Math.cos(turn), s = Math.sin(turn);
    addWall(x - s * L * .8, z - c * L * .8, x + s * L * .8, z + c * L * .8, { h: 2, r: .95 });
  },
  camp() {
    this.tent(210, -258, .5, 0x8f8468); this.tent(216, -262, -.1, 0x4d6d84); this.tent(224, -259, -.6, 0x5f6650);
    const k = new Kit(14), Y = (x, z) => landY(x, z);
    const crate = (x, z, s, t, up = 0) => { const y = Y(x, z) + up; k.at(x, y, z, t); k.box(s * .93, s * .93, s * .93, 0x3a2c20, 0, s / 2, 0); const n = Math.max(3, Math.round(s / .2)), w = s / n; for (let i = 0; i < n; i++) { const q = -s / 2 + (i + .5) * w; for (const e of [-1, 1]) { k.box(s, w * .93, .025, WOOD.plank, 0, s / 2 + q, e * s * .478, 0, 0, 0, { vary: .28 }); k.box(.025, w * .93, s * .95, WOOD.plank, e * s * .478, s / 2 + q, 0, 0, 0, 0, { vary: .28 }); } k.box(s, .025, w * .93, WOOD.plank, 0, s * .975, q, 0, 0, 0, { vary: .28 }); } for (const a of [-1, 1]) for (const e of [-1, 1]) { k.box(.07, s * 1.01, .035, WOOD.dark, a * (s / 2 - .04), s / 2, e * (s / 2 + .01)); k.box(s * 1.03, .075, .04, WOOD.dark, 0, s / 2 + a * (s / 2 - .05), e * (s / 2 + .014)); } k.at(); if (!up) addRound(x, z, s * .62, s); };
    crate(207, -246, .9, .3); crate(208.1, -245.6, .7, .8); crate(207.4, -246.1, .6, 1.1, .9); crate(228, -250, .8, .5); crate(226.6, -263.5, .9, .2);
    for (const [x, z, c] of [[212.5, -243, 0x4d6a72], [213.3, -243.4, 0x7d3a2c], [229, -251.2, 0x6d6a4a]]) { const y = Y(x, z); k.pole([x, y, z], [x, y + .9, z], .29, .29, c, 16, { kind: 'rust', worn: .45, straight: 1 }); for (const h of [.3, .6]) k.pole([x, y + h - .015, z], [x, y + h + .015, z], .302, .302, c, 16, { kind: 'rust', worn: .6, open: 1, straight: 1, bare: 1 }); addRound(x, z, .32, 1); }
    this.campStuff(k, Y);
    for (const [x, z, t] of [[215.2, -249.8, .9]]) { const y = Y(x, z) + .2, c = Math.cos(t), s = Math.sin(t); k.pole([x - s * .9, y, z - c * .9], [x + s * .9, y, z + c * .9], .2, .19, WOOD.log, 12, { kind: 'bark' }); addWall(x - s * .8, z - c * .8, x + s * .8, z + c * .8, { h: .4, r: .15 }); }
    this.put(k, 0, 0, 0);
    const c = this.CORRAL;
    this.fence([[238.4, c.z1], [c.x1, c.z1], [c.x1, c.z0], [c.x0, c.z0], [c.x0, c.z1], [233.8, c.z1]], { seed: 21 });
    this.gate('corral', 233.8, c.z1, 238.4, c.z1, 1.9).set(false, true);
    for (const [x, z] of [[212, -248], [226, -246], [231.4, -254.6]]) { const y = Y(x, z), q = new Kit(3); q.pole([x, y, z], [x, y + 2.1, z], .06, .05, WOOD.dark, 6); q.pole([x, y + 2, z], [x + .4, y + 2.05, z], .03, .03, WOOD.dark, 5); this.put(q, 0, 0, 0); this.lamp(x + .36, y + 2.0, z); }
  },

  /* What three men drag up a hill when nobody is using it anymore: car seats, road signs, drums, a shopping cart. */
  campStuff(k, Y) {
    const V = { kind: 'canvas', straight: 1, bare: 1, vary: .08 }, R = { kind: 'rust', worn: .4, bare: 1 }, c = new Kit(15), G = 0x8f9391;
    // seats out of dead cars, around the fire
    const seat = (x, z, t, w, n, col, head) => { const y = Y(x, z), q = w / n; k.at(x, y, z, t); k.box(w, .16, .56, 0x2c2a28, 0, .12, .02, 0, 0, 0, { kind: 'rust', worn: .5 }); for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * q; k.pole([a, .29, -.24], [a, .31, .34], q * .56, q * .56, col, 9, V); k.pole([a, .34, -.27], [a, .92, -.43], q * .56, q * .52, col, 9, V); } k.pole([-w / 2, .93, -.43], [w / 2, .93, -.43], .075, .075, col, 10, V); k.pole([-w / 2, .27, .33], [w / 2, .27, .33], .075, .075, col, 10, V); if (head) { k.box(.26, .20, .10, col, 0, 1.14, -.47, -.2, 0, 0, { kind: 'canvas' }); for (const s of [-.06, .06]) k.pole([s, .96, -.44], [s, 1.06, -.46], .008, .008, G, 5, R); } k.at(); const C = Math.cos(t), S = Math.sin(t); addWall(x - C * w * .4 - S * .1, z + S * w * .4 - C * .1, x + C * w * .4 - S * .1, z - S * w * .4 - C * .1, { h: .45, r: .26 }); };
    seat(218, -255.3, 0, 1.36, 9, 0x7a5238); seat(221.2, -250, -2.02, .54, 4, 0x4c5058, true);
    // a pot over the fire, on three pieces of steel bar
    { const x = 218, z = -251.6, y = Y(x, z); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .5; k.pole([x + Math.cos(a) * .82, y - .05, z + Math.sin(a) * .82], [x - Math.cos(a) * .07, y + 1.8, z - Math.sin(a) * .07], .014, .014, 0x6a4632, 6, R); } k.pole([x, y + 1.66, z], [x, y + 1.18, z], .006, .006, 0x4a4643, 4, R); k.pole([x, y + .92, z], [x, y + 1.10, z], .13, .15, 0x2b2927, 14, { kind: 'metal', straight: 1, bare: 1 }); k.pole([x, y + 1.10, z], [x, y + 1.12, z], .158, .158, 0x3b3835, 14, { kind: 'metal', straight: 1, bare: 1 }); }
    // supper table: a road sign on two milk crates
    { const x = 222.7, z = -254.9, t = .5, y = Y(x, z), C = Math.cos(t), S = Math.sin(t); k.at(x, y, z, t); for (const s of [-1, 1]) for (const h of [.02, .32]) { k.box(.32, .03, .32, 0x9a3a2c, s * .4, h, 0, 0, 0, 0, { kind: 'plain' }); for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(.03, .28, .03, 0x9a3a2c, s * .4 + a * .145, h + .15, b * .145, 0, 0, 0, { kind: 'plain' }); for (const a of [-1, 1]) for (const v of [.10, .19]) { k.box(.30, .035, .012, 0x9a3a2c, s * .4, h + v, a * .15, 0, 0, 0, { kind: 'plain' }); k.box(.012, .035, .30, 0x9a3a2c, s * .4 + a * .15, h + v, 0, 0, 0, 0, { kind: 'plain' }); } } k.box(1.6, .018, 1.22, G, 0, .632, 0, 0, 0, 0, { kind: 'rust', worn: .3 });
      for (const [a, b, f] of [[-.5, .2, 0x8c3d2e], [-.38, .32, 0x55704c], [.46, -.3, 0xa58a4a], [.3, .34, 0x8f8b82]]) k.pole([a, .645, b], [a, .755, b], .037, .037, f, 10, { ...R, worn: .3 }); k.pole([.1, .645, -.12], [.1, .69, -.12], .12, .14, 0x2b2927, 14, { kind: 'metal', straight: 1, bare: 1 }); k.box(.24, .02, .035, 0x2b2927, .34, .69, -.12, 0, 0, .06, { kind: 'metal' }); k.at(); const b = Signs.board('limit'); b.position.set(x, y + .643, z); b.rotation.set(-Math.PI / 2, 0, t + Math.PI / 2); this.all.add(b); addWall(x - C * .5, z + S * .5, x + C * .5, z - S * .5, { h: .7, r: .5 }); }
    // drums from the road crew, orange and white, and one of their fences
    const cone = (x, z, lean = 0) => { const y = Y(x, z); k.at(x, y, z, k.r() * 6); k.pole([0, 0, 0], [0, .06, 0], .29, .29, 0x2b2927, 14, { kind: 'rubber', straight: 1, bare: 1 }); [[.06, .28, 0xb5562a], [.28, .44, 0xc9c4b6], [.44, .62, 0xb5562a], [.62, .78, 0xc9c4b6], [.78, .98, 0xb5562a]].forEach(([a, b, q]) => k.pole([lean * a, a, 0], [lean * b, b, 0], lerp(.25, .20, a), lerp(.25, .20, b), q, 14, { kind: 'plain', straight: 1, open: a < .7 ? 1 : 0, bare: a < .7 ? 1 : 0 })); k.at(); addRound(x, z, .28, 1); };
    cone(211.1, -246.9); cone(230.6, -256.4, .06); cone(206.2, -243.6, -.05);
    { const x = 229.6, z = -244.2, t = -.7, y = Y(x, z), C = Math.cos(t), S = Math.sin(t); k.at(x, y, z, t); for (const s of [-1, 1]) for (const e of [-1, 1]) k.pole([s * .95, 0, e * .32], [s * .95, 1.12, 0], .022, .022, 0x8d8d88, 6, R); for (const h of [.52, .92]) for (let i = 0; i < 8; i++) k.box(.262, .22, .025, i % 2 ? 0xc9c4b6 : 0xb5562a, (i - 3.5) * .262, h, .10 * (1.12 - h) + .06, 0, 0, 0, { kind: 'paint', worn: .3, sharp: 1 }); k.at(); addWall(x - C * .9, z + S * .9, x + C * .9, z - S * .9, { h: 1.1, r: .18 }); }
    // what people paid with: gas cans, tires, a cart full of somebody's things
    for (const [x, z, t, q] of [[208.35, -245.1, .3, 0x9c2a1e], [208.72, -245.45, 1.2, 0x9c2a1e], [209.0, -245.0, 2.3, 0x4d5a3c]]) { const y = Y(x, z); k.at(x, y, z, t); k.box(.17, .33, .33, q, 0, .165, 0, 0, 0, 0, { kind: 'rust', worn: .35 }); k.box(.03, .03, .20, q, 0, .375, .03, 0, 0, 0, { kind: 'rust', worn: .35 }); k.pole([0, .33, -.11], [0, .42, -.19], .022, .018, 0xb59a3a, 7, R); k.at(); } addRound(208.65, -245.2, .42, .4);
    const tire = (x, y, z, a0 = 0) => { for (let i = 0; i < 14; i++) { const p = a => [x + Math.cos(a) * .24, y, z + Math.sin(a) * .24]; k.pole(p(a0 + i / 14 * TAU), p(a0 + (i + 1) / 14 * TAU), .092, .092, 0x3a3836, 7, { kind: 'rubber', bare: 1, open: 1, straight: 1 }); } };
    for (const [x, z, n] of [[204.6, -249.2, 4], [205.3, -249.6, 2], [226.9, -261.4, 3]]) { const y = Y(x, z); for (let i = 0; i < n; i++) tire(x + (k.r() - .5) * .07, y + .10 + i * .18, z + (k.r() - .5) * .07, i); addRound(x, z, .36, n * .18 + .1); }
    { const x = 213.2, z = -259.6, t = .9, y = Y(x, z), W = [], w = { kind: 'metal', bare: 1 }; k.at(x, y, z, t); const P = (u, v, e) => [e * lerp(.21, .29, v), .44 + v * .50, lerp(-.40, lerp(.34, .52, v), u)]; for (const v of [0, .25, .5, .75, 1]) { for (const e of [-1, 1]) W.push([P(0, v, e), P(1, v, e)]); W.push([P(1, v, -1), P(1, v, 1)], [P(0, v, -1), P(0, v, 1)]); } for (let i = 0; i <= 7; i++) for (const e of [-1, 1]) W.push([P(i / 7, 0, e), P(i / 7, 1, e)]); for (let i = 1; i < 5; i++) W.push([P(1, 0, i / 2.5 - 1), P(1, 1, i / 2.5 - 1)], [P(0, 0, i / 2.5 - 1), P(1, 0, i / 2.5 - 1)]); for (const [a, b] of W) k.pole(a, b, .0055, .0055, G, 4, w);
      for (const e of [-1, 1]) { k.pole([e * .24, .10, -.42], [e * .24, .46, -.36], .013, .013, G, 5, w); k.pole([e * .24, .12, -.44], [e * .20, .14, .46], .013, .013, G, 5, w); k.pole([e * .28, .94, -.40], [e * .27, 1.02, -.56], .013, .013, G, 5, w); for (const q of [-.42, .42]) k.pole([e * .22 - .02, .06, q], [e * .22 + .02, .06, q], .06, .06, 0x2b2927, 10, { kind: 'rubber', straight: 1, bare: 1 }); } k.pole([-.27, 1.02, -.56], [.27, 1.02, -.56], .019, .019, 0x9c2a1e, 7, { kind: 'plain', bare: 1 }); k.lump(.23, 0x6c6a52, .02, .66, .20, { kind: 'canvas', flat: .8, rough: .15, detail: 2 }); k.lump(.20, 0x7b4a3a, -.05, .70, -.18, { kind: 'canvas', flat: .8, rough: .15, detail: 2 }); k.box(.30, .20, .24, 0xa07c50, .02, .92, .06, .2, .5, .1, { kind: 'canvas' }); k.at(); addRound(x, z, .5, .95); }
    // washing
    { const A = [218.6, -260.5], B = [222.0, -262.4], ya = Y(...A), yb = Y(...B), at = u => [lerp(A[0], B[0], u), lerp(ya, yb, u) + 1.72 - Math.sin(u * Math.PI) * .13, lerp(A[1], B[1], u)], L = far(...A, ...B); for (const [p, y] of [[A, ya], [B, yb]]) { k.pole([p[0], y - .1, p[1]], [p[0], y + 1.8, p[1]], .035, .03, G, 7, { kind: 'rust', worn: .5 }); addRound(p[0], p[1], .08, 1.7); } for (let i = 0; i < 10; i++) k.pole(at(i / 10), at((i + 1) / 10), .006, .006, 0xb09566, 4, { kind: 'rope', bare: 1 });
      const nx = -(B[1] - A[1]) / L, nz = (B[0] - A[0]) / L, flat = (u, P, col) => { for (const f of P) c.face(f.map(([a, b]) => { const p = at(u + a / L), s = Math.sin(a * 9 + u * 20) * .05 * Math.min(1, -b * 2); return [p[0] + nx * s, p[1] + b, p[2] + nz * s]; }), col, { kind: 'canvas', vary: .05 }); };
      flat(.10, [[[0, 0], [0, -.52], [.15, -.52], [.15, 0]], [[.15, 0], [.15, -.52], [.30, -.52], [.30, 0]], [[.30, 0], [.30, -.52], [.44, -.52], [.44, 0]], [[0, -.52], [.02, -1.16], [.17, -1.16], [.21, -.52]], [[.23, -.52], [.27, -1.18], [.42, -1.18], [.44, -.52]], [[0, 0], [-.13, -.44], [-.03, -.47], [0, -.22]], [[.44, 0], [.44, -.22], [.48, -.47], [.57, -.44]]], 0x9a4a3c);
      flat(.44, [[[0, 0], [0, -.9], [.3, -.92], [.3, 0]], [[.3, 0], [.3, -.92], [.62, -.88], [.62, 0]]], 0x77806f); flat(.72, [[[0, 0], [0, -.5], [.24, -.52], [.24, 0]], [[.24, 0], [.24, -.52], [.5, -.48], [.5, 0]]], 0xbfb59a); }
    this.put(c, 0, 0, 0, 0, thinMat());
    // a wall of junk to keep the wind off, and a sign for anybody who gets this far
    { const j = new Kit(16); Road.junk(j, [[212, -266.4], [219, -267.2], [227.4, -265.0]], { h: 1.5 }); this.put(j, 0, 0, 0); }
    { const x = 202.2, z = -243.2, y = Y(x, z), b = Signs.board('keep'), q = new Kit(18); b.position.set(x, y + 1.12, z); b.rotation.set(0, -1.25, .05, 'YXZ'); this.all.add(b); q.at(x, y, z, -1.25); for (const s of [-.44, .44]) q.pole([s, -.2, -.05], [s, 1.5, -.05], .04, .035, WOOD.dark, 6); q.at(); this.put(q, 0, 0, 0); addWall(x - Math.cos(-1.25) * .5, z + Math.sin(-1.25) * .5, x + Math.cos(-1.25) * .5, z - Math.sin(-1.25) * .5, { h: 1.6, r: .1, small: true }); }
    for (let i = 0; i < 11; i++) { const a = k.r() * TAU, r = 1.7 + k.r() * 2.4, x = 218 + Math.cos(a) * r, z = -251.6 + Math.sin(a) * r, y = Y(x, z) + .036, b = k.r() * 6; k.pole([x, y, z], [x + Math.cos(b) * .11, y, z + Math.sin(b) * .11], .036, .036, pick([0x8c3d2e, 0x55704c, 0xa58a4a, 0x8f8b82]), 9, { ...R, worn: .5 }); }
  },

  /* ---- odds and ends ---- */
  odds() {
    const k = new Kit(17), Y = (x, z) => landY(x, z), h = PLACE.hill;
    const seat = (x, z, t, L = 1) => { const y = Y(x, z) + .22, c = Math.cos(t), s = Math.sin(t); k.pole([x - s * L, y, z - c * L], [x + s * L, y, z + c * L], .24, .22, WOOD.log, 12, { vary: .1, kind: 'bark' }); };
    seat(h.x + 1.9, h.z - 3.4, 1.25); this.hillSeat = { x: h.x + 1.9, z: h.z - 3.4 };
    // the yard: fire ring, seat, chopping block, post with a sign
    seat(-7.2, 244.8, 1.2); seat(-9.6, 247.6, .1); this.yardFire = { x: -7.2, z: 247.4 };
    const cx = 8.4, cz = 249, y = Y(cx, cz); k.pole([cx, y, cz], [cx, y + .5, cz], .34, .31, WOOD.log, 14, { kind: 'bark' }); this.axe = Thing.axe(); this.axe.position.set(cx + .16, y + .72, cz); this.axe.rotation.set(0, -Math.PI / 2, 0); this.axe.rotateX(2.45); this.all.add(this.axe); this.block = { x: cx, z: cz, y: y + .5 }; addRound(cx, cz, .36, .6);
    for (let i = 0; i < 10; i++) k.pole([cx + 1.2 + (i % 5) * .2, y + .1 + Math.floor(i / 5) * .17, cz + .8], [cx + 1.2 + (i % 5) * .2, y + .1 + Math.floor(i / 5) * .17, cz + 1.3], .095, .095, 0x94724e, 9, { vary: .3, kind: 'bark' });
    k.pole([-3.6, Y(-3.6, 237) - .2, 237], [-3.6, Y(-3.6, 237) + 1.25, 237], .07, .06, WOOD.dark, 6); k.box(.95, .26, .06, WOOD.plank, -3.6, Y(-3.6, 237) + 1.05, 236.93, 0, 0, .04);
    this.put(k, 0, 0, 0);
    this.fence([[-22, 252], [-22, 236], [-14, 229]], { seed: 3 }); this.fence([[18, 262], [18, 272], [-16, 272], [-22, 262]], { seed: 4 });
  },

  update(dt) {
    for (const n in this.gates) { const g = this.gates[n]; if (g.open !== g.goal) { g.open = step(g.open, g.goal, dt * 1.5); g.mesh.rotation.y = g.base + g.swing * smooth(0, 1, g.open); } }
    const b = this.span; b.t += dt; if (b.broken) b.fall += dt; b.sway = Math.max(0, b.sway - dt * .8); this.poseBridge(b);
  },
};

/* ---- small things ---- */
const Thing = {
  mesh(name, make, mat) { const m = new THREE.Mesh(shapeOnce('thing' + name, make), mat || plainMat({ twoSided: 1 })); m.castShadow = m.receiveShadow = true; return m; },
  /* The box the pup arrives in. */
  box() {
    return this.mesh('box', () => {
      const k = new Kit(6), w = .36, d = .27, h = .30;
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { k.box(w * 2, h / 3 * .92, .022, 0xb58d5e, 0, h / 6 + i * h / 3, s * d, 0, 0, 0, { vary: .22 }); k.box(.022, h / 3 * .92, d * 2, 0xb58d5e, s * w, h / 6 + i * h / 3, 0, 0, 0, 0, { vary: .22 }); }
      for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) k.box(.05, h, .05, 0x8f6b45, x * (w - .03), h / 2, z * (d - .03));
      k.box(w * 2, .02, d * 2, 0x9a754d, 0, .012, 0);
      for (let i = 0; i < 9; i++) k.lump(.1 + k.r() * .05, i % 3 ? 0xa33c2c : 0x7d2d22, (k.r() - .5) * w * 1.4, .06, (k.r() - .5) * d * 1.3, { flat: .5, rough: .3, kind: 'canvas' });
      k.face([[w * .7, h - .02, d + .015], [w * .95, h - .08, d + .06], [w * .8, .06, d + .03], [w * .5, .1, d + .014]], 0xa33c2c, { kind: 'canvas' });
      return k.shape();
    });
  },
  bowl() { return this.mesh('bowl', () => { const k = new Kit(6), n = 12; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, p = (q, r, y) => [Math.cos(q) * r, y, Math.sin(q) * r]; k.face([p(a, .11, 0), p(a, .135, .07), p(b, .135, .07), p(b, .11, 0)], 0x4f7f96, { kind: 'metal' }); k.face([p(a, .118, .07), p(a, .1, .03), p(b, .1, .03), p(b, .118, .07)], 0x3f6a80, { kind: 'metal' }); k.face([p(a, .135, .07), p(a, .118, .07), p(b, .118, .07), p(b, .135, .07)], 0x5b8ca4, { kind: 'metal' }); k.face([[0, .045, 0], p(b, .108, .045), p(a, .108, .045)], 0xa4683c); } return k.shape(); }); },
  stick() { return this.mesh('stick', () => { const k = new Kit(6); k.pole([-.2, 0, 0], [.02, .015, .01], .017, .016, 0x8b6a47, 6); k.pole([.02, .015, .01], [.2, 0, -.01], .016, .012, 0x8b6a47, 6); k.pole([.05, .012, 0], [.09, .05, .03], .008, .005, 0x8b6a47, 4); return k.shape(); }); },
  hat() { return this.mesh('hat', () => { const g = capShape(OUTFITS.man.cap, OUTFITS.man.capRim).clone(); g.scale(1, .55, 1.03); return g; }, wearMat({ twoSided: 1 })); },
  /* The same hat hanging from the dog's teeth by its edge. */
  hatLimp() { return this.mesh('hatlimp', () => { const g = capShape(OUTFITS.man.cap, OUTFITS.man.capRim).clone(), q = g.attributes.position; for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), d = part(0, .15, y), w = Math.abs(x) / .1; q.setXYZ(i, x * lerp(.72, .92, d) + .012 * d, .012 - y * 1.12 - .045 * w * w * (1 - d * .4), z * lerp(.16, .34, Math.sin(d * Math.PI)) + .018 * Math.sin(x * 34 + y * 20) * (.4 + d)); } g.computeVertexNormals(); return g; }, wearMat({ twoSided: 1 })); },
  axe() { return this.mesh('axe', axeShape, wearMat({ twoSided: 1 })); },
  round() { return this.mesh('round', () => { const k = new Kit(6); k.pole([0, 0, 0], [0, .36, 0], .125, .118, 0x8f6e4b, 11, { vary: .2, kind: 'bark' }); k.pole([0, .355, 0], [0, .364, 0], .114, .114, 0xc9a878, 11, { vary: .05 }); return k.shape(); }, plainMat({ snow: .4 })); },
  half() { return this.mesh('half', () => { const k = new Kit(6), n = 6; for (let i = 0; i < n; i++) { const a = i / n * Math.PI, b = (i + 1) / n * Math.PI, p = (q, z) => [Math.cos(q) * .12, Math.sin(q) * .12, z]; k.face([p(a, -.18), p(a, .18), p(b, .18), p(b, -.18)], 0x8f6e4b, { vary: .2, kind: 'bark' }); k.face([[0, 0, .18], p(b, .18), p(a, .18)], 0xc9a878, { kind: 'plank' }); k.face([[0, 0, -.18], p(a, -.18), p(b, -.18)], 0xc9a878, { kind: 'plank' }); } k.face([[-.12, 0, -.18], [.12, 0, -.18], [.12, 0, .18], [-.12, 0, .18]], 0xd0b080, { kind: 'plank' }); return k.shape(); }); },
  rag() { return this.mesh('rag', () => { const k = new Kit(6), P = [[0, .02, 0], [.16, .05, .03], [.22, .01, .16], [.05, .06, .15], [-.1, .02, .12], [-.14, .05, -.02], [.03, .03, -.12]]; for (let i = 1; i < 6; i++) k.face([P[0], P[i], P[i + 1]], 0xc23b2a, { vary: .25, kind: 'canvas' }); k.face([P[0], P[6], P[1]], 0xb23325, { kind: 'canvas' }); return k.shape(); }); },
  wood() { return this.mesh('wood', () => { const k = new Kit(6); for (const [x, y, t] of [[-.1, .07, .1], [.1, .07, -.08], [0, .2, .02]]) k.pole([x - t, y, -.26], [x + t, y, .26], .075, .07, 0x8f6e4b, 8, { vary: .3, kind: 'bark' }); return k.shape(); }, plainMat({ snow: .5 })); },
  tin() { return this.mesh('tin', () => { const k = new Kit(6); k.pole([0, 0, 0], [0, .11, 0], .045, .045, 0x9da3a8, 9); k.pole([0, .02, 0], [0, .09, 0], .047, .047, 0xa8412f, 12, { kind: 'paint' }); return k.shape(); }); },
  sack() { return this.mesh('sack', () => { const k = new Kit(6); k.lump(.2, 0xb79f74, 0, .17, 0, { flat: 1.1, rough: .16, detail: 2, kind: 'canvas' }); k.pole([0, .33, 0], [0, .44, 0], .06, .1, 0xa89068, 9, { kind: 'canvas' }); k.pole([0, .335, 0], [0, .36, 0], .066, .066, 0x7d5a38, 9, { kind: 'rope' }); return k.shape(); }, plainMat({ snow: .4 })); },
  fish() { return this.mesh('fish', () => { const k = new Kit(6); k.lump(.07, 0x8fa3a6, 0, .04, 0, { flat: .6, rough: .05, detail: 2, kind: 'metal' }); k.pole([0, .04, -.16], [0, .04, .1], .012, .05, 0x8fa3a6, 10, { kind: 'metal' }); k.pole([0, .04, .1], [0, .04, .24], .05, .016, 0x9db0b0, 10, { kind: 'metal' }); k.face([[0, .04, -.14], [.0, .1, -.24], [.0, -.01, -.24]], 0x7c9092); return k.shape(); }); },
  berries() { return this.mesh('berries', () => {
    const k = new Kit(9), r = k.r, tips = [], unit = (x, y, z) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };
    const grow = (a, d, len, w, left) => { const b = [a[0] + d[0] * len, a[1] + d[1] * len, a[2] + d[2] * len]; k.pole(a, b, w, w * .72, 0x5e4436, left ? 5 : 4, { kind: 'bark', bare: 1, open: 1, straight: 1, vary: .2 }); if (!left) { tips.push(b); return; } if (r() < .5) tips.push(b); for (let i = 0; i < left + 1; i++) grow(b, unit(d[0] + (r() - .5) * 1.2, d[1] + (r() - .4) * .7, d[2] + (r() - .5) * 1.2), len * (.58 + r() * .26), w * .7, left - 1); };
    for (let i = 0; i < 10; i++) { const a = i * 2.4, o = .22 + r() * .50; grow([Math.cos(a) * .03, -.04, Math.sin(a) * .03], unit(Math.cos(a) * o, .9, Math.sin(a) * o), .19 + r() * .09, .0075, 2); }
    tips.forEach((t, i) => { if (r() < .45) return; const n = 3 + Math.floor(r() * 5), red = pick([0xa81f1c, 0xb8302a, 0x8f1a1a]); for (let j = 0; j < n; j++) k.lump(.0125 + r() * .003, red, t[0] + (r() - .5) * .046, t[1] - .008 - r() * .042, t[2] + (r() - .5) * .046, { low: 1, rough: 0, soft: 1, vary: .12, kind: 'plain' });
      if (r() < .4) { const a = r() * TAU, l = .035 + r() * .02, x = Math.cos(a) * l, z = Math.sin(a) * l; k.face([t, [t[0] + x * .5 - z * .4, t[1] - .010, t[2] + z * .5 + x * .4], [t[0] + x, t[1] - .024, t[2] + z], [t[0] + x * .5 + z * .4, t[1] - .010, t[2] + z * .5 - x * .4]], pick([0x7a3f24, 0x8a5a2c, 0x6a3426]), { kind: 'plain', vary: .2 }); } });
    return k.shape(); }, plainMat({ snow: .55, twoSided: 1 })); },
  bandage() { return this.mesh('bandage', () => { const k = new Kit(6); k.pole([0, -.035, 0], [0, .035, 0], .038, .036, 0xc23b2a, 9); k.face([[.036, .02, 0], [.07, .045, .012], [.066, .0, .01]], 0xb23325); return k.shape(); }); },
  rifle() { return this.mesh('rifle', rifleShape, wearMat({ twoSided: 1 })); },
  lantern() { return this.mesh('lamp', lanternShape, wearMat({ twoSided: 1 })); },
  key() { return this.mesh('key', () => { const k = new Kit(6); const iron = { kind: 'metal' }; k.pole([0, 0, 0], [.09, 0, 0], .008, .008, 0x6f7072, 8, iron); k.box(.012, .032, .008, 0x6f7072, .084, -.018, 0, 0, 0, 0, iron); k.box(.009, .024, .008, 0x6f7072, .064, -.014, 0, 0, 0, 0, iron); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, b = (i + 1) / 8 * TAU; k.pole([-.025 + Math.cos(a) * .025, Math.sin(a) * .025, 0], [-.025 + Math.cos(b) * .025, Math.sin(b) * .025, 0], .007, .007, 0x6f7072, 6, iron); } return k.shape(); }); },
};
