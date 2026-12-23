from x_a import *
ground(arena(), (60, 16), 1, .12)
mar(8, 900, -.03); espuma(8.1); espuma(9.6, 40, .0, .25, 5)
yola((-.75, 3.3, .02), 24, 4.6, 1.5, .66, tilt=(-3, 5)); 
nasa((1.05, 1.55, .02), -18); nasa((1.12, 1.6, .41), 8, .7, .5, .34); red((.45, 2.05, .02), .5, .24, 70)
def poste(): 
    box((.07, .07, 1.0), (0, 0, .4), tex('weathered_planks', .8, '1k'))
sign(['VEDA', 'de la', 'LANGOSTA'], .56, .42, (.02, .72, .33), 10, '#f3ead2', '#b3261e', 'sans', '#1f5f7a', .8)
box((.05, .05, .5), (-.22, .78, .1), tex('weathered_planks', .8, '1k')); box((.05, .05, .5), (.26, .86, .1), tex('weathered_planks', .8, '1k'))
model('lambis_shell', (-.22, .3, .0), 30, 1.7, tilt=(4, 0)); model('lambis_shell', (.42, .1, .0), 160, 1.4)
model('sand_rocks_small_01', (-.9, .6, -.01), 0, .5) if False else None
palma((-6, 11, -.3), 6.5, 1, 4, -14); palma((5.5, 14, -.3), 8, 1, 8, 12)
leo((1.0, 1.52, .76), .1, -38, (-.4, -.4))
fondo('kloofendal_48d_partly_cloudy_puresky', .52, .85); sun(36, -48, 4.4, .6, (1, .88, .7))
camera((.2, -1.5, .74), (.16, 1.1, .46), 35, 4, (.2, .6, .2)); EXP = -.1
