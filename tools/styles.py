"""shapes, colours and light of the four battlefields"""
import math, numpy as np
import maps
from maps import X, Z, N, X0, ss, sat, blur, pdist, loc
from terrain import Ground, contour, rect, roadphi, hexc, ramp, mixc, spots, cls, grain, nz, f32
D0 = np.maximum(np.abs(X), np.abs(Z))
def put(col, w, c):
    """lay colour c over col where w (0..1 or bool)"""
    w = np.asarray(w, float); c = hexc(c) if isinstance(c, str) else c; return col * (1 - w[:, None]) + c * w[:, None]
def tolmap(s, play=.15, out=1.6):
    """how far the facets may stray from the ground: close where one drives, freely on cliffs and on the hills around"""
    k = ss(s.half - 4, s.half + 24, s.edge); t = play * (1 - k) + out * k; gy, gx = np.gradient(blur(s.h, 1.)); c = ss(.80, 1.25, np.hypot(gx, gy)); return np.maximum(t, .55 * c + play * (1 - c)).astype(f32)
def slope(n): return np.arccos(np.clip(n[:, 1], 0, 1))
def lines(phi, off=0., eps=.3, step=6.5): return contour(phi + off, eps, step)
def farcol(m, n, lo, hi, rock, snow=None, y0=20, y1=260, st=(.42, .62)):
    """hills up to the horizon: green or sandy below, rock where it is steep, snow on top"""
    t = np.clip((m[:, 1] - y0) / (y1 - y0) + nz(m, 1 / 300., 71) * .35, 0, 1); c = mixc(hexc(lo)[None], hexc(hi)[None], t); k = ss(st[0], st[1], slope(n) + nz(m, 1 / 90., 72) * .12); c = c * (1 - k[:, None]) + mixc(hexc(rock[0])[None], hexc(rock[1])[None], np.clip(.5 + nz(m, 1 / 60., 73), 0, 1)) * k[:, None]
    if snow: w = ss(snow[0], snow[1], m[:, 1] + nz(m, 1 / 120., 74) * snow[2]) * (1 - ss(.75, 1.0, slope(n))); c = put(c, w, snow[3])
    return c

# ------------------------------------------------------------------------------------------------ river valley, morning
def lehrbach():
    s = Ground('lehrbach'); R = s.sh['roads']; keep = np.zeros((N, N), f32)
    for q in (-240, 0, 240): keep = np.maximum(keep, (1 - ss(8, 18, np.abs(X - q))) * (1 - ss(26, 38, np.abs(Z))))
    s.smooth(2.2, keep); dr = s.rec['dr']; s.phi['main'] = roadphi([r for r in R if r['layer'] != 2]); s.phi['minor'] = roadphi([r for r in R if r['layer'] == 2]); wa = blur(s.h, 1.2); s.phi['water'] = np.where(dr < 40, -wa, -9).astype(f32); s.phi['shore'] = np.where(dr < 40, 1.0 - wa, -9).astype(f32)
    F = []
    for i, (x, z, a, b, r, _) in enumerate(s.sh['fields']): F += [(x, z, a, b, r, i), (-x, -z, a, b, r + math.pi, i)]
    s.lines += lines(s.phi['main']) + lines(s.phi['main'], 1.0) + lines(s.phi['minor']) + lines(s.phi['minor'], .9, .45, 8) + lines(s.phi['water'], 0, .35, 6) + lines(s.phi['shore'], 0, .5, 8)
    s.phi['wheat'] = np.full((N, N), -9, f32); s.phi['plough'] = s.phi['wheat'].copy()
    for x, z, a, b, r, i in F:
        p = rect(x, z, a, b, r); k = 'plough' if i % 3 == 1 else 'wheat'; s.phi[k] = np.maximum(s.phi[k], p); c, sn = math.cos(r), math.sin(r); W = lambda u, v: (x + u * c + v * sn, z - u * sn + v * c); st = 5.5 if k == 'plough' else 8.8; m = max(2, round(b / st)); 
        for j in range(m + 1): v = -b / 2 + b * j / m; q = np.linspace(-a / 2, a / 2, max(2, int(a / 9))); s.lines.append(np.array([W(u, v) for u in q]))
        for u in (-a / 2, a / 2): q = np.linspace(-b / 2, b / 2, m + 1); s.lines.append(np.array([W(u, v) for v in q]))
    for q in (-240, 0, 240):
        for sg in (-1, 1): s.points.append(np.array([[q + a, sg * b] for a in (-5.2, -2, 2, 5.2) for b in (13.2, 15.2, 17.4, 20, 23)]))
    spots(s, None); tol = tolmap(s); tol = np.where(keep > .5, .05, tol).astype(f32); s.build(tol)
    def colour(s, m, n, V):
        a, b = nz(m, 1 / 95., 11), nz(m, 1 / 24., 12); d = np.abs(m[:, [0, 2]]).max(1); sl = slope(n); t = np.clip(.5 + a * .9 + b * .35 + (m[:, 1] - 6) * .012, 0, 1)
        c = ramp(t, [(0, '#6fa84d'), (.35, '#86bb55'), (.7, '#a2cd61'), (1, '#bfda74')]); k = np.zeros(len(m), int); wood = sat(ss(.0, .35, nz(m, 1 / 60., 95) + .1 * ss(200, 330, d))) * (d < 360) + ss(350, 380, d) * .8; c = put(c, wood * .45, '#5d9850')
        w = ss(.50, .72, sl + b * .1); c = c * (1 - w[:, None]) + ramp(np.clip(.5 + b, 0, 1), [(0, '#8f8c96'), (1, '#b7b1ad')]) * w[:, None]; k[w > .5] = 4
        f = farcol(m, n, '#6fae5e', '#5c9a6d', ('#8d93a8', '#a7a9b8'), (300, 420, 90, '#eef3fa'), 14, 220, (.5, .75)); g = ss(420, 640, d); c = c * (1 - g[:, None]) + f * g[:, None]
        sh = cls(s, 'shore', m); wt = cls(s, 'water', m); c = put(c, sh > 0, '#ecd9a2'); c = put(c, wt > 0, '#d8c78e'); c = put(c, sat(wt / 2.6) * (wt > 0), '#6fa58f'); k[wt > 0] = 3
        P = cls(s, 'plough', m); H = cls(s, 'wheat', m)
        for x, z, a_, b_, r, i in F:
            cs, sn = math.cos(r), math.sin(r); dx, dz = m[:, 0] - x, m[:, 2] - z; v = dx * sn + dz * cs; u = dx * cs - dz * sn; ins = (np.abs(u) < a_ / 2) & (np.abs(v) < b_ / 2); st = 5.5 if i % 3 == 1 else 8.8; q = max(2, round(b_ / st)); e = np.floor((v / b_ + .5) * q).astype(int) % 2
            if i % 3 == 1: c = put(c, ins & (e == 0), '#a9714d'); c = put(c, ins & (e == 1), '#bd8761')
            else: c = put(c, ins & (e == 0), '#f3cd66'); c = put(c, ins & (e == 1), '#ecbf52')
            k[ins] = 2
        q = cls(s, 'minor', m); c = put(c, (q > -.9) & (wt < 0), '#c9b978'); c = put(c, (q > 0) & (wt < 0), '#dfc292'); k[(q > 0) & (wt < 0)] = 1; q = cls(s, 'main', m); c = put(c, (q > -1) & (wt < 0), '#b8ae9f'); c = put(c, (q > 0) & (wt < 0), '#d4c9ba'); k[(q > 0) & (wt < 0)] = 1
        return np.clip(c * (1 + grain(len(c), .026)), 0, 1), k
    s.finish(colour); return s

# ------------------------------------------------------------------------------------------------ desert, afternoon
def kharan():
    s = Ground('kharan'); R = s.sh['roads']; s.smooth(2.6); s.phi['main'] = roadphi([r for r in R if r['layer'] == 2]); s.phi['minor'] = roadphi([r for r in R if r['layer'] == 0]); pad = (55 - np.maximum(np.maximum(np.abs(X), np.abs(Z)), (np.abs(X) + np.abs(Z)) * .62)).astype(f32); s.phi['pad'] = pad; s.phi['oasis'] = (33 - np.hypot(X - 238, Z * 1.05) + 9 * blur(maps.fbm(1 / 22., 3, seed=5), 1.5)).astype(f32)
    s.lines += lines(s.phi['main']) + lines(s.phi['main'], 1.0) + lines(s.phi['minor'], 0, .4, 8) + lines(pad, 0, .3, 9) + lines(s.phi['oasis'], 0, .7, 8)
    for t in range(-44, 45, 11):
        l = np.linspace(-55, 55, 11); s.lines += [np.stack([l, 0 * l + t], 1), np.stack([0 * l + t, l], 1)]
    spots(s, None); s.build(tolmap(s, .17, 1.7))
    def colour(s, m, n, V):
        a, b = nz(m, 1 / 80., 21), nz(m, 1 / 20., 22); d = np.abs(m[:, [0, 2]]).max(1); sl = slope(n); t = np.clip(.5 + a * .8 + b * .35 + (m[:, 1] - 8) * .010, 0, 1); c = ramp(t, [(0, '#e6ab74'), (.35, '#f0c28a'), (.7, '#f8d6a4'), (1, '#fde6bf')]); k = np.zeros(len(m), int)
        y = m[:, 1] * .30 + nz(m, 1 / 40., 23) * .9; band = np.floor(y).astype(int) % 5; pal = np.array([hexc(h) for h in ('#d98b62', '#cc7551', '#e6a57c', '#c06548', '#eab88e')]); w = ss(.42, .60, sl + b * .06); c = c * (1 - w[:, None]) + pal[band] * w[:, None]; k[w > .5] = 4
        f = farcol(m, n, '#f4cf9e', '#e9b68a', ('#d08a6c', '#e0a582'), None, 10, 260, (.36, .55)); y = m[:, 1] * .055 + nz(m, 1 / 300., 24) * .8; band = np.floor(y).astype(int) % 5; w = ss(.36, .55, sl); f = f * (1 - w[:, None] * .6) + pal[band] * w[:, None] * .6; g = ss(480, 700, d); c = c * (1 - g[:, None]) + f * g[:, None]
        q = cls(s, 'oasis', m); c = put(c, q > 0, '#b9cf74'); c = put(c, (q > 8) & (b > -.05), '#9fc266'); q = cls(s, 'minor', m); c = put(c, q > 0, '#fdebc8'); k[q > 0] = 1
        q = cls(s, 'pad', m); e = (np.floor(m[:, 0] / 11) + np.floor(m[:, 2] / 11)).astype(int) % 2; c = put(c, (q > 0) & (e == 0), '#dccdbd'); c = put(c, (q > 0) & (e == 1), '#e6d9c9'); k[q > 0] = 7; q = cls(s, 'main', m); c = put(c, q > -1, '#f6ddb2'); c = put(c, q > 0, '#a3938f'); k[q > 0] = 1
        return np.clip(c * (1 + grain(len(c), .026)), 0, 1), k
    s.finish(colour); return s

# ------------------------------------------------------------------------------------------------ snow, late afternoon
def shimshal():
    s = Ground('shimshal'); R = s.sh['roads']; s.smooth(2.4); lk = s.rec['lk']; ice = np.minimum((1.03 - blur(lk, 1.2)) * 60, (.16 - blur(s.h0, 1.2)) * 14).astype(f32); s.phi['ice'] = ice; k = ss(-1, 1, ice); s.h = (s.h * (1 - k)).astype(f32); s.phi['road'] = roadphi(R); s.phi['pad'] = np.maximum(46 - np.maximum(np.abs(X - 234), np.abs(Z) * .95), 19.5 - np.hypot(X, Z * 1.08)).astype(f32)
    s.lines += lines(ice, 0, .45, 7) + lines(ice, -1.5, .6, 8) + lines(s.phi['road']) + lines(s.phi['road'], .9, .4, 8) + lines(s.phi['pad'], 0, .3, 8); spots(s, None); s.build(tolmap(s, .17, 1.9))
    def colour(s, m, n, V):
        a, b = nz(m, 1 / 90., 31), nz(m, 1 / 22., 32); d = np.abs(m[:, [0, 2]]).max(1); sl = slope(n); t = np.clip(.5 + a * .8 + b * .4, 0, 1); c = ramp(t, [(0, '#dfe8f6'), (.4, '#ecf2fb'), (.75, '#f7f9fe'), (1, '#fffdfb')]); k = np.full(len(m), 5)
        rock = ramp(np.clip(.5 + b + (np.floor(m[:, 1] * .35 + a * 2) % 2) * .22, 0, 1), [(0, '#7a80a6'), (.5, '#9198bb'), (1, '#aeb3d0')]); w = ss(.62, .80, sl + b * .08); c = c * (1 - w[:, None]) + rock * w[:, None]; k[w > .5] = 4
        f = farcol(m, n, '#e6edf8', '#f8faff', ('#868bb0', '#a3a8c8'), None, 40, 420, (.62, .82)); g = ss(480, 640, d); c = c * (1 - g[:, None]) + f * g[:, None]
        q = cls(s, 'road', m); i = cls(s, 'ice', m); c = put(c, (q > -.9) & (i < 0), '#dcd9e0'); c = put(c, (q > 0) & (i < 0), '#c9bdb8'); k[(q > 0) & (i < 0)] = 1; q = cls(s, 'pad', m); c = put(c, q > 0, '#cfcbd6'); k[q > 0] = 7; ic = ramp(np.clip(.5 + b * 1.1 + a * .4, 0, 1), [(0, '#86cfe2'), (.45, '#a4e0ec'), (.8, '#c2eef4'), (1, '#dcf8fa')]); w = i > 0; c[w] = ic[w]; k[w] = 6; c = put(c, (i > 0) & (i < 1.5), '#e8f8fc')
        return np.clip(c * (1 + grain(len(c), .016)), 0, 1), k
    s.finish(colour); return s

# ------------------------------------------------------------------------------------------------ harbour at dusk
def sabir():
    s = Ground('sabir'); R = s.sh['roads']; keep = 1 - ss(6, 14, np.abs(X - 222)); s.smooth(2.0, keep.astype(f32)); s.phi['road'] = roadphi(R); s.phi['rail'] = (s.rec['railw'] - .5).astype(f32) * 8; s.phi['rail'] = blur(s.phi['rail'], 1.); s.phi['grass'] = blur((s.rec['west'] - .5).astype(f32) * 10, 2.) - 40 * (X > 0)
    s.lines += lines(s.phi['road']) + lines(s.phi['road'], .9, .4, 8) + lines(s.phi['rail'], 0, .5, 9) + lines(s.phi['grass'], 0, .7, 9)
    z = np.arange(-508, 509, 8.); 
    for x in (218.6, 221.3, 223.2): s.lines.append(np.stack([0 * z + x, z], 1))
    for x in range(-132, 212, 18): l = np.arange(-330, 331, 12.); s.lines.append(np.stack([0 * l + x, l], 1))
    for q in range(-324, 325, 18): l = np.arange(-132, 216, 12.); s.lines.append(np.stack([l, 0 * l + q], 1))
    for q in (-350, 350): l = np.arange(-146, 216, 10.); s.lines.append(np.stack([l, 0 * l + q], 1))
    spots(s, None); s.build(tolmap(s, .14, 1.4))
    def colour(s, m, n, V):
        a, b = nz(m, 1 / 80., 41), nz(m, 1 / 20., 42); d = np.abs(m[:, [0, 2]]).max(1); sl = slope(n); u, v = np.floor((m[:, 0] + 132) / 18).astype(int), np.floor((m[:, 2] + 324) / 18).astype(int); hsh = (((u * 73856093) ^ (v * 19349663)) % 97) / 97.; t = np.clip(.5 + a * .5 + (hsh - .5) * .8, 0, 1); c = ramp(t, [(0, '#b5a6a6'), (.5, '#c6b7b2'), (1, '#d8cac0')]); k = np.full(len(m), 7)
        g = cls(s, 'grass', m); gc = ramp(np.clip(.5 + a + b * .5, 0, 1), [(0, '#6f9f6a'), (.5, '#85b375'), (1, '#a3c787')]); w = (g > 0) | ((d > 350) & (m[:, 0] < 215)); c[w] = gc[w]; k[w] = 0; w = ss(.55, .75, sl + b * .1) * (m[:, 0] < 210); c = c * (1 - w[:, None]) + ramp(np.clip(.5 + b, 0, 1), [(0, '#8a8199'), (1, '#aba1b0')]) * w[:, None]; k[w > .5] = 4
        f = farcol(m, n, '#7da77a', '#6f9a83', ('#8a83a3', '#a097b0'), None, 12, 200, (.5, .75)); e = ss(430, 640, d); c = c * (1 - e[:, None]) + f * e[:, None]; q = cls(s, 'rail', m); c = put(c, q > 0, '#cdb8a4'); k[q > 0] = 0; q = cls(s, 'road', m); c = put(c, q > -.9, '#eadccb'); c = put(c, q > 0, '#8d8090'); k[q > 0] = 1
        q = (m[:, 0] > 218.6) & (m[:, 0] < 221.35) & (d < 511); c = put(c, q, '#f0c35c'); c = put(c, q & (np.floor((m[:, 2] + 508) / 8).astype(int) % 2 == 0), '#6b6478'); w = (m[:, 1] < -.3); c = put(c, w, '#5d7396'); c = put(c, w * sat(-m[:, 1] / 7), '#3f5a86'); k[w] = 3
        return np.clip(c * (1 + grain(len(c), .022)), 0, 1), k
    s.finish(colour); return s
