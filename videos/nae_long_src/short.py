# Version Short d'un chapitre : python3 short.py N chN.mp3 dossier  -> copie du code + words.json, cards.json, voix.wav (voix x1.15)
import json,sys,os,shutil,subprocess
n,mp3,O=int(sys.argv[1]),sys.argv[2],sys.argv[3]; SP=1.15; SUITE=1.5
os.makedirs(O,exist_ok=True)
for f in os.listdir('.'):
    if f.startswith('.') or f in('words.json','cards.json','audio_txt'): continue
    d=f'{O}/{f}'
    if f=='node_modules':
        if not os.path.exists(d): os.symlink(os.path.realpath(f),d)
    else: shutil.copy(f,d)
v=f'{O}/v.wav'; subprocess.run(['ffmpeg','-loglevel','error','-y','-i',mp3,'-af',f'atempo={SP}','-ar','44100','-ac','1',v],check=True)
subprocess.run([sys.executable,'align.py',f'audio_txt/ch{n}.md',v,f'{O}/w.json'],check=True,stdout=subprocess.DEVNULL)
w=[{**x,'c':n} for x in json.load(open(f'{O}/w.json'))]; t=w[-1]['e']+.35; end=round(t+SUITE,2)
json.dump(w,open(f'{O}/words.json','w'),ensure_ascii=False)
INTRO={3:['Naé est sortie dans la brume','avec une cloche, pour sauver','son petit frère.'],4:['Dans ce village, le moindre bruit','est interdit. Voici pourquoi.'],5:['Ici, le moindre bruit attire','des monstres. Et ce soir,','une fille est restée dehors.'],6:['Naé vient de retrouver sa mère,','disparue depuis 7 ans.','Elle ne la reconnaît pas.'],7:['Crier leur nom','rend les monstres humains.']}
json.dump({'intro':INTRO.get(n),'cards':[{'t':t,'n':99,'name':'suite'}],'chapters':[{'n':n,'t':0,'voice':0,'end':end}],'end':end},open(f'{O}/cards.json','w'))
os.rename(v,f'{O}/voix.wav'); print('fin',end,'images',int(end*30))
