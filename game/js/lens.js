'use strict';
/* What the camera adds after the valley has been drawn: soft shading where things touch, a glow around
   bright things, light rays, blurred backgrounds in close shots, and the final color of the picture. */

const GLSL_DEEP = `
  uniform sampler2D tDeep; uniform vec2 uNear; uniform vec2 uWide;
  float farOf(vec2 uv){ float d = texture2D(tDeep, uv).r; return uNear.x*uNear.y/(uNear.y - d*(uNear.y-uNear.x)); }
  vec3 spotOf(vec2 uv){ float z = farOf(uv); return vec3((uv*2.-1.)*uWide*z, -z); }
  vec3 spotAt(ivec2 p){ ivec2 s = textureSize(tDeep, 0); p = clamp(p, ivec2(0), s-1); float d = texelFetch(tDeep, p, 0).r, z = uNear.x*uNear.y/(uNear.y - d*(uNear.y-uNear.x)); return vec3(((vec2(p)+.5)/vec2(s)*2.-1.)*uWide*z, -z); }
  float grain(vec2 p){ return fract(52.9829189*fract(dot(floor(p), vec2(.06711056,.00583715)))); }`;

const Lens = {
  shade: 1, focus: 6, blur: 0, blurGoal: 0, focusGoal: 6, flash: 0,

  build() {
    const r = G.renderer; r.info.autoReset = false;
    this.fine = r.extensions.has('EXT_color_buffer_float') || r.extensions.has('EXT_color_buffer_half_float') ? THREE.HalfFloatType : THREE.UnsignedByteType;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    this.sheet = new THREE.Mesh(g); this.sheet.frustumCulled = false; this.eye = new THREE.Camera();
    const deep = this.deep = { tDeep: { value: null }, uNear: { value: new THREE.Vector2(.1, 2600) }, uWide: { value: new THREE.Vector2(1, 1) } };
    const make = (frag, uniforms, defines = {}) => new THREE.ShaderMaterial({ uniforms, defines, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 vUv; void main(){ vUv = position.xy*.5+.5; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'varying vec2 vUv;\n' + frag });
    const v2 = () => ({ value: new THREE.Vector2() }), tex = () => ({ value: null }), num = v => ({ value: v });

    // how closed in each spot is. r = open 1, closed 0. The other two hold how far away it is, for the smoothing step
    this.mCorner = make(`${GLSL_DEEP}
      uniform vec2 uDot; uniform float uLens;
      vec2 pack(float z){ float k = clamp(z/80., 0., 1.); float a = floor(k*255.); return vec2(a/255., k*255.-a); }
      void main(){
        ivec2 at = ivec2(gl_FragCoord.xy)*2; vec3 P = spotAt(at); float z = -P.z; if (z > 78.) { gl_FragColor = vec4(1., pack(z), 1.); return; }
        vec3 a = spotAt(at+ivec2(2,0))-P, b = P-spotAt(at-ivec2(2,0)), c = spotAt(at+ivec2(0,2))-P, d = P-spotAt(at-ivec2(0,2));
        vec3 n = normalize(cross(abs(a.z)<abs(b.z)?a:b, abs(c.z)<abs(d.z)?c:d)); float tall = float(textureSize(tDeep, 0).y);
        float R = mix(.32, 1.7, smoothstep(2.5, 26., z)), wide = clamp(R*uLens/z, uDot.y*3., .16), spin = grain(gl_FragCoord.xy)*6.2832, sum = 0., R2 = R*R;
        for (int i = 0; i < TAPS; i++) {
          float k = (float(i)+.5)/float(TAPS), t = spin + k*TURNS*6.2832; vec2 o = vec2(cos(t), sin(t))*k*wide*tall;
          vec3 v = spotAt(at+ivec2(o))-P; float vv = dot(v,v), f = max(R2-vv, 0.); sum += f*f*f*max((dot(v,n) - .006 - .0022*z)/(vv+.0006), 0.);
        }
        float open = max(0., 1. - sum*4.6*R/(R2*R2*R2*float(TAPS)));
        gl_FragColor = vec4(mix(open, 1., smoothstep(40., 78., z)), pack(z), 1.);
      }`, { ...deep, uDot: v2(), uLens: num(1) }, { TAPS: 10, TURNS: '7.' });
    this.mSmooth = make(`uniform sampler2D tFrom; uniform vec2 uWay;
      float un(vec2 q){ return q.x + q.y/255.; }
      void main(){ vec4 m = texture2D(tFrom, vUv); float z = un(m.gb), sum = m.r, all = 1.;
        for (int i = -3; i <= 3; i++) { if (i == 0) continue; vec4 q = texture2D(tFrom, vUv + uWay*float(i)); float w = (1.-abs(float(i))*.2)*max(0., 1.-abs(un(q.gb)-z)*(160./(1.+z*60.))*8.); sum += q.r*w; all += w; }
        gl_FragColor = vec4(sum/all, m.gb, 1.); }`, { tFrom: tex(), uWay: v2() });

    // glow: keep only what is very bright, then blur it by making it smaller and bigger again
    this.mBright = make(`uniform sampler2D tFrom; uniform vec2 uDot; uniform float uFrom;
      void main(){ vec3 c = vec3(0.); float all = 0.;
        for (int i = 0; i < 4; i++) { vec2 o = vec2(i == 0 || i == 2 ? -1. : 1., i < 2 ? -1. : 1.); vec3 q = texture2D(tFrom, vUv + o*uDot).rgb; float m = max(q.r, max(q.g, q.b)), w = 1./(1.+m); c += q*smoothstep(uFrom, 1., m)*w; all += w; }
        c /= all; gl_FragColor = vec4(c*c, 1.); }`, { tFrom: tex(), uDot: v2(), uFrom: num(.9) });
    this.mDown = make(`uniform sampler2D tFrom; uniform vec2 uDot;
      void main(){ vec3 c = texture2D(tFrom, vUv).rgb*4.; c += texture2D(tFrom, vUv+uDot).rgb + texture2D(tFrom, vUv-uDot).rgb + texture2D(tFrom, vUv+vec2(uDot.x,-uDot.y)).rgb + texture2D(tFrom, vUv+vec2(-uDot.x,uDot.y)).rgb; gl_FragColor = vec4(c/8., 1.); }`, { tFrom: tex(), uDot: v2() });
    this.mUp = make(`uniform sampler2D tFrom, tSame; uniform vec2 uDot; uniform float uKeep;
      void main(){ vec2 d = uDot; vec3 c = texture2D(tFrom, vUv+vec2(d.x*2.,0.)).rgb + texture2D(tFrom, vUv-vec2(d.x*2.,0.)).rgb + texture2D(tFrom, vUv+vec2(0.,d.y*2.)).rgb + texture2D(tFrom, vUv-vec2(0.,d.y*2.)).rgb;
        c += 2.*(texture2D(tFrom, vUv+d).rgb + texture2D(tFrom, vUv-d).rgb + texture2D(tFrom, vUv+vec2(d.x,-d.y)).rgb + texture2D(tFrom, vUv+vec2(-d.x,d.y)).rgb);
        gl_FragColor = vec4(c/12.*uKeep + texture2D(tSame, vUv).rgb, 1.); }`, { tFrom: tex(), tSame: tex(), uDot: v2(), uKeep: num(1) });

    // light rays: smear the bright sky away from the sun, trees leave dark gaps
    this.mSky = make(`${GLSL_DEEP} uniform sampler2D tFrom; uniform vec2 uSun; uniform float uShape;
      void main(){ vec3 c = texture2D(tFrom, vUv).rgb; vec2 d = (vUv-uSun)*vec2(uShape,1.); float open = smoothstep(500., 1100., farOf(vUv)); gl_FragColor = vec4(c*c*open*smoothstep(.95, .05, length(d)), 1.); }`, { ...deep, tFrom: tex(), uSun: v2(), uShape: num(1.6) });
    this.mRays = make(`uniform sampler2D tFrom; uniform vec2 uSun; uniform float uStep;
      void main(){ vec2 d = (uSun-vUv)*uStep, p = vUv; vec3 c = vec3(0.); float w = 1., all = 0.; for (int i = 0; i < 9; i++) { c += texture2D(tFrom, p).rgb*w; all += w; w *= .93; p += d; } gl_FragColor = vec4(c/all, 1.); }`, { tFrom: tex(), uSun: v2(), uStep: num(.05) });

    // blurred background. Every dot gathers its neighbors, but only those blurry enough to reach it
    const soft = 'uniform float uFocus, uBlur; float blurOf(float z){ return min(abs(1./uFocus - 1./max(z,.12))*uBlur, MOST); }';
    this.mSoft = make(`${GLSL_DEEP} ${soft} uniform sampler2D tFrom; uniform vec2 uDot;
      void main(){ float z = farOf(vUv), own = blurOf(z), r = .8, all = 1., reach = own; vec3 c = texture2D(tFrom, vUv).rgb; float t = grain(gl_FragCoord.xy)*6.2832;
        for (int i = 0; i < TAPS; i++) { if (r >= MOST) break; vec2 q = vUv + vec2(cos(t), sin(t))*uDot*r; float qz = farOf(q), s = blurOf(qz); if (qz > z) s = min(s, own*2.); float m = smoothstep(r-.6, r+.6, s); c += mix(c/all, texture2D(tFrom, q).rgb, m); reach += mix(reach/all, s, m*step(qz, z)); all += 1.; t += 2.39996; r += .8/r; }
        gl_FragColor = vec4(c/all, smoothstep(.35, 1.3, max(own, reach/all))); }`, { ...deep, uFocus: num(6), uBlur: num(0), tFrom: tex(), uDot: v2() }, { TAPS: 46, MOST: '8.' });

    // the last step puts it all together
    this.mLast = make(`${GLSL_DEEP} ${soft}
      uniform sampler2D tMain, tCorner, tGlow, tRays, tSoft; uniform vec2 uHalf; uniform float uGlow, uRays, uShade, uPunch, uDepthy, uEdge, uTime, uFlash, uHurt; uniform vec3 uCorner, uRayTint, uDark, uLit;
      float un(vec2 q){ return q.x + q.y/255.; }
      void main(){
        vec3 c = texture2D(tMain, vUv).rgb;
        #ifdef CORNER
          { float z = min(farOf(vUv)/80., 1.); vec2 g = vUv/uHalf - .5, f = fract(g), b = (floor(g)+.5)*uHalf; float s = 0., w = 0.;
            for (int i = 0; i < 4; i++) { vec2 o = vec2(i == 1 || i == 3 ? 1. : 0., i > 1 ? 1. : 0.); vec4 q = texture2D(tCorner, b+o*uHalf); vec2 k2 = mix(1.-f, f, o); float k = k2.x*k2.y/(.0004+abs(un(q.gb)-z)); s += q.r*k; w += k; }
            float open = s/max(w,1e-6); open = mix(1., open, uShade*(1.-.45*smoothstep(.72,.97,dot(c,vec3(.33))))*mix(.28, 1., smoothstep(.7, 4.2, z*80.))); c *= mix(uCorner, vec3(1.), open); }
        #endif
        #ifdef SOFT
          { vec4 q = texture2D(tSoft, vUv); float own = smoothstep(.35, 1.3, blurOf(farOf(vUv))*step(uFocus, farOf(vUv))); c = mix(c, q.rgb, max(q.a, own)); }
        #endif
        vec3 glow = sqrt(max(texture2D(tGlow, vUv).rgb, 0.))*uGlow; c = 1.-(1.-c)*(1.-min(glow, vec3(.92)));
        #ifdef RAYS
          vec3 ray = texture2D(tRays, vUv).rgb*uRays*uRayTint; c = 1.-(1.-c)*(1.-min(ray, vec3(.85)));
        #endif
        float l = dot(c, vec3(.3,.59,.11)); c = max(mix(vec3(l), c, uPunch), 0.);
        c = mix(c, c*c*(3.-2.*c), uDepthy);
        float dk = 1.-smoothstep(0.,.62,l), lt = smoothstep(.42,1.,l); c += uDark*dk + uLit*lt;
        vec2 e = (vUv-.5)*vec2(1.,.86); float edge = smoothstep(.32, .86, length(e)); c *= 1.-edge*uEdge;
        c = mix(c, vec3(.42,.05,.03)*(.35+.65*l), uHurt*smoothstep(.22,.75,length(e)));
        c += uFlash; c += (grain(gl_FragCoord.xy + floor(mod(uTime*24.,61.))*5.3)-.5)*.0135;
        gl_FragColor = vec4(c, 1.);
      }`, { ...deep, uFocus: num(6), uBlur: num(0), tMain: tex(), tCorner: tex(), tGlow: tex(), tRays: tex(), tSoft: tex(), uHalf: v2(), uGlow: num(.5), uRays: num(0), uShade: num(1), uPunch: num(1.08), uDepthy: num(.2), uEdge: num(.25), uTime: U.uTime, uFlash: num(0), uHurt: num(0), uCorner: { value: new V3(.36, .42, .56) }, uRayTint: { value: new V3(1, .9, .7) }, uDark: { value: new V3() }, uLit: { value: new V3() } }, { MOST: '16.' });
    this.size();
  },

  /* Set up the sheets the steps are drawn on, at the size of the picture. */
  size() {
    if (!this.sheet) return; const s = G.renderer.getDrawingBufferSize(new THREE.Vector2()), w = Math.max(2, s.x), h = Math.max(2, s.y), D = G.detail, half = v => Math.max(1, Math.ceil(v / 2));
    if (this.main && this.main.width === w && this.main.height === h && this.made === D.name) return; this.made = D.name;
    for (const t of [this.main, this.cornerA, this.cornerB, this.raysA, this.raysB, this.soft, ...(this.glow || [])]) if (t) t.dispose(); if (this.main) this.main.depthTexture.dispose();
    const sheet = (a, b, type = THREE.UnsignedByteType, o = {}) => new THREE.WebGLRenderTarget(a, b, { type, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false, ...o });
    this.main = sheet(w, h, THREE.UnsignedByteType, { depthBuffer: true, samples: D.samples, depthTexture: new THREE.DepthTexture(w, h) });
    this.cornerA = this.cornerB = this.raysA = this.raysB = this.soft = null; this.glow = [];
    if (D.corner) { this.cornerA = sheet(half(w), half(h)); this.cornerB = sheet(half(w), half(h)); }
    if (D.rays) { this.raysA = sheet(Math.ceil(w / 4), Math.ceil(h / 4), this.fine); this.raysB = sheet(Math.ceil(w / 4), Math.ceil(h / 4), this.fine); }
    let a = half(w), b = half(h); for (let i = 0; i < D.glow; i++) { this.glow.push(sheet(a, b, this.fine), sheet(a, b, this.fine)); a = half(a); b = half(b); }
    this.w = w; this.h = h; this.half = [half(w), half(h)]; this.mCorner.defines.TAPS = D.corner || 1; this.mCorner.needsUpdate = true;
    const d = this.mLast.defines; for (const k of ['CORNER', 'RAYS']) delete d[k]; if (D.corner) d.CORNER = 1; if (D.rays) d.RAYS = 1; this.mLast.needsUpdate = true;
  },
  /* Hand the drawing recipes to the graphics card early, so it can get them ready while other things are being built. */
  warm() { const r = G.renderer; for (const m of [this.mCorner, this.mSmooth, this.mBright, this.mDown, this.mUp, this.mSky, this.mRays, this.mSoft, this.mLast]) { this.sheet.material = m; r.setRenderTarget(m === this.mLast ? null : this.main); r.compile(this.sheet, this.eye); } r.setRenderTarget(this.main); r.compile(G.scene, G.camera); r.setRenderTarget(null); },
  pass(mat, to) { this.sheet.material = mat; G.renderer.setRenderTarget(to); G.renderer.render(this.sheet, this.eye); },

  /* How the picture should be colored right now. Comes from the hour of the day. */
  tint(n) {
    const L = this.mLast.uniforms, v = (u, a) => u.value.set(a[0], a[1], a[2]);
    L.uPunch.value = n.punch; L.uDepthy.value = n.depthy; v(L.uDark, n.darkTint); v(L.uLit, n.litTint); v(L.uCorner, n.corner); v(L.uRayTint, n.rayTint); this.glowPower = n.glowPower; this.glowFrom = n.glowFrom; this.rayPower = n.rays;
  },
  /* Focus on something this far away. power: 0 sharp everywhere, 1 like a portrait photo. */
  look(d, power, now) { this.focusGoal = Math.max(.25, d); this.blurGoal = power; if (now) { this.focus = this.focusGoal; this.blur = power; } },

  draw(dt) {
    const r = G.renderer, c = G.camera, D = this.deep, L = this.mLast.uniforms, [hw, hh] = this.half; r.info.reset();
    r.setRenderTarget(this.main); r.render(G.scene, c); this.info = { calls: r.info.render.calls, triangles: r.info.render.triangles };
    D.tDeep.value = this.main.depthTexture; D.uNear.value.set(c.near, c.far); const t = Math.tan(c.fov * Math.PI / 360); D.uWide.value.set(t * c.aspect, t);
    if (this.cornerA) {
      const u = this.mCorner.uniforms; u.uDot.value.set(1 / hw, 1 / hh); u.uLens.value = .5 / t; this.pass(this.mCorner, this.cornerA);
      const s = this.mSmooth.uniforms; s.tFrom.value = this.cornerA.texture; s.uWay.value.set(1 / hw, 0); this.pass(this.mSmooth, this.cornerB); s.tFrom.value = this.cornerB.texture; s.uWay.value.set(0, 1 / hh); this.pass(this.mSmooth, this.cornerA);
      L.tCorner.value = this.cornerA.texture; L.uHalf.value.set(1 / hw, 1 / hh);
    }
    // glow
    const g = this.glow, n = g.length / 2, B = this.mBright.uniforms, dn = this.mDown.uniforms, up = this.mUp.uniforms;
    B.tFrom.value = this.main.texture; B.uDot.value.set(1 / this.w, 1 / this.h); B.uFrom.value = this.glowFrom; this.pass(this.mBright, g[0]);
    for (let i = 1; i < n; i++) { const a = g[i * 2 - 2]; dn.tFrom.value = a.texture; dn.uDot.value.set(1 / a.width, 1 / a.height); this.pass(this.mDown, g[i * 2]); }
    let last = g[n * 2 - 2]; for (let i = n - 2; i >= 0; i--) { up.tFrom.value = last.texture; up.tSame.value = g[i * 2].texture; up.uDot.value.set(.5 / last.width, .5 / last.height); up.uKeep.value = .82; this.pass(this.mUp, g[i * 2 + 1]); last = g[i * 2 + 1]; }
    L.tGlow.value = last.texture; L.uGlow.value = this.glowPower;
    // rays, only when the sun is somewhere near the picture
    if (this.raysA) {
      tmpV.copy(U.uSunDir.value).multiplyScalar(900).add(c.position).project(c); const front = U.uSunDir.value.dot(c.getWorldDirection(new V3())), off = Math.max(Math.abs(tmpV.x), Math.abs(tmpV.y)), power = front > .1 ? this.rayPower * (1 - smooth(1, 1.7, off)) * smooth(.1, .4, front) * (1 - S.uWhite.value) : 0;
      L.uRays.value = power; if (power > .01) {
        const k = this.mSky.uniforms, y = this.mRays.uniforms; k.tFrom.value = g[0].texture; k.tFrom.value = this.main.texture; k.uSun.value.set(tmpV.x * .5 + .5, tmpV.y * .5 + .5); k.uShape.value = c.aspect; this.pass(this.mSky, this.raysA); y.uSun.value.copy(k.uSun.value);
        y.tFrom.value = this.raysA.texture; y.uStep.value = .085; this.pass(this.mRays, this.raysB); y.tFrom.value = this.raysB.texture; y.uStep.value = .0125; this.pass(this.mRays, this.raysA); L.tRays.value = this.raysA.texture;
      }
    }
    // blurred background
    this.focus += (this.focusGoal - this.focus) * ease(5, dt); this.blur += (this.blurGoal - this.blur) * ease(4, dt); const on = G.detail.blur && this.blur > .03;
    if (on !== !!this.mLast.defines.SOFT) { if (on) this.mLast.defines.SOFT = 1; else delete this.mLast.defines.SOFT; this.mLast.needsUpdate = true; }
    if (on) { if (!this.soft) this.soft = new THREE.WebGLRenderTarget(hw, hh, { depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); const u = this.mSoft.uniforms, k = this.blur * hh * .03 / t * .55; u.tFrom.value = this.main.texture; u.uFocus.value = this.focus; u.uBlur.value = k; u.uDot.value.set(1 / hw, 1 / hh); this.pass(this.mSoft, this.soft); L.tSoft.value = this.soft.texture; L.uFocus.value = this.focus; L.uBlur.value = k * 2; }
    L.tMain.value = this.main.texture; this.pass(this.mLast, null);
  },
};
