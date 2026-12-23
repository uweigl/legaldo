from x_e import *
# the judge's bench in a small-town court: the new code beside the worn one it replaced, the gavel at rest
tabla(tex('american_walnut_veneer', .9, '2k', tint='#f0c49a'), 2.1, .85, .05, y=.08, bev=.01)
book(['CÓDIGO', 'PENAL'], (-.09, -.05, 0), -12, .185, .26, .042, '#10284f', '#e0b95c', ['Ley 74-25', '', 'República Dominicana'])
book(['Código', 'Penal'], (-.25, .24, 0), 21, .16, .23, .05, '#5a3a22', '#8f7038', ['1884']); mazo((.17, -.05, 0), 60, 1.15)
hoja([('t', 'SENTENCIA', .06), ('p', 7, .018), ('p', 7, .018), ('p', 7, .018), ('s', ['Juez', 'Secretaria'])], (.44, .16, .001), -16, curl=.03); boli((.36, .02, 0), 118, '#1a1c20')
leo((.16, .25, 0), .095, -18, (-.3, -.5))
def g():
    box((12, 8, .1), (2, 3, -.05), tex('old_mosaic_floor', 1.3, '2k'), bev=0); ventana_patio(4.2, 2.75, .85, 1.7, 1.75, '#f0d29a', '#f4eedd', '#2f7f7c', 16)
    z = paint('zoc', '#2f7f7c', .55, .45, 1.2, .15, '#c9bb98'); box((16, .05, .8), (0, 4.1, .4), z, bev=0)
    for x in (.9, 2.9): model('painted_wooden_bench', (x, 2.9, 0), 180, 1.1)
debajo(.95, g)
sky('kloofendal_48d_partly_cloudy_puresky', .5, 100); area((1.7, .75, 1.35), (0, 0, 0), .16, 62, (1, .84, .6)); celosia_sombra((.95, .42, .78), (0, 0, 0), 1.0, .95, 6, .62); area((-1.4, -1.1, 1.3), (0, .1, .1), 1.1, 9, (.9, .93, 1)); area((1.6, 2, 2.6), (2.4, 4.2, .9), 1.4, 110, (1, .92, .78))
camera((-.56, -.82, .3), (.03, .1, .1), 45, 3, (-.02, .02, .08)); EXP = .1
