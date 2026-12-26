import * as THREE from 'three';
import { G, L_MAIN, L_STATIC, raw } from './globals';
import { DITH, HEAD, LIGHT, NOISE, VLIGHT } from './glsl';
import type { Ground } from './lowfile';

export const GROUND_VS = HEAD + VLIGHT + /*glsl*/`in vec3 a0; in vec4 a1; in vec4 a2; uniform mat4 viewMatrix,projectionMatrix; uniform vec4 uAOP; out vec4 vC; out vec3 vN,vWP; out vec2 vG; out float vK,vZ;
void main(){vec3 w=a0*vec3(.1,.03125,.1);vN=a1.xyz;vC=a2;vC.rgb*=vC.rgb;vK=a1.w*127.;vWP=w;vG=w.xz*uAOP.x+uAOP.y;haze(w,vN);vec4 v=viewMatrix*vec4(w,1.);vZ=-v.z;gl_Position=projectionMatrix*v;}`;
const FS = HEAD + LIGHT + NOISE + DITH + /*glsl*/`in vec4 vC; in vec3 vN,vWP; in vec2 vG; in float vK,vZ; out vec4 o; uniform sampler2D uAOT; uniform vec4 uCutG;
void main(){
#ifdef CUT
 if(vWP.y>uCutG.y&&vZ<uCutG.x+1.&&dith()<uCutG.z*(1.-smoothstep(uCutG.x,uCutG.x+1.,vZ)))discard;
#endif
 vec3 N=normalize(vN);float g=texture(uAOT,clamp(vG,0.,1.)).r,ao=vC.a*(.5+.5*vC.a)*g;if(uThermal>.5){o=heat(.20+.10*sat(dot(N,uSun))*ao+.05*vC.g);return;}
 vec3 al=vC.rgb;float sh=sunK();vec3 c=lit(al,N,ao,sh);
 if(vK>5.5&&vK<6.5){vec3 V=normalize(uCam-vWP),R=reflect(-V,N);float f=.10+.75*pow(1.-max(V.y,0.),4.);c=mix(c,mix(uFogA_,uSkyT,sat(R.y*1.4))*.92,f*ao)+uSunC*pow(max(dot(R,uSun),0.),90.)*.9*sh;}
 o=outc(c);}`;
const SFS = HEAD + 'out vec4 o; void main(){o=vec4(1.);}';
const SVS = 'precision highp float; in vec3 a0; uniform mat4 viewMatrix,projectionMatrix; void main(){gl_Position=projectionMatrix*viewMatrix*vec4(a0*vec3(.1,.03125,.1),1.);}';
/** the ground from the battlefield to the horizon */
export class Terrain {
  group = new THREE.Group(); private sets = [new THREE.Group(), new THREE.Group()]; pass(k: number) { this.sets[0].visible = k === 0; this.sets[1].visible = k === 2; } private tiles: THREE.Mesh[] = []; private mats: THREE.Material[]; private cut: THREE.Material; private main: THREE.Material; private geos: THREE.BufferGeometry[] = [];
  constructor(public g: Ground, skyTop: THREE.Vector3) {
    const a0 = new THREE.BufferAttribute(g.pos, 3), a1 = new THREE.BufferAttribute(g.nor, 4, true), a2 = new THREE.BufferAttribute(g.col, 4, true), u = { ...G, uSkyT: { value: skyTop }, uFogA_: G.uFogA }, fs = FS.replace('uniform sampler2D uAOT;', 'uniform sampler2D uAOT; uniform vec3 uSkyT,uFogA_;'), geo = (f: number, n: number, s: THREE.Sphere) => { const q = new THREE.BufferGeometry(); q.setAttribute('a0', a0); q.setAttribute('a1', a1); q.setAttribute('a2', a2); q.setDrawRange(f * 3, n * 3); q.boundingSphere = s; this.geos.push(q); return q; };
    this.main = raw(GROUND_VS, fs, u); this.cut = raw(GROUND_VS, fs, u, { defines: { CUT: 1 } }); const s = raw(SVS, SFS, {}, { side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 4 }); this.mats = [this.main, this.cut, s];
    for (const t of g.tiles) { const m = new THREE.Mesh(geo(t[0], t[1], new THREE.Sphere(new THREE.Vector3(t[2], t[3], t[4]), t[5])), this.main); m.layers.set(L_MAIN); m.renderOrder = 40; this.tiles.push(m); this.sets[0].add(m); } const all = new THREE.Mesh(geo(0, g.nt, new THREE.Sphere(new THREE.Vector3(), 1e5)), s); all.layers.set(L_STATIC); all.frustumCulled = false; this.sets[1].add(all); this.group.add(...this.sets); for (const s of this.sets) for (const x of s.children) x.matrixAutoUpdate = false;
  }
  setCut(on: boolean) { for (const m of this.tiles) m.material = on ? this.cut : this.main; }
  dispose() { this.geos.forEach(g => g.dispose()); this.mats.forEach(m => m.dispose()); }
}
