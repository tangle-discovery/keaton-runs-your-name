"""Turn link-version.html into the page that was posted: one sealed file with no links out, and a picture to keep instead of a link to send.
usage: python3 source/post_page.py link-version.html index.html"""
import re,sys
s=open(sys.argv[1],encoding='utf-8').read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
def cut(a,b,new=''):
    """from a up to but not including b"""
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); i=s.index(a); j=s.index(b,i+len(a)); s=s[:i]+new+s[j:]
CSP='''<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:">'''
r('<html lang="en"><head><meta charset="utf-8">','<html lang="en"><head>'+CSP+'\n<meta charset="utf-8">')
cut('<link rel="icon"','<style>'); cut('<meta property="og:title"','<meta name="theme-color"')
# --- style
r('overscroll-behavior:none;','')
r('#say,#sent,#acts,#foot{','#say,#acts,#foot{'); r('#say,#sent{left:calc','#say{left:calc')
r('body:not([data-s=open]) #say,body:not([data-s=sent]) #sent,[data-s=open] #acts,[data-s=busy] #acts,[data-s=sent] #acts{','body:not([data-s=open]) #say,[data-s=open] #acts,[data-s=busy] #acts{')
r('[data-s=done] #send,[data-s=done] #new,[data-s=got] #mine,[data-s=got] #send{display:block}[data-s=got] #send{background:var(--card);color:var(--ink);box-shadow:inset 0 0 0 2px var(--ink)}','[data-s=done] #save,[data-s=done] #new{display:block}')
r('#info p+p{margin-top:.7em}#info a{color:inherit;text-underline-offset:3px}#info a:focus-visible{outline-color:#141210}','''#info p+p{margin-top:.7em}#info .at{font-size:15px;overflow-wrap:anywhere}
#keep{width:100%;height:100%;max-width:none;max-height:none;border:0;padding:16px;background:#141210;color:#fff}#keep[open]{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px}#keep::backdrop{background:none}
#pic{display:block;max-width:100%;min-height:0;flex:0 1 auto;object-fit:contain;-webkit-touch-callout:default;-webkit-user-select:auto;user-select:auto}
#keep div{flex:none;display:flex;flex-wrap:wrap;gap:12px 20px;align-items:center;justify-content:center;font-size:19px;text-align:center}#shut{background:#fff;color:#141210;padding:0 24px;min-height:48px}#keep button:focus-visible{outline-color:#fff}''')
r('button:focus-visible,a:focus-visible{','button:focus-visible{')
r('@media(max-width:640px),(max-height:480px){#say,#sent{','@media(max-width:640px),(max-height:480px){.more{display:none}#keep div{font-size:17px}#say{')
r('@media(max-width:360px){#say,#sent{','@media(max-width:360px){#say{')
# --- words
cut('<p id="sent">','<p id="note"')
r('<button id="mine" class="a">Write a name</button><button id="send" class="a">Send</button>','<button id="save" class="a" aria-label="Save a picture" aria-haspopup="dialog">Save<span class="more"> a picture</span></button>')
cut('<div id="info" hidden>','<script>window.META','''<div id="info" hidden>
<p>The film is College (1927), starring Buster Keaton and released by United Artists. James W. Horne is the credited director, though Silent Era says Keaton directed most of it.</p>
<p>It was published before 1931, so it is in the public domain in the United States.</p>
<p>The frames are trimmed, moved, tilted, sized and re-timed. Nothing in them is redrawn.</p>
<p>Typed letters come from the Hershey fonts, or are traced from the fonts on your device. The piano is made in your browser.</p>
<p class="at">The film: archive.org/details/BusterKeatonCollege1927<br>Who directed it: silentera.com/PSFL/data/C/College1927.html<br>Public domain: guides.library.cornell.edu/copyright/publicdomain<br>The letters: en.wikipedia.org/wiki/Hershey_fonts</p>
</div>
<dialog id="keep" aria-labelledby="how"><img id="pic" alt=""><div><p id="how"></p><button id="shut">Close</button></div></dialog>
''')
# --- the frame: ask for a height that fits the width and the screen, before anything can fail
r("if(!gl){body.classList.add('nogl');return;}","""// the frame this is shown in is as tall as the page asks: upright on a phone, four by three on a desk, never taller than the screen
const ask=()=>{const w=innerWidth;if(!w)return;const o=(screen.orientation||{}).type,up=o?o[0]==='p':screen.height>screen.width,s=(up?Math.max:Math.min)(screen.width,screen.height);parent.postMessage({type:'disco-resize',height:Math.round(clamp(Math.min(s*.85,w<=640?Math.max(520,w*1.6):w*.75),330,900))},'*');};ask();
if(!gl){body.classList.add('nogl');return;}""")
r("m=new Image();m.src=URL.createObjectURL(b);await m.decode();","m=new Image();m.src=await new Promise(y=>{const f=new FileReader();f.onload=()=>y(f.result);f.readAsDataURL(b);});await m.decode();")
r("const phone=()=>vw<=640;","const phone=()=>vw<=640&&vh>vw*.8;")
r("const resize=()=>{size();","const resize=()=>{size();ask();if(who==='open'&&phone()!==slim){open();return;}")
r("if(innerWidth!==vw||innerHeight!==vh)resize();upload();if(queue.length>1&&T<1)upload();step(dt);frameDraw();","if(innerWidth!==vw||innerHeight!==vh)resize();upload();if(queue.length>1&&T<1)upload();if(!keep.open)step(dt);frameDraw();")
r("clamp((phone()?88:low()?84:122)/cam.k","clamp((phone()?88:low()?84:vh<640?100:122)/cam.k")
r("t=Math.max(14,vh*.045)+(phone()||low()?0:22)","t=Math.max(14,vh*.045)+(phone()||low()?0:vh<640?34:22)")
# --- state without a sent link
r("showBtn?(who==='got'?'got':'done'):who==='got'?'sent':phase==='write'","showBtn?'done':phase==='write'")
r("try{history.replaceState(null,'',location.pathname+location.search);}catch(_){}","")
r("else{if(who==='got')blank(true);more();base=[];}","else{more();base=[];}")
r("addEventListener('keydown',e=>{if(e.isComposing","addEventListener('keydown',e=>{if(keep.open||e.isComposing")
cut("/* ---- the link carries the strokes */","$('#send').onclick=share;","""/* ---- the picture to keep: the whole name, him on every letter and that face, the same shape whatever the screen */
const keep=$('#keep'),face='"Futura","Futura PT","Jost","Century Gothic","URW Gothic","Avenir Next",system-ui,sans-serif';
const picture=()=>{const was={...cam},b=big0,d=drop,f=finT;vw=1200;vh=900;dpr=4/3;cv.width=1600;cv.height=1200;gl.viewport(0,0,1600,1200);
  Object.assign(cam,fit());const L=landing();big0={x:L.x,y:L.y,w:L.w,a:.035,n:'face',i:20,lift:0};drop=[];finT=FACE+2;shake.x=shake.y=0;frameDraw();
  const p=document.createElement('canvas');p.width=1600;p.height=1200;const x=p.getContext('2d');x.drawImage(cv,0,0);x.fillStyle=CARDS[colour][1];x.font='500 40px '+face;x.fillText('Buster Keaton in College, 1927',72,1200-92);
  size();Object.assign(cam,was);big0=b;drop=d;finT=f;frameDraw();return p.toDataURL('image/png');};
const save=()=>{if(!C||!C.els.length)return;key.blur();info(false);$('#pic').src=picture();$('#pic').alt='Film of Buster Keaton running along '+(typed&&!base.length?'the name '+typed.trim():'your writing')+', with his face beside it.';
  $('#how').textContent=matchMedia('(pointer:coarse)').matches?'Press and hold the picture to save it.':'Right-click the picture to save or copy it.';keep.showModal();$('#shut').focus();};
$('#shut').onclick=()=>keep.close();
""")
r("$('#send').onclick=share;$('#new').onclick=$('#mine').onclick=()=>","$('#save').onclick=save;$('#new').onclick=()=>")
cut("const open=()=>{let g=null;","requestAnimationFrame(loop);\n})();","""let slim=false;
const open=()=>{slim=phone();paint(0);colourNext=1;go('open',word(slim?'Bus\\nter':'Buster'),{live:true,phase:'show'});rs=C.L*(calm?1:.42);vmax=8;};
open();focus(); // the button that opened this has gone, so the keys come here
""")
# --- the checks the page will meet where it is posted
refused=re.compile(r"\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|importScripts|RTCPeerConnection)\b|\bimport\s*\(|<(?:iframe|embed|object|form|base)\b|document\.cookie|localStorage|sessionStorage|indexedDB|window\.open|\bsrc\s*=\s*[\"']?(?:https?:)?\/\/|\bhref\s*=\s*[\"']?(?:https?:)?\/\/",re.I)
assert not refused.search(s),refused.search(s)
for bad in ('http://','https://','blob:','createObjectURL','eval(','new Function','location.','history.','clipboard','navigator.share','#send','#sent',"'got'",'<a '): assert bad not in s,(bad,s[max(0,s.index(bad)-60):s.index(bad)+60])
out=sys.argv[2]; open(out,'w',encoding='utf-8').write(s); print(len(s.encode())/2**20,'MiB')
