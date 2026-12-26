from x_par import *
mesa(False)
e = model('Lantern_01', (-.06, -.02, 0), 25, 1.0); print('KIDS', [(o.name, [m.name for m in o.data.materials]) for o in e.children_recursive if o.type == 'MESH'])
for o in list(e.children_recursive):
    if o.type == 'MESH' and 'glass' in (o.name + ' '.join(m.name for m in o.data.materials)).lower(): D.objects.remove(o)
ball(.0085, (-.06, -.02, .112), brillo('llama', '#ffb14a', 45), (1, 1, 2.1)); l = D.lights.new('q', 'POINT'); l.energy = 3.2; l.color = (1, .62, .28); l.shadow_soft_size = .012; obj('q', l, loc=(-.06, -.045, .125))
box((.055, .036, .014), (.10, -.19, .007), paint('fosf', '#a3261c', .7, .3, 8), (0, 0, .35), .001)
for k, (x, y, a) in enumerate(((.17, -.15, .3), (.185, -.175, -.5), (.02, -.24, 1.0))): box((.045, .002, .002), (x, y, .001), plain('palito', '#e2c48c', .8), (0, 0, a), 0); ball(.0024, (x + .0225 * math.cos(a), y + .0225 * math.sin(a), .0015), plain('cab', '#7a1f18', .7))
EXP = .1
