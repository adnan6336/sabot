// SABOT on Cloudflare: one Durable Object per battle, one more that knows which public battles have free seats.
import { DurableObject } from 'cloudflare:workers'; import { CODE, Maps, newCode, same, setup, want, Want } from './lobby'; import { Room as Battle, Conn } from '../shared/room'; import { C_JSON, jsonMsg, readJson, S_JSON } from '../shared/proto'; import { BODY, HX, Pipe, Seat } from './seat';
interface Env { ASSETS: { fetch(r: Request | string): Promise<Response> }; ROOMS: { idFromName(n: string): unknown; get(id: unknown): { fetch(r: Request | string, i?: RequestInit): Promise<Response> } } }
interface Sock { accept(): void; send(d: ArrayBuffer | Uint8Array | string): void; close(c?: number, w?: string): void; addEventListener(t: string, f: (e: any) => void): void; readyState: number; binaryType?: string }
const HALL = 'HALL'; const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
let maps: Maps | null = null; // shared by all battles that run in this isolate
interface Row { code: string; w: Want; n: number; over: boolean; t: number }
export class Room extends DurableObject<Env> {
  private battle: Battle | null = null; private w: Want | null = null; private timer: any = 0; private last = 0; private told = 0; private idle = 0; private opening: Promise<Battle | null> | null = null; private hall = new Map<string, Row>(); private code = '';
  override async fetch(req: Request): Promise<Response> {
    const u = new URL(req.url);
    if (u.pathname === '/quick') return json({ code: this.pick(want(u.searchParams)) }); if (u.pathname === '/tell') { const s = await req.json() as Row; if (s.n > 0) this.hall.set(s.code, { ...s, t: Date.now() }); else this.hall.delete(s.code); return json({}); } if (u.pathname === '/status') { const now = Date.now(), l = [...this.hall.values()].filter(s => now - s.t < 20000); return json({ players: l.reduce((a, s) => a + s.n, 0), rooms: l.map(s => ({ code: s.w.open ? s.code : '-----', mode: s.w.mode, players: s.n, open: s.w.open })) }); }
    const x = HX.exec(u.pathname); if (x) return this.web(req, x, u.searchParams); const code = u.pathname.split('/').pop()!; this.code = code; const pair = new (globalThis as any).WebSocketPair(), ws = pair[1] as Sock; ws.accept(); try { ws.binaryType = 'arraybuffer'; } catch { /* older runtime: already so */ } this.join(ws, code, want(u.searchParams)); return new Response(null, { status: 101, webSocket: pair[0] } as any);
  }
  /** the fullest fitting public battle, or a new code */
  private pick(w: Want): string { const now = Date.now(); let b: Row | null = null, bs = -1; for (const [c, s] of this.hall) { if (now - s.t > 20000) { this.hall.delete(c); continue; } if (!same(s.w, w, s.n)) continue; const q = s.n + (s.w.skill === w.skill ? .5 : 0) - (s.over ? .25 : 0); if (q > bs) { bs = q; b = s; } } if (b) { b.n++; return b.code; } const code = newCode(); this.hall.set(code, { code, w: { ...w, open: true }, n: 1, over: false, t: now }); return code; }
  /** what a player says first, whichever way he comes */
  private visitor(conn: Conn, code: string, w: Want) {
    let joined = false, busy = false; const say = (m: string, c: number) => { conn.send(jsonMsg(S_JSON, { t: 'err', m })); conn.close(c, m); };
    return { msg: async (b: ArrayBuffer) => { if (b.byteLength > 8192) return conn.close(1009, 'too long'); if (joined) { this.battle?.message(conn, b); return; } if (busy) return; busy = true; try { if (new Uint8Array(b)[0] !== C_JSON) return conn.close(1002, 'protocol'); const h = readJson(b); if (h?.t !== 'hello') return conn.close(1002, 'protocol'); const r = CODE.test(code) ? await this.open(code, w) : null; if (!r) return say('noroom', 4005); if (r.join(conn, h)) { joined = true; this.idle = 0; this.run(); this.tell(); } } catch (x) { console.error('join failed', x); conn.close(1011, 'server error'); } finally { busy = false; } },
      gone: () => { if (joined) { joined = false; this.battle?.leave(conn); this.tell(); } } };
  }
  private join(ws: Sock, code: string, w: Want) {
    const conn: Conn = { send: d => { try { ws.send(d); } catch { /* closing */ } }, close: (c, y) => { try { ws.close(c ?? 1000, y); } catch { /* closed */ } } }, v = this.visitor(conn, code, w);
    ws.addEventListener('message', async e => { let b = e.data; if (typeof b === 'string') return; if (!(b instanceof ArrayBuffer)) b = await (b as Blob).arrayBuffer(); void v.msg(b); }); ws.addEventListener('close', () => { v.gone(); conn.close(1000, 'bye'); }); ws.addEventListener('error', v.gone);
  }
  // ---- players without WebSocket (seat.ts)
  private seats = new Map<string, Seat>(); private beat: any = 0;
  private async web(req: Request, x: RegExpExecArray, q: URLSearchParams): Promise<Response> {
    const no = { 'cache-control': 'no-store, no-transform' }, n = Number(q.get('n')) | 0; let b: Uint8Array = new Uint8Array(0); if (req.method === 'POST') { if (Number(req.headers.get('content-length')) > BODY) return new Response('too much', { status: 413 }); b = new Uint8Array(await req.arrayBuffer()); if (b.length > BODY) return new Response('too much', { status: 413 }); } else if (x[3] !== 's' || req.method !== 'GET') return new Response('method not allowed', { status: 405 });
    if (!x[2]) { if (this.seats.size > 40) return new Response('too many', { status: 429 }); this.code = x[1].toUpperCase(); const s = new Seat(100), v = this.visitor(s.conn, this.code, want(q)); s.onmsg = d => void v.msg(d); s.onleave = v.gone; this.seats.set(s.id, s); if (!this.beat) this.beat = setInterval(() => { for (const s of this.seats.values()) { s.tick(); if (s.gone) this.seats.delete(s.id); } if (!this.seats.size) { clearInterval(this.beat); this.beat = 0; } }, 1000); void v.msg(b.slice().buffer as ArrayBuffer); return json({ id: s.id }); }
    const s = this.seats.get(x[2]); if (!s || s.gone) return new Response('gone', { status: 410, headers: no });
    if (x[3] === 's') { let p: Pipe; const body = new ReadableStream<Uint8Array>({ start: c => { p = { write: d => { try { if ((c.desiredSize ?? 0) > -(1 << 20)) c.enqueue(d); } catch { /* closed */ } }, end: () => { try { c.close(); } catch { /* closed */ } } }; s.stream(p); }, cancel: () => s.cut(p) }, new ByteLengthQueuingStrategy({ highWaterMark: 65536 })); return new Response(body, { headers: { 'content-type': 'application/octet-stream', 'x-accel-buffering': 'no', ...no } }); }
    if (x[3] === 'p') { s.post(Number(q.get('u')) | 0, b); return new Response(await s.poll(n) as any, { headers: { 'content-type': 'application/octet-stream', ...no } }); }
    s.post(n, b, q.get('s') === '1'); if (q.get('bye') === '1') { s.leave(); this.seats.delete(s.id); } return new Response(null, { status: 200, headers: no });
  }
  private open(code: string, w: Want): Promise<Battle | null> { if (this.battle) return Promise.resolve(this.battle); if (this.opening) return this.opening; if (w.join) return Promise.resolve(null); this.w = w; const M = maps ??= new Maps(async p => { const r = await this.env.ASSETS.fetch('https://assets.local/assets/' + p); if (!r.ok) throw new Error(`${p}: ${r.status}`); return r.arrayBuffer(); }); const b = new Battle({ code, ...setup(w), load: id => M.world(id), seed: Math.floor(Math.random() * 2 ** 31) }); return this.opening = b.start(w.map).then(() => { this.battle = b; this.opening = null; return b; }, e => { this.opening = null; throw e; }); }
  /** the clock only runs while somebody is here; afterwards the object can be unloaded */
  private run() { if (this.timer) return; this.last = Date.now(); this.timer = setInterval(() => { const n = Date.now(), d = Math.min(.5, Math.max(0, n - this.last) / 1000); this.last = n; const b = this.battle; if (!b) return; if (!b.count) { this.idle += d; if (this.idle > 45) { clearInterval(this.timer); this.timer = 0; this.battle = null; } return; } this.idle = 0; try { b.advance(d); } catch (e) { console.error('battle failed', e); for (const p of [...b.players]) p.conn.close(1011, 'server error'); clearInterval(this.timer); this.timer = 0; this.battle = null; this.tell(); return; } if (n - this.told > 6000) this.tell(); }, 8); }
  private tell() { const b = this.battle, w = this.w; if (!w) return; this.told = Date.now(); const s: Row = { code: this.code, w, n: b?.count ?? 0, over: !!b?.over, t: 0 }; void this.env.ROOMS.get(this.env.ROOMS.idFromName(HALL)).fetch('https://hall/tell', { method: 'POST', body: JSON.stringify(s) }).catch(() => { }); }
}
export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const u = new URL(req.url), hall = () => env.ROOMS.get(env.ROOMS.idFromName(HALL)); if (u.pathname === '/api/quick') return hall().fetch('https://hall/quick' + u.search); if (u.pathname === '/api/status') return hall().fetch('https://hall/status'); if (u.pathname === '/net.json') return json({ online: true, pack: 2 }); // two inputs per message halve the number of billed requests
    const m = /^\/ws\/([A-Za-z0-9]{4,6})$/.exec(u.pathname); if (m) { if (req.headers.get('Upgrade') !== 'websocket') return new Response('expected a websocket', { status: 426 }); const code = m[1].toUpperCase(); if (code === HALL) return new Response('not found', { status: 404 }); const to = new URL(req.url); to.pathname = '/ws/' + code; return env.ROOMS.get(env.ROOMS.idFromName(code)).fetch(new Request(to, req)); }
    const x = HX.exec(u.pathname); if (x) { const code = x[1].toUpperCase(); if (code === HALL) return new Response('not found', { status: 404 }); return env.ROOMS.get(env.ROOMS.idFromName(code)).fetch(req); }
    return env.ASSETS.fetch(req);
  },
};
