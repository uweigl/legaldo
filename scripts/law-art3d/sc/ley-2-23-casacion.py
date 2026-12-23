from x_b import *
# the steps of a courthouse colonnade, low sun: the appeal file tied with tape, the gavel beside it
hd('pillars', .5, .0) if False else None
st = tex('concrete_wall_003', 1.6, '2k', tint='#fff2dc'); pl = tex('concrete_wall_008', 2.2, '2k', tint='#fff0d8')
for k in range(5): box((9, .42, .16), (0, .0 + k * .4, -.08 + k * .16), st, bev=.012)
box((9, 6, .16), (0, 4.8, .72), st, bev=.01)
for i, x in enumerate((-2.55, -.75, 1.05, 2.85)):
    n = 20; prof = []; H = 4.4; box((.86, .86, .16), (x, 2.75, .88), pl, bev=.015); lathe([(.4, .96), (.42, 1.0), (.4, 1.06), (.34, 1.09), (.35, 1.13), (.32, 1.17)], (x, 2.75, 0), pl, 64)
    v = []; f = []; N = 160
    for j, z in enumerate((1.16, 2.2, 3.4, 4.6, 5.4)):
        for a in range(N): t = 2 * math.pi * a / N; R = (.315 - .012 * j) * (1 - .055 * abs(math.sin(t * 10)) ** .6 * -1 - .055); v.append((x + R * math.cos(t), 2.75 + R * math.sin(t), z))
        if j: f += [((j - 1) * N + a, (j - 1) * N + (a + 1) % N, j * N + (a + 1) % N, j * N + a) for a in range(N)]
    mesh('col', v, f, pl, sm=True)
box((12, .25, 6), (0, 6.6, 3.6), pl, bev=0); dr = tex('lacquered_cherry_wood', 1.1, '2k', tint='#ffcfa0')
for x in (.15, ):
    box((1.9, .2, 3.3), (x, 6.45, 2.45), pl, bev=.02)
    for s in (-1, 1): box((.74, .08, 2.9), (x + s * .38, 6.33, 2.25), dr); [box((.5, .03, .8), (x + s * .38, 6.28, z), dr, bev=.012) for z in (1.4, 2.35, 3.2)]
# file and gavel on the third step
with grp((-.2, .04, .0), 20, s_=1.35):
    carpeta('RECURSO DE CASACIÓN', (0, 0, 0), 0, '#8d2f2a', n=34, lab='#f4eedd'); carpeta('EXPEDIENTE', (.0, .0, 0), 0) if False else None
    w = plain('cinta3', '#e9dcb8', .7); tube([(-.123, -.07, .0), (-.123, -.07, .044), (.123, -.07, .044), (.123, -.07, 0)], .0028, w, smooth_=False)
with grp((.2, .02, .0), -34, s_=1.35):
    wd = wood('mazo', '#2a0f06', '#5a2612', '#8a4422', .25)
    lathe([(0, 0), (.062, 0), (.066, .004), (.066, .016), (.058, .022), (0, .022)], (.12, .12, 0), wd, 64)
    with grp((0, 0, .034), 0, (0, 0)): 
        lathe([(0, -.055), (.026, -.055), (.03, -.05), (.03, -.036), (.0265, -.032), (.0265, .032), (.03, .036), (.03, .05), (.026, .055), (0, .055)], (0, 0, 0), wd, 64, (0, math.pi / 2, .0)); lathe([(.0068, 0), (.0085, .05), (.007, .1), (.01, .18), (.012, .215), (.007, .235), (0, .238)], (0, -.02, 0), wd, 40, (math.pi / 2 + .1, 0, 0)); torus(.0268, .0014, (0, 0, 0), laton(), (0, 90, 0))
leo((.36, .36, .16), .115, -30, (-.4, -.35))
hd('kloofendal_43d_clear_puresky', .1, .45); sun(23, 62, 5, .6, (1, .8, .55))
camera((-.5, -1.55, .3), (.12, .3, .5), 32, 3.6, (0, .05, .1)); EXP = .3
palma((-3.6, 3.4, .8), 5.2, 1, 3, 2); model('potted_plant_02', (1.75, 2.3, .8), 0, 1.3)
