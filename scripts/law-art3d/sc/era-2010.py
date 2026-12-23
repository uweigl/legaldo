from x_c import *
import x_a
# 2010s: a public building with every door open and the morning coming in; an empty chair waits for the citizen
st = tex('white_plaster_02', 2.4, '2k', tint='#f3dfbd'); fl = tex('floor_tiles_08', 1.5, '2k', tint='#ffe6c8')
box((16, 9.9, .1), (0, .95, -.05), fl, bev=0); box((16, .5, .14), (0, 6.0, -.09), tex('concrete_pavement', 1.6, '1k', tint='#fff0dc'), bev=.01)
arcada(5, 2.3, 4.2, .82, 2.0, (0, 5.2, 0), st, .5)
box((.3, 12, 4.2), (-4.6, 1.5, 2.1), st, bev=0); box((.3, 12, 4.2), (5.0, 1.5, 2.1), st, bev=0)
for i in range(9): box((9.6, .16, .2), (.2, -2.2 + i * .92, 4.1), tex('wood_planks', 1.4, '2k', tint='#8a5a36'), bev=.01)
box((9.6, 9, .06), (.2, 1.4, 4.24), tex('wood_planks', 1.4, '1k', tint='#a8754c'), bev=0)
# open double doors in the arches
dr = paint('pta', '#2b7f86', .45, .4, 1.2, .14, '#9fb6a0')
for cx_ in (-2.3, 0, 2.3):
    for s in (-1, 1): box((.05, .8, 2.02), (cx_ + s * .86, 4.75, 1.02), dr, bev=.008); [box((.02, .56, .5), (cx_ + s * .83, 4.75, z), dr, bev=.008) for z in (.45, 1.05, 1.62)]
# the desk and chair near us
wd = tex('wood_table_001', 1, '2k', tint='#ffdcb8')
def mesa_():
    box((1.3, .6, .05), (0, 0, .76), wd, bev=.01); [box((.06, .06, .74), (sx * .58, sy * .24, .37), wd, bev=.006) for sx in (-1, 1) for sy in (-1, 1)]; box((1.2, .03, .3), (0, .24, .6), wd, bev=.006)
grp(mesa_, (1.0, 1.35, 0), -8)
ch = model('painted_wooden_chair_01', (0, 0, 0), 0, 1); print('chair', size(ch)); ch.location = (.12, 1.15, 0); ch.rotation_euler[2] = rad(62)
Z = .787
import rd3d
def bk(): rd3d.book(['CONSTITUCIÓN'], (0, 0, 0), 0, .19, .27, .045, '#122c57', '#e2bd62')
grp(bk, (.82, 1.25, Z), 14); leo((1.24, 1.4, Z), .135, -20, (-.5, -.05))
sheet(words(900, 1200, [('DERECHOS', .1, 'serifb', .07), ('de la persona', .18, 'serifi', .05), ('~', .3, 'x', .014, '#4d5560', .5, 14)], '#f8f2e2', '#2a2622'), .21, .28, (1.42, 1.18, Z + .001), (0, 0, -16), .02)
model('potted_plant_04', (-1.75, 4.3, 0), 0, 1.7); model('potted_plant_04', (3.55, 4.4, 0), 60, 1.7)
# the garden beyond
ground(tex('leafy_grass', 1.6, '2k', tint='#9dbb54'), (120, 80), 46, .05); cesped((-9, 9, 6.4, 16), (), 60, .12); [palma((x, y, 0), h, 1, s) for x, y, h, s in ((-3.2, 13, 8, 1), (1.3, 17, 9, 4), (4.4, 12, 8.5, 7), (-.9, 24, 10, 9))]; flamboyan((-1.2, 15.5, 0), 5, 6, 3)
mountains(520, 200, 3, far=.5)
sky('kloofendal_48d_partly_cloudy_puresky', .75, 20); sun(23, 168, 5.2, .5, (1, .8, .55)); area((-1.5, -1.6, 2.4), (.8, 1.3, .8), 2.4, 130, (1, .9, .78)); area((2.6, 3.6, 3.4), (.5, 1, .8), 2, 60, (1, .84, .62))
camera((-.55, -2.05, 1.32), (.42, 3, 1.26), 32, 3.5, (.95, 1.3, .9)); EXP = .4
