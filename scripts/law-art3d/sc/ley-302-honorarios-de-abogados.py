from x_e import *
# the brass scale in the light of a louvred window: the lawyer's work in one pan, the fee in the other
sl = tex('natural_walnut_veneer', 1.0, '2k', tint='#ffdcb6'); box((2.8, .46, .045), (0, .03, -.0225), sl, bev=.008); w = tex('painted_plaster_wall', 2.4, '2k', tint='#f2dfae')
muro(w, 5, 3.4, .3, z=-1, th=.22, holes=((.05, 1.72, 1.5, 1.44),)); fr = paint('f302', '#2f6f73', .5, .45, 1.5, .15, '#c9bb98')
for s in (-1, 1): persiana(.7, 1.36, (.05 + s * .93, .24, .72), fr, R_(-s * 24)); box((.07, .2, 1.44), (.05 + s * .77, .36, .72), fr)
balanza((-.05, .04, 0), 8, 1.18, 0); k = 1.18; a = R_(8); q = lambda s: (-.05 + s * .145 * k * math.cos(a), .04 + s * .145 * k * math.sin(a), (.165 - .0105) * k)
x, y, z = q(1); r = random.Random(3)
for i in range(26): t = r.uniform(0, 6.28); d = .03 * r.random() ** .6; moneda((x + d * math.cos(t), y + d * math.sin(t), z + .002 + i * .0011), (r.uniform(-14, 14), r.uniform(-14, 14), 0), .0135, r.choice(('#c9a24a', '#c9a24a', '#b9bcc0')))
x, y, z = q(-1); pp = paper('rollo', '#eadcb8')
for i, (dy, dz) in enumerate(((-.017, .012), (.014, .013), (-.001, .034))): cyl(.0125, .115, (x - .0575, y + dy, z + .01 + dz - .006), pp, (0, 90, 0)); box((.006, .027, .027), (x, y + dy, z + .01 + dz - .006), plain('cinta', '#8a1420', .4), bev=.012)
f_ = sheet(doc([('g', .04), ('t', 'ESTADO DE GASTOS', .085, 'serifb'), ('t', 'Y HONORARIOS', .085, 'serifb'), ('g', .03), ('row', ['Estudio', '· · ·'], 0, .04), ('row', ['Demanda', '· · ·'], 0, .04), ('row', ['Audiencias', '· · ·'], 0, .04), ('l',), ('row', ['TOTAL', 'RD$'], 1, .045), ('s', ['Abogada', 'Cliente'])], 1100, 1400), .2, .255, (-.42, .07, .124), (77, 0, 12), .004, .0012); box((.206, .02, .26), (-.418, .083, .128), leather('pf', '#5a1a1c'), (R_(-13), 0, R_(12)), .003)
leo((.36, .03, 0), .092, -30, (-.55, .3))
ground(tex('leafy_grass', 1.8, '2k', tint='#a9c96a'), (60, 50), 27, .06).location.z = -1.0; casita((-2.8, 13, -1), 10, wall='#e98f7a'); palma((.9, 12, -1), 7, 1, 4); palma((3.6, 16, -1), 9, 1, 8); platano((1.8, 7.5, -1), 1.3, 3); platano((-.7, 7, -1), 1.25, 5); mountains(400, 170, 6, far=.45)
sky('kloofendal_48d_partly_cloudy_puresky', .7, 60); sun(29, 144, 6.5, .5, (1, .84, .6)); area((-1.3, -1.5, 1.2), (0, .05, .15), 1.0, 18, (1, .93, .84)); area((1.4, -1.0, 1.0), (.1, .1, .1), .8, 8, (.9, .95, 1))
camera((-.03, -1.2, .3), (-.03, .05, .205), 38, 3.2, (0, .02, .2)); EXP = .15
