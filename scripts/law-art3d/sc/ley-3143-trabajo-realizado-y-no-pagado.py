from x_d import *
cem = tex('concrete_wall_008', 1.2, '2k'); blq = tex('concrete_wall_007', .5, '2k', bump=1.6, tint='#cfdaf0'); mz = tex('concrete_wall_004', .6, '1k')
r = random.Random(4)
def bloque(x, y, z, rot=0, top=False):
    def f():
        box((.395, .15, .028), (0, -.0, .014), blq, bev=.003) if 0 else None
        for s in (-1, 1): box((.395, .03, .19), (0, s * .06, .095), blq, bev=.004)
        for q in (-.1825, 0, .1825): box((.03, .1, .19), (q, 0, .095), blq, bev=.003)
    return grp('blq', f, (x, y, z), rot)
# half-built wall, stepped, with mortar
for c in range(4):
    n = (6, 6, 4, 2)[c]
    for i in range(n):
        x = -1.75 + i * .405 + (.2 if c % 2 else 0); bloque(x, .55 + r.uniform(-.004, .004), c * .202, r.uniform(-.6, .6))
        box((.4, .14, .014), (x + .01, .55, c * .202 + .194), mz, bev=.005)
        m = box((.012, .13, .19), (x + .2, .55, c * .202 + .095), mz, bev=.003)
g = ground(tex('gravel_ground_01', 1.6, '2k'), (16, 9), 2.2, .05)
# mixing board, cement, tools
box((1.0, .62, .02), (.55, -.05, .03), tex('plywood', 1, '2k', tint='#d8c3a0'), (0, 0, .12), .003)
v = []; f = []; N = 130
for i in range(N + 1):
    for j in range(N + 1): x, y = (i / N - .5) * .72, (j / N - .5) * .5; q = math.hypot(x / .34, y / .23); h_ = max(0, .13 * math.exp(-q * q * 2.2) + .03 * noise.noise(Vector((x * 22, y * 22, 2))) * (q < 1.1) + .02 * abs(noise.noise(Vector((x * 45, y * 45, 2)))) + .008 * noise.noise(Vector((x * 120, y * 120, 2))) - .012 * (q > .8)); v.append((x, y, h_ - .003))
for i in range(N):
    for j in range(N): a = i * (N + 1) + j; f.append((a, a + N + 1, a + N + 2, a + 1))
mix = NT('mezcla'); mix.set(Base_Color=srgb('#7b7973'), Roughness=.45); mix.bump(mix.noise(mix.map(), 160, 8, .8), 1, .006); mesh('mezcla', v, f, mix.mat, (.5, -.02, .041), (0, 0, .1), True)
model('trowel_01', (.6, -.22, .06), 60, 1.1)
galv = NT('galv'); galv.l(galv.ramp(galv.noise(galv.map(), 14, 8, .7), [(.3, '#8f979b'), (.7, '#c9ced0')]), galv.b.inputs['Base Color']); galv.set(Roughness=.42, Metallic=.75); galv = galv.mat
lathe([(0, .004), (.1, .004), (.135, .24), (.14, .245), (.134, .245), (.097, .012), (0, .012)], (.98, .28, .01), galv, 64); tubo([(.98 - .138, .28, .24), (.98 - .15, .2, .2), (.98, .12, .14), (.98 + .15, .2, .2), (.98 + .138, .28, .24)], .003, galv)
PC = carton('papel-cemento', '#cfc6b4'); saco((1.2, .78, 0), ['CEMENTO', 'GRIS'], -14, .42, .62, .2, '#d9dcd6', '#27506e', 4, tie=False, mat=PC); saco((1.6, .7, 0), None, -30, .42, .6, .2, '#d9dcd6', '#27506e', 6, tie=False, mat=PC)
# the bill, on a clipboard leaning on the wall
C = words(900, 1200, [('CUENTA', .1, 'serifb', .062), ('Pared del patio', .19, 'serifi', .036), ('Bloques . . . . . . . pagado', .3, 'serif', .034), ('Cemento . . . . . . pagado', .37, 'serif', .034), ('Mano de obra . . . . . . .', .44, 'serif', .034), ('POR PAGAR', .66, 'sans', .085, '#b3221f')], '#f3ecdb', '#24303f', None, 4)
e = grp('tabla', lambda: (box((.24, .33, .004), (0, 0, 0), tex('kitchen_wood', .5, '1k'), bev=.002), sheet(C, .215, .287, (0, -.012, .0028), (0, 0, 0), .004), box((.1, .03, .008), (0, .15, .006), plain('clip', '#c8c8c8', .25, 1))), (.02, .3, .41), 0)
e.rotation_euler = (math.radians(74), 0, math.radians(9)); e.scale = [1.45] * 3; e.location = (.08, .385, .235)
leo((-.62, .55, .606), .115, 34, (.35, -.5))
model('measuring_tape_01', (-.32, .1, .012), 30, 1.5)
model('Drill_01', (0, 0, -5))
platano((2.6, 3.6, 0), 1.2, 3); platano((3.6, 4.6, 0), 1.3, 7); platano((.9, 5.0, 0), 1.0, 12); platano((-1.6, 4.4, 0), .95, 21)
ojo('lush_dirt_path', .28, .75, 1.0); sun(30, 33, 4.4, .6, (1, .83, .6))
scatter('shrub_04', 14, (-4, 5, 4.2, 6.5), [], (.9, 1.5)); scatter('weed_plant_02', 26, (-4, 4, .9, 5), [], (1.5, 3)); scatter('shrub_01', 16, (-4.5, 4.5, 3, 6), [], (.8, 1.3))
camera((.5, -2.15, .86), (.2, .4, .4), 41, 3.5, (.05, .38, .4)); EXP = .1
