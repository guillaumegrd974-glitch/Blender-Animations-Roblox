# Découpe le script long en un fichier par chapitre (format attendu par align.py) : python3 split.py script.md dossier
import re,sys
t=open(sys.argv[1]).read().split('## Texte à coller dans ElevenLabs')[1].split('\n---')[0]
for n,b in re.findall(r'### CHAPITRE (\d+)[^\n]*\n(.*?)(?=\n### |\Z)',t,re.S): open(f'{sys.argv[2]}/ch{n}.md','w').write('## Texte à coller dans ElevenLabs\n'+b.strip()+'\n## Plan\n')
