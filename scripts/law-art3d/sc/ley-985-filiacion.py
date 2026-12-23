from x_b import *
# a newborn's corner in the morning: the certificate, the knitted shoes, the wooden crib by the window
e = pick('painted_wooden_cabinet', 'painted', (0, .0, 0), 0, .8); s = size(e); H = s[2][1]; print('ST', s)
with grp((0, 0, H + .001)):
    papel([('ACTA DE NACIMIENTO', .12, 'serifb', .062), ('~', .26, 'x', .016, '#6a5a46', .5, 9), ('Padre', .7, 'serifi', .036, None, .27), ('Madre', .7, 'serifi', .036, None, .73), ('~', .78, 'x', .009, '#6a5a46', .3, 1)], (-.15, -.08, .004), 9, .24, .31, '#f4e9cc', curl=.02, stain=4)
    pick('stationery_supplies', 'pen_fancy', (-.02, -.15, .003), 40)
    wl = tex('knitted_fleece', .12, '1k', tint='#bfe0e6') if False else None
    k = NT('punto'); w = k.n('ShaderNodeTexWave', bands_direction='Z'); w.inputs['Scale'].default_value = 75; w.inputs['Distortion'].default_value = 1.4; w.inputs['Detail Scale'].default_value = 6; k.l(k.map(), w.inputs[0]); k.l(k.ramp(w.outputs[1], [(.1, '#a9bfc4'), (.7, '#eef3f0')]), k.b.inputs['Base Color']); k.set(Roughness=1, Sheen_Weight=.6); k.bump(w.outputs[1], .8, .003)
    for x, y, r in ((.095, -.12, -24), (.17, -.09, -2)):   # knitted shoes
        with grp((x, y, 0), r, s_=1.12):
            v = []; f = []; n = 40; m = 22
            for i in range(m + 1):
                u = i / m; z = .062 * u; oc = min(1, max(0, (u - .42) / .22)); oc = oc * oc * (3 - 2 * oc)
                for j in range(n):
                    a = 2 * math.pi * j / n; lx = (.024 + .003 * math.sin(math.pi * min(1, u * 2.2))) * (1 - .12 * oc); ly = (.048 * (1 - oc) + .026 * oc) * (1 if u > .06 else .92); cy = -.012 * (1 - oc) + .014 * oc; v.append((lx * math.cos(a), cy + ly * math.sin(a), z if u < .97 else z - .003))
                if i: f += [((i - 1) * n + j, (i - 1) * n + (j + 1) % n, i * n + (j + 1) % n, i * n + j) for j in range(n)]
            f.append(tuple(range(n))[::-1]); o = mesh('zapato', v, f, k.mat, sm=True); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .004; torus(.0235, .004, (0, .014, .0615), plain('ribete', '#f7f4ea', .95), scale=(1, 1.12, 1))
            tube([(-.012, -.018, .043), (.0, -.024, .046), (.012, -.018, .043)], .0018, plain('ribete', '#f7f4ea', .95)); 
            for s_ in (-1, 1): torus(.007, .0016, (s_ * .009, -.024, .047), plain('ribete', '#f7f4ea', .95), (30, 0, s_ * 25), (1.2, .8, 1))
    leo((.31, .04, 0), .074, -30, (-.45, -.35))
    model('vintage_oil_lamp', (-.38, .13, 0), 0, .5)
# crib behind, left, by the window
w = paint('cuna', '#f1ead8', .5, .3, 1.5, .1, '#a08a62'); 
with grp((-.35, 1.3, .1), 12):
    for y in (-.33, .33):
        for z in (.5, 1.0): box((1.25, .035, .05), (0, y, z), w)
        for q in range(12): lathe([(.009, 0), (.009, .5)], (-.55 + q * .1, y, .5), w, 16)
    for x in (-.63, .63):
        for y in (-.33, .33): lathe([(.024, 0), (.024, 1.08), (.03, 1.1), (.022, 1.13), (.03, 1.16), (0, 1.19)], (x, y, 0), w, 24)
        for z in (.5, 1.0): box((.035, .66, .05), (x, 0, z), w)
        for q in range(5): lathe([(.009, 0), (.009, .5)], (x, -.22 + q * .11, .5), w, 16)
    tela(1.2, .62, .13, (0, 0, .52), tex('rough_linen', .3, '1k', tint='#f6f2e6'), 0, 1); tela(.55, .62, .07, (.3, 0, .64), tex('terry_cloth', .3, '1k', tint='#ffffff', rough=1) if False else tex('gingham_check', .22, '1k', tint='#ffffff'), 0, 2, 4)
pared('#ffeedd', 2.3, (-3.5, 3.5), z=(0, 3), hole=(-.75, 1.55, 1.15, 1.25), shut='#6fae9c', open_=(110, 110)); box((7, 5, .05), (0, .6, -.025), tex('old_wooden_floor_01', 1.6, '2k'), bev=0)
cu = leafmat('visillo', '#f7f2e6', '#fffdf6', .6)
for s in (-1, 1):
    v = []; f = []; n = 60
    for i in range(n + 1): x = i / n * .34; [v.append((s * (x + .28 + (.05 * (1 - z / 1.5))), .025 * math.sin(i * .75), z)) for z in (0, .75, 1.5)]
    for i in range(n): a = 3 * i; f += [(a, a + 3, a + 4, a + 1), (a + 1, a + 4, a + 5, a + 2)]
    mesh('visillo', v, f, cu, (-.75, 2.2, .83), sm=True)
tube([(-1.6, 2.2, 2.34), (.1, 2.2, 2.34)], .011, laton(), smooth_=False)
palma((-3, 14, -1), 7, 1, 3, 4); platano((-.9, 5, -1.2), 1.1, 3); platano((-2.1, 6, -1.2), 1.1, 6); debajo(.6, ground, tex('leafy_grass', 1.6, '2k', tint='#a9c95c'), (80, 60), 34); hd('kloofendal_43d_clear_puresky', .3, .55)
sun(26, -148, 4.6, .8, (1, .86, .64)); area((-1.3, -1.2, 2.2), (0, .2, .9), 1.2, 24, (1, .93, .84))
camera((.1, -1.1, H + .44), (-.01, .15, H + .12), 40, 3, (.0, -.1, H + .05)); area((1.2, .9, 2.4), (.4, 2.3, 1.2), 1, 45, (1, .93, .84)); EXP = .6
