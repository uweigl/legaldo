# The voice of the museum's audio guide: every text of config/law-walk-guide.js, spoken sentence by sentence by a computer
# voice (Chatterbox Multilingual, MIT; its tone comes from another computer voice, never from a person; English is that voice, Kokoro, itself), heard again by
# speech recognition and repeated when a word is wrong. Writes public/audio/camino/<lang>-<key>.mp3 and, per sentence,
# when it starts: config/law-walk-voice.json (its `text` is what was spoken: the test compares it with the config).
#   voz.py <folder for takes> <part/of> [lang…]    records what is missing or changed;  voz.py <folder> pack [partial]    writes the files
import json, os, re, subprocess, sys, time, unicodedata, difflib, hashlib
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); TAKES = sys.argv[1]; os.makedirs(TAKES, exist_ok=True)
G = json.loads(subprocess.check_output(['node', '-e', "const G=require('./config/law-walk-guide');const o=[['hall',G.hall]];for(const k in G.rooms){o.push([k+'-0',G.rooms[k].say]);G.rooms[k].stops.forEach((s,i)=>o.push([k+'-'+(i+1),s.say]))}o.push(['end',G.end]);console.log(JSON.stringify(o))"], cwd=R))
LANGS = ('es', 'en', 'de'); GAP = .42
def cut(t):   # sentences; "6. November" is not the end of one, and very short ones stay with the next
    parts, out = re.split(r'(?<=[.!?])(?<!\d\.)\s+(?=[A-ZÁÉÍÓÚÑÄÖÜ¿¡])', t), []
    for q in parts:
        if out and len(out[-1]) < 28: out[-1] += ' ' + q
        else: out.append(q)
    if len(out) > 1 and len(out[-1]) < 18: out[-2:] = [out[-2] + ' ' + out[-1]]
    return out
# the voice reads "ll" as a plain l and "ge" as "gue": it gets them as they sound in Santo Domingo; the captions keep the spelling
sounds = lambda t: re.sub('G(?=[eiéí])', 'J', re.sub('g(?=[eiéí])', 'j', t.replace('ll', 'y').replace('Ll', 'Y')))
def speak(t, l):   # numbers as they are said
    from num2words import num2words as n
    if l == 'es': t = re.sub(r'\b1 de (?=enero|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)', 'primero de ', t); return sounds(re.sub(r'\d+', lambda m: n(int(m[0]), lang='es'), t))
    if l == 'en': t = re.sub(r'\b(\d{1,2}) (?=(January|February|March|April|May|June|July|August|September|October|November|December))', lambda m: 'the ' + n(int(m[1]), to='ordinal') + ' of ', t); return re.sub(r'\d+', lambda m: n(int(m[0]), to='year' if len(m[0]) == 4 else 'cardinal'), t)
    t = re.sub(r'\b(\d{1,2})\. (?=\w)', lambda m: n(int(m[1]), to='ordinal', lang='de') + 'n ', t); return re.sub(r'\d+', lambda m: n(int(m[0]), to='year' if len(m[0]) == 4 else 'cardinal', lang='de'), t)
name = lambda l, q: l + '-' + hashlib.sha1(q.encode()).hexdigest()[:12]
if sys.argv[2] == 'pack':
    import numpy as np, soundfile as sf
    out, A = {}, R + '/public/audio/camino'; os.makedirs(A, exist_ok=True)
    for key, t in G:
        for l in LANGS:
            if 'partial' in sys.argv and not all(os.path.exists(TAKES + '/' + name(l, q) + '.wav') for q in cut(t[l])): continue
            xs, marks, at = [], [], .12; xs.append(np.zeros(int(.12 * 24000)))
            for q in cut(t[l]):
                x, sr = sf.read(TAKES + '/' + name(l, q) + '.wav'); assert sr == 24000; e = np.abs(x); w = 480; k = np.convolve(e, np.ones(w) / w, 'same') > .006; i = np.flatnonzero(k); x = x[max(0, i[0] - 1200):i[-1] + 2400].copy(); f = 360; x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f)
                v = x[np.abs(x) > .02]; x = x * (.075 / np.sqrt((v ** 2).mean())); marks.append([round(at, 2), q]); xs += [x, np.zeros(int(GAP * 24000))]; at += len(x) / 24000 + GAP
            y = np.concatenate(xs); y = np.tanh(y * 1.15 / .9) * .9; sf.write(TAKES + '/_p.wav', y, 24000); subprocess.check_call(['ffmpeg', '-y', '-v', 'error', '-i', TAKES + '/_p.wav', '-af', 'highpass=f=70', '-c:a', 'libmp3lame', '-b:a', '48k', '-map_metadata', '-1', '-write_xing', '1', f'{A}/{l}-{key}.mp3'])
            out.setdefault(key, {})[l] = dict(sec=round(len(y) / 24000, 1), at=[m[0] for m in marks], text=[m[1] for m in marks])
    open(R + '/config/law-walk-voice.json', 'w').write(json.dumps(out, ensure_ascii=False, indent=0) + '\n'); print(len(out), 'texts,', round(sum(v[l]['sec'] for v in out.values() for l in v) / 60, 1), 'minutes'); sys.exit()
import torch, torchaudio as ta
torch.set_num_threads(2); from chatterbox.mtl_tts import ChatterboxMultilingualTTS; from faster_whisper import WhisperModel
import functools
part, of = map(int, sys.argv[2].split('/')); m = ChatterboxMultilingualTTS.from_pretrained(device='cpu'); torch.ao.quantization.quantize_dynamic(m.t3.tfmr, {torch.nn.Linear}, dtype=torch.qint8, inplace=True); torch.ao.quantization.quantize_dynamic(m.s3gen.flow, {torch.nn.Linear}, dtype=torch.qint8, inplace=True); w = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=2)
m.s3gen.inference = functools.partial(m.s3gen.inference, n_cfm_timesteps=7)   # the same voice to the ear, a third faster than 10
P = dict(es='k_em_santa.wav', de='k_em_santa.wav', en='k_am_michael.wav'); V = os.environ['VOICES']
def capped(q):   # now and then the voice does not find the end: no more sound than the words can need (25 pieces a second)
    m.t3.inference = functools.partial(T3, max_new_tokens=int(len(q) / 8 * 25 + 40)); return m.generate
T3 = lambda *a, max_new_tokens=0, _i=type(m.t3).inference, **k: _i(m.t3, *a, max_new_tokens=max_new_tokens, **k)
SAY = {'San Cristóbal': 'sˌɑn kɹistˈoʊbəl', 'Cádiz': 'kˈɑdis', 'Pedro Santana': 'pˈeɪdɹoʊ sɑntˈɑnə', 'Trujillo': 'tɹuhˈijoʊ', 'Juan Bosch': 'hwˈɑn bˈɔʃ', 'Infotep': 'ˈɪnfoʊtˌɛp', 'Pro Consumidor': 'pɹˌoʊ kɑnsumidˈɔɹ'}
def kokoro(q):   # English: the same tone straight from its own computer voice (Kokoro, Apache 2.0), clear at the first try
    global K
    if not K:
        from kokoro import KPipeline
        K = KPipeline(lang_code='a', repo_id='hexgrad/Kokoro-82M')
    for a, b in SAY.items(): q = q.replace(a, f'[{a}](/{b}/)')
    return torch.cat([torch.as_tensor(y[2]) for y in K(q, voice='am_michael', speed=.93)])[None]
K = None
def breath(say, l, k):   # a long sentence that came out wrong is said in two breaths, at the comma nearest its middle
    if l == 'de': say = re.sub(r'(hundert|tausend)(?=\w)', r'\1 ', say)   # a year written as one long word comes out garbled
    at = [i.end() for i in re.finditer(r'[,:;.] ', say) if 25 < i.end() < len(say) - 25] if k and len(say) > 90 else []; one = lambda q: kokoro(q) if l == 'en' else capped(q)(q, language_id=l, exaggeration=.5, cfg_weight=.4 if l != 'de' else .25)
    if not at: return one(say)
    c = min(at, key=lambda i: abs(i - len(say) / 2)); ps = []
    for q in (say[:c].strip(), say[c:].strip()):
        y = one(q); i = torch.nonzero(y[0].abs() > .01)[:, 0]; ps += [y[:, max(0, int(i[0]) - 1200):int(i[-1]) + 1900], torch.zeros(1, int(.12 * m.sr))]
    return torch.cat(ps[:-1], 1)
norm = lambda s: ' '.join(re.findall(r'[a-z0-9ñ]+', unicodedata.normalize('NFD', s.lower().replace('ñ', '~')).encode('ascii', 'ignore').decode().replace('~', 'ñ')))
figures = lambda q, h, l: all(' ' + norm(speak(n, l)) in ' ' + norm(speak(re.sub(r'(?<=\d)[.,](?=\d{3}\b)', '', h), l)) for n in re.findall(r'\d+', q))
made = 0
for l in sys.argv[3:] or LANGS:
    todo = [q for _, t in G for q in cut(t[l])]; m.prepare_conditionals(V + '/' + P[l], exaggeration=.5)
    for i, q in enumerate(todo):
        if i % of != part: continue
        f = TAKES + '/' + name(l, q); say = speak(q, l); best = None; t0 = time.time()
        if os.path.exists(f + '.wav'): continue
        if made >= (200 if l == "en" else 25): sys.exit(3)   # its memory only grows: call it again until it says ALL-DONE
        for k in range(6):
            torch.manual_seed(512 + k * 31); x = breath(say, l, k); tmp = TAKES + f'/_{part}.wav'; ta.save(tmp, x, m.sr); sec = x.shape[-1] / m.sr
            seg, _ = w.transcribe(tmp, language=l, beam_size=2); hear = ' '.join(s.text.strip() for s in seg); h = norm(speak(hear.replace(',000', '000').replace('.000', '000'), l)); r = difflib.SequenceMatcher(None, h, norm(say), autojunk=False).ratio(); pace = len(say) / sec
            r2 = r - (.1 if pace < 8 or pace > 24 else 0)   # a long silence or a swallowed end
            if not figures(q, hear, l): r2 -= .06   # a wrong year is the worst mistake of all
            if not best or r2 > best[0]: best = (r2, x, hear, pace)
            if r2 > (.965, .955, .945)[min(k, 2)] or l == 'en': break
        ta.save(f + '.wav', best[1], m.sr); made += 1; print(l, f'{i}/{len(todo)}', round(best[0], 3), f'{best[1].shape[-1] / m.sr:.1f}s take{k + 1} pace{best[3]:.0f} {time.time() - t0:.0f}s', name(l, q), '|', best[2], '|', say if best[0] < .985 else '', flush=True)
print('ALL-DONE')
