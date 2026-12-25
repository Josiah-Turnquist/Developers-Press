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
  uSnow: { value: 0 },
  uWind: { value: .5 },
  uGrassA: { value: linear(0x7fa04a) }, uGrassB: { value: linear(0x5f8a3c) }, uDirt: { value: linear(0x8a6b4a) },
  uForest: { value: linear(0x5a5232) }, uRock: { value: linear(0x7d776e) }, uSnowTint: { value: linear(0xeaf1fa) },
  uLeaf: { value: linear(0x8fae45) }, uBush: { value: linear(0x7d8f74) }, uFlowers: { value: 1 }, uGrassTall: { value: 1 }, uTrim: { value: new V3(0, 0, .8) },
  uIce: { value: 0 }, uWaterDeep: { value: linear(0x1f4a4f) }, uWaterSky: { value: shown(0xa9c7d6) },
  uHeights: { value: null }, uMask: { value: null },
  uPush: { value: [new V3(0, -99, 0), new V3(0, -99, 0), new V3(0, -99, 0)] },
};

const GLSL_NOISE = `
float hash1(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float softNoise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash1(i),hash1(i+vec2(1,0)),f.x),mix(hash1(i+vec2(0,1)),hash1(i+vec2(1,1)),f.x),f.y); }
`;
/* Dogs see blues and yellows. Reds and greens blend together. */
const GLSL_DOG = `
vec3 dogSight(vec3 c){
  float l = dot(c, vec3(.32,.52,.16));
  float rg = c.r*.42 + c.g*.58;
  vec3 d = vec3(rg*1.03, rg*.97, mix(l, c.b, .9));
  return mix(mix(vec3(l), d, .86), c, .24)*1.04;
}`;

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
  uniform vec3 fogColor; uniform float fogDensity;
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
    vec3 hc = fogColor + uSunGlow * pow(max(dot(fv, uSunDir), 0.), 5.);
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

/* Take one of the 3D library's normal materials and add the valley's own rules to it.
   o.key must be different for every different recipe. */
function paint(mat, o) {
  mat.onBeforeCompile = sh => {
    for (const k in U) sh.uniforms[k] = U[k];
    if (o.uniforms) Object.assign(sh.uniforms, o.uniforms);
    let v = sh.vertexShader, f = sh.fragmentShader;
    const after = (src, tag, add) => src.replace(`#include <${tag}>`, `#include <${tag}>\n${add}`);
    v = after(v, 'common', `uniform float uTime, uWind; varying vec3 vGround;\n${GLSL_NOISE}\n${o.vHead || ''}`);
    f = after(f, 'common', `uniform float uTime, uSnow; uniform vec3 uSnowTint; varying vec3 vGround;\n${GLSL_NOISE}\n${o.fHead || ''}`);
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
    if (o.fLight) f = after(f, 'aomap_fragment', o.fLight);
    if (o.nearFade) f = f.replace('#include <clipping_planes_fragment>', `
      { float nd = length(vViewPosition); if (nd < 2.2 && nd < .5 + 1.7*fract(52.98*fract(dot(floor(gl_FragCoord.xy), vec2(.0671,.00584))))) discard; }`);
    sh.vertexShader = v; sh.fragmentShader = f;
  };
  mat.customProgramCacheKey = () => o.key;
  return mat;
}

/* The everyday material: flat facets, colors stored on the shape itself. */
const MATS = {};
function plainMat(o = {}) {
  const key = 'plain' + JSON.stringify(o);
  if (MATS[key]) return MATS[key];
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: !o.round, side: o.twoSided ? THREE.DoubleSide : THREE.FrontSide });
  if (o.glow) m.emissive = linear(o.glow);
  return MATS[key] = paint(m, { key, snow: o.snow, nearFade: o.nearFade });
}
