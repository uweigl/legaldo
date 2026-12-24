from x_a import *
from x_c import pon, _sz
import x_b as B
# nine at night in the quarter: the door is shut, the chair is empty, and the notice is on the wall
fondo_noche(.09); ground(tex('concrete_floor_worn_02', 2.4, '2k', tint='#cfc6b4'), (30, 12), 0, .0)
pared_tablas('#5fa8a4', 9, 3.6, 1.6, 0, [(-1.55, 1.05, 1.0, 2.1), (1.62, 1.5, .95, 1.15)]); puerta(-1.55, 1.6, 1.0, 2.1, '#8a3a2a', 0, 0, '#f3ecdc', True)
ventana(1.62, 1.5, .95, 1.15, 1.6, 0, '#f3ecdc', (1, 2), 0); box((3, .05, 2.4), (1.6, 2.6, 1.4), B.luzmat('dentro21', '#ffa040', .7), bev=0)
p = words(1100, 1200, [('ESTADO DE', .16, 'sans', .1, '#b3151d'), ('EMERGENCIA', .31, 'sans', .1, '#b3151d'), ('Toque de queda', .54, 'serifb', .082, '#1d3557'), ('9 p. m. a 5 a. m.', .69, 'sans', .085, '#1d3557'), ('Farmacias abiertas', .87, 'serifi', .075)], '#fbf5e4', '#23201c', '#b3151d')
box((.78, .02, .85), (.02, 1.585, 1.22), wood('tabl21', '#4a2a12', '#7a4a24', '#a06c3c'), bev=.004); sheet(p, .7, .764, (.02, 1.572, 1.22), (90, 0, 0), .003)
# lantern on the wall over the notice
cyl(.012, .26, (.02, 1.6, 1.86), plain('hie21', '#2b2d2c', .5, .7), (90, 0, 0)); lathe([(.15, 0), (.14, .012), (.05, .07), (.03, .1), (0, .1)], (.02, 1.34, 1.78), plain('pant21', '#2f6f5f', .4, .3), 48); ball(.04, (.02, 1.34, 1.775), B.luzmat('bomb21', '#ffd08a', 9)); area((.02, 1.33, 1.74), (.02, 1.3, 0), .16, 9, (1, .8, .5))
s = model('painted_wooden_stool', (.62, .95, 0), 12, 1); leo((.62, .945, _sz(s)[2][1] - .004), .125, -18, (-.35, .25))
model('Rockingchair_01', (-.62, 1.0, 0), 24, .92)
model('potted_plant_02', (1.35, 1.2, 0), 10, .9)
area((-1.6, -1.6, 2.6), (.1, 1, .7), 1.6, 26, (.62, .78, 1)); area((1.7, -.9, 1.5), (.55, 1, .8), .8, 12, (1, .86, .68))
camera((.12, -1.95, 1.12), (.08, 1.3, 1.0), 34, 4.5, (.4, .95, .8)); EXP = .35
