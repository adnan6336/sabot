import { loadMap, MapData } from '../shared/mapdata'; import { fits, turns } from '../shared/places';
import { World } from '../shared/world';
import { Mode, MODES } from '../shared/sim';
import { Conn, Room } from '../shared/room';

export const CODE = /^[A-Z0-9]{4,6}$/; const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const newCode = () => Array.from({ length: 5 }, () => ABC[Math.floor(Math.random() * ABC.length)]).join('');
export interface Want { mode: Mode; map?: string; skill: number; open: boolean; join: boolean; /** crates with future tech */ sci: boolean }
/** read the query of a socket or quick-play request; anything odd becomes a sane default */
export function want(q: URLSearchParams): Want { const m = q.get('mode') as Mode, map = q.get('map') || '', s = Number(q.get('skill')), mode: Mode = m && Object.hasOwn(MODES, m) && m !== 'range' ? m : 'conquest'; return { mode, map: fits(mode, map), skill: s >= 0 && s <= 3 ? Math.floor(s) : 1, open: q.get('open') === '1', join: q.get('join') === '1', sci: q.get('sci') !== '0' }; }
/** how a battle for this wish is set up */
export const setup = (w: Want) => ({ mode: w.mode, maps: turns(w.mode), map: w.map, bots: 1, skill: w.skill, fill: MODES[w.mode].fill, open: w.open, sci: w.sci });
/** may somebody with this wish be sent to that battle? */
export const same = (a: Want, b: Want, n: number) => a.open && a.mode === b.mode && a.sci === b.sci && (!b.map || a.map === b.map) && n < MODES[a.mode].seats;

/** maps are read once; every room gets its own destructible copy on top of the shared data */
export class Maps { private c = new Map<string, Promise<MapData>>(); constructor(private get: (p: string) => Promise<ArrayBuffer>) { } async world(id: string): Promise<World> { let p = this.c.get(id); if (!p) { p = loadMap(id, this.get); this.c.set(id, p); p.catch(() => this.c.delete(id)); } const m = await p; return new World(m.info, m.heights); } }

export interface Live { room: Room; w: Want; idle: number; born: number; dead: boolean }
/** all rooms of one server process */
export class Lobby {
  rooms = new Map<string, Live>(); constructor(private maps: Maps, private log: (s: string) => void = () => { }, private max = 60) { }
  /** a public battle with a free seat, or a fresh one */
  quick(w: Want): string { let b: Live | null = null, bs = -1; for (const l of this.rooms.values()) { if (l.dead || !same(l.w, w, l.room.count)) continue; const s = l.room.count + (l.w.skill === w.skill ? .5 : 0) - (l.room.over ? .25 : 0); if (s > bs) { bs = s; b = l; } } return b ? b.room.o.code : this.fresh(); }
  private fresh() { let c = newCode(); while (this.rooms.has(c)) c = newCode(); return c; }
  /** the room for a code, opened on demand; null = unknown code, or the server is full */
  async open(code: string, w: Want): Promise<Room | null> {
    const old = this.rooms.get(code); if (old && !old.dead) { old.idle = 0; return old.room; } if (w.join || this.rooms.size >= this.max) return null;
    const room = new Room({ code, ...setup(w), load: id => this.maps.world(id), seed: Math.floor(Math.random() * 2 ** 31) }); const l: Live = { room, w, idle: 0, born: Date.now(), dead: false }; this.rooms.set(code, l); this.log(`room ${code} opened: ${w.mode} ${w.map ?? 'any map'} ${w.open ? 'public' : 'private'}`); try { await room.start(w.map); } catch (e) { this.rooms.delete(code); throw e; } return room;
  }
  /** run every room; empty ones close after a while */
  tick(sec: number) { for (const [c, l] of this.rooms) { if (!l.room.count) { l.idle += sec; if (l.idle > 45) { l.dead = true; this.rooms.delete(c); this.log(`room ${c} closed`); } continue; } l.idle = 0; try { l.room.advance(sec); } catch (e) { this.log(`room ${c} failed: ${(e as Error)?.stack ?? e}`); for (const p of [...l.room.players]) p.conn.close(1011, 'server error'); l.dead = true; this.rooms.delete(c); } } }
  stats() { let players = 0; const list = []; for (const [c, l] of this.rooms) { players += l.room.count; list.push({ code: l.w.open ? c : '-----', mode: l.w.mode, map: l.room.map, players: l.room.count, open: l.w.open }); } return { players, rooms: list }; }
}
export type { Conn };
