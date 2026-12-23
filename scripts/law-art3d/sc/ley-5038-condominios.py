from x_e import *
# the lobby of a condominium: brass-numbered letter boxes, keys in one of them, the notice of the owners' meeting
w = tex('painted_plaster_wall', 2.6, '2k', tint='#dfe6d4'); box((6, .15, 3.4), (0, .62, 1.0), w, bev=0); wd = tex('teak_veneer', .9, '2k', tint='#e2b88c')
cu = lambda k: plain('num', '#1b1a18', .5)
al = plain('buz', '#8f8a80', .34, .85); br = plain('bronce', '#b8893a', .22, 1); dk = plain('neg2', '#0c0b0a', .9); L = ['3-A', '3-B', '3-C', '3-D', '2-A', '2-B', '2-C', '2-D', '1-A', '1-B', '1-C', '1-D']; W, H = .235, .16
box((4 * W + .08, .26, 3 * H + .08), (.18, .47, 1.12), wd, bev=.006)
for i, t in enumerate(L):
    x = .18 + (i % 4 - 1.5) * W; z = 1.12 + (1 - i // 4) * H; box((W - .012, .012, H - .012), (x, .338, z), al, bev=.003)
    if t != '2-B': box((W * .56, .004, .012), (x, .3315, z + .045), dk, bev=0); box((W * .6, .006, .004), (x, .33, z + .054), al, bev=.001)
    else: box((W * .56, .004, .012), (x, .3315, z + .045), dk, bev=0); s = sheet(doc([('p', 5, .06), ('p', 5, .06)], 900, 640, '#f2ecdc'), .12, .085, (x + .004, .305, z + .062), (68, 4, 0), .01)
    sheet(words(300, 160, [(t, .5, 'sansb' if False else 'sans', .66)], '#c9a24a', '#1d1408'), .05, .0265, (x - .04, .3312, z - .035), (90, 0, 0), rough=.3, n=2, thick=.0004); cyl(.0095, .006, (x + .06, .3325, z - .03), br, (90, 0, 0)); box((.002, .001, .009), (x + .06, .3262, z - .03), dk, bev=0)
x, z = .18 - .5 * W + .06, 1.12 - .03; k = llavero((0, 0, 0), 0, 3, None, s=1.15); k.rotation_euler = (R_(90), R_(90), 0); k.location = (x, .318, z - .033); print('K', size(k))
cork = tex('cork' if False else 'wood_chips' if False else 'fine_grained_wood', .5, '1k', tint='#c99a62'); box((.62, .02, .74), (-.72, .53, 1.16), cork, bev=0)
for a in (-1, 1): box((.03, .035, .8), (-.72 + a * .32, .525, 1.16), wd); box((.67, .035, .03), (-.72, .525, 1.16 + a * .385), wd)
hh = sheet(doc([('g', .04), ('t', 'ASAMBLEA', .11, 'sansb', '#8f2f22'), ('t', 'DE CONDÓMINOS', .078, 'sansb', '#8f2f22'), ('g', .02), ('p', '1. Cuota de mantenimiento', .04, 'sansb'), ('p', '2. Pintura de la fachada', .04, 'sansb'), ('p', '3. Reglamento', .04, 'sansb'), ('g', .02), ('t', 'Salón comunal', .055, 'serifi'), ('s', ['La administración'])], 1100, 1400, '#f4eedd'), .33, .42, (-.76, .516, 1.2), (90, 2, 0), .006)

for a, b, c in ((-.76, 1.395, '#c8402e'),): ball(.008, (a, .508, b), plain('ch' + c, c, .3), sub=3)
box((2.6, .36, .05), (.1, .36, .775), tex('marble_01', 3, '2k', tint='#efe6d6', rough=.2), bev=.008); box((2.5, .3, .8), (.1, .42, .35), wd, bev=.004)
leo((-.37, .24, .8), .098, 24, (.5, .25))
model('potted_plant_02', (-.93, .3, .8), 30, .36) 
area((-1.7, -1.0, 2.1), (0, .5, 1.1), .5, 60, (1, .88, .68)); sombra_palma((-1.4, -.6, 2.0), (0, 30, -10), .55); area((1.6, -1.3, 1.7), (0, .5, 1.1), 1.3, 26, (.9, .95, 1)); fondo2('small_empty_house', .3, .35, .35)
camera((.22, -1.4, 1.3), (-.14, .45, 1.14), 40, 3.5, (-.1, .32, 1.05)); EXP = .25
