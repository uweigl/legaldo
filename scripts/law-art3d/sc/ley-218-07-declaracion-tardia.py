from x_c import *
pisom(0, c=('#f1e6cd', '#3f7f86', '#c8665a', '#e0b354'), estilo=0); tablas(1.0, '#f2a99b', -3, 3, 0, 2.8, win=((-1.05, 1.35, .9, 1.15, None),), puerta=((1.35, .95, 2.1, '#f4ecd8'),))
persiana(.88, 1.13, (-1.05, .99, 1.35), paint('hoj3', '#f4ecd8', .5, .4, 1.2, .1, '#8d7a58'))
pon('Rockingchair_01', (-.02, .3, 0), 16, 1.1); T = .47
cojin((.42, .4, .09), (-.03, .3, T + .03), franjas('manta', ('#fbf6ea', '#6fb7b0', '#fbf6ea', '#fbf6ea'), 14), (3, 0, 16))
P = hoja(1000, 1300, [('ACTA DE', .11, 'serif', .05), ('NACIMIENTO', .19, 'serifb', .075, '#1f3f5f'), ('Declaración tardía', .27, 'serifi', .042, '#a3261c')], 5, y0=.33, y1=.76, rows=6, firma_=True, sello=(.74, .86, .12, '#2a3f8f'), frame='#b08a4a', bg='#fbf5e4', seed=12)
sheet(P, .25, .325, (-.015, .43, T + .235), (72, 0, 16), .02)
patuco((-.1, .19, T + .085), 34, '#f7d27a', 1.25); patuco((.02, .16, T + .083), 6, '#f7d27a', 1.25)
pon('painted_wooden_stool', (.72, .28, 0), 20, 1.0); leo((.72, .28, .567), .11, -38, (-.4, -.2))
pon('potted_plant_02', (-1.2, .5, 0), 0, .95); pon('wicker_basket_01', (-.72, .1, 0), 20, 1.0); cojin((.3, .24, .14), (-.72, .1, .1), franjas('manta2', ('#f7dfae', '#fbf6ea'), 20), (6, 4, 20))
fondo('kloofendal_48d_partly_cloudy_puresky', .5, .7); sun(29, -42, 4.2, .6, (1, .85, .64)); hojas_sombra((-.6, 1, 1.2), 29, -42, 6, 1.6, 6, 3)
camera((.16, -1.75, 1.0), (.1, .3, .68), 38, 3.5, (0, .25, .65)); EXP = .1
