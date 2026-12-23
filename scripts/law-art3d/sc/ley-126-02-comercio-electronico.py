from x_b import *
# honey sold by message from Barahona: painted hives above the sea, the jars ready, the order on the phone
sc = words(700, 1460, [('Pedido', .2, 'serifb', .06, '#5a3410'), ('Miel de abeja', .3, 'serifi', .042, '#5a3410'), ('~', .4, 'x', .012, '#c9b896', .5, 5), ('Contrato', .62, 'sans', .036, '#ffffff'), ('firmado', .665, 'sans', .036, '#ffffff'), ('Firma digital', .84, 'serifi', .04, '#5a3410')], '#fbf3dd'); from PIL import Image, ImageDraw
from rd3d import font
im = Image.open(sc); d = ImageDraw.Draw(im); d.rectangle((0, 0, 700, 150), fill='#c9761a'); F = font('sans', 64); t = 'PEDIDO'; d.text((350 - d.textlength(t, font=F) / 2, 60), t, font=F, fill='white'); d.rounded_rectangle((90, 850, 610, 1020), 40, fill='#2f8a52'); F = font('sans', 58); t = 'FIRMADO'; d.text((390 - d.textlength(t, font=F) / 2, 898), t, font=F, fill='white'); d.line((150, 935, 180, 968, 228, 905), fill='white', width=18); im.save(sc)
box((1.5, .62, .045), (0, 0, -.0225), tex('green_rough_planks', .8, '2k', tint='#f4fff0'), bev=.008)
h = NT('miel'); h.set(Base_Color=srgb('#e8980f'), Transmission_Weight=.75, Roughness=.1, IOR=1.4, Subsurface_Weight=.25); g_ = NT('vidrio'); g_.set(Base_Color=(1, 1, 1, 1), Transmission_Weight=1, Roughness=.02, IOR=1.12)
lb = words(900, 520, [('MIEL', .36, 'serifb', .36), ('de Barahona', .74, 'serifi', .19)], '#f6ecd0', '#7a3f0c', '#c9761a')
def tarro(x, y, r=0, s=1, z=0):
    with grp((x, y, z), r, s_=s):
        lathe([(0, .003), (.036, .003), (.0385, .008), (.0385, .078), (.034, .088), (.034, .092), (0, .092)], (0, 0, 0), h.mat, 48); lathe([(0, 0), (.037, 0), (.04, .005), (.04, .082), (.035, .092), (.035, .1)], (0, 0, 0), g_.mat, 48)
        lathe([(0, .116), (.034, .116), (.0375, .113), (.0375, .098), (.036, .098)], (0, 0, 0), plain('tapaoro', '#c79a45', .3, .9), 48); vs = []; uv = []
        for i in range(31): a = math.radians(-90 + 110 * (i / 30 - .5)); vs += [(.0404 * math.cos(a), .0404 * math.sin(a), q) for q in (.022, .068)]; uv += [(i / 30, 0), (i / 30, 1)]
        m = D.meshes.new('l'); m.from_pydata(vs, [], [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(30)]); u = m.uv_layers.new(); [u.data[l.index].__setattr__('uv', uv[l.vertex_index]) for l in m.loops]; smooth(obj('l', m, picmat(lb, .6)))
tarro(-.33, -.05, 14, 1.35); tarro(-.22, -.1, -4, 1.35); tarro(-.28, .07, 30, 1.35); tarro(-.17, .04, 8, 1.35)
with grp((.05, -.17, .0), 8, (68, 0), 1.25): phone(sc, (0, .078, 0), glow=.7)
box((.09, .05, .03), (.04, -.09, .015), tex('rough_wood', .4), (0, 0, .1), .004)
e = model('cardboard_box_01', (.42, .02, 0), 72, .7)
leo((.42, .02, .235), .078, -28, (-.5, -.3))
# hives on stands, one with its lid askew
for i, (x, y, c, r) in enumerate(((-1.35, 2.3, '#e9b83c', 8), (-.25, 2.9, '#6fb3c4', -5), (1.0, 2.6, '#f1ead8', 6), (2.3, 3.4, '#d9775a', -8), (-2.8, 3.6, '#8fbf8a', 4))):
    p = paint('col' + c, c, .6, .5, 2, .15, '#a08a62')
    with grp((x, y, -.8), r, s_=1.15): box((.46, .54, .24), (0, 0, .5), p, bev=.006); box((.46, .54, .2), (0, 0, .73), p, bev=.006); box((.53, .6, .06), (0, 0, .86), tex('corrugated_iron_02', 1, '1k'), bev=.006); box((.3, .015, .02), (0, -.272, .4), plain('piq', '#1a120a', .9), bev=0); box((.44, .08, .02), (0, -.3, .375), p); [box((.05, .05, .38), (a * .19, b * .2, .19), tex('rough_wood', .6), bev=.004) for a in (-1, 1) for b in (-1, 1)]
am = plain('abeja', '#c98a1a', .6); r = random.Random(4)
with grp((0, 0, -.8)): ground(tex('grass_path_2', 1.8, '2k', tint='#e6f0a8'), (60, 12), 4.8, .08); cesped((-4, 4, .8, 6), [(-9, 9, 0, .8)], 90, .14); scatter('shrub_04', 0, (0, 1, 0, 1)) if False else None
scatter('periwinkle_plant', 0, (0, 1, 0, 1)) if False else [pick('periwinkle_plant', '_0%d' % (1 + i % 3), (x, y, -.8), i * 50, 1.3) for i, (x, y) in enumerate(((-.8, 1.5), (.5, 1.7), (1.7, 1.6), (-1.9, 1.7), (.1, 2.1), (1.6, 3.0), (-.85, 3.1)))]
agua((900, 900), 463, -5, '#0f8494', .35, .5, .22); palma((-3.6, 9.6, -1.2), 6.6, 1, 3, 8); palma((3.9, 9.8, -1.2), 7.5, 1, 5, -7)
hd('kloofendal_48d_partly_cloudy_puresky', .4, .5); sun(30, 50, 4.6, .6, (1, .85, .64))
camera((-.02, -1.38, .5), (.04, .1, .2), 40, 3.2, (-.1, -.08, .08)); EXP = .25
