from x_d import *
# blue hour; a door open, warm light, someone expected
y = .0; wl = tex('painted_plaster_wall', 2.2, '2k', tint='#5fb3b0'); W, H = 1.0, 2.15; z0 = .3
box((3, .16, 3.6), (-W / 2 - 1.5, y, z0 + 1.8), wl, bev=.004); box((3, .16, 3.6), (W / 2 + 1.5, y, z0 + 1.8), wl, bev=.004); box((W, .16, 1.4), (0, y, z0 + H + .7), wl, bev=0)
tr = paint('jamba', '#f3ead4', .5, .4, 1, .15, '#a18f70')
for s in (-1, 1): box((.11, .22, H + .1), (s * (W / 2 + .02), y - .02, z0 + H / 2 + .02), tr)
box((W + .3, .24, .12), (0, y - .02, z0 + H + .05), tr)
box((9, 2.4, z0), (0, -1.0 + .2, z0 / 2), tex('concrete_floor_worn_02', 1.8, '2k', tint='#e6d6c4'), bev=.02); box((1.9, .42, .15), (0, -2.2, .075), tex('concrete_floor_worn_02', 1.8, '2k', tint='#e6d6c4'), bev=.02)
ground(tex('brown_mud_leaves_01', 1.6, '2k', tint='#bfb09c'), (16, 6), -2.2 - 2.7, .03)
# the open leaf
dr = paint('puerta', '#c8553d', .45, .35, 1, .12, '#7a4a30'); e = persiana(W - .04, H - .04, (0, 0, 0), dr); e.rotation_euler = (0, 0, math.radians(-112)); e.location = (W / 2 - .02 + math.cos(math.radians(-112)) * -.48 + 0, .1, z0 + H / 2); e.location = (W / 2 + .1, y - .12 - .46, z0 + H / 2); e.rotation_euler = (0, 0, math.radians(-82))
# the room inside
box((4, 3.2, .04), (0, 1.7, z0 - .02), tex('floor_pattern_01', 1.4, '2k'), bev=0); box((4, .1, 3), (0, 3.2, z0 + 1.5), tex('plastered_wall', 2, '2k', tint='#f2cf96'), bev=0); [box((.1, 3.2, 3), (s * 2, 1.7, z0 + 1.5), tex('plastered_wall', 2, '2k', tint='#f2cf96'), bev=0) for s in (-1, 1)]; box((4, 3.4, .1), (0, 1.7, z0 + 2.9), tr, bev=0)
model('small_wooden_table_01', (-.1, 2.7, z0), 0, .8); model('painted_wooden_chair_02', (-.38, 1.9, z0), 150)
t = size(model('potted_plant_02', (.35, 2.7, z0 + .5), 0, .7)); prenda('#f1e7d2', (-.15, 2.62, z0 + .62), 5, .4, .3, .1, 3)
B.punto((-.1, 1.4, z0 + 2.3), 150, (1, .66, .34), .12); bl = NT('bombillo'); bl.set(Base_Color=(1, .8, .5, 1), Emission_Color=(1, .62, .28, 1), Emission_Strength=9); 
# on the gallery: a small bag, folded blanket, sandals waiting, a lantern
maletin((-.62, -.62, z0), 24, .95, '01')
ln = model('Lantern_01', (-1.12, -.75, z0), 20, 1); B.punto((-1.12, -.75, z0 + .2), 3.0, (1, .6, .25), .02)
model('Rockingchair_01', (-1.55, -.35, z0), 28) ; model('planter_pot_clay', (1.18, -.55, z0), 0, 1); s_ = plantas('anthurium_botany_01'); [setattr(s_(k), 'location', (1.18 + .05 * k - .05, -.55, z0 + .26)) for k in range(3)]
sheet(words(1100, 420, [('BIENVENIDA', .5, 'serifi', .5)], '#f3e8cc', '#8a3324', '#8a3324'), .42, .16, (-.8, -.086, z0 + 1.36), (90, 0, 0), thick=.012)
leo((.1, -.8, z0), .165, -28, (-.3, .3))
ojo('qwantani_dusk_2_puresky', .3, .6, .8); area((-2.6, -4, 2.6), (0, -.6, .8), 1.6, 34, (.5, .66, 1))
camera((-.62, -3.5, 1.2), (-.2, 0, .98), 38, 2.8, (-.1, -.6, .8)); EXP = 1.0
