import { h, Kid } from '../ui/dom';
import type { Battle } from './battle';
import type { Profile } from './profile';
import type { Act } from './input';
import { TECH } from '../../shared/tech';
import { hyp2, wrap } from '../../shared/math';

/** The first minutes of a real battle: one hint at a time, and each one waits until the player has done it. What somebody knows is never explained again. */
interface Bit { id: string; say: () => Kid; ok: () => boolean; /** only now does it make sense */ now?: () => boolean; on?: () => void; /** seconds until it goes away by itself */ stay?: number }
export class Coach {
  private at: Bit | null = null; private t = 0; private rest = 2.2; private away = 0; private x = 0; private z = 0; private far = 0; private yaw = 0; private turned = 0; private shots = 0; private was = 0; private k = 0; private n = 0; private all: number; private shown = 0; private podI = -1;
  constructor(private b: Battle, private prof: Profile, veteran: boolean) { if (veteran) for (const i of ['c_move', 'c_look', 'c_fire']) prof.learn(i); this.all = this.bits.filter(q => !prof.knows(q.id)).length; }
  private key(...a: Act[]): Kid { return a.map(q => h('kbd', this.b.hud.bind(this.b, q))); }
  private get touch() { return this.b.input.mode === 'touch'; } private get pad() { return this.b.input.mode === 'pad'; }
  /** does this battle have crates? */ private get crates() { return !!this.b.session.snap?.pods.length; }
  private bits: Bit[] = [
    { id: 'c_move', say: () => this.touch ? 'Drive with your left thumb.' : this.pad ? 'Drive with the left stick.' : [this.key('fwd', 'left', 'back', 'right'), ' drive the tank.'], ok: () => this.far > 14, on: () => { this.far = 0; } },
    { id: 'c_look', say: () => [this.touch ? 'Look around with your right thumb.' : this.pad ? 'Look around with the right stick.' : 'Move the mouse to look around.', ' The turret follows, and the ring shows where the gun points.'], ok: () => this.turned > 1.2, on: () => { this.turned = 0; } },
    { id: 'c_fire', say: () => [this.touch ? 'The big round button fires.' : [this.key('fire'), ' fires.'], ' Wait until the ring is small, then the shell lands inside it.'], ok: () => this.shots > 0, on: () => { this.shots = 0; } },
    { id: 'c_crate', now: () => this.crates && !!this.b.session.own && !this.b.session.own.tech, say: () => 'Drive over a glowing crate. It holds a sci-fi weapon or a gadget.', ok: () => !!this.b.session.own?.tech, stay: 26 },
    { id: 'c_use', now: () => !!this.b.session.own?.tech, say: () => { const T = TECH[this.k = this.b.session.own!.tech]; this.n = this.b.session.own!.techN; return this.touch ? `Tap the big slot at the bottom to use your ${T.name.toLowerCase()}.` : ['Press ', this.key('tech'), ` to use your ${T.name === 'EMP pulse' ? T.name : T.name.toLowerCase()}.`]; }, ok: () => { const o = this.b.session.own; return !!o && (o.tech !== this.k || o.techN < this.n); }, stay: 22 },
    { id: 'c_help', say: () => this.touch ? ['The button ', h('kbd', '?'), ' explains everything on your screen.'] : this.pad ? 'The menu explains everything on your screen, under "What does what?".' : [this.key('help'), ' explains everything on your screen, whenever you like.'], ok: () => this.t > 8, stay: 20 },
  ];
  private hide() { if (this.at) this.b.hud.setHint(''); this.at = null; this.podI = -1; }
  /** shows the way to the nearest crate */
  private point() { const s = this.b.session, P = this.b.world?.info.pads, m = s.mine, on = s.snap?.pods; if (!P || !m || !on) return; let b = -1, bd = 1e9; P.forEach((q, i) => { const D = hyp2(q[0] - m.p.x, q[1] - m.p.z); if (on[i] && D < bd) { bd = D; b = i; } }); if (b >= 0 && b !== this.podI) { this.podI = b; this.b.hud.mark(P[b][0], P[b][1], '#5df2d0', 'Crate', 78, 26); } }
  update(dt: number) {
    const b = this.b, m = b.session.mine, o = b.session.own; if (!b.ready || b.over || !m?.alive || !o || b.session.snap?.phase !== 1) { this.hide(); return; } if (b.held) return;
    const d = hyp2(m.p.x - this.x, m.p.z - this.z); if (d < 5) this.far += d; this.x = m.p.x; this.z = m.p.z; this.turned += Math.abs(wrap(b.camYaw - this.yaw)); this.yaw = b.camYaw; if (o.reload > this.was + .2) this.shots++; this.was = o.reload; this.t += dt; this.away -= dt; if (this.rest > 0) { this.rest -= dt; return; }
    const q = this.at; if (q) {
      if (q.id === 'c_crate') this.point(); if (this.t > .9 && q.ok()) { this.prof.learn(q.id); b.audio.ui('step'); this.shown++; this.hide(); b.hud.unmark(78); this.rest = .9; }
      else if (q.now && !q.now()) this.hide(); else if (q.stay && this.t > q.stay) { if (q.id === 'c_help') this.prof.learn(q.id); this.hide(); b.hud.unmark(78); this.away = 24; } return;
    }
    if (this.away > 0) return; for (const n of this.bits) { if (this.prof.knows(n.id)) continue; if (n.id === 'c_crate') { if (o.tech) { this.prof.learn(n.id); continue; } if (!this.crates) continue; } if (n.id === 'c_use' && !o.tech) { if (this.crates || b.session.info!.mode === 'arms') return; continue; } this.at = n; this.t = 0; n.on?.(); b.hud.setHint(n.say(), this.shown, Math.max(this.all, this.shown + 1)); return; }
  }
}
