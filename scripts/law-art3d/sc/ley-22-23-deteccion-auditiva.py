from x_d import *
# room: pale green plaster, window with a flamboyán outside
wl = tex('plastered_wall_02', 2.2, '2k', tint='#cfe6d2'); y = 1.15; fl = -.95
box((4, 3.4, .04), (0, 0, fl), tex('floor_tiles_06', 1.6, '2k'), bev=0)
box((1.9, .12, 3), (-1.35, y, fl + 1.5), wl, bev=.004); box((1.9, .12, 3), (1.85, y, fl + 1.5), wl, bev=.004); box((1.3, .12, .95), (.25, y, fl + .45), wl, bev=0); box((1.3, .12, .9), (.25, y, 1.6), wl, bev=0)
wd = paint('marco', '#f3efe2', .5, .35); [box((.06, .16, 1.24), (.25 + s * .63, y - .02, .57), wd) for s in (-1, 0, 1)]; box((1.34, .16, .06), (.25, y - .02, 1.17), wd); box((1.46, .26, .05), (.25, y - .08, -.03), wd)
for sx in (-1, 1): 
    for k in range(11): box((.56, .008, .05), (.25 + sx * .315, y - .01, .72 + k * .042), wd, (.75, 0, 0), .001)
# the bassinet
ac = vidrio('acrilico', '#f4fbff', .03, True, .1); bl = plain('esmalte', '#f4f4f0', .3, Coat_Weight=.5); W, Dd, H = .74, .42, .23
def cuna():
    for s in (-1, 1): box((W, .006, H), (0, s * Dd / 2, H / 2), ac, (s * -.09, 0, 0), .002); box((.006, Dd, H), (s * W / 2, 0, H / 2), ac, (0, s * .09, 0), .002)
    box((W, Dd, .008), (0, 0, 0), bl, bev=.003); r = plain('canto-ac', '#dff0f5', .1, Transmission_Weight=.5)
    x, yy = W / 2 + .011, Dd / 2 + .011; tubo([(-x, -yy, H), (x, -yy, H), (x, yy, H), (-x, yy, H)], .006, r, True, smoothit=False)
    for s in (-1, 1): tubo([(-W / 2 - .02, s * .2, -.03), (W / 2 + .02, s * .2, -.03)], .011, bl, smoothit=False); box((.03, .03, .9), (s * .33, .0, -.48), bl)
    cojin(W - .05, Dd - .05, .055, tela('colchon', '#fbfaf5', 1.5), (0, 0, .006), 0, .15, .002, 7, 2)
grp('cuna', cuna, (-.14, .1, 0), 6)
prenda('#f2cf6b', (-.27, .11, .062), 10, .28, .27, .055, 3); prenda('#cfe3ee', (-.27, .11, .115), 4, .24, .22, .03, 5)
# knitted cap
def gorro():
    n = 72; m = 40; v = []; f = []; R = .062; hh = .078
    for j in range(m + 1):
        q = j / m; r_ = R * (1.06 if q < .16 else math.cos(max(0, (q - .16) / .84) * math.pi / 2) ** .62); z = hh * (q if q > .16 else q)
        for i in range(n): a = 2 * math.pi * (i + .5 * (j % 2)) / n; b = .0016 * math.sin(a * 36) * (1 if q > .16 else 1.6) + .0012 * math.cos(j * math.pi); v.append(((max(r_, .001) + b) * math.cos(a), (max(r_, .001) + b) * math.sin(a) * .92, z))
    for j in range(m): f += [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for i in range(n)]
    mesh('gorro', v, f, tela('lana', '#e98d7b', 1.4, .95, 1), sm=True); r = random.Random(2); w = tela('lana2', '#fff3e2', 1.2, .95, 1)
    for i in range(130): d = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))).normalized(); o = tubo([Vector((0, 0, hh + .012)), Vector((0, 0, hh + .012)) + d * .012 + Vector((r.uniform(-.004, .004), 0, 0)), Vector((0, 0, hh + .012)) + d * .021], .0011, w)
0 and grp('gorro', gorro, (.03, .06, .062), 20, 1.1)
# the tester: small box with a wave on its screen, thin cable, soft ear tips
scr = words(700, 460, [('AUDICIÓN', .13, 'sans', .13, '#9fe8d6')], '#0f2a30', '#9fe8d6'); from PIL import Image, ImageDraw
im = Image.open(scr); d = ImageDraw.Draw(im); d.line([(40 + x, 260 - 95 * math.sin(x / 26) * math.exp(-((x - 300) / 170) ** 2)) for x in range(0, 620, 4)], fill='#69f0c8', width=9); d.line((40, 390, 660, 390), fill='#2c6660', width=4); [d.rounded_rectangle((60 + 120 * k, 330 + 9 * (k % 3), 130 + 120 * k, 388), 6, fill='#2fb893') for k in range(5)]; im.save(scr)
def aparato():
    b = plain('ap', '#e9edec', .4); box((.115, .2, .032), (0, 0, .017), b, bev=.012); box((.092, .066, .003), (0, .045, .033), plain('bisel', '#0b0c0e', .12, Coat_Weight=1), bev=.001); sheet(scr, .086, .0565, (0, .045, .0349), rough=.15, glow=1.2, n=2)
    for i in range(3): lathe([(0, 0), (.0095, 0), (.0095, .003), (.008, .0045), (0, .0045)], (-.03 + .03 * i, -.03, .0325), plain('bot%d' % i, ('#2f9c86', '#d6d9d8', '#d5654a')[i], .45), 28)
    c = plain('cable', '#f5f5f2', .45); tubo([(0, .1, .017), (.0, .15, .01), (.08, .2, .004), (.17, .14, .004), (.15, .03, .004), (.1, -.04, .004)], .0022, c)
    for q, (a, b_) in enumerate((((.1, -.04, .004), (.115, -.12, .006)), ((.1, -.04, .004), (.17, -.1, .006)))):
        tubo([a, ((a[0] + b_[0]) / 2 + .012, (a[1] + b_[1]) / 2, .004), b_], .0016, c); lathe([(0, 0), (.006, 0), (.006, .014), (.003, .016), (.0045, .018), (.0095, .02), (.0085, .028), (.005, .033), (0, .034)], b_, plain('punta', ('#3fa7d6', '#e2574c')[q], .5, Subsurface_Weight=.2), 28, (math.pi / 2, 0, .3 * q))
mt = paint('mesita', '#f1ede0', .5, .3); box((.62, .5, .03), (.62, .02, -.015), mt, bev=.006); box((.56, .44, .8), (.62, .02, -.45), mt, bev=.004)
grp('aparato', aparato, (.5, -.05, 0), 10, 1.15)
leo((.68, .13, 0), .118, -34, (-.4, -.35))
ojo('qwantani_mid_morning_puresky', .3, 1.2, 1.2); sun(30, -152, 3.6, 1, (1, .87, .7)); area((-1.4, -1.3, 1.5), (0, 0, .1), 1.8, 42, (.97, .98, 1)); area((1.2, -.4, 1.9), (.1, .3, 0), 1.4, 22, (1, .95, .86))
ground(tex('leafy_grass', 2, '1k', tint='#a9c95c'), (60, 40), 24, .1).location.z = -2.2
platano((-.6, 5.5, -2.7), 1.15, 3); platano((.9, 6.5, -2.9), 1.25, 9); palma((.6, 13, -2.2), 6.2, 1, 5, 3)
sign(['TAMIZAJE', 'AUDITIVO'], .36, .17, (-.67, 1.07, .44), 0, '#fffaf0', '#1f7a72', 'sans', '#1f7a72', .7)
from x_d import ball as _b
camera((.16, -1.42, .62), (.2, .1, .14), 40, 3.2, (.35, .02, .08)); EXP = .1
