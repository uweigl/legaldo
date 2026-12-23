from x_b import *
# a second storey going up: block walls, rebar, the licence on its board, mortar still wet
bl = tex('concrete_block_wall_03', 1, '1k') if False else None
con = tex('concrete_wall_008', 1.2, '2k', tint='#f2e6d4')
b = tex('concrete_wall_008', .7, '2k', tint='#c4ccd6')
def bloque(x, y, z, r=0): box((.39, .145, .19), (x, y, z + .095), b, (0, 0, r), .006)
rr = random.Random(3)
def muro(x0, y, n, rows, skip=()):
    for k in range(rows):
        for i in range(n):
            if (k, i) in skip: continue
            bloque(x0 + i * .4 + (.2 if k % 2 else 0) + rr.uniform(-.003, .003), y + rr.uniform(-.004, .004), k * .2, rr.uniform(-.008, .008))
        box((n * .4, .125, .014), (x0 + n * .2 - .2 + (.2 if k % 2 else 0), y, k * .2 + .196), con, bev=0) if k < rows - 1 else None
muro(-.55, .75, 9, 4, [(3, 0), (3, 1), (2, 0), (3, 2)]); muro(-4.4, 2.4, 6, 7)
for x in (-.95, 3.1, -2.0):   # tie columns with rebar
    y = .75 if x > -1.5 else 2.4; h = .8 if y < 1 else 1.4
    box((.22, .2, h), (x, y, h / 2), con, bev=.01)
    for a in (-.07, .07):
        for c in (-.06, .06): tube([(x + a, y + c, 0), (x + a, y + c, h + .8), (x + a * 1.5, y + c * 1.3, h + 1.05)], .0062, tex('rusty_metal_02', .3, '1k'), smooth_=False)
    for q in range(4): z = h + .1 + q * .17; tube([(x - .08, y - .07, z), (x + .08, y - .07, z), (x + .08, y + .07, z), (x - .08, y + .07, z)], .0035, tex('rusty_metal_02', .3, '1k'), closed=True, smooth_=False)
box((12, 9, .2), (0, 2.6, -.1), tex('concrete_floor_01', 2, '2k', tint='#f2e2cc'), bev=.02)
# foreground: stack of blocks with trowel and helmet, cement, licence board
for i, (x, y, z, r) in enumerate(((.32, -.1, 0, .06), (.73, -.08, 0, -.05), (.34, .08, 0, .03), (.74, .09, 0, .02), (.5, -.02, .2, .12))): bloque(x, y, z, r)
casco((.78, .0, .2), 40, (0, 0), '#e8b21a'); model('trowel_01', (.33, -.13, .2), 60, 1, tilt=(0, 0)); 
model('wooden_bucket_01', (1.22, .05, 0), 20, .9)
leo((.52, .0, .39), .105, 32, (.2, .1))
with grp((-.42, .1, 0), 9, (-9, 0)):
    ply = tex('plywood', .9, '2k', tint='#ffe6c4'); box((.62, .018, .8), (0, .012, .62), ply, bev=.002); [box((.045, .03, 1.05), (s * .24, .035, .5), tex('rough_wood', .6, '2k', tint='#e2c39c'), bev=.004) for s in (-1, 1)]
    P = words(1200, 1500, [('LICENCIA DE', .12, 'serifb', .075), ('CONSTRUCCIÓN', .21, 'serifb', .075), ('Vivienda familiar', .31, 'serifi', .045), ('~', .42, 'x', .014, '#4d5560', .5, 12), ('APROBADA', .87, 'sans', .06, '#1f6b3c')], '#fbf8ee', '#17395f', '#17395f'); sheet(P, .46, .575, (0, .0005, .65), (90, 0, .4), .004)
    for s in (-1, 1): ball(.006, (s * .21, -.002, .92), plain('chincheta', '#b5281c', .3), sub=2)
with grp((0, 0, -3.2)): ground(tex('leafy_grass', 1.6, '2k', tint='#a9c95c'), (120, 90), 48, .05); casita((-7, 17, 0), 10, wall='#d9876a', roof='#cfd3d3'); casita((7, 21, 0), -8, wall='#6fae9c', roof='#cfd3d3'); palma((-1.6, 18, 0), 9, 1, 3, 3); palma((3.4, 26, 0), 11, 1, 5, -4); palma((-12, 25, 0), 11, 1, 7, 4)
monte(800, 330, 3, .5); hd('kloofendal_48d_partly_cloudy_puresky', .4, .5); sun(24, 54, 4.8, .6, (1, .82, .58))
camera((.35, -2.6, .85), (.16, .2, .66), 40, 3.5, (.0, 0, .6)); EXP = .35
