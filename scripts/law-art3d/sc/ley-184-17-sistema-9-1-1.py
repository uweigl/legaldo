from x_b import *
# dusk after rain in a hill town: the call on the phone, the ambulance already there
sc = words(600, 1260, [('9-1-1', .3, 'sans', .13, '#ffffff'), ('Emergencia', .42, 'sans', .04, '#cfe3ff'), ('Llamando…', .5, 'sans', .032, '#9fb6d8')], '#0e1a2e'); from PIL import Image, ImageDraw
im = Image.open(sc); d = ImageDraw.Draw(im); d.ellipse((215, 900, 385, 1070), fill='#d8362c'); d.arc((252, 960, 348, 1060), 200, 340, fill='white', width=22); im.save(sc)
box((3, .42, .5), (0, .05, -.25), tex('plastered_wall_04', .9, '2k', tint='#e3cdb4', wet=.25), bev=.012); box((3.02, .46, .05), (0, .05, -.02), tex('concrete_floor_worn_001', .7, '2k', tint='#ffe9d2', wet=.5), bev=.008)
with grp((-.13, -.02, .0055), 11, (72, 0)): phone(sc, (0, .078, 0), glow=1.8)
box((.09, .05, .028), (-.127, .03, .018), tex('rough_wood', .4), (0, 0, .2), .004)
leo((.17, .05, .005), .056, -6, (-.35, -.05)); area((-.35, -.7, .5), (.1, 0, .12), .5, 3.2, (1, .82, .62))
with grp((0, 0, -1.0)):
    ground(tex('asphalt_02', 2.6, '2k', tint='#8f8f98', wet=1), (60, 40), 18, .03)
    ambulancia((1.0, 10.2, 0), 26)
    casita((-5.4, 16.5, 0), 8, wall='#d9876a', roof='#a9aeb4'); casita((4.8, 18, 0), -8, wall='#6fae9c', roof='#a9aeb4'); casita((11, 17, 0), -14, wall='#d8b04a', roof='#a9aeb4')
    for x, y, z in ((-7.2, 13.6, 2.0), (-3.6, 13.8, 2.0), (3.1, 15.3, 2.1), (6.8, 15.6, 2.1)): box((.9, .05, 1.05), (x, y, z - .15), luzmat('vent', '#ffb052', 3.2), bev=0); punto((x, y - .5, z), 45, (1, .65, .3), .3)
    sign('FARMACIA', 2.0, .42, (-4.4, 12.6, 3.2), 8, '#1f7a4c', '#ffffff', 'sans', '#ffffff', .6); punto((-4.2, 11.8, 3.4), 60, (.9, 1, .85), .2)
    palma((-8, 21, 0), 11, 1, 3, 2); palma((8.2, 23, 0), 12, 1, 7, -3)
hd('qwantani_dusk_2_puresky', .5, .4); mountains(500, 300, 4, far=.25, col=('#1c2a2c', '#2c3d3c'), haze='#5a5a86')
camera((-.05, -.64, .19), (.03, .3, .125), 36, 4.5, (-.1, -.03, .08)); EXP = 0
