"""/tmp/top_<map>.png (test/top.mjs) -> public/assets/maps/<id>_m.webp, the small map of the battle; walls are drawn over it, or nobody would find them at that size: python3 minimap.py daro gadani quarry"""
import sys, os, math, cv2, numpy as np
from terrain import *; import plans
for m in sys.argv[1:]:
    n = 640; im = cv2.resize(cv2.imread(f'/tmp/top_{m}.png'), (n, n), interpolation=cv2.INTER_AREA).astype(np.float32); s = plans.ALL[m](); H = s.half; k = n / (2 * H); soft = cv2.bilateralFilter(cv2.medianBlur(im.clip(0, 255).astype(np.uint8), 9), 9, 60, 9).astype(np.float32); hi = cv2.dilate(soft, np.ones((9, 9), np.uint8)); im = soft * .35 + hi * .65; m0 = im.mean((0, 1)); im = (im - m0) * .85 + m0; im *= 178. / im.mean(); S = 4; lay = {q: np.zeros((n * S, n * S), np.uint8) for q in ('tall', 'low', 'weak')}
    for name, x, z, yaw, sc, _, dy in s.inst:
        p = plans.COL[name]
        if max(abs(x), abs(z)) > H + 3: continue
        for c in p['col']:
            if (c[1] - c[4]) * sc + dy > 2.4: continue
            t = 'weak' if p['kill'] else 'low' if (c[1] + c[4]) * sc + dy < 1.9 else 'tall'
            if t == 'weak' and name not in ('bk_thin', 'sb_tin', 'qr_slabs', 'mb_glass'): continue
            q = yaw + c[6]; cx, cz = x + (c[0] * math.cos(yaw) + c[2] * math.sin(yaw)) * sc, z + (-c[0] * math.sin(yaw) + c[2] * math.cos(yaw)) * sc; g = .6 if t == 'tall' else .4
            pts = [((cx + a * (c[3] * sc + g) * math.cos(q) + b * (c[5] * sc + g) * math.sin(q) + H) * k * S, (cz - a * (c[3] * sc + g) * math.sin(q) + b * (c[5] * sc + g) * math.cos(q) + H) * k * S) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; cv2.fillPoly(lay[t], [np.round(np.array(pts)).astype(np.int32)], 255)
    for t, c, a in (('low', (96, 84, 104), .55), ('weak', (70, 190, 255), .95), ('tall', (62, 42, 52), .88)): w = cv2.resize(lay[t], (n, n), interpolation=cv2.INTER_AREA).astype(np.float32)[..., None] / 255 * a; im = im * (1 - w) + np.array(c, np.float32) * w
    for x, z, a, b in s.jumps: # launch pads: a disc with an arrow the way they throw
        P = lambda u, v: (int((u + H) * k), int((v + H) * k)); d = math.hypot(a - x, b - z); ux, uz = (a - x) / d, (b - z) / d; cv2.circle(im, P(x, z), 9, (52, 40, 60), -1, cv2.LINE_AA); cv2.circle(im, P(x, z), 7, (92, 206, 255), -1, cv2.LINE_AA); cv2.fillPoly(im, [np.array([P(x + ux * 12, z + uz * 12), P(x + ux * 5.5 - uz * 3.6, z + uz * 5.5 + ux * 3.6), P(x + ux * 5.5 + uz * 3.6, z + uz * 5.5 - ux * 3.6)], np.int32)], (92, 206, 255), cv2.LINE_AA)
    f = '/home/claude/work/soft/public/assets/maps/' + m + '_m.webp'; cv2.imwrite(f, im.clip(0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 82]); print(m, 'KB', os.path.getsize(f) >> 10)
