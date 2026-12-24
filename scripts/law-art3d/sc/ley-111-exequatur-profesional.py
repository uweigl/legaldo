from x_c import *
# a brand-new consulting room: the degree is on the wall, beside it the decree that lets her open the door
mesa(2.1, .72, 'wood_table_001', '#ffe2be'); pared(1.15, -.76, 3, 6, 'painted_plaster_wall', '#a9d3c6')
T = words(1300, 940, [('UNIVERSIDAD', .16, 'serifb', .085), ('Título de', .34, 'serifi', .06), ('PSICOLOGÍA', .5, 'serifb', .12, '#6a1f1a'), ('Santiago, República Dominicana', .68, 'serifi', .05)], '#f6eed8', '#2b2118', '#b8912f')
E = words(1300, 940, [('EXEQUÁTUR', .24, 'serifb', .15, '#14407a'), ('para ejercer la profesión', .44, 'serifi', .065), ('Ley 111 de 1942', .62, 'serifb', .07), ('Por decreto', .78, 'serifi', .055)], '#fbf6e8', '#2b2118', '#14407a')
marco(T, .46, .333, (-.5, 1.12, .52), 0, '#5a3418', .03); marco(E, .54, .39, (.14, 1.12, .54), 0, '#8a5a20', .035)
book('Psicología', (-.42, .06, 0), 12, .18, .25, .04, '#1f4f6a'); book('Ética', (-.425, .065, .04), 3, .17, .24, .032, '#214a30')
birrete((-.42, .065, .073), 24, s=1.0, tilt=(4, -3)) if 'birrete' in globals() else None
carpeta((.4, -.1, 0), -14, '#d8b26a', texto='CONSULTA')
boligrafo((.24, -.2, .004), 30); taza((-.18, -.12, 0), '#1f7f86')
leo((.08, .1, 0), .105, -8, (-.1, .25))
pon('potted_plant_02', (.68, .2, 0), 20, .55)
fondo('lythwood_room', .5, .5); sun(38, -44, 3.6, .5, (1, .9, .74)); area((-1, -1.5, 1.5), (0, .3, .2), 1.4, 22, (1, .95, .88)); hojas_sombra((.2, 1, .5), 38, -44, 5, 1.1, 5, 2)
camera((0, -1.42, .5), (-.02, .2, .27), 38, 5, (.08, -.0, .1)); EXP = .25
