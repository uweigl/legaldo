from x_a import *
import x_b as B
# nightfall on a gallery: a lantern left burning, a second cup of coffee waiting, the alert on the phone and on the wall
pared_tablas('#3f8f98', 5, 3, 1.0, -.45, ((.62, 1.0, .8, .95),)); ventana(.62, 1.0, .8, .95, 1.0, -.45, '#f6efdf', (1, 1), 100)
box((1.4, .03, 1.3), (.62, 1.5, .55), brillo('luz-int', '#ff9a3c', 1.6), bev=0); area((.62, 1.35, .6), (.4, -.2, .1), .7, 16, (1, .7, .38))
tablones(tex('weathered_planks', 1.1, '2k', tint='#dcb489'), 2.6, .62, 4, 0, 0, .12)
p = nota(900, 1160, [('SE BUSCA', .11, 'sans', .1, '#ffffff'), ('ALERTA RD', .29, 'sans', .1, '#b3151d'), ('Si la ha visto, avise', .4, 'serifi', .05), ('~', .5, 'x', .013, '#8b8273', .5, 5), ('9-1-1', .77, 'sans', .15, '#1d3557'), ('Policía o fiscalía', .91, 'serifb', .05)], '#f8f2e3', '#2b2118', None, 3)
im = Image.open(p); d = ImageDraw.Draw(im); k = im.crop((0, 60, 900, 200)); bar = Image.new('RGB', (900, 210), '#b3151d'); from PIL import ImageFont; im.paste(bar, (0, 20)); D2 = ImageDraw.Draw(im); q = nota(900, 210, [('SE BUSCA', .5, 'sans', .62, '#ffffff')], '#b3151d', '#ffffff', None, 0); im.paste(Image.open(q), (0, 20)); im.save(p)
sheet(p, .34, .44, (-.33, .965, .5), (90, 0, 1.5), .012)
for x, z in ((-.485, .705), (-.175, .705), (-.485, .295), (-.175, .295)): ball(.008, (x, .955, z), plain('chinche', '#e8b21a', .3, .2))
t = words(600, 1260, [('ALERTA RD', .16, 'sans', .06, '#ffffff'), ('AMBER · SILVER', .27, 'sans', .035, '#ffd27a'), ('AZUL · ROSA', .32, 'sans', .035, '#ffd27a'), ('Active ahora', .5, 'sans', .042, '#ffffff'), ('sin esperar', .57, 'sans', .042, '#ffffff'), ('24 horas', .64, 'sans', .06, '#ffffff')], '#a5161c')
telefono((-.02, -.02, .122), 0, t, (66, 0), 1.5, 1.7); box((.13, .05, .03), (-.02, .06, .015), tex('rough_wood', .4), (0, 0, .05), .004)
B.lampara((-.3, .1, 0), 20, 1.0, 9)
taza((.2, -.02, 0), 30, '#f3efe6'); leo((.42, .12, 0), .108, -26, (-.45, .05))
hd = fondo('qwantani_dusk_2_puresky', .5, .16)
area((-1.2, -1.4, 1.5), (0, .1, .2), 1.3, 9, (.6, .72, 1)); area((.9, -1.3, .9), (.2, .1, .15), .7, 7, (1, .8, .58))
camera((.02, -1.3, .42), (.03, .2, .27), 38, 4, (.05, .05, .15)); EXP = .75
