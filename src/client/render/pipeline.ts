import * as THREE from 'three';
import { FSQ_VS } from './glsl';
import { G, L_MAIN, L_SHADOW, L_STATIC, raw, SW, U } from './globals';

/** every level shows the same picture; they differ in sharpness, soft edges, glow and how much grows on the ground */
export interface Quality { name: string; scale: number; dpr: number; msaa: number; /* shadows of what stands still, of what moves */ shadow: number; dyn: number; hard: boolean; bloom: boolean; grass: number; trees: number; particles: number; /* drawn straight onto the screen */ direct: boolean; lean: boolean }
export const LEVELS = ['light', 'low', 'medium', 'high', 'ultra'];
export const QUALITY: Record<string, Quality> = {
  light: { name: 'light', scale: .85, dpr: 1, msaa: 0, shadow: 2048, dyn: 512, hard: true, bloom: false, grass: .35, trees: .6, particles: .5, direct: true, lean: true },
  low: { name: 'low', scale: 1, dpr: 1, msaa: 2, shadow: 2048, dyn: 1024, hard: true, bloom: false, grass: .6, trees: .8, particles: .75, direct: false, lean: true },
  medium: { name: 'medium', scale: 1, dpr: 1, msaa: 4, shadow: 3072, dyn: 1024, hard: false, bloom: true, grass: 1, trees: 1, particles: 1, direct: false, lean: false },
  high: { name: 'high', scale: 1, dpr: 1.5, msaa: 4, shadow: 4096, dyn: 1536, hard: false, bloom: true, grass: 1.4, trees: 1.3, particles: 1.2, direct: false, lean: false },
  ultra: { name: 'ultra', scale: 1, dpr: 2, msaa: 4, shadow: 4096, dyn: 2048, hard: false, bloom: true, grass: 1.9, trees: 1.7, particles: 1.3, direct: false, lean: false },
};
const tri = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); return g; })();
class Pass {
  scene = new THREE.Scene(); cam = new THREE.Camera(); mat: THREE.RawShaderMaterial;
  constructor(fs: string, public u: U, o: Partial<THREE.ShaderMaterialParameters> = {}) { this.mat = raw(FSQ_VS, 'precision highp float;\n' + fs, u, { depthTest: false, depthWrite: false, ...o }); const m = new THREE.Mesh(tri, this.mat); m.frustumCulled = false; this.scene.add(m); }
  run(r: THREE.WebGLRenderer, t: THREE.WebGLRenderTarget | null) { r.setRenderTarget(t); r.render(this.scene, this.cam); }
}
const LDR8 = { type: THREE.UnsignedByteType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, stencilBuffer: false, generateMipmaps: false } as const;
const DOWN_FS = /*glsl*/`in vec2 vUv; out vec4 o; uniform sampler2D uT; uniform vec2 uPx; uniform float uFirst;
vec3 s(vec2 d){vec3 c=texture(uT,vUv+d*uPx).rgb;if(uFirst>.5){float l=max(c.r,max(c.g,c.b));c*=smoothstep(.80,1.,l);}return c;}
void main(){o=vec4((s(vec2(-1,-1))+s(vec2(1,-1))+s(vec2(-1,1))+s(vec2(1,1)))*.25,1.);}`;
const UP_FS = /*glsl*/`in vec2 vUv; out vec4 o; uniform sampler2D uT; uniform vec2 uPx; void main(){vec3 c=texture(uT,vUv).rgb*2.;c+=texture(uT,vUv+uPx*vec2(1,1)).rgb+texture(uT,vUv+uPx*vec2(-1,1)).rgb+texture(uT,vUv+uPx*vec2(1,-1)).rgb+texture(uT,vUv+uPx*vec2(-1,-1)).rgb;o=vec4(c/6.*.8,1.);}`;
const FINAL_FS = /*glsl*/`in vec2 vUv; out vec4 o; uniform sampler2D uC,uB; uniform float uBk; uniform vec4 uMix; void main(){vec3 c=texture(uC,vUv).rgb;if(uBk>0.){vec3 b=texture(uB,vUv).rgb*uBk;c=1.-(1.-c)*(1.-b);}vec2 p=vUv-.5;c*=1.-dot(p,p)*.22;o=vec4(c,1.);}`;
/** red edges when badly hit, black while a picture fades: laid over the finished picture only when needed */
const VEIL_FS = /*glsl*/`in vec2 vUv; out vec4 o; uniform vec4 uMix; void main(){vec2 p=vUv-.5;float k=uMix.x*smoothstep(.10,.50,dot(p,p));o=vec4(vec3(.80,.13,.09)*k*(1.-uMix.y),1.-(1.-k)*(1.-uMix.y));}`;

export class Pipeline {
  r: THREE.WebGLRenderer; q: Quality; w = 1; h = 1; rs = 1; iw = 1; ih = 1; cw = 0; ch = 0;
  main: THREE.WebGLRenderTarget | null = null; bloom: THREE.WebGLRenderTarget[] = []; still!: THREE.WebGLRenderTarget; move!: THREE.WebGLRenderTarget;
  private pDown; private pUp; private pFinal; private pVeil; fxScene = new THREE.Scene(); sunVisible = 0; stats = { draws: 0, tris: 0, shDraws: 0 };
  /** the square that the still shadows cover: half width, lowest and highest ground, centre */ area = { half: 360, lo: -5, hi: 60, x: 0, z: 0 };
  /** where moving shadows are wanted: centre and half width */ focus = new THREE.Vector4(0, 0, 0, 50);
  /** measures the graphics card's time for a picture where the browser allows it */ timer: { begin(): void; end(): void } | null = null;
  constructor(canvas: HTMLCanvasElement, q: Quality) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, depth: true, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }); this.q = q; r.autoClear = false; r.info.autoReset = false; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.shadowMap.enabled = false; r.sortObjects = true; const T = () => ({ value: null as any });
    this.pDown = new Pass(DOWN_FS, { uT: T(), uPx: { value: new THREE.Vector2() }, uFirst: { value: 0 } }); this.pUp = new Pass(UP_FS, { uT: T(), uPx: { value: new THREE.Vector2() } }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, transparent: true }); this.pFinal = new Pass(FINAL_FS, { uC: T(), uB: T(), uBk: { value: 0 } });
    this.pVeil = new Pass(VEIL_FS, { uMix: { value: new THREE.Vector4() } }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation, transparent: true }); SW.hard = q.hard; this.makeShadows();
  }
  private depthRT(s: number) { const d = new THREE.DepthTexture(s, s, THREE.UnsignedShortType); d.compareFunction = THREE.LessEqualCompare; d.minFilter = d.magFilter = THREE.LinearFilter; return new THREE.WebGLRenderTarget(s, s, { format: THREE.RedFormat, type: THREE.UnsignedByteType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true, depthTexture: d, generateMipmaps: false }); }
  private makeShadows() { this.still?.dispose(); this.move?.dispose(); this.still = this.depthRT(this.q.shadow); this.move = this.depthRT(this.q.dyn); G.uShS.value = this.still.depthTexture; G.uShD.value = this.move.depthTexture; this.renew(); }
  setQuality(q: Quality) { this.q = q; SW.hard = q.hard; this.makeShadows(); this.resize(this.cw, this.ch, true); }
  resize(cssW: number, cssH: number, force = false) { if (!force && this.cw === cssW && this.ch === cssH) return; this.cw = cssW; this.ch = cssH; const dpr = Math.min(window.devicePixelRatio || 1, this.q.dpr); this.r.setPixelRatio(1); this.w = Math.max(16, Math.round(cssW * dpr)); this.h = Math.max(16, Math.round(cssH * dpr)); this.stale = true; if (force || !this.made) this.alloc(); }
  setScale(s: number) { s = Math.round(s * 20) / 20; if (Math.abs(s - this.rs) < .01) return; this.rs = s; this.stale = true; }
  private made = false; private stale = false; /** a new size is used from the start of the next picture: changing the canvas after drawing would show an empty one */ apply() { if (this.stale) this.alloc(); }
  private alloc() {
    this.stale = false; this.made = true; this.main?.dispose(); this.main = null; this.bloom.forEach(b => b.dispose()); this.bloom = []; const w = this.iw = Math.max(16, Math.round(this.w * this.rs * this.q.scale)), h = this.ih = Math.max(16, Math.round(this.h * this.rs * this.q.scale)); this.r.setSize(w, h, false); if (this.q.direct) return;
    this.main = new THREE.WebGLRenderTarget(w, h, { ...LDR8, depthBuffer: true, samples: this.q.msaa, resolveDepthBuffer: false, resolveStencilBuffer: false }); if (this.q.bloom) { let bw = Math.ceil(w / 4), bh = Math.ceil(h / 4); for (let i = 0; i < 4 && bw > 8 && bh > 8; i++) { this.bloom.push(new THREE.WebGLRenderTarget(bw, bh, LDR8)); bw = Math.ceil(bw / 2); bh = Math.ceil(bh / 2); } }
  }
  // ---- shadows --------------------------------------------------------------------
  private lx = new THREE.Vector3(1, 0, 0); private ly = new THREE.Vector3(0, 1, 0); private box = { x0: 0, x1: 1, y0: 0, y1: 1, z0: 0, z1: 1 }; private cam = new THREE.OrthographicCamera(); private bias = new THREE.Matrix4(); private v = new THREE.Vector3(); private todo: { x: number; y: number; r: number }[] = []; private all = true;
  /** the sun or the place has changed: find the smallest frame around the battlefield as the sun sees it */
  renew() {
    const s = G.uSun.value, A = this.area, c: THREE.Vector3[] = []; for (const x of [-1, 1]) for (const z of [-1, 1]) for (const y of [A.lo, A.hi]) c.push(new THREE.Vector3(A.x + x * A.half, y, A.z + z * A.half)); const a = new THREE.Vector3(s.z, 0, -s.x); if (a.lengthSq() < 1e-6) a.set(1, 0, 0); a.normalize(); const b = new THREE.Vector3().crossVectors(s, a).normalize(); let best = 1e18;
    for (let k = 0; k < 36; k++) { const t = k * Math.PI / 72, X = a.clone().multiplyScalar(Math.cos(t)).addScaledVector(b, Math.sin(t)), Y = new THREE.Vector3().crossVectors(s, X); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9; for (const p of c) { const u = p.dot(X), v = p.dot(Y), w = p.dot(s); x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v); z0 = Math.min(z0, w); z1 = Math.max(z1, w); } const q = (x1 - x0) * (y1 - y0); if (q < best) { best = q; this.lx.copy(X); this.ly.copy(Y); this.box = { x0, x1, y0, y1, z0: z0 - 4, z1: z1 + 40 }; } }
    const B = this.box; this.frame(B.x0, B.x1, B.y0, B.y1); this.bias.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1); G.uShM.value.multiplyMatrices(this.bias, this.cam.projectionMatrix).multiply(this.cam.matrixWorldInverse); const px = Math.max(B.x1 - B.x0, B.y1 - B.y0) / this.q.shadow; G.uShP.value.set(1 / this.q.shadow, 1 / this.q.dyn, .05 + px * .55, 1); this.all = true;
  }
  /** something in the picture of still shadows has changed */ dirty(x: number, y: number, z: number, r: number) { const p = this.v.set(x, y, z); if (this.todo.length < 12) this.todo.push({ x: p.dot(this.lx), y: p.dot(this.ly), r }); else this.all = true; }
  private frame(x0: number, x1: number, y0: number, y1: number) { const C = this.cam, B = this.box, s = G.uSun.value; C.left = x0; C.right = x1; C.bottom = y0; C.top = y1; C.near = 0; C.far = B.z1 - B.z0; C.position.set(0, 0, 0).addScaledVector(s, B.z1); C.up.copy(this.ly); C.lookAt(this.v.copy(C.position).sub(s)); C.updateProjectionMatrix(); C.updateMatrixWorld(); return C; }
  private stills(scene: THREE.Scene) {
    if (!this.all && !this.todo.length) return; const r = this.r, B = this.box, S = this.q.shadow, t = this.still, X = B.x1 - B.x0, Y = B.y1 - B.y0; const jobs = this.all ? [{ x: (B.x0 + B.x1) / 2, y: (B.y0 + B.y1) / 2, r: 1e9 }] : this.todo.splice(0, 2); if (this.all) this.todo.length = 0; this.all = false;
    for (const j of jobs) { const i0 = Math.max(0, Math.floor((j.x - j.r - B.x0) / X * S)), i1 = Math.min(S, Math.ceil((j.x + j.r - B.x0) / X * S)), j0 = Math.max(0, Math.floor((j.y - j.r - B.y0) / Y * S)), j1 = Math.min(S, Math.ceil((j.y + j.r - B.y0) / Y * S)); if (i1 <= i0 || j1 <= j0) continue; const c = this.frame(B.x0 + i0 / S * X, B.x0 + i1 / S * X, B.y0 + j0 / S * Y, B.y0 + j1 / S * Y); c.layers.set(L_STATIC); t.viewport.set(i0, j0, i1 - i0, j1 - j0); t.scissor.copy(t.viewport); t.scissorTest = true; r.setRenderTarget(t); r.clear(false, true, false); /* the outermost line stays empty: whatever lies outside the picture is in the sun */ t.scissor.set(Math.max(1, i0), Math.max(1, j0), Math.min(S - 1, i1) - Math.max(1, i0), Math.min(S - 1, j1) - Math.max(1, j0)); r.setRenderTarget(t); r.render(scene, c); }
  }
  private moving(scene: THREE.Scene) {
    const r = this.r, B = this.box, f = this.focus, S = this.q.dyn, R = f.w, px = 2 * R / S, p = this.v.set(f.x, f.y, f.z), a = Math.round(p.dot(this.lx) / px) * px, b = Math.round(p.dot(this.ly) / px) * px, c = this.frame(a - R, a + R, b - R, b + R), t = this.move; c.layers.set(L_SHADOW); r.setRenderTarget(t); t.viewport.set(0, 0, S, S); t.scissor.set(0, 0, S, S); t.scissorTest = true; r.clear(false, true, false); t.viewport.set(0, 0, S, S); t.scissor.set(1, 1, S - 2, S - 2); r.setRenderTarget(t); r.render(scene, c); const kx = (B.x1 - B.x0) / (2 * R), ky = (B.y1 - B.y0) / (2 * R); G.uShO.value.set(kx, ky, (B.x0 - a + R) / (2 * R), (B.y0 - b + R) / (2 * R));
  }
  // ---- picture ----------------------------------------------------------------------
  render(scene: THREE.Scene, cam: THREE.PerspectiveCamera, o: { hurt?: number; fade?: number; shadows?: boolean } = {}) { this.apply(); this.timer?.begin(); this.draw(scene, cam, o); this.timer?.end(); }
  private draw(scene: THREE.Scene, cam: THREE.PerspectiveCamera, o: { hurt?: number; fade?: number; shadows?: boolean }) {
    const r = this.r, q = this.q; cam.updateMatrixWorld(); G.uCam.value.setFromMatrixPosition(cam.matrixWorld); r.info.reset(); const pass = scene.userData.pass as ((k: number) => void) | undefined; if (o.shadows !== false) { if (this.all || this.todo.length) { pass?.(2); this.stills(scene); } pass?.(1); this.moving(scene); } pass?.(0); this.stats.shDraws = r.info.render.calls;
    r.setRenderTarget(this.main); r.setClearColor(0, 1); r.clear(true, true, false); cam.layers.set(L_MAIN); r.render(scene, cam); r.render(this.fxScene, cam);
    if (this.main) { const f = this.pFinal.u; f.uC.value = this.main.texture; const n = this.bloom.length; if (n) { const d = this.pDown.u; let src: THREE.WebGLRenderTarget = this.main; for (let i = 0; i < n; i++) { d.uT.value = src.texture; d.uPx.value.set(1 / src.width, 1 / src.height); d.uFirst.value = i ? 0 : 1; this.pDown.run(r, this.bloom[i]); src = this.bloom[i]; } const p = this.pUp.u; for (let i = n - 1; i > 0; i--) { p.uT.value = this.bloom[i].texture; p.uPx.value.set(1 / this.bloom[i].width, 1 / this.bloom[i].height); this.pUp.run(r, this.bloom[i - 1]); } f.uB.value = this.bloom[0].texture; } f.uBk.value = n ? .20 : 0; this.pFinal.run(r, null); }
    const hurt = o.hurt ?? 0, fade = 1 - (o.fade ?? 1); if (hurt > .004 || fade > .004) { this.pVeil.u.uMix.value.set(Math.min(1, hurt), Math.min(1, fade), 0, 0); this.pVeil.run(r, null); } this.stats.draws = r.info.render.calls; this.stats.tris = r.info.render.triangles;
  }
}
