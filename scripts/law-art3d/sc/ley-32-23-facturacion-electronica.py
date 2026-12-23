from x_e import *
# a hardware shop open to the street: the tablet on the counter shows the accepted e-CF, paint tins, rope and tools
tablones(tex('wood_table_worn', 1.0, '2k', tint='#fff0dc'), 2.6, .8, 4, y=.1, th=.05)
im = Image.new('RGB', (1000, 1400), '#f7f9fb'); d = ImageDraw.Draw(im); d.rectangle((0, 0, 1000, 230), fill='#12397c'); d.text((500, 115), 'Factura electrónica', font=tipo('sansb', 96), fill='white', anchor='mm')
for i, a in enumerate(('Martillo', 'Clavos', 'Pintura')): d.text((90, 330 + i * 95), a, font=tipo('sans', 66), fill='#3a4048', anchor='lm'); d.text((910, 330 + i * 95), 'RD$ · · ·', font=tipo('sans', 66), fill='#3a4048', anchor='rm')
d.line((90, 600, 910, 600), fill='#9aa4b0', width=5); d.ellipse((370, 660, 630, 920), fill='#1f9a55'); d.line((432, 792, 484, 846, 574, 732), fill='white', width=34, joint='curve'); d.text((500, 1040), 'ACEPTADO', font=tipo('sansb', 140), fill='#1f7d47', anchor='mm'); d.text((500, 1210), 'e-CF', font=tipo('sansb', 130), fill='#12397c', anchor='mm'); p = guarda(im)
def tb(): box((.2, .009, .275), (0, 0, .1375), plain('tab', '#17181b', .25, .5), bev=.004); box((.192, .001, .267), (0, -.0046, .1375), plain('tabv', '#050506', .05), bev=0); sheet(p, .18, .252, (0, -.0056, .1375), (90, 0, 0), rough=.25, glow=.75, n=2, thick=.0001)
e = grupo(tb, (.1, .06, .02), 6); e.rotation_euler[0] = R_(-15); mt = plain('pie', '#8f9499', .3, 1); cyl(.075, .008, (.1, .13, 0), mt, bev=.003); tubo([(.1, .15, .005), (.1, .17, .08), (.1, .13, .14)], .007, mt)
def lata(x, y, col, z=0, r=.055, h=.125):
    lathe([(0, 0), (r, 0), (r, .004), (r - .002, .006), (r - .002, h - .006), (r, h - .004), (r, h), (r - .006, h), (r - .008, h - .006), (r - .016, h - .003), (0, h - .003)], (x, y, z), plain('hoja', '#b9bcc0', .28, 1), 48); lathe([(r - .001, .018), (r - .001, h - .02)], (x, y, z), paint('et' + col, col, .4, .2, 8, .05, '#ddd3c0'), 48); lathe([(r - .0006, h * .42), (r - .0006, h * .62)], (x, y, z), plain('etb', '#f0ead9', .5), 48)
for x, y, c, z in ((.36, .18, '#b52f24', 0), (.485, .16, '#1f6d8a', 0), (.42, .17, '#d9a21c', .125)): lata(x, y, c, z)
model('cross_pein_hammer', (-.05, -.13, .017), 100, 1, tilt=(90, 0)); r = random.Random(3); st = plain('clavo', '#8d9196', .35, 1)
for i in range(18): lathe([(0, 0), (.0008, .004), (.0013, .005), (.0013, .048), (.0036, .0485), (.0036, .05), (0, .05)], (.26 + r.uniform(-.045, .045), -.12 + r.uniform(-.03, .03), .0016 + .002 * (i % 3)), st, 10, (R_(90), 0, r.uniform(0, 6.2)))
leo((-.25, .14, 0), .092, 34, (.6, -.05))
def g():
    box((8, 6, .1), (0, 2, -.05), tex('worn_tile_floor', 1.5, '2k'), bev=0); ventana_patio(2.7, -.75, 1.0, 1.5, 1.35, '#5fb0aa', '#f4eedd', '#c8553d', planks=True)
    m = tex('oak_veneer_05', .9, '2k', tint='#d9b083')
    for z in (.72, 1.1, 1.48, 1.86): 
        box((1.5, .3, .03), (1.45, 2.5, z), m); [lata(.85 + k * .135 + r.uniform(-.008, .008), 2.45, r.choice(('#b52f24', '#1f6d8a', '#d9a21c', '#2f7a4a', '#d9702c', '#e9e2d0')), z + .015, .058, .14 + .03 * (k % 3 == 0)) for k in range(9) if r.random() < .93]
    for x in (.72, 2.18): box((.04, .3, 1.5), (x, 2.5, 1.3), m)
debajo(.95, g)
sky('kloofendal_48d_partly_cloudy_puresky', .7, 60); sun(28, 140, 5, .6, (1, .85, .62)); area((-1.2, -1.2, 1.2), (0, .1, .1), .8, 17, (1, .94, .84)); area((1.2, 1.2, 1.5), (1.3, 2.5, .3), .8, 30, (1, .93, .82)); area((1.3, -.7, 1.0), (.1, .1, .1), .6, 8, (1, .9, .78))
camera((.12, -1.02, .3), (.06, .1, .155), 41, 3, (.0, .06, .13)); EXP = .15
