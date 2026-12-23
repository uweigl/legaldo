from x_b import *
# late afternoon on the gallery of a wooden house: the rocking chair, the cane, the hat, the coffee
wd = tex('wood_planks', 1.6, '2k', tint='#d9b48c'); box((9, 3.2, .1), (0, .4, -.05), wd, bev=.01)
pl = paint('tabla', '#5fa79c', .6, .6, .8, .22, '#d2c6a6')
for i in range(18): box((9, .03, .158), (0, 1.75, .08 + i * .16), pl, (math.radians(-5), 0, 0), .004)
with grp((-1.55, 1.68, 1.5)): persiana(.95, 1.25, (0, 0, 0), paint('sh', '#efe6d0', .5, .5, 1.2, .12, '#8d7a58')); [box((.09, .07, 1.45), (s * .53, 0, 0), paint('sh', '#efe6d0')) for s in (-1, 1)]; [box((1.2, .08, .09), (0, 0, s * .68), paint('sh', '#efe6d0')) for s in (-1, 1)]
e = model('Rockingchair_01', (-.12, .35, 0), 24); print('RC', size(e))
tinte(e, '#d8b088', .5)
pick('throw_pillows_01', 'throw', (0, 0, 0)) if False else None
baston((.36, -.05, 0), (.30, .3, .84)); 
t = model('painted_wooden_stool', (.78, .2, 0), 15); h = size(t)[2][1]; print('ST', size(t)); taza((.72, .13, h), 200, 1.15); greca((.85, .24, h), 60, 1.1)
sombrero((-.1, .36, .52), 20, (0, 0), 1.05)
leo((-.72, -.1, 0), .125, 20, (.3, .2))
tr = paint('trr', '#efe6d0', .5, .5, 1.2, .12, '#8d7a58')
box((.1, .1, 2.6), (1.75, -.95, 1.3), tr); box((3, .07, .06), (3.25, -.95, .85), tr); [box((.035, .035, .75), (1.9 + k * .14, -.95, .45), tr) for k in range(12)]
hd('qwantani_afternoon_puresky', .5, .4); model('potted_plant_02', (-1.5, 1.15, 0), 40, .95)
sun(17, -62, 5.6, .8, (1, .72, .42)); area((-1.5, -3.5, 2.2), (0, .5, .5), 2.5, 18, (.75, .85, 1))
camera((.42, -2.75, .95), (.0, .35, .51), 47, 2.8, (-.1, .1, .5)); EXP = .1
