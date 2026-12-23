from x_e import *
# a small neighbourhood station when the lamps come on: open door, bench for whoever comes to ask, the rights posted outside
W = tex('painted_plaster_wall', 2.6, '2k', tint='#eef0e6'); Z_ = paint('zpol', '#1f5796', .6, .4, 1, .15, '#b9b2a0'); tr = paint('tpol', '#1f5796', .5, .4, 1.3, .15, '#b9b2a0')
muro(W, 8, 3.2, 1.3, th=.2, holes=((.62, 1.08, 1.02, 2.16), (-1.55, 1.6, 1.15, 1.05))); [box((b - a, .02, .95), ((a + b) / 2, 1.288, .475), Z_, bev=0) for a, b in ((-4, .11), (1.13, 4))]
box((9, 3.0, .16), (0, .0, -.08), tex('concrete_pavement', 2.2, '2k'), bev=.02)
for s in (-1, 1): box((.09, .24, 2.2), (.62 + s * .55, 1.32, 1.1), tr); box((.08, .16, 1.2), (-1.55 + s * .6, 1.25, 1.6), tr)
box((1.2, .24, .1), (.62, 1.32, 2.2), tr); [box((1.3, .18, .08), (-1.55, 1.25, 1.6 + s * .56), tr) for s in (-1, 1)]; persiana(1.12, 1.04, (-1.55, 1.27, 1.6), paint('pp', '#e9e4d6', .5, .4), 0, 50)
letrero([('DESTACAMENTO', .5, .5, '#f7f1e2')], 1.9, .36, (.62, 1.27, 2.62), 0, '#17406e', frame='#f7f1e2')
box((4, 3, .05), (.8, 2.9, 0), tex('worn_tile_floor', 1.5, '2k'), bev=0); box((5, .1, 3.2), (.8, 4.1, 1.6), paint('ipol', '#f0dcae', .8, .3), bev=0); model('metal_office_desk', (.95, 3.1, 0), 180, .75); model('wall_clock', (.75, 4.02, 1.85), 0, 1.1); area((.9, 2.6, 2.6), (.8, 2.9, 0), .8, 75, (1, .84, .58)); area((.62, 1.9, 2.0), (.5, -1, 0), .5, 26, (1, .8, .52))
b = model('painted_wooden_bench', (-1.0, .92, 0), 0, 1.15); print('B', size(b))
p = sheet(doc([('g', .03), ('t', 'SUS DERECHOS', .1, 'sansb', '#17406e'), ('g', .02), ('l', '#17406e'), ('p', 'El agente lleva su identificación visible.', .052, 'sansb'), ('p', 'Usted puede pedir su nombre.', .052, 'sansb'), ('p', 'Puede llamar a un abogado.', .052, 'sansb'), ('p', 'La queja es gratis.', .052, 'sansb')], 1100, 1450, '#f4efe0'), .46, .605, (-.42, 1.284, 1.62), (90, 0, 0), .003, .0015); [ball(.01, (-.42 + a * .2, 1.278, 1.62 + b * .27), plain('ch', '#c8402e', .3), sub=3) for a in (-1, 1) for b in (-1, 1)]
sz = alt(-.72, .84, 1.05); leo((-.72, .84, sz), .165, 10, (.45, .1)); model('vintage_flashlight', (-1.15, .84, sz), 30, 1.1)
model('industrial_wall_lamp', (1.45, 1.18, 2.15), 0, .85); 
for x, y, z, e in ((1.45, .92, 2.15, 26), (-1.1, .7, 2.75, 22)): l = D.lights.new('f', 'POINT'); l.energy = e; l.color = (1, .73, .42); l.shadow_soft_size = .07; obj('f', l, loc=(x, y, z))
model('potted_plant_02', (1.75, .85, 0), 20, 1.05)
fondo2('qwantani_dusk_2_puresky', .5, .75, .8); area((-2.2, -3.0, 2.6), (0, 1, .9), 1.6, 70, (.75, .85, 1))
camera((-.0, -2.75, 1.3), (-.1, 1.1, 1.43), 30, 4.5, (-.5, .9, 1.1)); EXP = .6
