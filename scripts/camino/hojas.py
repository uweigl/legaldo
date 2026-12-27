"""The leaves of the 3D walk: each twig, frond and flower is modelled leaf by leaf, lit once by an open sky and laid into one
picture with see-through ground (hojas.webp). flora.py hangs them on the trees. python hojas.py <folder> [name …]"""
import sys, os, math, random
import numpy as np
W, H = 1024, 1280
# where each lies in the picture: x, y from the top, width, height; a stem starts at the middle of the bottom edge, a long leaf at the left
CELL = dict(rama=(0, 0, 512, 512), pluma=(512, 0, 512, 512), penca=(0, 512, 1024, 256), platano=(0, 768, 512, 256), mata=(512, 768, 256, 256), flamboyan=(768, 768, 256, 256), trinitaria=(0, 1024, 256, 256), cayena=(256, 1024, 256, 256), yerba=(512, 1024, 256, 256), helecho=(768, 1024, 256, 256))
SHRINK = dict(pluma=.77, mata=.80, helecho=.80, cayena=.86, trinitaria=.96)                # so that nothing is cut off at the edge of its place
class Tile:
    def __init__(s): s.v, s.f, s.c = [], [], []
    def leaf(s, o, a, l, w, col, fold=.25, droop=.25, tip=1.0, roll=0, z=0, veins=9, rib=1.35, m=16, n=8, tear=0, seed=0, side=0):
        """one leaf from o in the direction a (radians), l long and w wide: a midrib, side veins, a fold along the middle"""
        q = random.Random(seed or int(o[0] * 9999 + a * 777)); b = len(s.v); d, e = np.array([math.cos(a), math.sin(a)]), np.array([-math.sin(a), math.cos(a)]); col = np.array(col) * q.uniform(.82, 1.2) * [q.uniform(.9, 1.15), 1, q.uniform(.8, 1.1)]; sw = side or q.uniform(-.16, .16)
        for i in range(m + 1):
            t = i / m; k = w * .5 * max(0, math.sin(math.pi * min(1, t ** (.72 * tip) * .985 + .015))) ** .8
            for j in range(-n, n + 1):
                u = j / n; g = k * u; p = np.array(o[:2]) + d * l * t * (1 - .06 * droop * t) + e * (g * math.cos(roll) + sw * l * t * t); h = z + abs(g) * fold * (1.3 - t) - droop * l * .5 * t * t + g * math.sin(roll) + .012 * l * math.sin(t * 21 + abs(u) * 3) * abs(u)
                if tear: h -= tear * abs(u) ** 1.6 * w * .22 * (.5 + .5 * math.sin(t * 60 + 5 * math.sin(t * 9 + (u > 0) * 2)))
                r = rib if abs(j) == 0 else 1.; v = 1 + .13 * max(0, math.cos((t * veins - abs(u) * .8) * 2 * math.pi)) ** 6 * (abs(u) < .92); s.v.append((*p, h)); s.c.append(np.clip(col * r * v * (1.04 - .16 * abs(u) + .08 * t), 0, 1))
        z2 = 2 * n + 1; cuts = [{int(m * q.uniform(.08, .97)): q.uniform(.12, .75) for _ in range(15)} for _ in (0, 1)]
        for i in range(m):
            for j in range(2 * n):
                if tear and abs(j - n + .5) > n * cuts[j >= n].get(i, 9): continue                # torn by the wind, here deep, there hardly
                k = b + i * z2 + j; s.f.append((k, k + 1, k + z2 + 1, k + z2))
    def stem(s, p, r0, r1, col, z=0.):
        for i in range(len(p) - 1):
            a, c = np.array(p[i], float), np.array(p[i + 1], float); d = c - a; e = np.array([-d[1], d[0]]) / max(1e-9, np.hypot(*d)); ra, rb = r0 + (r1 - r0) * i / (len(p) - 1), r0 + (r1 - r0) * (i + 1) / (len(p) - 1); b = len(s.v)
            for x, r in ((a, ra), (c, rb)):
                for u, h in ((-1, 0), (0, 1), (1, 0)): s.v.append((*(x + e * u * r), z + h * r)); s.c.append(np.array(col))
            s.f += [(b, b + 1, b + 4, b + 3), (b + 1, b + 2, b + 5, b + 4)]
G = lambda h: np.array([(int(h[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5)])
def make(n):
    t = Tile(); q = random.Random(len(n) * 7 + 5)
    if n == 'rama':                                                                  # mango and its like: long leaves round the end of each twig
        t.stem([(0, -.02), (.02, .3), (-.01, .62)], .014, .008, G('#6d5a3c'))
        for x, y, a, k in ((0, .60, 1.57, 1), (.01, .33, .72, .8), (.01, .38, 2.5, .85)):
            if k < 1: e = (x + .22 * math.cos(a), y + .22 * math.sin(a)); t.stem([(x, y), e], .008, .005, G('#6d5a3c')); x, y = e
            for i in range(11): b = a + (i - 5) * .47 + q.uniform(-.13, .13); t.leaf((x, y), b, k * q.uniform(.30, .40), .098 * k, G(q.choice(('#4f7d33', '#5d8c3a', '#44702f', '#6f9a42', '#8f9a4a'))), .5, q.uniform(.1, .5), z=.02 + .09 * q.random(), roll=q.uniform(-.5, .5))
        for i in range(12): y = q.uniform(.06, .52); t.leaf((.01, y), q.choice((.35, 2.8)) + q.uniform(-.5, .5), q.uniform(.24, .34), .085, G(q.choice(('#3f6a2b', '#4f7d33', '#5d8c3a'))), .5, .3, z=-.05 * q.random(), roll=q.uniform(-.4, .4))
        return t, 1.0
    if n == 'pluma':                                                                 # the feathers of the flamboyán
        for a, l in ((1.57, .92), (1.05, .84), (2.09, .84), (.58, .70), (2.56, .70)):
            d = np.array([math.cos(a), math.sin(a)]); e = np.array([-d[1], d[0]]); z0 = q.uniform(0, .05); t.stem([(0, 0), tuple(d * l)], .006, .003, G('#7c9a4a'), z0)
            for i in range(12):
                o = d * l * (.20 + .78 * i / 11)
                for s in (-1, 1):
                    ll = .235 * math.sin(math.pi * (.22 + .70 * i / 11)) ** .7; b = a + s * 1.05; f = np.array([math.cos(b), math.sin(b)]); t.stem([tuple(o), tuple(o + f * ll)], .0022, .0015, G('#7c9a4a'), z0)
                    c = G(q.choice(('#5f9a3a', '#6fa844', '#548c34', '#86b04c')))
                    for k in range(13):
                        for h in (-1, 1): t.leaf(tuple(o + f * ll * (.10 + .90 * k / 12)), b + h * 1.15, .034, .0125, c, .3, .2, m=3, n=1, z=z0 + .003, veins=0, rib=1, seed=i * 97 + k * 3 + h + 5)
        return t, 1.0
    if n == 'penca':                                                                 # a palm frond: the rib, and leaflets in two ranks
        t.stem([(0, .5), (.6, .5), (1.6, .5), (3.86, .5)], .030, .006, G('#8fa052'), .02)
        for i in range(84):
            u = i / 83; x = .10 + 3.70 * u; ll = .50 * min(1, .35 + u * 4) * (1 - .55 * max(0, u - .55) ** 1.2 / .39)
            for s in (-1, 1): t.leaf((x + q.uniform(-.01, .01), .5), s * (1.18 - .62 * u + q.uniform(-.13, .13)), ll * q.uniform(.86, 1.04), .040, G(q.choice(('#5a8a3c', '#6a9a44', '#4c7a34', '#7ba44c'))) * (.9 + .25 * u), .5, .3, tip=.6, z=q.uniform(-.03, .03), veins=0, rib=1.5, m=8, n=2, side=s * -.05)
        return t, 4.0
    if n == 'platano':
        t.stem([(0, .5), (.35, .5), (1.94, .5)], .034, .008, G('#a9bb62'), .05); t.leaf((.20, .5), 0, 1.78, .84, G('#6f9f40'), .10, .05, tip=.82, veins=34, rib=1.6, m=150, n=20, tear=.9, seed=3, side=1e-6); return t, 2.0
    if n == 'mata':                                                                  # the small dense leaves of a hedge
        for a in (1.57, 1.0, 2.15, .55, 2.6):
            l = q.uniform(.62, .84) * (1 if .8 < a < 2.4 else .8); d = np.array([math.cos(a), math.sin(a)]); t.stem([(0, 0), tuple(d * l)], .010, .005, G('#6d6a3c'))
            for i in range(17): o = d * l * (.12 + .88 * i / 16); s = -1 if i % 2 else 1; t.leaf(tuple(o), a + s * q.uniform(.5, 1.1) * (1 - .5 * i / 16), q.uniform(.17, .23), .105, G(q.choice(('#4a7a30', '#5b8d3a', '#6d9f46', '#3f6a2b'))), .4, .3, z=q.uniform(0, .1), roll=q.uniform(-.5, .5), m=9, n=4, veins=6)
        return t, 1.0
    if n == 'flamboyan':                                                             # a head of red flowers, a few still in bud
        for i in range(26):
            a, r = i * 2.4, .40 * math.sqrt((i + .3) / 26); o = (r * math.cos(a), .5 + r * math.sin(a)); z = .25 - r * .4; ph = q.random() * 6
            for k in range(5): t.leaf(o, ph + k * 1.2566, q.uniform(.10, .125), .085, G(q.choice(('#e0401c', '#d63018', '#ea5a22', '#c92a16'))) if k else G('#f0a060'), .25, -.3, tip=1.7, z=z, m=7, n=4, veins=5, rib=1.1)
            for k in range(5): b = ph + k * 1.3 + .5; t.stem([o, (o[0] + .07 * math.cos(b), o[1] + .07 * math.sin(b))], .003, .004, G('#f2c070'), z + .06)
        return t, 1.0
    if n == 'trinitaria':                                                            # three coloured bracts round a small white flower
        for a in (1.57, 1.0, 2.15): d = np.array([math.cos(a), math.sin(a)]); t.stem([(0, 0), tuple(d * .7)], .010, .005, G('#6d5a3c'))
        for i in range(9): t.leaf((q.uniform(-.25, .25), q.uniform(.08, .6)), q.uniform(0, 6.3), .18, .10, G('#548236'), .3, .3, m=8, n=4, veins=5, z=.0)
        for i in range(34):
            a, r = q.uniform(0, 6.3), .42 * math.sqrt(q.random()); o = (r * math.cos(a), .54 + r * math.sin(a)); ph = q.random() * 6; z = .1 + .1 * q.random(); c = G(q.choice(('#d8408c', '#c92f7c', '#e25a9e', '#b82a78')))
            for k in range(3): t.leaf(o, ph + k * 2.094, .092, .078, c, .5, -.4, tip=1.1, z=z, m=6, n=4, veins=5, rib=1.12)
            t.leaf(o, ph, .018, .018, G('#fbf4dc'), 0, 0, m=2, n=1, z=z + .06, veins=0)
        return t, 1.0
    if n == 'cayena':
        for i in range(30): a = q.uniform(.1, 3.04); r = q.uniform(.12, .62); t.leaf((r * math.cos(a) * .8, .05 + r * math.sin(a) * 1.1), a + q.uniform(-.7, .7), q.uniform(.18, .25), .13, G(q.choice(('#3f7030', '#4f8238', '#336028'))), .3, .3, m=9, n=5, veins=6, z=q.uniform(0, .1))
        for o in ((-.20, .68), (.22, .50), (.0, .30)):
            for k in range(5): t.leaf(o, k * 1.2566 + o[0] * 9, .155, .15, G(q.choice(('#e23a34', '#d42a2c', '#ec5046'))), .15, -.3, tip=1.8, z=.18, m=9, n=6, veins=7, rib=.7)
            t.stem([o, (o[0] + .07, o[1] + .10)], .007, .010, G('#f0c24a'), .32)
        return t, 1.0
    if n == 'yerba':
        for i in range(74): x = q.gauss(0, .16); a = 1.57 - x * 1.5 + q.uniform(-.38, .38); t.leaf((x * .7, -.01), a, q.uniform(.40, .97) * (1 - abs(x) * .8), q.uniform(.020, .032), G(q.choice(('#7d9a48', '#8fa552', '#6a8a3c', '#a9ab62', '#5f8238'))), .4, .1, tip=.5, z=q.uniform(0, .2), m=9, n=1, veins=0, rib=1.2, side=q.uniform(-.28, .28))
        return t, 1.0
    if n == 'helecho':                                                               # broad leaves on long stalks: malanga, the green of every damp yard
        for i, (a, l) in enumerate(((1.57, .60), (1.05, .56), (2.1, .55), (.62, .50), (2.52, .50), (1.3, .34), (1.85, .32))):
            d = np.array([math.cos(a), math.sin(a)]); t.stem([(0, 0), tuple(d * l)], .010, .006, G('#8aa85a'), .05)
            for s in (-1, 1): t.leaf(tuple(d * l), a + math.pi - s * .5, .15, .13, G('#4f8a3a'), .2, .2, z=.1 + i * .01, m=8, n=5, veins=4, seed=i + 40)
            t.leaf(tuple(d * l), a, .33, .30, G('#558f3c'), .35, .35, tip=.72, z=.1 + i * .01, m=14, n=8, veins=8, rib=1.7, seed=i + 90)
        return t, 1.0
def shoot(n, k=1):
    import bpy; bpy.ops.wm.read_factory_settings(use_empty=True); D = bpy.data; sc = bpy.context.scene; t, wide = make(n); g = SHRINK.get(n, 1); t.v = [(x * g, y * g, z * g) for x, y, z in t.v]; w, h = CELL[n][2] * k, CELL[n][3] * k
    m = D.meshes.new('h'); m.from_pydata([tuple(map(float, p)) for p in t.v], [], t.f); m.shade_smooth(); a = m.color_attributes.new('c', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[np.array(t.c), np.ones(len(t.c))].astype('f4').ravel()); o = D.objects.new('h', m); sc.collection.objects.link(o)
    mt = D.materials.new('m'); mt.use_nodes = True; nt = mt.node_tree; b = next(x for x in nt.nodes if x.type == 'BSDF_PRINCIPLED'); at = nt.nodes.new('ShaderNodeVertexColor'); at.layer_name = 'c'; nt.links.new(at.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .55; b.inputs['Specular IOR Level'].default_value = .25; m.materials.append(mt)
    wd = D.worlds.new('w'); sc.world = wd; wd.use_nodes = True; next(x for x in wd.node_tree.nodes if x.type == 'BACKGROUND').inputs[1].default_value = .85; wd.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1)
    l = D.lights.new('s', 'SUN'); l.energy = 1.1; l.angle = .5; lo = D.objects.new('s', l); lo.rotation_euler = (.5, -.45, 0); sc.collection.objects.link(lo)
    c = D.cameras.new('c'); c.type = 'ORTHO'; long = wide > 1; c.ortho_scale = wide if long else 1.0; co = D.objects.new('c', c); co.location = (wide / 2, .5, 5) if long else (0, .5, 5); sc.collection.objects.link(co); sc.camera = co
    r = sc.render; r.engine = 'CYCLES'; sc.cycles.samples = 40; sc.cycles.max_bounces = 3; r.film_transparent = True; r.resolution_x, r.resolution_y = w, h; r.resolution_percentage = 100; r.threads_mode = 'FIXED'; r.threads = 4; sc.view_settings.view_transform = 'Standard'; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; r.filepath = f'{sys.argv[1]}/{n}.png'; bpy.ops.render.render(write_still=True)
if __name__ == '__main__':
    from PIL import Image; from scipy.ndimage import gaussian_filter
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for n in (sys.argv[2:] or CELL):
        if n != 'pack': shoot(n)                                                    # pack: only lay the ready pictures together
    A = np.zeros((H, W, 4), 'f4')
    for n, (x, y, w, h) in CELL.items():
        if not os.path.exists(f'{out}/{n}.png'): continue
        a = np.asarray(Image.open(f'{out}/{n}.png').convert('RGBA')).astype('f4') / 255; rgb, al = a[..., :3].copy(), a[..., 3]; al[[0, -1]] = 0 if w <= 512 and n != 'platano' else al[[0, -1]]
        # the colour runs on under the see-through ground, so no edge turns dark when the picture is made small
        c, k = rgb * al[..., None], al.copy(); s, t = c.copy(), k.copy()
        for r in (2, 4, 8, 16, 32, 64):
            g = lambda z: gaussian_filter(z, r)
            t2 = g(t); s2 = np.stack([g(s[..., i]) for i in range(3)], -1); f = k < .02; k = np.where(f & (t2 > 1e-4), 1, k); m = f & (t2 > 1e-4); rgb[m] = s2[m] / t2[m][:, None]
        A[y:y + h, x:x + w, :3] = rgb; A[y:y + h, x:x + w, 3] = al
    im = Image.fromarray((A * 255 + .5).astype('uint8')); im.save(f'{out}/hojas.webp', quality=74, alpha_quality=55, method=6, exact=True); print(os.path.getsize(f'{out}/hojas.webp') // 1024, 'KB')
    bg = Image.new('RGBA', im.size, (120, 150, 180, 255)); bg.alpha_composite(im); bg.convert('RGB').save(f'{out}/ver.jpg')
