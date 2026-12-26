"""the sound of the soft version: an island tune for the garage, a toy march for battle, birds, waves. Everything is synthesised here.
python3 music.py [menu battle stings air]"""
import sys, os, subprocess, numpy as np
want = sys.argv[1:] or ['menu', 'battle', 'stings', 'air']; sys.argv = ['x']
exec(open('/home/claude/work/tools/snd.py').read().split("# ---------------------------------------------------------------- guns")[0]); OUT = '/home/claude/work/soft/public/assets/snd/'; TMP = '/tmp/snd/'; os.makedirs(TMP, exist_ok=True)
H = np.random.default_rng(12); M = lambda n: 440 * 2 ** ((n - 69) / 12)
def adsr(d, a, r): t = t_(d); return np.clip(t / a, 0, 1) ** .8 * np.clip((d - t) / r, 0, 1)
def boom(d, f0, f1, tau, dec, k=2): return sat(sweep(f0, f1, d, tau) * env(d, .002, dec), k)
_c = {}
def keep(f):
    def g(*a):
        k = (f.__name__,) + a
        if k not in _c: _c[k] = f(*a)
        return _c[k]
    return g
@keep
def pluck(n, d=1.6, bright=.5, damp=.994):
    """a string set going by a short push (Karplus and Strong)"""
    P = SR / M(n); N = int(P - .5); s = P - .5 - N; r = np.random.default_rng(int(n * 7)); x = np.zeros(int(d * SR)); b = r.uniform(-1, 1, N + 1); b = lp(np.tile(b, 3), 900 + 7000 * bright, 1)[N + 1:2 * N + 2]; b -= b.mean(); x[:N + 1] = b; a = np.zeros(N + 3); a[0] = 1; a[N] = -damp * .5 * (1 - s); a[N + 1] = -damp * .5; a[N + 2] = -damp * .5 * s; y = lfilter([1.], a, x); return fade(y / np.abs(y).max(), .0008, min(.2, d * .3))
@keep
def marimba(n, d=1.1): f = M(n); t = t_(d); q = (262 / f) ** .45; x = np.sin(2 * np.pi * f * t) * np.exp(-t / (.34 * q)) + .30 * np.sin(2 * np.pi * 3.93 * f * t) * np.exp(-t / (.07 * q)) + .09 * np.sin(2 * np.pi * 9.4 * f * t) * np.exp(-t / .018); x += bp(nz(d), 700, 3200) * np.exp(-t / .004) * .10; return fade(x * np.minimum(1, t / .0015), .0005, .1)
@keep
def glock(n, d=1.8): f = M(n); t = t_(d); return fade((np.sin(2 * np.pi * f * t) * np.exp(-t / .55) + .38 * np.sin(2 * np.pi * 2.756 * f * t) * np.exp(-t / .20) + .16 * np.sin(2 * np.pi * 5.404 * f * t) * np.exp(-t / .07)) * np.minimum(1, t / .001), .0004, .2)
@keep
def low(n, d): f = M(n); t = t_(d); return fade((np.sin(2 * np.pi * f * t) + .34 * np.sin(4 * np.pi * f * t) * np.exp(-t / .5) + .12 * np.sin(6 * np.pi * f * t) * np.exp(-t / .2)) * np.minimum(1, t / .006) * np.exp(-t / 1.1), .001, min(.09, d * .3))
@keep
def warm(n, d): t = t_(d); x = sum(2 * np.abs(2 * ((M(n) * 2 ** (c / 1200) * t + p) % 1) - 1) - 1 for c, p in ((-7, .1), (0, .43), (6, .77))) / 1.7; return lp(x, 1100) * adsr(d, min(.7, d * .3), min(.9, d * .35))
def shake(g=1.): d = .11; t = t_(d); return bp(nz(d), 5200, 12000) * np.minimum(1, t / .018) * np.exp(-t / .028) * g
def kick(g=1.): return mix(.4, (0, boom(.34, 118, 47, .028, .12, 1.6), 1.), (0, bp(nz(.02), 900, 3000) * env(.02, .0004, .004), .10)) * g
def clap(g=1.): return mix(.26, *[(a, bp(nz(.16), 1000, 4200) * env(.16, .0006, k), v) for a, k, v in ((0, .006, .6), (.011, .006, .7), (.023, .045, 1.))]) * g
def drum(g=1., f=190): return mix(.3, (0, bp(nz(.2), 1700, 9000) * env(.2, .0005, .045), .8), (0, boom(.16, f * 1.5, f, .012, .05, 1.5), .75)) * g
def block(f=880, g=1.): return modes(f, [1, 2.4, 4.1], .025, .10, .002) * env(.10, .0006, .03) * g
def tom(f=96, g=1.): return mix(.7, (0, boom(.6, f * 1.9, f, .03, .17, 1.8), 1.), (0, lp(nz(.12), 1400) * env(.12, .001, .02), .3)) * g
def whistle(notes, sec, breath=.05, h=((1, 1.), (2, .20), (3, .07))):
    """one joined line: [(beat, beats, note)] with little slides, a slow vibrato and some air"""
    d = max(a + l for a, l, _ in notes) * sec + .6; n = int(d * SR); f = np.zeros(n); a = np.zeros(n); last = 0; end = -9
    for s, l, m in notes:
        i, j = int(s * sec * SR), int((s + l * .96) * sec * SR); ff = M(m); f[i:] = ff; joined = s - end < .06
        if joined and last: k = min(int(.045 * SR), j - i); f[i:i + k] = last + (ff - last) * (1 - np.cos(np.linspace(0, np.pi, k))) / 2
        e = np.ones(j - i); q = int(min(.05, l * sec * .3) * SR); e[:q] = np.linspace(.45 if joined else 0, 1, q); q = int(min(.10, l * sec * .35) * SR); e[-q:] *= np.linspace(1, .30, q); e *= 1 - .18 * np.linspace(0, 1, j - i); a[i:j] = e; last = ff; end = s + l
    f[f == 0] = M(notes[0][2]); a = lp(a, 22); t = np.arange(n) / SR; v = 1 + .0045 * np.sin(2 * np.pi * 5.3 * t) * np.clip(lp(a, 3) * 1.6 - .7, 0, 1); ph = 2 * np.pi * np.cumsum(f * v) / SR; return (sum(w * np.sin(k * ph) for k, w in h) + bp(nz(d + .1)[:n], 1800, 5200) * breath) * np.clip(a, 0, None)
class Track:
    def __init__(s, bars, bpm): s.b = 60 / bpm; s.T = bars * 4 * s.b; s.n = int(round(s.T * SR)); s.L = np.zeros(s.n + 7 * SR); s.R = np.zeros(s.n + 7 * SR); s.S = np.zeros(s.n + 7 * SR)
    def put(s, beat, x, g=1., pan=0., rev=.2, human=.004): i = max(0, int(round((beat * s.b + H.normal(0, human)) * SR))) if human else int(round(beat * s.b * SR)); g *= 1 + H.normal(0, .06) * (human > 0); x = x[:len(s.L) - i]; s.L[i:i + len(x)] += x * g * np.sqrt(.5 * (1 - pan)); s.R[i:i + len(x)] += x * g * np.sqrt(.5 * (1 + pan)); s.S[i:i + len(x)] += x * g * rev
    def out(s, name, dec=1.2, cut=4200, wet=.40, q=7, loop=True, p=.82, drive=1.15):
        n = int(2.6 * SR); o = []
        for k, ch in enumerate((s.L, s.R)): r = np.random.default_rng(70 + k); ir = r.standard_normal(n) * np.exp(-np.arange(n) / SR / dec * 2.6); ir = hp(lp(ir, cut), 180); ir[:int(.014 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum()); o.append(ch + fftconvolve(s.S, ir)[:len(ch)] * wet)
        x = np.stack(o, 1)
        if loop: t = x[s.n:].copy(); x = x[:s.n]; x[:len(t)] += t[:s.n]; x = np.concatenate([x, x[:SR]])
        x = hp(x.T, 32).T; k = np.sort(np.abs(x).ravel())[int(x.size * .9995)]; x = np.tanh(x / k * drive) / np.tanh(drive); f = TMP + name + '.raw'; (np.clip(x * p, -1, 1) * 32767).astype(np.int16).tofile(f); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', f, '-c:a', 'libmp3lame', '-q:a', str(q), OUT + name + '.mp3'], check=True); os.remove(f); print(name, 'loop %.4f s' % (s.n / SR), os.path.getsize(OUT + name + '.mp3') >> 10, 'KB')
D_, A_, Bm, G_, Fs, Em = (38, (62, 66, 69, 74)), (33, (61, 64, 69, 73)), (35, (62, 66, 71, 74)), (31, (62, 67, 71, 74)), (30, (61, 66, 69, 73)), (28, (59, 64, 67, 71)); DF = (30, (62, 66, 69, 74)); AC = (37, (61, 64, 69, 73)); A7 = (33, (61, 64, 67, 73))
# ---- the island: D major, 92 beats a minute, 24 bars
if 'menu' in want:
    k = Track(24, 92); CH = [D_, DF, G_, A_, Bm, Fs, G_, A_, D_, AC, Bm, G_, DF, G_, Em, A_, Bm, G_, D_, A_, Bm, G_, Em, A7]
    for i, (b, c) in enumerate(CH):
        for s, j in enumerate((0, 2, 1, 3, 2, 1, 3, 1)): k.put(i * 4 + s * .5, marimba(c[j]), (.26 if s % 4 == 0 else .17), (-.45, .15, -.15, .45)[j], .28)
        for s, v, up in ((0, 1., 0), (1.5, .55, 1), (2.5, .62, 1), (3, .8, 0)):
            for j, m in enumerate(c[::-1] if up else c): k.put(i * 4 + s + j * .022, pluck(m, 1.5, .34), .105 * v, .30, .22, .002)
        k.put(i * 4, low(b + 12, 1.6 * k.b), .42, 0, .04); k.put(i * 4 + 2, low((b + 19) if b < 35 else b + 7, .9 * k.b), .26, 0, .04); k.put(i * 4 + 3.5, low(b + 12, .45 * k.b), .20, 0, .04)
        for j, m in enumerate(c[:3]): k.put(i * 4, warm(m, 4.25 * k.b), .045, (-.6, 0, .6)[j], .5, 0)
        if i >= 4:
            for s in range(8): k.put(i * 4 + s * .5, shake(.55 if s % 2 == 0 else 1.), .070, .38, .10)
            k.put(i * 4, kick(), .40, 0, .04); k.put(i * 4 + 2.5, kick(.7), .34, 0, .04); [k.put(i * 4 + s, clap(), .085, -.12, .35) for s in (1, 3)]
        if i >= 8 and i % 4 == 3: [k.put(i * 4 + 2 + s * .5, glock(c[(1, 2, 3, 3)[s]] + 12), .055, .5 - s * .2, .6) for s in range(4)]
    tune = [(16, 1.5, 78), (17.5, .5, 76), (18, 1, 74), (19, 1, 71), (20, 1.5, 73), (21.5, .5, 74), (22, 1.8, 69), (24, 1, 71), (25, 1, 74), (26, 1.5, 79), (27.5, .5, 78), (28, 2.8, 76), (32, 1.5, 81), (33.5, .5, 78), (34, 1, 74), (35, .5, 76), (35.5, .5, 78), (36, 1.5, 76), (37.5, .5, 73), (38, 1.8, 69), (40, 1, 74), (41, 1, 78), (42, 1.5, 83), (43.5, .5, 81), (44, 1, 79), (45, .5, 78), (45.5, .5, 76), (46, 1.8, 74), (48, 1.5, 78), (49.5, .5, 81), (50, 1.8, 81), (52, 1, 83), (53, .5, 81), (53.5, .5, 79), (54, 1, 78), (55, 1, 79), (56, 1.5, 76), (57.5, .5, 78), (58, 1, 79), (59, 1, 71), (60, 1, 73), (61, 1, 76), (62, 1.7, 81), (64, 2, 78), (66, 1, 74), (67, 1, 71), (68, 1.5, 74), (69.5, .5, 76), (70, 1.8, 71), (72, 1, 69), (73, 1, 74), (74, 1.5, 78), (75.5, .5, 79), (76, 2.8, 76), (80, 1.5, 78), (81.5, .5, 79), (82, 1, 81), (83, 1, 78), (84, 1.5, 83), (85.5, .5, 81), (86, 1.8, 79), (88, 1, 79), (89, 1, 78), (90, 1, 76), (91, 1, 74), (92, 3.2, 76)]
    k.put(0, whistle(tune, k.b), .205, -.06, .55, 0); [k.put(a, glock(m), .040, .25, .6) for a, l, m in tune if 64 <= a < 88 and l >= 1]
    k.out('m_menu', 1.3, 5200, .42, 6)
# ---- battle: a march of toy soldiers in D minor, 112 beats a minute, 16 bars; the second layer joins when shells fly
if 'battle' in want:
    Dm, C_, Bb, F_, Gm, Aa = (38, (62, 65, 69, 74)), (36, (60, 64, 67, 72)), (34, (58, 62, 65, 70)), (41, (60, 65, 69, 72)), (31, (58, 62, 67, 70)), (33, (57, 61, 64, 69)); PR = [Dm, Dm, C_, C_, Bb, F_, Gm, Aa, Dm, F_, C_, Gm, Bb, C_, Aa, Aa]
    for hi in (0, 1):
        k = Track(16, 112); H = np.random.default_rng(40 + hi)
        for i, (b, c) in enumerate(PR):
            if not hi:
                for s, (o, v) in enumerate(((0, 1.), (7, .55), (12, .7), (7, .5), (0, .9), (7, .55), (12, .72), (7, .6))): k.put(i * 4 + s * .5, pluck(b + o + (12 if b < 34 else 0), .42, .30, .985), .52 * v, -.12, .10, .002)
                for s in range(16): j = (0, 2, 1, 2, 3, 2, 1, 2)[s % 8]; k.put(i * 4 + s * .25, marimba(c[j], .6), .125 if s % 4 == 0 else .066, (-.4, 0, .2, .45)[j], .22, .002)
                for s in range(4): k.put(i * 4 + s + .5, block(1180, 1.), .060, .4, .2, .002); k.put(i * 4 + s, block(880, 1.), .045, .4, .2, .002)
                k.put(i * 4, tom(74), .30, 0, .15, .002); k.put(i * 4 + 2, tom(98), .16, .1, .15, .002)
                for j, m in enumerate(c[:3]): k.put(i * 4, warm(m, 4.2 * k.b), .040, (-.6, 0, .6)[j], .5, 0)
                if i % 4 == 3: [k.put(i * 4 + 3 + s * .25, tom(98 + 14 * s), .20, -.3 + s * .2, .2, .002) for s in range(4)]
            else:
                k.put(i * 4, kick(), .60, 0, .06, .002); k.put(i * 4 + 2, kick(.9), .52, 0, .06, .002)
                for s in range(16):
                    v = (.95, 0, .28, .42, 1., 0, .34, .30, .9, .30, .34, .42, 1., .38, .46, .56)[s] if i % 4 != 3 else (.8, .4, .5, .4, .9, .45, .5, .5, .8, .5, .6, .6, .95, .7, .85, 1.)[s]
                    if v: k.put(i * 4 + s * .25, drum(v), .235, .10, .20, .002)
                for s in (1, 3): k.put(i * 4 + s, clap(), .085, -.2, .3, .002)
                for s in range(8): k.put(i * 4 + s * .5 + .25, shake(1.), .055, -.35, .1, .002)
                for s in (0, .75, 1.5, 2.5, 3.25): [k.put(i * 4 + s, pluck(m + 12, .5, .5, .985), .085, (-.5, -.1, .3, .6)[j], .25, .002) for j, m in enumerate(c)]
        if hi:
            t2 = [(0, .75, 74), (.75, .25, 76), (1, 1, 77), (2, .5, 76), (2.5, .5, 74), (3, .9, 81), (4, 1, 77), (5, .5, 76), (5.5, .5, 74), (6, 1.8, 69), (8, .75, 72), (8.75, .25, 74), (9, 1, 76), (10, .5, 79), (10.5, .5, 77), (11, .9, 76), (12, 1, 72), (13, 1, 76), (14, 1.8, 67), (16, .75, 70), (16.75, .25, 72), (17, 1, 74), (18, .5, 77), (18.5, .5, 74), (19, .9, 70), (20, 1, 69), (21, 1, 72), (22, 1.8, 77), (24, 1, 74), (25, .5, 70), (25.5, .5, 74), (26, 1, 79), (27, .9, 77), (28, 1, 76), (29, 1, 73), (30, 1.8, 69), (32, .75, 74), (32.75, .25, 76), (33, 1, 77), (34, .5, 81), (34.5, .5, 77), (35, .9, 74), (36, 1, 72), (37, .5, 77), (37.5, .5, 81), (38, 1.8, 84), (40, .75, 79), (40.75, .25, 77), (41, 1, 76), (42, .5, 72), (42.5, .5, 76), (43, .9, 79), (44, 1, 77), (45, .5, 74), (45.5, .5, 70), (46, 1.8, 74), (48, 1, 77), (49, .5, 74), (49.5, .5, 77), (50, 1, 82), (51, .9, 81), (52, 1, 79), (53, .5, 76), (53.5, .5, 79), (54, 1.8, 84), (56, 1.5, 81), (57.5, .5, 79), (58, 1, 76), (59, .9, 73), (60, 2.6, 81)]
            k.put(0, whistle(t2, k.b, .04, ((1, 1.), (2, .34), (3, .22), (4, .06))), .17, .05, .40, 0); [k.put(a, glock(m), .050, .3, .5, .002) for a, l, m in t2 if a % 1 == 0]
        k.out('m_low' if not hi else 'm_high', 1.0, 4600, .34, 6)
def fan(name, chords, tune, bpm, bars, drums):
    k = Track(bars, bpm)
    for beat, (b, c), l in chords: k.put(beat, low(b + 12, l * k.b), .45, 0, .05); [(k.put(beat + j * .03, pluck(m, 1.8, .45), .16, -.3 + j * .2, .3), k.put(beat, warm(m, l * k.b * 1.15), .07, .5 - j * .3, .5, 0), k.put(beat, marimba(m), .20, -.4 + j * .25, .3)) for j, m in enumerate(c)]
    k.put(0, whistle(tune, k.b), .20, 0, .5, 0); [k.put(a, glock(m + (0 if m > 78 else 12)), .07, .2, .6) for a, _, m in tune]; [k.put(a, f, g, p, .25) for a, f, g, p in drums]; e = k.n + int(1.6 * SR); k.L, k.R, k.S = (np.concatenate([x[:e], np.zeros(SR)]) for x in (k.L, k.R, k.S)); k.out(name, 1.3, 5200, .45, 6, False)
if 'stings' in want:
    fan('m_win', [(0, D_, 1.4), (1.5, D_, .5), (2, G_, 1.), (3, A_, 1.), (4, D_, 4.)], [(0, .5, 74), (.5, .5, 78), (1, .5, 81), (1.5, .5, 78), (2, 1, 83), (3, .5, 81), (3.5, .5, 85), (4, 3.4, 86)], 116, 3, [(0, kick(), .5, 0), (2, kick(), .45, 0), (4, kick(), .6, 0)] + [(3 + s * .125, drum(.4 + .07 * s), .24, .1) for s in range(8)] + [(4, clap(), .16, -.1), (4, shake(1.4), .2, .3)])
    fan('m_lose', [(0, Bm, 1.9), (2, G_, 1.9), (4, Em, 1.9), (6, A7, 1.), (7, D_, 3.6)], [(0, 1, 78), (1, 1, 74), (2, 1, 74), (3, 1, 71), (4, 1, 71), (5, 1, 67), (6, 1, 69), (7, 2.8, 66)], 80, 3, [(0, kick(.6), .4, 0), (4, kick(.6), .35, 0), (7, kick(.6), .4, 0)])
# ---- air: birds over the island, birds in the valley, water at the quay
if 'air' in want:
    def periodic(T, fn, reps=2): n = int(T * SR); return np.tile(fn(n), reps)
    def pnoise(n, a, b, tilt=0., seed=1): r = np.random.default_rng(seed); f = np.fft.rfftfreq(n, 1 / SR); m = ((f > a) & (f < b)) * np.where(f > 0, (np.maximum(f, 1) / a) ** tilt, 0); x = np.fft.irfft(m * np.exp(1j * r.uniform(0, 6.283, len(f))), n); return x / x.std()
    def wind(n, s, a=120, b=1100): T = n / SR; t = np.arange(n) / SR; return pnoise(n, a, b, -1., 20 + s) * (1 + .45 * np.sin(2 * np.pi * round(.21 * T) / T * t + s) + .3 * np.sin(2 * np.pi * round(.37 * T) / T * t + 2 * s))
    def birds(n, seed, count, soft):
        r = np.random.default_rng(seed); o = np.zeros(n + 3 * SR)
        for i in range(count):
            at = int(r.uniform(0, n)); f = r.uniform(2100, 4300); g = r.uniform(.03, .13) * soft; kind = r.integers(3)
            for q in range(r.integers(2, 7)): d = r.uniform(.05, .13) * (1.7 if kind == 2 else 1); t = t_(d); w = f * (1 + (.16, -.13, .05)[kind] * np.sin(np.pi * t / d * r.uniform(.7, 1.5))) * (1 + .03 * np.sin(2 * np.pi * 34 * t) * (kind == 1)); c = np.sin(2 * np.pi * np.cumsum(w) / SR) * np.sin(np.pi * t / d) ** 1.4 * g; j = at + int(q * r.uniform(.10, .19) * SR); o[j:j + len(c)] += c
        x = fftconvolve(o, np.random.default_rng(9).standard_normal(int(.5 * SR)) * np.exp(-np.arange(int(.5 * SR)) / SR / .12))[:len(o)]; o = o + lp(x, 5000) * .012; o[:3 * SR] += o[n:]; return o[:n]
    def isle(n): T = n / SR; t = np.arange(n) / SR; creak = sum(np.pad(sweep(310 + 30 * q, 240 + 20 * q, .5, .2) * env(.5, .12, .16) * .035, (int((6.4 + q * 7.1) * SR), 0))[:n] if True else 0 for q in range(0)) if False else 0; return birds(n, 71, 34, 1.) + wind(n, 3, 150, 1500) * .055 + creak
    def quay(n):
        t = np.arange(n) / SR; T = n / SR; swell = np.clip(np.sin(2 * np.pi * round(T / 4.5) / T * t - .6), 0, 1) ** 1.6 + .55 * np.clip(np.sin(2 * np.pi * round(T / 6.) / T * t + 1.4), 0, 1) ** 2; o = pnoise(n, 380, 5200, -.75, 61) * (.035 + .16 * swell) + pnoise(n, 60, 380, -.6, 62) * (.07 + .10 * swell) + wind(n, 5, 110, 700) * .035; r = np.random.default_rng(15); g = np.zeros(n + 3 * SR)
        for at in (3.1, 8.3, 8.9, 14.6):  # gulls, far off
            for q in range(r.integers(2, 5)): d = r.uniform(.22, .34); u = t_(d); f = r.uniform(1050, 1250) * (1 + .35 * np.sin(np.pi * (u / d) ** .6)); c = sum(w * np.sin(2 * np.pi * h * np.cumsum(f) / SR) for h, w in ((1, 1.), (2, .5), (3, .25))) * np.sin(np.pi * u / d) ** .8 * r.uniform(.018, .034); j = int((at + q * .36) * SR); g[j:j + len(c)] += c
        g[:3 * SR] += g[n:]; return o + lp(g[:n], 3600)
    def save1(n, x, p, q=6): x = x / np.abs(x).max() * p; f = TMP + n + '.raw'; (np.clip(x, -1, 1) * 32767).astype(np.int16).tofile(f); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', f, '-c:a', 'libmp3lame', '-q:a', str(q), OUT + n + '.mp3'], check=True); os.remove(f); print(n, '%.1f s' % (len(x) / SR), os.path.getsize(OUT + n + '.mp3') >> 10, 'KB')
    x = periodic(24., isle); save1('a_hall', x[:int(26.5 * SR)], .5); x = periodic(18., quay); save1('a_harbor', x[:int(20.5 * SR)], .5)
