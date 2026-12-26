import * as THREE from 'three';
import { DITH, HEAD, NOISE } from './glsl';
import { G, lin, raw } from './globals';
import { Look } from './looks';

const SKY_VS = HEAD + /*glsl*/`in vec3 position; uniform mat4 viewMatrix,projectionMatrix; out vec3 vD; void main(){vD=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position*100.,1.);gl_Position=p.xyww;}`;
/** colour of the air in a direction; shared with the water, which mirrors it */
export const AIR = /*glsl*/`uniform vec3 uFogA,uFogB,uD0,uD1,uD2,uGlow; uniform vec4 uFog;
vec3 air(vec3 d){float m=max(dot(d,uSun),0.),s=m*m;s*=s;vec3 h=mix(uFogA,uFogB,sat(s*uFog.w));float y=max(d.y,0.);vec3 c=mix(uD2,uD1,smoothstep(.0,.26,y));c=mix(c,uD0,smoothstep(.12,.85,y));c=mix(h,c,smoothstep(.0,.16,y));c=mix(c,uD1,smoothstep(.04,.62,-d.y)*.62);float g=pow(m,24.);return c+uGlow*(s*s*.10+g*.16);}`;
const SKY_FS = HEAD + AIR + NOISE + DITH + /*glsl*/`in vec3 vD; out vec4 o; uniform float uDisc,uStars;
vec3 show(vec3 c){vec3 h=clamp(.5+(1.-c)*1.6,0.,1.);return sqrt(max(mix(vec3(1.),c,h)-.3125*h*(1.-h),0.));}
void main(){vec3 d=normalize(vD);if(uThermal>.5){o=vec4(thm(.05+.09*(1.-abs(d.y))),1);return;}vec3 c=air(d);float m=dot(d,uSun);float r=acos(min(m,.999999))/(.030*uDisc);c=mix(c,vec3(1.35,1.28,1.08),1.-smoothstep(.93,1.,r));c+=uGlow*.16*(1.-smoothstep(1.,2.1,r));
 if(uStars>0.&&d.y>.12){vec2 p=d.xz/(d.y+.6)*46.;vec2 i=floor(p),f=fract(p)-.5;float k=h21(i);vec2 e=(vec2(h21(i+7.1),h21(i+3.7))-.5)*.6;float w=smoothstep(.11,.03,length(f-e))*step(.80,k)*(.55+.45*sin(uTime*(1.+k*2.)+k*40.));c+=vec3(1.,.96,.9)*w*uStars*smoothstep(.12,.55,d.y)*sat(1.-dot(c,vec3(.6)));}
 c=show(c)+(dith()-.5)*.006;o=vec4(c,1);}`;
const CL_VS = HEAD + AIR + /*glsl*/`in vec4 a0; in vec4 a1; uniform mat4 modelMatrix,viewMatrix,projectionMatrix; uniform vec3 uCl,uCs; out vec3 vC; void main(){vec3 w=(modelMatrix*vec4(a0.xyz,1.)).xyz+vec3(uCam.x,0.,uCam.z)*.9,n=mat3(modelMatrix)*a1.xyz;vec3 d=w-uCam;float L=length(d);d/=L;float k=dot(n,uSun)*.5+.5;k=mix(k,n.y*.5+.5,.45)*(.55+.45*a1.w);vec3 c=mix(uCs,uCl,smoothstep(.22,.80,k));float b=max(dot(d,uSun),0.);c+=uGlow*pow(b,6.)*.12;c=mix(c,air(d),clamp((L-500.)/3400.,.05,.86));vC=c;vec4 p=projectionMatrix*viewMatrix*vec4(w,1.);gl_Position=p;}`;
const CL_FS = HEAD + /*glsl*/`in vec3 vC; out vec4 o; void main(){vec3 c=vC;if(uThermal>.5){o=vec4(thm(.13),1);return;}vec3 h=clamp(.5+(1.-c)*1.6,0.,1.);o=vec4(sqrt(max(mix(vec3(1.),c,h)-.3125*h*(1.-h),0.)),1.);}`;

const rnd = (s: number) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
/** a sphere of 80 facets, moved a little out of shape */
function blob(): { p: number[][]; f: number[][] } {
  const t = (1 + Math.sqrt(5)) / 2, p = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(v => { const l = Math.hypot(...v); return v.map(x => x / l); }), f0 = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]], f: number[][] = [], mid = new Map<string, number>();
  const m = (a: number, b: number) => { const k = a < b ? a + '_' + b : b + '_' + a; let i = mid.get(k); if (i === undefined) { const v = p[a].map((x, j) => x + p[b][j]), l = Math.hypot(...v); i = p.push(v.map(x => x / l)) - 1; mid.set(k, i); } return i; }; for (const [a, b, c] of f0) { const x = m(a, b), y = m(b, c), z = m(c, a); f.push([a, x, z], [b, y, x], [c, z, y], [x, y, z]); } return { p, f };
}
/** flat-bottomed heaps of soft blobs drifting round the horizon, and a loose sea of them below a place that floats */
function clouds(amount: number, sea: boolean): THREE.BufferGeometry {
  const R = rnd(7), B = blob(), P: number[] = [], N: number[] = [], n = Math.round(46 * amount), n1 = sea ? 44 : 0;
  for (let i = 0; i < n + n1; i++) {
    const w = i >= n, a = w ? (i - n + R() * .7) / n1 * Math.PI * 2 * 5 : (i + R() * .8) / n * Math.PI * 2 * 3.0, far = w ? 62 + ((i - n + .5) / n1) ** 1.7 * 620 : 760 + R() * R() * 2300, cx = Math.cos(a) * far, cz = Math.sin(a) * far, y = w ? -34 - R() * 16 - far * .035 : 190 + far * .10 + R() * 170, s = w ? 9 + R() * 9 + far * .045 : 34 + R() * 46 + far * .022, m = 3 + (R() * 4 | 0), tx = -Math.sin(a), tz = Math.cos(a);
    for (let k = 0; k < m; k++) { const u = m > 1 ? k / (m - 1) * 2 - 1 : 0, r = s * (1 - Math.abs(u) * .45) * (.75 + R() * .4), ox = u * s * 1.7, oz = (R() - .5) * s * .9, bx = cx + tx * ox + Math.cos(a) * oz, bz = cz + tz * ox + Math.sin(a) * oz, by = y + r * .30, J = B.p.map(() => .88 + R() * .24), V = B.p.map((v, j) => { const q = J[j] * r; return [bx + v[0] * q * 1.15, Math.max(y - s * .06, by + v[1] * q * .86), bz + v[2] * q * 1.15]; }); for (const f of B.f) { const [p, q, t] = f.map(j => V[j]); const e = q.map((x, j) => x - p[j]), g = t.map((x, j) => x - p[j]), c = [e[1] * g[2] - e[2] * g[1], e[2] * g[0] - e[0] * g[2], e[0] * g[1] - e[1] * g[0]], l = Math.hypot(...c); if (l < 1e-3) continue; for (const j of f) { P.push(...V[j]); /* a little of the round shape keeps the light soft */ const w = [c[0] / l * .6 + B.p[j][0] * .4, c[1] / l * .6 + B.p[j][1] * .4, c[2] / l * .6 + B.p[j][2] * .4], h = Math.hypot(...w); N.push(w[0] / h, w[1] / h, w[2] / h, Math.min(1, Math.max(.2, (V[j][1] - y) / (r * .9)))); } } }
  } const g = new THREE.BufferGeometry(), np = new Float32Array(P.length / 3 * 4); for (let i = 0; i < P.length / 3; i++) { np[i * 4] = P[i * 3]; np[i * 4 + 1] = P[i * 3 + 1]; np[i * 4 + 2] = P[i * 3 + 2]; } g.setAttribute('a0', new THREE.BufferAttribute(np, 4)); g.setDrawRange(0, P.length / 3); g.setAttribute('a1', new THREE.BufferAttribute(new Int8Array(N.map(x => Math.round(x * 127))), 4, true)); return g;
}
export class Sky {
  group = new THREE.Group(); u = { uD0: { value: new THREE.Vector3() }, uD1: { value: new THREE.Vector3() }, uD2: { value: new THREE.Vector3() }, uGlow: { value: new THREE.Vector3() }, uDisc: { value: 1 }, uStars: { value: 0 }, uCl: { value: new THREE.Vector3() }, uCs: { value: new THREE.Vector3() } }; private cloud: THREE.Mesh; private dome: THREE.Mesh; private L: Look;
  constructor(look: Look) {
    this.L = look; this.dome = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), raw(SKY_VS, SKY_FS, { ...G, ...this.u }, { side: THREE.BackSide, depthWrite: false, depthFunc: THREE.LessEqualDepth })); this.dome.frustumCulled = false; this.dome.renderOrder = 900; this.cloud = new THREE.Mesh(clouds(look.cloud[2], !!look.sea), raw(CL_VS, CL_FS, { ...G, ...this.u })); this.cloud.frustumCulled = false; this.cloud.renderOrder = 800; this.group.add(this.dome, this.cloud); this.apply();
  }
  /** make this sky the light of everything that is drawn */
  apply() {
    const L = this.L, u = this.u, a = L.sun[0] * Math.PI / 180, e = L.sun[1] * Math.PI / 180; G.uSun.value.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)); G.uSunC.value.copy(lin(L.sunC, L.sunK)); G.uSky.value.copy(lin(L.sky, L.skyK)); G.uGnd.value.copy(lin(L.gnd, L.gndK)); G.uHor.value.copy(lin(L.hor, L.horK)); G.uFog.value.fromArray(L.fog); G.uFogA.value.copy(lin(L.fogA)); G.uFogB.value.copy(lin(L.fogB)); u.uD0.value.copy(lin(L.dome[0])); u.uD1.value.copy(lin(L.dome[1])); u.uD2.value.copy(lin(L.dome[2])); u.uGlow.value.copy(lin(L.glow)); u.uDisc.value = L.disc; u.uStars.value = L.stars; u.uCl.value.copy(lin(L.cloud[0], 1.02)); u.uCs.value.copy(lin(L.cloud[1])); G.uWind.value.set(.8, .6, L.wind, 0);
  }
  update() { this.cloud.rotation.y = G.uTime.value * .0011; this.cloud.updateMatrixWorld(); }
  dispose() { for (const m of [this.dome, this.cloud]) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); } }
}
