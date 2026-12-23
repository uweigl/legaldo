from x_c import *
cc = tex('concrete_floor_worn_001', 1.6, '2k', tint='#ffffff', bump=.5); box((3.4, .5, .2), (0, -.5, -.3), cc, bev=.02); box((3.4, .42, .2), (0, -.05, -.1), cc, bev=.02); box((6, 3, .2), (0, 1.66, -.1 + .0), mosaico(('#f3ead6', '#3f7f86', '#c8665a', '#e0b354'), 1), bev=0)
tablas(1.35, '#f0b7a4', -3, 3, 0, 2.8, puerta=((-.18, 1.0, 2.1, '#2f7f86'),), win=((1.35, 1.35, .8, 1.1, None),))
persiana(.78, 1.08, (1.35, 1.34, 1.35), paint('hoj2', '#2f7f86', .5, .4, 1.2, .1, '#8d7a58'))
pon('Rockingchair_01', (-1.15, .75, 0), 24, 1.0); pon('Rockingchair_01', (.98, .8, 0), -26, 1.0)
def mitad(rot, et, c, dx):
    def f():
        tubo([(math.cos(a) * .021, math.sin(a) * .021, .002) for a in [rad(k) for k in range(-150, 151, 20)]], .0016, col('aro', '#d5d5d5', .15, 1)); llave((-.03, .008, .001), 8, '#c9a45a', 1.35); llave((-.024, -.018, .004), 40, '#c4c4c4', 1.3)
        sheet(words(700, 380, [(et, .5, 'serifb', .34)], '#f6e8c8', '#3a2412', c), .085, .046, (.062, .002, .003), (0, 0, 6), .01)
    return f
grp(mitad(0, 'CASA', '#a3362a', 1), (-.2, -.12, 0), 14, 1.45); grp(mitad(0, 'CASA', '#1f5f7a', 1), (.17, -.17, 0), -22, 1.45)
anillo((-.03, -.19, 0), .015, '#e0b551'); anillo((.004, -.172, .0045), .013, '#e8c46a', (20, 12, 0)); 
leo((.33, .03, 0), .062, -34, (-.5, -.5)); pon('potted_plant_02', (-.98, -.02, 0), 0, .62); pon('potted_plant_01', (1.62, .95, 0), 0, .9)
fondo('kloofendal_48d_partly_cloudy_puresky', .5, .75); sun(30, -40, 4.2, .6, (1, .85, .64)); hojas_sombra((-.2, 1.2, .9), 30, -40, 6, 1.5, 3, 3)
camera((.0, -1.02, .42), (.03, .05, .115), 40, 3.5, (-.0, -.12, .06)); EXP = .4
