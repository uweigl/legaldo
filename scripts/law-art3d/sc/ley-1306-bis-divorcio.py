from x_e import *
# a gallery at the end of the day: two rings left apart on the rail, two rocking chairs turned from each other
tr = paint('bl', '#f4eedd', .5, .45, 1.6, .2, '#a18f70'); pl = paint('pd', '#4fa8a4', .62, .5, .9, .2, '#cdbb92')
box((5, .15, .05), (0, 0, -.025), tr, bev=.008); G = -.93
def g():
    for i in range(38): box((.036, .036, .74), (-2.45 + i * .132, 0, .48), tr, bev=.003)
    box((6.5, 3.2, .06), (0, 1.55, -.03), tex('old_mosaic_floor', 1.3, '2k'), bev=0); tablas_pared(-3.2, 3.2, 2.9, 0, 2.95, pl, ((-.52, .52, 0, 2.15), (-2.45, -1.35, .85, 2.1), (1.35, 2.45, .85, 2.1)))
    dr = paint('dd', '#b5533c', .5, .45, 1.3, .15, '#a88a5a'); [persiana(.5, 2.05, (s * .26, 2.88, 1.05), dr) for s in (-1, 1)]; [box((.1, .08, 2.2), (s * .57, 2.86, 1.1), tr) for s in (-1, 1)]; box((1.26, .08, .11), (0, 2.86, 2.2), tr)
    for x in (-1.9, 1.9): persiana(1.0, 1.15, (x, 2.88, 1.47), tr); box((1.24, .06, .08), (x, 2.86, .85), tr); box((1.24, .06, .08), (x, 2.86, 2.1), tr)
    model('Rockingchair_01', (-1.0, 1.75, 0), 62, 1.02); model('Rockingchair_01', (1.12, 1.7, 0), -58, 1.02); model('potted_plant_02', (0.05, 2.45, 0), 20, .85)
debajo(.93, g)
anillo((-.15, -.012, .0125), (90, 0, 24), .0118) if False else anillo((-.17, -.012, .0024), (0, 0, 0), .0118); anillo((.03, -.02, .0024), (0, 0, 40), .01, '#dcae55')
leo((.24, .012, 0), .078, -26, (-.5, -.6))
sky('kloofendal_48d_partly_cloudy_puresky', .5, 100); sun(20, -36, 5.6, .7, (1, .78, .52)); area((-.9, -1.3, .7), (.1, .1, .1), .6, 7, (1, .9, .78)); sombra_palma((-1.6, -1.9, 1.0), (0, 20, 30), .8)
camera((-.12, -.72, .2), (.035, .1, .1), 38, 3.4, (.05, -.0, .03)); EXP = .15
