"""The hall's cement tiles (mosaico), drawn by us: a star of eight in each four tiles, ochre, green, oxide and cream.
python mosaico.py <folder>: writes mosaico.webp (colour) and mosaico-h.webp (height)."""
import sys, numpy as np; from PIL import Image, ImageDraw, ImageFilter
N, K = 1024, 4; G = N * K; im = Image.new('RGB', (G, G)); d = ImageDraw.Draw(im); U = G // 2                 # two units a side, each of 2 x 2 tiles
CREAM, OCHRE, GREEN, OXIDE, DARK = '#e6d6b2', '#c58d35', '#3f6e5b', '#9c4430', '#33443d'
def star(cx, cy, r, n, q, col, a0=0): d.polygon([(cx + (r if i % 2 == 0 else r * q) * np.cos(a0 + i * np.pi / n), cy + (r if i % 2 == 0 else r * q) * np.sin(a0 + i * np.pi / n)) for i in range(2 * n)], fill=col)
def disc(cx, cy, r, col): d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=col)
d.rectangle((0, 0, G, G), fill=CREAM)
for i in range(-1, 3):
    for j in range(-1, 3):
        x, y = i * U + U // 2, j * U + U // 2; r = U / 2
        disc(x - r, y - r, r * .50, GREEN); disc(x - r, y - r, r * .40, CREAM); star(x - r, y - r, r * .36, 4, .42, OXIDE, np.pi / 4); disc(x - r, y - r, r * .07, OCHRE)
for i in range(2):
    for j in range(2):
        x, y = i * U + U // 2, j * U + U // 2; r = U / 2
        star(x, y, r * .97, 4, .50, OCHRE); star(x, y, r * .80, 8, .62, GREEN); star(x, y, r * .66, 8, .60, CREAM); star(x, y, r * .50, 8, .55, OXIDE, np.pi / 8); disc(x, y, r * .20, OCHRE); disc(x, y, r * .11, DARK)
im = im.resize((N, N), Image.LANCZOS); a = np.asarray(im, float); rng = np.random.default_rng(7); T = N // 4
soft = lambda s: np.asarray(Image.fromarray((np.tile(rng.random((N // s, N // s)), (3, 3)) * 255).astype('uint8')).resize((3 * N, 3 * N), Image.BICUBIC).filter(ImageFilter.GaussianBlur(s / 3)), float)[N:2 * N, N:2 * N] / 255
wear = .90 + .16 * soft(64) + .07 * soft(8)                                       # sixty years of steps
tone = np.kron(rng.uniform(.93, 1.05, (4, 4)), np.ones((T, T))); g = np.minimum(np.arange(N) % T, T - 1 - np.arange(N) % T); j = np.minimum(*np.meshgrid(g, g)); joint = np.clip((j - 1) / 2.5, 0, 1)
a = a * (wear * tone)[..., None] * .74; a = a * joint[..., None] + np.array([92, 80, 62]) * (1 - joint[..., None])
Image.fromarray(np.clip(a, 0, 255).astype('uint8')).save(sys.argv[1] + '/mosaico.webp', quality=66, method=6)
h = np.clip(np.clip(j / 6, 0, 1) * 205 + 34 * soft(16), 0, 255); Image.fromarray(h.astype('uint8')).resize((512, 512), Image.LANCZOS).save(sys.argv[1] + '/mosaico-h.webp', quality=58, method=6)
