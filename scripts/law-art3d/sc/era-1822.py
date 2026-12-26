from x_a import *; import x_d
# Santo Domingo, the morning of 9 February 1822: the keys of the city on a tray, before the old gate in the wall
st = tex('coral_fort_wall_01', 1.6, '2k', tint='#ead6b4'); wd = tex('medieval_wood', 1.1, '2k', tint='#d9b48e')
# the wall, with the closed gate of planks in it
box((2.2, .5, 3.8), (2.72, .35, 1.9), st, bev=.03); box((3.2, .5, .9), (1.0, .35, 3.0), st, bev=.03); box((.34, .62, 2.55), (1.5, .3, 1.27), tex('coral_fort_wall_01', 1.1, '2k', tint='#f3e4c8'), bev=.03)
box((.34, .62, 2.55), (-.42, .3, 1.27), tex('coral_fort_wall_01', 1.1, '2k', tint='#f3e4c8'), bev=.03)
for i in range(8): box((.196, .06, 2.5), (-.16 + i * .2, .42, 1.25), wd, (0, 0, random.uniform(-.008, .008)), .008)
for z in (.55, 1.35, 2.15):
    box((1.6, .04, .13), (.55, .37, z), wd, bev=.008)
    for i in range(8): ball(.017, (-.16 + i * .2, .345, z), plain('clavo', '#2a2622', .4, .9), sub=2)
# barrel, tray, two old iron keys on a red cloth
b = model('wine_barrel_01', (0, 0, 0), 0, 1); z = size(b); k = .86 / (z[2][1] - z[2][0]); b.scale = [k * 1.25, k * 1.25, k]; b.location = (.3, -.42, -k * z[2][0]); H = .86
lathe([(0, 0), (.155, 0), (.165, .006), (.185, .016), (.188, .019), (.182, .02), (.16, .009), (0, .006)], (.17, -.53, H), plain('plata', '#c9c6bd', .24, 1), scale=1)
lathe([(0, 0), (.142, 0), (.146, .004), (.14, .009), (0, .011)], (.17, -.53, H + .006), leather('pano', '#7d1b18', .9))
def vieja(loc, rot, c, s=1):   # an old forged key: ring, collars, round shaft, a bit with two cuts
    m = plain('hierro' + c, c, .34, .95)
    def f():
        torus(.019, .0042, (0, 0, .0045), m, (0, 0, 0)); cyl(.0036, .098, (.071, 0, .0045), m, (0, 90, 0))
        for x in (.024, .031, .112): cyl(.0062, .004, (x, 0, .0045), m, (0, 90, 0))
        for x, w in ((.094, .008), (.106, .008)): box((w, .026, .0034), (x, -.015, .0045), m, bev=.0008)
        box((.020, .008, .0034), (.1, -.006, .0045), m, bev=.0008)
    return grupo(f, loc, rot, s)
vieja((.12, -.60, H + .019), 28, '#b08a4a', 1.35); vieja((.17, -.45, H + .019), -14, '#8b8680', 1.35)
leo((.47, -.36, H), .115, -30, (.05, .22))
box((9, 14, .1), (0, -1, -.05), tex('cobblestone_floor_04', 2, '2k', tint='#d8c4a4'), bev=0); ground(tex('leafy_grass', 1.6, '1k', tint='#8aa35a'), (120, 90), 50.8, .1)
for x, y, r, w in ((-6.6, 9, 34, '#c99a86'), (-9.5, 15, 24, '#d8c9a0')): casita((x, y, 0), r, wall=w, roof='#a5583a', shut='#6b5a3c', door='#6b4a2a', trim='#e4d5b4')
for x, y, h, s in ((-2.7, 10, 8.5, 1), (-4.2, 18, 10, 4), (-1.6, 22, 9, 7)): palma((x, y, 0), h, 1, s, -3)
cesped((-7, 5.8, 1.2, 14), (), 60, .16, 5); mountains(700, 120, 3, far=.6); fondo('kloofendal_48d_partly_cloudy_puresky', .5, .55); sun(24, -38, 3.6, .6, (1, .78, .55)); area((-2, -3, 2.4), (.3, -.4, .95), 1.6, 26, (1, .85, .7))
camera((-.55, -1.8, 1.5), (.1, .3, 1.02), 38, 4.5, (.26, -.45, .95)); EXP = 0
