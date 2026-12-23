from x_d import *
ground(tex('dry_ground_01', 2.2, '2k', tint='#f0dcc0'), (90, 60), 27, .08)
mar_ = A.mar if 0 else None
box((3000, 1600, .2), (0, 960, -.35), (lambda t: (t.set(Base_Color=srgb('#2f8fa0'), Roughness=.2), t.bump(t.noise(t.map((1, .4, 1)), .4, 6), .6, .2), t.mat)[2])(NT('mar')), bev=0)
morro((-150, 900, 0), 760, 175); morro((330, 1500, 0), 700, 90, 8)
# road sign
g = plain('verde-vial', '#12603f', .35, Coat_Weight=.3); ps = plain('poste', '#a8adb0', .4, .8)
p = words(1500, 900, [('MONTECRISTI', .29, 'sans', .17, '#fff', .44), ('DAJABÓN', .7, 'sans', .17, '#fff', .37)], '#12603f'); from PIL import Image, ImageDraw
im = Image.open(p); d = ImageDraw.Draw(im); d.rounded_rectangle((26, 26, 1474, 874), 50, outline='#ffffff', width=14); d.line((40, 450, 1460, 450), fill='#ffffff', width=10)
def flecha(cx, cy, a):
    P = [(0, -95), (75, -10), (28, -10), (28, 95), (-28, 95), (-28, -10), (-75, -10)]; q = math.radians(a); d.polygon([(cx + x * math.cos(q) - y * math.sin(q), cy + x * math.sin(q) + y * math.cos(q)) for x, y in P], fill='#ffffff')
flecha(1330, 262, 0); flecha(1290, 630, 90); im.save(p)
def vial():
    box((1.5, .012, .9), (0, .008, 1.72), ps, bev=.003); sheet(p, 1.49, .89, (0, 0, 1.72), (90, 0, 0), rough=.35)
    for s in (-1, 1): box((.06, .04, 2.2), (s * .5, .04, 1.1), ps, bev=.004)
grp('vial', vial, (-.72, 1.7, 0), 8, .72)
# crates and sacks of the plant's goods
yu = plantas('sweet_potato')
def caja(x, y, z, r, full=True):
    model('plastic_crate_02', (x, y, z), r, 1); q = random.Random(x * 9 + z)
    if full:
        for k in range(16): e = yu(k); e.location = (x + q.uniform(-.17, .17), y + q.uniform(-.11, .11), z + .17 + .045 * (k // 6)); e.rotation_euler = (math.pi / 2 + q.uniform(-.4, .4), q.uniform(-.4, .4), q.uniform(0, 6)); e.scale = [1.25] * 3
cr = model('plastic_crate_02', (0, 0, -5)); z = size(cr); h = z[2][1] - z[2][0]; print('CR', z)
caja(.42, .1, 0, 8); caja(.95, .22, 0, -6); caja(.62, .16, h * .96, 14, False); box((.5, .33, .02), (.62, .16, h * 1.92 + .012), tex('rough_wood', .6, '1k'), (0, 0, .25)); caja(1.08, .2, h * .96, -9) if 0 else None
saco((1.42, .3, 0), ['YUCA'], -10, .46, .72, .27, '#f0dcb4', '#7a2b1c', 2); saco((1.75, .75, 0), None, 15, .46, .7, .26, '#f0dcb4', seed=5)
leo((.62, .13, h * 1.92 + .022), .125, -30, (-.4, .1))
# the plant: a long white shed with a zinc roof
wl = tex('beige_wall_001', 3, '2k', tint='#fbf5e6'); box((11, 7, 3.4), (7.4, 17, 1.7), wl, bev=.02); box((11, .05, .7), (7.4, 13.47, .35), paint('zocalo-v', '#2f8f7a', .6), bev=0)
for s in (-1, 1): zinc(11.8, 4.2, (7.4, 17 + s * 1.95, 4.05), (-s * .33 if s > 0 else .33, 0, 0), tint='#e6e9e8')
box((2.3, .06, 2.5), (5.2, 13.46, 1.25), tex('box_profile_metal_sheet', 1.4, '1k', tint='#9fc4d6'), bev=0); sign('PROCESADORA DE YUCA', 3.5, .5, (4.15, 13.4, 2.92), 0, '#fffaf0', '#0c4a3a', 'sans', '#0c4a3a', .74)
cactus((-2.7, 4.2, 0), 3.4, 6, 2, .12); cactus((-3.6, 6.5, 0), 4.2, 7, 5, .13); cactus((.9, 12.5, 0), 2.6, 5, 9, .11); cactus((-1.2, 11, 0), 3, 5, 12, .12)
scatter('shrub_03', 40, (-9, 9, 3, 16), [(3, 9, 12, 16)], (1, 2)); scatter('searsia_lucida', 12, (-14, 2, 8, 24), [], (.7, 1.2)); scatter('dry_branches_medium_01', 8, (-4, 4, 1.8, 7), [], (.8, 1.2))
ojo('kloofendal_48d_partly_cloudy_puresky', .2, .85, .95); sun(26, 52, 4.4, .55, (1, .82, .6))
camera((.3, -2.85, 1.0), (.22, .8, .8), 37, 4.5, (.7, .1, .5)); EXP = .15
