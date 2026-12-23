from x_d import *
box((1.9, .95, .04), (0, .12, -.02), tex('dark_wood', 1.1, '2k', rough=.32), bev=.008)
W, H = 1240, 1754
P = words(W, H, [('ACTO DE VENTA', .085, 'serifb', .034), ('DE INMUEBLE', .125, 'serifb', .022), ('~', .18, 'x', .0085, '#4a4038', .5, 26), ('El vendedor', .905, 'serifi', .017, None, .27), ('El comprador', .905, 'serifi', .017, None, .73), ('______________', .87, 'serif', .018, None, .27), ('______________', .87, 'serif', .018, None, .73)], '#f4ecd9', '#2a231d', None, 3)
from PIL import Image, ImageDraw
im = Image.open(P); d = ImageDraw.Draw(im); r = random.Random(5)
for x0, sd in ((.15, 2), (.6, 9)):
    r = random.Random(sd); pts = []
    for k in range(120): t = k / 119; pts.append((W * (x0 + .24 * t + .012 * math.sin(t * 31 + sd)), H * (.853 - .018 * math.sin(t * 24 + sd) * (1.25 - t) + .006 * math.sin(t * 57))))
    d.line(pts, fill='#1b2f78', width=5, joint='curve')
cx, cy = W * .5, H * .79
for rr, wd in ((92, 6), (68, 3)): d.ellipse((cx - rr, cy - rr, cx + rr, cy + rr), outline='#7d3b86', width=wd)
from rd3d import font
F = font('serifb', 24); d.text((cx, cy), 'NOTARIO', font=F, fill='#7d3b86', anchor='mm'); d.text((cx, cy + 30), 'PÚBLICO', font=font('serifb', 18), fill='#7d3b86', anchor='mm')
im.save(P)
box((.62, .44, .004), (-.03, -.02, .002), leather('carpeta', '#1f4a38', .5), (0, 0, .06), .002)
sheet(words(W, H, [('~', .1, 'x', .0085, '#4a4038', .5, 40)], '#eee3cb'), .216, .3, (-.085, -.03, .0046), (0, 0, 14), .02); sheet(P, .216, .3, (-.05, -.09, .0062), (0, 0, 6), .02)
pluma((.075, -.115, .0068), 70); sello((.165, .015, .0045), 24); 
grp('tampon', lambda: (box((.11, .07, .014), (0, 0, .007), plain('lata', '#23262b', .3, .8), bev=.003), box((.095, .056, .004), (0, 0, .014), plain('tinta', '#3f2350', .9), bev=.001)), (.2, -.09, .004), -18)
book(['PROTOCOLO'], (.42, .16, 0), 12, .24, .34, .055, '#5a1a14', sub=('ACTOS NOTARIALES',)); book('Leyes', (.41, .17, .055), 3, .18, .25, .032, '#1d3a2c')
expediente('PODER', (-.45, .2, 0), 18, seed=3, col='#c9a469', ribbon=plain('cinta-roja', '#a51d24', .45))
cafe((-.33, -.13, 0), 60)
leo((.13, .27, 0), .098, -26, (-.35, -.35))
ojo('photo_studio_loft_hall', .36, .6, 1); area((-1.4, .5, 1.1), (0, 0, .1), .7, 26, (1, .86, .66))
camera((.08, -.92, .58), (.03, .06, .118), 41, 3.2, (.05, .1, .1)); EXP = .1
