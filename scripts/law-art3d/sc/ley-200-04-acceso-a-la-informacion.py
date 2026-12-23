from x_e import *
# the archive of a town hall opened to the light: one box down from the shelf, its folders fanned out, a magnifying glass
tabla(tex('ash_veneer', 1.1, '2k', tint='#f3dcb4'), 2.5, .85, .045, y=.1, bev=.01)
N = [['Presupuesto'], ['Obras'], ['Actas'], ['Contratos'], ['Compras'], ['Caminos'], ['Nóminas'], ['Permisos']]; r = random.Random(7); n = 0; S_ = paint('est', '#3f7f86', .5, .5, 2, .1, '#a08a6a')
def g():
    global n
    box((8, 6, .1), (0, 2, -.05), tex('old_mosaic_floor', 1.3, '2k'), bev=0); ventana_patio(2.7, -.95, 1.0, 1.4, 1.35, '#f0d08a', '#f4eedd', '#2f7f7c')
    for k, z in enumerate((.35, .75, 1.15, 1.55, 1.95)):
        box((2.0, .44, .02), (1.35, 2.4, z - .01), S_)
        for i in range(5): n += 1; caja(.56 + i * .395 + r.uniform(-.012, .012), 2.38 + r.uniform(-.02, .03), z, N[(n * 3) % 8], r.uniform(-3, 3), .34, .29, .4, r.choice(('#c9a878', '#bf9a68', '#d3b588')))
    for x in (.34, 2.36):
        for y in (2.2, 2.6): box((.035, .035, 2.3), (x, y, 1.15), S_)
n = 0; debajo(.8, g)
def ab():
    m = paint('carton#c9a878', '#c9a878', .85, .2, 3, .15, '#8f744c')
    for s in (-1, 1): box((.32, .006, .2), (0, s * .19, .1), m, bev=.001); box((.006, .38, .2), (s * .157, 0, .1), m, bev=.001)
    box((.32, .38, .006), (0, 0, .003), m, bev=0); q = random.Random(1)
    for i in range(13): box((.29, .003, .23), (q.uniform(-.004, .004), -.16 + i * .025, .13 + q.uniform(-.008, .012)), paper('fo%d' % (i % 4), ('#d9b877', '#e4cf9a', '#c9d3b0', '#d8a98a')[i % 4]), (R_(-7 - q.uniform(0, 5)), 0, 0), .0008)
    for i in (2, 5, 8): sheet(words(420, 160, [(('Camino', 'Puente', 'Escuela')[i // 3], .5, 'sansb' if False else 'sans', .6)], '#f4eedd', '#22304a', '#8f2f22'), .085, .032, (-.09 + (i // 3) * .09, -.163 + i * .025 - .018, .262), (83, 0, 0), n=2)
    sheet(words(700, 420, [('Obras', .32, 'serifb', .27), ('municipales', .68, 'serifb', .24)], '#f4eedd', '#22304a', '#6b5f4c'), .2, .12, (0, -.1938, .1), (90, 0, 0), n=2)
grupo(ab, (-.24, .06, 0), 12); 
hoja([('g', .02), ('t', 'SOLICITUD DE', .08, 'sansb', '#12397c'), ('t', 'INFORMACIÓN', .09, 'sansb', '#12397c'), ('g', .02), ('f', 'Pide:', 'plano del camino', .04), ('f', 'Plazo:', '15 días hábiles', .04), ('p', 5, .022), ('p', 4, .022), ('g', .02), ('s', ['Solicitante', 'Recibido'])], (.13, -.1, .001), -8, curl=.02)
model('magnifying_glass_01', (.36, -.08, .012), 0, .8, tilt=(-88, 0)); leo((.27, .17, 0), .095, -26, (-.5, -.4))
sky('kloofendal_48d_partly_cloudy_puresky', .8, 60); sun(30, 146, 5, .6, (1, .86, .64)); area((-1.3, -1.1, 1.3), (0, .1, .1), .8, 24, (1, .93, .83)); area((1.0, 1.0, 1.6), (1.3, 2.4, .3), .8, 34, (1, .93, .82)); area((1.3, -1, 1.1), (.2, .1, .1), .8, 7, (.95, .97, 1))
camera((-.02, -1.05, .36), (-.01, .1, .15), 38, 3.2, (.05, -.02, .1)); EXP = -.1
