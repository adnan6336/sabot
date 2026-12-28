import { clamp, wrap, V3, hyp2, angLerp } from '../../shared/math';
import { Cmd, Ev, Match, MAX, Mode, newCmd, Wreck } from '../../shared/sim';
import { derive, Derived, Loadout, TankId, cleanLoadout, SPECIAL } from '../../shared/tanks';
import { copyPhys, DT, Frame, frameOf, landing, leap, Mob, newFrame, newPhys, Obb, Phys, solveElev, StepOut, stepTank } from '../../shared/physics';
import { K } from '../../shared/tech';
import { BoardRow, C_JSON, decSnap, encInput, F_ALIVE, F_SEEN, jsonMsg, OwnSnap, quant, readJson, RosterRow, S_JSON, S_SNAP, Snap, TankSnap } from '../../shared/proto';
import type { World } from '../../shared/world';
import type { Link } from './link';

interface Smp { k: number; s: TankSnap }
/** one of sixteen vehicles as the client knows it */
export interface Ent { slot: number; name: string; bot: boolean; team: number; tank: TankId; lo: Loadout; cos: number[]; lvl: number; d: Derived; on: boolean; alive: boolean; seen: boolean; flags: number; hp: number; era: number; mods: number; p: Phys; f: Frame; buf: Smp[]; spd: number; lastSeen: number; born: number; /** sci-fi effects (X in tech.ts); 1 = robot, 2 = giant robot */ fx: number; robot: number }
export interface MatchInfo { slot: number; map: string; mode: Mode; code: string; open: boolean; solo: boolean; round: number; props: number[]; wrecks: Wreck[]; smokes: any[]; now: number; /** crates with future tech on this battlefield, and what of it is running already */ sci?: boolean; tech?: { domes: { s: number; i: number; p: number[]; t: number }[] }; /** what stands still in this way to play, such as the homes of the cores */ game?: any }
export interface Handlers { match(m: MatchInfo): void; event(e: Ev, tick: number): void; board(b: BoardRow[]): void; result(r: any): void; roster(): void; chat(s: number, n: number, p?: [number, number]): void; votes(v: Record<string, number>): void; error(m: string): void; predictCrush(i: number): void; lostProps(l: number[]): void }

/** clock, interpolation, prediction and reconciliation */
export class Session {
  ents: (Ent | null)[] = new Array(MAX).fill(null); me = -1; info: MatchInfo | null = null; snap: Snap | null = null; own: OwnSnap | null = null; world: World | null = null; board: BoardRow[] = []; cmd: Cmd = newCmd(); seq = 0; rtt = 0; jitter = 0; interp = 2.2; lost = 0;
  // prediction
  cur = newPhys(); prev = newPhys(); private hist: { q: number; c: Cmd; }[] = []; private acc = 0; private err: [number, number, number, number] = [0, 0, 0, 0]; view = newPhys(); private frame = newFrame(); private ang = { ay: 0, ap: 0 }; private out: StepOut = { land: 0, crushed: [], bump: 0, rammed: -1, ram: 0 }; private mob: Mob = { engine: 1, tracks: 1, turret: 1, boost: 1, siege: false }; predicted = false; predDead = new Map<number, number>(); landed = 0; bumped = 0;
  // clock
  private off = -1e9; private jit = 0; now = 0; rt = 0; private evq: { k: number; e: Ev }[] = []; private pingT = 0; private lastSnapAt = 0; serverTick = 0; bytes = 0; snaps = 0; reloadAt = 0; ownShots = 0; private localFire = -9; closed = false;
  constructor(public link: Link, private h: Handlers) { link.onsnap = s => { try { if (!this.closed) this.onSnap(s); } catch (e) { console.error(e); } }; link.onmsg = b => { try { this.recv(b); } catch (e) { console.error(e); } }; link.onclose = (c, w) => { this.closed = true; h.error(({ 4000: 'version', 4001: 'replaced', 4002: 'full', 4003: 'flood', 4004: 'idle', 4005: 'noroom', 4010: 'host' } as Record<number, string>)[c] ?? (w === 'timeout' ? 'timeout' : 'lost')); }; }
  get mine() { return this.me >= 0 ? this.ents[this.me] : null; }
  json(o: unknown) { this.link.send(jsonMsg(C_JSON, o)); }
  close() { this.closed = true; this.link.onclose = null; this.link.onmsg = null; this.link.onsnap = null; this.link.close(); }
  private recv(b: ArrayBuffer) {
    if (this.closed) return; const ty = new Uint8Array(b)[0]; this.bytes += b.byteLength; if (ty === S_SNAP) { this.onSnap(decSnap(b)); return; } if (ty !== S_JSON) return; const j = readJson(b);
    switch (j.t) {
      case 'match': this.reset(); this.info = j; this.me = j.slot; this.roster(j.r); this.h.match(j); break; case 'roster': this.roster(j.r); this.h.roster(); break; case 'board': this.board = j.b; this.h.board(j.b); break; case 'result': this.board = j.b; this.h.result(j); break;
      case 'chat': this.h.chat(j.s, j.n, j.p); break; case 'votes': this.h.votes(j.v); break; case 'props': this.h.lostProps(j.p); break; case 'err': this.h.error(j.m); break;
      case 'pong': { const r = performance.now() - j.c; this.rtt = this.rtt ? this.rtt + (r - this.rtt) * .3 : r; break; }
    }
  }
  private reset() { this.ents.fill(null); this.snap = null; this.own = null; this.hist.length = 0; this.evq.length = 0; this.off = -1e9; this.predicted = false; this.predDead.clear(); this.err = [0, 0, 0, 0]; this.acc = 0; this.world = null; this.board = []; this.serverTick = 0; this.ownShots = 0; this.localFire = -9; }
  private roster(r: RosterRow[]) {
    const has = new Set(r.map(x => x.s)); for (let i = 0; i < MAX; i++) if (!has.has(i)) this.ents[i] = null;
    for (const x of r) { const lo = cleanLoadout(x.lo); let e = this.ents[x.s]; if (!e || e.name !== x.n) e = this.ents[x.s] = { slot: x.s, name: x.n, bot: !!x.b, team: x.t, tank: x.k, lo, cos: x.c, lvl: x.l, d: derive(x.k, lo), fx: 0, robot: x.z ?? 0, on: false, alive: false, seen: false, flags: 0, hp: 0, era: 0, mods: 0, p: newPhys(), f: newFrame(), buf: [], spd: 0, lastSeen: -9, born: 0 }; e.name = x.n; e.bot = !!x.b; e.team = x.t; e.cos = x.c; e.lvl = x.l; if (e.tank !== x.k || e.lo.join() !== lo.join()) { e.tank = x.k; e.lo = lo; e.d = derive(x.k, lo); } if (x.h) e.d = { ...derive(x.k, lo), hp: Math.round(derive(x.k, lo).hp * x.h) }; }
  }
  private onSnap(s: Snap) {
    const t = performance.now() / 1000; this.snaps++; this.lastSnapAt = t; if (this.snap && s.tick <= this.snap.tick) return; const o = s.tick - t * 30; if (this.off < -1e8) this.off = o; const late = this.off - o; if (o > this.off) this.off += Math.min(1, (o - this.off) * .5); else this.off += (o - this.off) * .012; this.jit += (Math.abs(late) - this.jit) * .06; this.jitter = this.jit; if (Math.abs(o - this.off) > 20) this.off = o;
    this.snap = s; this.serverTick = s.tick; for (const q of s.tanks) { const e = this.ents[q.slot]; if (!e) continue; e.on = true; e.buf.push({ k: s.tick, s: q }); if (e.buf.length > 30) e.buf.shift(); e.flags = q.flags; e.hp = q.hp; e.era = q.era; e.mods = q.mods; e.fx = q.fx; const al = !!(q.flags & F_ALIVE); if (al && !e.alive) { e.born = s.tick; e.buf = e.buf.slice(-1); } e.alive = al; e.seen = !!(q.flags & F_SEEN); if (e.seen) e.lastSeen = t; }
    if (s.own) this.reconcile(s.own); s.events.forEach((e, i) => { const k = s.ek?.[i] ?? s.tick; if (this.urgent(e)) this.h.event(e, k); else this.evq.push({ k, e }); });
  }
  /** things that concern this player are shown at once, the rest plays on the delayed timeline of other vehicles */
  private urgent(e: Ev) { const m = this.me; switch (e.e) { case 'medal': case 'pts': case 'sup': case 'fix': case 'rep': case 'fd': case 'burn': case 'spec': case 'land': case 'smoke': case 'pod': case 'rch': case 'rail': case 'ball': case 'swm': case 'rk': case 'tech': case 'toff': case 'bomb': case 'emp': case 'leap': case 'no': case 'down': case 'dome': case 'stun': case 'arm': return e.s === m; case 'zone': case 'go': case 'over': case 'join': case 'leave': case 'strike': case 'prop': case 'cget': case 'cback': case 'cdrop': case 'cscore': case 'goal': case 'kickoff': case 'wave': case 'clear': case 'robot': return true; case 'bnc': case 'pop': case 'rkt': return e.s === m; case 'td': case 'dz': return e.s === m || e.v === m; case 'zap': return e.s === m || e.v.includes(m); case 'hit': case 'bl': case 'ram': return e.s === m || e.v === m; case 'kill': return e.v === m || e.k === m; case 'shot': return e.s === m; case 'spawn': case 'gone': return e.s === m; case 'imp': return true; case 'aps': return e.s === m || e.by === m; } return false; }
  // ---- prediction ------------------------------------------------------------
  private obst: Obb[] = [];
  private obstacles() { const o = this.obst; o.length = 0; for (const e of this.ents) { if (!e || e.slot === this.me || !e.alive || !e.buf.length) continue; const q = e.buf[e.buf.length - 1].s; o.push({ x: q.x, z: q.z, y: q.y, hx: e.d.hull.half[0], hz: e.d.hull.half[2], c: Math.cos(q.yaw), s: Math.sin(q.yaw), h: 2, m: e.d.mass, vx: q.vx, vz: q.vz }); } for (const w of this.wrecks) { const h = derive(w.tank, w.lo).hull.half; o.push({ x: w.x, z: w.z, y: w.y, hx: h[0], hz: h[2], c: Math.cos(w.yaw), s: Math.sin(w.yaw), h: 2, m: 400, vx: 0, vz: 0 }); } return o; }
  wrecks: Wreck[] = [];
  /** the server computes turret angles from the aim point in exactly this way */
  private aim(p: Phys, d: Derived, c: Cmd, ammo: number) { const f = frameOf(p, d, this.frame), a = c.aim, dx = a[0] - f.go[0], dy = a[1] - f.go[1], dz = a[2] - f.go[2], h = hyp2(dx, dz); c.ay = Math.atan2(dx, dz); c.ap = h > 1.5 ? solveElev(h, dy, d.ammo[Math.min(ammo, d.ammo.length - 1)].vel) : 0; }
  private stepOwn(p: Phys, c: Cmd, first: boolean) {
    const e = this.mine!, w = this.world!, own = this.own!; this.aim(p, e.d, c, own.ammo); Match.mobOf(e.mods, own.spec, e.tank, !!(e.flags & 32), this.mob, e.fx); const hold = this.snap?.phase === 0; if (c.tech && own.tech === K.Jump && own.techCd <= 0 && own.stun <= 0 && p.lt <= 0 && this.snap?.phase === 1) { const q = landing(w, p.x, p.z, c.aim[0], c.aim[2], this.spot); if (q) leap(p, w, q.x, q.z); } const th = c.thr, st = c.str; if (hold) { c.thr = 0; c.str = 0; } stepTank(p, c, e.d, this.mob, w, this.obstacles(), this.out); c.thr = th; c.str = st;
    if (first) { if (this.out.land > 3) this.landed = Math.max(this.landed, this.out.land); this.bumped = Math.max(this.bumped, this.out.bump); for (const i of this.out.crushed) if (w.alive[i]) { w.alive[i] = 0; this.predDead.set(i, performance.now()); this.h.predictCrush(i); } }
  }
  private spot = { x: 0, z: 0 }; private sent = new Float64Array(64);
  private reconcile(o: OwnSnap) {
    if (this.link.gap && o.ack) { const at = this.sent[o.ack & 63], r = performance.now() - at; if (at && r < 3000) this.rtt = this.rtt ? this.rtt + (r - this.rtt) * .1 : r; }
    const e = this.mine, w = this.world; this.own = o; if (o.shots !== this.ownShots) { this.ownShots = o.shots; } if (!e || !w || !e.alive) { this.predicted = false; this.hist.length = 0; copyPhys(this.cur, o.p); copyPhys(this.prev, o.p); return; }
    if (!this.predicted) { this.predicted = true; this.hist.length = 0; copyPhys(this.cur, o.p); copyPhys(this.prev, o.p); this.err = [0, 0, 0, 0]; return; }
    while (this.hist.length && this.hist[0].q <= o.ack) this.hist.shift(); const ox = this.cur.x, oy = this.cur.y, oz = this.cur.z, ow = this.cur.yaw; const p = this.tmp; copyPhys(p, o.p); for (const h of this.hist) this.stepOwn(p, h.c, false);
    const dx = p.x - ox, dy = p.y - oy, dz = p.z - oz, D = Math.hypot(dx, dy, dz); copyPhys(this.cur, p); this.prev.x += dx; this.prev.y += dy; this.prev.z += dz; this.prev.yaw = wrap(this.prev.yaw + wrap(p.yaw - ow)); this.lastErr = D; if (D > 6) this.err = [0, 0, 0, 0]; else { this.err[0] -= dx; this.err[1] -= dy; this.err[2] -= dz; this.err[3] = wrap(this.err[3] - wrap(p.yaw - ow)); }
  }
  lastErr = 0; private tmp = newPhys();
  /** advance by dt seconds; fill(cmd) is asked for controls once per simulation tick */
  update(dt: number, fill: (c: Cmd) => void) {
    const t = performance.now() / 1000; this.now = t; if (!this.snap) return; const g = this.link.gap ?? 1, D = this.link.solo ? 1.6 : clamp(.9 + g + this.jit * 2.2, 1 + g, 6 + g); this.interp += (D - this.interp) * Math.min(1, dt * 1.2); const tgt = t * 30 + this.off - this.interp; if (Math.abs(tgt - this.rt) > 12) this.rt = tgt; else this.rt += dt * 30 + clamp((tgt - this.rt - dt * 30) * .1, -dt * 6, dt * 6);
    this.lost = t - this.lastSnapAt; this.pingT -= dt; if (this.pingT <= 0) { this.pingT = this.link.solo ? 3 : 1; if (g < 2) this.json({ t: 'ping', c: performance.now(), r: Math.round(this.rtt) }); }
    this.acc += Math.min(dt, .2); while (this.acc >= DT) { this.acc -= DT; this.tickOnce(fill); }
    for (const [i, at] of this.predDead) if (performance.now() - at > 1400) { this.predDead.delete(i); if (this.world) this.world.alive[i] = 1; }
    const k = Math.exp(-dt * 11); this.err[0] *= k; this.err[1] *= k; this.err[2] *= k; this.err[3] *= k; const a = this.acc / DT, v = this.view, p = this.prev, c = this.cur;
    v.x = p.x + (c.x - p.x) * a + this.err[0]; v.y = p.y + (c.y - p.y) * a + this.err[1]; v.z = p.z + (c.z - p.z) * a + this.err[2]; v.yaw = wrap(angLerp(p.yaw, c.yaw, a) + this.err[3]); v.pitch = angLerp(p.pitch, c.pitch, a); v.roll = angLerp(p.roll, c.roll, a); v.tur = wrap(angLerp(p.tur, c.tur, a)); v.gun = p.gun + (c.gun - p.gun) * a; v.vx = c.vx; v.vz = c.vz; v.vy = c.vy; v.w = c.w; v.air = c.air; v.lx = c.lx; v.lz = c.lz; v.lt = c.lt;
    for (const e of this.ents) if (e) { if (e.slot === this.me && this.predicted) copyPhys(e.p, v); else this.sample(e); e.spd = e.p.vx * Math.sin(e.p.yaw) + e.p.vz * Math.cos(e.p.yaw); frameOf(e.p, e.d, e.f); }
    while (this.evq.length && this.evq[0].k <= this.rt) { const q = this.evq.shift()!; this.h.event(q.e, q.k); }
  }
  /** inputs per message; a server that counts messages asks for 2, triggers always leave at once */
  pack = 1; private bag: ArrayBuffer[] = []; private post(c: Cmd) { const e = encInput(c); if (this.pack < 2) { this.link.send(e); return; } this.bag.push(e); if (this.bag.length < this.pack && !(c.fire || c.smoke || c.repair || c.special || c.support || c.tech)) return; const u = new Uint8Array(this.bag.reduce((a, q) => a + q.byteLength, 0)); let o = 0; for (const q of this.bag) { u.set(new Uint8Array(q), o); o += q.byteLength; } this.bag = []; this.link.send(u); }
  private tickOnce(fill: (c: Cmd) => void) {
    const c = newCmd(); fill(c); c.thr = quant(clamp(c.thr, -1, 1)); c.str = quant(clamp(c.str, -1, 1)); c.aim = [Math.fround(c.aim[0]), Math.fround(c.aim[1]), Math.fround(c.aim[2])]; c.seq = ++this.seq; c.view = Math.max(0, this.rt); this.cmd = c; this.sent[c.seq & 63] = performance.now(); this.post(c); if (!this.predicted || !this.world || !this.own) return;
    this.hist.push({ q: c.seq, c }); if (this.hist.length > 45) this.hist.shift(); copyPhys(this.prev, this.cur); this.stepOwn(this.cur, c, true);
  }
  private sample(e: Ent) {
    const b = e.buf, p = e.p; if (!b.length) return; const rt = this.rt; let i = b.length - 1; while (i > 0 && b[i].k > rt) i--; const A = b[i], B = b[Math.min(i + 1, b.length - 1)], a = A.s, c = B.s; if (A === B || rt <= A.k) { const x = clamp((rt - A.k) / 30, 0, .16); this.set(p, a); if (A.k < rt && e.alive) { p.x += a.vx * x; p.z += a.vz * x; } return; }
    const n = (B.k - A.k) / 30, u = clamp((rt - A.k) / (B.k - A.k), 0, 1); if (Math.abs(a.x - c.x) + Math.abs(a.z - c.z) > 9) { this.set(p, u < .5 ? a : c); return; } const u2 = u * u, u3 = u2 * u, h0 = 2 * u3 - 3 * u2 + 1, h1 = u3 - 2 * u2 + u, h2 = -2 * u3 + 3 * u2, h3 = u3 - u2; p.x = h0 * a.x + h1 * n * a.vx + h2 * c.x + h3 * n * c.vx; p.z = h0 * a.z + h1 * n * a.vz + h2 * c.z + h3 * n * c.vz; p.y = a.y + (c.y - a.y) * u; p.yaw = angLerp(a.yaw, c.yaw, u); p.pitch = angLerp(a.pitch, c.pitch, u); p.roll = angLerp(a.roll, c.roll, u); p.tur = angLerp(a.tur, c.tur, u); p.gun = a.gun + (c.gun - a.gun) * u; p.vx = a.vx + (c.vx - a.vx) * u; p.vz = a.vz + (c.vz - a.vz) * u; p.w = wrap(c.yaw - a.yaw) / n;
  }
  private set(p: Phys, s: TankSnap) { p.x = s.x; p.y = s.y; p.z = s.z; p.yaw = s.yaw; p.pitch = s.pitch; p.roll = s.roll; p.tur = s.tur; p.gun = s.gun; p.vx = s.vx; p.vz = s.vz; }
  // ---- own gun ----------------------------------------------------------------
  /** seconds until the gun can fire, continued between snapshots */
  reloadLeft() { const o = this.own; if (!o) return 9; const since = this.now - this.lastSnapAt; let r = Math.max(0, o.reload - since); if (this.localFire > 0 && this.ownShots === this.fireShots && this.now - this.localFire < .6) r = Math.max(r, .2); return r; }
  private fireShots = -1;
  /** true once when a shot fired now would be accepted; the caller then plays it immediately */
  tryFire(): boolean { const o = this.own, e = this.mine; if (!o || !e?.alive || this.snap?.phase !== 1) return false; if (this.reloadLeft() > .034) return false; if ((e.mods >> 14 & 3) === 2) return false; this.localFire = this.now; this.fireShots = this.ownShots; return true; }
}
export const specOf = (t: TankId) => t; void SPECIAL;
