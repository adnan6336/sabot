import type { Conn } from '../shared/room';
// A player for whom WebSocket does not get through (old proxies, virus scanners, some company, school and mobile networks) plays through ordinary web requests:
//   POST /hx/CODE?...            body: hello                   -> {"id":"..."}
//   GET  /hx/CODE/ID/s           -> an answer without end: every message at the moment it happens
//   POST /hx/CODE/ID/u?n=1       body: what the player did        (&s=1: the endless answer does arrive; &bye=1: he leaves)
//   POST /hx/CODE/ID/p?n=1&u=1   body: the same                -> everything since the last answer, for networks that hold an endless answer back
// A message is its length (4 bytes, little endian) and its bytes. Length 0: still here. Length ffffffff: the end, with a code (2 bytes) and the reason.
// Requests and answers are numbered from 1, so whatever gets lost on the way is simply asked for again.
export const HX = /^\/hx\/([A-Z0-9]{4,6})(?:\/([a-z0-9]{20})\/([spu]))?$/i, BODY = 65536;
export interface Pipe { write(b: Uint8Array): void; end(): void }
const NONE = new Uint8Array(0), glue = (l: Uint8Array[]) => { if (l.length === 1) return l[0]; let n = 0; for (const b of l) n += b.length; const u = new Uint8Array(n); n = 0; for (const b of l) { u.set(b, n); n += b.length; } return u; };
const wrap = (d: Uint8Array) => { const u = new Uint8Array(4 + d.length); new DataView(u.buffer).setUint32(0, d.length, true); u.set(d, 4); return u; };
export class Seat {
  readonly id = Array.from({ length: 20 }, () => 'abcdefghijkmnpqrstuvwxyz23456789'[Math.floor(Math.random() * 32)]).join(''); /** taken out of the list by the server */ gone = false; onmsg: (b: ArrayBuffer) => void = () => { }; onleave: () => void = () => { };
  private q: Uint8Array[] = []; private size = 0; private pipe: Pipe | null = null; private sure = false; private ended = 0; private seen = Date.now(); private wrote = 0; /* next request from the player, and those that came too early */ private up = 1; private early = new Map<number, Uint8Array>(); /* next answer, the last ones, and the requests that wait for one */ private down = 1; private sent = new Map<number, Uint8Array>(); private waits = new Map<number, { go(b: Uint8Array): void; t: number }>(); private at = 0; private timer: ReturnType<typeof setTimeout> | null = null;
  readonly conn: Conn = { send: d => this.push(wrap(d)), close: (c, w) => { if (this.ended) return; const t = new TextEncoder().encode((w ?? '').slice(0, 60)), u = new Uint8Array(6 + t.length), v = new DataView(u.buffer); v.setUint32(0, 0xffffffff, true); v.setUint16(4, c ?? 1000, true); u.set(t, 6); this.push(u); this.ended = Date.now(); this.pipe?.end(); this.answer(true); } };
  /** every: milliseconds between two answers of the second kind */
  constructor(private every: number) { }
  private push(f: Uint8Array) { if (this.gone || this.ended) return; if (this.pipe) { this.pipe.write(f); this.wrote = Date.now(); if (this.sure) return; } /* kept until the player confirms that the endless answer arrives */ this.q.push(f); this.size += f.length; if (this.size > 1 << 20) { this.leave(); return; } this.answer(); }
  /** the endless answer; it starts with empty messages, because some networks collect the first kilobytes */
  stream(p: Pipe) { this.seen = this.wrote = Date.now(); const o = this.pipe; this.pipe = p; o?.end(); p.write(new Uint8Array(2048)); if (this.q.length) p.write(glue(this.q)); if (this.ended) p.end(); }
  cut(p?: Pipe) { if (!p || this.pipe === p) this.pipe = null; }
  /** request n of the player with everything he did since the last one */
  post(n: number, b: Uint8Array, sure = false) { this.seen = Date.now(); if (sure && !this.sure) { this.sure = true; this.q = []; this.size = 0; } if (n > this.up && n < this.up + 16) this.early.set(n, b); if (n !== this.up) return; for (let x: Uint8Array | undefined = b; x; x = this.early.get(this.up)) { this.early.delete(this.up); this.up++; this.read(x); } }
  private read(b: Uint8Array) { const v = new DataView(b.buffer, b.byteOffset, b.byteLength); for (let o = 0; o + 4 <= b.length && !this.gone;) { const n = v.getUint32(o, true); o += 4; if (!n) continue; if (n > 8192 || o + n > b.length) return; this.onmsg(b.slice(o, o + n).buffer as ArrayBuffer); o += n; } }
  /** answer n; the same number again gives the same answer */
  poll(n: number): Promise<Uint8Array> { this.seen = Date.now(); if (this.pipe) { const p = this.pipe; this.pipe = null; p.end(); } const o = this.sent.get(n); if (o) return Promise.resolve(o); if (n < this.down || n > this.down + 8 || this.gone) return Promise.resolve(NONE); return new Promise(go => { this.waits.get(n)?.go(NONE); this.waits.set(n, { go, t: Date.now() }); this.answer(!!this.ended); }); }
  private answer(now = false) { const w = this.waits.get(this.down); if (!w || !this.q.length && !now) return; const t = Date.now(), left = this.at + this.every - t; if (left > 1 && !now) { this.timer ??= setTimeout(() => { this.timer = null; this.answer(); }, left); return; } const b = this.q.length ? glue(this.q) : NONE; this.q = []; this.size = 0; this.at = t; this.waits.delete(this.down); this.sent.set(this.down, b); this.sent.delete(this.down - 8); this.down++; w.go(b); }
  /** call about once a second */
  tick() { const t = Date.now(); if (this.gone) return; if (t - this.seen > 12000 || this.ended && t - this.ended > 4000) { this.leave(); return; } if (this.pipe && t - this.wrote > 900) { this.pipe.write(new Uint8Array(4)); this.wrote = t; } const w = this.waits.get(this.down); if (w && t - w.t > 8000) this.answer(true); }
  leave() { if (this.gone) return; this.gone = true; if (this.timer) clearTimeout(this.timer); this.pipe?.end(); this.pipe = null; for (const w of this.waits.values()) w.go(NONE); this.waits.clear(); this.onleave(); }
}
