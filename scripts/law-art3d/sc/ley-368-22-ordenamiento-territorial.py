from x_e import *
# a lookout over a valley of the Cordillera: the land-use plan held down by stones, the town, plots and river below
R0 = tex('rock_face_03' if False else 'rock_ground_02', 1.8, '2k')
malla(lambda a, b: ((a - .5) * 5, -1.4 + b * 2.5, -.035 + .05 * noise.noise(Vector((a * 9, b * 6, 1))) + .03 * noise.noise(Vector((a * 30, b * 20, 3))) - 2.6 * max(0, b - .82) ** 1.3), 200, 110, R0)
W_, H_ = 2000, 1350; im = Image.new('RGB', (W_, H_), '#eee7d2'); d = ImageDraw.Draw(im); r = random.Random(5); C = {'a': '#cfdc9a', 'b': '#a9c779', 'c': '#e8c27a', 'd': '#d98f6a', 'e': '#8fb2c9'}
cols, rows = 12, 7; P = {(i, j): (60 + i * (W_ - 120) / cols + r.uniform(-28, 28) * (0 < i < cols), 60 + j * 1060 / rows + r.uniform(-28, 28) * (0 < j < rows)) for i in range(cols + 1) for j in range(rows + 1)}
for i in range(cols):
    for j in range(rows): k = 'd' if (i - 6) ** 2 + (j - 3) ** 2 < 4 else 'c' if (i - 6) ** 2 + (j - 3) ** 2 < 9 else r.choice('aab'); d.polygon([P[i, j], P[i + 1, j], P[i + 1, j + 1], P[i, j + 1]], fill=C[k], outline='#6a6248', width=3)
d.line([(60 + t * 1880 / 40, 760 + 170 * math.sin(t * .22) - t * 9) for t in range(41)], fill='#5f93b8', width=26, joint='curve'); d.rectangle((60, 60, 1940, 1120), outline='#33302a', width=6)
d.text((60, 1210), 'PLAN MUNICIPAL', font=tipo('sansb', 92), fill='#23324a', anchor='lm'); d.text((60, 1300), 'Uso de suelo', font=tipo('serifi', 66), fill='#23324a', anchor='lm')
for i, (t, c) in enumerate((('Agrícola', 'a'), ('Bosque', 'b'), ('Vivienda', 'c'), ('Centro', 'd'))): x = 960 + (i % 2) * 500; y = 1205 + (i // 2) * 90; d.rectangle((x, y - 28, x + 80, y + 28), fill=C[c], outline='#33302a', width=3); d.text((x + 105, y), t, font=tipo('sans', 54), fill='#23324a', anchor='lm')
bs = box((.62, .44, .012), (-.12, -.2, .035), tex('plywood', .8, '1k'), (R_(5), 0, R_(9)), .002); s = sheet(guarda(im), .58, .392, (-.12, -.2, .0435), (5, 0, 9), .006)
def pd(x, y, z, k, rot): ball(k, (x, y, z), R0 if False else tex('rock_boulder_dry', .3, '1k'), (1.25, .95, .7), (0, 0, rot), 4)
for x, y, z, k, a in ((-.37, -.08, .078, .026, .4), (.1, -.0, .083, .023, 1.4), (.17, -.32, .055, .022, 2.2), (-.405, -.24, .058, .022, 0)): o = pd(x, y, z, k, a)
lapiz((-.0, -.31, .042), 40, '#c8402e'); model('seadogs_compass', (.0, -.2, .046), 20, .9) if False else None
leo((.34, .06, .0), .115, -18, (-.5, -.35))
def patch(x, y):
    return None
t = NT('valle'); v = t.n('ShaderNodeTexVoronoi', distance='CHEBYCHEV'); v.inputs['Scale'].default_value = .016; mp = t.map((1, .8, 1), (0, 0, .35)); t.l(mp, v.inputs['Vector']); sx = t.n('ShaderNodeSeparateColor'); t.l(v.outputs['Color'], sx.inputs[0]); c = t.ramp(sx.outputs[0], [(0, '#3f6b25'), (.18, '#7f9c3e'), (.34, '#5b8430'), (.5, '#a98a4e'), (.64, '#4d7a2c'), (.8, '#93a94c'), (1, '#2f5a22')]); t.t.nodes[-1].color_ramp.interpolation = 'CONSTANT' if t.t.nodes[-1].type == 'VALTORGB' else None
wv = t.n('ShaderNodeTexWave'); wv.inputs['Scale'].default_value = .12; t.l(t.map((1, .3, 1), (0, 0, .5)), wv.inputs[0]); mx = t.n('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = .35; t.l(c, mx.inputs[6]); t.l(t.ramp(wv.outputs[1], [(.3, '#8a8a78'), (.7, '#ffffff')]), mx.inputs[7]); t.l(mx.outputs[2], t.b.inputs['Base Color']); t.set(Roughness=.95, Specular_IOR_Level=.1)
ground(t.mat, (2600, 1500), 780, 3).location.z = -95
rv = NT('rio'); rv.set(Base_Color=srgb('#5f8fa3'), Roughness=.12); malla(lambda a, b: (-420 + a * 900 + 0, 300 + 170 * math.sin(a * 7) + a * 330 + (b - .5) * 22, -92.2), 90, 2, rv.mat)
q = random.Random(3); wl = [paint('pc' + c, c, .8, .2, .05) for c in ('#efe6d2', '#e8c9a0', '#a9d0cf', '#e9a08a')]; tz = [plain('tz' + c, c, .5, .3) for c in ('#b9bfc0', '#a8583e', '#c9ccc9')]
for i in range(150): a, b = q.gauss(0, 55), q.gauss(0, 38); x, y = 70 + a, 430 + b; w, h = q.uniform(7, 12), q.uniform(3, 6); an = .35 + q.choice((0, 1.57)); box((w, w * .8, h), (x, y, -93 + h / 2), q.choice(wl), (0, 0, an), 0); box((w * 1.1, w * .9, .5), (x, y, -93 + h + .2), q.choice(tz), (0, 0, an), 0)
gg = leafmat('bosq', '#1f4416', '#4d7a2c'); hojas_mesh([(q.uniform(-600, 600), q.uniform(200, 900), -90, q.uniform(5, 16)) for _ in range(420)], 60000, .55, gg, 4, (1.5, 3.4), .8)
mountains(1150, 300, 7, ('#294a2a', '#4f7440'), 3400, far=.42); mountains(1900, 620, 3, ('#294a2a', '#4f7440'), 5200, far=.66)
scatter('grass_medium_01', 16, (-1.6, 1.6, .15, .5), [(-.5, .5, -.6, .2)], (.35, .6)); 
sky('kloofendal_48d_partly_cloudy_puresky', .5, 60); sun(25, -66, 5.4, .6, (1, .84, .62))
camera((.06, -1.28, .62), (.03, .3, .13), 35, 5, (.05, -.05, .08)); EXP = -.1
