import { clamp, Rng } from './math';
import { BOT_NAMES, BotBrain } from './bots';
import { Match, MAX, Mode, MODES, newCmd, Tank, Init, Cmd } from './sim';
import { cleanLoadout, TANK_IDS, TankId } from './tanks';
import { boardOf, C_INPUT, C_JSON, decInput, encSnap, INPUT_SIZE, jsonMsg, PROTO, readJson, rosterOf, S_JSON } from './proto';
import type { World } from './world';
import { DT } from './physics';
import { KN } from './tech';

export interface Conn { send(d: Uint8Array): void; close(code?: number, why?: string): void; /** gets its picture of the battle another way (mesh.ts) */ mesh?: boolean }
export interface RoomOpts { code: string; mode: Mode; maps: string[]; map?: string; bots: number; skill: number; fill: number; open: boolean; load: (id: string) => Promise<World>; seed: number; solo?: boolean; onChange?: () => void; /** after every step */ onTick?: () => void; /** seconds between scoreboards */ boardEvery?: number; /** steps a shot is turned back at most to what the shooter saw */ maxLag?: number; /** seconds before the first shot */ warm?: number; /** crates with future tech (default: yes) */ sci?: boolean }
interface Player { conn: Conn; pid: string; name: string; lvl: number; tank: TankId; lo: number[]; cos: number[]; slot: number; ready: boolean; q: Cmd[]; last: Cmd; alive: number; rtt: number; pingAt: number; idle: number; msgs: number; msgT: number; team: number; lostAt: number; lagS: number; act: number; teamT: number }
const COS_MAX = [40, 24, 32, 1000, 8, 8];
export const cleanName = (n: unknown) => String(n ?? '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202f<>&"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16) || 'Commander';
const cleanCos = (c: unknown): number[] => COS_MAX.map((m, i) => { const v = Number((c as number[])?.[i]) | 0; return v >= 0 && v < m ? v : 0; });

/** A running game that knows nothing about its transport: Node, Cloudflare and the in-browser host all use it. */
export class Room {
  players: Player[] = []; match: Match | null = null; map = ''; rng: Rng; over = 0; busy = false; roundN = 0; private acc = 0; private lost: Player[] = []; private names: string[] = []; private boardT = 0; votes = new Map<string, string>(); choices: string[] = []; t = 0;
  constructor(public o: RoomOpts) { this.rng = new Rng(o.seed); }
  get count() { return this.players.length; }
  get full() { return this.players.length >= MODES[this.o.mode].seats; }
  /** together against the robots: everybody is on the first side */
  private get coop() { return this.o.mode === 'horde'; }
  async start(map?: string) {
    if (this.busy) return; this.busy = true; try {
      const id = map || this.o.map || this.rng.pick(this.o.maps.filter(m => m !== this.map).length ? this.o.maps.filter(m => m !== this.map) : this.o.maps); const w = await this.o.load(id); this.map = id; this.roundN++; const m = new Match(w, this.o.mode, Math.floor(this.rng.next() * 1e9), this.o.sci !== false); m.warm = this.o.warm ?? (this.o.solo ? 4 : 9); m.botSkill = this.o.skill; this.over = 0; this.votes.clear(); this.lost = []; this.names = this.rng.shuffle([...BOT_NAMES]);
      const ps = this.rng.shuffle([...this.players]); ps.forEach((p, i) => { p.slot = m.add(this.initOf(p), this.coop ? 0 : m.teams ? (!this.o.open && p.team >= 0 ? p.team : i % 2) : -1); p.team = m.teams ? m.tanks[p.slot]?.team ?? -1 : -1; p.ready = false; p.q = []; const t = m.tanks[p.slot]; if (t) t.dead = 1e9; }); this.match = m; this.fill(); for (const p of this.players) this.welcome(p); this.o.onChange?.();
    } finally { this.busy = false; }
  }
  private initOf(p: Player): Init { return { pid: p.pid, name: p.name, bot: false, skill: 0, tank: p.tank, lo: cleanLoadout(p.lo), cos: p.cos, lvl: p.lvl }; }
  private fill() {
    const m = this.match!; if (this.o.mode === 'range') return; const want = Math.min(this.o.fill, MAX); let n = m.tanks.filter(t => t && !t.robot).length; const lv = this.o.skill;
    while (n < want && this.o.bots) { const sk = clamp(lv + (this.rng.next() < .25 ? 1 : this.rng.next() < .3 ? -1 : 0), 0, 3); const id = this.pickBotTank(); const nm = this.names.pop() || 'Gunner ' + this.rng.int(99); const lo = [this.rng.int(3), this.rng.int(3), this.rng.int(3), this.rng.int(4)] as any; if (m.add({ pid: '', name: nm, bot: true, skill: sk, tank: id, lo, cos: [this.rng.int(12), this.rng.int(10), this.rng.int(17), 1 + this.rng.int(998), 0, 0], lvl: 1 + this.rng.int(18) }, this.coop ? 0 : -1) < 0) break; n++; }
    while (n > want) { const b = m.tanks.filter(t => t && !t.human && !t.pid && !t.robot); if (!b.length) break; let k = b[0]!; if (m.teams) { let c0 = 0, c1 = 0; for (const t of m.tanks) if (t) t.team ? c1++ : c0++; k = b.find(t => t!.team === (c0 >= c1 ? 0 : 1)) || k; } m.remove(k.slot); n--; }
  }
  private pickBotTank(): TankId { const c: Record<string, number> = {}; for (const t of this.match!.tanks) if (t) c[t.tank] = (c[t.tank] || 0) + 1; const l = this.rng.shuffle([...TANK_IDS]); l.sort((a, b) => (c[a] || 0) - (c[b] || 0)); return l[this.rng.int(3)]; }
  // ---- connections ---------------------------------------------------------------
  join(conn: Conn, h: any): Player | null {
    if (h?.v !== PROTO) { conn.send(jsonMsg(S_JSON, { t: 'err', m: 'version' })); conn.close(4000, 'version'); return null; } const pid = String(h.pid || '').replace(/[^a-z0-9-]/gi, '').slice(0, 40) || 'p' + Math.floor(this.rng.next() * 1e12).toString(36); const tank = TANK_IDS.includes(h.tank) ? h.tank as TankId : 'warden';
    const dup = this.players.find(p => p.pid === pid); if (dup) { dup.conn.close(4001, 'replaced'); this.leave(dup.conn); } if (this.full) { conn.send(jsonMsg(S_JSON, { t: 'err', m: 'full' })); conn.close(4002, 'full'); return null; }
    const p: Player = { conn, pid, name: cleanName(h.name), lvl: clamp(Number(h.lvl) | 0, 1, 99), tank, lo: cleanLoadout(h.lo), cos: cleanCos(h.cos), slot: -1, ready: false, q: [], last: newCmd(), alive: this.t, rtt: 60, pingAt: 0, idle: 0, msgs: 0, msgT: 0, team: -1, lostAt: 0, lagS: 0, act: 0, teamT: -99 }; this.players.push(p); const m = this.match;
    if (m && m.phase !== 'over') { const back = this.lost.findIndex(l => l.pid === pid); const old = back >= 0 ? m.tanks[this.lost[back].slot] : null; if (old && old.pid === pid) { this.lost.splice(back, 1); p.slot = old.slot; old.brain = null; old.name = p.name; p.ready = false; } else this.seat(p); this.welcome(p); this.roster(); }
    this.o.onChange?.(); return p;
  }
  /** a newcomer takes over the seat of a bot on the side with fewer people */
  private seat(p: Player) { const m = this.match!; let team = this.coop ? 0 : -1; if (m.teams && !this.coop) { const h = [0, 0]; for (const t of m.tanks) if (t && t.human) h[t.team]++; team = h[0] === h[1] ? (m.score[0] <= m.score[1] ? 0 : 1) : h[0] < h[1] ? 0 : 1; } const bots = m.tanks.filter(t => t && !t.human && !t.pid && !t.robot && (team < 0 || t.team === team)) as Tank[]; if (bots.length && m.tanks.filter(t => t && !t.robot).length >= this.o.fill || !m.tanks.includes(null)) { const b = bots.sort((a, c) => (a.alive ? 1 : 0) - (c.alive ? 1 : 0) || a.stats.score - c.stats.score)[0]; if (b) m.remove(b.slot); else if (this.lost.length) { /* no bot left: whoever has been away longest gives up the seat that was kept for him */ const own = this.lost.findIndex(l => team < 0 || m.tanks[l.slot]?.team === team), l = this.lost.splice(Math.max(0, own), 1)[0], o = m.tanks[l.slot]; if (o && o.pid === l.pid) { if (m.teams) team = o.team; m.remove(l.slot); } } } p.slot = m.add(this.initOf(p), team); const t = m.tanks[p.slot]; if (t) p.team = m.teams ? t.team : -1; if (t && !t.out) t.dead = 1e9; }
  /** change sides: takes the seat of a bot over there, a bot fills the old one */
  private swap(p: Player) { const m = this.match!, t = m.tanks[p.slot]; if (!t || !m.teams || this.coop || this.o.mode === 'range' || m.phase === 'over' || this.t - p.teamT < 6) return; const to = 1 - t.team, there = m.tanks.filter(q => q && q.team === to) as Tank[]; if (there.filter(q => q.human).length >= MODES[this.o.mode].seats / 2) return; p.teamT = this.t; const b = there.filter(q => !q.human && !q.pid).sort((a, c) => a.stats.score - c.stats.score)[0]; const st = t.stats; m.remove(t.slot); if (b) m.remove(b.slot); p.slot = m.add(this.initOf(p), to); const n = m.tanks[p.slot]!; n.stats = st; n.dead = 1e9; p.team = to; p.ready = false; p.q = []; this.fill(); this.welcome(p); this.roster(); }
  leave(conn: Conn) { const i = this.players.findIndex(p => p.conn === conn); if (i < 0) return; const p = this.players[i]; this.players.splice(i, 1); const m = this.match, t = m && p.slot >= 0 ? m.tanks[p.slot] : null; if (m && t && t.pid === p.pid) { if (m.phase === 'live' && !this.o.solo) { p.lostAt = this.t; this.lost.push(p); if (!t.brain) t.brain = new BotBrain(m, t, 1); if (t.dead > 100 && !t.out) t.dead = 2; } else { m.remove(p.slot); this.fill(); } this.roster(); } this.o.onChange?.(); }
  message(conn: Conn, b: ArrayBuffer) {
    const p = this.players.find(q => q.conn === conn); if (!p || !b.byteLength) return; if (this.t - p.msgT > 1) { p.msgT = this.t; p.msgs = 0; } if (++p.msgs > 140) { conn.close(4003, 'flood'); this.leave(conn); return; } const ty = new Uint8Array(b)[0]; p.alive = this.t;
    if (ty === C_INPUT) { for (let o = 0; o + INPUT_SIZE <= b.byteLength && o < INPUT_SIZE * 4; o += INPUT_SIZE) { const c = newCmd(); if (decInput(b, c, o)) { if (Math.abs(c.thr) + Math.abs(c.str) > .1 || c.fire || Math.abs(c.aim[0] - p.last.aim[0]) > .5) p.act = this.t; p.q.push(c); if (p.q.length > 12) p.q.splice(0, p.q.length - 6); } } return; }
    if (ty !== C_JSON) return; let j: any; try { j = readJson(b); } catch { return; } const m = this.match, t = m && p.slot >= 0 ? m.tanks[p.slot] : null;
    switch (j?.t) {
      case 'ping': conn.send(jsonMsg(S_JSON, { t: 'pong', c: j.c, k: m?.tick ?? 0 })); if (Number.isFinite(j.r)) p.rtt = clamp(j.r, 0, 600); break;
      case 'ready': case 'tank': if (TANK_IDS.includes(j.tank)) { p.tank = j.tank; p.lo = cleanLoadout(j.lo); if (j.cos) p.cos = cleanCos(j.cos); if (t) { t.next = p.tank; t.nlo = cleanLoadout(p.lo); t.cos = p.cos; } } if (t && Number.isFinite(j.at)) t.nextSpawn = clamp(j.at | 0, -1, 4); if (j.t === 'ready' && t && !p.ready) { p.ready = true; p.act = this.t; if (!t.alive && !t.out) t.dead = .05; } break;
      case 'chat': { const n = Number(j.n) | 0; if (n >= 0 && n < 12 && t) this.cast({ t: 'chat', s: t.slot, n, p: Array.isArray(j.p) ? [Number(j.p[0]) || 0, Number(j.p[1]) || 0] : undefined }, m!.teams ? t.team : -1); break; }
      case 'team': if (m) this.swap(p); break;
      case 'vote': if (this.choices.includes(j.m)) { this.votes.set(p.pid, j.m); this.cast({ t: 'votes', v: this.tally() }); } break;
      case 'dummy': if (this.o.mode === 'range' && m) this.dummies(m, j.k); break;
      case 'heal': if (this.o.mode === 'range' && t) { t.hp = t.d.hp; t.era = t.d.era; } break;
      case 'tech': if (this.o.mode === 'range' && t?.alive && m && Number.isInteger(j.k) && j.k > 0 && j.k < KN) { m.tech.give(t, j.k); t.techCd = 0; } break; // free practice: any crate, any time
    }
  }
  private tally() { const c: Record<string, number> = {}; for (const v of this.votes.values()) c[v] = (c[v] || 0) + 1; return c; }
  private cast(o: unknown, team = -1) { const u = jsonMsg(S_JSON, o); for (const p of this.players) if (team < 0 || this.match?.tanks[p.slot]?.team === team) this.tx(p, u); }
  private tx(p: Player, u: Uint8Array) { try { p.conn.send(u); } catch { /* closed socket: the transport reports it */ } }
  roster() { if (this.match) this.cast({ t: 'roster', r: rosterOf(this.match) }); }
  private welcome(p: Player) { const m = this.match!; this.tx(p, jsonMsg(S_JSON, { t: 'match', v: PROTO, slot: p.slot, map: this.map, mode: this.o.mode, code: this.o.code, open: this.o.open, solo: !!this.o.solo, round: this.roundN, r: rosterOf(m), props: m.props, wrecks: m.wrecks.map(k => ({ ...k })), smokes: m.smokes, now: m.time(), pid: p.pid, sci: m.tech.on, tech: m.tech.now(), game: m.game?.info?.() })); }
  /** target dummies for the proving ground */
  private dummies(m: Match, k: any) { for (const t of [...m.tanks]) if (t && !t.human) m.remove(t.slot); const list = (Array.isArray(k) ? k : []).slice(0, 8); for (const d of list) { const s = m.add({ pid: '', name: 'Target', bot: true, skill: 0, tank: TANK_IDS.includes(d.k) ? d.k : 'warden', lo: cleanLoadout(d.lo), cos: [0, 3, 0, 0, 0, 0], lvl: 1 }, 1); const t = m.tanks[s]; if (!t) continue; const L = m.w.half - 10; t.home = { x: clamp(Number(d.x) || 0, -L, L), z: clamp(Number(d.z) || 0, -L, L), yaw: Number(d.yaw) || 0 }; m.spawn(t); } this.roster(); }
  // ---- clock -----------------------------------------------------------------------
  /** call often with elapsed seconds; runs whole ticks */
  advance(sec: number) { this.t += sec; if (!this.match || this.busy) return; this.acc = Math.min(this.acc + sec, .35); while (this.acc >= DT) { this.acc -= DT; this.stepOnce(); if (!this.match || this.busy) { this.acc = 0; return; } } }
  private stepOnce() {
    const m = this.match!; for (const p of this.players) {
      const t = m.tanks[p.slot]; if (!t || t.pid !== p.pid) continue; if (!p.ready) { p.q.length = 0; continue; } let c = p.q.shift(); if (p.q.length > 3) { const n = p.q.shift()!; if (c) { n.fire ||= c.fire; n.smoke ||= c.smoke; n.repair ||= c.repair; n.special ||= c.special; n.support ||= c.support; n.tech ||= c.tech; } c = n; }
      if (c) { p.last = c; t.ack = c.seq; const lag = clamp(m.tick - c.view, 0, this.o.maxLag ?? 9); p.lagS += (lag - p.lagS) * .2; t.lag = p.lagS; } else { c = p.last; c.smoke = c.repair = c.special = c.support = c.tech = false; } const k = t.cmd; k.thr = c.thr; k.str = c.str; k.brake = c.brake; k.fire = c.fire; k.aim = [c.aim[0], c.aim[1], c.aim[2]]; k.ammo = c.ammo; k.smoke = c.smoke; k.repair = c.repair; k.special = c.special; k.support = c.support; k.tech = c.tech; k.seq = c.seq; k.view = c.view;
      if (!this.o.solo && this.t - p.act > 150 && m.phase === 'live') { this.tx(p, jsonMsg(S_JSON, { t: 'err', m: 'idle' })); p.conn.close(4004, 'idle'); this.leave(p.conn); return; }
    }
    const roster = m.tanks.map(t => t?.tank).join(); m.step(); if (m.events.some(e => e.e === 'robot') || m.events.some(e => e.e === 'spawn' || e.e === 'join' || e.e === 'leave') && m.tanks.map(t => t?.tank).join() !== roster) this.roster();
    for (let i = this.lost.length - 1; i >= 0; i--) { const l = this.lost[i]; if (this.t - l.lostAt > 60) { this.lost.splice(i, 1); const t = m.tanks[l.slot]; if (t && t.pid === l.pid) { t.human = false; t.pid = ''; } } }
    for (const p of this.players) if (!p.conn.mesh) this.tx(p, encSnap(m, p.slot)); this.o.onTick?.(); this.boardT += DT; if (this.boardT > (this.o.boardEvery ?? .5)) { this.boardT = 0; this.cast({ t: 'board', b: boardOf(m) }); }
    if (m.phase === 'over' && !this.over) { this.over = this.t; const L = this.rng.shuffle(this.o.maps.filter(x => x !== this.map)); this.choices = this.o.map ? [this.map] : [...L.slice(0, 2), this.map]; const res = { t: 'result', w: m.winner, b: boardOf(m), stats: m.tanks.map(t => t ? { ...t.stats, team: t.team, dmg: Math.round(t.stats.dmg), block: Math.round(t.stats.block), score: Math.round(t.stats.score) } : null), choices: this.choices, next: 16, len: Math.round(m.clock) }; this.cast(res); this.o.onChange?.(); }
    if (this.over && this.t - this.over > (this.o.solo ? 1e9 : 16)) { const c = this.tally(); const best = this.choices.slice().sort((a, b) => (c[b] || 0) - (c[a] || 0))[0]; void this.start(best); }
  }
  /** solo host: go again right away */
  again(map?: string) { return this.start(map); }
}
