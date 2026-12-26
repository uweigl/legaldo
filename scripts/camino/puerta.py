"""The door between two times: a stone frame and two leaves that turn on their hinges. Its light is even, so it stands anywhere.
python puerta.py <folder>: writes puerta.bin, with where each part begins (frame, left leaf, right leaf)."""
import kit
from kit import *
W, H = 1.7, 2.62; parts = []; idx = lambda: sum(3 * (len(f) - 2) for f in F)
def mark(a): parts.append([a, idx() - a])
a = idx()
for s in (-1, 1):
    x0, x1 = sorted((s * W / 2, s * (W / 2 + .27))); box((x0, -.17, .3), (x1, .17, H), STONE, '#efe0c0', 10); x0, x1 = sorted((s * (W / 2 - .03), s * (W / 2 + .33))); box((x0, -.22, 0), (x1, .22, .3), STONE, '#d8c8a8', 10); box((x0, -.21, H), (x1, .21, H + .12), STONE, '#d8c8a8', 10)
box((-W / 2 - .33, -.20, H + .12), (W / 2 + .33, .20, H + .56), STONE, '#efe0c0', 10); box((-W / 2 - .42, -.25, H + .56), (W / 2 + .42, .25, H + .68), STONE, '#d8c8a8', 10); box((-W / 2, -.24, 0), (W / 2, .24, .035), STONE, '#cdbb98', 10)
box((1.32, -.21, 0), (1.76, .21, .92), STONE, '#efe0c0', 10); box((1.27, -.26, .92), (1.81, .26, 1.0), STONE, '#d8c8a8', 10)
mark(a)
for s in (1, -1):                                                                   # each leaf with its hinge at the origin
    a = idx(); w = W / 2 - .012; n = 4
    x0, x1 = sorted((s * .004, s * (w - .004))); box((x0, -.02, .04), (x1, .02, H - .001), FLAT, '#5a3d29')
    for i in range(n): u0, u1 = i * w / n + .004, (i + 1) * w / n - .004; x0, x1 = sorted((s * u0, s * u1)); box((x0, -.03, .05), (x1, .03, H - .004), WOOD, '#e0ad7c', 50, True)
    for z in (.32, 1.25, 2.2): x0, x1 = sorted((s * .03, s * (w - .02))); [box((x0, yy - .018, z), (x1, yy + .018, z + .14), WOOD, '#c08a5c', 50) for yy in (-.045, .045)]
    for yy in (-.075, .075): lathe((s * (w - .08), yy, 1.1), [(.002, -.038), (.020, -.033), (.033, -.018), (.038, 0), (.033, .018), (.020, .033), (.002, .038)], FLAT, '#b98a30', 190, 14, True)
    mark(a)
for i in range(len(F)): kit._sm[i] = True
VL = np.zeros((len(P), 3)); n = np.array(N); VL[:, 0] = .62 + .2 * n[:, 2]; VL[:, 1] = np.clip(.55 - .45 * n[:, 1], 0, 1) * .8
kit.ORDER = False; save(np.zeros((len(P), 2)), VL, sys.argv[1] + '/puerta.bin')
b = open(sys.argv[1] + '/puerta.bin', 'rb').read(); m = struct.unpack('<I', b[:4])[0]; h = json.loads(b[4:4 + m]); h['parts'] = parts; j = json.dumps(h).encode(); j += b' ' * (-len(j) % 4); open(sys.argv[1] + '/puerta.bin', 'wb').write(struct.pack('<I', len(j)) + j + b[4 + m:]); print(parts, h['idx'])
