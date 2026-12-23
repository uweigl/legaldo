from x_e import *
import x_b, x_c
# today: a balcony over the city at blue hour, the phone lit with one's own case, the coffee pot still warm
T = tex('blue_painted_planks', 1.1, '2k', tint='#e8e2da'); wd = tex('wood_planks', 1, '2k', tint='#ffd9ac')
box((3.2, .62, .05), (.2, .12, -.025), wd, bev=.01)
for x in range(-14, 16): lathe([(0, -.9), (.045, -.9), (.03, -.82), (.05, -.66), (.055, -.5), (.028, -.3), (.026, -.2), (.045, -.12), (.045, -.05), (0, -.05)], (x * .17, .34, 0), paint('bal', '#f3ecdc', .5, .3), 24)
im = words(900, 1900, [('Juris', .09, 'serifb', .07, '#ffffff'), ('Mis derechos', .2, 'serifb', .055, '#ffffff'), ('Trabajo', .36, 'serif', .046, '#ffe9b0'), ('Familia', .47, 'serif', .046, '#ffe9b0'), ('Casa', .58, 'serif', .046, '#ffe9b0'), ('Salud', .69, 'serif', .046, '#ffe9b0'), ('~', .82, 'x', .008, '#8fb2de', .5, 4)], '#0b3a7a')
x_b.phone(im, (.36, .02, .1), 8, (64, 0), 1.7, .135, .275); box((.13, .05, .03), (.365, .06, .016), wd, (0, 0, .17), .004)
x_b.greca((-.12, .14, 0), 40, 1.15) ; x_b.taza((.06, .0, 0), 20, 1.1)
book('LEYES', (.86, .15, 0), -16, .2, .28, .05, '#6a1f1a'); 
leo((.68, .2, 0), .105, -18, (-.45, -.2))
R = random.Random(12); cols = ('#8f7f78', '#7c8590', '#9a8a70', '#6f7c84', '#a08474')
for i in range(80):
    y = R.uniform(45, 230); x = R.uniform(-.8, .85) * y; h = R.uniform(5, 11) + (y > 80) * R.uniform(0, 9) + (R.random() < .12) * R.uniform(6, 16); edificio(R.uniform(9, 16), h, 9, (x, y, -20), R.choice(cols), max(3, int(h / 3.2)), 6, i, True)
for i in range(18): y = R.uniform(18, 60); palma((R.uniform(-.7, .75) * y, y, -20), R.uniform(11, 15), 1, i)
box((1600, 1200, .1), (0, 600, -20), plain('noche', '#14202c', .5), bev=0)
bk = [brillo('b%d' % k, c, 26) for k, c in enumerate(('#ffb45a', '#ffd9a0', '#ff8a4a', '#d8ecff'))]
for i in range(150): y = R.uniform(35, 260); ball(R.uniform(.12, .28), (R.uniform(-.8, .85) * y, y, -20 + R.uniform(3, 7)), bk[i % 4], sub=1)
fondo2('qwantani_dusk_2_puresky', .5, .5, 1.0); area((-1.1, -1.1, 1.1), (.3, .1, .1), .5, 20, (1, .74, .46)); area((1.5, -.7, 1.5), (.4, .1, .1), 1.2, 9, (.55, .7, 1))
camera((-.12, -1.2, .46), (.18, .4, .27), 36, 2.8, (.45, .08, .15)); EXP = .4
