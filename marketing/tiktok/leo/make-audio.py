#!/usr/bin/env python3
"""Soundtrack for the Leo TikTok ad (24 s). Everything is synthesized here:
no samples, no third-party music. Run: python3 make-audio.py"""
import numpy as np, wave, os

SR = 44100
DUR = 24.0
N = int(SR * DUR)
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(7)

def put(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N: return
    sig = sig[: N - i]
    L[i:i + len(sig)] += sig * gain * (1 - max(0, pan))
    R[i:i + len(sig)] += sig * gain * (1 + min(0, pan))

def tt(d): return np.arange(int(d * SR)) / SR

def hz(n): return 440.0 * 2 ** ((n - 69) / 12)

def lowpass(x, a):
    y = np.empty_like(x); acc = 0.0
    for i, v in enumerate(x):
        acc += a * (v - acc); y[i] = acc
    return y

def smooth(x, k):  # fast moving-average low-pass
    return np.convolve(x, np.ones(k) / k, mode='same')

def piano(n, d=2.4, v=1.0):
    """Soft felt piano: a few decaying partials and a gentle hammer."""
    t = tt(d); f = hz(n); s = np.zeros_like(t)
    for k, a in ((1, 1.0), (2, 0.42), (3, 0.17), (4, 0.07), (5, 0.03)):
        s += a * np.sin(2 * np.pi * f * k * (1 + 0.0004 * k * k) * t) * np.exp(-t * (1.5 + 0.9 * k))
    s *= np.minimum(1, t / 0.012)
    return s * v * 0.5

def pad(notes, d, v=1.0):
    t = tt(d); s = np.zeros_like(t)
    for n in notes:
        f = hz(n)
        for det in (-0.25, 0.25):
            s += np.sin(2 * np.pi * (f + det) * t + rng.uniform(0, 6.28))
            s += 0.25 * np.sin(2 * np.pi * (2 * f + det) * t)
    env = np.minimum(1, t / 1.1) * np.minimum(1, (d - t) / 1.4)
    return s * env * v * 0.035

def bass(n, d, v=1.0):
    t = tt(d); f = hz(n)
    s = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)
    return s * np.minimum(1, t / 0.04) * np.exp(-t * 1.1) * v * 0.3

def bell(n, d=1.8, v=1.0):
    t = tt(d); f = hz(n)
    s = np.sin(2 * np.pi * f * t) * np.exp(-t * 3) + 0.35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6) \
        + 0.2 * np.sin(2 * np.pi * f * 4.07 * t) * np.exp(-t * 9)
    return s * np.minimum(1, t / 0.004) * v * 0.3

def puff(d, v=1.0, k=60):
    """One wingbeat: soft filtered air."""
    t = tt(d); x = smooth(rng.standard_normal(len(t)), k)
    return x * np.sin(np.pi * t / d) ** 2 * v * 3.0

def hoot(f0, d, v=1.0):
    t = tt(d); f = f0 * (1 + 0.05 * np.sin(np.pi * t / d))
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) + 0.18 * np.sin(2 * ph)
    return s * np.sin(np.pi * t / d) ** 1.4 * v * 0.3

def click(v=1.0):
    t = tt(0.03)
    return (np.sin(2 * np.pi * 2100 * t) + rng.standard_normal(len(t)) * 0.4) * np.exp(-t * 220) * v * 0.12

def pop(f=660, v=1.0):
    t = tt(0.16); fr = f * (1 + 0.5 * np.exp(-t * 40))
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 26) * v * 0.3

def thud(v=1.0):
    t = tt(0.25); fr = 90 * (1 + 1.2 * np.exp(-t * 50))
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 20) * v * 0.5

# ---- 1. night (0 - 3.7 s): low air, a far cricket, one lonely note ----
t = tt(4.4)
air = smooth(rng.standard_normal(len(t)), 400) * 5
put(air * np.minimum(1, t / 0.6) * np.minimum(1, (4.4 - t) / 1.6), 0, 0.16)
for k in range(9):
    c = tt(0.05); chirp = np.sin(2 * np.pi * 4300 * c) * np.sin(np.pi * c / 0.05) ** 2
    for j in range(3): put(chirp, 0.35 + k * 0.42 + j * 0.07, 0.012 * (1 - k / 12), 0.5)
put(pad([38, 50, 57], 4.6, 0.8), 0)          # open, unresolved D
put(piano(69, 2.6, 0.5), 0.9); put(piano(65, 2.6, 0.4), 2.3)   # a small worried figure (minor colour)

# ---- 2. Leo arrives (3.6 s) ----
for k, tm in enumerate((3.55, 3.72, 3.89, 4.05, 4.2)):
    put(puff(0.15, 0.55 - k * 0.05), tm, 1, -0.5 + k * 0.25)
put(thud(0.55), 4.38)
put(hoot(392, 0.22, 0.8), 4.75); put(hoot(494, 0.34, 0.9), 5.0)   # friendly two-note "hoo-hoo", rising

# ---- music: D major, 84 bpm, warm and slow; starts when Leo lands ----
BEAT = 60 / 84.0
T0 = 4.45
PROG = [  # (bass, pad, broken chord)
    (38, [50, 57, 62, 66], [62, 66, 69, 74]),   # D
    (35, [47, 54, 59, 62], [59, 62, 66, 71]),   # Bm
    (31, [43, 50, 55, 59], [59, 62, 67, 71]),   # G
    (33, [45, 52, 57, 61], [57, 61, 64, 69]),   # A
]
bar = 0; tm = T0
while tm < 20.3:
    b, p, arp = PROG[bar % 4]
    lift = 1.0 if tm < 12 else 1.15
    put(pad(p, BEAT * 4 + 1.2, 1.0 * lift), tm)
    put(bass(b, BEAT * 3.5, 0.9), tm)
    if tm > 11.8: put(bass(b + 12, BEAT * 1.5, 0.35), tm + BEAT * 2)
    order = [0, 1, 2, 3, 2, 1, 2, 3] if tm > 11.8 else [0, 2, 1, 3]
    step = BEAT / 2 if tm > 11.8 else BEAT
    for i, k in enumerate(order):
        put(piano(arp[k], 2.2, (0.62 if i == 0 else 0.42) * lift), tm + i * step, 1, 0.15 if i % 2 else -0.15)
    tm += BEAT * 4; bar += 1

# melody: simple, singable, ends on home
MEL = [(5.9, 78, .7), (6.6, 81, .6), (7.3, 78, .55),
       (12.1, 74, .6), (12.8, 78, .6), (13.5, 81, .7), (14.9, 83, .6), (15.6, 81, .6), (16.3, 78, .65),
       (17.4, 79, .6), (18.1, 78, .6), (18.8, 76, .6), (19.5, 74, .7)]
for tm, n, v in MEL: put(piano(n, 2.6, v * 0.9), tm)

# ---- 3. listening (7.1 - 12.1 s) ----
put(pop(620, 0.6), 8.0, 1, 0.3)
for k in range(15): put(click(0.7 + rng.uniform(0, .4)), 8.2 + k * 0.1 + rng.uniform(-0.015, 0.015), 1, 0.3)
put(pop(520, 0.7), 10.1, 1, -0.3)
put(hoot(440, 0.3, 0.55), 10.25); put(hoot(392, 0.4, 0.5), 10.6)   # soft, low coo: "I'm here"

# ---- 4. three promises (12 - 17 s) ----
for tm, n in ((13.0, 86), (14.0, 88), (15.0, 90)):
    put(bell(n, 1.6, 0.55), tm, 1, 0.25); put(puff(0.12, 0.18), tm - 0.08)

# ---- 5. day or night (17.1 - 20.5 s): a slow, calm heartbeat under the chord ----
for k in range(3):
    put(thud(0.3), 17.5 + k * 1.0); put(thud(0.2), 17.72 + k * 1.0)

# ---- 6. call to action (20.4 s): hop, then home chord ----
put(puff(0.14, 0.5), 20.35, 1, -0.2); put(puff(0.14, 0.45), 20.5, 1, 0.2); put(thud(0.35), 20.7)
put(pad([38, 50, 57, 62, 66], 3.9, 1.5), 20.3)
put(bass(38, 3.0, 1.0), 20.75)
for i, n in enumerate((62, 66, 69, 74, 78, 81)):
    put(piano(n, 3.0, 0.6), 20.75 + i * 0.13); put(bell(n + 12, 2.2, 0.22), 20.75 + i * 0.13, 1, 0.2)
put(bell(86, 2.4, 0.5), 21.75)
put(hoot(392, 0.2, 0.7), 22.5); put(hoot(494, 0.32, 0.8), 22.74)

# ---- room: a short, warm reverb ----
def reverb(x):
    out = x.copy()
    for d, g in ((0.031, .30), (0.047, .26), (0.071, .22), (0.103, .17), (0.149, .13), (0.211, .09), (0.293, .06)):
        k = int(d * SR); out[k:] += smooth(x, 9)[:-k] * g
    return out
L = reverb(L); R = reverb(np.roll(R, 37))

fade = np.ones(N); k = int(1.3 * SR); fade[-k:] = np.linspace(1, 0, k) ** 1.5
k2 = int(0.15 * SR); fade[:k2] *= np.linspace(0, 1, k2)
L *= fade; R *= fade
peak = max(np.abs(L).max(), np.abs(R).max())
L = np.tanh(L / peak * 1.25) * 0.89; R = np.tanh(R / peak * 1.25) * 0.89

out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'soundtrack.wav')
with wave.open(out, 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.stack([L, R], 1) * 32767).astype('<i2').tobytes())
print('wrote', out, round(DUR, 1), 's')
