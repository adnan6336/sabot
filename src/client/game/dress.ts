import * as THREE from 'three';
import { lin as light } from '../render/globals';
import type { TankView } from '../render/tankview';
import { PAINTS, PATTERNS } from './cosmetics';

const known = new Map<string, THREE.Vector3>(); const col = (h: string) => { let c = known.get(h); if (!c) { c = light(h); known.set(h, c); } return c; };
/** paint, pattern, emblem and number on a tank view */
export function dress(v: TankView, cos: number[], team: number, own: boolean) {
  const u = v.mats.u, p = PAINTS[cos[0]] ?? PAINTS[0], t = PATTERNS[cos[1]] ?? PATTERNS[0]; p.c.forEach((h, i) => { const c = col(h); (u.uPal.value as THREE.Vector4[])[i].set(c.x, c.y, c.z, 1); }); (u.uCamoP.value as THREE.Vector4).set(t.layer, t.scale, t.skin ? 1 : 0, t.id === 'damascus' ? .38 : t.id === 'dragon' || t.id === 'kintsugi' ? .42 : .60); v.setEmblem(cos[2] > 0 ? 15 + cos[2] : -1); const n = cos[3] || 101; (u.uNum.value as THREE.Vector4).set(Math.floor(n / 100) % 10, Math.floor(n / 10) % 10, n % 10, (n % 7)); void team; void own;
}
