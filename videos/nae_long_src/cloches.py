# Sons de cloche calés sur les mots : python3 cloches.py cloches.wav  -> affiche début et fin du silence de la musique
import sys, json, re, unicodedata, wave
import numpy as np
W = json.load(open('words.json')); K = json.load(open('cards.json')); D = K['end']; SR = 44100; out = np.zeros(int(D * SR) + SR * 6)
norm = lambda s: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', s.lower()))
idx = {}
for w in W:
    t, p = idx.setdefault(w['c'], ['', []]); n = norm(w['w']); idx[w['c']][0] += n; p += [w['s']] * len(n)
def at(c, phrase):
    k = idx[c][0].find(norm(phrase)); assert k >= 0, (c, phrase); return idx[c][1][k]
def cloche(t, f=330, vol=1.0, dur=4.0, loin=0.0):
    n = int(dur * SR); x = np.arange(n) / SR; s = np.zeros(n)
    for r, a, d in [(0.5, .5, 3.2), (1, 1, 2.4), (1.19, .7, 1.9), (1.5, .45, 1.5), (2, .8, 1.2), (2.51, .35, .7), (3.01, .3, .5), (4.1, .2, .3), (5.4, .12, .18)]:
        s += a * (1 - loin * min(1, r / 5)) * np.exp(-x / d) * np.sin(2 * np.pi * f * r * x)
    s *= np.minimum(1, x / (0.002 + loin * 0.03)) * np.minimum(1, (dur - x) / 0.5)
    i = int(max(0, t) * SR); m = min(n, len(out) - i); out[i:i + m] += vol * s[:m] / 4.4
A, B = 370, 247  # cloche de Naé (appel), cloche de la mère (réponse)
for k in K['cards']:
    if k['n'] == 0: cloche(k['t'] + .25, A, .8, 3); cloche(k['t'] + 1.15, B, .8, 3)
    else: cloche(k['t'] + .1, B if k['n'] in (3, 99) else A, .7, 3)
ch = {c['n'] for c in K['chapters']}
if 1 in ch: cloche(at(1, 'sonné la mort'), 330, .5, 2.6); cloche(at(1, 'un seul coup') + .36, A, .7, 2.6); cloche(at(1, 'Dehors'), B, .3, 3, .7)
if 2 in ch:
    cloche(at(2, "qu'il entend"), B, .28, 3, .7); cloche(at(2, 'Si elle sonne') + .3, A, .4, 2.4)
    t = at(2, 'et elle sonne') + .3; [cloche(t + k * .42, A, .85, 2.6) for k in range(3)]
if 3 in ch:
    [cloche(at(3, 'Cinquante') + k * .55, A, .28, 2) for k in range(5)]
    for p in ("tant qu'elle sonne", 'tant que la cloche', 'Alors elle sonne', 'et elle sonne'): cloche(at(3, p), A, .4, 2.2)
    cloche(at(3, 'très loin'), B, .35, 3.5, .6); cloche(at(3, 'une autre cloche') + .1, B, .5, 4, .3)
    for p in ('Un coup', 'Puis deux', 'Puis trois'): cloche(at(3, p) - .04, B, .7, 4.5, .15)
    t = at(3, 'Et au bout'); [cloche(t + k * 1.6, B, .22, 3.5, .4) for k in range(5)]
    t = at(3, 'Et elle continue'); [cloche(t + k * .8, B, .4 - k * .08, 3.5, .3) for k in range(3)]
def porte(t, vol=1.0): # coup sourd contre le bois
    n = int(.6 * SR); x = np.arange(n) / SR; s = (np.sin(2 * np.pi * (70 + 60 * np.exp(-x * 40)) * x) * np.exp(-x * 14) + .5 * np.sin(2 * np.pi * 185 * x) * np.exp(-x * 32) + .25 * np.random.RandomState(1).randn(n) * np.exp(-x * 90))
    i = int(max(0, t) * SR); out[i:i + n] += vol * .55 * s
if 4 in ch:
    cloche(at(4, 'Et ces deux cloches'), A, .4, 2.6); cloche(at(4, 'Et ces deux cloches') + .5, B, .4, 2.6)
    cloche(at(4, 'Une pour appeler'), A, .55, 3); cloche(at(4, 'Une pour répondre'), B, .55, 3)
    cloche(at(4, 'est revenu au son'), A, .4, 2.6); cloche(at(4, 'Au matin'), B, .16, 3, .8)
if 5 in ch:
    cloche(at(5, 'Ils suivent les'), B, .3, 3, .4); t = at(5, 'et elle a sonné'); [cloche(t + k * .5, B, .5, 2.4) for k in range(3)]
    t = at(5, 'on a frappé'); u = at(5, 'Trois coups'); v = at(5, 'Trois coups. Tout'); porte(u - .02, .8); porte(at(5, 'coups. Tout'), .8); porte(at(5, 'doucement'), .7)
    for p in ('Depuis, chaque nuit', 'Chaque nuit, elle les', 'Et chaque nuit, les vieux'): cloche(at(5, p), B, .32, 3, .4)
if 6 in ch: cloche(at(6, 'Au même moment'), B, .3, 3, .3); cloche(at(6, "Elle n'a pas oublié"), B, .45, 3, .1); cloche(at(6, 'Elle retourne la'), A, .15, 2, .3)
if 7 in ch:
    t = at(7, 'Et la cloche de sa'); [cloche(t + k * .55, B, .4 - k * .12, 2.4, .2) for k in range(3)]
    t = at(7, 'Il pense aux'); [porte(t + .1 + k * .4, .7) for k in range(3)]; cloche(at(7, 'lâche sa cloche') + .5, B, .5, 2.4)
if 8 in ch:
    cloche(at(8, 'Alors chaque soir') + .3, A, .5, 3); cloche(at(8, 'Et Naé lui répond'), B, .45, 3)
    cloche(at(8, 'Une cloche pour appeler'), A, .5, 3); cloche(at(8, 'Une cloche pour répondre'), B, .5, 3)
    cloche(at(8, 'Solenne a sonné'), A, .6, 3); cloche(at(8, 'Naé a répondu'), B, .6, 3)
    t = at(8, 'une troisième cloche'); cloche(t, 165, .75, 5, .35); cloche(t + 1.7, 165, .5, 5, .5)
    for k in K['cards']:
        if k['n'] == 99: cloche(k['t'] + 1.0, 165, .5, 4, .4)
out = np.clip(out[:int(D * SR)], -1, 1)
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype('<i2').tobytes()); w.close()
print(f"{at(3, 'Et le silence'):.2f} {at(3, 'une autre cloche'):.2f}" if 3 in ch else '-2 -1')
