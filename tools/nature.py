"""trees, bushes, rocks and everything else that grows or lies about"""
from kit import *
from scipy.spatial import ConvexHull
REG = {}
def thing(name, lods=2, fade=900, tree=False, leafy=False, flat=0., **k):
    """k: near/far = distances where the next look takes over, shade = how much the ground around it darkens"""
    def d(f): REG[name] = dict(f=f, lods=lods, fade=fade, tree=tree, leafy=leafy or tree, flat=flat, **k); return f
    return d
TOP, LOW = '#ffffee', '#b6c6b6'; BARK, BARK2 = '#8d6248', '#a87a58'
def crown(m, B, sub, top=TOP, low=LOW, grow=1., jit=.15, soft=.55, w=1., flat=None):
    """heaps of leaves; what lies inside a neighbour is left out"""
    n0 = len(m.F); own = []
    for i, (c, r) in enumerate(B):
        r = A(*((r,) * 3 if np.isscalar(r) else r)) * grow; m.blob(c, r, top, low, sub, jit, soft=soft, kind=LEAF, w=w, flat=flat, seed=i * 7 + 3); own += [i] * (len(m.F) - n0 - len(own))
    keep = m.F[:n0]; cy = [c[1] for c, _ in B]; lo, hi = min(cy) - 1.5, max(b[0][1] + (b[1] if np.isscalar(b[1]) else b[1][1]) for b in B)
    for f, o in zip(m.F[n0:], own):
        p = f[0]; inside = False
        for j, (c, r) in enumerate(B):
            if j == o: continue
            q = (p - A(*c)) / (A(*((r,) * 3 if np.isscalar(r) else r)) * grow); 
            if (np.linalg.norm(q, axis=1) < .90).all(): inside = True; break
        if inside: continue
        t = sat((p[:, 1].mean() - lo) / (hi - lo)); keep.append((p, f[1] * (.88 + .12 * t), *f[2:]))
    m.F = keep
def trunk(m, pts, r, n, col=BARK, **o): m.tube(pts, r, n if m.lod < 2 else 3, col, (False, m.lod == 0), **o)

OAK = {'oak_a': (1, [((.1, 7.5, 0), (3.5, 2.75, 3.4)), ((2.5, 6.3, .9), (2.25, 1.85, 2.2)), ((-2.3, 6.5, 1.2), (2.3, 1.9, 2.2)), ((-.5, 6.1, -2.4), (2.4, 1.9, 2.1)), ((.7, 9.7, -.3), (2.35, 2.0, 2.3)), ((-1.3, 8.9, .9), (1.9, 1.6, 1.9))], 4.6, .46), 'oak_b': (2, [((0, 5.9, 0), (2.75, 2.35, 2.7)), ((1.9, 5.0, -.8), (1.75, 1.45, 1.7)), ((-1.6, 4.9, .9), (1.85, 1.5, 1.8)), ((.3, 7.7, .4), (1.75, 1.6, 1.7))], 3.4, .36)}
def oak(m, name):
    s, B, h, r = OAK[name]; k = m.lod
    trunk(m, [(0, -.6, 0), (.10, .25, .02), (.02, h * .55, .05), (.16, h + .6, 0)], [r * 1.75, r * 1.05, r * .78, r * .62], 6 if k == 0 else 4)
    if k == 0:
        for (x, y, z) in ((B[1][0][0] * .75, B[1][0][1] - .6, B[1][0][2] * .8), (B[2][0][0] * .75, B[2][0][1] - .7, B[2][0][2] * .8)): m.tube([(0, h * .62, 0), (x * .55, h * .62 + (y - h * .62) * .62, z * .55), (x, y, z)], [r * .42, r * .30, r * .18], 4, BARK, (False, False))
    if k == 0: crown(m, B, 1)
    elif k == 1: crown(m, B, 0, grow=1.13, jit=.06)
    else: crown(m, [B[0], (tuple(A(*B[-1][0]) * A(1, .97, 1)), B[-1][1] if name == 'oak_b' else (2.6, 2.1, 2.6))] + ([((B[1][0][0] * .8, B[1][0][1], 0), 2.2)] if name == 'oak_a' else []), 0, grow=1.18, jit=.04)
BIR = {'birch_a': (1, [((0, 6.5, 0), (1.75, 2.2, 1.7)), ((.9, 5.0, .5), (1.35, 1.4, 1.3)), ((-.95, 5.3, -.3), (1.3, 1.5, 1.35)), ((-.2, 8.6, .3), (1.35, 1.75, 1.35)), ((.25, 10.4, 0), (.85, 1.25, .85))], 11.4, .21), 'birch_b': (2, [((0, 4.9, 0), (1.45, 1.8, 1.45)), ((.75, 3.9, -.4), (1.1, 1.15, 1.1)), ((-.7, 4.1, .4), (1.1, 1.2, 1.05)), ((.1, 6.9, .1), (1.0, 1.55, 1.0))], 8.4, .17)}
def birch(m, name):
    s, B, H, r = BIR[name]; k = m.lod; h = B[0][0][1]; trunk(m, [(0, -.5, 0), (.12, H * .22, .05), (-.05, H * .42, 0), (.05, h + 1, 0)], [r * 1.4, r, r * .86, r * .5], 6 if k == 0 else 4, '#f4efe6')
    if k == 0:
        q = random.Random(s)
        for i in range(7): y = .5 + i * h * .115; a = q.random() * 6.28; x = .12 * min(1, y / (H * .22)); m.panel((x + math.sin(a) * r * .96, y, .05 * min(1, y / (H * .22)) + math.cos(a) * r * .96), (math.sin(a), 0, math.cos(a)), .20 + q.random() * .12, .10, '#574b46', .03, var=0)
    top, low = '#fffff0', '#bccdb8'
    if k == 0: crown(m, B, 1, top, low)
    elif k == 1: crown(m, B, 0, top, low, grow=1.14, jit=.05)
    else: crown(m, [((0, h * .93, 0), (1.95, 2.5, 1.9) if s == 1 else (1.6, 2.0, 1.6)), ((0, B[3][0][1], 0), (1.45, 2.4, 1.45) if s == 1 else (1.05, 1.9, 1.05))], 0, top, low, grow=1.16, jit=.04)
def skirt(m, y0, y1, r, n, col, dark, ph, jag=.16, sag=.12, snow=None, kind=LEAF, w=1., under=True):
    """one tier of a fir: a pleated cone, dark below; snow lies on its upper part"""
    a = np.arange(2 * n) * PI / n + ph; q = m.r; R = [r * ((1 + jag * .55) if i % 2 == 0 else (1 - jag)) * (1 + (q.random() - .5) * .10) for i in range(2 * n)]; Y = [y0 - (sag * r if i % 2 == 0 else -sag * r * .55) for i in range(2 * n)]; P = [A(math.cos(a[i]) * R[i], Y[i], math.sin(a[i]) * R[i]) for i in range(2 * n)]; T = A(0, y1, 0); c0 = A(0, y0 - (y1 - y0), 0); axis = lambda p: nrm(A(p[0], abs(p[1] - y1) * .4 + .2, p[2]))
    for i in range(2 * n):
        j = (i + 1) % (2 * n); p, u = P[i], P[j]; f = lit(col, .10 if i % 2 else -.06)
        if snow:
            e = [.66 if x % 2 == 0 else .48 for x in (i, j)]; g = [T + (p - T) * e[0], T + (u - T) * e[1]]; L = .05 * r; m.out([p, u, g[1], g[0]], f, c0, kind=kind, w=w, soft=None); up = A(0, L, 0); m.out([g[0] + up, g[1] + up, T + up], '#ffffff' if i % 2 else '#eef3ff', c0, w=w, var=.01); 
        else: m.out([p, u, T], f, c0, kind=kind, w=w, soft=None)
        if under and i % 2 == 0: k = (i + 2) % (2 * n); m.out([P[i], P[j], P[k]], dark, T, kind=kind, w=w); m.out([P[i], P[k], A(0, y0 + (y1 - y0) * .22, 0)], dark, T + A(0, 9, 0), kind=kind, w=w)
def spruce(m, H, R, snow, seed):
    m.r = random.Random(seed); k = m.lod; n, tiers = ((8, 5), (6, 4), (5, 2))[k] if H > 10 else ((7, 4), (5, 3), (5, 2))[k]; m.tube([(0, -.5, 0), (0, H * .30, 0)], [H * .030, H * .020], 5 if k == 0 else 3, '#7f5a48', (False, False)); y0, top = H * .13, H
    for i in range(tiers):
        t = i / tiers; r = R * (1 - t * .92) ** .92 * (1.0 if k < 2 else 1.02); a = y0 + (top - y0) * (t * .93); b = min(top, a + (top - y0) * (1.62 / tiers) * (1 - t * .28)) if i < tiers - 1 else top; skirt(m, a, b, r, n if i < tiers - 1 or k else max(5, n - 2), '#fdfff4', '#8fb0a8', i * 1.1 + seed, jag=.16 if k < 2 else .0, sag=.14 if k == 0 else .08, snow=snow and (k < 2 or True), under=k == 0 or (k == 1 and i == 0))
def frond(m, base, yaw, L, w, rise, droop, n, col):
    """a folded leaf that bends down under its own weight, seen from both sides"""
    d = A(math.sin(yaw), 0, math.cos(yaw)); s = A(math.cos(yaw), 0, -math.sin(yaw)); p = A(*base); a = rise; pts = [p.copy()]; 
    for i in range(n): p = p + (d * math.cos(a) + A(0, math.sin(a), 0)) * L / n; a -= droop / n; pts.append(p.copy())
    wd = [w * v for v in ((.25, 1., .85, .12), (.3, 1., .9, .55, .08))[n - 3]] if n in (3, 4) else [w * .4, w, .1 * w]
    for i in range(len(pts) - 1):
        for sg in (-1, 1):
            q = lambda j: pts[j] + s * sg * wd[j] - A(0, wd[j] * .55, 0); f = [pts[i], q(i), q(i + 1), pts[i + 1]]; c = lit(col, .06 if sg > 0 else -.07); wt = [sat(j / n) for j in (i, i, i + 1, i + 1)]
            m.face(f if sg > 0 else f[::-1], c, kind=LEAF, w=wt); m.face(f[::-1] if sg > 0 else f, lit(col, -.30), kind=LEAF, w=wt[::-1])
def palm(m, H, seed, lean):
    q = random.Random(seed); k = m.lod; m.r = q; N = (6, 3, 2)[k]; P = [A(lean[0] * (t ** 1.8), -.4 + (H + .4) * t, lean[1] * (t ** 1.8)) for t in np.linspace(0, 1, N + 1)]; r = .24 * H / 7.5
    for i in range(N): m.tube([P[i], P[i] + (P[i + 1] - P[i]) * .98], [r * (1.28 - .35 * i / N) * (1.35 if i == 0 else 1), r * (.90 - .3 * i / N)], (6, 4, 3)[k], '#b98a62' if i % 2 else '#a67a56', (False, k == 0))
    t = P[-1]; c = (11, 8, 6)[k]; L = H * .43 + .3
    for i in range(c): a = i * 2.39996 + seed; e = i / c; frond(m, t + A(0, .05, 0), a, L * (.92 + .16 * q.random()) * (1 - .18 * e), .42 if k < 2 else .60, .95 - 1.05 * (1 - e), 1.75 - .5 * e, (4, 3, 3)[k], '#fbfff0')
    if k == 0:
        for i in range(4): a = i * 1.7; m.blob(t + A(math.sin(a) * .28, -.24 - .05 * (i % 2), math.cos(a) * .28), (.19, .24, .19), '#e2954a', '#a9603a', 0, .05)
def spikes(m, n, h, r, col, low, thick=.06, seed=3, kind=LEAF, lean=.5, sides=3):
    q = random.Random(seed)
    for i in range(n):
        a = i * 2.39996 + q.random() * .5; t = math.sqrt((i + .5) / n); d = A(math.sin(a), 0, math.cos(a)); b = d * r * .28 * t; e = b + d * r * t * lean * 1.6 * (.8 + .4 * q.random()) + A(0, h * (1.05 - .45 * t) * (.8 + .4 * q.random()), 0); f = frame(e - b); k = [b - A(0, .15, 0) + (f[:, 0] * math.cos(x) + f[:, 1] * math.sin(x)) * thick for x in np.arange(sides) * 2 * PI / sides]
        for j in range(sides): m.out([k[j], k[(j + 1) % sides], e], mixc(low, col, .5 + .5 * q.random()), (b + e) / 2, kind=kind, w=[0, 0, 1] if True else 0)

for nm in ('oak_a', 'oak_b'): thing(nm, 3, 2000, tree=True, shade=.42)(lambda m, nm=nm: oak(m, nm))
for nm in ('birch_a', 'birch_b'): thing(nm, 3, 2000, tree=True, shade=.30)(lambda m, nm=nm: birch(m, nm))
for nm, H, R, sn, sd in (('spruce_a', 12.6, 2.75, False, 3), ('spruce_b', 9., 2.15, False, 8), ('spruce_as', 12.6, 2.75, True, 3), ('spruce_bs', 9., 2.15, True, 8)): thing(nm, 3, 2000, tree=True, shade=.42)(lambda m, H=H, R=R, sn=sn, sd=sd: spruce(m, H, R, sn, sd))
thing('palm_a', 3, 1600, tree=True, shade=.26)(lambda m: palm(m, 7.4, 4, (.9, .5))); thing('palm_b', 3, 1600, tree=True, shade=.24)(lambda m: palm(m, 5.4, 9, (-.6, .8)))
@thing('bush_g', 2, 260, leafy=True, shade=.30)
def _(m):
    B = [((0, .55, 0), (1.05, .85, 1.0)), ((.85, .38, .35), (.72, .60, .70)), ((-.75, .40, -.35), (.78, .62, .74)), ((-.15, .36, .85), (.62, .52, .6))]
    if m.lod: crown(m, B[:3], 0, grow=1.1, jit=.05, w=.35, flat=.6); return
    crown(m, B, 1, w=.35, flat=.62); q = random.Random(4)
    for i in range(9):
        a = i * 2.4; c, r = B[i % 4]; v = nrm(A(math.sin(a) * .8, .75 + q.random() * .4, math.cos(a) * .8)); p = A(*c) + v * A(*r) * 1.02; f = frame(v); e = .10 + .05 * q.random(); m.face([p + (f[:, 0] * math.cos(t) + f[:, 1] * math.sin(t)) * e + v * .04 for t in np.arange(5) * 2 * PI / 5], ('#ffffff', '#ffd7e2', '#fff0b0')[i % 3], w=.35, var=0)
thing('bush_d', 2, 240, leafy=True, shade=.16)(lambda m: spikes(m, 15 if m.lod == 0 else 8, 1.0, 1.0, '#ffeeb4', '#c39a63', .07 if m.lod == 0 else .10, 5, lean=.62))
@thing('reeds', 2, 230, leafy=True, shade=.12)
def _(m):
    spikes(m, 14 if m.lod == 0 else 7, 2.0, .9, '#f2ffb8', '#7fae6a', .05 if m.lod == 0 else .09, 6, lean=.28)
    if m.lod == 0:
        for i in range(4): a = i * 1.9; p = A(math.sin(a) * .35, 0, math.cos(a) * .35); h = 1.5 + .25 * (i % 3); m.cyl(p, p * 1.25 + A(0, h, 0), .022, .018, 3, '#a9c06a', w=.6); m.cyl(p * 1.25 + A(0, h, 0), p * 1.28 + A(0, h + .30, 0), .065, .055, 5, '#8a5638', (False, True), w=.7)
@thing('twigs', 2, 230, leafy=True, shade=.10)
def _(m):
    q = random.Random(8)
    for i in range(9 if m.lod == 0 else 5):
        a = i * 2.39996; t = math.sqrt((i + .5) / 9); d = A(math.sin(a), 0, math.cos(a)); b = d * .12; e = b + d * .75 * t + A(0, 1.15 - .4 * t + .2 * q.random(), 0); m.tube([b - A(0, .1, 0), (b + e) / 2 + d * .10, e], [.045, .03, .012], 3, '#a5684e' if i % 2 else '#8d5a4a', (False, False), w=.3)
    m.blob((0, .02, 0), (.62, .26, .58), '#ffffff', '#dfe8fb', 0 if m.lod else 1, .06, flat=.2)
    if m.lod == 0:
        for i in range(6): a = i * 1.3; m.blob((math.sin(a) * (.3 + .08 * i), .75 + .06 * i, math.cos(a) * (.3 + .06 * i)), .055, '#e8504a', None, -1, 0, w=.3)
@thing('deadtree', 3, 1100, tree=True, shade=.14)
def _(m):
    k = m.lod; m.tube([(0, -.5, 0), (.12, .5, .02), (.25, 2.4, .1), (.05, 4.0, .28), (.35, 5.3, .15)], [.44, .27, .21, .15, .04], (6, 4, 3)[k], '#b79a86', (False, True))
    for i in range((6, 5, 3)[k]):
        a = i * 2.4 + .4; y = 2.1 + i * .42; q = random.Random(i + 14); L = 1.5 + .7 * q.random(); b = A(.22 - .03 * i, y, .12 + .02 * i); d = A(math.sin(a), 0, math.cos(a)); e = b + d * L * .55 + A(0, .35, 0); f = b + d * L + A(0, 1.15, 0); m.tube([b, e, f], [.10, .07, .02], (4, 3, 3)[k], '#c4a894' if i % 2 else '#a88b78', (False, False))
        if k == 0: g = e + nrm(d + A(d[2], .5, -d[0])) * .75; m.tube([e, g], [.05, .012], 3, '#c4a894', (False, False))

def hull(m, c, r, n, seed, col='#ffffff', low='#c9c6d2', cut=.85, kind=TINT, soft=0., flat=None, top=None):
    """a stone: few big facets"""
    q = np.random.default_rng(seed); g = (1 + math.sqrt(5)) / 2; i = np.arange(n); y = 1 - 2 * (i + .5) / n; a = 2 * PI * i / g + seed; e = np.sqrt(1 - y * y); v = np.stack([np.cos(a) * e, y, np.sin(a) * e], 1); v += q.normal(0, .20, v.shape); v /= np.linalg.norm(v, axis=1)[:, None]; p = v * q.uniform(cut, 1.05, (n, 1)); p[:, 1] = np.clip(p[:, 1], -.8, .86 + .1 * q.random()); p = p * A(*r); H = ConvexHull(p); m.r.seed(seed); done = []
    # flat neighbours become one facet
    grp = {}
    for s, eq in zip(H.simplices, H.equations): grp.setdefault(tuple(np.round(eq, 3)), []).append(s)
    for eq, ss in grp.items():
        nn = A(*eq[:3]); ix = sorted(set(int(x) for s in ss for x in s)); mm = p[ix].mean(0); f = frame(nn); ix.sort(key=lambda j: math.atan2((p[j] - mm) @ f[:, 1], (p[j] - mm) @ f[:, 0])); t = sat(.45 + .55 * nn[1] + .12 * mm[1] / r[1]); col_ = mixc(low, col, t)
        if top is not None and nn[1] > .72: col_ = hx(top)
        if nn[1] < -.8 and m.lod: continue
        m.out([A(*c) + p[j] for j in ix], col_, A(*c), kind=kind, var=.05)
ROCK = {'rock0': [((0, .1, 0), (2.35, 1.5, 1.9), 16, 11)], 'rock1': [((-.4, .2, .1), (3.4, 2.7, 2.9), 18, 16), ((2.0, -.1, .9), (1.9, 1.5, 1.8), 13, 4), ((-1.9, -.2, -1.5), (1.7, 1.3, 1.5), 12, 7)], 'rock2': [((0, .05, 0), (1.2, .74, 1.0), 13, 21)], 'rock3': [((0, .3, 0), (4.6, 4.6, 3.8), 20, 26), ((2.9, 0, 1.4), (2.9, 2.6, 2.6), 15, 5), ((-3.0, -.1, -1.0), (3.0, 3.1, 2.7), 15, 9), ((.6, -.3, -3.0), (2.6, 2.0, 1.9), 13, 13)]}
for nm in ROCK:
    def _(m, nm=nm):
        for i, (c, r, n, s) in enumerate(ROCK[nm]):
            if m.lod and i > (1 if nm == 'rock3' else 0) + (2 if nm == 'rock3' else 0): continue
            hull(m, c, r if m.lod == 0 else tuple(A(*r) * 1.05), n if m.lod == 0 else max(8, n // 2 + 1), s)
        if m.lod == 0 and nm in ('rock0', 'rock1', 'rock3'):
            q = random.Random(3); R = ROCK[nm][0][1]
            for i in range(4 if nm != 'rock0' else 2): a = i * 2.1 + 1; hull(m, (math.sin(a) * R[0] * 1.10, .02, math.cos(a) * R[2] * 1.12), (.30 + .22 * q.random(),) * 3, 8, 50 + i)
    thing(nm, 2, {'rock0': 420, 'rock1': 900, 'rock2': 240, 'rock3': 1200}[nm], shade=.34)(_)
@thing('hedge', 2, 520, leafy=True, shade=.36)
def _(m):
    k = m.lod; n = 8 if k == 0 else 3; q = random.Random(5); R = []
    for i in range(n + 1): x = -2.86 + 5.72 * i / n; j = lambda a: (q.random() - .5) * a * (1 if k == 0 else .3); e = .86 if i in (0, n) else 1; R.append([(x, -.2, .44 * e), (x, .62 + j(.1), .52 * e + j(.12)), (x + j(.15), 1.28 * e + j(.12), .34 * e + j(.08)), (x + j(.15), 1.44 * e + j(.14), j(.12)), (x + j(.15), 1.28 * e + j(.12), -.34 * e + j(.08)), (x, .62 + j(.1), -.52 * e + j(.12)), (x, -.2, -.44 * e)])
    R = np.array(R); c = lambda t: mixc(LOW, TOP, t)
    for i in range(n):
        for j in range(6): p = [R[i][j], R[i + 1][j], R[i + 1][j + 1], R[i][j + 1]]; mid = A((R[i][0][0] + R[i + 1][0][0]) / 2, .6, 0); t = (.35, .72, 1., .92, .62, .30)[j]; a, b = ([0, 1, 2], [0, 2, 3]) if (i + j) % 2 else ([0, 1, 3], [1, 2, 3]); [m.out([p[x] for x in g], c(t), mid, kind=LEAF, w=.12, var=.05) for g in (a, b)]
    for e in (0, -1): m.out(R[e], c(.5), (0, .6, 0), kind=LEAF, w=.12)
    if k == 0:
        for i in range(10): x = -2.6 + i * .57; s = 1 if i % 2 else -1; m.face([A(x + math.cos(t) * .09, 1.02 + .25 * q.random() * 0 + math.sin(t) * .09, s * .50) + A(0, 0, s * .02) for t in (np.arange(5) * 2 * PI / 5 if s > 0 else -np.arange(5) * 2 * PI / 5)], '#fff7fb' if i % 3 else '#ffc9da', w=.12, var=0)
@thing('haybale', 2, 420, shade=.42)
def _(m):
    n = 12 if m.lod == 0 else 8; R = [(-.62, .54), (-.60, .74), (.60, .74), (.62, .54)]; a = np.arange(n) * 2 * PI / n; r = [[(x, .72 + math.cos(t) * k, math.sin(t) * k) for t in a] for x, k in R]; m.loft(r[1:3], '#efc35c', (False, False)); c = (0, .72, 0)
    for s in (-1, 1): o, i_ = (r[0], r[1]) if s < 0 else (r[3], r[2]); m.loft([i_, o], '#f8d880', (False, False)); m.out(o, '#e3b14c', c)
    if m.lod == 0:
        for s in (-1, 1): m.out([(s * .635, .72 + math.cos(t) * .32, math.sin(t) * .32) for t in a[::2]], '#f3cb6a', c); m.out([(s * .645, .72 + math.cos(t) * .13, math.sin(t) * .13) for t in a[::2]], '#d49f3e', c)
        for x in (-.3, .3): m.loft([[(x + e, .72 + math.cos(t) * .755, math.sin(t) * .755) for t in a] for e in (-.035, .035)], '#d9a548', (False, False))
