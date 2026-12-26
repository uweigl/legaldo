"""1930-1961: a government office with its blinds half shut. Sober: objects and papers, no faces, no emblems."""
from kit import *
rnd.seed(1930)
mats(ground=('checker', 3.2, 1.2, 1), tile=('planks', 1.5, 1.6), earth=('conc', 3.0, 1.0))
H, W, Y1 = 4.3, 4.3, 44.0; CREAM, GREEN = '#d8ceb0', '#7f9484'
ST.update(sun=(-.74, .16, -.52), soft=.9, roofs=False, door=(0, 42.6, 0, 0), bounce=4, blur=1.6, fill=.15, areaI=2.0); FAR[0] = lambda p, lay: .22 if p[:, 2].min() > 4.2 else 1.0
for i in range(17): [quad([(-W + j * 2.15, -7 + i * 3, 0), (-W + (j + 1) * 2.15, -7 + i * 3, 0), (-W + (j + 1) * 2.15, -4 + i * 3, 0), (-W + j * 2.15, -4 + i * 3, 0)], COB, '#f1e6cf', 150) for j in range(4)]
# ---------- the shell: tall windows on the right, doors on the left, ceiling with beams ----------
wins = [(-7 + 3.2 + i * 3.6, 1.35, 2.5, .95, False, 'blind') for i in range(14)]; ST['area'] = [((W - .06, y, 2.2), 1.3, 2.4, (-1, 0, -.12)) for y, *_ in wins if -6 < y < 43]
with at((W, Y1, 0), -90): pass
wall((W, 44, 0), -90, 51, H, [(44 - y, w, h, z, a, f) for y, w, h, z, a, f in wins if -6 < y < 43], PLAS, CREAM, .32, dado=(1.05, GREEN), trim='#b59a6a')
wall((-W, -7, 0), 90, 51, H, [(7 + 2.0, 1.2, 2.7, 0, False, 'door'), (7 + 11.4, 1.2, 2.7, 0, False, 'door'), (7 + 29.6, 1.2, 2.7, 0, False, 'door')], PLAS, CREAM, .3, dado=(1.05, GREEN), trim='#8a6238', both=False)
wall((W, -7, 0), 180, 2 * W, H, [], PLAS, CREAM, .2, dado=(1.05, GREEN)); wall((-W, 43.2, 0), 0, 2 * W, H, [], PLAS, CREAM, .3, dado=(1.05, GREEN))
for y in np.arange(-7, 44, 3): quad([(-W, y, H), (-W, y + 3, H), (W, y + 3, H), (W, y, H)], PLAS, '#cfc6ac')
for y in np.arange(-5.2, 43, 3.6): box((-W, y - .13, H - .26), (W, y + .13, H), PLAS, '#d9d0b6', skip='t'); [box((s * W - (.0 if s < 0 else .16), y - .2, 0), (s * W + (.16 if s < 0 else 0), y + .2, H - .26), PLAS, CREAM, skip='b') for s in (-1, 1)]
for s in (-1, 1): box((s * W - (0 if s < 0 else .05), -7, 1.05), (s * W + (.05 if s < 0 else 0), 43, 1.13), WOOD, '#8a6238', 40); box((s * W - (0 if s < 0 else .04), -7, 0), (s * W + (.04 if s < 0 else 0), 43, .16), WOOD, '#6a4a2c', 40)
# lamps and slow fans
for i, y in enumerate((1.8, 9.0, 16.2, 23.4, 30.6, 37.8)):
    lathe((0, y, 3.02), [(.001, .16), (.05, .16), (.06, .10), (.25, .02), (.26, 0), (.24, .005), (.001, .06)], FLAT, '#2f4a3f', 120, 22); pipe([(0, y, 3.16), (0, y, H)], .012, FLAT, '#3a332a', 60, 5); lathe((0, y, 2.97), [(.001, 0), (.045, .02), (.05, .06), (.03, .10)], GLOW, '#ffd58a', 0, 10); glows.append([0, y, 3.0, .45, i]); lamps.append(((0, y, 2.86), 34, .10))
for y in (5.4, 19.8, 34.2): prop('ceiling_fan', (0, y, 3.25), 20 + y * 7, scale=1.25, tris=900)
# ---------- 1: the typewriter in the middle of its page ----------
def typewriter(o, rot):
    with at(o, rot):
        K = '#1d1f22'; box((-.17, -.17, .0), (.17, .16, .045), FLAT, K, 150); box((-.165, -.02, .045), (.165, .16, .13), FLAT, K, 150); quad([(-.165, -.02, .13), (.165, -.02, .13), (.165, .05, .165), (-.165, .05, .165)], FLAT, K, 170); box((-.165, .05, .13), (.165, .16, .165), FLAT, K, 150)
        for r in range(4):
            for k in range(10): x = -.142 + k * .031 + r * .006; y, z = -.145 + r * .033, .058 + r * .018; pipe([(x, y, z - .03), (x, y, z)], .003, FLAT, '#8b8680', 120, 4); lathe((x, y, z), [(.0115, 0), (.0115, .006), (.001, .007)], FLAT, '#e8dfc6', 110, 9)
        box((-.09, -.166, .046), (.09, -.150, .056), FLAT, '#e8dfc6', 100)
        for a in np.linspace(-1.1, 1.1, 17): pipe([(.055 * math.sin(a), .035 - .03 * math.cos(a), .150), (.10 * math.sin(a) * .6, .075, .172)], .0022, FLAT, '#b8b2a4', 200, 3)
        pipe([(-.20, .105, .195), (.20, .105, .195)], .021, FLAT, '#26272a', 60, 14, True); [pipe([(s * .20, .105, .195), (s * .235, .105, .195)], .026, FLAT, '#17181a', 140, 12, True) for s in (-1, 1)]; pipe([(-.205, .105, .205), (-.25, .05, .215)], .005, FLAT, '#c9c3b4', 200, 6)
        [lathe((s * .085, .10, .166), [(.034, 0), (.034, .012), (.001, .014)], FLAT, '#33302c', 150, 14) for s in (-1, 1)]; box((-.06, .012, .152), (.06, .020, .166), FLAT, '#c9a24b', 180)
        q = [(-.105, .118, .20), (.105, .118, .20), (.105, .158, .40), (-.105, .158, .40)]; quad(q, FLAT, '#f3ead2'); quad(q[::-1], FLAT, '#d9cfb4')
prop('metal_office_desk', (-2.75, 8.7, 0), 90, .80, tris=1200, tint='#8a6a44'); D1 = .80; typewriter((-2.62, 8.5, D1), 90); sheet('hoja', (-2.7615, 8.5, D1 + .305), .20, .19, 'e', 0, .1); STOPN = None
prop('desk_lamp_arm_01', (-3.0, 9.45, D1), 200, .52, tris=900); prop('WoodenChair_01', (-1.95, 8.2, 0), 300, .92, tris=900); tome((-2.85, 7.85, D1), .22, .30, .05, '#274a3c', 80); tome((-2.85, 7.86, D1 + .05), .20, .28, .04, '#7a2b22', 96)
cabinet((-3.75, 6.4, 0), 90); prop('vintage_radio_transceiver', (-3.7, 6.4, 1.35), 90, .30, tris=1100); prop('wooden_bookshelf_worn', (-3.95, 5.0, 0), 90, 2.0, tris=900)
prop('WoodenChair_01', (3.6, 3.6, 0), 80, .92, tris=700); prop('WoodenChair_01', (3.6, 2.8, 0), 95, .92, tris=700); prop('potted_plant_04', (3.7, 5.2, 0), 0, 1.0, tris=1500)
# ---------- 2: 1942, the ballot box and a hat ----------
table((2.95, 16.3, 0), .75, 1.7, .80, '#8a6238', 0); ballot((2.95, 16.0, .80), '#7c5230', -90, 1.1)
with at((2.9, 15.35, .80), 20): lathe((0, 0, 0), [(.20, .012), (.19, .0), (.10, .012), (.098, .07), (.085, .105), (.04, .118), (.001, .12)], FLAT, '#e9dcbb', 20, 24, True); lathe((0, 0, .014), [(.103, 0), (.103, .030), (.10, .032)], FLAT, '#8f2d38', 90, 24); lathe((0, 0, .004), [(.10, .01), (.2, .013)], FLAT, '#e9dcbb', 10, 24)
prop('WoodenChair_01', (3.5, 17.9, 0), 110, .92, tris=900)
for x in (2.1, 3.9): pipe([(x, 13.4, 0), (x, 13.4, 1.95)], .03, WOOD, '#8a6238', 40, 7)                      # the curtain one votes behind
pipe([(2.1, 13.4, 1.92), (3.9, 13.4, 1.92)], .018, FLAT, '#b98a3c', 150, 6)
for i in range(26): x0, x1 = 2.12 + i * .068, 2.12 + (i + 1) * .068; f = lambda x: 13.4 + .05 * math.sin(x * 21); q = [(x0, f(x0), .28), (x1, f(x1), .28), (x1, f(x1), 1.9), (x0, f(x0), 1.9)]; quad(q, FLAT, '#6f2a2a', 20); quad(q[::-1], FLAT, '#6f2a2a', 20)
prop('vintage_telephone_wall_clock', (-4.12, 16.4, 1.35), 90, .62, tris=1000); prop('painted_wooden_bench', (-3.75, 17.6, 0), 90, .9, tris=700, tint='#8a6238')
# ---------- 3: the registry, a wall of books and one open ----------
for y0 in (20.3, 21.9, 23.5):
    box((-W + .05, y0 - .03, 0), (-W + .47, y0 + .03, 3.0), WOOD, '#7a5330', 40); 
    for k in range(6): z = .12 + k * .5; box((-W + .05, y0, z - .04), (-W + .47, y0 + 1.6, z), WOOD, '#8a6238', 40); k < 5 and books((-W + .43, y0 + .06, z), 21 + rnd.randrange(3), 90, ('#5e231c', '#274a3c', '#5b3a29', '#3a2c22', '#7a2b22', '#6d5a34'), .39)
box((-W + .05, 25.07, 0), (-W + .47, 25.13, 3.0), WOOD, '#7a5330', 40); box((-W + .03, 20.2, 3.0), (-W + .52, 25.2, 3.12), WOOD, '#6a4a2c', 40); sheet('rotulo', (-W + .525, 22.7, 3.32), 2.2, .37, 'e', 0, .1); box((-W + .40, 21.55, 3.12), (-W + .52, 23.85, 3.53), WOOD, '#6a4a2c', 40)
box((-3.05, 23.0, 0), (-2.35, 24.9, .98), TILE, '#b98a62', 50); box((-3.12, 22.9, .98), (-2.28, 25.0, 1.04), WOOD, '#8a6238', 70); tome((-2.66, 23.8, 1.04), .30, .44, .075, '#5e231c', 90, True); sheet('libro', (-2.66, 23.965, 1.107), .27, .42, 'up', 90, 0); sheet('libro2', (-2.66, 23.635, 1.107), .27, .42, 'up', 90, 0)
lathe((-2.5, 24.5, 1.04), [(.045, 0), (.05, .05), (.03, .07), (.02, .08)], FLAT, '#1b1c26', 190, 14); pipe([(-2.5, 24.5, 1.08), (-2.38, 24.62, 1.32)], .004, FLAT, '#efe6d0', 10, 5)
cabinet((3.75, 22.8, 0), -90); cabinet((3.75, 23.7, 0), -90); [tome((3.7, 22.7, 1.35 + k * .05), .24, .33, .05, c, 80 + k * 9) for k, c in enumerate(('#5b3a29', '#274a3c', '#7a2b22', '#6d5a34'))]
# ---------- 4: two chairs, two coats, a big one and a small one ----------
prop('painted_wooden_chair_01', (3.35, 29.35, 0), -90, 1.02, tris=1000, tint='#c9a06c'); prop('painted_wooden_chair_01', (3.35, 30.45, 0), -90, .58, tris=1000, tint='#8f9aa0')
with at((3.2, 29.35, .0), 0): pass
cabinet((-3.75, 32.0, 0), 90); prop('mantel_clock_01', (-3.7, 32.0, 1.35), 90, .30, tris=900)
box((2.55, 27.6, 0), (3.95, 28.35, .78), TILE, '#b98a62', 50); box((2.48, 27.52, .78), (4.0, 28.43, .83), WOOD, '#8a6238', 70); tome((3.15, 28.0, .83), .24, .33, .05, '#5b3a29', 10)
# ---------- 5: the clock of the workday ----------
pipe([(-W, 36.9, 2.12), (-W + .09, 36.9, 2.12)], .33, FLAT, '#5b3a22', 110, 30, True); pipe([(-W + .05, 36.9, 2.12), (-W + .10, 36.9, 2.12)], .295, FLAT, '#efe4c6', 60, 30, True); sheet('reloj', (-W + .106, 36.9, 2.12), .40, .40, 'e'); box((-W + .04, 36.35, 1.02), (-W + .22, 37.45, 1.60), WOOD, '#8a6238', 50); sheet('horas', (-W + .226, 36.65, 1.31), .32, .46, 'e'); sheet('horas', (-W + .226, 37.15, 1.31), .32, .46, 'e')
box((-3.35, 36.1, 0), (-2.6, 37.9, .92), TILE, '#b98a62', 50); box((-3.42, 36.0, .92), (-2.53, 38.0, .98), WOOD, '#8a6238', 70)
with at((-2.95, 36.75, .98), 90): tome((0, 0, 0), .30, .42, .07, '#6d2a20')
sheet('codigo', (-2.95, 36.75, 1.054), .30, .41, 'up', 90); prop('fishermans_hat', (-3.0, 37.6, .98), 0, .15, tris=700, tint='#c9b078'); prop('metal_toolbox', (-3.75, 38.8, 0), 90, .26, tris=700); prop('potted_plant_01', (3.7, 37.0, 0), 0, .8, tris=1500); prop('WoodenChair_01', (3.6, 35.2, 0), 85, .92, tris=700)
stop(0, 0, None, (-3.65, 6.95, 1.35)); stop(6.4, .2, (-2.70, 8.5, 1.14), (-2.62, 9.12, .80), .45); stop(14.2, -.2, (2.9, 16.0, 1.30), (2.9, 16.78, .80)); stop(21.6, .2, (-2.66, 23.8, 1.16), (-2.6, 24.72, 1.04)); stop(27.6, -.4, (3.3, 29.9, .75), (2.9, 28.3, .83)); stop(34.6, .1, (-2.95, 36.75, 1.12), (-2.85, 37.35, .98))
run('ciudad-trujillo')
