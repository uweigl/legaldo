from x_a import *
debajo(0, ground, tex('red_laterite_soil_stones', 2.2, '2k'), (90, 70), 32, .08)
cesped((-6, 7, 2.6, 9), [(-3.0, 3.2, 5.6, 9)], 90, .13); scatter('grass_medium_01', 46, (-3, 3.4, .8, 3), [(-.9, 1.2, 0, 1.9)], (.5, .9))
casita((1.0, 8.4, 0), 14, wall='#e58f8a', shut='#f1ead8', door='#2f6f86', roof='#d9b79c'); platano((-2.7, 6.0, 0), 1.2, 3); platano((-3.8, 7.2, 0), 1.3, 6); platano((5.4, 6.6, 0), 1.2, 9); palma((-6.2, 14, 0), 8.5, 1, 3, 3); palma((7.6, 16, 0), 10, 1, 7, -3); mountains(600, 330, 4, far=.45)
# a surveyor's instrument on its tripod
yl = plain('teod', '#e8a81a', .35, Coat_Weight=.4); gr = plain('teod2', '#2a2d30', .4); wd = wood('trip', '#8a5a2a', '#b8803f', '#d9a865', .4, 2, 2); al = plain('acero', '#c9ccd0', .2, 1)
def teod():
    for k in range(3):
        a = R_(90 + 120 * k + 25); f_ = Vector((.42 * math.cos(a), .42 * math.sin(a), 0)); t = Vector((.06 * math.cos(a), .06 * math.sin(a), 1.02)); s_ = Vector((-math.sin(a), math.cos(a), 0)) * .028
        for q in (-1, 1): tubo([tuple(f_.lerp(t, .35) + s_ * q), tuple(t + s_ * q)], .011, wd)
        tubo([tuple(f_), tuple(f_.lerp(t, .55))], .012, wd); cyl(.016, .06, tuple(f_.lerp(t, .33)), al); cyl(.009, .07, tuple(f_ - Vector((0, 0, .03))), al)
    cyl(.085, .03, (0, 0, 1.02), al); cyl(.05, .03, (0, 0, 1.05), gr); lathe([(.07, 0), (.072, .03), (.05, .04)], (0, 0, 1.08), yl, 48)
    for x in (-1, 1): box((.028, .075, .15), (x * .062, 0, 1.19), yl, bev=.012)
    box((.1, .07, .025), (0, 0, 1.27), yl, bev=.01); tubo([(-.03, 0, 1.28), (-.03, 0, 1.33), (.03, 0, 1.33), (.03, 0, 1.28)], .006, gr)
    lathe([(0, -.1), (.019, -.1), (.021, -.06), (.03, -.05), (.031, .06), (.026, .065), (.026, .11), (.022, .112), (.02, .1), (0, .1)], (0, 0, 1.2), yl, 40, (R_(90), 0, 0)); lathe([(0, .103), (.021, .103)], (0, 0, 1.2), plain('lente', '#20304a', .03, Coat_Weight=1), 32, (R_(90), 0, 0)); cyl(.02, .02, (.075, 0, 1.2), gr, (0, 90, 0))
grupo(teod, (-.62, 1.75, .02), 14)
# numbered stakes with red tape, the plan on a crate
st = tex('raw_plank_wall', .7, '1k', tint='#f0d0a0'); tp = leafmat('cinta roja', '#d92a1c', '#ee4a34', .3)
for i, (x, y) in enumerate(((-1.75, 1.9), (.2, 2.6), (1.75, 1.7), (3.0, 2.9))): box((.045, .045, .62), (x, y, .27), st, (R_(2), R_(-3 + i * 2), .3 * i), .004); torus(.034, .006, (x, y, .5), tp)
Q = [(-1.75, 1.9, .5), (-.8, 2.3, .43), (.2, 2.6, .5), (1.0, 2.1, .42), (1.75, 1.7, .5), (2.4, 2.3, .43), (3.0, 2.9, .5)]
for a, b in zip(Q, Q[1:]):
    a, b = Vector(a), Vector(b); mesh('cinta', [a, b, b + Vector((0, 0, .05)), a + Vector((0, 0, .05))], [(0, 1, 2, 3)], tp)
cajamadera((.5, 1.0, 0), -8, .82, .55, .4, palet=False)
P = Image.new('RGB', (1400, 1000), '#e9eef0'); d = ImageDraw.Draw(P); 
for i in range(0, 1400, 50): d.line((i, 0, i, 1000), fill='#cfdbe2', width=1); d.line((0, i, 1400, i), fill='#cfdbe2', width=1)
d.polygon([(180, 300), (700, 230), (760, 800), (240, 860)], fill='#f3c9a8', outline='#b3261e', width=9); d.polygon([(700, 230), (1230, 270), (1200, 760), (760, 800)], outline='#1d3557', width=6); d.text((470, 520), 'SOLAR', font=font('sans', 120), fill='#b3261e', anchor='mm'); d.text((470, 620), 'justo valor', font=font('serifi', 100), fill='#1d3557', anchor='mm'); d.text((700, 120), 'PLANO DEL TERRENO', font=font('sans', 112), fill='#1d3557', anchor='mm'); pp = os.path.join(assets3d.PH, f'w{os.getpid()}-plano.png'); P.save(pp)
sheet(pp, .56, .4, (.42, .97, .4285), (0, 0, -3), .012); model('measuring_tape_01', (.62, .84, .43), 60, 1.1); 
leo((.8, 1.1, .424), .08, -36, (-.4, -.4))
fondo('kloofendal_48d_partly_cloudy_puresky', .5, .85); sun(30, -54, 4.8, .6, (1, .82, .6))
camera((.3, -1.0, 1.12), (.05, 1.6, .68), 34, 4.5, (.3, 1.05, .6)); EXP = .25
