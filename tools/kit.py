"""a small modelling kit for faceted things: every shape is a list of flat faces with one colour each"""
import ctypes, json, math, os, random, struct, gzip
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); lib = ctypes.CDLL(HERE + '/lowlib.so'); PI = math.pi
PLAIN, TINT, LEAF, GLASS, GLOW, METAL = range(6)
def A(*a): return np.array(a, float)
def hx(h):
    if not isinstance(h, str): return np.asarray(h, float)
    h = h.lstrip('#'); return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], float)
def mixc(a, b, t): return hx(a) * (1 - t) + hx(b) * t
def lit(c, k): c = hx(c); return mixc(c, (255, 250, 240), k) if k > 0 else c * (1 + k)
def nrm(v): v = np.asarray(v, float); l = np.linalg.norm(v); return v / l if l > 1e-12 else v
def ry(a): c, s = math.cos(a), math.sin(a); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
def rx(a): c, s = math.cos(a), math.sin(a); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
def rz(a): c, s = math.cos(a), math.sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
def frame(d, up=(0, 1, 0)):
    """axes for something that points along d: columns side, up, along"""
    d = nrm(d); u = np.asarray(up, float)
    if abs(d @ u) > .98: u = A(0, 0, 1)
    s = nrm(np.cross(u, d)); return np.stack([s, np.cross(d, s), d], 1)
def sat(x): return max(0., min(1., x))

_t = (1 + math.sqrt(5)) / 2
ICO_V = np.array([nrm(v) for v in ((-1, _t, 0), (1, _t, 0), (-1, -_t, 0), (1, -_t, 0), (0, -1, _t), (0, 1, _t), (0, -1, -_t), (0, 1, -_t), (_t, 0, -1), (_t, 0, 1), (-_t, 0, -1), (-_t, 0, 1))])
ICO_F = [(0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11), (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6), (7, 1, 8), (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9), (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1)]
def _tilt(): # put a corner on top: heaps look rounder that way
    a = nrm(ICO_V[0]); R = frame(a)[:, [0, 2, 1]]; return ICO_V @ R
ICO_V = _tilt()
_ico = {0: (ICO_V, ICO_F)}
def ico(k):
    if k in _ico: return _ico[k]
    v, f = ico(k - 1); v = [np.array(p) for p in v]; mid = {}; out = []
    def m(a, b):
        q = (min(a, b), max(a, b))
        if q not in mid: mid[q] = len(v); v.append(nrm(v[a] + v[b]))
        return mid[q]
    for a, b, c in f: x, y, z = m(a, b), m(b, c), m(c, a); out += [(a, x, z), (b, y, x), (c, z, y), (x, y, z)]
    _ico[k] = (np.array(v), out); return _ico[k]
def octa():
    v = np.array([(0, 1, 0), (1, 0, 0), (0, 0, 1), (-1, 0, 0), (0, 0, -1), (0, -1, 0)], float); return v, [(0, 2, 1), (0, 3, 2), (0, 4, 3), (0, 1, 4), (5, 1, 2), (5, 2, 3), (5, 3, 4), (5, 4, 1)]

class M:
    """a model being built; `lod` 0 is the closest look"""
    def __init__(s, lod=0, seed=1): s.F = []; s.lod = lod; s.r = random.Random(seed); s.st = [(np.eye(3), np.zeros(3))]; s.var = .03
    # ---- places
    def at(s, x=0, y=0, z=0, yaw=0, R=None):
        class C:
            def __enter__(c): a, b = s.st[-1]; q = ry(yaw) if R is None else R; s.st.append((a @ q, b + a @ A(x, y, z))); return s
            def __exit__(c, *e): s.st.pop()
        return C()
    # ---- one flat face, corners counter-clockwise seen from outside; soft = directions that are mixed into the normal
    def face(s, p, col, kind=0, w=0, soft=None, k=.5, var=None):
        R, t = s.st[-1]; p = np.asarray(p, float) @ R.T + t; v = s.var if var is None else var; c = hx(col) * (1 + (s.r.random() * 2 - 1) * v); s.F.append((p, np.clip(c, 0, 255), kind, w, None if soft is None else np.asarray(soft, float) @ R.T, k))
    def out(s, p, col, c0, **o):
        """a face of a convex thing: turned away from the middle c0"""
        p = np.asarray(p, float); n = np.zeros(3); m = p.mean(0)
        for i in range(len(p)): n += np.cross(p[i] - m, p[(i + 1) % len(p)] - m)
        s.face(p if n @ (m - np.asarray(c0, float)) >= 0 else p[::-1], col, **o)
    # ---- skins between rings of equal length
    def loft(s, rings, col, cap=(False, True), cols=None, capcol=None, **o):
        R = [np.asarray(r, float) for r in rings]; n = len(R[0]); C = [r.mean(0) for r in R]
        for i in range(len(R) - 1):
            a, b = R[i], R[i + 1]; c = col if cols is None else cols[i]; m = (C[i] + C[i + 1]) / 2
            for j in range(n):
                q = (j + 1) % n; p = [a[j], a[q], b[q], b[j]]; p = [x for k, x in enumerate(p) if np.linalg.norm(x - p[k - 1]) > 1e-5]
                if len(p) >= 3: s.out(p, c, m, **o)
        for e, on in ((0, cap[0]), (-1, cap[1])):
            if on: d = C[1] - C[0] if e == 0 else C[-2] - C[-1]; s.out(R[e], (capcol if capcol is not None else col if cols is None else cols[e]), C[e] + d * .01 + nrm(d) * .01, **o)
    def block(s, c, size, col, b=.0, top=None, rot=None, taper=(1, 1), bottom=False, edge=.16, **o):
        """box with cut edges; c = its middle; the underside is left out unless asked for"""
        hx_, hy, hz = np.asarray(size, float) / 2; T = np.eye(3) if rot is None else rot; c = A(*c); tx, tz = taper; b = min(b, hx_ * .9, hz * .9, hy * .9)
        if s.lod >= 2: b = 0
        def ring(y, e, kx=1, kz=1):
            x, z = hx_ * kx - e, hz * kz - e; q = b
            p = [(x, z)] if q <= 0 else None
            P = [(x - q, z), (x, z - q), (x, -z + q), (x - q, -z), (-x + q, -z), (-x, -z + q), (-x, z - q), (-x + q, z)] if q > 0 else [(x, z), (x, -z), (-x, -z), (-x, z)]
            return np.array([(u, y, v) for u, v in P]) @ T.T + c
        if b <= 0:
            r = [ring(-hy, 0), ring(hy, 0, tx, tz)]; s.loft(r, col, (bottom, True), capcol=top, **o); return
        e = lit(col, edge); m = c; lo, hi, tp = ring(-hy, 0), ring(hy - b, 0, 1 + (tx - 1) * (1 - b / (2 * hy)), 1 + (tz - 1) * (1 - b / (2 * hy))), ring(hy, b, tx, tz)
        for j in range(8):
            q = (j + 1) % 8; s.out([lo[j], lo[q], hi[q], hi[j]], e if j % 2 == 0 else col, m, **o); s.out([hi[j], hi[q], tp[q], tp[j]], e, m, **o)
        s.out(tp, top if top is not None else col, m, **o)
        if bottom: s.out(lo, col, m, **o)
    def tube(s, pts, r, n, col, cap=(False, True), ph=0., **o):
        """round thing along points; r = one radius or one for each point"""
        P = [A(*p) for p in pts]; k = len(P); r = [r] * k if np.isscalar(r) else r; R = []; up = None
        for i, p in enumerate(P):
            d = nrm(P[min(i + 1, k - 1)] - P[max(i - 1, 0)]); f = frame(d, (0, 1, 0) if up is None else up); up = f[:, 1]; a = np.linspace(0, 2 * PI, n, endpoint=False) + ph; R.append(p + np.outer(np.cos(a) * r[i], f[:, 0]) + np.outer(np.sin(a) * r[i], f[:, 1]))
        s.loft(R, col, cap, **o)
    def cyl(s, a, b, r0, r1, n, col, cap=(False, True), **o): s.tube([a, b], [r0, r1], n, col, cap, **o)
    def lathe(s, prof, n, col, c=(0, 0, 0), axis=(0, 1, 0), cap=(False, True), ph=0., **o):
        """rings (height, radius) around an axis"""
        f = frame(axis); a = np.linspace(0, 2 * PI, n, endpoint=False) + ph; c = A(*c); s.loft([c + f[:, 2] * y + np.outer(np.cos(a) * max(r, 1e-4), f[:, 0]) + np.outer(np.sin(a) * max(r, 1e-4), f[:, 1]) for y, r in prof], col, cap, **o)
    def prism(s, poly, a, b, col, axis='x', cap=(True, True), side=None, **o):
        """outline (u, v) pulled from a to b; x: u = z, v = y; z: u = x, v = y; y: u = x, v = z"""
        q = np.asarray(poly, float); ar = sum(q[i - 1][0] * q[i][1] - q[i][0] * q[i - 1][1] for i in range(len(q)))
        if ar < 0: q = q[::-1]
        to = {'x': lambda u, v, w: (w, v, u), 'z': lambda u, v, w: (u, v, w), 'y': lambda u, v, w: (u, w, v)}[axis]; flip = axis in 'xy'; n = len(q)
        f = lambda p, c: s.face(p[::-1] if flip else p, c, **o)
        for i in range(n):
            j = (i + 1) % n; f([to(*q[i], a), to(*q[j], a), to(*q[j], b), to(*q[i], b)], side if side is not None and not np.isscalar(side) and isinstance(side, list) is False else (side[i] if isinstance(side, list) else col))
        if cap[0]: f([to(*p, a) for p in q[::-1]], col)
        if cap[1]: f([to(*p, b) for p in q], col)
    def quad(s, c, u, v, w, h, col, **o): c, u, v = A(*c), np.asarray(u, float), np.asarray(v, float); s.face([c - u * w / 2 - v * h / 2, c + u * w / 2 - v * h / 2, c + u * w / 2 + v * h / 2, c - u * w / 2 + v * h / 2], col, **o)
    def panel(s, c, nv, w, h, col, off=.03, **o):
        """a flat rectangle just in front of a wall"""
        nv = nrm(nv); u = nrm(np.cross((0, 1, 0), nv)); s.quad(A(*c) + nv * off, u, np.cross(nv, u), w, h, col, **o)
    def blob(s, c, r, top, low=None, sub=1, jit=.10, flat=None, soft=.45, kind=0, w=0, squash=0., base=None, grad=1., spots=None, seed=None):
        """a heap: light above, dark below, a little irregular"""
        v, f = octa() if sub < 0 else ico(sub); rr = random.Random(seed if seed is not None else s.r.random()); r = A(*((r,) * 3 if np.isscalar(r) else r)); c = A(*c); low = lit(top, -.22) if low is None else low
        if sub >= 1 and flat is None: v = v @ (ry(rr.random() * 6.28) @ rx(rr.random() * 6.28))  # no two heaps show the same pattern
        k = np.array([1 + (rr.random() * 2 - 1) * jit for _ in v]); p = v * k[:, None] * r
        if flat is not None: p[:, 1] = np.maximum(p[:, 1], -r[1] * flat)
        nn = v * (1 / r); nn /= np.linalg.norm(nn, axis=1)[:, None]
        for q in f:
            g = p[list(q)]; n = np.cross(g[1] - g[0], g[2] - g[0]); l = np.linalg.norm(n)
            if l < 1e-9: continue
            n = n / l; m = g.mean(0)
            if n @ (m + 1e-9) < 0: q = q[::-1]; g = p[list(q)]; n = -n
            if flat is not None and n[1] < -.96 and s.lod: continue
            t = sat(.5 + .5 * n[1] * .75 + .28 * m[1] / r[1] * grad); col = mixc(low, top, t)
            if spots is not None and rr.random() < spots[1] and n[1] > -.2: col = mixc(col, spots[0], .75)
            s.face(c + g, col, kind=kind, w=w, soft=nn[list(q)], k=soft, var=.045)
    # ---- parts of houses
    def window(s, c, nv, w=.95, h=1.15, fr='#fbf4e6', glass='#5f86a0', cross=True, sill=True, shut=None, glow=True, kind=None, frame_=.10):
        k = (GLOW if glow else GLASS) if kind is None else kind; nv = nrm(nv)
        if s.lod == 0: s.panel(c, nv, w + 2 * frame_, h + 2 * frame_, fr, .035, var=.01); s.panel(c, nv, w, h, glass, .06, kind=k, var=.02)
        else: s.panel(c, nv, w + .1, h + .1, glass, .07, kind=k, var=.02); return
        u = nrm(np.cross((0, 1, 0), nv)); c = A(*c)
        if cross: s.panel(c, nv, .07, h, fr, .075, var=.01); s.panel(c + A(0, h * .12, 0), nv, w, .07, fr, .08, var=.01)
        if sill: s.block(c - A(0, h / 2 + frame_ + .03, 0) + nv * .10, (w + .42, .11, .24), lit(fr, -.05), 0, rot=np.stack([u, A(0, 1, 0), nv], 1), bottom=True)
        if shut is not None:
            for q in (-1, 1): s.block(c + u * q * (w * .5 + frame_ + w * .25) + nv * .045, (w * .46, h + .14, .07), shut, 0, rot=np.stack([u, A(0, 1, 0), nv], 1), kind=TINT if isinstance(shut, tuple) else 0)
    def door(s, c, nv, w=1.1, h=2.1, fr='#fbf4e6', col='#4f8a86', arch=False, step=True):
        nv = nrm(nv); c = A(*c)
        if s.lod == 0: s.panel(c, nv, w + .26, h + .14, fr, .035, var=.01)
        s.panel(c - A(0, .05, 0), nv, w, h, col, .06)
        if s.lod == 0:
            u = nrm(np.cross((0, 1, 0), nv)); s.panel(c + A(0, h * .22, 0), nv, w * .62, h * .28, lit(col, .16), .075, var=.01); s.panel(c - A(0, h * .24, 0), nv, w * .62, h * .30, lit(col, -.10), .075, var=.01); s.panel(c + u * w * .36, nv, .09, .14, '#f3d27a', .09)
            if step: s.block(c - A(0, h / 2 + .06, 0) + nv * .3, (w + .5, .26, .6), '#c9c0b4', .04, rot=np.stack([u, A(0, 1, 0), nv], 1))
    def gable(s, w, d, h0, h1, col, over=.5, th=.26, along='x', edge=None, under='#a98a72', rows=2, sag=0.):
        """thick overhanging roof whose ridge runs along x"""
        R = np.eye(3) if along == 'x' else ry(PI / 2)
        if along != 'x': w, d = d, w
        x, z = w / 2 + over, d / 2 + over; k = (h1 - h0) / (d / 2); e = h0 - over * k; ed = lit(col, .20) if edge is None else edge; T = lambda *p: R @ A(*p); mid = T(0, (h0 + h1) / 2, 0)
        for sg in (-1, 1):
            nr = rows if s.lod == 0 else 1
            for i in range(nr):
                a, b = i / nr, (i + 1) / nr; z0, z1 = z * (1 - a), z * (1 - b); y0, y1 = e + (h1 - e) * a + th, e + (h1 - e) * b + th; lift = .07 if i and s.lod == 0 else 0; f = lit(col, (-.05 if i % 2 else .03))
                s.out([T(-x, y0 + (0 if not i else 0), sg * z0), T(x, y0, sg * z0), T(x, y1 + lift * 0, sg * z1), T(-x, y1, sg * z1)], f, mid)
            s.out([T(-x, e, sg * z), T(x, e, sg * z), T(x, e + th, sg * z), T(-x, e + th, sg * z)], ed, mid)
            if s.lod < 2: s.out([T(-x, e, sg * z), T(x, e, sg * z), T(x, h1, 0), T(-x, h1, 0)], under, T(0, h1 + 3, 0))
            for q in (-1, 1): s.out([T(q * x, e, sg * z), T(q * x, h1, 0), T(q * x, h1 + th, 0), T(q * x, e + th, sg * z)], ed, mid)
        if s.lod == 0: s.tube([T(-x - .04, h1 + th + .02, 0), T(x + .04, h1 + th + .02, 0)], .13, 5, lit(col, .10), (True, True))
    def gwall(s, x, d, h0, h1, col, along='x', tri=True):
        R = np.eye(3) if along == 'x' else ry(PI / 2)
        for q in (-1, 1): s.out([R @ A(q * x, h0, -d / 2), R @ A(q * x, h0, d / 2), R @ A(q * x, h1, 0)], col, A(0, h0, 0))
    def hip(s, w, d, h0, h1, col, over=.45, th=.24, ridge=None, under='#a98a72'):
        x, z = w / 2 + over, d / 2 + over; r = max(0., x - z) if ridge is None else ridge / 2; e = [(-x, h0, z), (x, h0, z), (x, h0, -z), (-x, h0, -z)]; t = [(-x, h0 + th, z), (x, h0 + th, z), (x, h0 + th, -z), (-x, h0 + th, -z)]; m = A(0, h0, 0); ed = lit(col, .20)
        for i in range(4): j = (i + 1) % 4; s.out([e[i], e[j], t[j], t[i]], ed, m)
        a, b = (-r, h1 + th, 0), (r, h1 + th, 0)
        for p in ([t[0], t[1], b, a] if r > 1e-6 else [t[0], t[1], a], [t[2], t[3], a, b] if r > 1e-6 else [t[2], t[3], a], [t[1], t[2], b], [t[3], t[0], a]): s.out(p, col, m)
        if s.lod < 2: s.out(e, under, (0, h0 + 5, 0))
    # ---- done: triangles, openness, packing
    def mesh(s, rays=40, dist=2.4, ground=0., floor=.30, aok=1.):
        P, N, C, K, W, G = [], [], [], [], [], []
        for p, c, kind, w, soft, k in s.F:
            n = np.zeros(3); m = p.mean(0)
            for i in range(len(p)): n += np.cross(p[i] - m, p[(i + 1) % len(p)] - m)
            l = np.linalg.norm(n)
            if l < 1e-9: continue
            n /= l
            for t in earcut(p, n):
                q = p[list(t)]; P.append(q); K.append(kind); C.append(c); W.append([w] * 3 if np.isscalar(w) else [w[i] for i in t]); G.append(m)
                if soft is None: N.append(np.repeat(n[None], 3, 0))
                else: h = soft[list(t)] * k + n * (1 - k); N.append(h / np.linalg.norm(h, axis=1)[:, None])
        P, N = np.array(P), np.array(N); nt = len(P); G = np.array(G); tri = P.reshape(-1, 9).astype(np.float32); Q = P * .93 + G[:, None] * .07; o = np.ones(nt * 3, np.float32)
        fl = lambda a: a.ctypes.data_as(ctypes.POINTER(ctypes.c_float)); q = Q.reshape(-1, 3).astype(np.float32).copy(); nn = N.reshape(-1, 3).astype(np.float32).copy()
        if rays: lib.ao(fl(q), fl(nn), nt * 3, fl(tri.copy()), nt, rays, ctypes.c_float(dist), ctypes.c_float(ground), fl(o))
        o = floor + (1 - floor) * np.clip(o * 1.12, 0, 1) ** aok
        return dict(P=P.reshape(-1, 3), N=N.reshape(-1, 3), C=np.repeat(np.array(C), 3, 0), K=np.repeat(np.array(K), 3), W=np.array(W, float).reshape(-1), O=o)

def earcut(p, n):
    k = len(p)
    if k == 3: return [(0, 1, 2)]
    ok = all(np.cross(p[(i + 1) % k] - p[i], p[(i + 2) % k] - p[(i + 1) % k]) @ n > -1e-7 for i in range(k))
    if ok: return [(0, i, i + 1) for i in range(1, k - 1)] if k < 6 else _strip(list(range(k)))
    ix = list(range(k)); out = []; guard = 0
    while len(ix) > 3 and guard < 400:
        guard += 1; m = len(ix)
        for i in range(m):
            a, b, c = ix[i - 1], ix[i], ix[(i + 1) % m]
            if np.cross(p[b] - p[a], p[c] - p[b]) @ n <= 1e-9: continue
            if any(_in(p[a], p[b], p[c], p[q], n) for q in ix if q not in (a, b, c)): continue
            out.append((a, b, c)); ix.pop(i); break
        else: break
    out.append(tuple(ix[:3])); return out
def _in(a, b, c, q, n): return all(np.cross(y - x, q - x) @ n > -1e-9 for x, y in ((a, b), (b, c), (c, a)))
def _strip(ix):
    """a round lid as a zigzag instead of a fan: no thin slivers"""
    out = []; a, b = 0, len(ix) - 1; f = True
    while b - a > 1:
        if f: out.append((ix[a], ix[a + 1], ix[b])); a += 1
        else: out.append((ix[a], ix[b - 1], ix[b])); b -= 1
        f = not f
    return out

class Pack:
    """all models in one block of corners: 16 bytes each — place and kind, direction and openness, colour and weight"""
    def __init__(s, unit=256.): s.unit = unit; s.v = []; s.ix = []; s.nv = 0; s.ni = 0
    def add(s, m):
        a = np.zeros((len(m['P']), 4), np.int16); q = np.round(m['P'] * s.unit); assert np.abs(q).max() < 32767, np.abs(m['P']).max(); a[:, :3] = q; a[:, 3] = m['K']; n = m['N'] * 127; b = np.zeros((len(a), 4), np.int8); b[:, :3] = np.round(n); b[:, 3] = np.round(np.clip(m['O'], 0, 1) * 127); c = np.zeros((len(a), 4), np.uint8); c[:, :3] = np.clip(np.round(m['C']), 0, 255); c[:, 3] = np.clip(np.round(m['W'] * 255), 0, 255)
        raw = np.concatenate([a.view(np.uint8).reshape(len(a), 8), b.view(np.uint8).reshape(len(a), 4), c], 1); u, inv = np.unique(raw, axis=0, return_inverse=True); inv = inv.reshape(-1); first = np.full(len(u), len(inv)); np.minimum.at(first, inv, np.arange(len(inv))); order = np.argsort(first); rank = np.empty(len(u), int); rank[order] = np.arange(len(u)); s.v.append(u[order]); ix = rank[inv] + s.nv; r = [s.ni, len(ix)]; s.ix.append(ix); s.nv += len(u); s.ni += len(ix); return r
    def write(s, path, head):
        v = np.concatenate(s.v); ix = np.concatenate(s.ix).astype(np.int32); d = np.diff(ix, prepend=0).astype(np.int32); a = v[:, :8].copy().view(np.int16).reshape(-1, 4); head = {**head, 'nv': int(s.nv), 'ni': int(s.ni), 'unit': s.unit}; j = json.dumps(head, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); o = [struct.pack('<I', len(j)), j]
        for k in range(4): q = a[:, k].astype(np.uint16) if k == 3 else np.diff(a[:, k].astype(np.int32), prepend=0).astype(np.int16).view(np.uint16); o += [(q & 255).astype(np.uint8).tobytes(), (q >> 8).astype(np.uint8).tobytes()]
        for k in range(8): o.append(v[:, 8 + k].tobytes())
        b = d.view(np.uint8).reshape(-1, 4)
        for k in range(4): o.append(b[:, k].tobytes())
        z = gzip.compress(b''.join(o), 9, mtime=0); open(path, 'wb').write(z); return len(z)
