from x_d import *
ac = NT('inox'); _n1 = ac.noise(ac.map((1.2, 60, 1)), 4, 8, .7); ac.l(ac.ramp(_n1, [(.3, .26), (.7, .4)]), ac.b.inputs['Roughness']); ac.set(Base_Color=srgb('#b9bdc0'), Metallic=1); ac.bump(_n1, .06, .001); ac = ac.mat
box((2.6, .9, .03), (0, .1, -.015), ac, bev=.006)
def maleta(col='#8c2f2a'):
    m = leather('mal' + col, col, .5); li = tela('forro', '#d8c6a0', 1); br = plain('laton2', '#c39a4a', .25, 1); w, d, h = .62, .42, .15
    for z0, tl in ((0, 0),):
        pass
    def half(h):
        box((w, d, .008), (0, 0, .004), m, bev=.003)
        for s in (-1, 1): box((w, .01, h), (0, s * (d / 2 - .005), h / 2), m, bev=.004); box((.01, d, h), (s * (w / 2 - .005), 0, h / 2), m, bev=.004); box((w - .022, .003, h - .012), (0, s * (d / 2 - .012), h / 2 + .003), li, bev=0); box((.003, d - .022, h - .012), (s * (w / 2 - .012), 0, h / 2 + .003), li, bev=0)
        box((w - .02, d - .02, .003), (0, 0, .011), li, bev=0)
        for sx in (-1, 1):
            for sy in (-1, 1): ball(.026, (sx * (w / 2 - .012), sy * (d / 2 - .012), .016), br, (1, 1, .8), sub=3)
    a = grp('base', lambda: half(h)); b = grp('tapa', lambda: half(.07)); b.location = (0, d / 2 + .062, h + .005 + .19); b.rotation_euler = (math.radians(104), 0, 0); b.location = (0, d / 2 + .03, h + .2)
    for s in (-1, 1): box((.035, .006, .04), (s * .19, -d / 2 - .002, h - .02), br, bev=.002)
    tubo([(-.06, -d / 2 - .003, h * .55), (-.055, -d / 2 - .035, h * .5), (.055, -d / 2 - .035, h * .5), (.06, -d / 2 - .003, h * .55)], .008, m)
    for s in (-1, 1): tubo([(s * .29, -.1, h), (s * .3, .08, h + .09), (s * .29, d / 2 + .04, h + .2)], .0025, br)
grp('maleta', maleta, (-.16, .08, 0), 9)
def ropa(col, loc, rot=0, w=.25, d=.19, h=.035, n=3, key=None):
    r = random.Random(hash(col) % 99); mt = key or tela('ropa' + col, col, 1.2)
    def f():
        for i in range(n):
            o = box((w, d, h / n), (r.uniform(-.004, .004), r.uniform(-.004, .004), h / n * (i + .5)), mt, (0, 0, r.uniform(-.03, .03)), 0); s = o.modifiers.new('s', 'SUBSURF'); s.subdivision_type = 'SIMPLE'; s.levels = s.render_levels = 5; bv = o.modifiers.new('b', 'BEVEL'); bv.width = h / n * .48; bv.segments = 4
            tx = D.textures.new('t', 'CLOUDS'); tx.noise_scale = .09; q = o.modifiers.new('d', 'DISPLACE'); q.texture = tx; q.strength = .012; q.texture_coords = 'GLOBAL'
            for p in o.data.polygons: p.use_smooth = True
    return grp('ropa', f, loc, rot)
R = math.radians(9)
def en(x, y, z): return (-.16 + x * math.cos(R) - y * math.sin(R), .08 + x * math.sin(R) + y * math.cos(R), z)
prenda('#2f6ea5', en(-.155, .06, .014), 9, .27, .24, .05, 1); prenda('#e7e1d2', en(-.155, .055, .062), 12, .25, .22, .045, 2); prenda('#d9803a', en(-.15, .05, .104), 4, .25, .21, .04, 3)
prenda('#3b7a57', en(.15, .1, .014), 9, .25, .2, .06, 4); prenda('#b8405e', en(.15, .1, .072), 14, .24, .19, .05, 5)
prenda('#40506b', en(0, -.12, .014), 9, .54, .13, .075, 6); prenda('#8a3a2c', en(.13, -.115, .085), 6, .2, .12, .03, 8)
# a present and a parcel
rj = plain('papel-regalo', '#c2272d', .32, Coat_Weight=.4); do = plain('lazo', '#e8c45a', .3, .35)
def regalo():
    w, d, h = .17, .13, .09; box((w, d, h), (0, 0, h / 2), rj, bev=.003); box((.02, d + .002, h + .002), (0, 0, h / 2), do, bev=.001); box((w + .002, .02, h + .002), (0, 0, h / 2), do, bev=.001)
    for a in range(6): t = a * math.pi / 3; cinta([(0, 0, h + .002), (.024 * math.cos(t), .024 * math.sin(t), h + .032), (.048 * math.cos(t), .048 * math.sin(t), h + .024), (.04 * math.cos(t), .04 * math.sin(t), h + .006), (.004, 0, h + .003)], .016, do)
grp('regalo', regalo, en(.14, .1, .122), 26)
kraft = carton('kraft', '#b58a58')
def paquete():
    box((.27, .2, .15), (0, 0, .075), kraft, bev=.004); box((.05, .202, .152), (.0, 0, .075), plain('cinta-emb', '#c9a878', .2, Coat_Weight=.6), bev=.001)
    sheet(words(900, 600, [('PAQUETE', .2, 'sans', .13), ('CONTENIDO:', .45, 'sans', .07, None, .3), ('ropa y zapatos', .62, 'serifi', .1), ('~', .8, 'x', .03, '#333', .5, 2)], '#f7f5ef', '#1d1d1d'), .12, .08, (-.075, -.02, .1512), (0, 0, 4), .001)
grp('paquete', paquete, (.5, .2, 0), -17)
# declaration form and pen
sheet(words(1000, 1400, [('DECLARACIÓN', .09, 'sans', .052, '#12406b'), ('DE ADUANAS', .145, 'sans', .04, '#12406b'), ('Lo que traigo:', .24, 'serifb', .03, None, .3), ('regalos', .3, 'serifi', .036, '#1b2f78', .32), ('~', .36, 'x', .012, '#5a6a78', .5, 16), ('Firma', .9, 'serif', .024, None, .3)], '#f6f2e6', '#22303c'), .2, .28, (.3, -.2, .002), (0, 0, -14), .012)
boli((.345, -.23, .003), 62)
leo((.24, .26, 0), .118, -30, (-.4, -.15))
sign('ADUANA', .8, .2, (.62, 2.4, .22), -3, '#164a78', '#ffffff', 'sans', '#164a78', .62, '#0f3352')
ojo('large_corridor', .5, .8, .9); area((-1.2, -.6, 1.5), (0, 0, .1), .9, 16, (1, .93, .84))
camera((.32, -1.42, .68), (.07, .1, .185), 41, 3.2, (.05, .05, .15)); EXP = .1
