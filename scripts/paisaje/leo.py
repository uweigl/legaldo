"""leo.py: the real Leo (scripts/law-art3d/leo3d.py) on a clear ground, in the light of each of the landscape's four hours.
He stands on a fence post of the picture (views/partials/paisaje.ejs). python leo.py -> public/img/paisaje/leo-<hour>.webp"""
import os, sys; H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [os.environ.get('KIT', H + '/../law-art3d')]
import kit3d; from kit3d import *; from leo3d import leo
from PIL import Image
OUT = H + '/../../public/img/paisaje/'; TMP = os.environ.get('TMP3D', '/tmp')
HOURS = {'alba': ((12, 60, 3.2, (1, .74, .66)), (.62, .66, .9), .55, -.1), 'dia': ((42, 40, 4.2, (1, .95, .86)), (.72, .85, 1), .9, -.15),
         'tarde': ((10, 62, 4.2, (1, .6, .34)), (.72, .52, .66), .6, -.1), 'noche': ((38, -50, 1.1, (.62, .74, 1)), (.2, .32, .7), .32, .2)}
for name, ((el, az, pw, col), amb, amt, ex) in HOURS.items():
    reset(3); leo((0, 0, 0), .1, 10, (-.25, -.05)); sun(el, az, pw, .8, col); s = bpy.context.scene
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; b = w.node_tree.nodes['Background']; b.inputs[0].default_value = (*amb, 1); b.inputs[1].default_value = amt
    if name in ('tarde', 'noche'): area((.7, -.5, .1), (0, 0, .2), .3, 1.6 if name == 'noche' else 1, (1, .7, .38))   # the houses' lamps
    camera((0, -1.7, .2), (0, 0, .178), 85, 11); s.render.film_transparent = True; s.render.image_settings.color_mode = 'RGBA'
    p = f'{TMP}/leo-{name}.png'; render(p, 480, 600, 40, ex, threads=2); im = Image.open(p); print(name, im.mode, im.getbbox())
    im = im.crop(im.getbbox()); im.resize((round(im.width * 420 / im.height), 420), Image.LANCZOS).save(OUT + f'leo-{name}.webp', quality=86, method=6)
