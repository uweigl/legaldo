# albedo and height pictures of the street, one per layer, from Poly Haven (CC0)
import sys, os; from PIL import Image, ImageFilter; import numpy as np
T, out = sys.argv[1], sys.argv[2]
S = [('cob', 'cobblestone_floor_04', 1024, 62, 0, .46), ('stone', 'coral_stone_wall', 1024, 62, 0, .60), ('plas', 'plastered_wall_03', 1024, 55, 1, .74), ('wood', 'medieval_wood', 1024, 62, 0, .42), ('tile', 'clay_floor_001', 512, 60, 1, .60), ('earth', 'dirt_floor', 512, 62, 0, .42), ('bark', 'palm_tree_bark', 512, 60, 1, .62),
     # the later eras; 1 = grey, painted by the colour of each piece
     ('sand', 'coast_sand_01', 512, 58, 0, .52), ('checker', 'checkered_pavement_tiles', 1024, 58, 0, .42), ('grass', 'leafy_grass', 512, 46, 0, .46), ('block', 'concrete_block_wall', 512, 58, 1, .60), ('conc', 'brushed_concrete', 512, 55, 1, .62), ('iron', 'corrugated_iron_02', 512, 55, 1, .62),
     ('boards', 'blue_painted_planks', 1024, 58, 1, .66), ('planks', 'wood_planks', 1024, 58, 0, .46), ('slab', 'large_floor_tiles_02', 512, 58, 1, .62), ('marble', 'marble_01', 1024, 55, 0, .66)]
only = sys.argv[3:]                                                       # python tex.py <folder of scans> <out> [names]
tot = 0
for n, i, s, q, grey, tgt in S:
    if only and n not in only: continue
    im = Image.open(f'{T}/{i}_d_2k.jpg' if os.path.exists(f'{T}/{i}_d_2k.jpg') else f'{T}/{i}_d_1k.jpg').convert('RGB').resize((s, s), Image.LANCZOS)
    a = np.asarray(im, float) / 255
    redd = (a[..., 0] - a[..., 1]) > .19
    if n == 'stone': a[redd] = a[redd].mean(1, keepdims=True) * [1.08, 1, .88]      # old paint marks
    if grey: g = a.mean(2, keepdims=True); a = g + (a - g) * (.35 if n in ('plas', 'tile', 'bark') else .12)           # painted by the vertex colour
    big = np.asarray(Image.fromarray((np.tile(a, (3, 3, 1)) * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(s / 5)), float)[s:2 * s, s:2 * s] / 255      # even out large stains so the repeat does not show
    m = a.mean((0, 1)); a = np.clip(a * (m / np.maximum(big, .05)) ** .8 * tgt / m.mean(), 0, 1)
    Image.fromarray((a * 255).astype('uint8')).save(f'{out}/{n}.webp', quality=q, method=6)
    hp = next(p for p in (f'{T}/{i}_h_2k.jpg', f'{T}/{i}_h_1k.jpg') if os.path.exists(p)); h = Image.open(hp).convert('L').resize((s, s), Image.LANCZOS); h = np.asarray(h, float); lo, hi = np.percentile(h, [.5, 99.5]); h = np.clip((h - lo) / max(1, hi - lo), 0, 1)
    Image.fromarray((h * 255).astype('uint8')).save(f'{out}/{n}-h.webp', quality=58, method=6); z = [os.path.getsize(f'{out}/{n}{k}.webp') // 1024 for k in ('', '-h')]; tot += sum(z); print(n, i, m.round(2), z)
print(tot, 'KB')
