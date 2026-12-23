from x_d import *
box((1.9, .95, .03), (0, .12, -.015), tex('plywood', 1.5, '2k', tint='#e6cfa8'), bev=.003)
from PIL import Image, ImageDraw; from rd3d import font
def plano():
    im = Image.open(words(2000, 1400, [], '#f3f3ee', stain=3)); d = ImageDraw.Draw(im); K = '#23406b'; d.rectangle((40, 40, 1960, 1360), outline=K, width=6)
    def m(x0, y0, x1, y1, w=14): d.line((x0, y0, x1, y1), fill=K, width=w)
    X0, Y0, X1, Y1 = 150, 160, 1420, 1180; d.rectangle((X0, Y0, X1, Y1), outline=K, width=18); m(640, Y0, 640, 620); m(640, 760, 640, Y1); m(X0, 620, 520, 620); m(1000, Y0, 1000, 520); m(1000, 640, X1, 640); m(640, 760, 900, 760); m(1000, 900, 1000, Y1); m(1130, 900, X1, 900)
    for x, y, r, a in ((640, 620, 140, 90), (520, 620, 120, 0), (1000, 520, 120, 90), (900, 760, 110, 270), (1000, 900, 130, 0)): d.arc((x - r, y - r, x + r, y + r), a, a + 90, fill=K, width=4)
    for t, x, y in (('SALA', 820, 420), ('COCINA', 1210, 380), ('HABITACIÓN', 390, 380), ('HABITACIÓN', 390, 880), ('BAÑO', 1210, 1040), ('BALCÓN', 820, 1000)): d.text((x, y), t, font=font('sans', 40), fill=K, anchor='mm')
    for x in (X0, 640, 1000, X1): d.line((x, 1220, x, 1300), fill=K, width=3)
    d.line((X0, 1260, X1, 1260), fill=K, width=3); d.rectangle((1500, 900, 1930, 1330), outline=K, width=5)
    for i, (t, z) in enumerate((('APARTAMENTO', 46), ('EN PLANOS', 46), ('Planta tipo', 40))): d.text((1715, 980 + i * 100), t, font=font('sans' if i < 2 else 'serifi', z), fill=K, anchor='mm')
    for k in range(6): d.line((1500, 200 + k * 90, 1900, 200 + k * 90), fill='#8ea2bd', width=5)
    p = os.path.join(PH, f'plano{os.getpid()}.png'); im.save(p); return p
PL = plano(); sheet(PL, .78, .546, (-.06, -.07, .003), (0, 0, 6), .02, .0008)
def rollo(loc, rot, col='#eef0ee', L=.6, r=.022): return lathe([(r * .8, 0), (r, 0), (r, L), (r * .8, L), (r * .8, 0)], loc, paper('rollo' + col, col), 40, (math.pi / 2, 0, math.radians(rot)))
rollo((.62, .52, .022), -70); rollo((.6, .46, .021), -58, '#dfe6ee')
# white card model of the tower
bc = paper('maqueta', '#f7f5ee'); gl = plain('vm', '#7fb3c4', .1, 0, Coat_Weight=1, Alpha=1)
def torre():
    box((.3, .24, .014), (0, 0, .007), tex('kitchen_wood', .6, '1k'), bev=.002); box((.27, .21, .003), (0, 0, .0155), plain('gramam', '#7f9a5a', .9), bev=0); n = 9; h = .04
    for i in range(n):
        z = .017 + i * h; box((.13, .1, .005), (0, 0, z + .0025), bc, bev=.0005); box((.112, .08, h - .005), (0, .004, z + .005 + (h - .005) / 2), gl, bev=0)
        for x in (-.062, -.02, .02, .062): box((.0035, .1, h - .004), (x, 0, z + h / 2 + .001), bc, bev=0)
        for s in (-1, 1): box((.04, .018, .0035), (s * .041, -.057, z + .002), bc, bev=0); box((.04, .0015, .013), (s * .041, -.0655, z + .009), bc, bev=0)
    box((.14, .11, .005), (0, 0, .017 + n * h + .002), bc, bev=.0005); box((.045, .04, .025), (.02, .01, .017 + n * h + .016), bc, bev=.0005)
    tr = plain('arbolm', '#5f8a3c', .9)
    for x, y in ((-.11, -.07), (.1, -.075), (-.115, .03), (.115, .05), (.075, -.085)): lathe([(.0015, 0), (.0015, .022)], (x, y, .017), wood('tm'), 8); ball(.015, (x, y, .05), tr, (1, 1, 1.15), sub=2)
grp('torre', torre, (-.33, .2, 0), 18, 1.05)
# keys with their tag, helmet, pencil, scale ruler
grp('llavero', lambda: (llave((.0, 0, 0), 20, 1.5), llave((.004, .004, .002), -14, 1.45, '#b9bcc0'), llave((0, .002, .004), 50, 1.3), B.torus(.013, .0014, (-.008, 0, .004), plain('acero', '#d4d7da', .16, 1)) if hasattr(B, 'torus') else None), (.1, -.2, .005), -20)
etiqueta(['SU APARTAMENTO'], (.02, -.225, .006), (0, 0, 14), .085, .034, '#d9482f', '#ffffff', [(.056, -.217, .008), (.075, -.205, .009), (.09, -.2, .007)], 'sans', .34)
B.casco((.42, .08, 0), 150, col='#f2f0e8', s=1.0)
C.lapiz((.24, -.2, .006), 70); box((.3, .03, .003), (-.2, -.27, .006), plain('regla', '#e6c04a', .35), (0, 0, .2), .0005)
leo((.13, .3, 0), .1, -30, (-.4, -.1))
ojo('interior_construction' if 0 else 'abandoned_construction', .78, .9, 1.0); sun(30, 66, 3.6, .7, (1, .86, .66))
camera((.05, -1.12, .56), (.02, .1, .15), 40, 3.2, (-.05, .02, .1)); EXP = 0
