"""Low-poly ground: one irregular triangle mesh from the battlefield to the horizon, crisp edges along roads, fields and shores.
The height grid of the rules is made from the same triangles, so what you see is what you drive on.
python3 terrain.py [kharan lehrbach sabir shimshal]   -> public/assets/maps/<id>.{json,hgt,low}"""
import sys, json, gzip, math, ctypes, os, numpy as np, cv2, contourpy, triangle
from scipy.spatial import cKDTree
sys.path.insert(0, '/home/claude/work/tools'); import maps
from maps import fbm, pdist, ss, sat, blur, bilin, X, Z, N, X0
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'; SRC = '/home/claude/work/game/public/assets/maps/'; OUT = HERE + '../public/assets/maps/'; os.makedirs(OUT, exist_ok=True)
C = ctypes.CDLL(HERE + 'lowlib.so'); f32 = np.float32; fp = ctypes.POINTER(ctypes.c_float); ip = ctypes.POINTER(ctypes.c_int); SH = json.load(open(HERE + 'shapes.json'))
rng = np.random.default_rng(5)

def decode(id):
    raw = json.load(open(SRC + id + '.json')); u = np.frombuffer(gzip.decompress(open(SRC + id + '.hgt', 'rb').read()), np.uint8); n = N * N; z = u[:n].astype(np.int64) | (u[n:2 * n].astype(np.int64) << 8); r = np.where(z & 1, -((z + 1) >> 1), z >> 1).reshape(N, N)
    q = r.copy(); q[0] = np.cumsum(r[0]); q[:, 0] = np.cumsum(r[:, 0]); d = r.copy(); d[0, :] = 0; d[:, 0] = 0
    # q[j,i] = r + q[j-1,i] + q[j,i-1] - q[j-1,i-1]  =>  cumulative sum in both directions of the residuals
    e = r.copy(); q = np.cumsum(np.cumsum(e, 0), 1); h = (q / 100 + raw['hMin']).astype(f32); fn = raw['far']['n']; far = (u[2 * n:2 * n + fn * fn * 2].view('<u2').reshape(fn, fn) / 8 + raw['far']['min']).astype(f32); return raw, h, far
def encode(h, far, id, raw):
    hm, hM = float(h.min()), float(h.max()); q = np.round((h - hm) * 100).astype(np.int32); res = q.copy(); res[1:, 1:] = q[1:, 1:] - (q[:-1, 1:] + q[1:, :-1] - q[:-1, :-1]); res[0, 1:] = q[0, 1:] - q[0, :-1]; res[1:, 0] = q[1:, 0] - q[:-1, 0]; zz = np.where(res >= 0, res * 2, -res * 2 - 1); assert zz.max() < 65536
    b = (zz & 255).astype(np.uint8).tobytes() + (zz >> 8).astype(np.uint8).tobytes() + b'\0' * 8; open(OUT + id + '.hgt', 'wb').write(gzip.compress(b, 9, mtime=0)); raw['hMin'], raw['hMax'] = hm, hM; raw['far'] = dict(n=2, min=0, size=6400); return (q / 100 + hm).astype(f32)

def contour(phi, eps=.3, step=6.5, lim=505.):
    """lines where phi crosses zero, straightened and cut into pieces of at most `step` metres"""
    out = []
    for l in contourpy.contour_generator(x=np.arange(N) + X0, y=np.arange(N) + X0, z=phi).lines(0.):
        if len(l) < 5: continue
        ring = np.hypot(*(l[0] - l[-1])) < 1e-3; a = cv2.approxPolyDP((l[:-1] if ring else l).astype(f32).reshape(-1, 1, 2), eps, bool(ring)).reshape(-1, 2).astype(float)
        if ring: a = np.concatenate([a, a[:1]])  # a closed line has to stay closed
        if len(a) < 2 or np.abs(np.diff(a, axis=0)).sum() < 6: continue
        o = [a[0]]
        for p, q in zip(a[:-1], a[1:]):
            k = max(1, int(math.ceil(np.hypot(*(q - p)) / step)))
            for j in range(1, k + 1): o.append(p + (q - p) * j / k)
        out.append(np.array(o))
    return out
def rect(x, z, a, b, r): u, v = maps.loc(x, z, r); return np.minimum(a / 2 - np.abs(u), b / 2 - np.abs(v)).astype(f32)
def roadphi(rs):
    d = np.full((N, N), 1e3, f32)
    for r in rs: d = np.minimum(d, pdist(r['p'])[0] - r['w'] / 2)
    return -d
def hexc(s): s = s.lstrip('#'); return np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)], float) / 255
def ramp(t, stops):
    """colour along stops [(t, hex)]"""
    t = np.asarray(t, float); ts = [s[0] for s in stops]; cs = np.array([hexc(s[1]) for s in stops]); return np.stack([np.interp(t, ts, cs[:, k]) for k in range(3)], -1)
def mixc(a, b, t): t = np.asarray(t)[..., None]; return a * (1 - t) + b * t

class Ground:
    def __init__(s, id):
        s.id = id; s.raw, s.h0, s.far = decode(id); s.q = np.array(s.raw['far']['q'], f32); s.half = s.raw['half']; s.rec = np.load(f'/tmp/rec_{id}.npz'); s.sh = SH[id]; s.lines = []; s.points = []; s.edge = np.maximum(np.abs(X), np.abs(Z)); s.phi = {}
    def smooth(s, sig=2.0, keep=None, out=5.5):
        """softer ground; `keep` 0..1 = where the old height must stay"""
        a = blur(s.h0, sig); k = np.zeros((N, N), f32) if keep is None else keep; h = s.h0 * k + a * (1 - k); o = np.clip((s.edge - s.half - 4) / 44, 0, 1); o = o * o * (3 - 2 * o) * (1 - k); s.h = (h * (1 - o) + blur(s.h0, out) * o).astype(f32)
    def H(s, x, z):
        x = np.asarray(x, float); z = np.asarray(z, float); q = s.q; i = np.clip(np.searchsorted(q, x, 'right') - 1, 0, len(q) - 2); j = np.clip(np.searchsorted(q, z, 'right') - 1, 0, len(q) - 2); a = np.clip((x - q[i]) / (q[i + 1] - q[i]), 0, 1); b = np.clip((z - q[j]) / (q[j + 1] - q[j]), 0, 1); F = s.far
        f = (F[j, i] * (1 - a) + F[j, i + 1] * a) * (1 - b) + (F[j + 1, i] * (1 - a) + F[j + 1, i + 1] * a) * b; d = np.maximum(np.abs(x), np.abs(z)); n = bilin(s.h, np.clip(x, -511.9, 511.9), np.clip(z, -511.9, 511.9)); k = np.clip((d - 511) / 60, 0, 1); e = np.where(d <= 512, n, n * (1 - k) + s.farfix(f, x, z) * k); return e
    def farfix(s, f, x, z): return f
    def scatter(s, step_in=8.0, step_out=12.0, dens=None):
        """evenly scattered points, denser in the battlefield"""
        P = []; 
        def grid(a0, a1, st, inner=-1):
            m = np.arange(a0 + st / 2, a1, st); A, B = np.meshgrid(m, m); B = B.copy(); A[1::2] += st / 2; p = np.stack([A.ravel(), B.ravel()], 1); p += rng.uniform(-.36, .36, p.shape) * st; d = np.abs(p).max(1); P.append(p[(d > inner) & (d < a1)])
        grid(-s.half - 6, s.half + 6, step_in); grid(-512, 512, step_out, s.half + 6); grid(-770, 770, 26, 512); grid(-1220, 1220, 46, 770); grid(-2050, 2050, 84, 1220); grid(-3200, 3200, 150, 2050)
        b = 3200.; e = np.linspace(-b, b, 23); P.append(np.concatenate([np.stack([e, 0 * e - b], 1), np.stack([e, 0 * e + b], 1), np.stack([0 * e[1:-1] - b, e[1:-1]], 1), np.stack([0 * e[1:-1] + b, e[1:-1]], 1)])); return np.concatenate(P)
    def net(s):
        """all lines as points and pairs of points"""
        L = [l for l in s.lines]; seg = []; V = []; n = 0
        for l in L: V.append(l); seg += [(n + i, n + i + 1) for i in range(len(l) - 1)]; n += len(l)
        V = np.concatenate(V) if V else np.zeros((0, 2)); seg = np.array(seg, int).reshape(-1, 2)
        if len(V):  # points of different lines that nearly touch become one
            V = np.clip(V, -3200, 3200); t = cKDTree(V); m = np.arange(len(V))
            for a, b in sorted(t.query_pairs(.75)): m[m == m[b]] = m[a]
            u, inv = np.unique(m, return_inverse=True); V = V[u]; seg = inv[seg]; seg = seg[seg[:, 0] != seg[:, 1]]; seg = np.unique(np.sort(seg, 1), axis=0)
        return V, seg
    def build(s, tol, step_in=8.0, step_out=12.0, passes=9, near=1.9):
        V, seg = s.net()
        P = s.scatter(step_in, step_out); 
        if s.points: P = np.concatenate([P] + s.points)
        if len(V): d, _ = cKDTree(V).query(P); P = P[d > near]
        vol = np.empty((N, N), f32); idg = np.empty((N, N), np.int32)
        for it in range(passes):
            A = np.concatenate([V, P]); r = triangle.triangulate(dict(vertices=A, segments=seg), 'pc') if len(seg) else triangle.triangulate(dict(vertices=A)); vv = r['vertices']; T = r['triangles'].astype(np.int32); y = s.H(vv[:, 0], vv[:, 1]); W = np.stack([vv[:, 0], y, vv[:, 1]], 1).astype(f32); vol[:] = s.h
            W = np.ascontiguousarray(W); T = np.ascontiguousarray(T); C.raster(W.ctypes.data_as(fp), T.ctypes.data_as(ip), len(T), vol.ctypes.data_as(fp), idg.ctypes.data_as(ip), N, ctypes.c_float(X0), ctypes.c_float(1.)); err = np.abs(vol - s.h) / tol
            if it == passes - 1: break
            # the worst place of every 7 m square gets a point
            K = 7; m = (N // K) * K; e = err[:m, :m].reshape(m // K, K, m // K, K).transpose(0, 2, 1, 3).reshape(m // K, m // K, -1); b = e.argmax(-1); w = e.max(-1); J, I = np.nonzero(w > 1); pj = J * K + b[J, I] // K; pi_ = I * K + b[J, I] % K; q = np.stack([pi_ + X0, pj + X0], 1).astype(float); 
            if not len(q): break
            d, _ = cKDTree(vv).query(q); q = q[d > np.where(np.abs(q).max(1) > s.half + 8, 5.0, near * .55)]; 
            if len(q) < 12: break
            P = np.concatenate([P, q])
        # flip check: all triangles face up
        a, b, c = W[T[:, 0]], W[T[:, 1]], W[T[:, 2]]; cr = (b[:, 0] - a[:, 0]) * (c[:, 2] - a[:, 2]) - (c[:, 0] - a[:, 0]) * (b[:, 2] - a[:, 2]); T[cr > 0] = T[cr > 0][:, ::-1]; T = T[np.abs(cr) > .02]
        s.V, s.T = W, T; s.err = err; pl = s.edge < s.half; print(s.id, 'points', len(W), 'triangles', len(T), 'in play', int((np.abs(W[T].mean(1))[:, [0, 2]].max(1) < s.half).sum()), 'height difference p50 %.2f p99 %.2f max %.2f' % tuple(np.percentile(np.abs(vol - s.h)[pl], [50, 99, 100]))); return s
    def finish(s, colour, extra=None):
        """quantise, write the height grid from the same triangles, colours and openness"""
        q = np.stack([np.round(s.V[:, 0] * 10), np.round(s.V[:, 1] * 32), np.round(s.V[:, 2] * 10)], 1); assert np.abs(q).max() < 32768, np.abs(q).max(0); q = q.astype(np.int16); V = np.ascontiguousarray((q / np.array([10, 32, 10])).astype(f32)); T = np.ascontiguousarray(s.T.astype(np.int32))
        h = s.h.copy(); C.raster(V.ctypes.data_as(fp), T.ctypes.data_as(ip), len(T), h.ctypes.data_as(fp), None, N, ctypes.c_float(X0), ctypes.c_float(1.)); h = encode(h, None, s.id, s.raw); s.h1 = h
        a, b, c = V[T[:, 0]], V[T[:, 1]], V[T[:, 2]]; nn = np.cross(b - a, c - a); nn *= np.where(nn[:, 1:2] < 0, -1, 1); nn /= np.linalg.norm(nn, axis=1, keepdims=True) + 1e-9; m = (a + b + c) / 3; col, kind = colour(s, m, nn, V[T])
        so = np.empty((N, N), f32); g = np.ascontiguousarray(blur(h, .8)); maps.L.skyocc(maps.P_(g), maps.P_(g), N, ctypes.c_float(1.), maps.P_(so)); so = sat((so - .35) / .65); ao = np.where(np.abs(V[:, [0, 2]]).max(1) < 511, bilin(so, V[:, 0], V[:, 2]), .95)
        c8 = np.clip(np.round(col * 255), 0, 255).astype(np.uint8); a8 = np.clip(np.round(ao * 255), 0, 255).astype(np.uint8)
        # vertices sorted along a curve and triangles by place: neighbours lie together, which compresses well
        cell = lambda p: (np.floor((p[:, 2] + 3300) / 64) * 1000 + np.floor((p[:, 0] + 3300) / 64)); o = np.argsort(cell(m), kind='stable'); T = T[o]; c8 = c8[o]; kind = kind[o]; used = np.full(len(V), -1); flat = T.ravel(); _, first = np.unique(flat, return_index=True); order = flat[np.sort(first)]; used[order] = np.arange(len(order)); T = used[T]; q = q[order]; a8 = a8[order]
        def planes(a): a = np.ascontiguousarray(a); return a.view(np.uint8).reshape(-1, a.dtype.itemsize).T.tobytes()
        dv = np.diff(q, axis=0, prepend=q[:1] * 0).astype(np.int16); dt = np.diff(T.ravel(), prepend=0).astype(np.int32); body = b''.join([planes(dv[:, 0]), planes(dv[:, 1]), planes(dv[:, 2]), a8.tobytes(), planes(dt), c8[:, 0].tobytes(), c8[:, 1].tobytes(), c8[:, 2].tobytes(), kind.astype(np.uint8).tobytes()])
        hd = json.dumps(dict(nv=len(q), nt=len(T))).encode(); hd += b' ' * (-len(hd) % 4); open(OUT + s.id + '.low', 'wb').write(gzip.compress(len(hd).to_bytes(4, 'little') + hd + body, 9, mtime=0))
        r = s.raw; r.update(extra or {}); json.dump(r, open(OUT + s.id + '.json', 'w'), separators=(',', ':')); print(s.id, 'low %d KB, hgt %d KB, json %d KB' % tuple(os.path.getsize(OUT + s.id + e) >> 10 for e in ('.low', '.hgt', '.json')))
        # small picture from above for checking
        im = np.full((1024, 1024, 3), 40, np.uint8); idg = np.full((N, N), -1, np.int32); t2 = np.ascontiguousarray(used[s.T][o].astype(np.int32)) if False else np.ascontiguousarray(T.astype(np.int32)); v2 = np.ascontiguousarray((q / np.array([10, 32, 10])).astype(f32)); tmp = h.copy(); C.raster(v2.ctypes.data_as(fp), t2.ctypes.data_as(ip), len(t2), tmp.ctypes.data_as(fp), idg.ctypes.data_as(ip), N, ctypes.c_float(X0), ctypes.c_float(1.)); nl = nn[o] @ (np.array([.45, .75, .48]) / np.linalg.norm([.45, .75, .48])); lit = c8 * (.55 + .5 * np.clip(nl, 0, 1))[:, None]; im = np.where((idg >= 0)[..., None], lit[np.clip(idg, 0, None)], 40).clip(0, 255).astype(np.uint8); cv2.imwrite(f'/tmp/low_{s.id}.png', im[..., ::-1])

def spots(s, names, pad=1.2):
    """flat places under buildings: their corners become points"""
    raw = s.raw; COL = maps.COL
    for i in raw['inst']:
        n = raw['names'][i[0]]; c = COL[n]['col']
        if not c or COL[n]['kill'] > 0 or n.startswith('rock') or max(abs(i[1]), abs(i[2])) > s.half + 8: continue
        if n in ('bollard', 'kerb', 'hedgehog', 'mast', 'lamp', 'wall_m', 'wall_s'): continue
        ex = (max(abs(k[0]) + k[3] for k in c) + pad) * i[4]; ez = (max(abs(k[2]) + k[5] for k in c) + pad) * i[4]; cy, sy = math.cos(i[3]), math.sin(i[3]); s.points.append(np.array([[i[1] + (a * ex * cy + b * ez * sy), i[2] + (-a * ex * sy + b * ez * cy)] for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]))
def cls(s, name, m): f = s.phi[name]; d = np.abs(m[:, [0, 2]]).max(1); return np.where(d < 511, bilin(f, np.clip(m[:, 0], -511, 511), np.clip(m[:, 2], -511, 511)), -9.)
def grain(n, k=.035, seed=3): return (np.random.default_rng(seed).normal(0, 1, n).clip(-2, 2) * k)[:, None]
_fb = {}
def nz(m, freq, seed, o=4):
    """smooth noise at any place, also far away"""
    k = (freq, seed, o)
    if k not in _fb: _fb[k] = (fbm(freq, o, seed=seed), fbm(freq, o, seed=seed + 50, x0=-3300., cell=6.45))
    a, b = _fb[k]; d = np.abs(m[:, [0, 2]]).max(1); u = np.clip((m[:, 0] + 3300) / 6.45, 0, N - 1.01).astype(int); v = np.clip((m[:, 2] + 3300) / 6.45, 0, N - 1.01).astype(int); return np.where(d < 511, bilin(a, np.clip(m[:, 0], -511, 511), np.clip(m[:, 2], -511, 511)), b[v, u])
if __name__ == '__main__':
    import styles
    for id in (sys.argv[1:] or ['kharan', 'lehrbach', 'sabir', 'shimshal']): getattr(styles, id)()
