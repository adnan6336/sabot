"""finished grounds of the small battlefields, from the plans: python3 grounds.py [daro gadani quarry]  -> public/assets/maps/<id>.{json,hgt,low}"""
import sys, math, json, numpy as np
from terrain import *; import plans, maps
from styles import put, tolmap, slope, lines, farcol, D0
PI = math.pi; FX = (np.arange(N) * 6.45 - 3300.).astype(f32); XF, ZF = np.meshgrid(FX, FX)
class Arena(Ground):
    """shape(x, z, noise, d) gives the land around; the plan gives everything inside"""
    def __init__(s, plan, shape):
        s.id = plan.id; s.plan = plan; plans.scatter_ffa(plan); s.raw = plan.raw(); s.half = plan.half; s.edge = np.maximum(np.abs(X), np.abs(Z)); s.phi = {}; s.points = []; s.lines = []
        near = shape(X, Z, lambda f, o, sd: maps.fbm(f, o, seed=sd), s.edge - s.half); k = ss(1.5, 14, s.edge - s.half); s.h = (plan.h * (1 - k) + near * k).astype(f32); s.hf = shape(XF, ZF, lambda f, o, sd: maps.fbm(f, o, seed=sd, x0=-3300., cell=6.45), np.maximum(np.abs(XF), np.abs(ZF)) - s.half).astype(f32)
        for l in plan.edges: s.add(l)
    def add(s, l, step=6.5):
        """a line through these points, in pieces that are not too long"""
        l = np.array(l, float); o = [l[0]]
        for p, q in zip(l[:-1], l[1:]): k = max(1, int(math.ceil(np.hypot(*(q - p)) / step))); o += [p + (q - p) * j / k for j in range(1, k + 1)]
        s.lines.append(np.array(o))
    def grid(s, x0, z0, x1, z1, st):
        for x in np.arange(x0, x1 + .01, st): s.add([(x, z0), (x, z1)], st)
        for z in np.arange(z0, z1 + .01, st): s.add([(x0, z), (x1, z)], st)
    def net(s):
        """lines along x or z are cut wherever they meet; the others go through as they are"""
        run = {0: {}, 1: {}}; other = []  # 0: along x at a given z, 1: along z at a given x
        for l in s.lines:
            for p, q in zip(l[:-1], l[1:]):
                if abs(p[1] - q[1]) < 1e-6: run[0].setdefault(round(float(p[1]), 3), []).append(sorted((round(float(p[0]), 3), round(float(q[0]), 3))))
                elif abs(p[0] - q[0]) < 1e-6: run[1].setdefault(round(float(p[0]), 3), []).append(sorted((round(float(p[1]), 3), round(float(q[1]), 3))))
                else: other.append((p, q))
        def merge(L):
            o = []
            for a, b in sorted(L):
                if o and a <= o[-1][1]: o[-1][1] = max(o[-1][1], b)
                else: o.append([a, b])
            return o
        U = {k: {c: merge(L) for c, L in run[k].items()} for k in run}; ends = {k: {c: sorted({e for i in L for e in i}) for c, L in run[k].items()} for k in run}; ix = {}; V = []; seg = set()
        def pt(x, z):
            k = (round(x, 3), round(z, 3))
            if k not in ix: ix[k] = len(V); V.append(k)
            return ix[k]
        for k in (0, 1):
            for c, L in U[k].items():
                for a, b in L:
                    cut = {a, b, *(e for e in ends[k][c] if a <= e <= b)}
                    for x, M_ in U[1 - k].items():
                        if a <= x <= b and any(p <= c <= q for p, q in M_): cut.add(x)
                    cut = sorted(cut); o = [cut[0]]
                    for e in cut[1:]:
                        if e - o[-1] > .02: o.append(e)
                    for u, v in zip(o[:-1], o[1:]): i, j = (pt(u, c), pt(v, c)) if k == 0 else (pt(c, u), pt(c, v)); seg.add((min(i, j), max(i, j)))
        for p, q in other: i, j = pt(*p), pt(*q); seg.add((min(i, j), max(i, j)))
        return np.array(V, float), np.array(sorted(seg), int)
    def H(s, x, z):
        x = np.asarray(x, float); z = np.asarray(z, float); d = np.maximum(np.abs(x), np.abs(z)); n = bilin(s.h, np.clip(x, -511.9, 511.9), np.clip(z, -511.9, 511.9)); u = np.clip((x + 3300) / 6.45, 0, N - 1.01); v = np.clip((z + 3300) / 6.45, 0, N - 1.01); i, j = u.astype(int), v.astype(int); a, b = u - i, v - j; F = s.hf; f = (F[j, i] * (1 - a) + F[j, i + 1] * a) * (1 - b) + (F[j + 1, i] * (1 - a) + F[j + 1, i + 1] * a) * b; return np.where(d <= 511.9, n, f)
    def where(s, m, kind):
        """is this place on a floor of that kind?"""
        r = np.zeros(len(m), bool)
        for a, b, c, d, k in s.plan.floors:
            if k == kind: r |= (m[:, 0] > a) & (m[:, 0] < c) & (m[:, 2] > b) & (m[:, 2] < d)
        return r
def cell(m, st, seed=0):
    """a number 0..1 for every square of a grid"""
    u, v = np.floor(m[:, 0] / st).astype(np.int64), np.floor(m[:, 2] / st).astype(np.int64); return ((u * 73856093 + 11 * seed) ^ (v * 19349663 + 7 * seed)) % 997 / 997.

def daro():
    P = plans.daro()
    def shape(x, z, nf, d):
        hill = np.exp(-((x + 212) ** 2 + (z + 52) ** 2) / (2 * 34. ** 2)); h = 1.0 + 3.2 * nf(1 / 70., 4, 81) + ss(20, 420, d) * (9 + 20 * nf(1 / 260., 4, 82)) + ss(500, 2600, d) * (60 + 190 * np.maximum(0, nf(1 / 900., 5, 83) + .12)); return np.maximum(h, .2) * (1 - hill) + 11.5 * hill
    s = Arena(P, shape); H = s.half
    s.grid(-H, -H, H, H, 6)
    for a, b, c, d, k in P.floors: s.add([(a, b), (c, b), (c, d), (a, d), (a, b)])
    # covered drains run down the middle of the streets
    s.drains = []
    for x in (-48, 48): s.drains += [(x - .9, -84, x + .9, 84)]
    for z in (-45, 45): s.drains += [(-108, z - .9, 108, z + .9)]
    for z in (-84, 84): s.drains += [(-108, z - .9, 108, z + .9)]
    for a, b, c, d in s.drains: s.add([(a, b), (c, b), (c, d), (a, d), (a, b)], 6)
    s.build(tolmap(s, .12, 1.6), step_in=14, step_out=13)
    def colour(s, m, n, V):
        a, b = nz(m, 1 / 60., 21), nz(m, 1 / 16., 22); d = np.abs(m[:, [0, 2]]).max(1); sl = slope(n); inn = d < H; e = cell(m, 6, 1); e2 = cell(m, 6, 2); k = np.zeros(len(m), int)
        c = ramp(np.clip(.5 + a * .7 + b * .4, 0, 1), [(0, '#e2a772'), (.4, '#ecba86'), (.75, '#f5cf9f'), (1, '#fbdfb6')])
        f = farcol(m, n, '#f0c795', '#e3b089', ('#c98a6c', '#dda184'), None, 10, 200, (.36, .55)); g = ss(300, 560, d); c = c * (1 - g[:, None]) + f * g[:, None]
        st = ramp(np.clip(.5 + (e - .5) * .8 + a * .3, 0, 1), [(0, '#d9a676'), (.5, '#e4b788'), (1, '#efc99c')]); c[inn] = st[inn]; k[inn] = 1
        w = s.where(m, 'earth'); c[w] = ramp(np.clip(.5 + a * .5 + b * .5, 0, 1), [(0, '#d79f6c'), (1, '#ecbd8b')])[w]; k[w] = 0
        w = s.where(m, 'room'); c[w] = ramp(np.clip(e, 0, 1), [(0, '#c98d66'), (.5, '#d49b72'), (1, '#dfab82')])[w]
        ck = (np.floor(m[:, 0] / 6) + np.floor(m[:, 2] / 6)).astype(int) % 2 == 0
        w = s.where(m, 'court'); c[w & ck] = hexc('#f2d6a8'); c[w & ~ck] = hexc('#e7c592'); w = s.where(m, 'yard'); c[w] = ramp(e2, [(0, '#e6c08e'), (1, '#f1d3a6')])[w]
        w = s.where(m, 'tiles'); c[w & ck] = hexc('#f8e6c4'); c[w & ~ck] = hexc('#ecd0a4'); w = s.where(m, 'stage'); c[w & ck] = hexc('#fbe9c6'); c[w & ~ck] = hexc('#f0d7ab')
        w = s.where(m, 'dig'); y = np.floor((m[:, 1] + 1.8) / .45).astype(int); c[w] = ramp(np.clip(.5 + b * .7, 0, 1), [(0, '#cf9460'), (1, '#e6b27f')])[w]; k[w] = 0; w &= m[:, 1] < -1.2; c[w] = ramp(e, [(0, '#b97f56'), (1, '#c98f64')])[w]
        for r in s.drains: q = (m[:, 0] > r[0]) & (m[:, 0] < r[2]) & (m[:, 2] > r[1]) & (m[:, 2] < r[3]) & (np.abs(m[:, 1]) < .3) & ~s.where(m, 'tiles') & ~s.where(m, 'room'); c[q] = np.where((np.floor((m[:, 0] + m[:, 2]) / 6).astype(int) % 2 == 0)[:, None], hexc('#b98262')[None], hexc('#c8916f')[None])[q]
        wall = inn & (n[:, 1] < .75); y = np.floor(m[:, 1] / .55).astype(int) % 2; c[wall] = np.where((y == 0)[:, None], hexc('#c57c56')[None], hexc('#d58d63')[None])[wall]; k[wall] = 4
        w = s.where(m, 'bath') & (m[:, 1] < -1.); c[w] = np.where(ck[:, None], hexc('#7fc4b4')[None], hexc('#69b1a8')[None])[w]; k[w] = 3
        return np.clip(c * (1 + grain(len(c), .018)), 0, 1), k
    s.finish(colour); return s
def gadani():
    P = plans.gadani()
    def shape(x, z, nf, d):
        h = P.land(x).astype(f32) + .5 * nf(1 / 40., 3, 91) * ss(4, 30, d) * (x < 95) - ss(512, 900, x) * 6; hill = ss(150, 520, -x + 40 * nf(1 / 120., 3, 92)); return h + hill * (14 + 46 * np.abs(nf(1 / 210., 5, 93)) * 2) + ss(520, 1900, -x) * (60 + 240 * np.maximum(0, nf(1 / 800., 5, 94) + .2))
    s = Arena(P, shape); H = s.half; e = blur(s.h, 1.) + .10 * maps.fbm(1 / 18., 3, seed=95); s.phi['wet'] = (.42 - e).astype(f32) - 9. * (X < 30); s.phi['sea'] = (-.02 - e).astype(f32) - 9. * (X < 30); s.phi['yard'] = blur((-34 - X + 9 * maps.fbm(1 / 30., 3, seed=96)).astype(f32), 1.5)
    s.lines += contour(s.phi['wet'], .5, 7) + contour(s.phi['sea'], .5, 7) + contour(np.where(s.edge < H + 40, s.phi['yard'], -9).astype(f32), .6, 8); s.spots = []
    q = np.random.default_rng(3)
    for i in range(30): # oil and scrap stains
        x, z, r = q.uniform(-105, 60), q.uniform(-84, 84), q.uniform(2.2, 5); a = np.linspace(0, 2 * PI, 9)[:-1] + q.uniform(0, 1); rr = r * q.uniform(.7, 1.2, 8); s.spots.append((x, z, r)); o = np.stack([x + np.cos(a) * rr, z + np.sin(a) * rr], 1); s.lines.append(np.concatenate([o, o[:1]]))
    for z in (-9, 9): s.add([(-60, z), (118, z)], 8)
    s.build(tolmap(s, .13, 1.6), step_in=8, step_out=12)
    def colour(s, m, n, V):
        a, b = nz(m, 1 / 60., 21), nz(m, 1 / 16., 22); d = np.abs(m[:, [0, 2]]).max(1); sl = slope(n); inn = d < H + 6; k = np.zeros(len(m), int)
        c = ramp(np.clip(.5 + a * .7 + b * .5, 0, 1), [(0, '#ecd19d'), (.4, '#f4dfb2'), (.75, '#fbecc8'), (1, '#fff5da')])
        f = farcol(m, n, '#e3c79a', '#cda67e', ('#b98a6c', '#cfa585'), None, 14, 230, (.34, .52)); g = ss(150, 330, -m[:, 0]); c = c * (1 - g[:, None]) + f * g[:, None]
        y = cls(s, 'yard', m); w = (y > 0) & (d < H + 40); c[w] = ramp(np.clip(.5 + a * .6 + b * .7, 0, 1), [(0, '#cda37a'), (.5, '#dab389'), (1, '#e6c49b')])[w]
        # two lanes where the slices were dragged up the beach
        w = (np.abs(m[:, 2]) < 9) & (m[:, 0] > -60) & (m[:, 1] > .1) & inn; c[w] = c[w] * .90 + hexc('#b98c66') * .10
        for x, z, r in s.spots: w = np.hypot(m[:, 0] - x, m[:, 2] - z) < r * .93; c[w] = c[w] * .62 + hexc('#8a6a5c') * .38
        q = cls(s, 'wet', m); w = (q > 0) | ((d > 505) & (m[:, 1] < .3) & (m[:, 0] > 40)); c[w] = ramp(np.clip(.5 + b, 0, 1), [(0, '#d3b384'), (1, '#dfc394')])[w]
        q = m[:, 1] < -.05; q &= m[:, 0] > 30; t = np.clip(-m[:, 1] / 5, 0, 1); c[q] = (mixc(hexc('#e2cf9c')[None], hexc('#5fb3ae')[None], t))[q]; k[q] = 3
        return np.clip(c * (1 + grain(len(c), .022)), 0, 1), k
    s.finish(colour); return s
def quarry():
    P = plans.quarry(); STEP = 3.6
    def shape(x, z, nf, d):
        hill = STEP * 9 + 4 * nf(1 / 60., 4, 71) + ss(60, 420, d) * (24 * nf(1 / 230., 4, 72) - 6) + ss(480, 2400, d) * (70 + 320 * np.maximum(0, nf(1 / 850., 5, 73) + .16)) - ss(70, 300, d) * 10
        return hill
    s = Arena(P, shape); H = s.half; i = np.clip(((np.arange(N) + 0) // 6), 0, 170); L = P.lev[np.ix_(i, i)]; e = s.edge - H; w = ss(50, 62, e); s.h = np.where(e > .5, L * STEP * (1 - w) + s.h * w, P.h).astype(f32)
    # upright faces: a line above and one below
    G = P.lev
    for j in range(0, 171):
        for k in range(0, 171):
            x, z = k * 6 - 512, j * 6 - 512
            if max(abs(x + 3), abs(z + 3)) > H + 66 or max(abs(x + 3), abs(z + 3)) < H - 8: continue
            if k + 1 < 171 and G[j, k] != G[j, k + 1]: s.add([(x + 5, z), (x + 5, z + 5)]); s.add([(x + 6, z), (x + 6, z + 5)])
            if j + 1 < 171 and G[j, k] != G[j + 1, k]: s.add([(x, z + 5), (x + 5, z + 5)]); s.add([(x, z + 6), (x + 5, z + 6)])
    s.grid(-H, -H, H, H, 6); s.build(tolmap(s, .12, 1.8), step_in=14, step_out=13)
    def colour(s, m, n, V):
        a, b = nz(m, 1 / 60., 21), nz(m, 1 / 16., 22); d = np.abs(m[:, [0, 2]]).max(1); sl = slope(n); inn = d < H; c1 = cell(m, 6, 1); c3 = cell(m, 3, 4); k = np.full(len(m), 4)
        c = ramp(np.clip(.5 + a * .5 + (c1 - .5) * .9, 0, 1), [(0, '#c4a988'), (.35, '#d1b897'), (.7, '#dcc6a6'), (1, '#e6d4b8')])
        top = ramp(np.clip(.5 + (c1 - .5) * 1.1 + a * .3, 0, 1), [(0, '#dcdade'), (.5, '#ebe8e6'), (1, '#f9f6f1')]); up = np.clip(m[:, 1] / (STEP * 9) + (c1 - .5) * .22, 0, 1); face = ramp(up, [(0, '#f3f1ee'), (.3, '#e9e4de'), (.55, '#dfcfb8'), (.8, '#cfb594'), (1, '#c09f7a')]) * (.96 + .07 * cell(m, 6, 6))[:, None]; top = mixc(top, ramp(up, [(0, '#f4f2ee'), (.4, '#ece3d5'), (.75, '#dcc8a6'), (1, '#c9b487')]), np.full(len(m), .7)); y = np.floor(m[:, 1] / 1.8).astype(int) % 2; face = face * np.where(y == 0, .965, 1.)[:, None]
        w = ~inn & (d < H + 56); c[w] = top[w]; w2 = (n[:, 1] < .7) & (d < H + 58); c[w2] = face[w2]
        f = farcol(m, n, '#c3c58b', '#a9b98a', ('#b9a68f', '#d3c4ad'), (330, 460, 80, '#f3f5fa'), 20, 260, (.42, .62)); g = ss(H + 50, H + 62, d + b * 6); c = c * (1 - g[:, None]) + f * g[:, None]; k[g > .5] = 0
        # dust of the wheels in the lanes, darker stone where the ground is wet
        w = inn & (np.abs(m[:, 1]) < .2) & (b + a * .6 > .16); c[w] = ramp(c1, [(0, '#cfcac6'), (1, '#dfdbd6')])[w]
        ck = (np.floor(m[:, 0] / 6) + np.floor(m[:, 2] / 6)).astype(int) % 2 == 0; w = (np.abs(m[:, 0]) < 18.4) & (np.abs(m[:, 2]) < 18.4) & (m[:, 1] > 2); c[w & ck] = hexc('#fffaf2'); c[w & ~ck] = hexc('#e8e3e3'); w = inn & (m[:, 1] > 2.5); c[w & ck] = hexc('#e9dfd0'); c[w & ~ck] = hexc('#dccfbc')
        w = inn & (m[:, 1] < -.05); c[w] = ramp(np.clip(-m[:, 1] / 1.5, 0, 1), [(0, '#e8e2d8'), (.45, '#a8d8d2'), (1, '#7fcac8')])[w]; k[w & (m[:, 1] < -.6)] = 3
        return np.clip(c * (1 + grain(len(c), .014)), 0, 1), k
    s.finish(colour); return s
def craters(x, z, L):
    h = np.zeros(np.shape(x), f32)
    for a, b, r, deep in L: q = np.hypot(x - a, z - b) / r; h += np.where(q < 1, -deep + deep * 1.25 * ss(.25, 1, q), deep * .25 * (1 - ss(1, 1.5, q)))
    return h
def soil(m, a, b, e): return ramp(np.clip(.5 + a * .55 + b * .45 + (e - .5) * .25, 0, 1), [(0, '#a49fc6'), (.35, '#b4afd2'), (.7, '#c4bfde'), (1, '#d6d1ea')])
def moonshape(L, lift=0.):
    return lambda x, z, nf, d: lift + .7 * nf(1 / 46., 4, 61) + craters(x, z, L) * 1. + ss(26, 330, d) * (7 + 17 * nf(1 / 210., 4, 62)) + ss(460, 2300, d) * (50 + 300 * np.maximum(0, nf(1 / 820., 5, 63) + .14))
def moon():
    P = plans.moon(); q = np.random.default_rng(31); C = [(210, 40, 44, 7), (-190, 150, 52, 9), (40, 230, 38, 6), (-60, -210, 46, 8), (230, 220, 60, 10), (-270, -40, 50, 8)] + [(math.sin(a) * r, math.cos(a) * r, q.uniform(10, 24), q.uniform(1.4, 3.6)) for a, r in zip(q.uniform(0, 6.28, 26), q.uniform(175, 460, 26))]
    s = Arena(P, moonshape(C)); H = s.half; s.grid(-H, -H, H, H, 6); s.rings = []
    for a, b, c, d, k in P.floors: s.add([(a, b), (c, b), (c, d), (a, d), (a, b)])
    for a, b, c, d, k in P.floors: # the landing place: a round mark
        if k in ('landing', 'core'):
            x, z = (a + c) / 2, (b + d) / 2
            for r in ((14, 12.6, 3.2) if k == 'landing' else (6.4, 5.6)): s.rings.append((x, z, r, k)); s.lines.append(np.array([(x + math.sin(e) * r, z + math.cos(e) * r) for e in np.linspace(0, 2 * PI, 25)]))
    for a, b, r, _ in C:
        if r > 20: s.lines += [np.array([(a + math.sin(e) * r * k, b + math.cos(e) * r * k) for e in np.linspace(0, 2 * PI, 25)]) for k in (.6, 1.)]
    s.build(tolmap(s, .11, 1.6), step_in=14, step_out=13)
    def colour(s, m, n, V):
        a, b = nz(m, 1 / 60., 21), nz(m, 1 / 16., 22); d = np.abs(m[:, [0, 2]]).max(1); inn = d < H; e = cell(m, 6, 1); e3 = cell(m, 3, 4); k = np.zeros(len(m), int); c = soil(m, a, b, e)
        f = farcol(m, n, '#b3aed4', '#9893c0', ('#8a84b4', '#a7a1cc'), None, 30, 240, (.40, .60)); g = ss(300, 560, d); c = c * (1 - g[:, None]) + f * g[:, None]
        t = np.clip(-m[:, 1] / 2.6, 0, 1); w = (t > .1) & (d < 520); c[w] = mixc(c, np.tile(hexc('#8d88b6'), (len(m), 1)), t * .55)[w]
        ck = (np.floor(m[:, 0] / 6) + np.floor(m[:, 2] / 6)).astype(int) % 2 == 0
        for kind, p, q_ in (('deck', '#8f93bd', '#878bb6'), ('plate', '#e3e4f2', '#d5d7ea'), ('store', '#a7abcd', '#9da1c6'), ('landing', '#8b90bb', '#8388b3'), ('green', '#8a6f7c', '#947886'), ('core', '#6f74a6', '#787db0')):
            w = s.where(m, kind) & (np.abs(m[:, 1]) < 9); c[w & ck] = hexc(p); c[w & ~ck] = hexc(q_); k[w] = 1 if kind != 'green' else 0
            if kind == 'deck': w &= np.abs(np.abs(m[:, 2]) - 92) < 1.7
        for x, z, r, kd in s.rings:
            u = np.hypot(m[:, 0] - x, m[:, 2] - z); r0 = {14: 12.6, 6.4: 5.6}.get(r)
            if r0: w = (u < r * .995) & (u > r0 * .985); c[w] = hexc('#ffce5c' if kd == 'landing' else '#7fe6ff')
            elif r == 3.2: c[u < r * .99] = hexc('#ffce5c')
        return np.clip(c * (1 + grain(len(c), .016)), 0, 1), k
    s.finish(colour); return s
def arena():
    P = plans.arena(); Lz, Wx, g = P.pitch; C = [(190, -40, 46, 8), (-200, -120, 50, 9), (60, 230, 44, 7), (-140, 210, 40, 6)]; mo = moonshape(C, 1.4)
    s = Arena(P, lambda x, z, nf, d: 2.6 * (1 - ss(14, 40, d)) + mo(x, z, nf, d) * ss(14, 40, d)); H = s.half; B = 6.
    s.grid(-48, -66, 48, 66, 8); s.grid(-14, -72, 14, 72, 8); circle = lambda x, z, r, n=33, a0=0., a1=2 * PI: s.lines.append(np.array([(x + math.sin(e) * r, z + math.cos(e) * r) for e in np.linspace(a0, a1, n)])); [circle(0, 0, r) for r in (10, 9.4)]; circle(0, 0, .9, 9)
    s.marks = [(-Wx + 11, -.3, Wx - 11, .3)]
    for q in (-1, 1): z0, z1 = sorted((q * (Lz - 15), q * (Lz - 14.4))); s.marks.append((-17, z0, 17, z1)); [s.marks.append((x, min(z0, q * Lz), x + .6, max(z1, q * Lz))) for x in (-17, 16.4)]
    for a, b, c, d in s.marks: s.add([(a, b), (c, b), (c, d), (a, d), (a, b)], 8)
    for v in (Wx - 11, Wx - 5.5, Wx): s.add([(v, -Lz), (v, Lz)], 8); s.add([(-v, -Lz), (-v, Lz)], 8)
    for v in (Lz - 11, Lz - 5.5, Lz):
        for q in (-1, 1): s.add([(-Wx, q * v), (-11, q * v)], 8); s.add([(11, q * v), (Wx, q * v)], 8)
    s.build(tolmap(s, .08, 1.5), step_in=14, step_out=13)
    def colour(s, m, n, V):
        a, b = nz(m, 1 / 60., 21), nz(m, 1 / 16., 22); x, y, z = m[:, 0], m[:, 1], m[:, 2]; d = np.abs(m[:, [0, 2]]).max(1); e = cell(m, 6, 1); k = np.zeros(len(m), int); c = soil(m, a, b, e); f = farcol(m, n, '#b3aed4', '#9893c0', ('#8a84b4', '#a7a1cc'), None, 30, 240, (.40, .60)); u = ss(300, 560, d); c = c * (1 - u[:, None]) + f * u[:, None]
        w = (d < H + 22) & (np.abs(x) < 78) & (np.abs(z) < 92); c[w] = np.where((np.floor(x / 8) + np.floor(z / 8)).astype(int)[:, None] % 2 == 0, hexc('#5a5f96')[None], hexc('#535890')[None])[w]; k[w] = 1
        inn = (np.abs(x) < Wx + .4) & (np.abs(z) < Lz + .4) | (np.abs(x) < g + .8) & (np.abs(z) < Lz + 9); st = np.floor((z + 64) / 8).astype(int) % 2 == 0; c[inn] = np.where(st[:, None], hexc('#7fd08a')[None], hexc('#6cc27c')[None])[inn]; k[inn] = 0
        ed = inn & (y > .02) & ~((np.abs(x) < 14) & (np.abs(z) > Lz - 11)); t = np.clip(y / 2.6, 0, 1); c[ed] = ramp(t, [(0, '#5fb59a'), (.25, '#5b8fc0'), (1, '#6a68b8')])[ed]; k[ed] = 1
        w = inn & (np.abs(z) > Lz + .2); c[w] = np.where(((np.floor(x / 2) + np.floor(z / 2)).astype(int) % 2 == 0)[:, None], hexc('#eef0fa')[None], hexc('#cfd3ea')[None])[w]
        r = np.hypot(x, z); w = (r < 9.98) & (r > 9.40) | (r < .88)
        for q in s.marks: w |= (x > q[0]) & (x < q[2]) & (z > q[1]) & (z < q[3])
        c[w & inn] = hexc('#f7fff4'); return np.clip(c * (1 + grain(len(c), .012)), 0, 1), k
    s.finish(colour); return s
if __name__ == '__main__':
    j = json.load(open(plans.DATA + 'colliders.json')); j.update(plans.P); json.dump(j, open(plans.DATA + 'colliders.json', 'w'), separators=(',', ':'))
    for id in sys.argv[1:] or ['daro', 'gadani', 'quarry', 'moon', 'arena']: s = globals()[id](); plans.picture(s.plan, f'/tmp/plan_{id}.png')
