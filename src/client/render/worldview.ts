import * as THREE from 'three';
import { G } from './globals';
import { bin } from './assets';
import { loadMap, MapData } from '../../shared/mapdata';
import { Terrain } from './terrain';
import { Sky } from './sky';
import { Water } from './water';
import { LOOKS } from './looks';
import { Props, propBank } from './props';
import { Ground, groundMap, loadGround } from './lowfile';
import { Grass } from './grass';
import { FX } from './fx';
import type { Pipeline } from './pipeline';

/** everything that stands still on one battlefield */
export class WorldView {
  scene = new THREE.Scene(); md!: MapData; terrain!: Terrain; sky!: Sky; water: Water | null = null; ground!: Ground; props!: Props; grass: Grass | null = null; /* colour and kind of the ground, one metre each */ map!: Uint8Array; fx: FX;
  constructor(public pipe: Pipeline) { this.fx = new FX(pipe); /* nothing here has a place of its own except the clouds, which look after themselves */ this.scene.matrixAutoUpdate = this.scene.matrixWorldAutoUpdate = false; this.scene.userData.pass = (k: number) => { this.props?.pass(k); this.terrain?.pass(k); const m = k === 0; if (this.sky) this.sky.group.visible = m; if (this.water) this.water.mesh.visible = m; if (this.grass) this.grass.mesh.visible = m; this.fx.ground_.visible = m; }; }
  /** `gone` = nobody wants it any more: the rest is left out, and the light of the garage or of the next battlefield stays as it is */
  async load(id: string, step: (msg: string, k: number) => void = () => { }, gone = () => false) {
    step('Reading the terrain', .05); const [md, g] = await Promise.all([loadMap(id, bin), loadGround(id), propBank()]); this.md = md; this.ground = g; if (gone()) return; const L = LOOKS[id]; this.sky = new Sky(L); step('Building the ground', .5); this.terrain = new Terrain(g, this.sky.u.uD0.value); this.scene.add(this.sky.group, this.terrain.group); if (md.raw.water > -900) { this.water = new Water(md.raw, md.heights, L, this.sky); this.scene.add(this.water.mesh); }
    this.map = groundMap(g); const gk = md.raw.env.grass as string; if (this.pipe.q.grass > 0 && gk !== 'none') { this.grass = new Grass(md.world, this.map, gk, this.pipe.q.grass); this.scene.add(this.grass.mesh); } step('Placing cover', .8); this.props = new Props(md, L, this.pipe); await this.props.load(); if (gone()) return; this.scene.add(this.props.group); this.fx.attach(this.scene, md.world, { snow: !!L.snow, night: L.night, wind: L.wind, air: L.air, birds: L.birds }, this.map); /* small places get finer shadows from the same picture */ let lo = 1e9, hi = -1e9; const R = md.raw.small ? md.raw.half + 26 : 372, N = md.raw.hN, H = md.heights; for (let j = 0; j < N; j += 4) for (let i = 0; i < N; i += 4) { const x = Math.abs(i / (N - 1) - .5) * md.raw.size, z = Math.abs(j / (N - 1) - .5) * md.raw.size; if (x > R || z > R) continue; const h = H[j * N + i]; lo = Math.min(lo, h); hi = Math.max(hi, h); } Object.assign(this.pipe.area, { half: R, lo: Math.max(lo, md.raw.water > -900 ? md.raw.water - 1 : -1e9), hi: Math.min(hi, 60) + 12, x: 0, z: 0 }); this.pipe.renew(); step('Ready', 1);
  }
  update(cam: THREE.PerspectiveCamera, dt: number) { cam.updateMatrixWorld(); this.sky.update(); this.props.update(cam, dt); this.grass?.update(cam.position); this.fx.update(dt, cam); }
  dispose() { this.fx.detach(this.scene); this.fx.dispose(); this.grass?.dispose(); this.props?.dispose(); this.water?.dispose(); this.terrain?.dispose(); this.sky?.dispose(); this.scene.clear(); }
}
void G;
