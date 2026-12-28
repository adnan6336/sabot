import { Match, MAX } from './sim';
import { A16, C_INPUT, C_JSON, decMore, decTech, encMore, encTech, F_SEEN, flagsOf, INPUT_SIZE, phaseNo, PROTO, R, S_JSON, Snap, TankSnap, textMsg, W } from './proto';
import type { Conn, Room } from './room';
import { Tech } from './tech';

/**
 * A battle between web pages that can only show each other one small note (4 KB of JSON, about 30 changes a second, changes may get lost).
 * One page runs the Room. Its note repeats: the picture of this moment for everybody (f), events until all have seen them (e),
 * messages cut into numbered pieces until all have confirmed them (c), who sits where (w), and the number of the note (q).
 * The note of every other page repeats its last inputs (i), what it has seen (a, b, k, r, q) and its messages to the host (o).
 * A page may read only a few of these notes (slow computer, busy network), so nothing counts on a note being read.
 */
export const MESH = 2, GAP = 2, LIMIT = 3860, PIECE = 470, WIN = 120;
const TD = new TextDecoder(), TE = new TextEncoder(), w = new W(), bytes = (s: string) => { let n = s.length; for (let i = 0; i < s.length; i++) if (s.charCodeAt(i) > 127) return TE.encode(s).length; return n; };
export const b64 = (u: Uint8Array) => { let s = ''; for (let i = 0; i < u.length; i += 4096) s += String.fromCharCode(...u.subarray(i, i + 4096)); return btoa(s); };
export const un64 = (t: string) => { const s = atob(t), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
const u16 = (v: number) => Math.round(v), cs = (v: number) => Math.round(v * 100), ms = (v: number) => Math.round(v * 1000), POS = 80;

// ---- the picture: about 550 bytes for the battle and 70 for every page ------------
export function encMesh(m: Match, round: number, who: { i: number; slot: number }[]): Uint8Array {
  w.o = 0; w.u8(round & 255); w.u32(m.tick); w.u8(phaseNo(m.phase)); w.f32(m.clock); w.f32(m.warm); w.f32(m.score[0]); w.f32(m.score[1]); w.u8(m.zones.length); for (const z of m.zones) { w.i8(z.own); w.i8(Math.round(z.prog * 100)); w.i8(z.cap); w.u8(z.n0 << 4 | z.n1); }
  if (m.mode === 'last') { w.u8(1); w.f32(m.ring.x); w.f32(m.ring.z); w.f32(m.ring.r); w.f32(m.ring.r1); } else w.u8(0);
  let mask = 0; for (let i = 0; i < MAX; i++) if (m.tanks[i]) mask |= 1 << i; w.u16(mask);
  for (let i = 0; i < MAX; i++) { const t = m.tanks[i]; if (!t) continue; const p = t.p; w.u16(flagsOf(t)); w.i16(p.x * POS); w.i16(p.z * POS); w.i16(p.y * 100); w.i16(p.yaw * A16); w.i16(p.pitch * A16); w.i16(p.roll * A16); w.i16(p.vx * 500); w.i16(p.vz * 500); w.i16(p.tur * A16); w.i16(p.gun * A16); w.u16(t.hp); w.u32(t.era); w.u32(t.alive ? m.modMask(t) : 0); w.u16(t.alive ? Tech.mask(t) : Tech.mask(t) & 1536); } encMore(w, m);
  w.u8(who.length); for (const q of who) {
    const t = q.slot >= 0 ? m.tanks[q.slot] : null; w.u8(q.i | (t ? 0 : 128)); if (!t) continue; const p = t.p; w.u16(t.seen); w.u32(t.ack); w.f32(p.x); w.f32(p.y); w.f32(p.z); w.i16(p.yaw * A16); w.i16(p.pitch * A16); w.i16(p.roll * A16); w.i16(p.vx * 800); w.i16(p.vy * 800); w.i16(p.vz * 800); w.i16(p.w * 8000); w.i16(p.tur * A16); w.i16(p.gun * A16); w.u8(Math.min(255, p.air * 50));
    w.u8(t.ammo | t.want << 2 | (t.supReady ? 16 : 0)); w.u8(t.mag); w.u16(ms(Math.max(t.reload, t.rof))); w.u16(ms(t.reload > 0 ? t.reloadMax : Math.max(.05, t.d.rof))); w.f32(m.dispersion(t)); w.u8(t.smoke); w.u16(cs(t.smokeCd)); w.u16(cs(t.repairCd)); w.u16(cs(t.spec)); w.u16(cs(t.specCd)); w.u8(t.aps); w.u16(cs(t.apsT)); w.u8(Math.min(255, t.sup / 340 * 255)); w.u16(cs(t.dead)); w.u16(t.shots & 65535); w.u16(cs(t.hurt)); w.u16(u16(t.stats.score)); w.u8(t.stats.kills); w.i8(t.nextSpawn); w.u8(Math.min(255, t.lag * 20)); encTech(w, t);
  }
  return w.u.slice(0, w.o);
}
/** the battle as page number `idx` sees it */
export function decMesh(b: ArrayBuffer, idx: number): { round: number; snap: Snap } {
  const r = new R(b), round = r.u8(), s: Snap = { tick: r.u32(), phase: r.u8(), clock: r.f32(), warm: r.f32(), score: [r.f32(), r.f32()], zones: [], ring: null, tanks: [], own: null, events: [], ek: [], lag: 0, pods: [], x: null }; const nz = r.u8(); for (let i = 0; i < nz; i++) { const own = r.i8(), prog = r.i8() / 100, cap = r.i8(), n = r.u8(); s.zones.push({ own, prog, cap, n0: n >> 4, n1: n & 15 }); } if (r.u8()) s.ring = [r.f32(), r.f32(), r.f32(), r.f32()]; const mask = r.u16();
  for (let i = 0; i < MAX; i++) if (mask >> i & 1) { const t: TankSnap = { slot: i, flags: r.u16(), x: r.i16() / POS, z: r.i16() / POS, y: r.i16() / 100, yaw: r.i16() / A16, pitch: r.i16() / A16, roll: r.i16() / A16, vx: r.i16() / 500, vz: r.i16() / 500, tur: r.i16() / A16, gun: r.i16() / A16, hp: r.u16(), era: r.u32(), mods: r.u32(), fx: r.u16() }; s.tanks.push(t); } Object.assign(s, decMore(r));
  const n = r.u8(); for (let q = 0; q < n; q++) {
    const h = r.u8(), mine = (h & 127) === idx; if (h & 128) continue; const seen = r.u16(), ack = r.u32(), x = r.f32(), y = r.f32(), z = r.f32(), yaw = r.i16() / A16, pitch = r.i16() / A16, roll = r.i16() / A16, vx = r.i16() / 800, vy = r.i16() / 800, vz = r.i16() / 800, om = r.i16() / 8000, tur = r.i16() / A16, gun = r.i16() / A16, air = r.u8() / 50, am = r.u8(), mag = r.u8(), reload = r.u16() / 1000, reloadMax = r.u16() / 1000, bloom = r.f32(), smoke = r.u8(), smokeCd = r.u16() / 100, repairCd = r.u16() / 100, spec = r.u16() / 100, specCd = r.u16() / 100, aps = r.u8(), apsT = r.u16() / 100, sup = r.u8() / 255, dead = r.u16(), shots = r.u16(), hurt = r.u16() / 100, score = r.u16(), kills = r.u8(), next = r.i8(), lag = r.u8() / 20, p = { x, y, z, yaw, pitch, roll, vx, vy, vz, w: om, tur, gun, air, lx: 0, lz: 0, lt: 0 }, tc = decTech(r, p); if (!mine) continue;
    for (const t of s.tanks) if (seen >> t.slot & 1) t.flags |= F_SEEN; s.lag = lag; s.own = { ack, p, ...tc, ammo: am & 3, want: am >> 2 & 3, supReady: !!(am & 16), mag, reload, reloadMax, bloom, smoke, smokeCd, repairCd, spec, specCd, aps, apsT, sup, dead: dead === 65535 ? 9999 : dead / 100, shots, hurt, score, kills, next };
  }
  return { round, snap: s };
}

/** a page and its visit as one number */
const seatOf = (id: string, nonce: number) => { let h = 2166136261; for (const c of id + ':' + nonce) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }, sw = new W(), SEAT = 13;
/** lists of alike things as tables, with the names of the fields only once: a board takes 400 bytes instead of 1000 */
const pack = (s: string) => { const j = JSON.parse(s); for (const k in j) { const l = j[k]; if (!Array.isArray(l) || l.length < 3 || l.some(o => !o || typeof o !== 'object' || Array.isArray(o))) continue; const f = Object.keys(l[0]); if (l.every(o => Object.keys(o).join() === f.join())) j[k] = { $: f, v: l.map(o => f.map(n => o[n])) }; } return JSON.stringify(j); };
const unpack = (s: string) => { if (!s.includes('"$"')) return s; const j = JSON.parse(s); for (const k in j) { const l = j[k]; if (l && Array.isArray(l.$) && Array.isArray(l.v)) j[k] = l.v.map((r: any[]) => Object.fromEntries(l.$.map((n: string, i: number) => [n, r[i]]))); } return JSON.stringify(j); };
/** what a crowded note leaves out first: looks only */
declare const DEV: boolean;
const SMALL = new Set(['imp', 'mis', 'shot', 'land', 'ram', 'fd', 'zap', 'dz', 'bnc']);
// ---- the page that runs the battle --------------------------------------------------
interface Rem { id: string; i: number; nonce: number; conn: Conn; ev: number; got: number; seq: number; heard: number; q: number; live: number; code: number; end: number }
/** a message that is not yet cut, and a piece that somebody has not confirmed; to: one bit for every page that still needs it */
interface Msg { id: number; to: number; k: string; born: number; s: string; o: number; alt: number }
interface Piece { id: number; to: number; k: string; n: number; s: string; b: number; at: number; sent: number; born: number; q: number; w: number }
export class MeshHost {
  private rem: Rem[] = []; private wait: Msg[] = []; private fly: Piece[] = []; private n = 0; private q = 0; private ids = 0; private lastU: Uint8Array | null = null; private evs: { k: number; s: string; b: number; l: string; lb: number }[] = []; private gone = 0; private m: Match | null = null; private broke: number[] = []; private info = ''; private idle = true; private away = false;
  /** out gets the changes to the note as JSON, or '' halfway to the next change */
  constructor(private room: Room, private out: (patch: string) => void) { room.o.onTick = () => this.tick(); room.o.boardEvery = 1.5; room.o.maxLag = 15; }
  /** how many other people are in */
  get count() { return this.rem.length; }
  // to everybody whose bit is set
  private post(to: number, u: Uint8Array) {
    let q = u === this.lastU ? this.wait[this.wait.length - 1] : undefined; if (!q) { let s = pack(TD.decode(u.subarray(1))), alt = 0; if (!s.includes("'")) { s = s.replace(/"/g, "'"); alt = 2; } this.lastU = u; this.wait.push(q = { id: ++this.ids, to: 0, k: /^\{['"]t['"]:['"](roster|board|votes)/.exec(s)?.[1] ?? '', born: this.room.t, s, o: 0, alt }); }
    const { k, id } = q; if (k === 'board') for (const c of [...this.fly, ...this.wait]) if (c.k === k && c.id !== id && this.room.t - c.born < 6) to &= ~c.to; // a slow page finishes the last one first
    q.to |= to; if (k && to) this.take(to, c => c.k === k && c.id !== id); // an older list is pointless now
  }
  // these pages do not need these messages any more
  private take(to: number, is: (c: Msg | Piece) => boolean) { for (const c of this.fly) if (is(c)) c.to &= ~to; for (const c of this.wait) if (is(c)) c.to &= ~to; this.fly = this.fly.filter(c => c.to); this.wait = this.wait.filter(c => c.to); }
  private slot(r: Rem) { return this.room.players.find(p => p.conn === r.conn)?.slot ?? -1; }
  private enter(id: string, nonce: number, hello: any): Rem | null {
    let i = 0; while (this.rem.some(r => r.i === i)) i++; if (i > MAX - 2) return null; const t = this.room.t; const r: Rem = { id, i, nonce, ev: this.m?.tick ?? 0, got: 1, seq: 0, heard: t, q: 0, live: t, code: 0, end: 0, conn: { mesh: true, send: d => { if (d[0] === S_JSON && !r.code) this.post(1 << r.i, d); }, close: c => { if (!r.code) { r.code = c || 4000; r.end = this.room.t + 3; } } } };
    this.rem.push(r); this.room.join(r.conn, { ...hello, v: hello.v, pid: 'page' + id }); return r;
  }
  /** a page went away, or left the battle */
  leave(id: string) { const r = this.rem.find(q => q.id === id); if (!r) return; this.rem.splice(this.rem.indexOf(r), 1); this.take(1 << r.i, () => true); this.room.leave(r.conn); }
  /** this page cannot run the battle for others any more (hidden window): send them off, they find a new host */
  rest(on: boolean) { this.away = on; if (on) for (const r of this.rem) if (!r.code) r.conn.close(4010); this.info = ''; }
  /** what another page wrote into its note */
  hear(id: string, d: any) {
    const t = this.room.t, nonce = Math.floor(Number(d?.j)); if (!(nonce > 0) || this.away) return; let r = this.rem.find(q => q.id === id); if (r && r.nonce !== nonce) { this.leave(id); r = undefined; } const O = Array.isArray(d.o) ? d.o.slice(0, 12) : [];
    if (!r) { const f = O.find((q: any) => Array.isArray(q) && q[0] === 1 && typeof q[1] === 'string' && q[1].length < 1500); if (!f || !this.room.match) return; let j: any; try { j = JSON.parse(f[1]); } catch { return; } if (j?.t !== 'hello') return; r = this.enter(id, nonce, j) ?? undefined; if (!r) return; }
    r.heard = t; if (Number.isInteger(d.q) && d.q > r.q && d.q <= this.q) { r.q = d.q; r.live = t; } if (Number.isInteger(d.a)) { const B = Array.isArray(d.b) ? d.b : []; this.take(1 << r.i, c => { if (!('n' in c)) return false; const x = c.n - d.a - 1; return x < 0 || (B[x >> 5] >>> (x & 31) & 1) === 1; }); } if (r.code) return; if (d.r === (this.room.roundN & 255) && Number.isInteger(d.k) && d.k > r.ev && d.k <= (this.m?.tick ?? 0)) r.ev = d.k;
    for (const q of O) if (Array.isArray(q) && q[0] === r.got + 1 && typeof q[1] === 'string' && q[1].length < 1500) { r.got++; this.room.message(r.conn, textMsg(C_JSON, q[1]).buffer as ArrayBuffer); if (r.code) return; }
    if (typeof d.i === 'string' && d.i.length < 400) { let u: Uint8Array; try { u = un64(d.i); } catch { return; } const v = new DataView(u.buffer); for (let o = 0; o + INPUT_SIZE <= u.length; o += INPUT_SIZE) { const s = v.getUint32(o + 1, true); if (u[o] !== C_INPUT || s <= r.seq || s > r.seq + 1e5) continue; r.seq = s; this.room.message(r.conn, u.slice(o, o + INPUT_SIZE).buffer as ArrayBuffer); } }
  }
  private tick() {
    const m = this.room.match; if (!m) return; const t = this.room.t; this.lastU = null; this.wait = this.wait.filter(c => c.to); if (m !== this.m) { this.m = m; this.evs = []; this.gone = 0; this.broke = []; for (const r of this.rem) r.ev = 0; }
    if (this.rem.length) { if (m.events.length) { const s = JSON.stringify(m.events).slice(1, -1), l = JSON.stringify(m.events.filter(e => !SMALL.has(e.e))).slice(1, -1); this.evs.push({ k: m.tick, s, b: bytes(s) + 12, l, lb: bytes(l) + 12 }); for (const e of m.events) if (e.e === 'prop') this.broke.push(e.i); } if (m.tick % 30 === 0 && this.broke.length) { let to = 0; for (const r of this.rem) to |= 1 << r.i; this.post(to, textMsg(S_JSON, JSON.stringify({ t: 'props', p: this.broke }))); this.broke = []; } } else { this.evs.length = 0; this.gone = m.tick; this.broke.length = 0; }
    const jam = this.fly[0]; for (const r of [...this.rem]) {
      if (r.code) { if (t > r.end) this.leave(r.id); continue; } const ready = this.room.players.find(q => q.conn === r.conn)?.ready, max = ready ? 10 : 40; /* a page that is still loading may be busy for a while */
      if (t - r.heard > max || t - r.live > max + 35 || jam && jam.to >> r.i & 1 && this.n - jam.n >= WIN - 1 && t - jam.born > max) { if (DEV) console.log(`[mesh] host drops ${r.id}: silent ${(t - r.heard).toFixed(1)} s, read nothing for ${(t - r.live).toFixed(1)} s, ready ${ready}`); this.leave(r.id); }
    }
    if (m.tick % GAP) { if (this.rem.length) this.out(''); return; } const human = this.room.players.length, info = this.away ? 'null' : JSON.stringify({ m: this.room.o.mode, p: this.room.map, c: human, o: m.phase === 'over' ? 1 : 0 }), news = info !== this.info; this.info = info;
    if (!this.rem.length) { this.wait.length = this.fly.length = 0; if (news || !this.idle) this.out(`{"h":${info},"f":null,"e":null,"c":null,"w":null,"q":null}`); this.idle = true; return; } this.idle = false;
    const live = this.rem.filter(r => !r.code), f = b64(encMesh(m, this.room.roundN, live.map(r => ({ i: r.i, slot: this.slot(r) })))), q = ++this.q, low = (r: Rem) => { for (const c of this.fly) if (c.to >> r.i & 1) return c.n; return this.n + 1; }, open = (r: Rem) => [...this.fly, ...this.wait].some(c => c.to >> r.i & 1);
    sw.o = 0; for (const r of this.rem) { sw.u32(seatOf(r.id, r.nonce)); sw.u8(r.i); sw.u32(low(r)); sw.u16(r.got & 65535); sw.u16(r.code && (r.code === 4010 || t > r.end - 1.5 || !open(r)) ? r.code : 0); } const who = b64(sw.u.subarray(0, sw.o)); let left = LIMIT - f.length - who.length - 12;
    const seen = live.length ? Math.min(...live.map(r => r.ev)) : m.tick; while (this.evs.length && (this.evs[0].k <= seen || m.tick - this.evs[0].k > 75)) this.gone = this.evs.shift()!.k;
    // pieces that somebody missed come first, then new ones, then whatever still fits, least recent first, and before all others the one that a page is waiting for: a page that reads one note a second gets on with it too
    const heads = new Set<number>(), miss: Piece[] = [], rest: Piece[] = [], old = (a: Piece, b: Piece) => a.w - b.w; for (const r of this.rem) heads.add(low(r));
    for (const c of this.fly) { const head = heads.has(c.n); c.w = c.q - Math.random() * 9 - (head ? 1e6 : 0); (t - c.at > .6 || head && t - c.sent > .3 || this.rem.some(r => c.to >> r.i & 1 && r.q >= c.q) ? miss : rest).push(c); } miss.sort(old); rest.sort(old); // with a bit of chance: in a steady turn, a page that reads every fifteenth note would find the same pieces in it each time
    const keep = Math.min(Math.max(PIECE + 50, left / 2), miss.reduce((a, c) => a + c.b, 0) + this.wait.reduce((a, c) => a + (c.s.length - c.o) * 1.05 + 24, 0)); let from = Math.max(seen, this.gone), space = left - keep; const es: string[] = []; for (let i = this.evs.length - 1; i >= 0; i--) { const e = this.evs[i], full = e.b <= space, b = full ? e.b : e.lb, s = full ? e.s : e.l; if (b > space) { from = e.k; break; } space -= b; left -= b; if (s) es.unshift(`[${e.k},${s}]`); }
    const cs_: string[] = [], put = (c: Piece) => { if (c.b > left) return; left -= c.b; c.at = t; c.q = q; cs_.push(c.s); }; let part = this.wait.length ? Math.max(PIECE + 50, left * .6) : left; for (const c of miss) if (c.b <= part) { part -= c.b; put(c); }
    while (this.wait.length && left > 90 && (!this.fly.length || this.n + 1 - this.fly[0].n < WIN)) {
      const w = this.wait[0], room = Math.min(PIECE, left - 30); let len = Math.min(w.s.length - w.o, room), part = ''; for (;;) { const c = w.s.charCodeAt(w.o + len - 1); if (len > 1 && c >= 0xd800 && c < 0xdc00) len--; part = w.s.slice(w.o, w.o + len); if (len < 8 || bytes(JSON.stringify(part)) <= room) break; len = Math.floor(len * .8); }
      const first = !w.o; w.o += part.length; const end = w.o >= w.s.length, s = JSON.stringify([++this.n, w.to, (end ? 0 : 1) | w.alt | (first ? 4 : 0), part]), c: Piece = { id: w.id, to: w.to, k: w.k, n: this.n, s, b: bytes(s) + 1, at: t, sent: t, born: w.born, q, w: 0 }; this.fly.push(c); left -= c.b; cs_.push(s); if (end) this.wait.shift();
    }
    rest.forEach(put);
    this.out(`{"h":${info},"f":"${f}","e":[${[from, ...es].join()}],"c":[${cs_.join()}],"w":"${who}","q":${q}}`);
  }
}

// ---- every other page -----------------------------------------------------------------
export class MeshPeer {
  onsnap: ((s: Snap) => void) | null = null; onmsg: ((b: ArrayBuffer) => void) | null = null; onclose: ((code: number, why: string) => void) | null = null;
  private seat = 0; private i = -1; private n = 0; private early = new Map<number, any[]>(); private buf = ''; private k = 0; private round = -1; private oq: [number, string][] = []; private on = 0; private ins = new Uint8Array(0); private heard: number; private born: number; private wrote = -1; private ticked = 0; private f = ''; private q = 0; private hole = true; dead = false; /** ended because the host said nothing */ quiet = false; frames = 0; missed = 0; /** the shortest time between two notes, s */ every = 0;
  constructor(private me: string, private nonce: number, hello: object, private write: (p: Record<string, unknown>) => void, private now: () => number) { this.born = this.heard = now(); this.seat = seatOf(me, nonce); this.say(JSON.stringify({ t: 'hello', v: PROTO, ...hello })); this.flush(); }
  private say(s: string) { this.oq.push([++this.on, s]); }
  send(b: ArrayBuffer | Uint8Array) {
    if (this.dead) return; const u = b instanceof Uint8Array ? b : new Uint8Array(b); if (u[0] === C_INPUT) { const all = new Uint8Array(this.ins.length + u.length); all.set(this.ins); all.set(u, this.ins.length); this.ins = all.slice(Math.max(0, all.length - INPUT_SIZE * 6)); if (this.now() - this.wrote < this.every) return; } else if (u[0] === C_JSON && this.oq.length < 24) this.say(TD.decode(u.subarray(1))); this.flush();
  }
  private flush() { if (this.dead) return; this.wrote = this.now(); let left = 2400; const o: [number, string][] = []; for (const q of this.oq) { left -= bytes(q[1]) * 1.2 + 12; if (left < 0 && o.length) break; o.push(q); } const b: number[] = []; for (const [k, c] of this.early) { const x = k - this.n - 1; if (x < WIN && c[1] >> this.i & 1) { while (b.length <= x >> 5) b.push(0); b[x >> 5] = (b[x >> 5] | 1 << (x & 31)) >>> 0; } } this.write({ j: this.nonce, i: b64(this.ins), a: this.n, b, k: this.k, r: this.round, q: this.q, o }); }
  private end(code: number, why: string) { if (this.dead) return; if (DEV) console.log(`[mesh] guest ends: ${code} ${why}, heard ${(this.now() - this.heard).toFixed(1)} s ago, seat ${this.i}, frames ${this.frames}, age ${(this.now() - this.born).toFixed(1)} s`); this.dead = true; this.onclose?.(code, why); }
  /** the host closed its page */
  lost() { this.end(4010, 'host'); }
  close() { this.dead = true; }
  /** call a few times a second; a hidden page hears nothing, so its clock stands still */
  tick(hidden: boolean) { if (this.dead) return; const t = this.now(), busy = t - this.ticked > 1.5; this.ticked = t; if (hidden || busy) { this.heard = Math.max(this.heard, t - 4); return; } if (t - this.heard > 9) { this.quiet = true; this.end(this.i < 0 ? 1006 : 4010, this.i < 0 ? 'timeout' : 'host'); return; } if (t - this.wrote > .25) this.flush(); }
  /** what the host wrote into its note */
  hear(p: any) {
    if (this.dead || !p) return; let e: number[] | null = null; if (typeof p.w === 'string' && p.w.length < 600) try { const r = new R(un64(p.w).buffer as ArrayBuffer); while (r.left >= SEAT) { const h = r.u32(), l = [r.u8(), r.u32(), r.u16(), r.u16()]; if (h === this.seat) e = l; } } catch { return; } if (!e) { if (this.i >= 0) this.end(4010, 'host'); else if (p.h && this.now() - this.born < 45) this.heard = this.now(); return; }
    this.heard = this.now(); if (Number.isInteger(p.q)) this.q = p.q; if (this.i < 0) { this.i = e[0]; this.n = e[1] - 1; } while (this.oq.length && this.oq[0][0] <= e[2]) this.oq.shift();
    if (Array.isArray(p.c)) for (const q of p.c) if (Array.isArray(q) && q[0] > this.n && q[0] < this.n + 200) this.early.set(q[0], q);
    for (;;) { const q = this.early.get(this.n + 1); if (!q) { if (this.n + 1 >= e[1]) break; this.n++; this.hole = true; continue; } /* not for this page, or taken back: what remains of that message is useless */ this.early.delete(++this.n); if (!(q[1] >> this.i & 1)) continue; if (q[2] & 4) { this.buf = ''; this.hole = false; } if (this.hole) continue; this.buf += q[3]; if (this.buf.length > 6e4) this.hole = true; if (q[2] & 1) continue; const s = unpack(q[2] & 2 ? this.buf.replace(/'/g, '"') : this.buf); this.buf = ''; this.give(s); if (this.dead) return; }
    if (e[3]) { this.end(e[3], ''); return; }
    if (typeof p.f === 'string' && p.f !== this.f) { this.f = p.f; const { round, snap } = decMesh(un64(p.f).buffer as ArrayBuffer, this.i); if (round === this.round && snap.tick > 0) { this.frames++; const E = p.e; if (Array.isArray(E)) { if (E[0] > this.k && this.k) this.missed++; for (let x = 1; x < E.length; x++) { const l = E[x]; if (!Array.isArray(l) || l[0] <= this.k) continue; for (let y = 1; y < l.length; y++) { snap.events.push(l[y]); snap.ek!.push(l[0]); } } } this.k = Math.max(this.k, snap.tick); this.onsnap?.(snap); } }
    if (this.now() - this.wrote > .12) this.flush();
  }
  private give(s: string) { if (s.startsWith('{"t":"match"')) { const j = JSON.parse(s); this.round = j.round & 255; this.k = Math.floor((j.now ?? 0) * 30); } this.onmsg?.(textMsg(S_JSON, s).buffer as ArrayBuffer); }
}
