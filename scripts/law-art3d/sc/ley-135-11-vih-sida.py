from x_b import *
# a rural clinic in the morning: the red ribbon, the treatment, the closed confidential folder
box((2.4, .8, .035), (0, 0, -.0175), tex('white_maple_veneer', 1, '2k', tint='#ffffff'), bev=.006)
carpeta('CONFIDENCIAL', (-.17, -.02, 0), 10, '#7fb0bd', n=8, ink='#a01f1c')
# satin ribbon, folded into its loop
rb = plain('raso', '#c4101c', .32, 0, Sheen_Weight=.4)
def cinta(P, w=.0062):
    v = []; f = []
    for i, p in enumerate(P):
        p = Vector(p); t = (Vector(P[min(i + 1, len(P) - 1)]) - Vector(P[max(i - 1, 0)])).normalized(); n = Vector((-t.y, t.x, 0)).normalized(); v += [p - n * w, p, p + n * w]
        if i: b = 3 * i; f += [(b - 3, b - 2, b + 1, b), (b - 2, b - 1, b + 2, b + 1)]
    o = mesh('cinta', v, f, rb, sm=True); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .0012; u = o.modifiers.new('u', 'SUBSURF'); u.levels = u.render_levels = 2; return o
with grp((-.13, -.12, .0155), -14, s_=1.75):
    P = []
    for i in range(41): u = i / 40; a = -1 + 2 * u; x = .034 * a * (1 if abs(a) > 1 else 1); q = abs(a); y = .062 - .15 * q ** 1.6 if q < 1 else 0; xx = (.024 * math.sin(q * 2.9) - (.036 * max(0, q - .55) / .45)) * (1 if a > 0 else -1); P.append((-xx, y, .002 + .009 * max(0, 1 - q * 1.5) + (.003 if a > 0 and q > .5 else 0)))
    cinta(P)
# medicines
wh = plain('frasco', '#f4f2ec', .35); am = NT('ambarf'); am.set(Base_Color=srgb('#c4620c'), Transmission_Weight=.8, Roughness=.08, IOR=1.2)
for x, y, m, h, r in ((.11, .02, am.mat, .092, .027), (.19, .06, wh, .105, .03)):
    lathe([(0, 0), (r * .95, 0), (r, .003), (r, h * .8), (r * .85, h * .86), (r * .85, h)], (x, y, 0), m, 48); lathe([(r * .93, h * .87), (r * .96, h * .88), (r * .96, h * 1.12), (r * .9, h * 1.14), (0, h * 1.14)], (x, y, 0), wh, 48)
    vs = []; uv = []; lb = words(900, 420, [('TRATAMIENTO', .3, 'sans', .22), ('~', .56, 'x', .05, '#4b6b7a', .5, 3)], '#fbfaf4', '#1d5a74', '#1d5a74')
    for i in range(31): a = math.radians(-90 + 150 * (i / 30 - .5)); vs += [((r + .0006) * math.cos(a), (r + .0006) * math.sin(a), q * h) for q in (.16, .7)]; uv += [(i / 30, 0), (i / 30, 1)]
    q = D.meshes.new('l'); q.from_pydata(vs, [], [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(30)]); u = q.uv_layers.new(); [u.data[l.index].__setattr__('uv', uv[l.vertex_index]) for l in q.loops]; o = smooth(obj('l', q, picmat(lb, .6), (x, y, 0)))
pl = plain('pastilla', '#f7f7f2', .4); pr = plain('pastillar', '#c9566a', .35)
for x, y, m in ((.095, -.1, pl), (.12, -.115, pr), (.105, -.13, pl), (.14, -.09, pr)): ball(.0068, (x, y, .0032), m, (1.5, 1, .5), (0, 0, x * 60), 3)
# glass of water
# stethoscope
tb = plain('goma3', '#1c3f6b', .4); tube([(-.42, .16, .006), (-.34, .2, .006), (-.33, .14, .006), (-.38, .07, .006), (-.42, .02, .006), (-.43, -.04, .006), (-.385, -.105, .006)], .0052, tb); lathe([(0, 0), (.02, 0), (.023, .003), (.023, .008), (.014, .012), (.008, .02), (0, .021)], (-.385, -.105, 0), cromo()); tube([(-.42, .16, .006), (-.5, .16, .008), (-.52, .24, .01)], .0035, cromo()); tube([(-.42, .16, .006), (-.44, .18, .008), (-.43, .27, .01)], .0035, cromo())
leo((.36, .14, 0), .082, -32, (-.4, -.4)); pick('potted_plant_04', 'potted', (-.52, .2, 0), 0, 1)
pared('#e6fffb', 1.3, (-3.4, 3.4), hole=(-.3, .78, 1.0, .9), shut='#e2785a', open_=(100, 100)); wt = tex('long_white_tiles', .9, '2k', tint='#ffffff'); box((6.8, .02, .95), (0, 1.29, -.42), wt, bev=0)
palma((-1.4, 12, -1), 6.4, 1, 3, 4); platano((-1.7, 5, -1), 1.1, 5); tierra('leafy_grass', 1.6, '#a9c95c', (80, 60), 32, z=-1); hd('kloofendal_43d_clear_puresky', .4, .6)
sun(30, -142, 4.4, .8, (1, .9, .74)); area((1.2, -1.3, 1.5), (0, 0, .1), 1.2, 20, (.95, .98, 1))
camera((-.0, -1.12, .43), (.04, .06, .16), 39, 3.2, (-.05, -.1, .03)); area((.5, .2, 1.8), (.3, 1.3, .5), 1.2, 30, (1, .97, .92)); EXP = .15
