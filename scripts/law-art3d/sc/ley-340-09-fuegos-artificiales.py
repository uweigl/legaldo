from x_a import *
import x_b as B, x_d as X
# a licensed show far out over the sea, seen from the wall of the malecón; the seized rockets stay in the bucket
fondo_noche(.05); B.agua((900, 700), 360, -1.6, '#0a2c44', 1.2, .5, .2, None, .09)
def ramo(c, R, n, col, seed, pw=26):
    r = random.Random(seed); m = B.luzmat('ch' + col + str(seed), col, pw); v = []; f = []
    for i in range(n):
        z = r.uniform(-1, 1); a = r.uniform(0, 6.283); q = math.sqrt(1 - z * z); dx, dy, dz = q * math.cos(a), q * math.sin(a), z; L = R * r.uniform(.86, 1.05); P = []
        for k in range(9): t = .22 + .78 * k / 8; P.append(Vector((c[0] + dx * L * t, c[1] + dy * L * t, c[2] + dz * L * t - R * .3 * t * t)))
        for k in range(9):
            w = R * .006 * (.35 + .9 * k / 8) * (1.7 if k == 8 else 1); b = len(v); v += [P[k] + Vector((-w, 0, 0)), P[k] + Vector((w, 0, 0)), P[k] + Vector((0, 0, w)), P[k] + Vector((0, 0, -w))]
            if k: e = b - 4; f += [(e, e + 1, b + 1, b), (e + 2, e + 3, b + 3, b + 2)]
    mesh('ramo', v, f, m)
ramo((-15, 80, 25), 11, 120, '#ffa52e', 1, 9); ramo((9, 90, 33), 13, 130, '#2fd08a', 2, 7); ramo((25, 84, 20), 8, 90, '#ff3048', 3, 8)
B.punto((-15, 78, 25), 60000, (1, .75, .35), 5); B.punto((9, 88, 32), 50000, (.4, 1, .7), 5); B.punto((25, 82, 20), 30000, (1, .35, .4), 4)
box((8, .5, .5), (0, .2, -.25), tex('coral_stone_wall', 1.1, '2k', tint='#ffe3c4'), bev=.02)
def cubo():
    z = plain('cinc', '#aeb6b8', .35, .9); lathe([(0, 0), (.085, 0), (.115, .2), (.121, .204), (.121, .21), (.111, .206), (.082, .006), (0, .006)], (0, 0, 0), z, 72)
    for q in (.05, .15): torus(.0905 + q * .15, .0028, (0, 0, q), z)
    r = random.Random(5); st = wood('varilla', '#a9824e', '#c9a26a', '#e2c48f', .6, 2, 6)
    for i, (x, y, c) in enumerate(((-.05, .01, '#c8242b'), (.0, .045, '#1f6fb2'), (.05, .0, '#f2c230'), (.0, -.045, '#1f8a57'), (.045, .05, '#c8242b'))):
        a, b = R_(x * 260), R_(-y * 220)
        with B.grp((x, y, .02), 0, (-y * 220, x * 260)): cyl(.003, .3, (0, 0, 0), st); cyl(.015, .1, (0, 0, .19), paint('coh' + c, c, .5, .1, 10), seg=28); [cyl(.0154, .009, (0, 0, .19 + q), paint('franja', '#fbf3dc', .5, .1), seg=28) for q in (.02, .06)]; lathe([(0, 0), (.024, 0), (.024, .003), (0, .05)], (0, 0, .29), paint('punta', '#e9b21e', .45, .1), 28)
grupo(cubo, (-.3, .12, 0), 0, 1.0); X.etiqueta(['INCAUTADOS'], (-.29, -.022, .105), (80, 0, 0), .16, .06, '#f2c521', '#23180a', None, 'sans', .27)
s = sign(['PROHIBIDA', 'LA VENTA', 'AL PÚBLICO'], .3, .27, (.02, .22, .165), 4, '#fbf6e8', '#b3151d', 'sans', '#b3151d', .66)
leo((.33, .1, 0), .125, -22, (-.3, .5))
area((-.9, -1.2, .9), (0, .1, .15), .6, 11, (1, .78, .5)); area((1.0, -.9, .8), (.2, .1, .15), .6, 6, (1, .85, .65)); area((.1, 1.2, 1.1), (.1, .1, .2), .6, 7, (.6, .85, 1))
camera((.0, -1.15, .22), (.02, .4, .3), 32, 5.6, (.05, .1, .15)); EXP = .35
