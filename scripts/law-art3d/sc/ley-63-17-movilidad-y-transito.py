from x_a import *
# a street corner: helmet on the kerb, zebra crossing, PARE sign
debajo(.17, ground, tex('asphalt_02', 2.6, '2k'), (70, 60), 28, .015)
wp = paint('cebra', '#eeeade', .7, .75, 1.6, .2, '#55524d')
for i in range(9): box((.42, 3.2, .008), (-3.0 + i * .82, 2.9, -.165), wp, bev=0)
kb = paint('contén', '#e2b21c', .6, .6, 1.4, .25, '#8d887c')
box((14, .3, .2), (0, .12, -.1), kb, bev=.03)
box((14, 2.4, .19), (0, -1.2, -.1), tex('concrete_floor_worn_001', 1.8, '2k'), bev=0)
casco_moto((-.26, .1, 0), 48, '#c8262e', 1.15)
def pare():
    al = plain('aro', '#a9adb0', .35, 1); cyl(.03, 2.6, (0, .03, 0), al); im = Image.new('RGB', (1000, 1000), '#c3202a'); d = ImageDraw.Draw(im); o = [(500 + q * math.cos(R_(22.5 + 45 * k)), 500 + q * math.sin(R_(22.5 + 45 * k))) for q in (500,) for k in range(8)]; d.polygon([(500 + 505 * math.cos(R_(22.5 + 45 * k)), 500 + 505 * math.sin(R_(22.5 + 45 * k))) for k in range(8)], outline='#f4f1e8', width=34); d.text((500, 505), 'PARE', font=font('sans', 330), fill='#f4f1e8', anchor='mm'); p = os.path.join(assets3d.PH, f'w{os.getpid()}-pare.png'); im.save(p)
    R0 = .38; v = [(R0 * math.cos(R_(22.5 + 45 * k)), 0, R0 * math.sin(R_(22.5 + 45 * k))) for k in range(8)]; m = D.meshes.new('oct'); m.from_pydata(v, [], [tuple(range(8))]); U = m.uv_layers.new()
    for l in m.loops: a = v[l.vertex_index]; U.data[l.index].uv = (.5 + a[0] / R0 / 2, .5 + a[2] / R0 / 2)
    obj('oct', m, picmat(p, .35), (0, -.004, 2.2)); w = [(x, .006, z) for x, y, z in v]; mesh('octb', w, [tuple(range(8))], al, (0, 0, 2.2))
grupo(pare, (1.55, 2.4, -1.25), 6)
def semaforo():
    bk = plain('sem', '#1c2320', .45); cyl(.05, 4, (0, .1, 0), plain('postes', '#8f9490', .4, .8)); box((.3, .2, .9), (0, 0, 3.2), paint('semam', '#d9a21c', .45, .3), bev=.02)
    for z, c, w_ in ((3.5, '#ff2a1a', 9), (3.2, '#3a2c08', 0), (2.9, '#0a2a12', 0)): (cyl(.1, .02, (0, -.095, z), brillo('s' + c, c, w_) if w_ else plain('s' + c, c, .1), (90, 0, 0))); lathe([(.112, 0), (.112, .12)], (0, -.1, z), bk, 32, (R_(90), 0, 0))
grupo(semaforo, (-1.9, 7.5, -1.7), 8)
casita((-4.2, 12.5, -.17), 8, wall='#f0b45a', shut='#2f7f86', door='#2f7f86'); casita((3.8, 13, -.17), -6, wall='#e58f8a', shut='#f1ead8', door='#2f6f5f'); palma((.2, 15, -.17), 8, 1, 4, 4); palma((8.4, 17, -.17), 9.5, 1, 7, -3); platano((-.4, 12, -.17), 1.2, 3)
box((60, 3, .12), (0, 10.2, -.12), tex('concrete_floor_worn_001', 2, '1k'), bev=.02)
leo((.3, .1, 0), .078, -44, (-.3, -.1))
fondo('kloofendal_48d_partly_cloudy_puresky', .5, .85); sun(30, -50, 4.8, .6, (1, .84, .62))
camera((.0, -1.4, .48), (.13, .9, .27), 37, 4, (-.1, .05, .15)); EXP = .1
