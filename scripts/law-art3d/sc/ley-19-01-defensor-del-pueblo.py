from x_e import *
# a public corridor: an open door full of light, a bench to wait on, the box for complaints on the wall
FL = tex('patterned_terracotta_tiling' if False else 'old_mosaic_floor', 1.5, '2k'); box((9, 9, .1), (0, 2, -.05), FL, bev=0)
w = paint('mdef', '#f3d38e', .7, .3, .8, .2, '#d9c08a'); z = paint('zdef', '#3a7f86', .6, .4, 1, .15, '#c9bf9f'); muro(w, 9, 3.4, 2.4, th=.22, holes=((1.12, 1.12, 1.0, 2.24),))
for a, b in ((-4.5, .62), (1.62, 4.5)): box((b - a, .02, 1.0), ((a + b) / 2, 2.385, .5), z, bev=0); box((b - a, .035, .04), ((a + b) / 2, 2.38, 1.01), paint('zdef2', '#24565c', .5), bev=.005)
wd = tex('natural_walnut_veneer', 1.0, '2k', tint='#e0b890')
for s in (-1, 1): box((.1, .3, 2.3), (1.12 + s * .54, 2.44, 1.15), wd)
box((1.2, .3, .1), (1.12, 2.44, 2.3), wd)
def pt(): box((.94, .045, 2.18), (.47, 0, 1.1), wd); [box((.7, .06, .8), (.47, 0, zc), wd, bev=.012) for zc in (.62, 1.6)]; cyl(.026, .05, (.86, -.05, 1.05), plain('bronce', '#b8893a', .22, 1), (90, 0, 0)); ball(.03, (.86, -.075, 1.05), plain('bronce', '#b8893a', .22, 1))
grupo(pt, (.65, 2.6, 0), 74)
letrero([('DEFENSOR', .27, .3, '#f3ecd8'), ('DEL PUEBLO', .58, .3, '#f3ecd8'), ('Atención gratuita', .85, .15, '#e2c67c', 'serifi')], 1.25, .6, (-.55, 2.37, 1.93), 0, '#1f4a5c', frame='#e2c67c')
b = model('painted_wooden_bench', (-.62, 1.95, 0), 0, 1.25); s = size(b); print('BENCH', s)
def bz():
    m = tex('oak_veneer_05', .8, '2k', tint='#d9a868'); box((.32, .2, .36), (0, 0, .18), m, bev=.006); box((.34, .22, .03), (0, 0, .375), m, bev=.006); box((.17, .03, .012), (0, -.02, .392), plain('ranura', '#0c0806', .9), bev=0); sheet(words(800, 500, [('QUEJAS', .36, 'sans', .3), ('y sugerencias', .72, 'serifi', .17)], '#f3ecd8', '#1f4a5c', '#1f4a5c'), .25, .156, (0, -.1012, .19), (90, 0, 0), n=2)
model('painted_wooden_stool', (.24, 1.2, 0), 14, 1.0); st = .56
grupo(bz, (.24, 1.2, .565), -8)
e = hoja([('t', 'QUEJA', .1), ('p', 6, .03), ('p', 6, .03)], (.24, 1.16, .985), 6, w=.12, h=.16); e.rotation_euler = (R_(62), 0, R_(6)); e.location = (.235, 1.19, 1.0)
sz = alt(-.42, 1.86, 1.05); leo((-.42, 1.86, sz), .15, 14, (.3, .05)); model('potted_plant_02', (-1.62, 1.95, 0), 0, 1.0); model('fishermans_hat', (-.9, 1.86, sz), 20, .8)
box((3, 3, .05), (1.2, 4.2, 0), FL, bev=0); muro(paint('ofi', '#f3e6c8', .8, .3), 5, 3.4, 5.4); model('metal_office_desk', (1.3, 4.6, 0), 180, .8); area((2.4, 3.6, 2.3), (1.0, 3.6, .2), .8, 120, (1, .86, .62)); area((1.2, 3.1, 2.1), (.6, .8, 0), .5, 46, (1, .85, .6))
fondo2('small_empty_house', .3, .4, .4); area((-2.4, -1.4, 2.6), (-.3, 2, .8), 1.0, 130, (1, .93, .82)); celosia_sombra((-1.55, .0, 1.95), (-.3, 2, .8), 1.8, 1.7, 9, .62); area((1.8, -1.2, 2.2), (0, 1.6, .7), 1.4, 36, (.9, .95, 1))
camera((-.2, -1.75, 1.22), (.0, 1.9, 1.08), 34, 3.5, (-.25, 1.55, .85)); EXP = .3
