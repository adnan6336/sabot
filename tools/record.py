"""runs the old map scripts without their slow and writing parts and keeps the drawn shapes: roads, fields, river, rails"""
import sys, json, numpy as np, types
sys.path.insert(0, '/home/claude/work/tools'); sys.argv = ['x']
import maps
class FakeL:
    def __init__(s, l): s.l = l
    def __getattr__(s, k): return (lambda *a: None) if k in ('erode', 'thermal', 'sunvis', 'skyocc', 'lamps') else getattr(s.l, k)
maps.L = FakeL(maps.L); out = {}
for id in ['kharan', 'lehrbach', 'sabir', 'shimshal']:
    roads = []; old = maps.Map.road
    def road(s, h, pts, w, sh=6., layer=3, both=True, smooth=14, lift=0., strength=1., _r=roads):
        p = maps.spline(pts); qs = [p] + ([np.array([[a[0], a[1]] for a in (s.twin(x, z, 0) for x, z in p)])] if both else [])
        for q in qs: _r.append(dict(p=[[round(float(a), 2), round(float(b), 2)] for a, b in q], w=w, layer=layer, st=strength))
        return old(s, h, pts, w, sh, layer, both, smooth, lift, strength)
    maps.Map.road = road; maps.Map.finish = lambda *a, **k: None; src = open(f'/home/claude/work/tools/map_{id}.py').read(); ns = {}
    exec(compile(src, id, 'exec'), ns); maps.Map.road = old
    keep = {k: v for k, v in ns.items() if isinstance(v, np.ndarray) and v.shape == (1025, 1025)}; print(id, 'roads', [(len(r['p']), r['w'], r['layer']) for r in roads], 'arrays', sorted(keep))
    o = dict(roads=roads); 
    if id == 'lehrbach': o['fields'] = [list(map(lambda v: v if isinstance(v, str) else float(v), f)) for f in ns['F']]
    out[id] = o
    np.savez_compressed(f'/tmp/rec_{id}.npz', **{k: keep[k].astype(np.float32) for k in keep if k in ('fld', 'dr', 'lk', 'pad', 'west', 'railw', 'wad', 'land', 'ch', 'dn', 'wall', 'e')})
json.dump(out, open('/home/claude/work/soft/tools/shapes.json', 'w'))
