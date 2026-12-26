"""camouflage and special paints made of facets: every picture repeats without a seam"""
import cv2, math, os, numpy as np
from scipy.spatial import Delaunay, cKDTree
OUT = os.path.dirname(os.path.abspath(__file__)) + '/../public/assets/tex/'; S = 512; Q = 4; W = S * Q; TAU = 2 * math.pi
def noise(seed, f, oct=2):
    """smooth noise that repeats after one tile"""
    r = np.random.default_rng(seed); K = []
    for o in range(oct):
        for _ in range(10): a = r.uniform(0, TAU); k = f * 2 ** o; u, v = round(math.cos(a) * k * r.uniform(.7, 1.3)), round(math.sin(a) * k * r.uniform(.7, 1.3)); K.append((u, v, r.uniform(0, TAU), .5 ** o)) if u or v else None
    z = math.sqrt(sum(k[3] ** 2 for k in K) / 2); return lambda p: sum(a * np.sin(TAU * (p[..., 0] * u + p[..., 1] * v) + h) for u, v, h, a in K) / z
def mesh(n, m=None, jit=.42, seed=1, shear=0.):
    """triangles over a repeating net of n*m points, in tile units, with their middles"""
    m = m or n; r = np.random.default_rng(seed); g = np.stack(np.meshgrid(np.arange(n), np.arange(m), indexing='ij'), -1).reshape(-1, 2) + .5; g = g + r.uniform(-jit, jit, g.shape) + np.stack([(g[:, 1].astype(int) % 2) * .5, 0 * g[:, 1]], 1); g = g / [n, m]; P = np.concatenate([g + [i, j] for i in (-1, 0, 1) for j in (-1, 0, 1)]); P[:, 0] += shear * P[:, 1] * 0; q = P * [n, m]; T = Delaunay(q).simplices; c = P[T].mean(1); k = ((c > -.2) & (c < 1.2)).all(1); return P[T[k]], c[k]
def paint(img, poly, col): cv2.fillPoly(img, [np.round(np.asarray(poly) * W).astype(np.int32)], col)
def wrapd(img, poly, col):
    poly = np.asarray(poly, float); lo, hi = np.floor(poly.min(0)), np.floor(poly.max(0))
    for i in range(int(-hi[0]) - 0, int(-lo[0]) + 1):
        for j in range(int(-hi[1]) - 0, int(-lo[1]) + 1): paint(img, poly + [i, j], col)
def weights(ix, name): # palette number of every pixel -> three soft weights
    o = np.zeros((W, W, 3), np.uint8); o[..., 2] = (ix == 1) * 255; o[..., 1] = (ix == 2) * 255; o[..., 0] = (ix == 3) * 255; cv2.imwrite(OUT + name + '.webp', cv2.resize(o, (S, S), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, 101])
def rgb(o, name): cv2.imwrite(OUT + name + '.webp', cv2.resize(o, (S, S), interpolation=cv2.INTER_AREA)[..., ::-1], [cv2.IMWRITE_WEBP_QUALITY, 92])
hx = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)); mix = lambda a, b, t: tuple(int(x * (1 - t) + y * t) for x, y in zip(hx(a) if isinstance(a, str) else a, hx(b) if isinstance(b, str) else b))
def bymesh(n, m, cls, seed, name, jit=.42):
    ix = np.zeros((W, W), np.uint8); T, c = mesh(n, m, jit, seed); k = cls(c % 1)
    for t, v in zip(T, k): paint(ix, t, int(v))
    weights(ix, name)
def pick(v, t): return np.select([v > t[0], v > t[1], v > t[2]], [3, 2, 1], 0)
z = np.zeros((W, W), np.uint8); weights(z, 'camo0')
a, b, c_ = noise(11, 2.2), noise(12, 2.6), noise(13, 4.2); bymesh(15, 15, lambda c: np.where(c_(c) > 1.05, 3, np.where(a(c) > .45, 1, np.where(b(c) > .55, 2, 0))), 3, 'camo1')
# squares of two sizes
ix = np.zeros((W, W), np.uint8); a, b, c_ = noise(21, 3), noise(22, 3.5), noise(23, 6); n = 44
for i in range(n):
    for j in range(n): p = np.array([(i // 2 * 2 + 1) / n, (j // 2 * 2 + 1) / n]) * .6 + np.array([(i + .5) / n, (j + .5) / n]) * .4; v = 3 if c_(p) > 1.15 else 1 if a(p) > .42 else 2 if b(p) > .52 else 0; ix[W * j // n:W * (j + 1) // n, W * i // n:W * (i + 1) // n] = v
weights(ix, 'camo2')
a, b = noise(31, 1.2), noise(32, 2.); bymesh(9, 26, lambda c: (lambda s: np.where(s > .42, 3, np.where(s > -.10, 1, np.where(b(c * [1, 2] % 1) > .7, 2, 0))))(np.sin(TAU * (c[:, 1] * 7 + .22 * a(c))) + .35 * b(c)), 5, 'camo3', .40)
r = np.random.default_rng(4); bymesh(6, 7, lambda c: (np.floor(np.modf(np.sin(np.round(c[:, 0] * 911) * 12.9 + np.round(c[:, 1] * 911) * 78.2) * 43758.5)[0] * 4) % 4).astype(int), 9, 'camo4', .45)
a = noise(51, 1.4); b = noise(52, 3); bymesh(12, 22, lambda c: (lambda s: np.where(s > .62, 1, np.where(s < -.72, 2, np.where((s > .22) & (s < .34), 3, 0))))(np.sin(TAU * (c[:, 1] * 4 + .16 * a(c)))), 7, 'camo5', .30)
# slanting strokes
ix = z.copy(); r = np.random.default_rng(6)
for v, k in ((2, 90), (1, 70), (3, 26)):
    for _ in range(k): c, L, w, t = r.random(2), r.uniform(.07, .17), r.uniform(.010, .022), math.radians(r.uniform(22, 42)); d, e = np.array([math.cos(t), math.sin(t)]), np.array([-math.sin(t), math.cos(t)]); wrapd(ix, [c - d * L, c - d * L * .6 + e * w, c + d * L * .8 + e * w * .8, c + d * L, c + d * L * .5 - e * w, c - d * L * .7 - e * w * .7], v)
weights(ix, 'camo6')
# dazzle: every field has stripes of its own direction
r = np.random.default_rng(8); pts = r.random((11, 2)); P = np.concatenate([pts + [i, j] for i in (-1, 0, 1) for j in (-1, 0, 1)]); y, x = np.mgrid[0:W, 0:W] / W; _, id_ = cKDTree(P).query(np.stack([x, y], -1).reshape(-1, 2)); id_ = (id_ % 11).reshape(W, W); ang = r.uniform(0, math.pi, 11); fr = r.uniform(7, 13, 11); cen = P[id_ + 4 * 11] * 0; s = np.sin(TAU * fr[id_] * (np.cos(ang[id_]) * ((x - pts[id_, 0] + .5) % 1) + np.sin(ang[id_]) * ((y - pts[id_, 1] + .5) % 1))); lay = np.array([(1, 0), (3, 2), (2, 1), (0, 3), (1, 2), (3, 0), (2, 0), (1, 3), (0, 2), (3, 1), (2, 3)]); weights(np.where(s > 0, lay[id_, 0], lay[id_, 1]).astype(np.uint8), 'camo7')
# six-sided scales
ix = z.copy(); a, b = noise(91, 2.4), noise(92, 3); n = 14; m = 16
for i in range(-1, n + 1):
    for j in range(-1, m + 1): c = np.array([(i + .5 * (j % 2)) / n, j / m]); q = c % 1; v = 3 if b(q) > .95 else 1 if a(q) > .35 else 2 if a(q) < -.65 else 0; R = 1 / n / math.sqrt(3) * .93; paint(ix, [c + [math.sin(t) * R, math.cos(t) * R] for t in np.arange(6) * math.pi / 3], v) if v else None
weights(ix, 'camo8')
# blocks along the wall
ix = z.copy(); r = np.random.default_rng(10)
for v, k in ((1, 34), (2, 30), (3, 14), (0, 14)):
    for _ in range(k): c = np.floor(r.random(2) * 32) / 32; w, h = r.integers(1, 7) / 32, r.integers(1, 4) / 32; wrapd(ix, [c, c + [w, 0], c + [w, h], c + [0, h]], v)
weights(ix, 'camo9')
ix = z.copy(); r = np.random.default_rng(12); a = noise(101, 2.6)
for v, k, lo, hi in ((1, 620, .010, .024), (2, 420, .008, .018), (3, 240, .006, .013)):
    for _ in range(k):
        c = r.random(2)
        if a((c + v * .27) % 1) < -.15: continue
        R, t, q = r.uniform(lo, hi), r.random() * 6, r.integers(5, 7); wrapd(ix, [c + np.array([math.cos(t + u), math.sin(t + u)]) * R * r.uniform(.75, 1.15) for u in np.arange(q) * TAU / q], v)
weights(ix, 'camo10')
# lines of equal height, drawn over facets
T, c = mesh(26, 26, .38, 13); a = noise(111, 2.); ix = z.copy()
for t in T:
    h = a(t % 1) * 2.4
    for L in range(-7, 8):
        q = [];
        for i in range(3):
            j = (i + 1) % 3
            if (h[i] - L) * (h[j] - L) < 0: k = (L - h[i]) / (h[j] - h[i]); q.append(t[i] + (t[j] - t[i]) * k)
        if len(q) == 2: cv2.line(ix, tuple(int(v * W) for v in q[0]), tuple(int(v * W) for v in q[1]), 3 if L % 3 == 0 else 1 if L % 3 == 1 else 2, 20 if L % 3 == 0 else 13)
weights(ix, 'camo11')

# ------------------------------------------------ paints with a picture of their own
def fan(o, c, R, n, col, rot=0., k=.55, lay=wrapd): # petals
    for i in range(n): t = rot + i * TAU / n; d, e = np.array([math.cos(t), math.sin(t)]), np.array([-math.sin(t), math.cos(t)]); lay(o, [c, c + d * R * .55 + e * R * k * .55, c + d * R, c + d * R * .55 - e * R * k * .55], col)
ngon = lambda c, R, n, rot=0.: [np.asarray(c) + [math.cos(rot + t) * R, math.sin(rot + t) * R] for t in np.arange(n) * TAU / n]
o = np.zeros((W, W, 3), np.uint8); o[:] = hx('#1fae9f'); n = 6
for i in range(n):
    for j in range(n): # truck art: tiles of flowers between ribbons
        c = np.array([(i + .5) / n, (j + .5) / n]); R = .5 / n; f = (i + j) % 2; wrapd(o, ngon(c, R * 1.0, 4), hx('#ff5d73' if f else '#ffb93b')); wrapd(o, ngon(c, R * .88, 4), hx('#2456b8' if f else '#d9344f')); fan(o, c, R * .74, 8, hx('#ffd84f' if f else '#ffffff'), 0); fan(o, c, R * .52, 8, hx('#ff8a3d' if f else '#38c6b4'), .39); wrapd(o, ngon(c, R * .20, 8), hx('#ffffff' if f else '#ffd84f')); wrapd(o, ngon(c, R * .11, 6), hx('#d9344f'))
        e = np.array([i / n, j / n]); fan(o, e, R * .40, 4, hx('#ffffff'), .785); wrapd(o, ngon(e, R * .13, 6), hx('#ff5d73')); [wrapd(o, ngon(e + d, R * .10, 4), hx('#ffe27a')) for d in ([.5 / n, 0], [0, .5 / n])] if False else None
rgb(o, 'skin0')
o = np.zeros((W, W, 3), np.uint8); o[:] = hx('#123c3f'); n, m = 12, 20; a = noise(201, 1.6) # dragon: rows of keeled scales
for j in range(m + 2, -3, -1):
    for i in range(-1, n + 1):
        c = np.array([(i + .5 * (j % 2)) / n, j / m]); t = .5 + .32 * float(a(c % 1)); w, h = .56 / n, 1.75 / m; k = mix('#118a78', '#8fe36c', max(0, min(1, t))); L = [c + [-w, -h * .30], c + [0, -h * .42], c + [0, h * .62], c + [-w * .86, h * .12]]; Rr = [c + [w, -h * .30], c + [0, -h * .42], c + [0, h * .62], c + [w * .86, h * .12]]
        for p, q in ((L, mix(k, '#ffffff', .16)), (Rr, mix(k, '#062a33', .20))): wrapd(o, p, q)
        wrapd(o, [c + [-w * .30, h * .34], c + [0, h * .62], c + [w * .30, h * .34], c + [0, h * .46]], hx('#ffd76a'))
rgb(o, 'skin1')
T, c = mesh(34, 34, .40, 21); a, b = noise(211, 1.5), noise(212, 3.); o = np.zeros((W, W, 3), np.uint8); P = ['#3f4c78', '#6d7fb0', '#a9bbe0', '#dfe9fb', '#8fa3cf', '#53628f'] # damascus: folded layers
for t, q in zip(T, c % 1): k = int(math.floor((float(a(q)) * 1.7 + float(b(q)) * .35 + q[1] * 0) * 2.4)) % 6; paint(o, t, mix(P[k], '#ffffff', .05 * (int(q[0] * 97) % 3)))
rgb(o, 'skin2')
r = np.random.default_rng(23); T, c = mesh(12, 12, .42, 22); o = np.zeros((W, W, 3), np.uint8) # kintsugi: broken glaze mended with gold
for t, q in zip(T, c % 1): paint(o, t, mix('#27305c', '#46569a', float(np.modf(math.sin(round(q[0] * 997) * 3.1 + round(q[1] * 997) * 7.7) * 4375.5)[0]) * .5 + .5 if False else (int(q[0] * 991) * 7 + int(q[1] * 991) * 13) % 10 / 10))
pts = r.random((13, 2)); P = np.concatenate([pts + [i, j] for i in (-1, 0, 1) for j in (-1, 0, 1)])
from scipy.spatial import Voronoi
V = Voronoi(P)
for (i, j), rv in zip(V.ridge_points, V.ridge_vertices):
    if -1 in rv: continue
    p, q = V.vertices[rv[0]], V.vertices[rv[1]]
    if max(abs(p - .5).max(), abs(q - .5).max()) > 1.4: continue
    m1 = (p + q) / 2 + np.array([-(q - p)[1], (q - p)[0]]) * (.10 if (i + j) % 2 else -.10) * (1 if (i % 13 + j % 13) % 3 else -1) * 0; L = [p, m1, q]
    for u, v in zip(L, L[1:]): cv2.line(o, tuple(int(x * W) for x in u), tuple(int(x * W) for x in v), hx('#c98a2e'), 34, cv2.LINE_AA); cv2.line(o, tuple(int(x * W) for x in u), tuple(int(x * W) for x in v), hx('#ffd564'), 20, cv2.LINE_AA)
for v in V.vertices:
    if abs(v - .5).max() < .7: paint(o, ngon(v, .014, 6), hx('#ffe69a'))
rgb(o, 'skin3')
T, c = mesh(18, 18, .42, 24); a, b = noise(241, 2.), noise(242, 4); o = np.zeros((W, W, 3), np.uint8) # hoarfrost
for t, q in zip(T, c % 1): k = .5 + .30 * float(a(q)) + .16 * float(b(q)); paint(o, t, mix(mix('#7fb7e6', '#c9e8fb', min(1, max(0, k * 1.5))), '#ffffff', max(0, k - .55) * 1.6 if k < 1.1 else .9))
r = np.random.default_rng(25)
for _ in range(16): q = r.random(2); fan(o, q, r.uniform(.03, .06), 6, hx('#ffffff'), r.random(), .16); wrapd(o, ngon(q, .008, 6), hx('#eaf6ff'))
rgb(o, 'skin4')
T, c = mesh(16, 16, .42, 26); a, b, d = noise(251, 1.8), noise(252, 2.4), noise(253, 5); o = np.zeros((W, W, 3), np.uint8); o[:] = hx('#c96a4e') # weathered: plaster over bricks, moss in the corners
for j in range(28):
    for i in range(-1, 13): p = np.array([(i + .5 * (j % 2)) / 12, j / 28]); wrapd(o, [p + [.004, .004], p + [1 / 12 - .004, .004], p + [1 / 12 - .004, 1 / 28 - .004], p + [.004, 1 / 28 - .004]], mix('#e08a68', '#c25c44', ((i * 7 + j * 5) % 5) / 5))
for t, q in zip(T, c % 1):
    if a(q) > -.62: paint(o, t, mix('#eadcc2', '#d6c3a2', .5 + .5 * math.tanh(float(d(q)))) if b(q) < .95 else mix('#8fbf6a', '#6da356', .5 + .5 * math.tanh(float(d(q)))))
rgb(o, 'skin5')
if __name__ == '__main__':
    ims = [cv2.imread(OUT + f'camo{i}.webp') for i in range(12)]; pal = [np.array(hx(h)[::-1], float) for h in ('#a9bd68', '#6f8f4e', '#d9c27c', '#4a5a44')]; f = []
    for im in ims: w = im[..., ::-1] / 255.; c = pal[0]; c = c * (1 - w[..., :1]) + pal[1] * w[..., :1]; c = c * (1 - w[..., 1:2]) + pal[2] * w[..., 1:2]; c = c * (1 - w[..., 2:]) + pal[3] * w[..., 2:]; f.append(c.astype(np.uint8))
    f += [cv2.imread(OUT + f'skin{i}.webp') for i in range(6)]; R = [np.hstack([cv2.resize(x, (300, 300), interpolation=cv2.INTER_AREA) for x in f[i:i + 6]]) for i in (0, 6, 12)]; cv2.imwrite('/tmp/patterns.png', np.vstack(R)); print({k: os.path.getsize(OUT + k) for k in sorted(os.listdir(OUT))})
