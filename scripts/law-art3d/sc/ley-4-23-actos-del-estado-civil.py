from x_e import *
# a birth declared in time: the certificate, a knitted cap, a rattle and a duck on a pale blue table by the window
tablones(paint('mesacel', '#5fa3ad', .5, .5, 1.4, .3, '#c8a878'), 1.8, .85, 5, y=.1, th=.035)
bd = Image.open(doc([('g', .03), ('t', 'ACTA DE NACIMIENTO', .06, 'serifb', '#174a5a'), ('t', 'Registro del Estado Civil', .034, 'serifi'), ('g', .015), ('f', 'Nombre:', 'Yulissa', .031), ('f', 'Madre:', 'Altagracia', .031), ('f', 'Padre:', 'Ramón', .031), ('f', 'Lugar:', 'San Juan de la Maguana', .031), ('g', .01), ('p', 5, .0185), ('g', .02), ('s', ['Declarante', 'Oficial del Estado Civil'])], 1250, 1500, '#eef0e4')); d = ImageDraw.Draw(bd); [d.rectangle((30 + k, 30 + k, 1220 - k, 1470 - k), outline='#5f9aa5', width=4) for k in (0, 14, 34)]
sheet(guarda(bd), .225, .27, (-.02, -.09, .001), (0, 0, 7), .02)
model('rubber_duck_toy', (.225, .02, 0), 25, .42); boli((.13, -.17, 0), 70, '#b5533c')
def son():
    c = plain('sonaj', '#f2c14e', .3, Coat_Weight=.4); lathe([(0, 0), (.006, .002), (.0075, .02), (.006, .07), (.007, .075), (0, .076)], (0, 0, 0), wood('mad', '#b98a54', '#d9ae78', '#ecc896', .4, 2, 5), 32); ball(.024, (0, 0, .097), plain('sonr', '#e2705a', .3, Coat_Weight=.4)); torus(.0242, .0035, (0, 0, .097), c)
s = grupo(son); s.rotation_euler = (0, R_(78), R_(30)); s.location = (-.3, -.1, .008)
def gorro():
    k = NT('punto'); w = k.n('ShaderNodeTexWave', bands_direction='Z'); w.inputs['Scale'].default_value = 34; w.inputs['Distortion'].default_value = 1.2; k.l(k.map(), w.inputs[0]); v = k.n('ShaderNodeTexWave', bands_direction='X'); v.inputs['Scale'].default_value = 60; k.l(k.map(), v.inputs[0]); a = k.n('ShaderNodeMath', operation='ADD'); k.l(w.outputs[1], a.inputs[0]); k.l(v.outputs[1], a.inputs[1]); k.set(Base_Color=srgb('#f3e7cf'), Roughness=.95, Sheen_Weight=.6); k.bump(a.outputs[0], .7, .0025)
    lathe([(.0, .083), (.02, .081), (.045, .066), (.058, .04), (.0605, .02), (.0605, .019), (.0655, .018), (.0665, .008), (.064, .001), (.058, .002)], (0, 0, 0), k.mat, 96); r = random.Random(1); q = plain('pompón', '#7fc0c9', .95, Sheen_Weight=.8); [ball(.0085, Vector((0, 0, .094)) + Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))).normalized() * .01, q, (1, 1, 1), sub=2) for _ in range(40)]
grupo(gorro, (-.29, .09, 0), 0, 1.1, (-9, 6))
sello((.33, -.12, 0), -25, '#5a2a14'); model('potted_plant_04', (-.48, .2, 0), 0, .8)
leo((-.1, .22, 0), .092, 28, (.55, -.4))
def g():
    box((8, 6, .1), (0, 2, -.05), tex('old_mosaic_floor', 1.3, '2k'), bev=0); ventana_patio(2.2, .35, .85, 1.7, 1.35, '#f3c9a0', '#f4eedd', '#4f9a8a')
debajo(.76, g)
sky('kloofendal_48d_partly_cloudy_puresky', .75, 60); sun(30, 146, 5, .6, (1, .87, .66)); area((-1.3, .3, 1.15), (0, 0, 0), .5, 26, (1, .9, .74)); area((.8, -1.2, 1.1), (0, .1, .1), 1, 3, (.95, .97, 1)); sombra_palma((-1.2, .7, .9), (0, 30, -20), .45)
camera((.02, -.98, .38), (.0, .1, .135), 39, 3.4, (0, .02, .06)); EXP = 0
