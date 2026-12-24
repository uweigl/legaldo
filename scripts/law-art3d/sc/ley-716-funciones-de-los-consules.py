from x_d import *
# the power signed at the consulate in Madrid reaches the mother's table in Barahona: envelope, paper, keys; the plane over the bay
wd = tex('wood_table_001', 1.2, '2k', tint='#ffdcb8'); box((2.2, .8, .045), (0, .05, -.0225), wd, bev=.006)
sheet(words(1100, 1420, [('PODER', .16, 'serifb', .19), ('hecho en Madrid', .3, 'serifi', .1), ('para Barahona', .4, 'serifi', .1), ('~', .54, 'x', .03, '#66707c', .5, 6), ('Ramona', .85, 'serifi', .16, '#22409a')], '#fbf6e8', '#2b2118'), .216, .279, (.17, -.13, .003), (0, 0, -8), .006, .0008)
sheet(words(1200, 840, [('Doña Carmen', .36, 'serifb', .16), ('Barahona, R. D.', .66, 'serifi', .12)], '#e3c795', '#2a2a2a'), .25, .175, (-.25, -.12, .004), (0, 0, 12), .003, .0025)
llave((-.02, -.2, .002), 40, 1.5); boli((.33, -.16, .005), -58); cafe((-.47, .06, 0), 20)
model('vintage_suitcase', (.52, .24, 0), -16, .36, only='case_02')
leo((-.03, .16, 0), .108, 4, (.3, -.4))
agua_ = NT('bahia'); n1 = agua_.noise(agua_.map((1, 2.2, 1)), .9, 9, .6); agua_.l(agua_.ramp(agua_.noise(agua_.map((.05, .12, 1)), 1, 4), [(.35, '#0f8f95'), (.65, '#23b3a8')]), agua_.b.inputs['Base Color']); agua_.set(Roughness=.08, Specular_IOR_Level=.5); agua_.bump(n1, .5, .2); box((900, 500, .05), (0, 256, -1.6), agua_.mat, bev=0)
ground(tex('coast_sand_01', 2.4, '2k', tint='#f3dfbd'), (60, 12), 5.5, .0).location.z = -1.5
palma((-3.0, 9.5, -1.5), 2.3, .62, 3, 4); palma((-1.5, 10.5, -1.5), 1.9, .55, 6, -6); palma((3.1, 10, -1.5), 2.2, .6, 8, -5)
avion((-13, 88, 19), 118, .62); mountains(900, 170, 4, far=.55)
ojo('kloofendal_48d_partly_cloudy_puresky', .4, .75, 1); sun(32, -138, 4.4, .7, (1, .88, .7)); area((-.9, -1.6, 1.4), (0, .1, .1), 1.4, 20, (1, .94, .85))
camera((0, -1.25, .47), (.0, .12, .18), 38, 5, (0, .0, .08)); EXP = .3
