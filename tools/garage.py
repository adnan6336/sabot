"""the island above the clouds where the tanks are looked after -> public/assets/garage.low"""
from built import *
import built, nature
LEAFC = ['#93c557', '#7cb24c', '#a9cf5e', '#f2a3b3', '#ffc24f', '#8ccf73']
def put(m, name, x, z, yaw=0., s=1., tint=None, y=0.):
    """one of the battlefield things, painted for good"""
    n = len(m.F); 
    with m.at(x, y, z, yaw): k = len(m.st); R, t = m.st[-1]; m.st[-1] = (R * s, t); REG[name]['f'](m)
    T = hx(tint) / 255 if tint else np.ones(3); F = []
    for p, c, kind, w, soft, kk in m.F[n:]:
        if kind in (TINT, LEAF): c = np.asarray(c) * T; kind = LEAF if kind == LEAF else PLAIN
        F.append((p, c, kind, w, None if soft is None else soft / s, kk))
    m.F[n:] = F
def isle(m, cx, cy, cz, R, n, depth, seed, grass=('#8fcf62', '#a6dc72', '#7dbf58'), rings=3, mound=.0, flat=.0):
    q = np.random.default_rng(seed); a = np.arange(n) * 2 * PI / n; rad = R * (1 + q.uniform(-.09, .09, n)); P = [[A(cx, cy + mound, cz)] * n]; rs = [flat, *np.linspace(max(flat, .25), 1, rings + 1)[1:]] if flat else np.linspace(0, 1, rings + 1)[1:]
    ring = lambda k, y, j=0.: [A(cx + math.sin(t) * r * k, y + (q.uniform(-j, j) if j else 0), cz + math.cos(t) * r * k) for t, r in zip(a, rad)]; T = [ring(k, cy + mound * (1 - k) ** 1.0, .10 * (0 < k < 1) if not flat or k > flat else 0) for k in rs]; c0 = A(cx, cy - 50, cz)
    for i in range(n): j = (i + 1) % n; m.out([A(cx, cy + mound, cz), T[0][i], T[0][j]], grass[0], c0, var=.03) if not flat else None
    if flat: m.out(T[0], grass[1], c0)
    for a_, b_ in zip(T, T[1:]):
        for i in range(n):
            j = (i + 1) % n; g = [a_[i], a_[j], b_[j], b_[i]]; f = [(0, 1, 2), (0, 2, 3)] if q.random() < .5 else [(0, 1, 3), (1, 2, 3)]
            for t in f: m.out([g[k] for k in t], grass[q.integers(3)], c0, var=.035)
    e = T[-1]; lip = [p + A(0, -.55, 0) + nrm(A(p[0] - cx, 0, p[2] - cz)) * .15 for p in e]
    for i in range(n): j = (i + 1) % n; m.out([e[i], e[j], lip[j], lip[i]], '#6fae52', A(cx, cy, cz))
    prev = lip; cols = ['#c98f6b', '#b57c62', '#a26d62', '#8d6068', '#7a5770']; L = 5
    for l in range(1, L + 1):
        k = l / L; w = (1 - k) ** .72; nx = [A(cx + (p[0] - cx) * (w * (1 + q.uniform(-.13, .13)) + .0), cy - .55 - depth * k + q.uniform(-.06, .06) * depth * (l < L), cz + (p[2] - cz) * (w * (1 + q.uniform(-.13, .13)))) for p in lip] if l < L else [A(cx + q.uniform(-.05, .05) * R, cy - depth, cz)] * n
        for i in range(n):
            j = (i + 1) % n; mid = A(cx, cy - depth * k * .8, cz)
            for t in ([prev[i], prev[j], nx[j]], [prev[i], nx[j], nx[i]]):
                if np.linalg.norm(np.cross(t[1] - t[0], t[2] - t[0])) > 1e-4: m.out(t, cols[min(4, l - 1)], mid, var=.06)
        prev = nx
def disc(m, x, z, r, n, y0, y1, col, top=None, edge=None): m.lathe([(y0, r), (y1 - .05, r), (y1, r - .07)], n, edge or col, (x, 0, z), cap=(False, True), capcol=top or col)
def strip(m, pts, w, y, col, col2=None):
    """a path lying on the grass"""
    P = [A(*p) for p in pts]; L, Rr = [], []
    for i, p in enumerate(P): d = nrm(P[min(i + 1, len(P) - 1)] - P[max(0, i - 1)]); s = A(d[1], -d[0]) * w * (1 + .10 * math.sin(i * 2.7)); L.append(A(p[0] + s[0], y, p[1] + s[1])); Rr.append(A(p[0] - s[0], y, p[1] - s[1]))
    for i in range(len(P) - 1): m.out([L[i], L[i + 1], Rr[i + 1], Rr[i]], col if i % 2 or not col2 else col2, A(0, -50, 0))
def shell(m, x, y, z, r, h, c, d='#f3cf6a'): m.lathe([(0, r * 1.06), (h * .08, r * 1.06), (h * .10, r), (h * .62, r)], 8, d, (x, y, z), cap=(False, False)); m.lathe([(h * .62, r * .92), (h * .80, r * .80), (h * .97, r * .28), (h, r * .10)], 8, c, (x, y, z))
def workshop(m):
    """open hall with a workbench, lights and a cog on the gable; its mouth looks along +z"""
    w, d, h, pk = 12, 9, 5.4, 7.7; x, z = w / 2, d / 2; W, W2 = '#ff8f6b', '#f4e6d0'
    m.block((0, .06, .4), (w + 1.0, .24, d + 2.0), '#d3cbc6', .05); m.block((0, h / 2, -z + .15), (w, h, .3), W2, 0, bottom=True)
    for s in (-1, 1): m.block((s * (x - .15), h / 2, 0), (.3, h, d), W, 0, bottom=True); m.block((s * (x - .15), h / 2, z), (.55, h + .1, .55), '#fff6e6', .06); [m.block((s * (x + .04), y, 0), (.10, .16, d), lit(W, -.12), 0, bottom=True) for y in (1.4, 2.8, 4.2)]
    m.face([(-x + .3, h, -z + .31), (x - .3, h, -z + .31), (0, pk - .1, -z + .31)], W2); m.face([(x, h, -z - .01), (-x, h, -z - .01), (0, pk, -z - .01)], W)
    m.block((0, h - .05, z), (w, .55, .5), '#fff6e6', .06, bottom=True); g = [(-x, h + .1, z - .05), (x, h + .1, z - .05), (0, pk, z - .05)]; m.face(g, W); m.face([p for p in g[::-1]], lit(W, -.2)); m.gable(d, w, h + .1, pk + .1, '#5f86b8', over=.55, th=.28, along='z', rows=3) if False else None
    k = (pk - h) / x; ov = .7; T = lambda a, y, b: A(a, y, b); D = z + .8 # roof whose ridge runs from front to back
    for s in (-1, 1):
        e = h - ov * k; c0 = T(0, h + .5, 0); n = 3
        for i in range(n): a, b = i / n, (i + 1) / n; X = lambda t: s * (x + ov) * (1 - t); Y = lambda t: e + (pk + .1 - e) * t + .28; m.out([T(X(a), Y(a), D), T(X(a), Y(a), -D), T(X(b), Y(b), -D), T(X(b), Y(b), D)], '#5f86b8' if i % 2 else '#6b93c6', c0)
        m.out([T(s * (x + ov), e, D), T(s * (x + ov), e, -D), T(s * (x + ov), e + .28, -D), T(s * (x + ov), e + .28, D)], '#86abd8', c0); m.out([T(s * (x + ov), e, D), T(s * (x + ov), e, -D), T(0, pk + .1, -D), T(0, pk + .1, D)], '#c9b79f', T(0, 20, 0)); [m.out([T(s * (x + ov), e, q * D), T(0, pk + .1, q * D), T(0, pk + .38, q * D), T(s * (x + ov), e + .28, q * D)], '#fff6e6', c0) for q in (-1, 1)]
    m.tube([(0, pk + .40, -D - .04), (0, pk + .40, D + .04)], .14, 5, '#86abd8', (True, True))
    c = A(0, h + 1.05, z + .02); n = 9; a = np.arange(n * 4) * 2 * PI / (n * 4); r = [(.80, .80, .62, .62)[i % 4] for i in range(n * 4)]; m.prism([(c[0] + math.cos(t) * q, c[1] + math.sin(t) * q) for t, q in zip(a, r)], z - .02, z + .16, '#ffd257', 'z'); m.face([c + A(math.cos(t) * .30, math.sin(t) * .30, .18) for t in np.arange(8) * PI / 4], W)
    for s in (-1, 1): m.block((s * 2.6, h - .55, 1.2), (.30, .12, 3.4), '#5d6480', 0, bottom=True); m.block((s * 2.6, h - .62, 1.2), (.20, .05, 3.2), '#fff4c4', 0, bottom=True, kind=GLOW); m.cyl((s * 2.6, h - .5, 1.2), (s * 2.6, h + .9, 1.2), .04, .04, 3, '#5d6480', (False, False))
    m.block((-3.2, .55, -3.5), (4.2, .14, 1.1), '#d9a570', .03, bottom=True); [m.block((-3.2 + a, .30, -3.5), (.16, .5, .9), '#b9824f', 0) for a in (-1.9, 0, 1.9)]; m.block((-4.4, .80, -3.5), (.7, .36, .5), '#ff6d58', .04); m.block((-2.6, .74, -3.4), (.5, .24, .4), '#57b8b0', .03); m.block((-3.2, 2.3, -4.15), (4.2, 1.7, .10), '#8fa3b8', 0, bottom=True)
    for i in range(6): m.block((-4.9 + i * .68, 2.3 + .1 * (i % 2), -4.05), (.11, .85 - .1 * (i % 3), .08), ('#ffd257', '#ff8a5c', '#e6e9f0')[i % 3], 0, bottom=True); m.block((-4.9 + i * .68, 2.75 + .1 * (i % 2), -4.05), (.30, .18, .08), '#5d6480', 0, bottom=True)
    m.block((3.4, 1.15, -3.7), (3.0, 2.3, .8), '#57b8b0', .05); [m.block((3.4, y, -3.28), (2.7, .60, .06), lit('#57b8b0', .22), 0, bottom=True) for y in (.55, 1.25, 1.95)]; [m.block((3.4, y + .1, -3.22), (.7, .08, .06), '#fff6e6', 0, bottom=True) for y in (.55, 1.25, 1.95)]
    for i in range(3): m.lathe([(-.16, .50), (-.12, .56), (.12, .56), (.16, .50)], 10, TYRE, (4.9, .75 + (i == 2) * .0 + i * .0, -1.4 + i * .42), (.18, 0, 1), (True, True)); m.lathe([(.16, .30), (.18, .24)], 8, '#ffd257', (4.9 + .0, .75, -1.4 + i * .42), (.18, 0, 1))
def bunting(m, a, b, n, sag, y):
    a, b = A(a[0], y, a[1]), A(b[0], y, b[1]); P = [a + (b - a) * t - A(0, math.sin(t * PI) * sag, 0) for t in np.linspace(0, 1, n + 1)]; C = ('#ff7a5c', '#ffd257', '#57b8b0', '#fff6e6', '#8f9fe0', '#ff9fbe')
    for p, q in zip(P, P[1:]): m.cyl(p, q, .018, .018, 3, '#7b6a66', (False, False), w=.15)
    for i, (p, q) in enumerate(zip(P, P[1:])): d = q - p; f = [p + d * .12, p + d * .88, (p + q) / 2 - A(0, .52, 0)]; m.face(f, C[i % 6], w=[.15, .15, .55]); m.face(f[::-1], C[i % 6], w=[.55, .15, .15])
def flag(m, x, z, h, c): m.cyl((x, 0, z), (x, h, z), .09, .06, 5, '#fff6e6'); m.blob((x, h + .1, z), .14, '#ffd257', None, 0, 0); P = [A(x + .05 + t * 2.3, h - .35 + .10 * math.sin(t * 5), z + .16 * math.sin(t * 6)) for t in np.linspace(0, 1, 5)]; [(m.face(f, k, w=[.1 + i * .22, .1 + (i + 1) * .22, .1 + (i + 1) * .22, .1 + i * .22]), m.face(f[::-1], k, w=[.1 + i * .22, .1 + (i + 1) * .22, .1 + (i + 1) * .22, .1 + i * .22])) for i in range(4) for f, k in (([P[i] - A(0, 1.35, 0), P[i + 1] - A(0, 1.35, 0), P[i + 1], P[i]], c if i % 2 else lit(c, .14)),)]
def world(m):
    isle(m, 0, 0, 0, 25.5, 26, 21, 3, rings=4, flat=.24); disc(m, 0, 0, 5.75, 24, -.2, .10, '#cfc6c0', '#ddd5cd', '#efe7de'); disc(m, 0, 0, 5.1, 24, .05, .13, '#b9b1b2', '#c9c0bd'); 
    for i in range(24): a = i * PI / 12 + PI / 24; b = PI / 24 * .82; m.face([A(math.sin(t) * r, .145, math.cos(t) * r) for r, t in ((5.0, a - b), (5.0, a + b), (4.62, a + b), (4.62, a - b))], '#ffd257' if i % 2 else '#6a647c')
    strip(m, [(0, 5.6), (.4, 9), (1.6, 13), (1.2, 17), (2.0, 21), (1.6, 24.4)], 1.7, .05, '#ecd3a4', '#e3c894'); strip(m, [(-4.4, -3.0), (-7.0, -4.8), (-9.8, -6.6)], 2.6, .05, '#ecd3a4', '#e3c894'); strip(m, [(5.4, -1.6), (9, -3.4), (12.4, -3.0), (15.4, -5.2)], 1.0, .05, '#ecd3a4', '#e3c894')
    with m.at(-14.6, 0, -9.6, .98): workshop(m)
    # the crane that lifts turrets
    with m.at(-5.6, 0, -14.6, .25): m.block((0, .3, 0), (1.6, .6, 1.6), '#5d6480', .10); m.block((0, 3.4, 0), (.62, 5.8, .62), '#ffc23f', .08); m.block((1.9, 6.35, 0), (5.2, .55, .5), '#ffc23f', .07, bottom=True); m.cyl((.2, 4.2, 0), (2.6, 6.2, 0), .16, .16, 4, '#ffd977', (False, False)); m.block((-1.1, 6.2, 0), (1.0, .9, .9), '#5d6480', .08, bottom=True); m.cyl((3.9, 6.1, 0), (3.9, 4.1, 0), .04, .04, 3, '#5d6480', (False, False)); m.block((3.9, 3.95, 0), (.34, .4, .3), '#ff7a5c', .05, bottom=True)
    # shells as tall as a child, barrels, crates
    for i, c in enumerate(('#ff6d58', '#57b8b0', '#ffffff', '#ff6d58', '#8f9fe0')): shell(m, -10.8 + (i % 3) * .62, 0, 1.0 + (i // 3) * .66 - (i % 3) * .45, .24, 1.75, c)
    m.block((-10.2, .06, .9), (2.3, .12, 1.9), '#c08a55', .03, rot=ry(.63)); B = ['#ff8463', '#4fa9c9', '#7fb98a', '#ffc858']
    for i, (x, z) in enumerate(((-8.6, -13.2), (-7.9, -13.9), (-8.0, -12.8), (8.6, -10.6), (9.3, -10.1))): put(m, 'barrel', x, z, i, 1.05, B[i % 4])
    for x, z, y, a in ((-18.3, -5.0, 0, .3), (-17.0, -4.6, 0, .9), (-17.7, -4.8, 1.12, .5), (10.4, -10.6, 0, .4)): put(m, 'crate', x, z, a, 1.0, y=y)
    put(m, 'container', 10.6, -14.2, 1.15, 1.0, '#ff7f66'); put(m, 'container', 10.5, -14.3, 1.02, 1.0, '#ffd257', 2.62); put(m, 'tank_small', 17.6, -9.0, .5, .82, '#fff3e2'); put(m, 'car2', 14.6, 7.2, 2.2, 1.0, '#57b8d8')
    put(m, 'lamp', -8.6, 5.6, 1.2, .78); put(m, 'lamp', 8.2, -6.4, -.9, .78); flag(m, 9.6, -7.6, 7.4, '#ff7a5c'); m.cyl((-8.2, 0, -2.6), (-8.2, 6.2, -2.6), .10, .07, 5, '#fff6e6'); flag(m, -16.4, 3.6, 7.0, '#57b8b0'); bunting(m, (-8.2, -2.6), (-1.2, -9.4), 10, .8, 6.0); bunting(m, (-1.2, -9.4), (9.6, -7.6), 14, 1.1, 6.2); m.cyl((-1.2, 0, -9.4), (-1.2, 6.4, -9.4), .10, .07, 5, '#fff6e6')
    T_ = [('oak_a', 15.5, -17.0, .3, 1.0, 0), ('oak_b', 19.8, .6, 1.2, 1.1, 3), ('birch_a', -20.6, 3.4, 2.1, 1.0, 2), ('birch_b', -18.4, 6.8, .4, 1.1, 5), ('oak_b', -13.6, 15.4, 2.6, 1.05, 4), ('spruce_a', -10.6, -20.0, .5, 1.0, None), ('spruce_b', 7.6, -20.4, 1.9, .8, None), ('spruce_b', -7.0, -21.6, 1.1, .85, None), ('oak_b', 11.0, 17.0, .9, .95, 1), ('birch_b', 21.6, -6.2, .9, 1.0, 0), ('oak_a', -22.6, -3.8, 2.0, .78, 3)]
    for n, x, z, a, s, c in T_: put(m, n, x, z, a, s, '#5fae82' if c is None else LEAFC[c], -.15)
    for i, (x, z) in enumerate(((13.4, 2.6), (16.4, 4.0), (-15.4, 9.6), (-10.2, 19.0), (7.4, 21.0), (19.0, -12.0), (7.6, -20.2), (-5.4, -21.4), (-22.6, -2.0), (4.6, 12.2))): put(m, 'bush_g', x, z, i, .75 + .1 * (i % 4), LEAFC[(i * 2 + 1) % 3], -.05)
    for i in range(15): # a fence along the rim, open where the path ends
        a = .30 + i * .165; r = 23.0; put(m, 'fence_w', math.sin(a) * r, math.cos(a) * r, a, 1.0)
    for i in range(12): a = -.22 - i * .172; r = 23.0; put(m, 'fence_w', math.sin(a) * r, math.cos(a) * r, a, 1.0)
    q = random.Random(5); k = [(math.sin(a) * r, math.cos(a) * r) for a, r in ((q.random() * 6.28, 6.6 + 16 * q.random()) for _ in range(260))]
    for i, (x, z) in enumerate(k): # tufts and flowers
        if (x + 14.6) ** 2 + (z + 9.6) ** 2 < 82 or abs(x - 1.2) < 2.3 and z > 5 or (abs(x + 6) < 3.4 and abs(z + 6) < 3.4) or (5 < x < 17 and -7 < z < 0) or (x - 13.6) ** 2 + (z - 11.4) ** 2 < 22 or abs(x - 10.5) < 4 and abs(z + 14) < 3.5: continue
        if i % 3:
            for j in range(4): a = j * 1.6 + i; b = A(x + math.sin(a) * .08, -.02, z + math.cos(a) * .08); s = A(math.cos(a), 0, -math.sin(a)) * .05; t = b + A(math.sin(a) * .16, .34 + .12 * q.random(), math.cos(a) * .16); f = [b - s, b + s, t]; c = ('#b7e27c', '#98d066')[j % 2]; m.face(f, c, kind=LEAF, w=[0, 0, .5]); m.face(f[::-1], c, kind=LEAF, w=[.5, 0, 0])
        else:
            h = .30 + .15 * q.random(); c = ('#ffffff', '#ff9fbe', '#ffd84f', '#b9a2ff', '#ff8a6b')[(i // 3) % 5]; m.cyl((x, 0, z), (x, h, z), .015, .012, 3, '#79b858', (False, False), w=.3); R = .10; m.face([A(x + math.cos(t) * R * (1 if e % 2 else .55), h + .02, z - math.sin(t) * R * (1 if e % 2 else .55)) for e, t in enumerate(np.arange(10) * PI / 5)], c, w=.3); m.face([A(x + math.cos(t) * .035, h + .035, z - math.sin(t) * .035) for t in np.arange(5) * 2 * PI / 5], '#ffb93b' if c != '#ffd84f' else '#e98a3e', w=.3)
    # pond with stones and leaves on it
    P = [A(13.6 + math.sin(t) * 3.7 * (1 + .12 * math.sin(t * 3)), 0, 11.4 + math.cos(t) * 2.9 * (1 + .10 * math.cos(t * 2))) for t in np.arange(16) * PI / 8]; m.out([p * A(1, 1, 1) + A(0, .06, 0) for p in P], '#ecd9a2', A(13.6, -9, 11.4)); c = A(13.6, 0, 11.4); m.out([c + (p - c) * .88 + A(0, .085, 0) for p in P], '#59c6d8', c - A(0, 9, 0), kind=GLASS); m.out([c + (p - c) * .62 + A(.2, .10, .1) for p in P], '#48b2d0', c - A(0, 9, 0), kind=GLASS)
    for i in range(9): a = i * .72 + .2; hull(m, (13.6 + math.sin(a) * 3.75, .02, 11.4 + math.cos(a) * 2.95), (.42 + .2 * (i % 3), .30 + .08 * (i % 2), .38), 9, 60 + i, kind=PLAIN, col='#e3dcda', low='#aaa3b0')
    for i in range(5): a = i * 1.9; x, z = 13.6 + math.sin(a) * (1.1 + .3 * i), 11.4 + math.cos(a) * (.7 + .3 * i); m.face([A(x + math.cos(t) * .32, .115, z - math.sin(t) * .32) for t in np.linspace(.3, 6.0, 7)], '#6fbf62'); m.blob((x + .05, .17, z), (.12, .09, .12), '#ffb3cf', '#ff8fb8', 0, .1) if i % 2 else None
    # bench under the tree, picnic table
    with m.at(17.2, 0, .2, -1.3): m.block((0, .45, 0), (1.9, .10, .5), '#e8b985', .02, bottom=True); m.block((0, .85, -.26), (1.9, .42, .08), '#e8b985', .02, rot=rx(-.15), bottom=True); [m.block((s * .75, .2, 0), (.1, .45, .45), '#5d6480', 0) for s in (-1, 1)]
    for n, x, z, s in (('rock1', 20.6, 6.6, .62), ('rock0', -22.0, -6.4, .8), ('rock2', 9.4, 9.8, .9), ('rock2', -11.0, 7.2, .8), ('rock0', 4.4, -22.4, .7)): put(m, n, x, z, x, s, '#d3ccd0')
    # the windmill stands at the edge; its sails are a part of their own
    with m.at(*MILL, .55): 
        m.lathe([(-.5, 2.5), (.5, 2.3), (6.4, 1.55)], 8, '#fff3df', cap=(False, False), ph=.39); m.lathe([(.0, 2.62), (.55, 2.5)], 8, '#b7afa9', ph=.39); m.lathe([(6.3, 1.9), (6.6, 1.85), (8.4, .12)], 8, '#e0694f', ph=.39, cap=(True, True)); m.door((0, 1.35, 2.18), (0, .10, 1), 1.0, 1.9, col='#4b8c8a'); m.window((0, 4.3, 1.72), (0, .12, 1), .7, .8); m.cyl((0, 6.0, 1.2), (0, 6.15, 2.35), .16, .16, 5, '#7b503b')
    # neighbours in the sky
    for x, y, z, R, s in ((-62, -9, -58, 12, 11), (58, 6, -74, 9, 12), (84, -16, 10, 13, 13), (-86, 4, 22, 9, 14), (-30, -24, 84, 14, 15), (40, -6, 78, 8, 16), (4, 12, -112, 11, 17)):
        m.lod = 1; isle(m, x, y, z, R, 13, R * 1.15, s, rings=2, mound=R * .10); r = random.Random(s)
        for i in range(6): a, e = r.random() * 6.28, R * (.25 + .5 * r.random()); n = ('spruce_b', 'oak_b', 'birch_b', 'spruce_a')[r.randrange(4)]; put(m, n, x + math.sin(a) * e, z + math.cos(a) * e, a, .9, '#5fae82' if n[0] == 's' else LEAFC[r.randrange(6)], y + R * .06)
        if s in (11, 13, 17): put(m, 'farm_b' if s != 17 else 'clocktower', x, z, r.random() * 6, .8, '#fff3e2', y + R * .06)
        if s in (12, 13): X = A(x, y, z) + nrm(A(-x, 0, -z)) * R * .93; u = nrm(np.cross((0, 1, 0), X - A(x, y, z))); f = [X - u * 1.1 + A(0, .1, 0), X + u * 1.1 + A(0, .1, 0), X + u * 1.7 - A(0, 26, 0), X - u * 1.7 - A(0, 26, 0)]; m.face(f, '#c9f0fa'); m.face(f[::-1], '#c9f0fa'); m.face([X - nrm(X - A(x, y, z)) * R * .5 - u * .8 + A(0, .3 + R * .05, 0), X - u * 1.1 + A(0, .16, 0), X + u * 1.1 + A(0, .16, 0), X - nrm(X - A(x, y, z)) * R * .5 + u * .8 + A(0, .3 + R * .05, 0)][::-1], '#7fd3ea')
        m.lod = 0
MILL = (17.4, 0, -14.6)
def sails(m):
    m.cyl((0, 0, -.1), (0, 0, .35), .26, .20, 6, '#7b503b', (True, True))
    for i in range(4):
        with m.at(R=rz(i * PI / 2 + .3)): m.block((0, 2.1, .12), (.14, 4.2, .12), '#8d6248', 0, bottom=True); f = [(.08, .9, .14), (1.05, 1.0, .05), (1.05, 4.1, .05), (.08, 4.15, .14)]; m.face(f, '#fff6e6'); m.face(f[::-1], '#f0dcc0'); [m.block((.56, 1.3 + j * .7, .11), (1.0, .07, .05), '#c08a55', 0, bottom=True) for j in range(5)]
if __name__ == '__main__':
    pk = Pack(); m = M(0, 1); world(m); near = m.mesh(rays=22, dist=2.6, ground=-1e9, floor=.36); a = pk.add(near); m2 = M(0, 2); sails(m2); b = pk.add(m2.mesh(rays=16, dist=1.5, ground=-1e9, floor=.5)); print('garage', a[1] // 3, b[1] // 3, 'bytes', pk.write(HERE + '/../public/assets/garage.low', dict(isle=a, sails=b, mill=[MILL[0] + math.sin(.55) * 2.35, 6.15, MILL[2] + math.cos(.55) * 2.35, .55])))
