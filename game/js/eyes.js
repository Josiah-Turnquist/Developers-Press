'use strict';
/* Eyes: a round ball with a colored iris and a wet shine, behind two lids that can close. Used by the dog, people, sheep and wolves. */

/* One lid, seen from the front: starts at the edge and wraps up over the ball. way: 1 upper, -1 lower. */
function lidShape(way, lid, rim, thick) {
  const rows = [[0, 1.015, 1], [.015, 1 + thick * .8, 1], [.12, 1 + thick * 1.1, 1], [.17, 1 + thick * 1.12, 1], [.30, 1 + thick * 1.15, 0], [.55, 1 + thick * 1.2, 0], [.95, 1 + thick, 0], [1.4, 1 + thick * .5, 0], [2.1, .98, 0]], n = 22, p = [], col = [], idx = [];
  rows.forEach(([a, r, dark], j) => { for (let i = 0; i <= n; i++) { const b = lerp(-Math.PI / 2, Math.PI / 2, i / n), c = dark ? rim : lid; p.push(Math.sin(b) * r, Math.cos(b) * Math.sin(a) * r * way, Math.cos(b) * Math.cos(a) * r); col.push(c.r, c.g, c.b); if (j && i < n) { const q = (j - 1) * (n + 1) + i, w = q + n + 1; if (way > 0) idx.push(q, q + 1, w, w, q + 1, w + 1); else idx.push(q, w, q + 1, w, w + 1, q + 1); } } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const eyeMat = u => paint(new THREE.MeshPhongMaterial({ shininess: 160, specular: 0x555555 }), {
  key: 'eye', uniforms: u, vHead: 'varying vec3 vE;', vPlace: 'vE = position;',
  fHead: 'varying vec3 vE; uniform vec3 uIrisA, uIrisB, uWhites; uniform vec4 uEyeShape;',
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
    float spot = smoothstep(.905, .935, dot(R, normalize(vec3(-.40, .60, .69))));
    totalEmissiveRadiance += sky*(spot*.66 + .05*smoothstep(-.1, .9, dot(R, up))); }`,
});
/* o: r size, iris [light, dark], whites, shape [iris size, pupil size, pupil width, pupil height], lid and rim colors, up and low: how far the lids are open, thick */
class Eye {
  constructor(o) {
    this.o = { shape: [.76, .34, 1, 1], whites: 0x4a3a30, up: .5, low: .5, thick: .12, seam: .72, flat: 0, ...o }; o = this.o;
    this.group = new THREE.Group(); const lit = c => (c.isColor ? c : linear(c));
    this.ball = new THREE.Mesh(shapeOnce('eyeball', () => new THREE.SphereGeometry(1, 28, 20)), eyeMat({ uIrisA: { value: lit(o.iris[0]) }, uIrisB: { value: lit(o.iris[1]) }, uWhites: { value: lit(o.whites) }, uEyeShape: { value: new THREE.Vector4(...o.shape) } }));
    const lidMat = plainMat({ round: 1, twoSided: 1 }); this.up = new THREE.Mesh(undefined, lidMat); this.low = new THREE.Mesh(undefined, lidMat); this.lids(lit(o.lid), lit(o.rim));
    this.up.receiveShadow = this.low.receiveShadow = true; this.group.add(this.ball, this.up, this.low); this.group.scale.setScalar(o.r); this.set(0, 0, 0);
  }
  /* The color of the lids and of the dark edge around the eye. */
  lids(c, d = this.rim) { this.rim = d; const lid = way => shapeOnce(`lid ${way} ${[c.r, c.g, c.b, d.r, d.g, d.b, this.o.thick].map(v => v.toFixed(4))}`, () => lidShape(way, c, d, this.o.thick)); this.up.geometry = lid(1); this.low.geometry = lid(-1); }
  /* shut: 0 open, 1 closed. x and y turn the ball. wide: opens them further. smile: the lower lid comes up, the way it does when he is happy. slant: the lids lean to one side (the outer corner drops when he is sad). */
  set(shut, x, y, wide = 0, smile = 0, slant = 0) { const o = this.o, seam = o.low * o.seam - smile * .20, low = o.low * (1 + wide * .22) - smile * .52; this.up.rotation.set(lerp(-o.up - wide * .32, seam, shut), 0, slant); this.low.rotation.set(lerp(low, seam + .01, shut), 0, slant * .6); this.group.scale.z = o.r * (1 - o.flat * shut); this.ball.rotation.set(y, x, 0); }
}
