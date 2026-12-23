from x_b import *
# after the storm in a plantain field: broken stems, puddles, and the policy safe on its clipboard
def caido(loc, rot, s=1, seed=1):
    e = platano((0, 0, 0), s, seed); g = emp('caido', loc, 0); e.parent = g; e.rotation_euler = (math.radians(74), 0, 0); g.rotation_euler = (0, 0, math.radians(rot)); return g
ground(tex('brown_mud', 1.7, '2k', tint='#c9a688', wet=.35), (90, 60), 24, .16); w = NT('charco'); w.set(Base_Color=srgb('#5a4634'), Roughness=.02, Specular_IOR_Level=.8); w.bump(w.noise(w.map(), 7, 4), .05, .01); ground(w.mat, (90, 60), 24, 0).location.z = .012
r = random.Random(5)
for row in range(9):
    for k in range(7):
        x = -9 + k * 3 + r.uniform(-.4, .4); y = 2.6 + row * 2.7 + r.uniform(-.4, .4)
        if abs(x) < .8 and y < 6: continue
        if (row * 3 + k) % 3 == 0: caido((x, y, .1), r.uniform(-120, -40), r.uniform(.85, 1.1), k + row)
        else: e = platano((x, y, 0), r.uniform(.9, 1.25), k * 3 + row); e.rotation_euler = (r.uniform(-.1, .1), r.uniform(.06, .3), r.uniform(0, 1))
caido((-1.5, 1.4, .12), -78, .95, 3)
# wooden crate with green plantains saved, policy on top of another
cr = tex('weathered_brown_planks', .7, '2k', tint='#e6c8a0')
with grp((.36, .1, .02), -12):
    for z in (.05, .15, .25):
        for s in (-1, 1): box((.52, .016, .085), (0, s * .17, z), cr, bev=.003); box((.016, .33, .085), (s * .255, 0, z), cr, bev=.003)
    box((.5, .33, .015), (0, 0, .012), cr); [box((.03, .03, .3), (sx * .235, sy * .148, .15), cr, bev=.003) for sx in (-1, 1) for sy in (-1, 1)]
    for i, (x, y, rr, z) in enumerate(((-.13, .02, 10, .13), (.02, -.03, 60, .14), (.13, .03, -30, .13), (-.05, .06, 110, .18), (.08, -.06, 170, .19))): tinte(pick('bananas', 'bunch', (x, y, z), rr, 1.15, (12, 80 if i % 2 else 100)), '#5f9a2c', 1, .4, .9, 1.0)
with grp((-.34, -.1, .02), 8):
    for z in (.05, .15, .25):
        for s in (-1, 1): box((.52, .016, .085), (0, s * .17, z), cr, bev=.003); box((.016, .33, .085), (s * .255, 0, z), cr, bev=.003)
    for q in range(4): box((.52, .078, .014), (0, -.127 + q * .085, .302), cr, bev=.003)
    e = model('clipboard', (-.1, -.03, .31), 14, 1.15)
    with grp((-.1, -.03, .3205), 14, s_=1.15): papel([('PÓLIZA', .13, 'serifb', .09), ('Seguro Agropecuario', .24, 'serifi', .05), ('~', .36, 'x', .015, '#4d4a44', .5, 14), ('~', .9, 'x', .01, '#4d4a44', .3, 1)], (0, -.02, 0), 0, .2, .27, '#fbf7ea', curl=.004)
    leo((.17, .06, .31), .1, -26, (-.35, -.5))
hd('kloofendal_overcast_puresky', .4, .8); mountains(500, 300, 5, far=.5, haze='#8f9aa6'); sun(26, 62, 2.6, 2, (1, .86, .66))
camera((-.25, -1.9, .85), (.0, .3, .58), 36, 3.2, (-.2, -.05, .4)); EXP = .4
