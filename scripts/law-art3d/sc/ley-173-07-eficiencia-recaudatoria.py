from x_a import *
# the house has just been sold: the board on its post, the deed and the keys on the garden wall
fondo('kloofendal_48d_partly_cloudy_puresky', .4, .9); sun(34, -48, 4.6, .6, (1, .87, .7))
ground(tex('leafy_grass', 1.6, '2k', tint='#a9c95c'), (80, 60), 24, .04); cesped((-5, 6, 1.6, 9), [(.3, 1.2, 0, 12)], 160, .09)
box((1.1, 9, .05), (.75, 6.4, 0), tex('herringbone_pavement', 2, '2k'), bev=0)
casita((1.5, 11, 0), -10, wall='#f2b84b', trim='#fbf5e4', shut='#2f8f8a', door='#c2452f', roof='#d9dcdc')
mu = tex('coral_stone_wall', 1.2, '2k', tint='#f6ead2'); box((5, .42, .8), (0, .16, .38), mu, bev=.012); box((5.1, .52, .06), (0, .16, .8), tex('concrete_pavement', 1.4, '1k', tint='#fff3df'), bev=.012)
wd = tex('wood_planks', .8, '1k', tint='#c9925c'); box((.05, .05, 1.0), (-.52, .52, 1.12), wd, bev=.004); box((.05, .05, 1.0), (-.06, .52, 1.12), wd, bev=.004)
sheet(words(1200, 760, [('VENDIDA', .36, 'sans', .2, '#fff6dc'), ('ya tiene dueño', .7, 'serifi', .12, '#ffe39a')], '#b8322a', '#fff6dc', '#fff6dc'), .56, .355, (-.29, .485, 1.36), (90, 0, 0), thick=.012)
T = .83
sheet(words(1100, 1450, [('ACTO DE VENTA', .1, 'serifb', .074, '#17395c'), ('~', .2, 'x', .014, '#555', .5, 9), ('Valor  RD$3,000,000', .52, 'sans', .046), ('Impuesto  3 %', .62, 'sans', .07, '#b3261e'), ('~', .75, 'x', .012, '#555', .4, 3)], '#fbf7ea', '#2b2118'), .25, .33, (-.12, .1, T + .004), (0, 0, 10), .014)
boli((-.27, .07, T + .004), 66); llavero((.13, -.0, T + .008), -24, 3, 'CASA', '#2f8f8a', 1.7)
leo((.33, .16, T), .125, -30, (-.45, .0))
platano((-2.7, 5.2, 0), 1.1, 3); palma((-4.8, 15, 0), 9, 1, 4, 3); palma((7.6, 18, 0), 10, 1, 6)
flamboyan((-3.6, 12, 0), 4.6, 3, 1300, 4)
camera((-.05, -1.3, 1.46), (.0, .3, 1.04), 37, 4, (.05, .1, .95)); EXP = .2
