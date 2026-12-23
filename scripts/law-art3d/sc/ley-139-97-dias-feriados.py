from x_c import *
from PIL import Image, ImageDraw
fondo('kloofendal_48d_partly_cloudy_puresky', .4, .75); sun(33, -48, 4.2, .6, (1, .88, .7))
box((3.4, .75, .05), (0, .1, -.025), tex('wood_planks', 1.1, '2k', tint='#e6f6ff'), bev=.008)
W, H = 1200, 1240; L = [('MAYO', .1, 'serifb', .1, '#ffffff')] + [(t, .235, 'sans', .034, '#7a5a3a', .13 + i * .123) for i, t in enumerate(('DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB'))]
for d_ in range(1, 32): c = (d_ + 4) % 7; f = (d_ + 4) // 7; L.append((str(d_), .32 + f * .115, 'serifb', .056, '#b3261e' if c == 0 or d_ == 4 else '#2b2118', .13 + c * .123))
p = words(W, H, L, '#fbf6ea'); im = Image.open(p); d = ImageDraw.Draw(im); im2 = Image.new('RGB', (W, H), '#fbf6ea'); d2 = ImageDraw.Draw(im2); d2.rectangle((0, 0, W, 225), fill='#c23a22'); im.paste(im2.crop((0, 0, W, 225)), (0, 0)); q = words(W, 225, [('MAYO', .54, 'serifb', .58, '#ffffff')], '#c23a22'); im.paste(Image.open(q), (0, 0)); d = ImageDraw.Draw(im)
x, y = W * (.13 + .123), H * (.32 + .115); [d.arc((x - 62 + k, y - 56 - k, x + 60 + k, y + 56 - k), 8 + k * 9, 352 + k * 14, fill='#1f56a8', width=8) for k in (0, 5)]; d.line((x - 300, y + 6, x - 290, y + 6), fill='#fbf6ea'); im.save(p)
def cal():
    sheet(p, .3, .31, (0, 0, .155), (90, 0, 0), .004); box((.3, .004, .31), (0, .004, .155), paper('pp2', '#efe6d2'), bev=0)
    for i in range(16): x = -.135 + i * .018; bpy.ops.mesh.primitive_torus_add(location=(x, .003, .31), rotation=(0, math.pi / 2, 0), major_radius=.008, minor_radius=.0011); o = bpy.context.object; o.data.materials.append(col('esp', '#dadada', .2, 1)); smooth(o)
grp(cal, (-.15, .2, 0), 8, 1.12, (-13, 0)); box((.28, .16, .008), (-.13, .27, .1), paper('cart', '#c9a878'), (rad(52), 0, rad(8)), 0)
pon('fishermans_hat', (.33, .05, 0), 25, 1); pon('round_spectacles', (-.02, -.12, 0), 150, 1.0); coco((-.5, .12, 0), .95)
leo((.13, .22, 0), .092, 8, (-.45, -.1))
cojin((.34, .22, .07), (.6, .28, .035), franjas('toal', ('#f4efe2', '#e0713a', '#f4efe2', '#e9b04a'), 11), (0, 0, 12)); cojin((.33, .21, .06), (.6, .28, .09), franjas('toal2', ('#2f8fa3', '#f4efe2'), 14), (0, 0, 8))
debajo(.8, playa, '#fff6e6'); debajo(.8, mar, 11); debajo(.8, palma, (3.4, 9, 0), 6.5, 1, 3, 6); debajo(.8, palma, (-3.6, 13, 0), 7.5, 1, 6, -5); debajo(.8, palapa, (1.6, 7.5, 0))
camera((.05, -1.25, .42), (.05, .2, .17), 40, 2.8, (-.05, .15, .18)); EXP = .3
