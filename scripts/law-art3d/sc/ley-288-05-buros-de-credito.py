from x_b import *
# the old index-card cabinet of a credit bureau: one drawer open, one card standing out, the magnifier
wd = tex('wood_table_large', 1.3, '2k', tint='#ffe2bc'); br = laton(); lb = [picmat(words(400, 220, [(t, .5, 'serif', .5)], '#efe2bf', '#3a2a18')) for t in ('A – B', 'C – D', 'E – G', 'H – L', 'M – N', 'O – P', 'Q – R', 'S – Z')]
DX, DZ = .3, .235; k = 0
for j in range(4):
    for i in range(7):
        op = (i, j) == (2, 3); o_ = .26 if op else (.02 if (i, j) == (5, 1) else 0); x = -.95 + i * DX; z = .13 + j * DZ; F = -.23 - o_
        box((DX - .02, .022, DZ - .02), (x, F, z), wd, bev=.005); y = F - .0115; box((.115, .004, .06), (x, y, z + .04), br, bev=.001); q = sheet(words(8, 8, [], '#efe2bf'), .1, .046, (x, y - .0025, z + .04), (90, 0, 0), n=1, thick=.0003); q.data.materials[0] = lb[k % 8]; k += 1
        tube([(x - .026, y, z - .04), (x - .023, y - .022, z - .046), (x + .023, y - .022, z - .046), (x + .026, y, z - .04)], .005, br)
        if op:
            for s in (-1, 1): box((.012, o_ + .2, DZ - .07), (x + s * (DX / 2 - .02), F + (o_ + .2) / 2, z - .02), wd, bev=.002)
            box((DX - .03, o_ + .2, .01), (x, F + (o_ + .2) / 2, z - .095), wd, bev=0); r = random.Random(3); T = [('PAGADO', '#1f6b3c'), ('AL DÍA', '#1f6b3c')]
            for c in range(30):
                h = .15 + r.uniform(-.003, .003); up = .085 if c == 9 else 0; col = '#fbf3da' if c % 5 else '#e3a79a'; yy = F + .03 + c * .0125
                p = words(700, 420, [('REPORTE' if up else '', .13, 'sans', .12, '#9c1f1c') if up else ('~', .12, 'x', .02, '#6a5a46', .5, 2), ('CORREGIDO', .33, 'sans', .13, '#1f6b3c') if up else ('~', .3, 'x', .02, '#6a5a46', .5, 5), ('~', .52, 'x', .03, '#6a5a46', .5, 6)], col) if c in (0, 1, 2, 3, 9) else None
                if p: sheet(p, .245, h, (x + r.uniform(-.004, .004), yy, z - .085 + h / 2 + up), (96, 0, r.uniform(-1, 1) + (3 if up else 0)), .01, n=8)
                else: box((.245, .0008, h), (x + r.uniform(-.004, .004), yy, z - .085 + h / 2), plain('ficha' + col, col, .85), (.1, 0, r.uniform(-.01, .01)), 0)
H = .13 + 3.5 * DZ + .01
box((7 * DX + .08, .5, .04), (-.05, .02, H + .02), wd, bev=.008); box((7 * DX + .06, .46, H), (-.05, .02, H / 2), wd, bev=.004); 
[box((7 * DX + .04, .015, .012), (-.05, -.222, .13 + (j - .5) * DZ), wd, bev=.002) for j in range(5)]
leo((.12, -.02, H + .04), .088, -34, (-.45, -.7)); model('magnifying_glass_01', (-.4, -.1, H + .052), 60, 1.5, tilt=(-90, 0)); model('potted_plant_02', (.6, .06, H + .04), 20, .4); 
with grp((-.72, .02, H + .04), 7): [carpeta('ARCHIVO', (0, 0, k * .02), k * 6, c, n=11) for k, c in enumerate(('#c9a566', '#7fae9c', '#d08a5a'))]
pared('#fff2c9', .32, (-4, 4), z=(-.5, 3.2)); wall_ = model('wall_clock', (9, 9, 9), 0) if False else None
hd('courtyard', .5, .12); wp = paint('per', '#efe6d0')
for k in range(16): box((1.5, .02, .1), (-2.0, -1.5, .5 + k * .13), wp, (.7, 0, math.radians(62)), .002)
sun(33, -58, 6, .5, (1, .84, .6)); area((1.3, -1.9, 1.9), (0, 0, .9), 1.5, 42, (1, .93, .84))
camera((.0, -1.75, 1.42), (-.1, -.1, .9), 39, 3.5, (-.3, -.45, .75)); EXP = .35
