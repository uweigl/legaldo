from x_e import *
# nightfall: a quiet house with its door open and the light on; a small suitcase and a child's bag already on the step
W = tex('painted_plaster_wall', 2.6, '2k', tint='#cfdcd6'); muro(W, 11, 3.5, 1.2, th=.22, holes=((.42, 1.32, 1.0, 2.1), (-1.75, 1.72, 1.1, 1.15)))
box((3.2, 1.3, .14), (.42, .55, .2), tex('concrete_floor_worn_001', 1.5, '2k'), bev=.015); box((2.4, .5, .14), (.42, -.3, .07), tex('concrete_floor_worn_001', 1.5, '2k'), bev=.015)
tr = paint('ta', '#f3ecda', .5, .4, 1.2, .15, '#a18f70'); dr = paint('da', '#b5533c', .5, .4, 1.4, .15, '#a88a5a')
for s in (-1, 1): box((.11, .28, 2.15), (.42 + s * .54, 1.2, 1.33), tr); box((.09, .16, 1.3), (-1.75 + s * .58, 1.14, 1.72), tr)
box((1.2, .28, .11), (.42, 1.2, 2.42), tr); [box((1.28, .18, .09), (-1.75, 1.14, 1.72 + s * .61), tr) for s in (-1, 1)]; box((.05, .1, 1.15), (-1.75, 1.2, 1.72), tr); box((1.1, .1, .05), (-1.75, 1.2, 1.72), tr)
def pt(): box((.92, .045, 2.04), (.46, 0, 1.02), dr); [box((.66, .06, .72), (.46, 0, z), dr, bev=.012) for z in (.55, 1.48)]; ball(.028, (.84, -.06, 1.0), plain('bronce', '#b8893a', .22, 1))
grupo(pt, (-.04, 1.34, .28), 68)
box((6, 5, .05), (0, 3.7, .25), tex('worn_tile_floor', 1.5, '2k'), bev=0); box((7, .1, 3.4), (0, 4.6, 1.7), paint('ina', '#f0cf98', .8, .3), bev=0); model('Sofa_01', (.75, 3.9, .27), 0, 1) if False else model('Rockingchair_01', (.7, 3.2, .27), 200, 1); model('potted_plant_01', (1.35, 4.1, .27), 0, .9)
area((.5, 2.8, 2.6), (.5, 2.8, 0), .7, 85, (1, .72, .4)); area((.45, 1.75, 1.9), (.4, -1.2, .1), .6, 34, (1, .72, .4)); area((-1.75, 2.0, 2.2), (-1.75, 3, .6), .6, 40, (1, .74, .44)); malla(lambda a, b: (-2.32 + a * .5, 1.42 + .025 * math.sin(a * 40), 1.12 + b * 1.2), 60, 2, leafmat('cortina', '#e9d9b4', '#f7eeda', .5))
model('industrial_wall_lamp', (1.42, 1.06, 2.05), 0, .8); l = D.lights.new('f', 'POINT'); l.energy = 26; l.color = (1, .7, .38); l.shadow_soft_size = .06; obj('f', l, loc=(1.42, .82, 2.05))
sc = model('vintage_suitcase', (0, 0, 0), 0, 1, only='case_01'); sc.scale = [.72] * 3; sc.rotation_euler = (0, 0, R_(-24)); sc.location = (-.47 - .30, .62 + .13, .27); mochila((-.02, .5, .27), 16, '#d98a2a', .95)
leo((.86, .42, .27), .14, -14, (-.35, .1))
for x in (-1.5, 2.35): model('potted_plant_02', (x, .5, .02 if x < 0 else .02), 30 * x, 1.0)
ground(tex('stone_pathway' if False else 'park_dirt', 2.2, '2k', tint='#b9a68c'), (40, 14), -4.5, .03); cesped((-5, -1.0, -1.8, .9), (), 260, .09); cesped((1.8, 5, -1.8, .9), (), 260, .09); scatter('shrub_02', 5, (-4.6, -2.8, .2, .8), [], (.5, .8))
fondo2('qwantani_dusk_2_puresky', .5, .5, .9); area((-2.6, -3.4, 3.0), (0, .8, .8), 2, 42, (.56, .7, 1))
camera((-.5, -3.75, 1.2), (.12, .7, 1.12), 37, 4, (.3, .45, .7)); EXP = .55
