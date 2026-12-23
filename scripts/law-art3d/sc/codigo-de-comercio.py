from x_c import *
mesa(2.2, .62, 'wood_table_worn', '#e8c9a4', .8, y=.0); piso('checkered_pavement_tiles', s=1.2)
box((2.2, .04, .9), (0, -.24, -.5), tex('wood_planks', 1, '1k', tint='#8fb8ae'), bev=0)
estante(-1.9, 1.9, 1.1, (-.35, -.02, .31, .64), 11, mat=tex('wood_planks', 1.2, '1k', tint='#a8d8d0'), alto=.32)
L = hoja(1000, 1400, [('Libro Diario', .075, 'serifb', .042), ('Entradas', .135, 'serifi', .028, None, .3)], 17, y0=.16, y1=.95, rows=19, columnas=(.68, .82), seed=2, bg='#f1e7cd')
R = hoja(1000, 1400, [('Salidas', .135, 'serifi', .028, None, .3)], 9, y0=.16, y1=.95, rows=19, columnas=(.68, .82), seed=5, bg='#f3ead2')
libro_abierto(L, R, .2, .29, .02, (-.1, -.09, 0), 9, '#5a1c18')
boligrafo((.06, -.12, .021), 62)
def caja():
    model('CashRegister_01', (0, 0, 0), 0, .72)
grp(caja, (.5, .12, 0), -16)
leo((.12, .15, 0), .078, -20, (-.3, -.5))
frasco((-.47, .16, 0), .062, .17, '#b9382c', '#d9a13a', .85); frasco((-.34, .2, 0), .062, .17, '#2f6b4f', '#8c3a24', .7)
pon('bananas', (-.62, -.05, 0), 30, 1, only='bunch') if False else None
fondo('kloofendal_48d_partly_cloudy_puresky', .3, .16); ventana((0, 0, .1), 30, -52, 6, w=1.5, h=1.1, blade=0, cols=3); area((-1.6, -1.2, 1.5), (0, .2, .1), 1.2, 14, (1, .93, .82)); area((.2, -.1, 1.9), (0, 1.3, .2), 1, 32, (1, .84, .62))
camera((-.2, -1.05, .5), (.05, .1, .115), 40, 2.8, (-.02, -.0, .08)); EXP = .3
placa(.893, .125, .125, .021, 'CAJA'); placa(.94, .712, .115, .024); placa(.91, .476, .05, .028)
