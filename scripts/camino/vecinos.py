# The neighbours of the museum say their line aloud (config/law-walk-vida.js): several computer voices, never a real
# person's (Kokoro, Apache 2.0; German: Chatterbox, MIT, taking its tone from a Kokoro voice). Heard again by speech
# recognition. Writes public/audio/camino/v/<lang>-<key>.mp3 and config/law-walk-vecinos.json with the words spoken.
#   vecinos.py <folder for takes> [lang…]      only what is new or changed; the animals keep their own sounds
import difflib, hashlib, json, os, re, subprocess, sys, unicodedata
import numpy as np, soundfile as sf, torch
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); T = sys.argv[1]; os.makedirs(T, exist_ok=True); torch.set_num_threads(2)
W = json.loads(subprocess.check_output(['node', '-p', "JSON.stringify(require('./config/law-walk-vida'))"], cwd=R)); OUT, IDX = R + '/public/audio/camino/v', R + '/config/law-walk-vecinos.json'; os.makedirs(OUT, exist_ok=True)
# who speaks: woman, man, old (woman or man), child
WHO = dict(noches='w', marchanta='w2', barrer='w', maestra='w2', colmado='w', abuela='ow', puertas='w2', museo='w', buenosdias='w2', brinca='c', chichigua='c2', trucano='c', escuela='c2', gol='c2', juega='c', leer='c2', abuelo='om', descanso='om', tinta='om', velada='m2', siembra='m', sereno='m2', bandera='m', muelle='m2', bote='m', pesca='m2', buenas='w', conuco='m', son='m2', pared='m', mezcla='m2', plano='m', capicua='m2', rampa='m', tribunal='m2', vista='m', baile='m2')
# voice, tempo of the reading, then how much higher and quicker it is played (a child, an old person)
V = dict(es=dict(w=('ef_dora', .95, 1), w2=('ef_dora', 1, 1.07), ow=('ef_dora', .92, .93), c=('ef_dora', .82, 1.26), c2=('ef_dora', .84, 1.19), m=('em_alex', .95, 1), m2=('em_santa', 1, 1.05), om=('em_santa', .92, .93)),
         en=dict(w=('af_heart', .95, 1), w2=('af_bella', .95, 1.02), ow=('af_heart', .9, .93), c=('af_heart', .84, 1.22), c2=('af_bella', .84, 1.18), m=('am_michael', 1, 1.07), m2=('am_michael', .92, .97), om=('am_michael', .84, .89)))
V['de'] = dict(w=('ef_dora', 1, 1), w2=('af_heart', 1, 1.03), ow=('ef_dora', 1, .94), c=('af_heart', 1, 1.22), c2=('ef_dora', 1, 1.18), m=('em_alex', 1, 1), m2=('em_santa', 1, 1.03), om=('em_alex', 1, .93))
READ = 'The morning was calm and bright, and the whole street smelled of fresh coffee. We walked slowly down to the harbour and looked at the boats.'
LEE = 'La mañana estaba tranquila y clara, y toda la calle olía a café recién colado. Bajamos despacio al muelle a mirar los botes.'
K = {}
def kokoro(q, voice, speed):
    from kokoro import KPipeline
    c = voice[0]; K.setdefault(c, None) or K.update({c: KPipeline(lang_code=c, repo_id='hexgrad/Kokoro-82M')}); return torch.cat([torch.as_tensor(y[2]) for y in K[c](q, voice=voice, speed=speed)]).numpy()
M = None
def german(q, voice, seed):
    global M
    if not M:
        from chatterbox.mtl_tts import ChatterboxMultilingualTTS
        M = ChatterboxMultilingualTTS.from_pretrained(device='cpu')
    p = f'{T}/k_{voice}.wav'
    if not os.path.exists(p): sf.write(p, kokoro(LEE if voice[0] == 'e' else READ, voice, .95), 24000)
    torch.manual_seed(77 + seed * 13); return M.generate(q, language_id='de', audio_prompt_path=p, exaggeration=.6, cfg_weight=.3)[0].numpy()
norm = lambda s: ' '.join(re.findall(r'[a-z]+', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode()))
from faster_whisper import WhisperModel
w = WhisperModel('small', compute_type='int8', cpu_threads=2); idx = json.load(open(IDX)) if os.path.exists(IDX) else {}
for l in sys.argv[2:] or ('es', 'en', 'de'):
    for k, who in WHO.items():
        q = W[k][l]; f = f'{OUT}/{l}-{k}.mp3'; v, tempo, up = V[l][who]
        if os.path.exists(f) and idx.get(k, {}).get(l) == q: continue
        best = None; say = q.replace('Capicúa! That', 'Cappy coo ah! That') if l == 'en' else q.replace('Capicúa', 'Kapikua') if l == 'de' else q
        for n in range(5 if l == 'de' else 2):
            x = german(say, v, n) if l == 'de' else kokoro(say, v, tempo * (1 - n * .06)); sf.write(T + '/_v.wav', x, 24000); h = ' '.join(s.text.strip() for s in w.transcribe(T + '/_v.wav', language=l, beam_size=2)[0]); r = difflib.SequenceMatcher(None, norm(h), norm(say), autojunk=False).ratio(); pace = len(say) / (len(x) / 24000)
            if pace < 5 or pace > 26: r -= .15
            if not best or r > best[0]: best = (r, x, h)
            if r > .93: break
        r, x, h = best; e = np.convolve(np.abs(x), np.ones(480) / 480, 'same') > .006; i = np.flatnonzero(e); x = x[max(0, i[0] - 900):i[-1] + 2600]; g = x[np.abs(x) > .02]; x = np.tanh(x * (.085 / np.sqrt((g ** 2).mean())) / .9) * .9; x[-1200:] *= np.linspace(1, 0, 1200); sf.write(T + '/_w.wav', x, round(24000 * up))
        subprocess.check_call(['ffmpeg', '-y', '-v', 'error', '-i', T + '/_w.wav', '-af', 'highpass=f=80', '-ar', '24000', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '48k', '-map_metadata', '-1', f]); idx.setdefault(k, {})[l] = q; json.dump(idx, open(IDX, 'w'), ensure_ascii=False, indent=0, sort_keys=True); print(l, k, who, round(r, 2), '|', h, '|', q, flush=True)
print('ALL-DONE')
