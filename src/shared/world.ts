import { clamp, V3 } from './math';

export const enum Mat { Dirt, Rock, Concrete, Metal, Wood, Glass, Foliage, Water, Snow, Sand }
/** solid box: centre, half size, yaw. kill = speed (m/s) at which a tank flattens it (0 = never), hp = shell damage to destroy (0 = never) */
export interface Box { x: number; y: number; z: number; hx: number; hy: number; hz: number; c: number; s: number; mat: Mat; prop: number; kill: number; hp: number; see: boolean }
export interface Deck { x: number; z: number; hx: number; hz: number; c: number; s: number; y0: number; y1: number } // drivable slab; height runs y0 (local -z) -> y1 (local +z)
export interface Zone { x: number; z: number; r: number; name: string }
export interface Spawn { x: number; z: number; yaw: number }
export interface PropInst { t: number; x: number; y: number; z: number; yaw: number; s: number; box: number } // box = first collider or -1
export interface MapInfo { id: string; name: string; place: string; blurb: string; size: number; hN: number; hMin: number; hMax: number; half: number; /** a small battlefield for close fights: walls hide tanks from everybody who has no line to them */ small?: number; /** distance at which a tank is noticed without being seen */ sense?: number; water: number; ice?: number; grip: number; surf: Mat; zones: Zone[]; spawns: [Spawn[], Spawn[]]; ffa: Spawn[]; boxes: number[][]; decks: number[][]; props: any; env: any; /** places where crates appear */ pads?: number[][]; /** gravity, 1 = earth */ g?: number; /** launch pads: where they are and where they throw to */ jumps?: number[][]; /** football: distance of the two goals from the middle, half width, height */ goals?: { z: number; hw: number; h: number; /** half width of the pitch */ w: number } }

const CELL = 16;
export class World {
  N: number; size: number; h: Float32Array; inv: number; half: number; boxes: Box[] = []; decks: Deck[] = []; alive: Uint8Array; hp: Float32Array; private grid: Int32Array[]; private gN: number; private stamp: Uint32Array; private tick = 0; water: number; ice: number; grip: number; surf: Mat; g: number; jumps: number[][];
  constructor(public info: MapInfo, heights: Float32Array) {
    this.N = info.hN; this.size = info.size; this.h = heights; this.inv = (this.N - 1) / this.size; this.half = info.half; this.water = info.water; this.ice = info.ice ?? -999; this.grip = info.grip; this.surf = info.surf; this.g = info.g ?? 1; this.jumps = info.jumps ?? [];
    for (const b of info.boxes) this.boxes.push({ x: b[0], y: b[1], z: b[2], hx: b[3], hy: b[4], hz: b[5], c: Math.cos(b[6]), s: Math.sin(b[6]), mat: b[7], prop: b[8], kill: b[9], hp: b[10], see: !!(b[11] & 1) });
    for (const d of info.decks) this.decks.push({ x: d[0], z: d[1], hx: d[2], hz: d[3], c: Math.cos(d[4]), s: Math.sin(d[4]), y0: d[5], y1: d[6] });
    this.alive = new Uint8Array(this.boxes.length).fill(1); this.hp = Float32Array.from(this.boxes.map(b => b.hp)); this.stamp = new Uint32Array(this.boxes.length);
    const n = this.gN = Math.ceil(this.size / CELL); const tmp: number[][] = Array.from({ length: n * n }, () => []);
    this.boxes.forEach((b, i) => { const ex = Math.abs(b.hx * b.c) + Math.abs(b.hz * b.s), ez = Math.abs(b.hx * b.s) + Math.abs(b.hz * b.c); const x0 = this.gi(b.x - ex), x1 = this.gi(b.x + ex), z0 = this.gi(b.z - ez), z1 = this.gi(b.z + ez); for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) tmp[z * n + x].push(i); });
    this.grid = tmp.map(a => Int32Array.from(a));
  }
  reset() { this.alive.fill(1); this.boxes.forEach((b, i) => this.hp[i] = b.hp); }
  private gi(v: number) { return clamp(Math.floor((v + this.size / 2) / CELL), 0, this.gN - 1); }
  /** terrain height (bilinear) */
  height(x: number, z: number): number {
    const u = clamp((x + this.size / 2) * this.inv, 0, this.N - 1.001), v = clamp((z + this.size / 2) * this.inv, 0, this.N - 1.001), i = u | 0, j = v | 0, fx = u - i, fz = v - j, k = j * this.N + i, h = this.h;
    return (h[k] * (1 - fx) + h[k + 1] * fx) * (1 - fz) + (h[k + this.N] * (1 - fx) + h[k + this.N + 1] * fx) * fz;
  }
  /** traction multiplier: frozen lakes are slippery */
  gripAt(x: number, z: number): number { return this.ice > -900 && this.height(x, z) < this.ice ? this.grip * .42 : this.grip; }
  /** what a wheel at (x,z) rests on when the vehicle is near height y (terrain or bridge deck) */
  support(x: number, z: number, y: number): number {
    let g = this.height(x, z); for (const d of this.decks) { const dx = x - d.x, dz = z - d.z, lx = dx * d.c - dz * d.s, lz = dx * d.s + dz * d.c; if (Math.abs(lx) <= d.hx && Math.abs(lz) <= d.hz) { const t = (lz + d.hz) / (2 * d.hz), h = d.y0 + (d.y1 - d.y0) * t; if (h > g && y > h - 1.7) g = h; } } return g;
  }
  normal(x: number, z: number, o: V3): V3 { const e = 1, a = this.height(x - e, z), b = this.height(x + e, z), c = this.height(x, z - e), d = this.height(x, z + e); const nx = (a - b) / (2 * e), nz = (c - d) / (2 * e), l = 1 / Math.sqrt(nx * nx + 1 + nz * nz); o[0] = nx * l; o[1] = l; o[2] = nz * l; return o; }
  slope(x: number, z: number) { const n = this.normal(x, z, [0, 0, 0]); return Math.acos(clamp(n[1], -1, 1)); }
  /** boxes overlapping a circle; calls fn once per live box */
  near(x: number, z: number, r: number, fn: (b: Box, i: number) => void) {
    const n = this.gN, x0 = this.gi(x - r), x1 = this.gi(x + r), z0 = this.gi(z - r), z1 = this.gi(z + r), t = ++this.tick;
    for (let j = z0; j <= z1; j++) for (let i = x0; i <= x1; i++) { const g = this.grid[j * n + i]; for (let k = 0; k < g.length; k++) { const id = g[k]; if (this.stamp[id] === t || !this.alive[id]) continue; this.stamp[id] = t; fn(this.boxes[id], id); } }
  }
  hit = { t: 1, nx: 0, ny: 1, nz: 0, box: -1, mat: Mat.Dirt as Mat, terrain: false };
  /** segment vs terrain, decks and boxes. Returns true and fills this.hit. seeOnly skips things that do not block sight */
  segment(ax: number, ay: number, az: number, bx: number, by: number, bz: number, seeOnly = false): boolean {
    const dx = bx - ax, dy = by - ay, dz = bz - az, L = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6; let best = 1.0001; const H = this.hit; H.box = -1; H.terrain = false;
    // terrain march
    const top = Math.max(ay, by); if (Math.min(ay, by) < this.info.hMax + .5) {
      const flat = Math.sqrt(dx * dx + dz * dz), st = Math.max(1, Math.ceil(flat / 1.6)); let pt = 0, pd = ay - this.height(ax, az); if (pd < 0) { best = 0; H.terrain = true; }
      else for (let i = 1; i <= st; i++) { const t = i / st, d = ay + dy * t - this.height(ax + dx * t, az + dz * t); if (d < 0) { let a = pt, b = t; for (let k = 0; k < 7; k++) { const m = (a + b) / 2; if (ay + dy * m - this.height(ax + dx * m, az + dz * m) < 0) b = m; else a = m; } best = b; H.terrain = true; break; } pt = t; pd = d; }
      if (H.terrain) { const n = this.normal(ax + dx * best, az + dz * best, [0, 0, 0]); H.nx = n[0]; H.ny = n[1]; H.nz = n[2]; H.mat = this.surf; }
    }
    // bridge decks (thin slabs)
    for (const d of this.decks) { const hA = this.deckAt(d, ax, az), hB = this.deckAt(d, bx, bz); const fa = ay - hA, fb = by - hB; if (fa * fb < 0) { const t = fa / (fa - fb), px = ax + dx * t, pz = az + dz * t, lx = (px - d.x) * d.c - (pz - d.z) * d.s, lz = (px - d.x) * d.s + (pz - d.z) * d.c; if (Math.abs(lx) <= d.hx && Math.abs(lz) <= d.hz && t < best) { best = t; H.terrain = false; H.box = -1; H.nx = 0; H.ny = fa > 0 ? 1 : -1; H.nz = 0; H.mat = Mat.Concrete; } } }
    // boxes along the way
    const n = this.gN, T = ++this.tick, cells = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dz)) / (CELL * .5))); let lc = -1;
    for (let q = 0; q <= cells; q++) {
      const t = q / cells; if (t > best + .5 / cells) break; const cx = this.gi(ax + dx * t), cz = this.gi(az + dz * t), c = cz * n + cx; if (c === lc) continue; lc = c; const g = this.grid[c];
      for (let k = 0; k < g.length; k++) { const id = g[k]; if (this.stamp[id] === T || !this.alive[id]) continue; this.stamp[id] = T; const b = this.boxes[id]; if (seeOnly && !b.see) continue; if (b.y + b.hy < Math.min(ay, by) || b.y - b.hy > top) continue; const r = this.rayBox(b, ax, ay, az, dx, dy, dz, best); if (r >= 0) { best = r; H.box = id; H.terrain = false; H.nx = this.bn[0]; H.ny = this.bn[1]; H.nz = this.bn[2]; H.mat = b.mat; } }
    }
    H.t = best; return best <= 1;
  }
  /** where along the way the ground is hit, 0..1, or 2: for beams that go through everything built */
  soil(ax: number, ay: number, az: number, bx: number, by: number, bz: number): number { const dx = bx - ax, dy = by - ay, dz = bz - az, n = Math.max(1, Math.ceil(Math.sqrt(dx * dx + dz * dz) / 1.6)); for (let i = 1; i <= n; i++) { const t = i / n; if (ay + dy * t < this.height(ax + dx * t, az + dz * t)) return t; } return 2; }
  /** where along the way the first solid box stands, 0..1, or 2 (ground and bridges do not count) */
  walls(ax: number, ay: number, az: number, bx: number, by: number, bz: number): number {
    const dx = bx - ax, dy = by - ay, dz = bz - az, n = this.gN, T = ++this.tick, cells = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dz)) / (CELL * .5))), lo = Math.min(ay, by), top = Math.max(ay, by); let lc = -1, best = 1.0001;
    for (let q = 0; q <= cells; q++) { const t = q / cells, c = this.gi(az + dz * t) * n + this.gi(ax + dx * t); if (c === lc) continue; lc = c; const g = this.grid[c]; for (let k = 0; k < g.length; k++) { const id = g[k]; if (this.stamp[id] === T || !this.alive[id]) continue; this.stamp[id] = T; const b = this.boxes[id]; if (!b.see || b.y + b.hy < lo || b.y - b.hy > top) continue; const r = this.rayBox(b, ax, ay, az, dx, dy, dz, best); if (r >= 0) best = r; } } return best <= 1 ? best : 2;
  }
  private deckAt(d: Deck, x: number, z: number) { const lz = (x - d.x) * d.s + (z - d.z) * d.c; return d.y0 + (d.y1 - d.y0) * (lz + d.hz) / (2 * d.hz); }
  private bn: V3 = [0, 0, 0];
  private rayBox(b: Box, ax: number, ay: number, az: number, dx: number, dy: number, dz: number, max: number): number {
    const px = ax - b.x, pz = az - b.z, ox = px * b.c - pz * b.s, oz = px * b.s + pz * b.c, oy = ay - b.y, rx = dx * b.c - dz * b.s, rz = dx * b.s + dz * b.c; let t0 = 0, t1 = max, ax_ = -1, sg = 0;
    const ax3 = (o: number, r: number, h: number, i: number) => { if (Math.abs(r) < 1e-9) return Math.abs(o) <= h; let a = (-h - o) / r, c = (h - o) / r, s = -1; if (a > c) { const q = a; a = c; c = q; s = 1; } if (a > t0) { t0 = a; ax_ = i; sg = s; } if (c < t1) t1 = c; return t0 <= t1; };
    if (!ax3(ox, rx, b.hx, 0) || !ax3(oy, dy, b.hy, 1) || !ax3(oz, rz, b.hz, 2)) return -1; if (ax_ < 0) return -1; // started inside: let it out
    if (ax_ === 1) { this.bn[0] = 0; this.bn[1] = sg; this.bn[2] = 0; } else if (ax_ === 0) { this.bn[0] = sg * b.c; this.bn[1] = 0; this.bn[2] = -sg * b.s; } else { this.bn[0] = sg * b.s; this.bn[1] = 0; this.bn[2] = sg * b.c; } return t0;
  }
  los(a: V3, b: V3) { return !this.segment(a[0], a[1], a[2], b[0], b[1], b[2], true); }
}
