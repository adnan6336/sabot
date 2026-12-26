import * as THREE from 'three';
import { HEAD, LIGHT, NOISE, VLIGHT } from './glsl';
import { G, lin, raw } from './globals';
import { AIR, Sky } from './sky';
import type { Look } from './looks';
import type { RawMap } from '../../shared/mapdata';

/** depth of the water in metres, 0 on land, from a small picture of the ground */
const DEP = /*glsl*/`uniform sampler2D uDep; uniform vec4 uDepP; float deep(vec2 p){vec2 u=p*uDepP.x+uDepP.y;return max(abs(u.x-.5),abs(u.y-.5))>.5?uDepP.z:texture(uDep,u).r*8.-2.;}`;
const VS = HEAD + VLIGHT + DEP + /*glsl*/`in vec3 position; uniform mat4 viewMatrix,projectionMatrix; uniform vec4 uWv; out vec3 vWP; out float vZ;
void main(){vec3 w=position;float t=uTime*uWv.x,q=sat(1.-length(w.xz-uCam.xz)/420.);w.y+=(sin(w.x*.31+w.z*.17+t)*.5+sin(w.x*-.13+w.z*.37+t*1.31+w.x*w.z*.011)*.5)*uWv.y*q*sat(deep(w.xz)*.9+.1);vWP=w;haze(w,vec3(0,1,0));vec4 v=viewMatrix*vec4(w,1.);vZ=-v.z;gl_Position=projectionMatrix*v;}`;
const FS = HEAD + LIGHT + NOISE + DEP + AIR + /*glsl*/`in vec3 vWP; in float vZ; out vec4 o; uniform vec3 uW0,uW1,uW2; uniform vec4 uWv; uniform vec4 uRip[6];
void main(){if(uThermal>.5){o=heat(.12);return;}
 float far=smoothstep(60.,300.,vZ);vec3 N=normalize(cross(dFdx(vWP),dFdy(vWP)));if(N.y<0.)N=-N;N=normalize(mix(N,vec3(0,1,0),far));N=normalize(vec3(N.x*3.2,N.y,N.z*3.2));
 float d=deep(vWP.xz),t=uTime;vec3 V=normalize(uCam-vWP);float sh=sunK();
 vec3 c=mix(uW0,uW1,smoothstep(.15,2.2,d));float l=dot(N,uSun);c*=mix(.80,1.12,smoothstep(.25,.95,l+.18));c=c*(uSky*.95+uSunC*(.10+.55*sh)*(.4+.6*max(uSun.y,.3)));
 vec3 R=reflect(-V,N);R.y=abs(R.y);float f=.05+.75*pow(1.-max(dot(N,V),0.),3.2);c=mix(c,air(normalize(R+vec3(0,.04,0))),f*.85);
 float sp=max(dot(normalize(R),uSun),0.);c+=uSunC*(pow(sp,60.)*.55+smoothstep(.9965,.9990,sp)*.8)*sh;
 float n=vnoise(vWP.xz*.55+vec2(t*.10,-t*.07)),w=.16+.12*sin(t*.9+vWP.x*.21+vWP.z*.17)+.26*(n-.5);float fo=1.-smoothstep(w,w+.05,d);float l2=.62+.16*sin(t*.55+vWP.x*.12-vWP.z*.1)+.5*(n-.5);fo=max(fo,.55*(1.-smoothstep(.045,.075,abs(d-l2))));
 for(int i=0;i<6;i++){vec4 r=uRip[i];if(r.w<=0.)continue;float e=length(vWP.xz-r.xy)+.5*(n-.5),q=fract(e*.30-t*.85);fo=max(fo,sat(r.w*4.)*exp(-max(0.,e-2.)*.24)*(1.-smoothstep(.10,.16,q)));}
 c=mix(c,uW2*(uSky*.9+uSunC*(.25+.65*sh)),fo*.92*(1.-far*.4));float a=mix(.70,.97,smoothstep(.0,1.7,d));a=max(a,fo);a=max(a,f);a=mix(a,1.,far);o=vec4(show(c*vFog.a+vFog.rgb),a);}`;

export class Water {
  mesh: THREE.Mesh; mat: THREE.RawShaderMaterial; /* place, age, strength */ rip = Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 0, 0)); private tex: THREE.DataTexture;
  constructor(m: RawMap, H: Float32Array, look: Look, sky: Sky) {
    const N = m.hN, S = m.size, y = m.water, q = m.env.quay as number | undefined, n = 512, R = 384, img = new Uint8Array(n * n), at = (x: number, z: number) => { const u = Math.min(N - 1.001, Math.max(0, (x + S / 2) * (N - 1) / S)), v = Math.min(N - 1.001, Math.max(0, (z + S / 2) * (N - 1) / S)), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * N + i; return (H[k] * (1 - a) + H[k + 1] * a) * (1 - b) + (H[k + N] * (1 - a) + H[k + N + 1] * a) * b; };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) img[j * n + i] = Math.min(255, Math.max(0, Math.round((y - at((i + .5) / n * 2 * R - R, (j + .5) / n * 2 * R - R) + 2) / 8 * 255))); const t = this.tex = new THREE.DataTexture(img, n, n, THREE.RedFormat, THREE.UnsignedByteType); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
    // facets of a few metres where the player can come near, wide ones out to the horizon
    const P: number[] = [], C = 4.5, jit = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return (s - Math.floor(s) - .5) * .62; }, K = Math.ceil(R / C), pt = (i: number, j: number): [number, number] => [Math.abs(i) >= K ? Math.sign(i) * R : (i + jit(i, j)) * C, Math.abs(j) >= K ? Math.sign(j) * R : (j + jit(j + 57, i)) * C], wet = (x: number, z: number) => at(x, z) < y + .35, put = (...v: [number, number][]) => { for (const [a, b] of v) P.push(a, y, b); };
    for (let j = -K; j < K; j++) for (let i = -K; i < K; i++) { const a = pt(i, j), b = pt(i + 1, j), c = pt(i, j + 1), d = pt(i + 1, j + 1); if (q !== undefined && Math.max(a[0], b[0], c[0], d[0]) < q - 1) continue; if (![a, b, c, d, [(a[0] + d[0]) / 2, (a[1] + d[1]) / 2] as [number, number]].some(e => wet(e[0], e[1]))) continue; if ((i + j) & 1) { put(a, c, b); put(b, c, d); } else { put(a, c, d); put(a, d, b); } }
    const ring = (x0: number, x1: number, z0: number, z1: number, s: number) => { const nx = Math.ceil((x1 - x0) / s), nz = Math.ceil((z1 - z0) / s); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = x0 + (x1 - x0) * i / nx, b = x0 + (x1 - x0) * (i + 1) / nx, c = z0 + (z1 - z0) * j / nz, d = z0 + (z1 - z0) * (j + 1) / nz; if (s < 100 && ![[a, c], [b, c], [a, d], [b, d], [(a + b) / 2, (c + d) / 2]].some(e => wet(e[0], e[1]))) continue; put([a, c], [a, d], [b, d]); put([a, c], [b, d], [b, c]); } };
    if (q !== undefined) { ring(R, 900, -R, R, 64); ring(900, 3200, -R, R, 384); ring(q, 900, R, 900, 64); ring(q, 900, -900, -R, 64); ring(q, 3200, 900, 3200, 460); ring(q, 3200, -3200, -900, 460); ring(900, 3200, R, 900, 258); ring(900, 3200, -900, -R, 258); } else { ring(-512, 512, R, 512, 21); ring(-512, 512, -512, -R, 21); ring(-512, -R, -R, R, 21); ring(R, 512, -R, R, 21); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); this.mat = raw(VS, FS, { ...G, ...sky.u, uDep: { value: t }, uDepP: { value: new THREE.Vector4(1 / (2 * R), .5, q !== undefined ? 5 : 1, 0) }, uW0: { value: lin(look.water[0]) }, uW1: { value: lin(look.water[1]) }, uW2: { value: lin(look.water[2]) }, uWv: { value: q !== undefined ? new THREE.Vector4(1.1, .42, 0, 0) : new THREE.Vector4(1.5, .13, 0, 0) }, uRip: { value: this.rip } }, { transparent: true, depthWrite: false }); this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 1000;
  }
  dispose() { this.mesh.geometry.dispose(); this.mat.dispose(); this.tex.dispose(); }
}
