from x_e import *
# an electric car charging at a post by the kerb: the plug in the rear wing, the cable's loop, Leo on top of the charger
pt = pintura_carro('azulmar', '#1b7f8c'); blk = plain('goma5', '#121315', .55); al = plain('rin', '#c3c7ca', .28, 1); gris = plain('grisc', '#24282b', .4); wh = plain('blancoc', '#eef0ec', .3)
X0, L = .12, 3.4
def fl(x, z):   # y of the car's side: round corner at the left, a crease under the glass
    c = max(0, 1 - (x - X0) / .3); return .62 * (1 - math.sqrt(max(0, 1 - c * c))) + .05 * ((z - .66) / .3) ** 2 + .012 / (1 + math.exp((z - .79) * 90))
malla(lambda a, b: (X0 + L * a ** 1.6, fl(X0 + L * a ** 1.6, .3 + .66 * b), .3 + .66 * b), 110, 50, pt, .004)
def up(a, b, k=0): x = X0 + .1 + (L - .1) * a; t = min(1, (x - X0 - .1) / .55); return (x + .32 * b * (1 - t), fl(x, .96) + .02 + .26 * b + k, .96 + .4 * b * (.25 + .75 * t))
malla(lambda a, b: up(a, b * .1), 80, 4, pt); malla(lambda a, b: up(.0 + a, .1 + b * .8, .004), 80, 10, plain('vidrioc', '#0b1216', .03)); malla(lambda a, b: up(a, .9 + b * .3, 0), 80, 6, pt)
for a in (.3, .62): malla(lambda u, v: up(a + .012 * u, .1 + v * .8, -.004), 2, 8, blk)
malla(lambda a, b: (X0 + L * a, fl(X0 + L * a, .3) + .02, .18 + .14 * b), 60, 4, blk)
malla(lambda a, b: (X0 + .012 + .2 * a, fl(X0 + .012 + .2 * a, .8 + .1 * b) - .006, .8 + .11 * b), 24, 6, brillo('stop', '#c01410', 1.1))
wx = 1.12
cyl(.345, .02, (wx, .035, .32), blk, (90, 0, 0), 64); torus(.345, .011, (wx, .02, .32), blk, (90, 0, 0)); torus(.245, .07, (wx, .06, .3), blk, (90, 0, 0)); cyl(.215, .02, (wx, .03, .3), plain('rinf', '#3a3e41', .4, 1), (90, 0, 0), 48); torus(.212, .012, (wx, .01, .3), al, (90, 0, 0))
for k in range(5): a = R_(90 + 72 * k); box((.2, .02, .052), (wx + .105 * math.cos(a), -.003, .3 + .105 * math.sin(a)), al, (0, -a, 0), .008)
cyl(.036, .03, (wx, .008, .3), al, (90, 0, 0))
px, pz = .62, .77; py = fl(px, pz)
cyl(.078, .012, (px, py + .004, pz), gris, (90, 0, 0), 48); torus(.078, .005, (px, py - .006, pz), al, (90, 0, 0)); torus(.056, .004, (px, py - .012, pz), brillo('aro', '#35e07a', 5), (90, 0, 0))
cyl(.085, .008, (px + .15, py - .06, pz), pt, (90, 0, 68), 48)
def pis():
    cyl(.043, .07, (0, 0, 0), gris, (90, 0, 0), 40); tubo([(0, -.05, 0), (0, -.13, .006), (0, -.19, -.03), (0, -.22, -.09)], .026, gris); tubo([(0, -.06, .034), (0, -.13, .042), (0, -.16, .026)], .009, brillo('verde', '#2fb566', .5))
grupo(pis, (px, py - .008, pz))
cx, cy = -.42, .02
def pos():
    box((.16, .1, .98), (0, .02, .49), plain('postec', '#4a5054', .45, .6), bev=.012); box((.3, .24, .03), (0, .02, .015), al, bev=.006)
    rbox_ = box((.34, .15, .5), (0, -.03, 1.0), wh, bev=.045); box((.27, .012, .36), (0, -.104, 1.02), gris, bev=.02)
    im = Image.new('RGB', (900, 1200), '#0f1c1d'); d = ImageDraw.Draw(im); d.polygon([(500, 130), (300, 520), (430, 520), (380, 820), (610, 400), (470, 400)], fill='#54e58d'); d.text((450, 930), 'CARGANDO', font=tipo('sansb', 120), fill='#eafff1', anchor='mm'); [d.rounded_rectangle((150 + k * 125, 1040, 250 + k * 125, 1110), 12, fill='#54e58d' if k < 3 else '#28443a') for k in range(5)]
    sheet(guarda(im), .23, .307, (0, -.1115, 1.03), (90, 0, 0), rough=.2, glow=1.3, n=2); cyl(.03, .03, (.13, -.05, .8), gris, (90, 0, 0))
grupo(pos, (cx, cy, 0), 7)
tubo([(cx + .13, cy - .1, .8), (cx + .15, cy - .22, .72), (cx + .2, cy - .3, .4), (cx + .42, cy - .36, .16), (px - .12, py - .4, .28), (px, py - .28, .5), (px, py - .235, pz - .1)], .0145, blk)
leo((cx, cy - .0, 1.248), .125, 22, (.35, -.1))
ground(tex('asphalt_02', 2.4, '2k'), (60, 60), 20, .02); box((30, 1.6, .14), (0, 7.6, .05), tex('concrete_floor_worn_001', 2, '1k'), bev=.02)
casita((-3.0, 11.6, 0), 5, wall='#e8a24a', shut='#2f7a78', door='#8a2f24', w=6.2); casita((4.6, 13.4, 0), -6, wall='#e58f8a', shut='#f1ead8', door='#2f6f5f'); palma((.9, 15, 0), 8.5, 1, 5, 4); palma((-7.4, 16, 0), 9.5, 1, 8, -3); platano((1.0, 10.4, 0), 1.3, 3); platano((-6.6, 9.6, 0), 1.3, 6)
sky('kloofendal_48d_partly_cloudy_puresky', .45, 60); sun(27, -48, 5.4, .6, (1, .84, .62)); area((-1.2, -2.2, 1.8), (0, 0, .9), 1.2, 26, (1, .95, .88))
camera((-.2, -2.95, 1.3), (.22, .2, .93), 38, 5, (-.2, 0, 1.0)); EXP = .05
