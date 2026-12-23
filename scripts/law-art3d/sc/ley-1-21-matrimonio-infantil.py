from x_a import *
tabla(tex('wood_table_001', 1.1, '2k'), 1.7, .74, y=.04, bev=.01)
pared_tablas('#e8a598', 5, 3, 1.05, -.76, [(-.3, 1.4, 1.0, 1.15)]); ventana(-.3, 1.4, 1.0, 1.15, 1.05, -.76, '#f6efe0', (1, 2), 62, shut='#3f9aa0')
A = mano(1000, 1360, [('Mi plan', .3, '#a01525', 2.5), ('1. Terminar', 3, '#122a63', 1.75), ('    la escuela', 4.6, '#122a63', 1.75), ('2. Ser doctora', 7, '#122a63', 1.75), ('3. Ver el mar', 9.4, '#122a63', 1.75), ('¡Todo a su tiempo!', 13, '#b32c3a', 1.4)])
B = mano(1000, 1360, [('Ciencias', .3, '#122a63', 1.6), ('El corazón late unas', 2.4, '#444444', 1.1), ('cien mil veces al día.', 3.8, '#444444', 1.1)], seed=4)
abierto((-.08, -.13, 0), 8, B, A, .165, .23, .009, '#2f6fae')
lapiz((.14, -.2, .001), 72); lapiz((.27, -.09, .001), 128, '#2f7f4f')
lathe([(0, .002), (.036, .002), (.038, 0), (.041, .1), (.0385, .1), (.035, .006), (0, .006)], (-.33, .12, 0), plain('potecol', '#e7dcc4', .25, Coat_Weight=.5), 48)
for k, c in enumerate(('#c9302c', '#e8b21a', '#2f6fae', '#2f7f4f', '#d9669a', '#7a4fa0', '#e67c22')):
    a = k * .9; e = lapiz((0, 0, 0), 0, c); e.rotation_euler = (.16 * math.sin(a) + math.pi, .16 * math.cos(a), a); e.location = (-.33 + .012 * math.cos(a), .12 + .012 * math.sin(a), .165)
for k, (c, t) in enumerate((('#2f7f4f', 'Matemáticas'), ('#c9302c', 'Lengua'), ('#e0a020', 'Historia'))): cuaderno((.34, .12, .0095 * k), -14 + k * 7, c, t)
model('food_apple_01', (.36, .15, .029), 30, .8); model('dirty_football', (-.1, .27, 0), 40, .8)
leo((.14, .13, 0), .062, -8, (-.4, -.5))
fondo('suburban_garden', .3, 1.1); sol_ventana(36, -58, 6.5, (.0, -.02, 0), .62, .62, (1, 1)); area((-.8, -1.6, 1.75), (0, .1, .1), 1.6, 9, (1, .94, .86))
camera((.06, -.88, .47), (-.0, .07, .075), 43, 3.4, (.04, -.06, .04)); EXP = .2
