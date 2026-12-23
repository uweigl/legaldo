from x_a import *
# a retired law on the shelf of a town archive, light falling in from the side
wd = paint('estv', '#4f9a8c', .55, .6, 1, .2, '#c9b48c'); box((3, .03, 2.2), (0, .5, .3), wd)
for z in (-.03, .43): box((3, .42, .035), (0, .3, z), wd)
for x in (-.78, .82): box((.035, .42, 1.8), (x, .3, .3), wd)
def atado(loc, rot, n=30, t=.07, q0=1):
    def f():
        q = random.Random(q0)
        for i in range(n): box((.23, .31, t / n), (q.uniform(-.006, .006), q.uniform(-.006, .006), t * (i + .5) / n), plain('legajo%d' % (i % 3), ['#e6d6b0', '#d9c69a', '#efe3c6'][i % 3], .9), (0, 0, q.uniform(-.025, .025)), .0002)
        s = plain('hiloc', '#8a5a34', .85); tubo([(-.118, .02, 0), (-.118, .02, t + .002), (.118, .02, t + .002), (.118, .02, 0)], .0022, s); tubo([(.01, -.158, 0), (.01, -.158, t + .002), (.01, .158, t + .002)], .0022, s)
    return grupo(f, loc, rot)
for k in range(4): atado((.56, .3, -.012 + k * .072), -4 + k * 5, q0=k)
def viejo():
    book(['CÓDIGO', 'PROCESAL', 'PENAL'], (0, 0, 0), 0, .2, .28, .055, '#7a1f1a', sub=['2002'], gold='#f0cf7c')
e = grupo(viejo, (-.24, .37, .135)); e.rotation_euler = (R_(74), 0, R_(8)); e.location = (-.27, .32, .127)
sheet(words(1000, 420, [('YA NO RIGE', .5, 'sans', .36, '#b3261e')], '#f5ecd2', '#b3261e', '#b3261e', 3), .2, .084, (.02, .13, .0), (78, 0, -10), .02) if False else None
def rotulo(): sheet(words(1000, 420, [('YA NO RIGE', .5, 'sans', .36, '#b3261e')], '#f5ecd2', '#b3261e', '#b3261e', 3), .2, .084, (0, 0, .042), (80, 0, 0), .01); box((.14, .02, .012), (0, .012, .006), wood('taco', '#3a1a0a', '#6a3416', '#96582e'), bev=.002)
grupo(rotulo, (-.02, .15, -.012), -12)
r = random.Random(5); x = -.74
for i, (c, w_) in enumerate((('#22304f', .05), ('#1f4f3a', .06), ('#6a4a22', .045))): o = box((w_, .21, .3 + .02 * (i % 2)), (x + w_ / 2, .33, .14 + .01 * (i % 2)), leather('lomo' + c, c), (0, 0, 0), .008); [box((w_ * 1.01, .002, .006), (x + w_ / 2, .224, z), plain('oro', '#d9b25c', .3, 1), bev=0) for z in (.05, .1, .2)]; x += w_ + .003
model('cardboard_box_01', (-.45, .3, .447), 6, .7); atado((.1, .3, .45), 5, q0=8)
leo((.26, .27, -.012), .082, -46, (-.4, .1))
sky('kloofendal_48d_partly_cloudy_puresky', .3); area((1.2, -1.4, 1.0), (0, .3, .2), 1.3, 12, (1, .93, .84)); sol_ventana(34, -52, 6, (-.1, .25, .12), .95, .62, (1, 1), 1.8, .5, (1, .83, .58))
camera((.1, -1.12, .34), (.01, .3, .19), 40, 3.4, (-.1, .25, .15)); EXP = .45
