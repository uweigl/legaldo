from x_a import *
# the sea wall of the Malecón: a toy pickup safe under an umbrella
box((16, .52, .95), (0, .06, -.545), tex('coral_stone_wall', 1.6, '2k'), bev=.03); box((16, .6, .07), (0, .06, -.035), tex('concrete_wall_006', 1.6, '2k', tint='#fff4e4'), bev=.012)
mar(1.6, 900, -2.6, claro='#2f9fa6', hondo='#0c5a86', ola=1.6, prof=26, escala=2.2)
carrito((-.2, .0, 0), 24, '#1f6fb2', 1.05); paraguas((-.07, .13, 0), 20, '#c8262e', .28, .38, tilt=(0, -6))
P = nota(1000, 1300, [('PÓLIZA', .14, 'serifb', .15), ('DE SEGURO', .27, 'serifb', .085), ('~', .38, 'x', .017, '#5a5348', .5, 13)], '#f7f2e4', '#1d3557', '#1d3557', 2)
sheet(P, .17, .221, (.12, -.09, .0012), (0, 0, -10), .02); model('sand_rocks_small_01', (0, 0, -9)) if False else ball(.022, (.19, -.17, .012), tex('concrete_wall_006', .5, '1k'), (1.3, 1, .6))
llavero((-.1, -.15, 0), 40, 2, 'MI CARRO', s=1.2)
palma((-3.4, 6.5, -1.6), 5.6, 1, 4, -10); palma((3.9, 9, -1.8), 6.8, 1, 7, 9)
leo((.33, .1, 0), .068, -40, (-.4, -.2))
fondo('kloofendal_48d_partly_cloudy_puresky', .42, .85); sun(26, -58, 4.8, .6, (1, .82, .58))
camera((.05, -1.12, .4), (.04, .1, .165), 41, 3.6, (.0, -.0, .1)); EXP = .1
