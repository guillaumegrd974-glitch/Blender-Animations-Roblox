# Aligne le texte connu du script sur la voix, à partir des silences détectés.
import re,sys,json,subprocess
script,audio,out=sys.argv[1:4]
txt=open(script).read().split('## Texte à coller dans ElevenLabs')[1].split('## Plan')[0]
txt=txt.replace('«','').replace('»','').replace('...','…').replace(' .','.')
words=txt.split()
dur=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',audio]))
log=subprocess.run(['ffmpeg','-hide_banner','-i',audio,'-af','silencedetect=noise=-38dB:d=0.14','-f','null','-'],capture_output=True,text=True).stderr
ss=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',log)]; se=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',log)]
sil=[(a,b) for a,b in zip(ss,se) if a>0.05]
lead=se[0] if ss and ss[0]<=0.05 else 0.0
# segments de parole
segs=[];t=lead
for a,b in sil: segs.append((t,a)); t=b
if t<dur-0.05: segs.append((t,dur))
SPECIAL={'FBI':3.0,'L':1.0,'L.':1.0,'Death':1.0,'Note.':1.0,'Ryuk,':1.6,'Ryuk.':1.6,'Ryuk':1.6}
def syl(w):
    if w in SPECIAL: return SPECIAL[w]
    s=re.sub(r"[^a-zàâäéèêëîïôöùûüÿœæ]","",w.lower())
    s=re.sub(r"e$","",s) if len(s)>3 else s
    n=len(re.findall(r"[aeiouyàâäéèêëîïôöùûüÿœæ]+",s))
    return max(1,n)+0.15
W=[syl(w) for w in words]
# phrases
ph=[];cur=[]
for i,w in enumerate(words):
    cur.append(i)
    if re.search(r"[.,:;?!…]$",w): ph.append(cur);cur=[]
if cur: ph.append(cur)
pw=[sum(W[i] for i in p) for p in ph]
speech=sum(b-a for a,b in segs); rate=speech/sum(pw)
n=len(segs); m=len(ph)
import math
INF=1e18
# dp[i][j]: phrases[0:i] couvrent segments[0:j]
dp=[[INF]*(n+1) for _ in range(m+1)]; bk=[[None]*(n+1) for _ in range(m+1)]
dp[0][0]=0
for i in range(m):
    for j in range(n):
        if dp[i][j]>=INF: continue
        for gi in range(1,4):         # 1 à 3 phrases fusionnées
            if i+gi>m: break
            w=sum(pw[i:i+gi])
            for gj in range(1,5):     # 1 à 4 segments
                if j+gj>n: break
                d=sum(b-a for a,b in segs[j:j+gj])
                exp=w*rate
                c=(d-exp)**2/max(exp,0.3)+0.25*(gi-1)+0.35*(gj-1)
                if dp[i][j]+c<dp[i+gi][j+gj]: dp[i+gi][j+gj]=dp[i][j]+c; bk[i+gi][j+gj]=(i,j)
i,j=m,n; spans=[]
while i>0: pi,pj=bk[i][j]; spans.append((pi,i,pj,j)); i,j=pi,pj
spans.reverse()
res=[]
for pi,pe,sj,se_ in spans:
    idx=[k for p in ph[pi:pe] for k in p]; sg=segs[sj:se_]
    tot=sum(W[k] for k in idx); sd=sum(b-a for a,b in sg)
    def at(x):  # temps de parole x -> temps réel
        for a,b in sg:
            if x<=b-a+1e-9: return a+x
            x-=b-a
        return sg[-1][1]
    acc=0
    for k in idx:
        s=at(acc/tot*sd); acc+=W[k]; e=at(acc/tot*sd-1e-6)
        res.append({"w":words[k],"s":round(s,2),"e":round(e,2)})
json.dump(res,open(out,'w'),ensure_ascii=False)
print("segments",n,"phrases",m,"cost",round(dp[m][n],2),"rate",round(rate,3))
for pi,pe,sj,se_ in spans: print(f"{segs[sj][0]:6.2f}-{segs[se_-1][1]:6.2f} [{se_-sj}] "," ".join(words[k] for p in ph[pi:pe] for k in p))
