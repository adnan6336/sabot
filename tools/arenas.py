"""what stands on the small battlefields: brick city, ship-breaking beach, marble quarry"""
from built import *
B0, B1, B2, B3, B4 = '#ffffff', '#efe8e6', '#dacfcd', '#c2b5b7', '#a4959b'   # shades of whatever brick the piece got
PLAST, PLAST2, OLDW, CLOTH1, CLOTH2 = '#f7e3bd', '#e4c596', '#a8764e', '#2fb3a6', '#e25d6e'
def bricks(m, L, y0, y1, z, seed, dens=.15, bw=.78, bh=.32, x0=None, axis='z', cols=(B0, B3, B0, B2, '#ffe9d6', B4)):
    """single bricks that differ from their wall; z = distance of the face from the middle"""
    if m.lod > 1: return
    q = random.Random(seed); dens *= 1 if m.lod == 0 else .45; rows = int((y1 - y0) / bh)
    for s in (-1, 1):
        for r in range(rows):
            for c in range(int(L / bw) + 1):
                x = -L / 2 + bw * (c + .5 * (r % 2)) + .2
                if q.random() < dens and abs(x) < L / 2 - bw * .55:
                    y = y0 + bh * (r + .5); col = cols[q.randrange(len(cols))]; w = bw * .92 * (2 if q.random() < .18 and abs(x) < L / 2 - bw * 1.6 else 1)
                    m.panel((x, y, s * z) if axis == 'z' else (s * z, y, x), (0, 0, s) if axis == 'z' else (s, 0, 0), w, bh * .82, col, .02, kind=TINT)
def patch(m, x, y, z, s, w, h, seed, col=PLAST, edge=PLAST2, up=True):
    """what is left of the plaster: straight where it ends at the foot (up) or under the coping, broken everywhere else"""
    if m.lod > 1: return
    q = random.Random(seed); n = 6 if m.lod == 0 else 4; T = [(-.5, q.uniform(.25, .6))] + [(-.5 + (i + q.uniform(-.25, .25)) / n, q.uniform(.45, 1.0)) for i in range(1, n)] + [(.5, q.uniform(.2, .55))]
    for k, c, o in ((1.0, edge, .028), (.0, col, .042)):
        t = [(u * (1 if k else .955), max(.08, v - (0 if k else .055))) for u, v in T]; P = [(-t[0][0] * -1, 0)] + t + [(t[-1][0], 0)]; p = [(x + u * w * s, (y - h / 2 + v * h) if up else (y + h / 2 - v * h), z + s * o) for u, v in P]
        nn = np.zeros(3); c0 = np.mean(p, 0)
        for i in range(len(p)): nn += np.cross(np.array(p[i]) - c0, np.array(p[(i + 1) % len(p)]) - c0)
        m.face(p if nn[2] * s > 0 else p[::-1], c, var=.01)
def slit(m, x, y, z, s, w=.8, h=1.15, col='#3f8f9c'):
    """a window with a wooden lattice in a thick wall"""
    if m.lod > 1: return
    nv = (0, 0, s); m.panel((x, y, z * s), nv, w + .34, h + .34, PLAST, .03, var=.01); m.panel((x, y, z * s), nv, w, h, '#4b3442', .05)
    if m.lod == 0:
        for i in (-1, 0, 1): m.panel((x + i * w * .28, y, z * s), nv, .07, h, OLDW, .07)
        for i in (-1, 1): m.panel((x, y + i * h * .22, z * s), nv, w, .07, OLDW, .075)
        m.block((x, y - h / 2 - .2, s * (z + .08)), (w + .5, .12, .3), PLAST2, 0, bottom=True)
def bwall(m, L, seed, H=3.6, th=1.2, plaster=(), wins=(), door=None):
    q = random.Random(seed); x = L / 2; k = m.lod; kw = dict(kind=TINT); hi = H > 4.5
    m.block((0, .10, 0), (L, 1.0, th + .28), B2, .07 if k == 0 else 0, top=B3, **kw); m.block((0, H / 2 - .1, 0), (L, H - .9, th), B1, 0, top=B3, **kw); n = max(2, round(L / 1.5)); w = L / n
    if k == 2: m.block((0, H - .32, 0), (L, .62, th + .06), B0, 0, **kw)
    else:
        m.block((0, H - .50, 0), (L, .20, th + .20), B2, 0, bottom=True, **kw)
        for i in range(n): h = (.22, .40, .56, .30, .46)[q.randrange(5)] * (1.35 if hi else 1); m.block((-x + w * (i + .5), H - .42 + h / 2, 0), (w + .004, h, th + .04), (B0, B1, B0, B2)[q.randrange(4)], .06 if k == 0 else 0, **kw)
    bricks(m, L, .66, H - .66, th / 2, seed)
    for i, (a, y, s, w_, h, up) in enumerate(plaster): patch(m, a, y, s * th / 2, s, w_, h, seed * 5 + i, up=up)
    for a, y, s in wins: slit(m, a, y, th / 2, s)
    if door: a, s, c = door; m.door((a, 1.5, s * th / 2), (0, 0, s), 1.5, 2.3, fr='#f7e3bd', col=c, step=k == 0)
    if hi and k == 0:
        for i in range(int(L / 1.2)):
            for s in (-1, 1): m.cyl((-x + .6 + i * 1.2, H - 1.05, s * th * .4), (-x + .6 + i * 1.2, H - 1.05, s * (th / 2 + .34)), .09, .09, 4, OLDW)
    if k == 0: # drains
        for s in (-1, 1): a = q.uniform(-x * .7, x * .7); m.panel((a, .95, s * (th / 2 + .0)), (0, 0, s), .42, .34, '#6b4344', .03); m.panel((a, .95 - .22, s * (th / 2 + .0)), (0, 0, s), .62, .10, B0, .05, kind=TINT)
thing('bk_wall12', 3, 700, shade=.42)(lambda m: bwall(m, 12, 3, plaster=((-3.0, 1.62, 1, 4.4, 1.9, True), (3.4, 2.0, -1, 3.6, 1.7, False))))
thing('bk_wall6', 3, 700, shade=.42)(lambda m: bwall(m, 6, 8, plaster=((.9, 1.55, -1, 3.4, 1.8, True),)))
thing('bk_wall3', 3, 700, shade=.42)(lambda m: bwall(m, 3, 12))
thing('bk_high12', 3, 900, shade=.48)(lambda m: bwall(m, 12, 4, 5.8, plaster=((-2.6, 3.55, 1, 6.2, 2.6, False), (3.2, 1.9, -1, 5.0, 2.5, True)), wins=((-3.6, 3.6, 1), (-.6, 3.6, 1), (3.9, 3.5, 1), (2.2, 3.7, -1), (-3.4, 3.6, -1)), door=(1.9, 1, '#2f9c98')))
thing('bk_high6', 3, 900, shade=.48)(lambda m: bwall(m, 6, 9, 5.8, plaster=((-.4, 1.85, 1, 4.4, 2.5, True),), wins=((.9, 3.7, 1), (-1.2, 3.6, -1)), door=(1.3, -1, '#d96f58')))
thing('bk_high3', 3, 900, shade=.48)(lambda m: bwall(m, 3, 14, 5.8, plaster=((0, 3.9, 1, 2.0, 1.9, False),)))
@thing('bk_pier', 3, 900, shade=.44)
def _(m): # the post for the tall walls
    k = m.lod; kw = dict(kind=TINT); b = .08 if k == 0 else 0; m.block((0, .12, 0), (1.82, 1.08, 1.82), B2, b, top=B3, **kw); m.block((0, 3.1, 0), (1.5, 5.2, 1.5), B0, b * .7, **kw); m.block((0, 5.75, 0), (1.8, .34, 1.8), B2, b, bottom=k < 2, **kw); m.block((0, 6.2, 0), (1.44, .56, 1.44), B0, .12 if k == 0 else 0, taper=(.8, .8), **kw)
    bricks(m, 1.45, .8, 5.4, .75, 5, .22, .62); bricks(m, 1.45, .8, 5.4, .75, 6, .22, .62, axis='x')
@thing('bk_tower', 3, 1400, shade=.5)
def _(m): # watch towers: one finds the way by them
    k = m.lod; kw = dict(kind=TINT); b = .10 if k == 0 else 0; m.block((0, .3, 0), (4.6, 1.4, 4.6), B2, b, top=B3, **kw); m.block((0, 4.6, 0), (3.9, 7.8, 3.9), B1, b, taper=(.93, .93), **kw); m.block((0, 8.55, 0), (4.3, .34, 4.3), B2, b, bottom=k < 2, **kw)
    for sx in (-1, 1):
        for sz in (-1, 1): m.block((sx * 1.6, 9.6, sz * 1.6), (.62, 1.9, .62), B0, 0, **kw)
    m.block((0, 9.0, 0), (3.5, .62, 3.5), PLAST, 0); m.hip(3.9, 3.9, 10.5, 12.1, '#c9694f', over=.5, th=.22, under='#8d5f42')
    for r in range(4 if k < 2 else 0):
        with m.at(yaw=r * PI / 2):
            m.panel((0, 6.6, 1.82), (0, .03, 1), 1.1, 1.5, PLAST, .06, var=.01); m.panel((0, 6.6, 1.82), (0, .03, 1), .8, 1.2, '#4b3442', .08)
            if k == 0: [m.cyl((x, 8.2, 1.7), (x, 8.2, 2.35), .09, .09, 4, OLDW) for x in (-1.2, 0, 1.2)]
            if r % 2 == 0: patch(m, 0, 2.6, 1.93, 1, 3.0, 2.8, 60 + r)
    bricks(m, 3.7, 1.2, 8.0, 1.90, 61, .13); bricks(m, 3.7, 1.2, 8.0, 1.90, 62, .13, axis='x')
@thing('bk_post', 3, 700, shade=.40)
def _(m):
    k = m.lod; kw = dict(kind=TINT); m.block((0, .12, 0), (1.78, 1.08, 1.78), B2, .08 if k == 0 else 0, top=B3, **kw); m.block((0, 1.95, 0), (1.46, 2.9, 1.46), B0, .06 if k == 0 else 0, **kw); m.block((0, 3.52, 0), (1.74, .30, 1.74), B2, .06 if k == 0 else 0, bottom=k < 2, **kw); m.block((0, 3.86, 0), (1.42, .42, 1.42), B0, .10 if k == 0 else 0, taper=(.86, .86), **kw)
    bricks(m, 1.4, .8, 3.3, .73, 5, .24, .62); bricks(m, 1.4, .8, 3.3, .73, 6, .24, .62, axis='x')
def blow(m, L, seed):
    q = random.Random(seed); k = m.lod; kw = dict(kind=TINT); n = max(2, round(L / 1.15)); w = L / n; m.block((0, .28, 0), (L, 1.16, .84), B1, 0, top=B3, **kw)
    for i in range(n if k < 2 else 1):
        if k == 2: m.block((0, 1.0, 0), (L, .5, .94), B0, 0, **kw); break
        h = (.30, .44, .36, .22)[q.randrange(4)]; m.block((-L / 2 + w * (i + .5), .84 + h / 2, 0), (w - .03, h, .96 + .06 * q.random()), (B0, B1, B2)[q.randrange(3)], .06 if k == 0 else 0, **kw)
    bricks(m, L, .04, .84, .42, seed, .2)
thing('bk_low6', 3, 600, shade=.34)(lambda m: blow(m, 6, 4)); thing('bk_low3', 3, 600, shade=.34)(lambda m: blow(m, 3, 9))
@thing('bk_thin', 3, 700, shade=.34)
def _(m): # gives way: cracked plaster held by boards
    k = m.lod; C, D = '#fbe6b8', '#e9c88f'; q = random.Random(4); n = 5; w = 6 / n
    for i in range(n if k < 2 else 1):
        if k == 2: m.block((0, 1.05, 0), (6, 2.7, .5), C, 0); break
        h = (2.42, 2.55, 2.30, 2.5, 2.2)[i]; m.block((-3 + w * (i + .5), h / 2 - .15, 0), (w + .004, h + .3, .50), C, 0, top='#fff3d6')
    if k < 2:
        for s in (-1, 1):
            for a, b in (((-2.1, 2.3), (-1.5, 1.5)), ((-1.5, 1.5), (-1.85, .9)), ((-1.85, .9), (-1.3, .1)), ((1.5, 2.4), (1.05, 1.7)), ((1.05, 1.7), (1.5, 1.05)), ((1.5, 1.05), (1.15, .25)), ((-1.5, 1.5), (-.7, 1.25))):
                p, r = A(a[0], a[1], s * .25), A(b[0], b[1], s * .25); d = nrm(r - p); e = np.cross((0, 0, s), d) * .05; o = A(0, 0, s * .028); f = [p + e + o, p - e + o, r - e + o, r + e + o]; m.face(f if np.cross(f[1] - f[0], f[2] - f[0])[2] * s > 0 else f[::-1], '#8a5548', var=.01)
            patch(m, .15, .62, s * .25, s, 1.9, 1.1, 11 + s, '#d98d64', '#b96f50'); patch(m, -2.2, .50, s * .25, s, 1.2, .9, 15 + s, '#d98d64', '#b96f50')
            for a, l, r in ((-.4, 5.2, .10), (.3, 4.6, -.16)): m.block((a, 1.75 if r > 0 else 1.12, s * .30), (l, .26, .10), OLDW, 0, rot=rz(r), bottom=True)
            if k == 0: m.block((2.35, 1.0, s * .72), (.17, 2.5, .17), '#8d5f42', 0, rot=rx(s * -.40), bottom=True); m.block((-2.55, 1.0, s * .72), (.17, 2.5, .17), '#8d5f42', 0, rot=rx(s * -.40), bottom=True)
@thing('bk_pillar', 3, 700, shade=.42)
def _(m):
    k = m.lod; kw = dict(kind=TINT); b = .08 if k == 0 else 0; m.block((0, .15, 0), (2.1, .9, 2.1), B2, b, top=B3, **kw); m.block((0, .78, 0), (1.86, .36, 1.86), B0, b, **kw); m.block((0, 2.3, 0), (1.6, 2.8, 1.6), B1, b * .7, **kw); m.block((0, 3.62, 0), (1.76, .20, 1.76), B2, 0, bottom=k < 2, **kw); m.block((0, 3.92, 0), (2.0, .42, 2.0), B0, b, bottom=k < 2, **kw); m.block((0, 4.25, 0), (1.5, .30, 1.5), B1, b, taper=(.8, .8), **kw)
    bricks(m, 1.5, 1.0, 3.4, .80, 21, .26, .66); bricks(m, 1.5, 1.0, 3.4, .80, 22, .26, .66, axis='x')
@thing('bk_well', 3, 900, shade=.50)
def _(m): # the old wells stand free like chimneys since the ground around them was dug away
    k = m.lod; n = (14, 9, 7)[k]; kw = dict(kind=TINT); P = [(-.5, 2.28), (.7, 2.22), (.72, 2.06), (2.6, 1.98), (4.6, 1.92), (5.9, 1.94), (5.92, 2.16), (6.5, 2.18)] if k == 0 else [(-.5, 2.25), (5.9, 1.95), (5.92, 2.16), (6.5, 2.18)]; m.lathe(P, n, B1, cap=(False, False), **kw); m.lathe([(6.5, 2.18), (6.52, 1.55), (5.2, 1.5)], n, B0, cap=(False, True), capcol='#4a3540', **kw)
    if k == 0:
        q = random.Random(3)
        for i in range(46):
            a, y = q.random() * 6.28, q.uniform(.9, 5.7); j = int(a / (2 * PI) * n); a = (j + .5) / n * 2 * PI + q.uniform(-.09, .09); R = 2.06 - (y - .7) * .028; c, s = math.cos(a), math.sin(a); m.block((c * R * .985, y, s * R * .985), (.10, .24, .50), (B0, B3, B2, B0)[i % 4], 0, rot=ry(-a), bottom=True, **kw)
        for i in range(11): a = i * .46 + .4; y = 1.0 + i * .44; m.block((math.cos(a) * 2.25, y, math.sin(a) * 2.25), (.62, .20, .44), PLAST2, 0, rot=ry(-a), bottom=True)
@thing('bk_house', 3, 900, shade=.5)
def _(m):
    k = m.lod; mud(m, 11, 8, 3.3, 2, 7, '#f6d9a8', '#2f9c98'); 
    if k < 2:
        m.block((-3.1, 7.55, -1.6), (4.2, 1.9, 4.0), '#edc48f', .10 if k == 0 else 0, top='#fbe6c2'); m.door((-3.1, 7.45, .42), (0, 0, 1), 1.0, 1.7, fr='#fbe7cb', col='#d96f58', step=False); awning(m, (2.6, 2.95, 4.05), (0, 0, 1), 4.6, 2.2, ('#fff3dc', CLOTH2), .55); awning(m, (-2.2, 2.95, -4.05), (0, 0, -1), 4.6, 1.9, ('#fff3dc', CLOTH1), .5)
        for x, z, r, c in ((3.2, -2.2, .44, '#c96a48'), (4.1, -1.6, .34, '#3f8fa6'), (3.4, -1.2, .30, '#d98a5c')): jar(m, x, 6.66, z, r, c)
        for s in (-1, 1): bricks(m, 7.4, .4, 2.6, 5.46, 30 + s, .10, axis='x', cols=('#d98d64', '#c97a54', '#e4a678'))
def jar(m, x, y, z, r, c):
    n = 8 if m.lod == 0 else 5; m.lathe([(0, r * .5), (r * .7, r * .98), (r * 1.35, r), (r * 1.95, r * .52), (r * 2.05, r * .46), (r * 2.25, r * .62)] if m.lod == 0 else [(0, r * .5), (r * 1.1, r), (r * 2.1, r * .5)], n, c, (x, y, z), cap=(False, True), capcol='#4a3540')
@thing('bk_jars', 2, 420, shade=.34)
def _(m): jar(m, 0, 0, 0, .62, '#cf7450'); jar(m, .98, 0, .42, .46, '#e39a6c'); jar(m, -.72, 0, .66, .42, '#3f93a8'); jar(m, .25, 0, -.98, .40, '#b95f44')
@thing('bk_plinth', 3, 600, shade=.40)
def _(m):
    k = m.lod; kw = dict(kind=TINT); b = .07 if k == 0 else 0; m.block((0, .02, 0), (8.0, .74, 5.0), B2, b, top=B3, **kw); m.block((0, .86, 0), (7.7, .94, 4.7), B1, b, top='#f8ece0', **kw); m.block((0, 1.30, 0), (7.0, .10, 4.0), B0, 0, **kw)
    if k < 2:
        for s in (-1, 1):
            for i in range(5): m.panel((-3 + i * 1.5, .86, s * 2.35), (0, 0, s), .44, .5, '#6b4344', .03)
            for i in range(3): m.panel((s * 3.85, .86, -1.4 + i * 1.4), (s, 0, 0), .44, .5, '#6b4344', .03)
@thing('bk_arch', 3, 900, shade=.42)
def _(m): # a gate: the bricks step in until they meet
    k = m.lod; kw = dict(kind=TINT); b = .08 if k == 0 else 0
    for s in (-1, 1):
        m.block((s * 5.15, .15, 0), (2.0, 1.0, 2.3), B2, b, top=B3, **kw); m.block((s * 5.15, 2.5, 0), (1.7, 4.0, 2.0), B1, b, **kw); m.block((s * 5.15, 4.62, 0), (1.96, .30, 2.24), B2, 0, bottom=k < 2, **kw)
        E = (3.3, 2.2, 1.1, 0.) if k < 2 else (2.4, 0.); h = 1.68 / len(E)
        for i, e in enumerate(E): m.block((s * (e + 5.8) / 2, 4.75 + h * (i + .5), 0), (5.8 - e, h + .01, 1.8), (B0, B1, B0, B1)[i], 0, bottom=True, **kw)
    m.block((0, 6.72, 0), (12.2, .42, 2.1), B2, b, bottom=True, **kw)
    for i in range(7 if k < 2 else 0): m.block((-5.4 + i * 1.8, 7.12, 0), (.95, .55, 1.5), B0, b, taper=(.82, .9), **kw)
    if k == 0:
        with m.at(-5.15, 0, 0): bricks(m, 1.6, .8, 4.3, 1.0, 41, .22, .66)
        with m.at(5.15, 0, 0): bricks(m, 1.6, .8, 4.3, 1.0, 42, .22, .66)
@thing('bk_rampart', 3, 900, shade=.5)
def _(m):
    k = m.lod; kw = dict(kind=TINT); b = .08 if k == 0 else 0; m.block((0, .3, 0), (12, 1.6, 2.7), B3, 0, top=B4, **kw); m.block((0, 2.9, 0), (12, 3.8, 2.0), B1, 0, **kw); m.block((0, 4.72, 0), (12, .26, 2.24), B2, 0, bottom=k < 2, **kw)
    for i in range(5): m.block((-4.8 + i * 2.4, 5.2, 0), (1.35, .8, 1.5), (B0, B1)[i % 2], b, taper=(.88, .9), **kw)
    for s in (-1, 1): m.block((s * 3, 2.0, 0), (1.5, 4.4, 3.1), B2, b, taper=(.86, .74), **kw)
    bricks(m, 12, 1.2, 4.6, 1.0, 51, .10); patch(m, 0, 2.5, 1.0, 1, 3.6, 2.6, 7)
@thing('bk_drum', 3, 800, shade=.5)
def _(m):
    k = m.lod; n = (16, 10, 7)[k]; kw = dict(kind=TINT); m.lathe([(-.5, 2.85), (.55, 2.8), (.56, 2.62), (1.7, 2.58), (1.71, 2.42), (2.9, 2.38), (2.91, 2.6), (3.4, 2.6)] if k < 2 else [(-.5, 2.8), (3.4, 2.5)], n, B1, **kw); m.lathe([(3.38, 1.9), (3.72, 1.8)], n, PLAST)
    if k == 0:
        for i in range(n): a = (i + .5) / n * 2 * PI; m.block((math.cos(a) * 2.46, 2.3, math.sin(a) * 2.46), (.16, .52, .34), '#6b4344' if i % 2 else B0, 0, rot=ry(-a), bottom=True, kind=0 if i % 2 else TINT)
@thing('bk_shrine', 3, 800, shade=.45)
def _(m):
    k = m.lod; kw = dict(kind=TINT); b = .08 if k == 0 else 0
    for i, (w, d, y, h) in enumerate(((5.6, 4.2, .1, 1.0), (4.6, 3.4, .85, .55), (3.5, 2.6, 1.35, .5))): m.block((0, y, 0), (w, h, d), (B2, B1, B0)[i], b, top=(B3, B1, B1)[i], **kw)
    m.lathe([(1.5, 1.05), (2.3, .92), (2.34, 1.12), (2.6, 1.12)], (10, 7, 5)[k], PLAST, cap=(False, True)); jar(m, 0, 2.58, 0, .52, '#2f9fb0')
    for x in (-1.35, 1.35): m.cyl((x, 1.55, 0), (x, 2.75, 0), .26, .22, 6 if k == 0 else 4, B0, **kw)
@thing('bk_heap', 3, 480, shade=.35)
def _(m): m.blob((0, .10, 0), (2.2, .95, 1.6), '#eec492', '#c48a62', 1, .12, flat=.4, soft=.2); rubble(m, 0, 0, 2.2, 30, ('#d98d64', '#c97a54', '#e9ad80', '#f3d3a4'), 9, .72)
@thing('dig_tent', 3, 500, shade=.38)
def _(m):
    k = m.lod
    for x in (-2.4, 2.4):
        for z in (-1.7, 1.7): m.cyl((x, -.2, z), (x, 2.35, z), .07, .06, 4 if k < 2 else 3, '#fff3df')
    for i in range(4 if k == 0 else 2):
        n = 4 if k == 0 else 2; a, b = -2.6 + 5.2 * i / n, -2.6 + 5.2 * (i + 1) / n; c = '#ffffff' if i % 2 else '#4fb7c4'
        for s in (-1, 1): m.face([(a, 2.3, s * 1.9), (b, 2.3, s * 1.9), (b, 2.98, 0), (a, 2.98, 0)][::1 if s > 0 else -1], c); m.face([(a, 2.27, s * 1.9), (b, 2.27, s * 1.9), (b, 2.95, 0), (a, 2.95, 0)][::-1 if s > 0 else 1], '#d8e6e6'); m.face([(a, 2.05, s * 1.92), (b, 2.05, s * 1.92), (b, 2.31, s * 1.9), (a, 2.31, s * 1.9)][::1 if s > 0 else -1], c)
    if k < 2: m.block((0, .82, 0), (2.8, .10, 1.2), '#c9925f', 0, bottom=True); [m.block((x, .38, 0), (.10, .9, 1.0), '#a06d48', 0) for x in (-1.2, 1.2)]; jar(m, -.7, .87, .1, .22, '#cf7450'); jar(m, .2, .87, -.2, .16, '#3f93a8'); m.block((.9, 1.0, .1), (.5, .28, .4), '#e9d2a0', 0); m.block((1.6, .30, .9), (.8, .65, .7), '#b98457', .04, rot=ry(.4)); m.block((-1.7, .26, -.9), (.7, .55, .7), '#c9925f', .04, rot=ry(-.3))
@thing('dig_frame', 2, 460, shade=.16)
def _(m):
    k = m.lod; P = '#b98457'
    for x in (-1.9, 0, 1.9):
        for z in (-.42, .42): m.block((x, 1.6, z), (.12, 3.6, .12), P, 0)
    for y in (1.25, 2.6):
        m.block((0, y, 0), (4.3, .10, 1.0), '#d9a86e', 0, bottom=True)
        for z in (-.46, .46): m.block((0, y + .72, z), (4.1, .09, .07), P, 0, bottom=True)
    if k == 0: [m.block((a, .65, .46), (2.1, .09, .07), P, 0, rot=rz(r), bottom=True) for a, r in ((-.95, .6), (.95, -.6))]; jar(m, -1.0, 1.3, 0, .26, '#cf7450'); m.block((1.0, 1.5, 0), (.6, .4, .5), '#e9d2a0', .03)
@thing('bk_stall', 3, 520, shade=.38)
def _(m): # market stall; the cloth has the colour of the side it stands on
    k = m.lod
    for x in (-2.0, 2.0): m.cyl((x, -.2, -1.0), (x, 2.55, -1.0), .08, .07, 4, OLDW); m.cyl((x, -.2, 1.0), (x, 2.15, 1.0), .08, .07, 4, OLDW)
    n = 6 if k == 0 else 3
    for i in range(n):
        a, b = -2.25 + 4.5 * i / n, -2.25 + 4.5 * (i + 1) / n; t = i % 2 == 0; c = T0 if t else '#fff3dc'; kd = TINT if t else 0; m.face([(a, 2.12, 1.45), (b, 2.12, 1.45), (b, 2.62, -1.15), (a, 2.62, -1.15)], c, kind=kd); m.face([(a, 2.62, -1.16), (b, 2.62, -1.16), (b, 2.10, 1.44), (a, 2.10, 1.44)], '#d9c6a4'); m.face([(a, 1.84, 1.47), (b, 1.84, 1.47), (b, 2.12, 1.45), (a, 2.12, 1.45)], c, kind=kd)
    if k < 2:
        m.block((0, .78, .35), (3.9, .12, 1.2), '#c9925f', 0, bottom=True); m.block((0, .36, .35), (3.7, .80, 1.0), '#a8764e', 0)
        for i, c in enumerate(('#ffb63f', '#e2503f', '#7cbf57', '#f3e2b8', '#c9553a')): m.lathe([(.84, .33), (1.0, .36), (1.02, .30), (1.28, .04)], 6 if k == 0 else 4, c, (-1.5 + i * .75, 0, .38))
        for i in range(3): m.block((-1.3 + i * 1.3, .32, -.75), (.8, .7, .6), ('#b98457', '#c9925f')[i % 2], .04 if k == 0 else 0, rot=ry(.2 * i - .2))
@thing('bk_flag', 3, 1200, shade=.12)
def _(m): # high enough to be seen over the walls: whose side is this?
    k = m.lod; m.lathe([(-.4, .55), (.35, .5), (.37, .3), (.6, .26)], 6 if k == 0 else 4, '#d98d64'); m.cyl((0, .4, 0), (0, 9.4, 0), .11, .08, 5 if k == 0 else 3, OLDW); m.block((0, 9.0, .75), (.10, .10, 1.7), OLDW, 0, bottom=True); m.lathe([(9.35, .10), (9.5, .19), (9.75, .02)], 5, '#ffd257'); n = 5 if k < 2 else 2; P = []
    for i in range(n + 1): t = i / n; P.append((math.sin(t * 5.2) * .16 * t, 8.95 - 5.0 * t))
    for i in range(n):
        (x0, y0), (x1, y1) = P[i], P[i + 1]; q = [(x1, y1, .12), (x1, y1, 1.42), (x0, y0, 1.42), (x0, y0, .12)]; m.face(q, T0 if i % 2 == 0 else T1, kind=TINT); m.face(q[::-1], T1, kind=TINT)
    (x, y) = P[-1]; m.face([(x, y, .12), (x, y - .7, .77), (x, y, 1.42)], T0, kind=TINT); m.face([(x, y, 1.42), (x, y - .7, .77), (x, y, .12)], T1, kind=TINT)
@thing('bk_stupa', 3, 2600, shade=0)
def _(m): # the great round building on the hill outside
    k = m.lod; n = (28, 18, 12)[k]; kw = dict(kind=TINT)
    for y0, y1, r, c in ((-3, 3.4, 19, B2), (3.4, 6.6, 15, B1), (6.6, 9.4, 11.4, B0)): m.lathe([(y0, r + .5), (y1 - .5, r), (y1 - .48, r + .4), (y1, r + .4)], n, c, **kw)
    m.lathe([(9.4, 9.4), (12.2, 9.0), (14.8, 7.4), (16.8, 5.2), (17.4, 4.0)], n, B1, capcol=B3, **kw); m.lathe([(17.3, 2.6), (19.6, 2.3), (19.62, 2.7), (20.2, 2.7)], (10, 8, 6)[k], PLAST)
    if k == 0:
        for r, y, q in ((19.2, 1.6, 26), (15.2, 5.0, 20)):
            for i in range(q): a = i / q * 2 * PI; m.block((math.cos(a) * r, y, math.sin(a) * r), (.5, 2.0, 1.1), '#8a5548', 0, rot=ry(-a), bottom=True)
    for i in range(9): m.block((0, 2.8 - i * .62, 19 + i * .9), (5.0, 1.2, 1.8), (B0, B1)[i % 2], 0, **kw)

# ================================================================================================ ship-breaking beach
RED1, NAVY, WLINE, PRIM, PRIM2, RUST1, RUST2, DARKS, WHT, ORNG, BRONZE = '#c8533f', '#335f8c', '#f4efe2', '#d98f58', '#c47a48', '#b8683f', '#8f4d38', '#4a3f4c', '#f8f5ec', '#ff8b3f', '#e6ab55'
def streaks(m, x0, x1, y1, z, s, n, seed, axis='z', cols=(RUST1, RUST2, '#d98a5a'), hi=2.6):
    """rust running down a plate"""
    if m.lod > 1: return
    q = random.Random(seed)
    for i in range(n if m.lod == 0 else n // 2):
        a = q.uniform(x0, x1); h = q.uniform(.6, hi); w = q.uniform(.07, .17); y = y1 - q.uniform(0, .8); P = [(a - w, y), (a + w, y + .05), (a + w * .95, y - h * .62), (a + w * .2, y - h), (a - w * .8, y - h * .75)]
        p = [(u, v, z + s * .03) if axis == 'z' else (z + s * .03, v, u) for u, v in P]; c0 = np.mean(p, 0); nn = np.zeros(3)
        for j in range(len(p)): nn += np.cross(np.array(p[j]) - c0, np.array(p[(j + 1) % len(p)]) - c0)
        m.face(p if (nn[2] if axis == 'z' else nn[0]) * s > 0 else p[::-1], cols[i % len(cols)], var=.02)
def hole(m, c, nv, r=.34):
    """porthole"""
    if m.lod > 1: return
    nv = nrm(nv); u = nrm(np.cross((0, 1, 0), nv)); v = np.cross(nv, u); c = A(*c); n = 8 if m.lod == 0 else 5
    for k, col, o in ((1.35, WHT, .035), (1., '#39465c', .055)): m.face([c + nv * o + (u * math.cos(i / n * 2 * PI) + v * math.sin(i / n * 2 * PI)) * r * k for i in range(n)], col, var=.01)
def ring_slice(m, seed, top, low, cut):
    """a slice of a ship: two double walls, open to the sky, plates on the sand between them"""
    k = m.lod; q = random.Random(seed); X0_, X1_, L = 6.2, 8.4, 9.0
    for s in (-1, 1):
        n = 6 if k == 0 else 3 if k == 1 else 1; hs = [cut[(i + (0 if s > 0 else 3)) % len(cut)] for i in range(6)]
        for i in range(n):
            z0, z1 = -L + 2 * L * i / n, -L + 2 * L * (i + 1) / n; H = max(hs[i * (6 // n):(i + 1) * (6 // n)]) if k else hs[i]
            # outside: red below, the white line, colour above; the lower edge turns in
            for (xa, ya), (xb, yb), c in (((7.3, -.5), (8.15, .5), low), ((8.15, .5), (X1_, 1.7), low), ((X1_, 1.7), (X1_, 3.5), low), ((X1_, 3.5), (X1_, 3.9), WLINE), ((X1_, 3.9), (X1_, H), top)):
                p = [(s * xa, ya, z0), (s * xa, ya, z1), (s * xb, yb, z1), (s * xb, yb, z0)]; m.out(p, c, (s * 7.2, (ya + yb) / 2, (z0 + z1) / 2))
            m.out([(s * X0_, -.5, z0), (s * X0_, -.5, z1), (s * X0_, H, z1), (s * X0_, H, z0)], PRIM if i % 2 else PRIM2, (s * 7.2, 3, (z0 + z1) / 2)); m.out([(s * X0_, H, z0), (s * X0_, H, z1), (s * X1_, H, z1), (s * X1_, H, z0)], '#f0b07a', (s * 7.2, 0, (z0 + z1) / 2))
            if i:
                h0, h1 = sorted((prev, H)); m.block((s * (X0_ + X1_) / 2, (h0 + h1) / 2, z0), (X1_ - X0_, h1 - h0 + .001, .02), RUST1, 0, bottom=True) if h1 - h0 > .05 else None
            prev = H
        # the cut ends: dark rooms between the decks
        for e in (-1, 1):
            H = hs[0] if e < 0 else hs[-1]
            m.panel((s * 7.3, H / 2 - .2, e * (L - .5)), (0, 0, e), 2.15, H + .3, DARKS, 0, var=.01)
            if k < 2:
                for y in (.55, 2.6, 4.7, 6.8, 8.6):
                    if y < H - .3: m.block((s * 7.3, y, e * (L - .25)), (2.08, .16, .54), '#e0a06a', 0, bottom=True)
                for x in (X0_ + .13, X1_ - .13): m.block((s * x, H / 2 - .02, e * (L - .25)), (.18, H - .08, .54), '#e8ab76', 0)
                if k == 0: [m.block((s * 7.3, y + 1.0, e * (L - .34)), (.12, 2.0, .3), RUST1, 0) for y in (.55, 2.6, 4.7)]
        if k == 0:
            for i in range(8): z = -L + 1.1 + i * 2.25; m.block((s * (X0_ - .13), min(hs[min(5, int((z + L) / 3))], 8) / 2, z), (.26, min(hs[min(5, int((z + L) / 3))], 8), .20), PRIM2 if i % 2 else '#e8a56c', 0)
            for y in (2.6, 4.9): m.block((s * (X0_ - .10), y, 0), (.2, .16, 2 * L), '#b86f42', 0, bottom=True)
        streaks(m, -L + .6, L - .6, 6.6, s * X1_, s, 12, seed + s, 'x'); streaks(m, -L + .6, L - .6, 3.4, s * X1_, s, 6, seed + 5 * s, 'x', ('#a8432f', '#e07a58', '#8f3a2f'), 1.6)
        for i in range(4): hole(m, (s * X1_, 5.7, -6 + i * 4), (s, 0, 0))
    if k < 2: # steel floor, half buried
        for i in range(6): z = -L + 1.5 + i * 3; m.panel((0, 0, z), (0, 1, .0001), 12.2, 2.86, ('#a9948a', '#b8a294', '#9c877f')[i % 3], .05, var=.02)
        for z in (-6.2, 5.6): m.block((0, 8.75, z), (12.6, .42, .34), RUST1, 0, bottom=True); m.block((0, 8.35, z), (12.6, .10, .55), PRIM, 0, bottom=True)
thing('sb_ring', 3, 1600, shade=.5)(lambda m: ring_slice(m, 3, NAVY, RED1, (9.0, 8.2, 8.8, 7.5, 9.1, 8.5)))
thing('sb_ring2', 3, 1600, shade=.5)(lambda m: ring_slice(m, 8, NAVY, RED1, (7.6, 9.0, 8.4, 9.2, 8.0, 8.9)))
def hullbands(m, lv, bands, cut_z, inner=(0, 5, 0)):
    """skin between water lines; every level is a list of points from one side of the cut round the end to the other"""
    for i in range(len(lv) - 1):
        a, b = lv[i], lv[i + 1]
        for j in range(len(a) - 1): m.out([a[j], a[j + 1], b[j + 1], b[j]], bands[i], (0, (a[j][1] + b[j][1]) / 2, a[j][2] - 6 if a[j][2] > 4 else -3))
@thing('sb_bow', 3, 2200, shade=.5)
def _(m):
    k = m.lod; n = (7, 5, 3)[k]; Zc = -12.; LV = [(-.5, 6.2, 10.2, 1.5), (1.4, 7.9, 11.4, 1.7), (3.6, 8.2, 12.0, 1.8), (4.05, 8.22, 12.2, 1.85), (8.4, 8.4, 14.6, 2.3), (11.4, 8.5, 16.4, 2.7), (12.8, 8.55, 17.1, 2.9)]; lv = []
    for y, w, ze, p in LV:
        side = [(w * (1 - (i / n) ** p), y, Zc + (ze - Zc) * (i / n) ** .92) for i in range(n + 1)]; lv.append(side + [(-x, yy, z) for x, yy, z in side[:-1][::-1]])
    hullbands(m, lv, [RED1, RED1, WLINE, NAVY, NAVY, '#e9e4d8'], Zc)
    deck = [(x * .97, 11.6, z - .15) for x, _, z in lv[-2]]; m.face(deck[::-1] if np.cross(np.array(deck[1]) - deck[0], np.array(deck[2]) - deck[0])[1] < 0 else deck, '#8fa58f')
    inn = [(x * .965, y, z - .25) for x, y, z in lv[-1]]
    for j in range(len(inn) - 1): m.face([inn[j], inn[j + 1], (inn[j + 1][0], 11.6, inn[j + 1][2]), (inn[j][0], 11.6, inn[j][2])], '#d9d2c4'); m.out([lv[-1][j], lv[-1][j + 1], inn[j + 1], inn[j]], WHT, (0, 0, inn[j][2]))
    m.blob((0, 1.0, 11.6), (1.5, 1.6, 3.4), RED1, '#8f3a2f', 1 if k == 0 else 0, .02, soft=.6) # the nose under water
    # the cut: four decks with dark rooms
    m.panel((0, 5.7, Zc + 1.3), (0, 0, -1), 16.0, 12.6, DARKS, 0, var=.01)
    if k < 2:
        for y, w in ((1.2, 15.4), (3.9, 16.2), (6.5, 16.5), (9.0, 16.7), (11.5, 16.9)): m.block((0, y, Zc + .66), (w, .22, 1.36), '#e6a56e', 0, bottom=True)
        for x in (-8.25, -4.1, 0, 4.1, 8.25): m.block((x, 5.6, Zc + .66), (.22, 11.8, 1.34), '#d98f58', 0)
        for x, y, c in ((-6.1, 7.7, '#6b5a5f'), (2.0, 5.2, '#7d5f58'), (6.0, 2.5, '#5f525c'), (-2.0, 10.2, '#6b5a5f')): m.panel((x, y, Zc + 1.25), (0, 0, -1), 1.2, 1.7, c, .02)
    for s in (-1, 1):
        nv = nrm((s, -.16, .78)); c = A(s * 4.86, 8.9, 7.6)
        if k < 2: m.lathe([(0, .62), (.22, .62), (.24, .40)], 7, WHT, c - nv * .1, nv); m.block(c + nv * .35 - A(0, 1.1, 0), (.26, 2.0, .3), DARKS, 0, rot=ry(s * .9), bottom=True); m.block(c + nv * .35 - A(0, 2.0, 0), (1.5, .32, .34), DARKS, 0, rot=ry(s * 1.0), bottom=True)
        streaks(m, -10, 2, 8.2, s * 8.42, s, 9, 40 + s, 'x', hi=3.4)
        for i in range(3): hole(m, (s * 8.36, 7.3, -9.5 + i * 3), (s, 0, 0))
    if k < 2: m.cyl((0, 11.6, 6), (0, 17.6, 6), .22, .12, 6 if k == 0 else 4, WHT); m.block((0, 15.6, 6), (2.6, .14, .14), WHT, 0, bottom=True); m.block((0, 12.1, 9.5), (2.2, 1.0, 1.4), '#7d9a8a', .1 if k == 0 else 0); [m.lathe([(11.6, .3), (12.3, .3), (12.35, .45), (12.5, .42)], 6, DARKS, (s * 2.6, 0, 2)) for s in (-1, 1)]
@thing('sb_stern', 3, 2600, shade=.5)
def _(m): # the tail with the bridge on top; the cut looks at the beach
    k = m.lod; n = (6, 4, 3)[k]; Zc = -6.; LV = [(-2.4, 3.2, 3.4, 1.5), (.6, 6.6, 6.4, 1.8), (3.0, 7.7, 8.6, 2.2), (3.45, 7.8, 8.9, 2.3), (7.6, 8.1, 10.4, 3.2), (9.4, 8.2, 10.9, 3.6)]; lv = []
    for y, w, ze, p in LV:
        side = [(w * (1 - .78 * (i / n) ** p), y, Zc + (ze - Zc) * (i / n) ** .9) for i in range(n + 1)]; lv.append(side + [(-x, yy, z) for x, yy, z in side[::-1]])
    hullbands(m, lv, [RED1, RED1, WLINE, NAVY, NAVY], Zc); deck = [(x, 9.4, z) for x, _, z in lv[-1]]; m.face(deck[::-1] if np.cross(np.array(deck[1]) - deck[0], np.array(deck[2]) - deck[0])[1] < 0 else deck, '#8fa58f')
    m.panel((0, 3.6, Zc + 1.0), (0, 0, -1), 15.4, 11.4, DARKS, 0, var=.01)
    if k < 2:
        for y, w in ((.9, 13.6), (3.8, 15.6), (6.6, 16.1), (9.2, 16.3)): m.block((0, y, Zc + .5), (w, .22, 1.04), '#e6a56e', 0, bottom=True)
        for x in (-7.8, -3.9, 0, 3.9, 7.8): m.block((x, 4.6, Zc + .5), (.22, 9.4, 1.02), '#d98f58', 0)
        m.lathe([(1.0, .5), (2.4, .5), (2.7, .2)], 6, BRONZE, (0, -.4, 6.4), (0, 0, 1)); [m.block((math.cos(a) * 1.25, -.4 + math.sin(a) * 1.25, 8.4), (2.1, .8, .16), BRONZE, 0, rot=rz(a) @ rx(.5), bottom=True) for a in (.4, 1.97, 3.54, 5.11)]; m.block((0, .3, 10.2), (.42, 5.0, 2.0), RED1, 0, bottom=True)
    # bridge: decks with rows of windows, wings, funnel, mast
    for i, (w, d, h, z) in enumerate(((13.4, 8.4, 2.6, .6), (12.2, 7.6, 2.5, .4), (12.2, 7.6, 2.5, .4), (12.2, 7.6, 2.5, .4))):
        y = 9.4 + sum((2.6, 2.5, 2.5, 2.5)[:i]); m.block((0, y + h / 2, z), (w, h, d), WHT, 0); m.block((0, y + h, z), (w + 1.2, .18, d + 1.4), '#e3ddce', 0, bottom=k < 2)
        if k < 2:
            for a in range(6):
                for s in (-1, 1): m.panel((-w / 2 + w * (a + .5) / 6, y + h * .55, z + s * d / 2), (0, 0, s), .85, .8, '#4f6f8c', .04, kind=GLASS)
            for a in range(3):
                for s in (-1, 1): m.panel((s * w / 2, y + h * .55, z - d / 3 + a * d / 3), (s, 0, 0), .85, .8, '#4f6f8c', .04, kind=GLASS)
    y = 19.5; m.block((0, y + 1.3, -.4), (15.6, 2.6, 4.6), WHT, 0); m.block((0, y + 2.7, -.4), (16.4, .22, 5.4), ORNG, 0, bottom=True); [m.panel((0, y + 1.5, -.4 + s * 2.3), (0, 0, s), 14.6, 1.05, '#3f5f7f', .05, kind=GLASS) for s in (-1, 1)]; m.block((0, y + 3.6, 2.6), (3.4, 5.0, 2.8), NAVY, .2 if k == 0 else 0, taper=(.86, .8)); m.block((0, y + 4.6, 2.6), (3.3, 1.0, 2.7), WLINE, 0, bottom=True); m.cyl((0, y + 2.6, -1.2), (0, y + 9.4, -1.2), .26, .12, 5, WHT); m.block((0, y + 7.2, -1.2), (4.2, .16, .2), WHT, 0, bottom=True); m.block((0, y + 8.1, -1.0), (2.2, .3, .3), ORNG, 0, bottom=True)
    if k == 0:
        for s in (-1, 1): lifeboat(m, s * 7.9, 13.2, 1.4, .46, 0); m.block((s * 7.6, 15.4, -.6), (1.9, .16, .16), WHT, 0, bottom=True); m.block((s * 7.6, 15.4, 3.4), (1.9, .16, .16), WHT, 0, bottom=True)
    streaks(m, -6, 6, 11.6, Zc + 2.4, -1, 8, 77, hi=2.0)
    for s in (-1, 1): streaks(m, -5, 5, 7.3, s * 8.1, s, 7, 78 + s, 'x', hi=3.2)
def lifeboat(m, x, y, z, s, yaw):
    """closed orange boat, 12 m long at size 1"""
    k = m.lod
    with m.at(x, y, z, yaw):
        e = lambda v, a, b: [(px * a * s, v * s, pz * b * s) for px, pz in ((0, 6), (.62, 4.6), (1, 2.2), (1, -2.6), (.86, -5.2), (-.86, -5.2), (-1, -2.6), (-1, 2.2), (-.62, 4.6))]
        m.loft([e(.35, .7, .82), e(1.2, 1.95, .95), e(2.15, 2.25, 1.0)], ORNG, (True, False)); m.loft([e(2.15, 2.32, 1.02), e(2.45, 2.32, 1.02)], WHT, (True, True)); m.loft([e(2.45, 2.0, .93), e(3.4, 1.72, .82), e(3.9, 1.0, .62)], '#ff9a52', (False, True))
        if k == 0:
            m.block((0, 4.05 * s, -2.9 * s), (1.5 * s, 1.0 * s, 1.5 * s), ORNG, .1 * s); [m.panel((sd * 1.88 * s, 2.95 * s, a * s), (sd, .33, 0), .95 * s, .5 * s, '#4f6f8c', .05 * s, kind=GLASS) for sd in (-1, 1) for a in (-2.2, -.6, 1.0, 2.6)]
@thing('sb_boat', 3, 800, shade=.45)
def _(m):
    lifeboat(m, 0, .18, 0, 1.0, 0)
    for z in (-3.2, 2.6): m.block((0, .35, z), (4.0, .9, .5), OLDW, 0); [m.block((s * 1.75, .85, z), (.5, 1.4, .5), OLDW, 0, rot=rz(s * .25)) for s in (-1, 1)] if m.lod < 2 else None
def sideplate(m, L, seed):
    """a piece of a ship's side set up as a wall, held by struts"""
    k = m.lod; q = random.Random(seed); n = max(2, round(L / 2)); w = L / n; hs = [q.uniform(4.45, 5.1) for _ in range(n)]
    for i in range(n if k < 2 else 1):
        x0, x1, H = (-L / 2 + w * i, -L / 2 + w * (i + 1), hs[i]) if k < 2 else (-L / 2, L / 2, 4.9); c = (x0 + x1) / 2
        m.block((c, .75, -.05), (x1 - x0, 2.3, .26), RED1, 0); m.block((c, 2.05, -.05), (x1 - x0, .30, .27), WLINE, 0); m.block((c, 2.2 + (H - 2.2) / 2, -.05), (x1 - x0, H - 2.2, .26), T0 if i % 2 else T1, 0, top='#e8ab76', kind=TINT)
    if k < 2:
        m.panel((0, 2.2, .09), (0, 0, 1), L - .1, 4.3, PRIM, .0, var=.01)
        for i in range(int(L / 1.2)): x = -L / 2 + .6 + i * 1.2; m.block((x, 2.2, .26), (.16, 4.4, .34), PRIM2 if i % 2 else '#e8a56c', 0)
        for y in (1.3, 3.2): m.block((0, y, .24), (L - .1, .14, .3), '#b86f42', 0, bottom=True)
        for x in ((-L * .3, L * .3) if L > 7 else (0,)): m.block((x, 1.35, .62), (.22, 3.4, .22), OLDW, 0, rot=rx(-.36), bottom=True)
    streaks(m, -L / 2 + .3, L / 2 - .3, 4.3, -.18, -1, int(L), seed + 3, hi=2.2); streaks(m, -L / 2 + .3, L / 2 - .3, 1.9, -.18, -1, int(L * .5), seed + 4, cols=('#a8432f', '#e07a58'), hi=1.2)
    for i in range(int(L / 3)): hole(m, (-L / 2 + 1.5 + i * 3, 3.35, -.18), (0, 0, -1), .30)
thing('sb_side12', 3, 900, shade=.42)(lambda m: sideplate(m, 12, 5)); thing('sb_side6', 3, 900, shade=.42)(lambda m: sideplate(m, 6, 9))
@thing('sb_cabin', 3, 900, shade=.48)
def _(m): # a piece of the crew's house, set down on timber
    k = m.lod; w, d = 9, 6.8; b = .12 if k == 0 else 0
    for x in (-3.2, 0, 3.2): m.block((x, .05, 0), (.6, .7, d + .5), OLDW, 0)
    m.block((0, 2.35, 0), (w, 3.9, d), WHT, b); m.block((0, .75, 0), (w + .06, .8, d + .06), T0, 0, kind=TINT); m.block((0, 4.38, 0), (w + .5, .22, d + .5), T0, b * .5, bottom=k < 2, kind=TINT)
    if k < 2:
        for s in (-1, 1):
            for x in (-3.3, -1.1, 1.1, 3.3):
                if s > 0 and x == 1.1: m.door((x, 1.95, d / 2), (0, 0, 1), .95, 2.0, fr='#d9d2c4', col=ORNG, step=False)
                else: hole(m, (x, 2.75, s * d / 2), (0, 0, s), .42)
            for z in (-1.9, 0, 1.9): m.panel((s * w / 2, 2.8, z), (s, 0, 0), 1.0, .85, '#4f6f8c', .05, kind=GLASS)
            streaks(m, -4, 4, 4.2, s * d / 2, s, 7, 90 + s, hi=2.0)
    if k == 0:
        for s in (-1, 1): m.tube([(-w / 2, 5.4, s * d / 2), (w / 2, 5.4, s * d / 2)], .05, 4, WHT); [m.cyl((x, 4.45, s * d / 2), (x, 5.4, s * d / 2), .045, .045, 3, WHT) for x in (-4.4, -2.2, 0, 2.2, 4.4)]
        m.lathe([(4.4, .4), (5.1, .36), (5.12, .62), (5.5, .5)], 7, '#e3ddce', (2.6, 0, -1.4)); m.lathe([(4.4, .4), (5.1, .36), (5.12, .62), (5.5, .5)], 7, '#e3ddce', (-1.6, 0, 1.2)); m.block((-3.0, 4.75, -1.6), (1.6, .6, 1.2), '#7d9a8a', .05)
@thing('sb_plates', 3, 520, shade=.40)
def _(m):
    q = random.Random(4); C = (RUST1, T0, PRIM, '#9fb0c2', T2, RUST2)
    for i in range(6 if m.lod < 2 else 2):
        h = 1.24 / (6 if m.lod < 2 else 2); y = h * (i + .5) + .02; c = C[i]; m.block((q.uniform(-.14, .14), y, q.uniform(-.10, .10)), (6 - .5 * q.random(), h * .72, 2.8 - .35 * q.random()), c, 0, rot=ry(q.uniform(-.05, .05)), bottom=True, kind=TINT if c in (T0, T2) else 0)
    if m.lod == 0: [m.block((x, .5, 0), (.22, 1.0, 2.5), OLDW, 0) for x in (-2.0, 0, 2.0)]; m.block((1.4, 1.36, .5), (1.6, .16, .9), RUST2, 0, rot=ry(.5), bottom=True)
@thing('sb_screw', 3, 700, shade=.36)
def _(m): # a ship's screw as tall as a car, lying in the sand
    k = m.lod; m.lathe([(-.2, 1.0), (.5, .95), (1.1, .72), (1.36, .3)], (9, 7, 5)[k], BRONZE, kind=0)
    for i in range(5):
        with m.at(yaw=i * 2 * PI / 5):
            P = [(.7, .55, -.35), (1.5, .75, -.95), (2.5, .85, -.85), (3.05, .62, -.1), (2.75, .32, .75), (1.7, .22, .85), (.75, .25, .45)]; m.out(P, '#f0bd6c', (1.7, -3, 0)); m.out([(x, y - .16, z) for x, y, z in P], '#a8763a', (1.7, 4, 0))
            if k < 2: [m.out([P[a], P[(a + 1) % 7], (P[(a + 1) % 7][0], P[(a + 1) % 7][1] - .16, P[(a + 1) % 7][2]), (P[a][0], P[a][1] - .16, P[a][2])], BRONZE, (1.7, .4, 0)) for a in range(7)]
@thing('sb_boiler', 3, 800, shade=.46)
def _(m):
    k = m.lod; n = (14, 9, 6)[k]; m.lathe([(-4.1, .7), (-3.85, 1.45), (-3.4, 1.8), (-1.4, 1.82), (-1.38, 1.9), (-1.1, 1.9), (-1.08, 1.82), (1.1, 1.82), (1.12, 1.9), (1.4, 1.9), (1.42, 1.82), (3.4, 1.8), (3.85, 1.45), (4.1, .7)] if k == 0 else [(-4.1, .7), (-3.4, 1.8), (3.4, 1.8), (4.1, .7)], n, T0, (0, 1.9, 0), (0, 0, 1), (True, True), kind=TINT)
    for z in (-2.5, 2.5): m.block((0, .35, z), (3.0, 1.3, .7), '#9c877f', .05 if k == 0 else 0)
    if k < 2: m.lathe([(3.6, .5), (4.15, .5), (4.2, .72), (4.35, .7)], 7, '#9fb0c2', (0, 0, .4)); m.cyl((.9, 3.5, -2.4), (.9, 4.5, -2.4), .18, .18, 5, RUST1); m.lathe([(4.12, .35), (4.4, .33)], 6, RUST2, (0, 1.9, 0), (0, 0, 1)); streaks(m, -3, 3, 2.6, 1.80, 1, 6, 95, 'x', hi=1.2); streaks(m, -3, 3, 2.6, -1.80, -1, 6, 96, 'x', hi=1.2)
@thing('sb_tin', 3, 600, shade=.30)
def _(m): # tin sheets on posts: anybody can drive through
    k = m.lod; q = random.Random(6); C = (T0, '#e3ddce', T1, RUST1, '#9fc4cf', T0); n = 6 if k < 2 else 2; w = 6 / n
    for i in range(n):
        h = q.uniform(2.25, 2.6); c = C[i]; kd = TINT if c in (T0, T1) else 0; x = -3 + w * (i + .5)
        if k == 0:
            for j in range(4): a = x - w / 2 + w * j / 4; b = a + w / 4; z0, z1 = (.05, -.05) if j % 2 else (-.05, .05); p = [(a, -.15, z0), (b, -.15, z1), (b, h, z1), (a, h, z0)]; m.face(p, c, kind=kd); m.face([(u, v, z - .03) for u, v, z in p][::-1], lit(c, -.12), kind=kd)
        else: m.block((x, h / 2 - .1, 0), (w, h + .2, .10), c, 0, kind=kd)
    if k < 2: [m.block((x, 1.1, -.14), (.14, 2.7, .14), OLDW, 0) for x in (-2.9, 0, 2.9)]; m.block((0, 1.9, -.13), (5.9, .14, .10), OLDW, 0, bottom=True); m.block((0, .7, -.13), (5.9, .14, .10), OLDW, 0, bottom=True)
@thing('sb_anchor', 3, 620, shade=.34)
def _(m):
    k = m.lod; C = '#5f6a7f'; m.block((0, .55, .1), (.42, .42, 2.7), C, .06 if k == 0 else 0, rot=rx(.16), bottom=True); m.block((0, .45, 1.35), (2.5, .5, .5), C, .08 if k == 0 else 0, bottom=True)
    for s in (-1, 1): m.prism([(1.4, .2), (.9, .55), (-.4, .95), (.2, .3)], s * 1.0 - .22, s * 1.0 + .22, C, 'x')
    if k < 2: m.lathe([(-.1, .42), (.1, .42)], 8, RUST1, (0, .75, -1.35), (1, 0, 0), (True, True)); q = random.Random(2); [m.lathe([(-.09, .28), (.09, .28)], 6, RUST2 if i % 2 else RUST1, (q.uniform(-1.2, 1.2), .15 + .12 * (i % 3), -1.0 + q.uniform(-.6, .5)), nrm((q.random() - .5, .4 + q.random(), q.random() - .5)), (True, True)) for i in range(12 if k == 0 else 5)]
@thing('sb_dhow', 3, 900, shade=.45)
def _(m): # the painted fishing boats of the coast
    k = m.lod; e = lambda v, a, z0, z1, n0: [(0, v + n0, z1), (a * .72, v + n0 * .3, z1 * .68), (a, v, z1 * .2), (a, v, z0 * .55), (a * .8, v + .15, z0), (-a * .8, v + .15, z0), (-a, v, z0 * .55), (-a, v, z1 * .2), (-a * .72, v + n0 * .3, z1 * .68)]
    R = [e(-.25, .5, -3.8, 4.2, .3), e(.7, 1.5, -4.6, 5.2, .5), e(1.25, 1.85, -4.9, 5.7, .75), e(1.5, 1.95, -5.0, 5.9, .85), e(2.0, 2.05, -5.1, 6.2, 1.05), e(2.25, 2.1, -5.15, 6.35, 1.15)]; cols = ['#7b503b', '#8d5f42', '#ffd257', T0, WHT]
    for i in range(5): m.loft([R[i], R[i + 1]], cols[i], (i == 0, False), kind=TINT if cols[i] == T0 else 0)
    inn = [(x * .9, y - .45, z * .95) for x, y, z in R[-1]]; m.loft([inn, [(x * 1.0, y + .45, z) for x, y, z in inn]], '#c9925f', (True, False)) if k < 2 else None; m.face([(x * .92, 1.9, z * .95) for x, y, z in R[-1]][::-1] if False else sorted([(x * .92, 1.85, z * .95) for x, y, z in R[-1]], key=lambda p: math.atan2(p[2], p[0]))[::-1], '#d9a86e')
    m.block((0, 2.75, -2.7), (2.3, 1.7, 2.4), T0, .08 if k == 0 else 0, kind=TINT); m.block((0, 3.68, -2.7), (2.8, .18, 3.0), '#ffd257', 0, bottom=True); m.cyl((0, 1.8, 1.0), (0, 6.6, .5), .12, .07, 5, OLDW)
    if k < 2:
        for s in (-1, 1): m.panel((s * 1.15, 2.9, -2.7), (s, 0, 0), 1.3, .7, '#4f6f8c', .05, kind=GLASS); m.panel((0, 2.9, -2.7 + s * 1.2), (0, 0, s), 1.4, .7, '#4f6f8c', .05, kind=GLASS)
        n = 5 if k == 0 else 2; [m.face(p, c) for i in range(n) for c, a, b in ((('#e8694e', '#ffd257', '#2fa79a', '#3f86c4', '#fff3dc')[i], i / n, (i + 1) / n),) for t0, t1 in (((a, b)),) for p in ([(0, 6.4 - 3.4 * t0, .5 + 5.2 * t0), (0, 6.0 - 3.4 * t0, .5 + 5.2 * t0 + .1), (0, 6.2 - 3.4 * t1, .5 + 5.2 * t1)], [(0, 6.2 - 3.4 * t1, .5 + 5.2 * t1), (0, 6.0 - 3.4 * t0, .5 + 5.2 * t0 + .1), (0, 6.4 - 3.4 * t0, .5 + 5.2 * t0)])]
@thing('sb_crane', 3, 2400, shade=.46)
def _(m): # crawler crane: the landmark of the cutting yard
    k = m.lod; Y, D = '#ffc23f', '#e29a24'
    for s in (-1, 1): m.prism([(-3.2, .25), (-2.7, -.1), (2.7, -.1), (3.2, .25), (3.2, .8), (2.7, 1.2), (-2.7, 1.2), (-3.2, .8)], s * 1.75 - .45, s * 1.75 + .45, TYRE, 'x')
    m.block((0, 1.15, 0), (2.8, .7, 3.4), '#5d6480', 0); m.lathe([(1.4, 1.2), (1.7, 1.2)], 8, '#5d6480'); m.block((0, 2.75, -1.0), (3.4, 2.1, 4.8), Y, .12 if k == 0 else 0, bottom=k == 0); m.block((-1.35, 2.75, 2.0), (1.25, 2.0, 1.5), Y, .1 if k == 0 else 0); m.panel((-1.35, 3.0, 2.75), (0, 0, 1), 1.0, 1.1, '#4f6f8c', .05, kind=GLASS); m.panel((-1.98, 3.0, 2.0), (-1, 0, 0), 1.1, 1.1, '#4f6f8c', .05, kind=GLASS); m.block((0, 2.4, -3.7), (3.5, 1.7, .8), D, .08 if k == 0 else 0)
    a0, a1 = A(.35, 2.6, 1.3), A(.35, 25, 9.6); d = nrm(a1 - a0); f = frame(d); n = 11 if k == 0 else 5; w = lambda t: .30 + .45 * math.sin(min(1, t * 4) * PI / 2) * (1 if t < .85 else (1 - t) / .15 * .7 + .3)
    for sx in (-1, 1):
        for sy in (-1, 1): m.tube([a0 + (a1 - a0) * t + f[:, 0] * sx * w(t) + f[:, 1] * sy * w(t) for t in np.linspace(0, 1, 5 if k < 2 else 2)], .075 if k < 2 else .12, 4 if k == 0 else 3, Y)
    if k < 2:
        for i in range(n):
            t0, t1 = i / n, (i + 1) / n
            for (s0, s1, e) in ((-1, 1, 0), (1, -1, 0)) if k == 0 else (((-1, 1, 0),)):
                for sy in (-1, 1): m.tube([a0 + (a1 - a0) * t0 + f[:, 0] * s0 * w(t0) + f[:, 1] * sy * w(t0), a0 + (a1 - a0) * t1 + f[:, 0] * s1 * w(t1) + f[:, 1] * sy * w(t1)], .045, 3, D)
    m.tube([(.35, 24.8, 9.8), (.35, 8.6, 9.8)], .05, 3, DARKS); m.block((.35, 8.3, 9.8), (.6, .9, .4), '#e8694e', 0, bottom=True); m.tube([(.35, 7.9, 9.8), (-1.4, 5.9, 9.8)], .035, 3, DARKS); m.tube([(.35, 7.9, 9.8), (2.1, 5.9, 9.8)], .035, 3, DARKS); m.block((.35, 5.0, 9.8), (4.2, 1.9, .24), RUST1, 0, bottom=True); m.tube([(.9, 3.6, -3.0), (.35, 24.6, 9.3)], .045, 3, DARKS); m.tube([(-.4, 3.6, -3.0), (.35, 24.6, 9.3)], .045, 3, DARKS)
@thing('sb_buoy', 2, 700, shade=0)
def _(m): m.lathe([(-.5, .3), (-.1, .62), (.5, .62), (.95, .3)], 8 if m.lod == 0 else 5, ORNG); m.lathe([(.05, .64), (.32, .64)], 8 if m.lod == 0 else 5, WHT, cap=(False, False)); m.cyl((0, .9, 0), (0, 1.9, 0), .05, .04, 4, DARKS); m.block((.24, 1.7, 0), (.5, .34, .04), '#e8694e', 0, bottom=True)
@thing('sb_hut', 3, 900, shade=.4)
def _(m):
    k = m.lod; m.block((0, 1.35, 0), (6.4, 3.1, 4.4), '#e8d9b8', 0); m.gable(6.4, 4.4, 2.9, 3.7, '#6fa3b5', over=.5, th=.12, rows=2, edge='#d8e6e8'); m.gwall(3.2, 4.4, 2.9, 3.7, '#e8d9b8')
    if k < 2: m.door((-1.6, 1.15, 2.2), (0, 0, 1), 1.0, 2.0, col='#4b8c8a', step=False); m.window((1.2, 1.5, 2.2), (0, 0, 1), 1.0, .9, sill=False); m.window((0, 1.5, -2.2), (0, 0, -1), 1.0, .9, sill=False)

# ================================================================================================ marble quarry
MB, MB2, MB3, MB4, VEIN, CUT = '#f7f3ec', '#eae6e2', '#dcdade', '#c6c8d2', '#c3c9d8', '#fffdf8'
def marble(m, c, size, seed, yaw=0., grooves=True, sign=None, top=None, lean=0.):
    """a sawn block: smooth on some sides, drill marks on others, a vein or two, a broken corner"""
    k = m.lod; q = random.Random(seed); w, h, d = size
    with m.at(*c, yaw):
        with m.at(R=rz(lean)):
            b = min(.22, h * .12) if k == 0 else 0; m.block((0, h / 2 - .15, 0), (w, h + .3, d), ('#fbfbfb', '#f1f1f3', '#f7f6f6')[seed % 3], b, top='#ffffff' if top is None else top, edge=.30, kind=TINT)
            if k > 1: return
            for s in (-1, 1):
                if grooves and k == 0: # half pipes left by the drill
                    for i in range(int(w / .55)):
                        if q.random() < .72: x = -w / 2 + .4 + i * .55; hh = h * q.uniform(.45, .92); m.panel((x, h - hh / 2 - .12, s * d / 2), (0, 0, s), .10, hh, MB4, .02, var=.01)
                for ax in (0, 1): # veins
                    if q.random() < .75:
                        L_, z_ = (w, d / 2) if ax == 0 else (d, w / 2); a, y0 = q.uniform(-.4, .1) * L_, q.uniform(.15, .6) * h; P = [(a + (i - 0) * L_ * .16, min(h * .9, max(.1, y0 + i * h * .13 + q.uniform(-.12, .12)))) for i in range(4)]; P = [p for p in P if abs(p[0]) < L_ / 2 - .1]
                        for (x0, y0_), (x1, y1_) in zip(P[:-1], P[1:]):
                            t = .07; f = [(x0, y0_ - t), (x1, y1_ - t), (x1, y1_ + t), (x0, y0_ + t)]; p = [(u, v, s * (z_ + .025)) for u, v in f] if ax == 0 else [(s * (z_ + .025), v, -u * s) for u, v in f]; n_ = np.cross(np.array(p[1]) - p[0], np.array(p[2]) - p[0]); m.face(p if n_[2 if ax == 0 else 0] * s > 0 else p[::-1], VEIN, var=.02)
            if sign: # numbers painted by the workers
                x, y, col = sign
                for s in (-1, 1):
                    for (a, b_, ww, hh) in {0: ((-.42, 0, .16, 1.0), (.10, .42, .5, .16), (.10, 0, .5, .16), (.10, -.42, .5, .16), (.27, .2, .16, .5), (-.07, -.2, .16, .5)), 1: ((0, .42, .62, .16), (.23, -.05, .16, .95)), 2: ((-.23, 0, .16, 1.0), (.23, 0, .16, 1.0), (0, .42, .62, .16), (0, 0, .62, .16)), 3: ((-.2, 0, .16, 1.0), (.2, 0, .16, 1.0), (0, .0, .9, .16))}[seed % 4]: m.panel((x + a * s, y + b_, s * d / 2), (0, 0, s), ww, hh, col, .035, var=.01)
def chips(m, x, z, R, n, seed, big=.5): rubble(m, x, z, R, n, (MB, MB2, MB3, CUT), seed, big)
@thing('qr_big', 3, 900, shade=.48)
def _(m): marble(m, (0, 0, 0), (6.8, 4.9, 5.2), 4, sign=(1.6, 2.9, '#e0503f')); chips(m, 3.0, 2.6, 1.0, 6, 2, .45); chips(m, -2.8, -2.6, .9, 5, 3, .4)
@thing('qr_mid', 3, 800, shade=.46)
def _(m): marble(m, (0, 0, 0), (5.6, 3.5, 3.8), 9, sign=(-1.2, 1.9, '#3f86c4')); chips(m, -2.5, 1.9, .8, 5, 4, .4)
@thing('qr_low', 3, 600, shade=.40)
def _(m): marble(m, (-1.0, 0, 0), (3.9, 1.3, 2.6), 3, .03); marble(m, (2.05, 0, .1), (1.9, 1.08, 2.3), 4, -.08); chips(m, 1.2, 1.3, .7, 5, 5, .35)
@thing('qr_stack', 3, 1100, shade=.5)
def _(m): marble(m, (0, 0, 0), (6.8, 3.6, 5.2), 5); m.block((-1.6, 3.62, 0), (.3, .22, 4.4), OLDW, 0); m.block((1.7, 3.62, 0), (.3, .22, 4.4), OLDW, 0); marble(m, (.25, 3.72, -.1), (5.6, 2.95, 4.3), 6, .10, sign=(-1.0, 1.7, '#e0503f'))
@thing('qr_wall', 3, 900, shade=.46)
def _(m):
    q = random.Random(7); x = -6
    for i, w in enumerate((3.1, 2.6, 3.4, 2.9)): marble(m, (x + w / 2, 0, q.uniform(-.06, .06)), (w - .06, (3.62, 3.3, 3.7, 3.45)[i], 2.0), 10 + i); x += w
@thing('qr_wall6', 3, 900, shade=.46)
def _(m): marble(m, (-1.5, 0, 0), (2.94, 3.6, 2.0), 15); marble(m, (1.5, 0, .05), (2.94, 3.3, 2.0), 16)
@thing('qr_slabs', 3, 700, shade=.36)
def _(m): # polished slabs leaning in a rack: they shatter
    k = m.lod; C = ('#ffe9d2', '#e9f2f4', '#f9dfd8', '#eef0dd', '#dfe9f4', '#fff6e4')
    for x in (-2.6, 0, 2.6): m.block((x, .12, 0), (.2, .3, 1.5), OLDW, 0); m.block((x, 1.25, 0), (.16, 2.6, .16), OLDW, 0)
    m.block((0, 2.45, 0), (5.6, .14, .14), OLDW, 0, bottom=True)
    for s in (-1, 1):
        for i in range(3 if k < 2 else 1): m.block((-.1 + .12 * i, 1.32, s * (.24 + i * .15)), (5.7 - .35 * i, 2.35 - .12 * i, .09 if k < 2 else .3), C[(i + (0 if s > 0 else 3)) % 6], 0, rot=rx(s * -.10), bottom=True)
        if k < 2: m.panel((1.0, 1.5, s * .70), (0, .10, s), .07, 1.9, VEIN, .0); m.panel((-.9, 1.2, s * .72), (0, .10, s), 1.7, .07, VEIN, .0)
@thing('qr_kerb', 3, 520, shade=.34)
def _(m):
    q = random.Random(9); x = -3
    for i, w in enumerate((1.5, 1.9, 1.2, 1.4)): marble(m, (x + w / 2, 0, q.uniform(-.05, .05)), (w - .05, (1.05, .95, 1.1, 1.0)[i], .9), 20 + i, grooves=False); x += w
@thing('qr_pile', 3, 520, shade=.36)
def _(m): m.blob((0, .05, 0), (2.4, .95, 2.0), MB3, MB4, 1, .14, flat=.4, soft=.15); chips(m, 0, 0, 2.4, 34, 11, .85)
def lattice(m, a, b, w0, w1, n, col, r=.07):
    a, b = A(*a), A(*b); f = frame(b - a); w = lambda t: w0 + (w1 - w0) * t
    for sx in (-1, 1):
        for sy in (-1, 1): m.tube([a + f[:, 0] * sx * w0 + f[:, 1] * sy * w0, b + f[:, 0] * sx * w1 + f[:, 1] * sy * w1], r, 4 if m.lod == 0 else 3, col)
    for i in range(n if m.lod == 0 else n // 2 if m.lod == 1 else 0):
        N_ = n if m.lod == 0 else n // 2; t0, t1 = i / N_, (i + 1) / N_; p0, p1 = a + (b - a) * t0, a + (b - a) * t1
        for q in (0, 1):
            for s in (-1, 1): g = 1 if i % 2 else -1; u, v = f[:, q], f[:, 1 - q]; m.tube([p0 + u * s * w(t0) + v * g * w(t0), p1 + u * s * w(t1) - v * g * w(t1)], r * .6, 3, lit(col, -.08))
@thing('qr_derrick', 3, 2600, shade=.3)
def _(m): # the old mast crane that lifted every block out of this hole
    k = m.lod; C = '#e8694e'; m.block((0, .3, 0), (3.4, 1.6, 3.4), MB3, .1 if k == 0 else 0); lattice(m, (0, 1, 0), (0, 25, 0), .55, .42, 14, C); lattice(m, (.6, 2.4, .6), (12.5, 17.5, 9.5), .40, .28, 12, '#ffc23f', .06); m.block((0, 25.3, 0), (1.5, .6, 1.5), C, 0, bottom=True)
    for a in (2.0, 3.6, 5.2): m.tube([(0, 25.4, 0), (math.cos(a) * 24, .2, math.sin(a) * 24)], .045, 3, DARKS)
    m.tube([(0, 25.2, 0), (12.5, 17.7, 9.5)], .045, 3, DARKS); m.tube([(12.5, 17.4, 9.5), (12.5, 9.4, 9.5)], .05, 3, DARKS); m.block((12.5, 9.1, 9.5), (.5, .7, .4), C, 0, bottom=True); [m.tube([(12.5, 8.8, 9.5), (12.5 + x, 7.3, 9.5 + z)], .035, 3, DARKS) for x in (-1.2, 1.2) for z in (-.8, .8)]; m.block((12.5, 6.2, 9.5), (3.4, 2.2, 2.2), MB, .1 if k == 0 else 0, bottom=True); m.block((-1.6, 1.6, -1.4), (2.4, 2.2, 2.2), '#e9d9b8', .06 if k == 0 else 0); m.hip(2.4, 2.2, 2.7, 3.4, '#6fa3b5', over=.3, th=.12)
@thing('qr_digger', 3, 900, shade=.46)
def _(m): # excavator: boom up, bucket hanging
    k = m.lod; Y, D = T0, T1; kw = dict(kind=TINT); b = .10 if k == 0 else 0
    for s in (-1, 1): m.prism([(-2.3, .2), (-1.9, -.1), (1.9, -.1), (2.3, .2), (2.3, .6), (1.9, .95), (-1.9, .95), (-2.3, .6)], s * 1.3 - .32, s * 1.3 + .32, TYRE, 'x')
    m.block((0, .95, 0), (1.9, .5, 2.2), '#5d6480', 0); m.block((.1, 2.0, -.8), (3.0, 1.5, 3.4), Y, b, bottom=k == 0, **kw); m.block((-.95, 2.55, 1.15), (1.15, 1.9, 1.5), Y, b, **kw); m.panel((-.95, 2.75, 1.9), (0, 0, 1), .95, 1.2, '#4f6f8c', .05, kind=GLASS); m.panel((-1.53, 2.75, 1.15), (-1, 0, 0), 1.2, 1.1, '#4f6f8c', .05, kind=GLASS); m.block((.1, 1.95, -2.65), (2.9, 1.3, .6), '#5d6480', b)
    m.prism([(.6, 1.6), (1.3, 1.4), (3.0, 4.9), (4.6, 5.6), (4.6, 6.1), (2.7, 5.7)], .35, .85, Y, 'x', **kw); m.prism([(4.3, 6.3), (4.9, 6.1), (5.6, 3.3), (5.2, 3.2)], .4, .8, D, 'x', **kw); m.prism([(5.0, 3.4), (5.9, 3.3), (6.0, 2.5), (5.0, 1.95), (4.5, 2.5)], .0, 1.2, '#8494a8', 'x'); 
    if k < 2: m.cyl((.6, 2.4, 1.3), (.6, 4.6, 2.5), .10, .08, 5, '#c9d2de'); m.cyl((.6, 6.3, 3.0), (.6, 6.4, 4.4), .10, .08, 5, '#c9d2de'); m.cyl((.9, 2.7, -1.4), (.9, 3.5, -1.4), .09, .09, 5, DARKS)
@thing('qr_dumper', 3, 900, shade=.46)
def _(m): # dump truck with a block on its back
    k = m.lod; kw = dict(kind=TINT); b = .10 if k == 0 else 0; m.block((0, 1.15, -.1), (1.5, .5, 7.4), '#5d6480', 0, bottom=True)
    m.block((0, 1.55, 3.0), (2.9, 1.3, 1.9), T0, b, bottom=k == 0, **kw); m.block((-.55, 2.75, 2.7), (1.7, 1.3, 1.5), T0, b, taper=(.92, .85), **kw); m.panel((-.55, 2.85, 3.42), (0, .1, 1), 1.4, .85, '#4f6f8c', .06, kind=GLASS); m.panel((-1.42, 2.85, 2.7), (-1, 0, 0), 1.0, .8, '#4f6f8c', .05, kind=GLASS); m.panel((0, 1.55, 3.96), (0, 0, 1), 1.7, .7, DARKS, .04)
    m.prism([(-3.9, 1.65), (1.6, 1.45), (1.9, 3.2), (3.4, 3.45), (3.4, 3.6), (1.7, 3.5), (1.3, 1.9), (-3.8, 2.0)], -1.6, 1.6, T1, 'x', **kw); [m.prism([(-3.9, 1.7), (1.5, 1.5), (1.8, 3.2), (-3.6, 2.9)], s * 1.6 - .1, s * 1.6 + .1, T0, 'x', **kw) for s in (-1, 1)]; marble(m, (0, 1.95, -1.4), (2.5, 1.7, 3.2), 31)
    for s in (-1, 1): [wheel(m, s * 1.45, .85, z, .88, .62, hub='#ffd98a', side=s) for z in (2.6, -1.2, -3.1)]
@thing('qr_hut', 3, 900, shade=.45)
def _(m):
    k = m.lod; m.block((0, .1, 0), (5.4, .5, 3.8), MB3, 0); m.block((0, 1.65, 0), (5.2, 2.7, 3.6), T0, .08 if k == 0 else 0, kind=TINT); m.block((0, 3.05, 0), (5.7, .20, 4.1), '#f3efe9', 0, bottom=k < 2)
    if k < 2: m.door((-1.5, 1.4, 1.8), (0, 0, 1), .95, 2.0, col='#4b8c8a', step=False); m.window((.9, 1.75, 1.8), (0, 0, 1), 1.5, 1.0, cross=False, sill=False); m.window((0, 1.75, -1.8), (0, 0, -1), 1.5, 1.0, cross=False, sill=False); m.window((2.6, 1.75, 0), (1, 0, 0), 1.2, 1.0, cross=False, sill=False); m.block((1.5, 3.3, -.6), (1.1, .5, .8), '#c9d2de', 0)
@thing('qr_drums', 2, 420, shade=.32)
def _(m): [m.lathe([(0, .30), (.88, .30)], 8 if m.lod == 0 else 5, c, (x, .0, z)) for x, z, c in ((0, 0, '#3f86c4'), (.66, .1, '#ffc23f'), (.3, .6, '#3f86c4'), (-.5, .55, '#e8694e'))]
