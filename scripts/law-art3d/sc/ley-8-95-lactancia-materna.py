from x_d import *
# a quiet corner to nurse: rocking chair, shawl, cushion, water, morning through the louvres
pl = paint('tabla-c', '#f5cfc4', .5, .35, 1, .1, '#fff3e6'); y = 1.2; WX, WZ, WW, WH = -.62, 1.35, 1.0, 1.15
for k in range(18):
    z = .075 + k * .15
    for a, b in (((-3, WX - WW / 2), (WX + WW / 2, 3)) if abs(z - WZ) < WH / 2 + .05 else ((-3, 3),)): box((b - a, .024, .152), ((a + b) / 2, y, z), pl, (math.radians(-5), 0, 0), .003)
box((6, 4, .05), (0, -.6, -.025), tex('old_mosaic_floor', 1.5, '2k', tint='#fff2ea'), bev=0); tr = paint('marco', '#fffaf0', .5, .3); box((6, .04, .14), (0, y - .04, .07), tr, bev=.004)
A.ventana(WX, WZ, WW, WH, y=y - .02, col='#fffaf0', bars=(1, 0), hojas=0); [persiana(.48, 1.12, (WX + s * .76, y - .07, WZ), tr) for s in (-1, 1)]
# curtain gathered at one side
ct = tela('cortina', '#fff6ea', .8, .9, .3, 700, .15); v = []; f = []; n, m = 110, 30
for i in range(n + 1):
    for j in range(m + 1): u = i / n; t = j / m; w = .34 * (1 - .25 * math.sin(math.pi * t)); v.append((WX + .2 + u * w, y - .13 + .022 * math.sin(u * 46 + math.sin(t * 5)), .55 + 1.55 * t))
for i in range(n):
    for j in range(m): a = i * (m + 1) + j; f.append((a, a + m + 1, a + m + 2, a + 1))
mesh('cortina', v, f, ct, sm=True); lathe([(0, 0), (.011, 0), (.011, 1.5), (0, 1.5)], (WX - .75, y - .13, 2.1), wood('barra'), 20, (0, math.pi / 2, 0))
sign(['SALA DE', 'LACTANCIA'], .62, .26, (.72, y - .04, 1.5), 0, '#fffaf0', '#c2506a', 'serifi', '#c2506a', .74)
ch = model('Rockingchair_01', (-.1, .35, 0), 22); print('MEC', size(ch))
cojin(.42, .4, .075, tela('cojin', '#e98d7b', .8), (-.1, .32, .43), 22, .25, .006, 8, 3, .01); 
# crocheted shawl over the arm / back
R_ = math.radians(22); at = lambda a, b, z: (-.1 + a * math.cos(R_) - b * math.sin(R_), .35 + a * math.sin(R_) + b * math.cos(R_), z)
sw = tela('chal', '#fff3d6', .35, .95, .9, 520, .9); v = []; f = []; n, m = 60, 70
for i in range(n + 1):
    for j in range(m + 1):
        u = (i / n - .5) * .4; t = j / m * 1.05; T = t - .5; b = .3 if 0 else 0; z = 1.085 - abs(T) * .98 + .012 * math.sin(u * 40) * abs(T) * 1.6; yy = (-.012 - .06 * min(1, abs(T) * 6)) if T < 0 else (.03 + .06 * min(1, abs(T) * 6)); p = at(u * (1 - .15 * abs(T)), .235 + yy + .012 * math.sin(u * 34 + 1) * min(1, abs(T) * 4) + (.1 * abs(T) if T > 0 else -.12 * abs(T)), z); v.append(p)
for i in range(n):
    for j in range(m): a = i * (m + 1) + j; f.append((a, a + m + 1, a + m + 2, a + 1))
o = mesh('chal', v, f, sw, sm=True); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .006
# side table: water, folded cloths, flowers
t = model('side_table_01', (.62, .55, 0), -8, .9); z = size(t); print('MESA', z); H = z[2][1]
gl = vidrio('vaso', '#f2fbfa', .02, True, .22); lathe([(0, .004), (.045, .002), (.062, .03), (.066, .09), (.046, .15), (.042, .18), (.05, .2), (.047, .2), (.039, .18), (.043, .15), (.062, .09), (.058, .03), (0, .01)], (.53, .5, H), gl, 64); lathe([(0, .012), (.057, .03), (.061, .09), (.05, .125), (0, .125)], (.53, .5, H), plain('agua-j', '#dcebee', .03, Transmission_Weight=.7, IOR=1.33), 64)
prenda('#fffaf0', (.72, .52, H), 8, .2, .16, .05, 4); prenda('#a9d3d6', (.72, .52, H + .05), 3, .19, .15, .035, 6)
model('potted_plant_02', (1.35, .75, 0), 0, 1.4)
# a woven moses basket with blanket, seen partly
mk = tex('wicker' if 0 else 'hessian_380', .3, '1k', tint='#e8c48a')
def moises():
    n = 220; m = 26; v = []; f = []
    for j in range(m + 1):
        t = j / m; R1, R2, z = .33 + .06 * t, .17 + .05 * t, .24 * t
        for i in range(n): a = 2 * math.pi * i / n; k = .006 * math.sin(a * 55 + (math.pi if j % 2 else 0)); v.append(((R1 + k) * math.cos(a), (R2 + k) * math.sin(a), z + .05 * t * max(0, -math.cos(a)) ** 2))
    for j in range(m): f += [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for i in range(n)]
    o = mesh('moises', v, f, plain('mimbre', '#c9964f', .55), sm=True); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .008; tubo([(.392 * math.cos(a), .222 * math.sin(a), .243 + .05 * max(0, -math.cos(a)) ** 2) for a in [2 * math.pi * k / 24 for k in range(24)]], .013, plain('mimbre', '#c9964f', .55), True)
    cojin(.66, .34, .1, tela('colchon', '#fbfaf5', 1.5), (0, 0, .08), 0, .5, .006, 7, 2); cojin(.4, .36, .06, tela('manta', '#f2cf6b', .6), (.12, 0, .17), 0, .35, .012, 8, 5)
grp('moises', moises, (-.86, .2, 0), 24) 
leo((.16, -.32, 0), .15, 20, (-.35, .35)) if 0 else leo((.5, .1, 0), .165, -36, (-.4, .3))
ojo('qwantani_mid_morning_puresky', .3, .55, 1.1); platano((-1.6, 5, -.6), 1.2, 3); platano((-.4, 6, -.6), 1.3, 9)
C.ventana((-.05, .5, .6), 30, 40, 4.5, dist=2.6, w=2.6, h=1.6, gap=.3, blade=.06); area((-1.6, -2, 2.0), (0, .4, .6), 1.6, 52, (1, .97, .94)); area((WX, y - .2, 1.5), (0, 0, .4), .8, 10, (.95, .98, 1))
camera((.2, -2.85, 1.15), (.02, .4, .8), 36, 4, (0, .3, .6)); EXP = .2
