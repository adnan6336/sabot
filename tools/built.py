"""houses, walls, vehicles, machines: everything people have put there"""
from nature import *
CREAM, STONE, STONE2, WOOD, WOOD2, DARKW, STEEL, STEEL2, RUST, CONC, CONC2, MUD, MUD2, WHITE, TYRE = '#f6ead4', '#b7afa9', '#9e989b', '#b98457', '#a06d48', '#7b503b', '#a9b6c4', '#8494a8', '#c4714d', '#d3cdc6', '#b9b4b3', '#eebd8b', '#dfa474', '#fbf6ec', '#454350'
T0, T1, T2 = '#ffffff', '#dcdcdc', '#b4b4b4'   # shades of whatever paint the thing got
ROOF, ROOF2, SLATE = '#dc6f4c', '#c95f49', '#6582a8'
def beams(m, x0, x1, y0, y1, z, nv, n, col=DARKW, th=.17, brace=True):
    """timber frame on a wall that faces nv (z or x direction); x runs along the wall"""
    if m.lod: return
    nv = nrm(nv); u = nrm(np.cross((0, 1, 0), nv)); P = lambda a, y: u * a + A(0, y, 0) + nv * z; W = x1 - x0
    for y in (y0 + th / 2, (y0 + y1) / 2, y1 - th / 2): m.panel(P((x0 + x1) / 2, y), nv, W, th, col, .05)
    for i in range(n + 1): m.panel(P(x0 + th / 2 + (W - th) * i / n, (y0 + y1) / 2), nv, th, y1 - y0, col, .045)
    if brace:
        for s, i in ((1, 0), (-1, n - 1)):
            a, b = P(x0 + W * (i + (0 if s > 0 else 1)) / n, y0 + th), P(x0 + W * (i + (1 if s > 0 else 0)) / n, (y0 + y1) / 2); d = nrm(b - a); e = np.cross(nv, d) * th * .45; o = nv * .055; q = [a + e + o, a - e + o, b - e + o, b + e + o]; m.face(q if np.cross(q[1] - q[0], q[2] - q[0]) @ nv > 0 else q[::-1], col)
def flowerbox(m, c, nv, w):
    if m.lod: return
    nv = nrm(nv); u = nrm(np.cross((0, 1, 0), nv)); c = A(*c); R = np.stack([u, A(0, 1, 0), nv], 1); m.block(c + nv * .16, (w, .20, .26), WOOD2, 0, rot=R, bottom=True)
    for i in range(4): q = c + u * (-w / 2 + w * (i + .5) / 4) + nv * .17 + A(0, .15, 0); m.blob(q, (.15, .13, .13), ('#ff8fa3', '#ffd76a', '#ffffff', '#ff7f6b')[(i + int(c[0] * 3)) % 4], '#5fa05a', -1, .1)
def chimney(m, x, y, z, h, col='#c9694f', s=.8):
    m.block((x, y + h / 2, z), (s, h, s), col, .0 if m.lod else .05); m.block((x, y + h + .07, z), (s + .24, .18, s + .24), '#e8ddcf', 0, bottom=True)
    if m.lod == 0: m.cyl((x, y + h + .15, z), (x, y + h + .55, z), .17, .14, 5, '#a9553f')
def house(m, w, d, h, wall, roof, fl, seed, timber=True, shut='#5f9a6b', door='#4b8c8a', base=STONE, pk=None, hipped=False):
    x, z = w / 2, d / 2; pk = h + d * .50 if pk is None else pk; k = m.lod; q = random.Random(seed); kw = dict(kind=TINT) if wall is None else {}; wl = T0 if wall is None else wall
    m.block((0, h / 2 - .3, 0), (w, h + .6, d), wl, 0, **kw); m.block((0, .12, 0), (w + .22, 1.0, d + .22), base, 0 if k else .07)
    if not hipped: m.gwall(x, d, h, pk, wl, tri=True) if wall is not None else [m.out([(s * x, h, -z), (s * x, h, z), (s * x, pk, 0)], wl, (0, h, 0), kind=TINT) for s in (-1, 1)]
    (m.hip if hipped else m.gable)(w, d, h, pk, roof, **({} if hipped else dict(rows=3)))
    n = max(2, int(w / 2.7)); fh = (h - .55) / fl
    for f in range(fl):
        y = .62 + fh * f + fh * .52
        if timber and f and k == 0:
            for s in (-1, 1): beams(m, -x, x, .62 + fh * f, h, z, (0, 0, s), n * 2); beams(m, -z, z, .62 + fh * f, h, x, (s, 0, 0), 4)
        for i in range(n):
            a = -x + w * (i + .5) / n; isd = f == 0 and i == n // 2
            for s in (-1, 1):
                if isd and s > 0: m.door((a, 1.66, z), (0, 0, 1), 1.15, 2.05, col=door); continue
                if k and (i + f) % 2 and k > 1: continue
                m.window((a, y, s * z), (0, 0, s), .92, 1.12, shut=shut if not (timber and f) else None); 
                if f and s > 0: flowerbox(m, (a, y - .78, s * z), (0, 0, s), 1.25)
        for a in (-d * .24, d * .24):
            for s in (-1, 1): m.window((s * x, y, a), (s, 0, 0), .86, 1.08, shut=shut if not (timber and f) else None)
    if not hipped:
        if timber and k == 0:
            for s in (-1, 1):
                nv = A(s, 0, 0); m.panel((s * x, (h + pk) / 2 - .1, 0), nv, .17, pk - h - .4, DARKW, .05)
                for t in (-1, 1): a, b = A(s * x, h + .1, t * z * .55), A(s * x, h + (pk - h) * .55, t * .05); dd = nrm(b - a); e = np.cross(nv, dd) * .08; g = [a + e, a - e, b - e, b + e]; g = [p + nv * .055 for p in g]; m.face(g if np.cross(g[1] - g[0], g[2] - g[0]) @ nv > 0 else g[::-1], DARKW)
        for s in (-1, 1): m.window((s * x, h + (pk - h) * .34, 0), (s, 0, 0), .8, .9)
    chimney(m, w * .27, pk - 1.5, -d * .16, 2.3)
    if k == 0 and not hipped: # a dormer looks out over the door
        a = -w * .18; y = h + (pk - h) * .30; zz = z * .60
        with m.at(a, y, zz): m.block((0, .55, 0), (1.5, 1.3, 1.5), wl, 0, **kw); m.window((0, .62, .75), (0, 0, 1), .75, .8, sill=False); m.lod = 1; m.gable(1.5, 1.7, 1.15, 1.75, roof, over=.18, th=.13, along='z'); m.lod = 0
thing('farm_a', 3, 1100, shade=.5)(lambda m: house(m, 11, 7.5, 5.3, '#f8ecd2', ROOF, 2, 1))
thing('farm_b', 3, 1100, shade=.5)(lambda m: house(m, 9, 7, 5.5, None, ROOF2, 2, 2, timber=False, shut='#fbf4e6', door='#8a5a44'))
thing('town_a', 3, 1100, shade=.5)(lambda m: house(m, 10, 9, 8.1, '#fbdcc4', SLATE, 3, 3, shut='#d96f58', door='#3f6f9a', hipped=False, pk=11.6))
@thing('barn', 3, 1100, shade=.5)
def _(m):
    w, d, h, pk = 14, 9, 4.6, 8.4; x, z = w / 2, d / 2; C = '#cf5a48'; k = m.lod; m.block((0, h / 2 - .3, 0), (w, h + .6, d), C, 0); m.gwall(x, d, h, pk, C); m.block((0, .1, 0), (w + .22, .85, d + .22), STONE, 0 if k else .06); m.gable(w, d, h, pk, '#8a94ab', over=.65, th=.24, rows=3, edge='#f6ead4')
    if k < 2: m.panel((0, 2.05, z), (0, 0, 1), 4.3, 4.0, WHITE, .05); m.panel((0, 2.0, z), (0, 0, 1), 3.8, 3.7, '#a8412f', .09)
    if k == 0:
        for s in (-1, 1):
            a, b = A(0, .2, z), A(s * 1.86, 3.8, z); 
            for p, q in ((A(s * .06, .25, z), A(s * 1.82, 3.75, z)), (A(s * 1.82, .25, z), A(s * .06, 3.75, z))): dd = nrm(q - p); e = np.cross((0, 0, 1), dd) * .09; g = [t + A(0, 0, .13) for t in (p + e, p - e, q - e, q + e)]; m.face(g if np.cross(g[1] - g[0], g[2] - g[0])[2] > 0 else g[::-1], WHITE)
            m.panel((s * .08, 2, z), (0, 0, 1), .12, 3.7, WHITE, .12)
        for s in (-1, 1):
            for y in np.arange(.9, h, .92): m.panel((s * x, y, 0), (s, 0, 0), d, .05, '#b94c3c', .03); 
        for s in (-1, 1): m.panel((s * x, 5.9, 0), (s, 0, 0), 1.7, 1.7, WHITE, .05); m.panel((s * x, 5.9, 0), (s, 0, 0), 1.35, 1.35, '#6b3a34', .08)
        for s in (-1, 1): [m.block((s * x, h / 2 + .2, t * z), (.26, h, .26), WHITE, 0) for t in (-1, 1)]
        m.lathe([(0, .55), (.7, .55), (.75, .85), (1.35, .05)], 6, '#f6ead4', (3.2, pk + .1, 0)); 
    for q in (-4.7, 4.7): m.window((q, 2.6, z), (0, 0, 1), 1.0, 1.0); m.window((q, 2.6, -z), (0, 0, -1), 1.0, 1.0)
@thing('clocktower', 3, 1600, shade=.5)
def _(m):
    k = m.lod; W = '#f4e3c6'; m.block((0, .3, 0), (6.0, 1.6, 6.0), STONE, .12); m.block((0, 6.2, 0), (5.1, 12.8, 5.1), W, .22 if k < 2 else 0)
    for y in (4.5, 9.0): m.block((0, y, 0), (5.5, .34, 5.5), '#d8a27a', 0, bottom=True)
    m.block((0, 12.9, 0), (6.1, .55, 6.1), '#d8a27a', .10, bottom=True); m.hip(5.1, 5.1, 13.15, 19.6, SLATE, over=.55, th=.25, ridge=0)
    m.cyl((0, 19.4, 0), (0, 21.4, 0), .07, .04, 3, '#f3cf6a', kind=PLAIN); 
    if k == 0: m.blob((0, 20.3, 0), .22, '#ffe08a', '#d9a53c', 0, 0); m.face([(0, 20.8, 0), (1.0, 21.0, 0), (0, 21.3, 0)], '#f3cf6a'); m.face([(0, 21.3, 0), (1.0, 21.0, 0), (0, 20.8, 0)], '#f3cf6a')
    for a in range(4):
        v = A(math.sin(a * PI / 2), 0, math.cos(a * PI / 2)); u = nrm(np.cross((0, 1, 0), v)); n = 12 if k == 0 else 8; ring = lambda r, o: [v * (2.55 + o) + A(0, 11.0, 0) + (u * math.cos(t) + A(0, 1, 0) * math.sin(t)) * r for t in np.arange(n) * 2 * PI / n]
        m.face(ring(1.42, .05), '#b9764f'); m.face(ring(1.2, .09), '#fffaf0', kind=GLOW if False else PLAIN)
        if k == 0:
            for t, L, w in ((.9, .78, .10), (2.3, 1.0, .07)): e = u * math.cos(t) + A(0, 1, 0) * math.sin(t); s = np.cross(v, e) * w; c = v * 2.68 + A(0, 11.0, 0); m.face([c - s, c + e * L, c + s] if np.cross(e * L + s, s * 2) @ v > 0 else [c + s, c + e * L, c - s], '#4a3f4a')
            for t in range(12): e = u * math.cos(t * PI / 6) + A(0, 1, 0) * math.sin(t * PI / 6); m.panel(v * 2.55 + A(0, 11, 0) + e * 1.02, v, .10, .10, '#4a3f4a', .11)
        m.window(v * 2.55 + A(0, 6.9, 0), v, .9, 1.7); 
        if a: m.window(v * 2.55 + A(0, 2.7, 0), v, .8, 1.2)
    m.door((0, 2.0, 2.55), (0, 0, 1), 1.7, 2.8, col='#8a4f3a')

def ragged(m, a, b, th, H, col, seed, lo=.35, seg=1.15, top=None, holes=(), kind=0):
    """what is left of a wall: one sheet with a stepped edge, some stones showing, windows as holes"""
    q = random.Random(seed); a, b = A(*a), A(*b); L = np.linalg.norm(b - a); u = (b - a) / L; k = max(3, int(L / seg / (1 if m.lod == 0 else 1.6))); R = np.stack([u, A(0, 1, 0), np.cross(u, (0, 1, 0))], 1); v0 = m.var; top = top if top is not None else lit(col, .2); hs = []
    for i in range(k): e = abs((i + .5) / k - .5) * 2; hs.append(round(H * min(1, lo + (1 - lo) * (e ** 1.6 * .8 + q.random() * .45)) / .28) * .28)
    m.var = 0
    for i in range(k):
        t = (i + .5) / k; h = hs[i]; w = L / k; c = a + u * L * t; hole = m.lod < 2 and any(abs(t * L - x) < w * .5 for x in holes) and h > 2.6
        if hole: m.block(c + A(0, .42, 0), (w + .004, 1.44, th), col, 0, rot=R, top=top, kind=kind); m.block(c + A(0, (2.35 + h) / 2, 0), (w + .004, h - 2.35, th), col, 0, rot=R, bottom=True, top=top, kind=kind)
        else: m.block(c + A(0, h / 2 - .3, 0), (w + .004, h + .6, th), col, 0, rot=R, top=top, kind=kind)
    if m.lod == 0:
        m.var = .03
        for i in range(int(L * H / 5)):
            t = q.random() * (L - .8) + .4; h = hs[min(k - 1, int(t / L * k))]; y = q.random() * (h - .35) + .12
            if any(abs(t - x) < .9 for x in holes) and y > .8: continue
            s = 1 if i % 2 else -1; m.block(a + u * t + A(0, y, 0) + R[:, 2] * s * th * .5, (.34 + .34 * q.random(), .17 + .08 * q.random(), .07), lit(col, (-.10, .14, -.04)[i % 3]), 0, rot=R, bottom=True, kind=kind)
    m.var = v0
def rubble(m, x, z, R, n, cols, seed, big=.55):
    q = random.Random(seed)
    for i in range(n if m.lod == 0 else n // 3):
        a, r = q.random() * 6.28, R * math.sqrt(q.random()); s = big * q.uniform(.45, 1.1) * (1.15 - r / R * .6) * (1 if m.lod == 0 else 1.5); M_ = ry(q.random() * 6) @ rx(q.random() * 1.2 - .6) @ rz(q.random() * 1.2 - .6); m.block((x + math.sin(a) * r, s * .16, z + math.cos(a) * r), (s, s * q.uniform(.45, .8), s * q.uniform(.7, 1.2)), cols[i % len(cols)], 0, rot=M_, taper=(q.uniform(.75, 1), q.uniform(.75, 1)))
@thing('ruin_b', 3, 1000, shade=.45)
def _(m):
    C = '#f3d2b4'
    for a, b, s, h in (((-5, 0, 4), (5, 0, 4), 31, (2.2, 7.6)), ((5, 0, 4), (5, 0, -4), 32, (4.,)), ((5, 0, -4), (-5, 0, -4), 33, (2.4, 7.4)), ((-5, 0, -4), (-5, 0, 4), 34, (4.,))): ragged(m, a, b, .5, 5.6, C, s, .34, holes=h, top='#c98d6d')
    rubble(m, 0, 0, 4.2, 26, ('#d98a68', '#f0cdb0', '#b9b0ab'), 16, .75); rubble(m, 3, 3.6, 3.2, 14, ('#d98a68', '#f0cdb0'), 17, .6)
    for i in range(4 if m.lod == 0 else 2): m.block((-3 + i * 1.9, 1.5 + .2 * i, 0), (.2, .24, 7.4), DARKW, 0, rot=rx(.12 + i * .07), bottom=True)
@thing('wall_s', 2, 620, shade=.30)
def _(m):
    if m.lod: m.block((0, .32, 0), (6.0, 1.7, .60), STONE, 0, top='#d6cdc4'); return
    q = random.Random(2); m.block((0, .28, 0), (5.98, 1.55, .54), '#b9b0ab', 0)
    for i in range(9): w = 6 / 9; m.block((-3 + w * (i + .5), 1.12 + .03 * (i % 2), 0), (w * .97, .24, .74 + .05 * (i % 3)), ('#d6cdc4', '#c7beb8', '#ddd5ca')[i % 3], .05, bottom=True)
    for i in range(22): a = -2.8 + 5.6 * ((i * .618) % 1); s = 1 if i % 2 else -1; m.block((a, .15 + .72 * q.random(), s * .27), (.42 + .3 * q.random(), .20 + .1 * q.random(), .07), ('#cdc4bc', '#aaa19e', '#d8cdc1')[i % 3], 0, bottom=True)
@thing('wall_sb', 2, 420, shade=.28)
def _(m): ragged(m, (-3, 0, 0), (3, 0, 0), .60, 1.25, STONE, 41, .3, .85, top='#d6cdc4'); rubble(m, 0, .75, 1.6, 12, ('#c4bbb5', '#a59d9b', '#d6cdc4'), 19, .42)
@thing('bridge', 2, 1500, shade=0)
def _(m):
    L, W, k = 17, 4.2, m.lod; m.block((0, -.35, 0), (W * 2, .55, L * 2), CONC, 0, top='#cfc4b6', bottom=True); m.panel((0, -.07, 0), (0, 1, .0001), .22, L * 1.9, '#fbf4e6', .02) if False else None
    if k == 0:
        for i in range(9): m.block((0, -.06, -L + 2 + i * 3.75), (.20, .05, 1.8), '#fff6e2', 0)
    C, C2 = '#d9603f', '#b94d36'
    for s in (-1, 1):
        x = s * (W + .06); m.block((x, 0, 0), (.42, .62, L * 2), C2, 0, bottom=True); n = 10; Y = [.3 + 3.35 * math.sin(PI * (i / n)) ** .62 if 0 < i < n else .15 for i in range(n + 1)]; Zs = [-L + 1.2 + (2 * L - 2.4) * i / n for i in range(n + 1)]
        for i in range(n):
            a, b = A(x, Y[i], Zs[i]), A(x, Y[i + 1], Zs[i + 1]); f = frame(b - a); Q = [[p + f[:, 0] * u * .20 + f[:, 1] * v * .22 for u, v in ((1, 1), (-1, 1), (-1, -1), (1, -1))] for p in (a - f[:, 2] * .08, b + f[:, 2] * .08)]; m.loft(Q, C, (i == 0, i == n - 1))
            if i and Y[i] > .5: m.block((x, Y[i] / 2, Zs[i]), (.18, Y[i], .18), C2, 0)
            if k == 0 and 0 < i < n - 1: p, q = (A(x, .2, Zs[i]), A(x, Y[i + 1] - .1, Zs[i + 1])) if i < n / 2 else (A(x, Y[i] - .1, Zs[i]), A(x, .2, Zs[i + 1])); m.cyl(p, q, .07, .07, 4, C2, (False, False))
    for z in (-L + 1, L - 1): m.block((0, -3.2, z), (W * 2.15, 5.4, 2.0), STONE, .12 if k == 0 else 0)
    m.block((0, -3.6, 0), (W * 1.9, 6.0, 1.7), STONE, .3 if k == 0 else 0, top='#d6cdc4')

# ------------------------------------------------------------------------------------------------ desert
def awning(m, c, nv, w, L, cols, drop=.45):
    nv = nrm(nv); u = nrm(np.cross((0, 1, 0), nv)); c = A(*c); n = 6 if m.lod == 0 else 1
    for i in range(n):
        a, b = c + u * (-w / 2 + w * i / n), c + u * (-w / 2 + w * (i + 1) / n); o = nv * L - A(0, drop, 0); col = cols[i % len(cols)]; f = [a, b, b + o, a + o]; f = f if np.cross(f[1] - f[0], f[2] - f[0])[1] > 0 else f[::-1]; m.face(f, col, var=.01); m.face(f[::-1], lit(col, -.25), var=.01); g = [a + o, b + o, b + o - A(0, .22, 0), a + o - A(0, .22, 0)]; m.face(g, col, var=.01); m.face(g[::-1], lit(col, -.2), var=.01)
    if m.lod == 0:
        for s in (-1, 1): p = c + u * s * (w / 2 - .08) + nv * L * .96; m.cyl(A(p[0], 0, p[2]), p - A(0, drop, 0), .06, .05, 4, WOOD2, (False, False))
def mud(m, w, d, h, fl, seed, col=MUD, door='#2f9c98', stair=False):
    q = random.Random(seed); x, z, H, k = w / 2, d / 2, h * fl, m.lod; m.block((0, H / 2 - .3, 0), (w, H + .6, d), col, .20 if k == 0 else 0, taper=(.965, .965)); X, Z_ = x * .965, z * .965; rim = lit(col, .35)
    for s in (-1, 1): m.block((0, H + .26, s * (Z_ - .15)), (X * 2, .62, .32), col, 0, top=rim); m.block((s * (X - .15), H + .26, 0), (.32, .62, Z_ * 2 - .3), col, 0, top=rim)
    m.block((0, H + .01, 0), (X * 2 - .3, .06, Z_ * 2 - .3), lit(col, -.12), 0)
    if k == 0:
        for (a, b) in ((-1, -1), (1, -1), (1, 1), (-1, 1)): m.block((a * (X - .16), H + .62, b * (Z_ - .16)), (.42, .42, .42), col, .08, top=rim)
        for i in range(int(w / 1.25)): t = -X + .8 + i * 1.25; [m.cyl((t, H - .25, s * (Z_ - .1)), (t, H - .25, s * (Z_ + .42)), .085, .085, 4, WOOD2) for s in (-1, 1)] if t < X - .5 else None
    m.door((q.uniform(-.12, .12) * w, 1.13, z * .985), (0, 0, 1), 1.1, 2.1, col=door, fr='#fbe7cb')
    for f in range(fl):
        y = f * h + h * .55; e = 1 - .035 * (y / H)
        for a in ((-.33, .33) if w > 6 else (.33,)): m.window((a * w, y, z * e), (0, 0, 1), .74, .92, fr='#fbe7cb', glass='#5a6f82', cross=False, sill=k == 0)
        m.window((0, y, -z * e), (0, 0, -1), .8, .92, fr='#fbe7cb', glass='#5a6f82', cross=False, sill=False)
        for s in (-1, 1): m.window((s * x * e, y, s * .24 * d), (s, 0, 0), .74, .92, fr='#fbe7cb', glass='#5a6f82', cross=False, sill=False)
@thing('house_a', 3, 1000, shade=.45)
def _(m):
    mud(m, 8, 6, 3.3, 1, 2); awning(m, (2.3, 2.72, 2.95), (0, 0, 1), 3.0, 1.8, ('#ff8a6b', '#fff3dc'))
    if m.lod < 2: m.block((-2.2, 4.0, -1.2), (2.4, 1.3, 2.2), MUD2, .12 if m.lod == 0 else 0, top='#f7d3a6')
    if m.lod == 0: m.blob((3.6, .35, 3.5), (.36, .46, .36), '#d98658', '#a9603f', 0, .02); m.blob((2.9, .28, 3.75), (.28, .34, .28), '#c97648', '#9a5538', 0, .02); m.block((.9, .35, 3.9), (.8, .7, .7), WOOD, .04)
@thing('house_b', 3, 1000, shade=.48)
def _(m):
    mud(m, 9, 7.5, 3.1, 2, 5, '#f4cfa2', '#d9604a')
    for i in range(9): m.block((-5.05, (.2 + i * .34) / 2 - .1, 3.4 - i * .55), (1.1, .4 + i * .34, .56), MUD, 0, top='#fbe0ba')
    m.block((-5.05, 3.0, -2.4), (1.1, .3, 2.5), MUD, 0, bottom=True, top='#fbe0ba'); awning(m, (1.5, 2.95, 3.72), (0, 0, 1), 3.4, 1.7, ('#3fb0a8', '#fff3dc'))
    if m.lod < 2: m.blob((2.0, 6.55, -1), (1.35, 1.2, 1.35), '#fff3df', '#e0b58e', 1 if m.lod == 0 else 0, .0, flat=.1, soft=.7)
@thing('house_c', 3, 900, shade=.40)
def _(m):
    for a, b, s in (((-4.4, 0, 3.6), (4.4, 0, 3.6), 1), ((4.4, 0, 3.6), (4.4, 0, -3.6), 2), ((4.4, 0, -3.6), (-4.4, 0, -3.6), 3), ((-4.4, 0, -3.6), (-4.4, 0, 3.6), 4)): ragged(m, a, b, .5, 3.3, MUD, s, .32, top='#f9d9ae')
    rubble(m, 0, 0, 3.4, 20, (MUD, MUD2, '#f9d9ae'), 6, .7)
    for i in range(3 if m.lod == 0 else 1): m.cyl((-3 + i * 1.9, .3 + i * .2, -3), (-2.4 + i * 1.7, 1.9, 1.5), .11, .09, 4, WOOD2, (True, True))
@thing('wall_m', 2, 620, shade=.30)
def _(m): m.block((0, .75, 0), (6.0, 2.8, .52), MUD, .10 if m.lod == 0 else 0, taper=(1, .74)); m.block((0, 2.20, 0), (6.02, .24, .60), '#fbe0ba', .06 if m.lod == 0 else 0, bottom=True)
@thing('wall_mb', 2, 420, shade=.26)
def _(m): ragged(m, (-3, 0, 0), (3, 0, 0), .46, 2.1, MUD, 21, .28, .9, top='#f9d9ae'); rubble(m, .6, .9, 1.4, 10, (MUD, MUD2), 9, .45)
FORT, FORT2 = '#e9ad7a', '#f9d3a2'
@thing('fort_tower', 3, 1300, shade=.45)
def _(m):
    k = m.lod; n = (14, 10, 8)[k]; m.lathe([(-1, 4.35), (0, 4.2), (3.2, 3.95), (3.25, 4.10), (3.6, 4.10), (3.65, 3.93), (6.6, 3.70), (6.8, 4.0), (7.3, 4.0)] if k == 0 else [(-1, 4.35), (6.6, 3.7), (6.8, 4.0), (7.3, 4.0)], n, FORT, cols=None, cap=(False, True), capcol=FORT2)
    for i in range((10, 8, 6)[k]): a = i * 2 * PI / (10, 8, 6)[k]; m.block((math.sin(a) * 3.62, 7.75, math.cos(a) * 3.62), (1.15, .95, .62), FORT, .10 if k == 0 else 0, rot=ry(a), top=FORT2)
    if k < 2:
        for a in (0, 1.5, -1.5, 3.0): m.panel((math.sin(a) * 3.84, 4.9, math.cos(a) * 3.84), (math.sin(a), .09, math.cos(a)), .5, 1.3, FORT2, .06); m.panel((math.sin(a) * 3.84, 4.9, math.cos(a) * 3.84), (math.sin(a), .09, math.cos(a)), .28, 1.05, '#6b4a4a', .10)
    m.cyl((0, 7.2, 0), (0, 11.6, 0), .08, .05, 4, WOOD2)
    f = [(0, 11.5, 0), (2.3, 11.1, 0), (0, 10.4, 0)]; m.face(f, '#ff7a5c'); m.face(f[::-1], '#ff7a5c')
@thing('fort_wall', 3, 1300, shade=.42)
def _(m):
    k = m.lod; m.block((0, 2.0, 0), (12, 6.0, 2.3), FORT, 0, taper=(1, .68)); m.block((0, 5.05, 0), (12, .3, 1.75), FORT2, 0, bottom=True)
    for i in range((8, 8, 4)[k]): n = (8, 8, 4)[k]; m.block((-6 + 12 * (i + .5) / n, 5.62, .52), (12 / n * .64, .95, .52), FORT, .09 if k == 0 else 0, top=FORT2)
    if k == 0:
        for i in range(3): m.block((-4 + i * 4, 1.6, 1.16), (.9, 5.2, .55), lit(FORT, -.05), .1, taper=(.8, .25)); 
@thing('fort_gate', 3, 1300, shade=.42)
def _(m):
    k = m.lod
    for s in (-1, 1): m.block((s * 3.95, 3.2, 0), (2.5, 8.4, 3.8), FORT, .16 if k == 0 else 0, taper=(.94, .86)); m.block((s * 3.95, 7.45, 0), (2.6, .32, 3.6), FORT2, 0, bottom=True)
    P = [(-2.75, 7.0), (-2.75, 4.0)] + [(-2.75 * math.cos(a), 4.0 + 1.7 * math.sin(a)) for a in np.linspace(.35, PI - .35, 6 if k == 0 else 3)] + [(2.75, 4.0), (2.75, 7.0)]; m.prism(P, -1.45, 1.45, FORT, 'z'); m.block((0, 7.1, 0), (5.4, .32, 3.1), FORT2, 0)
    for i in range(7 if k == 0 else 4): m.block((-4.5 + i * (1.5 if k == 0 else 3), 7.95, 1.2), (.95, .85, .5), FORT, .08 if k == 0 else 0, top=FORT2)
    if k == 0:
        for s in (-1, 1): m.panel((s * 3.95, 4.6, 1.72), (0, .06, 1), .9, 2.6, '#38a39c', .06); m.panel((s * 3.95, 4.6, 1.72), (0, .06, 1), .5, .5, '#ffe08a', .09)

# ------------------------------------------------------------------------------------------------ industry
def drum(m, c, r, h, n, col, band=None, kind=0, dome=.7):
    x, y, z = c; m.lathe([(-.4, r), (h - .25, r), (h, r - .25), (h + dome, r * .06)], n, col, c, cap=(False, True), kind=kind)
    if band: m.lathe([(h * .60, r + .04), (h * .60, r + .05), (h * .78, r + .05), (h * .78, r + .04)], n, band, c, cap=(False, False))
def rail(m, pts, col='#ffd257', y=1.0, step=1):
    if m.lod: return
    for a, b in zip(pts[:-1], pts[1:]): m.cyl(A(*a) + A(0, y, 0), A(*b) + A(0, y, 0), .045, .045, 3, col, (False, False))
    for p in pts[::step]: m.cyl(A(*p), A(*p) + A(0, y, 0), .04, .04, 3, col, (False, False))
@thing('tank_big', 3, 1500, shade=.5)
def _(m):
    k = m.lod; n = (20, 14, 10)[k]; m.lathe([(-.5, 6.0), (2.45, 6.0)], n, T0, cap=(False, False), kind=TINT); m.lathe([(2.45, 6.03), (4.4, 6.03)], n, '#fff7ea', cap=(False, False)); m.lathe([(4.4, 6.0), (7.55, 6.0), (7.75, 5.75), (8.75, .3)], n, T0, cap=(False, True), kind=TINT); m.lathe([(2.4, 6.1), (2.55, 6.1)], n, T2, cap=(False, False), kind=TINT) if k == 0 else None
    if k == 0:
        for i in range(15): a = i * .165; m.block((math.sin(a) * 6.5, i * .52 + .2, math.cos(a) * 6.5), (.95, .10, 1.05), '#ffd257', 0, rot=ry(a + PI / 2), bottom=True)
        rail(m, [(math.sin(i * .165) * 6.95, i * .52 + .2, math.cos(i * .165) * 6.95) for i in range(15)], step=2); rail(m, [(math.sin(i * PI / 7) * 5.6, 7.75, math.cos(i * PI / 7) * 5.6) for i in range(15)])
        m.cyl((5.8, .8, 0), (8.0, .8, 0), .28, .28, 6, STEEL); m.cyl((7.0, .8, 0), (7.2, .8, 0), .45, .45, 6, '#ff8a5c', (True, True))
@thing('tank_small', 3, 1000, shade=.45)
def _(m):
    k = m.lod; n = (12, 8, 6)[k]; m.lathe([(-3.6, .25), (-3.35, .95), (-2.9, 1.35), (2.9, 1.35), (3.35, .95), (3.6, .25)], n, T0, (0, 2.3, 0), (0, 0, 1), (True, True), kind=TINT)
    for z in (-2.2, 2.2): m.block((0, .55, z), (2.4, 1.9, .45), CONC, .05 if k == 0 else 0, taper=(.85, 1))
    if k == 0: m.lathe([(-.35, 1.385), (.35, 1.385)], n, '#fff7ea', (0, 2.3, 0), (0, 0, 1), (False, False)); m.cyl((0, 3.55, 0), (0, 4.05, 0), .34, .34, 6, STEEL2); m.tube([(0, 4.0, 0), (0, 4.5, 0), (1.9, 4.5, 0), (1.9, .1, 0)], .10, 4, '#ff8a5c'); m.block((0, 3.72, -1.6), (.9, .08, 2.0), '#ffd257', 0, bottom=True)
@thing('piperack', 3, 1000, shade=.22)
def _(m):
    k = m.lod
    for z in (-5, 0, 5):
        for x in (-1.6, 1.6): m.block((x, 2.45, z), (.28, 5.5, .28), '#ff9a5c', 0); m.block((x, .05, z), (.8, .6, .8), CONC, .05 if k == 0 else 0)
        for y in (3.55, 4.95): m.block((0, y, z), (3.5, .22, .24), '#ff9a5c', 0, bottom=True)
    for (x, y, r, c) in ((-1.05, 3.95, .27, '#f4efe6'), (-.3, 3.9, .21, '#57b8b0'), (.45, 3.98, .29, STEEL), (1.15, 3.88, .19, '#ffd257'), (-.8, 5.36, .28, STEEL), (.1, 5.3, .22, '#ff7a5c'), (.95, 5.37, .28, '#f4efe6')): m.cyl((x, y, -6), (x, y, 6), r, r, 6 if k == 0 else 4, c, (True, True)); m.cyl((x, y, -2.75), (x, y, -2.5), r * 1.5, r * 1.5, 6, lit(c, -.15), (True, True)) if k == 0 else None
@thing('column', 3, 1700, shade=.40)
def _(m):
    k = m.lod; n = (12, 8, 6)[k]; W = '#fbf3e6'; m.lathe([(-.4, 1.6), (.8, 1.6), (.95, 1.25)], n, CONC, cap=(False, False)); m.lathe([(.9, 1.25), (6.0, 1.25)], n, W, cap=(False, False)); m.lathe([(6.0, 1.25), (8.0, 1.25)], n, '#ff7a5c', cap=(False, False)); m.lathe([(8.0, 1.25), (9.0, 1.25), (9.6, 1.0), (13.0, 1.0)], n, W, cap=(False, False)); m.lathe([(13.0, 1.0), (15., 1.0)], n, '#ff7a5c', cap=(False, False)); m.lathe([(15, 1.0), (17, 1.0), (17.6, .6), (17.8, .1)], n, W)
    for y, r in ((5, 2.15), (9.6, 2.05), (14, 1.85)):
        m.lathe([(y - .10, r), (y + .10, r)], 10 if k == 0 else 6, '#ffd257', cap=(True, True)); rail(m, [(math.sin(i * PI / 4) * (r - .08), y, math.cos(i * PI / 4) * (r - .08)) for i in range(9)])
    if k == 0: m.tube([(1.55, .8, 0), (1.6, 8.4, 0), (1.5, 16.6, 0), (0, 17.6, 0)], .17, 5, STEEL)
@thing('pumpjack', 3, 1000, shade=.32, parts=True)
def _(m):
    k = m.lod; m.block((0, .15, 0), (2.4, .7, 7.2), CONC, .08 if k == 0 else 0)
    for s in (-1, 1):
        for z in (1.5, -1.1): m.cyl((s * .95, .45, z), (s * .22, 4.25, .2), .14, .11, 4, '#ff8a5c', (False, False))
    m.block((0, 4.5, .4), (.5, .62, 6.3), T0, .06 if k == 0 else 0, rot=rx(-.12), kind=TINT, bottom=True); m.prism([(3.2, 3.2), (3.95, 3.5), (4.25, 4.5), (3.95, 5.5), (3.2, 5.75), (2.9, 4.6)], -.30, .30, T0, 'x', kind=TINT); m.cyl((0, 0, 4.0), (0, 4.0, 4.0), .06, .06, 4, STEEL); m.block((0, .75, 4.0), (.5, 1.1, .5), STEEL2, .06 if k == 0 else 0); m.block((0, 1.25, -2.4), (1.1, 1.7, 1.7), '#57b8b0', .10 if k == 0 else 0); m.block((0, 2.5, -2.25), (.62, 2.7, 1.0), T1, .08 if k == 0 else 0, rot=rx(.3), kind=TINT, bottom=True)
    if k == 0:
        for s in (-1, 1): m.lathe([(-.09, .85), (.09, .85)], 8, '#ff8a5c', (s * .72, 1.55, -2.0), (1, 0, 0), (True, True))
@thing('watertower', 3, 1500, shade=.22)
def _(m):
    k = m.lod; n = (12, 8, 6)[k]
    for a in range(4): t = a * PI / 2 + PI / 4; m.cyl((math.sin(t) * 2.45, -.3, math.cos(t) * 2.45), (math.sin(t) * 1.75, 9, math.cos(t) * 1.75), .16, .13, 4, STEEL2, (False, False))
    for y, r in ((3, 2.2), (6, 1.98)):
        P = [A(math.sin(a * PI / 2 + PI / 4) * r, y, math.cos(a * PI / 2 + PI / 4) * r) for a in range(5)]
        for i in range(4): m.cyl(P[i], P[i + 1], .08, .08, 3, STEEL2, (False, False)); (m.cyl(P[i] - A(0, 2.9, 0), P[i + 1], .05, .05, 3, STEEL2, (False, False)) if k == 0 else None)
    m.lathe([(8.5, .4), (9.1, 2.45), (10.0, 2.45)], n, T0, cap=(True, False), kind=TINT); m.lathe([(10., 2.47), (11.2, 2.47)], n, '#ff7a5c', cap=(False, False)); m.lathe([(11.2, 2.45), (12.4, 2.45)], n, T0, cap=(False, False), kind=TINT); m.lathe([(12.35, 2.75), (12.5, 2.75), (13.9, .15)], n, '#5f86a8', cap=(True, True)); m.cyl((0, -.2, 0), (0, 8.8, 0), .2, .2, 5, STEEL)

# ------------------------------------------------------------------------------------------------ snow
@thing('radar', 3, 1800, shade=.5)
def _(m):
    k = m.lod; m.block((0, 1.7, 0), (14, 5.4, 12), '#dfe5ee', .25 if k == 0 else 0); m.block((0, 4.5, 0), (14.5, .5, 12.5), '#ff7a5c', 0, bottom=True, top='#f1f4fa')
    for x in (-4.6, -1.55, 1.55, 4.6):
        for s in (-1, 1): m.window((x, 2.5, s * 6), (0, 0, s), 2.0, 1.05, fr='#ffffff', cross=False, sill=False)
    m.door((7, 1.5, 0), (1, 0, 0), 1.7, 2.5, col='#ff8a5c'); m.lathe([(4.7, 4.2), (5.6, 4.0)], (16, 12, 8)[k], '#aebbd0', cap=(False, True)); v, f = ico((2, 1, 1)[k] if k == 0 else 1); R = 5.0; c = A(0, 8.5, 0)
    for q in f:
        g = v[list(q)] * R
        if g[:, 1].max() < -3.0: continue
        g = np.maximum(g, A(-99, -3.3, -99)); a = math.atan2(g[:, 0].mean(), g[:, 2].mean()); y = g[:, 1].mean(); m.out(c + g, '#ff7a5c' if abs(y + .1) < .75 else '#ffffff' if (int(a * 4) + int(y)) % 2 else '#eef2fb', c, soft=v[list(q)], k=.25, var=.015)
    m.cyl((5.6, 4.6, -4.8), (5.6, 13, -4.8), .16, .07, 4, STEEL2); m.blob((5.6, 13.1, -4.8), .22, '#ff5a4a', None, 0, 0, kind=GLOW); m.block((-5, 5.3, 3.5), (2.3, 1.2, 1.7), STEEL, .1 if k == 0 else 0)
    if k == 0: m.lathe([(0, 1.5), (.5, .95), (.62, .1)], 10, '#ffffff', (-4.2, 6.6, -3.2), (-.7, .5, -.5), (True, False)); m.cyl((-4.2, 4.6, -3.2), (-4.2, 6.5, -3.2), .16, .16, 5, STEEL2)
@thing('bunker', 3, 1000, shade=.45)
def _(m):
    k = m.lod; C = '#d5d3d4'; e = lambda y, a, b, z0=0: [(-a, y, b + z0), (a, y, b + z0), (a, y, -b), (-a, y, -b)]; m.loft([e(-1, 5, 4), e(2.0, 4.4, 3.45), e(2.75, 3.7, 2.7)], C, cols=[C, '#c4c1c5'], capcol='#e9e6e4'); m.block((0, 1.42, 3.42), (5.6, .46, .5), '#4c4a5c', 0); m.block((0, 1.80, 3.62), (6.4, .30, .75), '#e9e6e4', .08 if k == 0 else 0, bottom=True); m.block((0, 1.05, 3.72), (6.4, .32, .6), '#e9e6e4', .08 if k == 0 else 0, bottom=True)
    m.panel((-1.5, .85, -3.86), (0, .15, -1), 1.3, 2.0, '#c4714d', .06)
    if k == 0:
        for x in (-3.4, 3.4): m.block((x, 1.42, 3.62), (.5, .9, .7), '#e9e6e4', .06)
        for i in range(8): m.blob((-2.6 + i * .74, 2.95, 2.1), (.44, .22, .30), '#ead5a4', '#c9ab78', 0, .06); m.cyl((2.5, 2.7, -1.5), (2.5, 3.5, -1.5), .16, .16, 6, STEEL2); m.blob((2.5, 3.6, -1.5), (.32, .18, .32), STEEL2, None, 0, 0)
@thing('hangar', 3, 1300, shade=.5)
def _(m):
    k = m.lod; K = (12, 8, 6)[k]; R, L = 5.6, 9; o = [(math.cos(a) * R, math.sin(a) * R * .92) for a in np.linspace(0, PI, K + 1)]; I = [(x * .955, y * .955) for x, y in o]; c = (0, 1, 0); nz_ = 6 if k == 0 else 1
    for j in range(K):
        for i in range(nz_): z0, z1 = -L + 2 * L * i / nz_, -L + 2 * L * (i + 1) / nz_; m.out([(*o[j], z0), (*o[j], z1), (*o[j + 1], z1), (*o[j + 1], z0)], (T0 if (i % 2 == 0) else '#ececec'), c, kind=TINT)
        m.out([(*I[j], -L), (*I[j], L), (*I[j + 1], L), (*I[j + 1], -L)], '#8d93a8', (0, 30 if False else (I[j][1] + I[j + 1][1]) * 4, 0)) if False else m.face((lambda f: f if np.cross(np.subtract(f[1], f[0]), np.subtract(f[2], f[0])) @ A(-(I[j][0] + I[j + 1][0]), -(I[j][1] + I[j + 1][1]) + .01, 0) > 0 else f[::-1])([(*I[j], -L), (*I[j], L), (*I[j + 1], L), (*I[j + 1], -L)]), '#9aa1b8')
        m.face([(*I[j], L), (*o[j], L), (*o[j + 1], L), (*I[j + 1], L)], '#ffd257')
    m.face([(x, y, -L + .02) for x, y in I], '#a6adc2'); m.face([(x, y, -L - .02) for x, y in o][::-1], T1, kind=TINT)
    if k == 0:
        for z in (-6, 0, 6): m.loft([[(x * 1.02, y * 1.02, z + e) for x, y in o] for e in (-.15, .15)], T2, (False, False), kind=TINT)
        m.block((3.2, .6, -6.5), (1.6, 1.2, 1.6), WOOD, .05); m.block((-3.4, .45, -7), (1.2, .9, 1.2), '#57b8b0', .05)
@thing('cabin', 3, 1000, shade=.45)
def _(m):
    k = m.lod; C, C2 = '#c07a50', '#a9653f'; m.block((0, .05, 0), (7.2, .8, 5.9), STONE, .08 if k == 0 else 0); n = 7 if k == 0 else 1; H = 2.75
    for j in range(n):
        h = H / n; y = .32 + h * (j + .5); c = C if j % 2 else C2; m.block((0, y, 0), (6.9, h * .98, 5.5), c, 0) if k else [m.block((0, y, s * 2.72), (7.7, h * .96, .32), c, .07, bottom=True) for s in (-1, 1)] + [m.block((s * 3.42, y + h * .28, 0), (.32, h * .96, 6.2), c, .07, bottom=True) for s in (-1, 1)]
    if k == 0: m.block((0, 1.6, 0), (6.6, 2.7, 5.2), '#8d5539', 0)
    m.gwall(3.42, 5.6, 3.0, 5.0, C); m.gable(6.9, 5.6, 2.95, 5.05, '#7f4f41', over=.85, th=.24, rows=2, edge='#d9a277'); chimney(m, 1.9, 3.9, -1.2, 2.0, '#b7afa9', .9); m.door((-.6, 1.45, 2.88), (0, 0, 1), 1.05, 2.0, col='#4b8c8a'); m.window((1.7, 1.75, 2.88), (0, 0, 1), 1.1, .95, shut='#d9604a'); m.window((3.58, 1.75, .6), (1, 0, 0), 1.0, .95, shut='#d9604a'); m.window((-3.58, 1.75, -.6), (-1, 0, 0), 1.0, .95, shut='#d9604a'); m.window((0, 1.75, -2.88), (0, 0, -1), 1.0, .95)
    if k == 0:
        for i in range(3): m.block((-2.7, .35 + i * .28, 3.15), (1.4 - i * .3, .24, .5), '#e0b07c', .05)
@thing('mast', 3, 1500, shade=.14)
def _(m):
    k = m.lod; H = 26; m.block((0, .15, 0), (3, .7, 3), CONC, .10 if k == 0 else 0); N = 9 if k == 0 else 5
    for i in range(N):
        y0, y1 = H * i / N, H * (i + 1) / N; r = lambda y: 1.05 - .75 * y / H; col = '#ff6f55' if i % 2 == 0 else '#fbf6ec'
        for a in range(3):
            t, u = a * 2 * PI / 3, (a + 1) * 2 * PI / 3; p = lambda t, y: A(math.sin(t) * r(y), y, math.cos(t) * r(y)); m.cyl(p(t, y0), p(t, y1), .09, .09, 3, col, (False, False)); m.cyl(p(t, y0), p(u, y1), .05, .05, 3, col, (False, False)); 
            if k == 0: m.cyl(p(t, y1), p(u, y1), .05, .05, 3, col, (False, False))
    for y, a in ((17.5, .3), (20.5, 2.4), (23.2, 4.2)): m.lathe([(0, 1.05), (.35, .62), (.46, .1)], 8 if k == 0 else 5, '#ffffff', (math.sin(a) * .85, y, math.cos(a) * .85), (-math.sin(a), 0, -math.cos(a)), (True, False))
    m.blob((0, 26.3, 0), .3, '#ff5a4a', None, 0, 0, kind=GLOW)
@thing('fence_w', 2, 360, shade=.10)
def _(m):
    W = '#e9c79c'
    for x in (-1.9, 0, 1.9): m.block((x, .5, 0), (.17, 1.6, .17), '#c99a6b', .04 if m.lod == 0 else 0)
    for y, s in ((.48, .02), (.88, -.03)): m.block((0, y, .11), (4.0, .19, .07), W, .0, rot=rz(s), bottom=True)
    if m.lod == 0: m.block((0, .68, .12), (2.1, .14, .05), W, 0, rot=rz(.36), bottom=True)

# ------------------------------------------------------------------------------------------------ harbour
def box20(m, x, y, z, c=T0, kind=TINT):
    k = m.lod; m.block((x, y + 1.3, z), (2.40, 2.52, 6.0), c, 0, kind=kind, bottom=y > 0)
    if k >= 2: return
    for s in (-1, 1):
        if k == 0:
            for i in range(9): m.block((x + s * 1.215, y + 1.3, z - 2.6 + i * .65), (.09, 2.1, .30), '#f6f6f6' if i % 2 else '#e4e4e4', 0, kind=kind, bottom=True)
        for q in (-1, 1): m.block((x + s * 1.16, y + 1.3, z + q * 2.98), (.24, 2.62, .22), T1, 0, kind=kind)
        for q in (-1, 1): m.block((x + s * 1.18, y + 1.3 + q * 1.22, z), (.18, .20, 6.0), T1, 0, kind=kind, bottom=True)
    if k == 0:
        for q in (-1, 1):
            for h in (.12, 2.50): m.block((x, y + h, z + q * 3.02), (2.3, .22, .12), T1, 0, kind=kind, bottom=True)
        m.panel((x, y + 1.3, z + 3.0), (0, 0, 1), .06, 2.2, '#6a6a78', .03)
        for i in range(4): m.block((x - .85 + i * .57, y + 1.3, z + 3.05), (.06, 2.2, .06), '#f2f2f2', 0)
        m.panel((x + .1, y + 1.55, z - 3.0), (0, 0, -1), 1.1, .7, '#ffffff', .04)
thing('container', 3, 1200, shade=.45)(lambda m: box20(m, 0, 0, 0))
@thing('container2', 3, 1300, shade=.48)
def _(m): box20(m, 0, 0, 0); box20(m, .05, 2.62, .05, '#fff3df', PLAIN) if False else box20(m, .05, 2.62, .05, T0)
@thing('warehouse', 3, 1500, shade=.5)
def _(m):
    w, d, h, pk = 30, 17, 7.2, 9.9; x, z, k = w / 2, d / 2, m.lod; m.block((0, h / 2 - .3, 0), (w, h + .6, d), T0, 0, kind=TINT); m.block((0, .4, 0), (w + .24, 1.7, d + .24), CONC, 0)
    for s in (-1, 1): m.out([(s * x, h, -z), (s * x, h, z), (s * x, pk, 0)], T0, (0, h, 0), kind=TINT)
    m.gable(w, d, h, pk, '#8f9cb8', over=.6, th=.32, rows=2, edge='#fbf3e6')
    if k == 0:
        for i in range(15): a = -14 + i * 2; [m.block((a, 4.1, s * (z + .05)), (.35, 6.1, .12), T1, 0, kind=TINT, bottom=True) for s in (-1, 1) if abs((a + 9.5 + 4.75) % 9.5 - 4.75) > 2.9]
    for q in (-9.5, 0, 9.5):
        for s in (-1, 1):
            m.panel((q, 2.5, s * (z + .12)), (0, 0, s), 5.3, 5.0, '#fbf3e6', .04); m.panel((q, 2.35, s * (z + .12)), (0, 0, s), 4.6, 4.6, '#7f8cab', .08)
            if k == 0: [m.panel((q, .6 + i * .92, s * (z + .12)), (0, 0, s), 4.6, .10, '#6b7797', .11) for i in range(5)]
        if k < 2: m.block((q, 5.45, z + .85), (5.9, .2, 1.8), '#ffd257', 0, bottom=True); m.block((q + 3.4, 5.75, z + .35), (.6, .3, .5), STEEL2, 0, bottom=True); m.panel((q + 3.4, 5.72, z + .6), (0, 0, 1), .5, .22, '#fff0b8', .03, kind=GLOW)
    for q in np.linspace(-13, 13, 7 if k == 0 else 4):
        for s in (-1, 1): m.window((q, 6.35, s * z), (0, 0, s), 2.1, .8, fr='#fbf3e6', cross=False, sill=False)
    if k < 2:
        for q in (-10, 0, 10): m.lathe([(0, .55), (.6, .55), (.65, .95), (1.3, .1)], 6, '#e6ebf4', (q, pk + .25, 0))
@thing('crane', 3, 2600, shade=.20)
def _(m):
    W, D, H, k = 7., 6.5, 24, m.lod; B = lambda c, s, col=T0, b=0, **o: m.block(c, s, col, b if k == 0 else 0, kind=TINT, bottom=True, **o)
    for sx in (-1, 1):
        for sz in (-1, 1): B((sx * W, H / 2, sz * D), (1.25, H, 1.25), T0, .12); m.block((sx * W, .7, sz * D), (1.6, 1.4, 3.6), '#5d6480', .15 if k == 0 else 0); m.block((sx * W, 3.6, sz * D), (1.34, 1.0, 1.34), '#fff7ea', 0, bottom=True)
        B((sx * W, 10, 0), (.9, 1.1, D * 2)); B((sx * W, H, 0), (1.25, 1.4, D * 2 + 1.2)); m.cyl((sx * W, 10, -D), (sx * W, H, D), .28, .28, 4, T1, (False, False), kind=TINT); m.cyl((sx * W, 10, D), (sx * W, H, -D), .28, .28, 4, T1, (False, False), kind=TINT) if k == 0 else None
    for sz in (-1, 1): B((0, H, sz * D), (W * 2, 1.4, 1.25)); B((0, 11, sz * D), (W * 2, 1.0, .9))
    for sz in (-1.5, 1.5):
        n = 8 if k == 0 else 4
        for i in range(n): a = -16 + 48 * i / n; m.block((a + 24 / n, H + 1.7, sz), (48 / n, 1.5, .85), T0 if i % 2 == 0 else '#fff7ea', 0, kind=TINT if i % 2 == 0 else PLAIN, bottom=True)
    if k == 0:
        for i in range(12): B((-14 + i * 3.8, H + 1.7, 0), (.35, .6, 3.0))
    m.block((-10, H + 4.2, 0), (7.2, 3.6, 4.6), '#fff7ea', .3 if k == 0 else 0, bottom=True); m.window((-6.4, H + 4.6, 0), (1, 0, 0), 2.6, 1.3, cross=False, sill=False)
    for sz in (-1.5, 1.5):
        for a in (-3, 5): m.cyl((a, H + 1, sz), (0, H + 13, sz * .5), .36, .28, 4, T0, (False, False), kind=TINT)
        for a in (30, 16, -14): m.cyl((0, H + 13, sz * .5), (a, H + 2.4, sz), .10, .10, 3, '#5d6480', (False, False))
    m.block((19, H + .5, 0), (3.4, 1.7, 2.6), '#5d6480', .15 if k == 0 else 0, bottom=True); m.block((19, H - 7, 0), (2.6, .7, 6.2), '#ffd257', .1 if k == 0 else 0, bottom=True)
    if k < 2:
        for a in (-1, 1):
            for b in (-2.6, 2.6): m.cyl((19 + a, H - .2, b * .4), (19 + a, H - 6.7, b), .06, .06, 3, '#5d6480', (False, False))
    m.block((22, H - 1.3, 2.2), (2.4, 2.4, 2.2), '#fff7ea', .18 if k == 0 else 0, bottom=True); m.window((23.2, H - 1.2, 2.2), (1, 0, 0), 1.7, 1.4, cross=False, sill=False); m.blob((0, H + 13.4, 0), .4, '#ff5a4a', None, 0, 0, kind=GLOW)
@thing('silo', 3, 1700, shade=.5)
def _(m):
    k = m.lod; n = (12, 8, 6)[k]
    for i, x in enumerate((-4.4, 0, 4.4)): m.lathe([(-.5, 2.2), (9.4, 2.2)], n, '#f4ecdf', (x, 0, 0), cap=(False, False)); m.lathe([(9.4, 2.23), (11.2, 2.23)], n, ('#57b8b0', '#ff8a5c', '#ffd257')[i], (x, 0, 0), cap=(False, False)); m.lathe([(11.2, 2.2), (13.2, 2.2)], n, '#f4ecdf', (x, 0, 0), cap=(False, False)); m.lathe([(13.1, 2.5), (13.4, 2.5), (15.1, .2)], n, '#8f9cb8', (x, 0, 0), cap=(True, True))
    m.block((0, 15.2, 0), (11.4, .32, 1.4), '#5d6480', 0, bottom=True); m.block((0, 16.3, 0), (3.2, 2.0, 2.6), '#fff7ea', .15 if k == 0 else 0); m.gable(3.2, 2.6, 17.2, 18.1, '#d9604a', over=.3, th=.16, rows=1) if k < 2 else None; m.tube([(6.9, 0, 0), (6.9, 15.5, 0), (5.2, 16.4, 0)], .28, 5 if k == 0 else 3, STEEL2)
    if k == 0: rail(m, [(-5.6 + i * 1.6, 15.35, .62) for i in range(8)]); m.block((0, 1.2, 2.3), (1.4, 2.4, .3), '#5d6480', .05)
@thing('wagon', 3, 900, shade=.42)
def _(m):
    k = m.lod; C, C2 = '#c95f49', '#b5513f'; m.block((0, 2.3, 0), (2.7, 2.6, 11), C, .12 if k == 0 else 0, bottom=True); m.block((0, .92, 0), (2.5, .36, 11.6), '#5d6480', 0, bottom=True); m.prism([(-1.5, 3.55), (1.5, 3.55), (1.1, 3.95), (0, 4.15), (-1.1, 3.95)], -5.65, 5.65, '#e6ddd2', 'z')
    for s in (-1, 1):
        m.block((s * 1.40, 2.25, 0), (.12, 2.35, 2.7), '#f0b45c', .03 if k == 0 else 0, bottom=True)
        if k == 0: [m.block((s * 1.38, 2.3, z), (.12, 2.55, .20), C2, 0, bottom=True) for z in np.linspace(-5, 5, 7)]; m.block((s * 1.46, 2.25, .2), (.08, .16, 1.6), WHITE, 0, bottom=True)
        for z in (-4.2, -2.7, 2.7, 4.2): m.lathe([(-.09, .46), (.09, .46)], 8 if k == 0 else 5, '#454350', (s * .72, .46, z), (1, 0, 0), (True, True))
    for z in (-5.95, 5.95): m.block((0, 1.05, z), (.4, .3, .5), '#454350', 0, bottom=True)
@thing('ship', 2, 4000, shade=0)
def _(m):
    k = m.lod; S = [(-47, 4.5, 9.2), (-42, 8.6, 9), (-20, 9.6, 8.6), (25, 9.6, 8.8), (40, 6.2, 9.8), (51, .5, 11.4)]; r1 = [[(x, -6, w * .55), (x, 1.2, w * .93), (x, 1.2, -w * .93), (x, -6, -w * .55)] for x, w, h in S]; r2 = [[(x, 1.2, w * .93), (x, 1.9, w * .945), (x, 1.9, -w * .945), (x, 1.2, -w * .93)] for x, w, h in S]; r3 = [[(x, 1.9, w * .945), (x, h - .9, w * .99), (x, h - .9, -w * .99), (x, 1.9, -w * .945)] for x, w, h in S]; r4 = [[(x, h - .9, w * .99), (x, h, w), (x, h, -w), (x, h - .9, -w * .99)] for x, w, h in S]
    for r, c, kd in ((r1, '#d9563f', 0), (r2, '#fff7ea', 0), (r3, T0, TINT), (r4, '#fff7ea', 0)):
        for i in range(len(r) - 1):
            for j, e in ((0, 1), (2, 3)): m.out([r[i][j], r[i + 1][j], r[i + 1][e], r[i][e]], c, (0, 0, 0) if True else 0, kind=kd)
        m.out(r[0], c, (0, 0, 0), kind=kd); m.out(r[-1], c, (0, 0, 0), kind=kd)
    for i in range(len(S) - 1): (x, w, h), (u, v, g) = S[i], S[i + 1]; m.face([(x, h - .3, w), (u, g - .3, v), (u, g - .3, -v), (x, h - .3, -w)], '#7f9a92')
    m.block((-36, 13.6, 0), (10, 10, 13.5), '#fff7ea', .4 if k == 0 else 0); m.block((-35, 19.8, 0), (7.4, 2.8, 17.5), '#ffffff', .4 if k == 0 else 0, bottom=True); m.window((-31.25, 20.0, 0), (1, 0, 0), 15, 1.2, cross=False, sill=False); m.lathe([(18, 1.9), (23.5, 1.7)], 8, '#ff7a5c', (-40.4, 0, 0), cap=(False, False)); m.lathe([(23.5, 1.75), (25.6, 1.75)], 8, '#5d6480', (-40.4, 0, 0)); m.cyl((-34, 21, 0), (-34, 28, 0), .25, .12, 4, '#ffd257'); m.blob((-34, 28.2, 0), .4, '#fff0b8', None, 0, 0, kind=GLOW)
    for i in range(4): [m.window((-31, 10.2 + i * 2.1, z), (1, 0, 0), 1.6, .9, cross=False, sill=False) for z in (-4.6, -1.6, 1.6, 4.6)]
    q = random.Random(3); P = ('#ff8a6b', '#4fb6ad', '#ffcf5c', '#6f9be0', '#f5a6b8', '#fff3df', '#8fc97a')
    for i in range(9):
        for j in range(6): h = q.randint(1, 4); [m.block((-24 + i * 6.4, 10.2 + y * 2.62, -6.7 + j * 2.66), (6.05, 2.56, 2.5), P[q.randrange(7)], 0) for y in range(h)]
@thing('rails', 2, 420, shade=.12)
def _(m):
    n = 15 if m.lod == 0 else 5
    for i in range(n): m.block((0, .03, -6 + 12 * (i + .5) / n), (2.4, .18, .34 if m.lod == 0 else .5), '#a5754f', 0)
    for x in (-.75, .75): m.block((x, .18, 0), (.13, .18, 12), '#c9cfdd', 0)
@thing('gate', 3, 900, shade=.18)
def _(m):
    k = m.lod
    for s in (-1, 1): m.block((s * 6.2, 3.4, 0), (.85, 7.8, .85), '#fff7ea', .10 if k == 0 else 0); m.block((s * 6.2, .55, 0), (1.5, 1.7, 1.5), CONC, .12 if k == 0 else 0); [m.block((s * 6.2, y, 0), (.93, .55, .93), '#ff7a5c', 0, bottom=True) for y in (2.4, 4.0, 5.6)] if k == 0 else None
    m.block((0, 6.75, 0), (13.2, .42, .5), '#5d6480', 0, bottom=True); m.block((0, 7.65, 0), (13.2, .32, .4), '#5d6480', 0, bottom=True)
    if k == 0: [m.cyl((-5.7 + i * 1.27 + a, 6.85, 0), (-5.7 + i * 1.27 + .635, 7.6, 0), .06, .06, 3, '#5d6480', (False, False)) for i in range(9) for a in (0, 1.27)]
    m.block((0, 5.85, .1), (5.6, 1.3, .2), T0, .06 if k == 0 else 0, kind=TINT, bottom=True)
    if k == 0: [m.panel((-1.7 + i * .85, 5.85, .2), (0, 0, 1), .5, .62, '#ffffff', .03) for i in range(5)]
@thing('bollard', 1, 240, shade=.20)
def _(m): m.lathe([(-.2, .25), (.42, .22), (.50, .36), (.66, .36), (.74, .22)], 8, '#ffcf5c', cap=(False, True)); m.lathe([(.10, .26), (.28, .255)], 8, '#5d6480', cap=(False, False))
@thing('kerb', 2, 800, shade=0)
def _(m):
    if m.lod: m.block((0, .2, 0), (5.98, 1.3, .54), '#ded6cd', 0); return
    m.prism([(.27, -.45), (.27, .70), (.18, .86), (-.14, .86), (-.27, .74), (-.27, -.45)], -2.99, 2.99, '#ded6cd', 'x')
    for i in range(6): m.panel((-2.5 + i, .60, .27), (0, 0, 1), .5, .22, '#ffcf5c', .02) if i % 2 == 0 else None
    for x in (-1.5, 1.5): m.lathe([(0, .34), (.20, .34)], 7, '#454350', (x, .12, .27), (0, 0, 1), (False, True))
@thing('pallets', 2, 240, shade=.32)
def _(m):
    for j in range(5 if m.lod == 0 else 2):
        h = .16 if m.lod == 0 else .40; y = j * h
        if m.lod: m.block((0, y + h / 2, 0), (1.16, h * .9, 1.16), '#dba671', 0); continue
        for i in range(5): m.block((-.47 + i * .235, y + .14, 0), (.17, .04, 1.16), '#e8b985' if (i + j) % 2 else '#d9a570', 0)
        for z in (-.5, 0, .5): m.block((0, y + .07, z), (1.14, .09, .13), '#b9824f', 0)

# ------------------------------------------------------------------------------------------------ small things everywhere
@thing('jersey', 2, 520, shade=.34)
def _(m):
    P = [(-.38, -.1), (.38, -.1), (.38, .14), (.17, .44), (.13, 1.02), (-.13, 1.02), (-.17, .44), (-.38, .14)]; k = m.lod
    if k: m.prism([(-.38, 0), (.38, 0), (.15, .6), (.13, 1.02), (-.13, 1.02), (-.15, .6)], -1.45, 1.45, '#e6e0d8', 'x'); return
    m.prism([(-a, b) for a, b in P], -1.45, 1.45, '#ece6de', 'x', side=['#e0dad2'] * 8); 
    for x in (-.98, 0, .98): [m.quad((x, .74, s * .155), (s, 0, 0), (0, 1, -s * .07), .5, .34, '#ff7a5c') for s in (-1, 1)]
@thing('hedgehog', 2, 420, shade=.18)
def _(m):
    for d in ((1, 1, 0), (-.5, 1, .87), (-.5, 1, -.87)): f = frame(nrm(d)); m.block((0, .78, 0), (.22, .22, 2.35), '#7d86a0', .04 if m.lod == 0 else 0, rot=f, bottom=True)
    m.block((0, .78, 0), (.42, .42, .42), '#5d6480', .06 if m.lod == 0 else 0, bottom=True)
@thing('sandbags', 2, 420, shade=.36)
def _(m):
    if m.lod: m.block((0, .38, 0), (4.3, .86, .85), '#e6c58e', .1, taper=(.9, .6)); return
    q = random.Random(4)
    for j in range(4):
        for i in range(6 - j % 2): m.block((-1.78 + i * .71 + (j % 2) * .36, .12 + j * .215, (.0 if j > 1 else .20) * (1 if i % 2 else -1) * .0 + q.uniform(-.03, .03)), (.72, .235, .82 - .14 * j), ('#eccd98', '#dfba82', '#f3d8a8')[(i + j) % 3], .085, rot=ry(q.uniform(-.08, .08)), bottom=j == 0)
@thing('barrel', 2, 300, shade=.30)
def _(m):
    if m.lod: m.lathe([(0, .30), (.88, .30)], 6, T0, kind=TINT); return
    m.lathe([(0, .285), (.30, .30), (.32, .33), (.36, .33), (.38, .30), (.54, .30), (.56, .33), (.60, .33), (.62, .30), (.88, .29)], 10, T0, kind=TINT, cap=(False, True)); m.lathe([(.38, .305), (.54, .305)], 10, '#fff7ea', cap=(False, False)); m.lathe([(.88, .24), (.885, .235)], 10, T2, kind=TINT)
@thing('crate', 2, 320, shade=.34)
def _(m):
    if m.lod: m.block((0, .55, 0), (1.12, 1.1, 1.12), '#dba671', 0); return
    m.block((0, .55, 0), (1.04, 1.04, 1.04), '#c98f5c', 0)
    for s in (-1, 1):
        for t in (-1, 1): m.block((s * .50, .55, t * .50), (.18, 1.12, .18), '#e8b985', .03)
        for y in (.09, 1.02): m.block((0, y, s * .53), (.84, .18, .12), '#e8b985', 0, bottom=True); m.block((s * .53, y, 0), (.12, .18, .84), '#e8b985', 0, bottom=True)
        m.block((0, .55, s * .535), (1.12, .15, .06), '#dba671', 0, rot=rz(.72 * s), bottom=True); m.block((s * .535, .55, 0), (.06, .15, 1.12), '#dba671', 0, rot=rx(.72 * s), bottom=True)
@thing('pole', 2, 700, shade=.10)
def _(m):
    k = m.lod; m.tube([(0, -.5, 0), (0, 8.2, 0)], [.18, .12], 5 if k == 0 else 3, '#a9764f'); m.block((0, 7.5, 0), (2.0, .16, .16), '#b98457', 0, bottom=True); m.block((0, 6.9, 0), (1.5, .14, .14), '#b98457', 0, bottom=True)
    if k == 0: [m.lathe([(0, .07), (.12, .10), (.2, .05)], 5, '#e8f4f6', (x, 7.58, 0)) for x in (-.88, -.3, .3, .88)]
@thing('lamp', 2, 700, shade=.10)
def _(m):
    k = m.lod; C = '#5d6f96'; m.lathe([(-.3, .24), (.45, .20), (.55, .12)], 6 if k == 0 else 4, C, cap=(False, False)); m.tube([(0, .5, 0), (0, 7.8, 0), (.35, 8.45, 0), (1.3, 8.55, 0)], [.11, .08, .07, .06], 5 if k == 0 else 3, C); m.block((1.75, 8.52, 0), (1.1, .20, .46), C, .05 if k == 0 else 0, taper=(.8, .7), bottom=False); m.face([(1.25, 8.40, .19), (1.25, 8.40, -.19), (2.25, 8.40, -.19), (2.25, 8.40, .19)], '#fff0b8', kind=GLOW)
def wheel(m, x, y, z, r, w, hub='#e6e9f0', side=1):
    n = 10 if m.lod == 0 else 6; m.lathe([(-w / 2, r * .92), (-w / 2 + .05, r), (w / 2 - .05, r), (w / 2, r * .92)] if m.lod == 0 else [(-w / 2, r), (w / 2, r)], n, TYRE, (x, y, z), (side, 0, 0), (False, True))
    if m.lod == 0: m.lathe([(w / 2, r * .56), (w / 2 + .03, r * .50)], n, hub, (x, y, z), (side, 0, 0), (False, True))
def car(m, body, kind, roof):
    k = m.lod; e = lambda y, z0, z1, a: [(-a, y, z0), (a, y, z0), (a, y, z1), (-a, y, z1)]; m.loft([e(.30, 2.06, -2.06, .86), e(.46, 2.16, -2.14, .92), e(.80, 2.10, -2.12, .92), e(.94, 1.92, -2.0, .84)] if k == 0 else [e(.32, 2.1, -2.1, .9), e(.92, 2.0, -2.05, .9)], body, (True, True), kind=kind); m.loft([e(.93, .98, -1.42, .82), e(1.44, .22, -1.08, .64)], '#64809a', (False, False), kind=GLASS); m.loft([e(1.40, .30, -1.16, .68), e(1.50, .20, -1.04, .62)], roof, (False, True), kind=kind if roof == body else 0)
    if k == 0:
        for s in (-1, 1): m.panel((s * .62, .68, 2.13), (0, 0, 1), .34, .20, '#fff6d6', .03, kind=GLOW); m.panel((s * .64, .70, -2.12), (0, 0, -1), .30, .18, '#ff6a55', .03); m.block((s * .73, 1.18, -.12), (.06, .50, .09), body, 0, rot=rz(s * .32), kind=kind)
        m.block((0, .42, 2.14), (1.7, .16, .12), '#e6e9f0', .03, bottom=True); m.block((0, .42, -2.14), (1.7, .16, .12), '#e6e9f0', .03, bottom=True)
    for s in (-1, 1): [wheel(m, s * .82, .33, z, .34, .26, side=s) for z in (1.32, -1.32)]
thing('car', 2, 420, shade=.42)(lambda m: car(m, '#f08a70', PLAIN, '#fff3df')); thing('car2', 2, 420, shade=.42)(lambda m: car(m, T0, TINT, '#fff3df'))
@thing('truck', 3, 800, shade=.42)
def _(m):
    k = m.lod; e = lambda y, z0, z1, a: [(-a, y, z0), (a, y, z0), (a, y, z1), (-a, y, z1)]; m.block((0, .95, -.2), (1.0, .34, 7.6), '#5d6480', 0, bottom=True); m.loft([e(.72, 3.95, 1.95, 1.14), e(1.72, 4.02, 1.95, 1.17), e(1.86, 3.98, 1.95, 1.15)], T0, (True, False), kind=TINT); m.loft([e(1.86, 3.96, 1.95, 1.12), e(2.72, 3.55, 1.98, 1.02)], '#64809a', (False, False), kind=GLASS); m.loft([e(2.68, 3.66, 1.93, 1.09), e(2.88, 3.52, 2.0, 1.0)], '#fff3df', (True, True))
    if k == 0:
        for s in (-1, 1): m.panel((s * .82, 1.15, 4.0), (0, .06, 1), .36, .28, '#fff6d6', .04, kind=GLOW); m.block((s * 1.0, 2.3, 3.72), (.10, .85, .12), T0, 0, rot=rx(-.42), kind=TINT)
        m.panel((0, 1.2, 4.0), (0, .06, 1), 1.0, .36, '#4c5670', .03); m.block((0, .66, 4.02), (2.35, .34, .26), '#e6e9f0', .06, bottom=True)
    C, C2 = '#f3ead8', '#e2d4ba'; Q = lambda z, s=1.: [(-1.2 * s, 1.15, z), (-1.22 * s, 2.35, z), (-.86 * s, 2.88, z), (0, 3.02 * (1 if s == 1 else .995), z), (.86 * s, 2.88, z), (1.22 * s, 2.35, z), (1.2 * s, 1.15, z)]; n = 5 if k == 0 else 1
    for i in range(n): z0, z1 = 1.6 - 5.6 * i / n, 1.6 - 5.6 * (i + 1) / n; m.loft([Q(z0), Q((z0 + z1) / 2, .97 if k == 0 else 1), Q(z1)], C if i % 2 else C2, (i == 0, i == n - 1))
    for s in (-1, 1): [wheel(m, s * 1.0, .55, z, .56, .36, side=s) for z in (3.0, -1.7, -2.95)]
@thing('rubble', 2, 320, shade=.28)
def _(m): rubble(m, 0, 0, 2.5, 24, ('#d98a68', '#c4bbb5', '#ece6de'), 3, .75)
@thing('rubble_m', 2, 320, shade=.28)
def _(m): rubble(m, 0, 0, 2.5, 24, (MUD, MUD2, '#f9d9ae'), 8, .75)

if __name__ == '__main__':
    import sys; pk = Pack(); H = {}; tot = [0, 0, 0]
    for name, d in REG.items():
        L = []; r = 0; h0, h1 = 9e9, -9e9
        for k in range(d['lods']):
            m = M(k, 1); d['f'](m); near = k == 0; big = name in ('crane', 'ship', 'warehouse', 'column', 'silo', 'watertower', 'mast', 'radar', 'clocktower'); g = m.mesh(rays=36 if near else 20, dist=3.4 if big else 2.2, ground=-1e9 if name in ('bridge', 'ship') else .0, floor=.34); L.append(pk.add(g)); 
            if k == 0: r = float(np.abs(np.hypot(g['P'][:, 0], g['P'][:, 2])).max()); h0, h1 = float(g['P'][:, 1].min()), float(g['P'][:, 1].max())
            tot[k] += L[-1][1] // 3
        H[name] = dict(l=L, r=round(r, 2), h0=round(h0, 2), h1=round(h1, 2), tree=int(d['tree']), leafy=int(d['leafy']), fade=d['fade'], shade=d.get('shade', .3)); print(f"{name:12s} {[x[1] // 3 for x in L]} r {r:.1f} h {h1:.1f}")
    print('bytes', pk.write(HERE + '/../public/assets/props.low', dict(props=H)), 'corners', pk.nv, 'triangles', tot)
