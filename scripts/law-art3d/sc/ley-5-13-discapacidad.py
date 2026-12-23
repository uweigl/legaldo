from x_b import *
# the new ramp of a small-town school: the wheelchair at the top, in morning light
wl = tex('blue_plaster_weathered', 2.4, '2k', tint='#e8f4ee'); cc = tex('concrete_wall_008', 1.6, '2k', tint='#fff0dc'); tr = paint('trr', '#f3ecd9', .5, .4, 1.2, .12, '#a08a62')
box((3.2, .2, 3.4), (-1.05, 1.6, 1.7), wl, bev=0); box((6, .2, 3.4), (4.6, 1.6, 1.7), wl, bev=0); box((1.2, .2, 1.0), (1.05, 1.6, 2.95), wl, bev=0)
box((9, .23, .34), (1, 1.58, .47), paint('zoc', '#2f6a78', .6, .5, 1, .2, '#cbbd9f'), bev=0)
for s in (-1, 1): box((.1, .26, 2.2), (1.05 + s * .56, 1.57, 1.42), tr)
box((1.22, .28, .1), (1.05, 1.57, 2.5), tr); box((1.1, .05, 2.1), (1.05, 1.62, 1.4), paint('pta', '#d9b98a', .5, .4, 1.2, .14)); lathe([(0, 0), (.02, 0), (.03, .04), (0, .06)], (1.42, 1.58, 1.4), laton(), rot=(math.pi / 2, 0, 0))
# landing and ramp
box((2.5, 1.7, .34), (1.35, .68, .17), cc, bev=.015)
v = [(.1, -.17, .34), (.1, 1.5, .34), (-3.6, 1.5, 0), (-3.6, -.17, 0), (.1, -.17, -.02), (.1, 1.5, -.02), (-3.6, 1.5, -.02), (-3.6, -.17, -.02)]; mesh('rampa', v, [(0, 1, 2, 3), (0, 3, 7, 4), (0, 4, 5, 1), (3, 2, 6, 7)], cc)
ye = paint('amar', '#e9b41f', .6, .35, 3, .15, '#9a9488')
for x0 in (-3.5, .04): h = .34 * (x0 + 3.6) / 3.7; box((.09, 1.62, .006), (x0, .665, h + .003), ye, (0, -.092 if x0 < 0 else 0, 0), .001)
al = plain('baranda', '#e8e6e0', .35, .2)
for z in (.55, .9): tube([(-3.5, -.12, z), (.1, -.12, z + .34), (2.55, -.12, z + .34)], .021, al, smooth_=False)
for x in (-3.45, -2.3, -1.1, .1, 1.3, 2.5): h = .34 * min(1, (x + 3.6) / 3.7); lathe([(.021, 0), (.021, .9)], (x, -.12, h), al, 24)
e = model('wheelchair_01', (.62, .6, .34), -52); print('RC', size(e))
sg = words(900, 900, [], '#1c5fa8'); from PIL import Image, ImageDraw
im = Image.open(sg); d = ImageDraw.Draw(im); w = '#ffffff'; d.rounded_rectangle((36, 36, 864, 864), 70, outline=w, width=18)
d.ellipse((375, 140, 475, 240), fill=w); d.line((425, 250, 440, 480), fill=w, width=62); d.line((440, 345, 580, 345), fill=w, width=42); d.line((430, 480, 610, 480), fill=w, width=56); d.line((600, 480, 665, 690), fill=w, width=54); d.line((655, 690, 725, 668), fill=w, width=44); d.arc((230, 380, 600, 750), 40, 262, fill=w, width=44); im.save(sg)
sheet(sg, .36, .36, (2.15, 1.485, 1.75), (90, 0, 0), thick=.004, rough=.35)
model('potted_plant_02', (-1.9, 1.25, .16), 70, 1.0)
leo((1.72, .0, .34), .135, -34, (-.1, .1)); model('painted_wooden_bench', (0, 0, -9), 0) if False else None
ground(tex('concrete_pavers', 1.6, '2k', tint='#e9d6be'), (40, 30), 8, 0)
sun(24, 48, 5, .6, (1, .82, .6)); hd('kloofendal_43d_clear_puresky', .1, .45)

camera((-1.5, -3.75, 1.45), (.42, .5, .84), 40, 4.5, (.8, .4, .9)); EXP = .25
