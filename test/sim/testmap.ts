import { World, MapInfo, Mat } from '../../src/shared/world';
import { Rng } from '../../src/shared/math';
export function testWorld(seed = 1): World {
  const N = 257, size = 1024, half = 340; const r = new Rng(seed); const ph = Array.from({ length: 12 }, () => [r.range(-1, 1), r.range(-1, 1), r.range(0, 6), r.range(.4, 1)]); const h = new Float32Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = (i / (N - 1) - .5) * size, z = (j / (N - 1) - .5) * size; let v = 0; ph.forEach((p, k) => { const f = .006 + k * .0035; v += Math.sin(x * p[0] * f * 2 + z * p[1] * f * 2 + p[2]) * p[3] * 6 / (1 + k * .5); }); h[j * N + i] = v; }
  const boxes: number[][] = []; for (let i = 0; i < 160; i++) { const x = r.range(-300, 300), z = r.range(-300, 300); if (Math.abs(z) > 270) continue; const big = i < 80; const hx = big ? r.range(3, 9) : 1, hz = big ? r.range(3, 9) : 1, hy = big ? 4 : 1; const u = Math.floor((x / size + .5) * (N - 1)), w = Math.floor((z / size + .5) * (N - 1)); boxes.push([x, h[w * N + u] + hy - 1, z, hx, hy, hz, r.range(0, 3), big ? Mat.Concrete : Mat.Wood, i, big ? 0 : 2, big ? 0 : 100, big ? 1 : 0]); }
  const sp = (s: number) => Array.from({ length: 10 }, (_, i) => ({ x: (i - 4.5) * 14, z: s * 295 + (i % 2) * 14 * s, yaw: s > 0 ? Math.PI : 0 }));
  const info: MapInfo = { id: 'test', name: 'test', place: '', blurb: '', size, hN: N, hMin: Math.min(...h), hMax: Math.max(...h), half, water: -999, grip: 1, surf: Mat.Dirt, zones: [{ x: -180, z: 0, r: 26, name: 'A' }, { x: 0, z: 0, r: 26, name: 'B' }, { x: 180, z: 0, r: 26, name: 'C' }], spawns: [sp(-1), sp(1)] as any, ffa: Array.from({ length: 20 }, (_, i) => ({ x: Math.sin(i * .628) * (i % 2 ? 280 : 180), z: Math.cos(i * .628) * (i % 2 ? 280 : 180), yaw: i * .628 + Math.PI })), boxes, decks: [], props: null, env: null };
  return new World(info, h);
}
