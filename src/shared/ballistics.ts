import { clamp, mtv, Rng, sat, V3 } from './math';
import type { Frame } from './physics';
import { AmmoKind, Derived, HULLS, TankId } from './tanks';

export const enum Res { Pen, Block, Rico, Era, Splash, Aps, Spaced, Miss }
export const RES_NAME = ['Penetration', 'Blocked', 'Ricochet', 'Reactive armour', 'Blast damage', 'Intercepted', 'Stopped by side armour', 'Same team, no damage', 'Just deployed, protected'];
export const KINDS = ['engine', 'trans', 'fuel', 'ammo', 'driver', 'gunner', 'commander', 'breech', 'ring', 'optics', 'trackL', 'trackR'] as const; export type Kind = typeof KINDS[number];
export const KIND_NAME: Record<Kind, string> = { engine: 'Engine', trans: 'Transmission', fuel: 'Fuel', ammo: 'Ammunition', driver: 'Driver', gunner: 'Gunner', commander: 'Commander', breech: 'Gun breech', ring: 'Turret drive', optics: 'Optics', trackL: 'Left track', trackR: 'Right track' };
export const ZONE_NAME: Record<string, string> = { UFP: 'Upper glacis', LFP: 'Lower plate', HS: 'Hull side', HR: 'Hull rear', HT: 'Hull deck', HB: 'Belly', SK: 'Side skirt', FND: 'Fender', TF: 'Turret cheek', TS: 'Turret side', TR: 'Turret rear', TT: 'Turret roof', TB: 'Turret ring', GM: 'Gun mantlet', CUP: 'Cupola' };

interface Mesh { n: number; node: Uint8Array; zone: Uint8Array; ke: Float32Array; ce: Float32Array; kind: Uint8Array; grp: Int8Array; v: Float64Array; nr: Float64Array; zones: string[]; mods: { node: number; kind: number; c: V3; h: V3; hp: number }[] }
const meshes = new Map<TankId, Mesh>();
export function armorMesh(id: TankId): Mesh {
  let m = meshes.get(id); if (m) return m; const H = HULLS[id], A = H.armor, n = A.length; m = { n, node: new Uint8Array(n), zone: new Uint8Array(n), ke: new Float32Array(n), ce: new Float32Array(n), kind: new Uint8Array(n), grp: new Int8Array(n), v: new Float64Array(n * 9), nr: new Float64Array(n * 3), zones: H.zones, mods: [] };
  A.forEach((a, i) => { m!.node[i] = a[0]; m!.zone[i] = a[1]; m!.ke[i] = a[2]; m!.ce[i] = a[3]; m!.kind[i] = a[4]; m!.grp[i] = a[5]; const p = a.slice(6); const e1 = [p[3] - p[0], p[4] - p[1], p[5] - p[2]], e2 = [p[6] - p[0], p[7] - p[1], p[8] - p[2]]; m!.v.set([p[0], p[1], p[2], ...e1, ...e2], i * 9); const c = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], l = Math.hypot(c[0], c[1], c[2]) || 1; m!.nr.set([c[0] / l, c[1] / l, c[2] / l], i * 3); });
  for (const q of H.modules) m.mods.push({ node: q[0] as number, kind: KINDS.indexOf(q[1] as Kind), c: [q[2], q[3], q[4]] as V3, h: [q[5], q[6], q[7]] as V3, hp: q[8] as number });
  const t = H.track; for (const s of [1, -1]) m.mods.push({ node: 0, kind: s > 0 ? 10 : 11, c: [s * t.x, .44, (t.z0 + t.z1) / 2], h: [t.w / 2, .44, (t.z1 - t.z0) / 2 + .36], hp: H.wheeled ? 210 : 165 });
  meshes.set(id, m); return m;
}
export interface ArmorHit { t: number; i: number; cos: number }
const lo: V3[] = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], ld: V3[] = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; const pool: ArmorHit[] = Array.from({ length: 64 }, () => ({ t: 0, i: 0, cos: 0 }));
function localRays(f: Frame, o: V3, d: V3) { mtv(f.h, o[0] - f.ho[0], o[1] - f.ho[1], o[2] - f.ho[2], lo[0]); mtv(f.h, d[0], d[1], d[2], ld[0]); mtv(f.t, o[0] - f.to[0], o[1] - f.to[1], o[2] - f.to[2], lo[1]); mtv(f.t, d[0], d[1], d[2], ld[1]); mtv(f.g, o[0] - f.go[0], o[1] - f.go[1], o[2] - f.go[2], lo[2]); mtv(f.g, d[0], d[1], d[2], ld[2]); }
function sphere(o: V3, d: V3, x: number, y: number, z: number, r: number, max: number) { const ax = o[0] - x, ay = o[1] - y, az = o[2] - z, b = ax * d[0] + ay * d[1] + az * d[2], c = ax * ax + ay * ay + az * az - r * r; if (c <= 0) return true; const q = b * b - c; return q > 0 && -b - Math.sqrt(q) <= max && -b > 0; }
/** all armour plates crossed by a world ray, nearest first */
export function rayArmor(id: TankId, f: Frame, era: number, o: V3, d: V3, max: number, out: ArmorHit[]): number {
  if (!sphere(o, d, f.ho[0], f.ho[1] + 1.1, f.ho[2], HULLS[id].half[2] + 1.4, max)) return 0; const m = armorMesh(id); localRays(f, o, d); let c = 0; const V = m.v;
  for (let i = 0; i < m.n; i++) {
    if (m.kind[i] === 2 && !(era >> m.grp[i] & 1)) continue; const q = m.node[i], O = lo[q], D = ld[q], k = i * 9; const e1x = V[k + 3], e1y = V[k + 4], e1z = V[k + 5], e2x = V[k + 6], e2y = V[k + 7], e2z = V[k + 8];
    const px = D[1] * e2z - D[2] * e2y, py = D[2] * e2x - D[0] * e2z, pz = D[0] * e2y - D[1] * e2x, det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-9) continue; const inv = 1 / det, tx = O[0] - V[k], ty = O[1] - V[k + 1], tz = O[2] - V[k + 2], u = (tx * px + ty * py + tz * pz) * inv; if (u < -1e-5 || u > 1.00001) continue;
    const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, v = (D[0] * qx + D[1] * qy + D[2] * qz) * inv; if (v < -1e-5 || u + v > 1.00001) continue; const t = (e2x * qx + e2y * qy + e2z * qz) * inv; if (t < 0 || t > max || c >= pool.length) continue;
    const h = pool[c]; h.t = t; h.i = i; h.cos = Math.abs(D[0] * m.nr[i * 3] + D[1] * m.nr[i * 3 + 1] + D[2] * m.nr[i * 3 + 2]); let j = c++; while (j > 0 && out[j - 1].t > t) { out[j] = out[j - 1]; j--; } out[j] = h;
  } return c;
}
const rayBoxLocal = (o: V3, d: V3, c: V3, h: V3): [number, number] | null => { let a = -1e9, b = 1e9; for (let k = 0; k < 3; k++) { const p = o[k] - c[k]; if (Math.abs(d[k]) < 1e-9) { if (Math.abs(p) > h[k]) return null; continue; } let t0 = (-h[k] - p) / d[k], t1 = (h[k] - p) / d[k]; if (t0 > t1) { const q = t0; t0 = t1; t1 = q; } if (t0 > a) a = t0; if (t1 < b) b = t1; if (a > b) return null; } return b < 0 ? null : [a, b]; };

/** index of the first crew member or machine a world ray meets, armour ignored; -1 = none (garage) */
export function rayModules(id: TankId, f: Frame, o: V3, d: V3): number { localRays(f, o, d); const m = armorMesh(id).mods; let b = -1, t = 1e9; for (let i = 0; i < m.length; i++) { if (m[i].kind >= 10) continue; const r = rayBoxLocal(lo[m[i].node], ld[m[i].node], m[i].c, m[i].h); if (r && r[0] < t && r[0] >= 0) { t = r[0]; b = i; } } return b; }

export interface Shot { res: Res; t: number; node: number; zone: string; eff: number; pen: number; ang: number; lp: V3; ln: V3; era: number; mods: { i: number; f: number }[]; path: number }
const hits: ArmorHit[] = new Array(64);
/** effective thickness of a plate against a round */
export function effective(kind: AmmoKind, ke: number, ce: number, cos: number) { if (kind === 'AP') { const a = Math.max(0, Math.acos(clamp(cos, 0, 1)) - .020); return ke / Math.max(.09, Math.cos(a)); } return (kind === 'HE' ? ke : ce) / Math.max(.09, cos); }
/** walk a round through the armour. rng omitted = nominal result for the aiming reticle */
export function resolveShot(id: TankId, f: Frame, eraMask: number, kind: AmmoKind, pen0: number, cal: number, o: V3, d: V3, max: number, rng: Rng | null): Shot | null {
  const n = rayArmor(id, f, eraMask, o, d, max, hits); if (!n) return null; const m = armorMesh(id); let pen = pen0; const S: Shot = { res: Res.Miss, t: 0, node: 0, zone: '', eff: 0, pen: pen0, ang: 0, lp: [0, 0, 0], ln: [0, 0, 0], era: 0, mods: [], path: 0 };
  const small = cal < 60; const mark = (h: ArmorHit) => { const q = m.node[h.i]; S.t = h.t; S.node = q; S.zone = m.zones[m.zone[h.i]]; for (let k = 0; k < 3; k++) { S.lp[k] = lo[q][k] + ld[q][k] * h.t; S.ln[k] = m.nr[h.i * 3 + k]; } if (S.ln[0] * ld[q][0] + S.ln[1] * ld[q][1] + S.ln[2] * ld[q][2] > 0) for (let k = 0; k < 3; k++) S.ln[k] = -S.ln[k]; S.ang = Math.acos(clamp(h.cos, 0, 1)); };
  // running gear in front of the armour
  const first = hits[0].t; for (let i = 0; i < m.mods.length; i++) { const q = m.mods[i]; if (q.kind < 10) continue; const r = rayBoxLocal(lo[0], ld[0], q.c, q.h); if (r && r[0] < max && r[0] >= 0) { let main = 1e9; for (let k = 0; k < n; k++) if (m.kind[hits[k].i] === 0) { main = hits[k].t; break; } if (r[0] <= main + .05) S.mods.push({ i, f: kind === 'HE' ? 1.15 : kind === 'AP' ? .62 : .75 }); } }
  let acc = 0;
  for (let k = 0; k < n; k++) {
    const h = hits[k], i = h.i, kd = m.kind[i];
    if (kd === 2) { if (S.era >> m.grp[i] & 1) continue; S.era |= 1 << m.grp[i]; const cut = kind === 'AP' ? m.ke[i] * (small ? .4 : 1) : kind === 'HEAT' ? m.ce[i] : kind === 'ATGM' ? m.ce[i] * .45 : 200; if (kind === 'HE') { mark(h); S.res = Res.Era; return S; } pen -= cut; acc += cut; if (pen <= 0) { mark(h); S.res = Res.Era; S.eff = acc; return S; } if (!S.zone) mark(h); continue; }
    const e = effective(kind, m.ke[i], m.ce[i], h.cos);
    if (kd === 1) { if (kind === 'HE') { mark(h); S.res = Res.Splash; S.eff = e; return S; } const cut = kind === 'AP' ? e : e + 60; pen -= cut; acc += cut; if (pen <= 0) { mark(h); S.res = Res.Spaced; S.eff = acc; return S; } continue; }
    mark(h); const a = S.ang; S.eff = e + acc; S.pen = pen0;
    if (kind === 'HE') { S.res = pen >= e ? Res.Pen : Res.Splash; if (S.res === Res.Pen) inside(m, S, h.t, 2.4, rng, 1.3); return S; }
    const lim = kind === 'AP' ? (small ? 1.22 : 1.40) : 1.45; if (a > lim && e > pen * .8) { S.res = Res.Rico; return S; }
    if (pen < e) { S.res = Res.Block; return S; }
    S.res = Res.Pen; S.path = clamp(1.6 + (pen - e) / 160, 1.4, 5); inside(m, S, h.t, S.path, rng, small ? .24 : kind === 'AP' ? 1 : .95); return S;
  }
  if (S.era) { S.res = Res.Era; S.eff = acc; return S; } if (S.mods.length) { const h = hits[0]; mark(h); S.res = Res.Spaced; return S; } mark(hits[0]); S.res = Res.Spaced; return S;
}
/** internal components along the path and in the spall cone */
function inside(m: Mesh, S: Shot, t0: number, len: number, rng: Rng | null, k: number) {
  for (let i = 0; i < m.mods.length; i++) { const q = m.mods[i]; if (q.kind >= 10) continue; const O = lo[q.node], D = ld[q.node]; const r = rayBoxLocal(O, D, q.c, q.h); if (r && r[1] > t0 && r[0] < t0 + len) { S.mods.push({ i, f: k }); continue; }
    if (!rng) continue; let tc = 0; for (let a = 0; a < 3; a++) tc += (q.c[a] - O[a]) * D[a]; tc = clamp(tc, t0 + .2, t0 + len); let e2 = 0; for (let a = 0; a < 3; a++) { const g = Math.max(0, Math.abs(O[a] + D[a] * tc - q.c[a]) - q.h[a]); e2 += g * g; } if (e2 < (.12 + (tc - t0) * .16) ** 2 && rng.next() < .5) S.mods.push({ i, f: k * .5 }); }
}
/** 0 = cannot, 1 = certain: what the reticle shows */
export const penChance = (pen: number, eff: number) => sat((pen * 1.05 - eff) / (pen * .10));
