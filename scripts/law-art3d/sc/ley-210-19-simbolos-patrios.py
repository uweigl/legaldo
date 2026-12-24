from x_a import *
from x_c import patio
# the 27th of February at home: small paper flags in a jar, blue beside the pole and on top, and the first lines of the anthem
tablones(tex('wood_table_001', 1.4, '2k', tint='#ffe2bd'), 3, 1.3, 7, y=.22)
pared_tablas('#f3e3bd', 6, 3.2, 1.0, -.8, [(-.42, 1.42, 1.0, .86)]); ventana(-.42, 1.42, 1.0, .86, 1.0, -.8, '#ffffff', (0, 0), 0)
F = Image.new('RGB', (1200, 750), '#fdfcf7'); d = ImageDraw.Draw(F); W, H, c = 1200, 750, 75
A, R = '#002d8a', '#ce1126'
for x0, y0, x1, y1, q in ((0, 0, W / 2 - c, H / 2 - c, A), (W / 2 + c, 0, W, H / 2 - c, R), (0, H / 2 + c, W / 2 - c, H, R), (W / 2 + c, H / 2 + c, W, H, A)): d.rectangle((x0, y0, x1, y1), fill=q)
fp = os.path.join(assets3d.PH, f'w{os.getpid()}-band.png'); F.save(fp); pm = picmat(fp, .75)
def banderita(loc, h, rz, tilt, w=.17, seed=1):
    def f():
        cyl(.0028, h, (0, 0, 0), wood('palito', '#b98a52', '#d2a468', '#e6c592', .5, 2, 4), seg=16); ball(.006, (0, 0, h), plain('bolita', '#d9a93f', .3, 1)); hh = w * .625; v = []; fs = []; uv = []
        for i in range(41):
            for j in range(13): a, b = i / 40, j / 12; v.append((.002 + w * a, .010 * a * math.sin(a * 7 + seed) + .004 * math.sin(b * 3 + seed) * a, h - .012 - hh + hh * b - .008 * a * a)); uv.append((a, b))
        for i in range(40):
            for j in range(12): k = i * 13 + j; fs.append((k, k + 13, k + 14, k + 1))
        m = D.meshes.new('band'); m.from_pydata(v, [], fs); u = m.uv_layers.new(); [u.data[l.index].__setattr__('uv', uv[l.vertex_index]) for l in m.loops]; o = smooth(obj('band', m, pm)); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .0006
    return grupo(f, loc, rz, 1, tilt)
lathe([(0, 0), (.05, 0), (.062, .03), (.066, .1), (.06, .135), (.066, .142), (.062, .143), (.055, .134), (.06, .1), (.056, .03), (0, .01)], (-.4, .32, 0), plain('barro21', '#b8623a', .75), 64); lathe([(0, .12), (.058, .12)], (-.4, .32, 0), plain('aren21', '#d9c08f', .95), 32)
banderita((-.41, .335, .1), .42, -4, (0, -10), .2, 1); banderita((-.385, .32, .1), .33, 6, (0, 9), .2, 3); banderita((-.4, .3, .1), .24, -8, (4, 34), .19, 5) if False else None
P = words(1000, 1050, [('HIMNO NACIONAL', .13, 'sans', .082, '#a3161f'), ('Quisqueyanos', .33, 'serifb', .078, '#1d3557'), ('valientes, alcemos', .46, 'serifb', .078, '#1d3557'), ('nuestro canto', .59, 'serifb', .078, '#1d3557'), ('con viva emoción', .72, 'serifb', .078, '#1d3557'), ('Prud’Homme y Reyes', .89, 'serifi', .06)], '#fbf6e7', '#2b2118', '#b9a06a', 2)
sheet(P, .3, .315, (-.05, .02, .04), (13, 0, 7), .012, .001); box((.24, .05, .06), (-.065, .14, .028), wood('atril210', '#5a2c14', '#8a4e28', '#b0703c'), (0, 0, R_(7)), .004)
b = book('HISTORIA PATRIA', (.3, .16, 0), -10, .26, .2, .045, '#1d3a6a'); leo((.3, .17, .046), .105, -20, (-.5, -.3))
taza((-.26, -.06, 0), 30, '#f3efe6', True, 1.0) if False else None
# window: garden
patio(-1.2, 7, 4); palma((-1.6, 13, -1), 7, 1, 4, 3)
fondo('kloofendal_48d_partly_cloudy_puresky', .4, .7); sun(38, -36, 4, .6, (1, .88, .7)); area((1.2, -1.4, 1.5), (0, .1, .1), 1.4, 16, (1, .96, .9))
camera((.0, -1.3, .52), (-.02, .16, .2), 38, 5, (.05, .05, .15)); EXP = .05
