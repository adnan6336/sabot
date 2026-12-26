"""twelve faceted medals on one sheet (4 x 4, 256 px each) -> public/assets/ui/medals.webp"""
import math, os, numpy as np, cairocffi as cairo, cv2
S = 256; W = S * 4; sf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, W); c = cairo.Context(sf); L = math.radians(-125)
def h(s): s = s.lstrip('#'); return tuple(int(s[i:i + 2], 16) / 255 for i in (0, 2, 4))
def sh(col, k): col = h(col) if isinstance(col, str) else col; t = (1, 1, .96) if k > 0 else (.16, .13, .34); k = abs(k); return tuple(a * (1 - k) + b * k for a, b in zip(col, t))
def poly(P, col): c.set_source_rgb(*col); c.move_to(*P[0]); [c.line_to(*p) for p in P[1:]]; c.close_path(); c.fill_preserve(); c.set_line_width(.8); c.set_line_join(cairo.LINE_JOIN_ROUND); c.stroke()
def pt(cx, cy, r, a): return cx + math.cos(a) * r, cy + math.sin(a) * r
def ring(P, Q, col, k):
    """band between two outlines, every side with its own light"""
    n = len(P)
    for i in range(n):
        j = (i + 1) % n; a, b = P[i], P[j]; e = math.atan2(-(b[0] - a[0]), b[1] - a[1]); poly([a, b, Q[j], Q[i]], sh(col, k * math.cos(e - L)))
def fan(P, col, k=.10, seed=1):
    r = np.random.default_rng(seed); cx, cy = np.mean(P, 0)
    for i in range(len(P)): a, b = P[i], P[(i + 1) % len(P)]; e = math.atan2((a[1] + b[1]) / 2 - cy, (a[0] + b[0]) / 2 - cx); poly([(cx, cy), a, b], sh(col, k * math.cos(e - L) + (r.random() - .5) * .05))
def shape(kind, cx, cy, r):
    if kind == 'shield': return [(cx + x * r, cy + y * r) for x, y in ((-.86, -.80), (0, -1.0), (.86, -.80), (.92, .02), (.58, .62), (0, 1.04), (-.58, .62), (-.92, .02))]
    n = {'hex': 6, 'oct': 8, 'dec': 10, 'dod': 12}[kind]; return [pt(cx, cy, r, i * 2 * math.pi / n - math.pi / 2 + (math.pi / n if n in (8, 12) else 0)) for i in range(n)]
def ribbon(cx, a, b):
    for x0, x1, col, k in ((-34, -13, a, .10), (-13, 13, b, .12), (13, 34, a, -.10)): poly([(cx + x0, 6), (cx + x1, 6), (cx + x1 * .80, 62), (cx + x0 * .80, 62)], sh(col, k))
    poly([(cx - 34, 6), (cx + 34, 6), (cx + 31, 17), (cx - 31, 17)], sh(a, -.22))
METAL = dict(gold='#ffc63d', silver='#c3cee6', bronze='#e8955c')
def medal(i, metal, kind, plate, rib, star=False):
    x, y = i % 4 * S, i // 4 * S; cx, cy = x + S / 2, y + 152; m = METAL[metal]; c.save(); c.translate(0, y); ribbon(cx, *rib); c.restore(); P = [pt(cx, y + 60, 13, k * math.pi / 3) for k in range(6)]; ring(P, [pt(cx, y + 60, 7, k * math.pi / 3) for k in range(6)], m, .30)
    R = 92 if kind != 'shield' else 90
    if star:
        n = 12
        for k in range(n): a = k * 2 * math.pi / n - math.pi / 2; w = math.pi / n * .92; poly([pt(cx, cy, 100, a), pt(cx, cy, 80, a - w), (cx, cy)], sh(m, .24 * math.cos(a - .2 - L))); poly([pt(cx, cy, 100, a), pt(cx, cy, 80, a + w), (cx, cy)], sh(m, .24 * math.cos(a + .5 - L) - .10))
        R = 80
    A, B, C = (shape(kind, cx, cy, r) for r in (R, R - 13, R - 21)); ring(A, B, m, .30); ring(B, C, m, -.34); fan(C, plate, .13, i); return cx, cy
def star5(cx, cy, r, col, n=5, q=.44):
    for k in range(n): a = k * 2 * math.pi / n - math.pi / 2; t = math.pi / n; poly([(cx, cy), pt(cx, cy, r, a), pt(cx, cy, r * q, a - t)], sh(col, .30)); poly([(cx, cy), pt(cx, cy, r, a), pt(cx, cy, r * q, a + t)], sh(col, -.16))
def chevron(cx, cy, w, t, col): poly([(cx - w, cy + w * .42), (cx, cy - w * .20), (cx, cy - w * .20 + t), (cx - w, cy + w * .42 + t)], sh(col, .28)); poly([(cx + w, cy + w * .42), (cx, cy - w * .20), (cx, cy - w * .20 + t), (cx + w, cy + w * .42 + t)], sh(col, -.10))
def shell(cx, cy, l, w, col, tip, a=0.):
    c.save(); c.translate(cx, cy); c.rotate(a); poly([(-w, l * .5), (0, l * .5), (0, -l * .08), (-w, -l * .08)], sh(col, .26)); poly([(w, l * .5), (0, l * .5), (0, -l * .08), (w, -l * .08)], sh(col, -.10)); poly([(-w * 1.18, l * .5), (w * 1.18, l * .5), (w * 1.18, l * .40), (-w * 1.18, l * .40)], sh(col, -.24)); poly([(-w, -l * .08), (0, -l * .08), (0, -l * .5), (-w * .62, -l * .30)], sh(tip, .24)); poly([(w, -l * .08), (0, -l * .08), (0, -l * .5), (w * .62, -l * .30)], sh(tip, -.12)); c.restore()
CO, TE, NA, VI, GR, SK = '#f2603f', '#23a899', '#4a5aa8', '#8a68c8', '#5faa4a', '#3f97dc'; CR = '#fff3d6'
# first strike: a shell with a tail of fire
x, y = medal(0, 'gold', 'dec', CO, (CO, CR)); c.save(); c.translate(x, y); c.rotate(math.radians(52))
for P, k in (((( -20, 8), (0, 62), (0, 8)), .10), (((20, 8), (0, 62), (0, 8)), -.05)): poly(P, sh('#ffb13a', k))
for P, k in ((((-11, 8), (0, 42), (0, 8)), .30), (((11, 8), (0, 42), (0, 8)), .16)): poly(P, sh('#ffe27a', k))
c.restore(); shell(x + 13, y - 11, 72, 14, '#fff0c0', '#e9eefc', math.radians(52))
# steel wall: bricks on a shield
x, y = medal(1, 'silver', 'shield', SK, (NA, CR)); r = np.random.default_rng(3)
for j, (n, o) in enumerate(((2, 0), (3, 0), (2, 0), (1, 0))):
    w, hh, W0 = 32, 19, 100 - j * 0
    for i in range(n): X = x + (i - (n - 1) / 2) * (w + 4); Y = y - 38 + j * (hh + 4); a = [(X - w / 2, Y), (X + w / 2, Y), (X + w / 2, Y + hh), (X - w / 2, Y + hh)]; k = (r.random() - .5) * .12; poly(a, sh('#eef2fb', -.05 + k)); poly([a[0], a[1], (a[1][0] - 5, Y + 5), (a[0][0] + 5, Y + 5)], sh('#ffffff', 0)); poly([a[3], a[2], (a[2][0] - 5, Y + hh - 5), (a[3][0] + 5, Y + hh - 5)], sh('#eef2fb', -.24 + k))
# long shot: cross hairs
x, y = medal(2, 'bronze', 'dod', NA, (TE, CR)); ring([pt(x, y, 44, k * math.pi / 8) for k in range(16)], [pt(x, y, 34, k * math.pi / 8) for k in range(16)], CR, .16)
for k in range(4):
    a = k * math.pi / 2; c.save(); c.translate(x, y); c.rotate(a); poly([(18, -4.5), (56, -4.5), (56, 0), (18, 0)], sh(CR, .3 if k in (0, 3) else -.1)); poly([(18, 4.5), (56, 4.5), (56, 0), (18, 0)], sh(CR, -.12 if k in (0, 3) else .3)); c.restore()
star5(x, y, 13, '#ff7a5c', 4, .5)
# double, triple
x, y = medal(3, 'silver', 'oct', SK, (SK, CR)); [chevron(x, y - 16 + k * 26, 40, 17, CR) for k in range(2)]
x, y = medal(4, 'gold', 'oct', NA, (NA, '#ffd257')); [chevron(x, y - 28 + k * 23, 38, 15, '#ffd968') for k in range(3)]
# rampage: a big star on rays
x, y = medal(5, 'gold', 'dec', CO, (NA, CO), True); star5(x, y + 2, 46, CR)
# on the edge: a cracked heart
x, y = medal(6, 'gold', 'dod', VI, (VI, CR)); H = [(0, -14), (-17, -32), (-38, -28), (-46, -6), (-34, 16), (0, 46), (34, 16), (46, -6), (38, -28), (17, -32)]
for i in range(10): a, b = H[i], H[(i + 1) % 10]; e = math.atan2((a[1] + b[1]) / 2, (a[0] + b[0]) / 2); poly([(x, y + 2), (x + a[0], y + a[1]), (x + b[0], y + b[1])], sh('#ff6f66', .26 * math.cos(e - L)))
poly([(x + 2, y - 15), (x - 9, y - 1), (x + 5, y + 6), (x - 6, y + 20), (x + 1, y + 46), (x + 3, y + 22), (x + 15, y + 5), (x + 1, y - 2)], sh(VI, -.10))
# battering ram: a wedge into a wall
x, y = medal(7, 'bronze', 'hex', TE, (CO, CR)); poly([(x - 50, y - 12), (x - 4, y - 12), (x - 4, y - 30), (x + 26, y), (x - 50, y)], sh(CR, .3)); poly([(x - 50, y + 12), (x - 4, y + 12), (x - 4, y + 30), (x + 26, y), (x - 50, y)], sh(CR, -.12))
for k, (a, l) in enumerate(((-1.05, 26), (-.45, 32), (.45, 32), (1.05, 26))): c.save(); c.translate(x + 28, y); c.rotate(a); poly([(8, -3.5), (l, 0), (8, 3.5)], sh('#ffd257', .15)); c.restore()
poly([(x + 32, y - 7), (x + 39, y), (x + 32, y + 7), (x + 25, y)], sh('#ffd257', .3))
# banner
x, y = medal(10, 'silver', 'dod', GR, (GR, CR)); poly([(x - 30, y - 48), (x - 26, y - 48), (x - 26, y + 48), (x - 30, y + 48)], sh('#e9eefc', .2)); poly([(x - 26, y - 48), (x - 22, y - 48), (x - 22, y + 48), (x - 26, y + 48)], sh('#e9eefc', -.2))
F = [(-22, -44, -4), (0, -38, 2), (22, -45, -5), (44, -39, 1)]
for i, k in enumerate((.18, -.12, .10)): a, b = F[i], F[i + 1]; poly([(x + a[0], y + a[1]), (x + b[0], y + b[1]), (x + b[0], y + b[2]), (x + a[0], y + a[2])], sh('#ff7a5c', k))
# payback: lightning
x, y = medal(11, 'gold', 'hex', NA, (CO, NA)); poly([(x + 14, y - 52), (x - 28, y + 6), (x - 2, y + 4)], sh('#ffd84f', .30)); poly([(x + 14, y - 52), (x - 2, y + 4), (x + 4, y - 8)], sh('#ffd84f', -.05)); poly([(x - 2, y + 4), (x - 14, y + 52), (x + 6, y - 8)], sh('#ffd84f', .10)); poly([(x + 28, y - 10), (x + 2, y - 8), (x - 14, y + 52)], sh('#ffd84f', -.16))
# ammo rack: three shells
x, y = medal(12, 'bronze', 'oct', CO, (NA, '#ffd257')); [shell(x + d * 31, y + abs(d) * 6 + 2, 80 - abs(d) * 10, 12, '#ffd257', t) for d, t in ((-1, '#5ec5ff'), (1, '#a5e36b'), (0, CR))]
# ace: crown
x, y = medal(13, 'gold', 'dec', VI, ('#ffd257', VI), True); K = [(-40, -20), (-20, 4), (0, -34), (20, 4), (40, -20), (32, 26), (-32, 26)]; C0 = (0, 10)
for P, k in ((((-40, -20), (-20, 4), (-32, 26)), .28), (((-20, 4), (0, 26), (-32, 26)), .10), (((-20, 4), (0, -34), (0, 26)), .30), (((0, -34), (20, 4), (0, 26)), -.10), (((20, 4), (32, 26), (0, 26)), -.02), (((20, 4), (40, -20), (32, 26)), -.18)): poly([(x + a, y + b) for a, b in P], sh('#ffd257', k))
poly([(x - 32, y + 29), (x + 32, y + 29), (x + 32, y + 37), (x - 32, y + 37)], sh('#ffd257', -.14))
for a, b, col in ((-40, -24, '#ff7a5c'), (0, -39, '#5ec5ff'), (40, -24, '#ff7a5c')): ring([pt(x + a, y + b, 6.5, k * math.pi / 3) for k in range(6)], [(x + a, y + b)] * 6, col, .28)
sf.flush(); a = np.frombuffer(sf.get_data(), np.uint8).reshape(W, W, 4).astype('f').copy(); al = np.maximum(a[..., 3:] / 255, 1e-3); a[..., :3] = np.clip(a[..., :3] / al, 0, 255); f = os.path.dirname(os.path.abspath(__file__)) + '/../public/assets/ui/medals.webp'; cv2.imwrite(f, a.round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 88]); print(os.path.getsize(f)); b = a[..., :3] * al + np.array([240, 250, 255]) * (1 - al); cv2.imwrite('/tmp/medals.png', b.round().astype(np.uint8))
