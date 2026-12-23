from x_d import *
# a composer's gallery: guitar, tambora, güira, and the song on the stand
pl = tex('distressed_painted_planks', 1.6, '2k', tint='#f08d74'); y = 1.15
for k in range(18): box((6, .024, .152), (0, y, .075 + k * .15), pl, (math.radians(-5), 0, 0), .003)
box((6, 3.6, .05), (0, -.6, -.025), tex('old_mosaic_floor', 1.5, '2k'), bev=0); box((6, .04, .14), (0, y - .04, .07), paint('rodapie', '#fbf3df', .5, .4), bev=.004)
tr = paint('marco', '#fbf3df', .5, .35); sh = paint('per-a', '#2f8f9a', .5, .4); x = .95
[box((.09, .08, 1.36), (x + s * .53, y - .04, 1.5), tr) for s in (-1, 1)]; [box((1.2, .09, .09), (x, y - .04, z), tr) for z in (.86, 2.15)]; [persiana(.5, 1.22, (x + s * .25, y - .06, 1.5), sh) for s in (-1, 1)]
# guitar
def guitarra():
    top = wood('tapa-g', '#a8642a', '#d79a50', '#edbf7c', .22, 2, 1.6, .8); sd = wood('aro-g', '#2a1008', '#5c2412', '#8a4024', .2, 2, 1.4, .9); ng = plain('ebano', '#17120f', .3, Coat_Weight=.4); cl = plain('laton2', '#c39a4a', .25, 1)
    n = 160; P = []
    for i in range(n):
        t = i / n * 2 * math.pi; z = -math.cos(t); u = (z + 1) / 2; w = .187 * math.sin(math.pi * min(1, u * .5 + .0)) if 0 else 0
        s = math.sin(t); wd = (.185 - .055 * u) * (1 - .2 * math.exp(-((u - .6) / .13) ** 2)); P.append((math.copysign(abs(s) ** .82, s) * wd, .245 * z))
    def slab(yy, th, m, k=1): 
        v = [(a * k, yy, b * k) for a, b in P] + [(a * k, yy + th, b * k) for a, b in P]; f = [tuple(range(n)), tuple(range(n, 2 * n))[::-1]] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)]; o = mesh('sl', v, f, m); bevel(o, .0015, 2); return o
    slab(0, .004, top); slab(.004, .088, sd, .992); slab(-.001, .006, plain('filete', '#efe0c0', .4), 1.004) if 0 else None
    lathe([(0, 0), (.044, 0)], (0, -.0008, .06), plain('hoyo', '#0a0604', .9), 64, (math.pi / 2, 0, 0)); [lathe([(r0, 0), (r0 + w, 0)], (0, -.0011, .06), plain('ros%d' % q, c, .4), 72, (math.pi / 2, 0, 0)) for q, (r0, w, c) in enumerate(((.044, .003, '#17120f'), (.049, .008, '#8a4024'), (.06, .002, '#17120f')))]
    box((.054, .022, .37), (0, .008, .42), sd, bev=.009); box((.053, .006, .47), (0, -.006, .37), ng, bev=.001); [box((.052, .002, .0014), (0, -.0096, .598 - .49 * (1 - .9439 ** k)), cl, bev=0) for k in range(1, 18)]
    hd = box((.072, .015, .19), (0, .02, .69), sd, (math.radians(-13), 0, 0), .006); box((.17, .012, .026), (0, -.007, -.105), ng, bev=.003); box((.08, .005, .004), (0, -.015, -.102), plain('hueso', '#f4eedd', .3), bev=.001); box((.052, .008, .005), (0, -.009, .603), plain('hueso', '#f4eedd', .3), bev=.001)
    for i in range(6):
        xx = -.021 + .0084 * i; tubo([(xx * 1.55, -.0165, -.103), (xx, -.0135, .603)], .0006, plain('cuerda', '#e9e2cf' if i > 2 else '#c9a878', .25, .6 if i < 3 else 0), smoothit=False)
        s = -1 if i < 3 else 1; z = .64 + .042 * (i % 3); lathe([(0, 0), (.004, 0), (.004, .02), (0, .02)], (s * .04, .022 + .23 * (z - .61), z), cl, 16, (0, math.radians(90 * s), 0)); ball(.009, (s * .068, .022 + .23 * (z - .61), z), plain('hueso', '#f4eedd', .3), (1, .5, 1.2), sub=3)
model('painted_wooden_chair_02', (-.42, .42, 0), 158); gu = grp('guitarra', guitarra, (-.42, .1, 0)); gu.rotation_euler = (math.radians(-13), math.radians(9), math.radians(12)); gu.location = (-.52, .04, .262); gu.scale = [1.05] * 3
A.tambora((.42, .33, .165), 62, rx=90) if 1 else None
g = A.guira((.0, .0, .06), 58, 90, .34, .055)
# music stand with the handwritten song
from PIL import Image, ImageDraw; from rd3d import font
im = Image.new('RGB', (1500, 1080), '#faf4e2'); d = ImageDraw.Draw(im); r = random.Random(5); d.text((750, 95), 'Mi canción', font=font('serifi', 100), fill='#2a2230', anchor='mm'); d.text((1330, 180), 'Autor: yo', font=font('serifi', 48), fill='#2f4f9a', anchor='mm')
for s in range(4):
    y0 = 260 + s * 205; [d.line((70, y0 + q * 22, 1430, y0 + q * 22), fill='#3a3238', width=3) for q in range(5)]; d.text((100, y0 + 40), '𝄞' if 0 else '&', font=font('serifi', 120), fill='#2a2230', anchor='mm'); xx = 200
    while xx < 1390:
        st = r.randint(-1, 9); yy = y0 + 88 - st * 11; d.ellipse((xx - 17, yy - 12, xx + 17, yy + 12), fill='#231c28'); up = st < 5; d.line((xx + (15 if up else -15), yy, xx + (15 if up else -15), yy + (-78 if up else 78)), fill='#231c28', width=5); xx += r.choice((62, 62, 88, 110)); 
        if r.random() < .16: d.line((xx - 26, y0, xx - 26, y0 + 88), fill='#3a3238', width=4)
p = os.path.join(PH, f'part{os.getpid()}.png'); im.save(p)
def atril():
    m = plain('atril', '#1c1d20', .35, .6); box((.46, .006, .3), (0, 0, 1.0), m, bev=.003); box((.46, .035, .006), (0, -.018, .85), m, bev=.002); tubo([(0, .01, .98), (0, .02, .1)], .01, m, smoothit=False)
    for a in (0, 120, 240): t = math.radians(a + 20); tubo([(0, .02, .3), (.2 * math.cos(t), .02 + .2 * math.sin(t), .01)], .007, m, smoothit=False)
    sheet(p, .42, .3, (0, -.0045, 1.005), (90, 0, 0), .004)
at = grp('atril', atril, (.66, .48, -.12), -14); 
B.sombrero((-.47, .44, .47), 30, (0, 0), 1.0)
leo((.42, .3, .315), .13, -20, (.2, .5)) if 0 else leo((-.98, .3, 0), .16, 38, (.4, .25))
model('potted_plant_02', (1.4, .6, 0), 0, 1.4)
sun(33, 44, 4.4, .6, (1, .86, .66)); C.hojas_sombra((-.6, 1.1, 1.4), 33, 44, 5, 1.2, 9, 3); ojo('qwantani_late_afternoon_puresky', .3, .75)
camera((.3, -2.4, 1.0), (-.03, .35, .59), 36, 4, (-.3, .1, .4)); EXP = .25
