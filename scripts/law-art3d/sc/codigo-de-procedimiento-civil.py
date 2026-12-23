from x_d import *
# a courthouse corridor: the files wait on the bench outside the hearing room
y = 1.0; wl = tex('plastered_wall_03', 2.4, '2k', tint='#f3e3bd'); zo = paint('zocalo-j', '#8a3b2a', .45, .3); 
box((5, .12, 3.4), (-2.05, y, 1.7), wl, bev=0); box((5, .05, 1.0), (-2.05, y - .07, .5), zo, bev=.004); box((5, .07, .05), (-2.05, y - .08, 1.02), wood('moldura', '#3a1a0c', '#6b3518', '#9a5a30'), bev=.01)
box((8, 6, .04), (0, 0, -.02), tex('floor_pattern_02' if 0 else 'checkered_pavement_tiles', 1.8, '2k', rough=.3), bev=0)
# door of the hearing room
wd = wood('puerta-j', '#2c1408', '#5e2f16', '#8c5229', .3, 2, 1.4)
box((3, .12, 3.4), (3.2, y, 1.7), wl, bev=0); box((1.4, .12, 1), (1.1, y, 2.9), wl, bev=0)
for x in (.42, 1.78): box((.12, .2, 2.45), (x, y - .03, 1.22), wd)
box((1.5, .2, .14), (1.1, y - .03, 2.45), wd)
for x in (.77, 1.43):
    box((.65, .05, 2.36), (x, y, 1.19), wd)
    for z, h in ((.5, .7), (1.35, .75), (2.05, .45)): box((.45, .03, h), (x, y - .03, z), wd, bev=.012)
br = plain('laton2', '#c39a4a', .25, 1)
for s in (-1, 1): ball(.03, (1.1 + s * .06, y - .08, 1.05), br, sub=3); lathe([(0, 0), (.035, 0), (.035, .006), (0, .006)], (1.1 + s * .06, y - .027, 1.05), br, 32, (math.pi / 2, 0, 0))
sign(['SALA DE', 'AUDIENCIAS'], .52, .24, (.05, y - .1, 1.72), 0, '#f4ead0', '#5a1f14', 'serifb', '#5a1f14', .62)
# bench: wood, with arms
bw = wood('banco', '#3a1a0c', '#7a4220', '#a9683a', .28, 0, 1.1); X, Y, Z = -.55, .62, .45
for k in range(4): box((1.9, .095, .03), (X, Y - .16 + k * .105, Z - .015), bw, bev=.006)
for k in range(3): box((1.9, .025, .1), (X, Y + .21 + .02 * k, Z + .16 + k * .13), bw, (math.radians(-9), 0, 0), .006)
for s in (-1, 1):
    x = X + s * .93; box((.06, .06, Z + .22), (x, Y - .2, (Z + .22) / 2), bw); box((.06, .06, .9), (x, Y + .24, .45), bw, (math.radians(-4), 0, 0)); box((.07, .54, .035), (x, Y, Z + .235), bw, bev=.01)
R_ = plain('cinta-roja', '#a51d24', .45); Bz = plain('cinta-azul', '#2b4f86', .45)
expediente('DEMANDA', (X - .06, Y + .13, Z + .165), 6, tilt=(74, 0), t=.05, ribbon=R_, seed=2, col='#c9a469'); expediente('EMPLAZAMIENTO', (X - .43, Y - .01, Z + .067), -7, t=.045, ribbon=Bz, seed=5, col='#d6b67e'); expediente('SENTENCIA', (X - .41, Y - .03, Z + .119), 13, t=.035, ribbon=R_, seed=8, col='#cfa66a')
expediente('APELACIÓN', (X - .42, Y - .02, Z), 7, t=.06, ribbon=Bz, seed=11, col='#c9a469')
B.sombrero((X + .66, Y + .0, Z), 30, s=1) 
leo((X + .42, Y - .02, Z), .135, -36, (-.4, -.1))
model('wall_clock' if 0 else 'potted_plant_02', (-1.95, .55, 0), 0, 1.5)
C.ventana((-.35, .5, .75), 27, -48, 6.5, dist=3.2, w=2.2, h=1.8, gap=.34, blade=.06, cols=2)
ojo('old_hall', .2, .8); area((-2.6, -2.4, 2.4), (-.4, .6, .8), 2.0, 110, (1, .95, .88))
camera((-.1, -1.55, 1.02), (-.33, .8, .72), 37, 3.2, (-.7, .5, .55)); EXP = .35
