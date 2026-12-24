from x_a import *
from x_c import pon, granos, _sz
import x_c as C
# the corner shop's counter: a true pound of beans, brass weights, and the blue sticker on the scale
tablones(tex('wood_table_001', 1.4, '2k', tint='#ffdcb0'), 3.2, 1.2, 6, y=.2)
C.estante(-2, 2, 1.25, (.02, .36, .7, 1.04), 3, .26)
wt = paint('bal166', '#f1ead8', .35, .2, 5, .1, '#8f938f'); st = plain('ace166', '#d3d7d8', .22, 1)
def bascula():
    prism = [(-.13, -.1), (.13, -.1), (.13, .1), (-.13, .1)]
    lathe([(0, 0), (.13, 0), (.135, .012), (.12, .03), (.1, .2), (.085, .235), (0, .235)], (0, 0, 0), wt, 72).scale = (1, .72, 1)
    im = Image.new('RGB', (900, 900), '#fdfaf0'); d = ImageDraw.Draw(im); d.ellipse((12, 12, 888, 888), outline='#1d3557', width=16)
    for i in range(50):
        a = R_(-90 + i * 7.2); L = 60 if i % 5 == 0 else 32; d.line((450 + 410 * math.cos(a), 450 + 410 * math.sin(a), 450 + (410 - L) * math.cos(a), 450 + (410 - L) * math.sin(a)), fill='#23201c', width=9 if i % 5 == 0 else 5)
        if i % 5 == 0: d.text((450 + 300 * math.cos(a), 450 + 300 * math.sin(a)), str(i // 5), font=font('sans', 82), fill='#1d3557', anchor='mm')
    d.text((450, 640), 'libras', font=font('serifi', 74), fill='#23201c', anchor='mm'); a = R_(-90 + 36); d.line((450 - 70 * math.cos(a), 450 - 70 * math.sin(a), 450 + 330 * math.cos(a), 450 + 330 * math.sin(a)), fill='#c8222b', width=17); d.ellipse((420, 420, 480, 480), fill='#c8222b')
    fp = os.path.join(assets3d.PH, f'w{os.getpid()}-dial.png'); im2 = Image.new('RGBA', (900, 900), (0, 0, 0, 0)); im.save(fp)
    n = 64; v = [(0, 0, 0)] + [(.083 * math.cos(2 * math.pi * k / n), .083 * math.sin(2 * math.pi * k / n), 0) for k in range(n)]; m = D.meshes.new('dial'); m.from_pydata(v, [], [(0, k + 1, (k + 1) % n + 1) for k in range(n)]); u = m.uv_layers.new(); [u.data[l.index].__setattr__('uv', (v[l.vertex_index][0] / .166 + .5, v[l.vertex_index][1] / .166 + .5)) for l in m.loops]; obj('dial', m, picmat(fp, .5), (0, -.1062, .125), (R_(90), 0, 0)); cyl(.09, .05, (0, -.055, .125), wt, (90, 0, 0), 72); torus(.0865, .0055, (0, -.105, .125), st, (90, 0, 0))
    cyl(.018, .03, (0, 0, .23), st); lathe([(0, .258), (.06, .259), (.125, .268), (.165, .295), (.168, .297), (.163, .3), (.124, .274), (.06, .264), (0, .263)], (0, 0, 0), st, 72)
grupo(bascula, (-.14, .26, 0), 5, 1.15)
fr = C.col('habich', '#8c2a22', .3); granos(330, (-.14 - .135, -.14 + .135, .26 - .135, .26 + .135), .318, fr, 3, .0125, True, .05); ball(1, (-.14, .26, .31), C.col('hab2', '#4a1410', .6), (.125, .125, .05))
# blue sticker of the check, hung on a card at the scale's foot
sheet(words(900, 620, [('BALANZA', .3, 'sans', .22, '#ffffff'), ('VERIFICADA', .67, 'sans', .165, '#ffe39a')], '#1f5fa8', '#ffffff', '#ffffff'), .21, .1447, (-.42, .05, .072), (74, 0, 10), 0, .0012); box((.12, .03, .014), (-.415, .08, .007), wood('pie166', '#5a2c14', '#8a4e28', '#b0703c'), (0, 0, R_(10)), .002)
br = plain('lat166', '#c79a3f', .24, 1)
for x, y, q in ((.1, -.02, 1.0), (.175, -.035, .8), (.235, -.03, .62)): lathe([(0, 0), (.026, 0), (.027, .002), (.027, .04), (.024, .044), (.009, .047), (.008, .054), (.014, .062), (.012, .07), (0, .073)], (x, y, 0), br, 48).scale = (q, q, q)
C.saco((-.52, .42, 0), 12, .3, .3, .22, None, C.col('arr166', '#f1e9d2', .5), seed=4)
b = cajamadera((.36, .27, 0), -9, .27, .2, .1, (), '#e2c08c', False); leo((.36, .27, .122), .105, -20, (-.55, -.05))
fondo('bush_restaurant', .5, .6, '1k'); area((-1.2, -1.2, 1.6), (0, .2, .15), .8, 26, (1, .9, .74)); area((1.2, -1.3, 1.2), (.1, .2, .2), 1.2, 14, (1, .97, .92)); area((0, .5, 1.7), (0, 1.1, .5), .8, 12, (1, .82, .6))
camera((-.03, -1.25, .5), (-.03, .2, .22), 38, 4, (-.05, .16, .2)); EXP = .45
