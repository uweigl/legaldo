from x_e import *
# a distributor's warehouse with the big door open: imported water pumps in crates, a hand truck, the contract on a box
box((12, 12, .1), (0, 3, -.05), tex('concrete_floor_worn_001', 2.6, '2k'), bev=0)
W = tex('concrete_block_wall', 2.2, '2k', tint='#e6e0d0'); muro(W, 12, 4.6, 5.6, holes=((1.1, 1.75, 3.6, 3.5),)); fr = paint('mbod', '#b8432e', .5, .5, 1.5)
for s in (-1, 1): box((.16, .3, 3.5), (1.1 + s * 1.86, 5.6, 1.75), fr)
box((3.9, .3, .2), (1.1, 5.6, 3.55), fr)
def cj(x, y, z, r, s=1): return model('cardboard_box_01', (x, y, z), r, s)
r = random.Random(2)
for x, y, n in ((-1.75, 1.7, 4), (-1.15, 1.95, 5), (-.5, 2.2, 3), (-1.9, 2.5, 6)):
    for k in range(n): cj(x + r.uniform(-.03, .03), y + r.uniform(-.03, .03), k * .325, 26 + r.uniform(-6, 6), 1.08)
model('steel_frame_shelves_01', (0, 0, -30)) if False else None
def bomba(x, y, z, rot, s=1):
    b = paint('bagua', '#1f5f9a', .35, .3, 6, .08, '#9aa0a4'); st = plain('acero3', '#b4b8bb', .25, 1); dk = plain('goma4', '#141516', .5)
    def f():
        lathe([(0, 0), (.07, 0), (.075, .01), (.075, .2), (.07, .21), (0, .21)], (0, 0, .11), b, 48, (0, R_(90), 0))
        for i in range(22): a = i * 2 * math.pi / 22; box((.18, .0035, .012), (.105, .079 * math.cos(a), .11 + .079 * math.sin(a)), b, (-a + 0, 0, 0), .001)
        lathe([(0, 0), (.074, 0), (.08, .02), (.066, .05), (0, .052)], (.21, 0, .11), dk, 48, (0, R_(90), 0)); lathe([(0, 0), (.09, 0), (.1, .015), (.1, .05), (.085, .066), (0, .066)], (-.066, 0, .11), b, 48, (0, R_(90), 0)); lathe([(.024, 0), (.034, 0), (.034, .055), (.03, .058), (.024, .058)], (-.066, 0, .11), st, 32, (0, R_(-90), 0)); lathe([(.022, 0), (.03, 0), (.03, .07), (.022, .07)], (-.034, 0, .2), st, 32)
        box((.17, .13, .008), (.1, 0, .012), b, bev=.002); box((.07, .055, .045), (.1, 0, .205), dk, bev=.006); [cyl(.006, .012, (.03 + i * .14, s_ * .05, .014), st) for i in (0, 1) for s_ in (-1, 1)]
    return grupo(f, (x, y, z), rot, s)
c = model('wooden_crate_01', (.12, .55, 0), 4, .95); z = size(c)[2][1]; print('Z', z, size(c)); zz = cj(-.62, .75, 0, 34, 1.15); z2 = size(zz)[2][1]
bomba(-.12, .5, z, 24, 1.25)
hoja([('g', .02), ('t', 'CONTRATO DE', .1, 'sansb', '#12397c'), ('t', 'DISTRIBUCIÓN', .1, 'sansb', '#12397c'), ('g', .02), ('f', 'Marca:', 'bombas de agua', .032), ('f', 'Zona:', 'todo el Cibao', .032), ('p', 5, .02), ('p', 5, .02), ('g', .02), ('s', ['La marca', 'El agente'])], (.32, .43, z + .001), -9, w=.26, h=.34, curl=.012); boli((.34, .36, z + .004), 60, '#1b2c4c')
leo((-.6, .75, z2 - .004), .115, 12, (.5, -.2)); model('hand_truck', (1.35, 1.7, 0), -24, 1); cj(1.75, 2.6, 0, 10, 1.1); cj(1.8, 2.6, .34, 30, 1.0)
ground(tex('sandy_gravel', 2, '2k'), (60, 40), 26, .04).location.z = -.03; casita((3.2, 19, 0), -5, wall='#7cc3bd'); palma((.2, 17, 0), 6.5, 1, 4); palma((6.4, 15, 0), 7, 1, 8); platano((4.6, 11, 0), 1.2, 3); platano((.9, 12, 0), 1.2, 6); mountains(400, 170, 5, far=.4)
sky('kloofendal_48d_partly_cloudy_puresky', .55, 200); sun(30, 166, 7.5, .6, (1, .85, .62)); area((-2.2, -1.2, 2.6), (0, .6, .3), 1.2, 95, (1, .9, .76)); area((1.6, -1.0, 2.2), (.2, 2, .3), 1.4, 40, (.9, .95, 1)); area((-1, 3.2, 3.6), (-1.2, 2.2, .6), 1.2, 70, (1, .92, .8))
area((-.5, 2.2, 3.4), (-1, 5.5, 1.6), 1.6, 120, (1, .92, .78)); camera((.3, -1.5, 1.1), (.13, .75, .55), 32, 4, (.0, .5, .45)); EXP = 0
