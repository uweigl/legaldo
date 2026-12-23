from x_c import *
mesa(2.6, .95, 'walnut_veneer', '#ffe6d0', 1, rough=.32); Y = 1.75; wc = '#f4ead4'; wd = paint('estw', '#f7f0de', .5, .35, 1, .1, '#a18f70')
CL = ('#8c2f2a', '#2f6b5a', '#28548a', '#b9853a', '#7a3a5a', '#c8553d', '#e4d4ac', '#3f8a92')
tablas(Y + .12, '#5cc0b8', -.75, .8, -.76, 2.9, win=((.02, .78, 1.0, 1.25, None),), marco_=wc); pisom(-.76)
for a, b in ((-2.6, -.72), (.76, 2.6)):
    for k, z in enumerate((-.72, -.34, .04, .42, .8, 1.18)): box((b - a, .3, .035), ((a + b) / 2, Y - .02, z), wd, bev=.004); libros(a + .04, b - .04, Y, z + .018, .33, 10 + k + int(a * 7), cols=CL)
    [box((.05, .32, 2.7), (x, Y - .02, .5), wd, bev=.006) for x in (a, b)]; box((b - a, .02, 2.7), ((a + b) / 2, Y + .14, .5), wd, bev=0)
[persiana(.5, 1.23, (.02 + s * .76, Y - .1, .78), paint('hojB', '#2f7f86', .5, .4, 1.2, .1, '#8d7a58'), rad(s * -62), 35) for s in (-1, 1)] if False else None
L = hoja(1000, 1400, [('Título II', .1, 'serif', .036), ('De los derechos', .15, 'serifi', .04)], tipo=26, y0=.18, y1=.94, seed=2, bg='#f3ead4'); R = hoja(1000, 1400, [('Artículo 7', .1, 'serifb', .038)], tipo=28, y0=.13, y1=.94, seed=6, bg='#f5edd8')
libro_abierto(L, R, .21, .3, .028, (-.16, -.12, 0), 8, '#23402f'); mesh('cint', [(-.165, -.27, .03), (-.155, -.27, .03), (-.15, -.32, .003), (-.162, -.32, .003)], [(0, 1, 2, 3)], col('cinta', '#a3261c', .6))
book('Código Civil', (.36, .08, 0), 12, .19, .26, .045, '#7a1c18'); book('Código Penal', (.355, .08, .045), -6, .18, .25, .04, '#1f3f63'); book(['Biblioteca', 'Juris'], (.36, .075, .085), 7, .17, .24, .035, '#23503f')
leo((.35, .08, .12), .076, -32, (-.5, -.45)); pon('potted_plant_04', (-.62, .22, 0), 0, 1.2)
debajo(.76, pon, 'wooden_ladder', (1.28, 1.25, 0), -90, .95) if False else None
patio(-1.1, 4, 5); fondo('kloofendal_48d_partly_cloudy_puresky', .4, .8); sun(30, -44, 4, .6, (1, .85, .62)); area((-1.4, -1.4, 1.7), (0, .1, .1), 1.3, 20, (1, .93, .82)); hojas_sombra((0, 1.5, .5), 30, -44, 6, 1.5, 4, 3)
camera((.02, -1.28, .54), (.03, .2, .235), 35, 3.5, (.08, -.0, .12)); EXP = .15
