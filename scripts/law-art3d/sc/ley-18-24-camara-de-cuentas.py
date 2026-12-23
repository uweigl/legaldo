from x_c import *
tablas(.34, '#3fa7a0', -2.6, 2.6, -.9, 2.4) if False else None
box((2.6, .5, .05), (0, .0, -.025), paint('repisa', '#f4ecd8', .5, .55, 2.2, .15, '#a18f70'), bev=.008)
fr = paint('mazul', '#2f7f9a', .5, .45, 1.2, .12, '#cbbd9f'); [persiana(.62, 1.5, (s * .95, .2, .72), fr, rad(s * -24), 35) for s in (-1, 1)]
def caja():
    g = vidrio('#ffffff'); gl = NT('acril'); gl.set(Transmission_Weight=1, Roughness=0, IOR=1.12, Base_Color=srgb('#f3fbfb'), Alpha=.35); W, H = .3, .24; m = wood('cajm', '#4a2410', '#7a4220', '#a86a3a')
    for s in (-1, 1): box((W, .005, H), (0, s * .1, H / 2 + .02), gl.mat, bev=0); box((.005, .2, H), (s * W / 2, 0, H / 2 + .02), gl.mat, bev=0)
    box((W + .03, .235, .022), (0, 0, .011), m, bev=.004); box((W + .03, .235, .024), (0, 0, H + .032), m, bev=.005); box((.08, .005, .003), (0, 0, H + .0445), col('ran', '#120c08', .9), bev=0); [box((.012, .012, H), (a * W / 2, b * .1, H / 2 + .02), m, bev=.002) for a in (-1, 1) for b in (-1, 1)]
    monedas(520, 0, 0, .024, .092, .085, 3, True); [monedas(130, x, 0, .024, .085, .07, 5, True) for x in (-.055, .055)]
    sheet(words(1000, 260, [('FONDOS PÚBLICOS', .52, 'sans', .46, '#fff6e0')], '#8c1c1c'), .2, .052, (0, -.104, .185), (90, 0, 0), n=2, thick=.001)
    br = col('cand', '#c9a24a', .25, 1); box((.034, .014, .03), (0, -.128, H + .005), br, bev=.004); tubo([(-.011, -.128, H + .018), (-.011, -.128, H + .036), (0, -.128, H + .046), (.011, -.128, H + .036), (.011, -.128, H + .018)], .003, col('cromo', '#d4d7d9', .16, 1))
grp(caja, (-.08, -.02, 0), 10)
def lupa(): pon('magnifying_glass_01', (0, 0, 0), 0, 1.15, tilt=(0, 0))
grp(lupa, (.235, -.12, .002), -24, 1, (-64, 0)); 
[moneda((x, y, 0), c=c) for x, y, c in ((.12, -.17, '#c9a24a'), (.16, -.2, '#c8c8c6'), (-.3, -.16, '#c9a24a'))]; [moneda((.36 + random.uniform(-.001, .001), -.02, .002 * i), c='#c9a24a') for i in range(9)]; [moneda((.395, -.05, .002 * i), c='#c8c8c6') for i in range(6)]
leo((-.13, .0, .277), .062, 26, (.35, -.5))
patio(-1.2, 3, 4); fondo('kloofendal_48d_partly_cloudy_puresky', .4, .75); sun(30, -46, 4.4, .6, (1, .87, .66))
debajo(1.2, casita, (3.6, 11, 0), -16, 6, 4.5, 2.7, '#e7a08a', gallery=1.6)
camera((.1, -1.4, .36), (.03, .0, .285), 38, 3.2, (-.02, -.1, .16)); EXP = .1
