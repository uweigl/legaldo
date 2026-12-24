from x_a import *
from x_c import pon, _sz
# the scrap yard's scale: cans, pipes, an old fan of copper wire, and the paper that says where it all came from
ground(tex('gravel_ground_01', 1.8, '2k', tint='#e8d3b4'), (60, 40), 18, .04)
box((14, .16, 2.3), (0, 4.6, 1.15), tex('painted_plaster_wall', 2.4, '2k', tint='#a8d4cc'), bev=.01)
sign(['COMPRA DE METALES', 'con registro y factura'], 1.75, .62, (-.55, 4.45, 1.42), 0, '#fbf6e8', '#1d3557', 'sans', '#c2502c', .37)
# heap
hi = paint('tubo110', '#8a5a3a', .6, .5, 9, .4, '#5f6a6a'); al = plain('alum110', '#c3c9ca', .35, .9); co = plain('cobre110', '#c0692c', .28, 1); r = random.Random(6)
for i in range(16): x = r.uniform(-1.9, -1.2); y = r.uniform(2.6, 3.4); cyl(r.uniform(.022, .038), r.uniform(1.0, 1.6), (x, y, .04 + .068 * (i // 4)), (hi, al)[i % 3 == 0], (90 + r.uniform(-9, 9), r.uniform(-70, 70), 0) if False else (90, 0, 78 + r.uniform(-9, 9)), 20)
model('old_tyre', (1.95, 3.5, .3), 12, 1); model('metal_jerrycan', (1.35, 3.3, 0), 30, 1.2); model('exterior_aircon_unit', (-2.1, 3.9, .32), 14, 1)
# platform scale with a bucket of copper coils
ba = paint('basc110', '#2f6f86', .45, .35, 6, .2, '#8a8f8f'); box((.62, .5, .09), (-.42, .72, .045), ba, bev=.012); box((.58, .46, .012), (-.42, .72, .096), al, bev=.004); box((.07, .07, .74), (-.42, 1.0, .37), ba, bev=.008)
D_ = Image.new('RGB', (900, 460), '#1f2a26'); d = ImageDraw.Draw(D_); d.text((450, 235), '18.5 kg', font=font('sans', 200), fill='#ff7a4a', anchor='mm'); dp = os.path.join(assets3d.PH, f'w{os.getpid()}-kg.png'); D_.save(dp); box((.3, .06, .17), (-.42, .985, .8), ba, (R_(-12), 0, 0), .01); sheet(dp, .25, .128, (-.42, .9505, .8075), (78, 0, 0), glow=.7, n=2)
for k, (x, y, R, z) in enumerate(((-.55, .66, .1, .102), (-.29, .72, .105, .102), (-.42, .8, .1, .15))):
    for j in range(9): torus(R + r.uniform(-.012, .012), .007, (x + r.uniform(-.008, .008), y + r.uniform(-.008, .008), z + .008 + j * .0085), co, (r.uniform(-5, 5), r.uniform(-5, 5), 0))
caja = pon('wooden_crate_01', (.42, .72, 0), -8, .9); zt = _sz(caja)[2][1]
P = words(1000, 1300, [('FACTURA', .14, 'sans', .125, '#1d3557'), ('Cobre', .34, 'serifb', .1), ('18.5 kg', .46, 'serifb', .1), ('~', .59, 'x', .012, '#5a564c', .5, 4), ('Ley 110-13', .87, 'sans', .085, '#b3151d')], '#fffbef')
leo((.5, .73, zt - .004), .125, -22, (-.45, -.2))
# invoice on its clip board leaning on the crate
def cl(): box((.27, .01, .36), (0, .006, .18), wood('tab110', '#5a2c14', '#8a4e28', '#b0703c'), bev=.004); sheet(P, .235, .305, (0, -.0005, .17), (90, 0, 0), .003); box((.1, .014, .03), (0, -.004, .345), al, bev=.003)
grupo(cl, (.36, .42, 0), -6, 1.12, (-14, 0))
palma((-5.4, 14, 0), 8.5, 1, 4, 2); palma((3.4, 12, 0), 8, 1, 9, -2)
sky('kloofendal_48d_partly_cloudy_puresky', .42, 40); sun(32, -44, 4.8, .6, (1, .85, .62)); area((-1.2, -1.6, 1.8), (.1, .7, .4), 1.4, 24, (1, .96, .9))
camera((.0, -1.5, 1.02), (.0, 1.0, .58), 34, 5, (0, .7, .5)); EXP = 0
