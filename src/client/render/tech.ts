import * as THREE from 'three';
import { HEAD, LIGHT, QROT, VLIGHT } from './glsl';
import { G, L_SHADOW, raw } from './globals';
import type { Pipeline } from './pipeline';

/** Everything of the future tech that can be seen: little models in the light of the battlefield, one heap of triangles for all that shines, force fields, and floating signs. */
export type RGB = [number, number, number];
const hex = (h: string): RGB => { const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
/** one colour for every kind of thing, the same in the world and on the screen: by the order of K in shared/tech.ts */
export const TINT_HEX = ['#ffffff', '#64d8ff', '#a4f25a', '#ff9a5c', '#8fb0ff', '#b678ff', '#52ecf2', '#ffbf4d', '#7fc4ff', '#c6ccff', '#ffd94f', '#6df0a4', '#ff8ad0'];
export const TINT: RGB[] = TINT_HEX.map(hex); export const GUN: RGB = hex('#ff7ad9'), GAD: RGB = hex('#5df2d0'), WHITE: RGB = [1, 1, 1], ALLY: RGB = hex('#6accff'), FOE: RGB = hex('#ff6a55');

// ---- models: flat faces, colours in the corners; what glows takes the colour it is given --------
class Build {
  P: number[] = []; N: number[] = []; C: number[] = [];
  tri(a: number[], b: number[], c: number[], q: RGB, e: number) { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(n[0], n[1], n[2]) || 1; for (const p of [a, b, c]) { this.P.push(p[0], p[1], p[2]); this.N.push(n[0] / l, n[1] / l, n[2] / l); this.C.push(q[0], q[1], q[2], e); } return this; }
  quad(a: number[], b: number[], c: number[], d: number[], q: RGB, e: number) { return this.tri(a, b, c, q, e).tri(a, c, d, q, e); }
  box(x: number, y: number, z: number, hx: number, hy: number, hz: number, q: RGB, e = 0) { const v = (i: number, j: number, k: number) => [x + i * hx, y + j * hy, z + k * hz]; this.quad(v(-1, 1, 1), v(1, 1, 1), v(1, 1, -1), v(-1, 1, -1), q, e); this.quad(v(-1, -1, -1), v(1, -1, -1), v(1, -1, 1), v(-1, -1, 1), q, e); this.quad(v(-1, -1, 1), v(1, -1, 1), v(1, 1, 1), v(-1, 1, 1), q, e); this.quad(v(1, -1, -1), v(-1, -1, -1), v(-1, 1, -1), v(1, 1, -1), q, e); this.quad(v(1, -1, 1), v(1, -1, -1), v(1, 1, -1), v(1, 1, 1), q, e); return this.quad(v(-1, -1, -1), v(-1, -1, 1), v(-1, 1, 1), v(-1, 1, -1), q, e); }
  /** a stump with n sides standing on y */
  stump(n: number, x: number, y: number, z: number, r0: number, r1: number, h: number, q: RGB, e = 0, turn = 0, top = true) { const a = (i: number, r: number, Y: number) => { const t = turn + i / n * Math.PI * 2; return [x + Math.sin(t) * r, Y, z + Math.cos(t) * r]; }; for (let i = 0; i < n; i++) { this.quad(a(i, r0, y), a(i + 1, r0, y), a(i + 1, r1, y + h), a(i, r1, y + h), q, e); if (top) this.tri([x, y + h, z], a(i, r1, y + h), a(i + 1, r1, y + h), q, e); } return this; }
  /** a flat ring */
  ring(n: number, y: number, r0: number, r1: number, q: RGB, e: number, turn = 0) { const a = (i: number, r: number) => { const t = turn + i / n * Math.PI * 2; return [Math.sin(t) * r, y, Math.cos(t) * r]; }; for (let i = 0; i < n; i++) this.quad(a(i, r0), a(i, r1), a(i + 1, r1), a(i + 1, r0), q, e); return this; }
  ball(r: number, detail: number, look: (m: THREE.Vector3) => [RGB, number], sy = 1) { const p = new THREE.IcosahedronGeometry(1, detail).getAttribute('position').array as Float32Array, m = new THREE.Vector3(); for (let i = 0; i < p.length; i += 9) { const v = [0, 3, 6].map(k => [p[i + k] * r, p[i + k + 1] * r * sy, p[i + k + 2] * r]); m.set(p[i] + p[i + 3] + p[i + 6], p[i + 1] + p[i + 4] + p[i + 7], p[i + 2] + p[i + 5] + p[i + 8]).normalize(); const [q, e] = look(m); this.tri(v[0], v[1], v[2], q, e); } return this; }
  geo() { const f = (a: number[], n: number) => new THREE.Float32BufferAttribute(a, n); return { position: f(this.P, 3), normal: f(this.N, 3), aC: f(this.C, 4) }; }
}
const SHELL: RGB = [.95, .95, .98], DARK: RGB = [.36, .38, .52], MID: RGB = [.70, .72, .84], I_: RGB = [1, 1, 1];
const MODELS: Record<string, () => Build> = {
  /* a shining cube held by white corners */
  crate: () => { const b = new Build().box(0, 0, 0, .52, .52, .52, I_, 1), s = .70, t = .15; for (const x of [-1, 1]) for (const y of [-1, 1]) { b.box(0, x * (s - t * .5), y * (s - t * .5), s, t * .62, t * .62, SHELL); b.box(x * (s - t * .5), 0, y * (s - t * .5), t * .62, s, t * .62, SHELL); b.box(x * (s - t * .5), y * (s - t * .5), 0, t * .62, t * .62, s, SHELL); } for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) b.box(x * s * .93, y * s * .93, z * s * .93, .19, .19, .19, MID); return b; },
  /* where crates arrive */
  pad: () => new Build().stump(6, 0, -.4, 0, 2.55, 2.35, .62, SHELL).ring(6, .235, 1.62, 2.02, I_, 1).ring(6, .24, 0, .62, I_, 1).stump(6, 0, .2, 0, 1.35, 1.25, .06, DARK),
  rocket: () => new Build().stump(6, 0, 0, 0, .001, .13, .30, I_, .5, 0, false).stump(6, 0, -.62, 0, .13, .13, .62, SHELL, 0, 0, false).stump(6, 0, -.66, 0, .10, .10, .06, I_, 1).box(0, -.55, 0, .30, .10, .02, DARK).box(0, -.55, 0, .02, .10, .30, DARK),
  drone: () => { const b = new Build().stump(6, 0, -.12, 0, .34, .26, .30, SHELL).stump(6, 0, -.24, 0, .12, .30, .12, DARK).box(0, 0, .31, .10, .07, .06, I_, 1); for (const x of [-1, 1]) for (const z of [-1, 1]) { b.box(x * .34, .04, z * .34, .20, .04, .05, MID); b.stump(8, x * .56, .06, z * .56, .30, .30, .07, DARK, 0, 0, false); b.stump(8, x * .56, .09, z * .56, .27, .27, .02, I_, 1); } return b; },
  /* the big ball: white panels, shining pentagons */
  ball: () => { const C = new THREE.IcosahedronGeometry(1, 0).getAttribute('position').array as Float32Array; return new Build().ball(1, 3, m => { let d = -1; for (let i = 0; i < C.length; i += 3) d = Math.max(d, m.x * C[i] + m.y * C[i + 1] + m.z * C[i + 2]); return d > .945 ? [I_, 1] : d > .905 ? [DARK, 0] : [SHELL, 0]; }); },
  /* a cut gem */
  core: () => { const b = new Build(), n = 6, a = (i: number, r: number, y: number) => { const t = i / n * Math.PI * 2; return [Math.sin(t) * r, y, Math.cos(t) * r]; }; for (let i = 0; i < n; i++) { const s = i % 2 ? .78 : 1, q: RGB = [s, s, s]; b.quad(a(i, .8, .1), a(i + 1, .8, .1), a(i + 1, .46, .62), a(i, .46, .62), q, 1); b.tri([0, .72, 0], a(i, .46, .62), a(i + 1, .46, .62), [1, 1, 1], 1); b.tri([0, -1.15, 0], a(i + 1, .8, .1), a(i, .8, .1), [s * .86, s * .86, s * .86], 1); } return b; },
  /* the stand it rests on */
  stand: () => { const b = new Build().stump(8, 0, -.5, 0, 3.4, 3.1, .74, SHELL).ring(8, .25, 2.25, 2.7, I_, 1).stump(8, 0, .2, 0, 1.5, 1.1, .5, DARK); for (let i = 0; i < 4; i++) { const t = i * Math.PI / 2 + .39, x = Math.sin(t) * 2.95, z = Math.cos(t) * 2.95; b.box(x, .9, z, .16, .8, .16, MID); b.box(x, 1.78, z, .2, .1, .2, I_, 1); } return b; },
  bomb: () => new Build().ball(.55, 1, m => Math.abs(m.y) < .30 ? [I_, 1] : [DARK, 0]),
  orb: () => new Build().ball(1, 1, m => { const s = .9 + .1 * m.y; return [[s, s, s], 1]; }),
};
const KIT_VS = HEAD + VLIGHT + QROT + /*glsl*/`in vec3 position,normal; in vec4 aC,iA,iQ,iT; uniform mat4 viewMatrix,projectionMatrix; out vec3 vN; out vec4 vC;
void main(){vec3 w=iA.xyz+qrot(iQ,position*iA.w);vN=qrot(iQ,normal);vC=vec4(aC.a>.25?aC.rgb*iT.rgb:aC.rgb,aC.a>.75?iT.a:0.);haze(w,vN);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
const KIT_FS = HEAD + LIGHT + /*glsl*/`in vec3 vN; in vec4 vC; out vec4 o; void main(){vec3 N=normalize(vN);if(uThermal>.5){o=heat(vC.a>.1?.86:.38+.06*N.y);return;}vec4 l=outc(lit(vC.rgb*vC.rgb,N,1.,sunK()));o=vec4(mix(l.rgb,vC.rgb*(.90+.10*N.y),sat(vC.a)),1.);}`;
const KSH_VS = 'precision highp float; precision highp int;' + QROT + 'in vec3 position; in vec4 iA,iQ; uniform mat4 viewMatrix,projectionMatrix; void main(){gl_Position=projectionMatrix*viewMatrix*vec4(iA.xyz+qrot(iQ,position*iA.w),1.);}', KSH_FS = 'precision mediump float; out vec4 o; void main(){o=vec4(1.);}';
class Kit {
  g = new THREE.InstancedBufferGeometry(); a: Float32Array; b: THREE.InstancedInterleavedBuffer; m: THREE.Mesh; s: THREE.Mesh | null = null; n = 0;
  constructor(id: string, private cap: number, mat: THREE.Material, sh: THREE.Material | null) { const q = MODELS[id]().geo(); for (const k in q) this.g.setAttribute(k, (q as any)[k]); this.a = new Float32Array(cap * 12); this.b = new THREE.InstancedInterleavedBuffer(this.a, 12, 1); this.b.setUsage(THREE.DynamicDrawUsage); ['iA', 'iQ', 'iT'].forEach((n, i) => this.g.setAttribute(n, new THREE.InterleavedBufferAttribute(this.b, 4, i * 4))); this.g.instanceCount = 0; this.g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6); const mk = (m: THREE.Material) => { const o = new THREE.Mesh(this.g, m); o.frustumCulled = false; o.matrixAutoUpdate = false; return o; }; this.m = mk(mat); if (sh) { this.s = mk(sh); this.s.layers.set(L_SHADOW); } }
  put(x: number, y: number, z: number, s: number, q: THREE.Quaternion, c: RGB, k = 1) { if (this.n >= this.cap) return; const o = this.n++ * 12, a = this.a; a[o] = x; a[o + 1] = y; a[o + 2] = z; a[o + 3] = s; a[o + 4] = q.x; a[o + 5] = q.y; a[o + 6] = q.z; a[o + 7] = q.w; a[o + 8] = c[0]; a[o + 9] = c[1]; a[o + 10] = c[2]; a[o + 11] = k; }
  flush() { const n = this.n; this.g.instanceCount = n; this.m.visible = n > 0; if (this.s) this.s.visible = n > 0; if (n) { this.b.clearUpdateRanges(); this.b.addUpdateRange(0, n * 12); this.b.needsUpdate = true; } this.n = 0; }
}

// ---- what shines ---------------------------------------------------------------------------------
/** colour is laid over the picture; `cover` says how much of what lies behind is taken away, so that light is also seen in front of white stone and sand */
const SH_VS = HEAD + /*glsl*/`in vec3 position; in vec4 aC; uniform mat4 viewMatrix,projectionMatrix; out vec4 vC; void main(){vC=aC;if(uThermal>.5){float l=max(aC.r,max(aC.g,aC.b));vC.rgb=vec3(1.,.78,.42)*l;}gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
const SH_FS = 'precision mediump float; in vec4 vC; out vec4 o; void main(){o=vC;}';
const LAID = { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation } as const;
const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export class Glow {
  static CAP = 15000; a = new Float32Array(Glow.CAP * 7); b = new THREE.InterleavedBuffer(this.a, 7); g = new THREE.BufferGeometry(); n = 0; m: THREE.Mesh; cx = 0; cy = 0; cz = 0; /** height of the ground, for rings that lie on it */ ground: ((x: number, z: number) => number) | null = null;
  constructor() { this.b.setUsage(THREE.DynamicDrawUsage); this.g.setAttribute('position', new THREE.InterleavedBufferAttribute(this.b, 3, 0)); this.g.setAttribute('aC', new THREE.InterleavedBufferAttribute(this.b, 4, 3)); this.g.setDrawRange(0, 0); this.g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6); this.m = new THREE.Mesh(this.g, raw(SH_VS, SH_FS, { ...G }, LAID)); this.m.frustumCulled = false; this.m.matrixAutoUpdate = false; this.m.renderOrder = 1190; }
  begin(c: THREE.Vector3) { this.n = 0; this.cx = c.x; this.cy = c.y; this.cz = c.z; }
  flush() { this.g.setDrawRange(0, this.n); this.m.visible = this.n > 0; if (this.n) { this.b.clearUpdateRanges(); this.b.addUpdateRange(0, this.n * 7); this.b.needsUpdate = true; } }
  v(x: number, y: number, z: number, c: RGB, a: number, k: number) { if (this.n >= Glow.CAP) return; const o = this.n++ * 7, q = this.a; q[o] = x; q[o + 1] = y; q[o + 2] = z; q[o + 3] = c[0] * a; q[o + 4] = c[1] * a; q[o + 5] = c[2] * a; q[o + 6] = a * k; }
  /** soft ribbon that turns to the eye */
  beam(ax: number, ay: number, az: number, bx: number, by: number, bz: number, w: number, c: RGB, a0: number, a1 = a0, k = .8, w1 = w) {
    const dx = bx - ax, dy = by - ay, dz = bz - az, S = (x: number, y: number, z: number) => { const px = x - this.cx, py = y - this.cy, pz = z - this.cz, X = dy * pz - dz * py, Y = dz * px - dx * pz, Z = dx * py - dy * px, l = Math.hypot(X, Y, Z) || 1; return [X / l, Y / l, Z / l]; }, s = S(ax, ay, az), t = S(bx, by, bz); for (const q of [-1, 1]) { const A = [ax + s[0] * w * q, ay + s[1] * w * q, az + s[2] * w * q], B = [bx + t[0] * w1 * q, by + t[1] * w1 * q, bz + t[2] * w1 * q]; this.v(ax, ay, az, c, a0, k); this.v(A[0], A[1], A[2], c, 0, k); this.v(B[0], B[1], B[2], c, 0, k); this.v(ax, ay, az, c, a0, k); this.v(B[0], B[1], B[2], c, 0, k); this.v(bx, by, bz, c, a1, k); }
  }
  /** flat ring with soft edges; on the ground it follows every slope */
  ring(x: number, y: number, z: number, r: number, w: number, c: RGB, a: number, k = .7, seg = 24, lie = false, from = 0, part = 1) { if (a <= .004) return; const T = Math.PI * 2 * part, f = lie ? this.ground : null, P = (i: number, R: number) => { const t = from + i / seg * T, X = x + Math.sin(t) * R, Z = z + Math.cos(t) * R; return [X, f ? f(X, Z) + .16 : y, Z]; }; for (let i = 0; i < seg; i++) for (const q of [-w, w]) { const A = P(i, r), B = P(i + 1, r), C = P(i + 1, Math.max(0, r + q)), D = P(i, Math.max(0, r + q)); this.v(A[0], A[1], A[2], c, a, k); this.v(B[0], B[1], B[2], c, a, k); this.v(C[0], C[1], C[2], c, 0, k); this.v(A[0], A[1], A[2], c, a, k); this.v(C[0], C[1], C[2], c, 0, k); this.v(D[0], D[1], D[2], c, 0, k); } }
  disc(x: number, y: number, z: number, r: number, c: RGB, a: number, k = .7, seg = 14, edge = 0) { for (let i = 0; i < seg; i++) { const t = i / seg * 6.28319, u = (i + 1) / seg * 6.28319; this.v(x, y, z, c, a, k); this.v(x + Math.sin(t) * r, y, z + Math.cos(t) * r, c, edge, k); this.v(x + Math.sin(u) * r, y, z + Math.cos(u) * r, c, edge, k); } }
  /** round light that faces the eye; with r0 only a wreath around that radius */
  halo(x: number, y: number, z: number, r: number, c: RGB, a: number, k = .5, seg = 10, r0 = 0) { const fx = this.cx - x, fy = this.cy - y, fz = this.cz - z, l = Math.hypot(fx, fy, fz) || 1, X = fx / l, Y = fy / l, Z = fz / l, h = Math.hypot(X, Z) || 1, rx = Z / h, rz = -X / h, ux = -Y * X / h, uy = h, uz = -Y * Z / h, o = Math.min(r * .3, l * .3), x0 = x + X * o, y0 = y + Y * o, z0 = z + Z * o; for (let i = 0; i < seg; i++) { const t = i / seg * 6.28319, u = (i + 1) / seg * 6.28319, p = (e: number, R: number, A: number) => { const C = Math.cos(e) * R, S = Math.sin(e) * R; this.v(x0 + rx * C + ux * S, y0 + uy * S, z0 + rz * C + uz * S, c, A, k); }; if (r0) { p(t, r0, a); p(u, r0, a); p(u, r, 0); p(t, r0, a); p(u, r, 0); p(t, r, 0); } else { this.v(x0, y0, z0, c, a, k); p(t, r, 0); p(u, r, 0); } } }
  /** lightning: a new way every twentieth of a second */
  bolt(ax: number, ay: number, az: number, bx: number, by: number, bz: number, w: number, c: RGB, a: number, seed: number, jag = .16) { const L = Math.hypot(bx - ax, by - ay, bz - az), n = Math.max(3, Math.min(9, Math.round(L / 2.6))), j = Math.min(2.4, L * jag); let x = ax, y = ay, z = az; for (let i = 1; i <= n; i++) { const t = i / n, q = i < n ? j * (1 - Math.abs(t - .5)) : 0, X = ax + (bx - ax) * t + (rnd(seed + i) - .5) * 2 * q, Y = ay + (by - ay) * t + (rnd(seed + i + 31) - .4) * 1.6 * q, Z = az + (bz - az) * t + (rnd(seed + i + 67) - .5) * 2 * q; this.beam(x, y, z, X, Y, Z, w * 3.2, c, a * .55, a * .55, .5); this.beam(x, y, z, X, Y, Z, w, WHITE, a, a, .9); x = X; y = Y; z = Z; } }
  /** light standing on the ground */
  column(x: number, y: number, z: number, r: number, h: number, c: RGB, a: number, k = .4, seg = 8, r1 = r) { for (let i = 0; i < seg; i++) { const t = i / seg * 6.28319, u = (i + 1) / seg * 6.28319, s0 = Math.sin(t), c0 = Math.cos(t), s1 = Math.sin(u), c1 = Math.cos(u); this.v(x + s0 * r, y, z + c0 * r, c, a, k); this.v(x + s1 * r, y, z + c1 * r, c, a, k); this.v(x + s1 * r1, y + h, z + c1 * r1, c, 0, k); this.v(x + s0 * r, y, z + c0 * r, c, a, k); this.v(x + s1 * r1, y + h, z + c1 * r1, c, 0, k); this.v(x + s0 * r1, y + h, z + c0 * r1, c, 0, k); } }
  /** a jet: wide at the nozzle, pointed at the end */
  flame(x: number, y: number, z: number, dx: number, dy: number, dz: number, len: number, r: number, c: RGB, a: number, k = .8) { this.beam(x, y, z, x + dx * len, y + dy * len, z + dz * len, r, c, a, 0, k, r * .15); this.beam(x, y, z, x + dx * len * .55, y + dy * len * .55, z + dz * len * .55, r * .5, WHITE, a, 0, k, r * .1); }
}

// ---- force fields --------------------------------------------------------------------------------
const DOME_VS = HEAD + /*glsl*/`in vec3 position,aB; in float aF; in vec4 iP,iC,iH; uniform mat4 viewMatrix,projectionMatrix; out vec3 vB,vW,vN; out vec4 vC; out vec2 vE; void main(){vN=position;vec3 w=iP.xyz+position*iP.w;vW=w;vB=aB;vC=iC;float hit=iH.w>0.?exp(-pow(max(0.,distance(position,iH.xyz)-(1.-iH.w)*.9)*3.4,2.))*iH.w:0.;vE=vec2(.62+.38*sin(uTime*1.7+aF*40.),hit);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);if(iC.a<=0.)gl_Position=vec4(2.,2.,2.,1.);}`;
const DOME_FS = HEAD + /*glsl*/`in vec3 vB,vW,vN; in vec4 vC; in vec2 vE; out vec4 o; void main(){vec3 d=fwidth(vB),a=smoothstep(vec3(0.),d*1.8+.012,vB);float line=1.-min(a.x,min(a.y,a.z)),f=pow(sat(1.-abs(dot(normalize(vN),normalize(uCam-vW)))),2.2),al=(.05+.30*f)*vE.x+line*(.20+.45*f)+vE.y*(.55+.5*line);al=min(al,1.)*vC.a;vec3 c=mix(vC.rgb,vec3(1.),sat(line*.35+vE.y*.5));if(uThermal>.5)c=vec3(1.,.75,.4);o=vec4(c*al,al*.55);}`;
export class Domes {
  g = new THREE.InstancedBufferGeometry(); a = new Float32Array(12 * 12); b = new THREE.InstancedInterleavedBuffer(this.a, 12, 1); m: THREE.Mesh; n = 0;
  constructor() { const p = new THREE.IcosahedronGeometry(1, 2).getAttribute('position').array as Float32Array, B: number[] = [], F: number[] = []; for (let i = 0; i < p.length / 9; i++) { B.push(1, 0, 0, 0, 1, 0, 0, 0, 1); const r = rnd(i * 3.7); F.push(r, r, r); } this.b.setUsage(THREE.DynamicDrawUsage); this.g.setAttribute('position', new THREE.BufferAttribute(p, 3)); this.g.setAttribute('aB', new THREE.Float32BufferAttribute(B, 3)); this.g.setAttribute('aF', new THREE.Float32BufferAttribute(F, 1)); ['iP', 'iC', 'iH'].forEach((n, i) => this.g.setAttribute(n, new THREE.InterleavedBufferAttribute(this.b, 4, i * 4))); this.g.instanceCount = 0; this.g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6); this.m = new THREE.Mesh(this.g, raw(DOME_VS, DOME_FS, { ...G }, LAID)); this.m.frustumCulled = false; this.m.matrixAutoUpdate = false; this.m.renderOrder = 1100; }
  put(x: number, y: number, z: number, r: number, c: RGB, a: number, hx = 0, hy = 0, hz = 0, h = 0) { if (this.n >= 12 || a <= .003) return; const o = this.n++ * 12, q = this.a; q[o] = x; q[o + 1] = y; q[o + 2] = z; q[o + 3] = r; q[o + 4] = c[0]; q[o + 5] = c[1]; q[o + 6] = c[2]; q[o + 7] = a; q[o + 8] = hx; q[o + 9] = hy; q[o + 10] = hz; q[o + 11] = h; }
  flush() { this.g.instanceCount = this.n; this.m.visible = this.n > 0; if (this.n) { this.b.clearUpdateRanges(); this.b.addUpdateRange(0, this.n * 12); this.b.needsUpdate = true; } this.n = 0; }
}

// ---- floating signs --------------------------------------------------------------------------------
const SIGN_VS = HEAD + /*glsl*/`in vec2 position; in vec4 iP,iC; uniform mat4 viewMatrix,projectionMatrix; out vec2 vU; out vec4 vC; void main(){vec3 f=normalize(uCam-iP.xyz),r=normalize(cross(vec3(0.,1.,0.),f)),u=cross(f,r);vec3 w=iP.xyz+(r*position.x+u*position.y)*iP.w;float c=floor(iC.w),x=mod(c,4.);vU=(vec2(x,floor(c/4.))+vec2(position.x*.5+.5,.5-position.y*.5))/4.;vC=vec4(iC.rgb,fract(iC.w)*1.0101);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
const SIGN_FS = HEAD + /*glsl*/`in vec2 vU; in vec4 vC; out vec4 o; uniform sampler2D uT; void main(){vec4 t=texture(uT,vU);float a=t.a*vC.a,l=.90+.10*sin(gl_FragCoord.y*1.3-uTime*7.);vec3 c=mix(vec3(.13,.12,.28),mix(vC.rgb,vec3(1.),.45),t.r)*l;o=vec4(c*a,a);}`;
export class Signs {
  g = new THREE.InstancedBufferGeometry(); a = new Float32Array(24 * 8); b = new THREE.InstancedInterleavedBuffer(this.a, 8, 1); m: THREE.Mesh; n = 0; t: THREE.CanvasTexture;
  /** paths: line drawings of 24 x 24, by kind */
  constructor(paths: string[]) {
    const c = document.createElement('canvas'), S = 96; c.width = c.height = S * 4; const g = c.getContext('2d')!; paths.forEach((d, i) => { if (!d) return; const p = new Path2D(d); g.save(); g.translate(i % 4 * S + 12, Math.floor(i / 4) * S + 12); g.scale(3, 3); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#000'; g.lineWidth = 5.4; g.stroke(p); g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.stroke(p); g.restore(); });
    this.t = new THREE.CanvasTexture(c); this.t.flipY = false; this.t.colorSpace = THREE.NoColorSpace; this.t.generateMipmaps = true; this.t.minFilter = THREE.LinearMipmapLinearFilter; this.b.setUsage(THREE.DynamicDrawUsage); this.g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1], 2)); ['iP', 'iC'].forEach((n, i) => this.g.setAttribute(n, new THREE.InterleavedBufferAttribute(this.b, 4, i * 4))); this.g.instanceCount = 0; this.g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6); this.m = new THREE.Mesh(this.g, raw(SIGN_VS, SIGN_FS, { ...G, uT: { value: this.t } }, LAID)); this.m.frustumCulled = false; this.m.matrixAutoUpdate = false; this.m.renderOrder = 1150;
  }
  put(x: number, y: number, z: number, s: number, c: RGB, a: number, k: number) { if (this.n >= 24 || a <= .02) return; const o = this.n++ * 8, q = this.a; q[o] = x; q[o + 1] = y; q[o + 2] = z; q[o + 3] = s; q[o + 4] = c[0]; q[o + 5] = c[1]; q[o + 6] = c[2]; q[o + 7] = k + Math.min(.99, a); }
  flush() { this.g.instanceCount = this.n; this.m.visible = this.n > 0; if (this.n) { this.b.clearUpdateRanges(); this.b.addUpdateRange(0, this.n * 8); this.b.needsUpdate = true; } this.n = 0; }
}

/** all of it together, for one battlefield */
export class TechGfx {
  glow = new Glow(); domes = new Domes(); signs: Signs; kits: Record<string, Kit> = {}; private group = new THREE.Group(); private top = new THREE.Group(); private mats: THREE.Material[];
  constructor(private pipe: Pipeline, paths: string[]) {
    const m = raw(KIT_VS, KIT_FS, { ...G }), s = raw(KSH_VS, KSH_FS, {}, { side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 3 }); this.mats = [m, s]; this.signs = new Signs(paths); for (const [id, cap, sh] of [['crate', 16, 1], ['pad', 16, 0], ['rocket', 72, 0], ['drone', 16, 1], ['ball', 1, 1], ['core', 2, 1], ['stand', 2, 1], ['bomb', 8, 0], ['orb', 24, 0]] as [string, number, number][]) { const k = this.kits[id] = new Kit(id, cap, m, sh ? s : null); this.group.add(k.m); if (k.s) this.group.add(k.s); }
    for (const g of [this.group, this.top]) g.matrixAutoUpdate = false; this.top.add(this.domes.m, this.signs.m, this.glow.m); this.end();
  }
  attach(scene: THREE.Scene, ground: (x: number, z: number) => number) { this.glow.ground = ground; scene.add(this.group); this.pipe.fxScene.add(this.top); }
  begin(eye: THREE.Vector3) { this.glow.begin(eye); }
  end() { for (const k in this.kits) this.kits[k].flush(); this.domes.flush(); this.signs.flush(); this.glow.flush(); }
  /** one of everything in front of the eye, so that nothing has to be prepared in the middle of a battle */
  sample(x: number, y: number, z: number, eye: THREE.Vector3) { const q = new THREE.Quaternion(); this.begin(eye); for (const k in this.kits) this.kits[k].put(x, y, z, .5, q, WHITE); this.domes.put(x, y, z, 1, WHITE, .5, 0, 1, 0, .5); this.signs.put(x, y + 1, z, 1, WHITE, .9, 1); this.glow.halo(x, y, z, 1, WHITE, .5); this.end(); }
  dispose() { this.group.removeFromParent(); this.top.removeFromParent(); for (const k in this.kits) this.kits[k].g.dispose(); for (const m of [...this.mats, this.glow.m.material as THREE.Material, this.domes.m.material as THREE.Material, this.signs.m.material as THREE.Material]) m.dispose(); this.glow.g.dispose(); this.domes.g.dispose(); this.signs.g.dispose(); this.signs.t.dispose(); }
}
