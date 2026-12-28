"""writes all things that stand around (nature.py, built.py, arenas.py) into public/assets/props.low:  python3 props.py [name part ...]  (with names: only prints their size)"""
import sys; from built import *; import arenas, space
pk = Pack(); H = {}; tot = [0, 0, 0]; only = sys.argv[1:]
BIG = ('mb_rocket', 'mb_dish', 'ar_stand', 'ar_light', 'ar_ring', 'ar_goal', 'crane', 'ship', 'warehouse', 'column', 'silo', 'watertower', 'mast', 'radar', 'clocktower', 'sb_ring', 'sb_ring2', 'sb_bow', 'sb_stern', 'bk_stupa', 'qr_derrick')
for name, d in REG.items():
    if only and not any(o in name for o in only): continue
    L = []; r = 0; h0, h1 = 9e9, -9e9
    for k in range(d['lods']):
        m = M(k, 1); d['f'](m); near = k == 0; big = name in BIG; g = m.mesh(rays=36 if near else 20, dist=3.4 if big else 2.2, ground=-1e9 if name in ('bridge', 'ship') else .0, floor=.34); L.append(pk.add(g))
        if k == 0: r = float(np.abs(np.hypot(g['P'][:, 0], g['P'][:, 2])).max()); h0, h1 = float(g['P'][:, 1].min()), float(g['P'][:, 1].max())
        tot[k] += L[-1][1] // 3
    H[name] = dict(l=L, r=round(r, 2), h0=round(h0, 2), h1=round(h1, 2), tree=int(d['tree']), leafy=int(d['leafy']), fade=d['fade'], shade=d.get('shade', .3)); print(f"{name:12s} {[x[1] // 3 for x in L]} r {r:.1f} h {h1:.1f}")
if not only: print('bytes', pk.write(HERE + '/../public/assets/props.low', dict(props=H)), 'corners', pk.nv, 'triangles', tot)
