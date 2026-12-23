from x_c import *
piso('terrazzo_tiles', 0, 1.6, '#f4ead8', 14, 12, 2, rough=.22); wl = '#ffffff'; pared(2.0, 0, 3.4, 12, 'plastered_wall', wl, 2); box((12, .03, 1.05), (0, 1.99, .52), paint('zoc', '#2f7f86', .5, .3, 1, .1), bev=.004); box((12, .045, .04), (0, 1.98, 1.06), paint('zoc2', '#f4ecd8', .5), bev=.004)
xs = [-1.45, -.83, -.21, .41, 1.03, 1.65, 2.27]
for i, x in enumerate(xs): pon('SchoolChair_01', (x, 1.45, 0), 0 + random.uniform(-4, 4), 1)
def pant():
    box((.95, .06, .42), (0, 0, 0), col('negro', '#15171a', .35), bev=.012)
    sheet(words(1400, 560, [('TURNO', .28, 'sans', .26, '#f3efe2', .27), ('MÓDULO', .28, 'sans', .26, '#f3efe2', .74), ('A07', .68, 'sans', .42, '#ffb43a', .27), ('2', .68, 'sans', .42, '#ffb43a', .74)], '#0d1014'), .9, .37, (0, -.0315, 0), (90, 0, 0), glow=1.6, rough=.3)
grp(pant, (.6, 1.92, 1.58)); sign(['ATENCIÓN AL CIUDADANO'], .95, .16, (-.36, 1.94, 1.5), 0, '#1f5a66', '#f7f1e0', 'sans', None, .56)
pon('potted_plant_01', (-2.05, 1.5, 0), 0, 1.0)
leo((-.21, 1.4, .455), .115, 14, (.1, .1)); 
def tk(): sheet(words(500, 700, [('SU TURNO', .2, 'sans', .1), ('A07', .5, 'sans', .27), ('Gracias por esperar', .8, 'serifi', .07)], '#fbf8ee'), .062, .087, (0, 0, .002), (0, 0, 0), .05)
grp(tk, (.4, 1.36, .463), 12, 1.6)
sheet(hoja(900, 1200, [('SOLICITUD', .1, 'serifb', .06)], 0, y0=.2, rows=9), .216, .28, (1.02, 1.38, .464), (4, 0, 14), .02)
sky('kloofendal_48d_partly_cloudy_puresky', .45, 0); ventana((.1, 1.6, .9), 33, 52, 5, (1, .86, .66), w=2.4, h=1.7, gap=.13, blade=.055, dist=3, cols=3); area((-2, -1.4, 2.8), (0, 1.6, .8), 2, 80, (1, .96, .9))
camera((-1.15, -.9, 1.05), (.12, 1.6, .98), 36, 3.2, (-.21, 1.36, .7)); EXP = .35
