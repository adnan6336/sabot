export const TAU = Math.PI * 2, DEG = Math.PI / 180;
export const clamp = (x: number, a: number, b: number) => x < a ? a : x > b ? b : x;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const sat = (x: number) => x < 0 ? 0 : x > 1 ? 1 : x;
export const smooth = (a: number, b: number, x: number) => { const t = sat((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const wrap = (a: number) => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
export const angLerp = (a: number, b: number, t: number) => a + wrap(b - a) * t;
export const approach = (a: number, b: number, d: number) => a < b ? Math.min(a + d, b) : Math.max(a - d, b);
export const hyp2 = (x: number, z: number) => Math.sqrt(x * x + z * z);
export type V3 = [number, number, number];
/** small fast deterministic generator, identical on client and server */
export class Rng {
  s: number; constructor(seed: number) { this.s = seed >>> 0 || 1; }
  next() { let t = this.s += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  range(a: number, b: number) { return a + (b - a) * this.next(); }
  int(n: number) { return Math.floor(this.next() * n); }
  pick<T>(a: readonly T[]): T { return a[Math.floor(this.next() * a.length)]; }
  gauss() { const u = Math.max(1e-9, this.next()), v = this.next(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v); }
  shuffle<T>(a: T[]): T[] { for (let i = a.length - 1; i > 0; i--) { const j = this.int(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
}
/** row-major 3x3: R = Ry(yaw) Rx(-pitch) Rz(roll); pitch>0 nose up, roll>0 left side up */
export function eulerMat(yaw: number, pitch: number, roll: number, m: Float64Array | number[] = new Array(9)) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll);
  // Rx(-p): y' = y cp + z sp ; z' = -y sp + z cp
  m[0] = cy * cr - sy * sp * sr; m[1] = -cy * sr - sy * sp * cr; m[2] = sy * cp;
  m[3] = cp * sr; m[4] = cp * cr; m[5] = sp;
  m[6] = -sy * cr - cy * sp * sr; m[7] = sy * sr - cy * sp * cr; m[8] = cy * cp; return m;
}
export const mv = (m: ArrayLike<number>, x: number, y: number, z: number, o: V3): V3 => { o[0] = m[0] * x + m[1] * y + m[2] * z; o[1] = m[3] * x + m[4] * y + m[5] * z; o[2] = m[6] * x + m[7] * y + m[8] * z; return o; };
export const mtv = (m: ArrayLike<number>, x: number, y: number, z: number, o: V3): V3 => { o[0] = m[0] * x + m[3] * y + m[6] * z; o[1] = m[1] * x + m[4] * y + m[7] * z; o[2] = m[2] * x + m[5] * y + m[8] * z; return o; };
export function mm3(a: ArrayLike<number>, b: ArrayLike<number>, o: number[] | Float64Array) { for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]; return o; }
