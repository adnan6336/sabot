import * as THREE from 'three';
/** uniforms shared by reference between every material */
export const G = {
  uCam: { value: new THREE.Vector3() }, uTime: { value: 0 }, uThermal: { value: 0 },
  /* light: direction to the sun, its colour, light from above, from below, and warm light thrown back from the side away from the sun */
  uSun: { value: new THREE.Vector3(.45, .7, .5).normalize() }, uSunC: { value: new THREE.Vector3(1, .95, .85) }, uSky: { value: new THREE.Vector3(.4, .5, .7) }, uGnd: { value: new THREE.Vector3(.3, .28, .25) }, uHor: { value: new THREE.Vector3(.1, .08, .06) },
  /* haze: thickness per metre, start, thinning per metre of height, strength of the glow around the sun; its colour away from and toward the sun */
  uFog: { value: new THREE.Vector4(.0008, 30, .004, 1) }, uFogA: { value: new THREE.Vector3(.7, .8, .9) }, uFogB: { value: new THREE.Vector3(1, .9, .7) },
  /* shadows: one picture of everything that stands still, one small one of what moves; both share the matrix */
  uShM: { value: new THREE.Matrix4() }, uShO: { value: new THREE.Vector4(1, 1, 0, 0) }, uShS: { value: null as THREE.Texture | null }, uShD: { value: null as THREE.Texture | null }, uShP: { value: new THREE.Vector4(1 / 2048, 1 / 1024, .15, 1) },
  /* soft dark ground around everything that stands on it, seen from above */
  uAOT: { value: null as THREE.Texture | null }, uAOP: { value: new THREE.Vector4(1 / 1024, .5, 0, 0) },
  /* how loud the crowd in the stadium is */ uCheer: { value: .12 },
  uWind: { value: new THREE.Vector4(.8, .6, .6, 0) }, /* the line from the camera to the followed vehicle: leaves give way there */ uSee: { value: new THREE.Vector4(0, 0, 0, 0) },
  /* x: depth, y: how much of everything nearer than that is dissolved (camera arm inside a building) */ uCut: { value: new THREE.Vector4(0, 0, 0, 0) }, uCutG: { value: new THREE.Vector4(0, 0, 0, 0) },
};
export type U = Record<string, THREE.IUniform>;
export const white = (() => { const t = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); t.needsUpdate = true; return t; })();
G.uAOT.value = white;
/** where moving shadows are drawn right now */
export const FOCUS = { x: 0, z: 0, r: 50 };
/** layers: picture, shadows of what moves, shadows of what stands still */
export const L_MAIN = 0, L_SHADOW = 1, L_STATIC = 2;
/** level switches that change the shaders */
export const SW = { /* one shadow lookup instead of four */ hard: false };
export function raw(vs: string, fs: string, uniforms: U, o: Partial<THREE.ShaderMaterialParameters> = {}): THREE.RawShaderMaterial {
  return new THREE.RawShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms, glslVersion: THREE.GLSL3, ...o, defines: { ...(o.defines ?? {}), ...(SW.hard ? { HARD: 1 } : {}) } });
}
/** '#rrggbb' as light: the shaders work with squared values and take the root at the end */
export const lin = (h: string, k = 1): THREE.Vector3 => { const n = parseInt(h.replace('#', ''), 16), f = (v: number) => (v / 255) ** 2 * k; return new THREE.Vector3(f(n >> 16), f(n >> 8 & 255), f(n & 255)); };
