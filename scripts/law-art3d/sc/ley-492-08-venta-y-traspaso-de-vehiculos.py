from x_e import *
# the bonnet of a used red car: SE VENDE behind the glass, the signed contract and the keys, a flamboyan down the street
red = pintura_carro('rojo', '#8f0f12'); blk = plain('goma3', '#101113', .55)
def cz(x, y): u = (y + .35) / 1.5; return .955 - .13 * max(0, 1 - u) ** 2.2 - .055 * (x / .8) ** 2 + .011 / (1 + math.exp(-(abs(x) - .4) * 60)) - (.3 * max(0, abs(x) - .78) ** 1.3)
malla(lambda a, b: ((a - .5) * 1.24, -.4 + b * 1.5, cz((a - .5) * 1.24, -.4 + b * 1.5)), 60, 50, red, .004)
for s in (-1, 1): malla(lambda a, b: (s * (.627 + a * .32), -.4 + b * 1.9, cz(s * (.627 + a * .32), min(1.1, -.4 + b * 1.9)) - (.9 * max(0, a - .6) ** 2)), 24, 40, red, -.004 * s)
box((1.24, 1.55, .02), (0, .36, .80), blk, bev=0); malla(lambda a, b: ((a - .5) * 1.5, 1.09 + b * .14, .925 - .03 * ((a - .5) * 2) ** 2 + .01 * math.sin(b * 3)), 20, 6, blk)
B_, T_ = (1.2, .945), (1.86, 1.42)
def ws(a, b, k=0): x = (a - .5) * (1.42 - .2 * b); return (x, B_[0] + (T_[0] - B_[0]) * b + .1 * (x / .7) ** 2 + k, B_[1] + (T_[1] - B_[1]) * b)
gl = cristal()
malla(lambda a, b: ws(a, b), 30, 20, gl)
for s in (0, 1): malla(lambda a, b: tuple(Vector(ws(s, b)) + Vector(((1 if s else -1) * (.09 * a - .01), .04 * a, .006))), 4, 16, red); malla(lambda a, b: tuple(Vector(ws(s, b)) + Vector(((-1 if s else 1) * (.022 * a), 0, .002))), 2, 16, blk)
malla(lambda a, b: ((a - .5) * 1.24, 1.84 + b * 1.1 + .1 * ((a - .5) * 1.76) ** 2, 1.42 + .035 * math.sin(b * 2)), 20, 12, red, .01)
for x, L, an in ((-.5, .62, 6), (.1, .56, 7)): p = [ws((x + t * L * 1.0) / 1.42 + .5, .035 + t * .07, -.012) for t in (0, .35, .7, 1)]; tubo(p, .0065, blk)
malla(lambda a, b: ((a - .5) * 1.34, 1.26 + b * .5, .935 + .06 * math.sin(b * 3)), 14, 10, plain('tablero', '#26282b', .75)); st = tex('fabric_leather_01', .6, '1k', tint='#8a8178')
for x in (-.36, .36): box((.5, .16, .72), (x, 2.45, .95), st, (R_(-14), 0, 0), .07); box((.27, .12, .18), (x, 2.55, 1.37), st, (R_(-14), 0, 0), .05)
torus(.17, .014, (.36, 1.75, .98), blk, (62, 0, 0)); box((1.4, .02, .5), (0, 3.2, 1.2), brillo('lun', '#9aa89a', .35), bev=0)
sv = Image.open(words(1000, 560, [], '#efe8d6', stain=4)); d = ImageDraw.Draw(sv); d.text((500, 285), 'SE VENDE', font=tipo('sansb', 188), fill='#b3141a', anchor='mm'); q = Vector(ws(.27, .33, .03)); s = sheet(guarda(sv), .4, .224, q, (90 - 36 - 18, 0, 2), .004, glow=.12); s.rotation_euler = (math.atan2(T_[1] - B_[1], T_[0] - B_[0]), 0, 0)
def on(x, y): return cz(x, y) + .005
def sl(x, y): e = .01; return (math.atan2(cz(x, y + e) - cz(x, y - e), 2 * e), -math.atan2(cz(x + e, y) - cz(x - e, y), 2 * e))
s = hoja([('t', 'CONTRATO', .075, 'sansb'), ('t', 'DE COMPRAVENTA', .06, 'sansb'), ('g', .01), ('f', 'Vendedor:', 'Chago', .028), ('f', 'Comprador:', 'Félix', .028), ('p', 7, .018), ('p', 6, .018), ('g', .02), ('s', ['Vendedor', 'Comprador'])], (-.04, .43, on(-.04, .43) + .003), 14, curl=.012); a, b = sl(-.04, .43); s.rotation_euler = (a, b, R_(14))
k = llavero((.14, .4, on(.14, .4) + .006), 30, 2, None, s=1.5); a, b = sl(.12, .4); k.rotation_euler = (a, b, R_(30)); b_ = boli((-.19, .33, on(-.19, .33)), 62, '#16181c'); 
leo((.27, .64, on(.27, .64) - .004), .1, -36, (-.5, .1))
ground(tex('asphalt_02', 2.4, '2k'), (60, 60), 20, .02); casita((-3.2, 12.5, 0), 4, wall='#e8b84a', shut='#3a7f78', door='#2f6f8f', w=6.4); casita((5.3, 14.5, 0), -8, wall='#7cc3bd'); arbol((.9, 11, 0), 4.6, 3.0, 4, FLAMBOYAN, 1.2); palma((-8.6, 17, 0), 9, 1, 5); palma((9.5, 22, 0), 10, 1, 6)
box((30, 1.6, .15), (0, 8.4, .05), tex('concrete_floor_worn_001', 2, '1k'), bev=.02)
sky('kloofendal_48d_partly_cloudy_puresky', .42, 20); sun(21, 62, 6, .6, (1, .8, .55)); area((-1.4, -1.6, 2.2), (.1, .6, 1.0), 1.2, 30, (1, .95, .88))
camera((-.14, -.62, 1.4), (.03, .85, 1.12), 34, 4, (.1, .62, 1.05)); EXP = .25
