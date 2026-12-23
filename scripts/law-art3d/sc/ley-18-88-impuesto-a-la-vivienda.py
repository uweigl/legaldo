from x_d import *
# a large house behind its gate; the envelope waits in the letter box
bl = tex('white_plaster_02' if 0 else 'beige_wall_001', 3, '2k', tint='#fffaf0'); gris = tex('concrete_wall_006', 3, '1k', tint='#e8e4da'); ga = plain('vidrio-casa', '#24343e', .06, .3, Coat_Weight=1); mad = tex('wood_planks', 1.6, '2k', tint='#c98f5e'); neg = plain('hierro', '#1d1f21', .4, .6)
def casa():
    box((13, 9, 3.2), (0, 0, 1.6), bl, bev=.02); box((14, 10.4, .3), (0, -.5, 3.3), bl, bev=.03); box((9, 8, 3), (-1.4, .4, 4.9), bl, bev=.02); box((10.4, 9.6, .28), (-1.4, 0, 6.5), bl, bev=.03); box((3.6, 6, 3.05), (4.9, .6, 4.9), mad, bev=.01); box((4, 6.8, .22), (4.9, .4, 6.45), bl, bev=.02)
    for x, w in ((-4.2, 2.6), (.2, 2.4)): box((w, .1, 2.3), (x, -3.62, 4.75), ga, bev=0); [box((.07, .14, 2.3), (x + q * w / 3 - w / 2, -3.66, 4.75), neg) for q in range(4)]
    for x, w in ((-4.4, 3.4), (4.4, 2.6)): box((w, .1, 2.5), (x, -4.52, 1.45), ga, bev=0); [box((.07, .14, 2.5), (x + q * w / 3 - w / 2, -4.56, 1.45), neg) for q in range(4)]
    box((1.5, .12, 2.5), (.4, -4.52, 1.35), mad, bev=.01); box((.05, .08, .9), (.95, -4.62, 1.3), plain('acero', '#d4d7da', .16, 1))
    for x in (-6.4, -2.2, 2.2, 6.4): box((.34, .34, 3.2), (x, -5.4, 1.6), gris, bev=.02)
    # balcony rail of glass
    box((9.4, .03, .95), (-1.4, -5.1, 3.95), vidrio('vb', '#cfe6e6', .03), bev=0); box((9.5, .06, .06), (-1.4, -5.1, 4.45), neg); 
    for x in (-5.6, -2.8, 0, 2.8): box((.05, .05, 1), (x, -5.1, 3.95), neg)
grp('casa', casa, (-2.0, 19, 0), -9)
ground(tex('leafy_grass', 1.8, '2k', tint='#a6c65a'), (60, 34), 16, .04)
box((3.1, 11, .05), (-.9, 7.5, .0), tex('herringbone_pavement', 2.2, '2k'), bev=0); box((26, 1.7, .1), (0, .1, .0), tex('concrete_pavement', 2, '2k'), bev=.02)
cesped((-7, 9, 1.4, 12), [(-2.6, .75, 0, 14)], 90, .07)
# gate posts, wall, open wrought gate
pt = tex('coral_stone_wall', 1.4, '2k', tint='#f4e6cc')
def poste(x):
    box((.52, .5, 1.75), (x, 1.1, .875), pt, bev=.015); box((.66, .64, .1), (x, 1.1, 1.8), gris, bev=.02); box((.56, .54, .06), (x, 1.1, 1.87), gris, bev=.015)
poste(.95); poste(-2.75); box((7, .22, .95), (4.7, 1.12, .475), pt, bev=.01); box((7.05, .32, .08), (4.7, 1.12, .98), gris, bev=.015); box((7, .22, .95), (-6.5, 1.12, .475), pt, bev=.01); box((7.05, .32, .08), (-6.5, 1.12, .98), gris, bev=.015)
def hoja():
    for k in range(13): box((.022, .022, 1.5), (.08 + k * .125, 0, .86), neg, bev=.002); lathe([(0, 0), (.016, .01), (.02, .03), (.0, .085)], (.08 + k * .125, 0, 1.61), neg, 12)
    for z in (.14, .42, 1.4, 1.58): box((1.66, .03, .04), (.83, 0, z), neg, bev=.003)
grp('g1', hoja, (.68, 1.2, 0), 104); grp('g2', hoja, (-2.48, 1.2, 0), 72)
# letter box with the envelope
vd = plain('buzon', '#1f5f56', .35, .2, Coat_Weight=.5); box((.3, .12, .36), (.95, .79, 1.22), vd, bev=.012); box((.33, .15, .035), (.95, .785, 1.415), vd, (math.radians(10), 0, 0), .01); box((.22, .004, .02), (.95, .7275, 1.33), plain('negro', '#0c0c0e', .2), bev=0); sheet(words(500, 160, [('CORREO', .5, 'sans', .6, '#f3e6c0')], '#1f5f56'), .15, .046, (.95, .7285, 1.15), (90, 0, 0), thick=.0003)
sheet(words(1100, 780, [('IPI', .4, 'sans', .32, '#17395c'), ('Impuesto a la propiedad', .72, 'serifi', .1, '#17395c')], '#fbf7ea', '#17395c', '#b3282d'), .235, .165, (.95, .715, 1.465), (80, 8, 0), .006, .002)
A.lampara if 0 else None
leo((1.62, 1.12, 1.02), .13, -14, (-.6, .15))
palma((-7.6, 15, 0), 9, 1, 3, 3); palma((6.6, 14, 0), 8, 1, 7, -3); palma((9.5, 22, 0), 11, 1, 5); palma((-13, 26, 0), 12, 1, 9)
B2 = plantas('periwinkle_plant'); r = random.Random(4)
for k in range(44): e = B2(r.randrange(B2.n)); x = r.uniform(1.4, 6) if k % 3 else r.uniform(-6, -3.1); e.location = (x, r.uniform(1.4, 1.9), 0); e.scale = [r.uniform(1.4, 2.4)] * 3; e.rotation_euler[2] = r.uniform(0, 6)
scatter('anthurium_botany_01', 10, (1.3, 6, 1.4, 2.2), [], (1.4, 2)); scatter('shrub_04', 16, (-12, 12, 11, 15), [(-3, 1, 9, 20)], (1, 1.7))
ojo('kloofendal_48d_partly_cloudy_puresky', .65, .85, .95); sun(29, -44, 4.6, .55, (1, .85, .66))
camera((1.35, -2.0, 1.62), (.72, 2.4, 1.5), 35, 5, (1.2, .8, 1.3)); EXP = .15
