#!/usr/bin/env python3
"""Soundtrack for the Leo TikTok ad (24 s). Everything is synthesized here:
no samples, no third-party music. Run: python3 make-audio.py

Eight bars at 80 beats a minute (one bar = 3 s, one beat = 0.75 s), in D major. The picture is cut on the
same grid: every scene starts on a bar line and every entrance lands on a beat.

  bar 1  0-3 s    Bm       worry: one piano alone, night air
  bar 2  3-6 s    G  A     Leo arrives: wings, landing, his two-note call (F#-A), the pad comes in
  bar 3  6-9 s    D        he listens: bass and a slow broken chord
  bar 4  9-12 s   F#m      he answers
  bar 5 12-15 s   G        the lawyer: a low string line, a soft pulse like a calm heart
  bar 6 15-18 s   D/F# A   fullest point
  bar 7 18-21 s   G  A7    night again, now a lullaby: music box and pad only
  bar 8 21-24 s   D        home: the call to action lands on the resolving chord; Leo's call answers

Leo's call (F#4 to A4, a rising third) is also the seed of the tune: the melody keeps returning to F#-A-D.
"""
import numpy as np, wave, os

SR = 44100
BEAT = 0.75
BAR = 3.0
DUR = 24.0
N = int(SR * DUR)
TAIL = int(SR * 3)
L = np.zeros(N + TAIL); R = np.zeros(N + TAIL)      # dry mix
WL = np.zeros(N + TAIL); WR = np.zeros(N + TAIL)    # what is sent to the room
rng = np.random.default_rng(11)

def put(sig, t, gain=1.0, pan=0.0, wet=0.3):
    i = max(0, int(t * SR))
    sig = sig[: len(L) - i]
    l = sig * gain * np.sqrt((1 - pan) / 2) * 1.414; r = sig * gain * np.sqrt((1 + pan) / 2) * 1.414
    L[i:i + len(sig)] += l; R[i:i + len(sig)] += r
    WL[i:i + len(sig)] += l * wet; WR[i:i + len(sig)] += r * wet

def tt(d): return np.arange(int(d * SR)) / SR
def hz(n): return 440.0 * 2 ** ((n - 69) / 12)
def smooth(x, k): return np.convolve(x, np.ones(k) / k, mode='same')

def piano(n, d=3.0, v=1.0):
    """Felt piano: two slightly detuned strings, partials that die faster the higher they are, a soft hammer."""
    t = tt(d); f = hz(n); s = np.zeros_like(t)
    bright = np.clip(1.25 - (n - 48) / 60, 0.5, 1.2)
    for det in (-0.35, 0.35):
        for k, a in ((1, 1.0), (2, 0.5 * bright), (3, 0.22 * bright), (4, 0.1 * bright), (5, 0.05 * bright), (6, 0.02)):
            fk = (f + det) * k * np.sqrt(1 + 0.00035 * k * k)
            s += a * np.sin(2 * np.pi * fk * t + rng.uniform(0, 0.3)) * np.exp(-t * (0.9 + 0.75 * k + n / 90))
    hammer = smooth(rng.standard_normal(len(t)), 30) * np.exp(-t * 90) * 0.6
    s = (s * 0.5 + hammer) * np.minimum(1, t / 0.008) * np.minimum(1, (d - t) / 0.25)
    return s * v * 0.26

def strings(notes, d, v=1.0, attack=1.0, release=1.2):
    """Warm string pad: a few detuned saw-like voices with the top rolled off and a slow swell."""
    t = tt(d); s = np.zeros_like(t)
    for n in notes:
        f = hz(n)
        for det in (-0.6, 0.0, 0.55):
            ph = rng.uniform(0, 6.28); vib = 1 + 0.0025 * np.sin(2 * np.pi * 4.6 * t + ph)
            for k in range(1, 7):
                s += np.sin(2 * np.pi * (f + det) * k * vib * t + ph * k) / (k ** 1.7)
    env = np.minimum(1, t / attack) ** 1.5 * np.minimum(1, (d - t) / release)
    return s * env * v * 0.018

def bass(n, d, v=1.0):
    t = tt(d); f = hz(n)
    s = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) * np.exp(-t * 2) + 0.1 * np.sin(6 * np.pi * f * t) * np.exp(-t * 4)
    return s * np.minimum(1, t / 0.03) * np.exp(-t * 0.8) * np.minimum(1, (d - t) / 0.15) * v * 0.24

def box(n, d=2.2, v=1.0):
    """Music box / celesta: a clear bell with one high partial."""
    t = tt(d); f = hz(n)
    s = np.sin(2 * np.pi * f * t) * np.exp(-t * 2.6) + 0.3 * np.sin(2 * np.pi * f * 3.0 * t) * np.exp(-t * 7) + 0.12 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 14)
    return s * np.minimum(1, t / 0.003) * v * 0.2

def heart(v=1.0):
    t = tt(0.3); fr = 58 * (1 + 0.9 * np.exp(-t * 45))
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 16) * v * 0.5

def brush(v=1.0):
    t = tt(0.09); x = rng.standard_normal(len(t)); x = x - smooth(x, 12)
    return x * np.sin(np.pi * t / 0.09) ** 2 * v * 0.05

def puff(d, v=1.0, k=70):
    t = tt(d); x = smooth(rng.standard_normal(len(t)), k)
    return x * np.sin(np.pi * t / d) ** 2 * v * 3.0

def hoot(n, d, v=1.0):
    t = tt(d); f = hz(n) * (1 + 0.03 * np.sin(np.pi * t / d))
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) + 0.2 * np.sin(2 * ph) + 0.05 * np.sin(3 * ph)
    breath = smooth(rng.standard_normal(len(t)), 40) * 0.5
    return (s + breath) * np.sin(np.pi * t / d) ** 1.3 * v * 0.26

def click(v=1.0):
    t = tt(0.03)
    return (np.sin(2 * np.pi * 1900 * t) + rng.standard_normal(len(t)) * 0.4) * np.exp(-t * 230) * v * 0.09

def pop(f=660, v=1.0):
    t = tt(0.16); fr = f * (1 + 0.5 * np.exp(-t * 40))
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 26) * v * 0.22

def thud(v=1.0):
    t = tt(0.25); fr = 85 * (1 + 1.2 * np.exp(-t * 50))
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 20) * v * 0.45

b = lambda bar, beat=0.0: (bar - 1) * BAR + beat * BEAT     # bar 1.. , beat 0..3

# ------------------------------------------------------------------ harmony
#        bass  pad                broken chord (piano)
BARS = {
    1: [(None, [59, 62, 66], [59, 66, 71, 74])],                                  # Bm, bare
    2: [(43, [55, 59, 62, 67], [55, 62, 67, 71]), (45, [57, 61, 64, 69], [57, 64, 69, 73])],   # G | A
    3: [(38, [57, 62, 66, 69], [62, 66, 69, 74])],                                # D
    4: [(42, [57, 61, 66, 69], [61, 66, 69, 73])],                                # F#m
    5: [(43, [55, 59, 62, 67], [59, 62, 67, 71])],                                # G
    6: [(42, [57, 62, 66, 69], [62, 66, 69, 74]), (45, [57, 61, 64, 69], [61, 64, 69, 73])],   # D/F# | A
    7: [(43, [59, 62, 67, 71], [67, 71, 74, 79]), (45, [55, 61, 64, 67], [64, 67, 73, 76])],   # G | A7
    8: [(38, [50, 57, 62, 66, 69], [62, 66, 69, 74])],                            # D
}
# how full each bar is: (pad, bass, broken chord, pulse)
FULL = {1: (0.35, 0, 0.0, 0), 2: (0.8, 0.5, 0.0, 0), 3: (0.9, 0.9, 0.7, 0), 4: (0.95, 0.9, 0.75, 0),
        5: (1.1, 1.0, 0.85, 1), 6: (1.25, 1.0, 0.95, 1), 7: (0.8, 0.0, 0.0, 0), 8: (1.2, 1.0, 0.0, 0)}

for bar, chords in BARS.items():
    pad_v, bass_v, arp_v, pulse = FULL[bar]
    span = BAR / len(chords)
    for i, (bs, pd, arp) in enumerate(chords):
        t0 = b(bar) + i * span
        last = bar == 8
        put(strings(pd, span + (2.6 if last else 0.9), pad_v, attack=0.7 if bar > 1 else 1.4, release=2.4 if last else 0.9), t0 - 0.05, 1, 0, 0.5)
        if bs and bass_v: put(bass(bs, span + 0.3, bass_v), t0, 1, 0, 0.1)
        if arp_v:
            steps = int(round(span / (BEAT / 2)))
            order = [0, 2, 1, 3, 2, 3, 1, 2]
            for k in range(steps):
                put(piano(arp[order[k % 8]] - 12, 2.4, arp_v * (0.5 if k % 2 else 0.62)), t0 + k * BEAT / 2, 1, -0.25 if k % 2 else 0.2, 0.35)
    if pulse:
        for beat in (0, 2):                       # a calm heart: lub-dub on one and three
            put(heart(0.5), b(bar, beat), 1, 0, 0.05); put(heart(0.3), b(bar, beat) + 0.21, 1, 0, 0.05)
        for k in range(8): put(brush(0.5 if k % 2 else 0.9), b(bar) + k * BEAT / 2, 1, 0.3, 0.3)

# a low string line under the lawyer's two bars, rising to the dominant
for t0, n, d in ((b(5), 55, 3.0), (b(6), 54, 1.5), (b(6, 2), 57, 1.6)):
    put(strings([n, n + 12], d + 0.4, 1.5, attack=0.5, release=0.6), t0, 1, -0.2, 0.4)

# ------------------------------------------------------------------ melody
MEL = [
    # bar 1: the worry, falling, alone
    (b(1, 0.33), 78, .62, 'p'), (b(1, 1), 74, .5, 'p'), (b(1, 2), 73, .5, 'p'), (b(1, 3), 71, .42, 'p'),
    # bar 2: Leo's call becomes a tune (F#-A-D), after he lands on beat two
    (b(2, 1), 66, .55, 'p'), (b(2, 1.5), 69, .55, 'p'), (b(2, 2), 74, .7, 'p'), (b(2, 3), 76, .6, 'p'),
    # bars 3-4: he listens, he answers
    (b(3, 0), 78, .7, 'p'), (b(3, 1), 76, .55, 'p'), (b(3, 2), 74, .6, 'p'), (b(3, 3), 69, .55, 'p'),
    (b(4, 0), 73, .6, 'p'), (b(4, 1), 69, .5, 'p'), (b(4, 2), 73, .6, 'p'), (b(4, 3), 76, .65, 'p'),
    # bars 5-6: the promise, climbing to the high A
    (b(5, 0), 74, .7, 'p'), (b(5, 1), 71, .55, 'p'), (b(5, 2), 74, .65, 'p'), (b(5, 3), 79, .7, 'p'),
    (b(6, 0), 78, .75, 'p'), (b(6, 1), 81, .8, 'p'), (b(6, 2), 76, .7, 'p'), (b(6, 3), 73, .6, 'p'),
    # bar 7: the same shape as a lullaby, on the music box
    (b(7, 0), 83, .7, 'x'), (b(7, 1), 79, .6, 'x'), (b(7, 2), 81, .65, 'x'), (b(7, 3), 76, .55, 'x'), (b(7, 3.5), 73, .45, 'x'),
    # bar 8: home
    (b(8, 0), 74, .85, 'p'), (b(8, 0), 86, .6, 'x'),
]
for t0, n, v, kind in MEL:
    if kind == 'p': put(piano(n, 3.2, v), t0, 1, 0.05, 0.45)
    else: put(box(n, 2.4, v), t0, 1, 0.15, 0.55)
# bar 8: the rolled home chord, then Leo's call sung back by the music box and by Leo himself
for i, n in enumerate((50, 57, 62, 66, 69, 74)): put(piano(n, 3.6, 0.55), b(8) + i * 0.06, 1, -0.3 + i * 0.12, 0.45)
put(box(78, 2.4, .5), b(8, 2)); put(box(81, 2.4, .5), b(8, 2.5)); put(box(86, 2.6, .6), b(8, 3))

# ------------------------------------------------------------------ what is seen is heard
# bar 1: night
t = tt(3.6); air = smooth(rng.standard_normal(len(t)), 500) * 6
put(air * np.minimum(1, t / 0.5) * np.minimum(1, (3.6 - t) / 1.2), 0, 0.12, 0, 0.2)
for k in range(6):
    c = tt(0.05); chirp = np.sin(2 * np.pi * 4300 * c) * np.sin(np.pi * c / 0.05) ** 2
    for j in range(3): put(chirp, 0.2 + k * 0.47 + j * 0.07, 0.008, 0.6, 0.6)
for beat in (1, 2, 3): put(pop(420, 0.35), b(1, beat), 1, (-0.4, 0.4, 0)[beat - 1])          # each worry appears
# bar 2: he flies in over the bar line and lands on beat one-and-a-bit; calls on beats 2 and 2.5
for k, tm in enumerate((2.62, 2.8, 2.98, 3.16, 3.34, 3.5)): put(puff(0.15, 0.5 - k * 0.04), tm, 1, -0.7 + k * 0.28, 0.4)
put(thud(0.5), 3.72, 1, 0, 0.2)
put(hoot(66, 0.24, 0.8), b(2, 2) - 0.02, 1, 0, 0.5); put(hoot(69, 0.36, 0.9), b(2, 2.5) - 0.02, 1, 0, 0.5)
# bars 3-4: the conversation
put(pop(620, 0.6), b(3), 1, 0.35)
for k in range(13): put(click(0.7 + rng.uniform(0, .4)), 6.2 + k * 0.1 + rng.uniform(-0.015, 0.015), 1, 0.35, 0.15)
put(pop(500, 0.7), b(3, 3), 1, -0.35)
put(hoot(64, 0.3, 0.5), b(3, 3) + 0.1, 1, -0.1, 0.5); put(hoot(62, 0.42, 0.45), b(3, 3) + 0.42, 1, -0.1, 0.5)   # low and falling: "lo siento"
put(pop(560, 0.7), b(4, 1), 1, -0.35)
put(box(81, 1.6, .55), b(4, 2), 1, 0.3); put(box(86, 1.8, .55), b(4, 2) + 0.1, 1, 0.3)                           # the calculator appears
# bars 5-6: three cards, each on a strong beat, each a step up Leo's call (F#, A, D)
for t0, n in ((b(5, 2), 78), (b(6, 0), 81), (b(6, 2), 86)):
    put(puff(0.12, 0.16), t0 - 0.09, 1, -0.5); put(box(n, 2.0, .6), t0, 1, 0.25); put(box(n + 12, 1.6, .2), t0, 1, 0.25)
# bar 7: a long, soft breath out
t = tt(1.3); put(smooth(rng.standard_normal(len(t)), 120) * np.sin(np.pi * t / 1.3) ** 2 * 1.2, b(7, 0.3), 0.5, 0, 0.5)
# bar 8: a little hop, and his call once more
put(puff(0.13, 0.4), b(8) - 0.05, 1, -0.2); put(puff(0.13, 0.35), b(8) + 0.1, 1, 0.2); put(thud(0.3), b(8) + 0.3, 1, 0, 0.2)
put(hoot(66, 0.22, 0.7), b(8, 2) + 0.75, 1, 0, 0.5); put(hoot(69, 0.36, 0.8), b(8, 2) + 1.0, 1, 0, 0.5)

# ------------------------------------------------------------------ the room
# A small warm hall: the wet signal is convolved with decaying noise that loses its top as it fades.
def impulse(seed, seconds=2.2):
    g = np.random.default_rng(seed); n = int(SR * seconds); t = np.arange(n) / SR
    x = g.standard_normal(n) * np.exp(-t * 3.0)
    dark = smooth(x, 14); mix = np.clip(t / 0.5, 0, 1)
    x = x * (1 - mix) + dark * mix * 2.2
    x[: int(0.012 * SR)] = 0                       # a short gap before the room answers
    return x / np.sqrt(np.sum(x ** 2))
def conv(x, h):
    n = len(x) + len(h) - 1; m = 1 << (n - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(h, m), m)[: len(x)]
L = L + conv(WL, impulse(1)) * 0.9; R = R + conv(WR, impulse(2)) * 0.9

L = L[:N]; R = R[:N]
# remove rumble, then shape the whole piece: quiet start, fullest at bars 5-6, soft lullaby, warm end, fade
def highpass(x, k=900): return x - smooth(x, k)
L = highpass(L); R = highpass(R)
t = np.arange(N) / SR
shape = np.interp(t, [0, 3, 6, 12, 15, 18, 18.6, 21, 21.3, 22.6, 24], [0.85, 0.95, 0.9, 0.95, 1.08, 1.05, 0.78, 0.82, 1.05, 1.0, 0.0])
shape[: int(0.08 * SR)] *= np.linspace(0, 1, int(0.08 * SR))
L *= shape; R *= shape
peak = max(np.abs(L).max(), np.abs(R).max())
L = np.tanh(L / peak * 1.5) / np.tanh(1.5) * 0.9; R = np.tanh(R / peak * 1.5) / np.tanh(1.5) * 0.9

out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'soundtrack.wav')
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.stack([L, R], 1) * 32767).astype('<i2').tobytes())
print('wrote', out, round(DUR, 1), 's')
