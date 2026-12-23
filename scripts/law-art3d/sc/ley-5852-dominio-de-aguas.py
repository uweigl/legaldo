from x_a import *
cc = tex('concrete_wall_006', 1.8, '2k')
for s in (-1, 1): box((.26, 40, 1.1), (s * 1.03, 19, -.35), cc, bev=.02)
def agua(y0, y1, z, name, ola):
    t = NT(name); t.set(Base_Color=srgb('#3f7f6a'), Roughness=.06, Specular_IOR_Level=.55); n = t.noise(t.map((3.5, 1.2, 1)), 1.6, 7, .6, .8); t.bump(n, ola, .05); mesh('agua', [(-.95, y0, z), (.95, y0, z), (.95, y1, z), (-.95, y1, z)], [(0, 1, 2, 3)], t.mat)
agua(-3, 3.05, -.34, 'agua1', .9); agua(3.1, 40, -.06, 'agua2', .25)
t = NT('chorro'); t.set(Base_Color=srgb('#dfeee8'), Roughness=.12, Transmission_Weight=.4); k = t.noise(t.map((26, 1, 2.2)), 1, 6, .7); t.l(t.ramp(k, [(.3, .25), (.6, 1)]), t.b.inputs['Alpha']); t.bump(k, .8, .02)
v = []; f = []
for i in range(41):
    for j in range(13): u = j / 12; v.append((-.78 + 1.56 * i / 40, 3.0 - .5 * u, -.08 - .27 * u ** 1.8 + .012 * noise.noise(Vector((i * .5, j * .4, 1)))))
for i in range(40):
    for j in range(12): a = i * 13 + j; f.append((a, a + 13, a + 14, a + 1))
mesh('chorro', v, f, t.mat, sm=True); espuma(2.42, 1.75, -.325, .28, 2); espuma(2.0, 1.7, -.33, .2, 7); espuma(1.5, 1.6, -.332, .12, 9)
for s in (-1, 1): box((.24, .34, 1.75), (s * .98, 3.1, .3), cc, bev=.02)
box((2.3, .4, .2), (0, 3.1, 1.2), cc, bev=.02)
rs = paint('compuerta', '#2f6f86', .5, .75, 2.5, .35, '#8a4a24'); box((1.72, .05, .75), (0, 3.08, .36), rs, bev=.005); [box((1.72, .05, .06), (0, 3.03, z), rs, bev=.005) for z in (.06, .36, .68)]; [box((.06, .056, .75), (x, 3.028, .36), rs, bev=.005) for x in (-.5, .5)]
gm = plain('husillo', '#8d8a80', .35, 1); cyl(.028, 1.2, (-.25, 3.08, .7), gm); cyl(.07, .1, (-.25, 3.08, 1.3), rs); wh = paint('volante', '#c0392b', .4, .5, 5, .2, '#7a4a2a')
def vol(): torus(.27, .022, (0, 0, 0), wh); [box((.5, .03, .018), (0, 0, 0), wh, (0, 0, R_(a)), .004) for a in (15, 75, 135)]; cyl(.045, .05, (0, 0, -.02), wh)
grupo(vol, (-.25, 3.08, 1.78), 0, 1, (38, 0)); cyl(.03, .3, (-.25, 3.08, 1.45), gm)
sd = tex('brown_mud_leaves_01', 1.6, '1k')
for s in (-1, 1): box((60, 60, .1), (s * 31.15, 26, .07), sd, bev=0); box((60, 50, .04), (s * 32, 41, .2), tex('leafy_grass', 1.6, '1k', tint='#c4e06a'), bev=0)
rice = ('#4f8a22', '#a8c84a'); cesped((1.25, 9, -.5, 16), [], 90, .34, 4, rice, .06); cesped((-9, -1.25, -.5, 16), [], 90, .34, 5, rice, .06)
for x, y, h, q in ((-7.5, 38, 6.5, 2), (-13, 44, 8, 3), (8.5, 40, 7, 4), (15, 47, 8, 5), (4.6, 50, 7.5, 6)): palma((x, y, .1), h, 1, q, q - 3)
mountains(500, 420, 3, far=.45)
leo((.45, 3.08, 1.305), .14, -28, (-.3, -.7))
fondo('kloofendal_48d_partly_cloudy_puresky', .5, .85); sun(28, -58, 4.8, .6, (1, .84, .62))
camera((.3, -1.0, 1.25), (.05, 3, .85), 38, 5, (.2, 3, 1)); EXP = .05
