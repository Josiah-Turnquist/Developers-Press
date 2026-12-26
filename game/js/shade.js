'use strict';
/* How surfaces are colored: haze in the distance, snow settling on things,
   plants moving in the wind, and the way a dog sees color.
   U holds the settings every surface shares, so the whole valley can change at once. */

const U = {
  uTime: { value: 0 },
  uSunDir: { value: new V3(0, 1, 0) },
  uSunGlow: { value: new THREE.Color(0, 0, 0) },
  uMist: { value: 0 }, uMistTop: { value: 6 },
  uDogEyes: { value: 0 },
  uSnow: { value: 0 }, uWet: { value: 0 },                                // snow on the ground, and how wet the rain has made it
  uWind: { value: .5 },
  uGrassA: { value: linear(0x7fa04a) }, uGrassB: { value: linear(0x5f8a3c) }, uDirt: { value: linear(0x8a6b4a) },
  uForest: { value: linear(0x5a5232) }, uRock: { value: linear(0x7d776e) }, uSnowTint: { value: linear(0xeaf1fa) }, uRoom: { value: new THREE.Vector3(1e6, 0, 0) }, uRoomSize: { value: new THREE.Vector4(1, 1, 1, 0) }, uRoomDoor: { value: new THREE.Vector4(0, 0, .4, 0) }, uRoomWin: { value: new THREE.Vector4(0, 0, 0, 0) },
  uLeaf: { value: linear(0x8fae45) }, uBush: { value: linear(0x7d8f74) }, uFlowers: { value: 1 }, uGrassTall: { value: 1 }, uTrim: { value: new V3(0, 0, .8) },
  uLeafy: { value: 0 }, uFallen: { value: 0 }, uPineA: { value: linear(0x222c26) }, uPineB: { value: linear(0x5c6952) }, uStraw: { value: new V3() },          // are there leaves on the trees, how many lie on the road, the two greens of a pine, and how dry the grass is (x)
  uIce: { value: 0 }, uWaterDeep: { value: linear(0x1f4a4f) }, uWaterSky: { value: shown(0xa9c7d6) },
  uHeights: { value: null }, uMask: { value: null },
  uPush: { value: [new V3(0, -99, 0), new V3(0, -99, 0), new V3(0, -99, 0)] },
  uRings: { value: Array.from({ length: 12 }, () => new THREE.Vector4(0, 0, 0, 0)) }, uRinged: { value: 0 },        // rings on the water: x, z, how wide, how strong. uRinged: are there any
  uBright: { value: 1 }, uHaze: { value: shown(0xd7e3e0) },               // how open the camera is, and the color of far away things
};

const GLSL_NOISE = `
float hash1(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float softNoise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash1(i),hash1(i+vec2(1,0)),f.x),mix(hash1(i+vec2(0,1)),hash1(i+vec2(1,1)),f.x),f.y); }
`;
/* Lay a repeating tile on a surface from three sides. Tilts the normal n, and gives back height and tone. p: the place, already scaled. */
const GLSL_SIDES = `
vec2 layTile(sampler2D tile, vec3 p, inout vec3 n, float steep){
  vec3 w = pow(abs(n), vec3(5.)); w /= w.x+w.y+w.z;
  vec4 a = texture2D(tile, p.zy), b = texture2D(tile, p.xz), c = texture2D(tile, p.xy);
  vec3 g = vec3(0., a.y-.5, a.x-.5)*w.x + vec3(b.x-.5, 0., b.y-.5)*w.y + vec3(c.x-.5, c.y-.5, 0.)*w.z; g *= 2.;
  n = normalize(n - steep*(g - n*dot(g, n)));
  return a.ba*w.x + b.ba*w.y + c.ba*w.z;
}`;
/* Tilt the normal n by a slope read from a picture. at: the picture coordinates, slope: how steep in both directions. */
const GLSL_PRESS = `
#define pressed(n, at, slope, k) pressedBy(-vViewPosition, n, at, slope, k)
vec3 pressedBy(vec3 p, vec3 n, vec2 at, vec2 slope, float k){ vec3 dx = dFdx(p), dy = dFdy(p); vec2 ux = dFdx(at), uy = dFdy(at); vec3 a = cross(dy, n), b = cross(n, dx), T = a*ux.x + b*uy.x, B = a*ux.y + b*uy.y; float s = inversesqrt(max(dot(T,T), dot(B,B)) + 1e-14); return normalize(n - k*(T*slope.x + B*slope.y)*s); }
`;
/* Dogs see blues and yellows. Reds and greens blend together. */
const GLSL_DOG = `
vec3 dogSight(vec3 c){
  float l = dot(c, vec3(.32,.52,.16));
  float rg = c.r*.42 + c.g*.58;
  vec3 d = vec3(rg*1.03, rg*.97, mix(l, c.b, .9));
  return mix(mix(vec3(l), d, .86), c, .24)*1.04;
}`;

/* From light to a color on the screen. Bright things roll off gently, so lit snow stays white
   without turning into a flat patch, and strong colors keep their color. */
const GLSL_FILM = `
uniform float uBright;
vec3 onFilm(vec3 c){
  c *= uBright; float x = min(c.r, min(c.g, c.b)), o = x < .08 ? x - 6.25*x*x : .04; c -= o;
  float p = max(c.r, max(c.g, c.b));
  if (p > .66) { float d = .34, q = 1. - d*d/(p + d - .66); c *= q/p; float g = 1. - 1./(.12*(p-q)+1.); c = mix(c, vec3(q), g); }
  return c;
}
vec3 onScreen(vec3 c){ c = max(c, 0.); return mix(c*12.92, pow(c, vec3(.41666))*1.055 - .055, step(.0031308, c)); }`;
THREE.ShaderChunk.tonemapping_fragment = `
#ifdef IN_VALLEY
  gl_FragColor.rgb = onFilm(gl_FragColor.rgb);
#endif`;
THREE.ShaderChunk.colorspace_fragment = `
#ifdef IN_VALLEY
  gl_FragColor.rgb = onScreen(gl_FragColor.rgb);
#endif`;

/* The sun has two shadow maps: a wide one for the valley, and a small sharp one around the two of them. */
THREE.ShaderChunk.shadowmap_pars_fragment = THREE.ShaderChunk.shadowmap_pars_fragment.replace(/#endif\s*$/, `
  #if NUM_DIR_LIGHT_SHADOWS > 0
  float wideShade(){ DirectionalLightShadow d = directionalLightShadows[0]; return getShadow(directionalShadowMap[0], d.shadowMapSize, d.shadowIntensity, d.shadowBias, d.shadowRadius, vDirectionalShadowCoord[0]); }
  float sunShade(){
    #if NUM_DIR_LIGHT_SHADOWS > 1
      vec3 q = vDirectionalShadowCoord[1].xyz; vec2 e = abs(q.xy-.5); float m = max(e.x, e.y);
      if (m < .49 && q.z < 1.) {
        DirectionalLightShadow d = directionalLightShadows[1]; float a = getShadow(directionalShadowMap[1], d.shadowMapSize, d.shadowIntensity, d.shadowBias, d.shadowRadius, vDirectionalShadowCoord[1]);
        return m > .40 ? mix(a, wideShade(), smoothstep(.40, .49, m)) : a;
      }
    #endif
    return wideShade();
  }
  #endif
#endif`);
// lamps and fires: soft up close instead of burning everything white
THREE.ShaderChunk.lights_pars_begin = THREE.ShaderChunk.lights_pars_begin.replace('1.0 / max( pow( lightDistance, decayExponent ), 0.01 )', '1.0 / ( pow( lightDistance, decayExponent ) + 2.2 )');
THREE.ShaderChunk.lights_fragment_begin = THREE.ShaderChunk.lights_fragment_begin.replace(/#if \( NUM_DIR_LIGHTS > 0 \) && defined\( RE_Direct \)[\s\S]*?#pragma unroll_loop_end\s*#endif/, `
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight = directionalLights[ 0 ];
	getDirectionalLightInfo( directionalLight, directLight );
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	if ( receiveShadow ) directLight.color *= sunShade();
	#endif
	RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`);

THREE.ShaderChunk.fog_pars_vertex = `
#ifdef USE_FOG
  varying vec3 vFromCam;
#endif`;
THREE.ShaderChunk.fog_vertex = `
#ifdef USE_FOG
  vFromCam = transpose(mat3(viewMatrix)) * mvPosition.xyz;
#endif`;
THREE.ShaderChunk.fog_pars_fragment = `
#ifdef USE_FOG
  uniform vec3 uHaze; uniform float fogDensity;
  uniform vec3 uSunDir, uSunGlow; uniform float uMist, uMistTop, uDogEyes;
  varying vec3 vFromCam;
  ${GLSL_DOG}
#endif`;
THREE.ShaderChunk.fog_fragment = `
#ifdef USE_FOG
  {
    float fd = length(vFromCam); vec3 fv = vFromCam / max(fd, 1e-4);
    float haze = 1. - exp(-fogDensity*fogDensity*fd*fd);
    float wy = cameraPosition.y + vFromCam.y;
    float low = uMist * smoothstep(uMistTop, uMistTop-9., wy) * (1. - exp(-fd*.018));
    haze = clamp(haze + low*(1.-haze), 0., 1.);
    vec3 hc = uHaze + uSunGlow * pow(max(dot(fv, uSunDir), 0.), 5.);
    gl_FragColor.rgb = mix(gl_FragColor.rgb, hc, haze);
    if (uDogEyes > 0.) gl_FragColor.rgb = mix(gl_FragColor.rgb, dogSight(gl_FragColor.rgb), uDogEyes);
  }
#endif`;

/* Snow settles on anything that faces up. */
const GLSL_SNOW = `
  {
    vec3 upN = normalize((vec4(normal,0.)*viewMatrix).xyz);
    float lie = smoothstep(.62-.34*uSnow, .86-.34*uSnow, upN.y + (softNoise(vGround.xz*1.7)-.5)*.34);
    diffuseColor.rgb = mix(diffuseColor.rgb, uSnowTint, lie * smoothstep(0.,.35,uSnow) * SNOW_AMOUNT);
  }`;

/* Under a roof there is no sky light, only what comes in at the door and the windows. This is worked out for the room closest to the camera (see peekInside).
   uRoomSize: half as wide, how high, half as deep, how fast the roof slopes. uRoomDoor: where the door is, and how light the room is without it. uRoomWin: two windows. */
const GLSL_ROOM = `
  {
    vec3 rp = vGround - uRoom; if (abs(rp.x) < uRoomSize.x && abs(rp.z) < uRoomSize.z && rp.y > -.2 && rp.y < uRoomSize.y-abs(rp.z)*uRoomSize.w) {
      vec2 dr = rp.xz-uRoomDoor.xy, w1 = rp.xz-uRoomWin.xy, w2 = rp.xz-uRoomWin.zw; float base = uRoomDoor.z;
      float door = exp(-dot(dr,dr)*.42); reflectedLight.indirectDiffuse *= mix(vec3(1.34,.98,.66), vec3(1.), max(door*.8, (base-.4)*2.4))*(base + (.95-base)*door + .16*exp(-dot(w1,w1)*.7) + .16*exp(-dot(w2,w2)*.7)); }
  }
`;

/* Take one of the 3D library's normal materials and add the valley's own rules to it.
   o.key must be different for every different recipe. */
function paint(mat, o) {
  mat.onBeforeCompile = sh => {
    for (const k in U) sh.uniforms[k] = U[k];
    if (o.uniforms) Object.assign(sh.uniforms, o.uniforms);
    let v = sh.vertexShader, f = sh.fragmentShader;
    const after = (src, tag, add) => src.replace(`#include <${tag}>`, `#include <${tag}>\n${add}`);
    v = after(v, 'common', `uniform float uTime, uWind; varying vec3 vGround;\n${GLSL_NOISE}\n${o.vHead || ''}`);
    f = '#define IN_VALLEY\n' + after(f, 'common', `uniform float uTime, uSnow, uWet; uniform vec3 uSnowTint, uRoom; uniform vec4 uRoomSize, uRoomDoor, uRoomWin; varying vec3 vGround;\n${GLSL_NOISE}\n${GLSL_FILM}\n${o.fHead || ''}`);
    if (o.vNormal) v = after(v, 'beginnormal_vertex', o.vNormal);
    if (o.vPlace) v = after(v, 'begin_vertex', o.vPlace);
    if (o.vColor) v = after(v, 'color_vertex', o.vColor);
    if (o.vSkinned) v = after(v, 'skinning_vertex', o.vSkinned);
    v = after(v, 'project_vertex', `{ vec4 wg = vec4(transformed,1.);
      #ifdef USE_INSTANCING
        wg = instanceMatrix * wg;
      #endif
      vGround = (modelMatrix * wg).xyz; }`);
    if (o.fColor) f = after(f, 'color_fragment', o.fColor);
    f = after(f, 'normal_fragment_maps', (o.fNormal || '') + (o.snow ? GLSL_SNOW.replace('SNOW_AMOUNT', o.snow.toFixed(2)) : ''));
    f = after(f, 'aomap_fragment', GLSL_ROOM + (o.fLight || ''));
    if (o.nearFade) f = f.replace('#include <clipping_planes_fragment>', `
      { float nd = length(vViewPosition); if (nd < 2.2 && nd < .5 + 1.7*fract(52.98*fract(dot(floor(gl_FragCoord.xy), vec2(.0671,.00584))))) discard; }`);
    sh.vertexShader = v; sh.fragmentShader = f;
  };
  mat.customProgramCacheKey = () => o.key;
  return mat;
}
