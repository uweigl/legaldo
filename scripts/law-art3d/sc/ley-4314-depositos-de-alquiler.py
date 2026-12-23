from x_a import *
# an empty rented flat on moving day
box((7, 6, .05), (0, 1.5, -.025), mosaico('#e9dcc0', '#4f7f6a', '#b5533c', '#d9a54a'), bev=0)
muro(tex('painted_plaster_wall', 2.4, '2k', tint='#cfe6dc'), 7, 3, 3.2, 0, 0, .15, [(.95, 1.05, .95, 2.1), (-1.2, 1.55, 1.2, 1.3)]); ventana(-1.2, 1.55, 1.2, 1.3, 3.2, 0, '#f3ecdc', (1, 1), 62, shut='#e9dcc0')
fr = paint('marcop', '#f3ecdc', .5, .4, 1, .12, '#9a7f58'); dm = paint('puertaa', '#b5533c', .45, .4, 1, .12, '#7a5a3a')
for s in (-1, 1): box((.1, .2, 2.15), (.95 + s * .52, 3.17, 1.07), fr)
box((1.14, .2, .1), (.95, 3.17, 2.15), fr)
def hoja(): 
    box((.92, .045, 2.08), (.46, 0, 1.04), dm); [box((.62, .02, h), (.46, -.028, z), dm, bev=.008) for z, h in ((.55, .75), (1.5, .8))]; ball(.032, (.84, -.06, 1.02), plain('latón', '#b98a3a', .24, 1))
grupo(hoja, (.49, 3.12, .0), -62 + 180 + 62 - 128 if False else -70)
posar(model('cardboard_box_01', (0, 0, 0), -82, 1.75), .1, 1.05); T = suelo_en(.1, 1.0) + .002
posar(model('cardboard_box_01', (0, 0, 0), -24, 1.35), -1.25, 1.9); posar(model('cardboard_box_01', (0, 0, 0), 16, 1.05), -1.2, 1.9); posar(model('potted_plant_04', (0, 0, 0), 0, 2.0), 1.75, 2.6)
P = nota(1000, 1300, [('RECIBO', .13, 'serifb', .13), ('Depósito de alquiler', .245, 'serifi', .066), ('~', .34, 'x', .015, '#5a5348', .5, 7), ('Se devuelve al entregar', .64, 'sans', .042, '#2f6a2a'), ('la casa en buen estado', .7, 'sans', .042, '#2f6a2a'), ('~', .82, 'x', .015, '#5a5348', .3, 2)], '#f7f2e4', '#22304f', '#22304f', 2)
def sobre_(o, x, y): o.location.z = suelo_en(x, y) + .004; return o
sobre_(sheet(P, .2159, .28, (-.1, .93, T), (0, 0, 10), .02), -.1, .93); sobre_(llavero((.12, .86, T), 25, 3, 'CASA', '#b5533c', 1.7), .12, .86)
zl = suelo_en(.31, 1.1); leo((.31, 1.1, zl - .002), .085, -34, (-.4, -.6))
fondo('suburban_garden', .3, 1.2); area((-1.2, 3.6, 1.7), (0, 1, .4), 1.0, 26, (.96, .98, 1)); area((1.6, -1.2, 2.2), (0, 1.4, .5), 1.6, 40, (1, .93, .84)); sol_ventana(34, -56, 5, (.0, 1.1, .45), 1.1, .9, (1, 1), 2.2, .5, (1, .85, .62))
camera((.12, -.62, 1.22), (.06, 1.3, .66), 35, 3.6, (.02, .95, T)); EXP = .25
