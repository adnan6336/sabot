import * as THREE from 'three';
import { Low } from './lowfile';
/** faceted models: 16 bytes a corner — place (1/256 m) and kind, direction and openness, colour and weight in the wind */
export interface Bank { head: any; unit: number; a0: THREE.BufferAttribute; a1: THREE.BufferAttribute; a2: THREE.BufferAttribute; index: THREE.BufferAttribute; pos: Int16Array; ix: Uint32Array | Uint16Array; col: Uint8Array }
export async function loadBank(path: string): Promise<Bank> {
  const f = await Low.load(path), n = f.head.nv as number, m = f.head.ni as number, x = f.d16(n), y = f.d16(n), z = f.d16(n), k = f.i16(n), pos = new Int16Array(n * 4), nor = new Int8Array(n * 4), col = new Uint8Array(n * 4), b = Array.from({ length: 8 }, () => f.u8(n)), d = f.d32(m);
  for (let i = 0; i < n; i++) { const o = i * 4; pos[o] = x[i]; pos[o + 1] = y[i]; pos[o + 2] = z[i]; pos[o + 3] = k[i]; for (let j = 0; j < 4; j++) { nor[o + j] = b[j][i]; col[o + j] = b[4 + j][i]; } }
  const ix = n > 65535 ? new Uint32Array(d) : new Uint16Array(d); return { head: f.head, unit: 1 / f.head.unit, a0: new THREE.BufferAttribute(pos, 4), a1: new THREE.BufferAttribute(nor, 4, true), a2: new THREE.BufferAttribute(col, 4, true), index: new THREE.BufferAttribute(ix, 1), pos, ix, col };
}
/** many copies of one model, or of a part of the bank, drawn with one call: place + size, turn, tint + squash */
export class Batch {
  a: Float32Array; ib: THREE.InstancedInterleavedBuffer; geo: THREE.InstancedBufferGeometry; mesh: THREE.Mesh; n = 0;
  constructor(b: Bank, range: [number, number] | number[], mat: THREE.Material, public cap: number, layer: number, order = 10) { const g = this.geo = new THREE.InstancedBufferGeometry(); g.setAttribute('a0', b.a0); g.setAttribute('a1', b.a1); g.setAttribute('a2', b.a2); g.setIndex(b.index); g.setDrawRange(range[0], range[1]); this.a = new Float32Array(cap * 12); this.ib = new THREE.InstancedInterleavedBuffer(this.a, 12, 1); this.ib.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iA', new THREE.InterleavedBufferAttribute(this.ib, 4, 0)); g.setAttribute('iB', new THREE.InterleavedBufferAttribute(this.ib, 4, 4)); g.setAttribute('iC', new THREE.InterleavedBufferAttribute(this.ib, 4, 8)); g.instanceCount = 0; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5); this.mesh = new THREE.Mesh(g, mat); this.mesh.frustumCulled = false; this.mesh.layers.set(layer); this.mesh.renderOrder = order; this.mesh.matrixAutoUpdate = false; this.mesh.visible = false; }
  begin() { this.n = 0; }
  push(src: Float32Array, o: number, s = 1) { if (this.n >= this.cap) return; const a = this.a, d = this.n++ * 12; for (let i = 0; i < 12; i++) a[d + i] = src[o + i]; if (s !== 1) a[d + 3] *= s; }
  end() { this.geo.instanceCount = this.n; this.mesh.visible = this.n > 0; if (this.n) { this.ib.clearUpdateRanges(); this.ib.addUpdateRange(0, this.n * 12); this.ib.needsUpdate = true; } }
  dispose() { this.geo.dispose(); }
}
