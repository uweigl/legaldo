"""Original soundtrack for the 21-second ad: synthesized here, no samples or third-party music.
Run: python3 make-audio.py  ->  soundtrack.wav"""
import numpy as np, wave
SR = 44100; DUR = 21.5; N = int(SR * DUR)
L = np.zeros(N); R = np.zeros(N)
rng = np.random.default_rng(7)

def put(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR); sig = sig[: max(0, N - i)]
    L[i:i + len(sig)] += sig * gain * (1 - max(0, pan)); R[i:i + len(sig)] += sig * gain * (1 + min(0, pan))

def env(n, a=0.005, d=0.3):
    t = np.arange(n) / SR
    return np.minimum(t / a, 1) * np.exp(-t / d)

def tone(f, dur, d=0.25, harm=(1, 0.35, 0.12), a=0.004):
    n = int(dur * SR); t = np.arange(n) / SR
    return sum(h * np.sin(2 * np.pi * f * (k + 1) * t) for k, h in enumerate(harm)) * env(n, a, d)

def kick():
    n = int(0.28 * SR); t = np.arange(n) / SR
    f = 45 + 95 * np.exp(-t / 0.035)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.11)

def noise(dur, d, hp=1):
    n = int(dur * SR); x = rng.standard_normal(n)
    for _ in range(hp): x = np.diff(x, prepend=0)
    return x / (np.abs(x).max() + 1e-9) * env(n, 0.001, d)

def whoosh(dur=0.9):
    n = int(dur * SR); x = rng.standard_normal(n); t = np.arange(n) / n
    y = np.zeros(n); a = 0.0
    for i in range(n):                      # one-pole low-pass opening up over time
        c = 0.01 + 0.5 * t[i] ** 2; a += c * (x[i] - a); y[i] = a
    return y / np.abs(y).max() * np.sin(np.pi * t) ** 2

midi = lambda m: 440 * 2 ** ((m - 69) / 12)

# 0–3.3 s: a clock and an uneasy low note
for k in range(13):
    put(tone(2100 if k % 2 == 0 else 1500, 0.06, 0.012, (1, 0.5)), 0.1 + k * 0.25, 0.32, 0.3 if k % 2 else -0.3)
n = int(3.3 * SR); t = np.arange(n) / SR
drone = (np.sin(2 * np.pi * midi(45) * t) + 0.6 * np.sin(2 * np.pi * midi(46) * t)) * np.minimum(t / 1.5, 1) * np.minimum((3.3 - t) / 0.3, 1)
put(drone, 0, 0.16)

# 3.3 s: the turn
put(whoosh(), 3.0, 0.5)
for j, m in enumerate((72, 76, 79, 84)): put(tone(midi(m), 0.6, 0.25), 3.45 + j * 0.07, 0.22, (j - 1.5) / 3)

# 3.5 s on: a bright, light groove (C  G  Am  F, two beats each, 120 bpm)
BEAT = 0.5; START = 3.5
chords = [(48, (60, 64, 67)), (43, (59, 62, 67)), (45, (60, 64, 69)), (41, (60, 65, 69))]
beats = int((DUR - START) / BEAT)
for bt in range(beats):
    t0 = START + bt * BEAT; root, notes = chords[(bt // 2) % 4]
    full = t0 >= 6.4                       # drums come in with the brand
    if full or bt % 2 == 0: put(kick(), t0, 0.85 if full else 0.55)
    if full and bt % 2 == 1: put(noise(0.18, 0.05, 1), t0, 0.28)
    for s in range(4):                     # shaker in sixteenths, accented like a güira
        if full or s % 2 == 0: put(noise(0.05, 0.012, 2), t0 + s * BEAT / 4, (0.13 if s % 2 == 0 else 0.07) * (1 if full else 0.6), 0.4)
    # bass: root on the beat, a push before the next one
    put(tone(midi(root - 12), 0.3, 0.16, (1, 0.5, 0.25, 0.1)), t0, 0.42)
    put(tone(midi(root - 12 + (7 if bt % 2 else 0)), 0.2, 0.1, (1, 0.5, 0.25, 0.1)), t0 + BEAT * 0.75, 0.3)
    # marimba-like plucks walking the chord
    for s, idx in enumerate((0, 1, 2, 1)):
        put(tone(midi(notes[idx] + 12), 0.4, 0.16, (1, 0.25, 0.08)), t0 + s * BEAT / 4, 0.17, 0.5 if s % 2 else -0.5)

# scene accents
for tt in (11.0, 12.1, 13.2): put(tone(midi(88), 0.25, 0.06, (1, 0.3)), tt, 0.2); put(whoosh(0.25), tt - 0.12, 0.18)
for j, tt in enumerate((15.8, 16.1, 16.4)): put(tone(midi(79 + 2 * j), 0.3, 0.09, (1, 0.3)), tt, 0.2)
for j, m in enumerate((72, 76, 79, 84, 88)): put(tone(midi(m), 1.4, 0.6, (1, 0.4, 0.15)), 19.7 + j * 0.06, 0.2, (j - 2) / 3)

# ending: let it ring and fade
mix = np.stack([L, R], 1)
fade = np.ones(N); k = int(1.0 * SR); fade[-k:] = np.linspace(1, 0, k) ** 1.5
mix *= fade[:, None]
mix = np.tanh(mix * 1.1) ; mix = mix / np.abs(mix).max() * 0.89
with wave.open('soundtrack.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
print('ok', N / SR)
