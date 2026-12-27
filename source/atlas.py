import cv2,numpy as np,json,os,base64,sys
R=os.path.expanduser('./')
Q=int(sys.argv[1]) if len(sys.argv)>1 else 80
trk=json.load(open(R+'trk.json')); H=140.; HW,TOP,BOT=.62,1.52,.08
CW,CH=int(2*HW*H),int((TOP+BOT)*H); TS=2048; COLS=TS//CW; ROWS=TS//CH
SC={'house':.93,'park':.83,'stad':1.0}   # how tall he stands in each shot, against the first measurement
LEAPS={'park':[[1192,1198,1206],[1227,1233,1240],[1262,1268,1277],[1299,1304,1313]],'stad':[[431,434,439],[463,467,471],[495,499,503],[527,531,536],[561,564,569],[593,596,602]],'house':[]}
LIFT={'park':.42,'stad':.42,'house':0}; BASE={'house':1.12,'park':1.12,'stad':1.12}
SKIP={'house':[(599,604),(640,646),(674,680)],'park':[(1236,1239)],'stad':[]}
sheets=[]; cur=None; n=0; meta={'H':H,'cw':CW,'ch':CH,'gy':round(TOP*H,1),'cols':COLS,'per':COLS*ROWS,'clips':{}}
def crop(im,kx,g,sH):
    s=H/sH; hw=HW*sH; x0=min(max(kx-hw,2),492-2-2*hw); y0=g-TOP*sH
    A=np.float32([[1/s,0,x0+.5/s-.5],[0,1/s,y0+.5/s-.5]]); src=cv2.GaussianBlur(im,(0,0),.35/s) if s<1 else im
    return cv2.warpAffine(src,A,(CW,CH),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE),(kx-x0)*s,y0,x0
def put(c):
    global cur,n
    k=n%(COLS*ROWS)
    if k==0: cur=np.zeros((TS,TS),np.uint8); sheets.append(cur)
    cur[(k//COLS)*CH:(k//COLS+1)*CH,(k%COLS)*CW:(k%COLS+1)*CW]=c; n+=1
for k in ('house','park','stad'):
    t=json.load(open(R+f'old/trk_{k}.json')); m=trk[k]; a=t['a']; best={}
    for i,o in zip(m['i'],m['old']):
        j=int(round(o))-a; e=abs(o-a-j)
        if j not in best or e<best[j][0]: best[j]=(e,i)
    f0=n; F=[];CX=[];TP=[];_=0
    for j in sorted(best):
        f=a+j
        im=cv2.imread(R+f'f/{k}/{best[j][1]:04d}.png',0); c,cx,y0,x0=crop(im,.961*t['kx'][j]-.39,.939*t['g'][j]+.65,t['H']*.939*SC[k])
        if any(u<=f<=v for u,v in SKIP[k]) or abs(cx-CW/2)>.3*H: continue
        put(c)
        l=0
        for u,v,w in LEAPS[k]:
            if u-2<=f<=w+1: l=max(l,np.sin(np.pi*np.clip((f-u+2)/(w-u+3),0,1)))
        lim=TOP-.02
        if y0<1: lim=min(lim,TOP+(y0-1)*(H/(t['H']*.939*SC[k]))/H)
        F.append(f-a);CX.append(round(float(cx),1));TP.append(round(float(min(lim,BASE[k]+LIFT[k]*l**.8)),2))
    meta['clips'][k]={'o':f0,'n':n-f0,'f':F,'x':CX,'t':TP,'l':[[min(range(len(F)),key=lambda i:abs(F[i]-(q-a))) for q in L] for L in LEAPS[k]]}
# standing still, and off the mark. Hand-read centres.
room=-n%(COLS*ROWS); f0=n
S=list(range(6,66,2)); 
for i in S: put(crop(cv2.imread(R+f'f/stand/{i:04d}.png',0),236+(-3 if i<80 else 0),301,214)[0])
meta['clips']['stand']={'o':f0,'n':n-f0,'x':[CW/2]*(n-f0),'f':list(range(n-f0)),'t':[1.12]*(n-f0),'l':[]}
print('run frames',n,'sheets',len(sheets),'free',-n%(COLS*ROWS),CW,CH,COLS,ROWS)
meta['runSheets']=len(sheets)
# the ending
BW,BH=368,276; bc,br=TS//BW,TS//BH; meta.update(bw=BW,bh=BH,bcols=bc,bper=bc*br,big={}); m2=0
for name,d,fr,box in (('jump','jump',range(54,82),(48,72,368,276)),('legs','legs',range(19,60),(20,14,456,342)),('face','face2',range(9,61,2),(120,0,288,216))):
    f0=m2
    for i in fr:
        im=cv2.imread(R+f'f/{d}/{i:04d}.png',0); x,y,w,h=box; c=im[y:y+h,x:x+w]; 
        if (w,h)!=(BW,BH): c=cv2.resize(c,(BW,BH),interpolation=cv2.INTER_AREA if w>BW else cv2.INTER_CUBIC)
        k=m2%(bc*br)
        if k==0: cur=np.zeros((TS,TS),np.uint8); sheets.append(cur)
        cur[(k//bc)*BH:(k//bc+1)*BH,(k%bc)*BW:(k%bc+1)*BW]=c; m2+=1
    meta['big'][name]=[f0,m2-f0]
enc=[]
for i,s in enumerate(sheets):
    q=Q if i<meta['runSheets'] else Q+8
    ok,b=cv2.imencode('.webp',cv2.cvtColor(s,cv2.COLOR_GRAY2BGR),[cv2.IMWRITE_WEBP_QUALITY,q]); enc.append(b.tobytes()); cv2.imwrite(R+f't/sh{i}.jpg',cv2.resize(s,(1024,1024),interpolation=cv2.INTER_AREA))
print([len(e)//1024 for e in enc],'KB total',sum(map(len,enc))//1024)
json.dump(meta,open(R+'meta.json','w'),separators=(',',':')); json.dump([base64.b64encode(e).decode() for e in enc],open(R+'sheets.json','w'))
