import * as THREE from 'three';
import { DITH, HEAD, LIGHT, QROT, VLIGHT } from './glsl';
import { G, L_MAIN, L_SHADOW, L_STATIC, lin, raw, U } from './globals';
import { Bank, Batch, loadBank } from './lowmodels';
import type { Look } from './looks';
import type { MapData, Inst } from '../../shared/mapdata';
import type { Pipeline } from './pipeline';

/** kinds of surface: 0 as it is, 1 painted, 2 leaf, 3 glass, 4 lamp or lit window, 6 shines, 7 shines in the paint of the piece, 8 somebody in the crowd */
export const PROP_VS = HEAD + VLIGHT + QROT + /*glsl*/`in vec4 a0,a1,a2,iA,iB,iC; uniform mat4 viewMatrix,projectionMatrix; uniform float uUnit,uSnow,uNight,uCheer; uniform vec4 uWind; uniform vec3 uSunC,uSky; uniform vec3 uTopC; out vec4 vC; out vec3 vN; out float vWr; 
#ifdef SEE
out vec3 vWP; out float vZ;
#endif
void main(){float k=a0.w;vec3 p=a0.xyz*uUnit;p.y*=iC.w;p*=iA.w;if(k>7.5){float h=a2.w*43.;p.y+=abs(sin(uTime*(3.6+2.4*uCheer+fract(h)*1.2)+h))*uCheer;}vec3 w=qrot(iB,p)+iA.xyz,n=qrot(iB,a1.xyz);
#ifdef SWAY
 if(a2.w>0.&&iC.w>.9){float ph=iA.x*.13+iA.z*.17,h=p.y*.075;vec2 s=uWind.xy*uWind.z*h*h*(.20+.34*sin(uTime*1.15+ph)+.14*sin(uTime*2.6+ph*2.));float f=uTime*(2.2+uWind.z)+dot(p,vec3(1.1,1.7,1.3))+ph;w.xz+=(s+vec2(sin(f),cos(f*.83))*.045*uWind.z)*a2.w;w.y+=sin(f*.7)*.03*uWind.z*a2.w;}
#endif
 vec3 c=a2.rgb*a2.rgb;float ao=a1.w;vWr=.16;vec3 e=vec3(0.);if(k>.5&&k<2.5){c*=iC.rgb;if(k>1.5)vWr=.30;}else c*=.93+.14*fract(iA.x*.37+iA.z*.71);
 if(k>5.5&&k<7.5){vec3 g=a2.rgb*a2.rgb;if(k>6.5)g*=iC.rgb;e=g*1.3;c=g*.06;}
 else if(k>2.5&&k<5.5){vec3 V=normalize(uCam-w),R=reflect(-V,n);float f=.22+.6*pow(1.-max(dot(n,V),0.),3.);vec3 q=mix(uFogA,uTopC,sat(R.y*1.3+.1))*.9+uSunC*pow(max(dot(R,uSun),0.),40.)*1.4;e=q*f;c*=1.-f*.7;if(k>3.5){float o=uNight*step(.22,fract(iA.x*.173+iA.z*.297+a0.x*.0031+a0.y*.0017));e=mix(e,vec3(1.15,.74,.30),o);c*=1.-o*.8;}}
 else c=mix(c,vec3(.96,.97,1.),uSnow*smoothstep(.60,.76,n.y)*step(.38,ao)*(1.-step(1.5,k)*.35));
 vC=vec4(c,ao*(.55+.45*ao));vN=n;haze(w,n);vFog.rgb+=e*vFog.a;vec4 v=viewMatrix*vec4(w,1.);
#ifdef SEE
 vWP=w;vZ=-v.z;
#endif
 gl_Position=projectionMatrix*v;}`;
export const PROP_FS = HEAD + LIGHT + DITH + /*glsl*/`in vec4 vC; in vec3 vN; in float vWr; out vec4 o;
#ifdef SEE
in vec3 vWP; in float vZ; uniform vec4 uSee,uCut;
/* leaves give way right at the lens and along the line to the followed vehicle; walls give way in front of it when the camera has to stand inside a building */
float open(){float c=uCut.y*(1.-smoothstep(uCut.x,uCut.x+1.4,vZ));
#ifdef SWAY
 vec3 q=vWP-uCam;float r=length(q),k=1.-smoothstep(2.4,5.,r);if(uSee.w>.5){vec3 d=uSee.xyz-uCam;float L=max(length(d),.01);d/=L;float t=dot(q,d);k=max(k,(1.-smoothstep(2.6,4.3,length(q-d*t)))*step(0.,t)*(1.-smoothstep(L*.86,L*1.02,t)));}c=max(c,k);
#endif
#ifndef SWAY
 /* a window the shape of a tank, in whatever stands between it and the eye */
 if(uSee.w>.5&&c<1.){vec3 q=vWP-uCam,d=uSee.xyz-uCam;float L=max(length(d),.01);d/=L;float t=dot(q,d);if(t>0.&&t<L-1.2){vec3 e=q-d*t;float f=t/L,R=.4+2.5*f;e.y+=1.2*f;e.xz*=.70;c=max(c,(1.-smoothstep(R,R*1.22+.1,length(e)))*(1.-smoothstep(L-2.6,L-1.2,t)));}}
#endif
 return c;}
#endif
void main(){
#ifdef SEE
 if(dith()<open()*1.01)discard;
#endif
 vec3 N=normalize(vN);if(uThermal>.5){o=heat((vWr>.2?.24:.30)+.10*sat(dot(N,uSun))*vC.a);return;}
 float sh=sunK();float d=dot(N,uSun);vec3 am=mix(uGnd,uSky,N.y*.5+.5)+uHor*sat(-dot(N.xz,uSun.xz)*1.3+.15)*(1.-abs(N.y)*.6);o=outc(vC.rgb*(uSunC*(sat(d*(1.-vWr)+vWr)*mix(sh,sh*.86+.14,step(.2,vWr)))+am*vC.a));}`;
const SH_VS = 'precision highp float;' + QROT + /*glsl*/`in vec4 a0,iA,iB,iC; uniform mat4 viewMatrix,projectionMatrix; uniform float uUnit; void main(){vec3 p=a0.xyz*uUnit;p.y*=iC.w;gl_Position=projectionMatrix*viewMatrix*vec4(qrot(iB,p*iA.w)+iA.xyz,1.);}`, SH_FS = 'precision mediump float; out vec4 o; void main(){o=vec4(1.);}';

interface Type { name: string; tree: boolean; leafy: boolean; fade: number; rad: number; h0: number; h1: number; inst: number[]; lods: Batch[]; /* seen through */ open: Batch; still: Batch; move: Batch }
const h2 = (a: number, b: number, k: number) => { let h = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(k, 2246822519 | 0); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 8) / 16777216; };
const vn = (x: number, z: number, k: number) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, f = u * u * (3 - 2 * u), g = v * v * (3 - 2 * v); return (h2(i, j, k) * (1 - f) + h2(i + 1, j, k) * f) * (1 - g) + (h2(i, j + 1, k) * (1 - f) + h2(i + 1, j + 1, k) * f) * g; };
/** woods on the hills around the battlefield: scenery only, so they are grown here and never reach the simulation */
export function forest(md: MapData, trees: number): Inst[] {
  const F = md.raw.env.forest as { names: string[]; step: number; cover: number; slope: number; low: number; high: number; s: [number, number] } | undefined; if (!F) return []; const w = md.world, out: Inst[] = [], kinds = F.names.map(n => md.raw.names.indexOf(n)).filter(n => n >= 0), sp = F.step * 1.45 / Math.sqrt(trees), lim = w.half + 14; if (!kinds.length) return [];
  for (let j = Math.ceil(-504 / sp); j * sp < 504; j++) for (let i = Math.ceil(-504 / sp); i * sp < 504; i++) { const x = (i + .5 + (h2(i, j, 1) - .5) * .85) * sp, z = (j + .5 + (h2(i, j, 2) - .5) * .85) * sp, m = Math.max(Math.abs(x), Math.abs(z)); if (m < lim || m > 505) continue; const n = vn(x * .011, z * .011, 5) * .65 + vn(x * .034, z * .034, 6) * .35; if (n < F.cover + (h2(i, j, 3) - .5) * .10) continue; const y = w.height(x, z); if (y < w.water + F.low || y > F.high + 24 * (h2(i, j, 4) - .5) || w.slope(x, z) > F.slope) continue;
    const k = vn(x * .02, z * .02, 9) * .7 + h2(i, j, 7) * .3; out.push({ n: kinds[Math.min(kinds.length - 1, Math.floor(k * kinds.length))], x, y: y - .3, z, yaw: h2(i, j, 8) * 6.283, s: (F.s[0] + (F.s[1] - F.s[0]) * h2(i, j, 10)) * 1.12, tint: -1, box: -1 }); } return out;
}
const TRUCK: Record<string, string> = { kharan: '#e9b265', shimshal: '#7fa58f', lehrbach: '#8fae6a' };
const FALL = /^(spruce|oak|birch|palm|deadtree|pole|lamp|mast)/, GONE = /^(barrel)/, UP = new THREE.Vector3(0, 1, 0);
let bank: Promise<Bank> | null = null; export const propBank = () => bank ??= loadBank('props.low');
export class Props {
  group = new THREE.Group(); /* picture, shadows of what moves, shadows of what stands still: only one of them is looked through at a time */ private sets = [0, 1, 2].map(() => new THREE.Group()); pass(k: number) { for (let i = 0; i < 3; i++) this.sets[i].visible = i === k; } types: Type[] = []; data!: Float32Array; private base!: Float32Array; private own: number; private inst: Inst[]; private state: Uint8Array; private anim: { i: number; t: number; ax: number; az: number; k: number }[] = []; private mats: THREE.Material[] = []; private fr = new THREE.Frustum(); private pm = new THREE.Matrix4(); private sph = new THREE.Sphere(); private v = new THREE.Vector3(); private typeOf!: Uint16Array; /** what shines or flies in the colour of a side: friends are always the first colour, whichever side one is on */ sides(swap: boolean) { const P = ({ arena: [0, 1], moon: [5, 6], daro: [6, 7] } as Record<string, number[]>)[this.md.raw.id]; if (!P || !this.data) return; for (const t of this.types) if (/^(ar_goal|ar_wall|mb_beacon|bk_flag|bk_stall)/.test(t.name)) for (const i of t.inst) { const k = P.indexOf(this.inst[i].tint); if (k < 0) continue; const v = lin(this.look.paint[P[swap ? 1 - k : k]]), o = i * 12 + 8; for (const d of [this.data, this.base]) { d[o] = v.x; d[o + 1] = v.y; d[o + 2] = v.z; } } } private ao: THREE.DataTexture | null = null; private cutting = false;
  constructor(private md: MapData, private look: Look, private pipe: Pipeline) { this.own = md.inst.length; this.group.add(...this.sets); this.inst = md.inst.concat(forest(md, pipe.q.trees)); this.state = new Uint8Array(this.inst.length); }
  async load() {
    const b = await propBank(), L = this.look, u: U = { ...G, uUnit: { value: b.unit }, uSnow: { value: L.snow }, uNight: { value: L.night }, uTopC: { value: lin(L.dome[0]) } }, mk = (d: Record<string, any>) => { const m = raw(PROP_VS, PROP_FS, u, { defines: d }); this.mats.push(m); return m; };
    const solid = mk({}), leaf = mk({ SWAY: 1 }), openS = mk({ SEE: 1 }), openL = mk({ SEE: 1, SWAY: 1 }), sh = raw(SH_VS, SH_FS, { uUnit: { value: b.unit } }, { side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 3 }); this.mats.push(sh); const names = this.md.raw.names, by: number[][] = names.map(() => []); this.inst.forEach((p, i) => by[p.n].push(i)); this.typeOf = new Uint16Array(this.inst.length); this.buildData(b);
    names.forEach((name, n) => { const h = b.head.props[name], c = by[n].length; if (!h) throw new Error('prop ' + name); if (!c) return; const lf = !!h.leafy, t: Type = { name, tree: !!h.tree, leafy: lf, fade: h.fade, rad: h.r, h0: h.h0, h1: h.h1, inst: by[n], lods: h.l.map((l: number[]) => new Batch(b, l, lf ? leaf : solid, c, L_MAIN, lf ? 20 : 10)), open: new Batch(b, h.l[0], lf ? openL : openS, Math.min(c, 48), L_MAIN, 30), still: new Batch(b, h.l[Math.min(1, h.l.length - 1)], sh, c, L_STATIC), move: new Batch(b, h.l[0], sh, Math.min(c, 24), L_SHADOW) }; for (const q of [...t.lods, t.open]) this.sets[0].add(q.mesh); this.sets[1].add(t.move.mesh); this.sets[2].add(t.still.mesh); for (const i of t.inst) this.typeOf[i] = this.types.length; this.types.push(t); }); this.stills(); this.shade(b);
  }
  private color(p: Inst, i: number): THREE.Vector3 {
    const L = this.look, name = this.md.raw.names[p.n], h = ((Math.imul(i + 1, 2654435761) >>> 8) & 1023) / 1023, g = ((Math.imul(i + 7, 40503) >>> 4) & 255) / 255, pick = (a: string[], k = h) => a[Math.min(a.length - 1, Math.floor(k * a.length))], v = .90 + .20 * g; if (/^(oak|birch|bush_g|hedge)/.test(name)) { const pat = vn(p.x * .016, p.z * .016, 31) * .55 + h * .45; let k = pat * .999; const main = L.leaf.slice(0, 4), odd = L.leaf.slice(4); if (odd.length && h > (name === 'hedge' ? 2 : .86)) return lin(odd[Math.floor(g * odd.length) % odd.length], v); k = Math.min(.999, Math.max(0, (k - .2) * 1.6)); const c = lin(pick(main, k), v); if (/^birch/.test(name)) c.multiply(new THREE.Vector3(1.12, 1.08, .8)); return c; }
    if (/^spruce/.test(name)) return lin(pick(L.pine), v); if (/^palm/.test(name)) return lin(pick(L.palm), v); if (/^(bush_d|reeds|twigs|deadtree)/.test(name)) return lin(pick(L.dry), v); if (/^rock/.test(name)) return lin(L.rock, .88 + .22 * g); if (name === 'truck' && TRUCK[this.md.raw.id]) return lin(TRUCK[this.md.raw.id], v); const t = p.tint >= 0 ? p.tint : i; return lin(L.paint[t % L.paint.length], .94 + .10 * g);
  }
  private buildData(b: Bank) {
    const n = this.inst.length, d = this.data = new Float32Array(n * 12), w = this.md.world; const tilt = /^(jersey|sandbags|car|car2|truck|rubble|rubble_m|haybale|crate|pallets|hedgehog)/, qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), nn = new THREE.Vector3(); void b;
    this.inst.forEach((p, i) => { const name = this.md.raw.names[p.n], o = i * 12; qa.setFromAxisAngle(UP, p.yaw); let y = p.y; if (/^(wall_|fence_w|hedge)$|^wall_|^hedge$/.test(name)) { const cx = Math.cos(p.yaw) * 2.8 * p.s, cz = -Math.sin(p.yaw) * 2.8 * p.s, a = w.height(p.x + cx, p.z + cz), e = w.height(p.x - cx, p.z - cz); qb.setFromAxisAngle(nn.set(0, 0, 1), Math.atan2(a - e, 5.6 * p.s)); qa.multiply(qb); y = Math.min((a + e) / 2, w.height(p.x, p.z) + .1); } else if (tilt.test(name)) { const a = w.normal(p.x, p.z, [0, 1, 0]); nn.set(a[0], a[1], a[2]); qb.setFromUnitVectors(UP, nn); qa.premultiply(qb); }
      d[o] = p.x; d[o + 1] = y; d[o + 2] = p.z; d[o + 3] = p.s; d[o + 4] = qa.x; d[o + 5] = qa.y; d[o + 6] = qa.z; d[o + 7] = qa.w; const c = this.color(p, i); d[o + 8] = c.x; d[o + 9] = c.y; d[o + 10] = c.z; d[o + 11] = 1; }); this.base = d.slice();
  }
  /** everything that stands still throws its shadow into one picture */
  private stills() { const moving = new Set(this.anim.map(a => a.i)); for (const t of this.types) { t.still.begin(); if (!/^(rails|bush|twigs|reeds)/.test(t.name)) for (const i of t.inst) { const o = i * 12, m = Math.max(Math.abs(this.data[o]), Math.abs(this.data[o + 2])); if (this.data[o + 3] < .01 || moving.has(i) || m > 400) continue; t.still.push(this.data, o); } t.still.end(); } }
  /** soft dark ground around everything, as seen from above */
  private shade(b: Bank) {
    const n = 1024, W = this.md.raw.small ? 2 * this.md.raw.half + 60 : 768, img = new Uint8Array(n * n).fill(255), k = n / W, props = this.md.info.boxes; const spot = (x: number, z: number, hx: number, hz: number, yaw: number, s: number, soft: number) => { const c = Math.cos(yaw), q = Math.sin(yaw), R = Math.hypot(hx, hz) + soft, i0 = Math.max(0, Math.floor((x - R + W / 2) * k)), i1 = Math.min(n - 1, Math.ceil((x + R + W / 2) * k)), j0 = Math.max(0, Math.floor((z - R + W / 2) * k)), j1 = Math.min(n - 1, Math.ceil((z + R + W / 2) * k)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const dx = (i + .5) / k - W / 2 - x, dz = (j + .5) / k - W / 2 - z, u = Math.abs(dx * c - dz * q) - hx, v = Math.abs(dx * q + dz * c) - hz, d = Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(0, Math.max(u, v)), t = Math.min(1, Math.max(0, 1 - d / soft)); if (t <= 0) continue; const o = j * n + i; img[o] = Math.round(img[o] * (1 - s * t * t * (3 - 2 * t) * .92)); } };
    this.inst.forEach((p, i) => { if (Math.max(Math.abs(p.x), Math.abs(p.z)) > W / 2 + 8) return; const name = this.md.raw.names[p.n], h = b.head.props[name]; if (!h?.shade) return; const y = this.md.world.height(p.x, p.z); if (Math.abs(this.base[i * 12 + 1] - y) > 2.5) return; if (h.tree) { spot(p.x, p.z, h.r * p.s * .35, h.r * p.s * .35, 0, h.shade * .75, h.r * p.s * .75); spot(p.x, p.z, .1, .1, 0, .45, 1.3); } else if (h.leafy || /^rock|^rubble/.test(name)) spot(p.x, p.z, h.r * p.s * .45, h.r * p.s * .45, 0, h.shade, h.r * p.s * .75); else for (const c of props) { if (c[8] === i && c[1] - c[4] < y + 1.5) spot(c[0], c[2], c[3], c[5], c[6], h.shade, Math.min(2.6, .7 + c[4] * .5)); } });
    const t = this.ao = new THREE.DataTexture(img, n, n, THREE.RedFormat, THREE.UnsignedByteType); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; G.uAOT.value = t; G.uAOP.value.set(1 / W, .5, 0, 0);
  }
  /** a tank or a shell destroyed instance i */
  break(i: number, vx: number, vz: number, instant = false) {
    if (this.state[i]) return; this.state[i] = 1; const name = this.md.raw.names[this.inst[i].n], o = i * 12, d = this.data; if (GONE.test(name)) d[o + 3] = .0001; else if (FALL.test(name)) { let l = Math.hypot(vx, vz); if (l < .5) { const a = i * 2.4; vx = Math.sin(a); vz = Math.cos(a); l = 1; } this.anim.push({ i, t: instant ? 9 : 0, ax: vz / l, az: -vx / l, k: 1.45 + .1 * Math.sin(i) }); } else { d[o + 11] = /^car/.test(name) ? .42 : /^(hedge|fence)/.test(name) ? .14 : .26; d[o + 1] -= .02; for (let k = 8; k < 11; k++) d[o + k] *= .85; } this.changed(i);
  }
  private late = false; private changed(i: number) { const o = i * 12, t = this.types[this.typeOf[i]], r = Math.max(t.rad, t.h1) * this.base[o + 3] * 1.6 + 2; this.pipe.dirty(this.base[o], this.base[o + 1] + t.h1 * .4, this.base[o + 2], r); this.late = true; }
  reset() { this.state.fill(0); this.anim.length = 0; this.data.set(this.base); this.stills(); this.pipe.renew(); }
  /** buildings between the camera and the followed vehicle dissolve */ setCut(on: boolean) { this.cutting = on; }
  private qa = new THREE.Quaternion(); private qb = new THREE.Quaternion(); private ax = new THREE.Vector3();
  private tick = 0; private lp = new THREE.Vector3(1e9, 0, 0); private lq = new THREE.Quaternion(); private lf = 0; private fell = false;
  update(cam: THREE.PerspectiveCamera, dt: number) {
    for (let k = this.anim.length - 1; k >= 0; k--) { const a = this.anim[k]; a.t += dt; const u = Math.min(1, a.t / 1.15); let e = u * u * (2.2 - 1.2 * u); if (u >= 1) e = 1 - .05 * Math.exp(-(a.t - 1.15) * 5) * Math.sin((a.t - 1.15) * 16); const o = a.i * 12; this.ax.set(a.ax, 0, a.az); this.qa.setFromAxisAngle(this.ax, e * a.k); this.qb.set(this.base[o + 4], this.base[o + 5], this.base[o + 6], this.base[o + 7]); this.qa.multiply(this.qb); this.data[o + 4] = this.qa.x; this.data[o + 5] = this.qa.y; this.data[o + 6] = this.qa.z; this.data[o + 7] = this.qa.w; this.data[o + 1] = this.base[o + 1] - .1 * e; if (a.t > 2.6) { this.anim.splice(k, 1); this.changed(a.i); } } if (this.late) { this.late = false; this.stills(); }
    const p = this.v.setFromMatrixPosition(cam.matrixWorld), d = this.data, S = G.uSee.value, cut = G.uCut.value.y > 0 && this.cutting, q = this.pipe.q; this.fr.setFromProjectionMatrix(this.pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const zoom = Math.max(1, 46 / cam.fov * .75), K = (q.name === 'light' ? .62 : q.name === 'low' ? .8 : q.name === 'medium' ? 1 : 1.35) * zoom, sx = S.x - p.x, sy = S.y - p.y, sz = S.z - p.z, sl = Math.max(.01, sx * sx + sy * sy + sz * sz);
    /* the light levels sort half of the kinds in one picture and half in the next, unless the view jumps */ const calm = q.lean && p.distanceToSquared(this.lp) < 1.2 && Math.abs(cam.quaternion.dot(this.lq)) > .99953 && Math.abs(cam.fov - this.lf) < .8, turn = this.tick++ & 1; this.lp.copy(p); this.lq.copy(cam.quaternion); this.lf = cam.fov; const slack = q.lean ? .06 : 0;
    for (let ti = 0; ti < this.types.length; ti++) {
      if (calm && (ti & 1) !== turn) continue; const t = this.types[ti]; for (const b of t.lods) b.begin(); t.open.begin(); const rad = Math.max(t.rad, t.h1 * .5), L1 = (t.tree ? 52 : Math.max(24, rad * 8)) * K, L2 = (t.tree ? 135 : Math.max(80, rad * 22)) * K, F = t.fade * Math.max(1, zoom * .8) * (t.leafy && !t.tree ? .55 + .45 * K : 1), F0 = F * .86, last = t.lods.length - 1;
      for (const i of t.inst) { const o = i * 12, s = d[o + 3]; if (s < .01) continue; const dx = d[o] - p.x, dz = d[o + 2] - p.z, D2 = dx * dx + dz * dz; if (D2 > F * F) continue; const c = this.sph.center.set(d[o], d[o + 1] + (t.h0 + t.h1) * .5 * s, d[o + 2]), D = Math.sqrt(D2), r = this.sph.radius = rad * s * 1.35 + D * slack; if (!this.fr.intersectsSphere(this.sph)) continue;
        if (D < 60) { let open = cut && !t.leafy && D < rad * s + G.uCut.value.x + 2; if (t.leafy) { if (D < r + 5) open = true; else if (S.w > .5) { const qx = c.x - p.x, qy = c.y - p.y, qz = c.z - p.z, e = Math.min(1, Math.max(0, (qx * sx + qy * sy + qz * sz) / sl)), ex = qx - sx * e, ey = qy - sy * e, ez = qz - sz * e; open = ex * ex + ey * ey + ez * ez < (r + 4) * (r + 4); } } else if (!open && S.w > .5 && D2 < sl) { const h = rad * s + 4.2, qx = c.x - p.x, qy = c.y - p.y, qz = c.z - p.z, e = Math.min(1, Math.max(0, (qx * sx + qy * sy + qz * sz) / sl)), ex = qx - sx * e, ey = qy - sy * e, ez = qz - sz * e; open = ex * ex + ey * ey + ez * ez < h * h; } if (open) { t.open.push(d, o); continue; } }
        const l = D < L1 ? 0 : D < L2 ? 1 : 2; t.lods[Math.min(l, last)].push(d, o, D > F0 ? Math.max(.02, 1 - (D - F0) / (F - F0)) : 1); }
      for (const b of t.lods) b.end(); t.open.end();
    }
    if (this.anim.length || this.fell) { this.fell = this.anim.length > 0; for (const t of this.types) t.move.begin(); for (const a of this.anim) this.types[this.typeOf[a.i]].move.push(d, a.i * 12); for (const t of this.types) t.move.end(); }
  }
  dispose() { for (const t of this.types) { t.lods.forEach(b => b.dispose()); t.open.dispose(); t.still.dispose(); t.move.dispose(); } this.mats.forEach(m => m.dispose()); if (this.ao) { this.ao.dispose(); } }
}
