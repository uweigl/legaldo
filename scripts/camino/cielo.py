"""The photographed skies of the 3D walk (Poly Haven, CC0): the upper half of each, its average made one, so a room's own hour
gives it colour and strength; foto.py lights the pictures with the same ones. PH_DIR=<scans> python cielo.py <out>"""
import os, sys, math
import numpy as np
CIELO = dict(noche='kloppenheim_02_puresky_2k', alba='belfast_sunset_puresky_2k', dia='kloofendal_48d_partly_cloudy_puresky_2k', claro='kloppenheim_06_puresky_2k', gris='kloofendal_overcast_puresky_2k', manana='table_mountain_1_puresky_2k')
LOW = 8    # degrees kept under the horizon
def read(n):
    """rows from the top down; the sun itself cut down to a bright spot; the average over the open sky is 1 in each colour; and where the sun stands (0..1)"""
    import bpy; im = bpy.data.images.load(f"{os.environ['PH_DIR']}/hdri/{CIELO[n]}.hdr", check_existing=True); W, H = im.size; a = np.empty(W * H * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(H, W, 4)[::-1, :, :3].astype(float); lum = a.mean(2); th = (np.arange(H) + .5) / H * math.pi; k = np.clip(np.cos(th), 0, 1) * np.sin(th); m = lum[:H // 2]
    if n == 'noche': from scipy.ndimage import median_filter, gaussian_filter; a = np.stack([gaussian_filter(median_filter(a[:, :, c], 11, mode='wrap'), 3, mode='wrap') for c in range(3)], 2); lum = a.mean(2); m = lum[:H // 2]
    blur = m[:, np.r_[W - 20:W, 0:W, 0:20]]; c = np.cumsum(np.pad(blur, ((0, 0), (1, 0))), 1); blur = (c[:, 41:] - c[:, :-41])[:, :W]; at = (np.unravel_index(blur.argmax(), blur.shape)[1] + .5) / W
    cut = np.percentile(m, 99.3) * 1.6; b = a * np.minimum(1, cut / np.maximum(lum, 1e-6))[:, :, None]; e = round(H * (.5 + .006)); b[e:] = b[e - 6:e].mean((0, 1)) * np.linspace(1, .45, H - e)[:, None, None]; mean = (b.mean(1) * k[:, None]).sum(0) / k.sum(); b /= mean
    g = b.mean(2, keepdims=True); return np.maximum(0, g + (b - g) * (1.0 if n in ('alba', 'claro') else .92)), at
if __name__ == '__main__':
    from PIL import Image; out = sys.argv[1]
    for n in CIELO:
        a, at = read(n); H, W = a.shape[:2]; h = round(H * (90 + LOW) / 180); q = a[:h]; x = np.sqrt(q / (1 + q.max(2, keepdims=True))); Image.fromarray((np.clip(x, 0, 1) * 255 + .5).astype('u1')).save(f'{out}/cielo-{n}.webp', quality=95 if n in ('claro', 'noche', 'gris') else 90, method=6)
        r = lambda a0, a1: '[' + ', '.join(f'{v:.2f}' for v in a[int(H * (90 - a1) / 180):int(H * (90 - a0) / 180)].mean((0, 1))) + ']'; print(f"    {n}: {{ at: {at:.3f}, low: {r(1, 7)}, high: {r(45, 85)} }},", os.path.getsize(f'{out}/cielo-{n}.webp') // 1024, 'KB')
