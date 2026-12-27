"""The last step for every shape file of the museum: python apretar.py ../../public/camino/*.bin
Points that stand side by side differ little, so each byte of a point is written as its difference from the point before it,
all first bytes together, then all second bytes … The server's gzip then packs the file to about half. public/js/camino-gl.js
(open) puts it back. The header says `pack`: the step of each buffer, 0 = as it was. A packed file is left alone."""
import json, struct, sys, zlib
import numpy as np
def pack(b, st):
    n = len(b) // st * st; a = np.frombuffer(b, np.uint8)[:n].reshape(-1, st); return np.diff(a, axis=0, prepend=np.zeros((1, st), np.uint8)).T.tobytes() + b[n:]
def squeeze(path):
    b = open(path, 'rb').read(); m = struct.unpack('<I', b[:4])[0]; h = json.loads(b[4:4 + m]); o = 4 + m; out, steps = [], []
    if 'pack' in h: return print(path, 'is packed already')
    for i, n in enumerate(h['sizes']):
        q = b[o:o + n]; o += n + (-n % 4); best = min((len(zlib.compress(pack(q, st), 6)) if st else len(zlib.compress(q, 6)), st) for st in {0, 2, 4, h.get('stride') or 0, h.get('vstride') or 0}); steps.append(best[1]); out.append(pack(q, best[1]) if best[1] else q)
    h['pack'] = steps; j = json.dumps(h).encode(); j += b' ' * (-len(j) % 4); r = struct.pack('<I', len(j)) + j + b''.join(q + b'\0' * (-len(q) % 4) for q in out); open(path, 'wb').write(r); print(path, steps, len(zlib.compress(b, 6)) // 1024, '->', len(zlib.compress(r, 6)) // 1024, 'KB')
for f in sys.argv[1:]: squeeze(f)
