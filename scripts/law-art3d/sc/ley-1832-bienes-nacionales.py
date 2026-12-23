from x_a import *
# an old closed house of the State: sign, keys on a nail, Leo on the step
pared_tablas('#e2b45c', 8, 3.4, 1.6, .3, [(.55, 1.05, 1.0, 2.1), (-1.55, 1.5, 1.0, 1.2)], wear=.75); puerta(.55, 1.6, 1.0, 2.1, '#2f7f73', 0, .3, '#f3ecdc', True); ventana(-1.55, 1.5, 1.0, 1.2, 1.6, .3, '#f3ecdc', (0, 0), 0)
for s in (-1, 1): persiana(.5, 1.2, (-1.55 + s * .25, 1.57, 1.8), paint('ph#2f7f73', '#2f7f73', .42, .4, 1, .12, '#7a5a3a'))
box((8, 1.5, .3), (0, .95, .15), tex('floor_pattern_01', 1.2, '2k'), bev=.01); box((8, .06, .3), (0, .19, .149), tex('concrete_wall_006', 1.6, '1k'), bev=.01); box((1.7, .4, .15), (.55, -.05, .075), tex('concrete_wall_006', 1.6, '1k'), bev=.015)
debajo(0, ground, tex('leafy_grass', 1.6, '2k', tint='#a9c95c'), (40, 30), -14.8, .0); cesped((-3, 3, -1.6, .15), [(-.35, 1.45, -1.6, .2)], 200, .11)
box((1.5, 2.6, .03), (.55, -1.5, .012), tex('worn_brick_path', 1.4, '1k') if False else tex('concrete_floor_worn_001', 2, '1k'))
sign(['PROPIEDAD', 'DEL ESTADO'], .78, .44, (-.49, 1.55, 1.78), 2, '#f3ead2', '#1d3557', 'sans', '#1d3557', .66)
sheet(words(1000, 760, [('SE ALQUILA', .3, 'sans', .17, '#b3261e'), ('con contrato', .58, 'serifi', .15), ('firmado', .78, 'serifi', .15)], '#fbf7ea', '#2b2118'), .36, .274, (.78, 1.535, 1.62), (90, 0, 3), .02)
cyl(.004, .03, (-.02, 1.56, 1.36), plain('clavo', '#4a4642', .5, 1), (90, 0, 0)) if False else None
def ll(): torus(.03, .0016, (0, 0, 0), plain('acero', '#c9ccd0', .2, 1), (90, 0, 0)); [setattr(llave((0, 0, 0), 0, c, .06, k), 'rotation_euler', (R_(90), R_(90 + a), 0)) for k, (a, c) in enumerate(((-12, '#c8a052'), (14, '#b9bcc0')))]
e = grupo(ll, (.98, 1.49, 1.28), 0, 2.2)
model('Rockingchair_01', (2.0, 1.1, .3), -28)
for h_ in (-1, ): platano((-4.6, .6, 0), 1.1, 3)
leo((-.1, .6, .3), .125, 34, (.3, .7))
fondo('kloofendal_48d_partly_cloudy_puresky', .5, .85); sun(34, -46, 4.8, .6, (1, .84, .62)); sombra_palma((-3.2, -1.4, 3.4), (0, 15, 30), 1.0)
camera((.4, -2.2, 1.35), (-.05, 1.5, 1.14), 34, 5, (-.2, 1.4, 1.4)); EXP = .1
