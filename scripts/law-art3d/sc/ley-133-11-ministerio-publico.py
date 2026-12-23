from x_a import *
# a waiting bench in the corridor, a file, the prosecutor's door ajar with light behind it
box((9, 6, .05), (0, 1, -.025), mosaico(), bev=0)
muro(tex('painted_plaster_wall', 2.4, '2k', tint='#fff6da'), 9, 3.2, 2, 0, 0, .15, [(1.0, 1.05, .95, 2.1)]); box((3.6, .014, .95), (-1.42, 1.992, .475), paint('zóc', '#2f7f7a', .4, .3, 1, .12, '#cbbf9c'), bev=.002); box((3, .014, .95), (3.05, 1.992, .475), paint('zóc', '#2f7f7a', .4, .3, 1, .12, '#cbbf9c'), bev=.002)
puerta(1.0, 2, col='#8a4a24', abre=-28, bisagra=1); box((3, .1, 3), (1.4, 4.6, 1.5), tex('painted_plaster_wall', 2.4, '1k', tint='#fff0d0'), bev=0); area((1.2, 3.6, 2.5), (1.1, 2, .6), .8, 90, (1, .84, .58))
sign('FISCALÍA', .74, .2, (-.48, 1.985, 1.5), 0, '#f3ead2', '#1d3557', 'serifb', '#1d3557', .7)
banco((-.5, 1.62, 0), 0, '#a8492e', 1.7)
CP = carpeta((-.36, 1.66, .62), -5, 'DENUNCIA', 'Atención a la víctima', col='#e6c384', t=.016); CP.rotation_euler = (R_(74), 0, R_(-5))
model('potted_plant_04', (.23, 1.75, 0), 0, 1.7)
leo((-.86, 1.56, .455), .115, 40, (.35, -.1))
sky('kloofendal_48d_partly_cloudy_puresky', .3); area((-2.4, -1.2, 2.4), (0, 1.6, .8), 1.6, 70, (1, .95, .88)); sol_ventana(32, -46, 6, (-.4, 1.75, .8), 1.7, 1.3, (2, 1), 2.4, .5, (1, .86, .64))
camera((.08, -1.35, 1.2), (.06, 1.7, .93), 35, 4, (-.4, 1.5, .6)); EXP = .4
