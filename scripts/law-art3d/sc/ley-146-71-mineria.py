from x_b import *
# at the mouth of a larimar mine in Barahona: the blue stone on the crate, lamp, helmet, pick
cr = model('wooden_military_crate', (0, 0, 0), 0) if False else None
box((1.15, .55, .035), (0, 0, -.0175), tex('weathered_brown_planks', .8, '2k', tint='#e6c8a0'), bev=.006)
for k in range(2): box((1.12, .03, .19), (0, -.25, -.135 - k * .2), tex('weathered_brown_planks', .8, '2k', tint='#e6c8a0'), bev=.005)
with grp((0, 0, -.62)): box((.07, .5, .62), (-.5, 0, .31), tex('rough_wood', .8, '2k')); box((.07, .5, .62), (.5, 0, .31), tex('rough_wood', .8, '2k'))
L = larimar(); A = ambar()
piedra((-.08, -.08, 0), .085, L, 3, (1.05, .85, .72), 20, 6, .16)
for i, (x, y, s, r) in enumerate(((-.21, -.13, .036, 10), (.045, -.155, .03, 80), (-.13, -.19, .024, 140), (.0, .07, .04, 200), (-.235, -.03, .028, 60))): piedra((x, y, 0), s, L, i + 5, (1, .85, .7), r, 5)
for i, (x, y, s) in enumerate(((.13, -.12, .03), (.18, -.155, .02), (.165, -.075, .023))): piedra((x, y, 0), s, A, i + 21, (1, .8, .7), i * 60, 5)
lampara((-.36, .06, 0), 20, 1.0, 5); casco((.36, .06, 0), -28, (0, 0), '#e8b21a'); 
leo((.13, .11, 0), .08, -30, (-.3, -.5))
pk = model('picke_dirty_01', (.78, .28, -.62), 25, 1.1, tilt=(-13, 9))
# the tunnel mouth: timbers in a red and grey bank
rk = tex('rock_wall_08', 2.2, '2k', tint='#e0b48c'); n = 70; v = []; f = []
for i in range(n + 1):
    for j in range(n + 1):
        x = -5 + 10 * i / n; z = -.75 + 5.2 * j / n; q = noise.noise(Vector((x * .8, z * .8, 1))) * .5 + noise.noise(Vector((x * 2.4, z * 2.4, 5))) * .2; v.append((x, 2.6 + q + .22 * z, z))
for i in range(n):
    for j in range(n):
        a = i * (n + 1) + j; cx = -5 + 10 * (i + .5) / n; cz = -.75 + 5.2 * (j + .5) / n
        if abs(cx + .55) < .78 and cz < 1.35: continue
        f.append((a, a + n + 1, a + n + 2, a + 1))
mesh('banco', v, f, rk, sm=True)
tw = tex('rough_wood', .9, '2k', tint='#e2c39c')
for k in range(3):
    y = 2.0 + k * 1.0
    for s in (-1, 1): box((.19, .2, 2.15), (-.55 + s * .78, y, .32), tw, (0, .05 * s, 0), .02)
    box((2.0, .22, .2), (-.55, y, 1.42), tw, (0, .01, 0), .02)
box((.03, 3.5, 2.4), (-1.42, 4.0, .4), rk, bev=0); box((.03, 3.5, 2.4), (.32, 4.0, .4), rk, bev=0); box((1.8, 3.6, .03), (-.55, 4.0, 1.53), rk, bev=0); box((1.8, .03, 2.4), (-.55, 5.6, .4), rk, bev=0)
for y in (2.9, 4.3): punto((-.55, y, 1.25), 55, (1, .62, .28), .05); ball(.04, (-.55, y, 1.25), luzmat('bomb', '#ffc070', 25))
for s in (-1, 1): box((.05, 6, .06), (-.55 + s * .28, 2.4, -.68), plain('riel', '#6a5546', .45, .9), bev=.005)
for k in range(8): box((.85, .13, .06), (-.55, .4 + k * .55, -.725), tw, bev=.01)
debajo(.75, ground, tex('red_laterite_soil_stones', 1.8, '2k', tint='#ffd0a8'), (30, 20), 4, .12); scatter('fern_02', 0, (0, 1, 0, 1)) if False else None
for x, y, s in ((1.6, 2.1, .9), (2.5, 2.0, 1.1), (-2.2, 2.0, 1.0)): tinte(pick('fern_02', 'fern_02_b', (x, y, -.75), x * 90, s * 1.3), '#e0ffa8')
rk2 = pick('rock_moss_set_02', 'rock09', (1.5, 1.4, -.78), 30, .5)
sun(33, 46, 4.4, .6, (1, .84, .62)); hd('kloofendal_43d_clear_puresky', .1, .42)
camera((-.1, -1.05, .36), (-.0, .05, .115), 40, 3.2, (-.05, -.1, .06)); EXP = .55
