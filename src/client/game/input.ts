import { clamp } from '../../shared/math';
export type Act = 'fwd' | 'back' | 'left' | 'right' | 'brake' | 'fire' | 'sight' | 'ammo1' | 'ammo2' | 'ammo3' | 'smoke' | 'repair' | 'special' | 'support' | 'tech' | 'help' | 'thermal' | 'look' | 'board' | 'map' | 'ping' | 'radio' | 'menu';
export const ACT_NAME: Record<Act, string> = { fwd: 'Drive forward', back: 'Reverse', left: 'Turn left', right: 'Turn right', brake: 'Brake', fire: 'Fire', sight: 'Gunner sight', ammo1: 'Ammunition 1', ammo2: 'Ammunition 2', ammo3: 'Ammunition 3', smoke: 'Smoke screen', repair: 'Damage control', special: 'Special ability', support: 'Artillery strike', tech: 'Use the sci-fi item', help: 'What does what?', thermal: 'Thermal view', look: 'Look around (hold)', board: 'Scoreboard (hold)', map: 'Large map', ping: 'Mark a spot', radio: 'Radio calls', menu: 'Menu' };
export const DEFAULT_BINDS: Record<Act, string[]> = { fwd: ['KeyW', 'ArrowUp'], back: ['KeyS', 'ArrowDown'], left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'], brake: ['Space'], fire: ['Mouse0'], sight: ['Mouse2', 'ShiftLeft'], ammo1: ['Digit1'], ammo2: ['Digit2'], ammo3: ['Digit3'], smoke: ['KeyE'], repair: ['KeyR'], special: ['KeyQ'], support: ['KeyG'], tech: ['KeyF'], help: ['KeyH'], thermal: ['KeyT'], look: ['KeyC'], board: ['Tab'], map: ['KeyM'], ping: ['KeyZ', 'Mouse1'], radio: ['KeyV'], menu: ['Escape'] };
export const keyName = (c: string) => !c ? '—' : c.replace(/^Key|^Digit/, '').replace('Arrow', '').replace('Mouse0', 'Left click').replace('Mouse2', 'Right click').replace('Mouse1', 'Middle click').replace('ShiftLeft', 'Shift').replace('ControlLeft', 'Ctrl').replace('Escape', 'Esc');
export interface InputOpts { sens: number; sensSight: number; invertY: boolean; binds: Partial<Record<Act, string[]>>; padSens: number }

/** keyboard, mouse, gamepad and touch merged into one set of actions */
export class Input {
  down = new Set<string>(); private hit = new Set<Act>(); dx = 0; dy = 0; wheel = 0; locked = false; enabled = false; mode: 'mouse' | 'pad' | 'touch' = 'mouse'; private map = new Map<string, Act[]>(); padAxes = [0, 0, 0, 0]; private padPrev: boolean[] = []; private padAct = new Set<Act>(); touch = { on: false, thr: 0, str: 0, dx: 0, dy: 0, act: new Set<Act>() }; onLock: ((l: boolean) => void) | null = null; onAct: ((a: Act) => void) | null = null; capture: ((code: string) => void) | null = null; noLock = false; private edge = [0, 0]; rumbleOn = true;
  constructor(private el: HTMLElement, public o: InputOpts) {
    this.rebind(); const stop = (e: Event) => { if (this.enabled || this.capture) e.preventDefault(); };
    window.addEventListener('keydown', e => { if (this.capture) { e.preventDefault(); const c = this.capture; this.capture = null; c(e.code); return; } const t = e.target as HTMLElement; if (t && /INPUT|TEXTAREA|SELECT/.test(t.tagName) && e.code !== 'Escape') return; if (e.repeat) { if (this.enabled) e.preventDefault(); return; } if (this.press(e.code) && this.enabled) e.preventDefault(); else if (this.enabled && ['Tab', 'Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault(); });
    window.addEventListener('keyup', e => this.release(e.code)); window.addEventListener('blur', () => { this.down.clear(); }); document.addEventListener('visibilitychange', () => { if (document.hidden) this.down.clear(); });
    el.addEventListener('mousedown', e => { if (this.capture) { stop(e); const c = this.capture; this.capture = null; c('Mouse' + e.button); return; } if (!this.enabled) return; e.preventDefault(); if (!this.locked && !this.noLock && this.mode !== 'touch') { this.lock(); if (e.button === 0) return; } this.mode = 'mouse'; this.press('Mouse' + e.button); });
    window.addEventListener('mouseup', e => this.release('Mouse' + e.button)); el.addEventListener('contextmenu', e => e.preventDefault()); window.addEventListener('contextmenu', e => { if (this.enabled) e.preventDefault(); }); for (const g of ['gesturestart', 'gesturechange']) window.addEventListener(g, e => e.preventDefault(), { passive: false });
    window.addEventListener('mousemove', e => { if (!this.enabled) return; if (this.locked) { const l = 260; this.dx += clamp(e.movementX, -l, l); this.dy += clamp(e.movementY, -l, l); if (e.movementX || e.movementY) this.mode = 'mouse'; } else if (this.noLock && this.mode !== 'touch') { this.dx += e.movementX; this.dy += e.movementY; const w = innerWidth, h = innerHeight; this.edge[0] = e.clientX < 24 ? -1 : e.clientX > w - 24 ? 1 : 0; this.edge[1] = e.clientY < 16 ? -.6 : e.clientY > h - 16 ? .6 : 0; } });
    window.addEventListener('wheel', e => { if (!this.enabled) return; e.preventDefault(); this.scroll(e.deltaMode === 1 ? e.deltaY * 33 : e.deltaMode === 2 ? e.deltaY * 400 : e.deltaY); }, { passive: false });
    document.addEventListener('pointerlockchange', () => { this.locked = document.pointerLockElement === el; if (this.locked) { this.ever = true; this.asking = 0; } if (!this.locked) { this.release('Mouse0'); this.release('Mouse2'); } const meant = this.meant; this.meant = false; if (this.locked || !meant) this.onLock?.(this.locked); }); document.addEventListener('pointerlockerror', () => { if (this.legacy) this.refused(); }); document.addEventListener('mouseleave', () => { this.edge = [0, 0]; });
  }
  private wA = 0; private wT = 0; private wS = 0;
  /** one step per notch of a wheel; a trackpad sends a stream of small moves instead: a step at once, then one for every 90 px */
  private scroll(px: number) { if (!px) return; const t = performance.now(), s = Math.sign(px); if (t - this.wT > 180 || s * this.wA < 0) { this.wheel += s; this.wA = 0; this.wS = t; } else { this.wA += px; if (Math.abs(this.wA) >= 90 && t - this.wS > 70) { this.wheel += s; this.wA = 0; this.wS = t; } } this.wT = t; }
  private fails = 0; private ever = false; private legacy = false; private asking = 0;
  /** no lock at all in this frame (embedded page): fall back to moving the view with the free pointer */
  private refused() { this.asking = 0; if (!this.ever && ++this.fails >= 2) { this.noLock = true; this.onLock?.(true); } }
  rebind() { this.map.clear(); for (const a in DEFAULT_BINDS) for (const c of this.o.binds[a as Act] ?? DEFAULT_BINDS[a as Act]) { const l = this.map.get(c) || []; l.push(a as Act); this.map.set(c, l); } }
  lock() {
    if (this.locked || this.noLock || performance.now() - this.asking < 900) return; this.asking = performance.now(); const el = this.el as any, done = () => { this.asking = 0; };
    try { const r = el.requestPointerLock({ unadjustedMovement: true }); if (!r?.then) { this.legacy = true; return; } r.then(done, () => { try { const q = el.requestPointerLock(); if (q?.then) q.then(done, () => this.refused()); } catch { this.refused(); } }); } catch { this.refused(); }
  }
  private meant = false; /** the game lets go of the mouse by itself: that is not the player pressing Esc */
  unlock() { if (document.pointerLockElement) { this.meant = true; document.exitPointerLock(); } }
  private press(c: string) { this.down.add(c); const l = this.map.get(c); if (!l) return false; for (const a of l) { this.hit.add(a); this.onAct?.(a); } return true; }
  private release(c: string) { this.down.delete(c); }
  held(a: Act) { if (this.touch.act.has(a) || this.padAct.has(a)) return true; for (const c of this.o.binds[a] ?? DEFAULT_BINDS[a]) if (this.down.has(c)) return true; return false; }
  /** true once per press */
  took(a: Act) { const h = this.hit.has(a); this.hit.delete(a); return h; }
  fake(a: Act) { this.hit.add(a); this.onAct?.(a); }
  /** poll the pad; returns look speed in radians for this frame */
  poll(dt: number, zoom: number): { yaw: number; pitch: number } {
    let yaw = 0, pitch = 0; const inv = this.o.invertY ? -1 : 1; const k = .0022 * (zoom > 1.2 ? this.o.sensSight : this.o.sens) / Math.max(1, zoom); yaw -= this.dx * k; pitch -= this.dy * k * inv; this.dx = this.dy = 0; if (this.noLock) { yaw -= this.edge[0] * dt * 1.6 / Math.max(1, zoom); pitch -= this.edge[1] * dt / Math.max(1, zoom); }
    if (this.touch.on) { const q = .0052 * this.o.sens / Math.max(1, zoom * .8); yaw -= this.touch.dx * q; pitch -= this.touch.dy * q * inv; this.touch.dx = this.touch.dy = 0; }
    this.padAct.clear(); let p: Gamepad | null = null; try { for (const g of navigator.getGamepads?.() ?? []) if (g && g.connected && g.mapping === 'standard') { p = g; break; } } catch { /* blocked by policy */ }
    if (p) {
      const dz = (v: number, d = .14) => { const a = Math.abs(v); return a < d ? 0 : Math.sign(v) * (a - d) / (1 - d); }; const cv = (v: number) => Math.sign(v) * Math.abs(v) ** 1.9; const ax = [dz(p.axes[0]), dz(p.axes[1]), dz(p.axes[2], .10), dz(p.axes[3], .10)]; this.padAxes = ax; const b = p.buttons.map(x => x.pressed || x.value > .35); const any = ax.some(v => v) || b.some(Boolean); if (any) this.mode = 'pad';
      const s = this.o.padSens * dt / Math.max(1, zoom * .9); yaw -= cv(ax[2]) * 2.9 * s; pitch -= cv(ax[3]) * 1.7 * s * inv; const M: [number, Act][] = [[7, 'fire'], [6, 'sight'], [0, 'brake'], [1, 'special'], [2, 'repair'], [4, 'smoke'], [5, 'tech'], [12, 'support'], [13, 'thermal'], [14, 'ping'], [15, 'radio'], [8, 'board'], [9, 'menu'], [11, 'look']];
      for (const [i, a] of M) if (b[i]) { this.padAct.add(a); if (!this.padPrev[i]) { this.hit.add(a); this.onAct?.(a); } } if (b[3] && !this.padPrev[3]) this.cycle = true; if (b[10] && !this.padPrev[10]) this.wheel += this.zoomFlip = -this.zoomFlip; this.padPrev = b;
    } else this.padAxes = [0, 0, 0, 0]; return { yaw, pitch };
  }
  cycle = false; /** pressing the left stick goes closer and back again */ private zoomFlip = 1;
  drive(): { thr: number; str: number; brake: boolean } { let thr = (this.held('fwd') ? 1 : 0) - (this.held('back') ? 1 : 0), str = (this.held('left') ? 1 : 0) - (this.held('right') ? 1 : 0); const a = this.padAxes; if (a[1] || a[0]) { thr = clamp(thr - a[1] * 1.15, -1, 1); str = clamp(str - a[0], -1, 1); } if (this.touch.on && (this.touch.thr || this.touch.str)) { thr = this.touch.thr; str = this.touch.str; } return { thr, str, brake: this.held('brake') }; }
  rumble(a: number, ms: number) { if (!this.rumbleOn || this.mode !== 'pad') return; try { for (const g of navigator.getGamepads()) if (g) (g as any).vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: clamp(a, 0, 1), weakMagnitude: clamp(a * .6, 0, 1) })?.catch?.(() => { }); } catch { /* not supported */ } }
  clear() { this.hit.clear(); this.wheel = 0; this.cycle = false; }
}
