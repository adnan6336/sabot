import { approach, clamp, eulerMat, hyp2, lerp, mtv, mv, sat, V3, wrap } from './math';
import type { Derived } from './tanks';
import type { World, Box } from './world';

export const DT = 1 / 30, GRAV = 9.81;
/** everything the predictor needs to replay */
export interface Phys { x: number; y: number; z: number; yaw: number; pitch: number; roll: number; vx: number; vy: number; vz: number; w: number; tur: number; gun: number; air: number; /** a leap: where it comes down, and seconds until then (0 = on the ground) */ lx: number; lz: number; lt: number }
export interface Input { thr: number; str: number; brake: boolean; ay: number; ap: number } // aim yaw/pitch in world space
export interface Mob { engine: number; tracks: number; turret: number; boost: number; siege: boolean } // multipliers from damage and abilities
export interface Obb { x: number; z: number; y: number; hx: number; hz: number; c: number; s: number; h: number; m: number; vx: number; vz: number }
export const newPhys = (): Phys => ({ x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, vx: 0, vy: 0, vz: 0, w: 0, tur: 0, gun: 0, air: 0, lx: 0, lz: 0, lt: 0 });
export const copyPhys = (a: Phys, b: Phys) => { a.x = b.x; a.y = b.y; a.z = b.z; a.yaw = b.yaw; a.pitch = b.pitch; a.roll = b.roll; a.vx = b.vx; a.vy = b.vy; a.vz = b.vz; a.w = b.w; a.tur = b.tur; a.gun = b.gun; a.air = b.air; a.lx = b.lx; a.lz = b.lz; a.lt = b.lt; };
export interface StepOut { land: number; crushed: number[]; bump: number; rammed: number; ram: number; /** came down from a leap in this step */ down?: boolean; /** a launch pad has thrown it */ up?: boolean }
const M = new Array(9).fill(0), v3: V3 = [0, 0, 0];

/** oriented box overlap in the plane; returns push for A (nx,nz,depth) or null */
const ax: number[] = [0, 0, 0, 0, 0, 0, 0, 0], sep = { nx: 0, nz: 0, d: 0 };
export function obb2(ax0: number, az0: number, ahx: number, ahz: number, ac: number, as: number, bx: number, bz: number, bhx: number, bhz: number, bc: number, bs: number) {
  const dx = ax0 - bx, dz = az0 - bz; if (dx * dx + dz * dz > (ahx + ahz + bhx + bhz) ** 2) return null; let best = 1e9; ax[0] = ac; ax[1] = -as; ax[2] = as; ax[3] = ac; ax[4] = bc; ax[5] = -bs; ax[6] = bs; ax[7] = bc;
  for (let i = 0; i < 4; i++) { const X = ax[i * 2], Z = ax[i * 2 + 1]; const ra = ahx * Math.abs(X * ac - Z * as) + ahz * Math.abs(X * as + Z * ac), rb = bhx * Math.abs(X * bc - Z * bs) + bhz * Math.abs(X * bs + Z * bc), d = dx * X + dz * Z, o = ra + rb - Math.abs(d); if (o <= 0) return null; if (o < best) { best = o; const s = d < 0 ? -1 : 1; sep.nx = X * s; sep.nz = Z * s; } }
  sep.d = best; return sep;
}

/** one 1/30 s step of a vehicle. Deterministic: runs on the server and inside client prediction. */
export function stepTank(p: Phys, i: Input, d: Derived, mob: Mob, w: World, others: Obb[] | null, out: StepOut) {
  out.land = 0; out.crushed.length = 0; out.bump = 0; out.rammed = -1; out.ram = 0; out.down = out.up = false; if (p.lt > 0) { fly(p, i, w, out); turretStep(p, i, d, mob); return; } const h = d.hull, dt = DT;
  if (w.jumps.length && p.air < .08 && !mob.siege) for (const j of w.jumps) if (hyp2(p.x - j[0], p.z - j[1]) < PAD_R) { leap(p, w, j[2], j[3]); out.up = true; turretStep(p, i, d, mob); return; }
  let fx = Math.sin(p.yaw), fz = Math.cos(p.yaw); let v = p.vx * fx + p.vz * fz, lat = p.vx * fz - p.vz * fx; // lat along left (+x at yaw 0)
  const grounded = p.air < .08; const thr = mob.siege ? 0 : clamp(i.thr, -1, 1), str = mob.siege ? clamp(i.str, -1, 1) * .35 : clamp(i.str, -1, 1); const surf = w.gripAt(p.x, p.z);
  const inWater = w.water > -900 && p.y < w.water - .25 ? sat((w.water - p.y) / 1.6) : 0; const vF = d.vF * mob.boost * lerp(1, .45, inWater) * lerp(.55, 1, mob.engine), vR = d.vR * lerp(1, .5, inWater) * Math.min(1.25, mob.boost);
  if (grounded) {
    const can = mob.tracks > 0 && mob.engine > 0; const g = GRAV * Math.sin(p.pitch); let a = 0;
    if (thr !== 0 && can && !i.brake) {
      const want = thr > 0 ? 1 : -1; if (v * want < -.4) a = want * 10.5 * surf; // braking against motion
      else { const s = Math.abs(v), lim = want > 0 ? vF : vR; const f = d.acc * mob.engine * mob.boost * (s > d.vk ? d.vk / s : s < 3 ? 1.55 - s * .1833 : 1) * Math.max(0, 1 - Math.pow(s / Math.max(.5, lim * Math.abs(thr)), 6)); a = want * Math.min(f, 8.2 * surf); if (s > lim * Math.abs(thr) + .2) a = -want * 2.4; }
    } else { const bk = i.brake || !can ? 11 : 3.1; a = -Math.sign(v) * Math.min(Math.abs(v) / dt, bk * surf); }
    const trac = 8.6 * surf; // cannot hold on faces steeper than traction
    let ga = -g; if (Math.abs(v) < .35 && thr === 0) ga = Math.abs(g) > trac * .82 ? -Math.sign(g) * (Math.abs(g) - trac * .82) : 0; v += (a + ga * .92) * dt;
    // steering
    let tw: number;
    if (h.wheeled) { const k = clamp(Math.abs(v) / 5.2, 0, 1) * (1 - .45 * sat(Math.abs(v) / d.vF)); /* when slow, the wheels on the inside are braked: it gets round the corners of narrow streets */ const q = Math.abs(v), slow = clamp(q / 2.4, 0, 1) * 1.65 * (1 - sat((q - 4) / 5)); tw = str * d.turn * Math.max(k * 1.15, slow, q < 2 ? .30 : 0) * (v < -.3 ? -1 : 1); }
    else tw = str * d.turn * (1 - .42 * sat(Math.abs(v) / d.vF)); tw *= can ? lerp(.6, 1, mob.engine) : 0; if (i.brake && Math.abs(v) > 5) tw *= 1.35;
    p.w = approach(p.w, tw, d.turn * 4.2 * dt * surf); if (Math.abs(str) > .1) v *= 1 - Math.min(.02, Math.abs(p.w) * .30 * dt * sat(Math.abs(v) / 6));
    const lg = d.grip * surf * (i.brake && Math.abs(v) > 5 ? .42 : 1); lat = approach(lat, 0, lg * dt); const side = GRAV * Math.sin(p.roll); if (Math.abs(side) > trac * .75) lat -= Math.sign(side) * (Math.abs(side) - trac * .75) * dt;
  } else p.w *= 1 - .6 * dt;
  p.yaw = wrap(p.yaw + p.w * dt); fx = Math.sin(p.yaw); fz = Math.cos(p.yaw); p.vx = fx * v + fz * lat; p.vz = fz * v - fx * lat; p.x += p.vx * dt; p.z += p.vz * dt;
  // ---- contacts
  const hx = h.half[0], hz = h.half[2], c = fz, s = fx; const R = hz + 1; let vv = hyp2(p.vx, p.vz);
  const base = p.y + .55, topY = p.y + h.height * .8;
  // a contact made in this step is undone at once; an overlap that appears out of nowhere (another height, a wreck, a collapsed wall) is only pushed apart step by step, so nothing ever jumps
  const slack = .13 + Math.abs(p.w) * R * dt; const resolve = (nx: number, nz: number, dep: number) => { const vn = p.vx * nx + p.vz * nz; dep = Math.min(dep, slack + Math.max(0, -vn) * dt); p.x += nx * dep; p.z += nz * dep; if (vn < 0) { p.vx -= nx * vn * 1.02; p.vz -= nz * vn * 1.02; out.bump = Math.max(out.bump, -vn); const cr = (nx * fz - nz * fx) * Math.sign(p.vx * fx + p.vz * fz || 1); p.w += clamp(cr * -vn * .02, -.2, .2); } };
  const tp_ = clamp(Math.tan(p.pitch), -.8, .8), tr_ = clamp(Math.tan(p.roll), -.6, .6);
  w.near(p.x, p.z, R, (b: Box, id) => {
    const bx = b.x - p.x, bz = b.z - p.z, at = clamp(bx * fx + bz * fz, -hz, hz) * tp_ + clamp(bx * fz - bz * fx, -hx, hx) * tr_; // height of the hull where the box is, not in the middle of the vehicle
    if (b.y + b.hy < base + at || b.y - b.hy > topY + at) return; const q = obb2(p.x, p.z, hx, hz, c, s, b.x, b.z, b.hx, b.hz, b.c, b.s); if (!q) return;
    const need = b.kill * (d.mass < 35 ? 1.25 : 1); if (b.kill > 0 && (vv >= need || need <= 4.5 && grounded && (q.nx * fx + q.nz * fz) * thr < -.4)) { out.crushed.push(id); const k = 1 - Math.min(.30, b.kill * .035 * (45 / d.mass)); p.vx *= k; p.vz *= k; vv *= k; return; }
    const nx = q.nx, nz = q.nz, dep = q.d; resolve(nx, nz, dep);
    // only the corner is caught: slip off sideways while the driver keeps pushing
    const fn = nx * fx + nz * fz; if (grounded && thr !== 0 && fn * thr < -.8) { const dx = b.x - p.x, dz = b.z - p.z, lx = dx * fz - dz * fx, e = b.hx * Math.abs(fz * b.c + fx * b.s) + b.hz * Math.abs(fz * b.s - fx * b.c), a = hx - (lx - e), g = hx + (lx + e), m = Math.min(a, g); if (m > 0 && m < 1.7) { const k = Math.min(m + .02, 2.6 * dt) * (a < g ? -1 : 1); p.x += fz * k; p.z -= fx * k; } }
  });
  if (others) for (let k = 0; k < others.length; k++) { const o = others[k]; if (Math.abs(o.y - p.y) > 2.4) continue; const q = obb2(p.x, p.z, hx, hz, c, s, o.x, o.z, o.hx, o.hz, o.c, o.s); if (!q) continue; const share = o.m / (o.m + d.mass); const rel = (p.vx - o.vx) * q.nx + (p.vz - o.vz) * q.nz, dp = Math.min(q.d * Math.max(.5, share), slack + Math.max(0, -rel) * dt); p.x += q.nx * dp; p.z += q.nz * dp; if (rel < 0) { const j = -rel * share * 1.1; p.vx += q.nx * j; p.vz += q.nz * j; if (-rel > out.ram) { out.ram = -rel; out.rammed = k; } } }
  const B = w.half - hz * .6; if (Math.abs(p.x) > B) { p.x = clamp(p.x, -B, B); p.vx = 0; } if (Math.abs(p.z) > B) { p.z = clamp(p.z, -B, B); p.vz = 0; }
  // ---- ride height from the contact patches
  const tx = h.track.x, zf = h.track.z1 * .92, zr = h.track.z0 * .92, y = p.y; const S = (lx: number, lz: number) => w.support(p.x + fz * lx + fx * lz, p.z - fx * lx + fz * lz, y + .6);
  const fl = S(tx, zf), fr = S(-tx, zf), rl = S(tx, zr), rr = S(-tx, zr), ml = S(tx, 0), mr = S(-tx, 0); const L = zf - zr, F = (fl + fr) / 2, Rr = (rl + rr) / 2, mid = (ml + mr) / 2; const avg = F + (Rr - F) * (zf / L); const yT = Math.max(avg, mid - .10);
  const pT = clamp(Math.atan2(F - Rr, L), -1, 1), rT = clamp(Math.atan2((fl + rl + ml) - (fr + rr + mr), 6 * tx), -1, 1);
  const drop = yT - p.y;
  if (grounded && drop > -.32 - Math.max(0, -Math.sin(p.pitch) * v) * dt) { const ny = p.y + drop * Math.min(1, 16 * dt); p.vy = clamp((ny - p.y) / dt, -14, 9); p.y = ny; p.air = 0; }
  else { p.vy -= GRAV * 1.25 * w.g * dt; p.y += p.vy * dt; p.air += dt; if (p.y <= yT) { out.land = -p.vy; p.y = yT; p.air = 0; p.vy = 0; } }
  const k = p.air > .08 ? 1.2 : 9; p.pitch += (pT - p.pitch) * Math.min(1, k * dt); p.roll += (rT - p.roll) * Math.min(1, k * dt);
  turretStep(p, i, d, mob);
}
/** turret and gun chase the world-space aim, stabilised against hull motion */
function turretStep(p: Phys, i: Input, d: Derived, mob: Mob) {
  const dt = DT; eulerMat(p.yaw, p.pitch, p.roll, M); const ca = Math.cos(i.ap); mtv(M, Math.sin(i.ay) * ca, Math.sin(i.ap), Math.cos(i.ay) * ca, v3); let ty = Math.atan2(v3[0], v3[2]); const arc = d.arc < 3 ? d.arc * (mob.siege ? 1.8 : 1) : 9; const tp = Math.atan2(v3[1], hyp2(v3[0], v3[2])); const tr = d.turret * mob.turret * dt;
  if (arc < 9) { ty = clamp(ty, -arc, arc); p.tur = clamp(approach(p.tur, ty, tr), -arc, arc); } else { const e = wrap(ty - p.tur); p.tur = wrap(p.tur + clamp(e, -tr, tr)); }
  const dep = d.dep * depMul(p.tur, d); p.gun = clamp(approach(p.gun, clamp(tp, -dep, d.elev), d.elevRate * (.35 + .65 * mob.turret) * dt), -dep, d.elev);
}
/** Leaps: jump jets and launch pads throw a tank along an arc. It climbs first and then moves on, so that it clears the wall right in front of it; walls and other tanks are below. */
export const LEAP = [9, 31];
/** launch pads of a place: this close to the middle of one, and up it goes */
export const PAD_R = 2.5;
export const leapTime = (w: World, d = 28) => (w.g < .6 ? 1.4 : 1) * (1.35 + d * .034);
/** room for a tank to stand: nothing solid, no steep ground, no deep water */
export function standing(w: World, x: number, z: number, r = 3.4): boolean { if (Math.abs(x) > w.half - 9 || Math.abs(z) > w.half - 9) return false; const h = w.height(x, z); if (w.water > -900 && h < w.water - 1.1) return false; if (Math.abs(w.height(x + 2.6, z) - w.height(x - 2.6, z)) > 2.2 || Math.abs(w.height(x, z + 2.6) - w.height(x, z - 2.6)) > 2.2) return false; let ok = true; w.near(x, z, r, b => { if (!ok || b.y + b.hy < h + .5) return; const dx = x - b.x, dz = z - b.z, lx = Math.max(0, Math.abs(dx * b.c - dz * b.s) - b.hx), lz = Math.max(0, Math.abs(dx * b.s + dz * b.c) - b.hz); if (lx * lx + lz * lz < r * r) ok = false; }); return ok; }
const STEPS = [0, 2, 4, 6, 8, 10, 12, -2, -4, -6, -8, -10, -12, -15, -18, -22];
/** where a leap toward a point comes down: there, or as soon as there is room behind it (so looking at a wall takes you over it), else in front of it; null when there is no free spot */
export function landing(w: World, x: number, z: number, ax: number, az: number, o: { x: number; z: number }): { x: number; z: number } | null { const yaw = Math.atan2(ax - x, az - z), D = clamp(hyp2(ax - x, az - z), LEAP[0], LEAP[1] - 3); for (const a of [0, .16, -.16, .34, -.34]) for (const s of STEPS) { const L = D + s; if (L < LEAP[0] || L > LEAP[1]) continue; const X = x + Math.sin(yaw + a) * L, Z = z + Math.cos(yaw + a) * L; if (standing(w, X, Z)) { o.x = X; o.z = Z; return o; } } return null; }
export function leap(p: Phys, w: World, x: number, z: number, T = leapTime(w, hyp2(x - p.x, z - p.z))) { const g = GRAV * 1.25 * w.g; p.lx = x; p.lz = z; p.lt = T; p.vy = (w.support(x, z, w.height(x, z) + 3) - p.y) / T + .5 * g * T; p.air = 1; p.w = 0; }
function fly(p: Phys, i: Input, w: World, out: StepOut) {
  const dt = DT, h = p.y - w.height(p.x, p.z), k = Math.min(1, dt / Math.max(dt, p.lt) * clamp(.16 + h * .2, .16, 1)), nx = p.x + (p.lx - p.x) * k, nz = p.z + (p.lz - p.z) * k; p.vx = (nx - p.x) / dt; p.vz = (nz - p.z) / dt; p.x = nx; p.z = nz; p.vy -= GRAV * 1.25 * w.g * dt; p.y += p.vy * dt; p.lt -= dt; p.air = 1;
  p.w = approach(p.w, clamp(i.str, -1, 1) * 1.1, 4 * dt); p.yaw = wrap(p.yaw + p.w * dt); const q = Math.min(1, 3 * dt); p.pitch += (clamp(p.vy * .011, -.13, .16) - p.pitch) * q; p.roll += (-p.w * .1 - p.roll) * q;
  if (p.lt <= dt * .5) { p.x = p.lx; p.z = p.lz; p.y = w.support(p.x, p.z, w.height(p.x, p.z) + 3); p.lt = 0; p.air = 0; p.vy = 0; const v = hyp2(p.vx, p.vz) || 1, s = Math.min(3.5, v); p.vx *= s / v; p.vz *= s / v; p.pitch = p.roll = 0; out.down = true; }
}
/** less depression over the engine deck */
export const depMul = (tur: number, d: Derived) => d.arc < 3 ? 1 : 1 - .55 * sat((Math.abs(tur) - 2.2) / .5);

const mT = new Array(9).fill(0), mG = new Array(9).fill(0), a3: V3 = [0, 0, 0], b3: V3 = [0, 0, 0];
/** rotation matrices and origins for the three armour nodes */
export interface Frame { h: number[]; t: number[]; g: number[]; ho: V3; to: V3; go: V3 }
export const newFrame = (): Frame => ({ h: new Array(9).fill(0), t: new Array(9).fill(0), g: new Array(9).fill(0), ho: [0, 0, 0], to: [0, 0, 0], go: [0, 0, 0] });
export function frameOf(p: { x: number; y: number; z: number; yaw: number; pitch: number; roll: number; tur: number; gun: number }, d: Derived, f: Frame): Frame {
  eulerMat(p.yaw, p.pitch, p.roll, f.h); const H = d.hull; f.ho[0] = p.x; f.ho[1] = p.y; f.ho[2] = p.z; mv(f.h, H.turret[0], H.turret[1], H.turret[2], a3); f.to[0] = p.x + a3[0]; f.to[1] = p.y + a3[1]; f.to[2] = p.z + a3[2];
  eulerMat(p.tur, 0, 0, mT); mul(f.h, mT, f.t); mv(f.t, H.gun[0] - H.turret[0], H.gun[1] - H.turret[1], H.gun[2] - H.turret[2], b3); f.go[0] = f.to[0] + b3[0]; f.go[1] = f.to[1] + b3[1]; f.go[2] = f.to[2] + b3[2]; eulerMat(0, p.gun, 0, mG); mul(f.t, mG, f.g); return f;
}
const mul = (a: number[], b: number[], o: number[]) => { for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]; };
/** muzzle position and unit bore direction */
export function muzzle(f: Frame, d: Derived, pos: V3, dir: V3) { const L = d.hull.muzzle - d.hull.gun[2]; dir[0] = f.g[2]; dir[1] = f.g[5]; dir[2] = f.g[8]; pos[0] = f.go[0] + dir[0] * L; pos[1] = f.go[1] + dir[1] * L; pos[2] = f.go[2] + dir[2] * L; }
/** elevation needed to land a shell of speed v on a point (dx horizontal, dy vertical) - the fire-control computer */
export function solveElev(dx: number, dy: number, v: number): number { const g = GRAV, v2 = v * v, D = v2 * v2 - g * (g * dx * dx + 2 * dy * v2); if (D < 0 || dx < .5) return Math.atan2(dy, dx); return Math.atan((v2 - Math.sqrt(D)) / (g * dx)); }
