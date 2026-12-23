from x_c import *
pisom(0, 9, 7, 1, c=('#efe3c8', '#2f6f78', '#b5452f', '#d9a441'), estilo=0); pared(1.35, 0, 3.2, 9, 'plastered_wall', '#fff0c8', 2); box((9, .03, 1.0), (0, 1.34, .5), tex('square_tiles_03', .8, '1k', tint='#bfe3dc'), bev=0); box((9, .05, .05), (0, 1.33, 1.02), wood('zoca', '#3a1c0c', '#6a3a1c', '#8f5a30'), bev=.01)
P = hoja(1350, 1000, [('CERTIFICADO DE', .14, 'serif', .05), ('REGISTRO MERCANTIL', .245, 'serifb', .09, '#1f3f5f'), ('Barbería El Barrio', .43, 'serifi', .075)], tipo=4, y0=.5, y1=.74, frame='#b08a4a', bg='#fbf5e4', sello=(.8, .84, .075, '#a3261c'), firma_=True, seed=2)
marco(P, .6, .445, (-.47, 1.31, 1.52), 0, '#5a3012', .035)
pon('ornate_mirror_01', (.62, 1.32, 1.12), 0, 1.15)
box((1.5, .34, .05), (.62, 1.18, .93), tex('marble_01', .8, '1k', tint='#fff8ee'), bev=.008); box((1.44, .3, .9), (.62, 1.2, .45), tex('wood_planks', 1, '1k', tint='#c98a5a'), bev=.004)
for x, c, h in ((.95, '#2a6f8f', .17), (1.04, '#d9a93f', .2), (1.13, '#8c2f3a', .15)): botella((x, 1.2, .955), c, h, .03, '#f4ecd8', '#d5d5d5', c)
cojin((.3, .2, .05), (.48, 1.17, .98), franjas('toa3', ('#fbf8f0', '#c23a22', '#fbf8f0', '#fbf8f0', '#2a5f9e', '#fbf8f0'), 9)); 
pon('BarberShopChair_01', (-.62, .45, 0), 28, 1.02)
leo((.18, 1.15, .955), .1, -42, (-.5, .3))
sky('kloofendal_48d_partly_cloudy_puresky', .4, 0); ventana((-.2, 1.1, 1.0), 33, 55, 5, (1, .86, .64), w=2.1, h=1.7, gap=.13, blade=0, dist=3, cols=4); area((-2, -1.4, 2.6), (0, 1, 1), 1.8, 70, (1, .95, .88)); area((1.8, -1, 2), (.4, 1, 1), 1, 20, (1, .9, .78))
camera((.25, -1.75, 1.42), (-.1, 1.0, 1.13), 38, 4, (-.1, 1.2, 1.3)); EXP = .35
