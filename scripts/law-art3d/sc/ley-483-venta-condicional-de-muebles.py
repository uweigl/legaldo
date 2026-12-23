from x_b import *
import os, assets3d, x_a as A
from PIL import Image, ImageDraw
# the kitchen table: the instalment card with nine of twelve squares stamped, the bike's keys and helmet; behind, the new fridge still with its ribbon
mesa('wood_table_001', 2.4, 1.0, 1.0, '#ffd9ae', y=-.12)
def tarjeta():
    w, h = 1500, 1080; im = Image.open(words(w, h, [('TARJETA DE CUOTAS', .1, 'serifb', .072)], '#f6ecd0', '#7a1f24', '#7a1f24')).convert('RGB'); d = ImageDraw.Draw(im); f = font('sans', 74); g = font('sans', 66)
    for k in range(12):
        c, r = k % 4, k // 4; x, y = 105 + c * 325, 215 + r * 262; d.rounded_rectangle((x, y, x + 305, y + 240), 16, outline='#7a1f24', width=6, fill='#fffaf0'); d.text((x + 26, y + 14), str(k + 1), font=f, fill='#7a1f24')
        if k < 9:
            s = Image.new('RGBA', (300, 130), (0, 0, 0, 0)); e = ImageDraw.Draw(s); e.rounded_rectangle((4, 4, 295, 125), 18, fill=(24, 128, 78, 255)); e.text((150, 65), 'PAGADO', font=g, fill=(255, 250, 235, 255), anchor='mm'); s = s.rotate(5 + (k * 5) % 7, expand=True, resample=Image.BICUBIC); im.paste(s, (x + 2, y + 84), s)
    return C_guarda(im)
def C_guarda(im): p = os.path.join(assets3d.PH, f'w{os.getpid()}-tarjeta.png'); im.save(p); return p
sheet(tarjeta(), .44, .317, (-.1, -.15, .002), (0, 0, 7), .02)
llavero((.215, -.2, .002), 40, ['MOTOR'], '#1f5f9a', 1.5)
A.casco_moto((-.47, .06, 0), 38, '#c8262e', 1.0)
leo((.27, .06, 0), .1, -30, (-.3, -.35))
for x, y in ((.12, -.26), (.145, -.235), (.105, -.225)): A.moneda((x, y, .001))
# the fridge
mt = plain('nevera', '#8fd0c4', .2, 0, Coat_Weight=1); cr = cromo()
with grp((-.04, 1.42, -.76), -7):
    b = box((.66, .58, 1.62), (0, 0, .86), mt, bev=.055); box((.6, .5, .08), (0, 0, .04), plain('zocalo', '#26292b', .5), bev=.004)
    box((.63, .05, .4), (0, -.3, 1.44), mt, bev=.024); box((.63, .05, 1.1), (0, -.3, .67), mt, bev=.024)
    for z, L in ((1.36, .16), (1.05, .26)): tube([(-.25, -.325, z - L / 2), (-.25, -.37, z - L / 2 + .02), (-.25, -.37, z + L / 2 - .02), (-.25, -.325, z + L / 2)], .011, cr)
    lz = plain('lazo', '#c4202c', .35, 0, Sheen_Weight=.4)
    box((.05, .004, 1.1), (.12, -.327, .67), lz, bev=0); box((.05, .004, .4), (.12, -.327, 1.44), lz, bev=0); box((.64, .004, .05), (0, -.328, 1.12), lz, bev=0)
    for q in (-1, 1): torus(.05, .014, (.12 + q * .06, -.345, 1.15), lz, (90, 0, 0), (1.25, .75, 1))
    ball(.024, (.12, -.352, 1.135), lz)
    sheet(words(1200, 520, [('A PLAZOS', .5, 'sans', .3)], '#f6d23c', '#5a1410', '#5a1410'), .32, .139, (-.04, -.335, 1.36), (90, -4, 0), .004)
pared('#f0c77a', 1.85, (-3, 3), hole=(1.15, .62, .8, .8), shut='#2f7f86')
box((8, 8, .04), (0, 1, -.78), tex('old_mosaic_floor', 1.6, '2k'), bev=0)
platano((2.9, 7.5, -.9), 1.0, 3); platano((5.2, 9, -.9), 1.2, 5)
area((-1.3, -1.2, 1.5), (0, .3, .1), .8, 30, (1, .92, .8)); area((.9, .2, 1.7), (-.1, 1, .3), .6, 14, (1, .9, .74)); hd('courtyard', .5, .5)
camera((-.05, -1.42, .58), (.0, .1, .23), 33, 4.5, (.0, -.05, .06)); EXP = .75
