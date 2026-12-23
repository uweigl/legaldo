from x_b import *
# a town-hall window: the bell, the stamp, the request received
box((2.6, .62, .05), (0, 0, -.025), tex('lacquered_cherry_wood', 1.1, '2k', tint='#ffd2a8'), bev=.01); box((2.6, .5, .9), (0, .02, -.5), tex('lacquered_cherry_wood', 1.1, '2k', tint='#ffd2a8'))
P = words(1300, 1680, [('SOLICITUD', .1, 'serifb', .055), ('~', .2, 'x', .013, '#4d4a44', .5, 20), ('~', .88, 'x', .01, '#4d4a44', .3, 1)], '#f8f4e8', '#2a2622'); from PIL import Image, ImageDraw
from rd3d import font
im = Image.open(P).convert('RGB'); st = Image.new('RGBA', (560, 230), (0, 0, 0, 0)); d = ImageDraw.Draw(st); c = (156, 28, 40, 215); d.rounded_rectangle((8, 8, 552, 222), 20, outline=c, width=11); F = font('sans', 92); b = d.textbbox((0, 0), 'RECIBIDO', font=F); d.text((280 - (b[2] + b[0]) / 2, 112 - (b[3] + b[1]) / 2), 'RECIBIDO', font=F, fill=c); st = st.rotate(11, expand=True, resample=3); im.paste(st, (640, 1080), st); im.save(P)
sheet(P, .216, .279, (-.12, -.09, .003), (0, 0, 9), .015); sheet(P, .216, .279, (-.1, -.07, .0008), (0, 0, 3), .0) if False else None
carpeta('EXPEDIENTE', (.34, -.05, 0), -17, '#c9a566', n=16)
sello((.045, -.135, 0), 24, s=1.05); box((.095, .062, .012), (.15, -.2, .006), plain('tinta', '#2b2d31', .4), (0, 0, .2), .003); box((.082, .05, .002), (.15, -.2, .0125), plain('almoh', '#6e1220', .95), (0, 0, .2), .0005)
timbre((-.33, -.03, 0), 1.0)
pick('stationery_supplies', 'pen_blue', (-.23, -.2, .003), 62); pick('stationery_supplies', 'pencilcup', (.1, .16, 0), 0, 1.2); [pick('stationery_supplies', k, (.1 + x, .16, .02), r, 1, tilt=(0, -78)) for k, x, r in (('pencil_new_a', .0, 20), ('pen_red', .01, 140), ('pencil_new_b', -.01, 250))]
leo((-.27, .16, 0), .072, 30, (.35, -.4))
# frame of the window and the office behind
fr = tex('lacquered_cherry_wood', 1.1, '2k', tint='#ffd2a8'); box((.07, .1, 1.5), (-.72, .33, .75), fr); box((.07, .1, 1.5), (.98, .33, .75), fr)
sign('VENTANILLA', .62, .13, (.12, .3, .5), 0, '#17395f', '#fff4dc', 'sans', '#fff4dc', .56); tube([(-.1, .31, .56), (-.1, .31, 1.2)], .003, acero()); tube([(.34, .31, .56), (.38, .31, 1.2)], .003, acero())
pared('#e6fff0', 3.3, (-4, 4), hole=(1.5, .75, 1.1, 1.2), shut='#f1ead8', open_=(100, 100)); 
sh = tex('brown_planks_09', 1, '2k', tint='#d0a070'); r = random.Random(3)
for z in (-.2, .22, .64, 1.06):
    box((2.7, .34, .03), (-1.1, 3.08, z), sh); x = -2.38
    while x < .2:
        w = r.uniform(.045, .075); h = r.uniform(.3, .34)
        if r.random() < .86: q = r.choice(('#7a2a22', '#28506e', '#3f5c3a', '#c9b080', '#5a4630', '#c9b080')); box((w - .004, .24, h), (x, 3.05, z + .015 + h / 2), paint('arch' + q, q, .7, .2, 3), (0, r.choice((0, 0, 0, .06)), 0), .003); box((w * .6, .004, .07), (x, 2.928, z + .2), paper(), bev=0)
        x += w
for x in (-2.45, .25): box((.04, .36, 1.9), (x, 3.08, .3), sh)
e = [silla((x, 2.0, -.95), 180 + x * 9) for x in (.55, 1.25)]; 
hd('kloofendal_43d_clear_puresky', .3, .5); platano((2.4, 6, -1), 1.1, 3); tierra('leafy_grass', 1.6, '#a9c95c', (60, 40), 24, z=-1)
sun(28, 142, 3.6, 1, (1, .88, .7)); area((-1.3, -1.0, 1.4), (0, 0, .05), .8, 24, (1, .92, .8)); area((-.6, 1.6, 2.2), (.2, 3.2, .3), 1.6, 110, (1, .93, .82))
camera((-.1, -1.18, .4), (.06, .1, .2), 38, 3.2, (-.05, -.08, .05)); EXP = .6
