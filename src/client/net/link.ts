import { jsonMsg, C_JSON, PROTO, Snap } from '../../shared/proto';
import type { Mode } from '../../shared/sim';
import { Room, RoomOpts, Conn } from '../../shared/room';
import { loadMap } from '../../shared/mapdata';
import { fits, turns } from '../../shared/places';
import type { World } from '../../shared/world';
import { getBin } from '../../shared/packed';
import { MeshHost } from '../../shared/mesh';

declare const DEV: boolean;
export interface Hello { pid: string; name: string; tank: string; lo: number[]; cos: number[]; lvl: number }
export interface Link { send(b: ArrayBuffer | Uint8Array): void; close(): void; onmsg: ((b: ArrayBuffer) => void) | null; onclose: ((code: number, why: string) => void) | null; onsnap?: ((s: Snap) => void) | null; solo: boolean; /** a battle on this device alone can stand still */ hold?(on: boolean): void; /** steps between two pictures of the battle */ gap?: number; /** played with the people on the same claude.ai page */ page?: boolean; /** how the messages travel, for the report */ via?: string; again?(map?: string, skill?: number): void }
export interface SoloOpts { mode: Mode; map?: string; skill: number; fill: number; b64?: boolean; /** open to the other people on this claude.ai page */ page?: boolean; /** where the first round is played */ first?: string; /** crates with future tech */ sci?: boolean }

export class WsLink implements Link {
  onmsg: Link['onmsg'] = null; onclose: Link['onclose'] = null; solo = false; private ws: WebSocket; private open = false; private dead = false; private wait: (ArrayBuffer | Uint8Array)[] = [];
  constructor(url: string, h: Hello, onopen: () => void) {
    const ws = this.ws = new WebSocket(url); ws.binaryType = 'arraybuffer'; const timer = setTimeout(() => { if (!this.open) { ws.close(); this.end(1006, 'timeout'); } }, 9000);
    ws.onopen = () => { clearTimeout(timer); this.open = true; ws.send(jsonMsg(C_JSON, { t: 'hello', v: PROTO, ...h }) as any); for (const w of this.wait) ws.send(w as any); this.wait = []; onopen(); };
    ws.onmessage = e => { if (e.data instanceof ArrayBuffer) this.onmsg?.(e.data); }; ws.onclose = e => { clearTimeout(timer); this.end(e.code, e.reason); }; ws.onerror = () => { };
  }
  private end(c: number, w: string) { if (this.dead) return; this.dead = true; this.onclose?.(c, w); }
  send(b: ArrayBuffer | Uint8Array) { if (this.open) { if (this.ws.readyState === 1 && this.ws.bufferedAmount < 60000) this.ws.send(b as any); } else if (this.wait.length < 20) this.wait.push(b); }
  close() { this.dead = true; this.ws.close(1000); }
}

const rest = (ms: number) => new Promise<void>(f => setTimeout(f, ms));
/** ordinary web requests, for networks where WebSocket does not get through; the messages are described in src/server/seat.ts */
export class WebLink implements Link {
  onmsg: Link['onmsg'] = null; onclose: Link['onclose'] = null; solo = false; via = 'web requests'; private id = ''; private dead = false; private all = new AbortController(); private up: Uint8Array[] = []; private n = 0; private busy = 0; private at = 0; private timer: any = 0; private beat: any = 0; /* the endless answer arrives */ private sure = false; private told = false; /* one answer after the other: numbers asked for and read, and answers that came too early */ private poll = false; private asked = 0; private read = 1; private early = new Map<number, Uint8Array>(); private away = () => { if (this.id) navigator.sendBeacon?.(this.to(`u?n=${++this.n}&bye=1`)); };
  /** every: milliseconds between two requests with what the player did */
  constructor(private url: string, q: string, h: Hello, private every: number) { void this.begin(q, h); }
  private to(p: string) { return `${this.url}/${this.id}/${p}`; }
  private ask(u: string, ms: number, body?: Uint8Array) { const c = new AbortController(), t = setTimeout(() => c.abort(), ms), off = () => c.abort(); this.all.signal.addEventListener('abort', off); return fetch(u, { method: body ? 'POST' : 'GET', body: body as any, cache: 'no-store', signal: c.signal }).finally(() => { clearTimeout(t); this.all.signal.removeEventListener('abort', off); }); }
  private async begin(q: string, h: Hello) {
    try { const r = await this.ask(this.url + q, 12000, new Uint8Array(jsonMsg(C_JSON, { t: 'hello', v: PROTO, ...h }))); if (!r.ok) return this.end(1006, 'lost'); this.id = (await r.json()).id; } catch { return this.end(1006, 'timeout'); }
    if (this.dead) { this.bye(); return; } window.addEventListener('pagehide', this.away); this.beat = setInterval(() => { if (!this.poll && performance.now() - this.at > 2500) void this.push(); }, 1000); void this.listen(); this.kick();
  }
  private async listen() {
    const c = new AbortController(), off = () => c.abort(); this.all.signal.addEventListener('abort', off); const t = setTimeout(() => { if (!this.sure) c.abort(); }, 3000);
    try { const r = await fetch(this.to('s'), { cache: 'no-store', signal: c.signal }); if (!r.ok || !r.body) throw new Error(String(r.status)); const rd = r.body.getReader(); let have: Uint8Array = new Uint8Array(0); for (;;) { const { done, value } = await rd.read(); if (done || this.dead) break; if (!this.sure) { this.sure = true; clearTimeout(t); void this.push(); } if (have.length) { const u = new Uint8Array(have.length + value.length); u.set(have); u.set(value, have.length); have = u; } else have = value; have = this.take(have); } } catch { /* held back or broken off: see below */ }
    clearTimeout(t); this.all.signal.removeEventListener('abort', off); if (this.dead) return; if (this.sure) return this.end(1006, 'lost'); this.poll = true; this.via = 'web requests, one by one'; for (let i = 0; i < 2; i++) void this.turn();
  }
  /** ask for the next answer, again and again; two at a time, so that one is always waiting at the server */
  private async turn() {
    while (!this.dead) { const n = ++this.asked, b = this.pack(), u = ++this.n; for (let k = 1; !this.dead; k++) { try { const r = await this.ask(this.to(`p?n=${n}&u=${u}`), 15000, b); if (r.status === 410) return this.end(1006, 'lost'); if (!r.ok) throw new Error(String(r.status)); this.early.set(n, new Uint8Array(await r.arrayBuffer())); break; } catch { if (k > 4) return this.end(1006, 'lost'); await rest(250 * k); } } for (let x = this.early.get(this.read); x && !this.dead; x = this.early.get(this.read)) { this.early.delete(this.read++); this.take(x); } }
  }
  /** hand on the complete messages, return the rest */
  private take(b: Uint8Array): Uint8Array { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); let o = 0; while (o + 4 <= b.length && !this.dead) { const n = v.getUint32(o, true); if (n === 0xffffffff) { if (o + 6 > b.length) break; this.end(v.getUint16(o + 4, true), new TextDecoder().decode(b.subarray(o + 6)).replace(/\0+$/, '')); break; } if (n > 1 << 22) { this.end(1006, 'lost'); break; } if (o + 4 + n > b.length) break; if (n) this.onmsg?.(b.slice(o + 4, o + 4 + n).buffer as ArrayBuffer); o += 4 + n; } return b.subarray(o); }
  private pack() { let z = 0; for (const b of this.up) z += 4 + b.length; const u = new Uint8Array(z), v = new DataView(u.buffer); let o = 0; for (const b of this.up) { v.setUint32(o, b.length, true); u.set(b, o + 4); o += 4 + b.length; } this.up = []; return u; }
  private kick() { if (this.timer || this.dead || this.poll || !this.id) return; this.timer = setTimeout(() => { this.timer = 0; if (this.up.length) void this.push(); }, Math.max(0, this.at + this.every - performance.now())); }
  private async push() {
    if (this.dead || this.poll || this.busy > 1) return; const b = this.pack(), n = ++this.n, s = this.sure && !this.told ? '&s=1' : ''; if (s) this.told = true; this.at = performance.now(); this.busy++;
    for (let k = 1; !this.dead; k++) { try { const r = await this.ask(this.to(`u?n=${n}${s}`), 8000, b); if (r.status === 410) return this.end(1006, 'lost'); if (!r.ok) throw new Error(String(r.status)); break; } catch { if (k > 4) return this.end(1006, 'lost'); await rest(250 * k); } } this.busy--; if (this.up.length) this.kick();
  }
  send(b: ArrayBuffer | Uint8Array) { if (this.dead) return; this.up.push(b instanceof Uint8Array ? b.slice() : new Uint8Array(b.slice(0))); /* after a long pause the oldest movements no longer matter */ if (this.up.length > 40) { const i = this.up.findIndex(x => x[0] !== C_JSON); this.up.splice(Math.max(0, i), 1); } this.kick(); }
  private stop() { this.dead = true; clearTimeout(this.timer); clearInterval(this.beat); window.removeEventListener('pagehide', this.away); this.all.abort(); }
  private bye() { if (this.id) void fetch(this.to(`u?n=${++this.n}&bye=1`), { method: 'POST', keepalive: true }).catch(() => { }); }
  private end(c: number, w: string) { if (this.dead) return; this.stop(); this.onclose?.(c, w); }
  close() { if (this.dead) return; this.stop(); this.bye(); }
}
/** WebSocket first; where it does not get through, ordinary web requests. That is remembered for twenty minutes, then WebSocket gets another chance */
let plain = 0; try { plain = /[?&]net=web\b/.test(location.search) ? Infinity : Number(sessionStorage.getItem('sabot.web')) || 0; } catch { /* no storage here */ }
export class NetLink implements Link {
  onmsg: Link['onmsg'] = null; onclose: Link['onclose'] = null; solo = false; private l: Link | null = null; private heard = false; private dead = false; private timer: any = 0;
  constructor(ws: string, private hx: string, private q: string, private h: Hello, private every: number) {
    if (Date.now() < plain || typeof WebSocket === 'undefined') { this.web(); return; } let l: WsLink; try { l = this.l = new WsLink(ws, h, () => { clearTimeout(this.timer); /* open, but nothing comes through */ this.timer = setTimeout(() => this.web(), 7000); }); } catch { this.web(); return; }
    this.timer = setTimeout(() => this.web(), 3500); l.onmsg = b => { if (!this.heard) { this.heard = true; clearTimeout(this.timer); } this.onmsg?.(b); }; l.onclose = (c, w) => { if (this.l !== l) return; if (this.heard) this.end(c, w); else this.web(); };
  }
  get via() { return this.l?.via ?? 'WebSocket'; }
  private web() { clearTimeout(this.timer); if (this.dead || this.l instanceof WebLink) return; const o = this.l; this.l = null; o?.close(); const l = this.l = new WebLink(this.hx, this.q, this.h, this.every); l.onmsg = b => { if (!this.heard) { this.heard = true; if (plain !== Infinity) plain = Date.now() + 1.2e6; try { sessionStorage.setItem('sabot.web', String(plain)); } catch { /* no storage here */ } } this.onmsg?.(b); }; l.onclose = (c, w) => this.end(c, w); }
  private end(c: number, w: string) { if (this.dead) return; this.dead = true; clearTimeout(this.timer); this.onclose?.(c, w); }
  send(b: ArrayBuffer | Uint8Array) { this.l?.send(b); } close() { this.dead = true; clearTimeout(this.timer); this.l?.close(); }
}

/** the same Room the server runs, hosted on this device */
export class HostCore {
  room: Room; private first = ''; private mesh: MeshHost | null = null; private last = 0; private timer: any = 0; private conn: Conn; private cache = new Map<string, World>();
  constructor(o: SoloOpts, base: string, private out: (b: Uint8Array) => void, seed: number, note?: (patch: string) => void) {
    const load = async (id: string) => { let w = this.cache.get(id); if (!w) { w = (await loadMap(id, p => getBin(base + p, !!o.b64))).world; this.cache.clear(); this.cache.set(id, w); } return w; };
    const opts: RoomOpts = { code: o.page ? 'PAGE' : 'SOLO', mode: o.mode, maps: turns(o.mode), map: o.mode === 'range' ? o.map : fits(o.mode, o.map), sci: o.sci, bots: 1, skill: o.skill, fill: o.fill, open: !!o.page, load, seed, solo: !o.page, warm: o.page ? 6 : 4 }; this.room = new Room(opts); this.first = o.first ?? ''; if (o.page && note) this.mesh = new MeshHost(this.room, note); this.conn = { send: d => this.out(d), close: () => { } };
  }
  async open(h: Hello) { await this.room.start(this.first || this.room.o.map); this.room.join(this.conn, { v: PROTO, ...h }); this.last = performance.now(); this.timer = setInterval(() => this.pulse(), 6); }
  private still = false; private pulse() { if (this.still) { this.last = performance.now(); return; } const n = performance.now(), d = Math.min(.25, (n - this.last) / 1000); this.last = n; this.room.advance(d); }
  msg(b: ArrayBuffer) { this.room.message(this.conn, b); }
  /** news about the other pages */
  tell(p: { hear?: string; d?: any; gone?: string; away?: boolean; still?: boolean }) { if (p.still !== undefined) { this.still = p.still && !!this.room.o.solo; return; } const m = this.mesh; if (!m) return; if (p.hear) { try { m.hear(p.hear, p.d); } catch (e) { console.warn(e); /* another page cannot stop the battle with a senseless note */ } } else if (p.gone) m.leave(p.gone); else if (p.away !== undefined) m.rest(p.away); }
  async again(map?: string, skill?: number) { if (skill !== undefined) this.room.o.skill = skill; await this.room.again(fits(this.room.o.mode, map)); }
  /** test builds only: jump to a situation */
  debug(c: string) { if (!DEV) return; const m = this.room.match, p = this.room.players[0], t = m?.tanks[p?.slot ?? -1]; if (!m || !t) return; const st = m.step.bind(m); m.step = () => { st(); m.step = st; this.act(m, t, c); }; }
  private act(m: NonNullable<Room['match']>, t: any, c: string) { if (!DEV) return; const foe = m.tanks.filter(o => o?.alive && o.team !== t.team).sort((a, b) => Math.hypot(a!.p.x - t.p.x, a!.p.z - t.p.z) - Math.hypot(b!.p.x - t.p.x, b!.p.z - t.p.z))[0]; if (c === 'end') m.clock = 1e4; else if (c === 'win') m.finish(m.teams ? t.team : t.slot); else if (c.startsWith('score ')) { const [a, b] = c.slice(6).split(' ').map(Number); m.score[t.team] = a; m.score[1 - t.team] = b; } else if (c === 'die' && foe) { t.shield = 0; m.hurt(t, 1e9, foe.slot, 0, 0, 120); } else if (c === 'kill' && foe) { foe.shield = 0; m.hurt(foe, 1e9, t.slot, 0, 1, 210); } else if (c === 'sup') { t.supReady = true; m.events.push({ e: 'sup', s: t.slot }); } else if (c === 'near' && foe) { foe.shield = 0; foe.p.x = t.p.x + Math.sin(t.p.yaw) * 60; foe.p.z = t.p.z + Math.cos(t.p.yaw) * 60; foe.p.y = m.w.height(foe.p.x, foe.p.z); } else if (c === 'fire') { t.fire = 9; t.fireBy = foe?.slot ?? -1; m.events.push({ e: 'burn', s: t.slot }); } else if (c === 'god') t.hp = t.d.hp = 1e5; else if (c.startsWith('tech ')) { m.tech.give(t, +c.slice(5)); t.techCd = 0; } else if (c.startsWith('foe ') && foe) { const [k, d, a] = c.slice(4).split(' ').map(Number); foe.shield = 0; if (d) { const y = t.p.yaw + (a || 0); foe.p.x = t.p.x + Math.sin(y) * d; foe.p.z = t.p.z + Math.cos(y) * d; foe.p.y = m.w.height(foe.p.x, foe.p.z); foe.p.vx = foe.p.vz = 0; } if (k) { m.tech.give(foe, k); foe.techCd = 0; foe.cmd.aim = [t.p.x, t.p.y + 1, t.p.z]; m.tech.use(foe); } } else if (c.startsWith('wave ') && m.game) { const g = m.game as any; for (const o of [...m.tanks]) if (o?.robot) m.remove(o.slot); g.gone = []; g.left = g.boss = 0; g.wave = +c.slice(5) - 1; g.rest = .1; } else if (c === 'calm') { for (const o of m.tanks) if (o?.brain) { o.brain.update = () => { o.cmd.thr = o.cmd.str = 0; o.cmd.fire = false; }; } } else if (c.startsWith('at ')) { const [x, z, y] = c.slice(3).split(' ').map(Number); t.p.x = x; t.p.z = z; t.p.y = m.w.height(x, z) + .1; t.p.yaw = y || 0; t.p.vx = t.p.vy = t.p.vz = 0; } }
  close() { clearInterval(this.timer); }
}
export class SoloLink implements Link {
  onmsg: Link['onmsg'] = null; onclose: Link['onclose'] = null; solo = true; page = false; onnote: ((patch: string) => void) | null = null; private w: Worker | null = null; private core: HostCore | null = null; private closed = false;
  constructor(o: SoloOpts, h: Hello, workerUrl: string, onerr: (m: string) => void) {
    this.solo = !o.page; this.page = !!o.page; const base = new URL('./assets/', location.href).href, seed = Math.floor(Math.random() * 2 ** 31); const local = () => { if (this.closed) return; this.w?.terminate(); this.w = null; this.core = new HostCore(o, base, b => { const c = b.slice().buffer; queueMicrotask(() => this.onmsg?.(c)); }, seed, s => this.onnote?.(s || '-')); this.core.open(h).catch(e => onerr(String(e))); };
    let alive = false; try { const w = this.w = new Worker(workerUrl, { type: 'module' }); w.onerror = e => { e.preventDefault?.(); if (!alive) local(); else onerr(e.message || 'host stopped'); }; w.onmessage = e => { alive = true; if (e.data instanceof ArrayBuffer) this.onmsg?.(e.data); else if (e.data?.note) this.onnote?.(e.data.note); else if (e.data?.err) onerr(e.data.err); }; w.postMessage({ open: o, h, base, seed }); setTimeout(() => { if (!alive && this.w === w) local(); }, 7000); } catch { local(); }
  }
  send(b: ArrayBuffer | Uint8Array) { const u = b instanceof Uint8Array ? b.slice().buffer : b; if (this.w) this.w.postMessage(u, [u]); else this.core?.msg(u); }
  debug(c: string) { if (!DEV) return; if (this.w) this.w.postMessage({ dbg: c }); else this.core?.debug(c); }
  hold(on: boolean) { if (this.solo) this.tell({ still: on }); }
  protected tell(p: { hear?: string; d?: any; gone?: string; away?: boolean; still?: boolean }) { if (this.w) this.w.postMessage({ tell: p }); else this.core?.tell(p); }
  again(map?: string, skill?: number) { if (this.w) this.w.postMessage({ again: 1, map, skill }); else void this.core?.again(map, skill); }
  close() { this.closed = true; this.w?.postMessage({ stop: 1 }); this.w?.terminate(); this.w = null; this.core?.close(); this.core = null; }
}
