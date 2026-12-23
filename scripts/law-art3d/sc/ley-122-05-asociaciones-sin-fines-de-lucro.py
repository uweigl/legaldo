from x_e import *
# the neighbourhood meets: white plastic chairs in a ring under the mango tree, the minute book on one, Leo first to arrive
ground(tex('park_dirt', 2.4, '2k'), (60, 50), 14, .04)
T = tex('bark_brown_02', 1.0, '2k'); tubo([(.55, 3.3, -.15), (.5, 3.3, .8), (.62, 3.25, 1.7), (.5, 3.3, 2.9)], .3, T, 10); [tubo([(.55, 3.3, 1.5), (.55 + dx * .5, 3.3 + dy * .5, 2.3), (.55 + dx, 3.3 + dy, 3.3)], .13, T, 8) for dx, dy in ((-1.7, -.3), (1.6, .3), (-.3, 1.2), (.7, -1.0))]
for a in range(7): t = a * .9; tubo([(.55 + .22 * math.cos(t), 3.3 + .22 * math.sin(t), .3), (.55 + .42 * math.cos(t), 3.3 + .42 * math.sin(t), .05), (.55 + .8 * math.cos(t + .2), 3.3 + .8 * math.sin(t + .2), -.06)], .075, T, 7)
r = random.Random(3); hojas_mesh([(.5 + r.uniform(-3.4, 3.4), 3.0 + r.uniform(-1.9, 2.4), 3.0 + r.uniform(-.25, .9), r.uniform(.5, .9)) for _ in range(60)], 34000, .5, leafmat('mgh', '#1f4a18', '#6f9a34', .35), 4, (.13, .22), .26); [mango((.5 + r.uniform(-1.8, 1.8), 2.3 + r.uniform(-.5, .8), 2.4 + r.uniform(-.1, .15)), (0, 90, r.uniform(0, 360)), 1.15, i) for i in range(9)]
S = [(-1.5, .75, 105), (-1.35, 1.7, 128), (-.62, 2.35, 155), (.45, 2.42, 182), (1.45, 2.0, 215), (1.85, 1.1, 246)]
ch = [model('plastic_monobloc_chair_01', (x, y, 0), a + 180, 1.0) for x, y, a in S]
bk = book(['LIBRO', 'DE ACTAS'], (1.42, 1.98, alt(1.42, 1.98, .7) + .003), 30, .22, .3, .035, '#5a1a1c')
leo((-.6, 2.24, alt(-.6, 2.2, .75)), .15, 14, (.1, .05))
letrero([('JUNTA DE', .28, .34, '#f6eeda'), ('VECINOS', .68, .42, '#f6eeda')], .74, .42, (.53, 2.97, 1.52), 2, '#1f6d6a', frame='#f6eeda')
t = model('folding_wooden_stool', (.25, .95, 0), 20, .9); h = size(t)[2][1]; greca((.16, .98, h), 200, 1.15); [taza((.25 + a, .9 + b, h), 40 * i, '#f3efe6', s=1.05) for i, (a, b) in enumerate(((.05, -.06), (.17, .05)))]
casita((-5.2, 11.5, 0), 14, wall='#e98f7a', shut='#f1ead8', door='#2f6f8f'); casita((4.6, 12.5, 0), -8, wall='#8cc6a0', door='#c8553d'); palma((-1.6, 17, 0), 9, 1, 4); platano((-1.4, 8.5, 0), 1.3, 5); platano((1.5, 10, 0), 1.35, 7); platano((8.4, 9, 0), 1.3, 9)
sky('kloofendal_48d_partly_cloudy_puresky', .75, 200); sun(23, -46, 6.2, .6, (1, .83, .58)); area((-1.5, -2.6, 2.4), (0, 2, .7), 2, 120, (1, .94, .85))
camera((-.35, -2.7, 1.38), (.08, 1.9, .98), 34, 4, (-.4, 2.1, .7)); EXP = .3
