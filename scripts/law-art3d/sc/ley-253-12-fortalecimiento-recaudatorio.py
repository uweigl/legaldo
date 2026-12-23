from x_a import *
tabla(tex('wood_table_worn', 1.3, '2k', tint='#ffe2c0'), 2.4, .8, y=.08, bev=.012)
wd = paint('tramo', '#3f8f86', .5, .5, 1, .15, '#c9b48c'); box((3.4, .03, 2.4), (0, 1.32, .3), wd)
for z in (-.1, .22, .54, .86): box((3.4, .26, .028), (0, 1.19, z), wd)
for x in (-1.3, -.02, 1.24): box((.035, .26, 1.5), (x, 1.19, .3), wd)
r = random.Random(3); T = [('ARROZ', '#e8dcc0', '#8a2a1c'), ('CAFÉ', '#4a2412', '#fff6dc'), ('SALSA', '#b8261c', '#fff6dc'), ('MAÍZ', '#e0a81e', '#7a2a12'), ('LECHE', '#2f6fae', '#fff6dc'), ('GANDULES', '#2f7f4f', '#fff6dc'), ('SAL', '#dfe6ea', '#1d3557')]
for k, z in enumerate((-.086, .234, .554)):
    x = -1.22
    while x < 1.2:
        j = r.randrange(7); n = r.randint(2, 4)
        for i in range(n):
            if x > 1.2 or abs(x + .02) < .05: x += .08; continue
            if k == 1 and j in (1, 2): botella((x, 1.16, z), ('#5a2a12', '#7a1f16')[j - 1], .24, .034, None, 'RON' if False else ('MIEL', 'VINAGRE')[j - 1], '#e0a81e')
            else:
                lata((x, 1.15, z), T[j][0], T[j][1], .038, .11, r.uniform(-14, 14), T[j][2]); r.random() < .6 and lata((x + r.uniform(-.004, .004), 1.15, z + .1105), T[j][0], T[j][1], .038, .11, r.uniform(-14, 14), T[j][2])
            x += .082
        x += .03
model('CashRegister_01', (-.3, .22, 0), 14, .62)
R_c = [('COLMADO', .06, 'sans', .06), ('RECIBO', .115, 'sans', .035), ('~', .16, 'x', .002, '#444444', .5, 1), ('Arroz        180.00', .2, 'sans', .032), ('Café          120.00', .26, 'sans', .032), ('Jabón        100.00', .32, 'sans', .032), ('~', .37, 'x', .002, '#444444', .5, 1), ('Subtotal    400.00', .42, 'sans', .032), ('ITBIS 18 %', .52, 'sans', .068, '#b3261e'), ('72.00', .595, 'sans', .055, '#b3261e'), ('~', .65, 'x', .002, '#444444', .5, 1), ('TOTAL  472.00', .71, 'sans', .052), ('¡Gracias!', .82, 'serifi', .045)]
sheet(words(700, 1700, R_c, '#fbfaf4', '#262626'), .125, .304, (.04, -.09, .005), (0, 0, -7), .02); monedas(.15, -.1, 0, 5, 1); monedas(.185, -.075, 0, 3, 2, '#c4c6c9', .0115); moneda((.16, -.16, 0), (0, 0, 20)); boli((-.09, -.13, .0), 74)
model('bananas', (.55, .28, 0), -30, .8, only='bunch') if False else None
def canasto():
    for k, (x, y) in enumerate(((0, 0), (.062, .01), (.03, .055), (-.03, .05), (.03, .022))): model('food_lime_01', (x, y, .0 if k < 4 else .055), k * 50)
grupo(canasto, (.4, .06, 0), 10)
leo((.25, .13, 0), .068, -36, (-.2, -.7))
sky('kloofendal_48d_partly_cloudy_puresky', .15); area((1.3, -1.3, 1.5), (0, .2, .1), 1.4, 17, (1, .92, .82)); area((0, .1, 1.7), (0, 1.3, .2), 1.2, 16, (1, .84, .62)); sol_ventana(33, -55, 5.5, (-.05, -.02, 0), .8, .55, (1, 1), 2, .5, (1, .84, .6))
camera((.05, -1.0, .47), (-.0, .1, .13), 40, 3.2, (.02, -.02, .04)); EXP = .35
L_ = words(900, 200, [('COLMADO', .5, 'serifb', .62)], '#1f1a18', '#f0e2b8', '#c9a24a'); pegar(L_, .222, .192, .15, .024, off=.004); pegar(L_, .26, .711, .115, .026, off=.004)
