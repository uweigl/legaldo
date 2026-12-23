from x_d import *
box((1.9, .85, .045), (0, .12, -.022), tex('american_walnut_veneer', 1.1, '2k', rough=.34), bev=.008)
box((6, .1, 3.6), (0, 2.5, .8), tex('plastered_wall_04', 2.4, '2k', tint='#e6c58c'), bev=0)
# shelves of case files
r = random.Random(7); wd = tex('rough_wood', .8, '1k', tint='#a87a54')
for z in range(5): box((2.6, .34, .03), (.75, 2.2, -.62 + z * .42), wd)
for x in (-.55, .75, 2.05): box((.04, .34, 2.2), (x, 2.2, .3), wd)
for z in range(5):
    x = -.5
    while x < 1.98:
        if abs(x - .72) < .06: x += .08; continue
        w = r.uniform(.05, .1); k = r.random(); c = r.choice(('#c9a469', '#b98d5c', '#d9c08a', '#8a9a86', '#a8573c')); box((w * .93, .26, r.uniform(.3, .36)), (x + w / 2, 2.17 + r.uniform(-.02, .02), -.44 + z * .42), carton('leg' + c, c), (0, r.uniform(-.05, .05), 0), .003); box((w * .6, .002, .09), (x + w / 2, 2.03, -.42 + z * .42), paper('et', '#f1ead6'), bev=0); x += w + r.uniform(.002, .02)
# wall calendar with the thirty days running
p = words(1000, 1200, [('PLAZO: 30 DÍAS', .09, 'sans', .07, '#ffffff')], '#f8f4ea'); from PIL import Image, ImageDraw; from rd3d import font
im = Image.open(p); im.paste('#b3282d', (0, 0, 1000, 210)); d = ImageDraw.Draw(im); d.text((500, 108), 'PLAZO: 30 DÍAS', font=font('sans', 92), fill='#ffffff', anchor='mm')
for i, t in enumerate('LMMJVSD'): d.text((95 + i * 135, 275), t, font=font('sans', 52), fill='#b3282d' if i == 6 else '#444', anchor='mm')
for k in range(30):
    i = k + 2; x, y = 95 + (i % 7) * 135, 375 + (i // 7) * 160; d.text((x, y), str(k + 1), font=font('sans', 62), fill='#222', anchor='mm')
    if k < 12: d.line((x - 42, y - 38, x + 42, y + 38), fill='#1f4f9c', width=9)
    if k == 29: d.ellipse((x - 62, y - 56, x + 62, y + 56), outline='#d2232a', width=11)
im.save(p)
def cal(): sheet(p, .3, .36, (0, 0, 0), (90, 0, 0), .006); box((.31, .008, .03), (0, 0, .185), plain('esp', '#30343a', .4, .6)); 
cl = grp('cal', cal, (-.36, .28, .195), 14); box((.32, .16, .02), (-.35, .3, .01), wood('base-cal', '#2c1408', '#5a2c14', '#8a4e28')); cl.rotation_euler[0] = math.radians(-12)
D1 = C.hoja(1240, 1650, [('RECURSO', .1, 'serifb', .046), ('CONTENCIOSO ADMINISTRATIVO', .15, 'serifb', .03)], y0=.22, y1=.72, tipo=18, firma_=True)
im = Image.open(D1); L = Image.new('RGBA', (700, 300), (0, 0, 0, 0)); d = ImageDraw.Draw(L); d.rounded_rectangle((12, 12, 688, 288), 26, outline='#b3202a', width=14); d.text((350, 150), 'RECIBIDO', font=font('sans', 116), fill='#b3202a', anchor='mm'); L = L.rotate(14, expand=True, resample=Image.BICUBIC); im.paste(L, (430, 1130), L); im.save(D1)
sheet(D1, .235, .313, (.04, -.13, .004), (0, 0, -8), .015); expediente('EXPEDIENTE', (.42, .1, 0), -16, seed=4, t=.045, ribbon=plain('cinta-v', '#2f5f8a', .5), col='#cfae74')
sello((.215, -.12, 0), 30, col='#7a2f16'); C.tampon((.3, -.18, 0), -20, '#8a1c22'); pluma((-.17, -.2, 0), 60)
leo((.1, .23, 0), .108, -2, (-.4, .0))
C.ventana((.05, .0, .1), 34, 62, 6.5, dist=1.7, w=1.5, h=1.1); ojo('old_room', .3, .5, .5); area((-.9, 1.0, 1.7), (.7, 2.2, .2), .8, 26, (1, .86, .66))
camera((.05, -1.05, .5), (.01, .08, .15), 40, 3, (.0, .0, .1)); EXP = .1
