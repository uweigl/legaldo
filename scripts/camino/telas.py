"""What clothes, hair and skin are made of, close up: heights out of scanned stuffs (Poly Haven, CC0) and the creases a
worn shirt and a hanging skirt have. Six heights, one above the other: weave, skin, creases, curls, straw, folds. python telas.py <scans> <out>"""
import sys, os
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
T, out = sys.argv[1], sys.argv[2]; N = 512; q = np.random.default_rng(7)
def norm(a, lo=1, hi=99): l, h = np.percentile(a, [lo, hi]); return np.clip((a - l) / (h - l), 0, 1)
def scan(n, cut, k='h'):
    a = np.asarray(Image.open(f'{T}/{n}_{k}.jpg').convert('L').crop((0, 0, cut, cut)).resize((N, N), Image.LANCZOS), float); a = a - gaussian_filter(a, 40, mode='wrap'); w = np.clip(np.minimum(np.arange(N), N - 1 - np.arange(N)) / 40, 0, 1); w = np.minimum.outer(w, w); return norm(a * w + np.roll(a, (N // 2, N // 2), (0, 1)) * (1 - w))
def noise(fx, fy):
    """soft, and its edges meet"""
    a = q.normal(size=(N, N)); a = gaussian_filter(a, (N / fy / 3, N / fx / 3), mode='wrap'); return a / a.std()
Y, X = np.mgrid[0:N, 0:N].astype(float)
def bend(a, k, f): return map_coordinates(a, [(Y + noise(f, f) * k) % N, (X + noise(f, f) * k) % N], order=1, mode='wrap')
def crease(fx, fy, k, sharp): a = bend(noise(fx, fy), k, 3); return np.exp(-np.abs(a) * sharp)                   # thin raised lines, wandering
worn = .80 * norm(bend(noise(3, 6), 40, 4)) + .34 * crease(2, 6, 34, 1.6) + .22 * crease(5, 4, 26, 2.2) + .10 * crease(9, 9, 16, 3); worn = gaussian_filter(worn, 3, mode='wrap')
x = X / N * 2 * np.pi; hang = sum(a * np.sin(k * x + p + .5 * noise(2, 1)) for k, a, p in ((7, 1, 0), (11, .7, 2), (17, .35, 4))); hang = np.sign(hang) * np.abs(hang) ** .8 + .25 * crease(12, 2, 14, 2.5); hang = gaussian_filter(hang, 2, mode='wrap')
im = np.concatenate([scan('rough_linen', 512), scan('brown_leather', 700), norm(worn), scan('curly_teddy_natural', 900), scan('hessian_230', 420), norm(hang)]); Image.fromarray((im * 255).astype('u1')).save(f'{out}/telas.webp', quality=70, method=6); print(os.path.getsize(f'{out}/telas.webp') // 1024, 'KB')
