// src/server/cloudflare.ts
import { DurableObject } from "cloudflare:workers";

// src/shared/data/colliders.json
var colliders_default = { jersey: { mat: 2, kill: 6.5, hp: 260, see: 0, boom: 0, col: [[0, 0.5, 0, 1.45, 0.52, 0.34, 0]] }, hedgehog: { mat: 3, kill: 0, hp: 0, see: 0, boom: 0, col: [[0, 0.7, 0, 0.75, 0.75, 0.75, 0]] }, sandbags: { mat: 9, kill: 5, hp: 220, see: 0, boom: 0, col: [[0, 0.42, 0, 2.15, 0.45, 0.42, 0]] }, barrel: { mat: 3, kill: 2.5, hp: 30, see: 0, boom: 1, col: [[0, 0.45, 0, 0.28, 0.45, 0.28, 0]] }, crate: { mat: 4, kill: 2, hp: 40, see: 0, boom: 0, col: [[0, 0.55, 0, 0.57, 0.55, 0.57, 0]] }, pole: { mat: 4, kill: 2.6, hp: 160, see: 0, boom: 0, col: [[0, 3, 0, 0.16, 3.4, 0.16, 0]] }, lamp: { mat: 3, kill: 3, hp: 160, see: 0, boom: 0, col: [[0, 3, 0, 0.16, 3.2, 0.16, 0]] }, car: { mat: 3, kill: 4, hp: 200, see: 0, boom: 0, col: [[0, 0.65, 0, 0.92, 0.65, 2.1, 0]] }, car2: { mat: 3, kill: 4, hp: 200, see: 0, boom: 0, col: [[0, 0.65, 0, 0.92, 0.65, 2.1, 0]] }, truck: { mat: 3, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 1.5, 0, 1.2, 1.5, 4, 0]] }, rubble: { mat: 2, kill: 0, hp: 0, see: 0, boom: 0, col: [] }, rubble_m: { mat: 2, kill: 0, hp: 0, see: 0, boom: 0, col: [] }, rock0: { mat: 1, kill: 0, hp: 0, see: 0, boom: 0, col: [[0, 0.595, 0, 2.028, 1.02, 1.638, 0]] }, rock1: { mat: 1, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 1.05, 0, 3.276, 1.8, 2.652, 0]] }, rock2: { mat: 1, kill: 0, hp: 0, see: 0, boom: 0, col: [[0, 0.28, 0, 1.014, 0.48, 0.858, 0]] }, rock3: { mat: 1, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 1.82, 0, 5.07, 3.12, 3.9, 0]] }, house_a: { mat: 1, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 1.65, 0, 4, 2.2, 3, 0]] }, house_b: { mat: 1, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 3.1, 0, 4.5, 3.65, 3.75, 0], [-5.05, 1.4, 0.8, 0.56, 1.7, 3.6, 0]] }, house_c: { mat: 1, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 1.2, 3.6, 4.4, 1.25, 0.3, 0], [0, 1.2, -3.6, 4.4, 1.25, 0.3, 0], [4.4, 1.2, 0, 0.3, 1.25, 3.6, 0], [-4.4, 1.2, 0, 0.3, 1.25, 3.6, 0]] }, wall_m: { mat: 1, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 1, 0, 3, 1.2, 0.24, 0]] }, wall_mb: { mat: 1, kill: 7, hp: 420, see: 0, boom: 0, col: [[0, 0.7, 0, 3, 0.75, 0.3, 0]] }, fort_tower: { mat: 1, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 3.8, 0, 3.05, 4.2, 3.05, 0], [0, 3.8, 0, 3.05, 4.2, 3.05, 0.785]] }, fort_wall: { mat: 1, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 2.3, 0, 6, 3.4, 1, 0]] }, fort_gate: { mat: 1, kill: 0, hp: 0, see: 1, boom: 0, col: [[-3.95, 3.5, 0, 1.25, 4.4, 1.9, 0], [3.95, 3.5, 0, 1.25, 4.4, 1.9, 0], [0, 6.4, 0, 2.7, 0.8, 1.5, 0]] }, tank_big: { mat: 3, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 4, 0, 5.55, 4.4, 2.3, 0], [0, 4, 0, 2.3, 4.4, 5.55, 0], [0, 4, 0, 5.55, 4.4, 2.3, 0.785], [0, 4, 0, 2.3, 4.4, 5.55, 0.785]] }, tank_small: { mat: 3, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 1.8, 0, 1.4, 1.9, 3.6, 0]] }, piperack: { mat: 3, kill: 0, hp: 0, see: 1, boom: 0, col: [[-1.6, 2, -5, 0.25, 2.6, 0.25, 0], [1.6, 2, -5, 0.25, 2.6, 0.25, 0], [-1.6, 2, 0, 0.25, 2.6, 0.25, 0], [1.6, 2, 0, 0.25, 2.6, 0.25, 0], [-1.6, 2, 5, 0.25, 2.6, 0.25, 0], [1.6, 2, 5, 0.25, 2.6, 0.25, 0]] }, column: { mat: 3, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 8, 0, 1.2, 9, 1.2, 0]] }, pumpjack: { mat: 3, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 1.6, 0, 1.1, 1.8, 3.4, 0]] }, watertower: { mat: 3, kill: 0, hp: 0, see: 1, boom: 0, col: [[1.556, 2.5, 1.556, 0.18, 3, 0.18, 0], [1.556, 2.5, -1.556, 0.18, 3, 0.18, 0], [-1.556, 2.5, -1.556, 0.18, 3, 0.18, 0], [-1.556, 2.5, 1.556, 0.18, 3, 0.18, 0]] }, radar: { mat: 2, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 2, 0, 7, 2.9, 6, 0], [0, 8, 0, 3.8, 5, 3.8, 0]] }, bunker: { mat: 2, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 1, 0, 4.7, 1.75, 3.8, 0]] }, hangar: { mat: 3, kill: 0, hp: 0, see: 1, boom: 0, col: [[5.2, 1.6, 0, 0.55, 2.2, 9, 0], [-5.2, 1.6, 0, 0.55, 2.2, 9, 0], [0, 2.4, -9, 5.2, 2.8, 0.3, 0], [0, 5, 0, 3.6, 0.35, 9, 0], [4.2, 3.7, 0, 0.9, 0.5, 9, 0], [-4.2, 3.7, 0, 0.9, 0.5, 9, 0]] }, cabin: { mat: 4, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 2, 0, 3.7, 2.6, 2.95, 0]] }, mast: { mat: 3, kill: 0, hp: 0, see: 0, boom: 0, col: [[0, 3, 0, 0.9, 3.2, 0.9, 0]] }, fence_w: { mat: 4, kill: 1.5, hp: 40, see: 0, boom: 0, col: [[0, 0.6, 0, 2, 0.6, 0.1, 0]] }, farm_a: { mat: 1, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 3.2, 0, 5.6, 3.7, 3.85, 0]] }, farm_b: { mat: 1, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 3.3, 0, 4.6, 3.8, 3.6, 0]] }, town_a: { mat: 1, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 4.6, 0, 5.1, 5.1, 4.6, 0]] }, ruin_b: { mat: 1, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 1.8, 4, 5, 2, 0.3, 0], [0, 1.8, -4, 5, 2, 0.3, 0], [5, 1.8, 0, 0.3, 2, 4, 0], [-5, 1.8, 0, 0.3, 2, 4, 0]] }, barn: { mat: 4, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 2.7, 0, 7, 3.1, 4.5, 0]] }, clocktower: { mat: 1, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 7, 0, 2.7, 8, 2.7, 0]] }, wall_s: { mat: 1, kill: 0, hp: 0, see: 0, boom: 0, col: [[0, 0.6, 0, 3, 0.65, 0.33, 0]] }, wall_sb: { mat: 1, kill: 6, hp: 380, see: 0, boom: 0, col: [[0, 0.45, 0, 3, 0.5, 0.35, 0]] }, haybale: { mat: 9, kill: 3.5, hp: 90, see: 0, boom: 0, col: [[0, 0.72, 0, 0.62, 0.72, 0.72, 0]] }, bridge: { mat: 3, kill: 0, hp: 0, see: 1, boom: 0, col: [[-4.25, 1.7, 0, 0.22, 2.1, 16, 0], [4.25, 1.7, 0, 0.22, 2.1, 16, 0]] }, hedge: { mat: 6, kill: 3, hp: 200, see: 1, boom: 0, col: [[0, 0.8, 0, 2.9, 0.85, 0.45, 0]] }, container: { mat: 3, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 1.3, 0, 1.24, 1.3, 3.05, 0]] }, container2: { mat: 3, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 2.6, 0, 1.25, 2.6, 3.06, 0]] }, warehouse: { mat: 3, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 4, 0, 15.1, 5, 8.6, 0]] }, crane: { mat: 3, kill: 0, hp: 0, see: 1, boom: 0, col: [[-7, 6, -6.5, 0.7, 7, 1.7, 0], [-7, 6, 6.5, 0.7, 7, 1.7, 0], [7, 6, -6.5, 0.7, 7, 1.7, 0], [7, 6, 6.5, 0.7, 7, 1.7, 0]] }, silo: { mat: 2, kill: 0, hp: 0, see: 1, boom: 0, col: [[-4.4, 7, 0, 1.95, 7.5, 1.95, 0], [0, 7, 0, 1.95, 7.5, 1.95, 0], [4.4, 7, 0, 1.95, 7.5, 1.95, 0]] }, wagon: { mat: 3, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 2.1, 0, 1.45, 2, 5.8, 0]] }, ship: { mat: 3, kill: 0, hp: 0, see: 1, boom: 0, col: [] }, bollard: { mat: 3, kill: 0, hp: 0, see: 0, boom: 0, col: [[0, 0.35, 0, 0.25, 0.35, 0.25, 0]] }, pallets: { mat: 4, kill: 2, hp: 50, see: 0, boom: 0, col: [[0, 0.4, 0, 0.6, 0.42, 0.6, 0]] }, spruce_a: { mat: 4, kill: 4.4, hp: 150, see: 0, boom: 0, col: [[0, 2.75, 0, 0.26, 3.125, 0.26, 0]] }, spruce_b: { mat: 4, kill: 3.6, hp: 110, see: 0, boom: 0, col: [[0, 1.98, 0, 0.2, 2.25, 0.2, 0]] }, spruce_as: { mat: 4, kill: 4.4, hp: 150, see: 0, boom: 0, col: [[0, 2.75, 0, 0.26, 3.125, 0.26, 0]] }, spruce_bs: { mat: 4, kill: 3.6, hp: 110, see: 0, boom: 0, col: [[0, 1.98, 0, 0.2, 2.25, 0.2, 0]] }, oak_a: { mat: 4, kill: 6.5, hp: 260, see: 0, boom: 0, col: [[0, 2.64, 0, 0.36, 3, 0.36, 0]] }, oak_b: { mat: 4, kill: 4.5, hp: 180, see: 0, boom: 0, col: [[0, 1.98, 0, 0.28, 2.25, 0.28, 0]] }, birch_a: { mat: 4, kill: 4, hp: 120, see: 0, boom: 0, col: [[0, 2.53, 0, 0.2, 2.875, 0.2, 0]] }, birch_b: { mat: 4, kill: 3.2, hp: 100, see: 0, boom: 0, col: [[0, 1.892, 0, 0.17, 2.15, 0.17, 0]] }, palm_a: { mat: 4, kill: 4.5, hp: 130, see: 0, boom: 0, col: [[0, 1.65, 0, 0.22, 1.875, 0.22, 0]] }, palm_b: { mat: 4, kill: 3.8, hp: 110, see: 0, boom: 0, col: [[0, 1.232, 0, 0.2, 1.4, 0.2, 0]] }, bush_g: { mat: 6, kill: 0, hp: 0, see: 0, boom: 0, col: [] }, bush_d: { mat: 6, kill: 0, hp: 0, see: 0, boom: 0, col: [] }, reeds: { mat: 6, kill: 0, hp: 0, see: 0, boom: 0, col: [] }, twigs: { mat: 6, kill: 0, hp: 0, see: 0, boom: 0, col: [] }, deadtree: { mat: 4, kill: 4, hp: 120, see: 0, boom: 0, col: [[0, 1.5, 0, 0.28, 1.8, 0.28, 0]] }, rails: { mat: 3, kill: 0, hp: 0, see: 0, boom: 0, col: [] }, gate: { mat: 3, kill: 0, hp: 0, see: 1, boom: 0, col: [[-6.2, 3, 0, 0.6, 4, 0.6, 0], [6.2, 3, 0, 0.6, 4, 0.6, 0]] }, kerb: { mat: 2, kill: 0, hp: 0, see: 0, boom: 0, col: [[0, 0.2, 0, 3, 0.68, 0.27, 0]] }, bk_wall12: { mat: 1, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 1.6, 0, 6, 2, 0.6, 0]] }, bk_wall6: { mat: 1, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 1.6, 0, 3, 2, 0.6, 0]] }, bk_wall3: { mat: 1, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 1.6, 0, 1.5, 2, 0.6, 0]] }, bk_low6: { mat: 1, kill: 0, hp: 0, see: 0, boom: 0, col: [[0, 0.45, 0, 3, 0.85, 0.45, 0]] }, bk_low3: { mat: 1, kill: 0, hp: 0, see: 0, boom: 0, col: [[0, 0.45, 0, 1.5, 0.85, 0.45, 0]] }, bk_thin: { mat: 1, kill: 3.2, hp: 260, see: 1, boom: 0, col: [[0, 1.1, 0, 3, 1.4, 0.26, 0]] }, bk_pillar: { mat: 1, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 2, 0, 0.85, 2.4, 0.85, 0]] }, bk_well: { mat: 1, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 3, 0, 2.1, 3.6, 1.5, 0], [0, 3, 0, 1.5, 3.6, 2.1, 0]] }, bk_house: { mat: 1, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 3.2, 0, 5.5, 3.8, 4, 0]] }, bk_plinth: { mat: 1, kill: 0, hp: 0, see: 0, boom: 0, col: [[0, 0.45, 0, 4, 0.9, 2.5, 0]] }, bk_arch: { mat: 1, kill: 0, hp: 0, see: 1, boom: 0, col: [[-5, 2.4, 0, 1.2, 2.9, 1, 0], [5, 2.4, 0, 1.2, 2.9, 1, 0], [0, 5.9, 0, 6.2, 0.8, 0.9, 0]] }, bk_rampart: { mat: 1, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 2.2, 0, 6, 2.8, 1, 0]] }, bk_drum: { mat: 1, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 1.5, 0, 2.6, 1.9, 1.9, 0], [0, 1.5, 0, 1.9, 1.9, 2.6, 0]] }, bk_heap: { mat: 1, kill: 0, hp: 0, see: 0, boom: 0, col: [[0, 0.4, 0, 2.3, 0.95, 1.6, 0]] }, dig_tent: { mat: 6, kill: 1.4, hp: 40, see: 1, boom: 0, col: [[0, 1.4, 0, 2.6, 1.4, 1.9, 0]] }, dig_frame: { mat: 4, kill: 1.6, hp: 50, see: 0, boom: 0, col: [[0, 1.6, 0, 2, 1.7, 0.5, 0]] }, sb_ring: { mat: 3, kill: 0, hp: 0, see: 1, boom: 0, col: [[-7.3, 4, 0, 1.1, 4.8, 9, 0], [7.3, 4, 0, 1.1, 4.8, 9, 0]] }, sb_bow: { mat: 3, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 5, -5.5, 7.6, 6, 6.5, 0], [0, 5, 4, 5.6, 6, 4.5, 0], [0, 5.5, 10.5, 2.8, 6.5, 3.5, 0]] }, sb_stern: { mat: 3, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 8, 0, 7.6, 12, 6, 0], [0, 5.5, 7.6, 6, 5, 2.4, 0]] }, sb_side12: { mat: 3, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 2.3, 0, 6, 2.8, 0.55, 0]] }, sb_side6: { mat: 3, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 2.3, 0, 3, 2.8, 0.55, 0]] }, sb_cabin: { mat: 3, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 2, 0, 4.5, 2.6, 3.4, 0]] }, sb_plates: { mat: 3, kill: 0, hp: 0, see: 0, boom: 0, col: [[0, 0.45, 0, 3, 0.85, 1.4, 0]] }, sb_screw: { mat: 3, kill: 0, hp: 0, see: 0, boom: 0, col: [[0, 0.5, 0, 2.2, 0.85, 2.2, 0], [0, 0.5, 0, 2.2, 0.85, 2.2, 0.785]] }, sb_boiler: { mat: 3, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 1.7, 0, 1.9, 2.1, 4, 0]] }, sb_tin: { mat: 3, kill: 2.2, hp: 120, see: 1, boom: 0, col: [[0, 1.2, 0, 3, 1.45, 0.14, 0]] }, sb_boat: { mat: 3, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 1.8, 0, 2.3, 2.2, 6, 0]] }, sb_ribs: { mat: 3, kill: 0, hp: 0, see: 0, boom: 0, col: [[-5.2, 2, 0, 0.5, 2.5, 5, 0], [5.2, 2, 0, 0.5, 2.5, 5, 0]] }, sb_anchor: { mat: 3, kill: 0, hp: 0, see: 0, boom: 0, col: [[0, 0.4, 0, 1.5, 0.8, 1.1, 0]] }, qr_big: { mat: 1, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 2.2, 0, 3.4, 2.7, 2.6, 0]] }, qr_mid: { mat: 1, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 1.5, 0, 2.8, 2, 1.9, 0]] }, qr_low: { mat: 1, kill: 0, hp: 0, see: 0, boom: 0, col: [[0, 0.45, 0, 3, 0.85, 1.3, 0]] }, qr_stack: { mat: 1, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 3.1, 0, 3.4, 3.6, 2.6, 0]] }, qr_wall: { mat: 1, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 1.6, 0, 6, 2.1, 1, 0]] }, qr_slabs: { mat: 1, kill: 3.2, hp: 260, see: 1, boom: 0, col: [[0, 1.15, 0, 3, 1.4, 0.5, 0]] }, qr_digger: { mat: 3, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 1.5, 0, 1.7, 1.9, 3, 0]] }, qr_dumper: { mat: 3, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 1.8, 0, 2, 2.1, 4, 0]] }, qr_hut: { mat: 3, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 1.4, 0, 2.6, 1.7, 1.8, 0]] }, qr_pile: { mat: 1, kill: 0, hp: 0, see: 0, boom: 0, col: [[0, 0.4, 0, 2.4, 0.95, 2, 0]] }, qr_kerb: { mat: 1, kill: 0, hp: 0, see: 0, boom: 0, col: [[0, 0.35, 0, 3, 0.75, 0.45, 0]] }, bk_post: { mat: 1, kill: 0, hp: 0, see: 1, boom: 0, col: [] }, bk_flag: { mat: 4, kill: 0, hp: 0, see: 0, boom: 0, col: [[0, 0.5, 0, 0.5, 0.6, 0.5, 0]] }, bk_stupa: { mat: 1, kill: 0, hp: 0, see: 1, boom: 0, col: [] }, bk_shrine: { mat: 1, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 0.4, 0, 2.8, 0.95, 2.1, 0], [0, 1.9, 0, 1.7, 1.2, 1.2, 0]] }, bk_jars: { mat: 1, kill: 1, hp: 10, see: 0, boom: 0, col: [[0, 0.6, 0, 1.2, 0.8, 1, 0]] }, bk_stall: { mat: 4, kill: 1.4, hp: 40, see: 1, boom: 0, col: [[0, 1.2, 0, 2.2, 1.5, 1.3, 0]] }, bk_pier: { mat: 1, kill: 0, hp: 0, see: 1, boom: 0, col: [] }, bk_tower: { mat: 1, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 4.5, 0, 2, 5, 2, 0]] }, bk_high12: { mat: 1, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 2.6, 0, 6, 3.1, 0.6, 0]] }, bk_high6: { mat: 1, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 2.6, 0, 3, 3.1, 0.6, 0]] }, bk_high3: { mat: 1, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 2.6, 0, 1.5, 3.1, 0.6, 0]] }, sb_ring2: { mat: 3, kill: 0, hp: 0, see: 1, boom: 0, col: [[-7.3, 4, 0, 1.1, 4.8, 9, 0], [7.3, 4, 0, 1.1, 4.8, 9, 0]] }, sb_dhow: { mat: 4, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 1.4, 0.3, 1.9, 2, 4.8, 0], [0, 2.8, -2.7, 1.2, 1, 1.3, 0]] }, sb_crane: { mat: 3, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 1.8, 0, 2.2, 2.2, 3.4, 0], [0, 3, -2, 1.8, 1.2, 2.2, 0]] }, sb_buoy: { mat: 3, kill: 0, hp: 0, see: 1, boom: 0, col: [] }, sb_hut: { mat: 4, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 1.5, 0, 3.2, 2, 2.2, 0]] }, qr_wall6: { mat: 1, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 1.6, 0, 3, 2, 1, 0]] }, qr_derrick: { mat: 3, kill: 0, hp: 0, see: 1, boom: 0, col: [] }, qr_drums: { mat: 3, kill: 1.2, hp: 10, see: 0, boom: 0, col: [[0.1, 0.4, 0.25, 0.75, 0.55, 0.65, 0]] }, mb_wall12: { mat: 2, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 1.6, 0, 6, 2, 0.6, 0]] }, mb_high12: { mat: 2, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 2.6, 0, 6, 3.2, 0.6, 0]] }, ar_wall12: { mat: 2, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 2, 0, 6, 2.6, 0.65, 0]] }, mb_wall6: { mat: 2, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 1.6, 0, 3, 2, 0.6, 0]] }, mb_high6: { mat: 2, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 2.6, 0, 3, 3.2, 0.6, 0]] }, ar_wall6: { mat: 2, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 2, 0, 3, 2.6, 0.65, 0]] }, mb_wall3: { mat: 2, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 1.6, 0, 1.5, 2, 0.6, 0]] }, mb_high3: { mat: 2, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 2.6, 0, 1.5, 3.2, 0.6, 0]] }, ar_wall3: { mat: 2, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 2, 0, 1.5, 2.6, 0.65, 0]] }, mb_low6: { mat: 2, kill: 0, hp: 0, see: 0, boom: 0, col: [[0, 0.4, 0, 3, 0.8, 0.5, 0]] }, mb_low3: { mat: 2, kill: 0, hp: 0, see: 0, boom: 0, col: [[0, 0.4, 0, 1.5, 0.8, 0.5, 0]] }, mb_post: { mat: 2, kill: 0, hp: 0, see: 1, boom: 0, col: [] }, mb_pier: { mat: 2, kill: 0, hp: 0, see: 1, boom: 0, col: [] }, mb_pillar: { mat: 2, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 2, 0, 0.95, 2.8, 0.95, 0]] }, mb_glass: { mat: 5, kill: 3, hp: 120, see: 0, boom: 0, col: [[0, 1.3, 0, 3, 1.45, 0.2, 0]] }, mb_dome: { mat: 2, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 2.5, 0, 4.6, 3, 2, 0], [0, 2.5, 0, 2, 3, 4.6, 0], [0, 2.5, 0, 3.5, 3, 3.5, 0], [0, 0.9, 4.8, 1.3, 1.8, 1, 0]] }, mb_tube: { mat: 2, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 1.5, 0, 4.5, 1.9, 1.65, 0]] }, mb_tanks: { mat: 3, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 1.7, 0, 3.1, 2.3, 1.45, 0]] }, mb_box: { mat: 3, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 1.1, 0, 3, 1.4, 1.35, 0]] }, mb_box2: { mat: 3, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 2.4, 0, 3, 2.75, 1.35, 0]] }, mb_crates: { mat: 3, kill: 1.2, hp: 20, see: 0, boom: 0, col: [[0, 0.5, 0.2, 1.4, 0.7, 0.9, 0]] }, mb_solar: { mat: 3, kill: 1.6, hp: 40, see: 0, boom: 0, col: [[0, 1.2, 0, 2.5, 1.2, 0.5, 0]] }, mb_plants: { mat: 2, kill: 0, hp: 0, see: 0, boom: 0, col: [[0, 0.4, 0, 3, 0.8, 0.8, 0]] }, mb_rock_a: { mat: 1, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 1.3, 0, 2.2, 2, 1.8, 0]] }, mb_rock_b: { mat: 1, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 0.8, 0, 1.8, 1.4, 1.4, 0]] }, mb_rock_c: { mat: 1, kill: 0, hp: 0, see: 0, boom: 0, col: [[0, 0.4, 0, 2, 0.85, 1.45, 0]] }, mb_tower: { mat: 2, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 4.5, 0, 1.9, 5, 1.9, 0]] }, mb_gate: { mat: 2, kill: 0, hp: 0, see: 1, boom: 0, col: [[-5, 2.5, 0, 1.2, 3, 1, 0], [5, 2.5, 0, 1.2, 3, 1, 0], [0, 5.9, 0, 6.2, 0.8, 1, 0]] }, mb_core: { mat: 3, kill: 0, hp: 0, see: 1, boom: 0, col: [[0, 4, 0, 2.4, 4.6, 1, 0], [0, 4, 0, 1, 4.6, 2.4, 0], [0, 4, 0, 1.8, 4.6, 1.8, 0]] }, mb_rover: { mat: 3, kill: 2.4, hp: 160, see: 1, boom: 0, col: [[0, 1.1, 0, 1.3, 1.3, 2.1, 0]] }, mb_rocket: { mat: 3, kill: 0, hp: 0, see: 1, boom: 0, col: [] }, mb_dish: { mat: 2, kill: 0, hp: 0, see: 1, boom: 0, col: [] }, mb_lamp: { mat: 3, kill: 1, hp: 20, see: 0, boom: 0, col: [[0, 1.5, 0, 0.16, 1.8, 0.16, 0]] }, mb_beacon: { mat: 3, kill: 0, hp: 0, see: 0, boom: 0, col: [[0, 0.3, 0, 0.6, 0.7, 0.6, 0]] }, mb_jump: { mat: 3, kill: 0, hp: 0, see: 1, boom: 0, col: [] }, ar_goal: { mat: 3, kill: 0, hp: 0, see: 0, boom: 0, col: [[-11.6, 4.4, 0, 0.6, 5, 0.7, 0], [11.6, 4.4, 0, 0.6, 5, 0.7, 0], [0, 4, -8.6, 12.6, 4.6, 0.5, 0], [-11.6, 4, -4.4, 0.5, 4.6, 4.2, 0], [11.6, 4, -4.4, 0.5, 4.6, 4.2, 0], [0, 9.6, -4, 12.2, 0.55, 4.6, 0]] }, ar_stand: { mat: 3, kill: 0, hp: 0, see: 1, boom: 0, col: [] }, ar_light: { mat: 3, kill: 0, hp: 0, see: 1, boom: 0, col: [] }, ar_ring: { mat: 3, kill: 0, hp: 0, see: 1, boom: 0, col: [] } };

// src/shared/math.ts
var TAU = Math.PI * 2;
var DEG = Math.PI / 180;
var clamp = (x, a, b) => x < a ? a : x > b ? b : x;
var lerp = (a, b, t) => a + (b - a) * t;
var sat = (x) => x < 0 ? 0 : x > 1 ? 1 : x;
var wrap = (a) => {
  a = (a + Math.PI) % TAU;
  if (a < 0) a += TAU;
  return a - Math.PI;
};
var angLerp = (a, b, t) => a + wrap(b - a) * t;
var approach = (a, b, d) => a < b ? Math.min(a + d, b) : Math.max(a - d, b);
var hyp2 = (x, z) => Math.sqrt(x * x + z * z);
var Rng = class {
  s;
  constructor(seed) {
    this.s = seed >>> 0 || 1;
  }
  next() {
    let t = this.s += 1831565813;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  }
  range(a, b) {
    return a + (b - a) * this.next();
  }
  int(n) {
    return Math.floor(this.next() * n);
  }
  pick(a) {
    return a[Math.floor(this.next() * a.length)];
  }
  gauss() {
    const u = Math.max(1e-9, this.next()), v = this.next();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v);
  }
  shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = this.int(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
};
function eulerMat(yaw, pitch, roll, m = new Array(9)) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll);
  m[0] = cy * cr - sy * sp * sr;
  m[1] = -cy * sr - sy * sp * cr;
  m[2] = sy * cp;
  m[3] = cp * sr;
  m[4] = cp * cr;
  m[5] = sp;
  m[6] = -sy * cr - cy * sp * sr;
  m[7] = sy * sr - cy * sp * cr;
  m[8] = cy * cp;
  return m;
}
var mv = (m, x, y, z, o) => {
  o[0] = m[0] * x + m[1] * y + m[2] * z;
  o[1] = m[3] * x + m[4] * y + m[5] * z;
  o[2] = m[6] * x + m[7] * y + m[8] * z;
  return o;
};
var mtv = (m, x, y, z, o) => {
  o[0] = m[0] * x + m[3] * y + m[6] * z;
  o[1] = m[1] * x + m[4] * y + m[7] * z;
  o[2] = m[2] * x + m[5] * y + m[8] * z;
  return o;
};

// src/shared/world.ts
var CELL = 16;
var World = class {
  constructor(info, heights) {
    this.info = info;
    this.N = info.hN;
    this.size = info.size;
    this.h = heights;
    this.inv = (this.N - 1) / this.size;
    this.half = info.half;
    this.water = info.water;
    this.ice = info.ice ?? -999;
    this.grip = info.grip;
    this.surf = info.surf;
    this.g = info.g ?? 1;
    this.jumps = info.jumps ?? [];
    for (const b of info.boxes) this.boxes.push({ x: b[0], y: b[1], z: b[2], hx: b[3], hy: b[4], hz: b[5], c: Math.cos(b[6]), s: Math.sin(b[6]), mat: b[7], prop: b[8], kill: b[9], hp: b[10], see: !!(b[11] & 1) });
    for (const d of info.decks) this.decks.push({ x: d[0], z: d[1], hx: d[2], hz: d[3], c: Math.cos(d[4]), s: Math.sin(d[4]), y0: d[5], y1: d[6] });
    this.alive = new Uint8Array(this.boxes.length).fill(1);
    this.hp = Float32Array.from(this.boxes.map((b) => b.hp));
    this.stamp = new Uint32Array(this.boxes.length);
    const n = this.gN = Math.ceil(this.size / CELL);
    const tmp = Array.from({ length: n * n }, () => []);
    this.boxes.forEach((b, i) => {
      const ex = Math.abs(b.hx * b.c) + Math.abs(b.hz * b.s), ez = Math.abs(b.hx * b.s) + Math.abs(b.hz * b.c);
      const x0 = this.gi(b.x - ex), x1 = this.gi(b.x + ex), z0 = this.gi(b.z - ez), z1 = this.gi(b.z + ez);
      for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) tmp[z * n + x].push(i);
    });
    this.grid = tmp.map((a) => Int32Array.from(a));
  }
  info;
  N;
  size;
  h;
  inv;
  half;
  boxes = [];
  decks = [];
  alive;
  hp;
  grid;
  gN;
  stamp;
  tick = 0;
  water;
  ice;
  grip;
  surf;
  g;
  jumps;
  reset() {
    this.alive.fill(1);
    this.boxes.forEach((b, i) => this.hp[i] = b.hp);
  }
  gi(v) {
    return clamp(Math.floor((v + this.size / 2) / CELL), 0, this.gN - 1);
  }
  /** terrain height (bilinear) */
  height(x, z) {
    const u = clamp((x + this.size / 2) * this.inv, 0, this.N - 1.001), v = clamp((z + this.size / 2) * this.inv, 0, this.N - 1.001), i = u | 0, j = v | 0, fx = u - i, fz = v - j, k = j * this.N + i, h = this.h;
    return (h[k] * (1 - fx) + h[k + 1] * fx) * (1 - fz) + (h[k + this.N] * (1 - fx) + h[k + this.N + 1] * fx) * fz;
  }
  /** traction multiplier: frozen lakes are slippery */
  gripAt(x, z) {
    return this.ice > -900 && this.height(x, z) < this.ice ? this.grip * 0.42 : this.grip;
  }
  /** what a wheel at (x,z) rests on when the vehicle is near height y (terrain or bridge deck) */
  support(x, z, y) {
    let g = this.height(x, z);
    for (const d of this.decks) {
      const dx = x - d.x, dz = z - d.z, lx = dx * d.c - dz * d.s, lz = dx * d.s + dz * d.c;
      if (Math.abs(lx) <= d.hx && Math.abs(lz) <= d.hz) {
        const t = (lz + d.hz) / (2 * d.hz), h = d.y0 + (d.y1 - d.y0) * t;
        if (h > g && y > h - 1.7) g = h;
      }
    }
    return g;
  }
  normal(x, z, o) {
    const e = 1, a = this.height(x - e, z), b = this.height(x + e, z), c = this.height(x, z - e), d = this.height(x, z + e);
    const nx = (a - b) / (2 * e), nz = (c - d) / (2 * e), l = 1 / Math.sqrt(nx * nx + 1 + nz * nz);
    o[0] = nx * l;
    o[1] = l;
    o[2] = nz * l;
    return o;
  }
  slope(x, z) {
    const n = this.normal(x, z, [0, 0, 0]);
    return Math.acos(clamp(n[1], -1, 1));
  }
  /** boxes overlapping a circle; calls fn once per live box */
  near(x, z, r, fn) {
    const n = this.gN, x0 = this.gi(x - r), x1 = this.gi(x + r), z0 = this.gi(z - r), z1 = this.gi(z + r), t = ++this.tick;
    for (let j = z0; j <= z1; j++) for (let i = x0; i <= x1; i++) {
      const g = this.grid[j * n + i];
      for (let k = 0; k < g.length; k++) {
        const id = g[k];
        if (this.stamp[id] === t || !this.alive[id]) continue;
        this.stamp[id] = t;
        fn(this.boxes[id], id);
      }
    }
  }
  hit = { t: 1, nx: 0, ny: 1, nz: 0, box: -1, mat: 0 /* Dirt */, terrain: false };
  /** segment vs terrain, decks and boxes. Returns true and fills this.hit. seeOnly skips things that do not block sight */
  segment(ax2, ay, az, bx, by, bz, seeOnly = false) {
    const dx = bx - ax2, dy = by - ay, dz = bz - az, L = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6;
    let best = 1.0001;
    const H = this.hit;
    H.box = -1;
    H.terrain = false;
    const top = Math.max(ay, by);
    if (Math.min(ay, by) < this.info.hMax + 0.5) {
      const flat = Math.sqrt(dx * dx + dz * dz), st = Math.max(1, Math.ceil(flat / 1.6));
      let pt = 0, pd = ay - this.height(ax2, az);
      if (pd < 0) {
        best = 0;
        H.terrain = true;
      } else for (let i = 1; i <= st; i++) {
        const t = i / st, d = ay + dy * t - this.height(ax2 + dx * t, az + dz * t);
        if (d < 0) {
          let a = pt, b = t;
          for (let k = 0; k < 7; k++) {
            const m = (a + b) / 2;
            if (ay + dy * m - this.height(ax2 + dx * m, az + dz * m) < 0) b = m;
            else a = m;
          }
          best = b;
          H.terrain = true;
          break;
        }
        pt = t;
        pd = d;
      }
      if (H.terrain) {
        const n2 = this.normal(ax2 + dx * best, az + dz * best, [0, 0, 0]);
        H.nx = n2[0];
        H.ny = n2[1];
        H.nz = n2[2];
        H.mat = this.surf;
      }
    }
    for (const d of this.decks) {
      const hA = this.deckAt(d, ax2, az), hB = this.deckAt(d, bx, bz);
      const fa = ay - hA, fb = by - hB;
      if (fa * fb < 0) {
        const t = fa / (fa - fb), px = ax2 + dx * t, pz = az + dz * t, lx = (px - d.x) * d.c - (pz - d.z) * d.s, lz = (px - d.x) * d.s + (pz - d.z) * d.c;
        if (Math.abs(lx) <= d.hx && Math.abs(lz) <= d.hz && t < best) {
          best = t;
          H.terrain = false;
          H.box = -1;
          H.nx = 0;
          H.ny = fa > 0 ? 1 : -1;
          H.nz = 0;
          H.mat = 2 /* Concrete */;
        }
      }
    }
    const n = this.gN, T2 = ++this.tick, cells = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dz)) / (CELL * 0.5)));
    let lc = -1;
    for (let q = 0; q <= cells; q++) {
      const t = q / cells;
      if (t > best + 0.5 / cells) break;
      const cx = this.gi(ax2 + dx * t), cz = this.gi(az + dz * t), c = cz * n + cx;
      if (c === lc) continue;
      lc = c;
      const g = this.grid[c];
      for (let k = 0; k < g.length; k++) {
        const id = g[k];
        if (this.stamp[id] === T2 || !this.alive[id]) continue;
        this.stamp[id] = T2;
        const b = this.boxes[id];
        if (seeOnly && !b.see) continue;
        if (b.y + b.hy < Math.min(ay, by) || b.y - b.hy > top) continue;
        const r = this.rayBox(b, ax2, ay, az, dx, dy, dz, best);
        if (r >= 0) {
          best = r;
          H.box = id;
          H.terrain = false;
          H.nx = this.bn[0];
          H.ny = this.bn[1];
          H.nz = this.bn[2];
          H.mat = b.mat;
        }
      }
    }
    H.t = best;
    return best <= 1;
  }
  /** where along the way the ground is hit, 0..1, or 2: for beams that go through everything built */
  soil(ax2, ay, az, bx, by, bz) {
    const dx = bx - ax2, dy = by - ay, dz = bz - az, n = Math.max(1, Math.ceil(Math.sqrt(dx * dx + dz * dz) / 1.6));
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      if (ay + dy * t < this.height(ax2 + dx * t, az + dz * t)) return t;
    }
    return 2;
  }
  /** where along the way the first solid box stands, 0..1, or 2 (ground and bridges do not count) */
  walls(ax2, ay, az, bx, by, bz) {
    const dx = bx - ax2, dy = by - ay, dz = bz - az, n = this.gN, T2 = ++this.tick, cells = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dz)) / (CELL * 0.5))), lo2 = Math.min(ay, by), top = Math.max(ay, by);
    let lc = -1, best = 1.0001;
    for (let q = 0; q <= cells; q++) {
      const t = q / cells, c = this.gi(az + dz * t) * n + this.gi(ax2 + dx * t);
      if (c === lc) continue;
      lc = c;
      const g = this.grid[c];
      for (let k = 0; k < g.length; k++) {
        const id = g[k];
        if (this.stamp[id] === T2 || !this.alive[id]) continue;
        this.stamp[id] = T2;
        const b = this.boxes[id];
        if (!b.see || b.y + b.hy < lo2 || b.y - b.hy > top) continue;
        const r = this.rayBox(b, ax2, ay, az, dx, dy, dz, best);
        if (r >= 0) best = r;
      }
    }
    return best <= 1 ? best : 2;
  }
  deckAt(d, x, z) {
    const lz = (x - d.x) * d.s + (z - d.z) * d.c;
    return d.y0 + (d.y1 - d.y0) * (lz + d.hz) / (2 * d.hz);
  }
  bn = [0, 0, 0];
  rayBox(b, ax2, ay, az, dx, dy, dz, max) {
    const px = ax2 - b.x, pz = az - b.z, ox = px * b.c - pz * b.s, oz = px * b.s + pz * b.c, oy = ay - b.y, rx = dx * b.c - dz * b.s, rz = dx * b.s + dz * b.c;
    let t0 = 0, t1 = max, ax_ = -1, sg = 0;
    const ax3 = (o, r, h, i) => {
      if (Math.abs(r) < 1e-9) return Math.abs(o) <= h;
      let a = (-h - o) / r, c = (h - o) / r, s = -1;
      if (a > c) {
        const q = a;
        a = c;
        c = q;
        s = 1;
      }
      if (a > t0) {
        t0 = a;
        ax_ = i;
        sg = s;
      }
      if (c < t1) t1 = c;
      return t0 <= t1;
    };
    if (!ax3(ox, rx, b.hx, 0) || !ax3(oy, dy, b.hy, 1) || !ax3(oz, rz, b.hz, 2)) return -1;
    if (ax_ < 0) return -1;
    if (ax_ === 1) {
      this.bn[0] = 0;
      this.bn[1] = sg;
      this.bn[2] = 0;
    } else if (ax_ === 0) {
      this.bn[0] = sg * b.c;
      this.bn[1] = 0;
      this.bn[2] = -sg * b.s;
    } else {
      this.bn[0] = sg * b.s;
      this.bn[1] = 0;
      this.bn[2] = sg * b.c;
    }
    return t0;
  }
  los(a, b) {
    return !this.segment(a[0], a[1], a[2], b[0], b[1], b[2], true);
  }
};

// src/shared/mapdata.ts
var SMALL = ["daro", "gadani", "quarry", "moon"];
var LARGE = ["kharan", "shimshal", "lehrbach", "sabir"];
var PITCH = ["arena"];
var MAPS = [...SMALL, ...LARGE];
var colliders = colliders_default;
async function gunzip(b) {
  const u = new Uint8Array(b);
  if (u[0] !== 31 || u[1] !== 139) return u;
  const s = new Response(b).body.pipeThrough(new DecompressionStream("gzip"));
  return new Uint8Array(await new Response(s).arrayBuffer());
}
async function decodeHeights(raw, gz) {
  const u = await gunzip(gz), N = raw.hN, n = N * N, q = new Int32Array(n), h = new Float32Array(n);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j * N + i, z = u[k] | u[n + k] << 8, r = z & 1 ? -(z + 1 >> 1) : z >> 1;
    q[k] = r + (j && i ? q[k - N] + q[k - 1] - q[k - N - 1] : j ? q[k - N] : i ? q[k - 1] : 0);
    h[k] = q[k] / 100 + raw.hMin;
  }
  const fn = raw.far.n, far = new Float32Array(fn * fn);
  for (let k = 0; k < fn * fn; k++) far[k] = (u[2 * n + k * 2] | u[2 * n + k * 2 + 1] << 8) / 8 + raw.far.min;
  return { heights: h, far };
}
function buildMap(raw, heights, far) {
  const N = raw.hN, S2 = raw.size, at = (x, z) => {
    const u = Math.min(N - 1.001, Math.max(0, (x + S2 / 2) * (N - 1) / S2)), v = Math.min(N - 1.001, Math.max(0, (z + S2 / 2) * (N - 1) / S2)), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * N + i;
    return (heights[k] * (1 - a) + heights[k + 1] * a) * (1 - b) + (heights[k + N] * (1 - a) + heights[k + N + 1] * a) * b;
  };
  const inst = [], boxes = [], lim = raw.half + 8;
  raw.inst.forEach((p, id) => {
    const name = raw.names[p[0]], c = colliders[name];
    const q = { n: p[0], x: p[1], z: p[2], yaw: p[3], s: p[4], tint: p[5], y: 0, box: -1 };
    q.y = name === "bridge" ? raw.decks.find((d) => Math.abs(d[0] - q.x) < 2 && Math.abs(d[1] - q.z) < 2)[5] : name === "ship" ? raw.water + p[6] : at(q.x, q.z) + p[6];
    inst.push(q);
    if (Math.abs(q.x) > lim || Math.abs(q.z) > lim) return;
    const cy = Math.cos(q.yaw), sy = Math.sin(q.yaw);
    for (const b of c.col) {
      if (q.box < 0) q.box = boxes.length;
      boxes.push([q.x + (b[0] * cy + b[2] * sy) * q.s, q.y + b[1] * q.s, q.z + (-b[0] * sy + b[2] * cy) * q.s, b[3] * q.s, b[4] * q.s, b[5] * q.s, q.yaw + b[6], c.mat, id, c.kill, c.hp, (c.see ? 1 : 0) | (c.boom ? 2 : 0)]);
    }
  });
  const info = { ...raw, boxes, props: null, env: raw.env };
  return { info, raw, heights, far, inst, world: new World(info, heights) };
}
async function loadMap(id, get) {
  const [j, h] = await Promise.all([get(`maps/${id}.json`), get(`maps/${id}.hgt`)]);
  const raw = JSON.parse(new TextDecoder().decode(j));
  const d = await decodeHeights(raw, h);
  return buildMap(raw, d.heights, d.far);
}
var _m = 0 /* Dirt */;

// src/shared/data/hulls.json
var hulls_default = { warden: { half: [1.68, 0.62, 3.8], cy: 0.98, muzzle: 5.36, height: 2.6, wheeled: false, turret: [0, 1.6, 0.1], gun: [0, 1.87, 1.28], eraN: 10, kitEra: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], baseEra: [], zones: ["TF", "UFP", "SK", "LFP", "HT", "HR", "HB", "HS", "FND", "TS", "TR", "TB", "TT", "GM", "CUP"], armor: [[1, 0, 130, 380, 2, 0, 0.47, 0.289, 2.146, 1.185, 0.294, 1.706, 1.005, 0.539, 1.066], [1, 0, 130, 380, 2, 0, 0.47, 0.289, 2.146, 1.005, 0.539, 1.066, 0.485, 0.514, 1.446], [1, 0, 130, 380, 2, 1, 1.201, 0.291, 1.7, 1.491, 0.296, 1.24, 1.201, 0.576, 0.76], [1, 0, 130, 380, 2, 1, 1.201, 0.291, 1.7, 1.201, 0.576, 0.76, 1.021, 0.536, 1.06], [0, 1, 130, 380, 2, 2, 0.34, 1.404, 3.468, 0.95, 1.404, 3.468, 0.95, 1.57, 2.068], [0, 1, 130, 380, 2, 2, 0.34, 1.404, 3.468, 0.95, 1.57, 2.068, 0.34, 1.57, 2.068], [0, 2, 130, 380, 2, 3, 1.78, 0.72, 2.7, 1.78, 0.72, 1.05, 1.78, 1.25, 1.05], [0, 2, 130, 380, 2, 3, 1.78, 0.72, 2.7, 1.78, 1.25, 1.05, 1.78, 1.25, 2.7], [0, 2, 130, 380, 2, 4, 1.78, 0.72, 1.03, 1.78, 0.72, -0.62, 1.78, 1.25, -0.62], [0, 2, 130, 380, 2, 4, 1.78, 0.72, 1.03, 1.78, 1.25, -0.62, 1.78, 1.25, 1.03], [1, 0, 130, 380, 2, 5, -1.185, 0.294, 1.706, -0.47, 0.289, 2.146, -0.485, 0.514, 1.446], [1, 0, 130, 380, 2, 5, -1.185, 0.294, 1.706, -0.485, 0.514, 1.446, -1.005, 0.539, 1.066], [1, 0, 130, 380, 2, 6, -1.494, 0.294, 1.243, -1.204, 0.289, 1.703, -1.024, 0.534, 1.063], [1, 0, 130, 380, 2, 6, -1.494, 0.294, 1.243, -1.024, 0.534, 1.063, -1.204, 0.574, 0.763], [0, 1, 130, 380, 2, 7, -0.95, 1.404, 3.468, -0.34, 1.404, 3.468, -0.34, 1.57, 2.068], [0, 1, 130, 380, 2, 7, -0.95, 1.404, 3.468, -0.34, 1.57, 2.068, -0.95, 1.57, 2.068], [0, 2, 130, 380, 2, 8, -1.78, 0.72, 1.05, -1.78, 0.72, 2.7, -1.78, 1.25, 2.7], [0, 2, 130, 380, 2, 8, -1.78, 0.72, 1.05, -1.78, 1.25, 2.7, -1.78, 1.25, 1.05], [0, 2, 130, 380, 2, 9, -1.78, 0.72, -0.62, -1.78, 0.72, 1.03, -1.78, 1.25, 1.03], [0, 2, 130, 380, 2, 9, -1.78, 0.72, -0.62, -1.78, 1.25, 1.03, -1.78, 1.25, -0.62], [0, 3, 262, 301, 0, -1, -0.95, 0.46, 3.08, 0.95, 0.46, 3.08, 0.95, 1.08, 3.84], [0, 3, 262, 301, 0, -1, -0.95, 0.46, 3.08, 0.95, 1.08, 3.84, -0.95, 1.08, 3.84], [0, 1, 330, 379, 0, -1, -0.95, 1.08, 3.84, 0.95, 1.08, 3.84, 0.95, 1.33, 3.5], [0, 1, 330, 379, 0, -1, -0.95, 1.08, 3.84, 0.95, 1.33, 3.5, -0.95, 1.33, 3.5], [0, 1, 95, 109, 0, -1, -1.6, 1.33, 3.5, 1.6, 1.33, 3.5, 1.6, 1.555, 1.6], [0, 1, 95, 109, 0, -1, -1.6, 1.33, 3.5, 1.6, 1.555, 1.6, -1.6, 1.555, 1.6], [0, 4, 30, 35, 0, -1, -1.6, 1.555, 1.6, 1.6, 1.555, 1.6, 1.6, 1.565, -1.9], [0, 4, 30, 35, 0, -1, -1.6, 1.555, 1.6, 1.6, 1.565, -1.9, -1.6, 1.565, -1.9], [0, 4, 25, 29, 0, -1, -1.6, 1.6, -2, 1.6, 1.6, -2, 1.6, 1.6, -3.6], [0, 4, 25, 29, 0, -1, -1.6, 1.6, -2, 1.6, 1.6, -3.6, -1.6, 1.6, -3.6], [0, 5, 45, 52, 0, -1, -0.95, 1.42, -3.76, 0.95, 1.42, -3.76, 0.95, 0.86, -3.72], [0, 5, 45, 52, 0, -1, -0.95, 1.42, -3.76, 0.95, 0.86, -3.72, -0.95, 0.86, -3.72], [0, 5, 40, 46, 0, -1, -0.95, 0.86, -3.72, 0.95, 0.86, -3.72, 0.95, 0.47, -3.45], [0, 5, 40, 46, 0, -1, -0.95, 0.86, -3.72, 0.95, 0.47, -3.45, -0.95, 0.47, -3.45], [0, 6, 25, 29, 0, -1, -0.95, 0.47, -3.45, 0.95, 0.47, -3.45, 0.95, 0.46, 3.08], [0, 6, 25, 29, 0, -1, -0.95, 0.47, -3.45, 0.95, 0.46, 3.08, -0.95, 0.46, 3.08], [0, 7, 65, 75, 0, -1, 1.6, 1.02, 3.3, 1.6, 1.02, -3.66, 1.6, 1.56, -3.6], [0, 7, 65, 75, 0, -1, 1.6, 1.02, 3.3, 1.6, 1.56, -3.6, 1.6, 1.34, 3.3], [0, 7, 60, 69, 0, -1, 0.95, 0.46, 3.08, 0.95, 0.47, -3.5, 0.95, 1.02, -3.7], [0, 7, 60, 69, 0, -1, 0.95, 0.46, 3.08, 0.95, 1.02, -3.7, 0.95, 1.02, 3.75], [0, 2, 55, 170, 1, -1, 1.67, 0.63, 3.3, 1.67, 0.63, 0.4, 1.67, 1.27, 0.4], [0, 2, 55, 170, 1, -1, 1.67, 0.63, 3.3, 1.67, 1.27, 0.4, 1.67, 1.27, 3.3], [0, 2, 30, 70, 1, -1, 1.67, 0.63, 0.4, 1.67, 0.63, -3.3, 1.67, 1.27, -3.3], [0, 2, 30, 70, 1, -1, 1.67, 0.63, 0.4, 1.67, 1.27, -3.3, 1.67, 1.27, 0.4], [0, 8, 20, 23, 1, -1, 0.97, 1, 3.78, 1.64, 1, 3.7, 1.64, 1.33, 3.3], [0, 8, 20, 23, 1, -1, 0.97, 1, 3.78, 1.64, 1.33, 3.3, 0.97, 1.33, 3.3], [0, 1, 640, 437, 0, -1, 0.95, 1.02, 3.3, 1.6, 1.02, 3.3, 1.6, 1.33, 3.3], [0, 1, 640, 437, 0, -1, 0.95, 1.02, 3.3, 1.6, 1.33, 3.3, 0.95, 1.33, 3.3], [0, 5, 40, 46, 0, -1, 0.95, 1.02, -3.66, 1.6, 1.02, -3.66, 1.6, 1.58, -3.6], [0, 5, 40, 46, 0, -1, 0.95, 1.02, -3.66, 1.6, 1.58, -3.6, 0.95, 1.58, -3.6], [0, 7, 65, 75, 0, -1, -1.6, 1.02, -3.66, -1.6, 1.02, 3.3, -1.6, 1.34, 3.3], [0, 7, 65, 75, 0, -1, -1.6, 1.02, -3.66, -1.6, 1.34, 3.3, -1.6, 1.56, -3.6], [0, 7, 60, 69, 0, -1, -0.95, 0.47, -3.5, -0.95, 0.46, 3.08, -0.95, 1.02, 3.75], [0, 7, 60, 69, 0, -1, -0.95, 0.47, -3.5, -0.95, 1.02, 3.75, -0.95, 1.02, -3.7], [0, 2, 55, 170, 1, -1, -1.67, 0.63, 0.4, -1.67, 0.63, 3.3, -1.67, 1.27, 3.3], [0, 2, 55, 170, 1, -1, -1.67, 0.63, 0.4, -1.67, 1.27, 3.3, -1.67, 1.27, 0.4], [0, 2, 30, 70, 1, -1, -1.67, 0.63, -3.3, -1.67, 0.63, 0.4, -1.67, 1.27, 0.4], [0, 2, 30, 70, 1, -1, -1.67, 0.63, -3.3, -1.67, 1.27, 0.4, -1.67, 1.27, -3.3], [0, 8, 20, 23, 1, -1, -1.64, 1, 3.7, -0.97, 1, 3.78, -0.97, 1.33, 3.3], [0, 8, 20, 23, 1, -1, -1.64, 1, 3.7, -0.97, 1.33, 3.3, -1.64, 1.33, 3.3], [0, 1, 640, 437, 0, -1, -0.95, 1.02, 3.3, -1.6, 1.02, 3.3, -1.6, 1.33, 3.3], [0, 1, 640, 437, 0, -1, -0.95, 1.02, 3.3, -1.6, 1.33, 3.3, -0.95, 1.33, 3.3], [0, 5, 40, 46, 0, -1, -0.95, 1.02, -3.66, -1.6, 1.02, -3.66, -1.6, 1.58, -3.6], [0, 5, 40, 46, 0, -1, -0.95, 1.02, -3.66, -1.6, 1.58, -3.6, -0.95, 1.58, -3.6], [1, 0, 420, 483, 0, -1, 0.36, 0.02, 1.42, 0.4, 0.03, 1.76, 0.455, 0.21, 2.12], [1, 0, 420, 483, 0, -1, 0.36, 0.02, 1.42, 0.455, 0.21, 2.12, 0.4, 0.2, 1.42], [1, 0, 455, 523, 0, -1, 0.4, 0.03, 1.76, 1.02, 0.03, 1.4, 1.17, 0.215, 1.68], [1, 0, 455, 523, 0, -1, 0.4, 0.03, 1.76, 1.17, 0.215, 1.68, 0.455, 0.21, 2.12], [1, 0, 470, 541, 0, -1, 1.02, 0.03, 1.4, 1.28, 0.02, 1.02, 1.46, 0.22, 1.22], [1, 0, 470, 541, 0, -1, 1.02, 0.03, 1.4, 1.46, 0.22, 1.22, 1.17, 0.215, 1.68], [1, 9, 210, 241, 0, -1, 1.28, 0.02, 1.02, 1.34, 0.02, 0.15, 1.55, 0.23, 0.2], [1, 9, 210, 241, 0, -1, 1.28, 0.02, 1.02, 1.55, 0.23, 0.2, 1.46, 0.22, 1.22], [1, 9, 95, 109, 0, -1, 1.34, 0.02, 0.15, 1.18, 0.06, -1.05, 1.42, 0.26, -1.08], [1, 9, 95, 109, 0, -1, 1.34, 0.02, 0.15, 1.42, 0.26, -1.08, 1.55, 0.23, 0.2], [1, 9, 70, 81, 0, -1, 1.18, 0.06, -1.05, 0.98, 0.17, -1.56, 1.12, 0.3, -1.6], [1, 9, 70, 81, 0, -1, 1.18, 0.06, -1.05, 1.12, 0.3, -1.6, 1.42, 0.26, -1.08], [1, 10, 45, 52, 0, -1, 0.98, 0.17, -1.56, 0.92, 0.19, -1.72, 1.04, 0.32, -1.76], [1, 10, 45, 52, 0, -1, 0.98, 0.17, -1.56, 1.04, 0.32, -1.76, 1.12, 0.3, -1.6], [1, 10, 45, 52, 0, -1, 0.92, 0.19, -1.72, -0.92, 0.19, -1.72, -1.04, 0.32, -1.76], [1, 10, 45, 52, 0, -1, 0.92, 0.19, -1.72, -1.04, 0.32, -1.76, 1.04, 0.32, -1.76], [1, 10, 45, 52, 0, -1, -0.92, 0.19, -1.72, -0.98, 0.17, -1.56, -1.12, 0.3, -1.6], [1, 10, 45, 52, 0, -1, -0.92, 0.19, -1.72, -1.12, 0.3, -1.6, -1.04, 0.32, -1.76], [1, 9, 70, 81, 0, -1, -0.98, 0.17, -1.56, -1.18, 0.06, -1.05, -1.42, 0.26, -1.08], [1, 9, 70, 81, 0, -1, -0.98, 0.17, -1.56, -1.42, 0.26, -1.08, -1.12, 0.3, -1.6], [1, 9, 95, 109, 0, -1, -1.18, 0.06, -1.05, -1.34, 0.02, 0.15, -1.55, 0.23, 0.2], [1, 9, 95, 109, 0, -1, -1.18, 0.06, -1.05, -1.55, 0.23, 0.2, -1.42, 0.26, -1.08], [1, 9, 210, 241, 0, -1, -1.34, 0.02, 0.15, -1.28, 0.02, 1.02, -1.46, 0.22, 1.22], [1, 9, 210, 241, 0, -1, -1.34, 0.02, 0.15, -1.46, 0.22, 1.22, -1.55, 0.23, 0.2], [1, 0, 470, 541, 0, -1, -1.28, 0.02, 1.02, -1.02, 0.03, 1.4, -1.17, 0.215, 1.68], [1, 0, 470, 541, 0, -1, -1.28, 0.02, 1.02, -1.17, 0.215, 1.68, -1.46, 0.22, 1.22], [1, 0, 455, 523, 0, -1, -1.02, 0.03, 1.4, -0.4, 0.03, 1.76, -0.455, 0.21, 2.12], [1, 0, 455, 523, 0, -1, -1.02, 0.03, 1.4, -0.455, 0.21, 2.12, -1.17, 0.215, 1.68], [1, 0, 420, 483, 0, -1, -0.4, 0.03, 1.76, -0.36, 0.02, 1.42, -0.4, 0.2, 1.42], [1, 0, 420, 483, 0, -1, -0.4, 0.03, 1.76, -0.4, 0.2, 1.42, -0.455, 0.21, 2.12], [1, 0, 420, 483, 0, -1, -0.36, 0.02, 1.42, 0.36, 0.02, 1.42, 0.4, 0.2, 1.42], [1, 0, 420, 483, 0, -1, -0.36, 0.02, 1.42, 0.4, 0.2, 1.42, -0.4, 0.2, 1.42], [1, 0, 420, 483, 0, -1, 0.4, 0.2, 1.42, 0.455, 0.21, 2.12, 0.47, 0.435, 1.42], [1, 0, 420, 483, 0, -1, 0.4, 0.2, 1.42, 0.47, 0.435, 1.42, 0.4, 0.43, 1.32], [1, 0, 455, 523, 0, -1, 0.455, 0.21, 2.12, 1.17, 0.215, 1.68, 0.99, 0.46, 1.04], [1, 0, 455, 523, 0, -1, 0.455, 0.21, 2.12, 0.99, 0.46, 1.04, 0.47, 0.435, 1.42], [1, 0, 470, 541, 0, -1, 1.17, 0.215, 1.68, 1.46, 0.22, 1.22, 1.17, 0.5, 0.74], [1, 0, 470, 541, 0, -1, 1.17, 0.215, 1.68, 1.17, 0.5, 0.74, 0.99, 0.46, 1.04], [1, 9, 210, 241, 0, -1, 1.46, 0.22, 1.22, 1.55, 0.23, 0.2, 1.22, 0.57, 0.12], [1, 9, 210, 241, 0, -1, 1.46, 0.22, 1.22, 1.22, 0.57, 0.12, 1.17, 0.5, 0.74], [1, 9, 95, 109, 0, -1, 1.55, 0.23, 0.2, 1.42, 0.26, -1.08, 1.13, 0.605, -1.05], [1, 9, 95, 109, 0, -1, 1.55, 0.23, 0.2, 1.13, 0.605, -1.05, 1.22, 0.57, 0.12], [1, 9, 70, 81, 0, -1, 1.42, 0.26, -1.08, 1.12, 0.3, -1.6, 0.95, 0.605, -1.52], [1, 9, 70, 81, 0, -1, 1.42, 0.26, -1.08, 0.95, 0.605, -1.52, 1.13, 0.605, -1.05], [1, 10, 45, 52, 0, -1, 1.12, 0.3, -1.6, 1.04, 0.32, -1.76, 0.88, 0.605, -1.72], [1, 10, 45, 52, 0, -1, 1.12, 0.3, -1.6, 0.88, 0.605, -1.72, 0.95, 0.605, -1.52], [1, 10, 45, 52, 0, -1, 1.04, 0.32, -1.76, -1.04, 0.32, -1.76, -0.88, 0.605, -1.72], [1, 10, 45, 52, 0, -1, 1.04, 0.32, -1.76, -0.88, 0.605, -1.72, 0.88, 0.605, -1.72], [1, 10, 45, 52, 0, -1, -1.04, 0.32, -1.76, -1.12, 0.3, -1.6, -0.95, 0.605, -1.52], [1, 10, 45, 52, 0, -1, -1.04, 0.32, -1.76, -0.95, 0.605, -1.52, -0.88, 0.605, -1.72], [1, 9, 70, 81, 0, -1, -1.12, 0.3, -1.6, -1.42, 0.26, -1.08, -1.13, 0.605, -1.05], [1, 9, 70, 81, 0, -1, -1.12, 0.3, -1.6, -1.13, 0.605, -1.05, -0.95, 0.605, -1.52], [1, 9, 95, 109, 0, -1, -1.42, 0.26, -1.08, -1.55, 0.23, 0.2, -1.22, 0.57, 0.12], [1, 9, 95, 109, 0, -1, -1.42, 0.26, -1.08, -1.22, 0.57, 0.12, -1.13, 0.605, -1.05], [1, 9, 210, 241, 0, -1, -1.55, 0.23, 0.2, -1.46, 0.22, 1.22, -1.17, 0.5, 0.74], [1, 9, 210, 241, 0, -1, -1.55, 0.23, 0.2, -1.17, 0.5, 0.74, -1.22, 0.57, 0.12], [1, 0, 470, 541, 0, -1, -1.46, 0.22, 1.22, -1.17, 0.215, 1.68, -0.99, 0.46, 1.04], [1, 0, 470, 541, 0, -1, -1.46, 0.22, 1.22, -0.99, 0.46, 1.04, -1.17, 0.5, 0.74], [1, 0, 455, 523, 0, -1, -1.17, 0.215, 1.68, -0.455, 0.21, 2.12, -0.47, 0.435, 1.42], [1, 0, 455, 523, 0, -1, -1.17, 0.215, 1.68, -0.47, 0.435, 1.42, -0.99, 0.46, 1.04], [1, 0, 420, 483, 0, -1, -0.455, 0.21, 2.12, -0.4, 0.2, 1.42, -0.4, 0.43, 1.32], [1, 0, 420, 483, 0, -1, -0.455, 0.21, 2.12, -0.4, 0.43, 1.32, -0.47, 0.435, 1.42], [1, 0, 420, 483, 0, -1, -0.4, 0.2, 1.42, 0.4, 0.2, 1.42, 0.4, 0.43, 1.32], [1, 0, 420, 483, 0, -1, -0.4, 0.2, 1.42, 0.4, 0.43, 1.32, -0.4, 0.43, 1.32], [1, 11, 40, 46, 0, -1, 0.36, 0.02, 1.42, 0.4, 0.03, 1.76, -0.4, 0.03, 1.76], [1, 11, 40, 46, 0, -1, 0.36, 0.02, 1.42, -0.4, 0.03, 1.76, -0.36, 0.02, 1.42], [1, 11, 40, 46, 0, -1, 0.4, 0.03, 1.76, 1.02, 0.03, 1.4, -1.02, 0.03, 1.4], [1, 11, 40, 46, 0, -1, 0.4, 0.03, 1.76, -1.02, 0.03, 1.4, -0.4, 0.03, 1.76], [1, 11, 40, 46, 0, -1, 1.02, 0.03, 1.4, 1.28, 0.02, 1.02, -1.28, 0.02, 1.02], [1, 11, 40, 46, 0, -1, 1.02, 0.03, 1.4, -1.28, 0.02, 1.02, -1.02, 0.03, 1.4], [1, 11, 40, 46, 0, -1, 1.28, 0.02, 1.02, 1.34, 0.02, 0.15, -1.34, 0.02, 0.15], [1, 11, 40, 46, 0, -1, 1.28, 0.02, 1.02, -1.34, 0.02, 0.15, -1.28, 0.02, 1.02], [1, 11, 40, 46, 0, -1, 1.34, 0.02, 0.15, 1.18, 0.06, -1.05, -1.18, 0.06, -1.05], [1, 11, 40, 46, 0, -1, 1.34, 0.02, 0.15, -1.18, 0.06, -1.05, -1.34, 0.02, 0.15], [1, 11, 40, 46, 0, -1, 1.18, 0.06, -1.05, 0.98, 0.17, -1.56, -0.98, 0.17, -1.56], [1, 11, 40, 46, 0, -1, 1.18, 0.06, -1.05, -0.98, 0.17, -1.56, -1.18, 0.06, -1.05], [1, 11, 40, 46, 0, -1, 0.98, 0.17, -1.56, 0.92, 0.19, -1.72, -0.92, 0.19, -1.72], [1, 11, 40, 46, 0, -1, 0.98, 0.17, -1.56, -0.92, 0.19, -1.72, -0.98, 0.17, -1.56], [1, 12, 42, 48, 0, -1, 0.4, 0.43, 1.32, 0.47, 0.435, 1.42, -0.47, 0.435, 1.42], [1, 12, 42, 48, 0, -1, 0.4, 0.43, 1.32, -0.47, 0.435, 1.42, -0.4, 0.43, 1.32], [1, 12, 42, 48, 0, -1, 0.47, 0.435, 1.42, 0.99, 0.46, 1.04, -0.99, 0.46, 1.04], [1, 12, 42, 48, 0, -1, 0.47, 0.435, 1.42, -0.99, 0.46, 1.04, -0.47, 0.435, 1.42], [1, 12, 42, 48, 0, -1, 0.99, 0.46, 1.04, 1.17, 0.5, 0.74, -1.17, 0.5, 0.74], [1, 12, 42, 48, 0, -1, 0.99, 0.46, 1.04, -1.17, 0.5, 0.74, -0.99, 0.46, 1.04], [1, 12, 42, 48, 0, -1, 1.17, 0.5, 0.74, 1.22, 0.57, 0.12, -1.22, 0.57, 0.12], [1, 12, 42, 48, 0, -1, 1.17, 0.5, 0.74, -1.22, 0.57, 0.12, -1.17, 0.5, 0.74], [1, 12, 42, 48, 0, -1, 1.22, 0.57, 0.12, 1.13, 0.605, -1.05, -1.13, 0.605, -1.05], [1, 12, 42, 48, 0, -1, 1.22, 0.57, 0.12, -1.13, 0.605, -1.05, -1.22, 0.57, 0.12], [1, 12, 42, 48, 0, -1, 1.13, 0.605, -1.05, 0.95, 0.605, -1.52, -0.95, 0.605, -1.52], [1, 12, 42, 48, 0, -1, 1.13, 0.605, -1.05, -0.95, 0.605, -1.52, -1.13, 0.605, -1.05], [1, 12, 42, 48, 0, -1, 0.95, 0.605, -1.52, 0.88, 0.605, -1.72, -0.88, 0.605, -1.72], [1, 12, 42, 48, 0, -1, 0.95, 0.605, -1.52, -0.88, 0.605, -1.72, -0.95, 0.605, -1.52], [2, 13, 540, 621, 0, -1, -0.33, -0.215, 0.72, 0.33, -0.215, 0.72, 0.33, 0.185, 0.72], [2, 13, 540, 621, 0, -1, -0.33, -0.215, 0.72, 0.33, 0.185, 0.72, -0.33, 0.185, 0.72], [1, 14, 180, 207, 0, -1, -0.83, 0.6, -0.34, -0.27, 0.6, -0.34, -0.35, 1, -0.42], [1, 14, 180, 207, 0, -1, -0.83, 0.6, -0.34, -0.35, 1, -0.42, -0.75, 1, -0.42], [1, 14, 180, 207, 0, -1, -0.27, 0.6, -0.34, -0.27, 0.6, -0.9, -0.35, 1, -0.82], [1, 14, 180, 207, 0, -1, -0.27, 0.6, -0.34, -0.35, 1, -0.82, -0.35, 1, -0.42], [1, 14, 180, 207, 0, -1, -0.27, 0.6, -0.9, -0.83, 0.6, -0.9, -0.75, 1, -0.82], [1, 14, 180, 207, 0, -1, -0.27, 0.6, -0.9, -0.75, 1, -0.82, -0.35, 1, -0.82], [1, 14, 180, 207, 0, -1, -0.83, 0.6, -0.9, -0.83, 0.6, -0.34, -0.75, 1, -0.42], [1, 14, 180, 207, 0, -1, -0.83, 0.6, -0.9, -0.75, 1, -0.42, -0.75, 1, -0.82], [1, 14, 60, 69, 0, -1, -0.75, 1, -0.42, -0.35, 1, -0.42, -0.35, 1, -0.82], [1, 14, 60, 69, 0, -1, -0.75, 1, -0.42, -0.35, 1, -0.82, -0.75, 1, -0.82]], modules: [[0, "engine", 0, 1, -2.35, 0.8, 0.425, 0.85, 180], [0, "trans", 0, 0.85, -3.42, 0.8, 0.3, 0.225, 140], [0, "fuel", 0.62, 0.85, 2.35, 0.25, 0.3, 0.45, 100], [0, "driver", 0, 0.95, 2.25, 0.3, 0.4, 0.45, 70], [1, "ammo", 0, 0.39, -1.37, 0.85, 0.16, 0.31, 110], [0, "ammo", -0.62, 0.85, 2.35, 0.25, 0.3, 0.45, 110], [1, "gunner", 0.62, 0.15, 0.25, 0.25, 0.35, 0.3, 70], [1, "commander", -0.55, 0.3, -0.55, 0.25, 0.3, 0.25, 70], [1, "breech", 0, 0.27, 0.62, 0.21, 0.18, 0.55, 130], [1, "ring", 0, -0.01, 0, 1.05, 0.05, 1.05, 130], [1, "optics", 0.7, 0.61, 0.5, 0.16, 0.1, 0.18, 45], [1, "optics", -0.55, 0.85, -0.62, 0.2, 0.18, 0.2, 45]], track: { x: 1.24, w: 0.6, z0: -3.04, z1: 3.16, r: 0.345 } }, borzoi: { half: [1.72, 0.55, 3.7], cy: 0.9, muzzle: 5.32, height: 2.45, wheeled: false, turret: [0, 1.29, -0.1], gun: [0, 1.63, 0.95], eraN: 10, kitEra: [], baseEra: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], zones: ["SK", "UFP", "TF", "HB", "LFP", "HT", "HR", "HS", "FND", "TS", "TR", "TB", "TT", "GM", "CUP"], armor: [[0, 0, 130, 380, 2, 0, 1.752, 0.66, 2.789, 1.752, 0.66, 1.612, 1.752, 1.18, 1.612], [0, 0, 130, 380, 2, 0, 1.752, 0.66, 2.789, 1.752, 1.18, 1.612, 1.752, 1.18, 2.789], [0, 0, 130, 380, 2, 1, 1.752, 0.66, 1.592, 1.752, 0.66, 0.401, 1.752, 1.18, 0.401], [0, 0, 130, 380, 2, 1, 1.752, 0.66, 1.592, 1.752, 1.18, 0.401, 1.752, 1.18, 1.592], [0, 0, 130, 380, 2, 2, -1.752, 0.66, 1.612, -1.752, 0.66, 2.789, -1.752, 1.18, 2.789], [0, 0, 130, 380, 2, 2, -1.752, 0.66, 1.612, -1.752, 1.18, 2.789, -1.752, 1.18, 1.612], [0, 0, 130, 380, 2, 3, -1.752, 0.66, 0.401, -1.752, 0.66, 1.592, -1.752, 1.18, 1.592], [0, 0, 130, 380, 2, 3, -1.752, 0.66, 0.401, -1.752, 1.18, 1.592, -1.752, 1.18, 0.401], [0, 1, 130, 380, 2, 4, 0.06, 1.194, 3.113, 0.92, 1.194, 3.113, 0.92, 1.343, 2.253], [0, 1, 130, 380, 2, 4, 0.06, 1.194, 3.113, 0.92, 1.343, 2.253, 0.06, 1.343, 2.253], [0, 1, 130, 380, 2, 5, -0.92, 1.194, 3.113, -0.06, 1.194, 3.113, -0.06, 1.343, 2.253], [0, 1, 130, 380, 2, 5, -0.92, 1.194, 3.113, -0.06, 1.343, 2.253, -0.92, 1.343, 2.253], [1, 2, 150, 420, 2, 6, 0.368, 0.38, 1.987, 0.998, 0.38, 1.347, 0.818, 0.722, 0.687], [1, 2, 150, 420, 2, 6, 0.368, 0.38, 1.987, 0.818, 0.722, 0.687, 0.368, 0.71, 1.147], [1, 2, 150, 420, 2, 7, 0.999, 0.379, 1.348, 1.629, 0.379, 0.708, 1.269, 0.734, 0.228], [1, 2, 150, 420, 2, 7, 0.999, 0.379, 1.348, 1.269, 0.734, 0.228, 0.819, 0.722, 0.688], [1, 2, 150, 420, 2, 8, -0.999, 0.379, 1.348, -0.369, 0.379, 1.988, -0.369, 0.709, 1.148], [1, 2, 150, 420, 2, 8, -0.999, 0.379, 1.348, -0.369, 0.709, 1.148, -0.819, 0.722, 0.688], [1, 2, 150, 420, 2, 9, -1.629, 0.379, 0.709, -0.999, 0.379, 1.349, -0.819, 0.721, 0.689], [1, 2, 150, 420, 2, 9, -1.629, 0.379, 0.709, -0.819, 0.721, 0.689, -1.269, 0.734, 0.229], [0, 3, 20, 23, 0, -1, -0.93, 0.46, -3.5, 0.93, 0.46, -3.5, 0.93, 0.44, 3.02], [0, 3, 20, 23, 0, -1, -0.93, 0.46, -3.5, 0.93, 0.44, 3.02, -0.93, 0.44, 3.02], [0, 4, 245, 282, 0, -1, -0.93, 0.44, 3.02, 0.93, 0.44, 3.02, 0.93, 0.93, 3.72], [0, 4, 245, 282, 0, -1, -0.93, 0.44, 3.02, 0.93, 0.93, 3.72, -0.93, 0.93, 3.72], [0, 1, 276, 317, 0, -1, -0.93, 0.93, 3.72, 0.93, 0.93, 3.72, 0.93, 1.04, 3.56], [0, 1, 276, 317, 0, -1, -0.93, 0.93, 3.72, 0.93, 1.04, 3.56, -0.93, 1.04, 3.56], [0, 1, 142, 163, 0, -1, -1.62, 1.04, 3.56, 1.62, 1.04, 3.56, 1.62, 1.285, 2.15], [0, 1, 142, 163, 0, -1, -1.62, 1.04, 3.56, 1.62, 1.285, 2.15, -1.62, 1.285, 2.15], [0, 5, 28, 32, 0, -1, -1.62, 1.285, 2.15, 1.62, 1.285, 2.15, 1.62, 1.285, -1.62], [0, 5, 28, 32, 0, -1, -1.62, 1.285, 2.15, 1.62, 1.285, -1.62, -1.62, 1.285, -1.62], [0, 5, 22, 25, 0, -1, -1.62, 1.35, -1.76, 1.62, 1.35, -1.76, 1.62, 1.35, -3.5], [0, 5, 22, 25, 0, -1, -1.62, 1.35, -1.76, 1.62, 1.35, -3.5, -1.62, 1.35, -3.5], [0, 6, 45, 52, 0, -1, -0.93, 1.35, -3.5, 0.93, 1.35, -3.5, 0.93, 1.14, -3.7], [0, 6, 45, 52, 0, -1, -0.93, 1.35, -3.5, 0.93, 1.14, -3.7, -0.93, 1.14, -3.7], [0, 6, 42, 48, 0, -1, -0.93, 1.14, -3.7, 0.93, 1.14, -3.7, 0.93, 0.74, -3.66], [0, 6, 42, 48, 0, -1, -0.93, 1.14, -3.7, 0.93, 0.74, -3.66, -0.93, 0.74, -3.66], [0, 6, 40, 46, 0, -1, -0.93, 0.74, -3.66, 0.93, 0.74, -3.66, 0.93, 0.46, -3.5], [0, 6, 40, 46, 0, -1, -0.93, 0.74, -3.66, 0.93, 0.46, -3.5, -0.93, 0.46, -3.5], [0, 7, 62, 71, 0, -1, 1.62, 0.98, 3.3, 1.62, 0.98, -3.6, 1.62, 1.26, -3.6], [0, 7, 62, 71, 0, -1, 1.62, 0.98, 3.3, 1.62, 1.26, -3.6, 1.62, 1.26, 2.15], [0, 7, 62, 71, 0, -1, 1.62, 0.98, 3.3, 1.62, 1.26, 2.15, 1.62, 1.06, 3.3], [0, 7, 62, 71, 0, -1, -1.62, 1.06, 3.3, -1.62, 1.26, 2.15, -1.62, 1.26, -3.6], [0, 7, 62, 71, 0, -1, -1.62, 1.06, 3.3, -1.62, 1.26, -3.6, -1.62, 0.98, -3.6], [0, 7, 62, 71, 0, -1, -1.62, 1.06, 3.3, -1.62, 0.98, -3.6, -1.62, 0.98, 3.3], [0, 7, 60, 69, 0, -1, 0.93, 0.44, 3.02, 0.93, 0.46, -3.5, 0.93, 0.98, -3.68], [0, 7, 60, 69, 0, -1, 0.93, 0.44, 3.02, 0.93, 0.98, -3.68, 0.93, 0.98, 3.6], [0, 7, 60, 69, 0, -1, -0.93, 0.98, 3.6, -0.93, 0.98, -3.68, -0.93, 0.46, -3.5], [0, 7, 60, 69, 0, -1, -0.93, 0.98, 3.6, -0.93, 0.46, -3.5, -0.93, 0.44, 3.02], [0, 0, 8, 20, 1, -1, 1.69, 0.605, 0.35, 1.69, 0.605, -2.9, 1.69, 1.17, -2.9], [0, 0, 8, 20, 1, -1, 1.69, 0.605, 0.35, 1.69, 1.17, -2.9, 1.69, 1.17, 0.35], [0, 0, 8, 20, 1, -1, -1.69, 0.605, -2.9, -1.69, 0.605, 0.35, -1.69, 1.17, 0.35], [0, 0, 8, 20, 1, -1, -1.69, 0.605, -2.9, -1.69, 1.17, 0.35, -1.69, 1.17, -2.9], [0, 0, 5, 160, 1, -1, 1.8, 0.66, -2.93, 1.8, 0.66, -4, 1.8, 1.3, -4], [0, 0, 5, 160, 1, -1, 1.8, 0.66, -2.93, 1.8, 1.3, -4, 1.8, 1.3, -2.93], [0, 0, 5, 160, 1, -1, -1.8, 0.66, -4, -1.8, 0.66, -2.93, -1.8, 1.3, -2.93], [0, 0, 5, 160, 1, -1, -1.8, 0.66, -4, -1.8, 1.3, -2.93, -1.8, 1.3, -4], [0, 8, 60, 69, 1, -1, 0.93, 0.98, 3.3, 1.62, 0.98, 3.3, 1.62, 1.06, 3.3], [0, 8, 60, 69, 1, -1, 0.93, 0.98, 3.3, 1.62, 1.06, 3.3, 0.93, 1.06, 3.3], [0, 6, 40, 46, 0, -1, 0.93, 0.98, -3.55, 1.62, 0.98, -3.55, 1.62, 1.27, -3.55], [0, 6, 40, 46, 0, -1, 0.93, 0.98, -3.55, 1.62, 1.27, -3.55, 0.93, 1.27, -3.55], [0, 8, 60, 69, 1, -1, -1.62, 0.98, 3.3, -0.93, 0.98, 3.3, -0.93, 1.06, 3.3], [0, 8, 60, 69, 1, -1, -1.62, 0.98, 3.3, -0.93, 1.06, 3.3, -1.62, 1.06, 3.3], [0, 6, 40, 46, 0, -1, -1.62, 0.98, -3.55, -0.93, 0.98, -3.55, -0.93, 1.27, -3.55], [0, 6, 40, 46, 0, -1, -1.62, 0.98, -3.55, -0.93, 1.27, -3.55, -1.62, 1.27, -3.55], [1, 2, 470, 541, 0, -1, 0.174, 0.02, 1.136, 0.72, 0.02, 0.935, 0.788, 0.25, 1.024], [1, 2, 470, 541, 0, -1, 0.174, 0.02, 1.136, 0.788, 0.25, 1.024, 0.19, 0.25, 1.243], [1, 2, 448, 515, 0, -1, 0.72, 0.02, 0.935, 1.106, 0.02, 0.526, 1.21, 0.25, 0.576], [1, 2, 448, 515, 0, -1, 0.72, 0.02, 0.935, 1.21, 0.25, 0.576, 0.788, 0.25, 1.024], [1, 9, 260, 299, 0, -1, 1.106, 0.02, 0.526, 1.244, 0.02, 0, 1.362, 0.25, 0], [1, 9, 260, 299, 0, -1, 1.106, 0.02, 0.526, 1.362, 0.25, 0, 1.21, 0.25, 0.576], [1, 9, 150, 173, 0, -1, 1.244, 0.02, 0, 1.106, 0.02, -0.571, 1.21, 0.25, -0.625], [1, 9, 150, 173, 0, -1, 1.244, 0.02, 0, 1.21, 0.25, -0.625, 1.362, 0.25, 0], [1, 9, 95, 109, 0, -1, 1.106, 0.02, -0.571, 0.72, 0.02, -1.015, 0.788, 0.25, -1.111], [1, 9, 95, 109, 0, -1, 1.106, 0.02, -0.571, 0.788, 0.25, -1.111, 1.21, 0.25, -0.625], [1, 10, 60, 69, 0, -1, 0.72, 0.02, -1.015, 0.174, 0.02, -1.232, 0.19, 0.25, -1.348], [1, 10, 60, 69, 0, -1, 0.72, 0.02, -1.015, 0.19, 0.25, -1.348, 0.788, 0.25, -1.111], [1, 10, 60, 69, 0, -1, 0.174, 0.02, -1.232, -0.174, 0.02, -1.232, -0.19, 0.25, -1.348], [1, 10, 60, 69, 0, -1, 0.174, 0.02, -1.232, -0.19, 0.25, -1.348, 0.19, 0.25, -1.348], [1, 10, 60, 69, 0, -1, -0.174, 0.02, -1.232, -0.72, 0.02, -1.015, -0.788, 0.25, -1.111], [1, 10, 60, 69, 0, -1, -0.174, 0.02, -1.232, -0.788, 0.25, -1.111, -0.19, 0.25, -1.348], [1, 9, 95, 109, 0, -1, -0.72, 0.02, -1.015, -1.106, 0.02, -0.571, -1.21, 0.25, -0.625], [1, 9, 95, 109, 0, -1, -0.72, 0.02, -1.015, -1.21, 0.25, -0.625, -0.788, 0.25, -1.111], [1, 9, 150, 173, 0, -1, -1.106, 0.02, -0.571, -1.244, 0.02, 0, -1.362, 0.25, 0], [1, 9, 150, 173, 0, -1, -1.106, 0.02, -0.571, -1.362, 0.25, 0, -1.21, 0.25, -0.625], [1, 9, 260, 299, 0, -1, -1.244, 0.02, 0, -1.106, 0.02, 0.526, -1.21, 0.25, 0.576], [1, 9, 260, 299, 0, -1, -1.244, 0.02, 0, -1.21, 0.25, 0.576, -1.362, 0.25, 0], [1, 2, 448, 515, 0, -1, -1.106, 0.02, 0.526, -0.72, 0.02, 0.935, -0.788, 0.25, 1.024], [1, 2, 448, 515, 0, -1, -1.106, 0.02, 0.526, -0.788, 0.25, 1.024, -1.21, 0.25, 0.576], [1, 2, 470, 541, 0, -1, -0.72, 0.02, 0.935, -0.174, 0.02, 1.136, -0.19, 0.25, 1.243], [1, 2, 470, 541, 0, -1, -0.72, 0.02, 0.935, -0.19, 0.25, 1.243, -0.788, 0.25, 1.024], [1, 2, 470, 541, 0, -1, -0.174, 0.02, 1.136, 0.174, 0.02, 1.136, 0.19, 0.25, 1.243], [1, 2, 470, 541, 0, -1, -0.174, 0.02, 1.136, 0.19, 0.25, 1.243, -0.19, 0.25, 1.243], [1, 2, 470, 541, 0, -1, 0.19, 0.25, 1.243, 0.788, 0.25, 1.024, 0.69, 0.51, 0.897], [1, 2, 470, 541, 0, -1, 0.19, 0.25, 1.243, 0.69, 0.51, 0.897, 0.167, 0.51, 1.089], [1, 2, 448, 515, 0, -1, 0.788, 0.25, 1.024, 1.21, 0.25, 0.576, 1.06, 0.51, 0.505], [1, 2, 448, 515, 0, -1, 0.788, 0.25, 1.024, 1.06, 0.51, 0.505, 0.69, 0.51, 0.897], [1, 9, 260, 299, 0, -1, 1.21, 0.25, 0.576, 1.362, 0.25, 0, 1.193, 0.51, 0], [1, 9, 260, 299, 0, -1, 1.21, 0.25, 0.576, 1.193, 0.51, 0, 1.06, 0.51, 0.505], [1, 9, 150, 173, 0, -1, 1.362, 0.25, 0, 1.21, 0.25, -0.625, 1.06, 0.51, -0.548], [1, 9, 150, 173, 0, -1, 1.362, 0.25, 0, 1.06, 0.51, -0.548, 1.193, 0.51, 0], [1, 9, 95, 109, 0, -1, 1.21, 0.25, -0.625, 0.788, 0.25, -1.111, 0.69, 0.51, -0.973], [1, 9, 95, 109, 0, -1, 1.21, 0.25, -0.625, 0.69, 0.51, -0.973, 1.06, 0.51, -0.548], [1, 10, 60, 69, 0, -1, 0.788, 0.25, -1.111, 0.19, 0.25, -1.348, 0.167, 0.51, -1.182], [1, 10, 60, 69, 0, -1, 0.788, 0.25, -1.111, 0.167, 0.51, -1.182, 0.69, 0.51, -0.973], [1, 10, 60, 69, 0, -1, 0.19, 0.25, -1.348, -0.19, 0.25, -1.348, -0.167, 0.51, -1.182], [1, 10, 60, 69, 0, -1, 0.19, 0.25, -1.348, -0.167, 0.51, -1.182, 0.167, 0.51, -1.182], [1, 10, 60, 69, 0, -1, -0.19, 0.25, -1.348, -0.788, 0.25, -1.111, -0.69, 0.51, -0.973], [1, 10, 60, 69, 0, -1, -0.19, 0.25, -1.348, -0.69, 0.51, -0.973, -0.167, 0.51, -1.182], [1, 9, 95, 109, 0, -1, -0.788, 0.25, -1.111, -1.21, 0.25, -0.625, -1.06, 0.51, -0.548], [1, 9, 95, 109, 0, -1, -0.788, 0.25, -1.111, -1.06, 0.51, -0.548, -0.69, 0.51, -0.973], [1, 9, 150, 173, 0, -1, -1.21, 0.25, -0.625, -1.362, 0.25, 0, -1.193, 0.51, 0], [1, 9, 150, 173, 0, -1, -1.21, 0.25, -0.625, -1.193, 0.51, 0, -1.06, 0.51, -0.548], [1, 9, 260, 299, 0, -1, -1.362, 0.25, 0, -1.21, 0.25, 0.576, -1.06, 0.51, 0.505], [1, 9, 260, 299, 0, -1, -1.362, 0.25, 0, -1.06, 0.51, 0.505, -1.193, 0.51, 0], [1, 2, 448, 515, 0, -1, -1.21, 0.25, 0.576, -0.788, 0.25, 1.024, -0.69, 0.51, 0.897], [1, 2, 448, 515, 0, -1, -1.21, 0.25, 0.576, -0.69, 0.51, 0.897, -1.06, 0.51, 0.505], [1, 2, 470, 541, 0, -1, -0.788, 0.25, 1.024, -0.19, 0.25, 1.243, -0.167, 0.51, 1.089], [1, 2, 470, 541, 0, -1, -0.788, 0.25, 1.024, -0.167, 0.51, 1.089, -0.69, 0.51, 0.897], [1, 2, 470, 541, 0, -1, -0.19, 0.25, 1.243, 0.19, 0.25, 1.243, 0.167, 0.51, 1.089], [1, 2, 470, 541, 0, -1, -0.19, 0.25, 1.243, 0.167, 0.51, 1.089, -0.167, 0.51, 1.089], [1, 2, 376, 433, 0, -1, 0.167, 0.51, 1.089, 0.69, 0.51, 0.897, 0.472, 0.67, 0.613], [1, 2, 376, 433, 0, -1, 0.167, 0.51, 1.089, 0.472, 0.67, 0.613, 0.114, 0.67, 0.745], [1, 2, 358, 412, 0, -1, 0.69, 0.51, 0.897, 1.06, 0.51, 0.505, 0.725, 0.67, 0.345], [1, 2, 358, 412, 0, -1, 0.69, 0.51, 0.897, 0.725, 0.67, 0.345, 0.472, 0.67, 0.613], [1, 9, 208, 239, 0, -1, 1.06, 0.51, 0.505, 1.193, 0.51, 0, 0.816, 0.67, 0], [1, 9, 208, 239, 0, -1, 1.06, 0.51, 0.505, 0.816, 0.67, 0, 0.725, 0.67, 0.345], [1, 9, 120, 138, 0, -1, 1.193, 0.51, 0, 1.06, 0.51, -0.548, 0.725, 0.67, -0.375], [1, 9, 120, 138, 0, -1, 1.193, 0.51, 0, 0.725, 0.67, -0.375, 0.816, 0.67, 0], [1, 9, 76, 87, 0, -1, 1.06, 0.51, -0.548, 0.69, 0.51, -0.973, 0.472, 0.67, -0.666], [1, 9, 76, 87, 0, -1, 1.06, 0.51, -0.548, 0.472, 0.67, -0.666, 0.725, 0.67, -0.375], [1, 10, 48, 55, 0, -1, 0.69, 0.51, -0.973, 0.167, 0.51, -1.182, 0.114, 0.67, -0.808], [1, 10, 48, 55, 0, -1, 0.69, 0.51, -0.973, 0.114, 0.67, -0.808, 0.472, 0.67, -0.666], [1, 10, 48, 55, 0, -1, 0.167, 0.51, -1.182, -0.167, 0.51, -1.182, -0.114, 0.67, -0.808], [1, 10, 48, 55, 0, -1, 0.167, 0.51, -1.182, -0.114, 0.67, -0.808, 0.114, 0.67, -0.808], [1, 10, 48, 55, 0, -1, -0.167, 0.51, -1.182, -0.69, 0.51, -0.973, -0.472, 0.67, -0.666], [1, 10, 48, 55, 0, -1, -0.167, 0.51, -1.182, -0.472, 0.67, -0.666, -0.114, 0.67, -0.808], [1, 9, 76, 87, 0, -1, -0.69, 0.51, -0.973, -1.06, 0.51, -0.548, -0.725, 0.67, -0.375], [1, 9, 76, 87, 0, -1, -0.69, 0.51, -0.973, -0.725, 0.67, -0.375, -0.472, 0.67, -0.666], [1, 9, 120, 138, 0, -1, -1.06, 0.51, -0.548, -1.193, 0.51, 0, -0.816, 0.67, 0], [1, 9, 120, 138, 0, -1, -1.06, 0.51, -0.548, -0.816, 0.67, 0, -0.725, 0.67, -0.375], [1, 9, 208, 239, 0, -1, -1.193, 0.51, 0, -1.06, 0.51, 0.505, -0.725, 0.67, 0.345], [1, 9, 208, 239, 0, -1, -1.193, 0.51, 0, -0.725, 0.67, 0.345, -0.816, 0.67, 0], [1, 2, 358, 412, 0, -1, -1.06, 0.51, 0.505, -0.69, 0.51, 0.897, -0.472, 0.67, 0.613], [1, 2, 358, 412, 0, -1, -1.06, 0.51, 0.505, -0.472, 0.67, 0.613, -0.725, 0.67, 0.345], [1, 2, 376, 433, 0, -1, -0.69, 0.51, 0.897, -0.167, 0.51, 1.089, -0.114, 0.67, 0.745], [1, 2, 376, 433, 0, -1, -0.69, 0.51, 0.897, -0.114, 0.67, 0.745, -0.472, 0.67, 0.613], [1, 2, 376, 433, 0, -1, -0.167, 0.51, 1.089, 0.167, 0.51, 1.089, 0.114, 0.67, 0.745], [1, 2, 376, 433, 0, -1, -0.167, 0.51, 1.089, 0.114, 0.67, 0.745, -0.114, 0.67, 0.745], [1, 11, 40, 46, 0, -1, 0.174, 0.02, 1.136, 0.72, 0.02, 0.935, -0.72, 0.02, 0.935], [1, 11, 40, 46, 0, -1, 0.174, 0.02, 1.136, -0.72, 0.02, 0.935, -0.174, 0.02, 1.136], [1, 11, 40, 46, 0, -1, 0.72, 0.02, 0.935, 1.106, 0.02, 0.526, -1.106, 0.02, 0.526], [1, 11, 40, 46, 0, -1, 0.72, 0.02, 0.935, -1.106, 0.02, 0.526, -0.72, 0.02, 0.935], [1, 11, 40, 46, 0, -1, 1.106, 0.02, 0.526, 1.244, 0.02, 0, -1.244, 0.02, 0], [1, 11, 40, 46, 0, -1, 1.106, 0.02, 0.526, -1.244, 0.02, 0, -1.106, 0.02, 0.526], [1, 11, 40, 46, 0, -1, 1.244, 0.02, 0, 1.106, 0.02, -0.571, -1.106, 0.02, -0.571], [1, 11, 40, 46, 0, -1, 1.244, 0.02, 0, -1.106, 0.02, -0.571, -1.244, 0.02, 0], [1, 11, 40, 46, 0, -1, 1.106, 0.02, -0.571, 0.72, 0.02, -1.015, -0.72, 0.02, -1.015], [1, 11, 40, 46, 0, -1, 1.106, 0.02, -0.571, -0.72, 0.02, -1.015, -1.106, 0.02, -0.571], [1, 11, 40, 46, 0, -1, 0.72, 0.02, -1.015, 0.174, 0.02, -1.232, -0.174, 0.02, -1.232], [1, 11, 40, 46, 0, -1, 0.72, 0.02, -1.015, -0.174, 0.02, -1.232, -0.72, 0.02, -1.015], [1, 12, 45, 52, 0, -1, 0.114, 0.67, 0.745, 0.472, 0.67, 0.613, -0.472, 0.67, 0.613], [1, 12, 45, 52, 0, -1, 0.114, 0.67, 0.745, -0.472, 0.67, 0.613, -0.114, 0.67, 0.745], [1, 12, 45, 52, 0, -1, 0.472, 0.67, 0.613, 0.725, 0.67, 0.345, -0.725, 0.67, 0.345], [1, 12, 45, 52, 0, -1, 0.472, 0.67, 0.613, -0.725, 0.67, 0.345, -0.472, 0.67, 0.613], [1, 12, 45, 52, 0, -1, 0.725, 0.67, 0.345, 0.816, 0.67, 0, -0.816, 0.67, 0], [1, 12, 45, 52, 0, -1, 0.725, 0.67, 0.345, -0.816, 0.67, 0, -0.725, 0.67, 0.345], [1, 12, 45, 52, 0, -1, 0.816, 0.67, 0, 0.725, 0.67, -0.375, -0.725, 0.67, -0.375], [1, 12, 45, 52, 0, -1, 0.816, 0.67, 0, -0.725, 0.67, -0.375, -0.816, 0.67, 0], [1, 12, 45, 52, 0, -1, 0.725, 0.67, -0.375, 0.472, 0.67, -0.666, -0.472, 0.67, -0.666], [1, 12, 45, 52, 0, -1, 0.725, 0.67, -0.375, -0.472, 0.67, -0.666, -0.725, 0.67, -0.375], [1, 12, 45, 52, 0, -1, 0.472, 0.67, -0.666, 0.114, 0.67, -0.808, -0.114, 0.67, -0.808], [1, 12, 45, 52, 0, -1, 0.472, 0.67, -0.666, -0.114, 0.67, -0.808, -0.472, 0.67, -0.666], [1, 2, 170, 260, 1, -1, 0.34, 0.31, 1.96, 1.6, 0.31, 0.68, 1.24, 0.665, 0.2], [1, 2, 170, 260, 1, -1, 0.34, 0.31, 1.96, 1.24, 0.665, 0.2, 0.34, 0.64, 1.12], [1, 2, 170, 260, 1, -1, 0.34, 0.06, 1.4, 1.4, 0.06, 0.36, 1.6, 0.31, 0.68], [1, 2, 170, 260, 1, -1, 0.34, 0.06, 1.4, 1.6, 0.31, 0.68, 0.34, 0.31, 1.96], [1, 2, 170, 260, 1, -1, -1.6, 0.31, 0.68, -0.34, 0.31, 1.96, -0.34, 0.64, 1.12], [1, 2, 170, 260, 1, -1, -1.6, 0.31, 0.68, -0.34, 0.64, 1.12, -1.24, 0.665, 0.2], [1, 2, 170, 260, 1, -1, -1.4, 0.06, 0.36, -0.34, 0.06, 1.4, -0.34, 0.31, 1.96], [1, 2, 170, 260, 1, -1, -1.4, 0.06, 0.36, -0.34, 0.31, 1.96, -1.6, 0.31, 0.68], [2, 13, 486, 559, 0, -1, -0.3, -0.21, 0.55, 0.3, -0.21, 0.55, 0.3, 0.23, 0.55], [2, 13, 486, 559, 0, -1, -0.3, -0.21, 0.55, 0.3, 0.23, 0.55, -0.3, 0.23, 0.55], [1, 14, 120, 138, 0, -1, -0.8, 0.69, 0.08, -0.2, 0.69, 0.08, -0.26, 1.24, 0.02], [1, 14, 120, 138, 0, -1, -0.8, 0.69, 0.08, -0.26, 1.24, 0.02, -0.74, 1.24, 0.02], [1, 14, 120, 138, 0, -1, -0.2, 0.69, 0.08, -0.2, 0.69, -0.52, -0.26, 1.24, -0.46], [1, 14, 120, 138, 0, -1, -0.2, 0.69, 0.08, -0.26, 1.24, -0.46, -0.26, 1.24, 0.02], [1, 14, 120, 138, 0, -1, -0.2, 0.69, -0.52, -0.8, 0.69, -0.52, -0.74, 1.24, -0.46], [1, 14, 120, 138, 0, -1, -0.2, 0.69, -0.52, -0.74, 1.24, -0.46, -0.26, 1.24, -0.46], [1, 14, 120, 138, 0, -1, -0.8, 0.69, -0.52, -0.8, 0.69, 0.08, -0.74, 1.24, 0.02], [1, 14, 120, 138, 0, -1, -0.8, 0.69, -0.52, -0.74, 1.24, 0.02, -0.74, 1.24, -0.46], [1, 14, 60, 69, 0, -1, -0.74, 1.24, 0.02, -0.26, 1.24, 0.02, -0.26, 1.24, -0.46], [1, 14, 60, 69, 0, -1, -0.74, 1.24, 0.02, -0.26, 1.24, -0.46, -0.74, 1.24, -0.46]], modules: [[0, "engine", 0, 0.845, -2.306, 0.775, 0.352, 0.818, 180], [0, "trans", 0, 0.704, -3.46, 0.75, 0.23, 0.21, 140], [0, "fuel", 0.6, 0.704, 2.232, 0.25, 0.23, 0.45, 100], [0, "driver", 0, 0.768, 2.158, 0.3, 0.32, 0.425, 70], [1, "gunner", 0.495, 0.22, 0.25, 0.23, 0.3, 0.275, 70], [1, "commander", -0.495, 0.36, -0.5, 0.23, 0.275, 0.25, 70], [1, "breech", 0, 0.34, 0.75, 0.2, 0.17, 0.525, 130], [1, "ring", 0, -0.02, 0, 0.9, 0.05, 0.9, 130], [0, "ammo", 0, 0.538, -0.1, 0.75, 0.15, 0.75, 120], [1, "optics", 0.6, 0.74, 0.55, 0.15, 0.1, 0.18, 45], [1, "optics", -0.02, 0.83, -0.3, 0.14, 0.15, 0.14, 45]], track: { x: 1.27, w: 0.58, z0: -3.07, z1: 3.12, r: 0.345 } }, rampart: { half: [1.88, 0.7, 4.08], cy: 1.12, muzzle: 5.62, height: 3.05, wheeled: false, turret: [0, 1.72, 0.15], gun: [0, 2.1, 1], eraN: 10, kitEra: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], baseEra: [], zones: ["TF", "SK", "UFP", "HB", "LFP", "HT", "HR", "HS", "TS", "TB", "TT", "TR", "GM", "CUP"], armor: [[1, 0, 130, 380, 2, 0, 0.739, 0.584, 1.515, 1.199, 0.604, 1.095, 0.959, 0.824, 0.655], [1, 0, 130, 380, 2, 0, 0.739, 0.584, 1.515, 0.959, 0.824, 0.655, 0.639, 0.794, 0.895], [1, 0, 130, 380, 2, 1, 1.208, 0.602, 1.095, 1.488, 0.622, 0.715, 1.168, 0.862, 0.395], [1, 0, 130, 380, 2, 1, 1.208, 0.602, 1.095, 1.168, 0.862, 0.395, 0.968, 0.822, 0.655], [0, 1, 130, 380, 2, 2, 1.94, 0.72, 3.2, 1.94, 0.72, 1.68, 1.94, 1.44, 1.68], [0, 1, 130, 380, 2, 2, 1.94, 0.72, 3.2, 1.94, 1.44, 1.68, 1.94, 1.5, 3.2], [0, 1, 130, 380, 2, 3, 1.94, 0.72, 1.6, 1.94, 0.72, 0.12, 1.94, 1.56, 0.12], [0, 1, 130, 380, 2, 3, 1.94, 0.72, 1.6, 1.94, 1.56, 0.12, 1.94, 1.56, 1.6], [0, 2, 130, 380, 2, 4, 0.06, 1.393, 3.878, 1, 1.393, 3.878, 1, 1.553, 3.118], [0, 2, 130, 380, 2, 4, 0.06, 1.393, 3.878, 1, 1.553, 3.118, 0.06, 1.553, 3.118], [1, 0, 130, 380, 2, 5, -1.203, 0.602, 1.099, -0.743, 0.582, 1.519, -0.643, 0.792, 0.899], [1, 0, 130, 380, 2, 5, -1.203, 0.602, 1.099, -0.643, 0.792, 0.899, -0.963, 0.822, 0.659], [1, 0, 130, 380, 2, 6, -1.492, 0.619, 0.718, -1.212, 0.599, 1.098, -0.972, 0.819, 0.658], [1, 0, 130, 380, 2, 6, -1.492, 0.619, 0.718, -0.972, 0.819, 0.658, -1.172, 0.859, 0.398], [0, 1, 130, 380, 2, 7, -1.94, 0.72, 1.68, -1.94, 0.72, 3.2, -1.94, 1.5, 3.2], [0, 1, 130, 380, 2, 7, -1.94, 0.72, 1.68, -1.94, 1.5, 3.2, -1.94, 1.44, 1.68], [0, 1, 130, 380, 2, 8, -1.94, 0.72, 0.12, -1.94, 0.72, 1.6, -1.94, 1.56, 1.6], [0, 1, 130, 380, 2, 8, -1.94, 0.72, 0.12, -1.94, 1.56, 1.6, -1.94, 1.56, 0.12], [0, 2, 130, 380, 2, 9, -1, 1.393, 3.878, -0.06, 1.393, 3.878, -0.06, 1.553, 3.118], [0, 2, 130, 380, 2, 9, -1, 1.393, 3.878, -0.06, 1.553, 3.118, -1, 1.553, 3.118], [0, 3, 35, 40, 0, -1, -1.02, 0.5, -3.86, 1.02, 0.5, -3.86, 1.02, 0.48, 3.2], [0, 3, 35, 40, 0, -1, -1.02, 0.5, -3.86, 1.02, 0.48, 3.2, -1.02, 0.48, 3.2], [0, 4, 363, 417, 0, -1, -1.02, 0.48, 3.2, 1.02, 0.48, 3.2, 1.02, 1.1, 4.08], [0, 4, 363, 417, 0, -1, -1.02, 0.48, 3.2, 1.02, 1.1, 4.08, -1.02, 1.1, 4.08], [0, 2, 644, 741, 0, -1, -1.02, 1.1, 4.08, 1.02, 1.1, 4.08, 1.02, 1.28, 3.98], [0, 2, 644, 741, 0, -1, -1.02, 1.1, 4.08, 1.02, 1.28, 3.98, -1.02, 1.28, 3.98], [0, 2, 210, 241, 0, -1, -1.7, 1.28, 3.98, 1.7, 1.28, 3.98, 1.7, 1.685, 2.05], [0, 2, 210, 241, 0, -1, -1.7, 1.28, 3.98, 1.7, 1.685, 2.05, -1.7, 1.685, 2.05], [0, 5, 38, 44, 0, -1, -1.7, 1.685, 2.05, 1.7, 1.685, 2.05, 1.7, 1.7, -2.1], [0, 5, 38, 44, 0, -1, -1.7, 1.685, 2.05, 1.7, 1.7, -2.1, -1.7, 1.7, -2.1], [0, 5, 30, 35, 0, -1, -1.7, 1.78, -2.25, 1.7, 1.78, -2.25, 1.7, 1.78, -3.86], [0, 5, 30, 35, 0, -1, -1.7, 1.78, -2.25, 1.7, 1.78, -3.86, -1.7, 1.78, -3.86], [0, 6, 60, 69, 0, -1, -1.02, 1.78, -3.86, 1.02, 1.78, -3.86, 1.02, 1.6, -4.06], [0, 6, 60, 69, 0, -1, -1.02, 1.78, -3.86, 1.02, 1.6, -4.06, -1.02, 1.6, -4.06], [0, 6, 60, 69, 0, -1, -1.02, 1.6, -4.06, 1.02, 1.6, -4.06, 1.02, 0.92, -4.02], [0, 6, 60, 69, 0, -1, -1.02, 1.6, -4.06, 1.02, 0.92, -4.02, -1.02, 0.92, -4.02], [0, 6, 55, 63, 0, -1, -1.02, 0.92, -4.02, 1.02, 0.92, -4.02, 1.02, 0.5, -3.86], [0, 6, 55, 63, 0, -1, -1.02, 0.92, -4.02, 1.02, 0.5, -3.86, -1.02, 0.5, -3.86], [0, 7, 95, 109, 0, -1, 1.7, 1.06, 3.3, 1.7, 1.06, -3.9, 1.7, 1.7, -3.9], [0, 7, 95, 109, 0, -1, 1.7, 1.06, 3.3, 1.7, 1.7, -3.9, 1.7, 1.66, 2.05], [0, 7, 95, 109, 0, -1, 1.7, 1.06, 3.3, 1.7, 1.66, 2.05, 1.7, 1.42, 3.3], [0, 7, 95, 109, 0, -1, -1.7, 1.42, 3.3, -1.7, 1.66, 2.05, -1.7, 1.7, -3.9], [0, 7, 95, 109, 0, -1, -1.7, 1.42, 3.3, -1.7, 1.7, -3.9, -1.7, 1.06, -3.9], [0, 7, 95, 109, 0, -1, -1.7, 1.42, 3.3, -1.7, 1.06, -3.9, -1.7, 1.06, 3.3], [0, 7, 85, 98, 0, -1, 1.02, 0.48, 3.2, 1.02, 0.5, -3.8, 1.02, 1.06, -4], [0, 7, 85, 98, 0, -1, 1.02, 0.48, 3.2, 1.02, 1.06, -4, 1.02, 1.06, 4], [0, 7, 85, 98, 0, -1, -1.02, 1.06, 4, -1.02, 1.06, -4, -1.02, 0.5, -3.8], [0, 7, 85, 98, 0, -1, -1.02, 1.06, 4, -1.02, 0.5, -3.8, -1.02, 0.48, 3.2], [0, 1, 75, 230, 1, -1, 1.85, 0.58, 3.26, 1.85, 0.58, -0.9, 1.85, 1.62, -0.9], [0, 1, 75, 230, 1, -1, 1.85, 0.58, 3.26, 1.85, 1.62, -0.9, 1.85, 1.62, 3.26], [0, 1, 75, 230, 1, -1, -1.85, 0.58, -0.9, -1.85, 0.58, 3.26, -1.85, 1.62, 3.26], [0, 1, 75, 230, 1, -1, -1.85, 0.58, -0.9, -1.85, 1.62, 3.26, -1.85, 1.62, -0.9], [0, 1, 55, 140, 1, -1, 1.85, 0.58, -0.9, 1.85, 0.58, -3.05, 1.85, 1.62, -3.05], [0, 1, 55, 140, 1, -1, 1.85, 0.58, -0.9, 1.85, 1.62, -3.05, 1.85, 1.62, -0.9], [0, 1, 55, 140, 1, -1, -1.85, 0.58, -3.05, -1.85, 0.58, -0.9, -1.85, 1.62, -0.9], [0, 1, 55, 140, 1, -1, -1.85, 0.58, -3.05, -1.85, 1.62, -0.9, -1.85, 1.62, -3.05], [0, 2, 672, 773, 0, -1, 1.02, 1.06, 3.3, 1.7, 1.06, 3.3, 1.7, 1.42, 3.3], [0, 2, 672, 773, 0, -1, 1.02, 1.06, 3.3, 1.7, 1.42, 3.3, 1.02, 1.42, 3.3], [0, 6, 60, 69, 0, -1, 1.02, 1.06, -3.95, 1.7, 1.06, -3.95, 1.7, 1.76, -3.95], [0, 6, 60, 69, 0, -1, 1.02, 1.06, -3.95, 1.7, 1.76, -3.95, 1.02, 1.76, -3.95], [0, 2, 672, 773, 0, -1, -1.7, 1.06, 3.3, -1.02, 1.06, 3.3, -1.02, 1.42, 3.3], [0, 2, 672, 773, 0, -1, -1.7, 1.06, 3.3, -1.02, 1.42, 3.3, -1.7, 1.42, 3.3], [0, 6, 60, 69, 0, -1, -1.7, 1.06, -3.95, -1.02, 1.06, -3.95, -1.02, 1.76, -3.95], [0, 6, 60, 69, 0, -1, -1.7, 1.06, -3.95, -1.02, 1.76, -3.95, -1.7, 1.76, -3.95], [1, 0, 378, 435, 0, -1, 0.42, 0.04, 1.05, 0.74, 0.04, 1.45, 0.78, 0.255, 1.87], [1, 0, 378, 435, 0, -1, 0.42, 0.04, 1.05, 0.78, 0.255, 1.87, 0.42, 0.25, 1.1], [1, 0, 477, 549, 0, -1, 0.74, 0.04, 1.45, 1.16, 0.04, 1, 1.32, 0.26, 1.31], [1, 0, 477, 549, 0, -1, 0.74, 0.04, 1.45, 1.32, 0.26, 1.31, 0.78, 0.255, 1.87], [1, 0, 504, 580, 0, -1, 1.16, 0.04, 1, 1.42, 0.04, 0.6, 1.66, 0.27, 0.83], [1, 0, 504, 580, 0, -1, 1.16, 0.04, 1, 1.66, 0.27, 0.83, 1.32, 0.26, 1.31], [1, 0, 423, 486, 0, -1, 1.42, 0.04, 0.6, 1.42, 0.04, -0.1, 1.64, 0.27, 0.07], [1, 0, 423, 486, 0, -1, 1.42, 0.04, 0.6, 1.64, 0.27, 0.07, 1.66, 0.27, 0.83], [1, 8, 207, 238, 0, -1, 1.42, 0.04, -0.1, 1.32, 0.05, -1.07, 1.5, 0.27, -1.07], [1, 8, 207, 238, 0, -1, 1.42, 0.04, -0.1, 1.5, 0.27, -1.07, 1.64, 0.27, 0.07], [1, 8, 144, 166, 0, -1, 1.32, 0.05, -1.07, 1.08, 0.08, -1.2, 1.18, 0.28, -1.2], [1, 8, 144, 166, 0, -1, 1.32, 0.05, -1.07, 1.18, 0.28, -1.2, 1.5, 0.27, -1.07], [1, 8, 117, 135, 0, -1, 1.08, 0.08, -1.2, 1.02, 0.26, -2.4, 1.14, 0.36, -2.43], [1, 8, 117, 135, 0, -1, 1.08, 0.08, -1.2, 1.14, 0.36, -2.43, 1.18, 0.28, -1.2], [1, 8, 99, 114, 0, -1, 1.02, 0.26, -2.4, 0.66, 0.3, -3.13, 0.74, 0.38, -3.21], [1, 8, 99, 114, 0, -1, 1.02, 0.26, -2.4, 0.74, 0.38, -3.21, 1.14, 0.36, -2.43], [1, 8, 99, 114, 0, -1, 0.66, 0.3, -3.13, -0.66, 0.3, -3.13, -0.74, 0.38, -3.21], [1, 8, 99, 114, 0, -1, 0.66, 0.3, -3.13, -0.74, 0.38, -3.21, 0.74, 0.38, -3.21], [1, 8, 99, 114, 0, -1, -0.66, 0.3, -3.13, -1.02, 0.26, -2.4, -1.14, 0.36, -2.43], [1, 8, 99, 114, 0, -1, -0.66, 0.3, -3.13, -1.14, 0.36, -2.43, -0.74, 0.38, -3.21], [1, 8, 117, 135, 0, -1, -1.02, 0.26, -2.4, -1.08, 0.08, -1.2, -1.18, 0.28, -1.2], [1, 8, 117, 135, 0, -1, -1.02, 0.26, -2.4, -1.18, 0.28, -1.2, -1.14, 0.36, -2.43], [1, 8, 144, 166, 0, -1, -1.08, 0.08, -1.2, -1.32, 0.05, -1.07, -1.5, 0.27, -1.07], [1, 8, 144, 166, 0, -1, -1.08, 0.08, -1.2, -1.5, 0.27, -1.07, -1.18, 0.28, -1.2], [1, 8, 207, 238, 0, -1, -1.32, 0.05, -1.07, -1.42, 0.04, -0.1, -1.64, 0.27, 0.07], [1, 8, 207, 238, 0, -1, -1.32, 0.05, -1.07, -1.64, 0.27, 0.07, -1.5, 0.27, -1.07], [1, 0, 423, 486, 0, -1, -1.42, 0.04, -0.1, -1.42, 0.04, 0.6, -1.66, 0.27, 0.83], [1, 0, 423, 486, 0, -1, -1.42, 0.04, -0.1, -1.66, 0.27, 0.83, -1.64, 0.27, 0.07], [1, 0, 504, 580, 0, -1, -1.42, 0.04, 0.6, -1.16, 0.04, 1, -1.32, 0.26, 1.31], [1, 0, 504, 580, 0, -1, -1.42, 0.04, 0.6, -1.32, 0.26, 1.31, -1.66, 0.27, 0.83], [1, 0, 477, 549, 0, -1, -1.16, 0.04, 1, -0.74, 0.04, 1.45, -0.78, 0.255, 1.87], [1, 0, 477, 549, 0, -1, -1.16, 0.04, 1, -0.78, 0.255, 1.87, -1.32, 0.26, 1.31], [1, 0, 378, 435, 0, -1, -0.74, 0.04, 1.45, -0.42, 0.04, 1.05, -0.42, 0.25, 1.1], [1, 0, 378, 435, 0, -1, -0.74, 0.04, 1.45, -0.42, 0.25, 1.1, -0.78, 0.255, 1.87], [1, 0, 378, 435, 0, -1, -0.42, 0.04, 1.05, 0.42, 0.04, 1.05, 0.42, 0.25, 1.1], [1, 0, 378, 435, 0, -1, -0.42, 0.04, 1.05, 0.42, 0.25, 1.1, -0.42, 0.25, 1.1], [1, 0, 420, 483, 0, -1, 0.42, 0.25, 1.1, 0.78, 0.255, 1.87, 0.72, 0.5, 1.49], [1, 0, 420, 483, 0, -1, 0.42, 0.25, 1.1, 0.72, 0.5, 1.49, 0.42, 0.5, 1.05], [1, 0, 530, 610, 0, -1, 0.78, 0.255, 1.87, 1.32, 0.26, 1.31, 1.18, 0.52, 1.07], [1, 0, 530, 610, 0, -1, 0.78, 0.255, 1.87, 1.18, 0.52, 1.07, 0.72, 0.5, 1.49], [1, 0, 560, 644, 0, -1, 1.32, 0.26, 1.31, 1.66, 0.27, 0.83, 1.46, 0.54, 0.69], [1, 0, 560, 644, 0, -1, 1.32, 0.26, 1.31, 1.46, 0.54, 0.69, 1.18, 0.52, 1.07], [1, 0, 470, 541, 0, -1, 1.66, 0.27, 0.83, 1.64, 0.27, 0.07, 1.48, 0.56, 0.05], [1, 0, 470, 541, 0, -1, 1.66, 0.27, 0.83, 1.48, 0.56, 0.05, 1.46, 0.54, 0.69], [1, 8, 230, 265, 0, -1, 1.64, 0.27, 0.07, 1.5, 0.27, -1.07, 1.4, 0.6, -1.07], [1, 8, 230, 265, 0, -1, 1.64, 0.27, 0.07, 1.4, 0.6, -1.07, 1.48, 0.56, 0.05], [1, 8, 160, 184, 0, -1, 1.5, 0.27, -1.07, 1.18, 0.28, -1.2, 1.14, 0.62, -1.2], [1, 8, 160, 184, 0, -1, 1.5, 0.27, -1.07, 1.14, 0.62, -1.2, 1.4, 0.6, -1.07], [1, 8, 130, 150, 0, -1, 1.18, 0.28, -1.2, 1.14, 0.36, -2.43, 1.1, 0.64, -2.39], [1, 8, 130, 150, 0, -1, 1.18, 0.28, -1.2, 1.1, 0.64, -2.39, 1.14, 0.62, -1.2], [1, 8, 110, 126, 0, -1, 1.14, 0.36, -2.43, 0.74, 0.38, -3.21, 0.72, 0.62, -3.17], [1, 8, 110, 126, 0, -1, 1.14, 0.36, -2.43, 0.72, 0.62, -3.17, 1.1, 0.64, -2.39], [1, 8, 110, 126, 0, -1, 0.74, 0.38, -3.21, -0.74, 0.38, -3.21, -0.72, 0.62, -3.17], [1, 8, 110, 126, 0, -1, 0.74, 0.38, -3.21, -0.72, 0.62, -3.17, 0.72, 0.62, -3.17], [1, 8, 110, 126, 0, -1, -0.74, 0.38, -3.21, -1.14, 0.36, -2.43, -1.1, 0.64, -2.39], [1, 8, 110, 126, 0, -1, -0.74, 0.38, -3.21, -1.1, 0.64, -2.39, -0.72, 0.62, -3.17], [1, 8, 130, 150, 0, -1, -1.14, 0.36, -2.43, -1.18, 0.28, -1.2, -1.14, 0.62, -1.2], [1, 8, 130, 150, 0, -1, -1.14, 0.36, -2.43, -1.14, 0.62, -1.2, -1.1, 0.64, -2.39], [1, 8, 160, 184, 0, -1, -1.18, 0.28, -1.2, -1.5, 0.27, -1.07, -1.4, 0.6, -1.07], [1, 8, 160, 184, 0, -1, -1.18, 0.28, -1.2, -1.4, 0.6, -1.07, -1.14, 0.62, -1.2], [1, 8, 230, 265, 0, -1, -1.5, 0.27, -1.07, -1.64, 0.27, 0.07, -1.48, 0.56, 0.05], [1, 8, 230, 265, 0, -1, -1.5, 0.27, -1.07, -1.48, 0.56, 0.05, -1.4, 0.6, -1.07], [1, 0, 470, 541, 0, -1, -1.64, 0.27, 0.07, -1.66, 0.27, 0.83, -1.46, 0.54, 0.69], [1, 0, 470, 541, 0, -1, -1.64, 0.27, 0.07, -1.46, 0.54, 0.69, -1.48, 0.56, 0.05], [1, 0, 560, 644, 0, -1, -1.66, 0.27, 0.83, -1.32, 0.26, 1.31, -1.18, 0.52, 1.07], [1, 0, 560, 644, 0, -1, -1.66, 0.27, 0.83, -1.18, 0.52, 1.07, -1.46, 0.54, 0.69], [1, 0, 530, 610, 0, -1, -1.32, 0.26, 1.31, -0.78, 0.255, 1.87, -0.72, 0.5, 1.49], [1, 0, 530, 610, 0, -1, -1.32, 0.26, 1.31, -0.72, 0.5, 1.49, -1.18, 0.52, 1.07], [1, 0, 420, 483, 0, -1, -0.78, 0.255, 1.87, -0.42, 0.25, 1.1, -0.42, 0.5, 1.05], [1, 0, 420, 483, 0, -1, -0.78, 0.255, 1.87, -0.42, 0.5, 1.05, -0.72, 0.5, 1.49], [1, 0, 420, 483, 0, -1, -0.42, 0.25, 1.1, 0.42, 0.25, 1.1, 0.42, 0.5, 1.05], [1, 0, 420, 483, 0, -1, -0.42, 0.25, 1.1, 0.42, 0.5, 1.05, -0.42, 0.5, 1.05], [1, 0, 344, 396, 0, -1, 0.42, 0.5, 1.05, 0.72, 0.5, 1.49, 0.62, 0.71, 0.87], [1, 0, 344, 396, 0, -1, 0.42, 0.5, 1.05, 0.62, 0.71, 0.87, 0.42, 0.7, 0.77], [1, 0, 435, 500, 0, -1, 0.72, 0.5, 1.49, 1.18, 0.52, 1.07, 0.94, 0.74, 0.63], [1, 0, 435, 500, 0, -1, 0.72, 0.5, 1.49, 0.94, 0.74, 0.63, 0.62, 0.71, 0.87], [1, 0, 459, 528, 0, -1, 1.18, 0.52, 1.07, 1.46, 0.54, 0.69, 1.14, 0.78, 0.37], [1, 0, 459, 528, 0, -1, 1.18, 0.52, 1.07, 1.14, 0.78, 0.37, 0.94, 0.74, 0.63], [1, 0, 385, 443, 0, -1, 1.46, 0.54, 0.69, 1.48, 0.56, 0.05, 1.2, 0.83, -0.05], [1, 0, 385, 443, 0, -1, 1.46, 0.54, 0.69, 1.2, 0.83, -0.05, 1.14, 0.78, 0.37], [1, 8, 189, 217, 0, -1, 1.48, 0.56, 0.05, 1.4, 0.6, -1.07, 1.16, 0.865, -1.07], [1, 8, 189, 217, 0, -1, 1.48, 0.56, 0.05, 1.16, 0.865, -1.07, 1.2, 0.83, -0.05], [1, 8, 131, 151, 0, -1, 1.4, 0.6, -1.07, 1.14, 0.62, -1.2, 0.98, 0.865, -1.2], [1, 8, 131, 151, 0, -1, 1.4, 0.6, -1.07, 0.98, 0.865, -1.2, 1.16, 0.865, -1.07], [1, 8, 107, 123, 0, -1, 1.14, 0.62, -1.2, 1.1, 0.64, -2.39, 0.96, 0.84, -2.33], [1, 8, 107, 123, 0, -1, 1.14, 0.62, -1.2, 0.96, 0.84, -2.33, 0.98, 0.865, -1.2], [1, 8, 90, 104, 0, -1, 1.1, 0.64, -2.39, 0.72, 0.62, -3.17, 0.64, 0.78, -3.11], [1, 8, 90, 104, 0, -1, 1.1, 0.64, -2.39, 0.64, 0.78, -3.11, 0.96, 0.84, -2.33], [1, 8, 90, 104, 0, -1, 0.72, 0.62, -3.17, -0.72, 0.62, -3.17, -0.64, 0.78, -3.11], [1, 8, 90, 104, 0, -1, 0.72, 0.62, -3.17, -0.64, 0.78, -3.11, 0.64, 0.78, -3.11], [1, 8, 90, 104, 0, -1, -0.72, 0.62, -3.17, -1.1, 0.64, -2.39, -0.96, 0.84, -2.33], [1, 8, 90, 104, 0, -1, -0.72, 0.62, -3.17, -0.96, 0.84, -2.33, -0.64, 0.78, -3.11], [1, 8, 107, 123, 0, -1, -1.1, 0.64, -2.39, -1.14, 0.62, -1.2, -0.98, 0.865, -1.2], [1, 8, 107, 123, 0, -1, -1.1, 0.64, -2.39, -0.98, 0.865, -1.2, -0.96, 0.84, -2.33], [1, 8, 131, 151, 0, -1, -1.14, 0.62, -1.2, -1.4, 0.6, -1.07, -1.16, 0.865, -1.07], [1, 8, 131, 151, 0, -1, -1.14, 0.62, -1.2, -1.16, 0.865, -1.07, -0.98, 0.865, -1.2], [1, 8, 189, 217, 0, -1, -1.4, 0.6, -1.07, -1.48, 0.56, 0.05, -1.2, 0.83, -0.05], [1, 8, 189, 217, 0, -1, -1.4, 0.6, -1.07, -1.2, 0.83, -0.05, -1.16, 0.865, -1.07], [1, 0, 385, 443, 0, -1, -1.48, 0.56, 0.05, -1.46, 0.54, 0.69, -1.14, 0.78, 0.37], [1, 0, 385, 443, 0, -1, -1.48, 0.56, 0.05, -1.14, 0.78, 0.37, -1.2, 0.83, -0.05], [1, 0, 459, 528, 0, -1, -1.46, 0.54, 0.69, -1.18, 0.52, 1.07, -0.94, 0.74, 0.63], [1, 0, 459, 528, 0, -1, -1.46, 0.54, 0.69, -0.94, 0.74, 0.63, -1.14, 0.78, 0.37], [1, 0, 435, 500, 0, -1, -1.18, 0.52, 1.07, -0.72, 0.5, 1.49, -0.62, 0.71, 0.87], [1, 0, 435, 500, 0, -1, -1.18, 0.52, 1.07, -0.62, 0.71, 0.87, -0.94, 0.74, 0.63], [1, 0, 344, 396, 0, -1, -0.72, 0.5, 1.49, -0.42, 0.5, 1.05, -0.42, 0.7, 0.77], [1, 0, 344, 396, 0, -1, -0.72, 0.5, 1.49, -0.42, 0.7, 0.77, -0.62, 0.71, 0.87], [1, 0, 344, 396, 0, -1, -0.42, 0.5, 1.05, 0.42, 0.5, 1.05, 0.42, 0.7, 0.77], [1, 0, 344, 396, 0, -1, -0.42, 0.5, 1.05, 0.42, 0.7, 0.77, -0.42, 0.7, 0.77], [1, 9, 45, 52, 0, -1, 0.42, 0.04, 1.05, 0.74, 0.04, 1.45, -0.74, 0.04, 1.45], [1, 9, 45, 52, 0, -1, 0.42, 0.04, 1.05, -0.74, 0.04, 1.45, -0.42, 0.04, 1.05], [1, 9, 45, 52, 0, -1, 0.74, 0.04, 1.45, 1.16, 0.04, 1, -1.16, 0.04, 1], [1, 9, 45, 52, 0, -1, 0.74, 0.04, 1.45, -1.16, 0.04, 1, -0.74, 0.04, 1.45], [1, 9, 45, 52, 0, -1, 1.16, 0.04, 1, 1.42, 0.04, 0.6, -1.42, 0.04, 0.6], [1, 9, 45, 52, 0, -1, 1.16, 0.04, 1, -1.42, 0.04, 0.6, -1.16, 0.04, 1], [1, 9, 45, 52, 0, -1, 1.42, 0.04, 0.6, 1.42, 0.04, -0.1, -1.42, 0.04, -0.1], [1, 9, 45, 52, 0, -1, 1.42, 0.04, 0.6, -1.42, 0.04, -0.1, -1.42, 0.04, 0.6], [1, 9, 45, 52, 0, -1, 1.42, 0.04, -0.1, 1.32, 0.05, -1.07, -1.32, 0.05, -1.07], [1, 9, 45, 52, 0, -1, 1.42, 0.04, -0.1, -1.32, 0.05, -1.07, -1.42, 0.04, -0.1], [1, 9, 45, 52, 0, -1, 1.32, 0.05, -1.07, 1.08, 0.08, -1.2, -1.08, 0.08, -1.2], [1, 9, 45, 52, 0, -1, 1.32, 0.05, -1.07, -1.08, 0.08, -1.2, -1.32, 0.05, -1.07], [1, 9, 45, 52, 0, -1, 1.08, 0.08, -1.2, 1.02, 0.26, -2.4, -1.02, 0.26, -2.4], [1, 9, 45, 52, 0, -1, 1.08, 0.08, -1.2, -1.02, 0.26, -2.4, -1.08, 0.08, -1.2], [1, 9, 45, 52, 0, -1, 1.02, 0.26, -2.4, 0.66, 0.3, -3.13, -0.66, 0.3, -3.13], [1, 9, 45, 52, 0, -1, 1.02, 0.26, -2.4, -0.66, 0.3, -3.13, -1.02, 0.26, -2.4], [1, 10, 60, 69, 0, -1, 0.42, 0.7, 0.77, 0.62, 0.71, 0.87, -0.62, 0.71, 0.87], [1, 10, 60, 69, 0, -1, 0.42, 0.7, 0.77, -0.62, 0.71, 0.87, -0.42, 0.7, 0.77], [1, 10, 60, 69, 0, -1, 0.62, 0.71, 0.87, 0.94, 0.74, 0.63, -0.94, 0.74, 0.63], [1, 10, 60, 69, 0, -1, 0.62, 0.71, 0.87, -0.94, 0.74, 0.63, -0.62, 0.71, 0.87], [1, 10, 60, 69, 0, -1, 0.94, 0.74, 0.63, 1.14, 0.78, 0.37, -1.14, 0.78, 0.37], [1, 10, 60, 69, 0, -1, 0.94, 0.74, 0.63, -1.14, 0.78, 0.37, -0.94, 0.74, 0.63], [1, 10, 60, 69, 0, -1, 1.14, 0.78, 0.37, 1.2, 0.83, -0.05, -1.2, 0.83, -0.05], [1, 10, 60, 69, 0, -1, 1.14, 0.78, 0.37, -1.2, 0.83, -0.05, -1.14, 0.78, 0.37], [1, 10, 60, 69, 0, -1, 1.2, 0.83, -0.05, 1.16, 0.865, -1.07, -1.16, 0.865, -1.07], [1, 10, 60, 69, 0, -1, 1.2, 0.83, -0.05, -1.16, 0.865, -1.07, -1.2, 0.83, -0.05], [1, 10, 60, 69, 0, -1, 1.16, 0.865, -1.07, 0.98, 0.865, -1.2, -0.98, 0.865, -1.2], [1, 10, 60, 69, 0, -1, 1.16, 0.865, -1.07, -0.98, 0.865, -1.2, -1.16, 0.865, -1.07], [1, 10, 60, 69, 0, -1, 0.98, 0.865, -1.2, 0.96, 0.84, -2.33, -0.96, 0.84, -2.33], [1, 10, 60, 69, 0, -1, 0.98, 0.865, -1.2, -0.96, 0.84, -2.33, -0.98, 0.865, -1.2], [1, 10, 60, 69, 0, -1, 0.96, 0.84, -2.33, 0.64, 0.78, -3.11, -0.64, 0.78, -3.11], [1, 10, 60, 69, 0, -1, 0.96, 0.84, -2.33, -0.64, 0.78, -3.11, -0.96, 0.84, -2.33], [1, 11, 60, 69, 0, -1, -0.7, 0.28, -3.21, 0.7, 0.28, -3.21, 0.64, 0.78, -3.11], [1, 11, 60, 69, 0, -1, -0.7, 0.28, -3.21, 0.64, 0.78, -3.11, -0.64, 0.78, -3.11], [2, 12, 625, 719, 0, -1, -0.38, -0.3, 1, 0.38, -0.3, 1, 0.38, 0.28, 1], [2, 12, 625, 719, 0, -1, -0.38, -0.3, 1, 0.38, 0.28, 1, -0.38, 0.28, 1], [1, 13, 150, 173, 0, -1, 0.16, 0.85, -0.23, 0.84, 0.85, -0.23, 0.772, 1.01, -0.298], [1, 13, 150, 173, 0, -1, 0.16, 0.85, -0.23, 0.772, 1.01, -0.298, 0.228, 1.01, -0.298], [1, 13, 150, 173, 0, -1, 0.84, 0.85, -0.23, 0.84, 0.85, -0.91, 0.772, 1.01, -0.842], [1, 13, 150, 173, 0, -1, 0.84, 0.85, -0.23, 0.772, 1.01, -0.842, 0.772, 1.01, -0.298], [1, 13, 150, 173, 0, -1, 0.84, 0.85, -0.91, 0.16, 0.85, -0.91, 0.228, 1.01, -0.842], [1, 13, 150, 173, 0, -1, 0.84, 0.85, -0.91, 0.228, 1.01, -0.842, 0.772, 1.01, -0.842], [1, 13, 150, 173, 0, -1, 0.16, 0.85, -0.91, 0.16, 0.85, -0.23, 0.228, 1.01, -0.298], [1, 13, 150, 173, 0, -1, 0.16, 0.85, -0.91, 0.228, 1.01, -0.298, 0.228, 1.01, -0.842], [1, 13, 60, 69, 0, -1, 0.228, 1.01, -0.298, 0.772, 1.01, -0.298, 0.772, 1.01, -0.842], [1, 13, 60, 69, 0, -1, 0.228, 1.01, -0.298, 0.772, 1.01, -0.842, 0.228, 1.01, -0.842], [1, 13, 150, 173, 0, -1, -0.84, 0.85, -0.23, -0.16, 0.85, -0.23, -0.228, 1.01, -0.298], [1, 13, 150, 173, 0, -1, -0.84, 0.85, -0.23, -0.228, 1.01, -0.298, -0.772, 1.01, -0.298], [1, 13, 150, 173, 0, -1, -0.16, 0.85, -0.23, -0.16, 0.85, -0.91, -0.228, 1.01, -0.842], [1, 13, 150, 173, 0, -1, -0.16, 0.85, -0.23, -0.228, 1.01, -0.842, -0.228, 1.01, -0.298], [1, 13, 150, 173, 0, -1, -0.16, 0.85, -0.91, -0.84, 0.85, -0.91, -0.772, 1.01, -0.842], [1, 13, 150, 173, 0, -1, -0.16, 0.85, -0.91, -0.772, 1.01, -0.842, -0.228, 1.01, -0.842], [1, 13, 150, 173, 0, -1, -0.84, 0.85, -0.91, -0.84, 0.85, -0.23, -0.772, 1.01, -0.298], [1, 13, 150, 173, 0, -1, -0.84, 0.85, -0.91, -0.772, 1.01, -0.298, -0.772, 1.01, -0.842], [1, 13, 60, 69, 0, -1, -0.772, 1.01, -0.298, -0.228, 1.01, -0.298, -0.228, 1.01, -0.842], [1, 13, 60, 69, 0, -1, -0.772, 1.01, -0.298, -0.228, 1.01, -0.842, -0.772, 1.01, -0.842]], modules: [[0, "engine", 0, 1.109, -2.511, 0.775, 0.462, 0.891, 180], [0, "trans", 0, 0.924, -3.767, 0.75, 0.302, 0.21, 140], [0, "fuel", 0.6, 0.924, 2.43, 0.25, 0.302, 0.45, 100], [0, "driver", 0, 1.008, 2.349, 0.3, 0.42, 0.425, 70], [1, "gunner", 0.578, 0.26, 0.25, 0.23, 0.3, 0.275, 70], [1, "commander", -0.578, 0.4, -0.5, 0.23, 0.275, 0.25, 70], [1, "breech", 0, 0.38, 0.6, 0.2, 0.17, 0.525, 130], [1, "ring", 0, -0.02, 0, 1.05, 0.05, 1.05, 130], [1, "ammo", 0, 0.48, -1.35, 0.84, 0.15, 0.3, 110], [0, "ammo", -0.6, 0.924, 2.43, 0.25, 0.302, 0.45, 110], [1, "optics", -0.62, 0.83, 0.3, 0.17, 0.1, 0.18, 45], [1, "optics", 0.18, 1.14, 0.15, 0.2, 0.2, 0.2, 45]], track: { x: 1.36, w: 0.66, z0: -3.3, z1: 3.42, r: 0.365 } }, specter: { half: [1.83, 0.62, 4.12], cy: 1, muzzle: 5.3, height: 2.6, wheeled: false, turret: [0, 1.58, -0.25], gun: [0, 1.86, 0.85], eraN: 10, kitEra: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], baseEra: [], zones: ["TF", "TS", "HS", "UFP", "HB", "LFP", "HT", "HR", "SK", "TR", "TB", "TT", "GM"], armor: [[1, 0, 130, 380, 2, 0, 0.887, 0.255, 1.127, 1.247, 0.255, 0.567, 0.847, 0.585, 0.347], [1, 0, 130, 380, 2, 0, 0.887, 0.255, 1.127, 0.847, 0.585, 0.347, 0.627, 0.545, 0.787], [1, 1, 130, 380, 2, 1, 1.253, 0.254, 0.555, 1.363, 0.284, -0.405, 0.913, 0.594, -0.445], [1, 1, 130, 380, 2, 1, 1.253, 0.254, 0.555, 0.913, 0.594, -0.445, 0.853, 0.584, 0.335], [0, 2, 130, 380, 2, 2, 1.86, 1.121, 1.84, 1.86, 1.121, 0.5, 1.587, 1.49, 0.5], [0, 2, 130, 380, 2, 2, 1.86, 1.121, 1.84, 1.587, 1.49, 0.5, 1.587, 1.49, 1.84], [0, 2, 130, 380, 2, 3, 1.86, 1.121, 0.46, 1.86, 1.121, -0.9, 1.587, 1.49, -0.9], [0, 2, 130, 380, 2, 3, 1.86, 1.121, 0.46, 1.587, 1.49, -0.9, 1.587, 1.49, 0.46], [0, 3, 130, 380, 2, 4, 0.06, 1.097, 3.997, 0.8, 1.097, 3.997, 1, 1.382, 3.117], [0, 3, 130, 380, 2, 4, 0.06, 1.097, 3.997, 1, 1.382, 3.117, 0.06, 1.382, 3.117], [1, 0, 130, 380, 2, 5, -1.247, 0.255, 0.567, -0.887, 0.255, 1.127, -0.627, 0.545, 0.787], [1, 0, 130, 380, 2, 5, -1.247, 0.255, 0.567, -0.627, 0.545, 0.787, -0.847, 0.585, 0.347], [1, 1, 130, 380, 2, 6, -1.361, 0.285, -0.405, -1.251, 0.255, 0.555, -0.851, 0.585, 0.335], [1, 1, 130, 380, 2, 6, -1.361, 0.285, -0.405, -0.851, 0.585, 0.335, -0.911, 0.595, -0.445], [0, 2, 130, 380, 2, 7, -1.86, 1.121, 0.5, -1.86, 1.121, 1.84, -1.587, 1.49, 1.84], [0, 2, 130, 380, 2, 7, -1.86, 1.121, 0.5, -1.587, 1.49, 1.84, -1.587, 1.49, 0.5], [0, 2, 130, 380, 2, 8, -1.86, 1.121, -0.9, -1.86, 1.121, 0.46, -1.587, 1.49, 0.46], [0, 2, 130, 380, 2, 8, -1.86, 1.121, -0.9, -1.587, 1.49, 0.46, -1.587, 1.49, -0.9], [0, 3, 130, 380, 2, 9, -0.8, 1.097, 3.997, -0.06, 1.097, 3.997, -0.06, 1.382, 3.117], [0, 3, 130, 380, 2, 9, -0.8, 1.097, 3.997, -0.06, 1.382, 3.117, -1, 1.382, 3.117], [0, 4, 22, 25, 0, -1, -0.96, 0.5, -3.9, 0.96, 0.5, -3.9, 0.96, 0.46, 3.1], [0, 4, 22, 25, 0, -1, -0.96, 0.5, -3.9, 0.96, 0.46, 3.1, -0.96, 0.46, 3.1], [0, 5, 250, 288, 0, -1, -0.96, 0.46, 3.1, 0.96, 0.46, 3.1, 0.96, 0.62, 3.92], [0, 5, 250, 288, 0, -1, -0.96, 0.46, 3.1, 0.96, 0.62, 3.92, -0.96, 0.62, 3.92], [0, 5, 330, 379, 0, -1, -0.96, 0.62, 3.92, 0.96, 0.62, 3.92, 0.96, 0.98, 4.18], [0, 5, 330, 379, 0, -1, -0.96, 0.62, 3.92, 0.96, 0.98, 4.18, -0.96, 0.98, 4.18], [0, 3, 250, 288, 0, -1, -1.55, 0.98, 4.18, 1.55, 0.98, 4.18, 1.55, 1.485, 2.62], [0, 3, 250, 288, 0, -1, -1.55, 0.98, 4.18, 1.55, 1.485, 2.62, -1.55, 1.485, 2.62], [0, 3, 73, 84, 0, -1, -1.55, 1.485, 2.62, 1.55, 1.485, 2.62, 1.55, 1.55, 1.9], [0, 3, 73, 84, 0, -1, -1.55, 1.485, 2.62, 1.55, 1.55, 1.9, -1.55, 1.55, 1.9], [0, 6, 32, 37, 0, -1, -1.55, 1.55, 1.9, 1.55, 1.55, 1.9, 1.55, 1.56, -2.35], [0, 6, 32, 37, 0, -1, -1.55, 1.55, 1.9, 1.55, 1.56, -2.35, -1.55, 1.56, -2.35], [0, 6, 26, 30, 0, -1, -1.55, 1.56, -2.35, 1.55, 1.56, -2.35, 1.55, 1.6, -3.95], [0, 6, 26, 30, 0, -1, -1.55, 1.56, -2.35, 1.55, 1.6, -3.95, -1.55, 1.6, -3.95], [0, 7, 45, 52, 0, -1, -0.96, 1.6, -3.95, 0.96, 1.6, -3.95, 0.96, 1.42, -4.12], [0, 7, 45, 52, 0, -1, -0.96, 1.6, -3.95, 0.96, 1.42, -4.12, -0.96, 1.42, -4.12], [0, 7, 45, 52, 0, -1, -0.96, 1.42, -4.12, 0.96, 1.42, -4.12, 0.96, 0.85, -4], [0, 7, 45, 52, 0, -1, -0.96, 1.42, -4.12, 0.96, 0.85, -4, -0.96, 0.85, -4], [0, 7, 40, 46, 0, -1, -0.96, 0.85, -4, 0.96, 0.85, -4, 0.96, 0.5, -3.9], [0, 7, 40, 46, 0, -1, -0.96, 0.85, -4, 0.96, 0.5, -3.9, -0.96, 0.5, -3.9], [0, 2, 60, 69, 0, -1, 0.96, 0.46, 3.1, 0.96, 0.5, -3.9, 0.96, 0.92, -4], [0, 2, 60, 69, 0, -1, 0.96, 0.46, 3.1, 0.96, 0.92, -4, 0.96, 0.92, 4.05], [0, 2, 60, 69, 0, -1, -0.96, 0.92, 4.05, -0.96, 0.92, -4, -0.96, 0.5, -3.9], [0, 2, 60, 69, 0, -1, -0.96, 0.92, 4.05, -0.96, 0.5, -3.9, -0.96, 0.46, 3.1], [0, 8, 28, 90, 1, -1, 1.8, 0.5, 3.12, 1.8, 0.5, -3, 1.8, 1.04, -3], [0, 8, 28, 90, 1, -1, 1.8, 0.5, 3.12, 1.8, 1.04, -3, 1.8, 1.04, 3.12], [0, 8, 28, 90, 1, -1, -1.8, 0.5, -3, -1.8, 0.5, 3.12, -1.8, 1.04, 3.12], [0, 8, 28, 90, 1, -1, -1.8, 0.5, -3, -1.8, 1.04, 3.12, -1.8, 1.04, -3], [0, 3, 281, 323, 0, -1, 1.3, 0.94, 4.18, 1.62, 0.8, 3.52, 1.76, 0.98, 3.52], [0, 3, 281, 323, 0, -1, 1.3, 0.94, 4.18, 1.76, 0.98, 3.52, 1.44, 0.97, 4.18], [0, 3, 281, 323, 0, -1, 1.44, 0.97, 4.18, 1.76, 0.98, 3.52, 1.62, 1.16, 3.52], [0, 3, 281, 323, 0, -1, 1.44, 0.97, 4.18, 1.62, 1.16, 3.52, 1.36, 1.01, 4.18], [0, 3, 281, 323, 0, -1, 1.62, 0.8, 3.52, 1.68, 0.86, 2.6, 1.82, 1.04, 2.6], [0, 3, 281, 323, 0, -1, 1.62, 0.8, 3.52, 1.82, 1.04, 2.6, 1.76, 0.98, 3.52], [0, 3, 281, 323, 0, -1, 1.76, 0.98, 3.52, 1.82, 1.04, 2.6, 1.56, 1.38, 2.6], [0, 3, 281, 323, 0, -1, 1.76, 0.98, 3.52, 1.56, 1.38, 2.6, 1.62, 1.16, 3.52], [0, 2, 85, 98, 0, -1, 1.68, 0.86, 2.6, 1.68, 0.9, 1.9, 1.83, 1.06, 1.9], [0, 2, 85, 98, 0, -1, 1.68, 0.86, 2.6, 1.83, 1.06, 1.9, 1.82, 1.04, 2.6], [0, 2, 85, 98, 0, -1, 1.82, 1.04, 2.6, 1.83, 1.06, 1.9, 1.52, 1.47, 1.9], [0, 2, 85, 98, 0, -1, 1.82, 1.04, 2.6, 1.52, 1.47, 1.9, 1.56, 1.38, 2.6], [0, 2, 85, 98, 0, -1, 1.68, 0.9, 1.9, 1.68, 0.9, -2.4, 1.83, 1.06, -2.4], [0, 2, 85, 98, 0, -1, 1.68, 0.9, 1.9, 1.83, 1.06, -2.4, 1.83, 1.06, 1.9], [0, 2, 85, 98, 0, -1, 1.83, 1.06, 1.9, 1.83, 1.06, -2.4, 1.52, 1.48, -2.4], [0, 2, 85, 98, 0, -1, 1.83, 1.06, 1.9, 1.52, 1.48, -2.4, 1.52, 1.47, 1.9], [0, 2, 85, 98, 0, -1, 1.68, 0.9, -2.4, 1.66, 0.92, -3.92, 1.8, 1.08, -3.92], [0, 2, 85, 98, 0, -1, 1.68, 0.9, -2.4, 1.8, 1.08, -3.92, 1.83, 1.06, -2.4], [0, 2, 85, 98, 0, -1, 1.83, 1.06, -2.4, 1.8, 1.08, -3.92, 1.56, 1.52, -3.92], [0, 2, 85, 98, 0, -1, 1.83, 1.06, -2.4, 1.56, 1.52, -3.92, 1.52, 1.48, -2.4], [0, 2, 85, 98, 0, -1, 1.66, 0.92, -3.92, 1.58, 0.98, -4.1, 1.66, 1.1, -4.1], [0, 2, 85, 98, 0, -1, 1.66, 0.92, -3.92, 1.66, 1.1, -4.1, 1.8, 1.08, -3.92], [0, 2, 85, 98, 0, -1, 1.8, 1.08, -3.92, 1.66, 1.1, -4.1, 1.48, 1.4, -4.1], [0, 2, 85, 98, 0, -1, 1.8, 1.08, -3.92, 1.48, 1.4, -4.1, 1.56, 1.52, -3.92], [0, 3, 244, 281, 0, -1, 0.96, 0.62, 3.9, 1.6, 0.7, 3.8, 1.44, 0.97, 4.16], [0, 3, 244, 281, 0, -1, 0.96, 0.62, 3.9, 1.44, 0.97, 4.16, 0.96, 0.97, 4.16], [0, 7, 45, 52, 0, -1, 0.96, 0.92, -4, 1.7, 0.92, -4, 1.7, 1.5, -4], [0, 7, 45, 52, 0, -1, 0.96, 0.92, -4, 1.7, 1.5, -4, 0.96, 1.5, -4], [0, 3, 281, 323, 0, -1, -1.62, 0.8, 3.52, -1.3, 0.94, 4.18, -1.44, 0.97, 4.18], [0, 3, 281, 323, 0, -1, -1.62, 0.8, 3.52, -1.44, 0.97, 4.18, -1.76, 0.98, 3.52], [0, 3, 281, 323, 0, -1, -1.76, 0.98, 3.52, -1.44, 0.97, 4.18, -1.36, 1.01, 4.18], [0, 3, 281, 323, 0, -1, -1.76, 0.98, 3.52, -1.36, 1.01, 4.18, -1.62, 1.16, 3.52], [0, 3, 281, 323, 0, -1, -1.68, 0.86, 2.6, -1.62, 0.8, 3.52, -1.76, 0.98, 3.52], [0, 3, 281, 323, 0, -1, -1.68, 0.86, 2.6, -1.76, 0.98, 3.52, -1.82, 1.04, 2.6], [0, 3, 281, 323, 0, -1, -1.82, 1.04, 2.6, -1.76, 0.98, 3.52, -1.62, 1.16, 3.52], [0, 3, 281, 323, 0, -1, -1.82, 1.04, 2.6, -1.62, 1.16, 3.52, -1.56, 1.38, 2.6], [0, 2, 85, 98, 0, -1, -1.68, 0.9, 1.9, -1.68, 0.86, 2.6, -1.82, 1.04, 2.6], [0, 2, 85, 98, 0, -1, -1.68, 0.9, 1.9, -1.82, 1.04, 2.6, -1.83, 1.06, 1.9], [0, 2, 85, 98, 0, -1, -1.83, 1.06, 1.9, -1.82, 1.04, 2.6, -1.56, 1.38, 2.6], [0, 2, 85, 98, 0, -1, -1.83, 1.06, 1.9, -1.56, 1.38, 2.6, -1.52, 1.47, 1.9], [0, 2, 85, 98, 0, -1, -1.68, 0.9, -2.4, -1.68, 0.9, 1.9, -1.83, 1.06, 1.9], [0, 2, 85, 98, 0, -1, -1.68, 0.9, -2.4, -1.83, 1.06, 1.9, -1.83, 1.06, -2.4], [0, 2, 85, 98, 0, -1, -1.83, 1.06, -2.4, -1.83, 1.06, 1.9, -1.52, 1.47, 1.9], [0, 2, 85, 98, 0, -1, -1.83, 1.06, -2.4, -1.52, 1.47, 1.9, -1.52, 1.48, -2.4], [0, 2, 85, 98, 0, -1, -1.66, 0.92, -3.92, -1.68, 0.9, -2.4, -1.83, 1.06, -2.4], [0, 2, 85, 98, 0, -1, -1.66, 0.92, -3.92, -1.83, 1.06, -2.4, -1.8, 1.08, -3.92], [0, 2, 85, 98, 0, -1, -1.8, 1.08, -3.92, -1.83, 1.06, -2.4, -1.52, 1.48, -2.4], [0, 2, 85, 98, 0, -1, -1.8, 1.08, -3.92, -1.52, 1.48, -2.4, -1.56, 1.52, -3.92], [0, 2, 85, 98, 0, -1, -1.58, 0.98, -4.1, -1.66, 0.92, -3.92, -1.8, 1.08, -3.92], [0, 2, 85, 98, 0, -1, -1.58, 0.98, -4.1, -1.8, 1.08, -3.92, -1.66, 1.1, -4.1], [0, 2, 85, 98, 0, -1, -1.66, 1.1, -4.1, -1.8, 1.08, -3.92, -1.56, 1.52, -3.92], [0, 2, 85, 98, 0, -1, -1.66, 1.1, -4.1, -1.56, 1.52, -3.92, -1.48, 1.4, -4.1], [0, 3, 244, 281, 0, -1, -0.96, 0.62, 3.9, -1.6, 0.7, 3.8, -1.44, 0.97, 4.16], [0, 3, 244, 281, 0, -1, -0.96, 0.62, 3.9, -1.44, 0.97, 4.16, -0.96, 0.97, 4.16], [0, 7, 45, 52, 0, -1, -1.7, 0.92, -4, -0.96, 0.92, -4, -0.96, 1.5, -4], [0, 7, 45, 52, 0, -1, -1.7, 0.92, -4, -0.96, 1.5, -4, -1.7, 1.5, -4], [1, 0, 378, 435, 0, -1, 0.26, 0.08, 1.35, 0.42, 0.07, 1.3, 0.44, 0.22, 1.55], [1, 0, 378, 435, 0, -1, 0.26, 0.08, 1.35, 0.44, 0.22, 1.55, 0.24, 0.22, 1.87], [1, 0, 441, 507, 0, -1, 0.42, 0.07, 1.3, 0.74, 0.06, 0.97, 0.86, 0.21, 1.11], [1, 0, 441, 507, 0, -1, 0.42, 0.07, 1.3, 0.86, 0.21, 1.11, 0.44, 0.22, 1.55], [1, 0, 462, 531, 0, -1, 0.74, 0.06, 0.97, 1.02, 0.05, 0.53, 1.22, 0.21, 0.55], [1, 0, 462, 531, 0, -1, 0.74, 0.06, 0.97, 1.22, 0.21, 0.55, 0.86, 0.21, 1.11], [1, 1, 260, 299, 0, -1, 1.02, 0.05, 0.53, 1.08, 0.05, -0.5, 1.33, 0.24, -0.41], [1, 1, 260, 299, 0, -1, 1.02, 0.05, 0.53, 1.33, 0.24, -0.41, 1.22, 0.21, 0.55], [1, 1, 110, 126, 0, -1, 1.08, 0.05, -0.5, 0.7, 0.12, -1.5, 0.86, 0.34, -1.77], [1, 1, 110, 126, 0, -1, 1.08, 0.05, -0.5, 0.86, 0.34, -1.77, 1.33, 0.24, -0.41], [1, 9, 70, 81, 0, -1, 0.7, 0.12, -1.5, 0.36, 0.16, -1.81, 0.44, 0.37, -2.11], [1, 9, 70, 81, 0, -1, 0.7, 0.12, -1.5, 0.44, 0.37, -2.11, 0.86, 0.34, -1.77], [1, 9, 70, 81, 0, -1, 0.36, 0.16, -1.81, -0.36, 0.16, -1.81, -0.44, 0.37, -2.11], [1, 9, 70, 81, 0, -1, 0.36, 0.16, -1.81, -0.44, 0.37, -2.11, 0.44, 0.37, -2.11], [1, 9, 70, 81, 0, -1, -0.36, 0.16, -1.81, -0.7, 0.12, -1.5, -0.86, 0.34, -1.77], [1, 9, 70, 81, 0, -1, -0.36, 0.16, -1.81, -0.86, 0.34, -1.77, -0.44, 0.37, -2.11], [1, 1, 110, 126, 0, -1, -0.7, 0.12, -1.5, -1.08, 0.05, -0.5, -1.33, 0.24, -0.41], [1, 1, 110, 126, 0, -1, -0.7, 0.12, -1.5, -1.33, 0.24, -0.41, -0.86, 0.34, -1.77], [1, 1, 260, 299, 0, -1, -1.08, 0.05, -0.5, -1.02, 0.05, 0.53, -1.22, 0.21, 0.55], [1, 1, 260, 299, 0, -1, -1.08, 0.05, -0.5, -1.22, 0.21, 0.55, -1.33, 0.24, -0.41], [1, 0, 462, 531, 0, -1, -1.02, 0.05, 0.53, -0.74, 0.06, 0.97, -0.86, 0.21, 1.11], [1, 0, 462, 531, 0, -1, -1.02, 0.05, 0.53, -0.86, 0.21, 1.11, -1.22, 0.21, 0.55], [1, 0, 441, 507, 0, -1, -0.74, 0.06, 0.97, -0.42, 0.07, 1.3, -0.44, 0.22, 1.55], [1, 0, 441, 507, 0, -1, -0.74, 0.06, 0.97, -0.44, 0.22, 1.55, -0.86, 0.21, 1.11], [1, 0, 378, 435, 0, -1, -0.42, 0.07, 1.3, -0.26, 0.08, 1.35, -0.24, 0.22, 1.87], [1, 0, 378, 435, 0, -1, -0.42, 0.07, 1.3, -0.24, 0.22, 1.87, -0.44, 0.22, 1.55], [1, 0, 378, 435, 0, -1, -0.26, 0.08, 1.35, 0.26, 0.08, 1.35, 0.24, 0.22, 1.87], [1, 0, 378, 435, 0, -1, -0.26, 0.08, 1.35, 0.24, 0.22, 1.87, -0.24, 0.22, 1.87], [1, 0, 378, 435, 0, -1, 0.24, 0.22, 1.87, 0.44, 0.22, 1.55, 0.36, 0.44, 1.23], [1, 0, 378, 435, 0, -1, 0.24, 0.22, 1.87, 0.36, 0.44, 1.23, 0.22, 0.42, 1.67], [1, 0, 441, 507, 0, -1, 0.44, 0.22, 1.55, 0.86, 0.21, 1.11, 0.6, 0.5, 0.77], [1, 0, 441, 507, 0, -1, 0.44, 0.22, 1.55, 0.6, 0.5, 0.77, 0.36, 0.44, 1.23], [1, 0, 462, 531, 0, -1, 0.86, 0.21, 1.11, 1.22, 0.21, 0.55, 0.82, 0.54, 0.33], [1, 0, 462, 531, 0, -1, 0.86, 0.21, 1.11, 0.82, 0.54, 0.33, 0.6, 0.5, 0.77], [1, 1, 260, 299, 0, -1, 1.22, 0.21, 0.55, 1.33, 0.24, -0.41, 0.88, 0.55, -0.45], [1, 1, 260, 299, 0, -1, 1.22, 0.21, 0.55, 0.88, 0.55, -0.45, 0.82, 0.54, 0.33], [1, 1, 110, 126, 0, -1, 1.33, 0.24, -0.41, 0.86, 0.34, -1.77, 0.62, 0.52, -1.55], [1, 1, 110, 126, 0, -1, 1.33, 0.24, -0.41, 0.62, 0.52, -1.55, 0.88, 0.55, -0.45], [1, 9, 70, 81, 0, -1, 0.86, 0.34, -1.77, 0.44, 0.37, -2.11, 0.34, 0.51, -1.85], [1, 9, 70, 81, 0, -1, 0.86, 0.34, -1.77, 0.34, 0.51, -1.85, 0.62, 0.52, -1.55], [1, 9, 70, 81, 0, -1, 0.44, 0.37, -2.11, -0.44, 0.37, -2.11, -0.34, 0.51, -1.85], [1, 9, 70, 81, 0, -1, 0.44, 0.37, -2.11, -0.34, 0.51, -1.85, 0.34, 0.51, -1.85], [1, 9, 70, 81, 0, -1, -0.44, 0.37, -2.11, -0.86, 0.34, -1.77, -0.62, 0.52, -1.55], [1, 9, 70, 81, 0, -1, -0.44, 0.37, -2.11, -0.62, 0.52, -1.55, -0.34, 0.51, -1.85], [1, 1, 110, 126, 0, -1, -0.86, 0.34, -1.77, -1.33, 0.24, -0.41, -0.88, 0.55, -0.45], [1, 1, 110, 126, 0, -1, -0.86, 0.34, -1.77, -0.88, 0.55, -0.45, -0.62, 0.52, -1.55], [1, 1, 260, 299, 0, -1, -1.33, 0.24, -0.41, -1.22, 0.21, 0.55, -0.82, 0.54, 0.33], [1, 1, 260, 299, 0, -1, -1.33, 0.24, -0.41, -0.82, 0.54, 0.33, -0.88, 0.55, -0.45], [1, 0, 462, 531, 0, -1, -1.22, 0.21, 0.55, -0.86, 0.21, 1.11, -0.6, 0.5, 0.77], [1, 0, 462, 531, 0, -1, -1.22, 0.21, 0.55, -0.6, 0.5, 0.77, -0.82, 0.54, 0.33], [1, 0, 441, 507, 0, -1, -0.86, 0.21, 1.11, -0.44, 0.22, 1.55, -0.36, 0.44, 1.23], [1, 0, 441, 507, 0, -1, -0.86, 0.21, 1.11, -0.36, 0.44, 1.23, -0.6, 0.5, 0.77], [1, 0, 378, 435, 0, -1, -0.44, 0.22, 1.55, -0.24, 0.22, 1.87, -0.22, 0.42, 1.67], [1, 0, 378, 435, 0, -1, -0.44, 0.22, 1.55, -0.22, 0.42, 1.67, -0.36, 0.44, 1.23], [1, 0, 378, 435, 0, -1, -0.24, 0.22, 1.87, 0.24, 0.22, 1.87, 0.22, 0.42, 1.67], [1, 0, 378, 435, 0, -1, -0.24, 0.22, 1.87, 0.22, 0.42, 1.67, -0.22, 0.42, 1.67], [1, 10, 35, 40, 0, -1, 0.26, 0.08, 1.35, 0.42, 0.07, 1.3, -0.42, 0.07, 1.3], [1, 10, 35, 40, 0, -1, 0.26, 0.08, 1.35, -0.42, 0.07, 1.3, -0.26, 0.08, 1.35], [1, 10, 35, 40, 0, -1, 0.42, 0.07, 1.3, 0.74, 0.06, 0.97, -0.74, 0.06, 0.97], [1, 10, 35, 40, 0, -1, 0.42, 0.07, 1.3, -0.74, 0.06, 0.97, -0.42, 0.07, 1.3], [1, 10, 35, 40, 0, -1, 0.74, 0.06, 0.97, 1.02, 0.05, 0.53, -1.02, 0.05, 0.53], [1, 10, 35, 40, 0, -1, 0.74, 0.06, 0.97, -1.02, 0.05, 0.53, -0.74, 0.06, 0.97], [1, 10, 35, 40, 0, -1, 1.02, 0.05, 0.53, 1.08, 0.05, -0.5, -1.08, 0.05, -0.5], [1, 10, 35, 40, 0, -1, 1.02, 0.05, 0.53, -1.08, 0.05, -0.5, -1.02, 0.05, 0.53], [1, 10, 35, 40, 0, -1, 1.08, 0.05, -0.5, 0.7, 0.12, -1.5, -0.7, 0.12, -1.5], [1, 10, 35, 40, 0, -1, 1.08, 0.05, -0.5, -0.7, 0.12, -1.5, -1.08, 0.05, -0.5], [1, 10, 35, 40, 0, -1, 0.7, 0.12, -1.5, 0.36, 0.16, -1.81, -0.36, 0.16, -1.81], [1, 10, 35, 40, 0, -1, 0.7, 0.12, -1.5, -0.36, 0.16, -1.81, -0.7, 0.12, -1.5], [1, 11, 38, 44, 0, -1, 0.22, 0.42, 1.67, 0.36, 0.44, 1.23, -0.36, 0.44, 1.23], [1, 11, 38, 44, 0, -1, 0.22, 0.42, 1.67, -0.36, 0.44, 1.23, -0.22, 0.42, 1.67], [1, 11, 38, 44, 0, -1, 0.36, 0.44, 1.23, 0.6, 0.5, 0.77, -0.6, 0.5, 0.77], [1, 11, 38, 44, 0, -1, 0.36, 0.44, 1.23, -0.6, 0.5, 0.77, -0.36, 0.44, 1.23], [1, 11, 38, 44, 0, -1, 0.6, 0.5, 0.77, 0.82, 0.54, 0.33, -0.82, 0.54, 0.33], [1, 11, 38, 44, 0, -1, 0.6, 0.5, 0.77, -0.82, 0.54, 0.33, -0.6, 0.5, 0.77], [1, 11, 38, 44, 0, -1, 0.82, 0.54, 0.33, 0.88, 0.55, -0.45, -0.88, 0.55, -0.45], [1, 11, 38, 44, 0, -1, 0.82, 0.54, 0.33, -0.88, 0.55, -0.45, -0.82, 0.54, 0.33], [1, 11, 38, 44, 0, -1, 0.88, 0.55, -0.45, 0.62, 0.52, -1.55, -0.62, 0.52, -1.55], [1, 11, 38, 44, 0, -1, 0.88, 0.55, -0.45, -0.62, 0.52, -1.55, -0.88, 0.55, -0.45], [1, 11, 38, 44, 0, -1, 0.62, 0.52, -1.55, 0.34, 0.51, -1.85, -0.34, 0.51, -1.85], [1, 11, 38, 44, 0, -1, 0.62, 0.52, -1.55, -0.34, 0.51, -1.85, -0.62, 0.52, -1.55], [1, 9, 60, 69, 0, -1, -0.4, 0.22, -1.95, 0.4, 0.22, -1.95, 0.34, 0.51, -1.85], [1, 9, 60, 69, 0, -1, -0.4, 0.22, -1.95, 0.34, 0.51, -1.85, -0.34, 0.51, -1.85], [2, 12, 493, 567, 0, -1, -0.2, -0.16, 0.85, 0.2, -0.16, 0.85, 0.2, 0.17, 0.85], [2, 12, 493, 567, 0, -1, -0.2, -0.16, 0.85, 0.2, 0.17, 0.85, -0.2, 0.17, 0.85]], modules: [[0, "engine", 0, 1.05, -2.6, 0.8, 0.4, 0.85, 180], [0, "trans", 0, 0.85, -3.65, 0.75, 0.275, 0.25, 140], [0, "driver", 0.62, 1, 2.35, 0.25, 0.4, 0.4, 70], [0, "gunner", 0, 1, 2.35, 0.25, 0.4, 0.4, 70], [0, "commander", -0.62, 1, 2.35, 0.25, 0.4, 0.4, 70], [0, "ammo", 0, 0.82, -0.25, 0.75, 0.275, 0.7, 130], [0, "fuel", 0, 0.85, 1.25, 0.8, 0.275, 0.25, 100], [1, "breech", 0, 0.28, 0.5, 0.18, 0.16, 0.6, 130], [1, "ring", 0, 0, 0, 0.95, 0.05, 0.95, 130], [1, "optics", -0.42, 0.74, 0.27, 0.16, 0.18, 0.16, 45]], track: { x: 1.32, w: 0.6, z0: -3.38, z1: 3.34, r: 0.335 } }, kestrel: { half: [1.45, 0.55, 3.15], cy: 0.88, muzzle: 4.62, height: 3, wheeled: false, turret: [0, 1.27, -0.42], gun: [0, 1.57, 0.38], eraN: 8, kitEra: [0, 1, 2, 3, 4, 5, 6, 7], baseEra: [], zones: ["TF", "HS", "UFP", "HB", "LFP", "HT", "HR", "FND", "TS", "TR", "TB", "TT", "GM", "CUP"], armor: [[1, 0, 130, 380, 2, 0, 0.498, 0.253, 1.599, 1.048, 0.263, 0.779, 0.768, 0.633, 0.499], [1, 0, 130, 380, 2, 0, 0.498, 0.253, 1.599, 0.768, 0.633, 0.499, 0.408, 0.573, 1.019], [1, 0, 130, 380, 2, 1, 1.06, 0.257, 0.769, 1.19, 0.267, 0.149, 0.9, 0.667, 0.089], [1, 0, 130, 380, 2, 1, 1.06, 0.257, 0.769, 0.9, 0.667, 0.089, 0.78, 0.627, 0.489], [0, 1, 130, 380, 2, 2, 1.49, 0.9, 2.2, 1.49, 0.9, 0.7, 1.49, 1.14, 0.7], [0, 1, 130, 380, 2, 2, 1.49, 0.9, 2.2, 1.49, 1.14, 0.7, 1.49, 1.12, 2.2], [0, 2, 130, 380, 2, 3, 0.05, 1.106, 2.907, 0.78, 1.106, 2.907, 0.78, 1.209, 2.127], [0, 2, 130, 380, 2, 3, 0.05, 1.106, 2.907, 0.78, 1.209, 2.127, 0.05, 1.209, 2.127], [1, 0, 130, 380, 2, 4, -1.051, 0.26, 0.781, -0.501, 0.25, 1.601, -0.411, 0.57, 1.021], [1, 0, 130, 380, 2, 4, -1.051, 0.26, 0.781, -0.411, 0.57, 1.021, -0.771, 0.63, 0.501], [1, 0, 130, 380, 2, 5, -1.193, 0.263, 0.15, -1.063, 0.253, 0.77, -0.783, 0.623, 0.49], [1, 0, 130, 380, 2, 5, -1.193, 0.263, 0.15, -0.783, 0.623, 0.49, -0.903, 0.663, 0.09], [0, 1, 130, 380, 2, 6, -1.49, 0.9, 0.7, -1.49, 0.9, 2.2, -1.49, 1.12, 2.2], [0, 1, 130, 380, 2, 6, -1.49, 0.9, 0.7, -1.49, 1.12, 2.2, -1.49, 1.14, 0.7], [0, 2, 130, 380, 2, 7, -0.78, 1.106, 2.907, -0.05, 1.106, 2.907, -0.05, 1.209, 2.127], [0, 2, 130, 380, 2, 7, -0.78, 1.106, 2.907, -0.05, 1.209, 2.127, -0.78, 1.209, 2.127], [0, 3, 16, 18, 0, -1, -0.8, 0.52, -2.92, 0.8, 0.52, -2.92, 0.8, 0.47, 2.42], [0, 3, 16, 18, 0, -1, -0.8, 0.52, -2.92, 0.8, 0.47, 2.42, -0.8, 0.47, 2.42], [0, 4, 110, 126, 0, -1, -0.8, 0.47, 2.42, 0.8, 0.47, 2.42, 0.8, 0.93, 3.12], [0, 4, 110, 126, 0, -1, -0.8, 0.47, 2.42, 0.8, 0.93, 3.12, -0.8, 0.93, 3.12], [0, 2, 130, 150, 0, -1, -0.8, 0.93, 3.12, 0.8, 0.93, 3.12, 0.8, 1.04, 2.99], [0, 2, 130, 150, 0, -1, -0.8, 0.93, 3.12, 0.8, 1.04, 2.99, -0.8, 1.04, 2.99], [0, 2, 42, 48, 0, -1, -1.38, 1.04, 2.99, 1.38, 1.04, 2.99, 1.38, 1.255, 1.35], [0, 2, 42, 48, 0, -1, -1.38, 1.04, 2.99, 1.38, 1.255, 1.35, -1.38, 1.255, 1.35], [0, 5, 18, 21, 0, -1, -1.38, 1.255, 1.35, 1.38, 1.255, 1.35, 1.38, 1.255, -1.15], [0, 5, 18, 21, 0, -1, -1.38, 1.255, 1.35, 1.38, 1.255, -1.15, -1.38, 1.255, -1.15], [0, 5, 16, 18, 0, -1, -1.38, 1.33, -1.3, 1.38, 1.33, -1.3, 1.38, 1.33, -2.92], [0, 5, 16, 18, 0, -1, -1.38, 1.33, -1.3, 1.38, 1.33, -2.92, -1.38, 1.33, -2.92], [0, 6, 22, 25, 0, -1, -0.8, 1.33, -2.92, 0.8, 1.33, -2.92, 0.8, 1.16, -3.12], [0, 6, 22, 25, 0, -1, -0.8, 1.33, -2.92, 0.8, 1.16, -3.12, -0.8, 1.16, -3.12], [0, 6, 22, 25, 0, -1, -0.8, 1.16, -3.12, 0.8, 1.16, -3.12, 0.8, 0.74, -3.06], [0, 6, 22, 25, 0, -1, -0.8, 1.16, -3.12, 0.8, 0.74, -3.06, -0.8, 0.74, -3.06], [0, 6, 20, 23, 0, -1, -0.8, 0.74, -3.06, 0.8, 0.74, -3.06, 0.8, 0.52, -2.92], [0, 6, 20, 23, 0, -1, -0.8, 0.74, -3.06, 0.8, 0.52, -2.92, -0.8, 0.52, -2.92], [0, 1, 32, 37, 0, -1, 1.4, 0.985, 2.8, 1.4, 0.985, -3, 1.4, 1.24, -3], [0, 1, 32, 37, 0, -1, 1.4, 0.985, 2.8, 1.4, 1.24, -3, 1.4, 1.23, 1.35], [0, 1, 32, 37, 0, -1, 1.4, 0.985, 2.8, 1.4, 1.23, 1.35, 1.4, 1.05, 2.8], [0, 1, 32, 37, 0, -1, -1.4, 1.05, 2.8, -1.4, 1.23, 1.35, -1.4, 1.24, -3], [0, 1, 32, 37, 0, -1, -1.4, 1.05, 2.8, -1.4, 1.24, -3, -1.4, 0.985, -3], [0, 1, 32, 37, 0, -1, -1.4, 1.05, 2.8, -1.4, 0.985, -3, -1.4, 0.985, 2.8], [0, 1, 30, 35, 0, -1, 0.8, 0.47, 2.42, 0.8, 0.52, -2.95, 0.8, 0.985, -3.08], [0, 1, 30, 35, 0, -1, 0.8, 0.47, 2.42, 0.8, 0.985, -3.08, 0.8, 0.985, 3], [0, 1, 30, 35, 0, -1, -0.8, 0.985, 3, -0.8, 0.985, -3.08, -0.8, 0.52, -2.95], [0, 1, 30, 35, 0, -1, -0.8, 0.985, 3, -0.8, 0.52, -2.95, -0.8, 0.47, 2.42], [0, 7, 30, 35, 1, -1, 0.8, 0.98, 2.78, 1.4, 0.98, 2.78, 1.4, 1.06, 2.78], [0, 7, 30, 35, 1, -1, 0.8, 0.98, 2.78, 1.4, 1.06, 2.78, 0.8, 1.06, 2.78], [0, 6, 20, 23, 0, -1, 0.8, 0.98, -3.02, 1.4, 0.98, -3.02, 1.4, 1.25, -3.02], [0, 6, 20, 23, 0, -1, 0.8, 0.98, -3.02, 1.4, 1.25, -3.02, 0.8, 1.25, -3.02], [0, 7, 30, 35, 1, -1, -1.4, 0.98, 2.78, -0.8, 0.98, 2.78, -0.8, 1.06, 2.78], [0, 7, 30, 35, 1, -1, -1.4, 0.98, 2.78, -0.8, 1.06, 2.78, -1.4, 1.06, 2.78], [0, 6, 20, 23, 0, -1, -1.4, 0.98, -3.02, -0.8, 0.98, -3.02, -0.8, 1.25, -3.02], [0, 6, 20, 23, 0, -1, -1.4, 0.98, -3.02, -0.8, 1.25, -3.02, -1.4, 1.25, -3.02], [1, 0, 190, 218, 0, -1, 0.26, 0.04, 1.14, 0.42, 0.04, 1.24, 0.47, 0.21, 1.58], [1, 0, 190, 218, 0, -1, 0.26, 0.04, 1.14, 0.47, 0.21, 1.58, 0.26, 0.21, 1.34], [1, 0, 215, 247, 0, -1, 0.42, 0.04, 1.24, 0.86, 0.04, 0.64, 1.02, 0.22, 0.76], [1, 0, 215, 247, 0, -1, 0.42, 0.04, 1.24, 1.02, 0.22, 0.76, 0.47, 0.21, 1.58], [1, 0, 170, 195, 0, -1, 0.86, 0.04, 0.64, 0.98, 0.04, 0.14, 1.15, 0.23, 0.14], [1, 0, 170, 195, 0, -1, 0.86, 0.04, 0.64, 1.15, 0.23, 0.14, 1.02, 0.22, 0.76], [1, 8, 60, 69, 0, -1, 0.98, 0.04, 0.14, 0.96, 0.05, -0.88, 1.12, 0.26, -1], [1, 8, 60, 69, 0, -1, 0.98, 0.04, 0.14, 1.12, 0.26, -1, 1.15, 0.23, 0.14], [1, 9, 34, 39, 0, -1, 0.96, 0.05, -0.88, 0.74, 0.09, -1.36, 0.84, 0.29, -1.6], [1, 9, 34, 39, 0, -1, 0.96, 0.05, -0.88, 0.84, 0.29, -1.6, 1.12, 0.26, -1], [1, 9, 34, 39, 0, -1, 0.74, 0.09, -1.36, -0.74, 0.09, -1.36, -0.84, 0.29, -1.6], [1, 9, 34, 39, 0, -1, 0.74, 0.09, -1.36, -0.84, 0.29, -1.6, 0.84, 0.29, -1.6], [1, 9, 34, 39, 0, -1, -0.74, 0.09, -1.36, -0.96, 0.05, -0.88, -1.12, 0.26, -1], [1, 9, 34, 39, 0, -1, -0.74, 0.09, -1.36, -1.12, 0.26, -1, -0.84, 0.29, -1.6], [1, 8, 60, 69, 0, -1, -0.96, 0.05, -0.88, -0.98, 0.04, 0.14, -1.15, 0.23, 0.14], [1, 8, 60, 69, 0, -1, -0.96, 0.05, -0.88, -1.15, 0.23, 0.14, -1.12, 0.26, -1], [1, 0, 170, 195, 0, -1, -0.98, 0.04, 0.14, -0.86, 0.04, 0.64, -1.02, 0.22, 0.76], [1, 0, 170, 195, 0, -1, -0.98, 0.04, 0.14, -1.02, 0.22, 0.76, -1.15, 0.23, 0.14], [1, 0, 215, 247, 0, -1, -0.86, 0.04, 0.64, -0.42, 0.04, 1.24, -0.47, 0.21, 1.58], [1, 0, 215, 247, 0, -1, -0.86, 0.04, 0.64, -0.47, 0.21, 1.58, -1.02, 0.22, 0.76], [1, 0, 190, 218, 0, -1, -0.42, 0.04, 1.24, -0.26, 0.04, 1.14, -0.26, 0.21, 1.34], [1, 0, 190, 218, 0, -1, -0.42, 0.04, 1.24, -0.26, 0.21, 1.34, -0.47, 0.21, 1.58], [1, 0, 190, 218, 0, -1, -0.26, 0.04, 1.14, 0.26, 0.04, 1.14, 0.26, 0.21, 1.34], [1, 0, 190, 218, 0, -1, -0.26, 0.04, 1.14, 0.26, 0.21, 1.34, -0.26, 0.21, 1.34], [1, 0, 190, 218, 0, -1, 0.26, 0.21, 1.34, 0.47, 0.21, 1.58, 0.38, 0.53, 1], [1, 0, 190, 218, 0, -1, 0.26, 0.21, 1.34, 0.38, 0.53, 1, 0.26, 0.53, 0.94], [1, 0, 215, 247, 0, -1, 0.47, 0.21, 1.58, 1.02, 0.22, 0.76, 0.74, 0.59, 0.48], [1, 0, 215, 247, 0, -1, 0.47, 0.21, 1.58, 0.74, 0.59, 0.48, 0.38, 0.53, 1], [1, 0, 170, 195, 0, -1, 1.02, 0.22, 0.76, 1.15, 0.23, 0.14, 0.86, 0.63, 0.08], [1, 0, 170, 195, 0, -1, 1.02, 0.22, 0.76, 0.86, 0.63, 0.08, 0.74, 0.59, 0.48], [1, 8, 60, 69, 0, -1, 1.15, 0.23, 0.14, 1.12, 0.26, -1, 0.84, 0.65, -0.92], [1, 8, 60, 69, 0, -1, 1.15, 0.23, 0.14, 0.84, 0.65, -0.92, 0.86, 0.63, 0.08], [1, 9, 34, 39, 0, -1, 1.12, 0.26, -1, 0.84, 0.29, -1.6, 0.64, 0.63, -1.4], [1, 9, 34, 39, 0, -1, 1.12, 0.26, -1, 0.64, 0.63, -1.4, 0.84, 0.65, -0.92], [1, 9, 34, 39, 0, -1, 0.84, 0.29, -1.6, -0.84, 0.29, -1.6, -0.64, 0.63, -1.4], [1, 9, 34, 39, 0, -1, 0.84, 0.29, -1.6, -0.64, 0.63, -1.4, 0.64, 0.63, -1.4], [1, 9, 34, 39, 0, -1, -0.84, 0.29, -1.6, -1.12, 0.26, -1, -0.84, 0.65, -0.92], [1, 9, 34, 39, 0, -1, -0.84, 0.29, -1.6, -0.84, 0.65, -0.92, -0.64, 0.63, -1.4], [1, 8, 60, 69, 0, -1, -1.12, 0.26, -1, -1.15, 0.23, 0.14, -0.86, 0.63, 0.08], [1, 8, 60, 69, 0, -1, -1.12, 0.26, -1, -0.86, 0.63, 0.08, -0.84, 0.65, -0.92], [1, 0, 170, 195, 0, -1, -1.15, 0.23, 0.14, -1.02, 0.22, 0.76, -0.74, 0.59, 0.48], [1, 0, 170, 195, 0, -1, -1.15, 0.23, 0.14, -0.74, 0.59, 0.48, -0.86, 0.63, 0.08], [1, 0, 215, 247, 0, -1, -1.02, 0.22, 0.76, -0.47, 0.21, 1.58, -0.38, 0.53, 1], [1, 0, 215, 247, 0, -1, -1.02, 0.22, 0.76, -0.38, 0.53, 1, -0.74, 0.59, 0.48], [1, 0, 190, 218, 0, -1, -0.47, 0.21, 1.58, -0.26, 0.21, 1.34, -0.26, 0.53, 0.94], [1, 0, 190, 218, 0, -1, -0.47, 0.21, 1.58, -0.26, 0.53, 0.94, -0.38, 0.53, 1], [1, 0, 190, 218, 0, -1, -0.26, 0.21, 1.34, 0.26, 0.21, 1.34, 0.26, 0.53, 0.94], [1, 0, 190, 218, 0, -1, -0.26, 0.21, 1.34, 0.26, 0.53, 0.94, -0.26, 0.53, 0.94], [1, 10, 20, 23, 0, -1, 0.26, 0.04, 1.14, 0.42, 0.04, 1.24, -0.42, 0.04, 1.24], [1, 10, 20, 23, 0, -1, 0.26, 0.04, 1.14, -0.42, 0.04, 1.24, -0.26, 0.04, 1.14], [1, 10, 20, 23, 0, -1, 0.42, 0.04, 1.24, 0.86, 0.04, 0.64, -0.86, 0.04, 0.64], [1, 10, 20, 23, 0, -1, 0.42, 0.04, 1.24, -0.86, 0.04, 0.64, -0.42, 0.04, 1.24], [1, 10, 20, 23, 0, -1, 0.86, 0.04, 0.64, 0.98, 0.04, 0.14, -0.98, 0.04, 0.14], [1, 10, 20, 23, 0, -1, 0.86, 0.04, 0.64, -0.98, 0.04, 0.14, -0.86, 0.04, 0.64], [1, 10, 20, 23, 0, -1, 0.98, 0.04, 0.14, 0.96, 0.05, -0.88, -0.96, 0.05, -0.88], [1, 10, 20, 23, 0, -1, 0.98, 0.04, 0.14, -0.96, 0.05, -0.88, -0.98, 0.04, 0.14], [1, 10, 20, 23, 0, -1, 0.96, 0.05, -0.88, 0.74, 0.09, -1.36, -0.74, 0.09, -1.36], [1, 10, 20, 23, 0, -1, 0.96, 0.05, -0.88, -0.74, 0.09, -1.36, -0.96, 0.05, -0.88], [1, 11, 22, 25, 0, -1, 0.26, 0.53, 0.94, 0.38, 0.53, 1, -0.38, 0.53, 1], [1, 11, 22, 25, 0, -1, 0.26, 0.53, 0.94, -0.38, 0.53, 1, -0.26, 0.53, 0.94], [1, 11, 22, 25, 0, -1, 0.38, 0.53, 1, 0.74, 0.59, 0.48, -0.74, 0.59, 0.48], [1, 11, 22, 25, 0, -1, 0.38, 0.53, 1, -0.74, 0.59, 0.48, -0.38, 0.53, 1], [1, 11, 22, 25, 0, -1, 0.74, 0.59, 0.48, 0.86, 0.63, 0.08, -0.86, 0.63, 0.08], [1, 11, 22, 25, 0, -1, 0.74, 0.59, 0.48, -0.86, 0.63, 0.08, -0.74, 0.59, 0.48], [1, 11, 22, 25, 0, -1, 0.86, 0.63, 0.08, 0.84, 0.65, -0.92, -0.84, 0.65, -0.92], [1, 11, 22, 25, 0, -1, 0.86, 0.63, 0.08, -0.84, 0.65, -0.92, -0.86, 0.63, 0.08], [1, 11, 22, 25, 0, -1, 0.84, 0.65, -0.92, 0.64, 0.63, -1.4, -0.64, 0.63, -1.4], [1, 11, 22, 25, 0, -1, 0.84, 0.65, -0.92, -0.64, 0.63, -1.4, -0.84, 0.65, -0.92], [1, 9, 28, 32, 0, -1, -0.74, 0.23, -1.5, 0.74, 0.23, -1.5, 0.64, 0.63, -1.4], [1, 9, 28, 32, 0, -1, -0.74, 0.23, -1.5, 0.64, 0.63, -1.4, -0.64, 0.63, -1.4], [2, 12, 200, 230, 0, -1, -0.245, -0.23, 0.62, 0.245, -0.23, 0.62, 0.245, 0.2, 0.62], [2, 12, 200, 230, 0, -1, -0.245, -0.23, 0.62, 0.245, 0.2, 0.62, -0.245, 0.2, 0.62], [1, 13, 60, 69, 0, -1, 0.13, 0.62, 0.07, 0.67, 0.62, 0.07, 0.616, 0.72, 0.016], [1, 13, 60, 69, 0, -1, 0.13, 0.62, 0.07, 0.616, 0.72, 0.016, 0.184, 0.72, 0.016], [1, 13, 60, 69, 0, -1, 0.67, 0.62, 0.07, 0.67, 0.62, -0.47, 0.616, 0.72, -0.416], [1, 13, 60, 69, 0, -1, 0.67, 0.62, 0.07, 0.616, 0.72, -0.416, 0.616, 0.72, 0.016], [1, 13, 60, 69, 0, -1, 0.67, 0.62, -0.47, 0.13, 0.62, -0.47, 0.184, 0.72, -0.416], [1, 13, 60, 69, 0, -1, 0.67, 0.62, -0.47, 0.184, 0.72, -0.416, 0.616, 0.72, -0.416], [1, 13, 60, 69, 0, -1, 0.13, 0.62, -0.47, 0.13, 0.62, 0.07, 0.184, 0.72, 0.016], [1, 13, 60, 69, 0, -1, 0.13, 0.62, -0.47, 0.184, 0.72, 0.016, 0.184, 0.72, -0.416], [1, 13, 60, 69, 0, -1, 0.184, 0.72, 0.016, 0.616, 0.72, 0.016, 0.616, 0.72, -0.416], [1, 13, 60, 69, 0, -1, 0.184, 0.72, 0.016, 0.616, 0.72, -0.416, 0.184, 0.72, -0.416]], modules: [[0, "engine", 0, 0.825, -1.83, 0.775, 0.344, 0.671, 180], [0, "trans", 0, 0.688, -2.806, 0.75, 0.225, 0.21, 140], [0, "fuel", 0.6, 0.688, 1.83, 0.25, 0.225, 0.45, 100], [0, "driver", 0, 0.75, 1.769, 0.3, 0.312, 0.425, 70], [1, "gunner", 0.451, 0.18, 0.25, 0.23, 0.3, 0.275, 70], [1, "commander", -0.451, 0.32, -0.5, 0.23, 0.275, 0.25, 70], [1, "breech", 0, 0.3, 0.45, 0.2, 0.17, 0.525, 130], [1, "ring", 0, -0.02, 0, 0.82, 0.05, 0.82, 130], [1, "ammo", 0, 0.4, -1.35, 0.656, 0.15, 0.3, 110], [0, "ammo", -0.6, 0.688, 1.83, 0.25, 0.225, 0.45, 110], [1, "optics", -0.44, 1.59, -0.76, 0.23, 0.15, 0.16, 40], [1, "optics", 0.44, 0.62, 0.57, 0.14, 0.08, 0.15, 40]], track: { x: 1.11, w: 0.48, z0: -2.62, z1: 2.66, r: 0.385 } }, jackal: { half: [1.47, 0.68, 3.9], cy: 1.05, muzzle: 4.42, height: 2.65, wheeled: true, turret: [0, 1.73, -1.45], gun: [0, 1.94, -0.3], eraN: 6, kitEra: [0, 1, 2, 3, 4, 5], baseEra: [], zones: ["TF", "HS", "UFP", "HB", "LFP", "HT", "HR", "TS", "TR", "TB", "TT", "GM", "CUP"], armor: [[1, 0, 130, 380, 2, 0, 0.593, 0.214, 1.753, 1.093, 0.219, 1.013, 0.853, 0.514, 0.813], [1, 0, 130, 380, 2, 0, 0.593, 0.214, 1.753, 0.853, 0.514, 0.813, 0.493, 0.464, 1.413], [0, 1, 130, 380, 2, 1, 1.501, 1.437, 1.28, 1.501, 1.437, -0.2, 1.423, 1.697, -0.2], [0, 1, 130, 380, 2, 1, 1.501, 1.437, 1.28, 1.423, 1.697, -0.2, 1.423, 1.697, 1.28], [0, 2, 130, 380, 2, 2, 0.05, 1.438, 3.519, 0.76, 1.438, 3.519, 0.76, 1.625, 2.969], [0, 2, 130, 380, 2, 2, 0.05, 1.438, 3.519, 0.76, 1.625, 2.969, 0.05, 1.625, 2.969], [1, 0, 130, 380, 2, 3, -1.094, 0.219, 1.013, -0.594, 0.214, 1.753, -0.494, 0.464, 1.413], [1, 0, 130, 380, 2, 3, -1.094, 0.219, 1.013, -0.494, 0.464, 1.413, -0.854, 0.514, 0.813], [0, 1, 130, 380, 2, 4, -1.501, 1.437, -0.2, -1.501, 1.437, 1.28, -1.423, 1.697, 1.28], [0, 1, 130, 380, 2, 4, -1.501, 1.437, -0.2, -1.423, 1.697, 1.28, -1.423, 1.697, -0.2], [0, 2, 130, 380, 2, 5, -0.76, 1.438, 3.519, -0.05, 1.438, 3.519, -0.05, 1.625, 2.969], [0, 2, 130, 380, 2, 5, -0.76, 1.438, 3.519, -0.05, 1.625, 2.969, -0.76, 1.625, 2.969], [0, 3, 16, 18, 0, -1, -0.95, 0.52, -3.36, 0.95, 0.52, -3.36, 0.95, 0.46, 2.95], [0, 3, 16, 18, 0, -1, -0.95, 0.52, -3.36, 0.95, 0.46, 2.95, -0.95, 0.46, 2.95], [0, 4, 85, 98, 0, -1, -0.95, 0.46, 2.95, 0.95, 0.46, 2.95, 0.95, 1.15, 3.93], [0, 4, 85, 98, 0, -1, -0.95, 0.46, 2.95, 0.95, 1.15, 3.93, -0.95, 1.15, 3.93], [0, 2, 110, 126, 0, -1, -0.95, 1.15, 3.93, 0.95, 1.15, 3.93, 0.95, 1.34, 3.62], [0, 2, 110, 126, 0, -1, -0.95, 1.15, 3.93, 0.95, 1.34, 3.62, -0.95, 1.34, 3.62], [0, 2, 60, 69, 0, -1, -1.4, 1.34, 3.62, 1.4, 1.34, 3.62, 1.4, 1.68, 2.62], [0, 2, 60, 69, 0, -1, -1.4, 1.34, 3.62, 1.4, 1.68, 2.62, -1.4, 1.68, 2.62], [0, 5, 16, 18, 0, -1, -1.4, 1.68, 2.62, 1.4, 1.68, 2.62, 1.4, 1.7, -3.6], [0, 5, 16, 18, 0, -1, -1.4, 1.68, 2.62, 1.4, 1.7, -3.6, -1.4, 1.7, -3.6], [0, 6, 22, 25, 0, -1, -0.95, 1.7, -3.6, 0.95, 1.7, -3.6, 0.95, 1.52, -3.94], [0, 6, 22, 25, 0, -1, -0.95, 1.7, -3.6, 0.95, 1.52, -3.94, -0.95, 1.52, -3.94], [0, 6, 22, 25, 0, -1, -0.95, 1.52, -3.94, 0.95, 1.52, -3.94, 0.95, 0.92, -3.7], [0, 6, 22, 25, 0, -1, -0.95, 1.52, -3.94, 0.95, 0.92, -3.7, -0.95, 0.92, -3.7], [0, 6, 20, 23, 0, -1, -0.95, 0.92, -3.7, 0.95, 0.92, -3.7, 0.95, 0.52, -3.36], [0, 6, 20, 23, 0, -1, -0.95, 0.92, -3.7, 0.95, 0.52, -3.36, -0.95, 0.52, -3.36], [0, 1, 34, 39, 0, -1, 1.44, 1.1, 2.9, 1.44, 1.1, -3.8, 1.44, 1.68, -3.5], [0, 1, 34, 39, 0, -1, 1.44, 1.1, 2.9, 1.44, 1.68, -3.5, 1.44, 1.66, 2.62], [0, 1, 34, 39, 0, -1, 1.44, 1.1, 2.9, 1.44, 1.66, 2.62, 1.44, 1.3, 3.6], [0, 1, 34, 39, 0, -1, -1.44, 1.3, 3.6, -1.44, 1.66, 2.62, -1.44, 1.68, -3.5], [0, 1, 34, 39, 0, -1, -1.44, 1.3, 3.6, -1.44, 1.68, -3.5, -1.44, 1.1, -3.8], [0, 1, 34, 39, 0, -1, -1.44, 1.3, 3.6, -1.44, 1.1, -3.8, -1.44, 1.1, 2.9], [0, 1, 34, 39, 0, -1, 1.4, 0.47, 0.05, 1.4, 0.47, -0.78, 1.4, 1.1, -0.78], [0, 1, 34, 39, 0, -1, 1.4, 0.47, 0.05, 1.4, 1.1, -0.78, 1.4, 1.1, 0.05], [0, 1, 34, 39, 0, -1, -1.4, 1.1, 0.05, -1.4, 1.1, -0.78, -1.4, 0.47, -0.78], [0, 1, 34, 39, 0, -1, -1.4, 1.1, 0.05, -1.4, 0.47, -0.78, -1.4, 0.47, 0.05], [0, 1, 26, 30, 0, -1, 0.8, 0.46, 2.95, 0.8, 0.52, -3.4, 0.8, 1.1, -3.7], [0, 1, 26, 30, 0, -1, 0.8, 0.46, 2.95, 0.8, 1.1, -3.7, 0.8, 1.1, 3.85], [0, 1, 26, 30, 0, -1, -0.8, 1.1, 3.85, -0.8, 1.1, -3.7, -0.8, 0.52, -3.4], [0, 1, 26, 30, 0, -1, -0.8, 1.1, 3.85, -0.8, 0.52, -3.4, -0.8, 0.46, 2.95], [0, 2, 70, 81, 0, -1, 0.9, 1.05, 3.2, 1.4, 1.05, 3.2, 1.4, 1.32, 3.2], [0, 2, 70, 81, 0, -1, 0.9, 1.05, 3.2, 1.4, 1.32, 3.2, 0.9, 1.32, 3.2], [0, 6, 22, 25, 0, -1, 0.8, 1.05, -3.8, 1.4, 1.05, -3.8, 1.4, 1.6, -3.8], [0, 6, 22, 25, 0, -1, 0.8, 1.05, -3.8, 1.4, 1.6, -3.8, 0.8, 1.6, -3.8], [0, 2, 70, 81, 0, -1, -1.4, 1.05, 3.2, -0.9, 1.05, 3.2, -0.9, 1.32, 3.2], [0, 2, 70, 81, 0, -1, -1.4, 1.05, 3.2, -0.9, 1.32, 3.2, -1.4, 1.32, 3.2], [0, 6, 22, 25, 0, -1, -1.4, 1.05, -3.8, -0.8, 1.05, -3.8, -0.8, 1.6, -3.8], [0, 6, 22, 25, 0, -1, -1.4, 1.05, -3.8, -0.8, 1.6, -3.8, -1.4, 1.6, -3.8], [1, 0, 150, 173, 0, -1, 0.3, 0.04, 1.51, 0.52, 0.04, 1.55, 0.56, 0.17, 1.73], [1, 0, 150, 173, 0, -1, 0.3, 0.04, 1.51, 0.56, 0.17, 1.73, 0.3, 0.17, 1.59], [1, 0, 170, 195, 0, -1, 0.52, 0.04, 1.55, 0.94, 0.04, 0.95, 1.06, 0.175, 0.99], [1, 0, 170, 195, 0, -1, 0.52, 0.04, 1.55, 1.06, 0.175, 0.99, 0.56, 0.17, 1.73], [1, 0, 120, 138, 0, -1, 0.94, 0.04, 0.95, 1.08, 0.04, 0.5, 1.2, 0.18, 0.5], [1, 0, 120, 138, 0, -1, 0.94, 0.04, 0.95, 1.2, 0.18, 0.5, 1.06, 0.175, 0.99], [1, 7, 55, 63, 0, -1, 1.08, 0.04, 0.5, 1.08, 0.05, -0.6, 1.2, 0.19, -0.65], [1, 7, 55, 63, 0, -1, 1.08, 0.04, 0.5, 1.2, 0.19, -0.65, 1.2, 0.18, 0.5], [1, 7, 40, 46, 0, -1, 1.08, 0.05, -0.6, 0.92, 0.09, -1.1, 1.02, 0.23, -1.23], [1, 7, 40, 46, 0, -1, 1.08, 0.05, -0.6, 1.02, 0.23, -1.23, 1.2, 0.19, -0.65], [1, 8, 30, 35, 0, -1, 0.92, 0.09, -1.1, 0.62, 0.13, -1.53, 0.68, 0.25, -1.71], [1, 8, 30, 35, 0, -1, 0.92, 0.09, -1.1, 0.68, 0.25, -1.71, 1.02, 0.23, -1.23], [1, 8, 30, 35, 0, -1, 0.62, 0.13, -1.53, -0.62, 0.13, -1.53, -0.68, 0.25, -1.71], [1, 8, 30, 35, 0, -1, 0.62, 0.13, -1.53, -0.68, 0.25, -1.71, 0.68, 0.25, -1.71], [1, 8, 30, 35, 0, -1, -0.62, 0.13, -1.53, -0.92, 0.09, -1.1, -1.02, 0.23, -1.23], [1, 8, 30, 35, 0, -1, -0.62, 0.13, -1.53, -1.02, 0.23, -1.23, -0.68, 0.25, -1.71], [1, 7, 40, 46, 0, -1, -0.92, 0.09, -1.1, -1.08, 0.05, -0.6, -1.2, 0.19, -0.65], [1, 7, 40, 46, 0, -1, -0.92, 0.09, -1.1, -1.2, 0.19, -0.65, -1.02, 0.23, -1.23], [1, 7, 55, 63, 0, -1, -1.08, 0.05, -0.6, -1.08, 0.04, 0.5, -1.2, 0.18, 0.5], [1, 7, 55, 63, 0, -1, -1.08, 0.05, -0.6, -1.2, 0.18, 0.5, -1.2, 0.19, -0.65], [1, 0, 120, 138, 0, -1, -1.08, 0.04, 0.5, -0.94, 0.04, 0.95, -1.06, 0.175, 0.99], [1, 0, 120, 138, 0, -1, -1.08, 0.04, 0.5, -1.06, 0.175, 0.99, -1.2, 0.18, 0.5], [1, 0, 170, 195, 0, -1, -0.94, 0.04, 0.95, -0.52, 0.04, 1.55, -0.56, 0.17, 1.73], [1, 0, 170, 195, 0, -1, -0.94, 0.04, 0.95, -0.56, 0.17, 1.73, -1.06, 0.175, 0.99], [1, 0, 150, 173, 0, -1, -0.52, 0.04, 1.55, -0.3, 0.04, 1.51, -0.3, 0.17, 1.59], [1, 0, 150, 173, 0, -1, -0.52, 0.04, 1.55, -0.3, 0.17, 1.59, -0.56, 0.17, 1.73], [1, 0, 150, 173, 0, -1, -0.3, 0.04, 1.51, 0.3, 0.04, 1.51, 0.3, 0.17, 1.59], [1, 0, 150, 173, 0, -1, -0.3, 0.04, 1.51, 0.3, 0.17, 1.59, -0.3, 0.17, 1.59], [1, 0, 150, 173, 0, -1, 0.3, 0.17, 1.59, 0.56, 0.17, 1.73, 0.46, 0.42, 1.39], [1, 0, 150, 173, 0, -1, 0.3, 0.17, 1.59, 0.46, 0.42, 1.39, 0.3, 0.41, 1.37], [1, 0, 170, 195, 0, -1, 0.56, 0.17, 1.73, 1.06, 0.175, 0.99, 0.82, 0.47, 0.79], [1, 0, 170, 195, 0, -1, 0.56, 0.17, 1.73, 0.82, 0.47, 0.79, 0.46, 0.42, 1.39], [1, 0, 120, 138, 0, -1, 1.06, 0.175, 0.99, 1.2, 0.18, 0.5, 0.94, 0.505, 0.43], [1, 0, 120, 138, 0, -1, 1.06, 0.175, 0.99, 0.94, 0.505, 0.43, 0.82, 0.47, 0.79], [1, 7, 55, 63, 0, -1, 1.2, 0.18, 0.5, 1.2, 0.19, -0.65, 0.94, 0.52, -0.6], [1, 7, 55, 63, 0, -1, 1.2, 0.18, 0.5, 0.94, 0.52, -0.6, 0.94, 0.505, 0.43], [1, 7, 40, 46, 0, -1, 1.2, 0.19, -0.65, 1.02, 0.23, -1.23, 0.8, 0.5, -1.11], [1, 7, 40, 46, 0, -1, 1.2, 0.19, -0.65, 0.8, 0.5, -1.11, 0.94, 0.52, -0.6], [1, 8, 30, 35, 0, -1, 1.02, 0.23, -1.23, 0.68, 0.25, -1.71, 0.54, 0.47, -1.53], [1, 8, 30, 35, 0, -1, 1.02, 0.23, -1.23, 0.54, 0.47, -1.53, 0.8, 0.5, -1.11], [1, 8, 30, 35, 0, -1, 0.68, 0.25, -1.71, -0.68, 0.25, -1.71, -0.54, 0.47, -1.53], [1, 8, 30, 35, 0, -1, 0.68, 0.25, -1.71, -0.54, 0.47, -1.53, 0.54, 0.47, -1.53], [1, 8, 30, 35, 0, -1, -0.68, 0.25, -1.71, -1.02, 0.23, -1.23, -0.8, 0.5, -1.11], [1, 8, 30, 35, 0, -1, -0.68, 0.25, -1.71, -0.8, 0.5, -1.11, -0.54, 0.47, -1.53], [1, 7, 40, 46, 0, -1, -1.02, 0.23, -1.23, -1.2, 0.19, -0.65, -0.94, 0.52, -0.6], [1, 7, 40, 46, 0, -1, -1.02, 0.23, -1.23, -0.94, 0.52, -0.6, -0.8, 0.5, -1.11], [1, 7, 55, 63, 0, -1, -1.2, 0.19, -0.65, -1.2, 0.18, 0.5, -0.94, 0.505, 0.43], [1, 7, 55, 63, 0, -1, -1.2, 0.19, -0.65, -0.94, 0.505, 0.43, -0.94, 0.52, -0.6], [1, 0, 120, 138, 0, -1, -1.2, 0.18, 0.5, -1.06, 0.175, 0.99, -0.82, 0.47, 0.79], [1, 0, 120, 138, 0, -1, -1.2, 0.18, 0.5, -0.82, 0.47, 0.79, -0.94, 0.505, 0.43], [1, 0, 170, 195, 0, -1, -1.06, 0.175, 0.99, -0.56, 0.17, 1.73, -0.46, 0.42, 1.39], [1, 0, 170, 195, 0, -1, -1.06, 0.175, 0.99, -0.46, 0.42, 1.39, -0.82, 0.47, 0.79], [1, 0, 150, 173, 0, -1, -0.56, 0.17, 1.73, -0.3, 0.17, 1.59, -0.3, 0.41, 1.37], [1, 0, 150, 173, 0, -1, -0.56, 0.17, 1.73, -0.3, 0.41, 1.37, -0.46, 0.42, 1.39], [1, 0, 150, 173, 0, -1, -0.3, 0.17, 1.59, 0.3, 0.17, 1.59, 0.3, 0.41, 1.37], [1, 0, 150, 173, 0, -1, -0.3, 0.17, 1.59, 0.3, 0.41, 1.37, -0.3, 0.41, 1.37], [1, 9, 20, 23, 0, -1, 0.3, 0.04, 1.51, 0.52, 0.04, 1.55, -0.52, 0.04, 1.55], [1, 9, 20, 23, 0, -1, 0.3, 0.04, 1.51, -0.52, 0.04, 1.55, -0.3, 0.04, 1.51], [1, 9, 20, 23, 0, -1, 0.52, 0.04, 1.55, 0.94, 0.04, 0.95, -0.94, 0.04, 0.95], [1, 9, 20, 23, 0, -1, 0.52, 0.04, 1.55, -0.94, 0.04, 0.95, -0.52, 0.04, 1.55], [1, 9, 20, 23, 0, -1, 0.94, 0.04, 0.95, 1.08, 0.04, 0.5, -1.08, 0.04, 0.5], [1, 9, 20, 23, 0, -1, 0.94, 0.04, 0.95, -1.08, 0.04, 0.5, -0.94, 0.04, 0.95], [1, 9, 20, 23, 0, -1, 1.08, 0.04, 0.5, 1.08, 0.05, -0.6, -1.08, 0.05, -0.6], [1, 9, 20, 23, 0, -1, 1.08, 0.04, 0.5, -1.08, 0.05, -0.6, -1.08, 0.04, 0.5], [1, 9, 20, 23, 0, -1, 1.08, 0.05, -0.6, 0.92, 0.09, -1.1, -0.92, 0.09, -1.1], [1, 9, 20, 23, 0, -1, 1.08, 0.05, -0.6, -0.92, 0.09, -1.1, -1.08, 0.05, -0.6], [1, 9, 20, 23, 0, -1, 0.92, 0.09, -1.1, 0.62, 0.13, -1.53, -0.62, 0.13, -1.53], [1, 9, 20, 23, 0, -1, 0.92, 0.09, -1.1, -0.62, 0.13, -1.53, -0.92, 0.09, -1.1], [1, 10, 22, 25, 0, -1, 0.3, 0.41, 1.37, 0.46, 0.42, 1.39, -0.46, 0.42, 1.39], [1, 10, 22, 25, 0, -1, 0.3, 0.41, 1.37, -0.46, 0.42, 1.39, -0.3, 0.41, 1.37], [1, 10, 22, 25, 0, -1, 0.46, 0.42, 1.39, 0.82, 0.47, 0.79, -0.82, 0.47, 0.79], [1, 10, 22, 25, 0, -1, 0.46, 0.42, 1.39, -0.82, 0.47, 0.79, -0.46, 0.42, 1.39], [1, 10, 22, 25, 0, -1, 0.82, 0.47, 0.79, 0.94, 0.505, 0.43, -0.94, 0.505, 0.43], [1, 10, 22, 25, 0, -1, 0.82, 0.47, 0.79, -0.94, 0.505, 0.43, -0.82, 0.47, 0.79], [1, 10, 22, 25, 0, -1, 0.94, 0.505, 0.43, 0.94, 0.52, -0.6, -0.94, 0.52, -0.6], [1, 10, 22, 25, 0, -1, 0.94, 0.505, 0.43, -0.94, 0.52, -0.6, -0.94, 0.505, 0.43], [1, 10, 22, 25, 0, -1, 0.94, 0.52, -0.6, 0.8, 0.5, -1.11, -0.8, 0.5, -1.11], [1, 10, 22, 25, 0, -1, 0.94, 0.52, -0.6, -0.8, 0.5, -1.11, -0.94, 0.52, -0.6], [1, 10, 22, 25, 0, -1, 0.8, 0.5, -1.11, 0.54, 0.47, -1.53, -0.54, 0.47, -1.53], [1, 10, 22, 25, 0, -1, 0.8, 0.5, -1.11, -0.54, 0.47, -1.53, -0.8, 0.5, -1.11], [1, 8, 30, 35, 0, -1, -0.6, 0.17, -1.65, 0.6, 0.17, -1.65, 0.54, 0.47, -1.53], [1, 8, 30, 35, 0, -1, -0.6, 0.17, -1.65, 0.54, 0.47, -1.53, -0.54, 0.47, -1.53], [2, 11, 190, 218, 0, -1, -0.28, -0.17, 0.6, 0.28, -0.17, 0.6, 0.28, 0.18, 0.6], [2, 11, 190, 218, 0, -1, -0.28, -0.17, 0.6, 0.28, 0.18, 0.6, -0.28, 0.18, 0.6], [1, 12, 60, 69, 0, -1, -0.68, 0.51, 0.66, -0.16, 0.51, 0.66, -0.212, 0.93, 0.608], [1, 12, 60, 69, 0, -1, -0.68, 0.51, 0.66, -0.212, 0.93, 0.608, -0.628, 0.93, 0.608], [1, 12, 60, 69, 0, -1, -0.16, 0.51, 0.66, -0.16, 0.51, 0.14, -0.212, 0.93, 0.192], [1, 12, 60, 69, 0, -1, -0.16, 0.51, 0.66, -0.212, 0.93, 0.192, -0.212, 0.93, 0.608], [1, 12, 60, 69, 0, -1, -0.16, 0.51, 0.14, -0.68, 0.51, 0.14, -0.628, 0.93, 0.192], [1, 12, 60, 69, 0, -1, -0.16, 0.51, 0.14, -0.628, 0.93, 0.192, -0.212, 0.93, 0.192], [1, 12, 60, 69, 0, -1, -0.68, 0.51, 0.14, -0.68, 0.51, 0.66, -0.628, 0.93, 0.608], [1, 12, 60, 69, 0, -1, -0.68, 0.51, 0.14, -0.628, 0.93, 0.608, -0.628, 0.93, 0.192], [1, 12, 60, 69, 0, -1, -0.628, 0.93, 0.608, -0.212, 0.93, 0.608, -0.212, 0.93, 0.192], [1, 12, 60, 69, 0, -1, -0.628, 0.93, 0.608, -0.212, 0.93, 0.192, -0.628, 0.93, 0.192]], modules: [[0, "engine", -0.62, 1.15, 1.5, 0.45, 0.425, 0.75, 150], [0, "trans", 0, 0.75, 0.3, 0.45, 0.2, 0.5, 110], [0, "driver", 0.6, 1.2, 2.25, 0.3, 0.4, 0.4, 70], [0, "fuel", 0.6, 0.85, -0.4, 0.4, 0.25, 0.35, 90], [1, "gunner", 0.48, 0.07, 0.6, 0.225, 0.3, 0.25, 70], [1, "commander", -0.45, 0.12, 0.3, 0.225, 0.3, 0.25, 70], [1, "breech", 0, 0.21, 0.7, 0.18, 0.15, 0.5, 120], [1, "ring", 0, -0.01, 0, 0.9, 0.05, 0.9, 120], [1, "ammo", 0, 0.27, -1.1, 0.7, 0.14, 0.275, 90], [0, "ammo", 0, 0.95, -2.6, 0.6, 0.3, 0.45, 100], [1, "optics", -0.42, 0.73, 0.4, 0.2, 0.18, 0.2, 45]], track: { x: 1.22, w: 0.44, z0: -2.69, z1: 1.96, r: 0.55 } }, viper: { half: [1.66, 0.7, 3.5], cy: 1.08, muzzle: 3.47, height: 2.8, wheeled: false, missile: [-1.16, 2.22, 0.34], turret: [0, 1.74, -0.3], gun: [0, 2.08, 0.15], eraN: 8, kitEra: [0, 1, 2, 3, 4, 5, 6, 7], baseEra: [], zones: ["TF", "SK", "UFP", "HB", "LFP", "HT", "HR", "HS", "TS", "TR", "TB", "TT", "GM"], armor: [[1, 0, 130, 380, 2, 0, 0.498, 0.293, 1.199, 0.888, 0.303, 0.599, 0.628, 0.643, 0.279], [1, 0, 130, 380, 2, 0, 0.498, 0.293, 1.199, 0.628, 0.643, 0.279, 0.388, 0.593, 0.679], [0, 1, 130, 380, 2, 1, 1.705, 0.74, 2.68, 1.705, 0.74, 1.08, 1.705, 1.28, 1.08], [0, 1, 130, 380, 2, 1, 1.705, 0.74, 2.68, 1.705, 1.28, 1.08, 1.705, 1.2, 2.68], [0, 1, 130, 380, 2, 2, 1.705, 0.74, 1.02, 1.705, 0.74, -0.62, 1.705, 1.28, -0.62], [0, 1, 130, 380, 2, 2, 1.705, 0.74, 1.02, 1.705, 1.28, -0.62, 1.705, 1.28, 1.02], [0, 2, 130, 380, 2, 3, 0.06, 1.234, 3.316, 0.9, 1.234, 3.316, 0.9, 1.433, 2.556], [0, 2, 130, 380, 2, 3, 0.06, 1.234, 3.316, 0.9, 1.433, 2.556, 0.06, 1.433, 2.556], [1, 0, 130, 380, 2, 4, -0.89, 0.302, 0.6, -0.5, 0.292, 1.2, -0.39, 0.592, 0.68], [1, 0, 130, 380, 2, 4, -0.89, 0.302, 0.6, -0.39, 0.592, 0.68, -0.63, 0.642, 0.28], [0, 1, 130, 380, 2, 5, -1.705, 0.74, 1.08, -1.705, 0.74, 2.68, -1.705, 1.2, 2.68], [0, 1, 130, 380, 2, 5, -1.705, 0.74, 1.08, -1.705, 1.2, 2.68, -1.705, 1.28, 1.08], [0, 1, 130, 380, 2, 6, -1.705, 0.74, -0.62, -1.705, 0.74, 1.02, -1.705, 1.28, 1.02], [0, 1, 130, 380, 2, 6, -1.705, 0.74, -0.62, -1.705, 1.28, 1.02, -1.705, 1.28, -0.62], [0, 2, 130, 380, 2, 7, -0.9, 1.234, 3.316, -0.06, 1.234, 3.316, -0.06, 1.433, 2.556], [0, 2, 130, 380, 2, 7, -0.9, 1.234, 3.316, -0.06, 1.433, 2.556, -0.9, 1.433, 2.556], [0, 3, 20, 23, 0, -1, -0.92, 0.52, -3.28, 0.92, 0.52, -3.28, 0.92, 0.48, 2.82], [0, 3, 20, 23, 0, -1, -0.92, 0.52, -3.28, 0.92, 0.48, 2.82, -0.92, 0.48, 2.82], [0, 4, 150, 173, 0, -1, -0.92, 0.48, 2.82, 0.92, 0.48, 2.82, 0.92, 1, 3.52], [0, 4, 150, 173, 0, -1, -0.92, 0.48, 2.82, 0.92, 1, 3.52, -0.92, 1, 3.52], [0, 2, 190, 218, 0, -1, -0.92, 1, 3.52, 0.92, 1, 3.52, 0.92, 1.14, 3.42], [0, 2, 190, 218, 0, -1, -0.92, 1, 3.52, 0.92, 1.14, 3.42, -0.92, 1.14, 3.42], [0, 2, 78, 90, 0, -1, -1.42, 1.14, 3.42, 1.42, 1.14, 3.42, 1.42, 1.7, 1.28], [0, 2, 78, 90, 0, -1, -1.42, 1.14, 3.42, 1.42, 1.7, 1.28, -1.42, 1.7, 1.28], [0, 5, 20, 23, 0, -1, -1.42, 1.7, 1.28, 1.42, 1.7, 1.28, 1.42, 1.72, -3.26], [0, 5, 20, 23, 0, -1, -1.42, 1.7, 1.28, 1.42, 1.72, -3.26, -1.42, 1.72, -3.26], [0, 6, 28, 32, 0, -1, -0.92, 1.72, -3.26, 0.92, 1.72, -3.26, 0.92, 1.58, -3.46], [0, 6, 28, 32, 0, -1, -0.92, 1.72, -3.26, 0.92, 1.58, -3.46, -0.92, 1.58, -3.46], [0, 6, 28, 32, 0, -1, -0.92, 1.58, -3.46, 0.92, 1.58, -3.46, 0.92, 0.88, -3.42], [0, 6, 28, 32, 0, -1, -0.92, 1.58, -3.46, 0.92, 0.88, -3.42, -0.92, 0.88, -3.42], [0, 6, 26, 30, 0, -1, -0.92, 0.88, -3.42, 0.92, 0.88, -3.42, 0.92, 0.52, -3.28], [0, 6, 26, 30, 0, -1, -0.92, 0.88, -3.42, 0.92, 0.52, -3.28, -0.92, 0.52, -3.28], [0, 7, 46, 53, 0, -1, 1.5, 1.03, 3.2, 1.5, 1.03, -3.35, 1.5, 1.7, -3.35], [0, 7, 46, 53, 0, -1, 1.5, 1.03, 3.2, 1.5, 1.7, -3.35, 1.5, 1.68, 1.28], [0, 7, 46, 53, 0, -1, 1.5, 1.03, 3.2, 1.5, 1.68, 1.28, 1.5, 1.18, 3.2], [0, 7, 46, 53, 0, -1, -1.5, 1.18, 3.2, -1.5, 1.68, 1.28, -1.5, 1.7, -3.35], [0, 7, 46, 53, 0, -1, -1.5, 1.18, 3.2, -1.5, 1.7, -3.35, -1.5, 1.03, -3.35], [0, 7, 46, 53, 0, -1, -1.5, 1.18, 3.2, -1.5, 1.03, -3.35, -1.5, 1.03, 3.2], [0, 7, 40, 46, 0, -1, 0.92, 0.48, 2.82, 0.92, 0.52, -3.3, 0.92, 1.03, -3.42], [0, 7, 40, 46, 0, -1, 0.92, 0.48, 2.82, 0.92, 1.03, -3.42, 0.92, 1.03, 3.45], [0, 7, 40, 46, 0, -1, -0.92, 1.03, 3.45, -0.92, 1.03, -3.42, -0.92, 0.52, -3.3], [0, 7, 40, 46, 0, -1, -0.92, 1.03, 3.45, -0.92, 0.52, -3.3, -0.92, 0.48, 2.82], [0, 1, 42, 130, 1, -1, 1.615, 0.7, 2.72, 1.615, 0.7, -3.2, 1.615, 1.3, -3.2], [0, 1, 42, 130, 1, -1, 1.615, 0.7, 2.72, 1.615, 1.3, -3.2, 1.615, 1.3, 2.72], [0, 1, 42, 130, 1, -1, -1.615, 0.7, -3.2, -1.615, 0.7, 2.72, -1.615, 1.3, 2.72], [0, 1, 42, 130, 1, -1, -1.615, 0.7, -3.2, -1.615, 1.3, 2.72, -1.615, 1.3, -3.2], [0, 2, 170, 195, 0, -1, 0.92, 1.03, 3.2, 1.5, 1.03, 3.2, 1.5, 1.18, 3.2], [0, 2, 170, 195, 0, -1, 0.92, 1.03, 3.2, 1.5, 1.18, 3.2, 0.92, 1.18, 3.2], [0, 6, 26, 30, 0, -1, 0.92, 1.03, -3.38, 1.5, 1.03, -3.38, 1.5, 1.68, -3.38], [0, 6, 26, 30, 0, -1, 0.92, 1.03, -3.38, 1.5, 1.68, -3.38, 0.92, 1.68, -3.38], [0, 2, 170, 195, 0, -1, -1.5, 1.03, 3.2, -0.92, 1.03, 3.2, -0.92, 1.18, 3.2], [0, 2, 170, 195, 0, -1, -1.5, 1.03, 3.2, -0.92, 1.18, 3.2, -1.5, 1.18, 3.2], [0, 6, 26, 30, 0, -1, -1.5, 1.03, -3.38, -0.92, 1.03, -3.38, -0.92, 1.68, -3.38], [0, 6, 26, 30, 0, -1, -1.5, 1.03, -3.38, -0.92, 1.68, -3.38, -1.5, 1.68, -3.38], [1, 0, 150, 173, 0, -1, 0.24, 0.06, 0.82, 0.42, 0.06, 0.92, 0.47, 0.25, 1.18], [1, 0, 150, 173, 0, -1, 0.24, 0.06, 0.82, 0.47, 0.25, 1.18, 0.24, 0.25, 1], [1, 0, 165, 190, 0, -1, 0.42, 0.06, 0.92, 0.72, 0.06, 0.48, 0.86, 0.26, 0.58], [1, 0, 165, 190, 0, -1, 0.42, 0.06, 0.92, 0.86, 0.26, 0.58, 0.47, 0.25, 1.18], [1, 0, 140, 161, 0, -1, 0.72, 0.06, 0.48, 0.8, 0.06, -0.05, 0.95, 0.27, -0.05], [1, 0, 140, 161, 0, -1, 0.72, 0.06, 0.48, 0.95, 0.27, -0.05, 0.86, 0.26, 0.58], [1, 8, 60, 69, 0, -1, 0.8, 0.06, -0.05, 0.76, 0.07, -0.85, 0.9, 0.29, -0.95], [1, 8, 60, 69, 0, -1, 0.8, 0.06, -0.05, 0.9, 0.29, -0.95, 0.95, 0.27, -0.05], [1, 9, 36, 41, 0, -1, 0.76, 0.07, -0.85, 0.5, 0.1, -1.15, 0.58, 0.32, -1.32], [1, 9, 36, 41, 0, -1, 0.76, 0.07, -0.85, 0.58, 0.32, -1.32, 0.9, 0.29, -0.95], [1, 9, 36, 41, 0, -1, 0.5, 0.1, -1.15, -0.5, 0.1, -1.15, -0.58, 0.32, -1.32], [1, 9, 36, 41, 0, -1, 0.5, 0.1, -1.15, -0.58, 0.32, -1.32, 0.58, 0.32, -1.32], [1, 9, 36, 41, 0, -1, -0.5, 0.1, -1.15, -0.76, 0.07, -0.85, -0.9, 0.29, -0.95], [1, 9, 36, 41, 0, -1, -0.5, 0.1, -1.15, -0.9, 0.29, -0.95, -0.58, 0.32, -1.32], [1, 8, 60, 69, 0, -1, -0.76, 0.07, -0.85, -0.8, 0.06, -0.05, -0.95, 0.27, -0.05], [1, 8, 60, 69, 0, -1, -0.76, 0.07, -0.85, -0.95, 0.27, -0.05, -0.9, 0.29, -0.95], [1, 0, 140, 161, 0, -1, -0.8, 0.06, -0.05, -0.72, 0.06, 0.48, -0.86, 0.26, 0.58], [1, 0, 140, 161, 0, -1, -0.8, 0.06, -0.05, -0.86, 0.26, 0.58, -0.95, 0.27, -0.05], [1, 0, 165, 190, 0, -1, -0.72, 0.06, 0.48, -0.42, 0.06, 0.92, -0.47, 0.25, 1.18], [1, 0, 165, 190, 0, -1, -0.72, 0.06, 0.48, -0.47, 0.25, 1.18, -0.86, 0.26, 0.58], [1, 0, 150, 173, 0, -1, -0.42, 0.06, 0.92, -0.24, 0.06, 0.82, -0.24, 0.25, 1], [1, 0, 150, 173, 0, -1, -0.42, 0.06, 0.92, -0.24, 0.25, 1, -0.47, 0.25, 1.18], [1, 0, 150, 173, 0, -1, -0.24, 0.06, 0.82, 0.24, 0.06, 0.82, 0.24, 0.25, 1], [1, 0, 150, 173, 0, -1, -0.24, 0.06, 0.82, 0.24, 0.25, 1, -0.24, 0.25, 1], [1, 0, 150, 173, 0, -1, 0.24, 0.25, 1, 0.47, 0.25, 1.18, 0.36, 0.55, 0.66], [1, 0, 150, 173, 0, -1, 0.24, 0.25, 1, 0.36, 0.55, 0.66, 0.24, 0.54, 0.6], [1, 0, 165, 190, 0, -1, 0.47, 0.25, 1.18, 0.86, 0.26, 0.58, 0.6, 0.6, 0.26], [1, 0, 165, 190, 0, -1, 0.47, 0.25, 1.18, 0.6, 0.6, 0.26, 0.36, 0.55, 0.66], [1, 0, 140, 161, 0, -1, 0.86, 0.26, 0.58, 0.95, 0.27, -0.05, 0.68, 0.63, -0.08], [1, 0, 140, 161, 0, -1, 0.86, 0.26, 0.58, 0.68, 0.63, -0.08, 0.6, 0.6, 0.26], [1, 8, 60, 69, 0, -1, 0.95, 0.27, -0.05, 0.9, 0.29, -0.95, 0.66, 0.64, -0.82], [1, 8, 60, 69, 0, -1, 0.95, 0.27, -0.05, 0.66, 0.64, -0.82, 0.68, 0.63, -0.08], [1, 9, 36, 41, 0, -1, 0.9, 0.29, -0.95, 0.58, 0.32, -1.32, 0.44, 0.62, -1.06], [1, 9, 36, 41, 0, -1, 0.9, 0.29, -0.95, 0.44, 0.62, -1.06, 0.66, 0.64, -0.82], [1, 9, 36, 41, 0, -1, 0.58, 0.32, -1.32, -0.58, 0.32, -1.32, -0.44, 0.62, -1.06], [1, 9, 36, 41, 0, -1, 0.58, 0.32, -1.32, -0.44, 0.62, -1.06, 0.44, 0.62, -1.06], [1, 9, 36, 41, 0, -1, -0.58, 0.32, -1.32, -0.9, 0.29, -0.95, -0.66, 0.64, -0.82], [1, 9, 36, 41, 0, -1, -0.58, 0.32, -1.32, -0.66, 0.64, -0.82, -0.44, 0.62, -1.06], [1, 8, 60, 69, 0, -1, -0.9, 0.29, -0.95, -0.95, 0.27, -0.05, -0.68, 0.63, -0.08], [1, 8, 60, 69, 0, -1, -0.9, 0.29, -0.95, -0.68, 0.63, -0.08, -0.66, 0.64, -0.82], [1, 0, 140, 161, 0, -1, -0.95, 0.27, -0.05, -0.86, 0.26, 0.58, -0.6, 0.6, 0.26], [1, 0, 140, 161, 0, -1, -0.95, 0.27, -0.05, -0.6, 0.6, 0.26, -0.68, 0.63, -0.08], [1, 0, 165, 190, 0, -1, -0.86, 0.26, 0.58, -0.47, 0.25, 1.18, -0.36, 0.55, 0.66], [1, 0, 165, 190, 0, -1, -0.86, 0.26, 0.58, -0.36, 0.55, 0.66, -0.6, 0.6, 0.26], [1, 0, 150, 173, 0, -1, -0.47, 0.25, 1.18, -0.24, 0.25, 1, -0.24, 0.54, 0.6], [1, 0, 150, 173, 0, -1, -0.47, 0.25, 1.18, -0.24, 0.54, 0.6, -0.36, 0.55, 0.66], [1, 0, 150, 173, 0, -1, -0.24, 0.25, 1, 0.24, 0.25, 1, 0.24, 0.54, 0.6], [1, 0, 150, 173, 0, -1, -0.24, 0.25, 1, 0.24, 0.54, 0.6, -0.24, 0.54, 0.6], [1, 10, 20, 23, 0, -1, 0.24, 0.06, 0.82, 0.42, 0.06, 0.92, -0.42, 0.06, 0.92], [1, 10, 20, 23, 0, -1, 0.24, 0.06, 0.82, -0.42, 0.06, 0.92, -0.24, 0.06, 0.82], [1, 10, 20, 23, 0, -1, 0.42, 0.06, 0.92, 0.72, 0.06, 0.48, -0.72, 0.06, 0.48], [1, 10, 20, 23, 0, -1, 0.42, 0.06, 0.92, -0.72, 0.06, 0.48, -0.42, 0.06, 0.92], [1, 10, 20, 23, 0, -1, 0.72, 0.06, 0.48, 0.8, 0.06, -0.05, -0.8, 0.06, -0.05], [1, 10, 20, 23, 0, -1, 0.72, 0.06, 0.48, -0.8, 0.06, -0.05, -0.72, 0.06, 0.48], [1, 10, 20, 23, 0, -1, 0.8, 0.06, -0.05, 0.76, 0.07, -0.85, -0.76, 0.07, -0.85], [1, 10, 20, 23, 0, -1, 0.8, 0.06, -0.05, -0.76, 0.07, -0.85, -0.8, 0.06, -0.05], [1, 10, 20, 23, 0, -1, 0.76, 0.07, -0.85, 0.5, 0.1, -1.15, -0.5, 0.1, -1.15], [1, 10, 20, 23, 0, -1, 0.76, 0.07, -0.85, -0.5, 0.1, -1.15, -0.76, 0.07, -0.85], [1, 11, 22, 25, 0, -1, 0.24, 0.54, 0.6, 0.36, 0.55, 0.66, -0.36, 0.55, 0.66], [1, 11, 22, 25, 0, -1, 0.24, 0.54, 0.6, -0.36, 0.55, 0.66, -0.24, 0.54, 0.6], [1, 11, 22, 25, 0, -1, 0.36, 0.55, 0.66, 0.6, 0.6, 0.26, -0.6, 0.6, 0.26], [1, 11, 22, 25, 0, -1, 0.36, 0.55, 0.66, -0.6, 0.6, 0.26, -0.36, 0.55, 0.66], [1, 11, 22, 25, 0, -1, 0.6, 0.6, 0.26, 0.68, 0.63, -0.08, -0.68, 0.63, -0.08], [1, 11, 22, 25, 0, -1, 0.6, 0.6, 0.26, -0.68, 0.63, -0.08, -0.6, 0.6, 0.26], [1, 11, 22, 25, 0, -1, 0.68, 0.63, -0.08, 0.66, 0.64, -0.82, -0.66, 0.64, -0.82], [1, 11, 22, 25, 0, -1, 0.68, 0.63, -0.08, -0.66, 0.64, -0.82, -0.68, 0.63, -0.08], [1, 11, 22, 25, 0, -1, 0.66, 0.64, -0.82, 0.44, 0.62, -1.06, -0.44, 0.62, -1.06], [1, 11, 22, 25, 0, -1, 0.66, 0.64, -0.82, -0.44, 0.62, -1.06, -0.66, 0.64, -0.82], [1, 9, 30, 35, 0, -1, -0.5, 0.26, -1.25, 0.5, 0.26, -1.25, 0.44, 0.62, -1.06], [1, 9, 30, 35, 0, -1, -0.5, 0.26, -1.25, 0.44, 0.62, -1.06, -0.44, 0.62, -1.06], [2, 12, 170, 195, 0, -1, -0.22, -0.24, 0.57, 0.22, -0.24, 0.57, 0.22, 0.18, 0.57], [2, 12, 170, 195, 0, -1, -0.22, -0.24, 0.57, 0.22, 0.18, 0.57, -0.22, 0.18, 0.57]], modules: [[0, "engine", -0.48, 1.1, 1.9, 0.425, 0.4, 0.7, 150], [0, "trans", 0, 0.85, 2.8, 0.75, 0.25, 0.25, 120], [0, "driver", 0.48, 1.1, 1.65, 0.3, 0.4, 0.4, 70], [0, "fuel", 0.55, 0.85, -0.2, 0.35, 0.25, 0.45, 90], [0, "gunner", 0.45, 1.1, 0.35, 0.25, 0.4, 0.3, 70], [0, "commander", -0.45, 1.1, 0.1, 0.25, 0.4, 0.3, 70], [1, "breech", 0, 0.34, -0.05, 0.15, 0.14, 0.5, 110], [1, "ring", 0, -0.01, 0, 0.8, 0.05, 0.8, 120], [1, "ammo", 0, 0.36, -0.75, 0.45, 0.15, 0.25, 90], [0, "ammo", 0, 0.85, -1.6, 0.6, 0.25, 0.45, 100], [1, "optics", 0.3, 0.84, 0, 0.17, 0.18, 0.17, 45]], track: { x: 1.21, w: 0.5, z0: -3.02, z1: 2.98, r: 0.345 } }, halberd: { half: [1.72, 0.54, 3.92], cy: 0.98, muzzle: 6.3, height: 2.05, wheeled: false, turret: [0, 1.4, 1.2], gun: [0, 1.4, 1.2], eraN: 8, kitEra: [0, 1, 2, 3, 4, 5, 6, 7], baseEra: [], zones: ["SK", "HS", "UFP", "HB", "LFP", "HT", "HR", "TF", "TS", "TT", "GM", "CUP"], armor: [[0, 0, 130, 380, 2, 0, 1.805, 0.6, 3, 1.805, 0.6, 1.34, 1.805, 1.1, 1.34], [0, 0, 130, 380, 2, 0, 1.805, 0.6, 3, 1.805, 1.1, 1.34, 1.805, 1.1, 3], [0, 0, 130, 380, 2, 1, 1.805, 0.6, 1.28, 1.805, 0.6, -0.38, 1.805, 1.1, -0.38], [0, 0, 130, 380, 2, 1, 1.805, 0.6, 1.28, 1.805, 1.1, -0.38, 1.805, 1.1, 1.28], [0, 1, 130, 380, 2, 2, 1.649, 1.184, 0.4, 1.649, 1.184, -1.8, 1.297, 1.584, -1.8], [0, 1, 130, 380, 2, 2, 1.649, 1.184, 0.4, 1.297, 1.584, -1.8, 1.297, 1.584, 0.4], [0, 0, 130, 380, 2, 3, -1.805, 0.6, 1.34, -1.805, 0.6, 3, -1.805, 1.1, 3], [0, 0, 130, 380, 2, 3, -1.805, 0.6, 1.34, -1.805, 1.1, 3, -1.805, 1.1, 1.34], [0, 0, 130, 380, 2, 4, -1.805, 0.6, -0.38, -1.805, 0.6, 1.28, -1.805, 1.1, 1.28], [0, 0, 130, 380, 2, 4, -1.805, 0.6, -0.38, -1.805, 1.1, 1.28, -1.805, 1.1, -0.38], [0, 1, 130, 380, 2, 5, -1.649, 1.184, -1.8, -1.649, 1.184, 0.4, -1.297, 1.584, 0.4], [0, 1, 130, 380, 2, 5, -1.649, 1.184, -1.8, -1.297, 1.584, 0.4, -1.297, 1.584, -1.8], [0, 2, 130, 380, 2, 6, 0.46, 1.44, 1.333, 1.24, 1.44, 1.333, 1.16, 1.578, 0.573], [0, 2, 130, 380, 2, 6, 0.46, 1.44, 1.333, 1.16, 1.578, 0.573, 0.46, 1.578, 0.573], [0, 2, 130, 380, 2, 7, -1.24, 1.44, 1.333, -0.46, 1.44, 1.333, -0.46, 1.578, 0.573], [0, 2, 130, 380, 2, 7, -1.24, 1.44, 1.333, -0.46, 1.578, 0.573, -1.16, 1.578, 0.573], [0, 3, 20, 23, 0, -1, -0.98, 0.47, -3.68, 0.98, 0.47, -3.68, 0.98, 0.44, 3.05], [0, 3, 20, 23, 0, -1, -0.98, 0.47, -3.68, 0.98, 0.44, 3.05, -0.98, 0.44, 3.05], [0, 4, 190, 218, 0, -1, -0.98, 0.44, 3.05, 0.98, 0.44, 3.05, 0.98, 0.8, 3.92], [0, 4, 190, 218, 0, -1, -0.98, 0.44, 3.05, 0.98, 0.8, 3.92, -0.98, 0.8, 3.92], [0, 4, 340, 391, 0, -1, -0.98, 0.8, 3.92, 0.98, 0.8, 3.92, 0.98, 0.92, 3.8], [0, 4, 340, 391, 0, -1, -0.98, 0.8, 3.92, 0.98, 0.92, 3.8, -0.98, 0.92, 3.8], [0, 2, 173, 199, 0, -1, -1.5, 0.92, 3.8, 1.5, 0.92, 3.8, 1.5, 1.52, 0.5], [0, 2, 173, 199, 0, -1, -1.5, 0.92, 3.8, 1.5, 1.52, 0.5, -1.5, 1.52, 0.5], [0, 5, 34, 39, 0, -1, -1.5, 1.52, 0.5, 1.5, 1.52, 0.5, 1.5, 1.58, -1.9], [0, 5, 34, 39, 0, -1, -1.5, 1.52, 0.5, 1.5, 1.58, -1.9, -1.5, 1.58, -1.9], [0, 5, 34, 39, 0, -1, -1.5, 1.58, -1.9, 1.5, 1.58, -1.9, 1.5, 1.38, -2.12], [0, 5, 34, 39, 0, -1, -1.5, 1.58, -1.9, 1.5, 1.38, -2.12, -1.5, 1.38, -2.12], [0, 5, 26, 30, 0, -1, -1.5, 1.38, -2.12, 1.5, 1.38, -2.12, 1.5, 1.36, -3.62], [0, 5, 26, 30, 0, -1, -1.5, 1.38, -2.12, 1.5, 1.36, -3.62, -1.5, 1.36, -3.62], [0, 6, 42, 48, 0, -1, -0.98, 1.36, -3.62, 0.98, 1.36, -3.62, 0.98, 1.16, -3.86], [0, 6, 42, 48, 0, -1, -0.98, 1.36, -3.62, 0.98, 1.16, -3.86, -0.98, 1.16, -3.86], [0, 6, 42, 48, 0, -1, -0.98, 1.16, -3.86, 0.98, 1.16, -3.86, 0.98, 0.76, -3.8], [0, 6, 42, 48, 0, -1, -0.98, 1.16, -3.86, 0.98, 0.76, -3.8, -0.98, 0.76, -3.8], [0, 6, 38, 44, 0, -1, -0.98, 0.76, -3.8, 0.98, 0.76, -3.8, 0.98, 0.47, -3.68], [0, 6, 38, 44, 0, -1, -0.98, 0.76, -3.8, 0.98, 0.47, -3.68, -0.98, 0.47, -3.68], [0, 1, 60, 69, 0, -1, 1.62, 0.985, 3.42, 1.62, 0.985, -3.7, 1.62, 1.16, -3.7], [0, 1, 60, 69, 0, -1, 1.62, 0.985, 3.42, 1.62, 1.16, -3.7, 1.62, 1.1, 0.5], [0, 1, 60, 69, 0, -1, 1.62, 0.985, 3.42, 1.62, 1.1, 0.5, 1.62, 1, 3.42], [0, 1, 60, 69, 0, -1, -1.62, 1, 3.42, -1.62, 1.1, 0.5, -1.62, 1.16, -3.7], [0, 1, 60, 69, 0, -1, -1.62, 1, 3.42, -1.62, 1.16, -3.7, -1.62, 0.985, -3.7], [0, 1, 60, 69, 0, -1, -1.62, 1, 3.42, -1.62, 0.985, -3.7, -1.62, 0.985, 3.42], [0, 1, 58, 67, 0, -1, 0.98, 0.44, 3.05, 0.98, 0.47, -3.7, 0.98, 0.985, -3.84], [0, 1, 58, 67, 0, -1, 0.98, 0.44, 3.05, 0.98, 0.985, -3.84, 0.98, 0.985, 3.7], [0, 1, 58, 67, 0, -1, -0.98, 0.985, 3.7, -0.98, 0.985, -3.84, -0.98, 0.47, -3.7], [0, 1, 58, 67, 0, -1, -0.98, 0.985, 3.7, -0.98, 0.47, -3.7, -0.98, 0.44, 3.05], [0, 0, 34, 95, 1, -1, 1.71, 0.56, 3.05, 1.71, 0.56, -3.1, 1.71, 1.12, -3.1], [0, 0, 34, 95, 1, -1, 1.71, 0.56, 3.05, 1.71, 1.12, -3.1, 1.71, 1.12, 3.05], [0, 0, 34, 95, 1, -1, -1.71, 0.56, -3.1, -1.71, 0.56, 3.05, -1.71, 1.12, 3.05], [0, 0, 34, 95, 1, -1, -1.71, 0.56, -3.1, -1.71, 1.12, 3.05, -1.71, 1.12, -3.1], [0, 1, 80, 92, 0, -1, 1.62, 1.11, 0.5, 1.62, 1.11, -1.9, 1.22, 1.565, -1.9], [0, 1, 80, 92, 0, -1, 1.62, 1.11, 0.5, 1.22, 1.565, -1.9, 1.22, 1.565, 0.5], [0, 1, 75, 86, 0, -1, 1.62, 1, 3.42, 1.62, 1.1, 0.5, 1.22, 1.515, 0.5], [0, 1, 75, 86, 0, -1, 1.62, 1, 3.42, 1.22, 1.515, 0.5, 1.52, 1.012, 3.42], [0, 1, 45, 52, 0, -1, 1.62, 1.16, -2.1, 1.62, 1.16, -3.7, 1.48, 1.355, -3.6], [0, 1, 45, 52, 0, -1, 1.62, 1.16, -2.1, 1.48, 1.355, -3.6, 1.46, 1.375, -2.1], [0, 6, 40, 46, 0, -1, 0.98, 0.985, -3.7, 1.62, 0.985, -3.7, 1.62, 1.35, -3.7], [0, 6, 40, 46, 0, -1, 0.98, 0.985, -3.7, 1.62, 1.35, -3.7, 0.98, 1.35, -3.7], [0, 1, 80, 92, 0, -1, -1.62, 1.11, -1.9, -1.62, 1.11, 0.5, -1.22, 1.565, 0.5], [0, 1, 80, 92, 0, -1, -1.62, 1.11, -1.9, -1.22, 1.565, 0.5, -1.22, 1.565, -1.9], [0, 1, 75, 86, 0, -1, -1.62, 1.1, 0.5, -1.62, 1, 3.42, -1.52, 1.012, 3.42], [0, 1, 75, 86, 0, -1, -1.62, 1.1, 0.5, -1.52, 1.012, 3.42, -1.22, 1.515, 0.5], [0, 1, 45, 52, 0, -1, -1.62, 1.16, -3.7, -1.62, 1.16, -2.1, -1.46, 1.375, -2.1], [0, 1, 45, 52, 0, -1, -1.62, 1.16, -3.7, -1.46, 1.375, -2.1, -1.48, 1.355, -3.6], [0, 6, 40, 46, 0, -1, -1.62, 0.985, -3.7, -0.98, 0.985, -3.7, -0.98, 1.35, -3.7], [0, 6, 40, 46, 0, -1, -1.62, 0.985, -3.7, -0.98, 1.35, -3.7, -1.62, 1.35, -3.7], [1, 7, 420, 483, 0, -1, -0.34, -0.3, 0.42, 0.34, -0.3, 0.42, 0.31, 0.24, 0.28], [1, 7, 420, 483, 0, -1, -0.34, -0.3, 0.42, 0.31, 0.24, 0.28, -0.31, 0.24, 0.28], [1, 8, 200, 230, 0, -1, 0.34, -0.3, 0.42, 0.42, -0.16, -0.58, 0.42, 0.22, -0.58], [1, 8, 200, 230, 0, -1, 0.34, -0.3, 0.42, 0.42, 0.22, -0.58, 0.31, 0.24, 0.28], [1, 8, 200, 230, 0, -1, -0.42, -0.16, -0.58, -0.34, -0.3, 0.42, -0.31, 0.24, 0.28], [1, 8, 200, 230, 0, -1, -0.42, -0.16, -0.58, -0.31, 0.24, 0.28, -0.42, 0.22, -0.58], [1, 9, 60, 69, 0, -1, -0.31, 0.24, 0.28, 0.31, 0.24, 0.28, 0.42, 0.22, -0.58], [1, 9, 60, 69, 0, -1, -0.31, 0.24, 0.28, 0.42, 0.22, -0.58, -0.42, 0.22, -0.58], [2, 10, 446, 512, 0, -1, -0.24, -0.24, 0.54, 0.24, -0.24, 0.54, 0.24, 0.22, 0.54], [2, 10, 446, 512, 0, -1, -0.24, -0.24, 0.54, 0.24, 0.22, 0.54, -0.24, 0.22, 0.54], [0, 11, 130, 150, 0, -1, 0.28, 1.55, -0.28, 0.82, 1.55, -0.28, 0.76, 1.68, -0.34], [0, 11, 130, 150, 0, -1, 0.28, 1.55, -0.28, 0.76, 1.68, -0.34, 0.34, 1.68, -0.34], [0, 11, 130, 150, 0, -1, 0.82, 1.55, -0.28, 0.82, 1.55, -0.82, 0.76, 1.68, -0.76], [0, 11, 130, 150, 0, -1, 0.82, 1.55, -0.28, 0.76, 1.68, -0.76, 0.76, 1.68, -0.34], [0, 11, 130, 150, 0, -1, 0.82, 1.55, -0.82, 0.28, 1.55, -0.82, 0.34, 1.68, -0.76], [0, 11, 130, 150, 0, -1, 0.82, 1.55, -0.82, 0.34, 1.68, -0.76, 0.76, 1.68, -0.76], [0, 11, 130, 150, 0, -1, 0.28, 1.55, -0.82, 0.28, 1.55, -0.28, 0.34, 1.68, -0.34], [0, 11, 130, 150, 0, -1, 0.28, 1.55, -0.82, 0.34, 1.68, -0.34, 0.34, 1.68, -0.76], [0, 11, 40, 46, 0, -1, 0.34, 1.68, -0.34, 0.76, 1.68, -0.34, 0.76, 1.68, -0.76], [0, 11, 40, 46, 0, -1, 0.34, 1.68, -0.34, 0.76, 1.68, -0.76, 0.34, 1.68, -0.76], [0, 11, 210, 241, 0, -1, 0.41, 1.44, 0.48, 0.83, 1.44, 0.48, 0.83, 1.65, 0.48], [0, 11, 210, 241, 0, -1, 0.41, 1.44, 0.48, 0.83, 1.65, 0.48, 0.41, 1.65, 0.48]], modules: [[0, "engine", 0, 0.9, -2.6, 0.8, 0.325, 0.8, 180], [0, "trans", 0, 0.78, -3.5, 0.75, 0.225, 0.25, 140], [0, "driver", -0.58, 1, -0.3, 0.25, 0.35, 0.35, 70], [0, "gunner", 0.58, 1, 0.1, 0.25, 0.35, 0.3, 70], [0, "commander", 0.55, 1.1, -0.65, 0.25, 0.35, 0.3, 70], [0, "ammo", 0, 0.95, -1.45, 0.75, 0.3, 0.4, 120], [0, "fuel", 0.62, 0.7, 2.1, 0.25, 0.2, 0.55, 100], [1, "breech", 0, 0, -0.85, 0.21, 0.18, 0.85, 140], [1, "ring", 0, -0.2, -0.1, 0.45, 0.1, 0.25, 120], [0, "optics", 0.62, 1.56, 0.3, 0.2, 0.1, 0.19, 45], [0, "optics", -0.55, 1.78, -0.35, 0.18, 0.18, 0.18, 45]], track: { x: 1.31, w: 0.6, z0: -3.12, z1: 3.2, r: 0.355 } } };

// src/shared/tanks.ts
var TANK_IDS = ["warden", "borzoi", "rampart", "specter", "kestrel", "jackal", "viper", "halberd"];
var SPECIAL = {
  overwatch: { name: "Overwatch", desc: "Fire control locks in: half the spread and twice the settling speed.", dur: 8, cd: 32 },
  surge: { name: "Loader surge", desc: "The autoloader overdrives: 40% faster reload.", dur: 11, cd: 36 },
  bulwark: { name: "Bulwark", desc: "Brace for impact: 35% less damage, modules cannot break, slower drive.", dur: 7, cd: 38 },
  ghost: { name: "Ghost", desc: "Drop off enemy sensors and the minimap until you fire.", dur: 11, cd: 36 },
  recon: { name: "Recon sweep", desc: "Mast radar shows your team every enemy around you, even behind walls.", dur: 7, cd: 34 },
  sprint: { name: "Overboost", desc: "All power to the wheels: big burst of speed and grip.", dur: 6, cd: 26 },
  atgm: { name: "Missile", desc: "Launch a guided top-attack missile. Keep the sight on target.", dur: 0, cd: 13 },
  siege: { name: "Siege stance", desc: "Dig in: 28% faster reload, pinpoint accuracy, wider gun arc. You cannot drive.", dur: 60, cd: 3 }
};
var am = (kind, name, pen, pen800, dmg, vel, splash, note) => ({ kind, name, pen, pen800, dmg, vel, splash, note });
var AP = "Fast long-rod penetrator. Best all-round choice against armour.";
var HT = "Shaped charge. Deep penetration at any range, but reactive armour, side skirts and active protection stop it.";
var HE = "High explosive. Always hurts light armour, breaks tracks and damages everything near the blast.";
var S = (o) => ({ ...o, turn: o.turn * DEG, turret: o.turret * DEG, elevRate: o.elevRate * DEG, dep: o.dep * DEG, elev: o.elev * DEG, arc: o.arc ? o.arc * DEG : Math.PI });
var TANKS = {
  warden: S({
    id: "warden",
    code: "MBT-7",
    name: "Warden",
    cls: "Battle tank",
    role: "All-rounder",
    blurb: "Strong turret, good gun depression and honest speed. If you are unsure, take the Warden and fight from a ridge.",
    hp: 2500,
    mass: 62,
    vF: 18.6,
    vR: 8.6,
    acc: 4.6,
    vk: 5.2,
    turn: 45,
    grip: 10,
    turret: 42,
    elevRate: 28,
    dep: 9,
    elev: 20,
    reload: 6.6,
    mag: 1,
    rof: 0,
    disp: 1.9,
    aim: 1.5,
    bMove: 5.2,
    bTurn: 4.4,
    bTur: 2.6,
    bFire: 6.5,
    ammo: [am("AP", "M338 sabot", 700, 640, 480, 1150, 0, AP), am("HEAT", "MP-T shaped charge", 820, 820, 550, 780, 1.6, HT), am("HE", "HE-FRAG", 75, 75, 700, 640, 6, HE)],
    view: 380,
    sig: 1,
    smoke: 2,
    special: "overwatch",
    price: 0,
    level: 1,
    stars: [4, 4, 3, 4]
  }),
  borzoi: S({
    id: "borzoi",
    code: "MBT-90",
    name: "Borzoi",
    cls: "Battle tank",
    role: "Low-profile brawler",
    blurb: "Barely two metres tall and wrapped in reactive bricks. Hard to hit, slow to back out. Commit to the fight.",
    hp: 2350,
    mass: 48,
    vF: 18,
    vR: 5.2,
    acc: 5,
    vk: 5.2,
    turn: 46,
    grip: 10,
    turret: 40,
    elevRate: 24,
    dep: 5.5,
    elev: 16,
    reload: 6.3,
    mag: 1,
    rof: 0,
    disp: 2.1,
    aim: 1.7,
    bMove: 5.4,
    bTurn: 4.6,
    bTur: 2.8,
    bFire: 6.8,
    ammo: [am("AP", "3BM sabot", 715, 650, 470, 1200, 0, AP), am("HEAT", "3BK shaped charge", 850, 850, 560, 800, 1.6, HT), am("HE", "3OF HE-FRAG", 75, 75, 760, 640, 6.4, HE)],
    view: 350,
    sig: 0.86,
    smoke: 2,
    special: "surge",
    price: 0,
    level: 1,
    stars: [4, 4, 3, 4]
  }),
  kestrel: S({
    id: "kestrel",
    code: "LT-5",
    name: "Kestrel",
    cls: "Light",
    role: "Scout and flanker",
    blurb: "The eyes of the team. Never trade shots head on: find a flank, put two rounds in the engine and vanish.",
    hp: 1890,
    mass: 28,
    vF: 22.5,
    vR: 12.5,
    acc: 7,
    vk: 6,
    turn: 62,
    grip: 11,
    turret: 60,
    elevRate: 34,
    dep: 10,
    elev: 22,
    reload: 4.6,
    mag: 1,
    rof: 0,
    disp: 2,
    aim: 1.25,
    bMove: 3.6,
    bTurn: 3.4,
    bTur: 2,
    bFire: 5.4,
    ammo: [am("AP", "M900 sabot", 570, 515, 345, 1150, 0, AP), am("HEAT", "M456 shaped charge", 660, 660, 395, 800, 1.4, HT), am("HE", "HE plugged", 60, 60, 490, 640, 5, HE)],
    view: 450,
    sig: 0.78,
    smoke: 3,
    special: "recon",
    price: 0,
    level: 1,
    stars: [3, 1, 5, 4]
  }),
  rampart: S({
    id: "rampart",
    code: "HBT-1",
    name: "Rampart",
    cls: "Heavy",
    role: "Breakthrough",
    blurb: "Seventy-eight tonnes of layered plate behind a 130 mm gun. Lead the push, angle the hull and let them bounce.",
    hp: 2840,
    mass: 78,
    vF: 13.8,
    vR: 6.2,
    acc: 3.6,
    vk: 4.4,
    turn: 33,
    grip: 11,
    turret: 30,
    elevRate: 20,
    dep: 8,
    elev: 18,
    reload: 9.2,
    mag: 1,
    rof: 0,
    disp: 2,
    aim: 2,
    bMove: 6,
    bTurn: 5,
    bTur: 3.4,
    bFire: 7.6,
    ammo: [am("AP", "130 mm sabot", 800, 735, 610, 1180, 0, AP), am("HEAT", "130 mm shaped charge", 900, 900, 690, 760, 1.8, HT), am("HE", "130 mm HE", 90, 90, 900, 620, 7, HE)],
    view: 340,
    sig: 1.15,
    smoke: 2,
    special: "bulwark",
    price: 2600,
    level: 3,
    stars: [5, 5, 1, 3]
  }),
  jackal: S({
    id: "jackal",
    code: "WTD-8",
    name: "Jackal",
    cls: "Tank destroyer",
    role: "Hit and run",
    blurb: "Eight wheels and a full-size 120 mm gun. Reaches the best position first and leaves before the reply lands.",
    hp: 1910,
    mass: 27,
    vF: 26,
    vR: 11,
    acc: 6.4,
    vk: 7,
    turn: 40,
    grip: 8,
    turret: 44,
    elevRate: 28,
    dep: 8,
    elev: 20,
    reload: 6.2,
    mag: 1,
    rof: 0,
    disp: 1.9,
    aim: 1.5,
    bMove: 5.4,
    bTurn: 4.6,
    bTur: 2.6,
    bFire: 8,
    ammo: [am("AP", "M338 sabot", 690, 630, 465, 1150, 0, AP), am("HEAT", "MP-T shaped charge", 800, 800, 540, 780, 1.6, HT), am("HE", "HE-FRAG", 75, 75, 690, 640, 6, HE)],
    view: 420,
    sig: 0.92,
    smoke: 2,
    special: "sprint",
    price: 3400,
    level: 5,
    stars: [4, 1, 5, 4]
  }),
  viper: S({
    id: "viper",
    code: "IFV-40",
    name: "Viper",
    cls: "Fighting vehicle",
    role: "Skirmisher",
    blurb: "A 40 mm autocannon that shreds flanks and strips reactive armour, plus a top-attack missile for the big targets.",
    hp: 2270,
    mass: 40,
    vF: 20,
    vR: 9.5,
    acc: 5.6,
    vk: 5.4,
    turn: 52,
    grip: 10,
    turret: 66,
    elevRate: 44,
    dep: 10,
    elev: 42,
    reload: 4.4,
    mag: 12,
    rof: 0.21,
    disp: 2.6,
    aim: 1,
    bMove: 2.8,
    bTurn: 2.4,
    bTur: 1.6,
    bFire: 0.55,
    ammo: [am("AP", "40 mm sabot", 215, 175, 71, 1250, 0, "Punches through sides and rears. Useless against frontal armour."), am("HE", "40 mm airburst", 40, 40, 54, 900, 2.2, "Small blasts that strip reactive armour, break tracks and ignore angles.")],
    view: 410,
    sig: 0.95,
    smoke: 2,
    special: "atgm",
    price: 4200,
    level: 7,
    stars: [4, 2, 4, 4]
  }),
  specter: S({
    id: "specter",
    code: "XM-14",
    name: "Specter",
    cls: "Battle tank",
    role: "Ambusher",
    blurb: "Unmanned turret, faceted hull, crew sealed in the nose. Enemies lose you at half the usual distance.",
    hp: 2250,
    mass: 52,
    vF: 19.6,
    vR: 9.2,
    acc: 5.1,
    vk: 5.4,
    turn: 47,
    grip: 10,
    turret: 48,
    elevRate: 30,
    dep: 8,
    elev: 20,
    reload: 6.2,
    mag: 1,
    rof: 0,
    disp: 1.8,
    aim: 1.45,
    bMove: 4.8,
    bTurn: 4,
    bTur: 2.4,
    bFire: 6.2,
    ammo: [am("AP", "Vacuum-1 sabot", 710, 655, 450, 1220, 0, AP), am("HEAT", "Tandem shaped charge", 840, 840, 530, 800, 1.6, HT), am("HE", "Programmable HE", 75, 75, 680, 660, 6, HE)],
    view: 390,
    sig: 0.62,
    smoke: 2,
    special: "ghost",
    price: 5600,
    level: 9,
    stars: [4, 3, 4, 5]
  }),
  halberd: S({
    id: "halberd",
    code: "TD-140",
    name: "Halberd",
    cls: "Tank destroyer",
    role: "Sniper",
    blurb: "No turret, almost no height, and the biggest gun on the field. Dig in, wait, and end the argument.",
    hp: 2280,
    mass: 55,
    vF: 15,
    vR: 9.5,
    acc: 4,
    vk: 4.8,
    turn: 40,
    grip: 10,
    turret: 24,
    elevRate: 20,
    dep: 9,
    elev: 14,
    arc: 11,
    reload: 7.4,
    mag: 1,
    rof: 0,
    disp: 1.5,
    aim: 1.7,
    bMove: 6.4,
    bTurn: 5.2,
    bTur: 2.6,
    bFire: 7.8,
    ammo: [am("AP", "140 mm sabot", 930, 870, 690, 1300, 0, AP), am("HEAT", "140 mm shaped charge", 980, 980, 760, 820, 1.8, HT), am("HE", "140 mm HE", 95, 95, 990, 640, 7.4, HE)],
    view: 420,
    sig: 0.74,
    smoke: 1,
    special: "siege",
    price: 7e3,
    level: 11,
    stars: [5, 4, 2, 4]
  })
};
var ATGM = am("ATGM", "Top-attack missile", 760, 760, 620, 165, 2.4, HT);
var SLOTS = ["gun", "armor", "engine", "system"];
var MODS = {
  gun: [{ id: "std", name: "Service barrel", plus: "Balanced", minus: "", price: 0 }, { id: "hv", name: "High-velocity barrel", plus: "+7% penetration, +12% shell speed", minus: "-9% rate of fire, -12% turret speed", price: 900 }, { id: "qb", name: "Quick breech", plus: "+10% rate of fire", minus: "-6% penetration, -5% damage", price: 900 }],
  armor: [{ id: "std", name: "Standard plate", plus: "Balanced", minus: "", price: 0 }, { id: "era", name: "Reactive kit", plus: "Extra reactive bricks on the front and flanks", minus: "-6% top speed, -9% acceleration", price: 1200 }, { id: "lt", name: "Stripped kit", plus: "+6% top speed, +10% acceleration, +6% turning", minus: "-8% hit points", price: 800 }],
  engine: [{ id: "std", name: "Diesel", plus: "Balanced", minus: "", price: 0 }, { id: "turb", name: "Gas turbine", plus: "+14% acceleration, +5% top speed", minus: "Heard and spotted from 25% further", price: 1e3 }, { id: "trq", name: "High-torque diesel", plus: "+14% turning, +25% reverse speed", minus: "-6% top speed", price: 900 }],
  system: [{ id: "aps", name: "Hard-kill APS", plus: "Shoots down 2 incoming HEAT rounds or missiles, then recharges", minus: "No effect on sabot", price: 0 }, { id: "fcs", name: "Advanced fire control", plus: "-16% spread, 18% faster settling", minus: "No active protection", price: 1100 }, { id: "rep", name: "Combat engineers", plus: "Damage control ready 35% sooner, modules fixed 40% faster", minus: "No active protection", price: 1e3 }, { id: "sig", name: "Signature netting", plus: "Spotted from 25% closer", minus: "No active protection", price: 1e3 }]
};
var cleanLoadout = (l) => {
  const a = Array.isArray(l) ? l : [];
  return SLOTS.map((s, i) => {
    const v = Number(a[i]) | 0;
    return v >= 0 && v < MODS[s].length ? v : 0;
  });
};
var HULLS = hulls_default;
var cache = /* @__PURE__ */ new Map();
function derive(id, lo2) {
  const key = id + lo2.join("");
  let d = cache.get(key);
  if (d) return d;
  const s = TANKS[id], hull = HULLS[id];
  const m = SLOTS.map((k, i) => MODS[k][lo2[i]].id);
  d = { ...s, ammo: s.ammo.map((a) => ({ ...a })), lo: lo2, aps: 0, repairCd: 42, repairRate: 1, era: hull.baseEra.reduce((a, g) => a | 1 << g, 0), hull };
  if (m[0] === "hv") {
    d.ammo.forEach((a) => {
      a.pen *= 1.07;
      a.pen800 *= 1.07;
      a.vel *= 1.12;
    });
    d.reload *= 1.09;
    d.rof *= 1.09;
    d.turret *= 0.88;
  }
  if (m[0] === "qb") {
    d.ammo.forEach((a) => {
      a.pen *= 0.94;
      a.pen800 *= 0.94;
      a.dmg *= 0.95;
    });
    d.reload *= 0.9;
    d.rof *= 0.92;
  }
  if (m[1] === "era") {
    d.vF *= 0.94;
    d.acc *= 0.91;
    d.era |= hull.kitEra.reduce((a, g) => a | 1 << g, 0);
  }
  if (m[1] === "lt") {
    d.vF *= 1.06;
    d.acc *= 1.1;
    d.turn *= 1.06;
    d.hp = Math.round(d.hp * 0.92);
  }
  if (m[2] === "turb") {
    d.acc *= 1.14;
    d.vF *= 1.05;
    d.sig *= 1.25;
  }
  if (m[2] === "trq") {
    d.turn *= 1.14;
    d.vR *= 1.25;
    d.vF *= 0.94;
  }
  if (m[3] === "aps") d.aps = 2;
  if (m[3] === "fcs") {
    d.disp *= 0.84;
    d.aim *= 0.82;
  }
  if (m[3] === "rep") {
    d.repairCd *= 0.65;
    d.repairRate = 1.4;
  }
  if (m[3] === "sig") d.sig *= 0.75;
  cache.set(key, d);
  return d;
}
var penAt = (a, dist) => a.pen + (a.pen800 - a.pen) * Math.min(1.4, dist / 800);

// src/shared/physics.ts
var DT = 1 / 30;
var GRAV = 9.81;
var newPhys = () => ({ x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, vx: 0, vy: 0, vz: 0, w: 0, tur: 0, gun: 0, air: 0, lx: 0, lz: 0, lt: 0 });
var M = new Array(9).fill(0);
var v3 = [0, 0, 0];
var ax = [0, 0, 0, 0, 0, 0, 0, 0];
var sep = { nx: 0, nz: 0, d: 0 };
function obb2(ax0, az0, ahx, ahz, ac, as, bx, bz, bhx, bhz, bc, bs) {
  const dx = ax0 - bx, dz = az0 - bz;
  if (dx * dx + dz * dz > (ahx + ahz + bhx + bhz) ** 2) return null;
  let best = 1e9;
  ax[0] = ac;
  ax[1] = -as;
  ax[2] = as;
  ax[3] = ac;
  ax[4] = bc;
  ax[5] = -bs;
  ax[6] = bs;
  ax[7] = bc;
  for (let i = 0; i < 4; i++) {
    const X2 = ax[i * 2], Z = ax[i * 2 + 1];
    const ra = ahx * Math.abs(X2 * ac - Z * as) + ahz * Math.abs(X2 * as + Z * ac), rb = bhx * Math.abs(X2 * bc - Z * bs) + bhz * Math.abs(X2 * bs + Z * bc), d = dx * X2 + dz * Z, o = ra + rb - Math.abs(d);
    if (o <= 0) return null;
    if (o < best) {
      best = o;
      const s = d < 0 ? -1 : 1;
      sep.nx = X2 * s;
      sep.nz = Z * s;
    }
  }
  sep.d = best;
  return sep;
}
function stepTank(p, i, d, mob, w2, others, out) {
  out.land = 0;
  out.crushed.length = 0;
  out.bump = 0;
  out.rammed = -1;
  out.ram = 0;
  out.down = out.up = false;
  if (p.lt > 0) {
    fly(p, i, w2, out);
    turretStep(p, i, d, mob);
    return;
  }
  const h = d.hull, dt = DT;
  if (w2.jumps.length && p.air < 0.08 && !mob.siege) {
    for (const j of w2.jumps) if (hyp2(p.x - j[0], p.z - j[1]) < PAD_R) {
      leap(p, w2, j[2], j[3]);
      out.up = true;
      turretStep(p, i, d, mob);
      return;
    }
  }
  let fx = Math.sin(p.yaw), fz = Math.cos(p.yaw);
  let v = p.vx * fx + p.vz * fz, lat = p.vx * fz - p.vz * fx;
  const grounded = p.air < 0.08;
  const thr = mob.siege ? 0 : clamp(i.thr, -1, 1), str = mob.siege ? clamp(i.str, -1, 1) * 0.35 : clamp(i.str, -1, 1);
  const surf = w2.gripAt(p.x, p.z);
  const inWater = w2.water > -900 && p.y < w2.water - 0.25 ? sat((w2.water - p.y) / 1.6) : 0;
  const vF = d.vF * mob.boost * lerp(1, 0.45, inWater) * lerp(0.55, 1, mob.engine), vR = d.vR * lerp(1, 0.5, inWater) * Math.min(1.25, mob.boost);
  if (grounded) {
    const can = mob.tracks > 0 && mob.engine > 0;
    const g = GRAV * Math.sin(p.pitch);
    let a = 0;
    if (thr !== 0 && can && !i.brake) {
      const want2 = thr > 0 ? 1 : -1;
      if (v * want2 < -0.4) a = want2 * 10.5 * surf;
      else {
        const s2 = Math.abs(v), lim = want2 > 0 ? vF : vR;
        const f = d.acc * mob.engine * mob.boost * (s2 > d.vk ? d.vk / s2 : s2 < 3 ? 1.55 - s2 * 0.1833 : 1) * Math.max(0, 1 - Math.pow(s2 / Math.max(0.5, lim * Math.abs(thr)), 6));
        a = want2 * Math.min(f, 8.2 * surf);
        if (s2 > lim * Math.abs(thr) + 0.2) a = -want2 * 2.4;
      }
    } else {
      const bk = i.brake || !can ? 11 : 3.1;
      a = -Math.sign(v) * Math.min(Math.abs(v) / dt, bk * surf);
    }
    const trac = 8.6 * surf;
    let ga = -g;
    if (Math.abs(v) < 0.35 && thr === 0) ga = Math.abs(g) > trac * 0.82 ? -Math.sign(g) * (Math.abs(g) - trac * 0.82) : 0;
    v += (a + ga * 0.92) * dt;
    let tw;
    if (h.wheeled) {
      const k2 = clamp(Math.abs(v) / 5.2, 0, 1) * (1 - 0.45 * sat(Math.abs(v) / d.vF));
      const q = Math.abs(v), slow = clamp(q / 2.4, 0, 1) * 1.65 * (1 - sat((q - 4) / 5));
      tw = str * d.turn * Math.max(k2 * 1.15, slow, q < 2 ? 0.3 : 0) * (v < -0.3 ? -1 : 1);
    } else tw = str * d.turn * (1 - 0.42 * sat(Math.abs(v) / d.vF));
    tw *= can ? lerp(0.6, 1, mob.engine) : 0;
    if (i.brake && Math.abs(v) > 5) tw *= 1.35;
    p.w = approach(p.w, tw, d.turn * 4.2 * dt * surf);
    if (Math.abs(str) > 0.1) v *= 1 - Math.min(0.02, Math.abs(p.w) * 0.3 * dt * sat(Math.abs(v) / 6));
    const lg = d.grip * surf * (i.brake && Math.abs(v) > 5 ? 0.42 : 1);
    lat = approach(lat, 0, lg * dt);
    const side = GRAV * Math.sin(p.roll);
    if (Math.abs(side) > trac * 0.75) lat -= Math.sign(side) * (Math.abs(side) - trac * 0.75) * dt;
  } else p.w *= 1 - 0.6 * dt;
  p.yaw = wrap(p.yaw + p.w * dt);
  fx = Math.sin(p.yaw);
  fz = Math.cos(p.yaw);
  p.vx = fx * v + fz * lat;
  p.vz = fz * v - fx * lat;
  p.x += p.vx * dt;
  p.z += p.vz * dt;
  const hx = h.half[0], hz = h.half[2], c = fz, s = fx;
  const R = hz + 1;
  let vv = hyp2(p.vx, p.vz);
  const base = p.y + 0.55, topY = p.y + h.height * 0.8;
  const slack = 0.13 + Math.abs(p.w) * R * dt;
  const resolve = (nx, nz, dep) => {
    const vn = p.vx * nx + p.vz * nz;
    dep = Math.min(dep, slack + Math.max(0, -vn) * dt);
    p.x += nx * dep;
    p.z += nz * dep;
    if (vn < 0) {
      p.vx -= nx * vn * 1.02;
      p.vz -= nz * vn * 1.02;
      out.bump = Math.max(out.bump, -vn);
      const cr = (nx * fz - nz * fx) * Math.sign(p.vx * fx + p.vz * fz || 1);
      p.w += clamp(cr * -vn * 0.02, -0.2, 0.2);
    }
  };
  const tp_ = clamp(Math.tan(p.pitch), -0.8, 0.8), tr_ = clamp(Math.tan(p.roll), -0.6, 0.6);
  w2.near(p.x, p.z, R, (b, id) => {
    const bx = b.x - p.x, bz = b.z - p.z, at = clamp(bx * fx + bz * fz, -hz, hz) * tp_ + clamp(bx * fz - bz * fx, -hx, hx) * tr_;
    if (b.y + b.hy < base + at || b.y - b.hy > topY + at) return;
    const q = obb2(p.x, p.z, hx, hz, c, s, b.x, b.z, b.hx, b.hz, b.c, b.s);
    if (!q) return;
    const need = b.kill * (d.mass < 35 ? 1.25 : 1);
    if (b.kill > 0 && (vv >= need || need <= 4.5 && grounded && (q.nx * fx + q.nz * fz) * thr < -0.4)) {
      out.crushed.push(id);
      const k2 = 1 - Math.min(0.3, b.kill * 0.035 * (45 / d.mass));
      p.vx *= k2;
      p.vz *= k2;
      vv *= k2;
      return;
    }
    const nx = q.nx, nz = q.nz, dep = q.d;
    resolve(nx, nz, dep);
    const fn = nx * fx + nz * fz;
    if (grounded && thr !== 0 && fn * thr < -0.8) {
      const dx = b.x - p.x, dz = b.z - p.z, lx = dx * fz - dz * fx, e = b.hx * Math.abs(fz * b.c + fx * b.s) + b.hz * Math.abs(fz * b.s - fx * b.c), a = hx - (lx - e), g = hx + (lx + e), m = Math.min(a, g);
      if (m > 0 && m < 1.7) {
        const k2 = Math.min(m + 0.02, 2.6 * dt) * (a < g ? -1 : 1);
        p.x += fz * k2;
        p.z -= fx * k2;
      }
    }
  });
  if (others) for (let k2 = 0; k2 < others.length; k2++) {
    const o = others[k2];
    if (Math.abs(o.y - p.y) > 2.4) continue;
    const q = obb2(p.x, p.z, hx, hz, c, s, o.x, o.z, o.hx, o.hz, o.c, o.s);
    if (!q) continue;
    const share = o.m / (o.m + d.mass);
    const rel = (p.vx - o.vx) * q.nx + (p.vz - o.vz) * q.nz, dp = Math.min(q.d * Math.max(0.5, share), slack + Math.max(0, -rel) * dt);
    p.x += q.nx * dp;
    p.z += q.nz * dp;
    if (rel < 0) {
      const j = -rel * share * 1.1;
      p.vx += q.nx * j;
      p.vz += q.nz * j;
      if (-rel > out.ram) {
        out.ram = -rel;
        out.rammed = k2;
      }
    }
  }
  const B2 = w2.half - hz * 0.6;
  if (Math.abs(p.x) > B2) {
    p.x = clamp(p.x, -B2, B2);
    p.vx = 0;
  }
  if (Math.abs(p.z) > B2) {
    p.z = clamp(p.z, -B2, B2);
    p.vz = 0;
  }
  const tx = h.track.x, zf = h.track.z1 * 0.92, zr = h.track.z0 * 0.92, y = p.y;
  const S2 = (lx, lz) => w2.support(p.x + fz * lx + fx * lz, p.z - fx * lx + fz * lz, y + 0.6);
  const fl = S2(tx, zf), fr = S2(-tx, zf), rl = S2(tx, zr), rr = S2(-tx, zr), ml = S2(tx, 0), mr = S2(-tx, 0);
  const L = zf - zr, F = (fl + fr) / 2, Rr = (rl + rr) / 2, mid = (ml + mr) / 2;
  const avg = F + (Rr - F) * (zf / L);
  const yT = Math.max(avg, mid - 0.1);
  const pT = clamp(Math.atan2(F - Rr, L), -1, 1), rT = clamp(Math.atan2(fl + rl + ml - (fr + rr + mr), 6 * tx), -1, 1);
  const drop = yT - p.y;
  if (grounded && drop > -0.32 - Math.max(0, -Math.sin(p.pitch) * v) * dt) {
    const ny = p.y + drop * Math.min(1, 16 * dt);
    p.vy = clamp((ny - p.y) / dt, -14, 9);
    p.y = ny;
    p.air = 0;
  } else {
    p.vy -= GRAV * 1.25 * w2.g * dt;
    p.y += p.vy * dt;
    p.air += dt;
    if (p.y <= yT) {
      out.land = -p.vy;
      p.y = yT;
      p.air = 0;
      p.vy = 0;
    }
  }
  const k = p.air > 0.08 ? 1.2 : 9;
  p.pitch += (pT - p.pitch) * Math.min(1, k * dt);
  p.roll += (rT - p.roll) * Math.min(1, k * dt);
  turretStep(p, i, d, mob);
}
function turretStep(p, i, d, mob) {
  const dt = DT;
  eulerMat(p.yaw, p.pitch, p.roll, M);
  const ca = Math.cos(i.ap);
  mtv(M, Math.sin(i.ay) * ca, Math.sin(i.ap), Math.cos(i.ay) * ca, v3);
  let ty = Math.atan2(v3[0], v3[2]);
  const arc = d.arc < 3 ? d.arc * (mob.siege ? 1.8 : 1) : 9;
  const tp = Math.atan2(v3[1], hyp2(v3[0], v3[2]));
  const tr = d.turret * mob.turret * dt;
  if (arc < 9) {
    ty = clamp(ty, -arc, arc);
    p.tur = clamp(approach(p.tur, ty, tr), -arc, arc);
  } else {
    const e = wrap(ty - p.tur);
    p.tur = wrap(p.tur + clamp(e, -tr, tr));
  }
  const dep = d.dep * depMul(p.tur, d);
  p.gun = clamp(approach(p.gun, clamp(tp, -dep, d.elev), d.elevRate * (0.35 + 0.65 * mob.turret) * dt), -dep, d.elev);
}
var LEAP = [9, 31];
var PAD_R = 2.5;
var leapTime = (w2, d = 28) => (w2.g < 0.6 ? 1.4 : 1) * (1.35 + d * 0.034);
function standing(w2, x, z, r = 3.4) {
  if (Math.abs(x) > w2.half - 9 || Math.abs(z) > w2.half - 9) return false;
  const h = w2.height(x, z);
  if (w2.water > -900 && h < w2.water - 1.1) return false;
  if (Math.abs(w2.height(x + 2.6, z) - w2.height(x - 2.6, z)) > 2.2 || Math.abs(w2.height(x, z + 2.6) - w2.height(x, z - 2.6)) > 2.2) return false;
  let ok = true;
  w2.near(x, z, r, (b) => {
    if (!ok || b.y + b.hy < h + 0.5) return;
    const dx = x - b.x, dz = z - b.z, lx = Math.max(0, Math.abs(dx * b.c - dz * b.s) - b.hx), lz = Math.max(0, Math.abs(dx * b.s + dz * b.c) - b.hz);
    if (lx * lx + lz * lz < r * r) ok = false;
  });
  return ok;
}
var STEPS = [0, 2, 4, 6, 8, 10, 12, -2, -4, -6, -8, -10, -12, -15, -18, -22];
function landing(w2, x, z, ax2, az, o) {
  const yaw = Math.atan2(ax2 - x, az - z), D = clamp(hyp2(ax2 - x, az - z), LEAP[0], LEAP[1] - 3);
  for (const a of [0, 0.16, -0.16, 0.34, -0.34]) for (const s of STEPS) {
    const L = D + s;
    if (L < LEAP[0] || L > LEAP[1]) continue;
    const X2 = x + Math.sin(yaw + a) * L, Z = z + Math.cos(yaw + a) * L;
    if (standing(w2, X2, Z)) {
      o.x = X2;
      o.z = Z;
      return o;
    }
  }
  return null;
}
function leap(p, w2, x, z, T2 = leapTime(w2, hyp2(x - p.x, z - p.z))) {
  const g = GRAV * 1.25 * w2.g;
  p.lx = x;
  p.lz = z;
  p.lt = T2;
  p.vy = (w2.support(x, z, w2.height(x, z) + 3) - p.y) / T2 + 0.5 * g * T2;
  p.air = 1;
  p.w = 0;
}
function fly(p, i, w2, out) {
  const dt = DT, h = p.y - w2.height(p.x, p.z), k = Math.min(1, dt / Math.max(dt, p.lt) * clamp(0.16 + h * 0.2, 0.16, 1)), nx = p.x + (p.lx - p.x) * k, nz = p.z + (p.lz - p.z) * k;
  p.vx = (nx - p.x) / dt;
  p.vz = (nz - p.z) / dt;
  p.x = nx;
  p.z = nz;
  p.vy -= GRAV * 1.25 * w2.g * dt;
  p.y += p.vy * dt;
  p.lt -= dt;
  p.air = 1;
  p.w = approach(p.w, clamp(i.str, -1, 1) * 1.1, 4 * dt);
  p.yaw = wrap(p.yaw + p.w * dt);
  const q = Math.min(1, 3 * dt);
  p.pitch += (clamp(p.vy * 0.011, -0.13, 0.16) - p.pitch) * q;
  p.roll += (-p.w * 0.1 - p.roll) * q;
  if (p.lt <= dt * 0.5) {
    p.x = p.lx;
    p.z = p.lz;
    p.y = w2.support(p.x, p.z, w2.height(p.x, p.z) + 3);
    p.lt = 0;
    p.air = 0;
    p.vy = 0;
    const v = hyp2(p.vx, p.vz) || 1, s = Math.min(3.5, v);
    p.vx *= s / v;
    p.vz *= s / v;
    p.pitch = p.roll = 0;
    out.down = true;
  }
}
var depMul = (tur, d) => d.arc < 3 ? 1 : 1 - 0.55 * sat((Math.abs(tur) - 2.2) / 0.5);
var mT = new Array(9).fill(0);
var mG = new Array(9).fill(0);
var a3 = [0, 0, 0];
var b3 = [0, 0, 0];
var newFrame = () => ({ h: new Array(9).fill(0), t: new Array(9).fill(0), g: new Array(9).fill(0), ho: [0, 0, 0], to: [0, 0, 0], go: [0, 0, 0] });
function frameOf(p, d, f) {
  eulerMat(p.yaw, p.pitch, p.roll, f.h);
  const H = d.hull;
  f.ho[0] = p.x;
  f.ho[1] = p.y;
  f.ho[2] = p.z;
  mv(f.h, H.turret[0], H.turret[1], H.turret[2], a3);
  f.to[0] = p.x + a3[0];
  f.to[1] = p.y + a3[1];
  f.to[2] = p.z + a3[2];
  eulerMat(p.tur, 0, 0, mT);
  mul(f.h, mT, f.t);
  mv(f.t, H.gun[0] - H.turret[0], H.gun[1] - H.turret[1], H.gun[2] - H.turret[2], b3);
  f.go[0] = f.to[0] + b3[0];
  f.go[1] = f.to[1] + b3[1];
  f.go[2] = f.to[2] + b3[2];
  eulerMat(0, p.gun, 0, mG);
  mul(f.t, mG, f.g);
  return f;
}
var mul = (a, b, o) => {
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c];
};
function muzzle(f, d, pos, dir) {
  const L = d.hull.muzzle - d.hull.gun[2];
  dir[0] = f.g[2];
  dir[1] = f.g[5];
  dir[2] = f.g[8];
  pos[0] = f.go[0] + dir[0] * L;
  pos[1] = f.go[1] + dir[1] * L;
  pos[2] = f.go[2] + dir[2] * L;
}
function solveElev(dx, dy, v) {
  const g = GRAV, v2 = v * v, D = v2 * v2 - g * (g * dx * dx + 2 * dy * v2);
  if (D < 0 || dx < 0.5) return Math.atan2(dy, dx);
  return Math.atan((v2 - Math.sqrt(D)) / (g * dx));
}

// src/shared/ballistics.ts
var KINDS = ["engine", "trans", "fuel", "ammo", "driver", "gunner", "commander", "breech", "ring", "optics", "trackL", "trackR"];
var meshes = /* @__PURE__ */ new Map();
function armorMesh(id) {
  let m = meshes.get(id);
  if (m) return m;
  const H = HULLS[id], A2 = H.armor, n = A2.length;
  m = { n, node: new Uint8Array(n), zone: new Uint8Array(n), ke: new Float32Array(n), ce: new Float32Array(n), kind: new Uint8Array(n), grp: new Int8Array(n), v: new Float64Array(n * 9), nr: new Float64Array(n * 3), zones: H.zones, mods: [] };
  A2.forEach((a, i) => {
    m.node[i] = a[0];
    m.zone[i] = a[1];
    m.ke[i] = a[2];
    m.ce[i] = a[3];
    m.kind[i] = a[4];
    m.grp[i] = a[5];
    const p = a.slice(6);
    const e1 = [p[3] - p[0], p[4] - p[1], p[5] - p[2]], e2 = [p[6] - p[0], p[7] - p[1], p[8] - p[2]];
    m.v.set([p[0], p[1], p[2], ...e1, ...e2], i * 9);
    const c = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], l = Math.hypot(c[0], c[1], c[2]) || 1;
    m.nr.set([c[0] / l, c[1] / l, c[2] / l], i * 3);
  });
  for (const q of H.modules) m.mods.push({ node: q[0], kind: KINDS.indexOf(q[1]), c: [q[2], q[3], q[4]], h: [q[5], q[6], q[7]], hp: q[8] });
  const t = H.track;
  for (const s of [1, -1]) m.mods.push({ node: 0, kind: s > 0 ? 10 : 11, c: [s * t.x, 0.44, (t.z0 + t.z1) / 2], h: [t.w / 2, 0.44, (t.z1 - t.z0) / 2 + 0.36], hp: H.wheeled ? 210 : 165 });
  meshes.set(id, m);
  return m;
}
var lo = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
var ld = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
var pool = Array.from({ length: 64 }, () => ({ t: 0, i: 0, cos: 0 }));
function localRays(f, o, d) {
  mtv(f.h, o[0] - f.ho[0], o[1] - f.ho[1], o[2] - f.ho[2], lo[0]);
  mtv(f.h, d[0], d[1], d[2], ld[0]);
  mtv(f.t, o[0] - f.to[0], o[1] - f.to[1], o[2] - f.to[2], lo[1]);
  mtv(f.t, d[0], d[1], d[2], ld[1]);
  mtv(f.g, o[0] - f.go[0], o[1] - f.go[1], o[2] - f.go[2], lo[2]);
  mtv(f.g, d[0], d[1], d[2], ld[2]);
}
function sphere(o, d, x, y, z, r, max) {
  const ax2 = o[0] - x, ay = o[1] - y, az = o[2] - z, b = ax2 * d[0] + ay * d[1] + az * d[2], c = ax2 * ax2 + ay * ay + az * az - r * r;
  if (c <= 0) return true;
  const q = b * b - c;
  return q > 0 && -b - Math.sqrt(q) <= max && -b > 0;
}
function rayArmor(id, f, era, o, d, max, out) {
  if (!sphere(o, d, f.ho[0], f.ho[1] + 1.1, f.ho[2], HULLS[id].half[2] + 1.4, max)) return 0;
  const m = armorMesh(id);
  localRays(f, o, d);
  let c = 0;
  const V = m.v;
  for (let i = 0; i < m.n; i++) {
    if (m.kind[i] === 2 && !(era >> m.grp[i] & 1)) continue;
    const q = m.node[i], O = lo[q], D = ld[q], k = i * 9;
    const e1x = V[k + 3], e1y = V[k + 4], e1z = V[k + 5], e2x = V[k + 6], e2y = V[k + 7], e2z = V[k + 8];
    const px = D[1] * e2z - D[2] * e2y, py = D[2] * e2x - D[0] * e2z, pz = D[0] * e2y - D[1] * e2x, det = e1x * px + e1y * py + e1z * pz;
    if (Math.abs(det) < 1e-9) continue;
    const inv = 1 / det, tx = O[0] - V[k], ty = O[1] - V[k + 1], tz = O[2] - V[k + 2], u = (tx * px + ty * py + tz * pz) * inv;
    if (u < -1e-5 || u > 1.00001) continue;
    const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, v = (D[0] * qx + D[1] * qy + D[2] * qz) * inv;
    if (v < -1e-5 || u + v > 1.00001) continue;
    const t = (e2x * qx + e2y * qy + e2z * qz) * inv;
    if (t < 0 || t > max || c >= pool.length) continue;
    const h = pool[c];
    h.t = t;
    h.i = i;
    h.cos = Math.abs(D[0] * m.nr[i * 3] + D[1] * m.nr[i * 3 + 1] + D[2] * m.nr[i * 3 + 2]);
    let j = c++;
    while (j > 0 && out[j - 1].t > t) {
      out[j] = out[j - 1];
      j--;
    }
    out[j] = h;
  }
  return c;
}
var rayBoxLocal = (o, d, c, h) => {
  let a = -1e9, b = 1e9;
  for (let k = 0; k < 3; k++) {
    const p = o[k] - c[k];
    if (Math.abs(d[k]) < 1e-9) {
      if (Math.abs(p) > h[k]) return null;
      continue;
    }
    let t0 = (-h[k] - p) / d[k], t1 = (h[k] - p) / d[k];
    if (t0 > t1) {
      const q = t0;
      t0 = t1;
      t1 = q;
    }
    if (t0 > a) a = t0;
    if (t1 < b) b = t1;
    if (a > b) return null;
  }
  return b < 0 ? null : [a, b];
};
var hits = new Array(64);
function effective(kind, ke, ce, cos) {
  if (kind === "AP") {
    const a = Math.max(0, Math.acos(clamp(cos, 0, 1)) - 0.02);
    return ke / Math.max(0.09, Math.cos(a));
  }
  return (kind === "HE" ? ke : ce) / Math.max(0.09, cos);
}
function resolveShot(id, f, eraMask, kind, pen0, cal, o, d, max, rng) {
  const n = rayArmor(id, f, eraMask, o, d, max, hits);
  if (!n) return null;
  const m = armorMesh(id);
  let pen = pen0;
  const S2 = { res: 7 /* Miss */, t: 0, node: 0, zone: "", eff: 0, pen: pen0, ang: 0, lp: [0, 0, 0], ln: [0, 0, 0], era: 0, mods: [], path: 0 };
  const small = cal < 60;
  const mark = (h) => {
    const q = m.node[h.i];
    S2.t = h.t;
    S2.node = q;
    S2.zone = m.zones[m.zone[h.i]];
    for (let k = 0; k < 3; k++) {
      S2.lp[k] = lo[q][k] + ld[q][k] * h.t;
      S2.ln[k] = m.nr[h.i * 3 + k];
    }
    if (S2.ln[0] * ld[q][0] + S2.ln[1] * ld[q][1] + S2.ln[2] * ld[q][2] > 0) for (let k = 0; k < 3; k++) S2.ln[k] = -S2.ln[k];
    S2.ang = Math.acos(clamp(h.cos, 0, 1));
  };
  const first = hits[0].t;
  for (let i = 0; i < m.mods.length; i++) {
    const q = m.mods[i];
    if (q.kind < 10) continue;
    const r = rayBoxLocal(lo[0], ld[0], q.c, q.h);
    if (r && r[0] < max && r[0] >= 0) {
      let main = 1e9;
      for (let k = 0; k < n; k++) if (m.kind[hits[k].i] === 0) {
        main = hits[k].t;
        break;
      }
      if (r[0] <= main + 0.05) S2.mods.push({ i, f: kind === "HE" ? 1.15 : kind === "AP" ? 0.62 : 0.75 });
    }
  }
  let acc = 0;
  for (let k = 0; k < n; k++) {
    const h = hits[k], i = h.i, kd = m.kind[i];
    if (kd === 2) {
      if (S2.era >> m.grp[i] & 1) continue;
      S2.era |= 1 << m.grp[i];
      const cut = kind === "AP" ? m.ke[i] * (small ? 0.4 : 1) : kind === "HEAT" ? m.ce[i] : kind === "ATGM" ? m.ce[i] * 0.45 : 200;
      if (kind === "HE") {
        mark(h);
        S2.res = 3 /* Era */;
        return S2;
      }
      pen -= cut;
      acc += cut;
      if (pen <= 0) {
        mark(h);
        S2.res = 3 /* Era */;
        S2.eff = acc;
        return S2;
      }
      if (!S2.zone) mark(h);
      continue;
    }
    const e = effective(kind, m.ke[i], m.ce[i], h.cos);
    if (kd === 1) {
      if (kind === "HE") {
        mark(h);
        S2.res = 4 /* Splash */;
        S2.eff = e;
        return S2;
      }
      const cut = kind === "AP" ? e : e + 60;
      pen -= cut;
      acc += cut;
      if (pen <= 0) {
        mark(h);
        S2.res = 6 /* Spaced */;
        S2.eff = acc;
        return S2;
      }
      continue;
    }
    mark(h);
    const a = S2.ang;
    S2.eff = e + acc;
    S2.pen = pen0;
    if (kind === "HE") {
      S2.res = pen >= e ? 0 /* Pen */ : 4 /* Splash */;
      if (S2.res === 0 /* Pen */) inside(m, S2, h.t, 2.4, rng, 1.3);
      return S2;
    }
    const lim = kind === "AP" ? small ? 1.22 : 1.4 : 1.45;
    if (a > lim && e > pen * 0.8) {
      S2.res = 2 /* Rico */;
      return S2;
    }
    if (pen < e) {
      S2.res = 1 /* Block */;
      return S2;
    }
    S2.res = 0 /* Pen */;
    S2.path = clamp(1.6 + (pen - e) / 160, 1.4, 5);
    inside(m, S2, h.t, S2.path, rng, small ? 0.24 : kind === "AP" ? 1 : 0.95);
    return S2;
  }
  if (S2.era) {
    S2.res = 3 /* Era */;
    S2.eff = acc;
    return S2;
  }
  if (S2.mods.length) {
    const h = hits[0];
    mark(h);
    S2.res = 6 /* Spaced */;
    return S2;
  }
  mark(hits[0]);
  S2.res = 6 /* Spaced */;
  return S2;
}
function inside(m, S2, t0, len, rng, k) {
  for (let i = 0; i < m.mods.length; i++) {
    const q = m.mods[i];
    if (q.kind >= 10) continue;
    const O = lo[q.node], D = ld[q.node];
    const r = rayBoxLocal(O, D, q.c, q.h);
    if (r && r[1] > t0 && r[0] < t0 + len) {
      S2.mods.push({ i, f: k });
      continue;
    }
    if (!rng) continue;
    let tc = 0;
    for (let a = 0; a < 3; a++) tc += (q.c[a] - O[a]) * D[a];
    tc = clamp(tc, t0 + 0.2, t0 + len);
    let e2 = 0;
    for (let a = 0; a < 3; a++) {
      const g = Math.max(0, Math.abs(O[a] + D[a] * tc - q.c[a]) - q.h[a]);
      e2 += g * g;
    }
    if (e2 < (0.12 + (tc - t0) * 0.16) ** 2 && rng.next() < 0.5) S2.mods.push({ i, f: k * 0.5 });
  }
}
var penChance = (pen, eff) => sat((pen * 1.05 - eff) / (pen * 0.1));

// src/shared/nav.ts
var Nav = class _Nav {
  constructor(w2) {
    this.w = w2;
    const F = _Nav.F, C = _Nav.C, R = C / F;
    this.n = Math.ceil(w2.half * 2 / C);
    this.o = -w2.half;
    const n = this.n, N = n * n, fn = this.fn = n * R, FN = fn * fn;
    const clr = this.clr = new Uint8Array(FN).fill(80), soft = this.soft = new Float32Array(FN).fill(1), deckOf = new Int16Array(FN).fill(-1);
    const at = (i) => this.o + (i + 0.5) * F;
    for (let j = 0; j < fn; j++) for (let i = 0; i < fn; i++) {
      const x = at(i), z = at(j), k = j * fn + i, e = 1.6, h = w2.height(x, z), sx = (w2.height(x + e, z) - w2.height(x - e, z)) / (2 * e), sz = (w2.height(x, z + e) - w2.height(x, z - e)) / (2 * e), sl = Math.sqrt(sx * sx + sz * sz);
      if (sl > 0.6) clr[k] = 0;
      else if (sl > 0.16) soft[k] += (sl - 0.16) * 7;
      if (Math.abs(x) > w2.half - 7 || Math.abs(z) > w2.half - 7) clr[k] = 0;
      if (w2.water > -900) {
        const dp = w2.water - h;
        if (dp > 1.8) clr[k] = 0;
        else if (dp > 0.15) soft[k] *= 1 + dp * 2.6;
      }
    }
    w2.decks.forEach((d, q) => {
      this.each(d.x, d.z, Math.hypot(d.hx, d.hz) + 6, (k, x, z) => {
        const dx = x - d.x, dz = z - d.z, lx = Math.abs(dx * d.c - dz * d.s), lz = Math.abs(dx * d.s + dz * d.c);
        if (lz > d.hz + 1.5) return;
        if (lx < d.hx) {
          clr[k] = Math.max(1, Math.min(80, (d.hx - lx) * 10));
          soft[k] = 0.8;
          deckOf[k] = q;
        } else if (lx < d.hx + 3 && Math.min(d.y0, d.y1) - w2.height(x, z) > 1) clr[k] = 0;
      });
    });
    for (const b of w2.boxes) {
      const solid = b.kill === 0, r = Math.hypot(b.hx, b.hz) + (solid ? 8 : 2);
      this.each(b.x, b.z, r, (k, x, z) => {
        if (!clr[k]) return;
        const h = deckOf[k] >= 0 ? Math.max(w2.decks[deckOf[k]].y0, w2.height(x, z)) : w2.height(x, z);
        if (b.y + b.hy < h + 0.5 || b.y - b.hy > h + 2.6) return;
        const dx = x - b.x, dz = z - b.z, lx = Math.abs(dx * b.c - dz * b.s) - b.hx, lz = Math.abs(dx * b.s + dz * b.c) - b.hz;
        const D = lx > 0 && lz > 0 ? Math.hypot(lx, lz) : Math.max(lx, lz);
        if (solid) {
          const v = D <= 0 ? 0 : Math.min(80, D * 10);
          if (v < clr[k]) clr[k] = v;
        } else if (D < 1.5) soft[k] = Math.max(soft[k], b.kill > 4 ? 2.4 : 1.3);
      });
    }
    for (const j of w2.jumps) this.each(j[0], j[1], 4.4, (k) => {
      soft[k] = Math.max(soft[k], 5);
    });
    if (w2.water > -900) {
      const wet = [];
      for (let j = 2; j < fn - 2; j++) for (let i = 2; i < fn - 2; i++) {
        const k = j * fn + i;
        if (!clr[k] && deckOf[k] < 0) {
          let m = 9;
          for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) m = Math.min(m, w2.height(at(i + a), at(j + b)));
          if (m < w2.water - 1.9) wet.push(k);
        }
      }
      for (const k of wet) for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) {
        const q = k + a * fn + b;
        if (q < 0 || q >= FN || deckOf[q] >= 0 || !clr[q]) continue;
        const v = Math.max(1, (Math.hypot(a, b) * F - 1) * 10);
        if (v < clr[q]) clr[q] = v;
      }
    }
    for (let j = 1; j < fn - 1; j++) for (let i = 1; i < fn - 1; i++) {
      const k = j * fn + i;
      if (clr[k] > 26 && deckOf[k] < 0 && (!clr[k - 1] || !clr[k + 1] || !clr[k - fn] || !clr[k + fn])) clr[k] = 25;
    }
    this.cost = new Float32Array(N);
    this.px = new Float32Array(N);
    this.pz = new Float32Array(N);
    this.edge = new Uint8Array(N);
    this.g = new Float32Array(N);
    this.from = new Int32Array(N);
    this.st = new Uint32Array(N);
    this.heap = new Int32Array(N * 3);
    this.key = new Float32Array(N);
    this.cover = new Float32Array(N);
    this.danger = new Float32Array(N);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      let b = -1, bs = 0;
      for (let a = 0; a < R; a++) for (let c = 0; c < R; c++) {
        const k = (j * R + a) * fn + i * R + c, v = clr[k];
        if (v < 24) continue;
        const s = Math.min(v, 60) - (Math.abs(a - 1) + Math.abs(c - 1)) * 3 - soft[k] * 4;
        if (b < 0 || s > bs) {
          bs = s;
          b = k;
        }
      }
      const q = j * n + i;
      if (b < 0) {
        this.px[q] = this.o + (i + 0.5) * C;
        this.pz[q] = this.o + (j + 0.5) * C;
        continue;
      }
      this.px[q] = at(b % fn);
      this.pz[q] = at(b / fn | 0);
      this.cost[q] = soft[b] * (1 + Math.max(0, 48 - clr[b]) * 0.022);
    }
    for (const j of w2.jumps) {
      const a = this.idx(j[0], j[1]), b = this.idx(j[2], j[3]);
      if (!this.cost[a] || !this.cost[b]) continue;
      this.px[a] = j[0];
      this.pz[a] = j[1];
      this.px[b] = j[2];
      this.pz[b] = j[3];
      this.hops.set(a, b);
    }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const q = j * n + i;
      if (!this.cost[q]) continue;
      for (let d = 0; d < 8; d++) {
        const a = i + DI[d], b = j + DJ[d];
        if (a < 0 || b < 0 || a >= n || b >= n) continue;
        const k = b * n + a;
        if (this.cost[k] && this.sweep(this.px[q], this.pz[q], this.px[k], this.pz[k], 21)) this.edge[q] |= 1 << d;
      }
    }
    for (let k = 0; k < N; k++) {
      if (!this.cost[k]) continue;
      const x = this.px[k], z = this.pz[k], h = w2.height(x, z);
      let v = 0;
      w2.near(x, z, 9, (b) => {
        if (b.kill === 0 && b.see && b.y + b.hy > h + 2.4 && b.hx + b.hz > 2) v += 0.5;
      });
      for (const [a, b] of [[14, 0], [-14, 0], [0, 14], [0, -14]]) if (w2.height(x + a, z + b) > h + 2.6) v += 0.35;
      this.cover[k] = Math.min(1.5, v);
    }
    this.islands();
    for (const a of this.hops.keys()) this.edge[a] = 0;
  }
  w;
  static C = 6;
  static F = 2;
  n;
  o;
  fn;
  /** free space around each 2 m cell, in decimetres (0 = blocked, 80 = open) */
  clr;
  soft;
  cost;
  px;
  pz;
  edge;
  cover;
  danger;
  g;
  from;
  st;
  run = 0;
  heap;
  key;
  hn = 0;
  /** launch pads: from the cell with the pad to the cell where one comes down */
  hops = /* @__PURE__ */ new Map();
  each(x, z, r, f) {
    const F = _Nav.F, n = this.fn, a = clamp(Math.floor((x - r - this.o) / F), 0, n - 1), b = clamp(Math.floor((x + r - this.o) / F), 0, n - 1), c = clamp(Math.floor((z - r - this.o) / F), 0, n - 1), d = clamp(Math.floor((z + r - this.o) / F), 0, n - 1);
    for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) f(j * n + i, this.o + (i + 0.5) * F, this.o + (j + 0.5) * F);
  }
  /** somebody standing in the river under a bridge: the spot beside it to drive to first */
  below(x, z, y) {
    for (const d of this.w.decks) {
      const dx = x - d.x, dz = z - d.z, lx = dx * d.c - dz * d.s, lz = dx * d.s + dz * d.c;
      if (Math.abs(lx) < d.hx + 2.5 && Math.abs(lz) < d.hz && y < Math.min(d.y0, d.y1) - 1.7) {
        const a = (lx < 0 ? -1 : 1) * (d.hx + 7.5);
        return [d.x + a * d.c, d.z - a * d.s];
      }
    }
    return null;
  }
  /** pockets that cannot be reached from the main area are closed, so nobody ever plans a route into one */
  islands() {
    const n = this.n, N = n * n, id = new Int32Array(N), size = [0], q = [];
    for (let s = 0; s < N; s++) {
      if (!this.cost[s] || id[s]) continue;
      const t = size.length;
      size.push(0);
      id[s] = t;
      q.push(s);
      while (q.length) {
        const k = q.pop();
        size[t]++;
        const e = this.edge[k];
        for (let d = 0; d < 8; d++) if (e & 1 << d) {
          const m = k + DJ[d] * n + DI[d];
          if (!id[m]) {
            id[m] = t;
            q.push(m);
          }
        }
      }
    }
    let b = 1;
    for (let t = 1; t < size.length; t++) if (size[t] > size[b]) b = t;
    for (let k = 0; k < N; k++) if (id[k] !== b) {
      this.cost[k] = 0;
      this.edge[k] = 0;
    }
  }
  /** is this way point a launch pad? */
  hop(x, z) {
    if (!this.hops.size) return false;
    const k = this.idx(x, z);
    return this.hops.has(k) && Math.abs(this.px[k] - x) < 0.1 && Math.abs(this.pz[k] - z) < 0.1;
  }
  /** free distance in metres at a point */
  room(x, z) {
    const i = clamp(Math.floor((x - this.o) / _Nav.F), 0, this.fn - 1), j = clamp(Math.floor((z - this.o) / _Nav.F), 0, this.fn - 1);
    return this.clr[j * this.fn + i] / 10;
  }
  /** can a vehicle follow the straight line a-b while keeping min decimetres of room? */
  sweep(ax2, az, bx, bz, min) {
    const dx = bx - ax2, dz = bz - az, L = Math.hypot(dx, dz), n = Math.max(1, Math.ceil(L / 1.4)), f = this.fn, o = this.o;
    for (let i = 0; i <= n; i++) {
      const a = Math.floor((ax2 + dx * i / n - o) / _Nav.F), b = Math.floor((az + dz * i / n - o) / _Nav.F);
      if (a < 0 || b < 0 || a >= f || b >= f || this.clr[b * f + a] < min) return false;
    }
    return true;
  }
  tough(ax2, az, bx, bz) {
    const dx = bx - ax2, dz = bz - az, L = Math.hypot(dx, dz), n = Math.max(1, Math.ceil(L / 2)), f = this.fn, o = this.o;
    let m = 0;
    for (let i = 0; i <= n; i++) {
      const a = clamp(Math.floor((ax2 + dx * i / n - o) / _Nav.F), 0, f - 1), b = clamp(Math.floor((az + dz * i / n - o) / _Nav.F), 0, f - 1), v = this.soft[b * f + a];
      if (v > m) m = v;
    }
    return m;
  }
  idx(x, z) {
    const i = clamp(Math.floor((x - this.o) / _Nav.C), 0, this.n - 1), j = clamp(Math.floor((z - this.o) / _Nav.C), 0, this.n - 1);
    return j * this.n + i;
  }
  pos(k) {
    return [this.px[k], this.pz[k]];
  }
  open(x, z) {
    return this.cost[this.idx(x, z)] > 0;
  }
  /** nearest walkable cell */
  snap(k) {
    if (this.cost[k] > 0) return k;
    const n = this.n, i0 = k % n, j0 = k / n | 0;
    for (let r = 1; r < 16; r++) {
      let b = -1, bd = 1e9;
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) {
        if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue;
        const a = i0 + i, c = j0 + j;
        if (a < 0 || c < 0 || a >= n || c >= n) continue;
        const q = c * n + a, d = i * i + j * j;
        if (this.cost[q] > 0 && d < bd) {
          bd = d;
          b = q;
        }
      }
      if (b >= 0) return b;
    }
    return k;
  }
  push(k, f) {
    const h = this.heap;
    if (this.hn >= h.length) return;
    this.key[k] = f;
    let i = this.hn++;
    while (i > 0) {
      const p = i - 1 >> 1;
      if (this.key[h[p]] <= f) break;
      h[i] = h[p];
      i = p;
    }
    h[i] = k;
  }
  pop() {
    const h = this.heap, r = h[0], l = h[--this.hn];
    let i = 0;
    const f = this.key[l];
    for (; ; ) {
      let c = i * 2 + 1;
      if (c >= this.hn) break;
      if (c + 1 < this.hn && this.key[h[c + 1]] < this.key[h[c]]) c++;
      if (this.key[h[c]] >= f) break;
      h[i] = h[c];
      i = c;
    }
    h[i] = l;
    return r;
  }
  /** way points from a to b; wiggle and stealth personalise the route */
  path(ax2, az, bx, bz, rng, wiggle, stealth) {
    const n = this.n, s = this.snap(this.idx(ax2, az)), e = this.snap(this.idx(bx, bz)), end = this.room(bx, bz) > 2.4 && this.cost[this.idx(bx, bz)] ? [bx, bz] : this.pos(e);
    if (s === e) return [end];
    this.run++;
    this.hn = 0;
    const ei = e % n, ej = e / n | 0;
    const H = (k) => {
      const dx = Math.abs(k % n - ei), dy = Math.abs((k / n | 0) - ej);
      return dx + dy - 0.586 * Math.min(dx, dy);
    };
    const sx = rng.next() * 100, sz = rng.next() * 100;
    this.g[s] = 0;
    this.st[s] = this.run;
    this.from[s] = -1;
    this.push(s, H(s));
    let it = 0, ok = false;
    while (this.hn > 0 && it++ < 12e3) {
      const k = this.pop();
      if (k === e) {
        ok = true;
        break;
      }
      const gi = this.g[k];
      if (this.key[k] > gi + H(k) + 1e-3) continue;
      const i2 = k % n, j = k / n | 0, E = this.edge[k], J = this.hops.get(k);
      if (J !== void 0 && this.cost[J]) {
        const g = gi + 2.5;
        if (this.st[J] !== this.run || g < this.g[J] - 1e-4) {
          this.st[J] = this.run;
          this.g[J] = g;
          this.from[J] = k;
          this.push(J, g + H(J));
        }
      }
      for (let d = 0; d < 8; d++) {
        if (!(E & 1 << d)) continue;
        const a = i2 + DI[d], b = j + DJ[d], q = b * n + a, c = this.cost[q];
        if (!c) continue;
        const w2 = 1 + wiggle * (0.5 + 0.5 * Math.sin(a * 0.55 + sx) * Math.cos(b * 0.5 + sz)) + this.danger[q] * stealth - this.cover[q] * 0.18 * stealth;
        const g = gi + (d < 4 ? 1 : 1.414) * c * Math.max(0.4, w2);
        if (this.st[q] !== this.run || g < this.g[q] - 1e-4) {
          this.st[q] = this.run;
          this.g[q] = g;
          this.from[q] = k;
          this.push(q, g + H(q));
        }
      }
    }
    if (!ok) return [this.pos(s)];
    const cells = [];
    for (let k = e; k >= 0; k = this.from[k]) cells.push(k);
    cells.reverse();
    const pts = cells.map((k) => this.pos(k));
    pts[pts.length - 1] = end;
    const out = [];
    let i = 0;
    if (Math.hypot(pts[0][0] - ax2, pts[0][1] - az) > 9) out.push(pts[0]);
    while (i < pts.length - 1) {
      let j = Math.min(pts.length - 1, i + 9);
      while (j > i + 1 && !this.clear(pts[i], pts[j])) j--;
      for (let h = i + 1; h < j; h++) if (this.hops.has(cells[h])) {
        j = h;
        break;
      }
      out.push(pts[j]);
      i = j;
    }
    return out;
  }
  clear(a, b) {
    return this.sweep(a[0], a[1], b[0], b[1], 30) && this.tough(a[0], a[1], b[0], b[1]) < Math.max(this.tough(a[0], a[1], a[0], a[1]), this.tough(b[0], b[1], b[0], b[1])) + 0.7;
  }
};
var DI = [1, -1, 0, 0, 1, 1, -1, -1];
var DJ = [0, 0, 1, -1, 1, -1, 1, -1];
var navs = /* @__PURE__ */ new WeakMap();
var navOf = (w2) => {
  let n = navs.get(w2.info);
  if (!n || n.w.h !== w2.h) {
    n = new Nav(w2);
    navs.set(w2.info, n);
  }
  return n;
};

// src/shared/tech.ts
var KN = 13;
var T = (id, name, does, tip, gadget, n, dur, w2, cd) => ({ id, name, does, tip, gadget, n, dur, w: w2, cd });
var TECH = [
  T("none", "", "", "", false, 0, 0, 0, 0),
  T("rail", "Railgun", "A beam that goes straight through walls and tanks.", "It needs a moment to load up. Keep the gun on the target.", false, 2, 0.8, 1, 1.6),
  T("plasma", "Plasma balls", "Glowing balls that bounce off walls and run around corners.", "Shoot them down a street or against a wall.", false, 4, 0, 1.2, 0.45),
  T("swarm", "Seeker rockets", "Eight small rockets climb over walls and find the enemy next to your crosshair.", "Point roughly at an enemy. The rockets do the rest.", false, 2, 0, 1, 2.4),
  T("tesla", "Tesla coil", "For five seconds, lightning jumps to every enemy near you.", "Drive up close, within 30 metres.", false, 1, 5, 1, 1),
  T("hole", "Gravity bomb", "Pulls enemies together and crushes them.", "It lands where you aim, up to 90 metres away.", false, 1, 2.5, 0.8, 1),
  T("emp", "EMP pulse", "Switches off engines and turrets of all enemies around you for three seconds.", "Works through walls, up to 42 metres.", false, 1, 0, 0.8, 1),
  T("jump", "Jump jets", "Leap over a wall. Landing on an enemy crushes him.", "You jump to the place you look at. The ring shows where you land.", true, 3, 0, 1.3, 0.5),
  T("dome", "Force field", "A dome that stops everything from outside. You can shoot out of it.", "It stays where you put it, for eight seconds.", true, 1, 8, 1, 1),
  T("cloak", "Cloak", "Enemies cannot see you for ten seconds, or until you fire.", "Use it to get behind them.", true, 1, 10, 0.7, 1),
  T("over", "Overdrive", "Ten seconds of extra speed and double rate of fire.", "Best when you already see an enemy.", true, 1, 10, 1, 1),
  T("nano", "Nanobots", "They repair your hull and everything that is broken, also on friends next to you.", "Get behind a wall first.", true, 1, 5, 1, 1),
  T("drone", "Helper drone", "Flies with you, marks enemies and shoots at them.", "It works by itself for 25 seconds.", true, 1, 25, 0.9, 1)
];
var TECH_HOW = 10;
var BOSS = 1.25;
var RANGE = { rail: 300, tesla: 30, hop: 20, hole: 90, holeR: 17, emp: 42, dome: 8.5, drone: 50, swarm: 130, nano: 14, stomp: 5 };
var BALL_V = 40;
var BALL_LIFE = 4.4;
var BOMB_G = 14;
var DOME_HP = 2600;
var r2 = (x) => Math.round(x * 100) / 100;
function stepBall(b, w2, dt) {
  b.t += dt;
  if (b.t > BALL_LIFE) return 2;
  const nx = b.x + b.vx * dt, nz = b.z + b.vz * dt, g = Math.max(w2.support(nx, nz, b.y), w2.water), ny = b.y + (g + 1.35 - b.y) * Math.min(1, 11 * dt);
  let qx = 0, qz = 0, hit = false;
  if (g - (b.y - 1.35) > 1.5) {
    const e = 1.2;
    qx = w2.height(b.x - e, b.z) - w2.height(b.x + e, b.z);
    qz = w2.height(b.x, b.z - e) - w2.height(b.x, b.z + e);
    hit = true;
  } else if (w2.segment(b.x, b.y, b.z, nx, ny, nz) && Math.abs(w2.hit.ny) < 0.6) {
    qx = w2.hit.nx;
    qz = w2.hit.nz;
    hit = true;
  }
  if (Math.abs(nx) > w2.half - 2.5) {
    qx = -Math.sign(nx);
    qz = 0;
    hit = true;
  }
  if (Math.abs(nz) > w2.half - 2.5) {
    qx = 0;
    qz = -Math.sign(nz);
    hit = true;
  }
  if (!hit) {
    b.x = nx;
    b.y = ny;
    b.z = nz;
    return 0;
  }
  const l = hyp2(qx, qz);
  if (l < 1e-3) return 2;
  qx /= l;
  qz /= l;
  const d = b.vx * qx + b.vz * qz;
  if (d < 0) {
    b.vx -= 2 * d * qx;
    b.vz -= 2 * d * qz;
  }
  b.x += qx * 0.25;
  b.z += qz * 0.25;
  return ++b.n > 5 ? 2 : 1;
}
function stepRocket(r, tx, ty, tz, dt) {
  r.t += dt;
  const dx = tx - r.x, dz = tz - r.z, hd = hyp2(dx, dz), up = r.t < 0.5 ? 16 : Math.min(15, Math.max(0, hd - 7) * 0.8), dy = ty + up - r.y, l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1, v = Math.min(44, 17 + 26 * r.t), s = Math.sqrt(r.vx * r.vx + r.vy * r.vy + r.vz * r.vz) || 1, k = r.t < 0.3 ? 0 : Math.min(1, (2.6 + r.t * 2.6) * dt);
  let x = r.vx / s + (dx / l - r.vx / s) * k, y = r.vy / s + (dy / l - r.vy / s) * k, z = r.vz / s + (dz / l - r.vz / s) * k;
  const m = v / (Math.sqrt(x * x + y * y + z * z) || 1);
  r.vx = x * m;
  r.vy = y * m;
  r.vz = z * m;
  r.x += r.vx * dt;
  r.y += r.vy * dt;
  r.z += r.vz * dt;
}
function toss(o, x, y, z) {
  const D = hyp2(x - o[0], z - o[2]), T2 = 0.5 + D / 68;
  return { T: T2, v: [(x - o[0]) / T2, (y - o[1]) / T2 + 0.5 * BOMB_G * T2, (z - o[2]) / T2] };
}
var Tech = class _Tech {
  constructor(m, on) {
    this.m = m;
    this.on = on;
    this.pads = on ? m.w.info.pads ?? [] : [];
    this.pods = new Uint8Array(this.pads.length);
    this.podT = new Float32Array(this.pads.length).fill(0.05);
  }
  m;
  on;
  /** crates: kind on every pad (0 = empty) and seconds until the next one */
  pads;
  pods;
  podT;
  balls = [];
  rockets = [];
  bombs = [];
  holes = [];
  domes = [];
  id = 0;
  mz = [0, 0, 0];
  md = [0, 0, 0];
  spot = { x: 0, z: 0 };
  salvo = [];
  next() {
    return this.id = this.id % 3e4 + 1;
  }
  ev(e, o) {
    this.m.events.push({ e, ...o });
  }
  /** the effects of a tank as one number */
  static mask(t) {
    const f = t.fx;
    return (f[1 /* Rail */] > 0 ? 1 /* Rail */ : 0) | (f[4 /* Tesla */] > 0 ? 2 /* Tesla */ : 0) | (f[9 /* Cloak */] > 0 ? 4 /* Cloak */ : 0) | (f[10 /* Over */] > 0 ? 8 /* Over */ : 0) | (f[11 /* Nano */] > 0 ? 16 /* Nano */ : 0) | (f[12 /* Drone */] > 0 ? 32 /* Drone */ : 0) | (t.stun > 0 ? 64 /* Stun */ : 0) | (t.p.lt > 0 ? 128 /* Fly */ : 0) | (t.core ? 256 /* Core */ : 0) | (t.boss ? 512 /* Boss */ : 0) | (t.robot ? 1024 /* Robot */ : 0);
  }
  wipe(t) {
    t.tech = 0;
    t.techN = 0;
    t.techCd = 0;
    t.fx.fill(0);
    t.stun = 0;
  }
  // ---- crates ---------------------------------------------------------------------
  /** crates come in twins, one for each side: both start with the same thing */
  roll(i) {
    if (i & 1 && this.m.phase === "wait" && this.pods[i - 1]) return this.pods[i - 1];
    const gad = ((i >> 1) + Math.floor(this.m.time() / 20)) % 2 === 1, rng = this.m.rng;
    let sum = 0;
    const W2 = TECH.map((q, k) => {
      let w2 = q.w * (q.gadget === gad ? 1 : 0.35);
      for (const p of this.pods) if (p === k) w2 *= 0.25;
      sum += w2;
      return w2;
    });
    let r = rng.next() * sum;
    for (let k = 1; k < KN; k++) {
      r -= W2[k];
      if (r <= 0) return k;
    }
    return 2 /* Plasma */;
  }
  give(t, k, n = TECH[k].n) {
    t.tech = k;
    t.techN = n;
  }
  crates() {
    const m = this.m;
    for (let i = 0; i < this.pads.length; i++) {
      if (!this.pods[i]) {
        this.podT[i] -= DT;
        if (this.podT[i] <= 0 && m.phase !== "over") this.pods[i] = this.roll(i);
        continue;
      }
      if (m.phase !== "live") continue;
      const [x, z] = this.pads[i];
      let b = null, bd = 4.1;
      for (const t of m.tanks) {
        if (!t?.alive || t.tech || t.p.lt > 0 || t.core || t.robot && !t.boss) continue;
        const c = Math.cos(t.p.yaw), s = Math.sin(t.p.yaw), dx = x - t.p.x, dz = z - t.p.z, d = Math.hypot(Math.max(0, Math.abs(dx * c - dz * s) - 1.2), Math.max(0, Math.abs(dx * s + dz * c) - 2.4)) * 1.6;
        if (d < bd && Math.abs(t.p.y - m.w.height(x, z)) < 3) {
          bd = d;
          b = t;
        }
      }
      if (b) {
        const k = this.pods[i];
        this.pods[i] = 0;
        this.podT[i] = m.w.info.small ? 11 : 18;
        this.give(b, k);
        this.ev("pod", { i, k, s: b.slot });
      }
    }
  }
  // ---- using it --------------------------------------------------------------------
  use(t) {
    const m = this.m, k = t.tech, w2 = m.w;
    if (!k || t.techCd > 0 || t.stun > 0 || t.p.lt > 0 || m.phase !== "live") return;
    const D = TECH[k], mz = this.mz, md2 = this.md, s = t.slot;
    muzzle(t.f, t.d, mz, md2);
    switch (k) {
      case 1 /* Rail */:
        t.fx[1 /* Rail */] = D.dur;
        this.ev("rch", { s });
        break;
      case 2 /* Plasma */: {
        const l = hyp2(md2[0], md2[2]) || 1;
        let x = mz[0], z = mz[2];
        const o = t.f.to;
        if (w2.segment(o[0], o[1], o[2], mz[0], mz[1], mz[2])) {
          x = o[0];
          z = o[2];
        }
        const b = { id: this.next(), by: s, team: t.team, x, y: Math.max(mz[1] - 0.3, w2.height(x, z) + 1.2), z, vx: md2[0] / l * BALL_V, vz: md2[2] / l * BALL_V, t: 0, n: 0 };
        this.balls.push(b);
        this.show(t);
        this.ev("ball", { s, i: b.id, p: [r2(b.x), r2(b.y), r2(b.z)], v: [r2(b.vx), r2(b.vz)] });
        break;
      }
      case 3 /* Swarm */:
        this.salvo.push({ t, n: 8, at: 0, tgt: this.seek(t), p: [t.cmd.aim[0], t.cmd.aim[1], t.cmd.aim[2]] });
        this.show(t);
        this.ev("swm", { s });
        break;
      case 4 /* Tesla */:
        t.fx[4 /* Tesla */] = D.dur;
        this.show(t);
        this.ev("tech", { s, k });
        break;
      case 5 /* Hole */: {
        const a = t.cmd.aim, d = hyp2(a[0] - mz[0], a[2] - mz[2]), q = d > RANGE.hole ? RANGE.hole / d : 1;
        const x = clamp(mz[0] + (a[0] - mz[0]) * q, -w2.half + 6, w2.half - 6), z = clamp(mz[2] + (a[2] - mz[2]) * q, -w2.half + 6, w2.half - 6), y = w2.support(x, z, w2.height(x, z) + 4) + 1.4, th = toss(mz, x, y, z);
        this.bombs.push({ id: this.next(), by: s, team: t.team, x, y, z, vx: 0, vy: 0, vz: 0, t: th.T });
        this.show(t);
        this.ev("bomb", { s, i: this.id, p: mz.map(r2), v: th.v.map(r2), t: r2(th.T), q: [r2(x), r2(y), r2(z)] });
        break;
      }
      case 6 /* Emp */:
        this.pulse(t);
        break;
      case 7 /* Jump */: {
        const a = t.cmd.aim, q = landing(w2, t.p.x, t.p.z, a[0], a[2], this.spot);
        if (!q) {
          this.ev("no", { s });
          return;
        }
        leap(t.p, w2, q.x, q.z);
        this.ev("leap", { s, q: [r2(q.x), r2(q.z)] });
        break;
      }
      case 8 /* Dome */: {
        const d = { id: this.next(), by: s, team: t.team, x: t.p.x, y: t.p.y + 0.6, z: t.p.z, t: D.dur, hp: DOME_HP };
        this.domes.push(d);
        this.ev("dome", { s, i: d.id, p: [r2(d.x), r2(d.y), r2(d.z)] });
        break;
      }
      case 11 /* Nano */:
        t.fx[11 /* Nano */] = D.dur;
        t.fire = 0;
        for (let i = 0; i < t.mhp.length; i++) if (t.mfix[i] > 0) t.mfix[i] = Math.min(t.mfix[i], 0.1);
        this.ev("tech", { s, k });
        break;
      default:
        t.fx[k] = D.dur;
        this.ev("tech", { s, k });
    }
    t.techCd = D.cd;
    if (--t.techN <= 0) {
      t.tech = 0;
      t.techN = 0;
      if (m.game?.refill) t.techCd = m.game.refill(k);
    }
  }
  /** whoever fires can be seen and is not protected any more */
  show(t) {
    t.loud = 3;
    t.shield = 0;
    t.fx[9 /* Cloak */] = 0;
    if (t.d.special === "ghost") t.spec = 0;
  }
  /** the enemy closest to the crosshair that the side knows about */
  seek(t) {
    const m = this.m, c = t.cmd.aim, yaw = Math.atan2(c[0] - t.p.x, c[2] - t.p.z);
    let b = -1, bv = 1e9;
    for (const o of m.tanks) {
      if (!o?.alive || o.team === t.team || !(t.seen >> o.slot & 1) && !m.canSee(t, o)) continue;
      const D = hyp2(o.p.x - t.p.x, o.p.z - t.p.z);
      if (D > RANGE.swarm || o.fx[9 /* Cloak */] > 0) continue;
      const a = Math.abs(Math.atan2(Math.sin(Math.atan2(o.p.x - t.p.x, o.p.z - t.p.z) - yaw), Math.cos(Math.atan2(o.p.x - t.p.x, o.p.z - t.p.z) - yaw)));
      if (a > 1.1) continue;
      const v = a * 60 + D * 0.25;
      if (v < bv) {
        bv = v;
        b = o.slot;
      }
    }
    return b;
  }
  /** damage by one of these things: one kind of message for all of them */
  hit(by, v, dmg, k, dist = 0) {
    const q = this.m.hurt(v, dmg, by, TECH_HOW + k, 0, dist);
    if (q > 0) this.ev("td", { s: by, v: v.slot, d: q, h: v.hp, k });
    return q;
  }
  rail(t) {
    const m = this.m, w2 = m.w, o = this.mz, d = this.md;
    muzzle(t.f, t.d, o, d);
    const L = RANGE.rail, ex = o[0] + d[0] * L, ey = o[1] + d[1] * L, ez = o[2] + d[2] * L;
    let end = Math.min(1, w2.soil(o[0], o[1], o[2], ex, ey, ez));
    const lim = Math.min(((w2.half + 4) * Math.sign(d[0] || 1) - o[0]) / (d[0] * L || 1e-9), ((w2.half + 4) * Math.sign(d[2] || 1) - o[2]) / (d[2] * L || 1e-9));
    if (lim > 0) end = Math.min(end, lim);
    const g = this.guard(o[0], o[1], o[2], ex, ey, ez, t.team);
    if (g && g.f < end) {
      end = g.f;
      this.absorb(g.d, 1100, [o[0] + d[0] * L * end, o[1] + d[1] * L * end, o[2] + d[2] * L * end]);
    }
    this.show(t);
    this.ev("rail", { s: t.slot, o: o.map(r2), q: [r2(o[0] + d[0] * L * end), r2(o[1] + d[1] * L * end), r2(o[2] + d[2] * L * end)] });
    const k = 34 / t.d.mass;
    t.p.vx -= d[0] * k;
    t.p.vz -= d[2] * k;
    for (const v of m.tanks) {
      if (!v?.alive || v.team === t.team) continue;
      const f = _Tech.cross(v, o[0], o[1], o[2], ex, ey, ez, 0.25);
      if (f >= 0 && f < end) this.hit(t.slot, v, 780 * m.rng.range(0.95, 1.05), 1 /* Rail */, f * L);
    }
    const n = Math.ceil(L * end / 5), seen = /* @__PURE__ */ new Set();
    for (let i = 0; i <= n; i++) {
      const q = i / n * end * L, x = o[0] + d[0] * q, y = o[1] + d[1] * q, z = o[2] + d[2] * q;
      w2.near(x, z, 2.6, (b, id) => {
        if (b.hp > 0 && Math.abs(b.y - y) < b.hy + 0.6 && Math.max(Math.abs((x - b.x) * b.c - (z - b.z) * b.s) - b.hx, Math.abs((x - b.x) * b.s + (z - b.z) * b.c) - b.hz) < 1.6) seen.add(id);
      });
    }
    for (const id of seen) m.hitProp(id, 900, t.slot);
  }
  pulse(t) {
    const m = this.m, R = RANGE.emp;
    this.show(t);
    this.ev("emp", { s: t.slot, p: [r2(t.p.x), r2(t.p.y + 1), r2(t.p.z)] });
    for (const v of m.tanks) if (v?.alive && v.team !== t.team && hyp2(v.p.x - t.p.x, v.p.z - t.p.z) < R) {
      this.stun(v, v.boss ? 1.2 : 3.2);
      this.hit(t.slot, v, 110, 6 /* Emp */);
    }
    for (const d of this.domes) if (d.team !== t.team && hyp2(d.x - t.p.x, d.z - t.p.z) < R + RANGE.dome) {
      d.hp = 0;
    }
    const out = (q) => q.team !== t.team && hyp2(q.x - t.p.x, q.z - t.p.z) < R;
    for (const b of this.balls) if (out(b)) {
      this.ev("pop", { i: b.id, s: b.by, p: [r2(b.x), r2(b.y), r2(b.z)] });
      b.t = 99;
    }
    for (const r of this.rockets) if (out(r)) {
      this.ev("rkt", { i: r.id, s: r.by, p: [r2(r.x), r2(r.y), r2(r.z)] });
      r.t = 99;
    }
  }
  /** engine and turret off, and everything electric with them */
  stun(v, s) {
    if (v.shield > 0) return;
    if (v.stun < s) v.stun = s;
    if (s > 1) {
      for (const k of [1 /* Rail */, 4 /* Tesla */, 9 /* Cloak */, 10 /* Over */, 12 /* Drone */]) v.fx[k] = 0;
      this.ev("stun", { s: v.slot, t: r2(s) });
    }
  }
  /** where a line enters the box around a tank, 0..1, or -1 */
  static cross(t, ax2, ay, az, bx, by, bz, pad) {
    const f = t.f.h, H = t.d.hull, k = t.boss ? BOSS : 1, o = mtv(f, ax2 - t.p.x, ay - t.p.y, az - t.p.z, A), d = mtv(f, bx - ax2, by - ay, bz - az, B), h0 = H.half[0] * k + pad, h1 = H.height * 0.5 * k + pad, h2 = H.half[2] * k + pad;
    let t0 = 0, t1 = 1;
    for (let i = 0; i < 3; i++) {
      const h = i === 0 ? h0 : i === 1 ? h1 : h2, c = i === 1 ? H.height * 0.5 * k : 0, x = o[i] - c, r = d[i];
      if (Math.abs(r) < 1e-9) {
        if (Math.abs(x) > h) return -1;
        continue;
      }
      let p = (-h - x) / r, q = (h - x) / r;
      if (p > q) {
        const e = p;
        p = q;
        q = e;
      }
      if (p > t0) t0 = p;
      if (q < t1) t1 = q;
      if (t0 > t1) return -1;
    }
    return t0;
  }
  // ---- domes -------------------------------------------------------------------------
  /** the first dome of another side that this line enters from outside */
  guard(ax2, ay, az, bx, by, bz, team) {
    let best = null;
    const R = RANGE.dome;
    for (const d of this.domes) {
      if (d.team === team || d.hp <= 0) continue;
      const ox = ax2 - d.x, oy = ay - d.y, oz = az - d.z, c = ox * ox + oy * oy + oz * oz - R * R;
      if (c <= 0) continue;
      const dx = bx - ax2, dy = by - ay, dz = bz - az, a = dx * dx + dy * dy + dz * dz || 1e-9, b = ox * dx + oy * dy + oz * dz, q = b * b - a * c;
      if (b >= 0 || q < 0) continue;
      const f = (-b - Math.sqrt(q)) / a;
      if (f >= 0 && f <= 1 && (!best || f < best.f)) best = { d, f };
    }
    return best;
  }
  absorb(d, dmg, p) {
    d.hp -= dmg;
    const o = this.m.tanks[d.by];
    if (o) {
      o.stats.block += dmg;
      this.m.give(o, dmg / 45, "");
    }
    this.ev("dhit", { i: d.id, p: p.map(r2), k: r2(Math.max(0, d.hp / DOME_HP)) });
  }
  /** a blast outside does not reach whoever is under a dome of his own side */
  shelters(t, x, y, z) {
    const R = RANGE.dome;
    for (const d of this.domes) if (d.team === t.team && d.hp > 0 && (t.p.x - d.x) ** 2 + (t.p.z - d.z) ** 2 < R * R && (x - d.x) ** 2 + (y - d.y) ** 2 + (z - d.z) ** 2 > R * R) return true;
    return false;
  }
  // ---- every tick ----------------------------------------------------------------------
  /** timers of one tank, before it moves */
  tank(t) {
    const m = this.m;
    t.techCd = Math.max(0, t.techCd - DT);
    if (t.stun > 0) t.stun = Math.max(0, t.stun - DT);
    const f = t.fx;
    for (let k = 1; k < KN; k++) if (f[k] > 0) {
      f[k] -= DT;
      if (f[k] <= 0) {
        f[k] = 0;
        if (k === 1 /* Rail */) this.rail(t);
        else if (k === 9 /* Cloak */ || k === 12 /* Drone */ || k === 10 /* Over */) this.ev("toff", { s: t.slot, k });
      }
    }
    if (f[11 /* Nano */] > 0) {
      const h = t.d.hp * 0.5 / TECH[11 /* Nano */].dur * DT;
      t.hp = Math.min(t.d.hp, t.hp + h);
      for (const o of m.tanks) if (o?.alive && o !== t && o.team === t.team && hyp2(o.p.x - t.p.x, o.p.z - t.p.z) < RANGE.nano) o.hp = Math.min(o.d.hp, o.hp + h * 0.45);
    }
    if (f[4 /* Tesla */] > 0 && (m.tick + t.slot) % 12 === 0) this.zap(t);
    if (f[12 /* Drone */] > 0 && (m.tick + t.slot * 5) % 32 === 0) this.sting(t);
  }
  free(ax2, ay, az, b, team) {
    const w2 = this.m.w, by = b.p.y + b.d.hull.height * 0.8;
    return !w2.segment(ax2, ay, az, b.p.x, by, b.p.z, true) && !this.guard(ax2, ay, az, b.p.x, by, b.p.z, team);
  }
  /** lightning goes to the nearest enemy and jumps on from him */
  zap(t) {
    const m = this.m, got = [];
    let ax2 = t.p.x, ay = t.p.y + t.d.hull.height + 0.8, az = t.p.z, R = RANGE.tesla, dmg = 92;
    for (let n = 0; n < 3; n++) {
      let b = null, bd = R;
      for (const o of m.tanks) if (o?.alive && o.team !== t.team && !got.includes(o.slot)) {
        const D = hyp2(o.p.x - ax2, o.p.z - az);
        if (D < bd && this.free(ax2, ay, az, o, t.team)) {
          bd = D;
          b = o;
        }
      }
      if (!b) break;
      got.push(b.slot);
      ax2 = b.p.x;
      ay = b.p.y + b.d.hull.height;
      az = b.p.z;
      R = RANGE.hop;
      const v = b;
      this.stun(v, 0.45);
      this.hit(t.slot, v, dmg, 4 /* Tesla */);
      dmg *= 0.65;
    }
    this.ev("zap", { s: t.slot, v: got });
  }
  sting(t) {
    const m = this.m, x = t.p.x, y = t.p.y + 7, z = t.p.z;
    let b = null, bd = RANGE.drone;
    for (const o of m.tanks) if (o?.alive && o.team !== t.team && !(o.fx[9 /* Cloak */] > 0)) {
      const D = hyp2(o.p.x - x, o.p.z - z);
      if (D < RANGE.drone && this.free(x, y, z, o, t.team)) {
        m.mark(t, o, 1.7);
        if (D < bd) {
          bd = D;
          b = o;
        }
      }
    }
    if (b) {
      this.ev("dz", { s: t.slot, v: b.slot });
      this.hit(t.slot, b, 58, 12 /* Drone */);
    }
  }
  /** a tank comes down from a leap */
  down(t) {
    const m = this.m;
    this.ev("down", { s: t.slot, p: [r2(t.p.x), r2(t.p.y), r2(t.p.z)] });
    for (const v of m.tanks) if (v?.alive && v.team !== t.team) {
      const D = hyp2(v.p.x - t.p.x, v.p.z - t.p.z);
      if (D < RANGE.stomp + 2.5 && Math.abs(v.p.y - t.p.y) < 4) {
        t.shield = 0;
        this.hit(t.slot, v, D < RANGE.stomp ? 620 : 260, 7 /* Jump */);
        const l = D || 1;
        v.p.vx += (v.p.x - t.p.x) / l * 5;
        v.p.vz += (v.p.z - t.p.z) / l * 5;
      }
    }
    m.w.near(t.p.x, t.p.z, 4.5, (b, id) => {
      if (b.hp > 0) this.soft.push(id);
    });
    while (this.soft.length) m.hitProp(this.soft.pop(), 700, t.slot);
  }
  soft = [];
  boom(x, y, z, R, dmg, by, team, k, skip) {
    const m = this.m;
    for (const v of m.tanks) {
      if (!v?.alive || v === skip || v.team === team) continue;
      const D = Math.hypot(Math.max(0, hyp2(v.p.x - x, v.p.z - z) - 2), Math.max(0, Math.abs(v.p.y + 1 - y) - 1.2));
      if (D > R || this.shelters(v, x, y, z) || m.w.segment(x, y + 0.4, z, v.p.x, v.p.y + 1.7, v.p.z) && m.w.hit.box >= 0) continue;
      this.hit(by, v, dmg * (1 - D / R * 0.7), k);
    }
    m.w.near(x, z, R * 0.7, (b, id) => {
      if (b.hp > 0) this.soft.push(id);
    });
    while (this.soft.length) m.hitProp(this.soft.pop(), dmg, by);
  }
  step() {
    const m = this.m, w2 = m.w;
    if (this.pads.length) this.crates();
    for (const q of this.salvo) {
      q.at -= DT;
      const t = q.t;
      if (!t.alive || m.tanks[t.slot] !== t) {
        q.n = 0;
        continue;
      }
      if (q.at > 0) continue;
      q.at = 0.1;
      q.n--;
      const s = q.n % 2 ? 1 : -1, a = t.p.yaw + t.p.tur, o = t.f.to, r = { id: this.next(), by: t.slot, team: t.team, tgt: q.tgt, px: q.p[0], py: q.p[1], pz: q.p[2], x: o[0] + Math.cos(a) * s * 1.1, y: o[1] + 0.9, z: o[2] - Math.sin(a) * s * 1.1, vx: Math.sin(a) * 5 + Math.cos(a) * s * (2 + q.n * 0.5) + t.p.vx, vy: 16, vz: Math.cos(a) * 5 - Math.sin(a) * s * (2 + q.n * 0.5) + t.p.vz, t: 0 };
      this.rockets.push(r);
      this.ev("rk", { s: t.slot, i: r.id, g: r.tgt, p: [r2(r.x), r2(r.y), r2(r.z)], v: [r2(r.vx), r2(r.vy), r2(r.vz)], q: q.p.map(r2) });
    }
    if (this.salvo.length) this.salvo = this.salvo.filter((q) => q.n > 0);
    for (const b of this.balls) {
      if (b.t > 90) continue;
      const x = b.x, y = b.y, z = b.z, r = stepBall(b, w2, DT);
      let dead = r === 2, vic = null;
      const g = this.guard(x, y, z, b.x, b.y, b.z, b.team);
      if (g) {
        this.absorb(g.d, 420, [b.x, b.y, b.z]);
        dead = true;
      } else for (const t of m.tanks) if (t?.alive && t.team !== b.team && (t.p.x - b.x) ** 2 + (t.p.z - b.z) ** 2 < 64 && _Tech.cross(t, x, y, z, b.x, b.y, b.z, 0.75) >= 0) {
        vic = t;
        break;
      }
      if (vic) {
        this.hit(b.by, vic, 430, 2 /* Plasma */);
        dead = true;
      }
      if (dead) {
        if (!g) this.boom(b.x, b.y, b.z, 5, vic ? 170 : 240, b.by, b.team, 2 /* Plasma */, vic);
        this.ev("pop", { i: b.id, s: b.by, p: [r2(b.x), r2(b.y), r2(b.z)] });
        b.t = 99;
      } else if (r === 1) this.ev("bnc", { i: b.id, s: b.by, p: [r2(b.x), r2(b.y), r2(b.z)], v: [r2(b.vx), r2(b.vz)] });
    }
    if (this.balls.length) this.balls = this.balls.filter((b) => b.t < 90);
    for (const r of this.rockets) {
      if (r.t > 90) continue;
      const v = r.tgt >= 0 ? m.tanks[r.tgt] : null;
      if (v?.alive && !(v.fx[9 /* Cloak */] > 0)) {
        r.px = v.p.x;
        r.py = v.p.y + 1;
        r.pz = v.p.z;
      }
      const x = r.x, y = r.y, z = r.z;
      stepRocket(r, r.px, r.py, r.pz, DT);
      let end = r.t > 6, vic = null;
      const g = this.guard(x, y, z, r.x, r.y, r.z, r.team);
      if (g) {
        this.absorb(g.d, 130, [r.x, r.y, r.z]);
        end = true;
      } else {
        for (const t of m.tanks) if (t?.alive && t.team !== r.team && (t.p.x - r.x) ** 2 + (t.p.z - r.z) ** 2 < 64 && _Tech.cross(t, x, y, z, r.x, r.y, r.z, 0.35) >= 0) {
          vic = t;
          end = true;
          break;
        }
        if (!vic && w2.segment(x, y, z, r.x, r.y, r.z)) {
          const h = w2.hit.t;
          r.x = x + (r.x - x) * h;
          r.y = y + (r.y - y) * h;
          r.z = z + (r.z - z) * h;
          end = true;
        }
        if (vic && vic.aps > 0 && vic.shield <= 0) {
          vic.aps--;
          vic.apsT = Math.max(vic.apsT, 26);
          this.ev("aps", { s: vic.slot, by: r.by, i: -1, p: [r2(r.x), r2(r.y), r2(r.z)] });
          vic = null;
        } else if (vic) this.hit(r.by, vic, 128 * m.rng.range(0.9, 1.1), 3 /* Swarm */);
        else if (end) this.boom(r.x, r.y, r.z, 3.6, 80, r.by, r.team, 3 /* Swarm */, null);
      }
      if (end) {
        this.ev("rkt", { i: r.id, s: r.by, p: [r2(r.x), r2(r.y), r2(r.z)] });
        r.t = 99;
      }
    }
    if (this.rockets.length) this.rockets = this.rockets.filter((r) => r.t < 90);
    for (const b of this.bombs) {
      b.t -= DT;
      if (b.t <= 0) {
        this.holes.push({ id: b.id, by: b.by, team: b.team, x: b.x, y: b.y, z: b.z, t: TECH[5 /* Hole */].dur });
        this.ev("hole", { i: b.id, s: b.by, p: [r2(b.x), r2(b.y), r2(b.z)] });
      }
    }
    if (this.bombs.length) this.bombs = this.bombs.filter((b) => b.t > 0);
    for (const h of this.holes) {
      h.t -= DT;
      const R = RANGE.holeR;
      for (const t of m.tanks) {
        if (!t?.alive || t.team === h.team || t.shield > 0 || t.p.lt > 0 || t.boss) continue;
        const dx = h.x - t.p.x, dz = h.z - t.p.z, D = hyp2(dx, dz);
        if (D > R || D < 0.8 || Math.abs(t.p.y - h.y) > 9) continue;
        const v = 6.4 * Math.sqrt(1 - D / R) + 1, x = t.p.x + (dx / D * v + dz / D * 1.4) * DT, z = t.p.z + (dz / D * v - dx / D * 1.4) * DT;
        if (m.blocked(x, z, 1.9) && !m.blocked(t.p.x, t.p.z, 1.9)) continue;
        t.p.x = x;
        t.p.z = z;
      }
      if (h.t <= 0) {
        const o = m.tanks[h.by], k0 = o?.stats.kills ?? 0;
        this.ev("crush", { i: h.id, s: h.by, p: [r2(h.x), r2(h.y), r2(h.z)] });
        for (const v of m.tanks) if (v?.alive && v.team !== h.team) {
          const D = hyp2(v.p.x - h.x, v.p.z - h.z);
          if (D < R * 0.8 && !this.shelters(v, h.x, h.y, h.z)) {
            this.hit(h.by, v, 980 * (1 - D / (R * 0.8) * 0.72), 5 /* Hole */);
            const l = D || 1;
            v.p.vx += (v.p.x - h.x) / l * 6;
            v.p.vz += (v.p.z - h.z) / l * 6;
          }
        }
        if (o && o.stats.kills > k0 + 1) m.medal(o, "crunch");
        w2.near(h.x, h.z, 7, (b, id) => {
          if (b.hp > 0) this.soft.push(id);
        });
        while (this.soft.length) m.hitProp(this.soft.pop(), 900, h.by);
      }
    }
    if (this.holes.length) this.holes = this.holes.filter((h) => h.t > 0);
    for (const d of this.domes) {
      d.t -= DT;
      if (d.t <= 0 || d.hp <= 0) {
        this.ev("dend", { i: d.id, b: d.hp <= 0 ? 1 : 0 });
        d.t = 0;
      }
    }
    if (this.domes.length) this.domes = this.domes.filter((d) => d.t > 0);
  }
  /** what somebody who joins has to know */
  now() {
    return { domes: this.domes.map((d) => ({ s: d.by, i: d.id, p: [r2(d.x), r2(d.y), r2(d.z)], t: r2(d.t) })) };
  }
};
var A = [0, 0, 0];
var B = [0, 0, 0];

// src/shared/bots.ts
var SKILLS = [
  { name: "Recruit", err: 8.5, react: 1.5, lead: 0.55, settle: 1.9, think: 0.8, weak: 0.15, cover: 0.1, abil: 0.3 },
  { name: "Regular", err: 4.6, react: 0.95, lead: 0.8, settle: 1.45, think: 0.55, weak: 0.5, cover: 0.45, abil: 0.6 },
  { name: "Veteran", err: 2.6, react: 0.6, lead: 0.95, settle: 1.15, think: 0.4, weak: 0.85, cover: 0.8, abil: 0.9 },
  { name: "Elite", err: 1.3, react: 0.38, lead: 1, settle: 0.9, think: 0.32, weak: 1, cover: 1, abil: 1 }
];
var BOT_NAMES = ["Sandstorm", "Kodiak", "Mireille", "Tomahawk", "Oksana", "Badger", "Zephyr", "Lancer", "Nomad", "Faris", "Juniper", "Ironside", "Kestral", "Rook", "Tundra", "Havoc", "Bilal", "Mako", "Sable", "Vesper", "Anvil", "Dagny", "Cobalt", "Harrier", "Ingrid", "Talon", "Marwan", "Quill", "Renko", "Saffron", "Thane", "Ursa", "Wren", "Yusra", "Zahir", "Brisk", "Corvid", "Drift", "Ember", "Fennec", "Gage", "Hadiya", "Isko", "Jett", "Kiran", "Lupin", "Moss", "Nilo"];
function follow(nav, p, d, path, pi, look, o) {
  while (pi < path.length && (nav.hop(path[pi][0], path[pi][1]) ? !!p.lt : hyp2(path[pi][0] - p.x, path[pi][1] - p.z) < 5)) pi++;
  if (look && pi + 1 < path.length && !nav.hop(path[pi][0], path[pi][1])) {
    const n = path[pi + 1];
    if (hyp2(n[0] - p.x, n[1] - p.z) < 60 && nav.sweep(p.x, p.z, n[0], n[1], 27)) pi++;
  }
  o.pi = pi;
  o.v = 99;
  if (pi >= path.length) return o;
  const q = path[pi];
  o.x = q[0];
  o.z = q[1];
  const v = hyp2(p.vx, p.vz);
  let ax2 = p.x, az = p.z, at = 0;
  for (let i = pi; i + 1 < path.length && i < pi + 3; i++) {
    const a = path[i], b = path[i + 1];
    at += hyp2(a[0] - ax2, a[1] - az);
    if (at > 60) break;
    const bend = Math.abs(wrap(Math.atan2(b[0] - a[0], b[1] - a[1]) - Math.atan2(a[0] - ax2, a[1] - az)));
    ax2 = a[0];
    az = a[1];
    if (bend < 0.35) continue;
    const R = Math.min(200, 2.6 / (1 / Math.cos(Math.min(1.45, bend / 2)) - 1)), vm = Math.max(3, d.turn * 0.8 * R);
    const room = Math.max(0, at - 5 - v * 0.12);
    o.v = Math.min(o.v, Math.sqrt(vm * vm + 13 * room));
  }
  if (nav.w.info.small) {
    const e = Math.abs(wrap(Math.atan2(q[0] - p.x, q[1] - p.z) - p.yaw));
    if (e > 0.3) {
      const R = hyp2(q[0] - p.x, q[1] - p.z) / (2 * Math.sin(Math.min(1.5, e)));
      o.v = Math.min(o.v, Math.max(2.8, d.turn * 0.85 * R));
    }
  }
  return o;
}
var BotBrain = class {
  constructor(m, t, skill) {
    this.m = m;
    this.t = t;
    this.skill = skill;
    this.nav = navOf(m.w);
    this.rng = new Rng((t.slot + 1) * 7331 + Math.floor(m.rng.next() * 1e9));
    this.S = SKILLS[clamp(skill, 0, 3)];
    this.thinkT = this.rng.next() * 0.5;
    this.wander = this.rng.range(0.3, 1.6);
    this.bold = this.rng.next();
    this.side = this.rng.next() < 0.5 ? 1 : -1;
    this.small = !!m.w.info.small;
    this.stand = this.small ? this.rng.range(16, 60) : this.rng.range(60, 190);
  }
  m;
  t;
  skill;
  nav;
  rng;
  S;
  path = [];
  pi = 0;
  goal = "roam";
  gx = 0;
  gz = 0;
  gi = -1;
  goalT = 0;
  thinkT;
  tgt = -1;
  tgtT = 0;
  seenT = 0;
  ex = 0;
  ey = 0;
  aim = [0, 0, 0];
  off = [0, 1.4, 0];
  offNode = 0;
  offT = 0;
  good = 0;
  stuck = 0;
  back = 0;
  backS = 1;
  coverT = 0;
  cx = 0;
  cz = 0;
  repath = 0;
  wander;
  bold;
  side;
  lastHp = 0;
  hitDir = 0;
  burst = 0;
  stand;
  memT = 0;
  mem = [0, 0, 0];
  idleA = 0;
  small;
  fired = 0;
  quiet = 0;
  /** crate on its way; the game mode decides where to go, and nothing may stop him */
  pod = -1;
  wishT = 0;
  wished = false;
  must = false;
  reset() {
    this.pod = -1;
    this.wishT = 0;
    this.path = [];
    this.tgt = -1;
    this.goalT = 0;
    this.stuck = 0;
    this.back = 0;
    this.coverT = 0;
    this.lastHp = this.t.hp;
    this.wander = this.rng.range(0.3, 1.6);
    this.side = this.rng.next() < 0.5 ? 1 : -1;
    if (this.rng.next() < 0.22 && this.m.mode !== "last" && !this.t.robot) {
      const c = this.rng.pick(["warden", "borzoi", "rampart", "specter", "kestrel", "jackal", "viper", "halberd"]);
      this.t.next = c;
    }
  }
  foe(i) {
    const o = i >= 0 ? this.m.tanks[i] : null;
    return o && o.alive && o.team !== this.t.team ? o : null;
  }
  /** a crate nearby that no friend is after */
  crate(R = 62) {
    const { m, t } = this, P = m.tech.pads;
    if (!P.length || t.tech || t.robot || t.core) return false;
    let b = -1, bd = R;
    for (let i = 0; i < P.length; i++) {
      if (!m.tech.pods[i]) continue;
      let v = hyp2(P[i][0] - t.p.x, P[i][1] - t.p.z);
      for (const o of m.tanks) if (o?.alive && o !== t && o.team === t.team && (o.brain?.pod === i || !o.brain && hyp2(o.p.x - P[i][0], o.p.z - P[i][1]) < v)) v += 45;
      if (v < bd) {
        bd = v;
        b = i;
      }
    }
    if (b < 0) return false;
    this.pod = b;
    this.goal = "crate";
    this.goalT = 6 + bd * 0.3;
    this.set(P[b][0], P[b][1]);
    return true;
  }
  pickGoal() {
    this.pod = -1;
    if (this.rng.next() < 0.8 && this.crate()) return;
    const { m, t, rng } = this, W2 = m.w;
    this.goalT = rng.range(9, 20);
    const hp = t.hp / t.d.hp;
    const low = hp < 0.3 && this.S.cover > 0.3;
    if (m.mode === "conquest") {
      let b = -1, bs = -1e9;
      const Z = W2.info.zones, lost = this.small && m.zones.every((z) => z.own === 1 - t.team);
      for (let i = 0; i < Z.length; i++) {
        const z = m.zones[i], q2 = Z[i], D = hyp2(q2.x - t.p.x, q2.z - t.p.z);
        let mates = 0;
        for (const o of m.tanks) if (o && o.alive && o !== t && o.team === t.team && o.brain?.gi === i) mates++;
        const mine = z.own === t.team;
        let s = -D * 0.01 * (t.d.vF > 19 ? 0.5 : 1) + (lost ? Math.min(3, mates) * 0.7 - Math.max(0, mates - 4) : -mates * 1.15) + rng.range(0, 1.6) + (mine ? -2.1 : 1.1) + (mine && z.cap === 1 - t.team ? 3.2 : 0) + (low && mine ? 3 : 0);
        if (s > bs) {
          bs = s;
          b = i;
        }
      }
      this.gi = b;
      const q = Z[b];
      if (this.small) {
        let bx = q.x, bz = q.z, bv = -1e9;
        for (let i = 0; i < 9; i++) {
          const a4 = rng.next() * 6.283, r5 = q.r * rng.range(0.2, 0.86), x = q.x + Math.sin(a4) * r5, z = q.z + Math.cos(a4) * r5;
          if (!this.nav.open(x, z) || this.nav.room(x, z) < 2.4) continue;
          let v = this.nav.cover[this.nav.idx(x, z)] * (1 + this.S.cover) + rng.next() - hyp2(x - t.p.x, z - t.p.z) * 0.02;
          for (const o of m.tanks) if (o?.alive && o !== t) {
            const D = hyp2(o.p.x - x, o.p.z - z);
            if (D < 11) v -= 2.2;
          }
          if (v > bv) {
            bv = v;
            bx = x;
            bz = z;
          }
        }
        this.goal = "zone";
        this.set(bx, bz);
        return;
      }
      const a2 = rng.next() * 6.283, r4 = q.r * rng.range(0.15, 0.8);
      this.goal = "zone";
      this.set(q.x + Math.sin(a2) * r4, q.z + Math.cos(a2) * r4);
      return;
    }
    this.gi = -1;
    if (m.mode === "last" && hyp2(t.p.x - m.ring.x, t.p.z - m.ring.z) > m.ring.r1 * 0.8) {
      const a2 = rng.next() * 6.283, r4 = Math.max(10, m.ring.r1 * 0.6) * Math.sqrt(rng.next());
      this.goal = "roam";
      this.set(m.ring.x + Math.sin(a2) * r4, m.ring.z + Math.cos(a2) * r4);
      return;
    }
    if (this.small && !low) {
      let b = null, bd = 1e9;
      for (const o of m.tanks) if (o?.alive && o.team !== t.team) {
        const k = m.known(t, o);
        if (!k) continue;
        const D = hyp2(k[0] - t.p.x, k[1] - t.p.z) * rng.range(0.75, 1.35) + (m.time() - k[2]) * 5;
        if (D < bd) {
          bd = D;
          b = k;
        }
      }
      if (b && rng.next() < 0.85) {
        this.goal = "hunt";
        const a2 = Math.atan2(t.p.x - b[0], t.p.z - b[1]) + this.side * rng.range(0.3, 1.6), r4 = Math.min(hyp2(b[0] - t.p.x, b[1] - t.p.z) * 0.7, rng.range(8, this.stand));
        this.set(b[0] + Math.sin(a2) * r4, b[1] + Math.cos(a2) * r4);
        return;
      }
      const L = W2.half * 0.8;
      this.goal = "roam";
      this.set(rng.range(-L, L), rng.range(-L, L));
      return;
    }
    let near = null, nd = 1e9;
    for (const o of m.tanks) if (o?.alive && o.team !== t.team) {
      const D = hyp2(o.p.x - t.p.x, o.p.z - t.p.z) * (t.seen >> o.slot & 1 ? 0.6 : 1.15) * rng.range(0.8, 1.3);
      if (D < nd) {
        nd = D;
        near = o;
      }
    }
    if (near && !low) {
      this.goal = "hunt";
      const a2 = Math.atan2(t.p.x - near.p.x, t.p.z - near.p.z) + this.side * rng.range(0.2, 1.1), r4 = Math.min(nd * 0.7, this.stand);
      this.set(near.p.x + Math.sin(a2) * r4, near.p.z + Math.cos(a2) * r4);
      return;
    }
    const a = rng.next() * 6.283, r = W2.half * 0.7 * Math.sqrt(rng.next());
    this.goal = "roam";
    this.set(Math.sin(a) * r, Math.cos(a) * r);
  }
  set(x, z) {
    const L = this.m.w.half - 14;
    this.gx = clamp(x, -L, L);
    this.gz = clamp(z, -L, L);
    this.route();
  }
  led = { x: 0, z: 0, pi: 0, v: 99 };
  late = false;
  route() {
    const t = this.t;
    if (this.m.plans <= 0) {
      this.late = true;
      return;
    }
    this.m.plans--;
    this.late = false;
    const o = this.nav.below(t.p.x, t.p.z, t.p.y), D = this.nav.danger, put = [], n = this.nav.n;
    if (this.small) {
      const mark = (x, z, v) => {
        for (const [a, b] of [[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]]) {
          const k = this.nav.idx(x + a, z + b);
          if (D[k] < v) {
            D[k] = v;
            put.push(k);
          }
        }
      };
      for (const k of this.m.wrecks) mark(k.x, k.z, 7);
      for (const q of this.m.tanks) if (q?.alive && q !== t && hyp2(q.p.vx, q.p.vz) < 1.5 && (q.team === t.team || t.seen >> q.slot & 1)) mark(q.p.x, q.p.z, 3);
    }
    void n;
    this.path = this.nav.path(o ? o[0] : t.p.x, o ? o[1] : t.p.z, this.gx, this.gz, this.rng, this.wander, 0.5 + this.S.cover);
    for (const k of put) D[k] = 0;
    if (o) this.path.unshift(o);
    this.pi = 0;
    this.repath = 7;
  }
  target() {
    const { m, t } = this;
    let b = -1, bs = -1e9;
    for (const o of m.tanks) {
      if (!o?.alive || o.team === t.team || !(t.seen >> o.slot & 1)) continue;
      const D = hyp2(o.p.x - t.p.x, o.p.z - t.p.z);
      if (D > 560) continue;
      const vis = m.canSee(t, o);
      let s = -D * 0.012 + (vis ? 3.4 : 0) + (1 - o.hp / o.d.hp) * 1.5 + (o.slot === this.tgt ? 1.1 : 0) + (t.log.some((l) => l.by === o.slot && m.time() - l.t < 6) ? 1.2 : 0);
      let mates = 0;
      for (const q of m.tanks) if (q?.brain && q !== t && q.team === t.team && q.brain.tgt === o.slot) mates++;
      s -= mates * 0.5;
      if (s > bs) {
        bs = s;
        b = o.slot;
      }
    }
    if (b !== this.tgt) {
      this.tgt = b;
      this.tgtT = 0;
      this.offT = 0;
      this.ex = this.rng.gauss() * this.S.err * 2.2;
      this.ey = this.rng.gauss() * this.S.err * 1.2;
    }
  }
  /** choose where to hit: try a few plates and take the best chance to penetrate */
  weak(o) {
    const { t, m } = this, d = t.d;
    this.offT = this.rng.range(0.7, 1.4);
    const T2 = o.d.hull;
    const cand = [[0, T2.turret[1] * 0.6, T2.half[2] * 0.92], [0, T2.gun[1], T2.turret[2] + 0.9], [T2.half[0] * 0.7 * this.side, T2.turret[1] * 0.72, 0], [0, T2.turret[1] + 0.32, T2.turret[2] - 0.3], [0, T2.turret[1] * 0.7, -T2.half[2] * 0.8]];
    let best = -1;
    const f = o.f, g = t.f.go;
    let bo = [0, 1.35, 0], ba = 0;
    if (this.rng.next() < this.S.weak || t.tank === "viper") for (let a = 0; a < (t.tank === "viper" ? 1 : 2); a++) for (const c of cand) {
      const wx = f.ho[0] + f.h[0] * c[0] + f.h[1] * c[1] + f.h[2] * c[2], wy = f.ho[1] + f.h[3] * c[0] + f.h[4] * c[1] + f.h[5] * c[2], wz = f.ho[2] + f.h[6] * c[0] + f.h[7] * c[1] + f.h[8] * c[2];
      const dx = wx - g[0], dy = wy - g[1], dz = wz - g[2], L = Math.sqrt(dx * dx + dy * dy + dz * dz);
      const am2 = d.ammo[a];
      const r = resolveShot(o.tank, f, o.era, am2.kind, penAt(am2, L), d.mag > 1 ? 40 : 120, g, [dx / L, dy / L, dz / L], L + 6, null);
      let s = 0;
      if (r) {
        s = r.res === 0 /* Pen */ ? penChance(r.pen, r.eff) : r.res === 3 /* Era */ ? 0.12 : r.res === 4 /* Splash */ ? 0.25 : 0;
        if (r.res === 0 /* Pen */ && r.mods.some((q) => q.i < 6)) s += 0.15;
      }
      if (a === 1 && o.aps > 0 && am2.kind !== "AP") s *= 0.3;
      s += (a === t.ammo ? 0.08 : 0) + this.rng.next() * 0.06 - (c[1] > 1.9 ? 0.1 : 0);
      if (s > best) {
        best = s;
        bo = c;
        ba = a;
      }
    }
    else {
      bo = [this.rng.range(-0.5, 0.5), T2.turret[1] * this.rng.range(0.6, 1.15), this.rng.range(-0.8, 1)];
      best = 0.4;
      ba = 0;
    }
    this.off = bo;
    this.good = best;
    const soft = o.d.mass < 35 && o.d.cls !== "Battle tank";
    if (d.mag === 1) {
      if (soft && d.ammo.length > 2 && this.rng.next() < 0.35 * this.S.weak) ba = 2;
      else if (o.hp < d.ammo[2].dmg * 0.3 && best < 0.4) ba = 2;
    } else ba = best > 0.3 ? 0 : 1;
    if (t.reload < 0.5 || t.reload <= 0) t.cmd.ammo = ba;
  }
  findCover(o) {
    const { t, m, rng } = this;
    const ey = o.p.y + 2.1;
    let b = 1e9, ok = false;
    for (let i = 0; i < (this.small ? 26 : 12); i++) {
      const a = rng.next() * 6.283, r = this.small ? rng.range(4, 24) : rng.range(8, 30), x = t.p.x + Math.sin(a) * r, z = t.p.z + Math.cos(a) * r;
      if (!this.nav.open(x, z) || this.small && !this.nav.sweep(t.p.x, t.p.z, x, z, 22)) continue;
      const h = m.w.height(x, z);
      if (!m.w.segment(o.p.x, ey, o.p.z, x, h + 1.3, z, true)) continue;
      const c = r + Math.abs(wrap(a - t.p.yaw - Math.PI)) * 4;
      if (c < b) {
        b = c;
        this.cx = x;
        this.cz = z;
        ok = true;
      }
    }
    return ok;
  }
  update(dt) {
    const { m, t, S: S2, rng } = this, c = t.cmd, p = t.p, d = t.d;
    if (m.phase === "over") {
      c.thr = 0;
      c.str = 0;
      c.fire = false;
      return;
    }
    this.goalT -= dt;
    this.thinkT -= dt;
    this.repath -= dt;
    this.tgtT += dt;
    this.offT -= dt;
    this.coverT -= dt;
    const hpDrop = this.lastHp - t.hp;
    this.lastHp = t.hp;
    if (m.practice) {
      c.thr = 0;
      c.str = 0;
      c.fire = false;
      return;
    }
    if (this.thinkT <= 0) {
      this.thinkT = S2.think * rng.range(0.8, 1.25);
      this.target();
    }
    const G = m.game;
    if (G?.wish && (this.wishT -= dt) <= 0) {
      const quick = m.mode === "ball";
      this.wishT = quick ? rng.range(0.22, 0.42) : rng.range(1.5, 2.8);
      const q = G.wish(t);
      this.wished = !!q;
      this.must = !!q?.must;
      if (q && !(this.goal === "crate" && this.pod >= 0 && !t.tech && this.goalT > 0 && !q.now) && !(q.idle && rng.next() < 0.5 && this.crate(quick ? 38 : 50))) {
        this.pod = -1;
        if (hyp2(q.x - this.gx, q.z - this.gz) > (quick ? 2.5 : 8) || this.pi >= this.path.length) {
          this.set(q.x, q.z);
        }
        this.goal = q.stay ? "zone" : "roam";
        this.goalT = 8;
      }
    }
    if (this.goal === "crate" && (t.tech || this.pod < 0 || !m.tech.pods[this.pod] || this.goalT <= 0)) {
      this.pod = -1;
      this.goal = "roam";
      if (this.wished) this.wishT = 0;
      else this.pickGoal();
    } else if (this.wished) {
      if (this.late || this.repath <= 0 && this.pi < this.path.length) this.route();
      else if (this.pi >= this.path.length && this.goal !== "zone") this.wishT = Math.min(this.wishT, 0.1);
    } else if (this.goalT <= 0 || this.pi >= this.path.length && this.goal !== "zone" && this.goalT < 14 && !this.late) this.pickGoal();
    else if (this.late || this.repath <= 0 && this.pi < this.path.length) this.route();
    const o = this.foe(this.tgt);
    const D = o ? hyp2(o.p.x - p.x, o.p.z - p.z) : 1e9;
    const vis = o ? (m.tick + t.slot) % 5 === 0 ? (this.seenT = m.canSee(t, o) ? 0.5 : this.seenT - dt * 5, this.seenT > 0) : this.seenT > 0 : false;
    let gx = this.gx, gz = this.gz, sp = 1, want2 = null, rev = false, cap = 99;
    const L = follow(this.nav, p, d, this.path, this.pi, (m.tick + t.slot) % 6 === 0 && this.coverT <= 0, this.led);
    this.pi = L.pi;
    if (this.pi < this.path.length) {
      gx = L.x;
      gz = L.z;
      cap = L.v;
    } else sp = 0;
    const threat = !!o && vis && D < 420 && !this.must;
    if (this.must) this.coverT = 0;
    else if (hpDrop > d.hp * 0.1 && this.coverT <= 0 && rng.next() < S2.cover * (1.1 - this.bold * 0.5) && o && t.hp < d.hp * 0.75 && this.findCover(o)) this.coverT = rng.range(3.5, 7);
    this.quiet = t.shots !== this.fired ? 0 : this.quiet + dt;
    if (t.shots !== this.fired) {
      this.fired = t.shots;
      if (this.small && o && vis && D < 120 && d.mag === 1 && t.reload > 2 && this.coverT <= 0 && !this.must && rng.next() < S2.cover * 0.75 && this.findCover(o)) this.coverT = Math.max(1, t.reload - 0.4);
    }
    if (this.coverT > 0) {
      if (hyp2(this.cx - p.x, this.cz - p.z) > 4) {
        gx = this.cx;
        gz = this.cz;
        sp = 1;
        const a = Math.abs(wrap(Math.atan2(gx - p.x, gz - p.z) - p.yaw));
        rev = a > 1.75;
      } else sp = 0;
    } else if (threat && o) {
      const light = d.mass < 42, hold = light ? 0.75 : 0.55;
      const aimed = Math.abs(wrap(Math.atan2(o.p.x - p.x, o.p.z - p.z) - p.yaw - p.tur)) < 0.06;
      const near = D < this.stand;
      if (t.reload < 1 && aimed && t.bloom > S2.settle * 0.8 && d.mag === 1) sp = 0;
      else if (near && !light) sp = this.goal === "zone" && this.pi < this.path.length ? 0.7 : 0;
      else sp *= hold + this.bold * 0.4;
      if (this.goal === "zone" && this.gi >= 0 && this.pi >= this.path.length) sp = 0;
      if (this.small && D < 22 && Math.abs(wrap(Math.atan2(o.p.x - p.x, o.p.z - p.z) - p.yaw)) < 1.1) sp = light ? sp * 0.5 : 0;
      if (sp === 0 && !light) want2 = Math.atan2(o.p.x - p.x, o.p.z - p.z) + this.side * (d.arc < 3 ? 0 : 0.14 * S2.weak);
      if (D < 26 && t.reload > 1.4 && !light) {
        rev = true;
        sp = 0.8;
        want2 = Math.atan2(o.p.x - p.x, o.p.z - p.z);
      }
    }
    for (const h of m.tech.holes) if (h.team !== t.team && this.skill > 0) {
      const x = p.x - h.x, z = p.z - h.z, r = hyp2(x, z);
      if (r < 19) {
        gx = p.x + x / (r || 1) * 20;
        gz = p.z + z / (r || 1) * 20;
        sp = 1;
        want2 = null;
        rev = Math.abs(wrap(Math.atan2(x, z) - p.yaw)) > 1.6;
        cap = 99;
      }
    }
    if (d.special === "siege" && t.siege && ((!o || !vis || D > 520) && this.tgtT > 5 && this.pi < this.path.length || this.quiet > 6)) {
      if (t.specCd <= 0) c.special = true;
    }
    const ga = Math.atan2(gx - p.x, gz - p.z);
    let da = wrap((want2 ?? ga) - p.yaw);
    if (rev && want2 === null) da = wrap(ga + Math.PI - p.yaw);
    let str = clamp(da * 2.6, -1, 1), thr = 0;
    if (want2 === null || rev) {
      const al = Math.abs(da);
      thr = al > 1.15 && !d.hull.wheeled ? 0 : al > 0.5 ? 0.55 : 1;
      thr *= sp;
      if (rev) thr = -Math.max(0.6, thr);
      if (d.hull.wheeled && al > 1.9 && !rev) {
        thr = -0.7;
        str = -str;
      }
    }
    if (sp === 0 && want2 === null) str = 0;
    if (sp === 0 && Math.abs(da) < 0.05) str = 0;
    for (const q of m.tanks) if (q?.alive && q !== t) {
      const x = q.p.x - p.x, z = q.p.z - p.z, r = hyp2(x, z);
      if (r < (this.small ? 10.5 : 13) && thr > 0) {
        const a = wrap(Math.atan2(x, z) - p.yaw);
        if (Math.abs(a) < (this.small ? 0.55 : 0.75)) {
          str = clamp(str - Math.sign(a || 1) * 0.8, -1, 1);
          if (r < 9) thr *= q.slot < t.slot ? 0.15 : 0.8;
        }
      }
    }
    if (this.small && thr < 0 && this.back <= 0) {
      const k = d.hull.half[2] + 2.6;
      if (this.nav.room(p.x - Math.sin(p.yaw) * k, p.z - Math.cos(p.yaw) * k) < 1.7) thr = 0;
    }
    const v = hyp2(p.vx, p.vz);
    if (Math.abs(thr) > 0.3 && v < 0.7 && t.p.air < 0.1 && m.phase === "live") this.stuck += dt;
    else this.stuck = Math.max(0, this.stuck - dt * 2);
    if (this.stuck > 1.5) {
      this.stuck = 0;
      this.back = rng.range(0.9, 1.9);
      this.backS = rng.next() < 0.5 ? 1 : -1;
    }
    if (this.back > 0) {
      this.back -= dt;
      thr = -1;
      str = this.backS * 0.8;
      if (this.back <= 0) this.route();
    }
    c.brake = false;
    if (this.back <= 0 && this.coverT <= 0 && thr > 0 && cap < d.vF) {
      if (v > cap * 1.15 + 0.5) c.brake = true;
      else thr = Math.min(thr, Math.max(0.2, cap / d.vF));
    }
    c.thr = thr;
    c.str = str;
    if (t.siege) {
      c.thr = 0;
    }
    c.fire = false;
    const bl = G?.mark && !(o && vis && D < 26) ? G.mark(t) : null;
    if (bl) {
      const g = t.f.go, k = Math.min(1, dt * 0.8);
      this.ex += (rng.gauss() * S2.err - this.ex) * k;
      const e = hyp2(bl[0] - g[0], bl[2] - g[2]);
      c.aim[0] = bl[0] + this.ex * e * 12e-4;
      c.aim[1] = bl[1];
      c.aim[2] = bl[2] - this.ex * e * 12e-4;
      const dx = c.aim[0] - g[0], dz = c.aim[2] - g[2], h = hyp2(dx, dz), err = Math.hypot(wrap(Math.atan2(dx, dz) - Math.atan2(t.f.g[2], t.f.g[8])), solveElev(h, c.aim[1] - g[1], d.ammo[t.ammo].vel) - Math.asin(clamp(t.f.g[5], -1, 1)));
      if (t.reload <= 0 && err < 1.4 / Math.max(14, h)) {
        let ally = false;
        for (const a of m.tanks) if (a?.alive && a !== t && a.team === t.team) {
          const ax2 = a.p.x - g[0], az = a.p.z - g[2], u = (ax2 * dx + az * dz) / h;
          if (u > 0 && u < h && Math.abs(ax2 * dz - az * dx) / h < 2.6) ally = true;
        }
        if (!ally) c.fire = true;
      }
      if (t.tech && t.techCd <= 0 && err < 0.05 && h < 70 && (t.tech === 1 /* Rail */ || t.tech === 2 /* Plasma */ || t.tech === 5 /* Hole */ && h > 18) && rng.next() < dt * 2) c.tech = true;
    } else if (o) {
      if (this.offT <= 0) this.weak(o);
      const f = o.f, q = this.off, am2 = d.ammo[t.ammo];
      let x = f.ho[0] + f.h[0] * q[0] + f.h[1] * q[1] + f.h[2] * q[2], y = f.ho[1] + f.h[3] * q[0] + f.h[4] * q[1] + f.h[5] * q[2], z = f.ho[2] + f.h[6] * q[0] + f.h[7] * q[1] + f.h[8] * q[2];
      const tof = D / am2.vel;
      x += o.p.vx * tof * S2.lead;
      z += o.p.vz * tof * S2.lead;
      const k = Math.min(1, dt * 0.8);
      this.ex += (rng.gauss() * S2.err - this.ex) * k * 0.6;
      this.ey += (rng.gauss() * S2.err * 0.6 - this.ey) * k * 0.6;
      const mv2 = 1 + 0.5 * sat(hyp2(o.p.vx, o.p.vz) / 12);
      const e = D * 1e-3 * mv2;
      const rx = Math.cos(Math.atan2(x - p.x, z - p.z)), rz = -Math.sin(Math.atan2(x - p.x, z - p.z));
      c.aim[0] = x + rx * this.ex * e;
      c.aim[1] = y + this.ey * e;
      c.aim[2] = z + rz * this.ex * e;
      if (vis) {
        this.memT = 6;
        this.mem = [c.aim[0], c.aim[1], c.aim[2]];
      }
      const g = t.f.go, dx = c.aim[0] - g[0], dy = c.aim[1] - g[1], dz = c.aim[2] - g[2], h = hyp2(dx, dz), ap = solveElev(h, dy, am2.vel);
      const by = Math.atan2(t.f.g[2], t.f.g[8]), bp = Math.asin(clamp(t.f.g[5], -1, 1));
      const err = Math.hypot(wrap(Math.atan2(dx, dz) - by), ap - bp);
      const tol = Math.max(45e-4, 1.1 / Math.max(20, D));
      const ready = vis && this.tgtT > S2.react && err < tol && t.reload <= 0;
      const set = t.bloom < S2.settle * (1 + 60 / Math.max(30, D)) * 1.3 || D < 60 || d.mag > 1;
      if (ready && set && (this.good > 0.1 || this.tgtT > 6 || rng.next() < 0.02)) {
        let ally = false;
        for (const a of m.tanks) if (a?.alive && a !== t && a.team === t.team) {
          const ax2 = a.p.x - g[0], az = a.p.z - g[2], u = (ax2 * dx + az * dz) / h;
          if (u > 0 && u < h && Math.abs(ax2 * dz - az * dx) / h < 2.6) ally = true;
        }
        if (!ally) c.fire = true;
      }
      if (rng.next() < dt * S2.abil) this.abilities(o, D, vis);
      if (t.tech && rng.next() < dt * (0.9 + S2.abil * 1.8)) this.gadget(o, D, vis, err < Math.max(tol * 2.2, 0.02));
    } else {
      this.memT -= dt;
      if (this.memT > 0) {
        c.aim[0] = this.mem[0];
        c.aim[1] = this.mem[1];
        c.aim[2] = this.mem[2];
      } else {
        this.idleA = angLerp(this.idleA, Math.sin(m.time() * 0.35 + t.slot) * 0.7, dt);
        const a = p.yaw + this.idleA;
        c.aim[0] = p.x + Math.sin(a) * 120;
        c.aim[1] = p.y + 3;
        c.aim[2] = p.z + Math.cos(a) * 120;
      }
    }
    if (t.tech === 11 /* Nano */ && !o && rng.next() < dt) this.gadget(null, 1e9, false, false);
    if (t.repairCd <= 0 && (t.fire > 0 || (m.modMask(t) & 41474) !== 0 || m.modState(t, 10) === 2 || m.modState(t, 11) === 2) && rng.next() < dt * (1 + S2.abil * 2)) c.repair = true;
  }
  /** is this a good moment for what came out of the crate? */
  gadget(o, D, vis, aimed) {
    const { m, t } = this, c = t.cmd, hp = t.hp / t.d.hp;
    if (t.techCd > 0 || t.stun > 0 || t.p.lt > 0) return;
    let go = false;
    switch (t.tech) {
      case 1 /* Rail */:
        go = !!o && D < 240 && aimed;
        break;
      case 2 /* Plasma */:
        go = !!o && D < 78 && vis && aimed;
        break;
      case 3 /* Swarm */:
        go = !!o && D < 125;
        break;
      case 4 /* Tesla */:
        go = !!o && vis && D < 27;
        break;
      case 5 /* Hole */:
        go = !!o && vis && D > 15 && D < 88;
        break;
      case 6 /* Emp */: {
        let n = 0;
        for (const q of m.tanks) if (q?.alive && q.team !== t.team && hyp2(q.p.x - t.p.x, q.p.z - t.p.z) < 38 && t.seen >> q.slot & 1) n++;
        go = n > 1 || n > 0 && (t.hurt < 3 || hp < 0.6);
        break;
      }
      case 7 /* Jump */:
        go = !!o && D > 8 && D < 30 && hp > 0.3 && Math.abs(o.p.y - t.p.y) < 6;
        break;
      case 8 /* Dome */:
        go = vis && (t.hurt < 2.5 && hp < 0.85 || hp < 0.5);
        break;
      case 9 /* Cloak */:
        go = !vis && this.tgt >= 0 || hp < 0.45 && t.hurt < 4;
        break;
      case 10 /* Over */:
        go = vis && D < 170;
        break;
      case 11 /* Nano */:
        go = hp < 0.58;
        break;
      case 12 /* Drone */:
        go = !!o && D < 110;
        break;
    }
    if (go) c.tech = true;
  }
  abilities(o, D, vis) {
    const { t, rng } = this, d = t.d, c = t.cmd;
    if (t.hp < d.hp * 0.4 && t.hurt < 2 && t.smoke > 0 && rng.next() < 0.7) c.smoke = true;
    if (t.specCd > 0 || t.spec > 0) return;
    switch (d.special) {
      case "overwatch":
      case "surge":
        if (vis && D < 420) c.special = true;
        break;
      case "bulwark":
        if (t.hurt < 1.5 && vis) c.special = true;
        break;
      case "ghost":
        if (t.hp < d.hp * 0.5 || !vis && D < 300) c.special = true;
        break;
      case "recon":
        c.special = true;
        break;
      case "sprint":
        if (t.hurt < 2 || D > 260) c.special = true;
        break;
      case "atgm":
        if (vis && D > 45 && D < 480 && this.tgtT > 1) c.special = true;
        break;
      case "siege":
        if (this.quiet < 6 && (vis && D > 90 && D < 480 && !t.siege && hyp2(t.p.vx, t.p.vz) < 2.5)) c.special = true;
        break;
    }
    if (t.supReady && D > 45 && rng.next() < 0.5) {
      c.support = true;
    }
  }
};

// src/shared/games.ts
var r22 = (x) => Math.round(x * 100) / 100;
var LADDER = [2 /* Plasma */, 1 /* Rail */, 3 /* Swarm */, 4 /* Tesla */, 5 /* Hole */, 10 /* Over */, 7 /* Jump */, 0 /* None */];
var REFILL = { [2 /* Plasma */]: 3.2, [1 /* Rail */]: 4, [3 /* Swarm */]: 6, [4 /* Tesla */]: 7, [5 /* Hole */]: 6, [10 /* Over */]: 7, [7 /* Jump */]: 3.5 };
var ArmsRace = class {
  constructor(m) {
    this.m = m;
  }
  m;
  step() {
    for (const t of this.m.tanks) if (t?.alive && !t.tech && t.techCd <= 0) {
      const k = LADDER[Math.min(t.arm, LADDER.length - 1)];
      if (k) {
        this.m.tech.give(t, k, k === 7 /* Jump */ ? 2 : k === 1 /* Rail */ ? 1 : void 0);
      }
    }
    if (this.m.clock >= this.m.limit) {
      const b = this.m.ranking()[0];
      this.m.finish(b ? b.slot : -1);
    }
  }
  refill(k) {
    return REFILL[k] ?? 4;
  }
  killed(v, a, how) {
    if (!a || a === v || a.team === v.team) return;
    a.arm++;
    a.tech = 0;
    a.techN = 0;
    a.techCd = 0.8;
    this.m.events.push({ e: "arm", s: a.slot, n: a.arm });
    if (how === 10 + 7 /* Jump */ && v.arm > 0) {
      v.arm--;
      this.m.events.push({ e: "arm", s: v.slot, n: v.arm, d: 1 });
    }
    if (a.arm >= LADDER.length) this.m.finish(a.slot);
  }
  state() {
    const lv = new Array(16).fill(0);
    for (const t of this.m.tanks) if (t) lv[t.slot] = Math.min(15, t.arm);
    return { k: 4, lv };
  }
};
var CoreRush = class {
  constructor(m) {
    this.m = m;
    const w2 = m.w, nav = navOf(w2), S2 = w2.info.spawns[0], mx = S2.reduce((a, s) => a + s.x, 0) / S2.length, z0 = S2.reduce((a, s) => a + s.z, 0) / S2.length, dir = z0 < 0 ? 1 : -1, deep = w2.info.small ? 38 : 75;
    let b = [mx, z0 + dir * deep], bs = -1e9, tw = 1;
    const pads = w2.info.pads ?? [];
    for (let z = -28; z <= 28; z += 2) for (let x = -40; x <= 40; x += 2) {
      const X2 = mx + x, Z = z0 + dir * deep + z;
      if (!nav.open(X2, Z) || w2.slope(X2, Z) > 0.1 || w2.water > -900 && w2.height(X2, Z) < w2.water) continue;
      for (const q of [-1, 1]) {
        const r = Math.min(nav.room(X2, Z), nav.open(q * X2, -Z) ? nav.room(q * X2, -Z) : 0, 7);
        if (r < 4) continue;
        let s = r - Math.hypot(x, z * 1.4) * 0.06;
        for (const p of pads) if (hyp2(p[0] - X2, p[1] - Z) < 14) s -= 3;
        if (s > bs) {
          bs = s;
          b = [X2, Z];
          tw = q;
        }
      }
    }
    this.home = [{ x: b[0], z: b[1] }, { x: tw * b[0], z: -b[1] }];
    this.c = this.home.map((h) => ({ x: h.x, z: h.z, by: -1, home: true, t: 0 }));
  }
  m;
  home = [];
  c;
  info() {
    return { homes: this.home.map((h) => [r22(h.x), r22(h.z)]) };
  }
  back(i, why, s = -1) {
    const c = this.c[i], h = this.home[i];
    if (c.by >= 0) {
      const t = this.m.tanks[c.by];
      if (t) t.core = false;
    }
    c.x = h.x;
    c.z = h.z;
    c.by = -1;
    c.home = true;
    this.m.events.push({ e: why, i, s });
  }
  drop(i) {
    const c = this.c[i], t = c.by >= 0 ? this.m.tanks[c.by] : null;
    if (t) {
      t.core = false;
      const nav = navOf(this.m.w), k = nav.snap(nav.idx(t.p.x, t.p.z)), [x, z] = nav.open(t.p.x, t.p.z) ? [t.p.x, t.p.z] : nav.pos(k);
      c.x = x;
      c.z = z;
    }
    c.by = -1;
    c.t = 22;
    this.m.events.push({ e: "cdrop", i, p: [r22(c.x), r22(c.z)] });
  }
  killed(v) {
    for (let i = 0; i < 2; i++) if (this.c[i].by === v.slot) this.drop(i);
  }
  step() {
    const m = this.m;
    if (m.phase !== "live") return;
    for (let i = 0; i < 2; i++) {
      const c = this.c[i];
      if (c.by >= 0) {
        const t = m.tanks[c.by];
        if (!t || !t.alive) {
          this.drop(i);
          continue;
        }
        c.x = t.p.x;
        c.z = t.p.z;
        t.fx[9 /* Cloak */] = 0;
        const h = this.home[t.team];
        m.expose(t);
        if (hyp2(h.x - c.x, h.z - c.z) < 6.5 && t.p.lt <= 0) {
          m.score[t.team]++;
          t.stats.caps++;
          m.give(t, 260, "core");
          m.medal(t, "banner");
          this.back(i, "cscore", t.slot);
          if (m.score[t.team] >= 3) m.finish(t.team);
        }
        continue;
      }
      let own = null, thief = null;
      for (const t of m.tanks) if (t?.alive && t.p.lt <= 0 && hyp2(t.p.x - c.x, t.p.z - c.z) < 4.8) {
        if (t.team === i) own = t;
        else thief ??= t;
      }
      if (own && !c.home) {
        m.give(own, 60, "rescue");
        this.back(i, "cback", own.slot);
      } else if (thief) {
        c.by = thief.slot;
        c.home = false;
        thief.core = true;
        thief.fx[9 /* Cloak */] = 0;
        m.give(thief, 40, "steal");
        m.events.push({ e: "cget", i, s: thief.slot });
      } else if (!c.home) {
        c.t -= DT;
        if (c.t <= 0) this.back(i, "cback");
      }
    }
    if (m.clock >= m.limit) m.finish(m.score[0] === m.score[1] ? -1 : m.score[0] > m.score[1] ? 0 : 1);
  }
  wish(t) {
    const mine = this.c[t.team], foe = this.c[1 - t.team], h = this.home[t.team];
    if (t.core) return { x: h.x, z: h.z, must: true, now: true };
    const role = (t.slot >> 1) % 4;
    if (mine.by >= 0 && role !== 0) return { x: mine.x, z: mine.z, must: hyp2(mine.x - t.p.x, mine.z - t.p.z) > 30, now: true };
    if (!mine.home && mine.by < 0 && hyp2(mine.x - t.p.x, mine.z - t.p.z) < (role === 3 ? 200 : 60)) return { x: mine.x, z: mine.z, must: true };
    if (foe.by >= 0) {
      const a = this.m.rng.next() * 6.28;
      return role === 3 ? { x: h.x + Math.sin(a) * 14, z: h.z + Math.cos(a) * 14, stay: true } : { x: foe.x + Math.sin(a) * 9, z: foe.z + Math.cos(a) * 9, idle: true };
    }
    if (role === 3) {
      const a = this.m.rng.next() * 6.28;
      return { x: h.x + Math.sin(a) * 15, z: h.z + Math.cos(a) * 15, stay: true, idle: true };
    }
    if (role === 2 && this.m.rng.next() < 0.6) return null;
    return { x: foe.x, z: foe.z, must: role === 0, idle: true };
  }
  state() {
    return { k: 1, cores: this.c.map((c) => ({ home: c.home, by: c.by, x: c.x, z: c.z })) };
  }
};
var WAVES = 7;
var Horde = class {
  constructor(m) {
    this.m = m;
  }
  m;
  wave = 0;
  left = 0;
  rest = 5;
  lives = 0;
  at = 0;
  boss = 0;
  begun = false;
  get people() {
    return this.m.tanks.filter((t) => t?.human);
  }
  get robots() {
    return this.m.tanks.filter((t) => t?.robot);
  }
  open() {
    const m = this.m, w2 = ++this.wave, n = this.people.length, allies = m.tanks.filter((t) => t && !t.robot).length;
    this.left = Math.round((3.4 + 1.15 * w2) * (0.62 + 0.11 * allies));
    this.boss = w2 % 3 === 0 ? 1 : w2 === WAVES ? 2 : 0;
    this.at = 0;
    m.score[0] = w2;
    m.events.push({ e: "wave", n: w2, c: this.left + this.boss, b: this.boss });
    void n;
  }
  kind(w2) {
    const L = w2 < 3 ? ["kestrel", "jackal", "kestrel", "warden"] : w2 < 5 ? ["kestrel", "warden", "borzoi", "jackal"] : w2 < 8 ? ["warden", "borzoi", "viper", "specter", "jackal"] : ["rampart", "halberd", "specter", "borzoi", "viper"];
    return this.m.rng.pick(L);
  }
  send(boss) {
    const m = this.m, w2 = this.wave, s = m.add({ pid: "", name: boss ? "GOLIATH" : "Robot " + (1 + m.rng.int(98)), bot: true, skill: clamp(Math.floor((w2 - 1) / 3) + (boss ? 1 : 0) + (m.botSkill > 1 ? m.botSkill - 1 : 0), 0, 3), tank: boss ? "rampart" : this.kind(w2), lo: [0, 0, 0, 0], cos: [0, 0, 0, w2, 0, 0], lvl: w2 }, 1);
    const t = m.tanks[s];
    if (!t) return false;
    t.robot = true;
    t.boss = boss;
    const k = this.people.length;
    const hard = [0.75, 1, 1.18, 1.35][m.botSkill] ?? 1;
    t.hpK = (boss ? 1.35 + w2 * 0.14 + k * 0.28 : 0.27 + w2 * 0.045) * hard;
    t.dmgK = (boss ? 0.7 + w2 * 0.04 : 0.38 + w2 * 0.045) * hard;
    t.dead = 0.05;
    m.events.push({ e: "robot", s, b: boss ? 1 : 0 });
    return true;
  }
  place(t) {
    if (!t.robot) return null;
    const m = this.m, I = m.w.info;
    let b = null, bs = -1e9;
    for (const s of [...I.spawns[1], ...I.ffa]) {
      let d = 400, near = 0;
      for (const o of m.tanks) if (o?.alive && o !== t) {
        const D = hyp2(o.p.x - s.x, o.p.z - s.z);
        if (D < 11) near++;
        if (!o.robot) d = Math.min(d, D);
      }
      if (d < 45) near += 2;
      const v = -Math.abs(d - 85) * 0.5 - near * 400 + m.rng.next() * 60;
      if (v > bs) {
        bs = v;
        b = s;
      }
    }
    return b;
  }
  killed(v) {
    if (v.robot) {
      v.out = true;
      v.dead = 1e9;
      this.gone.push([v.slot, 1.2]);
      return;
    }
    if (v.human) {
      if (this.lives > 0) this.lives--;
      else {
        v.out = true;
        v.dead = 1e9;
      }
    }
  }
  gone = [];
  step() {
    const m = this.m;
    if (m.phase !== "live") return;
    if (!this.begun) {
      this.begun = true;
      this.lives = 3 + this.people.length;
    }
    for (const g of this.gone) if ((g[1] -= DT) <= 0) {
      const t = m.tanks[g[0]];
      if (t?.robot && !t.alive) m.remove(g[0]);
    }
    this.gone = this.gone.filter((g) => g[1] > 0);
    const alive = this.robots.filter((t) => t.alive || !t.out).length;
    if (this.rest > 0) {
      this.rest -= DT;
      if (this.rest <= 0) this.open();
    } else if (this.left > 0 || this.boss > 0) {
      this.at -= DT;
      const most = Math.min(9, 3 + Math.floor(this.wave * 0.6) + Math.floor(this.people.length * 0.5));
      if (this.at <= 0 && alive < most) {
        this.at = this.wave < 3 ? 1.3 : 0.9;
        if (this.boss > 0 && (this.left <= 3 || this.wave === WAVES)) {
          if (this.send(true)) this.boss--;
        } else if (this.left > 0 && this.send(false)) this.left--;
      }
    } else if (!alive && !this.gone.length) {
      m.events.push({ e: "clear", n: this.wave });
      for (const t of m.tanks) if (t && !t.robot) {
        if (t.out) {
          t.out = false;
          t.dead = 0.3;
          this.lives = Math.max(this.lives, 1);
        }
        if (t.alive) t.hp = Math.min(t.d.hp, t.hp + t.d.hp * 0.5);
        if (t.human) m.give(t, 40 + this.wave * 12, "wave");
      }
      if (this.wave >= WAVES) {
        m.finish(0);
        return;
      }
      if (this.wave % 2 === 0) this.lives++;
      this.rest = 7;
    }
    const P = this.people;
    if (P.length && P.every((t) => t.out)) m.finish(1);
    if (m.clock > m.limit) m.finish(1);
    for (const t of this.robots) if (t.boss && t.alive && !t.tech && t.techCd <= 0) {
      const L = [3 /* Swarm */, 1 /* Rail */, 6 /* Emp */, 2 /* Plasma */, 5 /* Hole */, 3 /* Swarm */];
      m.tech.give(t, L[Math.floor(m.time() / 6) % L.length]);
      t.techCd = 4;
    }
  }
  wish(t) {
    const m = this.m;
    if (!t.robot) return null;
    let b = null, bd = 1e9;
    for (const o of m.tanks) if (o?.alive && !o.robot && o.fx[9 /* Cloak */] <= 0) {
      const D = hyp2(o.p.x - t.p.x, o.p.z - t.p.z) * (o.human ? 1 : 1.25) * m.rng.range(0.8, 1.2);
      if (D < bd) {
        bd = D;
        b = o;
      }
    }
    if (!b) return null;
    const a = m.rng.next() * 6.283, r = Math.min(bd * 0.6, m.rng.range(8, 34));
    return { x: b.p.x + Math.sin(a) * r, z: b.p.z + Math.cos(a) * r };
  }
  state() {
    return { k: 2, wave: this.wave, left: Math.min(255, this.left + this.boss + this.robots.filter((t) => t.alive || !t.out).length), lives: Math.min(255, this.lives), rest: Math.max(0, this.rest), boss: this.robots.some((t) => t.boss && t.alive) ? 1 : 0 };
  }
};
var BALL_R = 2.7;
var Football = class {
  constructor(m) {
    this.m = m;
    this.reset();
  }
  m;
  b = { x: 0, y: 6, z: 0, vx: 0, vy: 0, vz: 0 };
  hold = 0;
  last = -1;
  lastT = [-1, -1];
  goalT = 0;
  kick = new Float32Array(16);
  /** team 0 defends the goal at -z */
  get G() {
    return this.m.w.info.goals ?? { z: 60, hw: 11, h: 9, w: 44 };
  }
  reset() {
    const b = this.b;
    b.x = b.z = b.vx = b.vz = 0;
    b.vy = 0;
    b.y = this.m.w.height(0, 0) + 7;
  }
  touch(t) {
    this.last = t.slot;
    this.lastT[t.team] = t.slot;
  }
  /** a push that somebody gave the ball */
  push(by, x, y, z) {
    const b = this.b;
    b.vx += x;
    b.vy += y;
    b.vz += z;
    const v = Math.hypot(b.vx, b.vy, b.vz);
    if (v > 46) {
      const k = 46 / v;
      b.vx *= k;
      b.vy *= k;
      b.vz *= k;
    }
    const t = by >= 0 ? this.m.tanks[by] : null;
    if (t) this.touch(t);
  }
  boom(x, y, z, R, power) {
    const b = this.b, dx = b.x - x, dy = b.y - y + 0.8, dz = b.z - z, d = Math.hypot(dx, dy, dz) || 1;
    if (d > R + BALL_R + 2) return;
    const k = power * (1 - d / (R + BALL_R + 2.5)) / d;
    this.push(-1, dx * k, Math.abs(dy) * k + 1, dz * k);
  }
  shell(s, nx, ny, nz) {
    if (this.hold > 0) return 2;
    const b = this.b, dx = nx - s.x, dy = ny - s.y, dz = nz - s.z, ox = s.x - b.x, oy = s.y - b.y, oz = s.z - b.z, a = dx * dx + dy * dy + dz * dz || 1e-9, h = ox * dx + oy * dy + oz * dz, c = ox * ox + oy * oy + oz * oz - BALL_R * BALL_R, q = h * h - a * c;
    if (q < 0) return 2;
    const f = c <= 0 ? 0 : (-h - Math.sqrt(q)) / a;
    if (f < 0 || f > 1) return 2;
    const l = Math.sqrt(a), k = s.auto ? 2.4 : s.am.kind === "HE" ? 24 : 18, px = s.x + dx * f - b.x, py = s.y + dy * f - b.y, pz = s.z + dz * f - b.z;
    this.push(s.by, (dx / l * 0.7 - px / BALL_R * 0.3) * k, (dy / l * 0.7 - py / BALL_R * 0.3) * k + (s.auto ? 0.5 : 3.5), (dz / l * 0.7 - pz / BALL_R * 0.3) * k);
    this.m.events.push({ e: "kick", s: s.by, p: [r22(b.x + px), r22(b.y + py), r22(b.z + pz)], k: s.auto ? 0.3 : 1 });
    return f;
  }
  /** everything else that moves the ball: beams, balls of plasma, rockets, black holes */
  beam(by, ax2, ay, az, bx, by_, bz, k) {
    const b = this.b, dx = bx - ax2, dy = by_ - ay, dz = bz - az, L = Math.hypot(dx, dy, dz) || 1, t = clamp(((b.x - ax2) * dx + (b.y - ay) * dy + (b.z - az) * dz) / (L * L), 0, 1);
    if (Math.hypot(ax2 + dx * t - b.x, ay + dy * t - b.y, az + dz * t - b.z) > BALL_R + 0.4) return;
    this.push(by, dx / L * k, 4, dz / L * k);
    this.m.events.push({ e: "kick", s: by, p: [r22(b.x), r22(b.y), r22(b.z)], k: 1.4 });
  }
  step() {
    const m = this.m, w2 = m.w, b = this.b, G = this.G;
    for (let i = 0; i < 16; i++) this.kick[i] = Math.max(0, this.kick[i] - DT);
    if (m.phase !== "live") {
      this.reset();
      return;
    }
    if (this.hold > 0) {
      this.hold -= DT;
      if (this.goalT > 0) {
        this.goalT -= DT;
        this.fly(DT);
        if (this.goalT <= 0) {
          this.reset();
          for (const t of m.tanks) if (t) {
            if (t.alive) m.spawn(t);
            else t.dead = Math.min(t.dead, 0.2);
          }
          m.events.push({ e: "kickoff" });
        }
      } else this.reset();
      return;
    }
    for (const h of m.tech.holes) {
      const dx = h.x - b.x, dz = h.z - b.z, D = hyp2(dx, dz);
      if (D < 20 && D > 0.5) {
        b.vx += dx / D * 26 * DT;
        b.vz += dz / D * 26 * DT;
      }
    }
    for (let i = 0; i < 2; i++) this.fly(DT / 2);
    for (const t of m.tanks) {
      if (!t?.alive) continue;
      const c = Math.cos(t.p.yaw), s = Math.sin(t.p.yaw), H = t.d.hull, dx = b.x - t.p.x, dy = b.y - t.p.y - H.height * 0.5, dz = b.z - t.p.z, lx = dx * c - dz * s, lz = dx * s + dz * c, qx = clamp(lx, -H.half[0], H.half[0]), qy = clamp(dy, -H.height * 0.5, H.height * 0.5), qz = clamp(lz, -H.half[2], H.half[2]);
      let ex = lx - qx, ey = dy - qy, ez = lz - qz, d = Math.hypot(ex, ey, ez);
      if (d > BALL_R) continue;
      if (d < 1e-3) {
        ex = 0;
        ey = 1;
        ez = 0;
        d = 1;
      }
      ex /= d;
      ey /= d;
      ez /= d;
      ey = Math.max(-0.2, ey);
      const wx = ex * c + ez * s, wz = -ex * s + ez * c, dep = BALL_R - d;
      b.x += wx * dep;
      b.z += wz * dep;
      b.y += Math.max(0, ey) * dep;
      const rel = (t.p.vx - b.vx) * wx + (t.p.vy - b.vy) * ey + (t.p.vz - b.vz) * wz;
      if (rel > 0) {
        const j = rel * 1.55;
        this.push(t.slot, wx * j, ey * j + Math.min(3.5, rel * 0.22), wz * j);
        const k = Math.min(0.12, 3 / t.d.mass);
        t.p.vx -= wx * rel * k;
        t.p.vz -= wz * rel * k;
        if (rel > 4 && this.kick[t.slot] <= 0) {
          this.kick[t.slot] = 0.4;
          m.events.push({ e: "kick", s: t.slot, p: [r22(b.x - wx * BALL_R), r22(b.y), r22(b.z - wz * BALL_R)], k: Math.min(1.2, rel / 16) });
        }
      }
    }
    if (Math.abs(b.z) > G.z + BALL_R * 0.4 && Math.abs(b.x) < G.hw + 1) {
      const side = b.z > 0 ? 0 : 1;
      m.score[side]++;
      const own = this.last >= 0 && m.tanks[this.last]?.team !== side, s = own ? this.lastT[side] : this.last, t = s >= 0 ? m.tanks[s] : null;
      if (t && t.team === side) {
        t.stats.caps++;
        m.give(t, 200, "goal");
        m.medal(t, "banner");
      }
      m.events.push({ e: "goal", t: side, s: own ? this.last : s, o: own ? 1 : 0 });
      this.last = -1;
      this.lastT = [-1, -1];
      if (m.score[side] >= 5) {
        m.finish(side);
        return;
      }
      this.goalT = 3.2;
      this.hold = 6.2;
    }
    if (m.clock >= m.limit) {
      if (m.score[0] !== m.score[1] || m.clock > m.limit + 90) m.finish(m.score[0] === m.score[1] ? -1 : m.score[0] > m.score[1] ? 0 : 1);
    }
  }
  n = [0, 1, 0];
  fly(dt) {
    const b = this.b, w2 = this.m.w, G = this.G;
    b.vy -= GRAV * 1.15 * w2.g * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.z += b.vz * dt;
    const g = w2.support(b.x, b.z, b.y) + BALL_R;
    if (b.y < g) {
      b.y = g;
      if (b.vy < -2) b.vy *= -0.62;
      else b.vy = 0;
      const k = Math.exp(-dt * 0.4), n = w2.normal(b.x, b.z, this.n);
      b.vx = b.vx * k + n[0] * 16 * dt;
      b.vz = b.vz * k + n[2] * 16 * dt;
    }
    const air = Math.exp(-dt * 0.06);
    b.vx *= air;
    b.vz *= air;
    const top = g + 26;
    if (b.y > top) {
      b.y = top;
      b.vy = Math.min(0, b.vy) * 0.6;
    }
    w2.near(b.x, b.z, BALL_R + 1, (q) => {
      if (Math.abs(b.y - q.y) > q.hy + BALL_R) return;
      const dx = b.x - q.x, dz = b.z - q.z, lx = dx * q.c - dz * q.s, lz = dx * q.s + dz * q.c, ly = b.y - q.y, cx = clamp(lx, -q.hx, q.hx), cy = clamp(ly, -q.hy, q.hy), cz = clamp(lz, -q.hz, q.hz);
      let ex = lx - cx, ey = ly - cy, ez = lz - cz, d = Math.hypot(ex, ey, ez);
      if (d >= BALL_R) return;
      if (d < 1e-3) {
        const px = q.hx - Math.abs(lx), pz = q.hz - Math.abs(lz);
        if (px < pz) {
          ex = Math.sign(lx) || 1;
          ez = 0;
        } else {
          ex = 0;
          ez = Math.sign(lz) || 1;
        }
        ey = 0;
        d = -Math.min(px, pz);
      } else {
        ex /= d;
        ey /= d;
        ez /= d;
      }
      const nx = ex * q.c + ez * q.s, nz = -ex * q.s + ez * q.c, dep = BALL_R - d;
      b.x += nx * dep;
      b.y += ey * dep;
      b.z += nz * dep;
      const v = b.vx * nx + b.vy * ey + b.vz * nz;
      if (v < 0) {
        b.vx -= nx * v * 1.74;
        b.vy -= ey * v * 1.6;
        b.vz -= nz * v * 1.74;
      }
    });
    if (Math.abs(b.z) > G.z - BALL_R && !(Math.abs(b.x) < G.hw - BALL_R * 0.7 && b.y < G.h)) {
      const s = Math.sign(b.z);
      b.z = s * (G.z - BALL_R);
      if (b.vz * s > 0) b.vz *= -0.78;
    }
    if (Math.abs(b.z) > G.z + 6) {
      b.z = Math.sign(b.z) * (G.z + 6);
      b.vz *= -0.3;
    }
    const X2 = Math.min(w2.half - 1, G.w ?? 999) - BALL_R;
    if (Math.abs(b.x) > X2) {
      b.x = Math.sign(b.x) * X2;
      b.vx *= -0.78;
    }
  }
  /** the nearest one gets behind the ball and drives through it, one stays in front of the own goal, the others wait behind the play */
  wish(t) {
    const b = this.b, G = this.G, s = t.team ? -1 : 1, D = hyp2(b.x - t.p.x, b.z - t.p.z), lead = Math.min(1, D / 26), bx = clamp(b.x + b.vx * lead, -this.wide, this.wide), bz = clamp(b.z + b.vz * lead, 3 - G.z, G.z - 3), near = (o) => hyp2(o.p.x - bx, o.p.z - bz) + ((o.p.z - bz) * s > 4 ? 14 : 0);
    let rank = 0, back = true;
    const me = near(t);
    for (const o of this.m.tanks) if (o?.alive && o !== t && o.team === t.team) {
      const v = near(o);
      if (v < me || v === me && o.slot < t.slot) rank++;
      if (o.brain && o.p.z * s < t.p.z * s) back = false;
    }
    if (this.hold > 0) return { x: bx + (t.slot % 5 - 2) * 9, z: -s * 24, must: true };
    if (rank > 0 && back) return { x: clamp(bx * 0.5, -G.hw * 0.8, G.hw * 0.8), z: -s * (G.z - 8), stay: true, must: true, idle: true };
    if (rank > 1) return { x: clamp(bx * 0.55 + (t.slot % 3 - 1) * 17, -this.wide, this.wide), z: clamp(bz - s * 24, 8 - G.z, G.z - 8), must: true, idle: true };
    const A2 = Math.atan2(clamp(bx * 0.3, -G.hw * 0.5, G.hw * 0.5) - bx, s * (G.z + 3) - bz), nav = navOf(this.m.w);
    let ux = Math.sin(A2), uz = Math.cos(A2);
    for (const a of [0, 0.3, -0.3, 0.6, -0.6, 0.9, -0.9, 1.2, -1.2, 1.5, -1.5]) {
      const x = Math.sin(A2 + a), z = Math.cos(A2 + a);
      if (nav.room(bx - x * 8.5, bz - z * 8.5) > 1.9) {
        ux = x;
        uz = z;
        break;
      }
    }
    const dx = t.p.x - bx, dz = t.p.z - bz, along = dx * ux + dz * uz, side = dx * uz - dz * ux;
    if (along < -1 && Math.abs(side) < 3.4 - along * 0.22) return { x: bx + ux * 8, z: bz + uz * 8, must: true };
    const q = along > -5 ? (side < 0 ? -1 : 1) * 8.5 : 0;
    return { x: bx - ux * 10.5 + uz * q, z: bz - uz * 10.5 - ux * q, must: true };
  }
  get wide() {
    return Math.min(this.m.w.half - 4, this.G.w ?? 44);
  }
  /** a shot that helps: it pushes the ball toward the enemy goal, or at least out of the own half */
  mark(t) {
    const b = this.b, G = this.G, s = t.team ? -1 : 1, g = t.f.go;
    if (this.hold > 0) return null;
    const D = Math.hypot(b.x - g[0], b.z - g[2]);
    if (D < 6 || D > 125) return null;
    const T2 = D / t.d.ammo[t.ammo].vel, x = b.x + b.vx * T2, y = b.y + b.vy * T2 * 0.5, z = b.z + b.vz * T2, ux = (x - g[0]) / D, uz = (z - g[2]) / D, l = hyp2(x, s * (G.z + 2) - z) || 1, wx = -x / l, wz = (s * (G.z + 2) - z) / l, k = ux * wx + uz * wz;
    if (k < 0.45 && !(uz * s > 0.5 && z * s < 5)) return null;
    const px = uz, pz = -ux, side = clamp((wx * px + wz * pz) * 1.6, -1, 1);
    return [x - px * side * BALL_R * 0.55, y - BALL_R * 0.3, z - pz * side * BALL_R * 0.55];
  }
  state() {
    const b = this.b;
    return { k: 3, x: b.x, y: b.y, z: b.z, vx: b.vx, vy: b.vy, vz: b.vz, hold: Math.max(0, this.hold) };
  }
};

// src/shared/sim.ts
var md = (name, desc, teams, time, goal, lives = 0, seats = 16, fill = 16, on = "all") => ({ name, desc, teams, time, goal, lives, seats, fill, on });
var MODES = {
  conquest: md("Conquest", "Hold the three zones. Every zone you own drains the enemy.", true, 480, 500),
  horde: md("Robot Waves", "All of you together against seven waves of robot tanks. Every third wave brings a giant.", true, 1500, 7, 0, 6, 4, "small"),
  core: md("Core Rush", "Steal the glowing core out of the enemy base and bring it home. Three cores win.", true, 480, 3, 0, 16, 12),
  arms: md("Arms Race", "Everyone alone. Every kill gives you the next sci-fi weapon. Go through all eight to win.", false, 480, 8, 0, 12, 10, "small"),
  ball: md("Tank Football", "Push, shoot or blast the giant ball into the enemy goal. Five goals win.", true, 300, 5, 0, 8, 6, "ball"),
  tdm: md("Team Battle", "Eight against eight. First team to 32 kills.", true, 420, 32),
  ffa: md("Free-for-all", "Sixteen tanks, no friends. First to 12 kills.", false, 420, 12),
  last: md("Last Tank", "One life each. The artillery ring closes in until one tank is left.", false, 420, 0, 1),
  range: md("Proving Ground", "Learn the controls and test any tank.", true, 36e3, 0)
};
var MAX = 16;
var HIST = 20;
var newCmd = () => ({ thr: 0, str: 0, brake: false, ay: 0, ap: 0, aim: [0, 0, 100], fire: false, ammo: 0, smoke: false, repair: false, special: false, support: false, tech: false, seq: 0, view: 0 });
var newStats = () => ({ kills: 0, deaths: 0, assists: 0, dmg: 0, block: 0, spot: 0, caps: 0, score: 0, shots: 0, hits: 0, pens: 0, streak: 0, best: 0, medals: {}, long: 0, robots: 0 });
var SCREEN = [[15, 6.5, 14, 5.5, 11], [11, 4.8, 10, 4.8, 8.5]];
var wreckLife = (mode, small) => mode === "last" ? small ? 28 : 60 : small ? 13 : 22;
var r23 = (x) => Math.round(x * 100) / 100;
var r3 = (x) => Math.round(x * 1e3) / 1e3;
var FIX = { engine: 10, trans: 9, fuel: 14, ammo: 14, driver: 11, gunner: 11, commander: 11, breech: 8, ring: 8, optics: 10, trackL: 7, trackR: 7 };
var Match = class _Match {
  constructor(w2, mode, seed, sci = true) {
    this.w = w2;
    this.mode = mode;
    this.sci = sci;
    this.rng = new Rng(seed);
    this.zones = (mode === "conquest" ? w2.info.zones : []).map(() => ({ own: -1, prog: 0, cap: -1, n0: 0, n1: 0 }));
    w2.reset();
    if (mode === "conquest") this.score = [MODES.conquest.goal, MODES.conquest.goal];
    if (mode === "last") {
      this.ring.r = w2.half * 1.3;
      this.ring.r1 = this.ring.r;
      const q = this.rng;
      this.ring.x = q.range(-0.22, 0.22) * w2.half;
      this.ring.z = q.range(-0.22, 0.22) * w2.half;
    }
    this.practice = mode === "range";
    if (this.practice) this.phase = "live";
    this.tech = new Tech(this, sci && mode !== "arms" && mode !== "range");
    this.game = mode === "horde" ? new Horde(this) : mode === "core" ? new CoreRush(this) : mode === "arms" ? new ArmsRace(this) : mode === "ball" ? new Football(this) : null;
  }
  w;
  mode;
  sci;
  tick = 0;
  phase = "wait";
  clock = 0;
  tanks = new Array(MAX).fill(null);
  shells = [];
  zones;
  score = [0, 0];
  events = [];
  smokes = [];
  wrecks = [];
  strikes = [];
  rng;
  winner = -1;
  ring = { x: 0, z: 0, r: 9999, r1: 9999, t: 0 };
  botSkill = 1;
  props = [];
  first = false;
  sid = 1;
  out = { land: 0, crushed: [], bump: 0, rammed: -1, ram: 0 };
  obbs = [];
  bleed = [0, 0];
  zT = 0;
  warm = 5;
  practice = false;
  /** route searches left in this tick */
  plans = 1;
  tech;
  game = null;
  get teams() {
    return MODES[this.mode].teams;
  }
  /** seconds until the battle is over */
  get limit() {
    return MODES[this.mode].time;
  }
  time() {
    return this.tick * DT;
  }
  add(i, teamPref = -1) {
    let slot = this.tanks.indexOf(null);
    if (slot < 0) return -1;
    let team = slot + 2;
    if (this.teams) {
      let a = 0, b = 0;
      for (const t2 of this.tanks) if (t2) t2.team ? b++ : a++;
      team = teamPref >= 0 ? teamPref : a <= b ? 0 : 1;
    }
    const lo2 = cleanLoadout(i.lo), id = TANK_IDS.includes(i.tank) ? i.tank : "warden", d = derive(id, lo2);
    const t = { slot, pid: i.pid, name: i.name, brain: null, human: !i.bot, team, tank: id, next: id, lo: lo2, nlo: lo2, nextSpawn: -1, cos: i.cos, lvl: i.lvl, d, p: newPhys(), f: newFrame(), hist: new Float64Array(HIST * 8), cmd: newCmd(), ack: 0, lag: 0, hp: 0, alive: false, dead: 0.05, out: false, era: 0, mhp: new Float32Array(0), mfix: new Float32Array(0), reload: 0, reloadMax: 1, mag: 1, rof: 0, ammo: 0, want: 0, bloom: 0, fire: 0, fireBy: -1, smoke: 0, smokeCd: 0, repairCd: 0, specCd: 0, spec: 0, aps: 0, apsT: 0, shield: 0, loud: 0, hurt: 99, ghost: false, siege: false, shots: 0, tr0: 0, sup: 0, supReady: false, log: [], lastKills: [], revengeOn: -1, stats: newStats(), seen: 0, land: 0, born: 0, capT: 0, dmgLife: 0, blkLife: 0, tech: 0, techN: 0, techCd: 0, fx: new Float32Array(KN), stun: 0, arm: 0, core: false, robot: false, boss: false, hpK: 1, dmgK: this.mode === "ball" ? 0.55 : 1 };
    this.tanks[slot] = t;
    if (i.bot) t.brain = new BotBrain(this, t, i.skill);
    if (this.mode === "last" && this.phase === "live" && this.clock > 20) {
      t.out = true;
      t.dead = 1e9;
    }
    this.events.push({ e: "join", s: slot });
    return slot;
  }
  remove(slot) {
    const t = this.tanks[slot];
    if (!t) return;
    if (t.alive) this.events.push({ e: "gone", s: slot });
    this.tanks[slot] = null;
    this.shells.forEach((s) => {
      if (s.by === slot) s.live = false;
    });
    this.events.push({ e: "leave", s: slot });
  }
  // ---- spawning --------------------------------------------------------------
  spawnPoint(t) {
    const G = this.game?.place?.(t);
    if (G) return G;
    const H = t.home;
    if (H) {
      for (const o of [0, 9, -9, 18, -18]) {
        const x = H.x + Math.cos(H.yaw) * o, z = H.z - Math.sin(H.yaw) * o;
        if (!this.wrecks.some((k) => hyp2(k.x - x, k.z - z) < 7) && !this.tanks.some((k) => k && k !== t && k.alive && hyp2(k.p.x - x, k.p.z - z) < 8) && !(o && this.blocked(x, z, 4))) return { x, z, yaw: H.yaw };
      }
      return H;
    }
    const I = this.w.info;
    let list = this.teams ? I.spawns[t.team] : I.ffa;
    if (this.mode === "conquest" && t.nextSpawn >= 0 && t.nextSpawn < this.zones.length) {
      const z = this.zones[t.nextSpawn], q = I.zones[t.nextSpawn];
      if (z.own === t.team && z.cap !== 1 - t.team) {
        const back = I.spawns[t.team][0], a = Math.atan2(back.x - q.x, back.z - q.z);
        list = [0, 0.5, -0.5, 1, -1].map((o) => ({ x: q.x + Math.sin(a + o) * (q.r + 14), z: q.z + Math.cos(a + o) * (q.r + 14), yaw: a + o + Math.PI })).filter((p) => this.w.slope(p.x, p.z) < 0.35 && !this.blocked(p.x, p.z, 4.5));
        if (!list.length) list = I.spawns[t.team];
      }
    }
    let best = list[0], bs = -1e9;
    for (const s of list) {
      let d = 400, near = 0;
      for (const o of this.tanks) {
        if (!o || !o.alive || o === t) continue;
        const k = hyp2(o.p.x - s.x, o.p.z - s.z);
        if (k < 9) near += 1;
        if (o.team !== t.team) d = Math.min(d, k);
      }
      for (const k of this.wrecks) if (hyp2(k.x - s.x, k.z - s.z) < 8) near += 0.6;
      if (this.mode === "last" && hyp2(s.x - this.ring.x, s.z - this.ring.z) > this.ring.r * 0.9) near += 2;
      const v = Math.min(d, this.teams ? 160 : 400) - near * 500 + this.rng.next() * (this.teams ? 60 : 40);
      if (v > bs) {
        bs = v;
        best = s;
      }
    }
    return best;
  }
  blocked(x, z, r) {
    let b = false;
    this.w.near(x, z, r, (q) => {
      const dx = x - q.x, dz = z - q.z, lx = Math.abs(dx * q.c - dz * q.s) - q.hx, lz = Math.abs(dx * q.s + dz * q.c) - q.hz;
      if (Math.max(lx, lz) < r && q.kill === 0) b = true;
    });
    return b;
  }
  spawn(t) {
    t.tank = t.next;
    t.lo = t.nlo;
    t.d = derive(t.tank, t.lo);
    if (t.hpK !== 1) t.d = { ...t.d, hp: Math.round(t.d.hp * t.hpK) };
    this.tech.wipe(t);
    const s = this.spawnPoint(t), d = t.d, p = t.p;
    Object.assign(p, newPhys());
    p.x = s.x;
    p.z = s.z;
    p.yaw = s.yaw;
    p.y = this.w.support(s.x, s.z, this.w.height(s.x, s.z) + 3);
    const m = armorMesh(t.tank);
    t.mhp = Float32Array.from(m.mods.map((q) => q.hp));
    t.mfix = new Float32Array(m.mods.length);
    t.hp = d.hp;
    t.alive = true;
    t.dead = 0;
    t.era = d.era;
    t.reload = 0;
    t.reloadMax = 1;
    t.mag = d.mag;
    t.rof = 0;
    t.ammo = t.want = 0;
    t.bloom = 4;
    t.fire = 0;
    t.smoke = d.smoke;
    t.smokeCd = 0;
    t.repairCd = 0;
    t.specCd = 0;
    t.spec = 0;
    t.siege = false;
    t.ghost = false;
    t.aps = d.aps;
    t.apsT = 0;
    t.shield = this.practice || t.robot ? 0 : 3.5;
    t.loud = 0;
    t.hurt = 99;
    t.log.length = 0;
    t.dmgLife = t.blkLife = 0;
    t.born = this.time();
    t.cmd.aim = [s.x + Math.sin(s.yaw) * 80, p.y + 2, s.z + Math.cos(s.yaw) * 80];
    t.cmd.fire = false;
    for (let i = 0; i < HIST; i++) this.record(t, i);
    frameOf(p, d, t.f);
    t.brain?.reset();
    this.events.push({ e: "spawn", s: t.slot, k: t.tank, lo: t.lo, x: r23(p.x), z: r23(p.z) });
  }
  record(t, i) {
    const h = t.hist, p = t.p, o = i * 8;
    h[o] = p.x;
    h[o + 1] = p.y;
    h[o + 2] = p.z;
    h[o + 3] = p.yaw;
    h[o + 4] = p.pitch;
    h[o + 5] = p.roll;
    h[o + 6] = p.tur;
    h[o + 7] = p.gun;
  }
  rw = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, tur: 0, gun: 0 };
  rf = newFrame();
  /** pose of a tank as the shooter saw it, lag ticks ago (fractional) */
  rewound(t, lag) {
    if (lag <= 0.01) return t.f;
    lag = Math.min(lag, HIST - 3);
    const a = Math.floor(lag), k = lag - a, i = ((this.tick - a) % HIST + HIST) % HIST * 8, j = ((this.tick - a - 1) % HIST + HIST) % HIST * 8, h = t.hist, r = this.rw;
    r.x = lerp(h[i], h[j], k);
    r.y = lerp(h[i + 1], h[j + 1], k);
    r.z = lerp(h[i + 2], h[j + 2], k);
    const A2 = (o) => h[i + o] + wrap(h[j + o] - h[i + o]) * k;
    r.yaw = A2(3);
    r.pitch = A2(4);
    r.roll = A2(5);
    r.tur = A2(6);
    r.gun = A2(7);
    return frameOf(r, t.d, this.rf);
  }
  // ---- component state ---------------------------------------------------------
  modState(t, kind) {
    let w2 = 0;
    const m = armorMesh(t.tank).mods;
    for (let i = 0; i < m.length; i++) if (m[i].kind === kind) {
      const s = t.mhp[i] <= 0 ? 2 : t.mhp[i] < m[i].hp * 0.55 ? 1 : 0;
      if (s > w2) w2 = s;
    }
    return w2;
  }
  modMask(t) {
    let b = 0;
    for (let k = 0; k < 12; k++) b |= this.modState(t, k) << k * 2;
    return b;
  }
  static mobOf(mask, spec, id, siege, o, fx = 0) {
    const s = (k) => mask >> k * 2 & 3;
    const e = s(0), g = s(1), dr = s(4), sp = TANKS[id].special;
    o.engine = e === 2 ? 0 : (e === 1 ? 0.7 : 1) * (g === 2 ? 0.4 : g === 1 ? 0.8 : 1) * (dr === 2 ? 0.6 : 1);
    o.tracks = s(10) === 2 || s(11) === 2 ? 0 : 1;
    const r = s(8);
    o.turret = (r === 2 ? 0.25 : r === 1 ? 0.65 : 1) * (s(5) === 2 ? 0.65 : 1);
    o.boost = spec > 0 ? sp === "sprint" ? 1.42 : sp === "bulwark" ? 0.72 : 1 : 1;
    o.siege = siege;
    if (fx) {
      if (fx & 8 /* Over */) {
        o.boost = Math.max(o.boost, 1) * 1.45;
        o.turret *= 1.4;
      }
      if (fx & 256 /* Core */) o.boost *= 0.86;
      if (fx & 64 /* Stun */) {
        o.engine *= 0.16;
        o.turret *= 0.22;
        o.boost = Math.min(o.boost, 1);
      }
    }
    return o;
  }
  mob = { engine: 1, tracks: 1, turret: 1, boost: 1, siege: false };
  reloadTime(t) {
    const mk = this.modMask(t), sp = t.d.special;
    let r = t.d.reload;
    if ((mk >> 14 & 3) === 1) r *= 1.25;
    if ((mk >> 6 & 3) === 2) r *= 1.5;
    if (t.spec > 0 && sp === "surge") r *= 0.6;
    if (t.siege) r *= 0.72;
    return r;
  }
  dispersion(t) {
    const mk = this.modMask(t);
    let k = 1;
    if ((mk >> 10 & 3) === 2) k *= 1.5;
    if ((mk >> 18 & 3) === 2) k *= 1.2;
    if (t.spec > 0 && t.d.special === "overwatch") k *= 0.5;
    if (t.siege) k *= 0.6;
    return (t.d.disp + t.bloom) * k;
  }
  damageMod(t, i, amt, by, out) {
    if (t.spec > 0 && t.d.special === "bulwark") return;
    const m = armorMesh(t.tank).mods[i];
    if (t.mhp[i] <= 0) return;
    t.mhp[i] -= amt;
    if (t.mhp[i] > 0) return;
    t.mhp[i] = 0;
    t.mfix[i] = FIX[KINDS[m.kind]] / t.d.repairRate;
    out.push(m.kind);
    if (m.kind === 2 && this.rng.next() < 0.5 || m.kind === 0 && this.rng.next() < 0.22) {
      if (t.fire <= 0) this.events.push({ e: "burn", s: t.slot });
      t.fire = 9;
      t.fireBy = by;
    }
  }
  // ---- damage and kills ----------------------------------------------------------
  hurt(t, dmg, by, how, flags = 0, dist = 0) {
    if (!t.alive || t.shield > 0 || this.phase === "over") return 0;
    const a = by >= 0 ? this.tanks[by] : null;
    if (a && a !== t) dmg *= a.dmgK;
    if (t.spec > 0 && t.d.special === "bulwark") dmg *= 0.65;
    dmg = Math.min(Math.ceil(t.hp), Math.max(1, Math.round(dmg)));
    t.hp -= dmg;
    t.hurt = 0;
    if (a && a !== t && a.team !== t.team) {
      a.stats.dmg += dmg;
      a.dmgLife += dmg;
      this.give(a, dmg / 22, "");
      const l = t.log.find((q) => q.by === by);
      if (l) {
        l.dmg += dmg;
        l.t = this.time();
      } else t.log.push({ by, dmg, t: this.time() });
      for (const o of this.tanks) if (o && o !== a && o.alive && o.team === a.team && this.teams && o.seen >> t.slot & 1 && !this.direct(a, t)) {
        o.stats.spot += dmg;
        this.give(o, dmg / 60, "");
        break;
      }
    }
    if (t.hp <= 0) this.kill(t, by, how, flags, dist);
    return dmg;
  }
  direct(a, t) {
    return (a.seen >> t.slot & 1) === 1 && hyp2(a.p.x - t.p.x, a.p.z - t.p.z) < a.d.view * t.d.sig;
  }
  give(t, pts, why) {
    if (t.robot) return;
    t.stats.score += pts;
    t.sup += pts;
    if (!t.supReady && t.sup >= 340 && this.mode !== "last" && !this.practice) {
      t.supReady = true;
      this.events.push({ e: "sup", s: t.slot });
    }
    if (why) this.events.push({ e: "pts", s: t.slot, p: Math.round(pts), w: why });
  }
  medal(t, id) {
    t.stats.medals[id] = (t.stats.medals[id] || 0) + 1;
    this.give(t, 25, "");
    this.events.push({ e: "medal", s: t.slot, m: id });
  }
  kill(t, by, how, flags, dist) {
    const now = this.time();
    t.alive = false;
    t.hp = 0;
    t.stats.deaths++;
    t.stats.streak = 0;
    t.fire = 0;
    t.siege = false;
    t.spec = 0;
    t.sup = t.supReady ? t.sup : t.sup * 0.4;
    const M2 = MODES[this.mode];
    if (M2.lives) {
      t.out = true;
      t.dead = 1e9;
    } else {
      const sm = !!this.w.info.small;
      t.dead = this.mode === "ball" ? 3 : t.human ? sm ? 4.5 : 6 : (sm ? 5 : 7) + this.rng.next() * 2;
    }
    const a = by >= 0 ? this.tanks[by] : null;
    const foe = !!a && a !== t && a.team !== t.team;
    let as = -1, ad = 0;
    for (const l of t.log) if (l.by !== by && now - l.t < 25 && l.dmg > ad) {
      ad = l.dmg;
      as = l.by;
    }
    const blow = flags & 1 ? 1 : 0;
    this.wrecks.push({ slot: t.slot, tank: t.tank, x: t.p.x, y: t.p.y, z: t.p.z, yaw: t.p.yaw, pitch: t.p.pitch, roll: t.p.roll, tur: t.p.tur, gun: t.p.gun, t: wreckLife(this.mode, !!this.w.info.small), blow, cos: t.cos, lo: t.lo });
    if (this.wrecks.length > 14) this.wrecks.shift();
    this.events.push({ e: "kill", k: foe ? by : -1, v: t.slot, a: as, w: how, f: flags, d: Math.round(dist), p: [r23(t.p.x), r23(t.p.y), r23(t.p.z), r3(t.p.yaw), r3(t.p.pitch), r3(t.p.roll), r3(t.p.tur), r3(t.p.gun)] });
    if (foe && a) {
      const s = a.stats;
      s.kills++;
      s.streak++;
      s.best = Math.max(s.best, s.streak);
      if (t.robot) s.robots++;
      this.give(a, t.boss ? 260 : t.robot ? 40 : 100, "kill");
      if (!t.robot) {
        a.lastKills = a.lastKills.filter((q) => now - q < 14);
        a.lastKills.push(now);
        const n = a.lastKills.length;
        if (!this.first) {
          this.first = true;
          this.medal(a, "first");
        }
        if (n === 2) this.medal(a, "double");
        if (n === 3) this.medal(a, "triple");
        if (n >= 4) this.medal(a, "rampage");
        if (s.streak === 5) this.medal(a, "ace");
        if (dist > 330 && how < 4) {
          this.medal(a, "sniper");
        }
        s.long = Math.max(s.long, dist);
        if (blow) this.medal(a, "rack");
        if (a.revengeOn === t.slot) {
          this.medal(a, "revenge");
          a.revengeOn = -1;
        }
        t.revengeOn = by;
        if (a.hp < a.d.hp * 0.12 && a.alive) this.medal(a, "edge");
        if (how === 5) this.medal(a, "ram");
      }
      if (this.mode === "conquest") for (let i = 0; i < this.zones.length; i++) {
        const z = this.w.info.zones[i];
        if (hyp2(t.p.x - z.x, t.p.z - z.z) < z.r + 8 && this.zones[i].own === a.team) {
          this.give(a, 30, "defend");
          break;
        }
      }
      if (this.mode === "tdm" && this.phase === "live") this.score[a.team]++;
      if (this.mode === "conquest") this.score[t.team] = Math.max(0, this.score[t.team] - 4);
      const o = as >= 0 ? this.tanks[as] : null;
      if (o && o.team !== t.team) {
        o.stats.assists++;
        this.give(o, t.robot ? 20 : 50, "assist");
      }
    } else if (this.mode === "conquest") this.score[t.team] = Math.max(0, this.score[t.team] - 4);
    if (foe && a) {
      if (how === 10 + 7 /* Jump */) this.medal(a, "stomp");
      if (t.boss) this.medal(a, "giant");
      if (t.robot && a.stats.kills % 10 === 0) this.medal(a, "robots");
    }
    this.game?.killed?.(t, foe ? a : null, how);
    t.core = false;
    this.tech.wipe(t);
  }
  // ---- gunnery -------------------------------------------------------------------
  aimAngles(t, aim, o) {
    const f = t.f, vel = t.d.ammo[t.ammo].vel;
    const dx = aim[0] - f.go[0], dy = aim[1] - f.go[1], dz = aim[2] - f.go[2], h = hyp2(dx, dz);
    o.ay = Math.atan2(dx, dz);
    o.ap = h > 1.5 ? solveElev(h, dy, vel) : 0;
  }
  mz = [0, 0, 0];
  md = [0, 0, 0];
  /** unit direction after dispersion; seeded so the shooter's client can draw the same tracer */
  static scatter(dir, mrad, seed) {
    const g = new Rng(seed * 2654435761 >>> 0);
    const r = Math.min(1.35, Math.sqrt(-2 * Math.log(Math.max(1e-6, g.next()))) * 0.5) * mrad * 1e-3, a = g.next() * 6.2831853;
    const h = hyp2(dir[0], dir[2]) || 1e-6, rx = dir[2] / h, rz = -dir[0] / h;
    const ux = -dir[1] * dir[0] / h, uy = h, uz = -dir[1] * dir[2] / h;
    const c = Math.cos(a) * r, s = Math.sin(a) * r;
    const x = dir[0] + rx * c + ux * s, y = dir[1] + uy * s, z = dir[2] + rz * c + uz * s, l = 1 / Math.sqrt(x * x + y * y + z * z);
    return [x * l, y * l, z * l];
  }
  fireGun(t) {
    const d = t.d, am2 = d.ammo[t.ammo];
    if (t.reload > 0 || t.rof > 0 || (this.modMask(t) >> 14 & 3) === 2) return;
    muzzle(t.f, d, this.mz, this.md);
    const seed = t.slot * 7919 + t.shots * 31 + 17;
    const dir = _Match.scatter(this.md, this.dispersion(t), seed);
    t.shots++;
    t.stats.shots++;
    t.shield = 0;
    t.loud = 3;
    t.ghost = false;
    t.fx[9 /* Cloak */] = 0;
    if (d.special === "ghost" && t.spec > 0) t.spec = 0;
    if (d.mag > 1) {
      t.mag--;
      t.rof = d.rof;
      if (t.mag <= 0) {
        t.reloadMax = t.reload = this.reloadTime(t);
        t.mag = d.mag;
      }
    } else t.reloadMax = t.reload = this.reloadTime(t);
    t.bloom = Math.min(t.bloom + d.bFire, 16);
    const m = this.mz, vel = am2.vel;
    const s = this.shoot(t, am2, d.mag > 1 ? 40 : 120, m, [dir[0] * vel, dir[1] * vel, dir[2] * vel], t.lag);
    this.events.push({ e: "shot", s: t.slot, i: s.id, a: t.ammo, n: t.shots - 1, o: [r23(m[0]), r23(m[1]), r23(m[2])], v: [r23(s.vx), r23(s.vy), r23(s.vz)] });
    if (d.mag === 1) {
      const k = 26 / d.mass;
      t.p.vx -= dir[0] * k;
      t.p.vz -= dir[2] * k;
    }
    const g = t.f.go;
    if (this.w.segment(g[0], g[1], g[2], m[0], m[1], m[2])) {
      const h = this.w.hit;
      s.x = g[0];
      s.y = g[1];
      s.z = g[2];
      s.vx = this.md[0] * vel;
      s.vy = this.md[1] * vel;
      s.vz = this.md[2] * vel;
    }
  }
  shoot(t, am2, cal, o, v, lag) {
    const s = { id: this.sid = this.sid % 6e4 + 1, by: t.slot, team: t.team, am: am2, cal, x: o[0], y: o[1], z: o[2], vx: v[0], vy: v[1], vz: v[2], t: 0, dist: 0, lag, ox: o[0], oz: o[2], guide: 0, live: true, auto: cal < 60 };
    this.shells.push(s);
    return s;
  }
  launch(t) {
    const o = t.d.hull.missile || [0, 2.4, 0], T2 = t.d.hull.turret;
    const q = mv(t.f.t, o[0] - T2[0], o[1] - T2[1], o[2] - T2[2], [0, 0, 0]);
    const p = [t.f.to[0] + q[0], t.f.to[1] + q[1], t.f.to[2] + q[2]];
    const v = ATGM.vel * 0.55;
    const s = this.shoot(t, ATGM, 150, p, [t.f.t[2] * v, t.f.t[5] * v + 26, t.f.t[8] * v], t.lag);
    s.guide = 1;
    t.loud = 3;
    t.stats.shots++;
    this.events.push({ e: "shot", s: t.slot, i: s.id, a: 9, n: 0, o: p.map(r23), v: [r23(s.vx), r23(s.vy), r23(s.vz)] });
  }
  D = [0, 0, 0];
  O = [0, 0, 0];
  stepShell(s) {
    const by = this.tanks[s.by];
    if (s.guide) {
      this.steer(s, by);
      if (this.tick % 3 === 0) this.events.push({ e: "mis", i: s.id, p: [r23(s.x), r23(s.y), r23(s.z)], v: [r23(s.vx), r23(s.vy), r23(s.vz)] });
    } else s.vy -= GRAV * DT;
    const sp = Math.sqrt(s.vx * s.vx + s.vy * s.vy + s.vz * s.vz), L = sp * DT;
    const nx = s.x + s.vx * DT, ny = s.y + s.vy * DT, nz = s.z + s.vz * DT;
    const D = this.D, O = this.O;
    D[0] = s.vx / sp;
    D[1] = s.vy / sp;
    D[2] = s.vz / sp;
    O[0] = s.x;
    O[1] = s.y;
    O[2] = s.z;
    s.t += DT;
    const gd = this.tech.domes.length ? this.tech.guard(s.x, s.y, s.z, nx, ny, nz, s.team) : null;
    if (gd) {
      const px = s.x + (nx - s.x) * gd.f, py = s.y + (ny - s.y) * gd.f, pz = s.z + (nz - s.z) * gd.f;
      if (!this.w.segment(s.x, s.y, s.z, px, py, pz)) {
        s.live = false;
        if (by) by.stats.hits++;
        this.tech.absorb(gd.d, s.am.dmg * (s.am.kind === "HE" ? 1.2 : 1), [px, py, pz]);
        this.events.push({ e: "imp", i: s.id, p: [r23(px), r23(py), r23(pz)], n: [r23((px - gd.d.x) / 8.5), r23((py - gd.d.y) / 8.5), r23((pz - gd.d.z) / 8.5)], m: -1, k: s.am.kind, c: s.cal });
        return;
      }
    }
    if (s.am.kind !== "AP" && !s.auto) for (const t of this.tanks) {
      if (!t || !t.alive || t.aps <= 0 || t.team === s.team || t.slot === s.by || t.shield > 0) continue;
      const f = t.f, ax2 = f.to[0] - s.x, ay = f.to[1] - s.y, az = f.to[2] - s.z, k = ax2 * D[0] + ay * D[1] + az * D[2];
      if (k < 0 || k > L + 11) continue;
      const m2 = ax2 * ax2 + ay * ay + az * az - k * k;
      if (m2 > 3.4 * 3.4) continue;
      const at = Math.max(0, k - 7.5);
      if (at > L) continue;
      const px = s.x + D[0] * at, py = s.y + D[1] * at, pz = s.z + D[2] * at;
      if (this.w.segment(s.x, s.y, s.z, px, py, pz)) continue;
      t.aps--;
      t.apsT = Math.max(t.apsT, 26);
      s.live = false;
      if (by) by.stats.hits++;
      t.stats.block += s.am.dmg;
      t.blkLife += s.am.dmg;
      this.give(t, 18, "intercept");
      this.events.push({ e: "aps", s: t.slot, by: s.by, i: s.id, p: [r23(px), r23(py), r23(pz)] });
      return;
    }
    let wt = 2, box = -1;
    const H = this.w.hit;
    if (this.w.segment(s.x, s.y, s.z, nx, ny, nz)) {
      wt = H.t;
      box = H.box;
    }
    const hx = H.nx, hy = H.ny, hz = H.nz, hm = H.mat;
    let best = null, vic = null, wr = false;
    const max = Math.min(L, wt * L);
    for (const t of this.tanks) {
      if (!t || !t.alive || t.slot === s.by && s.t < 0.25) continue;
      const lag = t.slot === s.by || t.team === s.team ? 0 : s.lag;
      const dx = t.p.x - s.x, dz = t.p.z - s.z;
      if (dx * dx + dz * dz > (L + 14) ** 2) continue;
      const f = this.rewound(t, lag), lim = best ? Math.min(max, best.t) : max;
      let r;
      if (t.boss) {
        const h = f.ho, q = [h[0] + (O[0] - h[0]) / BOSS, h[1] + (O[1] - h[1]) / BOSS, h[2] + (O[2] - h[2]) / BOSS];
        const F = { ...f, to: f.to, go: f.go };
        r = resolveShot(t.tank, F, t.era, s.am.kind, penAt(s.am, s.dist) * this.rng.range(0.96, 1.04), s.cal, q, D, lim / BOSS, this.rng);
        if (r) r.t *= BOSS;
      } else r = resolveShot(t.tank, f, t.era, s.am.kind, penAt(s.am, s.dist) * this.rng.range(0.96, 1.04), s.cal, O, D, lim, this.rng);
      if (r && (!best || r.t < best.t)) {
        best = r;
        vic = t;
      }
    }
    if (this.game?.shell) {
      const q = this.game.shell(s, nx, ny, nz);
      if (q <= 1 && q < wt && (!best || q * L < best.t)) {
        s.live = false;
        const px = s.x + (nx - s.x) * q, py = s.y + (ny - s.y) * q, pz = s.z + (nz - s.z) * q;
        this.events.push({ e: "imp", i: s.id, p: [r23(px), r23(py), r23(pz)], n: [r23(-D[0]), r23(-D[1]), r23(-D[2])], m: -2, k: s.am.kind, c: s.cal });
        if (s.am.splash) this.blast(px, py, pz, s.am.splash, s.am.dmg * 0.3, s.by, null, true);
        return;
      }
    }
    for (const k of this.wrecks) {
      const dx = k.x - s.x, dz = k.z - s.z, q = dx * D[0] + dz * D[2];
      if (q < 0 || q > max + 3) continue;
      const px = s.x + D[0] * q - k.x, pz = s.z + D[2] * q - k.z, py = s.y + D[1] * q - k.y;
      if (px * px + pz * pz < 3.4 && py > 0 && py < 2 && (!best || q < best.t)) {
        const ft = clamp(q / L, 0, 1);
        if (ft < wt) {
          wt = ft;
          best = null;
          vic = null;
          box = -1;
          wr = true;
        }
      }
    }
    if (best && vic) {
      s.live = false;
      s.dist += best.t;
      this.struck(s, vic, best, D);
      return;
    }
    if (wt <= 1) {
      s.live = false;
      const px = s.x + (nx - s.x) * wt, py = s.y + (ny - s.y) * wt, pz = s.z + (nz - s.z) * wt;
      s.dist += wt * L;
      this.events.push({ e: "imp", i: s.id, p: [r23(px), r23(py), r23(pz)], n: wr ? [0, 1, 0] : [r23(hx), r23(hy), r23(hz)], m: wr ? 3 : hm, k: s.am.kind, c: s.cal });
      if (box >= 0) this.hitProp(box, s.am.dmg * (s.am.kind === "HE" ? 1.6 : s.am.kind === "AP" ? 0.7 : 1), s.by);
      if (s.am.splash) this.blast(px, py + 0.2, pz, s.am.splash, s.am.dmg * (s.am.kind === "HE" ? 0.55 : 0.3), s.by, null);
      return;
    }
    s.x = nx;
    s.y = ny;
    s.z = nz;
    s.dist += L;
    if (s.t > 7 || s.dist > 1500 || s.y < this.w.info.hMin - 20 || s.guide && s.t > 6) {
      s.live = false;
      if (s.guide) this.events.push({ e: "imp", i: s.id, p: [r23(nx), r23(ny), r23(nz)], n: [0, 1, 0], m: 0, k: "ATGM", c: 150 });
    }
  }
  steer(s, by) {
    if (by && by.alive) {
      const a = by.cmd.aim, hd = hyp2(a[0] - s.x, a[2] - s.z);
      let ty = a[1];
      const tot = hyp2(a[0] - s.ox, a[2] - s.oz);
      if (hd > Math.max(26, tot * 0.22) && tot > 45) ty = a[1] + Math.min(20, tot * 0.11);
      const dx = a[0] - s.x, dy = ty - s.y, dz = a[2] - s.z, l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
      const v = Math.sqrt(s.vx * s.vx + s.vy * s.vy + s.vz * s.vz), nv = Math.min(ATGM.vel, v + 130 * DT);
      let sm = false;
      for (const q of this.smokes) if (hyp2(q.x - a[0], q.z - a[2]) < q.r * 0.8 && this.time() > q.t0 + 0.6) sm = true;
      const k = Math.min(1, (sm ? 0.5 : 5.2) * DT);
      let x = s.vx / v + (dx / l - s.vx / v) * k, y = s.vy / v + (dy / l - s.vy / v) * k, z = s.vz / v + (dz / l - s.vz / v) * k;
      const m = nv / Math.sqrt(x * x + y * y + z * z);
      s.vx = x * m;
      s.vy = y * m;
      s.vz = z * m;
    } else s.vy -= GRAV * DT * 0.5;
  }
  struck(s, t, r, D) {
    const a = this.tanks[s.by];
    if (a) {
      a.stats.hits++;
      const k = s.by * MAX + t.slot;
      if (a.team !== t.team) {
        this.spotT[k] = Math.max(this.spotT[k], this.time() + 1.6);
        this.shareT[k] = this.spotT[k];
        this.last[k * 3] = t.p.x;
        this.last[k * 3 + 1] = t.p.z;
        this.last[k * 3 + 2] = this.time();
      }
    }
    const am2 = s.am, broke = [];
    let dmg = 0;
    const ally = t.team === s.team && t.slot !== s.by;
    const M2 = armorMesh(t.tank).mods;
    if (!ally && t.shield <= 0) {
      t.era &= ~r.era;
      const base = am2.dmg * this.rng.range(0.93, 1.07);
      let rack = false;
      if (r.res === 0 /* Pen */) {
        dmg = base;
        if (a) {
          a.stats.pens++;
        }
      } else if (r.res === 4 /* Splash */ || r.res === 3 /* Era */ && am2.kind === "HE") dmg = base * clamp(0.5 - 0.42 * Math.min(1, r.eff / 520), 0.08, 0.5) * (r.zone === "SK" ? 0.8 : 1);
      else if (am2.kind === "HEAT" || am2.kind === "ATGM") dmg = base * 0.05;
      for (const q of r.mods) {
        const k = M2[q.i].kind;
        if (k < 10 && r.res !== 0 /* Pen */) continue;
        const before = t.mhp[q.i];
        this.damageMod(t, q.i, (k >= 10 ? s.auto ? 26 : 150 : am2.kind === "HE" ? 130 : 105) * q.f * this.rng.range(0.75, 1.15), s.by, broke);
        if (k === 3 && before > 0 && t.mhp[q.i] <= 0) rack = true;
      }
      if (r.res !== 0 /* Pen */ && !s.auto) {
        t.stats.block += am2.dmg - dmg;
        t.blkLife += am2.dmg - dmg;
        this.give(t, (am2.dmg - dmg) / 45, "");
        if (t.blkLife >= 2400 && t.blkLife - am2.dmg < 2400) this.medal(t, "wall");
      }
      if (rack) dmg += Math.max(t.d.hp * 0.3, 0);
      if (broke.length && a && broke.some((k) => k >= 10)) this.give(a, 12, "track");
      dmg = this.hurt(t, dmg, s.by, am2.kind === "AP" ? 0 : am2.kind === "HEAT" ? 1 : am2.kind === "HE" ? 2 : 3, rack ? 1 : 0, s.dist);
    }
    this.events.push({ e: "hit", i: s.id, s: s.by, v: t.slot, r: ally ? 7 : t.shield > 0 ? 8 : r.res, z: r.zone, d: dmg, n: r.node, p: r.lp.map(r3), q: r.ln.map(r23), D: [r3(D[0]), r3(D[1]), r3(D[2])], m: broke, g: r.mods.filter((q) => M2[q.i].kind < 10).map((q) => q.i), h: t.hp, k: am2.kind, c: s.cal, e2: r.era, l: r3(r.path), ef: Math.round(r.eff), pn: Math.round(r.pen), an: Math.round(r.ang * 57.3) });
    if (am2.splash && !ally) this.blast(t.f.ho[0] - D[0] * 2, t.f.ho[1] + 1, t.f.ho[2] - D[2] * 2, am2.splash, am2.dmg * (am2.kind === "HE" ? 0.4 : 0.22), s.by, t);
  }
  blast(x, y, z, R, dmg, by, skip, soft_ = false) {
    const a = by >= 0 ? this.tanks[by] : null;
    if (!soft_) this.game?.boom?.(x, y, z, R, Math.min(26, dmg / 22));
    for (const q of this.tech.domes) if (q.hp > 0 && (!a || q.team !== a.team)) {
      const D = Math.hypot(x - q.x, y - q.y, z - q.z) - 8.5;
      if (D > -1 && D < R) this.tech.absorb(q, dmg * 0.6, [q.x + (x - q.x) * 8.5 / (D + 8.5), q.y + (y - q.y) * 8.5 / (D + 8.5), q.z + (z - q.z) * 8.5 / (D + 8.5)]);
    }
    for (const t of this.tanks) {
      if (!t || !t.alive || t === skip || a && t !== a && t.team === a.team || this.tech.shelters(t, x, y, z)) continue;
      const dx = Math.max(0, Math.abs(t.p.x - x) - 1.6), dz = Math.max(0, Math.abs(t.p.z - z) - 1.6), dy = Math.max(0, Math.abs(t.p.y + 1 - y) - 1), d = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (d > R) continue;
      if (this.w.segment(x, y + 0.5, z, t.p.x, t.p.y + 1.6, t.p.z)) {
        const h = this.w.hit;
        if (h.box >= 0) continue;
      }
      const k = 1 - d / R, soft = t.d.mass < 35 ? 1 : t.d.mass > 70 ? 0.45 : 0.62;
      const br = [];
      for (const i of [t.mhp.length - 1, t.mhp.length - 2]) this.damageMod(t, i, dmg * 0.28 * k, by, br);
      const q = this.hurt(t, dmg * k * soft * (t === a ? 0.4 : 1), by, 4, 0, 0);
      if (q > 0) this.events.push({ e: "bl", s: by, v: t.slot, d: q, m: br, h: t.hp });
    }
    this.w.near(x, z, R, (b, i) => {
      if (b.hp > 0 && Math.abs(b.y - y) < R + b.hy) {
        const d = Math.max(0, hyp2(b.x - x, b.z - z) - Math.max(b.hx, b.hz));
        if (d < R) this.pend.push([i, dmg * 1.4 * (1 - d / R), by]);
      }
    });
    while (this.pend.length) {
      const [i, q, w2] = this.pend.pop();
      this.hitProp(i, q, w2);
    }
  }
  pend = [];
  hitProp(i, dmg, by) {
    const b = this.w.boxes[i];
    if (!this.w.alive[i] || b.hp <= 0) return;
    this.w.hp[i] -= dmg;
    if (this.w.hp[i] <= 0) this.breakProp(i, by, 0, 0);
  }
  breakProp(i, by, vx, vz) {
    const b = this.w.boxes[i];
    if (!this.w.alive[i]) return;
    for (let k = 0; k < this.w.boxes.length; k++) if (this.w.boxes[k].prop === b.prop && b.prop >= 0) this.w.alive[k] = 0;
    this.w.alive[i] = 0;
    this.props.push(b.prop);
    this.events.push({ e: "prop", i: b.prop, p: [r23(b.x), r23(b.y), r23(b.z)], v: [r23(vx), r23(vz)], m: b.mat });
    if (this.w.info.boxes[i][11] & 2) this.blast(b.x, b.y, b.z, 8, 520, by, null);
  }
  // ---- main step -------------------------------------------------------------------
  step() {
    this.tick++;
    this.plans = 1;
    this.events.length = 0;
    const now = this.time();
    if (this.phase === "wait") {
      this.warm -= DT;
      if (this.warm <= 0) {
        this.phase = "live";
        this.events.push({ e: "go" });
      }
    } else if (this.phase === "live") this.clock += DT;
    const ob = this.obbs;
    ob.length = 0;
    const own = [];
    for (const t of this.tanks) if (t?.alive) {
      ob.push({ x: t.p.x, z: t.p.z, y: t.p.y, hx: t.d.hull.half[0], hz: t.d.hull.half[2], c: Math.cos(t.p.yaw), s: Math.sin(t.p.yaw), h: 2, m: t.d.mass, vx: t.p.vx, vz: t.p.vz });
      own.push(t.slot);
    }
    for (const k of this.wrecks) {
      const h = derive(k.tank, k.lo).hull.half;
      ob.push({ x: k.x, z: k.z, y: k.y, hx: h[0], hz: h[2], c: Math.cos(k.yaw), s: Math.sin(k.yaw), h: 2, m: 400, vx: 0, vz: 0 });
      own.push(-1);
    }
    for (const t of this.tanks) {
      if (!t) continue;
      if (!t.alive) {
        if (this.phase !== "over" && !t.out) {
          t.dead -= DT;
          if (t.dead <= 0) this.spawn(t);
        }
        if (!t.alive) continue;
      }
      if (t.brain) t.brain.update(DT);
      const c = t.cmd, d = t.d;
      const hold = this.phase === "wait";
      this.tech.tank(t);
      if (!t.alive) continue;
      const fast = (t.fx[10 /* Over */] > 0 ? 2 : 1) * (this.mode === "ball" ? 1.8 : 1);
      t.reload = Math.max(0, t.reload - DT * fast);
      t.rof = Math.max(0, t.rof - DT * fast);
      t.smokeCd = Math.max(0, t.smokeCd - DT);
      if (t.smoke < d.smoke && t.smokeCd <= 0) {
        t.smoke++;
        t.smokeCd = t.smoke < d.smoke ? 28 : 0;
      }
      t.repairCd = Math.max(0, t.repairCd - DT);
      t.specCd = Math.max(0, t.specCd - DT);
      t.loud = Math.max(0, t.loud - DT);
      t.hurt += DT;
      if (t.shield > 0) t.shield -= DT;
      if (t.aps < d.aps) {
        t.apsT -= DT;
        if (t.apsT <= 0) {
          t.aps++;
          t.apsT = 26;
        }
      }
      if (t.spec > 0 && d.special !== "siege") {
        t.spec -= DT;
        if (t.spec <= 0) t.spec = 0;
      }
      t.ghost = d.special === "ghost" && t.spec > 0;
      const mm = armorMesh(t.tank).mods;
      for (let i = 0; i < t.mhp.length; i++) if (t.mfix[i] > 0) {
        t.mfix[i] -= DT;
        if (t.mfix[i] <= 0) {
          t.mhp[i] = mm[i].hp * 0.7;
          this.events.push({ e: "fix", s: t.slot, k: mm[i].kind });
        }
      }
      if (t.fire > 0) {
        t.fire -= DT;
        if (this.tick % 15 === 0) {
          const q = this.hurt(t, d.hp * 75e-4, t.fireBy, 6);
          if (q > 0) this.events.push({ e: "fd", s: t.slot, d: q, h: t.hp });
          if (!t.alive) continue;
        }
      }
      if (c.ammo !== t.want && c.ammo >= 0 && c.ammo < d.ammo.length) t.want = c.ammo;
      if (t.want !== t.ammo) {
        t.ammo = t.want;
        const r = this.reloadTime(t) * (d.mag > 1 ? 0.6 : 0.5);
        if (t.reload < r) {
          t.reload = r;
          t.reloadMax = Math.max(r, t.reloadMax * 0 + r);
        }
        if (d.mag > 1) t.mag = d.mag;
      }
      if (c.smoke && t.smoke > 0 && !hold) {
        c.smoke = false;
        if (t.smokeCd < 26.5 || t.smoke === d.smoke) {
          t.smoke--;
          t.smokeCd = 28;
          const a = t.p.yaw + t.p.tur, [far, R, T2, r0, T0] = SCREEN[this.w.info.small ? 1 : 0];
          for (let i = -2; i <= 2; i++) {
            const q = a + i * 0.42;
            const x = t.p.x + Math.sin(q) * far, z = t.p.z + Math.cos(q) * far;
            this.smokes.push({ x, y: this.w.height(x, z) + 1.5, z, r: R, t0: now + 0.5, t1: now + T2 + 1 });
          }
          this.smokes.push({ x: t.p.x, y: t.p.y + 1.5, z: t.p.z, r: r0, t0: now + 0.7, t1: now + T0 + 1 });
          this.events.push({ e: "smoke", s: t.slot, a: r3(a), x: r23(t.p.x), z: r23(t.p.z) });
        }
      }
      if (c.repair && t.repairCd <= 0 && !hold) {
        t.repairCd = d.repairCd;
        t.fire = 0;
        for (let i = 0; i < t.mhp.length; i++) {
          t.mhp[i] = mm[i].hp;
          t.mfix[i] = 0;
        }
        const g = Math.min(d.hp - t.hp, d.hp * 0.08);
        t.hp += Math.round(g);
        this.events.push({ e: "rep", s: t.slot });
      }
      c.repair = false;
      if (c.special && !hold) {
        this.special(t);
      }
      c.special = false;
      if (c.support && t.supReady && !hold) {
        t.supReady = false;
        t.sup = 0;
        this.strikes.push({ by: t.slot, team: t.team, x: c.aim[0], z: c.aim[2], t: 2.8, n: 10 });
        this.events.push({ e: "strike", s: t.slot, x: r23(c.aim[0]), z: r23(c.aim[2]) });
      }
      c.support = false;
      if (c.tech && !hold) this.tech.use(t);
      c.tech = false;
      this.aimAngles(t, c.aim, c);
      const mk = this.modMask(t);
      _Match.mobOf(mk, t.spec, t.tank, t.siege, this.mob, Tech.mask(t));
      const th = c.thr, st = c.str;
      if (hold) {
        c.thr = 0;
        c.str = 0;
      }
      const tu = t.p.tur;
      const rest = ob.filter((_, i) => own[i] !== t.slot);
      stepTank(t.p, c, d, this.mob, this.w, rest, this.out);
      c.thr = th;
      c.str = st;
      const O = this.out;
      if (O.down) this.tech.down(t);
      if (O.up) this.events.push({ e: "leap", s: t.slot, q: [r23(t.p.lx), r23(t.p.lz)], j: 1 });
      for (const b of O.crushed) this.breakProp(b, t.slot, t.p.vx, t.p.vz);
      if (O.land > 7.5) {
        const q = this.hurt(t, (O.land - 7) * 55, -1, 7);
        this.events.push({ e: "land", s: t.slot, v: r23(O.land), d: q, h: t.hp });
        if (!t.alive) continue;
      }
      if (O.ram > 5) {
        const idx = O.rammed;
        let n = -1, k = 0;
        for (let i = 0; i < own.length; i++) {
          if (own[i] === t.slot) continue;
          if (k === idx) {
            n = own[i];
            break;
          }
          k++;
        }
        const v = n >= 0 ? this.tanks[n] : null;
        if (v && v.alive && v.team !== t.team && now - t.tr0 > 0.8) {
          t.tr0 = now;
          const e = (O.ram - 4) * 26;
          const q = this.hurt(v, e * d.mass / v.d.mass, t.slot, 5);
          this.hurt(t, e * 0.45 * v.d.mass / d.mass, v.slot, 5);
          this.events.push({ e: "ram", s: t.slot, v: n, d: q, h: v.hp });
          if (!t.alive) continue;
        }
      }
      if (this.w.water > -900 && t.p.y < this.w.water - 2.1) {
        if (this.tick % 15 === 0) {
          const q = this.hurt(t, d.hp * 0.06, -1, 8);
          this.events.push({ e: "fd", s: t.slot, d: q, h: t.hp });
        }
        if (!t.alive) continue;
      }
      frameOf(t.p, d, t.f);
      this.record(t, this.tick % HIST);
      const sp = hyp2(t.p.vx, t.p.vz) / d.vF, ts = Math.abs(wrap(t.p.tur - tu)) / (d.turret * DT);
      const tgt = d.bMove * Math.min(1.2, sp) + d.bTurn * Math.abs(t.p.w) / d.turn + d.bTur * Math.min(1, ts);
      const aim = d.aim * (t.spec > 0 && d.special === "overwatch" ? 0.5 : 1) * ((mk >> 10 & 3) === 2 ? 1.8 : 1) * (t.siege ? 0.6 : 1);
      if (t.bloom < tgt) t.bloom = approach(t.bloom, tgt, 30 * DT);
      else t.bloom += (tgt - t.bloom) * (1 - Math.exp(-DT * 2.3 / aim));
      if (c.fire && !hold && this.phase === "live") this.fireGun(t);
    }
    for (const s of this.shells) if (s.live) this.stepShell(s);
    for (let i = this.shells.length - 1; i >= 0; i--) if (!this.shells[i].live) this.shells.splice(i, 1);
    this.tech.step();
    this.artillery();
    if (this.smokes.length) this.smokes = this.smokes.filter((s) => s.t1 > now);
    for (const k of this.wrecks) k.t -= DT;
    if (this.wrecks.length && this.wrecks[0].t <= 0) this.wrecks = this.wrecks.filter((k) => k.t > 0);
    this.spotting();
    if (this.phase === "live") this.rules();
  }
  special(t) {
    const d = t.d, S2 = SPECIAL[d.special];
    if (d.special === "siege") {
      if (t.specCd > 0) return;
      if (!t.siege && hyp2(t.p.vx, t.p.vz) > 3) return;
      t.siege = !t.siege;
      t.spec = t.siege ? 1 : 0;
      t.specCd = S2.cd;
      this.events.push({ e: "spec", s: t.slot, k: d.special, on: t.siege ? 1 : 0 });
      return;
    }
    if (t.specCd > 0 || t.spec > 0) return;
    t.specCd = S2.cd;
    t.spec = S2.dur;
    if (d.special === "surge" && t.reload > 0) {
      t.reload *= 0.6;
      t.reloadMax *= 0.6;
    }
    if (d.special === "atgm") this.launch(t);
    if (d.special === "recon") {
      let n = 0;
      for (const o of this.tanks) if (o && o.alive && o.team !== t.team && hyp2(o.p.x - t.p.x, o.p.z - t.p.z) < (this.w.info.small ? 110 : 320)) n++;
      if (n) this.give(t, n * 8, "recon");
    }
    this.events.push({ e: "spec", s: t.slot, k: d.special, on: 1 });
  }
  artillery() {
    for (const s of this.strikes) {
      s.t -= DT;
      if (s.t > 0) continue;
      s.t = this.rng.range(0.28, 0.62);
      s.n--;
      const a = this.rng.next() * 6.283, r = Math.sqrt(this.rng.next()) * 19, x = s.x + Math.sin(a) * r, z = s.z + Math.cos(a) * r, y = this.w.height(x, z);
      this.events.push({ e: "arty", p: [r23(x), r23(y), r23(z)] });
      this.blast(x, y + 0.4, z, 8, 430, s.by, null);
    }
    this.strikes = this.strikes.filter((s) => s.n > 0);
    if (this.mode === "last" && this.phase === "live" && this.tick % 15 === 0) {
      for (const t of this.tanks) if (t?.alive && hyp2(t.p.x - this.ring.x, t.p.z - this.ring.z) > this.ring.r) {
        const q = this.hurt(t, t.d.hp * (0.01 + Math.min(0.03, this.clock / 9e3)), -1, 9);
        this.events.push({ e: "fd", s: t.slot, d: q, h: t.hp, r: 1 });
        if (this.rng.next() < 0.2) {
          const a = this.rng.next() * 6.283;
          this.events.push({ e: "arty", p: [r23(t.p.x + Math.sin(a) * 16), r23(this.w.height(t.p.x + Math.sin(a) * 16, t.p.z + Math.cos(a) * 16)), r23(t.p.z + Math.cos(a) * 16)] });
        }
      }
    }
  }
  // ---- vision ------------------------------------------------------------------------
  smokeBlock(ax2, ay, az, bx, by, bz) {
    const now = this.time();
    for (const s of this.smokes) {
      if (now < s.t0) continue;
      const dx = bx - ax2, dy = by - ay, dz = bz - az, L2 = dx * dx + dy * dy + dz * dz;
      const k = clamp(((s.x - ax2) * dx + (s.y - ay) * dy + (s.z - az) * dz) / L2, 0, 1), X2 = ax2 + dx * k - s.x, Y = ay + dy * k - s.y, Z = az + dz * k - s.z;
      if (X2 * X2 + Y * Y + Z * Z < s.r * s.r) return true;
    }
    return false;
  }
  canSee(a, b) {
    const h = a.d.hull.height * 0.92, ay = a.p.y + h;
    const bx = b.p.x, bz = b.p.z;
    for (const dy of [b.d.hull.height * 0.82, 0.95]) {
      const by = b.p.y + dy;
      if (this.smokeBlock(a.p.x, ay, a.p.z, bx, by, bz)) continue;
      if (!this.w.segment(a.p.x, ay, a.p.z, bx, by, bz, true)) return true;
    }
    return false;
  }
  spotT = new Float32Array(MAX * MAX);
  /** where and when each tank last had each enemy in sight, and last told its side about him: x, z, time */
  last = new Float32Array(MAX * MAX * 3).fill(-99);
  told = new Float32Array(MAX * MAX * 3).fill(-99);
  /** small fields: how long an enemy has been in sight without a break, and until when the others hear of him. A glimpse through a gap is only for the one who had it */
  hold = new Float32Array(MAX * MAX);
  shareT = new Float32Array(MAX * MAX);
  /** round a corner: bow or stern of one against the middle of the other, and both a third of a second later, so that nobody jumps out of nothing */
  peek(a, b) {
    const w2 = this.w, ay = a.p.y + 1.75, by = b.p.y + 1.75, ax2 = a.p.x, az = a.p.z, bx = b.p.x, bz = b.p.z, A2 = a.d.hull.half[2] * 0.86, B2 = b.d.hull.half[2] * 0.86, sa = Math.sin(a.p.yaw), ca = Math.cos(a.p.yaw), sb = Math.sin(b.p.yaw), cb = Math.cos(b.p.yaw);
    if (this.smokeBlock(ax2, ay, az, bx, by, bz)) return false;
    const free = (x, z, X2, Z) => !w2.segment(x, ay, z, X2, by, Z, true);
    if (free(ax2, az, bx + sb * B2, bz + cb * B2) || free(ax2, az, bx - sb * B2, bz - cb * B2) || free(ax2 + sa * A2, az + ca * A2, bx, bz) || free(ax2 - sa * A2, az - ca * A2, bx, bz)) return true;
    const ux = ax2 + a.p.vx * 0.35, uz = az + a.p.vz * 0.35, vx = bx + b.p.vx * 0.35, vz = bz + b.p.vz * 0.35;
    return !w2.segment(ax2, ay, az, ux, ay, uz, true) && !w2.segment(bx, by, bz, vx, by, vz, true) && free(ux, uz, vx, vz);
  }
  spotting() {
    const now = this.time(), small = !!this.w.info.small, near = this.w.info.sense ?? 45, sweep = small ? 110 : 320, every = small ? 3 : 6, n = this.tick % every;
    for (let i = n; i < MAX; i += every) {
      const a = this.tanks[i];
      if (!a?.alive) continue;
      const mk = this.modMask(a), view = a.d.view * ((mk >> 12 & 3) === 2 ? 0.6 : 1) * ((mk >> 18 & 3) === 2 ? 0.7 : 1);
      for (let j = 0; j < MAX; j++) {
        const b = this.tanks[j];
        if (!b?.alive || b.team === a.team) continue;
        const D = hyp2(a.p.x - b.p.x, a.p.z - b.p.z);
        const recon = a.spec > 0 && a.d.special === "recon" && D < sweep;
        let R = view * b.d.sig * (b.loud > 0 ? 1.5 : 1) * (hyp2(b.p.vx, b.p.vz) > 1.5 ? 1 : 0.78) * (b.siege ? 0.7 : 1);
        if (b.ghost) R *= 0.22;
        const veil = b.fx[9 /* Cloak */] > 0;
        if (veil ? D < 8 : recon || D < near || D < Math.min(R, 560) && (this.canSee(a, b) || small && D < 90 && this.peek(a, b))) {
          const k = i * MAX + j;
          if (small) {
            this.hold[k] += every * DT;
            if (recon || b.loud > 0 || this.hold[k] > 0.7 && D < 65) {
              this.shareT[k] = now + (recon ? 3 : 0.9);
              this.told[k * 3] = b.p.x;
              this.told[k * 3 + 1] = b.p.z;
              this.told[k * 3 + 2] = now;
            }
          }
          if (this.spotT[k] < now && this.teams && !b.ghost) {
            let known = false;
            for (let q = 0; q < MAX; q++) if (this.tanks[q]?.team === a.team && this.spotT[q * MAX + j] > now - 6) known = true;
            if (!known) this.give(a, 3.5, "");
          }
          this.spotT[k] = now + (recon ? 3 : small ? 0.9 : 2.4);
          this.last[k * 3] = b.p.x;
          this.last[k * 3 + 1] = b.p.z;
          this.last[k * 3 + 2] = now;
        } else if (small) this.hold[i * MAX + j] = Math.max(0, this.hold[i * MAX + j] - every * DT * 2);
      }
    }
    for (let i = 0; i < MAX; i++) {
      const a = this.tanks[i];
      if (!a) continue;
      let m = 0;
      for (let j = 0; j < MAX; j++) {
        const b = this.tanks[j];
        if (!b?.alive || b.team === a.team) continue;
        if (this.teams) {
          const T2 = small ? this.shareT : this.spotT;
          if (this.spotT[i * MAX + j] > now) m |= 1 << j;
          else for (let q = 0; q < MAX; q++) if (this.tanks[q]?.team === a.team && T2[q * MAX + j] > now) {
            m |= 1 << j;
            break;
          }
        } else if (this.spotT[i * MAX + j] > now) m |= 1 << j;
      }
      a.seen = m;
    }
  }
  /** a tells his side where b is */
  mark(a, b, s) {
    const k = a.slot * MAX + b.slot, t = this.time();
    this.spotT[k] = Math.max(this.spotT[k], t + s);
    this.shareT[k] = Math.max(this.shareT[k], t + s);
    for (const q of [this.last, this.told]) {
      q[k * 3] = b.p.x;
      q[k * 3 + 1] = b.p.z;
      q[k * 3 + 2] = t;
    }
  }
  /** everybody on the other side sees him */
  expose(b) {
    if (this.tick % 5) return;
    for (const a of this.tanks) if (a && a.team !== b.team) this.mark(a, b, 0.5);
  }
  /** the newest place where the side of t has seen o, or null after half a minute */
  known(t, o) {
    let b = -1, bt = this.time() - 30, from = this.last;
    for (let q = 0; q < MAX; q++) {
      if (q !== t.slot && (!this.teams || this.tanks[q]?.team !== t.team)) continue;
      const k = (q * MAX + o.slot) * 3, L = q === t.slot || !this.w.info.small ? this.last : this.told;
      if (L[k + 2] > bt) {
        bt = L[k + 2];
        b = k;
        from = L;
      }
    }
    return b < 0 ? null : [from[b], from[b + 1], bt];
  }
  // ---- objectives ----------------------------------------------------------------------
  rules() {
    const M2 = MODES[this.mode], Z = this.w.info.zones;
    if (this.game) this.game.step();
    else if (this.mode === "conquest") {
      for (let i = 0; i < this.zones.length; i++) {
        const z = this.zones[i], q = Z[i];
        let a = 0, b = 0;
        for (const t of this.tanks) if (t?.alive && hyp2(t.p.x - q.x, t.p.z - q.z) < q.r && Math.abs(t.p.y - this.w.height(q.x, q.z)) < 14) {
          t.team ? b++ : a++;
          if (z.own === t.team && t.hurt > 7 && t.hp < t.d.hp) t.hp = Math.min(t.d.hp, t.hp + t.d.hp * 0.016 * DT);
        }
        z.n0 = a;
        z.n1 = b;
        const old = z.own;
        const net = a && b ? 0 : b - a;
        z.cap = net > 0 ? 1 : net < 0 ? 0 : -1;
        if (net) {
          const s1 = net > 0 ? 1 : 0, lag = this.score[1 - s1] - this.score[s1], back = this.w.info.small ? 1 + clamp((lag - 25) / 110, -0.35, 1.2) : 1, sp = (0.085 + 0.035 * (Math.min(4, Math.abs(net)) - 1)) * back * DT * Math.sign(net);
          z.prog = clamp(z.prog + sp, -1, 1);
          if (z.own === 0 && z.prog >= 0 || z.own === 1 && z.prog <= 0) z.own = -1;
          if (z.prog >= 1) z.own = 1;
          if (z.prog <= -1) z.own = 0;
        } else if (!a && !b) {
          const g = z.own === 0 ? -1 : z.own === 1 ? 1 : 0;
          z.prog = approach(z.prog, g, 0.05 * DT);
        }
        if (z.own !== old) {
          this.events.push({ e: "zone", i, o: z.own, w: old });
          if (z.own >= 0) {
            for (const t of this.tanks) if (t?.alive && t.team === z.own && hyp2(t.p.x - q.x, t.p.z - q.z) < q.r) {
              t.stats.caps++;
              this.give(t, 90, "capture");
              if (t.stats.caps === 3) this.medal(t, "banner");
            }
          }
        }
      }
      this.zT += DT;
      if (this.zT >= 1) {
        this.zT -= 1;
        const o0 = this.zones.filter((z) => z.own === 0).length, o1 = this.zones.filter((z) => z.own === 1).length;
        const most = this.w.info.small ? 2 : 9, k = Math.max(-most, Math.min(most, o0 - o1)) * 0.85;
        if (k > 0) this.score[1] -= k;
        else this.score[0] += k;
        this.score[0] = Math.max(0, this.score[0]);
        this.score[1] = Math.max(0, this.score[1]);
      }
      if (this.score[0] <= 0 || this.score[1] <= 0 || this.clock >= M2.time) this.finish(this.score[0] === this.score[1] ? -1 : this.score[0] > this.score[1] ? 0 : 1);
    } else if (this.mode === "tdm") {
      if (Math.max(...this.score) >= M2.goal || this.clock >= M2.time) this.finish(this.score[0] === this.score[1] ? -1 : this.score[0] > this.score[1] ? 0 : 1);
    } else if (this.mode === "ffa") {
      let b = null;
      for (const t of this.tanks) if (t && (!b || t.stats.kills > b.stats.kills || t.stats.kills === b.stats.kills && t.stats.score > b.stats.score)) b = t;
      if (b && (b.stats.kills >= M2.goal || this.clock >= M2.time)) this.finish(b.slot);
    } else if (this.mode === "last") {
      const R0 = this.w.half * 1.3, st = [[25, 1], [75, 0.62], [95, 0.62], [140, 0.38], [160, 0.38], [205, 0.2], [225, 0.2], [270, 0.08], [330, 0]];
      let k = 1;
      for (let i = 0; i < st.length - 1; i++) if (this.clock >= st[i][0]) k = lerp(st[i][1], st[i + 1][1], sat((this.clock - st[i][0]) / (st[i + 1][0] - st[i][0])));
      this.ring.r = R0 * k;
      const nx = st.find((q) => q[0] > this.clock);
      this.ring.r1 = R0 * (nx ? nx[1] : 0);
      const al = this.tanks.filter((t) => t && !t.out);
      if (this.clock > 3 && al.length <= 1 && this.tanks.filter((t) => t).length > 1) this.finish(al[0]?.slot ?? -1);
      else if (this.clock > M2.time) this.finish(al.sort((a, b) => b.hp / b.d.hp - a.hp / a.d.hp)[0]?.slot ?? -1);
    }
  }
  finish(w2) {
    if (this.phase === "over") return;
    this.phase = "over";
    this.winner = w2;
    let m = null;
    for (const t of this.tanks) if (t && !t.robot && (!m || t.stats.score > m.stats.score)) m = t;
    this.events.push({ e: "over", w: w2, m: m?.slot ?? -1 });
  }
  ranking() {
    return this.tanks.filter((t) => t && !t.robot).sort((a, b) => (this.mode === "arms" ? b.arm - a.arm : 0) || (this.mode === "last" ? Number(a.out) - Number(b.out) : 0) || (this.mode === "ffa" ? b.stats.kills - a.stats.kills : 0) || b.stats.score - a.stats.score);
  }
};

// src/shared/places.ts
var turns = (m) => MODES[m].on === "ball" ? [...PITCH] : [...SMALL];
var places = (m) => MODES[m].on === "ball" ? [...PITCH] : MODES[m].on === "small" ? [...SMALL] : [...SMALL, ...LARGE];
var fits = (m, map) => map && places(m).includes(map) ? map : void 0;

// src/shared/proto.ts
var PROTO = 9;
var C_INPUT = 1;
var C_JSON = 2;
var S_SNAP = 1;
var S_JSON = 2;
var W = class {
  b = new ArrayBuffer(8192);
  d = new DataView(this.b);
  u = new Uint8Array(this.b);
  o = 0;
  u8(v) {
    this.d.setUint8(this.o++, v);
  }
  i8(v) {
    this.d.setInt8(this.o++, v);
  }
  u16(v) {
    this.d.setUint16(this.o, v < 0 ? 0 : v > 65535 ? 65535 : v, true);
    this.o += 2;
  }
  i16(v) {
    this.d.setInt16(this.o, v < -32768 ? -32768 : v > 32767 ? 32767 : v, true);
    this.o += 2;
  }
  u32(v) {
    this.d.setUint32(this.o, v >>> 0, true);
    this.o += 4;
  }
  f32(v) {
    this.d.setFloat32(this.o, v, true);
    this.o += 4;
  }
  need(n) {
    if (this.o + n > this.b.byteLength) {
      const nb = new ArrayBuffer(Math.max(this.b.byteLength * 2, this.o + n + 64));
      new Uint8Array(nb).set(this.u);
      this.b = nb;
      this.d = new DataView(nb);
      this.u = new Uint8Array(nb);
    }
  }
};
var TE = new TextEncoder();
var TD = new TextDecoder();
var A16 = 32767 / Math.PI;
var jsonMsg = (type, o) => {
  const s = TE.encode(JSON.stringify(o)), u = new Uint8Array(s.length + 1);
  u[0] = type;
  u.set(s, 1);
  return u;
};
var readJson = (b) => JSON.parse(TD.decode(new Uint8Array(b, 1)));
var INPUT_SIZE = 26;
function decInput(b, c, at = 0) {
  if (b.byteLength < at + 25) return false;
  const w2 = new DataView(b, at);
  const f = w2.getUint8(5);
  c.seq = w2.getUint32(1, true);
  c.brake = !!(f & 1);
  c.fire = !!(f & 2);
  c.smoke = !!(f & 4);
  c.repair = !!(f & 8);
  c.special = !!(f & 16);
  c.support = !!(f & 32);
  c.tech = !!(f & 64);
  c.thr = w2.getInt8(6) / 127;
  c.str = w2.getInt8(7) / 127;
  const x = w2.getFloat32(8, true), y = w2.getFloat32(12, true), z = w2.getFloat32(16, true);
  if (!isFinite(x + y + z) || Math.abs(x) > 4e3 || Math.abs(z) > 4e3 || Math.abs(y) > 3e3) return false;
  c.aim[0] = x;
  c.aim[1] = y;
  c.aim[2] = z;
  c.ammo = Math.min(2, w2.getUint8(20));
  const v = w2.getFloat32(21, true);
  c.view = isFinite(v) ? v : 0;
  return true;
}
var F_ALIVE = 1;
var F_FIRE = 2;
var F_SHIELD = 4;
var F_SPEC = 8;
var F_SIEGE = 32;
var F_AIR = 64;
var F_GHOST = 128;
var F_OUT = 256;
var PH = ["wait", "live", "over"];
var flagsOf = (t) => (t.alive ? F_ALIVE : 0) | (t.fire > 0 ? F_FIRE : 0) | (t.shield > 0 ? F_SHIELD : 0) | (t.spec > 0 ? F_SPEC : 0) | (t.siege ? F_SIEGE : 0) | (t.p.air > 0.12 ? F_AIR : 0) | (t.ghost ? F_GHOST : 0) | (t.out ? F_OUT : 0);
var P80 = 80;
function encMore(w2, m) {
  const P = m.tech.pods;
  w2.u8(P.length);
  for (let i = 0; i < P.length; i += 2) w2.u8(P[i] | (P[i + 1] ?? 0) << 4);
  const x = m.game ? m.game.state() : null;
  w2.u8(x ? x.k : 0);
  if (!x) return;
  if (x.k === 1) for (const c of x.cores) {
    w2.i8(c.home ? -2 : c.by);
    w2.i16(c.x * P80);
    w2.i16(c.z * P80);
  }
  else if (x.k === 2) {
    w2.u8(x.wave);
    w2.u8(x.left);
    w2.u8(x.lives);
    w2.u8(Math.min(255, Math.round(x.rest * 20)));
    w2.u8(x.boss);
  } else if (x.k === 3) {
    w2.i16(x.x * P80);
    w2.i16(x.z * P80);
    w2.i16(x.y * 100);
    w2.i16(x.vx * 400);
    w2.i16(x.vy * 400);
    w2.i16(x.vz * 400);
    w2.u8(Math.min(255, Math.round(x.hold * 20)));
  } else for (let i = 0; i < 16; i += 2) w2.u8(x.lv[i] | x.lv[i + 1] << 4);
}
function encTech(w2, t) {
  const p = t.p;
  let b = 0;
  for (let k = 1; k < KN; k++) if (t.fx[k] > 0) b |= 1 << k;
  if (t.stun > 0) b |= 1 << 15;
  w2.u8(t.tech | (p.lt > 0 ? 16 : 0));
  w2.u8(Math.min(15, t.techN) | Math.min(15, t.arm) << 4);
  w2.u8(Math.min(255, Math.ceil(t.techCd * 20)));
  w2.u16(b);
  for (let k = 1; k < KN; k++) if (b >> k & 1) w2.u8(Math.min(255, Math.ceil(t.fx[k] * 8)));
  if (b >> 15 & 1) w2.u8(Math.min(255, Math.ceil(t.stun * 30)));
  if (p.lt > 0) {
    w2.f32(p.lx);
    w2.f32(p.lz);
    w2.f32(p.lt);
  }
}
var w = new W();
var common = { tick: -1, m: null, len: 0, buf: new Uint8Array(4096), json: new Uint8Array(0) };
function shared(m) {
  if (common.m === m && common.tick === m.tick) return;
  w.o = 0;
  w.u8(S_SNAP);
  w.u32(m.tick);
  w.u8(PH.indexOf(m.phase));
  w.f32(m.clock);
  w.f32(m.warm);
  w.f32(m.score[0]);
  w.f32(m.score[1]);
  w.u8(m.zones.length);
  for (const z of m.zones) {
    w.i8(z.own);
    w.i8(Math.round(z.prog * 100));
    w.i8(z.cap);
    w.u8(z.n0 << 4 | z.n1);
  }
  if (m.mode === "last") {
    w.u8(1);
    w.f32(m.ring.x);
    w.f32(m.ring.z);
    w.f32(m.ring.r);
    w.f32(m.ring.r1);
  } else w.u8(0);
  let mask = 0;
  for (let i = 0; i < MAX; i++) if (m.tanks[i]) mask |= 1 << i;
  w.u16(mask);
  for (let i = 0; i < MAX; i++) {
    const t = m.tanks[i];
    if (!t) continue;
    const p = t.p;
    w.u16(flagsOf(t));
    w.f32(p.x);
    w.f32(p.y);
    w.f32(p.z);
    w.i16(p.yaw * A16);
    w.i16(p.pitch * A16);
    w.i16(p.roll * A16);
    w.i16(p.vx * 500);
    w.i16(p.vz * 500);
    w.i16(p.tur * A16);
    w.i16(p.gun * A16);
    w.u16(t.hp);
    w.u32(t.era);
    w.u32(t.alive ? m.modMask(t) : 0);
    w.u16(t.alive ? Tech.mask(t) : Tech.mask(t) & 1536);
  }
  encMore(w, m);
  common.len = w.o;
  common.buf.set(w.u.subarray(0, w.o));
  common.json = m.events.length ? TE.encode(JSON.stringify(m.events)) : new Uint8Array(0);
  common.tick = m.tick;
  common.m = m;
}
function encSnap(m, slot, extra = null) {
  shared(m);
  w.o = 0;
  w.need(common.len + 256 + common.json.length);
  w.u.set(common.buf.subarray(0, common.len));
  w.o = common.len;
  const t = slot >= 0 ? m.tanks[slot] : null;
  w.u16(t ? t.seen : 65535);
  if (t) {
    w.u8(1);
    const p = t.p;
    w.u32(t.ack);
    for (const k of [p.x, p.y, p.z, p.yaw, p.pitch, p.roll, p.vx, p.vy, p.vz, p.w, p.tur, p.gun, p.air]) w.f32(k);
    w.u8(t.ammo);
    w.u8(t.want);
    w.u8(t.mag);
    w.f32(Math.max(t.reload, t.rof));
    w.f32(t.reload > 0 ? t.reloadMax : Math.max(0.05, t.d.rof));
    w.f32(m.dispersion(t));
    w.u8(t.smoke);
    w.f32(t.smokeCd);
    w.f32(t.repairCd);
    w.f32(t.spec);
    w.f32(t.specCd);
    w.u8(t.aps);
    w.f32(t.apsT);
    w.u8(Math.min(255, t.sup / 340 * 255));
    w.u8(t.supReady ? 1 : 0);
    w.f32(Math.min(9999, t.dead));
    w.u32(t.shots);
    w.f32(t.hurt);
    w.f32(t.stats.score);
    w.u8(t.stats.kills);
    w.i8(t.nextSpawn);
    encTech(w, t);
    w.f32(t.lag);
  } else w.u8(0);
  const j = common.json;
  w.u32(j.length);
  w.u.set(j, w.o);
  w.o += j.length;
  return w.u.slice(0, w.o);
}
var rosterOf = (m) => m.tanks.filter(Boolean).map((t) => ({ s: t.slot, n: t.name, t: t.team, k: t.tank, lo: t.lo, c: t.cos, b: t.human ? 0 : 1, l: t.lvl, ...t.robot ? { h: t.hpK, z: t.boss ? 2 : 1 } : {} }));
var boardOf = (m) => m.ranking().map((t) => ({ s: t.slot, k: t.stats.kills, d: t.stats.deaths, a: t.stats.assists, g: Math.round(t.stats.dmg), x: Math.round(t.stats.score), b: Math.round(t.stats.block), c: t.stats.caps, r: t.stats.best, o: t.out ? 1 : 0, v: t.arm }));

// src/shared/room.ts
var COS_MAX = [40, 24, 32, 1e3, 8, 8];
var cleanName = (n) => String(n ?? "").replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202f<>&"'`\\]/g, "").replace(/\s+/g, " ").trim().slice(0, 16) || "Commander";
var cleanCos = (c) => COS_MAX.map((m, i) => {
  const v = Number(c?.[i]) | 0;
  return v >= 0 && v < m ? v : 0;
});
var Room = class {
  constructor(o) {
    this.o = o;
    this.rng = new Rng(o.seed);
  }
  o;
  players = [];
  match = null;
  map = "";
  rng;
  over = 0;
  busy = false;
  roundN = 0;
  acc = 0;
  lost = [];
  names = [];
  boardT = 0;
  votes = /* @__PURE__ */ new Map();
  choices = [];
  t = 0;
  get count() {
    return this.players.length;
  }
  get full() {
    return this.players.length >= MODES[this.o.mode].seats;
  }
  /** together against the robots: everybody is on the first side */
  get coop() {
    return this.o.mode === "horde";
  }
  async start(map) {
    if (this.busy) return;
    this.busy = true;
    try {
      const id = map || this.o.map || this.rng.pick(this.o.maps.filter((m2) => m2 !== this.map).length ? this.o.maps.filter((m2) => m2 !== this.map) : this.o.maps);
      const w2 = await this.o.load(id);
      this.map = id;
      this.roundN++;
      const m = new Match(w2, this.o.mode, Math.floor(this.rng.next() * 1e9), this.o.sci !== false);
      m.warm = this.o.warm ?? (this.o.solo ? 4 : 9);
      m.botSkill = this.o.skill;
      this.over = 0;
      this.votes.clear();
      this.lost = [];
      this.names = this.rng.shuffle([...BOT_NAMES]);
      const ps = this.rng.shuffle([...this.players]);
      ps.forEach((p, i) => {
        p.slot = m.add(this.initOf(p), this.coop ? 0 : m.teams ? !this.o.open && p.team >= 0 ? p.team : i % 2 : -1);
        p.team = m.teams ? m.tanks[p.slot]?.team ?? -1 : -1;
        p.ready = false;
        p.q = [];
        const t = m.tanks[p.slot];
        if (t) t.dead = 1e9;
      });
      this.match = m;
      this.fill();
      for (const p of this.players) this.welcome(p);
      this.o.onChange?.();
    } finally {
      this.busy = false;
    }
  }
  initOf(p) {
    return { pid: p.pid, name: p.name, bot: false, skill: 0, tank: p.tank, lo: cleanLoadout(p.lo), cos: p.cos, lvl: p.lvl };
  }
  fill() {
    const m = this.match;
    if (this.o.mode === "range") return;
    const want2 = Math.min(this.o.fill, MAX);
    let n = m.tanks.filter((t) => t && !t.robot).length;
    const lv = this.o.skill;
    while (n < want2 && this.o.bots) {
      const sk = clamp(lv + (this.rng.next() < 0.25 ? 1 : this.rng.next() < 0.3 ? -1 : 0), 0, 3);
      const id = this.pickBotTank();
      const nm = this.names.pop() || "Gunner " + this.rng.int(99);
      const lo2 = [this.rng.int(3), this.rng.int(3), this.rng.int(3), this.rng.int(4)];
      if (m.add({ pid: "", name: nm, bot: true, skill: sk, tank: id, lo: lo2, cos: [this.rng.int(12), this.rng.int(10), this.rng.int(17), 1 + this.rng.int(998), 0, 0], lvl: 1 + this.rng.int(18) }, this.coop ? 0 : -1) < 0) break;
      n++;
    }
    while (n > want2) {
      const b = m.tanks.filter((t) => t && !t.human && !t.pid && !t.robot);
      if (!b.length) break;
      let k = b[0];
      if (m.teams) {
        let c0 = 0, c1 = 0;
        for (const t of m.tanks) if (t) t.team ? c1++ : c0++;
        k = b.find((t) => t.team === (c0 >= c1 ? 0 : 1)) || k;
      }
      m.remove(k.slot);
      n--;
    }
  }
  pickBotTank() {
    const c = {};
    for (const t of this.match.tanks) if (t) c[t.tank] = (c[t.tank] || 0) + 1;
    const l = this.rng.shuffle([...TANK_IDS]);
    l.sort((a, b) => (c[a] || 0) - (c[b] || 0));
    return l[this.rng.int(3)];
  }
  // ---- connections ---------------------------------------------------------------
  join(conn, h) {
    if (h?.v !== PROTO) {
      conn.send(jsonMsg(S_JSON, { t: "err", m: "version" }));
      conn.close(4e3, "version");
      return null;
    }
    const pid = String(h.pid || "").replace(/[^a-z0-9-]/gi, "").slice(0, 40) || "p" + Math.floor(this.rng.next() * 1e12).toString(36);
    const tank = TANK_IDS.includes(h.tank) ? h.tank : "warden";
    const dup = this.players.find((p2) => p2.pid === pid);
    if (dup) {
      dup.conn.close(4001, "replaced");
      this.leave(dup.conn);
    }
    if (this.full) {
      conn.send(jsonMsg(S_JSON, { t: "err", m: "full" }));
      conn.close(4002, "full");
      return null;
    }
    const p = { conn, pid, name: cleanName(h.name), lvl: clamp(Number(h.lvl) | 0, 1, 99), tank, lo: cleanLoadout(h.lo), cos: cleanCos(h.cos), slot: -1, ready: false, q: [], last: newCmd(), alive: this.t, rtt: 60, pingAt: 0, idle: 0, msgs: 0, msgT: 0, team: -1, lostAt: 0, lagS: 0, act: 0, teamT: -99 };
    this.players.push(p);
    const m = this.match;
    if (m && m.phase !== "over") {
      const back = this.lost.findIndex((l) => l.pid === pid);
      const old = back >= 0 ? m.tanks[this.lost[back].slot] : null;
      if (old && old.pid === pid) {
        this.lost.splice(back, 1);
        p.slot = old.slot;
        old.brain = null;
        old.name = p.name;
        p.ready = false;
      } else this.seat(p);
      this.welcome(p);
      this.roster();
    }
    this.o.onChange?.();
    return p;
  }
  /** a newcomer takes over the seat of a bot on the side with fewer people */
  seat(p) {
    const m = this.match;
    let team = this.coop ? 0 : -1;
    if (m.teams && !this.coop) {
      const h = [0, 0];
      for (const t2 of m.tanks) if (t2 && t2.human) h[t2.team]++;
      team = h[0] === h[1] ? m.score[0] <= m.score[1] ? 0 : 1 : h[0] < h[1] ? 0 : 1;
    }
    const bots = m.tanks.filter((t2) => t2 && !t2.human && !t2.pid && !t2.robot && (team < 0 || t2.team === team));
    if (bots.length && m.tanks.filter((t2) => t2 && !t2.robot).length >= this.o.fill || !m.tanks.includes(null)) {
      const b = bots.sort((a, c) => (a.alive ? 1 : 0) - (c.alive ? 1 : 0) || a.stats.score - c.stats.score)[0];
      if (b) m.remove(b.slot);
      else if (this.lost.length) {
        const own = this.lost.findIndex((l2) => team < 0 || m.tanks[l2.slot]?.team === team), l = this.lost.splice(Math.max(0, own), 1)[0], o = m.tanks[l.slot];
        if (o && o.pid === l.pid) {
          if (m.teams) team = o.team;
          m.remove(l.slot);
        }
      }
    }
    p.slot = m.add(this.initOf(p), team);
    const t = m.tanks[p.slot];
    if (t) p.team = m.teams ? t.team : -1;
    if (t && !t.out) t.dead = 1e9;
  }
  /** change sides: takes the seat of a bot over there, a bot fills the old one */
  swap(p) {
    const m = this.match, t = m.tanks[p.slot];
    if (!t || !m.teams || this.coop || this.o.mode === "range" || m.phase === "over" || this.t - p.teamT < 6) return;
    const to = 1 - t.team, there = m.tanks.filter((q) => q && q.team === to);
    if (there.filter((q) => q.human).length >= MODES[this.o.mode].seats / 2) return;
    p.teamT = this.t;
    const b = there.filter((q) => !q.human && !q.pid).sort((a, c) => a.stats.score - c.stats.score)[0];
    const st = t.stats;
    m.remove(t.slot);
    if (b) m.remove(b.slot);
    p.slot = m.add(this.initOf(p), to);
    const n = m.tanks[p.slot];
    n.stats = st;
    n.dead = 1e9;
    p.team = to;
    p.ready = false;
    p.q = [];
    this.fill();
    this.welcome(p);
    this.roster();
  }
  leave(conn) {
    const i = this.players.findIndex((p2) => p2.conn === conn);
    if (i < 0) return;
    const p = this.players[i];
    this.players.splice(i, 1);
    const m = this.match, t = m && p.slot >= 0 ? m.tanks[p.slot] : null;
    if (m && t && t.pid === p.pid) {
      if (m.phase === "live" && !this.o.solo) {
        p.lostAt = this.t;
        this.lost.push(p);
        if (!t.brain) t.brain = new BotBrain(m, t, 1);
        if (t.dead > 100 && !t.out) t.dead = 2;
      } else {
        m.remove(p.slot);
        this.fill();
      }
      this.roster();
    }
    this.o.onChange?.();
  }
  message(conn, b) {
    const p = this.players.find((q) => q.conn === conn);
    if (!p || !b.byteLength) return;
    if (this.t - p.msgT > 1) {
      p.msgT = this.t;
      p.msgs = 0;
    }
    if (++p.msgs > 140) {
      conn.close(4003, "flood");
      this.leave(conn);
      return;
    }
    const ty = new Uint8Array(b)[0];
    p.alive = this.t;
    if (ty === C_INPUT) {
      for (let o = 0; o + INPUT_SIZE <= b.byteLength && o < INPUT_SIZE * 4; o += INPUT_SIZE) {
        const c = newCmd();
        if (decInput(b, c, o)) {
          if (Math.abs(c.thr) + Math.abs(c.str) > 0.1 || c.fire || Math.abs(c.aim[0] - p.last.aim[0]) > 0.5) p.act = this.t;
          p.q.push(c);
          if (p.q.length > 12) p.q.splice(0, p.q.length - 6);
        }
      }
      return;
    }
    if (ty !== C_JSON) return;
    let j;
    try {
      j = readJson(b);
    } catch {
      return;
    }
    const m = this.match, t = m && p.slot >= 0 ? m.tanks[p.slot] : null;
    switch (j?.t) {
      case "ping":
        conn.send(jsonMsg(S_JSON, { t: "pong", c: j.c, k: m?.tick ?? 0 }));
        if (Number.isFinite(j.r)) p.rtt = clamp(j.r, 0, 600);
        break;
      case "ready":
      case "tank":
        if (TANK_IDS.includes(j.tank)) {
          p.tank = j.tank;
          p.lo = cleanLoadout(j.lo);
          if (j.cos) p.cos = cleanCos(j.cos);
          if (t) {
            t.next = p.tank;
            t.nlo = cleanLoadout(p.lo);
            t.cos = p.cos;
          }
        }
        if (t && Number.isFinite(j.at)) t.nextSpawn = clamp(j.at | 0, -1, 4);
        if (j.t === "ready" && t && !p.ready) {
          p.ready = true;
          p.act = this.t;
          if (!t.alive && !t.out) t.dead = 0.05;
        }
        break;
      case "chat": {
        const n = Number(j.n) | 0;
        if (n >= 0 && n < 12 && t) this.cast({ t: "chat", s: t.slot, n, p: Array.isArray(j.p) ? [Number(j.p[0]) || 0, Number(j.p[1]) || 0] : void 0 }, m.teams ? t.team : -1);
        break;
      }
      case "team":
        if (m) this.swap(p);
        break;
      case "vote":
        if (this.choices.includes(j.m)) {
          this.votes.set(p.pid, j.m);
          this.cast({ t: "votes", v: this.tally() });
        }
        break;
      case "dummy":
        if (this.o.mode === "range" && m) this.dummies(m, j.k);
        break;
      case "heal":
        if (this.o.mode === "range" && t) {
          t.hp = t.d.hp;
          t.era = t.d.era;
        }
        break;
      case "tech":
        if (this.o.mode === "range" && t?.alive && m && Number.isInteger(j.k) && j.k > 0 && j.k < KN) {
          m.tech.give(t, j.k);
          t.techCd = 0;
        }
        break;
    }
  }
  tally() {
    const c = {};
    for (const v of this.votes.values()) c[v] = (c[v] || 0) + 1;
    return c;
  }
  cast(o, team = -1) {
    const u = jsonMsg(S_JSON, o);
    for (const p of this.players) if (team < 0 || this.match?.tanks[p.slot]?.team === team) this.tx(p, u);
  }
  tx(p, u) {
    try {
      p.conn.send(u);
    } catch {
    }
  }
  roster() {
    if (this.match) this.cast({ t: "roster", r: rosterOf(this.match) });
  }
  welcome(p) {
    const m = this.match;
    this.tx(p, jsonMsg(S_JSON, { t: "match", v: PROTO, slot: p.slot, map: this.map, mode: this.o.mode, code: this.o.code, open: this.o.open, solo: !!this.o.solo, round: this.roundN, r: rosterOf(m), props: m.props, wrecks: m.wrecks.map((k) => ({ ...k })), smokes: m.smokes, now: m.time(), pid: p.pid, sci: m.tech.on, tech: m.tech.now(), game: m.game?.info?.() }));
  }
  /** target dummies for the proving ground */
  dummies(m, k) {
    for (const t of [...m.tanks]) if (t && !t.human) m.remove(t.slot);
    const list = (Array.isArray(k) ? k : []).slice(0, 8);
    for (const d of list) {
      const s = m.add({ pid: "", name: "Target", bot: true, skill: 0, tank: TANK_IDS.includes(d.k) ? d.k : "warden", lo: cleanLoadout(d.lo), cos: [0, 3, 0, 0, 0, 0], lvl: 1 }, 1);
      const t = m.tanks[s];
      if (!t) continue;
      const L = m.w.half - 10;
      t.home = { x: clamp(Number(d.x) || 0, -L, L), z: clamp(Number(d.z) || 0, -L, L), yaw: Number(d.yaw) || 0 };
      m.spawn(t);
    }
    this.roster();
  }
  // ---- clock -----------------------------------------------------------------------
  /** call often with elapsed seconds; runs whole ticks */
  advance(sec) {
    this.t += sec;
    if (!this.match || this.busy) return;
    this.acc = Math.min(this.acc + sec, 0.35);
    while (this.acc >= DT) {
      this.acc -= DT;
      this.stepOnce();
      if (!this.match || this.busy) {
        this.acc = 0;
        return;
      }
    }
  }
  stepOnce() {
    const m = this.match;
    for (const p of this.players) {
      const t = m.tanks[p.slot];
      if (!t || t.pid !== p.pid) continue;
      if (!p.ready) {
        p.q.length = 0;
        continue;
      }
      let c = p.q.shift();
      if (p.q.length > 3) {
        const n = p.q.shift();
        if (c) {
          n.fire ||= c.fire;
          n.smoke ||= c.smoke;
          n.repair ||= c.repair;
          n.special ||= c.special;
          n.support ||= c.support;
          n.tech ||= c.tech;
        }
        c = n;
      }
      if (c) {
        p.last = c;
        t.ack = c.seq;
        const lag = clamp(m.tick - c.view, 0, this.o.maxLag ?? 9);
        p.lagS += (lag - p.lagS) * 0.2;
        t.lag = p.lagS;
      } else {
        c = p.last;
        c.smoke = c.repair = c.special = c.support = c.tech = false;
      }
      const k = t.cmd;
      k.thr = c.thr;
      k.str = c.str;
      k.brake = c.brake;
      k.fire = c.fire;
      k.aim = [c.aim[0], c.aim[1], c.aim[2]];
      k.ammo = c.ammo;
      k.smoke = c.smoke;
      k.repair = c.repair;
      k.special = c.special;
      k.support = c.support;
      k.tech = c.tech;
      k.seq = c.seq;
      k.view = c.view;
      if (!this.o.solo && this.t - p.act > 150 && m.phase === "live") {
        this.tx(p, jsonMsg(S_JSON, { t: "err", m: "idle" }));
        p.conn.close(4004, "idle");
        this.leave(p.conn);
        return;
      }
    }
    const roster = m.tanks.map((t) => t?.tank).join();
    m.step();
    if (m.events.some((e) => e.e === "robot") || m.events.some((e) => e.e === "spawn" || e.e === "join" || e.e === "leave") && m.tanks.map((t) => t?.tank).join() !== roster) this.roster();
    for (let i = this.lost.length - 1; i >= 0; i--) {
      const l = this.lost[i];
      if (this.t - l.lostAt > 60) {
        this.lost.splice(i, 1);
        const t = m.tanks[l.slot];
        if (t && t.pid === l.pid) {
          t.human = false;
          t.pid = "";
        }
      }
    }
    for (const p of this.players) if (!p.conn.mesh) this.tx(p, encSnap(m, p.slot));
    this.o.onTick?.();
    this.boardT += DT;
    if (this.boardT > (this.o.boardEvery ?? 0.5)) {
      this.boardT = 0;
      this.cast({ t: "board", b: boardOf(m) });
    }
    if (m.phase === "over" && !this.over) {
      this.over = this.t;
      const L = this.rng.shuffle(this.o.maps.filter((x) => x !== this.map));
      this.choices = this.o.map ? [this.map] : [...L.slice(0, 2), this.map];
      const res = { t: "result", w: m.winner, b: boardOf(m), stats: m.tanks.map((t) => t ? { ...t.stats, team: t.team, dmg: Math.round(t.stats.dmg), block: Math.round(t.stats.block), score: Math.round(t.stats.score) } : null), choices: this.choices, next: 16, len: Math.round(m.clock) };
      this.cast(res);
      this.o.onChange?.();
    }
    if (this.over && this.t - this.over > (this.o.solo ? 1e9 : 16)) {
      const c = this.tally();
      const best = this.choices.slice().sort((a, b) => (c[b] || 0) - (c[a] || 0))[0];
      void this.start(best);
    }
  }
  /** solo host: go again right away */
  again(map) {
    return this.start(map);
  }
};

// src/server/lobby.ts
var CODE = /^[A-Z0-9]{4,6}$/;
var ABC = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
var newCode = () => Array.from({ length: 5 }, () => ABC[Math.floor(Math.random() * ABC.length)]).join("");
function want(q) {
  const m = q.get("mode"), map = q.get("map") || "", s = Number(q.get("skill")), mode = m && Object.hasOwn(MODES, m) && m !== "range" ? m : "conquest";
  return { mode, map: fits(mode, map), skill: s >= 0 && s <= 3 ? Math.floor(s) : 1, open: q.get("open") === "1", join: q.get("join") === "1", sci: q.get("sci") !== "0" };
}
var setup = (w2) => ({ mode: w2.mode, maps: turns(w2.mode), map: w2.map, bots: 1, skill: w2.skill, fill: MODES[w2.mode].fill, open: w2.open, sci: w2.sci });
var same = (a, b, n) => a.open && a.mode === b.mode && a.sci === b.sci && (!b.map || a.map === b.map) && n < MODES[a.mode].seats;
var Maps = class {
  constructor(get) {
    this.get = get;
  }
  get;
  c = /* @__PURE__ */ new Map();
  async world(id) {
    let p = this.c.get(id);
    if (!p) {
      p = loadMap(id, this.get);
      this.c.set(id, p);
      p.catch(() => this.c.delete(id));
    }
    const m = await p;
    return new World(m.info, m.heights);
  }
};

// src/server/seat.ts
var HX = /^\/hx\/([A-Z0-9]{4,6})(?:\/([a-z0-9]{20})\/([spu]))?$/i;
var BODY = 65536;
var NONE = new Uint8Array(0);
var glue = (l) => {
  if (l.length === 1) return l[0];
  let n = 0;
  for (const b of l) n += b.length;
  const u = new Uint8Array(n);
  n = 0;
  for (const b of l) {
    u.set(b, n);
    n += b.length;
  }
  return u;
};
var wrap2 = (d) => {
  const u = new Uint8Array(4 + d.length);
  new DataView(u.buffer).setUint32(0, d.length, true);
  u.set(d, 4);
  return u;
};
var Seat = class {
  /** every: milliseconds between two answers of the second kind */
  constructor(every) {
    this.every = every;
  }
  every;
  id = Array.from({ length: 20 }, () => "abcdefghijkmnpqrstuvwxyz23456789"[Math.floor(Math.random() * 32)]).join("");
  /** taken out of the list by the server */
  gone = false;
  onmsg = () => {
  };
  onleave = () => {
  };
  q = [];
  size = 0;
  pipe = null;
  sure = false;
  ended = 0;
  seen = Date.now();
  wrote = 0;
  /* next request from the player, and those that came too early */
  up = 1;
  early = /* @__PURE__ */ new Map();
  /* next answer, the last ones, and the requests that wait for one */
  down = 1;
  sent = /* @__PURE__ */ new Map();
  waits = /* @__PURE__ */ new Map();
  at = 0;
  timer = null;
  conn = { send: (d) => this.push(wrap2(d)), close: (c, w2) => {
    if (this.ended) return;
    const t = new TextEncoder().encode((w2 ?? "").slice(0, 60)), u = new Uint8Array(6 + t.length), v = new DataView(u.buffer);
    v.setUint32(0, 4294967295, true);
    v.setUint16(4, c ?? 1e3, true);
    u.set(t, 6);
    this.push(u);
    this.ended = Date.now();
    this.pipe?.end();
    this.answer(true);
  } };
  push(f) {
    if (this.gone || this.ended) return;
    if (this.pipe) {
      this.pipe.write(f);
      this.wrote = Date.now();
      if (this.sure) return;
    }
    this.q.push(f);
    this.size += f.length;
    if (this.size > 1 << 20) {
      this.leave();
      return;
    }
    this.answer();
  }
  /** the endless answer; it starts with empty messages, because some networks collect the first kilobytes */
  stream(p) {
    this.seen = this.wrote = Date.now();
    const o = this.pipe;
    this.pipe = p;
    o?.end();
    p.write(new Uint8Array(2048));
    if (this.q.length) p.write(glue(this.q));
    if (this.ended) p.end();
  }
  cut(p) {
    if (!p || this.pipe === p) this.pipe = null;
  }
  /** request n of the player with everything he did since the last one */
  post(n, b, sure = false) {
    this.seen = Date.now();
    if (sure && !this.sure) {
      this.sure = true;
      this.q = [];
      this.size = 0;
    }
    if (n > this.up && n < this.up + 16) this.early.set(n, b);
    if (n !== this.up) return;
    for (let x = b; x; x = this.early.get(this.up)) {
      this.early.delete(this.up);
      this.up++;
      this.read(x);
    }
  }
  read(b) {
    const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
    for (let o = 0; o + 4 <= b.length && !this.gone; ) {
      const n = v.getUint32(o, true);
      o += 4;
      if (!n) continue;
      if (n > 8192 || o + n > b.length) return;
      this.onmsg(b.slice(o, o + n).buffer);
      o += n;
    }
  }
  /** answer n; the same number again gives the same answer */
  poll(n) {
    this.seen = Date.now();
    if (this.pipe) {
      const p = this.pipe;
      this.pipe = null;
      p.end();
    }
    const o = this.sent.get(n);
    if (o) return Promise.resolve(o);
    if (n < this.down || n > this.down + 8 || this.gone) return Promise.resolve(NONE);
    return new Promise((go) => {
      this.waits.get(n)?.go(NONE);
      this.waits.set(n, { go, t: Date.now() });
      this.answer(!!this.ended);
    });
  }
  answer(now = false) {
    const w2 = this.waits.get(this.down);
    if (!w2 || !this.q.length && !now) return;
    const t = Date.now(), left = this.at + this.every - t;
    if (left > 1 && !now) {
      this.timer ??= setTimeout(() => {
        this.timer = null;
        this.answer();
      }, left);
      return;
    }
    const b = this.q.length ? glue(this.q) : NONE;
    this.q = [];
    this.size = 0;
    this.at = t;
    this.waits.delete(this.down);
    this.sent.set(this.down, b);
    this.sent.delete(this.down - 8);
    this.down++;
    w2.go(b);
  }
  /** call about once a second */
  tick() {
    const t = Date.now();
    if (this.gone) return;
    if (t - this.seen > 12e3 || this.ended && t - this.ended > 4e3) {
      this.leave();
      return;
    }
    if (this.pipe && t - this.wrote > 900) {
      this.pipe.write(new Uint8Array(4));
      this.wrote = t;
    }
    const w2 = this.waits.get(this.down);
    if (w2 && t - w2.t > 8e3) this.answer(true);
  }
  leave() {
    if (this.gone) return;
    this.gone = true;
    if (this.timer) clearTimeout(this.timer);
    this.pipe?.end();
    this.pipe = null;
    for (const w2 of this.waits.values()) w2.go(NONE);
    this.waits.clear();
    this.onleave();
  }
};

// src/server/cloudflare.ts
var HALL = "HALL";
var json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store" } });
var maps = null;
var Room2 = class extends DurableObject {
  battle = null;
  w = null;
  timer = 0;
  last = 0;
  told = 0;
  idle = 0;
  opening = null;
  hall = /* @__PURE__ */ new Map();
  code = "";
  async fetch(req) {
    const u = new URL(req.url);
    if (u.pathname === "/quick") return json({ code: this.pick(want(u.searchParams)) });
    if (u.pathname === "/tell") {
      const s = await req.json();
      if (s.n > 0) this.hall.set(s.code, { ...s, t: Date.now() });
      else this.hall.delete(s.code);
      return json({});
    }
    if (u.pathname === "/status") {
      const now = Date.now(), l = [...this.hall.values()].filter((s) => now - s.t < 2e4);
      return json({ players: l.reduce((a, s) => a + s.n, 0), rooms: l.map((s) => ({ code: s.w.open ? s.code : "-----", mode: s.w.mode, players: s.n, open: s.w.open })) });
    }
    const x = HX.exec(u.pathname);
    if (x) return this.web(req, x, u.searchParams);
    const code = u.pathname.split("/").pop();
    this.code = code;
    const pair = new globalThis.WebSocketPair(), ws = pair[1];
    ws.accept();
    try {
      ws.binaryType = "arraybuffer";
    } catch {
    }
    this.join(ws, code, want(u.searchParams));
    return new Response(null, { status: 101, webSocket: pair[0] });
  }
  /** the fullest fitting public battle, or a new code */
  pick(w2) {
    const now = Date.now();
    let b = null, bs = -1;
    for (const [c, s] of this.hall) {
      if (now - s.t > 2e4) {
        this.hall.delete(c);
        continue;
      }
      if (!same(s.w, w2, s.n)) continue;
      const q = s.n + (s.w.skill === w2.skill ? 0.5 : 0) - (s.over ? 0.25 : 0);
      if (q > bs) {
        bs = q;
        b = s;
      }
    }
    if (b) {
      b.n++;
      return b.code;
    }
    const code = newCode();
    this.hall.set(code, { code, w: { ...w2, open: true }, n: 1, over: false, t: now });
    return code;
  }
  /** what a player says first, whichever way he comes */
  visitor(conn, code, w2) {
    let joined = false, busy = false;
    const say = (m, c) => {
      conn.send(jsonMsg(S_JSON, { t: "err", m }));
      conn.close(c, m);
    };
    return {
      msg: async (b) => {
        if (b.byteLength > 8192) return conn.close(1009, "too long");
        if (joined) {
          this.battle?.message(conn, b);
          return;
        }
        if (busy) return;
        busy = true;
        try {
          if (new Uint8Array(b)[0] !== C_JSON) return conn.close(1002, "protocol");
          const h = readJson(b);
          if (h?.t !== "hello") return conn.close(1002, "protocol");
          const r = CODE.test(code) ? await this.open(code, w2) : null;
          if (!r) return say("noroom", 4005);
          if (r.join(conn, h)) {
            joined = true;
            this.idle = 0;
            this.run();
            this.tell();
          }
        } catch (x) {
          console.error("join failed", x);
          conn.close(1011, "server error");
        } finally {
          busy = false;
        }
      },
      gone: () => {
        if (joined) {
          joined = false;
          this.battle?.leave(conn);
          this.tell();
        }
      }
    };
  }
  join(ws, code, w2) {
    const conn = { send: (d) => {
      try {
        ws.send(d);
      } catch {
      }
    }, close: (c, y) => {
      try {
        ws.close(c ?? 1e3, y);
      } catch {
      }
    } }, v = this.visitor(conn, code, w2);
    ws.addEventListener("message", async (e) => {
      let b = e.data;
      if (typeof b === "string") return;
      if (!(b instanceof ArrayBuffer)) b = await b.arrayBuffer();
      void v.msg(b);
    });
    ws.addEventListener("close", () => {
      v.gone();
      conn.close(1e3, "bye");
    });
    ws.addEventListener("error", v.gone);
  }
  // ---- players without WebSocket (seat.ts)
  seats = /* @__PURE__ */ new Map();
  beat = 0;
  async web(req, x, q) {
    const no = { "cache-control": "no-store, no-transform" }, n = Number(q.get("n")) | 0;
    let b = new Uint8Array(0);
    if (req.method === "POST") {
      if (Number(req.headers.get("content-length")) > BODY) return new Response("too much", { status: 413 });
      b = new Uint8Array(await req.arrayBuffer());
      if (b.length > BODY) return new Response("too much", { status: 413 });
    } else if (x[3] !== "s" || req.method !== "GET") return new Response("method not allowed", { status: 405 });
    if (!x[2]) {
      if (this.seats.size > 40) return new Response("too many", { status: 429 });
      this.code = x[1].toUpperCase();
      const s2 = new Seat(100), v = this.visitor(s2.conn, this.code, want(q));
      s2.onmsg = (d) => void v.msg(d);
      s2.onleave = v.gone;
      this.seats.set(s2.id, s2);
      if (!this.beat) this.beat = setInterval(() => {
        for (const s3 of this.seats.values()) {
          s3.tick();
          if (s3.gone) this.seats.delete(s3.id);
        }
        if (!this.seats.size) {
          clearInterval(this.beat);
          this.beat = 0;
        }
      }, 1e3);
      void v.msg(b.slice().buffer);
      return json({ id: s2.id });
    }
    const s = this.seats.get(x[2]);
    if (!s || s.gone) return new Response("gone", { status: 410, headers: no });
    if (x[3] === "s") {
      let p;
      const body = new ReadableStream({ start: (c) => {
        p = { write: (d) => {
          try {
            if ((c.desiredSize ?? 0) > -(1 << 20)) c.enqueue(d);
          } catch {
          }
        }, end: () => {
          try {
            c.close();
          } catch {
          }
        } };
        s.stream(p);
      }, cancel: () => s.cut(p) }, new ByteLengthQueuingStrategy({ highWaterMark: 65536 }));
      return new Response(body, { headers: { "content-type": "application/octet-stream", "x-accel-buffering": "no", ...no } });
    }
    if (x[3] === "p") {
      s.post(Number(q.get("u")) | 0, b);
      return new Response(await s.poll(n), { headers: { "content-type": "application/octet-stream", ...no } });
    }
    s.post(n, b, q.get("s") === "1");
    if (q.get("bye") === "1") {
      s.leave();
      this.seats.delete(s.id);
    }
    return new Response(null, { status: 200, headers: no });
  }
  open(code, w2) {
    if (this.battle) return Promise.resolve(this.battle);
    if (this.opening) return this.opening;
    if (w2.join) return Promise.resolve(null);
    this.w = w2;
    const M2 = maps ??= new Maps(async (p) => {
      const r = await this.env.ASSETS.fetch("https://assets.local/assets/" + p);
      if (!r.ok) throw new Error(`${p}: ${r.status}`);
      return r.arrayBuffer();
    });
    const b = new Room({ code, ...setup(w2), load: (id) => M2.world(id), seed: Math.floor(Math.random() * 2 ** 31) });
    return this.opening = b.start(w2.map).then(() => {
      this.battle = b;
      this.opening = null;
      return b;
    }, (e) => {
      this.opening = null;
      throw e;
    });
  }
  /** the clock only runs while somebody is here; afterwards the object can be unloaded */
  run() {
    if (this.timer) return;
    this.last = Date.now();
    this.timer = setInterval(() => {
      const n = Date.now(), d = Math.min(0.5, Math.max(0, n - this.last) / 1e3);
      this.last = n;
      const b = this.battle;
      if (!b) return;
      if (!b.count) {
        this.idle += d;
        if (this.idle > 45) {
          clearInterval(this.timer);
          this.timer = 0;
          this.battle = null;
        }
        return;
      }
      this.idle = 0;
      try {
        b.advance(d);
      } catch (e) {
        console.error("battle failed", e);
        for (const p of [...b.players]) p.conn.close(1011, "server error");
        clearInterval(this.timer);
        this.timer = 0;
        this.battle = null;
        this.tell();
        return;
      }
      if (n - this.told > 6e3) this.tell();
    }, 8);
  }
  tell() {
    const b = this.battle, w2 = this.w;
    if (!w2) return;
    this.told = Date.now();
    const s = { code: this.code, w: w2, n: b?.count ?? 0, over: !!b?.over, t: 0 };
    void this.env.ROOMS.get(this.env.ROOMS.idFromName(HALL)).fetch("https://hall/tell", { method: "POST", body: JSON.stringify(s) }).catch(() => {
    });
  }
};
var cloudflare_default = {
  async fetch(req, env) {
    const u = new URL(req.url), hall = () => env.ROOMS.get(env.ROOMS.idFromName(HALL));
    if (u.pathname === "/api/quick") return hall().fetch("https://hall/quick" + u.search);
    if (u.pathname === "/api/status") return hall().fetch("https://hall/status");
    if (u.pathname === "/net.json") return json({ online: true, pack: 2 });
    const m = /^\/ws\/([A-Za-z0-9]{4,6})$/.exec(u.pathname);
    if (m) {
      if (req.headers.get("Upgrade") !== "websocket") return new Response("expected a websocket", { status: 426 });
      const code = m[1].toUpperCase();
      if (code === HALL) return new Response("not found", { status: 404 });
      const to = new URL(req.url);
      to.pathname = "/ws/" + code;
      return env.ROOMS.get(env.ROOMS.idFromName(code)).fetch(new Request(to, req));
    }
    const x = HX.exec(u.pathname);
    if (x) {
      const code = x[1].toUpperCase();
      if (code === HALL) return new Response("not found", { status: 404 });
      return env.ROOMS.get(env.ROOMS.idFromName(code)).fetch(req);
    }
    return env.ASSETS.fetch(req);
  }
};
export {
  Room2 as Room,
  cloudflare_default as default
};
