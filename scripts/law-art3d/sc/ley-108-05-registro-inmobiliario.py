from x_c import *
fondo('sunny_rose_garden', .8, .85); sun(27, -55, 3.6, .6, (1, .84, .62))
ground(tex('leafy_grass', 1.6, '2k', tint='#b9cf78'), (60, 60), 24, .03); cesped((-5, 5, -.6, 10), [(-.42, -.02, -.12, .3)], 300, .1)
cc = tex('brushed_concrete', .8, '2k', tint='#fff0dd')
box((.2, .2, .62), (-.22, .1, .2), cc, (0, .02, .3), .012); box((.09, .09, .008), (-.22, .1, .512), col('laton2', '#b08a3c', .35, 1), (0, .02, .3), .002)
leo((-.22, .1, .513), .105, 16, (.45, -.1))
estacion((.46, .9, 0), -24, .86)
wd = tex('wood_planks', .8, '1k', tint='#f0d2a4')
for x, y in ((-.95, 2.2), (.02, 1.3), (1.6, 3.4)): box((.045, .045, .5), (x, y, .22), wd, (.03, .02, .4)); box((.048, .048, .1), (x, y, .43), col('rojoest', '#c8321f', .6), (.03, .02, .4))
def cu(a, b, z=.4):
    d = Vector(b) - Vector(a); L = d.length; lathe([(.0025, 0), (.0025, L)], a, col('hilo2', '#f2ead0', .8), 8).rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
cu((-.95, 2.2, .25), (.02, 1.3, .25)); cu((.02, 1.3, .25), (1.6, 3.4, .4)); cu((-.95, 2.2, .4), (-3, 9, .4)) 
from PIL import Image, ImageDraw
p = hoja(1100, 1500, [('PLANO DE MENSURA', .07, 'serifb', .034)], y0=.76, y1=.93, tipo=4, sello=(.8, .84, .09, '#2a3f8f')); im = Image.open(p); d = ImageDraw.Draw(im); P = [(200, 330), (760, 230), (930, 640), (620, 1010), (240, 900)]; d.polygon(P, outline='#1d3557', width=9, fill='#dfe7d2'); [d.ellipse((x - 16, y - 16, x + 16, y + 16), fill='#b3261e') for x, y in P]; d.line((0, 1060, 1100, 1090), fill='#9a8b70', width=5); im.save(p)
def cl(): pon('clipboard', (0, 0, 0), 0, 1.05); sheet(p, .2, .272, (0, -.012, .012), (0, 0, 0), .006)
grp(cl, (-.6, .05, .19), -14, 1.05, (62, 0)); box((.34, .3, .17), (-.58, .22, .06), tex('wooden_planks', .7, '1k'), (0, 0, -.35), .006)
palma((-4.6, 17, 0), 9, 1, 3); palma((4.4, 21, 0), 11, 1, 5); palma((7.6, 24, 0), 10, 1, 9); 
camera((-.1, -2.1, .72), (-.02, .2, .6), 39, 3.2, (-.2, -.02, .7)); EXP = .1
