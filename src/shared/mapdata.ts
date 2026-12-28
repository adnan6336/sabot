import COL from './data/colliders.json';
import { MapInfo, Mat, World } from './world';

/** map file as written by tools/maps.py */
export interface RawMap { id: string; name: string; place: string; blurb: string; size: number; hN: number; hMin: number; hMax: number; half: number; small?: number; sense?: number; water: number; ice?: number; grip: number; surf: number; zones: any[]; spawns: any; ffa: any[]; decks: number[][]; layers: number[]; cliff: number; far: { n: number; min: number; q: number[] }; env: any; names: string[]; inst: number[][]; pads?: number[][]; g?: number; jumps?: number[][]; goals?: { z: number; hw: number; h: number; /** half width of the pitch */ w: number } }
export interface Inst { n: number; x: number; y: number; z: number; yaw: number; s: number; tint: number; box: number }
export interface MapData { info: MapInfo; raw: RawMap; heights: Float32Array; far: Float32Array; inst: Inst[]; world: World }
/** small battlefields full of walls: the ones that take turns when nobody asks for a place */
export const SMALL = ['daro', 'gadani', 'quarry', 'moon'] as const;
export const LARGE = ['kharan', 'shimshal', 'lehrbach', 'sabir'] as const;
/** only for football */
export const PITCH = ['arena'] as const;
export const MAPS = [...SMALL, ...LARGE] as const;
export const MAP_LABEL: Record<string, { name: string; place: string; blurb: string }> = {
  daro: { name: 'Kot Daro', place: 'Brick city, 16:40', blurb: 'A maze of old brick walls. Every corner can hide a tank, and the thin walls give way.' },
  gadani: { name: 'Gadani Beach', place: 'Ship-breaking yard, 11:15', blurb: 'A giant wreck, cut into slices, lies across the beach. Drive through it, around it, or wait inside.' },
  quarry: { name: 'Ziarat Quarry', place: 'Marble quarry, 09:20', blurb: 'White blocks to hide behind, two shallow pools, and a platform in the middle that everybody wants.' },
  moon: { name: 'Chandni Base', place: 'Moon, 02:00', blurb: 'A glowing base on the moon. Tanks weigh little here, and launch pads throw them over the walls.' },
  arena: { name: 'Falak Stadium', place: 'Orbit of the moon', blurb: 'A stadium for tank football. The edges of the pitch rise like a bowl, so the ball never gets stuck.' },
  kharan: { name: 'Kharan Refinery', place: 'Desert, 14:20', blurb: 'Ridges and dry riverbeds around a pumping station. Long sight lines, few places to hide.' },
  shimshal: { name: 'Shimshal Pass', place: 'High pass, 16:05', blurb: 'A radar station on a frozen lake. The ice is a shortcut with no cover and very little grip.' },
  lehrbach: { name: 'Lehrbach', place: 'River valley, 10:35', blurb: 'Three bridges and two fords cross one river. Hold the village or drive around it.' },
  sabir: { name: 'Port Sabir', place: 'Container port, 18:50', blurb: 'Lanes of containers under the cranes, in the last light of the day. Close fights and sharp corners.' },
};
const colliders = COL as unknown as Record<string, { mat: number; kill: number; hp: number; see: number; boom: number; col: number[][] }>;

async function gunzip(b: ArrayBuffer): Promise<Uint8Array> {
  const u = new Uint8Array(b); if (u[0] !== 0x1f || u[1] !== 0x8b) return u; // a server may already have decoded it
  const s = new Response(b).body!.pipeThrough(new DecompressionStream('gzip') as any); return new Uint8Array(await new Response(s as any).arrayBuffer());
}
export async function decodeHeights(raw: RawMap, gz: ArrayBuffer) {
  const u = await gunzip(gz), N = raw.hN, n = N * N, q = new Int32Array(n), h = new Float32Array(n);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, z = u[k] | u[n + k] << 8, r = z & 1 ? -((z + 1) >> 1) : z >> 1; q[k] = r + (j && i ? q[k - N] + q[k - 1] - q[k - N - 1] : j ? q[k - N] : i ? q[k - 1] : 0); h[k] = q[k] / 100 + raw.hMin; }
  const fn = raw.far.n, far = new Float32Array(fn * fn); for (let k = 0; k < fn * fn; k++) far[k] = (u[2 * n + k * 2] | u[2 * n + k * 2 + 1] << 8) / 8 + raw.far.min; return { heights: h, far };
}
/** turn placed props into solid boxes and build the world */
export function buildMap(raw: RawMap, heights: Float32Array, far: Float32Array): MapData {
  const N = raw.hN, S = raw.size, at = (x: number, z: number) => { const u = Math.min(N - 1.001, Math.max(0, (x + S / 2) * (N - 1) / S)), v = Math.min(N - 1.001, Math.max(0, (z + S / 2) * (N - 1) / S)), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * N + i; return (heights[k] * (1 - a) + heights[k + 1] * a) * (1 - b) + (heights[k + N] * (1 - a) + heights[k + N + 1] * a) * b; };
  const inst: Inst[] = [], boxes: number[][] = [], lim = raw.half + 8;
  raw.inst.forEach((p, id) => {
    const name = raw.names[p[0]], c = colliders[name]; const q: Inst = { n: p[0], x: p[1], z: p[2], yaw: p[3], s: p[4], tint: p[5], y: 0, box: -1 };
    q.y = name === 'bridge' ? raw.decks.find(d => Math.abs(d[0] - q.x) < 2 && Math.abs(d[1] - q.z) < 2)![5] : name === 'ship' ? raw.water + p[6] : at(q.x, q.z) + p[6]; inst.push(q);
    if (Math.abs(q.x) > lim || Math.abs(q.z) > lim) return; const cy = Math.cos(q.yaw), sy = Math.sin(q.yaw);
    for (const b of c.col) { if (q.box < 0) q.box = boxes.length; boxes.push([q.x + (b[0] * cy + b[2] * sy) * q.s, q.y + b[1] * q.s, q.z + (-b[0] * sy + b[2] * cy) * q.s, b[3] * q.s, b[4] * q.s, b[5] * q.s, q.yaw + b[6], c.mat, id, c.kill, c.hp, (c.see ? 1 : 0) | (c.boom ? 2 : 0)]); }
  });
  const info: MapInfo = { ...(raw as any), boxes, props: null, env: raw.env }; return { info, raw, heights, far, inst, world: new World(info, heights) };
}
export async function loadMap(id: string, get: (path: string) => Promise<ArrayBuffer>): Promise<MapData> {
  const [j, h] = await Promise.all([get(`maps/${id}.json`), get(`maps/${id}.hgt`)]); const raw = JSON.parse(new TextDecoder().decode(j)) as RawMap; const d = await decodeHeights(raw, h); return buildMap(raw, d.heights, d.far);
}
export const _m = Mat.Dirt;
