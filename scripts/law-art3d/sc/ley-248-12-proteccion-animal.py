from x_d import *
# shade on the gallery: a rescued street dog asleep on its mat, water at hand
box((5, 3.2, .06), (0, .1, -.03), tex('old_mosaic_floor', 1.4, '2k'), bev=0)
pl = tex('distressed_painted_planks', 1.5, '2k', tint='#f0c25a')
for k in range(12): box((5, .024, .152), (0, 1.25, .075 + k * .15), pl, (math.radians(-5), 0, 0), .003)
box((5, .04, .16), (0, 1.2, .08), paint('rodapie', '#2f7f86', .5, .4), bev=.004)
dr = paint('puerta-p', '#2f7f86', .5, .4, 1, .12, '#7a5a3a'); persiana(.55, 2, (.95, 1.17, 1.03), dr); persiana(.55, 2, (1.52, 1.17, 1.03), dr); [box((.1, .1, 2.2), (x, 1.2, 1.1), paint('marco', '#f3efe2', .5, .35)) for x in (.61, 1.86)]
cojin(.84, .66, .055, tela('colcha', '#c8553d', .5, .95, .8, 900, .5), (-.02, .03, 0), 4, .22, .007, 6, 3)
perro_dormido((-.03, .05, .046), 6, 1.12)
def plato(col, dentro, txt=None):
    m = plain('pl' + col, col, .25, Coat_Weight=.6); lathe([(0, .004), (.075, .003), (.092, .0), (.09, .012), (.082, .05), (.084, .054), (.079, .055), (.072, .02), (0, .014)], (0, 0, 0), m, 72)
    if dentro == 'agua': a = NT('agua-p'); a.set(Base_Color=srgb('#cfe3e4'), Roughness=.02, Transmission_Weight=.8, IOR=1.33); lathe([(0, .042), (.0775, .042)], (0, 0, 0), a.mat, 72)
    else:
        r = random.Random(5); g = plain('croqueta', '#8a5426', .8)
        for i in range(150): a = r.uniform(0, 6.28); q = .066 * math.sqrt(r.random()); ball(.0075, (q * math.cos(a), q * math.sin(a), .034 + .02 * (1 - (q / .066) ** 2) * r.random() + .008), g, (1, 1, .55), (r.uniform(-.6, .6), r.uniform(-.6, .6), 0), 2)
    if txt:
        p = words(1400, 300, [(txt, .5, 'sans', .72, '#ffffff')], col, '#fff'); n = 40; v = []; F = []; uv = []; A_ = 1.7
        for i in range(n + 1):
            a = -math.pi / 2 - A_ / 2 + A_ * i / n
            for z, rr in ((.014, .0905), (.046, .0842)): v.append((rr * math.cos(a), rr * math.sin(a), z)); uv.append((i / n, 0 if z < .02 else 1))
            if i: b = 2 * i; F.append((b - 2, b, b + 1, b - 1))
        o = mesh('nom', v, F, picmat(p, .3), sm=True); U = o.data.uv_layers.new()
        for l in o.data.loops: U.data[l.index].uv = uv[l.vertex_index]
grp('agua', lambda: plato('#1f6fb2', 'agua', 'CANELO'), (.36, -.36, 0), -8, 1.12); grp('comida', lambda: plato('#d9e0dc', 'comida'), (.6, -.16, 0), 0, 1.08)
sheet(words(900, 640, [('TARJETA DE VACUNAS', .16, 'sans', .1, '#1f7a5a'), ('Canelo', .42, 'serifi', .18, '#23407f'), ('~', .64, 'x', .025, '#7a8a90', .5, 4)], '#eef4ea', '#1f7a5a', '#1f7a5a'), .16, .114, (-.3, -.42, .003), (0, 0, 14), .01)
leo((.45, .24, 0), .118, -38, (-.5, -.4))
model('potted_plant_02', (-.95, .85, 0), 40, 1.1)
ojo('qwantani_late_afternoon_puresky', .3, .6); sun(38, 38, 4.4, .7, (1, .86, .66)); C.hojas_sombra((.3, .9, .6), 38, 38, 4, 1.0, 5, 3); area((-1.4, -1.5, 1.4), (0, 0, .1), 1.2, 12, (.95, .97, 1))
camera((.14, -1.72, .8), (.06, .06, .13), 43, 3.2, (-.12, -.1, .1)); EXP = .1
