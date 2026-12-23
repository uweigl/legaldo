from x_a import *
from x_c import anillo, cojin
import rd3d
if not os.path.isdir(rd3d.FD): rd3d.FD = os.path.join(os.path.dirname(rd3d.__file__), '..', '..', 'public', 'fonts')  # no fonts folder here: the site's own
# a small wooden country chapel after the wedding: the church's register open on the table, two rings on a cushion
tabla(tex('wood_table_001', 1.1, '2k'), 1.9, .8, y=.06, bev=.01)
box((.62, 1.0, .003), (-.02, .04, .0015), plain('mantel', '#f3e7cc', .85), bev=.001)
A = mano(1000, 1360, [('Matrimonios', .6, '#7a2a1c', 1.9), ('Se casaron:', 3.6, '#050c2a', 2), ('Altagracia', 7, '#050c2a', 2.3), ('y Ramón', 9.6, '#050c2a', 2.3)])
B = mano(1000, 1360, [('Testigos', .3, '#7a2a1c', 1.75), ('1. Milagros', 3.4, '#050c2a', 2.3), ('2. Fello', 6, '#050c2a', 2.3)], seed=4)
abierto((-.1, -.12, .003), 6, A, B, .17, .235, .012, '#7a2a1c'); boli((.13, -.235, .004), 62)
cojin((.17, .13, .045), (.235, -.09, .026), plain('raso', '#fffaf0', .35, Sheen_Weight=.6), (0, 0, R_(-14)))
anillo((.222, -.092, .052), .0125, '#e0b551', (12, 0, 0)); anillo((.25, -.083, .051), .0108, '#e8c46a', (-6, 10, 0))
vela((-.4, .16, 0), .17, .05); vela((-.31, .24, 0), .11, .045)
model('potted_plant_02', (.47, .24, 0), 20, .5)
leo((.12, .17, 0), .088, -8, (-.3, -.45))
Z = -.76
box((7, 7, .05), (0, 3, Z - .025), mosaico('#f1e6cc', '#a8402e', '#2f6f7a', '#e0b354'), bev=0)
for y in (1.75, 2.75):
    for x in (-1.25, 1.25): banco((x, y, Z), 0, '#8a4a24', 1.75)
H_ = [(-1.55, 1.65, .8, 1.2), (1.55, 1.65, .8, 1.2), (0, 1.12, 1.1, 2.24)]
pared_tablas('#8fcfc6', 7, 3.2, 4.3, Z, H_)
for s in (-1, 1): ventana(1.55 * s, 1.65, .8, 1.2, 4.3, Z, '#fbf4e2', (1, 2), 70, shut='#2f7f9a')
mb, hb = plain('marco-iglesia', '#fbf4e2', .5), plain('hoja-iglesia', '#2f7f9a', .45)   # one wide doorway, its two leaves open toward us
box((1.32, .2, .13), (0, 4.18, Z + 2.31), mb)
for s in (-1, 1): box((.11, .2, 2.29), (s * .6, 4.18, Z + 1.145), mb); grupo(lambda s=s: persiana(.53, 2.2, (-s * .275, 0, 1.12), hb), (s * .55, 4.1, Z), s * 100)
for s in (-1, 1): palma((s * 3.2, 14, Z), 6, 1, 3 + s)
debajo(-Z, ground, tex('leafy_grass', 1.6, '2k', tint='#a9c95c'), (60, 60), 34)
fondo('kloofendal_48d_partly_cloudy_puresky', .5, .75); sun(32, -46, 4.2, .6, (1, .86, .66)); area((-.9, -1.4, 1.5), (0, .1, .1), 1.4, 12, (1, .93, .84)); area((0, 2.2, 1.9), (0, 2.6, Z), 2.4, 40, (1, .93, .84))
camera((.04, -1.12, .5), (.0, .12, .17), 34, 3.4, (.02, -.03, .05)); EXP = .1
