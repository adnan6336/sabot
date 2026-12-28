"""Small battlefields for close fights: the plan of every place, as walls, blocks, pits and ramps.
Everything is set out for one half and repeated for the other one, so both sides have the same ways and the same cover.
python3 plans.py [daro gadani quarry moon arena]   -> rules only (json + height grid) for a first look and for the bots; arena.py makes the finished ground"""
import sys, json, gzip, math, os, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'; OUT = HERE + '../public/assets/maps/'; DATA = HERE + '../src/shared/data/'
PI = math.pi; N = 1025; X0 = -512.; ax = np.arange(N) + X0; X, Z = np.meshgrid(ax, ax); f32 = np.float32
CONC, ROCK, METAL, WOOD, CLOTH, SAND = 2, 1, 3, 4, 6, 9
# ---- what can stand on them: material, speed in m/s at which a tank flattens it (0 = never), shell damage it takes (0 = any), hides, blows up, solid boxes [x, y, z, half x, half y, half z, turn]
P = {}
def piece(n, mat, col, kill=0, hp=0, see=1, boom=0): P[n] = dict(mat=mat, kill=kill, hp=hp, see=see, boom=boom, col=col)
# brick city
piece('bk_wall12', ROCK, [[0, 1.6, 0, 6, 2.0, .6, 0]]); piece('bk_wall6', ROCK, [[0, 1.6, 0, 3, 2.0, .6, 0]]); piece('bk_wall3', ROCK, [[0, 1.6, 0, 1.5, 2.0, .6, 0]])
piece('bk_low6', ROCK, [[0, .45, 0, 3, .85, .45, 0]], see=0); piece('bk_low3', ROCK, [[0, .45, 0, 1.5, .85, .45, 0]], see=0)
piece('bk_thin', ROCK, [[0, 1.1, 0, 3, 1.4, .26, 0]], 3.2, 260); piece('bk_pillar', ROCK, [[0, 2, 0, .85, 2.4, .85, 0]])
piece('bk_well', ROCK, [[0, 3, 0, 2.1, 3.6, 1.5, 0], [0, 3, 0, 1.5, 3.6, 2.1, 0]]); piece('bk_house', ROCK, [[0, 3.2, 0, 5.5, 3.8, 4, 0]])
piece('bk_plinth', ROCK, [[0, .45, 0, 4, .9, 2.5, 0]], see=0); piece('bk_arch', ROCK, [[-5, 2.4, 0, 1.2, 2.9, 1.0, 0], [5, 2.4, 0, 1.2, 2.9, 1.0, 0], [0, 5.9, 0, 6.2, .8, .9, 0]])
piece('bk_rampart', ROCK, [[0, 2.2, 0, 6, 2.8, 1.0, 0]]); piece('bk_drum', ROCK, [[0, 1.5, 0, 2.6, 1.9, 1.9, 0], [0, 1.5, 0, 1.9, 1.9, 2.6, 0]])
piece('bk_post', ROCK, []); piece('bk_pier', ROCK, []); piece('bk_tower', ROCK, [[0, 4.5, 0, 2.0, 5.0, 2.0, 0]]); piece('bk_high12', ROCK, [[0, 2.6, 0, 6, 3.1, .6, 0]]); piece('bk_high6', ROCK, [[0, 2.6, 0, 3, 3.1, .6, 0]]); piece('bk_high3', ROCK, [[0, 2.6, 0, 1.5, 3.1, .6, 0]]); piece('bk_flag', WOOD, [[0, .5, 0, .5, .6, .5, 0]], see=0); piece('bk_stupa', ROCK, []); piece('bk_shrine', ROCK, [[0, .4, 0, 2.8, .95, 2.1, 0], [0, 1.9, 0, 1.7, 1.2, 1.2, 0]]); piece('bk_jars', ROCK, [[0, .6, 0, 1.2, .8, 1.0, 0]], 1.0, 10, see=0); piece('bk_stall', WOOD, [[0, 1.2, 0, 2.2, 1.5, 1.3, 0]], 1.4, 40)
piece('bk_heap', ROCK, [[0, .4, 0, 2.3, .95, 1.6, 0]], see=0); piece('dig_tent', CLOTH, [[0, 1.4, 0, 2.6, 1.4, 1.9, 0]], 1.4, 40); piece('dig_frame', WOOD, [[0, 1.6, 0, 2.0, 1.7, .5, 0]], 1.6, 50, see=0)
# ship-breaking beach
piece('sb_ring2', METAL, [[-7.3, 4, 0, 1.1, 4.8, 9, 0], [7.3, 4, 0, 1.1, 4.8, 9, 0]]); piece('sb_dhow', WOOD, [[0, 1.4, .3, 1.9, 2.0, 4.8, 0], [0, 2.8, -2.7, 1.2, 1.0, 1.3, 0]]); piece('sb_crane', METAL, [[0, 1.8, 0, 2.2, 2.2, 3.4, 0], [0, 3, -2, 1.8, 1.2, 2.2, 0]]); piece('sb_buoy', METAL, []); piece('sb_hut', WOOD, [[0, 1.5, 0, 3.2, 2.0, 2.2, 0]])
piece('sb_ring', METAL, [[-7.3, 4, 0, 1.1, 4.8, 9, 0], [7.3, 4, 0, 1.1, 4.8, 9, 0]]); piece('sb_bow', METAL, [[0, 5, -5.5, 7.6, 6, 6.5, 0], [0, 5, 4, 5.6, 6, 4.5, 0], [0, 5.5, 10.5, 2.8, 6.5, 3.5, 0]])
piece('sb_stern', METAL, [[0, 8, 0, 7.6, 12, 6, 0], [0, 5.5, 7.6, 6.0, 5, 2.4, 0]]); piece('sb_side12', METAL, [[0, 2.3, 0, 6, 2.8, .55, 0]]); piece('sb_side6', METAL, [[0, 2.3, 0, 3, 2.8, .55, 0]])
piece('sb_cabin', METAL, [[0, 2, 0, 4.5, 2.6, 3.4, 0]]); piece('sb_plates', METAL, [[0, .45, 0, 3, .85, 1.4, 0]], see=0); piece('sb_screw', METAL, [[0, .5, 0, 2.2, .85, 2.2, 0], [0, .5, 0, 2.2, .85, 2.2, .785]], see=0)
piece('sb_boiler', METAL, [[0, 1.7, 0, 1.9, 2.1, 4, 0]]); piece('sb_tin', METAL, [[0, 1.2, 0, 3, 1.45, .14, 0]], 2.2, 120); piece('sb_boat', METAL, [[0, 1.8, 0, 2.3, 2.2, 6, 0]])
piece('sb_anchor', METAL, [[0, .4, 0, 1.5, .8, 1.1, 0]], see=0)
# marble quarry
piece('qr_big', ROCK, [[0, 2.2, 0, 3.4, 2.7, 2.6, 0]]); piece('qr_mid', ROCK, [[0, 1.5, 0, 2.8, 2.0, 1.9, 0]]); piece('qr_low', ROCK, [[0, .45, 0, 3, .85, 1.3, 0]], see=0); piece('qr_stack', ROCK, [[0, 3.1, 0, 3.4, 3.6, 2.6, 0]])
piece('qr_wall', ROCK, [[0, 1.6, 0, 6, 2.1, 1.0, 0]]); piece('qr_wall6', ROCK, [[0, 1.6, 0, 3, 2.0, 1.0, 0]]); piece('qr_derrick', METAL, []); piece('qr_drums', METAL, [[.1, .4, .25, .75, .55, .65, 0]], 1.2, 10, see=0)
piece('qr_slabs', ROCK, [[0, 1.15, 0, 3, 1.4, .5, 0]], 3.2, 260); piece('qr_digger', METAL, [[0, 1.5, 0, 1.7, 1.9, 3.0, 0]]); piece('qr_dumper', METAL, [[0, 1.8, 0, 2.0, 2.1, 4.0, 0]])
piece('qr_hut', METAL, [[0, 1.4, 0, 2.6, 1.7, 1.8, 0]]); piece('qr_pile', ROCK, [[0, .4, 0, 2.4, .95, 2.0, 0]], see=0); piece('qr_kerb', ROCK, [[0, .35, 0, 3, .75, .45, 0]], see=0)

# moon base
for n, l in (('12', 6), ('6', 3), ('3', 1.5)): piece('mb_wall' + n, CONC, [[0, 1.6, 0, l, 2.0, .6, 0]]); piece('mb_high' + n, CONC, [[0, 2.6, 0, l, 3.2, .6, 0]]); piece('ar_wall' + n, CONC, [[0, 2, 0, l, 2.6, .65, 0]])
piece('mb_low6', CONC, [[0, .4, 0, 3, .8, .5, 0]], see=0); piece('mb_low3', CONC, [[0, .4, 0, 1.5, .8, .5, 0]], see=0); piece('mb_post', CONC, []); piece('mb_pier', CONC, []); piece('mb_pillar', CONC, [[0, 2, 0, .95, 2.8, .95, 0]])
piece('mb_glass', 5, [[0, 1.3, 0, 3, 1.45, .2, 0]], 3.0, 120, see=0); piece('mb_dome', CONC, [[0, 2.5, 0, 4.6, 3.0, 2.0, 0], [0, 2.5, 0, 2.0, 3.0, 4.6, 0], [0, 2.5, 0, 3.5, 3.0, 3.5, 0], [0, .9, 4.8, 1.3, 1.8, 1.0, 0]])
piece('mb_tube', CONC, [[0, 1.5, 0, 4.5, 1.9, 1.65, 0]]); piece('mb_tanks', METAL, [[0, 1.7, 0, 3.1, 2.3, 1.45, 0]]); piece('mb_box', METAL, [[0, 1.1, 0, 3, 1.4, 1.35, 0]]); piece('mb_box2', METAL, [[0, 2.4, 0, 3, 2.75, 1.35, 0]])
piece('mb_crates', METAL, [[0, .5, .2, 1.4, .7, .9, 0]], 1.2, 20, see=0); piece('mb_solar', METAL, [[0, 1.2, 0, 2.5, 1.2, .5, 0]], 1.6, 40, see=0); piece('mb_plants', CONC, [[0, .4, 0, 3, .8, .8, 0]], see=0)
piece('mb_rock_a', ROCK, [[0, 1.3, 0, 2.2, 2.0, 1.8, 0]]); piece('mb_rock_b', ROCK, [[0, .8, 0, 1.8, 1.4, 1.4, 0]]); piece('mb_rock_c', ROCK, [[0, .4, 0, 2.0, .85, 1.45, 0]], see=0)
piece('mb_tower', CONC, [[0, 4.5, 0, 1.9, 5.0, 1.9, 0]]); piece('mb_gate', CONC, [[-5, 2.5, 0, 1.2, 3.0, 1.0, 0], [5, 2.5, 0, 1.2, 3.0, 1.0, 0], [0, 5.9, 0, 6.2, .8, 1.0, 0]]); piece('mb_core', METAL, [[0, 4, 0, 2.4, 4.6, 1.0, 0], [0, 4, 0, 1.0, 4.6, 2.4, 0], [0, 4, 0, 1.8, 4.6, 1.8, 0]])
piece('mb_rover', METAL, [[0, 1.1, 0, 1.3, 1.3, 2.1, 0]], 2.4, 160); piece('mb_rocket', METAL, []); piece('mb_dish', CONC, []); piece('mb_lamp', METAL, [[0, 1.5, 0, .16, 1.8, .16, 0]], 1.0, 20, see=0); piece('mb_beacon', METAL, [[0, .3, 0, .6, .7, .6, 0]], see=0); piece('mb_jump', METAL, [])
for n in ('ar_goal', 'ar_stand', 'ar_light', 'ar_ring'): piece(n, METAL, [])
piece('ar_goal', METAL, [[-11.6, 4.4, 0, .6, 5.0, .7, 0], [11.6, 4.4, 0, .6, 5.0, .7, 0], [0, 4, -8.6, 12.6, 4.6, .5, 0], [-11.6, 4, -4.4, .5, 4.6, 4.2, 0], [11.6, 4, -4.4, .5, 4.6, 4.2, 0], [0, 9.6, -4, 12.2, .55, 4.6, 0]], see=0)

class Plan:
    def __init__(s, id, half, sym, name, place, blurb, surf, grip=.95, water=-999., sense=13, **env):
        s.id, s.half, s.sym, s.name, s.place, s.blurb, s.surf, s.grip, s.water, s.sense, s.env = id, half, sym, name, place, blurb, surf, grip, water, sense, env; s.inst = []; s.h = np.zeros((N, N), f32); s.zones = []; s.sp = [[], []]; s.ffa = []; s.decks = []; s.edges = []; s.floors = []; s.ends = {}; s.more = {}; s.jumps = []; s.rng = np.random.default_rng(len(id) * 7 + 3)
    # ---- the other half
    def twin(s, x, z, yaw=0.): return (-x, -z, yaw + PI) if s.sym == 'rot' else (x, -z, PI - yaw)
    def one(s, n, x, z, yaw=0., sc=1., tint=-1, dy=0.): s.inst.append([n, float(x), float(z), float(yaw), float(sc), int(tint), float(dy)])
    def two(s, n, x, z, yaw=0., sc=1., tint=-1, dy=0.): s.one(n, x, z, yaw, sc, tint, dy); s.one(n, *s.twin(x, z, yaw), sc, tint, dy)
    # ---- walls: straight, from piece ends to piece ends; lengths are multiples of three
    def wall(s, x0, z0, x1, z1, kind='bk_wall', both=True, tint=-1):
        L = math.hypot(x1 - x0, z1 - z0); yaw = math.atan2(-(z1 - z0), x1 - x0); sizes = [q for q in (12, 6, 3) if kind + str(q) in P] or [6]; one = kind if kind in P else None; a = 0.; assert abs(L / min(sizes) - round(L / min(sizes))) < .02, (kind, L)
        while a < L - .01:
            q = next(q for q in sizes if q <= L - a + .01); t = (a + q / 2) / L; (s.two if both else s.one)(one or kind + str(q), x0 + (x1 - x0) * t, z0 + (z1 - z0) * t, yaw + PI * int(s.rng.integers(2)), tint=tint); a += q
        if kind[2:] in ('_wall', '_high'):
            for x, z in ((x0, z0), (x1, z1)):
                for u, v in ([(x, z), s.twin(x, z)[:2]] if both else [(x, z)]): k = (round(u, 1), round(v, 1)); s.ends[k] = max(s.ends.get(k, 0), int(kind[2:] == '_high'))
    def posts(s, low, high):
        """a pier at every end and corner of the walls, except where a tower stands"""
        T = [(i[1], i[2]) for i in s.inst if i[0] in ('bk_tower', 'mb_tower')]
        for (x, z), h in s.ends.items():
            if not any(math.hypot(x - a, z - b) < 1 for a, b in T): s.one(high if h else low, x, z, 0)
    def jump(s, x, z, lx, lz):
        """launch pad at x, z that throws to lx, lz (and the one of the other side)"""
        for a, b, c, d in ((x, z, lx, lz), (*s.twin(x, z)[:2], *s.twin(lx, lz)[:2])): s.one('mb_jump', a, b, math.atan2(c - a, d - b)); s.jumps.append((a, b, c, d))
    def crater(s, x, z, r, deep, rim=.5, bed=.3, both=True):
        """a round hollow with a raised rim; bed = part of it that is level"""
        for a, b in ([(x, z)] + ([s.twin(x, z)[:2]] if both else [])):
            d = np.hypot(X - a, Z - b); t = np.clip((d / r - bed) / (1 - bed), 0, 1); o = np.clip((d / r - 1) / .32, 0, 1); f = lambda u: u * u * (3 - 2 * u); s.h += np.where(d < r, -deep + (deep + rim) * f(t), rim * (1 - f(o))).astype(f32); n = 16 if r > 14 else 10
            for q in (bed, (1 + bed) / 2, 1, 1.32): A_ = np.linspace(0, 2 * PI, n + 1) + (.2 if q == 1 else 0); s.edges.append([(a + math.sin(e) * r * q, b + math.cos(e) * r * q) for e in A_])
    def floor(s, x0, z0, x1, z1, kind, both=True):
        for r in s._rects(x0, z0, x1, z1, both): s.floors.append((*r, kind))
    def path(s, pts, kind='bk_wall', both=True):
        for p, q in zip(pts[:-1], pts[1:]): s.wall(*p, *q, kind, both)
    # ---- ground: rectangles with upright sides (one metre wide in the grid) and ramps; whole numbers only
    def _rects(s, x0, z0, x1, z1, both): r = [(x0, z0, x1, z1)]; return r + ([(-x1, -z1, -x0, -z0) if s.sym == 'rot' else (x0, -z1, x1, -z0)] if both else [])
    def flat(s, x0, z0, x1, z1, y, both=True, line=True):
        """a floor at height y: a pit or a platform"""
        for a, b, c, d in s._rects(x0, z0, x1, z1, both):
            s.h[(X >= a) & (X <= c) & (Z >= b) & (Z <= d)] = y
            if line: e = 1 if y > 0 else -1; s.edges += [[(a, b), (c, b), (c, d), (a, d), (a, b)], [(a - e, b - e), (c + e, b - e), (c + e, d + e), (a - e, d + e), (a - e, b - e)]] if y != 0 else []
    def ramp(s, x0, z0, x1, z1, y0, y1, axis, both=True):
        """rises from y0 to y1 along x or z (from the smaller to the larger coordinate)"""
        for k, (a, b, c, d) in enumerate(s._rects(x0, z0, x1, z1, both)):
            f, g = (y0, y1);
            if k and (s.sym == 'rot' or axis == 'z'): f, g = y1, y0
            m = (X >= a) & (X <= c) & (Z >= b) & (Z <= d); t = (X - a) / (c - a) if axis == 'x' else (Z - b) / (d - b); s.h[m] = (f + (g - f) * t)[m]; s.edges.append([(a, b), (c, b), (c, d), (a, d), (a, b)]); s.edges += [[(a, b - 1), (c, b - 1)], [(a, d + 1), (c, d + 1)]] if axis == 'x' else [[(a - 1, b), (a - 1, d)], [(c + 1, b), (c + 1, d)]]
    def zone(s, x, z, r, name): s.zones.append(dict(x=x, z=z, r=r, name=name))
    def gates(s, G, z0, z1, off):
        """two tanks in front of every gate, both looking through it"""
        s.spawns([(x + o, z0, math.atan2(-o, z1 - z0)) for x in G for o in (-off, off)])
    def spawns(s, L):
        for x, z, y in L: s.sp[0].append((x, z, y)); s.sp[1].append(s.twin(x, z, y))
    def levels(s, H):
        """the pit: sawn steps around the field, six metres square each, higher and higher"""
        n = 171; r = np.random.default_rng(21); c = np.arange(n) * 6 - 512 + 2.5; U, V = np.meshgrid(c, c); d = np.maximum(np.abs(U), np.abs(V)) - H; import cv2
        big = cv2.resize(r.normal(0, 1, (34, 34)).astype(f32), (n, n), interpolation=cv2.INTER_NEAREST); mid = cv2.resize(r.normal(0, 1, (86, 86)).astype(f32), (n, n), interpolation=cv2.INTER_NEAREST); L = np.floor((d + 4) / 7.5 + big * .75 + mid * .55); L = np.where(d < 1, 0, np.clip(L, 1, 9)); s.lev = np.where(d > 52, 9, L).astype(int)
    # ---- results
    def solid(s, tall=None):
        """what stands where, one metre each: 1 = solid, 2 = breakable, 3 = low"""
        import cv2
        o = np.zeros((N, N), np.uint8)
        for n, x, z, yaw, sc, _, dy in s.inst:
            p = COL[n]
            for c in p['col']:
                if (c[1] - c[4]) * sc + dy > 2.4: continue
                low = (c[1] + c[4]) * sc + dy < 1.9; v = 2 if p['kill'] else 3 if low else 1; q = yaw + c[6]; cx, cz = x + (c[0] * math.cos(yaw) + c[2] * math.sin(yaw)) * sc, z + (-c[0] * math.sin(yaw) + c[2] * math.cos(yaw)) * sc
                pts = [(cx + a * c[3] * sc * math.cos(q) + b * c[5] * sc * math.sin(q) - X0, cz - a * c[3] * sc * math.sin(q) + b * c[5] * sc * math.cos(q) - X0) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; cv2.fillPoly(o, [np.round(np.array(pts)).astype(np.int32)], v)
        return o
    def raw(s):
        names = sorted({i[0] for i in s.inst}); ix = {n: k for k, n in enumerate(names)}; r3 = lambda v: round(float(v), 3); s.inst.sort(key=lambda i: ix[i[0]]); [i.__setitem__(5, int(s.rng.integers(6))) for i in s.inst if i[5] < 0 and i[0].startswith('bk_')]; [i.__setitem__(5, 5 + int(s.rng.integers(7))) for i in s.inst if i[5] < 0 and i[0].startswith('qr_')]; [i.__setitem__(5, int(s.rng.integers(5))) for i in s.inst if i[5] < 0 and i[0].startswith('mb_box')]; W = lambda a: math.remainder(a, 2 * PI)
        sp = lambda L: [dict(x=r3(x), z=r3(z), yaw=r3(W(y))) for x, z, y in L]
        return dict(id=s.id, name=s.name, place=s.place, blurb=s.blurb, size=1024, hN=N, hMin=0, hMax=0, half=s.half, water=s.water, grip=s.grip, surf=s.surf, sense=s.sense, small=1, zones=s.zones, spawns=[sp(s.sp[0]), sp(s.sp[1])], ffa=sp(s.ffa), decks=s.decks, layers=[], cliff=0, far=dict(n=2, min=0, size=6400), env=s.env, **({'jumps': [[r3(v) for v in j] for j in s.jumps]} if s.jumps else {}), **s.more, names=names, inst=[[ix[i[0]], r3(i[1]), r3(i[2]), round(W(i[3]), 4), r3(i[4]), i[5], r3(i[6])] for i in s.inst])
def encode(h, path, raw):
    hm, hM = float(h.min()), float(h.max()); q = np.round((h - hm) * 100).astype(np.int32); r = q.copy(); r[1:, 1:] = q[1:, 1:] - (q[:-1, 1:] + q[1:, :-1] - q[:-1, :-1]); r[0, 1:] = q[0, 1:] - q[0, :-1]; r[1:, 0] = q[1:, 0] - q[:-1, 0]; z = np.where(r >= 0, r * 2, -r * 2 - 1); assert z.max() < 65536
    open(path, 'wb').write(gzip.compress((z & 255).astype(np.uint8).tobytes() + (z >> 8).astype(np.uint8).tobytes() + b'\0' * 8, 9, mtime=0)); raw['hMin'], raw['hMax'] = hm, hM
COL = json.load(open(DATA + 'colliders.json')); COL.update(P)

# ================================================================================================ the plans
def daro():
    """an old brick city: streets, courts and rooms at right angles; two stages and a sunken bath to hold"""
    H = 114; s = Plan('daro', H, 'rot', 'Kot Daro', 'Brick city, 16:40', 'A maze of old brick walls. Every corner can hide a tank, and the thin walls give way.', ROCK, .97, water=-1.9, grass='none', wind=.5, snow=0, dust=[.66, .47, .32])
    W, T, L, G = s.wall, lambda *a: s.wall(*a, 'bk_thin'), lambda *a: s.wall(*a, 'bk_low'), lambda *a: s.wall(*a, 'bk_high'); two = s.two; Q = PI / 2; BLUE, RED = 6, 7
    def side(n, x, z, yaw=0.): s.one(n, x, z, yaw, 1, BLUE); s.one(n, *s.twin(x, z, yaw), 1, RED)
    for a in range(-108, 109, 12): two('bk_rampart', a, -H - .8, 0); two('bk_rampart', -H - .8, a, Q)
    # ---- where the teams start: a yard behind a wall with four gates
    s.gates((-72, -24, 24, 72), -99.5, -82, 6.5); s.floor(-114, -114, 114, -90, 'earth')
    for a, b in ((-114, -78), (-66, -30), (-18, 18), (30, 66), (78, 114)): G(a, -90, b, -90)
    for x in (-72, -24, 24, 72): two('bk_arch', x, -90)
    for x in (-48, 0, 48): side('bk_flag', x, -92.6)
    side('bk_stall', -96, -93.2, PI); side('bk_stall', 96, -93.2, PI); side('bk_stall', -110.6, -100, Q); two('bk_jars', -88, -93, .4); two('bk_jars', 58, -93, 1.4); two('bk_jars', 110.5, -98, 2.4)
    # ---- first row, from west to east: well square | house with rooms | granary | dig
    s.floor(-102, -78, -66, -51, 'court'); G(-102, -78, -84, -78); W(-102, -78, -102, -69); W(-102, -60, -102, -51); W(-102, -51, -90, -51); W(-78, -51, -66, -51); T(-66, -78, -66, -66); W(-66, -66, -66, -57); two('bk_well', -83, -65); L(-93, -57, -87, -57); L(-78, -73, -72, -73); G(-54, -90, -54, -84); G(-54, -69, -54, -57); W(-54, -57, -48, -57); side('bk_stall', -98.6, -73.6, Q); two('bk_jars', -76, -68.5, .5); two('bk_jars', -97.5, -54, 1.2)
    s.floor(-42, -78, -6, -51, 'room'); G(-42, -78, -36, -78); G(-24, -78, -6, -78); G(-42, -78, -42, -69); T(-42, -69, -42, -63); G(-42, -63, -42, -51); G(-42, -51, -24, -51); G(-12, -51, -6, -51); G(-6, -78, -6, -66); T(-6, -66, -6, -60); G(-6, -60, -6, -51); two('bk_tower', -42, -51); W(-24, -78, -24, -66); L(-36, -60, -30, -60); two('bk_pillar', -15, -70); two('bk_heap', 0, -70, .3); two('bk_jars', -39.4, -53.6, .8); two('bk_jars', -8.6, -75.4, 2.)
    s.floor(6, -78, 42, -51, 'yard'); two('bk_house', 24, -64.5, Q); two('bk_plinth', 12.5, -74.5); two('bk_plinth', 36, -73); two('bk_plinth', 12, -56); two('bk_plinth', 36, -55.5); two('bk_pillar', 12, -65); two('bk_pillar', 36.5, -64); G(48, -84, 48, -78); W(43.5, -51, 49.5, -51)
    s.floor(54, -78, 102, -51, 'dig'); s.flat(68, -71, 88, -58, -1.8); s.ramp(58, -71, 67, -58, 0, -1.8, 'x'); s.ramp(89, -71, 98, -58, -1.8, 0, 'x'); W(54, -78, 54, -72); W(54, -57, 54, -51); W(102, -78, 102, -72); W(102, -57, 102, -51); G(66, -78, 84, -78); W(60, -51, 72, -51); G(84, -51, 102, -51); two('bk_tower', 102, -51); two('bk_heap', 74, -75, .3); two('bk_heap', 78, -54.6, -.2); two('dig_tent', 95, -75.4, .1); two('dig_tent', 60.5, -54.6, -.1); two('dig_frame', 78, -73.6, 0)
    # ---- cross street
    W(-30, -51, -30, -45); W(30, -45, 30, -39); W(-114, -45, -108, -45); W(0, -45, 0, -39); W(66, -45, 66, -39); side('bk_stall', -46.5, -36.6, 0); side('bk_stall', 48, -36.4, 0); two('bk_jars', 84, -48.6, .3); two('bk_jars', -21, -48.6, .3)
    # ---- the stage of the west side: a raised court with a tower (the other side has its own)
    s.floor(-88, -33, -68, -13, 'stage'); s.flat(-88, -33, -68, -13, 1.4); s.ramp(-84, -12, -72, -5, 1.4, 0, 'z'); s.ramp(-67, -29, -60, -17, 1.4, 0, 'x'); s.ramp(-96, -29, -89, -17, 0, 1.4, 'x'); two('bk_drum', -78, -23)
    for x, z, y in ((-86.4, -32.4, 0), (-82, -32.4, 0), (-74, -32.4, 0), (-69.6, -32.4, 0), (-86.4, -13.6, 0), (-69.6, -13.6, 0), (-87.4, -31, Q), (-68.6, -31, Q), (-87.4, -15, Q), (-68.6, -15, Q)): two('bk_low3', x, z, y)
    s.zone(-78, -23, 16, 'West Stage'); s.zone(0, 0, 17, 'Great Bath'); s.zone(78, 23, 16, 'East Stage')
    W(-102, -36, -102, -24); W(-102, -12, -102, 0); two('bk_flag', -78, -23, 0, 1, 8, 3.5)
    # ---- south of it: a workshop in ruins
    s.floor(-99, 6, -63, 36, 'room'); G(-99, 6, -87, 6); W(-75, 6, -63, 6); G(-99, 6, -99, 18); T(-99, 18, -99, 24); W(-99, 24, -99, 33); W(-87, 21, -75, 21); W(-81, 21, -81, 33); G(-63, 15, -63, 27); W(-99, 36, -93, 36); W(-75, 36, -63, 36); two('bk_well', -72, 28, 0, .72); two('bk_heap', -91, 13.5, .5); two('bk_heap', -107, 12, 1.2); two('bk_jars', -78, 24, .2); two('bk_jars', -96.4, 9, .9); two('bk_jars', -84, 24.4, 2.)
    # ---- between stage and bath: rooms one behind the other
    G(-54, -39, -54, -30); G(-54, -21, -54, -9); T(-54, -9, -54, -3); W(-54, -3, -45, -3); W(-51, 9, -51, 21); W(-51, 33, -51, 39)
    G(-30, -39, -30, -27); G(-42, -27, -30, -27); G(-30, -15, -30, -3); G(-30, 9, -30, 21); W(-42, 9, -30, 9); two('bk_tower', -30, -27); T(-42, 21, -36, 21); W(-39, 33, -27, 33); two('bk_pillar', -42, -15); two('bk_heap', -38, 27, .4); two('bk_jars', -33, -6, .4); two('bk_jars', -48, 12, 1.4)
    # ---- the bath: a sunken court with a shrine in the middle and pillars around it
    s.floor(-30, -27, 30, 27, 'tiles', both=False); s.floor(-16, -10, 16, 10, 'bath', both=False); s.flat(-16, -10, 16, 10, -2.6, both=False); s.ramp(-27, -8, -17, 8, 0, -2.6, 'x'); s.one('bk_shrine', 0, 0, .0, 1.0, dy=.35)
    for x in (-20, -12, -4): two('bk_pillar', x, -14.5); two('bk_pillar', -x, -14.5)
    W(-18, -27, -6, -27); W(9, -27, 18, -27); two('bk_heap', 14, -20.5, .2); two('bk_jars', -24, -24, .7)
    s.posts('bk_post', 'bk_pier')
    # ---- outside the walls: more of the old city, half buried, and the great round building on its hill
    q = np.random.default_rng(8); s.one('bk_stupa', -212, -52, .9, 1.25)
    for i in range(46):
        a = q.uniform(0, 2 * PI); r = q.uniform(142, 250); x, z = math.sin(a) * r, math.cos(a) * r
        if max(abs(x), abs(z)) < 128 or math.hypot(x + 212, z + 52) < 44: continue
        s.one(('bk_wall12', 'bk_wall6', 'bk_pillar', 'bk_well', 'bk_low6', 'bk_heap', 'bk_high12')[int(q.integers(7))], x, z, round(q.uniform(0, 4)) * Q + q.normal(0, .12), q.uniform(.9, 1.15), dy=-q.uniform(.3, 1.6))
    for i in range(16): a = q.uniform(0, 2 * PI); r = q.uniform(165, 300); x, z = math.sin(a) * r, math.cos(a) * r; (s.one('palm_a' if i % 2 else 'palm_b', x, z, a, q.uniform(.9, 1.3)) if max(abs(x), abs(z)) > 140 and math.hypot(x + 212, z + 52) > 50 else None)
    return s
def gadani():
    """a beach where ships are cut up: a wreck in slices lies across the middle, one can drive through it"""
    H = 114; s = Plan('gadani', H, 'mir', 'Gadani Beach', 'Ship-breaking yard, 11:15', 'A giant wreck, cut into slices, lies across the beach. Drive through it, around it, or wait inside.', SAND, .93, water=0., grass='none', wind=.9, snow=0, dust=[.78, .66, .48], quay=62)
    Q = PI / 2; two, one = s.two, s.one; land = lambda x: np.interp(x, [-512, -114, 40, 72, 100, 118, 150, 230, 512], [4, 1.9, 1.3, .55, -.95, -1.5, -4.5, -10, -12]); s.h[:] = land(X); s.land = land
    rings = ((-14, 'sb_ring', .03), (20, 'sb_ring2', -.04), (54, 'sb_ring', PI + .04), (87, 'sb_ring2', PI - .03))
    for x, *_ in rings: # the slices lie level
        w = np.clip(1 - (np.maximum(np.abs(X - x) - 9.6, np.abs(Z) - 9) / 3.4), 0, 1); s.h[:] = s.h * (1 - w) + land(x) * w
    s.gates((-90, -47, -2, 44), -99.5, -82, 6)
    one('sb_bow', -45, 0, -Q); one('sb_stern', 106, 0, Q)
    for x, n, y in rings: one(n, x, 0, Q + y)
    s.zone(-82, 0, 16, 'Cutting Yard'); s.zone(3, 0, 16, 'Midship'); s.zone(70.5, 0, 16, 'Engine Room')
    for a in range(-108, 109, 12): two('sb_side12', a, -H - .8, PI, tint=(0, 1, 5)[abs(a // 12) % 3]); one('sb_side12', -H - .8, a, -Q, tint=(1, 2, 0)[abs(a // 12) % 3])
    for z in range(-104, 105, 13): one('sb_buoy', H + 1.6, z, z)
    # yard wall: containers, two high
    for i, x in enumerate((-108, -102, -78, -72, -66, -60, -34, -28, -22, -16, 12, 18, 24, 30, 58, 64, 70)): two('container2' if i % 5 != 3 else 'container', x, -87 + (.5 if x % 4 else -.4), Q)
    # far row
    two('sb_cabin', -96, -62, Q); two('container2', -78, -66, 0); two('container2', -78, -59.8, 0); two('sb_boat', -57, -64, 1.15); two('sb_plates', -40, -68); two('sb_side12', -28, -66, Q); two('sb_side6', -25, -60, 0); two('sb_cabin', -6, -68); s.wall(-1, -60, -1, -54, 'sb_tin'); two('sb_plates', 12, -60, Q); two('sb_side12', 28, -70, 0); two('sb_side6', 34, -67, Q); two('sb_boiler', 45, -58, .9); two('container2', 62, -66, 0); two('container', 62, -59.8, 0); two('container', 67, -57, Q); two('sb_dhow', 84, -62, .12); two('sb_screw', 75, -73)
    # middle row
    two('sb_side12', -101, -36, 0); two('sb_plates', -88, -46, .4); two('sb_cabin', -76, -36, 0); s.wall(-63, -42, -63, -30, 'sb_tin'); two('container2', -51, -42, Q); two('container', -44.8, -42, Q); two('sb_screw', -38, -27); two('sb_side12', -28, -42, 0); two('sb_boiler', -12, -37, Q + .3); two('sb_plates', 2, -29, 0); two('sb_side12', 15, -42, Q); two('sb_side6', 18, -36, 0); s.wall(21, -36, 33, -36, 'sb_tin'); two('sb_cabin', 45, -37, Q); two('sb_plates', 57, -27, Q); two('container2', 66, -40, Q); two('sb_side12', 81, -38, 0); two('sb_dhow', 98, -40, .5)
    # beside the wreck
    two('sb_side12', -72, -20, 0); two('container', -94, -20, .5); two('sb_plates', -99, -8, Q); two('sb_anchor', -66, -9); two('sb_side6', -30, -20, Q); two('container2', 8, -19, .1); two('container', 69, -20, .1); two('sb_boat', 93, -21, 1.3)
    one('sb_crane', -84, 0, Q); one('sb_plates', -70, 0, Q); one('sb_boiler', 3, 0, 0); one('container2', 70.5, 0, .06); two('sb_anchor', -1.5, -9.4, .5); two('sb_plates', 37, -8, Q)
    for x, z in ((-34, -60), (8, -50), (54, -48), (-87, -31), (17, -26), (74, -28)): two('barrel', x, z); two('barrel', x + .7, z + .5)
    # screens in front of the gates, and things that break up the long lanes
    two('sb_side12', -90, -76.5, 0); two('sb_side12', -47, -77, 0); two('container2', -1, -78.6, Q); two('container', 5.2, -78.4, Q); two('sb_side12', 44, -77, 0); two('sb_side12', 92, -80, .12); two('sb_side6', 101, -73, Q)
    two('container2', -67, -51.5, .06); two('container', -106, -50, Q); two('sb_side6', -18, -53, 0); two('container2', 37, -49.5, Q); two('sb_side6', 75, -52, Q); two('sb_plates', 22, -53, .2); two('sb_screw', -84, -54)
    two('container2', -51, -24, .04); two('sb_side6', -13, -23.6, 0); two('sb_plates', -88, -13, .3); two('container', 47, -21, Q + .1); two('sb_cabin', 28, -23.5, .04); two('sb_plates', 80, -22, .5); two('container', -110, -22, 0)
    # the yards next door
    q = np.random.default_rng(6)
    for sg in (-1, 1):
        one('ship', 128, sg * 262, Q + sg * .05, 1, 1 if sg > 0 else 0, -1.2); one('sb_bow', 26, sg * 196, -Q, 1.1); one('sb_ring', 62, sg * 196, Q, 1.1); one('sb_ring2', 92, sg * 198, Q, 1.1); one('sb_bow', 58, sg * 330, -Q, 1.2); one('sb_crane', -26, sg * 176, Q + sg * .5); one('sb_crane', 6, sg * 300, Q - sg * .4)
    for i in range(34):
        x, z = q.uniform(-190, 70), q.choice([-1, 1]) * q.uniform(130, 300)
        if abs(abs(z) - 196) < 16 and x > -5 or abs(abs(z) - 330) < 18 and x > 20: continue
        one(('sb_plates', 'container', 'sb_boiler', 'sb_cabin', 'sb_hut', 'sb_side12', 'sb_boat', 'sb_screw')[int(q.integers(8))], x, z, q.uniform(0, 6.28))
    for i in range(12): one(('sb_hut', 'sb_dhow', 'sb_plates')[i % 3], q.uniform(-230, -135), q.uniform(-110, 110), q.uniform(0, 6.28))
    return s
def quarry():
    """a marble quarry: a platform with four ramps, two terraces, and fields of white blocks"""
    H = 108; s = Plan('quarry', H, 'rot', 'Ziarat Quarry', 'Marble quarry, 09:20', 'White blocks to hide behind, steep ramps, and a platform in the middle that everybody wants.', ROCK, .97, water=-.55, grass='none', wind=.4, snow=0, dust=[.80, .79, .78]); two = s.two; Q = PI / 2
    s.gates((-72, -36, 36, 72), -94.5, -78, 5.5)
    s.flat(-18, -18, 18, 18, 2.4, both=False); s.ramp(-6, -29, 6, -19, 0, 2.4, 'z'); s.ramp(-29, -6, -19, 6, 0, 2.4, 'x')
    s.flat(-108, -62, -86, 40, 2.6); s.ramp(-104, -74, -92, -63, 0, 2.6, 'z'); s.ramp(-104, 41, -92, 52, 2.6, 0, 'z'); s.ramp(-85, 8, -74, 20, 2.6, 0, 'x')
    s.flat(22, -64, 44, -50, -1.5); s.ramp(13, -62, 21, -52, 0, -1.5, 'x'); s.ramp(45, -62, 53, -52, -1.5, 0, 'x')
    s.zone(-56, -22, 16, 'West Cut'); s.zone(0, 0, 17, 'Platform'); s.zone(56, 22, 16, 'East Cut')
    A = """
....................................
....................................
....................................
.W=W=..W=W=..W=W=..W=W=..W=W=..W=W=.
....................................
.......M.....B...l...M.....BH...M...
.....l....s......B..........M....l..
.....W=....D..l....M..........S.....
........B.....W=.............M......
.....l.......M......................
.......M..s.....l..............U....
.....B........S....W=..M...B........
........l..M.....l....B....s........
.....M..............M..........M....
.........B..M.........l....B........
......l.................M...........
......M...D.............l...........
.........M............B....l........
""".strip().split('\n')
    K = dict(B='qr_big', M='qr_mid', l='qr_low', S='qr_stack', s='qr_slabs', W='qr_wall', D='qr_digger', U='qr_dumper', H='qr_hut'); q = np.random.default_rng(4)
    for j, r in enumerate(A):
        for i, c in enumerate(r):
            if c in K: two(K[c], -108 + i * 6 + 3 + (3 if c == 'W' else 0), -108 + j * 6 + 3, dict(D=2.4, U=1.9, H=0., W=PI * int(q.integers(2))).get(c, q.integers(4) * Q + q.normal(0, .07)), 1, dict(D=0, U=1, H=2).get(c, -1))
    # the platform and the terraces
    for x in (-14.4, -9): two('qr_kerb', x, -17.3); two('qr_kerb', -x, -17.3); two('qr_kerb', -17.3, x, Q); two('qr_kerb', -17.3, -x, Q)
    two('qr_mid', 0, -6.2, 0); two('qr_low', -10, 0, Q)
    for z in (-57, -45, -33, -21, -9, 30): two('qr_kerb', -86.9, z, Q)
    for z, n, y in ((-48, 'qr_mid', .1), (-34, 'qr_low', Q), (-19, 'qr_big', 1.5), (-3, 'qr_slabs', 0), (28, 'qr_mid', 1.6)): two(n, -97.5, z, y)
    two('qr_wall6', -105, -27, 0); two('qr_wall6', -91, 2, 0)
    # around the pools and in the lanes
    two('qr_kerb', 27, -65.6); two('qr_kerb', 39, -65.6); two('qr_mid', 33, -45.6, .05); two('qr_wall6', 14, -47, .0); two('qr_low', 52, -47, .3); two('qr_wall6', 62, -57, Q); two('qr_big', 9, -68, .05); two('qr_mid', 59, -71, 1.5)
    for x, z in ((-14, -77), (-76, -58), (3, -40), (-34, -34), (47, -30)): two('qr_pile', x, z, x * .3)
    # the first block behind a gate is never closer than one turn
    two('qr_mid', 36, -70, -.05)
    for x, z in ((66, -88), (-20, -57), (-62, -33), (47, -74)): two('qr_drums', x, z, x)
    for x, z in ((-1, -56), (30, -38)): two('barrel', x, z); two('barrel', x + .7, z + .5)
    # on the steps of the pit
    s.one('qr_derrick', -133, -70, 1.1); s.one('qr_derrick', 131, 84, 4.0); s.one('qr_derrick', 60, -139, .2)
    s.levels(H); r = np.random.default_rng(12)
    for i in range(120):
        a = r.uniform(-150, 150), r.uniform(-150, 150); m = max(abs(a[0]), abs(a[1]))
        if m < H + 9 or m > H + 40: continue
        j, k = int((a[1] + 512) // 6), int((a[0] + 512) // 6); x, z = k * 6 - 512 + 2.5, j * 6 - 512 + 2.5
        if math.hypot(x + 133, z + 70) < 12 or math.hypot(x - 131, z - 84) < 12 or math.hypot(x - 60, z + 139) < 12: continue
        s.one(('qr_mid', 'qr_low', 'qr_big', 'qr_pile', 'qr_mid', 'qr_kerb')[i % 6], x, z, int(r.integers(4)) * Q, .8)
    return s
def moon():
    """a base on the moon: white walls, domes and tubes around a crater; little weight, and launch pads"""
    H = 108; s = Plan('moon', H, 'rot', 'Chandni Base', 'Moon, 02:00', 'A glowing base on the moon. Tanks weigh little here, and the launch pads throw them over the walls.', ROCK, .97, water=-999., grass='none', wind=.2, snow=0, dust=[.74, .72, .86]); s.more['g'] = .36; two, one = s.two, s.one; Q = PI / 2
    W, G, T, L = (lambda *a: s.wall(*a, 'mb_wall')), (lambda *a: s.wall(*a, 'mb_high')), (lambda *a: s.wall(*a, 'mb_glass')), (lambda *a: s.wall(*a, 'mb_low'))
    for a in range(-102, 103, 12): two('mb_high12', a, -H - .8, 0); two('mb_high12', -H - .8, a, Q)
    # ---- where the teams start: behind a wall with four gates
    s.gates((-66, -21, 21, 66), -98.5, -82, 6); s.floor(-108, -108, 108, -88, 'deck')
    for a, b in ((-108, -72), (-60, -27), (-15, 15), (27, 60), (72, 108)): G(a, -88, b, -88)
    for x in (-66, -21, 21, 66): two('mb_gate', x, -88)
    for x in (-43.5, 0, 43.5): one('mb_beacon', x, -91, 0, 1, 5); one('mb_beacon', -x, 91, PI, 1, 6)
    two('mb_box', -98, -92.4, 0); two('mb_box', 90, -92.4, 0); two('mb_crates', -104, -93, .4); two('mb_crates', 50, -91.6, 1.3)
    # ---- first row, from west to east: homes with tubes between them | laboratory | store | landing place
    for x, z, y in ((-88, -64, .4), (-69, -64, 0), (-88, -45, 1.2)): two('mb_dome', x, z, round(y / Q) * Q)
    two('mb_tube', -78.5, -64, 0); two('mb_tube', -88, -54.5, Q); two('mb_crates', -80, -57, .8); L(-78, -47, -72, -47); two('mb_solar', -101, -70, Q); two('mb_solar', -101, -63, Q); two('mb_solar', -101, -56, Q); two('mb_rock_b', -76, -76, .7); W(-60, -78, -60, -69); W(-60, -57, -60, -48)
    s.floor(-48, -78, -12, -48, 'plate'); G(-48, -78, -36, -78); G(-24, -78, -12, -78); G(-48, -78, -48, -69); T(-48, -69, -48, -63); G(-48, -63, -48, -48); G(-48, -48, -36, -48); T(-36, -48, -30, -48); G(-18, -48, -12, -48); G(-12, -78, -12, -72); G(-12, -60, -12, -48); two('mb_tower', -48, -48); W(-30, -66, -30, -57); L(-42, -60, -36, -60); two('mb_tanks', -19, -55, 0); two('mb_pillar', -20, -69); two('mb_crates', -44.6, -52, .4)
    W(0, -78, 0, -72); W(0, -57, 0, -45); two('mb_rock_b', 1.5, -65, 1.)
    s.floor(12, -78, 54, -48, 'store'); two('mb_box2', 15, -75, 0); two('mb_box', 15, -70.8, .1); two('mb_box2', 30, -73, Q); two('mb_box', 33.4, -73.4, Q + .06); two('mb_box2', 46, -76, 0); two('mb_box2', 52.6, -66, Q); two('mb_box', 41, -63, 0); two('mb_box2', 26, -58, 0); two('mb_box2', 15, -56, Q); two('mb_box', 38, -51.4, 0); two('mb_crates', 21.4, -64, .9); two('mb_crates', 47, -57.6, .2); two('mb_box2', 52, -51.2, 0)
    s.floor(66, -80, 102, -44, 'landing'); two('mb_rover', 79, -57, .7); L(69, -72, 69, -66); L(96, -57, 96, -51); L(81, -77, 87, -77); two('mb_tanks', 99, -72, Q); W(62, -72, 62, -60); two('mb_rock_a', 88, -68, .5); W(75, -45, 87, -45)
    # ---- cross street
    W(-54, -39, -54, -27); W(-24, -42, -24, -36); G(24, -42, 24, -30); L(8, -40, 14, -40); two('mb_rock_a', -7, -38.5, 2.); L(-72, -36, -66, -36); W(-108, -36, -99, -36); two('mb_rock_c', 36, -42, .4); two('mb_solar', 100, -38, 0)
    # ---- the crater with the reactor
    s.crater(0, 0, 25, 2.5, .6, .34, both=False); s.floor(-9, -9, 9, 9, 'core', both=False); one('mb_core', 0, 0, 0); two('mb_rock_b', -13.5, -10, .4); two('mb_rock_c', 11, -13, 1.3); two('mb_rock_a', -30.5, -13, .8); two('mb_rock_a', 14, -29, 2.4); L(-15, -29.5, -9, -29.5); two('mb_rock_b', 30, -13, 1.9); two('mb_lamp', -21, -21, .8); two('mb_lamp', 21, -21, -.8)
    # ---- west: a small crater to hold, between walls; east: the greenhouse
    s.zone(-66, -14, 16, 'West Crater'); s.zone(0, 0, 17, 'Reactor'); s.zone(66, 14, 16, 'East Crater'); s.crater(-66, -14, 13, 1.5, .5, .3); two('mb_rock_b', -66, -14.5, .3); two('mb_beacon', -66, -30.5, 0); W(-42, -24, -42, -12); G(-90, -27, -78, -27); W(-90, -27, -90, -15); two('mb_rock_a', -82, -4, 1.); two('mb_rock_c', -53, -7, .2); W(-48, 0, -36, 0); two('mb_box', -97, -12, Q); two('mb_dome', -100.5, 4, Q)
    s.floor(48, -36, 90, -12, 'green'); T(48, -36, 72, -36); W(72, -36, 90, -36); T(48, -36, 48, -24); T(60, -12, 90, -12); W(90, -36, 90, -24); two('mb_plants', 56, -29.5, 0); two('mb_plants', 64.6, -29.5, 0); two('mb_plants', 60, -21, 0); two('mb_plants', 75, -21, 0); two('mb_plants', 81, -29.5, 0); two('mb_pillar', 48, -12); W(99, -30, 108, -30); two('mb_rock_b', 101, -18, .4); W(39, -21, 39, -9)
    s.posts('mb_post', 'mb_pier')
    # ---- launch pads: over the laboratory into the open, and over the wall into the crater of the other side
    s.jump(-30, -83.4, -30, -42); s.jump(99, -50, 99, -8)
    # ---- outside
    r = np.random.default_rng(5); s.one('mb_rocket', 168, -150, .5, 1.3); s.one('mb_dish', -158, -96, .8, 1.35); s.one('mb_dish', -196, -30, 2.2, 1.0); s.one('mb_tower', 140, 60, .3, 1.2)
    for x, z, y in ((-140, 70, .5), (-131, 82, 1.9), (134, -44, 1.2), (30, -146, 0), (-60, 150, 2.)): s.one('mb_dome', x, z, y, 1.3)
    for i in range(70):
        a = r.uniform(0, 2 * PI); q = r.uniform(130, 330); x, z = math.sin(a) * q, math.cos(a) * q
        if max(abs(x), abs(z)) > H + 12 and math.hypot(x - 168, z + 150) > 26 and math.hypot(x + 158, z + 96) > 20: s.one(('mb_rock_a', 'mb_rock_b', 'mb_rock_c')[i % 3], x, z, a * 7, r.uniform(1., 2.6), dy=-.3)
    return s
def arena():
    """football for tanks: a bowl with rounded edges, two goals, seats all around"""
    H = 76; s = Plan('arena', H, 'rot', 'Falak Stadium', 'Orbit of the moon', 'A stadium for tank football. The edges of the pitch rise like a bowl, so the ball never gets stuck.', CONC, 1., water=-999., sense=60, grass='none', wind=.2, snow=0, dust=[.62, .80, .66]); two, one = s.two, s.one; Q = PI / 2; Lz, Wx, g = 62., 44., 11.
    s.more.update(goals=dict(z=Lz, hw=g, h=9, w=Wx), pads=[[-28, 0], [28, 0], [-24, -40], [24, 40], [24, -40], [-24, 40]])
    ex, ez = np.clip((np.abs(X) - Wx + 11) / 11, 0, 1) ** 2, np.clip((np.abs(Z) - Lz + 11) / 11, 0, 1) ** 2; o = np.clip((np.abs(X) - g - 2.5) / 9, 0, 1); s.h[:] = 2.6 * np.maximum(ex, ez * o * o * (3 - 2 * o)); s.h[(np.abs(X) <= 13) & (np.abs(Z) < Lz + 10)] = 0; s.h[(np.abs(Z) > Lz + 10)] = 2.6; s.pitch = (Lz, Wx, g)
    for x in (Wx + .65,): s.wall(x, -55.5, x, 55.5, 'ar_wall')
    for q in (-1, 1): s.wall(q * 44.55, -55.7, q * 38.186, -62.064, 'ar_wall'); s.wall(q * 12.2, -Lz - .65, q * 39.2, -Lz - .65, 'ar_wall')
    s.inst = [i[:5] + [0 if i[2] < 0 else 1] + i[6:] for i in s.inst]; one('ar_goal', 0, -Lz - .65, 0, 1, 0); one('ar_goal', 0, Lz + .65, PI, 1, 1)
    for i in range(11): two('ar_stand', 48.2, -60 + i * 12, -Q, 1, 2 + i % 3, 0)
    for x in (-36, -24): [s.one('ar_stand', q * x, z, y, 1, 2 + (x // 12) % 3) for q in (-1, 1) for z, y in ((-Lz - 4.2, 0), (Lz + 4.2, PI))]
    for x in (-12, 0, 12): two('ar_stand', x, -Lz - 12.4, 0, 1, 3)
    for x in (-1, 1): two('ar_light', x * 53, -Lz - 9, -x * .72, 1.1)
    one('ar_ring', 0, 0, 0, 1, dy=27)
    s.spawns([(k * 16, -44 if i == 3 else -30, 0.) for i, k in enumerate((-1, 0, 1, 0))])
    r = np.random.default_rng(9); s.one('mb_rocket', 150, -190, .5, 1.4); s.one('mb_dish', -170, 60, .8, 1.5); s.one('mb_dome', -120, -120, .4, 1.6); s.one('mb_dome', 125, 100, 2.4, 1.6)
    for i in range(60):
        a = r.uniform(0, 2 * PI); q = r.uniform(115, 330); x, z = math.sin(a) * q, math.cos(a) * q; s.one(('mb_rock_a', 'mb_rock_b', 'mb_rock_c')[i % 3], x, z, a * 7, r.uniform(1., 2.6), dy=-.3) if math.hypot(x - 150, z + 190) > 26 else None
    return s
ALL = dict(daro=daro, gadani=gadani, quarry=quarry, moon=moon, arena=arena)

def scatter_ffa(s, n=16):
    """sixteen starts as far from each other as possible, with room around them"""
    import cv2
    if s.id == 'arena': s.ffa = s.sp[0] + s.sp[1]; return
    o = s.solid(); lim = np.maximum(np.abs(X), np.abs(Z)) > s.half - 9; gy, gx = np.gradient(s.h); bad = (o > 0) | lim | (np.hypot(gx, gy) > .12) | (s.h < s.water - .6 if s.water > -900 else False);
    for j in s.jumps:
        for a, b in (j[:2], j[2:]): bad |= np.hypot(X - a, Z - b) < 6
    d = cv2.distanceTransform((~bad).astype(np.uint8), cv2.DIST_L2, 5); c = np.argwhere(d > 5.2); p = c[:, ::-1] + X0; q = [int(np.argmin(np.hypot(p[:, 0] + s.half - 12, p[:, 1] + s.half - 12)))]
    m = np.full(len(p), 1e9)
    while len(q) < n:
        a = p[q[-1]]; b = np.array(s.twin(a[0], a[1])[:2])
        for w in (a, b): m = np.minimum(m, np.hypot(*(p - w).T))
        t = b if len(q) % 2 else None; k = int(np.argmin(np.hypot(*(p - b).T))) if len(q) % 2 else int(np.argmax(m)); q.append(k)
    out = []
    for k in q:
        x, z = p[k]; best = max(((min(next((r for r in range(4, 90) if bad[int(np.clip(z + math.cos(a) * r - X0, 0, N - 1)), int(np.clip(x + math.sin(a) * r - X0, 0, N - 1))]), 90), 40) - .1 * abs(math.remainder(a - math.atan2(-x, -z), 2 * PI)) * 10, a) for a in np.linspace(0, 2 * PI, 16, False))); out.append((x, z, best[1]))
    s.ffa = out
def picture(s, path, k=4):
    """the plan from above: north (z small) on top"""
    import cv2
    o = s.solid(); a = int(-s.half - 6 - X0); b = int(s.half + 7 - X0); g = s.h[a:b, a:b]; im = np.zeros((b - a, b - a, 3), np.uint8); t = np.clip((g - g.min()) / max(.1, np.ptp(g)), 0, 1)[..., None]; im[:] = (np.array([150, 190, 205]) * (.62 + .38 * t)).astype(np.uint8); w = o[a:b, a:b]; im[w == 3] = (90, 150, 190); im[w == 2] = (70, 110, 240); im[w == 1] = (50, 55, 90); im = cv2.resize(im, None, fx=k, fy=k, interpolation=cv2.INTER_NEAREST); f = lambda x, z: (int((x + s.half + 6) * k), int((z + s.half + 6) * k))
    for z in s.zones: cv2.circle(im, f(z['x'], z['z']), int(z['r'] * k), (40, 40, 230), 2)
    for L, c in ((s.sp[0], (255, 80, 0)), (s.sp[1], (0, 0, 220)), (s.ffa, (0, 160, 0))):
        for x, z, y in L: cv2.circle(im, f(x, z), 7, c, -1); cv2.line(im, f(x, z), f(x + math.sin(y) * 6, z + math.cos(y) * 6), c, 2)
    cv2.imwrite(path, im)
def write(s, path=OUT): r = s.raw(); encode(s.h, path + s.id + '.hgt', r); json.dump(r, open(path + s.id + '.json', 'w'), separators=(',', ':')); return r
if __name__ == '__main__':
    j = json.load(open(DATA + 'colliders.json')); j.update(P); json.dump(j, open(DATA + 'colliders.json', 'w'), separators=(',', ':'))
    for id in sys.argv[1:] or ALL: s = ALL[id](); scatter_ffa(s); write(s); picture(s, f'/tmp/plan_{id}.png'); print(id, 'pieces', len(s.inst), 'kinds', len({i[0] for i in s.inst}), 'heights %.1f..%.1f' % (s.h.min(), s.h.max()))
