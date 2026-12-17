# usage: gen_times2.py words2.json|FAKE offset out.js
import json,sys
src,off,out=sys.argv[1],float(sys.argv[2]),sys.argv[3]
if src=='FAKE': T=[i*0.238 for i in range(433)]; end=433*0.238+1.5
else:
    w=json.load(open(src)); T=[x['s'] for x in w]; end=w[-1]['e']+2.5
open(out,'w').write('// généré par gen_times2.py : instant (s) du début de chaque mot de la partie 2\nexport const T2 = '+json.dumps([round(off+t,3) for t in T])+';\nexport const END2 = '+str(round(off+end,2))+';\n')
