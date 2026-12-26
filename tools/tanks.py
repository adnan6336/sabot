"""the eight tanks in the faceted style: the plans of the first version, read with fewer, thicker and rounder parts
python3 tanks.py [id ...]  -> public/assets/tanks.low"""
import sys, os, json, math, struct
HERE = os.path.dirname(os.path.abspath(__file__)); OLD = '/home/claude/work/tools'; sys.path.insert(0, OLD)
import numpy as np, bpy
import tanklib as T, vehicle as Vm
sys.path.insert(0, HERE); import kit
from kit import ctypes, lib
A, nrm, PI = T.A, T.nrm, math.pi; N = T.Node
PAINT, DARK, RUBBER, GLASS, FABRIC, STEEL, LAMP, HOLE, PAINT2, RED, WOOD, BURNT = range(12)
SHELL, PLATE, WHEELP, FAB2, LINK, PAD, SKIN = 12, 13, 14, 15, 16, 17, 18; NM = 19
# colour of each material and of its cut edges; kind: 0 plain, 1 painted with the pattern, 3 glass, 4 lamp, 5 painted plain
COL = {PAINT: ('#e4e4e4', 1), SHELL: ('#dadada', 1), PLATE: ('#efefef', 1), PAINT2: ('#c4c4c4', 5), WHEELP: ('#e2e2e2', 5), DARK: ('#5c6078', 0), RUBBER: ('#4b485e', 0), GLASS: ('#7fd6ea', 3), FABRIC: ('#dcc08a', 0), FAB2: ('#b9a878', 0), STEEL: ('#a3abc0', 0), LAMP: ('#fff2c0', 4), HOLE: ('#3a3546', 0), RED: ('#ff6d58', 0), WOOD: ('#c8925e', 0), BURNT: ('#9a6a56', 0), LINK: ('#5f5c74', 0), PAD: ('#807f98', 0), SKIN: ('#cfcfcf', 1)}
EDGE = {PAINT: '#ffffff', SHELL: '#ffffff', PLATE: '#ffffff', PAINT2: '#e6e6e6', WHEELP: '#ffffff', SKIN: '#f2f2f2'}
D = dict(lod=0)
def quad_n(q): return nrm(np.cross(q[1] - q[0], q[3] - q[0]))
# ---------------------------------------------------------------- what gets left out, and how thick edges are cut
def add(s, verts, faces, mat=PAINT, bevel=0.0, seg=1, ang=12, smooth=True, keep=False, force=False, shade=0.):
    v = np.asarray(verts, float); e = np.sort(v.max(0) - v.min(0))[::-1]; L = D['lod']
    if not force:
        if L == 0 and (e[0] < .13 or e[1] < .05): return
        if L == 1 and (e[0] < .40 or e[1] < .13): return
        if L == 2 and (e[0] < 1.0 or e[1] < .24): return
    big = e[0] > 1.0 and e[1] > .35; b = 0 if L or bevel <= 0 else (.045 if big else .028 if e[0] > .45 else .016 if e[0] > .22 else 0)
    if mat == PAINT and big: mat = SHELL
    s.parts.append(dict(v=v, f=[tuple(f) for f in faces], mat=mat, bevel=b, seg=1, ang=max(ang, 22), smooth=False, grp=s.grp, keep=keep, shade=shade))
N.add = add
def segs(r, seg): L = D['lod']; k = (12 if r > .55 else 10 if r > .24 else 8 if r > .10 else 6 if r > .045 else 5); return min(seg, k if L == 0 else max(4, int(k * (.75 if L == 1 else .6))))
def cyl(s, p0, p1, r0, r1=None, seg=20, mat=PAINT, bevel=0.0, cap=(True, True), **k):
    p0, p1 = A(*p0), A(*p1); r1 = r0 if r1 is None else r1; u, w, _ = T.frame(p1 - p0); n = segs(max(r0, r1), seg); t = np.linspace(0, 2 * PI, n, endpoint=False) + PI / n; c = np.outer(np.cos(t), u) + np.outer(np.sin(t), w); s.loft([p0 + c * r0, p1 + c * r1], mat, 0, cap=cap, ang=40, keep=True, **{q: v for q, v in k.items() if q in ('force', 'shade')})
def lathe(s, prof, p0, axis, seg=24, mat=PAINT, bevel=0.0, cap=(False, False), ang=30, **k):
    p0 = A(*p0); u, w, n = T.frame(axis); R = max(r for _, r in prof); P = [prof[0]]
    for i, (d, r) in enumerate(prof[1:-1], 1): # steps too small to see are left out
        if math.hypot(d - P[-1][0], r - P[-1][1]) > max(.028, R * .10): P.append((d, r))
    P.append(prof[-1])
    if P[-1][1] < .01: cap = (cap[0], True); P = P[:-1] if len(P) > 2 or P[0][1] > .01 else P; P = P if len(P) > 1 else [(P[0][0] - .004, P[0][1])] + P
    m = segs(R, seg); t = np.linspace(0, 2 * PI, m, endpoint=False) + PI / m; c = np.outer(np.cos(t), u) + np.outer(np.sin(t), w); s.loft([p0 + n * d + c * max(r, 1e-4) for d, r in P], mat, 0, cap=cap, ang=ang, keep=True, **{q: v for q, v in k.items() if q in ('force', 'shade')})
def tube(s, pts, r, seg=8, mat=PAINT, twist=0.0, lobes=0, closed=False, cap=True, **k):
    if D['lod'] or r < .016: return
    pts = [A(*p) for p in pts]; L = sum(np.linalg.norm(b - a) for a, b in zip(pts, pts[1:])); st = max(1, int(len(pts) / max(3, L / .22))); q = pts[::st] + ([] if (len(pts) - 1) % st == 0 else [pts[-1]]); rings = []; up = A(.13, 1, .21); n = len(q); m = 4 if r < .05 else 6; r = max(r, .022)
    for i, p in enumerate(q):
        a = q[i - 1] if i else (q[-2] if closed else p); b = q[i + 1] if i < n - 1 else (q[1] if closed else p); t = nrm(b - a); u = nrm(np.cross(up, t)); w = np.cross(t, u); up = w; th = np.linspace(0, 2 * PI, m, endpoint=False); rings.append(p + np.outer(np.cos(th) * r, u) + np.outer(np.sin(th) * r, w))
    s.loft(rings, mat, 0, cap=(cap and not closed, cap and not closed), ang=50, keep=True, force=True)
N.cyl, N.lathe, N.tube = cyl, lathe, tube
none = lambda *a, **k: None
for q in ('bolt', 'bolts_line', 'weld', 'handle', 'hinge', 'cable', 'eye', 'shackle', 'shovel'): setattr(N, q, none)
CNT = [0]; CNTS = {}
def plate(s, q, th=0.014, inset=0.012, bolts=None, mat=PAINT, bevel=0.006, r=0.016, sink=0.02, edge=0.045, seg=1):
    q = [A(*p) for p in q]; n = quad_n(q); L = [np.linalg.norm(q[i] - q[i - 1]) for i in range(4)]; w, h = (L[1] + L[3]) / 2, (L[0] + L[2]) / 2; CNT[0] += 1
    if D['lod'] == 2 or (D['lod'] == 1 and (th < .03 or max(w, h) < .5)): return n
    if min(w, h) < .10: return n
    e = min(.032, min(w, h) * .12) + (0 if th < .03 else .004); c = sum(q) / 4
    def ins(p, i, e): a, b = q[(i + 1) % 4] - p, q[i - 1] - p; return p + nrm(a) * e + nrm(b) * e
    qi = [ins(p, i, e) for i, p in enumerate(q)]; t = max(th * 1.15, .020); m = PLATE if mat == PAINT else mat; sh = (.0, -.045, .02, -.02)[CNT[0] % 4]
    if t < .034: s.add([p + n * t for p in qi], [(0, 1, 2, 3)], m, 0, force=True, keep=True, shade=sh); return n
    ch = min(.02, t * .5); qt = [ins(p, i, e + ch) for i, p in enumerate(q)]; s.add([*[p - n * .005 for p in qi], *[p + n * t for p in qt]], [(4, 5, 6, 7)], m, 0, force=True, keep=True, shade=sh); s.add([*[p - n * .005 for p in qi], *[p + n * t for p in qt]], [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)], SKIN, 0, force=True, keep=True, shade=.10); return n
def bricks(s, q, nu, nv, th=0.07, gap=0.014, tilt=0.0, bevel=0.009, mat=PAINT, bolts=True):
    q = [A(*p) for p in q]; n = quad_n(q); L = D['lod']
    if L == 2: return
    if L == 1: s.add([*[p - n * .005 for p in q], *[p + n * th for p in q]], [(4, 5, 6, 7)] + [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)], PLATE, 0, force=True, keep=True); return
    lu, lv = np.linalg.norm(q[1] - q[0]), np.linalg.norm(q[3] - q[0]); nu, nv = max(1, min(nu, round(lu / .24))), max(1, min(nv, round(lv / .20)))
    for i in range(nu):
        for j in range(nv):
            c = [s.quad_uv(q, *uv) for uv in ((i / nu, j / nv), ((i + 1) / nu, j / nv), ((i + 1) / nu, (j + 1) / nv), (i / nu, (j + 1) / nv))]; m = sum(c) / 4; lo = [p + nrm(m - p) * .017 for p in c]; hi = [p + nrm(m - p) * .045 for p in c]; t = [th * (1 - tilt), th * (1 - tilt), th * (1 + tilt), th * (1 + tilt)]; V = [*[p - n * .005 for p in lo], *[p + n * t[k] for k, p in enumerate(hi)]]; sh = (.0, -.05, .025)[(i * 2 + j) % 3]
            s.add(V, [(4, 5, 6, 7)], PLATE, 0, force=True, keep=True, shade=sh); s.add(V, [(k, (k + 1) % 4, 4 + (k + 1) % 4, 4 + k) for k in range(4)], SKIN, 0, force=True, keep=True, shade=.12)
N.plate, N.bricks = plate, bricks
def grille(s, c, u, v, slats=8, depth=0.05, frame_w=0.03, mat=PAINT, cross=0, slat_mat=None, tilt=0.5):
    c, u, v = A(*c), A(*u), A(*v); lu, lv = np.linalg.norm(u), np.linalg.norm(v); n = np.cross(u / lu, v / lv)
    if D['lod'] == 2 or (D['lod'] and lu * lv < .05): return
    s.add([c - u - v + n * .022, c + u - v + n * .022, c + u + v + n * .022, c - u + v + n * .022], [(0, 1, 2, 3)], HOLE, 0, force=True, keep=True)
    if D['lod']: return
    if lv > lu: u, v, lu, lv = v, u, lv, lu
    k = max(2, min(5, int(lv * 2 / .11))); w = lv * 2 / k * .28; d = v / lv; nn = n if np.cross(u, v) @ n > 0 else n
    for i in range(k): o = c + d * (-lv + lv * 2 * (i + .5) / k); s.box(o + n * .035, (lu * 2 * .94, .03, w * 2), PAINT, 0, rot=np.stack([u / lu, n, d], 1), force=True)
N.grille = grille; N.mesh_grille = lambda s, c, u, v, nu=14, nv=10, depth=0.035, frame_w=0.035, mat=PAINT: grille(s, c, u, v)
def periscope(s, p, d, w=0.17, h=0.075, dp=0.09, mat=PAINT):
    if D['lod']: return
    p, d = A(*p), nrm(A(d[0], 0, d[2])); u = np.cross(A(0, 1, 0), d); w, h, dp = max(w, .17), max(h, .10), max(dp, .11); R = np.stack([u, A(0, 1, 0), d], 1); s.box(p + A(0, h / 2, 0), (w, h, dp), PAINT, 0, rot=R, force=True); g = p + A(0, h * .56, 0) + d * (dp / 2 + .006); a, b = u * w * .38, A(0, h * .28, 0); s.add([g - a - b, g + a - b, g + a + b, g - a + b], [(0, 1, 2, 3)], GLASS, 0, force=True, keep=True)
N.periscope = periscope
def hatch(s, p, r=0.3, scopes=0, yaw0=0.0, lid=True, h=0.06, mat=PAINT):
    if D['lod'] == 2: return
    p = A(*p); up = A(0, 1, 0); s.lathe([(-.03, r * 1.2), (h * .9, r * 1.12)], p, up, 10, SKIN, cap=(False, True), force=True); s.lathe([(h * .9, r * .92), (h * 1.75, r * .74)], p, up, 10, PLATE, cap=(False, True), force=True)
    if D['lod'] == 0:
        for i in range(min(scopes, 5)): a = yaw0 + i / max(1, min(scopes, 5)) * 2 * PI; d = A(math.sin(a), 0, math.cos(a)); s.periscope(p + d * r * 1.26, d, .17, .10, .11)
def hatch_rect(s, p, w, d, n=(0, 1, 0), fwd=(0, 0, 1), th=0.03, mat=PAINT):
    if D['lod'] == 2: return
    n = nrm(n); f = nrm(np.asarray(fwd, float) - n * np.dot(fwd, n)); u = np.cross(n, f); R = np.stack([u, n, f], 1); s.box(A(*p) + n * th * .4, (w * 1.08, max(.05, th), d * 1.08), SKIN, .02, rot=R, force=True); s.box(A(*p) + n * (th * .9 + .02), (w * .84, .05, d * .84), PLATE, .02, rot=R, force=True)
N.hatch, N.hatch_rect = hatch, hatch_rect
def smoke_tubes(s, p, d, up, rows, cols, r=0.04, L=0.26, sp=0.1, fan=0.0, side=1):
    if D['lod']: return
    p, d, up = A(*p), nrm(d), nrm(up); u = nrm(np.cross(up, d)); r *= 1.22; cols = min(cols, 3); sp = max(sp, r * 2.25)
    for i in range(rows):
        for j in range(cols): q = p + u * sp * (j - (cols - 1) / 2) + up * sp * (i - (rows - 1) / 2); dd = nrm(d + u * fan * (j - (cols - 1) / 2)); a, b, nn = T.frame(dd); t = np.arange(6) * PI / 3; c = np.outer(np.cos(t), a) + np.outer(np.sin(t), b); s.loft([q - dd * .03 + c * r, q + dd * L + c * r], PAINT, 0, cap=(False, False), keep=True, force=True); s.add(q + dd * (L - .01) + c * r * .98, [tuple(range(6))], HOLE, 0, force=True, keep=True)
N.smoke_tubes = smoke_tubes
def headlight(s, p, d, r=0.075, guard=True, twin=False):
    if D['lod']: return
    p, d = A(*p), nrm(d); u, w, n = T.frame(d); r = max(r * 1.25, .085); t = np.arange(8) * PI / 4 + PI / 8; c = np.outer(np.cos(t), u) + np.outer(np.sin(t), w)
    for k in ((-1, 1) if twin else (0,)): q = p + u * k * r * 1.2; s.loft([q - n * r * 1.1 + c * r * .7, q + n * r * .2 + c * r], PAINT, 0, cap=(True, False), keep=True, force=True); s.add(q + n * r * .2 + c * r * .98, [tuple(range(8))], DARK, 0, force=True, keep=True); s.add(q + n * r * .24 + c * r * .74, [tuple(range(8))], LAMP, 0, force=True, keep=True)
N.headlight = headlight
def soft(s, c, sz, mat, R=None, band=True): # canvas things: a pillow and a strap
    if D['lod'] == 2: return
    c = A(*c); R = np.eye(3) if R is None else R; x, y, z = np.asarray(sz, float) / 2; b = min(x, y, z) * .45
    def ring(yy, e, k): X, Z_ = x - e, z - e; q = k; return np.array([(X - q, yy, Z_), (X, yy, Z_ - q), (X, yy, -Z_ + q), (X - q, yy, -Z_), (-X + q, yy, -Z_), (-X, yy, -Z_ + q), (-X, yy, Z_ - q), (-X + q, yy, Z_)]) @ np.asarray(R).T + c
    s.loft([ring(-y, b, b * .6), ring(-y + b, 0, b), ring(y - b, 0, b), ring(y, b, b * .6)] if D['lod'] == 0 else [ring(-y, 0, b), ring(y, b * .6, b)], mat, 0, ang=60, keep=True, force=True)
    if D['lod'] == 0 and band:
        for t in ((-.4, .4) if x > .3 else (0,)): s.box(c + np.asarray(R) @ A(t * x * 1.2, 0, 0), (.055, y * 2.05, z * 2.05), DARK, 0, rot=R, force=True)
def bag(s, c, sz, seed=0, mat=FABRIC, straps=1, rot=0.0, puff=0.34, div=6): soft(s, c, sz, FABRIC if seed % 2 else FAB2, kit.ry(rot), straps > 0)
def roll(s, p0, p1, r=0.1, seed=0, mat=FABRIC, straps=2):
    if D['lod'] == 2: return
    p0, p1 = A(*p0), A(*p1); u, w, n = T.frame(p1 - p0); L = np.linalg.norm(p1 - p0); t = np.linspace(0, 2 * PI, 7, endpoint=False); c = np.outer(np.cos(t), u) + np.outer(np.sin(t), w); s.loft([p0 + c * r * .7, p0 + n * .04 + c * r, p1 - n * .04 + c * r, p1 + c * r * .7], FABRIC if seed % 2 else FAB2, 0, keep=True, force=True)
    if D['lod'] == 0:
        for q in ((.25, .75) if L > .6 else (.5,)): e = p0 + n * L * q; s.loft([e - n * .025 + c * r * 1.06, e + n * .025 + c * r * 1.06], DARK, 0, cap=(False, False), keep=True, force=True)
def case(s, c, sz, mat=PAINT, ribs=2, rot=None):
    R = np.eye(3) if rot is None else np.asarray(rot); s.box(c, sz, mat, .02, rot=R, shade=.03)
    if D['lod'] == 0: s.box(A(*c) + R @ A(0, sz[1] * .26, 0), (sz[0] * 1.05, max(.04, sz[1] * .14), sz[2] * 1.05), SKIN if mat == PAINT else mat, 0, rot=R)
def jerry(s, c, rot=0.0, mat=PAINT2): s.box(c, (.36, .44, .17), RED if False else PAINT2, .03, rot=kit.ry(rot), force=D['lod'] == 0); s.box(A(*c) + A(0, .25, 0), (.12, .06, .08), DARK, 0, rot=kit.ry(rot), force=D['lod'] == 0) if D['lod'] == 0 else None
N.bag, N.roll, N.case, N.jerry = bag, roll, case, jerry
def basket(s, poly, y0, y1, rails=3, posts=2, r=0.013, mat=PAINT, floor=True):
    P = [A(x, 0, z) for x, z in poly]
    if D['lod']: return
    for y in (y0, y1):
        for a, b in zip(P, P[1:]):
            d = b - a; L = np.linalg.norm(d)
            if L > .05: s.box((a + b) / 2 + A(0, y, 0), (.045, .045, L + .04), SKIN, 0, rot=np.stack([nrm(np.cross(A(0, 1, 0), d)), A(0, 1, 0), d / L], 1), force=True)
    for i in range(len(P) - 1):
        L = np.linalg.norm(P[i + 1] - P[i]); m = max(1, int(L / .42))
        for j in range(m + (1 if i == len(P) - 2 else 0)): q = P[i] + (P[i + 1] - P[i]) * j / m; s.box(q + A(0, (y0 + y1) / 2, 0), (.04, y1 - y0, .04), SKIN, 0, force=True)
def slat(s, a, b, y0, y1, bars=7, posts=4, r=0.011, off=(0, 0, 0), mat=PAINT, first=True, last=True):
    a, b, o = A(*a), A(*b), A(*off); d = b - a; L = np.linalg.norm(d); R = np.stack([nrm(np.cross(A(0, 1, 0), d)), A(0, 1, 0), d / L], 1); n = max(3, int((y1 - y0) / .13)) + 1
    if D['lod'] == 2: return
    if D['lod']: n = 3
    for i in range(n): s.box((a + b) / 2 + A(0, y0 + (y1 - y0) * i / (n - 1), 0) + o, (.03, .04, L), SKIN, 0, rot=R, force=True)
    k = max(2, int(L / .7) + 1)
    if D['lod'] == 0:
        for i in range(k): s.box(a + d * i / (k - 1) + A(0, (y0 + y1) / 2, 0) + o * .8, (.05, y1 - y0 + .05, .05), PAINT, 0, rot=R, force=True)
N.basket, N.slat = basket, slat
def antenna(s, p, h=1.5, tilt=(0, 0)):
    if D['lod'] == 2: return
    p = A(*p); d = nrm(A(tilt[0], 1, tilt[1])); u, w, _ = T.frame(d); t = np.arange(4) * PI / 2; c = np.outer(np.cos(t), u) + np.outer(np.sin(t), w); s.loft([p + c * .06, p + d * .16 + c * .035], DARK, 0, keep=True, force=True); s.loft([p + d * .15 + c * .017, p + d * h + c * .009], DARK, 0, keep=True, force=True)
def exhaust(s, p, d, r=0.12, L=0.35, mat=BURNT): p, d = A(*p), nrm(d); s.lathe([(-.06, r), (L * .98, r * 1.08)], p, d, 8, BURNT, force=D['lod'] == 0); (s.lathe([(L * .85, r * 1.2), (L, r * 1.2), (L + .005, r * .8)], p, d, 8, DARK, force=True), s.lathe([(L * .97, r * .85), (L * .97 + .004, .001)], p, d, 8, HOLE, force=True)) if D['lod'] == 0 else None
def spare_links(s, c, u, v, n, cnt=3, w=0.5, pitch=0.16):
    if D['lod']: return
    c, u, v, n = A(*c), nrm(u), nrm(v), nrm(n); p = pitch * 1.25; cnt = max(2, round(cnt * pitch / p))
    for i in range(cnt): q = c + v * p * (i - (cnt - 1) / 2); R = np.stack([u, n, v], 1); s.box(q, (w, .06, p * .84), LINK, 0, rot=R, force=True); s.box(q + n * .04, (w * .8, .04, p * .4), PAD, 0, rot=R, force=True)
def missile_box(s, c, sz, tubes=(2, 2), d=(0, 0, 1)):
    c = A(*c); s.box(c, sz, PAINT, .03, force=True)
    if D['lod'] == 2: return
    for i in range(tubes[0]):
        for j in range(tubes[1]): q = c + A((i - (tubes[0] - 1) / 2) * sz[0] / tubes[0], (j - (tubes[1] - 1) / 2) * sz[1] / tubes[1], sz[2] / 2); r = min(sz[0] / tubes[0], sz[1] / tubes[1]) * .42; n = 8; t = np.arange(n) * 2 * PI / n + PI / 8; k = np.stack([np.cos(t), np.sin(t), 0 * t], 1); s.add(q + A(0, 0, .012) + k * r, [tuple(range(n))], SKIN, 0, force=True, keep=True, shade=.1); s.add(q + A(0, 0, .022) + k * r * .8, [tuple(range(n))], RED if D['lod'] == 0 else HOLE, 0, force=True, keep=True)
N.antenna, N.exhaust, N.spare_links, N.missile_box = antenna, exhaust, spare_links, missile_box
# ---------------------------------------------------------------- parts of their own
def barrel(nd, muzzle_z, breech_z, y, r, sleeve=(), evac=None, brake=None, x=0.0, collar=True, square=False, mrs=True):
    P = (x, y, 0); L = D['lod']; end = muzzle_z; R = r * 1.42; ln = end - breech_z
    def seg(prof, mat, sh=0.): nd.lathe(prof, P, (0, 0, 1), 10 if L == 0 else 6, mat, force=True, shade=sh)
    big = r > .045; g = lambda a, b, ra, rb, m=PAINT, sh=0.: seg([(a, ra), (b, rb)], m, sh)
    if square and L < 2: a, b = min(s[0] for s in sleeve), max(s[1] for s in sleeve); h = r * 2.05; nd.box((x, y, (a + b) / 2), (h * 2, h * 2, b - a), SHELL, .03, force=True); [nd.box((x, y, a + (b - a) * q), (h * 2.16, h * 2.16, .07), PLATE, 0, force=True) for q in (.1, .5, .9)] if L == 0 else None; g(b - .02, end - .1, R, R * .92)
    else: g(breech_z, breech_z + ln * .30, R * 1.45, R * 1.38); g(breech_z + ln * .30, end - .06, R * 1.02, R * .95)
    if not square and L < 2:
        for a, b in sleeve:
            a = max(a, breech_z + ln * .32)
            if b - a < .25: continue
            k = max(1, round((b - a) / .75))
            for i in range(k): u, v = a + (b - a) * i / k, a + (b - a) * (i + 1) / k; seg([(u + .012, R * 1.02), (u + .03, R * 1.22), (v - .03, R * 1.22), (v - .012, R * 1.02)], PLATE if i % 2 else PAINT, 0)
    if evac: a, b, er = evac; er = max(er * 1.16, R * 1.5); seg([(a, R), (a + .10, er), (b - .10, er), (b, R)], SHELL if L else PAINT, .04)
    if brake == 'slot' and L < 2: zb = end - .52; nd.box((x, y, (zb + end) / 2), (r * 4.3, r * 3.2, .52), DARK, .02, force=True); [nd.box((x, y, zb + .13 + i * .17), (r * 4.45, r * 2.1, .07), HOLE, 0, force=True) for i in range(2)] if L == 0 else None
    elif brake == 'pepper': zb = end - .58; seg([(zb, R), (zb + .04, R * 1.36), (end, R * 1.30)], DARK); [seg([(zb + .13 + i * .15, R * 1.40), (zb + .19 + i * .15, R * 1.40)], HOLE) for i in range(3)] if L == 0 else None
    else: seg([(end - .30, R * .98), (end - .26, R * 1.30), (end, R * 1.22)], SKIN if L == 0 else PAINT, -.12)
    if L < 2: seg([(end + .001, R * 1.24 if brake != 'slot' else r * 1.5), (end + .004, r * .92)], STEEL if brake else SKIN, .1); seg([(end + .006, r * .95), (end + .007, .001)], HOLE)
def rws(name, p, parent='turret', kind='hmg', s=1.0):
    n = N(name, p, parent); p = A(*p); s *= 1.12; P = lambda x, y, z: p + A(x, y, z) * s; L = D['lod']
    if L == 2: n.box(P(0, .22, 0), (.5 * s, .42 * s, .5 * s), PAINT, 0, force=True); return n
    n.lathe([(-.03, .20 * s), (.10 * s, .18 * s)], p, (0, 1, 0), 8, DARK, cap=(False, True), force=True); n.box(P(0, .17, -.02), (.34 * s, .13 * s, .32 * s), PAINT, .015, force=True); n.box(P(.23, .28, .02), (.17 * s, .24 * s, .34 * s), PAINT, .02, force=True); n.box(P(-.25, .27, -.04), (.20 * s, .24 * s, .34 * s), SKIN, .015, force=True); n.box(P(0, .36, -.02), (.14 * s, .15 * s, .56 * s), DARK, .015, force=True)
    n.lathe([(.22 * s, .055 * s), (.55 * s, .05 * s), (.56 * s, .032 * s), (1.12 * s, .030 * s)] if kind != 'gl' else [(.22 * s, .075 * s), (.62 * s, .07 * s)], P(0, .36, 0), (0, 0, 1), 6, DARK, cap=(False, True), force=True)
    if L == 0: q = P(.23, .30, .195); n.add([q + A(a, b, 0) * s for a, b in ((-.06, -.07), (.06, -.07), (.06, .07), (-.06, .07))], [(0, 1, 2, 3)], GLASS, 0, force=True, keep=True)
    return n
def pano(name, p, parent='turret', kind='box', s=1.0):
    n = N(name, p, parent); p = A(*p); s *= 1.08; P = lambda x, y, z: p + A(x, y, z) * s; L = D['lod']
    if L == 2: n.box(P(0, .24, 0), (.32 * s, .46 * s, .32 * s), PAINT, 0, force=True); return n
    n.lathe([(-.03, .21 * s), (.10 * s, .18 * s)], p, (0, 1, 0), 8, SKIN, cap=(False, True), force=True)
    if kind == 'drum':
        K = 8; f = lambda a, r, y: p + A(math.sin(a) * r, y, math.cos(a) * r); ro = .24 * s; h0, h1 = .10 * s, .38 * s; ring = lambda r, y: [f((i + .5) * 2 * PI / K, r, y) for i in range(K)]; n.loft([ring(ro * 1.05, h0), ring(ro * .85, h1), ring(ro * .98, h1 + .01), ring(ro * .72, h1 + .09)], PAINT, 0, keep=True, force=True)
        for i in range(K): a0, a1 = (i + .62) * 2 * PI / K, (i + 1.38) * 2 * PI / K; n.add([f(a0, ro * 1.0, h0 + .06), f(a1, ro * 1.0, h0 + .06), f(a1, ro * .87, h1 - .03), f(a0, ro * .87, h1 - .03)], [(0, 1, 2, 3)], GLASS, 0, force=True, keep=True)
    else: n.box(P(0, .28, 0), (.36 * s, .34 * s, .34 * s), PAINT, .03, taper=(.88, .88), force=True); q = P(0, .29, .168); n.add([q + A(a, b, -.014 * (b > 0)) * s for a, b in ((-.12, -.09), (.12, -.09), (.115, .09), (-.115, .09))], [(0, 1, 2, 3)], GLASS, 0, force=True, keep=True); n.box(P(0, .47, .02), (.38 * s, .05 * s, .40 * s), SKIN, 0, force=True)
    return n
def ring(r, x, n, ph=0.): t = np.arange(n) * 2 * PI / n + ph; return np.stack([0 * t + x, np.cos(t) * r, np.sin(t) * r], 1)
def roadwheel(r, w, style=0, seg=28):
    nd = N('wheel'); h = w / 2; L = D['lod']; k = (10, 8, 6)[L]; X = lambda P, m, cap=(False, False), sh=0.: nd.loft([ring(q, x, k) for x, q in P], m, 0, cap=cap, keep=True, force=True, shade=sh)
    if L == 2: X([(-h, r), (h, r), (h, r * .5)], RUBBER); X([(h, r * .5), (h + .01, .001)], WHEELP); return nd
    if L: X([(-h, r), (h, r), (h, r * .74)], RUBBER); X([(h, r * .74), (h * .8, r * .30)], WHEELP, (False, True)); return nd
    X([(-h, r), (h * .84, r), (h, r * .92), (h, r * .74)], RUBBER); X([(h, r * .74), (h * .68, r * .40)], WHEELP); X([(h * .68, r * .36), (h * 1.05, r * .26)], WHEELP, (False, True), .10)
    if L == 0:
        for i in range(5): a = i * 2 * PI / 5; d, e = A(0, math.sin(a), math.cos(a)), A(0, math.cos(a), -math.sin(a)); c = d * r * .485 + A(h * .70 + .008, 0, 0); q = r * .085; nd.add([c + d * q, c + e * q, c - d * q, c - e * q], [(0, 1, 2, 3)], DARK, 0, force=True, keep=True)
    return nd
def sprocket(r, w, teeth=12):
    nd = N('sprocket'); L = D['lod']; h = w * .42
    if L: X = lambda P, m: nd.loft([ring(q, x, 8 if L == 1 else 6) for x, q in P], m, 0, cap=(False, False), keep=True, force=True); X([(-h, r * .94), (h, r * .94), (h, r * .5)], STEEL); nd.loft([ring(r * .5, h, 8 if L == 1 else 6), ring(r * .3, h + .04, 8 if L == 1 else 6)], WHEELP, 0, cap=(False, True), keep=True, force=True); return nd
    k = 9; star = lambda x: np.array([(x, math.cos(a) * q, math.sin(a) * q) for i in range(k) for a, q in (((i - .30) * 2 * PI / k, r * .84), ((i - .12) * 2 * PI / k, r * 1.02), ((i + .12) * 2 * PI / k, r * 1.02), ((i + .30) * 2 * PI / k, r * .84))])
    nd.loft([star(h - .07), star(h)], STEEL, 0, cap=(False, True), keep=True, force=True); nd.loft([ring(r * .62, -h, 9), ring(r * .62, h - .05, 9)], DARK, 0, cap=(False, False), keep=True, force=True); nd.loft([star(-h), star(-h + .07)], STEEL, 0, cap=(True, True), keep=True, force=True); nd.loft([ring(r * .56, h + .005, 9), ring(r * .40, h + .05, 9)], WHEELP, 0, cap=(False, True), keep=True, force=True)
    for i in range(6): a = i * PI / 3; d, e = A(0, math.sin(a), math.cos(a)), A(0, math.cos(a), -math.sin(a)); c = d * r * .70 + A(h + .008, 0, 0); q = r * .055; nd.add([c + d * q, c + e * q, c - d * q, c - e * q], [(0, 1, 2, 3)], DARK, 0, force=True, keep=True)
    return nd
def tire(r, w, seg=36):
    nd = N('tire'); h = w / 2; L = D['lod']; k = (16, 10, 8)[L]; X = lambda P, m, sh=0.: nd.loft([ring(q, x, k) for x, q in P], m, 0, cap=(False, False), keep=True, force=True, shade=sh); X([(-h * .9, r * .55), (-h, r * .80), (-h * .78, r * .96), (h * .78, r * .96), (h, r * .80), (h * .92, r * .56)] if L < 2 else [(-h, r * .9), (h, r * .9), (h, r * .55)], RUBBER); X([(h * .92, r * .56), (h * .72, r * .48), (h * .72, r * .30)], WHEELP); nd.loft([ring(r * .30, h * .72, k), ring(r * .22, h * .98, k)], WHEELP, 0, cap=(False, True), keep=True, force=True, shade=.10)
    if L == 0:
        for i in range(k):
            for sg in (1, -1): a = (i + (.25 if sg > 0 else .75)) * 2 * PI / k; f = lambda x, q, da: A(x, math.sin(a + da) * q, math.cos(a + da) * q); lo = [f(sg * h * .05, r * .95, -.09), f(sg * h * .05, r * .95, .09), f(sg * h * .86, r * .93, .15), f(sg * h * .86, r * .93, -.03)]; hi = [f(sg * h * .07, r * 1.005, -.06), f(sg * h * .07, r * 1.005, .06), f(sg * h * .80, r * 1.0, .12), f(sg * h * .80, r * 1.0, .0)]; nd.loft([lo, hi], LINK, 0, cap=(False, True), force=True, shade=.10)
        for i in range(6): a = i * PI / 3; d, e = A(0, math.sin(a), math.cos(a)), A(0, math.cos(a), -math.sin(a)); c = d * r * .39 + A(h * .72 + .008, 0, 0); q = r * .045; nd.add([c + d * q, c + e * q, c - d * q, c - e * q], [(0, 1, 2, 3)], DARK, 0, force=True, keep=True)
    return nd
STRETCH = 1.62 # links are longer than the real ones: fewer to draw, easier to see turning
def track_link(pitch, w):
    n = N('link'); p = pitch * STRETCH; L = D['lod']; q = lambda y, a, b: [(-a, y, -b), (a, y, -b), (a, y, b), (-a, y, b)]
    if L: n.loft([q(-.05, w * .49, p * .47), q(.025, w * .5, p * .49)], LINK, 0, cap=(True, False), force=True, keep=False); return n
    n.loft([q(-.040, w * .485, p * .40), q(.024, w * .5, p * .455)], LINK, 0, cap=(True, True), force=True, keep=False); n.loft([q(-.072, w * .40, p * .17), q(-.036, w * .44, p * .27)], PAD, 0, cap=(True, False), force=True, keep=False); return n
def clear(): T.DECALS.clear(); CNT[0] = 0
for M_ in (T, Vm):
    for k, f in dict(barrel=barrel, rws=rws, pano=pano, roadwheel=roadwheel, sprocket=sprocket, tire=tire, track_link=track_link, clear=clear).items(): setattr(M_, k, f)

# ---------------------------------------------------------------- faces out of Blender: cut edges get their own colour
def faces(node):
    """triangles of a node: corners, colour, kind, group"""
    G = {}
    for p in node.parts: G.setdefault((p['bevel'], p['ang'], p['keep'], p['mat'], p['grp'], round(p['shade'], 3)), []).append(p)
    out = []
    for (b, ang, keep, mat, grp, sh), ps in G.items():
        V, F, o = [], [], 0
        for p in ps: V.append(p['v']); F += [tuple(i + o for i in f) for f in p['f']]; o += len(p['v'])
        me = bpy.data.meshes.new('m'); me.from_pydata(T.to_bl(np.concatenate(V)).tolist(), [], F); me.materials.append(MATS[0]); me.materials.append(MATS[1]); me.update()
        if not keep:
            import bmesh; bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
        ob = bpy.data.objects.new('m', me); bpy.context.scene.collection.objects.link(ob)
        if b > 0: md = ob.modifiers.new('b', 'BEVEL'); md.width = b; md.segments = 1; md.limit_method = 'ANGLE'; md.angle_limit = math.radians(26); md.use_clamp_overlap = True; md.miter_outer = 'MITER_SHARP'; md.material = 1
        dg = bpy.context.evaluated_depsgraph_get(); ev = ob.evaluated_get(dg); m2 = ev.to_mesh(); m2.calc_loop_triangles(); nt = len(m2.loop_triangles); co = np.empty(len(m2.vertices) * 3); m2.vertices.foreach_get('co', co); co = T.from_bl(co.reshape(-1, 3)); ti = np.empty(nt * 3, np.int32); m2.loop_triangles.foreach_get('vertices', ti); mi = np.empty(nt, np.int32); m2.loop_triangles.foreach_get('material_index', mi); pi = np.empty(nt, np.int32); m2.loop_triangles.foreach_get('polygon_index', pi); tri = co[ti].reshape(-1, 3, 3); base, kind = COL[mat]; c0 = kit.hx(base) * (1 + sh); c1 = kit.hx(EDGE.get(mat) or kit.lit(base, .16)); rs = np.random.default_rng(len(out) + 5); j = 1 + (rs.random(pi.max() + 1 if nt else 1) - .5) * .035; c = np.where((mi == 1)[:, None], c1, c0) * j[pi][:, None] if nt else np.zeros((0, 3)); out.append((tri, np.clip(c, 0, 255), np.full(nt, kind), np.full(nt, grp))); ev.to_mesh_clear(); bpy.data.objects.remove(ob); bpy.data.meshes.remove(me)
    if not out: return np.zeros((0, 3, 3)), np.zeros((0, 3)), np.zeros(0, int), np.zeros(0, int)
    return [np.concatenate([o[i] for o in out]) for i in range(4)]
def openness(tri, occ, rays, dist, ground):
    n = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]); n /= np.linalg.norm(n, axis=1)[:, None] + 1e-12; g = tri.mean(1); P = (tri * .92 + g[:, None] * .08).reshape(-1, 3).astype(np.float32); Q = np.repeat(n, 3, 0).astype(np.float32); O = occ.reshape(-1, 9).astype(np.float32); o = np.ones(len(P), np.float32); f = lambda a: a.ctypes.data_as(ctypes.POINTER(ctypes.c_float)); P, Q, O = P.copy(), Q.copy(), O.copy(); lib.ao(f(P), f(Q), len(P), f(O), len(O), rays, ctypes.c_float(dist), ctypes.c_float(ground), f(o)); return n, o
def cull(tri, *a): # nothing smaller than a grain survives
    ar = np.linalg.norm(np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]), axis=1); k = ar > 1e-6; return (tri[k], *[x[k] for x in a])
def head(t): b = open(f'/home/claude/work/game/public/assets/tanks/{t}.tnk', 'rb').read(); l = struct.unpack('<I', b[4:8])[0]; return json.loads(b[8:8 + l])
def tank(t, pk):
    import importlib; h = head(t); bones = h['bones']; bi = {b[0]: i for i, b in enumerate(bones)}; L, K = [], []; stat = []
    for lod in range(3):
        D['lod'] = lod; V = importlib.import_module('v_' + t).build(); sets = {}
        for k, nd in V.nodes.items():
            if k in ('wheel', 'sprocket', 'tire', 'link', 'idler') or not nd.parts: continue
            b = k[:-2] if k.endswith('_k') else k
            if b not in bi: print('  unknown node', k); continue
            tri, c, kd, gr = cull(*faces(nd)); sets.setdefault(b, []).append((tri, c, kd, gr))
        W = {k: cull(*faces(V.nodes[k])) for k in {w['mesh'] for w in h['wheels']}}; P = []
        for b, l in sets.items(): P.append((bi[b], [np.concatenate([x[i] for x in l]) for i in range(4)], A(*bones[bi[b]][2])))
        wt = []
        for i, w in enumerate(h['wheels']): tri, c, kd, gr = W[w['mesh']]; q = tri.copy(); q *= w.get('s', 1) if w['mesh'] == 'wheel' else 1; q = q if w['p'][0] > 0 else (q * A(-1, 1, 1))[:, ::-1]; wt.append((6 + i, [q + A(*w['p']), c, kd, gr], A(*w['p'])))
        if lod == 2 and h['track']: wt = [belt(h['track'], s) for s in (1, -1)]
        if lod == 0: CNTS.clear(); [CNTS.__setitem__(bones[x[0]][0], CNTS.get(bones[x[0]][0], 0) + len(x[1][0])) for x in P]; CNTS['wheels'] = sum(len(x[1][0]) for x in wt)
        root = lambda i: i if i < 1 else (0 if bones[i][0] in ('hull',) or (bones[i][1] == 0 and bones[i][0] in ('rws', 'sight')) else 1); hull = np.concatenate([x[1][0] for x in P if x[0] < 6 and root(x[0]) == 0] + [x[1][0] for x in wt] or [np.zeros((0, 3, 3))]); tur = np.concatenate([x[1][0] for x in P if root(x[0]) == 1] or [np.zeros((0, 3, 3))]); M = []
        for b, (tri, c, kd, gr), o in P + wt:
            on = b >= 6 or root(b) == 0; n, ao = openness(tri, hull if on else tur, (36, 20, 12)[lod], 1.1, 0. if on else -1e9); m = len(tri); M.append(dict(P=(tri - o).reshape(-1, 3), N=np.repeat(n, 3, 0), C=np.repeat(c, 3, 0), K=np.repeat(kd + gr * 16, 3), W=np.full(m * 3, b / 255.), O=.36 + .64 * np.clip(ao * 1.15, 0, 1)))
        g = {k: np.concatenate([m[k] for m in M]) for k in M[0]}; L.append(pk.add(g)); stat.append(L[-1][1] // 3)
        if lod < 2 and h['track']: tri, c, kd, gr = cull(*faces(V.nodes['link'])); n, ao = openness(tri, tri, 24, .3, -1e9); K.append(pk.add(dict(P=tri.reshape(-1, 3), N=np.repeat(n, 3, 0), C=np.repeat(c, 3, 0), K=np.repeat(kd, 3), W=np.zeros(len(tri) * 3), O=.55 + .45 * ao)))
    if h['track']: h['track']['pitch'] = round(h['track']['pitch'] * STRETCH, 4)
    print(' ', {k: v for k, v in sorted(CNTS.items(), key=lambda q: -q[1])[:14]}) if '-v' in sys.argv else None; print(f"{t:9s} body {stat} link {[k[1] // 3 for k in K]}"); return dict(l=L, link=K or None, bones=bones, wheels=h['wheels'], track=h['track'], decals=[{**d, 'c': [round(x, 3) for x in d['c']], 'u': [round(x, 4) for x in d['u']], 'v': [round(x, 4) for x in d['v']]} for d in h['decals']])
def belt(tr, s):
    """far away wheels and links are one dark shape"""
    import vehicle; p = vehicle.track_path(dict(tr), 14); q = [A(0, y, z) for y, z, _ in p][::-1]; x, w = tr['x'] * s, tr['w'] / 2; a, b = [v + A(x - w, 0, 0) for v in q], [v + A(x + w, 0, 0) for v in q]; T_ = []; c = []; n = len(q); m = sum(q) / n; o = lambda t: T_.append(t)
    for i in range(n):
        j = (i + 1) % n; f = [(a[i], a[j], b[j]), (a[i], b[j], b[i])]; nn = np.cross(f[0][1] - f[0][0], f[0][2] - f[0][0]); f = f if nn @ (q[i] - m) > 0 else [t[::-1] for t in f]; [o(t) for t in f]; c += [kit.hx('#5f5c74')] * 2; side = b if s > 0 else a; t = (side[i], side[j], m + A(x + w * s, 0, 0)); nn = np.cross(t[1] - t[0], t[2] - t[0]); o(t if nn[0] * s > 0 else t[::-1]); c.append(kit.hx('#565270') * (1.12 if i % 2 else .92))
    return 0, [np.array(T_), np.array(c), np.zeros(len(T_), int), np.zeros(len(T_), int)], np.zeros(3)
if __name__ == '__main__':
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    MATS = [bpy.data.materials.new('a'), bpy.data.materials.new('b')]; ids = [a for a in sys.argv[1:] if a[0] != '-'] or ['warden', 'borzoi', 'rampart', 'specter', 'kestrel', 'jackal', 'viper', 'halberd']; pk = kit.Pack(2048.); H = {t: tank(t, pk) for t in ids}; out = HERE + '/../public/assets/tanks.low'; print('bytes', pk.write(out, dict(tanks=H)), 'corners', pk.nv, 'triangles', pk.ni // 3)
