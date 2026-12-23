from x_a import *
# a members' meeting under the trees: chairs in a ring, a board, a megaphone waiting on a chair
box((30, 24, .1), (0, 8, -.05), tex('patterned_paving', 2.2, '2k'), bev=0)
r = random.Random(4)
for i in range(9): a = math.pi * (-.06 + 1.12 * i / 8); model('plastic_monobloc_chair_01', (.1 + 2.5 * math.cos(a), 2.6 + 1.9 * math.sin(a), 0), math.degrees(a) - 90 + r.uniform(-10, 10))
model('plastic_monobloc_chair_01', (.62, .9, 0), 22)
muro(tex('yellow_plaster', 2.0, '2k', tint='#ffe9b8'), 16, 3.8, 9, 0, 0, .2, [(-3.2, 1.7, 1.2, 1.4), (3.4, 1.7, 1.2, 1.4), (0, 1.1, 1.2, 2.2)]); ventana(-3.2, 1.7, 1.2, 1.4, 9, 0, '#f3ecdc', (1, 1), 50, shut='#2f7f86'); ventana(3.4, 1.7, 1.2, 1.4, 9, 0, '#f3ecdc', (1, 1), 50, shut='#2f7f86'); puerta(0, 9, 1.2, 2.2, '#2f7f86', 0, pers=True); [box((1.2, .05, 1.4), (x, 9.3, 1.7), plain('dark', '#2a2620', .9), bev=0) for x in (-3.2, 3.4)]
cs = ('#e0a81e', '#2f7f4f', '#d9669a', '#2f8f9a', '#e67c22', '#7a4fa0', '#f4efe2', '#8fb03a')
for (x0, y0, z0, x1, y1, z1, sg) in ((-4.6, 5.0, 2.5, 4.8, 4.6, 2.6, .4), (-5.4, 7.2, 2.95, 5.6, 7.4, 3.0, .4)):
    P = [(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, z0 + (z1 - z0) * u - sg * 4 * u * (1 - u)) for u in [i / 34 for i in range(35)]]; tubo(P[::2] + [P[-1]], .005, plain('hilo', '#efe8d6', .9))
    for i in range(34): a, b = Vector(P[i]), Vector(P[i + 1]); c = cs[(i * 3 + int(y0)) % 8]; t = r.uniform(-.06, .06); mesh('band', [a.lerp(b, .08), a.lerp(b, .92), a.lerp(b, .5) + Vector((t, t, -.27))], [(0, 1, 2)], leafmat('pap' + c, c, c, .4))
model('standing_chalkboard_01', (-.62, 1.25, 0), -10, .82)
def cartel(): CT = (tiza(1000, 1350, [('ASAMBLEA', .5, .2, .13), ('Un miembro,', .5, .46, .1), ('un voto', .5, .6, .1), ('Hoy, 6 p. m.', .5, .8, .08)], '#23262a')); return CT
posar(model('Megaphone_01', (0, 0, 0), 160, 1.0), .6, .85, .8)
flamboyan((-5.0, 6.2, 0), 4.0, 2.6, 800, 3); flamboyan((6.2, 7.2, 0), 4.2, 2.6, 800, 6)
leo((-.62, 1.28, 1.24), .1, 30, (.4, -.3))
fondo('kloofendal_48d_partly_cloudy_puresky', .5, .85); sun(38, -48, 4.6, .6, (1, .86, .66))
camera((.2, -1.75, 1.35), (.04, 1.6, .97), 33, 4, (.0, 1.1, .9)); EXP = .3
pegar(cartel(), .27, .63, .5, .72, rough=.9)
