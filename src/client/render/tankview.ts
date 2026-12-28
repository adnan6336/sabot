import * as THREE from 'three';
import { L_SHADOW } from './globals';
import { Bank, loadBank } from './lowmodels';
import { makeArmourMaterials, makeTankMaterials, TankTex } from './tankmat';
import { HULLS, TankId } from '../../shared/tanks';

interface WheelDef { p: [number, number, number]; r: number; k: 'road' | 'idler' | 'drive'; s: number; steer?: number }
interface TrackDef { x: number; w: number; idler: number[]; sprocket: number[]; road: number[]; ry: number; rr: number; th: number; pitch: number; links: number }
export interface TankModel { id: string; bank: Bank; lods: THREE.BufferGeometry[]; link: [number, number][] | null; dec: THREE.BufferGeometry; bones: [string, number, [number, number, number]][]; wheels: WheelDef[]; track: TrackDef | null; decals: { node: string; name: string; c: number[]; u: number[]; v: number[] }[] }
let bank: Promise<Bank> | null = null; const models = new Map<string, Promise<TankModel>>(); export const tankBank = () => bank ??= loadBank('tanks.low');
const part = (b: Bank, r: [number, number]) => { const g = new THREE.BufferGeometry(); g.setAttribute('a0', b.a0); g.setAttribute('a1', b.a1); g.setAttribute('a2', b.a2); g.setIndex(b.index); g.setDrawRange(r[0], r[1]); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); return g; };
/** quads for the emblem and the three digits of the number */
function stickers(h: any): THREE.BufferGeometry {
  const P: number[] = [], N: number[] = [], D: number[] = []; for (const d of (h.decals as TankModel['decals']).slice(0, 5)) { const b = d.node === 'turret' ? 1 : 0, u = d.u, v = d.v, n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(n[0], n[1], n[2]) || 1, num = d.name.startsWith('num'), k = num ? 3 : 1, at = (x: number, y: number) => [0, 1, 2].map(i => d.c[i] + u[i] * x + v[i] * y + n[i] * .034); for (let i = 0; i < 3; i++) n[i] /= l;
    for (let i = 0; i < k; i++) { const x0 = num ? -1 + i * 2 / 3 : -1.12, x1 = num ? x0 + 2 / 3 : 1.12, y = num ? 1.12 : 1.12, q = [[x0, -y, 0, 1], [x1, -y, 1, 1], [x1, y, 1, 0], [x0, y, 0, 0]]; for (const j of [0, 1, 2, 0, 2, 3]) { const e = q[j], m = num ? .19 + e[2] * .62 : .02 + e[2] * .96; P.push(...at(e[0], e[1])); N.push(...n); D.push(b, num ? i + 1 : 0, m, .02 + e[3] * .96); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aD', new THREE.Float32BufferAttribute(D, 4)); return g;
}
export function loadTank(id: string): Promise<TankModel> {
  let m = models.get(id); if (m) return m; m = (async () => { const b = await tankBank(), h = b.head.tanks[id]; if (h.track) h.track.links = trackPath(h.track, null, null, 0); return { id, bank: b, lods: h.l.map((r: [number, number]) => part(b, r)), link: h.link, dec: stickers(h), bones: h.bones, wheels: h.wheels, track: h.track, decals: h.decals } as TankModel; })(); m.catch(() => models.delete(id)); models.set(id, m); return m;
}

// ---- track path -----------------------------------------------------------
const PZ = new Float32Array(160), PY = new Float32Array(160), PS = new Float32Array(160), cz = new Float32Array(16), cy = new Float32Array(16), cr = new Float32Array(16), an = new Float32Array(16);
/** fills out[(y,z,cos,sin)*links]; offs = vertical wheel travel front->rear. Returns link count when out is null */
export function trackPath(t: TrackDef, offs: Float32Array | null, out: Float32Array | null, scroll: number): number {
  const fr = t.idler[0] > t.sprocket[0] ? t.idler : t.sprocket, re = fr === t.idler ? t.sprocket : t.idler, n = t.road.length + 2; const road = t.road;
  cz[0] = fr[0]; cy[0] = fr[1]; cr[0] = fr[2] + t.th;
  for (let i = 0; i < road.length; i++) { cz[i + 1] = road[i]; cy[i + 1] = t.ry + (offs ? offs[i] : 0); cr[i + 1] = t.rr + t.th; }
  cz[n - 1] = re[0]; cy[n - 1] = re[1]; cr[n - 1] = re[2] + t.th;
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, dz = cz[j] - cz[i], dy = cy[j] - cy[i], L = Math.hypot(dz, dy); an[i] = Math.atan2(dy, dz) + Math.acos(Math.max(-1, Math.min(1, (cr[i] - cr[j]) / L))); }
  let c = 0; const TAU = Math.PI * 2;
  for (let i = 0; i < n; i++) {
    const a0 = an[(i + n - 1) % n]; let a1 = an[i]; while (a1 > a0) a1 -= TAU; while (a1 < a0 - TAU) a1 += TAU; let sw = a0 - a1;
    if (sw > Math.PI * 1.75) { const m = (a0 + a1 + TAU) / 2; PZ[c] = cz[i] + Math.cos(m) * cr[i]; PY[c++] = cy[i] + Math.sin(m) * cr[i]; continue; }
    const m = Math.max(1, Math.min(14, Math.ceil(sw / 0.24))); for (let q = 0; q <= m; q++) { const a = a0 - sw * q / m; PZ[c] = cz[i] + Math.cos(a) * cr[i]; PY[c++] = cy[i] + Math.sin(a) * cr[i]; }
  }
  // sagging top run
  const z0 = PZ[c - 1], y0 = PY[c - 1], z1 = PZ[0], y1 = PY[0]; for (let i = 1; i < 10; i++) { const k = i / 10; PZ[c] = z0 + (z1 - z0) * k; PY[c++] = y0 + (y1 - y0) * k - Math.abs(Math.sin(k * Math.PI * 3)) * .022 - Math.sin(k * Math.PI) * .012; }
  PZ[c] = PZ[0]; PY[c++] = PY[0]; PS[0] = 0; for (let i = 1; i < c; i++) PS[i] = PS[i - 1] + Math.hypot(PZ[i] - PZ[i - 1], PY[i] - PY[i - 1]);
  const tot = PS[c - 1]; if (!out) return Math.round(tot / t.pitch);
  const N = t.links, st = tot / N; let f = ((scroll / t.pitch) % 1 + 1) % 1, k = 0, o = 0;
  const at = (s: number) => { while (k > 0 && PS[k] > s) k--; while (k < c - 2 && PS[k + 1] < s) k++; return (s - PS[k]) / (PS[k + 1] - PS[k] + 1e-9); };
  for (let i = 0; i < N; i++) {
    const s = (i + f) * st; let a = s - st * .5, b = s + st * .5; if (a < 0) a += tot; if (b > tot) b -= tot;
    let h = at(a); const za = PZ[k] + (PZ[k + 1] - PZ[k]) * h, ya = PY[k] + (PY[k + 1] - PY[k]) * h; h = at(b); const zb = PZ[k] + (PZ[k + 1] - PZ[k]) * h, yb = PY[k] + (PY[k + 1] - PY[k]) * h; const L = Math.hypot(zb - za, yb - ya) + 1e-9;
    h = at(s); out[o++] = PY[k] + (PY[k + 1] - PY[k]) * h; out[o++] = PZ[k] + (PZ[k + 1] - PZ[k]) * h; out[o++] = (za - zb) / L; out[o++] = (ya - yb) / L;
  }
  return N;
}

export interface Pose { x: number; y: number; z: number; q: THREE.Quaternion; turret: number; gun: number; recoil: number; trackL: number; trackR: number; rws: number; sight: number; steer: number; /** size: the giants among the robots */ k: number }
export const newPose = (): Pose => ({ x: 0, y: 0, z: 0, q: new THREE.Quaternion(), turret: 0, gun: 0, recoil: 0, trackL: 0, trackR: 0, rws: 0, sight: 0, steer: 0, k: 1 });
const M = (o: Float32Array, i: number, p: Float32Array, pi: number, tx: number, ty: number, tz: number, ax: number, ay: number) => { // o[i] = p * T * Ry(ay) * Rx(ax)
  const ca = Math.cos(ay), sa = Math.sin(ay), cb = Math.cos(ax), sb = Math.sin(ax); i *= 12; pi *= 12;
  for (let r = 0; r < 3; r++) { const a = p[pi + r * 4], b = p[pi + r * 4 + 1], c = p[pi + r * 4 + 2], d = p[pi + r * 4 + 3]; const X = a * ca - c * sa, Z = a * sa + c * ca; o[i + r * 4] = X; o[i + r * 4 + 1] = b * cb + Z * sb; o[i + r * 4 + 2] = Z * cb - b * sb; o[i + r * 4 + 3] = a * tx + b * ty + c * tz + d; }
};

/** a star of eight rays around a dark hexagon; w: 0 bare metal, 1 rim, 2 dent */
const STAR = (() => { const p: number[] = [], f = (a: number, r: number, z: number, w: number) => p.push(Math.cos(a) * r, Math.sin(a) * r, z, w), T = Math.PI * 2; for (let i = 0; i < 8; i++) { const a = i / 8 * T, r = 1 - .28 * (i % 2) - .12 * (i % 3); f(a - .30, .56, 0, 0); f(a + .02, r, 0, 0); f(a + .30, .56, 0, 0); } for (const [n, r, z, w] of [[8, .60, 1, 1], [6, .42, 2, 2]]) for (let i = 1; i < n - 1; i++) { f(0, r, z, w); f(i / n * T, r, z, w); f((i + 1) / n * T, r, z, w); } return new THREE.Float32BufferAttribute(p, 4); })();
export class TankView {
  root = new THREE.Group(); mats: ReturnType<typeof makeTankMaterials>; body: THREE.Mesh; bodyS: THREE.Mesh; link: THREE.Mesh | null = null; linkS: THREE.Mesh | null = null; dec: THREE.Mesh; linkGeo: THREE.InstancedBufferGeometry[] = []; iL: THREE.InstancedBufferAttribute | null = null; private scars: THREE.Mesh | null = null; private iP!: THREE.InstancedBufferAttribute; private iN!: THREE.InstancedBufferAttribute; private scarN = 0;
  private alt: Record<string, { main: THREE.Material; link: THREE.Material }> = {};
  /** garage only: paint, armour chart or x-ray */
  skin(k: 'paint' | 'plates' | 'xray', u: THREE.ShaderMaterialParameters['uniforms'] = {}) { const m = k === 'paint' ? this.mats : this.alt[k] ??= makeArmourMaterials(this.mats.u, u as any, k === 'xray'); this.body.material = m.main; if (this.link) this.link.material = m.link; this.plain = k === 'paint'; this.dec.visible = this.plain && this.body.visible; }
  private plain = true; lod = -1; offs = new Float32Array(20); offN: number; bones: Float32Array; visible = true;
  constructor(public model: TankModel, tex: TankTex, low = false) {
    void low; const B = model.bank; this.mats = makeTankMaterials(tex, B.unit); this.bones = this.mats.u.uBones.value as Float32Array; this.offN = model.track ? model.track.road.length : 4; const rest = this.mats.u.uRest.value as THREE.Vector3[]; model.bones.forEach((b, i) => rest[i].fromArray(b[2]));
    this.body = new THREE.Mesh(model.lods[0], this.mats.main); this.bodyS = new THREE.Mesh(model.lods[1], this.mats.shadow); this.bodyS.layers.set(L_SHADOW); this.dec = new THREE.Mesh(model.dec, this.mats.decal); this.dec.renderOrder = 60; this.root.add(this.body, this.bodyS, this.dec);
    if (model.track && model.link) {
      const n = model.track.links; this.iL = new THREE.InstancedBufferAttribute(new Float32Array(n * 8), 4); this.iL.setUsage(THREE.DynamicDrawUsage); const s = new Float32Array(n * 2).fill(model.track.x); s.fill(-model.track.x, n); const iS = new THREE.InstancedBufferAttribute(s, 1);
      for (const r of model.link) { const q = new THREE.InstancedBufferGeometry(); q.setAttribute('a0', B.a0); q.setAttribute('a1', B.a1); q.setAttribute('a2', B.a2); q.setIndex(B.index); q.setDrawRange(r[0], r[1]); q.setAttribute('iL', this.iL); q.setAttribute('iS', iS); q.instanceCount = n * 2; q.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); this.linkGeo.push(q); }
      this.link = new THREE.Mesh(this.linkGeo[0], this.mats.link); this.linkS = new THREE.Mesh(this.linkGeo[1], this.mats.linkShadow); this.linkS.layers.set(L_SHADOW); this.root.add(this.link, this.linkS);
    }
    for (const m of [this.body, this.bodyS, this.link, this.linkS, this.dec]) if (m) { m.frustumCulled = false; m.matrixAutoUpdate = false; } this.root.matrixAutoUpdate = false; this.setLod(0);
  }
  setLod(l: number) { if (l === this.lod) return; this.lod = l; this.body.geometry = this.model.lods[Math.min(l, 2)]; this.bodyS.geometry = this.model.lods[Math.max(1, Math.min(l, 2))]; if (this.link) { this.link.geometry = this.linkGeo[l > 0 ? 1 : 0]; this.link.visible = this.linkS!.visible = false; } }
  /** far away the tracks are part of the body */
  show(main: boolean, shadow: boolean) { this.body.visible = main; this.dec.visible = main && this.plain && this.lod < 2 && !this.faded; if (this.scars) this.scars.visible = main && this.lod < 2 && this.scarN > 0 && !this.faded; if (this.link) this.link.visible = main && this.lod < 2; this.bodyS.visible = shadow; if (this.linkS) this.linkS.visible = shadow && this.lod < 2; }
  private faded = false;
  /** 0 = out of sight, 1 = there; in between the picture is made of dots */
  fade(k: number) { (this.mats.u.uState.value as THREE.Vector4).y = k; const f = k < .999; if (f === this.faded || !this.plain) return; this.faded = f; this.body.material = f ? this.mats.mainF : this.mats.main; if (this.link) this.link.material = f ? this.mats.linkF : this.mats.link; }
  setEmblem(cell: number) { this.mats.u.uCell.value = cell; }
  /** a hit leaves a mark on the plate that lies closest to it; the ninth one covers the oldest */
  scar(node: number, p: number[], size: number) {
    if (!this.scars) { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', STAR); this.iP = new THREE.InstancedBufferAttribute(new Float32Array(32), 4); this.iN = new THREE.InstancedBufferAttribute(new Float32Array(32), 4); g.setAttribute('iP', this.iP); g.setAttribute('iN', this.iN); g.instanceCount = 0; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4); this.scars = new THREE.Mesh(g, this.mats.scar); this.scars.frustumCulled = false; this.scars.matrixAutoUpdate = false; this.scars.renderOrder = 50; this.root.add(this.scars); }
    let best = 1e9, nx = 0, ny = 1, nz = 0; for (const a of HULLS[this.model.id as TankId].armor as number[][]) { if (a[0] !== node || a[4] === 2) continue; const e = [a[9] - a[6], a[10] - a[7], a[11] - a[8]], f = [a[12] - a[6], a[13] - a[7], a[14] - a[8]], n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], l = Math.hypot(n[0], n[1], n[2]) || 1, h = Math.abs((p[0] - a[6]) * n[0] + (p[1] - a[7]) * n[1] + (p[2] - a[8]) * n[2]) / l, cx = (a[6] + a[9] + a[12]) / 3 - p[0], cy = (a[7] + a[10] + a[13]) / 3 - p[1], cz = (a[8] + a[11] + a[14]) / 3 - p[2], d = h * 6 + Math.hypot(cx, cy, cz) * .15; if (d < best) { best = d; nx = n[0] / l; ny = n[1] / l; nz = n[2] / l; if (nx * p[0] + ny * (p[1] - (node ? 0 : 1)) + nz * p[2] * .4 < 0) { nx = -nx; ny = -ny; nz = -nz; } } }
    const i = this.scarN++ % 8; this.iP.setXYZW(i, p[0], p[1], p[2], node); this.iN.setXYZW(i, nx, ny, nz, size); this.iP.needsUpdate = this.iN.needsUpdate = true; (this.scars.geometry as THREE.InstancedBufferGeometry).instanceCount = Math.min(8, this.scarN); this.scars.visible = this.body.visible;
  }
  heal() { this.scarN = 0; if (this.scars) this.scars.visible = false; }
  /** full pose; trackDetail recomputes the link path */
  update(p: Pose, trackDetail: boolean) {
    const b = this.bones, B = this.model.bones, { x, y, z, w } = p.q; const xx = x * x, yy = y * y, zz = z * z;
    b[0] = 1 - 2 * (yy + zz); b[1] = 2 * (x * y - z * w); b[2] = 2 * (x * z + y * w); b[3] = p.x; b[4] = 2 * (x * y + z * w); b[5] = 1 - 2 * (xx + zz); b[6] = 2 * (y * z - x * w); b[7] = p.y; b[8] = 2 * (x * z - y * w); b[9] = 2 * (y * z + x * w); b[10] = 1 - 2 * (xx + yy); b[11] = p.z; if (p.k !== 1) for (const i of [0, 1, 2, 4, 5, 6, 8, 9, 10]) b[i] *= p.k;
    const o = (i: number, k: number) => { const par = B[i][1]; return B[i][2][k] - B[par][2][k]; };
    M(b, 1, b, 0, o(1, 0), o(1, 1), o(1, 2), 0, p.turret); M(b, 2, b, 1, o(2, 0), o(2, 1), o(2, 2), -p.gun, 0); M(b, 3, b, 2, 0, 0, -p.recoil, 0, 0); M(b, 4, b, B[4][1], o(4, 0), o(4, 1), o(4, 2), 0, p.rws); M(b, 5, b, B[5][1], o(5, 0), o(5, 1), o(5, 2), 0, p.sight);
    const W = this.model.wheels, half = W.length / 2; let ri = 0;
    for (let i = 0; i < W.length; i++) { const wd = W[i]; if (i === half) ri = 0; const L = wd.p[0] > 0; let off = 0; if (wd.k === 'road') off = this.offs[(L ? 0 : this.offN) + ri++]; const d = L ? p.trackL : p.trackR; M(b, 6 + i, b, 0, wd.p[0], wd.p[1] + off, wd.p[2], d / wd.r, wd.steer ? p.steer * wd.steer : 0); }
    if (this.iL && trackDetail) { const n = this.model.track!.links, a = this.iL.array as Float32Array; trackPath(this.model.track!, this.offs.subarray(0, this.offN), a.subarray(0, n * 4), -p.trackL); trackPath(this.model.track!, this.offs.subarray(this.offN, this.offN * 2), a.subarray(n * 4), -p.trackR); this.iL.needsUpdate = true; }
  }
  /** place the turret on its own after a catastrophic explosion; gun and sight follow it */
  freeTurret(x: number, y: number, z: number, q: THREE.Quaternion) {
    const b = this.bones, B = this.model.bones, xx = q.x * q.x, yy = q.y * q.y, zz = q.z * q.z; b[12] = 1 - 2 * (yy + zz); b[13] = 2 * (q.x * q.y - q.z * q.w); b[14] = 2 * (q.x * q.z + q.y * q.w); b[15] = x; b[16] = 2 * (q.x * q.y + q.z * q.w); b[17] = 1 - 2 * (xx + zz); b[18] = 2 * (q.y * q.z - q.x * q.w); b[19] = y; b[20] = 2 * (q.x * q.z - q.y * q.w); b[21] = 2 * (q.y * q.z + q.x * q.w); b[22] = 1 - 2 * (xx + yy); b[23] = z;
    const o = (i: number, k: number) => B[i][2][k] - B[B[i][1]][2][k]; M(b, 2, b, 1, o(2, 0), o(2, 1), o(2, 2), .12, 0); M(b, 3, b, 2, 0, 0, 0, 0, 0); for (const i of [4, 5]) M(b, i, b, B[i][1], o(i, 0), o(i, 1), o(i, 2), 0, 0);
  }
  /** world position of a point given in a bone's local frame */
  point(bone: number, x: number, y: number, z: number, out: THREE.Vector3) { const b = this.bones, i = bone * 12; return out.set(b[i] * x + b[i + 1] * y + b[i + 2] * z + b[i + 3], b[i + 4] * x + b[i + 5] * y + b[i + 6] * z + b[i + 7], b[i + 8] * x + b[i + 9] * y + b[i + 10] * z + b[i + 11]); }
  dir(bone: number, x: number, y: number, z: number, out: THREE.Vector3) { const b = this.bones, i = bone * 12; return out.set(b[i] * x + b[i + 1] * y + b[i + 2] * z, b[i + 4] * x + b[i + 5] * y + b[i + 6] * z, b[i + 8] * x + b[i + 9] * y + b[i + 10] * z); }
  dispose() { for (const k in this.alt) { this.alt[k].main.dispose(); this.alt[k].link.dispose(); } const m = this.mats; for (const x of [m.main, m.link, m.mainF, m.linkF, m.shadow, m.linkShadow, m.decal, m.scar]) x.dispose(); for (const g of [...this.linkGeo, ...(this.scars ? [this.scars.geometry] : [])]) { g.index = null; for (const k of ['a0', 'a1', 'a2', 'position']) if (g.getAttribute(k)) g.deleteAttribute(k); g.dispose(); } }
}
