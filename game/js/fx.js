'use strict';
/* Flames, smoke, sparks, dust, splashes, firelight, footprints and scent. */

const FX = {
  soft: null, glow: null, lights: [], sources: [], fires: [],

  build(scene) {
    this.scene = scene;
    this.soft = this.cloud(scene, 900, false); this.glow = this.cloud(scene, 520, true);
    // Only three real lights ever exist. They jump to whichever fires and lanterns are closest.
    for (let i = 0; i < 3; i++) { const l = new THREE.PointLight(0xffa050, 0, 26, 1.6); scene.add(l); this.lights.push(l); }
    this.halo = this.cloud(scene, 40, true); this.buildFlames(scene);
    this.prints = new Prints(scene, 420); this.story = new Prints(scene, 520);
  },

  cloud(scene, n, add) {
    const g = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), look = new Float32Array(n * 3), col = new Float32Array(n * 3);
    for (const [name, a, s] of [['position', pos, 3], ['aLook', look, 3], ['aTint', col, 3]]) { const b = new THREE.BufferAttribute(a, s); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, b); }
    const m = new THREE.Points(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending,
      uniforms: { uPix: { value: 600 }, uDogEyes: U.uDogEyes },
      vertexShader: 'attribute vec3 aLook; attribute vec3 aTint; varying vec4 vC; varying vec2 vWho; uniform float uPix; void main(){ vWho = vec2(aLook.z, aLook.x); vec4 mv = viewMatrix*vec4(position,1.); gl_Position = projectionMatrix*mv; float d = max(-mv.z,.2); gl_PointSize = min(aLook.x*uPix/d, 420.); vC = vec4(aTint, aLook.y*smoothstep(.2,1.1,d)); }',
      fragmentShader: `varying vec4 vC; varying vec2 vWho; uniform float uDogEyes; ${GLSL_NOISE}${GLSL_DOG} void main(){ vec2 q = gl_PointCoord-.5; float r = length(q)*2.; float a = vC.a*pow(max(1.-r,0.), ${add ? '1.6' : '1.1'}); ${add ? '' : 'if (vWho.y > .3) { float n = softNoise(q*4.+vWho.x*71.)*.6 + softNoise(q*9.-vWho.x*53.)*.4; a *= smoothstep(.22,.74,n+(1.-r)*.30)*1.35; }'} if (a < .004) discard; vec3 c = vC.rgb; if (uDogEyes > 0.) c = mix(c, dogSight(c), uDogEyes); gl_FragColor = vec4(c, a); }`,
    }));
    m.frustumCulled = false; m.renderOrder = 7; scene.add(m);
    return { m, n, list: [], pos, look, col };
  },

  /* One puff. o: size, grow, life, v:[x,y,z], up (rises), drag, color, color2, alpha, fall */
  puff(glow, x, y, z, o) {
    const c = glow ? this.glow : this.soft;
    if (c.list.length >= c.n) c.list.shift();
    c.list.push({ x, y, z, vx: o.v ? o.v[0] : 0, vy: o.v ? o.v[1] : 0, vz: o.v ? o.v[2] : 0, age: 0, life: o.life || 1, size: o.size || .3, grow: o.grow || 0, up: o.up || 0, drag: o.drag || 0, fall: o.fall || 0, alpha: o.alpha === undefined ? .5 : o.alpha, c1: o.tint || shown(o.color), c2: o.tint || shown(o.color2 === undefined ? o.color : o.color2), windy: o.windy || 0, floor: o.floor, seed: Math.random() });
  },
  smoke(x, y, z, big = 1, dark = 0) { this.puff(false, x + rand(-.1, .1) * big, y, z + rand(-.1, .1) * big, { size: .35 * big, grow: .55 * big, life: rand(2.2, 3.8), v: [rand(-.1, .1), rand(.7, 1.1), rand(-.1, .1)], drag: .12, color: dark ? 0x4a4643 : 0xb9b6b2, alpha: .2, windy: .5 }); },
  /* Smoke out of a chimney: thick at the top, then it drifts off and thins out. It takes on the color of the air. */
  chimney(p) { this.puff(false, p.x + rand(-.1, .1), p.y, p.z + rand(-.1, .1), { size: rand(.55, .8), grow: rand(.34, .52), life: rand(5, 9), v: [rand(-.12, .12), rand(1.1, 1.6), rand(-.12, .12)], drag: .16, tint: U.uHaze.value.clone().lerp(tmpC.setRGB(1, 1, 1), .22 * part(.3, 3, Sky.now.sunPower)), alpha: .34, windy: .5 }); },
  /* Black smoke off a burning house. The wind lays it over to one side. */
  blaze(x, y, z) { this.puff(false, x, y, z, { size: rand(1.2, 2.2), grow: rand(.6, 1.05), life: rand(7, 12), v: [rand(2.2, 3.2), rand(1.4, 2.4), rand(-.3, .3)], drag: .07, color: 0x3a1c0c, color2: 0x0a0a0e, alpha: .68, windy: .8 }); return this.soft.list[this.soft.list.length - 1]; },
  dust(x, y, z, n = 1, snow = U.uSnow.value > .5) { for (let i = 0; i < n; i++) this.puff(false, x + rand(-.1, .1), y + .06, z + rand(-.1, .1), { size: rand(.12, .24), grow: .5, life: rand(.4, .8), v: [rand(-.5, .5), rand(.2, .7), rand(-.5, .5)], drag: 2, color: snow ? 0xf2f6fb : 0xb59b74, alpha: snow ? .4 : .26 }); },
  splash(x, y, z, n = 14, power = 1) { for (let i = 0; i < n; i++) { const a = rand(TAU), s = rand(.4, 1.6) * power; this.puff(false, x, y + .05, z, { size: rand(.05, .13), life: rand(.5, .9), v: [Math.cos(a) * s, rand(1.4, 3.6) * power, Math.sin(a) * s], fall: 9.8, color: 0xe2f0f6, alpha: .75, floor: y }); } },
  /* A ring that spreads out on the water. */
  ripple(x, z, power = 1) { if (iceOn) return; const L = U.uRings.value, r = L[this.ringAt = ((this.ringAt || 0) + 1) % L.length]; r.set(x, z, .1, power); },
  rings(dt) { let any = 0; const fade = Math.exp(-1.15 * dt); for (const r of U.uRings.value) if (r.w) { r.z += dt * .85; r.w *= fade; if (r.w < .03) r.w = 0; else any = 1; } U.uRinged.value = any; },
  chips(x, y, z, color = 0x8a6b4a, n = 9) { for (let i = 0; i < n; i++) this.puff(false, x, y, z, { size: rand(.05, .12), life: rand(.35, .7), v: [rand(-1.8, 1.8), rand(1, 3.4), rand(-1.8, 1.8)], fall: 9.8, color, alpha: .95 }); this.dust(x, y, z, 4); },
  flash(x, y, z) { this.puff(true, x, y, z, { size: 1.5, life: .09, color: 0xffd58a, alpha: 1 }); this.puff(true, x, y, z, { size: .5, life: .12, color: 0xffffff, alpha: 1 }); for (let i = 0; i < 4; i++) this.smoke(x, y, z, .5); },
  breath(x, y, z, yaw, big = 1) { this.puff(false, x, y, z, { size: .07 * big, grow: .3 * big, life: .9, v: [Math.sin(yaw) * .5, .12, Math.cos(yaw) * .5], drag: 1.6, color: 0xeef3f8, alpha: .28 }); },
  /* A bit of loose fur in the air. */
  fluff(x, y, z, color) { this.puff(false, x, y, z, { size: rand(.018, .040), grow: .01, life: rand(1.6, 2.8), v: [rand(-.22, .22), rand(.10, .34), rand(-.22, .22)], drag: 1.1, fall: .10, color, alpha: .55 }); },
  motes(x, y, z, n = 1) { for (let i = 0; i < n; i++) this.puff(true, x + rand(-.35, .35), y + rand(0, .35), z + rand(-.35, .35), { size: rand(.05, .1), life: rand(1, 1.9), v: [rand(-.1, .1), rand(.2, .45), rand(-.1, .1)], color: 0xffcf7a, alpha: .8 }); },
  fur(x, y, z, n, color) { for (let i = 0; i < n; i++) this.puff(false, x + rand(-.2, .2), y + rand(0, .3), z + rand(-.2, .2), { size: .05, life: rand(.6, 1.4), v: [rand(-.6, .6), rand(.1, .8), rand(-.6, .6)], drag: 1.5, fall: .8, color, alpha: .8 }); },

  /* A place that gives off light. Move it by changing x, y, z. */
  light(o) { const s = { x: 0, y: 0, z: 0, color: 0xffa556, power: 20, reach: 20, on: true, flicker: .15, halo: .9, level: 1, ...o }; this.sources.push(s); return s; },
  drop(src) { const i = this.sources.indexOf(src); if (i >= 0) this.sources.splice(i, 1); },

  /* A campfire: stones, logs, flames, smoke and light. */
  fire(x, y, z, o = {}) {
    const g = new THREE.Group(); g.position.set(x, y, z);
    if (o.ring !== false) g.add(new THREE.Mesh(shapeOnce('firering', () => { const k = new Kit(7); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; k.lump(.15 + k.r() * .05, 0x7d776d, Math.cos(a) * .58, .06, Math.sin(a) * .58, { detail: 0 }); } return k.shape(); }), plainMat({ snow: .5 })));
    if (o.logs !== false) g.add(new THREE.Mesh(shapeOnce('firelogs', () => { const k = new Kit(8); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + .3; k.pole([Math.cos(a) * .4, .05, Math.sin(a) * .4], [-Math.cos(a) * .06, .34, -Math.sin(a) * .06], .06, .05, 0x3a2b20, 9, { kind: i % 2 ? 'coal' : 'bark', bare: 1 }); } return k.shape(); }), plainMat({})));
    g.traverse(m => { m.castShadow = m.receiveShadow = true; }); const inside = o.den || Math.abs(y - groundY(x, z)) > .25 || !!floorAt(x, z), coals = new THREE.Mesh(shapeOnce('coals', () => new THREE.CircleGeometry(.40, 20).rotateX(-Math.PI / 2)), this.coalMat()); coals.position.y = inside ? .03 : .05; coals.scale.setScalar(o.size || 1); g.add(coals); let melt = null; if (!inside && o.ring !== false) { melt = new THREE.Mesh(this.bareSpot(x, y, z, 1.5 * (o.size || 1)), this.meltMat()); melt.renderOrder = 1; melt.receiveShadow = true; g.add(melt); }
    this.scene.add(g);
    const f = { x, y, z, node: g, den: !!o.den, smoke: o.smoke, size: o.size || 1, on: o.on !== false, heat: o.heat === undefined ? 1 : o.heat, level: 0, tick: 0, smoky: o.smoky !== false, coals, melt, gone: 0, seed: Math.random() * 50, bright: 50 * (o.power || 1), src: this.light({ x, y: y + .55 * (o.size || 1), z, power: 50 * (o.power || 1), reach: 26, flicker: .3, halo: 2.1 * (o.size || 1), level: 0 }) };
    f.remove = keep => { this.scene.remove(g); if (!keep) coals.material.dispose(); if (melt) { melt.geometry.dispose(); melt.material.dispose(); } this.drop(f.src); const i = this.fires.indexOf(f); if (i >= 0) this.fires.splice(i, 1); };
    this.fires.push(f);
    return f;
  },
  /* Flames are drawn on flat cards that always turn to face you. Anything may ask for one, each frame. */
  buildFlames(scene) {
    const n = 90, g = new THREE.InstancedBufferGeometry(), q = this.licks = { n: 0, max: n, spot: new Float32Array(n * 4), way: new Float32Array(n * 2) }; g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    q.a = new THREE.InstancedBufferAttribute(q.spot, 4).setUsage(THREE.DynamicDrawUsage); q.b = new THREE.InstancedBufferAttribute(q.way, 2).setUsage(THREE.DynamicDrawUsage); g.setAttribute('aSpot', q.a); g.setAttribute('aWay', q.b); g.instanceCount = 0;
    q.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { uTime: U.uTime, uDogEyes: U.uDogEyes, uGust: { value: 0 } },
      vertexShader: 'attribute vec4 aSpot; attribute vec2 aWay; varying vec2 vP; varying vec2 vWay; void main(){ vP = vec2(position.x*2., position.y); vWay = aWay; vec3 to = cameraPosition-aSpot.xyz, up = normalize(mix(vec3(0.,1.,0.), vec3(viewMatrix[0].y, viewMatrix[1].y, viewMatrix[2].y), .45)); vec3 r = normalize(cross(up, to)); vec3 p = aSpot.xyz + normalize(to)*.05*aSpot.w + r*position.x*aSpot.w*.78 + up*(position.y*1.18-.10)*aSpot.w; gl_Position = projectionMatrix*viewMatrix*vec4(p,1.); }',
      fragmentShader: `varying vec2 vP; varying vec2 vWay; uniform float uTime, uDogEyes, uGust; ${GLSL_NOISE}${GLSL_DOG}
        void main(){ float t = uTime*1.25 + vWay.x, y = vP.y, x = vP.x; x += (softNoise(vec2(y*2.6-t*2.3, vWay.x))-.5)*.85*y + (softNoise(vec2(y*6.-t*4.1, vWay.x+9.))-.5)*.30*y + uGust*y*y*.55;
          float n = softNoise(vec2(x*2.6+vWay.x, y*1.9-t*2.5))*.55 + softNoise(vec2(x*5.7, y*4.2-t*4.4)+vWay.x)*.30 + softNoise(vec2(x*12., y*9.-t*7.))*.15;
          float wide = mix(.66, .05, pow(y, .75))*smoothstep(-.02,.14,y+.03), f = (1.-abs(x)/max(wide,.02))*.95 + (n-.5)*1.75 - y*.62 + .10; f *= smoothstep(1.,.72,y); f = min(f, 1.2);
          float a = smoothstep(.02,.30,f)*vWay.y; if (a < .01) discard; vec3 c = mix(vec3(.62,.10,.015), vec3(1.,.42,.06), smoothstep(.05,.38,f)); c = mix(c, vec3(1.,.74,.26), smoothstep(.34,.74,f)); c = mix(c, vec3(1.,.93,.66), smoothstep(.72,1.10,f)*.9); c = mix(c, vec3(.30,.30,.75), smoothstep(.10,.0,y)*.35);
          if (uDogEyes > 0.) c = mix(c, dogSight(c), uDogEyes); gl_FragColor = vec4(c*a, a*mix(.55,.92,smoothstep(.2,.8,f))); }` })); q.m.frustumCulled = false; q.m.renderOrder = 7.5; scene.add(q.m);
  },
  flame(x, y, z, size, level, seed) { const q = this.licks; if (q.n >= q.max || size < .02) return; q.spot.set([x, y, z, size], q.n * 4); q.way.set([seed, Math.min(1, level * 1.4)], q.n * 2); q.n++; },
  sendFlames(wind) { const q = this.licks, g = q.m.geometry; g.instanceCount = q.n; q.m.visible = q.n > 0; q.m.material.uniforms.uGust.value = Math.min(1, wind * .45); if (q.n) { for (const [b, s] of [[q.a, 4], [q.b, 2]]) { b.clearUpdateRanges(); b.addUpdateRange(0, q.n * s); b.needsUpdate = true; } } q.n = 0; },
  /* The bed of glowing coals under a fire. */
  coalMat() { return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTime: U.uTime, uLevel: { value: 0 }, uDogEyes: U.uDogEyes }, vertexShader: 'varying vec2 vP; void main(){ vP = position.xz/.40; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 vP; uniform float uTime, uLevel, uDogEyes; ${GLSL_NOISE}${GLSL_DOG} void main(){ float r = length(vP), n = softNoise(vP*7.+3.)*.6+softNoise(vP*17.)*.4, hot = smoothstep(.34,.72,n+(1.-r)*.34-.10)*uLevel*(.78+.22*softNoise(vP*3.+uTime*1.3)), a = smoothstep(1.,.72,r+(n-.5)*.3); vec3 c = mix(vec3(.055,.045,.04)+n*.07, mix(vec3(.75,.13,.02), vec3(1.,.62,.20), smoothstep(.45,1.,hot)), hot); if (uDogEyes > 0.) c = mix(c, dogSight(c), uDogEyes); gl_FragColor = vec4(c, a); }` }); },
  /* Snow melts around a fire and leaves dark wet ground. dry: a spot someone kept bare by lying on it, all flattened grass. */
  meltMat(dry) { const m = new THREE.MeshLambertMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }); return paint(m, { key: dry ? 'melt dry' : 'melt', uniforms: { uSoil: { value: TILES.soil() } }, vHead: 'varying vec2 vRound;', vPlace: 'vRound = uv;', fHead: 'varying vec2 vRound; uniform sampler2D uSoil; uniform vec3 uDirt;', fNormal: '{ float r = length(vRound), n = softNoise(vGround.xz*2.6)*.6+softNoise(vGround.xz*7.)*.4; vec4 t = texture2D(uSoil, vGround.xz*.55); float e = r+(n-.5)*.62+(softNoise(vGround.xz*19.)-.5)*.10+(1.-opacity)*.5, wet = smoothstep(.95,.35,e); vec3 soil = mix(uDirt, vec3(dot(uDirt, vec3(.33))), .45)*(.16+.60*t.b); diffuseColor.rgb = mix(soil*1.35+vec3(.02,.03,.04), soil*mix(.9,.55,wet), wet); ' + (dry ? 'float way = softNoise(vGround.xz*1.7)*3., s1 = softNoise(mat2(cos(way),sin(way),-sin(way),cos(way))*vGround.xz*vec2(7.,46.)); diffuseColor.rgb = mix(vec3(.20,.165,.105), vec3(.47,.40,.26), s1*.75+t.b*.25)*mix(.80,1.,smoothstep(.2,.8,e)); ' : '') + 'diffuseColor.a *= smoothstep(.97,.80,e); }' }); },
  bareSpot(x, y, z, R) { const g = new THREE.BufferGeometry(), p = [0, landY(x, z) - y + .015, 0], uv = [0, 0], idx = [], n = 20; for (let k = 1; k <= 3; k++) for (let i = 0; i < n; i++) { const a = i / n * TAU, r = R * k / 3, dx = Math.cos(a) * r, dz = Math.sin(a) * r; p.push(dx, landY(x + dx, z + dz) - y + .015, dz); uv.push(Math.cos(a) * k / 3, Math.sin(a) * k / 3); } for (let i = 0; i < n; i++) { const j = (i + 1) % n; idx.push(0, 1 + j, 1 + i); for (let k = 0; k < 2; k++) { const a = 1 + k * n + i, b = 1 + k * n + j; idx.push(a, b, b + n, a, b + n, a + n); } } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); g.own = true; return g; },
  /* How warm is it at this spot from fires? 0..1 */
  heatAt(x, z) { let h = 0; for (const f of this.fires) if (f.on) h = Math.max(h, f.heat * f.level * (1 - smooth(2.2, 6.5, far(x, z, f.x, f.z)))); return h; },

  update(dt, cam) {
    const pix = G.renderer.domElement.height / (2 * Math.tan(cam.fov * Math.PI / 360)), wind = U.uWind.value + Sky.storm;
    for (const f of this.fires) {
      f.level += ((f.on ? 1 : 0) - f.level) * ease(f.on ? 1.2 : 2.5, dt); f.src.level = f.level; f.src.on = f.level > .03;
      const near = far(cam.position.x, cam.position.z, f.x, f.z); f.coals.material.uniforms.uLevel.value = f.level; f.gone = clamp(f.gone + (f.on ? dt / 25 : -dt / 90)); if (f.melt) f.melt.material.opacity = f.gone;
      if (f.level > .04 && near < 160) { const z = 1.15 * f.size * lerp(.45, 1, f.level) * lerp(.75, 1, part(0, 3, f.fuel === undefined ? 9 : f.fuel)), n = f.size > 1.6 ? 7 : 4; for (let i = 0; i < n; i++) { const a = i / n * TAU + f.seed, r = (i ? .13 : 0) * f.size * (f.size > 1.6 ? 2.2 : 1); this.flame(f.x + Math.cos(a) * r, f.y + (i ? .04 : .10) * f.size, f.z + Math.sin(a) * r, z * (i ? .82 + .3 * Math.sin(f.seed + i * 2.1) : 1.25), f.level, f.seed + i * 7.3); } } if (f.den && f.level > .2 && near < 230 && Math.random() < dt * 8) { this.chimney(f.smoke || Build.den.smoke); } if (f.level < .05 || near > 90) continue;
      f.tick += dt * (near < 30 ? 1 : .5);
      while (f.tick > .028) {
        f.tick -= .028; const s = f.size * f.level;
        if (Math.random() < .07) this.puff(true, f.x + rand(-.1, .1), f.y + .3, f.z + rand(-.1, .1), { size: .045, life: rand(1, 2.4), v: [rand(-.4, .4), rand(1.2, 2.4), rand(-.4, .4)], drag: .4, color: 0xffb04a, alpha: 1, windy: 1 });
        if (f.smoky && Math.random() < .12) this.smoke(f.x, f.y + .8 * s, f.z, .9 * s);
      }
    }
    const top = Build.smoke; if (top && Build.cabin.visible && !Build.ablaze && U.uSnow.value > .05 && Math.random() < dt * 8 && far(cam.position.x, cam.position.z, top.x, top.z) < 230) this.chimney(top);      // somebody is home
    this.sendFlames(wind);
    for (const c of [this.soft, this.glow]) {
      const L = c.list; let n = 0;
      for (let i = 0; i < L.length; i++) {
        const p = L[i]; p.age += dt; if (p.age >= p.life) continue;
        const d = Math.exp(-p.drag * dt); p.vx *= d; p.vz *= d; p.vy = p.vy * d + (p.up - p.fall) * dt;
        p.x += (p.vx + wind * p.windy) * dt; p.y += p.vy * dt; p.z += (p.vz + wind * .4 * p.windy) * dt;
        if (p.floor !== undefined && p.y < p.floor) { p.age = p.life; continue; }
        L[n] = p; const t = p.age / p.life, a = p.alpha * Math.min(1, t * 8) * (1 - t * t);
        c.pos[n * 3] = p.x; c.pos[n * 3 + 1] = p.y; c.pos[n * 3 + 2] = p.z; c.look[n * 3] = Math.max(.01, p.size + p.grow * p.age); c.look[n * 3 + 1] = a; c.look[n * 3 + 2] = p.seed;
        c.col[n * 3] = lerp(p.c1.r, p.c2.r, t); c.col[n * 3 + 1] = lerp(p.c1.g, p.c2.g, t); c.col[n * 3 + 2] = lerp(p.c1.b, p.c2.b, t); n++;
      }
      L.length = n; this.send(c, n, pix);
    }
    // lights: the strongest three near the camera get to be real, the rest just glow
    const H = this.halo, t = U.uTime.value; let h = 0;
    const list = this.sources.filter(s => s.on).map(s => ({ s, d: Math.hypot(s.x - cam.position.x, s.y - cam.position.y, s.z - cam.position.z), f: s.level * (1 - s.flicker * .5 + s.flicker * (Math.sin(t * 11 + s.x * 7) * .3 + Math.sin(t * 17.3 + s.z * 3) * .3)) }));
    for (const { s, f } of list) { if (h >= H.n) break; const c = shown(s.color); H.pos.set([s.x, s.y, s.z], h * 3); H.look.set([s.halo * (.9 + f * .2), .34 * f * Math.min(1, s.halo), 0], h * 3); H.col.set([c.r, c.g, c.b], h * 3); h++; }
    this.send(H, h, pix);
    list.sort((a, b) => a.d / Math.sqrt(a.s.power) - b.d / Math.sqrt(b.s.power));
    const night = lerp(.28, 1, part(2.6, 1, Sky.now.sunPower));
    this.lights.forEach((l, i) => { const e = list[i]; if (!e || e.d > 70) { l.intensity = 0; return; } l.position.set(e.s.x, e.s.y, e.s.z); l.color.set(e.s.color); l.distance = e.s.reach; l.intensity = e.s.power * e.f * night; });
    this.prints.update(dt); this.story.update(0); this.rings(dt);
  },
  send(c, n, pix) {
    const g = c.m.geometry; g.setDrawRange(0, n); c.m.visible = n > 0; c.m.material.uniforms.uPix.value = pix;
    for (const a of ['position', 'aLook', 'aTint']) { const b = g.attributes[a]; b.clearUpdateRanges(); b.addUpdateRange(0, n * b.itemSize); b.needsUpdate = true; }
  },
};

/* Footprints: boots and paws pressed into snow or dirt. */
class Prints {
  constructor(scene, n) {
    this.n = n; this.at = 0; this.used = 0; this.dirty = false;
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.5, 0, -.5, -.5, 0, .5, .5, 0, .5, .5, 0, -.5], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    this.a = new Float32Array(n * 4); this.b = new Float32Array(n * 4);
    this.ba = new THREE.InstancedBufferAttribute(this.a, 4); this.bb = new THREE.InstancedBufferAttribute(this.b, 4); g.setAttribute('aSpot', this.ba); g.setAttribute('aWay', this.bb); g.instanceCount = 0;
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.SrcColorFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,      // a print darkens or lightens the ground under it, so it fits any light and shade: half gray changes nothing
      uniforms: { uTime: U.uTime, uSnow: U.uSnow, uSunDir: U.uSunDir, uFade: { value: 46 }, uSun: { value: 1 } },
      vertexShader: 'attribute vec4 aSpot; attribute vec4 aWay; varying vec2 vP, vTurn; varying float vKind, vA; uniform float uTime, uFade; void main(){ float kind = floor(aWay.w); vKind = kind; float size = (kind < .5 ? .35 : kind < 1.5 ? .112 : .074)*1.4; vP = position.xz*2.8; vec2 q = position.xz*size; float c = cos(aSpot.w), s = sin(aSpot.w); vTurn = vec2(c, s); vec2 r = vec2(q.x*c+q.y*s, -q.x*s+q.y*c); float y = aSpot.y + dot(aWay.xy, r) + .014; vec4 mv = viewMatrix*vec4(aSpot.x+r.x, y, aSpot.z+r.y, 1.); vA = (aWay.z < 0. ? 1. : 1.-smoothstep(uFade*.5,uFade,uTime-aWay.z))*(1.-smoothstep(16.,30.,-mv.z)); gl_Position = projectionMatrix*mv; }',
      fragmentShader: `varying vec2 vP, vTurn; varying float vKind, vA; uniform float uSnow, uSun; uniform vec3 uSunDir;
        float oval(vec2 p, vec2 c, vec2 r, float t){ p -= c; float a = cos(t), b = sin(t); return length(vec2(p.x*a+p.y*b, -p.x*b+p.y*a)/r); }
        float edge(vec2 p){ if (vKind < .5) return min(min(oval(p,vec2(.02,.40),vec2(.31,.54),.06), oval(p,vec2(0.,-.62),vec2(.235,.31),0.)), oval(p,vec2(.01,-.22),vec2(.19,.46),0.));
          vec2 q = vec2(abs(p.x), p.y); float d = min(oval(q,vec2(.10,-.40),vec2(.34,.30),.45), oval(q,vec2(0.,-.24),vec2(.27,.25),0.)); d = min(d, min(oval(q,vec2(.23,.42),vec2(.17,.29),-.08), oval(q,vec2(.58,.04),vec2(.165,.27),-.30))); return min(d, min(oval(q,vec2(.235,.86),vec2(.05,.10),0.), oval(q,vec2(.70,.42),vec2(.05,.09),-.3))+.12); }
        float dent(vec2 p){ float d = edge(p); return smoothstep(1.10,.72,d) - .34*exp(-(d-1.26)*(d-1.26)*(vKind < .5 ? 60. : 30.)); }
        void main(){ if (vA < .02) discard; vec2 p = vP, L = normalize(uSunDir.xz+vec2(1e-4)); vec2 to = vec2(L.x*vTurn.x-L.y*vTurn.y, L.x*vTurn.y+L.y*vTurn.x)*(vKind < .5 ? .15 : .19);
          float h = dent(p), wall = h-dent(p+to), far = h-dent(p-to), snow = smoothstep(.2,.6,uSnow); if (vKind < .5) h -= .10*smoothstep(-.2,.6,sin(p.y*19.))*smoothstep(.9,.6,edge(p));
          float pit = clamp(max(h,0.)*.48 + max(wall,0.)*.55*uSun, 0., 1.), rim = clamp((max(far,0.)-max(wall,0.)*2.)*.55*uSun - min(h,0.)*.45, 0., 1.)*snow;
          vec3 c = mix(vec3(1.), mix(vec3(.42,.37,.32), vec3(.30,.46,.74), snow), max(0., pit-rim*.7))*(1.+rim*.55); gl_FragColor = vec4(mix(vec3(1.), c, vA)*.5, 1.); }`,
    }));
    this.m.frustumCulled = false; this.m.renderOrder = 1; scene.add(this.m);
  }
  /* kind: 0 boot, 1 paw, 2 small paw. stay = true keeps it for good. */
  add(x, z, yaw, kind, stay = false) {
    if (floorAt(x, z)) return;
    const i = this.at; this.at = (this.at + 1) % this.n; this.used = Math.max(this.used, this.at || this.n);
    const gx = (landY(x + .3, z) - landY(x - .3, z)) / .6, gz = (landY(x, z + .3) - landY(x, z - .3)) / .6;
    this.a.set([x, groundY(x, z), z, yaw], i * 4); this.b.set([gx, gz, stay ? -1 : U.uTime.value, kind + .1], i * 4); this.dirty = true;
  }
  /* A whole line of prints along a path. */
  line(pts, kind, gait = .34) {
    let left = true, need = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = far(ax, az, bx, bz), yaw = headingTo(ax, az, bx, bz), c = Math.cos(yaw), s = Math.sin(yaw);
      let d = need;
      for (; d < L; d += gait) { const t = d / L, o = (left ? 1 : -1) * (kind ? .075 : .1); left = !left; this.add(lerp(ax, bx, t) + c * o, lerp(az, bz, t) - s * o, yaw + rand(-.1, .1), kind, true); }
      need = d - L;
    }
  }
  clear() { this.at = this.used = 0; this.m.geometry.instanceCount = 0; }
  update() { const u = this.m.material.uniforms; u.uSun.value = lerp(.35, 1, part(.6, 2, Sky.now.sunPower)) * (1 - Sky.storm); if (!this.dirty) return; this.dirty = false; this.ba.needsUpdate = this.bb.needsUpdate = true; this.m.geometry.instanceCount = this.used; }
}

/* Scent, as the dog follows it: soft ribbons floating along the ground. Gold is him. Blue is everyone else. */
const Scent = {
  trails: [], power: 0,
  add(name, pts, color = 0xffc44d, o = {}) {
    this.remove(name);
    const n = Math.min(1400, Math.round(pts.reduce((a, p, i) => a + (i ? far(p[0], p[1], pts[i - 1][0], pts[i - 1][1]) : 0), 0) * (o.thick || 9))), pos = [], seed = [], total = pts.length - 1;
    for (let i = 0; i < n; i++) { const t = Math.random() * total, k = Math.min(total - 1, Math.floor(t)), f = t - k, x = lerp(pts[k][0], pts[k + 1][0], f) + rand(-.45, .45), z = lerp(pts[k][1], pts[k + 1][1], f) + rand(-.45, .45); pos.push(x, groundY(x, z) + .1, z); seed.push(Math.random(), t / total); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aSeed', new THREE.Float32BufferAttribute(seed, 2));
    const m = new THREE.Points(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uTime: U.uTime, uPower: { value: 0 }, uPix: { value: 600 }, uTint: { value: shown(color) }, uAt: { value: new V3() }, uGone: { value: 0 } },
      vertexShader: `attribute vec2 aSeed; uniform float uTime,uPower,uPix,uGone; uniform vec3 uAt; varying float vA; void main(){ vec3 p = position; float t = uTime*.5 + aSeed.x*40.; p.x += sin(t+p.z*.6)*.35; p.z += cos(t*.8+p.x*.5)*.35; p.y += .12 + .34*fract(aSeed.x*7.+uTime*.12) + sin(t*1.3)*.08;
        vec4 mv = viewMatrix*vec4(p,1.); gl_Position = projectionMatrix*mv; float d = length(p.xz-uAt.xz); float show = mix(1.-smoothstep(5.,9.,d), 1.-smoothstep(26.,44.,d), uPower); float pulse = .6+.4*sin(uTime*2.6 - aSeed.y*${(total * 3).toFixed(1)} ); vA = show*pulse*mix(.13,.42,uPower)*step(uGone, aSeed.y+.0001); gl_PointSize = min((.16+.2*aSeed.x)*uPix/max(-mv.z,.4), 90.); }`,
      fragmentShader: 'varying float vA; uniform vec3 uTint; void main(){ float r = length(gl_PointCoord-.5)*2.; float a = vA*pow(max(1.-r,0.),1.7); if (a < .004) discard; gl_FragColor = vec4(uTint, a); }',
    }));
    m.frustumCulled = false; m.renderOrder = 8; m.visible = false; G.scene.add(m);
    const t = { name, m, pts, on: true }; this.trails.push(t); return t;
  },
  remove(name) { const i = this.trails.findIndex(t => t.name === name); if (i < 0) return; const t = this.trails[i]; G.scene.remove(t.m); t.m.geometry.dispose(); t.m.material.dispose(); this.trails.splice(i, 1); },
  clear() { while (this.trails.length) this.remove(this.trails[0].name); },
  /* strength: 0 not sniffing, 1 nose to the ground */
  update(dt, asDog, strength, at) {
    this.power += (strength - this.power) * ease(4, dt);
    for (const t of this.trails) { const u = t.m.material.uniforms; t.m.visible = asDog && t.on; u.uPower.value = this.power; u.uPix.value = this.pix || 600; u.uAt.value.set(at.x, 0, at.z); }
  },
};
