from x_e import *
# a wooden jetty on the turquoise bay: the suitcase set down for good, hat on top, the letter against it
pt = tex('weathered_planks', 1.2, '2k', tint='#fff0dc')
r = random.Random(4)
for i in range(46): box((1.75 + r.uniform(-.03, .03), .142, .04), (r.uniform(-.01, .01), -2.6 + i * .15, -.02 - r.uniform(0, .004)), pt, (0, 0, r.uniform(-.006, .006)), .005)
for y in (-.4, 1.3, 3.0, 4.2):
    for x in (-.93, .93): lathe([(0, -2), (.075, -2), (.07, .42), (.06, .45), (0, .46)], (x, y, 0), pt, 24)
for x in (-.93, .93): tubo([(x, -.4, .36), (x, .45, .22), (x, 1.3, .36), (x, 2.15, .22), (x, 3.0, .36), (x, 3.6, .25), (x, 4.2, .36)], .016, plain('soga', '#c9b083', .95), 8)
c = model('vintage_suitcase', (0, 0, 0), 0, 1, only='case_02'); print('S', size(c)); s = size(c); k = .86; a = R_(-20); cx, cy = (s[0][0] + s[0][1]) / 2, (s[1][0] + s[1][1]) / 2; c.scale = [k] * 3; c.rotation_euler = (0, 0, a); c.location = (-.36 - k * (cx * math.cos(a) - cy * math.sin(a)), .7 - k * (cx * math.sin(a) + cy * math.cos(a)), 0); top = size(c)[2][1]
model('fishermans_hat', (-.42, .7, top + .005), 30, .95)
h_ = sheet(doc([('g', .03), ('t', 'CARTA DE', .085, 'serifb', '#174a5a'), ('t', 'NATURALIZACIÓN', .085, 'serifb', '#174a5a'), ('g', .03), ('p', 'Desde hoy es dominicana, con los derechos y deberes de la ley.', .042), ('g', .02), ('p', 4, .024), ('s', ['Firma', 'Testigo'])], 1100, 1400), .27, .345, (-.1, .43, .172), (76, 0, -18), .006, .0012)
def pas():
    im = Image.open(words(900, 1260, [('PASAPORTE', .2, 'serifb', .095)], '#6a1822', '#d9b25c', '#d9b25c')); d = ImageDraw.Draw(im); [d.ellipse((450 - q, 760 - q, 450 + q, 760 + q), outline='#d9b25c', width=9) for q in (200, 70)]; d.line((250, 760, 650, 760), fill='#d9b25c', width=8)
    box((.1, .14, .006), (0, 0, .003), leather('pasa', '#6a1822'), bev=.0012); sheet(guarda(im), .098, .138, (0, 0, .0064), rough=.5, thick=.0001, n=2)
grupo(pas, (.2, .2, 0), 24, 1.1)
leo((.38, .72, 0), .125, 26, (.5, -.05))
s_ = NT('mar'); fr = s_.n('ShaderNodeTexCoord'); n1 = s_.noise(s_.map((1, 2.2, 1)), .9, 9, .6); s_.l(s_.ramp(s_.noise(s_.map((.05, .12, 1)), 1, 4), [(.35, '#0f8f95'), (.65, '#23b3a8')]), s_.b.inputs['Base Color']); s_.set(Roughness=.06, Specular_IOR_Level=.5); s_.bump(n1, .5, .2); box((900, 500, .05), (0, 200, -.75), s_.mat, bev=0)
malla(lambda a, b: (-60 + a * 130, 26 + 6 * math.sin(a * 5) + b * 30, -1.05 + 1.6 * b ** .6), 60, 12, tex('coast_sand_01', 3, '1k')); R2 = random.Random(8)
for i in range(13): palma((-24 + i * 4.3 + R2.uniform(-1.2, 1.2), 33 + 4 * math.sin(i * 1.3) + R2.uniform(-1, 3), 0), R2.uniform(6.5, 10.5), 1, i, R2.uniform(-14, 14))
scatter('shrub_02', 30, (-26, 28, 37, 44), [], (1.6, 3)); mountains(500, 130, 4, far=.45); [casita((x, 41, .2), 0, wall=w) for x, w in ((-9, '#e8b84a'), (8, '#e98f7a'))]
sky('kloofendal_48d_partly_cloudy_puresky', .6, 200); sun(26, -42, 5.4, .6, (1, .87, .66)); area((-1.4, -1.8, 1.6), (0, .6, .3), 1, 26, (1, .95, .88))
camera((.28, -1.35, .78), (-.0, .75, .37), 35, 4.5, (0, .55, .25)); EXP = -.05
