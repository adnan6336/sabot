import type { Battle } from './battle';
import { C } from './hud';
import { hyp2 } from '../../shared/math';
/** proving ground lessons: each step waits for the player to do the thing */
interface Step { say: (b: Battle) => string; on?: (b: Battle) => void; ok: (b: Battle, t: number) => boolean }
export class Tutorial {
  private i = -1; private t = 0; private mark = 0; private dist = 0; private px = 0; private pz = 0; done = false; private hits = 0; private pens = 0; private x = 0; private z = 0; private yaw = 0;
  constructor(private b: Battle, private finish: () => void, private free: boolean) { }
  private at(f: number, l: number): [number, number] { return [this.x + Math.sin(this.yaw) * f + Math.cos(this.yaw) * l, this.z + Math.cos(this.yaw) * f - Math.sin(this.yaw) * l]; }
  /** turn the lane until the target stands in the open with a free line of fire, and the gun can be lowered or raised enough from where the player stands */
  private lane(b: Battle, f: number, l: number) {
    const p = b.session.mine!.p, w = b.world; this.x = p.x; this.z = p.z; this.yaw = b.camYaw; if (!w) return; const y0 = b.camYaw, L = w.half - 24, H = b.session.mine!.f.h, n = [H[1], Math.max(.3, H[4]), H[7]]; let best = -1e9, by = y0;
    for (let i = 0; i <= 36; i++) for (const g of i ? [1, -1] : [1]) { this.yaw = y0 + g * i * .0873; const [x, z] = this.at(f, l); if (Math.abs(x) > L || Math.abs(z) > L) continue; const h = w.height(x, z); let s = -i * 1.2 - w.slope(x, z) * 60; if (w.segment(p.x, p.y + 2.2, p.z, x, h + 1.0, z)) s -= 90; const up = Math.atan2(h - p.y - 1.2, f) - Math.atan(-(n[0] * Math.sin(this.yaw) + n[2] * Math.cos(this.yaw)) / n[1]); if (up < -.08 || up > .2) s -= 70; w.near(x, z, 6, q => { if (q.kill === 0) s -= 60; }); if (s > best) { best = s; by = this.yaw; } }
    this.yaw = by;
  }
  private dummies(l: [number, number, string, number][]) { this.b.session.json({ t: 'dummy', k: l.map(([f, s, k, y]) => { const [x, z] = this.at(f, s); return { k, x, z, yaw: this.yaw + y, lo: [0, 0, 0, 1] }; }) }); }
  private tx = 0; private tz = 0;
  /** put up the target of this step and mark it on the map */
  private target(b: Battle) { const ram = this.i === 3, f = ram ? 85 : 95, l = ram ? 6 : 0; this.lane(b, f, l); this.dummies([[f, l, ram ? 'rampart' : 'kestrel', ram ? Math.PI : 1.57]]); [this.tx, this.tz] = this.at(f, l); b.hud.mark(this.tx, this.tz, C.foe, 'Target', 77, 30); }
  /** shot to pieces too early, or out of reach for the gun from where the player waits: put up another one */
  private hid = 0;
  private stale(b: Battle, still: boolean, dt: number) { if (this.i < 1 || this.i > 3 || this.t < 3) return false; const p = b.session.mine!.p, e = b.session.ents.find(q => q?.alive && b.foe(q)); if (!e || hyp2(e.p.x - this.tx, e.p.z - this.tz) > 25) return true; this.hid = b.vis(e.slot) ? 0 : this.hid + dt; /* driven off: it comes along */ if (hyp2(e.p.x - p.x, e.p.z - p.z) > 190 || this.hid > 12) { this.hid = 0; return true; } return this.i < 3 && this.t > 18 && !this.hits && still; }
  private steps: Step[] = [
    { say: b => `Move with ${b.input.mode === 'touch' ? 'the left stick' : b.input.mode === 'pad' ? 'the left stick' : 'W A S D'}. Look around with ${b.input.mode === 'mouse' ? 'the mouse' : 'the right side'}. Drive 40 m.`, ok: () => this.dist > 40 },
    { say: b => `The turret follows your view. The ring is where the gun really points; a small ring means an accurate shot. Hit the tank ahead with ${b.hud.bind(b, 'fire') || 'the fire button'}.`, on: b => { this.hits = 0; this.target(b); }, ok: () => this.hits > 0 },
    { say: b => `Use the gunner sight for longer shots: ${b.hud.bind(b, 'sight')}. The wheel changes magnification. Hit it again through the sight.`, on: () => { this.hits = 0; }, ok: b => this.hits > 0 && b.scope > .5 },
    { say: () => 'This Rampart faces you with its thickest plates. The words under the crosshair tell you if a shot will go through. Drive around it and hit the side or the rear.', on: b => { this.pens = 0; this.target(b); }, ok: () => this.pens > 0 },
    { say: b => `Shaped charge goes deeper but reactive armour and side skirts stop it. High explosive hurts light vehicles and breaks tracks. Switch ammunition with ${b.hud.bind(b, 'ammo2')}.`, ok: b => (b.session.own?.ammo ?? 0) > 0 },
    { say: b => `Under fire, ${b.hud.bind(b, 'smoke')} hides you in smoke and breaks their aim. Try it.`, on: () => { this.mark = this.b.session.own?.smoke ?? 0; }, ok: b => (b.session.own?.smoke ?? 9) < this.mark },
    { say: b => `${b.hud.bind(b, 'repair')} repairs tracks, engine and gun and puts out fires. ${b.hud.bind(b, 'special')} uses this vehicle's special ability. Use the ability now.`, ok: b => (b.session.own?.spec ?? 0) > 0 || (b.session.own?.specCd ?? 0) > 0 },
    { say: () => 'That is all you need. In battle: angle your hull, shoot from behind cover, keep moving after each shot. Press Esc to leave, or stay and practise.', on: b => { this.done = true; this.finish(); this.lane(b, 120, 0); this.range(); }, ok: () => false },
  ];
  private range() { this.dummies([[80, -30, 'warden', 3.14], [120, 0, 'borzoi', 2.6], [160, 34, 'specter', 1.57], [210, -40, 'halberd', 3.14], [250, 20, 'jackal', 0], [110, 52, 'viper', 1.2]]); }
  onHit(pen: boolean) { this.hits++; if (pen) this.pens++; }
  update(dt: number) { const b = this.b, m = b.session.mine; if (!m?.alive) return; if (this.i < 0) { this.i = 0; this.px = m.p.x; this.pz = m.p.z; if (this.free) { this.i = this.steps.length - 1; this.done = true; this.lane(b, 120, 0); this.range(); b.hud.setHint('Proving ground: every plate behaves as in battle. Esc to leave.'); return; } b.hud.setHint(this.steps[0].say(b)); } this.t += dt; const d = hyp2(m.p.x - this.px, m.p.z - this.pz); if (d > .5) { this.dist += d; this.px = m.p.x; this.pz = m.p.z; } const s = this.steps[this.i]; if (this.stale(b, hyp2(m.p.vx, m.p.vz) < 1, dt)) { this.t = 1; this.target(b); } if (!this.done && s && this.t > .8 && s.ok(b, this.t)) { b.audio.ui('zone_good'); this.i++; this.t = 0; const n = this.steps[this.i]; if (n) { b.hud.setHint(n.say(b)); n.on?.(b); } } }
}
