from x_b import *
# before the office opens: the caretaker's card and keys on their hook, the broom, the bucket, a gallery of old tiles
from PIL import Image, ImageDraw
from rd3d import font
box((9, 6, .05), (0, -1.4, -.025), tex('floor_tiles_06', 1.3, '2k', tint='#ffe9d8'), bev=0)
u = tex('yellow_plaster', 2.2, '2k', tint='#fff6d8'); box((9, .2, 1.95), (0, .1, 2.2), u, bev=0); zo = tex('blue_plaster_weathered', 2, '2k', tint='#8fc4c0'); box((9, .22, 1.24), (0, .1, .62), zo, bev=0); box((9, .26, .05), (0, .1, 1.245), paint('list', '#f3ecd9'), bev=.008)
tr = paint('trr', '#f3ecd9', .5, .4, 1.2, .12, '#a08a62'); dg = paint('pv', '#3d7f5f', .5, .45, 1.2, .14, '#a9b08a')
for s in (-1, 1): box((.1, .28, 2.5), (1.0 + s * .6, .08, 1.25), tr); persiana(.55, 2.35, (1.0 + s * .277, -.045, 1.2), dg)
box((1.35, .3, .1), (1.0, .08, 2.52), tr)
box((.62, .025, .1), (-.1, -.015, 1.62), wood('percha', '#4a2a14', '#7a4a26', '#a06a3c', .35), bev=.006); H = [(-.33, 'g'), (-.1, 'c'), (.13, 'k')]
for x, _ in H: tube([(x, -.03, 1.635), (x, -.075, 1.625), (x, -.095, 1.64), (x, -.095, 1.662)], .0045, laton())
sombrero((-.33, -.1, 1.545), 0, (66, 0), .9)
cd = words(700, 1040, [], '#f7f7f4'); im = Image.open(cd); d = ImageDraw.Draw(im); d.rectangle((0, 0, 700, 300), fill='#1d5a86')
for t, y, q in (('SERVIDOR', 50, 104), ('PÚBLICO', 168, 104)): F = font('sans', q); d.text((350 - d.textlength(t, font=F) / 2, y), t, font=F, fill='white')
d.rounded_rectangle((215, 350, 485, 740), 20, fill='#d3dde4'); d.ellipse((290, 420, 410, 540), fill='#93a6b4'); d.pieslice((240, 565, 460, 880), 180, 360, fill='#93a6b4'); d.rectangle((215, 742, 485, 890), fill='#f7f7f4'); F = font('serifi', 96); d.text((350 - d.textlength('Conserje', font=F) / 2, 790), 'Conserje', font=F, fill='#17395f'); im.save(cd)
cn = plain('cordonaz', '#1d5a86', .8); tube([(-.1, -.1, 1.65), (-.135, -.05, 1.5), (-.115, -.035, 1.36), (-.1, -.032, 1.315)], .005, cn); tube([(-.1, -.1, 1.65), (-.065, -.05, 1.5), (-.085, -.035, 1.36), (-.1, -.032, 1.315)], .005, cn)
with grp((-.1, -.03, 1.13), 0, (90, 0), 3.0): rbox(.06, .09, .0022, .005, (0, 0, 0), plain('pvc', '#f4f4f0', .2, 0, Coat_Weight=.6)); sheet(cd, .058, .087, (0, 0, .0025), rough=.3, thick=.0001, n=2); box((.016, .012, .004), (0, .05, .002), cromo(), bev=.001)
with grp((.13, -.1, 1.6), 0, (90, 0), 1.35): torus(.032, .0019, (0, 0, .004), acero()); [llave((.032 * math.cos(a), .032 * math.sin(a) - .002, .002 + .0016 * k), math.degrees(a) + 90, 1.3, laton() if k % 2 else acero()) for k, a in enumerate([math.radians(x) for x in (-125, -108, -90, -72, -55)])]
b = model('plastic_broom', (.3, -.13, 0), 0, 1); print('ST', size(b)); b.rotation_euler = (math.radians(-5), 0, math.radians(8)); tinte(b, '#ffffff')
wb = tex('green_rough_planks', .9, '2k', tint='#f4fff0'); box((1.15, .36, .045), (-.42, -.32, .62), wb, bev=.006); [box((.06, .32, .6), (-.42 + s * .46, -.32, .3), wb, bev=.006) for s in (-1, 1)]
leo((-.62, -.32, .642), .13, 40, (.2, .8)); taza((-.25, -.34, .642), 20, 1.1)
model('potted_plant_02', (-1.55, -.35, 0), 30, 1.15); hd('kloofendal_43d_clear_puresky', .1, .55); o = palma((-2.2, -5.2, 0), 3.4, 1, 6, 5)
sun(33, 38, 4.8, .5, (1, .85, .62)); camera((-.35, -2.6, 1.25), (-.08, 0, 1.18), 42, 3.5, (-.1, -.05, 1.2)); EXP = .25
