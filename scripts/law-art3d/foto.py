"""foto.py <law id> [final] - renders sc/<id>.py. Preview 480x300 (fast) -> out/<id>-p.png; final 960x600 -> public/img/leyes/<id>.webp.
One render at a time on this machine (a lock); the scene is built outside the lock."""
import sys, os, time, fcntl; H = os.path.dirname(os.path.abspath(__file__)); os.chdir(H); sys.path.insert(0, H)
def _slot():   # at most 3 scenes in memory at once (16 GB machine); finals and previews queue here
    while True:
        for k in range(3):
            f = open(f'{H}/slot{k}.lock', 'w')
            try: fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB); return f
            except BlockingIOError: f.close()
        time.sleep(.7)
SLOT = _slot()
import rd3d; from rd3d import *
i = sys.argv[1]; fin = len(sys.argv) > 2 and sys.argv[2] == 'final'; os.makedirs('out', exist_ok=True); reset(sum(map(ord, i)) % 997); g = dict(vars(rd3d)); g.update({k: v for k, v in vars(kit3d).items()}); g['EXP'] = 0.0
t0 = time.time(); src = open(f'sc/{i}.py').read(); exec(compile(src, f'sc/{i}.py', 'exec'), g); assert bpy.context.scene.camera, 'no camera'
t1 = time.time(); out = f'out/{i}.png' if fin else f'out/{i}-p.png'
with open('render.lock', 'w') as L:
    fcntl.flock(L, fcntl.LOCK_EX); t2 = time.time(); render(out, *((960, 600, 28) if fin else (480, 300, 8)), exposure=g['EXP'], threads=4); t3 = time.time()
if fin:
    from PIL import Image; Image.open(out).convert('RGB').save(f'out/{i}.webp' if i.startswith('era-') else f'../../public/img/leyes/{i}.webp', quality=80, method=6)
print(f'OK {out} build {t1-t0:.0f}s wait {t2-t1:.0f}s render {t3-t2:.0f}s')
