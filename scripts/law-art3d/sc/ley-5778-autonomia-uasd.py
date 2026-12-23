from x_e import *
# mid-morning on the public campus: books and a mortarboard on a concrete bench, the long shaded building behind
cc = tex('terrazzo_tiles', 1.4, '2k', tint='#f3e9d8'); box((3.4, .5, .09), (0, .1, -.045), cc, bev=.012)
T = [('Sociología', '#1f4a6a', .19, .26, .038, 5), ('Contabilidad', '#7a2a22', .185, .25, .03, -8), ('Derecho Romano', '#2f5a3c', .18, .245, .034, 3), ('Anatomía', '#c08a2a', .17, .235, .026, -14)]; z = 0
for t, c, w, h, k, a in T: book(t, (-.2, .1, z), a, w, h, k, c, '#efe2c0'); lomo_ = None; z += k + .0004
birrete((-.2, .1, z), 12, 1.0)
def pg(tt, sd): return mano(900, 1250, [(tt, 0, '#8a1f2a', 1.15)] + [(x, 2 + i, '#1c2f6e', .95) for i, x in enumerate(('La universidad se gobierna', 'a sí misma: profesores,', 'estudiantes y egresados', 'eligen a sus autoridades.', '', 'Recinto = Ciudad', 'Universitaria', '', 'Preguntar en clase:', '¿qué es el Claustro?'))], seed=sd)
abierto((.17, .0, 0), 9, pg('Autonomía', 2), mano(900, 1250, [('Historia', 0, '#8a1f2a', 1.15), ('Ley 5778', 2, '#1c2f6e', 1), ('sobre la autonomía', 3, '#1c2f6e', .95)], seed=5), .135, .19, .012, '#2f6f73'); boli((.26, -.045, .014), 65, '#1b3a8a')
leo((.42, .14, 0), .1, -34, (-.55, -.1))
def g():
    ground(tex('leafy_grass', 1.8, '2k', tint='#a9c96a'), (120, 80), 38, .06); box((60, 3, .08), (0, 5.2, .0), tex('concrete_pavers' if False else 'hexagonal_concrete_paving', 1.6, '2k'), bev=.01); cesped((-5, 5, 1.2, 3.5), (), 120, .07)
    wh = tex('white_plaster_02', 3, '2k', tint='#f4ecd9'); dk = plain('vidr', '#22333c', .1, Coat_Weight=.7)
    for k in range(3):
        z = .5 + k * 3.3; box((46, 9, .3), (4, 25, z), wh, bev=.02); box((45, .2, 2.8), (4, 22.6, z + 1.6), dk, bev=0)
        for i in range(56): box((.12, .85, 2.95), (-18.4 + i * .815, 20.9, z + 1.62), wh, bev=0)
        box((46, .12, .2), (4, 20.6, z + 1.6), wh, bev=0)
    box((46.4, 9.4, .4), (4, 25, 10.4), wh, bev=.02)
    palma((-6.4, 15, 0), 8.5, 1, 2); palma((.6, 17, 0), 8, 1, 5, 2); palma((5.6, 15.5, 0), 8.5, 1, 8, -2); palma((11, 15, 0), 9, 1, 13); arbol((3.0, 12.5, 0), 4.2, 2.5, 8, FLAMBOYAN, .9); model('shrub_02', (-3.6, 8, 0), 0, 1.1)
    box((3.1, .3, .95), (-1.2, 6.6, .47), wh, bev=.02); letrero([('CIUDAD UNIVERSITARIA', .5, .5, '#174a5a')], 2.8, .4, (-1.2, 6.43, .62), 0, '#efe6d2', frame=None)
debajo(.47, g)
sky('kloofendal_48d_partly_cloudy_puresky', .45, 30); sun(36, -58, 5.6, .6, (1, .9, .74)); sombra_palma((-1.6, -.7, 1.7), (0, 25, 10), .7)
camera((.0, -1.12, .27), (.06, .15, .195), 36, 6, (.05, .05, .1)); EXP = 0
