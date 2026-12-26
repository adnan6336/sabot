import hulls from './data/hulls.json';
import { DEG } from './math';

export type TankId = 'warden' | 'borzoi' | 'rampart' | 'specter' | 'kestrel' | 'jackal' | 'viper' | 'halberd';
export const TANK_IDS: TankId[] = ['warden', 'borzoi', 'rampart', 'specter', 'kestrel', 'jackal', 'viper', 'halberd'];
export type AmmoKind = 'AP' | 'HEAT' | 'HE' | 'ATGM';
export interface Ammo { kind: AmmoKind; name: string; pen: number; pen800: number; dmg: number; vel: number; splash: number; note: string }
export type Special = 'overwatch' | 'surge' | 'bulwark' | 'ghost' | 'recon' | 'sprint' | 'atgm' | 'siege';
export const SPECIAL: Record<Special, { name: string; desc: string; dur: number; cd: number }> = {
  overwatch: { name: 'Overwatch', desc: 'Fire control locks in: half the spread and twice the settling speed.', dur: 8, cd: 32 },
  surge: { name: 'Loader surge', desc: 'The autoloader overdrives: 40% faster reload.', dur: 11, cd: 36 },
  bulwark: { name: 'Bulwark', desc: 'Brace for impact: 35% less damage, modules cannot break, slower drive.', dur: 7, cd: 38 },
  ghost: { name: 'Ghost', desc: 'Drop off enemy sensors and the minimap until you fire.', dur: 11, cd: 36 },
  recon: { name: 'Recon sweep', desc: 'Mast radar shows your team every enemy around you, even behind walls.', dur: 7, cd: 34 },
  sprint: { name: 'Overboost', desc: 'All power to the wheels: big burst of speed and grip.', dur: 6, cd: 26 },
  atgm: { name: 'Missile', desc: 'Launch a guided top-attack missile. Keep the sight on target.', dur: 0, cd: 13 },
  siege: { name: 'Siege stance', desc: 'Dig in: 28% faster reload, pinpoint accuracy, wider gun arc. You cannot drive.', dur: 60, cd: 3 },
};
export interface TankSpec {
  id: TankId; code: string; name: string; cls: 'Battle tank' | 'Heavy' | 'Light' | 'Tank destroyer' | 'Fighting vehicle'; role: string; blurb: string;
  hp: number; mass: number; vF: number; vR: number; acc: number; vk: number; turn: number; grip: number;
  turret: number; elevRate: number; dep: number; elev: number; arc: number; // rad/s, rad ; arc = half traverse, PI = full
  reload: number; mag: number; rof: number; disp: number; aim: number; bMove: number; bTurn: number; bTur: number; bFire: number;
  ammo: Ammo[]; view: number; sig: number; smoke: number; special: Special; price: number; level: number; stars: [number, number, number, number];
}
const am = (kind: AmmoKind, name: string, pen: number, pen800: number, dmg: number, vel: number, splash: number, note: string): Ammo => ({ kind, name, pen, pen800, dmg, vel, splash, note });
const AP = 'Fast long-rod penetrator. Best all-round choice against armour.', HT = 'Shaped charge. Deep penetration at any range, but reactive armour, side skirts and active protection stop it.', HE = 'High explosive. Always hurts light armour, breaks tracks and damages everything near the blast.';
const S = (o: Omit<TankSpec, 'turn' | 'turret' | 'elevRate' | 'dep' | 'elev' | 'arc'> & { turn: number; turret: number; elevRate: number; dep: number; elev: number; arc?: number }): TankSpec => ({ ...o, turn: o.turn * DEG, turret: o.turret * DEG, elevRate: o.elevRate * DEG, dep: o.dep * DEG, elev: o.elev * DEG, arc: o.arc ? o.arc * DEG : Math.PI });

export const TANKS: Record<TankId, TankSpec> = {
  warden: S({ id: 'warden', code: 'MBT-7', name: 'Warden', cls: 'Battle tank', role: 'All-rounder', blurb: 'Strong turret, good gun depression and honest speed. If you are unsure, take the Warden and fight from a ridge.',
    hp: 2500, mass: 62, vF: 18.6, vR: 8.6, acc: 4.6, vk: 5.2, turn: 45, grip: 10, turret: 42, elevRate: 28, dep: 9, elev: 20, reload: 6.6, mag: 1, rof: 0, disp: 1.9, aim: 1.5, bMove: 5.2, bTurn: 4.4, bTur: 2.6, bFire: 6.5,
    ammo: [am('AP', 'M338 sabot', 700, 640, 480, 1150, 0, AP), am('HEAT', 'MP-T shaped charge', 820, 820, 550, 780, 1.6, HT), am('HE', 'HE-FRAG', 75, 75, 700, 640, 6, HE)], view: 380, sig: 1, smoke: 2, special: 'overwatch', price: 0, level: 1, stars: [4, 4, 3, 4] }),
  borzoi: S({ id: 'borzoi', code: 'MBT-90', name: 'Borzoi', cls: 'Battle tank', role: 'Low-profile brawler', blurb: 'Barely two metres tall and wrapped in reactive bricks. Hard to hit, slow to back out. Commit to the fight.',
    hp: 2350, mass: 48, vF: 18.0, vR: 5.2, acc: 5.0, vk: 5.2, turn: 46, grip: 10, turret: 40, elevRate: 24, dep: 5.5, elev: 16, reload: 6.3, mag: 1, rof: 0, disp: 2.1, aim: 1.7, bMove: 5.4, bTurn: 4.6, bTur: 2.8, bFire: 6.8,
    ammo: [am('AP', '3BM sabot', 715, 650, 470, 1200, 0, AP), am('HEAT', '3BK shaped charge', 850, 850, 560, 800, 1.6, HT), am('HE', '3OF HE-FRAG', 75, 75, 760, 640, 6.4, HE)], view: 350, sig: .86, smoke: 2, special: 'surge', price: 0, level: 1, stars: [4, 4, 3, 4] }),
  kestrel: S({ id: 'kestrel', code: 'LT-5', name: 'Kestrel', cls: 'Light', role: 'Scout and flanker', blurb: 'The eyes of the team. Never trade shots head on: find a flank, put two rounds in the engine and vanish.',
    hp: 1890, mass: 28, vF: 22.5, vR: 12.5, acc: 7.0, vk: 6.0, turn: 62, grip: 11, turret: 60, elevRate: 34, dep: 10, elev: 22, reload: 4.6, mag: 1, rof: 0, disp: 2.0, aim: 1.25, bMove: 3.6, bTurn: 3.4, bTur: 2.0, bFire: 5.4,
    ammo: [am('AP', 'M900 sabot', 570, 515, 345, 1150, 0, AP), am('HEAT', 'M456 shaped charge', 660, 660, 395, 800, 1.4, HT), am('HE', 'HE plugged', 60, 60, 490, 640, 5, HE)], view: 450, sig: .78, smoke: 3, special: 'recon', price: 0, level: 1, stars: [3, 1, 5, 4] }),
  rampart: S({ id: 'rampart', code: 'HBT-1', name: 'Rampart', cls: 'Heavy', role: 'Breakthrough', blurb: 'Seventy-eight tonnes of layered plate behind a 130 mm gun. Lead the push, angle the hull and let them bounce.',
    hp: 2840, mass: 78, vF: 13.8, vR: 6.2, acc: 3.6, vk: 4.4, turn: 33, grip: 11, turret: 30, elevRate: 20, dep: 8, elev: 18, reload: 9.2, mag: 1, rof: 0, disp: 2.0, aim: 2.0, bMove: 6.0, bTurn: 5.0, bTur: 3.4, bFire: 7.6,
    ammo: [am('AP', '130 mm sabot', 800, 735, 610, 1180, 0, AP), am('HEAT', '130 mm shaped charge', 900, 900, 690, 760, 1.8, HT), am('HE', '130 mm HE', 90, 90, 900, 620, 7, HE)], view: 340, sig: 1.15, smoke: 2, special: 'bulwark', price: 2600, level: 3, stars: [5, 5, 1, 3] }),
  jackal: S({ id: 'jackal', code: 'WTD-8', name: 'Jackal', cls: 'Tank destroyer', role: 'Hit and run', blurb: 'Eight wheels and a full-size 120 mm gun. Reaches the best position first and leaves before the reply lands.',
    hp: 1910, mass: 27, vF: 26, vR: 11, acc: 6.4, vk: 7.0, turn: 40, grip: 8, turret: 44, elevRate: 28, dep: 8, elev: 20, reload: 6.2, mag: 1, rof: 0, disp: 1.9, aim: 1.5, bMove: 5.4, bTurn: 4.6, bTur: 2.6, bFire: 8.0,
    ammo: [am('AP', 'M338 sabot', 690, 630, 465, 1150, 0, AP), am('HEAT', 'MP-T shaped charge', 800, 800, 540, 780, 1.6, HT), am('HE', 'HE-FRAG', 75, 75, 690, 640, 6, HE)], view: 420, sig: .92, smoke: 2, special: 'sprint', price: 3400, level: 5, stars: [4, 1, 5, 4] }),
  viper: S({ id: 'viper', code: 'IFV-40', name: 'Viper', cls: 'Fighting vehicle', role: 'Skirmisher', blurb: 'A 40 mm autocannon that shreds flanks and strips reactive armour, plus a top-attack missile for the big targets.',
    hp: 2270, mass: 40, vF: 20, vR: 9.5, acc: 5.6, vk: 5.4, turn: 52, grip: 10, turret: 66, elevRate: 44, dep: 10, elev: 42, reload: 4.4, mag: 12, rof: .21, disp: 2.6, aim: 1.0, bMove: 2.8, bTurn: 2.4, bTur: 1.6, bFire: .55,
    ammo: [am('AP', '40 mm sabot', 215, 175, 71, 1250, 0, 'Punches through sides and rears. Useless against frontal armour.'), am('HE', '40 mm airburst', 40, 40, 54, 900, 2.2, 'Small blasts that strip reactive armour, break tracks and ignore angles.')], view: 410, sig: .95, smoke: 2, special: 'atgm', price: 4200, level: 7, stars: [4, 2, 4, 4] }),
  specter: S({ id: 'specter', code: 'XM-14', name: 'Specter', cls: 'Battle tank', role: 'Ambusher', blurb: 'Unmanned turret, faceted hull, crew sealed in the nose. Enemies lose you at half the usual distance.',
    hp: 2250, mass: 52, vF: 19.6, vR: 9.2, acc: 5.1, vk: 5.4, turn: 47, grip: 10, turret: 48, elevRate: 30, dep: 8, elev: 20, reload: 6.2, mag: 1, rof: 0, disp: 1.8, aim: 1.45, bMove: 4.8, bTurn: 4.0, bTur: 2.4, bFire: 6.2,
    ammo: [am('AP', 'Vacuum-1 sabot', 710, 655, 450, 1220, 0, AP), am('HEAT', 'Tandem shaped charge', 840, 840, 530, 800, 1.6, HT), am('HE', 'Programmable HE', 75, 75, 680, 660, 6, HE)], view: 390, sig: .62, smoke: 2, special: 'ghost', price: 5600, level: 9, stars: [4, 3, 4, 5] }),
  halberd: S({ id: 'halberd', code: 'TD-140', name: 'Halberd', cls: 'Tank destroyer', role: 'Sniper', blurb: 'No turret, almost no height, and the biggest gun on the field. Dig in, wait, and end the argument.',
    hp: 2280, mass: 55, vF: 15, vR: 9.5, acc: 4.0, vk: 4.8, turn: 40, grip: 10, turret: 24, elevRate: 20, dep: 9, elev: 14, arc: 11, reload: 7.4, mag: 1, rof: 0, disp: 1.5, aim: 1.7, bMove: 6.4, bTurn: 5.2, bTur: 2.6, bFire: 7.8,
    ammo: [am('AP', '140 mm sabot', 930, 870, 690, 1300, 0, AP), am('HEAT', '140 mm shaped charge', 980, 980, 760, 820, 1.8, HT), am('HE', '140 mm HE', 95, 95, 990, 640, 7.4, HE)], view: 420, sig: .74, smoke: 1, special: 'siege', price: 7000, level: 11, stars: [5, 4, 2, 4] }),
};
export const ATGM: Ammo = am('ATGM', 'Top-attack missile', 760, 760, 620, 165, 2.4, HT);

// ---- loadout: every option trades something away ---------------------------------
export interface Mod { id: string; name: string; plus: string; minus: string; price: number }
export const SLOTS = ['gun', 'armor', 'engine', 'system'] as const; export type Slot = typeof SLOTS[number];
export const SLOT_NAME: Record<Slot, string> = { gun: 'Gun', armor: 'Protection', engine: 'Power pack', system: 'Systems' };
export const MODS: Record<Slot, Mod[]> = {
  gun: [{ id: 'std', name: 'Service barrel', plus: 'Balanced', minus: '', price: 0 }, { id: 'hv', name: 'High-velocity barrel', plus: '+7% penetration, +12% shell speed', minus: '-9% rate of fire, -12% turret speed', price: 900 }, { id: 'qb', name: 'Quick breech', plus: '+10% rate of fire', minus: '-6% penetration, -5% damage', price: 900 }],
  armor: [{ id: 'std', name: 'Standard plate', plus: 'Balanced', minus: '', price: 0 }, { id: 'era', name: 'Reactive kit', plus: 'Extra reactive bricks on the front and flanks', minus: '-6% top speed, -9% acceleration', price: 1200 }, { id: 'lt', name: 'Stripped kit', plus: '+6% top speed, +10% acceleration, +6% turning', minus: '-8% hit points', price: 800 }],
  engine: [{ id: 'std', name: 'Diesel', plus: 'Balanced', minus: '', price: 0 }, { id: 'turb', name: 'Gas turbine', plus: '+14% acceleration, +5% top speed', minus: 'Heard and spotted from 25% further', price: 1000 }, { id: 'trq', name: 'High-torque diesel', plus: '+14% turning, +25% reverse speed', minus: '-6% top speed', price: 900 }],
  system: [{ id: 'aps', name: 'Hard-kill APS', plus: 'Shoots down 2 incoming HEAT rounds or missiles, then recharges', minus: 'No effect on sabot', price: 0 }, { id: 'fcs', name: 'Advanced fire control', plus: '-16% spread, 18% faster settling', minus: 'No active protection', price: 1100 }, { id: 'rep', name: 'Combat engineers', plus: 'Damage control ready 35% sooner, modules fixed 40% faster', minus: 'No active protection', price: 1000 }, { id: 'sig', name: 'Signature netting', plus: 'Spotted from 25% closer', minus: 'No active protection', price: 1000 }],
};
export type Loadout = [number, number, number, number];
export const cleanLoadout = (l: unknown): Loadout => { const a = Array.isArray(l) ? l : []; return SLOTS.map((s, i) => { const v = Number(a[i]) | 0; return v >= 0 && v < MODS[s].length ? v : 0; }) as Loadout; };

export interface HullData { half: [number, number, number]; cy: number; muzzle: number; height: number; wheeled: boolean; missile?: [number, number, number]; turret: number[]; gun: number[]; eraN: number; kitEra: number[]; baseEra: number[]; zones: string[]; armor: (number)[][]; modules: (number | string)[][]; track: { x: number; w: number; z0: number; z1: number; r: number } }
export const HULLS = hulls as unknown as Record<TankId, HullData>;

export interface Derived extends TankSpec { lo: Loadout; aps: number; repairCd: number; repairRate: number; era: number; hull: HullData }
const cache = new Map<string, Derived>();
export function derive(id: TankId, lo: Loadout): Derived {
  const key = id + lo.join(''); let d = cache.get(key); if (d) return d; const s = TANKS[id], hull = HULLS[id]; const m = SLOTS.map((k, i) => MODS[k][lo[i]].id);
  d = { ...s, ammo: s.ammo.map(a => ({ ...a })), lo, aps: 0, repairCd: 42, repairRate: 1, era: hull.baseEra.reduce((a, g) => a | (1 << g), 0), hull };
  if (m[0] === 'hv') { d.ammo.forEach(a => { a.pen *= 1.07; a.pen800 *= 1.07; a.vel *= 1.12; }); d.reload *= 1.09; d.rof *= 1.09; d.turret *= .88; } if (m[0] === 'qb') { d.ammo.forEach(a => { a.pen *= .94; a.pen800 *= .94; a.dmg *= .95; }); d.reload *= .90; d.rof *= .92; }
  if (m[1] === 'era') { d.vF *= .94; d.acc *= .91; d.era |= hull.kitEra.reduce((a, g) => a | (1 << g), 0); } if (m[1] === 'lt') { d.vF *= 1.06; d.acc *= 1.10; d.turn *= 1.06; d.hp = Math.round(d.hp * .92); }
  if (m[2] === 'turb') { d.acc *= 1.14; d.vF *= 1.05; d.sig *= 1.25; } if (m[2] === 'trq') { d.turn *= 1.14; d.vR *= 1.25; d.vF *= .94; }
  if (m[3] === 'aps') d.aps = 2; if (m[3] === 'fcs') { d.disp *= .84; d.aim *= .82; } if (m[3] === 'rep') { d.repairCd *= .65; d.repairRate = 1.4; } if (m[3] === 'sig') d.sig *= .75;
  cache.set(key, d); return d;
}
export const penAt = (a: Ammo, dist: number) => a.pen + (a.pen800 - a.pen) * Math.min(1.4, dist / 800);
