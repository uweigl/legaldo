from x_e import *
# opening morning of a family company: a ribbon across the new shop door, two sets of keys, one name over it
W = paint('p479', '#f0c24e', .62, .45, .8, .2, '#d9c79a'); tr = paint('t479', '#f4eedd', .5, .4, 1.2, .15, '#a18f70'); dr = paint('d479', '#1f6d8a', .5, .4, 1.3, .15, '#a88a5a')
box((9, 2.6, .16), (0, .2, -.08), tex('concrete_pavement', 2.2, '2k'), bev=.02); tablas_pared(-4, 4, 1.4, 0, 3.6, W, ((-.68, .68, 0, 2.2), (-2.5, -1.2, .85, 2.1), (1.2, 2.5, .85, 2.1)))
for s in (-1, 1): box((.12, .12, 2.3), (s * .74, 1.37, 1.15), tr); persiana(.62, 2.14, (s * .98, 1.12, 1.08), dr, R_(-s * 62)) if False else persiana(.62, 2.14, (s * 1.02, 1.3, 1.08), dr, R_(-s * 8))
box((1.62, .12, .13), (0, 1.37, 2.3), tr)
letrero([('COLMADO LA UNIÓN', .42, .42, '#f7f1e2'), ('S. R. L.', .8, .24, '#f2cf6a')], 2.5, .56, (0, 1.3, 2.66), 0, '#1f4a6a', frame='#f2cf6a')
box((5, 4, .05), (0, 3.5, -.0), tex('worn_tile_floor', 1.5, '2k'), bev=0); m = tex('oak_veneer_05', .9, '2k', tint='#d9b083'); box((4.5, .06, 3), (0, 4.4, 1.5), paint('in479', '#cfe0cf', .8, .3), bev=0); r = random.Random(2)
for z in (.55, 1.0, 1.45, 1.9): box((3.2, .32, .03), (0, 4.15, z), m)
LA = ['#b8322a', '#d9a21c', '#2f6d4a', '#1f6d8a', '#d9702c', '#efe6d2']
for z in (.565, 1.015, 1.465):
    x = -1.4
    while x < 1.4: c = r.choice(LA); n = r.randint(2, 5); [cyl(.042, .115, (x + k * .09, 4.08, z), paint('la' + c, c, .35, .15, 8, .04), bev=.004) for k in range(n)]; x += n * .09 + .05
box((1.5, .5, .95), (0, 2.75, .475), m, bev=.01); area((0, 2.6, 2.7), (0, 3.4, .8), 1, 110, (1, .87, .66))
ro = NT('raso').set(Base_Color=srgb('#b0141f'), Roughness=.35, Sheen_Weight=.7, Specular_IOR_Level=.6).mat
malla(lambda a, b: (-.74 + a * 1.48, 1.22 + .012 * math.sin(a * 22), 1.0 - .07 * math.sin(math.pi * a) + (b - .5) * .085), 60, 4, ro, .0015)
def lazo(s): malla(lambda a, b: (s * (.02 + .17 * math.sin(math.pi * a) ** .9 * (.55 + .45 * a)), 1.19 - .045 * math.sin(2 * math.pi * a), .93 + .075 * math.sin(math.pi * 2 * a) * 1.0 + .01 + (b - .5) * .0 + 0), 40, 2, ro)
def cinta(P, w=.07): 
    n = len(P) - 1
    def f(u, v): t = u * n; i = min(n - 1, int(t)); k = t - i; p = Vector(P[i]).lerp(Vector(P[i + 1]), k); return (p.x, p.y + (v - .5) * w, p.z)
    return malla(f, 40, 3, ro, .0015)
for s in (-1, 1): cinta([(s * .19 * math.sin(math.pi * t) * (1 if t < 1 else 1) * (.5 + .5 * math.sin(math.pi * t)), 1.16, .93 + s * 0 + .085 * math.sin(2 * math.pi * t + .5)) for t in [k / 24 for k in range(25)]]); malla(lambda a, b: (s * (.02 + .1 * a) + (b - .5) * .07, 1.17 - .02 * math.sin(a * 5), .92 - .32 * a), 20, 3, ro, .0015)
ball(.034, (0, 1.14, .935), ro, (1.1, .9, 1))
t = model('painted_wooden_stool', (.42, .35, 0), 14, 1); h = .565; [persiana(1.28, 1.24, (s_ * 1.85, 1.37, 1.475), dr) for s_ in (-1, 1)]; h = alt(.42, .35, 1) + .001; k1 = llavero((.34, .29, h), 200, 3, 'Socio', '#1f6d8a', s=1.5); k2 = llavero((.48, .36, h), -10, 3, 'Socia', '#b5533c', s=1.5)
leo((-.42, .55, 0), .18, 22, (.45, .15)); model('potted_plant_02', (-1.45, 1.0, 0), 20, 1.0); model('potted_plant_02', (1.55, 1.0, 0), 200, 1.0)
sky('kloofendal_48d_partly_cloudy_puresky', .5, 200); sun(29, -38, 5.2, .6, (1, .87, .66)); sombra_palma((-2.6, -2.2, 3.0), (0, 20, 30), 1.1); area((1.5, -2.4, 1.8), (0, 1, .8), 1.4, 40, (1, .96, .9))
camera((.5, -3.1, 1.25), (-.0, 1.0, 1.37), 29, 5, (.0, .6, .6)); EXP = -.05
