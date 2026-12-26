'use strict';
/* Sky, far mountains, water, falling snow and leaves, and the light.
   SEASONS and HOURS are the looks the story can switch between. */

const S = {                                                             // settings only the sky needs
  uTop: { value: shown(0x4f86b8) }, uMid: { value: shown(0x8fb9d3) }, uLow: { value: shown(0xd7e3e0) },
  uDisc: { value: shown(0xfff3d0) }, uDiscOn: { value: 1 }, uStars: { value: 0 }, uMoon: { value: 0 }, uAurora: { value: 0 }, uWhite: { value: 0 }, uFlash: { value: 0 },
  uCloud: { value: .4 }, uCloudLit: { value: shown(0xffffff) }, uCloudDark: { value: shown(0x9db2c0) },
  uMtLight: { value: shown(0xffffff) }, uMtShade: { value: shown(0x7f93a8) }, uMtSnow: { value: .5 }, uMtMist: { value: 0 },
};

/* Each hour also says how the finished picture is colored:
   punch = how strong colors are, depthy = how deep the dark parts go, darkTint and litTint = color added to dark and bright parts,
   corner = color of closed-in corners, glow = how much bright things shine, rays = how strong the light rays are. */
const HOURS = {
  morning: { sun: [72, 22], sunColor: 0xffdcae, sunPower: 5.4, top: 0x4f7ea6, mid: 0x94b4c6, low: 0xdcdfd8, glow: 0x3a2a14, fog: .00115, hemiSky: 0xb7c8da, hemiGround: 0x8a8462, hemi: 2.15,
    disc: 0xfff6dd, stars: 0, moon: 0, cloud: .52, cloudLit: 0xfffaf0, cloudDark: 0xa0afba, mist: .4, mistTop: 8, bright: 1.0, mtLight: 0xfff4e2, mtShade: 0x7f9dc4,
    punch: .86, depthy: .36, darkTint: [-.002, .002, .009], litTint: [.012, .007, -.006], corner: [.52, .56, .67], rayTint: [1, .88, .66], glowPower: .3, glowFrom: .9, rays: .5 },
  noon: { sun: [205, 50], sunColor: 0xfff0d6, sunPower: 4.7, top: 0x457399, mid: 0x8fb0c2, low: 0xd3d9d6, glow: 0x14140c, fog: .0014, hemiSky: 0xb7c8da, hemiGround: 0x8c8764, hemi: 2.0,
    disc: 0xffffff, stars: 0, moon: 0, cloud: .60, cloudLit: 0xf4f4f0, cloudDark: 0x98a6b0, mist: 0, mistTop: 0, bright: .82, mtLight: 0xffffff, mtShade: 0x7c9cc6,
    punch: .82, depthy: .40, darkTint: [-.002, .002, .008], litTint: [.008, .005, -.004], corner: [.52, .56, .67], rayTint: [1, .95, .82], glowPower: .28, glowFrom: .92, rays: .3 },
  golden: { sun: [292, 11], sunColor: 0xffa75c, sunPower: 6.6, top: 0x4c6c8c, mid: 0xb0a99c, low: 0xecc796, glow: 0x4c2a0c, fog: .0016, hemiSky: 0xa9b7d6, hemiGround: 0x94744c, hemi: 1.85,
    disc: 0xfff0c4, stars: 0, moon: 0, cloud: .56, cloudLit: 0xffdca6, cloudDark: 0xa48c94, mist: .4, mistTop: 8, bright: 1.12, mtLight: 0xffd29a, mtShade: 0x7a83aa,
    punch: .90, depthy: .36, darkTint: [0, -.001, .012], litTint: [.018, .007, -.014], corner: [.54, .52, .64], rayTint: [1, .72, .4], glowPower: .42, glowFrom: .86, rays: .85 },
  dusk: { sun: [286, 5], sunColor: 0xff8850, sunPower: 3.6, top: 0x263a63, mid: 0x86708e, low: 0xeda273, glow: 0x4c240f, fog: .0019, hemiSky: 0x8b96bd, hemiGround: 0x6a5448, hemi: 1.65,
    disc: 0xffd2a0, stars: .25, moon: 0, cloud: .52, cloudLit: 0xf2a07a, cloudDark: 0x5f587c, mist: .45, mistTop: 9, bright: 1.08, mtLight: 0xec9a7e, mtShade: 0x4b527a,
    punch: .92, depthy: .30, darkTint: [0, -.002, .014], litTint: [.024, .004, -.012], corner: [.52, .5, .64], rayTint: [1, .58, .34], glowPower: .55, glowFrom: .8, rays: .8 },
  night: { sun: [152, 40], sunColor: 0x9dbcf2, sunPower: 1.5, top: 0x081128, mid: 0x152746, low: 0x2c4366, glow: 0x0c121c, fog: .0023, hemiSky: 0x5f7cb4, hemiGround: 0x354058, hemi: 1.0,
    disc: 0xf2f4ff, stars: 1, moon: 1, cloud: .3, cloudLit: 0x3a5078, cloudDark: 0x182644, mist: .4, mistTop: 9, bright: 1.05, mtLight: 0x5c78ac, mtShade: 0x223458,
    punch: .90, depthy: .12, darkTint: [-.004, .002, .02], litTint: [.01, .004, -.006], corner: [.42, .46, .6], rayTint: [.6, .74, 1], glowPower: .85, glowFrom: .6, rays: .22 },
  dawn: { sun: [84, 7], sunColor: 0xffa27a, sunPower: 5, top: 0x426296, mid: 0xb6a3b8, low: 0xfad0b2, glow: 0x4c2810, fog: .0016, hemiSky: 0xa8b6da, hemiGround: 0x7d6a62, hemi: 1.8,
    disc: 0xffe4c4, stars: .1, moon: 0, cloud: .46, cloudLit: 0xffcfb0, cloudDark: 0x8982aa, mist: .8, mistTop: 11, bright: 1.12, mtLight: 0xffc6a4, mtShade: 0x6a79a6,
    punch: .90, depthy: .30, darkTint: [.002, -.001, .012], litTint: [.018, .004, -.006], corner: [.54, .53, .65], rayTint: [1, .7, .5], glowPower: .45, glowFrom: .84, rays: .8 },
  gray: { sun: [210, 46], sunColor: 0xe6ecf4, sunPower: 1.9, top: 0x8496a8, mid: 0xa7b6c2, low: 0xcbd4da, glow: 0x040404, fog: .0062, hemiSky: 0xc4d6e8, hemiGround: 0x8b8a86, hemi: 2.4,
    disc: 0xffffff, stars: 0, moon: 0, cloud: .9, cloudLit: 0xccd5dc, cloudDark: 0x92a2b0, mist: .25, mistTop: 14, bright: 1.04, mtLight: 0xe2e9ef, mtShade: 0x98a9ba,
    punch: .86, depthy: .30, darkTint: [-.004, .002, .01], litTint: [.002, .002, .002], corner: [.46, .5, .6], rayTint: [1, 1, 1], glowPower: .22, glowFrom: .92, rays: 0 },
  storm: { sun: [210, 40], sunColor: 0xc8d4e6, sunPower: 1.2, top: 0x6d7d8d, mid: 0x8d9caa, low: 0xacb8c2, glow: 0x000000, fog: .0185, hemiSky: 0xb2c4d8, hemiGround: 0x7f8590, hemi: 2.1,
    disc: 0xffffff, stars: 0, moon: 0, cloud: 1, cloudLit: 0xaab6c1, cloudDark: 0x7e8d9c, mist: .3, mistTop: 40, bright: 1.0, mtLight: 0xb6c1cb, mtShade: 0x8d9ba9,
    punch: 1.02, depthy: .2, darkTint: [-.004, .002, .012], litTint: [0, .002, .004], corner: [.46, .5, .6], rayTint: [1, 1, 1], glowPower: .2, glowFrom: .9, rays: 0 },
  rain: { sun: [205, 44], sunColor: 0xcdd6da, sunPower: 1.05, top: 0x566169, mid: 0x7a868c, low: 0x98a2a3, glow: 0x000000, fog: .0056, hemiSky: 0xaebbc2, hemiGround: 0x74736a, hemi: 1.95,
    disc: 0xffffff, stars: 0, moon: 0, cloud: 1, cloudLit: 0x929da3, cloudDark: 0x606b72, mist: .55, mistTop: 24, bright: 1.02, mtLight: 0x96a2a8, mtShade: 0x6c7980,
    punch: .86, depthy: .32, darkTint: [-.006, .002, .009], litTint: [0, .003, .004], corner: [.44, .49, .57], rayTint: [1, 1, 1], glowPower: .2, glowFrom: .9, rays: 0 },
};
const SEASONS = {
  spring: { bush: 0x71835a, grassA: 0x7f8458, grassB: 0x596544, dirt: 0x74624f, forest: 0x4b4735, leaf: 0x74834f, leaves: .9, flowers: 1, tall: 1.05, snow: 0, ice: 0, wind: .5, mtSnow: .55, falling: 0, drift: 0, rain: 1 },
  fall: { bush: 0x8f6242, grassA: 0xa3916a, grassB: 0x7a7352, dirt: 0x74614c, forest: 0x554a39, leaf: 0xc49c55, leaves: .82, flowers: 0, tall: 1.15, dry: .55, snow: 0, ice: 0, wind: .7, mtSnow: .45, falling: 0, drift: 1, rain: 1 },
  lateFall: { bush: 0x7b5b42, grassA: 0x9c8d66, grassB: 0x776e4c, dirt: 0x74604a, forest: 0x55472f, leaf: 0xa37a48, leaves: .66, flowers: 0, tall: .85, dry: .8, snow: .1, ice: 0, wind: .8, mtSnow: .7, falling: .12, drift: 1, rain: 1 },
  firstSnow: { bush: 0x7d6450, grassA: 0x9a9070, grassB: 0x7b7455, dirt: 0x75604c, forest: 0x5d4e35, leaf: 0xb0702c, leaves: 0, flowers: 0, tall: .7, dry: .9, snow: .62, ice: 0, wind: .8, mtSnow: .9, falling: .5, drift: 0, rain: 0 },
  winter: { bush: 0x7a6a5a, grassA: 0x99917a, grassB: 0x7d775f, dirt: 0x74624f, forest: 0x5c5039, leaf: 0xa0682c, leaves: 0, flowers: 0, tall: .6, dry: 1, snow: 1, ice: 1, wind: .6, mtSnow: 1, falling: .28, drift: 0, rain: 0 },
  thaw: { bush: 0x7d6a50, grassA: 0x948c66, grassB: 0x6f6d4e, dirt: 0x65523f, forest: 0x54472f, leaf: 0x8a7a40, leaves: 0, flowers: 0, tall: .62, dry: .8, snow: .27, ice: 0, wind: .75, mtSnow: .95, falling: 0, drift: 0, rain: 1 },
  summer: { bush: 0x67724a, grassA: 0xa3986c, grassB: 0x7c7b54, dirt: 0x84715a, forest: 0x55503a, leaf: 0x54683f, leaves: 1, flowers: .4, tall: 1.2, dry: .42, snow: 0, ice: 0, wind: .35, mtSnow: .22, falling: 0, drift: 0, rain: 1 },
};

const Sky = {
  rain: 0, shower: 0, showerGoal: 0, flash: 0, boltT: 20, rumble: 0,      // how hard it rains right now, a light rain, and thunder
  now: null, goal: null, from: null, t: 1, secs: 1, indoors: 0, offset: new V3(), storm: 0, white: 0, whiteGoal: 0,      // white: snow so thick that you can only see a few steps

  build(scene) {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1900, 40, 24), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { ...S, uSunDir: U.uSunDir, uSunGlow: U.uSunGlow, uTime: U.uTime, uDogEyes: U.uDogEyes },
      vertexShader: 'varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * vec4(mat3(modelViewMatrix)*position, 1.); gl_Position = p.xyww; }',
      fragmentShader: `varying vec3 vDir; uniform vec3 uTop,uMid,uLow,uSunDir,uSunGlow,uDisc,uCloudLit,uCloudDark; uniform float uDiscOn,uStars,uMoon,uCloud,uTime,uDogEyes,uAurora,uWhite,uMtMist,uFlash;
        ${GLSL_NOISE}${GLSL_DOG}
        float puffs(vec2 p){ p += vec2(softNoise(p*1.3+9.), softNoise(p*1.3-5.))*.55; float s = 0., a = .5; mat2 m = mat2(1.6,1.2,-1.2,1.6); for (int i = 0; i < 6; i++) { s += a*softNoise(p); p = m*p + 3.7; a *= .5; } return s; }
        void main(){
          vec3 d = normalize(vDir); float h = max(d.y, 0.);
          vec3 c = mix(uLow, uMid, smoothstep(0.,.24,h)); c = mix(c, uTop, smoothstep(.14,.8,h));
          float s = max(dot(d,uSunDir),0.);
          if (uStars > .01) { vec3 q = d*230.; vec3 cell = floor(q); float r = hash1(cell.xy+cell.z*17.3);
            float tw = .7+.3*sin(uTime*2.+r*900.); float dotty = 1.-smoothstep(.1,.5,length(fract(q)-.5));
            c += step(.9955,r)*dotty*tw*uStars*smoothstep(.02,.3,h)*(.5+.9*fract(r*77.)); }
          if (uAurora > .01) { float a = atan(d.x,-d.z); float wave = sin(a*3.+uTime*.06)*.05 + sin(a*7.-uTime*.09)*.025;
            float band = smoothstep(.13,.2,h+wave)*(1.-smoothstep(.2,.62,h+wave)); float rays = .55+.45*softNoise(vec2(a*22.+uTime*.12, uTime*.05));
            c += vec3(.10,.42,.30)*band*rays*uAurora*smoothstep(-.4,.4,-d.z); }
          c += uSunGlow*pow(s,5.) + uSunGlow*pow(s,48.)*1.6*uDiscOn;
          float cl = 0.;
          if (h > .015) { vec2 p = d.xz/(h+.16)*1.15 + uTime*.0045; float n = puffs(p); float cover = smoothstep(.98-uCloud*.80, 1.14-uCloud*.62, n+.14);
            float lit = clamp((n-puffs(p+uSunDir.xz*.13))*3.4+.56, 0., 1.), thick = smoothstep(.0,.9,cover); cl = cover*smoothstep(.015,.13,h);
            vec3 cc = mix(uCloudLit, mix(uCloudDark,uCloudLit,lit), mix(.35,1.,thick)); cc += uSunGlow*pow(s,9.)*(1.-thick)*2.; c = mix(c, cc, cl*mix(.72,.96,thick)); }
          c = mix(c, uDisc, smoothstep(.99955,.99972,s)*uDiscOn*(1.-cl*.75)*(1.-uMoon));
          if (uMoon > .5) { float m = smoothstep(.99935,.9995,s); c = mix(c, uDisc*(.86+.14*softNoise(d.xy*150.)), m*(1.-cl*.6)*mix(.16, 1., uDiscOn)); }
          c = mix(c, mix(uLow, uMid, .34)*.965 + uSunGlow*.55*pow(s,5.), uMtMist*(1.-smoothstep(.10, .44, h+(softNoise(d.xz*5.)-.5)*.10)));   // in thick air the peaks fade into the cloud
          c = mix(c, uLow, uWhite); c += vec3(.30,.34,.44)*uFlash*(.35+.65*cl); if (uDogEyes > 0.) c = mix(c, dogSight(c), uDogEyes);
          gl_FragColor = vec4(c + (hash1(gl_FragCoord.xy*.37)-.5)*.008, 1.);
        }`,
    }));
    dome.renderOrder = -10; dome.frustumCulled = false; scene.add(dome); this.dome = dome;

    // far mountains: real relief, snow on everything that is not too steep, and air between them and you
    const mt = new THREE.ShaderMaterial({
      fog: false,
      uniforms: { ...S, uSunDir: U.uSunDir, uSunGlow: U.uSunGlow, uDogEyes: U.uDogEyes, uRockTile: { value: TILES.rock() } },
      vertexShader: 'attribute vec3 aInfo; varying vec3 vP, vN, vFrom, vInfo; void main(){ vP = position; vN = normal; vInfo = aInfo; vec4 w = modelMatrix*vec4(position,1.); vFrom = w.xyz-cameraPosition; gl_Position = projectionMatrix*viewMatrix*w; }',
      fragmentShader: `varying vec3 vP, vN, vFrom, vInfo; uniform sampler2D uRockTile; uniform vec3 uLow,uMid,uSunDir,uSunGlow,uMtLight,uMtShade; uniform float uMtSnow,uMtMist,uDogEyes,uWhite;
        ${GLSL_NOISE}${GLSL_DOG}${GLSL_SIDES}
        void main(){
          vec3 un = normalize(vN), n = un; vec2 a = layTile(uRockTile, vP*vec3(.0036,.0017,.0036)+vec3(0.,softNoise(vP.xz*.006)*.4,0.), n, .85), b = layTile(uRockTile, vP*vec3(.0131,.0074,.0131)+.3, n, .55);
          float high = vInfo.x, open = vInfo.z*(.70+.42*a.x+.18*b.x);
          float hold = un.y*.72 + n.y*.28 + (softNoise(vP.xz*.013)-.5)*.34 + (softNoise(vP.xz*.045+3.)-.5)*.14 + (.5-a.x)*.20 + (.5-b.x)*.10 + (high-.35)*.30, line = smoothstep(.80-.32*uMtSnow, .92-.32*uMtSnow, hold)*smoothstep(1.02-uMtSnow*1.1, 1.16-uMtSnow*1.1, high+.25+(softNoise(vP.xz*.02)-.5)*.14);
          float lit = smoothstep(-.12, .92, dot(mix(n, un, line*.45), uSunDir));
          vec3 rock = mix(vec3(.27,.28,.31), vec3(.47,.44,.41), a.y*.6+b.y*.5), c = mix(rock, vec3(.985,.99,1.), line);
          c *= mix(uMtShade*mix(.60,1.02,clamp(open,0.,1.)), uMtLight*1.04, lit*mix(.75,1.,clamp(open,0.,1.)));
          vec3 hz = mix(uLow, uMid, .34)*.965 + uSunGlow*.55*pow(max(dot(normalize(vFrom),uSunDir),0.),5.);
          c = mix(c, hz, clamp(vInfo.y + (1.-high)*(1.-high)*.40 + uMtMist, 0., 1.));
          c = mix(c, uLow, uWhite); if (uDogEyes > 0.) c = mix(c, dogSight(c), uDogEyes);
          gl_FragColor = vec4(c + (hash1(gl_FragCoord.xy*.37)-.5)*.006, 1.);
        }`,
    });
    for (const g of [...this.range(1060, 395, 3, .38, 560, 34), ...this.range(640, 200, 8, .22, 520, 26)]) scene.add(new THREE.Mesh(g, mt));

    this.sun = new THREE.DirectionalLight(0xffffff, 3);
    this.sun.castShadow = true;
    const sh = this.sun.shadow;
    sh.mapSize.set(G.detail.shadow, G.detail.shadow); sh.bias = -.0006; sh.normalBias = .05; sh.radius = 2.4;
    const c = sh.camera; c.near = 1; c.far = 190; c.left = c.bottom = -G.detail.shadowSpan; c.right = c.top = G.detail.shadowSpan;
    // the same sun again, only for the small sharp shadow map around the two of them. It gives no light of its own
    this.close = new THREE.DirectionalLight(0xffffff, 0); const ch = this.close.shadow; ch.bias = -.0009; ch.normalBias = .016; ch.camera.near = 1; ch.camera.far = 70; this.closeUp();
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1.5);
    scene.add(this.sun, this.sun.target, this.close, this.close.target, this.hemi);
    scene.fog = new THREE.FogExp2(0xffffff, .002);

    this.water(scene);
    this.falling(scene);
  },

  closeUp() { const D = G.detail, h = this.close.shadow; this.close.castShadow = D.close > 0; if (!D.close) return; h.mapSize.set(D.closeMap, D.closeMap); if (h.map) { h.map.dispose(); h.map = null; } const c = h.camera; c.left = c.bottom = -D.close; c.right = c.top = D.close; c.updateProjectionMatrix(); },

  /* A ring of far mountains, taller in the north, cut into eight pieces so the ones behind you are not drawn.
     Sharp ridges come from folding soft noise in half, again and again, at smaller and smaller sizes. */
  range(R, tall, seed, haze, around, deep) {
    const wide = 1 / (R * .50), fold = (x, z) => { let sum = 0, amp = .56, last = 1, f = 1; for (let o = 0; o < 6; o++) { let n = 1 - Math.abs(noise(x * f + o * 17.3 + seed, z * f - o * 9.1)) * 1.45; n = Math.max(0, n); n = Math.pow(n, 1.5); sum += n * amp * last; last = Math.min(1, n * 1.35); f *= 2.12; amp *= .42; } return sum; };
    const W = around + 1, H = new Float32Array(W * (deep + 1)), X = new Float32Array(H.length), Z = new Float32Array(H.length);
    for (let j = 0; j <= deep; j++) for (let i = 0; i <= around; i++) {
      const a = i % around / around * TAU, t = j / deep, r = R * (1 + t * .62), x = Math.sin(a) * r, z = -Math.cos(a) * r, k = j * W + i, wx = noise(x * wide * .9 + 7, z * wide * .9) * .5, wz = noise(x * wide * .9, z * wide * .9 + 13) * .5;
      const north = .72 + .40 * smooth(-.7, .9, Math.cos(a)), lift = smooth(0, .62, t) * (1 - .35 * smooth(.75, 1, t)), big = .5 + .5 * noise(x * wide * .55 + seed * 3, z * wide * .55);
      H[k] = tall * north * lift * (.16 + .50 * big + .66 * fold(x * wide + wx, z * wide + wz)) - 60 * (1 - smooth(0, .16, t)); X[k] = x; Z[k] = z;
    }
    const at = (i, j) => H[clamp(j, 0, deep) * W + (i + around) % around], out = [], part8 = around / 8;
    for (let s = 0; s < 8; s++) {
      const pos = [], nor = [], info = [], idx = [], n = part8 + 1;
      for (let j = 0; j <= deep; j++) for (let i = 0; i <= part8; i++) {
        const q = s * part8 + i, k = j * W + q, a = q % around / around * TAU, r = R * (1 + j / deep * .62), sx = Math.sin(a), sz = -Math.cos(a), h = H[k], dr = (at(q, j + 1) - at(q, j - 1)) / (R * .62 / deep * (j > 0 && j < deep ? 2 : 1)), da = (at(q + 1, j) - at(q - 1, j)) / (r * TAU / around * 2), v = new V3(-sx * dr + sz * da, 1, -sz * dr - sx * da).normalize();
        let round = 0; for (const [di, dj] of [[5, 0], [-5, 0], [0, 3], [0, -3], [10, 0], [-10, 0]]) round += Math.max(0, at(q + di, j + dj) - h); pos.push(X[k], h, Z[k]); nor.push(v.x, v.y, v.z); info.push(clamp(h / tall), haze, clamp(1.05 - round / tall * 1.1, .25, 1));
        if (i < part8 && j < deep) { const c = j * n + i; idx.push(c, c + 1, c + n, c + 1, c + n + 1, c + n); }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('aInfo', new THREE.Float32BufferAttribute(info, 3)); g.setIndex(idx); out.push(g);
    }
    return out;
  },

  water(scene) {
    const mat = paint(new THREE.MeshLambertMaterial({ transparent: true }), {
      key: 'water',
      vHead: 'attribute vec2 aSide; varying vec2 vSide;', vPlace: 'vSide = aSide;',
      fHead: `varying vec2 vSide; uniform vec3 uWaterDeep, uWaterSky; uniform float uIce, uRinged; uniform sampler2D uBed, uDrift; uniform vec4 uRings[12];
        ${GLSL_LAND}
        float chop(vec2 p, float run){ float t = uTime; return softNoise(vec2(p.x*.55-t*1.5*run, p.y*1.25+t*.12))*.50 + softNoise(vec2(p.x*1.5-t*2.7*run+4., p.y*2.7-t*.22))*.30 + softNoise(vec2(p.x*3.9-t*4.4*run, p.y*5.6+t*.5))*.20; }
        float cracks(vec2 p){ vec2 i = floor(p), f = fract(p); float a = 9., b = 9.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 c = vec2(float(x), float(y)), q = c + vec2(hash1(i+c), hash1(i+c+7.3)) - f; float d = dot(q, q); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return sqrt(b)-sqrt(a); }`,
      fNormal: `float icy = uIce, glint = 0.; {
        vec2 p = vGround.xz; float run = vSide.y, away = length(vViewPosition), depth = vGround.y-landAt(p)+(softNoise(p*1.1)-.5)*.05+(softNoise(p*4.3)-.5)*.02; vec3 toMe = normalize(cameraPosition-vGround), up;
        if (uIce < .5) {
          float h = chop(p, run), k = (run > .5 ? .55 : .22)/(1.+away*.012); vec2 rg = vec2(0.); float crest = 0.; if (uRinged > .5) for (int i = 0; i < 12; i++) { vec4 r = uRings[i]; if (r.w < .02) continue; vec2 v = p-r.xy; float d = length(v), o = d-r.z, e = r.w*exp(-o*o*26.)*smoothstep(0., .12, d); rg += v/max(d, .01)*e*sin(o*17.); crest += e*max(0., cos(o*17.)); }
          up = normalize(vec3((h-chop(p+vec2(.09,0.), run))*k*7.+rg.x*.42, 1., (h-chop(p+vec2(0.,.09), run))*k*7.+rg.y*.42));
          float deep = smoothstep(.10, 1.25, depth); vec4 bed = texture2D(uBed, p*.13+up.xz*.05); vec3 c = mix(uWaterDeep*2.1+vec3(.05,.045,.02)*bed.b, uWaterDeep*(.55+.3*h), deep);
          float lace = softNoise(vec2(p.x*3.-uTime*3.*run, p.y*4.1))*.42+softNoise(vec2(p.x*8.-uTime*5.*run, p.y*9.))*.34+softNoise(vec2(p.x*21.-uTime*8.*run, p.y*24.))*.24*(1.-smoothstep(6.,26.,away))+.12*smoothstep(6.,26.,away), rapid = smoothstep(.60,.86, softNoise(vec2(p.x*.24-uTime*1.0, p.y*1.05+sin(p.x*.1)*2.))*.62+h*.42)*run, edge = smoothstep(.22,.04, depth+(h-.5)*.16)*mix(.30,.72,run), foam = clamp(rapid*smoothstep(.30,.62,lace)+edge*smoothstep(.36,.66,lace), 0., 1.);
          c = mix(c, vec3(.70,.78,.80), foam*.85); c += vec3(.10,.13,.14)*min(crest, 1.2)*(1.-foam); float fres = .03+.97*pow(1.-max(dot(up, toMe), 0.), 5.); totalEmissiveRadiance += mix(uWaterSky, uHaze, .35)*fres*.62*(1.-foam); c *= 1.-fres*.8; diffuseColor = vec4(c, mix(.62, .97, max(deep, foam))*smoothstep(-.01, .07, depth)); glint = (1.-foam)*smoothstep(.0, .08, depth);
        } else {
          float big = softNoise(p*.16+9.)*.6+softNoise(p*.47)*.4, d1 = texture2D(uDrift, p*mat2(.045,.027,-.027,.045)).b, d2 = texture2D(uDrift, p*.19).b, dust = smoothstep(.44,.62, big*.62+d1*.34+d2*.16-.02+.5*smoothstep(.40,.06,depth));
          float web = cracks(p*.27), fine = cracks(p*.95+3.), line = (1.-smoothstep(.0,.030+.0012*away, web))*.85 + (1.-smoothstep(.0,.05+.002*away, fine))*.32*smoothstep(.45,.7,softNoise(p*.21)), milk = softNoise(p*.8+4.)*.6+softNoise(p*2.7)*.4, bubble = smoothstep(.80,.86,softNoise(p*11.))*smoothstep(.5,.75,softNoise(p*.9+17.));
          vec3 ice = mix(vec3(.045,.125,.155), vec3(.20,.36,.42), smoothstep(.25,.85,milk)); ice = mix(ice, vec3(.62,.74,.80), clamp(line+bubble*.5,0.,1.)*.8);
          up = normalize(vec3((softNoise(p*1.9)-.5)*.05, 1., (softNoise(p*1.9+8.)-.5)*.05)); vec3 sn = normalize(vec3(texture2D(uDrift, p*.19).x-.5, 1.7, texture2D(uDrift, p*.19).y-.5)); up = normalize(mix(up, sn, dust));
          float fres = .04+.96*pow(1.-max(dot(up, toMe), 0.), 5.); totalEmissiveRadiance += mix(uWaterSky, uHaze, .4)*fres*.75*(1.-dust); diffuseColor = vec4(mix(ice*(1.-fres*.7), uSnowTint*(.93+.07*d2), dust), 1.); glint = 1.-dust;
        }
        normal = normalize((viewMatrix*vec4(up,0.)).xyz); }`,
      fLight: `
      #if NUM_DIR_LIGHTS > 0
        if (glint > .01) { vec3 R = reflect(-directLight.direction, normal); float s = max(dot(R, normalize(vViewPosition)), 0.); totalEmissiveRadiance += directLight.color*glint*(icy > .5 ? pow(s, 160.)*.8+pow(s, 14.)*.035 : pow(s, 260.)*1.6+pow(s, 30.)*.05); }
      #endif`, uniforms: { uBed: { value: TILES.rock() }, uDrift: { value: TILES.drift() }, uRings: U.uRings, uRinged: U.uRinged },
    });
    const strip = (pts, side) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g.setAttribute('aSide', new THREE.Float32BufferAttribute(side, 2));
      return g;
    };
    const pos = [], side = [], idx = [], across = 8, len = 140;
    for (let i = 0; i <= len; i++) {
      const x = -HALF + i / len * HALF * 2, w = riverHalf(x) + 9 + 8 * riverOpen(x);
      for (let j = 0; j <= across; j++) {
        const u = j / across * 2 - 1;
        pos.push(x, riverY(x), riverZ(x) + u * w); side.push(clamp(Math.abs(u) * w / (riverHalf(x) + 1.5)), 1);
        if (i < len && j < across) { const a = i * (across + 1) + j, b = a + across + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
      }
    }
    const river = strip(pos, side); river.setIndex(idx); river.computeVertexNormals();
    const add = g => { const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.renderOrder = 2; scene.add(m); return m; };
    add(river);
    for (const p of PONDS) {
      const P = [p.x, p.y, p.z], sd = [0, 0], id = [], n = 28;
      for (let i = 0; i <= n; i++) { const a = i / n * TAU; P.push(p.x + Math.cos(a) * p.r, p.y, p.z + Math.sin(a) * p.r); sd.push(1, 0); if (i < n) id.push(0, i + 2, i + 1); }
      const g = strip(P, sd); g.setIndex(id); g.computeVertexNormals(); add(g);
    }
  },

  falling(scene) {
    const make = (n, leaf) => {
      const seed = new Float32Array(n * 4), g = new THREE.BufferGeometry();
      for (let i = 0; i < n * 4; i++) seed[i] = Math.random();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4));
      const m = new THREE.Points(g, new THREE.ShaderMaterial({
        transparent: true, depthWrite: false,
        uniforms: { uTime: U.uTime, uOffset: { value: new V3() }, uAmount: { value: 0 }, uPix: { value: 600 }, uTint: { value: shown(leaf ? 0xe0a030 : 0xffffff) }, uDogEyes: U.uDogEyes, uDim: { value: 1 }, uBlow: { value: new THREE.Vector4() }, uRain: { value: 0 } },
        vertexShader: `attribute vec4 aSeed; uniform float uTime,uAmount,uPix; uniform vec3 uOffset; uniform vec4 uBlow; uniform float uRain; varying float vA; varying float vSpin; varying vec2 vWay; varying float vWide;
          void main(){ vec3 box = vec3(${leaf ? '40.,14.,40.' : '34.,18.,34.'}); vec3 p = aSeed.xyz*box;
            p += uOffset*vec3(1., ${leaf ? '.75' : '.65'}+.7*aSeed.w, 1.);
            p.xz += vec2(sin(uTime*.9+aSeed.w*50.), cos(uTime*.8+aSeed.x*50.))*${leaf ? '.9' : '.35*(1.-uRain)'};
            p = mod(p-cameraPosition, box) - box*.5 + cameraPosition;
            vec4 mv = viewMatrix*vec4(p,1.); gl_Position = projectionMatrix*mv; float d = -mv.z;
            vA = step(aSeed.w, uAmount)*smoothstep(.35,1.6,d)*(1.-smoothstep(9.,17.,d)); vSpin = uTime*(1.+aSeed.x*2.)+aSeed.y*20.; vec2 w = (viewMatrix*vec4(uBlow.xyz,0.)).xy; float l = length(w); vWay = l > .01 ? w/l : vec2(0.,-1.);
            gl_PointSize = min(${leaf ? '.13' : 'mix((.028+.035*aSeed.y)*(1.+uBlow.w*1.7), .30+.22*aSeed.y, uRain)'}*uPix/max(d,.3), mix(46., 150., uRain)); vWide = gl_PointSize; }`,
        fragmentShader: `varying float vA; varying float vSpin; varying vec2 vWay; varying float vWide; uniform vec4 uBlow; uniform vec3 uTint; uniform float uDogEyes,uDim,uRain; ${GLSL_DOG}
          void main(){ if (vA < .02) discard; vec2 q = gl_PointCoord-.5; ${leaf
            ? 'float c=cos(vSpin),s=sin(vSpin); q=mat2(c,s,-s,c)*q; q.x*=1.2+1.6*abs(sin(vSpin*1.3)); if (abs(q.x)+abs(q.y)*.72>.32) discard; float a=vA;'
            : 'q.y = -q.y; q = vec2(dot(q,vWay), dot(q,vec2(-vWay.y,vWay.x))); float thin = max(.009, .62/vWide), drop = vA*(1.-smoothstep(thin*.5,thin*1.5,abs(q.y)))*(1.-smoothstep(.22,.5,abs(q.x)))*.34; q.y *= 1.+uBlow.w*3.2; float a = mix(vA*(1.-smoothstep(.18,.5,length(q)))*.9, drop, uRain);'}
            vec3 c3 = mix(uTint, vec3(.80,.86,.90), uRain)*uDim; if (uDogEyes>0.) c3 = mix(c3,dogSight(c3),uDogEyes); gl_FragColor = vec4(c3, a); }`,
      }));
      m.frustumCulled = false; m.renderOrder = 6; scene.add(m);
      return m;
    };
    this.flakes = make(9000, false); this.leaves = make(150, true);
  },

  /* Switch the valley to another season or time of day. secs = how long the change takes. */
  look(season, hour, secs = 0, extra = {}) {
    this.season = season; this.hour = hour;
    this.goal = { ...SEASONS[season], ...HOURS[hour], aurora: 0, ...extra };
    this.from = this.now; this.t = 0; this.secs = secs;
    if (!secs || !this.now) { this.cut = true; this.t = 1; this.now = { ...this.goal }; this.apply(this.now); }
  },
  blend(a, b, t) {
    const o = {}, A = new THREE.Color(), B = new THREE.Color();
    for (const k in b) {
      if (Array.isArray(b[k])) o[k] = b[k].map((v, i) => lerp(a[k][i], v, t));
      else if (typeof b[k] === 'number' && Math.max(a[k] || 0, b[k]) > 255) o[k] = A.setHex(a[k] || 0, THREE.LinearSRGBColorSpace).lerp(B.setHex(b[k], THREE.LinearSRGBColorSpace), t).getHex(THREE.LinearSRGBColorSpace);
      else o[k] = lerp(a[k] || 0, b[k], t);
    }
    return o;
  },
  apply(n) {
    const set = (u, hex) => u.value.setHex(hex, THREE.LinearSRGBColorSpace), lit = (u, hex) => u.value.set(hex);
    const az = n.sun[0] * Math.PI / 180, el = n.sun[1] * Math.PI / 180;
    U.uSunDir.value.set(Math.cos(el) * Math.sin(az), Math.sin(el), -Math.cos(el) * Math.cos(az));
    set(S.uTop, n.top); set(S.uMid, n.mid); set(S.uLow, n.low); set(S.uDisc, n.disc); set(S.uCloudLit, n.cloudLit); set(S.uCloudDark, n.cloudDark);
    set(S.uMtLight, n.mtLight); set(S.uMtShade, n.mtShade); set(U.uSunGlow, n.glow);
    S.uDiscOn.value = n.cloud > .85 ? 0 : 1; S.uStars.value = n.stars; S.uMoon.value = n.moon > .5 ? 1 : 0; S.uCloud.value = n.cloud; S.uMtSnow.value = n.mtSnow; S.uAurora.value = n.aurora;
    lit(U.uGrassA, n.grassA); lit(U.uGrassB, n.grassB); lit(U.uDirt, n.dirt); lit(U.uForest, n.forest); lit(U.uLeaf, n.leaf); lit(U.uBush, n.bush);
    U.uFlowers.value = n.flowers; U.uGrassTall.value = n.tall; U.uSnow.value = n.snow; U.uIce.value = n.ice; U.uWind.value = n.wind; U.uMist.value = n.mist; U.uMistTop.value = n.mistTop;
    U.uWaterSky.value.setHex(n.mid, THREE.LinearSRGBColorSpace).convertSRGBToLinear();
    U.uLeafy.value = n.leaves; U.uFallen.value = .10 + .90 * n.drift; U.uStraw.value.x = n.dry || 0; iceOn = n.ice > .6;
    this.sun.color.set(n.sunColor); this.sun.intensity = n.sunPower;
    this.hemi.color.set(n.hemiSky); this.hemi.groundColor.set(n.hemiGround).lerp(new THREE.Color(0xd4dce6), n.snow * .7); this.hemi.intensity = n.hemi;
    G.scene.fog.density = n.fog; U.uBright.value = n.bright; Lens.tint(n);
    this.flakes.material.uniforms.uAmount.value = n.falling; this.leaves.material.uniforms.uAmount.value = n.drift * .9;
    this.leaves.material.uniforms.uDim.value = n.stars > .6 ? .62 : 1;
  },
  /* 1 when what comes down is rain, 0 when it is snow. */
  rainy: n => (n.rain || 0) * (1 - part(.3, .45, n.snow)),
  /* A soft flash in the clouds, and the sound of it a little later. No flash for people who asked their computer for less movement. */
  thunder(dt) {
    if (this.rain > .8 && Clock.on && !Build.room) { this.boltT -= dt; if (this.boltT < 0) { this.boltT = rand(16, 44); this.flash = this.still ? 0 : 1; this.rumble = rand(.7, 3.2); } } else if (this.rain > .8 && Clock.on) this.boltT -= dt * .3;
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 2.4); const f = this.flash * this.flash; S.uFlash.value = f; this.hemi.intensity = this.now.hemi * (1 + f * 1.1); if (this.rumble > 0) { this.rumble -= dt; if (this.rumble <= 0) { Sound.thunder(); if (Game.state === 'play') Dog.spook(); } }
  },
  /* Drops hitting the ground around you. */
  drops(dt, at) { if (this.rain < .1 || Build.room) return; this.dropT = (this.dropT || 0) + dt * 46 * this.rain * (G.detail.name === 'low' ? .4 : 1); while (this.dropT > 1) { this.dropT--; const a = rand(TAU), r = 1 + Math.sqrt(Math.random()) * 8, x = at.x + Math.sin(a) * r, z = at.z + Math.cos(a) * r, w = waterY(x, z), g = groundY(x, z), y = Math.max(w, g); FX.puff(false, x, y + .02, z, { size: rand(.03, .055), life: rand(.16, .28), v: [rand(-.3, .3), rand(.7, 1.3), rand(-.3, .3)], fall: 9.8, color: 0xc9d6dc, alpha: .5, floor: y }); } },
  still: typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches,
  update(dt, cam, focus, close) {
    if (this.t < 1) {
      this.t = Math.min(1, this.t + dt / Math.max(this.secs, .01));
      this.now = this.t >= 1 ? { ...this.goal } : this.blend(this.from, this.goal, this.t * this.t * (3 - 2 * this.t));
      this.apply(this.now);
    }
    this.dome.position.copy(cam.position);
    // your eyes get used to the dark when you go inside
    const R = Build.room, in_ = R ? R.light.eyes || 0 : 0; this.indoors = this.cut ? in_ : step(this.indoors, in_, dt * .5); U.uBright.value = this.now.bright * (1 + this.indoors);
    // rain or snow? It depends on the season, and on how much snow is lying around
    const gust = this.now.wind + this.storm, o = this.offset, wetSky = this.rainy(this.now), fall = lerp(1.1 + this.storm * 1.5, 8.6, wetSky); this.shower += clamp(this.showerGoal - this.shower, -dt * .12, dt * .12); this.rain = wetSky * Math.max(part(.06, .6, this.storm), this.shower);
    o.x += dt * (.5 + gust * 2.4 + this.storm * 3); o.z += dt * (.25 + gust * 1.1 + this.storm); o.y -= dt * fall; const wet = U.uWet; wet.value = this.cut ? (this.rain > .15 ? 1 : 0) : clamp(wet.value + (this.rain > .08 ? dt * .05 * this.rain : -dt * .006)); this.thunder(dt); this.drops(dt, focus);
    this.white += clamp(this.whiteGoal - this.white, -dt * .2, dt * .2); const F = this.flakes.material.uniforms, W = this.storm * (1 - wetSky); F.uRain.value = wetSky; F.uAmount.value = Build.room ? 0 : Math.min(1, this.now.falling * .5 * (1 - wetSky) + W * .8 + this.rain * .82); F.uBlow.value.set(.5 + gust * 2.4 + this.storm * 3, -fall, .25 + gust * 1.1 + this.storm, part(.2, .8, W)); F.uDim.value = (this.now.stars > .5 ? lerp(.62, .34, wetSky) : 1); const white = Build.room ? 0 : this.white; S.uWhite.value = white; this.sun.shadow.intensity = this.close.shadow.intensity = Build.room ? 1 : (1 - Math.min(1, .5 * part(.6, .9, this.now.cloud) + .45 * this.storm + white)) * lerp(.42, 1, clamp((U.uSunDir.value.y - .09) / .08));      // no hard shadows under a gray sky, and faint ones when the sun is almost down
    U.uHaze.value.copy(S.uLow.value).lerp(S.uMid.value, .42 * (1 - white)); G.scene.fog.density = lerp(this.now.fog + W * W * .012 + this.rain * this.rain * .0022, .095, white); S.uMtMist.value = Math.max(1 - Math.exp(-((Math.max(0, G.scene.fog.density - .0026) * 385) ** 2)), 1 - Math.exp(-(((G.scene.fog.density - this.now.fog) * 420) ** 2)));
    // fresh snow settles on whoever stays out in it, and melts next to a fire or indoors
    const w = Story.who, warm = !!Build.room || (w && FX.heatAt(w.x, w.z) > .08), lie = warm ? 0 : part(.12, .8, F.uAmount.value) * part(.2, .6, this.now.snow), D = WEAR.uDust; D.value = this.cut ? lie : step(D.value, lie, dt * (lie > D.value ? .022 : warm ? .12 : .015)); this.cut = false;
    this.flakes.material.uniforms.uOffset.value.copy(o); this.leaves.material.uniforms.uOffset.value.set(o.x * .5, o.y * .7, o.z * .5);
    const pix = G.renderer.domElement.height / (2 * Math.tan(cam.fov * Math.PI / 360));
    this.flakes.material.uniforms.uPix.value = this.leaves.material.uniforms.uPix.value = pix;
    // keep the shadows centered on the player, moved in whole steps so they do not shimmer
    const span = G.detail.shadowSpan * 2 / G.detail.shadow, L = this.sun, d = U.uSunDir.value;
    const right = new V3(0, 1, 0).cross(d).normalize(), up = d.clone().cross(right);
    const a = Math.round(focus.dot(right) / span) * span, b = Math.round(focus.dot(up) / span) * span, c = focus.dot(d);
    L.target.position.set(0, 0, 0).addScaledVector(right, a).addScaledVector(up, b).addScaledVector(d, c);
    L.position.copy(L.target.position).addScaledVector(d, 95);
    if (this.close.castShadow) {
      const C = this.close, tiny = G.detail.close * 2 / G.detail.closeMap, x = Math.round(close.dot(right) / tiny) * tiny, y = Math.round(close.dot(up) / tiny) * tiny;
      C.target.position.set(0, 0, 0).addScaledVector(right, x).addScaledVector(up, y).addScaledVector(d, close.dot(d)); C.position.copy(C.target.position).addScaledVector(d, 38);
    }
  },
};
