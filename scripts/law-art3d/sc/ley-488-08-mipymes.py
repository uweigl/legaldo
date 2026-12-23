from x_a import *
# a neighbourhood barber shop
box((7, 7, .05), (0, 1.5, -.025), tex('checkered_pavement_tiles', 1.6, '2k', rough=.35), bev=0)
muro(tex('painted_plaster_wall', 2.4, '2k', tint='#b9ece6'), 7, 3, 2.3, 0, 0, .15); box((7, .02, 1.0), (0, 2.29, .5), paint('zocalo2', '#c04a34', .4, .35, 1, .12, '#c9b48c')); box((7, .035, .05), (0, 2.28, 1.02), paint('blancoz', '#f3ecdc', .5, .3))
model('BarberShopChair_01', (-.42, 1.05, 0), 24)
wd = wood('repisa', '#3a1c0c', '#6a3818', '#94582c'); box((.92, .04, 1.0), (.95, 2.27, 1.62), wd, bev=.01); box((.8, .01, .88), (.95, 2.245, 1.62), plain('espejo', '#eef3f4', .02, 1), bev=0)
box((1.5, .34, .05), (.95, 2.1, .98), wd, bev=.01); box((1.44, .3, .5), (.95, 2.12, .7), paint('mueble', '#f3ecdc', .5, .4), bev=.01)
for x, c, h in ((.38, '#2f8f6a', .22), (.48, '#2f6fae', .2), (1.42, '#c98a2a', .24), (1.53, '#b8322a', .19)): botella((x, 2.1, 1.005), c, h, .034, None, None, '#f3ecdc')
def peines(): lathe([(0, 0), (.035, 0), (.035, .13), (.032, .13), (.032, .005), (0, .005)], (0, 0, 0), vidrio(), 40); lathe([(0, .006), (.0315, .006), (.0315, .09), (0, .09)], (0, 0, 0), vidrio('barbicida', '#3f9ad0', 0, 1.33), 40); [box((.022, .004, .17), (-.012 + k * .012, k * .006, .1), plain('peine%d' % k, ('#1a1a1a', '#e8dcc0', '#b8322a')[k], .3), (0, R_(-8 + 8 * k), 0), .001) for k in range(3)]
grupo(peines, (1.25, 2.06, 1.005))
sign('BARBERÍA', 1.15, .3, (-.55, 2.27, 1.95), 0, '#f3ead2', '#b3261e', 'serifb', '#1f5f7a', .7)
C = words(1100, 820, [('CERTIFICADO', .2, 'serifb', .13), ('MIPYME', .42, 'sans', .2, '#1f5f7a'), ('Mi pequeño negocio', .63, 'serifi', .085), ('~', .8, 'x', .02, '#5a5348', .5, 2)], '#f7f0da', '#3a2412', '#b98a3a'); box((.44, .03, .34), (.16, 2.27, 1.5), wd, bev=.006); sheet(C, .39, .29, (.16, 2.252, 1.5), (90, 0, 0), n=2, rough=.3)
def poste():
    im = Image.new('RGB', (400, 800), '#f4efe2'); d = ImageDraw.Draw(im); [d.polygon([(0, y), (400, y - 260), (400, y - 260 + 62), (0, y + 62)], fill=c) for q in range(-2, 9) for y, c in ((q * 173, '#c0262c'), (q * 173 + 86, '#1f4f9a'))]; p = os.path.join(assets3d.PH, f'w{os.getpid()}-poste.png'); im.save(p)
    n = 48; v = []; f = []; uv = []; [v.extend([(.05 * math.cos(6.2832 * i / n), .05 * math.sin(6.2832 * i / n), 0), (.05 * math.cos(6.2832 * i / n), .05 * math.sin(6.2832 * i / n), .42)]) for i in range(n + 1)]; m = D.meshes.new('po'); m.from_pydata(v, [], [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)]); U = m.uv_layers.new()
    for q in m.polygons:
        for l, (du, dv) in zip(q.loop_indices, ((0, 0), (1, 0), (1, 1), (0, 1))): U.data[l].uv = ((q.index + du) / n, dv)
    smooth(obj('po', m, picmat(p, .2, glow=.35))); al = plain('aro', '#d9dce0', .15, 1); [lathe([(0, -.05), (.03, -.045), (.06, -.01), (.06, .005), (.05, .008)], (0, 0, z), al, 48, r_) for z, r_ in ((0, (0, 0, 0)), (.42, (math.pi, 0, 0)))]
grupo(poste, (-1.36, 2.16, 1.42))
leo((.66, 2.02, 1.005), .1, -36, (-.4, -.4))
sky('kloofendal_48d_partly_cloudy_puresky', .3); area((-1.9, -1.0, 2.3), (-.3, 1.4, .9), 1.6, 85, (1, .94, .86)); area((.95, 1.5, 2.7), (.9, 2.1, 1.1), .5, 9, (1, .85, .65)); sol_ventana(30, -48, 5, (-.3, 1.4, .8), 1.5, 1.1, (2, 1), 2.4, .5, (1, .84, .6))
camera((.25, -1.55, 1.35), (.1, 1.7, 1.12), 35, 3.8, (.1, 1.5, 1.2)); EXP = .15
