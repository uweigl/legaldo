from x_d import *
box((1.9, 1.0, .05), (0, .05, -.025), tex('medieval_wood', 1.0, '2k', tint='#c9a78a'), bev=.01)
M = isla(); o = sheet(M, .74, .514, (-.05, -.04, .007), (0, 0, 5), .07, .0012)
for x, y, r in ((-.41, .2, 0), (.33, .24, 0)): pass
cp = model('seadogs_compass', (.21, -.21, .004), 140, 1); print('CP', size(cp))
br = plain('laton4', '#b98a3a', .22, 1); cu = leather('cuero-cat', '#3a1d10', .45)
def catalejo():
    for a, b, r, m in ((0, .16, .024, cu), (.15, .27, .02, br), (.26, .36, .016, br)): lathe([(0, a), (r, a), (r, b), (r * .7, b)], (0, 0, 0), m, 48)
    for z, r in ((0, .0265), (.155, .0255), (.265, .021), (.355, .0185)): lathe([(0, z - .004), (r, z - .004), (r * 1.03, z), (r, z + .006), (0, z + .006)], (0, 0, 0), br, 48)
e = grp('catalejo', catalejo, (-.42, .02, .027)); e.rotation_euler = (math.pi / 2, 0, math.radians(-155))
posa('magnifying_glass_01', (-.2, -.17, .008), -35, (90, 0), 1.15)
b = book(['HISTORIA'], (.44, .12, 0), -14, .2, .28, .05, '#4a2412', sub=('de Santo Domingo',)); book('Crónicas', (.45, .13, .05), 6, .17, .24, .035, '#22344a')
sh = model('dutch_ship_medium', (0, 0, 0), 0, 1); z = size(sh); k = .42 / max(b_ - a_ for a_, b_ in z); print('SHIP', z, k); sh.scale = [k] * 3; sh.rotation_euler[2] = math.radians(60); bpy.context.view_layer.update(); z = size(sh); sh.location = (-.34 - (z[0][0] + z[0][1]) / 2, .36 - (z[1][0] + z[1][1]) / 2, .03 - z[2][0]); box((.2, .07, .03), (-.34, .36, .015), wood('peana'), (0, 0, .5))
leo((.2, .27, 0), .105, -24, (-.35, -.5))
# coral-stone window over the sea
st = tex('coral_stone_wall', 1.4, '2k', tint='#f3dfc0'); y = 1.5
box((2.6, .5, 3), (-2.05, y, .5), st, bev=.02); box((1.7, .5, 3), (1.75, y, .5), st, bev=.02); box((1.62, .5, .6), (.05, y, -.32), st, bev=.02)
mar = NT('mar'); mar.set(Base_Color=srgb('#1d5a6b'), Roughness=.12); mar.bump(mar.noise(mar.map((1, .35, 1)), .9, 8, .65), .9, .35); box((3000, 3000, .1), (0, 1510, -9), mar.mat, bev=0)
palma((3.4, 14, -9), 9.6, 1, 6, 6); palma((-1.9, 18, -9), 8.4, 1, 9, -5)
ojo('qwantani_sunset_puresky', .75, .8, .9); sun(16, 205, 0, .8); sun(24, -118, 3.4, .8, (1, .74, .46))
area((1.2, -1.2, 1.3), (0, 0, .1), 1.2, 7, (1, .85, .68))
camera((.06, -1.0, .52), (-.02, .06, .1), 38, 3.5, (0, 0, .06)); EXP = .1
