import { LEVELS, Pipeline, QUALITY } from './pipeline';

/** What is known about this computer. Kept with the profile, so the next visit starts right. */
export interface Gfx { gpu: string; level: number; /* lowest level that turned out too slow here */ bad: number; /* milliseconds a picture took at the loading screen */ ms: number }
export const SOFT = /swiftshader|llvmpipe|softpipe|software|basic render/;
export function gpuName(pipe: Pipeline): string { try { const g = pipe.r.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); return String(e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER)); } catch { return ''; } }
/** Only where to begin. Fast cards start high, everything built in or unknown starts on Low and climbs once it has been measured. */
export function firstLevel(gpu: string, touch: boolean): number {
  const g = gpu.toLowerCase(); if (SOFT.test(g)) return 0; if (touch) return /apple|adreno \(tm\) [78]\d\d|mali-g7[1-9]|immortalis|xclipse/.test(g) ? 1 : 0;
  if (/apple m\d/.test(g)) return 3; if (/apple/.test(g)) return 2; if (/\brtx\b|radeon rx [5-9]\d{3}|radeon pro [wv5-7]|arc\(tm\) [ab]\d/.test(g)) return 3; if (/gtx (9[78]0|10[678]0|16\d0)\b(?!m)|radeon rx|radeon pro/.test(g)) return 2;
  if (/hd graphics [2-5]\d{3}\b|hd graphics( family)? (\(0x|direct|opengl)|uhd graphics 60\d|radeon(\(tm\))? (hd|r[2-4])\b|geforce (gt )?[2-8]\d{2}m?\b|mali|powervr|videocore|adreno/.test(g)) return 0; return 1;
}
/** a level is left for the next one when a picture took less than this many milliseconds: about what the dearer one (2.1, 1.9 and, on a fine display, 2.6 times) still leaves room for. A wrong guess costs one more loading, once */
const UP = [6.0, 6.6, 0], next = (l: number) => l === 2 ? 10.4 / Math.min(1.5, window.devicePixelRatio || 1) ** 2 : UP[l]; const BUDGET = 13.2, LOAD = 1.25; // ms for 60 pictures a second with a reserve; a battle shows more than an empty field
const med = (a: number[]) => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1] ?? 0; };

/** Finds the level and the resolution this computer can hold, by measuring: once on the loading screen with the real battlefield, then all the time. */
export class Speed {
  auto = true; dyn = true; gfx: Gfx; soft: boolean; private tested = new Set<number>(); /* what happened, for the report */ log: string[] = [];
  constructor(private pipe: Pipeline, saved: Gfx | null | undefined, touch: boolean, private save: (g: Gfx) => void) {
    const gpu = gpuName(pipe); this.soft = SOFT.test(gpu.toLowerCase()); this.gfx = saved && saved.gpu === gpu && saved.level >= 0 && saved.level < LEVELS.length ? { ...saved } : { gpu, level: firstLevel(gpu, touch), bad: 9, ms: 0 }; this.note(`start on ${LEVELS[this.gfx.level]}`);
    const g = pipe.r.getContext() as WebGL2RenderingContext; this.gl = g; this.tq = this.soft ? null : g.getExtension('EXT_disjoint_timer_query_webgl2');
  }
  /** the graphics card in plain words */
  get card(): string { const g = this.gfx.gpu, m = /ANGLE \([^,]*, (.+?)(?: \(0x| Direct3D| OpenGL|, )/.exec(g); return (m ? m[1] : g).replace(/ANGLE Metal Renderer: /, '').replace(/\((R|TM)\)/gi, '').replace(/\s+/g, ' ').trim() || 'unknown'; }
  /** counters of the running battle */
  fresh() { this.frames = this.hitches = this.slow = 0; this.time = 0; }
  private note(s: string) { this.log.push(s); if (this.log.length > 24) this.log.shift(); }
  get level() { return LEVELS.indexOf(this.pipe.q.name); }
  private get top() { return 1 / this.pipe.q.scale; } private get low() { return this.soft ? .5 : this.pipe.q.lean ? .62 : .6; }
  // ---- on the loading screen -------------------------------------------------------
  /** Draws a few pictures of the battlefield and waits for each. Returns the level to load instead, or -1 when this one is right. */
  settle(draw: (view: number) => void, stay = false): number {
    const P = this.pipe, L = this.level, px = new Uint8Array(4), g = this.gl; const wait = () => { P.r.setRenderTarget(null); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); };
    const shot = () => { let sum = 0; for (let v = 0; v < 2; v++) { let best = 1e9; for (let i = 0; i < 4; i++) { const t = performance.now(); draw(v); draw(v); wait(); const d = (performance.now() - t) / 2; best = Math.min(best, d); if (d > 90 && i) break; if (d > 250) break; } sum += best; } return sum / 2; };
    P.setScale(1); draw(0); wait(); const t1 = shot() * LOAD; P.setScale(.6); draw(0); wait(); const t2 = shot() * LOAD; this.gfx.ms = +t1.toFixed(1); this.tested.add(L); this.note(`${P.q.name}: ${t1.toFixed(1)} ms, at 60% ${t2.toFixed(1)} ms`);
    // a picture costs a (the same at every size) + b * size^2
    const b = this.b = Math.max(.02, (t1 - t2) / (1 - .36)), a = this.a = Math.max(.05, t1 - b), up = Math.min(this.top, this.size(BUDGET * .8)); let s = t1 > BUDGET ? Math.min(1, this.size(BUDGET)) : Math.max(1, up);
    if (this.auto && !stay) { if (L > 0 && (a > BUDGET * .9 || s < .74)) { this.gfx.bad = Math.min(this.gfx.bad, L); return this.go(L - (L > 1 && s < .36 ? 2 : 1)); } if (L < 3 && L + 1 < this.gfx.bad && !this.tested.has(L + 1) && t1 < next(L)) return this.go(L === 1 && t1 < 1.9 && this.gfx.bad > 3 ? 3 : L + 1); }
    if (a > BUDGET * .9) s = Math.max(s, Math.min(1, Math.sqrt(.25 * a / b))); /* a smaller picture would hardly help */ P.setScale(this.dyn ? Math.min(this.top, Math.max(this.low, s)) : 1); this.keep(L); this.reset(); return -1;
  }
  private a = .25; private b = .75; /** the size at which a picture takes that long; g = what it takes now, at size s */ private size(ms: number, g = this.a + this.b, s = 1) { const k = g / (this.a + this.b * s * s); return Math.sqrt(Math.max(0, ms / k - this.a) / this.b); }
  private go(l: number) { this.note(`-> ${LEVELS[l]}`); return l; }
  private keep(l: number) { if (this.auto && (this.gfx.level !== l || this.gfx.ms)) { this.gfx.level = l; this.save(this.gfx); } }
  // ---- while playing ---------------------------------------------------------------
  private gl: WebGL2RenderingContext; private tq: any; private qs: WebGLQuery[] = []; private free: WebGLQuery[] = []; private open: WebGLQuery | null = null; private I: number[] = []; private C: number[] = []; private Gq: number[] = []; private t = 0; /* answers still under way that belong to another size */ private old = 0; private skip = 0;
  /** seconds until a larger picture may be tried, and how long that takes to come next time */ private hold = 0; private wait = 4; private upAt = -99; private good = 0; private age = 0; private peak = 0;
  /** a smaller picture on trial: size, time and card clock before */ private trial: { s: number; i: number; g: number } | null = null; /* seconds for which the size is left alone because it does not matter, and how long next time */ private calm = 0; private rest = 20; private stuck = 0;
  /** smoothed, for the display and the report: time between pictures, processor and graphics work in one */
  ft = 16; js = 0; gpu = -1; slow = 0; /* pictures that took longer than a tenth of a second */ hitches = 0; frames = 0; time = 0; /* true when the level is too much even at the smallest picture */ tooMuch = false;
  /** the browser (saving the battery) or the display allows 30 pictures a second, and neither the card nor the processor is the reason */ capped = false;
  reset() { this.clear(); this.t = 0; this.skip = 1.4; this.hold = 1.2; this.wait = 6; this.upAt = -99; this.good = this.stuck = this.calm = this.peak = 0; this.rest = 20; this.trial = null; this.tooMuch = this.capped = false; }
  begin() { const q = this.tq; if (!q || this.open || this.qs.length > 5) return; const o = this.free.pop() ?? this.gl.createQuery(); if (!o) return; this.gl.beginQuery(q.TIME_ELAPSED_EXT, o); this.open = o; }
  end() { const q = this.tq; if (!q) return; if (this.open) { this.gl.endQuery(q.TIME_ELAPSED_EXT); this.qs.push(this.open); this.open = null; } /* answers are fetched even when the queue is full */ const g = this.gl, bad = g.getParameter(q.GPU_DISJOINT_EXT); while (this.qs.length && g.getQueryParameter(this.qs[0], g.QUERY_RESULT_AVAILABLE)) { const o = this.qs.shift()!, ns = g.getQueryParameter(o, g.QUERY_RESULT) as number; this.free.push(o); if (this.old > 0) { this.old--; continue; } if (!bad && ns > 0) { this.Gq.push(ns / 1e6); if (this.Gq.length > 24) this.Gq.shift(); this.gpu = this.gpu < 0 ? ns / 1e6 : this.gpu + (ns / 1e6 - this.gpu) * .06; } } }
  private noClock(why: string) { this.tq = null; this.gpu = -1; this.Gq.length = 0; this.note(why); }
  /** called once for every picture: seconds since the last one, what the processor needed for it, and whether a battle or the garage is on screen */
  tick(real: number, js: number, where: '' | 'garage' | 'battle') {
    const ms = real * 1000; this.ft += (Math.min(ms, 400) - this.ft) * .06; this.js += (js - this.js) * .06; if (!where) return; const play = where === 'battle'; if (play) { this.frames++; this.time += real; if (ms > 100) this.hitches++; if (ms > 25) this.slow++; } else this.upTime += real; if (this.skip > 0) { this.skip -= Math.min(real, .25); return; }
    this.I.push(Math.min(ms, 400)); this.C.push(js); this.sum += Math.min(ms, 400); while (this.I.length > 10 && this.sum > 1100) { this.sum -= this.I.shift()!; this.C.shift(); } this.t += real; if (this.t < .35 || this.I.length < (ms > 60 ? 4 : 10)) return; const dt = this.t; this.t = 0; this.hold -= dt; this.calm -= dt; this.age += dt; if (this.trial && this.age < .8) return;
    // the mean without the longest two (single stalls): a card that is a little too slow shows every tenth picture twice, which a median would not notice
    const P = this.pipe, s = P.rs, a = [...this.I].sort((x, y) => x - y), n = a.length, m = n > 9 ? n - 2 : n; let i = 0; for (let k = 0; k < m; k++) i += a[k] / m; const g = this.Gq.length > 3 ? med(this.Gq) : -1, c = med(this.C), min = this.dyn ? Math.min(play ? this.low : .75, s) : s, max = this.dyn ? g >= 0 ? this.top : Math.min(1, this.top) : s;
    if (g > i * 1.7 && this.Gq.length > 5) { this.noClock('the card clock shows more than is possible'); return; } // a picture cannot keep the card busy longer than the time between two of them
    if (g >= 0) this.peak = Math.max(g, this.peak * Math.exp(-dt / 14)); const heavy = g > 14.3, late = i > (g >= 0 ? 19.5 : 17.3);
    if (this.trial) { const o = this.trial; this.trial = null; if (i > o.i * .93) { this.set(o.s); this.calm = this.rest; this.rest = Math.min(300, this.rest * 2); return; } /* no help: the card is not the reason */ if (o.g >= 0) { this.noClock('the card clock shows less than there is'); return; } }
    // the same time between all pictures, and nobody busy for most of it: that is the display, or the browser saving the battery
    const even = a[Math.floor(n * .88)] - a[Math.floor(n * .1)] < 3.5 && i < 37 && c < i * .7 && (g >= 0 ? g < i * .72 : this.calm > 0 || i < 21); this.capped = even && i > 30;
    if (heavy || late && !even) {
      this.good = 0; const again = this.time + this.upTime - this.upAt < 20; /* the larger picture did not last: wait longer before the next try */
      if (heavy && s > min + .01) { this.wait = again ? Math.min(120, this.wait * 2) : Math.max(8, this.wait / 2); this.upAt = -99; this.set(Math.max(min, Math.min(s - .05, Math.max(s * .7, this.size(11.5, g, s)))), this.wait); }
      else if (!heavy && s > min + .01 && this.calm <= 0) { if (g < 0 && again) { this.wait = Math.min(120, this.wait * 2); this.upAt = -99; this.set(Math.max(min, s - .1), this.wait); } else { this.trial = { s, i, g }; this.set(Math.max(min, s * .78), 10); } }
      else if (play && (this.stuck += dt * (i > 45 ? 2.5 : i > 22 ? 1 : .35)) > (s > min + .01 ? 12 : 6)) this.tooMuch = true;
    } else {
      this.stuck = Math.max(0, this.stuck - dt); if (this.hold > 0 || s > max - .01 || c > 11) { this.good = 0; return; }
      if (g >= 0) { const w = Math.min(max, s + .15, this.size(10.5, this.peak, s)); if (w >= s + .049) { this.good += dt; if (this.good > 2) { this.set(Math.floor(w * 20 + .01) / 20, 2); this.upAt = this.time + this.upTime; } } else this.good = 0; }
      else if (i < 17 || even) { this.good += dt; if (this.good > 5) { this.set(s + .05, 4); this.upAt = this.time + this.upTime; } } else this.good = 0;
    }
  }
  private sum = 0; private upTime = 0;
  /** another size of the picture; the next larger one not before `hold` seconds */
  private set(s: number, hold = 0) { const o = this.pipe.rs, f = (x: number) => this.a + this.b * x * x; this.pipe.setScale(s); this.peak *= f(this.pipe.rs) / f(o); this.hold = Math.max(this.hold, hold); this.good = 0; this.clear(); }
  private clear() { this.I.length = this.C.length = this.Gq.length = 0; this.sum = this.age = 0; this.old = this.qs.length; }
  /** one level down, remembered; returns its name, or '' when there is none */
  lower(): string { const L = this.level; if (!this.auto || L <= 0) return ''; this.gfx.bad = Math.min(this.gfx.bad, L); this.gfx.level = L - 1; this.save(this.gfx); this.note(`too slow in battle -> ${LEVELS[L - 1]}`); return LEVELS[L - 1]; }
}
void QUALITY;
