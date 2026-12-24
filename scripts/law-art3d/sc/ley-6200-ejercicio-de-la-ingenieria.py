from x_a import *
from x_c import pon
ground(tex('coast_sand_01', 2.2, '2k', tint='#e2c79c'), (40, 30), 8, .06)
m = tex('concrete_wall_004', 1.2, '1k') if False else paint('blk', '#b9b5ab', .9, .4, 2, .2, '#8f8b82')
for f in range(8):
    for k in range(9):
        if 3 <= k <= 4 and f < 7: continue
        if f > 5 and k > 6: continue
        box((.39, .19, .19), (-2.0 + k * .4 + (f % 2) * .2, 3.3, .1 + f * .2), m, bev=.006)
for x in (-1.95, -.75, .55, 1.6): box((.2, .2, 2.5), (x, 3.32, 1.25), plain('col', '#a9a59b', .9), bev=.004); [cyl(.008, .6, (x + a, 3.32 + b, 2.8), plain('var', '#7a3a1c', .7, .5)) for a in (-.06, .06) for b in (-.06, .06)]
sign(['OBRA: CASA DE FAMILIA', 'Ing. responsable: R. Peña', 'CODIA núm. 00000'], 1.05, .62, (1.0, 1.75, 1.12), -9, '#f6f1e2', '#1d3f6e', 'sans', '#c8902f', .34)
for s in (-1, 1): box((.06, .06, 1.2), (1.0 + s * .42, 1.8 - s * .06, .5), tex('weathered_planks', .8, '1k'))
pon('wooden_table_02', (-.12, .62, 0), 6, 1.0) if False else tabla(tex('raw_plank_wall', 1.2, '2k', tint='#e8cfa4'), 1.5, .74, .035, .62, -.15, .76)
for a in (-1, 1):
    for b in (-1, 1): box((.06, .06, .74), (-.15 + a * .66, .62 + b * .3, .36), tex('raw_plank_wall', 1, '1k', tint='#d8b888'))
W, H = 1500, 1000; im = Image.new('RGB', (W, H), '#f4f1e6'); d = ImageDraw.Draw(im); c = '#1f4f8a'
d.rectangle((30, 30, W - 30, H - 30), outline=c, width=5); d.rectangle((110, 130, 930, 800), outline=c, width=14)
for a in ((110, 450, 520, 450), (520, 130, 520, 620), (520, 620, 930, 620), (720, 620, 720, 800)): d.line(a, fill=c, width=11)
for x, y in ((300, 450), (520, 300), (640, 620)): d.pieslice((x - 80, y - 80, x + 80, y + 80), 0, 90, outline=c, width=5)
for t, x, y in (('SALA', 300, 280), ('COCINA', 720, 370), ('DORMITORIO', 310, 640), ('BAÑO', 820, 710)): d.text((x, y), t, font=font('sans', 44), fill=c, anchor='mm')
d.line((110, 870, 930, 870), fill=c, width=4); d.text((520, 905), '9.60 m', font=font('sans', 36), fill=c, anchor='mm')
d.rectangle((1010, 130, 1440, 940), outline=c, width=5); d.text((1225, 190), 'PLANO 1', font=font('sans', 60), fill=c, anchor='mm')
for i in range(6): d.line((1050, 270 + i * 55, 1400 - (i % 3) * 70, 270 + i * 55), fill='#8aa3c4', width=7)
d.text((1050, 690), 'Firma y número:', font=font('sans', 38), fill=c); d.line([(1060 + i * 9, 830 + 38 * math.sin(i * .9) * (1 - i / 40)) for i in range(34)], fill='#14244f', width=7); d.line((1050, 885, 1400, 885), fill=c, width=4)
p = os.path.join(assets3d.PH, 'plano6200.png'); im.save(p)
sheet(p, .92, .613, (-.16, .56, .782), (0, 0, 5), .012)
casco_obra((-.66, .8, .762), 24, '#f2b81e', .95); lapiz((.12, .36, .79), 30); pon('measuring_tape_01', (-.55, .36, .785), 30, 1.0)
leo((.36, .82, .762), .125, 26, (-.5, -.3))
pon('cement_bag', (-1.5, 1.9, 0), 20, 1.0); [bloque((1.72 + (i % 2) * .02, 1.35 + (i // 2) * .0, .0 + i * .2), 12 + i * 4) for i in range(2)]
palma((-6, 12, 0), 7.5, 1, 4, -12); mountains(400, 70, 3)
fondo('kloofendal_48d_partly_cloudy_puresky', .5, .8); sun(38, -46, 4.4, .6, (1, .88, .7))
camera((.12, -1.35, 1.52), (.12, .95, .95), 32, 4, (-.1, .6, .8)); EXP = .1
