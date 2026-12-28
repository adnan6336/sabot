import { clamp, hyp2, V3 } from './math';
import { navOf } from './nav';
import { DT, GRAV } from './physics';
import type { Match, Shell, Tank } from './sim';
import { K } from './tech';
import type { TankId } from './tanks';
import type { Spawn } from './world';

/** Ways to play that need more than kills and zones. */
export type Extra = { k: 1; cores: { home: boolean; by: number; x: number; z: number }[] } | { k: 2; wave: number; left: number; lives: number; rest: number; boss: number } | { k: 3; x: number; y: number; z: number; vx: number; vy: number; vz: number; hold: number } | { k: 4; lv: number[] };
/** what a bot should do now: a place to go, and in football also what to shoot at */
export interface Wish { x: number; z: number; /** stay there */ stay?: boolean; /** more important than any enemy */ must?: boolean; /** ... and than any crate, at once */ now?: boolean; /** may fetch a crate on the way */ idle?: boolean }
export interface Game { step(): void; state(): Extra; /** what never changes, told once to everybody who joins */ info?(): unknown; killed?(v: Tank, a: Tank | null, how: number): void; place?(t: Tank): Spawn | null; wish?(t: Tank): Wish | null; /** something for bots to shoot at */ mark?(t: Tank): V3 | null; /** seconds until this weapon comes back by itself */ refill?(k: K): number; /** the part of its way after which a shell hits something of the game, or 2 */ shell?(s: Shell, nx: number, ny: number, nz: number): number; boom?(x: number, y: number, z: number, R: number, power: number): void }
const r2 = (x: number) => Math.round(x * 100) / 100;

// ---- arms race ------------------------------------------------------------------------
/** one weapon after the other; the last kill has to be made with the gun alone */
export const LADDER: K[] = [K.Plasma, K.Rail, K.Swarm, K.Tesla, K.Hole, K.Over, K.Jump, K.None];
const REFILL: Partial<Record<K, number>> = { [K.Plasma]: 3.2, [K.Rail]: 4, [K.Swarm]: 6, [K.Tesla]: 7, [K.Hole]: 6, [K.Over]: 7, [K.Jump]: 3.5 };
export class ArmsRace implements Game {
  constructor(private m: Match) { }
  step() { for (const t of this.m.tanks) if (t?.alive && !t.tech && t.techCd <= 0) { const k = LADDER[Math.min(t.arm, LADDER.length - 1)]; if (k) { this.m.tech.give(t, k, k === K.Jump ? 2 : k === K.Rail ? 1 : undefined); } } if (this.m.clock >= this.m.limit) { const b = this.m.ranking()[0]; this.m.finish(b ? b.slot : -1); } }
  refill(k: K) { return REFILL[k] ?? 4; }
  killed(v: Tank, a: Tank | null, how: number) { if (!a || a === v || a.team === v.team) return; a.arm++; a.tech = 0; a.techN = 0; a.techCd = .8; this.m.events.push({ e: 'arm', s: a.slot, n: a.arm }); if (how === 10 + K.Jump && v.arm > 0) { v.arm--; this.m.events.push({ e: 'arm', s: v.slot, n: v.arm, d: 1 }); } if (a.arm >= LADDER.length) this.m.finish(a.slot); }
  state(): Extra { const lv = new Array(16).fill(0); for (const t of this.m.tanks) if (t) lv[t.slot] = Math.min(15, t.arm); return { k: 4, lv }; }
}

// ---- core rush ------------------------------------------------------------------------
export class CoreRush implements Game {
  home: { x: number; z: number }[] = []; c: { x: number; z: number; by: number; home: boolean; t: number }[];
  constructor(private m: Match) {
    const w = m.w, nav = navOf(w), S = w.info.spawns[0], mx = S.reduce((a, s) => a + s.x, 0) / S.length, z0 = S.reduce((a, s) => a + s.z, 0) / S.length, dir = z0 < 0 ? 1 : -1, deep = w.info.small ? 38 : 75; let b: [number, number] = [mx, z0 + dir * deep], bs = -1e9, tw = 1; const pads = w.info.pads ?? [];
    for (let z = -28; z <= 28; z += 2) for (let x = -40; x <= 40; x += 2) { const X = mx + x, Z = z0 + dir * deep + z; if (!nav.open(X, Z) || w.slope(X, Z) > .1 || w.water > -900 && w.height(X, Z) < w.water) continue; for (const q of [-1, 1]) { const r = Math.min(nav.room(X, Z), nav.open(q * X, -Z) ? nav.room(q * X, -Z) : 0, 7); if (r < 4) continue; let s = r - Math.hypot(x, z * 1.4) * .06; for (const p of pads) if (hyp2(p[0] - X, p[1] - Z) < 14) s -= 3; if (s > bs) { bs = s; b = [X, Z]; tw = q; } } }
    this.home = [{ x: b[0], z: b[1] }, { x: tw * b[0], z: -b[1] }]; this.c = this.home.map(h => ({ x: h.x, z: h.z, by: -1, home: true, t: 0 }));
  }
  info() { return { homes: this.home.map(h => [r2(h.x), r2(h.z)]) }; }
  private back(i: number, why: string, s = -1) { const c = this.c[i], h = this.home[i]; if (c.by >= 0) { const t = this.m.tanks[c.by]; if (t) t.core = false; } c.x = h.x; c.z = h.z; c.by = -1; c.home = true; this.m.events.push({ e: why, i, s }); }
  private drop(i: number) { const c = this.c[i], t = c.by >= 0 ? this.m.tanks[c.by] : null; if (t) { t.core = false; const nav = navOf(this.m.w), k = nav.snap(nav.idx(t.p.x, t.p.z)), [x, z] = nav.open(t.p.x, t.p.z) ? [t.p.x, t.p.z] : nav.pos(k); c.x = x; c.z = z; } c.by = -1; c.t = 22; this.m.events.push({ e: 'cdrop', i, p: [r2(c.x), r2(c.z)] }); }
  killed(v: Tank) { for (let i = 0; i < 2; i++) if (this.c[i].by === v.slot) this.drop(i); }
  step() {
    const m = this.m; if (m.phase !== 'live') return; for (let i = 0; i < 2; i++) {
      const c = this.c[i]; if (c.by >= 0) {
        const t = m.tanks[c.by]; if (!t || !t.alive) { this.drop(i); continue; } c.x = t.p.x; c.z = t.p.z; t.fx[K.Cloak] = 0; const h = this.home[t.team]; m.expose(t); if (hyp2(h.x - c.x, h.z - c.z) < 6.5 && t.p.lt <= 0) { m.score[t.team]++; t.stats.caps++; m.give(t, 260, 'core'); m.medal(t, 'banner'); this.back(i, 'cscore', t.slot); if (m.score[t.team] >= 3) m.finish(t.team); } continue;
      }
      let own: Tank | null = null, thief: Tank | null = null; for (const t of m.tanks) if (t?.alive && t.p.lt <= 0 && hyp2(t.p.x - c.x, t.p.z - c.z) < 4.8) { if (t.team === i) own = t; else thief ??= t; }
      if (own && !c.home) { m.give(own, 60, 'rescue'); this.back(i, 'cback', own.slot); } else if (thief) { c.by = thief.slot; c.home = false; thief.core = true; thief.fx[K.Cloak] = 0; m.give(thief, 40, 'steal'); m.events.push({ e: 'cget', i, s: thief.slot }); } else if (!c.home) { c.t -= DT; if (c.t <= 0) this.back(i, 'cback'); }
    }
    if (m.clock >= m.limit) m.finish(m.score[0] === m.score[1] ? -1 : m.score[0] > m.score[1] ? 0 : 1);
  }
  wish(t: Tank): Wish | null {
    const mine = this.c[t.team], foe = this.c[1 - t.team], h = this.home[t.team]; if (t.core) return { x: h.x, z: h.z, must: true, now: true }; const role = (t.slot >> 1) % 4;
    if (mine.by >= 0 && role !== 0) return { x: mine.x, z: mine.z, must: hyp2(mine.x - t.p.x, mine.z - t.p.z) > 30, now: true }; if (!mine.home && mine.by < 0 && hyp2(mine.x - t.p.x, mine.z - t.p.z) < (role === 3 ? 200 : 60)) return { x: mine.x, z: mine.z, must: true };
    if (foe.by >= 0) { const a = this.m.rng.next() * 6.28; return role === 3 ? { x: h.x + Math.sin(a) * 14, z: h.z + Math.cos(a) * 14, stay: true } : { x: foe.x + Math.sin(a) * 9, z: foe.z + Math.cos(a) * 9, idle: true }; } if (role === 3) { const a = this.m.rng.next() * 6.28; return { x: h.x + Math.sin(a) * 15, z: h.z + Math.cos(a) * 15, stay: true, idle: true }; } if (role === 2 && this.m.rng.next() < .6) return null; return { x: foe.x, z: foe.z, must: role === 0, idle: true };
  }
  state(): Extra { return { k: 1, cores: this.c.map(c => ({ home: c.home, by: c.by, x: c.x, z: c.z })) }; }
}

// ---- robot waves ----------------------------------------------------------------------
export const WAVES = 7;
export class Horde implements Game {
  wave = 0; left = 0; rest = 5; lives = 0; private at = 0; private boss = 0; private begun = false;
  constructor(private m: Match) { }
  private get people() { return this.m.tanks.filter(t => t?.human) as Tank[]; } private get robots() { return this.m.tanks.filter(t => t?.robot) as Tank[]; }
  private open() { const m = this.m, w = ++this.wave, n = this.people.length, allies = m.tanks.filter(t => t && !t.robot).length; this.left = Math.round((3.4 + 1.15 * w) * (.62 + .11 * allies)); this.boss = w % 3 === 0 ? 1 : w === WAVES ? 2 : 0; this.at = 0; m.score[0] = w; m.events.push({ e: 'wave', n: w, c: this.left + this.boss, b: this.boss }); void n; }
  private kind(w: number): TankId { const L: TankId[] = w < 3 ? ['kestrel', 'jackal', 'kestrel', 'warden'] : w < 5 ? ['kestrel', 'warden', 'borzoi', 'jackal'] : w < 8 ? ['warden', 'borzoi', 'viper', 'specter', 'jackal'] : ['rampart', 'halberd', 'specter', 'borzoi', 'viper']; return this.m.rng.pick(L); }
  private send(boss: boolean) {
    const m = this.m, w = this.wave, s = m.add({ pid: '', name: boss ? 'GOLIATH' : 'Robot ' + (1 + m.rng.int(98)), bot: true, skill: clamp(Math.floor((w - 1) / 3) + (boss ? 1 : 0) + (m.botSkill > 1 ? m.botSkill - 1 : 0), 0, 3), tank: boss ? 'rampart' : this.kind(w), lo: [0, 0, 0, 0], cos: [0, 0, 0, w, 0, 0], lvl: w }, 1); const t = m.tanks[s]; if (!t) return false;
    t.robot = true; t.boss = boss; const k = this.people.length; const hard = [.75, 1, 1.18, 1.35][m.botSkill] ?? 1; t.hpK = (boss ? 1.35 + w * .14 + k * .28 : .27 + w * .045) * hard; t.dmgK = (boss ? .7 + w * .04 : .38 + w * .045) * hard; t.dead = .05; m.events.push({ e: 'robot', s, b: boss ? 1 : 0 }); return true;
  }
  place(t: Tank): Spawn | null { if (!t.robot) return null; const m = this.m, I = m.w.info; let b: Spawn | null = null, bs = -1e9; for (const s of [...I.spawns[1], ...I.ffa]) { let d = 400, near = 0; for (const o of m.tanks) if (o?.alive && o !== t) { const D = hyp2(o.p.x - s.x, o.p.z - s.z); if (D < 11) near++; if (!o.robot) d = Math.min(d, D); } if (d < 45) near += 2; const v = -Math.abs(d - 85) * .5 - near * 400 + m.rng.next() * 60; if (v > bs) { bs = v; b = s; } } return b; }
  killed(v: Tank) { if (v.robot) { v.out = true; v.dead = 1e9; this.gone.push([v.slot, 1.2]); return; } if (v.human) { if (this.lives > 0) this.lives--; else { v.out = true; v.dead = 1e9; } } }
  private gone: [number, number][] = [];
  step() {
    const m = this.m; if (m.phase !== 'live') return; if (!this.begun) { this.begun = true; this.lives = 3 + this.people.length; }
    for (const g of this.gone) if ((g[1] -= DT) <= 0) { const t = m.tanks[g[0]]; if (t?.robot && !t.alive) m.remove(g[0]); } this.gone = this.gone.filter(g => g[1] > 0);
    const alive = this.robots.filter(t => t.alive || !t.out).length;
    if (this.rest > 0) { this.rest -= DT; if (this.rest <= 0) this.open(); }
    else if (this.left > 0 || this.boss > 0) { this.at -= DT; const most = Math.min(9, 3 + Math.floor(this.wave * .6) + Math.floor(this.people.length * .5)); if (this.at <= 0 && alive < most) { this.at = this.wave < 3 ? 1.3 : .9; if (this.boss > 0 && (this.left <= 3 || this.wave === WAVES)) { if (this.send(true)) this.boss--; } else if (this.left > 0 && this.send(false)) this.left--; } }
    else if (!alive && !this.gone.length) { // wave cleared: everybody is repaired and comes back
      m.events.push({ e: 'clear', n: this.wave }); for (const t of m.tanks) if (t && !t.robot) { if (t.out) { t.out = false; t.dead = .3; this.lives = Math.max(this.lives, 1); } if (t.alive) t.hp = Math.min(t.d.hp, t.hp + t.d.hp * .5); if (t.human) m.give(t, 40 + this.wave * 12, 'wave'); } if (this.wave >= WAVES) { m.finish(0); return; } if (this.wave % 2 === 0) this.lives++; this.rest = 7;
    }
    const P = this.people; if (P.length && P.every(t => t.out)) m.finish(1); if (m.clock > m.limit) m.finish(1);
    // bosses never run out of tricks
    for (const t of this.robots) if (t.boss && t.alive && !t.tech && t.techCd <= 0) { const L = [K.Swarm, K.Rail, K.Emp, K.Plasma, K.Hole, K.Swarm]; m.tech.give(t, L[Math.floor(m.time() / 6) % L.length]); t.techCd = 4; }
  }
  wish(t: Tank): Wish | null { const m = this.m; if (!t.robot) return null; let b: Tank | null = null, bd = 1e9; for (const o of m.tanks) if (o?.alive && !o.robot && o.fx[K.Cloak] <= 0) { const D = hyp2(o.p.x - t.p.x, o.p.z - t.p.z) * (o.human ? 1 : 1.25) * m.rng.range(.8, 1.2); if (D < bd) { bd = D; b = o; } } if (!b) return null; const a = m.rng.next() * 6.283, r = Math.min(bd * .6, m.rng.range(8, 34)); return { x: b.p.x + Math.sin(a) * r, z: b.p.z + Math.cos(a) * r }; }
  state(): Extra { return { k: 2, wave: this.wave, left: Math.min(255, this.left + this.boss + this.robots.filter(t => t.alive || !t.out).length), lives: Math.min(255, this.lives), rest: Math.max(0, this.rest), boss: this.robots.some(t => t.boss && t.alive) ? 1 : 0 }; }
}

// ---- tank football --------------------------------------------------------------------
export const BALL_R = 2.7;
export interface Orb { x: number; y: number; z: number; vx: number; vy: number; vz: number }
export class Football implements Game {
  b: Orb = { x: 0, y: 6, z: 0, vx: 0, vy: 0, vz: 0 }; hold = 0; private last = -1; private lastT = [-1, -1]; private goalT = 0; private kick = new Float32Array(16);
  constructor(private m: Match) { this.reset(); }
  /** team 0 defends the goal at -z */
  private get G() { return this.m.w.info.goals ?? { z: 60, hw: 11, h: 9, w: 44 }; }
  private reset() { const b = this.b; b.x = b.z = b.vx = b.vz = 0; b.vy = 0; b.y = this.m.w.height(0, 0) + 7; }
  private touch(t: Tank) { this.last = t.slot; this.lastT[t.team] = t.slot; }
  /** a push that somebody gave the ball */
  private push(by: number, x: number, y: number, z: number) { const b = this.b; b.vx += x; b.vy += y; b.vz += z; const v = Math.hypot(b.vx, b.vy, b.vz); if (v > 46) { const k = 46 / v; b.vx *= k; b.vy *= k; b.vz *= k; } const t = by >= 0 ? this.m.tanks[by] : null; if (t) this.touch(t); }
  boom(x: number, y: number, z: number, R: number, power: number) { const b = this.b, dx = b.x - x, dy = b.y - y + .8, dz = b.z - z, d = Math.hypot(dx, dy, dz) || 1; if (d > R + BALL_R + 2) return; const k = power * (1 - d / (R + BALL_R + 2.5)) / d; this.push(-1, dx * k, Math.abs(dy) * k + 1, dz * k); }
  shell(s: Shell, nx: number, ny: number, nz: number): number {
    if (this.hold > 0) return 2; const b = this.b, dx = nx - s.x, dy = ny - s.y, dz = nz - s.z, ox = s.x - b.x, oy = s.y - b.y, oz = s.z - b.z, a = dx * dx + dy * dy + dz * dz || 1e-9, h = ox * dx + oy * dy + oz * dz, c = ox * ox + oy * oy + oz * oz - BALL_R * BALL_R, q = h * h - a * c; if (q < 0) return 2; const f = c <= 0 ? 0 : (-h - Math.sqrt(q)) / a; if (f < 0 || f > 1) return 2;
    const l = Math.sqrt(a), k = s.auto ? 2.4 : s.am.kind === 'HE' ? 24 : 18, px = s.x + dx * f - b.x, py = s.y + dy * f - b.y, pz = s.z + dz * f - b.z; /* half along the shot, half away from the point that was hit */ this.push(s.by, (dx / l * .7 - px / BALL_R * .3) * k, (dy / l * .7 - py / BALL_R * .3) * k + (s.auto ? .5 : 3.5), (dz / l * .7 - pz / BALL_R * .3) * k); this.m.events.push({ e: 'kick', s: s.by, p: [r2(b.x + px), r2(b.y + py), r2(b.z + pz)], k: s.auto ? .3 : 1 }); return f;
  }
  /** everything else that moves the ball: beams, balls of plasma, rockets, black holes */
  beam(by: number, ax: number, ay: number, az: number, bx: number, by_: number, bz: number, k: number) { const b = this.b, dx = bx - ax, dy = by_ - ay, dz = bz - az, L = Math.hypot(dx, dy, dz) || 1, t = clamp(((b.x - ax) * dx + (b.y - ay) * dy + (b.z - az) * dz) / (L * L), 0, 1); if (Math.hypot(ax + dx * t - b.x, ay + dy * t - b.y, az + dz * t - b.z) > BALL_R + .4) return; this.push(by, dx / L * k, 4, dz / L * k); this.m.events.push({ e: 'kick', s: by, p: [r2(b.x), r2(b.y), r2(b.z)], k: 1.4 }); }
  step() {
    const m = this.m, w = m.w, b = this.b, G = this.G; for (let i = 0; i < 16; i++) this.kick[i] = Math.max(0, this.kick[i] - DT); if (m.phase !== 'live') { this.reset(); return; }
    if (this.hold > 0) { this.hold -= DT; if (this.goalT > 0) { this.goalT -= DT; this.fly(DT); if (this.goalT <= 0) { this.reset(); for (const t of m.tanks) if (t) { if (t.alive) m.spawn(t); else t.dead = Math.min(t.dead, .2); } m.events.push({ e: 'kickoff' }); } } else this.reset(); return; }
    for (const h of m.tech.holes) { const dx = h.x - b.x, dz = h.z - b.z, D = hyp2(dx, dz); if (D < 20 && D > .5) { b.vx += dx / D * 26 * DT; b.vz += dz / D * 26 * DT; } }
    for (let i = 0; i < 2; i++) this.fly(DT / 2);
    for (const t of m.tanks) {
      if (!t?.alive) continue; const c = Math.cos(t.p.yaw), s = Math.sin(t.p.yaw), H = t.d.hull, dx = b.x - t.p.x, dy = b.y - t.p.y - H.height * .5, dz = b.z - t.p.z, lx = dx * c - dz * s, lz = dx * s + dz * c, qx = clamp(lx, -H.half[0], H.half[0]), qy = clamp(dy, -H.height * .5, H.height * .5), qz = clamp(lz, -H.half[2], H.half[2]); let ex = lx - qx, ey = dy - qy, ez = lz - qz, d = Math.hypot(ex, ey, ez); if (d > BALL_R) continue; if (d < 1e-3) { ex = 0; ey = 1; ez = 0; d = 1; }
      ex /= d; ey /= d; ez /= d; ey = Math.max(-.2, ey); const wx = ex * c + ez * s, wz = -ex * s + ez * c, dep = BALL_R - d; b.x += wx * dep; b.z += wz * dep; b.y += Math.max(0, ey) * dep; const rel = (t.p.vx - b.vx) * wx + (t.p.vy - b.vy) * ey + (t.p.vz - b.vz) * wz; if (rel > 0) { const j = rel * 1.55; this.push(t.slot, wx * j, ey * j + Math.min(3.5, rel * .22), wz * j); const k = Math.min(.12, 3 / t.d.mass); t.p.vx -= wx * rel * k; t.p.vz -= wz * rel * k; if (rel > 4 && this.kick[t.slot] <= 0) { this.kick[t.slot] = .4; m.events.push({ e: 'kick', s: t.slot, p: [r2(b.x - wx * BALL_R), r2(b.y), r2(b.z - wz * BALL_R)], k: Math.min(1.2, rel / 16) }); } }
    }
    if (Math.abs(b.z) > G.z + BALL_R * .4 && Math.abs(b.x) < G.hw + 1) { const side = b.z > 0 ? 0 : 1; m.score[side]++; const own = this.last >= 0 && m.tanks[this.last]?.team !== side, s = own ? this.lastT[side] : this.last, t = s >= 0 ? m.tanks[s] : null; if (t && t.team === side) { t.stats.caps++; m.give(t, 200, 'goal'); m.medal(t, 'banner'); } m.events.push({ e: 'goal', t: side, s: own ? this.last : s, o: own ? 1 : 0 }); this.last = -1; this.lastT = [-1, -1]; if (m.score[side] >= 5) { m.finish(side); return; } this.goalT = 3.2; this.hold = 6.2; }
    if (m.clock >= m.limit) { if (m.score[0] !== m.score[1] || m.clock > m.limit + 90) m.finish(m.score[0] === m.score[1] ? -1 : m.score[0] > m.score[1] ? 0 : 1); }
  }
  private n: V3 = [0, 1, 0];
  private fly(dt: number) {
    const b = this.b, w = this.m.w, G = this.G; b.vy -= GRAV * 1.15 * w.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; const g = w.support(b.x, b.z, b.y) + BALL_R; if (b.y < g) { b.y = g; if (b.vy < -2) b.vy *= -.62; else b.vy = 0; const k = Math.exp(-dt * .4), n = w.normal(b.x, b.z, this.n); b.vx = b.vx * k + n[0] * 16 * dt; b.vz = b.vz * k + n[2] * 16 * dt; } const air = Math.exp(-dt * .06); b.vx *= air; b.vz *= air;
    const top = g + 26; if (b.y > top) { b.y = top; b.vy = Math.min(0, b.vy) * .6; }
    w.near(b.x, b.z, BALL_R + 1, q => { if (Math.abs(b.y - q.y) > q.hy + BALL_R) return; const dx = b.x - q.x, dz = b.z - q.z, lx = dx * q.c - dz * q.s, lz = dx * q.s + dz * q.c, ly = b.y - q.y, cx = clamp(lx, -q.hx, q.hx), cy = clamp(ly, -q.hy, q.hy), cz = clamp(lz, -q.hz, q.hz); let ex = lx - cx, ey = ly - cy, ez = lz - cz, d = Math.hypot(ex, ey, ez); if (d >= BALL_R) return; if (d < 1e-3) { const px = q.hx - Math.abs(lx), pz = q.hz - Math.abs(lz); if (px < pz) { ex = Math.sign(lx) || 1; ez = 0; } else { ex = 0; ez = Math.sign(lz) || 1; } ey = 0; d = -Math.min(px, pz); } else { ex /= d; ey /= d; ez /= d; } const nx = ex * q.c + ez * q.s, nz = -ex * q.s + ez * q.c, dep = BALL_R - d; b.x += nx * dep; b.y += ey * dep; b.z += nz * dep; const v = b.vx * nx + b.vy * ey + b.vz * nz; if (v < 0) { b.vx -= nx * v * 1.74; b.vy -= ey * v * 1.6; b.vz -= nz * v * 1.74; } });
    // the ends of the pitch, open only where the goals are
    if (Math.abs(b.z) > G.z - BALL_R && !(Math.abs(b.x) < G.hw - BALL_R * .7 && b.y < G.h)) { const s = Math.sign(b.z); b.z = s * (G.z - BALL_R); if (b.vz * s > 0) b.vz *= -.78; } if (Math.abs(b.z) > G.z + 6) { b.z = Math.sign(b.z) * (G.z + 6); b.vz *= -.3; } const X = Math.min(w.half - 1, (G.w ?? 999)) - BALL_R; if (Math.abs(b.x) > X) { b.x = Math.sign(b.x) * X; b.vx *= -.78; }
  }
  /** the nearest one gets behind the ball and drives through it, one stays in front of the own goal, the others wait behind the play */
  wish(t: Tank): Wish | null {
    const b = this.b, G = this.G, s = t.team ? -1 : 1, D = hyp2(b.x - t.p.x, b.z - t.p.z), lead = Math.min(1, D / 26), bx = clamp(b.x + b.vx * lead, -this.wide, this.wide), bz = clamp(b.z + b.vz * lead, 3 - G.z, G.z - 3), near = (o: Tank) => hyp2(o.p.x - bx, o.p.z - bz) + ((o.p.z - bz) * s > 4 ? 14 : 0) /* already past the ball */; let rank = 0, back = true; const me = near(t);
    for (const o of this.m.tanks) if (o?.alive && o !== t && o.team === t.team) { const v = near(o); if (v < me || v === me && o.slot < t.slot) rank++; if (o.brain && o.p.z * s < t.p.z * s) back = false; }
    if (this.hold > 0) return { x: bx + (t.slot % 5 - 2) * 9, z: -s * 24, must: true }; if (rank > 0 && back) return { x: clamp(bx * .5, -G.hw * .8, G.hw * .8), z: -s * (G.z - 8), stay: true, must: true, idle: true }; if (rank > 1) return { x: clamp(bx * .55 + (t.slot % 3 - 1) * 17, -this.wide, this.wide), z: clamp(bz - s * 24, 8 - G.z, G.z - 8), must: true, idle: true };
    const A = Math.atan2(clamp(bx * .3, -G.hw * .5, G.hw * .5) - bx, s * (G.z + 3) - bz), nav = navOf(this.m.w); let ux = Math.sin(A), uz = Math.cos(A); for (const a of [0, .3, -.3, .6, -.6, .9, -.9, 1.2, -1.2, 1.5, -1.5]) { const x = Math.sin(A + a), z = Math.cos(A + a); if (nav.room(bx - x * 8.5, bz - z * 8.5) > 1.9) { ux = x; uz = z; break; } }
    const dx = t.p.x - bx, dz = t.p.z - bz, along = dx * ux + dz * uz, side = dx * uz - dz * ux; if (along < -1 && Math.abs(side) < 3.4 - along * .22) return { x: bx + ux * 8, z: bz + uz * 8, must: true }; const q = along > -5 ? (side < 0 ? -1 : 1) * 8.5 : 0; return { x: bx - ux * 10.5 + uz * q, z: bz - uz * 10.5 - ux * q, must: true };
  }
  private get wide() { return Math.min(this.m.w.half - 4, this.G.w ?? 44); }
  /** a shot that helps: it pushes the ball toward the enemy goal, or at least out of the own half */
  mark(t: Tank): V3 | null {
    const b = this.b, G = this.G, s = t.team ? -1 : 1, g = t.f.go; if (this.hold > 0) return null; const D = Math.hypot(b.x - g[0], b.z - g[2]); if (D < 6 || D > 125) return null; const T = D / t.d.ammo[t.ammo].vel, x = b.x + b.vx * T, y = b.y + b.vy * T * .5, z = b.z + b.vz * T, ux = (x - g[0]) / D, uz = (z - g[2]) / D, l = hyp2(x, s * (G.z + 2) - z) || 1, wx = -x / l, wz = (s * (G.z + 2) - z) / l, k = ux * wx + uz * wz; if (k < .45 && !(uz * s > .5 && z * s < 5)) return null;
    /* hit it on the side that is away from where it has to go */ const px = uz, pz = -ux, side = clamp((wx * px + wz * pz) * 1.6, -1, 1); return [x - px * side * BALL_R * .55, y - BALL_R * .3, z - pz * side * BALL_R * .55];
  }
  state(): Extra { const b = this.b; return { k: 3, x: b.x, y: b.y, z: b.z, vx: b.vx, vy: b.vy, vz: b.vz, hold: Math.max(0, this.hold) }; }
}

