from x_d import *
box((1.9, .75, .045), (0, .1, -.022), tex('old_planks_02', 1.0, '2k', tint='#e8b98a'), bev=.01); box((1.9, .03, .7), (0, -.26, -.39), tex('blue_painted_planks', 1.1, '2k', tint='#8fe0d2'), bev=0)
C.estante(-1.9, 1.9, 1.65, (-.5, -.1, .32, .74), 4, mat=tex('distressed_painted_planks', 1.6, '2k', tint='#7fd6cb')); box((6, .1, 3.4), (0, 1.95, .5), tex('peeling_painted_wall', 2, '2k', tint='#9fe0d8'), bev=0)
cachimba((-.08, .07, 0), 20, 1.04)
etiqueta(['INCAUTADA'], (.055, -.13, .0125), (12, 0, 16), .16, .065, '#f2c521', '#23180a', [(-.005, -.147, .015), (-.03, -.1, .05), (-.09, .03, .3), (-.12, .05, .385)], 'sans', .24)
# the round sign
p = words(900, 900, [], '#f7f3e8'); from PIL import Image, ImageDraw
im = Image.open(p); d = ImageDraw.Draw(im); K = '#1d1d1d'; d.ellipse((330, 520, 570, 730), fill=K); d.rectangle((425, 280, 475, 540), fill=K); d.polygon([(385, 280), (515, 280), (490, 215), (410, 215)], fill=K); d.rectangle((370, 285, 530, 305), fill=K); d.line([(470, 400), (600, 380), (680, 460), (650, 600), (700, 690)], fill=K, width=22, joint='curve'); d.ellipse((60, 60, 840, 840), outline='#c81e26', width=80); d.line((190, 190, 710, 710), fill='#c81e26', width=76); im.save(p)
def letrero():
    box((.36, .014, .47), (0, .008, 0), tex('kitchen_wood', .6, '1k'), bev=.004); sheet(words(1000, 1300, [('AQUÍ', .74, 'sans', .1, '#b3151d'), ('NO SE FUMA', .87, 'sans', .1, '#b3151d')], '#f7f3e8'), .34, .45, (0, 0, 0), (90, 0, 0)); sheet(p, .29, .29, (0, -.001, .068), (90, 0, 0), thick=.0003)
grp('letrero', letrero, (.33, .17, .235), -13, 1, (-9, 0))
for i, (a, b, x, y, r) in enumerate(((6, 6, -.42, -.1, 20), (6, 3, -.375, -.075, 112), (3, 1, -.33, -.09, 110), (5, 5, -.46, -.02, -30), (2, 4, -.3, -.17, 50))): domino(a, b, (x, y, 0), r)
C.botella((-.7, .28, 0), '#4a2a10', .25, .032)
leo((-.4, .2, 0), .108, 34, (.4, -.1))
# hanging bulb
bl = NT('bombillo'); bl.set(Base_Color=(1, .8, .5, 1), Emission_Color=(1, .62, .28, 1), Emission_Strength=14); ball(.032, (-.62, .75, .72), bl.mat, (1, 1, 1.15)); lathe([(0, 0), (.016, 0), (.018, .05), (0, .055)], (-.62, .75, .75), plain('zoc', '#1c1a18', .5), 24); tubo([(-.62, .75, .8), (-.62, .75, 2)], .003, plain('zoc', '#1c1a18', .5), smoothit=False)
B.punto((-.62, .72, .66), 9, (1, .62, .3), .04); area((1.1, -.9, 1.1), (0, 0, .15), .7, 9, (1, .74, .48)); area((-1.2, -1.0, .9), (0, .1, .2), .8, 5, (.5, .66, 1))
ojo('qwantani_dusk_2_puresky', .5, .25)
camera((.03, -1.36, .43), (-.01, .1, .215), 41, 2.8, (.0, .06, .2)); EXP = .9
