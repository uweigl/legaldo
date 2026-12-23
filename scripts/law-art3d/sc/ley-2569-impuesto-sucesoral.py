from x_b import *
# what the grandfather left: his hat, his watch, the title of the farm and the cacao, on a stump among the trees
e = model('tree_stump_01', (0, 0, 0), 30, .62) if False else None
m = tex('bark_brown_02', .7, '2k', tint='#e8d8c4'); v = []; f = []; n = 90
for i, z in enumerate((-.1, .0, .06, .15, .3, .42, .47, .485)):
    for j in range(n): a = 2 * math.pi * j / n; R = (.36 + .16 * max(0, .16 - z) / .16 * (1 + .6 * math.cos(5 * a + 1))) * (1 + .05 * noise.noise(Vector((math.cos(a) * 2.4, math.sin(a) * 2.4, z)))) - (.012 if i == 7 else 0); v.append((R * math.cos(a), R * math.sin(a), z))
    if i: f += [((i - 1) * n + j, (i - 1) * n + (j + 1) % n, i * n + (j + 1) % n, i * n + j) for j in range(n)]
mesh('tocon', v, f, m, sm=True); an = NT('anillos'); w = an.n('ShaderNodeTexWave', wave_type='RINGS', rings_direction='Z'); w.inputs['Scale'].default_value = 9; w.inputs['Distortion'].default_value = 2.2; w.inputs['Detail Scale'].default_value = 1.6; an.l(an.map(), w.inputs[0]); an.l(an.ramp(w.outputs[1], [(.1, '#a87a4c'), (.85, '#c69b68')]), an.b.inputs['Base Color']); an.set(Roughness=.75); an.bump(w.outputs[1], .25, .002)
mesh('tapa', [v[7 * n + j] for j in range(n)], [tuple(range(n))], an.mat)
T = .485
with grp((0, 0, T)):
    sombrero((-.12, .14, 0), 22, (0, 0), 1.0)
    p = papel([('TÍTULO DE PROPIEDAD', .12, 'serifb', .058), ('~', .26, 'x', .016, '#5b4a38', .5, 15), ('~', .87, 'x', .012, '#5b4a38', .3, 1)], (.04, -.17, .004), 10, .19, .235, '#f0e0b4', stain=10, curl=.03, seed=4)
    model('vintage_pocket_watch', (.115, -.2, .012), 14, 1.15, tilt=(-90, 0)); cadena([(.12, -.15, .008), (.16, -.11, .005), (.21, -.12, .004), (.235, -.17, .004)], .009, .0009, laton())
    llave((.0, -.29, .002), 74, 1.6, plain('hierro', '#5a4a3c', .45, .9))
leo((.17, .13, T), .1, -26, (-.3, -.5))
C = (('#b8531f', '#e0a02f'), ('#8e2f1c', '#d0752a'), ('#a8761a', '#e3b43c'))
for i, (x, y, z, r, s) in enumerate(((-.21, -.13, .485, 24, 1.0), (-.13, -.235, .485, -8, .95), (.27, -.08, .485, 70, .95), (.74, -.26, 0, 130, 1.2), (.46, -.36, 0, -10, 1.1), (-.56, -.2, 0, 160, 1.2), (-.68, -.02, 0, 100, 1.1))): cacao((x, y, z), r, s, C[i % 3], seed=i + 1)
# the grove: trees, pods on the nearest trunk, the house
poste((-.95, .9, -.1), 3, .1, (2, -5), 5, 'bark_brown_02', '#cdb8a0'); [cacao((-.86 + .02 * k, .77, .62 + k * .3), 90, 1.2, C[k], (0, 78), k + 2) for k in range(3)]
for i, (x, y, s) in enumerate(((-2.6, 4.6, 1), (2.9, 4.4, .95), (4.6, 7.4, 1.05), (-4.4, 8, 1.1), (-1.0, 9.8, 1), (1.9, 11, 1.05))): model('island_tree_02', (x, y, 0), i * 70, s)
platano((1.5, 5.6, 0), 1.05, 4); platano((-1.4, 6.4, 0), 1.1, 6); casita((1.0, 16, 0), -10, wall='#7cc3bd', roof='#d9b79c')
tierra('brown_mud_leaves_01', 1.7, '#ffd9b0', (90, 60), 26, .08); cesped((-3, 3, .9, 6), (), 70, .12); scatter('dry_quiver_leaf', 0, (0, 1, 0, 1)) if False else None
monte(700, 300, 4, .45); hd('qwantani_late_afternoon_puresky', .3, .6); sun(24, 50, 5, .7, (1, .8, .54)); area((-1, -2.2, 1.6), (0, 0, .5), 1.4, 16, (1, .92, .82))
camera((-.15, -1.62, 1.02), (.02, .08, .6), 42, 3, (.02, -.12, .55)); EXP = .4
