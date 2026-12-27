"""Join the sources into link-version.html (a page that can send a link) and source/test.html (a copy that can be stepped by hand).
post_page.py then turns link-version.html into index.html, the page that was posted."""
import json,sys,os
S=os.path.dirname(os.path.abspath(__file__))+'/'; OUT=S+'../'
import os; os.makedirs(OUT,exist_ok=True)
r=lambda f:open(S+f).read()
sh=json.load(open(S+'sheets.json')); data=''.join(f'<script>SHEETS[{i}]="{b}";window.pump&&pump({i})</script>\n' for i,b in enumerate(sh))
app=r('src/app.js').replace('/*NL*/',str(len(sh))).replace('/*SOUND*/',r('src/sound.js'))
t=r('src/tpl.html').replace('/*META*/',r('meta.json')).replace('/*SCRIPT*/',r('src/script.json')).replace('/*COURSE*/',r('src/course.js')).replace('/*APP*/',app)
prod=t.replace('/*DT*/','').replace('/*HOOK*/\n','').replace('/*DATA*/',data); open(OUT+'link-version.html','w').write(prod)
# the test copy can be stepped by hand
test=t.replace('/*DT*/dt','window.__hold?0:dt').replace('/*HOOK*/',"window.D={adv(s){const n=Math.round(s*60);for(let i=0;i<n;i++)step(1/60);while(queue.length)upload();frameDraw();},get st(){return {who,phase,rs,L:C&&C.L,cover,slots:C&&C.slots.length,cov:C&&+(C.slots.length/Math.max(1,C.S.reduce((a,S)=>a+(S.dot?1:S.L/1.04),0))).toFixed(2),els:C&&C.els.map(e=>e.k[0]+(e.dir||'')+':'+e.len.toFixed(1)).join(' '),finT,k:cam.k,ready:[...ready].join(''),btn:body.dataset.s,nI,ink:C&&C.ink,n:strokes.length,rs,big:big0&&big0.n,px:[Math.round(cam.k),Math.round(cam.k*LS())]}},fit,berth,enc,dec,rebuild,get strokes(){return strokes}};").replace('/*DATA*/',data); open(S+'test.html','w').write(test)
print(round(len(prod)/1e6,2),'MB')
