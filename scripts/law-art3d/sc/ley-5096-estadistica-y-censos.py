from x_b import *
# census day on the gallery: the form on its clipboard, the coffee the house offers, and the row of painted houses still to count
mesa('wood_planks', 2.0, .8, .9, '#ffe6c4', y=.05)
papel([('CENSO', .24, 'sans', .17, '#14407a'), ('¿Cuántos', .43, 'serifb', .12), ('viven aquí?', .55, 'serifb', .12), ('7', .78, 'serifi', .3, '#22409a')], (-.24, -.1, .012), 9, curl=.004)
with grp((-.24, -.1, 0), 9): box((.24, .315, .008), (0, 0, .004), paint('tabla', '#7a4a24', .6), bev=.003); box((.09, .03, .016), (0, .142, .018), plain('clip', '#c9ced2', .2, 1), bev=.004)
pick('stationery_supplies', 'pen_blue', (-.05, -.16, .004), -50)
taza((.3, -.06, 0), 30); greca((.5, .12, 0), -20, 1)
leo((.08, .17, 0), .11, -6, (-.35, -.35))
def num(t, x, y, z): sheet(words(500, 320, [(t, .5, 'sans', .5, '#14407a')], '#f7f1dc', '#14407a', '#14407a'), .8, .5, (x, y, z), (90, 0, 0), n=2, thick=.02)
for x, c, rf, t in ((-7.6, '#e6b45a', '#cfd3d3', '11'), (.2, '#e98f7a', '#b5452f', '12'), (8.0, '#7cc3bd', '#cfd3d3', '13')): casita((x, 16, -.9), 0, wall=c, roof=rf); num(t, x + 1.9, 13.6, 1.0)
palma((-3.9, 19, -.9), 8, 1, 3, 4); palma((4.2, 20, -.9), 9, 1, 8, -4); platano((-3.6, 11, -.9), 1.3, 3); platano((4.4, 12, -.9), 1.2, 6)
tierra('leafy_grass', 1.6, '#a9c95c', (90, 60), 30, z=-.9); mountains(700, 260, 5, far=.5); hd('kloofendal_48d_partly_cloudy_puresky', .4, .75)
sun(34, -140, 4.4, .7, (1, .89, .7)); area((-.9, -1.6, 1.4), (0, .1, .1), 1.4, 20, (1, .94, .85))
camera((0, -1.25, .46), (.02, .12, .2), 38, 5, (.04, .0, .08)); EXP = .4
