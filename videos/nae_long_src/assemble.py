# Assemble les voix des chapitres reçus : python3 assemble.py dossier_voix sortie_dossier
# dossier_voix/chN.mp3 -> voix.wav (blancs pour le titre et les cartons), words.json (mots + chapitre), cards.json
import json,sys,os,subprocess,re
V,O=sys.argv[1:3]; TITLE=2.9; CARD=2.4; TAIL=1.1
NAMES={1:'LE MENSONGE',2:'LA CORDE',3:"L’AUTRE CLOCHE",4:'LA NUIT DES 41',5:'TROIS COUPS',6:'LES NOMS',7:'CENT VOIX',8:'CEUX QUI RESTENT'}
sr=44100; pcm=bytearray(); words=[]; cards=[]; chapters=[]
T=lambda: len(pcm)/2/sr
def sil(d): pcm.extend(b'\0\0'*int(d*sr))
for n in range(1,9):
    f=f'{V}/ch{n}.mp3'
    if not os.path.exists(f): break
    subprocess.run([sys.executable,'align.py',f'audio_txt/ch{n}.md',f,f'/tmp/w/ch{n}.json'],check=True,stdout=subprocess.DEVNULL)
    w=json.load(open(f'/tmp/w/ch{n}.json'))
    raw=subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-af','loudnorm=I=-16:TP=-1.5:LRA=11','-ar',str(sr),'-ac','1','-f','s16le','-'],capture_output=True,check=True).stdout
    if n>1: cards.append({'t':T(),'n':n,'name':NAMES[n]}); sil(CARD)
    start=T(); cut=None
    if n==1: # titre du film après l'accroche
        i=next(i for i,x in enumerate(w) if x['w'].startswith('mensonge')); cut=(w[i]['e']+w[i+1]['s'])/2
        k=int(cut*sr)*2; pcm+=raw[:k]; cards.append({'t':T()+.12,'n':0,'name':'title'}); sil(TITLE); pcm+=raw[k:]
    else: pcm+=raw
    for x in w:
        o=start+(TITLE if cut and x['s']>=cut else 0); words.append({'w':x['w'],'s':round(x['s']+o,2),'e':round(x['e']+o,2),'c':n})
    sil(TAIL); chapters.append({'n':n,'t':cards[-1]['t'] if n>1 else 0,'voice':start,'end':T()})
if chapters[-1]['n']==8: cards.append({'t':T()-.5,'n':99,'name':'suite'}); sil(2.6) # carton de fin
json.dump(words,open('words.json','w'),ensure_ascii=False); json.dump({'cards':cards,'chapters':chapters,'end':T()},open('cards.json','w'),ensure_ascii=False)
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','s16le','-ar',str(sr),'-ac','1','-i','-',f'{O}/voix.wav'],input=bytes(pcm),check=True)
print(json.dumps({'cards':cards,'chapters':chapters}),'fin',T())
