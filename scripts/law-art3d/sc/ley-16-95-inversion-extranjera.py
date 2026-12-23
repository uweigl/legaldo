from x_a import *
box((40, 9, .3), (0, 1.5, -.15), tex('concrete_floor_worn_001', 2.4, '2k'), bev=.05); mar(6, 900, -1.2, claro='#2f8f9a', hondo='#0b4a6f', ola=.8, prof=20)
contenedor((3.6, 4.0, 0), 4, '#c8562c'); contenedor((3.9, 4.1, 2.6), 2, '#1f6f8a'); contenedor((-6.4, 8.0, 0), -8, '#2f7a4f'); palma((-3.4, 15, -1), 6, 1, 3, 3)
cajamadera((-.35, 1.35, 0), 12, 1.45, 1.0, 1.0, [('MAQUINARIA', .62, .2), ('PARA FÁBRICA', .36, .13)])
cajamadera((.98, 1.75, 0), -14, .85, .8, .62)
model('hand_truck', (-1.55, 1.2, 0), 35, 1.05); 
# clip board with the register of the investment on the small crate
P = nota(900, 1200, [('REGISTRO', .12, 'sans', .12), ('de inversión', .23, 'sansi', .09), ('~', .35, 'x', .018, '#5a5348', .5, 12)], '#f7f3e6', '#1d3557', None, 2)
model('clipboard', (.8, .98, .16), 6, 1.5, tilt=(72, 0)) if False else None
leo((.98, 1.62, .77), .12, 24, (.5, .2))
sheet(P, .33, .44, (.98, 1.322, .42), (90, 0, -14), .01)
fondo('kloofendal_48d_partly_cloudy_puresky', .45, .85); sun(27, -50, 5, .6, (1, .82, .58))
camera((.55, -2.35, 1.15), (.15, 1.5, .78), 40, 4, (0, .9, .7)); EXP = .1
