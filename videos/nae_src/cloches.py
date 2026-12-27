# Piste des sons de cloche, calée sur les mots : python3 cloches.py words.json durée cloches.wav
import sys, json, re, unicodedata, wave
import numpy as np
W = json.load(open(sys.argv[1])); D = float(sys.argv[2]); SR = 44100; out = np.zeros(int(D * SR) + SR * 6)
norm = lambda s: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', s.lower()))
txt = ''; pos = []
for w in W:
    n = norm(w['w']); txt += n; pos += [w['s']] * len(n)
def at(phrase, nth=0):
    k = -1
    for _ in range(nth + 1):
        k = txt.find(norm(phrase), k + 1)
        assert k >= 0, phrase
    return pos[k]
def cloche(t, f=330, vol=1.0, dur=4.0, loin=0.0):
    n = int(dur * SR); x = np.arange(n) / SR; s = np.zeros(n)
    for r, a, d in [(0.5, .5, 3.2), (1, 1, 2.4), (1.19, .7, 1.9), (1.5, .45, 1.5), (2, .8, 1.2), (2.51, .35, .7), (3.01, .3, .5), (4.1, .2, .3), (5.4, .12, .18)]:
        s += a * (1 - loin * min(1, r / 5)) * np.exp(-x / d) * np.sin(2 * np.pi * f * r * x)
    s *= np.minimum(1, x / (0.002 + loin * 0.03)) * np.minimum(1, (dur - x) / 0.5)
    i = int(max(0, t) * SR); m = min(n, len(out) - i); out[i:i + m] += vol * s[:m] / 4.4
cloche(at('sonne cette cloche'), 330, .55, 2.6)
t = at('elle a sonné'); [cloche(t + k * .5, 330, .5, 2.2) for k in range(2)]
t = pos[txt.index('ellesonne') + 4]
[cloche(t + k * .42, 370, .85, 2.6) for k in range(4)]
t = at('Au loin'); [cloche(t + k * .75, 370, .28 - k * .07, 3, .7) for k in range(3)]
t = at('une autre cloche'); [cloche(t - .9 + k * .9, 247, .4 + k * .08, 4, .4) for k in range(3)]
out = np.clip(out[:int(D * SR)], -1, 1)
w = wave.open(sys.argv[3], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype('<i2').tobytes()); w.close()
i = at('plus rien'); j = at("Et d'un coup"); print(f'{i:.2f} {j:.2f}')
