from x_c import *
ground(tex('concrete_floor_worn_02', 2.4, '2k', tint='#f2e6d4'), (40, 30), 8, .0)
Y = 3.0; w = paint('nave', '#f4cf86', .7, .5, .5, .25, '#e8dcc0'); ro = tex('painted_metal_shutter', 1.2, '2k')
for sz, l in (((3.2, .2, 4.2), (-3.2, Y, 2.1)), ((3.6, .2, 4.2), (3.6, Y, 2.1)), ((3.4, .2, 2.2), (.1, Y, 3.0))): box(sz, l, w, bev=0)
box((3.1, .04, .75), (.1, Y + .03, 1.55), ro, bev=0); box((3.04, .07, .07), (.1, Y - .0, 1.17), col('rielp', '#c9cdd0', .4, .8)); [box((.08, .06, 1.95), (.1 + q * 1.55, Y - .1, .97), paint('jam', '#2f7f86', .5, .4, 1)) for q in (-1, 1)]; box((3.2, .06, .09), (.1, Y - .1, 1.95), paint('jam', '#2f7f86'))
box((3.6, .05, 2.4), (.1, Y + 2.6, 1.1), paint('int', '#8a6a4a', .8), bev=0); area((.1, Y + 1.0, 1.9), (.1, Y + 2.4, .5), 1.6, 70, (1, .78, .5)); [box((.9, .7, .8), (-.7 + i * 1.3, Y + 1.9, .4), tex('wood_planks', 1, '1k')) for i in range(2)]; [frasco((-1.05 + i * .13, Y + 1.65, .8), .05, .15, '#c23a22', '#d9a13a') for i in range(16)]
sign('FÁBRICA DE DULCES', 2.3, .36, (.1, Y - .14, 2.27), 0, '#fbf1d6', '#a3261c', 'serifb', None, .62)
pl = tex('wood_planks', 1, '2k', tint='#e8cba0'); 
for y in (-.45, 0, .45): box((1.3, .1, .09), (.35, y, .055), pl)
for i in range(7): box((.15, 1.05, .02), (-.22 + i * .19, 0, .11), pl, bev=.003)
wh = '#fbf6ea'
saco((-.02, .18, .12), 8, .46, .58, .32, ['AZÚCAR'], seed=1, tinte=wh, ink='#1f4f8a', luz=2.6); saco((.52, .22, .12), -6, .46, .6, .32, ['AZÚCAR'], seed=4, tinte=wh, ink='#1f4f8a', luz=2.6)
saco((.92, -.12, .0), -14, .46, .3, .34, None, seed=7, tinte=wh, luz=2.6)
pon('wooden_crate_01', (-.72, -.1, 0), 18, 1, hide=()) if False else None
def caja():
    m = tex('wood_planks', .8, '1k', tint='#f0d2a4')
    for z in (.05, .14, .23): [box((.52, .014, .07), (0, s * .17, z), m, bev=.002) for s in (-1, 1)]; [box((.014, .34, .07), (s * .255, 0, z), m, bev=.002) for s in (-1, 1)]
    box((.52, .34, .012), (0, 0, .012), m); [box((.03, .03, .27), (a * .24, b * .15, .135), m) for a in (-1, 1) for b in (-1, 1)]
    t = NT('chinola'); t.l(t.ramp(t.noise(t.map(), 14, 6), [(.35, '#c98a14'), (.65, '#f2c431')]), t.b.inputs['Base Color']); t.set(Roughness=.4); q = random.Random(2)
    for z in range(3):
        for i in range(6):
            for j in range(4): ball(.041, (-.2 + i * .08 + q.uniform(-.008, .008) + (z % 2) * .02, -.115 + j * .076 + q.uniform(-.006, .006), .12 + z * .062 + q.uniform(-.006, .012)), t.mat, (1, 1, 1.12), (q.uniform(0, 3), q.uniform(0, 3), 0), 3)
grp(caja, (-.62, -.22, 0), 14)
leo((.92, -.14, .255), .115, -30, (-.4, .0)) 
fondo('kloofendal_48d_partly_cloudy_puresky', .4, .55); sun(27, 40, 4.4, .6, (1, .78, .5)); 
solo_sombra(palma((3.5, -6.5, 0), 6, 1, 3))
camera((-.1, -2.9, .95), (.12, .4, .93), 34, 4, (.25, -.35, .5)); EXP = .2
