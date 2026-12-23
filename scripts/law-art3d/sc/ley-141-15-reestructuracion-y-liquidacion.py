from x_e import *
# a wholesale store reopening at sunrise: the shutter half up, warm light inside, crates of fruit, the agreed plan
W = tex('painted_plaster_wall', 2.4, '2k', tint='#a9d0c6'); muro(W, 9, 4, 1.6, th=.25, holes=((.55, 1.25, 2.5, 2.5),)); box((9, .3, .45), (-3.9, 1.52, .225), paint('zoc2', '#2f6b70', .6, .5, 1, .2, '#a9a08a'), bev=.01) if False else None
box((9, 2.6, .16), (0, .55, -.08), tex('concrete_pavement_02', 2.2, '2k'), bev=.02); box((14, 8, .05), (0, -4.8, -.16), tex('asphalt_02', 2.6, '2k'), bev=0)
sm = tex('rusty_metal_shutter' if False else 'painted_metal_shutter', 1.6, '2k', tint='#b9c4c4')
def cort(): n = 13; [box((2.5, .03, .098), (.55, 1.72, 1.32 + i * .1), plain('cortina', '#8fa3a6', .38, .5), (R_(8), 0, 0), .008) for i in range(n)]; box((2.5, .06, .07), (.55, 1.71, 1.24), plain('cortb', '#5a686b', .4, .6), bev=.01)
cort(); [box((.09, .12, 2.55), (.55 + s * 1.27, 1.62, 1.27), plain('cortb', '#5a686b', .4, .6)) for s in (-1, 1)]
letrero([('DISTRIBUIDORA DE FRUTOS', .5, .5, '#f6eeda')], 3.3, .46, (.55, 1.55, 2.95), 0, '#8f2f22', frame='#f6eeda')
box((6, 4, .05), (.5, 3.6, .0), tex('concrete_floor_worn_001', 2, '1k'), bev=0); box((6, .1, 3), (.5, 5, 1.5), paint('fnd', '#d9c9a0', .8, .4), bev=0); area((.5, 3.0, 2.3), (.5, 3.4, 0), .8, 75, (1, .74, .42)); area((.5, 2.3, 1.7), (.5, 0, .3), .5, 14, (1, .72, .4))
for i in range(3):
    for j in range(3): model('cardboard_box_01', (-.35 + i * .62, 4.2, j * .31), 28 + 4 * j, 1)
def huac(x, y, z, r, c='plastic_crate_02', b=True):
    model(c, (x, y, z), r, 1)
    if b: q = random.Random(int(x * 100)); [model('bananas', (x + q.uniform(-.04, .04), y + q.uniform(-.05, .05), z + .13 + k * .04), r + k * 70, .82) for k in range(2)]
huac(-.72, .85, 0, 6, b=False); huac(-.72, .85, .25, -5); huac(-1.33, .95, 0, 12); huac(1.62, 1.0, 0, -8); model('hand_truck', (1.35, 2.6, 0), 200, 1)
cr = model('wooden_crate_02', (.12, .32, 0), 6, .62); print('CRATE', size(cr)); z = size(cr)[2][1]
pl_ = hoja([('g', .01), ('t', 'PLAN', .12, 'sansb', '#174a3c'), ('t', 'DE PAGO', .1, 'sansb', '#174a3c'), ('g', .01), ('row', ['Suplidores', 'ACORDADO'], 1, .034), ('l',), ('row', ['Banco', 'ACORDADO'], 1, .034), ('l',), ('row', ['Empleados', 'ACORDADO'], 1, .034), ('g', .02), ('p', 5, .022), ('s', ['Deudor', 'Acreedores'])], (-1.02, 1.458, 1.0), 0, w=.36, h=.46, curl=.004); pl_.rotation_euler = (R_(90), R_(1), 0)
leo((.12, .32, z - .003), .135, -38, (-.5, .15))
lt = letrero([('ABIERTO', .5, .62, '#f6eeda')], .5, .2, (-1.02, 1.44, 1.42), 0, '#1f6d45', frame='#f6eeda', tiltx=0); tubo([(-1.22, 1.45, 1.52), (-1.02, 1.44, 1.68), (-.82, 1.45, 1.52)], .003, plain('cuerda', '#6a5a40', .9))
sky('qwantani_sunrise_puresky' if False else 'kloofendal_48d_partly_cloudy_puresky', .3, 200); sun(17, -48, 4.6, .8, (1, .74, .5)); area((-.6, -2.2, 1.5), (.1, .3, .5), .9, 42, (1, .9, .78))
camera((.45, -2.15, .92), (.0, .8, .78), 36, 4, (-.0, .3, .5)); EXP = .1
