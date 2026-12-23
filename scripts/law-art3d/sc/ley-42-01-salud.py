from x_c import *
mesa(2.2, .7, 'white_planks_clean', None, 1.2); tablas(1.25, '#8fd0c4', -2.6, 2.6, -.8, 2.6, win=((.72, .58, .95, .95, None),), marco_='#f7f3e8')
sign('CLÍNICA RURAL', .78, .18, (-.6, 1.2, .42), 0, '#1f6f7a', '#ffffff', 'sans', None, .6)
wd = paint('blanco', '#f6f1e6', .5, .4, 1, .12, '#a08a66'); box((.8, .18, .03), (-.6, 1.14, .06), wd); [frasco((-.92 + i * .16, 1.12, .075), .045, .125, '#d9dcdc', c, .8) for i, c in enumerate(('#f4f1ea', '#b9743a', '#f4f1ea', '#7fa8b8', '#f1e3c4'))]
estetoscopio((-.12, -.13, 0), 24, '#1f6f8a', 1.25)
def bot():
    pon('medical_box', (0, 0, 0), 180, .8); sheet(words(1200, 700, [('PRIMEROS', .28, 'sans', .22, '#f4f1e6'), ('AUXILIOS', .74, 'sans', .22, '#f4f1e6')], '#1f5f3a'), .2, .115, (.02, -.055, .0795), (0, 0, 0), n=2, thick=.001); [box(s, (.02, .055, .0795), col('cruz', '#f4f1e6', .5), bev=0) for s in ((.075, .022, .002), (.022, .075, .002))]
grp(bot, (.33, .02, 0), -16); leo((.42, .09, .078), .072, -34, (-.45, -.4))
pon('vintage_microscope', (-.46, .1, 0), 36, .95); frasco((-.24, .16, 0), .05, .13, '#d9dcdc', '#f6f3ec', .85)
patio(-.9, 11, 3.6); fondo('kloofendal_48d_partly_cloudy_puresky', .4, .65); sun(32, -46, 4, .6, (1, .89, .72)); area((1.2, -1.4, 1.6), (0, .1, .1), 1.5, 14, (1, .97, .92)); hojas_sombra((-.4, 1, .4), 32, -46, 5, 1.3, 5, 2)
camera((.0, -1.2, .5), (.02, .1, .185), 38, 3.2, (.1, -.0, .1)); EXP = .1
