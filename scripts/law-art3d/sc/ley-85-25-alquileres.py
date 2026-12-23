from x_b import *
# a yellow front door in Puerto Plata: the sign, the key in the lock, the contract on the step chair
wl = tex('plastered_wall_02', 1.8, '2k', tint='#ffd070'); 
for a, b, z0, z1 in ((-4, -.52, 0, 3.4), (.52, 4, 0, 3.4), (-.52, .52, 2.2, 3.4)): box((b - a, .2, z1 - z0), ((a + b) / 2, .1, (z0 + z1) / 2), wl, bev=0)
tr = paint('trr', '#f3ecd9', .5, .4, 1.2, .12, '#a08a62'); dr = paint('pta', '#2b7f86', .42, .45, 1.3, .14, '#9fb6a0')
for s in (-1, 1): box((.11, .14, 2.26), (s * .53, -.01, 1.13), tr)
box((1.3, .16, .12), (0, -.02, 2.27), tr); box((1.42, .2, .035), (0, -.03, 2.345), tr)
box((.98, .05, 2.18), (0, .06, 1.09), dr)
for z, h in ((.42, .56), (1.0, .4), (1.68, .72)):
    for x in (-.225, .225):
        for q in range(4): box((.36 - q * .045, .012, h - q * .045), (x, .036 - q * .007 + (q == 3) * .012, z), dr, bev=.004)
box((.06, .012, .2), (.4, .03, 1.02), laton(), bev=.004); lathe([(0, 0), (.012, 0), (.011, .03), (.027, .04), (.031, .055), (.024, .07), (0, .074)], (.4, .025, 1.06), laton(), rot=(math.pi / 2, 0, 0))
with grp((.4, -.002, .975), 0, (90, 0)): llavero((0, .021, 0), 10, ['ALQUILER'], '#b5382c', 1.1)
with grp((0, -.0, 1.5), 0): sign(('SE ALQUILA', 'APARTAMENTO'), .5, .3, (0, -.02, 0), 2, '#f6edd6', '#a5281c', size_=.42); tube([(-.2, -.01, .16), (0, .02, .34), (.2, -.01, .16)], .003, acero(), smooth_=False)
fl = tex('patterned_terracotta_tiling', 1.2, '2k'); box((8, 3.4, .1), (0, -1.6, -.05), tex('floor_tiles_08', 1.3, '2k', tint='#ffe9d2'), bev=0); box((1.4, .4, .14), (0, -.2, .07), tex('concrete_pavement', 1.6, '2k', tint='#fff0dc'), bev=.012)
e = pick('potted_plant_02', 'potted', (-.98, -.32, 0), 40, 1.0); model('potted_plant_01', (1.1, -.25, 0), 10, 1)
leo((.3, -.26, .14), .13, 6, (-.2, .3))
with grp((-1.05, -.05, 1.95)): pass
sun(38, 52, 4.4, .6, (1, .86, .66)); hd('kloofendal_43d_clear_puresky', .1, .45)
camera((-.6, -3.3, 1.1), (.14, 0, .93), 40, 3.5, (.2, -.05, 1.1)); EXP = .3
