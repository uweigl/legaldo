from x_a import *
# San Cristobal at night, November 1844: the Constitution nailed to a plank door by lantern light, the palms under the moon
wl = tex('distressed_painted_planks', 1.8, '2k', tint='#cdb893'); wd = tex('medieval_wood', 1.1, '2k', tint='#d9b48e')
box((2.6, .16, 3.4), (1.55, .1, 1.5), tex('coral_fort_wall_01', 1.5, '2k', tint='#e8d2b0'), bev=.02)
for i in range(7): box((.148, .05, 2.2), (.75 + i * .152, .0, 1.05), wd, (0, 0, random.uniform(-.01, .01)), .006)
for z in (.35, 1.75): box((1.1, .03, .12), (1.2, -.035, z), wd, bev=.006)
box((1.34, .2, .14), (1.2, -.02, 2.22), wd, bev=.01); [box((.12, .2, 2.3), (1.2 + s * .62, -.02, 1.05), wd, bev=.01) for s in (-1, 1)]
p = words(1100, 1500, [('CONSTITUCIÓN', .12, 'serifb', .062), ('San Cristóbal', .2, 'serifi', .045), ('6 de noviembre de 1844', .27, 'serifi', .04), ('~', .37, 'x', .012, '#4a3420', .5, 20)], '#ecd9ac', '#33200f', None, 18)
sheet(p, .42, .57, (1.08, -.068, 1.36), (90, 2, 0), .05)
for s in (-1, 1): ball(.009, (1.08 + s * .18, -.075, 1.61), plain('clavo', '#2a2622', .4, .9), sub=2)
# barrel, lantern, Leo
b = model('wine_barrel_01', (0, 0, 0), 0, 1); z = size(b); k = .82 / (z[2][1] - z[2][0]); b.scale = [k] * 3; b.location = (.36, -.3, -k * z[2][0]); H = .82; print('B', z)
l = model('wooden_lantern_01', (0, 0, 0), 0, 1); z = size(l); k = .34 / (z[2][1] - z[2][0]); l.scale = [k] * 3; bpy.context.view_layer.update(); l.location = (.2, -.36, H - k * z[2][0]); print('L', z)
ball(.016, (.2, -.36, H + .14), brillo('llama', '#ffb050', 60), (1, 1, 2)); q = D.lights.new('p', 'POINT'); q.energy = 11; q.color = (1, .62, .28); q.shadow_soft_size = .035; obj('p', q, loc=(.2, -.52, H + .24))
leo((.52, -.38, H), .1, -42, (.1, .25))
area((1.1, -1.5, 2.0), (1.15, 0, 1.35), .3, 9, (1, .68, .36))
box((9, 9, .1), (0, -1, -.05), tex('cobblestone_floor_04', 2, '2k', tint='#d8c4a4'), bev=0); ground(tex('leafy_grass', 1.6, '1k', tint='#8aa35a'), (120, 90), 48.35, .1)
casita((-7.5, 13, 0), 28, wall='#b9a67e', roof='#8a7a66', shut='#6b5a3c', door='#6b4a2a', trim='#a8946c'); area((-6.4, 9.0, 1.9), (-7, 11, 1.4), .6, 60, (1, .58, .24))
for x, y, h, s in ((-2.6, 9, 9, 1), (-4.6, 16, 11, 4), (-1.0, 20, 10, 7), (-10.5, 18, 11, 9)): palma((x, y, 0), h, 1, s, -3)
cesped((-7, .1, 1.2, 12), (), 60, .16, 5); scatter('shrub_01', 40, (-14, 0, 9, 30), [], (1.2, 2.2)); mountains(500, 210, 3, far=.35, haze='#31456b'); fondo('qwantani_night_puresky', .5, .05); sun(32, -128, .55, .6, (.5, .66, 1)); area((-3, -3, 3), (.6, 0, 1), 2, 14, (.45, .6, 1))
camera((-.75, -2.6, 1.32), (.2, .4, 1.2), 35, 3.2, (.7, -.3, 1.1)); EXP = .75
