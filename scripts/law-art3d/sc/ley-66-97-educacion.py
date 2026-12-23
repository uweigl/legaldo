from x_a import *
# a country school in the morning: desks, board, louvred light, the school breakfast
box((9, 9, .05), (0, 2.4, -.025), mosaico('#efe6cf', '#c98a3a', '#4f8f86', '#b5533c'), bev=0)
pared_tablas('#8fd0c8', 9, 3.4, 5.2, 0, [(-3.0, 1.6, 1.1, 1.3), (3.0, 1.6, 1.1, 1.3)]); [ventana(x, 1.6, 1.1, 1.3, 5.2, 0, '#f6efe0', (1, 1), 50, shut='#e8a23a') for x in (-3.0, 3.0)]
pizarra(tiza(1800, 1000, [('Aa Bb Cc', .5, .36, .3), ('Hoy aprendemos', .5, .74, .15)]), 2.4, 1.3, (.12, 5.12, 1.72))
for i, x in enumerate((-1.75, .0, 1.75)):
    for j, y in enumerate((2.6, 3.8)): model('SchoolDesk_01', (x + .06 * (j % 2), y, 0), 3 * (i - 1)); model('SchoolChair_01', (x + .05, y - .55, 0), 180 + 12 * (i + j - 1))
model('SchoolDesk_01', (-.0, .95, 0), -4); H = suelo_en(-.05, .95, 1.2) + .001
def mesa_():
    cuaderno((-.17, -.02, 0), 10, '#c9302c', 'Mi cuaderno'); lapiz((.0, -.11, .001), 62); model('food_apple_01', (.2, .06, 0), 30, .85)
    m = lathe([(0, .003), (.034, .003), (.036, 0), (.038, .085), (.036, .085), (.034, .005), (0, .005)], (.06, .09, 0), plain('vaso', '#f0b429', .3, Coat_Weight=.4), 48); lathe([(0, .07), (.0355, .07)], (.06, .09, 0), plain('leche', '#fbf7ee', .2), 40)
    def pan(): ball(.05, (0, 0, .03), NTpan(), (1.6, 1, .68)); 
    grupo(pan, (.2, -.09, .0), 25, .9)
def NTpan():
    if 'pan' in kit3d._m: return kit3d._m['pan']
    t = NT('pan'); q = t.n('ShaderNodeSeparateXYZ'); t.l(t.co.outputs['Object'], q.inputs[0]); a = t.n('ShaderNodeMath', operation='MULTIPLY_ADD'); t.l(q.outputs[2], a.inputs[0]); a.inputs[1].default_value = 12; t.l(t.noise(t.map(), 30, 6), a.inputs[2]); t.l(t.ramp(a.outputs[0], [(.1, '#e8c48a'), (.6, '#c98a3e'), (.95, '#a8622a')]), t.b.inputs['Base Color']); t.set(Roughness=.5, Subsurface_Weight=.05); t.bump(t.noise(t.map(), 50, 6), .25, .003); kit3d._m['pan'] = t.mat; return t.mat
grupo(mesa_, (0, .95, H), -4)
leo((-.02, 2.62, H), .1, -20, (-.2, -.2)) if False else leo((.33, 1.13, H), .068, 40, (.5, -.5)) if False else leo((-.04, 1.08, H), .078, 34, (.3, -.4))
fondo('roof_garden', .62, 1.3); [area((x, 5.6, 1.7), (x * .5, 2, .6), 1, 60, (.96, .98, 1)) for x in (-3, 3)]; area((1.8, -1.0, 2.6), (0, 2.5, .8), 2, 110, (1, .94, .86)); sol_ventana(33, -48, 5.5, (.0, 1.6, .75), 2.2, 1.6, (2, 5), 2.6, .5, (1, .86, .64), .05)
camera((.22, -.35, 1.28), (.04, 2.0, .98), 32, 4, (.0, 1.0, .85)); EXP = -.15
