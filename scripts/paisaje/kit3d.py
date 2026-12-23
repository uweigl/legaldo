# Blender kit for the law library pictures: procedural materials, simple modelling helpers, light, camera, render.
import bpy, bmesh, math, os, random, sys
from mathutils import Vector, noise
D = bpy.data
WORLD = os.path.join(bpy.utils.resource_path('LOCAL'), 'datafiles/studiolights/world')

def reset(seed=1):
    bpy.ops.wm.read_factory_settings(use_empty=True); random.seed(seed); _m.clear()
_m = {}

def srgb(h):
    h = h.lstrip('#'); v = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return [(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in v] + [1]

class NT:
    def __init__(s, name):
        s.mat = D.materials.new(name); s.mat.use_nodes = True; s.t = s.mat.node_tree
        s.b = next(n for n in s.t.nodes if n.type == 'BSDF_PRINCIPLED'); s.co = s.n('ShaderNodeTexCoord')
    def n(s, typ, **kw):
        x = s.t.nodes.new(typ)
        for k, v in kw.items():
            if k in x.inputs: x.inputs[k].default_value = v
            else: setattr(x, k, v)
        return x
    def l(s, a, b): s.t.links.new(a, b); return s
    def map(s, scale=(1, 1, 1), rot=(0, 0, 0), space='Object'):
        m = s.n('ShaderNodeMapping'); m.inputs['Scale'].default_value = scale; m.inputs['Rotation'].default_value = rot
        s.l(s.co.outputs[space], m.inputs['Vector']); return m.outputs['Vector']
    def noise(s, vec, scale=5, detail=8, rough=.6, dist=0):
        x = s.n('ShaderNodeTexNoise'); x.inputs['Scale'].default_value = scale; x.inputs['Detail'].default_value = detail
        x.inputs['Roughness'].default_value = rough; x.inputs['Distortion'].default_value = dist; s.l(vec, x.inputs['Vector']); return x.outputs[0]
    def ramp(s, fac, stops):
        r = s.n('ShaderNodeValToRGB'); e = r.color_ramp.elements
        while len(e) < len(stops): e.new(.5)
        for el, (p, c) in zip(e, stops): el.position = p; el.color = srgb(c) if isinstance(c, str) else (c, c, c, 1)
        s.l(fac, r.inputs[0]); return r.outputs[0]
    def bump(s, h, strength=.2, dist=.01):
        b = s.n('ShaderNodeBump'); b.inputs['Strength'].default_value = strength; b.inputs['Distance'].default_value = dist
        s.l(h, b.inputs['Height']); s.l(b.outputs[0], s.b.inputs['Normal']); return s
    def set(s, **kw):
        for k, v in kw.items(): s.b.inputs[k.replace('_', ' ')].default_value = v
        return s

def wood(name='wood', dark='#2c1408', mid='#5a2c14', light='#8a4e28', rough=.32, axis=0, scale=1, coat=.35):
    if name in _m: return _m[name]
    t = NT(name); sc = [9, 9, 9]; sc[axis] = .7; v = t.map([c * scale for c in sc])
    grain = t.noise(v, 2.2, 10, .62, 1.2); fine = t.noise(t.map([c * scale * (12 if i != axis else 3) for i, c in enumerate((3, 3, 3))]), 3, 6, .7)
    t.l(t.ramp(grain, [(.28, dark), (.5, mid), (.74, light)]), t.b.inputs['Base Color'])
    t.l(t.ramp(fine, [(.3, rough + .16), (.7, rough - .06)]), t.b.inputs['Roughness'])
    t.bump(fine, .12, .002); t.set(Coat_Weight=coat, Coat_Roughness=.18); _m[name] = t.mat; return t.mat

def paint(name, col, rough=.55, wear=.25, scale=1, bump=.15, under='#b9ac98'):
    if name in _m: return _m[name]
    t = NT(name); v = t.map(); big = t.noise(v, 1.6 * scale, 12, .72, .4); fine = t.noise(v, 60 * scale, 6, .7)
    mix = t.n('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.inputs[6].default_value = srgb(col); mix.inputs[7].default_value = srgb(under)
    t.l(t.ramp(big, [(.62 - wear * .2, 0), (.74, wear)]), mix.inputs[0]); t.l(mix.outputs[2], t.b.inputs['Base Color'])
    t.set(Roughness=rough); t.bump(fine, bump, .004); _m[name] = t.mat; return t.mat

def plain(name, col, rough=.5, metal=0, **kw):
    if name in _m: return _m[name]
    t = NT(name).set(Base_Color=srgb(col), Roughness=rough, Metallic=metal, **kw); t.bump(t.noise(t.map(), 90, 4), .05, .001); _m[name] = t.mat; return t.mat

def leather(name, col, rough=.42):
    if name in _m: return _m[name]
    t = NT(name); x = t.n('ShaderNodeTexVoronoi', feature='DISTANCE_TO_EDGE'); x.inputs['Scale'].default_value = 420; t.l(t.map(), x.inputs['Vector'])
    big = t.noise(t.map(), 14, 8, .7); c = srgb(col); t.l(t.ramp(big, [(.3, col), (.8, '#%02x%02x%02x' % tuple(min(255, int(int(col[i:i+2], 16) * 1.35)) for i in (1, 3, 5)))]), t.b.inputs['Base Color'])
    t.set(Roughness=rough); t.bump(x.outputs[0], .35, .0012); _m[name] = t.mat; return t.mat

def paper(name='paper', col='#efe6d2'):
    if name in _m: return _m[name]
    t = NT(name); t.set(Base_Color=srgb(col), Roughness=.85, Subsurface_Weight=.05); t.bump(t.noise(t.map(), 300, 6, .7), .12, .0008); _m[name] = t.mat; return t.mat

def image(name, path, rough=.8):
    t = NT(name); i = t.n('ShaderNodeTexImage'); i.image = D.images.load(path); t.l(t.co.outputs['UV'], i.inputs['Vector']); t.l(i.outputs[0], t.b.inputs['Base Color']); t.set(Roughness=rough); return t.mat

def obj(name, mesh, mat=None, loc=(0, 0, 0), rot=(0, 0, 0)):
    o = D.objects.new(name, mesh); bpy.context.scene.collection.objects.link(o); o.location = loc; o.rotation_euler = rot
    if mat: o.data.materials.append(mat)
    return o
def bevel(o, w=.004, seg=3):
    m = o.modifiers.new('b', 'BEVEL'); m.width = w; m.segments = seg; m.limit_method = 'ANGLE'; m.harden_normals = False; return o
def smooth(o):
    for p in o.data.polygons: p.use_smooth = True
    return o
def box(size, loc, mat, rot=(0, 0, 0), bev=.004):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=size, verts=bm.verts); m = D.meshes.new('box'); bm.to_mesh(m); bm.free()
    o = obj('box', m, mat, loc, rot); return bevel(o, min(bev, min(size) * .45)) if bev else o
def lathe(profile, loc, mat, seg=64, rot=(0, 0, 0), scale=1):
    vs = []; fs = []; n = len(profile)
    for i in range(seg):
        a = 2 * math.pi * i / seg; vs += [(r * scale * math.cos(a), r * scale * math.sin(a), z * scale) for r, z in profile]
    for i in range(seg):
        for j in range(n - 1): a, b = i * n + j, ((i + 1) % seg) * n + j; fs.append((a, b, b + 1, a + 1))
    m = D.meshes.new('lathe'); m.from_pydata(vs, [], fs); m.validate(); o = smooth(obj('lathe', m, mat, loc, rot))
    w = o.modifiers.new('w', 'WELD'); w.merge_threshold = 1e-5; return o
def ball(r, loc, mat, scale=(1, 1, 1), rot=(0, 0, 0), sub=4):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r); bmesh.ops.scale(bm, vec=scale, verts=bm.verts); m = D.meshes.new('ball'); bm.to_mesh(m); bm.free()
    return smooth(obj('ball', m, mat, loc, rot))

def sun(elev=35, azim=120, power=4, size=.6, col=(1, .93, .82)):
    l = D.lights.new('sun', 'SUN'); l.energy = power; l.angle = math.radians(size); l.color = col
    o = obj('sun', l); o.rotation_euler = (math.radians(90 - elev), 0, math.radians(azim)); return o
def world(name='courtyard', strength=1, rot=0):
    w = D.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; t = w.node_tree; bg = next(n for n in t.nodes if n.type == 'BACKGROUND')
    e = t.nodes.new('ShaderNodeTexEnvironment'); e.image = D.images.load(os.path.join(WORLD, name + '.exr')); m = t.nodes.new('ShaderNodeMapping'); m.inputs['Rotation'].default_value[2] = math.radians(rot)
    c = t.nodes.new('ShaderNodeTexCoord'); t.links.new(c.outputs['Generated'], m.inputs[0]); t.links.new(m.outputs[0], e.inputs[0]); t.links.new(e.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = strength
def area(loc, target, size=1, power=30, col=(1, 1, 1)):
    l = D.lights.new('a', 'AREA'); l.size = size; l.energy = power; l.color = col; o = obj('a', l, loc=loc); o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
def camera(loc, target, lens=50, fstop=2.8, focus=None):
    c = D.cameras.new('c'); c.lens = lens; o = obj('c', c, loc=loc); o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    c.dof.use_dof = True; c.dof.aperture_fstop = fstop; c.dof.focus_distance = (Vector(focus or target) - Vector(loc)).length; bpy.context.scene.camera = o; return o
def render(path, w=960, h=600, samples=96, exposure=0, look='AgX - Medium High Contrast', threads=3):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = samples; s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .02
    s.cycles.use_denoising = True; s.cycles.max_bounces = 8; s.cycles.sample_clamp_indirect = 6; s.render.resolution_x = w; s.render.resolution_y = h; s.render.resolution_percentage = 100
    s.render.threads_mode = 'FIXED'; s.render.threads = threads; s.view_settings.view_transform = 'AgX'; s.view_settings.look = look; s.view_settings.exposure = exposure
    s.render.image_settings.file_format = 'PNG'; s.render.filepath = path; bpy.ops.render.render(write_still=True)
