from x_b import *
# dawn: the bedroom door stands open to the yard; on the night table a phone, a lamp, the keys, a small bag
n = pick('painted_wooden_nightstand', 'painted', (0, 0, 0), 0, 1.0); s = size(n); H = s[2][1]
sc = words(600, 1260, [('Línea de ayuda', .3, 'serifb', .05, '#ffffff'), ('Estamos con usted', .38, 'serifi', .036, '#dcecf0')], '#1f5c66'); from PIL import Image, ImageDraw
im = Image.open(sc); d = ImageDraw.Draw(im); d.ellipse((205, 760, 395, 950), fill='#2fa866'); d.arc((250, 815, 350, 915), 40, 230, fill='white', width=26); im.save(sc)
with grp((0, 0, H)):
    phone(sc, (-.1, -.12, .001), 14, glow=.9); llavero((.07, -.16, .0), 30, ['CASA'], '#2f7f78'); 
    leo((.13, .03, 0), .07, -34, (-.4, -.45))
    lathe([(0, 0), (.055, 0), (.058, .008), (.05, .02), (.03, .04), (.045, .09), (.05, .12), (.03, .17), (.012, .185), (.012, .22)], (-.13, .1, 0), tex('blue_plaster_weathered', .3, '1k', tint='#d8f0ee', rough=.3), 48)
    sh = NT('pantalla'); sh.set(Base_Color=srgb('#f7e3bd'), Roughness=.9, Emission_Color=srgb('#ffc277'), Emission_Strength=.9); o = lathe([(.115, .19), (.072, .36)], (-.13, .1, 0), sh.mat, 64); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .0015; punto((-.13, .1, .27), 1.6, (1, .7, .4), .03)
# bed corner
be = tex('cotton_jersey', .5, '1k', tint='#fff4ea'); ropa(2.0, 1.7, .22, (-1.5, .5, .32), be, 0, 3, 1); ropa(.62, .42, .14, (-.85, .78, .52), tex('gingham_check', .3, '1k', tint='#ffffff'), 8, 5, 1); box((2.0, 1.7, .3), (-1.5, .5, .15), tex('wood_planks', 1, '2k', tint='#d0a070'))
# wall with an open door to a sunlit yard
wl = 'plastered_wall_02'; Y = 2.1
m = tex(wl, 2, '2k', tint='#ffe9cf')
for a, b, z0, z1 in ((-4, .42, 0, 3), (1.42, 4, 0, 3), (.42, 1.42, 2.15, 3)): box((b - a, .16, z1 - z0), ((a + b) / 2, Y + .08, (z0 + z1) / 2), m, bev=0)
tr = paint('trr', '#f3ecd9', .5, .4, 1.2, .12, '#a08a62'); [box((.09, .22, 2.2), (.92 + q * .52, Y + .06, 1.1), tr) for q in (-1, 1)]; box((1.13, .22, .09), (.92, Y + .06, 2.2), tr)
dr = paint('pta', '#2b7f86', .42, .45, 1.3, .14, '#9fb6a0')
with grp((1.42, Y - .02, 0), 68):
    box((.96, .045, 2.1), (-.48, 0, 1.06), dr); [box((.34, .02, h), (-.48 + x, -.025, z), dr, bev=.008) for z, h in ((.5, .6), (1.45, .95)) for x in (-.21, .21)]; ball(.028, (-.88, -.06, 1.02), laton())
box((8, 5, .05), (0, .5, -.025), tex('old_wooden_floor_01', 1.6, '2k', tint='#ffe6c8'), bev=0)
debajo(.12, ground, tex('leafy_grass', 1.6, '2k', tint='#b9d06c'), (80, 60), 33); cesped((.0, 3, 3.2, 8), [(.55, 1.45, 3, 20)], 90, .1); box((.8, 9, .06), (1.05, 7.2, -.1), tex('concrete_pavement', 1.4, '2k', tint='#ffeccc'), bev=.01)
palma((3.4, 19, 0), 8.5, 1, 3, 4); platano((-.3, 6.2, 0), .95, 4); platano((2.6, 7.6, 0), 1.0, 7); platano((.2, 10, 0), 1.1, 2); model('potted_plant_02', (1.85, 2.7, -.05), 0, .8)
hd('qwantani_sunrise_puresky', .5, .75); sun(16, 192, 7, 1, (1, .76, .46)); area((-1.4, -1.6, 2.0), (0, 0, .7), 1.4, 13, (1, .84, .66))
camera((-.42, -1.32, H + .42), (.12, .25, H + .17), 38, 3, (.0, -.05, H + .1)); EXP = .5
