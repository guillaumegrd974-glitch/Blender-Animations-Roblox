# Minutage provisoire (sans voix) pour préparer les plans : python3 estimate.py script.md durée words.json
import re,sys,json
script,dur,out=sys.argv[1],float(sys.argv[2]),sys.argv[3]
t=open(script).read().split('## Texte à coller dans ElevenLabs')[1].split('## Plan')[0]
ws=t.replace('«','').replace('»','').replace('...','…').split()
syl=lambda w:max(0 if not re.search(r'\w',w) else 1,len(re.findall(r'[aeiouyàâäéèêëîïôöùûüœ]+',re.sub(r'e[.,…]*$','',w.lower()))))
pause=lambda w:2.2 if w[-1] in '.?!…:' else 1.0 if w[-1]==',' else 0
k=dur/sum(syl(w)+pause(w) for w in ws); x=0; R=[]
for w in ws: d=syl(w)*k; R.append({'w':w,'s':round(x,2),'e':round(x+d,2)}); x+=d+pause(w)*k
json.dump(R,open(out,'w'),ensure_ascii=False); print(len(R),'mots',round(x,1),'s')
