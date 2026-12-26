# the three baked lights, denoised a touch, one luminance picture (three bands stacked): value = sqrt(light / scale)
import numpy as np, sys; from PIL import Image, ImageFilter
d, out = sys.argv[1], sys.argv[2]; r = []
for k, s in (('sky', 1.0), ('moon', 1.1), ('lamp', 9.0)):
    a = np.load(f'{d}/lm-{k}.npy')
    # a stray bright grain takes the value of its neighbours
    st = np.stack([np.roll(a, (i, j), (0, 1)) for i in (-1, 0, 1) for j in (-1, 0, 1)]); so = np.sort(st, 0); a = np.where(a > so[6] * 1.06 + .004, so[5], a); a = np.where(a < so[2] * .9, so[3], a)
    r.append(np.sqrt(np.clip(a / s, 0, 1)))
im = Image.fromarray((np.concatenate(r) * 255).astype('uint8')); im.save(out, quality=72, method=6); import os; print(im.size, os.path.getsize(out) // 1024, 'KB')
