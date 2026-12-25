'use strict';
/* Smoke, sparks, dust, splashes, firelight, footprints and scent. */

const FX = {
  soft: null, glow: null, lights: [], sources: [], fires: [],

  build(scene) {
    this.scene = scene;
    this.soft = this.cloud(scene, 900, false); this.glow = this.cloud(scene, 520, true);
    // Only three real lights ever exist. They jump to whichever fires and lanterns are closest.
    for (let i = 0; i < 3; i++) { const l = new THREE.PointLight(0xffa050, 0, 26, 1.6); scene.add(l); this.lights.push(l); }
    this.halo = this.cloud(scene, 40, true);
    this.prints = new Prints(scene, 420); this.story = new Prints(scene, 520);
  },

  cloud(scene, n, add) {
    const g = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), look = new Float32Array(n * 2), col = new Float32Array(n * 3);
    for (const [name, a, s] of [['position', pos, 3], ['aLook', look, 2], ['aTint', col, 3]]) { const b = new THREE.BufferAttribute(a, s); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, b); }
    const m = new THREE.Points(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending,
      uniforms: { uPix: { value: 600 }, uDogEyes: U.uDogEyes },
      vertexShader: 'attribute vec2 aLook; attribute vec3 aTint; varying vec4 vC; uniform float uPix; void main(){ vec4 mv = viewMatrix*vec4(position,1.); gl_Position = projectionMatrix*mv; float d = max(-mv.z,.2); gl_PointSize = min(aLook.x*uPix/d, 420.); vC = vec4(aTint, aLook.y*smoothstep(.2,1.1,d)); }',
      fragmentShader: `varying vec4 vC; uniform float uDogEyes; ${GLSL_DOG} void main(){ float r = length(gl_PointCoord-.5)*2.; float a = vC.a*pow(max(1.-r,0.), ${add ? '1.6' : '1.1'}); if (a < .004) discard; vec3 c = vC.rgb; if (uDogEyes > 0.) c = mix(c, dogSight(c), uDogEyes); gl_FragColor = vec4(c, a); }`,
    }));
    m.frustumCulled = false; m.renderOrder = 7; scene.add(m);
    return { m, n, list: [], pos, look, col };
  },

  /* One puff. o: size, grow, life, v:[x,y,z], up (rises), drag, color, color2, alpha, fall */
  puff(glow, x, y, z, o) {
    const c = glow ? this.glow : this.soft;
    if (c.list.length >= c.n) c.list.shift();
    c.list.push({ x, y, z, vx: o.v ? o.v[0] : 0, vy: o.v ? o.v[1] : 0, vz: o.v ? o.v[2] : 0, age: 0, life: o.life || 1, size: o.size || .3, grow: o.grow || 0, up: o.up || 0, drag: o.drag || 0, fall: o.fall || 0, alpha: o.alpha === undefined ? .5 : o.alpha, c1: shown(o.color), c2: shown(o.color2 === undefined ? o.color : o.color2), windy: o.windy || 0, floor: o.floor });
  },
  smoke(x, y, z, big = 1, dark = 0) { this.puff(false, x + rand(-.1, .1) * big, y, z + rand(-.1, .1) * big, { size: .35 * big, grow: .55 * big, life: rand(2.2, 3.8), v: [rand(-.1, .1), rand(.7, 1.1), rand(-.1, .1)], drag: .12, color: dark ? 0x4a4643 : 0xb9b6b2, alpha: .2, windy: .5 }); },
  dust(x, y, z, n = 1, snow = U.uSnow.value > .5) { for (let i = 0; i < n; i++) this.puff(false, x + rand(-.1, .1), y + .06, z + rand(-.1, .1), { size: rand(.12, .24), grow: .5, life: rand(.4, .8), v: [rand(-.5, .5), rand(.2, .7), rand(-.5, .5)], drag: 2, color: snow ? 0xf2f6fb : 0xb59b74, alpha: snow ? .4 : .26 }); },
  splash(x, y, z, n = 14, power = 1) { for (let i = 0; i < n; i++) { const a = rand(TAU), s = rand(.4, 1.6) * power; this.puff(false, x, y + .05, z, { size: rand(.05, .13), life: rand(.5, .9), v: [Math.cos(a) * s, rand(1.4, 3.6) * power, Math.sin(a) * s], fall: 9.8, color: 0xe2f0f6, alpha: .75, floor: y }); } },
  chips(x, y, z, color = 0x8a6b4a, n = 9) { for (let i = 0; i < n; i++) this.puff(false, x, y, z, { size: rand(.05, .12), life: rand(.35, .7), v: [rand(-1.8, 1.8), rand(1, 3.4), rand(-1.8, 1.8)], fall: 9.8, color, alpha: .95 }); this.dust(x, y, z, 4); },
  flash(x, y, z) { this.puff(true, x, y, z, { size: 1.5, life: .09, color: 0xffd58a, alpha: 1 }); this.puff(true, x, y, z, { size: .5, life: .12, color: 0xffffff, alpha: 1 }); for (let i = 0; i < 4; i++) this.smoke(x, y, z, .5); },
  breath(x, y, z, yaw, big = 1) { this.puff(false, x, y, z, { size: .07 * big, grow: .3 * big, life: .9, v: [Math.sin(yaw) * .5, .12, Math.cos(yaw) * .5], drag: 1.6, color: 0xeef3f8, alpha: .28 }); },
  motes(x, y, z, n = 1) { for (let i = 0; i < n; i++) this.puff(true, x + rand(-.35, .35), y + rand(0, .35), z + rand(-.35, .35), { size: rand(.05, .1), life: rand(1, 1.9), v: [rand(-.1, .1), rand(.2, .45), rand(-.1, .1)], color: 0xffcf7a, alpha: .8 }); },
  fur(x, y, z, n, color) { for (let i = 0; i < n; i++) this.puff(false, x + rand(-.2, .2), y + rand(0, .3), z + rand(-.2, .2), { size: .05, life: rand(.6, 1.4), v: [rand(-.6, .6), rand(.1, .8), rand(-.6, .6)], drag: 1.5, fall: .8, color, alpha: .8 }); },

  /* A place that gives off light. Move it by changing x, y, z. */
  light(o) { const s = { x: 0, y: 0, z: 0, color: 0xffa556, power: 20, reach: 20, on: true, flicker: .15, halo: .9, level: 1, ...o }; this.sources.push(s); return s; },
  drop(src) { const i = this.sources.indexOf(src); if (i >= 0) this.sources.splice(i, 1); },

  /* A campfire: stones, logs, flames, smoke and light. */
  fire(x, y, z, o = {}) {
    const g = new THREE.Group(); g.position.set(x, y, z);
    if (o.ring !== false) g.add(new THREE.Mesh(shapeOnce('firering', () => { const k = new Kit(7); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; k.lump(.15 + k.r() * .05, 0x7d776d, Math.cos(a) * .58, .06, Math.sin(a) * .58, { detail: 0 }); } return k.shape(); }), plainMat({ snow: .5 })));
    if (o.logs !== false) g.add(new THREE.Mesh(shapeOnce('firelogs', () => { const k = new Kit(8); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + .3; k.pole([Math.cos(a) * .4, .05, Math.sin(a) * .4], [-Math.cos(a) * .06, .34, -Math.sin(a) * .06], .06, .05, 0x4a382a, 6); } return k.shape(); }), plainMat({})));
    g.traverse(m => { m.castShadow = m.receiveShadow = true; }); this.scene.add(g);
    const f = { x, y, z, node: g, size: o.size || 1, on: o.on !== false, heat: o.heat === undefined ? 1 : o.heat, level: 0, tick: 0, smoky: o.smoky !== false, bright: 32 * (o.power || 1), src: this.light({ x, y: y + .55 * (o.size || 1), z, power: 32 * (o.power || 1), reach: 24, flicker: .3, halo: 2.1 * (o.size || 1), level: 0 }) };
    f.remove = () => { this.scene.remove(g); this.drop(f.src); const i = this.fires.indexOf(f); if (i >= 0) this.fires.splice(i, 1); };
    this.fires.push(f);
    return f;
  },
  /* How warm is it at this spot from fires? 0..1 */
  heatAt(x, z) { let h = 0; for (const f of this.fires) if (f.on) h = Math.max(h, f.heat * f.level * (1 - smooth(2.2, 6.5, far(x, z, f.x, f.z)))); return h; },

  update(dt, cam) {
    const pix = G.renderer.domElement.height / (2 * Math.tan(cam.fov * Math.PI / 360)), wind = U.uWind.value + Sky.storm;
    for (const f of this.fires) {
      f.level += ((f.on ? 1 : 0) - f.level) * ease(f.on ? 1.2 : 2.5, dt); f.src.level = f.level; f.src.on = f.level > .03;
      const near = far(cam.position.x, cam.position.z, f.x, f.z); if (f.den && f.level > .2 && near < 230 && Math.random() < dt * 4.5) { const c = Build.den.smoke; this.smoke(c.x, c.y, c.z, 1.5); } if (f.level < .05 || near > 90) continue;
      f.tick += dt * (near < 30 ? 1 : .5);
      while (f.tick > .028) {
        f.tick -= .028; const s = f.size * f.level, a = rand(TAU), r = rand(.16) * s;
        this.puff(true, f.x + Math.cos(a) * r, f.y + rand(.08, .2) * s, f.z + Math.sin(a) * r, { size: rand(.26, .46) * s, grow: -.35 * s, life: rand(.35, .75), v: [rand(-.12, .12), rand(.7, 1.5) * s, rand(-.12, .12)], color: pick([0xff8a2a, 0xffa838, 0xff6a1c]), color2: 0xb02c08, alpha: .55, windy: .3 });
        if (Math.random() < .07) this.puff(true, f.x + rand(-.1, .1), f.y + .3, f.z + rand(-.1, .1), { size: .045, life: rand(1, 2.4), v: [rand(-.4, .4), rand(1.2, 2.4), rand(-.4, .4)], drag: .4, color: 0xffb04a, alpha: 1, windy: 1 });
        if (f.smoky && Math.random() < .12) this.smoke(f.x, f.y + .8 * s, f.z, .9 * s);
      }
    }
    for (const c of [this.soft, this.glow]) {
      const L = c.list; let n = 0;
      for (let i = 0; i < L.length; i++) {
        const p = L[i]; p.age += dt; if (p.age >= p.life) continue;
        const d = Math.exp(-p.drag * dt); p.vx *= d; p.vz *= d; p.vy = p.vy * d + (p.up - p.fall) * dt;
        p.x += (p.vx + wind * p.windy) * dt; p.y += p.vy * dt; p.z += (p.vz + wind * .4 * p.windy) * dt;
        if (p.floor !== undefined && p.y < p.floor) { p.age = p.life; continue; }
        L[n] = p; const t = p.age / p.life, a = p.alpha * Math.min(1, t * 8) * (1 - t * t);
        c.pos[n * 3] = p.x; c.pos[n * 3 + 1] = p.y; c.pos[n * 3 + 2] = p.z; c.look[n * 2] = Math.max(.01, p.size + p.grow * p.age); c.look[n * 2 + 1] = a;
        c.col[n * 3] = lerp(p.c1.r, p.c2.r, t); c.col[n * 3 + 1] = lerp(p.c1.g, p.c2.g, t); c.col[n * 3 + 2] = lerp(p.c1.b, p.c2.b, t); n++;
      }
      L.length = n; this.send(c, n, pix);
    }
    // lights: the strongest three near the camera get to be real, the rest just glow
    const H = this.halo, t = U.uTime.value; let h = 0;
    const list = this.sources.filter(s => s.on).map(s => ({ s, d: Math.hypot(s.x - cam.position.x, s.y - cam.position.y, s.z - cam.position.z), f: s.level * (1 - s.flicker * .5 + s.flicker * (Math.sin(t * 11 + s.x * 7) * .3 + Math.sin(t * 17.3 + s.z * 3) * .3)) }));
    for (const { s, f } of list) { if (h >= H.n) break; const c = shown(s.color); H.pos.set([s.x, s.y, s.z], h * 3); H.look.set([s.halo * (.9 + f * .2), .42 * f * Math.min(1, s.halo)], h * 2); H.col.set([c.r, c.g, c.b], h * 3); h++; }
    this.send(H, h, pix);
    list.sort((a, b) => a.d / Math.sqrt(a.s.power) - b.d / Math.sqrt(b.s.power));
    const night = lerp(.28, 1, part(2.6, 1, Sky.now.sunPower));
    this.lights.forEach((l, i) => { const e = list[i]; if (!e || e.d > 70) { l.intensity = 0; return; } l.position.set(e.s.x, e.s.y, e.s.z); l.color.set(e.s.color); l.distance = e.s.reach; l.intensity = e.s.power * e.f * night; });
    this.prints.update(dt); this.story.update(0);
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
      uniforms: { uTime: U.uTime, uSnow: U.uSnow, uDogEyes: U.uDogEyes, uFade: { value: 46 }, uDim: { value: 1 } },
      vertexShader: 'attribute vec4 aSpot; attribute vec4 aWay; varying vec2 vP; varying float vKind, vA; uniform float uTime, uFade; void main(){ float kind = floor(aWay.w); vKind = kind; float size = kind < .5 ? .34 : kind < 1.5 ? .115 : .07; vP = position.xz*2.; vec2 q = position.xz*size; float c = cos(aSpot.w), s = sin(aSpot.w); vec2 r = vec2(q.x*c+q.y*s, -q.x*s+q.y*c); float y = aSpot.y + dot(aWay.xy, r) + .012; vec4 mv = viewMatrix*vec4(aSpot.x+r.x, y, aSpot.z+r.y, 1.); vA = (aWay.z < 0. ? 1. : 1.-smoothstep(uFade*.5,uFade,uTime-aWay.z))*(1.-smoothstep(16.,30.,-mv.z)); gl_Position = projectionMatrix*mv; }',
      fragmentShader: `varying vec2 vP; varying float vKind, vA; uniform float uSnow, uDogEyes, uDim;
        float oval(vec2 p, vec2 c, vec2 r){ return 1.-smoothstep(.75,1.05,length((p-c)/r)); }
        void main(){ if (vA < .02) discard; float a; vec2 p = vP;
          if (vKind < .5) a = max(oval(p,vec2(0.,.42),vec2(.27,.46)), oval(p,vec2(0.,-.55),vec2(.21,.28)));
          else a = max(max(oval(p,vec2(0.,-.3),vec2(.5,.42)), max(oval(p,vec2(-.2,.52),vec2(.2,.3)),oval(p,vec2(.2,.52),vec2(.2,.3)))), max(oval(p,vec2(-.62,.16),vec2(.18,.28)),oval(p,vec2(.62,.16),vec2(.18,.28))));
          a *= vA*mix(.3,.62,uSnow); if (a < .02) discard; gl_FragColor = vec4(mix(vec3(.16,.11,.07), vec3(.36,.46,.62), smoothstep(.2,.6,uSnow))*uDim, a); }`,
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
  update() { this.m.material.uniforms.uDim.value = lerp(.45, 1, part(.8, 2.4, Sky.now.sunPower)); if (!this.dirty) return; this.dirty = false; this.ba.needsUpdate = this.bb.needsUpdate = true; this.m.geometry.instanceCount = this.used; }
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
