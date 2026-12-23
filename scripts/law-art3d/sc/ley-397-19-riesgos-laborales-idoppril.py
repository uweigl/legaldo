from x_d import *
# an ebanistería after work: helmet, gloves, ear guards on their pegs, the first-aid box
pl = tex('raw_plank_wall', 1.8, '2k', tint='#f0d8b4'); y = .55; box((4, .06, 2.6), (0, y, .7), pl, bev=0)
box((2.2, .85, .06), (0, .05, -.03), tex('wood_table_001', .9, '2k', tint='#ffe0b8'), bev=.008)
pb = NT('panel-p'); vo = pb.map((1, 1, 1)); pb.set(Base_Color=srgb('#2f8f86'), Roughness=.55); box((1.25, .02, .72), (-.18, y - .045, .62), paint('panel', '#2f8f86', .55, .35, 1, .1, '#c9b48c'), bev=.004)
hk = plain('cromo', '#d8dadd', .15, 1)
def gancho(x, z): tubo([(x, y - .055, z), (x, y - .1, z - .005), (x, y - .115, z + .02)], .004, hk)
r = random.Random(3)
for i in range(18):
    for j in range(10): box((.007, .002, .007), (-.76 + i * .068, y - .0557, .31 + j * .068), plain('hueco', '#0f2a28', .9), bev=0)
# ear protectors
gancho(-.6, .78)
def orejeras():
    n = plain('negro-p', '#17181a', .4); rj = plain('oreja-r', '#d2372b', .35, Coat_Weight=.3); tubo([(-.075, 0, -.1), (-.08, 0, .0), (-.05, 0, .07), (0, 0, .085), (.05, 0, .07), (.08, 0, .0), (.075, 0, -.1)], .008, n)
    for s in (-1, 1): q = ball(.042, (s * .075, 0, -.12), rj, (.62, .8, 1.05), sub=4); lathe([(.0, 0), (.035, 0), (.04, .008), (.035, .016), (0, .016)], (s * .052, 0, -.12), n, 40, (0, math.radians(-90 * s), 0))
grp('orejeras', orejeras, (-.6, y - .115, .715), 0)
gancho(-.31, .82); B.casco((-.31, y - .13, .66), 0, (68, 0), '#f0b81e', 1.0)
posa('garden_gloves_01', (-.02, y - .1, .52), 10, (80, 0), 1.0) if 1 else None
gancho(-.02, .78)
# first-aid box, white with a green cross
bl = plain('botiquin', '#f4f4ee', .35, Coat_Weight=.4); vd = plain('verde-c', '#128a4e', .4)
def boti():
    box((.32, .12, .3), (0, 0, 0), bl, bev=.012); box((.322, .004, .004), (0, -.0605, .0), plain('junta-b', '#9aa09c', .5), bev=0); box((.12, .004, .036), (0, -.0615, .045), vd, bev=.001); box((.036, .005, .12), (0, -.062, .045), vd, bev=.001); box((.05, .012, .03), (0, -.062, -.1), hk, bev=.003); tubo([(-.05, 0, .15), (-.045, 0, .185), (.045, 0, .185), (.05, 0, .15)], .006, hk)
    sheet(words(900, 200, [('PRIMEROS AUXILIOS', .5, 'sans', .5, '#128a4e')], '#f4f4ee'), .2, .044, (0, -.0612, -.055), (90, 0, 0), thick=.0002)
grp('boti', boti, (.68, y - .1, .72), -3)
sign('SEGURIDAD PRIMERO', .92, .14, (-.18, y - .05, 1.07), 0, '#f2c21e', '#1a1a1a', 'sans', '#1a1a1a', .62, '#5a3418')
# on the bench: plane, plank, shavings, goggles, the form
box((.95, .19, .03), (-.3, .12, .015), tex('oak_veneer_02', .8, '2k'), (0, 0, .1), .002); model('hand_plane_no4', (-.22, .13, .03), 12, 1.05)
for k in range(12): A.viruta((-.42 + r.uniform(-.22, .25), .0 + r.uniform(-.1, .14), .003 if k % 2 else .034), r.uniform(0, 360), r.uniform(.8, 1.4), k)
F = C.hoja(1240, 1650, [('ACCIDENTE', .1, 'sans', .062), ('Aviso del patrono', .165, 'serifi', .036)], y0=.24, y1=.82, manos=5)
e = grp('tabla', lambda: (box((.235, .325, .004), (0, 0, .002), tex('kitchen_wood', .5, '1k'), bev=.002), sheet(F, .21, .28, (0, -.01, .0046), (0, 0, 0), .004), box((.1, .03, .01), (0, .148, .008), hk)), (.2, -.1, .001), -12)
boli((.23, -.12, .008), 50); model('measuring_tape_01', (-.08, -.15, 0), 40, 1.1)
model('vintage_crutches_01', (0, 0, -9)); cr = size(model('vintage_crutches_01', (0, 0, -9))); print('CR', cr)
leo((.52, .2, 0), .118, -36, (-.4, .1))
C.ventana((0, .3, .45), 32, 50, 6, dist=2.3, w=2.6, h=1.7, gap=.5, blade=.05); ojo('carpentry_shop_01', .55, .8); area((-1.2, -1.4, 1.3), (0, .2, .4), 1.2, 22, (1, .95, .88))
camera((.08, -1.95, .8), (.02, .3, .51), 37, 3.5, (0, .3, .4)); EXP = .25
