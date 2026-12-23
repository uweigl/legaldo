from x_a import *
# a low coral wall by the road at dusk: a phone face up, white flowers in a jar
box((6, .42, .8), (0, .06, -.4), tex('coral_stone_wall', 1.3, '2k'), bev=.03)
debajo(.8, ground, tex('asphalt_02', 2.4, '1k'), (80, 60), 31, .02); debajo(.79, box, (80, .12, .004), (0, 5.2, 0), plain('raya', '#d9c24a', .8), bev=0)
W = words(700, 1530, [('No la comparta', .30, 'sans', .062, '#ffffff'), ('Detrás de esa foto', .40, 'sans', .034, '#c9d6e4'), ('hay una familia.', .45, 'sans', .034, '#c9d6e4'), ('BORRAR FOTO', .60, 'sans', .03, '#ffffff'), ('Cancelar', .70, 'sans', .024, '#9fb4cc')], '#16263c'); im = Image.open(W); d = ImageDraw.Draw(im); d.rounded_rectangle((60, 840, 640, 1000), 70, fill='#2f8f6a'); d.text((350, 918), 'BORRAR FOTO', font=font('sans', 72), fill='#fff', anchor='mm'); d.ellipse((290, 190, 410, 310), outline='#f2b437', width=12); d.line((308, 292, 392, 208), fill='#f2b437', width=12); d.text((350, 60), '6:40', font=font('sans', 38), fill='#dfe8f2', anchor='mm'); im.save(W)
telefono((-.08, .02, .086), 9, W, tilt=(58, 0), glow=1.3, s=1.35); ball(.05, (-.08, .13, .03), tex('concrete_wall_006', .5, '1k'), (1.5, 1, .9), sub=3)
gl = vidrio(); lathe([(0, .004), (.036, .004), (.038, 0), (.04, .01), (.04, .085), (.031, .1), (.031, .115), (.029, .115), (.029, .1), (.037, .084), (.037, .012), (0, .01)], (-.34, .1, 0), gl, 48); lathe([(0, .0105), (.0365, .0125), (.0365, .07), (0, .07)], (-.34, .1, 0), vidrio('agua', '#eaf4f2', 0, 1.33), 48)
lf = leafmat('hojaflor', '#2c5a24', '#6f9a3c', .3); pt = leafmat('petalo', '#efe9dc', '#fffdf6', .45); q = random.Random(4)
for k in range(13):
    a = k * 2.4; R1 = .035 + .06 * math.sqrt(k / 13); tip = Vector((-.34 + R1 * math.cos(a), .1 + R1 * math.sin(a), .24 - R1 * .5 + q.uniform(-.02, .02))); tubo([(-.34 - .01 * math.cos(a), .1 - .01 * math.sin(a), .015), (-.34 + .012 * math.cos(a), .1 + .012 * math.sin(a), .12), tuple(tip)], .0014, lf)
    dr = Vector((math.cos(a) * R1 * 9, math.sin(a) * R1 * 9 - .25, 1)).normalized(); qt = dr.to_track_quat('Z', 'Y'); v = []; f = []
    for ring, (np_, L, up) in enumerate(((9, .03, .35), (7, .022, .8))):
        for i in range(np_):
            b = 6.283 * i / np_ + ring * .3; D1 = Vector((math.cos(b), math.sin(b), 0)); S1 = Vector((-math.sin(b), math.cos(b), 0)); b0 = len(v)
            for j in range(5): u = j / 4; w = .0085 * math.sin(math.pi * min(1, .12 + u * .84)) ** .7; c = D1 * (L * u) + Vector((0, 0, L * up * u * (1 - .35 * u))); v += [tip + qt @ (c - S1 * w), tip + qt @ (c + Vector((0, 0, -.002))), tip + qt @ (c + S1 * w)]
            for j in range(4): x = b0 + 3 * j; f += [(x, x + 1, x + 4, x + 3), (x + 1, x + 2, x + 5, x + 4)]
    mesh('flor', v, f, pt, sm=True); ball(.0062, tuple(tip + dr * .006), plain('polen', '#e8b92a', .8), sub=2)
leo((.19, .08, 0), .064, -44, (-.2, -.6))
fondo('umhlanga_sunrise', .56, 1.1); sun(9, -148, 1.6, 1.5, (1, .6, .34)); area((-.9, -1.3, 1.1), (0, 0, .1), 1.4, 7, (.75, .84, 1)); area((1.1, -.9, .8), (.1, 0, .1), .7, 5, (1, .8, .6))
camera((.04, -.9, .3), (-.05, .08, .115), 43, 3.2, (-.05, .0, .1)); EXP = .1
