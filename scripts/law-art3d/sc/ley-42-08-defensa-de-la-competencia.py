from x_d import *
# two colmados side by side, each with its own offer
def colmado(x, col, trim, nombre, toldo, oferta, seed, rot=0):
    r = random.Random(seed)
    def f():
        pl = tex('distressed_painted_planks', 1.8, '2k', tint=col); tr = paint('tr' + trim, trim, .5, .35); W, H = 3.3, 3.0; hx, hw, z1 = -.35, 1.9, 2.05
        box((W, .1, .95), (0, 0, .475), pl, bev=0); box((W, .1, H - z1), (0, 0, z1 + (H - z1) / 2), pl, bev=0); a = hx - hw / 2; b = hx + hw / 2; box((a + W / 2, .1, z1 - .95), ((-W / 2 + a) / 2, 0, (.95 + z1) / 2), pl, bev=0); box((W / 2 - b, .1, z1 - .95), ((W / 2 + b) / 2, 0, (.95 + z1) / 2), pl, bev=0)
        for q in (a, b): box((.08, .16, z1 - .9), (q, -.02, (.95 + z1) / 2), tr)
        box((hw + .5, .42, .06), (hx, -.1, .95), tr, bev=.008); box((hw + .16, .16, .08), (hx, -.02, z1), tr)
        old = set(D.objects); C.estante(hx - hw / 2 - .1, hx + hw / 2 + .1, .95, (.97, 1.3, 1.63), seed, z0=.6, mat=tex('wood_planks', 1.2, '1k', tint='#e8c79c')); box((W, .05, H), (0, 1.3, H / 2), plain('fondo-c', '#4a3a2a', .9), bev=0)
        l = D.lights.new('tubo', 'AREA'); l.size = 1.2; l.energy = 26; l.color = (1, .9, .74); o = obj('tubo', l, loc=(hx, .45, 1.98))
        for q in (-W / 2, W / 2): box((.12, .14, H), (q, -.01, H / 2), tr)
        zinc(W + .1, 1.15, (0, -.42, 2.42), (math.radians(16), 0, 0), tint=toldo); [box((.045, .045, 2.25), (q, -.92, 1.12), tr) for q in (-math.copysign(W / 2 + .05, -x),)]
        sign(nombre, 2.3, .4, (0, -.09, 2.82), 0, trim, '#17508c' if col != '#f6c044' else '#a02a1c', 'serifb', '#17508c' if col != '#f6c044' else '#a02a1c', .66)
        sheet(oferta, .56, .69, (1.12, -.058, 1.45), (90, 0, -2), .004, .001)
        # fruit on the counter and by the wall
    return grp('colmado', f, (x, 0, 0), rot)
OF = lambda a, b, bg, ink: words(900, 1100, [('OFERTA', .16, 'sans', .15, ink), (a, .42, 'sans', .16, '#222'), (b, .6, 'sans', .16, '#222'), ('hoy', .84, 'serifi', .17, ink)], bg, ink, ink, 3)
colmado(-1.85, '#f6c044', '#fbf3df', 'COLMADO EL SOL', '#e4e6e6', OF('ARROZ', 'Y ACEITE', '#fdf8e6', '#c0281c'), 3); colmado(1.75, '#5fbccb', '#fbf3df', 'COLMADO LA FE', '#d7b49a', OF('MÁS', 'BARATO', '#fdf8e6', '#17508c'), 8)
box((9, 2.0, .14), (0, -.85, -.07), tex('concrete_floor_worn_02', 1.8, '2k', tint='#efe6d8'), bev=.02); ground(tex('asphalt_02', 3, '2k'), (30, 14), -8.7, .01).location.z = -.15
# goods in front of each: plantains, crates, chairs
r = random.Random(6); Y = plantas('sweet_potato'); L_ = plantas('food_lime_01')
def caja(x, y, z, rot, P, s, n=22, k='plastic_crate_02'):
    c = model(k, (x, y, z), rot)
    for i in range(n): e = P(i); e.scale = [s] * 3; e.location = (x + r.uniform(-.16, .16), y + r.uniform(-.1, .1), z + .16 + .035 * (i // 8)); e.rotation_euler = [r.uniform(0, 6) for _ in range(3)]
caja(-2.95, -.4, 0, 6, L_, 1.3, 40); caja(-2.4, -.42, 0, -8, Y, 1.2); caja(.62, -.42, 0, 5, Y, 1.2); caja(1.15, -.4, 0, -7, L_, 1.3, 40, 'plastic_crate_03')
saco((-.62, -.42, 0), ['ARROZ'], 8, .42, .62, .26, '#f6ead0', '#a02a1c', 2); saco((2.95, -.42, 0), ['ARROZ'], -9, .42, .62, .26, '#f6ead0', '#17508c', 7)
model('plastic_monobloc_chair_01', (.1, -2.7, -.15), 10)
leo((.0, -.66, .44), .15, 0, (0, .3)) if 0 else leo((.1, -2.74, .285), .165, -28, (-.3, .4))
o = palma((-4.6, 7, 0), 8, 1, 3, 3); palma((4.4, 8, 0), 9, 1, 7, -4); 
ojo('kloofendal_48d_partly_cloudy_puresky', .4, .95); sun(38, 30, 4.2, .55, (1, .87, .7))
camera((.1, -6.7, 1.35), (.0, 0, 1.28), 35, 5.6, (0, -2.4, 1)); EXP = .15
