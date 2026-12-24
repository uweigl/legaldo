from x_a import *
from x_c import pon, frasco, _sz
# the handwriting bench: two signatures side by side under the glass, and only one is real
tablones(tex('white_planks_clean', 1.1, '2k', tint='#e9e4d8'), 3, 1.3, 6, y=.22); pared_tablas('#a9cdd3', 6, 3.2, 1.05, -.8, [(-.72, 1.42, .9, .9)], wear=.2); ventana(-.72, 1.42, .9, .9, 1.05, -.8, '#ffffff', (1, 0), 0)
import x_c as C
def firma_(d, x, y, s, falsa):
    # the name written in the site's hand; the doubtful one trembles
    T = Image.new('L', (620, 330), 0); ImageDraw.Draw(T).text((300, 150), 'Ana Díaz', font=letra(122), fill=255, anchor='mm'); r = random.Random(4)
    if falsa:
        import numpy as np; A = np.asarray(T); B_ = np.zeros_like(A)
        for q in range(620): k = int(9 * math.sin(q / 17) + 6 * math.sin(q / 7.3)); B_[:, q] = np.roll(A[:, q], k)
        T = Image.fromarray(B_).rotate(-5)
    d.paste('#1c2f6e', (x, y), T); q = ImageDraw.Draw(d); q.line([(x + 60, y + 262), (x + 300, y + 240 + (18 if falsa else 0)), (x + 560, y + 215)], fill='#1c2f6e', width=8, joint='curve')
im = Image.open(words(1500, 960, [('¿CUÁL ES LA FIRMA REAL?', .12, 'sans', .082, '#1f4f66'), ('Dudosa', .87, 'serifb', .11, '#a3261e', .27), ('Auténtica', .87, 'serifb', .11, '#1f6a4a', .74)], '#fbf8ee', '#23201c')).convert('RGB'); d = ImageDraw.Draw(im); d.line((750, 210, 750, 900), fill='#b8c2c2', width=6); firma_(im, 90, 330, 1, True); firma_(im, 830, 330, 1, False)
fp = os.path.join(assets3d.PH, f'w{os.getpid()}-firm.png'); im.save(fp); sheet(fp, .5, .32, (-.1, -.02, .04), (13, 0, 4), .006, .001); box((.4, .05, .06), (-.105, .1, .028), wood('atril454', '#5a2c14', '#8a4e28', '#b0703c'), (0, 0, R_(4)), .004)
# magnifier on the doubtful one
g = plain('aro454', '#c9a24a', .25, 1); 
def lupa():
    torus(.046, .0042, (0, 0, .012), g); lathe([(0, .0105), (.044, .0125), (.044, .0135), (0, .0155)], (0, 0, 0), vidrio('lente454', '#ffffff', 0, 1.2), 64); cyl(.0075, .1, (.05, 0, .011), wood('mang454', '#24100a', '#4a2212', '#7a3e20', .25, 0, 4), (0, 90, 0), 24); cyl(.0085, .012, (.046, 0, .011), g, (0, 90, 0), 24)
grupo(lupa, (-.45, -.03, .003), 214, 1.15)
model('vintage_microscope', (-.56, .34, 0), 34, .9)
b = box((.26, .2, .05), (.33, .2, .025), paint('caja454', '#1f5f7a', .5, .15), (0, 0, R_(-9)), .006); sheet(words(900, 180, [('INACIF · EVIDENCIAS', .5, 'sans', .42, '#ffffff')], '#1f5f7a'), .22, .044, (.314, .0995, .025), (90, 0, -9), thick=.0003)
leo((.33, .21, .05), .105, -18, (-.5, -.35))
C.patio(-1.2, 7, 4); fondo('kloofendal_48d_partly_cloudy_puresky', .4, .7); sun(36, -38, 3.6, .6, (1, .9, .74)); area((1.2, -1.4, 1.6), (0, .1, .1), 1.4, 16, (1, .97, .92))
camera((.0, -1.28, .6), (-.03, .1, .13), 38, 5, (-.05, .0, .08)); EXP = .05
