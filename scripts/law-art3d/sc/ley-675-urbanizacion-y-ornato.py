from x_b import *
# a quiet street in Barahona: two painted houses with the strip of light the law keeps between them; the tape stretched across it
W = lambda x, r, c, d, s: casita((x, 6.2, 0), r, wall=c, door=d, shut=s, roof='#cfd3d3', w=5.4, d=4.6)
W(-4.35, 0, '#f0b64a', '#2f6f78', '#f1ead8'); W(4.45, 0, '#5fb3b8', '#c8553d', '#f1ead8')
# low wall and iron fence in front, with the gap left open
cc = tex('concrete_wall_008', 1.4, '2k', tint='#fff0dc'); ir = plain('hierro2', '#f2efe6', .4)
for a, b, c in ((-9, -1.75, '#f3d9a0'), (1.8, 9, '#a9d8d8')):
    m = tex('painted_plaster_wall', 1.6, '2k', tint='#ffffff') if False else paint('mu' + c, c, .75, .4, 1, .2, '#cbbd9f'); box((b - a, .16, .55), ((a + b) / 2, 1.0, .27), m, bev=.01); box((b - a + .04, .22, .06), ((a + b) / 2, 1.0, .575), cc, bev=.01)
    n = int((b - a) / .14)
    for k in range(n + 1): x = a + (b - a) * k / n; lathe([(.008, .6), (.008, 1.08), (.014, 1.1), (0, 1.15)], (x, 1.0, 0), ir, 10)
    for z in (.7, 1.02): box((b - a, .022, .022), ((a + b) / 2, 1.0, z), ir, bev=0)
for x, c in ((-1.72, '#f3d9a0'), (1.78, '#a9d8d8')): box((.24, .24, .98), (x, 1.0, .49), paint('mu' + c, c, .75, .4, 1, .2, '#cbbd9f'), bev=.012); box((.3, .3, .07), (x, 1.0, 1.01), cc, bev=.012)
# the tape across the gap
ye = NT('cinta'); w = ye.n('ShaderNodeTexWave', bands_direction='X'); w.inputs['Scale'].default_value = 8; ye.l(ye.map(), w.inputs[0]); ye.l(ye.ramp(w.outputs[1], [(.0, '#1a1a1a'), (.12, '#f3c21f')]), ye.b.inputs['Base Color']); ye.set(Roughness=.4)
v = []; f = []
for k in range(41): u = k / 40; x = -1.6 + 3.26 * u; z = 1.075 - .05 * 4 * u * (1 - u); v += [(x, .93, z - .021), (x, .935, z + .021)]
f = [(2 * k, 2 * k + 2, 2 * k + 3, 2 * k + 1) for k in range(40)]; mesh('cinta', v, f, ye.mat); model('measuring_tape_01', (1.7, .95, 1.045), 78, 1.25)
leo((-1.72, 1.0, 1.045), .155, 30, (.55, -.2))
# sidewalk, kerb, planting strip with a flamboyan behind
box((22, 1.7, .14), (0, .0, .0), tex('concrete_pavers', 1.5, '2k', tint='#ffe9d2'), bev=.015); box((22, .16, .2), (0, -.93, .0), cc, bev=.02); ground(tex('asphalt_02', 2.4, '2k', tint='#e6dccf'), (40, 12), -6.6, 0)
tierra('leafy_grass', 1.6, '#a9c95c', (90, 60), 31, z=.01); cesped((-1.5, 1.6, 1.2, 9), [(-.45, .5, 0, 12)], 110, .09); box((.8, 10, .05), (.02, 6.0, .03), cc, bev=.01)
t = tinte(model('jacaranda_tree', (.9, 16.5, 0), 40, .36), '#ff5a22', 1, None, .8, 4); palma((-2.4, 20, 0), 9, 1, 3, 3)
[pick('periwinkle_plant', '_0%d' % (1 + i % 3), (x, 1.35, .03), i * 60, 1.3) for i, x in enumerate((-1.35, -1.05, 1.15, 1.4))]
hd('kloofendal_48d_partly_cloudy_puresky', .45, .55); sun(33, 38, 4.8, .6, (1, .85, .62))
camera((-.5, -2.95, 1.6), (-.18, 1.0, 1.28), 33, 4, (-1.0, .95, 1.1)); EXP = .25
