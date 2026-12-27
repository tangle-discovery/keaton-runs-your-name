import cv2,numpy as np,json,glob,os
R=os.path.expanduser('./')
cv2.setNumThreads(3); out={}
for name,d in (('house','jf'),('park','jf'),('stad','hf')):
    t=json.load(open(R+f'old/trk_{name}.json')); a=t['a']; n=len(t['kx'])
    old=[cv2.imread(R+f'old/{d}/{a+i:04d}.png',0) for i in range(n)]
    new=[cv2.imread(f,0) for f in sorted(glob.glob(R+f'f/{name}/*.png'))]
    # affine new->old via ECC from best pairs
    sm=lambda x:cv2.GaussianBlur(cv2.resize(x,(128,96),interpolation=cv2.INTER_AREA).astype(np.float32),(0,0),1)
    nz=lambda x:(x-x.mean())/(x.std()+1e-3)
    A=np.stack([nz(sm(o)[8:-8,8:-8]).ravel() for o in old]); 
    def corr(M=None):
        B=[]
        for f in new:
            g=cv2.resize(f,(512,384)) if M is None else cv2.warpAffine(f,M,(512,384),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP)
            B.append(nz(sm(g)[8:-8,8:-8]).ravel())
        return np.stack(B)@A.T/A.shape[1]
    C=corr(); Ms=[]
    for i in np.argsort(-C.max(1))[:12]:
        j=int(C[i].argmax()); M=np.float32([[492/512,0,0],[0,360/384,0]])
        try: c,M=cv2.findTransformECC(old[j],new[i],M,cv2.MOTION_AFFINE,(cv2.TERM_CRITERIA_EPS|cv2.TERM_CRITERIA_COUNT,80,1e-5),None,5); Ms.append(M)
        except cv2.error as e: pass
    M=np.median(np.stack(Ms),0); C=corr(M.astype(np.float32)); j=C.argmax(1); m=C.max(1)
    print(name,len(new),n,np.round(M,3).tolist()); print([(int(i),int(j[i]),round(float(m[i]),2)) for i in range(0,len(new),8)])
    good=m>.93; kx=[];g=[];idx=[]
    for i in range(len(new)):
        if not good[i]: continue
        # sub-frame position by parabola
        k=j[i]; f=float(k)
        if 0<k<n-1:
            l,c,r=C[i,k-1],C[i,k],C[i,k+1]; den=l-2*c+r
            if den<0: f+=float(np.clip(.5*(l-r)/den,-.5,.5))
        x=np.interp(f,range(n),t['kx']); y=np.interp(f,range(n),t['g']); P=np.interp(f,range(n),t['P'])
        nx=M[0,0]*x+M[0,1]*y+M[0,2]; ny=M[1,0]*x+M[1,1]*y+M[1,2]; idx.append(i);kx.append(float(nx));g.append(float(ny)); 
        out.setdefault(name,{'i':[],'kx':[],'g':[],'P':[],'old':[]})
        o=out[name];o['i'].append(i);o['kx'].append(float(nx));o['g'].append(float(ny));o['P'].append(float(P));o['old'].append(a+f)
    out[name]['H']=t['H']*float(M[1,1]); out[name]['dir']=t['dir']; print(' kept',len(idx),idx[0],idx[-1],'H',out[name]['H'])
json.dump(out,open(R+'trk.json','w'))
