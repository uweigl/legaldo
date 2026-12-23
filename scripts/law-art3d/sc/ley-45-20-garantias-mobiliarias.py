from x_c import *
mesa(2.4, .8, 'wood_table_worn', '#ffe0b8', .85, th=.07); piso('concrete_floor_worn_02', s=2)
zz = tex('corrugated_iron_02', 1.6, '2k'); [zinc(1.3, 2.6, (x, 1.5, .55), (math.pi / 2, 0, 0), tint='#ffffff') for x in (-1.32, )]; zinc(1.1, 2.6, (1.62, 1.5, .55), (math.pi / 2, 0, 0), tint='#ffffff')
m = paint('mtal', '#2f7f9a', .5, .45, 1, .12); [box((.1, .1, 2.6), (x, 1.46, .5), m) for x in (-.66, 1.06)]; box((1.8, .1, .1), (.2, 1.46, 1.42), m)
pon('drill_press_01', (.42, .14, 0), -30, .84); pon('metal_toolbox', (-.45, .14, 0), 14, .95); pon('Drill_01', (-.08, -.12, 0), 214, 1.05); pon('hand_plane_no4', (.13, -.16, 0), 60, .8)
def tag(t, w=.17):
    def f():
        im = Image.open(words(900, 420, [(t, .52, 'sans', .235, '#8c1c1c', .54)], '#f3dcaa', frame=None)); ImageDraw.Draw(im).ellipse((35, 185, 85, 235), fill='#5a4326', outline='#8a6a3a', width=8); sheet(guarda(im), w, w * .467, (0, 0, 0), (90, 0, 0), .02, thick=.001)
    return f
grp(tag('EN GARANTÍA'), (.33, -.09, .2), -8, 1.1, (-8, 0)); tubo([(.25, -.09, .215), (.29, -.03, .29), (.36, .02, .33)], .0013, col('hilo', '#e8dcc0', .9))
grp(tag('EN GARANTÍA', .13), (-.47, -.075, .1), 12, 1, (-6, 0)); tubo([(-.53, -.08, .11), (-.51, -.06, .17), (-.47, -.04, .2)], .0013, col('hilo', '#e8dcc0', .9))
leo((.12, .24, 0), .08, 30, (.4, -.1))
debajo(.9, casita, (-1.2, 12, 0), 12, 6, 4.5, 2.7, '#f0c46a', gallery=1.6); patio(-.9, 13, 3.5); fondo('kloofendal_48d_partly_cloudy_puresky', .4, .7); sun(29, -50, 4.4, .6, (1, .84, .6)); area((1.2, -1.4, 1.6), (0, .1, .1), 1.4, 14, (1, .92, .8))
camera((.0, -1.3, .52), (.02, .1, .23), 37, 3.2, (.1, -.03, .15)); EXP = .1
