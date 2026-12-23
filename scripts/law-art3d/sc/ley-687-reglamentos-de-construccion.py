from x_c import *
cc = tex('brushed_concrete', 1.4, '1k', tint='#fff6e8')
bloques(6, 5, (-1.5, .1, -1.04), 0); [box((.12, .11, .012), (-1.5 + .2 + i * .2 - .1, .1, .003), cc, bev=.004) for i in range(0)]
box((2.6, .2, .03), (-.3, .1, .014), tex('rough_concrete', .6, '1k', tint='#efe9dd'), bev=.01); T = .03
casco((.3, .08, T), 34, '#f2b31c', 1.05); pon('trowel_01', (.02, -.0, T), 100, .95) if False else pon('trowel_01', (.58, .07, T), 80, .95)
def niv(): m = col('nivel', '#d8382c', .4); box((.38, .024, .052), (0, 0, .026), m, bev=.003); box((.05, .026, .02), (0, 0, .034), col('agua', '#b9e04a', .1), bev=.002); [box((.03, .026, .03), (x, 0, .026), col('osc', '#1d2023', .4), bev=.003) for x in (-.16, .16)]
grp(niv, (-.46, .1, T), 5)
leo((-.02, .12, T), .085, -26, (-.3, .25))
b = Image.new('RGB', (1100, 1400), '#f7f1e0'); t = Image.open(words(1100, 1400, [('OBRA CON', .08, 'sans', .06, '#ffffff'), ('PERMISO', .165, 'sans', .1, '#ffffff'), ('PLANOS', .4, 'serifb', .055, '#1f3f5f', .55), ('ESTRUCTURA', .54, 'serifb', .055, '#1f3f5f', .55), ('ELECTRICIDAD', .68, 'serifb', .055, '#1f3f5f', .55), ('SEGURIDAD', .82, 'serifb', .055, '#1f3f5f', .55)], '#f7f1e0')).convert('RGB'); d = ImageDraw.Draw(t); q = Image.new('RGB', (1100, 330), '#1f5f7a'); q.paste(Image.open(words(1100, 330, [('OBRA CON', .3, 'sans', .24, '#ffffff'), ('PERMISO', .67, 'sans', .4, '#ffd45a')], '#1f5f7a')), (0, 0)); t.paste(q, (0, 0)); [d.line((130, y * 1400, 165, y * 1400 + 38, 225, y * 1400 - 45), fill='#2f7a4a', width=20, joint='curve') for y in (.4, .54, .68, .82)]
def let(): sheet(guarda(t), .62, .79, (0, 0, 1.5), (90, 0, 0), n=2, thick=.004); box((.64, .02, .81), (0, .014, 1.5), tex('plywood', 1, '1k')); [box((.05, .05, 1.9), (x, .045, .95), tex('wood_planks', 1, '1k')) for x in (-.25, .25)]
debajo(1.04, grp, let, (.98, 1.3, 0), -9)
G = -1.04; ground(tex('dry_ground_rocks', 2, '1k', tint='#ffe9c8'), (60, 26), 11, .05).location.z = G; g2 = ground(tex('leafy_grass', 1.6, '1k', tint='#c4da84'), (80, 40), 32, .05); g2.location.z = G + .05
for x in (-2.6, -1.0, .5, 2.2): debajo(1.04, castillo, (x, 3.6, 0), 2.7)
box((6.2, .35, .3), (-.2, 3.6, G + .1), cc); debajo(1.04, bloques, 6, 7, (-2.45, 4.0, 0), 0, None, 2); debajo(1.04, bloques, 3, 5, (.8, 4.0, 0), 0, None, 1)
debajo(1.04, pon, 'cement_bag', (-1.5, 1.9, 0), 15, 1.1); debajo(1.04, pon, 'cement_bag', (-1.48, 1.92, .18), 5, 1.1); debajo(1.04, pon, 'wooden_ladder_02', (-.55, 3.1, 0), 20, 1)
patio(G, 6, 8, True, False); fondo('kloofendal_48d_partly_cloudy_puresky', .3, .75); sun(32, -46, 4.4, .6, (1, .87, .66))
camera((-.02, -1.35, .42), (.04, .3, .19), 36, 4, (.0, .05, .15)); EXP = .1
