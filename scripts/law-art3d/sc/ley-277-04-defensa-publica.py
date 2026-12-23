from x_c import *
pisom(0, c=('#efe3c8', '#5a6f7a', '#a8503a', '#cfa858'), estilo=1); tablas(1.7, '#a9d8c8', -3.4, 3.4, 0, 3.0, win=((-.62, 1.62, 1.0, .85, None),), puerta=((.92, .95, 2.1, None),), marco_='#f4ecd8')
[lathe([(.011, 0), (.011, .85)], (-1.02 + i * .16, 1.7, 1.195), col('hierro', '#3a3f42', .5, .8), 16) for i in range(6)]
def hoja_p(): persiana(.94, 2.08, (-.47, 0, 1.045), paint('hojP', '#c8553d', .5, .4, 1.2, .1, '#8d7a58'), 0, 35)
grp(hoja_p, (.45, 1.64, 0), 62)
pon('wooden_table_02', (-.3, .42, 0), 4, .95); T = .75
pon('painted_wooden_chair_02', (-1.12, .55, 0), 78, .8); pon('painted_wooden_chair_02', (.62, .62, 0), -66, .8)
carpeta((-.42, .28, T), 12, '#cf9a5c', .25, .33, 'DEFENSA PÚBLICA', papeles=11); box((.254, .02, .0012), (-.42, .25, T + .0195), col('cinta2', '#a3261c', .6), (0, 0, rad(12)), 0)
sheet(hoja(900, 1200, [('Sus derechos', .12, 'serifi', .075, '#1f3f5f')], 6, y0=.2, y1=.92, rows=8, seed=4), .2, .27, (-.1, .22, T + .001), (0, 0, -12), .02); boligrafo((-.12, .2, T + .004), 50)
leo((.02, .5, T), .13, -30, (-.35, -.35))
patio(-.2, 10, 5); fondo('kloofendal_48d_partly_cloudy_puresky', .4, .75); sun(33, 24, 4.2, .6, (1, .86, .64)); area((-1.8, -1.6, 2.2), (0, .4, .9), 1.6, 40, (1, .95, .87)); 
camera((-.08, -1.45, 1.3), (-.06, .8, 1.02), 35, 4, (-.1, .4, .9)); EXP = .1
