from x_d import *
# outside a migration office: two plastic chairs, a suitcase, papers for a new life
pl = tex('distressed_painted_planks', 1.5, '2k', tint='#7fd0c8'); y = 1.0
for k in range(20): box((6, .024, .152), (0, y, .075 + k * .15), pl, (math.radians(-5), 0, 0), .003)
box((6, 3.4, .05), (0, -.6, -.025), tex('old_mosaic_floor', 1.5, '2k'), bev=0); box((6, .04, .14), (0, y - .035, .07), paint('rodapie', '#f3ead4', .5, .4), bev=.004)
tr = paint('marco', '#f3ead4', .5, .35); sh = paint('per-m', '#f6f0dd', .5, .4)
x = -.95; [box((.09, .08, 1.36), (x + s * .53, y - .04, 1.55), tr) for s in (-1, 1)]; box((1.2, .09, .09), (x, y - .04, 2.2), tr); box((1.26, .16, .05), (x, y - .07, .87), tr); [persiana(.5, 1.22, (x + s * .25, y - .05, 1.52), sh, 0) for s in (-1, 1)]
sign('MIGRACIÓN', .98, .22, (.42, y - .05, 1.5), 0, '#17395c', '#ffffff', 'sans', '#ffffff', .62, '#0f2740')
a = size(model('plastic_monobloc_chair_01', (0, 0, -9))); print('SILLA', a)
c1 = model('plastic_monobloc_chair_01', (.0, .35, 0), 14); c2 = model('plastic_monobloc_chair_01', (.78, .42, 0), -12)
Z = .43
from PIL import Image, ImageDraw
im = words(700, 1000, [('PASAPORTE', .8, 'serifb', .075, '#e2c06a')], '#5a1420', '#d8b45a'); I = Image.open(im); d = ImageDraw.Draw(I); co = '#e2c06a'
for r in (150, 90, 36): d.ellipse((350 - r, 240, 350 + r, 540), outline=co, width=8)
for q in (-75, 0, 75): w = (150 ** 2 - q * q) ** .5; d.line((350 - w, 390 + q, 350 + w, 390 + q), fill=co, width=8)
I.save(im)
def papeles():
    expediente('RESIDENCIA', (0, 0, 0), 0, .24, .32, .02, '#e0b86c', seed=5); grp('pas', lambda: (cojin(.092, .13, .007, leather('pas', '#5a1420', .5), (0, 0, 0), 0, .1, .0004, 8, 2, 0, 72, .15), sheet(im, .088, .126, (0, 0, .0074), rough=.45, n=2, thick=.0001)), (.045, -.09, .0245), -16)
e = grp('papeles', papeles, (.0, .32, Z + .012), 18, 1.12); e.rotation_euler[0] = math.radians(3)
maletin((-.72, .28, 0), 16, 1.0, '02'); B.sombrero((-.74, .29, .575), 30, s=1.0)
leo((.78, .36, Z + .012), .135, -36, (-.45, -.25))
model('potted_plant_02', (1.45, .55, 0), 20, 1.5)
sun(34, 40, 4.4, .6, (1, .86, .66)); C.hojas_sombra((.3, 1, 1.6), 34, 40, 5, 1.2, 4, 3); ojo('qwantani_late_afternoon_puresky', .3, .7)
camera((.32, -2.55, 1.12), (.04, .4, .76), 37, 4, (.3, .3, .6)); EXP = .1
