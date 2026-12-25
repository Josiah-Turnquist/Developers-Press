'use strict';
/* Eyes: a round ball with a colored iris and a wet shine, behind two lids that can close. Used by the dog, people, sheep and wolves. */

/* One lid, seen from the front: starts at the edge and wraps up over the ball. way: 1 upper, -1 lower. almond: how much the lids close toward the corners. */
function lidShape(way, lid, rim, thick, almond = 0) {
  const rows = [[0, 1.015, 1], [.015, 1 + thick * .8, 1], [.12, 1 + thick * 1.1, 1], [.17, 1 + thick * 1.12, 1], [.30, 1 + thick * 1.15, 0], [.55, 1 + thick * 1.2, 0], [.95, 1 + thick, 0], [1.4, 1 + thick * .5, 0], [2.1, .98, 0]], n = 22, p = [], col = [], idx = [];
  rows.forEach(([a, r, dark], j) => { for (let i = 0; i <= n; i++) { const b = lerp(-Math.PI / 2, Math.PI / 2, i / n), c = dark ? rim : lid, e = a - almond * Math.pow(Math.abs(Math.sin(b)), 2.4) * Math.max(0, 1 - a / 2); p.push(Math.sin(b) * r, Math.cos(b) * Math.sin(e) * r * way, Math.cos(b) * Math.cos(e) * r); col.push(c.r, c.g, c.b); if (j && i < n) { const q = (j - 1) * (n + 1) + i, w = q + n + 1; if (way > 0) idx.push(q, q + 1, w, w, q + 1, w + 1); else idx.push(q, w, q + 1, w, w + 1, q + 1); } } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const eyeMat = (u, sun) => paint(new THREE.MeshPhongMaterial({ shininess: 900, specular: sun }), {
  key: 'eye', uniforms: u, vHead: 'varying vec3 vE, vAim;', vPlace: 'vE = position; vAim = normalize(normalMatrix*vec3(0.,0.,1.));',
  fHead: 'varying vec3 vE, vAim; uniform vec3 uIrisA, uIrisB, uWhites; uniform vec4 uEyeShape; uniform float uGlint;',
  fColor: `{ vec3 e = normalize(vE); vec2 p = e.xy; float r = length(p), a = atan(p.y, p.x), I = uEyeShape.x, q = r/I;
    float fib = softNoise(vec2(a*7., q*2.))*.55 + softNoise(vec2(a*19.+4., q*3.))*.45;
    vec3 iris = mix(uIrisB, uIrisA, smoothstep(.2, 1., fib*.7 + (1.-q)*.6))*(1.+.5*smoothstep(.35, -.6, p.y/I));
    vec3 c = mix(vec3(.003), iris, smoothstep(uEyeShape.y*.9, uEyeShape.y*1.12, length(p/uEyeShape.zw)));
    c = mix(c, uWhites*(.86+.14*softNoise(p*9.)), smoothstep(I*.96, I*1.05, r)); c = mix(c, vec3(.006), smoothstep(I*.8, I*.98, r)*(1.-smoothstep(I*1.0, I*1.1, r))*.8);
    c *= mix(.3, 1., smoothstep(.7, .05, p.y)); diffuseColor.rgb = c; }`,
  fLight: `{ vec3 V = normalize(vViewPosition), R = reflect(-V, normal), up = normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz), sky = vec3(.6);
    #if NUM_HEMI_LIGHTS > 0
      sky = hemisphereLights[0].skyColor;
    #endif
    float spot = smoothstep(uGlint, uGlint+.03*(1.-uGlint)/.095, dot(R, normalize(vec3(-.40 + .9*vAim.x, .60 + .3*vAim.y, .69))));
    totalEmissiveRadiance += sky*(spot*.66 + .05*smoothstep(-.1, .9, dot(R, up))); }`,
});
/* o: r size, iris [light, dark], whites, shape [iris size, pupil size, pupil width, pupil height], lid and rim colors, up and low: how far the lids are open, thick, almond: how narrow the corners are, bare: only the ball, the lids are part of the body's skin, glint: .9 a big light in the eye, .97 a small one */
class Eye {
  constructor(o) {
    this.o = { shape: [.76, .34, 1, 1], whites: 0x4a3a30, up: .5, low: .5, thick: .12, almond: 0, glint: .905, ...o }; o = this.o;
    this.group = new THREE.Group(); const lit = c => (c.isColor ? c : linear(c));
    this.ball = new THREE.Mesh(shapeOnce('eyeball', () => new THREE.SphereGeometry(1, 28, 20)), eyeMat({ uIrisA: { value: lit(o.iris[0]) }, uIrisB: { value: lit(o.iris[1]) }, uWhites: { value: lit(o.whites) }, uEyeShape: { value: new THREE.Vector4(...o.shape) }, uGlint: { value: o.glint } }, o.bare ? 0x0b0b0b : 0x2c2c2c));
    this.group.add(this.ball); this.group.scale.setScalar(o.r);
    if (!o.bare) {
      const lidMat = plainMat({ round: 1, twoSided: 1 }), lid = way => { const c = lit(o.lid), d = lit(o.rim); return new THREE.Mesh(shapeOnce(`lid ${way} ${[c.r, c.g, c.b, d.r, d.g, d.b, o.thick, o.almond].map(v => v.toFixed(4))}`, () => lidShape(way, c, d, o.thick, o.almond)), lidMat); };
      this.up = lid(1); this.low = lid(-1); this.up.receiveShadow = this.low.receiveShadow = true; this.group.add(this.up, this.low);
    }
    this.set(0, 0, 0);
  }
  /* shut: 0 open, 1 closed. x and y turn the ball. */
  set(shut, x, y) { const o = this.o; this.ball.rotation.set(y, x, 0); if (!this.up) return; this.up.rotation.x = lerp(-o.up, o.low * .72, shut); this.low.rotation.x = lerp(o.low, o.low * .74, shut); }
}
