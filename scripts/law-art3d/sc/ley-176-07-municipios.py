from x_a import *
box((60, 60, .1), (0, 20, -.05), tex('patterned_paving', 2.4, '2k'), bev=0)
glorieta((-1.6, 9.5, 0), 10); flamboyan((5.4, 15, 0), 4.4, 3.8, 1700, 2); flamboyan((-8.0, 18, 0), 4.6, 4.2, 1300, 5); palma((1.3, 19, 0), 9, 1, 3, 2)
casita((-6.5, 25, 0), 0, wall='#e0a84e', shut='#2f6f5f'); casita((.8, 26, 0), 0, wall='#d9897c', door='#2f6f86'); casita((8, 25, 0), 0, wall='#7fb0b8')
for x, y in ((-4.2, 6.5), (3.4, 7.6)): model('street_lamp_01', (x, y, 0), 0, .85)
for a in ((-9, -4.5, 9, 14), (3, 9, 10, 17)): debajo(-.02, box, (a[1] - a[0], a[3] - a[2], .06), ((a[0] + a[1]) / 2, (a[2] + a[3]) / 2, 0), tex('leafy_grass', 1.6, '2k', tint='#a9c95c'))
# a civic table of the participatory budget
wd = tex('wood_table', 1.1, '2k'); box((1.7, .6, .04), (.15, .9, .74), wd, bev=.008); [box((.06, .06, .72), (.15 + sx * .78, .9 + sy * .24, .36), wd) for sx in (-1, 1) for sy in (-1, 1)]; 
bl = paint('urna', '#1f6f8a', .45, .3, 5, .1); 
def urna():
    box((.34, .26, .34), (0, 0, .17), bl, bev=.006); box((.36, .28, .02), (0, 0, .345), bl, bev=.004); box((.16, .012, .004), (0, 0, .356), plain('ranura', '#0a0a0a', .9), bev=0); sheet(words(1000, 760, [('¿QUÉ OBRA', .2, 'sans', .15), ('QUIERE SU', .42, 'sans', .15), ('BARRIO?', .68, 'sans', .24, '#b3261e')], '#f5efe0', '#1d3557'), .29, .22, (0, -.1315, .18), (90, 0, 0), n=2)
    sheet(nota(600, 400, [('Parque', .5, 'serifi', .3)], '#fbf7ea'), .11, .075, (.0, 0, .375), (62, 0, 0), n=2)
grupo(urna, (-.22, .88, .76), 12)
for k, (x, y, r, t) in enumerate(((.12, .76, 12, 'Aceras'), (.2, .83, -20, 'Agua'), (.3, .73, 30, 'Luz en la calle'))): sheet(nota(800, 540, [(t, .4, 'serifi', .26 if k < 2 else .17), ('~', .7, 'x', .03, '#8a8478', .5, 2)], ['#fbf3da', '#dcebee', '#f6dfd6'][k], seed=k), .12, .08, (x, y, .762 + k * .001), (0, 0, r), .02)
boli((.38, .8, .761), 120)
leo((.6, .93, .76), .09, -40, (-.3, .1))
fondo('kloofendal_48d_partly_cloudy_puresky', .5, .8); sun(33, -56, 4.6, .6, (1, .84, .62))
camera((.25, -1.2, 1.36), (.08, 1, 1.07), 35, 3.4, (.0, .82, .95)); EXP = -.05
