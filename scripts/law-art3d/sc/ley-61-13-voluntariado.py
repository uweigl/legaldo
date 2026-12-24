from x_a import *
from x_c import pon, _sz
# Saturday on the beach: the bags are full, the gloves are off, the crate still has room
ground(arena(), (60, 16), 1, .12); mar(8, 900, -.03); espuma(8.1); espuma(9.6, 40, .0, .25, 5)
w = tex('weathered_planks', .8, '1k')
sign(['VOLUNTARIOS', 'Limpieza de playa', 'Sábado, 7:00 a. m.'], 1.0, .54, (-.42, 1.0, .5), 6, '#fbf4e2', '#1f5f7a', 'sans', '#2f8f7a', .5)
for x, y in ((-.78, 1.0), (-.06, 1.08)): box((.055, .055, .66), (x, y + .02, .16), w)
model('trashbag', (.62, 1.75, -.01), 20, 1.05); model('trashbag', (1.12, 1.55, -.01), 150, .95); model('trashbag', (-1.42, 1.7, -.01), 70, 1.05)
model('plastic_crate_02', (-.55, .42, -.005), 14, 1.1)
r = random.Random(4)
for i, (x, y, z, a, t) in enumerate(((-.66, .4, .1, 20, 24), (-.55, .47, .1, 80, -20), (-.44, .39, .1, 140, 18))): model('plastic_bottle_gallon', (x, y, z), a, .95, tilt=(t, 8))
model('can_rusted', (-.18, .2, .035), 40, .75, tilt=(88, 0)); model('garden_gloves_01', (.02, .34, .004), 24, 1.1)
caja = pon('wooden_crate_01', (.52, .78, 0), -10, .72); leo((.52, .76, _sz(caja)[2][1] - .004), .12, -20, (-.4, -.1))
palma((-5.2, 9.5, -.3), 6.5, 1, 4, -14); palma((5.8, 13, -.3), 8, 1, 8, 12)
fondo('kloofendal_48d_partly_cloudy_puresky', .52, .85); sun(36, -48, 4.4, .6, (1, .88, .7))
camera((.05, -1.75, .86), (.02, 1.1, .46), 35, 4.5, (.1, .8, .3)); EXP = -.1
