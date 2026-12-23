from x_b import *
# a consular counter that smells of home: the window sign, the bell, a power of attorney, coffee; the palms of the island outside
mesa('wood_table_001', 1.9, .95, .9, '#ffd9ae', y=.1)
pared('#b9e0d4', .58, (-3, 3), hole=(-.42, .62, 1.25, 1.0), shut=None, z=(-.76, 2.0))
mountains(700, 300, 5, far=.5)
sign('CONSULADO', .46, .13, (.42, .4, .085), -8, bg='#f6edd6', ink='#14407a', frame='#b5533c', size_=.5)
carpeta('PODER', (-.12, -.1, 0), 10, '#c9a566', sub='Para firmar en Santo Domingo')
papel([('PODER ESPECIAL', .1, 'serifb', .05), ('~', .2, 'x', .018, '#66707c', .5, 13), ('Firma', .9, 'serifi', .026)], (.17, -.12, .003), -7, curl=.012)
pick('stationery_supplies', 'pen_blue', (.31, -.15, .005), -60)
timbre((.42, .12, 0), 1.0)
sello((-.36, -.12, 0), 20)
taza((-.4, .1, 0), 40)
leo((-.04, .22, 0), .105, 4, (0, -.4))
casa = casita((-5.4, 21, -3.2), 12, wall='#e6b45a', roof='#cfd3d3'); palma((-1.7, 16, -3), 7.0, 1, 3, 4); palma((1.0, 18, -3), 8, 1, 8, -5); platano((-2.3, 6, -2), 1.1, 3)
tierra('leafy_grass', 1.6, '#a9c95c', (80, 60), 30, z=-2.2); hd('kloofendal_48d_partly_cloudy_puresky', .4, .7)
sun(32, -146, 4.4, .8, (1, .88, .7)); area((-.9, -1.6, 1.4), (0, .1, 0), 1.4, 18, (1, .93, .84))
camera((0, -1.2, .52), (.0, .12, .17), 40, 4, (0, -.02, .06)); EXP = .55
