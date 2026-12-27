"""Draw on the page the way a person would, in real time, and keep a contact sheet of each case.
usage: look.py CASE[,CASE] [desk|phone|land|small] ; run it inside source/ after build.py. Needs Playwright and a browser"""
import asyncio,sys,os,math,json,subprocess,time
from playwright.async_api import async_playwright
HOLD=not os.environ.get('LIVE')  # step the page's own clock, so a busy machine cannot change the pictures
O='shots/'; os.makedirs(O,exist_ok=True)
SC=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'src/script.json')))
VP={'desk':(1280,860),'phone':(390,844),'land':(844,390),'small':(320,568),'tab':(768,1024),'lap':(1280,800)}
def dens(s,g=5):
    o=[]
    for a,b in zip(s,s[1:]):
        k=max(1,int(math.dist(a,b)/g)); o+=[(a[0]+(b[0]-a[0])*i/k,a[1]+(b[1]-a[1])*i/k) for i in range(k)]
    return o+[s[-1]]
def cur(t,x,y,z):
    out=[];c=None
    for ch in t:
        w,ss=SC[ch]
        for s in ss:
            p=[(x+s[i]*z,y+s[i+1]*z) for i in range(0,len(s),2)]
            if c and math.dist(c[-1],p[0])<4*z: c+=p[1:]
            else:
                if c: out.append(c)
                c=p
        x+=w*z
    return [dens(s) for s in out+[c]]
def wide(t): return sum(SC[c][0] for c in t)
def fitw(t,w,x0,x1,y): z=(x1-x0)/wide(t); return cur(t,x0,y,z)
def ring(cx,cy,r,n=60): return [(cx+r*math.sin(-i*6.4/n),cy-r*math.cos(i*6.4/n)) for i in range(n+1)]
def shapes(n,w,h):
    m=min(w,h); P=w<600; y=h*(.4 if h>500 else .5); R=m*(.36 if P else .3)
    if n=='sam': return fitw('Sam',w,w*.1,w*(.9 if P else .7),y)
    if n=='jim': return [[(a+(y-b)*.25,b) for a,b in s] for s in fitw('Jim',w,w*.12,w*(.85 if P else .6),y)]
    if n=='elena': return fitw('Elena',w,w*.06,w*.94 if P else w*.7,y)
    if n=='tiny': return fitw('Lee',w,w*.4,w*.55,y)
    if n=='long': return fitw('Maximiliana',w,w*.03,w*.97,y)
    if n=='smile': return [ring(w/2,y,R),[(w/2-R*.35,y-R*.3)],[(w/2+R*.35,y-R*.3)],[(w/2-R*.5+R*i/20,y+R*.25+R*.3*math.sin(i/20*math.pi)) for i in range(21)]]
    if n=='heart': return [[(w/2+R*.062*16*math.sin(t)**3,y-R*.062*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))) for t in [i*2*math.pi/80 for i in range(81)]]]
    if n=='spiral': return [[(w/2+w*(.05+.4*i/420)*math.cos(i*.12),y+h*(.04+.26*i/420)*math.sin(i*.12)) for i in range(420)]]
    if n=='scrib': return [[(w*.5+w*.4*math.sin(i*.31)*math.cos(i*.043),y+h*.2*math.cos(i*.37+math.sin(i*.05))) for i in range(300)]]
    if n=='dot': return [[(w*.5,y)]]
    if n=='line': return [[(w*.1+i*w*.012,y+h*.16) for i in range(60)]]
async def draw(p,st,touch,ms=9,gap=160):
    cdp=await p.context.new_cdp_session(p) if touch else None
    for s in st:
        if touch:
            f=lambda q:[{'x':q[0],'y':q[1]}]
            await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':f(s[0])})
            for q in s[1:]: await cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':f(q)}); await (p.evaluate(f'D.adv({ms/1000})') if HOLD else p.wait_for_timeout(ms))
            await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
        else:
            await p.mouse.move(*s[0]); await p.mouse.down()
            for q in s[1:]: await p.mouse.move(*q); await (p.evaluate(f'D.adv({ms/1000})') if HOLD else p.wait_for_timeout(ms))
            await p.mouse.up()
        await wait(p,gap)
async def wait(p,ms):
    if HOLD: await p.evaluate(f'D.adv({ms/1000})'); await p.wait_for_timeout(30)
    else: await p.wait_for_timeout(ms)
async def main():
    names=sys.argv[1].split(','); v=sys.argv[2] if len(sys.argv)>2 else 'desk'; w,h=VP[v]; T=v in('phone','small','land','tab')
    async with async_playwright() as pw:
        b=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--enable-unsafe-swiftshader'])
        try:
            for n in names:
                c=await b.new_context(viewport={'width':w,'height':h},has_touch=T,is_mobile=T,device_scale_factor=2 if T else 1); p=await c.new_page(); errs=[]
                p.on('pageerror',lambda e:errs.append(str(e)[:300])); p.on('console',lambda m:errs.append(m.text[:200]) if m.type=='error' else None); p.on('request',lambda r:errs.append('NET '+r.url[:80]) if r.url.startswith('http') else None)
                await p.goto('file://'+os.path.abspath('test.html')); k=0
                if HOLD: await p.wait_for_function('D.st.ready.indexOf("0")<0',timeout=90000); await p.evaluate('window.__hold=1')
                async def snap(ms=0):
                    nonlocal k
                    await wait(p,ms); await p.wait_for_timeout(120 if HOLD else 0); await p.screenshot(timeout=90000,path=f'{O}{v}_{n}_{k}.png'); k+=1
                st=lambda: p.evaluate('JSON.stringify(D.st)')
                if n=='open':
                    for ms in (150,350,500,1500,2500,2500,2500): await snap(ms)
                elif n=='link':
                    S=shapes('sam',w,h); await draw(p,S,T,3); h0=await p.evaluate('D.enc()'); print('link letters',len(h0)); await p.close(); p=await c.new_page(); p.on('pageerror',lambda e:errs.append(str(e)[:300])); await p.goto('file://'+os.path.abspath('test.html')+'#'+h0); await p.wait_for_function('D.st.ready.indexOf("0")<0',timeout=90000); await p.evaluate('window.__hold=1')
                    for ms in (100,800,2000,5000,4000): await snap(ms)
                    await draw(p,shapes('line',w,h),T,3); await snap(400); print('friend adds',await st())
                elif n=='fast':
                    await draw(p,shapes('sam',w,h),T,3); await p.click('#done'); await wait(p,14000); await p.evaluate("window.__c=null;Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{window.__c=t}},configurable:true});navigator.share=async o=>{window.__c='share '+o.url};0"); await p.click('#send'); await snap(50); print('sent',(await p.evaluate('window.__c')).split('/')[-1][:60]); await p.click('#new'); await wait(p,300); await p.keyboard.press('Escape'); print('blank',await p.evaluate('[D.st.who,location.hash]')); await draw(p,shapes('dot',w,h),T); await snap(500)
                    for q in range(3): await p.keyboard.press('Backspace')
                    await p.keyboard.type('Mia'); await wait(p,300); await draw(p,shapes('line',w,h),T,3); await snap(2500); print('typed then drew',await p.evaluate('[D.st.n,D.st.btn]')); await p.click('#undo'); await p.click('#undo'); print('undo twice',await p.evaluate('[D.st.n,D.st.btn]')); await p.keyboard.type(' 😀'); await snap(200)
                elif n.startswith('type:'):
                    await wait(p,600); txt=n[5:].replace('_',' ')
                    if T: await p.tap('#type')
                    for ch in txt: await (p.keyboard.press(ch if ch!=' ' else 'Space') if ord(ch)<128 else p.keyboard.insert_text(ch)); await wait(p,130)
                    for ms in (300,2500,4000,3000,3000): await snap(ms)
                elif n.startswith('pause'):
                    await wait(p,600); S=shapes('jim',w,h)
                    for s in S: await draw(p,[s],T); await wait(p,int(n[5:])); await snap()
                    print(n,await st())
                elif n=='add':
                    await wait(p,600); await draw(p,shapes('sam',w,h),T); await snap(300); await p.click('#done'); await snap(5500); await snap(2500); await draw(p,shapes('line',w,h),T); await snap(300); await snap(2500); print('added',await st()); await p.click('#undo'); await snap(300); print('undone',await st()); await snap(9000); await p.click('#src'); await snap(200); await p.click('#new'); await snap(400); await snap(900); print('panel hidden',await p.evaluate("document.querySelector('#info').hidden"))
                else:
                    await wait(p,600); S=shapes(n,w,h); half=max(1,len(S)//2)
                    if len(S)==1 and len(S[0])>40: await draw(p,S,T,6); 
                    else: await draw(p,S[:half],T); await snap(); await draw(p,S[half:],T)
                    await snap(); await snap(1500); await p.click('#done'); await snap(1200)
                    for i in range(60):
                        await wait(p,250)
                        if await p.evaluate('D.st.finT>=.45'): break
                    await snap(); await snap(1400); await snap(3200)
                print(v,n,await st(),errs); await c.close()
                rows=2 if k>5 else 1; subprocess.run(['montage',*[f'{O}{v}_{n}_{i}.png' for i in range(k)],'-tile',f'x{rows}','-resize','430x' if not T or v=='land' else '270x','-geometry','+6+6','-background','#888','-quality','85',f'{O}S_{v}_{n.replace(":","_")}.jpg'])
        finally: await b.close()
if __name__=="__main__": asyncio.run(main())
