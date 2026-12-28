"""what stands on the moon: the base, and the stadium for tank football"""
from built import *
NEON, NEONT = 6, 7   # shines in its own colour; shines in the paint of the piece
WH, W2, W3, W4 = '#f6f7fd', '#e2e5f3', '#c6cbe2', '#a3a9c9'; DK, DK2 = '#4d547f', '#383d62'; CY, PK, VI, GN, AM, HOT = '#5be8ff', '#ff76d8', '#a98dff', '#86ffb4', '#ffc861', '#fff6dc'; ROCKS = ('#cfcbe4', '#b9b4d6', '#a29dc4', '#8f8ab4')
def strip(m, c, nv, w, h, col=CY, kind=NEON, off=.035): m.panel(c, nv, w, h, col, off, kind=kind, var=0)
def bolts(m, c, nv, w, h, col=W4):
    if m.lod: return
    nv = nrm(nv); u = nrm(np.cross((0, 1, 0), nv))
    for a in (-1, 1):
        for b in (-1, 1): m.panel(A(*c) + u * a * w + A(0, b * h, 0), nv, .10, .10, col, .05, var=0)
def bowl(m, prof, n, col, c, axis):
    """the inside of a dish: lathe turned inside out"""
    f = frame(axis); a = np.linspace(0, 2 * PI, n, endpoint=False); c = A(*c); R = [c + f[:, 2] * y + np.outer(np.cos(a) * max(r, 1e-3), f[:, 0]) + np.outer(np.sin(a) * max(r, 1e-3), f[:, 1]) for y, r in prof]
    for p, q in zip(R[:-1], R[1:]): [m.out([p[j], p[(j + 1) % n], q[(j + 1) % n], q[j]], col, c - f[:, 2] * 60) for j in range(n)]
def ring(m, y, r, w, h, n, col, neon=None, c=(0, 0), inner=True):
    """a hoop with a square section; neon = colour of the light on its rim"""
    P = lambda j, rr, yy: A(c[0] + math.sin(j / n * 2 * PI) * rr, yy, c[1] + math.cos(j / n * 2 * PI) * rr)
    for j in range(n):
        q = (P(j + .5, r - w / 2, y)); k = [(r, y - h / 2), (r, y + h / 2), (r - w, y + h / 2), (r - w, y - h / 2)]
        for i in range(4): a, b = k[i], k[(i + 1) % 4]; m.out([P(j, *a), P(j + 1, *a), P(j + 1, *b), P(j, *b)], col, q)
        if neon: m.out([P(j, r + .02, y - h * .27), P(j + 1, r + .02, y - h * .27), P(j + 1, r + .02, y + h * .27), P(j, r + .02, y + h * .27)], neon, q, kind=NEON, var=0); inner and m.out([P(j, r - w - .02, y - h * .27), P(j + 1, r - w - .02, y - h * .27), P(j + 1, r - w - .02, y + h * .27), P(j, r - w - .02, y + h * .27)], neon, q, kind=NEON, var=0)
def mwall(m, L, seed, H=3.6, th=1.1, neon=CY, wins=()):
    """white plates between ribs, a strip of light under the coping"""
    k = m.lod; b = .08 if k == 0 else 0; q = random.Random(seed); n = max(1, round(L / 3)); w = L / n; hi = H > 4.5
    m.block((0, .16, 0), (L, 1.1, th + .36), DK, b, top=W4); m.block((0, H / 2 + .15, 0), (L, H - 1.0, th), WH, 0, top=W3); m.block((0, H - .20, 0), (L, .50, th + .26), W2, b, top=WH, bottom=k < 2)
    for s in (-1, 1):
        strip(m, (0, H - .64, s * th / 2), (0, 0, s), L, .17, neon)
        if hi: strip(m, (0, 2.75, s * th / 2), (0, 0, s), L, .10, neon)
        if k > 1: continue
        for i in range(n):
            x = -L / 2 + w * (i + .5); c = (W2, WH, W3, WH)[q.randrange(4)]
            for y, h in (((1.62, 1.55),) if not hi else ((1.62, 1.65), (3.9, 1.75))): m.panel((x, y, s * th / 2), (0, 0, s), w - .55, h, c, .03, var=.02); bolts(m, (x, y, s * th / 2), (0, 0, s), w / 2 - .42, h / 2 - .14)
            if k == 0 and q.random() < .35: m.panel((x + w * .18, 1.35, s * th / 2), (0, 0, s), .62, .40, DK, .05); m.panel((x + w * .18 - .12, 1.38, s * th / 2), (0, 0, s), .12, .12, (GN, AM, PK)[q.randrange(3)], .07, kind=NEON, var=0)
        for a, y in wins: m.panel((a, y, s * th / 2), (0, 0, s), 1.7, .95, DK2, .05); strip(m, (a, y, s * th / 2), (0, 0, s), 1.42, .68, '#ffe9b0', off=.07)
    for i in range(n + 1 if k < 2 else 0):
        x = -L / 2 + w * i; x = max(-L / 2 + .11, min(L / 2 - .11, x)); m.block((x, H / 2 + .1, 0), (.22, H - .9, th + .18), W3, 0)
thing('mb_wall12', 3, 700, shade=.42)(lambda m: mwall(m, 12, 3)); thing('mb_wall6', 3, 700, shade=.42)(lambda m: mwall(m, 6, 8)); thing('mb_wall3', 3, 700, shade=.42)(lambda m: mwall(m, 3, 12))
thing('mb_high12', 3, 900, shade=.48)(lambda m: mwall(m, 12, 4, 5.8, wins=((-4.4, 3.9), (1.5, 3.9)))); thing('mb_high6', 3, 900, shade=.48)(lambda m: mwall(m, 6, 9, 5.8, wins=((1.5, 3.9),))); thing('mb_high3', 3, 900, shade=.48)(lambda m: mwall(m, 3, 14, 5.8))
def mpost(m, H, r=.92):
    k = m.lod; n = 6; m.lathe([(-.4, r + .14), (.62, r + .14), (.74, r - .06)], n, DK); m.lathe([(.70, r - .06), (H - .55, r - .06)], n, WH, cap=(False, False)); m.lathe([(H - .62, r - .02), (H - .44, r - .02)], n, CY, cap=(False, False), kind=NEON, var=0); m.lathe([(H - .46, r + .10), (H, r + .10), (H + .26, r - .34)], n, W2)
    if k == 0: m.lathe([(1.7, r - .02), (1.95, r - .02)], n, W4, cap=(False, False))
thing('mb_post', 3, 700, shade=.40)(lambda m: mpost(m, 4.0)); thing('mb_pier', 3, 900, shade=.44)(lambda m: mpost(m, 6.3, 1.0))
@thing('mb_pillar', 3, 700, shade=.42)
def _(m): mpost(m, 4.6, .98); m.lathe([(2.4, .98), (2.62, .98)], 6, PK, cap=(False, False), kind=NEON, var=0)
def mlow(m, L):
    k = m.lod; m.prism([(-.62, -.3), (.62, -.3), (.52, .55), (.30, 1.16), (-.30, 1.16), (-.52, .55)], -L / 2, L / 2, W2, 'x'); n = max(1, round(L / 1.5))
    for s in (-1, 1):
        strip(m, (0, .84, s * .425), (0, .36, s), L - .16, .13, AM, off=.03)
        if k == 0: [m.panel((-L / 2 + (i + .5) * L / n, .22, s * .565), (0, .10, s), L / n - .28, .42, DK if i % 2 else W3, .02) for i in range(n)]
thing('mb_low6', 3, 600, shade=.34)(lambda m: mlow(m, 6)); thing('mb_low3', 3, 600, shade=.34)(lambda m: mlow(m, 3))
@thing('mb_glass', 3, 700, shade=.28)
def _(m): # gives way: a pane between two posts
    for x in (-2.86, 2.86): m.block((x, 1.25, 0), (.28, 2.9, .52), W3, .05 if m.lod == 0 else 0)
    m.block((0, .02, 0), (6, .52, .56), DK, 0, top=W4); m.block((0, 2.62, 0), (6, .20, .40), W2, 0, bottom=True); n = 4 if m.lod < 2 else 1; w = 5.44 / n
    for i in range(n): m.block((-2.72 + w * (i + .5), 1.40, 0), (w - .06, 2.24, .16), ('#9fe9f5', '#b8f1fa', '#8fdff0', '#adedf8')[i % 4], 0, kind=GLASS)
    for s in (-1, 1): strip(m, (0, .36, s * .28), (0, 0, s), 5.5, .10, PK); strip(m, (0, 2.62, s * .20), (0, 0, s), 5.7, .10, PK)
def facets(m, c, r, col, win, n=12, rows=3, squash=.78, y0=0.):
    """a dome of plates, some of them windows"""
    c = A(*c); P = [[c + A(math.sin((j + .5 * (i % 2)) / n * 2 * PI) * r * math.cos(i / (rows + .35) * PI / 2), y0 + r * squash * math.sin(i / (rows + .35) * PI / 2), math.cos((j + .5 * (i % 2)) / n * 2 * PI) * r * math.cos(i / (rows + .35) * PI / 2)) for j in range(n)] for i in range(rows + 1)]; q = random.Random(5); mid = c + A(0, y0 + .5, 0)
    for i in range(rows):
        for j in range(n):
            a, b = P[i][j], P[i][(j + 1) % n]; e = i % 2; u, v = P[i + 1][(j + e) % n], P[i + 1][(j - 1 + e) % n]
            for t in ((a, b, u), (a, u, v)):
                g = q.random() < win and m.lod < 2; m.out(list(t), W3, mid)
                if m.lod < 2: M0 = sum(t) / 3; nn = nrm(M0 - mid); m.out([M0 + (p - M0) * (.80 if g else .90) + nn * .05 for p in t], ('#ffe9b0' if g else (WH, W2, WH)[q.randrange(3)]) if col is None else col, mid, kind=NEON if g else 0, var=0 if g else .02)
    m.out(P[rows], W2, mid); return P
@thing('mb_dome', 3, 1200, shade=.5)
def _(m): # where people live: a dome with an airlock
    k = m.lod; n = 12 if k < 2 else 8; m.lathe([(-.5, 4.75), (.70, 4.75), (.86, 4.5)], n, DK); m.lathe([(.86, 4.52), (1.04, 4.52)], n, CY, cap=(False, False), kind=NEON, var=0); facets(m, (0, 1.0, 0), 4.5, None, .20, n, 3 if k < 2 else 2, .86); m.lathe([(4.75, .75), (5.35, .75), (5.6, .35)], 6, W2)
    with m.at(0, 0, 4.2): m.block((0, 1.15, .4), (2.6, 2.9, 2.0), W2, .12 if k == 0 else 0, top=WH); m.panel((0, 1.15, 1.40), (0, 0, 1), 1.5, 2.0, DK, .03); strip(m, (0, 2.30, 1.40), (0, 0, 1), 1.5, .16, GN); m.panel((0, 1.15, 1.40), (0, 0, 1), .10, 1.9, W3, .05)
    if k == 0: m.cyl((1.0, 5.1, 0), (1.0, 7.2, 0), .05, .03, 4, W4); m.panel((1.0, 7.2, 0), (0, 0, 1), .22, .22, HOT, 0, kind=NEON); m.panel((1.0, 7.2, 0), (0, 0, -1), .22, .22, HOT, 0, kind=NEON)
@thing('mb_tube', 3, 900, shade=.46)
def _(m): # corridor between two houses
    k = m.lod; n = 10 if k == 0 else 8 if k == 1 else 6; y = 1.55
    for x0, x1, r, c in ((-4.5, 4.5, 1.62, WH),): m.tube([(x0, y, 0), (x1, y, 0)], r, n, c, (True, True), ph=PI / n)
    for x in (-4.3, -1.45, 1.45, 4.3): m.tube([(x - .20, y, 0), (x + .20, y, 0)], 1.82, n, W3, (True, True), ph=PI / n)
    for x in (-2.9, 0, 2.9):
        m.block((x, .10, 0), (1.0, .9, 2.2), DK, 0)
        for s in (-1, 1): strip(m, (x, 1.95, s * 1.56), (0, .25, s), 1.5, .42, '#ffe9b0', off=.05)
@thing('mb_tanks', 3, 900, shade=.46)
def _(m):
    k = m.lod; n = 10 if k == 0 else 8 if k == 1 else 6; m.block((0, .05, 0), (6.4, .7, 3.2), DK, 0, top=W4)
    for x, c in ((-1.55, WH), (1.55, W2)): m.lathe([(.3, 1.0), (.75, 1.38), (3.3, 1.38), (3.85, 1.02), (4.1, .35)], n, c, (x, 0, 0)); m.lathe([(2.5, 1.405), (2.95, 1.405)], n, '#ff9a5c' if x < 0 else '#6ab8ff', (x, 0, 0), cap=(False, False)); m.lathe([(1.0, 1.405), (1.12, 1.405)], n, CY, (x, 0, 0), cap=(False, False), kind=NEON, var=0)
    if k < 2: m.tube([(-1.55, 4.0, 0), (-1.55, 4.5, 0), (1.55, 4.5, 0), (1.55, 4.0, 0)], .12, 5, W4)
def mbox(m, y=0., yaw=0.):
    k = m.lod
    with m.at(0, y, 0, yaw):
        m.block((0, 1.18, 0), (6.0, 2.64, 2.6), '#ffffff', .10 if k == 0 else 0, kind=TINT, top='#eeeef4')
        for x in (-2.86, 2.86): m.block((x, 1.18, 0), (.34, 2.72, 2.74), W2, 0)
        if k < 2:
            for s in (-1, 1):
                m.panel((0, 1.2, s * 1.3), (0, 0, s), 4.6, 1.7, '#d9d9e2', .03, kind=TINT); strip(m, (0, .42, s * 1.3), (0, 0, s), 5.0, .10, AM)
                if k == 0: [m.panel((x, 1.2, s * 1.3), (0, 0, s), .16, 1.7, '#ffffff', .05, kind=TINT) for x in (-1.5, 0, 1.5)]
thing('mb_box', 3, 800, shade=.44)(lambda m: mbox(m))
@thing('mb_box2', 3, 900, shade=.48)
def _(m): mbox(m); mbox(m, 2.66, .06)
@thing('mb_crates', 3, 520, shade=.36)
def _(m):
    b = .06 if m.lod == 0 else 0
    for x, y, z, s, c, a in ((-.85, .5, .1, 1.15, WH, .1), (.62, .5, -.2, 1.25, '#ffb27a', -.2), (.10, .36, .95, .8, W3, .5)): 
        with m.at(x, 0, z, a): m.block((0, y - .1, 0), (s, y * 2, s), c, b, top=lit(c, .3)); [strip(m, (0, y, q * s / 2), (0, 0, q), s * .7, .09, CY) for q in (-1, 1)]
@thing('mb_solar', 3, 620, shade=.22)
def _(m):
    k = m.lod
    for x in (-1.6, 1.6): m.cyl((x, -.3, 0), (x, 1.3, 0), .11, .09, 5, W4)
    R = rx(.62); m.block((0, 1.55, 0), (5.0, .12, 2.2), W3, 0, rot=R, bottom=True); n = (5, 2) if k == 0 else (3, 1) if k == 1 else (1, 1)
    for i in range(n[0]):
        for j in range(n[1]): u, v = (i + .5) / n[0] - .5, (j + .5) / n[1] - .5; p = A(0, 1.55, 0) + R @ A(u * 4.8, .075, v * 2.05); m.quad(p, R @ A(1, 0, 0), R @ A(0, 0, -1), 4.8 / n[0] - .10, 2.05 / n[1] - .10, ('#3f63c8', '#4b74dc', '#3a58b4')[(i + j) % 3], kind=GLASS)
def rock(m, r, seed, sub=1, flat=.35): m.blob((0, r[1] * .30, 0), r, ROCKS[0], ROCKS[3], sub if m.lod == 0 else min(sub, 1), .20, flat=flat, soft=.16, seed=seed)
@thing('mb_rock_a', 3, 800, shade=.46)
def _(m): rock(m, (2.7, 2.9, 2.3), 3); m.lod == 0 and rubble(m, 0, 0, 3.0, 12, ROCKS, 5, .5)
@thing('mb_rock_b', 3, 700, shade=.42)
def _(m): rock(m, (2.2, 1.9, 1.8), 8); m.lod == 0 and rubble(m, .3, .2, 2.5, 9, ROCKS, 7, .45)
@thing('mb_rock_c', 3, 560, shade=.36)
def _(m): rock(m, (2.4, 1.05, 1.8), 12, flat=.5); m.lod == 0 and rubble(m, 0, 0, 2.6, 10, ROCKS, 11, .42)
@thing('mb_tower', 3, 1400, shade=.5)
def _(m): # one finds the way by them
    k = m.lod; b = .10 if k == 0 else 0; m.block((0, .3, 0), (4.5, 1.4, 4.5), DK, b, top=W4); m.block((0, 4.4, 0), (3.6, 7.4, 3.6), WH, b, taper=(.80, .80)); m.block((0, 8.6, 0), (4.6, 1.5, 4.6), W2, b * 1.6, bottom=k < 2, top=WH, taper=(.9, .9))
    for r in range(4 if k < 2 else 0):
        with m.at(yaw=r * PI / 2): strip(m, (0, 8.65, 2.22), (0, .16, 1), 3.4, .60, '#ffe9b0'); strip(m, (0, 2.0, 1.72), (0, .1, 1), 2.4, .13); strip(m, (0, 5.0, 1.60), (0, .1, 1), 2.2, .13); m.panel((0, 3.5, 1.66), (0, .1, 1), 2.0, 2.2, W2, .03)
    m.cyl((0, 9.3, 0), (0, 10.6, 0), .28, .20, 6, W4); m.lathe([(0, .25), (.35, 1.25), (.95, 2.0)], 9 if k < 2 else 6, WH, (0, 10.8, 0), axis=(.5, .8, .2), cap=(True, False)); bowl(m, [(.96, 1.98), (.38, 1.15), (.16, .1)], 9 if k < 2 else 6, W3, (0, 10.8, 0), (.5, .8, .2))
    if k == 0: d = nrm((.5, .8, .2)); m.cyl(A(0, 10.8, 0), A(0, 10.8, 0) + d * 1.9, .05, .05, 4, W4); m.lathe([(0, .16), (.2, .16)], 6, HOT, A(0, 10.8, 0) + d * 1.85, axis=d, kind=NEON)
@thing('mb_gate', 3, 900, shade=.42)
def _(m):
    k = m.lod; b = .10 if k == 0 else 0
    for s in (-1, 1):
        with m.at(s * 5.0, 0, 0): m.block((0, .2, 0), (2.7, 1.3, 2.3), DK, b, top=W4); m.block((0, 2.9, 0), (2.2, 4.4, 1.8), WH, b); [strip(m, (-s * .62, 2.7, q * .9), (0, 0, q), .16, 3.6, GN) for q in (-1, 1)]
    m.block((0, 5.9, 0), (12.5, 1.5, 2.0), W2, b * 1.5, bottom=True, top=WH)
    for q in (-1, 1): strip(m, (0, 5.55, q * 1.0), (0, 0, q), 8.4, .18, GN); m.panel((0, 6.1, q * 1.0), (0, 0, q), 5.0, .62, DK, .03); [strip(m, (x, 6.1, q * 1.0), (0, 0, q), .42, .30, AM, off=.06) for x in ((-1.8, -.9, 0, .9, 1.8) if k < 2 else (0,))]
@thing('mb_core', 3, 1600, shade=.45)
def _(m): # the heart of the base: a column of light held by rings
    k = m.lod; n = 8; m.lathe([(-.4, 2.55), (.9, 2.55), (1.25, 2.1)], n, DK); m.lathe([(.55, 2.57), (.78, 2.57)], n, CY, cap=(False, False), kind=NEON, var=0); m.lathe([(1.2, 1.5), (1.9, 1.15), (2.3, 1.15)], n, WH); m.lathe([(2.3, .62), (7.4, .62)], n, '#b9f6ff', cap=(False, False), kind=NEON, var=0); m.lathe([(7.4, 1.15), (7.9, 1.15), (8.5, .6)], n, WH, cap=(True, True))
    for y, r, c in ((3.4, 1.65, PK), (4.85, 1.95, VI), (6.3, 1.65, PK)):
        ring(m, y, r, .24, .34, 10 if k < 2 else 6, W2, c)
    for a in range(4 if k < 2 else 0):
        t = a * PI / 2 + PI / 4; x, z = math.sin(t) * 1.72, math.cos(t) * 1.72; m.cyl((x, 1.2, z), (x, 7.6, z), .11, .11, 4, W4)
@thing('mb_rover', 3, 640, shade=.40)
def _(m):
    k = m.lod; m.block((0, 1.05, 0), (1.7, .5, 4.2), W2, .08 if k == 0 else 0, bottom=True); m.block((0, 1.85, .9), (1.6, 1.2, 1.6), WH, .14 if k == 0 else 0, top=W2); m.panel((0, 1.95, 1.70), (0, 0, 1), 1.3, .72, '#7fd4ec', .03, kind=GLASS); m.block((0, 1.55, -1.2), (1.5, .6, 1.4), '#ffb27a', .06 if k == 0 else 0)
    for s in (-1, 1):
        m.panel((s * .8, 1.95, .95), (s, 0, 0), .9, .6, '#7fd4ec', .03, kind=GLASS); strip(m, (s * .55, 1.12, 2.1), (0, 0, 1), .30, .18, HOT)
        for z in (-1.45, 0, 1.45): m.lathe([(-.22, .3), (-.2, .58), (.2, .58), (.22, .3)], 9 if k == 0 else 6, DK2, (s * 1.12, .58, z), axis=(1, 0, 0), cap=(True, True))
    if k == 0: m.cyl((.5, 2.4, .5), (.5, 3.6, .5), .04, .03, 4, W4); m.cyl((-.4, 1.8, -1.2), (-.4, 2.5, -1.2), .05, .05, 4, W4); m.lathe([(0, .10), (.24, .62)], 7, WH, (-.4, 2.45, -1.2), axis=(.3, .8, .5), cap=(True, False)); bowl(m, [(.24, .61), (.05, .05)], 7, W3, (-.4, 2.45, -1.2), (.3, .8, .5))
@thing('mb_rocket', 3, 3000, shade=.3)
def _(m): # the ship home, on its stand outside the walls
    k = m.lod; n = 10 if k == 0 else 8 if k == 1 else 6; m.lathe([(-1, 7), (1.0, 7), (1.6, 5.6)], n, W4); m.lathe([(1.0, 7.03), (1.35, 6.6)], n, AM, cap=(False, False), kind=NEON, var=0)
    m.lathe([(3.4, 1.7), (4.4, 2.5), (6, 2.9), (19, 2.9), (23.5, 2.2), (27, 1.1), (29, .15)], n, WH); m.lathe([(8.2, 2.93), (9.6, 2.93)], n, '#ff8a6a', cap=(False, False)); m.lathe([(18, 2.93), (19, 2.92)], n, '#6ab8ff', cap=(False, False)); m.lathe([(2.0, 1.9), (3.5, 1.2)], n, DK, cap=(True, False))
    for a in range(4):
        with m.at(yaw=a * PI / 2 + PI / 4): m.prism([(2.6, 9.0), (5.6, 2.6), (5.6, 1.4), (4.6, 1.4), (2.6, 4.2)], -.16, .16, '#ff8a6a', 'x'); k < 2 and [m.panel((0, y, 2.9), (0, 0, 1), .9, .9, '#ffe9b0', .06, kind=NEON) for y in ((13.0, 15.4) if a % 2 else (14.2,))]
    if k < 2:
        for y in range(2, 26, 4): m.block((7.6, y + 1.2, 0), (1.6, .3, 1.6), W4, 0, bottom=True)
        for x, z in ((-.7, -.7), (.7, -.7), (.7, .7), (-.7, .7)): m.cyl((7.6 + x, 0, z), (7.6 + x, 26.5, z), .13, .13, 4, '#ff9a5c')
        m.block((5.2, 21, 0), (3.4, .5, .9), W3, 0, bottom=True); strip(m, (8.42, 25.5, 0), (1, 0, 0), .7, .7, '#ff5a5a')
@thing('mb_lamp', 2, 1000, shade=.1)
def _(m): m.cyl((0, -.3, 0), (0, 6.6, 0), .14, .10, 5, W4); m.block((0, 6.7, .35), (1.9, .30, 1.1), W2, 0, bottom=True, rot=rx(.30)); m.quad(A(0, 6.50, .40), A(1, 0, 0), rx(.30) @ A(0, 0, 1), 1.6, .8, HOT, kind=NEON); strip(m, (0, 6.70, .92), (0, 0, 1), 1.6, .12, HOT)
@thing('mb_beacon', 2, 1200, shade=.2)
def _(m): m.lathe([(-.3, .8), (.4, .8), (.6, .35)], 6, DK); m.cyl((0, .5, 0), (0, 5.4, 0), .13, .10, 5, W3); m.blob((0, 5.9, 0), .62, '#ffffff', '#ffffff', 0 if m.lod else 1, 0., soft=0, kind=NEONT); m.lathe([(1.2, .17), (2.4, .17)], 5, '#ffffff', cap=(False, False), kind=NEONT); m.lathe([(3.0, .16), (4.2, .16)], 5, '#ffffff', cap=(False, False), kind=NEONT)
@thing('mb_jump', 3, 900, shade=.25)
def _(m): # launch pad: throws a tank the way its arrows point (+z)
    m.lathe([(-.4, 3.1), (.14, 3.0), (.20, 2.75)], 8, W2); m.lathe([(.205, 2.62), (.21, 2.2)], 8, AM, cap=(False, False), kind=NEON, var=0); m.lathe([(.19, 2.15), (.20, .01)], 8, DK, cap=(False, True))
    for z in ((-1.35, -.35, .65) if m.lod < 2 else (-.35,)): y = .235; [m.face([(0, y, z + 1.0), (s * 1.25, y, z), (s * 1.25, y, z - .42), (0, y, z + .58)][::s], AM, kind=NEON, var=0) for s in (1, -1)]
@thing('mb_dish', 3, 2400, shade=.34)
def _(m): # listens to the earth
    k = m.lod; n = 14 if k == 0 else 10 if k == 1 else 7; m.block((0, .4, 0), (5, 1.6, 5), DK, 0, top=W4); m.cyl((0, 1, 0), (0, 8.5, 0), 1.3, .8, 8, WH); d = nrm((-.55, .75, .35)); c = A(0, 9.6, 0); m.lathe([(-.6, .8), (.2, 1.4), (1.4, 4.6), (2.9, 6.9)], n, WH, c, axis=d, cap=(True, False)); bowl(m, [(2.92, 6.88), (1.5, 4.5), (.55, 1.9), (.3, .05)], n, W2, c, d); bowl(m, [(2.60, 6.35), (2.40, 6.02)], n, CY, c + d * .05, d); m.lathe([(2.9, 6.95), (3.15, 6.95)], n, CY, c, axis=d, cap=(False, False), kind=NEON, var=0)
    f = frame(d); [m.cyl(c + d * 1.6 + (f[:, 0] * math.cos(a) + f[:, 1] * math.sin(a)) * 4.6, c + d * 6.4, .10, .08, 4, W4) for a in ((0, 2.09, 4.19) if k < 2 else ())]; m.lathe([(0, .5), (.7, .5)], 6, W2, c + d * 6.2, axis=d, cap=(True, True))
@thing('mb_plants', 3, 560, shade=.36)
def _(m): # a trough from the greenhouse
    k = m.lod; b = .06 if k == 0 else 0; m.block((0, .32, 0), (6, 1.0, 1.6), W2, b, top='#6b4a3a'); [strip(m, (0, .30, s * .80), (0, 0, s), 5.6, .10, GN) for s in (-1, 1)]; q = random.Random(4); n = 6 if k == 0 else 4 if k == 1 else 2
    for i in range(n): x = -2.6 + 5.2 * (i + .5) / n; r = .62 if k < 2 else 1.0; m.blob((x, 1.02 + q.random() * .12, q.uniform(-.18, .18)), (r, .42 + q.random() * .14, .60), ('#8fdc6a', '#6cc868', '#a6e57a')[i % 3], '#3f8f5a', 0 if k else 1, .14, flat=.3, soft=.3, seed=i + 2); k == 0 and i % 2 == 0 and m.blob((x + .2, 1.42, .3), .15, ('#ff8a6a', '#ffd257', '#ff76b8')[i // 2 % 3], None, -1, .05)
# ---- the stadium
FANS = ('#ff8a6a', '#ffd257', '#6ab8ff', '#8fe08a', '#f4f5fb', '#ff9ad2', '#b9a2ff', '#5fd6c8')
def arwall(m, L, H=4.4):
    k = m.lod; n = max(1, round(L / 3)); w = L / n; b = .08 if k == 0 else 0; m.block((0, .9, 0), (L, 3.0, 1.3), DK, 0, top=W4); m.block((0, 3.1, 0), (L, 1.5, 1.1), W2, 0); m.block((0, H - .28, 0), (L, .56, 1.5), WH, b, bottom=k < 2)
    for s in (-1, 1): strip(m, (0, H - .68, s * .55), (0, 0, s), L, .24, '#ffffff', NEONT)
    for i in range(n if k < 2 else 0): m.panel((-L / 2 + w * (i + .5), 1.45, .65), (0, 0, 1), w - .30, 1.5, ('#5a62a8', '#6a72bc', '#535a9c')[i % 3], .03); m.panel((-L / 2 + w * (i + .5), 1.45, -.65), (0, 0, -1), w - .30, 1.5, '#5a62a8', .03); k == 0 and strip(m, (-L / 2 + w * (i + .5), .52, .65), (0, 0, 1), w - .8, .10, '#ffffff', NEONT)
thing('ar_wall12', 3, 900, shade=.44)(lambda m: arwall(m, 12)); thing('ar_wall6', 3, 900, shade=.44)(lambda m: arwall(m, 6)); thing('ar_wall3', 3, 900, shade=.44)(lambda m: arwall(m, 3))
@thing('ar_goal', 3, 1600, shade=.3)
def _(m): # the mouth looks along +z; 22 m wide, 9 m high, 8 m deep
    k = m.lod; kw = dict(kind=NEONT, var=0); X_, H_, D_ = 11.0, 9.0, 8.0
    for s in (-1, 1): m.block((s * (X_ + .55), 4.4, 0), (1.1, 9.8, 1.3), WH, .10 if k == 0 else 0); strip(m, (s * (X_ + .02), 4.5, 0), (-s, 0, 0), .34, 8.8, '#ffffff', NEONT); strip(m, (s * (X_ + .55), 4.5, .65), (0, 0, 1), .30, 8.8, '#ffffff', NEONT)
    m.block((0, H_ + .55, 0), (2 * X_ + 2.2, 1.1, 1.3), WH, .10 if k == 0 else 0, bottom=True); strip(m, (0, H_ + .5, .65), (0, 0, 1), 2 * X_, .34, '#ffffff', NEONT); m.block((0, .02, 0), (2 * X_, .08, .7), '#ffffff', 0, kind=NEONT)
    r = .055 if k == 0 else .08
    for x in np.linspace(-X_, X_, 9 if k < 2 else 5): m.cyl((x, 0, -D_), (x, H_ * .82, -D_), r, r, 3, '#ffffff', cap=(False, False), **kw); m.cyl((x, H_ * .82, -D_), (x, H_, -.4), r, r, 3, '#ffffff', cap=(False, False), **kw)
    for y in np.linspace(.3, H_ * .82, 4 if k < 2 else 2): m.cyl((-X_, y, -D_), (X_, y, -D_), r, r, 3, '#ffffff', cap=(False, False), **kw); [m.cyl((s * X_, y, -D_), (s * X_, y * 1.12, -.4), r, r, 3, '#ffffff', cap=(False, False), **kw) for s in (-1, 1)]
    for z in ((-2.6, -5.2) if k < 2 else ()): m.cyl((-X_, H_ * (.82 + .18 * (z + D_) / 7.6), z), (X_, H_ * (.82 + .18 * (z + D_) / 7.6), z), r, r, 3, '#ffffff', cap=(False, False), **kw); [m.cyl((s * X_, 0, z), (s * X_, H_ * (.82 + .18 * (z + D_) / 7.6), z), r, r, 3, '#ffffff', cap=(False, False), **kw) for s in (-1, 1)]
@thing('ar_stand', 3, 1600, shade=.3)
def _(m): # twelve metres of seats; the pitch is on the +z side
    k = m.lod; q = random.Random(9); R = 6; FAN = 8
    for i in range(R): y = 3.2 + i * 1.25; z = -1.0 - i * 1.7; m.block((0, y / 2 - .6, z), (12, y + 1.2, 1.72), (W3, W4)[i % 2], 0, top=W2)
    m.block((0, 7.5, -11.6), (12, 15.6, .8), W2, 0, top=WH); strip(m, (0, 14.6, -11.2), (0, 0, 1), 12, .34, '#ffffff', NEONT); m.block((0, 14.9, -8.4), (12, .4, 6.6), WH, 0, bottom=True, rot=rx(-.10)); 
    if k == 2:
        for i in range(R): m.block((0, 3.75 + i * 1.25, -1.1 - i * 1.7), (11.4, 1.0, .7), FANS[i], 0)
        return
    for i in range(R):
        n = 11 if k == 0 else 7
        for j in range(n):
            if q.random() < .10: continue
            x = -5.6 + 11.2 * (j + .5 + q.uniform(-.2, .2)) / n; y = 3.2 + i * 1.25; z = -1.1 - i * 1.7; c = FANS[q.randrange(8)]; w = .62 if k == 0 else 1.0; ph = q.random(); m.block((x, y + .42, z), (w, .92, .5), c, 0, kind=FAN, w=ph)
            if k == 0: m.block((x, y + 1.10, z), (.36, .40, .36), ('#f0c39a', '#c98d66', '#8d5f42')[q.randrange(3)], 0, kind=FAN, w=ph)
@thing('ar_light', 3, 2600, shade=.2)
def _(m): # four of them light the pitch (looks along +z)
    k = m.lod; m.block((0, .5, 0), (3.4, 2, 3.4), DK, 0, top=W4)
    for s in (-1, 1): m.cyl((s * 1.1, 1, 0), (s * .8, 23, 0), .28, .20, 5, W2)
    for i in range(6 if k < 2 else 0): m.cyl((-1.05 + i * .03, 2 + i * 3.4, 0), (1.02 - i * .03, 5 + i * 3.4, 0), .10, .10, 4, W4)
    R = rx(.42); m.block((0, 25.2, .4), (8.4, 5.0, .7), DK2, 0, rot=R, bottom=True)
    for i in range(5 if k < 2 else 1):
        for j in range(3 if k < 2 else 1): n, h = (5, 3) if k < 2 else (1, 1); p = A(0, 25.2, .4) + R @ A(((i + .5) / n - .5) * 7.8, ((j + .5) / h - .5) * 4.5, .37); m.quad(p, R @ A(1, 0, 0), R @ A(0, 1, 0), 7.8 / n - .34, 4.5 / h - .34, HOT, kind=NEON, var=0)
@thing('ar_ring', 3, 2600, shade=0)
def _(m): # a ring of light over the middle of the pitch
    n = 24 if m.lod == 0 else 16 if m.lod == 1 else 10
    for y, r, c in ((0, 15, '#5be8ff'), (1.7, 16.4, '#ff76d8')): ring(m, y, r, .55, .62, n, WH, c)
