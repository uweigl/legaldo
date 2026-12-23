from x_b import *
import x_c as C
# a clean, empty pen on a hillside farm: the vet's kit on the board, Leo keeping watch on the post beside the quarantine notice
def cartel(loc, rot=0):
    with grp(loc, rot):
        box((.62, .03, .4), (0, 0, 0), paint('tablero', '#f2c230', .5, .25, 1, .12, '#8a6a30'), bev=.004)
        sheet(words(1200, 760, [('ANIMAL', .26, 'serifb', .2, '#1d2a44'), ('EN OBSERVACIÓN', .52, 'serifb', .125, '#1d2a44'), ('avise a Agricultura', .78, 'serifb', .11, '#8c2a1e')], '#f7d154', '#1d2a44', '#1d2a44'), .58, .367, (0, -.017, 0), (90, 0, 0))
        [ball(.008, (sx * .27, -.022, sz * .165), acero()) for sx in (-1, 1) for sz in (-1, 1)]
pt = tex('weathered_brown_planks', .7, '2k', tint='#e6c8a0')
for x in (-1.35, 0.02, 1.4): poste((x, 0, -.3), 1.42, .062, (random.uniform(-2, 2), 0), int(x * 9) + 20)
for z in (.3, .58, .86): box((4.6, .035, .12), (.1, -.075, z), pt, (0, math.radians(random.uniform(-.6, .6)), 0), .006)
cartel((.73, -.115, .72), 2)
# a narrow shelf nailed to the rail holds the vet's things
box((.72, .3, .03), (-.68, -.24, .925), pt, bev=.004)
C.frasco((-.9, -.24, .94), .042, .115, '#c9302c', '#d9e6ea', .8, words(900, 420, [('VACUNA', .5, 'serifb', .22, '#1f5f7a')], '#f4f8f8'))
C.frasco((-.8, -.2, .94), .032, .088, '#2f7f86', '#e3b04a', .8, None)
C.estetoscopio((-.58, -.27, .94), 25, '#1f5f7a', .85)
leo((.02, 0, 1.12), .115, 10, (-.15, -.25))
with grp((0, 0, 0)): ground(tex('leafy_grass', 1.6, '2k', tint='#b9c96c'), (140, 100), 40, .05)
cesped((-3.4, 3.4, -.9, 6), [], 150, .1, dry=.25)
casita((-7.5, 21, 0), 18, wall='#7cc3bd', roof='#cfd3d3'); palma((10.5, 44, 0), 9.5, 1, 3, 4); palma((-4.2, 46, 0), 9, 1, 8, -3); platano((2.6, 13, 0), 1.2, 4); platano((3.6, 14, 0), 1.1, 7)
mountains(520, 300, 3, far=.22, haze='#c3cfc4'); mountains(1200, 760, 6, far=.45, haze='#cfd6d4')
hd('kloofendal_48d_partly_cloudy_puresky', .55, .6); sun(34, -40, 4.2, .8, (1, .88, .68)); area((-1.2, -2.6, 1.8), (0, 0, .8), 1.6, 20, (1, .95, .88))
camera((.0, -2.75, 1.12), (.02, 0, .88), 42, 3.2, (0, -.06, .9)); EXP = .1
