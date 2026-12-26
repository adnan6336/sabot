import * as THREE from 'three';
import { G, L_MAIN, L_STATIC, lin, raw, white } from './globals';
import { Bank, Batch, loadBank } from './lowmodels';
import { PROP_FS, PROP_VS } from './props';
import { FX } from './fx';
import type { Look } from './looks';
import type { Pipeline } from './pipeline';
import type { World } from '../../shared/world';

/** the island above the clouds: workshop, crane, windmill, pond; the tank stands in the middle on a round of stone */
export class Hangar {
  group = new THREE.Group(); dim = { value: 1 }; private b: Batch[] = []; private mats: THREE.Material[] = []; private sails!: Batch; private isle!: Batch; private shut!: THREE.Material; private opened!: THREE.Material; private mill = [0, 0, 0, 0]; private q = new THREE.Quaternion(); private r = new THREE.Quaternion(); private fx: FX | null = null; private scene: THREE.Scene | null = null;
  constructor(private pipe: Pipeline, private look: Look) { }
  async load() {
    const b: Bank = await loadBank('garage.low'), L = this.look, u = { ...G, uUnit: { value: b.unit }, uSnow: { value: 0 }, uNight: { value: 0 }, uTopC: { value: lin(L.dome[0]) }, uDim: this.dim }, fs = PROP_FS.replace('void main(){', 'uniform float uDim; void main(){').replace(/}\s*$/, 'o.rgb=mix(vec3(dot(o.rgb,vec3(.3,.5,.2))*.42+.05),o.rgb,uDim);}').replace('float c=uCut.y*', 'float c=step(.4,vWP.y)*uCut.y*'), m = raw(PROP_VS, fs, u, { defines: { SWAY: 1 } }), mo = raw(PROP_VS, fs, u, { defines: { SWAY: 1, SEE: 1 } }), sh = raw('precision highp float; in vec4 a0; uniform mat4 viewMatrix,projectionMatrix; uniform float uUnit; void main(){gl_Position=projectionMatrix*viewMatrix*vec4(a0.xyz*uUnit,1.);}', 'precision mediump float; out vec4 o; void main(){o=vec4(1.);}', { uUnit: { value: b.unit } }, { side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 3 }); this.mats.push(m, mo, sh); this.shut = m; this.opened = mo; const one = new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 1, 1, 1, 1]), put = (r: number[], mat: THREE.Material, layer: number) => { const q = new Batch(b, r, mat, 1, layer, 20); q.begin(); q.push(one, 0); q.end(); this.b.push(q); this.group.add(q.mesh); return q; }; this.isle = put(b.head.isle, m, L_MAIN); put(b.head.isle, sh, L_STATIC); this.sails = put(b.head.sails, m, L_MAIN); this.mill = b.head.mill;
  }
  /** leaves in the wind, birds and floating seeds */
  live(scene: THREE.Scene) { if (this.fx) return; this.scene = scene; this.fx = new FX(this.pipe); const L = this.look; this.fx.attach(scene, { height: () => .13, support: () => .13, water: -999 } as unknown as World, { snow: false, night: 0, wind: L.wind, air: L.air, birds: L.birds }, null); }
  /** make this place the one that light and shadows belong to */
  enter() { G.uAOT.value = white; G.uSee.value.set(0, 0, 0, 0); G.uCut.value.set(0, 0, 0, 0); G.uCutG.value.set(0, 0, 0, 0); Object.assign(this.pipe.area, { half: 27, lo: -2, hi: 14, x: 0, z: 0 }); this.pipe.focus.set(0, 1, 0, 8.5); this.pipe.renew(); }
  /** poles give way when they come between the camera and the tank, and so do trees when the camera stands far off (narrow windows) */
  open(D: number, yaw: number) { if (!this.isle) return; let k = Math.min(1, Math.max(0, (D - 12.7) / .8)); const sx = Math.sin(yaw), cz = Math.cos(yaw); for (const [x, z] of POLES) { const r = Math.hypot(x, z), a = Math.acos(Math.min(1, Math.max(-1, (x * sx + z * cz) / r))); if (r < D) k = Math.max(k, Math.min(1, (.60 - a) / .10)); } (G.uCut.value as THREE.Vector4).set(D - 8.4, k, 0, 0); this.isle.mesh.material = k > 0 ? this.opened : this.shut; }
  update(dt: number, cam: THREE.PerspectiveCamera, tank: { yaw: number; hx: number; hz: number } | null) { const a = this.sails.a, m = this.mill; this.q.setFromAxisAngle(UP, m[3]); this.r.setFromAxisAngle(Z, -G.uTime.value * .55); this.q.multiply(this.r); a[0] = m[0]; a[1] = m[1]; a[2] = m[2]; a[3] = 1; a[4] = this.q.x; a[5] = this.q.y; a[6] = this.q.z; a[7] = this.q.w; this.sails.ib.needsUpdate = true; if (this.fx) { this.fx.under(tank ? [{ x: 0, z: 0, y: .1, yaw: tank.yaw, hx: tank.hx, hz: tank.hz, k: .62 }] : []); this.fx.update(dt, cam); } }
  show(on: boolean) { this.group.visible = on; if (this.fx && this.scene) { if (on && !this.shown) this.pipe.fxScene.add(this.fxg()); if (!on && this.shown) this.pipe.fxScene.remove(this.fxg()); } this.shown = on; } private shown = true; private fxg() { return (this.fx as unknown as { group: THREE.Group }).group; }
  dispose() { if (this.fx && this.scene) { this.fx.detach(this.scene); this.fx.dispose(); } this.b.forEach(b => b.dispose()); this.mats.forEach(m => m.dispose()); }
}
/* flag poles and lamps near the tank, from tools/garage.py */ const POLES = [[-8.6, 5.6], [8.2, -6.4], [9.6, -7.6], [-8.2, -2.6], [-1.2, -9.4]]; const UP = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
