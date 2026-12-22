"""The music on the way in (2.4.2): the opening of Bach's Cello Suite No. 1 in G, BWV 1007, Prelude (about 1720), which anyone may play.
The notes are Bach's; the arrangement and the sound are ours. No recording or sample is used: the cello is worked out here, a bowed string
heard through a wooden body in a hall. Needs numpy, scipy and ffmpeg:   python scripts/build_music.py      writes ui/music/*.m4a"""
import subprocess, sys
from pathlib import Path
import numpy as np
from scipy.signal import fftconvolve, butter, sosfilt

SR, OUT = 44100, Path(__file__).resolve().parent.parent / "ui" / "music"
R = np.random.default_rng(1007)
NAMES = {"C": 0, "C#": 1, "D": 2, "E": 4, "F#": 6, "G": 7, "A": 9, "B": 11}
midi = lambda s: NAMES[s[:-1]] + 12 * (int(s[-1]) + 1)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
OPEN = {midi(n) for n in ("C2", "G2", "D3", "A3")}

BARS = [b.split() for b in (
    "G2 D3 B3 A3 B3 D3 B3 D3 G2 D3 B3 A3 B3 D3 B3 D3", "G2 E3 C4 B3 C4 E3 C4 E3 G2 E3 C4 B3 C4 E3 C4 E3",
    "G2 F#3 C4 B3 C4 F#3 C4 F#3 G2 F#3 C4 B3 C4 F#3 C4 F#3", "G2 G3 B3 A3 B3 G3 B3 G3 G2 G3 B3 A3 B3 G3 B3 F#3",
    "G2 E3 B3 A3 B3 G3 F#3 G3 E3 G3 F#3 G3 B2 D3 C#3 B2", "C#3 G3 A3 G3 A3 G3 A3 G3 C#3 G3 A3 G3 A3 G3 A3 G3",
    "F#3 A3 D4 C#4 D4 A3 G3 A3 F#3 A3 G3 A3 D3 F#3 E3 D3", "E2 B2 G3 F#3 G3 B2 G3 B2 E2 B2 G3 F#3 G3 B2 G3 B2",
    "E2 C#3 D3 E3 D3 C#3 B2 A2 G3 F#3 E3 D4 C#4 B3 A3 G3", "F#3 E3 D3 D4 A3 D4 F#3 A3 D3 E3 F#3 A3 G3 F#3 E3 D3")]


def slow(n, rate, depth):
    """a wandering curve: no hand holds anything perfectly still"""
    k = max(4, int(n / SR * rate) + 4); return np.interp(np.linspace(0, k - 1, n), np.arange(k), R.normal(0, depth, k))


def body(modes, seed, scale=1.0, secs=.32):
    """what the wood does: its few big low modes, then a crowd of small ones, rising to the 'bridge hill' and falling away"""
    r = np.random.default_rng(seed); t = np.arange(int(secs * SR)) / SR; h = np.zeros_like(t)
    lst = list(modes); f = 260 * scale
    while f < 9000:
        g = .5 * np.exp(-((np.log2(f / (1500 * scale))) / 1.35) ** 2) + .2 * np.exp(-((np.log2(f / (420 * scale))) / .8) ** 2); g *= 1 / (1 + (f / (5200 * scale ** .4)) ** 2)
        lst.append((f, 24 + r.random() * 26, g * (.35 + 1.1 * r.random()))); f *= 1 + .045 * (.5 + r.random())
    for f, q, g in lst: h += g * f ** .5 * np.exp(-np.pi * f / q * t) * np.sin(2 * np.pi * f * t + r.random() * 6.28)
    h[0] += 2.2
    H = np.fft.rfft(h, 2 * len(h)); fr = np.fft.rfftfreq(2 * len(h), 1 / SR); h = np.fft.irfft(H * 10 ** (np.interp(fr, [0, 1200, 2000, 3000, 4000, 6000, 9000, 14000], [0, 0, 3, 6, 11, 15, 12, 0]) / 20))[:len(h)]      # air, set against a recorded cello's balance
    return h / np.sqrt((h ** 2).sum())


CELLO = [body([(98, 12, .30), (176, 22, 1.0), (203, 24, 1.0), (222, 24, .9)], s) for s in (3, 4)]
VIOLIN = [body([(272, 16, .9), (405, 24, 1.0), (530, 28, 1.1)], s, 1.7) for s in (5, 6)]


def bow(m, dur, loud=.7, attack=.03, release=.12, vib=1.0, ring=0.0, bright=1.0, scoop=0):
    """one bowed note: the string's saw-toothed slip and stick, with the hand's vibrato, a wandering bow and rosin noise on every slip"""
    n = int((dur + release + ring * 2.2) * SR); t = np.arange(n) / SR; f0 = hz(m)
    depth = 13 * vib * np.clip((t - .10) / .22, 0, 1); cents = depth * np.sin(2 * np.pi * np.cumsum(5.5 + slow(n, 3, .25)) / SR + R.random() * 6) + slow(n, 9, 1.8) + R.normal(0, 1.6) - scoop * np.exp(-t / .035)
    ph = np.cumsum(f0 * 2 ** (cents / 1200)) / SR + R.random()
    e = np.clip(t / attack, 0, 1) ** 1.4 * (1 + .10 * slow(n, 5, 1)); tail = t > dur; e = np.where(tail, e * np.exp(-(t - dur) / (.045 + ring * .55)), e)
    fc = (3000 + 4200 * loud) * bright; fcs = np.where(tail, fc * np.exp(-(t - dur) / .35) + 260, fc * (.55 + .45 * np.clip(t / .09, 0, 1)))
    x = np.zeros(n); top = min(int(9000 / f0), 110)
    for h in range(1, top + 1):
        f = h * f0; a = np.exp(-(f / fcs)) / h
        if h > 3: a = a * (1 + .22 * slow(n, 14, 1))
        x += a * np.sin(2 * np.pi * h * ph)
    saw = 2 * (ph % 1) - 1; ns = R.normal(0, 1, n); ns = sosfilt(butter(2, [700, 6500], "band", fs=SR, output="sos"), ns)
    x += ns * (.006 + .030 * np.exp(-t / .022) + .016 * np.clip(saw - .55, 0, 1) * 2) * np.where(tail, 0, 1) * (.5 + loud)
    return x * e * loud


class Mix:
    def __init__(s, secs): s.n = int((secs + 4) * SR); s.b = {}
    def put(s, bus, x, at, k=1.0, pan=0.0):
        L = s.b.setdefault(bus, np.zeros((2, s.n))); i = int(at * SR); x = x[:max(0, s.n - i)]; L[0, i:i + len(x)] += x * k * np.cos((pan + 1) * np.pi / 4) * 1.414; L[1, i:i + len(x)] += x * k * np.sin((pan + 1) * np.pi / 4) * 1.414


def hall(secs=3.0):
    t = np.arange(int(secs * SR)) / SR; out = []
    for s in (21, 22):
        r = np.random.default_rng(s); h = np.zeros_like(t)
        for lo, hi, rt in ((90, 400, 2.5), (400, 1600, 2.2), (1600, 4500, 1.5), (4500, 9000, .8)): h += sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), r.normal(0, 1, len(t))) * 10 ** (-3 * t / rt)
        h *= np.clip((t - .018) / .03, 0, 1)
        for d, g in ((.011, 7), (.017, -6), (.023, 5), (.031, 4), (.041, -3.4)): h[int((d + r.random() * .003) * SR)] += g
        out.append(h / np.sqrt((h ** 2).sum()))
    return out


HALL = hall()


def master(mx, secs, wet=.5, fade=None, peak=.8):
    dry = np.zeros((2, mx.n))
    for bus, x in mx.b.items():
        ir = {"cello": CELLO, "strings": CELLO, "violins": VIOLIN}.get(bus)
        dry += x if ir is None else np.stack([fftconvolve(x[c], ir[c])[:mx.n] for c in (0, 1)])
    y = np.stack([dry[c] + wet * fftconvolve(dry[c] * .75 + dry[1 - c] * .25, HALL[c])[:mx.n] for c in (0, 1)]); y = sosfilt(butter(2, 38, "high", fs=SR, output="sos"), y)[:, :int(secs * SR)]
    if fade: t = np.arange(y.shape[1]) / SR; y = y * np.clip((secs - t) / fade, 0, 1) ** 1.5
    y = y / np.abs(y).max(); return np.tanh(y * 1.25) / np.tanh(1.25) * peak


def pluck(m, k=1.0, secs=2.8, soft=1.0):
    """a harp string"""
    t = np.arange(int(secs * SR)) / SR; f = hz(m); x = np.zeros_like(t)
    for h in range(1, min(26, int(8000 / f)) + 1): x += np.sin(np.pi * h * .28) / h ** (1.15 * soft) * np.exp(-t * (1.1 + f / 420 + h * h * f / 5200)) * np.sin(2 * np.pi * f * h * np.sqrt(1 + 4e-5 * h * h) * t)
    return x * np.clip(t / .0025, 0, 1) * k


def celesta(m, k=1.0):
    t = np.arange(int(2.6 * SR)) / SR; f = hz(m); return k * np.clip(t / .002, 0, 1) * (np.sin(2 * np.pi * f * t) * np.exp(-t * 2.1) + .28 * np.sin(2 * np.pi * f * 4.02 * t) * np.exp(-t * 9) + .10 * np.sin(2 * np.pi * f * 9.6 * t) * np.exp(-t * 26))


def timp(m, k=1.0):
    t = np.arange(int(2.4 * SR)) / SR; f = hz(m); return k * np.clip(t / .004, 0, 1) * sum(a * np.exp(-t * d) * np.sin(2 * np.pi * f * r * t) for r, a, d in ((1, 1, 2.2), (1.5, .55, 3), (1.98, .32, 4), (2.44, .2, 6)))


def solo(mx, notes, t0, beat, loud=.62, arc=.14, last=None):
    """Bach's sixteenths the way a player leans on them: time taken on each bass note, given back after; the bow swells to the top of each group"""
    t = t0; n = len(notes)
    for i, nm in enumerate(notes):
        m = midi(nm); k = i % 8; ln = beat / 4 * (1.30 if k == 0 else 1.02 if k in (1, 2) else .945) * (1 + R.normal(0, .012)); d = ln * (1.12 if k == 0 else 1.04)
        lv = loud * (1.16 if k == 0 else .90 + arc * np.sin(np.pi * k / 7)) * (1 + R.normal(0, .03)); op = m in OPEN
        mx.put("cello", bow(m, d, lv, attack=.034 if k == 0 else .017, release=.07, vib=0 if op else .9, ring=1.0 if op or m < 50 else .22, scoop=0 if k == 0 or op else R.random() * 14), t, pan=-.06); t += ln
    return t


def section(mx, chord, t, dur, k, swell=.5, bright=.8, players=4):
    for m in chord:
        for p in range(players): x = bow(m + R.normal(0, .035), dur, .6, attack=max(.12, dur * swell), release=.55, vib=.9 + R.random() * .5, bright=bright); mx.put("violins" if m >= 62 else "strings", x, t + R.random() * .03, k / players, pan=(p / (players - 1) - .5) * 1.5 * (1 if m >= 62 else -1))


def save(name, y, rate="128k"):
    OUT.mkdir(parents=True, exist_ok=True); f = OUT / f"{name}.m4a"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "aac", "-b:a", rate, "-movflags", "+faststart", str(f)], input=y.T.astype("<f4").tobytes(), check=True); print(name, round(y.shape[1] / SR, 2), "s", f.stat().st_size // 1024, "KB")


def gate():
    """at the gate: bars 1 to 10, ending on the chord that leads back to bar 1, so it can go round. A harp and a few high strings, far off."""
    beat = 60 / 63; mx = Mix(48); t, marks = .05, []
    for b in BARS: marks.append(t); t = solo(mx, b, t, beat)
    marks.append(t); length = t - .05
    pads = [(62, 71), (64, 72), (66, 72), (67, 71), (64, 71), (64, 69), (66, 74), (67, 71), (64, 69), (66, 69)]
    for i, p in enumerate(pads): section(mx, p, marks[i], marks[i + 1] - marks[i], .05, .45, .55, 3)
    for i, ch in enumerate([(79, 83, 86), (79, 84, 88), (78, 81, 84), (79, 83, 86), (76, 79, 83), (76, 81, 85), (78, 81, 86), (76, 79, 83), (76, 81, 85), (78, 81, 86)]):
        w = marks[i + 1] - marks[i]
        for j, m in enumerate(ch): mx.put("harp", pluck(m, .30), marks[i] + w * (.5 + j * .0625), pan=.45); 
        if i % 2 == 0: mx.put("bells", celesta(ch[-1] + 12, .05), marks[i] + w * .75, pan=-.5)
    y = master(mx, length + 3.2, .55); n = y.shape[1]; e = np.ones(n); e[-int(.4 * SR):] = np.linspace(1, 0, int(.4 * SR)); save("gate", y * e, "112k"); return length


def ride(name, chords, starts, top, secs, gl):
    """the gate opens: the same four chords, one to each half bar, with the hall filling up behind the cello, and home on G"""
    mx = Mix(secs); C = {"G": BARS[0][:8], "C": BARS[1][:8], "D": BARS[2][:8], "g": BARS[3][:8]}
    pad = {"G": (43, 50, 59, 62, 67, 71, 74), "C": (43, 52, 60, 64, 67, 72, 76), "D": (43, 54, 60, 66, 69, 72, 78), "g": (43, 55, 59, 67, 71, 74, 79)}; hp = {"G": (55, 62, 67, 71, 74, 79, 83, 86), "C": (55, 60, 64, 67, 72, 76, 79, 84), "D": (54, 60, 66, 69, 72, 78, 81, 84), "g": (55, 62, 67, 71, 74, 79, 83, 91)}
    for i, c in enumerate(chords):
        d = starts[i + 1] - starts[i]; solo(mx, C[c], starts[i], d / 2 * .99, .50 + .10 * i, .2); section(mx, pad[c], starts[i], d, .045 + .055 * i, .5, .6 + .16 * i); mx.put("timp", timp(43 - 12, .16 + .07 * i), starts[i], pan=.1)
        for j, m in enumerate(hp[c]): mx.put("harp", pluck(m, .34 + .05 * i), starts[i] + d * j / 8, pan=-.4 + j * .11)
    for j, m in enumerate([43, 47, 50, 52, 55, 59, 62, 64, 67, 71, 74, 76, 79, 83, 86, 88, 91]): mx.put("harp", pluck(m, .30 + j * .012), gl + j * .034, pan=-.6 + j * .075)     # the gates part
    d = secs - top; section(mx, (43, 50, 55, 59, 62, 67, 71, 74, 79, 83), top, d * .7, .34, .10, 1.0, 5); mx.put("timp", timp(31, .55), top, pan=.1)
    for m, k in ((43, .75), (59, .62), (67, .78)): mx.put("cello", bow(m, d * .7, k, attack=.05, release=.5, vib=0 if m == 43 else 1.15, ring=1), top + (0 if m == 43 else .07 if m == 59 else .12), pan=-.05)
    for j, m in enumerate((67, 71, 74, 79, 83, 86, 91, 95, 98)): mx.put("harp", pluck(m, .42), top + .06 + j * .05, pan=-.5 + j * .12); mx.put("bells", celesta(m + 12, .09), top + .35 + j * .11, pan=.6 - j * .14)
    save(name, master(mx, secs, .6, .9, .88), "160k")


if __name__ == "__main__":
    L = gate(); print("goes round every", round(L, 4))
    ride("ride", "GCDg", [.10, 1.36, 2.60, 3.80, 5.0], 5.0, 7.6, 1.42)
    ride("ride-short", "DG"[:1], [.05, 1.75], 1.75, 4.6, 1.05)
