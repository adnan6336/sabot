import * as THREE from 'three';
import { HEAD, LIGHT, VLIGHT } from './glsl';
import { G, raw } from './globals';
import { GM } from './lowfile';
import type { World } from '../../shared/world';

const VS = HEAD + VLIGHT + /*glsl*/`in vec4 position; in vec3 aCol; in vec4 iA,iB; uniform mat4 viewMatrix,projectionMatrix; uniform vec4 uWind,uPush[4]; uniform vec2 uR; out vec3 vC,vN;
void main(){float d=distance(iA.xyz,uCam),s=iA.w*(1.-smoothstep(uR.x,uR.y,d));float a=iB.w*6.2832,c=cos(a),q=sin(a);vec3 p=vec3(position.x*c+position.z*q,position.y,position.z*c-position.x*q)*s;float h=position.w;
 float ph=iA.x*.35+iA.z*.27;p.xz+=(uWind.xy*(.10+.13*sin(uTime*1.7+ph))+vec2(sin(uTime*3.1+ph*3.),cos(uTime*2.7+ph*2.))*.03)*uWind.z*h*h*s;vec3 w=iA.xyz+p;
 for(int i=0;i<4;i++){vec4 u=uPush[i];if(u.w<=0.)continue;vec2 e=iA.xz-u.xz;float L=length(e),k=1.-smoothstep(u.w*.55,u.w,L);w.xz+=e/(L+.01)*k*h*.45;w.y-=k*p.y*.8;}
 vC=aCol.r<.004?iB.rgb*mix(vec3(.92),vec3(1.16,1.18,1.02),h):aCol*aCol;vN=normalize(vec3(p.x*.25,1.,p.z*.25));haze(w,vec3(0,1,0));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);if(s<.02)gl_Position=vec4(2.,2.,2.,1.);}`;
const FS = HEAD + LIGHT + /*glsl*/`in vec3 vC,vN; out vec4 o; void main(){if(uThermal>.5){o=heat(.24);return;}o=outc(lit(vC,normalize(vN),1.,sunK()));}`;
const h2 = (a: number, b: number, k: number) => { let h = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(k, 2246822519 | 0); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 8) / 16777216; };
type Kind = { p: number[]; c: number[] };
const blade = (o: Kind, x: number, z: number, a: number, w: number, h: number, l: number, col = [0, 0, 0]) => { const c = Math.cos(a), s = Math.sin(a); o.p.push(x - c * w, 0, z + s * w, 0, x + c * w, 0, z - s * w, 0, x + s * l, h, z + c * l, 1); o.c.push(...col, ...col, ...col); };
const RGB = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
function tuft(): Kind { const o: Kind = { p: [], c: [] }; for (let i = 0; i < 5; i++) { const a = i * 1.257 + .3; blade(o, Math.sin(a) * .07, Math.cos(a) * .07, a, .045, .30 + .14 * ((i * 7) % 3) / 2, .12 + .05 * (i % 2)); } return o; }
function wheat(): Kind { const o: Kind = { p: [], c: [] }; for (let i = 0; i < 6; i++) { const a = i * 1.047 + .2, x = Math.sin(a) * .16, z = Math.cos(a) * .16; blade(o, x, z, a, .035, .62 + .12 * (i % 3), .10); } return o; }
function flower(petal: string, eye: string): Kind { const o: Kind = { p: [], c: [] }; for (let f = 0; f < 3; f++) { const a0 = f * 2.1 + .4, x = Math.sin(a0) * .17, z = Math.cos(a0) * .17, h = .26 + .07 * f, P = RGB(petal), E = RGB(eye); blade(o, x, z, a0, .022, h, 0); for (let i = 0; i < 5; i++) { const a = i * 1.2566 + f, b = a + .52, c = a - .52, r = .085; o.p.push(x, h, z, 1, x + Math.sin(c) * r, h + .018, z + Math.cos(c) * r, 1, x + Math.sin(b) * r, h + .018, z + Math.cos(b) * r, 1); o.c.push(...P, ...P, ...P); } for (let i = 0; i < 3; i++) { const a = i * 2.0944; o.p.push(x + Math.sin(a) * .03, h + .024, z + Math.cos(a) * .03, 1); o.c.push(...E); } } return o; }
function stones(): Kind { const o: Kind = { p: [], c: [] }, C = [RGB('#d9a07a'), RGB('#c98c68'), RGB('#e8b893')]; for (let f = 0; f < 3; f++) { const x = Math.sin(f * 2.2) * .22, z = Math.cos(f * 2.2) * .22, r = .10 - .02 * f, t = [x + r * .2, r * .9, z]; for (let i = 0; i < 4; i++) { const a = i * 1.571 + f, b = a + 1.571; o.p.push(x + Math.sin(a) * r, 0, z + Math.cos(a) * r, 0, x + Math.sin(b) * r, 0, z + Math.cos(b) * r, 0, t[0], t[1], t[2], 0); o.c.push(...C[i % 3], ...C[i % 3], ...C[i % 3]); } } return o; }

interface Layer { mesh: THREE.Mesh; geo: THREE.InstancedBufferGeometry; a: Float32Array; ib: THREE.InstancedInterleavedBuffer; cap: number; n: number }
/** small things growing around the camera, coloured by the ground they stand on */
export class Grass {
  mesh = new THREE.Group(); /* vehicles press it down: x, -, z, radius */ push = Array.from({ length: 4 }, () => new THREE.Vector4(0, 0, 0, 0)); private L: Layer[] = []; private mat: THREE.RawShaderMaterial; private at = [1e9, 1e9]; private R: number; private uR = { value: new THREE.Vector2() };
  constructor(private w: World, private map: Uint8Array, private kind: string, private dens: number) {
    this.R = 34 + 16 * Math.min(1.6, dens); this.uR.value.set(this.R * .55, this.R * .96); this.mat = raw(VS, FS, { ...G, uPush: { value: this.push }, uR: this.uR }, { side: THREE.DoubleSide }); const add = (k: Kind, cap: number) => { const geo = new THREE.InstancedBufferGeometry(), a = new Float32Array(cap * 8), ib = new THREE.InstancedInterleavedBuffer(a, 8, 1); ib.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('position', new THREE.Float32BufferAttribute(k.p, 4)); geo.setAttribute('aCol', new THREE.Float32BufferAttribute(k.c, 3)); geo.setAttribute('iA', new THREE.InterleavedBufferAttribute(ib, 4, 0)); geo.setAttribute('iB', new THREE.InterleavedBufferAttribute(ib, 4, 4)); geo.instanceCount = 0; geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5); const mesh = new THREE.Mesh(geo, this.mat); mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.renderOrder = 45; this.mesh.add(mesh); this.L.push({ mesh, geo, a, ib, cap, n: 0 }); };
    const c = Math.round(3400 * dens); if (kind === 'green') { add(tuft(), c); add(wheat(), c); add(flower('#ffffff', '#ffd24a'), c >> 2); add(flower('#ff9fbe', '#fff2c0'), c >> 2); add(flower('#ffd84f', '#e98a3e'), c >> 2); add(flower('#b9a2ff', '#fff2c0'), c >> 2); } else { add(tuft(), c); add(stones(), c >> 1); }
  }
  /** what grows on this spot: layer and size, or nothing */
  private grow(k: number, r: number, x: number, z: number, i: number, j: number): [number, number] | null {
    if (this.kind === 'green') { if (k === 2) return null; if (k !== 0) return null; const f = .5 + .5 * Math.sin(x * .061 + 2 * Math.sin(z * .037)) * Math.sin(z * .053 + 1.7 * Math.sin(x * .029)); if (r < .16 * f * f + .015) return [2 + Math.floor((Math.sin(x * .021 + z * .017) * .5 + .5) * 3.2 + h2(i, j, 9) * .9) % 4, .9 + .5 * h2(i, j, 5)]; return r < .60 ? [0, .75 + .75 * h2(i, j, 5)] : null; }
    if (this.kind === 'dry') { if (k === 0) return r < .10 ? [0, .8 + .8 * h2(i, j, 5)] : r < .17 ? [1, .6 + 1.2 * h2(i, j, 5)] : null; return null; } return null;
  }
  /** what grows in one block of 6 x 6 m, for every layer */
  private blocks = new Map<number, { x: number; z: number; a: Float32Array; at: Int32Array }>(); private tmp = new Float32Array(4096 * 8); private lay = new Uint8Array(4096);
  private block(bx: number, bz: number) {
    const key = (bx + 2000) * 4000 + bz + 2000; let B = this.blocks.get(key); if (B) return B; const S = .92 / Math.sqrt(this.dens), i0 = Math.ceil(bx * 6 / S), i1 = Math.ceil((bx + 1) * 6 / S), j0 = Math.ceil(bz * 6 / S), j1 = Math.ceil((bz + 1) * 6 / S), H = GM / 2, m = this.map, a = this.tmp, y0 = this.lay, nl = this.L.length; let n = 0;
    for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { if (n >= 4096) break; const x = (i + h2(i, j, 1)) * S, z = (j + h2(i, j, 2)) * S, u = Math.floor(x + H), v = Math.floor(z + H); if (u < 1 || v < 1 || u >= GM - 1 || v >= GM - 1) continue; const q = (v * GM + u) * 4, k = m[q + 3]; let g: [number, number] | null; if (k === 2 && this.kind === 'green') g = m[q] > 215 && h2(i, j, 3) < .82 ? [1, .8 + .35 * h2(i, j, 5)] : null; else { if (m[q - 1] !== k || m[q + 7] !== k || m[q + 3 - GM * 4] !== k || m[q + 3 + GM * 4] !== k) continue; g = this.grow(k, h2(i, j, 3), x, z, i, j); } if (!g || g[0] >= nl) continue; const y = this.w.height(x, z); if (y < this.w.water + .1) continue;
      const o = n * 8; y0[n++] = g[0]; a[o] = x; a[o + 1] = y - .02; a[o + 2] = z; a[o + 3] = g[1]; a[o + 4] = (m[q] / 255) ** 2; a[o + 5] = (m[q + 1] / 255) ** 2; a[o + 6] = (m[q + 2] / 255) ** 2; a[o + 7] = h2(i, j, 4); }
    const out = new Float32Array(n * 8), at = new Int32Array(nl + 1); let d = 0; for (let l = 0; l < nl; l++) { at[l] = d; for (let i = 0; i < n; i++) if (y0[i] === l) { for (let e = 0; e < 8; e++) out[d + e] = a[i * 8 + e]; d += 8; } } at[nl] = d; B = { x: bx, z: bz, a: out, at }; this.blocks.set(key, B); return B;
  }
  update(cam: THREE.Vector3) {
    const cx = Math.floor(cam.x / 6), cz = Math.floor(cam.z / 6); if (cx === this.at[0] && cz === this.at[1]) return; const jump = Math.abs(cx - this.at[0]) + Math.abs(cz - this.at[1]) > 6; this.at = [cx, cz]; for (const l of this.L) l.n = 0; const n = Math.ceil((this.R + 3) / 6), r2 = (this.R / 6 + .9) ** 2; void jump;
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { if (i * i + j * j > r2) continue; const B = this.block(cx + i, cz + j); if (!B.a.length) continue; for (let k = 0; k < this.L.length; k++) { const s = B.at[k], c = Math.min((B.at[k + 1] - s) >> 3, this.L[k].cap - this.L[k].n); if (c <= 0) continue; const l = this.L[k]; l.a.set(B.a.subarray(s, s + c * 8), l.n * 8); l.n += c; } }
    if (this.blocks.size > 1400) for (const [k, B] of this.blocks) if (Math.abs(B.x - cx) > n + 6 || Math.abs(B.z - cz) > n + 6) this.blocks.delete(k);
    for (const l of this.L) { l.geo.instanceCount = l.n; l.mesh.visible = l.n > 0; if (l.n) { l.ib.clearUpdateRanges(); l.ib.addUpdateRange(0, l.n * 8); l.ib.needsUpdate = true; } }
  }
  dispose() { this.L.forEach(l => l.geo.dispose()); this.mat.dispose(); }
}
