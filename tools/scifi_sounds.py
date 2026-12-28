"""sounds of the crates, weapons and gadgets, of the new ways to play, and the air of the moon and the stadium -> public/assets/snd"""
import numpy as np, os, subprocess, sys
from scipy.signal import butter, sosfilt, fftconvolve
SR = 44100; HERE = os.path.dirname(os.path.abspath(__file__)); OUT = HERE + '/../public/assets/snd/'; R = np.random.default_rng(11); PI2 = 2 * np.pi; only = sys.argv[1:]
t_ = lambda d: np.arange(int(d * SR)) / SR
nz = lambda d: R.standard_normal(int(d * SR))
lp = lambda x, f, o=2: sosfilt(butter(o, min(f, SR * .49) / (SR / 2), 'low', output='sos'), x)
hp = lambda x, f, o=2: sosfilt(butter(o, f / (SR / 2), 'high', output='sos'), x)
bp = lambda x, a, b, o=2: sosfilt(butter(o, [a / (SR / 2), min(b, SR * .49) / (SR / 2)], 'band', output='sos'), x)
def env(d, a, dec, p=1.): t = t_(d); return np.minimum(1, t / max(a, 1e-4)) * np.exp(-(t / dec) ** p)
def swell(d, up, p=2.): t = t_(d); return np.where(t < up, (t / up) ** p, np.exp(-(t - up) / max(.02, (d - up) * .28)))
def mix(d, *L):
    n = int(d * SR); o = np.zeros(n)
    for at, x, g in L: i = int(at * SR); m = min(len(x), n - i); o[i:i + m] += x[:m] * g
    return o
sat = lambda x, k: np.tanh(x * k) / np.tanh(k)
def tone(f): return np.sin(PI2 * np.cumsum(f) / SR)
def sweep(f0, f1, d, tau): return tone(f1 + (f0 - f1) * np.exp(-t_(d) / tau))
def fm(f, r, k): p = PI2 * np.cumsum(f) / SR; return np.sin(p + k * np.sin(p * r))
def saw(f, n=9): p = PI2 * np.cumsum(f) / SR; return sum(np.sin(p * i) / i for i in range(1, n + 1))
def modes(base, ratios, dec, d, jit=.01):
    t = t_(d); o = np.zeros_like(t)
    for i, r in enumerate(ratios): o += np.sin(PI2 * base * r * (1 + R.uniform(-jit, jit)) * t + R.uniform(0, 6)) * np.exp(-t / (dec / (1 + .55 * i))) / (1 + .45 * i)
    return o
def bell(f, d, dec): return modes(f, [1, 2.0, 3.01, 4.7], dec, d, .001)
def room(x, d, dec, cut, wet, pre=.0, seed=1):
    r = np.random.default_rng(seed); n = int(d * SR); ir = r.standard_normal(n) * np.exp(-np.arange(n) / SR / dec); ir = lp(ir, cut); ir[:int(pre * SR)] = 0; ir /= np.sqrt((ir ** 2).sum()); w = fftconvolve(x, ir); return np.pad(x, (0, len(w) - len(x))) + w * wet
def fade(x, a=.002, b=.06): i, j = int(a * SR), int(b * SR); x = x.copy(); x[:i] *= np.linspace(0, 1, i); x[-j:] *= np.linspace(1, 0, j) ** 1.5; return x
def cut(x, th=.004): k = np.nonzero(np.abs(x) > th * np.abs(x).max())[0][-1]; return x[:k + 1]
def save(n, x, p=.9, q=5, a=.0008, b=.06, whole=False):
    if only and n not in only: return
    x = x if whole else fade(cut(x), a, b); w = (np.clip(x / np.abs(x).max() * p, -1, 1) * 32767).astype(np.int16); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-q:a', str(q), OUT + n + '.mp3'], input=w.tobytes(), check=True); print(f"{n:10s} {len(x) / SR:.2f}s {os.path.getsize(OUT + n + '.mp3') >> 10} KB", end='  ', flush=True)
def crack(d, rate, dec, f=2500): # electric crackle: bursts at random moments
    n = int(d * SR); o = np.zeros(n); t = 0.
    while t < d - .02: i = int(t * SR); L = min(n - i, int(R.uniform(.002, .012) * SR)); o[i:i + L] += R.standard_normal(L) * np.exp(-np.arange(L) / (L * .3)) * np.exp(-t / dec) * R.uniform(.4, 1); t += R.exponential(1 / rate)
    return hp(o, f)
boom = lambda d, f0, f1, tau, dec, k=3: sat(sweep(f0, f1, d, tau) * env(d, .002, dec), k)
# ---- crates
save('s_pick', room(mix(.9, (0, bell(659, .5, .16), .5), (.055, bell(988, .5, .18), .5), (.11, bell(1319, .7, .24), .55), (0, hp(nz(.5), 5000) * env(.5, .05, .12), .10)), .7, .16, 6000, .25, .01, 3), .8)
# ---- weapons
d = .66; t = t_(d); f = 170 * (1500 / 170) ** (t / d) ** 1.25; save('s_charge', (fm(f, 2, .8) * .6 + fm(f * 1.5, 1, .5) * .3) * (.55 + .45 * np.sin(PI2 * (14 + 30 * t) * t)) * np.minimum(1, t / .08) * (.35 + .65 * t / d) + hp(nz(d), 4000) * (t / d) ** 3 * .25, .75, b=.03)
x = mix(2.4, (0, hp(nz(.05), 1800) * env(.05, .0003, .010), 2.2), (0, fm(140 + 2900 * np.exp(-t_(.8) / .055), 1.41, 2.2) * env(.8, .0006, .12), 1.1), (0, boom(1.4, 210, 34, .05, .26, 4), 1.4), (.02, crack(.7, 90, .22, 1800), .9), (.03, bp(nz(2.), 500, 3200) * env(2., .03, .42), .22)); save('s_rail', room(sat(x, 2.), 1.8, .45, 2600, .32, .02, 5), .95, b=.4)
x = mix(.7, (0, fm(180 + 900 * np.exp(-t_(.5) / .07), .5, 1.6) * env(.5, .003, .13), 1.), (0, boom(.5, 180, 60, .04, .10, 3), .9), (0, bp(nz(.3), 900, 5000) * env(.3, .002, .05), .35)); save('s_ball', room(x, .7, .16, 3000, .25, .01, 6), .85)
save('s_bounce', mix(.3, (0, sweep(320, 760, .26, .06) * env(.26, .003, .07), 1.), (0, fm(np.full(int(.2 * SR), 420.), 2.4, 1.) * env(.2, .001, .03), .4)), .6)
x = mix(1., (0, bp(nz(.6), 250, 3600) * env(.6, .001, .09), 1.2), (0, fm(90 + 700 * np.exp(-t_(.6) / .05), 1.5, 2.) * env(.6, .001, .12), .9), (0, boom(.6, 170, 48, .04, .14, 3), 1.2), (.02, crack(.4, 60, .12), .35)); save('s_pop', room(sat(x, 1.7), 1., .22, 2600, .28, .015, 7), .9, b=.2)
t = t_(.55); save('s_salvo', room(mix(.8, (0, bp(nz(.55), 500, 4200) * np.minimum(1, t / .02) * np.exp(-t / .16), 1.), (0, boom(.3, 240, 80, .03, .07, 3), 1.1), (0, bp(nz(.55), 1800, 7000) * np.minimum(1, t / .12) * np.exp(-t / .2), .4)), .6, .14, 3000, .22, .01, 8), .85)
t = t_(.7); save('s_rocket', bp(nz(.7), 600, 5200) * np.minimum(1, t / .05) * np.exp(-t / .22) * (.8 + .2 * np.sin(PI2 * 27 * t)), .7)
x = mix(1.1, (0, hp(nz(.04), 1200) * env(.04, .0004, .010), 1.5), (0, lp(nz(.7), 1800) * env(.7, .001, .09), 1.7), (0, boom(.7, 170, 46, .05, .15, 3), 1.4), (.05, bp(nz(.8), 900, 5000) * env(.8, .05, .16) * (R.random(int(.8 * SR)) > .55), .16)); save('s_rkthit', room(sat(x, 1.9), 1.2, .28, 1900, .3, .02, 9), .92, b=.25)
d = 1.2; t = t_(d); hum = lp(saw(np.full(len(t), 100.), 14), 1500) * np.minimum(1, t / .12) * np.exp(-np.maximum(0, t - .35) / .3); save('s_tesla', room(mix(1.3, (0, hum * (.7 + .3 * np.sin(PI2 * 50 * t)), .55), (0, crack(1.1, 70, .5, 2200), 1.4), (0, sweep(140, 900, .3, .12) * env(.3, .02, .12), .3)), .7, .16, 4000, .2, .01, 10), .85, b=.2)
save('s_zap', room(sat(mix(.5, (0, hp(nz(.02), 1500) * env(.02, .0002, .006), 2.), (0, crack(.32, 160, .09, 1500), 1.8), (0, fm(300 + 1900 * np.exp(-t_(.3) / .03), 1.7, 3.) * env(.3, .0005, .05), .5)), 2.), .5, .10, 5000, .22, .006, 12), .8)
save('s_throw', room(mix(.6, (0, boom(.4, 300, 90, .035, .08, 2.5), 1.3), (0, lp(nz(.3), 1500) * env(.3, .001, .04), .9), (.04, sweep(300, 1100, .4, .2) * env(.4, .05, .10), .22)), .5, .12, 2200, .25, .01, 13), .85)
# ---- the black hole: air rushes in, faster and faster, then it falls together
d = 3.0; t = t_(d); k = t / d; w = bp(nz(d), 130, 900) * (.55 + .45 * np.sin(PI2 * np.cumsum(2.2 + 9 * k ** 2) / SR)) * (.35 + .65 * k); g = tone(46 + 26 * k ** 2) * .9 + fm(92 + 60 * k ** 2, .5, 1.5) * .5; hi = bp(nz(d), 1400, 6000) * k ** 3 * .5
save('s_hole', sat((w * 1.4 + g + hi) * np.minimum(1, t / .22) * np.minimum(1, (d - t) / .12), 1.3), .9, b=.1)
t = t_(.24); x = mix(2.8, (0, bp(nz(.24), 300, 5000) * (t / .24) ** 2.5, 1.1), (.24, hp(nz(.05), 1100) * env(.05, .0004, .012), 1.6), (.24, boom(2.2, 130, 26, .10, .55, 4), 2.), (.24, lp(nz(1.8), 900) * env(1.8, .002, .24, .85), 1.7), (.28, fm(60 + 520 * np.exp(-t_(1.2) / .09), 1.5, 2.6) * env(1.2, .002, .24), .7)); save('s_crush', room(sat(x, 2.2), 2.2, .55, 1300, .36, .03, 14), .96, b=.5)
# ---- gadgets
f = 48 + 3000 * np.exp(-t_(1.6) / .16); x = mix(1.9, (0, fm(f, 1.01, 1.2) * env(1.6, .002, .34), 1.), (0, boom(1.2, 160, 32, .08, .34, 3), 1.2), (.03, crack(1.2, 45, .35, 1600), .8), (0, bp(nz(1.4), 700, 5200) * env(1.4, .01, .20), .4)); save('s_emp', room(sat(x, 1.6), 1.6, .4, 2600, .34, .02, 15), .92, b=.3)
d = 1.5; t = t_(d); save('s_jet', room(sat(mix(d, (0, lp(nz(d), 2600) * np.minimum(1, t / .015) * (.65 * np.exp(-t / .5) + .5 * np.exp(-t / .1)), 1.7), (0, lp(nz(d), 240) * np.minimum(1, t / .03) * np.exp(-t / .5), 2.), (0, boom(.5, 150, 50, .05, .14, 3), 1.)), 1.5), .8, .2, 2200, .2, .01, 16), .9, b=.4)
x = mix(1.5, (0, boom(1., 120, 34, .06, .24, 4), 1.7), (0, modes(130, [1, 1.47, 2.1, 2.9, 4.2], .16, .9), .8), (0, lp(nz(.8), 1500) * env(.8, .001, .09), 1.5), (.05, bp(nz(.9), 700, 3800) * env(.9, .05, .2) * (R.random(int(.9 * SR)) > .5), .25)); save('s_stomp', room(sat(x, 2.), 1.2, .3, 1500, .3, .02, 17), .95, b=.3)
d = 1.3; t = t_(d); ch = sum(np.sin(PI2 * f * t + .8 * np.sin(PI2 * 5 * t)) * g for f, g in ((220, .7), (330, .55), (440, .5), (660, .32), (988, .2))) * swell(d, .22, 1.4); save('s_dome', room(mix(1.4, (0, ch, .8), (0, bp(nz(d), 1200, 7000) * swell(d, .16) * .5, .45), (.16, boom(.5, 200, 80, .05, .12, 2), .6)), 1., .3, 5000, .3, .01, 18), .85, b=.25)
save('s_dhit', room(mix(.6, (0, fm(500 + 260 * np.exp(-t_(.5) / .06), 1.5, 1.6) * env(.5, .001, .11), 1.), (0, hp(nz(.03), 2600) * env(.03, .0004, .008), .7)), .5, .14, 5000, .25, .008, 19), .7)
L = [(0, hp(nz(.12), 2200) * env(.12, .0005, .02), 1.6), (0, boom(.4, 260, 90, .03, .07, 2), .6)] + [(float(at), modes(float(f), [1, 1.71, 2.6], .06, .3), float(g)) for at, f, g in zip(np.sort(R.exponential(.16, 34)), R.uniform(1700, 6200, 34), R.uniform(.10, .5, 34)) if at < .8]; save('s_shatter', room(mix(1.3, *L), .7, .18, 7000, .22, .01, 20), .85, b=.2)
d = .9; t = t_(d); f = 1500 * (260 / 1500) ** (t / d); save('s_cloak', room(mix(1., (0, (np.sin(PI2 * np.cumsum(f) / SR) + .6 * np.sin(PI2 * np.cumsum(f * 1.5) / SR)) * np.minimum(1, t / .1) * np.exp(-t / .32) * (.7 + .3 * np.sin(PI2 * 17 * t)), .7), (0, bp(nz(d), 2500, 9000) * swell(d, .3), .4)), .8, .24, 6000, .35, .01, 21), .7, b=.2)
d = 1.15; t = t_(d); f = 55 + 150 * (1 - np.exp(-t / .35)); save('s_over', sat(mix(1.2, (0, lp(saw(f, 16), 1600) * np.minimum(1, t / .05) * np.exp(-np.maximum(0, t - .5) / .25), .9), (0, np.sin(PI2 * np.cumsum(600 + 2600 * (t / d) ** .8) / SR) * swell(d, .7, 1.5), .16), (0, lp(nz(d), 900) * swell(d, .4), .6)), 1.5), .85, b=.25)
save('s_nano', room(mix(1.1, *[(i * .065 + R.uniform(0, .02), bell(f, .35, .07), .4) for i, f in enumerate((1047, 1319, 1568, 1976, 1760, 2349, 2637, 3136))]), .7, .2, 8000, .35, .01, 22), .65, b=.2)
d = 1.; t = t_(d); f = 150 + 190 * (1 - np.exp(-t / .18)) + 12 * np.sin(PI2 * 9 * t); save('s_drone', mix(1.2, (0, lp(saw(f, 10), 2600) * np.minimum(1, t / .06) * np.exp(-np.maximum(0, t - .45) / .2) * (.65 + .35 * np.sin(PI2 * 62 * t)), .8), (.05, bell(1175, .4, .08), .25), (.14, bell(1568, .5, .10), .28)), .7, b=.25)
save('s_dz', mix(.16, (0, fm(700 + 2300 * np.exp(-t_(.14) / .03), .5, 1.) * env(.14, .001, .035), 1.), (0, hp(nz(.02), 3000) * env(.02, .0003, .005), .5)), .6, b=.03)
save('s_kick', room(sat(mix(.9, (0, boom(.7, 190, 52, .05, .16, 3), 1.7), (0, modes(310, [1, 1.52, 2.4, 3.6], .13, .6), .5), (0, lp(nz(.2), 2400) * env(.2, .0006, .02), 1.2)), 1.7), .9, .22, 2400, .28, .015, 23), .92, b=.2)
# ---- signals
note = lambda f, d, dec: (fm(np.full(int(d * SR), float(f)), 1, .9) + .4 * fm(np.full(int(d * SR), f * 2.), 1, .5)) * env(d, .004, dec)
save('u_pick', mix(.45, (0, note(784, .3, .08), .6), (.07, note(1175, .38, .12), .7)), .6, 6)
d = .8; t = t_(d); save('u_stun', mix(.9, (0, fm(760 * (90 / 760) ** (t / .6).clip(0, 1), 1.02, 1.4) * np.exp(-t / .4), .8), (0, crack(.6, 60, .3, 1800), .7)), .7, 6, b=.15)
horn = lambda f, d: lp(saw(np.full(int(d * SR), float(f)) * (1 + .004 * np.sin(PI2 * 5.2 * t_(d))), 14) + saw(np.full(int(d * SR), f * 1.006), 14), 1500) * np.minimum(1, t_(d) / .035) * np.minimum(1, (d - t_(d)) / .16)
save('u_boss', room(mix(2., (0, horn(65.4, .42), .7), (.46, horn(65.4, .3), .6), (.80, horn(61.7, 1.1), .8), (0, boom(1., 90, 36, .08, .3, 3), .9), (.80, boom(1.1, 90, 34, .08, .35, 3), 1.)), 1.4, .4, 1800, .35, .02, 25), .85, 6, b=.4)
save('u_wave', room(mix(1.2, (0, horn(196, .16), .5), (.17, horn(261.6, .16), .5), (.34, horn(392, .6), .6)), 1., .3, 3000, .3, .02, 26), .75, 6, b=.3)
def crowd(d, up, seed): # many voices at once
    r = np.random.default_rng(seed); n = int(d * SR); o = np.zeros(n); t = t_(d)
    for i in range(46): f = r.uniform(150, 520) * (1 + .10 * np.sin(PI2 * r.uniform(.4, 2) * t + r.uniform(0, 6))) * (1 + up * np.minimum(1, t / .4) * r.uniform(.1, .5)); o += np.sin(PI2 * np.cumsum(f) / SR + 1.6 * np.sin(PI2 * np.cumsum(f * 2) / SR)) * (.6 + .4 * np.sin(PI2 * r.uniform(2, 6) * t + r.uniform(0, 6))) * r.uniform(.4, 1)
    return bp(o, 260, 3200) / 14 + bp(r.standard_normal(n), 500, 2800) * .9
t = t_(3.0); save('u_goal', room(mix(3.2, (.05, crowd(3.0, 1., 4) * np.minimum(1, t / .25) * np.exp(-np.maximum(0, t - 1.1) / .75), 1.), (0, horn(293.7, .9), .28), (0, horn(440, .9), .24), (0, horn(587.3, .9), .2)), 1.2, .4, 3000, .35, .03, 27), .85, 5, b=.7)
save('u_step', mix(.5, (0, note(659, .2, .06), .6), (.06, note(880, .22, .07), .65), (.12, note(1319, .36, .11), .7)), .6, 6)
# ---- air: nine seconds that repeat without a seam (two seconds before, a little after)
T = 9; N = T * SR; f_ = np.fft.rfftfreq(N, 1 / SR)
def ring(shape, seed): r = np.random.default_rng(seed); s = r.standard_normal(N // 2 + 1) + 1j * r.standard_normal(N // 2 + 1); x = np.fft.irfft(s * shape(f_), N); return x / x.std()
band = lambda a, b: lambda f: np.exp(-(np.log((f + 1) / np.sqrt(a * b)) / np.log(b / a) * 2.2) ** 2) / np.sqrt(f + 20)
u = np.arange(N) / SR; q = lambda f: round(f * T) / T; lfo = lambda k, p: .5 + .5 * np.sin(PI2 * k / T * u + p); loop = lambda x: np.concatenate([x[-2 * SR:], x, x[:int(1.5 * SR)]])
pad = sum(np.sin(PI2 * q(f) * u + p) * lfo(k, p) * g for f, k, p, g in ((55, 1, 0, 1.), (82.5, 2, 1, .7), (110, 1, 2.4, .5), (165, 3, .7, .28), (220.3, 2, 3.6, .2), (329.6, 1, 5, .10), (440.4, 3, 2, .05)))
blip = np.zeros(N)
for at, f in ((1.3, 1480), (1.42, 1480), (5.6, 1110), (5.72, 1660), (7.9, 1320)): i = int(at * SR); b = np.sin(PI2 * f * t_(.09)) * env(.09, .004, .03); blip[i:i + len(b)] += b
save('a_space', loop(pad * .34 + ring(band(90, 420), 3) * .16 * (.7 + .3 * lfo(1, 1)) + ring(band(1800, 5200), 5) * .035 * lfo(2, 0) + blip * .10), .6, 6, whole=True)
v = np.zeros(N); r = np.random.default_rng(8)
for i in range(60): f = q(r.uniform(140, 480)); k = r.integers(3, 30); v += np.sin(PI2 * f * u + 1.8 * np.sin(PI2 * f * 2 * u) + r.uniform(1, 6) * np.sin(PI2 * r.integers(4, 18) / T * u)) * lfo(k, r.uniform(0, 6)) ** 3 * r.uniform(.3, 1)
v = np.fft.irfft(np.fft.rfft(v) * np.exp(-(np.log((f_ + 1) / 700) / 1.1) ** 2), N); save('a_crowd', loop(v / v.std() * .5 + ring(band(350, 2400), 9) * .75 * (.75 + .25 * lfo(1, 0)) + ring(band(90, 400), 12) * .35), .6, 6, whole=True)
print()
