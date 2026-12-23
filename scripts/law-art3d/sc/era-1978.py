from x_b import *
import x_a
# 1978-1999: a building going up over the city: helmet, lunch tin, radio and boots at the end of the shift
con = tex('concrete_wall_008', 1.2, '2k', tint='#f0e0c8'); b = tex('concrete_wall_008', .7, '2k', tint='#e6d8c2'); ru = tex('rusty_metal_02', .3, '1k')
box((14, 5, .22), (0, .6, -.11), tex('concrete_floor_01', 2, '2k', tint='#f2e0c6'), bev=.02)
rr = random.Random(3)
for k in range(3):
    for i in range(3 - (k == 2)): box((.39, .19, .19), (.2 + i * .4 + (.12 if k % 2 else 0), .5 + rr.uniform(-.01, .01), .095 + k * .2), b, (0, 0, rr.uniform(-.03, .03)), .008)
for x, y in ((-2.0, 2.4), (2.7, 2.2), (5.6, 2.6)):
    box((.26, .26, 1.1), (x, y, .55), con, bev=.01)
    for a in (-.09, .09):
        for c in (-.09, .09): tube([(x + a, y + c, 0), (x + a, y + c, 2.4), (x + a * 1.9, y + c * 1.6, 2.75)], .008, ru, smooth_=False)
    for q in range(8): z = 1.2 + q * .17; tube([(x - .1, y - .1, z), (x + .1, y - .1, z), (x + .1, y + .1, z), (x - .1, y + .1, z)], .0045, ru, closed=True, smooth_=False)
ty = tex('rough_wood', .8, '2k', tint='#e8c08c')
for x in (-.9, 1.4, 4.1): tube([(x, 2.9, 0), (x, 2.9, 3.2)], .035, tex('bark_brown_01', .5, '1k'), smooth_=False)
box((7.5, .24, .04), (1.6, 2.86, 1.42), ty, bev=.004); 
casco((.98, .47, .4), 30, (0, 0), '#e8b21a'); 
leo((.42, .5, .59), .13, 20, (.5, .1))
bt = model('rubber_boots', (0, 0, 0), 0, 1); z = size(bt); print('boots', z); bt.location = (-.28, .3, -z[2][0]); bt.rotation_euler[2] = math.radians(28)
bm = model('boombox', (0, 0, 0), 0, 1); z = size(bm); print('boom', z); bm.location = (1.42, .3, -z[2][0]); bm.rotation_euler[2] = math.radians(-18)
def fiam():
    m = plain('alum', '#c9c8c2', .28, .9)
    for i in range(3): lathe([(0, i * .062), (.066, i * .062), (.07, i * .062 + .008), (.07, i * .062 + .052), (.073, i * .062 + .056), (.07, i * .062 + .06), (0, i * .062 + .06)], (0, 0, 0), m, 48)
    lathe([(.07, .186), (.05, .2), (.012, .206), (.012, .22), (0, .222)], (0, 0, 0), m, 48); tube([(-.078, 0, .02), (-.078, 0, .2), (-.05, 0, .245), (.05, 0, .245), (.078, 0, .2), (.078, 0, .02)], .004, m, smooth_=False)
with grp((.02, .18, 0), 20): fiam()
model('cement_bag', (2.05, .75, 0), 40, 1); papel([('CONTRATO', .12, 'serifb', .07), ('DE TRABAJO', .2, 'serifb', .07), ('~', .34, 'x', .014, '#4d5560', .5, 14)], (.24, .16, .001), -12, curl=.03, w=.2, h=.27) if True else None
# the city below, softly
R = random.Random(11); cols = ('#d8a27a', '#cfc4b0', '#9fb8b4', '#e0c08a', '#c98a74', '#b9b2a4')
import x_e
for i in range(34):
    y = R.uniform(38, 130); x = R.uniform(-.75, .85) * y; h = R.uniform(4, 11) + (y > 70) * R.uniform(0, 14); x_e.edificio(R.uniform(7, 12), h, 8, (x, y, -13), R.choice(cols), max(2, int(h / 3)), 5, i)
for i in range(16): y = R.uniform(16, 60); palma((R.uniform(-.7, .75) * y, y, -13), R.uniform(9, 12), 1, i)
box((1200, 900, .1), (0, 455, -13), tex('leafy_grass', 6, '1k', tint='#8d9a68'), bev=0); mountains(900, 260, 4, far=.6, haze='#e9c3a0')
hd('qwantani_late_afternoon_puresky', .5, .6); sun(16, 52, 5, .7, (1, .72, .44)); area((-1.2, -2, 1.8), (.5, .5, .4), 1.4, 45, (1, .88, .74))
camera((-.35, -2.05, 1.05), (.42, 1.1, .74), 35, 3.5, (.45, .45, .6)); EXP = .3
