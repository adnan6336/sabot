/** some hosts only hand out well-known file types to visitors; there the binary packs travel as JSON strings (net.json says "b64": true) */
const PACKED = /\.(low|hgt)$/;
export async function getBin(url: string, b64: boolean): Promise<ArrayBuffer> {
  const j = b64 && PACKED.test(url), r = await fetch(j ? url + '.json' : url); if (!r.ok) throw new Error(url.replace(/^.*assets\//, '') + ' ' + r.status); if (!j) return r.arrayBuffer();
  const t = atob(await r.json() as string), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return u.buffer;
}
