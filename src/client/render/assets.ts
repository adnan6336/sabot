import * as THREE from 'three';
import { getBin } from '../../shared/packed';

export const base = { url: './assets/', b64: false };
type Prog = { done: number; total: number };
export const progress: Prog & { cb: (() => void) | null } = { done: 0, total: 0, cb: null };
const cache = new Map<string, Promise<ArrayBuffer>>();

/** fetch with byte progress, one retry, memoised */
export function bin(path: string): Promise<ArrayBuffer> {
  let p = cache.get(path); if (p) return p;
  const run = async (tries: number): Promise<ArrayBuffer> => {
    try {
      return await getBin(base.url + path, base.b64);
    } catch (e) { if (tries <= 0) throw e; await new Promise(f => setTimeout(f, 600)); return run(tries - 1); }
  };
  progress.total++; p = run(2).then(b => { progress.done++; progress.cb?.(); return b; });
  p.catch(() => cache.delete(path)); cache.set(path, p); return p;
}
export function forget(path: string) { cache.delete(path); }
const mime = (p: string) => p.endsWith('.png') ? 'image/png' : p.endsWith('.jpg') ? 'image/jpeg' : 'image/webp';
export async function bitmap(path: string, size = 0): Promise<ImageBitmap> {
  const b = new Blob([await bin(path)], { type: mime(path) }); forget(path);
  const o: ImageBitmapOptions = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }; if (size) { o.resizeWidth = size; o.resizeHeight = size; o.resizeQuality = 'high'; }
  try { return await createImageBitmap(b, o); } catch { return await createImageBitmap(b); }
}
export async function tex2d(path: string, o: { srgb?: boolean; repeat?: boolean; aniso?: number; size?: number; mips?: boolean; nearest?: boolean } = {}): Promise<THREE.Texture> {
  const im = await bitmap(path, o.size); const t = new THREE.Texture(im as unknown as HTMLImageElement);
  t.flipY = false; t.premultiplyAlpha = false; t.generateMipmaps = o.mips !== false; t.minFilter = o.mips === false ? THREE.LinearFilter : THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = o.aniso ?? 4;
  t.wrapS = t.wrapT = o.repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.colorSpace = o.srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.needsUpdate = true; return t;
}
/** stack images into a texture array (layers uploaded through a canvas so every browser agrees) */
export async function texArray(paths: string[], size: number, o: { srgb?: boolean; aniso?: number; repeat?: boolean } = {}): Promise<THREE.DataArrayTexture> {
  const data = new Uint8Array(size * size * 4 * paths.length); const cv = document.createElement('canvas'); cv.width = cv.height = size; const cx = cv.getContext('2d', { willReadFrequently: true })!;
  const ims = await Promise.all(paths.map(p => bitmap(p)));
  for (let i = 0; i < ims.length; i++) { cx.drawImage(ims[i], 0, 0, size, size); data.set(cx.getImageData(0, 0, size, size).data, i * size * size * 4); ims[i].close(); if (i % 3 === 2) await new Promise(f => setTimeout(f)); }
  const t = new THREE.DataArrayTexture(data, size, size, paths.length); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.colorSpace = o.srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = o.repeat === false ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; t.anisotropy = o.aniso ?? 8; t.needsUpdate = true; t.onUpdate = () => { (t.image as { data: Uint8Array | null }).data = null as unknown as Uint8Array; }; return t;
}
