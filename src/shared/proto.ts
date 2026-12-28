import { Match, MAX, Tank, Ev, Cmd } from './sim';
import { cleanLoadout, TANK_IDS, TankId, SPECIAL } from './tanks';
import { Phys } from './physics';
import { K, KN, Tech } from './tech';
import type { Extra } from './games';

export const PROTO = 9, C_INPUT = 1, C_JSON = 2, S_SNAP = 1, S_JSON = 2;
export class W { b = new ArrayBuffer(8192); d = new DataView(this.b); u = new Uint8Array(this.b); o = 0; u8(v: number) { this.d.setUint8(this.o++, v); } i8(v: number) { this.d.setInt8(this.o++, v); } u16(v: number) { this.d.setUint16(this.o, v < 0 ? 0 : v > 65535 ? 65535 : v, true); this.o += 2; } i16(v: number) { this.d.setInt16(this.o, v < -32768 ? -32768 : v > 32767 ? 32767 : v, true); this.o += 2; } u32(v: number) { this.d.setUint32(this.o, v >>> 0, true); this.o += 4; } f32(v: number) { this.d.setFloat32(this.o, v, true); this.o += 4; } need(n: number) { if (this.o + n > this.b.byteLength) { const nb = new ArrayBuffer(Math.max(this.b.byteLength * 2, this.o + n + 64)); new Uint8Array(nb).set(this.u); this.b = nb; this.d = new DataView(nb); this.u = new Uint8Array(nb); } } }
export class R { d: DataView; o = 0; constructor(public b: ArrayBuffer, off = 0) { this.d = new DataView(b, off); } u8() { return this.d.getUint8(this.o++); } i8() { return this.d.getInt8(this.o++); } u16() { const v = this.d.getUint16(this.o, true); this.o += 2; return v; } i16() { const v = this.d.getInt16(this.o, true); this.o += 2; return v; } u32() { const v = this.d.getUint32(this.o, true); this.o += 4; return v; } f32() { const v = this.d.getFloat32(this.o, true); this.o += 4; return v; } get left() { return this.d.byteLength - this.o; } }
const TE = new TextEncoder(), TD = new TextDecoder(); export const A16 = 32767 / Math.PI;
export const jsonMsg = (type: number, o: unknown): Uint8Array => { const s = TE.encode(JSON.stringify(o)), u = new Uint8Array(s.length + 1); u[0] = type; u.set(s, 1); return u; };
export const textMsg = (type: number, s: string): Uint8Array => { const t = TE.encode(s), u = new Uint8Array(t.length + 1); u[0] = type; u.set(t, 1); return u; };
export const readJson = (b: ArrayBuffer): any => JSON.parse(TD.decode(new Uint8Array(b, 1)));

// ---- client input (26 bytes) --------------------------------------------------
export function encInput(c: Cmd): ArrayBuffer { const w = new DataView(new ArrayBuffer(26)); w.setUint8(0, C_INPUT); w.setUint32(1, c.seq, true); w.setUint8(5, (c.brake ? 1 : 0) | (c.fire ? 2 : 0) | (c.smoke ? 4 : 0) | (c.repair ? 8 : 0) | (c.special ? 16 : 0) | (c.support ? 32 : 0) | (c.tech ? 64 : 0)); w.setInt8(6, Math.round(c.thr * 127)); w.setInt8(7, Math.round(c.str * 127)); w.setFloat32(8, c.aim[0], true); w.setFloat32(12, c.aim[1], true); w.setFloat32(16, c.aim[2], true); w.setUint8(20, c.ammo); w.setFloat32(21, c.view, true); return w.buffer; }
/** the exact values the server will use, so prediction matches */
export const quant = (v: number) => Math.round(v * 127) / 127;
export const INPUT_SIZE = 26;
export function decInput(b: ArrayBuffer, c: Cmd, at = 0): boolean { if (b.byteLength < at + 25) return false; const w = new DataView(b, at); const f = w.getUint8(5); c.seq = w.getUint32(1, true); c.brake = !!(f & 1); c.fire = !!(f & 2); c.smoke = !!(f & 4); c.repair = !!(f & 8); c.special = !!(f & 16); c.support = !!(f & 32); c.tech = !!(f & 64); c.thr = w.getInt8(6) / 127; c.str = w.getInt8(7) / 127; const x = w.getFloat32(8, true), y = w.getFloat32(12, true), z = w.getFloat32(16, true); if (!isFinite(x + y + z) || Math.abs(x) > 4000 || Math.abs(z) > 4000 || Math.abs(y) > 3000) return false; c.aim[0] = x; c.aim[1] = y; c.aim[2] = z; c.ammo = Math.min(2, w.getUint8(20)); const v = w.getFloat32(21, true); c.view = isFinite(v) ? v : 0; return true; }

// ---- snapshot -------------------------------------------------------------------
export interface TankSnap { slot: number; flags: number; x: number; y: number; z: number; yaw: number; pitch: number; roll: number; vx: number; vz: number; tur: number; gun: number; hp: number; era: number; mods: number; /** sci-fi effects, see X in tech.ts */ fx: number }
export const F_ALIVE = 1, F_FIRE = 2, F_SHIELD = 4, F_SPEC = 8, F_SEEN = 16, F_SIEGE = 32, F_AIR = 64, F_GHOST = 128, F_OUT = 256, F_WATER = 512;
export type OwnSnap = { ack: number; p: Phys; ammo: number; want: number; mag: number; reload: number; reloadMax: number; bloom: number; smoke: number; smokeCd: number; repairCd: number; spec: number; specCd: number; aps: number; apsT: number; sup: number; supReady: boolean; dead: number; shots: number; hurt: number; score: number; kills: number; next: number } & OwnTech
export interface Snap { /** ticks of the events when they come from several steps */ ek?: number[]; tick: number; phase: number; clock: number; warm: number; score: [number, number]; zones: { own: number; prog: number; cap: number; n0: number; n1: number }[]; ring: [number, number, number, number] | null; tanks: TankSnap[]; own: OwnSnap | null; events: Ev[]; lag: number; /** what is in the crates, by place */ pods: number[]; /** state of the game mode */ x: Extra | null }
const PH = ['wait', 'live', 'over'] as const; export const phaseName = (n: number) => PH[n]; export const phaseNo = (p: typeof PH[number]) => PH.indexOf(p);
export const flagsOf = (t: Tank) => (t.alive ? F_ALIVE : 0) | (t.fire > 0 ? F_FIRE : 0) | (t.shield > 0 ? F_SHIELD : 0) | (t.spec > 0 ? F_SPEC : 0) | (t.siege ? F_SIEGE : 0) | (t.p.air > .12 ? F_AIR : 0) | (t.ghost ? F_GHOST : 0) | (t.out ? F_OUT : 0);
// ---- sci-fi: the same bytes in both kinds of picture (mesh.ts)
export interface OwnTech { tech: number; techN: number; techCd: number; /** seconds left of every running effect, by kind */ fx: number[]; stun: number; arm: number }
const P80 = 80;
/** crates and the state of the game mode */
export function encMore(w: W, m: Match) {
  const P = m.tech.pods; w.u8(P.length); for (let i = 0; i < P.length; i += 2) w.u8(P[i] | (P[i + 1] ?? 0) << 4); const x = m.game ? m.game.state() : null; w.u8(x ? x.k : 0); if (!x) return;
  if (x.k === 1) for (const c of x.cores) { w.i8(c.home ? -2 : c.by); w.i16(c.x * P80); w.i16(c.z * P80); } else if (x.k === 2) { w.u8(x.wave); w.u8(x.left); w.u8(x.lives); w.u8(Math.min(255, Math.round(x.rest * 20))); w.u8(x.boss); }
  else if (x.k === 3) { w.i16(x.x * P80); w.i16(x.z * P80); w.i16(x.y * 100); w.i16(x.vx * 400); w.i16(x.vy * 400); w.i16(x.vz * 400); w.u8(Math.min(255, Math.round(x.hold * 20))); } else for (let i = 0; i < 16; i += 2) w.u8(x.lv[i] | x.lv[i + 1] << 4);
}
export function decMore(r: R): { pods: number[]; x: Extra | null } {
  const n = r.u8(), pods: number[] = []; for (let i = 0; i < n; i += 2) { const b = r.u8(); pods.push(b & 15); if (i + 1 < n) pods.push(b >> 4); } const k = r.u8(); let x: Extra | null = null;
  if (k === 1) { const cores = []; for (let i = 0; i < 2; i++) { const by = r.i8(); cores.push({ home: by === -2, by: Math.max(-1, by), x: r.i16() / P80, z: r.i16() / P80 }); } x = { k: 1, cores }; } else if (k === 2) x = { k: 2, wave: r.u8(), left: r.u8(), lives: r.u8(), rest: r.u8() / 20, boss: r.u8() };
  else if (k === 3) { const X = r.i16() / P80, z = r.i16() / P80, y = r.i16() / 100, vx = r.i16() / 400, vy = r.i16() / 400, vz = r.i16() / 400; x = { k: 3, x: X, y, z, vx, vy, vz, hold: r.u8() / 20 }; } else if (k === 4) { const lv: number[] = []; for (let i = 0; i < 8; i++) { const b = r.u8(); lv.push(b & 15, b >> 4); } x = { k: 4, lv }; } return { pods, x };
}
export function encTech(w: W, t: Tank) { const p = t.p; let b = 0; for (let k = 1; k < KN; k++) if (t.fx[k] > 0) b |= 1 << k; if (t.stun > 0) b |= 1 << 15; w.u8(t.tech | (p.lt > 0 ? 16 : 0)); w.u8(Math.min(15, t.techN) | Math.min(15, t.arm) << 4); w.u8(Math.min(255, Math.ceil(t.techCd * 20))); w.u16(b); for (let k = 1; k < KN; k++) if (b >> k & 1) w.u8(Math.min(255, Math.ceil(t.fx[k] * 8))); if (b >> 15 & 1) w.u8(Math.min(255, Math.ceil(t.stun * 30))); if (p.lt > 0) { w.f32(p.lx); w.f32(p.lz); w.f32(p.lt); } }
export function decTech(r: R, p: Phys): OwnTech { const a = r.u8(), n = r.u8(), cd = r.u8() / 20, b = r.u16(), fx = new Array(KN).fill(0); for (let k = 1; k < KN; k++) if (b >> k & 1) fx[k] = r.u8() / 8; const stun = b >> 15 & 1 ? r.u8() / 30 : 0; if (a & 16) { p.lx = r.f32(); p.lz = r.f32(); p.lt = r.f32(); } else p.lx = p.lz = p.lt = 0; return { tech: (a & 15) as K, techN: n & 15, techCd: cd, fx, stun, arm: n >> 4 }; }
const w = new W();
let common = { tick: -1, m: null as Match | null, len: 0, buf: new Uint8Array(4096), json: new Uint8Array(0) };
function shared(m: Match) {
  if (common.m === m && common.tick === m.tick) return; w.o = 0; w.u8(S_SNAP); w.u32(m.tick); w.u8(PH.indexOf(m.phase)); w.f32(m.clock); w.f32(m.warm); w.f32(m.score[0]); w.f32(m.score[1]); w.u8(m.zones.length); for (const z of m.zones) { w.i8(z.own); w.i8(Math.round(z.prog * 100)); w.i8(z.cap); w.u8(z.n0 << 4 | z.n1); } if (m.mode === 'last') { w.u8(1); w.f32(m.ring.x); w.f32(m.ring.z); w.f32(m.ring.r); w.f32(m.ring.r1); } else w.u8(0);
  let mask = 0; for (let i = 0; i < MAX; i++) if (m.tanks[i]) mask |= 1 << i; w.u16(mask);
  for (let i = 0; i < MAX; i++) { const t = m.tanks[i]; if (!t) continue; const p = t.p; w.u16(flagsOf(t)); w.f32(p.x); w.f32(p.y); w.f32(p.z); w.i16(p.yaw * A16); w.i16(p.pitch * A16); w.i16(p.roll * A16); w.i16(p.vx * 500); w.i16(p.vz * 500); w.i16(p.tur * A16); w.i16(p.gun * A16); w.u16(t.hp); w.u32(t.era); w.u32(t.alive ? m.modMask(t) : 0); w.u16(t.alive ? Tech.mask(t) : Tech.mask(t) & 1536); } encMore(w, m);
  common.len = w.o; common.buf.set(w.u.subarray(0, w.o)); common.json = m.events.length ? TE.encode(JSON.stringify(m.events)) : new Uint8Array(0); common.tick = m.tick; common.m = m;
}
export function encSnap(m: Match, slot: number, extra: Uint8Array | null = null): Uint8Array {
  shared(m); w.o = 0; w.need(common.len + 256 + common.json.length); w.u.set(common.buf.subarray(0, common.len)); w.o = common.len; const t = slot >= 0 ? m.tanks[slot] : null; w.u16(t ? t.seen : 0xffff);
  if (t) { w.u8(1); const p = t.p; w.u32(t.ack); for (const k of [p.x, p.y, p.z, p.yaw, p.pitch, p.roll, p.vx, p.vy, p.vz, p.w, p.tur, p.gun, p.air]) w.f32(k); w.u8(t.ammo); w.u8(t.want); w.u8(t.mag); w.f32(Math.max(t.reload, t.rof)); w.f32(t.reload > 0 ? t.reloadMax : Math.max(.05, t.d.rof)); w.f32(m.dispersion(t)); w.u8(t.smoke); w.f32(t.smokeCd); w.f32(t.repairCd); w.f32(t.spec); w.f32(t.specCd); w.u8(t.aps); w.f32(t.apsT); w.u8(Math.min(255, t.sup / 340 * 255)); w.u8(t.supReady ? 1 : 0); w.f32(Math.min(9999, t.dead)); w.u32(t.shots); w.f32(t.hurt); w.f32(t.stats.score); w.u8(t.stats.kills); w.i8(t.nextSpawn); encTech(w, t); w.f32(t.lag); } else w.u8(0);
  const j = common.json; w.u32(j.length); w.u.set(j, w.o); w.o += j.length; return w.u.slice(0, w.o);
}
export function decSnap(b: ArrayBuffer): Snap {
  const r = new R(b); r.u8(); const s: Snap = { tick: r.u32(), phase: r.u8(), clock: r.f32(), warm: r.f32(), score: [r.f32(), r.f32()], zones: [], ring: null, tanks: [], own: null, events: [], lag: 0, pods: [], x: null }; const nz = r.u8(); for (let i = 0; i < nz; i++) { const own = r.i8(), prog = r.i8() / 100, cap = r.i8(), n = r.u8(); s.zones.push({ own, prog, cap, n0: n >> 4, n1: n & 15 }); } if (r.u8()) s.ring = [r.f32(), r.f32(), r.f32(), r.f32()]; const mask = r.u16();
  for (let i = 0; i < MAX; i++) if (mask >> i & 1) s.tanks.push({ slot: i, flags: r.u16(), x: r.f32(), y: r.f32(), z: r.f32(), yaw: r.i16() / A16, pitch: r.i16() / A16, roll: r.i16() / A16, vx: r.i16() / 500, vz: r.i16() / 500, tur: r.i16() / A16, gun: r.i16() / A16, hp: r.u16(), era: r.u32(), mods: r.u32(), fx: r.u16() }); Object.assign(s, decMore(r));
  const seen = r.u16(); for (const t of s.tanks) if (seen >> t.slot & 1) t.flags |= F_SEEN;
  if (r.u8()) { const ack = r.u32(); const a = Array.from({ length: 13 }, () => r.f32()); const p: Phys = { x: a[0], y: a[1], z: a[2], yaw: a[3], pitch: a[4], roll: a[5], vx: a[6], vy: a[7], vz: a[8], w: a[9], tur: a[10], gun: a[11], air: a[12], lx: 0, lz: 0, lt: 0 }; s.own = { ack, p, ammo: r.u8(), want: r.u8(), mag: r.u8(), reload: r.f32(), reloadMax: r.f32(), bloom: r.f32(), smoke: r.u8(), smokeCd: r.f32(), repairCd: r.f32(), spec: r.f32(), specCd: r.f32(), aps: r.u8(), apsT: r.f32(), sup: r.u8() / 255, supReady: !!r.u8(), dead: r.f32(), shots: r.u32(), hurt: r.f32(), score: r.f32(), kills: r.u8(), next: r.i8(), ...decTech(r, p) }; s.lag = r.f32(); }
  const n = r.u32(); if (n) s.events = JSON.parse(TD.decode(new Uint8Array(b, r.o, n))); return s;
}
export interface RosterRow { s: number; n: string; t: number; k: TankId; lo: number[]; c: number[]; b: number; l: number; /** robots: strength of the hull; 1 = robot, 2 = giant */ h?: number; z?: number }
export const rosterOf = (m: Match): RosterRow[] => (m.tanks.filter(Boolean) as Tank[]).map(t => ({ s: t.slot, n: t.name, t: t.team, k: t.tank, lo: t.lo, c: t.cos, b: t.human ? 0 : 1, l: t.lvl, ...(t.robot ? { h: t.hpK, z: t.boss ? 2 : 1 } : {}) }));
export interface BoardRow { s: number; k: number; d: number; a: number; g: number; x: number; b: number; c: number; r: number; o: number; /** arms race: steps */ v: number }
export const boardOf = (m: Match): BoardRow[] => m.ranking().map(t => ({ s: t.slot, k: t.stats.kills, d: t.stats.deaths, a: t.stats.assists, g: Math.round(t.stats.dmg), x: Math.round(t.stats.score), b: Math.round(t.stats.block), c: t.stats.caps, r: t.stats.best, o: t.out ? 1 : 0, v: t.arm }));
