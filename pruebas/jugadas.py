"""Jugadas simuladas de los juegos donde cada uno juega lo suyo."""
medidas, carpeta = [], [None]

def foto(p, n):
    # Se mide con las animaciones de entrada ya terminadas.
    p.evaluate("()=>Promise.race([Promise.all(document.getAnimations().filter(a=>a.effect.getComputedTiming().endTime<1600).map(a=>a.finished.catch(()=>0))),new Promise(r=>setTimeout(r,1500))])")
    r = p.evaluate("()=>{const m=document.querySelector('main');return [m.scrollWidth-m.clientWidth,m.scrollHeight-m.clientHeight]}")
    medidas.append((n, *r))
    if carpeta[0]: p.screenshot(path=str(carpeta[0] / f'{n}.png'))
def boton(p, t): p.get_by_role('button', name=t, exact=True).first.click()

def jugar(p, g, fase, quien):
    """Juega la parte que toca. Las dos personas juegan distinto a propósito."""
    n = f'{g}-{fase}{quien}'
    if g == 'minas' and fase == 'prepara':
        for i in ((0, 5, 10) if quien == 'A' else (1, 2, 3)): p.click(f'[data-i="{i}"]')
        p.fill('#grito', 'Sabía que irías ahí <b>') if quien == 'A' else None
        foto(p, n); p.click('#ok')
    elif g == 'minas':
        for i in ((1, 2, 5) if quien == 'B' else (4, 8, 9, 12)): p.click(f'[data-i="{i}"]')
        foto(p, n)
        if quien == 'A': p.click('#ok')
        p.click('#ok')
    elif g == 'mentira' and fase == 'prepara':
        for k in range(5):
            if quien == 'A' or k % 2: p.click('[data-n="9"]')
            if k == 1: foto(p, n)
            p.click('#ok')
    elif g == 'mentira':
        for k in range(5):
            p.click('#no' if (quien == 'B') == (k < 3) else '#si')
            if k == 1: foto(p, n)
            p.click('#ok')
    elif g == 'reloj':
        for k in range(3):
            b = p.locator('#b'); b.dispatch_event('pointerdown'); p.wait_for_timeout(900 if quien == 'A' else 1500)
            if k == 2: foto(p, n + 'vivo')
            b.dispatch_event('pointerdown'); p.wait_for_timeout(650)
            if k == 1: foto(p, n)
            b.dispatch_event('pointerdown')
    elif g == 'torres':
        for i, k in enumerate((4, 4, 4, 4, 4) if quien == 'A' else (9, 1, 1, 0, 9)):
            for _ in range(k): p.locator(f'.jugando [data-m="{i}"]').click()
        foto(p, n); p.click('#ok')
    elif g == 'copia':
        foto(p, n + 'mira'); p.wait_for_timeout(4200); c = p.locator('#z').bounding_box()
        pts = [(.2, .3), (.8, .3), (.8, .8), (.2, .8), (.2, .3)] if quien == 'A' else [(.1, .1), (.9, .9)]
        p.mouse.move(c['x'] + c['width'] * pts[0][0], c['y'] + c['height'] * pts[0][1]); p.mouse.down()
        for x, y in pts[1:]: p.mouse.move(c['x'] + c['width'] * x, c['y'] + c['height'] * y, steps=12)
        p.mouse.up(); p.click('#ok'); foto(p, n); p.click('#sig')
    elif g == 'ojo':
        for k in range(5):
            if p.locator('#ver').count(): foto(p, n + 'puntos'); p.click('#ver'); p.wait_for_selector('#v')
            p.evaluate("v=>{const e=document.querySelector('#v');e.value=v;e.dispatchEvent(new Event('input'))}", 480 if quien == 'A' else 700)
            p.click('#ok'); foto(p, f'{n}{k}'); p.click('#ok')

    elif g == 'naval' and fase == 'prepara':
        if quien == 'A':
            p.click('[data-i="3"]'); assert 'no entra' in p.locator('#nota').inner_text()
            p.click('[data-i="0"]'); p.click('#gira'); p.click('[data-i="9"]'); p.click('[data-i="15"]')
        else: p.click('#azar')
        foto(p, n); p.click('#ok')
    elif g == 'naval':
        for k in range(25):
            if p.locator('#ok').is_enabled(): break
            p.click(f'[data-i="{k}"]')
            if k == 6: foto(p, n)
        foto(p, n + 'fin'); p.click('#ok')
    elif g == 'palabra' and fase == 'prepara':
        p.fill('#pal', 'ñandú 2 café' if quien == 'A' else 'Lomo saltado'); p.fill('#pis', 'Corre <b>y</b> despierta' if quien == 'A' else 'Se come'); foto(p, n); p.click('#ok')
    elif g == 'palabra':
        for l in ('AZÑNDUCFE' if quien == 'B' else 'XWKLOMQÑZJ'):
            if p.locator('#ok').is_enabled(): break
            p.click(f'[data-l="{l}"]')
            if l in 'DM': foto(p, n)
        foto(p, n + 'fin'); p.click('#ok')
    elif g == 'globo':
        for k in range(5):
            b = p.locator('#inf'); b.dispatch_event('pointerdown'); p.wait_for_timeout(500 if quien == 'A' else 3200); b.dispatch_event('pointerup')
            if k < 2: foto(p, f'{n}{k}')
            if p.locator('#inf').is_enabled(): p.click('#ok')
            p.wait_for_timeout(600); p.click('#ok')
    elif g == 'tacho':   # Ana apunta calculando; Leo tira siempre igual
        for k in range(8):
            p.wait_for_function("k=>document.querySelectorAll('.jugando .rondas .es').length&&!document.querySelector('.jugando #ok')&&[...document.querySelectorAll('.jugando .rondas i')].findIndex(e=>e.classList.contains('es'))===k", arg=k, timeout=9000)
            dx, dy = p.evaluate(APUNTA, k) if quien == 'A' else (50, 60)
            c = p.locator('.jugando canvas').bounding_box(); e = c['width'] / 300; x, y = c['x'] + 120 * e, c['y'] + 200 * e
            p.mouse.move(x, y); p.mouse.down(); p.mouse.move(x - dx * e, y + dy * e, steps=5)
            if k == 1: foto(p, n)
            p.mouse.up(); p.wait_for_timeout(900 if k == 2 else 100)
            if k == 2: foto(p, n + 'vuela')
        p.wait_for_selector('.jugando #ok', timeout=9000); foto(p, n + 'fin'); print(f'  tacho {quien}:', p.locator('#tit').inner_text()); p.click('#ok')
    elif g == 'hilo':
        foto(p, n)
        for k in range(1, 26):
            if quien == 'B' and k in (5, 9): p.locator('[data-n="25"]').dispatch_event('pointerdown')
            p.locator(f'[data-n="{k}"]').dispatch_event('pointerdown'); p.wait_for_timeout(110)   # en menos de 2 segundos no se le cree a nadie
            if k == 12: foto(p, n + 'medio')
        foto(p, n + 'fin'); p.click('#ok')

# Al tacho: busca el tiro que entra con el viento y el tacho de esa ronda.
APUNTA = """k=>{const r=azar((sala?.P||ultima(G().pq)).s+'tacho'),plan=Array.from({length:8},(_,i)=>({bx:r.entre(140,262),by:i%2?r.entre(170,270):322,v:i?r.entre(-4,4):0})),{bx,by,v}=plan[k],alto=by-48;
  for(let dy=40;dy<92;dy+=2)for(let dx=6;dx<80;dx+=1){if(Math.hypot(dx,dy)>93)continue;let x=50,y=268,vx=dx*6.2,vy=-dy*6.2;for(let t=0;t<900;t++){const h=.0042,y0=y;vx+=v*26*h;vy+=620*h;x+=vx*h;y+=vy*h;if(vy>0&&y0<alto&&y>=alto){if(Math.abs(x-bx)<5)return[dx,dy];break}}}return[40,60]}"""
# Juegos con reloj: los dos robots los juegan al mismo tiempo, dentro de cada página.
TINTA = """(torpe)=>{let k=0;const C={ROJO:'rgb(217, 43, 38)',AZUL:'rgb(21, 87, 208)',VERDE:'rgb(30, 122, 66)',MORADO:'rgb(122, 46, 142)'},K=Object.keys(C);const o=setInterval(()=>{const l=document.querySelector('#le');
  if(!l||k>=12)return k>=12&&clearInterval(o);const t=K.findIndex(x=>C[x]===l.style.color),w=K.indexOf(l.textContent);if(t<0||w<0)return;const b=document.querySelector('#que').textContent==='Tinta'?t:w,z=document.querySelector(`[data-k="${torpe&&k%3==0?(b+1)%4:b}"]`);k++;z.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))},400);
  const f=setInterval(()=>{const b=document.querySelector('.jugando #ok');if(b&&!b.disabled&&k>=12){clearInterval(f);b.click()}},200)}"""
MEMO = """(torpe)=>{const vueltas=torpe?2:4;let s=[],v=0,ocupado=false;new MutationObserver(l=>l.forEach(m=>{const b=m.target;if(b.dataset?.k&&b.classList.contains('luz')&&document.querySelector('#tit')?.textContent==='Mira bien')s.push(+b.dataset.k)})).observe(document.querySelector('main'),{subtree:true,attributes:true,attributeFilter:['class']});
  const o=setInterval(async()=>{const t=document.querySelector('.jugando #tit'),b=document.querySelector('.jugando #ok');if(!t||ocupado)return;if(b.textContent==='Empezar'&&!b.disabled)return b.click();if(b.textContent==='Seguir'){clearInterval(o);return b.click()}
  if(t.textContent==='Te toca'&&s.length){ocupado=true;const q=s;s=[];const mal=v++===vueltas;for(const k of q){document.querySelector(`[data-k="${mal?(k+1)%4:k}"]`).dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));if(mal)break;await new Promise(r=>setTimeout(r,170))}ocupado=false}},60)}"""
CUCAS = """(torpe)=>{const o=setInterval(()=>{if(document.querySelector('.jugando #ok')){clearInterval(o);return document.querySelector('.jugando #ok').click()}const b=[...document.querySelectorAll('.cocina [data-i]')].find(b=>b.firstChild&&(torpe||b.dataset.t!=='2'));if(b&&Math.random()<(torpe?.5:.9))b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))},120)}"""
# La combi: Ana mira la pista pixel a pixel y se cambia al carril más libre; Leo se mueve sin mirar.
COMBI = """(torpe)=>{let carril=1,v=0;const o=setInterval(()=>{const ok=document.querySelector('.jugando #ok');if(ok){clearInterval(o);return setTimeout(()=>ok.click(),600)}const z=document.querySelector('.jugando canvas');if(!z)return;const q=z.getBoundingClientRect(),toca=d=>{carril=Math.max(0,Math.min(2,carril+d));z.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:q.left+q.width*(d<0?.2:.8)}))};
  if(torpe){if(++v%25===0)toca(Math.random()<.5?-1:1);return}const c=z.getContext('2d'),k=z.width/300,malo=d=>{const e=(a,b,c2)=>Math.abs(d[0]-a)<9&&Math.abs(d[1]-b)<9&&Math.abs(d[2]-c2)<9;return!(e(59,55,67)||e(255,241,207)||e(30,138,76)||e(201,132,85))};
  const libre=n=>{const x=(62+n*88)*k,t=c.getImageData(x|0,0,1,z.height).data;for(let y=278;y>0;y-=3){const i=((y*k)|0)*4;if(malo(t.slice(i,i+3)))return 278-y}return 278};const l=[0,1,2].map(libre);if(l[carril]>175)return;const m=[0,1,2].filter(n=>n!==carril).sort((a,b)=>l[b]-l[a]||Math.abs(a-carril)-Math.abs(b-carril))[0];if(l[m]>l[carril]+8)toca(Math.sign(m-carril))},40)}"""
# Los de arcade.js. El torpe juega peor; «Seguir» lo toca cada robot al terminar.
SIGUE = "const sg=setInterval(()=>{const b=document.querySelector('.jugando #ok');if(b){clearInterval(sg);clearInterval(o);setTimeout(()=>b.click(),500)}},200);"
GALLITO = "(torpe)=>{const o=setInterval(()=>{const j=document.querySelector('.jugando canvas')?.juego?.();if(!j)return;if(j.estado==='lista')j.aletea();else if(j.estado==='vuela'&&j.meta&&(torpe||j.meta.h>125?j.y>j.meta.y+(torpe?60:22)&&j.v>0:false))j.aletea()},16);" + SIGUE + "}"
PISO = "(torpe)=>{let n=0;const o=setInterval(()=>{const j=document.querySelector('.jugando canvas')?.juego?.();if(j&&!j.fuera&&Math.abs(j.d)<(torpe?45:n<12?4:60)){j.suelta();n++}},8);" + SIGUE + "}"
PUNTO = "(torpe)=>{const o=setInterval(()=>{const b=document.querySelector(torpe&&Math.random()<.05?'.parrilla [data-e=medio]':'.parrilla [data-e=listo]');if(b)b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))},torpe?700:150);" + SIGUE + "}"
VUELTO = "(torpe)=>{const v=s=>Math.round(parseFloat(document.querySelector(s).textContent.replace('S/ ',''))*100),o=setInterval(()=>{if(!document.querySelector('#cu'))return;const f=v('#pa')-v('#cu')-v('#va'),l=[...document.querySelectorAll('.monedas [data-c]')].reverse(),b=torpe&&Math.random()<.1?l[0]:l.find(b=>+b.dataset.c<=f);b?.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))},torpe?600:250);" + SIGUE + "}"
CUY = "(torpe)=>{const o=setInterval(()=>{const c=document.querySelector('.cajas');if(!c||c.bien==null||c.ya)return;c.ya=1;setTimeout(()=>c.children[torpe?0:c.bien].click(),300)},100);" + SIGUE + "}"
JERGA = "(torpe)=>{const o=setInterval(()=>{const c=document.querySelector('.opciones');if(!c||c.ya)return;c.ya=1;setTimeout(()=>c.querySelector(`[data-o=\"${torpe&&Math.random()<.5?2:1}\"]`).click(),torpe?1500:700)},100);" + SIGUE + "}"
# Los de barrio.js.
AMPAY = "(torpe)=>{let n=0;const o=setInterval(()=>{const g=document.querySelectorAll('.redada');if(g.length<2||g[0].ya)return;g[0].ya=1;const l=i=>[...g[i].querySelectorAll('[data-c]')],b=l(1).map(x=>x.dataset.c),si=l(0).filter(x=>b.includes(x.dataset.c));if(si.length!==1)throw Error('repetidas '+si.length);const t=x=>x.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));if(torpe&&n++%4===1)t(l(0).find(x=>x!==si[0]));setTimeout(()=>t(si[0]),torpe?700:350)},60);" + SIGUE + "}"
CORTE = "(torpe)=>{const o=setInterval(()=>{const z=document.querySelector('.jugando canvas'),j=z?.juego?.();if(!j||j.fuera)return;const l=j.vivos.filter(v=>v.b<360&&(torpe||v.k!==5));if(!l.length)return;const q=z.getBoundingClientRect(),e=(t,a,b)=>z.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:q.left+a*q.width/300,clientY:q.top+b*q.height/400}));e('pointerdown',l[0].a-40,l[0].b);(torpe?[l[0]]:l.filter(v=>!j.vivos.some(w=>w.k===5&&Math.hypot(w.a-v.a,w.b-v.b)<75))).forEach(v=>{e('pointermove',v.a-30,v.b);e('pointermove',v.a+30,v.b)});e('pointerup',0,0)},torpe?900:450);" + SIGUE + "}"
COLA = "(torpe)=>{const o=setInterval(()=>{const j=document.querySelector('.jugando canvas')?.juego?.();if(!j||j.fuera||!j.falta)return;const h=j.C[0],{CO,FI}=j,choca=d=>j.C.slice(1,-1).some(p=>p.x===(h.x+d[0]+CO)%CO&&p.y===(h.y+d[1]+FI)%FI),dif=(a,n)=>{a=((a%n)+n)%n;return Math.min(a,n-a)},l=[[0,-1],[1,0],[0,1],[-1,0]].filter(d=>d[0]!==-j.dir[0]||d[1]!==-j.dir[1]).map(d=>[d,(torpe?0:choca(d)*99)+dif(h.x+d[0]-j.falta.x,CO)+dif(h.y+d[1]-j.falta.y,FI)]).sort((a,b)=>a[1]-b[1]);const d=l[0][0];if(!j.corre||d[0]!==j.dir[0]||d[1]!==j.dir[1])j.dobla(d)},torpe?130:35);" + SIGUE + "}"
# El gasfitero: busca un camino que sirva con los tubos que hay y los va girando de a uno.
TUBOS = "(torpe)=>{let plan=null,de=null;const o=setInterval(()=>{const z=document.querySelector('.tubos'),k=z?.casa;if(!k)return;if(de!==z){de=z;const{T,n,m}=k,v=new Set(),l=[],anda=(x,y,e)=>{const i=y*n+x;if(x<0||y<0||x>=n||y>=m||v.has(i))return false;v.add(i);for(const s of T[i].codo?[(e+1)%4,(e+3)%4]:[(e+2)%4]){l.push([i,e,s]);if(x===n-1&&y===m-1&&s===2||anda(x+LADO[s][0],y+LADO[s][1],(s+2)%4))return true;l.pop()}v.delete(i);return false};if(!anda(0,0,0))throw Error('sin salida');plan=l}const f=plan.find(([i,e,s])=>{const b=bocas(k.T[i]);return!b.includes(e)||!b.includes(s)});if(f)z.children[f[0]].dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))},torpe?260:120);" + SIGUE + "}"
# Los de esquina.js y antiguos.js. «ev» toca un punto del dibujo, en las medidas del propio dibujo (300 de ancho).
EV = "const Z=()=>document.querySelector('.jugando canvas'),J=()=>Z()?.juego?.(),ev=(t,a,b)=>{const z=Z(),q=z.getBoundingClientRect(),e=q.width/parseFloat(z.style.aspectRatio.split('/')[0]);z.dispatchEvent(new PointerEvent(t,{bubbles:true,pointerId:7,clientX:q.left+a*e,clientY:q.top+b*e}))};"
ZAPATEO = "(torpe)=>{" + EV + "const o=setInterval(()=>{const j=J();if(!j||j.fuera||j.freno)return;const k=torpe&&Math.random()<.06?(j.col+1)%4:j.col;ev('pointerdown',k*75+37,250);ev('pointerup',0,0)},torpe?300:190);" + SIGUE + "}"
PLATA = "(torpe)=>{" + EV + "let n=0;const o=setInterval(()=>{const j=J();if(!j||j.fuera)return;n++;if(torpe){if(n%25===0)ev('pointerdown',40+Math.random()*220,350);return}const malo=j.vivos.filter(v=>v.k===3&&v.b>200&&v.b<334),l=j.vivos.filter(v=>v.k!==3&&v.b<310&&!malo.some(m=>Math.abs(m.a-v.a)<60)).sort((a,b)=>b.b-a.b)[0];if(l)ev('pointerdown',l.a,350);else if(malo[0]&&Math.abs(malo[0].a-j.bx)<60)ev('pointerdown',malo[0].a>150?malo[0].a-90:malo[0].a+90,350)},30);" + SIGUE + "}"
ALCANCIA = "(torpe)=>{let n=0;const o=setInterval(()=>{const c=document.querySelector('.alcancia');if(!c||c.juego().fuera)return;const e=c.parentNode,l=torpe?[[90,0],[-90,0],[0,90],[0,-90]]:[[-90,0],[0,90],[-90,0],[0,90],n%7===6?[90,0]:[0,90],n%40===39?[0,-90]:[-90,0]],d=l[torpe?Math.floor(Math.random()*4):n%6];n++;for(const[t,x,y]of[['pointerdown',200,300],['pointermove',200+d[0],300+d[1]],['pointerup',0,0]])e.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:x,clientY:y}))},torpe?450:200);" + SIGUE + "}"
BODEGA = "(torpe)=>{" + EV + "const o=setInterval(()=>{const j=J();if(!j||j.fuera||j.fase!=='quieto')return;const m=j.jugada();if(!m)throw Error('sin jugada');const[x,y,a,b]=m,X=(x+.5)*43,Y=(y+.5)*43;ev('pointerdown',X,Y);ev('pointermove',X+a*30,Y+b*30);ev('pointerup',0,0)},torpe?1700:300);" + SIGUE + "}"
SAPO = "(torpe)=>{" + EV + "const o=setInterval(()=>{const j=J();if(!j||j.fuera)return;if(j.fase==='x'&&Math.abs(j.x-150)<(torpe?70:9)||j.fase==='y'&&Math.abs(j.y-122)<(torpe?60:9))ev('pointerdown',150,200)},torpe?240:12);" + SIGUE + "}"
YAXES = "(torpe)=>{" + EV + "const o=setInterval(()=>{const j=J();if(!j||j.fuera)return;if(j.est==='mano')return ev('pointerdown',150,352);if(j.est!=='aire')return;if(j.cogidos<j.falta){if(torpe&&Math.random()<.12)return;const y=j.yax.find(q=>!q.e);if(y)ev('pointerdown',y.x,y.y);return}if(!j.sube&&j.by>200)ev('pointerdown',150,j.by)},torpe?230:110);" + SIGUE + "}"
BOLITAS = "(torpe)=>{" + EV + "const o=setInterval(()=>{const j=J();if(!j||j.fuera||j.mueve)return;const b=j.bs[torpe?0:Math.floor(Math.random()*j.bs.length)],l=Math.hypot(b.x-150,b.y-336),f=torpe?45:88,x=(b.x-150)/l*f,y=(b.y-336)/l*f;ev('pointerdown',150,336);ev('pointermove',150-x,336-y);window.__apunta=1;setTimeout(()=>ev('pointerup',0,0),180)},700);" + SIGUE + "}"
GLOBOS = "(torpe)=>{" + EV + "const t0=Date.now(),o=setInterval(()=>{const j=J();if(!j||j.fuera||Date.now()-t0>(torpe?16000:34000))return;const g=j.gs.filter(g=>g&&!(g.muere>0)&&(!j.corre||g.y>(torpe?290:210))).sort((a,b)=>b.y-a.y)[0];if(g)ev('pointerdown',g.x+(g.x>150?6:-6),g.y)},torpe?330:110);" + SIGUE + "}"
BAJA = "(torpe)=>{const t0=Date.now();let yerra=0;const o=setInterval(()=>{const j=document.querySelector('.jugando canvas')?.juego?.();if(!j||j.fuera)return;if(Date.now()-t0>(torpe?14000:26000))return j.anda(0);const{p,F,Y}=j,i0=p.en>=0?p.en+1:F.findIndex((f,i)=>Y(i)>p.y+15);let k=i0,d;while(F[k].a)k++;const m=F[k],v=F[i0];if(p.en>=0&&Y(k)>384)d=0;else if(p.en>=0){const f=F[p.en];if(v.a){d=v.x>f.x?-1:1;if(Math.abs(f.x+d*(f.w+7)-v.x)<v.w+10)d=m.x>v.x?1:-1}else d=Math.sign(v.x-f.x)||1;if(d>0&&f.x+f.w+7>284)d=-1;if(d<0&&f.x-f.w-7<16)d=1}else if(v.a&&Math.abs(p.x-v.x)<v.w+26)d=Math.sign(p.x-v.x)||1;else d=Math.abs(m.x-p.x)<22?0:Math.sign(m.x-p.x);if(torpe&&Math.random()<.004)yerra=25;if(yerra-->0)d=-d;j.anda(d)},16);" + SIGUE + "}"
# Picas y fijas: Ana descarta los que ya no pueden ser; Leo prueba al azar.
PICAS = "(torpe)=>{const T=[];for(let a=1;a<9;a++)for(let b=1;b<9;b++)for(let c=1;c<9;c++)for(let d=1;d<9;d++)if(new Set([a,b,c,d]).size===4)T.push([a,b,c,d]);const o=setInterval(()=>{const j=document.querySelector('.casillas')?.juego?.();if(!j||j.fuera)return;const l=torpe?T:T.filter(x=>j.hechos.every(h=>picasDe(h,x).join()===picasDe(h,j.clave).join())),x=l[Math.floor(Math.random()*l.length)];if(torpe&&j.hechos.length===1&&!window.__borro){window.__borro=1;document.querySelector('[data-c=\"3\"]').click();document.querySelector('#borra').click()}x.forEach(c=>document.querySelector(`.teclado8 [data-c=\"${c}\"]`).click());document.querySelector('#prueba4').click()},torpe?500:900);" + SIGUE + "}"
A_LA_VEZ = {'zapateo': ZAPATEO, 'plata': PLATA, 'alcancia': ALCANCIA, 'bodega': BODEGA, 'sapo': SAPO, 'yaxes': YAXES, 'bolitas': BOLITAS, 'globos': GLOBOS, 'baja': BAJA, 'picas': PICAS, 'ampay': AMPAY, 'corte': CORTE, 'cola': COLA, 'tubos': TUBOS, 'gallito': GALLITO, 'piso': PISO, 'punto': PUNTO, 'vuelto': VUELTO, 'cuy': CUY, 'jerga': JERGA, 'tinta': TINTA, 'memo': MEMO, 'cucas': CUCAS, 'combi': COMBI}
