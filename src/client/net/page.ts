import { SoloLink, SoloOpts, Hello, Link } from './link';
import { GAP, MESH, MeshPeer } from '../../shared/mesh';
import { cleanName } from '../../shared/room';
import { MODES, Mode } from '../../shared/sim';
import { fits } from '../../shared/places';

/** the live room of claude.ai: everyone who has this page open right now */
interface Peer { peer: string; sameTab: boolean; kind: string; presence: Readonly<Record<string, any>> }
interface LiveRoom { presence(p: Record<string, unknown>): Promise<void>; peers(): readonly Peer[]; onPeers(f: (c: unknown) => void, e?: (x: unknown) => void): () => void; onConnection(f: (up: boolean) => void, e?: (x: unknown) => void): () => void }
export interface PageGame { host: string; name: string; mode: Mode; map: string; n: number; seats: number; over: boolean }

/** who is here and which battles are open */
export class Meet {
  me = ''; up = false; dead = false; onchange: (() => void) | null = null; private subs = new Set<() => void>();
  /** null outside claude.ai, or where the viewer may not use the room */
  static async open(): Promise<Meet | null> { try { const c = (window as any).claude; if (typeof c?.use !== 'function') return null; const r = await c.use('room'); return r ? new Meet(r) : null; } catch { return null; } }
  private constructor(private r: LiveRoom) { const end = () => { this.dead = true; this.up = false; this.turn(); }; r.onConnection(u => { this.up = u; this.turn(); }, end); r.onPeers(() => this.turn(), end); }
  private turn() { if (!this.me) this.me = this.r.peers().find(p => p.sameTab)?.peer ?? ''; for (const f of [...this.subs]) f(); this.onchange?.(); }
  get ready() { return !this.dead && !!this.me; }
  others(): Peer[] { return this.r.peers().filter(p => !p.sameTab && p.kind === 'viewer' && p.presence?.v === MESH); }
  peer(id: string) { return this.r.peers().find(p => p.peer === id); }
  watch(f: () => void) { this.subs.add(f); return () => { this.subs.delete(f); }; }
  set(p: Record<string, unknown>) { if (!this.dead) void this.r.presence(p).catch(() => { }); }
  /** the platform sends a changed note 34 ms after the first change: starting that clock early lets fresh news leave almost at once */
  arm(ms: number) { setTimeout(() => { if (!this.dead) void this.r.presence({}).catch(() => { }); }, ms); }
  get count() { return 1 + this.others().length; }
  games(): PageGame[] { const l: PageGame[] = []; for (const p of this.others()) { const g = p.presence.h; if (!g || typeof g !== 'object' || !Object.hasOwn(MODES, g.m) || g.m === 'range' || !fits(g.m, g.p)) continue; l.push({ host: p.peer, name: cleanName(p.presence.n), mode: g.m, map: g.p, n: Math.max(1, Math.min(MODES[g.m as Mode].seats, Number(g.c) | 0)), seats: MODES[g.m as Mode].seats, over: !!g.o }); } return l.sort((a, b) => b.n - a.n || (a.host < b.host ? -1 : 1)); }
  /** how many pages that look for the same thing come before this one */
  rank(s: string) { return this.others().filter(p => p.presence.s === s && p.peer < this.me).length; }
}

/** this page runs the battle, for itself and for others who join */
export class PageHost extends SoloLink {
  readonly born = performance.now(); get guests() { return this.known.size; }
  private known = new Map<string, unknown>(); private un: () => void; private hid: any = 0; private gone = false; private eye = () => { clearTimeout(this.hid); if (document.hidden) this.hid = setTimeout(() => this.tell({ away: true }), 4000); else this.tell({ away: false }); };
  constructor(private meet: Meet, o: SoloOpts, h: Hello, url: string, err: (m: string) => void) { super({ ...o, page: true }, h, url, err); meet.set({ g: null, s: null, h: { m: o.mode, p: o.first, c: 1, o: 0 } }); this.onnote = s => { if (this.gone) return; if (s === '-') meet.arm(5); else meet.set(JSON.parse(s)); }; this.un = meet.watch(() => this.look()); document.addEventListener('visibilitychange', this.eye); }
  private look() { const now = new Set<string>(); for (const p of this.meet.others()) { if (p.presence.g !== this.meet.me) continue; now.add(p.peer); if (this.known.get(p.peer) === p.presence) continue; this.known.set(p.peer, p.presence); const { j, i, a, b, k, r, q, o } = p.presence; this.tell({ hear: p.peer, d: { j, i, a, b, k, r, q, o } }); } for (const id of [...this.known.keys()]) if (!now.has(id)) { this.known.delete(id); this.tell({ gone: id }); } }
  override close() { if (this.gone) return; this.gone = true; this.un(); clearTimeout(this.hid); document.removeEventListener('visibilitychange', this.eye); super.close(); this.meet.set({ h: null, f: null, e: null, c: null, w: null, q: null }); }
}

/** a battle that runs on somebody else's page */
export class PageLink implements Link {
  onmsg: Link['onmsg'] = null; onclose: Link['onclose'] = null; onsnap: Link['onsnap'] = null; solo = false; page = true; gap = GAP; private p: MeshPeer; private un: () => void; private timer: any; private last: unknown = null; private gone = false; private armed = 0;
  constructor(private meet: Meet, public host: string, h: Hello) {
    const { pid: _pid, ...open } = h; void _pid; meet.set({ g: host, h: null, s: null }); const p = this.p = new MeshPeer(meet.me, 1 + Math.floor(Math.random() * 1e8), open, x => { if (this.gone) return; meet.set(x); if (performance.now() - this.armed > 50) { this.armed = performance.now(); meet.arm(38); } }, () => performance.now() / 1000);
    p.onmsg = b => this.onmsg?.(b); p.onsnap = s => this.onsnap?.(s); p.onclose = (c, w) => { const f = this.onclose; this.drop(); f?.(c, w); }; let was = false; const look = () => { const q = meet.peer(host); if (!q) { if (was) p.lost(); return; } was = true; p.every = meet.count > 8 ? .05 : 0; /* a full room: every second input opens a note, with both inside */ if (q.presence !== this.last) { this.last = q.presence; try { p.hear(q.presence); } catch (e) { console.warn(e); /* a note that makes no sense: the next one comes at once */ } } }; this.un = meet.watch(look); this.timer = setInterval(() => p.tick(document.hidden || !meet.up), 200); setTimeout(look, 0);
  }
  /** the host said nothing for a long time */
  get quiet() { return this.p.quiet; }
  send(b: ArrayBuffer | Uint8Array) { this.p.send(b); }
  private drop() { if (this.gone) return; this.gone = true; this.un(); clearInterval(this.timer); this.p.close(); this.meet.set({ g: null, j: null, i: null, a: null, b: null, k: null, r: null, q: null, o: null }); }
  close() { this.onclose = null; this.drop(); }
}
