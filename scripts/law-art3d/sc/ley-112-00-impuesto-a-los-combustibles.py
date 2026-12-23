from x_e import *
# the pump at the edge of town, low sun: an old red dispenser, the hose, a jerrycan, the road behind
red = paint('bomba', '#a81f1c', .38, .55, 2.6, .12, '#8d7a68'); wh = paint('bombab', '#ece5d3', .42, .5, 2.4, .12, '#9a7a5a'); blk = plain('goma4', '#141516', .5); mt = plain('acero3', '#b4b8bb', .25, 1)
box((5, 1.5, .18), (.2, .1, -.09), tex('concrete_floor_worn_001', 1.8, '2k'), bev=.03); box((5.02, .04, .1), (.2, -.655, -.055), paint('amar', '#d9a91e', .6, .7, 3, .2, '#8f8a80'), bev=.01)
ground(tex('asphalt_02', 2.4, '2k'), (60, 60), 20, .02).location.z = -.18
def b():
    box((.72, .46, .74), (0, 0, .43), red, bev=.03); box((.7, .44, .08), (0, 0, .04), blk, bev=.01); box((.72, .46, .52), (0, 0, 1.08), wh, bev=.03); box((.76, .5, .26), (0, 0, 1.49), red, bev=.035)
    im = Image.new('RGB', (1000, 640), '#17201c'); d = ImageDraw.Draw(im)
    for i, t in enumerate(('RD$', 'GALONES', 'PRECIO')): d.rounded_rectangle((380, 50 + i * 195, 950, 195 + i * 195), 16, fill='#a9b79a'); d.text((50, 122 + i * 195), t, font=tipo('sansb', 66), fill='#efe9d8', anchor='lm'); [d.rectangle((420 + k * 130, 116 + i * 195, 500 + k * 130, 130 + i * 195), fill='#2a3428') for k in range(4)]
    sheet(guarda(im), .56, .358, (0, -.2365, 1.09), (90, 0, 0), rough=.15, glow=.25, n=2); box((.6, .02, .4), (0, -.226, 1.09), plain('marcob', '#26292a', .3), bev=.006)
    sheet(guarda(Image.open(words(1400, 380, [('GASOLINA', .5, 'sans', .62)], '#a81f1c', '#f3ead2'))), .66, .179, (0, -.2512, 1.49), (90, 0, 0), rough=.35, n=2)
    for i, (t, c) in enumerate((('REGULAR', '#1f7a45'), ('PREMIUM', '#c99a1e'))): sheet(words(700, 260, [(t, .5, 'sans', .5)], c, '#f7f1e2'), .26, .0966, (-.17 + i * .34, -.2312, .69), (90, 0, 0), rough=.35, n=2)
grupo(b, (-.32, .12, 0), 8)
def pis(x, y, z, rot, c):
    def f():
        box((.05, .035, .13), (0, 0, 0), plain('pis' + c, c, .45), (R_(12), 0, 0), .012); tubo([(0, -.02, .05), (0, -.1, .075), (0, -.17, .03), (0, -.21, -.06)], .0095, mt); tubo([(0, .0, .04), (0, .09, .03), (0, .13, -.05), (0, .11, -.13)], .017, plain('pis' + c, c, .45)); tubo([(0, -.03, -.03), (0, .03, -.1), (0, .1, -.12)], .006, mt)
    return grupo(f, (x, y, z), rot)
box((.07, .2, .26), (.13, -.02, 1.0), blk, (0, 0, R_(8)), .02); pis(.2, -.03, 1.03, 14, '#1f7a45')
tubo([(.19, .09, .9), (.24, .13, .72), (.36, .06, .3), (.5, -.06, .12), (.6, .1, .3), (.46, .26, .9), (.28, .24, 1.45), (.05, .2, 1.6)], .0145, blk)
ba = model('Barrel_02', (.78, .2, 0), 40, .93); H = size(ba)[2][1]
leo((.78, .16, H - .004), .135, -30, (-.5, .1)); model('metal_jerrycan', (1.28, -.02, 0), 24, 1.0); model('old_tyre', (1.35, .45, .1), 0, 1, tilt=(90, 0)) if False else None
casita((2.7, 10.5, -.18), -4, wall='#e3a13a', shut='#2f7a78', door='#8a2f24'); letrero([('COLMADO', .5, .62, '#f7f1e2')], 2.1, .46, (2.6, 8.15, 2.02), -4, '#1f5f8a', frame='#f7f1e2'); palma((-3.4, 13, -.2), 8, 1, 2, 4); palma((.4, 20, -.2), 10, 1, 7, -4); palma((9, 17, -.2), 9, 1, 11); platano((-1.3, 7.5, -.2), 1.25, 4); platano((-2.5, 8.5, -.2), 1.4, 9); mountains(500, 260, 4, far=.4)
sky('kloofendal_48d_partly_cloudy_puresky', .45, 60); sun(19, -52, 6, .6, (1, .79, .54)); sombra_palma((-2.4, -1.4, 2.0), (0, 20, 30), .9)
camera((.5, -3.3, 1.3), (.3, .2, .94), 40, 4, (.4, .0, 1.1)); EXP = -.05
