"""pictures of what the bots did on a small battlefield: python3 heat.py daro gadani quarry -> /tmp/heat.png (green = driven, red = died, blue lines = shots that killed, yellow = stuck)"""
import sys, json, numpy as np, cv2, plans
R = []
for id in sys.argv[1:]:
    s = plans.ALL[id](); plans.scatter_ffa(s); plans.picture(s, '/tmp/_p.png', 4); im = cv2.imread('/tmp/_p.png').astype(np.float32); d = json.load(open(f'/tmp/arena_{id}.json')); n, G, H = d['n'], d['G'], d['half']; o = np.array(d['occ'], np.float32).reshape(n, n); t = np.array(d['stk'], np.float32).reshape(n, n); m = 6 * 4; sz = n * G * 4
    lay = lambda a, p: cv2.resize(np.clip(a / max(1e-6, np.percentile(a[a > 0], p)), 0, 1), (sz, sz), interpolation=cv2.INTER_LINEAR)
    a = lay(cv2.GaussianBlur(o, (0, 0), .8), 92)[..., None] * .75; q = im[m:m + sz, m:m + sz]; q[:] = q * (1 - a) + np.array([70, 200, 90], np.float32) * a
    if t.max() > 0: a = (cv2.resize(t, (sz, sz), interpolation=cv2.INTER_NEAREST) > 45)[..., None]; q[:] = np.where(a, np.array([0, 230, 255], np.float32), q)
    im = im.clip(0, 255).astype(np.uint8); f = lambda x, z: (int((x + H + 6) * 4), int((z + H + 6) * 4))
    for x, z, X, Z, k in d['kills'][:260]: cv2.line(im, f(X, Z), f(x, z), (230, 120, 40) if not k else (60, 60, 230), 1, cv2.LINE_AA); cv2.circle(im, f(x, z), 4, (30, 30, 200), -1, cv2.LINE_AA)
    for l in d['lines']: cv2.line(im, f(l[1], l[2]), f(l[1] + np.sin(l[3]) * l[0], l[2] + np.cos(l[3]) * l[0]), (255, 255, 255), 2, cv2.LINE_AA)
    R.append(cv2.resize(im, (900, 900), interpolation=cv2.INTER_AREA))
cv2.imwrite('/tmp/heat.png', np.hstack(R))
