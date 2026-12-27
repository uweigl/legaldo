"""Film-quality pictures of a room for the 3D walk: from where one stops Blender looks all round (Cycles, 360 degrees),
with the scanned surfaces at full size, wear, damp and a photographed sky (Poly Haven, CC0). The browser lays each picture back
over the same shapes, so one still walks freely (camino-foto.js). Light is in the walk's own numbers: a white surface
under the open sky is uSky, so what moves is lit to match.
The pictures land in public/camino/f, the places in config/law-walk-fotos.json.
PH_DIR=<scans> FOTO=<folder> [ANCHO=3072] [MUESTRAS=48] [PARADAS=0,1] python <scene>.py x 0 0"""
import os, sys, math, json, shutil, subprocess, time
import numpy as np
from PIL import Image
import kit
from kit import P, N, U, C, L, F, ST, STOPS, MATS, lamps, glows, plants, unit, GLOW, FLAT, WOOD, TILE, EARTH, STONE, PLAS, COB, BARK
HERE = os.path.dirname(os.path.abspath(__file__)); PH = kit.PH
SCAN = {}

def hours(name, at):
    """the light of the room at each place, from the walk's own list"""
    js = "global.window={};require(process.argv[1]);const e=window.CaminoEras[process.argv[2]];console.log(JSON.stringify({out:e.out||null,h:JSON.parse(process.argv[3]).map((s)=>window.CaminoHour(e.light,s))}))"
    return json.loads(subprocess.run(['node', '-e', js, os.path.join(HERE, '../../public/js/camino-eras.js'), name, json.dumps(at)], capture_output=True, text=True, check=True).stdout)
def floor(s):
    f = ST['floor']
    if not f: return 0
    return float(np.interp(s, [q[0] for q in f], [q[1] for q in f]))
def places():
    """where the pictures are taken: at every stop, at the door, and between two that lie far apart"""
    q = [(t['s'], t['x']) for t in STOPS]
    if ST['door']: d = ST['door']; t = d[3] if len(d) > 3 else 0; q.append((d[1] - 3.1 * math.cos(t), d[0] + 3.1 * math.sin(t)))
    r = [q[0]]
    for a, b in zip(q, q[1:]):
        if b[0] - a[0] < 1.2: continue
        n = math.ceil((b[0] - a[0]) / 9.6)
        for i in range(1, n + 1): t = i / n; w = t * t * (3 - 2 * t); r.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * w))
    return r

def surface(n):
    """one scanned surface as the browser has it, at the size of the scan: colour evened out as in tex.py, height, roughness"""
    if n == 'mosaico':                                                              # our own cement tiles, as the browser has them
        f = f'{PH}/foto/{n}'; q = os.path.join(HERE, '../../public/camino/mosaico')
        if not os.path.exists(f + '-d.png'): Image.open(q + '.webp').convert('RGB').resize((2048, 2048), Image.LANCZOS).save(f + '-d.png'); Image.open(q + '-h.webp').convert('L').resize((2048, 2048), Image.LANCZOS).save(f + '-h.png'); Image.new('L', (64, 64), 120).save(f + '-r.png')
        return f
    src, grey, tgt = SCAN[n]; out = f'{PH}/foto'; os.makedirs(out, exist_ok=True); f = f'{out}/{n}'
    if not os.path.exists(f + '-d.png'):
        from PIL import ImageFilter; T = f'{PH}/tex'; g = lambda k: next((p for p in (f'{T}/{src}_{k}_2k.jpg', f'{T}/{src}_{k}_1k.jpg') if os.path.exists(p)), None)
        im = Image.open(g('d')).convert('RGB'); s = min(2048, max(im.size)); im = im.resize((s, s), Image.LANCZOS); a = np.asarray(im, float) / 255; redd = (a[..., 0] - a[..., 1]) > .19
        if n == 'stone': a[redd] = a[redd].mean(1, keepdims=True) * [1.08, 1, .88]
        if grey: m = a.mean(2, keepdims=True); a = m + (a - m) * (.35 if n in ('plas', 'tile', 'bark') else .12)
        big = np.asarray(Image.fromarray((np.tile(a, (3, 3, 1)) * 255).astype('uint8')).resize((768, 768)).filter(ImageFilter.GaussianBlur(51)).resize((s * 3, s * 3), Image.BICUBIC), float)[s:2 * s, s:2 * s] / 255
        m = a.mean((0, 1)); a = np.clip(a * (m / np.maximum(big, .05)) ** .8 * tgt / m.mean(), 0, 1); Image.fromarray((a * 255).astype('uint8')).save(f + '-d.png')
        h = np.asarray(Image.open(g('h')).convert('L').resize((s, s), Image.LANCZOS), float); lo, hi = np.percentile(h, [.5, 99.5]); Image.fromarray((np.clip((h - lo) / max(1, hi - lo), 0, 1) * 255).astype('uint8')).save(f + '-h.png')
        r = g('r'); (Image.open(r).convert('L') if r else Image.new('L', (64, 64), 200)).save(f + '-r.png')
    return f
def table():
    import re
    for m in re.finditer(r"\('(\w+)', '(\w+)', \d+, \d+, ([01]), ([.\d]+)\)", open(f'{HERE}/tex.py').read()): SCAN[m[1]] = (m[2], int(m[3]), float(m[4]))

def scanned():
    """every corner that came out of a scanned object: its place in the scan's own pictures; returns uv per corner, and per corner which material (-1: none)"""
    uv, mat, mul, gray = np.zeros((len(P), 2)), np.full(len(P), -1), np.ones((len(P), 3)), np.zeros(len(P)); kinds, groups = [], {}
    for k, c in enumerate(C):
        t = kit.TAG.get(id(c))
        if t: groups.setdefault((t[0], t[1], t[3], t[4]), []).append((k, t[2]))
    todo = {g[:2] for g in groups}; got = {g: kit.scan(*g, uv2=True) for g in todo}
    for (i, tris, light, tint), q in groups.items():
        a = got[i, tris]; k, j = np.array(q).T
        if len(a['v']) != len(kit.scan(i, tris)['v']): from scipy.spatial import cKDTree; j = cKDTree(a['v']).query(kit.scan(i, tris)['v'][j])[1]
        uv[k] = a['u'][j]; names = a['m'][j]; mul[k] = np.array(kit.hx(tint)) ** 2.2 / 255 ** 2.2 * 2.6 if tint else light ** 2.2; gray[k] = bool(tint)
        for n in set(names):
            if (i, n) not in kinds: kinds.append((i, n))
            mat[k[names == n]] = kinds.index((i, n))
    return uv, mat, mul, gray, kinds
def fill(w, bs, c, h):
    """a room's own even light, as the browser's light picture has it"""
    k = ST.get('fill', 0) * .5; warm = [a * h['warm'] * (0 if k else .012) for a in h['lampC']]   # and by night a breath of the lamps, from walls beyond the walls
    if k or sum(warm) > .004: w.put(bs.inputs['Emission Color'], w.times(c, (*[a + b / (k or 1) for a, b in zip(h['sky'] if k else (0, 0, 0), warm)], 1))); k = k or 1.; bs.inputs['Emission Strength'].default_value = k
def own_material(i, name, h):
    """the pictures a scan brings along: colour, normals, roughness and metal"""
    import bpy; d = f'{PH}/models/{i}_1k'; g = json.load(open(f'{d}/' + next(q for q in os.listdir(d) if q.endswith('.gltf')))); m = next((q for q in g['materials'] if q['name'] == name), g['materials'][0]); r = m.get('pbrMetallicRoughness', {}); at = lambda t: f"{d}/{g['images'][g['textures'][t['index']]['source']]['uri']}" if t else None
    t = bpy.data.materials.new(f'o{i}'); t.use_nodes = True; w = Net(t.node_tree); bs = next(n for n in t.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); a = lambda n, o: w.node('ShaderNodeAttribute', o, dict(attribute_name=n)); uv = a('own', 1); c = at(r.get('baseColorTexture')); geo = w.node('ShaderNodeNewGeometry')
    c = w.pic(c, uv) if c else (*r.get('baseColorFactor', [.6, .6, .6, 1])[:3], 1); gr = w.node('ShaderNodeRGBToBW', Color=c); grey = w.node('ShaderNodeCombineXYZ', i0=gr, i1=gr, i2=gr); c = w.times(w.mix(a('gry', 2), c, grey), a('mul', 0)); c = w.times(c, w.mix(w.step(w.noise(geo, 4., 5.), .3, .7), (.82, .81, .79, 1), (1.06, 1.06, 1.06, 1))); w.put(bs.inputs['Base Color'], c); fill(w, bs, c, h)
    f = at(r.get('metallicRoughnessTexture'))
    if f: q = w.node('ShaderNodeSeparateColor', 1, Color=w.pic(f, uv, True)); w.put(bs.inputs['Roughness'], w.m('MAXIMUM', q, .06)); w.put(bs.inputs['Metallic'], w.node('ShaderNodeSeparateColor', 2, Color=w.pic(f, uv, True)))
    else: bs.inputs['Roughness'].default_value = r.get('roughnessFactor', .6)
    f = at(m.get('normalTexture'))
    if f: w.put(bs.inputs['Normal'], w.node('ShaderNodeNormalMap', _set=dict(uv_map='own'), Color=w.pic(f, uv, True)))
    return t

class Net:
    """a few words for wiring shader nodes"""
    def __init__(s, tree): s.t = tree; s.n = tree.nodes; s.l = tree.links
    def node(s, kind, out=0, _set=None, **kw):
        q = s.n.new(kind)
        for k, v in (_set or {}).items(): setattr(q, k, v)
        for k, v in kw.items(): s.put(q.inputs[int(k[1:])] if k[0] == 'i' and k[1:].isdigit() else q.inputs[k.replace('_', ' ')], v)
        return q.outputs[out]
    def put(s, i, v):
        if hasattr(v, 'is_output'): s.l.new(v, i)
        else: i.default_value = v
    def m(s, op, a, b=0., c=0.): return s.node('ShaderNodeMath', _set=dict(operation=op), i0=a, i1=b, i2=c)
    def v(s, op, a, b=(0, 0, 0)): return s.node('ShaderNodeVectorMath', _set=dict(operation=op), i0=a, i1=b)
    def step(s, x, a, b): return s.node('ShaderNodeMapRange', _set=dict(interpolation_type='SMOOTHSTEP'), i0=x, i1=a, i2=b)
    def mix(s, f, a, b): q = s.n.new('ShaderNodeMix'); q.data_type = 'RGBA'; s.put(q.inputs[0], f); s.put(q.inputs[6], a); s.put(q.inputs[7], b); return q.outputs[2]
    def times(s, a, b): q = s.n.new('ShaderNodeMix'); q.data_type = 'RGBA'; q.blend_type = 'MULTIPLY'; q.inputs[0].default_value = 1; s.put(q.inputs[6], a); s.put(q.inputs[7], b); return q.outputs[2]
    def noise(s, p, scale, detail=4., rough=.55, z=None):
        if z is not None: p = s.v('MULTIPLY', p, (1, 1, z))
        return s.node('ShaderNodeTexNoise', Vector=p, Scale=scale, Detail=detail, Roughness=rough)
    def pic(s, f, uv, data=False):
        import bpy; im = bpy.data.images.load(f, check_existing=True); im.colorspace_settings.name = 'Non-Color' if data else 'sRGB'; q = s.n.new('ShaderNodeTexImage'); q.image = im; s.put(q.inputs[0], uv); return q.outputs[0]

def material(k, wear, hour):
    import bpy; t = bpy.data.materials.new(f'm{k}'); t.use_nodes = True; w = Net(t.node_tree); bs = next(n for n in t.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); at = lambda n, o: w.node('ShaderNodeAttribute', o, dict(attribute_name=n))
    col, gl = at('col', 0), at('glo', 2); warm = [a * hour['warm'] for a in hour['lampC']]
    if k in (GLOW, 10):
        em = w.node('ShaderNodeEmission', Color=w.times(col, (*(warm if k == GLOW else hour['self'] if isinstance(hour['self'], list) else [hour['self']] * 3), 1)), Strength=1.9 if k == GLOW else 1.); w.l.new(em, next(n for n in t.node_tree.nodes if n.type == 'OUTPUT_MATERIAL').inputs[0]); return t
    geo = w.node('ShaderNodeNewGeometry'); nz = w.node('ShaderNodeSeparateXYZ', 2, i0=w.node('ShaderNodeNewGeometry', 1)); z = w.node('ShaderNodeSeparateXYZ', 2, i0=geo); up = w.step(nz, .55, .9); side = w.step(w.m('ABSOLUTE', nz), .5, .2)
    rough = w.m('SUBTRACT', .92, w.m('MULTIPLY', gl, .8)); spec = w.m('MULTIPLY_ADD', gl, .8, .12); nor = None
    big = w.noise(geo, .55, 5.); mid = w.noise(geo, 3.1, 6., .62); fine = w.noise(geo, 23., 5., .7)
    if k < 7:
        n, sc, rel, wet = MATS[k]; f = surface(n); uv = at('uv', 1); g = w.pic(f + '-h.png', uv, True); c = w.times(w.times(w.pic(f + '-d.png', uv), (1.9, 1.9, 1.9, 1)), col); r = w.pic(f + '-r.png', uv, True)
        rough = w.m('SUBTRACT', w.m('MULTIPLY_ADD', r, .75, .22), w.m('MULTIPLY', gl, .55)); hh = g; amt = (.007 if k == STONE else .010) * rel
        # nothing is one even colour: broad drifts of tone, and dust and grime in what lies low
        c = w.times(c, w.mix(w.step(big, .3, .7), (*(1 - (1 - np.array([.80, .78, .75])) * (.35 + .65 * wear)), 1), (*(1 + .12 * (.35 + .65 * wear) * np.ones(3)), 1))); c = w.times(c, w.mix(w.step(mid, .36, .62), (*(1 - (1 - np.array([.86, .84, .81])) * (.35 + .65 * wear)), 1), (1.05, 1.05, 1.05, 1)))
        low = w.m('MULTIPLY', w.step(g, .45, .12), .15 + .40 * wear); c = w.mix(low, c, w.times(c, (.50, .45, .39, 1)))
        if wear and k in (STONE, PLAS):
            streak = w.noise(geo, 6.5, 5., .6, .10); gr = w.m('MULTIPLY', w.step(streak, .52, .74), side); c = w.mix(w.m('MULTIPLY', gr, .55 * wear), c, w.times(c, (.46, .43, .38, 1)))                                    # rain has run down it
            rise = w.step(w.m('ADD', z, w.m('MULTIPLY', w.m('SUBTRACT', w.noise(geo, 1.7, 6., .6), .5), 1.5)), .85, .12); c = w.mix(w.m('MULTIPLY', w.m('MULTIPLY', rise, side), .62 * wear), c, w.times(c, (.50, .46, .40, 1)))      # damp climbs from the ground
        if wear and k == PLAS and n in ('boards', 'conc'):                         # paint worn off the boards, bare wood grey from the sun; concrete only stains
            worn = w.m('MULTIPLY', w.step(w.noise(geo, 2.4, 8., .72), .56, .66), side); c = w.mix(w.m('MULTIPLY', worn, (.75 if n == 'boards' else .30) * wear), c, w.times(w.pic(f + '-d.png', uv), (.62, .53, .43, 1) if n == 'boards' else (1.05, .98, .90, 1)))
        elif wear and k == PLAS:                                                     # the render has come off in places: what is under it shows
            q = w.m('ADD', w.noise(geo, .8, 7., .62), w.m('MULTIPLY', w.step(z, 1.6, .2), .07)); off = w.m('MULTIPLY', w.step(q, .72 - .10 * wear, .732 - .10 * wear), side); f2 = surface('stone'); uv2 = w.v('MULTIPLY', uv, (1.18, 1.18, 1)); c = w.mix(off, c, w.times(w.pic(f2 + '-d.png', uv2), (.95, .84, .70, 1)))
            hh = w.m('ADD', w.m('MULTIPLY', w.m('SUBTRACT', 1., off), w.m('MULTIPLY_ADD', g, .4, 1.3)), w.m('MULTIPLY', off, w.pic(f2 + '-h.png', uv2, True))); amt = .012; fade = w.m('MULTIPLY', w.step(mid, .57, .64), side); c = w.mix(w.m('MULTIPLY', fade, .45 * wear), c, w.times(w.pic(f + '-d.png', uv), (1.5, 1.42, 1.28, 1)))
        if wear and k == WOOD: worn = w.step(w.noise(geo, 5., 7., .7), .55, .7); c = w.mix(w.m('MULTIPLY', worn, .5), c, (.30, .25, .19, 1))
        if wear and k in (COB, EARTH):                                               # sand between the stones, tracks, and water left standing
            c = w.mix(w.m('MULTIPLY', w.m('MULTIPLY', w.step(g, .6, .2), w.step(big, .42, .62)), .6), c, (.23, .17, .105, 1)); pool = w.m('MULTIPLY', w.m('MULTIPLY', w.step(w.m('SUBTRACT', w.noise(geo, .42, 3., .5), w.m('MULTIPLY', g, .16)), .455, .50), up), 1. if ST.get('charcos', wet and not ST.get('area')) else 0.)
            c = w.mix(pool, c, w.times(c, (.42, .40, .38, 1))); rough = w.m('MULTIPLY_ADD', pool, -.95, rough); rough = w.m('MAXIMUM', rough, .03); hh = w.m('MULTIPLY', g, w.m('SUBTRACT', 1., w.m('MULTIPLY', pool, .85))); spec = w.m('MAXIMUM', spec, w.m('MULTIPLY', pool, .5))
        if wet: rough = w.m('SUBTRACT', rough, w.m('MULTIPLY', w.step(g, .75, .25), .32)); rough = w.m('MAXIMUM', rough, .04); spec = w.m('MAXIMUM', spec, .4)
        nor = w.node('ShaderNodeBump', Height=hh, Distance=amt, Strength=1.); nor = w.node('ShaderNodeBump', Height=fine, Distance=.0012, Strength=.7, Normal=nor)
        if k in (STONE, PLAS) and wear: nor = w.node('ShaderNodeBump', Height=w.noise(geo, 1.3, 2.), Distance=.03, Strength=.6, Normal=nor)      # built by hand: never quite flat
    else:
        c = w.times(col, w.mix(w.step(mid, .3, .7), (.84, .82, .80, 1), (1.08, 1.08, 1.08, 1))); c = w.mix(w.m('MULTIPLY', w.step(fine, .52, .72), .35), c, w.times(c, (.6, .57, .52, 1))); rough = w.m('ADD', rough, w.m('MULTIPLY', w.m('SUBTRACT', fine, .5), .3)); nor = w.node('ShaderNodeBump', Height=fine, Distance=.0009, Strength=.5)
        if k == 11: bs.inputs['Metallic'].default_value = .9; rough = w.m('MULTIPLY_ADD', fine, .3, .16)
    fill(w, bs, c, hour); w.put(bs.inputs['Base Color'], c); w.put(bs.inputs['Roughness'], w.m('MAXIMUM', rough, .03)); w.put(bs.inputs['Specular IOR Level'], spec); w.put(bs.inputs['Normal'], nor); return t

def sky(world, h, sun):
    """the photographed sky of the hour, turned as the browser turns it: its sun over the room's, daybreak and dusk where the room has them"""
    import bpy, cielo; world.use_nodes = True; w = Net(world.node_tree); bg = next(n for n in world.node_tree.nodes if n.type == 'BACKGROUND'); want = np.array(h['sky']) + np.array([.95, .52, .30]) * h['dawn'] * .5; tot = 0
    for n, k in ((h['pic'], 1 - h.get('turn', 0) if h.get('next') else 1), (h.get('next'), h.get('turn', 0))):
        if not n or k < .01: continue
        a, at = cielo.read(n); H2, W2 = a.shape[:2]; az = h['glow'] if n in ('alba', 'claro') else math.atan2(sun[0], sun[1]); tot = tot + k * np.roll(a, round((.25 + az / (2 * math.pi) - at) * W2), 1)
    q = bpy.data.images.new('cielo', W2, H2, float_buffer=True); q.colorspace_settings.name = 'Non-Color'; e = np.ones((H2, W2, 4), np.float32); e[:, :, :3] = (tot * want)[::-1]; q.pixels.foreach_set(e.ravel()); q.update();
    w.put(bg.inputs[0], w.node('ShaderNodeTexEnvironment', _set=dict(image=q)))
def fold(x): return np.sqrt(np.clip(x / (1 + x.max(2, keepdims=True)), 0, 1))

def run(name):
    import bpy; out = os.environ['FOTO']; W = int(os.environ.get('ANCHO', 3072)); sm = int(os.environ.get('MUESTRAS', 48)); os.makedirs(out, exist_ok=True); table(); T0 = time.time(); at = places(); H = hours(name, [a[0] for a in at]); only = [int(q) for q in os.environ['PARADAS'].split(',')] if os.environ.get('PARADAS') else range(len(at))
    own, omat, mul, gray, kinds = scanned(); bpy.ops.wm.read_factory_settings(use_empty=True); D = bpy.data; sc = bpy.context.scene; wear = ST.get('desgaste', 1.)
    m = D.meshes.new('sala'); m.from_pydata([tuple(p) for p in P], [], F); o = D.objects.new('sala', m); sc.collection.objects.link(o); n = len(m.loops); vi = np.zeros(n, int); m.loops.foreach_get('vertex_index', vi)
    c = np.array(C, float); lin = (np.clip(c[:, :3], 0, 255) / 255) ** 2.2; lin = lin * .84 + .16 * (lin @ [.3, .6, .1])[:, None]; ca = m.attributes.new('col', 'FLOAT_COLOR', 'POINT'); ca.data.foreach_set('color', np.c_[lin, np.ones(len(lin))].ravel()); ga = m.attributes.new('glo', 'FLOAT', 'POINT'); ga.data.foreach_set('value', np.clip(c[:, 3], 0, 255) / 255); ua = m.uv_layers.new(name='uv'); ua.data.foreach_set('uv', np.array(U, float)[vi].ravel())
    m.polygons.foreach_set('use_smooth', np.ones(len(F), bool)); m.normals_split_custom_set_from_vertices([tuple(unit(q)) for q in N])
    lay = np.array([L[f[0]] for f in F]); f0 = np.array([f[0] for f in F]); metal = (lay == FLAT) & (c[f0, 3] >= 145) & (c[f0, 0] > c[f0, 2] * 1.35); lay[metal] = 11; ks = sorted(set(lay)); ow = m.uv_layers.new(name='own'); ow.data.foreach_set('uv', own[vi].ravel()); q = m.attributes.new('mul', 'FLOAT_COLOR', 'POINT'); q.data.foreach_set('color', np.c_[mul, np.ones(len(mul))].ravel()); q = m.attributes.new('gry', 'FLOAT', 'POINT'); q.data.foreach_set('value', gray); lay = np.where(omat[f0] >= 0, 100 + omat[f0], lay); ks = sorted(set(lay)); print(len(kinds), 'scanned stuffs', flush=True); canopy(); bpy.context.view_layer.update()
    sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; sc.render.threads_mode = 'FIXED'; sc.render.threads = 4; cy.samples = sm; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.denoising_input_passes = 'RGB_ALBEDO_NORMAL'; inside = bool(ST.get('area')); cy.max_bounces = 3 if inside else 5; cy.diffuse_bounces = 2 if inside else 3; cy.glossy_bounces = 1 if inside else 2; cy.sample_clamp_indirect = 2.5; cy.sample_clamp_direct = 0; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .08 if inside else .05; cy.caustics_reflective = False; cy.caustics_refractive = False; sc.render.use_persistent_data = True
    sc.view_settings.view_transform = 'Standard'; sc.render.film_transparent = True; sc.render.resolution_x = W; sc.render.resolution_y = W // 2; sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_depth = '16'; sc.render.image_settings.color_mode = 'RGBA'
    cam = D.cameras.new('c'); cam.type = 'PANO'; (cam if hasattr(cam, 'panorama_type') else cam.cycles).panorama_type = 'EQUIRECTANGULAR'; cam.clip_start = .02; cam.clip_end = 500; co = D.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co; co.rotation_euler = (math.pi / 2, 0, 0)
    from mathutils import Vector; meta = []
    for i, (s, x) in enumerate(at):
        meta.append([round(s, 2), round(x, 3), round(floor(s) + 1.62, 3)])
        if i not in only: continue
        t0 = time.time(); h = H['h'][i]; m.materials.clear(); [m.materials.append(own_material(*kinds[k - 100], h) if k >= 100 else material(k, wear, h)) for k in ks]; m.polygons.foreach_set('material_index', np.searchsorted(ks, lay)); w = D.worlds.new('w'); sc.world = w; sky(w, h, -unit(ST['sun'])); co.location = (x, s, floor(s) + 1.62)
        for q in [q for q in D.objects if q.type == 'LIGHT']: D.objects.remove(q)
        def light(kind, col, e, p, **kw):
            l = D.lights.new('l', kind); l.color = col; l.energy = e; [setattr(l, a, b) for a, b in kw.items()]; q = D.objects.new('l', l); q.location = p; q.visible_camera = False; sc.collection.objects.link(q); return q
        light('SUN', h['sun'], math.pi, (0, 0, 50), angle=math.radians(max(ST['soft'], .6))).rotation_euler = Vector(ST['sun']).to_track_quat('-Z', 'Y').to_euler(); warm = [a * h['warm'] for a in h['lampC']]; gone = H['out'] and min(1, max(0, (s - H['out'][0]) / (H['out'][1] - H['out'][0])))
        for p, e, r in lamps:
            k = 1 - gone if gone and any(g[4] == H['out'][2] and np.linalg.norm(np.array(g[:3]) - p) < .6 for g in glows) else 1; light('POINT', warm, e * k * .8, p, shadow_soft_size=max(r, .07))
        for p, a, b, d in ST.get('area', []): light('AREA', h['sky'], a * b * math.pi * ST.get('areaI', 1), p, shape='RECTANGLE', size=a, size_y=b).rotation_euler = Vector(d).to_track_quat('-Z', 'Y').to_euler()
        f = f'{out}/{name}-{i}'; sc.render.filepath = f + '.exr'; bpy.ops.render.render(write_still=True); im = D.images.load(f + '.exr'); im.colorspace_settings.name = 'Non-Color'; a = np.empty(W * (W // 2) * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(W // 2, W, 4)[::-1]; D.images.remove(im)
        rgb = a[:, :, :3] / np.maximum(a[:, :, 3:], .02); hole = a[:, :, 3] < .02; rgb[hole] = 0; print(name, i, 's', round(s, 1), 'median', np.round(np.median(rgb[~hole], 0), 3), 'in', round(time.time() - t0), 's', flush=True); save(f, rgb, hole)
    pub = os.path.join(HERE, '../../public/camino/f'); cfg = os.path.join(HERE, '../../config/law-walk-fotos.json'); os.makedirs(pub, exist_ok=True)
    for i in only: shutil.copy(f'{out}/{name}-{i}.webp', pub)
    if all(os.path.exists(f'{pub}/{name}-{i}.webp') for i in range(len(at))): j = json.load(open(cfg)) if os.path.exists(cfg) else {}; j[name] = meta; open(cfg, 'w').write('{\n' + ',\n'.join(f' {json.dumps(k)}: {json.dumps(v)}' for k, v in sorted(j.items())) + '\n}\n')
    print('done', name, round(time.time() - T0), 's')
def save(f, rgb, hole):
    """where nothing stands (open sky) the picture is filled softly from its edges: it packs better and never bleeds"""
    x = fold(np.maximum(rgb, 0)); k = np.where(hole, 0, 1.)[:, :, None]; a = x * k; im = lambda q, s: np.asarray(Image.fromarray(q.astype('f4')).resize(s, Image.BILINEAR)); fill = np.zeros_like(x); have = np.zeros(hole.shape); W, H = hole.shape[1], hole.shape[0]
    for j in range(1, 10):
        s = (max(2, W >> j), max(1, H >> j)); wt = im(k[:, :, 0], s); q = [im(a[:, :, c], s) / np.maximum(wt, 1e-4) for c in range(3)]; ok = im((wt > .02).astype('f4'), (W, H)) > .98; new = ok & (have == 0) & hole
        for c in range(3): fill[:, :, c][new] = im(q[c] * (wt > .02), (W, H))[new]
        have[new] = 1
    x = np.where(hole[:, :, None], fill, x); Image.fromarray((x * 255 + .5).astype('uint8')).save(f + '.webp', quality=int(os.environ.get('CALIDAD', 74)), method=6); print(os.path.getsize(f + '.webp') // 1024, 'KB', flush=True)
def canopy():
    """the plants stand there only as what throws shade; the browser draws them"""
    import bpy, flora; gv, gf = [], []
    for n, p, k, t, _ in plants:
        if n == 'yerba' or not -40 < p[1] < 80 or abs(p[0]) > 32: continue
        a, b = math.cos(t), math.sin(t); R = np.array([[a, -b, 0], [b, a, 0], [0, 0, 1]]) * k
        for f in flora.solid(n): gf.append(range(len(gv), len(gv) + len(f))); gv.extend(tuple(R @ np.array(v) + p) for v in f)
    if not gf: return None
    D = bpy.data; g = D.meshes.new('sombra'); g.from_pydata(gv, [], [list(f) for f in gf]); o = D.objects.new('sombra', g); t = D.materials.new('hoja'); t.use_nodes = True; next(x for x in t.node_tree.nodes if x.type == 'BSDF_PRINCIPLED').inputs['Base Color'].default_value = (.10, .16, .05, 1); g.materials.append(t); bpy.context.scene.collection.objects.link(o); o.visible_camera = False; return o
