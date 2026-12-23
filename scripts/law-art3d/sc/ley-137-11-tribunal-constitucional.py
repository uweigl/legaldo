from x_e import *
# the courthouse steps when the lights come on: the Constitution, a claim for protection tied with ribbon, tall white columns
st = tex('granite_tile_03' if False else 'marble_01', 1.6, '2k', tint='#e2d8c6', rough=.35)
box((12, 1.1, .17), (0, .3, -.085), st, bev=.012); box((12, .5, .17), (0, -.45, -.255), st, bev=.012); box((12, 7, .17), (0, 4.3, .085), st, bev=.012)
def bk(): book(['CONSTITUCIÓN', 'DE LA', 'REPÚBLICA'], (0, 0, 0), 0, .19, .27, .04, '#122c57', '#e2bd62')
e = grupo(bk); e.rotation_euler = (R_(74), 0, R_(-9)); e.location = (-.1, .615, .137)
def fol():
    box((.235, .315, .0012), (0, 0, .0006), paper('manila', '#d9b877'), bev=0); box((.215, .285, .008), (.002, 0, .005), paper('resma', '#f1ebdd'), bev=0); sheet(words(1000, 1340, [('ACCIÓN', .27, 'serifb', .085), ('DE AMPARO', .37, 'serifb', .085), ('Derecho a la salud', .52, 'serifi', .045)], '#dcbc7e', '#33210f', None, 8), .235, .315, (0, 0, .0105), (0, 0, 0), .012); rd_ = plain('cinta', '#8a1420', .4, Sheen_Weight=.5); box((.014, .32, .0125), (-.07, 0, .0063), rd_, bev=0)
grupo(fol, (.14, .03, 0), -14); boli((.32, -.02, 0), 60, '#14223f')
leo((.23, .43, 0), .1, -14, (-.25, -.3))
wh = tex('white_plaster_02', 2.5, '2k', tint='#f3ecdf')
for x in (-3.3, -1.85, -.4, 1.05, 2.5, 3.95): box((.42, .8, 6), (x, 5.2, 3), wh, bev=.02)
box((14, .3, 8), (0, 8.2, 3), wh, bev=0); lz = brillo('cristal', '#ff9c42', 2.6)
for x in (-2.55, -1.1, .35, 1.8, 3.25): box((1.15, .05, 2.7), (x, 8.02, 1.5), lz, bev=0); [box((.05, .08, 2.7), (x + k * .58, 7.98, 1.5), plain('bronceo', '#3a2a1a', .35, .8)) for k in (-1, 0, 1)]; box((1.2, .08, .05), (x, 7.98, 2.1), plain('bronceo', '#3a2a1a', .35, .8)); area((x, 7.5, 2.9), (x, 5.5, 0), .5, 40, (1, .74, .42))
palma((-5.4, 6.5, .1), 7, 1, 3); model('planter_box_01', (-1.1, 4.7, .17), 0, .8) if False else None
fondo2('qwantani_dusk_2_puresky', .5, .4, .7); area((-1.5, -1.4, 1.2), (0, .4, .1), .35, 34, (1, .72, .44)); area((1.8, -.6, 1.4), (0, .3, .1), 1.0, 7, (.5, .66, 1))
camera((-.3, -1.02, .24), (.06, .45, .215), 38, 2.8, (.0, .45, .14)); EXP = .15
