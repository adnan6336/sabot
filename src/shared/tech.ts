import { clamp, hyp2, mtv, V3 } from './math';
import { DT, landing, leap, muzzle } from './physics';
import type { Match, Tank } from './sim';
import type { World } from './world';

/** Future tech: weapons and gadgets from the crates. Rules only; everything visible is in client/render/tech.ts. */
export const enum K { None, Rail, Plasma, Swarm, Tesla, Hole, Emp, Jump, Dome, Cloak, Over, Nano, Drone }
export const KN = 13;
export interface TechDef { id: string; name: string; does: string; tip: string; gadget: boolean; /** uses per crate */ n: number; /** seconds it works */ dur: number; /** how often it is in a crate */ w: number; /** seconds between two uses */ cd: number }
const T = (id: string, name: string, does: string, tip: string, gadget: boolean, n: number, dur: number, w: number, cd: number): TechDef => ({ id, name, does, tip, gadget, n, dur, w, cd });
export const TECH: TechDef[] = [T('none', '', '', '', false, 0, 0, 0, 0),
  T('rail', 'Railgun', 'A beam that goes straight through walls and tanks.', 'It needs a moment to load up. Keep the gun on the target.', false, 2, .8, 1, 1.6),
  T('plasma', 'Plasma balls', 'Glowing balls that bounce off walls and run around corners.', 'Shoot them down a street or against a wall.', false, 4, 0, 1.2, .45),
  T('swarm', 'Seeker rockets', 'Eight small rockets climb over walls and find the enemy next to your crosshair.', 'Point roughly at an enemy. The rockets do the rest.', false, 2, 0, 1, 2.4),
  T('tesla', 'Tesla coil', 'For five seconds, lightning jumps to every enemy near you.', 'Drive up close, within 30 metres.', false, 1, 5, 1, 1),
  T('hole', 'Gravity bomb', 'Pulls enemies together and crushes them.', 'It lands where you aim, up to 90 metres away.', false, 1, 2.5, .8, 1),
  T('emp', 'EMP pulse', 'Switches off engines and turrets of all enemies around you for three seconds.', 'Works through walls, up to 42 metres.', false, 1, 0, .8, 1),
  T('jump', 'Jump jets', 'Leap over a wall. Landing on an enemy crushes him.', 'You jump to the place you look at. The ring shows where you land.', true, 3, 0, 1.3, .5),
  T('dome', 'Force field', 'A dome that stops everything from outside. You can shoot out of it.', 'It stays where you put it, for eight seconds.', true, 1, 8, 1, 1),
  T('cloak', 'Cloak', 'Enemies cannot see you for ten seconds, or until you fire.', 'Use it to get behind them.', true, 1, 10, .7, 1),
  T('over', 'Overdrive', 'Ten seconds of extra speed and double rate of fire.', 'Best when you already see an enemy.', true, 1, 10, 1, 1),
  T('nano', 'Nanobots', 'They repair your hull and everything that is broken, also on friends next to you.', 'Get behind a wall first.', true, 1, 5, 1, 1),
  T('drone', 'Helper drone', 'Flies with you, marks enemies and shoots at them.', 'It works by itself for 25 seconds.', true, 1, 25, .9, 1),
];
/** what a tank is hit by, in the order of the codes: 10 + kind */
export const TECH_HOW = 10;
/** effects of a tank that everybody can see */
export const enum X { Rail = 1, Tesla = 2, Cloak = 4, Over = 8, Nano = 16, Drone = 32, Stun = 64, Fly = 128, Core = 256, Boss = 512, Robot = 1024 }
/** the giants of the robots: how much larger they look and are to hit */
export const BOSS = 1.25;
export const RANGE = { rail: 300, tesla: 30, hop: 20, hole: 90, holeR: 17, emp: 42, dome: 8.5, drone: 50, swarm: 130, nano: 14, stomp: 5 };

export interface Ball { id: number; by: number; team: number; x: number; y: number; z: number; vx: number; vz: number; t: number; n: number }
export interface Rocket { id: number; by: number; team: number; tgt: number; px: number; py: number; pz: number; x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number }
export interface Bomb { id: number; by: number; team: number; x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number }
export interface Hole { id: number; by: number; team: number; x: number; y: number; z: number; t: number }
export interface Dome { id: number; by: number; team: number; x: number; y: number; z: number; t: number; hp: number }
export const BALL_V = 40, BALL_LIFE = 4.4, BOMB_G = 14, DOME_HP = 2600;
const r2 = (x: number) => Math.round(x * 100) / 100;

/** a plasma ball runs along the ground and bounces off everything that stands up. 0 = moved, 1 = bounced, 2 = used up */
export function stepBall(b: Ball, w: World, dt: number): number {
  b.t += dt; if (b.t > BALL_LIFE) return 2; const nx = b.x + b.vx * dt, nz = b.z + b.vz * dt, g = Math.max(w.support(nx, nz, b.y), w.water), ny = b.y + (g + 1.35 - b.y) * Math.min(1, 11 * dt); let qx = 0, qz = 0, hit = false;
  if (g - (b.y - 1.35) > 1.5) { const e = 1.2; qx = w.height(b.x - e, b.z) - w.height(b.x + e, b.z); qz = w.height(b.x, b.z - e) - w.height(b.x, b.z + e); hit = true; }
  else if (w.segment(b.x, b.y, b.z, nx, ny, nz) && Math.abs(w.hit.ny) < .6) { qx = w.hit.nx; qz = w.hit.nz; hit = true; }
  if (Math.abs(nx) > w.half - 2.5) { qx = -Math.sign(nx); qz = 0; hit = true; } if (Math.abs(nz) > w.half - 2.5) { qx = 0; qz = -Math.sign(nz); hit = true; }
  if (!hit) { b.x = nx; b.y = ny; b.z = nz; return 0; } const l = hyp2(qx, qz); if (l < 1e-3) return 2; qx /= l; qz /= l; const d = b.vx * qx + b.vz * qz; if (d < 0) { b.vx -= 2 * d * qx; b.vz -= 2 * d * qz; } b.x += qx * .25; b.z += qz * .25; return ++b.n > 5 ? 2 : 1;
}
/** seekers climb first, then turn toward the target and dive at it from above */
export function stepRocket(r: Rocket, tx: number, ty: number, tz: number, dt: number) {
  r.t += dt; const dx = tx - r.x, dz = tz - r.z, hd = hyp2(dx, dz), up = r.t < .5 ? 16 : Math.min(15, Math.max(0, hd - 7) * .8), dy = ty + up - r.y, l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1, v = Math.min(44, 17 + 26 * r.t), s = Math.sqrt(r.vx * r.vx + r.vy * r.vy + r.vz * r.vz) || 1, k = r.t < .3 ? 0 : Math.min(1, (2.6 + r.t * 2.6) * dt);
  let x = r.vx / s + (dx / l - r.vx / s) * k, y = r.vy / s + (dy / l - r.vy / s) * k, z = r.vz / s + (dz / l - r.vz / s) * k; const m = v / (Math.sqrt(x * x + y * y + z * z) || 1); r.vx = x * m; r.vy = y * m; r.vz = z * m; r.x += r.vx * dt; r.y += r.vy * dt; r.z += r.vz * dt;
}
/** time and speed for a throw from one point to another */
export function toss(o: V3, x: number, y: number, z: number): { T: number; v: V3 } { const D = hyp2(x - o[0], z - o[2]), T = .5 + D / 68; return { T, v: [(x - o[0]) / T, (y - o[1]) / T + .5 * BOMB_G * T, (z - o[2]) / T] }; }

export class Tech {
  /** crates: kind on every pad (0 = empty) and seconds until the next one */
  pads: number[][]; pods: Uint8Array; podT: Float32Array; balls: Ball[] = []; rockets: Rocket[] = []; bombs: Bomb[] = []; holes: Hole[] = []; domes: Dome[] = []; private id = 0; private mz: V3 = [0, 0, 0]; private md: V3 = [0, 0, 0]; private spot = { x: 0, z: 0 }; private salvo: { t: Tank; n: number; at: number; tgt: number; p: V3 }[] = [];
  constructor(private m: Match, public on: boolean) { this.pads = on ? m.w.info.pads ?? [] : []; this.pods = new Uint8Array(this.pads.length); this.podT = new Float32Array(this.pads.length).fill(.05); }
  private next() { return this.id = this.id % 30000 + 1; }
  private ev(e: string, o: Record<string, unknown>) { this.m.events.push({ e, ...o }); }
  /** the effects of a tank as one number */
  static mask(t: Tank): number { const f = t.fx; return (f[K.Rail] > 0 ? X.Rail : 0) | (f[K.Tesla] > 0 ? X.Tesla : 0) | (f[K.Cloak] > 0 ? X.Cloak : 0) | (f[K.Over] > 0 ? X.Over : 0) | (f[K.Nano] > 0 ? X.Nano : 0) | (f[K.Drone] > 0 ? X.Drone : 0) | (t.stun > 0 ? X.Stun : 0) | (t.p.lt > 0 ? X.Fly : 0) | (t.core ? X.Core : 0) | (t.boss ? X.Boss : 0) | (t.robot ? X.Robot : 0); }
  wipe(t: Tank) { t.tech = 0; t.techN = 0; t.techCd = 0; t.fx.fill(0); t.stun = 0; }
  // ---- crates ---------------------------------------------------------------------
  /** crates come in twins, one for each side: both start with the same thing */
  private roll(i: number): K { if (i & 1 && this.m.phase === 'wait' && this.pods[i - 1]) return this.pods[i - 1]; const gad = ((i >> 1) + Math.floor(this.m.time() / 20)) % 2 === 1, rng = this.m.rng; let sum = 0; const W = TECH.map((q, k) => { let w = q.w * (q.gadget === gad ? 1 : .35); for (const p of this.pods) if (p === k) w *= .25; sum += w; return w; }); let r = rng.next() * sum; for (let k = 1; k < KN; k++) { r -= W[k]; if (r <= 0) return k; } return K.Plasma; }
  give(t: Tank, k: K, n = TECH[k].n) { t.tech = k; t.techN = n; }
  private crates() {
    const m = this.m; for (let i = 0; i < this.pads.length; i++) {
      if (!this.pods[i]) { this.podT[i] -= DT; if (this.podT[i] <= 0 && m.phase !== 'over') this.pods[i] = this.roll(i); continue; } if (m.phase !== 'live') continue; const [x, z] = this.pads[i]; let b: Tank | null = null, bd = 4.1;
      for (const t of m.tanks) { if (!t?.alive || t.tech || t.p.lt > 0 || t.core || t.robot && !t.boss) continue; const c = Math.cos(t.p.yaw), s = Math.sin(t.p.yaw), dx = x - t.p.x, dz = z - t.p.z, d = Math.hypot(Math.max(0, Math.abs(dx * c - dz * s) - 1.2), Math.max(0, Math.abs(dx * s + dz * c) - 2.4)) * 1.6; if (d < bd && Math.abs(t.p.y - m.w.height(x, z)) < 3) { bd = d; b = t; } }
      if (b) { const k = this.pods[i]; this.pods[i] = 0; this.podT[i] = m.w.info.small ? 11 : 18; this.give(b, k); this.ev('pod', { i, k, s: b.slot }); }
    }
  }
  // ---- using it --------------------------------------------------------------------
  use(t: Tank) {
    const m = this.m, k = t.tech as K, w = m.w; if (!k || t.techCd > 0 || t.stun > 0 || t.p.lt > 0 || m.phase !== 'live') return; const D = TECH[k], mz = this.mz, md = this.md, s = t.slot; muzzle(t.f, t.d, mz, md);
    switch (k) {
      case K.Rail: t.fx[K.Rail] = D.dur; this.ev('rch', { s }); break;
      case K.Plasma: { const l = hyp2(md[0], md[2]) || 1; let x = mz[0], z = mz[2]; const o = t.f.to; if (w.segment(o[0], o[1], o[2], mz[0], mz[1], mz[2])) { x = o[0]; z = o[2]; } const b: Ball = { id: this.next(), by: s, team: t.team, x, y: Math.max(mz[1] - .3, w.height(x, z) + 1.2), z, vx: md[0] / l * BALL_V, vz: md[2] / l * BALL_V, t: 0, n: 0 }; this.balls.push(b); this.show(t); this.ev('ball', { s, i: b.id, p: [r2(b.x), r2(b.y), r2(b.z)], v: [r2(b.vx), r2(b.vz)] }); break; }
      case K.Swarm: this.salvo.push({ t, n: 8, at: 0, tgt: this.seek(t), p: [t.cmd.aim[0], t.cmd.aim[1], t.cmd.aim[2]] }); this.show(t); this.ev('swm', { s }); break;
      case K.Tesla: t.fx[K.Tesla] = D.dur; this.show(t); this.ev('tech', { s, k }); break;
      case K.Hole: { const a = t.cmd.aim, d = hyp2(a[0] - mz[0], a[2] - mz[2]), q = d > RANGE.hole ? RANGE.hole / d : 1; const x = clamp(mz[0] + (a[0] - mz[0]) * q, -w.half + 6, w.half - 6), z = clamp(mz[2] + (a[2] - mz[2]) * q, -w.half + 6, w.half - 6), y = w.support(x, z, w.height(x, z) + 4) + 1.4, th = toss(mz, x, y, z); this.bombs.push({ id: this.next(), by: s, team: t.team, x, y, z, vx: 0, vy: 0, vz: 0, t: th.T }); this.show(t); this.ev('bomb', { s, i: this.id, p: mz.map(r2), v: th.v.map(r2), t: r2(th.T), q: [r2(x), r2(y), r2(z)] }); break; }
      case K.Emp: this.pulse(t); break;
      case K.Jump: { const a = t.cmd.aim, q = landing(w, t.p.x, t.p.z, a[0], a[2], this.spot); if (!q) { this.ev('no', { s }); return; } leap(t.p, w, q.x, q.z); this.ev('leap', { s, q: [r2(q.x), r2(q.z)] }); break; }
      case K.Dome: { const d: Dome = { id: this.next(), by: s, team: t.team, x: t.p.x, y: t.p.y + .6, z: t.p.z, t: D.dur, hp: DOME_HP }; this.domes.push(d); this.ev('dome', { s, i: d.id, p: [r2(d.x), r2(d.y), r2(d.z)] }); break; }
      case K.Nano: t.fx[K.Nano] = D.dur; t.fire = 0; for (let i = 0; i < t.mhp.length; i++) if (t.mfix[i] > 0) t.mfix[i] = Math.min(t.mfix[i], .1); this.ev('tech', { s, k }); break;
      default: t.fx[k] = D.dur; this.ev('tech', { s, k });
    }
    t.techCd = D.cd; if (--t.techN <= 0) { t.tech = 0; t.techN = 0; if (m.game?.refill) t.techCd = m.game.refill(k); }
  }
  /** whoever fires can be seen and is not protected any more */
  private show(t: Tank) { t.loud = 3; t.shield = 0; t.fx[K.Cloak] = 0; if (t.d.special === 'ghost') t.spec = 0; }
  /** the enemy closest to the crosshair that the side knows about */
  private seek(t: Tank): number { const m = this.m, c = t.cmd.aim, yaw = Math.atan2(c[0] - t.p.x, c[2] - t.p.z); let b = -1, bv = 1e9; for (const o of m.tanks) { if (!o?.alive || o.team === t.team || !(t.seen >> o.slot & 1) && !m.canSee(t, o)) continue; const D = hyp2(o.p.x - t.p.x, o.p.z - t.p.z); if (D > RANGE.swarm || o.fx[K.Cloak] > 0) continue; const a = Math.abs(Math.atan2(Math.sin(Math.atan2(o.p.x - t.p.x, o.p.z - t.p.z) - yaw), Math.cos(Math.atan2(o.p.x - t.p.x, o.p.z - t.p.z) - yaw))); if (a > 1.1) continue; const v = a * 60 + D * .25; if (v < bv) { bv = v; b = o.slot; } } return b; }
  /** damage by one of these things: one kind of message for all of them */
  hit(by: number, v: Tank, dmg: number, k: K, dist = 0): number { const q = this.m.hurt(v, dmg, by, TECH_HOW + k, 0, dist); if (q > 0) this.ev('td', { s: by, v: v.slot, d: q, h: v.hp, k }); return q; }
  private rail(t: Tank) {
    const m = this.m, w = m.w, o = this.mz, d = this.md; muzzle(t.f, t.d, o, d); const L = RANGE.rail, ex = o[0] + d[0] * L, ey = o[1] + d[1] * L, ez = o[2] + d[2] * L; let end = Math.min(1, w.soil(o[0], o[1], o[2], ex, ey, ez)); const lim = Math.min(((w.half + 4) * Math.sign(d[0] || 1) - o[0]) / (d[0] * L || 1e-9), ((w.half + 4) * Math.sign(d[2] || 1) - o[2]) / (d[2] * L || 1e-9)); if (lim > 0) end = Math.min(end, lim); const g = this.guard(o[0], o[1], o[2], ex, ey, ez, t.team); if (g && g.f < end) { end = g.f; this.absorb(g.d, 1100, [o[0] + d[0] * L * end, o[1] + d[1] * L * end, o[2] + d[2] * L * end]); }
    this.show(t); this.ev('rail', { s: t.slot, o: o.map(r2), q: [r2(o[0] + d[0] * L * end), r2(o[1] + d[1] * L * end), r2(o[2] + d[2] * L * end)] }); const k = 34 / t.d.mass; t.p.vx -= d[0] * k; t.p.vz -= d[2] * k;
    for (const v of m.tanks) { if (!v?.alive || v.team === t.team) continue; const f = Tech.cross(v, o[0], o[1], o[2], ex, ey, ez, .25); if (f >= 0 && f < end) this.hit(t.slot, v, 780 * m.rng.range(.95, 1.05), K.Rail, f * L); }
    // thin walls do not survive it
    const n = Math.ceil(L * end / 5), seen = new Set<number>(); for (let i = 0; i <= n; i++) { const q = i / n * end * L, x = o[0] + d[0] * q, y = o[1] + d[1] * q, z = o[2] + d[2] * q; w.near(x, z, 2.6, (b, id) => { if (b.hp > 0 && Math.abs(b.y - y) < b.hy + .6 && Math.max(Math.abs((x - b.x) * b.c - (z - b.z) * b.s) - b.hx, Math.abs((x - b.x) * b.s + (z - b.z) * b.c) - b.hz) < 1.6) seen.add(id); }); } for (const id of seen) m.hitProp(id, 900, t.slot);
  }
  private pulse(t: Tank) {
    const m = this.m, R = RANGE.emp; this.show(t); this.ev('emp', { s: t.slot, p: [r2(t.p.x), r2(t.p.y + 1), r2(t.p.z)] }); for (const v of m.tanks) if (v?.alive && v.team !== t.team && hyp2(v.p.x - t.p.x, v.p.z - t.p.z) < R) { this.stun(v, v.boss ? 1.2 : 3.2); this.hit(t.slot, v, 110, K.Emp); }
    for (const d of this.domes) if (d.team !== t.team && hyp2(d.x - t.p.x, d.z - t.p.z) < R + RANGE.dome) { d.hp = 0; } const out = (q: { x: number; z: number; team: number }) => q.team !== t.team && hyp2(q.x - t.p.x, q.z - t.p.z) < R; for (const b of this.balls) if (out(b)) { this.ev('pop', { i: b.id, s: b.by, p: [r2(b.x), r2(b.y), r2(b.z)] }); b.t = 99; } for (const r of this.rockets) if (out(r)) { this.ev('rkt', { i: r.id, s: r.by, p: [r2(r.x), r2(r.y), r2(r.z)] }); r.t = 99; }
  }
  /** engine and turret off, and everything electric with them */
  stun(v: Tank, s: number) { if (v.shield > 0) return; if (v.stun < s) v.stun = s; if (s > 1) { for (const k of [K.Rail, K.Tesla, K.Cloak, K.Over, K.Drone]) v.fx[k] = 0; this.ev('stun', { s: v.slot, t: r2(s) }); } }
  /** where a line enters the box around a tank, 0..1, or -1 */
  static cross(t: Tank, ax: number, ay: number, az: number, bx: number, by: number, bz: number, pad: number): number { const f = t.f.h, H = t.d.hull, k = t.boss ? BOSS : 1, o = mtv(f, ax - t.p.x, ay - t.p.y, az - t.p.z, A), d = mtv(f, bx - ax, by - ay, bz - az, B), h0 = H.half[0] * k + pad, h1 = H.height * .5 * k + pad, h2 = H.half[2] * k + pad; let t0 = 0, t1 = 1; for (let i = 0; i < 3; i++) { const h = i === 0 ? h0 : i === 1 ? h1 : h2, c = i === 1 ? H.height * .5 * k : 0, x = o[i] - c, r = d[i]; if (Math.abs(r) < 1e-9) { if (Math.abs(x) > h) return -1; continue; } let p = (-h - x) / r, q = (h - x) / r; if (p > q) { const e = p; p = q; q = e; } if (p > t0) t0 = p; if (q < t1) t1 = q; if (t0 > t1) return -1; } return t0; }
  // ---- domes -------------------------------------------------------------------------
  /** the first dome of another side that this line enters from outside */
  guard(ax: number, ay: number, az: number, bx: number, by: number, bz: number, team: number): { d: Dome; f: number } | null { let best: { d: Dome; f: number } | null = null; const R = RANGE.dome; for (const d of this.domes) { if (d.team === team || d.hp <= 0) continue; const ox = ax - d.x, oy = ay - d.y, oz = az - d.z, c = ox * ox + oy * oy + oz * oz - R * R; if (c <= 0) continue; const dx = bx - ax, dy = by - ay, dz = bz - az, a = dx * dx + dy * dy + dz * dz || 1e-9, b = ox * dx + oy * dy + oz * dz, q = b * b - a * c; if (b >= 0 || q < 0) continue; const f = (-b - Math.sqrt(q)) / a; if (f >= 0 && f <= 1 && (!best || f < best.f)) best = { d, f }; } return best; }
  absorb(d: Dome, dmg: number, p: number[]) { d.hp -= dmg; const o = this.m.tanks[d.by]; if (o) { o.stats.block += dmg; this.m.give(o, dmg / 45, ''); } this.ev('dhit', { i: d.id, p: p.map(r2), k: r2(Math.max(0, d.hp / DOME_HP)) }); }
  /** a blast outside does not reach whoever is under a dome of his own side */
  shelters(t: Tank, x: number, y: number, z: number): boolean { const R = RANGE.dome; for (const d of this.domes) if (d.team === t.team && d.hp > 0 && (t.p.x - d.x) ** 2 + (t.p.z - d.z) ** 2 < R * R && (x - d.x) ** 2 + (y - d.y) ** 2 + (z - d.z) ** 2 > R * R) return true; return false; }
  // ---- every tick ----------------------------------------------------------------------
  /** timers of one tank, before it moves */
  tank(t: Tank) {
    const m = this.m; t.techCd = Math.max(0, t.techCd - DT); if (t.stun > 0) t.stun = Math.max(0, t.stun - DT); const f = t.fx; for (let k = 1; k < KN; k++) if (f[k] > 0) { f[k] -= DT; if (f[k] <= 0) { f[k] = 0; if (k === K.Rail) this.rail(t); else if (k === K.Cloak || k === K.Drone || k === K.Over) this.ev('toff', { s: t.slot, k }); } }
    if (f[K.Nano] > 0) { const h = t.d.hp * .5 / TECH[K.Nano].dur * DT; t.hp = Math.min(t.d.hp, t.hp + h); for (const o of m.tanks) if (o?.alive && o !== t && o.team === t.team && hyp2(o.p.x - t.p.x, o.p.z - t.p.z) < RANGE.nano) o.hp = Math.min(o.d.hp, o.hp + h * .45); }
    if (f[K.Tesla] > 0 && (m.tick + t.slot) % 12 === 0) this.zap(t); if (f[K.Drone] > 0 && (m.tick + t.slot * 5) % 32 === 0) this.sting(t);
  }
  private free(ax: number, ay: number, az: number, b: Tank, team: number) { const w = this.m.w, by = b.p.y + b.d.hull.height * .8; return !w.segment(ax, ay, az, b.p.x, by, b.p.z, true) && !this.guard(ax, ay, az, b.p.x, by, b.p.z, team); }
  /** lightning goes to the nearest enemy and jumps on from him */
  private zap(t: Tank) {
    const m = this.m, got: number[] = []; let ax = t.p.x, ay = t.p.y + t.d.hull.height + .8, az = t.p.z, R = RANGE.tesla, dmg = 92; for (let n = 0; n < 3; n++) { let b: Tank | null = null, bd = R; for (const o of m.tanks) if (o?.alive && o.team !== t.team && !got.includes(o.slot)) { const D = hyp2(o.p.x - ax, o.p.z - az); if (D < bd && this.free(ax, ay, az, o, t.team)) { bd = D; b = o; } } if (!b) break; got.push(b.slot); ax = b.p.x; ay = b.p.y + b.d.hull.height; az = b.p.z; R = RANGE.hop; const v = b; this.stun(v, .45); this.hit(t.slot, v, dmg, K.Tesla); dmg *= .65; }
    this.ev('zap', { s: t.slot, v: got });
  }
  private sting(t: Tank) { const m = this.m, x = t.p.x, y = t.p.y + 7, z = t.p.z; let b: Tank | null = null, bd = RANGE.drone; for (const o of m.tanks) if (o?.alive && o.team !== t.team && !(o.fx[K.Cloak] > 0)) { const D = hyp2(o.p.x - x, o.p.z - z); if (D < RANGE.drone && this.free(x, y, z, o, t.team)) { m.mark(t, o, 1.7); if (D < bd) { bd = D; b = o; } } } if (b) { this.ev('dz', { s: t.slot, v: b.slot }); this.hit(t.slot, b, 58, K.Drone); } }
  /** a tank comes down from a leap */
  down(t: Tank) { const m = this.m; this.ev('down', { s: t.slot, p: [r2(t.p.x), r2(t.p.y), r2(t.p.z)] }); for (const v of m.tanks) if (v?.alive && v.team !== t.team) { const D = hyp2(v.p.x - t.p.x, v.p.z - t.p.z); if (D < RANGE.stomp + 2.5 && Math.abs(v.p.y - t.p.y) < 4) { t.shield = 0; this.hit(t.slot, v, D < RANGE.stomp ? 620 : 260, K.Jump); const l = D || 1; v.p.vx += (v.p.x - t.p.x) / l * 5; v.p.vz += (v.p.z - t.p.z) / l * 5; } } m.w.near(t.p.x, t.p.z, 4.5, (b, id) => { if (b.hp > 0) this.soft.push(id); }); while (this.soft.length) m.hitProp(this.soft.pop()!, 700, t.slot); }
  private soft: number[] = [];
  private boom(x: number, y: number, z: number, R: number, dmg: number, by: number, team: number, k: K, skip: Tank | null) { const m = this.m; for (const v of m.tanks) { if (!v?.alive || v === skip || v.team === team) continue; const D = Math.hypot(Math.max(0, hyp2(v.p.x - x, v.p.z - z) - 2), Math.max(0, Math.abs(v.p.y + 1 - y) - 1.2)); if (D > R || this.shelters(v, x, y, z) || m.w.segment(x, y + .4, z, v.p.x, v.p.y + 1.7, v.p.z) && m.w.hit.box >= 0) continue; this.hit(by, v, dmg * (1 - D / R * .7), k); } m.w.near(x, z, R * .7, (b, id) => { if (b.hp > 0) this.soft.push(id); }); while (this.soft.length) m.hitProp(this.soft.pop()!, dmg, by); }
  step() {
    const m = this.m, w = m.w; if (this.pads.length) this.crates();
    for (const q of this.salvo) { q.at -= DT; const t = q.t; if (!t.alive || m.tanks[t.slot] !== t) { q.n = 0; continue; } if (q.at > 0) continue; q.at = .1; q.n--; const s = q.n % 2 ? 1 : -1, a = t.p.yaw + t.p.tur, o = t.f.to, r: Rocket = { id: this.next(), by: t.slot, team: t.team, tgt: q.tgt, px: q.p[0], py: q.p[1], pz: q.p[2], x: o[0] + Math.cos(a) * s * 1.1, y: o[1] + .9, z: o[2] - Math.sin(a) * s * 1.1, vx: Math.sin(a) * 5 + Math.cos(a) * s * (2 + q.n * .5) + t.p.vx, vy: 16, vz: Math.cos(a) * 5 - Math.sin(a) * s * (2 + q.n * .5) + t.p.vz, t: 0 }; this.rockets.push(r); this.ev('rk', { s: t.slot, i: r.id, g: r.tgt, p: [r2(r.x), r2(r.y), r2(r.z)], v: [r2(r.vx), r2(r.vy), r2(r.vz)], q: q.p.map(r2) }); } if (this.salvo.length) this.salvo = this.salvo.filter(q => q.n > 0);
    for (const b of this.balls) { if (b.t > 90) continue; const x = b.x, y = b.y, z = b.z, r = stepBall(b, w, DT); let dead = r === 2, vic: Tank | null = null; const g = this.guard(x, y, z, b.x, b.y, b.z, b.team); if (g) { this.absorb(g.d, 420, [b.x, b.y, b.z]); dead = true; } else for (const t of m.tanks) if (t?.alive && t.team !== b.team && (t.p.x - b.x) ** 2 + (t.p.z - b.z) ** 2 < 64 && Tech.cross(t, x, y, z, b.x, b.y, b.z, .75) >= 0) { vic = t; break; } if (vic) { this.hit(b.by, vic, 430, K.Plasma); dead = true; } if (dead) { if (!g) this.boom(b.x, b.y, b.z, 5, vic ? 170 : 240, b.by, b.team, K.Plasma, vic); this.ev('pop', { i: b.id, s: b.by, p: [r2(b.x), r2(b.y), r2(b.z)] }); b.t = 99; } else if (r === 1) this.ev('bnc', { i: b.id, s: b.by, p: [r2(b.x), r2(b.y), r2(b.z)], v: [r2(b.vx), r2(b.vz)] }); } if (this.balls.length) this.balls = this.balls.filter(b => b.t < 90);
    for (const r of this.rockets) { if (r.t > 90) continue; const v = r.tgt >= 0 ? m.tanks[r.tgt] : null; if (v?.alive && !(v.fx[K.Cloak] > 0)) { r.px = v.p.x; r.py = v.p.y + 1; r.pz = v.p.z; } const x = r.x, y = r.y, z = r.z; stepRocket(r, r.px, r.py, r.pz, DT); let end = r.t > 6, vic: Tank | null = null; const g = this.guard(x, y, z, r.x, r.y, r.z, r.team); if (g) { this.absorb(g.d, 130, [r.x, r.y, r.z]); end = true; } else { for (const t of m.tanks) if (t?.alive && t.team !== r.team && (t.p.x - r.x) ** 2 + (t.p.z - r.z) ** 2 < 64 && Tech.cross(t, x, y, z, r.x, r.y, r.z, .35) >= 0) { vic = t; end = true; break; } if (!vic && w.segment(x, y, z, r.x, r.y, r.z)) { const h = w.hit.t; r.x = x + (r.x - x) * h; r.y = y + (r.y - y) * h; r.z = z + (r.z - z) * h; end = true; } if (vic && vic.aps > 0 && vic.shield <= 0) { vic.aps--; vic.apsT = Math.max(vic.apsT, 26); this.ev('aps', { s: vic.slot, by: r.by, i: -1, p: [r2(r.x), r2(r.y), r2(r.z)] }); vic = null; } else if (vic) this.hit(r.by, vic, 128 * m.rng.range(.9, 1.1), K.Swarm); else if (end) this.boom(r.x, r.y, r.z, 3.6, 80, r.by, r.team, K.Swarm, null); } if (end) { this.ev('rkt', { i: r.id, s: r.by, p: [r2(r.x), r2(r.y), r2(r.z)] }); r.t = 99; } } if (this.rockets.length) this.rockets = this.rockets.filter(r => r.t < 90);
    for (const b of this.bombs) { b.t -= DT; if (b.t <= 0) { this.holes.push({ id: b.id, by: b.by, team: b.team, x: b.x, y: b.y, z: b.z, t: TECH[K.Hole].dur }); this.ev('hole', { i: b.id, s: b.by, p: [r2(b.x), r2(b.y), r2(b.z)] }); } } if (this.bombs.length) this.bombs = this.bombs.filter(b => b.t > 0);
    for (const h of this.holes) { h.t -= DT; const R = RANGE.holeR; for (const t of m.tanks) { if (!t?.alive || t.team === h.team || t.shield > 0 || t.p.lt > 0 || t.boss) continue; const dx = h.x - t.p.x, dz = h.z - t.p.z, D = hyp2(dx, dz); if (D > R || D < .8 || Math.abs(t.p.y - h.y) > 9) continue; const v = 6.4 * Math.sqrt(1 - D / R) + 1, x = t.p.x + (dx / D * v + dz / D * 1.4) * DT, z = t.p.z + (dz / D * v - dx / D * 1.4) * DT; if (m.blocked(x, z, 1.9) && !m.blocked(t.p.x, t.p.z, 1.9)) continue; t.p.x = x; t.p.z = z; }
      if (h.t <= 0) { const o = m.tanks[h.by], k0 = o?.stats.kills ?? 0; this.ev('crush', { i: h.id, s: h.by, p: [r2(h.x), r2(h.y), r2(h.z)] }); for (const v of m.tanks) if (v?.alive && v.team !== h.team) { const D = hyp2(v.p.x - h.x, v.p.z - h.z); if (D < R * .8 && !this.shelters(v, h.x, h.y, h.z)) { this.hit(h.by, v, 980 * (1 - D / (R * .8) * .72), K.Hole); const l = D || 1; v.p.vx += (v.p.x - h.x) / l * 6; v.p.vz += (v.p.z - h.z) / l * 6; } } if (o && o.stats.kills > k0 + 1) m.medal(o, 'crunch'); w.near(h.x, h.z, 7, (b, id) => { if (b.hp > 0) this.soft.push(id); }); while (this.soft.length) m.hitProp(this.soft.pop()!, 900, h.by); } } if (this.holes.length) this.holes = this.holes.filter(h => h.t > 0);
    for (const d of this.domes) { d.t -= DT; if (d.t <= 0 || d.hp <= 0) { this.ev('dend', { i: d.id, b: d.hp <= 0 ? 1 : 0 }); d.t = 0; } } if (this.domes.length) this.domes = this.domes.filter(d => d.t > 0);
  }
  /** what somebody who joins has to know */
  now() { return { domes: this.domes.map(d => ({ s: d.by, i: d.id, p: [r2(d.x), r2(d.y), r2(d.z)], t: r2(d.t) })) }; }
}
const A: V3 = [0, 0, 0], B: V3 = [0, 0, 0];
