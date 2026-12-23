from x_b import *
# packing for a trip by the open window, early morning
mesa('brown_planks_09', 1.9, .95, .9, '#ffdcb4', y=.1)
pared('#e6c9a0', .58, (-3, 3), hole=(-.12, .62, 1.15, 1.0), shut='#2f7f78', open_=(100, 100), z=(-.76, 2.0))
mountains(700, 300, 3, far=.5)
P = words(900, 1260, [('PASAPORTE', .3, 'serifb', .075), ('REPÚBLICA DOMINICANA', .42, 'serif', .036)], '#14233f', '#d7b25a')
with grp((-.1, -.13, .006), 16):
    rbox(.092, .128, .0052, .006, (0, 0, 0), leather('pas', '#14233f'), bev=.0012); sheet(P, .089, .125, (0, 0, .0056), rough=.45, thick=.0001, n=2)
papel([('SOLICITUD', .1, 'serifb', .052), ('~', .2, 'x', .02, '#66707c', .5, 14), ('~', .88, 'x', .01, '#66707c', .3, 1)], (-.17, -.06, .003), 5, curl=.015)
pick('stationery_supplies', 'pen_blue', (-.265, -.14, .005), 78)
# red suitcase, open
R = tex('fabric_leather_01', .5, '2k', tint='#ff5a44'); L = plain('forro', '#c9b48c', .9)
with grp((.33, .12, 0), -16):
    for a in ((.5, .012, .15, 0, -.17), (.5, .012, .15, 0, .17)): box((a[0], a[1], a[2]), (a[3], a[4], .078), R, bev=.004)
    for s in (-1, 1): box((.012, .34, .15), (s * .25, 0, .078), R, bev=.004)
    box((.5, .35, .012), (0, 0, .008), R); box((.476, .33, .004), (0, 0, .02), L)
    with grp((0, .178, .152), 0, (-14, 0)): box((.51, .055, .35), (0, .03, .172), R, bev=.014); box((.47, .004, .31), (0, .001, .172), tex('gingham_check', .25, '1k', tint='#e8d9b8') , bev=.002)
    for s in (-1, 1): box((.045, .006, .03), (s * .16, -.178, .13), laton(), bev=.002)
    tube([(-.05, -.178, .1), (-.045, -.2, .1), (.045, -.2, .1), (.05, -.178, .1)], .006, leather('asa', '#3a1a10'))
    T = [('denim_fabric', '#ffffff', .3), ('rough_linen', '#f1ede2', .25), ('hessian_230', '#f0d9b0', .3), ('waffle_pique_cotton', '#7fb8c9', .2)]
    for k, (x, y, w, d, n) in enumerate(((-.115, .02, .23, .28, 4), (.12, .05, .21, .22, 3))):
        z = .024
        for q in range(n): i, c, s = T[(q + k * 2) % 4]; o = box((w - .01 * q, d - .008 * q, .038), (x + .004 * (-1) ** q, y, z + .019), tex(i, s, '1k', tint=c), (0, 0, .02 * (-1) ** q), .017); z += .037
sombrero((.38, .1, .155), 30, (0, 0), .8)
leo((-.3, .47, .155), .078, 12, (.3, -.35))
casa = casita((-3.6, 21, -3.4), 10, wall='#d98a6a', roof='#cfd3d3'); palma((-.9, 16, -3), 7.0, 1, 3, 4); palma((3.6, 15, -2), 9, 1, 8, -4); platano((-1.5, 5, -2), 1.1, 3)
tierra('leafy_grass', 1.6, '#a9c95c', (80, 60), 30, z=-2.2); hd('qwantani_sunrise_puresky', .3, .6)
sun(20, -146, 4.8, .8, (1, .78, .5)); area((-.9, -1.6, 1.4), (0, .1, 0), 1.4, 16, (1, .92, .82))
camera((-.02, -1.16, .5), (.03, .12, .19), 40, 4, (-.08, -.02, .05)); EXP = .35
